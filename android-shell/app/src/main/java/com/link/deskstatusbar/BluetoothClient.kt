package com.link.deskstatusbar

import android.annotation.SuppressLint
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothClass
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothManager
import android.bluetooth.BluetoothSocket
import android.content.Context
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStream
import java.util.UUID
import java.util.concurrent.ScheduledThreadPoolExecutor
import java.util.concurrent.TimeUnit

/**
 * 轻量经典蓝牙 RFCOMM 自动重连客户端（零第三方依赖）：
 * - 通过专属 UUID 连接 PC 端 Desk Status Bar 蓝牙服务端
 * - 自动记住上次成功连接的电脑 MAC 地址，实现秒级无感回连
 * - 按行读取 NDJSON 事件流转发给 WebView，并支持发送 "sync\n" 主动校对实时快照
 */
class BluetoothClient(
    private val context: Context,
    private val onStateChanged: (connected: Boolean, statusText: String) -> Unit,
    private val onMessageLine: (jsonLine: String) -> Unit,
) {
    private val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    @Volatile
    private var workerThread: Thread? = null
    private var activeSocket: BluetoothSocket? = null
    private var activeOut: OutputStream? = null
    private var pendingSync: BluetoothSocket? = null

    @Synchronized
    fun start() {
        if (workerThread != null) return
        val worker = Thread({ runLoop() }, "dsb-bt-client")
        worker.isDaemon = true
        workerThread = worker
        worker.start()
    }

    fun stop() {
        val socket = synchronized(this) {
            workerThread?.interrupt()
            workerThread = null
            activeOut = null
            pendingSync = null
            activeSocket.also { activeSocket = null }
        }
        closeQuietly(socket)
    }

    @Synchronized
    fun requestSync() {
        val socket = activeSocket ?: return
        val out = activeOut ?: return
        if (pendingSync === socket) return
        pendingSync = socket
        Thread({
            try {
                out.write("sync\n".toByteArray(Charsets.UTF_8))
                out.flush()
            } catch (_: Exception) {
                // 旧会话的迟到错误只能关闭发起这次写入的连接。
                closeQuietly(socket)
            } finally {
                synchronized(this) {
                    if (pendingSync === socket) pendingSync = null
                }
            }
        }, "dsb-bt-sync").apply {
            isDaemon = true
            start()
        }
    }

    private fun isCurrent() = Thread.currentThread() === workerThread

    @Synchronized
    private fun report(connected: Boolean, text: String) {
        if (isCurrent()) onStateChanged(connected, text)
    }

    @SuppressLint("MissingPermission")
    private fun runLoop() {
        val timer = ScheduledThreadPoolExecutor(1).apply { removeOnCancelPolicy = true }
        try {
            val adapter = (context.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager)?.adapter
            if (adapter == null) {
                report(false, "本机不支持蓝牙")
                return
            }
            while (isCurrent()) {
                try {
                    if (!adapter.isEnabled) {
                        report(false, "请开启手机蓝牙以连接电脑…")
                    } else {
                        val devices = collectCandidates(adapter)
                        if (devices.isEmpty()) {
                            report(false, "请先在系统蓝牙中与电脑配对…")
                        } else {
                            report(false, "正在通过蓝牙连接电脑…")
                            val connected = devices.any { isCurrent() && runSession(it, timer) }
                            report(false, if (connected) "蓝牙已断开，正在重连…" else "等待电脑端启动蓝牙服务…")
                        }
                    }
                } catch (_: SecurityException) {
                    report(false, "缺少蓝牙权限，点此授权")
                }
                if (isCurrent()) sleepQuietly(RETRY_MS)
            }
        } finally {
            timer.shutdownNow()
            synchronized(this) {
                if (isCurrent()) workerThread = null
            }
        }
    }

    @SuppressLint("MissingPermission")
    private fun runSession(device: BluetoothDevice, timer: ScheduledThreadPoolExecutor): Boolean {
        val socket = try {
            device.createRfcommSocketToServiceRecord(SERVICE_UUID)
        } catch (_: java.io.IOException) {
            return false
        }
        var connected = false
        var timeout = timer.schedule({ closeQuietly(socket) }, 15, TimeUnit.SECONDS)
        try {
            // 在可能阻塞的 connect 前登记，退出时可以立即取消。
            synchronized(this) {
                if (!isCurrent()) return false
                activeSocket = socket
            }
            socket.connect()
            val out = socket.outputStream
            val reader = BufferedReader(InputStreamReader(socket.inputStream, Charsets.UTF_8))
            synchronized(this) {
                if (!isCurrent()) return false
                activeOut = out
                connected = true
                prefs.edit().putString(KEY_LAST_MAC, device.address).apply()
                val host = device.name?.takeIf { it.isNotBlank() } ?: "电脑"
                report(true, "已通过蓝牙连接 $host")
            }
            while (isCurrent()) {
                // 电脑每 25 秒发送心跳。关闭当前套接字可唤醒阻塞的 readLine。
                timeout.cancel(false)
                timeout = timer.schedule({ closeQuietly(socket) }, 45, TimeUnit.SECONDS)
                val line = reader.readLine()?.trim() ?: break
                synchronized(this) {
                    if (isCurrent() && line.isNotEmpty()) onMessageLine(line)
                }
            }
        } catch (err: SecurityException) {
            throw err
        } catch (_: Exception) {
            // 断开、超时或主动停止均走统一清理流程。
        } finally {
            timeout.cancel(false)
            synchronized(this) {
                if (activeSocket === socket) {
                    activeSocket = null
                    activeOut = null
                    pendingSync = null
                }
            }
            closeQuietly(socket)
        }
        return connected
    }

    @SuppressLint("MissingPermission")
    private fun collectCandidates(adapter: BluetoothAdapter): List<BluetoothDevice> {
        val bonded = adapter.bondedDevices ?: return emptyList()
        if (bonded.isEmpty()) return emptyList()

        val lastMac = prefs.getString(KEY_LAST_MAC, null)
        return bonded.sortedBy { dev ->
            when {
                lastMac != null && dev.address.equals(lastMac, ignoreCase = true) -> 0
                dev.bluetoothClass?.majorDeviceClass == BluetoothClass.Device.Major.COMPUTER -> 1
                dev.bluetoothClass?.majorDeviceClass == BluetoothClass.Device.Major.UNCATEGORIZED -> 2
                else -> 3
            }
        }
    }

    private fun closeQuietly(socket: BluetoothSocket?) {
        try {
            socket?.close()
        } catch (_: Exception) {
        }
    }

    private fun sleepQuietly(ms: Long) {
        try {
            Thread.sleep(ms)
        } catch (_: InterruptedException) {
        }
    }

    companion object {
        // 与 pc-server/src/bridges/bt_bridge.rs 严格一致的专属 RFCOMM UUID
        private val SERVICE_UUID: UUID = UUID.fromString("7b4e9c10-6a3d-4f82-9e51-3c8a1b7d2048")
        private const val PREFS_NAME = "dsb_bt_prefs"
        private const val KEY_LAST_MAC = "last_pc_mac"
        private const val RETRY_MS = 2500L
    }
}
