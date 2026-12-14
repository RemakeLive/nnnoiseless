import"./modulepreload-polyfill-B5Qt9EMX.js";function _e(){let e,n;try{const t=m.activeIsa();return e=t[0],n=t[1],B(t[0],t[1])}finally{m.__wbindgen_free(e,n,1)}}function ge(e,n,t,a,o){const s=ie(e,m.__wbindgen_malloc),l=F,i=m.denoiseBuffer(s,l,n,t,a,o);var c=oe(i[0],i[1]).slice();return m.__wbindgen_free(i[0],i[1]*4,4),c}function be(e,n,t,a){const o=ie(e,m.__wbindgen_malloc),s=F,l=ve(a,m.__wbindgen_malloc),i=F,c=m.denoiseHushBuffer(o,s,n,t,l,i);if(c[3])throw xe(c[2]);var f=oe(c[0],c[1]).slice();return m.__wbindgen_free(c[0],c[1]*4,4),f}function we(){let e,n;try{const t=m.version();return e=t[0],n=t[1],B(t[0],t[1])}finally{m.__wbindgen_free(e,n,1)}}function ye(){return{__proto__:null,"./nnnoiseless_bg.js":{__proto__:null,__wbg___wbindgen_is_function_1ff95bcc5517c252:function(n){return typeof n=="function"},__wbg___wbindgen_is_object_a27215656b807791:function(n){const t=n;return typeof t=="object"&&t!==null},__wbg___wbindgen_is_string_ea5e6cc2e4141dfe:function(n){return typeof n=="string"},__wbg___wbindgen_is_undefined_c05833b95a3cf397:function(n){return n===void 0},__wbg___wbindgen_throw_344f42d3211c4765:function(n,t){throw new Error(B(n,t))},__wbg_call_a6e5c5dce5018821:function(){return R(function(n,t,a){return n.call(t,a)},arguments)},__wbg_crypto_38df2bab126b63dc:function(n){return n.crypto},__wbg_getRandomValues_c44a50d8cfdaebeb:function(){return R(function(n,t){n.getRandomValues(t)},arguments)},__wbg_length_1f0964f4a5e2c6d8:function(n){return n.length},__wbg_msCrypto_bd5a034af96bcba6:function(n){return n.msCrypto},__wbg_new_with_length_e6785c33c8e4cce8:function(n){return new Uint8Array(n>>>0)},__wbg_node_84ea875411254db1:function(n){return n.node},__wbg_process_44c7a14e11e9f69e:function(n){return n.process},__wbg_prototypesetcall_4770620bbe4688a0:function(n,t,a){Uint8Array.prototype.set.call(ne(n,t),a)},__wbg_randomFillSync_6c25eac9869eb53c:function(){return R(function(n,t){n.randomFillSync(t)},arguments)},__wbg_require_b4edbdcf3e2a1ef0:function(){return R(function(){return module.require},arguments)},__wbg_static_accessor_GLOBAL_4ef717fb391d88b7:function(){const n=typeof global>"u"?null:global;return L(n)?0:T(n)},__wbg_static_accessor_GLOBAL_THIS_8d1badc68b5a74f4:function(){const n=typeof globalThis>"u"?null:globalThis;return L(n)?0:T(n)},__wbg_static_accessor_SELF_146583524fe1469b:function(){const n=typeof self>"u"?null:self;return L(n)?0:T(n)},__wbg_static_accessor_WINDOW_f2829a2234d7819e:function(){const n=typeof window>"u"?null:window;return L(n)?0:T(n)},__wbg_subarray_3ed232c8a6baee09:function(n,t,a){return n.subarray(t>>>0,a>>>0)},__wbg_versions_276b2795b1c6a219:function(n){return n.versions},__wbindgen_cast_0000000000000001:function(n,t){return ne(n,t)},__wbindgen_cast_0000000000000002:function(n,t){return B(n,t)},__wbindgen_init_externref_table:function(){const n=m.__wbindgen_externrefs,t=n.grow(4);n.set(0,void 0),n.set(t+0,void 0),n.set(t+1,null),n.set(t+2,!0),n.set(t+3,!1)}}}}typeof FinalizationRegistry>"u"||new FinalizationRegistry(e=>m.__wbg_denoiser_free(e,1));typeof FinalizationRegistry>"u"||new FinalizationRegistry(e=>m.__wbg_hushdenoiser_free(e,1));function T(e){const n=m.__externref_table_alloc();return m.__wbindgen_externrefs.set(n,e),n}function oe(e,n){return e=e>>>0,se().subarray(e/4,e/4+n)}function ne(e,n){return e=e>>>0,Z().subarray(e/1,e/1+n)}let C=null;function se(){return(C===null||C.byteLength===0)&&(C=new Float32Array(m.memory.buffer)),C}function B(e,n){return Ae(e>>>0,n)}let S=null;function Z(){return(S===null||S.byteLength===0)&&(S=new Uint8Array(m.memory.buffer)),S}function R(e,n){try{return e.apply(this,n)}catch(t){const a=T(t);m.__wbindgen_exn_store(a)}}function L(e){return e==null}function ve(e,n){const t=n(e.length*1,1)>>>0;return Z().set(e,t/1),F=e.length,t}function ie(e,n){const t=n(e.length*4,4)>>>0;return se().set(e,t/4),F=e.length,t}function xe(e){const n=m.__wbindgen_externrefs.get(e);return m.__externref_table_dealloc(e),n}let D=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0});D.decode();const ke=2146435072;let I=0;function Ae(e,n){return I+=n,I>=ke&&(D=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0}),D.decode(),I=n),D.decode(Z().subarray(e,e+n))}let F=0,m;function Me(e,n){return m=e.exports,C=null,S=null,m.__wbindgen_start(),m}async function Te(e,n){if(typeof Response=="function"&&e instanceof Response){if(typeof WebAssembly.instantiateStreaming=="function")try{return await WebAssembly.instantiateStreaming(e,n)}catch(o){if(e.ok&&t(e.type)&&e.headers.get("Content-Type")!=="application/wasm")console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n",o);else throw o}const a=await e.arrayBuffer();return await WebAssembly.instantiate(a,n)}else{const a=await WebAssembly.instantiate(e,n);return a instanceof WebAssembly.Instance?{instance:a,module:e}:a}function t(a){switch(a){case"basic":case"cors":case"default":return!0}return!1}}async function Ce(e){if(m!==void 0)return m;e!==void 0&&(Object.getPrototypeOf(e)===Object.prototype?{module_or_path:e}=e:console.warn("using deprecated parameters for the initialization function; pass a single object instead")),e===void 0&&(e=new URL(""+new URL("nnnoiseless_bg-C4S40Mrx.wasm",import.meta.url).href,import.meta.url));const n=ye();(typeof e=="string"||typeof Request=="function"&&e instanceof Request||typeof URL=="function"&&e instanceof URL)&&(e=fetch(e));const{instance:t,module:a}=await Te(await e,n);return Me(t)}const u={clip:null,denoised:null,audioCtx:null,playing:null,mic:null};function Se(){return(!u.audioCtx||u.audioCtx.state==="closed")&&(u.audioCtx=new AudioContext),u.audioCtx}const d=e=>{const n=document.getElementById(e);if(!n)throw new Error(`Missing UI element: #${e}`);return n},r={status:d("badge-status"),version:d("badge-version"),isa:d("badge-isa"),backend:d("ctl-backend"),modelCard:d("model-card"),modelName:d("model-name"),modelDescription:d("model-description"),modelSpecs:d("model-specs"),meterLabel:d("meter-label"),attenuation:d("ctl-attenuation"),attenuationOut:d("out-attenuation"),vad:d("ctl-vad"),vadOut:d("out-vad"),lookahead:d("ctl-lookahead"),lookaheadOut:d("out-lookahead"),download:d("download"),position:d("position"),duration:d("duration"),seek:d("seek"),format:d("format"),library:d("library"),voice:d("voice"),level:d("level"),scenes:d("scenes"),transcript:d("transcript"),nextLabel:d("next-label"),credits:d("credits"),voiceModel:d("voice-model"),demo:d("btn-demo"),file:d("file-input"),clipInfo:d("clip-info"),waveforms:d("waveforms"),waveBefore:d("wave-before"),waveAfter:d("wave-after"),playBefore:d("play-before"),playAfter:d("play-after"),processTime:d("process-time"),mic:d("btn-mic"),bypass:d("ctl-bypass"),vadMeter:d("vad-meter"),vadValue:d("vad-value"),micError:d("mic-error")},te=new WeakMap;let le=0,x=0,ce=0,$=0;function U(e){return Math.floor(e/60)+":"+String(Math.floor(e%60)).padStart(2,"0")}function de(e){const n=Number(r.seek.max),t=Math.min(100,e*100/n)+"%";r.position.textContent=U(e),r.seek.value=String(e),r.seek.setAttribute("aria-valuetext",U(e)+" of "+U(n)),r.seek.style.setProperty("--level",t),r.waveforms.style.setProperty("--progress",t)}function ue(e){for(const n of[r.playBefore,r.playAfter])n.dataset.active=String(n===e),n.setAttribute("aria-label",(n===e?"Pause ":"Play ")+(n===r.playBefore?"original":"denoised"))}function re(){return u.playing?u.playing.context.currentTime-le:x}function w(e=0){$++,cancelAnimationFrame(ce),u.playing&&(u.playing.onended=null,u.playing.stop(),u.playing.disconnect(),u.playing=null),x=e,ue(),de(e)}function Fe(e,n=0){r.seek.max=String(e),r.seek.disabled=!1,r.duration.textContent=U(e),w(n)}async function Y(e){const n=e.dataset.active==="true";w(re());const t=u.clip,a=e===r.playBefore?t?.samples:u.denoised;if(n||!t||!a)return;const o=$,s=Se();if(await s.resume(),o!==$)return;let l=te.get(a);l||(l=s.createBuffer(1,a.length,t.sampleRate),l.getChannelData(0).set(a),te.set(a,l));const i=s.createBufferSource();i.buffer=l,i.connect(s.destination),i.onended=()=>{i===u.playing&&w()},x>=l.duration&&(x=0),le=s.currentTime-x,i.start(0,x),u.playing=i,ue(e);function c(){de(re()),ce=requestAnimationFrame(c)}c()}function V(e){const n=u.playing&&(r.playBefore.dataset.active==="true"?r.playBefore:r.playAfter);w(e),n&&Y(n)}function j(e){return e instanceof Error?e.message:String(e)}const fe={tono9:"Start here for noisy speech, room echo and the pauses between words.",sala75:"Listen for room reflections around the ends of words.",mix90:"Stronger room cleanup can also soften the voice.","medium-speech-v9":"For close microphones. Keeps more of the sound of the room.",tiny:"The smallest model. Try this first on slower devices.",base:"A lightweight option for continuous microphone use.",small:"A larger alternative to Base for low CPU use.",rts:"An experimental balance between speech detail and echo reduction.",dry:"Strong echo reduction. Loud peaks can clip on export."},q=new Map;function ee(e){const n=e==="hush"?"hush.bin":e+".onnx",t=q.get(n);if(t)return t;const a=fetch(new URL("models/"+n,document.baseURI)).then(async o=>{if(!o.ok)throw new Error("Could not download "+n);return new Uint8Array(await o.arrayBuffer())}).catch(o=>{throw q.delete(n),o});return q.set(n,a),a}function me(){return new Worker(new URL(""+new URL("enhancer.worker-Byjrzq2E.js",import.meta.url).href,import.meta.url),{type:"module"})}async function Ee(e,n,t,a){const o=await ee(e);t.throwIfAborted();const s=me();try{return await new Promise((l,i)=>{t.addEventListener("abort",()=>i(t.reason),{once:!0}),s.onerror=c=>i(new Error(c.message||"Cannot start ONNX Runtime")),s.onmessage=({data:c})=>{c.error?i(new Error(c.error)):c.output?l(c):a(c.progress)},s.postMessage({bytes:o,samples:n})})}finally{s.terminate()}}function Re(){const e=d("enhancers");for(const t of Object.keys(fe))e.append(new Option("FastEnhancer · "+t+(t==="tono9"?" ★":""),t));const n=new URLSearchParams(location.search).get("engine");n&&Array.from(r.backend.options).some(t=>t.value===n)&&(r.backend.value=n),J()}function z(){return{backend:r.backend.value,attenuationDb:Number(r.attenuation.value),vadThreshold:Number(r.vad.value),lookahead:Number(r.lookahead.value)}}function J(){const{backend:e,attenuationDb:n,vadThreshold:t,lookahead:a}=z(),o=e==="rnnoise",s=e==="hush";r.modelCard.hidden=o,r.modelSpecs.hidden=s,r.meterLabel.textContent=o?"Speech estimate":s?"Signal quality":"Output peak",e!=="rnnoise"&&(r.modelName.textContent=s?"Hush · 16 kHz":"FastEnhancer · "+e,r.modelDescription.textContent=e==="hush"?"Hush loads automatically and processes speech at 16 kHz. Files are converted back to 48 kHz for playback.":fe[e]),d("reset").hidden=!o&&!s;for(const l of[r.attenuation,r.vad,r.lookahead])l.disabled=!o&&!(s&&l===r.attenuation),l.closest(".field").hidden=l.disabled,l.style.setProperty("--level",Number(l.value)/Number(l.max)*100+"%");r.attenuationOut.textContent=n>0?n+" dB":"off",r.vadOut.textContent=t>0?t.toFixed(2):"off",r.lookaheadOut.textContent=a+(a===1?" frame":" frames")}const Le=[{id:"en-us",language:"English (US)",voice:"Heart",model:"Kokoro 82M",text:"The coffee shop on the corner just opened. Want to grab a table by the window before it gets busy?"},{id:"es",language:"Español",voice:"Alex",model:"Kokoro 82M",text:"Acabo de llegar a la estación. Te espero junto a la entrada principal, donde venden flores."},{id:"pt-br",language:"Português (Brasil)",voice:"Dora",model:"Kokoro 82M",text:"Hoje eu acordei bem cedo e fui caminhar na praia. O sol estava nascendo atrás das montanhas."},{id:"fr",language:"Français",voice:"Siwis",model:"Kokoro 82M",text:"Il reste encore un peu de temps avant le concert. On peut faire un tour dans le quartier si tu veux."},{id:"it",language:"Italiano",voice:"Nicola",model:"Kokoro 82M",text:"Ho preparato la cena per tutti. Se passi dal mercato, puoi prendere del pane fresco e qualche pomodoro?"},{id:"ja",language:"日本語",voice:"Alpha",model:"Kokoro 82M",text:"明日は天気がよさそうですね。少し早く起きて、海まで散歩に行きませんか。"},{id:"zh",language:"普通话",voice:"Xiaobei",model:"Kokoro 82M",text:"我在公园里发现了一条小路，沿着小路一直走，就能看到一座漂亮的小桥。"},{id:"hi",language:"हिन्दी",voice:"Omega",model:"Kokoro 82M",text:"आज मेरे भाई का जन्मदिन है। हम सब मिलकर उसके लिए गाना गाने वाले हैं।"},{id:"en-gb",language:"English (UK)",voice:"George",model:"Kokoro 82M",text:"The train leaves in about twenty minutes. We've got just enough time to pick up the tickets and find our platform."}],We=[{id:"es-mx",language:"Español (México)",voice:"Regina",text:"¿Me escuchas bien? Estoy saliendo de la oficina. Si quieres, nos vemos en la cafetería de siempre."},{id:"es-es",language:"Español (España)",voice:"Iker",text:"¿Te acuerdas de aquel viaje a la montaña? Salimos muy temprano y vimos amanecer desde el tren."},{id:"de",language:"Deutsch",voice:"Anton",text:"Der Bus kommt in fünf Minuten. Wenn wir uns beeilen, schaffen wir es noch rechtzeitig zum Bahnhof."},{id:"demo",language:"English",voice:"Phonon",text:"Can you hear the fan in the background? Switch between the two tracks, and listen to the quiet spaces between my words."}],he={fan:"Fan",typing:"Keyboard",rain:"Rain",traffic:"Traffic",clean:"Clean"},M=48e3,W=2*Math.PI;function De(e,n){const t=new Float32Array(n);let a=731;const o=()=>(a=Math.imul(a,1664525)+1013904223>>>0,a/4294967296);let s=0,l=0;for(let i=0;i<n;i++){const c=i/M,f=2*o()-1;switch(s+=.025*(f-s),l+=.35*(f-l),e){case"fan":t[i]=s+.32*l+.12*Math.sin(W*120*c)+.035*Math.sin(W*240*c);break;case"traffic":{const h=c%3.8-1.9,p=1/(1+3*h*h),_=Math.sin(W*(94*c-5*h*h));t[i]=(.35+p)*s+p*(.084*_+.22*l);break}case"rain":t[i]=.27*l+.13*f;break;case"typing":t[i]=.04*s;break}}if(e==="typing"||e==="rain"){const i=e==="rain",c=i?.008:.17;let f=Math.floor(M*c);for(;f<n;){const h=i?1100+o()*3600:350+o()*900,p=.35+.65*o(),_=i?.002:.006;for(let g=0;g<_*6*M&&f+g<n;g++){const y=g/M,A=Math.sin(W*h*y)+(i?.2:.8)*(2*o()-1);t[f+g]+=p*Math.exp(-y/_)*A}f+=Math.round(M*c*(.35+1.6*o()))}}return t}function Ue(e,n,t){if(n==="clean")return e;const a=De(n,e.length),o=i=>i.reduce((c,f)=>c+f*f,0),s=Math.sqrt(o(e)/o(a))*10**(-t/20);let l=0;for(let i=0;i<a.length;i++)a[i]=e[i]+a[i]*s,l=Math.max(l,Math.abs(a[i]));if(l>.95)for(let i=0;i<a.length;i++)a[i]*=.95/l;return a}function H(e,n,t){const a=window.devicePixelRatio||1,o=e.clientWidth||600,s=e.clientHeight;e.width=Math.floor(o*a),e.height=Math.floor(s*a);const l=e.getContext("2d");if(!l)return;l.scale(a,a),l.clearRect(0,0,o,s);const i=getComputedStyle(document.documentElement),c=i.getPropertyValue(t==="before"?"--wave-before":"--wave-after"),f=s/2,h=n.length/o;l.strokeStyle=c.trim()||"#888",l.lineWidth=1,l.beginPath();for(let p=0;p<o;p+=1){const _=Math.floor(p*h),g=Math.min(n.length,Math.ceil((p+1)*h));if(_>=n.length)break;let y=1,A=-1;for(let P=_;P<g;P+=1){const E=n[P];E<y&&(y=E),E>A&&(A=E)}l.moveTo(p+.5,f-A*f*.95),l.lineTo(p+.5,f-y*f*.95)}l.stroke(),l.strokeStyle=i.getPropertyValue("--grid").trim()||"#ccc",l.beginPath(),l.moveTo(0,f),l.lineTo(o,f),l.stroke()}const b=[...Le,...We.map(e=>({...e,model:"Gradium Phonon 40M"}))],K=new Map;let G=0,O,k="fan",ae="";function Oe(){const e=new URLSearchParams(location.search).get("voice"),n=b.find(t=>t.id===e);if(n)return n;for(const t of navigator.languages){const a=t.toLowerCase(),o=b.find(s=>s.id===a)??b.find(s=>s.id.split("-")[0]===a.split("-")[0]);if(o)return o}return b[0]}function Be(){for(const e of b)r.voice.add(new Option(e.language+" · "+e.voice,e.id));r.voice.value=Oe().id,r.voice.disabled=!1,r.voice.onchange=()=>{v()},r.level.onchange=()=>{v()};for(const[e,n]of Object.entries(he)){const t=document.createElement("button");t.type="button",t.textContent=n,t.dataset.scene=e,t.onclick=()=>{e!==k&&(k=e,v())},r.scenes.append(t)}r.demo.onclick=()=>{r.library.hidden||(r.voice.selectedIndex=(r.voice.selectedIndex+1)%b.length),v()},v()}async function pe(e){const n=await new OfflineAudioContext(1,1,48e3).decodeAudioData(e),t=new Float32Array(n.length);for(let a=0;a<n.numberOfChannels;a++){const o=n.getChannelData(a);for(let s=0;s<o.length;s++)t[s]+=o[s]/n.numberOfChannels}return t}function He(e){const n=K.get(e);if(n)return n;const t=fetch(new URL("audio/"+e+".wav",document.baseURI)).then(async a=>{if(!a.ok)throw new Error("Sample unavailable");return pe(await a.arrayBuffer())}).catch(a=>{throw K.delete(e),a});return K.set(e,t),t}async function v(e){O?.abort();const n=++G;r.processTime.textContent="";const t=b[r.voice.selectedIndex],a=!e&&ae===t.id?Number(r.seek.value):0;w(a),r.playBefore.disabled=r.playAfter.disabled=r.download.disabled=r.seek.disabled=!0,r.clipInfo.textContent="Decoding audio…",r.transcript.hidden=!0,r.library.hidden=r.credits.hidden=!!e,r.nextLabel.textContent=e?"Use samples":"Next voice",r.level.disabled=k==="clean";for(const o of r.scenes.querySelectorAll("button"))o.setAttribute("aria-pressed",String(o.dataset.scene===k));u.clip=u.denoised=null;try{const o=e?await pe(await e.arrayBuffer()):await He(t.id);if(n!==G)return;const s=e?o:Ue(o,k,Number(r.level.value)),l=e?.name??t.language+" · "+he[k];u.clip={samples:s,sampleRate:48e3,name:l},ae=e?"":t.id,r.clipInfo.textContent=l,r.format.textContent="MONO · 48 kHz",e||(r.transcript.textContent=t.text,r.transcript.lang=t.id==="demo"?"en":t.id,r.transcript.hidden=!1,r.voiceModel.textContent=t.model+" ↗",r.voiceModel.href=t.model.includes("Phonon")?"https://huggingface.co/melser/phonon-40m-multilingual-onnx":"https://huggingface.co/hexgrad/Kokoro-82M"),r.playBefore.disabled=!1,Fe(s.length/48e3,a),H(r.waveBefore,s,"before"),Q()}catch(o){if(n!==G)return;r.clipInfo.textContent="No audio",r.processTime.textContent=e?"Could not decode audio. Try a WAV file.":"Sample unavailable. Try another voice.";for(const s of[r.waveBefore,r.waveAfter])s.width=s.width;console.warn(j(o))}}async function Q(){O?.abort(),O=new AbortController;const{signal:e}=O;if(!u.clip)return;w(Number(r.seek.value));const{samples:n,sampleRate:t}=u.clip,a=z();u.denoised=null,r.download.disabled=r.playAfter.disabled=!0,r.waveAfter.getContext("2d")?.clearRect(0,0,r.waveAfter.width,r.waveAfter.height);const o=a.backend;try{let s;if(o==="rnnoise"||o==="hush"){o==="hush"&&(r.processTime.textContent="Loading Hush…");const i=o==="hush"?await ee(o):null;if(e.aborted)return;const c=performance.now();u.denoised=i?be(n,t,a.attenuationDb,i):ge(n,t,a.attenuationDb,a.vadThreshold,a.lookahead),s=performance.now()-c}else{r.processTime.textContent="Loading "+o+" and ONNX Runtime…";const i=await Ee(o,n,e,c=>{e.aborted||(r.processTime.textContent="Processing · "+c+"%")});if(e.aborted)return;u.denoised=i.output,s=i.elapsed}const l=n.length/t*1e3/Math.max(.1,s);r.processTime.textContent="Processed in "+s.toFixed(0)+" ms · "+l.toFixed(1)+"× real time",H(r.waveAfter,u.denoised,"after"),r.download.disabled=r.playAfter.disabled=!1}catch(s){e.aborted||(r.processTime.textContent="Processing failed. "+j(s))}}function Ne(){const{clip:e,denoised:n}=u;if(!e||!n)return;const t=new DataView(new ArrayBuffer(44+n.length*2));function a(s,l){for(let i=0;i<l.length;i++)t.setUint8(s+i,l.charCodeAt(i))}a(0,"RIFF"),t.setUint32(4,t.byteLength-8,!0),a(8,"WAVEfmt "),t.setUint32(16,16,!0),t.setUint16(20,1,!0),t.setUint16(22,1,!0),t.setUint32(24,e.sampleRate,!0),t.setUint32(28,e.sampleRate*2,!0),t.setUint16(32,2,!0),t.setUint16(34,16,!0),a(36,"data"),t.setUint32(40,t.byteLength-44,!0),n.forEach((s,l)=>{t.setInt16(44+l*2,Math.min(32767,Math.max(-32768,Math.round(s*32768))),!0)});const o=document.createElement("a");o.href=URL.createObjectURL(new Blob([t],{type:"audio/wav"})),o.download=e.name.replace(/\.[^.]*$/,"")+"-denoised.wav",o.click(),setTimeout(()=>URL.revokeObjectURL(o.href),1e3)}const je=`(() => {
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
`,ze=`let wasm_bindgen = (function(exports) {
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
`,Pe=""+new URL("nnnoiseless_bg-C4S40Mrx.wasm",import.meta.url).href,Ie=48e3,Ve=16e3,qe=`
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
`;async function Ke(e){const n=new Blob([qe,ze,`
`,je],{type:"application/javascript"}),t=URL.createObjectURL(n);try{await e.audioWorklet.addModule(t)}finally{URL.revokeObjectURL(t)}}async function Ge(){r.micError.hidden=!0,r.mic.disabled=!0,r.mic.textContent="Starting…",r.backend.disabled=!0;let e,n,t;try{const a=z(),o=a.backend==="rnnoise"?void 0:await ee(a.backend);e=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1}}),t=new AudioContext({sampleRate:a.backend==="hush"?Ve:Ie}),await t.resume(),await Ke(t);const s=new AudioWorkletNode(t,"nnnoiseless-denoiser",{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]});if(s.port.onmessage=i=>{const c=i.data;if(c.type==="vad"){const f=Math.max(0,Math.min(1,c.value));r.vadMeter.style.width=`${(f*100).toFixed(1)}%`,r.vadMeter.parentElement?.setAttribute("aria-valuenow",f.toFixed(2)),r.vadValue.textContent=f.toFixed(2)}else c.type==="ready"?(r.backend.disabled=r.mic.disabled=!1,r.mic.textContent="Stop microphone",r.mic.classList.add("danger")):c.type==="error"&&(N(),X(c.message))},a.backend==="rnnoise"||a.backend==="hush"){const i=await(await fetch(Pe)).arrayBuffer(),c=await WebAssembly.compile(i);s.port.postMessage({type:"init",module:c,backend:a.backend,modelBytes:o,attenuationDb:a.attenuationDb,vadThreshold:a.vadThreshold})}else{n=me();const i=h=>{u.mic?.node===s&&(N(),X(h))};n.onerror=h=>i(h.message||"Cannot start ONNX Runtime"),n.onmessage=({data:h})=>i(h.error);const{port1:c,port2:f}=new MessageChannel;s.port.postMessage({type:"enhancer",port:c},[c]),n.postMessage({bytes:o,port:f},[f])}const l=t.createMediaStreamSource(e);l.connect(s),s.connect(t.destination),s.port.postMessage({type:"bypass",value:r.bypass.checked}),u.mic={ctx:t,stream:e,node:s,source:l,worker:n}}catch(a){n?.terminate(),e?.getTracks().forEach(o=>o.stop()),t?.close(),r.backend.disabled=!1,X(j(a)),r.mic.disabled=!1,r.mic.textContent="Start microphone"}}function N(){if(!u.mic)return;const{ctx:e,stream:n,node:t,source:a}=u.mic;u.mic.worker?.terminate(),t.port.onmessage=null,a.disconnect(),t.disconnect(),n.getTracks().forEach(o=>o.stop()),e.close(),u.mic=null,r.backend.disabled=r.mic.disabled=!1,r.mic.textContent="Start microphone",r.mic.classList.remove("danger"),r.vadMeter.style.width="0%",r.vadMeter.parentElement?.setAttribute("aria-valuenow","0"),r.vadValue.textContent="0.00"}function X(e){r.micError.textContent=`Microphone unavailable: ${e}`,r.micError.hidden=!1}async function Xe(){Re(),await Ce(),r.status.textContent="ready",r.status.classList.add("ok"),r.version.textContent=we(),r.isa.textContent=_e(),r.demo.disabled=r.file.disabled=r.mic.disabled=!1,Be(),r.backend.addEventListener("change",()=>{J(),Q(),u.mic&&(N(),r.micError.textContent="Microphone stopped; restart it to change backend.",r.micError.hidden=!1)});for(const e of[r.attenuation,r.vad,r.lookahead])e.addEventListener("input",()=>{if(J(),Q(),u.mic){const n=z();u.mic.node.port.postMessage({type:"attenuation",value:n.attenuationDb}),u.mic.node.port.postMessage({type:"vadThreshold",value:n.vadThreshold})}});r.file.addEventListener("change",()=>{const e=r.file.files?.[0];r.file.value="",e&&v(e)}),r.playBefore.onclick=()=>{Y(r.playBefore)},r.playAfter.onclick=()=>{Y(r.playAfter)},r.download.onclick=Ne,r.seek.oninput=()=>V(Number(r.seek.value)),document.getElementById("rewind").onclick=()=>V(0),document.getElementById("reset").onclick=()=>{for(const e of[r.attenuation,r.vad,r.lookahead])e.value="0";r.attenuation.dispatchEvent(new Event("input"))};for(const e of[r.waveBefore,r.waveAfter])e.onclick=n=>V(n.offsetX/e.clientWidth*Number(r.seek.max));r.mic.addEventListener("click",()=>{u.mic?N():(w(),Ge())}),r.bypass.addEventListener("change",()=>{u.mic?.node.port.postMessage({type:"bypass",value:r.bypass.checked})}),window.addEventListener("resize",()=>{u.clip&&H(r.waveBefore,u.clip.samples,"before"),u.denoised&&H(r.waveAfter,u.denoised,"after")})}Xe().catch(e=>{r.status.textContent=`failed: ${j(e)}`,r.status.classList.add("bad")});
