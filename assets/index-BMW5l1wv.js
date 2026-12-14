import{d as ze,w as Q,o as Ne,H as ae,b as D,c as W,k as U,s as G,l as R,M as dn,t as _,N as cn,O as je,G as fn,e as t,u as s,D as We,y as B,g as m,m as Ue,_ as pn,B as Z,C as be,P as ye,F as I,r as K,z as ie,i as le,f as X,q as _n,j as we,Q as mn,p as hn,A as gn,R as bn,J as yn,K as wn,L as vn}from"./platforms-_Qqy_7IP.js";function xn(n,e,r){const a=window.devicePixelRatio||1,c=n.clientWidth||600,o=n.clientHeight;n.width=Math.floor(c*a),n.height=Math.floor(o*a);const p=n.getContext("2d");if(!p)return;p.scale(a,a),p.clearRect(0,0,c,o);const f=getComputedStyle(document.documentElement),i=f.getPropertyValue(r==="before"?"--wave-before":"--wave-after"),l=o/2,h=e.length/c;p.strokeStyle=i.trim()||"#888",p.lineWidth=1,p.beginPath();for(let b=0;b<c;b+=1){const w=Math.floor(b*h),x=Math.min(e.length,Math.ceil((b+1)*h));if(w>=e.length)break;let M=1,E=-1;for(let g=w;g<x;g+=1){const T=e[g];T<M&&(M=T),T>E&&(E=T)}p.moveTo(b+.5,l-E*l*.95),p.lineTo(b+.5,l-M*l*.95)}p.stroke(),p.strokeStyle=f.getPropertyValue("--grid").trim()||"#ccc",p.beginPath(),p.moveTo(0,l),p.lineTo(c,l),p.stroke()}const kn=ze({__name:"Waveform",props:{samples:{},track:{}},emits:["seek"],setup(n,{emit:e}){const r=n,a=e,c=U();let o;function p(){const i=c.value;i&&(r.samples?xn(i,r.samples,r.track):i.getContext("2d")?.clearRect(0,0,i.width,i.height))}function f(i){const l=i.currentTarget;l.clientWidth&&a("seek",i.offsetX/l.clientWidth)}return Q(()=>r.samples,p,{flush:"post"}),Ne(()=>{c.value&&(o=new ResizeObserver(p),o.observe(c.value))}),ae(()=>o?.disconnect()),(i,l)=>(D(),W("canvas",{ref_key:"canvas",ref:c,role:"img",onClick:f},null,512))}});function An(){let n,e;try{const r=A.activeIsa();return n=r[0],e=r[1],pe(r[0],r[1])}finally{A.__wbindgen_free(n,e,1)}}function Mn(n,e,r,a,c){const o=Ve(n,A.__wbindgen_malloc),p=se,f=A.denoiseBuffer(o,p,e,r,a,c);var i=Pe(f[0],f[1]).slice();return A.__wbindgen_free(f[0],f[1]*4,4),i}function Fn(n,e,r,a){const c=Ve(n,A.__wbindgen_malloc),o=se,p=Rn(a,A.__wbindgen_malloc),f=se,i=A.denoiseHushBuffer(c,o,e,r,p,f);if(i[3])throw Cn(i[2]);var l=Pe(i[0],i[1]).slice();return A.__wbindgen_free(i[0],i[1]*4,4),l}function Tn(){let n,e;try{const r=A.version();return n=r[0],e=r[1],pe(r[0],r[1])}finally{A.__wbindgen_free(n,e,1)}}function Sn(){return{__proto__:null,"./nnnoiseless_bg.js":{__proto__:null,__wbg___wbindgen_is_function_1ff95bcc5517c252:function(e){return typeof e=="function"},__wbg___wbindgen_is_object_a27215656b807791:function(e){const r=e;return typeof r=="object"&&r!==null},__wbg___wbindgen_is_string_ea5e6cc2e4141dfe:function(e){return typeof e=="string"},__wbg___wbindgen_is_undefined_c05833b95a3cf397:function(e){return e===void 0},__wbg___wbindgen_throw_344f42d3211c4765:function(e,r){throw new Error(pe(e,r))},__wbg_call_a6e5c5dce5018821:function(){return ue(function(e,r,a){return e.call(r,a)},arguments)},__wbg_crypto_38df2bab126b63dc:function(e){return e.crypto},__wbg_getRandomValues_c44a50d8cfdaebeb:function(){return ue(function(e,r){e.getRandomValues(r)},arguments)},__wbg_length_1f0964f4a5e2c6d8:function(e){return e.length},__wbg_msCrypto_bd5a034af96bcba6:function(e){return e.msCrypto},__wbg_new_with_length_e6785c33c8e4cce8:function(e){return new Uint8Array(e>>>0)},__wbg_node_84ea875411254db1:function(e){return e.node},__wbg_process_44c7a14e11e9f69e:function(e){return e.process},__wbg_prototypesetcall_4770620bbe4688a0:function(e,r,a){Uint8Array.prototype.set.call(Le(e,r),a)},__wbg_randomFillSync_6c25eac9869eb53c:function(){return ue(function(e,r){e.randomFillSync(r)},arguments)},__wbg_require_b4edbdcf3e2a1ef0:function(){return ue(function(){return module.require},arguments)},__wbg_static_accessor_GLOBAL_4ef717fb391d88b7:function(){const e=typeof global>"u"?null:global;return de(e)?0:ne(e)},__wbg_static_accessor_GLOBAL_THIS_8d1badc68b5a74f4:function(){const e=typeof globalThis>"u"?null:globalThis;return de(e)?0:ne(e)},__wbg_static_accessor_SELF_146583524fe1469b:function(){const e=typeof self>"u"?null:self;return de(e)?0:ne(e)},__wbg_static_accessor_WINDOW_f2829a2234d7819e:function(){const e=typeof window>"u"?null:window;return de(e)?0:ne(e)},__wbg_subarray_3ed232c8a6baee09:function(e,r,a){return e.subarray(r>>>0,a>>>0)},__wbg_versions_276b2795b1c6a219:function(e){return e.versions},__wbindgen_cast_0000000000000001:function(e,r){return Le(e,r)},__wbindgen_cast_0000000000000002:function(e,r){return pe(e,r)},__wbindgen_init_externref_table:function(){const e=A.__wbindgen_externrefs,r=e.grow(4);e.set(0,void 0),e.set(r+0,void 0),e.set(r+1,null),e.set(r+2,!0),e.set(r+3,!1)}}}}typeof FinalizationRegistry>"u"||new FinalizationRegistry(n=>A.__wbg_denoiser_free(n,1));typeof FinalizationRegistry>"u"||new FinalizationRegistry(n=>A.__wbg_hushdenoiser_free(n,1));function ne(n){const e=A.__externref_table_alloc();return A.__wbindgen_externrefs.set(e,n),e}function Pe(n,e){return n=n>>>0,Ie().subarray(n/4,n/4+e)}function Le(n,e){return n=n>>>0,Me().subarray(n/1,n/1+e)}let te=null;function Ie(){return(te===null||te.byteLength===0)&&(te=new Float32Array(A.memory.buffer)),te}function pe(n,e){return Dn(n>>>0,e)}let re=null;function Me(){return(re===null||re.byteLength===0)&&(re=new Uint8Array(A.memory.buffer)),re}function ue(n,e){try{return n.apply(this,e)}catch(r){const a=ne(r);A.__wbindgen_exn_store(a)}}function de(n){return n==null}function Rn(n,e){const r=e(n.length*1,1)>>>0;return Me().set(n,r/1),se=n.length,r}function Ve(n,e){const r=e(n.length*4,4)>>>0;return Ie().set(n,r/4),se=n.length,r}function Cn(n){const e=A.__wbindgen_externrefs.get(n);return A.__externref_table_dealloc(n),e}let fe=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0});fe.decode();const En=2146435072;let ve=0;function Dn(n,e){return ve+=e,ve>=En&&(fe=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0}),fe.decode(),ve=e),fe.decode(Me().subarray(n,n+e))}let se=0,A;function Wn(n,e){return A=n.exports,te=null,re=null,A.__wbindgen_start(),A}async function Un(n,e){if(typeof Response=="function"&&n instanceof Response){if(typeof WebAssembly.instantiateStreaming=="function")try{return await WebAssembly.instantiateStreaming(n,e)}catch(c){if(n.ok&&r(n.type)&&n.headers.get("Content-Type")!=="application/wasm")console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n",c);else throw c}const a=await n.arrayBuffer();return await WebAssembly.instantiate(a,e)}else{const a=await WebAssembly.instantiate(n,e);return a instanceof WebAssembly.Instance?{instance:a,module:n}:a}function r(a){switch(a){case"basic":case"cors":case"default":return!0}return!1}}async function Ln(n){if(A!==void 0)return A;n!==void 0&&(Object.getPrototypeOf(n)===Object.prototype?{module_or_path:n}=n:console.warn("using deprecated parameters for the initialization function; pass a single object instead")),n===void 0&&(n=new URL(""+new URL("nnnoiseless_bg-C4S40Mrx.wasm",import.meta.url).href,import.meta.url));const e=Sn();(typeof n=="string"||typeof Request=="function"&&n instanceof Request||typeof URL=="function"&&n instanceof URL)&&(n=fetch(n));const{instance:r,module:a}=await Un(await n,e);return Wn(r)}function $e(n){return n instanceof Error?n.message:String(n)}class qe extends Error{constructor(e){super(`Could not download ${e}`),this.file=e}file}const Ke=["tono9","sala75","mix90","medium-speech-v9","tiny","base","small","rts","dry"],xe=new Map;function Fe(n){const e=n==="hush"?"hush.bin":n+".onnx",r=xe.get(e);if(r)return r;const a=fetch(new URL("models/"+e,document.baseURI)).then(async c=>{if(!c.ok)throw new qe(e);return new Uint8Array(await c.arrayBuffer())}).catch(c=>{throw xe.delete(e),c});return xe.set(e,a),a}function Xe(){return new Worker(new URL(""+new URL("enhancer.worker-Byjrzq2E.js",import.meta.url).href,import.meta.url),{type:"module"})}async function On(n,e,r,a){const c=await Fe(n);r.throwIfAborted();const o=Xe();let p;try{return await new Promise((f,i)=>{p=()=>i(r.reason),r.addEventListener("abort",p,{once:!0}),o.onerror=l=>i(new Error(l.message||"Cannot start ONNX Runtime")),o.onmessage=({data:l})=>{l.error?i(new Error(l.error)):l.output?f(l):a(l.progress)},o.postMessage({bytes:c,samples:e})})}finally{p&&r.removeEventListener("abort",p),o.terminate()}}function Oe(n){return Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0")}function Bn(n,e){const r=new WeakMap,a=U(0),c=U(1),o=U();let p,f,i=0,l=0,h=0;function b(){return f?f.context.currentTime-i:a.value}function w(g=0){h++,cancelAnimationFrame(l),f&&(f.onended=null,f.stop(),f.disconnect(),f=void 0),o.value=void 0,a.value=Math.max(0,Math.min(g,c.value))}function x(g,T=0){c.value=g,w(T)}async function M(g){const T=g===o.value;w(b());const L=g==="before"?n.value?.samples:e.value;if(T||!n.value||!L?.length)return;const{sampleRate:k}=n.value,F=h,S=p??=new AudioContext;if(await S.resume(),F!==h)return;let v=r.get(L);v||(v=S.createBuffer(1,L.length,k),v.getChannelData(0).set(L),r.set(L,v));const C=S.createBufferSource();C.buffer=v,C.connect(S.destination),C.onended=()=>{C===f&&w()},a.value>=v.duration&&(a.value=0),i=S.currentTime-a.value,C.start(0,a.value),f=C,o.value=g;function z(){a.value=Math.min(c.value,b()),l=requestAnimationFrame(z)}z()}function E(g){const T=o.value;w(g),T&&M(T)}return ae(()=>{w(),p&&p.state!=="closed"&&p.close()}),{position:a,duration:c,activeTrack:o,stopPlayback:w,resetTimeline:x,play:M,seek:E}}const Hn=["fan","typing","rain","traffic","clean"],ee=48e3,ce=2*Math.PI;function zn(n,e){const r=new Float32Array(e);let a=731;const c=()=>(a=Math.imul(a,1664525)+1013904223>>>0,a/4294967296);let o=0,p=0;for(let f=0;f<e;f++){const i=f/ee,l=2*c()-1;switch(o+=.025*(l-o),p+=.35*(l-p),n){case"fan":r[f]=o+.32*p+.12*Math.sin(ce*120*i)+.035*Math.sin(ce*240*i);break;case"traffic":{const h=i%3.8-1.9,b=1/(1+3*h*h),w=Math.sin(ce*(94*i-5*h*h));r[f]=(.35+b)*o+b*(.084*w+.22*p);break}case"rain":r[f]=.27*p+.13*l;break;case"typing":r[f]=.04*o;break}}if(n==="typing"||n==="rain"){const f=n==="rain",i=f?.008:.17;let l=Math.floor(ee*i);for(;l<e;){const h=f?1100+c()*3600:350+c()*900,b=.35+.65*c(),w=f?.002:.006;for(let x=0;x<w*6*ee&&l+x<e;x++){const M=x/ee,E=Math.sin(ce*h*M)+(f?.2:.8)*(2*c()-1);r[l+x]+=b*Math.exp(-M/w)*E}l+=Math.round(ee*i*(.35+1.6*c()))}}return r}function Nn(n,e,r){if(e==="clean")return n;const a=zn(e,n.length),c=f=>f.reduce((i,l)=>i+l*l,0),o=Math.sqrt(c(n)/c(a))*10**(-r/20);let p=0;for(let f=0;f<a.length;f++)a[f]=n[f]+a[f]*o,p=Math.max(p,Math.abs(a[f]));if(p>.95)for(let f=0;f<a.length;f++)a[f]*=.95/p;return a}const jn=[{id:"en-us",language:"English (US)",voice:"Heart",model:"Kokoro 82M",text:"The coffee shop on the corner just opened. Want to grab a table by the window before it gets busy?"},{id:"es",language:"Español",voice:"Alex",model:"Kokoro 82M",text:"Acabo de llegar a la estación. Te espero junto a la entrada principal, donde venden flores."},{id:"pt-br",language:"Português (Brasil)",voice:"Dora",model:"Kokoro 82M",text:"Hoje eu acordei bem cedo e fui caminhar na praia. O sol estava nascendo atrás das montanhas."},{id:"fr",language:"Français",voice:"Siwis",model:"Kokoro 82M",text:"Il reste encore un peu de temps avant le concert. On peut faire un tour dans le quartier si tu veux."},{id:"it",language:"Italiano",voice:"Nicola",model:"Kokoro 82M",text:"Ho preparato la cena per tutti. Se passi dal mercato, puoi prendere del pane fresco e qualche pomodoro?"},{id:"ja",language:"日本語",voice:"Alpha",model:"Kokoro 82M",text:"明日は天気がよさそうですね。少し早く起きて、海まで散歩に行きませんか。"},{id:"zh",language:"普通话",voice:"Xiaobei",model:"Kokoro 82M",text:"我在公园里发现了一条小路，沿着小路一直走，就能看到一座漂亮的小桥。"},{id:"hi",language:"हिन्दी",voice:"Omega",model:"Kokoro 82M",text:"आज मेरे भाई का जन्मदिन है। हम सब मिलकर उसके लिए गाना गाने वाले हैं।"},{id:"en-gb",language:"English (UK)",voice:"George",model:"Kokoro 82M",text:"The train leaves in about twenty minutes. We've got just enough time to pick up the tickets and find our platform."}],Pn=[{id:"es-mx",language:"Español (México)",voice:"Regina",text:"¿Me escuchas bien? Estoy saliendo de la oficina. Si quieres, nos vemos en la cafetería de siempre."},{id:"es-es",language:"Español (España)",voice:"Iker",text:"¿Te acuerdas de aquel viaje a la montaña? Salimos muy temprano y vimos amanecer desde el tren."},{id:"de",language:"Deutsch",voice:"Anton",text:"Der Bus kommt in fünf Minuten. Wenn wir uns beeilen, schaffen wir es noch rechtzeitig zum Bahnhof."},{id:"demo",language:"English",voice:"Phonon",text:"Can you hear the fan in the background? Switch between the two tracks, and listen to the quiet spaces between my words."}],H=[...jn,...Pn.map(n=>({...n,model:"Gradium Phonon 40M"}))],Ae=48e3;function In(){const n=new URLSearchParams(location.search).get("voice"),e=H.find(r=>r.id===n);if(e)return e;for(const r of navigator.languages){const a=r.toLowerCase(),c=H.find(o=>o.id===a)??H.find(o=>o.id.split("-")[0]===a.split("-")[0]);if(c)return c}return H[0]}async function Be(n){const e=await new OfflineAudioContext(1,1,Ae).decodeAudioData(n),r=new Float32Array(e.length);for(let a=0;a<e.numberOfChannels;a++){const c=e.getChannelData(a);for(let o=0;o<c.length;o++)r[o]+=c[o]/e.numberOfChannels}return r}function Vn(n){const e=U(In().id),r=R(()=>H.find(k=>k.id===e.value)??H[0]),a=U("fan"),c=U(6),o=G(),p=G(null),f=G(null),i=U("loading"),l=G({type:"starting"}),h=Bn(p,f),b=new Map;let w=0,x,M="";function E(k){const F=b.get(k);if(F)return F;const S=fetch(new URL(`audio/${k}.wav`,document.baseURI)).then(async v=>{if(!v.ok)throw new Error("Sample unavailable");return Be(await v.arrayBuffer())}).catch(v=>{throw b.delete(k),v});return b.set(k,S),S}async function g(){x?.abort();const k=++w,F=o.value,S=r.value.id,v=!F&&M===S?h.position.value:0;h.stopPlayback(v),i.value="decoding",l.value={type:"idle"},p.value=f.value=null;try{const C=F?await Be(await F.arrayBuffer()):await E(S);if(k!==w)return;const z=F?C:Nn(C,a.value,c.value);p.value={samples:z,sampleRate:Ae},M=F?"":S,i.value="ready",h.resetTimeline(z.length/Ae,v),T()}catch(C){if(k!==w)return;i.value="unavailable",l.value={type:F?"decodeFailed":"sampleUnavailable"},console.warn($e(C))}}async function T(){if(!p.value)return;x?.abort(),x=new AbortController;const{signal:k}=x;h.stopPlayback(h.position.value);const{samples:F,sampleRate:S}=p.value,{backend:v,attenuationDb:C,vadThreshold:z,lookahead:_e}=n;f.value=null,v!=="rnnoise"&&(l.value={type:"loadingModel",engine:v});try{let O;if(v==="rnnoise"||v==="hush"){const P=v==="hush"?await Fe(v):null;if(k.aborted)return;const V=performance.now();f.value=P?Fn(F,S,C,P):Mn(F,S,C,z,_e),O=performance.now()-V}else{const P=N=>{k.aborted||(l.value={type:"processing",percent:N})},V=v==="voice-isolator"?await dn(F,k,P):await On(v,F,k,P);if(k.aborted)return;f.value=V.output,O=V.elapsed}const J=F.length/S*1e3/Math.max(.1,O);l.value={type:"processed",elapsed:O,speed:J}}catch(O){k.aborted||(l.value={type:"processingFailed",error:O})}}function L(){o.value?o.value=void 0:e.value=H[(H.indexOf(r.value)+1)%H.length].id}return Q([e,a,c,o],()=>{g()}),Q(n,()=>{T()}),ae(()=>{w++,x?.abort()}),{voiceId:e,voice:r,scene:a,level:c,localFile:o,clip:p,denoised:f,clipStatus:i,processStatus:l,loadClip:g,nextVoice:L,...h}}function $n(n,e,r){const a=new DataView(new ArrayBuffer(44+e.length*2));function c(p,f){for(let i=0;i<f.length;i++)a.setUint8(p+i,f.charCodeAt(i))}c(0,"RIFF"),a.setUint32(4,a.byteLength-8,!0),c(8,"WAVEfmt "),a.setUint32(16,16,!0),a.setUint16(20,1,!0),a.setUint16(22,1,!0),a.setUint32(24,n.sampleRate,!0),a.setUint32(28,n.sampleRate*2,!0),a.setUint16(32,2,!0),a.setUint16(34,16,!0),c(36,"data"),a.setUint32(40,a.byteLength-44,!0),e.forEach((p,f)=>{a.setInt16(44+f*2,Math.min(32767,Math.max(-32768,Math.round(p*32768))),!0)});const o=document.createElement("a");o.href=URL.createObjectURL(new Blob([a],{type:"audio/wav"})),o.download=r.replace(/\.[^.]*$/,"")+"-denoised.wav",o.click(),setTimeout(()=>URL.revokeObjectURL(o.href),1e3)}const He={"Isolator busy":"isolatorBusy","Isolator duration":"isolatorDuration","Cannot start ONNX Runtime":"onnxStartup","Inference fell behind. Try FastEnhancer tiny or RNNoise.":"inferenceBehind","Unexpected FastEnhancer input":"unexpectedEnhancerInput","Invalid model output":"invalidModelOutput"};function ke(n){if(n instanceof qe)return _("studio.diagnostics.downloadModel",{file:n.file});const e=$e(n);return Object.hasOwn(He,e)?_(`studio.diagnostics.${He[e]}`):e}const qn=`(() => {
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
`,Kn=`let wasm_bindgen = (function(exports) {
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
`,Xn=""+new URL("nnnoiseless_bg-C4S40Mrx.wasm",import.meta.url).href,Gn=48e3,Qn=16e3,Jn=`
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
`;async function Yn(n){const e=new Blob([Jn,Kn,`
`,qn],{type:"application/javascript"}),r=URL.createObjectURL(e);try{await n.audioWorklet.addModule(r)}finally{URL.revokeObjectURL(r)}}function Zn(n){const e=U("idle"),r=U(0),a=U(!1),c=G();let o;function p(){const i=o;if(o=void 0,i){const{ctx:l,stream:h,node:b,source:w,worker:x}=i;x?.terminate(),b&&(b.port.onmessage=null,b.port.close(),b.disconnect()),w?.disconnect(),h?.getTracks().forEach(M=>M.stop()),l&&l.state!=="closed"&&l.close()}e.value="idle",r.value=0}async function f(){const{backend:i}=n;if(o||i==="voice-isolator")return;const l={};o=l,c.value=void 0,e.value="starting";function h(b){o===l&&(p(),c.value={type:"unavailable",error:b})}try{const b=i==="rnnoise"?void 0:await Fe(i);if(o!==l)return;const w=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1}});if(o!==l){w.getTracks().forEach(g=>g.stop());return}l.stream=w;const x=l.ctx=new AudioContext({sampleRate:i==="hush"?Qn:Gn});if(await x.resume(),o!==l||(await Yn(x),o!==l))return;const M=l.node=new AudioWorkletNode(x,"nnnoiseless-denoiser",{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]});if(M.port.onmessage=({data:g})=>{o===l&&(g.type==="vad"?r.value=Math.max(0,Math.min(1,g.value)):g.type==="ready"?e.value="running":g.type==="error"&&h(g.message))},i==="rnnoise"||i==="hush"){const g=await(await fetch(Xn)).arrayBuffer();if(o!==l)return;const T=await WebAssembly.compile(g);if(o!==l)return;M.port.postMessage({type:"init",module:T,backend:i,modelBytes:b,attenuationDb:n.attenuationDb,vadThreshold:n.vadThreshold})}else{const g=l.worker=Xe();g.onerror=k=>h(k.message||"Cannot start ONNX Runtime"),g.onmessage=({data:k})=>h(k.error);const{port1:T,port2:L}=new MessageChannel;M.port.postMessage({type:"enhancer",port:T},[T]),g.postMessage({bytes:b,port:L},[L])}(l.source=x.createMediaStreamSource(w)).connect(M),M.connect(x.destination),M.port.postMessage({type:"bypass",value:a.value})}catch(b){h(b)}}return Q(()=>n.backend,()=>{o&&(p(),c.value={type:"backendChanged"})}),Q([()=>n.attenuationDb,()=>n.vadThreshold],([i,l])=>{const h=o?.node?.port;h?.postMessage({type:"attenuation",value:i}),h?.postMessage({type:"vadThreshold",value:l})}),Q(a,i=>{o?.node?.port.postMessage({type:"bypass",value:i})}),ae(p),{micStatus:e,micError:c,meter:r,bypass:a,startMic:f,stopMic:p}}function et(n){return n==="rnnoise"||n==="hush"||je&&n==="voice-isolator"||Ke.some(e=>e===n)}function nt(){const n=new URLSearchParams(location.search).get("engine"),e=cn({backend:et(n)?n:"rnnoise",attenuationDb:0,vadThreshold:0,lookahead:0});function r(){e.attenuationDb=e.vadThreshold=e.lookahead=0}return{settings:e,resetSettings:r}}const tt={class:"topbar"},rt=["href"],st=["href"],at={class:"intro"},ot={class:"actions"},it=["disabled"],lt={id:"next-label"},ut={class:"filebutton primary"},dt=["aria-label","disabled"],ct=["aria-label","hidden"],ft={for:"voice"},pt=["disabled"],_t=["value"],mt={id:"scenes"},ht=["data-scene","aria-pressed","disabled","onClick"],gt={for:"level"},bt=["disabled"],yt=["value"],wt={class:"studio"},vt=["aria-label"],xt={class:"clip"},kt={id:"clip-info",role:"status"},At={id:"format"},Mt=["lang","hidden"],Ft=["id","aria-label","data-active","disabled","onClick"],Tt={class:"track"},St={class:"transport"},Rt=["aria-label"],Ct={id:"position"},Et=["max","value","disabled","aria-label","aria-valuetext"],Dt={id:"duration"},Wt={class:"results"},Ut={id:"process-time",role:"status"},Lt=["disabled"],Ot={class:"settings","aria-labelledby":"settings-title"},Bt={class:"row"},Ht={id:"settings-title"},zt=["hidden"],Nt={for:"ctl-backend"},jt=["disabled"],Pt={key:0,value:"voice-isolator"},It={id:"enhancers",label:"FastEnhancer · ONNX · 48 kHz"},Vt=["value"],$t=["hidden"],qt={id:"model-name"},Kt={id:"model-description"},Xt={key:0,id:"model-specs"},Gt=["href"],Qt={class:"result-values"},Jt=["hidden"],Yt={class:"row"},Zt=["for"],er=["id","for"],nr=["id","onUpdate:modelValue","max","step","disabled"],tr={class:"mic-title"},rr={id:"mic-title"},sr=["hidden"],ar={class:"row"},or={id:"meter-label"},ir={id:"vad-value"},lr=["aria-valuenow"],ur=["hidden"],dr=["disabled"],cr=["disabled"],fr=["hidden"],pr={href:"./licenses/models.txt"},_r={id:"badge-version"},mr={id:"badge-isa"},hr=["hidden"],gr=["href"],br=ze({__name:"Studio",setup(n){const{settings:e,resetSettings:r}=nt(),{voiceId:a,voice:c,scene:o,level:p,localFile:f,clip:i,denoised:l,clipStatus:h,processStatus:b,loadClip:w,nextVoice:x,position:M,duration:E,activeTrack:g,stopPlayback:T,play:L,seek:k}=Vn(e),{micStatus:F,micError:S,meter:v,bypass:C,startMic:z,stopMic:_e}=Zn(e),O=U("loading"),J=G(),P=U(""),V=U(""),N=R(()=>O.value==="ready"),me=R(()=>hn.wasm.find(y=>gn(y)===e.backend)),Te=R(()=>We("./comparison.html?engine="+e.backend+"#frontier")),q=R(()=>e.backend==="rnnoise"),$=R(()=>e.backend==="hush"),j=R(()=>e.backend==="voice-isolator"),Ge=R(()=>j.value?"Voice Isolator · FP16":$.value?"Hush · 16 kHz":"FastEnhancer · "+e.backend),Qe=R(()=>j.value?_("studio.settings.isolatorDescription"):$.value?_("studio.settings.hushDescription"):_(`studio.settings.models.${e.backend}`)),Je=R(()=>_(q.value?"studio.mic.speechEstimate":$.value?"studio.mic.signalQuality":"studio.mic.outputPeak")),oe=R(()=>!f.value),Se=R(()=>f.value?.name??_("studio.clip.sampleName",{language:c.value.language,scene:_(`studio.library.scenes.${o.value}`)})),Ye=R(()=>h.value==="ready"?Se.value:_(`studio.clip.status.${h.value}`)),Ze=R(()=>c.value.model.includes("Phonon")?"https://huggingface.co/melser/phonon-40m-multilingual-onnx":"https://huggingface.co/hexgrad/Kokoro-82M"),Re=R(()=>Oe(M.value)),Ce=R(()=>Oe(i.value?E.value:0)),Ee=R(()=>he(M.value,E.value)),en=R(()=>{const y=S.value;return y?.type==="backendChanged"?_("studio.mic.backendChanged"):y?_("studio.mic.unavailable",{error:ke(y.error)}):""}),nn=R(()=>{const y=b.value;switch(y.type){case"idle":return"";case"loadingModel":return y.engine==="voice-isolator"?_("studio.processing.loadingIsolator"):y.engine==="hush"?_("studio.processing.loadingHush"):_("studio.processing.loadingEnhancer",{engine:y.engine});case"processing":return _("studio.processing.progress",{progress:X(y.percent/100,{style:"percent"})});case"processed":return _("studio.processing.complete",{elapsed:X(y.elapsed,{maximumFractionDigits:0}),speed:X(y.speed,{minimumFractionDigits:1,maximumFractionDigits:y.speed<1?2:1})});case"processingFailed":return _("studio.processing.failed",{error:ke(y.error)});default:return _(`studio.processing.${y.type}`)}}),tn=[{id:"before",label:"A"},{id:"after",label:"B"}],rn=[{value:15,label:"light"},{value:6,label:"medium"},{value:0,label:"heavy"}],sn=[{id:"attenuation",field:"attenuationDb",max:30,step:1},{id:"vad",field:"vadThreshold",max:.95,step:.05},{id:"lookahead",field:"lookahead",max:6,step:1}];function he(y,u){return(u>0?y/u*100:0)+"%"}function De(y){return X(y,{minimumFractionDigits:2,maximumFractionDigits:2})}function an(y){const u=e[y];return y==="lookahead"?_("studio.settings.lookahead.value",u):u?y==="attenuationDb"?_("studio.settings.attenuation.value",{value:X(u)}):De(u):_("studio.settings.off")}function on(y){const u=y.currentTarget,d=u.files?.[0];d&&(f.value=d),u.value=""}function ln(){i.value&&l.value&&$n(i.value,l.value,Se.value)}function un(){F.value==="running"?_e():(T(),z())}fn(()=>{document.title=_("studio.title")});let ge=!0;return ae(()=>{ge=!1}),Ne(async()=>{try{if(await Ln(),!ge)return;P.value=Tn(),V.value=An(),O.value="ready",w()}catch(y){if(!ge)return;O.value="failed",J.value=y}}),(y,u)=>(D(),W(I,null,[t("header",tt,[t("a",{class:"brand",href:s(We)("./index.html")},[...u[9]||(u[9]=[t("svg",{viewBox:"0 0 32 32","aria-hidden":"true"},[t("path",{d:"M4 16h5l3-7 4 14 4-15 3 8h5"})],-1),B(" nnnoiseless ",-1),t("small",null,"/ LAB",-1)])],8,rt),t("a",{class:"compare",href:Te.value},[t("span",null,m(s(_)("studio.compare")),1),u[10]||(u[10]=B()),u[11]||(u[11]=t("span",{"aria-hidden":"true"},"↗",-1))],8,st),Ue(pn)]),t("main",null,[t("div",at,[t("div",null,[t("h1",null,[t("span",null,m(s(_)("studio.heading")),1),u[12]||(u[12]=t("span",null,".",-1))]),t("p",null,m(s(_)("studio.intro")),1)]),t("div",ot,[t("button",{id:"btn-demo",type:"button",disabled:!N.value,onClick:u[0]||(u[0]=(...d)=>s(x)&&s(x)(...d))},[t("span",lt,m(s(_)(oe.value?"studio.nextVoice":"studio.useSamples")),1),u[13]||(u[13]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M4 12h15m-6-6 6 6-6 6"})],-1))],8,it),t("label",ut,[t("input",{id:"file-input",type:"file",accept:"audio/*","aria-label":s(_)("studio.chooseFile"),disabled:!N.value,onChange:on},null,40,dt),u[14]||(u[14]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M12 16V3m-6 6 6-6 6 6M3 15v6h18v-6"})],-1)),t("span",null,m(s(_)("studio.openAudio")),1)])])]),t("section",{id:"library",class:"library","aria-label":s(_)("studio.library.label"),hidden:!oe.value},[t("div",null,[t("label",ft,m(s(_)("studio.library.voice")),1),Z(t("select",{id:"voice","onUpdate:modelValue":u[1]||(u[1]=d=>ye(a)?a.value=d:null),disabled:!N.value},[(D(!0),W(I,null,K(s(H),d=>(D(),W("option",{key:d.id,value:d.id},m(d.language)+" · "+m(d.voice),9,_t))),128))],8,pt),[[be,s(a)]])]),t("fieldset",null,[t("legend",null,m(s(_)("studio.library.background")),1),t("div",mt,[(D(!0),W(I,null,K(s(Hn),d=>(D(),W("button",{key:d,type:"button","data-scene":d,"aria-pressed":d===s(o),disabled:!N.value,onClick:Y=>o.value=d},m(s(_)(`studio.library.scenes.${d}`)),9,ht))),128))])]),t("div",null,[t("label",gt,m(s(_)("studio.library.level")),1),Z(t("select",{id:"level","onUpdate:modelValue":u[2]||(u[2]=d=>ye(p)?p.value=d:null),disabled:!N.value||s(o)==="clean"},[(D(),W(I,null,K(rn,d=>t("option",{key:d.value,value:d.value},m(s(_)(`studio.library.levels.${d.label}`)),9,yt)),64))],8,bt),[[be,s(p)]])])],8,ct),t("div",wt,[t("section",{class:"deck","aria-label":s(_)("studio.clip.label")},[t("div",xt,[u[15]||(u[15]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M2 10v4m4-8v12m4-16v20m4-16v12m4-10v8m4-6v4"})],-1)),t("strong",kt,m(Ye.value),1),t("span",At,m(s(i)?s(_)("studio.clip.format"):""),1)]),t("blockquote",{id:"transcript",lang:s(c).id==="demo"?"en":s(c).id,hidden:!oe.value||!s(i)},m(s(c).text),9,Mt),t("div",{id:"waveforms",style:ie({"--progress":Ee.value})},[(D(),W(I,null,K(tn,d=>t("figure",{key:d.id},[t("figcaption",null,[t("button",{id:`play-${d.id}`,type:"button","aria-label":s(_)(`studio.clip.${d.id}.${s(g)===d.id?"pause":"play"}`),"data-active":s(g)===d.id,disabled:d.id==="before"?!s(i):!s(l),onClick:Y=>s(L)(d.id)},null,8,Ft),t("h2",null,m(s(_)(`studio.clip.${d.id}.title`)),1),t("span",Tt,m(d.label),1)]),Ue(kn,{id:`wave-${d.id}`,track:d.id,samples:d.id==="before"?s(i)?.samples??null:s(l),"aria-label":s(_)(`studio.clip.${d.id}.waveform`),onSeek:u[3]||(u[3]=Y=>s(i)&&s(k)(Y*s(E)))},null,8,["id","track","samples","aria-label"])])),64)),t("div",St,[t("button",{id:"rewind",type:"button","aria-label":s(_)("studio.clip.rewind"),onClick:u[4]||(u[4]=d=>s(k)(0))},[...u[16]||(u[16]=[t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M5 5v14m14-14L9 12l10 7Z"})],-1)])],8,Rt),t("span",Ct,m(Re.value),1),t("input",{id:"seek",type:"range",min:"0",max:s(E),step:"0.01",value:s(M),disabled:!s(i),"aria-label":s(_)("studio.clip.position"),"aria-valuetext":s(_)("studio.clip.positionReadout",{position:Re.value,duration:Ce.value}),style:ie({"--level":Ee.value}),onInput:u[5]||(u[5]=d=>s(k)(d.currentTarget.valueAsNumber))},null,44,Et),t("span",Dt,m(Ce.value),1)])],4),t("div",Wt,[t("span",Ut,m(nn.value),1),t("button",{id:"download",type:"button",disabled:!s(l),onClick:ln},[u[17]||(u[17]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"})],-1)),t("span",null,m(s(_)("studio.clip.save")),1)],8,Lt)])],8,vt),t("section",Ot,[t("div",Bt,[t("h2",Ht,m(s(_)("studio.settings.title")),1),t("button",{id:"reset",type:"button",hidden:!q.value&&!$.value,onClick:u[6]||(u[6]=(...d)=>s(r)&&s(r)(...d))},m(s(_)("studio.settings.reset")),9,zt)]),t("label",Nt,m(s(_)("studio.settings.engine")),1),Z(t("select",{id:"ctl-backend","onUpdate:modelValue":u[7]||(u[7]=d=>s(e).backend=d),disabled:s(F)==="starting"},[u[18]||(u[18]=t("option",{value:"rnnoise"},"RNNoise — 48 kHz",-1)),u[19]||(u[19]=t("option",{value:"hush"},"Hush — 16 kHz",-1)),s(je)?(D(),W("option",Pt,"Voice Isolator · CPU — 48 kHz")):le("",!0),t("optgroup",It,[(D(!0),W(I,null,K(s(Ke),d=>(D(),W("option",{key:d,value:d},"FastEnhancer · "+m(d)+m(d==="tono9"?" ★":""),9,Vt))),128))])],8,jt),[[be,s(e).backend]]),t("div",{id:"model-card",hidden:q.value},[q.value?le("",!0):(D(),W(I,{key:0},[t("strong",qt,m(Ge.value),1),t("p",Kt,m(Qe.value),1),$.value?le("",!0):(D(),W("dl",Xt,[t("div",null,[t("dt",null,m(s(_)("studio.settings.runtime")),1),t("dd",null,m(j.value?"ONNX Runtime · CPU":"ONNX Runtime Web"),1)]),t("div",null,[t("dt",null,m(s(_)("studio.settings.sampleRate")),1),u[20]||(u[20]=t("dd",null,"48 kHz",-1))]),t("div",null,[t("dt",null,m(s(_)("studio.settings.processing")),1),t("dd",null,m(s(_)("studio.settings.onDevice")),1)])])),me.value?(D(),W("a",{key:1,class:"engine-result",href:Te.value},[t("span",null,[B(m(s(_)("studio.settings.measured"))+" ",1),u[21]||(u[21]=t("span",{"aria-hidden":"true"},"↗",-1))]),t("span",Qt,[t("b",null,m(s(X)(me.value.quality,{minimumFractionDigits:2}))+" dB",1),u[22]||(u[22]=B(" SI-SDR ",-1)),t("b",null,m(s(_n)(me.value)),1),B(" "+m(s(_)("studio.settings.realtime")),1)])],8,Gt)):le("",!0)],64))],8,$t),(D(),W(I,null,K(sn,d=>t("div",{key:d.id,class:"field",hidden:!q.value&&!($.value&&d.id==="attenuation")},[t("div",Yt,[t("label",{for:`ctl-${d.id}`},m(s(_)(`studio.settings.${d.id}.label`)),9,Zt),t("output",{id:`out-${d.id}`,for:`ctl-${d.id}`},m(an(d.field)),9,er)]),Z(t("input",{id:`ctl-${d.id}`,"onUpdate:modelValue":Y=>s(e)[d.field]=Y,type:"range",min:"0",max:d.max,step:d.step,disabled:!q.value&&!($.value&&d.id==="attenuation"),style:ie({"--level":he(s(e)[d.field],d.max)})},null,12,nr),[[bn,s(e)[d.field],void 0,{number:!0}]]),t("p",null,m(s(_)(`studio.settings.${d.id}.description`)),1)],8,Jt)),64))])]),t("section",{class:we(["mic",{"files-only":j.value}]),"aria-labelledby":"mic-title"},[t("div",tr,[u[23]||(u[23]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("rect",{x:"9",y:"2",width:"6",height:"13",rx:"3"}),t("path",{d:"M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8"})],-1)),t("div",null,[t("h2",rr,m(s(_)("studio.mic.title")),1),t("p",null,m(s(_)(j.value?"studio.mic.filesOnly":"studio.mic.headphones")),1)])]),t("div",{class:"meter-block",hidden:j.value},[t("div",ar,[t("span",or,m(Je.value),1),t("output",ir,m(De(s(v))),1)]),t("div",{class:"meter",role:"meter","aria-labelledby":"meter-label","aria-valuemin":"0","aria-valuemax":"1","aria-valuenow":Number(s(v).toFixed(2))},[t("div",{id:"vad-meter",style:ie({width:he(s(v),1)})},null,4)],8,lr)],8,sr),t("label",{class:"checkbox",hidden:j.value},[Z(t("input",{id:"ctl-bypass",disabled:j.value,"onUpdate:modelValue":u[8]||(u[8]=d=>ye(C)?C.value=d:null),type:"checkbox"},null,8,dr),[[mn,s(C)]]),t("span",null,m(s(_)("studio.mic.bypass")),1)],8,ur),t("button",{id:"btn-mic",type:"button",disabled:!N.value||j.value||s(F)==="starting",class:we({danger:s(F)==="running"}),onClick:un},m(s(_)(`studio.mic.status.${s(F)}`)),11,cr),t("p",{id:"mic-error",role:"alert",hidden:!s(S)},m(en.value),9,fr)],2),t("footer",null,[t("span",null,[t("a",pr,m(s(_)("studio.footer.modelCredits")),1),u[24]||(u[24]=B(" · WebAssembly ",-1)),t("strong",{id:"badge-status",class:we({ok:N.value,bad:O.value==="failed"})},m(s(_)(`studio.footer.${O.value}`,{error:J.value?s(ke)(J.value):""})),3),u[25]||(u[25]=B(" · ",-1)),t("span",_r,m(P.value),1),u[26]||(u[26]=B(" · ",-1)),t("span",mr,m(V.value),1)]),t("span",{id:"credits",hidden:!oe.value},[t("span",null,m(s(_)("studio.footer.generatedSpeech")),1),u[27]||(u[27]=B(" · ",-1)),t("a",{id:"voice-model",href:Ze.value},m(s(c).model)+" ↗",9,gr),u[28]||(u[28]=B(" · ",-1)),t("span",null,m(s(_)("studio.footer.simulatedBackground")),1)],8,hr)])])],64))}});await yn();wn(br).use(vn).mount("#app");
