import{d as xe,H as rn,c as R,F as Q,r as oe,l as B,z as fe,b as F,w as ie,o as an,J as Me,k as N,s as ce,P as Cn,t as y,e as r,Q as Ze,R as En,S as me,u as l,g as k,C as he,D as Pe,i as te,y as X,T as on,U as Ye,f as ue,G as ze,m as ge,V as Dn,W as ln,I as Un,M as Wn,_ as Ln,E as $n,X as de,q as Bn,j as Te,Y as Nn,p as On,B as Pn,L as zn,N as Hn,O as In}from"./platforms-B0znFMxt.js";const jn={class:"transport-levels","aria-hidden":"true"},Vn=xe({__name:"TransportMeter",props:{samples:{},position:{},rate:{}},setup(n){const e=n,{reduced:t}=rn(),s=B(()=>{if(!e.samples)return[3,3,3,3,3];if(t.value)return[5,10,16,9,5];const a=Math.round(e.rate*.02),u=Math.round(e.position*e.rate),m=[];for(let d=u-a*5;d<u;d+=a){let c=0;for(let o=Math.max(0,d);o<Math.min(d+a,e.samples.length);o++)c+=e.samples[o]**2;const i=10*Math.log10(c/a+1e-10);m.push(Math.max(3,Math.min(20,(i+60)*.4)))}return m});return(a,u)=>(F(),R("span",jn,[(F(!0),R(Q,null,oe(s.value,(m,d)=>(F(),R("i",{key:d,style:fe({height:m+"px"})},null,4))),128))]))}});function qn(n,e,t){const s=window.devicePixelRatio||1,a=n.clientWidth||600,u=n.clientHeight;n.width=Math.floor(a*s),n.height=Math.floor(u*s);const m=n.getContext("2d");if(!m)return;m.scale(s,s),m.clearRect(0,0,a,u);const d=getComputedStyle(document.documentElement),c=d.getPropertyValue(t==="before"?"--wave-before":"--wave-after"),i=u/2,o=e.length/a;m.strokeStyle=c.trim()||"#888",m.lineWidth=1,m.beginPath();for(let h=0;h<a;h+=1){const v=Math.floor(h*o),b=Math.min(e.length,Math.ceil((h+1)*o));if(v>=e.length)break;let _=1,g=-1;for(let f=v;f<b;f+=1){const M=e[f];M<_&&(_=M),M>g&&(g=M)}m.moveTo(h+.5,i-g*i*.95),m.lineTo(h+.5,i-_*i*.95)}m.stroke(),m.strokeStyle=d.getPropertyValue("--grid").trim()||"#ccc",m.beginPath(),m.moveTo(0,i),m.lineTo(a,i),m.stroke()}const Kn=xe({__name:"Waveform",props:{samples:{},track:{}},emits:["seek"],setup(n,{emit:e}){const t=n,s=e,a=N();let u;function m(){const c=a.value;c&&(t.samples?qn(c,t.samples,t.track):c.getContext("2d")?.clearRect(0,0,c.width,c.height))}function d(c){const i=c.currentTarget;i.clientWidth&&s("seek",c.offsetX/i.clientWidth)}return ie(()=>t.samples,m,{flush:"post"}),an(()=>{a.value&&(u=new ResizeObserver(m),u.observe(a.value))}),Me(()=>u?.disconnect()),(c,i)=>(F(),R("canvas",{ref_key:"canvas",ref:a,role:"img",onClick:d},null,512))}});function Gn(){let n,e;try{const t=U.activeIsa();return n=t[0],e=t[1],De(t[0],t[1])}finally{U.__wbindgen_free(n,e,1)}}function Xn(n,e,t,s,a){const u=dn(n,U.__wbindgen_malloc),m=ye,d=U.denoiseBuffer(u,m,e,t,s,a);var c=un(d[0],d[1]).slice();return U.__wbindgen_free(d[0],d[1]*4,4),c}function Qn(n,e,t,s){const a=dn(n,U.__wbindgen_malloc),u=ye,m=Jn(s,U.__wbindgen_malloc),d=ye,c=U.denoiseHushBuffer(a,u,e,t,m,d);if(c[3])throw et(c[2]);var i=un(c[0],c[1]).slice();return U.__wbindgen_free(c[0],c[1]*4,4),i}function Zn(){let n,e;try{const t=U.version();return n=t[0],e=t[1],De(t[0],t[1])}finally{U.__wbindgen_free(n,e,1)}}function Yn(){return{__proto__:null,"./nnnoiseless_bg.js":{__proto__:null,__wbg___wbindgen_is_function_1ff95bcc5517c252:function(e){return typeof e=="function"},__wbg___wbindgen_is_object_a27215656b807791:function(e){const t=e;return typeof t=="object"&&t!==null},__wbg___wbindgen_is_string_ea5e6cc2e4141dfe:function(e){return typeof e=="string"},__wbg___wbindgen_is_undefined_c05833b95a3cf397:function(e){return e===void 0},__wbg___wbindgen_throw_344f42d3211c4765:function(e,t){throw new Error(De(e,t))},__wbg_call_a6e5c5dce5018821:function(){return Fe(function(e,t,s){return e.call(t,s)},arguments)},__wbg_crypto_38df2bab126b63dc:function(e){return e.crypto},__wbg_getRandomValues_c44a50d8cfdaebeb:function(){return Fe(function(e,t){e.getRandomValues(t)},arguments)},__wbg_length_1f0964f4a5e2c6d8:function(e){return e.length},__wbg_msCrypto_bd5a034af96bcba6:function(e){return e.msCrypto},__wbg_new_with_length_e6785c33c8e4cce8:function(e){return new Uint8Array(e>>>0)},__wbg_node_84ea875411254db1:function(e){return e.node},__wbg_process_44c7a14e11e9f69e:function(e){return e.process},__wbg_prototypesetcall_4770620bbe4688a0:function(e,t,s){Uint8Array.prototype.set.call(Je(e,t),s)},__wbg_randomFillSync_6c25eac9869eb53c:function(){return Fe(function(e,t){e.randomFillSync(t)},arguments)},__wbg_require_b4edbdcf3e2a1ef0:function(){return Fe(function(){return module.require},arguments)},__wbg_static_accessor_GLOBAL_4ef717fb391d88b7:function(){const e=typeof global>"u"?null:global;return Re(e)?0:be(e)},__wbg_static_accessor_GLOBAL_THIS_8d1badc68b5a74f4:function(){const e=typeof globalThis>"u"?null:globalThis;return Re(e)?0:be(e)},__wbg_static_accessor_SELF_146583524fe1469b:function(){const e=typeof self>"u"?null:self;return Re(e)?0:be(e)},__wbg_static_accessor_WINDOW_f2829a2234d7819e:function(){const e=typeof window>"u"?null:window;return Re(e)?0:be(e)},__wbg_subarray_3ed232c8a6baee09:function(e,t,s){return e.subarray(t>>>0,s>>>0)},__wbg_versions_276b2795b1c6a219:function(e){return e.versions},__wbindgen_cast_0000000000000001:function(e,t){return Je(e,t)},__wbindgen_cast_0000000000000002:function(e,t){return De(e,t)},__wbindgen_init_externref_table:function(){const e=U.__wbindgen_externrefs,t=e.grow(4);e.set(0,void 0),e.set(t+0,void 0),e.set(t+1,null),e.set(t+2,!0),e.set(t+3,!1)}}}}typeof FinalizationRegistry>"u"||new FinalizationRegistry(n=>U.__wbg_denoiser_free(n,1));typeof FinalizationRegistry>"u"||new FinalizationRegistry(n=>U.__wbg_hushdenoiser_free(n,1));function be(n){const e=U.__externref_table_alloc();return U.__wbindgen_externrefs.set(e,n),e}function un(n,e){return n=n>>>0,cn().subarray(n/4,n/4+e)}function Je(n,e){return n=n>>>0,He().subarray(n/1,n/1+e)}let _e=null;function cn(){return(_e===null||_e.byteLength===0)&&(_e=new Float32Array(U.memory.buffer)),_e}function De(n,e){return tt(n>>>0,e)}let ve=null;function He(){return(ve===null||ve.byteLength===0)&&(ve=new Uint8Array(U.memory.buffer)),ve}function Fe(n,e){try{return n.apply(this,e)}catch(t){const s=be(t);U.__wbindgen_exn_store(s)}}function Re(n){return n==null}function Jn(n,e){const t=e(n.length*1,1)>>>0;return He().set(n,t/1),ye=n.length,t}function dn(n,e){const t=e(n.length*4,4)>>>0;return cn().set(n,t/4),ye=n.length,t}function et(n){const e=U.__wbindgen_externrefs.get(n);return U.__externref_table_dealloc(n),e}let Ee=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0});Ee.decode();const nt=2146435072;let $e=0;function tt(n,e){return $e+=e,$e>=nt&&(Ee=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0}),Ee.decode(),$e=e),Ee.decode(He().subarray(n,n+e))}let ye=0,U;function st(n,e){return U=n.exports,_e=null,ve=null,U.__wbindgen_start(),U}async function rt(n,e){if(typeof Response=="function"&&n instanceof Response){if(typeof WebAssembly.instantiateStreaming=="function")try{return await WebAssembly.instantiateStreaming(n,e)}catch(a){if(n.ok&&t(n.type)&&n.headers.get("Content-Type")!=="application/wasm")console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n",a);else throw a}const s=await n.arrayBuffer();return await WebAssembly.instantiate(s,e)}else{const s=await WebAssembly.instantiate(n,e);return s instanceof WebAssembly.Instance?{instance:s,module:n}:s}function t(s){switch(s){case"basic":case"cors":case"default":return!0}return!1}}async function at(n){if(U!==void 0)return U;n!==void 0&&(Object.getPrototypeOf(n)===Object.prototype?{module_or_path:n}=n:console.warn("using deprecated parameters for the initialization function; pass a single object instead")),n===void 0&&(n=new URL(""+new URL("nnnoiseless_bg-C4S40Mrx.wasm",import.meta.url).href,import.meta.url));const e=Yn();(typeof n=="string"||typeof Request=="function"&&n instanceof Request||typeof URL=="function"&&n instanceof URL)&&(n=fetch(n));const{instance:t,module:s}=await rt(await n,e);return st(t)}function fn(n){return n instanceof Error?n.message:String(n)}class hn extends Error{constructor(e){super(`Could not download ${e}`),this.file=e}file}const mn=["tono9","sala75","mix90","medium-speech-v9","tiny","base","small","rts","dry"],Be=new Map;function Ie(n){const e=n==="hush"?"hush.bin":n+".onnx",t=Be.get(e);if(t)return t;const s=fetch(new URL("models/"+e,document.baseURI)).then(async a=>{if(!a.ok)throw new hn(e);return new Uint8Array(await a.arrayBuffer())}).catch(a=>{throw Be.delete(e),a});return Be.set(e,s),s}function pn(){return new Worker(new URL(""+new URL("enhancer.worker-Byjrzq2E.js",import.meta.url).href,import.meta.url),{type:"module"})}async function ot(n,e,t,s){const a=await Ie(n);t.throwIfAborted();const u=pn();let m;try{return await new Promise((d,c)=>{m=()=>c(t.reason),t.addEventListener("abort",m,{once:!0}),u.onerror=i=>c(new Error(i.message||"Cannot start ONNX Runtime")),u.onmessage=({data:i})=>{i.error?c(new Error(i.error)):i.output?d(i):s(i.progress)},u.postMessage({bytes:a,samples:e})})}finally{m&&t.removeEventListener("abort",m),u.terminate()}}function en(n){return Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0")}function it(n,e,t){const{reduced:s}=rn(),a=new WeakMap,u=N(0),m=N(1),d=N();let c,i,o=0,h=0,v=0,b=0;function _(){return i?i.context.currentTime-o:u.value}function g(A=0){b++,cancelAnimationFrame(h),clearTimeout(v),i&&(i.onended=null,i.stop(),i.disconnect(),i=void 0),d.value=void 0,u.value=Math.max(0,Math.min(A,m.value))}function f(A,D=0){m.value=A,g(D)}async function M(A){const D=A===d.value;g(_());const E=A==="noise"?t.value:A==="before"?n.value?.samples:e.value;if(D||!n.value||!E?.length)return;const{sampleRate:I}=n.value,P=b,q=c??=new AudioContext;if(await q.resume(),P!==b)return;let z=a.get(E);z||(z=q.createBuffer(1,E.length,I),z.getChannelData(0).set(E),a.set(E,z));const H=q.createBufferSource();H.buffer=z,H.connect(q.destination),H.onended=()=>{H===i&&g()},u.value>=z.duration&&(u.value=0),o=q.currentTime-u.value,H.start(0,u.value),i=H,d.value=A;function K(){u.value=Math.min(m.value,_()),s.value?v=window.setTimeout(K,250):h=requestAnimationFrame(K)}K()}function x(A){const D=d.value;g(A),D&&M(D)}return Me(()=>{g(),c&&c.state!=="closed"&&c.close()}),{position:u,duration:m,activeTrack:d,stopPlayback:g,resetTimeline:f,play:M,seek:x}}const pe=48e3,Ce=2*Math.PI;function lt(n,e,t){const s=new Float32Array(e),a=()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296);let u=0,m=0;for(let d=0;d<e;d++){const c=d/pe,i=2*a()-1;switch(u+=.025*(i-u),m+=.35*(i-m),n){case"fan":s[d]=u+.32*m+.12*Math.sin(Ce*120*c)+.035*Math.sin(Ce*240*c);break;case"traffic":{const o=c%3.8-1.9,h=1/(1+3*o*o),v=Math.sin(Ce*(94*c-5*o*o));s[d]=(.35+h)*u+h*(.084*v+.22*m);break}case"rain":s[d]=.27*m+.13*i;break;case"typing":s[d]=.04*u;break}}if(n==="typing"||n==="rain"){const d=n==="rain",c=d?.008:.17;let i=Math.floor(pe*c);for(;i<e;){const o=d?1100+a()*3600:350+a()*900,h=.35+.65*a(),v=d?.002:.006;for(let b=0;b<v*6*pe&&i+b<e;b++){const _=b/pe,g=Math.sin(Ce*o*_)+(d?.2:.8)*(2*a()-1);s[i+b]+=h*Math.exp(-_/v)*g}i+=Math.round(pe*c*(.35+1.6*a()))}}return s}const C=48e3,we=2*Math.PI/C;function V(n,e=0){let t=Math.imul(n,2654435761)^Math.imul(e,2246822507)||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)/4294967296)}function ke(n,e){let t=n(),s=n(),a=0;return()=>(a+=1/(e*C),a>=1&&(a-=1,t=s,s=n()),2*(t+(s-t)*a*a*(3-2*a))-1)}function O(n,e){const t=we*n,s=Math.sin(t)/(2*e),a=Math.sqrt(12*s/(1+s)),u=2*Math.cos(t)/(1+s),m=(s-1)/(1+s);let d=0,c=0;return i=>{const o=i*a,h=o+d;return d=u*h+c,c=m*h-o,h}}function Ue(n,e){const t=Math.tan(we*e/2),s=1/(1+Math.SQRT2*t+t*t),a=t*t*s,u=2*(1-t*t)*s,m=1-2*Math.SQRT2*t*s;let d=0,c=0;for(let i=0;i<n.length;i++){const o=a*n[i],h=o+d;d=2*o+u*h+c,c=o-m*h,n[i]=h}}function ut(n,e){const t=e%2,s=V(e),a=ke(V(e,1),1.9),u=ke(V(e,2),.34),m=(t?41:66)*(.96+.08*s()),d=O(t?135:204,t?1.4:.82),c=O(t?630:2600,t?1.2:.87),i=O(t?1700:5200,1.3);let o=s()*2*Math.PI,h=o;for(let v=0;v<n.length;v++){const b=a();o+=we*m*(1+.018*b+.002*u());const _=d(s()-.5),g=c(s()-.5),f=i(s()-.5),M=1+(t?.16:.09)*b;if(t){h+=we*(2.1+.3*b);const x=.48*Math.sin(o)+1.14*Math.sin(2*o)+.37*Math.sin(4*o+.6)+.1*Math.sin(6*o),A=.14*Math.sin(4*o+h)+.065*Math.sin(16*o),D=1+.26*Math.sin(o)+.22*Math.sin(h);n[v]=M*(x+A+.25*_+D*(.18*g+.08*f))}else{const x=.17*Math.sin(41*o)+.09*Math.sin(3*o);n[v]=M*(x+.41*_+.72*g+.54*f)}}t||Ue(n,6800)}function ct(n,e){const t=e%2,s=V(e),a=V(e,1),u=O(310,.7);for(let i=0;i<n.length;i++)n[i]=.0013*u(a()-.5);let m=1;function d(i,o,h,v,b){const _=V(e,++m),g=O((b?3140:t?2990:2640)*o,8),f=O((v?1120:1490)*o,7),M=O(9700*o,3.5),x=O(v?100:174,1.8),A=O(425*o,.85),D=(t?.47:.98)*(b?1.3:1),E=Math.round(i*C),I=b||v?0:Math.round(C*(.002+_()*(t?.003:.012))),P=Math.exp(-1/(C*(v?.008:.004)));let q=1,z=1,H=1;const K=Math.exp(-1/(C*.027));for(let j=E;j<Math.min(n.length,E+.14*C);j++){const T=_()-.5;if(n[j]+=h*D*M(T*H),H*=P*P,j-E<I)continue;const L=T*q,$=g(L)+(t||v?.91:.62)*f(L),W=x(L)*(v?.8:.34)+.145*A(T*z);n[j]+=h*($+W),q*=P,z*=K}}let c=.04+.04*s();for(;c*C<n.length;){const i=3+Math.floor(s()*(t?10:6)),o=(t?.086:.112)+.04*s();for(let h=0;h<i&&c*C<n.length;h++){const v=h===i-1,b=.58+.5*s(),_=(.93+.17*s())*(v?.92:1);d(c,_,b,v,!1),d(c+.04+.057*s(),_,b*(v?.88:.48),v,!0),c+=o*(.68+.8*s())}c+=.18+s()*.41}Ue(n,15100)}function dt(n,e){const t=e%2,s=V(e),a=V(e,1),u=ke(V(e,2),1.5),m=ke(V(e,3),.28),d=O(t?315:390,.85),c=O(t?3680:1470,1),i=O(t?5880:9600,2.3);for(let h=0;h<n.length;h++){const v=1+.24*u()+.1*m();n[h]=v*((t?.44:.65)*d(a()-.5)+(t?.68:.46)*c(a()-.5)+(t?.34:.48)*i(a()-.5))}let o=3;for(let h=s()*.04;h*C<n.length;){const v=V(e,++o),b=s()<.088,_=.72+.66*s(),g=O((b?42:580+2700*s())*_,b?4:1.8),f=O((b?338:5480)*_,1.7),M=b?(.58+.5*s())*(t?.84:1.77):.33+1.3*s()**3,x=Math.exp(-1/(C*(b?.036:.003)*_)),A=Math.round(h*C),D=Math.min(n.length,A+(b?.26:.027)*C);let E=1;for(let I=A;I<D;I++){const P=(v()-.5)*E;n[I]+=M*(g(P)+(b?.96:1.18)*f(P*E)),E*=x}h+=.001-Math.log(1-s())*(t?.012:.016)}Ue(n,t?14500:12500)}function ft(n,e){const t=e%2,s=V(e),a=V(e,1),u=O(83,.9),m=O(325,.9),d=O(850,1.2),c=ke(V(e,2),1.2),i=[];for(let f=0;f<n.length;f++)n[f]=(1+.12*c())*(.66*u(a()-.5)+.57*m(a()-.5)+.31*d(a()-.5));let o=(t?1.36:2.45)+.87*s();const h=t?2:5;let v=3;for(;o<n.length/C+h;){const f=V(e,++v);s()<.55&&i.push(o+(t?.44:1.1)+.32*s());const M=(t?.24:1.83)*(.86+.32*s()),x=(t?100:70)*(.96+.14*s()),A=(t?4.6:3.8)*(.82+.36*s()),D=O(t?210:435,2.2),E=O(t?1070:590,1.5),I=O(t?1740:890,1.4);let P=s()*2*Math.PI;const q=Math.max(0,Math.ceil((o-h)*C)),z=Math.min(n.length,Math.ceil((o+h)*C));for(let H=q;H<z;H++){const K=H/C-o,j=K/M,T=j/Math.sqrt(1+j*j),L=Math.min(1,(h-Math.abs(K))*2),$=A*L/(1+j*j);P+=we*x*(1-(t?.082:.045)*T);const W=Math.sin(P)+.36*Math.sin(P*2)+.2*Math.sin(P*4)+.14*Math.sin(P*6),Z=D(f()-.5),ne=E(f()-.5),G=I(f()-.5);n[H]+=$*(t?.28*W+.35*Z+.69*ne+(.47-.21*T)*G:(.92-.2*T)*W+.51*Z+.3*ne+.075*G)}o+=(t?3.35:6.2)+1.65*s()}Ue(n,t?3600:1370);const b=V(e,3),_=O(9100,1.6);for(let f=0;f<n.length;f++)n[f]+=.059*_(b()-.5);const g=V(e,-1);for(const f of i){const M=O(5600+900*g(),28),x=Math.round(f*C);for(let A=x;A<Math.min(n.length,x+C*.38);A++){const D=(A-x)/C;n[A]+=.29*Math.sin(Math.PI*D/.38)**2*M(g()-.5)}}}function ht(n,e,t){const s=new Float32Array(e);return n!=="clean"&&{fan:ut,typing:ct,rain:dt,traffic:ft}[n](s,t),s}const gn=["fan","typing","rain","traffic","clean"],nn=731;function mt({scene:n,seed:e,renderer:t}){if(t!=="recorded")return[];switch(n){case"fan":return[e%2?"desk":"laptop"];case"rain":return[e%2?"shower":"window","drop","drip"];case"typing":return["key","switch","space","return"];case"traffic":return["road",e%2?"pass":"engine","brake"];case"clean":return[]}}function Ne(n,e,t){const s=e*48,a=n.length-s;let u=t*a;return(m=1)=>{const d=Math.floor(u),c=u-d,i=h=>n[h]*(1-c)+(n[h+1]??n[s])*c;let o=i(d+s);if(d>=a-s){const h=d-(a-s),v=(h+c)/s*Math.PI/2;o=o*Math.cos(v)+i(h)*Math.sin(v)}return u=(u+m)%a,o}}function pt(n,e,t){let s=e.seed;const a=()=>(s=Math.imul(s,1664525)+1013904223>>>0,s/4294967296),u=new Float32Array(n),m=n/C,d=e.seed%2;function c(i,o,h,v=1,b=0){const _=Math.round(o*C);for(let g=Math.max(0,-_);g+_<n&&g*v<i.length-1;g++){const f=g*v,M=Math.floor(f),x=b?Math.min(1,f/b,(i.length-1-f)/b):1;u[_+g]+=x*h*(i[M]+(i[M+1]-i[M])*(f-M))}}if(e.scene==="fan"){const i=Ne(d?t.desk:t.laptop,450,a());let o=0;const h=.65+a()*.6;for(let v=0;v<n;v++){const b=Math.sin(v/C*h);o+=.09*(a()-.5-o),u[v]=i(1+.016*b)*(1+.08*b)+o*.12}}else if(e.scene==="typing"){let i=e.seed;for(let h=0;h<n;h++)i=Math.imul(i,22695477)+1>>>0,u[h]=(i/4294967296-.5)*.001;let o=.045;for(;o<m;){const h=3+Math.floor(a()*(d?10:6));for(let v=0;v<h&&o<m;v++){const b=v===h-1?a()<.35?"return":"space":a()<(d?.75:.25)?"key":"switch",_=t[b],g=Math.floor(_.length*.46),f=.9+.21*a(),M=.5+.5*a();c(_.subarray(0,g),o,M,f,C*.002),c(_.subarray(g),o+.032+a()*.054,M*.86,f,C*.002),o+=(d?.076:.11)+.096*a()}o+=.19+.48*a()}}else if(e.scene==="rain"){const i=Ne(d?t.shower:t.window,600,a());for(let o=0;o<n;o++)u[o]=i()*(.88+.12*Math.sin(o/C*1.5));for(let o=a()*.2;o<m;o+=(.07+a()*.28)*(1+.5*Math.sin(o)))c(a()<.5?t.drip:t.drop,o,(d?.32:.65)*(.35+a()),.75+a()*.55)}else if(e.scene==="traffic"){const i=Ne(t.road,650,a());for(let o=0;o<n;o++)u[o]=i()*.42;for(let o=-.72+a()*.8;o<m;o+=(d?3.4:6)+a()*1.6)c(d?t.pass:t.engine,o,.69+a()*.25,.9+.2*a()),a()<.5&&c(t.brake,o+(d?2.45:4.9),.21,.87+a()*.2)}return u}function gt(n,e){const t=[],s=C/50;let a=0;for(let o=0;o<n.length;o+=s){let h=0,v=0;const b=Math.min(n.length,o+s);for(let g=o;g<b;g++)h+=n[g]**2,v+=e[g]**2;const _=h/(b-o);a=Math.max(a,_),t.push({voice:h,background:v,power:_,size:b-o})}const u=Math.max(1e-7,a*10**-3.5);let m=0,d=0,c=0,i=0;for(const o of t)o.power>=u?(m+=o.voice,d+=o.background):(c+=o.background,i+=o.size);return{voice:m,background:d,pauseRms:i?Math.sqrt(c/i):null}}function bt(n,e,t){const{scene:s,seed:a,snr:u,renderer:m}=e,d={samples:n,noise:null,gain:1,noiseGain:0,achieved:null,peak:0};if(s==="clean"||!n.length)return d;const c=m==="legacy",i=m==="recorded"?pt(n.length,e,t):(c?lt:ht)(s,n.length,a),o=gt(n,i);if(!o.voice||!o.background)return d;const h=x=>x.reduce((A,D)=>A+D*D,0),v=c?h(n)/h(i):o.voice/o.background,b=Math.sqrt(v)*10**(-u/20),_=new Float32Array(n.length);let g=0;for(let x=0;x<_.length;x++)_[x]=n[x]+i[x]*b,g=Math.max(g,Math.abs(_[x]));const f=g>.95?.95/g:1;for(let x=0;x<_.length;x++)_[x]*=f,i[x]*=b*f;const M=10*Math.log10(o.voice/(o.background*b**2));return{samples:_,noise:i,gain:f,noiseGain:b,achieved:M,peak:g*f}}const _t=[{id:"en-us",language:"English (US)",voice:"Heart",model:"Kokoro 82M",text:"The coffee shop on the corner just opened. Want to grab a table by the window before it gets busy?"},{id:"es",language:"Español",voice:"Alex",model:"Kokoro 82M",text:"Acabo de llegar a la estación. Te espero junto a la entrada principal, donde venden flores."},{id:"pt-br",language:"Português (Brasil)",voice:"Dora",model:"Kokoro 82M",text:"Hoje eu acordei bem cedo e fui caminhar na praia. O sol estava nascendo atrás das montanhas."},{id:"fr",language:"Français",voice:"Siwis",model:"Kokoro 82M",text:"Il reste encore un peu de temps avant le concert. On peut faire un tour dans le quartier si tu veux."},{id:"it",language:"Italiano",voice:"Nicola",model:"Kokoro 82M",text:"Ho preparato la cena per tutti. Se passi dal mercato, puoi prendere del pane fresco e qualche pomodoro?"},{id:"ja",language:"日本語",voice:"Alpha",model:"Kokoro 82M",text:"明日は天気がよさそうですね。少し早く起きて、海まで散歩に行きませんか。"},{id:"zh",language:"普通话",voice:"Xiaobei",model:"Kokoro 82M",text:"我在公园里发现了一条小路，沿着小路一直走，就能看到一座漂亮的小桥。"},{id:"hi",language:"हिन्दी",voice:"Omega",model:"Kokoro 82M",text:"आज मेरे भाई का जन्मदिन है। हम सब मिलकर उसके लिए गाना गाने वाले हैं।"},{id:"en-gb",language:"English (UK)",voice:"George",model:"Kokoro 82M",text:"The train leaves in about twenty minutes. We've got just enough time to pick up the tickets and find our platform."}],vt=[{id:"es-mx",language:"Español (México)",voice:"Regina",text:"¿Me escuchas bien? Estoy saliendo de la oficina. Si quieres, nos vemos en la cafetería de siempre."},{id:"es-es",language:"Español (España)",voice:"Iker",text:"¿Te acuerdas de aquel viaje a la montaña? Salimos muy temprano y vimos amanecer desde el tren."},{id:"de",language:"Deutsch",voice:"Anton",text:"Der Bus kommt in fünf Minuten. Wenn wir uns beeilen, schaffen wir es noch rechtzeitig zum Bahnhof."},{id:"demo",language:"English",voice:"Phonon",text:"Can you hear the fan in the background? Switch between the two tracks, and listen to the quiet spaces between my words."}],se=[..._t,...vt.map(n=>({...n,model:"Gradium Phonon 40M"}))];function yt(){const n=new URLSearchParams(location.search).get("voice"),e=se.find(t=>t.id===n);if(e)return e;for(const t of navigator.languages){const s=t.toLowerCase(),a=se.find(u=>u.id===s)??se.find(u=>u.id.split("-")[0]===s.split("-")[0]);if(a)return a}return se[0]}async function tn(n){const e=await new OfflineAudioContext(1,1,C).decodeAudioData(n),t=new Float32Array(e.length);for(let s=0;s<e.numberOfChannels;s++){const a=e.getChannelData(s);for(let u=0;u<a.length;u++)t[u]+=a[u]/e.numberOfChannels}return t}function wt(n){const e=N(yt().id),t=B(()=>se.find(T=>T.id===e.value)??se[0]),s=new URLSearchParams(location.search),a=N(gn.find(T=>T===s.get("scene"))??"fan"),u=Number(s.get("snr")||"6"),m=N(u>=-6&&u<=24?Math.round(u*2)/2:6),d=Number(s.get("seed")||nn),c=N(Number.isInteger(d)&&d>=1&&d<=999999?d:nn),i=s.get("mix"),o=N(i==="legacy"||i==="synthetic"?i:"recorded"),h=N(!1),v=ce(null),b=N(null),_=ce(),g=ce(null),f=ce(null),M=N("loading"),x=ce({type:"starting"}),A=it(g,f,v),D=new Map;let E,I,P="";function q(){if(_.value)return;const T=new URL(location.href);T.searchParams.set("voice",e.value),T.searchParams.set("scene",a.value),T.searchParams.set("snr",String(m.value)),T.searchParams.set("seed",String(c.value)),T.searchParams.set("mix",h.value?"synthetic":o.value),history.replaceState(history.state,"",T)}async function z(T,L){const $=D.get(T);if($)return $;const W=await fetch(new URL(T,document.baseURI),{signal:L});if(!W.ok)throw new Error("Sample unavailable");const Z=await tn(await W.arrayBuffer());return L.throwIfAborted(),D.set(T,Z),Z}async function H(){E?.abort(),I?.abort();const T=E=new AbortController,{signal:L}=T,$=_.value,W=t.value.id,Z=!$&&P===W?A.position.value:0;A.stopPlayback(Z),M.value="decoding",x.value={type:"idle"},g.value=f.value=v.value=null,b.value=null,h.value=!1;const ne={scene:a.value,snr:m.value,seed:c.value,renderer:o.value};try{const G=$?await tn(await $.arrayBuffer()):await z(`audio/${W}.wav`,L);if(L.aborted)return;let Y=G;if(!$){const le={};try{await Promise.all(mt(ne).map(async J=>{le[J]=await z(`noise/${J}.flac`,L)}))}catch{if(L.aborted)return;h.value=!0,ne.renderer="synthetic"}if(L.aborted)return;const ee=bt(G,ne,le);Y=ee.samples,v.value=ee.noise,b.value=ee.achieved,q()}g.value={samples:Y,sampleRate:C},P=$?"":W,M.value="ready",A.resetTimeline(Y.length/C,Z),K()}catch(G){if(L.aborted)return;M.value="unavailable",x.value={type:$?"decodeFailed":"sampleUnavailable"},console.warn(fn(G))}}async function K(){if(!g.value)return;I?.abort(),I=new AbortController;const{signal:T}=I;A.stopPlayback(A.position.value);const{samples:L,sampleRate:$}=g.value,{backend:W,attenuationDb:Z,vadThreshold:ne,lookahead:G}=n;f.value=null,W!=="rnnoise"&&(x.value={type:"loadingModel",engine:W});try{let Y;if(W==="rnnoise"||W==="hush"){const ee=W==="hush"?await Ie(W):null;if(T.aborted)return;const J=performance.now();f.value=ee?Qn(L,$,Z,ee):Xn(L,$,Z,ne,G),Y=performance.now()-J}else{const ee=re=>{T.aborted||(x.value={type:"processing",percent:re})},J=W==="voice-isolator"?await Cn(L,T,ee):await ot(W,L,T,ee);if(T.aborted)return;f.value=J.output,Y=J.elapsed}const le=L.length/$*1e3/Math.max(.1,Y);x.value={type:"processed",elapsed:Y,speed:le}}catch(Y){T.aborted||(x.value={type:"processingFailed",error:Y})}}function j(){_.value?_.value=void 0:e.value=se[(se.indexOf(t.value)+1)%se.length].id}return ie([e,a,m,c,o,_],()=>{H()}),ie(n,()=>{K()}),Me(()=>{E?.abort(),I?.abort()}),{voiceId:e,voice:t,scene:a,level:m,seed:c,renderer:o,noise:v,achieved:b,fallback:h,localFile:_,clip:g,denoised:f,clipStatus:M,processStatus:x,loadClip:H,nextVoice:j,...A}}function kt(n,e,t){const s=new DataView(new ArrayBuffer(44+e.length*2));function a(m,d){for(let c=0;c<d.length;c++)s.setUint8(m+c,d.charCodeAt(c))}a(0,"RIFF"),s.setUint32(4,s.byteLength-8,!0),a(8,"WAVEfmt "),s.setUint32(16,16,!0),s.setUint16(20,1,!0),s.setUint16(22,1,!0),s.setUint32(24,n.sampleRate,!0),s.setUint32(28,n.sampleRate*2,!0),s.setUint16(32,2,!0),s.setUint16(34,16,!0),a(36,"data"),s.setUint32(40,s.byteLength-44,!0),e.forEach((m,d)=>{s.setInt16(44+d*2,Math.min(32767,Math.max(-32768,Math.round(m*32768))),!0)});const u=document.createElement("a");u.href=URL.createObjectURL(new Blob([s],{type:"audio/wav"})),u.download=t.replace(/\.[^.]*$/,"")+"-denoised.wav",u.click(),setTimeout(()=>URL.revokeObjectURL(u.href),1e3)}const sn={"Isolator busy":"isolatorBusy","Isolator duration":"isolatorDuration","Cannot start ONNX Runtime":"onnxStartup","Inference fell behind. Try FastEnhancer tiny or RNNoise.":"inferenceBehind","Unexpected FastEnhancer input":"unexpectedEnhancerInput","Invalid model output":"invalidModelOutput"};function Oe(n){if(n instanceof hn)return y("studio.diagnostics.downloadModel",{file:n.file});const e=fn(n);return Object.hasOwn(sn,e)?y(`studio.diagnostics.${sn[e]}`):e}const xt=`(() => {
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
`,Mt=`let wasm_bindgen = (function(exports) {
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
`,At=""+new URL("nnnoiseless_bg-C4S40Mrx.wasm",import.meta.url).href,St=48e3,Tt=16e3,Ft=`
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
`;async function Rt(n){const e=new Blob([Ft,Mt,`
`,xt],{type:"application/javascript"}),t=URL.createObjectURL(e);try{await n.audioWorklet.addModule(t)}finally{URL.revokeObjectURL(t)}}function Ct(n){const e=N("idle"),t=N(0),s=N(!1),a=ce();let u;function m(){const c=u;if(u=void 0,c){const{ctx:i,stream:o,node:h,source:v,worker:b}=c;b?.terminate(),h&&(h.port.onmessage=null,h.port.close(),h.disconnect()),v?.disconnect(),o?.getTracks().forEach(_=>_.stop()),i&&i.state!=="closed"&&i.close()}e.value="idle",t.value=0}async function d(){const{backend:c}=n;if(u||c==="voice-isolator")return;const i={};u=i,a.value=void 0,e.value="starting";function o(h){u===i&&(m(),a.value={type:"unavailable",error:h})}try{const h=c==="rnnoise"?void 0:await Ie(c);if(u!==i)return;const v=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1}});if(u!==i){v.getTracks().forEach(f=>f.stop());return}i.stream=v;const b=i.ctx=new AudioContext({sampleRate:c==="hush"?Tt:St});if(await b.resume(),u!==i||(await Rt(b),u!==i))return;const _=i.node=new AudioWorkletNode(b,"nnnoiseless-denoiser",{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]});if(_.port.onmessage=({data:f})=>{u===i&&(f.type==="vad"?t.value=Math.max(0,Math.min(1,f.value)):f.type==="ready"?e.value="running":f.type==="error"&&o(f.message))},c==="rnnoise"||c==="hush"){const f=await(await fetch(At)).arrayBuffer();if(u!==i)return;const M=await WebAssembly.compile(f);if(u!==i)return;_.port.postMessage({type:"init",module:M,backend:c,modelBytes:h,attenuationDb:n.attenuationDb,vadThreshold:n.vadThreshold})}else{const f=i.worker=pn();f.onerror=A=>o(A.message||"Cannot start ONNX Runtime"),f.onmessage=({data:A})=>o(A.error);const{port1:M,port2:x}=new MessageChannel;_.port.postMessage({type:"enhancer",port:M},[M]),f.postMessage({bytes:h,port:x},[x])}(i.source=b.createMediaStreamSource(v)).connect(_),_.connect(b.destination),_.port.postMessage({type:"bypass",value:s.value})}catch(h){o(h)}}return ie(()=>n.backend,()=>{u&&(m(),a.value={type:"backendChanged"})}),ie([()=>n.attenuationDb,()=>n.vadThreshold],([c,i])=>{const o=u?.node?.port;o?.postMessage({type:"attenuation",value:c}),o?.postMessage({type:"vadThreshold",value:i})}),ie(s,c=>{u?.node?.port.postMessage({type:"bypass",value:c})}),Me(m),{micStatus:e,micError:a,meter:t,bypass:s,startMic:d,stopMic:m}}const Et={viewBox:"0 0 54 40",class:"scene-icon","aria-hidden":"true"},Dt={class:"blades"},Ut=["transform"],Wt={key:4,class:"silence"},Lt=xe({__name:"SceneIcon",props:{scene:{}},setup(n){return(e,t)=>(F(),R("svg",Et,[n.scene==="fan"?(F(),R(Q,{key:0},[t[1]||(t[1]=r("path",{d:"M24 29 22 35h10l-2-6M17 36h20"},null,-1)),t[2]||(t[2]=r("circle",{cx:"27",cy:"17",r:"14.5"},null,-1)),r("g",Dt,[(F(),R(Q,null,oe([0,120,240],s=>r("path",{key:s,transform:"rotate("+s+" 27 17)",d:"M26 16C22 11 24 4 30 6S37 14 28 17Z",class:"paint"},null,8,Ut)),64)),t[0]||(t[0]=r("circle",{cx:"27",cy:"17",r:"2",fill:"currentColor"},null,-1))])],64)):n.scene==="typing"?(F(),R(Q,{key:1},[t[3]||(t[3]=Ze('<path d="M21 10V7c0-6 12 1 12-5M4 30v2a2 2 0 0 0 2 2h42a2 2 0 0 0 2-2v-2" data-v-efb80389></path><rect x="4" y="10" width="46" height="21" rx="3" data-v-efb80389></rect><g class="keys" data-v-efb80389><path d="M9 15h2m4 0h2m4 0h2m4 0h2m4 0h2m4 0h5M9 20h5m4 0h2m4 0h2m4 0h2m4 0h2m4 0h2M9 25h4m27 0h5" data-v-efb80389></path><rect class="paint" x="17" y="24" width="19" height="3" rx="1" data-v-efb80389></rect></g>',3))],64)):n.scene==="rain"?(F(),R(Q,{key:2},[t[4]||(t[4]=r("path",{d:"M17 22a7 7 0 0 1-1-14 10 10 0 0 1 18 1 6 6 0 0 1 7 2 6 6 0 0 1-1 11Z"},null,-1)),t[5]||(t[5]=r("g",{class:"drops"},[r("path",{d:"m17 26-3 6m10-6-5 10m12-10-3 6m10-6-5 10"})],-1))],64)):n.scene==="traffic"?(F(),R(Q,{key:3},[t[6]||(t[6]=Ze('<path d="M2 20h7M5 25h5M2 30h11" data-v-efb80389></path><g class="car" data-v-efb80389><path d="M15 28H12v-7l5-2 5-8h13l7 8 8 2v7h-4m-8 0H24M17 19h25M30 12v7M46 23h3" data-v-efb80389></path><circle class="paint" cx="20" cy="28" r="4" data-v-efb80389></circle><circle class="paint" cx="42" cy="28" r="4" data-v-efb80389></circle></g>',2))],64)):(F(),R("g",Wt,[...t[7]||(t[7]=[r("path",{d:"M4 21h8c5 0 5-12 10-12s5 23 10 23 5-11 10-11h8"},null,-1),r("path",{class:"drops",d:"M39 5v9m-4.5-4.5h9M47 13v4m-2-2h4"},null,-1)])]))]))}}),$t=En(Lt,[["__scopeId","data-v-efb80389"]]),Bt=["aria-label"],Nt={class:"source-control"},Ot={for:"voice"},Pt={class:"voice-control"},zt=["disabled"],Ht=["value","lang"],It=["aria-label","title","disabled"],jt=["disabled"],Vt={role:"status"},qt=["value","aria-label"],Kt={class:"scene-bank"},Gt={id:"scenes"},Xt=["data-scene","aria-pressed","disabled","onClick"],Qt={class:"scene-actions"},Zt=["aria-pressed","disabled"],Yt=["disabled"],Jt=["disabled"],es={key:0,class:"fallback",role:"status"},ns={class:"level-control"},ts={class:"row"},ss={for:"level"},rs={for:"snr"},as=["disabled"],os=["value"],is=["value"],ls=["disabled","aria-label","aria-valuetext"],us={class:"measured",id:"actual-snr"},cs=xe({__name:"SceneMixer",props:Ye({ready:{type:Boolean},fallback:{type:Boolean},achieved:{},engine:{},solo:{type:Boolean},hasNoise:{type:Boolean}},{voice:{required:!0},voiceModifiers:{},scene:{required:!0},sceneModifiers:{},level:{required:!0},levelModifiers:{},seed:{required:!0},seedModifiers:{},renderer:{required:!0},rendererModifiers:{}}),emits:Ye(["preview","next","retry"],["update:voice","update:scene","update:level","update:seed","update:renderer"]),setup(n){const e=me(n,"voice"),t=me(n,"scene"),s=me(n,"level"),a=me(n,"seed"),u=me(n,"renderer"),m=n,d=N(s.value),c=[{value:15,label:"light"},{value:6,label:"medium"},{value:0,label:"heavy"}],i=B(()=>t.value==="clean"),o=N(""),h=N(!1),v=_=>ue(_,{maximumFractionDigits:1,signDisplay:"exceptZero"})+" dB";ie(s,_=>{d.value=_}),ie([e,t,s,u,a,()=>m.engine,()=>m.fallback],()=>{h.value=!1,o.value=""});async function b(){const _=new URLSearchParams({voice:e.value,scene:t.value,seed:String(a.value),snr:String(s.value),mix:m.fallback?"synthetic":u.value,engine:m.engine}),g=ze("./index.html?"+_);try{await navigator.clipboard.writeText(g),h.value=!0}catch{o.value=g}}return(_,g)=>(F(),R("section",{id:"library",class:"library","aria-label":l(y)("studio.library.label")},[r("div",Nt,[r("label",Ot,k(l(y)("studio.library.voice")),1),r("div",Pt,[he(r("select",{id:"voice","onUpdate:modelValue":g[0]||(g[0]=f=>e.value=f),disabled:!n.ready},[(F(!0),R(Q,null,oe(l(se),f=>(F(),R("option",{key:f.id,value:f.id,lang:f.id==="demo"?"en":f.id},k(f.language)+" · "+k(f.voice),9,Ht))),128))],8,zt),[[Pe,e.value]]),r("button",{id:"btn-demo",type:"button","aria-label":l(y)("studio.nextVoice"),title:l(y)("studio.nextVoice"),disabled:!n.ready,onClick:g[1]||(g[1]=f=>_.$emit("next"))},[...g[9]||(g[9]=[r("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[r("path",{d:"M4 12h15m-6-6 6 6-6 6"})],-1)])],8,It)]),r("button",{id:"share",class:"link-button",type:"button",disabled:!n.ready,onClick:b},[g[10]||(g[10]=r("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[r("path",{d:"m9 15 6-6m-4-3 2-2a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l3-3"})],-1)),r("span",Vt,k(l(y)(h.value?"studio.mixer.copied":"studio.mixer.share")),1)],8,jt),o.value?(F(),R("input",{key:0,value:o.value,readonly:"","aria-label":l(y)("studio.mixer.share"),onFocus:g[2]||(g[2]=f=>f.target.select())},null,40,qt)):te("",!0)]),r("fieldset",Kt,[r("legend",null,k(l(y)("studio.library.background")),1),r("div",Gt,[(F(!0),R(Q,null,oe(l(gn),f=>(F(),R("button",{key:f,type:"button","data-scene":f,"aria-pressed":f===t.value,disabled:!n.ready,onClick:M=>t.value=f},[ge($t,{scene:f},null,8,["scene"]),r("span",null,k(l(y)("studio.library.scenes."+f)),1)],8,Xt))),128))]),r("div",Qt,[r("button",{id:"solo",class:"link-button",type:"button","aria-pressed":n.solo,disabled:!n.hasNoise,onClick:g[3]||(g[3]=f=>_.$emit("preview"))},[g[11]||(g[11]=r("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[r("path",{d:"M3 9v6h4l5 4V5L7 9H3m13-1q4 4 0 8m3-11q7 7 0 14"})],-1)),X(" "+k(l(y)("studio.mixer.solo")),1)],8,Zt),r("button",{class:"link-button",id:"take",type:"button",disabled:i.value||!n.ready,onClick:g[4]||(g[4]=f=>a.value=a.value>=999999?2:a.value+1)},[g[12]||(g[12]=r("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[r("path",{d:"M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q3 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3"})],-1)),X(" "+k(l(y)("studio.mixer.take")),1)],8,Yt),r("button",{id:"renderer",class:"link-button",type:"button",disabled:i.value||!n.ready,onClick:g[5]||(g[5]=f=>n.fallback?_.$emit("retry"):u.value=u.value==="recorded"?"synthetic":"recorded")},k(l(y)(n.fallback?"studio.mixer.retry":u.value==="recorded"?"studio.mixer.legacy":"studio.mixer.recorded")),9,Jt)]),n.fallback?(F(),R("p",es,k(l(y)("studio.mixer.fallback")),1)):te("",!0)]),r("div",ns,[r("div",ts,[r("label",ss,k(l(y)("studio.library.level")),1),r("output",rs,k(i.value?"—":v(d.value)),1)]),he(r("select",{id:"level","onUpdate:modelValue":g[6]||(g[6]=f=>s.value=f),disabled:!n.ready||i.value},[c.some(f=>f.value===s.value)?te("",!0):(F(),R("option",{key:0,value:s.value},k(v(s.value))+" SNR",9,os)),(F(),R(Q,null,oe(c,f=>r("option",{key:f.value,value:f.value},k(l(y)("studio.library.levels."+f.label)),9,is)),64))],8,as),[[Pe,s.value]]),he(r("input",{id:"snr","onUpdate:modelValue":g[7]||(g[7]=f=>d.value=f),disabled:!n.ready||i.value,type:"range",min:"-6",max:"24",step:"0.5","aria-label":l(y)("studio.mixer.snr"),"aria-valuetext":v(d.value),style:fe({"--level":(d.value+6)/.3+"%"}),onChange:g[8]||(g[8]=f=>s.value=d.value)},null,44,ls),[[on,d.value,void 0,{number:!0}]]),r("p",us,[X(k(l(y)("studio.mixer.measured"))+" ",1),r("b",null,k(n.achieved===null?"—":v(n.achieved)),1)])])],8,Bt))}});function ds(n){return n==="rnnoise"||n==="hush"||ln&&n==="voice-isolator"||mn.some(e=>e===n)}function fs(){const n=new URLSearchParams(location.search).get("engine"),e=Dn({backend:ds(n)?n:"rnnoise",attenuationDb:0,vadThreshold:0,lookahead:0});function t(){e.attenuationDb=e.vadThreshold=e.lookahead=0}return{settings:e,resetSettings:t}}const hs={class:"topbar"},ms=["href"],ps=["href"],gs={class:"intro"},bs={class:"actions"},_s=["disabled"],vs={class:"filebutton primary"},ys=["aria-label","disabled"],ws={class:"studio"},ks=["data-playing","aria-label"],xs={class:"clip"},Ms={id:"clip-info",role:"status"},As={id:"format"},Ss=["lang","hidden"],Ts=["id","aria-label","aria-keyshortcuts","title","data-active","disabled","onClick"],Fs=["title"],Rs={class:"transport"},Cs=["aria-label"],Es={id:"position"},Ds=["max","value","disabled","aria-label","aria-valuetext"],Us={id:"duration"},Ws={class:"results"},Ls={id:"process-time",role:"status"},$s=["disabled"],Bs={class:"settings","aria-labelledby":"settings-title"},Ns={class:"row"},Os={id:"settings-title"},Ps=["hidden"],zs={for:"ctl-backend"},Hs=["disabled"],Is={key:0,value:"voice-isolator"},js={id:"enhancers",label:"FastEnhancer · ONNX · 48 kHz"},Vs=["value"],qs=["hidden"],Ks={id:"model-name"},Gs={id:"model-description"},Xs={key:0,id:"model-specs"},Qs=["href"],Zs={class:"result-values"},Ys=["hidden"],Js={class:"row"},er=["for"],nr=["id","for"],tr=["id","onUpdate:modelValue","max","step","disabled"],sr={class:"mic-title"},rr={id:"mic-title"},ar=["hidden"],or={class:"row"},ir={id:"meter-label"},lr={id:"vad-value"},ur=["aria-valuenow"],cr=["hidden"],dr=["disabled"],fr=["disabled"],hr=["hidden"],mr={href:"./licenses/models.txt"},pr={id:"badge-version"},gr={id:"badge-isa"},br=["hidden"],_r=["href"],vr={href:"./noise/credits.json"},yr=xe({__name:"Studio",setup(n){const{settings:e,resetSettings:t}=fs(),{voiceId:s,voice:a,scene:u,level:m,seed:d,renderer:c,noise:i,achieved:o,fallback:h,localFile:v,clip:b,denoised:_,clipStatus:g,processStatus:f,loadClip:M,nextVoice:x,position:A,duration:D,activeTrack:E,stopPlayback:I,play:P,seek:q}=wt(e),{micStatus:z,micError:H,meter:K,bypass:j,startMic:T,stopMic:L}=Ct(e),$=N("loading"),W=ce(),Z=N(""),ne=N(""),G=B(()=>$.value==="ready"),Y=B(()=>On.wasm.find(S=>Pn(S)===e.backend)),le=N(new URLSearchParams(location.search).get("engine")===e.backend),ee=B(()=>ze(le.value?"./comparison.html?engine="+e.backend+"#frontier":"./comparison.html#frontier")),J=B(()=>e.backend==="rnnoise"),re=B(()=>e.backend==="hush"),ae=B(()=>e.backend==="voice-isolator"),bn=B(()=>ae.value?"Voice Isolator · FP16":re.value?"Hush · 16 kHz":"FastEnhancer · "+e.backend),_n=B(()=>ae.value?y("studio.settings.isolatorDescription"):re.value?y("studio.settings.hushDescription"):y(`studio.settings.models.${e.backend}`)),vn=B(()=>y(J.value?"studio.mic.speechEstimate":re.value?"studio.mic.signalQuality":"studio.mic.outputPeak")),Ae=B(()=>!v.value),je=B(()=>v.value?.name??y("studio.clip.sampleName",{language:a.value.language,scene:y(`studio.library.scenes.${u.value}`)})),yn=B(()=>g.value==="ready"?je.value:y(`studio.clip.status.${g.value}`)),wn=B(()=>a.value.model.includes("Phonon")?"https://huggingface.co/melser/phonon-40m-multilingual-onnx":"https://huggingface.co/hexgrad/Kokoro-82M"),Ve=B(()=>en(A.value)),qe=B(()=>en(b.value?D.value:0)),Ke=B(()=>We(A.value,D.value)),kn=B(()=>{const S=H.value;return S?.type==="backendChanged"?y("studio.mic.backendChanged"):S?y("studio.mic.unavailable",{error:Oe(S.error)}):""}),xn=B(()=>{const S=f.value;switch(S.type){case"idle":return"";case"loadingModel":return S.engine==="voice-isolator"?y("studio.processing.loadingIsolator"):S.engine==="hush"?y("studio.processing.loadingHush"):y("studio.processing.loadingEnhancer",{engine:S.engine});case"processing":return y("studio.processing.progress",{progress:ue(S.percent/100,{style:"percent"})});case"processed":return y("studio.processing.complete",{elapsed:ue(S.elapsed,{maximumFractionDigits:0}),speed:ue(S.speed,{minimumFractionDigits:1,maximumFractionDigits:S.speed<1?2:1})});case"processingFailed":return y("studio.processing.failed",{error:Oe(S.error)});default:return y(`studio.processing.${S.type}`)}}),Mn=B(()=>{if(E.value==="before")return b.value?.samples;if(E.value==="after")return _.value??void 0;if(E.value==="noise")return i.value??void 0});function Ge(S){if(!S.altKey||S.ctrlKey||S.metaKey||S.repeat)return;const p=Xe.find(w=>w.label===S.key.toUpperCase());!p||!b.value||p.id==="after"&&!_.value||(S.preventDefault(),P(p.id))}const Xe=[{id:"before",label:"A"},{id:"after",label:"B"}],An=[{id:"attenuation",field:"attenuationDb",max:30,step:1},{id:"vad",field:"vadThreshold",max:.95,step:.05},{id:"lookahead",field:"lookahead",max:6,step:1}];function We(S,p){return(p>0?S/p*100:0)+"%"}function Qe(S){return ue(S,{minimumFractionDigits:2,maximumFractionDigits:2})}function Sn(S){const p=e[S];return S==="lookahead"?y("studio.settings.lookahead.value",p):p?S==="attenuationDb"?y("studio.settings.attenuation.value",{value:ue(p)}):Qe(p):y("studio.settings.off")}function Tn(S){const p=S.currentTarget,w=p.files?.[0];w&&(v.value=w),p.value=""}function Fn(){b.value&&_.value&&kt(b.value,_.value,je.value)}function Rn(){z.value==="running"?L():(I(),T())}Un(()=>{document.title=y("studio.title")});let Le=!0;return Me(()=>{Le=!1,window.removeEventListener("keydown",Ge)}),an(async()=>{window.addEventListener("keydown",Ge);try{if(await at(),!Le)return;Z.value=Zn(),ne.value=Gn(),$.value="ready",M()}catch(S){if(!Le)return;$.value="failed",W.value=S}}),(S,p)=>(F(),R(Q,null,[r("header",hs,[r("a",{class:"brand",href:l(ze)("./index.html")},[...p[14]||(p[14]=[r("svg",{viewBox:"0 0 32 32","aria-hidden":"true"},[r("path",{d:"M4 16h5l3-7 4 14 4-15 3 8h5"})],-1),X(" nnnoiseless ",-1),r("small",null,"/ LAB",-1)])],8,ms),r("a",{class:"compare",href:ee.value},[r("span",null,k(l(y)("studio.compare")),1),p[15]||(p[15]=X()),p[16]||(p[16]=r("span",{"aria-hidden":"true"},"↗",-1))],8,ps),ge(Wn),ge(Ln)]),r("main",null,[r("div",gs,[r("div",null,[r("h1",null,[r("span",null,k(l(y)("studio.heading")),1),p[17]||(p[17]=r("span",null,".",-1))]),r("p",null,k(l(y)("studio.intro")),1)]),r("div",bs,[Ae.value?te("",!0):(F(),R("button",{key:0,id:"btn-demo",type:"button",disabled:!G.value,onClick:p[0]||(p[0]=(...w)=>l(x)&&l(x)(...w))},k(l(y)("studio.useSamples")),9,_s)),r("label",vs,[r("input",{id:"file-input",type:"file",accept:"audio/*","aria-label":l(y)("studio.chooseFile"),disabled:!G.value,onChange:Tn},null,40,ys),p[18]||(p[18]=r("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[r("path",{d:"M12 16V3m-6 6 6-6 6 6M3 15v6h18v-6"})],-1)),r("span",null,k(l(y)("studio.openAudio")),1)])])]),Ae.value?(F(),$n(cs,{key:0,voice:l(s),"onUpdate:voice":p[1]||(p[1]=w=>de(s)?s.value=w:null),scene:l(u),"onUpdate:scene":p[2]||(p[2]=w=>de(u)?u.value=w:null),level:l(m),"onUpdate:level":p[3]||(p[3]=w=>de(m)?m.value=w:null),seed:l(d),"onUpdate:seed":p[4]||(p[4]=w=>de(d)?d.value=w:null),renderer:l(c),"onUpdate:renderer":p[5]||(p[5]=w=>de(c)?c.value=w:null),ready:G.value,engine:l(e).backend,"has-noise":!!l(i),solo:l(E)==="noise",fallback:l(h),achieved:l(o),onPreview:p[6]||(p[6]=w=>l(P)("noise")),onNext:l(x),onRetry:l(M)},null,8,["voice","scene","level","seed","renderer","ready","engine","has-noise","solo","fallback","achieved","onNext","onRetry"])):te("",!0),r("div",ws,[r("section",{class:"deck","data-playing":l(E),"aria-label":l(y)("studio.clip.label")},[r("div",xs,[p[19]||(p[19]=r("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[r("path",{d:"M2 10v4m4-8v12m4-16v20m4-16v12m4-10v8m4-6v4"})],-1)),r("strong",Ms,k(yn.value),1),r("span",As,k(l(b)?l(y)("studio.clip.format"):""),1)]),r("blockquote",{id:"transcript",lang:l(a).id==="demo"?"en":l(a).id,hidden:!Ae.value||!l(b)},k(l(a).text),9,Ss),r("div",{id:"waveforms",style:fe({"--progress":Ke.value})},[(F(),R(Q,null,oe(Xe,w=>r("figure",{key:w.id,class:Te({playing:l(E)===w.id})},[r("figcaption",null,[r("button",{id:`play-${w.id}`,type:"button","aria-label":l(y)(`studio.clip.${w.id}.${l(E)===w.id?"pause":"play"}`),"aria-keyshortcuts":"Alt+"+w.label,title:"Alt + "+w.label,"data-active":l(E)===w.id,disabled:w.id==="before"?!l(b):!l(_),onClick:Se=>l(P)(w.id)},null,8,Ts),r("h2",null,k(l(y)(`studio.clip.${w.id}.title`)),1),r("span",{class:"track",title:"Alt + "+w.label},[p[20]||(p[20]=r("small",null,"Alt + ",-1)),X(k(w.label),1)],8,Fs)]),ge(Kn,{id:`wave-${w.id}`,track:w.id,samples:w.id==="before"?l(b)?.samples??null:l(_),"aria-label":l(y)(`studio.clip.${w.id}.waveform`),onSeek:p[7]||(p[7]=Se=>l(b)&&l(q)(Se*l(D)))},null,8,["id","track","samples","aria-label"])],2)),64)),r("div",Rs,[ge(Vn,{samples:Mn.value,position:l(A),rate:l(b)?.sampleRate??48e3},null,8,["samples","position","rate"]),r("button",{id:"rewind",type:"button","aria-label":l(y)("studio.clip.rewind"),onClick:p[8]||(p[8]=w=>l(q)(0))},[...p[21]||(p[21]=[r("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[r("path",{d:"M5 5v14m14-14L9 12l10 7Z"})],-1)])],8,Cs),r("span",Es,k(Ve.value),1),r("input",{id:"seek",type:"range",min:"0",max:l(D),step:"0.01",value:l(A),disabled:!l(b),"aria-label":l(y)("studio.clip.position"),"aria-valuetext":l(y)("studio.clip.positionReadout",{position:Ve.value,duration:qe.value}),style:fe({"--level":Ke.value}),onInput:p[9]||(p[9]=w=>l(q)(w.currentTarget.valueAsNumber))},null,44,Ds),r("span",Us,k(qe.value),1)])],4),r("div",Ws,[r("span",Ls,k(xn.value),1),r("button",{id:"download",type:"button",disabled:!l(_),onClick:Fn},[p[22]||(p[22]=r("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[r("path",{d:"M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"})],-1)),r("span",null,k(l(y)("studio.clip.save")),1)],8,$s)])],8,ks),r("section",Bs,[r("div",Ns,[r("h2",Os,k(l(y)("studio.settings.title")),1),r("button",{id:"reset",type:"button",hidden:!J.value&&!re.value,onClick:p[10]||(p[10]=(...w)=>l(t)&&l(t)(...w))},k(l(y)("studio.settings.reset")),9,Ps)]),r("label",zs,k(l(y)("studio.settings.engine")),1),he(r("select",{id:"ctl-backend","onUpdate:modelValue":p[11]||(p[11]=w=>l(e).backend=w),onChange:p[12]||(p[12]=w=>le.value=!0),disabled:l(z)==="starting"},[p[23]||(p[23]=r("option",{value:"rnnoise"},"RNNoise — 48 kHz",-1)),p[24]||(p[24]=r("option",{value:"hush"},"Hush — 16 kHz",-1)),l(ln)?(F(),R("option",Is,"Voice Isolator · CPU — 48 kHz")):te("",!0),r("optgroup",js,[(F(!0),R(Q,null,oe(l(mn),w=>(F(),R("option",{key:w,value:w},"FastEnhancer · "+k(w)+k(w==="tono9"?" ★":""),9,Vs))),128))])],40,Hs),[[Pe,l(e).backend]]),r("div",{id:"model-card",hidden:J.value},[J.value?te("",!0):(F(),R(Q,{key:0},[r("strong",Ks,k(bn.value),1),r("p",Gs,k(_n.value),1),re.value?te("",!0):(F(),R("dl",Xs,[r("div",null,[r("dt",null,k(l(y)("studio.settings.runtime")),1),r("dd",null,k(ae.value?"ONNX Runtime · CPU":"ONNX Runtime Web"),1)]),r("div",null,[r("dt",null,k(l(y)("studio.settings.sampleRate")),1),p[25]||(p[25]=r("dd",null,"48 kHz",-1))]),r("div",null,[r("dt",null,k(l(y)("studio.settings.processing")),1),r("dd",null,k(l(y)("studio.settings.onDevice")),1)])])),Y.value?(F(),R("a",{key:1,class:"engine-result",href:ee.value},[r("span",null,[X(k(l(y)("studio.settings.measured"))+" ",1),p[26]||(p[26]=r("span",{"aria-hidden":"true"},"↗",-1))]),r("span",Zs,[r("b",null,k(l(ue)(Y.value.quality,{minimumFractionDigits:2}))+" dB",1),p[27]||(p[27]=X(" SI-SDR ",-1)),r("b",null,k(l(Bn)(Y.value)),1),X(" "+k(l(y)("studio.settings.realtime")),1)])],8,Qs)):te("",!0)],64))],8,qs),(F(),R(Q,null,oe(An,w=>r("div",{key:w.id,class:"field",hidden:!J.value&&!(re.value&&w.id==="attenuation")},[r("div",Js,[r("label",{for:`ctl-${w.id}`},k(l(y)(`studio.settings.${w.id}.label`)),9,er),r("output",{id:`out-${w.id}`,for:`ctl-${w.id}`},k(Sn(w.field)),9,nr)]),he(r("input",{id:`ctl-${w.id}`,"onUpdate:modelValue":Se=>l(e)[w.field]=Se,type:"range",min:"0",max:w.max,step:w.step,disabled:!J.value&&!(re.value&&w.id==="attenuation"),style:fe({"--level":We(l(e)[w.field],w.max)})},null,12,tr),[[on,l(e)[w.field],void 0,{number:!0}]]),r("p",null,k(l(y)(`studio.settings.${w.id}.description`)),1)],8,Ys)),64))])]),r("section",{class:Te(["mic",{"files-only":ae.value}]),"aria-labelledby":"mic-title"},[r("div",sr,[p[28]||(p[28]=r("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[r("rect",{x:"9",y:"2",width:"6",height:"13",rx:"3"}),r("path",{d:"M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8"})],-1)),r("div",null,[r("h2",rr,k(l(y)("studio.mic.title")),1),r("p",null,k(l(y)(ae.value?"studio.mic.filesOnly":"studio.mic.headphones")),1)])]),r("div",{class:"meter-block",hidden:ae.value},[r("div",or,[r("span",ir,k(vn.value),1),r("output",lr,k(Qe(l(K))),1)]),r("div",{class:"meter",role:"meter","aria-labelledby":"meter-label","aria-valuemin":"0","aria-valuemax":"1","aria-valuenow":Number(l(K).toFixed(2))},[r("div",{id:"vad-meter",style:fe({width:We(l(K),1)})},null,4)],8,ur)],8,ar),r("label",{class:"checkbox",hidden:ae.value},[he(r("input",{id:"ctl-bypass",disabled:ae.value,"onUpdate:modelValue":p[13]||(p[13]=w=>de(j)?j.value=w:null),type:"checkbox"},null,8,dr),[[Nn,l(j)]]),r("span",null,k(l(y)("studio.mic.bypass")),1)],8,cr),r("button",{id:"btn-mic",type:"button",disabled:!G.value||ae.value||l(z)==="starting",class:Te({danger:l(z)==="running"}),onClick:Rn},k(l(y)(`studio.mic.status.${l(z)}`)),11,fr),r("p",{id:"mic-error",role:"alert",hidden:!l(H)},k(kn.value),9,hr)],2),r("footer",null,[r("span",null,[r("a",mr,k(l(y)("studio.footer.modelCredits")),1),p[29]||(p[29]=X(" · WebAssembly ",-1)),r("strong",{id:"badge-status",class:Te({ok:G.value,bad:$.value==="failed"})},k(l(y)(`studio.footer.${$.value}`,{error:W.value?l(Oe)(W.value):""})),3),p[30]||(p[30]=X(" · ",-1)),r("span",pr,k(Z.value),1),p[31]||(p[31]=X(" · ",-1)),r("span",gr,k(ne.value),1)]),r("span",{id:"credits",hidden:!Ae.value},[r("span",null,k(l(y)("studio.footer.generatedSpeech")),1),p[34]||(p[34]=X(" · ",-1)),r("a",{id:"voice-model",href:wn.value},k(l(a).model)+" ↗",9,_r),l(i)?(F(),R(Q,{key:0},[p[32]||(p[32]=X(" · ",-1)),r("span",null,k(l(y)(l(h)||l(c)!=="recorded"?"studio.mixer.synthetic":"studio.mixer.field")),1),p[33]||(p[33]=X(" · ",-1)),r("a",vr,k(l(y)("studio.mixer.credits")),1)],64)):te("",!0)],8,br)])])],64))}});await zn();Hn(yr).use(In).mount("#app");
