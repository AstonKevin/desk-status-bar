(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))i(r);new MutationObserver(r=>{for(const a of r)if(a.type==="childList")for(const n of a.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&i(n)}).observe(document,{childList:!0,subtree:!0});function s(r){const a={};return r.integrity&&(a.integrity=r.integrity),r.referrerPolicy&&(a.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?a.credentials="include":r.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function i(r){if(r.ep)return;r.ep=!0;const a=s(r);fetch(r.href,a)}})();function Sr(t,e){t.indexOf(e)===-1&&t.push(e)}function Ue(t,e){const s=t.indexOf(e);s>-1&&t.splice(s,1)}const rt=(t,e,s)=>s>e?e:s<t?t:s;let pe=()=>{};const at={},ni=t=>/^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(t),Tr=t=>typeof t=="object"&&t!==null,oi=t=>/^0[^.\s]+$/u.test(t);function li(t){let e;return()=>(e===void 0&&(e=t()),e)}const wt=t=>t,je=(...t)=>t.reduce((e,s)=>i=>s(e(i))),Xe=(t,e,s)=>{const i=e-t;return i?(s-t)/i:1};class ci{constructor(){this.subscriptions=[]}add(e){return Sr(this.subscriptions,e),()=>Ue(this.subscriptions,e)}notify(e,s,i){const r=this.subscriptions.length;if(r)if(r===1)this.subscriptions[0](e,s,i);else for(let a=0;a<r;a++){const n=this.subscriptions[a];n&&n(e,s,i)}}getSize(){return this.subscriptions.length}clear(){this.subscriptions.length=0}}const N=t=>t*1e3,G=t=>t/1e3,di=(t,e)=>e?t*(1e3/e):0,Vr=(t,e,s)=>{const i=e-t;return((s-t)%i+i)%i+t},fi=(t,e,s)=>(((1-3*s+3*e)*t+(3*s-6*e))*t+3*e)*t,Ar=1e-7,Lr=12;function Cr(t,e,s,i,r){let a,n,o=0;do n=e+(s-e)/2,a=fi(n,i,r)-t,a>0?s=n:e=n;while(Math.abs(a)>Ar&&++o<Lr);return n}function Gt(t,e,s,i){if(t===e&&s===i)return wt;const r=a=>Cr(a,0,1,t,s);return a=>a===0||a===1?a:fi(r(a),e,i)}const hi=t=>e=>e<=.5?t(2*e)/2:(2-t(2*(1-e)))/2,Ye=t=>e=>1-t(1-e),ui=Gt(.33,1.53,.69,.99),Je=Ye(ui),pi=hi(Je),mi=t=>t>=1?1:(t*=2)<1?.5*Je(t):.5*(2-Math.pow(2,-10*(t-1))),ts=t=>1-Math.sin(Math.acos(t)),Hr=Ye(ts),gi=hi(ts),Fr=Gt(.42,0,1,1),$r=Gt(0,0,.58,1),yi=Gt(.42,0,.58,1),vi=t=>Array.isArray(t)&&typeof t[0]!="number";function xi(t,e){return vi(t)?t[Vr(0,t.length,e)]:t}const Mi=t=>Array.isArray(t)&&typeof t[0]=="number",Er={linear:wt,easeIn:Fr,easeInOut:yi,easeOut:$r,circIn:ts,circInOut:gi,circOut:Hr,backIn:Je,backInOut:pi,backOut:ui,anticipate:mi},Dr=t=>typeof t=="string",Ts=t=>{if(Mi(t)){pe(t.length===4);const[e,s,i,r]=t;return Gt(e,s,i,r)}else if(Dr(t))return Er[t];return t},Wt=["setup","read","resolveKeyframes","preUpdate","update","preRender","render","postRender"];function Zr(t){let e=new Set,s=new Set,i=!1,r=!1;const a=new WeakSet;let n={delta:0,timestamp:0,isProcessing:!1};function o(f){a.has(f)&&(d.schedule(f),t()),f(n)}const d={schedule:(f,l=!1,h=!1)=>{const p=h&&i?e:s;return l&&a.add(f),p.add(f),f},cancel:f=>{s.delete(f),a.delete(f)},process:f=>{if(n=f,i){r=!0;return}i=!0;const l=e;e=s,s=l,e.forEach(o),e.clear(),i=!1,r&&(r=!1,d.process(f))}};return d}const Pr=40;function ki(t,e){let s=!1,i=!0;const r={delta:0,timestamp:0,isProcessing:!1},a=()=>s=!0,n=Wt.reduce((A,w)=>(A[w]=Zr(a),A),{}),{setup:o,read:d,resolveKeyframes:f,preUpdate:l,update:h,preRender:u,render:p,postRender:v}=n,g=()=>{const A=at.useManualTiming,w=A?r.timestamp:performance.now();s=!1,A||(r.delta=i?1e3/60:Math.max(Math.min(w-r.timestamp,Pr),1)),r.timestamp=w,r.isProcessing=!0,o.process(r),d.process(r),f.process(r),l.process(r),h.process(r),u.process(r),p.process(r),v.process(r),r.isProcessing=!1,s&&e&&(i=!1,t(g))},y=()=>{s=!0,i=!0,r.isProcessing||t(g)};return{schedule:Wt.reduce((A,w)=>{const k=n[w];return A[w]=(L,C=!1,S=!1)=>(s||y(),k.schedule(L,C,S)),A},{}),cancel:A=>{for(let w=0;w<Wt.length;w++)n[Wt[w]].cancel(A)},state:r,steps:n}}const{schedule:U,cancel:we,state:se}=ki(typeof requestAnimationFrame<"u"?requestAnimationFrame:wt,!0);let Ut;function Br(){Ut=void 0}const R={now:()=>(Ut===void 0&&R.set(se.isProcessing||at.useManualTiming?se.timestamp:performance.now()),Ut),set:t=>{Ut=t,queueMicrotask(Br)}},bi=t=>e=>typeof e=="string"&&e.startsWith(t),wi=bi("--"),Rr=bi("var(--"),es=t=>Rr(t)?Ir.test(t.split("/*")[0].trim()):!1,Ir=/var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;function Vs(t){return typeof t!="string"?!1:t.split("/*")[0].includes("var(--")}const St={test:t=>typeof t=="number",parse:parseFloat,transform:t=>t},It={...St,transform:t=>rt(0,1,t)},zt={...St,default:1},$t=t=>Math.round(t*1e5)/1e5,ss=/-?(?:\d+(?:\.\d+)?|\.\d+)/gu;function _r(t){return t==null}const Or=/^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,is=(t,e)=>s=>!!(typeof s=="string"&&Or.test(s)&&s.startsWith(t)||e&&!_r(s)&&Object.prototype.hasOwnProperty.call(s,e)),Si=(t,e,s)=>i=>{if(typeof i!="string")return i;const[r,a,n,o]=i.match(ss);return{[t]:parseFloat(r),[e]:parseFloat(a),[s]:parseFloat(n),alpha:o!==void 0?parseFloat(o):1}},Nr=t=>rt(0,255,t),ye={...St,transform:t=>Math.round(Nr(t))},nt={test:is("rgb","red"),parse:Si("red","green","blue"),transform:({red:t,green:e,blue:s,alpha:i=1})=>"rgba("+ye.transform(t)+", "+ye.transform(e)+", "+ye.transform(s)+", "+$t(It.transform(i))+")"};function qr(t){let e="",s="",i="",r="";return t.length>5?(e=t.substring(1,3),s=t.substring(3,5),i=t.substring(5,7),r=t.substring(7,9)):(e=t.substring(1,2),s=t.substring(2,3),i=t.substring(3,4),r=t.substring(4,5),e+=e,s+=s,i+=i,r+=r),{red:parseInt(e,16),green:parseInt(s,16),blue:parseInt(i,16),alpha:r?parseInt(r,16)/255:1}}const Se={test:is("#"),parse:qr,transform:nt.transform},Qt=t=>({test:e=>typeof e=="string"&&e.endsWith(t)&&e.split(" ").length===1,parse:parseFloat,transform:e=>`${e}${t}`}),J=Qt("deg"),xt=Qt("%"),m=Qt("px"),Gr=Qt("vh"),Qr=Qt("vw"),As={...xt,parse:t=>xt.parse(t)/100,transform:t=>xt.transform(t*100)},vt={test:is("hsl","hue"),parse:Si("hue","saturation","lightness"),transform:({hue:t,saturation:e,lightness:s,alpha:i=1})=>"hsla("+Math.round(t)+", "+xt.transform($t(e))+", "+xt.transform($t(s))+", "+$t(It.transform(i))+")"},$={test:t=>nt.test(t)||Se.test(t)||vt.test(t),parse:t=>nt.test(t)?nt.parse(t):vt.test(t)?vt.parse(t):Se.parse(t),transform:t=>typeof t=="string"?t:t.hasOwnProperty("red")?nt.transform(t):vt.transform(t),getAnimatableNone:t=>{const e=$.parse(t);return e.alpha=0,$.transform(e)}},Kr=/(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;function Wr(t){var e,s;return isNaN(t)&&typeof t=="string"&&(((e=t.match(ss))==null?void 0:e.length)||0)+(((s=t.match(Kr))==null?void 0:s.length)||0)>0}const Ti="number",Vi="color",zr="var",Ur="var(",Ls="${}",jr=/var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;function kt(t){const e=t.toString(),s=[],i={color:[],number:[],var:[]},r=[];let a=0;const o=e.replace(jr,d=>($.test(d)?(i.color.push(a),r.push(Vi),s.push($.parse(d))):d.startsWith(Ur)?(i.var.push(a),r.push(zr),s.push(d)):(i.number.push(a),r.push(Ti),s.push(parseFloat(d))),++a,Ls)).split(Ls);return{values:s,split:o,indexes:i,types:r}}function Xr(t){return kt(t).values}function Ai({split:t,types:e}){const s=t.length;return i=>{let r="";for(let a=0;a<s;a++)if(r+=t[a],i[a]!==void 0){const n=e[a];n===Ti?r+=$t(i[a]):n===Vi?r+=$.transform(i[a]):r+=i[a]}return r}}function Yr(t){return Ai(kt(t))}const Jr=t=>typeof t=="number"?0:$.test(t)?$.getAnimatableNone(t):t,ta=(t,e)=>typeof t=="number"?e!=null&&e.trim().endsWith("/")?t:0:Jr(t);function ea(t){const e=kt(t);return Ai(e)(e.values.map((i,r)=>ta(i,e.split[r])))}const Q={test:Wr,parse:Xr,createTransformer:Yr,getAnimatableNone:ea};function ve(t,e,s){return s<0&&(s+=1),s>1&&(s-=1),s<1/6?t+(e-t)*6*s:s<1/2?e:s<2/3?t+(e-t)*(2/3-s)*6:t}function sa({hue:t,saturation:e,lightness:s,alpha:i}){t/=360,e/=100,s/=100;let r=0,a=0,n=0;if(!e)r=a=n=s;else{const o=s<.5?s*(1+e):s+e-s*e,d=2*s-o;r=ve(d,o,t+1/3),a=ve(d,o,t),n=ve(d,o,t-1/3)}return{red:Math.round(r*255),green:Math.round(a*255),blue:Math.round(n*255),alpha:i}}function ie(t,e){return s=>s>0?e:t}const Tt=(t,e,s)=>t+(e-t)*s,xe=(t,e,s)=>{const i=t*t,r=s*(e*e-i)+i;return r<0?0:Math.sqrt(r)},ia=[Se,nt,vt],ra=t=>ia.find(e=>e.test(t));function Cs(t){const e=ra(t);if(!e)return!1;let s=e.parse(t);return e===vt&&(s=sa(s)),s}const Hs=(t,e)=>{const s=Cs(t),i=Cs(e);if(!s||!i)return ie(t,e);const r={...s};return a=>(r.red=xe(s.red,i.red,a),r.green=xe(s.green,i.green,a),r.blue=xe(s.blue,i.blue,a),r.alpha=Tt(s.alpha,i.alpha,a),nt.transform(r))},Te=new Set(["none","hidden"]);function aa(t,e){return Te.has(t)?s=>s<=0?t:e:s=>s>=1?e:t}function na(t,e){return s=>Tt(t,e,s)}function rs(t){return typeof t=="number"?na:typeof t=="string"?es(t)?ie:$.test(t)?Hs:ca:Array.isArray(t)?Li:typeof t=="object"?$.test(t)?Hs:oa:ie}function Li(t,e){const s=[...t],i=s.length,r=t.map((a,n)=>rs(a)(a,e[n]));return a=>{for(let n=0;n<i;n++)s[n]=r[n](a);return s}}function oa(t,e){const s={...t,...e},i={};for(const r in s)t[r]!==void 0&&e[r]!==void 0&&(i[r]=rs(t[r])(t[r],e[r]));return r=>{for(const a in i)s[a]=i[a](r);return s}}function la(t,e){const s=[],i={color:0,var:0,number:0};for(let r=0;r<e.values.length;r++){const a=e.types[r],n=t.indexes[a][i[a]],o=t.values[n]??0;s[r]=o,i[a]++}return s}const ca=(t,e)=>{const s=Q.createTransformer(e),i=kt(t),r=kt(e);return i.indexes.var.length===r.indexes.var.length&&i.indexes.color.length===r.indexes.color.length&&i.indexes.number.length>=r.indexes.number.length?Te.has(t)&&!r.values.length||Te.has(e)&&!i.values.length?aa(t,e):je(Li(la(i,r),r.values),s):ie(t,e)};function Ci(t,e,s){return typeof t=="number"&&typeof e=="number"&&typeof s=="number"?Tt(t,e,s):rs(t)(t,e)}const da=t=>{const e=({timestamp:s})=>t(s);return{start:(s=!0)=>U.update(e,s),stop:()=>we(e),now:()=>se.isProcessing?se.timestamp:R.now()}},Hi=(t,e,s=10)=>{let i="";const r=Math.max(Math.round(e/s),2);for(let a=0;a<r;a++)i+=Math.round(t(a/(r-1))*1e4)/1e4+", ";return`linear(${i.substring(0,i.length-2)})`},re=2e4;function as(t){let e=0;const s=50;let i=t.next(e);for(;!i.done&&e<re;)e+=s,i=t.next(e);return e>=re?1/0:e}function Fi(t,e=100,s){const i=s({...t,keyframes:[0,e]}),r=Math.min(as(i),re);return{type:"keyframes",ease:a=>i.next(r*a).value/e,duration:G(r)}}const F={stiffness:100,damping:10,mass:1,velocity:0,duration:800,bounce:.3,visualDuration:.3,restSpeed:{granular:.01,default:2},restDelta:{granular:.005,default:.5},minDuration:.01,maxDuration:10,minDamping:.05,maxDamping:1};function Ve(t,e){return t*Math.sqrt(1-e*e)}const fa=12;function ha(t,e,s){let i=s;for(let r=1;r<fa;r++)i=i-t(i)/e(i);return i}const Me=.001;function ua({duration:t=F.duration,bounce:e=F.bounce,velocity:s=F.velocity,mass:i=F.mass}){let r,a,n=1-e;n=rt(F.minDamping,F.maxDamping,n),t=rt(F.minDuration,F.maxDuration,G(t)),n<1?(r=f=>{const l=f*n,h=l*t,u=l-s,p=Ve(f,n),v=Math.exp(-h);return Me-u/p*v},a=f=>{const h=f*n*t,u=h*s+s,p=Math.pow(n,2)*Math.pow(f,2)*t,v=Math.exp(-h),g=Ve(Math.pow(f,2),n);return(-r(f)+Me>0?-1:1)*((u-p)*v)/g}):(r=f=>{const l=Math.exp(-f*t),h=(f-s)*t+1;return-Me+l*h},a=f=>{const l=Math.exp(-f*t),h=(s-f)*(t*t);return l*h});const o=5/t,d=ha(r,a,o);if(t=N(t),isNaN(d))return{stiffness:F.stiffness,damping:F.damping,duration:t};{const f=Math.pow(d,2)*i;return{stiffness:f,damping:n*2*Math.sqrt(i*f),duration:t}}}const pa=["duration","bounce"],ma=["stiffness","damping","mass"];function Fs(t,e){return e.some(s=>t[s]!==void 0)}function ga(t){let e={velocity:F.velocity,stiffness:F.stiffness,damping:F.damping,mass:F.mass,isResolvedFromDuration:!1,...t};if(!Fs(t,ma)&&Fs(t,pa))if(e.velocity=0,t.visualDuration){const s=t.visualDuration,i=2*Math.PI/(s*1.2),r=i*i,a=2*rt(.05,1,1-(t.bounce||0))*Math.sqrt(r);e={...e,mass:F.mass,stiffness:r,damping:a}}else{const s=ua({...t,velocity:0});e={...e,...s,mass:F.mass},e.isResolvedFromDuration=!0}return e}function _t(t=F.visualDuration,e=F.bounce){const s=typeof t!="object"?{visualDuration:t,keyframes:[0,1],bounce:e}:t;let{restSpeed:i,restDelta:r}=s;const a=s.keyframes[0],n=s.keyframes[s.keyframes.length-1],o={done:!1,value:a},{stiffness:d,damping:f,mass:l,duration:h,velocity:u,isResolvedFromDuration:p}=ga({...s,velocity:-G(s.velocity||0)}),v=u||0,g=f/(2*Math.sqrt(d*l)),y=n-a,x=G(Math.sqrt(d/l)),T=Math.abs(y)<5;i||(i=T?F.restSpeed.granular:F.restSpeed.default),r||(r=T?F.restDelta.granular:F.restDelta.default);let A,w,k,L,C,S;if(g<1)k=Ve(x,g),L=(v+g*x*y)/k,A=M=>{const H=Math.exp(-g*x*M);return n-H*(L*Math.sin(k*M)+y*Math.cos(k*M))},C=g*x*L+y*k,S=g*x*y-L*k,w=M=>Math.exp(-g*x*M)*(C*Math.sin(k*M)+S*Math.cos(k*M));else if(g===1){A=H=>n-Math.exp(-x*H)*(y+(v+x*y)*H);const M=v+x*y;w=H=>Math.exp(-x*H)*(x*M*H-v)}else{const M=x*Math.sqrt(g*g-1);A=_=>{const j=Math.exp(-g*x*_),X=Math.min(M*_,300);return n-j*((v+g*x*y)*Math.sinh(X)+M*y*Math.cosh(X))/M};const H=(v+g*x*y)/M,I=g*x*H-y*M,K=g*x*y-H*M;w=_=>{const j=Math.exp(-g*x*_),X=Math.min(M*_,300);return j*(I*Math.sinh(X)+K*Math.cosh(X))}}const V={calculatedDuration:p&&h||null,velocity:M=>N(w(M)),next:M=>{if(!p&&g<1){const I=Math.exp(-g*x*M),K=Math.sin(k*M),_=Math.cos(k*M),j=n-I*(L*K+y*_),X=N(I*(C*K+S*_));return o.done=Math.abs(X)<=i&&Math.abs(n-j)<=r,o.value=o.done?n:j,o}const H=A(M);if(p)o.done=M>=h;else{const I=N(w(M));o.done=Math.abs(I)<=i&&Math.abs(n-H)<=r}return o.value=o.done?n:H,o},toString:()=>{const M=Math.min(as(V),re),H=Hi(I=>V.next(M*I).value,M,30);return M+"ms "+H},toTransition:()=>{}};return V}_t.applyToOptions=t=>{const e=Fi(t,100,_t);return t.ease=e.ease,t.duration=N(e.duration),t.type="keyframes",t};const ya=5;function $i(t,e,s){const i=Math.max(e-ya,0);return di(s-t(i),e-i)}function Ae({keyframes:t,velocity:e=0,power:s=.8,timeConstant:i=325,bounceDamping:r=10,bounceStiffness:a=500,modifyTarget:n,min:o,max:d,restDelta:f=.5,restSpeed:l}){const h=t[0],u={done:!1,value:h},p=S=>o!==void 0&&S<o||d!==void 0&&S>d,v=S=>o===void 0?d:d===void 0||Math.abs(o-S)<Math.abs(d-S)?o:d;let g=s*e;const y=h+g,x=n===void 0?y:n(y);x!==y&&(g=x-h);const T=S=>-g*Math.exp(-S/i),A=S=>x+T(S),w=S=>{const V=T(S),M=A(S);u.done=Math.abs(V)<=f,u.value=u.done?x:M};let k,L;const C=S=>{p(u.value)&&(k=S,L=_t({keyframes:[u.value,v(u.value)],velocity:$i(A,S,u.value),damping:r,stiffness:a,restDelta:f,restSpeed:l}))};return C(0),{calculatedDuration:null,next:S=>{let V=!1;return!L&&k===void 0&&(V=!0,w(S),C(S)),k!==void 0&&S>=k?L.next(S-k):(!V&&w(S),u)}}}function va(t,e,s){const i=[],r=s||at.mix||Ci,a=t.length-1;for(let n=0;n<a;n++){let o=r(t[n],t[n+1]);if(e){const d=Array.isArray(e)?e[n]||wt:e;o=je(d,o)}i.push(o)}return i}function xa(t,e,{clamp:s=!0,ease:i,mixer:r}={}){const a=t.length;if(pe(a===e.length),a===1)return()=>e[0];if(a===2&&e[0]===e[1])return()=>e[1];const n=t[0]===t[1];t[0]>t[a-1]&&(t=[...t].reverse(),e=[...e].reverse());const o=va(e,i,r),d=o.length,f=l=>{if(n&&l<t[0])return e[0];let h=0;if(d>1)for(;h<t.length-2&&!(l<t[h+1]);h++);const u=Xe(t[h],t[h+1],l);return o[h](u)};return s?l=>f(rt(t[0],t[a-1],l)):f}function Ei(t,e){const s=t[t.length-1];for(let i=1;i<=e;i++){const r=Xe(0,e,i);t.push(Tt(s,1,r))}}function Di(t){const e=[0];return Ei(e,t.length-1),e}function Ma(t,e){return t.map(s=>s*e)}function ka(t,e){return t.map(()=>e||yi).splice(0,t.length-1)}function Et({duration:t=300,keyframes:e,times:s,ease:i="easeInOut"}){const r=vi(i)?i.map(Ts):Ts(i),a={done:!1,value:e[0]},n=Ma(s&&s.length===e.length?s:Di(e),t),o=xa(n,e,{ease:Array.isArray(r)?r:ka(e,r)});return{calculatedDuration:t,next:d=>(a.value=o(d),a.done=d>=t,a)}}const ba=t=>t!==null;function me(t,{repeat:e,repeatType:s="loop"},i,r=1){const a=t.filter(ba),o=r<0||e&&s!=="loop"&&e%2===1?0:a.length-1;return!o||i===void 0?a[o]:i}const wa={decay:Ae,inertia:Ae,tween:Et,keyframes:Et,spring:_t};function Zi(t){typeof t.type=="string"&&(t.type=wa[t.type])}class ns{constructor(){this.updateFinished()}get finished(){return this._finished}updateFinished(){this._finished=new Promise(e=>{this.resolve=e})}notifyFinished(){this.resolve()}then(e,s){return this.finished.then(e,s)}}const Sa=t=>t/100;class ae extends ns{constructor(e){super(),this.state="idle",this.startTime=null,this.isStopped=!1,this.currentTime=0,this.holdTime=null,this.playbackSpeed=1,this.delayState={done:!1,value:void 0},this.stop=()=>{var i,r;const{motionValue:s}=this.options;s&&s.updatedAt!==R.now()&&this.tick(R.now()),this.isStopped=!0,this.state!=="idle"&&(this.teardown(),(r=(i=this.options).onStop)==null||r.call(i))},this.options=e,this.initAnimation(),this.play(),e.autoplay===!1&&this.pause()}initAnimation(){const{options:e}=this;Zi(e);const{type:s=Et,repeat:i=0,repeatDelay:r=0,repeatType:a,velocity:n=0}=e;let{keyframes:o}=e;const d=s||Et;d!==Et&&typeof o[0]!="number"&&(this.mixKeyframes=je(Sa,Ci(o[0],o[1])),o=[0,100]);const f=d({...e,keyframes:o});a==="mirror"&&(this.mirroredGenerator=d({...e,keyframes:[...o].reverse(),velocity:-n})),f.calculatedDuration===null&&(f.calculatedDuration=as(f));const{calculatedDuration:l}=f;this.calculatedDuration=l,this.resolvedDuration=l+r,this.totalDuration=this.resolvedDuration*(i+1)-r,this.generator=f}updateTime(e){const s=Math.round(e-this.startTime)*this.playbackSpeed;this.holdTime!==null?this.currentTime=this.holdTime:this.currentTime=s}tick(e,s=!1){const{generator:i,totalDuration:r,mixKeyframes:a,mirroredGenerator:n,resolvedDuration:o,calculatedDuration:d}=this;if(this.startTime===null)return i.next(0);const{delay:f=0,keyframes:l,repeat:h,repeatType:u,repeatDelay:p,type:v,onUpdate:g,finalKeyframe:y}=this.options;this.speed>0?this.startTime=Math.min(this.startTime,e):this.speed<0&&(this.startTime=Math.min(e-r/this.speed,this.startTime)),s?this.currentTime=e:this.updateTime(e);const x=this.currentTime-f*(this.playbackSpeed>=0?1:-1),T=this.playbackSpeed>=0?x<0:x>r;this.currentTime=Math.max(x,0),this.state==="finished"&&this.holdTime===null&&(this.currentTime=r);let A=this.currentTime,w=i;if(h){const S=Math.min(this.currentTime,r)/o;let V=Math.floor(S),M=S%1;!M&&S>=1&&(M=1),M===1&&V--,V=Math.min(V,h+1),!!(V%2)&&(u==="reverse"?(M=1-M,p&&(M-=p/o)):u==="mirror"&&(w=n)),A=rt(0,1,M)*o}let k;T?(this.delayState.value=l[0],k=this.delayState):k=w.next(A),a&&!T&&(k.value=a(k.value));let{done:L}=k;!T&&d!==null&&(L=this.playbackSpeed>=0?this.currentTime>=r:this.currentTime<=0);const C=this.holdTime===null&&(this.state==="finished"||this.state==="running"&&L);return C&&v!==Ae&&(k.value=me(l,this.options,y,this.speed)),g&&g(k.value),C&&this.finish(),k}then(e,s){return this.finished.then(e,s)}get duration(){return G(this.calculatedDuration)}get iterationDuration(){const{delay:e=0}=this.options||{};return this.duration+G(e)}get time(){return G(this.currentTime)}set time(e){e=N(e),this.currentTime=e,this.startTime===null||this.holdTime!==null||this.playbackSpeed===0?this.holdTime=e:this.driver&&(this.startTime=this.driver.now()-e/this.playbackSpeed),this.driver?this.driver.start(!1):(this.startTime=0,this.state="paused",this.holdTime=e,this.tick(e))}getGeneratorVelocity(){const e=this.currentTime;if(e<=0)return this.options.velocity||0;if(this.generator.velocity)return this.generator.velocity(e);const s=this.generator.next(e).value;return $i(i=>this.generator.next(i).value,e,s)}get speed(){return this.playbackSpeed}set speed(e){const s=this.playbackSpeed!==e;s&&this.driver&&this.updateTime(R.now()),this.playbackSpeed=e,s&&this.driver&&(this.time=G(this.currentTime))}play(){var r,a;if(this.isStopped)return;const{driver:e=da,startTime:s}=this.options;this.driver||(this.driver=e(n=>this.tick(n))),(a=(r=this.options).onPlay)==null||a.call(r);const i=this.driver.now();this.state==="finished"?(this.updateFinished(),this.startTime=i):this.holdTime!==null?this.startTime=i-this.holdTime:this.startTime||(this.startTime=s??i),this.state==="finished"&&this.speed<0&&(this.startTime+=this.calculatedDuration),this.holdTime=null,this.state="running",this.driver.start()}pause(){this.state="paused",this.updateTime(R.now()),this.holdTime=this.currentTime}complete(){this.state!=="running"&&this.play(),this.state="finished",this.holdTime=null}finish(){var e,s;this.notifyFinished(),this.teardown(),this.state="finished",(s=(e=this.options).onComplete)==null||s.call(e)}cancel(){var e,s;this.holdTime=null,this.startTime=0,this.tick(0),this.teardown(),(s=(e=this.options).onCancel)==null||s.call(e)}teardown(){this.state="idle",this.stopDriver(),this.startTime=this.holdTime=null}stopDriver(){this.driver&&(this.driver.stop(),this.driver=void 0)}sample(e){return this.startTime=0,this.tick(e,!0)}attachTimeline(e){var s;return this.options.allowFlatten&&(this.options.type="keyframes",this.options.ease="linear",this.initAnimation()),(s=this.driver)==null||s.stop(),e.observe(this)}}function Ta(t){for(let e=1;e<t.length;e++)t[e]??(t[e]=t[e-1])}const ot=t=>t*180/Math.PI,Le=t=>{const e=ot(Math.atan2(t[1],t[0]));return Ce(e)},Va={x:4,y:5,translateX:4,translateY:5,scaleX:0,scaleY:3,scale:t=>(Math.abs(t[0])+Math.abs(t[3]))/2,rotate:Le,rotateZ:Le,skewX:t=>ot(Math.atan(t[1])),skewY:t=>ot(Math.atan(t[2])),skew:t=>(Math.abs(t[1])+Math.abs(t[2]))/2},Ce=t=>(t=t%360,t<0&&(t+=360),t),$s=Le,Es=t=>Math.sqrt(t[0]*t[0]+t[1]*t[1]),Ds=t=>Math.sqrt(t[4]*t[4]+t[5]*t[5]),Aa={x:12,y:13,z:14,translateX:12,translateY:13,translateZ:14,scaleX:Es,scaleY:Ds,scale:t=>(Es(t)+Ds(t))/2,rotateX:t=>Ce(ot(Math.atan2(t[6],t[5]))),rotateY:t=>Ce(ot(Math.atan2(-t[2],t[0]))),rotateZ:$s,rotate:$s,skewX:t=>ot(Math.atan(t[4])),skewY:t=>ot(Math.atan(t[1])),skew:t=>(Math.abs(t[1])+Math.abs(t[4]))/2};function He(t){return t.includes("scale")?1:0}function Fe(t,e){if(!t||t==="none")return He(e);const s=t.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);let i,r;if(s)i=Aa,r=s;else{const o=t.match(/^matrix\(([-\d.e\s,]+)\)$/u);i=Va,r=o}if(!r)return He(e);const a=i[e],n=r[1].split(",").map(Ca);return typeof a=="function"?a(n):n[a]}const La=(t,e)=>{const{transform:s="none"}=getComputedStyle(t);return Fe(s,e)};function Ca(t){return parseFloat(t.trim())}const Vt=["transformPerspective","x","y","z","translateX","translateY","translateZ","scale","scaleX","scaleY","rotate","rotateX","rotateY","rotateZ","skew","skewX","skewY"],At=new Set([...Vt,"pathRotation"]),Zs=t=>t===St||t===m,Ha=new Set(["x","y","z"]),Fa=Vt.filter(t=>!Ha.has(t));function $a(t){const e=[];return Fa.forEach(s=>{const i=t.getValue(s);i!==void 0&&(e.push([s,i.get()]),i.set(s.startsWith("scale")?1:0))}),e}const st={width:({x:t},{paddingLeft:e="0",paddingRight:s="0",boxSizing:i})=>{const r=t.max-t.min;return i==="border-box"?r:r-parseFloat(e)-parseFloat(s)},height:({y:t},{paddingTop:e="0",paddingBottom:s="0",boxSizing:i})=>{const r=t.max-t.min;return i==="border-box"?r:r-parseFloat(e)-parseFloat(s)},top:(t,{top:e})=>parseFloat(e),left:(t,{left:e})=>parseFloat(e),bottom:({y:t},{top:e})=>parseFloat(e)+(t.max-t.min),right:({x:t},{left:e})=>parseFloat(e)+(t.max-t.min),x:(t,{transform:e})=>Fe(e,"x"),y:(t,{transform:e})=>Fe(e,"y")};st.translateX=st.x;st.translateY=st.y;const ct=new Set;let $e=!1,Ee=!1,De=!1;function Pi(){if(Ee){const t=Array.from(ct).filter(i=>i.needsMeasurement),e=new Set(t.map(i=>i.element)),s=new Map;e.forEach(i=>{const r=$a(i);r.length&&(s.set(i,r),i.render())}),t.forEach(i=>i.measureInitialState()),e.forEach(i=>{i.render();const r=s.get(i);r&&r.forEach(([a,n])=>{var o;(o=i.getValue(a))==null||o.set(n)})}),t.forEach(i=>i.measureEndState()),t.forEach(i=>{i.suspendedScrollY!==void 0&&window.scrollTo(0,i.suspendedScrollY)})}Ee=!1,$e=!1,ct.forEach(t=>t.complete(De)),ct.clear()}function Bi(){ct.forEach(t=>{t.readKeyframes(),t.needsMeasurement&&(Ee=!0)})}function Ea(){De=!0,Bi(),Pi(),De=!1}class os{constructor(e,s,i,r,a,n=!1){this.state="pending",this.isAsync=!1,this.needsMeasurement=!1,this.unresolvedKeyframes=[...e],this.onComplete=s,this.name=i,this.motionValue=r,this.element=a,this.isAsync=n}scheduleResolve(){this.state="scheduled",this.isAsync?(ct.add(this),$e||($e=!0,U.read(Bi),U.resolveKeyframes(Pi))):(this.readKeyframes(),this.complete())}readKeyframes(){const{unresolvedKeyframes:e,name:s,element:i,motionValue:r}=this;if(e[0]===null){const a=r==null?void 0:r.get(),n=e[e.length-1];if(a!==void 0)e[0]=a;else if(i&&s){const o=i.readValue(s,n);o!=null&&(e[0]=o)}e[0]===void 0&&(e[0]=n),r&&a===void 0&&r.set(e[0])}Ta(e)}setFinalKeyframe(){}measureInitialState(){}renderEndStyles(){}measureEndState(){}complete(e=!1){this.state="complete",this.onComplete(this.unresolvedKeyframes,this.finalKeyframe,e),ct.delete(this)}cancel(){this.state==="scheduled"&&(ct.delete(this),this.state="pending")}resume(){this.state==="pending"&&this.scheduleResolve()}}const Da=t=>t.startsWith("--");function Ri(t,e,s){Da(e)?t.style.setProperty(e,s):t.style[e]=s}const Za={};function Ii(t,e){const s=li(t);return()=>Za[e]??s()}const Pa=Ii(()=>window.ScrollTimeline!==void 0,"scrollTimeline"),_i=Ii(()=>{try{document.createElement("div").animate({opacity:0},{easing:"linear(0, 1)"})}catch{return!1}return!0},"linearEasing"),Ft=([t,e,s,i])=>`cubic-bezier(${t}, ${e}, ${s}, ${i})`,Ps={linear:"linear",ease:"ease",easeIn:"ease-in",easeOut:"ease-out",easeInOut:"ease-in-out",circIn:Ft([0,.65,.55,1]),circOut:Ft([.55,0,1,.45]),backIn:Ft([.31,.01,.66,-.59]),backOut:Ft([.33,1.53,.69,.99])};function Oi(t,e){if(t)return typeof t=="function"?_i()?Hi(t,e):"ease-out":Mi(t)?Ft(t):Array.isArray(t)?t.map(s=>Oi(s,e)||Ps.easeOut):Ps[t]}function Ba(t,e,s,{delay:i=0,duration:r=300,repeat:a=0,repeatType:n="loop",ease:o="easeOut",times:d}={},f=void 0){const l={[e]:s};d&&(l.offset=d);const h=Oi(o,r);Array.isArray(h)&&(l.easing=h);const u={delay:i,duration:r,easing:Array.isArray(h)?"linear":h,fill:"both",iterations:a+1,direction:n==="reverse"?"alternate":"normal"};return f&&(u.pseudoElement=f),t.animate(l,u)}function ls(t){return typeof t=="function"&&"applyToOptions"in t}function Ra({type:t,...e}){return ls(t)&&_i()?t.applyToOptions(e):(e.duration??(e.duration=300),e.ease??(e.ease="easeOut"),e)}class Ni extends ns{constructor(e){if(super(),this.finishedTime=null,this.isStopped=!1,this.manualStartTime=null,!e)return;const{element:s,name:i,keyframes:r,pseudoElement:a,allowFlatten:n=!1,finalKeyframe:o,onComplete:d}=e;this.isPseudoElement=!!a,this.allowFlatten=n,this.options=e,pe(typeof e.type!="string");const f=Ra(e);this.animation=Ba(s,i,r,f,a),f.autoplay===!1&&this.animation.pause(),this.animation.onfinish=()=>{if(this.finishedTime=this.time,!a){const l=me(r,this.options,o,this.speed);this.updateMotionValue&&this.updateMotionValue(l),Ri(s,i,l),this.animation.cancel()}d==null||d(),this.notifyFinished()}}play(){this.isStopped||(this.manualStartTime=null,this.animation.play(),this.state==="finished"&&this.updateFinished())}pause(){this.animation.pause()}complete(){var e,s;(s=(e=this.animation).finish)==null||s.call(e)}cancel(){try{this.animation.cancel()}catch{}}stop(){if(this.isStopped)return;this.isStopped=!0;const{state:e}=this;e==="idle"||e==="finished"||(this.updateMotionValue?this.updateMotionValue():this.commitStyles(),this.isPseudoElement||this.cancel())}commitStyles(){var s,i,r;const e=(s=this.options)==null?void 0:s.element;!this.isPseudoElement&&(e!=null&&e.isConnected)&&((r=(i=this.animation).commitStyles)==null||r.call(i))}get duration(){var s,i;const e=((i=(s=this.animation.effect)==null?void 0:s.getComputedTiming)==null?void 0:i.call(s).duration)||0;return G(Number(e))}get iterationDuration(){const{delay:e=0}=this.options||{};return this.duration+G(e)}get time(){return G(Number(this.animation.currentTime)||0)}set time(e){const s=this.finishedTime!==null;this.manualStartTime=null,this.finishedTime=null,this.animation.currentTime=N(e),s&&this.animation.pause()}get speed(){return this.animation.playbackRate}set speed(e){e<0&&(this.finishedTime=null),this.animation.playbackRate=e}get state(){return this.finishedTime!==null?"finished":this.animation.playState}get startTime(){return this.manualStartTime??Number(this.animation.startTime)}set startTime(e){this.manualStartTime=this.animation.startTime=e}attachTimeline({timeline:e,rangeStart:s,rangeEnd:i,observe:r}){var a;return this.allowFlatten&&((a=this.animation.effect)==null||a.updateTiming({easing:"linear"})),this.animation.onfinish=null,e&&Pa()?(this.animation.timeline=e,s&&(this.animation.rangeStart=s),i&&(this.animation.rangeEnd=i),wt):r(this)}}const qi={anticipate:mi,backInOut:pi,circInOut:gi};function Ia(t){return t in qi}function _a(t){typeof t.ease=="string"&&Ia(t.ease)&&(t.ease=qi[t.ease])}const ke=10;class Oa extends Ni{constructor(e){_a(e),Zi(e),super(e),e.startTime!==void 0&&e.autoplay!==!1&&(this.startTime=e.startTime),this.options=e}updateMotionValue(e){const{motionValue:s,onUpdate:i,onComplete:r,element:a,...n}=this.options;if(!s)return;if(e!==void 0){s.set(e);return}const o=new ae({...n,autoplay:!1}),d=Math.max(ke,R.now()-this.startTime),f=rt(0,ke,d-ke),l=o.sample(d).value,{name:h}=this.options;a&&h&&Ri(a,h,l),s.setWithVelocity(o.sample(Math.max(0,d-f)).value,l,f),o.stop()}}const Bs=(t,e)=>e==="zIndex"?!1:!!(typeof t=="number"||Array.isArray(t)||typeof t=="string"&&(Q.test(t)||t==="0")&&!t.startsWith("url("));function Na(t){const e=t[0];if(t.length===1)return!0;for(let s=0;s<t.length;s++)if(t[s]!==e)return!0}function qa(t,e,s,i){const r=t[0];if(r===null)return!1;if(e==="display"||e==="visibility")return!0;const a=t[t.length-1],n=Bs(r,e),o=Bs(a,e);return!n||!o?!1:Na(t)||(s==="spring"||ls(s))&&i}function Ze(t){t.duration=0,t.type="keyframes"}const Gi=new Set(["opacity","clipPath","filter","transform","backgroundColor"]),Ga=/^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;function Qa(t){for(let e=0;e<t.length;e++)if(typeof t[e]=="string"&&Ga.test(t[e]))return!0;return!1}const Ka=new Set(["color","backgroundColor","outlineColor","fill","stroke","borderColor","borderTopColor","borderRightColor","borderBottomColor","borderLeftColor"]),Wa=li(()=>Object.hasOwnProperty.call(Element.prototype,"animate"));function za(t){var h;const{motionValue:e,name:s,repeatDelay:i,repeatType:r,damping:a,type:n,keyframes:o}=t,d=(h=e==null?void 0:e.owner)==null?void 0:h.current;if(!(d instanceof HTMLElement)&&!(d instanceof SVGElement))return!1;const{onUpdate:f,transformTemplate:l}=e.owner.getProps();return Wa()&&s&&(Gi.has(s)||Ka.has(s)&&Qa(o))&&(s!=="transform"||!l)&&!f&&!i&&r!=="mirror"&&a!==0&&n!=="inertia"}const Ua=40;class ja extends ns{constructor({autoplay:e=!0,delay:s=0,type:i="keyframes",repeat:r=0,repeatDelay:a=0,repeatType:n="loop",keyframes:o,name:d,motionValue:f,element:l,...h}){var v;super(),this.stop=()=>{var g,y;this._animation&&(this._animation.stop(),(g=this.stopTimeline)==null||g.call(this)),(y=this.keyframeResolver)==null||y.cancel()},this.createdAt=R.now();const u={autoplay:e,delay:s,type:i,repeat:r,repeatDelay:a,repeatType:n,name:d,motionValue:f,element:l,...h},p=(l==null?void 0:l.KeyframeResolver)||os;this.keyframeResolver=new p(o,(g,y,x)=>this.onKeyframesResolved(g,y,u,!x),d,f,l),(v=this.keyframeResolver)==null||v.scheduleResolve()}onKeyframesResolved(e,s,i,r){var x,T;this.keyframeResolver=void 0;const{name:a,type:n,velocity:o,delay:d,isHandoff:f,onUpdate:l}=i;this.resolvedAt=R.now();let h=!0;qa(e,a,n,o)||(h=!1,(at.instantAnimations||!d)&&(l==null||l(me(e,i,s))),e[0]=e[e.length-1],Ze(i),i.repeat=0);const p={startTime:r?this.resolvedAt?this.resolvedAt-this.createdAt>Ua?this.resolvedAt:this.createdAt:this.createdAt:void 0,finalKeyframe:s,...i,keyframes:e},v=h&&!f&&za(p),g=(T=(x=p.motionValue)==null?void 0:x.owner)==null?void 0:T.current;let y;if(v)try{y=new Oa({...p,element:g})}catch{y=new ae(p)}else y=new ae(p);y.finished.then(()=>{this.notifyFinished()}).catch(wt),this.pendingTimeline&&(this.stopTimeline=y.attachTimeline(this.pendingTimeline),this.pendingTimeline=void 0),this._animation=y}get finished(){return this._animation?this.animation.finished:this._finished}then(e,s){return this.finished.finally(e).then(()=>{})}get animation(){var e;return this._animation||((e=this.keyframeResolver)==null||e.resume(),Ea()),this._animation}get duration(){return this.animation.duration}get iterationDuration(){return this.animation.iterationDuration}get time(){return this.animation.time}set time(e){this.animation.time=e}get speed(){return this.animation.speed}get state(){return this.animation.state}set speed(e){this.animation.speed=e}get startTime(){return this.animation.startTime}attachTimeline(e){return this._animation?this.stopTimeline=this.animation.attachTimeline(e):this.pendingTimeline=e,()=>this.stop()}play(){this.animation.play()}pause(){this.animation.pause()}complete(){this.animation.complete()}cancel(){var e;this._animation&&this.animation.cancel(),(e=this.keyframeResolver)==null||e.cancel()}}class Xa{constructor(e){this.stop=()=>this.runAll("stop"),this.animations=e.filter(Boolean)}get finished(){return Promise.all(this.animations.map(e=>e.finished))}getAll(e){return this.animations[0][e]}setAll(e,s){for(let i=0;i<this.animations.length;i++)this.animations[i][e]=s}attachTimeline(e){const s=this.animations.map(i=>i.attachTimeline(e));return()=>{s.forEach((i,r)=>{i&&i(),this.animations[r].stop()})}}get time(){return this.getAll("time")}set time(e){this.setAll("time",e)}get speed(){return this.getAll("speed")}set speed(e){this.setAll("speed",e)}get state(){return this.getAll("state")}get startTime(){return this.getAll("startTime")}get duration(){return Rs(this.animations,"duration")}get iterationDuration(){return Rs(this.animations,"iterationDuration")}runAll(e){this.animations.forEach(s=>s[e]())}play(){this.runAll("play")}pause(){this.runAll("pause")}cancel(){this.runAll("cancel")}complete(){this.runAll("complete")}}function Rs(t,e){let s=0;for(let i=0;i<t.length;i++){const r=t[i][e];r!==null&&r>s&&(s=r)}return s}class Ya extends Xa{then(e,s){return this.finished.finally(e).then(()=>{})}}const Is=30,Ja=t=>!isNaN(parseFloat(t));class tn{constructor(e,s={}){this.canTrackVelocity=null,this.events={},this.updateAndNotify=i=>{var a;const r=R.now();if(this.updatedAt!==r&&this.setPrevFrameValue(),this.prev=this.current,this.setCurrent(i),this.current!==this.prev&&((a=this.events.change)==null||a.notify(this.current),this.dependents))for(const n of this.dependents)n.dirty()},this.hasAnimated=!1,this.setCurrent(e),this.owner=s.owner}setCurrent(e){this.current=e,this.updatedAt=R.now(),this.canTrackVelocity===null&&e!==void 0&&(this.canTrackVelocity=Ja(this.current))}setPrevFrameValue(e=this.current){this.prevFrameValue=e,this.prevUpdatedAt=this.updatedAt}onChange(e){return this.on("change",e)}on(e,s){this.events[e]||(this.events[e]=new ci);const i=this.events[e].add(s);return e==="change"?()=>{i(),U.read(()=>{this.events.change.getSize()||this.stop()})}:i}clearListeners(){for(const e in this.events)this.events[e].clear()}attach(e,s){this.passiveEffect=e,this.stopPassiveEffect=s}set(e){this.passiveEffect?this.passiveEffect(e,this.updateAndNotify):this.updateAndNotify(e)}setWithVelocity(e,s,i){this.set(s),this.prev=void 0,this.prevFrameValue=e,this.prevUpdatedAt=this.updatedAt-i}jump(e,s=!0){this.updateAndNotify(e),this.prev=e,this.prevUpdatedAt=this.prevFrameValue=void 0,s&&this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}dirty(){var e;(e=this.events.change)==null||e.notify(this.current)}addDependent(e){this.dependents||(this.dependents=new Set),this.dependents.add(e)}removeDependent(e){this.dependents&&this.dependents.delete(e)}get(){return this.current}getPrevious(){return this.prev}getVelocity(){const e=R.now();if(!this.canTrackVelocity||this.prevFrameValue===void 0||e-this.updatedAt>Is)return 0;const s=Math.min(this.updatedAt-this.prevUpdatedAt,Is);return di(parseFloat(this.current)-parseFloat(this.prevFrameValue),s)}start(e){return this.stop(),new Promise(s=>{this.hasAnimated=!0,this.animation=e(s),this.events.animationStart&&this.events.animationStart.notify()}).then(()=>{this.events.animationComplete&&this.events.animationComplete.notify(),this.clearAnimation()})}stop(){this.animation&&(this.animation.stop(),this.events.animationCancel&&this.events.animationCancel.notify()),this.clearAnimation()}isAnimating(){return!!this.animation}clearAnimation(){delete this.animation}destroy(){var e,s;(e=this.dependents)==null||e.clear(),(s=this.events.destroy)==null||s.notify(),this.clearListeners(),this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}}function bt(t,e){return new tn(t,e)}function Qi(t,e){if(t!=null&&t.inherit&&e){const{inherit:s,...i}=t;return{...e,...i}}return t}function Ki(t,e){const s=(t==null?void 0:t[e])??(t==null?void 0:t.default)??t;return s!==t?Qi(s,t):s}const en={type:"spring",stiffness:500,damping:25,restSpeed:10},sn=t=>({type:"spring",stiffness:550,damping:t===0?2*Math.sqrt(550):30,restSpeed:10}),rn={type:"keyframes",duration:.8},an={type:"keyframes",ease:[.25,.1,.35,1],duration:.3},nn=(t,{keyframes:e})=>e.length>2?rn:At.has(t)?t.startsWith("scale")?sn(e[1]):en:an,on=new Set(["when","delay","delayChildren","staggerChildren","staggerDirection","repeat","repeatType","repeatDelay","from","elapsed"]);function ln(t){for(const e in t)if(!on.has(e))return!0;return!1}const Wi=(t,e,s,i={},r,a)=>n=>{const o=Ki(i,t)||{},d=o.delay||i.delay||0;let{elapsed:f=0}=i;f=f-N(d);const l={keyframes:Array.isArray(s)?s:[null,s],ease:"easeOut",velocity:e.getVelocity(),...o,delay:-f,onUpdate:u=>{e.set(u),o.onUpdate&&o.onUpdate(u)},onComplete:()=>{n(),o.onComplete&&o.onComplete()},name:t,motionValue:e,element:a?void 0:r};ln(o)||Object.assign(l,nn(t,l)),l.duration&&(l.duration=N(l.duration)),l.repeatDelay&&(l.repeatDelay=N(l.repeatDelay)),l.from!==void 0&&(l.keyframes[0]=l.from);let h=!1;if((l.type===!1||l.duration===0&&!l.repeatDelay)&&(Ze(l),l.delay===0&&(h=!0)),(at.instantAnimations||at.skipAnimations||r!=null&&r.shouldSkipAnimations||o.skipAnimations)&&(h=!0,Ze(l),l.delay=0),l.allowFlatten=!o.type&&!o.ease,h&&!a&&e.get()!==void 0){const u=me(l.keyframes,o);if(u!==void 0){U.update(()=>{l.onUpdate(u),l.onComplete()});return}}return o.isSync?new ae(l):new ja(l)},cn=/^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;function dn(t){const e=cn.exec(t);if(!e)return[,];const[,s,i,r]=e;return[`--${s??i}`,r]}function zi(t,e,s=1){const[i,r]=dn(t);if(!i)return;const a=window.getComputedStyle(e).getPropertyValue(i);if(a){const n=a.trim();return ni(n)?parseFloat(n):n}return es(r)?zi(r,e,s+1):r}function _s(t){const e=[{},{}];return t==null||t.values.forEach((s,i)=>{e[0][i]=s.get(),e[1][i]=s.getVelocity()}),e}function Ui(t,e,s,i){if(typeof e=="function"){const[r,a]=_s(i);e=e(s!==void 0?s:t.custom,r,a)}if(typeof e=="string"&&(e=t.variants&&t.variants[e]),typeof e=="function"){const[r,a]=_s(i);e=e(s!==void 0?s:t.custom,r,a)}return e}function fn(t,e,s){const i=t.getProps();return Ui(i,e,i.custom,t)}const ji=new Set(["width","height","top","left","right","bottom",...Vt]),hn=t=>Array.isArray(t);function un(t,e,s){t.hasValue(e)?t.getValue(e).set(s):t.addValue(e,bt(s))}function pn(t){return hn(t)?t[t.length-1]||0:t}function mn(t,e){const s=fn(t,e);let{transitionEnd:i={},transition:r={},...a}=s||{};a={...a,...i};for(const n in a){const o=pn(a[n]);un(t,n,o)}}const E=t=>!!(t&&t.getVelocity);function gn(t){return!!(E(t)&&t.add)}function yn(t,e){const s=t.getValue("willChange");if(gn(s))return s.add(e);if(!s&&at.WillChange){const i=new at.WillChange("auto");t.addValue("willChange",i),i.add(e)}}function cs(t){return t.replace(/([A-Z])/g,e=>`-${e.toLowerCase()}`)}const vn="framerAppearId",xn="data-"+cs(vn);function Mn(t){return t.props[xn]}function kn({protectedKeys:t,needsAnimating:e},s){const i=t.hasOwnProperty(s)&&e[s]!==!0;return e[s]=!1,i}function bn(t,e,{delay:s=0,transitionOverride:i,type:r}={}){let{transition:a,transitionEnd:n,...o}=e;const d=t.getDefaultTransition();a=a?Qi(a,d):d;const f=a==null?void 0:a.reduceMotion,l=a==null?void 0:a.skipAnimations;i&&(a=i);const h=[],u=r&&t.animationState&&t.animationState.getState()[r],p=a==null?void 0:a.path;p&&p.animateVisualElement(t,o,a,s,h);for(const v in o){const g=t.getValue(v,t.latestValues[v]??null),y=o[v];if(y===void 0||u&&kn(u,v))continue;const x={delay:s,...Ki(a||{},v)};l&&(x.skipAnimations=!0);const T=g.get();if(T!==void 0&&!g.isAnimating()&&!Array.isArray(y)&&y===T&&!x.velocity){U.update(()=>g.set(y));continue}let A=!1;if(window.MotionHandoffAnimation){const L=Mn(t);if(L){const C=window.MotionHandoffAnimation(L,v,U);C!==null&&(x.startTime=C,A=!0)}}yn(t,v);const w=f??t.shouldReduceMotion;g.start(Wi(v,g,y,w&&ji.has(v)?{type:!1}:x,t,A));const k=g.animation;k&&h.push(k)}if(n){const v=()=>U.update(()=>{n&&mn(t,n)});h.length?Promise.all(h).then(v):v()}return h}const wn={test:t=>t==="auto",parse:t=>t},Xi=t=>e=>e.test(t),Yi=[St,m,xt,J,Qr,Gr,wn],Os=t=>Yi.find(Xi(t));function Sn(t){return typeof t=="number"?t===0:t!==null?t==="none"||t==="0"||oi(t):!0}const Tn=new Set(["brightness","contrast","saturate","opacity"]);function Vn(t){const[e,s]=t.slice(0,-1).split("(");if(e==="drop-shadow")return t;const[i]=s.match(ss)||[];if(!i)return t;const r=s.replace(i,"");let a=Tn.has(e)?1:0;return i!==s&&(a*=100),e+"("+a+r+")"}const An=/\b([a-z-]*)\(.*?\)/gu,Pe={...Q,getAnimatableNone:t=>{const e=t.match(An);return e?e.map(Vn).join(" "):t}},Be={...Q,getAnimatableNone:t=>{const e=Q.parse(t);return Q.createTransformer(t)(e.map(i=>typeof i=="number"?0:typeof i=="object"?{...i,alpha:1}:i))}},Ns={...St,transform:Math.round},Ln={rotate:J,pathRotation:J,rotateX:J,rotateY:J,rotateZ:J,scale:zt,scaleX:zt,scaleY:zt,scaleZ:zt,skew:J,skewX:J,skewY:J,distance:m,translateX:m,translateY:m,translateZ:m,x:m,y:m,z:m,perspective:m,transformPerspective:m,opacity:It,originX:As,originY:As,originZ:m},ne={borderWidth:m,borderTopWidth:m,borderRightWidth:m,borderBottomWidth:m,borderLeftWidth:m,borderRadius:m,borderTopLeftRadius:m,borderTopRightRadius:m,borderBottomRightRadius:m,borderBottomLeftRadius:m,width:m,maxWidth:m,height:m,maxHeight:m,top:m,right:m,bottom:m,left:m,inset:m,insetBlock:m,insetBlockStart:m,insetBlockEnd:m,insetInline:m,insetInlineStart:m,insetInlineEnd:m,padding:m,paddingTop:m,paddingRight:m,paddingBottom:m,paddingLeft:m,paddingBlock:m,paddingBlockStart:m,paddingBlockEnd:m,paddingInline:m,paddingInlineStart:m,paddingInlineEnd:m,margin:m,marginTop:m,marginRight:m,marginBottom:m,marginLeft:m,marginBlock:m,marginBlockStart:m,marginBlockEnd:m,marginInline:m,marginInlineStart:m,marginInlineEnd:m,fontSize:m,backgroundPositionX:m,backgroundPositionY:m,...Ln,zIndex:Ns,fillOpacity:It,strokeOpacity:It,numOctaves:Ns},Cn={...ne,color:$,backgroundColor:$,outlineColor:$,fill:$,stroke:$,borderColor:$,borderTopColor:$,borderRightColor:$,borderBottomColor:$,borderLeftColor:$,filter:Pe,WebkitFilter:Pe,mask:Be,WebkitMask:Be},Ji=t=>Cn[t],Hn=new Set([Pe,Be]);function tr(t,e){let s=Ji(t);return Hn.has(s)||(s=Q),s.getAnimatableNone?s.getAnimatableNone(e):void 0}const Fn=new Set(["auto","none","0"]);function $n(t,e,s){let i=0,r;for(;i<t.length&&!r;){const a=t[i];typeof a=="string"&&!Fn.has(a)&&kt(a).values.length&&(r=t[i]),i++}if(r&&s)for(const a of e)t[a]=tr(s,r)}class En extends os{constructor(e,s,i,r,a){super(e,s,i,r,a,!0)}readKeyframes(){const{unresolvedKeyframes:e,element:s,name:i}=this;if(!s||!s.current)return;super.readKeyframes();for(let l=0;l<e.length;l++){let h=e[l];if(typeof h=="string"&&(h=h.trim(),es(h))){const u=zi(h,s.current);u!==void 0&&(e[l]=u),l===e.length-1&&(this.finalKeyframe=h)}}if(this.resolveNoneKeyframes(),!ji.has(i)||e.length!==2)return;const[r,a]=e,n=Os(r),o=Os(a),d=Vs(r),f=Vs(a);if(d!==f&&st[i]){this.needsMeasurement=!0;return}if(n!==o)if(Zs(n)&&Zs(o))for(let l=0;l<e.length;l++){const h=e[l];typeof h=="string"&&(e[l]=parseFloat(h))}else st[i]&&(this.needsMeasurement=!0)}resolveNoneKeyframes(){const{unresolvedKeyframes:e,name:s}=this,i=[];for(let r=0;r<e.length;r++)(e[r]===null||Sn(e[r]))&&i.push(r);i.length&&$n(e,i,s)}measureInitialState(){const{element:e,unresolvedKeyframes:s,name:i}=this;if(!e||!e.current)return;i==="height"&&(this.suspendedScrollY=window.pageYOffset),this.measuredOrigin=st[i](e.measureViewportBox(),window.getComputedStyle(e.current)),s[0]=this.measuredOrigin;const r=s[s.length-1];r!==void 0&&e.getValue(i,r).jump(r,!1)}measureEndState(){var o;const{element:e,name:s,unresolvedKeyframes:i}=this;if(!e||!e.current)return;const r=e.getValue(s);r&&r.jump(this.measuredOrigin,!1);const a=i.length-1,n=i[a];i[a]=st[s](e.measureViewportBox(),window.getComputedStyle(e.current)),n!==null&&this.finalKeyframe===void 0&&(this.finalKeyframe=n),(o=this.removedTransforms)!=null&&o.length&&this.removedTransforms.forEach(([d,f])=>{e.getValue(d).set(f)}),this.resolveNoneKeyframes()}}const Dn=["borderTopLeftRadius","borderTopRightRadius","borderBottomRightRadius","borderBottomLeftRadius"];function Zn(t,e,s){if(t==null)return[];if(t instanceof EventTarget)return[t];if(typeof t=="string"){let i=document;e&&(i=e.current);const r=(s==null?void 0:s[t])??i.querySelectorAll(t);return r?Array.from(r):[]}return Array.from(t).filter(i=>i!=null)}const Re=(t,e)=>e&&typeof t=="number"?e.transform(t):t,{schedule:Pn}=ki(queueMicrotask,!1);function er(t){return Tr(t)&&"ownerSVGElement"in t}function Bn(t){return er(t)&&t.tagName==="svg"}const Rn=[...Yi,$,Q],In=t=>Rn.find(Xi(t)),qs=()=>({min:0,max:0}),ds=()=>({x:qs(),y:qs()}),Ot=new WeakMap;function _n(t){return t!==null&&typeof t=="object"&&typeof t.start=="function"}function On(t){return typeof t=="string"||Array.isArray(t)}const Nn=["animate","whileInView","whileFocus","whileHover","whileTap","whileDrag","exit"],qn=["initial",...Nn];function sr(t){return _n(t.animate)||qn.some(e=>On(t[e]))}function Gn(t){return!!(sr(t)||t.variants)}function Qn(t,e,s){for(const i in e){const r=e[i],a=s[i];if(E(r))t.addValue(i,r);else if(E(a))t.addValue(i,bt(r,{owner:t}));else if(a!==r)if(t.hasValue(i)){const n=t.getValue(i);n.liveStyle===!0?n.jump(r):n.hasAnimated||n.set(r)}else{const n=t.getStaticValue(i);t.addValue(i,bt(n!==void 0?n:r,{owner:t}))}}for(const i in s)e[i]===void 0&&t.removeValue(i);return e}const Ie={current:null},ir={current:!1},Kn=typeof window<"u";function Wn(){if(ir.current=!0,!!Kn)if(window.matchMedia){const t=window.matchMedia("(prefers-reduced-motion)"),e=()=>Ie.current=t.matches;t.addEventListener("change",e),e()}else Ie.current=!1}const Gs=["AnimationStart","AnimationComplete","Update","BeforeLayoutMeasure","LayoutMeasure","LayoutAnimationStart","LayoutAnimationComplete"];let Qs={};class rr{scrapeMotionValuesFromProps(e,s,i){return{}}constructor({parent:e,props:s,presenceContext:i,reducedMotionConfig:r,skipAnimations:a,blockInitialAnimation:n,visualState:o},d={}){this.current=null,this.children=new Set,this.isVariantNode=!1,this.isControllingVariants=!1,this.shouldReduceMotion=null,this.shouldSkipAnimations=!1,this.values=new Map,this.KeyframeResolver=os,this.features={},this.valueSubscriptions=new Map,this.prevMotionValues={},this.hasBeenMounted=!1,this.events={},this.propEventSubscriptions={},this.notifyUpdate=()=>this.notify("Update",this.latestValues),this.render=()=>{this.current&&(this.triggerBuild(),this.renderInstance(this.current,this.renderState,this.props.style,this.projection))},this.renderScheduledAt=0,this.scheduleRender=()=>{const p=R.now();this.renderScheduledAt<p&&(this.renderScheduledAt=p,U.render(this.render,!1,!0))};const{latestValues:f,renderState:l}=o;this.latestValues=f,this.baseTarget={...f},this.initialValues=s.initial?{...f}:{},this.renderState=l,this.parent=e,this.props=s,this.presenceContext=i,this.depth=e?e.depth+1:0,this.reducedMotionConfig=r,this.skipAnimationsConfig=a,this.options=d,this.blockInitialAnimation=!!n,this.isControllingVariants=sr(s),this.isVariantNode=Gn(s),this.isVariantNode&&(this.variantChildren=new Set),this.manuallyAnimateOnMount=!!(e&&e.current);const{willChange:h,...u}=this.scrapeMotionValuesFromProps(s,{},this);for(const p in u){const v=u[p];f[p]!==void 0&&E(v)&&v.set(f[p])}}mount(e){var s,i;if(this.hasBeenMounted)for(const r in this.initialValues)(s=this.values.get(r))==null||s.jump(this.initialValues[r]),this.latestValues[r]=this.initialValues[r];this.current=e,Ot.set(e,this),this.projection&&!this.projection.instance&&this.projection.mount(e),this.parent&&this.isVariantNode&&!this.isControllingVariants&&(this.removeFromVariantTree=this.parent.addVariantChild(this)),this.values.forEach((r,a)=>this.bindToMotionValue(a,r)),this.reducedMotionConfig==="never"?this.shouldReduceMotion=!1:this.reducedMotionConfig==="always"?this.shouldReduceMotion=!0:(ir.current||Wn(),this.shouldReduceMotion=Ie.current),this.shouldSkipAnimations=this.skipAnimationsConfig??!1,(i=this.parent)==null||i.addChild(this),this.update(this.props,this.presenceContext),this.hasBeenMounted=!0}unmount(){var e;this.projection&&this.projection.unmount(),we(this.notifyUpdate),we(this.render),this.valueSubscriptions.forEach(s=>s()),this.valueSubscriptions.clear(),this.removeFromVariantTree&&this.removeFromVariantTree(),(e=this.parent)==null||e.removeChild(this);for(const s in this.events)this.events[s].clear();for(const s in this.features){const i=this.features[s];i&&(i.unmount(),i.isMounted=!1)}this.current=null}addChild(e){this.children.add(e),this.enteringChildren??(this.enteringChildren=new Set),this.enteringChildren.add(e)}removeChild(e){this.children.delete(e),this.enteringChildren&&this.enteringChildren.delete(e)}bindToMotionValue(e,s){if(this.valueSubscriptions.has(e)&&this.valueSubscriptions.get(e)(),s.accelerate&&Gi.has(e)&&this.current instanceof HTMLElement){const{factory:n,keyframes:o,times:d,ease:f,duration:l}=s.accelerate,h=new Ni({element:this.current,name:e,keyframes:o,times:d,ease:f,duration:N(l)}),u=n(h);this.valueSubscriptions.set(e,()=>{u(),h.cancel()});return}const i=At.has(e);i&&this.onBindTransform&&this.onBindTransform();const r=s.on("change",n=>{this.latestValues[e]=n,this.props.onUpdate&&U.preRender(this.notifyUpdate),i&&this.projection&&(this.projection.isTransformDirty=!0),this.scheduleRender()});let a;typeof window<"u"&&window.MotionCheckAppearSync&&(a=window.MotionCheckAppearSync(this,e,s)),this.valueSubscriptions.set(e,()=>{r(),a&&a()})}sortNodePosition(e){return!this.current||!this.sortInstanceNodePosition||this.type!==e.type?0:this.sortInstanceNodePosition(this.current,e.current)}updateFeatures(){let e="animation";for(e in Qs){const s=Qs[e];if(!s)continue;const{isEnabled:i,Feature:r}=s;if(!this.features[e]&&r&&i(this.props)&&(this.features[e]=new r(this)),this.features[e]){const a=this.features[e];a.isMounted?a.update():(a.mount(),a.isMounted=!0)}}}triggerBuild(){this.build(this.renderState,this.latestValues,this.props)}measureViewportBox(){return this.current?this.measureInstanceViewportBox(this.current,this.props):ds()}getStaticValue(e){return this.latestValues[e]}setStaticValue(e,s){this.latestValues[e]=s}update(e,s){(e.transformTemplate||this.props.transformTemplate)&&this.scheduleRender(),this.prevProps=this.props,this.props=e,this.prevPresenceContext=this.presenceContext,this.presenceContext=s;for(let i=0;i<Gs.length;i++){const r=Gs[i];this.propEventSubscriptions[r]&&(this.propEventSubscriptions[r](),delete this.propEventSubscriptions[r]);const a="on"+r,n=e[a];n&&(this.propEventSubscriptions[r]=this.on(r,n))}this.prevMotionValues=Qn(this,this.scrapeMotionValuesFromProps(e,this.prevProps||{},this),this.prevMotionValues),this.handleChildMotionValue&&this.handleChildMotionValue()}getProps(){return this.props}getVariant(e){return this.props.variants?this.props.variants[e]:void 0}getDefaultTransition(){return this.props.transition}getTransformPagePoint(){return this.props.transformPagePoint}getClosestVariantNode(){return this.isVariantNode?this:this.parent?this.parent.getClosestVariantNode():void 0}addVariantChild(e){const s=this.getClosestVariantNode();if(s)return s.variantChildren&&s.variantChildren.add(e),()=>s.variantChildren.delete(e)}addValue(e,s){const i=this.values.get(e);s!==i&&(i&&this.removeValue(e),this.bindToMotionValue(e,s),this.values.set(e,s),this.latestValues[e]=s.get())}removeValue(e){this.values.delete(e);const s=this.valueSubscriptions.get(e);s&&(s(),this.valueSubscriptions.delete(e)),delete this.latestValues[e],this.removeValueFromRenderState(e,this.renderState)}hasValue(e){return this.values.has(e)}getValue(e,s){if(this.props.values&&this.props.values[e])return this.props.values[e];let i=this.values.get(e);return i===void 0&&s!==void 0&&(i=bt(s===null?void 0:s,{owner:this}),this.addValue(e,i)),i}readValue(e,s){let i=this.latestValues[e]!==void 0||!this.current?this.latestValues[e]:this.getBaseTargetFromProps(this.props,e)??this.readValueFromInstance(this.current,e,this.options);return i!=null&&(typeof i=="string"&&(ni(i)||oi(i))?i=parseFloat(i):!In(i)&&Q.test(s)&&(i=tr(e,s)),this.setBaseTarget(e,E(i)?i.get():i)),E(i)?i.get():i}setBaseTarget(e,s){this.baseTarget[e]=s}getBaseTarget(e){var a;const{initial:s}=this.props;let i;if(typeof s=="string"||typeof s=="object"){const n=Ui(this.props,s,(a=this.presenceContext)==null?void 0:a.custom);n&&(i=n[e])}if(s&&i!==void 0)return i;const r=this.getBaseTargetFromProps(this.props,e);return r!==void 0&&!E(r)?r:this.initialValues[e]!==void 0&&i===void 0?void 0:this.baseTarget[e]}on(e,s){return this.events[e]||(this.events[e]=new ci),this.events[e].add(s)}notify(e,...s){this.events[e]&&this.events[e].notify(...s)}scheduleRenderMicrotask(){Pn.render(this.render)}}class ar extends rr{constructor(){super(...arguments),this.KeyframeResolver=En}sortInstanceNodePosition(e,s){return e.compareDocumentPosition(s)&2?1:-1}getBaseTargetFromProps(e,s){const i=e.style;return i?i[s]:void 0}removeValueFromRenderState(e,{vars:s,style:i}){delete s[e],delete i[e]}handleChildMotionValue(){this.childSubscription&&(this.childSubscription(),delete this.childSubscription);const{children:e}=this.props;E(e)&&(this.childSubscription=e.on("change",s=>{this.current&&(this.current.textContent=`${s}`)}))}}function zn({top:t,left:e,right:s,bottom:i}){return{x:{min:e,max:s},y:{min:t,max:i}}}function Un(t,e){if(!e)return t;const s=e({x:t.left,y:t.top}),i=e({x:t.right,y:t.bottom});return{top:s.y,left:s.x,bottom:i.y,right:i.x}}function jn(t,e){return zn(Un(t.getBoundingClientRect(),e))}const Xn={x:"translateX",y:"translateY",z:"translateZ",transformPerspective:"perspective"},Yn=Vt.length;function Jn(t,e,s){let i="",r=!0;for(let n=0;n<Yn;n++){const o=Vt[n],d=t[o];if(d===void 0)continue;let f=!0;if(typeof d=="number")f=d===(o.startsWith("scale")?1:0);else{const l=parseFloat(d);f=o.startsWith("scale")?l===1:l===0}if(!f||s){const l=Re(d,ne[o]);if(!f){r=!1;const h=Xn[o]||o;i+=`${h}(${l}) `}s&&(e[o]=l)}}const a=t.pathRotation;return a&&(r=!1,i+=`rotate(${Re(a,ne.pathRotation)}) `),i=i.trim(),s?i=s(e,r?"":i):r&&(i="none"),i}function nr(t,e,s){const{style:i,vars:r,transformOrigin:a}=t;let n=!1,o=!1;for(const d in e){const f=e[d];if(At.has(d)){n=!0;continue}else if(wi(d)){r[d]=f;continue}else{const l=Re(f,ne[d]);d.startsWith("origin")?(o=!0,a[d]=l):i[d]=l}}if(e.transform||(n||s?i.transform=Jn(e,t.transform,s):i.transform&&(i.transform="none")),o){const{originX:d="50%",originY:f="50%",originZ:l=0}=a;i.transformOrigin=`${d} ${f} ${l}`}}function or(t,{style:e,vars:s},i,r){const a=t.style;let n;for(n in e)a[n]=e[n];r==null||r.applyProjectionStyles(a,i);for(n in s)a.setProperty(n,s[n])}function Ks(t,e){return e.max===e.min?0:t/(e.max-e.min)*100}const Ht={correct:(t,e)=>{if(!e.target)return t;if(typeof t=="string")if(m.test(t))t=parseFloat(t);else return t;const s=Ks(t,e.target.x),i=Ks(t,e.target.y);return`${s}% ${i}%`}},to={correct:(t,{treeScale:e,projectionDelta:s})=>{const i=t,r=Q.parse(t);if(r.length>5)return i;const a=Q.createTransformer(t),n=typeof r[0]!="number"?1:0,o=s.x.scale*e.x,d=s.y.scale*e.y;r[0+n]/=o,r[1+n]/=d;const f=Tt(o,d,.5);return typeof r[2+n]=="number"&&(r[2+n]/=f),typeof r[3+n]=="number"&&(r[3+n]/=f),a(r)}},eo={borderRadius:{...Ht,applyTo:[...Dn]},borderTopLeftRadius:Ht,borderTopRightRadius:Ht,borderBottomLeftRadius:Ht,borderBottomRightRadius:Ht,boxShadow:to};function so(t,{layout:e,layoutId:s}){return At.has(t)||t.startsWith("origin")||(e||s!==void 0)&&(!!eo[t]||t==="opacity")}function lr(t,e,s){var n;const i=t.style,r=e==null?void 0:e.style,a={};if(!i)return a;for(const o in i)(E(i[o])||r&&E(r[o])||so(o,t)||((n=s==null?void 0:s.getValue(o))==null?void 0:n.liveStyle)!==void 0)&&(a[o]=i[o]);return a}function io(t){return window.getComputedStyle(t)}class ro extends ar{constructor(){super(...arguments),this.type="html",this.renderInstance=or}mount(e){pe(!!e.style),super.mount(e)}readValueFromInstance(e,s){var i;if(At.has(s))return(i=this.projection)!=null&&i.isProjecting?He(s):La(e,s);{const r=io(e),a=(wi(s)?r.getPropertyValue(s):r[s])||0;return typeof a=="string"?a.trim():a}}measureInstanceViewportBox(e,{transformPagePoint:s}){return jn(e,s)}build(e,s,i){nr(e,s,i.transformTemplate)}scrapeMotionValuesFromProps(e,s,i){return lr(e,s,i)}}function ao(t,e){return t in e}class no extends rr{constructor(){super(...arguments),this.type="object"}readValueFromInstance(e,s){if(ao(s,e)){const i=e[s];if(typeof i=="string"||typeof i=="number")return i}}getBaseTargetFromProps(){}removeValueFromRenderState(e,s){delete s.output[e]}measureInstanceViewportBox(){return ds()}build(e,s){Object.assign(e.output,s)}renderInstance(e,{output:s}){Object.assign(e,s)}sortInstanceNodePosition(){return 0}}const oo={offset:"stroke-dashoffset",array:"stroke-dasharray"},lo={offset:"strokeDashoffset",array:"strokeDasharray"};function co(t,e,s=1,i=0,r=!0){t.pathLength=1;const a=r?oo:lo;t[a.offset]=`${-i}`,t[a.array]=`${e} ${s}`}const fo=["offsetDistance","offsetPath","offsetRotate","offsetAnchor"];function ho(t,{attrX:e,attrY:s,attrScale:i,pathLength:r,pathSpacing:a=1,pathOffset:n=0,...o},d,f,l){if(nr(t,o,f),d){t.style.viewBox&&(t.attrs.viewBox=t.style.viewBox);return}t.attrs=t.style,t.style={};const{attrs:h,style:u}=t;h.transform&&(u.transform=h.transform,delete h.transform),(u.transform||h.transformOrigin)&&(u.transformOrigin=h.transformOrigin??"50% 50%",delete h.transformOrigin),u.transform&&(u.transformBox=(l==null?void 0:l.transformBox)??"fill-box",delete h.transformBox);for(const p of fo)h[p]!==void 0&&(u[p]=h[p],delete h[p]);e!==void 0&&(h.x=e),s!==void 0&&(h.y=s),i!==void 0&&(h.scale=i),r!==void 0&&co(h,r,a,n,!1)}const cr=new Set(["baseFrequency","diffuseConstant","kernelMatrix","kernelUnitLength","keySplines","keyTimes","limitingConeAngle","markerHeight","markerWidth","numOctaves","targetX","targetY","surfaceScale","specularConstant","specularExponent","stdDeviation","tableValues","viewBox","gradientTransform","pathLength","startOffset","textLength","lengthAdjust"]),uo=t=>typeof t=="string"&&t.toLowerCase()==="svg";function po(t,e,s,i){or(t,e,void 0,i);for(const r in e.attrs)t.setAttribute(cr.has(r)?r:cs(r),e.attrs[r])}function mo(t,e,s){const i=lr(t,e,s);for(const r in t)if(E(t[r])||E(e[r])){const a=Vt.indexOf(r)!==-1?"attr"+r.charAt(0).toUpperCase()+r.substring(1):r;i[a]=t[r]}return i}class go extends ar{constructor(){super(...arguments),this.type="svg",this.isSVGTag=!1,this.measureInstanceViewportBox=ds}getBaseTargetFromProps(e,s){return e[s]}readValueFromInstance(e,s){if(At.has(s)){const i=Ji(s);return i&&i.default||0}return s=cr.has(s)?s:cs(s),e.getAttribute(s)}scrapeMotionValuesFromProps(e,s,i){return mo(e,s,i)}build(e,s,i){ho(e,s,this.isSVGTag,i.transformTemplate,i.style)}renderInstance(e,s,i,r){po(e,s,i,r)}mount(e){this.isSVGTag=uo(e.tagName),super.mount(e)}}function yo(t,e,s){const i=E(t)?t:bt(t);return i.start(Wi("",i,e,s)),i.animation}function fs(t){return typeof t=="object"&&!Array.isArray(t)}function dr(t,e,s,i){return t==null?[]:typeof t=="string"&&fs(e)?Zn(t,s,i):t instanceof NodeList?Array.from(t):Array.isArray(t)?t.filter(r=>r!=null):[t]}function vo(t,e,s){return t*(e+1)+s*e}function Ws(t,e,s,i){return typeof e=="number"?e:e.startsWith("-")||e.startsWith("+")?Math.max(0,t+parseFloat(e)):e==="<"?s:e.startsWith("<")?Math.max(0,s+parseFloat(e.slice(1))):i.get(e)??t}function xo(t,e,s){for(let i=0;i<t.length;i++){const r=t[i];r.at>e&&r.at<s&&(Ue(t,r),i--)}}function Mo(t,e,s,i,r,a){xo(t,r,a);for(let n=0;n<e.length;n++)t.push({value:e[n],at:Tt(r,a,i[n]),easing:xi(s,n)})}function ko(t,e,s=0){const i=e+1+e*s;for(let r=0;r<t.length;r++)t[r]=t[r]/i}function bo(t,e){return t.at===e.at?t.value===null?1:e.value===null?-1:0:t.at-e.at}const wo="easeInOut",So=20;function To(t,{defaultTransition:e={},...s}={},i,r){const a=e.duration||.3,n=new Map,o=new Map,d={},f=new Map;let l=0,h=0,u=0;for(let p=0;p<t.length;p++){const v=t[p];if(typeof v=="string"){f.set(v,h);continue}else if(!Array.isArray(v)){f.set(v.name,Ws(h,v.at,l,f));continue}let[g,y,x={}]=v;x.at!==void 0&&(h=Ws(h,x.at,l,f));let T=0;const A=(w,k,L,C=0,S=0)=>{const V=Vo(w),{delay:M=0,times:H=Di(V),type:I=e.type||"keyframes",repeat:K,repeatType:_,repeatDelay:j=0,...X}=k;let{ease:Y=e.ease||"easeOut",duration:q}=k;const us=typeof M=="function"?M(C,S):M,ps=V.length,ms=ls(I)?I:r==null?void 0:r[I||"keyframes"];if(ps<=2&&ms){let ht=100;if(ps===2&&Co(V)){const Lt=V[1]-V[0];ht=Math.abs(Lt)}const ut={...e,...X};q!==void 0&&(ut.duration=N(q));const Kt=Fi(ut,ht,ms);Y=Kt.ease,q=Kt.duration}q??(q=a);const gs=h+us;H.length===1&&H[0]===0&&(H[1]=1);const ys=H.length-V.length;if(ys>0&&Ei(H,ys),V.length===1&&V.unshift(null),K&&K<So){const ht=q>0?j/q:0;q=vo(q,K,j);const ut=[...V],Kt=[...H];Y=Array.isArray(Y)?[...Y]:[Y];const Lt=[...Y],xs=_==="reverse"||_==="mirror";let Ms=ut,ks=Lt;xs&&(Ms=[...ut].reverse(),_==="reverse"&&(ks=[...Lt].reverse().map(tt=>typeof tt=="function"?Ye(tt):tt)));for(let tt=0;tt<K;tt++){const bs=xs&&tt%2===0,ws=bs?Ms:ut,wr=bs?ks:Lt,Ss=(tt+1)*(1+ht);ht>0&&(V.push(V[V.length-1]),H.push(Ss),Y.push("linear")),V.push(...ws);for(let Ct=0;Ct<ws.length;Ct++)H.push(Kt[Ct]+Ss),Y.push(Ct===0?"linear":xi(wr,Ct-1))}ko(H,K,ht)}const vs=gs+q;Mo(L,V,Y,H,gs,vs),T=Math.max(us+q,T),u=Math.max(vs,u)};if(E(g)){const w=zs(g,o);A(y,x,Us("default",w))}else{const w=dr(g,y,i,d),k=w.length;for(let L=0;L<k;L++){y=y,x=x;const C=w[L],S=zs(C,o);for(const V in y)A(y[V],Ao(x,V),Us(V,S),L,k)}}l=h,h+=T}return o.forEach((p,v)=>{for(const g in p){const y=p[g];y.sort(bo);const x=[],T=[],A=[];for(let C=0;C<y.length;C++){const{at:S,value:V,easing:M}=y[C];x.push(V),T.push(Xe(0,u,S)),A.push(M||"easeOut")}T[0]!==0&&(T.unshift(0),x.unshift(x[0]),A.unshift(wo)),T[T.length-1]!==1&&(T.push(1),x.push(null)),n.has(v)||n.set(v,{keyframes:{},transition:{}});const w=n.get(v);w.keyframes[g]=x;const{type:k,...L}=e;w.transition[g]={...L,duration:u,ease:A,times:T,...s}}}),n}function zs(t,e){return!e.has(t)&&e.set(t,{}),e.get(t)}function Us(t,e){return e[t]||(e[t]=[]),e[t]}function Vo(t){return Array.isArray(t)?t:[t]}function Ao(t,e){return t&&t[e]?{...t,...t[e]}:{...t}}const Lo=t=>typeof t=="number",Co=t=>t.every(Lo);function Ho(t){const e={presenceContext:null,props:{},visualState:{renderState:{transform:{},transformOrigin:{},style:{},vars:{},attrs:{}},latestValues:{}}},s=er(t)&&!Bn(t)?new go(e):new ro(e);s.mount(t),Ot.set(t,s)}function Fo(t){const e={presenceContext:null,props:{},visualState:{renderState:{output:{}},latestValues:{}}},s=new no(e);s.mount(t),Ot.set(t,s)}function $o(t,e){return E(t)||typeof t=="number"||typeof t=="string"&&!fs(e)}function fr(t,e,s,i){const r=[];if($o(t,e))r.push(yo(t,fs(e)&&e.default||e,s&&(s.default||s)));else{if(t==null)return r;const a=dr(t,e,i),n=a.length;for(let o=0;o<n;o++){const d=a[o],f=d instanceof Element?Ho:Fo;Ot.has(d)||f(d);const l=Ot.get(d),h={...s};"delay"in h&&typeof h.delay=="function"&&(h.delay=h.delay(o,n)),r.push(...bn(l,{...e,transition:h},{}))}}return r}function Eo(t,e,s){const i=[],r=t.map(n=>{if(Array.isArray(n)&&typeof n[0]=="function"){const o=n[0],d=bt(0);return d.on("change",o),n.length===1?[d,[0,1]]:n.length===2?[d,[0,1],n[1]]:[d,n[1],n[2]]}return n});return To(r,e,s,{spring:_t}).forEach(({keyframes:n,transition:o},d)=>{i.push(...fr(d,n,o))}),i}function Do(t){return Array.isArray(t)&&t.some(Array.isArray)}function Zo(t={}){const{scope:e,reduceMotion:s,skipAnimations:i}=t;function r(a,n,o){let d=[],f;const l={};if(s!==void 0&&(l.reduceMotion=s),i!==void 0&&(l.skipAnimations=i),Do(a)){const{onComplete:u,...p}=n||{};typeof u=="function"&&(f=u),d=Eo(a,{...l,...p},e)}else{const{onComplete:u,...p}=o||{};typeof u=="function"&&(f=u),d=fr(a,n,{...l,...p},e)}const h=new Ya(d);return f&&h.finished.then(f),e&&(e.animations.push(h),h.finished.then(()=>{Ue(e.animations,h)})),h}return r}const P=Zo(),Po=["island","lange","nixie","song","leica","deco","solari","opera","mcintosh","whale","mesa","tape","orbit","rainshop","airmail","windmill","changan","orchid","lunar","nightline","pinball"];function ge(t){const e=typeof t=="string"?t.trim().toLowerCase():"";return Po.includes(e)?e:"island"}const Bo=(()=>{let t="";for(let e=0;e<60;e+=1){const s=(e*6-90)*Math.PI/180,i=e%5===0,r=i?92:97,a=(120+r*Math.cos(s)).toFixed(1),n=(120+r*Math.sin(s)).toFixed(1),o=(120+104*Math.cos(s)).toFixed(1),d=(120+104*Math.sin(s)).toFixed(1);t+=`<line x1="${a}" y1="${n}" x2="${o}" y2="${d}" stroke="${i?"#ffe7b2":"rgba(255,226,182,0.86)"}" stroke-width="${i?"2.5":"0.85"}" stroke-linecap="round"/>`}return t})(),Ro=(()=>{let t="";for(let e=0;e<=40;e+=1){const s=10+e*10,i=e%10===0,r=e%5===0&&!i;t+=`<line x1="${s}" y1="${14-(i?11:r?7:4)}" x2="${s}" y2="14" stroke="${i?"rgba(244,244,244,0.7)":"rgba(191,193,194,0.3)"}" stroke-width="${i?"1.2":"0.8"}"/>`}return t})(),Io=(()=>{let t="";for(let e=42;e<=96;e+=3.8)t+=`<circle cx="122" cy="130" r="${e.toFixed(1)}" fill="none" stroke="rgba(255,235,205,0.075)" stroke-width="0.65"/>`;return t})(),_o=(()=>{let t="";for(let e=0;e<60;e+=1){const s=e*6*Math.PI/180,i=(122+104.2*Math.cos(s)).toFixed(1),r=(130+104.2*Math.sin(s)).toFixed(1);t+=`<circle cx="${i}" cy="${r}" r="${e%5===0?"1.25":"0.8"}" fill="${e%5===0?"#F4DB9C":"rgba(217,179,108,0.55)"}"/>`}return t})(),Oo=(()=>{let t="";for(let s=0;s<=20;s+=1){const i=-46+s*4.6,r=(i-90)*Math.PI/180,a=i>=16,n=s%4===0||s===15||s===20,o=104,d=n?91:96,f=(110+d*Math.cos(r)).toFixed(1),l=(146+d*Math.sin(r)).toFixed(1),h=(110+o*Math.cos(r)).toFixed(1),u=(146+o*Math.sin(r)).toFixed(1);t+=`<line x1="${f}" y1="${l}" x2="${h}" y2="${u}" stroke="${a?"#FF4238":"#F2FAFF"}" stroke-width="${n?"1.6":"0.9"}" stroke-linecap="round"/>`}const e=[{deg:-44,txt:"-40",red:!1},{deg:-26,txt:"-20",red:!1},{deg:-8,txt:"-10",red:!1},{deg:6,txt:"-5",red:!1},{deg:20,txt:"0",red:!0},{deg:42,txt:"+3",red:!0}];for(const s of e){const i=(s.deg-90)*Math.PI/180,r=(110+79*Math.cos(i)).toFixed(1),a=(146+79*Math.sin(i)+3).toFixed(1);t+=`<text x="${r}" y="${a}" text-anchor="middle" font-size="9.5" font-weight="600" fill="${s.red?"#FF5248":"#EAF6FF"}" font-family="ui-monospace, Consolas, monospace">${s.txt}</text>`}return t})(),No=(()=>{let t="";for(let e=0;e<11;e+=1){const s=(-135+e*27-90)*Math.PI/180,i=(34+29*Math.cos(s)).toFixed(1),r=(34+29*Math.sin(s)).toFixed(1);t+=`<circle cx="${i}" cy="${r}" r="1.15" fill="rgba(210,224,236,0.52)"/>`}return t})();function gt(t=""){return`
    <div class="lyric-slot-shell ${t}" data-lyric-shell>
      <div class="lyric-line-wrap ${t}" data-lyric-wrap>
        <p class="lyric-line" data-lyric-line>
          <span class="lyric-base" data-lyric-base></span>
          <span class="lyric-fill" data-lyric-fill aria-hidden="true"></span>
        </p>
      </div>
      <div class="instrumental-plaque ${t}" data-instrumental-plaque aria-hidden="true">
        <div class="instrumental-title" data-instrumental-title></div>
        <div class="instrumental-artist" data-instrumental-artist></div>
      </div>
    </div>`}function yt(t=""){return`
    <section class="dock-stage is-empty ${t}" data-dock-stage aria-label="通知常驻状态">
      <div class="dock-strip" data-dock-strip></div>
    </section>`}function qo(){return`<div class="eclipse-track" aria-hidden="true">
    <div class="eclipse-orbit"><i></i><i></i></div>
  </div>`}function Go(){return`<svg viewBox="0 0 800 58" class="tube-scope" aria-hidden="true">
    <defs>
      <pattern id="phosphor" width="200" height="58" patternUnits="userSpaceOnUse">
        <path d="M0 29Q9 29 15 24T28 29T40 29L50 29L58 20L63 42L71 6L78 50L86 19L93 34L99 29Q106 29 115 21T133 29T152 29T174 29T189 29H200"
          fill="none" stroke="#ffaa58" stroke-width="1.5" stroke-linejoin="round"/>
      </pattern>
    </defs>
    <path d="M0 10H800M0 48H800" stroke="#ffae65" stroke-width="5" stroke-dasharray="1 9" opacity=".3"/>
    <path d="M0 29H800" stroke="#fd9730" stroke-dasharray="2 3" opacity=".25"/>
    <g fill="url(#phosphor)">
      <rect class="scope-line" width="1000" height="58"/>
      <rect class="scope-line echo" width="1000" height="58"/>
    </g>
  </svg>`}function Qo(){return`<svg viewBox="0 0 800 40" preserveAspectRatio="none" class="sf-express" aria-hidden="true">
    <defs>
      <linearGradient id="aluminium" x2="0" y2="1">
        <stop stop-color="#c8c7be"/><stop offset=".35" stop-color="#94999e"/><stop offset=".8" stop-color="#dedacc"/><stop offset="1" stop-color="#676664"/>
      </linearGradient>
      <g id="carriage">
        <rect x="2" y="15" width="98" height="17" rx="2" fill="url(#aluminium)"/>
        <path d="M2 18h98v7H2Z" fill="#202731"/>
        <path d="M14 21.5h75" stroke="#ffd490" stroke-width="4" stroke-dasharray="7 3"/>
        <path d="M2 27h98" stroke="#e65222" stroke-width="2.5"/>
        <path d="M7 17v14M95 17v14" stroke="#56585a" stroke-width="3"/>
        <path d="M9 33h15m53 0h15" stroke="#444851" stroke-width="4"/>
      </g>
      <g id="driver-cab">
        <path d="M0 31V15H68Q80 15 88 22L100 29V32H0Z" fill="url(#aluminium)"/>
        <path d="M0 18H55V25H0ZM69 18H80L88 24H76Z" fill="#1d2630"/>
        <path d="M3 21h50" stroke="#ffda99" stroke-width="4" stroke-dasharray="7 3"/>
        <path d="M0 27H69L90 30H100" stroke="#f2581f" stroke-width="2.5" fill="none"/>
        <path d="M11 33h14m40 0h15" stroke="#41464a" stroke-width="4"/>
      </g>
    </defs>
    <path stroke="#858c95" opacity=".38" d="M0 5H800M0 36H800"/>
    <path stroke="#e4652c" stroke-dasharray="2 38" stroke-width="2" d="M0 38H800"/>
    <g class="platform-train">
      <use href="#driver-cab" transform="translate(100 0) scale(-1 1)"/>
      <use href="#carriage" x="100"/><use href="#carriage" x="201"/><use href="#carriage" x="302"/>
      <use href="#driver-cab" x="404"/>
      <path d="M114 15l12-6-7-4h12m219 10 12-6-7-4h12" stroke="#a39a8c" fill="none"/>
      <path d="M500 28h6" stroke="#fff5cf" stroke-width="2"/>
      <path d="M504 27l57-6v13l-57-4Z" fill="#ffeab2" opacity=".12"/>
      <circle cx="4" cy="28" r="1.5" fill="#ff3d14"/>
    </g>
  </svg>`}function W(t,e,s=!1){return`
    <div class="in18-wrap">
      <svg viewBox="0 0 80 176" class="in18-svg ${s?"is-small":""}">
        <defs>
          <linearGradient id="gl_${e}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="rgba(255,255,255,0.16)" />
            <stop offset="14%" stop-color="rgba(255,255,255,0.03)" />
            <stop offset="84%" stop-color="rgba(255,255,255,0.02)" />
            <stop offset="96%" stop-color="rgba(255,220,180,0.13)" />
            <stop offset="100%" stop-color="rgba(255,255,255,0.04)" />
          </linearGradient>
          <radialGradient id="pl_${e}" cx="50%" cy="54%" r="48%">
            <stop offset="0%" stop-color="rgba(255,148,48,0.34)" />
            <stop offset="52%" stop-color="rgba(232,76,18,0.12)" />
            <stop offset="100%" stop-color="rgba(0,0,0,0)" />
          </radialGradient>
          <linearGradient id="br_${e}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#352417" />
            <stop offset="28%" stop-color="#9e7445" />
            <stop offset="52%" stop-color="#d4a76c" />
            <stop offset="76%" stop-color="#7c5732" />
            <stop offset="100%" stop-color="#2b1d12" />
          </linearGradient>
          <pattern id="ms_${e}" width="6" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 3 L3 0 L6 3 L3 6 Z" fill="none" stroke="rgba(255,172,102,0.11)" stroke-width="0.55" />
          </pattern>
        </defs>
        <path d="M35 12 Q40 2 45 12 Z" fill="rgba(255,230,200,0.14)" stroke="rgba(255,200,150,0.28)" stroke-width="0.9"/>
        <path d="M12 42 C12 20, 24 12, 40 12 C56 12, 68 20, 68 42 L68 142 L12 142 Z"
          fill="#0a0605" stroke="rgba(255,174,104,0.26)" stroke-width="1.2"/>
        <ellipse cx="40" cy="84" rx="25" ry="44" fill="url(#pl_${e})"/>
        <line x1="18" y1="36" x2="18" y2="140" stroke="rgba(160,120,90,0.25)" stroke-width="1"/>
        <line x1="62" y1="36" x2="62" y2="140" stroke="rgba(160,120,90,0.25)" stroke-width="1"/>
        <text x="40" y="106" text-anchor="middle" font-size="68" class="in18-ghost">8</text>
        <text x="41" y="104" text-anchor="middle" font-size="66" class="in18-ghost" opacity="0.62">3</text>
        <text x="40" y="106" text-anchor="middle" font-size="68" class="in18-glow" ${t}>0</text>
        <g class="ions" fill="#ffdbae">
          <circle cx="24" cy="131" r="1.4"/><circle cx="58" cy="92" r="1"/><circle cx="54" cy="113" r=".85"/>
          <circle cx="27" cy="110" r=".8"/><circle cx="50" cy="133" r="1.3"/><circle cx="21" cy="87" r="1"/>
        </g>
        <rect x="14" y="34" width="52" height="104" fill="url(#ms_${e})"/>
        <path d="M12 42 C12 20, 24 12, 40 12 C56 12, 68 20, 68 42 L68 142 L12 142 Z" fill="url(#gl_${e})"/>
        <path d="M19 38 C19 26, 25 20, 31 18" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.8" stroke-linecap="round"/>
        <rect x="8" y="142" width="64" height="10" rx="2.5" fill="url(#br_${e})" stroke="rgba(235,190,128,0.45)" stroke-width="0.9"/>
        <rect x="14" y="152" width="52" height="12" rx="2" fill="#171210" stroke="rgba(255,176,108,0.18)" stroke-width="0.9"/>
        <g fill="#7d6148">
          <rect x="21" y="164" width="2.5" height="9" rx="1"/><rect x="31" y="164" width="2.5" height="9" rx="1"/>
          <rect x="46" y="164" width="2.5" height="9" rx="1"/><rect x="56" y="164" width="2.5" height="9" rx="1"/>
        </g>
      </svg>
    </div>`}function js(t,e){return`
    <div class="mc-meter-box">
      <svg viewBox="0 0 220 140" class="mc-meter-svg">
        <defs>
          <radialGradient id="mcbl_${e}" cx="50%" cy="62%" r="64%">
            <stop offset="0%" stop-color="#22B8FF" />
            <stop offset="46%" stop-color="#0572E2" />
            <stop offset="82%" stop-color="#003A8C" />
            <stop offset="100%" stop-color="#001D4F" />
          </radialGradient>
          <linearGradient id="mcfr_${e}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#5B6775" />
            <stop offset="45%" stop-color="#1E242B" />
            <stop offset="100%" stop-color="#485360" />
          </linearGradient>
          <clipPath id="mccl_${e}">
            <rect x="8" y="8" width="204" height="124" rx="8" />
          </clipPath>
        </defs>
        <rect x="2" y="2" width="216" height="136" rx="11" fill="#0A0D12" stroke="url(#mcfr_${e})" stroke-width="2.4" />
        <g clip-path="url(#mccl_${e})">
          <rect x="8" y="8" width="204" height="124" fill="url(#mcbl_${e})" />
          <!-- 顶部表罩暗影 -->
          <rect x="8" y="8" width="204" height="22" fill="rgba(0,12,38,0.44)" />
          <!-- 双弧对数标尺 -->
          <path d="M35 76 A104 104 0 0 1 185 76" fill="none" stroke="rgba(236,248,255,0.52)" stroke-width="1.2" />
          <path d="M139 46 A104 104 0 0 1 185 76" fill="none" stroke="#FF4238" stroke-width="2.4" />
          <path d="M48 88 A86 86 0 0 1 172 88" fill="none" stroke="rgba(180,224,255,0.3)" stroke-width="0.9" />
          ${Oo}
          <text x="110" y="34" text-anchor="middle" font-size="8.2" fill="rgba(230,246,255,0.88)" letter-spacing="1.6" font-family="ui-monospace, Consolas, monospace">DECIBELS</text>
          <text x="110" y="102" text-anchor="middle" font-size="7.6" fill="rgba(216,240,255,0.75)" letter-spacing="1.5" font-family="ui-monospace, Consolas, monospace">${t==="l"?"LEFT · WATTS":"RIGHT · WATTS"}</text>
          <!-- 精密指针 -->
          <g class="mc-needle mc-needle-${t}">
            <line x1="110" y1="146" x2="110" y2="38" stroke="rgba(0,14,38,0.45)" stroke-width="3.2" stroke-linecap="round" transform="translate(2,1)" />
            <line x1="110" y1="146" x2="110" y2="40" stroke="#F8FCFF" stroke-width="1.9" stroke-linecap="round" />
            <line x1="110" y1="54" x2="110" y2="38" stroke="#FF453A" stroke-width="2.2" stroke-linecap="round" />
          </g>
          <!-- 底部圆弧轴承护罩 -->
          <path d="M74 132 A38 38 0 0 1 146 132 Z" fill="#0A0E14" stroke="rgba(140,180,220,0.4)" stroke-width="1" />
          <circle cx="110" cy="128" r="4.5" fill="#7C8A98" stroke="#182028" stroke-width="1.2" />
          <!-- 玻璃斜切反光带 -->
          <polygon points="8,8 88,8 42,132 8,132" fill="rgba(255,255,255,0.08)" />
          <polygon points="104,8 122,8 76,132 58,132" fill="rgba(255,255,255,0.035)" />
        </g>
        <rect x="8" y="8" width="204" height="124" rx="8" fill="none" stroke="rgba(160,215,255,0.34)" stroke-width="1" />
      </svg>
    </div>`}function Xs(t,e,s){return`
    <div class="mc-knob-unit">
      <svg viewBox="0 0 68 68" class="mc-knob-svg">
        <defs>
          <linearGradient id="mckn_${s}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#D4DCE6" />
            <stop offset="48%" stop-color="#6B7785" />
            <stop offset="100%" stop-color="#222830" />
          </linearGradient>
        </defs>
        ${No}
        <circle cx="34" cy="34" r="22" fill="#0B0E12" stroke="url(#mckn_${s})" stroke-width="3.2" />
        <circle cx="34" cy="34" r="16.5" fill="#14181F" stroke="rgba(255,255,255,0.12)" stroke-width="0.9" />
        <circle cx="34" cy="34" r="10.5" fill="url(#mckn_${s})" opacity="0.9" />
        <g transform="rotate(${e} 34 34)">
          <line x1="34" y1="15" x2="34" y2="23" stroke="#18D86B" stroke-width="2.2" stroke-linecap="round" />
        </g>
      </svg>
      <span class="mc-knob-label">${t}</span>
    </div>`}function pt(t,e=""){return`
    <div class="sf-slot ${e}">
      <div class="sf-card" data-sf-slot="${t}" data-val="0">
        <div class="sf-half sf-top"><span class="sf-glyph" data-sf-top>0</span></div>
        <div class="sf-half sf-bot"><span class="sf-glyph" data-sf-bot>0</span></div>
        <div class="sf-half sf-flip-top" aria-hidden="true"><span class="sf-glyph" data-sf-ftop>0</span></div>
        <div class="sf-half sf-flip-bot" aria-hidden="true"><span class="sf-glyph" data-sf-fbot>0</span></div>
        <span class="sf-seam" aria-hidden="true"></span>
        <span class="sf-hinge sf-hinge-l" aria-hidden="true"></span>
        <span class="sf-hinge sf-hinge-r" aria-hidden="true"></span>
      </div>
    </div>`}function Ko(){return`
    <svg viewBox="0 0 280 260" class="opera-vinyl-svg">
      <defs>
        <linearGradient id="oppl" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2C1118" />
          <stop offset="48%" stop-color="#17070B" />
          <stop offset="100%" stop-color="#0B0305" />
        </linearGradient>
        <linearGradient id="opgd" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F6DF9F" />
          <stop offset="50%" stop-color="#C69A4B" />
          <stop offset="100%" stop-color="#6E4F1D" />
        </linearGradient>
        <linearGradient id="vsh" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="rgba(255,235,205,0.2)" />
          <stop offset="28%" stop-color="rgba(255,235,205,0)" />
          <stop offset="72%" stop-color="rgba(255,235,205,0)" />
          <stop offset="100%" stop-color="rgba(255,220,175,0.16)" />
        </linearGradient>
        <radialGradient id="vlb" cx="45%" cy="38%" r="58%">
          <stop offset="0%" stop-color="#9A1F3B" />
          <stop offset="65%" stop-color="#580C1E" />
          <stop offset="100%" stop-color="#2D040D" />
        </radialGradient>
      </defs>
      <!-- 胡桃木黑金厚实唱机机座（Plinth） -->
      <rect x="6" y="10" width="268" height="240" rx="18" fill="url(#oppl)" stroke="url(#opgd)" stroke-width="1.8" />
      <rect x="13" y="17" width="254" height="226" rx="13" fill="none" stroke="rgba(217,179,108,0.22)" stroke-width="0.8" />
      <!-- 四角铜钉 -->
      <g fill="#C89E52" opacity="0.72">
        <circle cx="22" cy="26" r="2.2"/><circle cx="258" cy="26" r="2.2"/>
        <circle cx="22" cy="234" r="2.2"/><circle cx="258" cy="234" r="2.2"/>
      </g>
      <!-- 左下复古频闪测速灯珠与右下 33/45 拨档 -->
      <rect x="20" y="218" width="22" height="12" rx="4" fill="#120608" stroke="rgba(217,179,108,0.45)" stroke-width="0.9" />
      <circle cx="31" cy="224" r="3.4" class="opera-strobe-dot" />
      <rect x="218" y="216" width="38" height="15" rx="3" fill="#120608" stroke="rgba(217,179,108,0.4)" stroke-width="0.9" />
      <text x="237" y="226" text-anchor="middle" font-size="7.2" fill="#D9B36C" letter-spacing="0.8" font-family="ui-monospace, Consolas, monospace">33⅓</text>
      <!-- 铝镁频闪转盘基圈 -->
      <circle cx="122" cy="130" r="108" fill="#1A1210" stroke="url(#opgd)" stroke-width="2" />
      <g class="opera-strobe-ring">${_o}</g>
      <!-- 12 寸立体沟槽黑胶唱片 -->
      <g class="opera-vinyl-spin">
        <circle cx="122" cy="130" r="100" fill="#08080A" stroke="rgba(255,235,205,0.16)" stroke-width="0.9" />
        ${Io}
        <path d="M51 104a76 76 0 0 1 22-31m-32 45a82 82 0 0 1 43-61m92 106a63 63 0 0 1-27 24" stroke="#fff0c8" opacity=".2" fill="none"/>
        <path d="M77 58a85 85 0 0 1 86 0m-29 124a53 53 0 0 1-32-3" stroke="#b39a85" stroke-dasharray="1 3" fill="none"/>
        <!-- 勃艮第天鹅绒金边中心标 -->
        <circle cx="122" cy="130" r="35" fill="url(#vlb)" stroke="#DFBA70" stroke-width="1.4" />
        <circle cx="122" cy="130" r="28" fill="none" stroke="rgba(248,239,224,0.34)" stroke-width="0.7" stroke-dasharray="3 2.5" />
        <path d="M101 119 A24 24 0 0 1 143 119" fill="none" stroke="#F5E1B6" stroke-width="1.1" />
        <text x="122" y="151" text-anchor="middle" font-size="5.6" fill="#F5E1B6" letter-spacing="0.8" class="clock-serif-text">WIENER · 33⅓</text>
      </g>
      <!-- 固定镜面高光带（不随唱片转动） -->
      <circle cx="122" cy="130" r="100" fill="url(#vsh)" pointer-events="none" />
      <!-- 中央拉丝黄铜唱片压镇（Record Weight） -->
      <circle cx="122" cy="130" r="11" fill="url(#opgd)" stroke="#24130A" stroke-width="1.2" />
      <circle cx="122" cy="130" r="5.5" fill="#1B0E0A" stroke="#F6E2AE" stroke-width="0.9" />
      <circle cx="122" cy="130" r="2" fill="#FFF3D2" />
      <!-- 右侧金属唱臂托架 -->
      <path d="M236 140 L254 140 L254 148 L244 148" fill="none" stroke="rgba(217,179,108,0.52)" stroke-width="1.6" stroke-linecap="round" />
      <!-- 镀金 S 形唱臂与配重锤（静默泊于臂托，听歌摆动落针） -->
      <g class="opera-tonearm" data-tonearm style="transform: rotate(2deg);">
        <circle cx="234" cy="48" r="17" fill="#1A110C" stroke="url(#opgd)" stroke-width="2" />
        <circle cx="234" cy="48" r="9.5" fill="#2B1C12" stroke="#E8C987" stroke-width="1" />
        <circle cx="234" cy="48" r="4" fill="#F4DB9C" />
        <!-- 后部滚花配重锤 -->
        <rect x="227" y="18" width="14" height="15" rx="2.5" fill="url(#opgd)" stroke="#2D1C0C" stroke-width="0.9" />
        <line x1="227" y1="23" x2="241" y2="23" stroke="rgba(45,28,12,0.55)" stroke-width="0.9" />
        <line x1="227" y1="28" x2="241" y2="28" stroke="rgba(45,28,12,0.55)" stroke-width="0.9" />
        <!-- 镀金 S 形臂管 -->
        <path d="M234 59 L234 124 C234 152, 222 172, 206 189" fill="none" stroke="#E8C985" stroke-width="3.4" stroke-linecap="round" />
        <path d="M233 59 L233 124 C233 151, 221 171, 205 188" fill="none" stroke="rgba(255,248,225,0.45)" stroke-width="1" stroke-linecap="round" />
        <!-- 碳纤维唱头壳与唱针 -->
        <g transform="translate(204 191) rotate(36)">
          <rect x="-6" y="-8" width="12" height="22" rx="2" fill="#1A1514" stroke="#E8C987" stroke-width="1.1" />
          <line x1="-2" y1="14" x2="-2" y2="18" stroke="#F6DF9F" stroke-width="1.3" />
        </g>
      </g>
    </svg>`}function Wo(){return`<svg viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <linearGradient id="cab-lacquer" x2="0" y2="1">
        <stop stop-color="#f87f48"/><stop offset=".5" stop-color="#b03527"/><stop offset="1" stop-color="#631720"/>
      </linearGradient>
      <g id="cable-cabin">
        <path d="M-6 1.4 6-1.4M2 0-4 7v5" stroke="#071425" stroke-width="2" fill="none"/>
        <path d="M-13 14Q-11 10 0 10T13 14L15 30 9 35H-10L-15 30Z" fill="url(#cab-lacquer)" stroke="#081224"/>
        <path d="M-12 16H11L13 26H-13Z" fill="#ffcd7e" stroke="#522d2a" stroke-width="1.5"/>
        <path d="M-15 28H15M-10 12H9" stroke="#ffdfae"/>
        <path d="M-7 15v12m9-12v12m5-12 1 12M-9 34h17" stroke="#282030" stroke-width="1.5"/>
        <path d="M-11 27v-4q2-7 4 0v4m5 0v-5q2-6 4 0v5" fill="#63382e"/>
      </g>
      <pattern id="alpine-flakes" width="142" height="106" patternUnits="userSpaceOnUse" fill="#deedff">
        <circle cx="6" cy="12" r=".8"/><circle cx="85" cy="52" r="1.2"/><circle cx="129" cy="27" r=".9"/>
        <circle cx="42" cy="69" r="1.15"/><circle cx="103" cy="90" r=".75"/><circle cx="40" cy="26" r=".65"/>
      </pattern>
    </defs>
    <clipPath id="ski-slope"><path d="M167 3H800V360H167V335A166 166 0 0 0 167 3Z"/></clipPath>
    <g class="ski-lift" clip-path="url(#ski-slope)">
      <path stroke="#070c1f" stroke-width="1.4" d="M288 248 810 130M288 254 810 136"/>
      <path stroke="#e7f3ff" opacity=".45" stroke-width=".65" d="M288 247 810 129"/>
      <g class="lift-up"><use href="#cable-cabin"/></g>
      <g class="lift-down"><use href="#cable-cabin" transform="scale(.78)"/></g>
    </g>
    <path class="alpine-snow" fill="url(#alpine-flakes)" opacity=".57" d="M295-106H970V360H295Z"/>
  </svg>
  <svg viewBox="0 0 240 240" class="lange-dial-svg" aria-hidden="true">
    <defs>
      <linearGradient id="polish">
        <stop stop-color="#be7541"/><stop offset=".48" stop-color="#fff4d9"/>
        <stop offset=".5" stop-color="#e39c62"/><stop offset="1" stop-color="#8b502e"/>
      </linearGradient>
    </defs>
    <circle cx="120" cy="120" r="106" fill="none" stroke="#e9c58f" stroke-width=".55"/>
    ${Bo}
    <g font-family="Georgia,serif" font-size="13" text-anchor="middle" fill="#ffe4b7" stroke="#08112c" stroke-width="1.8" paint-order="stroke">
      <text x="120" y="46">XII</text><text x="198" y="125">III</text><text x="42" y="125">IX</text>
    </g>
    <g stroke="#20131c" stroke-width=".8" fill="url(#polish)">
      <g class="lange-hand" data-lange-hand="h">
        <path d="M120 51l4.6 17-2.2 55-2.4 11-2.4-11-2.2-55Z"/>
        <path fill="#ffefcf" stroke="none" d="M120 60l2.3 9-2.3 39-2.3-39Z"/>
      </g>
      <g class="lange-hand" data-lange-hand="m">
        <path d="M120 25l3.4 16-1.7 87-1.7 9-1.7-9-1.7-87Z"/>
        <path stroke="#fff5d7" d="M120 38v64"/>
      </g>
    </g>
    <g class="lange-hand" data-lange-hand="s" stroke="#ffb170" fill="none">
      <path d="M120 16v126m0 7v4"/>
      <circle cx="120" cy="145.5" r="3.5" stroke-width="1.6"/>
    </g>
    <circle cx="120" cy="120" r="5" fill="url(#polish)" stroke="#301820"/>
    <circle cx="120" cy="120" r="2.2" fill="#0c1a34" stroke="#f7c797"/>
  </svg>`}function zo(){return`<div class="river-inscription" aria-hidden="true">山水有清音</div>
    <svg class="river-light" viewBox="0 0 800 360" aria-hidden="true">
      <defs>
        <g id="silk-crane">
          <path d="M3 2 32 10M5 2 30 12" fill="none" stroke="#59452f" stroke-width=".8"/>
          <path d="M2 0Q-7 1-19-6L-27-5-23-8Q-19-10-11-5L0-3Z" fill="#283434"/>
          <path d="M-18-7Q-7-2 3-3L14 2Q0 6-7 0Z" fill="#fffae5" stroke="#ae896a" stroke-width=".6"/>
          <path d="M-22-8h4" stroke="#b72d19" stroke-width="2"/>
          <g class="crane-wing">
            <path d="M-5 1Q0-12 12-15L28-28 25-20 29-23 24-15 27-17 20-9 22-9Q13 0 3 1Z" fill="#fffae9" stroke="#bd9b76" stroke-width=".55"/>
            <path d="M1 1Q10-4 14-10l-2 6 7-3-4 4 5-1-5 3 4 1-9 2Z" fill="#353538"/>
            <path d="M8-8 24-21M12-8 23-16M14-6 21-11" stroke="#bd9673" stroke-width=".6"/>
          </g>
        </g>
        <g id="reed-boat">
          <path d="M-31-6Q0-2 32-6L24 0H-22Z" fill="#80502e" stroke="#49331d"/>
          <path d="M-25-3H27" stroke="#d69750"/>
          <path d="M-20-6Q-18-19-13-19H3Q9-19 10-5Z" fill="#c78c46" stroke="#815526" stroke-width=".8"/>
          <path d="M0-5Q1-16 5-17 9-13 9-5Z" fill="#503720"/>
          <path d="m-17-7 4-11m1 11 4-11m1 11 4-11m1 11 4-11" stroke="#926337" stroke-width=".7"/>
          <path d="M12-5Q10-11 17-16L20-14 21-10 26-9 24-7Z" fill="#f5edd4" stroke="#74523a" stroke-width=".8"/>
          <circle cx="18" cy="-18" r="2.6" fill="#533829"/>
          <path d="M12-19 17-23 24-19Z" fill="#80572a"/>
          <path d="M21-9Q38-22 56-23L55 1" fill="none" stroke="#796039" stroke-width=".65"/>
        </g>
      </defs>
      <g class="crane-flight">
        <use href="#silk-crane"/><use href="#silk-crane" transform="translate(60 12) scale(.76)"/>
      </g>
      <g class="boat-passage">
        <g class="gentle-boat">
          <use href="#reed-boat"/>
          <use href="#reed-boat" transform="translate(0 3) scale(1 -.52)" opacity=".28"/>
        </g>
        <path d="M-65 4H-5m-45 3H-9M15 3h23m-61 7h30" fill="none" stroke="#ffe6a5" stroke-width="1.1"/>
      </g>
      <path class="silk-falls" stroke="#fffae0" fill="none" stroke-width="1.4" stroke-dasharray="7 14 3 13" d="M100 202q9 10 6 36t-6 32M110 207q9 17-2 50M120 298l16 24"/>
      <g class="ripples" stroke="#fff0a6" stroke-linecap="round" fill="none">
        <path d="M260 314h11m7 0h3m-42 18h9m26 4h21m9 0h4m154-33h33m9 0h5M503 323h9m-5 13h19m-66 8h15"/>
        <path d="M300 301h7m5 0h18m-40 20h11m17 21h23m79-31h21m5 0h7m-10 18h12m46-16h13m-93 37h26"/>
      </g>
    </svg>`}function Uo(){return`<div class="asphalt" aria-hidden="true"></div>
  <div class="road-posts" aria-hidden="true"></div>
  <div class="coupe" aria-hidden="true">
    <div class="coachwork">
      <svg viewBox="0 0 336 112">
        <path fill="#202328" opacity=".83" d="M166 39q-2-5 1-6l4 1 10 2 6-2v-2l-2-.5-.5-2.5-1.2-.4 1.7-3q.6-6 6-5.7 7 1 4 9l-1.3 3q3.5 2 5.5 7Z"/>
        <path d="m165 32 5 8m15-14 4-.3m-3 8 4 1" fill="none" stroke="#0b0e13" stroke-width="1.2"/>
        <path fill="#cbd9e3" opacity=".19" d="m158 38 23-19h15l-15 10Zm38-1 18-15-3 9Z"/>
      </svg>
      <i class="spokes"></i><i class="spokes rear"></i>
    </div>
  </div>
  <svg class="finder" viewBox="0 0 800 360" aria-hidden="true" fill="none">
    <path stroke="#1c1d1e" d="M26 51V25H52M398 25h4M748 25h26v26M400 25v7"/>
    <path stroke="#fff" d="M26 309v26h26M748 335h26v-26M400 328v7"/>
    <path stroke="#fff" opacity=".85" d="M396 180h8m-4-4v8"/>
    <circle cx="52" cy="49" r="5.2" fill="#cf251f"/>
  </svg>
  <div class="film-stock" aria-hidden="true">M &nbsp; / &nbsp; 50 mm</div>
  <div class="film-time" data-track-time></div>`}function jo(){return`<svg viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <linearGradient id="lantern-ray">
        <stop stop-color="#fff8d6" stop-opacity="0"/><stop offset=".72" stop-color="#ffe1ad" stop-opacity=".26"/>
        <stop offset="1" stop-color="#fff3cc" stop-opacity=".85"/>
      </linearGradient>
      <radialGradient id="lantern-glow">
        <stop stop-color="#fffde6"/><stop offset=".19" stop-color="#ffcf7b" stop-opacity=".7"/>
        <stop offset="1" stop-color="#ffb151" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <path class="lantern-ray" d="M686 80 328 154 347 233 686 84Z" fill="url(#lantern-ray)"/>
    <g class="lantern-glow">
      <circle cx="686" cy="82" r="26" fill="url(#lantern-glow)"/>
      <path fill="#fff7cf" d="m686 68 1.1 13 23 1-23 1-1.1 13-1.1-13-23-1 23-1Z"/>
    </g>
    <g class="moon-wake" fill="none" stroke="#fff7d2" stroke-linecap="round">
      <path d="M448 234h21m9 1h8m-55 8h14m7 2h23m-65 12h12m9 0h26m6-2h18m-46 15h18m15 5h13m-81 4h17m28 8h17m4-1h18"/>
      <path d="M462 240h20m-53 12h6m15-3h16m-48 19h18m26-3h20m-50 17h36m-16 13h14m7 4h20m-99 7h12m27-2h23m-29 16h18m6-3h39m-75 21h24m8 2h17"/>
    </g>
    <g class="coaster">
      <g class="sailboat">
        <path d="M-27 3Q0 1 26 3L12 5H-20Z" fill="#d6ecf3" opacity=".54"/>
        <path d="M-3-34V0M-18-2-3-30 16-3" stroke="#172c43" stroke-width=".65" fill="none"/>
        <path d="M-4-29Q-6-17-16-4L-4-5ZM-1-33Q2-18 14-6L-1-4Z" fill="#faebca"/>
        <path d="M-1-33Q2-18 14-6L9-5Q0-17-1-33ZM-5-23-6-5-11-5Z" fill="#d9b797"/>
        <path d="m0-16 6-.5m-6 6 10-1m-18-1h4m-5 10-2-4m8 4h9l1 2" stroke="#745845" stroke-width=".5" fill="none"/>
        <path d="M-3-34l-9 2 9 1Z" fill="#ec6839"/>
        <path d="M-19-3Q-4-1 20-3L15 2H-13Z" fill="#0c1e35" stroke="#f7d8a9" stroke-width=".5"/>
        <path d="M-9 6H8m-14 3H4m-11 3h11m-8 4h5m-9-3h-4m5 1h2M-25 5h-9m-4 1h-5" stroke="#fce8c5" opacity=".48"/>
      </g>
    </g>
  </svg>`}function Xo(){return`<div class="humpback" aria-hidden="true"><i></i></div>
  <svg class="ocean-current" viewBox="0 0 800 360" aria-hidden="true">
    <path class="sunbeams" fill="#a9ffef" opacity=".09" d="M562 0 275 336 523 0ZM636 0 439 305 622 0ZM689 0 585 225 657 0Z"/>
    <defs>
      <path id="shoal" d="M0 0q5-3 11 0l4-2-1 2 1 2-4-2Q5 3 0 0" fill="#86cdd0"/>
    </defs>
    <g class="shoal">
      ${Array.from({length:15},(t,e)=>`<use href="#shoal" opacity=".${e%4+2}" transform="translate(${139+e*9} ${270+e*13%21-e*3}) rotate(-14) scale(${.42+e%4*.17})"/>`).join("")}
    </g>
    <g class="bubbles" stroke="#acf8ff" stroke-width=".55" fill="none">
      <circle cx="290" cy="203" r="2.3"/><circle cx="296" cy="191" r="1"/>
      <circle cx="284" cy="178" r="1.6"/><circle cx="294" cy="160" r=".8"/>
      <circle cx="302" cy="211" r=".85"/><circle cx="286" cy="224" r="1.2"/>
    </g>
  </svg>`}function Yo(){return`<svg viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <pattern id="arch" width="100" height="128" patternUnits="userSpaceOnUse" x="50" y="246">
        <path fill="#281525" d="M0 0H100V128H91V52a41 41 0 0 0-82 0V128H0Z"/>
        <path fill="#89312b" d="M9 128V52A41 41 0 0 1 57 12Q16 14 16 53L18 128Z"/>
        <path stroke="#5d2530" stroke-width="2" fill="none" d="M4 56a46 46 0 0 1 92 0"/>
        <path fill="#170f1c" d="M0 2H100V5H0ZM0 53H13V57H0ZM87 53H100V57H87ZM0 59H5V128H0Z"/>
        <path fill="none" stroke="#b04b2d" d="M0 53H16M0 64H8M4 86H9M0 98H6M0 6H6V46"/>
        <path stroke="#140e19" stroke-width="3" stroke-dasharray=".7 5.8" fill="none" d="M6 52a44 44 0 0 1 88 0"/>
      </pattern>
      <pattern id="ties" width="6" height="5" patternUnits="userSpaceOnUse">
        <path stroke="#241221" stroke-width="2" d="M0 0V5"/>
      </pattern>
    </defs>
    <g class="desert-balloon">
      <path d="M-5 12C-38-21 33-27 5 12Z" fill="#9c3321" stroke="#4e1c24" stroke-width="1.1"/>
      <path d="M-2 12Q-14-15-2-15L1-15Q13-15 2 12Z" fill="#ffcd77"/>
      <path d="M-5 12l3 7h4l3-7M-5 11H5" stroke="#4e1c24" fill="none"/>
      <path fill="#391725" d="M-3 16h6l-1 5h-4Z"/>
    </g>
    <path fill="url(#arch)" d="M0 246H800V360H0Z"/>
    <path fill="#1d1320" d="M0 239H800V241H0ZM0 244H800V249H0Z"/>
    <path fill="url(#ties)" d="M0 241H800V244H0Z"/>
    <path stroke="#b6472d" stroke-width=".8" d="M0 245H800"/>
    <path fill="#281525" d="M0 245l50 2 12 11 5 17 14 8 4 14 13 5 2 9 29 6 7 17 12 2 16 11 7-2 31 15H0M800 246h-53l-8 17-13 4-7 24-10 2-21 25-7-1-12 17-20 6-6 11-36 9h193"/>
    <path fill="#562033" d="M0 252l50 2 7 9-17-3-12 6 15-8ZM68 282l12 5 4 13 10 6-14-4zM800 251h-49l-8 13 13-9 5 1 2 14 3-13zM720 295l-16 20 4-13z"/>
    <path fill="#211422" d="M111 316l-17-18 15 10-8-20 13 18-2-24 7 24 12-17-7 21 16-8-15 16zM672 339l-14-15 12 7-2-18 7 14 10-24-4 24 16-6-17 18z"/>
    <path stroke="#361929" fill="none" stroke-width="1.1" d="M0 197Q79 217 163 195Q272 222 380 193Q497 222 612 194Q706 217 800 193"/>
    <path stroke="#261522" stroke-width="2.5" d="M163 191V240M380 189V240M612 190V240"/>
    <path stroke="#261522" stroke-width="1.4" d="M154 195h18m-16 5h14M371 193h18m-16 5h14M603 194h18m-16 5h14"/>
  </svg>`}function Jo(){return`<svg class="streamliner" viewBox="0 0 244 28" aria-hidden="true">
    <defs>
      <g id="bogie" fill="#18121e">
        <rect width="16" height="3" rx="1"/><circle cx="3" cy="3" r="2.8"/><circle cx="13" cy="3" r="2.8"/>
        <path stroke="#80504a" stroke-width="2" d="M2 3h2m8 0h2"/>
      </g>
      <g id="coach">
        <use href="#bogie" x="4" y="22"/><use href="#bogie" x="60" y="22"/>
        <rect x="1" y="5" width="79" height="18" rx="2" fill="#ffe4ac" stroke="#261424" stroke-width="1.4"/>
        <path fill="#392032" d="M1 8V5l6-2h65l8 2v3ZM6 10h68v6H6Z"/>
        <path stroke="#ffe18f" stroke-width="4" stroke-dasharray="5 3" d="M9 13h63"/>
        <path fill="#b02a23" d="M1 17h79v4H1Z"/><path stroke="#72302a" d="M5 9v13M75 9v13"/>
        <path stroke="#cf8764" d="M5 5H76"/>
      </g>
    </defs>
    <path stroke="#160c1b" stroke-width="3" d="M1 22h237"/>
    <use href="#coach"/><use href="#coach" x="82"/>
    <use href="#bogie" x="169" y="22"/><use href="#bogie" x="216" y="22"/>
    <path fill="#a92321" stroke="#22121f" stroke-width="1.5" d="M165 23V6h37l6-4h12l9 10q10 1 12 7v4Z"/>
    <path fill="#ffdb93" d="M166 7h38l5-4h10l8 10 10 3-21-1-15-4h-35Zm0 8h32l16 3 25 1v2h-26l-16-3h-31Z"/>
    <path fill="#271623" d="M168 4h29v3h-29Zm40 2h5v6h-5Zm7 0h4l5 6h-9Z"/>
    <path stroke="#331921" stroke-width="5" stroke-dasharray="2 1" d="M170 11h27"/>
    <path d="M237 16 294 9V25L237 17Z" fill="#fff7b1" opacity=".26"/>
    <circle cx="237" cy="16.5" r="2.1" fill="#fffbc9"/>
  </svg>`}function tl(){return`<svg class="cassette" viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <linearGradient id="shell" x2=".32" y2="1">
        <stop stop-color="#575454"/><stop offset=".3" stop-color="#29292c"/>
        <stop offset=".78" stop-color="#171719"/><stop offset="1" stop-color="#343333"/>
      </linearGradient>
      <linearGradient id="metal" x2=".8" y2=".6">
        <stop stop-color="#494440"/><stop offset=".22" stop-color="#f9eacb"/>
        <stop offset=".5" stop-color="#948575"/><stop offset=".78" stop-color="#d9c8ab"/>
        <stop offset="1" stop-color="#544f49"/>
      </linearGradient>
      <linearGradient id="paper" x2=".92" y2=".42">
        <stop stop-color="#f7ecd0"/><stop offset=".42" stop-color="#e9dabb"/>
        <stop offset=".73" stop-color="#f1e6ce"/><stop offset="1" stop-color="#dbcaab"/>
      </linearGradient>
      <linearGradient id="glass" x2=".3" y2="1">
        <stop stop-color="#ffefd8" stop-opacity=".3"/><stop offset=".47" stop-color="#ffe9c9" stop-opacity=".04"/>
        <stop offset=".48" stop-color="#120f0f" stop-opacity=".05"/><stop offset="1" stop-color="#030205" stop-opacity=".35"/>
      </linearGradient>
      <radialGradient id="winding">
        <stop stop-color="#120f11"/><stop offset=".56" stop-color="#211817"/>
        <stop offset=".96" stop-color="#372321"/><stop offset="1" stop-color="#100e0e"/>
      </radialGradient>
      <pattern id="ribs" width="4" height="3" patternUnits="userSpaceOnUse">
        <path stroke="#ffffff1a" d="M0 .5h4"/><path stroke="#0008" d="M0 1.5h4"/>
      </pattern>
      <g id="screw">
        <circle r="7" fill="#0b0b0c" stroke="#5b5855"/>
        <circle r="5" fill="url(#metal)"/>
        <path stroke="#292423" stroke-width="1.8" d="M-3.5 0h7M0-3.5v7"/>
      </g>
      <g id="hole">
        <circle r="11" fill="#0b0a0c" stroke="#53504c"/>
        <path d="M-8 0a8 8 0 0 1 16 0" fill="none" stroke="#000" stroke-width="3"/>
        <path d="M-7 4a8 8 0 0 0 14 0" fill="none" stroke="#6d6557"/>
      </g>
      <g id="reel">
        <circle r="39" fill="#151215" stroke="#502e25" stroke-width="3"/>
        <circle r="35" fill="url(#metal)" stroke="#a5907f"/>
        <circle r="31" fill="#1b1819" stroke="#141212" stroke-width="2"/>
        <circle r="22" fill="#090809" stroke="#ddd0b7" stroke-width="4"/>
        <circle r="27" stroke="#ac9e89" stroke-dasharray="4 24.27" stroke-dashoffset="16" fill="none" stroke-width="2.5"/>
        ${Array.from({length:6},(t,e)=>`<path transform="rotate(${e*60})" fill="#ece1c5" d="M-3-31h6l1 14-2 2h-4l-2-2zM-1-30l1 6 1-6Z" fill-rule="evenodd"/>`).join("")}
      </g>
      <clipPath id="window"><rect x="193" y="128" width="414" height="94" rx="47"/></clipPath>
    </defs>
    <rect x="62" y="12" width="676" height="336" rx="21" fill="#09090a" stroke="#514d48" stroke-width="2"/>
    <rect x="65" y="14" width="670" height="328" rx="18" fill="url(#shell)" stroke="#77716b"/>
    <rect x="71" y="21" width="658" height="315" rx="13" fill="url(#ribs)" stroke="#161619" stroke-width="2"/>
    <use href="#screw" transform="translate(83 33) rotate(24)"/><use href="#screw" transform="translate(717 33) rotate(55)"/>
    <use href="#screw" transform="translate(83 323) rotate(70)"/><use href="#screw" transform="translate(717 323) rotate(19)"/>
    <rect x="97" y="31" width="606" height="235" rx="14" fill="#0a0a0b" stroke="#565452"/>
    <rect x="101" y="35" width="598" height="227" rx="11" fill="url(#paper)" stroke="#998b76"/>
    <path fill="#f5a51b" d="M101 130H699V215H101Z"/>
    <path fill="#f76c24" d="M101 149H699V215H101Z"/>
    <path fill="#dc3c25" d="M101 168H699V215H101Z"/>
    <path fill="#9e2527" d="M101 187H699V215H101Z"/>
    <path fill="#222124" d="M101 206H699V251Q699 262 688 262H112Q101 262 101 251Z"/>
    <path stroke="#6b564b" d="M194 51H592M194 115H592"/>
    <rect x="122" y="51" width="54" height="54" rx="5" fill="#222124"/>
    <g font-family="Arial,sans-serif" font-weight="900" fill="#222124">
      <text x="135" y="93" fill="#f2e4c6" font-size="42">B</text>
      <text x="125" y="119" font-size="10" letter-spacing="6">SIDE</text>
      <text x="604" y="96" font-size="34" font-style="italic" letter-spacing="-2">C-90</text>
      <path fill="#c93723" d="M608 51h72v5h-72zm0 7h72v2h-72z"/>
      <text x="610" y="114" font-size="10" letter-spacing="1.3">NORMAL</text>
      <g fill="#f2dfbf" font-size="10" letter-spacing="1.6">
        <text x="123" y="247">STEREO</text><text x="573" y="247">TYPE I · 120μs</text>
        <path d="M122 226h53v3h-53zM625 226h52v3h-52z"/>
      </g>
    </g>
    <rect x="187" y="122" width="426" height="106" rx="53" fill="#151315" stroke="url(#metal)" stroke-width="2"/>
    <g clip-path="url(#window)">
      <rect x="193" y="128" width="414" height="94" fill="#776859"/>
      ${[245,555].map((t,e)=>`<g class="${e?"take-up":"supply"}" transform="translate(${t} 175)">
        <g class="tape-pack">
          <circle r="${e?113:144}" fill="url(#winding)"/>
          <g fill="none" stroke="#e8b180" stroke-width=".55" opacity=".16">
            ${Array.from({length:e?23:33},(s,i)=>`<circle r="${44+i*3}"/>`).join("")}
          </g>
        </g>
        <g class="hub"><use href="#reel"/></g>
      </g>`).join("")}
      <rect x="193" y="128" width="414" height="94" fill="url(#glass)"/>
      <path class="spool-glint" fill="#fff" opacity=".045" d="M320 127h61l-52 96h-61zm70 0h12l-52 96h-12zM553 127h19l-52 96h-19z"/>
      <path stroke="#f0e6ce" stroke-width="1.2" d="${Array.from({length:21},(t,e)=>`M${310+e*9} 171v${e%5?8:17}`).join("")}"/>
      <g fill="#ffebc8" text-anchor="middle" font-size="10" font-family="monospace">
        <text x="310" y="163">0</text><text x="400" y="163">50</text><text x="490" y="163">100</text>
      </g>
    </g>
    <rect x="193" y="128" width="414" height="94" rx="47" fill="none" stroke="#08080ac9" stroke-width="3"/>
    <path stroke="#d0bca3" opacity=".58" d="M242 225H558"/>
    <path fill="#131315" stroke="#08080a" stroke-width="3" d="M164 341l23-66h426l23 66Z"/>
    <path fill="url(#shell)" stroke="#64605a" stroke-width="1.5" d="M167 341l22-64h422l22 64Z"/>
    <path fill="url(#ribs)" d="M191 287H609L625 337H175Z"/>
    <use href="#hole" x="248" y="317"/><use href="#hole" x="552" y="317"/>
    <use href="#screw" x="400" y="293"/>
    <path d="M300 309h28v16h-28zM472 309h28v16h-28z" stroke="#615e59" fill="#0c0c0d"/>
    <path d="M186 333H614" stroke="#67635f" opacity=".5"/>
  </svg>`}function el(){return`<svg viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <pattern id="drizzle" patternUnits="userSpaceOnUse" width="233" height="149">
        <path stroke="#d5edff" stroke-width=".7" d="M6 14v8m17 63v9m14-55v15m25 51v6m11-90v11m13 104v6m12-68v7m11-48v13m15 41v14m24-39v8m18-58v14m9 96v12m14-74v8m14-24v14m17 52v15"/>
      </pattern>
      <g id="night-walk" shape-rendering="crispEdges">
        <g fill="#15142d">
          <path class="step-front" d="M-6-22H0V-5H4V0H-6Z"/>
          <path class="step-back" d="M0-22H6V-5H10V0H0Z"/>
        </g>
        <g class="umbrella-bob">
          <path d="M0-25q22 35 45 12" stroke="#402446" stroke-width="1.6" fill="none"/>
          <path fill="#2c1831" d="M-9-42H5V-35H9V-22H13V-15H-14V-31H-9Z"/>
          <path fill="#ce5722" d="M-8-39H4V-32H7V-22H10V-17H-12V-26H-8Z"/>
          <path fill="#ffc345" d="M-5-37H4V-30H9V-25H3V-23H6V-18H-7V-24H-5Z"/>
          <path fill="#771e3c" d="M-14-35H-5V-20H-15V-33Z"/>
          <path fill="#e3544d" d="M-13-33H-8V-27H-14V-31Z"/>
          <path fill="#16152c" d="M-9-49H5V-44H9V-38H4V-35H-8Z"/>
          <path fill="#ffaf75" d="M0-45H6V-42H9V-40H5V-37H0Z"/>
          <path stroke="#4f192d" stroke-width="2" d="M8-74V-27"/>
          <path fill="#ffcf86" d="M6-31H12V-27H6Z"/>
          <path fill="#751938" d="M-25-50V-55H-22V-60H-17V-64H-10V-67H0V-70H16V-67H26V-64H33V-60H38V-55H41V-50Z"/>
          <path fill="#ed3744" d="M-23-53V-56H-20V-60H-15V-63H-8V-66H2V-68H16V-66H25V-63H31V-60H36V-55H39V-53Z"/>
          <path fill="#ff9754" d="M-9-53V-59H-6V-63H0V-66H9V-63H5V-59H3V-53Z"/>
          <path fill="#bd1c40" d="M11-67H14V-64H20V-61H24V-57H26V-53H20V-59H17V-63H11Z"/>
          <path stroke="#ffbaa0" stroke-width="2" d="M-24-53H40M-19-60H-14M24-64H30"/>
        </g>
        <g class="pup">
          <path fill="#251832" d="M33-11H49V-17H52V-14H58V-10H62V-7H55V-3H34V-7H30V-14H33Z"/>
          <path fill="#d77732" d="M37-10H49V-12H53V-8H56V-6H37ZM30-14H33V-10H30Z"/>
          <path fill="#ffe6be" d="M55-10H60V-8H55ZM45-7H53V-5H45Z"/>
          <path class="step-back" fill="#1b1229" d="M38-6h3v6h-3ZM51-6h3v6h-3Z"/>
        </g>
      </g>
    </defs>
    <g class="neon-icons" shape-rendering="crispEdges">
      <g transform="translate(208 65) scale(2)">
        <path class="steam" fill="none" stroke="#a0fff8" d="M5 5V3h1V1M9 5V2h1V0M13 5V3h1V1"/>
        <path fill="#ff8d6b" d="M2 7h15v2h4v6h-2v2h-4v2H5v-2H3v-3H2Z"/>
        <path fill="#190f32" d="M16 11h3v3h-3Z"/>
        <path fill="#fff2bc" d="M2 7h15v2H2Zm2 3h2v5H4Z"/>
        <path fill="#91fff5" d="M0 20h19v1h-2v1H2v-1H0Z"/>
      </g>
      <g transform="translate(548 64) scale(2)">
        <path fill="#ffce79" d="M12 1h3v2h-3v2h-2v7h2v2h2v2h7v2h-2v2h-3v1H8v-1H5v-2H3v-3H2V8h1V6h2V4h3V2h4Z"/>
        <path fill="#fff6b8" d="M8 4h2v1H8v2H6v3H5v5H4V8h1V6h1V5h2Z"/>
        <path class="shop-star" fill="#9ffff4" d="M18 4h1v3h3v1h-3v3h-1V8h-3V7h3ZM0 1h1v1h1v1H1v1H0V3h-1V2h1Z"/>
      </g>
    </g>
    <g class="pavement">
      <use href="#night-walk" transform="translate(0 6) scale(1 -.67)" opacity=".28"/>
      <use href="#night-walk"/>
    </g>
    <path class="drizzle" fill="url(#drizzle)" opacity=".27" d="M0-149H800V360H0Z"/>
    <g class="puddles" stroke="#c9f6ff" fill="none" stroke-width=".85">
      <ellipse cx="78" cy="323" rx="26" ry="3.4"/><ellipse cx="608" cy="304" rx="18" ry="2.6"/>
      <ellipse cx="735" cy="341" rx="28" ry="3.8"/><ellipse cx="298" cy="333" rx="20" ry="2.5"/>
    </g>
  </svg>`}function sl(){return`<div class="zeppelin" aria-hidden="true"><i class="brass-glint"></i></div>
  <svg viewBox="0 0 800 360" aria-hidden="true">
    <circle class="beacon" cx="739.5" cy="190" r="2.7" fill="#fffbd0"/>
    <g fill="none" stroke="#164663" transform="translate(158 126)">
      <path stroke-width="2.8" d="M-88-44a98 98 0 0 1 176 0M-88 44a98 98 0 0 0 176 0"/>
      <path stroke-width="1" d="M-81-44a92 92 0 0 1 162 0M-81 44a92 92 0 0 0 162 0"/>
      <path stroke-width="3" stroke-dasharray="1.4 5.66" d="M-74-44a86 86 0 0 1 148 0M-74 44a86 86 0 0 0 148 0"/>
      <path stroke-width="1.6" d="M-123-39H123M-123 39H123"/>
      <path stroke-width="2.5" d="M-123-35H123M-123 35H123"/>
      <g transform="translate(0 -59)" stroke-width="1.6" stroke-linejoin="round">
        <path fill="#fff4ce" d="M-16-10h32v21h-32z"/>
        <path d="M-16-10 0 2 16-10M-16 11-4-1M16 11 4-1"/>
        <circle cy="1" r="3.6" fill="#df4f2c" stroke="#b3381e"/>
        <path stroke-width="2.4" d="M-44-8h24m-19 5h19m-14 5h14m-9 5h9M44-8H20m19 5H20m14 5H20m9 5h-9"/>
      </g>
      <path stroke-width="2" d="M-49 57h25m48 0h25M-43 62h19m48 0h19"/>
      <path stroke-width="1.6" stroke-linecap="round" opacity=".68" d="M80 53q14-9 29 0t30 0t30 0M77 60q14-9 29 0t30 0t30 0M74 67q14-9 29 0t30 0t30 0"/>
    </g>
  </svg>`}function il(){return`<svg class="mail-plane" viewBox="0 0 56 28" aria-hidden="true">
    <g stroke="#263e50" stroke-linejoin="round">
      <path d="M28 18l5 6 4-6M25 6l6 11 8-11M22 6l4 10" fill="none" stroke-width="1.5"/>
      <circle cx="33" cy="24" r="2.6" fill="#1a334a"/>
      <path fill="#fff1c4" d="M26 12q3-6 6 0Z"/>
      <path fill="#df3e27" d="M3 7h5l6 7 24-4q11-1 11 6t-18 5L6 17Z"/>
      <path stroke="#ffdfa8" stroke-width="2" d="M8 15h30"/>
      <path fill="#f66c37" d="M16 4q0-2 4-2h23q3 0 4 4H16Zm1 14h25l-2 3H21Z"/>
      <path fill="#1c4a60" d="M43 11h5v9h-5z"/>
      <path class="propeller" stroke-width="2.2" stroke-linecap="round" d="M50 5v20"/>
      <circle cx="51" cy="15" r="2" fill="#f7ac43"/>
    </g>
  </svg>`}function rl(){return`<svg viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <linearGradient id="millCloth" x2="1" y2=".4">
        <stop stop-color="#e7a865"/><stop offset=".45" stop-color="#ffefc5"/><stop offset="1" stop-color="#fff9de"/>
      </linearGradient>
      <g id="millSail" stroke="#553021" stroke-linejoin="round">
        <path fill="#76432a" d="M-3 1l1-116h4L4 1Z"/><path stroke="#edb573" d="M0-12v-103"/>
        <path fill="url(#millCloth)" d="M2-32l18-5 6-76H2Z"/>
        <path stroke="#ad4421" stroke-width="5" d="M3-106h22M3-99h21"/>
        <path fill="none" stroke-width="1.35" d="M2-32l18-5 6-76H2M6-33l2-80m5 78 4-78M-6-113h33M-6-91h30M-6-69h28M-6-47h26M-5-36v-77"/>
        <path fill="none" stroke-width=".75" d="M-6-102h31M-6-80h28M-6-58h27M-6-36h25M-3-17l23-20"/>
        <path stroke="#181b21" stroke-width="3" d="M-3-23h6m-6 5h6M-4-8h8"/>
      </g>
      <path id="swallow" d="M0 0Q-5-9-15-7Q-7-5-1 3L1 3Q5-5 14-7Q6-8 0 0M-1 2l-3 6 4-4 4 4-3-6Z"/>
    </defs>
    <g transform="translate(600.6 146.4)">
      <g class="mill-fan">
        <use href="#millSail"/><use href="#millSail" transform="rotate(90)"/>
        <use href="#millSail" transform="rotate(180)"/><use href="#millSail" transform="rotate(270)"/>
      </g>
      <circle r="9" fill="#37251c" stroke="#b7763f"/><circle r="6" fill="#b95d29" stroke="#f6c487"/>
      <circle r="3.2" fill="#412821"/><path d="M-2-1L0-2" stroke="#ffefcf"/>
    </g>
    <g class="valley-birds" fill="#18304a">
      <use href="#swallow" transform="rotate(-13)"/><use href="#swallow" transform="translate(32 13) scale(.66) rotate(7)"/>
      <use href="#swallow" transform="translate(56 -4) scale(.5) rotate(18)"/>
    </g>
  </svg>`}function al(){const t=`
    <g class="fox-thigh">
      <path fill="currentColor" d="M-13-2Q-11-15 2-13Q16-9 12 6L6 22Q2 28-5 23L-12 10Z"/>
      <g transform="translate(0 20)"><g class="fox-shin">
        <path fill="#a43219" d="M-5-3Q1-8 6-2L3 19H-3Z"/>
        <path fill="#371e29" d="M-4 6L0 11 4 7Q2 13 3 20Q0 25-3 20Z"/>
        <g transform="translate(0 19)"><g class="fox-hock">
          <path fill="#261b2a" d="M-3-1Q0-5 3-1L2 14H-2Z"/>
          <path class="fox-toes" d="M-2 13Q-1 11 3 12Q10 13 7 16Q4 18-2 16Z"/>
        </g></g>
      </g></g>
    </g>
    <g transform="translate(59 1)"><g class="fox-fore">
      <path fill="currentColor" d="M-11-5Q0-13 10-4L5 20Q1 26-5 21L-10 7Z"/>
      <g transform="translate(0 19)"><g class="fox-paw">
        <path fill="#cb441b" d="M-5 0Q0-5 5 0L3 15H-4Z"/>
        <path fill="#281b28" d="M-5 5L-2 9 0 5 2 8 4 4Q2 17 2 26H-2Z"/>
        <path class="fox-toes front" d="M-2 25Q-1 22 3 24Q10 25 8 28Q6 30 0 29Q-3 29-2 25Z"/>
      </g></g>
    </g></g>`;return`<svg class="winter" viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <linearGradient id="foxCoat" x2=".18" y2="1">
        <stop stop-color="#ffbf63"/><stop offset=".25" stop-color="#ff8122"/><stop offset=".65" stop-color="#ef4f11"/><stop offset="1" stop-color="#a92d1c"/>
      </linearGradient>
      <linearGradient id="foxBrush" x2=".22" y2=".97">
        <stop stop-color="#ffb03c"/><stop offset=".5" stop-color="#ff6718"/><stop offset="1" stop-color="#af291a"/>
      </linearGradient>
      <radialGradient id="foxAurora" cy=".52" r=".5">
        <stop stop-color="#80ffdc" stop-opacity=".7"/><stop offset="1" stop-color="#85ffd7" stop-opacity="0"/>
      </radialGradient>
      <pattern id="foxSnow" width="184" height="136" patternUnits="userSpaceOnUse" fill="#daefff">
        <circle cx="17" cy="34" r="1.25"/><circle cx="74" cy="15" r=".65"/><circle cx="128" cy="89" r=".9"/>
        <circle cx="93" cy="54" r=".8"/><circle cx="167" cy="48" r="1.45"/><circle cx="53" cy="112" r=".9"/>
      </pattern>
      <pattern id="foxDrift" width="190" height="60" patternUnits="userSpaceOnUse">
        <path fill="#dcefff" d="M17 12q30-5 61-2zm84 22q26-5 71-4zm-44 9 32-2-17 3Z"/>
        <path fill="#4765af" d="M20 26q35 4 85-1l-21 4Zm114-19 25-2-9 2Z"/>
      </pattern>
      <path id="winterStar" d="M0-6Q0 0 5 0Q0 0 0 6Q0 0-5 0Q0 0 0-6" fill="#fff3c4"/>
    </defs>
    <g class="polar-light" fill="url(#foxAurora)">
      <ellipse cx="646" cy="27" rx="95" ry="19" transform="rotate(-24 646 27)"/>
      <ellipse cx="700" cy="69" rx="82" ry="11" transform="rotate(-23 700 69)"/>
    </g>
    <g class="polar-stars"><use href="#winterStar" x="397" y="46"/><use href="#winterStar" x="488" y="106"/><use href="#winterStar" x="85" y="175"/></g>
    <path class="fox-drift" fill="url(#foxDrift)" opacity=".34" d="M0 300H1000V350H0Z"/>
    <g transform="translate(484 318) scale(1.1)">
      <g class="fox-run">
        <ellipse class="fox-shadow" cx="19" cy="1" rx="80" ry="3.6" fill="#173977" opacity=".5"/>
        <g class="fox-bound">
          <g class="fox-far">${t}</g>
          <g class="fox-tail">
            <path fill="url(#foxBrush)" d="M5-10C-21-10-29-35-70-22L-66-25Q-85-18-98-27Q-90-11-74-5L-80-6Q-60 7-34 2L-40 6Q-17 3 2 8Z"/>
            <path fill="#fff4dc" d="M-98-27Q-85-18-70-22L-66-25L-52-25L-65-18L-57-19L-64-12L-53-11L-60-7L-48 3Q-67 2-80-6L-74-5Q-90-11-98-27Z"/>
            <path fill="#9b2b1c" opacity=".65" d="M-58-10Q-39-5-28-8L-34-6Q-13-9 0 3Q-27-3-40 0Z"/>
            <path fill="#ffb440" d="M-62-19Q-47-26-26-16L-39-18L-33-15L-47-18L-44-16Z"/>
            <path fill="#eebf9d" d="M-87-16Q-74-9-64-10L-68-8L-59-7L-65-5L-54 0Q-75-3-87-16Z"/>
          </g>
          <path fill="url(#foxCoat)" d="M-14 4Q-13-16 7-16C30-16 44-11 61-21L57-17L76-25L82 0Q79 20 58 19C30 18 29 9 7 12L-8 15Z"/>
          <path fill="#ffe7c1" d="M1 11Q15 6 34 10L30 8Q46 12 58 7L63 18Q49 22 31 15L34 17Q18 10 1 11Z"/>
          <g color="#eb5016">${t}</g>
          <path fill="url(#foxCoat)" d="M-14-2Q-6-18 12-15L39-12L27-10L32-6Q15-11 16 1L13-3Q7 7-4 5L-1 2Z"/>
          <path fill="#ffb14e" d="M-10-9Q0-20 20-15L33-13Q9-15 4-10L6-13Z"/>
          <path fill="#c03918" d="M14 0Q27-4 41 1L34 0L41 4L26 0L31 3Z"/>
          <path fill="#ffda82" d="M-7-12L4-17L2-15L13-16L7-14L18-14L-1-13Z"/>
          <g class="fox-head">
            <path fill="#54202a" d="M81-24L91-39Q94-30 91-21Z"/>
            <path fill="url(#foxCoat)" d="M43-9L56-19L52-20L70-25Q78-30 90-26L97-19L110-15Q101-8 89-7L76 8L74 4L67 16L60 11L56 3L50 4L54-6Z"/>
            <path fill="#fff1d4" d="M60-7L72-8L68-11Q78-13 85-11L109-16Q103-7 89-6L78 5L77 1L70 16L68 11L64 15L65 5L60 7L64-2Z"/>
            <path fill="#aa321d" d="M84-25L69-23L56-14L64-15L59-9L72-17L76-13Z"/>
            <path fill="#fd8325" d="M74-17Q66-25 67-40Q77-36 85-25Z"/>
            <path fill="#351c28" d="M76-20Q69-26 67-40Q75-37 79-32L73-34L82-26Z"/>
            <path fill="#ffcd87" d="M78-23L73-33L82-26Z"/>
            <path fill="#191930" d="M86-19Q90-22 94-19Q92-13 86-19M104-16Q113-20 110-14L107-13Z"/>
            <circle cx="91" cy="-19" r="1" fill="#fff4d2"/>
            <path d="M85-22l5-1M69-5l-4 5m6-3-3 7M97-10l-9 2m8-1-5 3" stroke="#ffd593" stroke-width=".8"/>
            <path d="M95-11Q100-10 107-14" stroke="#53282c" stroke-width=".9" fill="none"/>
          </g>
        </g>
        <g class="fox-spray" fill="#e0f2ff">
          <circle cx="-30" cy="-6" r="1.5"/><circle cx="-43" cy="-13" r="1.1"/><circle cx="-24" cy="-10" r="1.2"/>
          <path d="M-42-4l17 2 19 4h-28l-18-3 14 1Z"/>
        </g>
      </g>
    </g>
    <path class="forest-flakes" fill="url(#foxSnow)" opacity=".6" d="M0-136H990V360H0Z"/>
  </svg>`}function nl(){return`<div class="morpho" aria-hidden="true"></div><div class="morpho distant" aria-hidden="true"></div>
    <svg class="orchid-gilt" viewBox="0 0 800 360" aria-hidden="true">
      <defs>
        <g id="goldLeaf" stroke="#c6a15d" stroke-width=".8" fill="none">
          <path d="M0 0C-35-25-57 12-87-1S-118-2-154-6M-13-5Q-32-16-44-10C-71 3-56 7-102-5M-32-8Q-40-24-57-19Q-45-9-32-8Z"/>
          <path d="M-22-6q-4-20-15-19q2 11 15 19m-32 5q-10 12-21 7q8-6 21-7m-42-3q-4-10-15-8q8 7 15 8" fill="#b89253"/>
          <circle cx="-134" cy="-5" r="1.8" fill="#f8d877"/>
        </g>
      </defs>
      <g transform="translate(584 93)">
        <use href="#goldLeaf"/><use href="#goldLeaf" transform="scale(-1 1)"/>
        <path d="M0 1Q-14-12 0-28Q14-12 0 1Z" fill="#225959" stroke="#edc77d"/><path d="M0-22L3-12 0-3-3-12Z" fill="#afe7dc"/>
      </g>
    </svg>`}function ol(){return`<svg viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <linearGradient id="roverFoil" x2=".9" y2=".3">
        <stop stop-color="#66431e"/><stop offset=".12" stop-color="#ffcb63"/><stop offset=".24" stop-color="#ae6b13"/>
        <stop offset=".4" stop-color="#fff0a7"/><stop offset=".62" stop-color="#d48021"/><stop offset=".8" stop-color="#ffc559"/><stop offset="1" stop-color="#77410f"/>
      </linearGradient>
      <g id="roverWheel">
        <circle r="14.7" fill="#09090b" stroke="#b6b5b1" stroke-width="1.5" stroke-dasharray="1 2"/>
        <circle r="11.6" stroke="#797978" stroke-width="3.5" stroke-dasharray="1 1.8"/>
        <circle r="8.5" fill="#55575a" stroke="#e0dbcc"/>
        <path d="M-8 0H8M0-8V8M-6-6 6 6M-6 6 6-6" stroke="#101013" stroke-width="2.3"/>
        <circle r="4.5" fill="url(#roverFoil)" stroke="#252422"/><circle r="2"/>
      </g>
      <path id="filmCross" d="M-6 0H6M0-6V6"/>
    </defs>
    <g fill="none" stroke="#d0d7df" opacity=".6" stroke-width=".8">
      <use href="#filmCross" x="51" y="39"/><use href="#filmCross" x="51" y="206"/>
      <use href="#filmCross" x="750" y="39"/><use href="#filmCross" x="750" y="206"/>
      <use href="#filmCross" x="470" y="39"/><use href="#filmCross" x="470" y="206"/>
      <path d="M561 39h-11v11m134-11h11v11M550 169v11h11m123 0h11v-11" stroke="#ff913b"/>
    </g>
    <g class="rover-drive"><g class="rover-gear">
      <path fill="#08080bdd" d="M15 0l27-8 91 1 79 4-26 3 34 3-95 2-29-2-37 3Z"/>
      <g class="rover-frame" stroke="#1b1a1c" stroke-linejoin="round">
        <path d="M18-28l18-14h81l22 19-12 1-19-10H41l-15 9Z" fill="#aaa9a8" stroke-width="2"/>
        <path d="M34-40h88l-9 12H37Z" fill="#141316"/>
        <path d="M31-66l80-1 13 9v24H31Z" fill="url(#roverFoil)" stroke-width="1.5"/>
        <path d="M29-65h77v7H29zm-9 6h16v19H20zm84 0h25v19h-25Z" fill="#efebe1"/>
        <path d="M40-62v26m5-26v28m27-30v28m5-27v29m22-29v28M24-56v12m4-12v12m4-12v12" stroke-width="2"/>
        <path d="M36-39l36-17-17 19 35-17 8 12m-61-8 35 11m34-16h17v4h-17Z" stroke="#fff4ce" opacity=".66" fill="none"/>
        <path d="M31-69H8v-3h101v4H31Z" fill="#ced6de"/>
        <path d="M12-72l10-12h73l10 12Z" fill="#192944" stroke="#efe6cf"/>
        <path d="M21-78h79m-70-6-6 12m17-12-3 12m15-12v12m13-12 2 12m11-12 5 12" stroke="#92a8bf" stroke-width=".8"/>
        <path d="M92-69l-4-45h5l5 45Z" fill="#d5d2c8"/>
        <path d="M81-119h26v12H81Z" fill="#f5f1e8"/><path d="M99-118h10v10H99Z" fill="#0e1011"/>
        <circle cx="105" cy="-114" r="2.5" fill="#7daccb"/><path d="M92-111l-6 17 9 8" fill="none" stroke="#735331" stroke-width="2"/>
        <path d="M49-73v-21l-12-15m12 16 9-15" fill="none" stroke="#aaa" stroke-width="2"/>
        <g class="rover-dish">
          <path d="M29-97l32-19Q59-85 29-97Z" fill="#d7dbd8"/>
          <path d="M29-97l10-20 22 1m-22-1 13 20" stroke="#d0d1ce" stroke-width="1.3" fill="none"/>
          <circle cx="39" cy="-117" r="3" fill="url(#roverFoil)"/>
        </g>
        <path d="M26-16l34-24 18 25 22-25 30 24" fill="none" stroke-width="6"/>
        <path d="M26-18l34-24 18 25 22-25 30 24" fill="none" stroke="#c4bcb1" stroke-width="2.5"/>
        <path d="M127-54q18-1 16 16l10 5-3 5-13-5-4-14h-6Z" fill="#b1aba0"/>
        <circle cx="125" cy="-46" r="2" fill="#fb7431"/>
      </g>
      ${[26,78,130].map(t=>`<g transform="translate(${t} -15)"><g class="rover-wheel"><use href="#roverWheel"/></g></g>`).join("")}
    </g></g>
  </svg>`}function ll(){return`<div class="skyway" aria-hidden="true"></div><div class="hover-cab" aria-hidden="true"><i></i><i></i></div>
    <div class="city-streaks" aria-hidden="true"></div>`}function cl(){return`<div class="arcade-paddles" aria-hidden="true"><i></i><i></i></div>
    <svg class="arcade-glass" viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <radialGradient id="steelBall" cx=".32" cy=".24" r=".8">
        <stop stop-color="#fff"/><stop offset=".2" stop-color="#e0faff"/><stop offset=".46" stop-color="#92a6bc"/>
        <stop offset=".51" stop-color="#21334e"/><stop offset=".74" stop-color="#0b101c"/><stop offset=".94" stop-color="#fab95c"/><stop offset="1" stop-color="#6a351a"/>
      </radialGradient>
      <radialGradient id="targetLamp"><stop stop-color="#fff"/><stop offset=".35" stop-color="#ffeda1" stop-opacity=".9"/><stop offset="1" stop-color="#ff4500" stop-opacity="0"/></radialGradient>
    </defs>
    <g fill="url(#targetLamp)">
      <circle class="arcade-bumper" cx="503" cy="51" r="65"/>
      <circle class="arcade-bumper" cx="738" cy="146" r="65"/>
      <circle class="arcade-bumper" cx="448" cy="229" r="65"/>
      <g class="arcade-bulbs"><circle cx="136" cy="46" r="34"/><circle cx="328" cy="45" r="34"/><circle cx="125" cy="310" r="34"/><circle cx="286" cy="310" r="34"/></g>
    </g>
    <g class="silver-ball"><circle cx="2" cy="4" r="13" fill="#17040090"/><circle r="12" fill="url(#steelBall)" stroke="#3e3227"/>
      <path d="M-7-5q4-5 10-4l-2 3-7 3Z" fill="white"/><path d="M-9 4l4 4m11-9 4-2" stroke="#f4e5ba" stroke-width="1.4"/>
    </g>
  </svg>`}function dl(t){return t==="lange"?Wo():t==="song"?zo():t==="leica"?Uo():t==="deco"?jo():t==="whale"?Xo():t==="mesa"?Yo():t==="tape"?tl():t==="rainshop"?el():t==="airmail"?sl():t==="windmill"?rl():t==="changan"?al():t==="orchid"?nl():t==="lunar"?ol():t==="nightline"?ll():t==="pinball"?cl():`<div class="starlight" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="saturn-orbit" aria-hidden="true">
      <div class="moon-path"><i></i></div><div class="moon-path ice"><i></i></div>
    </div>
    <div class="meteor" aria-hidden="true"></div>`}function Ys(t,e="scene"){return`<main class="screen theme-${t} voyage no-dock" data-theme="${t}" data-music="false">
    <div class="${e}">
      ${dl(t)}
      <time class="voyage-clock" aria-label="当前时间">
        <span data-clock-hh></span><i>:</i><span data-clock-mm></span>
        <small><span data-clock-s0></span><span data-clock-s1></span></small>
      </time>
      <div class="g-rail" data-track-progress>
        ${t==="leica"?`<svg class="meter-scale" viewBox="0 0 420 26" aria-hidden="true">${Ro}</svg>`:""}
        <div class="g-rail-fill" data-progress-fill></div>
        <div class="g-cursor-carrier" data-progress-carrier>
          ${t==="mesa"?Jo():t==="airmail"?il():""}
        </div>
      </div>
      <section class="voyage-music" data-lyric-stage>${gt()}</section>
      ${yt()}
      <aside class="theme-alert" data-alert-box aria-hidden="true">
        <img class="t-alert-icon" data-alert-icon alt=""/>
        <div class="t-alert-title" data-alert-title></div>
        <div class="t-alert-sub" data-alert-subtitle>新提醒 · 等待查看</div>
        <span class="t-alert-time" data-alert-time></span>
      </aside>
    </div>
  </main>`}function fl(t){const e=ge(t);if(["lange","song","leica","deco","whale","mesa","tape","orbit","rainshop","airmail"].includes(e))return Ys(e);if(["windmill","changan","orchid","lunar","nightline","pinball"].includes(e))return Ys(e,"scene tableau");if(e==="island")return`
      <main class="screen theme-island no-lyrics no-dock" data-theme="island" data-music="false">
        <div class="ambient-stage" aria-hidden="true"></div>
        <section class="island-stage" aria-label="状态灵动岛">
          ${qo()}
          <div class="island-pill" id="island-pill" data-expanded="false" data-music="false">
            <div class="island-aura" aria-hidden="true"></div>
            <div class="island-rim" aria-hidden="true">
              <div class="island-rim-beam"></div>
            </div>
            <div class="island-clip">
              <div class="island-glow" id="island-glow" aria-hidden="true"></div>
              <div class="island-idle" id="island-idle">
                <time class="clock" aria-label="当前时间">
                  <span class="clock-hm" data-clock-hh>00</span><span class="clock-colon" aria-hidden="true">:</span><span class="clock-hm" data-clock-mm>00</span>
                  <span class="clock-sec" data-clock-ss>:00</span>
                </time>
              </div>
              <div class="island-alert" id="island-alert" aria-hidden="true">
                <div class="alert-icon-wrap">
                  <img class="alert-icon" data-alert-icon src="" alt="" />
                </div>
                <div class="alert-copy">
                  <div class="alert-title" data-alert-title></div>
                  <div class="alert-subtitle" data-alert-subtitle>新提醒 · 等待查看</div>
                </div>
                <span class="alert-time" data-alert-time>00:00</span>
              </div>
            </div>
          </div>
        </section>

        <section class="lyric-stage is-collapsed" data-lyric-stage aria-live="polite">
          ${gt()}
        </section>

        ${yt()}

        <div class="track-progress" data-track-progress aria-hidden="true">
          <div class="track-progress-fill" data-progress-fill></div>
        </div>
      </main>`;if(e==="nixie"){const s=Array.from({length:30},(i,r)=>`<span class="vfd-seg ${r>=25?"is-hot":""}" data-vfd-seg="${r}"></span>`).join("");return`
      <main class="screen theme-nixie no-dock" data-theme="nixie" data-music="false">
        <div class="nixie-floor" aria-hidden="true"></div>
        ${Go()}

        <aside class="theme-alert nixie-alert" data-alert-box aria-hidden="true">
          <img class="t-alert-icon" data-alert-icon src="" alt="" />
          <div class="t-alert-copy">
            <div class="t-alert-title" data-alert-title></div>
            <div class="t-alert-sub" data-alert-subtitle>SIGNAL · 等待查看</div>
          </div>
          <span class="t-alert-time" data-alert-time>00:00</span>
        </aside>

        <div class="nixie-stage-wrap">
          <!-- 静默大尺度 6 支辉光管列阵 -->
          <div class="mode-silent nixie-silent-rack">
            ${W("data-clock-d0","ns0")}
            ${W("data-clock-d1","ns1")}
            <div class="nixie-dots is-big"><span></span><span></span></div>
            ${W("data-clock-d2","ns2")}
            ${W("data-clock-d3","ns3")}
            <div class="nixie-gap"></div>
            ${W("data-clock-s0","ns4",!0)}
            ${W("data-clock-s1","ns5",!0)}
          </div>

          <!-- 音乐沉浸：4 支紧凑灯管左泊 + 复古 VFD 玻璃显像窗 -->
          <div class="mode-music nixie-music-row">
            <div class="nixie-compact-rack">
              ${W("data-clock-d0","nm0")}
              ${W("data-clock-d1","nm1")}
              <div class="nixie-dots"><span></span><span></span></div>
              ${W("data-clock-d2","nm2")}
              ${W("data-clock-d3","nm3")}
            </div>
            <div class="vfd-window">
              <div class="vfd-head">
                <span data-vfd-label>VFD · LINE MONITOR</span>
                <span class="vfd-time" data-track-time>00:00</span>
              </div>
              ${gt("is-left-stage")}
              <div class="vfd-seg-row" data-vfd-row>${s}</div>
            </div>
          </div>
        </div>

        ${yt("dock-right")}
      </main>`}return e==="solari"?`
      <main class="screen theme-solari no-dock" data-theme="solari" data-music="false">
        <header class="sf-header" aria-hidden="true">
          <div class="sf-brand-block">
            <span class="sf-orange-tag">SOLARI</span>
            <span class="sf-brand-sub">UDINE · 1966</span>
          </div>
          <div class="sf-route-strip">
            <span class="sf-route-silent">MILANO CENTRALE · LOCAL TIME</span>
            <span class="sf-route-music">AUDIO BOARD · NOW PLAYING</span>
          </div>
          <div class="sf-status-badge">
            <span class="sf-status-led"></span>
            <span class="sf-status-txt" data-track-time>ON TIME</span>
          </div>
        </header>

        <aside class="theme-alert sf-alert" data-alert-box aria-hidden="true">
          <img class="t-alert-icon" data-alert-icon src="" alt="" />
          <div class="t-alert-copy">
            <div class="t-alert-title" data-alert-title></div>
            <div class="t-alert-sub" data-alert-subtitle>GATE ALERT · 等待查看</div>
          </div>
          <span class="t-alert-time" data-alert-time>00:00</span>
        </aside>

        <div class="sf-board">
          ${Qo()}
          <div class="sf-rack">
            ${pt("d0")}
            ${pt("d1")}
            <div class="sf-colon" aria-hidden="true"><span></span><span></span></div>
            ${pt("d2")}
            ${pt("d3")}
            <div class="sf-sec-divider" aria-hidden="true"></div>
            ${pt("s0","is-sec")}
            ${pt("s1","is-sec")}
          </div>

          <div class="sf-lyric-plate">
            <div class="sf-plate-head">
              <span data-sf-plate-label>TRACK · LYRIC FLAP</span>
              <span class="sf-plate-tag">CIFRA 3</span>
            </div>
            ${gt()}
            <div class="g-rail sf-rail" data-track-progress>
              <div class="g-rail-fill sf-rail-fill" data-progress-fill></div>
              <div class="g-cursor-carrier" data-progress-carrier>
                <span class="sf-slider-block"></span>
              </div>
            </div>
          </div>
        </div>

        <footer class="sf-footer">
          <span class="sf-rivet" aria-hidden="true"></span>
          <div class="sf-footer-center">
            <span class="sf-foot-meta">MECHANICAL SPLIT-FLAP SYSTEM · BREVETTO SOLARI</span>
            ${yt()}
          </div>
          <span class="sf-rivet" aria-hidden="true"></span>
        </footer>
      </main>`:e==="opera"?`
      <main class="screen theme-opera no-dock" data-theme="opera" data-music="false">
        <div class="opera-curtain" aria-hidden="true"></div>
        <svg class="art-bg-svg" viewBox="0 0 1600 720" preserveAspectRatio="none" aria-hidden="true">
          <rect x="24" y="20" width="1552" height="680" rx="14" fill="none" stroke="rgba(217,179,108,0.34)" stroke-width="1.3"/>
          <rect x="36" y="32" width="1528" height="656" rx="9" fill="none" stroke="rgba(217,179,108,0.14)" stroke-width="0.8"/>
        </svg>

        <aside class="theme-alert opera-alert" data-alert-box aria-hidden="true">
          <img class="t-alert-icon" data-alert-icon src="" alt="" />
          <div class="t-alert-copy">
            <div class="t-alert-title" data-alert-title></div>
            <div class="t-alert-sub" data-alert-subtitle>沙龙来笺 · 等待查看</div>
          </div>
          <span class="t-alert-time" data-alert-time>00:00</span>
        </aside>

        <div class="opera-body">
          <div class="opera-turntable">${Ko()}</div>
          <div class="opera-right">
            <div class="opera-right-top">
              <span class="opera-kicker">WIENER · SALON NOCTURNE</span>
              <span class="opera-rpm">PHONOGRAPH · 33⅓</span>
            </div>

            <div class="opera-clock-row">
              <div class="opera-main-clock">
                <span data-clock-hh>00</span><span class="colon-pulse opera-colon">:</span><span data-clock-mm>00</span>
                <span class="opera-sec" data-clock-ss>:00</span>
              </div>
            </div>

            <div class="opera-mid-stack">
              <div class="opera-silent-plaque">
                <span class="opera-plaque-line"></span>
                <span>ANALOGUE · STEREO SALON</span>
                <span class="opera-plaque-line"></span>
              </div>
              <div class="opera-music-pane">
                ${gt("is-left-stage")}
                <div class="g-rail opera-rail" data-track-progress>
                  <div class="g-rail-fill opera-rail-fill" data-progress-fill></div>
                  <div class="g-cursor-carrier" data-progress-carrier>
                    <span class="opera-dot"></span>
                  </div>
                </div>
              </div>
            </div>

            ${yt("dock-right")}
          </div>
        </div>
      </main>`:`
    <main class="screen theme-mcintosh no-dock" data-theme="mcintosh" data-music="false">
      <div class="mc-bezel-top" aria-hidden="true">
        <span class="mc-screw"></span>
        <span class="mc-brand">McINTOSH <span class="mc-model">· MC-8765 STEREO POWER AMPLIFIER</span></span>
        <span class="mc-guard"><span class="mc-guard-led"></span>POWER GUARD</span>
        <span class="mc-screw"></span>
      </div>

      <aside class="theme-alert mc-alert" data-alert-box aria-hidden="true">
        <img class="t-alert-icon" data-alert-icon src="" alt="" />
        <div class="t-alert-copy">
          <div class="t-alert-title" data-alert-title></div>
          <div class="t-alert-sub" data-alert-subtitle>SIGNAL IN · 等待查看</div>
        </div>
        <span class="t-alert-time" data-alert-time>00:00</span>
      </aside>

      <div class="mc-chassis">
        <div class="mc-meters-row">
          ${js("l","mcl")}
          <div class="mc-center-display">
            <div class="mc-green-clock">
              <span data-clock-hh>00</span><span class="colon-pulse mc-colon">:</span><span data-clock-mm>00</span>
              <span class="mc-sec" data-clock-ss>:00</span>
            </div>
            <div class="mc-center-meta" data-track-time>OUTPUT · STANDBY</div>
          </div>
          ${js("r","mcr")}
        </div>

        <div class="mc-lyric-bay">
          ${gt()}
          <div class="g-rail mc-rail" data-track-progress>
            <div class="g-rail-fill mc-rail-fill" data-progress-fill></div>
            <div class="g-cursor-carrier" data-progress-carrier>
              <span class="mc-rail-dot"></span>
            </div>
          </div>
        </div>

        <div class="mc-bottom-deck">
          ${Xs("INPUT",-42,"mkl")}
          <div class="mc-dock-center">
            <div class="mc-spectrum" aria-hidden="true">
              ${Array.from({length:32},(s,i)=>`<i style="animation-delay:-${i*31%67/23}s"></i>`).join("")}
            </div>
            ${yt()}
          </div>
          ${Xs("GAIN",34,"mkr")}
        </div>
      </div>

      <div class="mc-bezel-bottom" aria-hidden="true">
        <span class="mc-screw"></span>
        <span class="mc-spec">AUTOFORMER · 200W + 200W · 2Ω 4Ω 8Ω</span>
        <span class="mc-screw"></span>
      </div>
    </main>`}function hr(t){const e=t.querySelector('[data-lange-hand="h"]'),s=t.querySelector('[data-lange-hand="m"]'),i=t.querySelector('[data-lange-hand="s"]');if(!e||!s||!i)return;const r=new Date,a=r.getSeconds()+r.getMilliseconds()/1e3,n=r.getMinutes()*60+a,o=r.getHours()%12*3600+n;i.style.animation=`langeSweep 60s linear -${a.toFixed(3)}s infinite`,s.style.animation=`langeSweep 3600s linear -${n.toFixed(2)}s infinite`,e.style.animation=`langeSweep 43200s linear -${o.toFixed(2)}s infinite`}function hl(t,e,s=!1){for(const[i,r]of Object.entries(e)){const a=t.querySelector(`.sf-card[data-sf-slot="${i}"]`);if(!a)continue;const n=a.querySelector("[data-sf-top]"),o=a.querySelector("[data-sf-bot]"),d=a.querySelector("[data-sf-ftop]"),f=a.querySelector("[data-sf-fbot]"),l=f==null?void 0:f.parentElement;if(!n||!o||!d||!f||!l)continue;const h=a.dataset.val;if(s||h===void 0){a._sfCleanup&&a._sfCleanup(),a.classList.remove("is-flipping"),a.dataset.val=r,n.textContent=r,o.textContent=r,d.textContent=r,f.textContent=r;continue}if(h===r)continue;a._sfCleanup&&a._sfCleanup();const u=(a._sfSeq||0)+1;a._sfSeq=u,a.classList.remove("is-flipping"),a.dataset.val=r,n.textContent=r,o.textContent=h,d.textContent=h,f.textContent=r,a.offsetWidth,a.classList.add("is-flipping");const p=()=>{a._sfSeq===u&&(a._sfCleanup&&a._sfCleanup(),o.textContent=r,d.textContent=r,a.classList.remove("is-flipping"))},v=y=>{y.target===l&&p()};l.addEventListener("animationend",v);const g=window.setTimeout(p,640);a._sfCleanup=()=>{l.removeEventListener("animationend",v),window.clearTimeout(g),a._sfCleanup=null}}}const ul={type:"spring",stiffness:360,damping:28,mass:.9},pl={type:"spring",stiffness:320,damping:32,mass:.95},Js={type:"spring",stiffness:420,damping:30,mass:.8},ti=3200,ml=45e3,gl={width:17.5,height:5.5,radius:2.75},yl={width:35,height:7.25,radius:3.625},vl=[{id:"wechat",name:"微信",icon_url:"/icons/wechat.svg",color:"#07C160",unread:!1},{id:"qq",name:"QQ",icon_url:"/icons/qq.svg",color:"#12B7F5",unread:!1},{id:"antigravity",name:"Antigravity",icon_url:"/icons/antigravity.svg",color:"#3186FF",unread:!1},{id:"gemini",name:"Gemini",icon_url:"/icons/gemini.svg",color:"#4285F4",unread:!1},{id:"claude",name:"Claude",icon_url:"/icons/claude.svg",color:"#D97757",unread:!1},{id:"openai",name:"OpenAI",icon_url:"/icons/openai.svg",color:"#E5E5EA",unread:!1}],b=document.getElementById("theme-stage");let c={};const it=new Map,O=new Map,dt=new Map;let D="island",be=0,oe=!1,Nt=!1,z=null,_e="",Oe="",ei="",Dt=null,le=0,ft="",qt=!1,Ne=0,qe=0,Ge=0,ce=0,jt=-1,Xt="",Yt=-1,lt=!1,Zt=0,B=0,Qe=0,Pt=null,Bt=null,Jt=null,Z=null,Rt=1500,Mt=null,te=null;function ur(){const t=parseFloat(getComputedStyle(document.documentElement).fontSize);return Number.isFinite(t)&&t>0?t:16}function de(t,e){if(typeof t!="string")return`rgba(245, 245, 247, ${e})`;const s=t.trim().replace("#",""),i=s.length===3?s.split("").map(o=>o+o).join(""):s;if(!/^[0-9a-fA-F]{6}$/.test(i))return`rgba(245, 245, 247, ${e})`;const r=parseInt(i.slice(0,2),16),a=parseInt(i.slice(2,4),16),n=parseInt(i.slice(4,6),16);return`rgba(${r}, ${a}, ${n}, ${e})`}function et(t){const e=Math.max(0,Math.floor(t/1e3)),s=String(Math.floor(e/60)).padStart(2,"0"),i=String(e%60).padStart(2,"0");return`${s}:${i}`}function xl(){if(!lt||B<=0)return Zt;const t=Qe>0?Math.max(0,performance.now()-Qe):0;return Math.min(B,Zt+t)}function Ml(){c={screen:b.querySelector(".screen"),islandPill:b.querySelector("#island-pill"),islandGlow:b.querySelector("#island-glow"),islandIdle:b.querySelector("#island-idle"),islandAlert:b.querySelector("#island-alert"),alertBox:b.querySelector("[data-alert-box]"),alertIcon:b.querySelector("[data-alert-icon]"),alertTitle:b.querySelector("[data-alert-title]"),alertSubtitle:b.querySelector("[data-alert-subtitle]"),alertTime:b.querySelector("[data-alert-time]"),lyricStage:b.querySelector("[data-lyric-stage]"),lyricWrap:b.querySelector("[data-lyric-wrap]"),lyricLine:b.querySelector("[data-lyric-line]"),lyricBase:b.querySelector("[data-lyric-base]"),lyricFill:b.querySelector("[data-lyric-fill]"),instrumentalTitle:b.querySelector("[data-instrumental-title]"),instrumentalArtist:b.querySelector("[data-instrumental-artist]"),sfPlateLabel:b.querySelector("[data-sf-plate-label]"),vfdLabel:b.querySelector("[data-vfd-label]"),dockStage:b.querySelector("[data-dock-stage]"),dockStrip:b.querySelector("[data-dock-strip]"),trackProgress:b.querySelector("[data-track-progress]"),progressFill:b.querySelector("[data-progress-fill]"),progressCarrier:b.querySelector("[data-progress-carrier]"),vfdSegs:Array.from(b.querySelectorAll("[data-vfd-seg]")),tonearm:b.querySelector("[data-tonearm]"),trackTimeEls:Array.from(b.querySelectorAll("[data-track-time]")),clockHhEls:Array.from(b.querySelectorAll("[data-clock-hh]")),clockMmEls:Array.from(b.querySelectorAll("[data-clock-mm]")),clockSsEls:Array.from(b.querySelectorAll("[data-clock-ss]")),clockDigits:{d0:Array.from(b.querySelectorAll("[data-clock-d0]")),d1:Array.from(b.querySelectorAll("[data-clock-d1]")),d2:Array.from(b.querySelectorAll("[data-clock-d2]")),d3:Array.from(b.querySelectorAll("[data-clock-d3]")),s0:Array.from(b.querySelectorAll("[data-clock-s0]")),s1:Array.from(b.querySelectorAll("[data-clock-s1]"))}}}function kl(){ue(),Ke(),z!==null&&(window.clearTimeout(z),z=null),Nt=!1;for(const t of dt.keys())he(t);O.clear(),ft="",qt=!1,jt=-1,Xt="",Yt=-1}function bl(){if(!Dt)return null;const t={...Dt};if(t.playing&&le>0){const e=Math.max(0,Math.round(performance.now()-le));if(t.line){t.duration_ms=Math.max(0,(t.duration_ms||0)-e);const s=t.line_total_ms||(t.line_elapsed_ms||0)+(Dt.duration_ms||0);t.line_elapsed_ms=Math.min(s,(t.line_elapsed_ms||0)+e)}t.track_duration_ms>0&&(t.track_pos_ms=Math.min(t.track_duration_ms,(t.track_pos_ms||0)+e))}return t}function fe(t){D=ge(t),kl(),b.innerHTML=fl(D),Ml(),D==="island"&&gr(),D==="lange"&&hr(b),pr(!0),vr(Array.from(it.values())),We(bl(),!0),oe=!0}function si(t){const e=ge(t);if(oe&&e===D)return;if(!oe){fe(e);return}be+=1;const s=be;b.classList.add("is-switching"),window.setTimeout(()=>{s===be&&(fe(e),b.offsetWidth,b.classList.remove("is-switching"))},370)}function pr(t=!1){var n,o,d,f,l,h;const e=new Date,s=String(e.getHours()).padStart(2,"0"),i=String(e.getMinutes()).padStart(2,"0"),r=String(e.getSeconds()).padStart(2,"0"),a=`${s}:${i}`;if(t||s!==_e){_e=s;for(const u of c.clockHhEls||[])u.textContent=s;for(const u of((n=c.clockDigits)==null?void 0:n.d0)||[])u.textContent=s[0];for(const u of((o=c.clockDigits)==null?void 0:o.d1)||[])u.textContent=s[1]}if(t||i!==Oe){Oe=i;for(const u of c.clockMmEls||[])u.textContent=i;for(const u of((d=c.clockDigits)==null?void 0:d.d2)||[])u.textContent=i[0];for(const u of((f=c.clockDigits)==null?void 0:f.d3)||[])u.textContent=i[1]}if((t||c.alertTime)&&c.alertTime&&c.alertTime.textContent!==a&&(c.alertTime.textContent=a),t||r!==ei){ei=r;const u=`:${r}`;for(const p of c.clockSsEls||[])p.textContent=u;for(const p of((l=c.clockDigits)==null?void 0:l.s0)||[])p.textContent=r[0];for(const p of((h=c.clockDigits)==null?void 0:h.s1)||[])p.textContent=r[1]}D==="solari"&&hl(b,{d0:s[0],d1:s[1],d2:i[0],d3:i[1],s0:r[0],s1:r[1]},t),xr()}function mr(){pr(!1);const e=Math.max(120,1e3-new Date().getMilliseconds()+8);window.setTimeout(mr,e)}function hs(t){const e=ur(),s=t?yl:gl;return{width:Math.round(s.width*e),height:Math.round(s.height*e),borderRadius:Math.round(s.radius*e)}}function gr(){if(!c.islandPill)return;const t=hs(Nt);c.islandPill.style.width=`${t.width}px`,c.islandPill.style.height=`${t.height}px`,c.islandPill.style.borderRadius=`${t.borderRadius}px`}function wl(t){var e;if(t){if(z!==null&&(window.clearTimeout(z),z=null),c.alertIcon&&(c.alertIcon.src=t.icon_url,c.alertIcon.alt=t.name),c.alertTitle&&(c.alertTitle.textContent=t.name),c.alertTime&&(c.alertTime.textContent=`${_e||"00"}:${Oe||"00"}`),D==="island"&&c.islandPill){c.alertSubtitle&&(c.alertSubtitle.textContent="新提醒 · 等待查看"),c.islandPill.style.setProperty("--island-border",de(t.color,.42)),c.islandPill.style.setProperty("--island-glow",de(t.color,.28)),c.islandPill.dataset.expanded="true",(e=c.islandAlert)==null||e.setAttribute("aria-hidden","false");const s=hs(!0);Nt=!0,P(c.islandPill,{width:`${s.width}px`,height:`${s.height}px`,borderRadius:`${s.borderRadius}px`},ul),P(c.islandIdle,{opacity:0,scale:.9},{duration:.16,ease:"easeOut"}),P(c.islandAlert,{opacity:[0,1],scale:[.94,1],y:[4,0]},{duration:.3,delay:.06,ease:[.22,1,.36,1]}),P(c.islandGlow,{opacity:[0,.95,.48]},{duration:.85,ease:"easeOut"}),z=window.setTimeout(Sl,ti);return}c.alertBox&&(c.alertBox.setAttribute("aria-hidden","false"),c.alertBox.classList.add("is-open"),z=window.setTimeout(()=>{z=null,c.alertBox&&(c.alertBox.classList.remove("is-open"),c.alertBox.setAttribute("aria-hidden","true"))},ti))}}function Sl(){var e;if(z=null,!Nt||!c.islandPill)return;Nt=!1,c.islandPill.dataset.expanded="false",(e=c.islandAlert)==null||e.setAttribute("aria-hidden","true");const t=hs(!1);P(c.islandAlert,{opacity:0,scale:.95},{duration:.15,ease:"easeIn"}),P(c.islandGlow,{opacity:0},{duration:.24,ease:"easeOut"}),P(c.islandPill,{width:`${t.width}px`,height:`${t.height}px`,borderRadius:`${t.borderRadius}px`},pl),P(c.islandIdle,{opacity:[0,1],scale:[.92,1]},{duration:.28,delay:.08,ease:[.22,1,.36,1]})}function ee(){var e,s;const t=O.size>0;(e=c.dockStage)==null||e.classList.toggle("is-empty",!t),(s=c.screen)==null||s.classList.toggle("no-dock",!t)}function he(t){const e=dt.get(t);if(e){for(const s of e)window.clearTimeout(s);dt.delete(t)}}function yr(t){const e=document.createElement("div");e.className="dock-item",e.dataset.appId=t.id,e.style.setProperty("--app-color",t.color),e.style.setProperty("--app-border",de(t.color,.48)),e.style.setProperty("--app-glow",de(t.color,.24));const s=document.createElement("div");s.className="dock-slot";const i=document.createElement("img");i.className="dock-icon",i.src=t.icon_url,i.alt=t.name,i.loading="eager";const r=document.createElement("span");return r.className="dock-dot",s.appendChild(i),e.appendChild(s),e.appendChild(r),e}function vr(t){for(const e of dt.keys())he(e);it.clear(),O.clear(),c.dockStrip&&(c.dockStrip.innerHTML="");for(const e of t)if(it.set(e.id,{...e}),e.unread&&c.dockStrip){const s=yr(e);c.dockStrip.appendChild(s),O.set(e.id,s)}ee()}function Tl(t,e,s){const i=it.get(t);if(!i||(i.unread=!!e,!c.dockStrip))return;if(i.unread){he(t);let o=O.get(t)||c.dockStrip.querySelector(`.dock-item[data-app-id="${CSS.escape(t)}"]`);o?(O.set(t,o),o.classList.remove("is-extinguishing","is-collapsing"),ee(),P(o,{opacity:1,scale:[.94,1.05,1],y:0},Js)):(o=yr(i),c.dockStrip.appendChild(o),O.set(t,o),ee(),P(o,{opacity:[0,1],scale:[.82,1.05,1],y:[8,0]},Js)),s&&wl(i);return}const r=O.get(t);if(!r)return;O.delete(t),he(t);const a=O.size===0;r.classList.add("is-extinguishing"),P(r,{opacity:0,scale:.9,y:6},{delay:.14,duration:.72,ease:[.22,1,.36,1]});const n=[];a?(n.push(window.setTimeout(ee,640)),n.push(window.setTimeout(()=>{dt.delete(t),O.has(t)||r.remove()},1220))):(n.push(window.setTimeout(()=>r.classList.add("is-collapsing"),660)),n.push(window.setTimeout(()=>{dt.delete(t),O.has(t)||r.remove()},1100))),dt.set(t,n)}function Ke(){Bt&&(Bt.cancel(),Bt=null),Jt&&(Jt.cancel(),Jt=null)}function xr(){const t=lt&&B>1e3,e=xl(),s=t?Math.max(0,Math.min(1,e/B)):0;if(c.vfdSegs&&c.vfdSegs.length){const i=t?Math.round(s*c.vfdSegs.length):0;for(let r=0;r<c.vfdSegs.length;r+=1)c.vfdSegs[r].classList.toggle("is-lit",r<i)}if(c.tonearm){const i=lt?(20+s*19).toFixed(1):"2";c.tonearm.style.transform=`rotate(${i}deg)`}if(c.trackTimeEls&&c.trackTimeEls.length){let i;D==="leica"?i=t?`T ${et(e)} / ${et(B)}`:"T --:--":D==="mcintosh"?i=t?`OUTPUT · ${et(e)} / ${et(B)}`:lt?"OUTPUT · ACTIVE":"OUTPUT · STANDBY":D==="solari"?i=t?`${et(e)} / ${et(B)}`:lt?"ON AIR":"ON TIME":i=t?`${et(e)} / ${et(B)}`:"--:--";for(const r of c.trackTimeEls)r.textContent!==i&&(r.textContent=i)}}function Vl(t,e,s,i,r,a){var h,u;if(lt=!!t,B=typeof s=="number"&&Number.isFinite(s)&&s>1e3?s:0,Zt=typeof e=="number"&&Number.isFinite(e)&&e>0?Math.min(B||e,e):0,Qe=performance.now(),xr(),!(lt&&B>1e3)){Ke(),Xt="",Yt=r,(h=c.trackProgress)==null||h.classList.remove("is-active"),c.progressFill&&(c.progressFill.style.transform="scaleX(0)"),c.progressCarrier&&(c.progressCarrier.style.transform="translateX(0%)");return}if((u=c.trackProgress)==null||u.classList.add("is-active"),i===Xt&&r===Yt&&!a&&Bt)return;Xt=i,Yt=r,Ke();const f=Math.max(0,Math.min(1,Zt/B)),l=Math.max(0,B-Zt);if(l<=80||f>=.998){c.progressFill&&(c.progressFill.style.transform="scaleX(1)"),c.progressCarrier&&(c.progressCarrier.style.transform="translateX(100%)");return}if(c.progressFill){const p=`scaleX(${f.toFixed(4)})`;c.progressFill.style.transform=p,Bt=c.progressFill.animate([{transform:p},{transform:"scaleX(1)"}],{duration:l,easing:"linear",fill:"forwards"})}if(c.progressCarrier){const p=`translateX(${(f*100).toFixed(3)}%)`;c.progressCarrier.style.transform=p,Jt=c.progressCarrier.animate([{transform:p},{transform:"translateX(100%)"}],{duration:l,easing:"linear",fill:"forwards"})}}function ue(){Pt&&(Pt.stop(),Pt=null),c.lyricFill&&(c.lyricFill.style.animation="none")}function ii(t){c.lyricFill&&(c.lyricFill.style.webkitMaskPosition=`${t} 0%`,c.lyricFill.style.maskPosition=`${t} 0%`)}function Mr(t,e=0,s=0){if(ue(),!c.lyricWrap||!c.lyricLine||!c.lyricFill||(c.lyricWrap.classList.remove("is-marquee"),c.lyricLine.style.transform="",ii("100%"),!qt||!ft))return;const i=Math.max(3200,ft.length*220),r=Number.isFinite(s)&&s>0?s:0,a=Number.isFinite(t)&&t>0?t:0,n=Number.isFinite(e)&&e>400?e:a>400?a+r:i,o=Math.min(n,r),d=a>0?a:Math.max(0,n-o),f=Math.max(200,o+d),l=Math.max(0,Math.min(1,o/f));if(d<=80||l>=.995)ii("0%");else{c.lyricFill.offsetWidth;const L=(f/1e3).toFixed(3),C=o>0?`-${(o/1e3).toFixed(3)}s`:"0s";c.lyricFill.style.animation=`lyricMaskSweep ${L}s linear ${C} 1 forwards`}const h=c.lyricWrap.classList.contains("is-left-stage")?2:7,u=Math.round(ur()*h),p=c.lyricWrap.clientWidth-u,v=c.lyricLine.scrollWidth;if(p<=0||v<=p)return;const g=Math.ceil(v-p);c.lyricWrap.classList.add("is-marquee");const y=Math.max(1.2,n/1e3),x=o/1e3,T=Math.min(.9,y*.18),A=Math.min(.6,y*.14),w=Math.max(.8,y-T-A),k=T+w;if(x>=k)c.lyricLine.style.transform=`translateX(${-g}px)`;else if(x<=T)Pt=P(c.lyricLine,{x:[0,-g]},{delay:Math.max(0,T-x),duration:w,ease:"linear"});else{const L=Math.max(0,Math.min(1,(x-T)/w)),C=-Math.round(g*L),S=Math.max(.15,k-x);Pt=P(c.lyricLine,{x:[C,-g]},{duration:S,ease:"linear"})}}function We(t,e=!1){var T,A,w,k,L,C;Dt=t?{...t}:null,le=performance.now();const s=!!(t&&t.playing),i=!!(t&&t.instrumental),r=t&&typeof t.line=="string"?t.line.trim():"",a=t&&typeof t.title=="string"?t.title:"",n=t&&typeof t.artist=="string"?t.artist:"",o=t&&typeof t.duration_ms=="number"&&Number.isFinite(t.duration_ms)?t.duration_ms:0,d=t&&typeof t.line_total_ms=="number"&&Number.isFinite(t.line_total_ms)?t.line_total_ms:0,f=t&&typeof t.line_elapsed_ms=="number"&&Number.isFinite(t.line_elapsed_ms)?t.line_elapsed_ms:0,l=t&&typeof t.track_pos_ms=="number"&&Number.isFinite(t.track_pos_ms)?t.track_pos_ms:0,h=t&&typeof t.track_duration_ms=="number"&&Number.isFinite(t.track_duration_ms)?t.track_duration_ms:0,u=t&&typeof t.sync_seq=="number"&&Number.isFinite(t.sync_seq)?t.sync_seq:0,p=s&&r.length>0,v=s&&!p&&i,g=s?"true":"false";if(c.screen&&(c.screen.dataset.music=g,c.screen.dataset.instrumental=v?"true":"false"),c.islandPill&&(c.islandPill.dataset.music=g),c.sfPlateLabel&&(c.sfPlateLabel.textContent=v?"TRACK · INSTRUMENTAL":"TRACK · LYRIC FLAP"),c.vfdLabel&&(c.vfdLabel.textContent=v?"VFD · INSTRUMENTAL":"VFD · LINE MONITOR"),v){const S=a.trim()||"INSTRUMENTAL",V=n.trim();c.instrumentalTitle&&c.instrumentalTitle.textContent!==S&&(c.instrumentalTitle.textContent=S),c.instrumentalArtist&&c.instrumentalArtist.textContent!==V&&(c.instrumentalArtist.textContent=V)}if(Vl(s,l,h,`${a}|${n}`,u,e),!p){qt=!1,ft="",Ne=0,qe=0,Ge=0,ce=0,jt=u,ue(),c.lyricBase&&(c.lyricBase.textContent=""),c.lyricFill&&(c.lyricFill.textContent=""),D==="island"&&(v?((T=c.lyricStage)==null||T.classList.remove("is-collapsed"),(A=c.screen)==null||A.classList.remove("no-lyrics")):((w=c.lyricStage)==null||w.classList.add("is-collapsed"),(k=c.screen)==null||k.classList.add("no-lyrics")));return}D==="island"&&((L=c.lyricStage)==null||L.classList.remove("is-collapsed"),(C=c.screen)==null||C.classList.remove("no-lyrics")),qt=!0;const y=r!==ft;(y||u!==jt||e)&&(ft=r,Ne=o,qe=d,Ge=f,ce=performance.now(),jt=u,ue(),c.lyricBase&&(c.lyricBase.textContent=r),c.lyricFill&&(c.lyricFill.textContent=r),Mr(o,d,f),y&&c.lyricWrap&&P(c.lyricWrap,{opacity:[0,1],y:[12,0]},{duration:.42,ease:[.22,1,.36,1]}))}function kr(){te!==null&&(window.clearTimeout(te),te=null)}function ri(t){kr(),te=window.setTimeout(()=>{Z===t&&t.readyState===WebSocket.OPEN&&t.close()},ml)}let mt=null;function Al(t){if(mt||(mt=document.createElement("div"),mt.className="screen-sleep-veil",mt.setAttribute("aria-hidden","true"),document.body.appendChild(mt)),mt.classList.toggle("is-sleeping",!t),window.DsbBridge&&typeof window.DsbBridge.onScreenPower=="function")try{window.DsbBridge.onScreenPower(!!t)}catch{}}function br(t){let e;try{e=JSON.parse(t)}catch{return}switch(e.type){case"ping":break;case"screen_power":Al(!!e.awake);break;case"init_state":if(Array.isArray(e.apps)){it.clear();for(const s of e.apps)it.set(s.id,{...s})}Dt=e.lyrics?{...e.lyrics}:null,le=performance.now(),e.theme&&ge(e.theme)!==D?si(e.theme):oe?(vr(Array.from(it.values())),We(e.lyrics||null,!0)):fe(e.theme||D);break;case"theme_update":e.theme&&si(e.theme);break;case"app_badge":Tl(e.app_id,e.unread,!!e.trigger_island);break;case"lyric_update":We(e,!1);break}}function ze(){if(Mt!==null&&(window.clearTimeout(Mt),Mt=null),Z&&(Z.readyState===WebSocket.OPEN||Z.readyState===WebSocket.CONNECTING))return;const t=location.protocol==="https:"?"wss:":"ws:",e=location.host||"127.0.0.1:8765",s=`${t}//${e}/ws`;let i;try{i=new WebSocket(s)}catch{ai();return}Z=i,i.addEventListener("open",()=>{Z===i&&(Rt=1500,ri(i))}),i.addEventListener("message",r=>{Z===i&&(ri(i),br(r.data))}),i.addEventListener("close",()=>{Z===i&&(kr(),Z=null,ai())}),i.addEventListener("error",()=>{Z===i&&i.close()})}function ai(){if(Mt!==null)return;const t=Rt;Rt=Math.min(5e3,Math.round(Rt*1.5)),Mt=window.setTimeout(()=>{Mt=null,ze()},t)}function Ll(){for(const t of vl)it.set(t.id,{...t});if(fe("island"),mr(),window.addEventListener("resize",()=>{if(gr(),qt&&ft){const t=ce>0?Math.max(0,Math.round(performance.now()-ce)):0;Mr(Math.max(0,Ne-t),qe,Ge+t)}}),document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){if(D==="lange"&&hr(b),window.DsbBridge&&typeof window.DsbBridge.requestSync=="function"){try{window.DsbBridge.requestSync()}catch{}return}if(Z&&Z.readyState===WebSocket.OPEN)try{Z.send("sync")}catch{Z.close()}else Rt=1500,ze()}}),window.DsbBridge){if(window.__dsbOnMessage=t=>{typeof t=="string"&&br(t)},typeof window.DsbBridge.onWebReady=="function")try{window.DsbBridge.onWebReady()}catch{}}else ze()}Ll();
