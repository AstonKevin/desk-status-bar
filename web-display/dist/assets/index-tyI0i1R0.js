(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))i(r);new MutationObserver(r=>{for(const n of r)if(n.type==="childList")for(const a of n.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function s(r){const n={};return r.integrity&&(n.integrity=r.integrity),r.referrerPolicy&&(n.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?n.credentials="include":r.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function i(r){if(r.ep)return;r.ep=!0;const n=s(r);fetch(r.href,n)}})();function vn(t,e){t.indexOf(e)===-1&&t.push(e)}function Ts(t,e){const s=t.indexOf(e);s>-1&&t.splice(s,1)}const dt=(t,e,s)=>s>e?e:s<t?t:s;let qe=()=>{};const ft={},zi=t=>/^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(t),xn=t=>typeof t=="object"&&t!==null,ji=t=>/^0[^.\s]+$/u.test(t);function Xi(t){let e;return()=>(e===void 0&&(e=t()),e)}const Bt=t=>t,As=(...t)=>t.reduce((e,s)=>i=>s(e(i))),Vs=(t,e,s)=>{const i=e-t;return i?(s-t)/i:1};class Yi{constructor(){this.subscriptions=[]}add(e){return vn(this.subscriptions,e),()=>Ts(this.subscriptions,e)}notify(e,s,i){const r=this.subscriptions.length;if(r)if(r===1)this.subscriptions[0](e,s,i);else for(let n=0;n<r;n++){const a=this.subscriptions[n];a&&a(e,s,i)}}getSize(){return this.subscriptions.length}clear(){this.subscriptions.length=0}}const K=t=>t*1e3,U=t=>t/1e3,Ji=(t,e)=>e?t*(1e3/e):0,Mn=(t,e,s)=>{const i=e-t;return((s-t)%i+i)%i+t},tr=(t,e,s)=>(((1-3*s+3*e)*t+(3*s-6*e))*t+3*e)*t,bn=1e-7,kn=12;function wn(t,e,s,i,r){let n,a,o=0;do a=e+(s-e)/2,n=tr(a,i,r)-t,n>0?s=a:e=a;while(Math.abs(n)>bn&&++o<kn);return a}function fe(t,e,s,i){if(t===e&&s===i)return Bt;const r=n=>wn(n,0,1,t,s);return n=>n===0||n===1?n:tr(r(n),e,i)}const er=t=>e=>e<=.5?t(2*e)/2:(2-t(2*(1-e)))/2,Ls=t=>e=>1-t(1-e),sr=fe(.33,1.53,.69,.99),Cs=Ls(sr),ir=er(Cs),rr=t=>t>=1?1:(t*=2)<1?.5*Cs(t):.5*(2-Math.pow(2,-10*(t-1))),Hs=t=>1-Math.sin(Math.acos(t)),Sn=Ls(Hs),nr=er(Hs),Tn=fe(.42,0,1,1),An=fe(0,0,.58,1),ar=fe(.42,0,.58,1),or=t=>Array.isArray(t)&&typeof t[0]!="number";function lr(t,e){return or(t)?t[Mn(0,t.length,e)]:t}const cr=t=>Array.isArray(t)&&typeof t[0]=="number",Vn={linear:Bt,easeIn:Tn,easeInOut:ar,easeOut:An,circIn:Hs,circInOut:nr,circOut:Sn,backIn:Cs,backInOut:ir,backOut:sr,anticipate:rr},Ln=t=>typeof t=="string",hi=t=>{if(cr(t)){qe(t.length===4);const[e,s,i,r]=t;return fe(e,s,i,r)}else if(Ln(t))return Vn[t];return t},pe=["setup","read","resolveKeyframes","preUpdate","update","preRender","render","postRender"];function Cn(t){let e=new Set,s=new Set,i=!1,r=!1;const n=new WeakSet;let a={delta:0,timestamp:0,isProcessing:!1};function o(f){n.has(f)&&(c.schedule(f),t()),f(a)}const c={schedule:(f,d=!1,h=!1)=>{const y=h&&i?e:s;return d&&n.add(f),y.add(f),f},cancel:f=>{s.delete(f),n.delete(f)},process:f=>{if(a=f,i){r=!0;return}i=!0;const d=e;e=s,s=d,e.forEach(o),e.clear(),i=!1,r&&(r=!1,c.process(f))}};return c}const Hn=40;function dr(t,e){let s=!1,i=!0;const r={delta:0,timestamp:0,isProcessing:!1},n=()=>s=!0,a=pe.reduce((V,S)=>(V[S]=Cn(n),V),{}),{setup:o,read:c,resolveKeyframes:f,preUpdate:d,update:h,preRender:u,render:y,postRender:g}=a,p=()=>{const V=ft.useManualTiming,S=V?r.timestamp:performance.now();s=!1,V||(r.delta=i?1e3/60:Math.max(Math.min(S-r.timestamp,Hn),1)),r.timestamp=S,r.isProcessing=!0,o.process(r),c.process(r),f.process(r),d.process(r),h.process(r),u.process(r),y.process(r),g.process(r),r.isProcessing=!1,s&&e&&(i=!1,t(p))},m=()=>{s=!0,i=!0,r.isProcessing||t(p)};return{schedule:pe.reduce((V,S)=>{const k=a[S];return V[S]=(L,H=!1,w=!1)=>(s||m(),k.schedule(L,H,w)),V},{}),cancel:V=>{for(let S=0;S<pe.length;S++)a[pe[S]].cancel(V)},state:r,steps:a}}const{schedule:J,cancel:Je,state:Ae}=dr(typeof requestAnimationFrame<"u"?requestAnimationFrame:Bt,!0);let ge;function Fn(){ge=void 0}const N={now:()=>(ge===void 0&&N.set(Ae.isProcessing||ft.useManualTiming?Ae.timestamp:performance.now()),ge),set:t=>{ge=t,queueMicrotask(Fn)}},fr=t=>e=>typeof e=="string"&&e.startsWith(t),hr=fr("--"),En=fr("var(--"),Fs=t=>En(t)?_n.test(t.split("/*")[0].trim()):!1,_n=/var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;function ui(t){return typeof t!="string"?!1:t.split("/*")[0].includes("var(--")}const Rt={test:t=>typeof t=="number",parse:parseFloat,transform:t=>t},ee={...Rt,transform:t=>dt(0,1,t)},me={...Rt,default:1},zt=t=>Math.round(t*1e5)/1e5,Es=/-?(?:\d+(?:\.\d+)?|\.\d+)/gu;function $n(t){return t==null}const Dn=/^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,_s=(t,e)=>s=>!!(typeof s=="string"&&Dn.test(s)&&s.startsWith(t)||e&&!$n(s)&&Object.prototype.hasOwnProperty.call(s,e)),ur=(t,e,s)=>i=>{if(typeof i!="string")return i;const[r,n,a,o]=i.match(Es);return{[t]:parseFloat(r),[e]:parseFloat(n),[s]:parseFloat(a),alpha:o!==void 0?parseFloat(o):1}},Pn=t=>dt(0,255,t),We={...Rt,transform:t=>Math.round(Pn(t))},pt={test:_s("rgb","red"),parse:ur("red","green","blue"),transform:({red:t,green:e,blue:s,alpha:i=1})=>"rgba("+We.transform(t)+", "+We.transform(e)+", "+We.transform(s)+", "+zt(ee.transform(i))+")"};function Bn(t){let e="",s="",i="",r="";return t.length>5?(e=t.substring(1,3),s=t.substring(3,5),i=t.substring(5,7),r=t.substring(7,9)):(e=t.substring(1,2),s=t.substring(2,3),i=t.substring(3,4),r=t.substring(4,5),e+=e,s+=s,i+=i,r+=r),{red:parseInt(e,16),green:parseInt(s,16),blue:parseInt(i,16),alpha:r?parseInt(r,16)/255:1}}const ts={test:_s("#"),parse:Bn,transform:pt.transform},he=t=>({test:e=>typeof e=="string"&&e.endsWith(t)&&e.split(" ").length===1,parse:parseFloat,transform:e=>`${e}${t}`}),it=he("deg"),Ct=he("%"),x=he("px"),Rn=he("vh"),Zn=he("vw"),pi={...Ct,parse:t=>Ct.parse(t)/100,transform:t=>Ct.transform(t*100)},Vt={test:_s("hsl","hue"),parse:ur("hue","saturation","lightness"),transform:({hue:t,saturation:e,lightness:s,alpha:i=1})=>"hsla("+Math.round(t)+", "+Ct.transform(zt(e))+", "+Ct.transform(zt(s))+", "+zt(ee.transform(i))+")"},_={test:t=>pt.test(t)||ts.test(t)||Vt.test(t),parse:t=>pt.test(t)?pt.parse(t):Vt.test(t)?Vt.parse(t):ts.parse(t),transform:t=>typeof t=="string"?t:t.hasOwnProperty("red")?pt.transform(t):Vt.transform(t),getAnimatableNone:t=>{const e=_.parse(t);return e.alpha=0,_.transform(e)}},On=/(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;function In(t){var e,s;return isNaN(t)&&typeof t=="string"&&(((e=t.match(Es))==null?void 0:e.length)||0)+(((s=t.match(On))==null?void 0:s.length)||0)>0}const pr="number",mr="color",Nn="var",qn="var(",mi="${}",Gn=/var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;function _t(t){const e=t.toString(),s=[],i={color:[],number:[],var:[]},r=[];let n=0;const o=e.replace(Gn,c=>(_.test(c)?(i.color.push(n),r.push(mr),s.push(_.parse(c))):c.startsWith(qn)?(i.var.push(n),r.push(Nn),s.push(c)):(i.number.push(n),r.push(pr),s.push(parseFloat(c))),++n,mi)).split(mi);return{values:s,split:o,indexes:i,types:r}}function Qn(t){return _t(t).values}function gr({split:t,types:e}){const s=t.length;return i=>{let r="";for(let n=0;n<s;n++)if(r+=t[n],i[n]!==void 0){const a=e[n];a===pr?r+=zt(i[n]):a===mr?r+=_.transform(i[n]):r+=i[n]}return r}}function Kn(t){return gr(_t(t))}const Wn=t=>typeof t=="number"?0:_.test(t)?_.getAnimatableNone(t):t,Un=(t,e)=>typeof t=="number"?e!=null&&e.trim().endsWith("/")?t:0:Wn(t);function zn(t){const e=_t(t);return gr(e)(e.values.map((i,r)=>Un(i,e.split[r])))}const z={test:In,parse:Qn,createTransformer:Kn,getAnimatableNone:zn};function Ue(t,e,s){return s<0&&(s+=1),s>1&&(s-=1),s<1/6?t+(e-t)*6*s:s<1/2?e:s<2/3?t+(e-t)*(2/3-s)*6:t}function jn({hue:t,saturation:e,lightness:s,alpha:i}){t/=360,e/=100,s/=100;let r=0,n=0,a=0;if(!e)r=n=a=s;else{const o=s<.5?s*(1+e):s+e-s*e,c=2*s-o;r=Ue(c,o,t+1/3),n=Ue(c,o,t),a=Ue(c,o,t-1/3)}return{red:Math.round(r*255),green:Math.round(n*255),blue:Math.round(a*255),alpha:i}}function Ve(t,e){return s=>s>0?e:t}const Zt=(t,e,s)=>t+(e-t)*s,ze=(t,e,s)=>{const i=t*t,r=s*(e*e-i)+i;return r<0?0:Math.sqrt(r)},Xn=[ts,pt,Vt],Yn=t=>Xn.find(e=>e.test(t));function gi(t){const e=Yn(t);if(!e)return!1;let s=e.parse(t);return e===Vt&&(s=jn(s)),s}const yi=(t,e)=>{const s=gi(t),i=gi(e);if(!s||!i)return Ve(t,e);const r={...s};return n=>(r.red=ze(s.red,i.red,n),r.green=ze(s.green,i.green,n),r.blue=ze(s.blue,i.blue,n),r.alpha=Zt(s.alpha,i.alpha,n),pt.transform(r))},es=new Set(["none","hidden"]);function Jn(t,e){return es.has(t)?s=>s<=0?t:e:s=>s>=1?e:t}function ta(t,e){return s=>Zt(t,e,s)}function $s(t){return typeof t=="number"?ta:typeof t=="string"?Fs(t)?Ve:_.test(t)?yi:ia:Array.isArray(t)?yr:typeof t=="object"?_.test(t)?yi:ea:Ve}function yr(t,e){const s=[...t],i=s.length,r=t.map((n,a)=>$s(n)(n,e[a]));return n=>{for(let a=0;a<i;a++)s[a]=r[a](n);return s}}function ea(t,e){const s={...t,...e},i={};for(const r in s)t[r]!==void 0&&e[r]!==void 0&&(i[r]=$s(t[r])(t[r],e[r]));return r=>{for(const n in i)s[n]=i[n](r);return s}}function sa(t,e){const s=[],i={color:0,var:0,number:0};for(let r=0;r<e.values.length;r++){const n=e.types[r],a=t.indexes[n][i[n]],o=t.values[a]??0;s[r]=o,i[n]++}return s}const ia=(t,e)=>{const s=z.createTransformer(e),i=_t(t),r=_t(e);return i.indexes.var.length===r.indexes.var.length&&i.indexes.color.length===r.indexes.color.length&&i.indexes.number.length>=r.indexes.number.length?es.has(t)&&!r.values.length||es.has(e)&&!i.values.length?Jn(t,e):As(yr(sa(i,r),r.values),s):Ve(t,e)};function vr(t,e,s){return typeof t=="number"&&typeof e=="number"&&typeof s=="number"?Zt(t,e,s):$s(t)(t,e)}const ra=t=>{const e=({timestamp:s})=>t(s);return{start:(s=!0)=>J.update(e,s),stop:()=>Je(e),now:()=>Ae.isProcessing?Ae.timestamp:N.now()}},xr=(t,e,s=10)=>{let i="";const r=Math.max(Math.round(e/s),2);for(let n=0;n<r;n++)i+=Math.round(t(n/(r-1))*1e4)/1e4+", ";return`linear(${i.substring(0,i.length-2)})`},Le=2e4;function Ds(t){let e=0;const s=50;let i=t.next(e);for(;!i.done&&e<Le;)e+=s,i=t.next(e);return e>=Le?1/0:e}function Mr(t,e=100,s){const i=s({...t,keyframes:[0,e]}),r=Math.min(Ds(i),Le);return{type:"keyframes",ease:n=>i.next(r*n).value/e,duration:U(r)}}const F={stiffness:100,damping:10,mass:1,velocity:0,duration:800,bounce:.3,visualDuration:.3,restSpeed:{granular:.01,default:2},restDelta:{granular:.005,default:.5},minDuration:.01,maxDuration:10,minDamping:.05,maxDamping:1};function ss(t,e){return t*Math.sqrt(1-e*e)}const na=12;function aa(t,e,s){let i=s;for(let r=1;r<na;r++)i=i-t(i)/e(i);return i}const je=.001;function oa({duration:t=F.duration,bounce:e=F.bounce,velocity:s=F.velocity,mass:i=F.mass}){let r,n,a=1-e;a=dt(F.minDamping,F.maxDamping,a),t=dt(F.minDuration,F.maxDuration,U(t)),a<1?(r=f=>{const d=f*a,h=d*t,u=d-s,y=ss(f,a),g=Math.exp(-h);return je-u/y*g},n=f=>{const h=f*a*t,u=h*s+s,y=Math.pow(a,2)*Math.pow(f,2)*t,g=Math.exp(-h),p=ss(Math.pow(f,2),a);return(-r(f)+je>0?-1:1)*((u-y)*g)/p}):(r=f=>{const d=Math.exp(-f*t),h=(f-s)*t+1;return-je+d*h},n=f=>{const d=Math.exp(-f*t),h=(s-f)*(t*t);return d*h});const o=5/t,c=aa(r,n,o);if(t=K(t),isNaN(c))return{stiffness:F.stiffness,damping:F.damping,duration:t};{const f=Math.pow(c,2)*i;return{stiffness:f,damping:a*2*Math.sqrt(i*f),duration:t}}}const la=["duration","bounce"],ca=["stiffness","damping","mass"];function vi(t,e){return e.some(s=>t[s]!==void 0)}function da(t){let e={velocity:F.velocity,stiffness:F.stiffness,damping:F.damping,mass:F.mass,isResolvedFromDuration:!1,...t};if(!vi(t,ca)&&vi(t,la))if(e.velocity=0,t.visualDuration){const s=t.visualDuration,i=2*Math.PI/(s*1.2),r=i*i,n=2*dt(.05,1,1-(t.bounce||0))*Math.sqrt(r);e={...e,mass:F.mass,stiffness:r,damping:n}}else{const s=oa({...t,velocity:0});e={...e,...s,mass:F.mass},e.isResolvedFromDuration=!0}return e}function se(t=F.visualDuration,e=F.bounce){const s=typeof t!="object"?{visualDuration:t,keyframes:[0,1],bounce:e}:t;let{restSpeed:i,restDelta:r}=s;const n=s.keyframes[0],a=s.keyframes[s.keyframes.length-1],o={done:!1,value:n},{stiffness:c,damping:f,mass:d,duration:h,velocity:u,isResolvedFromDuration:y}=da({...s,velocity:-U(s.velocity||0)}),g=u||0,p=f/(2*Math.sqrt(c*d)),m=a-n,v=U(Math.sqrt(c/d)),T=Math.abs(m)<5;i||(i=T?F.restSpeed.granular:F.restSpeed.default),r||(r=T?F.restDelta.granular:F.restDelta.default);let V,S,k,L,H,w;if(p<1)k=ss(v,p),L=(g+p*v*m)/k,V=b=>{const C=Math.exp(-p*v*b);return a-C*(L*Math.sin(k*b)+m*Math.cos(k*b))},H=p*v*L+m*k,w=p*v*m-L*k,S=b=>Math.exp(-p*v*b)*(H*Math.sin(k*b)+w*Math.cos(k*b));else if(p===1){V=C=>a-Math.exp(-v*C)*(m+(g+v*m)*C);const b=g+v*m;S=C=>Math.exp(-v*C)*(v*b*C-g)}else{const b=v*Math.sqrt(p*p-1);V=G=>{const tt=Math.exp(-p*v*G),et=Math.min(b*G,300);return a-tt*((g+p*v*m)*Math.sinh(et)+b*m*Math.cosh(et))/b};const C=(g+p*v*m)/b,B=p*v*C-m*b,j=p*v*m-C*b;S=G=>{const tt=Math.exp(-p*v*G),et=Math.min(b*G,300);return tt*(B*Math.sinh(et)+j*Math.cosh(et))}}const A={calculatedDuration:y&&h||null,velocity:b=>K(S(b)),next:b=>{if(!y&&p<1){const B=Math.exp(-p*v*b),j=Math.sin(k*b),G=Math.cos(k*b),tt=a-B*(L*j+m*G),et=K(B*(H*j+w*G));return o.done=Math.abs(et)<=i&&Math.abs(a-tt)<=r,o.value=o.done?a:tt,o}const C=V(b);if(y)o.done=b>=h;else{const B=K(S(b));o.done=Math.abs(B)<=i&&Math.abs(a-C)<=r}return o.value=o.done?a:C,o},toString:()=>{const b=Math.min(Ds(A),Le),C=xr(B=>A.next(b*B).value,b,30);return b+"ms "+C},toTransition:()=>{}};return A}se.applyToOptions=t=>{const e=Mr(t,100,se);return t.ease=e.ease,t.duration=K(e.duration),t.type="keyframes",t};const fa=5;function br(t,e,s){const i=Math.max(e-fa,0);return Ji(s-t(i),e-i)}function is({keyframes:t,velocity:e=0,power:s=.8,timeConstant:i=325,bounceDamping:r=10,bounceStiffness:n=500,modifyTarget:a,min:o,max:c,restDelta:f=.5,restSpeed:d}){const h=t[0],u={done:!1,value:h},y=w=>o!==void 0&&w<o||c!==void 0&&w>c,g=w=>o===void 0?c:c===void 0||Math.abs(o-w)<Math.abs(c-w)?o:c;let p=s*e;const m=h+p,v=a===void 0?m:a(m);v!==m&&(p=v-h);const T=w=>-p*Math.exp(-w/i),V=w=>v+T(w),S=w=>{const A=T(w),b=V(w);u.done=Math.abs(A)<=f,u.value=u.done?v:b};let k,L;const H=w=>{y(u.value)&&(k=w,L=se({keyframes:[u.value,g(u.value)],velocity:br(V,w,u.value),damping:r,stiffness:n,restDelta:f,restSpeed:d}))};return H(0),{calculatedDuration:null,next:w=>{let A=!1;return!L&&k===void 0&&(A=!0,S(w),H(w)),k!==void 0&&w>=k?L.next(w-k):(!A&&S(w),u)}}}function ha(t,e,s){const i=[],r=s||ft.mix||vr,n=t.length-1;for(let a=0;a<n;a++){let o=r(t[a],t[a+1]);if(e){const c=Array.isArray(e)?e[a]||Bt:e;o=As(c,o)}i.push(o)}return i}function ua(t,e,{clamp:s=!0,ease:i,mixer:r}={}){const n=t.length;if(qe(n===e.length),n===1)return()=>e[0];if(n===2&&e[0]===e[1])return()=>e[1];const a=t[0]===t[1];t[0]>t[n-1]&&(t=[...t].reverse(),e=[...e].reverse());const o=ha(e,i,r),c=o.length,f=d=>{if(a&&d<t[0])return e[0];let h=0;if(c>1)for(;h<t.length-2&&!(d<t[h+1]);h++);const u=Vs(t[h],t[h+1],d);return o[h](u)};return s?d=>f(dt(t[0],t[n-1],d)):f}function kr(t,e){const s=t[t.length-1];for(let i=1;i<=e;i++){const r=Vs(0,e,i);t.push(Zt(s,1,r))}}function wr(t){const e=[0];return kr(e,t.length-1),e}function pa(t,e){return t.map(s=>s*e)}function ma(t,e){return t.map(()=>e||ar).splice(0,t.length-1)}function jt({duration:t=300,keyframes:e,times:s,ease:i="easeInOut"}){const r=or(i)?i.map(hi):hi(i),n={done:!1,value:e[0]},a=pa(s&&s.length===e.length?s:wr(e),t),o=ua(a,e,{ease:Array.isArray(r)?r:ma(e,r)});return{calculatedDuration:t,next:c=>(n.value=o(c),n.done=c>=t,n)}}const ga=t=>t!==null;function Ge(t,{repeat:e,repeatType:s="loop"},i,r=1){const n=t.filter(ga),o=r<0||e&&s!=="loop"&&e%2===1?0:n.length-1;return!o||i===void 0?n[o]:i}const ya={decay:is,inertia:is,tween:jt,keyframes:jt,spring:se};function Sr(t){typeof t.type=="string"&&(t.type=ya[t.type])}class Ps{constructor(){this.updateFinished()}get finished(){return this._finished}updateFinished(){this._finished=new Promise(e=>{this.resolve=e})}notifyFinished(){this.resolve()}then(e,s){return this.finished.then(e,s)}}const va=t=>t/100;class Ce extends Ps{constructor(e){super(),this.state="idle",this.startTime=null,this.isStopped=!1,this.currentTime=0,this.holdTime=null,this.playbackSpeed=1,this.delayState={done:!1,value:void 0},this.stop=()=>{var i,r;const{motionValue:s}=this.options;s&&s.updatedAt!==N.now()&&this.tick(N.now()),this.isStopped=!0,this.state!=="idle"&&(this.teardown(),(r=(i=this.options).onStop)==null||r.call(i))},this.options=e,this.initAnimation(),this.play(),e.autoplay===!1&&this.pause()}initAnimation(){const{options:e}=this;Sr(e);const{type:s=jt,repeat:i=0,repeatDelay:r=0,repeatType:n,velocity:a=0}=e;let{keyframes:o}=e;const c=s||jt;c!==jt&&typeof o[0]!="number"&&(this.mixKeyframes=As(va,vr(o[0],o[1])),o=[0,100]);const f=c({...e,keyframes:o});n==="mirror"&&(this.mirroredGenerator=c({...e,keyframes:[...o].reverse(),velocity:-a})),f.calculatedDuration===null&&(f.calculatedDuration=Ds(f));const{calculatedDuration:d}=f;this.calculatedDuration=d,this.resolvedDuration=d+r,this.totalDuration=this.resolvedDuration*(i+1)-r,this.generator=f}updateTime(e){const s=Math.round(e-this.startTime)*this.playbackSpeed;this.holdTime!==null?this.currentTime=this.holdTime:this.currentTime=s}tick(e,s=!1){const{generator:i,totalDuration:r,mixKeyframes:n,mirroredGenerator:a,resolvedDuration:o,calculatedDuration:c}=this;if(this.startTime===null)return i.next(0);const{delay:f=0,keyframes:d,repeat:h,repeatType:u,repeatDelay:y,type:g,onUpdate:p,finalKeyframe:m}=this.options;this.speed>0?this.startTime=Math.min(this.startTime,e):this.speed<0&&(this.startTime=Math.min(e-r/this.speed,this.startTime)),s?this.currentTime=e:this.updateTime(e);const v=this.currentTime-f*(this.playbackSpeed>=0?1:-1),T=this.playbackSpeed>=0?v<0:v>r;this.currentTime=Math.max(v,0),this.state==="finished"&&this.holdTime===null&&(this.currentTime=r);let V=this.currentTime,S=i;if(h){const w=Math.min(this.currentTime,r)/o;let A=Math.floor(w),b=w%1;!b&&w>=1&&(b=1),b===1&&A--,A=Math.min(A,h+1),!!(A%2)&&(u==="reverse"?(b=1-b,y&&(b-=y/o)):u==="mirror"&&(S=a)),V=dt(0,1,b)*o}let k;T?(this.delayState.value=d[0],k=this.delayState):k=S.next(V),n&&!T&&(k.value=n(k.value));let{done:L}=k;!T&&c!==null&&(L=this.playbackSpeed>=0?this.currentTime>=r:this.currentTime<=0);const H=this.holdTime===null&&(this.state==="finished"||this.state==="running"&&L);return H&&g!==is&&(k.value=Ge(d,this.options,m,this.speed)),p&&p(k.value),H&&this.finish(),k}then(e,s){return this.finished.then(e,s)}get duration(){return U(this.calculatedDuration)}get iterationDuration(){const{delay:e=0}=this.options||{};return this.duration+U(e)}get time(){return U(this.currentTime)}set time(e){e=K(e),this.currentTime=e,this.startTime===null||this.holdTime!==null||this.playbackSpeed===0?this.holdTime=e:this.driver&&(this.startTime=this.driver.now()-e/this.playbackSpeed),this.driver?this.driver.start(!1):(this.startTime=0,this.state="paused",this.holdTime=e,this.tick(e))}getGeneratorVelocity(){const e=this.currentTime;if(e<=0)return this.options.velocity||0;if(this.generator.velocity)return this.generator.velocity(e);const s=this.generator.next(e).value;return br(i=>this.generator.next(i).value,e,s)}get speed(){return this.playbackSpeed}set speed(e){const s=this.playbackSpeed!==e;s&&this.driver&&this.updateTime(N.now()),this.playbackSpeed=e,s&&this.driver&&(this.time=U(this.currentTime))}play(){var r,n;if(this.isStopped)return;const{driver:e=ra,startTime:s}=this.options;this.driver||(this.driver=e(a=>this.tick(a))),(n=(r=this.options).onPlay)==null||n.call(r);const i=this.driver.now();this.state==="finished"?(this.updateFinished(),this.startTime=i):this.holdTime!==null?this.startTime=i-this.holdTime:this.startTime||(this.startTime=s??i),this.state==="finished"&&this.speed<0&&(this.startTime+=this.calculatedDuration),this.holdTime=null,this.state="running",this.driver.start()}pause(){this.state="paused",this.updateTime(N.now()),this.holdTime=this.currentTime}complete(){this.state!=="running"&&this.play(),this.state="finished",this.holdTime=null}finish(){var e,s;this.notifyFinished(),this.teardown(),this.state="finished",(s=(e=this.options).onComplete)==null||s.call(e)}cancel(){var e,s;this.holdTime=null,this.startTime=0,this.tick(0),this.teardown(),(s=(e=this.options).onCancel)==null||s.call(e)}teardown(){this.state="idle",this.stopDriver(),this.startTime=this.holdTime=null}stopDriver(){this.driver&&(this.driver.stop(),this.driver=void 0)}sample(e){return this.startTime=0,this.tick(e,!0)}attachTimeline(e){var s;return this.options.allowFlatten&&(this.options.type="keyframes",this.options.ease="linear",this.initAnimation()),(s=this.driver)==null||s.stop(),e.observe(this)}}function xa(t){for(let e=1;e<t.length;e++)t[e]??(t[e]=t[e-1])}const mt=t=>t*180/Math.PI,rs=t=>{const e=mt(Math.atan2(t[1],t[0]));return ns(e)},Ma={x:4,y:5,translateX:4,translateY:5,scaleX:0,scaleY:3,scale:t=>(Math.abs(t[0])+Math.abs(t[3]))/2,rotate:rs,rotateZ:rs,skewX:t=>mt(Math.atan(t[1])),skewY:t=>mt(Math.atan(t[2])),skew:t=>(Math.abs(t[1])+Math.abs(t[2]))/2},ns=t=>(t=t%360,t<0&&(t+=360),t),xi=rs,Mi=t=>Math.sqrt(t[0]*t[0]+t[1]*t[1]),bi=t=>Math.sqrt(t[4]*t[4]+t[5]*t[5]),ba={x:12,y:13,z:14,translateX:12,translateY:13,translateZ:14,scaleX:Mi,scaleY:bi,scale:t=>(Mi(t)+bi(t))/2,rotateX:t=>ns(mt(Math.atan2(t[6],t[5]))),rotateY:t=>ns(mt(Math.atan2(-t[2],t[0]))),rotateZ:xi,rotate:xi,skewX:t=>mt(Math.atan(t[4])),skewY:t=>mt(Math.atan(t[1])),skew:t=>(Math.abs(t[1])+Math.abs(t[4]))/2};function as(t){return t.includes("scale")?1:0}function os(t,e){if(!t||t==="none")return as(e);const s=t.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);let i,r;if(s)i=ba,r=s;else{const o=t.match(/^matrix\(([-\d.e\s,]+)\)$/u);i=Ma,r=o}if(!r)return as(e);const n=i[e],a=r[1].split(",").map(wa);return typeof n=="function"?n(a):a[n]}const ka=(t,e)=>{const{transform:s="none"}=getComputedStyle(t);return os(s,e)};function wa(t){return parseFloat(t.trim())}const Ot=["transformPerspective","x","y","z","translateX","translateY","translateZ","scale","scaleX","scaleY","rotate","rotateX","rotateY","rotateZ","skew","skewX","skewY"],It=new Set([...Ot,"pathRotation"]),ki=t=>t===Rt||t===x,Sa=new Set(["x","y","z"]),Ta=Ot.filter(t=>!Sa.has(t));function Aa(t){const e=[];return Ta.forEach(s=>{const i=t.getValue(s);i!==void 0&&(e.push([s,i.get()]),i.set(s.startsWith("scale")?1:0))}),e}const ot={width:({x:t},{paddingLeft:e="0",paddingRight:s="0",boxSizing:i})=>{const r=t.max-t.min;return i==="border-box"?r:r-parseFloat(e)-parseFloat(s)},height:({y:t},{paddingTop:e="0",paddingBottom:s="0",boxSizing:i})=>{const r=t.max-t.min;return i==="border-box"?r:r-parseFloat(e)-parseFloat(s)},top:(t,{top:e})=>parseFloat(e),left:(t,{left:e})=>parseFloat(e),bottom:({y:t},{top:e})=>parseFloat(e)+(t.max-t.min),right:({x:t},{left:e})=>parseFloat(e)+(t.max-t.min),x:(t,{transform:e})=>os(e,"x"),y:(t,{transform:e})=>os(e,"y")};ot.translateX=ot.x;ot.translateY=ot.y;const yt=new Set;let ls=!1,cs=!1,ds=!1;function Tr(){if(cs){const t=Array.from(yt).filter(i=>i.needsMeasurement),e=new Set(t.map(i=>i.element)),s=new Map;e.forEach(i=>{const r=Aa(i);r.length&&(s.set(i,r),i.render())}),t.forEach(i=>i.measureInitialState()),e.forEach(i=>{i.render();const r=s.get(i);r&&r.forEach(([n,a])=>{var o;(o=i.getValue(n))==null||o.set(a)})}),t.forEach(i=>i.measureEndState()),t.forEach(i=>{i.suspendedScrollY!==void 0&&window.scrollTo(0,i.suspendedScrollY)})}cs=!1,ls=!1,yt.forEach(t=>t.complete(ds)),yt.clear()}function Ar(){yt.forEach(t=>{t.readKeyframes(),t.needsMeasurement&&(cs=!0)})}function Va(){ds=!0,Ar(),Tr(),ds=!1}class Bs{constructor(e,s,i,r,n,a=!1){this.state="pending",this.isAsync=!1,this.needsMeasurement=!1,this.unresolvedKeyframes=[...e],this.onComplete=s,this.name=i,this.motionValue=r,this.element=n,this.isAsync=a}scheduleResolve(){this.state="scheduled",this.isAsync?(yt.add(this),ls||(ls=!0,J.read(Ar),J.resolveKeyframes(Tr))):(this.readKeyframes(),this.complete())}readKeyframes(){const{unresolvedKeyframes:e,name:s,element:i,motionValue:r}=this;if(e[0]===null){const n=r==null?void 0:r.get(),a=e[e.length-1];if(n!==void 0)e[0]=n;else if(i&&s){const o=i.readValue(s,a);o!=null&&(e[0]=o)}e[0]===void 0&&(e[0]=a),r&&n===void 0&&r.set(e[0])}xa(e)}setFinalKeyframe(){}measureInitialState(){}renderEndStyles(){}measureEndState(){}complete(e=!1){this.state="complete",this.onComplete(this.unresolvedKeyframes,this.finalKeyframe,e),yt.delete(this)}cancel(){this.state==="scheduled"&&(yt.delete(this),this.state="pending")}resume(){this.state==="pending"&&this.scheduleResolve()}}const La=t=>t.startsWith("--");function Vr(t,e,s){La(e)?t.style.setProperty(e,s):t.style[e]=s}const Ca={};function Lr(t,e){const s=Xi(t);return()=>Ca[e]??s()}const Ha=Lr(()=>window.ScrollTimeline!==void 0,"scrollTimeline"),Cr=Lr(()=>{try{document.createElement("div").animate({opacity:0},{easing:"linear(0, 1)"})}catch{return!1}return!0},"linearEasing"),Kt=([t,e,s,i])=>`cubic-bezier(${t}, ${e}, ${s}, ${i})`,wi={linear:"linear",ease:"ease",easeIn:"ease-in",easeOut:"ease-out",easeInOut:"ease-in-out",circIn:Kt([0,.65,.55,1]),circOut:Kt([.55,0,1,.45]),backIn:Kt([.31,.01,.66,-.59]),backOut:Kt([.33,1.53,.69,.99])};function Hr(t,e){if(t)return typeof t=="function"?Cr()?xr(t,e):"ease-out":cr(t)?Kt(t):Array.isArray(t)?t.map(s=>Hr(s,e)||wi.easeOut):wi[t]}function Fa(t,e,s,{delay:i=0,duration:r=300,repeat:n=0,repeatType:a="loop",ease:o="easeOut",times:c}={},f=void 0){const d={[e]:s};c&&(d.offset=c);const h=Hr(o,r);Array.isArray(h)&&(d.easing=h);const u={delay:i,duration:r,easing:Array.isArray(h)?"linear":h,fill:"both",iterations:n+1,direction:a==="reverse"?"alternate":"normal"};return f&&(u.pseudoElement=f),t.animate(d,u)}function Rs(t){return typeof t=="function"&&"applyToOptions"in t}function Ea({type:t,...e}){return Rs(t)&&Cr()?t.applyToOptions(e):(e.duration??(e.duration=300),e.ease??(e.ease="easeOut"),e)}class Fr extends Ps{constructor(e){if(super(),this.finishedTime=null,this.isStopped=!1,this.manualStartTime=null,!e)return;const{element:s,name:i,keyframes:r,pseudoElement:n,allowFlatten:a=!1,finalKeyframe:o,onComplete:c}=e;this.isPseudoElement=!!n,this.allowFlatten=a,this.options=e,qe(typeof e.type!="string");const f=Ea(e);this.animation=Fa(s,i,r,f,n),f.autoplay===!1&&this.animation.pause(),this.animation.onfinish=()=>{if(this.finishedTime=this.time,!n){const d=Ge(r,this.options,o,this.speed);this.updateMotionValue&&this.updateMotionValue(d),Vr(s,i,d),this.animation.cancel()}c==null||c(),this.notifyFinished()}}play(){this.isStopped||(this.manualStartTime=null,this.animation.play(),this.state==="finished"&&this.updateFinished())}pause(){this.animation.pause()}complete(){var e,s;(s=(e=this.animation).finish)==null||s.call(e)}cancel(){try{this.animation.cancel()}catch{}}stop(){if(this.isStopped)return;this.isStopped=!0;const{state:e}=this;e==="idle"||e==="finished"||(this.updateMotionValue?this.updateMotionValue():this.commitStyles(),this.isPseudoElement||this.cancel())}commitStyles(){var s,i,r;const e=(s=this.options)==null?void 0:s.element;!this.isPseudoElement&&(e!=null&&e.isConnected)&&((r=(i=this.animation).commitStyles)==null||r.call(i))}get duration(){var s,i;const e=((i=(s=this.animation.effect)==null?void 0:s.getComputedTiming)==null?void 0:i.call(s).duration)||0;return U(Number(e))}get iterationDuration(){const{delay:e=0}=this.options||{};return this.duration+U(e)}get time(){return U(Number(this.animation.currentTime)||0)}set time(e){const s=this.finishedTime!==null;this.manualStartTime=null,this.finishedTime=null,this.animation.currentTime=K(e),s&&this.animation.pause()}get speed(){return this.animation.playbackRate}set speed(e){e<0&&(this.finishedTime=null),this.animation.playbackRate=e}get state(){return this.finishedTime!==null?"finished":this.animation.playState}get startTime(){return this.manualStartTime??Number(this.animation.startTime)}set startTime(e){this.manualStartTime=this.animation.startTime=e}attachTimeline({timeline:e,rangeStart:s,rangeEnd:i,observe:r}){var n;return this.allowFlatten&&((n=this.animation.effect)==null||n.updateTiming({easing:"linear"})),this.animation.onfinish=null,e&&Ha()?(this.animation.timeline=e,s&&(this.animation.rangeStart=s),i&&(this.animation.rangeEnd=i),Bt):r(this)}}const Er={anticipate:rr,backInOut:ir,circInOut:nr};function _a(t){return t in Er}function $a(t){typeof t.ease=="string"&&_a(t.ease)&&(t.ease=Er[t.ease])}const Xe=10;class Da extends Fr{constructor(e){$a(e),Sr(e),super(e),e.startTime!==void 0&&e.autoplay!==!1&&(this.startTime=e.startTime),this.options=e}updateMotionValue(e){const{motionValue:s,onUpdate:i,onComplete:r,element:n,...a}=this.options;if(!s)return;if(e!==void 0){s.set(e);return}const o=new Ce({...a,autoplay:!1}),c=Math.max(Xe,N.now()-this.startTime),f=dt(0,Xe,c-Xe),d=o.sample(c).value,{name:h}=this.options;n&&h&&Vr(n,h,d),s.setWithVelocity(o.sample(Math.max(0,c-f)).value,d,f),o.stop()}}const Si=(t,e)=>e==="zIndex"?!1:!!(typeof t=="number"||Array.isArray(t)||typeof t=="string"&&(z.test(t)||t==="0")&&!t.startsWith("url("));function Pa(t){const e=t[0];if(t.length===1)return!0;for(let s=0;s<t.length;s++)if(t[s]!==e)return!0}function Ba(t,e,s,i){const r=t[0];if(r===null)return!1;if(e==="display"||e==="visibility")return!0;const n=t[t.length-1],a=Si(r,e),o=Si(n,e);return!a||!o?!1:Pa(t)||(s==="spring"||Rs(s))&&i}function fs(t){t.duration=0,t.type="keyframes"}const _r=new Set(["opacity","clipPath","filter","transform","backgroundColor"]),Ra=/^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;function Za(t){for(let e=0;e<t.length;e++)if(typeof t[e]=="string"&&Ra.test(t[e]))return!0;return!1}const Oa=new Set(["color","backgroundColor","outlineColor","fill","stroke","borderColor","borderTopColor","borderRightColor","borderBottomColor","borderLeftColor"]),Ia=Xi(()=>Object.hasOwnProperty.call(Element.prototype,"animate"));function Na(t){var h;const{motionValue:e,name:s,repeatDelay:i,repeatType:r,damping:n,type:a,keyframes:o}=t,c=(h=e==null?void 0:e.owner)==null?void 0:h.current;if(!(c instanceof HTMLElement)&&!(c instanceof SVGElement))return!1;const{onUpdate:f,transformTemplate:d}=e.owner.getProps();return Ia()&&s&&(_r.has(s)||Oa.has(s)&&Za(o))&&(s!=="transform"||!d)&&!f&&!i&&r!=="mirror"&&n!==0&&a!=="inertia"}const qa=40;class Ga extends Ps{constructor({autoplay:e=!0,delay:s=0,type:i="keyframes",repeat:r=0,repeatDelay:n=0,repeatType:a="loop",keyframes:o,name:c,motionValue:f,element:d,...h}){var g;super(),this.stop=()=>{var p,m;this._animation&&(this._animation.stop(),(p=this.stopTimeline)==null||p.call(this)),(m=this.keyframeResolver)==null||m.cancel()},this.createdAt=N.now();const u={autoplay:e,delay:s,type:i,repeat:r,repeatDelay:n,repeatType:a,name:c,motionValue:f,element:d,...h},y=(d==null?void 0:d.KeyframeResolver)||Bs;this.keyframeResolver=new y(o,(p,m,v)=>this.onKeyframesResolved(p,m,u,!v),c,f,d),(g=this.keyframeResolver)==null||g.scheduleResolve()}onKeyframesResolved(e,s,i,r){var v,T;this.keyframeResolver=void 0;const{name:n,type:a,velocity:o,delay:c,isHandoff:f,onUpdate:d}=i;this.resolvedAt=N.now();let h=!0;Ba(e,n,a,o)||(h=!1,(ft.instantAnimations||!c)&&(d==null||d(Ge(e,i,s))),e[0]=e[e.length-1],fs(i),i.repeat=0);const y={startTime:r?this.resolvedAt?this.resolvedAt-this.createdAt>qa?this.resolvedAt:this.createdAt:this.createdAt:void 0,finalKeyframe:s,...i,keyframes:e},g=h&&!f&&Na(y),p=(T=(v=y.motionValue)==null?void 0:v.owner)==null?void 0:T.current;let m;if(g)try{m=new Da({...y,element:p})}catch{m=new Ce(y)}else m=new Ce(y);m.finished.then(()=>{this.notifyFinished()}).catch(Bt),this.pendingTimeline&&(this.stopTimeline=m.attachTimeline(this.pendingTimeline),this.pendingTimeline=void 0),this._animation=m}get finished(){return this._animation?this.animation.finished:this._finished}then(e,s){return this.finished.finally(e).then(()=>{})}get animation(){var e;return this._animation||((e=this.keyframeResolver)==null||e.resume(),Va()),this._animation}get duration(){return this.animation.duration}get iterationDuration(){return this.animation.iterationDuration}get time(){return this.animation.time}set time(e){this.animation.time=e}get speed(){return this.animation.speed}get state(){return this.animation.state}set speed(e){this.animation.speed=e}get startTime(){return this.animation.startTime}attachTimeline(e){return this._animation?this.stopTimeline=this.animation.attachTimeline(e):this.pendingTimeline=e,()=>this.stop()}play(){this.animation.play()}pause(){this.animation.pause()}complete(){this.animation.complete()}cancel(){var e;this._animation&&this.animation.cancel(),(e=this.keyframeResolver)==null||e.cancel()}}class Qa{constructor(e){this.stop=()=>this.runAll("stop"),this.animations=e.filter(Boolean)}get finished(){return Promise.all(this.animations.map(e=>e.finished))}getAll(e){return this.animations[0][e]}setAll(e,s){for(let i=0;i<this.animations.length;i++)this.animations[i][e]=s}attachTimeline(e){const s=this.animations.map(i=>i.attachTimeline(e));return()=>{s.forEach((i,r)=>{i&&i(),this.animations[r].stop()})}}get time(){return this.getAll("time")}set time(e){this.setAll("time",e)}get speed(){return this.getAll("speed")}set speed(e){this.setAll("speed",e)}get state(){return this.getAll("state")}get startTime(){return this.getAll("startTime")}get duration(){return Ti(this.animations,"duration")}get iterationDuration(){return Ti(this.animations,"iterationDuration")}runAll(e){this.animations.forEach(s=>s[e]())}play(){this.runAll("play")}pause(){this.runAll("pause")}cancel(){this.runAll("cancel")}complete(){this.runAll("complete")}}function Ti(t,e){let s=0;for(let i=0;i<t.length;i++){const r=t[i][e];r!==null&&r>s&&(s=r)}return s}class Ka extends Qa{then(e,s){return this.finished.finally(e).then(()=>{})}}const Ai=30,Wa=t=>!isNaN(parseFloat(t));class Ua{constructor(e,s={}){this.canTrackVelocity=null,this.events={},this.updateAndNotify=i=>{var n;const r=N.now();if(this.updatedAt!==r&&this.setPrevFrameValue(),this.prev=this.current,this.setCurrent(i),this.current!==this.prev&&((n=this.events.change)==null||n.notify(this.current),this.dependents))for(const a of this.dependents)a.dirty()},this.hasAnimated=!1,this.setCurrent(e),this.owner=s.owner}setCurrent(e){this.current=e,this.updatedAt=N.now(),this.canTrackVelocity===null&&e!==void 0&&(this.canTrackVelocity=Wa(this.current))}setPrevFrameValue(e=this.current){this.prevFrameValue=e,this.prevUpdatedAt=this.updatedAt}onChange(e){return this.on("change",e)}on(e,s){this.events[e]||(this.events[e]=new Yi);const i=this.events[e].add(s);return e==="change"?()=>{i(),J.read(()=>{this.events.change.getSize()||this.stop()})}:i}clearListeners(){for(const e in this.events)this.events[e].clear()}attach(e,s){this.passiveEffect=e,this.stopPassiveEffect=s}set(e){this.passiveEffect?this.passiveEffect(e,this.updateAndNotify):this.updateAndNotify(e)}setWithVelocity(e,s,i){this.set(s),this.prev=void 0,this.prevFrameValue=e,this.prevUpdatedAt=this.updatedAt-i}jump(e,s=!0){this.updateAndNotify(e),this.prev=e,this.prevUpdatedAt=this.prevFrameValue=void 0,s&&this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}dirty(){var e;(e=this.events.change)==null||e.notify(this.current)}addDependent(e){this.dependents||(this.dependents=new Set),this.dependents.add(e)}removeDependent(e){this.dependents&&this.dependents.delete(e)}get(){return this.current}getPrevious(){return this.prev}getVelocity(){const e=N.now();if(!this.canTrackVelocity||this.prevFrameValue===void 0||e-this.updatedAt>Ai)return 0;const s=Math.min(this.updatedAt-this.prevUpdatedAt,Ai);return Ji(parseFloat(this.current)-parseFloat(this.prevFrameValue),s)}start(e){return this.stop(),new Promise(s=>{this.hasAnimated=!0,this.animation=e(s),this.events.animationStart&&this.events.animationStart.notify()}).then(()=>{this.events.animationComplete&&this.events.animationComplete.notify(),this.clearAnimation()})}stop(){this.animation&&(this.animation.stop(),this.events.animationCancel&&this.events.animationCancel.notify()),this.clearAnimation()}isAnimating(){return!!this.animation}clearAnimation(){delete this.animation}destroy(){var e,s;(e=this.dependents)==null||e.clear(),(s=this.events.destroy)==null||s.notify(),this.clearListeners(),this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}}function $t(t,e){return new Ua(t,e)}function $r(t,e){if(t!=null&&t.inherit&&e){const{inherit:s,...i}=t;return{...e,...i}}return t}function Dr(t,e){const s=(t==null?void 0:t[e])??(t==null?void 0:t.default)??t;return s!==t?$r(s,t):s}const za={type:"spring",stiffness:500,damping:25,restSpeed:10},ja=t=>({type:"spring",stiffness:550,damping:t===0?2*Math.sqrt(550):30,restSpeed:10}),Xa={type:"keyframes",duration:.8},Ya={type:"keyframes",ease:[.25,.1,.35,1],duration:.3},Ja=(t,{keyframes:e})=>e.length>2?Xa:It.has(t)?t.startsWith("scale")?ja(e[1]):za:Ya,to=new Set(["when","delay","delayChildren","staggerChildren","staggerDirection","repeat","repeatType","repeatDelay","from","elapsed"]);function eo(t){for(const e in t)if(!to.has(e))return!0;return!1}const Pr=(t,e,s,i={},r,n)=>a=>{const o=Dr(i,t)||{},c=o.delay||i.delay||0;let{elapsed:f=0}=i;f=f-K(c);const d={keyframes:Array.isArray(s)?s:[null,s],ease:"easeOut",velocity:e.getVelocity(),...o,delay:-f,onUpdate:u=>{e.set(u),o.onUpdate&&o.onUpdate(u)},onComplete:()=>{a(),o.onComplete&&o.onComplete()},name:t,motionValue:e,element:n?void 0:r};eo(o)||Object.assign(d,Ja(t,d)),d.duration&&(d.duration=K(d.duration)),d.repeatDelay&&(d.repeatDelay=K(d.repeatDelay)),d.from!==void 0&&(d.keyframes[0]=d.from);let h=!1;if((d.type===!1||d.duration===0&&!d.repeatDelay)&&(fs(d),d.delay===0&&(h=!0)),(ft.instantAnimations||ft.skipAnimations||r!=null&&r.shouldSkipAnimations||o.skipAnimations)&&(h=!0,fs(d),d.delay=0),d.allowFlatten=!o.type&&!o.ease,h&&!n&&e.get()!==void 0){const u=Ge(d.keyframes,o);if(u!==void 0){J.update(()=>{d.onUpdate(u),d.onComplete()});return}}return o.isSync?new Ce(d):new Ga(d)},so=/^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;function io(t){const e=so.exec(t);if(!e)return[,];const[,s,i,r]=e;return[`--${s??i}`,r]}function Br(t,e,s=1){const[i,r]=io(t);if(!i)return;const n=window.getComputedStyle(e).getPropertyValue(i);if(n){const a=n.trim();return zi(a)?parseFloat(a):a}return Fs(r)?Br(r,e,s+1):r}function Vi(t){const e=[{},{}];return t==null||t.values.forEach((s,i)=>{e[0][i]=s.get(),e[1][i]=s.getVelocity()}),e}function Rr(t,e,s,i){if(typeof e=="function"){const[r,n]=Vi(i);e=e(s!==void 0?s:t.custom,r,n)}if(typeof e=="string"&&(e=t.variants&&t.variants[e]),typeof e=="function"){const[r,n]=Vi(i);e=e(s!==void 0?s:t.custom,r,n)}return e}function ro(t,e,s){const i=t.getProps();return Rr(i,e,i.custom,t)}const Zr=new Set(["width","height","top","left","right","bottom",...Ot]),no=t=>Array.isArray(t);function ao(t,e,s){t.hasValue(e)?t.getValue(e).set(s):t.addValue(e,$t(s))}function oo(t){return no(t)?t[t.length-1]||0:t}function lo(t,e){const s=ro(t,e);let{transitionEnd:i={},transition:r={},...n}=s||{};n={...n,...i};for(const a in n){const o=oo(n[a]);ao(t,a,o)}}const R=t=>!!(t&&t.getVelocity);function co(t){return!!(R(t)&&t.add)}function fo(t,e){const s=t.getValue("willChange");if(co(s))return s.add(e);if(!s&&ft.WillChange){const i=new ft.WillChange("auto");t.addValue("willChange",i),i.add(e)}}function Zs(t){return t.replace(/([A-Z])/g,e=>`-${e.toLowerCase()}`)}const ho="framerAppearId",uo="data-"+Zs(ho);function po(t){return t.props[uo]}function mo({protectedKeys:t,needsAnimating:e},s){const i=t.hasOwnProperty(s)&&e[s]!==!0;return e[s]=!1,i}function go(t,e,{delay:s=0,transitionOverride:i,type:r}={}){let{transition:n,transitionEnd:a,...o}=e;const c=t.getDefaultTransition();n=n?$r(n,c):c;const f=n==null?void 0:n.reduceMotion,d=n==null?void 0:n.skipAnimations;i&&(n=i);const h=[],u=r&&t.animationState&&t.animationState.getState()[r],y=n==null?void 0:n.path;y&&y.animateVisualElement(t,o,n,s,h);for(const g in o){const p=t.getValue(g,t.latestValues[g]??null),m=o[g];if(m===void 0||u&&mo(u,g))continue;const v={delay:s,...Dr(n||{},g)};d&&(v.skipAnimations=!0);const T=p.get();if(T!==void 0&&!p.isAnimating()&&!Array.isArray(m)&&m===T&&!v.velocity){J.update(()=>p.set(m));continue}let V=!1;if(window.MotionHandoffAnimation){const L=po(t);if(L){const H=window.MotionHandoffAnimation(L,g,J);H!==null&&(v.startTime=H,V=!0)}}fo(t,g);const S=f??t.shouldReduceMotion;p.start(Pr(g,p,m,S&&Zr.has(g)?{type:!1}:v,t,V));const k=p.animation;k&&h.push(k)}if(a){const g=()=>J.update(()=>{a&&lo(t,a)});h.length?Promise.all(h).then(g):g()}return h}const yo={test:t=>t==="auto",parse:t=>t},Or=t=>e=>e.test(t),Ir=[Rt,x,Ct,it,Zn,Rn,yo],Li=t=>Ir.find(Or(t));function vo(t){return typeof t=="number"?t===0:t!==null?t==="none"||t==="0"||ji(t):!0}const xo=new Set(["brightness","contrast","saturate","opacity"]);function Mo(t){const[e,s]=t.slice(0,-1).split("(");if(e==="drop-shadow")return t;const[i]=s.match(Es)||[];if(!i)return t;const r=s.replace(i,"");let n=xo.has(e)?1:0;return i!==s&&(n*=100),e+"("+n+r+")"}const bo=/\b([a-z-]*)\(.*?\)/gu,hs={...z,getAnimatableNone:t=>{const e=t.match(bo);return e?e.map(Mo).join(" "):t}},us={...z,getAnimatableNone:t=>{const e=z.parse(t);return z.createTransformer(t)(e.map(i=>typeof i=="number"?0:typeof i=="object"?{...i,alpha:1}:i))}},Ci={...Rt,transform:Math.round},ko={rotate:it,pathRotation:it,rotateX:it,rotateY:it,rotateZ:it,scale:me,scaleX:me,scaleY:me,scaleZ:me,skew:it,skewX:it,skewY:it,distance:x,translateX:x,translateY:x,translateZ:x,x,y:x,z:x,perspective:x,transformPerspective:x,opacity:ee,originX:pi,originY:pi,originZ:x},He={borderWidth:x,borderTopWidth:x,borderRightWidth:x,borderBottomWidth:x,borderLeftWidth:x,borderRadius:x,borderTopLeftRadius:x,borderTopRightRadius:x,borderBottomRightRadius:x,borderBottomLeftRadius:x,width:x,maxWidth:x,height:x,maxHeight:x,top:x,right:x,bottom:x,left:x,inset:x,insetBlock:x,insetBlockStart:x,insetBlockEnd:x,insetInline:x,insetInlineStart:x,insetInlineEnd:x,padding:x,paddingTop:x,paddingRight:x,paddingBottom:x,paddingLeft:x,paddingBlock:x,paddingBlockStart:x,paddingBlockEnd:x,paddingInline:x,paddingInlineStart:x,paddingInlineEnd:x,margin:x,marginTop:x,marginRight:x,marginBottom:x,marginLeft:x,marginBlock:x,marginBlockStart:x,marginBlockEnd:x,marginInline:x,marginInlineStart:x,marginInlineEnd:x,fontSize:x,backgroundPositionX:x,backgroundPositionY:x,...ko,zIndex:Ci,fillOpacity:ee,strokeOpacity:ee,numOctaves:Ci},wo={...He,color:_,backgroundColor:_,outlineColor:_,fill:_,stroke:_,borderColor:_,borderTopColor:_,borderRightColor:_,borderBottomColor:_,borderLeftColor:_,filter:hs,WebkitFilter:hs,mask:us,WebkitMask:us},Nr=t=>wo[t],So=new Set([hs,us]);function qr(t,e){let s=Nr(t);return So.has(s)||(s=z),s.getAnimatableNone?s.getAnimatableNone(e):void 0}const To=new Set(["auto","none","0"]);function Ao(t,e,s){let i=0,r;for(;i<t.length&&!r;){const n=t[i];typeof n=="string"&&!To.has(n)&&_t(n).values.length&&(r=t[i]),i++}if(r&&s)for(const n of e)t[n]=qr(s,r)}class Vo extends Bs{constructor(e,s,i,r,n){super(e,s,i,r,n,!0)}readKeyframes(){const{unresolvedKeyframes:e,element:s,name:i}=this;if(!s||!s.current)return;super.readKeyframes();for(let d=0;d<e.length;d++){let h=e[d];if(typeof h=="string"&&(h=h.trim(),Fs(h))){const u=Br(h,s.current);u!==void 0&&(e[d]=u),d===e.length-1&&(this.finalKeyframe=h)}}if(this.resolveNoneKeyframes(),!Zr.has(i)||e.length!==2)return;const[r,n]=e,a=Li(r),o=Li(n),c=ui(r),f=ui(n);if(c!==f&&ot[i]){this.needsMeasurement=!0;return}if(a!==o)if(ki(a)&&ki(o))for(let d=0;d<e.length;d++){const h=e[d];typeof h=="string"&&(e[d]=parseFloat(h))}else ot[i]&&(this.needsMeasurement=!0)}resolveNoneKeyframes(){const{unresolvedKeyframes:e,name:s}=this,i=[];for(let r=0;r<e.length;r++)(e[r]===null||vo(e[r]))&&i.push(r);i.length&&Ao(e,i,s)}measureInitialState(){const{element:e,unresolvedKeyframes:s,name:i}=this;if(!e||!e.current)return;i==="height"&&(this.suspendedScrollY=window.pageYOffset),this.measuredOrigin=ot[i](e.measureViewportBox(),window.getComputedStyle(e.current)),s[0]=this.measuredOrigin;const r=s[s.length-1];r!==void 0&&e.getValue(i,r).jump(r,!1)}measureEndState(){var o;const{element:e,name:s,unresolvedKeyframes:i}=this;if(!e||!e.current)return;const r=e.getValue(s);r&&r.jump(this.measuredOrigin,!1);const n=i.length-1,a=i[n];i[n]=ot[s](e.measureViewportBox(),window.getComputedStyle(e.current)),a!==null&&this.finalKeyframe===void 0&&(this.finalKeyframe=a),(o=this.removedTransforms)!=null&&o.length&&this.removedTransforms.forEach(([c,f])=>{e.getValue(c).set(f)}),this.resolveNoneKeyframes()}}const Lo=["borderTopLeftRadius","borderTopRightRadius","borderBottomRightRadius","borderBottomLeftRadius"];function Co(t,e,s){if(t==null)return[];if(t instanceof EventTarget)return[t];if(typeof t=="string"){let i=document;e&&(i=e.current);const r=(s==null?void 0:s[t])??i.querySelectorAll(t);return r?Array.from(r):[]}return Array.from(t).filter(i=>i!=null)}const ps=(t,e)=>e&&typeof t=="number"?e.transform(t):t,{schedule:Ho}=dr(queueMicrotask,!1);function Gr(t){return xn(t)&&"ownerSVGElement"in t}function Fo(t){return Gr(t)&&t.tagName==="svg"}const Eo=[...Ir,_,z],_o=t=>Eo.find(Or(t)),Hi=()=>({min:0,max:0}),Os=()=>({x:Hi(),y:Hi()}),ie=new WeakMap;function $o(t){return t!==null&&typeof t=="object"&&typeof t.start=="function"}function Do(t){return typeof t=="string"||Array.isArray(t)}const Po=["animate","whileInView","whileFocus","whileHover","whileTap","whileDrag","exit"],Bo=["initial",...Po];function Qr(t){return $o(t.animate)||Bo.some(e=>Do(t[e]))}function Ro(t){return!!(Qr(t)||t.variants)}function Zo(t,e,s){for(const i in e){const r=e[i],n=s[i];if(R(r))t.addValue(i,r);else if(R(n))t.addValue(i,$t(r,{owner:t}));else if(n!==r)if(t.hasValue(i)){const a=t.getValue(i);a.liveStyle===!0?a.jump(r):a.hasAnimated||a.set(r)}else{const a=t.getStaticValue(i);t.addValue(i,$t(a!==void 0?a:r,{owner:t}))}}for(const i in s)e[i]===void 0&&t.removeValue(i);return e}const ms={current:null},Kr={current:!1},Oo=typeof window<"u";function Io(){if(Kr.current=!0,!!Oo)if(window.matchMedia){const t=window.matchMedia("(prefers-reduced-motion)"),e=()=>ms.current=t.matches;t.addEventListener("change",e),e()}else ms.current=!1}const Fi=["AnimationStart","AnimationComplete","Update","BeforeLayoutMeasure","LayoutMeasure","LayoutAnimationStart","LayoutAnimationComplete"];let Ei={};class Wr{scrapeMotionValuesFromProps(e,s,i){return{}}constructor({parent:e,props:s,presenceContext:i,reducedMotionConfig:r,skipAnimations:n,blockInitialAnimation:a,visualState:o},c={}){this.current=null,this.children=new Set,this.isVariantNode=!1,this.isControllingVariants=!1,this.shouldReduceMotion=null,this.shouldSkipAnimations=!1,this.values=new Map,this.KeyframeResolver=Bs,this.features={},this.valueSubscriptions=new Map,this.prevMotionValues={},this.hasBeenMounted=!1,this.events={},this.propEventSubscriptions={},this.notifyUpdate=()=>this.notify("Update",this.latestValues),this.render=()=>{this.current&&(this.triggerBuild(),this.renderInstance(this.current,this.renderState,this.props.style,this.projection))},this.renderScheduledAt=0,this.scheduleRender=()=>{const y=N.now();this.renderScheduledAt<y&&(this.renderScheduledAt=y,J.render(this.render,!1,!0))};const{latestValues:f,renderState:d}=o;this.latestValues=f,this.baseTarget={...f},this.initialValues=s.initial?{...f}:{},this.renderState=d,this.parent=e,this.props=s,this.presenceContext=i,this.depth=e?e.depth+1:0,this.reducedMotionConfig=r,this.skipAnimationsConfig=n,this.options=c,this.blockInitialAnimation=!!a,this.isControllingVariants=Qr(s),this.isVariantNode=Ro(s),this.isVariantNode&&(this.variantChildren=new Set),this.manuallyAnimateOnMount=!!(e&&e.current);const{willChange:h,...u}=this.scrapeMotionValuesFromProps(s,{},this);for(const y in u){const g=u[y];f[y]!==void 0&&R(g)&&g.set(f[y])}}mount(e){var s,i;if(this.hasBeenMounted)for(const r in this.initialValues)(s=this.values.get(r))==null||s.jump(this.initialValues[r]),this.latestValues[r]=this.initialValues[r];this.current=e,ie.set(e,this),this.projection&&!this.projection.instance&&this.projection.mount(e),this.parent&&this.isVariantNode&&!this.isControllingVariants&&(this.removeFromVariantTree=this.parent.addVariantChild(this)),this.values.forEach((r,n)=>this.bindToMotionValue(n,r)),this.reducedMotionConfig==="never"?this.shouldReduceMotion=!1:this.reducedMotionConfig==="always"?this.shouldReduceMotion=!0:(Kr.current||Io(),this.shouldReduceMotion=ms.current),this.shouldSkipAnimations=this.skipAnimationsConfig??!1,(i=this.parent)==null||i.addChild(this),this.update(this.props,this.presenceContext),this.hasBeenMounted=!0}unmount(){var e;this.projection&&this.projection.unmount(),Je(this.notifyUpdate),Je(this.render),this.valueSubscriptions.forEach(s=>s()),this.valueSubscriptions.clear(),this.removeFromVariantTree&&this.removeFromVariantTree(),(e=this.parent)==null||e.removeChild(this);for(const s in this.events)this.events[s].clear();for(const s in this.features){const i=this.features[s];i&&(i.unmount(),i.isMounted=!1)}this.current=null}addChild(e){this.children.add(e),this.enteringChildren??(this.enteringChildren=new Set),this.enteringChildren.add(e)}removeChild(e){this.children.delete(e),this.enteringChildren&&this.enteringChildren.delete(e)}bindToMotionValue(e,s){if(this.valueSubscriptions.has(e)&&this.valueSubscriptions.get(e)(),s.accelerate&&_r.has(e)&&this.current instanceof HTMLElement){const{factory:a,keyframes:o,times:c,ease:f,duration:d}=s.accelerate,h=new Fr({element:this.current,name:e,keyframes:o,times:c,ease:f,duration:K(d)}),u=a(h);this.valueSubscriptions.set(e,()=>{u(),h.cancel()});return}const i=It.has(e);i&&this.onBindTransform&&this.onBindTransform();const r=s.on("change",a=>{this.latestValues[e]=a,this.props.onUpdate&&J.preRender(this.notifyUpdate),i&&this.projection&&(this.projection.isTransformDirty=!0),this.scheduleRender()});let n;typeof window<"u"&&window.MotionCheckAppearSync&&(n=window.MotionCheckAppearSync(this,e,s)),this.valueSubscriptions.set(e,()=>{r(),n&&n()})}sortNodePosition(e){return!this.current||!this.sortInstanceNodePosition||this.type!==e.type?0:this.sortInstanceNodePosition(this.current,e.current)}updateFeatures(){let e="animation";for(e in Ei){const s=Ei[e];if(!s)continue;const{isEnabled:i,Feature:r}=s;if(!this.features[e]&&r&&i(this.props)&&(this.features[e]=new r(this)),this.features[e]){const n=this.features[e];n.isMounted?n.update():(n.mount(),n.isMounted=!0)}}}triggerBuild(){this.build(this.renderState,this.latestValues,this.props)}measureViewportBox(){return this.current?this.measureInstanceViewportBox(this.current,this.props):Os()}getStaticValue(e){return this.latestValues[e]}setStaticValue(e,s){this.latestValues[e]=s}update(e,s){(e.transformTemplate||this.props.transformTemplate)&&this.scheduleRender(),this.prevProps=this.props,this.props=e,this.prevPresenceContext=this.presenceContext,this.presenceContext=s;for(let i=0;i<Fi.length;i++){const r=Fi[i];this.propEventSubscriptions[r]&&(this.propEventSubscriptions[r](),delete this.propEventSubscriptions[r]);const n="on"+r,a=e[n];a&&(this.propEventSubscriptions[r]=this.on(r,a))}this.prevMotionValues=Zo(this,this.scrapeMotionValuesFromProps(e,this.prevProps||{},this),this.prevMotionValues),this.handleChildMotionValue&&this.handleChildMotionValue()}getProps(){return this.props}getVariant(e){return this.props.variants?this.props.variants[e]:void 0}getDefaultTransition(){return this.props.transition}getTransformPagePoint(){return this.props.transformPagePoint}getClosestVariantNode(){return this.isVariantNode?this:this.parent?this.parent.getClosestVariantNode():void 0}addVariantChild(e){const s=this.getClosestVariantNode();if(s)return s.variantChildren&&s.variantChildren.add(e),()=>s.variantChildren.delete(e)}addValue(e,s){const i=this.values.get(e);s!==i&&(i&&this.removeValue(e),this.bindToMotionValue(e,s),this.values.set(e,s),this.latestValues[e]=s.get())}removeValue(e){this.values.delete(e);const s=this.valueSubscriptions.get(e);s&&(s(),this.valueSubscriptions.delete(e)),delete this.latestValues[e],this.removeValueFromRenderState(e,this.renderState)}hasValue(e){return this.values.has(e)}getValue(e,s){if(this.props.values&&this.props.values[e])return this.props.values[e];let i=this.values.get(e);return i===void 0&&s!==void 0&&(i=$t(s===null?void 0:s,{owner:this}),this.addValue(e,i)),i}readValue(e,s){let i=this.latestValues[e]!==void 0||!this.current?this.latestValues[e]:this.getBaseTargetFromProps(this.props,e)??this.readValueFromInstance(this.current,e,this.options);return i!=null&&(typeof i=="string"&&(zi(i)||ji(i))?i=parseFloat(i):!_o(i)&&z.test(s)&&(i=qr(e,s)),this.setBaseTarget(e,R(i)?i.get():i)),R(i)?i.get():i}setBaseTarget(e,s){this.baseTarget[e]=s}getBaseTarget(e){var n;const{initial:s}=this.props;let i;if(typeof s=="string"||typeof s=="object"){const a=Rr(this.props,s,(n=this.presenceContext)==null?void 0:n.custom);a&&(i=a[e])}if(s&&i!==void 0)return i;const r=this.getBaseTargetFromProps(this.props,e);return r!==void 0&&!R(r)?r:this.initialValues[e]!==void 0&&i===void 0?void 0:this.baseTarget[e]}on(e,s){return this.events[e]||(this.events[e]=new Yi),this.events[e].add(s)}notify(e,...s){this.events[e]&&this.events[e].notify(...s)}scheduleRenderMicrotask(){Ho.render(this.render)}}class Ur extends Wr{constructor(){super(...arguments),this.KeyframeResolver=Vo}sortInstanceNodePosition(e,s){return e.compareDocumentPosition(s)&2?1:-1}getBaseTargetFromProps(e,s){const i=e.style;return i?i[s]:void 0}removeValueFromRenderState(e,{vars:s,style:i}){delete s[e],delete i[e]}handleChildMotionValue(){this.childSubscription&&(this.childSubscription(),delete this.childSubscription);const{children:e}=this.props;R(e)&&(this.childSubscription=e.on("change",s=>{this.current&&(this.current.textContent=`${s}`)}))}}function No({top:t,left:e,right:s,bottom:i}){return{x:{min:e,max:s},y:{min:t,max:i}}}function qo(t,e){if(!e)return t;const s=e({x:t.left,y:t.top}),i=e({x:t.right,y:t.bottom});return{top:s.y,left:s.x,bottom:i.y,right:i.x}}function Go(t,e){return No(qo(t.getBoundingClientRect(),e))}const Qo={x:"translateX",y:"translateY",z:"translateZ",transformPerspective:"perspective"},Ko=Ot.length;function Wo(t,e,s){let i="",r=!0;for(let a=0;a<Ko;a++){const o=Ot[a],c=t[o];if(c===void 0)continue;let f=!0;if(typeof c=="number")f=c===(o.startsWith("scale")?1:0);else{const d=parseFloat(c);f=o.startsWith("scale")?d===1:d===0}if(!f||s){const d=ps(c,He[o]);if(!f){r=!1;const h=Qo[o]||o;i+=`${h}(${d}) `}s&&(e[o]=d)}}const n=t.pathRotation;return n&&(r=!1,i+=`rotate(${ps(n,He.pathRotation)}) `),i=i.trim(),s?i=s(e,r?"":i):r&&(i="none"),i}function zr(t,e,s){const{style:i,vars:r,transformOrigin:n}=t;let a=!1,o=!1;for(const c in e){const f=e[c];if(It.has(c)){a=!0;continue}else if(hr(c)){r[c]=f;continue}else{const d=ps(f,He[c]);c.startsWith("origin")?(o=!0,n[c]=d):i[c]=d}}if(e.transform||(a||s?i.transform=Wo(e,t.transform,s):i.transform&&(i.transform="none")),o){const{originX:c="50%",originY:f="50%",originZ:d=0}=n;i.transformOrigin=`${c} ${f} ${d}`}}function jr(t,{style:e,vars:s},i,r){const n=t.style;let a;for(a in e)n[a]=e[a];r==null||r.applyProjectionStyles(n,i);for(a in s)n.setProperty(a,s[a])}function _i(t,e){return e.max===e.min?0:t/(e.max-e.min)*100}const Gt={correct:(t,e)=>{if(!e.target)return t;if(typeof t=="string")if(x.test(t))t=parseFloat(t);else return t;const s=_i(t,e.target.x),i=_i(t,e.target.y);return`${s}% ${i}%`}},Uo={correct:(t,{treeScale:e,projectionDelta:s})=>{const i=t,r=z.parse(t);if(r.length>5)return i;const n=z.createTransformer(t),a=typeof r[0]!="number"?1:0,o=s.x.scale*e.x,c=s.y.scale*e.y;r[0+a]/=o,r[1+a]/=c;const f=Zt(o,c,.5);return typeof r[2+a]=="number"&&(r[2+a]/=f),typeof r[3+a]=="number"&&(r[3+a]/=f),n(r)}},zo={borderRadius:{...Gt,applyTo:[...Lo]},borderTopLeftRadius:Gt,borderTopRightRadius:Gt,borderBottomLeftRadius:Gt,borderBottomRightRadius:Gt,boxShadow:Uo};function jo(t,{layout:e,layoutId:s}){return It.has(t)||t.startsWith("origin")||(e||s!==void 0)&&(!!zo[t]||t==="opacity")}function Xr(t,e,s){var a;const i=t.style,r=e==null?void 0:e.style,n={};if(!i)return n;for(const o in i)(R(i[o])||r&&R(r[o])||jo(o,t)||((a=s==null?void 0:s.getValue(o))==null?void 0:a.liveStyle)!==void 0)&&(n[o]=i[o]);return n}function Xo(t){return window.getComputedStyle(t)}class Yo extends Ur{constructor(){super(...arguments),this.type="html",this.renderInstance=jr}mount(e){qe(!!e.style),super.mount(e)}readValueFromInstance(e,s){var i;if(It.has(s))return(i=this.projection)!=null&&i.isProjecting?as(s):ka(e,s);{const r=Xo(e),n=(hr(s)?r.getPropertyValue(s):r[s])||0;return typeof n=="string"?n.trim():n}}measureInstanceViewportBox(e,{transformPagePoint:s}){return Go(e,s)}build(e,s,i){zr(e,s,i.transformTemplate)}scrapeMotionValuesFromProps(e,s,i){return Xr(e,s,i)}}function Jo(t,e){return t in e}class tl extends Wr{constructor(){super(...arguments),this.type="object"}readValueFromInstance(e,s){if(Jo(s,e)){const i=e[s];if(typeof i=="string"||typeof i=="number")return i}}getBaseTargetFromProps(){}removeValueFromRenderState(e,s){delete s.output[e]}measureInstanceViewportBox(){return Os()}build(e,s){Object.assign(e.output,s)}renderInstance(e,{output:s}){Object.assign(e,s)}sortInstanceNodePosition(){return 0}}const el={offset:"stroke-dashoffset",array:"stroke-dasharray"},sl={offset:"strokeDashoffset",array:"strokeDasharray"};function il(t,e,s=1,i=0,r=!0){t.pathLength=1;const n=r?el:sl;t[n.offset]=`${-i}`,t[n.array]=`${e} ${s}`}const rl=["offsetDistance","offsetPath","offsetRotate","offsetAnchor"];function nl(t,{attrX:e,attrY:s,attrScale:i,pathLength:r,pathSpacing:n=1,pathOffset:a=0,...o},c,f,d){if(zr(t,o,f),c){t.style.viewBox&&(t.attrs.viewBox=t.style.viewBox);return}t.attrs=t.style,t.style={};const{attrs:h,style:u}=t;h.transform&&(u.transform=h.transform,delete h.transform),(u.transform||h.transformOrigin)&&(u.transformOrigin=h.transformOrigin??"50% 50%",delete h.transformOrigin),u.transform&&(u.transformBox=(d==null?void 0:d.transformBox)??"fill-box",delete h.transformBox);for(const y of rl)h[y]!==void 0&&(u[y]=h[y],delete h[y]);e!==void 0&&(h.x=e),s!==void 0&&(h.y=s),i!==void 0&&(h.scale=i),r!==void 0&&il(h,r,n,a,!1)}const Yr=new Set(["baseFrequency","diffuseConstant","kernelMatrix","kernelUnitLength","keySplines","keyTimes","limitingConeAngle","markerHeight","markerWidth","numOctaves","targetX","targetY","surfaceScale","specularConstant","specularExponent","stdDeviation","tableValues","viewBox","gradientTransform","pathLength","startOffset","textLength","lengthAdjust"]),al=t=>typeof t=="string"&&t.toLowerCase()==="svg";function ol(t,e,s,i){jr(t,e,void 0,i);for(const r in e.attrs)t.setAttribute(Yr.has(r)?r:Zs(r),e.attrs[r])}function ll(t,e,s){const i=Xr(t,e,s);for(const r in t)if(R(t[r])||R(e[r])){const n=Ot.indexOf(r)!==-1?"attr"+r.charAt(0).toUpperCase()+r.substring(1):r;i[n]=t[r]}return i}class cl extends Ur{constructor(){super(...arguments),this.type="svg",this.isSVGTag=!1,this.measureInstanceViewportBox=Os}getBaseTargetFromProps(e,s){return e[s]}readValueFromInstance(e,s){if(It.has(s)){const i=Nr(s);return i&&i.default||0}return s=Yr.has(s)?s:Zs(s),e.getAttribute(s)}scrapeMotionValuesFromProps(e,s,i){return ll(e,s,i)}build(e,s,i){nl(e,s,this.isSVGTag,i.transformTemplate,i.style)}renderInstance(e,s,i,r){ol(e,s,i,r)}mount(e){this.isSVGTag=al(e.tagName),super.mount(e)}}function dl(t,e,s){const i=R(t)?t:$t(t);return i.start(Pr("",i,e,s)),i.animation}function Is(t){return typeof t=="object"&&!Array.isArray(t)}function Jr(t,e,s,i){return t==null?[]:typeof t=="string"&&Is(e)?Co(t,s,i):t instanceof NodeList?Array.from(t):Array.isArray(t)?t.filter(r=>r!=null):[t]}function fl(t,e,s){return t*(e+1)+s*e}function $i(t,e,s,i){return typeof e=="number"?e:e.startsWith("-")||e.startsWith("+")?Math.max(0,t+parseFloat(e)):e==="<"?s:e.startsWith("<")?Math.max(0,s+parseFloat(e.slice(1))):i.get(e)??t}function hl(t,e,s){for(let i=0;i<t.length;i++){const r=t[i];r.at>e&&r.at<s&&(Ts(t,r),i--)}}function ul(t,e,s,i,r,n){hl(t,r,n);for(let a=0;a<e.length;a++)t.push({value:e[a],at:Zt(r,n,i[a]),easing:lr(s,a)})}function pl(t,e,s=0){const i=e+1+e*s;for(let r=0;r<t.length;r++)t[r]=t[r]/i}function ml(t,e){return t.at===e.at?t.value===null?1:e.value===null?-1:0:t.at-e.at}const gl="easeInOut",yl=20;function vl(t,{defaultTransition:e={},...s}={},i,r){const n=e.duration||.3,a=new Map,o=new Map,c={},f=new Map;let d=0,h=0,u=0;for(let y=0;y<t.length;y++){const g=t[y];if(typeof g=="string"){f.set(g,h);continue}else if(!Array.isArray(g)){f.set(g.name,$i(h,g.at,d,f));continue}let[p,m,v={}]=g;v.at!==void 0&&(h=$i(h,v.at,d,f));let T=0;const V=(S,k,L,H=0,w=0)=>{const A=xl(S),{delay:b=0,times:C=wr(A),type:B=e.type||"keyframes",repeat:j,repeatType:G,repeatDelay:tt=0,...et}=k;let{ease:st=e.ease||"easeOut",duration:W}=k;const ti=typeof b=="function"?b(H,w):b,ei=A.length,si=Rs(B)?B:r==null?void 0:r[B||"keyframes"];if(ei<=2&&si){let Mt=100;if(ei===2&&kl(A)){const Nt=A[1]-A[0];Mt=Math.abs(Nt)}const bt={...e,...et};W!==void 0&&(bt.duration=K(W));const ue=Mr(bt,Mt,si);st=ue.ease,W=ue.duration}W??(W=n);const ii=h+ti;C.length===1&&C[0]===0&&(C[1]=1);const ri=C.length-A.length;if(ri>0&&kr(C,ri),A.length===1&&A.unshift(null),j&&j<yl){const Mt=W>0?tt/W:0;W=fl(W,j,tt);const bt=[...A],ue=[...C];st=Array.isArray(st)?[...st]:[st];const Nt=[...st],ai=G==="reverse"||G==="mirror";let oi=bt,li=Nt;ai&&(oi=[...bt].reverse(),G==="reverse"&&(li=[...Nt].reverse().map(nt=>typeof nt=="function"?Ls(nt):nt)));for(let nt=0;nt<j;nt++){const ci=ai&&nt%2===0,di=ci?oi:bt,yn=ci?li:Nt,fi=(nt+1)*(1+Mt);Mt>0&&(A.push(A[A.length-1]),C.push(fi),st.push("linear")),A.push(...di);for(let qt=0;qt<di.length;qt++)C.push(ue[qt]+fi),st.push(qt===0?"linear":lr(yn,qt-1))}pl(C,j,Mt)}const ni=ii+W;ul(L,A,st,C,ii,ni),T=Math.max(ti+W,T),u=Math.max(ni,u)};if(R(p)){const S=Di(p,o);V(m,v,Pi("default",S))}else{const S=Jr(p,m,i,c),k=S.length;for(let L=0;L<k;L++){m=m,v=v;const H=S[L],w=Di(H,o);for(const A in m)V(m[A],Ml(v,A),Pi(A,w),L,k)}}d=h,h+=T}return o.forEach((y,g)=>{for(const p in y){const m=y[p];m.sort(ml);const v=[],T=[],V=[];for(let H=0;H<m.length;H++){const{at:w,value:A,easing:b}=m[H];v.push(A),T.push(Vs(0,u,w)),V.push(b||"easeOut")}T[0]!==0&&(T.unshift(0),v.unshift(v[0]),V.unshift(gl)),T[T.length-1]!==1&&(T.push(1),v.push(null)),a.has(g)||a.set(g,{keyframes:{},transition:{}});const S=a.get(g);S.keyframes[p]=v;const{type:k,...L}=e;S.transition[p]={...L,duration:u,ease:V,times:T,...s}}}),a}function Di(t,e){return!e.has(t)&&e.set(t,{}),e.get(t)}function Pi(t,e){return e[t]||(e[t]=[]),e[t]}function xl(t){return Array.isArray(t)?t:[t]}function Ml(t,e){return t&&t[e]?{...t,...t[e]}:{...t}}const bl=t=>typeof t=="number",kl=t=>t.every(bl);function wl(t){const e={presenceContext:null,props:{},visualState:{renderState:{transform:{},transformOrigin:{},style:{},vars:{},attrs:{}},latestValues:{}}},s=Gr(t)&&!Fo(t)?new cl(e):new Yo(e);s.mount(t),ie.set(t,s)}function Sl(t){const e={presenceContext:null,props:{},visualState:{renderState:{output:{}},latestValues:{}}},s=new tl(e);s.mount(t),ie.set(t,s)}function Tl(t,e){return R(t)||typeof t=="number"||typeof t=="string"&&!Is(e)}function tn(t,e,s,i){const r=[];if(Tl(t,e))r.push(dl(t,Is(e)&&e.default||e,s&&(s.default||s)));else{if(t==null)return r;const n=Jr(t,e,i),a=n.length;for(let o=0;o<a;o++){const c=n[o],f=c instanceof Element?wl:Sl;ie.has(c)||f(c);const d=ie.get(c),h={...s};"delay"in h&&typeof h.delay=="function"&&(h.delay=h.delay(o,a)),r.push(...go(d,{...e,transition:h},{}))}}return r}function Al(t,e,s){const i=[],r=t.map(a=>{if(Array.isArray(a)&&typeof a[0]=="function"){const o=a[0],c=$t(0);return c.on("change",o),a.length===1?[c,[0,1]]:a.length===2?[c,[0,1],a[1]]:[c,a[1],a[2]]}return a});return vl(r,e,s,{spring:se}).forEach(({keyframes:a,transition:o},c)=>{i.push(...tn(c,a,o))}),i}function Vl(t){return Array.isArray(t)&&t.some(Array.isArray)}function Ll(t={}){const{scope:e,reduceMotion:s,skipAnimations:i}=t;function r(n,a,o){let c=[],f;const d={};if(s!==void 0&&(d.reduceMotion=s),i!==void 0&&(d.skipAnimations=i),Vl(n)){const{onComplete:u,...y}=a||{};typeof u=="function"&&(f=u),c=Al(n,{...d,...y},e)}else{const{onComplete:u,...y}=o||{};typeof u=="function"&&(f=u),c=tn(n,a,{...d,...y},e)}const h=new Ka(c);return f&&h.finished.then(f),e&&(e.animations.push(h),h.finished.then(()=>{Ts(e.animations,h)})),h}return r}const O=Ll(),Cl=["island","lange","nixie","song","leica","deco","solari","opera","mcintosh","whale","mesa","tape","orbit","rainshop","airmail","windmill","changan","orchid","lunar","nightline","pinball"];function ht(t){const e=typeof t=="string"?t.trim().toLowerCase():"";return Cl.includes(e)?e:"island"}const Hl=(()=>{let t="";for(let e=0;e<60;e+=1){const s=(e*6-90)*Math.PI/180,i=e%5===0,r=i?92:97,n=(120+r*Math.cos(s)).toFixed(1),a=(120+r*Math.sin(s)).toFixed(1),o=(120+104*Math.cos(s)).toFixed(1),c=(120+104*Math.sin(s)).toFixed(1);t+=`<line x1="${n}" y1="${a}" x2="${o}" y2="${c}" stroke="${i?"#ffe7b2":"rgba(255,226,182,0.86)"}" stroke-width="${i?"2.5":"0.85"}" stroke-linecap="round"/>`}return t})(),Fl=(()=>{let t="";for(let e=0;e<=40;e+=1){const s=10+e*10,i=e%10===0,r=e%5===0&&!i;t+=`<line x1="${s}" y1="${14-(i?11:r?7:4)}" x2="${s}" y2="14" stroke="${i?"rgba(244,244,244,0.7)":"rgba(191,193,194,0.3)"}" stroke-width="${i?"1.2":"0.8"}"/>`}return t})(),El=(()=>{let t="";for(let e=42;e<=96;e+=3.8)t+=`<circle cx="122" cy="130" r="${e.toFixed(1)}" fill="none" stroke="rgba(255,235,205,0.075)" stroke-width="0.65"/>`;return t})(),_l=(()=>{let t="";for(let e=0;e<60;e+=1){const s=e*6*Math.PI/180,i=(122+104.2*Math.cos(s)).toFixed(1),r=(130+104.2*Math.sin(s)).toFixed(1);t+=`<circle cx="${i}" cy="${r}" r="${e%5===0?"1.25":"0.8"}" fill="${e%5===0?"#F4DB9C":"rgba(217,179,108,0.55)"}"/>`}return t})(),$l=(()=>{let t="";for(let s=0;s<=20;s+=1){const i=-46+s*4.6,r=(i-90)*Math.PI/180,n=i>=16,a=s%4===0||s===15||s===20,o=104,c=a?91:96,f=(110+c*Math.cos(r)).toFixed(1),d=(146+c*Math.sin(r)).toFixed(1),h=(110+o*Math.cos(r)).toFixed(1),u=(146+o*Math.sin(r)).toFixed(1);t+=`<line x1="${f}" y1="${d}" x2="${h}" y2="${u}" stroke="${n?"#FF4238":"#F2FAFF"}" stroke-width="${a?"1.6":"0.9"}" stroke-linecap="round"/>`}const e=[{deg:-44,txt:"-40",red:!1},{deg:-26,txt:"-20",red:!1},{deg:-8,txt:"-10",red:!1},{deg:6,txt:"-5",red:!1},{deg:20,txt:"0",red:!0},{deg:42,txt:"+3",red:!0}];for(const s of e){const i=(s.deg-90)*Math.PI/180,r=(110+79*Math.cos(i)).toFixed(1),n=(146+79*Math.sin(i)+3).toFixed(1);t+=`<text x="${r}" y="${n}" text-anchor="middle" font-size="9.5" font-weight="600" fill="${s.red?"#FF5248":"#EAF6FF"}" font-family="ui-monospace, Consolas, monospace">${s.txt}</text>`}return t})(),Dl=(()=>{let t="";for(let e=0;e<11;e+=1){const s=(-135+e*27-90)*Math.PI/180,i=(34+29*Math.cos(s)).toFixed(1),r=(34+29*Math.sin(s)).toFixed(1);t+=`<circle cx="${i}" cy="${r}" r="1.15" fill="rgba(210,224,236,0.52)"/>`}return t})();function St(t=""){return`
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
    </div>`}function Tt(t=""){return`
    <section class="dock-stage is-empty ${t}" data-dock-stage aria-label="通知常驻状态">
      <div class="dock-strip" data-dock-strip></div>
    </section>`}function At(){return'<div class="pomo-hud" data-pomo-hud aria-hidden="true"><div class="pomo-bar"><div class="pomo-bar-fill" data-pomo-fill></div></div><div class="pomo-pill" data-pomo-pill><span class="pomo-dot" aria-hidden="true"></span><span class="pomo-text" data-pomo-text></span></div></div>'}function Pl(){return`<div class="eclipse-track" aria-hidden="true">
    <div class="eclipse-orbit"><i></i><i></i></div>
  </div>`}function Bl(){return`<svg viewBox="0 0 800 58" class="tube-scope" aria-hidden="true">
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
  </svg>`}function Rl(){return`<svg viewBox="0 0 800 40" preserveAspectRatio="none" class="sf-express" aria-hidden="true">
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
  </svg>`}function X(t,e,s=!1){return`
    <div class="in18-wrap ${s?"is-sec-tube":""}">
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
    </div>`}function Bi(t,e){return`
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
          ${$l}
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
    </div>`}function Ri(t,e,s){return`
    <div class="mc-knob-unit">
      <svg viewBox="0 0 68 68" class="mc-knob-svg">
        <defs>
          <linearGradient id="mckn_${s}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#D4DCE6" />
            <stop offset="48%" stop-color="#6B7785" />
            <stop offset="100%" stop-color="#222830" />
          </linearGradient>
        </defs>
        ${Dl}
        <circle cx="34" cy="34" r="22" fill="#0B0E12" stroke="url(#mckn_${s})" stroke-width="3.2" />
        <circle cx="34" cy="34" r="16.5" fill="#14181F" stroke="rgba(255,255,255,0.12)" stroke-width="0.9" />
        <circle cx="34" cy="34" r="10.5" fill="url(#mckn_${s})" opacity="0.9" />
        <g transform="rotate(${e} 34 34)">
          <line x1="34" y1="15" x2="34" y2="23" stroke="#18D86B" stroke-width="2.2" stroke-linecap="round" />
        </g>
      </svg>
      <span class="mc-knob-label">${t}</span>
    </div>`}function kt(t,e=""){return`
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
    </div>`}function Zl(){return`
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
      <g class="opera-strobe-ring">${_l}</g>
      <!-- 12 寸立体沟槽黑胶唱片 -->
      <g class="opera-vinyl-spin">
        <circle cx="122" cy="130" r="100" fill="#08080A" stroke="rgba(255,235,205,0.16)" stroke-width="0.9" />
        ${El}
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
    </svg>`}function Ol(){return`<svg viewBox="0 0 800 360" aria-hidden="true">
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
    ${Hl}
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
  </svg>`}function Il(){return`<div class="river-inscription" aria-hidden="true">山水有清音</div>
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
    </svg>`}function Nl(){return`<div class="asphalt" aria-hidden="true"></div>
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
  <div class="film-time" data-track-time></div>`}function ql(){return`<svg viewBox="0 0 800 360" aria-hidden="true">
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
  </svg>`}function Gl(){return`<div class="humpback" aria-hidden="true"><i></i></div>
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
  </svg>`}function Ql(){return`<svg viewBox="0 0 800 360" aria-hidden="true">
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
  </svg>`}function Kl(){return`<svg class="streamliner" viewBox="0 0 244 28" aria-hidden="true">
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
  </svg>`}function Wl(){return`<svg class="cassette" viewBox="0 0 800 360" aria-hidden="true">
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
  </svg>`}function Ul(){return`<svg viewBox="0 0 800 360" aria-hidden="true">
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
  </svg>`}function zl(){return`<div class="zeppelin" aria-hidden="true"><i class="brass-glint"></i></div>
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
  </svg>`}function jl(){return`<svg class="mail-plane" viewBox="0 0 56 28" aria-hidden="true">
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
  </svg>`}function Xl(){return`<svg viewBox="0 0 800 360" aria-hidden="true">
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
  </svg>`}function Yl(){const t=`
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
  </svg>`}function Jl(){return`<div class="morpho" aria-hidden="true"></div><div class="morpho distant" aria-hidden="true"></div>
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
    </svg>`}function tc(){return`<svg viewBox="0 0 800 360" aria-hidden="true">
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
  </svg>`}function ec(){return`<div class="skyway" aria-hidden="true"></div><div class="hover-cab" aria-hidden="true"><i></i><i></i></div>
    <div class="city-streaks" aria-hidden="true"></div>`}function sc(){return`<div class="arcade-paddles" aria-hidden="true"><i></i><i></i></div>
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
  </svg>`}function ic(t){return t==="lange"?Ol():t==="song"?Il():t==="leica"?Nl():t==="deco"?ql():t==="whale"?Gl():t==="mesa"?Ql():t==="tape"?Wl():t==="rainshop"?Ul():t==="airmail"?zl():t==="windmill"?Xl():t==="changan"?Yl():t==="orchid"?Jl():t==="lunar"?tc():t==="nightline"?ec():t==="pinball"?sc():`<div class="starlight" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="saturn-orbit" aria-hidden="true">
      <div class="moon-path"><i></i></div><div class="moon-path ice"><i></i></div>
    </div>
    <div class="meteor" aria-hidden="true"></div>`}function Zi(t,e="scene"){return`<main class="screen theme-${t} voyage no-dock" data-theme="${t}" data-music="false">
    <div class="${e}">
      ${ic(t)}
      <time class="voyage-clock" aria-label="当前时间">
        <span data-clock-hh></span><i>:</i><span data-clock-mm></span>
        <small><span data-clock-s0></span><span data-clock-s1></span></small>
      </time>
      <div class="g-rail" data-track-progress>
        ${t==="leica"?`<svg class="meter-scale" viewBox="0 0 420 26" aria-hidden="true">${Fl}</svg>`:""}
        <div class="g-rail-fill" data-progress-fill></div>
        <div class="g-cursor-carrier" data-progress-carrier>
          ${t==="mesa"?Kl():t==="airmail"?jl():""}
        </div>
      </div>
      <section class="voyage-music" data-lyric-stage>${St()}</section>
      ${Tt()}
      <aside class="theme-alert" data-alert-box aria-hidden="true">
        <img class="t-alert-icon" data-alert-icon alt=""/>
        <div class="t-alert-title" data-alert-title></div>
        <div class="t-alert-sub" data-alert-subtitle>新提醒 · 等待查看</div>
        <span class="t-alert-time" data-alert-time></span>
      </aside>
      ${At()}
    </div>
  </main>`}function rc(t){const e=ht(t);if(["lange","song","leica","deco","whale","mesa","tape","orbit","rainshop","airmail"].includes(e))return Zi(e);if(["windmill","changan","orchid","lunar","nightline","pinball"].includes(e))return Zi(e,"scene tableau");if(e==="island")return`
      <main class="screen theme-island no-lyrics no-dock" data-theme="island" data-music="false">
        <div class="ambient-stage" aria-hidden="true"></div>
        <section class="island-stage" aria-label="状态灵动岛">
          ${Pl()}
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
          ${St()}
        </section>

        ${Tt()}

        <div class="track-progress" data-track-progress aria-hidden="true">
          <div class="track-progress-fill" data-progress-fill></div>
        </div>
        ${At()}
      </main>`;if(e==="nixie"){const s=Array.from({length:30},(i,r)=>`<span class="vfd-seg ${r>=25?"is-hot":""}" data-vfd-seg="${r}"></span>`).join("");return`
      <main class="screen theme-nixie no-dock" data-theme="nixie" data-music="false">
        <div class="nixie-floor" aria-hidden="true"></div>
        ${Bl()}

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
            ${X("data-clock-d0","ns0")}
            ${X("data-clock-d1","ns1")}
            <div class="nixie-dots is-big"><span></span><span></span></div>
            ${X("data-clock-d2","ns2")}
            ${X("data-clock-d3","ns3")}
            <div class="nixie-gap"></div>
            ${X("data-clock-s0","ns4",!0)}
            ${X("data-clock-s1","ns5",!0)}
          </div>

          <!-- 音乐沉浸：4 支紧凑灯管左泊 + 复古 VFD 玻璃显像窗 -->
          <div class="mode-music nixie-music-row">
            <div class="nixie-compact-rack">
              ${X("data-clock-d0","nm0")}
              ${X("data-clock-d1","nm1")}
              <div class="nixie-dots"><span></span><span></span></div>
              ${X("data-clock-d2","nm2")}
              ${X("data-clock-d3","nm3")}
            </div>
            <div class="vfd-window">
              <div class="vfd-head">
                <span data-vfd-label>VFD · LINE MONITOR</span>
                <span class="vfd-time" data-track-time>00:00</span>
              </div>
              ${St("is-left-stage")}
              <div class="vfd-seg-row" data-vfd-row>${s}</div>
            </div>
          </div>
        </div>

        ${Tt("dock-right")}
        ${At()}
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
          ${Rl()}
          <div class="sf-rack">
            ${kt("d0")}
            ${kt("d1")}
            <div class="sf-colon" aria-hidden="true"><span></span><span></span></div>
            ${kt("d2")}
            ${kt("d3")}
            <div class="sf-sec-divider" aria-hidden="true"></div>
            ${kt("s0","is-sec")}
            ${kt("s1","is-sec")}
          </div>

          <div class="sf-lyric-plate">
            <div class="sf-plate-head">
              <span data-sf-plate-label>TRACK · LYRIC FLAP</span>
              <span class="sf-plate-tag">CIFRA 3</span>
            </div>
            ${St()}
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
            ${Tt()}
          </div>
          <span class="sf-rivet" aria-hidden="true"></span>
        </footer>
        ${At()}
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
          <div class="opera-turntable">${Zl()}</div>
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
                ${St("is-left-stage")}
                <div class="g-rail opera-rail" data-track-progress>
                  <div class="g-rail-fill opera-rail-fill" data-progress-fill></div>
                  <div class="g-cursor-carrier" data-progress-carrier>
                    <span class="opera-dot"></span>
                  </div>
                </div>
              </div>
            </div>

            ${Tt("dock-right")}
          </div>
        </div>
        ${At()}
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
          ${Bi("l","mcl")}
          <div class="mc-center-display">
            <div class="mc-green-clock">
              <span data-clock-hh>00</span><span class="colon-pulse mc-colon">:</span><span data-clock-mm>00</span>
              <span class="mc-sec" data-clock-ss>:00</span>
            </div>
            <div class="mc-center-meta" data-track-time>OUTPUT · STANDBY</div>
          </div>
          ${Bi("r","mcr")}
        </div>

        <div class="mc-lyric-bay">
          ${St()}
          <div class="g-rail mc-rail" data-track-progress>
            <div class="g-rail-fill mc-rail-fill" data-progress-fill></div>
            <div class="g-cursor-carrier" data-progress-carrier>
              <span class="mc-rail-dot"></span>
            </div>
          </div>
        </div>

        <div class="mc-bottom-deck">
          ${Ri("INPUT",-42,"mkl")}
          <div class="mc-dock-center">
            <div class="mc-spectrum" aria-hidden="true">
              ${Array.from({length:32},(s,i)=>`<i style="animation-delay:-${i*31%67/23}s"></i>`).join("")}
            </div>
            ${Tt()}
          </div>
          ${Ri("GAIN",34,"mkr")}
        </div>
      </div>

      <div class="mc-bezel-bottom" aria-hidden="true">
        <span class="mc-screw"></span>
        <span class="mc-spec">AUTOFORMER · 200W + 200W · 2Ω 4Ω 8Ω</span>
        <span class="mc-screw"></span>
      </div>
      ${At()}
    </main>`}function re(t){const e=t.querySelector('[data-lange-hand="h"]'),s=t.querySelector('[data-lange-hand="m"]'),i=t.querySelector('[data-lange-hand="s"]');if(!e||!s||!i)return;const r=new Date,n=r.getSeconds()+r.getMilliseconds()/1e3,a=r.getMinutes()*60+n,o=r.getHours()%12*3600+a;if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){for(const[c,f]of[[i,Math.floor(n)*6],[s,a/10],[e,o/120]])c.style.animation="none",c.style.transform="rotate("+f+"deg)";return}for(const c of[i,s,e])c.style.transform="";i.style.animation=`langeSweep 60s linear -${n.toFixed(3)}s infinite`,s.style.animation=`langeSweep 3600s linear -${a.toFixed(2)}s infinite`,e.style.animation=`langeSweep 43200s linear -${o.toFixed(2)}s infinite`}function nc(t,e,s=!1){for(const[i,r]of Object.entries(e)){const n=t.querySelector(`.sf-card[data-sf-slot="${i}"]`);if(!n)continue;const a=n.querySelector("[data-sf-top]"),o=n.querySelector("[data-sf-bot]"),c=n.querySelector("[data-sf-ftop]"),f=n.querySelector("[data-sf-fbot]"),d=f==null?void 0:f.parentElement;if(!a||!o||!c||!f||!d)continue;const h=n.dataset.val;if(s||h===void 0){n._sfCleanup&&n._sfCleanup(),n.classList.remove("is-flipping"),n.dataset.val=r,a.textContent=r,o.textContent=r,c.textContent=r,f.textContent=r;continue}if(h===r)continue;n._sfCleanup&&n._sfCleanup();const u=(n._sfSeq||0)+1;n._sfSeq=u,n.classList.remove("is-flipping"),n.dataset.val=r,a.textContent=r,o.textContent=h,c.textContent=h,f.textContent=r,n.offsetWidth,n.classList.add("is-flipping");const y=()=>{n._sfSeq===u&&(n._sfCleanup&&n._sfCleanup(),o.textContent=r,c.textContent=r,n.classList.remove("is-flipping"))},g=m=>{m.target===d&&y()};d.addEventListener("animationend",g);const p=window.setTimeout(y,640);n._sfCleanup=()=>{d.removeEventListener("animationend",g),window.clearTimeout(p),n._sfCleanup=null}}}const ac={type:"spring",stiffness:360,damping:28,mass:.9},oc={type:"spring",stiffness:320,damping:32,mass:.95},Oi={type:"spring",stiffness:420,damping:30,mass:.8},en=3200,sn=4800,Dt="__pomodoro__",lc=45e3,cc="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='18' r='10' fill='%23f2a649'/%3E%3Cpath d='M16 8c0-3 2-4 4-4-1 2-1 3 0 4-2 0-3 0-4 2-1-2-2-2-4-2 1-1 1-2 0-4 2 0 4 1 4 4' fill='%235fd19a'/%3E%3Cpath d='M16 13v5l4 2' fill='none' stroke='%2318120c' stroke-width='2.2' stroke-linecap='round'/%3E%3C/svg%3E",dc={width:17.5,height:5.5,radius:2.75},fc={width:35,height:7.25,radius:3.625},Ii=[{id:"wechat",name:"微信",icon_url:"/icons/wechat.svg",color:"#07C160",unread:!1},{id:"qq",name:"QQ",icon_url:"/icons/qq.svg",color:"#12B7F5",unread:!1},{id:"antigravity",name:"Antigravity",icon_url:"/icons/antigravity.svg",color:"#3186FF",unread:!1},{id:"gemini",name:"Gemini",icon_url:"/icons/gemini.svg",color:"#4285F4",unread:!1},{id:"claude",name:"Claude",icon_url:"/icons/claude.svg",color:"#D97757",unread:!1},{id:"openai",name:"OpenAI",icon_url:"/icons/openai.svg",color:"#E5E5EA",unread:!1}],Fe=window.matchMedia("(prefers-reduced-motion: reduce)"),M=document.getElementById("theme-stage");let l={};const Q=new Map,I=new Map,Ht=new Map,Ft=new Map,Ye=new Map,hc=1500;let E="island",lt=null,gs=null,Pt=null,P=!0,Lt=!1,Ee=!1,ne=!1,Y=null,q=null,_e=null,Ns=0,$e=[],Ni="",qi="",Gi="",rn="00:00",$=nn(),De=0,rt=0,vt=0,Wt=null,Xt=null,Pe=0,ye=null,xt="",ae=!1,ve="",ys=0,vs=0,xs=0,Be=0,xe=-1,Me="",be=-1,gt=!1,Yt=0,Z=0,Ms=0,Jt=null,ke=null,te=null,we=null,D=null,Et=1500,ct=null,Se=null;function qs(){const t=parseFloat(getComputedStyle(document.documentElement).fontSize);return Number.isFinite(t)&&t>0?t:16}function Re(t,e){if(typeof t!="string")return`rgba(245, 245, 247, ${e})`;const s=t.trim().replace("#",""),i=s.length===3?s.split("").map(o=>o+o).join(""):s;if(!/^[0-9a-fA-F]{6}$/.test(i))return`rgba(245, 245, 247, ${e})`;const r=parseInt(i.slice(0,2),16),n=parseInt(i.slice(2,4),16),a=parseInt(i.slice(4,6),16);return`rgba(${r}, ${n}, ${a}, ${e})`}function at(t){const e=Math.max(0,Math.floor(t/1e3)),s=String(Math.floor(e/60)).padStart(2,"0"),i=String(e%60).padStart(2,"0");return`${s}:${i}`}function uc(){if(!gt||Z<=0)return Yt;const t=Ms>0?Math.max(0,performance.now()-Ms):0;return Math.min(Z,Yt+t)}const pc=["idle","running","paused","waiting"],Qi=["focus","short_break","long_break"];function Qt(t,e){return typeof t=="number"&&Number.isFinite(t)?t:e}function nn(){return{active:!1,status:"idle",phase:"focus",next_phase:"short_break",cycle:1,total_cycles:4,remaining_ms:0,total_ms:15e5,label:"",alert_seq:0}}function an(t){if(!t||typeof t!="object")return nn();const e=pc.includes(t.status)?t.status:"idle",s=!!t.active&&e!=="idle",i=Qi.includes(t.phase)?t.phase:"focus",r=Qi.includes(t.next_phase)?t.next_phase:i==="focus"?"short_break":"focus",n=Math.max(1,Math.round(Qt(t.total_cycles,4))),a=Math.max(1e3,Qt(t.total_ms,15e5));return{active:s,status:s?e:"idle",phase:i,next_phase:r,cycle:Math.min(n,Math.max(1,Math.round(Qt(t.cycle,1)))),total_cycles:n,remaining_ms:!s||e==="waiting"?0:Math.min(a,Math.max(0,Qt(t.remaining_ms,0))),total_ms:a,label:typeof t.label=="string"?t.label.trim():"",alert_seq:Math.max(0,Math.floor(Qt(t.alert_seq,0)))}}function Gs(){const{active:t,status:e,remaining_ms:s}=$;return!t||e==="idle"||e==="waiting"?0:e==="paused"?Math.max(0,s):Math.max(0,s-(De>0?Math.max(0,performance.now()-De):0))}function Qs(){return $.active&&$.phase==="focus"&&$.status!=="waiting"}function mc(t){if(!t.active)return"";const e=`${t.cycle}/${t.total_cycles}`,s=t.phase==="focus"?`专注 ${e}`:t.phase==="short_break"?`短休息 · ${e}`:"长休息";return t.status==="waiting"?t.phase==="focus"?"专注完成 · 等待休息":"休息结束 · 等待专注":t.status==="paused"?`已暂停 · ${s}`:t.phase==="focus"&&t.label?`${s} · ${t.label}`:s}function on(t){const e=t.phase==="focus";return{id:Dt,name:e?"专注完成":"休息结束",subtitle:`${e?t.next_phase==="long_break"?"进入长休息":"休息一下":"准备开始下一轮专注"} · 等待PC端确认`,icon_url:cc,color:e?"#F2B45A":"#68D8B5"}}function Ks(){Wt==null||Wt.cancel(),Wt=null}function ln(){if(Ks(),!l.pomoFill)return;if(!$.active||!P){l.pomoFill.style.transform="scaleX(0)";return}const t=Math.max(1e3,$.total_ms||1e3),e=Gs(),s=$.status==="waiting"?1:Math.max(0,Math.min(1,(t-e)/t)),i=`scaleX(${s.toFixed(4)})`;l.pomoFill.style.transform=$.status==="waiting"||s>=.998?"scaleX(1)":i,$.status==="running"&&!Fe.matches&&e>80&&s<.998&&(Wt=l.pomoFill.animate([{transform:i},{transform:"scaleX(1)"}],{duration:e,easing:"linear",fill:"forwards"}))}function Ws(){var r;if(!l.screen)return;const{active:t,phase:e,status:s}=$,i=l.screen.dataset;if(i.pomodoro=t?"true":"false",i.pomoPhase=e,i.pomoStatus=s,t||(i.pomoHours="false"),(r=l.pomoHud)==null||r.setAttribute("aria-hidden",t?"false":"true"),l.pomoText){const n=mc($);l.pomoText.textContent!==n&&(l.pomoText.textContent=n)}ln()}function gc(){!P||$.status!=="waiting"||vt<=rt||(rt=Math.max(rt,vt,$.alert_seq),vt=0,Qe(on($),sn))}function cn(t,e){e&&t.alert_seq<rt&&(rt=t.status==="waiting"?Math.max(0,t.alert_seq-1):t.alert_seq,vt=0),t.status!=="waiting"&&(rt=Math.max(rt,t.alert_seq),vt=0)}function yc(t=!1){P&&(window.clearTimeout(Pt),Pt=null,le(t))}function bs(t,e={}){const s=an(t);$=s,De=performance.now(),e.preview||(cn(s,!!e.fromInit),s.status!=="waiting"?q===Dt&&ut():s.alert_seq>rt&&(P?(rt=s.alert_seq,vt=0,Qe(on(s),sn)):vt=s.alert_seq)),Qs()&&q&&q!==Dt&&ut(),Ws(),P?yc(!0):js(!0)}function vc(){var s;const t=M.querySelector(".screen"),e=M.querySelector("[data-alert-subtitle]");l={screen:t,islandPill:M.querySelector("#island-pill"),islandGlow:M.querySelector("#island-glow"),islandIdle:M.querySelector("#island-idle"),islandAlert:M.querySelector("#island-alert"),alertBox:M.querySelector("[data-alert-box]"),alertIcon:M.querySelector("[data-alert-icon]"),alertTitle:M.querySelector("[data-alert-title]"),alertSubtitle:e,defaultAlertSubtitle:((s=e==null?void 0:e.textContent)==null?void 0:s.trim())||"新提醒 · 等待查看",alertTime:M.querySelector("[data-alert-time]"),pomoHud:M.querySelector("[data-pomo-hud]"),pomoFill:M.querySelector("[data-pomo-fill]"),pomoText:M.querySelector("[data-pomo-text]"),lyricStage:M.querySelector("[data-lyric-stage]"),lyricWrap:M.querySelector("[data-lyric-wrap]"),lyricLine:M.querySelector("[data-lyric-line]"),lyricBase:M.querySelector("[data-lyric-base]"),lyricFill:M.querySelector("[data-lyric-fill]"),instrumentalTitle:M.querySelector("[data-instrumental-title]"),instrumentalArtist:M.querySelector("[data-instrumental-artist]"),sfPlateLabel:M.querySelector("[data-sf-plate-label]"),vfdLabel:M.querySelector("[data-vfd-label]"),dockStage:M.querySelector("[data-dock-stage]"),dockStrip:M.querySelector("[data-dock-strip]"),trackProgress:M.querySelector("[data-track-progress]"),progressFill:M.querySelector("[data-progress-fill]"),progressCarrier:M.querySelector("[data-progress-carrier]"),vfdSegs:Array.from(M.querySelectorAll("[data-vfd-seg]")),tonearm:M.querySelector("[data-tonearm]"),trackTimeEls:Array.from(M.querySelectorAll("[data-track-time]")),clockHhEls:Array.from(M.querySelectorAll("[data-clock-hh]")),clockMmEls:Array.from(M.querySelectorAll("[data-clock-mm]")),clockSsEls:Array.from(M.querySelectorAll("[data-clock-ss]")),clockDigits:{d0:Array.from(M.querySelectorAll("[data-clock-d0]")),d1:Array.from(M.querySelectorAll("[data-clock-d1]")),d2:Array.from(M.querySelectorAll("[data-clock-d2]")),d3:Array.from(M.querySelectorAll("[data-clock-d3]")),s0:Array.from(M.querySelectorAll("[data-clock-s0]")),s1:Array.from(M.querySelectorAll("[data-clock-s1]"))}}}function Us(){var t;for(const e of $e)try{(t=e==null?void 0:e.stop)==null||t.call(e)}catch{}$e=[]}function Ze(t){var s;const e=Ft.get(t);if(e){Ft.delete(t);try{(s=e.stop)==null||s.call(e)}catch{}}}function zs(){for(const t of Array.from(Ht.keys()))Ie(t);for(const t of Array.from(Ft.keys()))Ze(t)}function xc(){ce(),Ne(),Ks(),Us(),Y!==null&&(window.clearTimeout(Y),Y=null),ne=!1,zs(),I.clear(),ye=null,xt="",ae=!1,ve="",xe=-1,Me="",be=-1}function dn(){if(!Xt)return null;const t={...Xt};if(t.playing&&Pe>0){const e=Math.max(0,Math.round(performance.now()-Pe));if(t.line){t.duration_ms=Math.max(0,(t.duration_ms||0)-e);const s=t.line_total_ms||(t.line_elapsed_ms||0)+(Xt.duration_ms||0);t.line_elapsed_ms=Math.min(s,(t.line_elapsed_ms||0)+e)}t.track_duration_ms>0&&(t.track_pos_ms=Math.min(t.track_duration_ms,(t.track_pos_ms||0)+e))}return t}function Mc(){if(!window.DsbBridge)return"island";try{return ht(localStorage.getItem("dsb.theme"))}catch{return"island"}}function ks(t){if(window.DsbBridge)try{localStorage.setItem("dsb.theme",ht(t))}catch{}}function oe(t){var s;E=ht(t),Ee&&ks(E),xc(),M.innerHTML=rc(E),vc(),E==="island"&&Ys(),E==="lange"&&re(M),Ws(),js(!0),Ke(Array.from(Q.values())),de(dn(),!0),Ee=!0;const e=Ns-performance.now();e>0&&(q===Dt&&_e?Qe(_e,e):q&&((s=Q.get(q))!=null&&s.unread)&&!Qs()&&fn(Q.get(q),e))}function Ki(t){const e=ht(t);if(e!==lt){if(window.clearTimeout(gs),lt=null,Ee&&e===E){M.classList.remove("is-switching");return}if(!Ee||!P){oe(e),M.classList.remove("is-switching");return}lt=e,M.classList.add("is-switching"),gs=window.setTimeout(()=>{lt=null,oe(e),M.offsetWidth,M.classList.remove("is-switching")},370)}}function js(t=!1){var f,d,h,u,y,g;const e=new Date,s=String(e.getHours()).padStart(2,"0"),i=String(e.getMinutes()).padStart(2,"0"),r=String(e.getSeconds()).padStart(2,"0"),n=`${s}:${i}`;rn=n;let a=s,o=i,c=r;if($.active){const p=Gs(),m=$.status==="waiting"?0:Math.ceil(p/1e3),v=m>=3600;l.screen&&(l.screen.dataset.pomoHours=v?"true":"false"),v?(a=String(Math.floor(m/3600)).padStart(2,"0"),o=String(Math.floor(m%3600/60)).padStart(2,"0"),c=String(m%60).padStart(2,"0")):(a=String(Math.floor(m/60)).padStart(2,"0"),o=String(m%60).padStart(2,"0"),c="00")}else l.screen&&l.screen.dataset.pomoHours==="true"&&(l.screen.dataset.pomoHours="false");if(t||a!==Ni){Ni=a;for(const p of l.clockHhEls||[])p.textContent=a;for(const p of((f=l.clockDigits)==null?void 0:f.d0)||[])p.textContent=a[0];for(const p of((d=l.clockDigits)==null?void 0:d.d1)||[])p.textContent=a[1]}if(t||o!==qi){qi=o;for(const p of l.clockMmEls||[])p.textContent=o;for(const p of((h=l.clockDigits)==null?void 0:h.d2)||[])p.textContent=o[0];for(const p of((u=l.clockDigits)==null?void 0:u.d3)||[])p.textContent=o[1]}if((t||l.alertTime)&&l.alertTime&&l.alertTime.textContent!==n&&(l.alertTime.textContent=n),t||c!==Gi){Gi=c;const p=`:${c}`;for(const m of l.clockSsEls||[])m.textContent=p;for(const m of((y=l.clockDigits)==null?void 0:y.s0)||[])m.textContent=c[0];for(const m of((g=l.clockDigits)==null?void 0:g.s1)||[])m.textContent=c[1]}E==="lange"&&Fe.matches&&re(M),E==="solari"&&nc(M,{d0:a[0],d1:a[1],d2:o[0],d3:o[1],s0:c[0],s1:c[1]},t||Fe.matches),pn()}function le(t=!1){js(t);let e;if($.active&&$.status==="running"){const s=Gs(),i=s%1e3;e=s>0?(i===0?1e3:i)+12:1e3}else e=Math.max(120,1e3-new Date().getMilliseconds()+8);Pt=window.setTimeout(le,e)}function Xs(t){const e=qs(),s=t?fc:dc;return{width:Math.round(s.width*e),height:Math.round(s.height*e),borderRadius:Math.round(s.radius*e)}}function Ys(){if(!l.islandPill)return;const t=Xs(ne);l.islandPill.style.width=`${t.width}px`,l.islandPill.style.height=`${t.height}px`,l.islandPill.style.borderRadius=`${t.borderRadius}px`}function Qe(t,e=en){var s;if(!(!t||!P)){if(q=t.id,_e=t.id===Dt?t:null,Ns=performance.now()+e,Y!==null&&(window.clearTimeout(Y),Y=null),l.alertIcon&&(l.alertIcon.src=t.icon_url,l.alertIcon.alt=t.name),l.alertTitle&&(l.alertTitle.textContent=t.name),l.alertSubtitle&&(l.alertSubtitle.textContent=t.subtitle||l.defaultAlertSubtitle||"新提醒 · 等待查看"),l.alertTime&&(l.alertTime.textContent=rn||"00:00"),E==="island"&&l.islandPill){l.islandPill.style.setProperty("--island-border",Re(t.color,.42)),l.islandPill.style.setProperty("--island-glow",Re(t.color,.28)),l.islandPill.dataset.expanded="true",(s=l.islandAlert)==null||s.setAttribute("aria-hidden","false");const i=Xs(!0);ne=!0,Us(),$e=[O(l.islandPill,{width:`${i.width}px`,height:`${i.height}px`,borderRadius:`${i.borderRadius}px`},ac),O(l.islandIdle,{opacity:0,scale:.9},{duration:.16,ease:"easeOut"}),O(l.islandAlert,{opacity:[0,1],scale:[.94,1],y:[4,0]},{duration:.3,delay:.06,ease:[.22,1,.36,1]}),O(l.islandGlow,{opacity:[0,.95,.48]},{duration:.85,ease:"easeOut"})],Y=window.setTimeout(ut,e);return}l.alertBox&&(l.alertBox.setAttribute("aria-hidden","false"),l.alertBox.classList.add("is-open"),Y=window.setTimeout(ut,e))}}function fn(t,e=en){t&&Qe({...t,subtitle:l.defaultAlertSubtitle||"新提醒 · 等待查看"},e)}function ut(t=!1){var s,i,r;if(window.clearTimeout(Y),Y=null,q=null,_e=null,Ns=0,(s=l.alertBox)==null||s.classList.remove("is-open"),(i=l.alertBox)==null||i.setAttribute("aria-hidden","true"),!ne||!l.islandPill)return;if(ne=!1,l.islandPill.dataset.expanded="false",(r=l.islandAlert)==null||r.setAttribute("aria-hidden","true"),Us(),t||!P){Ys(),l.islandAlert&&(l.islandAlert.style.opacity="0",l.islandAlert.style.transform=""),l.islandGlow&&(l.islandGlow.style.opacity="0"),l.islandIdle&&(l.islandIdle.style.opacity="1",l.islandIdle.style.transform="");return}const e=Xs(!1);$e=[O(l.islandAlert,{opacity:0,scale:.95},{duration:.15,ease:"easeIn"}),O(l.islandGlow,{opacity:0},{duration:.24,ease:"easeOut"}),O(l.islandPill,{width:`${e.width}px`,height:`${e.height}px`,borderRadius:`${e.borderRadius}px`},oc),O(l.islandIdle,{opacity:[0,1],scale:[.92,1]},{duration:.28,delay:.08,ease:[.22,1,.36,1]})]}function Ut(){var e,s;const t=I.size>0;(e=l.dockStage)==null||e.classList.toggle("is-empty",!t),(s=l.screen)==null||s.classList.toggle("no-dock",!t),Oe()}function Oe(){if(!l.dockStrip||!P)return;const t=l.dockStrip,e=(E==="island"?4.55:3.22)*qs(),s=Math.max(2,Math.floor(l.dockStage.clientWidth/e)),i=Array.from(t.querySelectorAll(".dock-item:not(.is-extinguishing)")),r=i.length>s?i.length-s+1:0;if(r>0)for(const a of Array.from(t.querySelectorAll(".dock-item.is-extinguishing"))){const o=a.dataset.appId;o&&Ie(o),a.remove()}i.forEach((a,o)=>{a.hidden=o<r});let n=t.querySelector(".dock-more");if(!r){n==null||n.remove();return}n||(n=document.createElement("span"),n.className="dock-more",t.prepend(n)),n.textContent="+"+r,n.setAttribute("aria-label","另有 "+r+" 个未读应用")}function Ie(t){Ze(t);const e=Ht.get(t);if(e){for(const s of e)window.clearTimeout(s);Ht.delete(t)}}function hn(t){const e=document.createElement("div");e.className="dock-item",e.dataset.appId=t.id,e.style.setProperty("--app-color",t.color),e.style.setProperty("--app-border",Re(t.color,.48)),e.style.setProperty("--app-glow",Re(t.color,.24));const s=document.createElement("div");s.className="dock-slot";const i=document.createElement("img");i.className="dock-icon",i.src=t.icon_url,i.alt=t.name,i.loading="eager";const r=document.createElement("span");return r.className="dock-dot",s.appendChild(i),e.appendChild(s),e.appendChild(r),e}function Ke(t){zs(),Q.clear(),I.clear(),l.dockStrip&&l.dockStrip.replaceChildren();for(const e of t)if(Q.set(e.id,{...e}),e.unread&&l.dockStrip){const s=hn(e);l.dockStrip.appendChild(s),I.set(e.id,s)}Ut()}function un(t,e,s){const i=Q.get(t);if(!i||(i.unread=!!e,!l.dockStrip||!P))return;if(i.unread){Ie(t);let o=I.get(t)||l.dockStrip.querySelector(`.dock-item[data-app-id="${CSS.escape(t)}"]`);o?(I.set(t,o),o.classList.remove("is-extinguishing","is-collapsing"),o.style.opacity="",o.style.transform="",o.hidden&&l.dockStrip.appendChild(o),Ut(),Ft.set(t,O(o,{opacity:1,scale:[.94,1.05,1],y:0},Oi))):(o=hn(i),l.dockStrip.appendChild(o),I.set(t,o),Ut(),Ft.set(t,O(o,{opacity:[0,1],scale:[.82,1.05,1],y:[8,0]},Oi))),s&&!Qs()&&fn(i);return}q===t&&ut();const r=I.get(t);if(!r)return;if(I.delete(t),Ie(t),l.dockStrip.querySelector(".dock-more")){r.remove(),Ut();return}const n=I.size===0;r.classList.add("is-extinguishing"),Ft.set(t,O(r,{opacity:0,scale:.9,y:6},{delay:.14,duration:.72,ease:[.22,1,.36,1]}));const a=[];n?(a.push(window.setTimeout(()=>{I.size>0?r.classList.add("is-collapsing"):Ut()},640)),a.push(window.setTimeout(()=>{Ht.delete(t),Ze(t),I.has(t)||r.remove(),Oe()},1220))):(a.push(window.setTimeout(()=>r.classList.add("is-collapsing"),660)),a.push(window.setTimeout(()=>{Ht.delete(t),Ze(t),I.has(t)||r.remove(),Oe()},1100))),Ht.set(t,a)}function Ne(){te&&(te.cancel(),te=null),we&&(we.cancel(),we=null)}function pn(){const t=gt&&Z>1e3,e=uc(),s=t?Math.max(0,Math.min(1,e/Z)):0;if(l.vfdSegs&&l.vfdSegs.length){const i=t?Math.round(s*l.vfdSegs.length):0;for(let r=0;r<l.vfdSegs.length;r+=1)l.vfdSegs[r].classList.toggle("is-lit",r<i)}if(l.tonearm){const i=gt?(20+s*19).toFixed(1):"2";l.tonearm.style.transform=`rotate(${i}deg)`}if(l.trackTimeEls&&l.trackTimeEls.length){let i;E==="leica"?i=t?`T ${at(e)} / ${at(Z)}`:"T --:--":E==="mcintosh"?i=t?`OUTPUT · ${at(e)} / ${at(Z)}`:gt?"OUTPUT · ACTIVE":"OUTPUT · STANDBY":E==="solari"?i=t?`${at(e)} / ${at(Z)}`:gt?"ON AIR":"ON TIME":i=t?`${at(e)} / ${at(Z)}`:"--:--";for(const r of l.trackTimeEls)r.textContent!==i&&(r.textContent=i)}}function bc(t,e,s,i,r,n){var u,y;const a=s===Z;if(gt=!!t,Z=typeof s=="number"&&Number.isFinite(s)&&s>1e3?s:0,Yt=typeof e=="number"&&Number.isFinite(e)&&e>0?Math.min(Z||e,e):0,Ms=performance.now(),pn(),!(gt&&Z>1e3)){Ne(),Me="",be=r,(u=l.trackProgress)==null||u.classList.remove("is-active"),l.progressFill&&(l.progressFill.style.transform="scaleX(0)"),l.progressCarrier&&(l.progressCarrier.style.transform="translateX(0%)");return}if((y=l.trackProgress)==null||y.classList.add("is-active"),i===Me&&r===be&&a&&!n&&te)return;Me=i,be=r,Ne();const d=Math.max(0,Math.min(1,Yt/Z)),h=Math.max(0,Z-Yt);if(h<=80||d>=.998){l.progressFill&&(l.progressFill.style.transform="scaleX(1)"),l.progressCarrier&&(l.progressCarrier.style.transform="translateX(100%)");return}if(l.progressFill){const g=`scaleX(${d.toFixed(4)})`;l.progressFill.style.transform=g,te=l.progressFill.animate([{transform:g},{transform:"scaleX(1)"}],{duration:h,easing:"linear",fill:"forwards"})}if(l.progressCarrier){const g=`translateX(${(d*100).toFixed(3)}%)`;l.progressCarrier.style.transform=g,we=l.progressCarrier.animate([{transform:g},{transform:"translateX(100%)"}],{duration:h,easing:"linear",fill:"forwards"})}}function ce(){Jt&&(Jt.stop(),Jt=null),ke&&(ke.stop(),ke=null),l.lyricFill&&(l.lyricFill.style.animation="none")}function Wi(t){l.lyricFill&&(l.lyricFill.style.webkitMaskPosition=`${t} 0%`,l.lyricFill.style.maskPosition=`${t} 0%`)}function mn(t,e=0,s=0){if(ce(),!l.lyricWrap||!l.lyricLine||!l.lyricFill||(l.lyricWrap.classList.remove("is-marquee"),l.lyricLine.style.transform="",Wi("100%"),!ae||!xt))return;const i=Math.max(3200,xt.length*220),r=Number.isFinite(s)&&s>0?s:0,n=Number.isFinite(t)&&t>0?t:0,a=Number.isFinite(e)&&e>400?e:n>400?n+r:i,o=Math.min(a,r),c=n>0?n:Math.max(0,a-o),f=Math.max(200,o+c),d=Math.max(0,Math.min(1,o/f));if(c<=80||d>=.995)Wi("0%");else{l.lyricFill.offsetWidth;const L=(f/1e3).toFixed(3),H=o>0?`-${(o/1e3).toFixed(3)}s`:"0s";l.lyricFill.style.animation=`lyricMaskSweep ${L}s linear ${H} 1 forwards`}const h=l.lyricWrap.classList.contains("is-left-stage")?2:7,u=Math.round(qs()*h),y=l.lyricWrap.clientWidth-u,g=l.lyricLine.scrollWidth;if(y<=0||g<=y)return;const p=Math.ceil(g-y);l.lyricWrap.classList.add("is-marquee");const m=Math.max(1.2,a/1e3),v=o/1e3,T=Math.min(.9,m*.18),V=Math.min(.6,m*.14),S=Math.max(.8,m-T-V),k=T+S;if(v>=k)l.lyricLine.style.transform=`translateX(${-p}px)`;else if(v<=T)Jt=O(l.lyricLine,{x:[0,-p]},{delay:Math.max(0,T-v),duration:S,ease:"linear"});else{const L=Math.max(0,Math.min(1,(v-T)/S)),H=-Math.round(p*L),w=Math.max(.15,k-v);Jt=O(l.lyricLine,{x:[H,-p]},{duration:w,ease:"linear"})}}function de(t,e=!1){var k,L,H,w,A,b;if(Xt=t?{...t}:null,Pe=performance.now(),!P)return;const s=!!(t&&t.playing),i=!!(t&&t.instrumental),r=t&&typeof t.line=="string"?t.line.trim():"",n=t&&typeof t.title=="string"?t.title:"",a=t&&typeof t.artist=="string"?t.artist:"",o=t&&typeof t.duration_ms=="number"&&Number.isFinite(t.duration_ms)?t.duration_ms:0,c=t&&typeof t.line_total_ms=="number"&&Number.isFinite(t.line_total_ms)?t.line_total_ms:0,f=t&&typeof t.line_elapsed_ms=="number"&&Number.isFinite(t.line_elapsed_ms)?t.line_elapsed_ms:0,d=t&&typeof t.track_pos_ms=="number"&&Number.isFinite(t.track_pos_ms)?t.track_pos_ms:0,h=t&&typeof t.track_duration_ms=="number"&&Number.isFinite(t.track_duration_ms)?t.track_duration_ms:0,u=t&&typeof t.sync_seq=="number"&&Number.isFinite(t.sync_seq)?t.sync_seq:0,y=s&&r.length>0,g=s&&!y&&i,p=s?"true":"false";if(l.screen&&(l.screen.dataset.music=p,l.screen.dataset.instrumental=g?"true":"false"),l.islandPill&&(l.islandPill.dataset.music=p),l.sfPlateLabel&&(l.sfPlateLabel.textContent=g?"TRACK · INSTRUMENTAL":"TRACK · LYRIC FLAP"),l.vfdLabel&&(l.vfdLabel.textContent=g?"VFD · INSTRUMENTAL":"VFD · LINE MONITOR"),g){const C=n.trim()||"INSTRUMENTAL",B=a.trim();l.instrumentalTitle&&l.instrumentalTitle.textContent!==C&&(l.instrumentalTitle.textContent=C),l.instrumentalArtist&&l.instrumentalArtist.textContent!==B&&(l.instrumentalArtist.textContent=B)}const m=n+"|"+a,v=ve!==m;if(bc(s,d,h,m,u,e),!y){ae=!1,ye=null,xt="",s||(ve=""),ys=0,vs=0,xs=0,Be=0,xe=u,ce(),l.lyricBase&&(l.lyricBase.textContent=""),l.lyricFill&&(l.lyricFill.textContent=""),E==="island"&&(g?((k=l.lyricStage)==null||k.classList.remove("is-collapsed"),(L=l.screen)==null||L.classList.remove("no-lyrics")):((H=l.lyricStage)==null||H.classList.add("is-collapsed"),(w=l.screen)==null||w.classList.add("no-lyrics")));return}E==="island"&&((A=l.lyricStage)==null||A.classList.remove("is-collapsed"),(b=l.screen)==null||b.classList.remove("no-lyrics")),ae=!0,ve=m;const T=t.line_start_ms??null,V=r!==xt||T!==ye||v;ye=T,(V||u!==xe||e)&&(xt=r,ys=o,vs=c,xs=f,Be=performance.now(),xe=u,ce(),l.lyricBase&&(l.lyricBase.textContent=r),l.lyricFill&&(l.lyricFill.textContent=r),mn(o,c,f),V&&l.lyricWrap&&(ke=O(l.lyricWrap,{opacity:[0,1],y:[12,0]},{duration:.42,ease:[.22,1,.36,1]})))}function Js(){Se!==null&&(window.clearTimeout(Se),Se=null)}function Ui(t){Js(),Se=window.setTimeout(()=>{D===t&&t.readyState===WebSocket.OPEN&&t.close()},lc)}let wt=null;function Te(t){if(P!==t){if(P=t,document.body.classList.toggle("is-sleeping",!t),window.clearTimeout(Pt),Pt=null,t)E==="lange"&&re(M),Ke(Array.from(Q.values())),de(dn(),!0),Ws(),le(!0),gc();else{if(lt){window.clearTimeout(gs);const e=lt;lt=null,oe(e),M.classList.remove("is-switching")}ut(!0),zs(),ce(),Ne(),Ks()}if(wt||(wt=document.createElement("div"),wt.className="screen-sleep-veil",wt.setAttribute("aria-hidden","true"),document.body.appendChild(wt)),wt.classList.toggle("is-sleeping",!t),window.DsbBridge&&typeof window.DsbBridge.onScreenPower=="function")try{window.DsbBridge.onScreenPower(!!t)}catch{}}}function kc(t,e,s,i){const r=performance.now(),n=Ye.get(t),a=!!e,o=!!s;return n&&n.source!==i&&n.unread===a&&n.trigger===o&&r-n.at<hc?(Ye.delete(t),!0):(Ye.set(t,{unread:a,trigger:o,source:i,at:r}),!1)}function gn(t,e="ws"){var i,r;let s;try{s=JSON.parse(t)}catch{return}if(!(!s||typeof s!="object"))switch(s.type){case"ping":break;case"screen_power":Te(!!s.awake);break;case"init_state":{if(e==="ws"&&D&&((i=window.DsbBridge)!=null&&i.onUsbConnection)&&window.DsbBridge.onUsbConnection(!0),Array.isArray(s.apps)){Q.clear();for(const c of s.apps)Q.set(c.id,{...c})}Xt=s.lyrics?{...s.lyrics}:null,Pe=performance.now(),q&&q!==Dt&&!((r=Q.get(q))!=null&&r.unread)&&ut();const n=ht(s.theme||E);s.theme&&n===E&&ks(n),s.awake===!1&&Te(!1);const a=an(s.pomodoro??null),o=!P&&s.awake===!0;o&&($=a,De=performance.now(),cn(a,!0)),Ki(n),o&&Te(!0),!lt&&P&&!o&&(Ke(Array.from(Q.values())),de(s.lyrics||null,!0)),bs(a,{fromInit:!0});break}case"pomodoro_update":bs(s.pomodoro??null);break;case"theme_update":if(s.theme){const n=ht(s.theme);n===E&&ks(n),Ki(n)}break;case"app_badge":if(kc(s.app_id,s.unread,s.trigger_island,e))break;un(s.app_id,s.unread,!!s.trigger_island);break;case"lyric_update":de(s,!1);break}}function ws(){if(Lt||(ct!==null&&(window.clearTimeout(ct),ct=null),D&&(D.readyState===WebSocket.OPEN||D.readyState===WebSocket.CONNECTING)))return;const t=location.protocol==="https:"?"wss:":"ws:",e=location.host||"127.0.0.1:8765",s=window.DsbBridge?"ws://127.0.0.1:8765/ws?client=usb":`${t}//${e}/ws`;let i;try{i=new WebSocket(s)}catch{Ss();return}D=i,i.addEventListener("open",()=>{D===i&&(Et=1500,Ui(i))}),i.addEventListener("message",r=>{D===i&&(Ui(i),gn(r.data,"ws"))}),i.addEventListener("close",()=>{var r,n;D===i&&(Js(),D=null,(n=(r=window.DsbBridge)==null?void 0:r.onUsbConnection)==null||n.call(r,!1),Ss())}),i.addEventListener("error",()=>{D===i&&i.close()})}function Ss(){if(Lt||ct!==null)return;const t=Et;Et=Math.min(5e3,Math.round(Et*1.5)),ct=window.setTimeout(()=>{ct=null,ws()},t)}function wc(){for(const e of Ii)Q.set(e.id,{...e});const t=!window.DsbBridge&&window.parent!==window&&new URLSearchParams(location.search).has("preview");if(oe(Mc()),le(),window.addEventListener("resize",()=>{if(P&&(Ys(),Oe(),ae&&xt)){const e=Be>0?Math.max(0,Math.round(performance.now()-Be)):0;mn(Math.max(0,ys-e),vs,xs+e)}}),Fe.addEventListener("change",()=>{E==="lange"&&re(M),ln()}),t){window.addEventListener("message",({origin:e,source:s,data:i})=>{if(e!==location.origin||s!==window.parent||(i==null?void 0:i.type)!=="preview"||(Te(i.visible!==!1),!P))return;ut(),ht(i.theme)!==E&&oe(i.theme),bs(i.mode==="pomodoro"?{active:!0,status:"running",phase:"focus",next_phase:"short_break",cycle:1,total_cycles:4,remaining_ms:1475e3,total_ms:15e5,label:"深度专注"}:null,{preview:!0}),Ke(Ii);const r=i.mode==="lyrics"||i.mode==="music";de({playing:r,instrumental:i.mode==="music",title:"星河入梦",artist:"夜航乐团",line:i.mode==="lyrics"?"灯火越过山海，落在你窗前":"",duration_ms:9e3,line_total_ms:9e3,track_duration_ms:24e4,track_pos_ms:89e3},!0),i.mode==="alert"&&un("wechat",!0,!0)});return}if(document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){if(P&&(E==="lange"&&re(M),window.clearTimeout(Pt),le()),window.DsbBridge&&(Lt||!window.DsbBridge.onUsbConnection)){try{window.DsbBridge.requestSync()}catch{}return}if(D&&D.readyState===WebSocket.OPEN)try{D.send("sync")}catch{D.close()}else Et=1500,ws()}}),window.DsbBridge){if(window.__dsbBluetooth=e=>{var i,r;if(Lt=!!e,!Lt){window.DsbBridge.onUsbConnection&&!D&&Ss();return}window.clearTimeout(ct),ct=null,Et=1500,Js();const s=D;D=null,s==null||s.close(),(r=(i=window.DsbBridge).onUsbConnection)==null||r.call(i,!1)},window.__dsbOnMessage=e=>{window.DsbBridge.onUsbConnection&&!Lt||typeof e=="string"&&gn(e,"bt")},typeof window.DsbBridge.onWebReady=="function")try{window.DsbBridge.onWebReady()}catch{}}else ws()}wc();
