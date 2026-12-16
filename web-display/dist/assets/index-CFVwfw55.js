(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const n of a)if(n.type==="childList")for(const r of n.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&i(r)}).observe(document,{childList:!0,subtree:!0});function s(a){const n={};return a.integrity&&(n.integrity=a.integrity),a.referrerPolicy&&(n.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?n.credentials="include":a.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function i(a){if(a.ep)return;a.ep=!0;const n=s(a);fetch(a.href,n)}})();function ba(t,e){t.indexOf(e)===-1&&t.push(e)}function Ue(t,e){const s=t.indexOf(e);s>-1&&t.splice(s,1)}const rt=(t,e,s)=>s>e?e:s<t?t:s;let he=()=>{};const ot={},ai=t=>/^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(t),wa=t=>typeof t=="object"&&t!==null,ni=t=>/^0[^.\s]+$/u.test(t);function ri(t){let e;return()=>(e===void 0&&(e=t()),e)}const wt=t=>t,je=(...t)=>t.reduce((e,s)=>i=>s(e(i))),Xe=(t,e,s)=>{const i=e-t;return i?(s-t)/i:1};class oi{constructor(){this.subscriptions=[]}add(e){return ba(this.subscriptions,e),()=>Ue(this.subscriptions,e)}notify(e,s,i){const a=this.subscriptions.length;if(a)if(a===1)this.subscriptions[0](e,s,i);else for(let n=0;n<a;n++){const r=this.subscriptions[n];r&&r(e,s,i)}}getSize(){return this.subscriptions.length}clear(){this.subscriptions.length=0}}const G=t=>t*1e3,K=t=>t/1e3,li=(t,e)=>e?t*(1e3/e):0,Ma=(t,e,s)=>{const i=e-t;return((s-t)%i+i)%i+t},ci=(t,e,s)=>(((1-3*s+3*e)*t+(3*s-6*e))*t+3*e)*t,Sa=1e-7,Ta=12;function Aa(t,e,s,i,a){let n,r,o=0;do r=e+(s-e)/2,n=ci(r,i,a)-t,n>0?s=r:e=r;while(Math.abs(n)>Sa&&++o<Ta);return r}function qt(t,e,s,i){if(t===e&&s===i)return wt;const a=n=>Aa(n,0,1,t,s);return n=>n===0||n===1?n:ci(a(n),e,i)}const di=t=>e=>e<=.5?t(2*e)/2:(2-t(2*(1-e)))/2,Ye=t=>e=>1-t(1-e),fi=qt(.33,1.53,.69,.99),Qe=Ye(fi),ui=di(Qe),hi=t=>t>=1?1:(t*=2)<1?.5*Qe(t):.5*(2-Math.pow(2,-10*(t-1))),Je=t=>1-Math.sin(Math.acos(t)),Ca=Ye(Je),pi=di(Je),Fa=qt(.42,0,1,1),Va=qt(0,0,.58,1),mi=qt(.42,0,.58,1),gi=t=>Array.isArray(t)&&typeof t[0]!="number";function yi(t,e){return gi(t)?t[Ma(0,t.length,e)]:t}const vi=t=>Array.isArray(t)&&typeof t[0]=="number",Ea={linear:wt,easeIn:Fa,easeInOut:mi,easeOut:Va,circIn:Je,circInOut:pi,circOut:Ca,backIn:Qe,backInOut:ui,backOut:fi,anticipate:hi},La=t=>typeof t=="string",Ss=t=>{if(vi(t)){he(t.length===4);const[e,s,i,a]=t;return qt(e,s,i,a)}else if(La(t))return Ea[t];return t},zt=["setup","read","resolveKeyframes","preUpdate","update","preRender","render","postRender"];function $a(t){let e=new Set,s=new Set,i=!1,a=!1;const n=new WeakSet;let r={delta:0,timestamp:0,isProcessing:!1};function o(f){n.has(f)&&(d.schedule(f),t()),f(r)}const d={schedule:(f,l=!1,u=!1)=>{const p=u&&i?e:s;return l&&n.add(f),p.add(f),f},cancel:f=>{s.delete(f),n.delete(f)},process:f=>{if(r=f,i){a=!0;return}i=!0;const l=e;e=s,s=l,e.forEach(o),e.clear(),i=!1,a&&(a=!1,d.process(f))}};return d}const Da=40;function xi(t,e){let s=!1,i=!0;const a={delta:0,timestamp:0,isProcessing:!1},n=()=>s=!0,r=zt.reduce((C,M)=>(C[M]=$a(n),C),{}),{setup:o,read:d,resolveKeyframes:f,preUpdate:l,update:u,preRender:h,render:p,postRender:v}=r,g=()=>{const C=ot.useManualTiming,M=C?a.timestamp:performance.now();s=!1,C||(a.delta=i?1e3/60:Math.max(Math.min(M-a.timestamp,Da),1)),a.timestamp=M,a.isProcessing=!0,o.process(a),d.process(a),f.process(a),l.process(a),u.process(a),h.process(a),p.process(a),v.process(a),a.isProcessing=!1,s&&e&&(i=!1,t(g))},y=()=>{s=!0,i=!0,a.isProcessing||t(g)};return{schedule:zt.reduce((C,M)=>{const b=r[M];return C[M]=(F,V=!1,S=!1)=>(s||y(),b.schedule(F,V,S)),C},{}),cancel:C=>{for(let M=0;M<zt.length;M++)r[zt[M]].cancel(C)},state:a,steps:r}}const{schedule:Y,cancel:we,state:ee}=xi(typeof requestAnimationFrame<"u"?requestAnimationFrame:wt,!0);let Ut;function Pa(){Ut=void 0}const O={now:()=>(Ut===void 0&&O.set(ee.isProcessing||ot.useManualTiming?ee.timestamp:performance.now()),Ut),set:t=>{Ut=t,queueMicrotask(Pa)}},ki=t=>e=>typeof e=="string"&&e.startsWith(t),bi=ki("--"),Ra=ki("var(--"),ts=t=>Ra(t)?Ia.test(t.split("/*")[0].trim()):!1,Ia=/var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;function Ts(t){return typeof t!="string"?!1:t.split("/*")[0].includes("var(--")}const Mt={test:t=>typeof t=="number",parse:parseFloat,transform:t=>t},Ot={...Mt,transform:t=>rt(0,1,t)},Zt={...Mt,default:1},Lt=t=>Math.round(t*1e5)/1e5,es=/-?(?:\d+(?:\.\d+)?|\.\d+)/gu;function Ba(t){return t==null}const Oa=/^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,ss=(t,e)=>s=>!!(typeof s=="string"&&Oa.test(s)&&s.startsWith(t)||e&&!Ba(s)&&Object.prototype.hasOwnProperty.call(s,e)),wi=(t,e,s)=>i=>{if(typeof i!="string")return i;const[a,n,r,o]=i.match(es);return{[t]:parseFloat(a),[e]:parseFloat(n),[s]:parseFloat(r),alpha:o!==void 0?parseFloat(o):1}},_a=t=>rt(0,255,t),ge={...Mt,transform:t=>Math.round(_a(t))},lt={test:ss("rgb","red"),parse:wi("red","green","blue"),transform:({red:t,green:e,blue:s,alpha:i=1})=>"rgba("+ge.transform(t)+", "+ge.transform(e)+", "+ge.transform(s)+", "+Lt(Ot.transform(i))+")"};function Na(t){let e="",s="",i="",a="";return t.length>5?(e=t.substring(1,3),s=t.substring(3,5),i=t.substring(5,7),a=t.substring(7,9)):(e=t.substring(1,2),s=t.substring(2,3),i=t.substring(3,4),a=t.substring(4,5),e+=e,s+=s,i+=i,a+=a),{red:parseInt(e,16),green:parseInt(s,16),blue:parseInt(i,16),alpha:a?parseInt(a,16)/255:1}}const Me={test:ss("#"),parse:Na,transform:lt.transform},Kt=t=>({test:e=>typeof e=="string"&&e.endsWith(t)&&e.split(" ").length===1,parse:parseFloat,transform:e=>`${e}${t}`}),et=Kt("deg"),vt=Kt("%"),m=Kt("px"),Ha=Kt("vh"),Ga=Kt("vw"),As={...vt,parse:t=>vt.parse(t)/100,transform:t=>vt.transform(t*100)},yt={test:ss("hsl","hue"),parse:wi("hue","saturation","lightness"),transform:({hue:t,saturation:e,lightness:s,alpha:i=1})=>"hsla("+Math.round(t)+", "+vt.transform(Lt(e))+", "+vt.transform(Lt(s))+", "+Lt(Ot.transform(i))+")"},$={test:t=>lt.test(t)||Me.test(t)||yt.test(t),parse:t=>lt.test(t)?lt.parse(t):yt.test(t)?yt.parse(t):Me.parse(t),transform:t=>typeof t=="string"?t:t.hasOwnProperty("red")?lt.transform(t):yt.transform(t),getAnimatableNone:t=>{const e=$.parse(t);return e.alpha=0,$.transform(e)}},qa=/(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;function Ka(t){var e,s;return isNaN(t)&&typeof t=="string"&&(((e=t.match(es))==null?void 0:e.length)||0)+(((s=t.match(qa))==null?void 0:s.length)||0)>0}const Mi="number",Si="color",Wa="var",za="var(",Cs="${}",Za=/var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;function kt(t){const e=t.toString(),s=[],i={color:[],number:[],var:[]},a=[];let n=0;const o=e.replace(Za,d=>($.test(d)?(i.color.push(n),a.push(Si),s.push($.parse(d))):d.startsWith(za)?(i.var.push(n),a.push(Wa),s.push(d)):(i.number.push(n),a.push(Mi),s.push(parseFloat(d))),++n,Cs)).split(Cs);return{values:s,split:o,indexes:i,types:a}}function Ua(t){return kt(t).values}function Ti({split:t,types:e}){const s=t.length;return i=>{let a="";for(let n=0;n<s;n++)if(a+=t[n],i[n]!==void 0){const r=e[n];r===Mi?a+=Lt(i[n]):r===Si?a+=$.transform(i[n]):a+=i[n]}return a}}function ja(t){return Ti(kt(t))}const Xa=t=>typeof t=="number"?0:$.test(t)?$.getAnimatableNone(t):t,Ya=(t,e)=>typeof t=="number"?e!=null&&e.trim().endsWith("/")?t:0:Xa(t);function Qa(t){const e=kt(t);return Ti(e)(e.values.map((i,a)=>Ya(i,e.split[a])))}const W={test:Ka,parse:Ua,createTransformer:ja,getAnimatableNone:Qa};function ye(t,e,s){return s<0&&(s+=1),s>1&&(s-=1),s<1/6?t+(e-t)*6*s:s<1/2?e:s<2/3?t+(e-t)*(2/3-s)*6:t}function Ja({hue:t,saturation:e,lightness:s,alpha:i}){t/=360,e/=100,s/=100;let a=0,n=0,r=0;if(!e)a=n=r=s;else{const o=s<.5?s*(1+e):s+e-s*e,d=2*s-o;a=ye(d,o,t+1/3),n=ye(d,o,t),r=ye(d,o,t-1/3)}return{red:Math.round(a*255),green:Math.round(n*255),blue:Math.round(r*255),alpha:i}}function se(t,e){return s=>s>0?e:t}const St=(t,e,s)=>t+(e-t)*s,ve=(t,e,s)=>{const i=t*t,a=s*(e*e-i)+i;return a<0?0:Math.sqrt(a)},tn=[Me,lt,yt],en=t=>tn.find(e=>e.test(t));function Fs(t){const e=en(t);if(!e)return!1;let s=e.parse(t);return e===yt&&(s=Ja(s)),s}const Vs=(t,e)=>{const s=Fs(t),i=Fs(e);if(!s||!i)return se(t,e);const a={...s};return n=>(a.red=ve(s.red,i.red,n),a.green=ve(s.green,i.green,n),a.blue=ve(s.blue,i.blue,n),a.alpha=St(s.alpha,i.alpha,n),lt.transform(a))},Se=new Set(["none","hidden"]);function sn(t,e){return Se.has(t)?s=>s<=0?t:e:s=>s>=1?e:t}function an(t,e){return s=>St(t,e,s)}function is(t){return typeof t=="number"?an:typeof t=="string"?ts(t)?se:$.test(t)?Vs:on:Array.isArray(t)?Ai:typeof t=="object"?$.test(t)?Vs:nn:se}function Ai(t,e){const s=[...t],i=s.length,a=t.map((n,r)=>is(n)(n,e[r]));return n=>{for(let r=0;r<i;r++)s[r]=a[r](n);return s}}function nn(t,e){const s={...t,...e},i={};for(const a in s)t[a]!==void 0&&e[a]!==void 0&&(i[a]=is(t[a])(t[a],e[a]));return a=>{for(const n in i)s[n]=i[n](a);return s}}function rn(t,e){const s=[],i={color:0,var:0,number:0};for(let a=0;a<e.values.length;a++){const n=e.types[a],r=t.indexes[n][i[n]],o=t.values[r]??0;s[a]=o,i[n]++}return s}const on=(t,e)=>{const s=W.createTransformer(e),i=kt(t),a=kt(e);return i.indexes.var.length===a.indexes.var.length&&i.indexes.color.length===a.indexes.color.length&&i.indexes.number.length>=a.indexes.number.length?Se.has(t)&&!a.values.length||Se.has(e)&&!i.values.length?sn(t,e):je(Ai(rn(i,a),a.values),s):se(t,e)};function Ci(t,e,s){return typeof t=="number"&&typeof e=="number"&&typeof s=="number"?St(t,e,s):is(t)(t,e)}const ln=t=>{const e=({timestamp:s})=>t(s);return{start:(s=!0)=>Y.update(e,s),stop:()=>we(e),now:()=>ee.isProcessing?ee.timestamp:O.now()}},Fi=(t,e,s=10)=>{let i="";const a=Math.max(Math.round(e/s),2);for(let n=0;n<a;n++)i+=Math.round(t(n/(a-1))*1e4)/1e4+", ";return`linear(${i.substring(0,i.length-2)})`},ie=2e4;function as(t){let e=0;const s=50;let i=t.next(e);for(;!i.done&&e<ie;)e+=s,i=t.next(e);return e>=ie?1/0:e}function Vi(t,e=100,s){const i=s({...t,keyframes:[0,e]}),a=Math.min(as(i),ie);return{type:"keyframes",ease:n=>i.next(a*n).value/e,duration:K(a)}}const L={stiffness:100,damping:10,mass:1,velocity:0,duration:800,bounce:.3,visualDuration:.3,restSpeed:{granular:.01,default:2},restDelta:{granular:.005,default:.5},minDuration:.01,maxDuration:10,minDamping:.05,maxDamping:1};function Te(t,e){return t*Math.sqrt(1-e*e)}const cn=12;function dn(t,e,s){let i=s;for(let a=1;a<cn;a++)i=i-t(i)/e(i);return i}const xe=.001;function fn({duration:t=L.duration,bounce:e=L.bounce,velocity:s=L.velocity,mass:i=L.mass}){let a,n,r=1-e;r=rt(L.minDamping,L.maxDamping,r),t=rt(L.minDuration,L.maxDuration,K(t)),r<1?(a=f=>{const l=f*r,u=l*t,h=l-s,p=Te(f,r),v=Math.exp(-u);return xe-h/p*v},n=f=>{const u=f*r*t,h=u*s+s,p=Math.pow(r,2)*Math.pow(f,2)*t,v=Math.exp(-u),g=Te(Math.pow(f,2),r);return(-a(f)+xe>0?-1:1)*((h-p)*v)/g}):(a=f=>{const l=Math.exp(-f*t),u=(f-s)*t+1;return-xe+l*u},n=f=>{const l=Math.exp(-f*t),u=(s-f)*(t*t);return l*u});const o=5/t,d=dn(a,n,o);if(t=G(t),isNaN(d))return{stiffness:L.stiffness,damping:L.damping,duration:t};{const f=Math.pow(d,2)*i;return{stiffness:f,damping:r*2*Math.sqrt(i*f),duration:t}}}const un=["duration","bounce"],hn=["stiffness","damping","mass"];function Es(t,e){return e.some(s=>t[s]!==void 0)}function pn(t){let e={velocity:L.velocity,stiffness:L.stiffness,damping:L.damping,mass:L.mass,isResolvedFromDuration:!1,...t};if(!Es(t,hn)&&Es(t,un))if(e.velocity=0,t.visualDuration){const s=t.visualDuration,i=2*Math.PI/(s*1.2),a=i*i,n=2*rt(.05,1,1-(t.bounce||0))*Math.sqrt(a);e={...e,mass:L.mass,stiffness:a,damping:n}}else{const s=fn({...t,velocity:0});e={...e,...s,mass:L.mass},e.isResolvedFromDuration=!0}return e}function _t(t=L.visualDuration,e=L.bounce){const s=typeof t!="object"?{visualDuration:t,keyframes:[0,1],bounce:e}:t;let{restSpeed:i,restDelta:a}=s;const n=s.keyframes[0],r=s.keyframes[s.keyframes.length-1],o={done:!1,value:n},{stiffness:d,damping:f,mass:l,duration:u,velocity:h,isResolvedFromDuration:p}=pn({...s,velocity:-K(s.velocity||0)}),v=h||0,g=f/(2*Math.sqrt(d*l)),y=r-n,x=K(Math.sqrt(d/l)),T=Math.abs(y)<5;i||(i=T?L.restSpeed.granular:L.restSpeed.default),a||(a=T?L.restDelta.granular:L.restDelta.default);let C,M,b,F,V,S;if(g<1)b=Te(x,g),F=(v+g*x*y)/b,C=k=>{const E=Math.exp(-g*x*k);return r-E*(F*Math.sin(b*k)+y*Math.cos(b*k))},V=g*x*F+y*b,S=g*x*y-F*b,M=k=>Math.exp(-g*x*k)*(V*Math.sin(b*k)+S*Math.cos(b*k));else if(g===1){C=E=>r-Math.exp(-x*E)*(y+(v+x*y)*E);const k=v+x*y;M=E=>Math.exp(-x*E)*(x*k*E-v)}else{const k=x*Math.sqrt(g*g-1);C=N=>{const Q=Math.exp(-g*x*N),J=Math.min(k*N,300);return r-Q*((v+g*x*y)*Math.sinh(J)+k*y*Math.cosh(J))/k};const E=(v+g*x*y)/k,_=g*x*E-y*k,z=g*x*y-E*k;M=N=>{const Q=Math.exp(-g*x*N),J=Math.min(k*N,300);return Q*(_*Math.sinh(J)+z*Math.cosh(J))}}const A={calculatedDuration:p&&u||null,velocity:k=>G(M(k)),next:k=>{if(!p&&g<1){const _=Math.exp(-g*x*k),z=Math.sin(b*k),N=Math.cos(b*k),Q=r-_*(F*z+y*N),J=G(_*(V*z+S*N));return o.done=Math.abs(J)<=i&&Math.abs(r-Q)<=a,o.value=o.done?r:Q,o}const E=C(k);if(p)o.done=k>=u;else{const _=G(M(k));o.done=Math.abs(_)<=i&&Math.abs(r-E)<=a}return o.value=o.done?r:E,o},toString:()=>{const k=Math.min(as(A),ie),E=Fi(_=>A.next(k*_).value,k,30);return k+"ms "+E},toTransition:()=>{}};return A}_t.applyToOptions=t=>{const e=Vi(t,100,_t);return t.ease=e.ease,t.duration=G(e.duration),t.type="keyframes",t};const mn=5;function Ei(t,e,s){const i=Math.max(e-mn,0);return li(s-t(i),e-i)}function Ae({keyframes:t,velocity:e=0,power:s=.8,timeConstant:i=325,bounceDamping:a=10,bounceStiffness:n=500,modifyTarget:r,min:o,max:d,restDelta:f=.5,restSpeed:l}){const u=t[0],h={done:!1,value:u},p=S=>o!==void 0&&S<o||d!==void 0&&S>d,v=S=>o===void 0?d:d===void 0||Math.abs(o-S)<Math.abs(d-S)?o:d;let g=s*e;const y=u+g,x=r===void 0?y:r(y);x!==y&&(g=x-u);const T=S=>-g*Math.exp(-S/i),C=S=>x+T(S),M=S=>{const A=T(S),k=C(S);h.done=Math.abs(A)<=f,h.value=h.done?x:k};let b,F;const V=S=>{p(h.value)&&(b=S,F=_t({keyframes:[h.value,v(h.value)],velocity:Ei(C,S,h.value),damping:a,stiffness:n,restDelta:f,restSpeed:l}))};return V(0),{calculatedDuration:null,next:S=>{let A=!1;return!F&&b===void 0&&(A=!0,M(S),V(S)),b!==void 0&&S>=b?F.next(S-b):(!A&&M(S),h)}}}function gn(t,e,s){const i=[],a=s||ot.mix||Ci,n=t.length-1;for(let r=0;r<n;r++){let o=a(t[r],t[r+1]);if(e){const d=Array.isArray(e)?e[r]||wt:e;o=je(d,o)}i.push(o)}return i}function yn(t,e,{clamp:s=!0,ease:i,mixer:a}={}){const n=t.length;if(he(n===e.length),n===1)return()=>e[0];if(n===2&&e[0]===e[1])return()=>e[1];const r=t[0]===t[1];t[0]>t[n-1]&&(t=[...t].reverse(),e=[...e].reverse());const o=gn(e,i,a),d=o.length,f=l=>{if(r&&l<t[0])return e[0];let u=0;if(d>1)for(;u<t.length-2&&!(l<t[u+1]);u++);const h=Xe(t[u],t[u+1],l);return o[u](h)};return s?l=>f(rt(t[0],t[n-1],l)):f}function Li(t,e){const s=t[t.length-1];for(let i=1;i<=e;i++){const a=Xe(0,e,i);t.push(St(s,1,a))}}function $i(t){const e=[0];return Li(e,t.length-1),e}function vn(t,e){return t.map(s=>s*e)}function xn(t,e){return t.map(()=>e||mi).splice(0,t.length-1)}function $t({duration:t=300,keyframes:e,times:s,ease:i="easeInOut"}){const a=gi(i)?i.map(Ss):Ss(i),n={done:!1,value:e[0]},r=vn(s&&s.length===e.length?s:$i(e),t),o=yn(r,e,{ease:Array.isArray(a)?a:xn(e,a)});return{calculatedDuration:t,next:d=>(n.value=o(d),n.done=d>=t,n)}}const kn=t=>t!==null;function pe(t,{repeat:e,repeatType:s="loop"},i,a=1){const n=t.filter(kn),o=a<0||e&&s!=="loop"&&e%2===1?0:n.length-1;return!o||i===void 0?n[o]:i}const bn={decay:Ae,inertia:Ae,tween:$t,keyframes:$t,spring:_t};function Di(t){typeof t.type=="string"&&(t.type=bn[t.type])}class ns{constructor(){this.updateFinished()}get finished(){return this._finished}updateFinished(){this._finished=new Promise(e=>{this.resolve=e})}notifyFinished(){this.resolve()}then(e,s){return this.finished.then(e,s)}}const wn=t=>t/100;class ae extends ns{constructor(e){super(),this.state="idle",this.startTime=null,this.isStopped=!1,this.currentTime=0,this.holdTime=null,this.playbackSpeed=1,this.delayState={done:!1,value:void 0},this.stop=()=>{var i,a;const{motionValue:s}=this.options;s&&s.updatedAt!==O.now()&&this.tick(O.now()),this.isStopped=!0,this.state!=="idle"&&(this.teardown(),(a=(i=this.options).onStop)==null||a.call(i))},this.options=e,this.initAnimation(),this.play(),e.autoplay===!1&&this.pause()}initAnimation(){const{options:e}=this;Di(e);const{type:s=$t,repeat:i=0,repeatDelay:a=0,repeatType:n,velocity:r=0}=e;let{keyframes:o}=e;const d=s||$t;d!==$t&&typeof o[0]!="number"&&(this.mixKeyframes=je(wn,Ci(o[0],o[1])),o=[0,100]);const f=d({...e,keyframes:o});n==="mirror"&&(this.mirroredGenerator=d({...e,keyframes:[...o].reverse(),velocity:-r})),f.calculatedDuration===null&&(f.calculatedDuration=as(f));const{calculatedDuration:l}=f;this.calculatedDuration=l,this.resolvedDuration=l+a,this.totalDuration=this.resolvedDuration*(i+1)-a,this.generator=f}updateTime(e){const s=Math.round(e-this.startTime)*this.playbackSpeed;this.holdTime!==null?this.currentTime=this.holdTime:this.currentTime=s}tick(e,s=!1){const{generator:i,totalDuration:a,mixKeyframes:n,mirroredGenerator:r,resolvedDuration:o,calculatedDuration:d}=this;if(this.startTime===null)return i.next(0);const{delay:f=0,keyframes:l,repeat:u,repeatType:h,repeatDelay:p,type:v,onUpdate:g,finalKeyframe:y}=this.options;this.speed>0?this.startTime=Math.min(this.startTime,e):this.speed<0&&(this.startTime=Math.min(e-a/this.speed,this.startTime)),s?this.currentTime=e:this.updateTime(e);const x=this.currentTime-f*(this.playbackSpeed>=0?1:-1),T=this.playbackSpeed>=0?x<0:x>a;this.currentTime=Math.max(x,0),this.state==="finished"&&this.holdTime===null&&(this.currentTime=a);let C=this.currentTime,M=i;if(u){const S=Math.min(this.currentTime,a)/o;let A=Math.floor(S),k=S%1;!k&&S>=1&&(k=1),k===1&&A--,A=Math.min(A,u+1),!!(A%2)&&(h==="reverse"?(k=1-k,p&&(k-=p/o)):h==="mirror"&&(M=r)),C=rt(0,1,k)*o}let b;T?(this.delayState.value=l[0],b=this.delayState):b=M.next(C),n&&!T&&(b.value=n(b.value));let{done:F}=b;!T&&d!==null&&(F=this.playbackSpeed>=0?this.currentTime>=a:this.currentTime<=0);const V=this.holdTime===null&&(this.state==="finished"||this.state==="running"&&F);return V&&v!==Ae&&(b.value=pe(l,this.options,y,this.speed)),g&&g(b.value),V&&this.finish(),b}then(e,s){return this.finished.then(e,s)}get duration(){return K(this.calculatedDuration)}get iterationDuration(){const{delay:e=0}=this.options||{};return this.duration+K(e)}get time(){return K(this.currentTime)}set time(e){e=G(e),this.currentTime=e,this.startTime===null||this.holdTime!==null||this.playbackSpeed===0?this.holdTime=e:this.driver&&(this.startTime=this.driver.now()-e/this.playbackSpeed),this.driver?this.driver.start(!1):(this.startTime=0,this.state="paused",this.holdTime=e,this.tick(e))}getGeneratorVelocity(){const e=this.currentTime;if(e<=0)return this.options.velocity||0;if(this.generator.velocity)return this.generator.velocity(e);const s=this.generator.next(e).value;return Ei(i=>this.generator.next(i).value,e,s)}get speed(){return this.playbackSpeed}set speed(e){const s=this.playbackSpeed!==e;s&&this.driver&&this.updateTime(O.now()),this.playbackSpeed=e,s&&this.driver&&(this.time=K(this.currentTime))}play(){var a,n;if(this.isStopped)return;const{driver:e=ln,startTime:s}=this.options;this.driver||(this.driver=e(r=>this.tick(r))),(n=(a=this.options).onPlay)==null||n.call(a);const i=this.driver.now();this.state==="finished"?(this.updateFinished(),this.startTime=i):this.holdTime!==null?this.startTime=i-this.holdTime:this.startTime||(this.startTime=s??i),this.state==="finished"&&this.speed<0&&(this.startTime+=this.calculatedDuration),this.holdTime=null,this.state="running",this.driver.start()}pause(){this.state="paused",this.updateTime(O.now()),this.holdTime=this.currentTime}complete(){this.state!=="running"&&this.play(),this.state="finished",this.holdTime=null}finish(){var e,s;this.notifyFinished(),this.teardown(),this.state="finished",(s=(e=this.options).onComplete)==null||s.call(e)}cancel(){var e,s;this.holdTime=null,this.startTime=0,this.tick(0),this.teardown(),(s=(e=this.options).onCancel)==null||s.call(e)}teardown(){this.state="idle",this.stopDriver(),this.startTime=this.holdTime=null}stopDriver(){this.driver&&(this.driver.stop(),this.driver=void 0)}sample(e){return this.startTime=0,this.tick(e,!0)}attachTimeline(e){var s;return this.options.allowFlatten&&(this.options.type="keyframes",this.options.ease="linear",this.initAnimation()),(s=this.driver)==null||s.stop(),e.observe(this)}}function Mn(t){for(let e=1;e<t.length;e++)t[e]??(t[e]=t[e-1])}const ct=t=>t*180/Math.PI,Ce=t=>{const e=ct(Math.atan2(t[1],t[0]));return Fe(e)},Sn={x:4,y:5,translateX:4,translateY:5,scaleX:0,scaleY:3,scale:t=>(Math.abs(t[0])+Math.abs(t[3]))/2,rotate:Ce,rotateZ:Ce,skewX:t=>ct(Math.atan(t[1])),skewY:t=>ct(Math.atan(t[2])),skew:t=>(Math.abs(t[1])+Math.abs(t[2]))/2},Fe=t=>(t=t%360,t<0&&(t+=360),t),Ls=Ce,$s=t=>Math.sqrt(t[0]*t[0]+t[1]*t[1]),Ds=t=>Math.sqrt(t[4]*t[4]+t[5]*t[5]),Tn={x:12,y:13,z:14,translateX:12,translateY:13,translateZ:14,scaleX:$s,scaleY:Ds,scale:t=>($s(t)+Ds(t))/2,rotateX:t=>Fe(ct(Math.atan2(t[6],t[5]))),rotateY:t=>Fe(ct(Math.atan2(-t[2],t[0]))),rotateZ:Ls,rotate:Ls,skewX:t=>ct(Math.atan(t[4])),skewY:t=>ct(Math.atan(t[1])),skew:t=>(Math.abs(t[1])+Math.abs(t[4]))/2};function Ve(t){return t.includes("scale")?1:0}function Ee(t,e){if(!t||t==="none")return Ve(e);const s=t.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);let i,a;if(s)i=Tn,a=s;else{const o=t.match(/^matrix\(([-\d.e\s,]+)\)$/u);i=Sn,a=o}if(!a)return Ve(e);const n=i[e],r=a[1].split(",").map(Cn);return typeof n=="function"?n(r):r[n]}const An=(t,e)=>{const{transform:s="none"}=getComputedStyle(t);return Ee(s,e)};function Cn(t){return parseFloat(t.trim())}const Tt=["transformPerspective","x","y","z","translateX","translateY","translateZ","scale","scaleX","scaleY","rotate","rotateX","rotateY","rotateZ","skew","skewX","skewY"],At=new Set([...Tt,"pathRotation"]),Ps=t=>t===Mt||t===m,Fn=new Set(["x","y","z"]),Vn=Tt.filter(t=>!Fn.has(t));function En(t){const e=[];return Vn.forEach(s=>{const i=t.getValue(s);i!==void 0&&(e.push([s,i.get()]),i.set(s.startsWith("scale")?1:0))}),e}const at={width:({x:t},{paddingLeft:e="0",paddingRight:s="0",boxSizing:i})=>{const a=t.max-t.min;return i==="border-box"?a:a-parseFloat(e)-parseFloat(s)},height:({y:t},{paddingTop:e="0",paddingBottom:s="0",boxSizing:i})=>{const a=t.max-t.min;return i==="border-box"?a:a-parseFloat(e)-parseFloat(s)},top:(t,{top:e})=>parseFloat(e),left:(t,{left:e})=>parseFloat(e),bottom:({y:t},{top:e})=>parseFloat(e)+(t.max-t.min),right:({x:t},{left:e})=>parseFloat(e)+(t.max-t.min),x:(t,{transform:e})=>Ee(e,"x"),y:(t,{transform:e})=>Ee(e,"y")};at.translateX=at.x;at.translateY=at.y;const ft=new Set;let Le=!1,$e=!1,De=!1;function Pi(){if($e){const t=Array.from(ft).filter(i=>i.needsMeasurement),e=new Set(t.map(i=>i.element)),s=new Map;e.forEach(i=>{const a=En(i);a.length&&(s.set(i,a),i.render())}),t.forEach(i=>i.measureInitialState()),e.forEach(i=>{i.render();const a=s.get(i);a&&a.forEach(([n,r])=>{var o;(o=i.getValue(n))==null||o.set(r)})}),t.forEach(i=>i.measureEndState()),t.forEach(i=>{i.suspendedScrollY!==void 0&&window.scrollTo(0,i.suspendedScrollY)})}$e=!1,Le=!1,ft.forEach(t=>t.complete(De)),ft.clear()}function Ri(){ft.forEach(t=>{t.readKeyframes(),t.needsMeasurement&&($e=!0)})}function Ln(){De=!0,Ri(),Pi(),De=!1}class rs{constructor(e,s,i,a,n,r=!1){this.state="pending",this.isAsync=!1,this.needsMeasurement=!1,this.unresolvedKeyframes=[...e],this.onComplete=s,this.name=i,this.motionValue=a,this.element=n,this.isAsync=r}scheduleResolve(){this.state="scheduled",this.isAsync?(ft.add(this),Le||(Le=!0,Y.read(Ri),Y.resolveKeyframes(Pi))):(this.readKeyframes(),this.complete())}readKeyframes(){const{unresolvedKeyframes:e,name:s,element:i,motionValue:a}=this;if(e[0]===null){const n=a==null?void 0:a.get(),r=e[e.length-1];if(n!==void 0)e[0]=n;else if(i&&s){const o=i.readValue(s,r);o!=null&&(e[0]=o)}e[0]===void 0&&(e[0]=r),a&&n===void 0&&a.set(e[0])}Mn(e)}setFinalKeyframe(){}measureInitialState(){}renderEndStyles(){}measureEndState(){}complete(e=!1){this.state="complete",this.onComplete(this.unresolvedKeyframes,this.finalKeyframe,e),ft.delete(this)}cancel(){this.state==="scheduled"&&(ft.delete(this),this.state="pending")}resume(){this.state==="pending"&&this.scheduleResolve()}}const $n=t=>t.startsWith("--");function Ii(t,e,s){$n(e)?t.style.setProperty(e,s):t.style[e]=s}const Dn={};function Bi(t,e){const s=ri(t);return()=>Dn[e]??s()}const Pn=Bi(()=>window.ScrollTimeline!==void 0,"scrollTimeline"),Oi=Bi(()=>{try{document.createElement("div").animate({opacity:0},{easing:"linear(0, 1)"})}catch{return!1}return!0},"linearEasing"),Et=([t,e,s,i])=>`cubic-bezier(${t}, ${e}, ${s}, ${i})`,Rs={linear:"linear",ease:"ease",easeIn:"ease-in",easeOut:"ease-out",easeInOut:"ease-in-out",circIn:Et([0,.65,.55,1]),circOut:Et([.55,0,1,.45]),backIn:Et([.31,.01,.66,-.59]),backOut:Et([.33,1.53,.69,.99])};function _i(t,e){if(t)return typeof t=="function"?Oi()?Fi(t,e):"ease-out":vi(t)?Et(t):Array.isArray(t)?t.map(s=>_i(s,e)||Rs.easeOut):Rs[t]}function Rn(t,e,s,{delay:i=0,duration:a=300,repeat:n=0,repeatType:r="loop",ease:o="easeOut",times:d}={},f=void 0){const l={[e]:s};d&&(l.offset=d);const u=_i(o,a);Array.isArray(u)&&(l.easing=u);const h={delay:i,duration:a,easing:Array.isArray(u)?"linear":u,fill:"both",iterations:n+1,direction:r==="reverse"?"alternate":"normal"};return f&&(h.pseudoElement=f),t.animate(l,h)}function os(t){return typeof t=="function"&&"applyToOptions"in t}function In({type:t,...e}){return os(t)&&Oi()?t.applyToOptions(e):(e.duration??(e.duration=300),e.ease??(e.ease="easeOut"),e)}class Ni extends ns{constructor(e){if(super(),this.finishedTime=null,this.isStopped=!1,this.manualStartTime=null,!e)return;const{element:s,name:i,keyframes:a,pseudoElement:n,allowFlatten:r=!1,finalKeyframe:o,onComplete:d}=e;this.isPseudoElement=!!n,this.allowFlatten=r,this.options=e,he(typeof e.type!="string");const f=In(e);this.animation=Rn(s,i,a,f,n),f.autoplay===!1&&this.animation.pause(),this.animation.onfinish=()=>{if(this.finishedTime=this.time,!n){const l=pe(a,this.options,o,this.speed);this.updateMotionValue&&this.updateMotionValue(l),Ii(s,i,l),this.animation.cancel()}d==null||d(),this.notifyFinished()}}play(){this.isStopped||(this.manualStartTime=null,this.animation.play(),this.state==="finished"&&this.updateFinished())}pause(){this.animation.pause()}complete(){var e,s;(s=(e=this.animation).finish)==null||s.call(e)}cancel(){try{this.animation.cancel()}catch{}}stop(){if(this.isStopped)return;this.isStopped=!0;const{state:e}=this;e==="idle"||e==="finished"||(this.updateMotionValue?this.updateMotionValue():this.commitStyles(),this.isPseudoElement||this.cancel())}commitStyles(){var s,i,a;const e=(s=this.options)==null?void 0:s.element;!this.isPseudoElement&&(e!=null&&e.isConnected)&&((a=(i=this.animation).commitStyles)==null||a.call(i))}get duration(){var s,i;const e=((i=(s=this.animation.effect)==null?void 0:s.getComputedTiming)==null?void 0:i.call(s).duration)||0;return K(Number(e))}get iterationDuration(){const{delay:e=0}=this.options||{};return this.duration+K(e)}get time(){return K(Number(this.animation.currentTime)||0)}set time(e){const s=this.finishedTime!==null;this.manualStartTime=null,this.finishedTime=null,this.animation.currentTime=G(e),s&&this.animation.pause()}get speed(){return this.animation.playbackRate}set speed(e){e<0&&(this.finishedTime=null),this.animation.playbackRate=e}get state(){return this.finishedTime!==null?"finished":this.animation.playState}get startTime(){return this.manualStartTime??Number(this.animation.startTime)}set startTime(e){this.manualStartTime=this.animation.startTime=e}attachTimeline({timeline:e,rangeStart:s,rangeEnd:i,observe:a}){var n;return this.allowFlatten&&((n=this.animation.effect)==null||n.updateTiming({easing:"linear"})),this.animation.onfinish=null,e&&Pn()?(this.animation.timeline=e,s&&(this.animation.rangeStart=s),i&&(this.animation.rangeEnd=i),wt):a(this)}}const Hi={anticipate:hi,backInOut:ui,circInOut:pi};function Bn(t){return t in Hi}function On(t){typeof t.ease=="string"&&Bn(t.ease)&&(t.ease=Hi[t.ease])}const ke=10;class _n extends Ni{constructor(e){On(e),Di(e),super(e),e.startTime!==void 0&&e.autoplay!==!1&&(this.startTime=e.startTime),this.options=e}updateMotionValue(e){const{motionValue:s,onUpdate:i,onComplete:a,element:n,...r}=this.options;if(!s)return;if(e!==void 0){s.set(e);return}const o=new ae({...r,autoplay:!1}),d=Math.max(ke,O.now()-this.startTime),f=rt(0,ke,d-ke),l=o.sample(d).value,{name:u}=this.options;n&&u&&Ii(n,u,l),s.setWithVelocity(o.sample(Math.max(0,d-f)).value,l,f),o.stop()}}const Is=(t,e)=>e==="zIndex"?!1:!!(typeof t=="number"||Array.isArray(t)||typeof t=="string"&&(W.test(t)||t==="0")&&!t.startsWith("url("));function Nn(t){const e=t[0];if(t.length===1)return!0;for(let s=0;s<t.length;s++)if(t[s]!==e)return!0}function Hn(t,e,s,i){const a=t[0];if(a===null)return!1;if(e==="display"||e==="visibility")return!0;const n=t[t.length-1],r=Is(a,e),o=Is(n,e);return!r||!o?!1:Nn(t)||(s==="spring"||os(s))&&i}function Pe(t){t.duration=0,t.type="keyframes"}const Gi=new Set(["opacity","clipPath","filter","transform","backgroundColor"]),Gn=/^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;function qn(t){for(let e=0;e<t.length;e++)if(typeof t[e]=="string"&&Gn.test(t[e]))return!0;return!1}const Kn=new Set(["color","backgroundColor","outlineColor","fill","stroke","borderColor","borderTopColor","borderRightColor","borderBottomColor","borderLeftColor"]),Wn=ri(()=>Object.hasOwnProperty.call(Element.prototype,"animate"));function zn(t){var u;const{motionValue:e,name:s,repeatDelay:i,repeatType:a,damping:n,type:r,keyframes:o}=t,d=(u=e==null?void 0:e.owner)==null?void 0:u.current;if(!(d instanceof HTMLElement)&&!(d instanceof SVGElement))return!1;const{onUpdate:f,transformTemplate:l}=e.owner.getProps();return Wn()&&s&&(Gi.has(s)||Kn.has(s)&&qn(o))&&(s!=="transform"||!l)&&!f&&!i&&a!=="mirror"&&n!==0&&r!=="inertia"}const Zn=40;class Un extends ns{constructor({autoplay:e=!0,delay:s=0,type:i="keyframes",repeat:a=0,repeatDelay:n=0,repeatType:r="loop",keyframes:o,name:d,motionValue:f,element:l,...u}){var v;super(),this.stop=()=>{var g,y;this._animation&&(this._animation.stop(),(g=this.stopTimeline)==null||g.call(this)),(y=this.keyframeResolver)==null||y.cancel()},this.createdAt=O.now();const h={autoplay:e,delay:s,type:i,repeat:a,repeatDelay:n,repeatType:r,name:d,motionValue:f,element:l,...u},p=(l==null?void 0:l.KeyframeResolver)||rs;this.keyframeResolver=new p(o,(g,y,x)=>this.onKeyframesResolved(g,y,h,!x),d,f,l),(v=this.keyframeResolver)==null||v.scheduleResolve()}onKeyframesResolved(e,s,i,a){var x,T;this.keyframeResolver=void 0;const{name:n,type:r,velocity:o,delay:d,isHandoff:f,onUpdate:l}=i;this.resolvedAt=O.now();let u=!0;Hn(e,n,r,o)||(u=!1,(ot.instantAnimations||!d)&&(l==null||l(pe(e,i,s))),e[0]=e[e.length-1],Pe(i),i.repeat=0);const p={startTime:a?this.resolvedAt?this.resolvedAt-this.createdAt>Zn?this.resolvedAt:this.createdAt:this.createdAt:void 0,finalKeyframe:s,...i,keyframes:e},v=u&&!f&&zn(p),g=(T=(x=p.motionValue)==null?void 0:x.owner)==null?void 0:T.current;let y;if(v)try{y=new _n({...p,element:g})}catch{y=new ae(p)}else y=new ae(p);y.finished.then(()=>{this.notifyFinished()}).catch(wt),this.pendingTimeline&&(this.stopTimeline=y.attachTimeline(this.pendingTimeline),this.pendingTimeline=void 0),this._animation=y}get finished(){return this._animation?this.animation.finished:this._finished}then(e,s){return this.finished.finally(e).then(()=>{})}get animation(){var e;return this._animation||((e=this.keyframeResolver)==null||e.resume(),Ln()),this._animation}get duration(){return this.animation.duration}get iterationDuration(){return this.animation.iterationDuration}get time(){return this.animation.time}set time(e){this.animation.time=e}get speed(){return this.animation.speed}get state(){return this.animation.state}set speed(e){this.animation.speed=e}get startTime(){return this.animation.startTime}attachTimeline(e){return this._animation?this.stopTimeline=this.animation.attachTimeline(e):this.pendingTimeline=e,()=>this.stop()}play(){this.animation.play()}pause(){this.animation.pause()}complete(){this.animation.complete()}cancel(){var e;this._animation&&this.animation.cancel(),(e=this.keyframeResolver)==null||e.cancel()}}class jn{constructor(e){this.stop=()=>this.runAll("stop"),this.animations=e.filter(Boolean)}get finished(){return Promise.all(this.animations.map(e=>e.finished))}getAll(e){return this.animations[0][e]}setAll(e,s){for(let i=0;i<this.animations.length;i++)this.animations[i][e]=s}attachTimeline(e){const s=this.animations.map(i=>i.attachTimeline(e));return()=>{s.forEach((i,a)=>{i&&i(),this.animations[a].stop()})}}get time(){return this.getAll("time")}set time(e){this.setAll("time",e)}get speed(){return this.getAll("speed")}set speed(e){this.setAll("speed",e)}get state(){return this.getAll("state")}get startTime(){return this.getAll("startTime")}get duration(){return Bs(this.animations,"duration")}get iterationDuration(){return Bs(this.animations,"iterationDuration")}runAll(e){this.animations.forEach(s=>s[e]())}play(){this.runAll("play")}pause(){this.runAll("pause")}cancel(){this.runAll("cancel")}complete(){this.runAll("complete")}}function Bs(t,e){let s=0;for(let i=0;i<t.length;i++){const a=t[i][e];a!==null&&a>s&&(s=a)}return s}class Xn extends jn{then(e,s){return this.finished.finally(e).then(()=>{})}}const Os=30,Yn=t=>!isNaN(parseFloat(t));class Qn{constructor(e,s={}){this.canTrackVelocity=null,this.events={},this.updateAndNotify=i=>{var n;const a=O.now();if(this.updatedAt!==a&&this.setPrevFrameValue(),this.prev=this.current,this.setCurrent(i),this.current!==this.prev&&((n=this.events.change)==null||n.notify(this.current),this.dependents))for(const r of this.dependents)r.dirty()},this.hasAnimated=!1,this.setCurrent(e),this.owner=s.owner}setCurrent(e){this.current=e,this.updatedAt=O.now(),this.canTrackVelocity===null&&e!==void 0&&(this.canTrackVelocity=Yn(this.current))}setPrevFrameValue(e=this.current){this.prevFrameValue=e,this.prevUpdatedAt=this.updatedAt}onChange(e){return this.on("change",e)}on(e,s){this.events[e]||(this.events[e]=new oi);const i=this.events[e].add(s);return e==="change"?()=>{i(),Y.read(()=>{this.events.change.getSize()||this.stop()})}:i}clearListeners(){for(const e in this.events)this.events[e].clear()}attach(e,s){this.passiveEffect=e,this.stopPassiveEffect=s}set(e){this.passiveEffect?this.passiveEffect(e,this.updateAndNotify):this.updateAndNotify(e)}setWithVelocity(e,s,i){this.set(s),this.prev=void 0,this.prevFrameValue=e,this.prevUpdatedAt=this.updatedAt-i}jump(e,s=!0){this.updateAndNotify(e),this.prev=e,this.prevUpdatedAt=this.prevFrameValue=void 0,s&&this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}dirty(){var e;(e=this.events.change)==null||e.notify(this.current)}addDependent(e){this.dependents||(this.dependents=new Set),this.dependents.add(e)}removeDependent(e){this.dependents&&this.dependents.delete(e)}get(){return this.current}getPrevious(){return this.prev}getVelocity(){const e=O.now();if(!this.canTrackVelocity||this.prevFrameValue===void 0||e-this.updatedAt>Os)return 0;const s=Math.min(this.updatedAt-this.prevUpdatedAt,Os);return li(parseFloat(this.current)-parseFloat(this.prevFrameValue),s)}start(e){return this.stop(),new Promise(s=>{this.hasAnimated=!0,this.animation=e(s),this.events.animationStart&&this.events.animationStart.notify()}).then(()=>{this.events.animationComplete&&this.events.animationComplete.notify(),this.clearAnimation()})}stop(){this.animation&&(this.animation.stop(),this.events.animationCancel&&this.events.animationCancel.notify()),this.clearAnimation()}isAnimating(){return!!this.animation}clearAnimation(){delete this.animation}destroy(){var e,s;(e=this.dependents)==null||e.clear(),(s=this.events.destroy)==null||s.notify(),this.clearListeners(),this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}}function bt(t,e){return new Qn(t,e)}function qi(t,e){if(t!=null&&t.inherit&&e){const{inherit:s,...i}=t;return{...e,...i}}return t}function Ki(t,e){const s=(t==null?void 0:t[e])??(t==null?void 0:t.default)??t;return s!==t?qi(s,t):s}const Jn={type:"spring",stiffness:500,damping:25,restSpeed:10},tr=t=>({type:"spring",stiffness:550,damping:t===0?2*Math.sqrt(550):30,restSpeed:10}),er={type:"keyframes",duration:.8},sr={type:"keyframes",ease:[.25,.1,.35,1],duration:.3},ir=(t,{keyframes:e})=>e.length>2?er:At.has(t)?t.startsWith("scale")?tr(e[1]):Jn:sr,ar=new Set(["when","delay","delayChildren","staggerChildren","staggerDirection","repeat","repeatType","repeatDelay","from","elapsed"]);function nr(t){for(const e in t)if(!ar.has(e))return!0;return!1}const Wi=(t,e,s,i={},a,n)=>r=>{const o=Ki(i,t)||{},d=o.delay||i.delay||0;let{elapsed:f=0}=i;f=f-G(d);const l={keyframes:Array.isArray(s)?s:[null,s],ease:"easeOut",velocity:e.getVelocity(),...o,delay:-f,onUpdate:h=>{e.set(h),o.onUpdate&&o.onUpdate(h)},onComplete:()=>{r(),o.onComplete&&o.onComplete()},name:t,motionValue:e,element:n?void 0:a};nr(o)||Object.assign(l,ir(t,l)),l.duration&&(l.duration=G(l.duration)),l.repeatDelay&&(l.repeatDelay=G(l.repeatDelay)),l.from!==void 0&&(l.keyframes[0]=l.from);let u=!1;if((l.type===!1||l.duration===0&&!l.repeatDelay)&&(Pe(l),l.delay===0&&(u=!0)),(ot.instantAnimations||ot.skipAnimations||a!=null&&a.shouldSkipAnimations||o.skipAnimations)&&(u=!0,Pe(l),l.delay=0),l.allowFlatten=!o.type&&!o.ease,u&&!n&&e.get()!==void 0){const h=pe(l.keyframes,o);if(h!==void 0){Y.update(()=>{l.onUpdate(h),l.onComplete()});return}}return o.isSync?new ae(l):new Un(l)},rr=/^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;function or(t){const e=rr.exec(t);if(!e)return[,];const[,s,i,a]=e;return[`--${s??i}`,a]}function zi(t,e,s=1){const[i,a]=or(t);if(!i)return;const n=window.getComputedStyle(e).getPropertyValue(i);if(n){const r=n.trim();return ai(r)?parseFloat(r):r}return ts(a)?zi(a,e,s+1):a}function _s(t){const e=[{},{}];return t==null||t.values.forEach((s,i)=>{e[0][i]=s.get(),e[1][i]=s.getVelocity()}),e}function Zi(t,e,s,i){if(typeof e=="function"){const[a,n]=_s(i);e=e(s!==void 0?s:t.custom,a,n)}if(typeof e=="string"&&(e=t.variants&&t.variants[e]),typeof e=="function"){const[a,n]=_s(i);e=e(s!==void 0?s:t.custom,a,n)}return e}function lr(t,e,s){const i=t.getProps();return Zi(i,e,i.custom,t)}const Ui=new Set(["width","height","top","left","right","bottom",...Tt]),cr=t=>Array.isArray(t);function dr(t,e,s){t.hasValue(e)?t.getValue(e).set(s):t.addValue(e,bt(s))}function fr(t){return cr(t)?t[t.length-1]||0:t}function ur(t,e){const s=lr(t,e);let{transitionEnd:i={},transition:a={},...n}=s||{};n={...n,...i};for(const r in n){const o=fr(n[r]);dr(t,r,o)}}const D=t=>!!(t&&t.getVelocity);function hr(t){return!!(D(t)&&t.add)}function pr(t,e){const s=t.getValue("willChange");if(hr(s))return s.add(e);if(!s&&ot.WillChange){const i=new ot.WillChange("auto");t.addValue("willChange",i),i.add(e)}}function ls(t){return t.replace(/([A-Z])/g,e=>`-${e.toLowerCase()}`)}const mr="framerAppearId",gr="data-"+ls(mr);function yr(t){return t.props[gr]}function vr({protectedKeys:t,needsAnimating:e},s){const i=t.hasOwnProperty(s)&&e[s]!==!0;return e[s]=!1,i}function xr(t,e,{delay:s=0,transitionOverride:i,type:a}={}){let{transition:n,transitionEnd:r,...o}=e;const d=t.getDefaultTransition();n=n?qi(n,d):d;const f=n==null?void 0:n.reduceMotion,l=n==null?void 0:n.skipAnimations;i&&(n=i);const u=[],h=a&&t.animationState&&t.animationState.getState()[a],p=n==null?void 0:n.path;p&&p.animateVisualElement(t,o,n,s,u);for(const v in o){const g=t.getValue(v,t.latestValues[v]??null),y=o[v];if(y===void 0||h&&vr(h,v))continue;const x={delay:s,...Ki(n||{},v)};l&&(x.skipAnimations=!0);const T=g.get();if(T!==void 0&&!g.isAnimating()&&!Array.isArray(y)&&y===T&&!x.velocity){Y.update(()=>g.set(y));continue}let C=!1;if(window.MotionHandoffAnimation){const F=yr(t);if(F){const V=window.MotionHandoffAnimation(F,v,Y);V!==null&&(x.startTime=V,C=!0)}}pr(t,v);const M=f??t.shouldReduceMotion;g.start(Wi(v,g,y,M&&Ui.has(v)?{type:!1}:x,t,C));const b=g.animation;b&&u.push(b)}if(r){const v=()=>Y.update(()=>{r&&ur(t,r)});u.length?Promise.all(u).then(v):v()}return u}const kr={test:t=>t==="auto",parse:t=>t},ji=t=>e=>e.test(t),Xi=[Mt,m,vt,et,Ga,Ha,kr],Ns=t=>Xi.find(ji(t));function br(t){return typeof t=="number"?t===0:t!==null?t==="none"||t==="0"||ni(t):!0}const wr=new Set(["brightness","contrast","saturate","opacity"]);function Mr(t){const[e,s]=t.slice(0,-1).split("(");if(e==="drop-shadow")return t;const[i]=s.match(es)||[];if(!i)return t;const a=s.replace(i,"");let n=wr.has(e)?1:0;return i!==s&&(n*=100),e+"("+n+a+")"}const Sr=/\b([a-z-]*)\(.*?\)/gu,Re={...W,getAnimatableNone:t=>{const e=t.match(Sr);return e?e.map(Mr).join(" "):t}},Ie={...W,getAnimatableNone:t=>{const e=W.parse(t);return W.createTransformer(t)(e.map(i=>typeof i=="number"?0:typeof i=="object"?{...i,alpha:1}:i))}},Hs={...Mt,transform:Math.round},Tr={rotate:et,pathRotation:et,rotateX:et,rotateY:et,rotateZ:et,scale:Zt,scaleX:Zt,scaleY:Zt,scaleZ:Zt,skew:et,skewX:et,skewY:et,distance:m,translateX:m,translateY:m,translateZ:m,x:m,y:m,z:m,perspective:m,transformPerspective:m,opacity:Ot,originX:As,originY:As,originZ:m},ne={borderWidth:m,borderTopWidth:m,borderRightWidth:m,borderBottomWidth:m,borderLeftWidth:m,borderRadius:m,borderTopLeftRadius:m,borderTopRightRadius:m,borderBottomRightRadius:m,borderBottomLeftRadius:m,width:m,maxWidth:m,height:m,maxHeight:m,top:m,right:m,bottom:m,left:m,inset:m,insetBlock:m,insetBlockStart:m,insetBlockEnd:m,insetInline:m,insetInlineStart:m,insetInlineEnd:m,padding:m,paddingTop:m,paddingRight:m,paddingBottom:m,paddingLeft:m,paddingBlock:m,paddingBlockStart:m,paddingBlockEnd:m,paddingInline:m,paddingInlineStart:m,paddingInlineEnd:m,margin:m,marginTop:m,marginRight:m,marginBottom:m,marginLeft:m,marginBlock:m,marginBlockStart:m,marginBlockEnd:m,marginInline:m,marginInlineStart:m,marginInlineEnd:m,fontSize:m,backgroundPositionX:m,backgroundPositionY:m,...Tr,zIndex:Hs,fillOpacity:Ot,strokeOpacity:Ot,numOctaves:Hs},Ar={...ne,color:$,backgroundColor:$,outlineColor:$,fill:$,stroke:$,borderColor:$,borderTopColor:$,borderRightColor:$,borderBottomColor:$,borderLeftColor:$,filter:Re,WebkitFilter:Re,mask:Ie,WebkitMask:Ie},Yi=t=>Ar[t],Cr=new Set([Re,Ie]);function Qi(t,e){let s=Yi(t);return Cr.has(s)||(s=W),s.getAnimatableNone?s.getAnimatableNone(e):void 0}const Fr=new Set(["auto","none","0"]);function Vr(t,e,s){let i=0,a;for(;i<t.length&&!a;){const n=t[i];typeof n=="string"&&!Fr.has(n)&&kt(n).values.length&&(a=t[i]),i++}if(a&&s)for(const n of e)t[n]=Qi(s,a)}class Er extends rs{constructor(e,s,i,a,n){super(e,s,i,a,n,!0)}readKeyframes(){const{unresolvedKeyframes:e,element:s,name:i}=this;if(!s||!s.current)return;super.readKeyframes();for(let l=0;l<e.length;l++){let u=e[l];if(typeof u=="string"&&(u=u.trim(),ts(u))){const h=zi(u,s.current);h!==void 0&&(e[l]=h),l===e.length-1&&(this.finalKeyframe=u)}}if(this.resolveNoneKeyframes(),!Ui.has(i)||e.length!==2)return;const[a,n]=e,r=Ns(a),o=Ns(n),d=Ts(a),f=Ts(n);if(d!==f&&at[i]){this.needsMeasurement=!0;return}if(r!==o)if(Ps(r)&&Ps(o))for(let l=0;l<e.length;l++){const u=e[l];typeof u=="string"&&(e[l]=parseFloat(u))}else at[i]&&(this.needsMeasurement=!0)}resolveNoneKeyframes(){const{unresolvedKeyframes:e,name:s}=this,i=[];for(let a=0;a<e.length;a++)(e[a]===null||br(e[a]))&&i.push(a);i.length&&Vr(e,i,s)}measureInitialState(){const{element:e,unresolvedKeyframes:s,name:i}=this;if(!e||!e.current)return;i==="height"&&(this.suspendedScrollY=window.pageYOffset),this.measuredOrigin=at[i](e.measureViewportBox(),window.getComputedStyle(e.current)),s[0]=this.measuredOrigin;const a=s[s.length-1];a!==void 0&&e.getValue(i,a).jump(a,!1)}measureEndState(){var o;const{element:e,name:s,unresolvedKeyframes:i}=this;if(!e||!e.current)return;const a=e.getValue(s);a&&a.jump(this.measuredOrigin,!1);const n=i.length-1,r=i[n];i[n]=at[s](e.measureViewportBox(),window.getComputedStyle(e.current)),r!==null&&this.finalKeyframe===void 0&&(this.finalKeyframe=r),(o=this.removedTransforms)!=null&&o.length&&this.removedTransforms.forEach(([d,f])=>{e.getValue(d).set(f)}),this.resolveNoneKeyframes()}}const Lr=["borderTopLeftRadius","borderTopRightRadius","borderBottomRightRadius","borderBottomLeftRadius"];function $r(t,e,s){if(t==null)return[];if(t instanceof EventTarget)return[t];if(typeof t=="string"){let i=document;e&&(i=e.current);const a=(s==null?void 0:s[t])??i.querySelectorAll(t);return a?Array.from(a):[]}return Array.from(t).filter(i=>i!=null)}const Be=(t,e)=>e&&typeof t=="number"?e.transform(t):t,{schedule:Dr}=xi(queueMicrotask,!1);function Ji(t){return wa(t)&&"ownerSVGElement"in t}function Pr(t){return Ji(t)&&t.tagName==="svg"}const Rr=[...Xi,$,W],Ir=t=>Rr.find(ji(t)),Gs=()=>({min:0,max:0}),cs=()=>({x:Gs(),y:Gs()}),Nt=new WeakMap;function Br(t){return t!==null&&typeof t=="object"&&typeof t.start=="function"}function Or(t){return typeof t=="string"||Array.isArray(t)}const _r=["animate","whileInView","whileFocus","whileHover","whileTap","whileDrag","exit"],Nr=["initial",..._r];function ta(t){return Br(t.animate)||Nr.some(e=>Or(t[e]))}function Hr(t){return!!(ta(t)||t.variants)}function Gr(t,e,s){for(const i in e){const a=e[i],n=s[i];if(D(a))t.addValue(i,a);else if(D(n))t.addValue(i,bt(a,{owner:t}));else if(n!==a)if(t.hasValue(i)){const r=t.getValue(i);r.liveStyle===!0?r.jump(a):r.hasAnimated||r.set(a)}else{const r=t.getStaticValue(i);t.addValue(i,bt(r!==void 0?r:a,{owner:t}))}}for(const i in s)e[i]===void 0&&t.removeValue(i);return e}const Oe={current:null},ea={current:!1},qr=typeof window<"u";function Kr(){if(ea.current=!0,!!qr)if(window.matchMedia){const t=window.matchMedia("(prefers-reduced-motion)"),e=()=>Oe.current=t.matches;t.addEventListener("change",e),e()}else Oe.current=!1}const qs=["AnimationStart","AnimationComplete","Update","BeforeLayoutMeasure","LayoutMeasure","LayoutAnimationStart","LayoutAnimationComplete"];let Ks={};class sa{scrapeMotionValuesFromProps(e,s,i){return{}}constructor({parent:e,props:s,presenceContext:i,reducedMotionConfig:a,skipAnimations:n,blockInitialAnimation:r,visualState:o},d={}){this.current=null,this.children=new Set,this.isVariantNode=!1,this.isControllingVariants=!1,this.shouldReduceMotion=null,this.shouldSkipAnimations=!1,this.values=new Map,this.KeyframeResolver=rs,this.features={},this.valueSubscriptions=new Map,this.prevMotionValues={},this.hasBeenMounted=!1,this.events={},this.propEventSubscriptions={},this.notifyUpdate=()=>this.notify("Update",this.latestValues),this.render=()=>{this.current&&(this.triggerBuild(),this.renderInstance(this.current,this.renderState,this.props.style,this.projection))},this.renderScheduledAt=0,this.scheduleRender=()=>{const p=O.now();this.renderScheduledAt<p&&(this.renderScheduledAt=p,Y.render(this.render,!1,!0))};const{latestValues:f,renderState:l}=o;this.latestValues=f,this.baseTarget={...f},this.initialValues=s.initial?{...f}:{},this.renderState=l,this.parent=e,this.props=s,this.presenceContext=i,this.depth=e?e.depth+1:0,this.reducedMotionConfig=a,this.skipAnimationsConfig=n,this.options=d,this.blockInitialAnimation=!!r,this.isControllingVariants=ta(s),this.isVariantNode=Hr(s),this.isVariantNode&&(this.variantChildren=new Set),this.manuallyAnimateOnMount=!!(e&&e.current);const{willChange:u,...h}=this.scrapeMotionValuesFromProps(s,{},this);for(const p in h){const v=h[p];f[p]!==void 0&&D(v)&&v.set(f[p])}}mount(e){var s,i;if(this.hasBeenMounted)for(const a in this.initialValues)(s=this.values.get(a))==null||s.jump(this.initialValues[a]),this.latestValues[a]=this.initialValues[a];this.current=e,Nt.set(e,this),this.projection&&!this.projection.instance&&this.projection.mount(e),this.parent&&this.isVariantNode&&!this.isControllingVariants&&(this.removeFromVariantTree=this.parent.addVariantChild(this)),this.values.forEach((a,n)=>this.bindToMotionValue(n,a)),this.reducedMotionConfig==="never"?this.shouldReduceMotion=!1:this.reducedMotionConfig==="always"?this.shouldReduceMotion=!0:(ea.current||Kr(),this.shouldReduceMotion=Oe.current),this.shouldSkipAnimations=this.skipAnimationsConfig??!1,(i=this.parent)==null||i.addChild(this),this.update(this.props,this.presenceContext),this.hasBeenMounted=!0}unmount(){var e;this.projection&&this.projection.unmount(),we(this.notifyUpdate),we(this.render),this.valueSubscriptions.forEach(s=>s()),this.valueSubscriptions.clear(),this.removeFromVariantTree&&this.removeFromVariantTree(),(e=this.parent)==null||e.removeChild(this);for(const s in this.events)this.events[s].clear();for(const s in this.features){const i=this.features[s];i&&(i.unmount(),i.isMounted=!1)}this.current=null}addChild(e){this.children.add(e),this.enteringChildren??(this.enteringChildren=new Set),this.enteringChildren.add(e)}removeChild(e){this.children.delete(e),this.enteringChildren&&this.enteringChildren.delete(e)}bindToMotionValue(e,s){if(this.valueSubscriptions.has(e)&&this.valueSubscriptions.get(e)(),s.accelerate&&Gi.has(e)&&this.current instanceof HTMLElement){const{factory:r,keyframes:o,times:d,ease:f,duration:l}=s.accelerate,u=new Ni({element:this.current,name:e,keyframes:o,times:d,ease:f,duration:G(l)}),h=r(u);this.valueSubscriptions.set(e,()=>{h(),u.cancel()});return}const i=At.has(e);i&&this.onBindTransform&&this.onBindTransform();const a=s.on("change",r=>{this.latestValues[e]=r,this.props.onUpdate&&Y.preRender(this.notifyUpdate),i&&this.projection&&(this.projection.isTransformDirty=!0),this.scheduleRender()});let n;typeof window<"u"&&window.MotionCheckAppearSync&&(n=window.MotionCheckAppearSync(this,e,s)),this.valueSubscriptions.set(e,()=>{a(),n&&n()})}sortNodePosition(e){return!this.current||!this.sortInstanceNodePosition||this.type!==e.type?0:this.sortInstanceNodePosition(this.current,e.current)}updateFeatures(){let e="animation";for(e in Ks){const s=Ks[e];if(!s)continue;const{isEnabled:i,Feature:a}=s;if(!this.features[e]&&a&&i(this.props)&&(this.features[e]=new a(this)),this.features[e]){const n=this.features[e];n.isMounted?n.update():(n.mount(),n.isMounted=!0)}}}triggerBuild(){this.build(this.renderState,this.latestValues,this.props)}measureViewportBox(){return this.current?this.measureInstanceViewportBox(this.current,this.props):cs()}getStaticValue(e){return this.latestValues[e]}setStaticValue(e,s){this.latestValues[e]=s}update(e,s){(e.transformTemplate||this.props.transformTemplate)&&this.scheduleRender(),this.prevProps=this.props,this.props=e,this.prevPresenceContext=this.presenceContext,this.presenceContext=s;for(let i=0;i<qs.length;i++){const a=qs[i];this.propEventSubscriptions[a]&&(this.propEventSubscriptions[a](),delete this.propEventSubscriptions[a]);const n="on"+a,r=e[n];r&&(this.propEventSubscriptions[a]=this.on(a,r))}this.prevMotionValues=Gr(this,this.scrapeMotionValuesFromProps(e,this.prevProps||{},this),this.prevMotionValues),this.handleChildMotionValue&&this.handleChildMotionValue()}getProps(){return this.props}getVariant(e){return this.props.variants?this.props.variants[e]:void 0}getDefaultTransition(){return this.props.transition}getTransformPagePoint(){return this.props.transformPagePoint}getClosestVariantNode(){return this.isVariantNode?this:this.parent?this.parent.getClosestVariantNode():void 0}addVariantChild(e){const s=this.getClosestVariantNode();if(s)return s.variantChildren&&s.variantChildren.add(e),()=>s.variantChildren.delete(e)}addValue(e,s){const i=this.values.get(e);s!==i&&(i&&this.removeValue(e),this.bindToMotionValue(e,s),this.values.set(e,s),this.latestValues[e]=s.get())}removeValue(e){this.values.delete(e);const s=this.valueSubscriptions.get(e);s&&(s(),this.valueSubscriptions.delete(e)),delete this.latestValues[e],this.removeValueFromRenderState(e,this.renderState)}hasValue(e){return this.values.has(e)}getValue(e,s){if(this.props.values&&this.props.values[e])return this.props.values[e];let i=this.values.get(e);return i===void 0&&s!==void 0&&(i=bt(s===null?void 0:s,{owner:this}),this.addValue(e,i)),i}readValue(e,s){let i=this.latestValues[e]!==void 0||!this.current?this.latestValues[e]:this.getBaseTargetFromProps(this.props,e)??this.readValueFromInstance(this.current,e,this.options);return i!=null&&(typeof i=="string"&&(ai(i)||ni(i))?i=parseFloat(i):!Ir(i)&&W.test(s)&&(i=Qi(e,s)),this.setBaseTarget(e,D(i)?i.get():i)),D(i)?i.get():i}setBaseTarget(e,s){this.baseTarget[e]=s}getBaseTarget(e){var n;const{initial:s}=this.props;let i;if(typeof s=="string"||typeof s=="object"){const r=Zi(this.props,s,(n=this.presenceContext)==null?void 0:n.custom);r&&(i=r[e])}if(s&&i!==void 0)return i;const a=this.getBaseTargetFromProps(this.props,e);return a!==void 0&&!D(a)?a:this.initialValues[e]!==void 0&&i===void 0?void 0:this.baseTarget[e]}on(e,s){return this.events[e]||(this.events[e]=new oi),this.events[e].add(s)}notify(e,...s){this.events[e]&&this.events[e].notify(...s)}scheduleRenderMicrotask(){Dr.render(this.render)}}class ia extends sa{constructor(){super(...arguments),this.KeyframeResolver=Er}sortInstanceNodePosition(e,s){return e.compareDocumentPosition(s)&2?1:-1}getBaseTargetFromProps(e,s){const i=e.style;return i?i[s]:void 0}removeValueFromRenderState(e,{vars:s,style:i}){delete s[e],delete i[e]}handleChildMotionValue(){this.childSubscription&&(this.childSubscription(),delete this.childSubscription);const{children:e}=this.props;D(e)&&(this.childSubscription=e.on("change",s=>{this.current&&(this.current.textContent=`${s}`)}))}}function Wr({top:t,left:e,right:s,bottom:i}){return{x:{min:e,max:s},y:{min:t,max:i}}}function zr(t,e){if(!e)return t;const s=e({x:t.left,y:t.top}),i=e({x:t.right,y:t.bottom});return{top:s.y,left:s.x,bottom:i.y,right:i.x}}function Zr(t,e){return Wr(zr(t.getBoundingClientRect(),e))}const Ur={x:"translateX",y:"translateY",z:"translateZ",transformPerspective:"perspective"},jr=Tt.length;function Xr(t,e,s){let i="",a=!0;for(let r=0;r<jr;r++){const o=Tt[r],d=t[o];if(d===void 0)continue;let f=!0;if(typeof d=="number")f=d===(o.startsWith("scale")?1:0);else{const l=parseFloat(d);f=o.startsWith("scale")?l===1:l===0}if(!f||s){const l=Be(d,ne[o]);if(!f){a=!1;const u=Ur[o]||o;i+=`${u}(${l}) `}s&&(e[o]=l)}}const n=t.pathRotation;return n&&(a=!1,i+=`rotate(${Be(n,ne.pathRotation)}) `),i=i.trim(),s?i=s(e,a?"":i):a&&(i="none"),i}function aa(t,e,s){const{style:i,vars:a,transformOrigin:n}=t;let r=!1,o=!1;for(const d in e){const f=e[d];if(At.has(d)){r=!0;continue}else if(bi(d)){a[d]=f;continue}else{const l=Be(f,ne[d]);d.startsWith("origin")?(o=!0,n[d]=l):i[d]=l}}if(e.transform||(r||s?i.transform=Xr(e,t.transform,s):i.transform&&(i.transform="none")),o){const{originX:d="50%",originY:f="50%",originZ:l=0}=n;i.transformOrigin=`${d} ${f} ${l}`}}function na(t,{style:e,vars:s},i,a){const n=t.style;let r;for(r in e)n[r]=e[r];a==null||a.applyProjectionStyles(n,i);for(r in s)n.setProperty(r,s[r])}function Ws(t,e){return e.max===e.min?0:t/(e.max-e.min)*100}const Vt={correct:(t,e)=>{if(!e.target)return t;if(typeof t=="string")if(m.test(t))t=parseFloat(t);else return t;const s=Ws(t,e.target.x),i=Ws(t,e.target.y);return`${s}% ${i}%`}},Yr={correct:(t,{treeScale:e,projectionDelta:s})=>{const i=t,a=W.parse(t);if(a.length>5)return i;const n=W.createTransformer(t),r=typeof a[0]!="number"?1:0,o=s.x.scale*e.x,d=s.y.scale*e.y;a[0+r]/=o,a[1+r]/=d;const f=St(o,d,.5);return typeof a[2+r]=="number"&&(a[2+r]/=f),typeof a[3+r]=="number"&&(a[3+r]/=f),n(a)}},Qr={borderRadius:{...Vt,applyTo:[...Lr]},borderTopLeftRadius:Vt,borderTopRightRadius:Vt,borderBottomLeftRadius:Vt,borderBottomRightRadius:Vt,boxShadow:Yr};function Jr(t,{layout:e,layoutId:s}){return At.has(t)||t.startsWith("origin")||(e||s!==void 0)&&(!!Qr[t]||t==="opacity")}function ra(t,e,s){var r;const i=t.style,a=e==null?void 0:e.style,n={};if(!i)return n;for(const o in i)(D(i[o])||a&&D(a[o])||Jr(o,t)||((r=s==null?void 0:s.getValue(o))==null?void 0:r.liveStyle)!==void 0)&&(n[o]=i[o]);return n}function to(t){return window.getComputedStyle(t)}class eo extends ia{constructor(){super(...arguments),this.type="html",this.renderInstance=na}mount(e){he(!!e.style),super.mount(e)}readValueFromInstance(e,s){var i;if(At.has(s))return(i=this.projection)!=null&&i.isProjecting?Ve(s):An(e,s);{const a=to(e),n=(bi(s)?a.getPropertyValue(s):a[s])||0;return typeof n=="string"?n.trim():n}}measureInstanceViewportBox(e,{transformPagePoint:s}){return Zr(e,s)}build(e,s,i){aa(e,s,i.transformTemplate)}scrapeMotionValuesFromProps(e,s,i){return ra(e,s,i)}}function so(t,e){return t in e}class io extends sa{constructor(){super(...arguments),this.type="object"}readValueFromInstance(e,s){if(so(s,e)){const i=e[s];if(typeof i=="string"||typeof i=="number")return i}}getBaseTargetFromProps(){}removeValueFromRenderState(e,s){delete s.output[e]}measureInstanceViewportBox(){return cs()}build(e,s){Object.assign(e.output,s)}renderInstance(e,{output:s}){Object.assign(e,s)}sortInstanceNodePosition(){return 0}}const ao={offset:"stroke-dashoffset",array:"stroke-dasharray"},no={offset:"strokeDashoffset",array:"strokeDasharray"};function ro(t,e,s=1,i=0,a=!0){t.pathLength=1;const n=a?ao:no;t[n.offset]=`${-i}`,t[n.array]=`${e} ${s}`}const oo=["offsetDistance","offsetPath","offsetRotate","offsetAnchor"];function lo(t,{attrX:e,attrY:s,attrScale:i,pathLength:a,pathSpacing:n=1,pathOffset:r=0,...o},d,f,l){if(aa(t,o,f),d){t.style.viewBox&&(t.attrs.viewBox=t.style.viewBox);return}t.attrs=t.style,t.style={};const{attrs:u,style:h}=t;u.transform&&(h.transform=u.transform,delete u.transform),(h.transform||u.transformOrigin)&&(h.transformOrigin=u.transformOrigin??"50% 50%",delete u.transformOrigin),h.transform&&(h.transformBox=(l==null?void 0:l.transformBox)??"fill-box",delete u.transformBox);for(const p of oo)u[p]!==void 0&&(h[p]=u[p],delete u[p]);e!==void 0&&(u.x=e),s!==void 0&&(u.y=s),i!==void 0&&(u.scale=i),a!==void 0&&ro(u,a,n,r,!1)}const oa=new Set(["baseFrequency","diffuseConstant","kernelMatrix","kernelUnitLength","keySplines","keyTimes","limitingConeAngle","markerHeight","markerWidth","numOctaves","targetX","targetY","surfaceScale","specularConstant","specularExponent","stdDeviation","tableValues","viewBox","gradientTransform","pathLength","startOffset","textLength","lengthAdjust"]),co=t=>typeof t=="string"&&t.toLowerCase()==="svg";function fo(t,e,s,i){na(t,e,void 0,i);for(const a in e.attrs)t.setAttribute(oa.has(a)?a:ls(a),e.attrs[a])}function uo(t,e,s){const i=ra(t,e,s);for(const a in t)if(D(t[a])||D(e[a])){const n=Tt.indexOf(a)!==-1?"attr"+a.charAt(0).toUpperCase()+a.substring(1):a;i[n]=t[a]}return i}class ho extends ia{constructor(){super(...arguments),this.type="svg",this.isSVGTag=!1,this.measureInstanceViewportBox=cs}getBaseTargetFromProps(e,s){return e[s]}readValueFromInstance(e,s){if(At.has(s)){const i=Yi(s);return i&&i.default||0}return s=oa.has(s)?s:ls(s),e.getAttribute(s)}scrapeMotionValuesFromProps(e,s,i){return uo(e,s,i)}build(e,s,i){lo(e,s,this.isSVGTag,i.transformTemplate,i.style)}renderInstance(e,s,i,a){fo(e,s,i,a)}mount(e){this.isSVGTag=co(e.tagName),super.mount(e)}}function po(t,e,s){const i=D(t)?t:bt(t);return i.start(Wi("",i,e,s)),i.animation}function ds(t){return typeof t=="object"&&!Array.isArray(t)}function la(t,e,s,i){return t==null?[]:typeof t=="string"&&ds(e)?$r(t,s,i):t instanceof NodeList?Array.from(t):Array.isArray(t)?t.filter(a=>a!=null):[t]}function mo(t,e,s){return t*(e+1)+s*e}function zs(t,e,s,i){return typeof e=="number"?e:e.startsWith("-")||e.startsWith("+")?Math.max(0,t+parseFloat(e)):e==="<"?s:e.startsWith("<")?Math.max(0,s+parseFloat(e.slice(1))):i.get(e)??t}function go(t,e,s){for(let i=0;i<t.length;i++){const a=t[i];a.at>e&&a.at<s&&(Ue(t,a),i--)}}function yo(t,e,s,i,a,n){go(t,a,n);for(let r=0;r<e.length;r++)t.push({value:e[r],at:St(a,n,i[r]),easing:yi(s,r)})}function vo(t,e,s=0){const i=e+1+e*s;for(let a=0;a<t.length;a++)t[a]=t[a]/i}function xo(t,e){return t.at===e.at?t.value===null?1:e.value===null?-1:0:t.at-e.at}const ko="easeInOut",bo=20;function wo(t,{defaultTransition:e={},...s}={},i,a){const n=e.duration||.3,r=new Map,o=new Map,d={},f=new Map;let l=0,u=0,h=0;for(let p=0;p<t.length;p++){const v=t[p];if(typeof v=="string"){f.set(v,u);continue}else if(!Array.isArray(v)){f.set(v.name,zs(u,v.at,l,f));continue}let[g,y,x={}]=v;x.at!==void 0&&(u=zs(u,x.at,l,f));let T=0;const C=(M,b,F,V=0,S=0)=>{const A=Mo(M),{delay:k=0,times:E=$i(A),type:_=e.type||"keyframes",repeat:z,repeatType:N,repeatDelay:Q=0,...J}=b;let{ease:tt=e.ease||"easeOut",duration:q}=b;const us=typeof k=="function"?k(V,S):k,hs=A.length,ps=os(_)?_:a==null?void 0:a[_||"keyframes"];if(hs<=2&&ps){let pt=100;if(hs===2&&Ao(A)){const Ct=A[1]-A[0];pt=Math.abs(Ct)}const mt={...e,...J};q!==void 0&&(mt.duration=G(q));const Wt=Vi(mt,pt,ps);tt=Wt.ease,q=Wt.duration}q??(q=n);const ms=u+us;E.length===1&&E[0]===0&&(E[1]=1);const gs=E.length-A.length;if(gs>0&&Li(E,gs),A.length===1&&A.unshift(null),z&&z<bo){const pt=q>0?Q/q:0;q=mo(q,z,Q);const mt=[...A],Wt=[...E];tt=Array.isArray(tt)?[...tt]:[tt];const Ct=[...tt],vs=N==="reverse"||N==="mirror";let xs=mt,ks=Ct;vs&&(xs=[...mt].reverse(),N==="reverse"&&(ks=[...Ct].reverse().map(st=>typeof st=="function"?Ye(st):st)));for(let st=0;st<z;st++){const bs=vs&&st%2===0,ws=bs?xs:mt,ka=bs?ks:Ct,Ms=(st+1)*(1+pt);pt>0&&(A.push(A[A.length-1]),E.push(Ms),tt.push("linear")),A.push(...ws);for(let Ft=0;Ft<ws.length;Ft++)E.push(Wt[Ft]+Ms),tt.push(Ft===0?"linear":yi(ka,Ft-1))}vo(E,z,pt)}const ys=ms+q;yo(F,A,tt,E,ms,ys),T=Math.max(us+q,T),h=Math.max(ys,h)};if(D(g)){const M=Zs(g,o);C(y,x,Us("default",M))}else{const M=la(g,y,i,d),b=M.length;for(let F=0;F<b;F++){y=y,x=x;const V=M[F],S=Zs(V,o);for(const A in y)C(y[A],So(x,A),Us(A,S),F,b)}}l=u,u+=T}return o.forEach((p,v)=>{for(const g in p){const y=p[g];y.sort(xo);const x=[],T=[],C=[];for(let V=0;V<y.length;V++){const{at:S,value:A,easing:k}=y[V];x.push(A),T.push(Xe(0,h,S)),C.push(k||"easeOut")}T[0]!==0&&(T.unshift(0),x.unshift(x[0]),C.unshift(ko)),T[T.length-1]!==1&&(T.push(1),x.push(null)),r.has(v)||r.set(v,{keyframes:{},transition:{}});const M=r.get(v);M.keyframes[g]=x;const{type:b,...F}=e;M.transition[g]={...F,duration:h,ease:C,times:T,...s}}}),r}function Zs(t,e){return!e.has(t)&&e.set(t,{}),e.get(t)}function Us(t,e){return e[t]||(e[t]=[]),e[t]}function Mo(t){return Array.isArray(t)?t:[t]}function So(t,e){return t&&t[e]?{...t,...t[e]}:{...t}}const To=t=>typeof t=="number",Ao=t=>t.every(To);function Co(t){const e={presenceContext:null,props:{},visualState:{renderState:{transform:{},transformOrigin:{},style:{},vars:{},attrs:{}},latestValues:{}}},s=Ji(t)&&!Pr(t)?new ho(e):new eo(e);s.mount(t),Nt.set(t,s)}function Fo(t){const e={presenceContext:null,props:{},visualState:{renderState:{output:{}},latestValues:{}}},s=new io(e);s.mount(t),Nt.set(t,s)}function Vo(t,e){return D(t)||typeof t=="number"||typeof t=="string"&&!ds(e)}function ca(t,e,s,i){const a=[];if(Vo(t,e))a.push(po(t,ds(e)&&e.default||e,s&&(s.default||s)));else{if(t==null)return a;const n=la(t,e,i),r=n.length;for(let o=0;o<r;o++){const d=n[o],f=d instanceof Element?Co:Fo;Nt.has(d)||f(d);const l=Nt.get(d),u={...s};"delay"in u&&typeof u.delay=="function"&&(u.delay=u.delay(o,r)),a.push(...xr(l,{...e,transition:u},{}))}}return a}function Eo(t,e,s){const i=[],a=t.map(r=>{if(Array.isArray(r)&&typeof r[0]=="function"){const o=r[0],d=bt(0);return d.on("change",o),r.length===1?[d,[0,1]]:r.length===2?[d,[0,1],r[1]]:[d,r[1],r[2]]}return r});return wo(a,e,s,{spring:_t}).forEach(({keyframes:r,transition:o},d)=>{i.push(...ca(d,r,o))}),i}function Lo(t){return Array.isArray(t)&&t.some(Array.isArray)}function $o(t={}){const{scope:e,reduceMotion:s,skipAnimations:i}=t;function a(n,r,o){let d=[],f;const l={};if(s!==void 0&&(l.reduceMotion=s),i!==void 0&&(l.skipAnimations=i),Lo(n)){const{onComplete:h,...p}=r||{};typeof h=="function"&&(f=h),d=Eo(n,{...l,...p},e)}else{const{onComplete:h,...p}=o||{};typeof h=="function"&&(f=h),d=ca(n,r,{...l,...p},e)}const u=new Xn(d);return f&&u.finished.then(f),e&&(e.animations.push(u),u.finished.then(()=>{Ue(e.animations,u)})),u}return a}const I=$o(),Do=["island","lange","nixie","song","leica","deco","solari","opera","mcintosh","whale","mesa","tape","orbit","rainshop","airmail"];function me(t){const e=typeof t=="string"?t.trim().toLowerCase():"";return Do.includes(e)?e:"island"}const Po=(()=>{let t="";for(let e=0;e<60;e+=1){const s=(e*6-90)*Math.PI/180,i=e%5===0,a=i?92:97,n=(120+a*Math.cos(s)).toFixed(1),r=(120+a*Math.sin(s)).toFixed(1),o=(120+104*Math.cos(s)).toFixed(1),d=(120+104*Math.sin(s)).toFixed(1);t+=`<line x1="${n}" y1="${r}" x2="${o}" y2="${d}" stroke="${i?"#D4AE5E":"rgba(212,174,94,0.36)"}" stroke-width="${i?"1.8":"0.9"}" stroke-linecap="round"/>`}return t})(),Ro=(()=>{let t="";for(let e=0;e<=40;e+=1){const s=10+e*10,i=e%10===0,a=e%5===0&&!i;t+=`<line x1="${s}" y1="${14-(i?11:a?7:4)}" x2="${s}" y2="14" stroke="${i?"rgba(244,244,244,0.7)":"rgba(191,193,194,0.3)"}" stroke-width="${i?"1.2":"0.8"}"/>`}return t})(),Io=(()=>{let t="";for(let e=0;e<24;e+=1){const s=e*15*Math.PI/180,i=(800+820*Math.cos(s)).toFixed(1),a=(360+820*Math.sin(s)).toFixed(1),n=e%2===0;t+=`<line x1="800" y1="360" x2="${i}" y2="${a}" stroke="#E4C06F" stroke-width="${n?"1.3":"0.7"}" opacity="${n?"0.22":"0.1"}"/>`}return t})(),Bo=(()=>{let t="";for(let e=42;e<=96;e+=3.8)t+=`<circle cx="122" cy="130" r="${e.toFixed(1)}" fill="none" stroke="rgba(255,235,205,0.075)" stroke-width="0.65"/>`;return t})(),Oo=(()=>{let t="";for(let e=0;e<60;e+=1){const s=e*6*Math.PI/180,i=(122+104.2*Math.cos(s)).toFixed(1),a=(130+104.2*Math.sin(s)).toFixed(1);t+=`<circle cx="${i}" cy="${a}" r="${e%5===0?"1.25":"0.8"}" fill="${e%5===0?"#F4DB9C":"rgba(217,179,108,0.55)"}"/>`}return t})(),_o=(()=>{let t="";for(let s=0;s<=20;s+=1){const i=-46+s*4.6,a=(i-90)*Math.PI/180,n=i>=16,r=s%4===0||s===15||s===20,o=104,d=r?91:96,f=(110+d*Math.cos(a)).toFixed(1),l=(146+d*Math.sin(a)).toFixed(1),u=(110+o*Math.cos(a)).toFixed(1),h=(146+o*Math.sin(a)).toFixed(1);t+=`<line x1="${f}" y1="${l}" x2="${u}" y2="${h}" stroke="${n?"#FF4238":"#F2FAFF"}" stroke-width="${r?"1.6":"0.9"}" stroke-linecap="round"/>`}const e=[{deg:-44,txt:"-40",red:!1},{deg:-26,txt:"-20",red:!1},{deg:-8,txt:"-10",red:!1},{deg:6,txt:"-5",red:!1},{deg:20,txt:"0",red:!0},{deg:42,txt:"+3",red:!0}];for(const s of e){const i=(s.deg-90)*Math.PI/180,a=(110+79*Math.cos(i)).toFixed(1),n=(146+79*Math.sin(i)+3).toFixed(1);t+=`<text x="${a}" y="${n}" text-anchor="middle" font-size="9.5" font-weight="600" fill="${s.red?"#FF5248":"#EAF6FF"}" font-family="ui-monospace, Consolas, monospace">${s.txt}</text>`}return t})(),No=(()=>{let t="";for(let e=0;e<11;e+=1){const s=(-135+e*27-90)*Math.PI/180,i=(34+29*Math.cos(s)).toFixed(1),a=(34+29*Math.sin(s)).toFixed(1);t+=`<circle cx="${i}" cy="${a}" r="1.15" fill="rgba(210,224,236,0.52)"/>`}return t})();function U(t=""){return`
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
    </div>`}function j(t=""){return`
    <section class="dock-stage is-empty ${t}" data-dock-stage aria-label="通知常驻状态">
      <div class="dock-strip" data-dock-strip></div>
    </section>`}function Z(t,e,s=!1){return`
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
          ${_o}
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
    </div>`}function gt(t,e=""){return`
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
    </div>`}function Ho(){return`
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
      ${Oo}
      <!-- 12 寸立体沟槽黑胶唱片 -->
      <g class="opera-vinyl-spin">
        <circle cx="122" cy="130" r="100" fill="#08080A" stroke="rgba(255,235,205,0.16)" stroke-width="0.9" />
        ${Bo}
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
    </svg>`}function Go(){return`
    <svg viewBox="0 0 240 240" class="lange-dial-svg">
      <defs>
        <radialGradient id="ldial" cx="45%" cy="38%" r="62%">
          <stop offset="0%" stop-color="#11362c" />
          <stop offset="60%" stop-color="#071b16" />
          <stop offset="100%" stop-color="#030a08" />
        </radialGradient>
        <linearGradient id="lbezel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e7ca84" />
          <stop offset="45%" stop-color="#9e7830" />
          <stop offset="100%" stop-color="#533d15" />
        </linearGradient>
        <clipPath id="lmoon">
          <path d="M84 166 A36 36 0 0 1 156 166 A20 20 0 0 0 134 168 A20 20 0 0 0 106 168 A20 20 0 0 0 84 166 Z" />
        </clipPath>
      </defs>
      <circle cx="120" cy="120" r="115" fill="none" stroke="url(#lbezel)" stroke-width="2.4" />
      <circle cx="120" cy="120" r="111" fill="url(#ldial)" stroke="rgba(198,155,60,0.22)" stroke-width="0.8" />
      <circle cx="120" cy="120" r="88" fill="none" stroke="rgba(198,155,60,0.14)" stroke-width="0.7" />
      <circle cx="120" cy="120" r="64" fill="none" stroke="rgba(198,155,60,0.08)" stroke-width="0.6" />
      ${Po}
      <text x="120" y="45" text-anchor="middle" font-size="11" fill="#E3C787" class="clock-serif-text" letter-spacing="1">XII</text>
      <text x="197" y="124" text-anchor="middle" font-size="10" fill="#C69B3C" class="clock-serif-text">III</text>
      <text x="43" y="124" text-anchor="middle" font-size="10" fill="#C69B3C" class="clock-serif-text">IX</text>
      <g clip-path="url(#lmoon)">
        <rect x="80" y="128" width="80" height="48" fill="#091933" />
        <circle cx="101" cy="146" r="1.1" fill="#f3dca0" />
        <circle cx="137" cy="144" r="1" fill="#f3dca0" />
        <circle cx="144" cy="155" r="0.9" fill="#d8e3f5" />
        <circle cx="95" cy="156" r="0.8" fill="#d8e3f5" />
        <circle cx="120" cy="150" r="11" fill="#e5bf67" />
        <circle cx="125" cy="147" r="9.5" fill="#091933" />
      </g>
      <path d="M84 166 A36 36 0 0 1 156 166" fill="none" stroke="rgba(212,174,94,0.52)" stroke-width="1" />
      <g class="lange-hand lange-hand-h" data-lange-hand="h">
        <polygon points="120,62 123.5,120 120,130 116.5,120" fill="#F4EADE" stroke="#9e7830" stroke-width="0.6"/>
      </g>
      <g class="lange-hand lange-hand-m" data-lange-hand="m">
        <polygon points="120,38 122.6,120 120,134 117.4,120" fill="#F4EADE" stroke="#9e7830" stroke-width="0.5"/>
      </g>
      <g class="lange-hand lange-hand-s" data-lange-hand="s">
        <line x1="120" y1="142" x2="120" y2="30" stroke="#C69B3C" stroke-width="1.2" stroke-linecap="round"/>
        <circle cx="120" cy="136" r="2.2" fill="#C69B3C"/>
      </g>
      <circle cx="120" cy="120" r="4.2" fill="#C69B3C" stroke="#071b16" stroke-width="1.2"/>
      <circle cx="120" cy="120" r="1.4" fill="#FFF3D2"/>
    </svg>`}function qo(){return`<svg viewBox="0 0 800 360" aria-hidden="true">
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
  </svg>`}function Ko(){return`<svg viewBox="0 0 800 360" aria-hidden="true">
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
  </svg>`}function Wo(){return`<svg class="streamliner" viewBox="0 0 244 28" aria-hidden="true">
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
    <circle cx="237" cy="16.5" r="2.1" fill="#fffbc9"/>
  </svg>`}function zo(){return`<svg class="cassette" viewBox="0 0 800 360" aria-hidden="true">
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
      ${[245,555].map((t,e)=>`<g transform="translate(${t} 175)">
        <circle r="${e?113:144}" fill="url(#winding)"/>
        <g fill="none" stroke="#e8b180" stroke-width=".55" opacity=".16">
          ${Array.from({length:e?23:33},(s,i)=>`<circle r="${44+i*3}"/>`).join("")}
        </g>
        <g class="hub"><use href="#reel"/></g>
      </g>`).join("")}
      <rect x="193" y="128" width="414" height="94" fill="url(#glass)"/>
      <path fill="#fff" opacity=".045" d="M320 127h61l-52 96h-61zm70 0h12l-52 96h-12zM553 127h19l-52 96h-19z"/>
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
  </svg>`}function Zo(){return`<svg viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <pattern id="drizzle" patternUnits="userSpaceOnUse" width="233" height="149">
        <path stroke="#d5edff" stroke-width=".7" d="M6 14v8m17 63v9m14-55v15m25 51v6m11-90v11m13 104v6m12-68v7m11-48v13m15 41v14m24-39v8m18-58v14m9 96v12m14-74v8m14-24v14m17 52v15"/>
      </pattern>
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
    <path class="drizzle" fill="url(#drizzle)" opacity=".27" d="M0-149H800V360H0Z"/>
    <g class="puddles" stroke="#c9f6ff" fill="none" stroke-width=".85">
      <ellipse cx="78" cy="323" rx="26" ry="3.4"/><ellipse cx="608" cy="304" rx="18" ry="2.6"/>
      <ellipse cx="735" cy="341" rx="28" ry="3.8"/><ellipse cx="298" cy="333" rx="20" ry="2.5"/>
    </g>
  </svg>`}function Uo(){return`<svg viewBox="0 0 800 360" aria-hidden="true">
    <path class="brass-glint" fill="#ffffe3" d="M308 67l1.6 7.4L317 76l-7.4 1.6L308 85l-1.6-7.4L299 76l7.4-1.6Z"/>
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
  </svg>`}function jo(){return`<svg class="mail-plane" viewBox="0 0 56 28" aria-hidden="true">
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
  </svg>`}function Xo(t){return t==="whale"?qo():t==="mesa"?Ko():t==="tape"?zo():t==="rainshop"?Zo():t==="airmail"?Uo():'<div class="starlight" aria-hidden="true"><i></i><i></i><i></i></div>'}function Yo(t){return`<main class="screen theme-${t} voyage no-dock" data-theme="${t}" data-music="false">
    <div class="scene">
      ${Xo(t)}
      <time class="voyage-clock" aria-label="当前时间">
        <span data-clock-hh></span><i>:</i><span data-clock-mm></span>
        <small><span data-clock-s0></span><span data-clock-s1></span></small>
      </time>
      <div class="g-rail" data-track-progress>
        <div class="g-rail-fill" data-progress-fill></div>
        <div class="g-cursor-carrier" data-progress-carrier>
          ${t==="mesa"?Wo():t==="airmail"?jo():""}
        </div>
      </div>
      <section class="voyage-music" data-lyric-stage>${U()}</section>
      ${j()}
      <aside class="theme-alert" data-alert-box aria-hidden="true">
        <img class="t-alert-icon" data-alert-icon alt=""/>
        <div class="t-alert-title" data-alert-title></div>
        <div class="t-alert-sub" data-alert-subtitle>新提醒 · 等待查看</div>
        <span class="t-alert-time" data-alert-time></span>
      </aside>
    </div>
  </main>`}function Qo(t){const e=me(t);if(["whale","mesa","tape","orbit","rainshop","airmail"].includes(e))return Yo(e);if(e==="island")return`
      <main class="screen theme-island no-lyrics no-dock" data-theme="island" data-music="false">
        <div class="ambient-stage" aria-hidden="true"></div>
        <section class="island-stage" aria-label="状态灵动岛">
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
          ${U()}
        </section>

        ${j()}

        <div class="track-progress" data-track-progress aria-hidden="true">
          <div class="track-progress-fill" data-progress-fill></div>
        </div>
      </main>`;if(e==="lange")return`
      <main class="screen theme-lange no-dock" data-theme="lange" data-music="false">
        <div class="lange-glow" aria-hidden="true"></div>

        <aside class="theme-alert lange-alert" data-alert-box aria-hidden="true">
          <img class="t-alert-icon" data-alert-icon src="" alt="" />
          <div class="t-alert-copy">
            <div class="t-alert-title" data-alert-title></div>
            <div class="t-alert-sub" data-alert-subtitle>新提醒 · 等待查看</div>
          </div>
          <span class="t-alert-time" data-alert-time>00:00</span>
        </aside>

        <div class="lange-body">
          <div class="lange-dial-col">${Go()}</div>
          <div class="lange-right-col">
            <div class="lange-top-row">
              <div class="lange-bigdate">
                <span class="lange-cell" data-clock-d0>0</span>
                <span class="lange-cell" data-clock-d1>0</span>
                <span class="lange-colon colon-pulse">:</span>
                <span class="lange-cell" data-clock-d2>0</span>
                <span class="lange-cell" data-clock-d3>0</span>
                <span class="lange-sec" data-clock-ss>:00</span>
              </div>
              <span class="lange-status-tag" data-status-tag>GLASHÜTTE</span>
            </div>

            <div class="lange-mid-stack">
              <div class="lange-silent-sub">GLASHÜTTE · I/SA</div>
              <div class="lange-music-pane">
                ${U("is-left-stage")}
                <div class="g-rail lange-rail" data-track-progress>
                  <div class="g-rail-fill lange-rail-fill" data-progress-fill></div>
                  <div class="g-cursor-carrier" data-progress-carrier>
                    <span class="lange-diamond"></span>
                  </div>
                </div>
              </div>
            </div>

            ${j("dock-right")}
          </div>
        </div>
      </main>`;if(e==="nixie"){const s=Array.from({length:30},(i,a)=>`<span class="vfd-seg ${a>=25?"is-hot":""}" data-vfd-seg="${a}"></span>`).join("");return`
      <main class="screen theme-nixie no-dock" data-theme="nixie" data-music="false">
        <div class="nixie-floor" aria-hidden="true"></div>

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
            ${Z("data-clock-d0","ns0")}
            ${Z("data-clock-d1","ns1")}
            <div class="nixie-dots is-big"><span></span><span></span></div>
            ${Z("data-clock-d2","ns2")}
            ${Z("data-clock-d3","ns3")}
            <div class="nixie-gap"></div>
            ${Z("data-clock-s0","ns4",!0)}
            ${Z("data-clock-s1","ns5",!0)}
          </div>

          <!-- 音乐沉浸：4 支紧凑灯管左泊 + 复古 VFD 玻璃显像窗 -->
          <div class="mode-music nixie-music-row">
            <div class="nixie-compact-rack">
              ${Z("data-clock-d0","nm0")}
              ${Z("data-clock-d1","nm1")}
              <div class="nixie-dots"><span></span><span></span></div>
              ${Z("data-clock-d2","nm2")}
              ${Z("data-clock-d3","nm3")}
            </div>
            <div class="vfd-window">
              <div class="vfd-head">
                <span data-vfd-label>VFD · LINE MONITOR</span>
                <span class="vfd-time" data-track-time>00:00</span>
              </div>
              ${U("is-left-stage")}
              <div class="vfd-seg-row" data-vfd-row>${s}</div>
            </div>
          </div>
        </div>

        ${j("dock-right")}
      </main>`}return e==="song"?`
      <main class="screen theme-song no-dock" data-theme="song" data-music="false">
        <svg class="art-bg-svg" viewBox="0 0 1600 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="smoon" cx="74%" cy="22%" r="36%">
              <stop offset="0%" stop-color="#f2e7cf" stop-opacity="0.19" />
              <stop offset="35%" stop-color="#96a6ad" stop-opacity="0.08" />
              <stop offset="100%" stop-color="#040506" stop-opacity="0" />
            </radialGradient>
            <linearGradient id="sm1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#353d44" stop-opacity="0.46" />
              <stop offset="100%" stop-color="#040506" stop-opacity="0" />
            </linearGradient>
            <linearGradient id="sm2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#22282e" stop-opacity="0.68" />
              <stop offset="100%" stop-color="#040506" stop-opacity="0" />
            </linearGradient>
            <linearGradient id="sm3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#13171b" stop-opacity="0.88" />
              <stop offset="100%" stop-color="#040506" stop-opacity="0.1" />
            </linearGradient>
          </defs>
          <rect width="1600" height="720" fill="url(#smoon)" class="song-mist" />
          <circle cx="1184" cy="158" r="24" fill="#efe4cc" opacity="0.24" />
          <circle cx="1184" cy="158" r="14" fill="#f7efdd" opacity="0.48" />
          <path d="M-20 460 C 120 390, 210 270, 310 250 C 400 232, 460 330, 590 365 C 740 405, 860 320, 990 335 C 1120 350, 1240 430, 1620 395 L1620 720 L-20 720 Z" fill="url(#sm1)" />
          <path d="M0 445 Q 340 405, 690 450 T 1420 420 L1600 440 L1600 520 L0 520 Z" fill="rgba(218,224,226,0.035)" class="song-mist" />
          <path d="M-20 555 C 190 465, 340 500, 520 460 C 710 418, 880 485, 1110 465 C 1320 446, 1460 510, 1620 485 L1620 720 L-20 720 Z" fill="url(#sm2)" />
          <path d="M-20 645 C 240 570, 480 635, 790 610 C 1090 585, 1340 620, 1620 575 L1620 720 L-20 720 Z" fill="url(#sm3)" />
          <path d="M235 282 C 272 256, 302 248, 336 258 C 378 272, 412 310, 462 332" fill="none" stroke="rgba(216,195,154,0.22)" stroke-width="1.3" stroke-linecap="round" />
          <g stroke-linecap="round" fill="none">
            <path d="M1610 88 C 1525 120, 1465 162, 1388 182 C 1332 196, 1295 180, 1252 204" stroke="#22262a" stroke-width="5.5" />
            <path d="M1486 146 C 1458 112, 1435 90, 1396 76" stroke="#1e2226" stroke-width="3.2" />
            <path d="M1412 175 C 1385 206, 1362 232, 1326 244" stroke="#1b1f23" stroke-width="2.6" />
            <path d="M1532 118 C 1502 152, 1482 192, 1455 215" stroke="#181c20" stroke-width="2.4" />
            <circle cx="1392" cy="74" r="3.6" fill="#e8ddc4" opacity="0.68" />
            <circle cx="1434" cy="96" r="2.8" fill="#e8ddc4" opacity="0.52" />
            <circle cx="1324" cy="244" r="3.4" fill="#e8ddc4" opacity="0.62" />
            <circle cx="1254" cy="203" r="3.8" fill="#c94f43" opacity="0.72" />
            <circle cx="1364" cy="186" r="2.6" fill="#e8ddc4" opacity="0.55" />
            <circle cx="1454" cy="216" r="3" fill="#e8ddc4" opacity="0.48" />
          </g>
        </svg>

        <aside class="theme-alert song-alert" data-alert-box aria-hidden="true">
          <img class="t-alert-icon" data-alert-icon src="" alt="" />
          <div class="t-alert-copy">
            <div class="t-alert-title" data-alert-title></div>
            <div class="t-alert-sub" data-alert-subtitle>素笺已至 · 待阅</div>
          </div>
          <span class="t-alert-time" data-alert-time>00:00</span>
        </aside>

        <div class="dual-stage">
          <div class="mode-silent song-silent-center">
            <div class="hero-clock song-hero-clock">
              <span data-clock-hh>00</span><span class="colon-pulse song-colon">:</span><span data-clock-mm>00</span>
              <span class="hero-sec" data-clock-ss>:00</span>
            </div>
            <div class="song-seal is-big"><span>夜</span><span>静</span><span>月</span><span>观</span></div>
          </div>

          <div class="mode-music song-music-layout">
            <div class="song-top-mark">
              <div class="song-top-clock">
                <span data-clock-hh>00</span><span class="colon-pulse song-colon">:</span><span data-clock-mm>00</span>
                <span class="mini-sec" data-clock-ss>:00</span>
              </div>
              <div class="song-seal"><span>夜</span><span>听</span><span>月</span><span>雪</span></div>
            </div>
            <div class="center-lyric-block">
              ${U()}
              <div class="g-rail song-rail" data-track-progress>
                <div class="g-rail-fill song-rail-fill" data-progress-fill></div>
                <div class="g-cursor-carrier" data-progress-carrier>
                  <span class="song-cinnabar-dot"></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        ${j("dock-right")}
      </main>`:e==="leica"?`
      <main class="screen theme-leica no-dock" data-theme="leica" data-music="false">
        <div class="leica-coat" aria-hidden="true"></div>
        <div class="leica-frame" aria-hidden="true">
          <span class="lc tl"></span><span class="lc tr"></span>
          <span class="lc bl"></span><span class="lc br"></span>
        </div>
        <svg class="leica-cross" viewBox="0 0 24 24" aria-hidden="true">
          <line x1="12" y1="2" x2="12" y2="8" stroke="#F4F4F4" stroke-width="0.9"/>
          <line x1="12" y1="16" x2="12" y2="22" stroke="#F4F4F4" stroke-width="0.9"/>
          <line x1="2" y1="12" x2="8" y2="12" stroke="#F4F4F4" stroke-width="0.9"/>
          <line x1="16" y1="12" x2="22" y2="12" stroke="#F4F4F4" stroke-width="0.9"/>
        </svg>

        <aside class="theme-alert leica-alert" data-alert-box aria-hidden="true">
          <img class="t-alert-icon" data-alert-icon src="" alt="" />
          <div class="t-alert-copy">
            <div class="t-alert-title" data-alert-title></div>
            <div class="t-alert-sub" data-alert-subtitle>ALERT · UNREAD</div>
          </div>
          <span class="leica-red-dot"></span>
        </aside>

        <div class="dual-stage">
          <div class="mode-silent leica-silent-layout">
            <div class="leica-topbar">
              <span class="leica-code">LEICA M · CHRONOGRAPH</span>
              <span class="leica-code"><span class="leica-red-dot is-dim"></span> STANDBY</span>
            </div>
            <div class="hero-clock leica-hero-clock">
              <span data-clock-hh>00</span><span class="colon-pulse leica-colon">:</span><span data-clock-mm>00</span>
              <span class="hero-sec" data-clock-ss>:00</span>
            </div>
            <div class="leica-foot"><span>OPTICAL · SILENT</span><span>20:9</span></div>
          </div>

          <div class="mode-music leica-music-layout">
            <div class="leica-topbar">
              <div class="leica-mini-clock">
                <span data-clock-hh>00</span><span class="colon-pulse leica-colon-soft">:</span><span data-clock-mm>00</span>
                <span class="mini-sec" data-clock-ss>:00</span>
              </div>
              <div class="leica-meter" data-track-progress>
                <svg viewBox="0 0 420 26" class="leica-meter-svg">
                  <line x1="10" y1="14" x2="410" y2="14" stroke="rgba(191,193,194,0.22)" stroke-width="1"/>
                  ${Ro}
                </svg>
                <div class="leica-meter-track">
                  <div class="leica-meter-fill" data-progress-fill></div>
                  <div class="g-cursor-carrier" data-progress-carrier>
                    <span class="leica-needle"></span>
                  </div>
                </div>
              </div>
              <span class="leica-code"><span class="leica-red-dot"></span> M · 50mm</span>
            </div>

            <div class="center-lyric-block">${U()}</div>

            <div class="leica-foot">
              <span data-track-time>T 00:00</span>
              <span>20:9</span>
            </div>
          </div>
        </div>

        ${j("dock-leica")}
      </main>`:e==="deco"?`
      <main class="screen theme-deco no-dock" data-theme="deco" data-music="false">
        <svg class="art-bg-svg" viewBox="0 0 1600 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="dg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FAE5A6" />
              <stop offset="48%" stop-color="#C89B40" />
              <stop offset="100%" stop-color="#6A4D18" />
            </linearGradient>
            <linearGradient id="dwing" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#192438" />
              <stop offset="50%" stop-color="#0B1322" />
              <stop offset="100%" stop-color="#060A12" />
            </linearGradient>
            <linearGradient id="dem1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#6CE8BC" />
              <stop offset="48%" stop-color="#128A62" />
              <stop offset="100%" stop-color="#063827" />
            </linearGradient>
            <radialGradient id="dpend" cx="38%" cy="35%" r="62%">
              <stop offset="0%" stop-color="#FFF3CA" />
              <stop offset="52%" stop-color="#D4A64A" />
              <stop offset="100%" stop-color="#6E4E16" />
            </radialGradient>
          </defs>
          <!-- 放射太阳神金芒 -->
          <g class="deco-rays">${Io}</g>
          <!-- 左右对称 4 级克莱斯勒阶梯浮雕金翼柱廊 -->
          <g>
            <!-- 左翼实体柱廊 -->
            <polygon points="36,84 114,84 114,636 36,636" fill="url(#dwing)" stroke="url(#dg)" stroke-width="1.6"/>
            <polygon points="114,124 184,124 184,596 114,596" fill="url(#dwing)" stroke="url(#dg)" stroke-width="1.4"/>
            <polygon points="184,168 242,168 242,552 184,552" fill="url(#dwing)" stroke="url(#dg)" stroke-width="1.2"/>
            <g stroke="#E4C06F" stroke-width="0.9" opacity="0.45">
              <line x1="58" y1="102" x2="58" y2="618"/><line x1="76" y1="102" x2="76" y2="618"/><line x1="94" y1="102" x2="94" y2="618"/>
              <line x1="136" y1="142" x2="136" y2="578"/><line x1="160" y1="142" x2="160" y2="578"/>
              <line x1="206" y1="186" x2="206" y2="534"/><line x1="224" y1="186" x2="224" y2="534"/>
            </g>
            <!-- 右翼实体柱廊（镜像） -->
            <polygon points="1486,84 1564,84 1564,636 1486,636" fill="url(#dwing)" stroke="url(#dg)" stroke-width="1.6"/>
            <polygon points="1416,124 1486,124 1486,596 1416,596" fill="url(#dwing)" stroke="url(#dg)" stroke-width="1.4"/>
            <polygon points="1358,168 1416,168 1416,552 1358,552" fill="url(#dwing)" stroke="url(#dg)" stroke-width="1.2"/>
            <g stroke="#E4C06F" stroke-width="0.9" opacity="0.45">
              <line x1="1506" y1="102" x2="1506" y2="618"/><line x1="1524" y1="102" x2="1524" y2="618"/><line x1="1542" y1="102" x2="1542" y2="618"/>
              <line x1="1440" y1="142" x2="1440" y2="578"/><line x1="1464" y1="142" x2="1464" y2="578"/>
              <line x1="1376" y1="186" x2="1376" y2="534"/><line x1="1394" y1="186" x2="1394" y2="534"/>
            </g>
          </g>
          <!-- 顶部克莱斯勒阶梯金冠与中央立体切面祖母绿翡翠 -->
          <g>
            <polygon points="560,72 640,42 720,42 764,18 836,18 880,42 960,42 1040,72 1010,88 590,88"
              fill="#0A1526" stroke="url(#dg)" stroke-width="1.6"/>
            <path d="M620,76 L720,52 L880,52 L980,76" fill="none" stroke="#E4C06F" stroke-width="0.9" opacity="0.65"/>
            <polygon points="800,24 824,52 800,80 776,52" fill="url(#dem1)" stroke="#FAE5A6" stroke-width="1.3"/>
            <polygon points="800,32 814,52 800,52" fill="rgba(220,255,242,0.52)"/>
          </g>
          <!-- 外轮廓阶梯装饰金框 -->
          <path d="M74 34 L1526 34 L1526 60 L1564 60 L1564 660 L1526 660 L1526 686 L74 686 L74 660 L36 660 L36 60 L74 60 Z"
            fill="none" stroke="url(#dg)" stroke-width="1.5" opacity="0.62"/>
          <!-- 底部阶梯台座与黄金机械慢摆窗口 -->
          <path d="M260,664 L668,664 A132,120 0 0 1 932,664 L1340,664 L1312,686 L288,686 Z"
            fill="#08111F" stroke="url(#dg)" stroke-width="1.4"/>
          <path d="M684,664 A116,104 0 0 1 916,664" fill="rgba(4,9,18,0.88)" stroke="rgba(228,192,111,0.5)" stroke-width="1.2"/>
          <!-- 真实慢摆黄金机械钟摆（纯 GPU transform 摆动，摆杆使用纯色避免垂直线渐变退化） -->
          <g class="deco-pendulum">
            <line x1="800" y1="440" x2="800" y2="612" stroke="#E4C06F" stroke-width="3.2" stroke-linecap="round" />
            <line x1="799" y1="440" x2="799" y2="612" stroke="#FFF3CA" stroke-width="1" opacity="0.65" />
            <circle cx="800" cy="624" r="24" fill="url(#dpend)" stroke="#FFF2C6" stroke-width="1.4" />
            <circle cx="800" cy="624" r="15" fill="none" stroke="#5A3F10" stroke-width="1.1" />
            <polygon points="800,614 808,624 800,634 792,624" fill="url(#dem1)" stroke="#FAE5A6" stroke-width="0.7" />
          </g>
        </svg>

        <aside class="theme-alert deco-alert" data-alert-box aria-hidden="true">
          <img class="t-alert-icon" data-alert-icon src="" alt="" />
          <div class="t-alert-copy">
            <div class="t-alert-title" data-alert-title></div>
            <div class="t-alert-sub" data-alert-subtitle>NEW DISPATCH · 等待查看</div>
          </div>
          <span class="t-alert-time" data-alert-time>00:00</span>
        </aside>

        <div class="dual-stage">
          <div class="mode-silent deco-silent-center">
            <div class="deco-shrine">
              <div class="deco-shrine-tag">PARIS · EXPOSITION MCMXXV</div>
              <div class="hero-clock deco-hero-clock">
                <span data-clock-hh>00</span><span class="colon-pulse deco-colon">:</span><span data-clock-mm>00</span>
                <span class="hero-sec" data-clock-ss>:00</span>
              </div>
            </div>
          </div>

          <div class="mode-music deco-music-layout">
            <div class="deco-crown">
              <span data-clock-hh>00</span><span class="colon-pulse deco-colon">:</span><span data-clock-mm>00</span>
              <span class="mini-sec" data-clock-ss>:00</span>
            </div>
            <div class="center-lyric-block">
              ${U()}
              <div class="g-rail deco-rail" data-track-progress>
                <div class="g-rail-fill deco-rail-fill" data-progress-fill></div>
                <div class="g-cursor-carrier" data-progress-carrier>
                  <span class="deco-diamond"></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        ${j("dock-padded")}
      </main>`:e==="solari"?`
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
          <div class="sf-rack">
            ${gt("d0")}
            ${gt("d1")}
            <div class="sf-colon" aria-hidden="true"><span></span><span></span></div>
            ${gt("d2")}
            ${gt("d3")}
            <div class="sf-sec-divider" aria-hidden="true"></div>
            ${gt("s0","is-sec")}
            ${gt("s1","is-sec")}
          </div>

          <div class="sf-lyric-plate">
            <div class="sf-plate-head">
              <span data-sf-plate-label>TRACK · LYRIC FLAP</span>
              <span class="sf-plate-tag">CIFRA 3</span>
            </div>
            ${U()}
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
            ${j()}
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
          <div class="opera-turntable">${Ho()}</div>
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
                ${U("is-left-stage")}
                <div class="g-rail opera-rail" data-track-progress>
                  <div class="g-rail-fill opera-rail-fill" data-progress-fill></div>
                  <div class="g-cursor-carrier" data-progress-carrier>
                    <span class="opera-dot"></span>
                  </div>
                </div>
              </div>
            </div>

            ${j("dock-right")}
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
          ${U()}
          <div class="g-rail mc-rail" data-track-progress>
            <div class="g-rail-fill mc-rail-fill" data-progress-fill></div>
            <div class="g-cursor-carrier" data-progress-carrier>
              <span class="mc-rail-dot"></span>
            </div>
          </div>
        </div>

        <div class="mc-bottom-deck">
          ${Xs("INPUT",-42,"mkl")}
          <div class="mc-dock-center">${j()}</div>
          ${Xs("GAIN",34,"mkr")}
        </div>
      </div>

      <div class="mc-bezel-bottom" aria-hidden="true">
        <span class="mc-screw"></span>
        <span class="mc-spec">AUTOFORMER · 200W + 200W · 2Ω 4Ω 8Ω</span>
        <span class="mc-screw"></span>
      </div>
    </main>`}function da(t){const e=t.querySelector('[data-lange-hand="h"]'),s=t.querySelector('[data-lange-hand="m"]'),i=t.querySelector('[data-lange-hand="s"]');if(!e||!s||!i)return;const a=new Date,n=a.getSeconds()+a.getMilliseconds()/1e3,r=a.getMinutes()*60+n,o=a.getHours()%12*3600+r;i.style.animation=`langeSweep 60s linear -${n.toFixed(3)}s infinite`,s.style.animation=`langeSweep 3600s linear -${r.toFixed(2)}s infinite`,e.style.animation=`langeSweep 43200s linear -${o.toFixed(2)}s infinite`}function Jo(t,e,s=!1){for(const[i,a]of Object.entries(e)){const n=t.querySelector(`.sf-card[data-sf-slot="${i}"]`);if(!n)continue;const r=n.querySelector("[data-sf-top]"),o=n.querySelector("[data-sf-bot]"),d=n.querySelector("[data-sf-ftop]"),f=n.querySelector("[data-sf-fbot]"),l=f==null?void 0:f.parentElement;if(!r||!o||!d||!f||!l)continue;const u=n.dataset.val;if(s||u===void 0){n._sfCleanup&&n._sfCleanup(),n.classList.remove("is-flipping"),n.dataset.val=a,r.textContent=a,o.textContent=a,d.textContent=a,f.textContent=a;continue}if(u===a)continue;n._sfCleanup&&n._sfCleanup();const h=(n._sfSeq||0)+1;n._sfSeq=h,n.classList.remove("is-flipping"),n.dataset.val=a,r.textContent=a,o.textContent=u,d.textContent=u,f.textContent=a,n.offsetWidth,n.classList.add("is-flipping");const p=()=>{n._sfSeq===h&&(n._sfCleanup&&n._sfCleanup(),o.textContent=a,d.textContent=a,n.classList.remove("is-flipping"))},v=y=>{y.target===l&&p()};l.addEventListener("animationend",v);const g=window.setTimeout(p,640);n._sfCleanup=()=>{l.removeEventListener("animationend",v),window.clearTimeout(g),n._sfCleanup=null}}}const tl={type:"spring",stiffness:360,damping:28,mass:.9},el={type:"spring",stiffness:320,damping:32,mass:.95},Ys={type:"spring",stiffness:420,damping:30,mass:.8},Qs=3200,sl=45e3,il={width:17.5,height:5.5,radius:2.75},al={width:35,height:7.25,radius:3.625},nl=[{id:"wechat",name:"微信",icon_url:"/icons/wechat.svg",color:"#07C160",unread:!1},{id:"qq",name:"QQ",icon_url:"/icons/qq.svg",color:"#12B7F5",unread:!1},{id:"antigravity",name:"Antigravity",icon_url:"/icons/antigravity.svg",color:"#3186FF",unread:!1},{id:"gemini",name:"Gemini",icon_url:"/icons/gemini.svg",color:"#4285F4",unread:!1},{id:"claude",name:"Claude",icon_url:"/icons/claude.svg",color:"#D97757",unread:!1},{id:"openai",name:"OpenAI",icon_url:"/icons/openai.svg",color:"#E5E5EA",unread:!1}],w=document.getElementById("theme-stage");let c={};const nt=new Map,H=new Map,ut=new Map;let P="island",be=0,re=!1,Ht=!1,X=null,_e="",Ne="",Js="",Dt=null,oe=0,ht="",Gt=!1,He=0,Ge=0,qe=0,le=0,jt=-1,Xt="",Yt=-1,dt=!1,Pt=0,B=0,Ke=0,Rt=null,It=null,Qt=null,R=null,Bt=1500,xt=null,Jt=null;function fa(){const t=parseFloat(getComputedStyle(document.documentElement).fontSize);return Number.isFinite(t)&&t>0?t:16}function ce(t,e){if(typeof t!="string")return`rgba(245, 245, 247, ${e})`;const s=t.trim().replace("#",""),i=s.length===3?s.split("").map(o=>o+o).join(""):s;if(!/^[0-9a-fA-F]{6}$/.test(i))return`rgba(245, 245, 247, ${e})`;const a=parseInt(i.slice(0,2),16),n=parseInt(i.slice(2,4),16),r=parseInt(i.slice(4,6),16);return`rgba(${a}, ${n}, ${r}, ${e})`}function it(t){const e=Math.max(0,Math.floor(t/1e3)),s=String(Math.floor(e/60)).padStart(2,"0"),i=String(e%60).padStart(2,"0");return`${s}:${i}`}function rl(){if(!dt||B<=0)return Pt;const t=Ke>0?Math.max(0,performance.now()-Ke):0;return Math.min(B,Pt+t)}function ol(){c={screen:w.querySelector(".screen"),islandPill:w.querySelector("#island-pill"),islandGlow:w.querySelector("#island-glow"),islandIdle:w.querySelector("#island-idle"),islandAlert:w.querySelector("#island-alert"),alertBox:w.querySelector("[data-alert-box]"),alertIcon:w.querySelector("[data-alert-icon]"),alertTitle:w.querySelector("[data-alert-title]"),alertSubtitle:w.querySelector("[data-alert-subtitle]"),alertTime:w.querySelector("[data-alert-time]"),lyricStage:w.querySelector("[data-lyric-stage]"),lyricWrap:w.querySelector("[data-lyric-wrap]"),lyricLine:w.querySelector("[data-lyric-line]"),lyricBase:w.querySelector("[data-lyric-base]"),lyricFill:w.querySelector("[data-lyric-fill]"),instrumentalTitle:w.querySelector("[data-instrumental-title]"),instrumentalArtist:w.querySelector("[data-instrumental-artist]"),sfPlateLabel:w.querySelector("[data-sf-plate-label]"),vfdLabel:w.querySelector("[data-vfd-label]"),dockStage:w.querySelector("[data-dock-stage]"),dockStrip:w.querySelector("[data-dock-strip]"),trackProgress:w.querySelector("[data-track-progress]"),progressFill:w.querySelector("[data-progress-fill]"),progressCarrier:w.querySelector("[data-progress-carrier]"),vfdSegs:Array.from(w.querySelectorAll("[data-vfd-seg]")),tonearm:w.querySelector("[data-tonearm]"),trackTimeEls:Array.from(w.querySelectorAll("[data-track-time]")),clockHhEls:Array.from(w.querySelectorAll("[data-clock-hh]")),clockMmEls:Array.from(w.querySelectorAll("[data-clock-mm]")),clockSsEls:Array.from(w.querySelectorAll("[data-clock-ss]")),clockDigits:{d0:Array.from(w.querySelectorAll("[data-clock-d0]")),d1:Array.from(w.querySelectorAll("[data-clock-d1]")),d2:Array.from(w.querySelectorAll("[data-clock-d2]")),d3:Array.from(w.querySelectorAll("[data-clock-d3]")),s0:Array.from(w.querySelectorAll("[data-clock-s0]")),s1:Array.from(w.querySelectorAll("[data-clock-s1]"))}}}function ll(){ue(),We(),X!==null&&(window.clearTimeout(X),X=null),Ht=!1;for(const t of ut.keys())fe(t);H.clear(),ht="",Gt=!1,jt=-1,Xt="",Yt=-1}function cl(){if(!Dt)return null;const t={...Dt};if(t.playing&&oe>0){const e=Math.max(0,Math.round(performance.now()-oe));if(t.line){t.duration_ms=Math.max(0,(t.duration_ms||0)-e);const s=t.line_total_ms||(t.line_elapsed_ms||0)+(Dt.duration_ms||0);t.line_elapsed_ms=Math.min(s,(t.line_elapsed_ms||0)+e)}t.track_duration_ms>0&&(t.track_pos_ms=Math.min(t.track_duration_ms,(t.track_pos_ms||0)+e))}return t}function de(t){P=me(t),ll(),w.innerHTML=Qo(P),ol(),P==="island"&&pa(),P==="lange"&&da(w),ua(!0),ga(Array.from(nt.values())),ze(cl(),!0),re=!0}function ti(t){const e=me(t);if(re&&e===P)return;if(!re){de(e);return}be+=1;const s=be;w.classList.add("is-switching"),window.setTimeout(()=>{s===be&&(de(e),w.offsetWidth,w.classList.remove("is-switching"))},370)}function ua(t=!1){var r,o,d,f,l,u;const e=new Date,s=String(e.getHours()).padStart(2,"0"),i=String(e.getMinutes()).padStart(2,"0"),a=String(e.getSeconds()).padStart(2,"0"),n=`${s}:${i}`;if(t||s!==_e){_e=s;for(const h of c.clockHhEls||[])h.textContent=s;for(const h of((r=c.clockDigits)==null?void 0:r.d0)||[])h.textContent=s[0];for(const h of((o=c.clockDigits)==null?void 0:o.d1)||[])h.textContent=s[1]}if(t||i!==Ne){Ne=i;for(const h of c.clockMmEls||[])h.textContent=i;for(const h of((d=c.clockDigits)==null?void 0:d.d2)||[])h.textContent=i[0];for(const h of((f=c.clockDigits)==null?void 0:f.d3)||[])h.textContent=i[1]}if((t||c.alertTime)&&c.alertTime&&c.alertTime.textContent!==n&&(c.alertTime.textContent=n),t||a!==Js){Js=a;const h=`:${a}`;for(const p of c.clockSsEls||[])p.textContent=h;for(const p of((l=c.clockDigits)==null?void 0:l.s0)||[])p.textContent=a[0];for(const p of((u=c.clockDigits)==null?void 0:u.s1)||[])p.textContent=a[1]}P==="solari"&&Jo(w,{d0:s[0],d1:s[1],d2:i[0],d3:i[1],s0:a[0],s1:a[1]},t),ya()}function ha(){ua(!1);const e=Math.max(120,1e3-new Date().getMilliseconds()+8);window.setTimeout(ha,e)}function fs(t){const e=fa(),s=t?al:il;return{width:Math.round(s.width*e),height:Math.round(s.height*e),borderRadius:Math.round(s.radius*e)}}function pa(){if(!c.islandPill)return;const t=fs(Ht);c.islandPill.style.width=`${t.width}px`,c.islandPill.style.height=`${t.height}px`,c.islandPill.style.borderRadius=`${t.borderRadius}px`}function dl(t){var e;if(t){if(X!==null&&(window.clearTimeout(X),X=null),c.alertIcon&&(c.alertIcon.src=t.icon_url,c.alertIcon.alt=t.name),c.alertTitle&&(c.alertTitle.textContent=t.name),c.alertTime&&(c.alertTime.textContent=`${_e||"00"}:${Ne||"00"}`),P==="island"&&c.islandPill){c.alertSubtitle&&(c.alertSubtitle.textContent="新提醒 · 等待查看"),c.islandPill.style.setProperty("--island-border",ce(t.color,.42)),c.islandPill.style.setProperty("--island-glow",ce(t.color,.28)),c.islandPill.dataset.expanded="true",(e=c.islandAlert)==null||e.setAttribute("aria-hidden","false");const s=fs(!0);Ht=!0,I(c.islandPill,{width:`${s.width}px`,height:`${s.height}px`,borderRadius:`${s.borderRadius}px`},tl),I(c.islandIdle,{opacity:0,scale:.9},{duration:.16,ease:"easeOut"}),I(c.islandAlert,{opacity:[0,1],scale:[.94,1],y:[4,0]},{duration:.3,delay:.06,ease:[.22,1,.36,1]}),I(c.islandGlow,{opacity:[0,.95,.48]},{duration:.85,ease:"easeOut"}),X=window.setTimeout(fl,Qs);return}c.alertBox&&(c.alertBox.setAttribute("aria-hidden","false"),c.alertBox.classList.add("is-open"),X=window.setTimeout(()=>{X=null,c.alertBox&&(c.alertBox.classList.remove("is-open"),c.alertBox.setAttribute("aria-hidden","true"))},Qs))}}function fl(){var e;if(X=null,!Ht||!c.islandPill)return;Ht=!1,c.islandPill.dataset.expanded="false",(e=c.islandAlert)==null||e.setAttribute("aria-hidden","true");const t=fs(!1);I(c.islandAlert,{opacity:0,scale:.95},{duration:.15,ease:"easeIn"}),I(c.islandGlow,{opacity:0},{duration:.24,ease:"easeOut"}),I(c.islandPill,{width:`${t.width}px`,height:`${t.height}px`,borderRadius:`${t.borderRadius}px`},el),I(c.islandIdle,{opacity:[0,1],scale:[.92,1]},{duration:.28,delay:.08,ease:[.22,1,.36,1]})}function te(){var e,s;const t=H.size>0;(e=c.dockStage)==null||e.classList.toggle("is-empty",!t),(s=c.screen)==null||s.classList.toggle("no-dock",!t)}function fe(t){const e=ut.get(t);if(e){for(const s of e)window.clearTimeout(s);ut.delete(t)}}function ma(t){const e=document.createElement("div");e.className="dock-item",e.dataset.appId=t.id,e.style.setProperty("--app-color",t.color),e.style.setProperty("--app-border",ce(t.color,.48)),e.style.setProperty("--app-glow",ce(t.color,.24));const s=document.createElement("div");s.className="dock-slot";const i=document.createElement("img");i.className="dock-icon",i.src=t.icon_url,i.alt=t.name,i.loading="eager";const a=document.createElement("span");return a.className="dock-dot",s.appendChild(i),e.appendChild(s),e.appendChild(a),e}function ga(t){for(const e of ut.keys())fe(e);nt.clear(),H.clear(),c.dockStrip&&(c.dockStrip.innerHTML="");for(const e of t)if(nt.set(e.id,{...e}),e.unread&&c.dockStrip){const s=ma(e);c.dockStrip.appendChild(s),H.set(e.id,s)}te()}function ul(t,e,s){const i=nt.get(t);if(!i||(i.unread=!!e,!c.dockStrip))return;if(i.unread){fe(t);let o=H.get(t)||c.dockStrip.querySelector(`.dock-item[data-app-id="${CSS.escape(t)}"]`);o?(H.set(t,o),o.classList.remove("is-extinguishing","is-collapsing"),te(),I(o,{opacity:1,scale:[.94,1.05,1],y:0},Ys)):(o=ma(i),c.dockStrip.appendChild(o),H.set(t,o),te(),I(o,{opacity:[0,1],scale:[.82,1.05,1],y:[8,0]},Ys)),s&&dl(i);return}const a=H.get(t);if(!a)return;H.delete(t),fe(t);const n=H.size===0;a.classList.add("is-extinguishing"),I(a,{opacity:0,scale:.9,y:6},{delay:.14,duration:.72,ease:[.22,1,.36,1]});const r=[];n?(r.push(window.setTimeout(te,640)),r.push(window.setTimeout(()=>{ut.delete(t),H.has(t)||a.remove()},1220))):(r.push(window.setTimeout(()=>a.classList.add("is-collapsing"),660)),r.push(window.setTimeout(()=>{ut.delete(t),H.has(t)||a.remove()},1100))),ut.set(t,r)}function We(){It&&(It.cancel(),It=null),Qt&&(Qt.cancel(),Qt=null)}function ya(){const t=dt&&B>1e3,e=rl(),s=t?Math.max(0,Math.min(1,e/B)):0;if(c.vfdSegs&&c.vfdSegs.length){const i=t?Math.round(s*c.vfdSegs.length):0;for(let a=0;a<c.vfdSegs.length;a+=1)c.vfdSegs[a].classList.toggle("is-lit",a<i)}if(c.tonearm){const i=dt?(20+s*19).toFixed(1):"2";c.tonearm.style.transform=`rotate(${i}deg)`}if(c.trackTimeEls&&c.trackTimeEls.length){let i;P==="leica"?i=t?`T ${it(e)} / ${it(B)}`:"T --:--":P==="mcintosh"?i=t?`OUTPUT · ${it(e)} / ${it(B)}`:dt?"OUTPUT · ACTIVE":"OUTPUT · STANDBY":P==="solari"?i=t?`${it(e)} / ${it(B)}`:dt?"ON AIR":"ON TIME":i=t?`${it(e)} / ${it(B)}`:"--:--";for(const a of c.trackTimeEls)a.textContent!==i&&(a.textContent=i)}}function hl(t,e,s,i,a,n){var u,h;if(dt=!!t,B=typeof s=="number"&&Number.isFinite(s)&&s>1e3?s:0,Pt=typeof e=="number"&&Number.isFinite(e)&&e>0?Math.min(B||e,e):0,Ke=performance.now(),ya(),!(dt&&B>1e3)){We(),Xt="",Yt=a,(u=c.trackProgress)==null||u.classList.remove("is-active"),c.progressFill&&(c.progressFill.style.transform="scaleX(0)"),c.progressCarrier&&(c.progressCarrier.style.transform="translateX(0%)");return}if((h=c.trackProgress)==null||h.classList.add("is-active"),i===Xt&&a===Yt&&!n&&It)return;Xt=i,Yt=a,We();const f=Math.max(0,Math.min(1,Pt/B)),l=Math.max(0,B-Pt);if(l<=80||f>=.998){c.progressFill&&(c.progressFill.style.transform="scaleX(1)"),c.progressCarrier&&(c.progressCarrier.style.transform="translateX(100%)");return}if(c.progressFill){const p=`scaleX(${f.toFixed(4)})`;c.progressFill.style.transform=p,It=c.progressFill.animate([{transform:p},{transform:"scaleX(1)"}],{duration:l,easing:"linear",fill:"forwards"})}if(c.progressCarrier){const p=`translateX(${(f*100).toFixed(3)}%)`;c.progressCarrier.style.transform=p,Qt=c.progressCarrier.animate([{transform:p},{transform:"translateX(100%)"}],{duration:l,easing:"linear",fill:"forwards"})}}function ue(){Rt&&(Rt.stop(),Rt=null),c.lyricFill&&(c.lyricFill.style.animation="none")}function ei(t){c.lyricFill&&(c.lyricFill.style.webkitMaskPosition=`${t} 0%`,c.lyricFill.style.maskPosition=`${t} 0%`)}function va(t,e=0,s=0){if(ue(),!c.lyricWrap||!c.lyricLine||!c.lyricFill||(c.lyricWrap.classList.remove("is-marquee"),c.lyricLine.style.transform="",ei("100%"),!Gt||!ht))return;const i=Math.max(3200,ht.length*220),a=Number.isFinite(s)&&s>0?s:0,n=Number.isFinite(t)&&t>0?t:0,r=Number.isFinite(e)&&e>400?e:n>400?n+a:i,o=Math.min(r,a),d=n>0?n:Math.max(0,r-o),f=Math.max(200,o+d),l=Math.max(0,Math.min(1,o/f));if(d<=80||l>=.995)ei("0%");else{c.lyricFill.offsetWidth;const F=(f/1e3).toFixed(3),V=o>0?`-${(o/1e3).toFixed(3)}s`:"0s";c.lyricFill.style.animation=`lyricMaskSweep ${F}s linear ${V} 1 forwards`}const u=c.lyricWrap.classList.contains("is-left-stage")?2:7,h=Math.round(fa()*u),p=c.lyricWrap.clientWidth-h,v=c.lyricLine.scrollWidth;if(p<=0||v<=p)return;const g=Math.ceil(v-p);c.lyricWrap.classList.add("is-marquee");const y=Math.max(1.2,r/1e3),x=o/1e3,T=Math.min(.9,y*.18),C=Math.min(.6,y*.14),M=Math.max(.8,y-T-C),b=T+M;if(x>=b)c.lyricLine.style.transform=`translateX(${-g}px)`;else if(x<=T)Rt=I(c.lyricLine,{x:[0,-g]},{delay:Math.max(0,T-x),duration:M,ease:"linear"});else{const F=Math.max(0,Math.min(1,(x-T)/M)),V=-Math.round(g*F),S=Math.max(.15,b-x);Rt=I(c.lyricLine,{x:[V,-g]},{duration:S,ease:"linear"})}}function ze(t,e=!1){var T,C,M,b,F,V;Dt=t?{...t}:null,oe=performance.now();const s=!!(t&&t.playing),i=!!(t&&t.instrumental),a=t&&typeof t.line=="string"?t.line.trim():"",n=t&&typeof t.title=="string"?t.title:"",r=t&&typeof t.artist=="string"?t.artist:"",o=t&&typeof t.duration_ms=="number"&&Number.isFinite(t.duration_ms)?t.duration_ms:0,d=t&&typeof t.line_total_ms=="number"&&Number.isFinite(t.line_total_ms)?t.line_total_ms:0,f=t&&typeof t.line_elapsed_ms=="number"&&Number.isFinite(t.line_elapsed_ms)?t.line_elapsed_ms:0,l=t&&typeof t.track_pos_ms=="number"&&Number.isFinite(t.track_pos_ms)?t.track_pos_ms:0,u=t&&typeof t.track_duration_ms=="number"&&Number.isFinite(t.track_duration_ms)?t.track_duration_ms:0,h=t&&typeof t.sync_seq=="number"&&Number.isFinite(t.sync_seq)?t.sync_seq:0,p=s&&a.length>0,v=s&&!p&&i,g=s?"true":"false";if(c.screen&&(c.screen.dataset.music=g,c.screen.dataset.instrumental=v?"true":"false"),c.islandPill&&(c.islandPill.dataset.music=g),c.sfPlateLabel&&(c.sfPlateLabel.textContent=v?"TRACK · INSTRUMENTAL":"TRACK · LYRIC FLAP"),c.vfdLabel&&(c.vfdLabel.textContent=v?"VFD · INSTRUMENTAL":"VFD · LINE MONITOR"),v){const S=n.trim()||"INSTRUMENTAL",A=r.trim();c.instrumentalTitle&&c.instrumentalTitle.textContent!==S&&(c.instrumentalTitle.textContent=S),c.instrumentalArtist&&c.instrumentalArtist.textContent!==A&&(c.instrumentalArtist.textContent=A)}if(hl(s,l,u,`${n}|${r}`,h,e),!p){Gt=!1,ht="",He=0,Ge=0,qe=0,le=0,jt=h,ue(),c.lyricBase&&(c.lyricBase.textContent=""),c.lyricFill&&(c.lyricFill.textContent=""),P==="island"&&(v?((T=c.lyricStage)==null||T.classList.remove("is-collapsed"),(C=c.screen)==null||C.classList.remove("no-lyrics")):((M=c.lyricStage)==null||M.classList.add("is-collapsed"),(b=c.screen)==null||b.classList.add("no-lyrics")));return}P==="island"&&((F=c.lyricStage)==null||F.classList.remove("is-collapsed"),(V=c.screen)==null||V.classList.remove("no-lyrics")),Gt=!0;const y=a!==ht;(y||h!==jt||e)&&(ht=a,He=o,Ge=d,qe=f,le=performance.now(),jt=h,ue(),c.lyricBase&&(c.lyricBase.textContent=a),c.lyricFill&&(c.lyricFill.textContent=a),va(o,d,f),y&&c.lyricWrap&&I(c.lyricWrap,{opacity:[0,1],y:[12,0]},{duration:.42,ease:[.22,1,.36,1]}))}function xa(){Jt!==null&&(window.clearTimeout(Jt),Jt=null)}function si(t){xa(),Jt=window.setTimeout(()=>{R===t&&t.readyState===WebSocket.OPEN&&t.close()},sl)}function pl(t){let e;try{e=JSON.parse(t)}catch{return}switch(e.type){case"ping":break;case"init_state":if(Array.isArray(e.apps)){nt.clear();for(const s of e.apps)nt.set(s.id,{...s})}Dt=e.lyrics?{...e.lyrics}:null,oe=performance.now(),e.theme&&me(e.theme)!==P?ti(e.theme):re?(ga(Array.from(nt.values())),ze(e.lyrics||null,!0)):de(e.theme||P);break;case"theme_update":e.theme&&ti(e.theme);break;case"app_badge":ul(e.app_id,e.unread,!!e.trigger_island);break;case"lyric_update":ze(e,!1);break}}function Ze(){if(xt!==null&&(window.clearTimeout(xt),xt=null),R&&(R.readyState===WebSocket.OPEN||R.readyState===WebSocket.CONNECTING))return;const t=location.protocol==="https:"?"wss:":"ws:",e=location.host||"127.0.0.1:8765",s=`${t}//${e}/ws`;let i;try{i=new WebSocket(s)}catch{ii();return}R=i,i.addEventListener("open",()=>{R===i&&(Bt=1500,si(i))}),i.addEventListener("message",a=>{R===i&&(si(i),pl(a.data))}),i.addEventListener("close",()=>{R===i&&(xa(),R=null,ii())}),i.addEventListener("error",()=>{R===i&&i.close()})}function ii(){if(xt!==null)return;const t=Bt;Bt=Math.min(5e3,Math.round(Bt*1.5)),xt=window.setTimeout(()=>{xt=null,Ze()},t)}function ml(){for(const t of nl)nt.set(t.id,{...t});de("island"),ha(),window.addEventListener("resize",()=>{if(pa(),Gt&&ht){const t=le>0?Math.max(0,Math.round(performance.now()-le)):0;va(Math.max(0,He-t),Ge,qe+t)}}),document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")if(P==="lange"&&da(w),R&&R.readyState===WebSocket.OPEN)try{R.send("sync")}catch{R.close()}else Bt=1500,Ze()}),Ze()}ml();
