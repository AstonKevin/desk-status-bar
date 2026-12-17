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
import java.util.concurrent.atomic.AtomicBoolean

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
    private val running = AtomicBoolean(false)
    private var workerThread: Thread? = null

    @Volatile
    private var activeSocket: BluetoothSocket? = null

    @Volatile
    private var activeOut: OutputStream? = null

    private val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun start() {
        if (!running.compareAndSet(false, true)) return
        workerThread = Thread({ runLoop() }, "dsb-bt-client").apply {
            isDaemon = true
            start()
        }
    }

    fun stop() {
        running.set(false)
        closeQuietly()
        workerThread?.interrupt()
        workerThread = null
    }

    fun requestSync() {
        val out = activeOut ?: return
        Thread({
            try {
                synchronized(out) {
                    out.write("sync\n".toByteArray(Charsets.UTF_8))
                    out.flush()
                }
            } catch (_: Exception) {
                closeQuietly()
            }
        }, "dsb-bt-sync").start()
    }

    @SuppressLint("MissingPermission")
    private fun runLoop() {
        val manager = context.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager
        val adapter: BluetoothAdapter? = manager?.adapter

        if (adapter == null) {
            onStateChanged(false, "本机不支持蓝牙")
            running.set(false)
            return
        }

        while (running.get()) {
            if (!adapter.isEnabled) {
                onStateChanged(false, "请开启手机蓝牙以连接电脑…")
                sleepQuietly(RETRY_MS)
                continue
            }

            val candidates = try {
                collectCandidates(adapter)
            } catch (_: SecurityException) {
                onStateChanged(false, "缺少蓝牙权限，点此授权")
                sleepQuietly(RETRY_MS)
                continue
            }

            if (candidates.isEmpty()) {
                onStateChanged(false, "请先在系统蓝牙中与电脑配对…")
                sleepQuietly(RETRY_MS)
                continue
            }

            onStateChanged(false, "正在通过蓝牙连接电脑…")
            var connectedDevice: BluetoothDevice? = null
            var socket: BluetoothSocket? = null

            for (device in candidates) {
                if (!running.get()) break
                val attempt = tryConnectDevice(device)
                if (attempt != null) {
                    connectedDevice = device
                    socket = attempt
                    break
                }
            }

            if (socket == null || connectedDevice == null) {
                onStateChanged(false, "等待电脑端启动蓝牙服务…")
                sleepQuietly(RETRY_MS)
                continue
            }

            // 记住上次成功连上的电脑 MAC 地址，下次优先直连
            prefs.edit().putString(KEY_LAST_MAC, connectedDevice.address).apply()
            activeSocket = socket
            activeOut = try {
                socket.outputStream
            } catch (_: Exception) {
                null
            }

            val hostName = connectedDevice.name?.takeIf { it.isNotBlank() } ?: "电脑"
            onStateChanged(true, "已通过蓝牙连接 $hostName")

            try {
                val reader = BufferedReader(InputStreamReader(socket.inputStream, Charsets.UTF_8))
                while (running.get()) {
                    val line = reader.readLine() ?: break
                    val trimmed = line.trim()
                    if (trimmed.isNotEmpty()) {
                        onMessageLine(trimmed)
                    }
                }
            } catch (_: Exception) {
                // 蓝牙断开后静默进入重连流程
            } finally {
                closeQuietly()
            }

            if (running.get()) {
                onStateChanged(false, "蓝牙已断开，正在重连…")
                sleepQuietly(RETRY_MS)
            }
        }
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

    @SuppressLint("MissingPermission")
    private fun tryConnectDevice(device: BluetoothDevice): BluetoothSocket? {
        var sock: BluetoothSocket? = null
        return try {
            sock = device.createRfcommSocketToServiceRecord(SERVICE_UUID)
            sock.connect()
            sock
        } catch (_: Exception) {
            try {
                sock?.close()
            } catch (_: Exception) {
            }
            null
        }
    }

    private fun closeQuietly() {
        val sock = activeSocket
        activeSocket = null
        activeOut = null
        try {
            sock?.close()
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
