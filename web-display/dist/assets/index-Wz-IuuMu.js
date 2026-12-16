(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))i(n);new MutationObserver(n=>{for(const a of n)if(a.type==="childList")for(const r of a.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&i(r)}).observe(document,{childList:!0,subtree:!0});function s(n){const a={};return n.integrity&&(a.integrity=n.integrity),n.referrerPolicy&&(a.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?a.credentials="include":n.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function i(n){if(n.ep)return;n.ep=!0;const a=s(n);fetch(n.href,a)}})();function wn(t,e){t.indexOf(e)===-1&&t.push(e)}function Xe(t,e){const s=t.indexOf(e);s>-1&&t.splice(s,1)}const rt=(t,e,s)=>s>e?e:s<t?t:s;let he=()=>{};const ot={},ni=t=>/^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(t),Tn=t=>typeof t=="object"&&t!==null,ai=t=>/^0[^.\s]+$/u.test(t);function ri(t){let e;return()=>(e===void 0&&(e=t()),e)}const wt=t=>t,je=(...t)=>t.reduce((e,s)=>i=>s(e(i))),Ye=(t,e,s)=>{const i=e-t;return i?(s-t)/i:1};class oi{constructor(){this.subscriptions=[]}add(e){return wn(this.subscriptions,e),()=>Xe(this.subscriptions,e)}notify(e,s,i){const n=this.subscriptions.length;if(n)if(n===1)this.subscriptions[0](e,s,i);else for(let a=0;a<n;a++){const r=this.subscriptions[a];r&&r(e,s,i)}}getSize(){return this.subscriptions.length}clear(){this.subscriptions.length=0}}const q=t=>t*1e3,W=t=>t/1e3,li=(t,e)=>e?t*(1e3/e):0,Sn=(t,e,s)=>{const i=e-t;return((s-t)%i+i)%i+t},ci=(t,e,s)=>(((1-3*s+3*e)*t+(3*s-6*e))*t+3*e)*t,An=1e-7,Mn=12;function Cn(t,e,s,i,n){let a,r,o=0;do r=e+(s-e)/2,a=ci(r,i,n)-t,a>0?s=r:e=r;while(Math.abs(a)>An&&++o<Mn);return r}function Kt(t,e,s,i){if(t===e&&s===i)return wt;const n=a=>Cn(a,0,1,t,s);return a=>a===0||a===1?a:ci(n(a),e,i)}const di=t=>e=>e<=.5?t(2*e)/2:(2-t(2*(1-e)))/2,Ze=t=>e=>1-t(1-e),ui=Kt(.33,1.53,.69,.99),Qe=Ze(ui),fi=di(Qe),hi=t=>t>=1?1:(t*=2)<1?.5*Qe(t):.5*(2-Math.pow(2,-10*(t-1))),Je=t=>1-Math.sin(Math.acos(t)),Fn=Ze(Je),pi=di(Je),Vn=Kt(.42,0,1,1),En=Kt(0,0,.58,1),mi=Kt(.42,0,.58,1),gi=t=>Array.isArray(t)&&typeof t[0]!="number";function yi(t,e){return gi(t)?t[Sn(0,t.length,e)]:t}const vi=t=>Array.isArray(t)&&typeof t[0]=="number",Ln={linear:wt,easeIn:Vn,easeInOut:mi,easeOut:En,circIn:Je,circInOut:pi,circOut:Fn,backIn:Qe,backInOut:fi,backOut:ui,anticipate:hi},$n=t=>typeof t=="string",Ss=t=>{if(vi(t)){he(t.length===4);const[e,s,i,n]=t;return Kt(e,s,i,n)}else if($n(t))return Ln[t];return t},zt=["setup","read","resolveKeyframes","preUpdate","update","preRender","render","postRender"];function Dn(t){let e=new Set,s=new Set,i=!1,n=!1;const a=new WeakSet;let r={delta:0,timestamp:0,isProcessing:!1};function o(u){a.has(u)&&(d.schedule(u),t()),u(r)}const d={schedule:(u,l=!1,f=!1)=>{const p=f&&i?e:s;return l&&a.add(u),p.add(u),u},cancel:u=>{s.delete(u),a.delete(u)},process:u=>{if(r=u,i){n=!0;return}i=!0;const l=e;e=s,s=l,e.forEach(o),e.clear(),i=!1,n&&(n=!1,d.process(u))}};return d}const Rn=40;function xi(t,e){let s=!1,i=!0;const n={delta:0,timestamp:0,isProcessing:!1},a=()=>s=!0,r=zt.reduce((C,T)=>(C[T]=Dn(a),C),{}),{setup:o,read:d,resolveKeyframes:u,preUpdate:l,update:f,preRender:h,render:p,postRender:v}=r,g=()=>{const C=ot.useManualTiming,T=C?n.timestamp:performance.now();s=!1,C||(n.delta=i?1e3/60:Math.max(Math.min(T-n.timestamp,Rn),1)),n.timestamp=T,n.isProcessing=!0,o.process(n),d.process(n),u.process(n),l.process(n),f.process(n),h.process(n),p.process(n),v.process(n),n.isProcessing=!1,s&&e&&(i=!1,t(g))},y=()=>{s=!0,i=!0,n.isProcessing||t(g)};return{schedule:zt.reduce((C,T)=>{const k=r[T];return C[T]=(F,V=!1,S=!1)=>(s||y(),k.schedule(F,V,S)),C},{}),cancel:C=>{for(let T=0;T<zt.length;T++)r[zt[T]].cancel(C)},state:n,steps:r}}const{schedule:j,cancel:we,state:ee}=xi(typeof requestAnimationFrame<"u"?requestAnimationFrame:wt,!0);let Xt;function Pn(){Xt=void 0}const N={now:()=>(Xt===void 0&&N.set(ee.isProcessing||ot.useManualTiming?ee.timestamp:performance.now()),Xt),set:t=>{Xt=t,queueMicrotask(Pn)}},bi=t=>e=>typeof e=="string"&&e.startsWith(t),ki=bi("--"),In=bi("var(--"),ts=t=>In(t)?Bn.test(t.split("/*")[0].trim()):!1,Bn=/var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;function As(t){return typeof t!="string"?!1:t.split("/*")[0].includes("var(--")}const Tt={test:t=>typeof t=="number",parse:parseFloat,transform:t=>t},Nt={...Tt,transform:t=>rt(0,1,t)},Ht={...Tt,default:1},Lt=t=>Math.round(t*1e5)/1e5,es=/-?(?:\d+(?:\.\d+)?|\.\d+)/gu;function Nn(t){return t==null}const _n=/^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,ss=(t,e)=>s=>!!(typeof s=="string"&&_n.test(s)&&s.startsWith(t)||e&&!Nn(s)&&Object.prototype.hasOwnProperty.call(s,e)),wi=(t,e,s)=>i=>{if(typeof i!="string")return i;const[n,a,r,o]=i.match(es);return{[t]:parseFloat(n),[e]:parseFloat(a),[s]:parseFloat(r),alpha:o!==void 0?parseFloat(o):1}},On=t=>rt(0,255,t),ge={...Tt,transform:t=>Math.round(On(t))},lt={test:ss("rgb","red"),parse:wi("red","green","blue"),transform:({red:t,green:e,blue:s,alpha:i=1})=>"rgba("+ge.transform(t)+", "+ge.transform(e)+", "+ge.transform(s)+", "+Lt(Nt.transform(i))+")"};function Gn(t){let e="",s="",i="",n="";return t.length>5?(e=t.substring(1,3),s=t.substring(3,5),i=t.substring(5,7),n=t.substring(7,9)):(e=t.substring(1,2),s=t.substring(2,3),i=t.substring(3,4),n=t.substring(4,5),e+=e,s+=s,i+=i,n+=n),{red:parseInt(e,16),green:parseInt(s,16),blue:parseInt(i,16),alpha:n?parseInt(n,16)/255:1}}const Te={test:ss("#"),parse:Gn,transform:lt.transform},Wt=t=>({test:e=>typeof e=="string"&&e.endsWith(t)&&e.split(" ").length===1,parse:parseFloat,transform:e=>`${e}${t}`}),et=Wt("deg"),vt=Wt("%"),m=Wt("px"),qn=Wt("vh"),Kn=Wt("vw"),Ms={...vt,parse:t=>vt.parse(t)/100,transform:t=>vt.transform(t*100)},yt={test:ss("hsl","hue"),parse:wi("hue","saturation","lightness"),transform:({hue:t,saturation:e,lightness:s,alpha:i=1})=>"hsla("+Math.round(t)+", "+vt.transform(Lt(e))+", "+vt.transform(Lt(s))+", "+Lt(Nt.transform(i))+")"},$={test:t=>lt.test(t)||Te.test(t)||yt.test(t),parse:t=>lt.test(t)?lt.parse(t):yt.test(t)?yt.parse(t):Te.parse(t),transform:t=>typeof t=="string"?t:t.hasOwnProperty("red")?lt.transform(t):yt.transform(t),getAnimatableNone:t=>{const e=$.parse(t);return e.alpha=0,$.transform(e)}},Wn=/(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;function Un(t){var e,s;return isNaN(t)&&typeof t=="string"&&(((e=t.match(es))==null?void 0:e.length)||0)+(((s=t.match(Wn))==null?void 0:s.length)||0)>0}const Ti="number",Si="color",zn="var",Hn="var(",Cs="${}",Xn=/var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;function bt(t){const e=t.toString(),s=[],i={color:[],number:[],var:[]},n=[];let a=0;const o=e.replace(Xn,d=>($.test(d)?(i.color.push(a),n.push(Si),s.push($.parse(d))):d.startsWith(Hn)?(i.var.push(a),n.push(zn),s.push(d)):(i.number.push(a),n.push(Ti),s.push(parseFloat(d))),++a,Cs)).split(Cs);return{values:s,split:o,indexes:i,types:n}}function jn(t){return bt(t).values}function Ai({split:t,types:e}){const s=t.length;return i=>{let n="";for(let a=0;a<s;a++)if(n+=t[a],i[a]!==void 0){const r=e[a];r===Ti?n+=Lt(i[a]):r===Si?n+=$.transform(i[a]):n+=i[a]}return n}}function Yn(t){return Ai(bt(t))}const Zn=t=>typeof t=="number"?0:$.test(t)?$.getAnimatableNone(t):t,Qn=(t,e)=>typeof t=="number"?e!=null&&e.trim().endsWith("/")?t:0:Zn(t);function Jn(t){const e=bt(t);return Ai(e)(e.values.map((i,n)=>Qn(i,e.split[n])))}const U={test:Un,parse:jn,createTransformer:Yn,getAnimatableNone:Jn};function ye(t,e,s){return s<0&&(s+=1),s>1&&(s-=1),s<1/6?t+(e-t)*6*s:s<1/2?e:s<2/3?t+(e-t)*(2/3-s)*6:t}function ta({hue:t,saturation:e,lightness:s,alpha:i}){t/=360,e/=100,s/=100;let n=0,a=0,r=0;if(!e)n=a=r=s;else{const o=s<.5?s*(1+e):s+e-s*e,d=2*s-o;n=ye(d,o,t+1/3),a=ye(d,o,t),r=ye(d,o,t-1/3)}return{red:Math.round(n*255),green:Math.round(a*255),blue:Math.round(r*255),alpha:i}}function se(t,e){return s=>s>0?e:t}const St=(t,e,s)=>t+(e-t)*s,ve=(t,e,s)=>{const i=t*t,n=s*(e*e-i)+i;return n<0?0:Math.sqrt(n)},ea=[Te,lt,yt],sa=t=>ea.find(e=>e.test(t));function Fs(t){const e=sa(t);if(!e)return!1;let s=e.parse(t);return e===yt&&(s=ta(s)),s}const Vs=(t,e)=>{const s=Fs(t),i=Fs(e);if(!s||!i)return se(t,e);const n={...s};return a=>(n.red=ve(s.red,i.red,a),n.green=ve(s.green,i.green,a),n.blue=ve(s.blue,i.blue,a),n.alpha=St(s.alpha,i.alpha,a),lt.transform(n))},Se=new Set(["none","hidden"]);function ia(t,e){return Se.has(t)?s=>s<=0?t:e:s=>s>=1?e:t}function na(t,e){return s=>St(t,e,s)}function is(t){return typeof t=="number"?na:typeof t=="string"?ts(t)?se:$.test(t)?Vs:oa:Array.isArray(t)?Mi:typeof t=="object"?$.test(t)?Vs:aa:se}function Mi(t,e){const s=[...t],i=s.length,n=t.map((a,r)=>is(a)(a,e[r]));return a=>{for(let r=0;r<i;r++)s[r]=n[r](a);return s}}function aa(t,e){const s={...t,...e},i={};for(const n in s)t[n]!==void 0&&e[n]!==void 0&&(i[n]=is(t[n])(t[n],e[n]));return n=>{for(const a in i)s[a]=i[a](n);return s}}function ra(t,e){const s=[],i={color:0,var:0,number:0};for(let n=0;n<e.values.length;n++){const a=e.types[n],r=t.indexes[a][i[a]],o=t.values[r]??0;s[n]=o,i[a]++}return s}const oa=(t,e)=>{const s=U.createTransformer(e),i=bt(t),n=bt(e);return i.indexes.var.length===n.indexes.var.length&&i.indexes.color.length===n.indexes.color.length&&i.indexes.number.length>=n.indexes.number.length?Se.has(t)&&!n.values.length||Se.has(e)&&!i.values.length?ia(t,e):je(Mi(ra(i,n),n.values),s):se(t,e)};function Ci(t,e,s){return typeof t=="number"&&typeof e=="number"&&typeof s=="number"?St(t,e,s):is(t)(t,e)}const la=t=>{const e=({timestamp:s})=>t(s);return{start:(s=!0)=>j.update(e,s),stop:()=>we(e),now:()=>ee.isProcessing?ee.timestamp:N.now()}},Fi=(t,e,s=10)=>{let i="";const n=Math.max(Math.round(e/s),2);for(let a=0;a<n;a++)i+=Math.round(t(a/(n-1))*1e4)/1e4+", ";return`linear(${i.substring(0,i.length-2)})`},ie=2e4;function ns(t){let e=0;const s=50;let i=t.next(e);for(;!i.done&&e<ie;)e+=s,i=t.next(e);return e>=ie?1/0:e}function Vi(t,e=100,s){const i=s({...t,keyframes:[0,e]}),n=Math.min(ns(i),ie);return{type:"keyframes",ease:a=>i.next(n*a).value/e,duration:W(n)}}const L={stiffness:100,damping:10,mass:1,velocity:0,duration:800,bounce:.3,visualDuration:.3,restSpeed:{granular:.01,default:2},restDelta:{granular:.005,default:.5},minDuration:.01,maxDuration:10,minDamping:.05,maxDamping:1};function Ae(t,e){return t*Math.sqrt(1-e*e)}const ca=12;function da(t,e,s){let i=s;for(let n=1;n<ca;n++)i=i-t(i)/e(i);return i}const xe=.001;function ua({duration:t=L.duration,bounce:e=L.bounce,velocity:s=L.velocity,mass:i=L.mass}){let n,a,r=1-e;r=rt(L.minDamping,L.maxDamping,r),t=rt(L.minDuration,L.maxDuration,W(t)),r<1?(n=u=>{const l=u*r,f=l*t,h=l-s,p=Ae(u,r),v=Math.exp(-f);return xe-h/p*v},a=u=>{const f=u*r*t,h=f*s+s,p=Math.pow(r,2)*Math.pow(u,2)*t,v=Math.exp(-f),g=Ae(Math.pow(u,2),r);return(-n(u)+xe>0?-1:1)*((h-p)*v)/g}):(n=u=>{const l=Math.exp(-u*t),f=(u-s)*t+1;return-xe+l*f},a=u=>{const l=Math.exp(-u*t),f=(s-u)*(t*t);return l*f});const o=5/t,d=da(n,a,o);if(t=q(t),isNaN(d))return{stiffness:L.stiffness,damping:L.damping,duration:t};{const u=Math.pow(d,2)*i;return{stiffness:u,damping:r*2*Math.sqrt(i*u),duration:t}}}const fa=["duration","bounce"],ha=["stiffness","damping","mass"];function Es(t,e){return e.some(s=>t[s]!==void 0)}function pa(t){let e={velocity:L.velocity,stiffness:L.stiffness,damping:L.damping,mass:L.mass,isResolvedFromDuration:!1,...t};if(!Es(t,ha)&&Es(t,fa))if(e.velocity=0,t.visualDuration){const s=t.visualDuration,i=2*Math.PI/(s*1.2),n=i*i,a=2*rt(.05,1,1-(t.bounce||0))*Math.sqrt(n);e={...e,mass:L.mass,stiffness:n,damping:a}}else{const s=ua({...t,velocity:0});e={...e,...s,mass:L.mass},e.isResolvedFromDuration=!0}return e}function _t(t=L.visualDuration,e=L.bounce){const s=typeof t!="object"?{visualDuration:t,keyframes:[0,1],bounce:e}:t;let{restSpeed:i,restDelta:n}=s;const a=s.keyframes[0],r=s.keyframes[s.keyframes.length-1],o={done:!1,value:a},{stiffness:d,damping:u,mass:l,duration:f,velocity:h,isResolvedFromDuration:p}=pa({...s,velocity:-W(s.velocity||0)}),v=h||0,g=u/(2*Math.sqrt(d*l)),y=r-a,x=W(Math.sqrt(d/l)),A=Math.abs(y)<5;i||(i=A?L.restSpeed.granular:L.restSpeed.default),n||(n=A?L.restDelta.granular:L.restDelta.default);let C,T,k,F,V,S;if(g<1)k=Ae(x,g),F=(v+g*x*y)/k,C=b=>{const E=Math.exp(-g*x*b);return r-E*(F*Math.sin(k*b)+y*Math.cos(k*b))},V=g*x*F+y*k,S=g*x*y-F*k,T=b=>Math.exp(-g*x*b)*(V*Math.sin(k*b)+S*Math.cos(k*b));else if(g===1){C=E=>r-Math.exp(-x*E)*(y+(v+x*y)*E);const b=v+x*y;T=E=>Math.exp(-x*E)*(x*b*E-v)}else{const b=x*Math.sqrt(g*g-1);C=O=>{const Y=Math.exp(-g*x*O),Z=Math.min(b*O,300);return r-Y*((v+g*x*y)*Math.sinh(Z)+b*y*Math.cosh(Z))/b};const E=(v+g*x*y)/b,_=g*x*E-y*b,z=g*x*y-E*b;T=O=>{const Y=Math.exp(-g*x*O),Z=Math.min(b*O,300);return Y*(_*Math.sinh(Z)+z*Math.cosh(Z))}}const M={calculatedDuration:p&&f||null,velocity:b=>q(T(b)),next:b=>{if(!p&&g<1){const _=Math.exp(-g*x*b),z=Math.sin(k*b),O=Math.cos(k*b),Y=r-_*(F*z+y*O),Z=q(_*(V*z+S*O));return o.done=Math.abs(Z)<=i&&Math.abs(r-Y)<=n,o.value=o.done?r:Y,o}const E=C(b);if(p)o.done=b>=f;else{const _=q(T(b));o.done=Math.abs(_)<=i&&Math.abs(r-E)<=n}return o.value=o.done?r:E,o},toString:()=>{const b=Math.min(ns(M),ie),E=Fi(_=>M.next(b*_).value,b,30);return b+"ms "+E},toTransition:()=>{}};return M}_t.applyToOptions=t=>{const e=Vi(t,100,_t);return t.ease=e.ease,t.duration=q(e.duration),t.type="keyframes",t};const ma=5;function Ei(t,e,s){const i=Math.max(e-ma,0);return li(s-t(i),e-i)}function Me({keyframes:t,velocity:e=0,power:s=.8,timeConstant:i=325,bounceDamping:n=10,bounceStiffness:a=500,modifyTarget:r,min:o,max:d,restDelta:u=.5,restSpeed:l}){const f=t[0],h={done:!1,value:f},p=S=>o!==void 0&&S<o||d!==void 0&&S>d,v=S=>o===void 0?d:d===void 0||Math.abs(o-S)<Math.abs(d-S)?o:d;let g=s*e;const y=f+g,x=r===void 0?y:r(y);x!==y&&(g=x-f);const A=S=>-g*Math.exp(-S/i),C=S=>x+A(S),T=S=>{const M=A(S),b=C(S);h.done=Math.abs(M)<=u,h.value=h.done?x:b};let k,F;const V=S=>{p(h.value)&&(k=S,F=_t({keyframes:[h.value,v(h.value)],velocity:Ei(C,S,h.value),damping:n,stiffness:a,restDelta:u,restSpeed:l}))};return V(0),{calculatedDuration:null,next:S=>{let M=!1;return!F&&k===void 0&&(M=!0,T(S),V(S)),k!==void 0&&S>=k?F.next(S-k):(!M&&T(S),h)}}}function ga(t,e,s){const i=[],n=s||ot.mix||Ci,a=t.length-1;for(let r=0;r<a;r++){let o=n(t[r],t[r+1]);if(e){const d=Array.isArray(e)?e[r]||wt:e;o=je(d,o)}i.push(o)}return i}function ya(t,e,{clamp:s=!0,ease:i,mixer:n}={}){const a=t.length;if(he(a===e.length),a===1)return()=>e[0];if(a===2&&e[0]===e[1])return()=>e[1];const r=t[0]===t[1];t[0]>t[a-1]&&(t=[...t].reverse(),e=[...e].reverse());const o=ga(e,i,n),d=o.length,u=l=>{if(r&&l<t[0])return e[0];let f=0;if(d>1)for(;f<t.length-2&&!(l<t[f+1]);f++);const h=Ye(t[f],t[f+1],l);return o[f](h)};return s?l=>u(rt(t[0],t[a-1],l)):u}function Li(t,e){const s=t[t.length-1];for(let i=1;i<=e;i++){const n=Ye(0,e,i);t.push(St(s,1,n))}}function $i(t){const e=[0];return Li(e,t.length-1),e}function va(t,e){return t.map(s=>s*e)}function xa(t,e){return t.map(()=>e||mi).splice(0,t.length-1)}function $t({duration:t=300,keyframes:e,times:s,ease:i="easeInOut"}){const n=gi(i)?i.map(Ss):Ss(i),a={done:!1,value:e[0]},r=va(s&&s.length===e.length?s:$i(e),t),o=ya(r,e,{ease:Array.isArray(n)?n:xa(e,n)});return{calculatedDuration:t,next:d=>(a.value=o(d),a.done=d>=t,a)}}const ba=t=>t!==null;function pe(t,{repeat:e,repeatType:s="loop"},i,n=1){const a=t.filter(ba),o=n<0||e&&s!=="loop"&&e%2===1?0:a.length-1;return!o||i===void 0?a[o]:i}const ka={decay:Me,inertia:Me,tween:$t,keyframes:$t,spring:_t};function Di(t){typeof t.type=="string"&&(t.type=ka[t.type])}class as{constructor(){this.updateFinished()}get finished(){return this._finished}updateFinished(){this._finished=new Promise(e=>{this.resolve=e})}notifyFinished(){this.resolve()}then(e,s){return this.finished.then(e,s)}}const wa=t=>t/100;class ne extends as{constructor(e){super(),this.state="idle",this.startTime=null,this.isStopped=!1,this.currentTime=0,this.holdTime=null,this.playbackSpeed=1,this.delayState={done:!1,value:void 0},this.stop=()=>{var i,n;const{motionValue:s}=this.options;s&&s.updatedAt!==N.now()&&this.tick(N.now()),this.isStopped=!0,this.state!=="idle"&&(this.teardown(),(n=(i=this.options).onStop)==null||n.call(i))},this.options=e,this.initAnimation(),this.play(),e.autoplay===!1&&this.pause()}initAnimation(){const{options:e}=this;Di(e);const{type:s=$t,repeat:i=0,repeatDelay:n=0,repeatType:a,velocity:r=0}=e;let{keyframes:o}=e;const d=s||$t;d!==$t&&typeof o[0]!="number"&&(this.mixKeyframes=je(wa,Ci(o[0],o[1])),o=[0,100]);const u=d({...e,keyframes:o});a==="mirror"&&(this.mirroredGenerator=d({...e,keyframes:[...o].reverse(),velocity:-r})),u.calculatedDuration===null&&(u.calculatedDuration=ns(u));const{calculatedDuration:l}=u;this.calculatedDuration=l,this.resolvedDuration=l+n,this.totalDuration=this.resolvedDuration*(i+1)-n,this.generator=u}updateTime(e){const s=Math.round(e-this.startTime)*this.playbackSpeed;this.holdTime!==null?this.currentTime=this.holdTime:this.currentTime=s}tick(e,s=!1){const{generator:i,totalDuration:n,mixKeyframes:a,mirroredGenerator:r,resolvedDuration:o,calculatedDuration:d}=this;if(this.startTime===null)return i.next(0);const{delay:u=0,keyframes:l,repeat:f,repeatType:h,repeatDelay:p,type:v,onUpdate:g,finalKeyframe:y}=this.options;this.speed>0?this.startTime=Math.min(this.startTime,e):this.speed<0&&(this.startTime=Math.min(e-n/this.speed,this.startTime)),s?this.currentTime=e:this.updateTime(e);const x=this.currentTime-u*(this.playbackSpeed>=0?1:-1),A=this.playbackSpeed>=0?x<0:x>n;this.currentTime=Math.max(x,0),this.state==="finished"&&this.holdTime===null&&(this.currentTime=n);let C=this.currentTime,T=i;if(f){const S=Math.min(this.currentTime,n)/o;let M=Math.floor(S),b=S%1;!b&&S>=1&&(b=1),b===1&&M--,M=Math.min(M,f+1),!!(M%2)&&(h==="reverse"?(b=1-b,p&&(b-=p/o)):h==="mirror"&&(T=r)),C=rt(0,1,b)*o}let k;A?(this.delayState.value=l[0],k=this.delayState):k=T.next(C),a&&!A&&(k.value=a(k.value));let{done:F}=k;!A&&d!==null&&(F=this.playbackSpeed>=0?this.currentTime>=n:this.currentTime<=0);const V=this.holdTime===null&&(this.state==="finished"||this.state==="running"&&F);return V&&v!==Me&&(k.value=pe(l,this.options,y,this.speed)),g&&g(k.value),V&&this.finish(),k}then(e,s){return this.finished.then(e,s)}get duration(){return W(this.calculatedDuration)}get iterationDuration(){const{delay:e=0}=this.options||{};return this.duration+W(e)}get time(){return W(this.currentTime)}set time(e){e=q(e),this.currentTime=e,this.startTime===null||this.holdTime!==null||this.playbackSpeed===0?this.holdTime=e:this.driver&&(this.startTime=this.driver.now()-e/this.playbackSpeed),this.driver?this.driver.start(!1):(this.startTime=0,this.state="paused",this.holdTime=e,this.tick(e))}getGeneratorVelocity(){const e=this.currentTime;if(e<=0)return this.options.velocity||0;if(this.generator.velocity)return this.generator.velocity(e);const s=this.generator.next(e).value;return Ei(i=>this.generator.next(i).value,e,s)}get speed(){return this.playbackSpeed}set speed(e){const s=this.playbackSpeed!==e;s&&this.driver&&this.updateTime(N.now()),this.playbackSpeed=e,s&&this.driver&&(this.time=W(this.currentTime))}play(){var n,a;if(this.isStopped)return;const{driver:e=la,startTime:s}=this.options;this.driver||(this.driver=e(r=>this.tick(r))),(a=(n=this.options).onPlay)==null||a.call(n);const i=this.driver.now();this.state==="finished"?(this.updateFinished(),this.startTime=i):this.holdTime!==null?this.startTime=i-this.holdTime:this.startTime||(this.startTime=s??i),this.state==="finished"&&this.speed<0&&(this.startTime+=this.calculatedDuration),this.holdTime=null,this.state="running",this.driver.start()}pause(){this.state="paused",this.updateTime(N.now()),this.holdTime=this.currentTime}complete(){this.state!=="running"&&this.play(),this.state="finished",this.holdTime=null}finish(){var e,s;this.notifyFinished(),this.teardown(),this.state="finished",(s=(e=this.options).onComplete)==null||s.call(e)}cancel(){var e,s;this.holdTime=null,this.startTime=0,this.tick(0),this.teardown(),(s=(e=this.options).onCancel)==null||s.call(e)}teardown(){this.state="idle",this.stopDriver(),this.startTime=this.holdTime=null}stopDriver(){this.driver&&(this.driver.stop(),this.driver=void 0)}sample(e){return this.startTime=0,this.tick(e,!0)}attachTimeline(e){var s;return this.options.allowFlatten&&(this.options.type="keyframes",this.options.ease="linear",this.initAnimation()),(s=this.driver)==null||s.stop(),e.observe(this)}}function Ta(t){for(let e=1;e<t.length;e++)t[e]??(t[e]=t[e-1])}const ct=t=>t*180/Math.PI,Ce=t=>{const e=ct(Math.atan2(t[1],t[0]));return Fe(e)},Sa={x:4,y:5,translateX:4,translateY:5,scaleX:0,scaleY:3,scale:t=>(Math.abs(t[0])+Math.abs(t[3]))/2,rotate:Ce,rotateZ:Ce,skewX:t=>ct(Math.atan(t[1])),skewY:t=>ct(Math.atan(t[2])),skew:t=>(Math.abs(t[1])+Math.abs(t[2]))/2},Fe=t=>(t=t%360,t<0&&(t+=360),t),Ls=Ce,$s=t=>Math.sqrt(t[0]*t[0]+t[1]*t[1]),Ds=t=>Math.sqrt(t[4]*t[4]+t[5]*t[5]),Aa={x:12,y:13,z:14,translateX:12,translateY:13,translateZ:14,scaleX:$s,scaleY:Ds,scale:t=>($s(t)+Ds(t))/2,rotateX:t=>Fe(ct(Math.atan2(t[6],t[5]))),rotateY:t=>Fe(ct(Math.atan2(-t[2],t[0]))),rotateZ:Ls,rotate:Ls,skewX:t=>ct(Math.atan(t[4])),skewY:t=>ct(Math.atan(t[1])),skew:t=>(Math.abs(t[1])+Math.abs(t[4]))/2};function Ve(t){return t.includes("scale")?1:0}function Ee(t,e){if(!t||t==="none")return Ve(e);const s=t.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);let i,n;if(s)i=Aa,n=s;else{const o=t.match(/^matrix\(([-\d.e\s,]+)\)$/u);i=Sa,n=o}if(!n)return Ve(e);const a=i[e],r=n[1].split(",").map(Ca);return typeof a=="function"?a(r):r[a]}const Ma=(t,e)=>{const{transform:s="none"}=getComputedStyle(t);return Ee(s,e)};function Ca(t){return parseFloat(t.trim())}const At=["transformPerspective","x","y","z","translateX","translateY","translateZ","scale","scaleX","scaleY","rotate","rotateX","rotateY","rotateZ","skew","skewX","skewY"],Mt=new Set([...At,"pathRotation"]),Rs=t=>t===Tt||t===m,Fa=new Set(["x","y","z"]),Va=At.filter(t=>!Fa.has(t));function Ea(t){const e=[];return Va.forEach(s=>{const i=t.getValue(s);i!==void 0&&(e.push([s,i.get()]),i.set(s.startsWith("scale")?1:0))}),e}const nt={width:({x:t},{paddingLeft:e="0",paddingRight:s="0",boxSizing:i})=>{const n=t.max-t.min;return i==="border-box"?n:n-parseFloat(e)-parseFloat(s)},height:({y:t},{paddingTop:e="0",paddingBottom:s="0",boxSizing:i})=>{const n=t.max-t.min;return i==="border-box"?n:n-parseFloat(e)-parseFloat(s)},top:(t,{top:e})=>parseFloat(e),left:(t,{left:e})=>parseFloat(e),bottom:({y:t},{top:e})=>parseFloat(e)+(t.max-t.min),right:({x:t},{left:e})=>parseFloat(e)+(t.max-t.min),x:(t,{transform:e})=>Ee(e,"x"),y:(t,{transform:e})=>Ee(e,"y")};nt.translateX=nt.x;nt.translateY=nt.y;const ut=new Set;let Le=!1,$e=!1,De=!1;function Ri(){if($e){const t=Array.from(ut).filter(i=>i.needsMeasurement),e=new Set(t.map(i=>i.element)),s=new Map;e.forEach(i=>{const n=Ea(i);n.length&&(s.set(i,n),i.render())}),t.forEach(i=>i.measureInitialState()),e.forEach(i=>{i.render();const n=s.get(i);n&&n.forEach(([a,r])=>{var o;(o=i.getValue(a))==null||o.set(r)})}),t.forEach(i=>i.measureEndState()),t.forEach(i=>{i.suspendedScrollY!==void 0&&window.scrollTo(0,i.suspendedScrollY)})}$e=!1,Le=!1,ut.forEach(t=>t.complete(De)),ut.clear()}function Pi(){ut.forEach(t=>{t.readKeyframes(),t.needsMeasurement&&($e=!0)})}function La(){De=!0,Pi(),Ri(),De=!1}class rs{constructor(e,s,i,n,a,r=!1){this.state="pending",this.isAsync=!1,this.needsMeasurement=!1,this.unresolvedKeyframes=[...e],this.onComplete=s,this.name=i,this.motionValue=n,this.element=a,this.isAsync=r}scheduleResolve(){this.state="scheduled",this.isAsync?(ut.add(this),Le||(Le=!0,j.read(Pi),j.resolveKeyframes(Ri))):(this.readKeyframes(),this.complete())}readKeyframes(){const{unresolvedKeyframes:e,name:s,element:i,motionValue:n}=this;if(e[0]===null){const a=n==null?void 0:n.get(),r=e[e.length-1];if(a!==void 0)e[0]=a;else if(i&&s){const o=i.readValue(s,r);o!=null&&(e[0]=o)}e[0]===void 0&&(e[0]=r),n&&a===void 0&&n.set(e[0])}Ta(e)}setFinalKeyframe(){}measureInitialState(){}renderEndStyles(){}measureEndState(){}complete(e=!1){this.state="complete",this.onComplete(this.unresolvedKeyframes,this.finalKeyframe,e),ut.delete(this)}cancel(){this.state==="scheduled"&&(ut.delete(this),this.state="pending")}resume(){this.state==="pending"&&this.scheduleResolve()}}const $a=t=>t.startsWith("--");function Ii(t,e,s){$a(e)?t.style.setProperty(e,s):t.style[e]=s}const Da={};function Bi(t,e){const s=ri(t);return()=>Da[e]??s()}const Ra=Bi(()=>window.ScrollTimeline!==void 0,"scrollTimeline"),Ni=Bi(()=>{try{document.createElement("div").animate({opacity:0},{easing:"linear(0, 1)"})}catch{return!1}return!0},"linearEasing"),Et=([t,e,s,i])=>`cubic-bezier(${t}, ${e}, ${s}, ${i})`,Ps={linear:"linear",ease:"ease",easeIn:"ease-in",easeOut:"ease-out",easeInOut:"ease-in-out",circIn:Et([0,.65,.55,1]),circOut:Et([.55,0,1,.45]),backIn:Et([.31,.01,.66,-.59]),backOut:Et([.33,1.53,.69,.99])};function _i(t,e){if(t)return typeof t=="function"?Ni()?Fi(t,e):"ease-out":vi(t)?Et(t):Array.isArray(t)?t.map(s=>_i(s,e)||Ps.easeOut):Ps[t]}function Pa(t,e,s,{delay:i=0,duration:n=300,repeat:a=0,repeatType:r="loop",ease:o="easeOut",times:d}={},u=void 0){const l={[e]:s};d&&(l.offset=d);const f=_i(o,n);Array.isArray(f)&&(l.easing=f);const h={delay:i,duration:n,easing:Array.isArray(f)?"linear":f,fill:"both",iterations:a+1,direction:r==="reverse"?"alternate":"normal"};return u&&(h.pseudoElement=u),t.animate(l,h)}function os(t){return typeof t=="function"&&"applyToOptions"in t}function Ia({type:t,...e}){return os(t)&&Ni()?t.applyToOptions(e):(e.duration??(e.duration=300),e.ease??(e.ease="easeOut"),e)}class Oi extends as{constructor(e){if(super(),this.finishedTime=null,this.isStopped=!1,this.manualStartTime=null,!e)return;const{element:s,name:i,keyframes:n,pseudoElement:a,allowFlatten:r=!1,finalKeyframe:o,onComplete:d}=e;this.isPseudoElement=!!a,this.allowFlatten=r,this.options=e,he(typeof e.type!="string");const u=Ia(e);this.animation=Pa(s,i,n,u,a),u.autoplay===!1&&this.animation.pause(),this.animation.onfinish=()=>{if(this.finishedTime=this.time,!a){const l=pe(n,this.options,o,this.speed);this.updateMotionValue&&this.updateMotionValue(l),Ii(s,i,l),this.animation.cancel()}d==null||d(),this.notifyFinished()}}play(){this.isStopped||(this.manualStartTime=null,this.animation.play(),this.state==="finished"&&this.updateFinished())}pause(){this.animation.pause()}complete(){var e,s;(s=(e=this.animation).finish)==null||s.call(e)}cancel(){try{this.animation.cancel()}catch{}}stop(){if(this.isStopped)return;this.isStopped=!0;const{state:e}=this;e==="idle"||e==="finished"||(this.updateMotionValue?this.updateMotionValue():this.commitStyles(),this.isPseudoElement||this.cancel())}commitStyles(){var s,i,n;const e=(s=this.options)==null?void 0:s.element;!this.isPseudoElement&&(e!=null&&e.isConnected)&&((n=(i=this.animation).commitStyles)==null||n.call(i))}get duration(){var s,i;const e=((i=(s=this.animation.effect)==null?void 0:s.getComputedTiming)==null?void 0:i.call(s).duration)||0;return W(Number(e))}get iterationDuration(){const{delay:e=0}=this.options||{};return this.duration+W(e)}get time(){return W(Number(this.animation.currentTime)||0)}set time(e){const s=this.finishedTime!==null;this.manualStartTime=null,this.finishedTime=null,this.animation.currentTime=q(e),s&&this.animation.pause()}get speed(){return this.animation.playbackRate}set speed(e){e<0&&(this.finishedTime=null),this.animation.playbackRate=e}get state(){return this.finishedTime!==null?"finished":this.animation.playState}get startTime(){return this.manualStartTime??Number(this.animation.startTime)}set startTime(e){this.manualStartTime=this.animation.startTime=e}attachTimeline({timeline:e,rangeStart:s,rangeEnd:i,observe:n}){var a;return this.allowFlatten&&((a=this.animation.effect)==null||a.updateTiming({easing:"linear"})),this.animation.onfinish=null,e&&Ra()?(this.animation.timeline=e,s&&(this.animation.rangeStart=s),i&&(this.animation.rangeEnd=i),wt):n(this)}}const Gi={anticipate:hi,backInOut:fi,circInOut:pi};function Ba(t){return t in Gi}function Na(t){typeof t.ease=="string"&&Ba(t.ease)&&(t.ease=Gi[t.ease])}const be=10;class _a extends Oi{constructor(e){Na(e),Di(e),super(e),e.startTime!==void 0&&e.autoplay!==!1&&(this.startTime=e.startTime),this.options=e}updateMotionValue(e){const{motionValue:s,onUpdate:i,onComplete:n,element:a,...r}=this.options;if(!s)return;if(e!==void 0){s.set(e);return}const o=new ne({...r,autoplay:!1}),d=Math.max(be,N.now()-this.startTime),u=rt(0,be,d-be),l=o.sample(d).value,{name:f}=this.options;a&&f&&Ii(a,f,l),s.setWithVelocity(o.sample(Math.max(0,d-u)).value,l,u),o.stop()}}const Is=(t,e)=>e==="zIndex"?!1:!!(typeof t=="number"||Array.isArray(t)||typeof t=="string"&&(U.test(t)||t==="0")&&!t.startsWith("url("));function Oa(t){const e=t[0];if(t.length===1)return!0;for(let s=0;s<t.length;s++)if(t[s]!==e)return!0}function Ga(t,e,s,i){const n=t[0];if(n===null)return!1;if(e==="display"||e==="visibility")return!0;const a=t[t.length-1],r=Is(n,e),o=Is(a,e);return!r||!o?!1:Oa(t)||(s==="spring"||os(s))&&i}function Re(t){t.duration=0,t.type="keyframes"}const qi=new Set(["opacity","clipPath","filter","transform","backgroundColor"]),qa=/^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;function Ka(t){for(let e=0;e<t.length;e++)if(typeof t[e]=="string"&&qa.test(t[e]))return!0;return!1}const Wa=new Set(["color","backgroundColor","outlineColor","fill","stroke","borderColor","borderTopColor","borderRightColor","borderBottomColor","borderLeftColor"]),Ua=ri(()=>Object.hasOwnProperty.call(Element.prototype,"animate"));function za(t){var f;const{motionValue:e,name:s,repeatDelay:i,repeatType:n,damping:a,type:r,keyframes:o}=t,d=(f=e==null?void 0:e.owner)==null?void 0:f.current;if(!(d instanceof HTMLElement)&&!(d instanceof SVGElement))return!1;const{onUpdate:u,transformTemplate:l}=e.owner.getProps();return Ua()&&s&&(qi.has(s)||Wa.has(s)&&Ka(o))&&(s!=="transform"||!l)&&!u&&!i&&n!=="mirror"&&a!==0&&r!=="inertia"}const Ha=40;class Xa extends as{constructor({autoplay:e=!0,delay:s=0,type:i="keyframes",repeat:n=0,repeatDelay:a=0,repeatType:r="loop",keyframes:o,name:d,motionValue:u,element:l,...f}){var v;super(),this.stop=()=>{var g,y;this._animation&&(this._animation.stop(),(g=this.stopTimeline)==null||g.call(this)),(y=this.keyframeResolver)==null||y.cancel()},this.createdAt=N.now();const h={autoplay:e,delay:s,type:i,repeat:n,repeatDelay:a,repeatType:r,name:d,motionValue:u,element:l,...f},p=(l==null?void 0:l.KeyframeResolver)||rs;this.keyframeResolver=new p(o,(g,y,x)=>this.onKeyframesResolved(g,y,h,!x),d,u,l),(v=this.keyframeResolver)==null||v.scheduleResolve()}onKeyframesResolved(e,s,i,n){var x,A;this.keyframeResolver=void 0;const{name:a,type:r,velocity:o,delay:d,isHandoff:u,onUpdate:l}=i;this.resolvedAt=N.now();let f=!0;Ga(e,a,r,o)||(f=!1,(ot.instantAnimations||!d)&&(l==null||l(pe(e,i,s))),e[0]=e[e.length-1],Re(i),i.repeat=0);const p={startTime:n?this.resolvedAt?this.resolvedAt-this.createdAt>Ha?this.resolvedAt:this.createdAt:this.createdAt:void 0,finalKeyframe:s,...i,keyframes:e},v=f&&!u&&za(p),g=(A=(x=p.motionValue)==null?void 0:x.owner)==null?void 0:A.current;let y;if(v)try{y=new _a({...p,element:g})}catch{y=new ne(p)}else y=new ne(p);y.finished.then(()=>{this.notifyFinished()}).catch(wt),this.pendingTimeline&&(this.stopTimeline=y.attachTimeline(this.pendingTimeline),this.pendingTimeline=void 0),this._animation=y}get finished(){return this._animation?this.animation.finished:this._finished}then(e,s){return this.finished.finally(e).then(()=>{})}get animation(){var e;return this._animation||((e=this.keyframeResolver)==null||e.resume(),La()),this._animation}get duration(){return this.animation.duration}get iterationDuration(){return this.animation.iterationDuration}get time(){return this.animation.time}set time(e){this.animation.time=e}get speed(){return this.animation.speed}get state(){return this.animation.state}set speed(e){this.animation.speed=e}get startTime(){return this.animation.startTime}attachTimeline(e){return this._animation?this.stopTimeline=this.animation.attachTimeline(e):this.pendingTimeline=e,()=>this.stop()}play(){this.animation.play()}pause(){this.animation.pause()}complete(){this.animation.complete()}cancel(){var e;this._animation&&this.animation.cancel(),(e=this.keyframeResolver)==null||e.cancel()}}class ja{constructor(e){this.stop=()=>this.runAll("stop"),this.animations=e.filter(Boolean)}get finished(){return Promise.all(this.animations.map(e=>e.finished))}getAll(e){return this.animations[0][e]}setAll(e,s){for(let i=0;i<this.animations.length;i++)this.animations[i][e]=s}attachTimeline(e){const s=this.animations.map(i=>i.attachTimeline(e));return()=>{s.forEach((i,n)=>{i&&i(),this.animations[n].stop()})}}get time(){return this.getAll("time")}set time(e){this.setAll("time",e)}get speed(){return this.getAll("speed")}set speed(e){this.setAll("speed",e)}get state(){return this.getAll("state")}get startTime(){return this.getAll("startTime")}get duration(){return Bs(this.animations,"duration")}get iterationDuration(){return Bs(this.animations,"iterationDuration")}runAll(e){this.animations.forEach(s=>s[e]())}play(){this.runAll("play")}pause(){this.runAll("pause")}cancel(){this.runAll("cancel")}complete(){this.runAll("complete")}}function Bs(t,e){let s=0;for(let i=0;i<t.length;i++){const n=t[i][e];n!==null&&n>s&&(s=n)}return s}class Ya extends ja{then(e,s){return this.finished.finally(e).then(()=>{})}}const Ns=30,Za=t=>!isNaN(parseFloat(t));class Qa{constructor(e,s={}){this.canTrackVelocity=null,this.events={},this.updateAndNotify=i=>{var a;const n=N.now();if(this.updatedAt!==n&&this.setPrevFrameValue(),this.prev=this.current,this.setCurrent(i),this.current!==this.prev&&((a=this.events.change)==null||a.notify(this.current),this.dependents))for(const r of this.dependents)r.dirty()},this.hasAnimated=!1,this.setCurrent(e),this.owner=s.owner}setCurrent(e){this.current=e,this.updatedAt=N.now(),this.canTrackVelocity===null&&e!==void 0&&(this.canTrackVelocity=Za(this.current))}setPrevFrameValue(e=this.current){this.prevFrameValue=e,this.prevUpdatedAt=this.updatedAt}onChange(e){return this.on("change",e)}on(e,s){this.events[e]||(this.events[e]=new oi);const i=this.events[e].add(s);return e==="change"?()=>{i(),j.read(()=>{this.events.change.getSize()||this.stop()})}:i}clearListeners(){for(const e in this.events)this.events[e].clear()}attach(e,s){this.passiveEffect=e,this.stopPassiveEffect=s}set(e){this.passiveEffect?this.passiveEffect(e,this.updateAndNotify):this.updateAndNotify(e)}setWithVelocity(e,s,i){this.set(s),this.prev=void 0,this.prevFrameValue=e,this.prevUpdatedAt=this.updatedAt-i}jump(e,s=!0){this.updateAndNotify(e),this.prev=e,this.prevUpdatedAt=this.prevFrameValue=void 0,s&&this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}dirty(){var e;(e=this.events.change)==null||e.notify(this.current)}addDependent(e){this.dependents||(this.dependents=new Set),this.dependents.add(e)}removeDependent(e){this.dependents&&this.dependents.delete(e)}get(){return this.current}getPrevious(){return this.prev}getVelocity(){const e=N.now();if(!this.canTrackVelocity||this.prevFrameValue===void 0||e-this.updatedAt>Ns)return 0;const s=Math.min(this.updatedAt-this.prevUpdatedAt,Ns);return li(parseFloat(this.current)-parseFloat(this.prevFrameValue),s)}start(e){return this.stop(),new Promise(s=>{this.hasAnimated=!0,this.animation=e(s),this.events.animationStart&&this.events.animationStart.notify()}).then(()=>{this.events.animationComplete&&this.events.animationComplete.notify(),this.clearAnimation()})}stop(){this.animation&&(this.animation.stop(),this.events.animationCancel&&this.events.animationCancel.notify()),this.clearAnimation()}isAnimating(){return!!this.animation}clearAnimation(){delete this.animation}destroy(){var e,s;(e=this.dependents)==null||e.clear(),(s=this.events.destroy)==null||s.notify(),this.clearListeners(),this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}}function kt(t,e){return new Qa(t,e)}function Ki(t,e){if(t!=null&&t.inherit&&e){const{inherit:s,...i}=t;return{...e,...i}}return t}function Wi(t,e){const s=(t==null?void 0:t[e])??(t==null?void 0:t.default)??t;return s!==t?Ki(s,t):s}const Ja={type:"spring",stiffness:500,damping:25,restSpeed:10},tr=t=>({type:"spring",stiffness:550,damping:t===0?2*Math.sqrt(550):30,restSpeed:10}),er={type:"keyframes",duration:.8},sr={type:"keyframes",ease:[.25,.1,.35,1],duration:.3},ir=(t,{keyframes:e})=>e.length>2?er:Mt.has(t)?t.startsWith("scale")?tr(e[1]):Ja:sr,nr=new Set(["when","delay","delayChildren","staggerChildren","staggerDirection","repeat","repeatType","repeatDelay","from","elapsed"]);function ar(t){for(const e in t)if(!nr.has(e))return!0;return!1}const Ui=(t,e,s,i={},n,a)=>r=>{const o=Wi(i,t)||{},d=o.delay||i.delay||0;let{elapsed:u=0}=i;u=u-q(d);const l={keyframes:Array.isArray(s)?s:[null,s],ease:"easeOut",velocity:e.getVelocity(),...o,delay:-u,onUpdate:h=>{e.set(h),o.onUpdate&&o.onUpdate(h)},onComplete:()=>{r(),o.onComplete&&o.onComplete()},name:t,motionValue:e,element:a?void 0:n};ar(o)||Object.assign(l,ir(t,l)),l.duration&&(l.duration=q(l.duration)),l.repeatDelay&&(l.repeatDelay=q(l.repeatDelay)),l.from!==void 0&&(l.keyframes[0]=l.from);let f=!1;if((l.type===!1||l.duration===0&&!l.repeatDelay)&&(Re(l),l.delay===0&&(f=!0)),(ot.instantAnimations||ot.skipAnimations||n!=null&&n.shouldSkipAnimations||o.skipAnimations)&&(f=!0,Re(l),l.delay=0),l.allowFlatten=!o.type&&!o.ease,f&&!a&&e.get()!==void 0){const h=pe(l.keyframes,o);if(h!==void 0){j.update(()=>{l.onUpdate(h),l.onComplete()});return}}return o.isSync?new ne(l):new Xa(l)},rr=/^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;function or(t){const e=rr.exec(t);if(!e)return[,];const[,s,i,n]=e;return[`--${s??i}`,n]}function zi(t,e,s=1){const[i,n]=or(t);if(!i)return;const a=window.getComputedStyle(e).getPropertyValue(i);if(a){const r=a.trim();return ni(r)?parseFloat(r):r}return ts(n)?zi(n,e,s+1):n}function _s(t){const e=[{},{}];return t==null||t.values.forEach((s,i)=>{e[0][i]=s.get(),e[1][i]=s.getVelocity()}),e}function Hi(t,e,s,i){if(typeof e=="function"){const[n,a]=_s(i);e=e(s!==void 0?s:t.custom,n,a)}if(typeof e=="string"&&(e=t.variants&&t.variants[e]),typeof e=="function"){const[n,a]=_s(i);e=e(s!==void 0?s:t.custom,n,a)}return e}function lr(t,e,s){const i=t.getProps();return Hi(i,e,i.custom,t)}const Xi=new Set(["width","height","top","left","right","bottom",...At]),cr=t=>Array.isArray(t);function dr(t,e,s){t.hasValue(e)?t.getValue(e).set(s):t.addValue(e,kt(s))}function ur(t){return cr(t)?t[t.length-1]||0:t}function fr(t,e){const s=lr(t,e);let{transitionEnd:i={},transition:n={},...a}=s||{};a={...a,...i};for(const r in a){const o=ur(a[r]);dr(t,r,o)}}const D=t=>!!(t&&t.getVelocity);function hr(t){return!!(D(t)&&t.add)}function pr(t,e){const s=t.getValue("willChange");if(hr(s))return s.add(e);if(!s&&ot.WillChange){const i=new ot.WillChange("auto");t.addValue("willChange",i),i.add(e)}}function ls(t){return t.replace(/([A-Z])/g,e=>`-${e.toLowerCase()}`)}const mr="framerAppearId",gr="data-"+ls(mr);function yr(t){return t.props[gr]}function vr({protectedKeys:t,needsAnimating:e},s){const i=t.hasOwnProperty(s)&&e[s]!==!0;return e[s]=!1,i}function xr(t,e,{delay:s=0,transitionOverride:i,type:n}={}){let{transition:a,transitionEnd:r,...o}=e;const d=t.getDefaultTransition();a=a?Ki(a,d):d;const u=a==null?void 0:a.reduceMotion,l=a==null?void 0:a.skipAnimations;i&&(a=i);const f=[],h=n&&t.animationState&&t.animationState.getState()[n],p=a==null?void 0:a.path;p&&p.animateVisualElement(t,o,a,s,f);for(const v in o){const g=t.getValue(v,t.latestValues[v]??null),y=o[v];if(y===void 0||h&&vr(h,v))continue;const x={delay:s,...Wi(a||{},v)};l&&(x.skipAnimations=!0);const A=g.get();if(A!==void 0&&!g.isAnimating()&&!Array.isArray(y)&&y===A&&!x.velocity){j.update(()=>g.set(y));continue}let C=!1;if(window.MotionHandoffAnimation){const F=yr(t);if(F){const V=window.MotionHandoffAnimation(F,v,j);V!==null&&(x.startTime=V,C=!0)}}pr(t,v);const T=u??t.shouldReduceMotion;g.start(Ui(v,g,y,T&&Xi.has(v)?{type:!1}:x,t,C));const k=g.animation;k&&f.push(k)}if(r){const v=()=>j.update(()=>{r&&fr(t,r)});f.length?Promise.all(f).then(v):v()}return f}const br={test:t=>t==="auto",parse:t=>t},ji=t=>e=>e.test(t),Yi=[Tt,m,vt,et,Kn,qn,br],Os=t=>Yi.find(ji(t));function kr(t){return typeof t=="number"?t===0:t!==null?t==="none"||t==="0"||ai(t):!0}const wr=new Set(["brightness","contrast","saturate","opacity"]);function Tr(t){const[e,s]=t.slice(0,-1).split("(");if(e==="drop-shadow")return t;const[i]=s.match(es)||[];if(!i)return t;const n=s.replace(i,"");let a=wr.has(e)?1:0;return i!==s&&(a*=100),e+"("+a+n+")"}const Sr=/\b([a-z-]*)\(.*?\)/gu,Pe={...U,getAnimatableNone:t=>{const e=t.match(Sr);return e?e.map(Tr).join(" "):t}},Ie={...U,getAnimatableNone:t=>{const e=U.parse(t);return U.createTransformer(t)(e.map(i=>typeof i=="number"?0:typeof i=="object"?{...i,alpha:1}:i))}},Gs={...Tt,transform:Math.round},Ar={rotate:et,pathRotation:et,rotateX:et,rotateY:et,rotateZ:et,scale:Ht,scaleX:Ht,scaleY:Ht,scaleZ:Ht,skew:et,skewX:et,skewY:et,distance:m,translateX:m,translateY:m,translateZ:m,x:m,y:m,z:m,perspective:m,transformPerspective:m,opacity:Nt,originX:Ms,originY:Ms,originZ:m},ae={borderWidth:m,borderTopWidth:m,borderRightWidth:m,borderBottomWidth:m,borderLeftWidth:m,borderRadius:m,borderTopLeftRadius:m,borderTopRightRadius:m,borderBottomRightRadius:m,borderBottomLeftRadius:m,width:m,maxWidth:m,height:m,maxHeight:m,top:m,right:m,bottom:m,left:m,inset:m,insetBlock:m,insetBlockStart:m,insetBlockEnd:m,insetInline:m,insetInlineStart:m,insetInlineEnd:m,padding:m,paddingTop:m,paddingRight:m,paddingBottom:m,paddingLeft:m,paddingBlock:m,paddingBlockStart:m,paddingBlockEnd:m,paddingInline:m,paddingInlineStart:m,paddingInlineEnd:m,margin:m,marginTop:m,marginRight:m,marginBottom:m,marginLeft:m,marginBlock:m,marginBlockStart:m,marginBlockEnd:m,marginInline:m,marginInlineStart:m,marginInlineEnd:m,fontSize:m,backgroundPositionX:m,backgroundPositionY:m,...Ar,zIndex:Gs,fillOpacity:Nt,strokeOpacity:Nt,numOctaves:Gs},Mr={...ae,color:$,backgroundColor:$,outlineColor:$,fill:$,stroke:$,borderColor:$,borderTopColor:$,borderRightColor:$,borderBottomColor:$,borderLeftColor:$,filter:Pe,WebkitFilter:Pe,mask:Ie,WebkitMask:Ie},Zi=t=>Mr[t],Cr=new Set([Pe,Ie]);function Qi(t,e){let s=Zi(t);return Cr.has(s)||(s=U),s.getAnimatableNone?s.getAnimatableNone(e):void 0}const Fr=new Set(["auto","none","0"]);function Vr(t,e,s){let i=0,n;for(;i<t.length&&!n;){const a=t[i];typeof a=="string"&&!Fr.has(a)&&bt(a).values.length&&(n=t[i]),i++}if(n&&s)for(const a of e)t[a]=Qi(s,n)}class Er extends rs{constructor(e,s,i,n,a){super(e,s,i,n,a,!0)}readKeyframes(){const{unresolvedKeyframes:e,element:s,name:i}=this;if(!s||!s.current)return;super.readKeyframes();for(let l=0;l<e.length;l++){let f=e[l];if(typeof f=="string"&&(f=f.trim(),ts(f))){const h=zi(f,s.current);h!==void 0&&(e[l]=h),l===e.length-1&&(this.finalKeyframe=f)}}if(this.resolveNoneKeyframes(),!Xi.has(i)||e.length!==2)return;const[n,a]=e,r=Os(n),o=Os(a),d=As(n),u=As(a);if(d!==u&&nt[i]){this.needsMeasurement=!0;return}if(r!==o)if(Rs(r)&&Rs(o))for(let l=0;l<e.length;l++){const f=e[l];typeof f=="string"&&(e[l]=parseFloat(f))}else nt[i]&&(this.needsMeasurement=!0)}resolveNoneKeyframes(){const{unresolvedKeyframes:e,name:s}=this,i=[];for(let n=0;n<e.length;n++)(e[n]===null||kr(e[n]))&&i.push(n);i.length&&Vr(e,i,s)}measureInitialState(){const{element:e,unresolvedKeyframes:s,name:i}=this;if(!e||!e.current)return;i==="height"&&(this.suspendedScrollY=window.pageYOffset),this.measuredOrigin=nt[i](e.measureViewportBox(),window.getComputedStyle(e.current)),s[0]=this.measuredOrigin;const n=s[s.length-1];n!==void 0&&e.getValue(i,n).jump(n,!1)}measureEndState(){var o;const{element:e,name:s,unresolvedKeyframes:i}=this;if(!e||!e.current)return;const n=e.getValue(s);n&&n.jump(this.measuredOrigin,!1);const a=i.length-1,r=i[a];i[a]=nt[s](e.measureViewportBox(),window.getComputedStyle(e.current)),r!==null&&this.finalKeyframe===void 0&&(this.finalKeyframe=r),(o=this.removedTransforms)!=null&&o.length&&this.removedTransforms.forEach(([d,u])=>{e.getValue(d).set(u)}),this.resolveNoneKeyframes()}}const Lr=["borderTopLeftRadius","borderTopRightRadius","borderBottomRightRadius","borderBottomLeftRadius"];function $r(t,e,s){if(t==null)return[];if(t instanceof EventTarget)return[t];if(typeof t=="string"){let i=document;e&&(i=e.current);const n=(s==null?void 0:s[t])??i.querySelectorAll(t);return n?Array.from(n):[]}return Array.from(t).filter(i=>i!=null)}const Be=(t,e)=>e&&typeof t=="number"?e.transform(t):t,{schedule:Dr}=xi(queueMicrotask,!1);function Ji(t){return Tn(t)&&"ownerSVGElement"in t}function Rr(t){return Ji(t)&&t.tagName==="svg"}const Pr=[...Yi,$,U],Ir=t=>Pr.find(ji(t)),qs=()=>({min:0,max:0}),cs=()=>({x:qs(),y:qs()}),Ot=new WeakMap;function Br(t){return t!==null&&typeof t=="object"&&typeof t.start=="function"}function Nr(t){return typeof t=="string"||Array.isArray(t)}const _r=["animate","whileInView","whileFocus","whileHover","whileTap","whileDrag","exit"],Or=["initial",..._r];function tn(t){return Br(t.animate)||Or.some(e=>Nr(t[e]))}function Gr(t){return!!(tn(t)||t.variants)}function qr(t,e,s){for(const i in e){const n=e[i],a=s[i];if(D(n))t.addValue(i,n);else if(D(a))t.addValue(i,kt(n,{owner:t}));else if(a!==n)if(t.hasValue(i)){const r=t.getValue(i);r.liveStyle===!0?r.jump(n):r.hasAnimated||r.set(n)}else{const r=t.getStaticValue(i);t.addValue(i,kt(r!==void 0?r:n,{owner:t}))}}for(const i in s)e[i]===void 0&&t.removeValue(i);return e}const Ne={current:null},en={current:!1},Kr=typeof window<"u";function Wr(){if(en.current=!0,!!Kr)if(window.matchMedia){const t=window.matchMedia("(prefers-reduced-motion)"),e=()=>Ne.current=t.matches;t.addEventListener("change",e),e()}else Ne.current=!1}const Ks=["AnimationStart","AnimationComplete","Update","BeforeLayoutMeasure","LayoutMeasure","LayoutAnimationStart","LayoutAnimationComplete"];let Ws={};class sn{scrapeMotionValuesFromProps(e,s,i){return{}}constructor({parent:e,props:s,presenceContext:i,reducedMotionConfig:n,skipAnimations:a,blockInitialAnimation:r,visualState:o},d={}){this.current=null,this.children=new Set,this.isVariantNode=!1,this.isControllingVariants=!1,this.shouldReduceMotion=null,this.shouldSkipAnimations=!1,this.values=new Map,this.KeyframeResolver=rs,this.features={},this.valueSubscriptions=new Map,this.prevMotionValues={},this.hasBeenMounted=!1,this.events={},this.propEventSubscriptions={},this.notifyUpdate=()=>this.notify("Update",this.latestValues),this.render=()=>{this.current&&(this.triggerBuild(),this.renderInstance(this.current,this.renderState,this.props.style,this.projection))},this.renderScheduledAt=0,this.scheduleRender=()=>{const p=N.now();this.renderScheduledAt<p&&(this.renderScheduledAt=p,j.render(this.render,!1,!0))};const{latestValues:u,renderState:l}=o;this.latestValues=u,this.baseTarget={...u},this.initialValues=s.initial?{...u}:{},this.renderState=l,this.parent=e,this.props=s,this.presenceContext=i,this.depth=e?e.depth+1:0,this.reducedMotionConfig=n,this.skipAnimationsConfig=a,this.options=d,this.blockInitialAnimation=!!r,this.isControllingVariants=tn(s),this.isVariantNode=Gr(s),this.isVariantNode&&(this.variantChildren=new Set),this.manuallyAnimateOnMount=!!(e&&e.current);const{willChange:f,...h}=this.scrapeMotionValuesFromProps(s,{},this);for(const p in h){const v=h[p];u[p]!==void 0&&D(v)&&v.set(u[p])}}mount(e){var s,i;if(this.hasBeenMounted)for(const n in this.initialValues)(s=this.values.get(n))==null||s.jump(this.initialValues[n]),this.latestValues[n]=this.initialValues[n];this.current=e,Ot.set(e,this),this.projection&&!this.projection.instance&&this.projection.mount(e),this.parent&&this.isVariantNode&&!this.isControllingVariants&&(this.removeFromVariantTree=this.parent.addVariantChild(this)),this.values.forEach((n,a)=>this.bindToMotionValue(a,n)),this.reducedMotionConfig==="never"?this.shouldReduceMotion=!1:this.reducedMotionConfig==="always"?this.shouldReduceMotion=!0:(en.current||Wr(),this.shouldReduceMotion=Ne.current),this.shouldSkipAnimations=this.skipAnimationsConfig??!1,(i=this.parent)==null||i.addChild(this),this.update(this.props,this.presenceContext),this.hasBeenMounted=!0}unmount(){var e;this.projection&&this.projection.unmount(),we(this.notifyUpdate),we(this.render),this.valueSubscriptions.forEach(s=>s()),this.valueSubscriptions.clear(),this.removeFromVariantTree&&this.removeFromVariantTree(),(e=this.parent)==null||e.removeChild(this);for(const s in this.events)this.events[s].clear();for(const s in this.features){const i=this.features[s];i&&(i.unmount(),i.isMounted=!1)}this.current=null}addChild(e){this.children.add(e),this.enteringChildren??(this.enteringChildren=new Set),this.enteringChildren.add(e)}removeChild(e){this.children.delete(e),this.enteringChildren&&this.enteringChildren.delete(e)}bindToMotionValue(e,s){if(this.valueSubscriptions.has(e)&&this.valueSubscriptions.get(e)(),s.accelerate&&qi.has(e)&&this.current instanceof HTMLElement){const{factory:r,keyframes:o,times:d,ease:u,duration:l}=s.accelerate,f=new Oi({element:this.current,name:e,keyframes:o,times:d,ease:u,duration:q(l)}),h=r(f);this.valueSubscriptions.set(e,()=>{h(),f.cancel()});return}const i=Mt.has(e);i&&this.onBindTransform&&this.onBindTransform();const n=s.on("change",r=>{this.latestValues[e]=r,this.props.onUpdate&&j.preRender(this.notifyUpdate),i&&this.projection&&(this.projection.isTransformDirty=!0),this.scheduleRender()});let a;typeof window<"u"&&window.MotionCheckAppearSync&&(a=window.MotionCheckAppearSync(this,e,s)),this.valueSubscriptions.set(e,()=>{n(),a&&a()})}sortNodePosition(e){return!this.current||!this.sortInstanceNodePosition||this.type!==e.type?0:this.sortInstanceNodePosition(this.current,e.current)}updateFeatures(){let e="animation";for(e in Ws){const s=Ws[e];if(!s)continue;const{isEnabled:i,Feature:n}=s;if(!this.features[e]&&n&&i(this.props)&&(this.features[e]=new n(this)),this.features[e]){const a=this.features[e];a.isMounted?a.update():(a.mount(),a.isMounted=!0)}}}triggerBuild(){this.build(this.renderState,this.latestValues,this.props)}measureViewportBox(){return this.current?this.measureInstanceViewportBox(this.current,this.props):cs()}getStaticValue(e){return this.latestValues[e]}setStaticValue(e,s){this.latestValues[e]=s}update(e,s){(e.transformTemplate||this.props.transformTemplate)&&this.scheduleRender(),this.prevProps=this.props,this.props=e,this.prevPresenceContext=this.presenceContext,this.presenceContext=s;for(let i=0;i<Ks.length;i++){const n=Ks[i];this.propEventSubscriptions[n]&&(this.propEventSubscriptions[n](),delete this.propEventSubscriptions[n]);const a="on"+n,r=e[a];r&&(this.propEventSubscriptions[n]=this.on(n,r))}this.prevMotionValues=qr(this,this.scrapeMotionValuesFromProps(e,this.prevProps||{},this),this.prevMotionValues),this.handleChildMotionValue&&this.handleChildMotionValue()}getProps(){return this.props}getVariant(e){return this.props.variants?this.props.variants[e]:void 0}getDefaultTransition(){return this.props.transition}getTransformPagePoint(){return this.props.transformPagePoint}getClosestVariantNode(){return this.isVariantNode?this:this.parent?this.parent.getClosestVariantNode():void 0}addVariantChild(e){const s=this.getClosestVariantNode();if(s)return s.variantChildren&&s.variantChildren.add(e),()=>s.variantChildren.delete(e)}addValue(e,s){const i=this.values.get(e);s!==i&&(i&&this.removeValue(e),this.bindToMotionValue(e,s),this.values.set(e,s),this.latestValues[e]=s.get())}removeValue(e){this.values.delete(e);const s=this.valueSubscriptions.get(e);s&&(s(),this.valueSubscriptions.delete(e)),delete this.latestValues[e],this.removeValueFromRenderState(e,this.renderState)}hasValue(e){return this.values.has(e)}getValue(e,s){if(this.props.values&&this.props.values[e])return this.props.values[e];let i=this.values.get(e);return i===void 0&&s!==void 0&&(i=kt(s===null?void 0:s,{owner:this}),this.addValue(e,i)),i}readValue(e,s){let i=this.latestValues[e]!==void 0||!this.current?this.latestValues[e]:this.getBaseTargetFromProps(this.props,e)??this.readValueFromInstance(this.current,e,this.options);return i!=null&&(typeof i=="string"&&(ni(i)||ai(i))?i=parseFloat(i):!Ir(i)&&U.test(s)&&(i=Qi(e,s)),this.setBaseTarget(e,D(i)?i.get():i)),D(i)?i.get():i}setBaseTarget(e,s){this.baseTarget[e]=s}getBaseTarget(e){var a;const{initial:s}=this.props;let i;if(typeof s=="string"||typeof s=="object"){const r=Hi(this.props,s,(a=this.presenceContext)==null?void 0:a.custom);r&&(i=r[e])}if(s&&i!==void 0)return i;const n=this.getBaseTargetFromProps(this.props,e);return n!==void 0&&!D(n)?n:this.initialValues[e]!==void 0&&i===void 0?void 0:this.baseTarget[e]}on(e,s){return this.events[e]||(this.events[e]=new oi),this.events[e].add(s)}notify(e,...s){this.events[e]&&this.events[e].notify(...s)}scheduleRenderMicrotask(){Dr.render(this.render)}}class nn extends sn{constructor(){super(...arguments),this.KeyframeResolver=Er}sortInstanceNodePosition(e,s){return e.compareDocumentPosition(s)&2?1:-1}getBaseTargetFromProps(e,s){const i=e.style;return i?i[s]:void 0}removeValueFromRenderState(e,{vars:s,style:i}){delete s[e],delete i[e]}handleChildMotionValue(){this.childSubscription&&(this.childSubscription(),delete this.childSubscription);const{children:e}=this.props;D(e)&&(this.childSubscription=e.on("change",s=>{this.current&&(this.current.textContent=`${s}`)}))}}function Ur({top:t,left:e,right:s,bottom:i}){return{x:{min:e,max:s},y:{min:t,max:i}}}function zr(t,e){if(!e)return t;const s=e({x:t.left,y:t.top}),i=e({x:t.right,y:t.bottom});return{top:s.y,left:s.x,bottom:i.y,right:i.x}}function Hr(t,e){return Ur(zr(t.getBoundingClientRect(),e))}const Xr={x:"translateX",y:"translateY",z:"translateZ",transformPerspective:"perspective"},jr=At.length;function Yr(t,e,s){let i="",n=!0;for(let r=0;r<jr;r++){const o=At[r],d=t[o];if(d===void 0)continue;let u=!0;if(typeof d=="number")u=d===(o.startsWith("scale")?1:0);else{const l=parseFloat(d);u=o.startsWith("scale")?l===1:l===0}if(!u||s){const l=Be(d,ae[o]);if(!u){n=!1;const f=Xr[o]||o;i+=`${f}(${l}) `}s&&(e[o]=l)}}const a=t.pathRotation;return a&&(n=!1,i+=`rotate(${Be(a,ae.pathRotation)}) `),i=i.trim(),s?i=s(e,n?"":i):n&&(i="none"),i}function an(t,e,s){const{style:i,vars:n,transformOrigin:a}=t;let r=!1,o=!1;for(const d in e){const u=e[d];if(Mt.has(d)){r=!0;continue}else if(ki(d)){n[d]=u;continue}else{const l=Be(u,ae[d]);d.startsWith("origin")?(o=!0,a[d]=l):i[d]=l}}if(e.transform||(r||s?i.transform=Yr(e,t.transform,s):i.transform&&(i.transform="none")),o){const{originX:d="50%",originY:u="50%",originZ:l=0}=a;i.transformOrigin=`${d} ${u} ${l}`}}function rn(t,{style:e,vars:s},i,n){const a=t.style;let r;for(r in e)a[r]=e[r];n==null||n.applyProjectionStyles(a,i);for(r in s)a.setProperty(r,s[r])}function Us(t,e){return e.max===e.min?0:t/(e.max-e.min)*100}const Vt={correct:(t,e)=>{if(!e.target)return t;if(typeof t=="string")if(m.test(t))t=parseFloat(t);else return t;const s=Us(t,e.target.x),i=Us(t,e.target.y);return`${s}% ${i}%`}},Zr={correct:(t,{treeScale:e,projectionDelta:s})=>{const i=t,n=U.parse(t);if(n.length>5)return i;const a=U.createTransformer(t),r=typeof n[0]!="number"?1:0,o=s.x.scale*e.x,d=s.y.scale*e.y;n[0+r]/=o,n[1+r]/=d;const u=St(o,d,.5);return typeof n[2+r]=="number"&&(n[2+r]/=u),typeof n[3+r]=="number"&&(n[3+r]/=u),a(n)}},Qr={borderRadius:{...Vt,applyTo:[...Lr]},borderTopLeftRadius:Vt,borderTopRightRadius:Vt,borderBottomLeftRadius:Vt,borderBottomRightRadius:Vt,boxShadow:Zr};function Jr(t,{layout:e,layoutId:s}){return Mt.has(t)||t.startsWith("origin")||(e||s!==void 0)&&(!!Qr[t]||t==="opacity")}function on(t,e,s){var r;const i=t.style,n=e==null?void 0:e.style,a={};if(!i)return a;for(const o in i)(D(i[o])||n&&D(n[o])||Jr(o,t)||((r=s==null?void 0:s.getValue(o))==null?void 0:r.liveStyle)!==void 0)&&(a[o]=i[o]);return a}function to(t){return window.getComputedStyle(t)}class eo extends nn{constructor(){super(...arguments),this.type="html",this.renderInstance=rn}mount(e){he(!!e.style),super.mount(e)}readValueFromInstance(e,s){var i;if(Mt.has(s))return(i=this.projection)!=null&&i.isProjecting?Ve(s):Ma(e,s);{const n=to(e),a=(ki(s)?n.getPropertyValue(s):n[s])||0;return typeof a=="string"?a.trim():a}}measureInstanceViewportBox(e,{transformPagePoint:s}){return Hr(e,s)}build(e,s,i){an(e,s,i.transformTemplate)}scrapeMotionValuesFromProps(e,s,i){return on(e,s,i)}}function so(t,e){return t in e}class io extends sn{constructor(){super(...arguments),this.type="object"}readValueFromInstance(e,s){if(so(s,e)){const i=e[s];if(typeof i=="string"||typeof i=="number")return i}}getBaseTargetFromProps(){}removeValueFromRenderState(e,s){delete s.output[e]}measureInstanceViewportBox(){return cs()}build(e,s){Object.assign(e.output,s)}renderInstance(e,{output:s}){Object.assign(e,s)}sortInstanceNodePosition(){return 0}}const no={offset:"stroke-dashoffset",array:"stroke-dasharray"},ao={offset:"strokeDashoffset",array:"strokeDasharray"};function ro(t,e,s=1,i=0,n=!0){t.pathLength=1;const a=n?no:ao;t[a.offset]=`${-i}`,t[a.array]=`${e} ${s}`}const oo=["offsetDistance","offsetPath","offsetRotate","offsetAnchor"];function lo(t,{attrX:e,attrY:s,attrScale:i,pathLength:n,pathSpacing:a=1,pathOffset:r=0,...o},d,u,l){if(an(t,o,u),d){t.style.viewBox&&(t.attrs.viewBox=t.style.viewBox);return}t.attrs=t.style,t.style={};const{attrs:f,style:h}=t;f.transform&&(h.transform=f.transform,delete f.transform),(h.transform||f.transformOrigin)&&(h.transformOrigin=f.transformOrigin??"50% 50%",delete f.transformOrigin),h.transform&&(h.transformBox=(l==null?void 0:l.transformBox)??"fill-box",delete f.transformBox);for(const p of oo)f[p]!==void 0&&(h[p]=f[p],delete f[p]);e!==void 0&&(f.x=e),s!==void 0&&(f.y=s),i!==void 0&&(f.scale=i),n!==void 0&&ro(f,n,a,r,!1)}const ln=new Set(["baseFrequency","diffuseConstant","kernelMatrix","kernelUnitLength","keySplines","keyTimes","limitingConeAngle","markerHeight","markerWidth","numOctaves","targetX","targetY","surfaceScale","specularConstant","specularExponent","stdDeviation","tableValues","viewBox","gradientTransform","pathLength","startOffset","textLength","lengthAdjust"]),co=t=>typeof t=="string"&&t.toLowerCase()==="svg";function uo(t,e,s,i){rn(t,e,void 0,i);for(const n in e.attrs)t.setAttribute(ln.has(n)?n:ls(n),e.attrs[n])}function fo(t,e,s){const i=on(t,e,s);for(const n in t)if(D(t[n])||D(e[n])){const a=At.indexOf(n)!==-1?"attr"+n.charAt(0).toUpperCase()+n.substring(1):n;i[a]=t[n]}return i}class ho extends nn{constructor(){super(...arguments),this.type="svg",this.isSVGTag=!1,this.measureInstanceViewportBox=cs}getBaseTargetFromProps(e,s){return e[s]}readValueFromInstance(e,s){if(Mt.has(s)){const i=Zi(s);return i&&i.default||0}return s=ln.has(s)?s:ls(s),e.getAttribute(s)}scrapeMotionValuesFromProps(e,s,i){return fo(e,s,i)}build(e,s,i){lo(e,s,this.isSVGTag,i.transformTemplate,i.style)}renderInstance(e,s,i,n){uo(e,s,i,n)}mount(e){this.isSVGTag=co(e.tagName),super.mount(e)}}function po(t,e,s){const i=D(t)?t:kt(t);return i.start(Ui("",i,e,s)),i.animation}function ds(t){return typeof t=="object"&&!Array.isArray(t)}function cn(t,e,s,i){return t==null?[]:typeof t=="string"&&ds(e)?$r(t,s,i):t instanceof NodeList?Array.from(t):Array.isArray(t)?t.filter(n=>n!=null):[t]}function mo(t,e,s){return t*(e+1)+s*e}function zs(t,e,s,i){return typeof e=="number"?e:e.startsWith("-")||e.startsWith("+")?Math.max(0,t+parseFloat(e)):e==="<"?s:e.startsWith("<")?Math.max(0,s+parseFloat(e.slice(1))):i.get(e)??t}function go(t,e,s){for(let i=0;i<t.length;i++){const n=t[i];n.at>e&&n.at<s&&(Xe(t,n),i--)}}function yo(t,e,s,i,n,a){go(t,n,a);for(let r=0;r<e.length;r++)t.push({value:e[r],at:St(n,a,i[r]),easing:yi(s,r)})}function vo(t,e,s=0){const i=e+1+e*s;for(let n=0;n<t.length;n++)t[n]=t[n]/i}function xo(t,e){return t.at===e.at?t.value===null?1:e.value===null?-1:0:t.at-e.at}const bo="easeInOut",ko=20;function wo(t,{defaultTransition:e={},...s}={},i,n){const a=e.duration||.3,r=new Map,o=new Map,d={},u=new Map;let l=0,f=0,h=0;for(let p=0;p<t.length;p++){const v=t[p];if(typeof v=="string"){u.set(v,f);continue}else if(!Array.isArray(v)){u.set(v.name,zs(f,v.at,l,u));continue}let[g,y,x={}]=v;x.at!==void 0&&(f=zs(f,x.at,l,u));let A=0;const C=(T,k,F,V=0,S=0)=>{const M=To(T),{delay:b=0,times:E=$i(M),type:_=e.type||"keyframes",repeat:z,repeatType:O,repeatDelay:Y=0,...Z}=k;let{ease:Q=e.ease||"easeOut",duration:K}=k;const fs=typeof b=="function"?b(V,S):b,hs=M.length,ps=os(_)?_:n==null?void 0:n[_||"keyframes"];if(hs<=2&&ps){let pt=100;if(hs===2&&Mo(M)){const Ct=M[1]-M[0];pt=Math.abs(Ct)}const mt={...e,...Z};K!==void 0&&(mt.duration=q(K));const Ut=Vi(mt,pt,ps);Q=Ut.ease,K=Ut.duration}K??(K=a);const ms=f+fs;E.length===1&&E[0]===0&&(E[1]=1);const gs=E.length-M.length;if(gs>0&&Li(E,gs),M.length===1&&M.unshift(null),z&&z<ko){const pt=K>0?Y/K:0;K=mo(K,z,Y);const mt=[...M],Ut=[...E];Q=Array.isArray(Q)?[...Q]:[Q];const Ct=[...Q],vs=O==="reverse"||O==="mirror";let xs=mt,bs=Ct;vs&&(xs=[...mt].reverse(),O==="reverse"&&(bs=[...Ct].reverse().map(st=>typeof st=="function"?Ze(st):st)));for(let st=0;st<z;st++){const ks=vs&&st%2===0,ws=ks?xs:mt,kn=ks?bs:Ct,Ts=(st+1)*(1+pt);pt>0&&(M.push(M[M.length-1]),E.push(Ts),Q.push("linear")),M.push(...ws);for(let Ft=0;Ft<ws.length;Ft++)E.push(Ut[Ft]+Ts),Q.push(Ft===0?"linear":yi(kn,Ft-1))}vo(E,z,pt)}const ys=ms+K;yo(F,M,Q,E,ms,ys),A=Math.max(fs+K,A),h=Math.max(ys,h)};if(D(g)){const T=Hs(g,o);C(y,x,Xs("default",T))}else{const T=cn(g,y,i,d),k=T.length;for(let F=0;F<k;F++){y=y,x=x;const V=T[F],S=Hs(V,o);for(const M in y)C(y[M],So(x,M),Xs(M,S),F,k)}}l=f,f+=A}return o.forEach((p,v)=>{for(const g in p){const y=p[g];y.sort(xo);const x=[],A=[],C=[];for(let V=0;V<y.length;V++){const{at:S,value:M,easing:b}=y[V];x.push(M),A.push(Ye(0,h,S)),C.push(b||"easeOut")}A[0]!==0&&(A.unshift(0),x.unshift(x[0]),C.unshift(bo)),A[A.length-1]!==1&&(A.push(1),x.push(null)),r.has(v)||r.set(v,{keyframes:{},transition:{}});const T=r.get(v);T.keyframes[g]=x;const{type:k,...F}=e;T.transition[g]={...F,duration:h,ease:C,times:A,...s}}}),r}function Hs(t,e){return!e.has(t)&&e.set(t,{}),e.get(t)}function Xs(t,e){return e[t]||(e[t]=[]),e[t]}function To(t){return Array.isArray(t)?t:[t]}function So(t,e){return t&&t[e]?{...t,...t[e]}:{...t}}const Ao=t=>typeof t=="number",Mo=t=>t.every(Ao);function Co(t){const e={presenceContext:null,props:{},visualState:{renderState:{transform:{},transformOrigin:{},style:{},vars:{},attrs:{}},latestValues:{}}},s=Ji(t)&&!Rr(t)?new ho(e):new eo(e);s.mount(t),Ot.set(t,s)}function Fo(t){const e={presenceContext:null,props:{},visualState:{renderState:{output:{}},latestValues:{}}},s=new io(e);s.mount(t),Ot.set(t,s)}function Vo(t,e){return D(t)||typeof t=="number"||typeof t=="string"&&!ds(e)}function dn(t,e,s,i){const n=[];if(Vo(t,e))n.push(po(t,ds(e)&&e.default||e,s&&(s.default||s)));else{if(t==null)return n;const a=cn(t,e,i),r=a.length;for(let o=0;o<r;o++){const d=a[o],u=d instanceof Element?Co:Fo;Ot.has(d)||u(d);const l=Ot.get(d),f={...s};"delay"in f&&typeof f.delay=="function"&&(f.delay=f.delay(o,r)),n.push(...xr(l,{...e,transition:f},{}))}}return n}function Eo(t,e,s){const i=[],n=t.map(r=>{if(Array.isArray(r)&&typeof r[0]=="function"){const o=r[0],d=kt(0);return d.on("change",o),r.length===1?[d,[0,1]]:r.length===2?[d,[0,1],r[1]]:[d,r[1],r[2]]}return r});return wo(n,e,s,{spring:_t}).forEach(({keyframes:r,transition:o},d)=>{i.push(...dn(d,r,o))}),i}function Lo(t){return Array.isArray(t)&&t.some(Array.isArray)}function $o(t={}){const{scope:e,reduceMotion:s,skipAnimations:i}=t;function n(a,r,o){let d=[],u;const l={};if(s!==void 0&&(l.reduceMotion=s),i!==void 0&&(l.skipAnimations=i),Lo(a)){const{onComplete:h,...p}=r||{};typeof h=="function"&&(u=h),d=Eo(a,{...l,...p},e)}else{const{onComplete:h,...p}=o||{};typeof h=="function"&&(u=h),d=dn(a,r,{...l,...p},e)}const f=new Ya(d);return u&&f.finished.then(u),e&&(e.animations.push(f),f.finished.then(()=>{Xe(e.animations,f)})),f}return n}const I=$o(),Do=["island","lange","nixie","song","leica","deco","solari","opera","mcintosh"];function me(t){const e=typeof t=="string"?t.trim().toLowerCase():"";return Do.includes(e)?e:"island"}const Ro=(()=>{let t="";for(let e=0;e<60;e+=1){const s=(e*6-90)*Math.PI/180,i=e%5===0,n=i?92:97,a=(120+n*Math.cos(s)).toFixed(1),r=(120+n*Math.sin(s)).toFixed(1),o=(120+104*Math.cos(s)).toFixed(1),d=(120+104*Math.sin(s)).toFixed(1);t+=`<line x1="${a}" y1="${r}" x2="${o}" y2="${d}" stroke="${i?"#D4AE5E":"rgba(212,174,94,0.36)"}" stroke-width="${i?"1.8":"0.9"}" stroke-linecap="round"/>`}return t})(),Po=(()=>{let t="";for(let e=0;e<=40;e+=1){const s=10+e*10,i=e%10===0,n=e%5===0&&!i;t+=`<line x1="${s}" y1="${14-(i?11:n?7:4)}" x2="${s}" y2="14" stroke="${i?"rgba(244,244,244,0.7)":"rgba(191,193,194,0.3)"}" stroke-width="${i?"1.2":"0.8"}"/>`}return t})(),Io=(()=>{let t="";for(let e=0;e<24;e+=1){const s=e*15*Math.PI/180,i=(800+820*Math.cos(s)).toFixed(1),n=(360+820*Math.sin(s)).toFixed(1),a=e%2===0;t+=`<line x1="800" y1="360" x2="${i}" y2="${n}" stroke="#E4C06F" stroke-width="${a?"1.3":"0.7"}" opacity="${a?"0.22":"0.1"}"/>`}return t})(),Bo=(()=>{let t="";for(let e=42;e<=96;e+=3.8)t+=`<circle cx="122" cy="130" r="${e.toFixed(1)}" fill="none" stroke="rgba(255,235,205,0.075)" stroke-width="0.65"/>`;return t})(),No=(()=>{let t="";for(let e=0;e<60;e+=1){const s=e*6*Math.PI/180,i=(122+104.2*Math.cos(s)).toFixed(1),n=(130+104.2*Math.sin(s)).toFixed(1);t+=`<circle cx="${i}" cy="${n}" r="${e%5===0?"1.25":"0.8"}" fill="${e%5===0?"#F4DB9C":"rgba(217,179,108,0.55)"}"/>`}return t})(),_o=(()=>{let t="";for(let s=0;s<=20;s+=1){const i=-46+s*4.6,n=(i-90)*Math.PI/180,a=i>=16,r=s%4===0||s===15||s===20,o=104,d=r?91:96,u=(110+d*Math.cos(n)).toFixed(1),l=(146+d*Math.sin(n)).toFixed(1),f=(110+o*Math.cos(n)).toFixed(1),h=(146+o*Math.sin(n)).toFixed(1);t+=`<line x1="${u}" y1="${l}" x2="${f}" y2="${h}" stroke="${a?"#FF4238":"#F2FAFF"}" stroke-width="${r?"1.6":"0.9"}" stroke-linecap="round"/>`}const e=[{deg:-44,txt:"-40",red:!1},{deg:-26,txt:"-20",red:!1},{deg:-8,txt:"-10",red:!1},{deg:6,txt:"-5",red:!1},{deg:20,txt:"0",red:!0},{deg:42,txt:"+3",red:!0}];for(const s of e){const i=(s.deg-90)*Math.PI/180,n=(110+79*Math.cos(i)).toFixed(1),a=(146+79*Math.sin(i)+3).toFixed(1);t+=`<text x="${n}" y="${a}" text-anchor="middle" font-size="9.5" font-weight="600" fill="${s.red?"#FF5248":"#EAF6FF"}" font-family="ui-monospace, Consolas, monospace">${s.txt}</text>`}return t})(),Oo=(()=>{let t="";for(let e=0;e<11;e+=1){const s=(-135+e*27-90)*Math.PI/180,i=(34+29*Math.cos(s)).toFixed(1),n=(34+29*Math.sin(s)).toFixed(1);t+=`<circle cx="${i}" cy="${n}" r="1.15" fill="rgba(210,224,236,0.52)"/>`}return t})();function J(t=""){return`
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
    </div>`}function tt(t=""){return`
    <section class="dock-stage is-empty ${t}" data-dock-stage aria-label="通知常驻状态">
      <div class="dock-strip" data-dock-strip></div>
    </section>`}function H(t,e,s=!1){return`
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
    </div>`}function Ys(t,e,s){return`
    <div class="mc-knob-unit">
      <svg viewBox="0 0 68 68" class="mc-knob-svg">
        <defs>
          <linearGradient id="mckn_${s}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#D4DCE6" />
            <stop offset="48%" stop-color="#6B7785" />
            <stop offset="100%" stop-color="#222830" />
          </linearGradient>
        </defs>
        ${Oo}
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
      ${No}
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
      ${Ro}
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
    </svg>`}function Ko(t){const e=me(t);if(e==="island")return`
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
      </main>`;if(e==="nixie"){const s=Array.from({length:30},(i,n)=>`<span class="vfd-seg ${n>=25?"is-hot":""}" data-vfd-seg="${n}"></span>`).join("");return`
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
                <span data-vfd-label>VFD · LINE MONITOR</span>
                <span class="vfd-time" data-track-time>00:00</span>
              </div>
              ${J("is-left-stage")}
              <div class="vfd-seg-row" data-vfd-row>${s}</div>
            </div>
          </div>
        </div>

        ${tt("dock-right")}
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
                  ${Po}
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
    </main>`}function un(t){const e=t.querySelector('[data-lange-hand="h"]'),s=t.querySelector('[data-lange-hand="m"]'),i=t.querySelector('[data-lange-hand="s"]');if(!e||!s||!i)return;const n=new Date,a=n.getSeconds()+n.getMilliseconds()/1e3,r=n.getMinutes()*60+a,o=n.getHours()%12*3600+r;i.style.animation=`langeSweep 60s linear -${a.toFixed(3)}s infinite`,s.style.animation=`langeSweep 3600s linear -${r.toFixed(2)}s infinite`,e.style.animation=`langeSweep 43200s linear -${o.toFixed(2)}s infinite`}function Wo(t,e,s=!1){for(const[i,n]of Object.entries(e)){const a=t.querySelector(`.sf-card[data-sf-slot="${i}"]`);if(!a)continue;const r=a.querySelector("[data-sf-top]"),o=a.querySelector("[data-sf-bot]"),d=a.querySelector("[data-sf-ftop]"),u=a.querySelector("[data-sf-fbot]"),l=u==null?void 0:u.parentElement;if(!r||!o||!d||!u||!l)continue;const f=a.dataset.val;if(s||f===void 0){a._sfCleanup&&a._sfCleanup(),a.classList.remove("is-flipping"),a.dataset.val=n,r.textContent=n,o.textContent=n,d.textContent=n,u.textContent=n;continue}if(f===n)continue;a._sfCleanup&&a._sfCleanup();const h=(a._sfSeq||0)+1;a._sfSeq=h,a.classList.remove("is-flipping"),a.dataset.val=n,r.textContent=n,o.textContent=f,d.textContent=f,u.textContent=n,a.offsetWidth,a.classList.add("is-flipping");const p=()=>{a._sfSeq===h&&(a._sfCleanup&&a._sfCleanup(),o.textContent=n,d.textContent=n,a.classList.remove("is-flipping"))},v=y=>{y.target===l&&p()};l.addEventListener("animationend",v);const g=window.setTimeout(p,640);a._sfCleanup=()=>{l.removeEventListener("animationend",v),window.clearTimeout(g),a._sfCleanup=null}}}const Uo={type:"spring",stiffness:360,damping:28,mass:.9},zo={type:"spring",stiffness:320,damping:32,mass:.95},Zs={type:"spring",stiffness:420,damping:30,mass:.8},Qs=3200,Ho=45e3,Xo={width:17.5,height:5.5,radius:2.75},jo={width:35,height:7.25,radius:3.625},Yo=[{id:"wechat",name:"微信",icon_url:"/icons/wechat.svg",color:"#07C160",unread:!1},{id:"qq",name:"QQ",icon_url:"/icons/qq.svg",color:"#12B7F5",unread:!1},{id:"antigravity",name:"Antigravity",icon_url:"/icons/antigravity.svg",color:"#3186FF",unread:!1},{id:"gemini",name:"Gemini",icon_url:"/icons/gemini.svg",color:"#4285F4",unread:!1},{id:"claude",name:"Claude",icon_url:"/icons/claude.svg",color:"#D97757",unread:!1},{id:"openai",name:"OpenAI",icon_url:"/icons/openai.svg",color:"#E5E5EA",unread:!1}],w=document.getElementById("theme-stage");let c={};const at=new Map,G=new Map,ft=new Map;let R="island",ke=0,re=!1,Gt=!1,X=null,_e="",Oe="",Js="",Dt=null,oe=0,ht="",qt=!1,Ge=0,qe=0,Ke=0,le=0,jt=-1,Yt="",Zt=-1,dt=!1,Rt=0,B=0,We=0,Pt=null,It=null,Qt=null,P=null,Bt=1500,xt=null,Jt=null;function fn(){const t=parseFloat(getComputedStyle(document.documentElement).fontSize);return Number.isFinite(t)&&t>0?t:16}function ce(t,e){if(typeof t!="string")return`rgba(245, 245, 247, ${e})`;const s=t.trim().replace("#",""),i=s.length===3?s.split("").map(o=>o+o).join(""):s;if(!/^[0-9a-fA-F]{6}$/.test(i))return`rgba(245, 245, 247, ${e})`;const n=parseInt(i.slice(0,2),16),a=parseInt(i.slice(2,4),16),r=parseInt(i.slice(4,6),16);return`rgba(${n}, ${a}, ${r}, ${e})`}function it(t){const e=Math.max(0,Math.floor(t/1e3)),s=String(Math.floor(e/60)).padStart(2,"0"),i=String(e%60).padStart(2,"0");return`${s}:${i}`}function Zo(){if(!dt||B<=0)return Rt;const t=We>0?Math.max(0,performance.now()-We):0;return Math.min(B,Rt+t)}function Qo(){c={screen:w.querySelector(".screen"),islandPill:w.querySelector("#island-pill"),islandGlow:w.querySelector("#island-glow"),islandIdle:w.querySelector("#island-idle"),islandAlert:w.querySelector("#island-alert"),alertBox:w.querySelector("[data-alert-box]"),alertIcon:w.querySelector("[data-alert-icon]"),alertTitle:w.querySelector("[data-alert-title]"),alertSubtitle:w.querySelector("[data-alert-subtitle]"),alertTime:w.querySelector("[data-alert-time]"),lyricStage:w.querySelector("[data-lyric-stage]"),lyricWrap:w.querySelector("[data-lyric-wrap]"),lyricLine:w.querySelector("[data-lyric-line]"),lyricBase:w.querySelector("[data-lyric-base]"),lyricFill:w.querySelector("[data-lyric-fill]"),instrumentalTitle:w.querySelector("[data-instrumental-title]"),instrumentalArtist:w.querySelector("[data-instrumental-artist]"),sfPlateLabel:w.querySelector("[data-sf-plate-label]"),vfdLabel:w.querySelector("[data-vfd-label]"),dockStage:w.querySelector("[data-dock-stage]"),dockStrip:w.querySelector("[data-dock-strip]"),trackProgress:w.querySelector("[data-track-progress]"),progressFill:w.querySelector("[data-progress-fill]"),progressCarrier:w.querySelector("[data-progress-carrier]"),vfdSegs:Array.from(w.querySelectorAll("[data-vfd-seg]")),tonearm:w.querySelector("[data-tonearm]"),trackTimeEls:Array.from(w.querySelectorAll("[data-track-time]")),clockHhEls:Array.from(w.querySelectorAll("[data-clock-hh]")),clockMmEls:Array.from(w.querySelectorAll("[data-clock-mm]")),clockSsEls:Array.from(w.querySelectorAll("[data-clock-ss]")),clockDigits:{d0:Array.from(w.querySelectorAll("[data-clock-d0]")),d1:Array.from(w.querySelectorAll("[data-clock-d1]")),d2:Array.from(w.querySelectorAll("[data-clock-d2]")),d3:Array.from(w.querySelectorAll("[data-clock-d3]")),s0:Array.from(w.querySelectorAll("[data-clock-s0]")),s1:Array.from(w.querySelectorAll("[data-clock-s1]"))}}}function Jo(){fe(),Ue(),X!==null&&(window.clearTimeout(X),X=null),Gt=!1;for(const t of ft.keys())ue(t);G.clear(),ht="",qt=!1,jt=-1,Yt="",Zt=-1}function tl(){if(!Dt)return null;const t={...Dt};if(t.playing&&oe>0){const e=Math.max(0,Math.round(performance.now()-oe));if(t.line){t.duration_ms=Math.max(0,(t.duration_ms||0)-e);const s=t.line_total_ms||(t.line_elapsed_ms||0)+(Dt.duration_ms||0);t.line_elapsed_ms=Math.min(s,(t.line_elapsed_ms||0)+e)}t.track_duration_ms>0&&(t.track_pos_ms=Math.min(t.track_duration_ms,(t.track_pos_ms||0)+e))}return t}function de(t){R=me(t),Jo(),w.innerHTML=Ko(R),Qo(),R==="island"&&mn(),R==="lange"&&un(w),hn(!0),yn(Array.from(at.values())),ze(tl(),!0),re=!0}function ti(t){const e=me(t);if(re&&e===R)return;if(!re){de(e);return}ke+=1;const s=ke;w.classList.add("is-switching"),window.setTimeout(()=>{s===ke&&(de(e),w.offsetWidth,w.classList.remove("is-switching"))},370)}function hn(t=!1){var r,o,d,u,l,f;const e=new Date,s=String(e.getHours()).padStart(2,"0"),i=String(e.getMinutes()).padStart(2,"0"),n=String(e.getSeconds()).padStart(2,"0"),a=`${s}:${i}`;if(t||s!==_e){_e=s;for(const h of c.clockHhEls||[])h.textContent=s;for(const h of((r=c.clockDigits)==null?void 0:r.d0)||[])h.textContent=s[0];for(const h of((o=c.clockDigits)==null?void 0:o.d1)||[])h.textContent=s[1]}if(t||i!==Oe){Oe=i;for(const h of c.clockMmEls||[])h.textContent=i;for(const h of((d=c.clockDigits)==null?void 0:d.d2)||[])h.textContent=i[0];for(const h of((u=c.clockDigits)==null?void 0:u.d3)||[])h.textContent=i[1]}if((t||c.alertTime)&&c.alertTime&&c.alertTime.textContent!==a&&(c.alertTime.textContent=a),t||n!==Js){Js=n;const h=`:${n}`;for(const p of c.clockSsEls||[])p.textContent=h;for(const p of((l=c.clockDigits)==null?void 0:l.s0)||[])p.textContent=n[0];for(const p of((f=c.clockDigits)==null?void 0:f.s1)||[])p.textContent=n[1]}R==="solari"&&Wo(w,{d0:s[0],d1:s[1],d2:i[0],d3:i[1],s0:n[0],s1:n[1]},t),vn()}function pn(){hn(!1);const e=Math.max(120,1e3-new Date().getMilliseconds()+8);window.setTimeout(pn,e)}function us(t){const e=fn(),s=t?jo:Xo;return{width:Math.round(s.width*e),height:Math.round(s.height*e),borderRadius:Math.round(s.radius*e)}}function mn(){if(!c.islandPill)return;const t=us(Gt);c.islandPill.style.width=`${t.width}px`,c.islandPill.style.height=`${t.height}px`,c.islandPill.style.borderRadius=`${t.borderRadius}px`}function el(t){var e;if(t){if(X!==null&&(window.clearTimeout(X),X=null),c.alertIcon&&(c.alertIcon.src=t.icon_url,c.alertIcon.alt=t.name),c.alertTitle&&(c.alertTitle.textContent=t.name),c.alertTime&&(c.alertTime.textContent=`${_e||"00"}:${Oe||"00"}`),R==="island"&&c.islandPill){c.alertSubtitle&&(c.alertSubtitle.textContent="新提醒 · 等待查看"),c.islandPill.style.setProperty("--island-border",ce(t.color,.42)),c.islandPill.style.setProperty("--island-glow",ce(t.color,.28)),c.islandPill.dataset.expanded="true",(e=c.islandAlert)==null||e.setAttribute("aria-hidden","false");const s=us(!0);Gt=!0,I(c.islandPill,{width:`${s.width}px`,height:`${s.height}px`,borderRadius:`${s.borderRadius}px`},Uo),I(c.islandIdle,{opacity:0,scale:.9},{duration:.16,ease:"easeOut"}),I(c.islandAlert,{opacity:[0,1],scale:[.94,1],y:[4,0]},{duration:.3,delay:.06,ease:[.22,1,.36,1]}),I(c.islandGlow,{opacity:[0,.95,.48]},{duration:.85,ease:"easeOut"}),X=window.setTimeout(sl,Qs);return}c.alertBox&&(c.alertBox.setAttribute("aria-hidden","false"),c.alertBox.classList.add("is-open"),X=window.setTimeout(()=>{X=null,c.alertBox&&(c.alertBox.classList.remove("is-open"),c.alertBox.setAttribute("aria-hidden","true"))},Qs))}}function sl(){var e;if(X=null,!Gt||!c.islandPill)return;Gt=!1,c.islandPill.dataset.expanded="false",(e=c.islandAlert)==null||e.setAttribute("aria-hidden","true");const t=us(!1);I(c.islandAlert,{opacity:0,scale:.95},{duration:.15,ease:"easeIn"}),I(c.islandGlow,{opacity:0},{duration:.24,ease:"easeOut"}),I(c.islandPill,{width:`${t.width}px`,height:`${t.height}px`,borderRadius:`${t.borderRadius}px`},zo),I(c.islandIdle,{opacity:[0,1],scale:[.92,1]},{duration:.28,delay:.08,ease:[.22,1,.36,1]})}function te(){var e,s;const t=G.size>0;(e=c.dockStage)==null||e.classList.toggle("is-empty",!t),(s=c.screen)==null||s.classList.toggle("no-dock",!t)}function ue(t){const e=ft.get(t);if(e){for(const s of e)window.clearTimeout(s);ft.delete(t)}}function gn(t){const e=document.createElement("div");e.className="dock-item",e.dataset.appId=t.id,e.style.setProperty("--app-color",t.color),e.style.setProperty("--app-border",ce(t.color,.48)),e.style.setProperty("--app-glow",ce(t.color,.24));const s=document.createElement("div");s.className="dock-slot";const i=document.createElement("img");i.className="dock-icon",i.src=t.icon_url,i.alt=t.name,i.loading="eager";const n=document.createElement("span");return n.className="dock-dot",s.appendChild(i),e.appendChild(s),e.appendChild(n),e}function yn(t){for(const e of ft.keys())ue(e);at.clear(),G.clear(),c.dockStrip&&(c.dockStrip.innerHTML="");for(const e of t)if(at.set(e.id,{...e}),e.unread&&c.dockStrip){const s=gn(e);c.dockStrip.appendChild(s),G.set(e.id,s)}te()}function il(t,e,s){const i=at.get(t);if(!i||(i.unread=!!e,!c.dockStrip))return;if(i.unread){ue(t);let o=G.get(t)||c.dockStrip.querySelector(`.dock-item[data-app-id="${CSS.escape(t)}"]`);o?(G.set(t,o),o.classList.remove("is-extinguishing","is-collapsing"),te(),I(o,{opacity:1,scale:[.94,1.05,1],y:0},Zs)):(o=gn(i),c.dockStrip.appendChild(o),G.set(t,o),te(),I(o,{opacity:[0,1],scale:[.82,1.05,1],y:[8,0]},Zs)),s&&el(i);return}const n=G.get(t);if(!n)return;G.delete(t),ue(t);const a=G.size===0;n.classList.add("is-extinguishing"),I(n,{opacity:0,scale:.9,y:6},{delay:.14,duration:.72,ease:[.22,1,.36,1]});const r=[];a?(r.push(window.setTimeout(te,640)),r.push(window.setTimeout(()=>{ft.delete(t),G.has(t)||n.remove()},1220))):(r.push(window.setTimeout(()=>n.classList.add("is-collapsing"),660)),r.push(window.setTimeout(()=>{ft.delete(t),G.has(t)||n.remove()},1100))),ft.set(t,r)}function Ue(){It&&(It.cancel(),It=null),Qt&&(Qt.cancel(),Qt=null)}function vn(){const t=dt&&B>1e3,e=Zo(),s=t?Math.max(0,Math.min(1,e/B)):0;if(c.vfdSegs&&c.vfdSegs.length){const i=t?Math.round(s*c.vfdSegs.length):0;for(let n=0;n<c.vfdSegs.length;n+=1)c.vfdSegs[n].classList.toggle("is-lit",n<i)}if(c.tonearm){const i=dt?(20+s*19).toFixed(1):"2";c.tonearm.style.transform=`rotate(${i}deg)`}if(c.trackTimeEls&&c.trackTimeEls.length){let i;R==="leica"?i=t?`T ${it(e)} / ${it(B)}`:"T --:--":R==="mcintosh"?i=t?`OUTPUT · ${it(e)} / ${it(B)}`:dt?"OUTPUT · ACTIVE":"OUTPUT · STANDBY":R==="solari"?i=t?`${it(e)} / ${it(B)}`:dt?"ON AIR":"ON TIME":i=t?`${it(e)} / ${it(B)}`:"--:--";for(const n of c.trackTimeEls)n.textContent!==i&&(n.textContent=i)}}function nl(t,e,s,i,n,a){var f,h;if(dt=!!t,B=typeof s=="number"&&Number.isFinite(s)&&s>1e3?s:0,Rt=typeof e=="number"&&Number.isFinite(e)&&e>0?Math.min(B||e,e):0,We=performance.now(),vn(),!(dt&&B>1e3)){Ue(),Yt="",Zt=n,(f=c.trackProgress)==null||f.classList.remove("is-active"),c.progressFill&&(c.progressFill.style.transform="scaleX(0)"),c.progressCarrier&&(c.progressCarrier.style.transform="translateX(0%)");return}if((h=c.trackProgress)==null||h.classList.add("is-active"),i===Yt&&n===Zt&&!a&&It)return;Yt=i,Zt=n,Ue();const u=Math.max(0,Math.min(1,Rt/B)),l=Math.max(0,B-Rt);if(l<=80||u>=.998){c.progressFill&&(c.progressFill.style.transform="scaleX(1)"),c.progressCarrier&&(c.progressCarrier.style.transform="translateX(100%)");return}if(c.progressFill){const p=`scaleX(${u.toFixed(4)})`;c.progressFill.style.transform=p,It=c.progressFill.animate([{transform:p},{transform:"scaleX(1)"}],{duration:l,easing:"linear",fill:"forwards"})}if(c.progressCarrier){const p=`translateX(${(u*100).toFixed(3)}%)`;c.progressCarrier.style.transform=p,Qt=c.progressCarrier.animate([{transform:p},{transform:"translateX(100%)"}],{duration:l,easing:"linear",fill:"forwards"})}}function fe(){Pt&&(Pt.stop(),Pt=null),c.lyricFill&&(c.lyricFill.style.animation="none")}function ei(t){c.lyricFill&&(c.lyricFill.style.webkitMaskPosition=`${t} 0%`,c.lyricFill.style.maskPosition=`${t} 0%`)}function xn(t,e=0,s=0){if(fe(),!c.lyricWrap||!c.lyricLine||!c.lyricFill||(c.lyricWrap.classList.remove("is-marquee"),c.lyricLine.style.transform="",ei("100%"),!qt||!ht))return;const i=Math.max(3200,ht.length*220),n=Number.isFinite(s)&&s>0?s:0,a=Number.isFinite(t)&&t>0?t:0,r=Number.isFinite(e)&&e>400?e:a>400?a+n:i,o=Math.min(r,n),d=a>0?a:Math.max(0,r-o),u=Math.max(200,o+d),l=Math.max(0,Math.min(1,o/u));if(d<=80||l>=.995)ei("0%");else{c.lyricFill.offsetWidth;const F=(u/1e3).toFixed(3),V=o>0?`-${(o/1e3).toFixed(3)}s`:"0s";c.lyricFill.style.animation=`lyricMaskSweep ${F}s linear ${V} 1 forwards`}const f=c.lyricWrap.classList.contains("is-left-stage")?2:7,h=Math.round(fn()*f),p=c.lyricWrap.clientWidth-h,v=c.lyricLine.scrollWidth;if(p<=0||v<=p)return;const g=Math.ceil(v-p);c.lyricWrap.classList.add("is-marquee");const y=Math.max(1.2,r/1e3),x=o/1e3,A=Math.min(.9,y*.18),C=Math.min(.6,y*.14),T=Math.max(.8,y-A-C),k=A+T;if(x>=k)c.lyricLine.style.transform=`translateX(${-g}px)`;else if(x<=A)Pt=I(c.lyricLine,{x:[0,-g]},{delay:Math.max(0,A-x),duration:T,ease:"linear"});else{const F=Math.max(0,Math.min(1,(x-A)/T)),V=-Math.round(g*F),S=Math.max(.15,k-x);Pt=I(c.lyricLine,{x:[V,-g]},{duration:S,ease:"linear"})}}function ze(t,e=!1){var A,C,T,k,F,V;Dt=t?{...t}:null,oe=performance.now();const s=!!(t&&t.playing),i=!!(t&&t.instrumental),n=t&&typeof t.line=="string"?t.line.trim():"",a=t&&typeof t.title=="string"?t.title:"",r=t&&typeof t.artist=="string"?t.artist:"",o=t&&typeof t.duration_ms=="number"&&Number.isFinite(t.duration_ms)?t.duration_ms:0,d=t&&typeof t.line_total_ms=="number"&&Number.isFinite(t.line_total_ms)?t.line_total_ms:0,u=t&&typeof t.line_elapsed_ms=="number"&&Number.isFinite(t.line_elapsed_ms)?t.line_elapsed_ms:0,l=t&&typeof t.track_pos_ms=="number"&&Number.isFinite(t.track_pos_ms)?t.track_pos_ms:0,f=t&&typeof t.track_duration_ms=="number"&&Number.isFinite(t.track_duration_ms)?t.track_duration_ms:0,h=t&&typeof t.sync_seq=="number"&&Number.isFinite(t.sync_seq)?t.sync_seq:0,p=s&&n.length>0,v=s&&!p&&i,g=s?"true":"false";if(c.screen&&(c.screen.dataset.music=g,c.screen.dataset.instrumental=v?"true":"false"),c.islandPill&&(c.islandPill.dataset.music=g),c.sfPlateLabel&&(c.sfPlateLabel.textContent=v?"TRACK · INSTRUMENTAL":"TRACK · LYRIC FLAP"),c.vfdLabel&&(c.vfdLabel.textContent=v?"VFD · INSTRUMENTAL":"VFD · LINE MONITOR"),v){const S=a.trim()||"INSTRUMENTAL",M=r.trim();c.instrumentalTitle&&c.instrumentalTitle.textContent!==S&&(c.instrumentalTitle.textContent=S),c.instrumentalArtist&&c.instrumentalArtist.textContent!==M&&(c.instrumentalArtist.textContent=M)}if(nl(s,l,f,`${a}|${r}`,h,e),!p){qt=!1,ht="",Ge=0,qe=0,Ke=0,le=0,jt=h,fe(),c.lyricBase&&(c.lyricBase.textContent=""),c.lyricFill&&(c.lyricFill.textContent=""),R==="island"&&(v?((A=c.lyricStage)==null||A.classList.remove("is-collapsed"),(C=c.screen)==null||C.classList.remove("no-lyrics")):((T=c.lyricStage)==null||T.classList.add("is-collapsed"),(k=c.screen)==null||k.classList.add("no-lyrics")));return}R==="island"&&((F=c.lyricStage)==null||F.classList.remove("is-collapsed"),(V=c.screen)==null||V.classList.remove("no-lyrics")),qt=!0;const y=n!==ht;(y||h!==jt||e)&&(ht=n,Ge=o,qe=d,Ke=u,le=performance.now(),jt=h,fe(),c.lyricBase&&(c.lyricBase.textContent=n),c.lyricFill&&(c.lyricFill.textContent=n),xn(o,d,u),y&&c.lyricWrap&&I(c.lyricWrap,{opacity:[0,1],y:[12,0]},{duration:.42,ease:[.22,1,.36,1]}))}function bn(){Jt!==null&&(window.clearTimeout(Jt),Jt=null)}function si(t){bn(),Jt=window.setTimeout(()=>{P===t&&t.readyState===WebSocket.OPEN&&t.close()},Ho)}function al(t){let e;try{e=JSON.parse(t)}catch{return}switch(e.type){case"ping":break;case"init_state":if(Array.isArray(e.apps)){at.clear();for(const s of e.apps)at.set(s.id,{...s})}Dt=e.lyrics?{...e.lyrics}:null,oe=performance.now(),e.theme&&me(e.theme)!==R?ti(e.theme):re?(yn(Array.from(at.values())),ze(e.lyrics||null,!0)):de(e.theme||R);break;case"theme_update":e.theme&&ti(e.theme);break;case"app_badge":il(e.app_id,e.unread,!!e.trigger_island);break;case"lyric_update":ze(e,!1);break}}function He(){if(xt!==null&&(window.clearTimeout(xt),xt=null),P&&(P.readyState===WebSocket.OPEN||P.readyState===WebSocket.CONNECTING))return;const t=location.protocol==="https:"?"wss:":"ws:",e=location.host||"127.0.0.1:8765",s=`${t}//${e}/ws`;let i;try{i=new WebSocket(s)}catch{ii();return}P=i,i.addEventListener("open",()=>{P===i&&(Bt=1500,si(i))}),i.addEventListener("message",n=>{P===i&&(si(i),al(n.data))}),i.addEventListener("close",()=>{P===i&&(bn(),P=null,ii())}),i.addEventListener("error",()=>{P===i&&i.close()})}function ii(){if(xt!==null)return;const t=Bt;Bt=Math.min(5e3,Math.round(Bt*1.5)),xt=window.setTimeout(()=>{xt=null,He()},t)}function rl(){for(const t of Yo)at.set(t.id,{...t});de("island"),pn(),window.addEventListener("resize",()=>{if(mn(),qt&&ht){const t=le>0?Math.max(0,Math.round(performance.now()-le)):0;xn(Math.max(0,Ge-t),qe,Ke+t)}}),document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")if(R==="lange"&&un(w),P&&P.readyState===WebSocket.OPEN)try{P.send("sync")}catch{P.close()}else Bt=1500,He()}),He()}rl();
