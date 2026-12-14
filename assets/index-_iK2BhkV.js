import{d as me,M as sn,c as D,F as Y,r as he,l as B,E as fe,b as E,w as re,o as an,O as ke,k as P,s as le,X as Un,t as g,Y as de,y as rn,z as Wn,u,P as on,Z as Oe,$ as ln,A as ze,H as Ln,I as un,G as Bn,h as $n,e as a,p as Z,g as M,_ as cn,a0 as Ze,K as ae,i as se,q as Ce,J as Pn,a1 as dn,f as ie,L as fn,T as Qe,a2 as On,N as zn,Q as Nn,R as In,S as Hn,a3 as ce,B as jn,j as Ae,a4 as Vn,U as qn,V as Kn,W as Xn}from"./platforms-CU662u5T.js";const Gn={class:"transport-levels","aria-hidden":"true"},Zn=me({__name:"TransportMeter",props:{samples:{},position:{},rate:{}},setup(e){const n=e,{reduced:t}=sn(),s=B(()=>{if(!n.samples)return[3,3,3,3,3];if(t.value)return[5,10,16,9,5];const r=Math.round(n.rate*.02),l=Math.round(n.position*n.rate),d=[];for(let f=l-r*5;f<l;f+=r){let c=0;for(let i=Math.max(0,f);i<Math.min(f+r,n.samples.length);i++)c+=n.samples[i]**2;const o=10*Math.log10(c/r+1e-10);d.push(Math.max(3,Math.min(20,(o+60)*.4)))}return d});return(r,l)=>(E(),D("span",Gn,[(E(!0),D(Y,null,he(s.value,(d,f)=>(E(),D("i",{key:f,style:fe({height:d+"px"})},null,4))),128))]))}});function Qn(e,n,t){const s=window.devicePixelRatio||1,r=e.clientWidth||600,l=e.clientHeight;e.width=Math.floor(r*s),e.height=Math.floor(l*s);const d=e.getContext("2d");if(!d)return;d.scale(s,s),d.clearRect(0,0,r,l);const f=getComputedStyle(document.documentElement),c=f.getPropertyValue(t==="before"?"--wave-before":"--wave-after"),o=l/2,i=n.length/r;d.strokeStyle=c.trim()||"#888",d.lineWidth=1,d.beginPath();for(let h=0;h<r;h+=1){const v=Math.floor(h*i),m=Math.min(n.length,Math.ceil((h+1)*i));if(v>=n.length)break;let w=1,x=-1;for(let _=v;_<m;_+=1){const b=n[_];b<w&&(w=b),b>x&&(x=b)}d.moveTo(h+.5,o-x*o*.95),d.lineTo(h+.5,o-w*o*.95)}d.stroke(),d.strokeStyle=f.getPropertyValue("--grid").trim()||"#ccc",d.beginPath(),d.moveTo(0,o),d.lineTo(r,o),d.stroke()}const Yn=me({__name:"Waveform",props:{samples:{},track:{}},emits:["seek"],setup(e,{emit:n}){const t=e,s=n,r=P();let l;function d(){const c=r.value;c&&(t.samples?Qn(c,t.samples,t.track):c.getContext("2d")?.clearRect(0,0,c.width,c.height))}function f(c){const o=c.currentTarget;o.clientWidth&&s("seek",c.offsetX/o.clientWidth)}return re(()=>t.samples,d,{flush:"post"}),an(()=>{r.value&&(l=new ResizeObserver(d),l.observe(r.value))}),ke(()=>l?.disconnect()),(c,o)=>(E(),D("canvas",{ref_key:"canvas",ref:r,role:"img",onClick:f},null,512))}});function Jn(){let e,n;try{const t=U.activeIsa();return e=t[0],n=t[1],Ee(t[0],t[1])}finally{U.__wbindgen_free(e,n,1)}}function et(e,n,t,s,r){const l=pn(e,U.__wbindgen_malloc),d=ve,f=U.denoiseBuffer(l,d,n,t,s,r);var c=hn(f[0],f[1]).slice();return U.__wbindgen_free(f[0],f[1]*4,4),c}function nt(e,n,t,s){const r=pn(e,U.__wbindgen_malloc),l=ve,d=at(s,U.__wbindgen_malloc),f=ve,c=U.denoiseHushBuffer(r,l,n,t,d,f);if(c[3])throw rt(c[2]);var o=hn(c[0],c[1]).slice();return U.__wbindgen_free(c[0],c[1]*4,4),o}function tt(){let e,n;try{const t=U.version();return e=t[0],n=t[1],Ee(t[0],t[1])}finally{U.__wbindgen_free(e,n,1)}}function st(){return{__proto__:null,"./nnnoiseless_bg.js":{__proto__:null,__wbg___wbindgen_is_function_1ff95bcc5517c252:function(n){return typeof n=="function"},__wbg___wbindgen_is_object_a27215656b807791:function(n){const t=n;return typeof t=="object"&&t!==null},__wbg___wbindgen_is_string_ea5e6cc2e4141dfe:function(n){return typeof n=="string"},__wbg___wbindgen_is_undefined_c05833b95a3cf397:function(n){return n===void 0},__wbg___wbindgen_throw_344f42d3211c4765:function(n,t){throw new Error(Ee(n,t))},__wbg_call_a6e5c5dce5018821:function(){return Se(function(n,t,s){return n.call(t,s)},arguments)},__wbg_crypto_38df2bab126b63dc:function(n){return n.crypto},__wbg_getRandomValues_c44a50d8cfdaebeb:function(){return Se(function(n,t){n.getRandomValues(t)},arguments)},__wbg_length_1f0964f4a5e2c6d8:function(n){return n.length},__wbg_msCrypto_bd5a034af96bcba6:function(n){return n.msCrypto},__wbg_new_with_length_e6785c33c8e4cce8:function(n){return new Uint8Array(n>>>0)},__wbg_node_84ea875411254db1:function(n){return n.node},__wbg_process_44c7a14e11e9f69e:function(n){return n.process},__wbg_prototypesetcall_4770620bbe4688a0:function(n,t,s){Uint8Array.prototype.set.call(Ye(n,t),s)},__wbg_randomFillSync_6c25eac9869eb53c:function(){return Se(function(n,t){n.randomFillSync(t)},arguments)},__wbg_require_b4edbdcf3e2a1ef0:function(){return Se(function(){return module.require},arguments)},__wbg_static_accessor_GLOBAL_4ef717fb391d88b7:function(){const n=typeof global>"u"?null:global;return Te(n)?0:be(n)},__wbg_static_accessor_GLOBAL_THIS_8d1badc68b5a74f4:function(){const n=typeof globalThis>"u"?null:globalThis;return Te(n)?0:be(n)},__wbg_static_accessor_SELF_146583524fe1469b:function(){const n=typeof self>"u"?null:self;return Te(n)?0:be(n)},__wbg_static_accessor_WINDOW_f2829a2234d7819e:function(){const n=typeof window>"u"?null:window;return Te(n)?0:be(n)},__wbg_subarray_3ed232c8a6baee09:function(n,t,s){return n.subarray(t>>>0,s>>>0)},__wbg_versions_276b2795b1c6a219:function(n){return n.versions},__wbindgen_cast_0000000000000001:function(n,t){return Ye(n,t)},__wbindgen_cast_0000000000000002:function(n,t){return Ee(n,t)},__wbindgen_init_externref_table:function(){const n=U.__wbindgen_externrefs,t=n.grow(4);n.set(0,void 0),n.set(t+0,void 0),n.set(t+1,null),n.set(t+2,!0),n.set(t+3,!1)}}}}typeof FinalizationRegistry>"u"||new FinalizationRegistry(e=>U.__wbg_denoiser_free(e,1));typeof FinalizationRegistry>"u"||new FinalizationRegistry(e=>U.__wbg_hushdenoiser_free(e,1));function be(e){const n=U.__externref_table_alloc();return U.__wbindgen_externrefs.set(n,e),n}function hn(e,n){return e=e>>>0,mn().subarray(e/4,e/4+n)}function Ye(e,n){return e=e>>>0,Ne().subarray(e/1,e/1+n)}let ge=null;function mn(){return(ge===null||ge.byteLength===0)&&(ge=new Float32Array(U.memory.buffer)),ge}function Ee(e,n){return it(e>>>0,n)}let _e=null;function Ne(){return(_e===null||_e.byteLength===0)&&(_e=new Uint8Array(U.memory.buffer)),_e}function Se(e,n){try{return e.apply(this,n)}catch(t){const s=be(t);U.__wbindgen_exn_store(s)}}function Te(e){return e==null}function at(e,n){const t=n(e.length*1,1)>>>0;return Ne().set(e,t/1),ve=e.length,t}function pn(e,n){const t=n(e.length*4,4)>>>0;return mn().set(e,t/4),ve=e.length,t}function rt(e){const n=U.__wbindgen_externrefs.get(e);return U.__externref_table_dealloc(e),n}let Re=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0});Re.decode();const ot=2146435072;let Le=0;function it(e,n){return Le+=n,Le>=ot&&(Re=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0}),Re.decode(),Le=n),Re.decode(Ne().subarray(e,e+n))}let ve=0,U;function lt(e,n){return U=e.exports,ge=null,_e=null,U.__wbindgen_start(),U}async function ut(e,n){if(typeof Response=="function"&&e instanceof Response){if(typeof WebAssembly.instantiateStreaming=="function")try{return await WebAssembly.instantiateStreaming(e,n)}catch(r){if(e.ok&&t(e.type)&&e.headers.get("Content-Type")!=="application/wasm")console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n",r);else throw r}const s=await e.arrayBuffer();return await WebAssembly.instantiate(s,n)}else{const s=await WebAssembly.instantiate(e,n);return s instanceof WebAssembly.Instance?{instance:s,module:e}:s}function t(s){switch(s){case"basic":case"cors":case"default":return!0}return!1}}async function ct(e){if(U!==void 0)return U;e!==void 0&&(Object.getPrototypeOf(e)===Object.prototype?{module_or_path:e}=e:console.warn("using deprecated parameters for the initialization function; pass a single object instead")),e===void 0&&(e=new URL(""+new URL("nnnoiseless_bg-C4S40Mrx.wasm",import.meta.url).href,import.meta.url));const n=st();(typeof e=="string"||typeof Request=="function"&&e instanceof Request||typeof URL=="function"&&e instanceof URL)&&(e=fetch(e));const{instance:t,module:s}=await ut(await e,n);return lt(t)}function bn(e){return e instanceof Error?e.message:String(e)}class gn extends Error{constructor(n){super(`Could not download ${n}`),this.file=n}file}const dt=["tono9","sala75","mix90","medium-speech-v9","tiny","base","small","rts","dry"],Be=new Map;function Ie(e){const n=e==="hush"?"hush.bin":e+".onnx",t=Be.get(n);if(t)return t;const s=fetch(new URL("models/"+n,document.baseURI)).then(async r=>{if(!r.ok)throw new gn(n);return new Uint8Array(await r.arrayBuffer())}).catch(r=>{throw Be.delete(n),r});return Be.set(n,s),s}function _n(){return new Worker(new URL(""+new URL("enhancer.worker-Byjrzq2E.js",import.meta.url).href,import.meta.url),{type:"module"})}async function ft(e,n,t,s){const r=await Ie(e);t.throwIfAborted();const l=_n();let d;try{return await new Promise((f,c)=>{d=()=>c(t.reason),t.addEventListener("abort",d,{once:!0}),l.onerror=o=>c(new Error(o.message||"Cannot start ONNX Runtime")),l.onmessage=({data:o})=>{o.error?c(new Error(o.error)):o.output?f(o):s(o.progress)},l.postMessage({bytes:r,samples:n})})}finally{d&&t.removeEventListener("abort",d),l.terminate()}}function Je(e){return Math.floor(e/60)+":"+String(Math.floor(e%60)).padStart(2,"0")}function ht(e,n,t){const{reduced:s}=sn(),r=new WeakMap,l=P(0),d=P(1),f=P();let c,o,i=0,h=0,v=0,m=0;function w(){return o?o.context.currentTime-i:l.value}function x(A=0){m++,cancelAnimationFrame(h),clearTimeout(v),o&&(o.onended=null,o.stop(),o.disconnect(),o=void 0),f.value=void 0,l.value=Math.max(0,Math.min(A,d.value))}function _(A,S=0){d.value=A,x(S)}async function b(A){const S=A===f.value;x(w());const R=A==="noise"?t.value:A==="before"?e.value?.samples:n.value;if(S||!e.value||!R?.length)return;const{sampleRate:O}=e.value,N=m,H=c??=new AudioContext;if(await H.resume(),N!==m)return;let j=r.get(R);j||(j=H.createBuffer(1,R.length,O),j.getChannelData(0).set(R),r.set(R,j));const I=H.createBufferSource();I.buffer=j,I.connect(H.destination),I.onended=()=>{I===o&&x()},l.value>=j.duration&&(l.value=0),i=H.currentTime-l.value,I.start(0,l.value),o=I,f.value=A;function X(){l.value=Math.min(d.value,w()),s.value?v=window.setTimeout(X,250):h=requestAnimationFrame(X)}X()}function y(A){const S=f.value;x(A),S&&b(S)}return ke(()=>{x(),c&&c.state!=="closed"&&c.close()}),{position:l,duration:d,activeTrack:f,stopPlayback:x,resetTimeline:_,play:b,seek:y}}const pe=48e3,Fe=2*Math.PI;function mt(e,n,t){const s=new Float32Array(n),r=()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296);let l=0,d=0;for(let f=0;f<n;f++){const c=f/pe,o=2*r()-1;switch(l+=.025*(o-l),d+=.35*(o-d),e){case"fan":s[f]=l+.32*d+.12*Math.sin(Fe*120*c)+.035*Math.sin(Fe*240*c);break;case"traffic":{const i=c%3.8-1.9,h=1/(1+3*i*i),v=Math.sin(Fe*(94*c-5*i*i));s[f]=(.35+h)*l+h*(.084*v+.22*d);break}case"rain":s[f]=.27*d+.13*o;break;case"typing":s[f]=.04*l;break}}if(e==="typing"||e==="rain"){const f=e==="rain",c=f?.008:.17;let o=Math.floor(pe*c);for(;o<n;){const i=f?1100+r()*3600:350+r()*900,h=.35+.65*r(),v=f?.002:.006;for(let m=0;m<v*6*pe&&o+m<n;m++){const w=m/pe,x=Math.sin(Fe*i*w)+(f?.2:.8)*(2*r()-1);s[o+m]+=h*Math.exp(-w/v)*x}o+=Math.round(pe*c*(.35+1.6*r()))}}return s}const C=48e3,ye=2*Math.PI/C;function q(e,n=0){let t=Math.imul(e,2654435761)^Math.imul(n,2246822507)||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)/4294967296)}function we(e,n){let t=e(),s=e(),r=0;return()=>(r+=1/(n*C),r>=1&&(r-=1,t=s,s=e()),2*(t+(s-t)*r*r*(3-2*r))-1)}function z(e,n){const t=ye*e,s=Math.sin(t)/(2*n),r=Math.sqrt(12*s/(1+s)),l=2*Math.cos(t)/(1+s),d=(s-1)/(1+s);let f=0,c=0;return o=>{const i=o*r,h=i+f;return f=l*h+c,c=d*h-i,h}}function De(e,n){const t=Math.tan(ye*n/2),s=1/(1+Math.SQRT2*t+t*t),r=t*t*s,l=2*(1-t*t)*s,d=1-2*Math.SQRT2*t*s;let f=0,c=0;for(let o=0;o<e.length;o++){const i=r*e[o],h=i+f;f=2*i+l*h+c,c=i-d*h,e[o]=h}}function pt(e,n){const t=n%2,s=q(n),r=we(q(n,1),1.9),l=we(q(n,2),.34),d=(t?41:66)*(.96+.08*s()),f=z(t?135:204,t?1.4:.82),c=z(t?630:2600,t?1.2:.87),o=z(t?1700:5200,1.3);let i=s()*2*Math.PI,h=i;for(let v=0;v<e.length;v++){const m=r();i+=ye*d*(1+.018*m+.002*l());const w=f(s()-.5),x=c(s()-.5),_=o(s()-.5),b=1+(t?.16:.09)*m;if(t){h+=ye*(2.1+.3*m);const y=Math.sin(i),A=.48*y+1.14*Math.sin(2*i)+.37*Math.sin(4*i+.6)+.1*Math.sin(6*i),S=.14*Math.sin(4*i+h)+.065*Math.sin(16*i),R=1+.26*y+.22*Math.sin(h);e[v]=b*(A+S+.25*w+R*(.18*x+.08*_))}else{const y=.17*Math.sin(41*i)+.09*Math.sin(3*i)+.08*Math.sin(i);e[v]=b*(y+.41*w+.72*x+.54*_)}}t||De(e,6800)}function bt(e,n){const t=n%2,s=q(n),r=q(n,1),l=z(310,.7);for(let o=0;o<e.length;o++)e[o]=.0013*l(r()-.5);let d=1;function f(o,i,h,v,m){const w=q(n,++d),x=z((m?3140:t?2990:2640)*i,8),_=z((v?1120:1490)*i,7),b=z(9700*i,3.5),y=z(v?100:174,1.8),A=z(425*i,.85),S=(t?.47:.98)*(m?1.3:1),R=Math.round(o*C),O=m||v?0:Math.round(C*(.002+w()*(t?.003:.012))),N=Math.exp(-1/(C*(v?.008:.004)));let H=1,j=1,I=1;const X=Math.exp(-1/(C*.027));for(let T=R;T<Math.min(e.length,R+.14*C);T++){const W=w()-.5;if(e[T]+=h*S*b(W*I),I*=N*N,T-R<O)continue;const L=W*H,$=x(L)+(t||v?.91:.62)*_(L),K=y(L)*(v?.8:.34)+.145*A(W*j);e[T]+=h*($+K),H*=N,j*=X}}let c=.04+.04*s();for(;c*C<e.length;){const o=3+Math.floor(s()*(t?10:6)),i=(t?.086:.112)+.04*s();for(let h=0;h<o&&c*C<e.length;h++){const v=h===o-1,m=.58+.5*s(),w=(.93+.17*s())*(v?.92:1);f(c,w,m,v,!1),f(c+.04+.057*s(),w,m*(v?.88:.48),v,!0),c+=i*(.68+.8*s())}c+=.18+s()*.41}for(let o=0;o<e.length;o++){const i=Math.abs(e[o]);i>3&&(e[o]=Math.sign(e[o])*(3+Math.tanh(i-3)))}De(e,15100)}function gt(e,n){const t=n%2,s=q(n),r=q(n,1),l=we(q(n,2),1.5),d=we(q(n,3),.28),f=z(t?315:390,.85),c=z(t?3680:1470,1),o=z(t?5880:9600,2.3);for(let h=0;h<e.length;h++){const v=1+.24*l()+.1*d();e[h]=v*((t?.44:.65)*f(r()-.5)+(t?.68:.46)*c(r()-.5)+(t?.34:.48)*o(r()-.5))}let i=3;for(let h=s()*.04;h*C<e.length;){const v=q(n,++i),m=s()<.088,w=.72+.66*s(),x=z((m?42:580+2700*s())*w,m?4:1.8),_=z((m?338:5480)*w,1.7),b=m?(.58+.5*s())*(t?.84:1.77):.33+1.3*s()**3,y=Math.exp(-1/(C*(m?.036:.003)*w)),A=Math.round(h*C),S=Math.min(e.length,A+(m?.26:.027)*C);let R=1;for(let O=A;O<S;O++){const N=(v()-.5)*R;e[O]+=b*(x(N)+(m?.96:1.18)*_(N*R)),R*=y}h+=.001-Math.log(1-s())*(t?.012:.016)}De(e,t?14500:12500)}function _t(e,n){const t=n%2,s=q(n),r=q(n,1),l=z(75,1.02),d=z(295,.96),f=z(850,1.2),c=we(q(n,2),1.2);for(let _=0;_<e.length;_++)e[_]=(1+.12*c())*(.66*l(r()-.5)+.6*d(r()-.5)+.29*f(r()-.5));const o=[];let i=(t?1.36:2.45)+.87*s();const h=t?2:5;let v=3;for(;i<e.length/C+h;){const _=q(n,++v);s()<.55&&o.push(i+(t?.44:1.1)+.32*s());const b=(t?.24:1.83)*(.86+.32*s()),y=(t?100:70)*(.96+.14*s()),A=(t?4.6:4)*(.82+.36*s()),S=z(t?210:435,2.2),R=z(t?1070:590,1.5),O=z(t?1740:890,1.4);let N=s()*2*Math.PI;const H=Math.max(0,Math.ceil((i-h)*C)),j=Math.min(e.length,Math.ceil((i+h)*C));for(let I=H;I<j;I++){const X=I/C-i,T=X/b,W=T/Math.sqrt(1+T*T),L=Math.min(1,(h-Math.abs(X))*2),$=A*L/(1+T*T);N+=ye*y*(1-(t?.082:.045)*W);const K=Math.sin(N)+.36*Math.sin(N*2)+.2*Math.sin(N*4)+.14*Math.sin(N*6),ee=S(_()-.5),G=R(_()-.5),V=O(_()-.5);e[I]+=$*(t?.28*K+.35*ee+.69*G+(.47-.21*W)*V:(.92-.2*W)*K+.51*ee+.3*G+.075*V)}i+=(t?3.35:6.2)+1.65*s()}De(e,t?3600:1370);const m=q(n,3),w=z(8420,1.6);for(let _=0;_<e.length;_++)e[_]+=.059*w(m()-.5);const x=q(n,-1);for(const _ of o){const b=z(5600+900*x(),28),y=Math.round(_*C);for(let A=y;A<Math.min(e.length,y+C*.38);A++){const S=(A-y)/C;e[A]+=.29*Math.sin(Math.PI*S/.38)**2*b(x()-.5)}}}const vt={fan:pt,typing:bt,rain:gt,traffic:_t};function yt(e,n,t){const s=new Float32Array(n);return e!=="clean"&&vt[e](s,t),s}const vn=["fan","typing","rain","traffic","clean"],en=731;function wt({scene:e,seed:n,renderer:t}){if(t!=="recorded")return[];switch(e){case"fan":return[n%2?"desk":"laptop"];case"rain":return[n%2?"shower":"window","drop","drip"];case"typing":return["key","switch","space","return"];case"traffic":return["road",n%2?"pass":"engine","brake"];case"clean":return[]}}function $e(e,n,t){const s=n*48,r=e.length-s;let l=t*r;return(d=1)=>{const f=Math.floor(l),c=l-f,o=h=>e[h]*(1-c)+(e[h+1]??e[s])*c;let i=o(f+s);if(f>=r-s){const h=f-(r-s),v=(h+c)/s*Math.PI/2;i=i*Math.cos(v)+o(h)*Math.sin(v)}return l=(l+d)%r,i}}function kt(e,n,t){let s=n.seed;const r=()=>(s=Math.imul(s,1664525)+1013904223>>>0,s/4294967296),l=new Float32Array(e),d=e/C,f=n.seed%2;function c(o,i,h,v=1,m=0){const w=Math.round(i*C);for(let x=Math.max(0,-w);x+w<e&&x*v<o.length-1;x++){const _=x*v,b=Math.floor(_),y=m?Math.min(1,_/m,(o.length-1-_)/m):1;l[w+x]+=y*h*(o[b]+(o[b+1]-o[b])*(_-b))}}if(n.scene==="fan"){const o=$e(f?t.desk:t.laptop,450,r());let i=0;const h=.65+r()*.6;for(let v=0;v<e;v++){const m=Math.sin(v/C*h);i+=.09*(r()-.5-i),l[v]=o(1+.016*m)*(1+.08*m)+i*.12}}else if(n.scene==="typing"){let o=n.seed;for(let h=0;h<e;h++)o=Math.imul(o,22695477)+1>>>0,l[h]=(o/4294967296-.5)*.001;let i=.045;for(;i<d;){const h=3+Math.floor(r()*(f?10:6));for(let v=0;v<h&&i<d;v++){const m=v===h-1?r()<.35?"return":"space":r()<(f?.75:.25)?"key":"switch",w=t[m],x=Math.floor(w.length*.46),_=.9+.21*r(),b=.5+.5*r();c(w.subarray(0,x),i,b,_,C*.002),c(w.subarray(x),i+.032+r()*.054,b*.86,_,C*.002),i+=(f?.076:.11)+.096*r()}i+=.19+.48*r()}}else if(n.scene==="rain"){const o=$e(f?t.shower:t.window,600,r());for(let i=0;i<e;i++)l[i]=o()*(.88+.12*Math.sin(i/C*1.5));for(let i=r()*.2;i<d;i+=(.07+r()*.28)*(1+.5*Math.sin(i)))c(r()<.5?t.drip:t.drop,i,(f?.32:.65)*(.35+r()),.75+r()*.55)}else if(n.scene==="traffic"){const o=$e(t.road,650,r());for(let i=0;i<e;i++)l[i]=o()*.42;for(let i=-.72+r()*.8;i<d;i+=(f?3.4:6)+r()*1.6)c(f?t.pass:t.engine,i,.69+r()*.25,.9+.2*r()),r()<.5&&c(t.brake,i+(f?2.45:4.9),.21,.87+r()*.2)}return l}function Mt(e,n){const t=[],s=C/50;let r=0;for(let i=0;i<e.length;i+=s){let h=0,v=0;const m=Math.min(e.length,i+s);for(let x=i;x<m;x++)h+=e[x]**2,v+=n[x]**2;const w=h/(m-i);r=Math.max(r,w),t.push({voice:h,background:v,power:w,size:m-i})}const l=Math.max(1e-7,r*10**-3.5);let d=0,f=0,c=0,o=0;for(const i of t)i.power>=l?(d+=i.voice,f+=i.background):(c+=i.background,o+=i.size);return{voice:d,background:f,pauseRms:o?Math.sqrt(c/o):null}}function xt(e,n,t){const{scene:s,seed:r,snr:l,renderer:d}=n,f={samples:e,noise:null,gain:1,noiseGain:0,achieved:null,peak:0};if(s==="clean"||!e.length)return f;const c=d==="legacy",o=d==="recorded"?kt(e.length,n,t):(c?mt:yt)(s,e.length,r),i=Mt(e,o);if(!i.voice||!i.background)return f;const h=S=>S.reduce((R,O)=>R+O*O,0),v=c?h(e)/h(o):i.voice/i.background,m=Math.sqrt(v)*10**(-l/20),w=new Float32Array(e.length);let x=0,_=0;for(let S=0;S<w.length;S++){const R=o[S]*m;w[S]=e[S]+R,x=Math.max(x,Math.abs(w[S])),_=Math.max(_,Math.abs(R))}const b=c?x:Math.max(x,_),y=b>.95?.95/b:1;for(let S=0;S<w.length;S++)w[S]*=y,o[S]*=m*y;const A=10*Math.log10(i.voice/(i.background*m**2));return{samples:w,noise:o,gain:y,noiseGain:m,achieved:A,peak:x*y}}const At=[{id:"en-us",language:"English (US)",voice:"Heart",model:"Kokoro 82M",text:"The coffee shop on the corner just opened. Want to grab a table by the window before it gets busy?"},{id:"es",language:"Español",voice:"Alex",model:"Kokoro 82M",text:"Acabo de llegar a la estación. Te espero junto a la entrada principal, donde venden flores."},{id:"pt-br",language:"Português (Brasil)",voice:"Dora",model:"Kokoro 82M",text:"Hoje eu acordei bem cedo e fui caminhar na praia. O sol estava nascendo atrás das montanhas."},{id:"fr",language:"Français",voice:"Siwis",model:"Kokoro 82M",text:"Il reste encore un peu de temps avant le concert. On peut faire un tour dans le quartier si tu veux."},{id:"it",language:"Italiano",voice:"Nicola",model:"Kokoro 82M",text:"Ho preparato la cena per tutti. Se passi dal mercato, puoi prendere del pane fresco e qualche pomodoro?"},{id:"ja",language:"日本語",voice:"Alpha",model:"Kokoro 82M",text:"明日は天気がよさそうですね。少し早く起きて、海まで散歩に行きませんか。"},{id:"zh",language:"普通话",voice:"Xiaobei",model:"Kokoro 82M",text:"我在公园里发现了一条小路，沿着小路一直走，就能看到一座漂亮的小桥。"},{id:"hi",language:"हिन्दी",voice:"Omega",model:"Kokoro 82M",text:"आज मेरे भाई का जन्मदिन है। हम सब मिलकर उसके लिए गाना गाने वाले हैं।"},{id:"en-gb",language:"English (UK)",voice:"George",model:"Kokoro 82M",text:"The train leaves in about twenty minutes. We've got just enough time to pick up the tickets and find our platform."}],St=[{id:"es-mx",language:"Español (México)",voice:"Regina",text:"¿Me escuchas bien? Estoy saliendo de la oficina. Si quieres, nos vemos en la cafetería de siempre."},{id:"es-es",language:"Español (España)",voice:"Iker",text:"¿Te acuerdas de aquel viaje a la montaña? Salimos muy temprano y vimos amanecer desde el tren."},{id:"de",language:"Deutsch",voice:"Anton",text:"Der Bus kommt in fünf Minuten. Wenn wir uns beeilen, schaffen wir es noch rechtzeitig zum Bahnhof."},{id:"demo",language:"English",voice:"Phonon",text:"Can you hear the fan in the background? Switch between the two tracks, and listen to the quiet spaces between my words."}],ue=[...At,...St.map(e=>({...e,model:"Gradium Phonon 40M"}))];function Tt(){const e=new URLSearchParams(location.search).get("voice"),n=ue.find(t=>t.id===e);if(n)return n;for(const t of navigator.languages){const s=t.toLowerCase(),r=ue.find(l=>l.id===s)??ue.find(l=>l.id.split("-")[0]===s.split("-")[0]);if(r)return r}return ue[0]}async function nn(e){const n=await new OfflineAudioContext(1,1,C).decodeAudioData(e),t=new Float32Array(n.length);for(let s=0;s<n.numberOfChannels;s++){const r=n.getChannelData(s);for(let l=0;l<r.length;l++)t[l]+=r[l]/n.numberOfChannels}return t}function Ft(e){const n=P(Tt().id),t=B(()=>ue.find(T=>T.id===n.value)??ue[0]),s=new URLSearchParams(location.search),r=P(vn.find(T=>T===s.get("scene"))??"fan"),l=Number(s.get("snr")||"6"),d=P(l>=-6&&l<=24?Math.round(l*2)/2:6),f=Number(s.get("seed")||en),c=P(Number.isInteger(f)&&f>=1&&f<=999999?f:en),o=s.get("mix"),i=P(o==="legacy"||o==="synthetic"?o:"recorded"),h=P(!1),v=le(null),m=P(null),w=le(),x=le(null),_=le(null),b=P("loading"),y=le({type:"starting"}),A=ht(x,_,v),S=new Map;let R,O,N="";function H(){if(w.value)return;const T=new URL(location.href);T.searchParams.set("voice",n.value),T.searchParams.set("scene",r.value),T.searchParams.set("snr",String(d.value)),T.searchParams.set("seed",String(c.value)),T.searchParams.set("mix",h.value?"synthetic":i.value),history.replaceState(history.state,"",T)}async function j(T,W){const L=S.get(T);if(L)return L;const $=await fetch(new URL(T,document.baseURI),{signal:W});if(!$.ok)throw new Error("Sample unavailable");const K=await nn(await $.arrayBuffer());return W.throwIfAborted(),S.set(T,K),K}async function I(){R?.abort(),O?.abort();const T=R=new AbortController,{signal:W}=T,L=w.value,$=t.value.id,K=!L&&N===$?A.position.value:0;A.stopPlayback(K),b.value="decoding",y.value={type:"idle"},x.value=_.value=v.value=null,m.value=null,h.value=!1;const ee={scene:r.value,snr:d.value,seed:c.value,renderer:i.value};try{const G=L?await nn(await L.arrayBuffer()):await j(`audio/${$}.wav`,W);if(W.aborted)return;let V=G;if(!L){const oe={};try{await Promise.all(wt(ee).map(async Q=>{oe[Q]=await j(`noise/${Q}.flac`,W)}))}catch{if(W.aborted)return;h.value=!0,ee.renderer="synthetic"}if(W.aborted)return;const J=xt(G,ee,oe);V=J.samples,v.value=J.noise,m.value=J.achieved,H()}x.value={samples:V,sampleRate:C},N=L?"":$,b.value="ready",A.resetTimeline(V.length/C,K),X()}catch(G){if(W.aborted)return;b.value="unavailable",y.value={type:L?"decodeFailed":"sampleUnavailable"},console.warn(bn(G))}}async function X(){if(!x.value)return;O?.abort(),O=new AbortController;const{signal:T}=O;A.stopPlayback(A.position.value);const{samples:W,sampleRate:L}=x.value,{backend:$,attenuationDb:K,vadThreshold:ee,lookahead:G}=e;_.value=null,$!=="rnnoise"&&(y.value={type:"loadingModel",engine:$});try{let V;if($==="rnnoise"||$==="hush"){const J=$==="hush"?await Ie($):null;if(T.aborted)return;const Q=performance.now();_.value=J?nt(W,L,K,J):et(W,L,K,ee,G),V=performance.now()-Q}else{const J=ne=>{T.aborted||(y.value={type:"processing",percent:ne})},Q=$==="voice-isolator"?await Un(W,T,J):await ft($,W,T,J);if(T.aborted)return;_.value=Q.output,V=Q.elapsed}const oe=W.length/L*1e3/Math.max(.1,V);y.value={type:"processed",elapsed:V,speed:oe}}catch(V){T.aborted||(y.value={type:"processingFailed",error:V})}}return re([n,r,d,c,i,w],()=>{I()}),re(e,()=>{X()}),ke(()=>{R?.abort(),O?.abort()}),{voiceId:n,voice:t,scene:r,level:d,seed:c,renderer:i,noise:v,achieved:m,fallback:h,localFile:w,clip:x,denoised:_,clipStatus:b,processStatus:y,loadClip:I,...A}}function Rt(e,n,t){const s=new DataView(new ArrayBuffer(44+n.length*2));function r(d,f){for(let c=0;c<f.length;c++)s.setUint8(d+c,f.charCodeAt(c))}r(0,"RIFF"),s.setUint32(4,s.byteLength-8,!0),r(8,"WAVEfmt "),s.setUint32(16,16,!0),s.setUint16(20,1,!0),s.setUint16(22,1,!0),s.setUint32(24,e.sampleRate,!0),s.setUint32(28,e.sampleRate*2,!0),s.setUint16(32,2,!0),s.setUint16(34,16,!0),r(36,"data"),s.setUint32(40,s.byteLength-44,!0),n.forEach((d,f)=>{s.setInt16(44+f*2,Math.min(32767,Math.max(-32768,Math.round(d*32768))),!0)});const l=document.createElement("a");l.href=URL.createObjectURL(new Blob([s],{type:"audio/wav"})),l.download=t.replace(/\.[^.]*$/,"")+"-denoised.wav",l.click(),setTimeout(()=>URL.revokeObjectURL(l.href),1e3)}const tn={"Isolator busy":"isolatorBusy","Isolator duration":"isolatorDuration","Cannot start ONNX Runtime":"onnxStartup","Inference fell behind. Try FastEnhancer tiny or RNNoise.":"inferenceBehind","Unexpected FastEnhancer input":"unexpectedEnhancerInput","Invalid model output":"invalidModelOutput"};function Pe(e){if(e instanceof gn)return g("studio.diagnostics.downloadModel",{file:e.file});const n=bn(e);return Object.hasOwn(tn,n)?g(`studio.diagnostics.${tn[n]}`):n}const Ct=`(() => {
  const wasm = wasm_bindgen;
  class EnhancerStream {
    constructor(port, status) {
      this.port = port;
      this.status = status;
      port.onmessage = ({ data }) => {
        if (data.hop) {
          this.frame = new Float32Array(data.hop);
          status.postMessage({ type: "ready" });
          return;
        }
        this.pending--;
        for (const sample of data) {
          this.ring[(this.read + this.available++) % this.ring.length] = sample;
        }
      };
    }
    port;
    status;
    frame = new Float32Array(0);
    filled = 0;
    pending = 0;
    ring = new Float32Array(8192);
    read = 0;
    available = 0;
    playing = false;
    failed = false;
    process(input, output) {
      const hop = this.frame.length;
      if (!hop || this.failed) return;
      for (const sample of input) {
        this.frame[this.filled++] = sample;
        if (this.filled === hop) {
          if (this.available + (this.pending + 1) * hop > this.ring.length) {
            this.failed = true;
            this.status.postMessage({ type: "error", message: "Inference fell behind. Try FastEnhancer tiny or RNNoise." });
            return;
          }
          this.port.postMessage(this.frame);
          this.pending++;
          this.filled = 0;
        }
      }
      if (this.available >= 3 * hop) this.playing = true;
      if (this.available < output.length) this.playing = false;
      if (!this.playing) return;
      for (let i = 0; i < output.length; i++) {
        output[i] = this.ring[this.read];
        this.read = (this.read + 1) % this.ring.length;
      }
      this.available -= output.length;
    }
  }
  class NnnoiselessProcessor extends AudioWorkletProcessor {
    denoiser = null;
    hush = null;
    enhancer;
    bypass = false;
    blockCount = 0;
    constructor() {
      super();
      this.port.onmessage = (event) => {
        const msg = event.data;
        try {
          switch (msg.type) {
            case "enhancer":
              this.enhancer = new EnhancerStream(msg.port, this.port);
              break;
            case "init": {
              wasm.initSync({ module: msg.module });
              if (msg.backend === "hush") {
                this.hush = wasm.HushDenoiser.fromModelBytes(
                  new Uint8Array(msg.modelBytes),
                  msg.attenuationDb ?? 0
                );
                if (sampleRate !== this.hush.sampleRate) {
                  throw new Error(
                    \`Hush requires a 16 kHz AudioContext, got \${sampleRate} Hz\`
                  );
                }
              } else {
                this.denoiser = wasm.Denoiser.withSettings(
                  msg.attenuationDb ?? 0,
                  msg.vadThreshold ?? 0,
                  0
                  // lookahead adds latency; keep the live path as tight as possible
                );
              }
              const active = this.hush ?? this.denoiser;
              this.port.postMessage({
                type: "ready",
                latencySamples: active?.latencySamples ?? 0,
                // \`sampleRate\` is a global in the worklet scope.
                sampleRate,
                backend: msg.backend ?? "rnnoise"
              });
              break;
            }
            case "bypass":
              this.bypass = Boolean(msg.value);
              break;
            case "attenuation":
              if (this.hush) this.hush.setAttenuationLimitDb(msg.value);
              else this.denoiser?.setAttenuationLimitDb(msg.value);
              break;
            case "vadThreshold":
              this.denoiser?.setVadThreshold(msg.value);
              break;
            case "reset":
              if (this.hush) this.hush.reset();
              else this.denoiser?.reset();
              break;
            default:
              break;
          }
        } catch (err) {
          this.port.postMessage({ type: "error", message: String(err) });
        }
      };
    }
    process(inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return true;
      const outChannel = output[0];
      const inChannel = input && input.length > 0 ? input[0] : null;
      if (!inChannel) {
        outChannel.fill(0);
        return true;
      }
      if (this.enhancer) {
        this.enhancer.process(inChannel, outChannel);
        if (this.bypass) outChannel.set(inChannel);
        if ((++this.blockCount & 15) === 0) {
          let peak = 0;
          for (const sample of outChannel) peak = Math.max(peak, Math.abs(sample));
          this.port.postMessage({ type: "vad", value: peak });
        }
        return true;
      }
      if (!this.denoiser && !this.hush) return true;
      if (this.bypass) {
        outChannel.set(inChannel);
        return true;
      }
      const denoised = this.hush ? this.hush.push(inChannel) : this.denoiser.push(inChannel);
      if (denoised.length < outChannel.length) {
        outChannel.fill(0);
      }
      outChannel.set(denoised.subarray(0, outChannel.length));
      for (let ch = 1; ch < output.length; ch += 1) {
        output[ch].set(outChannel);
      }
      this.blockCount += 1;
      if ((this.blockCount & 3) === 0) {
        const value = this.hush ? Math.max(0, Math.min(1, (this.hush.lsnrDb + 15) / 50)) : this.denoiser.vad;
        this.port.postMessage({ type: "vad", value });
      }
      return true;
    }
  }
  registerProcessor("nnnoiseless-denoiser", NnnoiselessProcessor);
})();
`,Et=`let wasm_bindgen = (function(exports) {
    let script_src;
    if (typeof document !== 'undefined' && document.currentScript !== null) {
        script_src = new URL(document.currentScript.src, location.href).toString();
    }

    /**
     * Streaming denoiser for live audio.
     *
     * Push whatever block size the audio graph hands you; pull back whatever is ready. Output
     * lags input by one 10ms frame plus any lookahead, so the first call or two return fewer
     * samples than they were given.
     *
     * \`\`\`js
     * const denoiser = new Denoiser();
     * denoiser.setAttenuationLimitDb(12);
     * const out = denoiser.push(inputBlock); // Float32Array, may be shorter than the input
     * \`\`\`
     */
    class Denoiser {
        static __wrap(ptr) {
            const obj = Object.create(Denoiser.prototype);
            obj.__wbg_ptr = ptr;
            DenoiserFinalization.register(obj, obj.__wbg_ptr, obj);
            return obj;
        }
        __destroy_into_raw() {
            const ptr = this.__wbg_ptr;
            this.__wbg_ptr = 0;
            DenoiserFinalization.unregister(this);
            return ptr;
        }
        free() {
            const ptr = this.__destroy_into_raw();
            wasm.__wbg_denoiser_free(ptr, 0);
        }
        /**
         * The instruction set the kernels were compiled for, as a string.
         * @returns {string}
         */
        get activeIsa() {
            let deferred1_0;
            let deferred1_1;
            try {
                const ret = wasm.denoiser_activeIsa(this.__wbg_ptr);
                deferred1_0 = ret[0];
                deferred1_1 = ret[1];
                return getStringFromWasm0(ret[0], ret[1]);
            } finally {
                wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
            }
        }
        /**
         * The number of samples in one processing frame (480, i.e. 10ms at 48kHz).
         * @returns {number}
         */
        get frameSize() {
            const ret = wasm.denoiser_frameSize(this.__wbg_ptr);
            return ret >>> 0;
        }
        /**
         * How many samples of delay this configuration introduces.
         * @returns {number}
         */
        get latencySamples() {
            const ret = wasm.denoiser_latencySamples(this.__wbg_ptr);
            return ret >>> 0;
        }
        /**
         * Creates a denoiser for 48kHz mono audio.
         *
         * Ask for a 48kHz \`AudioContext\` (\`new AudioContext({ sampleRate: 48000 })\`) so that no
         * resampling is needed in the live path.
         */
        constructor() {
            const ret = wasm.denoiser_new();
            this.__wbg_ptr = ret;
            DenoiserFinalization.register(this, this.__wbg_ptr, this);
            return this;
        }
        /**
         * Feeds samples in and returns whatever output is ready.
         *
         * The returned array is usually the same length as the input, but is shorter while the
         * denoiser is filling its delay line.
         * @param {Float32Array} input
         * @returns {Float32Array}
         */
        push(input) {
            const ptr0 = passArrayF32ToWasm0(input, wasm.__wbindgen_malloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.denoiser_push(this.__wbg_ptr, ptr0, len0);
            var v2 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
            return v2;
        }
        /**
         * Forgets all history.
         */
        reset() {
            wasm.denoiser_reset(this.__wbg_ptr);
        }
        /**
         * Caps how far any band may be attenuated. \`0\` removes the cap.
         * @param {number} db
         */
        setAttenuationLimitDb(db) {
            wasm.denoiser_setAttenuationLimitDb(this.__wbg_ptr, db);
        }
        /**
         * Gates frames whose speech probability is below \`threshold\`. \`0\` disables gating.
         * @param {number} threshold
         */
        setVadThreshold(threshold) {
            wasm.denoiser_setVadThreshold(this.__wbg_ptr, threshold);
        }
        /**
         * Probability that the most recently emitted frame contained speech, in \`0..=1\`.
         * @returns {number}
         */
        get vad() {
            const ret = wasm.denoiser_vad(this.__wbg_ptr);
            return ret;
        }
        /**
         * Creates a denoiser with the tuning knobs set up front.
         *
         * \`attenuation_limit_db\` of \`0\` means unlimited suppression; \`vad_threshold\` of \`0\`
         * disables gating.
         * @param {number} attenuation_limit_db
         * @param {number} vad_threshold
         * @param {number} lookahead
         * @returns {Denoiser}
         */
        static withSettings(attenuation_limit_db, vad_threshold, lookahead) {
            const ret = wasm.denoiser_withSettings(attenuation_limit_db, vad_threshold, lookahead);
            return Denoiser.__wrap(ret);
        }
    }
    if (Symbol.dispose) Denoiser.prototype[Symbol.dispose] = Denoiser.prototype.free;
    exports.Denoiser = Denoiser;

    /**
     * Streaming Hush denoiser for normalized 16 kHz mono audio.
     *
     * Construct it with [\`HushDenoiser::from_model_bytes\`]. The model bundle is
     * the \`advanced_dfnet16k_model_best_onnx.tar.gz\` artifact from Hush and must
     * be supplied by the caller so it does not get silently embedded in every
     * WebAssembly build.
     */
    class HushDenoiser {
        static __wrap(ptr) {
            const obj = Object.create(HushDenoiser.prototype);
            obj.__wbg_ptr = ptr;
            HushDenoiserFinalization.register(obj, obj.__wbg_ptr, obj);
            return obj;
        }
        __destroy_into_raw() {
            const ptr = this.__wbg_ptr;
            this.__wbg_ptr = 0;
            HushDenoiserFinalization.unregister(this);
            return ptr;
        }
        free() {
            const ptr = this.__destroy_into_raw();
            wasm.__wbg_hushdenoiser_free(ptr, 0);
        }
        /**
         * Finishes the current finite stream and returns all remaining output.
         *
         * A partial input frame is padded with zeroes, then one synthesis-delay
         * frame is processed to release the final real audio. Samples belonging
         * only to the padding are omitted. The denoiser is reset before this
         * method returns, so the next call to [\`Self::push\`] starts a new stream.
         * Calling \`finish()\` with no input returns an empty array after resetting
         * the session.
         * @returns {Float32Array}
         */
        finish() {
            const ret = wasm.hushdenoiser_finish(this.__wbg_ptr);
            if (ret[3]) {
                throw takeFromExternrefTable0(ret[2]);
            }
            var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
            return v1;
        }
        /**
         * Hush's streaming frame size, 160 samples.
         * @returns {number}
         */
        get frameSize() {
            const ret = wasm.hushdenoiser_frameSize(this.__wbg_ptr);
            return ret >>> 0;
        }
        /**
         * Builds a Hush denoiser from an ONNX model bundle held in memory.
         * @param {Uint8Array} model_bytes
         * @param {number} attenuation_limit_db
         * @returns {HushDenoiser}
         */
        static fromModelBytes(model_bytes, attenuation_limit_db) {
            const ptr0 = passArray8ToWasm0(model_bytes, wasm.__wbindgen_malloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.hushdenoiser_fromModelBytes(ptr0, len0, attenuation_limit_db);
            if (ret[2]) {
                throw takeFromExternrefTable0(ret[1]);
            }
            return HushDenoiser.__wrap(ret[0]);
        }
        /**
         * Hush's documented algorithmic delay in samples.
         *
         * The streaming adapter aligns frames using Hush's shorter synthesis
         * delay; this getter intentionally reports the model-level latency.
         * @returns {number}
         */
        get latencySamples() {
            const ret = wasm.hushdenoiser_latencySamples(this.__wbg_ptr);
            return ret >>> 0;
        }
        /**
         * Local-SNR estimate in decibels from the most recently emitted frame.
         * @returns {number}
         */
        get lsnrDb() {
            const ret = wasm.hushdenoiser_lsnrDb(this.__wbg_ptr);
            return ret;
        }
        /**
         * Feeds normalized samples in and returns whatever output is ready.
         * @param {Float32Array} input
         * @returns {Float32Array}
         */
        push(input) {
            const ptr0 = passArrayF32ToWasm0(input, wasm.__wbindgen_malloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.hushdenoiser_push(this.__wbg_ptr, ptr0, len0);
            if (ret[3]) {
                throw takeFromExternrefTable0(ret[2]);
            }
            var v2 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
            return v2;
        }
        /**
         * Forgets all Hush recurrent, spectral, and overlap-add history.
         */
        reset() {
            const ret = wasm.hushdenoiser_reset(this.__wbg_ptr);
            if (ret[1]) {
                throw takeFromExternrefTable0(ret[0]);
            }
        }
        /**
         * Hush's sample rate, 16 kHz.
         * @returns {number}
         */
        get sampleRate() {
            const ret = wasm.hushdenoiser_sampleRate(this.__wbg_ptr);
            return ret >>> 0;
        }
        /**
         * Changes the maximum attenuation and resets the stream's processing history.
         * @param {number} db
         */
        setAttenuationLimitDb(db) {
            const ret = wasm.hushdenoiser_setAttenuationLimitDb(this.__wbg_ptr, db);
            if (ret[1]) {
                throw takeFromExternrefTable0(ret[0]);
            }
        }
    }
    if (Symbol.dispose) HushDenoiser.prototype[Symbol.dispose] = HushDenoiser.prototype.free;
    exports.HushDenoiser = HushDenoiser;

    /**
     * The instruction set the kernels were compiled for.
     * @returns {string}
     */
    function activeIsa() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.activeIsa();
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    exports.activeIsa = activeIsa;

    /**
     * Denoises a complete buffer, resampling to 48kHz and back if necessary.
     *
     * This is the one to use for a decoded \`AudioBuffer\`: it returns a buffer the same length as
     * the input, at the same sample rate, with the algorithm's latency already compensated for.
     *
     * \`attenuation_limit_db\` of \`0\` means unlimited suppression; \`vad_threshold\` of \`0\` disables
     * gating.
     * @param {Float32Array} samples
     * @param {number} sample_rate
     * @param {number} attenuation_limit_db
     * @param {number} vad_threshold
     * @param {number} lookahead
     * @returns {Float32Array}
     */
    function denoiseBuffer(samples, sample_rate, attenuation_limit_db, vad_threshold, lookahead) {
        const ptr0 = passArrayF32ToWasm0(samples, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.denoiseBuffer(ptr0, len0, sample_rate, attenuation_limit_db, vad_threshold, lookahead);
        var v2 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v2;
    }
    exports.denoiseBuffer = denoiseBuffer;

    /**
     * Denoises a complete normalized audio buffer with Hush.
     *
     * The model always runs at 16 kHz. Other input rates are resampled to 16 kHz
     * and the result is resampled back to the original rate. The returned buffer
     * has the same length as \`samples\`.
     * @param {Float32Array} samples
     * @param {number} sample_rate
     * @param {number} attenuation_limit_db
     * @param {Uint8Array} model_bytes
     * @returns {Float32Array}
     */
    function denoiseHushBuffer(samples, sample_rate, attenuation_limit_db, model_bytes) {
        const ptr0 = passArrayF32ToWasm0(samples, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passArray8ToWasm0(model_bytes, wasm.__wbindgen_malloc);
        const len1 = WASM_VECTOR_LEN;
        const ret = wasm.denoiseHushBuffer(ptr0, len0, sample_rate, attenuation_limit_db, ptr1, len1);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v3 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v3;
    }
    exports.denoiseHushBuffer = denoiseHushBuffer;

    /**
     * The crate version, so a page can show what it is running.
     * @returns {string}
     */
    function version() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.version();
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    exports.version = version;
    function __wbg_get_imports() {
        const import0 = {
            __proto__: null,
            __wbg___wbindgen_is_function_1ff95bcc5517c252: function(arg0) {
                const ret = typeof(arg0) === 'function';
                return ret;
            },
            __wbg___wbindgen_is_object_a27215656b807791: function(arg0) {
                const val = arg0;
                const ret = typeof(val) === 'object' && val !== null;
                return ret;
            },
            __wbg___wbindgen_is_string_ea5e6cc2e4141dfe: function(arg0) {
                const ret = typeof(arg0) === 'string';
                return ret;
            },
            __wbg___wbindgen_is_undefined_c05833b95a3cf397: function(arg0) {
                const ret = arg0 === undefined;
                return ret;
            },
            __wbg___wbindgen_throw_344f42d3211c4765: function(arg0, arg1) {
                throw new Error(getStringFromWasm0(arg0, arg1));
            },
            __wbg_call_a6e5c5dce5018821: function() { return handleError(function (arg0, arg1, arg2) {
                const ret = arg0.call(arg1, arg2);
                return ret;
            }, arguments); },
            __wbg_crypto_38df2bab126b63dc: function(arg0) {
                const ret = arg0.crypto;
                return ret;
            },
            __wbg_getRandomValues_c44a50d8cfdaebeb: function() { return handleError(function (arg0, arg1) {
                arg0.getRandomValues(arg1);
            }, arguments); },
            __wbg_length_1f0964f4a5e2c6d8: function(arg0) {
                const ret = arg0.length;
                return ret;
            },
            __wbg_msCrypto_bd5a034af96bcba6: function(arg0) {
                const ret = arg0.msCrypto;
                return ret;
            },
            __wbg_new_with_length_e6785c33c8e4cce8: function(arg0) {
                const ret = new Uint8Array(arg0 >>> 0);
                return ret;
            },
            __wbg_node_84ea875411254db1: function(arg0) {
                const ret = arg0.node;
                return ret;
            },
            __wbg_process_44c7a14e11e9f69e: function(arg0) {
                const ret = arg0.process;
                return ret;
            },
            __wbg_prototypesetcall_4770620bbe4688a0: function(arg0, arg1, arg2) {
                Uint8Array.prototype.set.call(getArrayU8FromWasm0(arg0, arg1), arg2);
            },
            __wbg_randomFillSync_6c25eac9869eb53c: function() { return handleError(function (arg0, arg1) {
                arg0.randomFillSync(arg1);
            }, arguments); },
            __wbg_require_b4edbdcf3e2a1ef0: function() { return handleError(function () {
                const ret = module.require;
                return ret;
            }, arguments); },
            __wbg_static_accessor_GLOBAL_4ef717fb391d88b7: function() {
                const ret = typeof global === 'undefined' ? null : global;
                return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
            },
            __wbg_static_accessor_GLOBAL_THIS_8d1badc68b5a74f4: function() {
                const ret = typeof globalThis === 'undefined' ? null : globalThis;
                return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
            },
            __wbg_static_accessor_SELF_146583524fe1469b: function() {
                const ret = typeof self === 'undefined' ? null : self;
                return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
            },
            __wbg_static_accessor_WINDOW_f2829a2234d7819e: function() {
                const ret = typeof window === 'undefined' ? null : window;
                return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
            },
            __wbg_subarray_3ed232c8a6baee09: function(arg0, arg1, arg2) {
                const ret = arg0.subarray(arg1 >>> 0, arg2 >>> 0);
                return ret;
            },
            __wbg_versions_276b2795b1c6a219: function(arg0) {
                const ret = arg0.versions;
                return ret;
            },
            __wbindgen_cast_0000000000000001: function(arg0, arg1) {
                // Cast intrinsic for \`Ref(Slice(U8)) -> NamedExternref("Uint8Array")\`.
                const ret = getArrayU8FromWasm0(arg0, arg1);
                return ret;
            },
            __wbindgen_cast_0000000000000002: function(arg0, arg1) {
                // Cast intrinsic for \`Ref(String) -> Externref\`.
                const ret = getStringFromWasm0(arg0, arg1);
                return ret;
            },
            __wbindgen_init_externref_table: function() {
                const table = wasm.__wbindgen_externrefs;
                const offset = table.grow(4);
                table.set(0, undefined);
                table.set(offset + 0, undefined);
                table.set(offset + 1, null);
                table.set(offset + 2, true);
                table.set(offset + 3, false);
            },
        };
        return {
            __proto__: null,
            "./nnnoiseless_bg.js": import0,
        };
    }

    const DenoiserFinalization = (typeof FinalizationRegistry === 'undefined')
        ? { register: () => {}, unregister: () => {} }
        : new FinalizationRegistry(ptr => wasm.__wbg_denoiser_free(ptr, 1));
    const HushDenoiserFinalization = (typeof FinalizationRegistry === 'undefined')
        ? { register: () => {}, unregister: () => {} }
        : new FinalizationRegistry(ptr => wasm.__wbg_hushdenoiser_free(ptr, 1));

    function addToExternrefTable0(obj) {
        const idx = wasm.__externref_table_alloc();
        wasm.__wbindgen_externrefs.set(idx, obj);
        return idx;
    }

    function getArrayF32FromWasm0(ptr, len) {
        ptr = ptr >>> 0;
        return getFloat32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
    }

    function getArrayU8FromWasm0(ptr, len) {
        ptr = ptr >>> 0;
        return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
    }

    let cachedFloat32ArrayMemory0 = null;
    function getFloat32ArrayMemory0() {
        if (cachedFloat32ArrayMemory0 === null || cachedFloat32ArrayMemory0.byteLength === 0) {
            cachedFloat32ArrayMemory0 = new Float32Array(wasm.memory.buffer);
        }
        return cachedFloat32ArrayMemory0;
    }

    function getStringFromWasm0(ptr, len) {
        return decodeText(ptr >>> 0, len);
    }

    let cachedUint8ArrayMemory0 = null;
    function getUint8ArrayMemory0() {
        if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
            cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
        }
        return cachedUint8ArrayMemory0;
    }

    function handleError(f, args) {
        try {
            return f.apply(this, args);
        } catch (e) {
            const idx = addToExternrefTable0(e);
            wasm.__wbindgen_exn_store(idx);
        }
    }

    function isLikeNone(x) {
        return x === undefined || x === null;
    }

    function passArray8ToWasm0(arg, malloc) {
        const ptr = malloc(arg.length * 1, 1) >>> 0;
        getUint8ArrayMemory0().set(arg, ptr / 1);
        WASM_VECTOR_LEN = arg.length;
        return ptr;
    }

    function passArrayF32ToWasm0(arg, malloc) {
        const ptr = malloc(arg.length * 4, 4) >>> 0;
        getFloat32ArrayMemory0().set(arg, ptr / 4);
        WASM_VECTOR_LEN = arg.length;
        return ptr;
    }

    function takeFromExternrefTable0(idx) {
        const value = wasm.__wbindgen_externrefs.get(idx);
        wasm.__externref_table_dealloc(idx);
        return value;
    }

    let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true });
    cachedTextDecoder.decode();
    function decodeText(ptr, len) {
        return cachedTextDecoder.decode(getUint8ArrayMemory0().subarray(ptr, ptr + len));
    }

    let WASM_VECTOR_LEN = 0;

    let wasmModule, wasmInstance, wasm;
    function __wbg_finalize_init(instance, module) {
        wasmInstance = instance;
        wasm = instance.exports;
        wasmModule = module;
        cachedFloat32ArrayMemory0 = null;
        cachedUint8ArrayMemory0 = null;
        wasm.__wbindgen_start();
        return wasm;
    }

    async function __wbg_load(module, imports) {
        if (typeof Response === 'function' && module instanceof Response) {
            if (typeof WebAssembly.instantiateStreaming === 'function') {
                try {
                    return await WebAssembly.instantiateStreaming(module, imports);
                } catch (e) {
                    const validResponse = module.ok && expectedResponseType(module.type);

                    if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                        console.warn("\`WebAssembly.instantiateStreaming\` failed because your server does not serve Wasm with \`application/wasm\` MIME type. Falling back to \`WebAssembly.instantiate\` which is slower. Original error:\\n", e);

                    } else { throw e; }
                }
            }

            const bytes = await module.arrayBuffer();
            return await WebAssembly.instantiate(bytes, imports);
        } else {
            const instance = await WebAssembly.instantiate(module, imports);

            if (instance instanceof WebAssembly.Instance) {
                return { instance, module };
            } else {
                return instance;
            }
        }

        function expectedResponseType(type) {
            switch (type) {
                case 'basic': case 'cors': case 'default': return true;
            }
            return false;
        }
    }

    function initSync(module) {
        if (wasm !== undefined) return wasm;


        if (module !== undefined) {
            if (Object.getPrototypeOf(module) === Object.prototype) {
                ({module} = module)
            } else {
                console.warn('using deprecated parameters for \`initSync()\`; pass a single object instead')
            }
        }

        const imports = __wbg_get_imports();
        if (!(module instanceof WebAssembly.Module)) {
            module = new WebAssembly.Module(module);
        }
        const instance = new WebAssembly.Instance(module, imports);
        return __wbg_finalize_init(instance, module);
    }

    async function __wbg_init(module_or_path) {
        if (wasm !== undefined) return wasm;


        if (module_or_path !== undefined) {
            if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
                ({module_or_path} = module_or_path)
            } else {
                console.warn('using deprecated parameters for the initialization function; pass a single object instead')
            }
        }

        if (module_or_path === undefined && script_src !== undefined) {
            module_or_path = script_src.replace(/\\.js$/, "_bg.wasm");
        }
        const imports = __wbg_get_imports();

        if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
            module_or_path = fetch(module_or_path);
        }

        const { instance, module } = await __wbg_load(await module_or_path, imports);

        return __wbg_finalize_init(instance, module);
    }

    return Object.assign(__wbg_init, { initSync }, exports);
})({ __proto__: null });
`,Dt=""+new URL("nnnoiseless_bg-C4S40Mrx.wasm",import.meta.url).href,Ut=48e3,Wt=16e3,Lt=`
const TextDecoder = globalThis.TextDecoder || class TextDecoder {
  decode(input = new Uint8Array()) {
    let text = '';
    for (let i = 0; i < input.length;) {
      const first = input[i++];
      let codePoint;
      let length;

      if (first < 0x80) {
        codePoint = first;
      } else if ((first & 0xe0) === 0xc0) {
        codePoint = first & 0x1f;
        length = 1;
      } else if ((first & 0xf0) === 0xe0) {
        codePoint = first & 0x0f;
        length = 2;
      } else if ((first & 0xf8) === 0xf0) {
        codePoint = first & 0x07;
        length = 3;
      } else {
        text += '\\ufffd';
        continue;
      }

      if (i + length > input.length) {
        text += '\\ufffd';
        break;
      }
      let valid = true;
      for (let j = 0; j < length; j += 1) {
        const next = input[i++];
        if ((next & 0xc0) !== 0x80) valid = false;
        codePoint = (codePoint << 6) | (next & 0x3f);
      }

      if (
        !valid ||
        (length === 1 && codePoint < 0x80) ||
        (length === 2 && codePoint < 0x800) ||
        (length === 3 && codePoint < 0x10000) ||
        codePoint > 0x10ffff ||
        (codePoint >= 0xd800 && codePoint <= 0xdfff)
      ) {
        text += '\\ufffd';
      } else {
        text += String.fromCodePoint(codePoint);
      }
    }
    return text;
  }
};
`;async function Bt(e){const n=new Blob([Lt,Et,`
`,Ct],{type:"application/javascript"}),t=URL.createObjectURL(n);try{await e.audioWorklet.addModule(t)}finally{URL.revokeObjectURL(t)}}function $t(e){const n=P("idle"),t=P(0),s=P(!1),r=le();let l;function d(){const c=l;if(l=void 0,c){const{ctx:o,stream:i,node:h,source:v,worker:m}=c;m?.terminate(),h&&(h.port.onmessage=null,h.port.close(),h.disconnect()),v?.disconnect(),i?.getTracks().forEach(w=>w.stop()),o&&o.state!=="closed"&&o.close()}n.value="idle",t.value=0}async function f(){const{backend:c}=e;if(l||c==="voice-isolator")return;const o={};l=o,r.value=void 0,n.value="starting";function i(h){l===o&&(d(),r.value={type:"unavailable",error:h})}try{const h=c==="rnnoise"?void 0:await Ie(c);if(l!==o)return;const v=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1}});if(l!==o){v.getTracks().forEach(_=>_.stop());return}o.stream=v;const m=o.ctx=new AudioContext({sampleRate:c==="hush"?Wt:Ut});if(await m.resume(),l!==o||(await Bt(m),l!==o))return;const w=o.node=new AudioWorkletNode(m,"nnnoiseless-denoiser",{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]});if(w.port.onmessage=({data:_})=>{l===o&&(_.type==="vad"?t.value=Math.max(0,Math.min(1,_.value)):_.type==="ready"?n.value="running":_.type==="error"&&i(_.message))},c==="rnnoise"||c==="hush"){const _=await(await fetch(Dt)).arrayBuffer();if(l!==o)return;const b=await WebAssembly.compile(_);if(l!==o)return;w.port.postMessage({type:"init",module:b,backend:c,modelBytes:h,attenuationDb:e.attenuationDb,vadThreshold:e.vadThreshold})}else{const _=o.worker=_n();_.onerror=A=>i(A.message||"Cannot start ONNX Runtime"),_.onmessage=({data:A})=>i(A.error);const{port1:b,port2:y}=new MessageChannel;w.port.postMessage({type:"enhancer",port:b},[b]),_.postMessage({bytes:h,port:y},[y])}(o.source=m.createMediaStreamSource(v)).connect(w),w.connect(m.destination),w.port.postMessage({type:"bypass",value:s.value})}catch(h){i(h)}}return re(()=>e.backend,()=>{l&&(d(),r.value={type:"backendChanged"})}),re([()=>e.attenuationDb,()=>e.vadThreshold],([c,o])=>{const i=l?.node?.port;i?.postMessage({type:"attenuation",value:c}),i?.postMessage({type:"vadThreshold",value:o})}),re(s,c=>{l?.node?.port.postMessage({type:"bypass",value:c})}),ke(d),{micStatus:n,micError:r,meter:t,bypass:s,startMic:f,stopMic:d}}const Pt=["aria-pressed","title"],Ot=me({__name:"EnginePicker",props:Oe({disabled:{type:Boolean}},{modelValue:{required:!0},modelModifiers:{}}),emits:["update:modelValue"],setup(e){const n=de(e,"modelValue"),t=P(!1),s=B(()=>(ln?[...ze.wasm,Ln]:[...ze.wasm]).map(d=>{const f=un(d),c=f==="rnnoise"||f==="hush",o=d.comparisonOnly?"ONNX Runtime · CPU":c?"WebAssembly":"FastEnhancer · ONNX",i=c||d.comparisonOnly?d.name:f,h=f==="hush"?"16 kHz":"48 kHz";return{value:f,order:c?0:d.comparisonOnly?2:1,size:d.mb,color:$n(d),badge:Bn(d),label:i+(f==="tono9"?" ★":""),group:t.value?void 0:o,detail:[t.value?o:"",h,g("frontier.delay",{value:d.latency})].filter(Boolean).join(" · "),keywords:[o,d.name,h,d.params].join(" ")}}).sort((d,f)=>!t.value&&d.order!==f.order?d.order-f.order:d.size-f.size));return(r,l)=>(E(),rn(on,{id:"ctl-backend",modelValue:n.value,"onUpdate:modelValue":l[1]||(l[1]=d=>n.value=d),label:u(g)("studio.settings.engine"),options:s.value,disabled:e.disabled},{tools:Wn(()=>[a("button",{type:"button",class:"size-order","aria-pressed":t.value,title:u(g)("frontier.metrics.mb"),onClick:l[0]||(l[0]=d=>t.value=!t.value)},[l[2]||(l[2]=a("svg",{viewBox:"0 0 20 20","aria-hidden":"true"},[a("path",{d:"M5 3v14m-3-3 3 3 3-3m2-10h2m-2 5h5m-5 5h8"})],-1)),Z(" "+M(u(g)("frontier.table.size")),1)],8,Pt)]),_:1},8,["modelValue","label","options","disabled"]))}}),zt=cn(Ot,[["__scopeId","data-v-d68abd85"]]),Nt={viewBox:"0 0 54 40",class:"scene-icon","aria-hidden":"true"},It={class:"blades"},Ht=["transform"],jt={key:4,class:"silence"},Vt=me({__name:"SceneIcon",props:{scene:{}},setup(e){return(n,t)=>(E(),D("svg",Nt,[e.scene==="fan"?(E(),D(Y,{key:0},[t[1]||(t[1]=a("path",{d:"M24 29 22 35h10l-2-6M17 36h20"},null,-1)),t[2]||(t[2]=a("circle",{cx:"27",cy:"17",r:"14.5"},null,-1)),a("g",It,[(E(),D(Y,null,he([0,120,240],s=>a("path",{key:s,transform:"rotate("+s+" 27 17)",d:"M26 16C22 11 24 4 30 6S37 14 28 17Z",class:"paint"},null,8,Ht)),64)),t[0]||(t[0]=a("circle",{cx:"27",cy:"17",r:"2",fill:"currentColor"},null,-1))])],64)):e.scene==="typing"?(E(),D(Y,{key:1},[t[3]||(t[3]=Ze('<path d="M21 10V7c0-6 12 1 12-5M4 30v2a2 2 0 0 0 2 2h42a2 2 0 0 0 2-2v-2" data-v-efb80389></path><rect x="4" y="10" width="46" height="21" rx="3" data-v-efb80389></rect><g class="keys" data-v-efb80389><path d="M9 15h2m4 0h2m4 0h2m4 0h2m4 0h2m4 0h5M9 20h5m4 0h2m4 0h2m4 0h2m4 0h2m4 0h2M9 25h4m27 0h5" data-v-efb80389></path><rect class="paint" x="17" y="24" width="19" height="3" rx="1" data-v-efb80389></rect></g>',3))],64)):e.scene==="rain"?(E(),D(Y,{key:2},[t[4]||(t[4]=a("path",{d:"M17 22a7 7 0 0 1-1-14 10 10 0 0 1 18 1 6 6 0 0 1 7 2 6 6 0 0 1-1 11Z"},null,-1)),t[5]||(t[5]=a("g",{class:"drops"},[a("path",{d:"m17 26-3 6m10-6-5 10m12-10-3 6m10-6-5 10"})],-1))],64)):e.scene==="traffic"?(E(),D(Y,{key:3},[t[6]||(t[6]=Ze('<path d="M2 20h7M5 25h5M2 30h11" data-v-efb80389></path><g class="car" data-v-efb80389><path d="M15 28H12v-7l5-2 5-8h13l7 8 8 2v7h-4m-8 0H24M17 19h25M30 12v7M46 23h3" data-v-efb80389></path><circle class="paint" cx="20" cy="28" r="4" data-v-efb80389></circle><circle class="paint" cx="42" cy="28" r="4" data-v-efb80389></circle></g>',2))],64)):(E(),D("g",jt,[...t[7]||(t[7]=[a("path",{d:"M4 21h8c5 0 5-12 10-12s5 23 10 23 5-11 10-11h8"},null,-1),a("path",{class:"drops",d:"M39 5v9m-4.5-4.5h9M47 13v4m-2-2h4"},null,-1)])]))]))}}),qt=cn(Vt,[["__scopeId","data-v-efb80389"]]),Kt=["aria-label"],Xt={class:"source-control"},Gt={for:"voice"},Zt={class:"voice-control"},Qt=["aria-label","title","disabled"],Yt=["disabled"],Jt={role:"status"},es=["value","aria-label"],ns={class:"scene-bank"},ts={id:"scenes"},ss=["data-scene","aria-pressed","disabled","onClick"],as={class:"scene-actions"},rs=["aria-pressed","disabled"],os=["disabled"],is=["disabled"],ls={key:0,class:"fallback",role:"status"},us={class:"level-control"},cs={class:"row"},ds={for:"level"},fs={for:"snr"},hs=["disabled"],ms=["value"],ps=["value"],bs=["disabled","aria-label","aria-valuetext"],gs={class:"measured",id:"actual-snr"},_s=me({__name:"SceneMixer",props:Oe({ready:{type:Boolean},fallback:{type:Boolean},achieved:{},engine:{},solo:{type:Boolean},hasNoise:{type:Boolean}},{voice:{required:!0},voiceModifiers:{},scene:{required:!0},sceneModifiers:{},level:{required:!0},levelModifiers:{},seed:{required:!0},seedModifiers:{},renderer:{required:!0},rendererModifiers:{}}),emits:Oe(["preview","retry"],["update:voice","update:scene","update:level","update:seed","update:renderer"]),setup(e){const n=B(()=>{const _=new Intl.DisplayNames(Qe.value,{type:"language"});return ue.map(({id:b,language:y,voice:A,model:S})=>{const R=b==="demo"?"en":b;return{value:b,label:y+" · "+A,lang:R,detail:S+" · "+R.toUpperCase(),keywords:_.of(R)}}).sort((b,y)=>b.label.localeCompare(y.label,Qe.value))}),t=de(e,"voice"),s=de(e,"scene"),r=de(e,"level"),l=de(e,"seed"),d=de(e,"renderer"),f=e;function c(){const _=n.value,b=_.findIndex(y=>y.value===t.value);t.value=_[(b+1)%_.length].value}const o=P(r.value),i=[{value:15,label:"light"},{value:6,label:"medium"},{value:0,label:"heavy"}],h=B(()=>s.value==="clean"),v=P(""),m=P(!1),w=_=>ie(_,{maximumFractionDigits:1,signDisplay:"exceptZero"})+" dB";re(r,_=>{o.value=_}),re([t,s,r,d,l,()=>f.engine,()=>f.fallback],()=>{m.value=!1,v.value=""});async function x(){const _=new URLSearchParams({voice:t.value,scene:s.value,seed:String(l.value),snr:String(r.value),mix:f.fallback?"synthetic":d.value,engine:f.engine}),b=fn("./index.html?"+_);try{await navigator.clipboard.writeText(b),m.value=!0}catch{v.value=b}}return(_,b)=>(E(),D("section",{id:"library",class:"library","aria-label":u(g)("studio.library.label")},[a("div",Xt,[a("label",Gt,M(u(g)("studio.library.voice")),1),a("div",Zt,[ae(on,{id:"voice",modelValue:t.value,"onUpdate:modelValue":b[0]||(b[0]=y=>t.value=y),label:u(g)("studio.library.voice"),disabled:!e.ready,options:n.value},null,8,["modelValue","label","disabled","options"]),a("button",{id:"btn-demo",type:"button","aria-label":u(g)("studio.nextVoice"),title:u(g)("studio.nextVoice"),disabled:!e.ready,onClick:c},[...b[8]||(b[8]=[a("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[a("path",{d:"M4 12h15m-6-6 6 6-6 6"})],-1)])],8,Qt)]),a("button",{id:"share",class:"link-button",type:"button",disabled:!e.ready,onClick:x},[b[9]||(b[9]=a("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[a("path",{d:"m9 15 6-6m-4-3 2-2a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l3-3"})],-1)),a("span",Jt,M(u(g)(m.value?"studio.mixer.copied":"studio.mixer.share")),1)],8,Yt),v.value?(E(),D("input",{key:0,value:v.value,readonly:"","aria-label":u(g)("studio.mixer.share"),onFocus:b[1]||(b[1]=y=>y.target.select())},null,40,es)):se("",!0)]),a("fieldset",ns,[a("legend",null,M(u(g)("studio.library.background")),1),a("div",ts,[(E(!0),D(Y,null,he(u(vn),y=>(E(),D("button",{key:y,type:"button","data-scene":y,"aria-pressed":y===s.value,disabled:!e.ready,onClick:A=>s.value=y},[ae(qt,{scene:y},null,8,["scene"]),a("span",null,M(u(g)("studio.library.scenes."+y)),1)],8,ss))),128))]),a("div",as,[a("button",{id:"solo",class:"link-button",type:"button","aria-pressed":e.solo,disabled:!e.hasNoise,onClick:b[2]||(b[2]=y=>_.$emit("preview"))},[b[10]||(b[10]=a("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[a("path",{d:"M3 9v6h4l5 4V5L7 9H3m13-1q4 4 0 8m3-11q7 7 0 14"})],-1)),Z(" "+M(u(g)("studio.mixer.solo")),1)],8,rs),a("button",{class:"link-button",id:"take",type:"button",disabled:h.value||!e.ready,onClick:b[3]||(b[3]=y=>l.value=l.value>=999999?2:l.value+1)},[b[11]||(b[11]=a("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[a("path",{d:"M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q3 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3"})],-1)),Z(" "+M(u(g)("studio.mixer.take")),1)],8,os),a("button",{id:"renderer",class:"link-button",type:"button",disabled:h.value||!e.ready,onClick:b[4]||(b[4]=y=>e.fallback?_.$emit("retry"):d.value=d.value==="recorded"?"synthetic":"recorded")},M(u(g)(e.fallback?"studio.mixer.retry":d.value==="recorded"?"studio.mixer.legacy":"studio.mixer.recorded")),9,is)]),e.fallback?(E(),D("p",ls,M(u(g)("studio.mixer.fallback")),1)):se("",!0)]),a("div",us,[a("div",cs,[a("label",ds,M(u(g)("studio.library.level")),1),a("output",fs,M(h.value?"—":w(o.value)),1)]),Ce(a("select",{id:"level","onUpdate:modelValue":b[5]||(b[5]=y=>r.value=y),disabled:!e.ready||h.value},[i.some(y=>y.value===r.value)?se("",!0):(E(),D("option",{key:0,value:r.value},M(w(r.value))+" SNR",9,ms)),(E(),D(Y,null,he(i,y=>a("option",{key:y.value,value:y.value},M(u(g)("studio.library.levels."+y.label)),9,ps)),64))],8,hs),[[Pn,r.value]]),Ce(a("input",{id:"snr","onUpdate:modelValue":b[6]||(b[6]=y=>o.value=y),disabled:!e.ready||h.value,type:"range",min:"-6",max:"24",step:"0.5","aria-label":u(g)("studio.mixer.snr"),"aria-valuetext":w(o.value),style:fe({"--level":(o.value+6)/.3+"%"}),onChange:b[7]||(b[7]=y=>r.value=o.value)},null,44,bs),[[dn,o.value,void 0,{number:!0}]]),a("p",gs,[Z(M(u(g)("studio.mixer.measured"))+" ",1),a("b",null,M(e.achieved===null?"—":w(e.achieved)),1)])])],8,Kt))}});function vs(e){return e==="rnnoise"||e==="hush"||ln&&e==="voice-isolator"||dt.some(n=>n===e)}function ys(){const e=new URLSearchParams(location.search).get("engine"),n=On({backend:vs(e)?e:"rnnoise",attenuationDb:0,vadThreshold:0,lookahead:0});function t(){n.attenuationDb=n.vadThreshold=n.lookahead=0}return{settings:n,resetSettings:t}}const ws={class:"topbar"},ks=["href"],Ms={class:"intro"},xs={class:"actions"},As=["disabled"],Ss={class:"filebutton primary"},Ts=["aria-label","disabled"],Fs={class:"studio"},Rs=["data-playing","aria-label"],Cs={class:"clip"},Es={id:"clip-info",role:"status"},Ds={id:"format"},Us=["lang","hidden"],Ws=["id","aria-label","aria-keyshortcuts","title","data-active","disabled","onClick"],Ls=["title"],Bs={class:"transport"},$s=["aria-label"],Ps={id:"position"},Os=["max","value","disabled","aria-label","aria-valuetext"],zs={id:"duration"},Ns={class:"results"},Is={id:"process-time",role:"status"},Hs=["disabled"],js={class:"settings","aria-labelledby":"settings-title"},Vs={class:"row"},qs={id:"settings-title"},Ks=["hidden"],Xs={for:"ctl-backend"},Gs=["hidden"],Zs={id:"model-name"},Qs={id:"model-description"},Ys={key:0,id:"model-specs"},Js=["href"],ea={class:"result-values"},na=["hidden"],ta={class:"row"},sa=["for"],aa=["id","for"],ra=["id","onUpdate:modelValue","max","step","disabled"],oa={class:"mic-title"},ia={id:"mic-title"},la=["hidden"],ua={class:"row"},ca={id:"meter-label"},da={id:"vad-value"},fa=["aria-valuenow"],ha=["hidden"],ma=["disabled"],pa=["disabled"],ba=["hidden"],ga={href:"./licenses/models.txt"},_a={id:"badge-version"},va={id:"badge-isa"},ya=["hidden"],wa=["href"],ka={href:"./noise/credits.json"},Ma=me({__name:"Studio",setup(e){const{settings:n,resetSettings:t}=ys(),{voiceId:s,voice:r,scene:l,level:d,seed:f,renderer:c,noise:o,achieved:i,fallback:h,localFile:v,clip:m,denoised:w,clipStatus:x,processStatus:_,loadClip:b,position:y,duration:A,activeTrack:S,stopPlayback:R,play:O,seek:N}=Ft(n),{micStatus:H,micError:j,meter:I,bypass:X,startMic:T,stopMic:W}=$t(n),L=P("loading"),$=le(),K=P(""),ee=P(""),G=B(()=>L.value==="ready"),V=B(()=>ze.wasm.find(F=>un(F)===n.backend)),oe=P(new URLSearchParams(location.search).get("engine")===n.backend),J=B(()=>fn(oe.value?"./comparison.html?engine="+n.backend+"#frontier":"./comparison.html#frontier")),Q=B(()=>n.backend==="rnnoise"),ne=B(()=>n.backend==="hush"),te=B(()=>n.backend==="voice-isolator"),yn=B(()=>te.value?"Voice Isolator · FP16":ne.value?"Hush · 16 kHz":"FastEnhancer · "+n.backend),wn=B(()=>te.value?g("studio.settings.isolatorDescription"):ne.value?g("studio.settings.hushDescription"):g(`studio.settings.models.${n.backend}`)),kn=B(()=>g(Q.value?"studio.mic.speechEstimate":ne.value?"studio.mic.signalQuality":"studio.mic.outputPeak")),Me=B(()=>!v.value),He=B(()=>v.value?.name??g("studio.clip.sampleName",{language:r.value.language,scene:g(`studio.library.scenes.${l.value}`)})),Mn=B(()=>x.value==="ready"?He.value:g(`studio.clip.status.${x.value}`)),xn=B(()=>r.value.model.includes("Phonon")?"https://huggingface.co/melser/phonon-40m-multilingual-onnx":"https://huggingface.co/hexgrad/Kokoro-82M"),je=B(()=>Je(y.value)),Ve=B(()=>Je(m.value?A.value:0)),qe=B(()=>Ue(y.value,A.value)),An=B(()=>{const F=j.value;return F?.type==="backendChanged"?g("studio.mic.backendChanged"):F?g("studio.mic.unavailable",{error:Pe(F.error)}):""}),Sn=B(()=>{const F=_.value;switch(F.type){case"idle":return"";case"loadingModel":return F.engine==="voice-isolator"?g("studio.processing.loadingIsolator"):F.engine==="hush"?g("studio.processing.loadingHush"):g("studio.processing.loadingEnhancer",{engine:F.engine});case"processing":return g("studio.processing.progress",{progress:ie(F.percent/100,{style:"percent"})});case"processed":return g("studio.processing.complete",{elapsed:ie(F.elapsed,{maximumFractionDigits:0}),speed:ie(F.speed,{minimumFractionDigits:1,maximumFractionDigits:F.speed<1?2:1})});case"processingFailed":return g("studio.processing.failed",{error:Pe(F.error)});default:return g(`studio.processing.${F.type}`)}}),Tn=B(()=>{if(S.value==="before")return m.value?.samples;if(S.value==="after")return w.value??void 0;if(S.value==="noise")return o.value??void 0});function Ke(F){if(!F.altKey||F.ctrlKey||F.metaKey||F.repeat)return;const p=Xe.find(k=>k.label===F.key.toUpperCase());!p||!m.value||p.id==="after"&&!w.value||(F.preventDefault(),O(p.id))}const Xe=[{id:"before",label:"A"},{id:"after",label:"B"}],Fn=[{id:"attenuation",field:"attenuationDb",max:30,step:1},{id:"vad",field:"vadThreshold",max:.95,step:.05},{id:"lookahead",field:"lookahead",max:6,step:1}];function Ue(F,p){return(p>0?F/p*100:0)+"%"}function Ge(F){return ie(F,{minimumFractionDigits:2,maximumFractionDigits:2})}function Rn(F){const p=n[F];return F==="lookahead"?g("studio.settings.lookahead.value",p):p?F==="attenuationDb"?g("studio.settings.attenuation.value",{value:ie(p)}):Ge(p):g("studio.settings.off")}function Cn(F){const p=F.currentTarget,k=p.files?.[0];k&&(v.value=k),p.value=""}function En(){m.value&&w.value&&Rt(m.value,w.value,He.value)}function Dn(){H.value==="running"?W():(R(),T())}zn(()=>{document.title=g("studio.title")});let We=!0;return ke(()=>{We=!1,window.removeEventListener("keydown",Ke)}),an(async()=>{window.addEventListener("keydown",Ke);try{if(await ct(),!We)return;K.value=tt(),ee.value=Jn(),L.value="ready",b()}catch(F){if(!We)return;L.value="failed",$.value=F}}),(F,p)=>(E(),D(Y,null,[a("header",ws,[ae(Nn),a("a",{class:"compare",href:J.value},[a("span",null,M(u(g)("studio.compare")),1),p[14]||(p[14]=Z()),p[15]||(p[15]=a("span",{"aria-hidden":"true"},"↗",-1))],8,ks),ae(In),ae(Hn)]),a("main",null,[a("div",Ms,[a("div",null,[a("h1",null,[a("span",null,M(u(g)("studio.heading")),1),p[16]||(p[16]=a("span",null,".",-1))]),a("p",null,M(u(g)("studio.intro")),1)]),a("div",xs,[Me.value?se("",!0):(E(),D("button",{key:0,id:"btn-demo",type:"button",disabled:!G.value,onClick:p[0]||(p[0]=k=>v.value=void 0)},M(u(g)("studio.useSamples")),9,As)),a("label",Ss,[a("input",{id:"file-input",type:"file",accept:"audio/*","aria-label":u(g)("studio.chooseFile"),disabled:!G.value,onChange:Cn},null,40,Ts),p[17]||(p[17]=a("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[a("path",{d:"M12 16V3m-6 6 6-6 6 6M3 15v6h18v-6"})],-1)),a("span",null,M(u(g)("studio.openAudio")),1)])])]),Me.value?(E(),rn(_s,{key:0,voice:u(s),"onUpdate:voice":p[1]||(p[1]=k=>ce(s)?s.value=k:null),scene:u(l),"onUpdate:scene":p[2]||(p[2]=k=>ce(l)?l.value=k:null),level:u(d),"onUpdate:level":p[3]||(p[3]=k=>ce(d)?d.value=k:null),seed:u(f),"onUpdate:seed":p[4]||(p[4]=k=>ce(f)?f.value=k:null),renderer:u(c),"onUpdate:renderer":p[5]||(p[5]=k=>ce(c)?c.value=k:null),ready:G.value,engine:u(n).backend,"has-noise":!!u(o),solo:u(S)==="noise",fallback:u(h),achieved:u(i),onPreview:p[6]||(p[6]=k=>u(O)("noise")),onRetry:u(b)},null,8,["voice","scene","level","seed","renderer","ready","engine","has-noise","solo","fallback","achieved","onRetry"])):se("",!0),a("div",Fs,[a("section",{class:"deck","data-playing":u(S),"aria-label":u(g)("studio.clip.label")},[a("div",Cs,[p[18]||(p[18]=a("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[a("path",{d:"M2 10v4m4-8v12m4-16v20m4-16v12m4-10v8m4-6v4"})],-1)),a("strong",Es,M(Mn.value),1),a("span",Ds,M(u(m)?u(g)("studio.clip.format"):""),1)]),a("blockquote",{id:"transcript",lang:u(r).id==="demo"?"en":u(r).id,hidden:!Me.value||!u(m)},M(u(r).text),9,Us),a("div",{id:"waveforms",style:fe({"--progress":qe.value})},[(E(),D(Y,null,he(Xe,k=>a("figure",{key:k.id,class:Ae({playing:u(S)===k.id})},[a("figcaption",null,[a("button",{id:`play-${k.id}`,type:"button","aria-label":u(g)(`studio.clip.${k.id}.${u(S)===k.id?"pause":"play"}`),"aria-keyshortcuts":"Alt+"+k.label,title:"Alt + "+k.label,"data-active":u(S)===k.id,disabled:k.id==="before"?!u(m):!u(w),onClick:xe=>u(O)(k.id)},null,8,Ws),a("h2",null,M(u(g)(`studio.clip.${k.id}.title`)),1),a("span",{class:"track",title:"Alt + "+k.label},[p[19]||(p[19]=a("small",null,"Alt + ",-1)),Z(M(k.label),1)],8,Ls)]),ae(Yn,{id:`wave-${k.id}`,track:k.id,samples:k.id==="before"?u(m)?.samples??null:u(w),"aria-label":u(g)(`studio.clip.${k.id}.waveform`),onSeek:p[7]||(p[7]=xe=>u(m)&&u(N)(xe*u(A)))},null,8,["id","track","samples","aria-label"])],2)),64)),a("div",Bs,[ae(Zn,{samples:Tn.value,position:u(y),rate:u(m)?.sampleRate??48e3},null,8,["samples","position","rate"]),a("button",{id:"rewind",type:"button","aria-label":u(g)("studio.clip.rewind"),onClick:p[8]||(p[8]=k=>u(N)(0))},[...p[20]||(p[20]=[a("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[a("path",{d:"M5 5v14m14-14L9 12l10 7Z"})],-1)])],8,$s),a("span",Ps,M(je.value),1),a("input",{id:"seek",type:"range",min:"0",max:u(A),step:"0.01",value:u(y),disabled:!u(m),"aria-label":u(g)("studio.clip.position"),"aria-valuetext":u(g)("studio.clip.positionReadout",{position:je.value,duration:Ve.value}),style:fe({"--level":qe.value}),onInput:p[9]||(p[9]=k=>u(N)(k.currentTarget.valueAsNumber))},null,44,Os),a("span",zs,M(Ve.value),1)])],4),a("div",Ns,[a("span",Is,M(Sn.value),1),a("button",{id:"download",type:"button",disabled:!u(w),onClick:En},[p[21]||(p[21]=a("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[a("path",{d:"M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"})],-1)),a("span",null,M(u(g)("studio.clip.save")),1)],8,Hs)])],8,Rs),a("section",js,[a("div",Vs,[a("h2",qs,M(u(g)("studio.settings.title")),1),a("button",{id:"reset",type:"button",hidden:!Q.value&&!ne.value,onClick:p[10]||(p[10]=(...k)=>u(t)&&u(t)(...k))},M(u(g)("studio.settings.reset")),9,Ks)]),a("label",Xs,M(u(g)("studio.settings.engine")),1),ae(zt,{modelValue:u(n).backend,"onUpdate:modelValue":[p[11]||(p[11]=k=>u(n).backend=k),p[12]||(p[12]=k=>oe.value=!0)],disabled:u(H)==="starting"},null,8,["modelValue","disabled"]),a("div",{id:"model-card",hidden:Q.value},[Q.value?se("",!0):(E(),D(Y,{key:0},[a("strong",Zs,M(yn.value),1),a("p",Qs,M(wn.value),1),ne.value?se("",!0):(E(),D("dl",Ys,[a("div",null,[a("dt",null,M(u(g)("studio.settings.runtime")),1),a("dd",null,M(te.value?"ONNX Runtime · CPU":"ONNX Runtime Web"),1)]),a("div",null,[a("dt",null,M(u(g)("studio.settings.sampleRate")),1),p[22]||(p[22]=a("dd",null,"48 kHz",-1))]),a("div",null,[a("dt",null,M(u(g)("studio.settings.processing")),1),a("dd",null,M(u(g)("studio.settings.onDevice")),1)])])),V.value?(E(),D("a",{key:1,class:"engine-result",href:J.value},[a("span",null,[Z(M(u(g)("studio.settings.measured"))+" ",1),p[23]||(p[23]=a("span",{"aria-hidden":"true"},"↗",-1))]),a("span",ea,[a("b",null,M(u(ie)(V.value.quality,{minimumFractionDigits:2}))+" dB",1),p[24]||(p[24]=Z(" SI-SDR ",-1)),a("b",null,M(u(jn)(V.value)),1),Z(" "+M(u(g)("studio.settings.realtime")),1)])],8,Js)):se("",!0)],64))],8,Gs),(E(),D(Y,null,he(Fn,k=>a("div",{key:k.id,class:"field",hidden:!Q.value&&!(ne.value&&k.id==="attenuation")},[a("div",ta,[a("label",{for:`ctl-${k.id}`},M(u(g)(`studio.settings.${k.id}.label`)),9,sa),a("output",{id:`out-${k.id}`,for:`ctl-${k.id}`},M(Rn(k.field)),9,aa)]),Ce(a("input",{id:`ctl-${k.id}`,"onUpdate:modelValue":xe=>u(n)[k.field]=xe,type:"range",min:"0",max:k.max,step:k.step,disabled:!Q.value&&!(ne.value&&k.id==="attenuation"),style:fe({"--level":Ue(u(n)[k.field],k.max)})},null,12,ra),[[dn,u(n)[k.field],void 0,{number:!0}]]),a("p",null,M(u(g)(`studio.settings.${k.id}.description`)),1)],8,na)),64))])]),a("section",{class:Ae(["mic",{"files-only":te.value}]),"aria-labelledby":"mic-title"},[a("div",oa,[p[25]||(p[25]=a("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[a("rect",{x:"9",y:"2",width:"6",height:"13",rx:"3"}),a("path",{d:"M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8"})],-1)),a("div",null,[a("h2",ia,M(u(g)("studio.mic.title")),1),a("p",null,M(u(g)(te.value?"studio.mic.filesOnly":"studio.mic.headphones")),1)])]),a("div",{class:"meter-block",hidden:te.value},[a("div",ua,[a("span",ca,M(kn.value),1),a("output",da,M(Ge(u(I))),1)]),a("div",{class:"meter",role:"meter","aria-labelledby":"meter-label","aria-valuemin":"0","aria-valuemax":"1","aria-valuenow":Number(u(I).toFixed(2))},[a("div",{id:"vad-meter",style:fe({width:Ue(u(I),1)})},null,4)],8,fa)],8,la),a("label",{class:"checkbox",hidden:te.value},[Ce(a("input",{id:"ctl-bypass",disabled:te.value,"onUpdate:modelValue":p[13]||(p[13]=k=>ce(X)?X.value=k:null),type:"checkbox"},null,8,ma),[[Vn,u(X)]]),a("span",null,M(u(g)("studio.mic.bypass")),1)],8,ha),a("button",{id:"btn-mic",type:"button",disabled:!G.value||te.value||u(H)==="starting",class:Ae({danger:u(H)==="running"}),onClick:Dn},M(u(g)(`studio.mic.status.${u(H)}`)),11,pa),a("p",{id:"mic-error",role:"alert",hidden:!u(j)},M(An.value),9,ba)],2),a("footer",null,[a("span",null,[a("a",ga,M(u(g)("studio.footer.modelCredits")),1),p[26]||(p[26]=Z(" · WebAssembly ",-1)),a("strong",{id:"badge-status",class:Ae({ok:G.value,bad:L.value==="failed"})},M(u(g)(`studio.footer.${L.value}`,{error:$.value?u(Pe)($.value):""})),3),p[27]||(p[27]=Z(" · ",-1)),a("span",_a,M(K.value),1),p[28]||(p[28]=Z(" · ",-1)),a("span",va,M(ee.value),1)]),a("span",{id:"credits",hidden:!Me.value},[a("span",null,M(u(g)("studio.footer.generatedSpeech")),1),p[31]||(p[31]=Z(" · ",-1)),a("a",{id:"voice-model",href:xn.value},M(u(r).model)+" ↗",9,wa),u(o)?(E(),D(Y,{key:0},[p[29]||(p[29]=Z(" · ",-1)),a("span",null,M(u(g)(u(h)||u(c)!=="recorded"?"studio.mixer.synthetic":"studio.mixer.field")),1),p[30]||(p[30]=Z(" · ",-1)),a("a",ka,M(u(g)("studio.mixer.credits")),1)],64)):se("",!0)],8,ya)])])],64))}});await qn();Kn(Ma).use(Xn).mount("#app");
