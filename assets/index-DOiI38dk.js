import{d as ve,H as Je,c as T,F as P,r as te,l as E,z as de,b as A,w as re,o as en,J as ye,k as D,s as ie,P as An,t as p,e as t,Q as qe,R as Sn,S as fe,u as s,g as _,C as ce,D as Le,i as K,y as H,T as nn,U as Ke,f as oe,G as Be,m as he,V as Tn,W as tn,I as Fn,M as Cn,_ as Rn,E as En,X as ue,q as Dn,j as xe,Y as Un,p as Wn,B as Ln,L as Bn,N as $n,O as Nn}from"./platforms-B0znFMxt.js";const On={class:"transport-levels","aria-hidden":"true"},Hn=ve({__name:"TransportMeter",props:{samples:{},position:{},rate:{}},setup(n){const e=n,{reduced:r}=Je(),a=E(()=>{if(!e.samples)return[3,3,3,3,3];if(r.value)return[5,10,16,9,5];const o=Math.round(e.rate*.02),l=Math.round(e.position*e.rate),m=[];for(let f=l-o*5;f<l;f+=o){let d=0;for(let u=Math.max(0,f);u<Math.min(f+o,e.samples.length);u++)d+=e.samples[u]**2;const i=10*Math.log10(d/o+1e-10);m.push(Math.max(3,Math.min(20,(i+60)*.4)))}return m});return(o,l)=>(A(),T("span",On,[(A(!0),T(P,null,te(a.value,(m,f)=>(A(),T("i",{key:f,style:de({height:m+"px"})},null,4))),128))]))}});function Pn(n,e,r){const a=window.devicePixelRatio||1,o=n.clientWidth||600,l=n.clientHeight;n.width=Math.floor(o*a),n.height=Math.floor(l*a);const m=n.getContext("2d");if(!m)return;m.scale(a,a),m.clearRect(0,0,o,l);const f=getComputedStyle(document.documentElement),d=f.getPropertyValue(r==="before"?"--wave-before":"--wave-after"),i=l/2,u=e.length/o;m.strokeStyle=d.trim()||"#888",m.lineWidth=1,m.beginPath();for(let v=0;v<o;v+=1){const k=Math.floor(v*u),w=Math.min(e.length,Math.ceil((v+1)*u));if(k>=e.length)break;let y=1,h=-1;for(let g=k;g<w;g+=1){const M=e[g];M<y&&(y=M),M>h&&(h=M)}m.moveTo(v+.5,i-h*i*.95),m.lineTo(v+.5,i-y*i*.95)}m.stroke(),m.strokeStyle=f.getPropertyValue("--grid").trim()||"#ccc",m.beginPath(),m.moveTo(0,i),m.lineTo(o,i),m.stroke()}const zn=ve({__name:"Waveform",props:{samples:{},track:{}},emits:["seek"],setup(n,{emit:e}){const r=n,a=e,o=D();let l;function m(){const d=o.value;d&&(r.samples?Pn(d,r.samples,r.track):d.getContext("2d")?.clearRect(0,0,d.width,d.height))}function f(d){const i=d.currentTarget;i.clientWidth&&a("seek",d.offsetX/i.clientWidth)}return re(()=>r.samples,m,{flush:"post"}),en(()=>{o.value&&(l=new ResizeObserver(m),l.observe(o.value))}),ye(()=>l?.disconnect()),(d,i)=>(A(),T("canvas",{ref_key:"canvas",ref:o,role:"img",onClick:f},null,512))}});function In(){let n,e;try{const r=C.activeIsa();return n=r[0],e=r[1],Fe(r[0],r[1])}finally{C.__wbindgen_free(n,e,1)}}function jn(n,e,r,a,o){const l=an(n,C.__wbindgen_malloc),m=_e,f=C.denoiseBuffer(l,m,e,r,a,o);var d=rn(f[0],f[1]).slice();return C.__wbindgen_free(f[0],f[1]*4,4),d}function Vn(n,e,r,a){const o=an(n,C.__wbindgen_malloc),l=_e,m=Gn(a,C.__wbindgen_malloc),f=_e,d=C.denoiseHushBuffer(o,l,e,r,m,f);if(d[3])throw Xn(d[2]);var i=rn(d[0],d[1]).slice();return C.__wbindgen_free(d[0],d[1]*4,4),i}function qn(){let n,e;try{const r=C.version();return n=r[0],e=r[1],Fe(r[0],r[1])}finally{C.__wbindgen_free(n,e,1)}}function Kn(){return{__proto__:null,"./nnnoiseless_bg.js":{__proto__:null,__wbg___wbindgen_is_function_1ff95bcc5517c252:function(e){return typeof e=="function"},__wbg___wbindgen_is_object_a27215656b807791:function(e){const r=e;return typeof r=="object"&&r!==null},__wbg___wbindgen_is_string_ea5e6cc2e4141dfe:function(e){return typeof e=="string"},__wbg___wbindgen_is_undefined_c05833b95a3cf397:function(e){return e===void 0},__wbg___wbindgen_throw_344f42d3211c4765:function(e,r){throw new Error(Fe(e,r))},__wbg_call_a6e5c5dce5018821:function(){return Me(function(e,r,a){return e.call(r,a)},arguments)},__wbg_crypto_38df2bab126b63dc:function(e){return e.crypto},__wbg_getRandomValues_c44a50d8cfdaebeb:function(){return Me(function(e,r){e.getRandomValues(r)},arguments)},__wbg_length_1f0964f4a5e2c6d8:function(e){return e.length},__wbg_msCrypto_bd5a034af96bcba6:function(e){return e.msCrypto},__wbg_new_with_length_e6785c33c8e4cce8:function(e){return new Uint8Array(e>>>0)},__wbg_node_84ea875411254db1:function(e){return e.node},__wbg_process_44c7a14e11e9f69e:function(e){return e.process},__wbg_prototypesetcall_4770620bbe4688a0:function(e,r,a){Uint8Array.prototype.set.call(Ge(e,r),a)},__wbg_randomFillSync_6c25eac9869eb53c:function(){return Me(function(e,r){e.randomFillSync(r)},arguments)},__wbg_require_b4edbdcf3e2a1ef0:function(){return Me(function(){return module.require},arguments)},__wbg_static_accessor_GLOBAL_4ef717fb391d88b7:function(){const e=typeof global>"u"?null:global;return Ae(e)?0:pe(e)},__wbg_static_accessor_GLOBAL_THIS_8d1badc68b5a74f4:function(){const e=typeof globalThis>"u"?null:globalThis;return Ae(e)?0:pe(e)},__wbg_static_accessor_SELF_146583524fe1469b:function(){const e=typeof self>"u"?null:self;return Ae(e)?0:pe(e)},__wbg_static_accessor_WINDOW_f2829a2234d7819e:function(){const e=typeof window>"u"?null:window;return Ae(e)?0:pe(e)},__wbg_subarray_3ed232c8a6baee09:function(e,r,a){return e.subarray(r>>>0,a>>>0)},__wbg_versions_276b2795b1c6a219:function(e){return e.versions},__wbindgen_cast_0000000000000001:function(e,r){return Ge(e,r)},__wbindgen_cast_0000000000000002:function(e,r){return Fe(e,r)},__wbindgen_init_externref_table:function(){const e=C.__wbindgen_externrefs,r=e.grow(4);e.set(0,void 0),e.set(r+0,void 0),e.set(r+1,null),e.set(r+2,!0),e.set(r+3,!1)}}}}typeof FinalizationRegistry>"u"||new FinalizationRegistry(n=>C.__wbg_denoiser_free(n,1));typeof FinalizationRegistry>"u"||new FinalizationRegistry(n=>C.__wbg_hushdenoiser_free(n,1));function pe(n){const e=C.__externref_table_alloc();return C.__wbindgen_externrefs.set(e,n),e}function rn(n,e){return n=n>>>0,sn().subarray(n/4,n/4+e)}function Ge(n,e){return n=n>>>0,$e().subarray(n/1,n/1+e)}let ge=null;function sn(){return(ge===null||ge.byteLength===0)&&(ge=new Float32Array(C.memory.buffer)),ge}function Fe(n,e){return Qn(n>>>0,e)}let be=null;function $e(){return(be===null||be.byteLength===0)&&(be=new Uint8Array(C.memory.buffer)),be}function Me(n,e){try{return n.apply(this,e)}catch(r){const a=pe(r);C.__wbindgen_exn_store(a)}}function Ae(n){return n==null}function Gn(n,e){const r=e(n.length*1,1)>>>0;return $e().set(n,r/1),_e=n.length,r}function an(n,e){const r=e(n.length*4,4)>>>0;return sn().set(n,r/4),_e=n.length,r}function Xn(n){const e=C.__wbindgen_externrefs.get(n);return C.__externref_table_dealloc(n),e}let Te=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0});Te.decode();const Zn=2146435072;let Ee=0;function Qn(n,e){return Ee+=e,Ee>=Zn&&(Te=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0}),Te.decode(),Ee=e),Te.decode($e().subarray(n,n+e))}let _e=0,C;function Yn(n,e){return C=n.exports,ge=null,be=null,C.__wbindgen_start(),C}async function Jn(n,e){if(typeof Response=="function"&&n instanceof Response){if(typeof WebAssembly.instantiateStreaming=="function")try{return await WebAssembly.instantiateStreaming(n,e)}catch(o){if(n.ok&&r(n.type)&&n.headers.get("Content-Type")!=="application/wasm")console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n",o);else throw o}const a=await n.arrayBuffer();return await WebAssembly.instantiate(a,e)}else{const a=await WebAssembly.instantiate(n,e);return a instanceof WebAssembly.Instance?{instance:a,module:n}:a}function r(a){switch(a){case"basic":case"cors":case"default":return!0}return!1}}async function et(n){if(C!==void 0)return C;n!==void 0&&(Object.getPrototypeOf(n)===Object.prototype?{module_or_path:n}=n:console.warn("using deprecated parameters for the initialization function; pass a single object instead")),n===void 0&&(n=new URL(""+new URL("nnnoiseless_bg-C4S40Mrx.wasm",import.meta.url).href,import.meta.url));const e=Kn();(typeof n=="string"||typeof Request=="function"&&n instanceof Request||typeof URL=="function"&&n instanceof URL)&&(n=fetch(n));const{instance:r,module:a}=await Jn(await n,e);return Yn(r)}function on(n){return n instanceof Error?n.message:String(n)}class ln extends Error{constructor(e){super(`Could not download ${e}`),this.file=e}file}const un=["tono9","sala75","mix90","medium-speech-v9","tiny","base","small","rts","dry"],De=new Map;function Ne(n){const e=n==="hush"?"hush.bin":n+".onnx",r=De.get(e);if(r)return r;const a=fetch(new URL("models/"+e,document.baseURI)).then(async o=>{if(!o.ok)throw new ln(e);return new Uint8Array(await o.arrayBuffer())}).catch(o=>{throw De.delete(e),o});return De.set(e,a),a}function dn(){return new Worker(new URL(""+new URL("enhancer.worker-Byjrzq2E.js",import.meta.url).href,import.meta.url),{type:"module"})}async function nt(n,e,r,a){const o=await Ne(n);r.throwIfAborted();const l=dn();let m;try{return await new Promise((f,d)=>{m=()=>d(r.reason),r.addEventListener("abort",m,{once:!0}),l.onerror=i=>d(new Error(i.message||"Cannot start ONNX Runtime")),l.onmessage=({data:i})=>{i.error?d(new Error(i.error)):i.output?f(i):a(i.progress)},l.postMessage({bytes:o,samples:e})})}finally{m&&r.removeEventListener("abort",m),l.terminate()}}function Xe(n){return Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0")}function tt(n,e,r){const{reduced:a}=Je(),o=new WeakMap,l=D(0),m=D(1),f=D();let d,i,u=0,v=0,k=0,w=0;function y(){return i?i.context.currentTime-u:l.value}function h(R=0){w++,cancelAnimationFrame(v),clearTimeout(k),i&&(i.onended=null,i.stop(),i.disconnect(),i=void 0),f.value=void 0,l.value=Math.max(0,Math.min(R,m.value))}function g(R,L=0){m.value=R,h(L)}async function M(R){const L=R===f.value;h(y());const W=R==="noise"?r.value:R==="before"?n.value?.samples:e.value;if(L||!n.value||!W?.length)return;const{sampleRate:le}=n.value,se=w,z=d??=new AudioContext;if(await z.resume(),se!==w)return;let N=o.get(W);N||(N=z.createBuffer(1,W.length,le),N.getChannelData(0).set(W),o.set(W,N));const I=z.createBufferSource();I.buffer=N,I.connect(z.destination),I.onended=()=>{I===i&&h()},l.value>=N.duration&&(l.value=0),u=z.currentTime-l.value,I.start(0,l.value),i=I,f.value=R;function Z(){l.value=Math.min(m.value,y()),a.value?k=window.setTimeout(Z,250):v=requestAnimationFrame(Z)}Z()}function S(R){const L=f.value;h(R),L&&M(L)}return ye(()=>{h(),d&&d.state!=="closed"&&d.close()}),{position:l,duration:m,activeTrack:f,stopPlayback:h,resetTimeline:g,play:M,seek:S}}const me=48e3,Se=2*Math.PI;function rt(n,e,r){const a=new Float32Array(e),o=()=>(r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296);let l=0,m=0;for(let f=0;f<e;f++){const d=f/me,i=2*o()-1;switch(l+=.025*(i-l),m+=.35*(i-m),n){case"fan":a[f]=l+.32*m+.12*Math.sin(Se*120*d)+.035*Math.sin(Se*240*d);break;case"traffic":{const u=d%3.8-1.9,v=1/(1+3*u*u),k=Math.sin(Se*(94*d-5*u*u));a[f]=(.35+v)*l+v*(.084*k+.22*m);break}case"rain":a[f]=.27*m+.13*i;break;case"typing":a[f]=.04*l;break}}if(n==="typing"||n==="rain"){const f=n==="rain",d=f?.008:.17;let i=Math.floor(me*d);for(;i<e;){const u=f?1100+o()*3600:350+o()*900,v=.35+.65*o(),k=f?.002:.006;for(let w=0;w<k*6*me&&i+w<e;w++){const y=w/me,h=Math.sin(Se*u*y)+(f?.2:.8)*(2*o()-1);a[i+w]+=v*Math.exp(-y/k)*h}i+=Math.round(me*d*(.35+1.6*o()))}}return a}const cn=["fan","typing","rain","traffic","clean"],G=48e3,Ze=731;function st({scene:n,seed:e,renderer:r}){if(r==="legacy")return[];switch(n){case"fan":return[e%2?"desk":"laptop"];case"rain":return[e%2?"shower":"window","drop","drip"];case"typing":return["key","switch","space","return"];case"traffic":return["road",e%2?"pass":"engine","brake"];case"clean":return[]}}function Ue(n,e,r){const a=e*48,o=n.length-a;let l=r*o;return(m=1)=>{const f=Math.floor(l),d=l-f,i=v=>n[v]*(1-d)+(n[v+1]??n[a])*d;let u=i(f+a);if(f>=o-a){const v=f-(o-a),k=(v+d)/a*Math.PI/2;u=u*Math.cos(k)+i(v)*Math.sin(k)}return l=(l+m)%o,u}}function at(n,e,r){let a=e.seed;const o=()=>(a=Math.imul(a,1664525)+1013904223>>>0,a/4294967296),l=new Float32Array(n),m=n/G,f=e.seed%2;function d(i,u,v,k=1,w=0){const y=Math.round(u*G);for(let h=Math.max(0,-y);h+y<n&&h*k<i.length-1;h++){const g=h*k,M=Math.floor(g),S=w?Math.min(1,g/w,(i.length-1-g)/w):1;l[y+h]+=S*v*(i[M]+(i[M+1]-i[M])*(g-M))}}if(e.scene==="fan"){const i=Ue(f?r.desk:r.laptop,450,o());let u=0;const v=.65+o()*.6;for(let k=0;k<n;k++){const w=Math.sin(k/G*v);u+=.09*(o()-.5-u),l[k]=i(1+.016*w)*(1+.08*w)+u*.12}}else if(e.scene==="typing"){let i=e.seed;for(let v=0;v<n;v++)i=Math.imul(i,22695477)+1>>>0,l[v]=(i/4294967296-.5)*.001;let u=.045;for(;u<m;){const v=3+Math.floor(o()*(f?10:6));for(let k=0;k<v&&u<m;k++){const w=k===v-1?o()<.35?"return":"space":o()<(f?.75:.25)?"key":"switch",y=r[w],h=Math.floor(y.length*.46),g=.9+.21*o(),M=.5+.5*o();d(y.subarray(0,h),u,M,g,G*.002),d(y.subarray(h),u+.032+o()*.054,M*.86,g,G*.002),u+=(f?.076:.11)+.096*o()}u+=.19+.48*o()}}else if(e.scene==="rain"){const i=Ue(f?r.shower:r.window,600,o());for(let u=0;u<n;u++)l[u]=i()*(.88+.12*Math.sin(u/G*1.5));for(let u=o()*.2;u<m;u+=(.07+o()*.28)*(1+.5*Math.sin(u)))d(o()<.5?r.drip:r.drop,u,(f?.32:.65)*(.35+o()),.75+o()*.55)}else if(e.scene==="traffic"){const i=Ue(r.road,650,o());for(let u=0;u<n;u++)l[u]=i()*.42;for(let u=-.72+o()*.8;u<m;u+=(f?3.4:6)+o()*1.6)d(f?r.pass:r.engine,u,.69+o()*.25,.9+.2*o()),o()<.5&&d(r.brake,u+(f?2.45:4.9),.21,.87+o()*.2)}return l}function ot(n,e){const r=[],a=G/50;let o=0;for(let u=0;u<n.length;u+=a){let v=0,k=0;const w=Math.min(n.length,u+a);for(let h=u;h<w;h++)v+=n[h]**2,k+=e[h]**2;const y=v/(w-u);o=Math.max(o,y),r.push({voice:v,background:k,power:y,size:w-u})}const l=Math.max(1e-7,o*10**-3.5);let m=0,f=0,d=0,i=0;for(const u of r)u.power>=l?(m+=u.voice,f+=u.background):(d+=u.background,i+=u.size);return{voice:m,background:f,pauseRms:i?Math.sqrt(d/i):null}}function it(n,e,r){const{scene:a,seed:o,snr:l,renderer:m}=e,f={samples:n,noise:null,gain:1,noiseGain:0,achieved:null,peak:0};if(a==="clean"||!n.length)return f;const d=m==="legacy",i=d?rt(a,n.length,o):at(n.length,e,r),u=ot(n,i);if(!u.voice||!u.background)return f;const v=S=>S.reduce((R,L)=>R+L*L,0),k=d?v(n)/v(i):u.voice/u.background,w=Math.sqrt(k)*10**(-l/20),y=new Float32Array(n.length);let h=0;for(let S=0;S<y.length;S++)y[S]=n[S]+i[S]*w,h=Math.max(h,Math.abs(y[S]));const g=h>.95?.95/h:1;for(let S=0;S<y.length;S++)y[S]*=g,i[S]*=w*g;const M=10*Math.log10(u.voice/(u.background*w**2));return{samples:y,noise:i,gain:g,noiseGain:w,achieved:M,peak:h*g}}const lt=[{id:"en-us",language:"English (US)",voice:"Heart",model:"Kokoro 82M",text:"The coffee shop on the corner just opened. Want to grab a table by the window before it gets busy?"},{id:"es",language:"Español",voice:"Alex",model:"Kokoro 82M",text:"Acabo de llegar a la estación. Te espero junto a la entrada principal, donde venden flores."},{id:"pt-br",language:"Português (Brasil)",voice:"Dora",model:"Kokoro 82M",text:"Hoje eu acordei bem cedo e fui caminhar na praia. O sol estava nascendo atrás das montanhas."},{id:"fr",language:"Français",voice:"Siwis",model:"Kokoro 82M",text:"Il reste encore un peu de temps avant le concert. On peut faire un tour dans le quartier si tu veux."},{id:"it",language:"Italiano",voice:"Nicola",model:"Kokoro 82M",text:"Ho preparato la cena per tutti. Se passi dal mercato, puoi prendere del pane fresco e qualche pomodoro?"},{id:"ja",language:"日本語",voice:"Alpha",model:"Kokoro 82M",text:"明日は天気がよさそうですね。少し早く起きて、海まで散歩に行きませんか。"},{id:"zh",language:"普通话",voice:"Xiaobei",model:"Kokoro 82M",text:"我在公园里发现了一条小路，沿着小路一直走，就能看到一座漂亮的小桥。"},{id:"hi",language:"हिन्दी",voice:"Omega",model:"Kokoro 82M",text:"आज मेरे भाई का जन्मदिन है। हम सब मिलकर उसके लिए गाना गाने वाले हैं।"},{id:"en-gb",language:"English (UK)",voice:"George",model:"Kokoro 82M",text:"The train leaves in about twenty minutes. We've got just enough time to pick up the tickets and find our platform."}],ut=[{id:"es-mx",language:"Español (México)",voice:"Regina",text:"¿Me escuchas bien? Estoy saliendo de la oficina. Si quieres, nos vemos en la cafetería de siempre."},{id:"es-es",language:"Español (España)",voice:"Iker",text:"¿Te acuerdas de aquel viaje a la montaña? Salimos muy temprano y vimos amanecer desde el tren."},{id:"de",language:"Deutsch",voice:"Anton",text:"Der Bus kommt in fünf Minuten. Wenn wir uns beeilen, schaffen wir es noch rechtzeitig zum Bahnhof."},{id:"demo",language:"English",voice:"Phonon",text:"Can you hear the fan in the background? Switch between the two tracks, and listen to the quiet spaces between my words."}],X=[...lt,...ut.map(n=>({...n,model:"Gradium Phonon 40M"}))];function dt(){const n=new URLSearchParams(location.search).get("voice"),e=X.find(r=>r.id===n);if(e)return e;for(const r of navigator.languages){const a=r.toLowerCase(),o=X.find(l=>l.id===a)??X.find(l=>l.id.split("-")[0]===a.split("-")[0]);if(o)return o}return X[0]}async function Qe(n){const e=await new OfflineAudioContext(1,1,G).decodeAudioData(n),r=new Float32Array(e.length);for(let a=0;a<e.numberOfChannels;a++){const o=e.getChannelData(a);for(let l=0;l<o.length;l++)r[l]+=o[l]/e.numberOfChannels}return r}function ct(n){const e=D(dt().id),r=E(()=>X.find(F=>F.id===e.value)??X[0]),a=new URLSearchParams(location.search),o=D(cn.find(F=>F===a.get("scene"))??"fan"),l=Number(a.get("snr")||"6"),m=D(l>=-6&&l<=24?Math.round(l*2)/2:6),f=Number(a.get("seed")||Ze),d=D(Number.isInteger(f)&&f>=1&&f<=999999?f:Ze),i=D(a.get("mix")==="legacy"?"legacy":"recorded"),u=D(!1),v=ie(null),k=D(null),w=ie(),y=ie(null),h=ie(null),g=D("loading"),M=ie({type:"starting"}),S=tt(y,h,v),R=new Map;let L,W,le="";function se(){if(w.value)return;const F=new URL(location.href);F.searchParams.set("voice",e.value),F.searchParams.set("scene",o.value),F.searchParams.set("snr",String(m.value)),F.searchParams.set("seed",String(d.value)),F.searchParams.set("mix",u.value?"legacy":i.value),history.replaceState(history.state,"",F)}async function z(F,B){const O=R.get(F);if(O)return O;const U=await fetch(new URL(F,document.baseURI),{signal:B});if(!U.ok)throw new Error("Sample unavailable");const j=await Qe(await U.arrayBuffer());return B.throwIfAborted(),R.set(F,j),j}async function N(){L?.abort(),W?.abort();const F=L=new AbortController,{signal:B}=F,O=w.value,U=r.value.id,j=!O&&le===U?S.position.value:0;S.stopPlayback(j),g.value="decoding",M.value={type:"idle"},y.value=h.value=v.value=null,k.value=null,u.value=!1;const J={scene:o.value,snr:m.value,seed:d.value,renderer:i.value};try{const Q=O?await Qe(await O.arrayBuffer()):await z(`audio/${U}.wav`,B);if(B.aborted)return;let $=Q;if(!O){const ee={};try{await Promise.all(st(J).map(async q=>{ee[q]=await z(`noise/${q}.flac`,B)}))}catch{if(B.aborted)return;u.value=!0,J.renderer="legacy"}if(B.aborted)return;const V=it(Q,J,ee);$=V.samples,v.value=V.noise,k.value=V.achieved,se()}y.value={samples:$,sampleRate:G},le=O?"":U,g.value="ready",S.resetTimeline($.length/G,j),I()}catch(Q){if(B.aborted)return;g.value="unavailable",M.value={type:O?"decodeFailed":"sampleUnavailable"},console.warn(on(Q))}}async function I(){if(!y.value)return;W?.abort(),W=new AbortController;const{signal:F}=W;S.stopPlayback(S.position.value);const{samples:B,sampleRate:O}=y.value,{backend:U,attenuationDb:j,vadThreshold:J,lookahead:Q}=n;h.value=null,U!=="rnnoise"&&(M.value={type:"loadingModel",engine:U});try{let $;if(U==="rnnoise"||U==="hush"){const V=U==="hush"?await Ne(U):null;if(F.aborted)return;const q=performance.now();h.value=V?Vn(B,O,j,V):jn(B,O,j,J,Q),$=performance.now()-q}else{const V=ne=>{F.aborted||(M.value={type:"processing",percent:ne})},q=U==="voice-isolator"?await An(B,F,V):await nt(U,B,F,V);if(F.aborted)return;h.value=q.output,$=q.elapsed}const ee=B.length/O*1e3/Math.max(.1,$);M.value={type:"processed",elapsed:$,speed:ee}}catch($){F.aborted||(M.value={type:"processingFailed",error:$})}}function Z(){w.value?w.value=void 0:e.value=X[(X.indexOf(r.value)+1)%X.length].id}return re([e,o,m,d,i,w],()=>{N()}),re(n,()=>{I()}),ye(()=>{L?.abort(),W?.abort()}),{voiceId:e,voice:r,scene:o,level:m,seed:d,renderer:i,noise:v,achieved:k,fallback:u,localFile:w,clip:y,denoised:h,clipStatus:g,processStatus:M,loadClip:N,nextVoice:Z,...S}}function ft(n,e,r){const a=new DataView(new ArrayBuffer(44+e.length*2));function o(m,f){for(let d=0;d<f.length;d++)a.setUint8(m+d,f.charCodeAt(d))}o(0,"RIFF"),a.setUint32(4,a.byteLength-8,!0),o(8,"WAVEfmt "),a.setUint32(16,16,!0),a.setUint16(20,1,!0),a.setUint16(22,1,!0),a.setUint32(24,n.sampleRate,!0),a.setUint32(28,n.sampleRate*2,!0),a.setUint16(32,2,!0),a.setUint16(34,16,!0),o(36,"data"),a.setUint32(40,a.byteLength-44,!0),e.forEach((m,f)=>{a.setInt16(44+f*2,Math.min(32767,Math.max(-32768,Math.round(m*32768))),!0)});const l=document.createElement("a");l.href=URL.createObjectURL(new Blob([a],{type:"audio/wav"})),l.download=r.replace(/\.[^.]*$/,"")+"-denoised.wav",l.click(),setTimeout(()=>URL.revokeObjectURL(l.href),1e3)}const Ye={"Isolator busy":"isolatorBusy","Isolator duration":"isolatorDuration","Cannot start ONNX Runtime":"onnxStartup","Inference fell behind. Try FastEnhancer tiny or RNNoise.":"inferenceBehind","Unexpected FastEnhancer input":"unexpectedEnhancerInput","Invalid model output":"invalidModelOutput"};function We(n){if(n instanceof ln)return p("studio.diagnostics.downloadModel",{file:n.file});const e=on(n);return Object.hasOwn(Ye,e)?p(`studio.diagnostics.${Ye[e]}`):e}const mt=`(() => {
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
`,ht=`let wasm_bindgen = (function(exports) {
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
`,pt=""+new URL("nnnoiseless_bg-C4S40Mrx.wasm",import.meta.url).href,gt=48e3,bt=16e3,_t=`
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
`;async function vt(n){const e=new Blob([_t,ht,`
`,mt],{type:"application/javascript"}),r=URL.createObjectURL(e);try{await n.audioWorklet.addModule(r)}finally{URL.revokeObjectURL(r)}}function yt(n){const e=D("idle"),r=D(0),a=D(!1),o=ie();let l;function m(){const d=l;if(l=void 0,d){const{ctx:i,stream:u,node:v,source:k,worker:w}=d;w?.terminate(),v&&(v.port.onmessage=null,v.port.close(),v.disconnect()),k?.disconnect(),u?.getTracks().forEach(y=>y.stop()),i&&i.state!=="closed"&&i.close()}e.value="idle",r.value=0}async function f(){const{backend:d}=n;if(l||d==="voice-isolator")return;const i={};l=i,o.value=void 0,e.value="starting";function u(v){l===i&&(m(),o.value={type:"unavailable",error:v})}try{const v=d==="rnnoise"?void 0:await Ne(d);if(l!==i)return;const k=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1}});if(l!==i){k.getTracks().forEach(g=>g.stop());return}i.stream=k;const w=i.ctx=new AudioContext({sampleRate:d==="hush"?bt:gt});if(await w.resume(),l!==i||(await vt(w),l!==i))return;const y=i.node=new AudioWorkletNode(w,"nnnoiseless-denoiser",{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]});if(y.port.onmessage=({data:g})=>{l===i&&(g.type==="vad"?r.value=Math.max(0,Math.min(1,g.value)):g.type==="ready"?e.value="running":g.type==="error"&&u(g.message))},d==="rnnoise"||d==="hush"){const g=await(await fetch(pt)).arrayBuffer();if(l!==i)return;const M=await WebAssembly.compile(g);if(l!==i)return;y.port.postMessage({type:"init",module:M,backend:d,modelBytes:v,attenuationDb:n.attenuationDb,vadThreshold:n.vadThreshold})}else{const g=i.worker=dn();g.onerror=R=>u(R.message||"Cannot start ONNX Runtime"),g.onmessage=({data:R})=>u(R.error);const{port1:M,port2:S}=new MessageChannel;y.port.postMessage({type:"enhancer",port:M},[M]),g.postMessage({bytes:v,port:S},[S])}(i.source=w.createMediaStreamSource(k)).connect(y),y.connect(w.destination),y.port.postMessage({type:"bypass",value:a.value})}catch(v){u(v)}}return re(()=>n.backend,()=>{l&&(m(),o.value={type:"backendChanged"})}),re([()=>n.attenuationDb,()=>n.vadThreshold],([d,i])=>{const u=l?.node?.port;u?.postMessage({type:"attenuation",value:d}),u?.postMessage({type:"vadThreshold",value:i})}),re(a,d=>{l?.node?.port.postMessage({type:"bypass",value:d})}),ye(m),{micStatus:e,micError:o,meter:r,bypass:a,startMic:f,stopMic:m}}const wt={viewBox:"0 0 54 40",class:"scene-icon","aria-hidden":"true"},kt={class:"blades"},xt=["transform"],Mt={key:4,class:"silence"},At=ve({__name:"SceneIcon",props:{scene:{}},setup(n){return(e,r)=>(A(),T("svg",wt,[n.scene==="fan"?(A(),T(P,{key:0},[r[1]||(r[1]=t("path",{d:"M24 29 22 35h10l-2-6M17 36h20"},null,-1)),r[2]||(r[2]=t("circle",{cx:"27",cy:"17",r:"14.5"},null,-1)),t("g",kt,[(A(),T(P,null,te([0,120,240],a=>t("path",{key:a,transform:"rotate("+a+" 27 17)",d:"M26 16C22 11 24 4 30 6S37 14 28 17Z",class:"paint"},null,8,xt)),64)),r[0]||(r[0]=t("circle",{cx:"27",cy:"17",r:"2",fill:"currentColor"},null,-1))])],64)):n.scene==="typing"?(A(),T(P,{key:1},[r[3]||(r[3]=qe('<path d="M21 10V7c0-6 12 1 12-5M4 30v2a2 2 0 0 0 2 2h42a2 2 0 0 0 2-2v-2" data-v-efb80389></path><rect x="4" y="10" width="46" height="21" rx="3" data-v-efb80389></rect><g class="keys" data-v-efb80389><path d="M9 15h2m4 0h2m4 0h2m4 0h2m4 0h2m4 0h5M9 20h5m4 0h2m4 0h2m4 0h2m4 0h2m4 0h2M9 25h4m27 0h5" data-v-efb80389></path><rect class="paint" x="17" y="24" width="19" height="3" rx="1" data-v-efb80389></rect></g>',3))],64)):n.scene==="rain"?(A(),T(P,{key:2},[r[4]||(r[4]=t("path",{d:"M17 22a7 7 0 0 1-1-14 10 10 0 0 1 18 1 6 6 0 0 1 7 2 6 6 0 0 1-1 11Z"},null,-1)),r[5]||(r[5]=t("g",{class:"drops"},[t("path",{d:"m17 26-3 6m10-6-5 10m12-10-3 6m10-6-5 10"})],-1))],64)):n.scene==="traffic"?(A(),T(P,{key:3},[r[6]||(r[6]=qe('<path d="M2 20h7M5 25h5M2 30h11" data-v-efb80389></path><g class="car" data-v-efb80389><path d="M15 28H12v-7l5-2 5-8h13l7 8 8 2v7h-4m-8 0H24M17 19h25M30 12v7M46 23h3" data-v-efb80389></path><circle class="paint" cx="20" cy="28" r="4" data-v-efb80389></circle><circle class="paint" cx="42" cy="28" r="4" data-v-efb80389></circle></g>',2))],64)):(A(),T("g",Mt,[...r[7]||(r[7]=[t("path",{d:"M4 21h8c5 0 5-12 10-12s5 23 10 23 5-11 10-11h8"},null,-1),t("path",{class:"drops",d:"M39 5v9m-4.5-4.5h9M47 13v4m-2-2h4"},null,-1)])]))]))}}),St=Sn(At,[["__scopeId","data-v-efb80389"]]),Tt=["aria-label"],Ft={class:"source-control"},Ct={for:"voice"},Rt={class:"voice-control"},Et=["disabled"],Dt=["value","lang"],Ut=["aria-label","title","disabled"],Wt=["disabled"],Lt={role:"status"},Bt=["value","aria-label"],$t={class:"scene-bank"},Nt={id:"scenes"},Ot=["data-scene","aria-pressed","disabled","onClick"],Ht={class:"scene-actions"},Pt=["aria-pressed","disabled"],zt=["disabled"],It=["disabled"],jt={key:0,class:"fallback",role:"status"},Vt={class:"level-control"},qt={class:"row"},Kt={for:"level"},Gt={for:"snr"},Xt=["disabled"],Zt=["value"],Qt=["value"],Yt=["disabled","aria-label","aria-valuetext"],Jt={class:"measured",id:"actual-snr"},er=ve({__name:"SceneMixer",props:Ke({ready:{type:Boolean},fallback:{type:Boolean},achieved:{},engine:{},solo:{type:Boolean},hasNoise:{type:Boolean}},{voice:{required:!0},voiceModifiers:{},scene:{required:!0},sceneModifiers:{},level:{required:!0},levelModifiers:{},seed:{required:!0},seedModifiers:{},renderer:{required:!0},rendererModifiers:{}}),emits:Ke(["preview","next","retry"],["update:voice","update:scene","update:level","update:seed","update:renderer"]),setup(n){const e=fe(n,"voice"),r=fe(n,"scene"),a=fe(n,"level"),o=fe(n,"seed"),l=fe(n,"renderer"),m=n,f=D(a.value),d=[{value:15,label:"light"},{value:6,label:"medium"},{value:0,label:"heavy"}],i=E(()=>r.value==="clean"),u=D(""),v=D(!1),k=y=>oe(y,{maximumFractionDigits:1,signDisplay:"exceptZero"})+" dB";re(a,y=>{f.value=y}),re([e,r,a,l,o,()=>m.engine,()=>m.fallback],()=>{v.value=!1,u.value=""});async function w(){const y=new URLSearchParams({voice:e.value,scene:r.value,seed:String(o.value),snr:String(a.value),mix:m.fallback?"legacy":l.value,engine:m.engine}),h=Be("./index.html?"+y);try{await navigator.clipboard.writeText(h),v.value=!0}catch{u.value=h}}return(y,h)=>(A(),T("section",{id:"library",class:"library","aria-label":s(p)("studio.library.label")},[t("div",Ft,[t("label",Ct,_(s(p)("studio.library.voice")),1),t("div",Rt,[ce(t("select",{id:"voice","onUpdate:modelValue":h[0]||(h[0]=g=>e.value=g),disabled:!n.ready},[(A(!0),T(P,null,te(s(X),g=>(A(),T("option",{key:g.id,value:g.id,lang:g.id==="demo"?"en":g.id},_(g.language)+" · "+_(g.voice),9,Dt))),128))],8,Et),[[Le,e.value]]),t("button",{id:"btn-demo",type:"button","aria-label":s(p)("studio.nextVoice"),title:s(p)("studio.nextVoice"),disabled:!n.ready,onClick:h[1]||(h[1]=g=>y.$emit("next"))},[...h[9]||(h[9]=[t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M4 12h15m-6-6 6 6-6 6"})],-1)])],8,Ut)]),t("button",{id:"share",class:"link-button",type:"button",disabled:!n.ready,onClick:w},[h[10]||(h[10]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"m9 15 6-6m-4-3 2-2a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l3-3"})],-1)),t("span",Lt,_(s(p)(v.value?"studio.mixer.copied":"studio.mixer.share")),1)],8,Wt),u.value?(A(),T("input",{key:0,value:u.value,readonly:"","aria-label":s(p)("studio.mixer.share"),onFocus:h[2]||(h[2]=g=>g.target.select())},null,40,Bt)):K("",!0)]),t("fieldset",$t,[t("legend",null,_(s(p)("studio.library.background")),1),t("div",Nt,[(A(!0),T(P,null,te(s(cn),g=>(A(),T("button",{key:g,type:"button","data-scene":g,"aria-pressed":g===r.value,disabled:!n.ready,onClick:M=>r.value=g},[he(St,{scene:g},null,8,["scene"]),t("span",null,_(s(p)("studio.library.scenes."+g)),1)],8,Ot))),128))]),t("div",Ht,[t("button",{id:"solo",class:"link-button",type:"button","aria-pressed":n.solo,disabled:!n.hasNoise,onClick:h[3]||(h[3]=g=>y.$emit("preview"))},[h[11]||(h[11]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M3 9v6h4l5 4V5L7 9H3m13-1q4 4 0 8m3-11q7 7 0 14"})],-1)),H(" "+_(s(p)("studio.mixer.solo")),1)],8,Pt),t("button",{class:"link-button",id:"take",type:"button",disabled:i.value||!n.ready,onClick:h[4]||(h[4]=g=>o.value=o.value>=999999?2:o.value+1)},[h[12]||(h[12]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q3 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3"})],-1)),H(" "+_(s(p)("studio.mixer.take")),1)],8,zt),t("button",{id:"renderer",class:"link-button",type:"button",disabled:i.value||!n.ready,onClick:h[5]||(h[5]=g=>n.fallback?y.$emit("retry"):l.value=l.value==="recorded"?"legacy":"recorded")},_(s(p)(n.fallback?"studio.mixer.retry":l.value==="recorded"?"studio.mixer.legacy":"studio.mixer.recorded")),9,It)]),n.fallback?(A(),T("p",jt,_(s(p)("studio.mixer.fallback")),1)):K("",!0)]),t("div",Vt,[t("div",qt,[t("label",Kt,_(s(p)("studio.library.level")),1),t("output",Gt,_(i.value?"—":k(f.value)),1)]),ce(t("select",{id:"level","onUpdate:modelValue":h[6]||(h[6]=g=>a.value=g),disabled:!n.ready||i.value},[d.some(g=>g.value===a.value)?K("",!0):(A(),T("option",{key:0,value:a.value},_(k(a.value))+" SNR",9,Zt)),(A(),T(P,null,te(d,g=>t("option",{key:g.value,value:g.value},_(s(p)("studio.library.levels."+g.label)),9,Qt)),64))],8,Xt),[[Le,a.value]]),ce(t("input",{id:"snr","onUpdate:modelValue":h[7]||(h[7]=g=>f.value=g),disabled:!n.ready||i.value,type:"range",min:"-6",max:"24",step:"0.5","aria-label":s(p)("studio.mixer.snr"),"aria-valuetext":k(f.value),style:de({"--level":(f.value+6)/.3+"%"}),onChange:h[8]||(h[8]=g=>a.value=f.value)},null,44,Yt),[[nn,f.value,void 0,{number:!0}]]),t("p",Jt,[H(_(s(p)("studio.mixer.measured"))+" ",1),t("b",null,_(n.achieved===null?"—":k(n.achieved)),1)])])],8,Tt))}});function nr(n){return n==="rnnoise"||n==="hush"||tn&&n==="voice-isolator"||un.some(e=>e===n)}function tr(){const n=new URLSearchParams(location.search).get("engine"),e=Tn({backend:nr(n)?n:"rnnoise",attenuationDb:0,vadThreshold:0,lookahead:0});function r(){e.attenuationDb=e.vadThreshold=e.lookahead=0}return{settings:e,resetSettings:r}}const rr={class:"topbar"},sr=["href"],ar=["href"],or={class:"intro"},ir={class:"actions"},lr=["disabled"],ur={class:"filebutton primary"},dr=["aria-label","disabled"],cr={class:"studio"},fr=["data-playing","aria-label"],mr={class:"clip"},hr={id:"clip-info",role:"status"},pr={id:"format"},gr=["lang","hidden"],br=["id","aria-label","aria-keyshortcuts","title","data-active","disabled","onClick"],_r=["title"],vr={class:"transport"},yr=["aria-label"],wr={id:"position"},kr=["max","value","disabled","aria-label","aria-valuetext"],xr={id:"duration"},Mr={class:"results"},Ar={id:"process-time",role:"status"},Sr=["disabled"],Tr={class:"settings","aria-labelledby":"settings-title"},Fr={class:"row"},Cr={id:"settings-title"},Rr=["hidden"],Er={for:"ctl-backend"},Dr=["disabled"],Ur={key:0,value:"voice-isolator"},Wr={id:"enhancers",label:"FastEnhancer · ONNX · 48 kHz"},Lr=["value"],Br=["hidden"],$r={id:"model-name"},Nr={id:"model-description"},Or={key:0,id:"model-specs"},Hr=["href"],Pr={class:"result-values"},zr=["hidden"],Ir={class:"row"},jr=["for"],Vr=["id","for"],qr=["id","onUpdate:modelValue","max","step","disabled"],Kr={class:"mic-title"},Gr={id:"mic-title"},Xr=["hidden"],Zr={class:"row"},Qr={id:"meter-label"},Yr={id:"vad-value"},Jr=["aria-valuenow"],es=["hidden"],ns=["disabled"],ts=["disabled"],rs=["hidden"],ss={href:"./licenses/models.txt"},as={id:"badge-version"},os={id:"badge-isa"},is=["hidden"],ls=["href"],us={href:"./noise/credits.json"},ds=ve({__name:"Studio",setup(n){const{settings:e,resetSettings:r}=tr(),{voiceId:a,voice:o,scene:l,level:m,seed:f,renderer:d,noise:i,achieved:u,fallback:v,localFile:k,clip:w,denoised:y,clipStatus:h,processStatus:g,loadClip:M,nextVoice:S,position:R,duration:L,activeTrack:W,stopPlayback:le,play:se,seek:z}=ct(e),{micStatus:N,micError:I,meter:Z,bypass:F,startMic:B,stopMic:O}=yt(e),U=D("loading"),j=ie(),J=D(""),Q=D(""),$=E(()=>U.value==="ready"),ee=E(()=>Wn.wasm.find(x=>Ln(x)===e.backend)),V=D(new URLSearchParams(location.search).get("engine")===e.backend),q=E(()=>Be(V.value?"./comparison.html?engine="+e.backend+"#frontier":"./comparison.html#frontier")),ne=E(()=>e.backend==="rnnoise"),ae=E(()=>e.backend==="hush"),Y=E(()=>e.backend==="voice-isolator"),fn=E(()=>Y.value?"Voice Isolator · FP16":ae.value?"Hush · 16 kHz":"FastEnhancer · "+e.backend),mn=E(()=>Y.value?p("studio.settings.isolatorDescription"):ae.value?p("studio.settings.hushDescription"):p(`studio.settings.models.${e.backend}`)),hn=E(()=>p(ne.value?"studio.mic.speechEstimate":ae.value?"studio.mic.signalQuality":"studio.mic.outputPeak")),we=E(()=>!k.value),Oe=E(()=>k.value?.name??p("studio.clip.sampleName",{language:o.value.language,scene:p(`studio.library.scenes.${l.value}`)})),pn=E(()=>h.value==="ready"?Oe.value:p(`studio.clip.status.${h.value}`)),gn=E(()=>o.value.model.includes("Phonon")?"https://huggingface.co/melser/phonon-40m-multilingual-onnx":"https://huggingface.co/hexgrad/Kokoro-82M"),He=E(()=>Xe(R.value)),Pe=E(()=>Xe(w.value?L.value:0)),ze=E(()=>Ce(R.value,L.value)),bn=E(()=>{const x=I.value;return x?.type==="backendChanged"?p("studio.mic.backendChanged"):x?p("studio.mic.unavailable",{error:We(x.error)}):""}),_n=E(()=>{const x=g.value;switch(x.type){case"idle":return"";case"loadingModel":return x.engine==="voice-isolator"?p("studio.processing.loadingIsolator"):x.engine==="hush"?p("studio.processing.loadingHush"):p("studio.processing.loadingEnhancer",{engine:x.engine});case"processing":return p("studio.processing.progress",{progress:oe(x.percent/100,{style:"percent"})});case"processed":return p("studio.processing.complete",{elapsed:oe(x.elapsed,{maximumFractionDigits:0}),speed:oe(x.speed,{minimumFractionDigits:1,maximumFractionDigits:x.speed<1?2:1})});case"processingFailed":return p("studio.processing.failed",{error:We(x.error)});default:return p(`studio.processing.${x.type}`)}}),vn=E(()=>{if(W.value==="before")return w.value?.samples;if(W.value==="after")return y.value??void 0;if(W.value==="noise")return i.value??void 0});function Ie(x){if(!x.altKey||x.ctrlKey||x.metaKey||x.repeat)return;const c=je.find(b=>b.label===x.key.toUpperCase());!c||!w.value||c.id==="after"&&!y.value||(x.preventDefault(),se(c.id))}const je=[{id:"before",label:"A"},{id:"after",label:"B"}],yn=[{id:"attenuation",field:"attenuationDb",max:30,step:1},{id:"vad",field:"vadThreshold",max:.95,step:.05},{id:"lookahead",field:"lookahead",max:6,step:1}];function Ce(x,c){return(c>0?x/c*100:0)+"%"}function Ve(x){return oe(x,{minimumFractionDigits:2,maximumFractionDigits:2})}function wn(x){const c=e[x];return x==="lookahead"?p("studio.settings.lookahead.value",c):c?x==="attenuationDb"?p("studio.settings.attenuation.value",{value:oe(c)}):Ve(c):p("studio.settings.off")}function kn(x){const c=x.currentTarget,b=c.files?.[0];b&&(k.value=b),c.value=""}function xn(){w.value&&y.value&&ft(w.value,y.value,Oe.value)}function Mn(){N.value==="running"?O():(le(),B())}Fn(()=>{document.title=p("studio.title")});let Re=!0;return ye(()=>{Re=!1,window.removeEventListener("keydown",Ie)}),en(async()=>{window.addEventListener("keydown",Ie);try{if(await et(),!Re)return;J.value=qn(),Q.value=In(),U.value="ready",M()}catch(x){if(!Re)return;U.value="failed",j.value=x}}),(x,c)=>(A(),T(P,null,[t("header",rr,[t("a",{class:"brand",href:s(Be)("./index.html")},[...c[14]||(c[14]=[t("svg",{viewBox:"0 0 32 32","aria-hidden":"true"},[t("path",{d:"M4 16h5l3-7 4 14 4-15 3 8h5"})],-1),H(" nnnoiseless ",-1),t("small",null,"/ LAB",-1)])],8,sr),t("a",{class:"compare",href:q.value},[t("span",null,_(s(p)("studio.compare")),1),c[15]||(c[15]=H()),c[16]||(c[16]=t("span",{"aria-hidden":"true"},"↗",-1))],8,ar),he(Cn),he(Rn)]),t("main",null,[t("div",or,[t("div",null,[t("h1",null,[t("span",null,_(s(p)("studio.heading")),1),c[17]||(c[17]=t("span",null,".",-1))]),t("p",null,_(s(p)("studio.intro")),1)]),t("div",ir,[we.value?K("",!0):(A(),T("button",{key:0,id:"btn-demo",type:"button",disabled:!$.value,onClick:c[0]||(c[0]=(...b)=>s(S)&&s(S)(...b))},_(s(p)("studio.useSamples")),9,lr)),t("label",ur,[t("input",{id:"file-input",type:"file",accept:"audio/*","aria-label":s(p)("studio.chooseFile"),disabled:!$.value,onChange:kn},null,40,dr),c[18]||(c[18]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M12 16V3m-6 6 6-6 6 6M3 15v6h18v-6"})],-1)),t("span",null,_(s(p)("studio.openAudio")),1)])])]),we.value?(A(),En(er,{key:0,voice:s(a),"onUpdate:voice":c[1]||(c[1]=b=>ue(a)?a.value=b:null),scene:s(l),"onUpdate:scene":c[2]||(c[2]=b=>ue(l)?l.value=b:null),level:s(m),"onUpdate:level":c[3]||(c[3]=b=>ue(m)?m.value=b:null),seed:s(f),"onUpdate:seed":c[4]||(c[4]=b=>ue(f)?f.value=b:null),renderer:s(d),"onUpdate:renderer":c[5]||(c[5]=b=>ue(d)?d.value=b:null),ready:$.value,engine:s(e).backend,"has-noise":!!s(i),solo:s(W)==="noise",fallback:s(v),achieved:s(u),onPreview:c[6]||(c[6]=b=>s(se)("noise")),onNext:s(S),onRetry:s(M)},null,8,["voice","scene","level","seed","renderer","ready","engine","has-noise","solo","fallback","achieved","onNext","onRetry"])):K("",!0),t("div",cr,[t("section",{class:"deck","data-playing":s(W),"aria-label":s(p)("studio.clip.label")},[t("div",mr,[c[19]||(c[19]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M2 10v4m4-8v12m4-16v20m4-16v12m4-10v8m4-6v4"})],-1)),t("strong",hr,_(pn.value),1),t("span",pr,_(s(w)?s(p)("studio.clip.format"):""),1)]),t("blockquote",{id:"transcript",lang:s(o).id==="demo"?"en":s(o).id,hidden:!we.value||!s(w)},_(s(o).text),9,gr),t("div",{id:"waveforms",style:de({"--progress":ze.value})},[(A(),T(P,null,te(je,b=>t("figure",{key:b.id,class:xe({playing:s(W)===b.id})},[t("figcaption",null,[t("button",{id:`play-${b.id}`,type:"button","aria-label":s(p)(`studio.clip.${b.id}.${s(W)===b.id?"pause":"play"}`),"aria-keyshortcuts":"Alt+"+b.label,title:"Alt + "+b.label,"data-active":s(W)===b.id,disabled:b.id==="before"?!s(w):!s(y),onClick:ke=>s(se)(b.id)},null,8,br),t("h2",null,_(s(p)(`studio.clip.${b.id}.title`)),1),t("span",{class:"track",title:"Alt + "+b.label},[c[20]||(c[20]=t("small",null,"Alt + ",-1)),H(_(b.label),1)],8,_r)]),he(zn,{id:`wave-${b.id}`,track:b.id,samples:b.id==="before"?s(w)?.samples??null:s(y),"aria-label":s(p)(`studio.clip.${b.id}.waveform`),onSeek:c[7]||(c[7]=ke=>s(w)&&s(z)(ke*s(L)))},null,8,["id","track","samples","aria-label"])],2)),64)),t("div",vr,[he(Hn,{samples:vn.value,position:s(R),rate:s(w)?.sampleRate??48e3},null,8,["samples","position","rate"]),t("button",{id:"rewind",type:"button","aria-label":s(p)("studio.clip.rewind"),onClick:c[8]||(c[8]=b=>s(z)(0))},[...c[21]||(c[21]=[t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M5 5v14m14-14L9 12l10 7Z"})],-1)])],8,yr),t("span",wr,_(He.value),1),t("input",{id:"seek",type:"range",min:"0",max:s(L),step:"0.01",value:s(R),disabled:!s(w),"aria-label":s(p)("studio.clip.position"),"aria-valuetext":s(p)("studio.clip.positionReadout",{position:He.value,duration:Pe.value}),style:de({"--level":ze.value}),onInput:c[9]||(c[9]=b=>s(z)(b.currentTarget.valueAsNumber))},null,44,kr),t("span",xr,_(Pe.value),1)])],4),t("div",Mr,[t("span",Ar,_(_n.value),1),t("button",{id:"download",type:"button",disabled:!s(y),onClick:xn},[c[22]||(c[22]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"})],-1)),t("span",null,_(s(p)("studio.clip.save")),1)],8,Sr)])],8,fr),t("section",Tr,[t("div",Fr,[t("h2",Cr,_(s(p)("studio.settings.title")),1),t("button",{id:"reset",type:"button",hidden:!ne.value&&!ae.value,onClick:c[10]||(c[10]=(...b)=>s(r)&&s(r)(...b))},_(s(p)("studio.settings.reset")),9,Rr)]),t("label",Er,_(s(p)("studio.settings.engine")),1),ce(t("select",{id:"ctl-backend","onUpdate:modelValue":c[11]||(c[11]=b=>s(e).backend=b),onChange:c[12]||(c[12]=b=>V.value=!0),disabled:s(N)==="starting"},[c[23]||(c[23]=t("option",{value:"rnnoise"},"RNNoise — 48 kHz",-1)),c[24]||(c[24]=t("option",{value:"hush"},"Hush — 16 kHz",-1)),s(tn)?(A(),T("option",Ur,"Voice Isolator · CPU — 48 kHz")):K("",!0),t("optgroup",Wr,[(A(!0),T(P,null,te(s(un),b=>(A(),T("option",{key:b,value:b},"FastEnhancer · "+_(b)+_(b==="tono9"?" ★":""),9,Lr))),128))])],40,Dr),[[Le,s(e).backend]]),t("div",{id:"model-card",hidden:ne.value},[ne.value?K("",!0):(A(),T(P,{key:0},[t("strong",$r,_(fn.value),1),t("p",Nr,_(mn.value),1),ae.value?K("",!0):(A(),T("dl",Or,[t("div",null,[t("dt",null,_(s(p)("studio.settings.runtime")),1),t("dd",null,_(Y.value?"ONNX Runtime · CPU":"ONNX Runtime Web"),1)]),t("div",null,[t("dt",null,_(s(p)("studio.settings.sampleRate")),1),c[25]||(c[25]=t("dd",null,"48 kHz",-1))]),t("div",null,[t("dt",null,_(s(p)("studio.settings.processing")),1),t("dd",null,_(s(p)("studio.settings.onDevice")),1)])])),ee.value?(A(),T("a",{key:1,class:"engine-result",href:q.value},[t("span",null,[H(_(s(p)("studio.settings.measured"))+" ",1),c[26]||(c[26]=t("span",{"aria-hidden":"true"},"↗",-1))]),t("span",Pr,[t("b",null,_(s(oe)(ee.value.quality,{minimumFractionDigits:2}))+" dB",1),c[27]||(c[27]=H(" SI-SDR ",-1)),t("b",null,_(s(Dn)(ee.value)),1),H(" "+_(s(p)("studio.settings.realtime")),1)])],8,Hr)):K("",!0)],64))],8,Br),(A(),T(P,null,te(yn,b=>t("div",{key:b.id,class:"field",hidden:!ne.value&&!(ae.value&&b.id==="attenuation")},[t("div",Ir,[t("label",{for:`ctl-${b.id}`},_(s(p)(`studio.settings.${b.id}.label`)),9,jr),t("output",{id:`out-${b.id}`,for:`ctl-${b.id}`},_(wn(b.field)),9,Vr)]),ce(t("input",{id:`ctl-${b.id}`,"onUpdate:modelValue":ke=>s(e)[b.field]=ke,type:"range",min:"0",max:b.max,step:b.step,disabled:!ne.value&&!(ae.value&&b.id==="attenuation"),style:de({"--level":Ce(s(e)[b.field],b.max)})},null,12,qr),[[nn,s(e)[b.field],void 0,{number:!0}]]),t("p",null,_(s(p)(`studio.settings.${b.id}.description`)),1)],8,zr)),64))])]),t("section",{class:xe(["mic",{"files-only":Y.value}]),"aria-labelledby":"mic-title"},[t("div",Kr,[c[28]||(c[28]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("rect",{x:"9",y:"2",width:"6",height:"13",rx:"3"}),t("path",{d:"M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8"})],-1)),t("div",null,[t("h2",Gr,_(s(p)("studio.mic.title")),1),t("p",null,_(s(p)(Y.value?"studio.mic.filesOnly":"studio.mic.headphones")),1)])]),t("div",{class:"meter-block",hidden:Y.value},[t("div",Zr,[t("span",Qr,_(hn.value),1),t("output",Yr,_(Ve(s(Z))),1)]),t("div",{class:"meter",role:"meter","aria-labelledby":"meter-label","aria-valuemin":"0","aria-valuemax":"1","aria-valuenow":Number(s(Z).toFixed(2))},[t("div",{id:"vad-meter",style:de({width:Ce(s(Z),1)})},null,4)],8,Jr)],8,Xr),t("label",{class:"checkbox",hidden:Y.value},[ce(t("input",{id:"ctl-bypass",disabled:Y.value,"onUpdate:modelValue":c[13]||(c[13]=b=>ue(F)?F.value=b:null),type:"checkbox"},null,8,ns),[[Un,s(F)]]),t("span",null,_(s(p)("studio.mic.bypass")),1)],8,es),t("button",{id:"btn-mic",type:"button",disabled:!$.value||Y.value||s(N)==="starting",class:xe({danger:s(N)==="running"}),onClick:Mn},_(s(p)(`studio.mic.status.${s(N)}`)),11,ts),t("p",{id:"mic-error",role:"alert",hidden:!s(I)},_(bn.value),9,rs)],2),t("footer",null,[t("span",null,[t("a",ss,_(s(p)("studio.footer.modelCredits")),1),c[29]||(c[29]=H(" · WebAssembly ",-1)),t("strong",{id:"badge-status",class:xe({ok:$.value,bad:U.value==="failed"})},_(s(p)(`studio.footer.${U.value}`,{error:j.value?s(We)(j.value):""})),3),c[30]||(c[30]=H(" · ",-1)),t("span",as,_(J.value),1),c[31]||(c[31]=H(" · ",-1)),t("span",os,_(Q.value),1)]),t("span",{id:"credits",hidden:!we.value},[t("span",null,_(s(p)("studio.footer.generatedSpeech")),1),c[34]||(c[34]=H(" · ",-1)),t("a",{id:"voice-model",href:gn.value},_(s(o).model)+" ↗",9,ls),s(i)?(A(),T(P,{key:0},[c[32]||(c[32]=H(" · ",-1)),t("span",null,_(s(p)(s(v)||s(d)==="legacy"?"studio.mixer.synthetic":"studio.mixer.field")),1),c[33]||(c[33]=H(" · ",-1)),t("a",us,_(s(p)("studio.mixer.credits")),1)],64)):K("",!0)],8,is)])])],64))}});await Bn();$n(ds).use(Nn).mount("#app");
