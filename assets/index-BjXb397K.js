import{d as He,w as X,o as ze,H as se,b as D,c as W,k as U,s as G,l as E,t as _,L as ln,G as un,e as t,u as a,D as Ce,y as O,g as m,m as De,_ as dn,B as Y,C as he,M as ge,F as j,r as q,z as oe,i as be,f as K,q as cn,N as fn,j as We,p as pn,A as _n,O as mn,J as hn,K as gn}from"./platforms-C52KtC7R.js";function bn(n,e,r){const s=window.devicePixelRatio||1,d=n.clientWidth||600,i=n.clientHeight;n.width=Math.floor(d*s),n.height=Math.floor(i*s);const f=n.getContext("2d");if(!f)return;f.scale(s,s),f.clearRect(0,0,d,i);const c=getComputedStyle(document.documentElement),o=c.getPropertyValue(r==="before"?"--wave-before":"--wave-after"),p=i/2,h=e.length/d;f.strokeStyle=o.trim()||"#888",f.lineWidth=1,f.beginPath();for(let b=0;b<d;b+=1){const y=Math.floor(b*h),v=Math.min(e.length,Math.ceil((b+1)*h));if(y>=e.length)break;let A=1,C=-1;for(let g=y;g<v;g+=1){const F=e[g];F<A&&(A=F),F>C&&(C=F)}f.moveTo(b+.5,p-C*p*.95),f.lineTo(b+.5,p-A*p*.95)}f.stroke(),f.strokeStyle=c.getPropertyValue("--grid").trim()||"#ccc",f.beginPath(),f.moveTo(0,p),f.lineTo(d,p),f.stroke()}const yn=He({__name:"Waveform",props:{samples:{},track:{}},emits:["seek"],setup(n,{emit:e}){const r=n,s=e,d=U();let i;function f(){const o=d.value;o&&(r.samples?bn(o,r.samples,r.track):o.getContext("2d")?.clearRect(0,0,o.width,o.height))}function c(o){const p=o.currentTarget;p.clientWidth&&s("seek",o.offsetX/p.clientWidth)}return X(()=>r.samples,f,{flush:"post"}),ze(()=>{d.value&&(i=new ResizeObserver(f),i.observe(d.value))}),se(()=>i?.disconnect()),(o,p)=>(D(),W("canvas",{ref_key:"canvas",ref:d,role:"img",onClick:c},null,512))}});function wn(){let n,e;try{const r=k.activeIsa();return n=r[0],e=r[1],ce(r[0],r[1])}finally{k.__wbindgen_free(n,e,1)}}function vn(n,e,r,s,d){const i=Pe(n,k.__wbindgen_malloc),f=re,c=k.denoiseBuffer(i,f,e,r,s,d);var o=Ne(c[0],c[1]).slice();return k.__wbindgen_free(c[0],c[1]*4,4),o}function xn(n,e,r,s){const d=Pe(n,k.__wbindgen_malloc),i=re,f=Mn(s,k.__wbindgen_malloc),c=re,o=k.denoiseHushBuffer(d,i,e,r,f,c);if(o[3])throw Tn(o[2]);var p=Ne(o[0],o[1]).slice();return k.__wbindgen_free(o[0],o[1]*4,4),p}function kn(){let n,e;try{const r=k.version();return n=r[0],e=r[1],ce(r[0],r[1])}finally{k.__wbindgen_free(n,e,1)}}function An(){return{__proto__:null,"./nnnoiseless_bg.js":{__proto__:null,__wbg___wbindgen_is_function_1ff95bcc5517c252:function(e){return typeof e=="function"},__wbg___wbindgen_is_object_a27215656b807791:function(e){const r=e;return typeof r=="object"&&r!==null},__wbg___wbindgen_is_string_ea5e6cc2e4141dfe:function(e){return typeof e=="string"},__wbg___wbindgen_is_undefined_c05833b95a3cf397:function(e){return e===void 0},__wbg___wbindgen_throw_344f42d3211c4765:function(e,r){throw new Error(ce(e,r))},__wbg_call_a6e5c5dce5018821:function(){return ie(function(e,r,s){return e.call(r,s)},arguments)},__wbg_crypto_38df2bab126b63dc:function(e){return e.crypto},__wbg_getRandomValues_c44a50d8cfdaebeb:function(){return ie(function(e,r){e.getRandomValues(r)},arguments)},__wbg_length_1f0964f4a5e2c6d8:function(e){return e.length},__wbg_msCrypto_bd5a034af96bcba6:function(e){return e.msCrypto},__wbg_new_with_length_e6785c33c8e4cce8:function(e){return new Uint8Array(e>>>0)},__wbg_node_84ea875411254db1:function(e){return e.node},__wbg_process_44c7a14e11e9f69e:function(e){return e.process},__wbg_prototypesetcall_4770620bbe4688a0:function(e,r,s){Uint8Array.prototype.set.call(Ue(e,r),s)},__wbg_randomFillSync_6c25eac9869eb53c:function(){return ie(function(e,r){e.randomFillSync(r)},arguments)},__wbg_require_b4edbdcf3e2a1ef0:function(){return ie(function(){return module.require},arguments)},__wbg_static_accessor_GLOBAL_4ef717fb391d88b7:function(){const e=typeof global>"u"?null:global;return le(e)?0:ee(e)},__wbg_static_accessor_GLOBAL_THIS_8d1badc68b5a74f4:function(){const e=typeof globalThis>"u"?null:globalThis;return le(e)?0:ee(e)},__wbg_static_accessor_SELF_146583524fe1469b:function(){const e=typeof self>"u"?null:self;return le(e)?0:ee(e)},__wbg_static_accessor_WINDOW_f2829a2234d7819e:function(){const e=typeof window>"u"?null:window;return le(e)?0:ee(e)},__wbg_subarray_3ed232c8a6baee09:function(e,r,s){return e.subarray(r>>>0,s>>>0)},__wbg_versions_276b2795b1c6a219:function(e){return e.versions},__wbindgen_cast_0000000000000001:function(e,r){return Ue(e,r)},__wbindgen_cast_0000000000000002:function(e,r){return ce(e,r)},__wbindgen_init_externref_table:function(){const e=k.__wbindgen_externrefs,r=e.grow(4);e.set(0,void 0),e.set(r+0,void 0),e.set(r+1,null),e.set(r+2,!0),e.set(r+3,!1)}}}}typeof FinalizationRegistry>"u"||new FinalizationRegistry(n=>k.__wbg_denoiser_free(n,1));typeof FinalizationRegistry>"u"||new FinalizationRegistry(n=>k.__wbg_hushdenoiser_free(n,1));function ee(n){const e=k.__externref_table_alloc();return k.__wbindgen_externrefs.set(e,n),e}function Ne(n,e){return n=n>>>0,je().subarray(n/4,n/4+e)}function Ue(n,e){return n=n>>>0,ke().subarray(n/1,n/1+e)}let ne=null;function je(){return(ne===null||ne.byteLength===0)&&(ne=new Float32Array(k.memory.buffer)),ne}function ce(n,e){return Sn(n>>>0,e)}let te=null;function ke(){return(te===null||te.byteLength===0)&&(te=new Uint8Array(k.memory.buffer)),te}function ie(n,e){try{return n.apply(this,e)}catch(r){const s=ee(r);k.__wbindgen_exn_store(s)}}function le(n){return n==null}function Mn(n,e){const r=e(n.length*1,1)>>>0;return ke().set(n,r/1),re=n.length,r}function Pe(n,e){const r=e(n.length*4,4)>>>0;return je().set(n,r/4),re=n.length,r}function Tn(n){const e=k.__wbindgen_externrefs.get(n);return k.__externref_table_dealloc(n),e}let de=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0});de.decode();const Fn=2146435072;let ye=0;function Sn(n,e){return ye+=e,ye>=Fn&&(de=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0}),de.decode(),ye=e),de.decode(ke().subarray(n,n+e))}let re=0,k;function Rn(n,e){return k=n.exports,ne=null,te=null,k.__wbindgen_start(),k}async function En(n,e){if(typeof Response=="function"&&n instanceof Response){if(typeof WebAssembly.instantiateStreaming=="function")try{return await WebAssembly.instantiateStreaming(n,e)}catch(d){if(n.ok&&r(n.type)&&n.headers.get("Content-Type")!=="application/wasm")console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n",d);else throw d}const s=await n.arrayBuffer();return await WebAssembly.instantiate(s,e)}else{const s=await WebAssembly.instantiate(n,e);return s instanceof WebAssembly.Instance?{instance:s,module:n}:s}function r(s){switch(s){case"basic":case"cors":case"default":return!0}return!1}}async function Cn(n){if(k!==void 0)return k;n!==void 0&&(Object.getPrototypeOf(n)===Object.prototype?{module_or_path:n}=n:console.warn("using deprecated parameters for the initialization function; pass a single object instead")),n===void 0&&(n=new URL(""+new URL("nnnoiseless_bg-C4S40Mrx.wasm",import.meta.url).href,import.meta.url));const e=An();(typeof n=="string"||typeof Request=="function"&&n instanceof Request||typeof URL=="function"&&n instanceof URL)&&(n=fetch(n));const{instance:r,module:s}=await En(await n,e);return Rn(r)}function Ie(n){return n instanceof Error?n.message:String(n)}class Ve extends Error{constructor(e){super(`Could not download ${e}`),this.file=e}file}const $e=["tono9","sala75","mix90","medium-speech-v9","tiny","base","small","rts","dry"],we=new Map;function Ae(n){const e=n==="hush"?"hush.bin":n+".onnx",r=we.get(e);if(r)return r;const s=fetch(new URL("models/"+e,document.baseURI)).then(async d=>{if(!d.ok)throw new Ve(e);return new Uint8Array(await d.arrayBuffer())}).catch(d=>{throw we.delete(e),d});return we.set(e,s),s}function qe(){return new Worker(new URL(""+new URL("enhancer.worker-Byjrzq2E.js",import.meta.url).href,import.meta.url),{type:"module"})}async function Dn(n,e,r,s){const d=await Ae(n);r.throwIfAborted();const i=qe();let f;try{return await new Promise((c,o)=>{f=()=>o(r.reason),r.addEventListener("abort",f,{once:!0}),i.onerror=p=>o(new Error(p.message||"Cannot start ONNX Runtime")),i.onmessage=({data:p})=>{p.error?o(new Error(p.error)):p.output?c(p):s(p.progress)},i.postMessage({bytes:d,samples:e})})}finally{f&&r.removeEventListener("abort",f),i.terminate()}}function Le(n){return Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0")}function Wn(n,e){const r=new WeakMap,s=U(0),d=U(1),i=U();let f,c,o=0,p=0,h=0;function b(){return c?c.context.currentTime-o:s.value}function y(g=0){h++,cancelAnimationFrame(p),c&&(c.onended=null,c.stop(),c.disconnect(),c=void 0),i.value=void 0,s.value=Math.max(0,Math.min(g,d.value))}function v(g,F=0){d.value=g,y(F)}async function A(g){const F=g===i.value;y(b());const L=g==="before"?n.value?.samples:e.value;if(F||!n.value||!L?.length)return;const{sampleRate:M}=n.value,T=h,S=f??=new AudioContext;if(await S.resume(),T!==h)return;let x=r.get(L);x||(x=S.createBuffer(1,L.length,M),x.getChannelData(0).set(L),r.set(L,x));const R=S.createBufferSource();R.buffer=x,R.connect(S.destination),R.onended=()=>{R===c&&y()},s.value>=x.duration&&(s.value=0),o=S.currentTime-s.value,R.start(0,s.value),c=R,i.value=g;function z(){s.value=Math.min(d.value,b()),p=requestAnimationFrame(z)}z()}function C(g){const F=i.value;y(g),F&&A(F)}return se(()=>{y(),f&&f.state!=="closed"&&f.close()}),{position:s,duration:d,activeTrack:i,stopPlayback:y,resetTimeline:v,play:A,seek:C}}const Un=["fan","typing","rain","traffic","clean"],Z=48e3,ue=2*Math.PI;function Ln(n,e){const r=new Float32Array(e);let s=731;const d=()=>(s=Math.imul(s,1664525)+1013904223>>>0,s/4294967296);let i=0,f=0;for(let c=0;c<e;c++){const o=c/Z,p=2*d()-1;switch(i+=.025*(p-i),f+=.35*(p-f),n){case"fan":r[c]=i+.32*f+.12*Math.sin(ue*120*o)+.035*Math.sin(ue*240*o);break;case"traffic":{const h=o%3.8-1.9,b=1/(1+3*h*h),y=Math.sin(ue*(94*o-5*h*h));r[c]=(.35+b)*i+b*(.084*y+.22*f);break}case"rain":r[c]=.27*f+.13*p;break;case"typing":r[c]=.04*i;break}}if(n==="typing"||n==="rain"){const c=n==="rain",o=c?.008:.17;let p=Math.floor(Z*o);for(;p<e;){const h=c?1100+d()*3600:350+d()*900,b=.35+.65*d(),y=c?.002:.006;for(let v=0;v<y*6*Z&&p+v<e;v++){const A=v/Z,C=Math.sin(ue*h*A)+(c?.2:.8)*(2*d()-1);r[p+v]+=b*Math.exp(-A/y)*C}p+=Math.round(Z*o*(.35+1.6*d()))}}return r}function Bn(n,e,r){if(e==="clean")return n;const s=Ln(e,n.length),d=c=>c.reduce((o,p)=>o+p*p,0),i=Math.sqrt(d(n)/d(s))*10**(-r/20);let f=0;for(let c=0;c<s.length;c++)s[c]=n[c]+s[c]*i,f=Math.max(f,Math.abs(s[c]));if(f>.95)for(let c=0;c<s.length;c++)s[c]*=.95/f;return s}const On=[{id:"en-us",language:"English (US)",voice:"Heart",model:"Kokoro 82M",text:"The coffee shop on the corner just opened. Want to grab a table by the window before it gets busy?"},{id:"es",language:"Español",voice:"Alex",model:"Kokoro 82M",text:"Acabo de llegar a la estación. Te espero junto a la entrada principal, donde venden flores."},{id:"pt-br",language:"Português (Brasil)",voice:"Dora",model:"Kokoro 82M",text:"Hoje eu acordei bem cedo e fui caminhar na praia. O sol estava nascendo atrás das montanhas."},{id:"fr",language:"Français",voice:"Siwis",model:"Kokoro 82M",text:"Il reste encore un peu de temps avant le concert. On peut faire un tour dans le quartier si tu veux."},{id:"it",language:"Italiano",voice:"Nicola",model:"Kokoro 82M",text:"Ho preparato la cena per tutti. Se passi dal mercato, puoi prendere del pane fresco e qualche pomodoro?"},{id:"ja",language:"日本語",voice:"Alpha",model:"Kokoro 82M",text:"明日は天気がよさそうですね。少し早く起きて、海まで散歩に行きませんか。"},{id:"zh",language:"普通话",voice:"Xiaobei",model:"Kokoro 82M",text:"我在公园里发现了一条小路，沿着小路一直走，就能看到一座漂亮的小桥。"},{id:"hi",language:"हिन्दी",voice:"Omega",model:"Kokoro 82M",text:"आज मेरे भाई का जन्मदिन है। हम सब मिलकर उसके लिए गाना गाने वाले हैं।"},{id:"en-gb",language:"English (UK)",voice:"George",model:"Kokoro 82M",text:"The train leaves in about twenty minutes. We've got just enough time to pick up the tickets and find our platform."}],Hn=[{id:"es-mx",language:"Español (México)",voice:"Regina",text:"¿Me escuchas bien? Estoy saliendo de la oficina. Si quieres, nos vemos en la cafetería de siempre."},{id:"es-es",language:"Español (España)",voice:"Iker",text:"¿Te acuerdas de aquel viaje a la montaña? Salimos muy temprano y vimos amanecer desde el tren."},{id:"de",language:"Deutsch",voice:"Anton",text:"Der Bus kommt in fünf Minuten. Wenn wir uns beeilen, schaffen wir es noch rechtzeitig zum Bahnhof."},{id:"demo",language:"English",voice:"Phonon",text:"Can you hear the fan in the background? Switch between the two tracks, and listen to the quiet spaces between my words."}],H=[...On,...Hn.map(n=>({...n,model:"Gradium Phonon 40M"}))],xe=48e3;function zn(){const n=new URLSearchParams(location.search).get("voice"),e=H.find(r=>r.id===n);if(e)return e;for(const r of navigator.languages){const s=r.toLowerCase(),d=H.find(i=>i.id===s)??H.find(i=>i.id.split("-")[0]===s.split("-")[0]);if(d)return d}return H[0]}async function Be(n){const e=await new OfflineAudioContext(1,1,xe).decodeAudioData(n),r=new Float32Array(e.length);for(let s=0;s<e.numberOfChannels;s++){const d=e.getChannelData(s);for(let i=0;i<d.length;i++)r[i]+=d[i]/e.numberOfChannels}return r}function Nn(n){const e=U(zn().id),r=E(()=>H.find(M=>M.id===e.value)??H[0]),s=U("fan"),d=U(6),i=G(),f=G(null),c=G(null),o=U("loading"),p=G({type:"starting"}),h=Wn(f,c),b=new Map;let y=0,v,A="";function C(M){const T=b.get(M);if(T)return T;const S=fetch(new URL(`audio/${M}.wav`,document.baseURI)).then(async x=>{if(!x.ok)throw new Error("Sample unavailable");return Be(await x.arrayBuffer())}).catch(x=>{throw b.delete(M),x});return b.set(M,S),S}async function g(){v?.abort();const M=++y,T=i.value,S=r.value.id,x=!T&&A===S?h.position.value:0;h.stopPlayback(x),o.value="decoding",p.value={type:"idle"},f.value=c.value=null;try{const R=T?await Be(await T.arrayBuffer()):await C(S);if(M!==y)return;const z=T?R:Bn(R,s.value,d.value);f.value={samples:z,sampleRate:xe},A=T?"":S,o.value="ready",h.resetTimeline(z.length/xe,x),F()}catch(R){if(M!==y)return;o.value="unavailable",p.value={type:T?"decodeFailed":"sampleUnavailable"},console.warn(Ie(R))}}async function F(){if(!f.value)return;v?.abort(),v=new AbortController;const{signal:M}=v;h.stopPlayback(h.position.value);const{samples:T,sampleRate:S}=f.value,{backend:x,attenuationDb:R,vadThreshold:z,lookahead:fe}=n;c.value=null,x!=="rnnoise"&&(p.value={type:"loadingModel",engine:x});try{let B;if(x==="rnnoise"||x==="hush"){const N=x==="hush"?await Ae(x):null;if(M.aborted)return;const V=performance.now();c.value=N?xn(T,S,R,N):vn(T,S,R,z,fe),B=performance.now()-V}else{const N=await Dn(x,T,M,V=>{M.aborted||(p.value={type:"processing",percent:V})});if(M.aborted)return;c.value=N.output,B=N.elapsed}const J=T.length/S*1e3/Math.max(.1,B);p.value={type:"processed",elapsed:B,speed:J}}catch(B){M.aborted||(p.value={type:"processingFailed",error:B})}}function L(){i.value?i.value=void 0:e.value=H[(H.indexOf(r.value)+1)%H.length].id}return X([e,s,d,i],()=>{g()}),X(n,()=>{F()}),se(()=>{y++,v?.abort()}),{voiceId:e,voice:r,scene:s,level:d,localFile:i,clip:f,denoised:c,clipStatus:o,processStatus:p,loadClip:g,nextVoice:L,...h}}function jn(n,e,r){const s=new DataView(new ArrayBuffer(44+e.length*2));function d(f,c){for(let o=0;o<c.length;o++)s.setUint8(f+o,c.charCodeAt(o))}d(0,"RIFF"),s.setUint32(4,s.byteLength-8,!0),d(8,"WAVEfmt "),s.setUint32(16,16,!0),s.setUint16(20,1,!0),s.setUint16(22,1,!0),s.setUint32(24,n.sampleRate,!0),s.setUint32(28,n.sampleRate*2,!0),s.setUint16(32,2,!0),s.setUint16(34,16,!0),d(36,"data"),s.setUint32(40,s.byteLength-44,!0),e.forEach((f,c)=>{s.setInt16(44+c*2,Math.min(32767,Math.max(-32768,Math.round(f*32768))),!0)});const i=document.createElement("a");i.href=URL.createObjectURL(new Blob([s],{type:"audio/wav"})),i.download=r.replace(/\.[^.]*$/,"")+"-denoised.wav",i.click(),setTimeout(()=>URL.revokeObjectURL(i.href),1e3)}const Oe={"Cannot start ONNX Runtime":"onnxStartup","Inference fell behind. Try FastEnhancer tiny or RNNoise.":"inferenceBehind","Unexpected FastEnhancer input":"unexpectedEnhancerInput","Invalid model output":"invalidModelOutput"};function ve(n){if(n instanceof Ve)return _("studio.diagnostics.downloadModel",{file:n.file});const e=Ie(n);return Object.hasOwn(Oe,e)?_(`studio.diagnostics.${Oe[e]}`):e}const Pn=`(() => {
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
`,In=`let wasm_bindgen = (function(exports) {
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
`,Vn=""+new URL("nnnoiseless_bg-C4S40Mrx.wasm",import.meta.url).href,$n=48e3,qn=16e3,Kn=`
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
`;async function Gn(n){const e=new Blob([Kn,In,`
`,Pn],{type:"application/javascript"}),r=URL.createObjectURL(e);try{await n.audioWorklet.addModule(r)}finally{URL.revokeObjectURL(r)}}function Xn(n){const e=U("idle"),r=U(0),s=U(!1),d=G();let i;function f(){const o=i;if(i=void 0,o){const{ctx:p,stream:h,node:b,source:y,worker:v}=o;v?.terminate(),b&&(b.port.onmessage=null,b.port.close(),b.disconnect()),y?.disconnect(),h?.getTracks().forEach(A=>A.stop()),p&&p.state!=="closed"&&p.close()}e.value="idle",r.value=0}async function c(){if(i)return;const o={};i=o,d.value=void 0,e.value="starting";const{backend:p}=n;function h(b){i===o&&(f(),d.value={type:"unavailable",error:b})}try{const b=p==="rnnoise"?void 0:await Ae(p);if(i!==o)return;const y=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1}});if(i!==o){y.getTracks().forEach(g=>g.stop());return}o.stream=y;const v=o.ctx=new AudioContext({sampleRate:p==="hush"?qn:$n});if(await v.resume(),i!==o||(await Gn(v),i!==o))return;const A=o.node=new AudioWorkletNode(v,"nnnoiseless-denoiser",{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]});if(A.port.onmessage=({data:g})=>{i===o&&(g.type==="vad"?r.value=Math.max(0,Math.min(1,g.value)):g.type==="ready"?e.value="running":g.type==="error"&&h(g.message))},p==="rnnoise"||p==="hush"){const g=await(await fetch(Vn)).arrayBuffer();if(i!==o)return;const F=await WebAssembly.compile(g);if(i!==o)return;A.port.postMessage({type:"init",module:F,backend:p,modelBytes:b,attenuationDb:n.attenuationDb,vadThreshold:n.vadThreshold})}else{const g=o.worker=qe();g.onerror=M=>h(M.message||"Cannot start ONNX Runtime"),g.onmessage=({data:M})=>h(M.error);const{port1:F,port2:L}=new MessageChannel;A.port.postMessage({type:"enhancer",port:F},[F]),g.postMessage({bytes:b,port:L},[L])}(o.source=v.createMediaStreamSource(y)).connect(A),A.connect(v.destination),A.port.postMessage({type:"bypass",value:s.value})}catch(b){h(b)}}return X(()=>n.backend,()=>{i&&(f(),d.value={type:"backendChanged"})}),X([()=>n.attenuationDb,()=>n.vadThreshold],([o,p])=>{const h=i?.node?.port;h?.postMessage({type:"attenuation",value:o}),h?.postMessage({type:"vadThreshold",value:p})}),X(s,o=>{i?.node?.port.postMessage({type:"bypass",value:o})}),se(f),{micStatus:e,micError:d,meter:r,bypass:s,startMic:c,stopMic:f}}function Jn(n){return n==="rnnoise"||n==="hush"||$e.some(e=>e===n)}function Qn(){const n=new URLSearchParams(location.search).get("engine"),e=ln({backend:Jn(n)?n:"rnnoise",attenuationDb:0,vadThreshold:0,lookahead:0});function r(){e.attenuationDb=e.vadThreshold=e.lookahead=0}return{settings:e,resetSettings:r}}const Yn={class:"topbar"},Zn=["href"],et=["href"],nt={class:"intro"},tt={class:"actions"},rt=["disabled"],st={id:"next-label"},at={class:"filebutton primary"},ot=["aria-label","disabled"],it=["aria-label","hidden"],lt={for:"voice"},ut=["disabled"],dt=["value"],ct={id:"scenes"},ft=["data-scene","aria-pressed","disabled","onClick"],pt={for:"level"},_t=["disabled"],mt=["value"],ht={class:"studio"},gt=["aria-label"],bt={class:"clip"},yt={id:"clip-info",role:"status"},wt={id:"format"},vt=["lang","hidden"],xt=["id","aria-label","data-active","disabled","onClick"],kt={class:"track"},At={class:"transport"},Mt=["aria-label"],Tt={id:"position"},Ft=["max","value","disabled","aria-label","aria-valuetext"],St={id:"duration"},Rt={class:"results"},Et={id:"process-time",role:"status"},Ct=["disabled"],Dt={class:"settings","aria-labelledby":"settings-title"},Wt={class:"row"},Ut={id:"settings-title"},Lt=["hidden"],Bt={for:"ctl-backend"},Ot=["disabled"],Ht={id:"enhancers",label:"FastEnhancer · ONNX · 48 kHz"},zt=["value"],Nt=["hidden"],jt={id:"model-name"},Pt={id:"model-description"},It={key:0,id:"model-specs"},Vt=["href"],$t={class:"result-values"},qt=["hidden"],Kt={class:"row"},Gt=["for"],Xt=["id","for"],Jt=["id","onUpdate:modelValue","max","step","disabled"],Qt={class:"mic","aria-labelledby":"mic-title"},Yt={class:"mic-title"},Zt={id:"mic-title"},er={class:"meter-block"},nr={class:"row"},tr={id:"meter-label"},rr={id:"vad-value"},sr=["aria-valuenow"],ar={class:"checkbox"},or=["disabled"],ir=["hidden"],lr={href:"./licenses/models.txt"},ur={id:"badge-version"},dr={id:"badge-isa"},cr=["hidden"],fr=["href"],pr=He({__name:"Studio",setup(n){const{settings:e,resetSettings:r}=Qn(),{voiceId:s,voice:d,scene:i,level:f,localFile:c,clip:o,denoised:p,clipStatus:h,processStatus:b,loadClip:y,nextVoice:v,position:A,duration:C,activeTrack:g,stopPlayback:F,play:L,seek:M}=Nn(e),{micStatus:T,micError:S,meter:x,bypass:R,startMic:z,stopMic:fe}=Xn(e),B=U("loading"),J=G(),N=U(""),V=U(""),P=E(()=>B.value==="ready"),pe=E(()=>pn.wasm.find(w=>_n(w)===e.backend)),Me=E(()=>Ce("./comparison.html?engine="+e.backend+"#frontier")),$=E(()=>e.backend==="rnnoise"),I=E(()=>e.backend==="hush"),Ke=E(()=>I.value?"Hush · 16 kHz":"FastEnhancer · "+e.backend),Ge=E(()=>I.value?_("studio.settings.hushDescription"):_(`studio.settings.models.${e.backend}`)),Xe=E(()=>_($.value?"studio.mic.speechEstimate":I.value?"studio.mic.signalQuality":"studio.mic.outputPeak")),ae=E(()=>!c.value),Te=E(()=>c.value?.name??_("studio.clip.sampleName",{language:d.value.language,scene:_(`studio.library.scenes.${i.value}`)})),Je=E(()=>h.value==="ready"?Te.value:_(`studio.clip.status.${h.value}`)),Qe=E(()=>d.value.model.includes("Phonon")?"https://huggingface.co/melser/phonon-40m-multilingual-onnx":"https://huggingface.co/hexgrad/Kokoro-82M"),Fe=E(()=>Le(A.value)),Se=E(()=>Le(o.value?C.value:0)),Re=E(()=>_e(A.value,C.value)),Ye=E(()=>{const w=S.value;return w?.type==="backendChanged"?_("studio.mic.backendChanged"):w?_("studio.mic.unavailable",{error:ve(w.error)}):""}),Ze=E(()=>{const w=b.value;switch(w.type){case"idle":return"";case"loadingModel":return w.engine==="hush"?_("studio.processing.loadingHush"):_("studio.processing.loadingEnhancer",{engine:w.engine});case"processing":return _("studio.processing.progress",{progress:K(w.percent/100,{style:"percent"})});case"processed":return _("studio.processing.complete",{elapsed:K(w.elapsed,{maximumFractionDigits:0}),speed:K(w.speed,{minimumFractionDigits:1,maximumFractionDigits:1})});case"processingFailed":return _("studio.processing.failed",{error:ve(w.error)});default:return _(`studio.processing.${w.type}`)}}),en=[{id:"before",label:"A"},{id:"after",label:"B"}],nn=[{value:15,label:"light"},{value:6,label:"medium"},{value:0,label:"heavy"}],tn=[{id:"attenuation",field:"attenuationDb",max:30,step:1},{id:"vad",field:"vadThreshold",max:.95,step:.05},{id:"lookahead",field:"lookahead",max:6,step:1}];function _e(w,l){return(l>0?w/l*100:0)+"%"}function Ee(w){return K(w,{minimumFractionDigits:2,maximumFractionDigits:2})}function rn(w){const l=e[w];return w==="lookahead"?_("studio.settings.lookahead.value",l):l?w==="attenuationDb"?_("studio.settings.attenuation.value",{value:K(l)}):Ee(l):_("studio.settings.off")}function sn(w){const l=w.currentTarget,u=l.files?.[0];u&&(c.value=u),l.value=""}function an(){o.value&&p.value&&jn(o.value,p.value,Te.value)}function on(){T.value==="running"?fe():(F(),z())}un(()=>{document.title=_("studio.title")});let me=!0;return se(()=>{me=!1}),ze(async()=>{try{if(await Cn(),!me)return;N.value=kn(),V.value=wn(),B.value="ready",y()}catch(w){if(!me)return;B.value="failed",J.value=w}}),(w,l)=>(D(),W(j,null,[t("header",Yn,[t("a",{class:"brand",href:a(Ce)("./index.html")},[...l[9]||(l[9]=[t("svg",{viewBox:"0 0 32 32","aria-hidden":"true"},[t("path",{d:"M4 16h5l3-7 4 14 4-15 3 8h5"})],-1),O(" nnnoiseless ",-1),t("small",null,"/ LAB",-1)])],8,Zn),t("a",{class:"compare",href:Me.value},[t("span",null,m(a(_)("studio.compare")),1),l[10]||(l[10]=O()),l[11]||(l[11]=t("span",{"aria-hidden":"true"},"↗",-1))],8,et),De(dn)]),t("main",null,[t("div",nt,[t("div",null,[t("h1",null,[t("span",null,m(a(_)("studio.heading")),1),l[12]||(l[12]=t("span",null,".",-1))]),t("p",null,m(a(_)("studio.intro")),1)]),t("div",tt,[t("button",{id:"btn-demo",type:"button",disabled:!P.value,onClick:l[0]||(l[0]=(...u)=>a(v)&&a(v)(...u))},[t("span",st,m(a(_)(ae.value?"studio.nextVoice":"studio.useSamples")),1),l[13]||(l[13]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M4 12h15m-6-6 6 6-6 6"})],-1))],8,rt),t("label",at,[t("input",{id:"file-input",type:"file",accept:"audio/*","aria-label":a(_)("studio.chooseFile"),disabled:!P.value,onChange:sn},null,40,ot),l[14]||(l[14]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M12 16V3m-6 6 6-6 6 6M3 15v6h18v-6"})],-1)),t("span",null,m(a(_)("studio.openAudio")),1)])])]),t("section",{id:"library",class:"library","aria-label":a(_)("studio.library.label"),hidden:!ae.value},[t("div",null,[t("label",lt,m(a(_)("studio.library.voice")),1),Y(t("select",{id:"voice","onUpdate:modelValue":l[1]||(l[1]=u=>ge(s)?s.value=u:null),disabled:!P.value},[(D(!0),W(j,null,q(a(H),u=>(D(),W("option",{key:u.id,value:u.id},m(u.language)+" · "+m(u.voice),9,dt))),128))],8,ut),[[he,a(s)]])]),t("fieldset",null,[t("legend",null,m(a(_)("studio.library.background")),1),t("div",ct,[(D(!0),W(j,null,q(a(Un),u=>(D(),W("button",{key:u,type:"button","data-scene":u,"aria-pressed":u===a(i),disabled:!P.value,onClick:Q=>i.value=u},m(a(_)(`studio.library.scenes.${u}`)),9,ft))),128))])]),t("div",null,[t("label",pt,m(a(_)("studio.library.level")),1),Y(t("select",{id:"level","onUpdate:modelValue":l[2]||(l[2]=u=>ge(f)?f.value=u:null),disabled:!P.value||a(i)==="clean"},[(D(),W(j,null,q(nn,u=>t("option",{key:u.value,value:u.value},m(a(_)(`studio.library.levels.${u.label}`)),9,mt)),64))],8,_t),[[he,a(f)]])])],8,it),t("div",ht,[t("section",{class:"deck","aria-label":a(_)("studio.clip.label")},[t("div",bt,[l[15]||(l[15]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M2 10v4m4-8v12m4-16v20m4-16v12m4-10v8m4-6v4"})],-1)),t("strong",yt,m(Je.value),1),t("span",wt,m(a(o)?a(_)("studio.clip.format"):""),1)]),t("blockquote",{id:"transcript",lang:a(d).id==="demo"?"en":a(d).id,hidden:!ae.value||!a(o)},m(a(d).text),9,vt),t("div",{id:"waveforms",style:oe({"--progress":Re.value})},[(D(),W(j,null,q(en,u=>t("figure",{key:u.id},[t("figcaption",null,[t("button",{id:`play-${u.id}`,type:"button","aria-label":a(_)(`studio.clip.${u.id}.${a(g)===u.id?"pause":"play"}`),"data-active":a(g)===u.id,disabled:u.id==="before"?!a(o):!a(p),onClick:Q=>a(L)(u.id)},null,8,xt),t("h2",null,m(a(_)(`studio.clip.${u.id}.title`)),1),t("span",kt,m(u.label),1)]),De(yn,{id:`wave-${u.id}`,track:u.id,samples:u.id==="before"?a(o)?.samples??null:a(p),"aria-label":a(_)(`studio.clip.${u.id}.waveform`),onSeek:l[3]||(l[3]=Q=>a(o)&&a(M)(Q*a(C)))},null,8,["id","track","samples","aria-label"])])),64)),t("div",At,[t("button",{id:"rewind",type:"button","aria-label":a(_)("studio.clip.rewind"),onClick:l[4]||(l[4]=u=>a(M)(0))},[...l[16]||(l[16]=[t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M5 5v14m14-14L9 12l10 7Z"})],-1)])],8,Mt),t("span",Tt,m(Fe.value),1),t("input",{id:"seek",type:"range",min:"0",max:a(C),step:"0.01",value:a(A),disabled:!a(o),"aria-label":a(_)("studio.clip.position"),"aria-valuetext":a(_)("studio.clip.positionReadout",{position:Fe.value,duration:Se.value}),style:oe({"--level":Re.value}),onInput:l[5]||(l[5]=u=>a(M)(u.currentTarget.valueAsNumber))},null,44,Ft),t("span",St,m(Se.value),1)])],4),t("div",Rt,[t("span",Et,m(Ze.value),1),t("button",{id:"download",type:"button",disabled:!a(p),onClick:an},[l[17]||(l[17]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"})],-1)),t("span",null,m(a(_)("studio.clip.save")),1)],8,Ct)])],8,gt),t("section",Dt,[t("div",Wt,[t("h2",Ut,m(a(_)("studio.settings.title")),1),t("button",{id:"reset",type:"button",hidden:!$.value&&!I.value,onClick:l[6]||(l[6]=(...u)=>a(r)&&a(r)(...u))},m(a(_)("studio.settings.reset")),9,Lt)]),t("label",Bt,m(a(_)("studio.settings.engine")),1),Y(t("select",{id:"ctl-backend","onUpdate:modelValue":l[7]||(l[7]=u=>a(e).backend=u),disabled:a(T)==="starting"},[l[18]||(l[18]=t("option",{value:"rnnoise"},"RNNoise — 48 kHz",-1)),l[19]||(l[19]=t("option",{value:"hush"},"Hush — 16 kHz",-1)),t("optgroup",Ht,[(D(!0),W(j,null,q(a($e),u=>(D(),W("option",{key:u,value:u},"FastEnhancer · "+m(u)+m(u==="tono9"?" ★":""),9,zt))),128))])],8,Ot),[[he,a(e).backend]]),t("div",{id:"model-card",hidden:$.value},[$.value?be("",!0):(D(),W(j,{key:0},[t("strong",jt,m(Ke.value),1),t("p",Pt,m(Ge.value),1),I.value?be("",!0):(D(),W("dl",It,[t("div",null,[t("dt",null,m(a(_)("studio.settings.runtime")),1),l[20]||(l[20]=t("dd",null,"ONNX Runtime Web",-1))]),t("div",null,[t("dt",null,m(a(_)("studio.settings.sampleRate")),1),l[21]||(l[21]=t("dd",null,"48 kHz",-1))]),t("div",null,[t("dt",null,m(a(_)("studio.settings.processing")),1),t("dd",null,m(a(_)("studio.settings.onDevice")),1)])])),pe.value?(D(),W("a",{key:1,class:"engine-result",href:Me.value},[t("span",null,[O(m(a(_)("studio.settings.measured"))+" ",1),l[22]||(l[22]=t("span",{"aria-hidden":"true"},"↗",-1))]),t("span",$t,[t("b",null,m(a(K)(pe.value.quality,{minimumFractionDigits:2}))+" dB",1),l[23]||(l[23]=O(" SI-SDR ",-1)),t("b",null,m(a(cn)(pe.value)),1),O(" "+m(a(_)("studio.settings.realtime")),1)])],8,Vt)):be("",!0)],64))],8,Nt),(D(),W(j,null,q(tn,u=>t("div",{key:u.id,class:"field",hidden:!$.value&&!(I.value&&u.id==="attenuation")},[t("div",Kt,[t("label",{for:`ctl-${u.id}`},m(a(_)(`studio.settings.${u.id}.label`)),9,Gt),t("output",{id:`out-${u.id}`,for:`ctl-${u.id}`},m(rn(u.field)),9,Xt)]),Y(t("input",{id:`ctl-${u.id}`,"onUpdate:modelValue":Q=>a(e)[u.field]=Q,type:"range",min:"0",max:u.max,step:u.step,disabled:!$.value&&!(I.value&&u.id==="attenuation"),style:oe({"--level":_e(a(e)[u.field],u.max)})},null,12,Jt),[[mn,a(e)[u.field],void 0,{number:!0}]]),t("p",null,m(a(_)(`studio.settings.${u.id}.description`)),1)],8,qt)),64))])]),t("section",Qt,[t("div",Yt,[l[24]||(l[24]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("rect",{x:"9",y:"2",width:"6",height:"13",rx:"3"}),t("path",{d:"M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8"})],-1)),t("div",null,[t("h2",Zt,m(a(_)("studio.mic.title")),1),t("p",null,m(a(_)("studio.mic.headphones")),1)])]),t("div",er,[t("div",nr,[t("span",tr,m(Xe.value),1),t("output",rr,m(Ee(a(x))),1)]),t("div",{class:"meter",role:"meter","aria-labelledby":"meter-label","aria-valuemin":"0","aria-valuemax":"1","aria-valuenow":Number(a(x).toFixed(2))},[t("div",{id:"vad-meter",style:oe({width:_e(a(x),1)})},null,4)],8,sr)]),t("label",ar,[Y(t("input",{id:"ctl-bypass","onUpdate:modelValue":l[8]||(l[8]=u=>ge(R)?R.value=u:null),type:"checkbox"},null,512),[[fn,a(R)]]),t("span",null,m(a(_)("studio.mic.bypass")),1)]),t("button",{id:"btn-mic",type:"button",disabled:!P.value||a(T)==="starting",class:We({danger:a(T)==="running"}),onClick:on},m(a(_)(`studio.mic.status.${a(T)}`)),11,or),t("p",{id:"mic-error",role:"alert",hidden:!a(S)},m(Ye.value),9,ir)]),t("footer",null,[t("span",null,[t("a",lr,m(a(_)("studio.footer.modelCredits")),1),l[25]||(l[25]=O(" · WebAssembly ",-1)),t("strong",{id:"badge-status",class:We({ok:P.value,bad:B.value==="failed"})},m(a(_)(`studio.footer.${B.value}`,{error:J.value?a(ve)(J.value):""})),3),l[26]||(l[26]=O(" · ",-1)),t("span",ur,m(N.value),1),l[27]||(l[27]=O(" · ",-1)),t("span",dr,m(V.value),1)]),t("span",{id:"credits",hidden:!ae.value},[t("span",null,m(a(_)("studio.footer.generatedSpeech")),1),l[28]||(l[28]=O(" · ",-1)),t("a",{id:"voice-model",href:Qe.value},m(a(d).model)+" ↗",9,fr),l[29]||(l[29]=O(" · ",-1)),t("span",null,m(a(_)("studio.footer.simulatedBackground")),1)],8,cr)])])],64))}});hn(pr).use(gn).mount("#app");
