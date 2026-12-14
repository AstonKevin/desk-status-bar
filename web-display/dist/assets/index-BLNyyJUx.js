(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))i(n);new MutationObserver(n=>{for(const a of n)if(a.type==="childList")for(const r of a.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&i(r)}).observe(document,{childList:!0,subtree:!0});function s(n){const a={};return n.integrity&&(a.integrity=n.integrity),n.referrerPolicy&&(a.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?a.credentials="include":n.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function i(n){if(n.ep)return;n.ep=!0;const a=s(n);fetch(n.href,a)}})();function wn(e,t){e.indexOf(t)===-1&&e.push(t)}function Xe(e,t){const s=e.indexOf(t);s>-1&&e.splice(s,1)}const rt=(e,t,s)=>s>t?t:s<e?e:s;let he=()=>{};const ot={},ni=e=>/^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e),Tn=e=>typeof e=="object"&&e!==null,ai=e=>/^0[^.\s]+$/u.test(e);function ri(e){let t;return()=>(t===void 0&&(t=e()),t)}const wt=e=>e,je=(...e)=>e.reduce((t,s)=>i=>s(t(i))),Ye=(e,t,s)=>{const i=t-e;return i?(s-e)/i:1};class oi{constructor(){this.subscriptions=[]}add(t){return wn(this.subscriptions,t),()=>Xe(this.subscriptions,t)}notify(t,s,i){const n=this.subscriptions.length;if(n)if(n===1)this.subscriptions[0](t,s,i);else for(let a=0;a<n;a++){const r=this.subscriptions[a];r&&r(t,s,i)}}getSize(){return this.subscriptions.length}clear(){this.subscriptions.length=0}}const q=e=>e*1e3,W=e=>e/1e3,li=(e,t)=>t?e*(1e3/t):0,Sn=(e,t,s)=>{const i=t-e;return((s-e)%i+i)%i+e},ci=(e,t,s)=>(((1-3*s+3*t)*e+(3*s-6*t))*e+3*t)*e,An=1e-7,Mn=12;function Cn(e,t,s,i,n){let a,r,o=0;do r=t+(s-t)/2,a=ci(r,i,n)-e,a>0?s=r:t=r;while(Math.abs(a)>An&&++o<Mn);return r}function Kt(e,t,s,i){if(e===t&&s===i)return wt;const n=a=>Cn(a,0,1,e,s);return a=>a===0||a===1?a:ci(n(a),t,i)}const di=e=>t=>t<=.5?e(2*t)/2:(2-e(2*(1-t)))/2,Ze=e=>t=>1-e(1-t),ui=Kt(.33,1.53,.69,.99),Qe=Ze(ui),fi=di(Qe),hi=e=>e>=1?1:(e*=2)<1?.5*Qe(e):.5*(2-Math.pow(2,-10*(e-1))),Je=e=>1-Math.sin(Math.acos(e)),Fn=Ze(Je),pi=di(Je),Vn=Kt(.42,0,1,1),En=Kt(0,0,.58,1),mi=Kt(.42,0,.58,1),gi=e=>Array.isArray(e)&&typeof e[0]!="number";function yi(e,t){return gi(e)?e[Sn(0,e.length,t)]:e}const vi=e=>Array.isArray(e)&&typeof e[0]=="number",Ln={linear:wt,easeIn:Vn,easeInOut:mi,easeOut:En,circIn:Je,circInOut:pi,circOut:Fn,backIn:Qe,backInOut:fi,backOut:ui,anticipate:hi},$n=e=>typeof e=="string",Ss=e=>{if(vi(e)){he(e.length===4);const[t,s,i,n]=e;return Kt(t,s,i,n)}else if($n(e))return Ln[e];return e},zt=["setup","read","resolveKeyframes","preUpdate","update","preRender","render","postRender"];function Dn(e){let t=new Set,s=new Set,i=!1,n=!1;const a=new WeakSet;let r={delta:0,timestamp:0,isProcessing:!1};function o(d){a.has(d)&&(c.schedule(d),e()),d(r)}const c={schedule:(d,l=!1,u=!1)=>{const p=u&&i?t:s;return l&&a.add(d),p.add(d),d},cancel:d=>{s.delete(d),a.delete(d)},process:d=>{if(r=d,i){n=!0;return}i=!0;const l=t;t=s,s=l,t.forEach(o),t.clear(),i=!1,n&&(n=!1,c.process(d))}};return c}const Pn=40;function xi(e,t){let s=!1,i=!0;const n={delta:0,timestamp:0,isProcessing:!1},a=()=>s=!0,r=zt.reduce((M,w)=>(M[w]=Dn(a),M),{}),{setup:o,read:c,resolveKeyframes:d,preUpdate:l,update:u,preRender:h,render:p,postRender:x}=r,v=()=>{const M=ot.useManualTiming,w=M?n.timestamp:performance.now();s=!1,M||(n.delta=i?1e3/60:Math.max(Math.min(w-n.timestamp,Pn),1)),n.timestamp=w,n.isProcessing=!0,o.process(n),c.process(n),d.process(n),l.process(n),u.process(n),h.process(n),p.process(n),x.process(n),n.isProcessing=!1,s&&t&&(i=!1,e(v))},g=()=>{s=!0,i=!0,n.isProcessing||e(v)};return{schedule:zt.reduce((M,w)=>{const k=r[w];return M[w]=(F,E=!1,T=!1)=>(s||g(),k.schedule(F,E,T)),M},{}),cancel:M=>{for(let w=0;w<zt.length;w++)r[zt[w]].cancel(M)},state:n,steps:r}}const{schedule:j,cancel:we,state:ee}=xi(typeof requestAnimationFrame<"u"?requestAnimationFrame:wt,!0);let Xt;function Rn(){Xt=void 0}const _={now:()=>(Xt===void 0&&_.set(ee.isProcessing||ot.useManualTiming?ee.timestamp:performance.now()),Xt),set:e=>{Xt=e,queueMicrotask(Rn)}},bi=e=>t=>typeof t=="string"&&t.startsWith(e),ki=bi("--"),In=bi("var(--"),ts=e=>In(e)?Bn.test(e.split("/*")[0].trim()):!1,Bn=/var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;function As(e){return typeof e!="string"?!1:e.split("/*")[0].includes("var(--")}const Tt={test:e=>typeof e=="number",parse:parseFloat,transform:e=>e},_t={...Tt,transform:e=>rt(0,1,e)},Ht={...Tt,default:1},Lt=e=>Math.round(e*1e5)/1e5,es=/-?(?:\d+(?:\.\d+)?|\.\d+)/gu;function _n(e){return e==null}const On=/^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,ss=(e,t)=>s=>!!(typeof s=="string"&&On.test(s)&&s.startsWith(e)||t&&!_n(s)&&Object.prototype.hasOwnProperty.call(s,t)),wi=(e,t,s)=>i=>{if(typeof i!="string")return i;const[n,a,r,o]=i.match(es);return{[e]:parseFloat(n),[t]:parseFloat(a),[s]:parseFloat(r),alpha:o!==void 0?parseFloat(o):1}},Nn=e=>rt(0,255,e),ge={...Tt,transform:e=>Math.round(Nn(e))},lt={test:ss("rgb","red"),parse:wi("red","green","blue"),transform:({red:e,green:t,blue:s,alpha:i=1})=>"rgba("+ge.transform(e)+", "+ge.transform(t)+", "+ge.transform(s)+", "+Lt(_t.transform(i))+")"};function Gn(e){let t="",s="",i="",n="";return e.length>5?(t=e.substring(1,3),s=e.substring(3,5),i=e.substring(5,7),n=e.substring(7,9)):(t=e.substring(1,2),s=e.substring(2,3),i=e.substring(3,4),n=e.substring(4,5),t+=t,s+=s,i+=i,n+=n),{red:parseInt(t,16),green:parseInt(s,16),blue:parseInt(i,16),alpha:n?parseInt(n,16)/255:1}}const Te={test:ss("#"),parse:Gn,transform:lt.transform},Wt=e=>({test:t=>typeof t=="string"&&t.endsWith(e)&&t.split(" ").length===1,parse:parseFloat,transform:t=>`${t}${e}`}),et=Wt("deg"),vt=Wt("%"),m=Wt("px"),qn=Wt("vh"),Kn=Wt("vw"),Ms={...vt,parse:e=>vt.parse(e)/100,transform:e=>vt.transform(e*100)},yt={test:ss("hsl","hue"),parse:wi("hue","saturation","lightness"),transform:({hue:e,saturation:t,lightness:s,alpha:i=1})=>"hsla("+Math.round(e)+", "+vt.transform(Lt(t))+", "+vt.transform(Lt(s))+", "+Lt(_t.transform(i))+")"},$={test:e=>lt.test(e)||Te.test(e)||yt.test(e),parse:e=>lt.test(e)?lt.parse(e):yt.test(e)?yt.parse(e):Te.parse(e),transform:e=>typeof e=="string"?e:e.hasOwnProperty("red")?lt.transform(e):yt.transform(e),getAnimatableNone:e=>{const t=$.parse(e);return t.alpha=0,$.transform(t)}},Wn=/(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;function Un(e){var t,s;return isNaN(e)&&typeof e=="string"&&(((t=e.match(es))==null?void 0:t.length)||0)+(((s=e.match(Wn))==null?void 0:s.length)||0)>0}const Ti="number",Si="color",zn="var",Hn="var(",Cs="${}",Xn=/var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;function bt(e){const t=e.toString(),s=[],i={color:[],number:[],var:[]},n=[];let a=0;const o=t.replace(Xn,c=>($.test(c)?(i.color.push(a),n.push(Si),s.push($.parse(c))):c.startsWith(Hn)?(i.var.push(a),n.push(zn),s.push(c)):(i.number.push(a),n.push(Ti),s.push(parseFloat(c))),++a,Cs)).split(Cs);return{values:s,split:o,indexes:i,types:n}}function jn(e){return bt(e).values}function Ai({split:e,types:t}){const s=e.length;return i=>{let n="";for(let a=0;a<s;a++)if(n+=e[a],i[a]!==void 0){const r=t[a];r===Ti?n+=Lt(i[a]):r===Si?n+=$.transform(i[a]):n+=i[a]}return n}}function Yn(e){return Ai(bt(e))}const Zn=e=>typeof e=="number"?0:$.test(e)?$.getAnimatableNone(e):e,Qn=(e,t)=>typeof e=="number"?t!=null&&t.trim().endsWith("/")?e:0:Zn(e);function Jn(e){const t=bt(e);return Ai(t)(t.values.map((i,n)=>Qn(i,t.split[n])))}const U={test:Un,parse:jn,createTransformer:Yn,getAnimatableNone:Jn};function ye(e,t,s){return s<0&&(s+=1),s>1&&(s-=1),s<1/6?e+(t-e)*6*s:s<1/2?t:s<2/3?e+(t-e)*(2/3-s)*6:e}function ta({hue:e,saturation:t,lightness:s,alpha:i}){e/=360,t/=100,s/=100;let n=0,a=0,r=0;if(!t)n=a=r=s;else{const o=s<.5?s*(1+t):s+t-s*t,c=2*s-o;n=ye(c,o,e+1/3),a=ye(c,o,e),r=ye(c,o,e-1/3)}return{red:Math.round(n*255),green:Math.round(a*255),blue:Math.round(r*255),alpha:i}}function se(e,t){return s=>s>0?t:e}const St=(e,t,s)=>e+(t-e)*s,ve=(e,t,s)=>{const i=e*e,n=s*(t*t-i)+i;return n<0?0:Math.sqrt(n)},ea=[Te,lt,yt],sa=e=>ea.find(t=>t.test(e));function Fs(e){const t=sa(e);if(!t)return!1;let s=t.parse(e);return t===yt&&(s=ta(s)),s}const Vs=(e,t)=>{const s=Fs(e),i=Fs(t);if(!s||!i)return se(e,t);const n={...s};return a=>(n.red=ve(s.red,i.red,a),n.green=ve(s.green,i.green,a),n.blue=ve(s.blue,i.blue,a),n.alpha=St(s.alpha,i.alpha,a),lt.transform(n))},Se=new Set(["none","hidden"]);function ia(e,t){return Se.has(e)?s=>s<=0?e:t:s=>s>=1?t:e}function na(e,t){return s=>St(e,t,s)}function is(e){return typeof e=="number"?na:typeof e=="string"?ts(e)?se:$.test(e)?Vs:oa:Array.isArray(e)?Mi:typeof e=="object"?$.test(e)?Vs:aa:se}function Mi(e,t){const s=[...e],i=s.length,n=e.map((a,r)=>is(a)(a,t[r]));return a=>{for(let r=0;r<i;r++)s[r]=n[r](a);return s}}function aa(e,t){const s={...e,...t},i={};for(const n in s)e[n]!==void 0&&t[n]!==void 0&&(i[n]=is(e[n])(e[n],t[n]));return n=>{for(const a in i)s[a]=i[a](n);return s}}function ra(e,t){const s=[],i={color:0,var:0,number:0};for(let n=0;n<t.values.length;n++){const a=t.types[n],r=e.indexes[a][i[a]],o=e.values[r]??0;s[n]=o,i[a]++}return s}const oa=(e,t)=>{const s=U.createTransformer(t),i=bt(e),n=bt(t);return i.indexes.var.length===n.indexes.var.length&&i.indexes.color.length===n.indexes.color.length&&i.indexes.number.length>=n.indexes.number.length?Se.has(e)&&!n.values.length||Se.has(t)&&!i.values.length?ia(e,t):je(Mi(ra(i,n),n.values),s):se(e,t)};function Ci(e,t,s){return typeof e=="number"&&typeof t=="number"&&typeof s=="number"?St(e,t,s):is(e)(e,t)}const la=e=>{const t=({timestamp:s})=>e(s);return{start:(s=!0)=>j.update(t,s),stop:()=>we(t),now:()=>ee.isProcessing?ee.timestamp:_.now()}},Fi=(e,t,s=10)=>{let i="";const n=Math.max(Math.round(t/s),2);for(let a=0;a<n;a++)i+=Math.round(e(a/(n-1))*1e4)/1e4+", ";return`linear(${i.substring(0,i.length-2)})`},ie=2e4;function ns(e){let t=0;const s=50;let i=e.next(t);for(;!i.done&&t<ie;)t+=s,i=e.next(t);return t>=ie?1/0:t}function Vi(e,t=100,s){const i=s({...e,keyframes:[0,t]}),n=Math.min(ns(i),ie);return{type:"keyframes",ease:a=>i.next(n*a).value/t,duration:W(n)}}const L={stiffness:100,damping:10,mass:1,velocity:0,duration:800,bounce:.3,visualDuration:.3,restSpeed:{granular:.01,default:2},restDelta:{granular:.005,default:.5},minDuration:.01,maxDuration:10,minDamping:.05,maxDamping:1};function Ae(e,t){return e*Math.sqrt(1-t*t)}const ca=12;function da(e,t,s){let i=s;for(let n=1;n<ca;n++)i=i-e(i)/t(i);return i}const xe=.001;function ua({duration:e=L.duration,bounce:t=L.bounce,velocity:s=L.velocity,mass:i=L.mass}){let n,a,r=1-t;r=rt(L.minDamping,L.maxDamping,r),e=rt(L.minDuration,L.maxDuration,W(e)),r<1?(n=d=>{const l=d*r,u=l*e,h=l-s,p=Ae(d,r),x=Math.exp(-u);return xe-h/p*x},a=d=>{const u=d*r*e,h=u*s+s,p=Math.pow(r,2)*Math.pow(d,2)*e,x=Math.exp(-u),v=Ae(Math.pow(d,2),r);return(-n(d)+xe>0?-1:1)*((h-p)*x)/v}):(n=d=>{const l=Math.exp(-d*e),u=(d-s)*e+1;return-xe+l*u},a=d=>{const l=Math.exp(-d*e),u=(s-d)*(e*e);return l*u});const o=5/e,c=da(n,a,o);if(e=q(e),isNaN(c))return{stiffness:L.stiffness,damping:L.damping,duration:e};{const d=Math.pow(c,2)*i;return{stiffness:d,damping:r*2*Math.sqrt(i*d),duration:e}}}const fa=["duration","bounce"],ha=["stiffness","damping","mass"];function Es(e,t){return t.some(s=>e[s]!==void 0)}function pa(e){let t={velocity:L.velocity,stiffness:L.stiffness,damping:L.damping,mass:L.mass,isResolvedFromDuration:!1,...e};if(!Es(e,ha)&&Es(e,fa))if(t.velocity=0,e.visualDuration){const s=e.visualDuration,i=2*Math.PI/(s*1.2),n=i*i,a=2*rt(.05,1,1-(e.bounce||0))*Math.sqrt(n);t={...t,mass:L.mass,stiffness:n,damping:a}}else{const s=ua({...e,velocity:0});t={...t,...s,mass:L.mass},t.isResolvedFromDuration=!0}return t}function Ot(e=L.visualDuration,t=L.bounce){const s=typeof e!="object"?{visualDuration:e,keyframes:[0,1],bounce:t}:e;let{restSpeed:i,restDelta:n}=s;const a=s.keyframes[0],r=s.keyframes[s.keyframes.length-1],o={done:!1,value:a},{stiffness:c,damping:d,mass:l,duration:u,velocity:h,isResolvedFromDuration:p}=pa({...s,velocity:-W(s.velocity||0)}),x=h||0,v=d/(2*Math.sqrt(c*l)),g=r-a,y=W(Math.sqrt(c/l)),A=Math.abs(g)<5;i||(i=A?L.restSpeed.granular:L.restSpeed.default),n||(n=A?L.restDelta.granular:L.restDelta.default);let M,w,k,F,E,T;if(v<1)k=Ae(y,v),F=(x+v*y*g)/k,M=b=>{const V=Math.exp(-v*y*b);return r-V*(F*Math.sin(k*b)+g*Math.cos(k*b))},E=v*y*F+g*k,T=v*y*g-F*k,w=b=>Math.exp(-v*y*b)*(E*Math.sin(k*b)+T*Math.cos(k*b));else if(v===1){M=V=>r-Math.exp(-y*V)*(g+(x+y*g)*V);const b=x+y*g;w=V=>Math.exp(-y*V)*(y*b*V-x)}else{const b=y*Math.sqrt(v*v-1);M=N=>{const Y=Math.exp(-v*y*N),Z=Math.min(b*N,300);return r-Y*((x+v*y*g)*Math.sinh(Z)+b*g*Math.cosh(Z))/b};const V=(x+v*y*g)/b,O=v*y*V-g*b,z=v*y*g-V*b;w=N=>{const Y=Math.exp(-v*y*N),Z=Math.min(b*N,300);return Y*(O*Math.sinh(Z)+z*Math.cosh(Z))}}const C={calculatedDuration:p&&u||null,velocity:b=>q(w(b)),next:b=>{if(!p&&v<1){const O=Math.exp(-v*y*b),z=Math.sin(k*b),N=Math.cos(k*b),Y=r-O*(F*z+g*N),Z=q(O*(E*z+T*N));return o.done=Math.abs(Z)<=i&&Math.abs(r-Y)<=n,o.value=o.done?r:Y,o}const V=M(b);if(p)o.done=b>=u;else{const O=q(w(b));o.done=Math.abs(O)<=i&&Math.abs(r-V)<=n}return o.value=o.done?r:V,o},toString:()=>{const b=Math.min(ns(C),ie),V=Fi(O=>C.next(b*O).value,b,30);return b+"ms "+V},toTransition:()=>{}};return C}Ot.applyToOptions=e=>{const t=Vi(e,100,Ot);return e.ease=t.ease,e.duration=q(t.duration),e.type="keyframes",e};const ma=5;function Ei(e,t,s){const i=Math.max(t-ma,0);return li(s-e(i),t-i)}function Me({keyframes:e,velocity:t=0,power:s=.8,timeConstant:i=325,bounceDamping:n=10,bounceStiffness:a=500,modifyTarget:r,min:o,max:c,restDelta:d=.5,restSpeed:l}){const u=e[0],h={done:!1,value:u},p=T=>o!==void 0&&T<o||c!==void 0&&T>c,x=T=>o===void 0?c:c===void 0||Math.abs(o-T)<Math.abs(c-T)?o:c;let v=s*t;const g=u+v,y=r===void 0?g:r(g);y!==g&&(v=y-u);const A=T=>-v*Math.exp(-T/i),M=T=>y+A(T),w=T=>{const C=A(T),b=M(T);h.done=Math.abs(C)<=d,h.value=h.done?y:b};let k,F;const E=T=>{p(h.value)&&(k=T,F=Ot({keyframes:[h.value,x(h.value)],velocity:Ei(M,T,h.value),damping:n,stiffness:a,restDelta:d,restSpeed:l}))};return E(0),{calculatedDuration:null,next:T=>{let C=!1;return!F&&k===void 0&&(C=!0,w(T),E(T)),k!==void 0&&T>=k?F.next(T-k):(!C&&w(T),h)}}}function ga(e,t,s){const i=[],n=s||ot.mix||Ci,a=e.length-1;for(let r=0;r<a;r++){let o=n(e[r],e[r+1]);if(t){const c=Array.isArray(t)?t[r]||wt:t;o=je(c,o)}i.push(o)}return i}function ya(e,t,{clamp:s=!0,ease:i,mixer:n}={}){const a=e.length;if(he(a===t.length),a===1)return()=>t[0];if(a===2&&t[0]===t[1])return()=>t[1];const r=e[0]===e[1];e[0]>e[a-1]&&(e=[...e].reverse(),t=[...t].reverse());const o=ga(t,i,n),c=o.length,d=l=>{if(r&&l<e[0])return t[0];let u=0;if(c>1)for(;u<e.length-2&&!(l<e[u+1]);u++);const h=Ye(e[u],e[u+1],l);return o[u](h)};return s?l=>d(rt(e[0],e[a-1],l)):d}function Li(e,t){const s=e[e.length-1];for(let i=1;i<=t;i++){const n=Ye(0,t,i);e.push(St(s,1,n))}}function $i(e){const t=[0];return Li(t,e.length-1),t}function va(e,t){return e.map(s=>s*t)}function xa(e,t){return e.map(()=>t||mi).splice(0,e.length-1)}function $t({duration:e=300,keyframes:t,times:s,ease:i="easeInOut"}){const n=gi(i)?i.map(Ss):Ss(i),a={done:!1,value:t[0]},r=va(s&&s.length===t.length?s:$i(t),e),o=ya(r,t,{ease:Array.isArray(n)?n:xa(t,n)});return{calculatedDuration:e,next:c=>(a.value=o(c),a.done=c>=e,a)}}const ba=e=>e!==null;function pe(e,{repeat:t,repeatType:s="loop"},i,n=1){const a=e.filter(ba),o=n<0||t&&s!=="loop"&&t%2===1?0:a.length-1;return!o||i===void 0?a[o]:i}const ka={decay:Me,inertia:Me,tween:$t,keyframes:$t,spring:Ot};function Di(e){typeof e.type=="string"&&(e.type=ka[e.type])}class as{constructor(){this.updateFinished()}get finished(){return this._finished}updateFinished(){this._finished=new Promise(t=>{this.resolve=t})}notifyFinished(){this.resolve()}then(t,s){return this.finished.then(t,s)}}const wa=e=>e/100;class ne extends as{constructor(t){super(),this.state="idle",this.startTime=null,this.isStopped=!1,this.currentTime=0,this.holdTime=null,this.playbackSpeed=1,this.delayState={done:!1,value:void 0},this.stop=()=>{var i,n;const{motionValue:s}=this.options;s&&s.updatedAt!==_.now()&&this.tick(_.now()),this.isStopped=!0,this.state!=="idle"&&(this.teardown(),(n=(i=this.options).onStop)==null||n.call(i))},this.options=t,this.initAnimation(),this.play(),t.autoplay===!1&&this.pause()}initAnimation(){const{options:t}=this;Di(t);const{type:s=$t,repeat:i=0,repeatDelay:n=0,repeatType:a,velocity:r=0}=t;let{keyframes:o}=t;const c=s||$t;c!==$t&&typeof o[0]!="number"&&(this.mixKeyframes=je(wa,Ci(o[0],o[1])),o=[0,100]);const d=c({...t,keyframes:o});a==="mirror"&&(this.mirroredGenerator=c({...t,keyframes:[...o].reverse(),velocity:-r})),d.calculatedDuration===null&&(d.calculatedDuration=ns(d));const{calculatedDuration:l}=d;this.calculatedDuration=l,this.resolvedDuration=l+n,this.totalDuration=this.resolvedDuration*(i+1)-n,this.generator=d}updateTime(t){const s=Math.round(t-this.startTime)*this.playbackSpeed;this.holdTime!==null?this.currentTime=this.holdTime:this.currentTime=s}tick(t,s=!1){const{generator:i,totalDuration:n,mixKeyframes:a,mirroredGenerator:r,resolvedDuration:o,calculatedDuration:c}=this;if(this.startTime===null)return i.next(0);const{delay:d=0,keyframes:l,repeat:u,repeatType:h,repeatDelay:p,type:x,onUpdate:v,finalKeyframe:g}=this.options;this.speed>0?this.startTime=Math.min(this.startTime,t):this.speed<0&&(this.startTime=Math.min(t-n/this.speed,this.startTime)),s?this.currentTime=t:this.updateTime(t);const y=this.currentTime-d*(this.playbackSpeed>=0?1:-1),A=this.playbackSpeed>=0?y<0:y>n;this.currentTime=Math.max(y,0),this.state==="finished"&&this.holdTime===null&&(this.currentTime=n);let M=this.currentTime,w=i;if(u){const T=Math.min(this.currentTime,n)/o;let C=Math.floor(T),b=T%1;!b&&T>=1&&(b=1),b===1&&C--,C=Math.min(C,u+1),!!(C%2)&&(h==="reverse"?(b=1-b,p&&(b-=p/o)):h==="mirror"&&(w=r)),M=rt(0,1,b)*o}let k;A?(this.delayState.value=l[0],k=this.delayState):k=w.next(M),a&&!A&&(k.value=a(k.value));let{done:F}=k;!A&&c!==null&&(F=this.playbackSpeed>=0?this.currentTime>=n:this.currentTime<=0);const E=this.holdTime===null&&(this.state==="finished"||this.state==="running"&&F);return E&&x!==Me&&(k.value=pe(l,this.options,g,this.speed)),v&&v(k.value),E&&this.finish(),k}then(t,s){return this.finished.then(t,s)}get duration(){return W(this.calculatedDuration)}get iterationDuration(){const{delay:t=0}=this.options||{};return this.duration+W(t)}get time(){return W(this.currentTime)}set time(t){t=q(t),this.currentTime=t,this.startTime===null||this.holdTime!==null||this.playbackSpeed===0?this.holdTime=t:this.driver&&(this.startTime=this.driver.now()-t/this.playbackSpeed),this.driver?this.driver.start(!1):(this.startTime=0,this.state="paused",this.holdTime=t,this.tick(t))}getGeneratorVelocity(){const t=this.currentTime;if(t<=0)return this.options.velocity||0;if(this.generator.velocity)return this.generator.velocity(t);const s=this.generator.next(t).value;return Ei(i=>this.generator.next(i).value,t,s)}get speed(){return this.playbackSpeed}set speed(t){const s=this.playbackSpeed!==t;s&&this.driver&&this.updateTime(_.now()),this.playbackSpeed=t,s&&this.driver&&(this.time=W(this.currentTime))}play(){var n,a;if(this.isStopped)return;const{driver:t=la,startTime:s}=this.options;this.driver||(this.driver=t(r=>this.tick(r))),(a=(n=this.options).onPlay)==null||a.call(n);const i=this.driver.now();this.state==="finished"?(this.updateFinished(),this.startTime=i):this.holdTime!==null?this.startTime=i-this.holdTime:this.startTime||(this.startTime=s??i),this.state==="finished"&&this.speed<0&&(this.startTime+=this.calculatedDuration),this.holdTime=null,this.state="running",this.driver.start()}pause(){this.state="paused",this.updateTime(_.now()),this.holdTime=this.currentTime}complete(){this.state!=="running"&&this.play(),this.state="finished",this.holdTime=null}finish(){var t,s;this.notifyFinished(),this.teardown(),this.state="finished",(s=(t=this.options).onComplete)==null||s.call(t)}cancel(){var t,s;this.holdTime=null,this.startTime=0,this.tick(0),this.teardown(),(s=(t=this.options).onCancel)==null||s.call(t)}teardown(){this.state="idle",this.stopDriver(),this.startTime=this.holdTime=null}stopDriver(){this.driver&&(this.driver.stop(),this.driver=void 0)}sample(t){return this.startTime=0,this.tick(t,!0)}attachTimeline(t){var s;return this.options.allowFlatten&&(this.options.type="keyframes",this.options.ease="linear",this.initAnimation()),(s=this.driver)==null||s.stop(),t.observe(this)}}function Ta(e){for(let t=1;t<e.length;t++)e[t]??(e[t]=e[t-1])}const ct=e=>e*180/Math.PI,Ce=e=>{const t=ct(Math.atan2(e[1],e[0]));return Fe(t)},Sa={x:4,y:5,translateX:4,translateY:5,scaleX:0,scaleY:3,scale:e=>(Math.abs(e[0])+Math.abs(e[3]))/2,rotate:Ce,rotateZ:Ce,skewX:e=>ct(Math.atan(e[1])),skewY:e=>ct(Math.atan(e[2])),skew:e=>(Math.abs(e[1])+Math.abs(e[2]))/2},Fe=e=>(e=e%360,e<0&&(e+=360),e),Ls=Ce,$s=e=>Math.sqrt(e[0]*e[0]+e[1]*e[1]),Ds=e=>Math.sqrt(e[4]*e[4]+e[5]*e[5]),Aa={x:12,y:13,z:14,translateX:12,translateY:13,translateZ:14,scaleX:$s,scaleY:Ds,scale:e=>($s(e)+Ds(e))/2,rotateX:e=>Fe(ct(Math.atan2(e[6],e[5]))),rotateY:e=>Fe(ct(Math.atan2(-e[2],e[0]))),rotateZ:Ls,rotate:Ls,skewX:e=>ct(Math.atan(e[4])),skewY:e=>ct(Math.atan(e[1])),skew:e=>(Math.abs(e[1])+Math.abs(e[4]))/2};function Ve(e){return e.includes("scale")?1:0}function Ee(e,t){if(!e||e==="none")return Ve(t);const s=e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);let i,n;if(s)i=Aa,n=s;else{const o=e.match(/^matrix\(([-\d.e\s,]+)\)$/u);i=Sa,n=o}if(!n)return Ve(t);const a=i[t],r=n[1].split(",").map(Ca);return typeof a=="function"?a(r):r[a]}const Ma=(e,t)=>{const{transform:s="none"}=getComputedStyle(e);return Ee(s,t)};function Ca(e){return parseFloat(e.trim())}const At=["transformPerspective","x","y","z","translateX","translateY","translateZ","scale","scaleX","scaleY","rotate","rotateX","rotateY","rotateZ","skew","skewX","skewY"],Mt=new Set([...At,"pathRotation"]),Ps=e=>e===Tt||e===m,Fa=new Set(["x","y","z"]),Va=At.filter(e=>!Fa.has(e));function Ea(e){const t=[];return Va.forEach(s=>{const i=e.getValue(s);i!==void 0&&(t.push([s,i.get()]),i.set(s.startsWith("scale")?1:0))}),t}const nt={width:({x:e},{paddingLeft:t="0",paddingRight:s="0",boxSizing:i})=>{const n=e.max-e.min;return i==="border-box"?n:n-parseFloat(t)-parseFloat(s)},height:({y:e},{paddingTop:t="0",paddingBottom:s="0",boxSizing:i})=>{const n=e.max-e.min;return i==="border-box"?n:n-parseFloat(t)-parseFloat(s)},top:(e,{top:t})=>parseFloat(t),left:(e,{left:t})=>parseFloat(t),bottom:({y:e},{top:t})=>parseFloat(t)+(e.max-e.min),right:({x:e},{left:t})=>parseFloat(t)+(e.max-e.min),x:(e,{transform:t})=>Ee(t,"x"),y:(e,{transform:t})=>Ee(t,"y")};nt.translateX=nt.x;nt.translateY=nt.y;const ut=new Set;let Le=!1,$e=!1,De=!1;function Pi(){if($e){const e=Array.from(ut).filter(i=>i.needsMeasurement),t=new Set(e.map(i=>i.element)),s=new Map;t.forEach(i=>{const n=Ea(i);n.length&&(s.set(i,n),i.render())}),e.forEach(i=>i.measureInitialState()),t.forEach(i=>{i.render();const n=s.get(i);n&&n.forEach(([a,r])=>{var o;(o=i.getValue(a))==null||o.set(r)})}),e.forEach(i=>i.measureEndState()),e.forEach(i=>{i.suspendedScrollY!==void 0&&window.scrollTo(0,i.suspendedScrollY)})}$e=!1,Le=!1,ut.forEach(e=>e.complete(De)),ut.clear()}function Ri(){ut.forEach(e=>{e.readKeyframes(),e.needsMeasurement&&($e=!0)})}function La(){De=!0,Ri(),Pi(),De=!1}class rs{constructor(t,s,i,n,a,r=!1){this.state="pending",this.isAsync=!1,this.needsMeasurement=!1,this.unresolvedKeyframes=[...t],this.onComplete=s,this.name=i,this.motionValue=n,this.element=a,this.isAsync=r}scheduleResolve(){this.state="scheduled",this.isAsync?(ut.add(this),Le||(Le=!0,j.read(Ri),j.resolveKeyframes(Pi))):(this.readKeyframes(),this.complete())}readKeyframes(){const{unresolvedKeyframes:t,name:s,element:i,motionValue:n}=this;if(t[0]===null){const a=n==null?void 0:n.get(),r=t[t.length-1];if(a!==void 0)t[0]=a;else if(i&&s){const o=i.readValue(s,r);o!=null&&(t[0]=o)}t[0]===void 0&&(t[0]=r),n&&a===void 0&&n.set(t[0])}Ta(t)}setFinalKeyframe(){}measureInitialState(){}renderEndStyles(){}measureEndState(){}complete(t=!1){this.state="complete",this.onComplete(this.unresolvedKeyframes,this.finalKeyframe,t),ut.delete(this)}cancel(){this.state==="scheduled"&&(ut.delete(this),this.state="pending")}resume(){this.state==="pending"&&this.scheduleResolve()}}const $a=e=>e.startsWith("--");function Ii(e,t,s){$a(t)?e.style.setProperty(t,s):e.style[t]=s}const Da={};function Bi(e,t){const s=ri(e);return()=>Da[t]??s()}const Pa=Bi(()=>window.ScrollTimeline!==void 0,"scrollTimeline"),_i=Bi(()=>{try{document.createElement("div").animate({opacity:0},{easing:"linear(0, 1)"})}catch{return!1}return!0},"linearEasing"),Et=([e,t,s,i])=>`cubic-bezier(${e}, ${t}, ${s}, ${i})`,Rs={linear:"linear",ease:"ease",easeIn:"ease-in",easeOut:"ease-out",easeInOut:"ease-in-out",circIn:Et([0,.65,.55,1]),circOut:Et([.55,0,1,.45]),backIn:Et([.31,.01,.66,-.59]),backOut:Et([.33,1.53,.69,.99])};function Oi(e,t){if(e)return typeof e=="function"?_i()?Fi(e,t):"ease-out":vi(e)?Et(e):Array.isArray(e)?e.map(s=>Oi(s,t)||Rs.easeOut):Rs[e]}function Ra(e,t,s,{delay:i=0,duration:n=300,repeat:a=0,repeatType:r="loop",ease:o="easeOut",times:c}={},d=void 0){const l={[t]:s};c&&(l.offset=c);const u=Oi(o,n);Array.isArray(u)&&(l.easing=u);const h={delay:i,duration:n,easing:Array.isArray(u)?"linear":u,fill:"both",iterations:a+1,direction:r==="reverse"?"alternate":"normal"};return d&&(h.pseudoElement=d),e.animate(l,h)}function os(e){return typeof e=="function"&&"applyToOptions"in e}function Ia({type:e,...t}){return os(e)&&_i()?e.applyToOptions(t):(t.duration??(t.duration=300),t.ease??(t.ease="easeOut"),t)}class Ni extends as{constructor(t){if(super(),this.finishedTime=null,this.isStopped=!1,this.manualStartTime=null,!t)return;const{element:s,name:i,keyframes:n,pseudoElement:a,allowFlatten:r=!1,finalKeyframe:o,onComplete:c}=t;this.isPseudoElement=!!a,this.allowFlatten=r,this.options=t,he(typeof t.type!="string");const d=Ia(t);this.animation=Ra(s,i,n,d,a),d.autoplay===!1&&this.animation.pause(),this.animation.onfinish=()=>{if(this.finishedTime=this.time,!a){const l=pe(n,this.options,o,this.speed);this.updateMotionValue&&this.updateMotionValue(l),Ii(s,i,l),this.animation.cancel()}c==null||c(),this.notifyFinished()}}play(){this.isStopped||(this.manualStartTime=null,this.animation.play(),this.state==="finished"&&this.updateFinished())}pause(){this.animation.pause()}complete(){var t,s;(s=(t=this.animation).finish)==null||s.call(t)}cancel(){try{this.animation.cancel()}catch{}}stop(){if(this.isStopped)return;this.isStopped=!0;const{state:t}=this;t==="idle"||t==="finished"||(this.updateMotionValue?this.updateMotionValue():this.commitStyles(),this.isPseudoElement||this.cancel())}commitStyles(){var s,i,n;const t=(s=this.options)==null?void 0:s.element;!this.isPseudoElement&&(t!=null&&t.isConnected)&&((n=(i=this.animation).commitStyles)==null||n.call(i))}get duration(){var s,i;const t=((i=(s=this.animation.effect)==null?void 0:s.getComputedTiming)==null?void 0:i.call(s).duration)||0;return W(Number(t))}get iterationDuration(){const{delay:t=0}=this.options||{};return this.duration+W(t)}get time(){return W(Number(this.animation.currentTime)||0)}set time(t){const s=this.finishedTime!==null;this.manualStartTime=null,this.finishedTime=null,this.animation.currentTime=q(t),s&&this.animation.pause()}get speed(){return this.animation.playbackRate}set speed(t){t<0&&(this.finishedTime=null),this.animation.playbackRate=t}get state(){return this.finishedTime!==null?"finished":this.animation.playState}get startTime(){return this.manualStartTime??Number(this.animation.startTime)}set startTime(t){this.manualStartTime=this.animation.startTime=t}attachTimeline({timeline:t,rangeStart:s,rangeEnd:i,observe:n}){var a;return this.allowFlatten&&((a=this.animation.effect)==null||a.updateTiming({easing:"linear"})),this.animation.onfinish=null,t&&Pa()?(this.animation.timeline=t,s&&(this.animation.rangeStart=s),i&&(this.animation.rangeEnd=i),wt):n(this)}}const Gi={anticipate:hi,backInOut:fi,circInOut:pi};function Ba(e){return e in Gi}function _a(e){typeof e.ease=="string"&&Ba(e.ease)&&(e.ease=Gi[e.ease])}const be=10;class Oa extends Ni{constructor(t){_a(t),Di(t),super(t),t.startTime!==void 0&&t.autoplay!==!1&&(this.startTime=t.startTime),this.options=t}updateMotionValue(t){const{motionValue:s,onUpdate:i,onComplete:n,element:a,...r}=this.options;if(!s)return;if(t!==void 0){s.set(t);return}const o=new ne({...r,autoplay:!1}),c=Math.max(be,_.now()-this.startTime),d=rt(0,be,c-be),l=o.sample(c).value,{name:u}=this.options;a&&u&&Ii(a,u,l),s.setWithVelocity(o.sample(Math.max(0,c-d)).value,l,d),o.stop()}}const Is=(e,t)=>t==="zIndex"?!1:!!(typeof e=="number"||Array.isArray(e)||typeof e=="string"&&(U.test(e)||e==="0")&&!e.startsWith("url("));function Na(e){const t=e[0];if(e.length===1)return!0;for(let s=0;s<e.length;s++)if(e[s]!==t)return!0}function Ga(e,t,s,i){const n=e[0];if(n===null)return!1;if(t==="display"||t==="visibility")return!0;const a=e[e.length-1],r=Is(n,t),o=Is(a,t);return!r||!o?!1:Na(e)||(s==="spring"||os(s))&&i}function Pe(e){e.duration=0,e.type="keyframes"}const qi=new Set(["opacity","clipPath","filter","transform","backgroundColor"]),qa=/^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;function Ka(e){for(let t=0;t<e.length;t++)if(typeof e[t]=="string"&&qa.test(e[t]))return!0;return!1}const Wa=new Set(["color","backgroundColor","outlineColor","fill","stroke","borderColor","borderTopColor","borderRightColor","borderBottomColor","borderLeftColor"]),Ua=ri(()=>Object.hasOwnProperty.call(Element.prototype,"animate"));function za(e){var u;const{motionValue:t,name:s,repeatDelay:i,repeatType:n,damping:a,type:r,keyframes:o}=e,c=(u=t==null?void 0:t.owner)==null?void 0:u.current;if(!(c instanceof HTMLElement)&&!(c instanceof SVGElement))return!1;const{onUpdate:d,transformTemplate:l}=t.owner.getProps();return Ua()&&s&&(qi.has(s)||Wa.has(s)&&Ka(o))&&(s!=="transform"||!l)&&!d&&!i&&n!=="mirror"&&a!==0&&r!=="inertia"}const Ha=40;class Xa extends as{constructor({autoplay:t=!0,delay:s=0,type:i="keyframes",repeat:n=0,repeatDelay:a=0,repeatType:r="loop",keyframes:o,name:c,motionValue:d,element:l,...u}){var x;super(),this.stop=()=>{var v,g;this._animation&&(this._animation.stop(),(v=this.stopTimeline)==null||v.call(this)),(g=this.keyframeResolver)==null||g.cancel()},this.createdAt=_.now();const h={autoplay:t,delay:s,type:i,repeat:n,repeatDelay:a,repeatType:r,name:c,motionValue:d,element:l,...u},p=(l==null?void 0:l.KeyframeResolver)||rs;this.keyframeResolver=new p(o,(v,g,y)=>this.onKeyframesResolved(v,g,h,!y),c,d,l),(x=this.keyframeResolver)==null||x.scheduleResolve()}onKeyframesResolved(t,s,i,n){var y,A;this.keyframeResolver=void 0;const{name:a,type:r,velocity:o,delay:c,isHandoff:d,onUpdate:l}=i;this.resolvedAt=_.now();let u=!0;Ga(t,a,r,o)||(u=!1,(ot.instantAnimations||!c)&&(l==null||l(pe(t,i,s))),t[0]=t[t.length-1],Pe(i),i.repeat=0);const p={startTime:n?this.resolvedAt?this.resolvedAt-this.createdAt>Ha?this.resolvedAt:this.createdAt:this.createdAt:void 0,finalKeyframe:s,...i,keyframes:t},x=u&&!d&&za(p),v=(A=(y=p.motionValue)==null?void 0:y.owner)==null?void 0:A.current;let g;if(x)try{g=new Oa({...p,element:v})}catch{g=new ne(p)}else g=new ne(p);g.finished.then(()=>{this.notifyFinished()}).catch(wt),this.pendingTimeline&&(this.stopTimeline=g.attachTimeline(this.pendingTimeline),this.pendingTimeline=void 0),this._animation=g}get finished(){return this._animation?this.animation.finished:this._finished}then(t,s){return this.finished.finally(t).then(()=>{})}get animation(){var t;return this._animation||((t=this.keyframeResolver)==null||t.resume(),La()),this._animation}get duration(){return this.animation.duration}get iterationDuration(){return this.animation.iterationDuration}get time(){return this.animation.time}set time(t){this.animation.time=t}get speed(){return this.animation.speed}get state(){return this.animation.state}set speed(t){this.animation.speed=t}get startTime(){return this.animation.startTime}attachTimeline(t){return this._animation?this.stopTimeline=this.animation.attachTimeline(t):this.pendingTimeline=t,()=>this.stop()}play(){this.animation.play()}pause(){this.animation.pause()}complete(){this.animation.complete()}cancel(){var t;this._animation&&this.animation.cancel(),(t=this.keyframeResolver)==null||t.cancel()}}class ja{constructor(t){this.stop=()=>this.runAll("stop"),this.animations=t.filter(Boolean)}get finished(){return Promise.all(this.animations.map(t=>t.finished))}getAll(t){return this.animations[0][t]}setAll(t,s){for(let i=0;i<this.animations.length;i++)this.animations[i][t]=s}attachTimeline(t){const s=this.animations.map(i=>i.attachTimeline(t));return()=>{s.forEach((i,n)=>{i&&i(),this.animations[n].stop()})}}get time(){return this.getAll("time")}set time(t){this.setAll("time",t)}get speed(){return this.getAll("speed")}set speed(t){this.setAll("speed",t)}get state(){return this.getAll("state")}get startTime(){return this.getAll("startTime")}get duration(){return Bs(this.animations,"duration")}get iterationDuration(){return Bs(this.animations,"iterationDuration")}runAll(t){this.animations.forEach(s=>s[t]())}play(){this.runAll("play")}pause(){this.runAll("pause")}cancel(){this.runAll("cancel")}complete(){this.runAll("complete")}}function Bs(e,t){let s=0;for(let i=0;i<e.length;i++){const n=e[i][t];n!==null&&n>s&&(s=n)}return s}class Ya extends ja{then(t,s){return this.finished.finally(t).then(()=>{})}}const _s=30,Za=e=>!isNaN(parseFloat(e));class Qa{constructor(t,s={}){this.canTrackVelocity=null,this.events={},this.updateAndNotify=i=>{var a;const n=_.now();if(this.updatedAt!==n&&this.setPrevFrameValue(),this.prev=this.current,this.setCurrent(i),this.current!==this.prev&&((a=this.events.change)==null||a.notify(this.current),this.dependents))for(const r of this.dependents)r.dirty()},this.hasAnimated=!1,this.setCurrent(t),this.owner=s.owner}setCurrent(t){this.current=t,this.updatedAt=_.now(),this.canTrackVelocity===null&&t!==void 0&&(this.canTrackVelocity=Za(this.current))}setPrevFrameValue(t=this.current){this.prevFrameValue=t,this.prevUpdatedAt=this.updatedAt}onChange(t){return this.on("change",t)}on(t,s){this.events[t]||(this.events[t]=new oi);const i=this.events[t].add(s);return t==="change"?()=>{i(),j.read(()=>{this.events.change.getSize()||this.stop()})}:i}clearListeners(){for(const t in this.events)this.events[t].clear()}attach(t,s){this.passiveEffect=t,this.stopPassiveEffect=s}set(t){this.passiveEffect?this.passiveEffect(t,this.updateAndNotify):this.updateAndNotify(t)}setWithVelocity(t,s,i){this.set(s),this.prev=void 0,this.prevFrameValue=t,this.prevUpdatedAt=this.updatedAt-i}jump(t,s=!0){this.updateAndNotify(t),this.prev=t,this.prevUpdatedAt=this.prevFrameValue=void 0,s&&this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}dirty(){var t;(t=this.events.change)==null||t.notify(this.current)}addDependent(t){this.dependents||(this.dependents=new Set),this.dependents.add(t)}removeDependent(t){this.dependents&&this.dependents.delete(t)}get(){return this.current}getPrevious(){return this.prev}getVelocity(){const t=_.now();if(!this.canTrackVelocity||this.prevFrameValue===void 0||t-this.updatedAt>_s)return 0;const s=Math.min(this.updatedAt-this.prevUpdatedAt,_s);return li(parseFloat(this.current)-parseFloat(this.prevFrameValue),s)}start(t){return this.stop(),new Promise(s=>{this.hasAnimated=!0,this.animation=t(s),this.events.animationStart&&this.events.animationStart.notify()}).then(()=>{this.events.animationComplete&&this.events.animationComplete.notify(),this.clearAnimation()})}stop(){this.animation&&(this.animation.stop(),this.events.animationCancel&&this.events.animationCancel.notify()),this.clearAnimation()}isAnimating(){return!!this.animation}clearAnimation(){delete this.animation}destroy(){var t,s;(t=this.dependents)==null||t.clear(),(s=this.events.destroy)==null||s.notify(),this.clearListeners(),this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}}function kt(e,t){return new Qa(e,t)}function Ki(e,t){if(e!=null&&e.inherit&&t){const{inherit:s,...i}=e;return{...t,...i}}return e}function Wi(e,t){const s=(e==null?void 0:e[t])??(e==null?void 0:e.default)??e;return s!==e?Ki(s,e):s}const Ja={type:"spring",stiffness:500,damping:25,restSpeed:10},tr=e=>({type:"spring",stiffness:550,damping:e===0?2*Math.sqrt(550):30,restSpeed:10}),er={type:"keyframes",duration:.8},sr={type:"keyframes",ease:[.25,.1,.35,1],duration:.3},ir=(e,{keyframes:t})=>t.length>2?er:Mt.has(e)?e.startsWith("scale")?tr(t[1]):Ja:sr,nr=new Set(["when","delay","delayChildren","staggerChildren","staggerDirection","repeat","repeatType","repeatDelay","from","elapsed"]);function ar(e){for(const t in e)if(!nr.has(t))return!0;return!1}const Ui=(e,t,s,i={},n,a)=>r=>{const o=Wi(i,e)||{},c=o.delay||i.delay||0;let{elapsed:d=0}=i;d=d-q(c);const l={keyframes:Array.isArray(s)?s:[null,s],ease:"easeOut",velocity:t.getVelocity(),...o,delay:-d,onUpdate:h=>{t.set(h),o.onUpdate&&o.onUpdate(h)},onComplete:()=>{r(),o.onComplete&&o.onComplete()},name:e,motionValue:t,element:a?void 0:n};ar(o)||Object.assign(l,ir(e,l)),l.duration&&(l.duration=q(l.duration)),l.repeatDelay&&(l.repeatDelay=q(l.repeatDelay)),l.from!==void 0&&(l.keyframes[0]=l.from);let u=!1;if((l.type===!1||l.duration===0&&!l.repeatDelay)&&(Pe(l),l.delay===0&&(u=!0)),(ot.instantAnimations||ot.skipAnimations||n!=null&&n.shouldSkipAnimations||o.skipAnimations)&&(u=!0,Pe(l),l.delay=0),l.allowFlatten=!o.type&&!o.ease,u&&!a&&t.get()!==void 0){const h=pe(l.keyframes,o);if(h!==void 0){j.update(()=>{l.onUpdate(h),l.onComplete()});return}}return o.isSync?new ne(l):new Xa(l)},rr=/^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;function or(e){const t=rr.exec(e);if(!t)return[,];const[,s,i,n]=t;return[`--${s??i}`,n]}function zi(e,t,s=1){const[i,n]=or(e);if(!i)return;const a=window.getComputedStyle(t).getPropertyValue(i);if(a){const r=a.trim();return ni(r)?parseFloat(r):r}return ts(n)?zi(n,t,s+1):n}function Os(e){const t=[{},{}];return e==null||e.values.forEach((s,i)=>{t[0][i]=s.get(),t[1][i]=s.getVelocity()}),t}function Hi(e,t,s,i){if(typeof t=="function"){const[n,a]=Os(i);t=t(s!==void 0?s:e.custom,n,a)}if(typeof t=="string"&&(t=e.variants&&e.variants[t]),typeof t=="function"){const[n,a]=Os(i);t=t(s!==void 0?s:e.custom,n,a)}return t}function lr(e,t,s){const i=e.getProps();return Hi(i,t,i.custom,e)}const Xi=new Set(["width","height","top","left","right","bottom",...At]),cr=e=>Array.isArray(e);function dr(e,t,s){e.hasValue(t)?e.getValue(t).set(s):e.addValue(t,kt(s))}function ur(e){return cr(e)?e[e.length-1]||0:e}function fr(e,t){const s=lr(e,t);let{transitionEnd:i={},transition:n={},...a}=s||{};a={...a,...i};for(const r in a){const o=ur(a[r]);dr(e,r,o)}}const D=e=>!!(e&&e.getVelocity);function hr(e){return!!(D(e)&&e.add)}function pr(e,t){const s=e.getValue("willChange");if(hr(s))return s.add(t);if(!s&&ot.WillChange){const i=new ot.WillChange("auto");e.addValue("willChange",i),i.add(t)}}function ls(e){return e.replace(/([A-Z])/g,t=>`-${t.toLowerCase()}`)}const mr="framerAppearId",gr="data-"+ls(mr);function yr(e){return e.props[gr]}function vr({protectedKeys:e,needsAnimating:t},s){const i=e.hasOwnProperty(s)&&t[s]!==!0;return t[s]=!1,i}function xr(e,t,{delay:s=0,transitionOverride:i,type:n}={}){let{transition:a,transitionEnd:r,...o}=t;const c=e.getDefaultTransition();a=a?Ki(a,c):c;const d=a==null?void 0:a.reduceMotion,l=a==null?void 0:a.skipAnimations;i&&(a=i);const u=[],h=n&&e.animationState&&e.animationState.getState()[n],p=a==null?void 0:a.path;p&&p.animateVisualElement(e,o,a,s,u);for(const x in o){const v=e.getValue(x,e.latestValues[x]??null),g=o[x];if(g===void 0||h&&vr(h,x))continue;const y={delay:s,...Wi(a||{},x)};l&&(y.skipAnimations=!0);const A=v.get();if(A!==void 0&&!v.isAnimating()&&!Array.isArray(g)&&g===A&&!y.velocity){j.update(()=>v.set(g));continue}let M=!1;if(window.MotionHandoffAnimation){const F=yr(e);if(F){const E=window.MotionHandoffAnimation(F,x,j);E!==null&&(y.startTime=E,M=!0)}}pr(e,x);const w=d??e.shouldReduceMotion;v.start(Ui(x,v,g,w&&Xi.has(x)?{type:!1}:y,e,M));const k=v.animation;k&&u.push(k)}if(r){const x=()=>j.update(()=>{r&&fr(e,r)});u.length?Promise.all(u).then(x):x()}return u}const br={test:e=>e==="auto",parse:e=>e},ji=e=>t=>t.test(e),Yi=[Tt,m,vt,et,Kn,qn,br],Ns=e=>Yi.find(ji(e));function kr(e){return typeof e=="number"?e===0:e!==null?e==="none"||e==="0"||ai(e):!0}const wr=new Set(["brightness","contrast","saturate","opacity"]);function Tr(e){const[t,s]=e.slice(0,-1).split("(");if(t==="drop-shadow")return e;const[i]=s.match(es)||[];if(!i)return e;const n=s.replace(i,"");let a=wr.has(t)?1:0;return i!==s&&(a*=100),t+"("+a+n+")"}const Sr=/\b([a-z-]*)\(.*?\)/gu,Re={...U,getAnimatableNone:e=>{const t=e.match(Sr);return t?t.map(Tr).join(" "):e}},Ie={...U,getAnimatableNone:e=>{const t=U.parse(e);return U.createTransformer(e)(t.map(i=>typeof i=="number"?0:typeof i=="object"?{...i,alpha:1}:i))}},Gs={...Tt,transform:Math.round},Ar={rotate:et,pathRotation:et,rotateX:et,rotateY:et,rotateZ:et,scale:Ht,scaleX:Ht,scaleY:Ht,scaleZ:Ht,skew:et,skewX:et,skewY:et,distance:m,translateX:m,translateY:m,translateZ:m,x:m,y:m,z:m,perspective:m,transformPerspective:m,opacity:_t,originX:Ms,originY:Ms,originZ:m},ae={borderWidth:m,borderTopWidth:m,borderRightWidth:m,borderBottomWidth:m,borderLeftWidth:m,borderRadius:m,borderTopLeftRadius:m,borderTopRightRadius:m,borderBottomRightRadius:m,borderBottomLeftRadius:m,width:m,maxWidth:m,height:m,maxHeight:m,top:m,right:m,bottom:m,left:m,inset:m,insetBlock:m,insetBlockStart:m,insetBlockEnd:m,insetInline:m,insetInlineStart:m,insetInlineEnd:m,padding:m,paddingTop:m,paddingRight:m,paddingBottom:m,paddingLeft:m,paddingBlock:m,paddingBlockStart:m,paddingBlockEnd:m,paddingInline:m,paddingInlineStart:m,paddingInlineEnd:m,margin:m,marginTop:m,marginRight:m,marginBottom:m,marginLeft:m,marginBlock:m,marginBlockStart:m,marginBlockEnd:m,marginInline:m,marginInlineStart:m,marginInlineEnd:m,fontSize:m,backgroundPositionX:m,backgroundPositionY:m,...Ar,zIndex:Gs,fillOpacity:_t,strokeOpacity:_t,numOctaves:Gs},Mr={...ae,color:$,backgroundColor:$,outlineColor:$,fill:$,stroke:$,borderColor:$,borderTopColor:$,borderRightColor:$,borderBottomColor:$,borderLeftColor:$,filter:Re,WebkitFilter:Re,mask:Ie,WebkitMask:Ie},Zi=e=>Mr[e],Cr=new Set([Re,Ie]);function Qi(e,t){let s=Zi(e);return Cr.has(s)||(s=U),s.getAnimatableNone?s.getAnimatableNone(t):void 0}const Fr=new Set(["auto","none","0"]);function Vr(e,t,s){let i=0,n;for(;i<e.length&&!n;){const a=e[i];typeof a=="string"&&!Fr.has(a)&&bt(a).values.length&&(n=e[i]),i++}if(n&&s)for(const a of t)e[a]=Qi(s,n)}class Er extends rs{constructor(t,s,i,n,a){super(t,s,i,n,a,!0)}readKeyframes(){const{unresolvedKeyframes:t,element:s,name:i}=this;if(!s||!s.current)return;super.readKeyframes();for(let l=0;l<t.length;l++){let u=t[l];if(typeof u=="string"&&(u=u.trim(),ts(u))){const h=zi(u,s.current);h!==void 0&&(t[l]=h),l===t.length-1&&(this.finalKeyframe=u)}}if(this.resolveNoneKeyframes(),!Xi.has(i)||t.length!==2)return;const[n,a]=t,r=Ns(n),o=Ns(a),c=As(n),d=As(a);if(c!==d&&nt[i]){this.needsMeasurement=!0;return}if(r!==o)if(Ps(r)&&Ps(o))for(let l=0;l<t.length;l++){const u=t[l];typeof u=="string"&&(t[l]=parseFloat(u))}else nt[i]&&(this.needsMeasurement=!0)}resolveNoneKeyframes(){const{unresolvedKeyframes:t,name:s}=this,i=[];for(let n=0;n<t.length;n++)(t[n]===null||kr(t[n]))&&i.push(n);i.length&&Vr(t,i,s)}measureInitialState(){const{element:t,unresolvedKeyframes:s,name:i}=this;if(!t||!t.current)return;i==="height"&&(this.suspendedScrollY=window.pageYOffset),this.measuredOrigin=nt[i](t.measureViewportBox(),window.getComputedStyle(t.current)),s[0]=this.measuredOrigin;const n=s[s.length-1];n!==void 0&&t.getValue(i,n).jump(n,!1)}measureEndState(){var o;const{element:t,name:s,unresolvedKeyframes:i}=this;if(!t||!t.current)return;const n=t.getValue(s);n&&n.jump(this.measuredOrigin,!1);const a=i.length-1,r=i[a];i[a]=nt[s](t.measureViewportBox(),window.getComputedStyle(t.current)),r!==null&&this.finalKeyframe===void 0&&(this.finalKeyframe=r),(o=this.removedTransforms)!=null&&o.length&&this.removedTransforms.forEach(([c,d])=>{t.getValue(c).set(d)}),this.resolveNoneKeyframes()}}const Lr=["borderTopLeftRadius","borderTopRightRadius","borderBottomRightRadius","borderBottomLeftRadius"];function $r(e,t,s){if(e==null)return[];if(e instanceof EventTarget)return[e];if(typeof e=="string"){let i=document;t&&(i=t.current);const n=(s==null?void 0:s[e])??i.querySelectorAll(e);return n?Array.from(n):[]}return Array.from(e).filter(i=>i!=null)}const Be=(e,t)=>t&&typeof e=="number"?t.transform(e):e,{schedule:Dr}=xi(queueMicrotask,!1);function Ji(e){return Tn(e)&&"ownerSVGElement"in e}function Pr(e){return Ji(e)&&e.tagName==="svg"}const Rr=[...Yi,$,U],Ir=e=>Rr.find(ji(e)),qs=()=>({min:0,max:0}),cs=()=>({x:qs(),y:qs()}),Nt=new WeakMap;function Br(e){return e!==null&&typeof e=="object"&&typeof e.start=="function"}function _r(e){return typeof e=="string"||Array.isArray(e)}const Or=["animate","whileInView","whileFocus","whileHover","whileTap","whileDrag","exit"],Nr=["initial",...Or];function tn(e){return Br(e.animate)||Nr.some(t=>_r(e[t]))}function Gr(e){return!!(tn(e)||e.variants)}function qr(e,t,s){for(const i in t){const n=t[i],a=s[i];if(D(n))e.addValue(i,n);else if(D(a))e.addValue(i,kt(n,{owner:e}));else if(a!==n)if(e.hasValue(i)){const r=e.getValue(i);r.liveStyle===!0?r.jump(n):r.hasAnimated||r.set(n)}else{const r=e.getStaticValue(i);e.addValue(i,kt(r!==void 0?r:n,{owner:e}))}}for(const i in s)t[i]===void 0&&e.removeValue(i);return t}const _e={current:null},en={current:!1},Kr=typeof window<"u";function Wr(){if(en.current=!0,!!Kr)if(window.matchMedia){const e=window.matchMedia("(prefers-reduced-motion)"),t=()=>_e.current=e.matches;e.addEventListener("change",t),t()}else _e.current=!1}const Ks=["AnimationStart","AnimationComplete","Update","BeforeLayoutMeasure","LayoutMeasure","LayoutAnimationStart","LayoutAnimationComplete"];let Ws={};class sn{scrapeMotionValuesFromProps(t,s,i){return{}}constructor({parent:t,props:s,presenceContext:i,reducedMotionConfig:n,skipAnimations:a,blockInitialAnimation:r,visualState:o},c={}){this.current=null,this.children=new Set,this.isVariantNode=!1,this.isControllingVariants=!1,this.shouldReduceMotion=null,this.shouldSkipAnimations=!1,this.values=new Map,this.KeyframeResolver=rs,this.features={},this.valueSubscriptions=new Map,this.prevMotionValues={},this.hasBeenMounted=!1,this.events={},this.propEventSubscriptions={},this.notifyUpdate=()=>this.notify("Update",this.latestValues),this.render=()=>{this.current&&(this.triggerBuild(),this.renderInstance(this.current,this.renderState,this.props.style,this.projection))},this.renderScheduledAt=0,this.scheduleRender=()=>{const p=_.now();this.renderScheduledAt<p&&(this.renderScheduledAt=p,j.render(this.render,!1,!0))};const{latestValues:d,renderState:l}=o;this.latestValues=d,this.baseTarget={...d},this.initialValues=s.initial?{...d}:{},this.renderState=l,this.parent=t,this.props=s,this.presenceContext=i,this.depth=t?t.depth+1:0,this.reducedMotionConfig=n,this.skipAnimationsConfig=a,this.options=c,this.blockInitialAnimation=!!r,this.isControllingVariants=tn(s),this.isVariantNode=Gr(s),this.isVariantNode&&(this.variantChildren=new Set),this.manuallyAnimateOnMount=!!(t&&t.current);const{willChange:u,...h}=this.scrapeMotionValuesFromProps(s,{},this);for(const p in h){const x=h[p];d[p]!==void 0&&D(x)&&x.set(d[p])}}mount(t){var s,i;if(this.hasBeenMounted)for(const n in this.initialValues)(s=this.values.get(n))==null||s.jump(this.initialValues[n]),this.latestValues[n]=this.initialValues[n];this.current=t,Nt.set(t,this),this.projection&&!this.projection.instance&&this.projection.mount(t),this.parent&&this.isVariantNode&&!this.isControllingVariants&&(this.removeFromVariantTree=this.parent.addVariantChild(this)),this.values.forEach((n,a)=>this.bindToMotionValue(a,n)),this.reducedMotionConfig==="never"?this.shouldReduceMotion=!1:this.reducedMotionConfig==="always"?this.shouldReduceMotion=!0:(en.current||Wr(),this.shouldReduceMotion=_e.current),this.shouldSkipAnimations=this.skipAnimationsConfig??!1,(i=this.parent)==null||i.addChild(this),this.update(this.props,this.presenceContext),this.hasBeenMounted=!0}unmount(){var t;this.projection&&this.projection.unmount(),we(this.notifyUpdate),we(this.render),this.valueSubscriptions.forEach(s=>s()),this.valueSubscriptions.clear(),this.removeFromVariantTree&&this.removeFromVariantTree(),(t=this.parent)==null||t.removeChild(this);for(const s in this.events)this.events[s].clear();for(const s in this.features){const i=this.features[s];i&&(i.unmount(),i.isMounted=!1)}this.current=null}addChild(t){this.children.add(t),this.enteringChildren??(this.enteringChildren=new Set),this.enteringChildren.add(t)}removeChild(t){this.children.delete(t),this.enteringChildren&&this.enteringChildren.delete(t)}bindToMotionValue(t,s){if(this.valueSubscriptions.has(t)&&this.valueSubscriptions.get(t)(),s.accelerate&&qi.has(t)&&this.current instanceof HTMLElement){const{factory:r,keyframes:o,times:c,ease:d,duration:l}=s.accelerate,u=new Ni({element:this.current,name:t,keyframes:o,times:c,ease:d,duration:q(l)}),h=r(u);this.valueSubscriptions.set(t,()=>{h(),u.cancel()});return}const i=Mt.has(t);i&&this.onBindTransform&&this.onBindTransform();const n=s.on("change",r=>{this.latestValues[t]=r,this.props.onUpdate&&j.preRender(this.notifyUpdate),i&&this.projection&&(this.projection.isTransformDirty=!0),this.scheduleRender()});let a;typeof window<"u"&&window.MotionCheckAppearSync&&(a=window.MotionCheckAppearSync(this,t,s)),this.valueSubscriptions.set(t,()=>{n(),a&&a()})}sortNodePosition(t){return!this.current||!this.sortInstanceNodePosition||this.type!==t.type?0:this.sortInstanceNodePosition(this.current,t.current)}updateFeatures(){let t="animation";for(t in Ws){const s=Ws[t];if(!s)continue;const{isEnabled:i,Feature:n}=s;if(!this.features[t]&&n&&i(this.props)&&(this.features[t]=new n(this)),this.features[t]){const a=this.features[t];a.isMounted?a.update():(a.mount(),a.isMounted=!0)}}}triggerBuild(){this.build(this.renderState,this.latestValues,this.props)}measureViewportBox(){return this.current?this.measureInstanceViewportBox(this.current,this.props):cs()}getStaticValue(t){return this.latestValues[t]}setStaticValue(t,s){this.latestValues[t]=s}update(t,s){(t.transformTemplate||this.props.transformTemplate)&&this.scheduleRender(),this.prevProps=this.props,this.props=t,this.prevPresenceContext=this.presenceContext,this.presenceContext=s;for(let i=0;i<Ks.length;i++){const n=Ks[i];this.propEventSubscriptions[n]&&(this.propEventSubscriptions[n](),delete this.propEventSubscriptions[n]);const a="on"+n,r=t[a];r&&(this.propEventSubscriptions[n]=this.on(n,r))}this.prevMotionValues=qr(this,this.scrapeMotionValuesFromProps(t,this.prevProps||{},this),this.prevMotionValues),this.handleChildMotionValue&&this.handleChildMotionValue()}getProps(){return this.props}getVariant(t){return this.props.variants?this.props.variants[t]:void 0}getDefaultTransition(){return this.props.transition}getTransformPagePoint(){return this.props.transformPagePoint}getClosestVariantNode(){return this.isVariantNode?this:this.parent?this.parent.getClosestVariantNode():void 0}addVariantChild(t){const s=this.getClosestVariantNode();if(s)return s.variantChildren&&s.variantChildren.add(t),()=>s.variantChildren.delete(t)}addValue(t,s){const i=this.values.get(t);s!==i&&(i&&this.removeValue(t),this.bindToMotionValue(t,s),this.values.set(t,s),this.latestValues[t]=s.get())}removeValue(t){this.values.delete(t);const s=this.valueSubscriptions.get(t);s&&(s(),this.valueSubscriptions.delete(t)),delete this.latestValues[t],this.removeValueFromRenderState(t,this.renderState)}hasValue(t){return this.values.has(t)}getValue(t,s){if(this.props.values&&this.props.values[t])return this.props.values[t];let i=this.values.get(t);return i===void 0&&s!==void 0&&(i=kt(s===null?void 0:s,{owner:this}),this.addValue(t,i)),i}readValue(t,s){let i=this.latestValues[t]!==void 0||!this.current?this.latestValues[t]:this.getBaseTargetFromProps(this.props,t)??this.readValueFromInstance(this.current,t,this.options);return i!=null&&(typeof i=="string"&&(ni(i)||ai(i))?i=parseFloat(i):!Ir(i)&&U.test(s)&&(i=Qi(t,s)),this.setBaseTarget(t,D(i)?i.get():i)),D(i)?i.get():i}setBaseTarget(t,s){this.baseTarget[t]=s}getBaseTarget(t){var a;const{initial:s}=this.props;let i;if(typeof s=="string"||typeof s=="object"){const r=Hi(this.props,s,(a=this.presenceContext)==null?void 0:a.custom);r&&(i=r[t])}if(s&&i!==void 0)return i;const n=this.getBaseTargetFromProps(this.props,t);return n!==void 0&&!D(n)?n:this.initialValues[t]!==void 0&&i===void 0?void 0:this.baseTarget[t]}on(t,s){return this.events[t]||(this.events[t]=new oi),this.events[t].add(s)}notify(t,...s){this.events[t]&&this.events[t].notify(...s)}scheduleRenderMicrotask(){Dr.render(this.render)}}class nn extends sn{constructor(){super(...arguments),this.KeyframeResolver=Er}sortInstanceNodePosition(t,s){return t.compareDocumentPosition(s)&2?1:-1}getBaseTargetFromProps(t,s){const i=t.style;return i?i[s]:void 0}removeValueFromRenderState(t,{vars:s,style:i}){delete s[t],delete i[t]}handleChildMotionValue(){this.childSubscription&&(this.childSubscription(),delete this.childSubscription);const{children:t}=this.props;D(t)&&(this.childSubscription=t.on("change",s=>{this.current&&(this.current.textContent=`${s}`)}))}}function Ur({top:e,left:t,right:s,bottom:i}){return{x:{min:t,max:s},y:{min:e,max:i}}}function zr(e,t){if(!t)return e;const s=t({x:e.left,y:e.top}),i=t({x:e.right,y:e.bottom});return{top:s.y,left:s.x,bottom:i.y,right:i.x}}function Hr(e,t){return Ur(zr(e.getBoundingClientRect(),t))}const Xr={x:"translateX",y:"translateY",z:"translateZ",transformPerspective:"perspective"},jr=At.length;function Yr(e,t,s){let i="",n=!0;for(let r=0;r<jr;r++){const o=At[r],c=e[o];if(c===void 0)continue;let d=!0;if(typeof c=="number")d=c===(o.startsWith("scale")?1:0);else{const l=parseFloat(c);d=o.startsWith("scale")?l===1:l===0}if(!d||s){const l=Be(c,ae[o]);if(!d){n=!1;const u=Xr[o]||o;i+=`${u}(${l}) `}s&&(t[o]=l)}}const a=e.pathRotation;return a&&(n=!1,i+=`rotate(${Be(a,ae.pathRotation)}) `),i=i.trim(),s?i=s(t,n?"":i):n&&(i="none"),i}function an(e,t,s){const{style:i,vars:n,transformOrigin:a}=e;let r=!1,o=!1;for(const c in t){const d=t[c];if(Mt.has(c)){r=!0;continue}else if(ki(c)){n[c]=d;continue}else{const l=Be(d,ae[c]);c.startsWith("origin")?(o=!0,a[c]=l):i[c]=l}}if(t.transform||(r||s?i.transform=Yr(t,e.transform,s):i.transform&&(i.transform="none")),o){const{originX:c="50%",originY:d="50%",originZ:l=0}=a;i.transformOrigin=`${c} ${d} ${l}`}}function rn(e,{style:t,vars:s},i,n){const a=e.style;let r;for(r in t)a[r]=t[r];n==null||n.applyProjectionStyles(a,i);for(r in s)a.setProperty(r,s[r])}function Us(e,t){return t.max===t.min?0:e/(t.max-t.min)*100}const Vt={correct:(e,t)=>{if(!t.target)return e;if(typeof e=="string")if(m.test(e))e=parseFloat(e);else return e;const s=Us(e,t.target.x),i=Us(e,t.target.y);return`${s}% ${i}%`}},Zr={correct:(e,{treeScale:t,projectionDelta:s})=>{const i=e,n=U.parse(e);if(n.length>5)return i;const a=U.createTransformer(e),r=typeof n[0]!="number"?1:0,o=s.x.scale*t.x,c=s.y.scale*t.y;n[0+r]/=o,n[1+r]/=c;const d=St(o,c,.5);return typeof n[2+r]=="number"&&(n[2+r]/=d),typeof n[3+r]=="number"&&(n[3+r]/=d),a(n)}},Qr={borderRadius:{...Vt,applyTo:[...Lr]},borderTopLeftRadius:Vt,borderTopRightRadius:Vt,borderBottomLeftRadius:Vt,borderBottomRightRadius:Vt,boxShadow:Zr};function Jr(e,{layout:t,layoutId:s}){return Mt.has(e)||e.startsWith("origin")||(t||s!==void 0)&&(!!Qr[e]||e==="opacity")}function on(e,t,s){var r;const i=e.style,n=t==null?void 0:t.style,a={};if(!i)return a;for(const o in i)(D(i[o])||n&&D(n[o])||Jr(o,e)||((r=s==null?void 0:s.getValue(o))==null?void 0:r.liveStyle)!==void 0)&&(a[o]=i[o]);return a}function to(e){return window.getComputedStyle(e)}class eo extends nn{constructor(){super(...arguments),this.type="html",this.renderInstance=rn}mount(t){he(!!t.style),super.mount(t)}readValueFromInstance(t,s){var i;if(Mt.has(s))return(i=this.projection)!=null&&i.isProjecting?Ve(s):Ma(t,s);{const n=to(t),a=(ki(s)?n.getPropertyValue(s):n[s])||0;return typeof a=="string"?a.trim():a}}measureInstanceViewportBox(t,{transformPagePoint:s}){return Hr(t,s)}build(t,s,i){an(t,s,i.transformTemplate)}scrapeMotionValuesFromProps(t,s,i){return on(t,s,i)}}function so(e,t){return e in t}class io extends sn{constructor(){super(...arguments),this.type="object"}readValueFromInstance(t,s){if(so(s,t)){const i=t[s];if(typeof i=="string"||typeof i=="number")return i}}getBaseTargetFromProps(){}removeValueFromRenderState(t,s){delete s.output[t]}measureInstanceViewportBox(){return cs()}build(t,s){Object.assign(t.output,s)}renderInstance(t,{output:s}){Object.assign(t,s)}sortInstanceNodePosition(){return 0}}const no={offset:"stroke-dashoffset",array:"stroke-dasharray"},ao={offset:"strokeDashoffset",array:"strokeDasharray"};function ro(e,t,s=1,i=0,n=!0){e.pathLength=1;const a=n?no:ao;e[a.offset]=`${-i}`,e[a.array]=`${t} ${s}`}const oo=["offsetDistance","offsetPath","offsetRotate","offsetAnchor"];function lo(e,{attrX:t,attrY:s,attrScale:i,pathLength:n,pathSpacing:a=1,pathOffset:r=0,...o},c,d,l){if(an(e,o,d),c){e.style.viewBox&&(e.attrs.viewBox=e.style.viewBox);return}e.attrs=e.style,e.style={};const{attrs:u,style:h}=e;u.transform&&(h.transform=u.transform,delete u.transform),(h.transform||u.transformOrigin)&&(h.transformOrigin=u.transformOrigin??"50% 50%",delete u.transformOrigin),h.transform&&(h.transformBox=(l==null?void 0:l.transformBox)??"fill-box",delete u.transformBox);for(const p of oo)u[p]!==void 0&&(h[p]=u[p],delete u[p]);t!==void 0&&(u.x=t),s!==void 0&&(u.y=s),i!==void 0&&(u.scale=i),n!==void 0&&ro(u,n,a,r,!1)}const ln=new Set(["baseFrequency","diffuseConstant","kernelMatrix","kernelUnitLength","keySplines","keyTimes","limitingConeAngle","markerHeight","markerWidth","numOctaves","targetX","targetY","surfaceScale","specularConstant","specularExponent","stdDeviation","tableValues","viewBox","gradientTransform","pathLength","startOffset","textLength","lengthAdjust"]),co=e=>typeof e=="string"&&e.toLowerCase()==="svg";function uo(e,t,s,i){rn(e,t,void 0,i);for(const n in t.attrs)e.setAttribute(ln.has(n)?n:ls(n),t.attrs[n])}function fo(e,t,s){const i=on(e,t,s);for(const n in e)if(D(e[n])||D(t[n])){const a=At.indexOf(n)!==-1?"attr"+n.charAt(0).toUpperCase()+n.substring(1):n;i[a]=e[n]}return i}class ho extends nn{constructor(){super(...arguments),this.type="svg",this.isSVGTag=!1,this.measureInstanceViewportBox=cs}getBaseTargetFromProps(t,s){return t[s]}readValueFromInstance(t,s){if(Mt.has(s)){const i=Zi(s);return i&&i.default||0}return s=ln.has(s)?s:ls(s),t.getAttribute(s)}scrapeMotionValuesFromProps(t,s,i){return fo(t,s,i)}build(t,s,i){lo(t,s,this.isSVGTag,i.transformTemplate,i.style)}renderInstance(t,s,i,n){uo(t,s,i,n)}mount(t){this.isSVGTag=co(t.tagName),super.mount(t)}}function po(e,t,s){const i=D(e)?e:kt(e);return i.start(Ui("",i,t,s)),i.animation}function ds(e){return typeof e=="object"&&!Array.isArray(e)}function cn(e,t,s,i){return e==null?[]:typeof e=="string"&&ds(t)?$r(e,s,i):e instanceof NodeList?Array.from(e):Array.isArray(e)?e.filter(n=>n!=null):[e]}function mo(e,t,s){return e*(t+1)+s*t}function zs(e,t,s,i){return typeof t=="number"?t:t.startsWith("-")||t.startsWith("+")?Math.max(0,e+parseFloat(t)):t==="<"?s:t.startsWith("<")?Math.max(0,s+parseFloat(t.slice(1))):i.get(t)??e}function go(e,t,s){for(let i=0;i<e.length;i++){const n=e[i];n.at>t&&n.at<s&&(Xe(e,n),i--)}}function yo(e,t,s,i,n,a){go(e,n,a);for(let r=0;r<t.length;r++)e.push({value:t[r],at:St(n,a,i[r]),easing:yi(s,r)})}function vo(e,t,s=0){const i=t+1+t*s;for(let n=0;n<e.length;n++)e[n]=e[n]/i}function xo(e,t){return e.at===t.at?e.value===null?1:t.value===null?-1:0:e.at-t.at}const bo="easeInOut",ko=20;function wo(e,{defaultTransition:t={},...s}={},i,n){const a=t.duration||.3,r=new Map,o=new Map,c={},d=new Map;let l=0,u=0,h=0;for(let p=0;p<e.length;p++){const x=e[p];if(typeof x=="string"){d.set(x,u);continue}else if(!Array.isArray(x)){d.set(x.name,zs(u,x.at,l,d));continue}let[v,g,y={}]=x;y.at!==void 0&&(u=zs(u,y.at,l,d));let A=0;const M=(w,k,F,E=0,T=0)=>{const C=To(w),{delay:b=0,times:V=$i(C),type:O=t.type||"keyframes",repeat:z,repeatType:N,repeatDelay:Y=0,...Z}=k;let{ease:Q=t.ease||"easeOut",duration:K}=k;const fs=typeof b=="function"?b(E,T):b,hs=C.length,ps=os(O)?O:n==null?void 0:n[O||"keyframes"];if(hs<=2&&ps){let pt=100;if(hs===2&&Mo(C)){const Ct=C[1]-C[0];pt=Math.abs(Ct)}const mt={...t,...Z};K!==void 0&&(mt.duration=q(K));const Ut=Vi(mt,pt,ps);Q=Ut.ease,K=Ut.duration}K??(K=a);const ms=u+fs;V.length===1&&V[0]===0&&(V[1]=1);const gs=V.length-C.length;if(gs>0&&Li(V,gs),C.length===1&&C.unshift(null),z&&z<ko){const pt=K>0?Y/K:0;K=mo(K,z,Y);const mt=[...C],Ut=[...V];Q=Array.isArray(Q)?[...Q]:[Q];const Ct=[...Q],vs=N==="reverse"||N==="mirror";let xs=mt,bs=Ct;vs&&(xs=[...mt].reverse(),N==="reverse"&&(bs=[...Ct].reverse().map(st=>typeof st=="function"?Ze(st):st)));for(let st=0;st<z;st++){const ks=vs&&st%2===0,ws=ks?xs:mt,kn=ks?bs:Ct,Ts=(st+1)*(1+pt);pt>0&&(C.push(C[C.length-1]),V.push(Ts),Q.push("linear")),C.push(...ws);for(let Ft=0;Ft<ws.length;Ft++)V.push(Ut[Ft]+Ts),Q.push(Ft===0?"linear":yi(kn,Ft-1))}vo(V,z,pt)}const ys=ms+K;yo(F,C,Q,V,ms,ys),A=Math.max(fs+K,A),h=Math.max(ys,h)};if(D(v)){const w=Hs(v,o);M(g,y,Xs("default",w))}else{const w=cn(v,g,i,c),k=w.length;for(let F=0;F<k;F++){g=g,y=y;const E=w[F],T=Hs(E,o);for(const C in g)M(g[C],So(y,C),Xs(C,T),F,k)}}l=u,u+=A}return o.forEach((p,x)=>{for(const v in p){const g=p[v];g.sort(xo);const y=[],A=[],M=[];for(let E=0;E<g.length;E++){const{at:T,value:C,easing:b}=g[E];y.push(C),A.push(Ye(0,h,T)),M.push(b||"easeOut")}A[0]!==0&&(A.unshift(0),y.unshift(y[0]),M.unshift(bo)),A[A.length-1]!==1&&(A.push(1),y.push(null)),r.has(x)||r.set(x,{keyframes:{},transition:{}});const w=r.get(x);w.keyframes[v]=y;const{type:k,...F}=t;w.transition[v]={...F,duration:h,ease:M,times:A,...s}}}),r}function Hs(e,t){return!t.has(e)&&t.set(e,{}),t.get(e)}function Xs(e,t){return t[e]||(t[e]=[]),t[e]}function To(e){return Array.isArray(e)?e:[e]}function So(e,t){return e&&e[t]?{...e,...e[t]}:{...e}}const Ao=e=>typeof e=="number",Mo=e=>e.every(Ao);function Co(e){const t={presenceContext:null,props:{},visualState:{renderState:{transform:{},transformOrigin:{},style:{},vars:{},attrs:{}},latestValues:{}}},s=Ji(e)&&!Pr(e)?new ho(t):new eo(t);s.mount(e),Nt.set(e,s)}function Fo(e){const t={presenceContext:null,props:{},visualState:{renderState:{output:{}},latestValues:{}}},s=new io(t);s.mount(e),Nt.set(e,s)}function Vo(e,t){return D(e)||typeof e=="number"||typeof e=="string"&&!ds(t)}function dn(e,t,s,i){const n=[];if(Vo(e,t))n.push(po(e,ds(t)&&t.default||t,s&&(s.default||s)));else{if(e==null)return n;const a=cn(e,t,i),r=a.length;for(let o=0;o<r;o++){const c=a[o],d=c instanceof Element?Co:Fo;Nt.has(c)||d(c);const l=Nt.get(c),u={...s};"delay"in u&&typeof u.delay=="function"&&(u.delay=u.delay(o,r)),n.push(...xr(l,{...t,transition:u},{}))}}return n}function Eo(e,t,s){const i=[],n=e.map(r=>{if(Array.isArray(r)&&typeof r[0]=="function"){const o=r[0],c=kt(0);return c.on("change",o),r.length===1?[c,[0,1]]:r.length===2?[c,[0,1],r[1]]:[c,r[1],r[2]]}return r});return wo(n,t,s,{spring:Ot}).forEach(({keyframes:r,transition:o},c)=>{i.push(...dn(c,r,o))}),i}function Lo(e){return Array.isArray(e)&&e.some(Array.isArray)}function $o(e={}){const{scope:t,reduceMotion:s,skipAnimations:i}=e;function n(a,r,o){let c=[],d;const l={};if(s!==void 0&&(l.reduceMotion=s),i!==void 0&&(l.skipAnimations=i),Lo(a)){const{onComplete:h,...p}=r||{};typeof h=="function"&&(d=h),c=Eo(a,{...l,...p},t)}else{const{onComplete:h,...p}=o||{};typeof h=="function"&&(d=h),c=dn(a,r,{...l,...p},t)}const u=new Ya(c);return d&&u.finished.then(d),t&&(t.animations.push(u),u.finished.then(()=>{Xe(t.animations,u)})),u}return n}const I=$o(),Do=["island","lange","nixie","song","leica","deco","solari","opera","mcintosh"];function me(e){const t=typeof e=="string"?e.trim().toLowerCase():"";return Do.includes(t)?t:"island"}const Po=(()=>{let e="";for(let t=0;t<60;t+=1){const s=(t*6-90)*Math.PI/180,i=t%5===0,n=i?92:97,a=(120+n*Math.cos(s)).toFixed(1),r=(120+n*Math.sin(s)).toFixed(1),o=(120+104*Math.cos(s)).toFixed(1),c=(120+104*Math.sin(s)).toFixed(1);e+=`<line x1="${a}" y1="${r}" x2="${o}" y2="${c}" stroke="${i?"#D4AE5E":"rgba(212,174,94,0.36)"}" stroke-width="${i?"1.8":"0.9"}" stroke-linecap="round"/>`}return e})(),Ro=(()=>{let e="";for(let t=0;t<=40;t+=1){const s=10+t*10,i=t%10===0,n=t%5===0&&!i;e+=`<line x1="${s}" y1="${14-(i?11:n?7:4)}" x2="${s}" y2="14" stroke="${i?"rgba(244,244,244,0.7)":"rgba(191,193,194,0.3)"}" stroke-width="${i?"1.2":"0.8"}"/>`}return e})(),Io=(()=>{let e="";for(let t=0;t<24;t+=1){const s=t*15*Math.PI/180,i=(800+820*Math.cos(s)).toFixed(1),n=(360+820*Math.sin(s)).toFixed(1),a=t%2===0;e+=`<line x1="800" y1="360" x2="${i}" y2="${n}" stroke="#E4C06F" stroke-width="${a?"1.3":"0.7"}" opacity="${a?"0.22":"0.1"}"/>`}return e})(),Bo=(()=>{let e="";for(let t=42;t<=96;t+=3.8)e+=`<circle cx="122" cy="130" r="${t.toFixed(1)}" fill="none" stroke="rgba(255,235,205,0.075)" stroke-width="0.65"/>`;return e})(),_o=(()=>{let e="";for(let t=0;t<60;t+=1){const s=t*6*Math.PI/180,i=(122+104.2*Math.cos(s)).toFixed(1),n=(130+104.2*Math.sin(s)).toFixed(1);e+=`<circle cx="${i}" cy="${n}" r="${t%5===0?"1.25":"0.8"}" fill="${t%5===0?"#F4DB9C":"rgba(217,179,108,0.55)"}"/>`}return e})(),Oo=(()=>{let e="";for(let s=0;s<=20;s+=1){const i=-46+s*4.6,n=(i-90)*Math.PI/180,a=i>=16,r=s%4===0||s===15||s===20,o=104,c=r?91:96,d=(110+c*Math.cos(n)).toFixed(1),l=(146+c*Math.sin(n)).toFixed(1),u=(110+o*Math.cos(n)).toFixed(1),h=(146+o*Math.sin(n)).toFixed(1);e+=`<line x1="${d}" y1="${l}" x2="${u}" y2="${h}" stroke="${a?"#FF4238":"#F2FAFF"}" stroke-width="${r?"1.6":"0.9"}" stroke-linecap="round"/>`}const t=[{deg:-44,txt:"-40",red:!1},{deg:-26,txt:"-20",red:!1},{deg:-8,txt:"-10",red:!1},{deg:6,txt:"-5",red:!1},{deg:20,txt:"0",red:!0},{deg:42,txt:"+3",red:!0}];for(const s of t){const i=(s.deg-90)*Math.PI/180,n=(110+79*Math.cos(i)).toFixed(1),a=(146+79*Math.sin(i)+3).toFixed(1);e+=`<text x="${n}" y="${a}" text-anchor="middle" font-size="9.5" font-weight="600" fill="${s.red?"#FF5248":"#EAF6FF"}" font-family="ui-monospace, Consolas, monospace">${s.txt}</text>`}return e})(),No=(()=>{let e="";for(let t=0;t<11;t+=1){const s=(-135+t*27-90)*Math.PI/180,i=(34+29*Math.cos(s)).toFixed(1),n=(34+29*Math.sin(s)).toFixed(1);e+=`<circle cx="${i}" cy="${n}" r="1.15" fill="rgba(210,224,236,0.52)"/>`}return e})();function J(e=""){return`
    <div class="lyric-line-wrap ${e}" data-lyric-wrap>
      <p class="lyric-line" data-lyric-line>
        <span class="lyric-base" data-lyric-base></span>
        <span class="lyric-fill" data-lyric-fill aria-hidden="true"></span>
      </p>
    </div>`}function tt(e=""){return`
    <section class="dock-stage is-empty ${e}" data-dock-stage aria-label="通知常驻状态">
      <div class="dock-strip" data-dock-strip></div>
    </section>`}function H(e,t,s=!1){return`
    <div class="in18-wrap">
      <svg viewBox="0 0 80 176" class="in18-svg ${s?"is-small":""}">
        <defs>
          <linearGradient id="gl_${t}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="rgba(255,255,255,0.16)" />
            <stop offset="14%" stop-color="rgba(255,255,255,0.03)" />
            <stop offset="84%" stop-color="rgba(255,255,255,0.02)" />
            <stop offset="96%" stop-color="rgba(255,220,180,0.13)" />
            <stop offset="100%" stop-color="rgba(255,255,255,0.04)" />
          </linearGradient>
          <radialGradient id="pl_${t}" cx="50%" cy="54%" r="48%">
            <stop offset="0%" stop-color="rgba(255,148,48,0.34)" />
            <stop offset="52%" stop-color="rgba(232,76,18,0.12)" />
            <stop offset="100%" stop-color="rgba(0,0,0,0)" />
          </radialGradient>
          <linearGradient id="br_${t}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#352417" />
            <stop offset="28%" stop-color="#9e7445" />
            <stop offset="52%" stop-color="#d4a76c" />
            <stop offset="76%" stop-color="#7c5732" />
            <stop offset="100%" stop-color="#2b1d12" />
          </linearGradient>
          <pattern id="ms_${t}" width="6" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 3 L3 0 L6 3 L3 6 Z" fill="none" stroke="rgba(255,172,102,0.11)" stroke-width="0.55" />
          </pattern>
        </defs>
        <path d="M35 12 Q40 2 45 12 Z" fill="rgba(255,230,200,0.14)" stroke="rgba(255,200,150,0.28)" stroke-width="0.9"/>
        <path d="M12 42 C12 20, 24 12, 40 12 C56 12, 68 20, 68 42 L68 142 L12 142 Z"
          fill="#0a0605" stroke="rgba(255,174,104,0.26)" stroke-width="1.2"/>
        <ellipse cx="40" cy="84" rx="25" ry="44" fill="url(#pl_${t})"/>
        <line x1="18" y1="36" x2="18" y2="140" stroke="rgba(160,120,90,0.25)" stroke-width="1"/>
        <line x1="62" y1="36" x2="62" y2="140" stroke="rgba(160,120,90,0.25)" stroke-width="1"/>
        <text x="40" y="106" text-anchor="middle" font-size="68" class="in18-ghost">8</text>
        <text x="41" y="104" text-anchor="middle" font-size="66" class="in18-ghost" opacity="0.62">3</text>
        <text x="40" y="106" text-anchor="middle" font-size="68" class="in18-glow" ${e}>0</text>
        <rect x="14" y="34" width="52" height="104" fill="url(#ms_${t})"/>
        <path d="M12 42 C12 20, 24 12, 40 12 C56 12, 68 20, 68 42 L68 142 L12 142 Z" fill="url(#gl_${t})"/>
        <path d="M19 38 C19 26, 25 20, 31 18" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.8" stroke-linecap="round"/>
        <rect x="8" y="142" width="64" height="10" rx="2.5" fill="url(#br_${t})" stroke="rgba(235,190,128,0.45)" stroke-width="0.9"/>
        <rect x="14" y="152" width="52" height="12" rx="2" fill="#171210" stroke="rgba(255,176,108,0.18)" stroke-width="0.9"/>
        <g fill="#7d6148">
          <rect x="21" y="164" width="2.5" height="9" rx="1"/><rect x="31" y="164" width="2.5" height="9" rx="1"/>
          <rect x="46" y="164" width="2.5" height="9" rx="1"/><rect x="56" y="164" width="2.5" height="9" rx="1"/>
        </g>
      </svg>
    </div>`}function js(e,t){return`
    <div class="mc-meter-box">
      <svg viewBox="0 0 220 140" class="mc-meter-svg">
        <defs>
          <radialGradient id="mcbl_${t}" cx="50%" cy="62%" r="64%">
            <stop offset="0%" stop-color="#22B8FF" />
            <stop offset="46%" stop-color="#0572E2" />
            <stop offset="82%" stop-color="#003A8C" />
            <stop offset="100%" stop-color="#001D4F" />
          </radialGradient>
          <linearGradient id="mcfr_${t}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#5B6775" />
            <stop offset="45%" stop-color="#1E242B" />
            <stop offset="100%" stop-color="#485360" />
          </linearGradient>
          <clipPath id="mccl_${t}">
            <rect x="8" y="8" width="204" height="124" rx="8" />
          </clipPath>
        </defs>
        <rect x="2" y="2" width="216" height="136" rx="11" fill="#0A0D12" stroke="url(#mcfr_${t})" stroke-width="2.4" />
        <g clip-path="url(#mccl_${t})">
          <rect x="8" y="8" width="204" height="124" fill="url(#mcbl_${t})" />
          <!-- 顶部表罩暗影 -->
          <rect x="8" y="8" width="204" height="22" fill="rgba(0,12,38,0.44)" />
          <!-- 双弧对数标尺 -->
          <path d="M35 76 A104 104 0 0 1 185 76" fill="none" stroke="rgba(236,248,255,0.52)" stroke-width="1.2" />
          <path d="M139 46 A104 104 0 0 1 185 76" fill="none" stroke="#FF4238" stroke-width="2.4" />
          <path d="M48 88 A86 86 0 0 1 172 88" fill="none" stroke="rgba(180,224,255,0.3)" stroke-width="0.9" />
          ${Oo}
          <text x="110" y="34" text-anchor="middle" font-size="8.2" fill="rgba(230,246,255,0.88)" letter-spacing="1.6" font-family="ui-monospace, Consolas, monospace">DECIBELS</text>
          <text x="110" y="102" text-anchor="middle" font-size="7.6" fill="rgba(216,240,255,0.75)" letter-spacing="1.5" font-family="ui-monospace, Consolas, monospace">${e==="l"?"LEFT · WATTS":"RIGHT · WATTS"}</text>
          <!-- 精密指针 -->
          <g class="mc-needle mc-needle-${e}">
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
    </div>`}function Ys(e,t,s){return`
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
        <g transform="rotate(${t} 34 34)">
          <line x1="34" y1="15" x2="34" y2="23" stroke="#18D86B" stroke-width="2.2" stroke-linecap="round" />
        </g>
      </svg>
      <span class="mc-knob-label">${e}</span>
    </div>`}function gt(e,t=""){return`
    <div class="sf-slot ${t}">
      <div class="sf-card" data-sf-slot="${e}" data-val="0">
        <div class="sf-half sf-top"><span class="sf-glyph" data-sf-top>0</span></div>
        <div class="sf-half sf-bot"><span class="sf-glyph" data-sf-bot>0</span></div>
        <div class="sf-half sf-flip-top" aria-hidden="true"><span class="sf-glyph" data-sf-ftop>0</span></div>
        <div class="sf-half sf-flip-bot" aria-hidden="true"><span class="sf-glyph" data-sf-fbot>0</span></div>
        <span class="sf-seam" aria-hidden="true"></span>
        <span class="sf-hinge sf-hinge-l" aria-hidden="true"></span>
        <span class="sf-hinge sf-hinge-r" aria-hidden="true"></span>
      </div>
    </div>`}function Go(){return`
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
      ${_o}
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
    </svg>`}function qo(){return`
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
    </svg>`}function Ko(e){const t=me(e);if(t==="island")return`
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
          ${J()}
        </section>

        ${tt()}

        <div class="track-progress" data-track-progress aria-hidden="true">
          <div class="track-progress-fill" data-progress-fill></div>
        </div>
      </main>`;if(t==="lange")return`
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
          <div class="lange-dial-col">${qo()}</div>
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
                ${J("is-left-stage")}
                <div class="g-rail lange-rail" data-track-progress>
                  <div class="g-rail-fill lange-rail-fill" data-progress-fill></div>
                  <div class="g-cursor-carrier" data-progress-carrier>
                    <span class="lange-diamond"></span>
                  </div>
                </div>
              </div>
            </div>

            ${tt("dock-right")}
          </div>
        </div>
      </main>`;if(t==="nixie"){const s=Array.from({length:30},(i,n)=>`<span class="vfd-seg ${n>=25?"is-hot":""}" data-vfd-seg="${n}"></span>`).join("");return`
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
            ${H("data-clock-d0","ns0")}
            ${H("data-clock-d1","ns1")}
            <div class="nixie-dots is-big"><span></span><span></span></div>
            ${H("data-clock-d2","ns2")}
            ${H("data-clock-d3","ns3")}
            <div class="nixie-gap"></div>
            ${H("data-clock-s0","ns4",!0)}
            ${H("data-clock-s1","ns5",!0)}
          </div>

          <!-- 音乐沉浸：4 支紧凑灯管左泊 + 复古 VFD 玻璃显像窗 -->
          <div class="mode-music nixie-music-row">
            <div class="nixie-compact-rack">
              ${H("data-clock-d0","nm0")}
              ${H("data-clock-d1","nm1")}
              <div class="nixie-dots"><span></span><span></span></div>
              ${H("data-clock-d2","nm2")}
              ${H("data-clock-d3","nm3")}
            </div>
            <div class="vfd-window">
              <div class="vfd-head">
                <span>VFD · LINE MONITOR</span>
                <span class="vfd-time" data-track-time>00:00</span>
              </div>
              ${J("is-left-stage")}
              <div class="vfd-seg-row" data-vfd-row>${s}</div>
            </div>
          </div>
        </div>

        ${tt("dock-right")}
      </main>`}return t==="song"?`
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
              ${J()}
              <div class="g-rail song-rail" data-track-progress>
                <div class="g-rail-fill song-rail-fill" data-progress-fill></div>
                <div class="g-cursor-carrier" data-progress-carrier>
                  <span class="song-cinnabar-dot"></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        ${tt("dock-right")}
      </main>`:t==="leica"?`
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

            <div class="center-lyric-block">${J()}</div>

            <div class="leica-foot">
              <span data-track-time>T 00:00</span>
              <span>20:9</span>
            </div>
          </div>
        </div>

        ${tt("dock-leica")}
      </main>`:t==="deco"?`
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
              ${J()}
              <div class="g-rail deco-rail" data-track-progress>
                <div class="g-rail-fill deco-rail-fill" data-progress-fill></div>
                <div class="g-cursor-carrier" data-progress-carrier>
                  <span class="deco-diamond"></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        ${tt("dock-padded")}
      </main>`:t==="solari"?`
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
              <span>TRACK · LYRIC FLAP</span>
              <span class="sf-plate-tag">CIFRA 3</span>
            </div>
            ${J()}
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
            ${tt()}
          </div>
          <span class="sf-rivet" aria-hidden="true"></span>
        </footer>
      </main>`:t==="opera"?`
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
          <div class="opera-turntable">${Go()}</div>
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
                ${J("is-left-stage")}
                <div class="g-rail opera-rail" data-track-progress>
                  <div class="g-rail-fill opera-rail-fill" data-progress-fill></div>
                  <div class="g-cursor-carrier" data-progress-carrier>
                    <span class="opera-dot"></span>
                  </div>
                </div>
              </div>
            </div>

            ${tt("dock-right")}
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
          ${J()}
          <div class="g-rail mc-rail" data-track-progress>
            <div class="g-rail-fill mc-rail-fill" data-progress-fill></div>
            <div class="g-cursor-carrier" data-progress-carrier>
              <span class="mc-rail-dot"></span>
            </div>
          </div>
        </div>

        <div class="mc-bottom-deck">
          ${Ys("INPUT",-42,"mkl")}
          <div class="mc-dock-center">${tt()}</div>
          ${Ys("GAIN",34,"mkr")}
        </div>
      </div>

      <div class="mc-bezel-bottom" aria-hidden="true">
        <span class="mc-screw"></span>
        <span class="mc-spec">AUTOFORMER · 200W + 200W · 2Ω 4Ω 8Ω</span>
        <span class="mc-screw"></span>
      </div>
    </main>`}function un(e){const t=e.querySelector('[data-lange-hand="h"]'),s=e.querySelector('[data-lange-hand="m"]'),i=e.querySelector('[data-lange-hand="s"]');if(!t||!s||!i)return;const n=new Date,a=n.getSeconds()+n.getMilliseconds()/1e3,r=n.getMinutes()*60+a,o=n.getHours()%12*3600+r;i.style.animation=`langeSweep 60s linear -${a.toFixed(3)}s infinite`,s.style.animation=`langeSweep 3600s linear -${r.toFixed(2)}s infinite`,t.style.animation=`langeSweep 43200s linear -${o.toFixed(2)}s infinite`}function Wo(e,t,s=!1){for(const[i,n]of Object.entries(t)){const a=e.querySelector(`.sf-card[data-sf-slot="${i}"]`);if(!a)continue;const r=a.querySelector("[data-sf-top]"),o=a.querySelector("[data-sf-bot]"),c=a.querySelector("[data-sf-ftop]"),d=a.querySelector("[data-sf-fbot]"),l=d==null?void 0:d.parentElement;if(!r||!o||!c||!d||!l)continue;const u=a.dataset.val;if(s||u===void 0){a._sfCleanup&&a._sfCleanup(),a.classList.remove("is-flipping"),a.dataset.val=n,r.textContent=n,o.textContent=n,c.textContent=n,d.textContent=n;continue}if(u===n)continue;a._sfCleanup&&a._sfCleanup();const h=(a._sfSeq||0)+1;a._sfSeq=h,a.classList.remove("is-flipping"),a.dataset.val=n,r.textContent=n,o.textContent=u,c.textContent=u,d.textContent=n,a.offsetWidth,a.classList.add("is-flipping");const p=()=>{a._sfSeq===h&&(a._sfCleanup&&a._sfCleanup(),o.textContent=n,c.textContent=n,a.classList.remove("is-flipping"))},x=g=>{g.target===l&&p()};l.addEventListener("animationend",x);const v=window.setTimeout(p,640);a._sfCleanup=()=>{l.removeEventListener("animationend",x),window.clearTimeout(v),a._sfCleanup=null}}}const Uo={type:"spring",stiffness:360,damping:28,mass:.9},zo={type:"spring",stiffness:320,damping:32,mass:.95},Zs={type:"spring",stiffness:420,damping:30,mass:.8},Qs=3200,Ho=45e3,Xo={width:17.5,height:5.5,radius:2.75},jo={width:35,height:7.25,radius:3.625},Yo=[{id:"wechat",name:"微信",icon_url:"/icons/wechat.svg",color:"#07C160",unread:!1},{id:"qq",name:"QQ",icon_url:"/icons/qq.svg",color:"#12B7F5",unread:!1},{id:"antigravity",name:"Antigravity",icon_url:"/icons/antigravity.svg",color:"#3186FF",unread:!1},{id:"gemini",name:"Gemini",icon_url:"/icons/gemini.svg",color:"#4285F4",unread:!1},{id:"claude",name:"Claude",icon_url:"/icons/claude.svg",color:"#D97757",unread:!1},{id:"openai",name:"OpenAI",icon_url:"/icons/openai.svg",color:"#E5E5EA",unread:!1}],S=document.getElementById("theme-stage");let f={};const at=new Map,G=new Map,ft=new Map;let P="island",ke=0,re=!1,Gt=!1,X=null,Oe="",Ne="",Js="",Dt=null,oe=0,ht="",qt=!1,Ge=0,qe=0,Ke=0,le=0,jt=-1,Yt="",Zt=-1,dt=!1,Pt=0,B=0,We=0,Rt=null,It=null,Qt=null,R=null,Bt=1500,xt=null,Jt=null;function fn(){const e=parseFloat(getComputedStyle(document.documentElement).fontSize);return Number.isFinite(e)&&e>0?e:16}function ce(e,t){if(typeof e!="string")return`rgba(245, 245, 247, ${t})`;const s=e.trim().replace("#",""),i=s.length===3?s.split("").map(o=>o+o).join(""):s;if(!/^[0-9a-fA-F]{6}$/.test(i))return`rgba(245, 245, 247, ${t})`;const n=parseInt(i.slice(0,2),16),a=parseInt(i.slice(2,4),16),r=parseInt(i.slice(4,6),16);return`rgba(${n}, ${a}, ${r}, ${t})`}function it(e){const t=Math.max(0,Math.floor(e/1e3)),s=String(Math.floor(t/60)).padStart(2,"0"),i=String(t%60).padStart(2,"0");return`${s}:${i}`}function Zo(){if(!dt||B<=0)return Pt;const e=We>0?Math.max(0,performance.now()-We):0;return Math.min(B,Pt+e)}function Qo(){f={screen:S.querySelector(".screen"),islandPill:S.querySelector("#island-pill"),islandGlow:S.querySelector("#island-glow"),islandIdle:S.querySelector("#island-idle"),islandAlert:S.querySelector("#island-alert"),alertBox:S.querySelector("[data-alert-box]"),alertIcon:S.querySelector("[data-alert-icon]"),alertTitle:S.querySelector("[data-alert-title]"),alertSubtitle:S.querySelector("[data-alert-subtitle]"),alertTime:S.querySelector("[data-alert-time]"),lyricStage:S.querySelector("[data-lyric-stage]"),lyricWrap:S.querySelector("[data-lyric-wrap]"),lyricLine:S.querySelector("[data-lyric-line]"),lyricBase:S.querySelector("[data-lyric-base]"),lyricFill:S.querySelector("[data-lyric-fill]"),dockStage:S.querySelector("[data-dock-stage]"),dockStrip:S.querySelector("[data-dock-strip]"),trackProgress:S.querySelector("[data-track-progress]"),progressFill:S.querySelector("[data-progress-fill]"),progressCarrier:S.querySelector("[data-progress-carrier]"),vfdSegs:Array.from(S.querySelectorAll("[data-vfd-seg]")),tonearm:S.querySelector("[data-tonearm]"),trackTimeEls:Array.from(S.querySelectorAll("[data-track-time]")),clockHhEls:Array.from(S.querySelectorAll("[data-clock-hh]")),clockMmEls:Array.from(S.querySelectorAll("[data-clock-mm]")),clockSsEls:Array.from(S.querySelectorAll("[data-clock-ss]")),clockDigits:{d0:Array.from(S.querySelectorAll("[data-clock-d0]")),d1:Array.from(S.querySelectorAll("[data-clock-d1]")),d2:Array.from(S.querySelectorAll("[data-clock-d2]")),d3:Array.from(S.querySelectorAll("[data-clock-d3]")),s0:Array.from(S.querySelectorAll("[data-clock-s0]")),s1:Array.from(S.querySelectorAll("[data-clock-s1]"))}}}function Jo(){fe(),Ue(),X!==null&&(window.clearTimeout(X),X=null),Gt=!1;for(const e of ft.keys())ue(e);G.clear(),ht="",qt=!1,jt=-1,Yt="",Zt=-1}function tl(){if(!Dt)return null;const e={...Dt};if(e.playing&&oe>0){const t=Math.max(0,Math.round(performance.now()-oe));if(e.line){e.duration_ms=Math.max(0,(e.duration_ms||0)-t);const s=e.line_total_ms||(e.line_elapsed_ms||0)+(Dt.duration_ms||0);e.line_elapsed_ms=Math.min(s,(e.line_elapsed_ms||0)+t)}e.track_duration_ms>0&&(e.track_pos_ms=Math.min(e.track_duration_ms,(e.track_pos_ms||0)+t))}return e}function de(e){P=me(e),Jo(),S.innerHTML=Ko(P),Qo(),P==="island"&&mn(),P==="lange"&&un(S),hn(!0),yn(Array.from(at.values())),ze(tl(),!0),re=!0}function ti(e){const t=me(e);if(re&&t===P)return;if(!re){de(t);return}ke+=1;const s=ke;S.classList.add("is-switching"),window.setTimeout(()=>{s===ke&&(de(t),S.offsetWidth,S.classList.remove("is-switching"))},370)}function hn(e=!1){var r,o,c,d,l,u;const t=new Date,s=String(t.getHours()).padStart(2,"0"),i=String(t.getMinutes()).padStart(2,"0"),n=String(t.getSeconds()).padStart(2,"0"),a=`${s}:${i}`;if(e||s!==Oe){Oe=s;for(const h of f.clockHhEls||[])h.textContent=s;for(const h of((r=f.clockDigits)==null?void 0:r.d0)||[])h.textContent=s[0];for(const h of((o=f.clockDigits)==null?void 0:o.d1)||[])h.textContent=s[1]}if(e||i!==Ne){Ne=i;for(const h of f.clockMmEls||[])h.textContent=i;for(const h of((c=f.clockDigits)==null?void 0:c.d2)||[])h.textContent=i[0];for(const h of((d=f.clockDigits)==null?void 0:d.d3)||[])h.textContent=i[1]}if((e||f.alertTime)&&f.alertTime&&f.alertTime.textContent!==a&&(f.alertTime.textContent=a),e||n!==Js){Js=n;const h=`:${n}`;for(const p of f.clockSsEls||[])p.textContent=h;for(const p of((l=f.clockDigits)==null?void 0:l.s0)||[])p.textContent=n[0];for(const p of((u=f.clockDigits)==null?void 0:u.s1)||[])p.textContent=n[1]}P==="solari"&&Wo(S,{d0:s[0],d1:s[1],d2:i[0],d3:i[1],s0:n[0],s1:n[1]},e),vn()}function pn(){hn(!1);const t=Math.max(120,1e3-new Date().getMilliseconds()+8);window.setTimeout(pn,t)}function us(e){const t=fn(),s=e?jo:Xo;return{width:Math.round(s.width*t),height:Math.round(s.height*t),borderRadius:Math.round(s.radius*t)}}function mn(){if(!f.islandPill)return;const e=us(Gt);f.islandPill.style.width=`${e.width}px`,f.islandPill.style.height=`${e.height}px`,f.islandPill.style.borderRadius=`${e.borderRadius}px`}function el(e){var t;if(e){if(X!==null&&(window.clearTimeout(X),X=null),f.alertIcon&&(f.alertIcon.src=e.icon_url,f.alertIcon.alt=e.name),f.alertTitle&&(f.alertTitle.textContent=e.name),f.alertTime&&(f.alertTime.textContent=`${Oe||"00"}:${Ne||"00"}`),P==="island"&&f.islandPill){f.alertSubtitle&&(f.alertSubtitle.textContent="新提醒 · 等待查看"),f.islandPill.style.setProperty("--island-border",ce(e.color,.42)),f.islandPill.style.setProperty("--island-glow",ce(e.color,.28)),f.islandPill.dataset.expanded="true",(t=f.islandAlert)==null||t.setAttribute("aria-hidden","false");const s=us(!0);Gt=!0,I(f.islandPill,{width:`${s.width}px`,height:`${s.height}px`,borderRadius:`${s.borderRadius}px`},Uo),I(f.islandIdle,{opacity:0,scale:.9},{duration:.16,ease:"easeOut"}),I(f.islandAlert,{opacity:[0,1],scale:[.94,1],y:[4,0]},{duration:.3,delay:.06,ease:[.22,1,.36,1]}),I(f.islandGlow,{opacity:[0,.95,.48]},{duration:.85,ease:"easeOut"}),X=window.setTimeout(sl,Qs);return}f.alertBox&&(f.alertBox.setAttribute("aria-hidden","false"),f.alertBox.classList.add("is-open"),X=window.setTimeout(()=>{X=null,f.alertBox&&(f.alertBox.classList.remove("is-open"),f.alertBox.setAttribute("aria-hidden","true"))},Qs))}}function sl(){var t;if(X=null,!Gt||!f.islandPill)return;Gt=!1,f.islandPill.dataset.expanded="false",(t=f.islandAlert)==null||t.setAttribute("aria-hidden","true");const e=us(!1);I(f.islandAlert,{opacity:0,scale:.95},{duration:.15,ease:"easeIn"}),I(f.islandGlow,{opacity:0},{duration:.24,ease:"easeOut"}),I(f.islandPill,{width:`${e.width}px`,height:`${e.height}px`,borderRadius:`${e.borderRadius}px`},zo),I(f.islandIdle,{opacity:[0,1],scale:[.92,1]},{duration:.28,delay:.08,ease:[.22,1,.36,1]})}function te(){var t,s;const e=G.size>0;(t=f.dockStage)==null||t.classList.toggle("is-empty",!e),(s=f.screen)==null||s.classList.toggle("no-dock",!e)}function ue(e){const t=ft.get(e);if(t){for(const s of t)window.clearTimeout(s);ft.delete(e)}}function gn(e){const t=document.createElement("div");t.className="dock-item",t.dataset.appId=e.id,t.style.setProperty("--app-color",e.color),t.style.setProperty("--app-border",ce(e.color,.48)),t.style.setProperty("--app-glow",ce(e.color,.24));const s=document.createElement("div");s.className="dock-slot";const i=document.createElement("img");i.className="dock-icon",i.src=e.icon_url,i.alt=e.name,i.loading="eager";const n=document.createElement("span");return n.className="dock-dot",s.appendChild(i),t.appendChild(s),t.appendChild(n),t}function yn(e){for(const t of ft.keys())ue(t);at.clear(),G.clear(),f.dockStrip&&(f.dockStrip.innerHTML="");for(const t of e)if(at.set(t.id,{...t}),t.unread&&f.dockStrip){const s=gn(t);f.dockStrip.appendChild(s),G.set(t.id,s)}te()}function il(e,t,s){const i=at.get(e);if(!i||(i.unread=!!t,!f.dockStrip))return;if(i.unread){ue(e);let o=G.get(e)||f.dockStrip.querySelector(`.dock-item[data-app-id="${CSS.escape(e)}"]`);o?(G.set(e,o),o.classList.remove("is-extinguishing","is-collapsing"),te(),I(o,{opacity:1,scale:[.94,1.05,1],y:0},Zs)):(o=gn(i),f.dockStrip.appendChild(o),G.set(e,o),te(),I(o,{opacity:[0,1],scale:[.82,1.05,1],y:[8,0]},Zs)),s&&el(i);return}const n=G.get(e);if(!n)return;G.delete(e),ue(e);const a=G.size===0;n.classList.add("is-extinguishing"),I(n,{opacity:0,scale:.9,y:6},{delay:.14,duration:.72,ease:[.22,1,.36,1]});const r=[];a?(r.push(window.setTimeout(te,640)),r.push(window.setTimeout(()=>{ft.delete(e),G.has(e)||n.remove()},1220))):(r.push(window.setTimeout(()=>n.classList.add("is-collapsing"),660)),r.push(window.setTimeout(()=>{ft.delete(e),G.has(e)||n.remove()},1100))),ft.set(e,r)}function Ue(){It&&(It.cancel(),It=null),Qt&&(Qt.cancel(),Qt=null)}function vn(){const e=dt&&B>1e3,t=Zo(),s=e?Math.max(0,Math.min(1,t/B)):0;if(f.vfdSegs&&f.vfdSegs.length){const i=e?Math.round(s*f.vfdSegs.length):0;for(let n=0;n<f.vfdSegs.length;n+=1)f.vfdSegs[n].classList.toggle("is-lit",n<i)}if(f.tonearm){const i=dt?(20+s*19).toFixed(1):"2";f.tonearm.style.transform=`rotate(${i}deg)`}if(f.trackTimeEls&&f.trackTimeEls.length){let i;P==="leica"?i=e?`T ${it(t)} / ${it(B)}`:"T --:--":P==="mcintosh"?i=e?`OUTPUT · ${it(t)} / ${it(B)}`:dt?"OUTPUT · ACTIVE":"OUTPUT · STANDBY":P==="solari"?i=e?`${it(t)} / ${it(B)}`:dt?"ON AIR":"ON TIME":i=e?`${it(t)} / ${it(B)}`:"--:--";for(const n of f.trackTimeEls)n.textContent!==i&&(n.textContent=i)}}function nl(e,t,s,i,n,a){var u,h;if(dt=!!e,B=typeof s=="number"&&Number.isFinite(s)&&s>1e3?s:0,Pt=typeof t=="number"&&Number.isFinite(t)&&t>0?Math.min(B||t,t):0,We=performance.now(),vn(),!(dt&&B>1e3)){Ue(),Yt="",Zt=n,(u=f.trackProgress)==null||u.classList.remove("is-active"),f.progressFill&&(f.progressFill.style.transform="scaleX(0)"),f.progressCarrier&&(f.progressCarrier.style.transform="translateX(0%)");return}if((h=f.trackProgress)==null||h.classList.add("is-active"),i===Yt&&n===Zt&&!a&&It)return;Yt=i,Zt=n,Ue();const d=Math.max(0,Math.min(1,Pt/B)),l=Math.max(0,B-Pt);if(l<=80||d>=.998){f.progressFill&&(f.progressFill.style.transform="scaleX(1)"),f.progressCarrier&&(f.progressCarrier.style.transform="translateX(100%)");return}if(f.progressFill){const p=`scaleX(${d.toFixed(4)})`;f.progressFill.style.transform=p,It=f.progressFill.animate([{transform:p},{transform:"scaleX(1)"}],{duration:l,easing:"linear",fill:"forwards"})}if(f.progressCarrier){const p=`translateX(${(d*100).toFixed(3)}%)`;f.progressCarrier.style.transform=p,Qt=f.progressCarrier.animate([{transform:p},{transform:"translateX(100%)"}],{duration:l,easing:"linear",fill:"forwards"})}}function fe(){Rt&&(Rt.stop(),Rt=null),f.lyricFill&&(f.lyricFill.style.animation="none")}function ei(e){f.lyricFill&&(f.lyricFill.style.webkitMaskPosition=`${e} 0%`,f.lyricFill.style.maskPosition=`${e} 0%`)}function xn(e,t=0,s=0){if(fe(),!f.lyricWrap||!f.lyricLine||!f.lyricFill||(f.lyricWrap.classList.remove("is-marquee"),f.lyricLine.style.transform="",ei("100%"),!qt||!ht))return;const i=Math.max(3200,ht.length*220),n=Number.isFinite(s)&&s>0?s:0,a=Number.isFinite(e)&&e>0?e:0,r=Number.isFinite(t)&&t>400?t:a>400?a+n:i,o=Math.min(r,n),c=a>0?a:Math.max(0,r-o),d=Math.max(200,o+c),l=Math.max(0,Math.min(1,o/d));if(c<=80||l>=.995)ei("0%");else{f.lyricFill.offsetWidth;const F=(d/1e3).toFixed(3),E=o>0?`-${(o/1e3).toFixed(3)}s`:"0s";f.lyricFill.style.animation=`lyricMaskSweep ${F}s linear ${E} 1 forwards`}const u=f.lyricWrap.classList.contains("is-left-stage")?2:7,h=Math.round(fn()*u),p=f.lyricWrap.clientWidth-h,x=f.lyricLine.scrollWidth;if(p<=0||x<=p)return;const v=Math.ceil(x-p);f.lyricWrap.classList.add("is-marquee");const g=Math.max(1.2,r/1e3),y=o/1e3,A=Math.min(.9,g*.18),M=Math.min(.6,g*.14),w=Math.max(.8,g-A-M),k=A+w;if(y>=k)f.lyricLine.style.transform=`translateX(${-v}px)`;else if(y<=A)Rt=I(f.lyricLine,{x:[0,-v]},{delay:Math.max(0,A-y),duration:w,ease:"linear"});else{const F=Math.max(0,Math.min(1,(y-A)/w)),E=-Math.round(v*F),T=Math.max(.15,k-y);Rt=I(f.lyricLine,{x:[E,-v]},{duration:T,ease:"linear"})}}function ze(e,t=!1){var g,y,A,M;Dt=e?{...e}:null,oe=performance.now();const s=!!(e&&e.playing),i=e&&typeof e.line=="string"?e.line.trim():"",n=e&&typeof e.title=="string"?e.title:"",a=e&&typeof e.artist=="string"?e.artist:"",r=e&&typeof e.duration_ms=="number"&&Number.isFinite(e.duration_ms)?e.duration_ms:0,o=e&&typeof e.line_total_ms=="number"&&Number.isFinite(e.line_total_ms)?e.line_total_ms:0,c=e&&typeof e.line_elapsed_ms=="number"&&Number.isFinite(e.line_elapsed_ms)?e.line_elapsed_ms:0,d=e&&typeof e.track_pos_ms=="number"&&Number.isFinite(e.track_pos_ms)?e.track_pos_ms:0,l=e&&typeof e.track_duration_ms=="number"&&Number.isFinite(e.track_duration_ms)?e.track_duration_ms:0,u=e&&typeof e.sync_seq=="number"&&Number.isFinite(e.sync_seq)?e.sync_seq:0,h=s?"true":"false";if(f.screen&&(f.screen.dataset.music=h),f.islandPill&&(f.islandPill.dataset.music=h),nl(s,d,l,`${n}|${a}`,u,t),!(s&&i.length>0)){qt=!1,ht="",Ge=0,qe=0,Ke=0,le=0,jt=u,fe(),f.lyricBase&&(f.lyricBase.textContent=""),f.lyricFill&&(f.lyricFill.textContent=""),P==="island"&&((g=f.lyricStage)==null||g.classList.add("is-collapsed"),(y=f.screen)==null||y.classList.add("no-lyrics"));return}P==="island"&&((A=f.lyricStage)==null||A.classList.remove("is-collapsed"),(M=f.screen)==null||M.classList.remove("no-lyrics")),qt=!0;const x=i!==ht;(x||u!==jt||t)&&(ht=i,Ge=r,qe=o,Ke=c,le=performance.now(),jt=u,fe(),f.lyricBase&&(f.lyricBase.textContent=i),f.lyricFill&&(f.lyricFill.textContent=i),xn(r,o,c),x&&f.lyricWrap&&I(f.lyricWrap,{opacity:[0,1],y:[12,0]},{duration:.42,ease:[.22,1,.36,1]}))}function bn(){Jt!==null&&(window.clearTimeout(Jt),Jt=null)}function si(e){bn(),Jt=window.setTimeout(()=>{R===e&&e.readyState===WebSocket.OPEN&&e.close()},Ho)}function al(e){let t;try{t=JSON.parse(e)}catch{return}switch(t.type){case"ping":break;case"init_state":if(Array.isArray(t.apps)){at.clear();for(const s of t.apps)at.set(s.id,{...s})}Dt=t.lyrics?{...t.lyrics}:null,oe=performance.now(),t.theme&&me(t.theme)!==P?ti(t.theme):re?(yn(Array.from(at.values())),ze(t.lyrics||null,!0)):de(t.theme||P);break;case"theme_update":t.theme&&ti(t.theme);break;case"app_badge":il(t.app_id,t.unread,!!t.trigger_island);break;case"lyric_update":ze(t,!1);break}}function He(){if(xt!==null&&(window.clearTimeout(xt),xt=null),R&&(R.readyState===WebSocket.OPEN||R.readyState===WebSocket.CONNECTING))return;const e=location.protocol==="https:"?"wss:":"ws:",t=location.host||"127.0.0.1:8765",s=`${e}//${t}/ws`;let i;try{i=new WebSocket(s)}catch{ii();return}R=i,i.addEventListener("open",()=>{R===i&&(Bt=1500,si(i))}),i.addEventListener("message",n=>{R===i&&(si(i),al(n.data))}),i.addEventListener("close",()=>{R===i&&(bn(),R=null,ii())}),i.addEventListener("error",()=>{R===i&&i.close()})}function ii(){if(xt!==null)return;const e=Bt;Bt=Math.min(5e3,Math.round(Bt*1.5)),xt=window.setTimeout(()=>{xt=null,He()},e)}function rl(){for(const e of Yo)at.set(e.id,{...e});de("island"),pn(),window.addEventListener("resize",()=>{if(mn(),qt&&ht){const e=le>0?Math.max(0,Math.round(performance.now()-le)):0;xn(Math.max(0,Ge-e),qe,Ke+e)}}),document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")if(P==="lange"&&un(S),R&&R.readyState===WebSocket.OPEN)try{R.send("sync")}catch{R.close()}else Bt=1500,He()}),He()}rl();
