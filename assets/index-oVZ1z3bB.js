import"./modulepreload-polyfill-B5Qt9EMX.js";import{a as ge,o as x,b as S,F as V,r as se,n as ie,e as F,f as Se,g as $,w as le,s as re,h as At,t as i,u as he,j as nt,k as Ct,l as e,m as n,p as I,q as u,v as Ee,x as at,y as Ge,z as ae,A as Y,B as Me,C as Tt,D as st,E as oe,G as ot,H as Xe,I as Ft,J as Rt,K as Dt,L as Fe,M as $t,N as fe,O as Et,d as Ot,c as Pt,i as Ut}from"./i18n-DiYhVG3V.js";import{u as it,d as we,s as Oe,P as rt,l as Bt,m as Ze,c as It,_ as lt,a as Nt}from"./platforms-vwjjnAOu.js";import{r as Je,e as Wt,a as ut,M as zt,m as jt,b as Vt,p as dt,u as Lt,L as qt,c as Ht,d as Kt}from"./models-B7ICZeTY.js";import{r as ke,_ as Gt,s as Xt}from"./Waveform.vue_vue_type_script_setup_true_lang-COsO4_qx.js";const Zt={class:"transport-levels","aria-hidden":"true"},Jt=ge({__name:"TransportMeter",props:{samples:{},position:{},rate:{}},setup(t){const a=t,{reduced:o}=it(),f=F(()=>{if(!a.samples)return[3,3,3,3,3];if(o.value)return[5,10,16,9,5];const b=Math.round(a.rate*.02),d=Math.round(a.position*a.rate),g=[];for(let m=d-b*5;m<d;m+=b){let l=0;for(let h=Math.max(0,m);h<Math.min(m+b,a.samples.length);h++)l+=a.samples[h]**2;const v=10*Math.log10(l/b+1e-10);g.push(Math.max(3,Math.min(20,(v+60)*.4)))}return g});return(b,d)=>(x(),S("span",Zt,[(x(!0),S(V,null,se(f.value,(g,m)=>(x(),S("i",{key:m,style:ie({height:g+"px"})},null,4))),128))]))}});function Ye(t){return Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0")}function Yt(t,a,o){const{reduced:f}=it(),b=new WeakMap,d=$(0),g=$(1),m=$(1),l=$();let v,h,y,T=0,M=0,A=0,E=0;function R(){return y?y.context.currentTime-T:d.value}function _(O=0){E++,cancelAnimationFrame(M),clearTimeout(A),y&&(y.onended=null,y.stop(),y.disconnect(),y=void 0),l.value=void 0,d.value=Math.max(0,Math.min(O,g.value))}function c(O,P=0){g.value=O,_(P)}async function p(O){const P=O===l.value;_(R());const z=O==="noise"?o.value:O==="before"?t.value?.samples:a.value;if(P||!t.value||!z?.length)return;const{sampleRate:j}=t.value,ue=E,L=v??=new AudioContext;if(await L.resume(),ue!==E)return;let D=b.get(z);D||(D=L.createBuffer(1,z.length,j),D.getChannelData(0).set(z),b.set(z,D)),h||(h=L.createGain(),h.connect(L.destination)),h.gain.cancelScheduledValues(L.currentTime),h.gain.value=m.value*(t.value.monitorGain??1);const J=L.createBufferSource();J.buffer=D,J.connect(h),J.onended=()=>{J===y&&_()},d.value>=D.duration&&(d.value=0),T=L.currentTime-d.value,J.start(0,d.value),y=J,l.value=O;function q(){d.value=Math.min(g.value,R()),f.value?A=window.setTimeout(q,250):M=requestAnimationFrame(q)}q()}function Z(O){const P=l.value;_(O),P&&p(P)}function W(O){m.value=Math.max(0,Math.min(1,O)),h&&v&&h.gain.setTargetAtTime(m.value*(t.value?.monitorGain??1),v.currentTime,.03)}return Se(()=>{_(),v&&v.state!=="closed"&&v.close()}),{position:d,duration:g,volume:m,activeTrack:l,stopPlayback:_,resetTimeline:c,play:p,seek:Z,setVolume:W}}const ct=["fan","typing","rain","traffic","clean"],Qe=731;function Qt({scene:t,seed:a,renderer:o}){if(o!=="recorded")return[];switch(t){case"fan":return[a%2?"desk":"laptop"];case"rain":return[a%2?"shower":"window","drop","drip"];case"typing":return["key","switch","space","return"];case"traffic":return["road",a%2?"pass":"engine","brake"];case"clean":return[]}}const en=[{id:"en-us",language:"English (US)",voice:"Heart",model:"Kokoro 82M",text:"The coffee shop on the corner just opened. Want to grab a table by the window before it gets busy?"},{id:"es",language:"Español",voice:"Alex",model:"Kokoro 82M",text:"Acabo de llegar a la estación. Te espero junto a la entrada principal, donde venden flores."},{id:"pt-br",language:"Português (Brasil)",voice:"Dora",model:"Kokoro 82M",text:"Hoje eu acordei bem cedo e fui caminhar na praia. O sol estava nascendo atrás das montanhas."},{id:"fr",language:"Français",voice:"Siwis",model:"Kokoro 82M",text:"Il reste encore un peu de temps avant le concert. On peut faire un tour dans le quartier si tu veux."},{id:"it",language:"Italiano",voice:"Nicola",model:"Kokoro 82M",text:"Ho preparato la cena per tutti. Se passi dal mercato, puoi prendere del pane fresco e qualche pomodoro?"},{id:"ja",language:"日本語",voice:"Alpha",model:"Kokoro 82M",text:"明日は天気がよさそうですね。少し早く起きて、海まで散歩に行きませんか。"},{id:"zh",language:"普通话",voice:"Xiaobei",model:"Kokoro 82M",text:"我在公园里发现了一条小路，沿着小路一直走，就能看到一座漂亮的小桥。"},{id:"hi",language:"हिन्दी",voice:"Omega",model:"Kokoro 82M",text:"आज मेरे भाई का जन्मदिन है। हम सब मिलकर उसके लिए गाना गाने वाले हैं।"},{id:"en-gb",language:"English (UK)",voice:"George",model:"Kokoro 82M",text:"The train leaves in about twenty minutes. We've got just enough time to pick up the tickets and find our platform."}],tn=[{id:"es-mx",language:"Español (México)",voice:"Regina",text:"¿Me escuchas bien? Estoy saliendo de la oficina. Si quieres, nos vemos en la cafetería de siempre."},{id:"es-es",language:"Español (España)",voice:"Iker",text:"¿Te acuerdas de aquel viaje a la montaña? Salimos muy temprano y vimos amanecer desde el tren."},{id:"de",language:"Deutsch",voice:"Anton",text:"Der Bus kommt in fünf Minuten. Wenn wir uns beeilen, schaffen wir es noch rechtzeitig zum Bahnhof."},{id:"demo",language:"English",voice:"Phonon",text:"Can you hear the fan in the background? Switch between the two tracks, and listen to the quiet spaces between my words."}],nn=-17.1,an=-20,sn=-16.8,on=-18.2,rn=-18,ln=-17.6,un=-14.3,dn=-20.3,cn=-17.2,pn=-19.2,mn=-17.6,vn={de:nn,"en-gb":-17.4,"en-us":-17.6,es:an,"f1-ja":-18.6,fr:sn,imogen:on,it:rn,ja:ln,meilin:un,"pt-br":-19,"reverb-de":-18.6,"reverb-es":-18.6,"reverb-fr":-17.4,"reverb-it":-20.2,savannah:dn,thiago:cn,ximena:pn,zh:mn},fn=[{id:"es-call",lang:"es",language:"Español",voice:"Ximena",engine:"zonos",title:"Videollamada",text:"Perdona por el ruido, estoy trabajando desde casa. ¿Puedes ver mi pantalla?"},{id:"es-stream",lang:"es-mx",language:"Español (México)",voice:"Regina",engine:"phonon",title:"Streaming",text:"Muchísimas gracias por la suscripción. Ahora sí, vamos a probar si esto funciona."},{id:"es-game",lang:"es-es",language:"Español (España)",voice:"Iker",engine:"phonon",title:"Gaming",text:"Espera, espera… tengo a dos detrás. Cúbreme mientras recargo."},{id:"es-street",lang:"es-mx",language:"Español (México)",voice:"Regina",engine:"phonon",title:"En la calle",text:"Acabo de salir del metro. Dame cinco minutos y llego."}],hn=[{id:"savannah",script:"en-us",voice:"Savannah",engine:"zonos",primary:!0},{id:"imogen",script:"en-gb",voice:"Imogen",engine:"zonos",primary:!0},{id:"ximena",script:"es",voice:"Ximena",engine:"zonos",primary:!0},{id:"meilin",script:"zh",voice:"Meilin",engine:"zonos",primary:!0},{id:"thiago",script:"pt-br",voice:"Thiago",engine:"zonos",primary:!1},{id:"reverb-it",script:"it",voice:"Expressive",engine:"reverb",primary:!0},{id:"reverb-fr",script:"fr",voice:"Standard",engine:"reverb",primary:!1},{id:"reverb-es",script:"es",voice:"Standard 1",engine:"reverb",primary:!1},{id:"reverb-de",script:"de",voice:"Standard",engine:"reverb",primary:!1},{id:"f1-ja",script:"ja",voice:"F1",engine:"supertonic",primary:!0}],pt={kokoro:{model:"Kokoro 82M",repo:"hexgrad/Kokoro-82M"},phonon:{model:"Gradium Phonon 40M",repo:"melser/phonon-40m-multilingual-onnx"},zonos:{model:"ZONOS3-Mini",repo:"melser/ZONOS3-Mini-onnx"},reverb:{model:"Reverb TTS",repo:"melser/Reverb-TTS-onnx"},supertonic:{model:"Supertonic 3",repo:"Supertone/supertonic-3"}},bn=[...en.map(t=>({...t,engine:"kokoro"})),...tn.map(t=>({...t,engine:"phonon"}))],gn=bn.flatMap(({id:t,language:a,text:o,voice:f,engine:b})=>{const d=hn.filter(m=>m.script===t);return[{id:t,voice:f,engine:b,primary:!d.some(m=>m.primary)},...d].sort((m,l)=>Number(l.primary)-Number(m.primary)).map(m=>({...m,...pt[m.engine],script:t,language:a,text:o,lang:t==="demo"?"en":t}))}),X=[...gn.map(t=>({...t,title:""})),...fn.map(t=>({...t,...pt[t.engine],primary:!0,script:t.id}))],Re=vn;function yn(t){if(!Object.hasOwn(Re,t))return 1;const a=X.find(f=>f.id===t)?.script,o=X.filter(f=>f.script===a).map(f=>Re[f.id]).filter(Number.isFinite);return 10**((Math.min(...o)-Re[t])/20)}function _n(t,a){const o=X.find(f=>f.id===t);if(o)return o;for(const f of a){const b=f.toLowerCase(),d=X.find(g=>g.script===b)??X.find(g=>g.lang.split("-")[0]===b.split("-")[0]);if(d)return d}return X[0]}async function et(t){const a=await new OfflineAudioContext(1,1,ke).decodeAudioData(t),o=new Float32Array(a.length);for(let f=0;f<a.numberOfChannels;f++){const b=a.getChannelData(f);for(let d=0;d<b.length;d++)o[d]+=b[d]/a.numberOfChannels}return o}function wn(t){const a=new URLSearchParams(location.search),o=$(_n(a.get("voice"),["en-US"]).id),f=F(()=>X.find(w=>w.id===o.value)??X[0]),b=$(ct.find(w=>w===a.get("scene"))??"fan"),d=Number(a.get("snr")||"6"),g=$(d>=-6&&d<=24?Math.round(d*2)/2:6),m=Number(a.get("seed")||Qe),l=$(Number.isInteger(m)&&m>=1&&m<=999999?m:Qe),v=a.get("mix"),h=$(v==="legacy"||v==="synthetic"?v:"recorded"),y=$(!1),T=re(null),M=$(null),A=re(),E=re(null),R=re(null),_=$("loading"),c=re({type:"starting"}),p=Yt(E,R,T),Z=new Map,W=$(a.get("engine")===t.backend),O=$(!1);let P,z,j="";function ue(){return{voice:o.value,scene:b.value,level:g.value,seed:l.value,renderer:h.value,file:A.value,...t}}function L(){return{choice:ue(),chosen:W.value,currentVoice:j,clip:E.value,denoised:R.value,noise:T.value,achieved:M.value,fallback:y.value,status:_.value,process:c.value,duration:p.duration.value,position:p.position.value}}let D=L();function J(){if(A.value)return;const w=new URL(location.href);W.value&&w.searchParams.set("engine",t.backend),w.searchParams.set("voice",o.value),w.searchParams.set("scene",b.value),w.searchParams.set("snr",String(g.value)),w.searchParams.set("seed",String(l.value)),w.searchParams.set("mix",y.value?"synthetic":h.value),history.replaceState(history.state,"",w)}async function q(w,U){const N=Z.get(w);if(N)return N;const B=await fetch(new URL(w,document.baseURI),{signal:U});if(!B.ok)throw new Error("Sample unavailable");const C=await et(await B.arrayBuffer());return U.throwIfAborted(),Z.set(w,C),C}function de(){P=void 0,clearTimeout(z),z=void 0,O.value=!1}function ce(){if(z===void 0)return;P?.abort(),de();const{voice:w,scene:U,level:N,seed:B,renderer:C,file:H,...K}=D.choice;o.value=w,b.value=U,g.value=N,l.value=B,h.value=C,A.value=H,Object.assign(t,K),W.value=D.chosen,j=D.currentVoice,E.value=D.clip,R.value=D.denoised,T.value=D.noise,M.value=D.achieved,y.value=D.fallback,_.value=D.status,c.value=D.process,p.resetTimeline(D.duration,D.position),D.status==="loading"&&me(!0,!1)}function pe(){return new Worker(new URL(""+new URL("clip.worker-5kJxxoMt.js",import.meta.url).href,import.meta.url),{type:"module"})}async function Ae(w){const U=A.value,N=f.value.id,B=!U&&j===N?p.position.value:0;_.value="decoding",E.value=T.value=null,M.value=null,y.value=!1;const C={scene:b.value,snr:g.value,seed:l.value,renderer:h.value},H=U?await et(await U.arrayBuffer()):await q(`audio/${N}.wav`,w);w.throwIfAborted();let K=H;if(!U&&C.scene!=="clean"){const Q={};try{await Promise.all(Qt(C).map(async ee=>{Q[ee]=await q(`noise/${ee}.flac`,w)}))}catch{w.throwIfAborted(),y.value=!0,C.renderer="synthetic"}w.throwIfAborted();const te=await Je(pe,{samples:K,options:C,bank:Q},w);w.throwIfAborted(),K=te.samples,T.value=te.noise,M.value=te.achieved}return E.value={samples:K,sampleRate:ke,monitorGain:U?1:yn(N)},j=U?"":N,_.value="ready",p.resetTimeline(K.length/ke,B),E.value}async function me(w,U=!0){P?.abort();const N=P=new AbortController,{signal:B}=N;U&&z===void 0&&(D.position=p.position.value,z=window.setTimeout(()=>{O.value=!0},180)),p.stopPlayback(p.position.value),R.value=null,c.value={type:"idle"};try{const{samples:C}=w||!E.value?await Ae(B):E.value;B.throwIfAborted();const{backend:H}=t,K=ee=>{B.aborted||(c.value={type:"processing",percent:ee})};H!=="rnnoise"&&(c.value={type:"loadingModel",engine:H});const Q=H==="rnnoise"?await Je(pe,{samples:C,settings:{...t}},B):H==="voice-isolator"?await At(C,B,K):await Wt(H,C,B,K);B.throwIfAborted(),R.value=Q.output;const te=C.length/ke*1e3/Math.max(.1,Q.elapsed);c.value={type:"processed",elapsed:Q.elapsed,speed:te}}catch(C){if(B.aborted)return;E.value?c.value={type:"processingFailed",error:C}:(_.value="unavailable",c.value={type:A.value?"decodeFailed":"sampleUnavailable"},console.warn(ut(C)))}finally{P===N&&(de(),E.value&&J(),D=L())}}return le(ue,(w,U)=>{if(Object.keys(w).every(C=>w[C]===D.choice[C])){ce();return}w.backend!==U.backend&&(W.value=!0),me(["voice","scene","level","seed","renderer","file"].some(C=>w[C]!==U[C]))}),Se(()=>{P?.abort(),de()}),{voiceId:o,voice:f,scene:b,level:g,seed:l,renderer:h,noise:T,achieved:M,fallback:y,localFile:A,clip:E,denoised:R,clipStatus:_,processStatus:c,engineChosen:W,overlay:O,cancel:ce,loadClip:()=>me(!0,!1),retry:()=>me(!0),...p}}const tt={"Isolator busy":"isolatorBusy","Isolator duration":"isolatorDuration","Cannot start ONNX Runtime":"onnxStartup","Inference fell behind. Try FastEnhancer nano or RNNoise.":"inferenceBehind","Unexpected FastEnhancer input":"unexpectedEnhancerInput","Invalid model output":"invalidModelOutput"};function De(t){if(t instanceof zt)return i("studio.diagnostics.downloadModel",{file:t.file});const a=ut(t);return Object.hasOwn(tt,a)?i(`studio.diagnostics.${tt[a]}`):a}const kn=`(() => {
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
            this.status.postMessage({ type: "error", message: "Inference fell behind. Try FastEnhancer nano or RNNoise." });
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
              this.denoiser = wasm.Denoiser.withSettings(
                msg.attenuationDb ?? 0,
                msg.vadThreshold ?? 0,
                0
                // lookahead adds latency; keep the live path as tight as possible
              );
              this.port.postMessage({
                type: "ready",
                latencySamples: this.denoiser.latencySamples,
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
              this.denoiser?.setAttenuationLimitDb(msg.value);
              break;
            case "vadThreshold":
              this.denoiser?.setVadThreshold(msg.value);
              break;
            case "reset":
              this.denoiser?.reset();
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
      if (!this.denoiser) return true;
      if (this.bypass) {
        outChannel.set(inChannel);
        return true;
      }
      const denoised = this.denoiser.push(inChannel);
      if (denoised.length < outChannel.length) {
        outChannel.fill(0);
      }
      outChannel.set(denoised.subarray(0, outChannel.length));
      for (let ch = 1; ch < output.length; ch += 1) {
        output[ch].set(outChannel);
      }
      this.blockCount += 1;
      if ((this.blockCount & 3) === 0) {
        const value = this.denoiser.vad;
        this.port.postMessage({ type: "vad", value });
      }
      return true;
    }
  }
  registerProcessor("nnnoiseless-denoiser", NnnoiselessProcessor);
})();
`,xn=`let wasm_bindgen = (function(exports) {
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
            __wbg___wbindgen_throw_344f42d3211c4765: function(arg0, arg1) {
                throw new Error(getStringFromWasm0(arg0, arg1));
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

    function getArrayF32FromWasm0(ptr, len) {
        ptr = ptr >>> 0;
        return getFloat32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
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

    function passArrayF32ToWasm0(arg, malloc) {
        const ptr = malloc(arg.length * 4, 4) >>> 0;
        getFloat32ArrayMemory0().set(arg, ptr / 4);
        WASM_VECTOR_LEN = arg.length;
        return ptr;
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
`,Mn=""+new URL("nnnoiseless_bg-EvvMC-9i.wasm",import.meta.url).href,Sn=48e3,An=`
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
`;async function Cn(t){const a=new Blob([An,xn,`
`,kn],{type:"application/javascript"}),o=URL.createObjectURL(a);try{await t.audioWorklet.addModule(o)}finally{URL.revokeObjectURL(o)}}function Tn(t){const a=$("idle"),o=$(0),f=$(!1),b=re();let d;function g(){const l=d;if(d=void 0,l){const{ctx:v,stream:h,node:y,source:T,worker:M}=l;l.controller.abort(),M?.terminate(),y&&(y.port.onmessage=null,y.port.close(),y.disconnect()),T?.disconnect(),h?.getTracks().forEach(A=>A.stop()),v&&v.state!=="closed"&&v.close()}a.value="idle",o.value=0}async function m(){const{backend:l}=t;if(d||l==="voice-isolator")return;const v={controller:new AbortController};d=v,b.value=void 0,a.value="starting";function h(y){d===v&&(g(),b.value={error:y})}try{const y=l==="rnnoise"?void 0:await jt(l,v.controller.signal);if(d!==v)return;const T=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1}});if(d!==v){T.getTracks().forEach(R=>R.stop());return}v.stream=T;const M=v.ctx=new AudioContext({sampleRate:Sn});if(await M.resume(),d!==v||(await Cn(M),d!==v))return;const A=v.node=new AudioWorkletNode(M,"nnnoiseless-denoiser",{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]});if(A.port.onmessage=({data:R})=>{d===v&&(R.type==="vad"?o.value=Math.max(0,Math.min(1,R.value)):R.type==="ready"?a.value="running":R.type==="error"&&h(R.message))},l==="rnnoise"){const R=await(await fetch(Mn,{signal:v.controller.signal})).arrayBuffer();if(d!==v)return;const _=await WebAssembly.compile(R);if(d!==v)return;A.port.postMessage({type:"init",module:_,backend:l,attenuationDb:t.attenuationDb,vadThreshold:t.vadThreshold})}else{const R=v.worker=Vt();R.onerror=p=>h(p.message||"Cannot start ONNX Runtime"),R.onmessage=({data:p})=>h(p.error);const{port1:_,port2:c}=new MessageChannel;A.port.postMessage({type:"enhancer",port:_},[_]),R.postMessage({bytes:y,port:c,name:l},[c])}(v.source=M.createMediaStreamSource(T)).connect(A),A.connect(M.destination),A.port.postMessage({type:"bypass",value:f.value})}catch(y){h(y)}}return le(()=>t.backend,()=>{d&&(g(),m())}),le([()=>t.attenuationDb,()=>t.vadThreshold],([l,v])=>{const h=d?.node?.port;h?.postMessage({type:"attenuation",value:l}),h?.postMessage({type:"vadThreshold",value:v})}),le(f,l=>{d?.node?.port.postMessage({type:"bypass",value:l})}),Se(g),{micStatus:a,micError:b,meter:o,bypass:f,startMic:m,stopMic:g}}const Fn=["aria-pressed","title"],Rn=ge({__name:"EnginePicker",props:Ee({disabled:{type:Boolean}},{modelValue:{required:!0},modelModifiers:{}}),emits:["update:modelValue"],setup(t){const a=he(t,"modelValue"),o=$(!1),f=[...we.wasm,...we.reference.filter(g=>dt.some(m=>m===Oe(g))&&!we.wasm.some(m=>m.name===g.name))],b=["rb50","rc05"],d=F(()=>{const m=(at?[...f,Bt]:f).map(l=>{const v=Oe(l),h=v==="rnnoise",y=l.comparisonOnly?"ONNX Runtime · CPU":h?"WebAssembly":"FastEnhancer · ONNX",T=h||l.comparisonOnly?l.name:v,M="48 kHz";return{value:v,order:h?0:l.comparisonOnly?2:1,size:l.mb,color:It(l),badge:Ze(l),label:T+(v==="large"?" ★":""),group:o.value?void 0:y,detail:[o.value?y:"",M,i("frontier.delay",{value:l.latency})].filter(Boolean).join(" · "),keywords:[y,l.name,M,l.params].join(" ")}});for(const l of b){if(m.some(y=>y.value===l))continue;const v=2.0893,h="FastEnhancer · ONNX";m.push({value:l,order:1,size:v,color:"#526ab5",badge:Ze({mb:v}),label:l,group:o.value?void 0:h,detail:[o.value?h:"","48 kHz",i("frontier.delay",{value:14.7})].filter(Boolean).join(" · "),keywords:[h,l,"48 kHz"].join(" ")})}return m.sort((l,v)=>!o.value&&l.order!==v.order?l.order-v.order:l.size-v.size)});return(g,m)=>(x(),nt(rt,{id:"ctl-backend",modelValue:a.value,"onUpdate:modelValue":m[1]||(m[1]=l=>a.value=l),label:n(i)("studio.settings.engine"),options:d.value,disabled:t.disabled},{tools:Ct(()=>[e("button",{type:"button",class:"size-order","aria-pressed":o.value,title:n(i)("frontier.metrics.mb"),onClick:m[0]||(m[0]=l=>o.value=!o.value)},[m[2]||(m[2]=e("svg",{viewBox:"0 0 20 20","aria-hidden":"true"},[e("path",{d:"M5 3v14m-3-3 3 3 3-3m2-10h2m-2 5h5m-5 5h8"})],-1)),I(" "+u(n(i)("frontier.table.size")),1)],8,Fn)]),_:1},8,["modelValue","label","options","disabled"]))}}),Dn=lt(Rn,[["__scopeId","data-v-2a3518a5"]]),$n={viewBox:"0 0 54 40",class:"scene-icon","aria-hidden":"true"},En={class:"blades"},On=["transform"],Pn={key:4,class:"silence"},Un=ge({__name:"SceneIcon",props:{scene:{}},setup(t){return(a,o)=>(x(),S("svg",$n,[t.scene==="fan"?(x(),S(V,{key:0},[o[1]||(o[1]=e("path",{d:"M24 29 22 35h10l-2-6M17 36h20"},null,-1)),o[2]||(o[2]=e("circle",{cx:"27",cy:"17",r:"14.5"},null,-1)),e("g",En,[(x(),S(V,null,se([0,120,240],f=>e("path",{key:f,transform:"rotate("+f+" 27 17)",d:"M26 16C22 11 24 4 30 6S37 14 28 17Z",class:"paint"},null,8,On)),64)),o[0]||(o[0]=e("circle",{cx:"27",cy:"17",r:"2",fill:"currentColor"},null,-1))])],64)):t.scene==="typing"?(x(),S(V,{key:1},[o[3]||(o[3]=Ge('<path d="M21 10V7c0-6 12 1 12-5M4 30v2a2 2 0 0 0 2 2h42a2 2 0 0 0 2-2v-2" data-v-efb80389></path><rect x="4" y="10" width="46" height="21" rx="3" data-v-efb80389></rect><g class="keys" data-v-efb80389><path d="M9 15h2m4 0h2m4 0h2m4 0h2m4 0h2m4 0h5M9 20h5m4 0h2m4 0h2m4 0h2m4 0h2m4 0h2M9 25h4m27 0h5" data-v-efb80389></path><rect class="paint" x="17" y="24" width="19" height="3" rx="1" data-v-efb80389></rect></g>',3))],64)):t.scene==="rain"?(x(),S(V,{key:2},[o[4]||(o[4]=e("path",{d:"M17 22a7 7 0 0 1-1-14 10 10 0 0 1 18 1 6 6 0 0 1 7 2 6 6 0 0 1-1 11Z"},null,-1)),o[5]||(o[5]=e("g",{class:"drops"},[e("path",{d:"m17 26-3 6m10-6-5 10m12-10-3 6m10-6-5 10"})],-1))],64)):t.scene==="traffic"?(x(),S(V,{key:3},[o[6]||(o[6]=Ge('<path d="M2 20h7M5 25h5M2 30h11" data-v-efb80389></path><g class="car" data-v-efb80389><path d="M15 28H12v-7l5-2 5-8h13l7 8 8 2v7h-4m-8 0H24M17 19h25M30 12v7M46 23h3" data-v-efb80389></path><circle class="paint" cx="20" cy="28" r="4" data-v-efb80389></circle><circle class="paint" cx="42" cy="28" r="4" data-v-efb80389></circle></g>',2))],64)):(x(),S("g",Pn,[...o[7]||(o[7]=[e("path",{d:"M4 21h8c5 0 5-12 10-12s5 23 10 23 5-11 10-11h8"},null,-1),e("path",{class:"drops",d:"M39 5v9m-4.5-4.5h9M47 13v4m-2-2h4"},null,-1)])]))]))}}),Bn=lt(Un,[["__scopeId","data-v-efb80389"]]),In=["aria-label"],Nn={class:"source-control"},Wn={for:"voice"},zn={class:"voice-control"},jn=["aria-label","title","disabled"],Vn={class:"voice-links"},Ln=["disabled","title","aria-label"],qn=["disabled"],Hn={role:"status"},Kn=["value","aria-label"],Gn={class:"scene-bank"},Xn={id:"scenes"},Zn=["data-scene","aria-pressed","disabled","onClick"],Jn={class:"scene-actions"},Yn=["aria-pressed","disabled"],Qn=["disabled"],ea=["disabled"],ta={key:0,class:"fallback",role:"status"},na={class:"level-control"},aa={class:"row"},sa={for:"level"},oa={for:"snr"},ia=["disabled"],ra=["value"],la=["value"],ua=["disabled","aria-label","aria-valuetext"],da={class:"measured",id:"actual-snr"},ca=ge({__name:"SceneMixer",props:Ee({ready:{type:Boolean},fallback:{type:Boolean},achieved:{},engine:{},solo:{type:Boolean},hasNoise:{type:Boolean}},{voice:{required:!0},voiceModifiers:{},scene:{required:!0},sceneModifiers:{},level:{required:!0},levelModifiers:{},seed:{required:!0},seedModifiers:{},renderer:{required:!0},rendererModifiers:{}}),emits:Ee(["preview","retry"],["update:voice","update:scene","update:level","update:seed","update:renderer"]),setup(t){const a=F(()=>{const _=new Intl.DisplayNames(Xe.value,{type:"language"});return[...X].sort((c,p)=>+!!c.title-+!!p.title||c.language.localeCompare(p.language,Xe.value)).map(({id:c,language:p,voice:Z,model:W,lang:O,title:P})=>({value:c,label:(P||p)+" · "+Z,lang:O,group:P?p.split(" (")[0]:void 0,detail:W+" · "+O.toUpperCase(),keywords:p+" "+_.of(O)}))}),o=he(t,"voice"),f=F(()=>{const _=X.find(p=>p.id===o.value),c=X.filter(p=>p.script===_?.script);if(_&&c.length>1)return c[(c.indexOf(_)+1)%c.length]}),b=he(t,"scene"),d=he(t,"level"),g=he(t,"seed"),m=he(t,"renderer"),l=t;function v(){const _=a.value,c=_.findIndex(p=>p.value===o.value);o.value=_[(c+1)%_.length].value}const h=$(d.value),y=[{value:15,label:"light"},{value:6,label:"medium"},{value:0,label:"heavy"}],T=F(()=>b.value==="clean"),M=$(""),A=$(!1),E=_=>oe(_,{maximumFractionDigits:1,signDisplay:"exceptZero"})+" dB";le(d,_=>{h.value=_}),le([o,b,d,m,g,()=>l.engine,()=>l.fallback],()=>{A.value=!1,M.value=""});async function R(){const _=new URLSearchParams({voice:o.value,scene:b.value,seed:String(g.value),snr:String(d.value),mix:l.fallback?"synthetic":m.value,engine:l.engine}),c=ot("./index.html?"+_);try{await navigator.clipboard.writeText(c),A.value=!0}catch{M.value=c}}return(_,c)=>(x(),S("section",{id:"library",class:"library","aria-label":n(i)("studio.library.label")},[e("div",Nn,[e("label",Wn,u(n(i)("studio.library.voice")),1),e("div",zn,[ae(rt,{id:"voice",modelValue:o.value,"onUpdate:modelValue":c[0]||(c[0]=p=>o.value=p),label:n(i)("studio.library.voice"),disabled:!t.ready,options:a.value},null,8,["modelValue","label","disabled","options"]),e("button",{id:"btn-demo",type:"button","aria-label":n(i)("studio.nextVoice"),title:n(i)("studio.nextVoice"),disabled:!t.ready,onClick:v},[...c[9]||(c[9]=[e("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[e("path",{d:"M4 12h15m-6-6 6 6-6 6"})],-1)])],8,jn)]),e("div",Vn,[f.value?(x(),S("button",{key:0,id:"same-script",class:"link-button",type:"button",disabled:!t.ready,title:n(i)("studio.sameScript",{voice:f.value.voice}),"aria-label":n(i)("studio.sameScript",{voice:f.value.voice}),onClick:c[1]||(c[1]=p=>o.value=f.value.id)},[c[10]||(c[10]=e("span",{"aria-hidden":"true"},"⇄",-1)),I(" "+u(f.value.voice),1)],8,Ln)):Y("",!0),e("button",{id:"share",class:"link-button",type:"button",disabled:!t.ready,onClick:R},[c[11]||(c[11]=e("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[e("path",{d:"m9 15 6-6m-4-3 2-2a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l3-3"})],-1)),e("span",Hn,u(n(i)(A.value?"studio.mixer.copied":"studio.mixer.share")),1)],8,qn)]),M.value?(x(),S("input",{key:0,value:M.value,readonly:"","aria-label":n(i)("studio.mixer.share"),onFocus:c[2]||(c[2]=p=>p.target.select())},null,40,Kn)):Y("",!0)]),e("fieldset",Gn,[e("legend",null,u(n(i)("studio.library.background")),1),e("div",Xn,[(x(!0),S(V,null,se(n(ct),p=>(x(),S("button",{key:p,type:"button","data-scene":p,"aria-pressed":p===b.value,disabled:!t.ready,onClick:Z=>b.value=p},[ae(Bn,{scene:p},null,8,["scene"]),e("span",null,u(n(i)("studio.library.scenes."+p)),1)],8,Zn))),128))]),e("div",Jn,[e("button",{id:"solo",class:"link-button",type:"button","aria-pressed":t.solo,disabled:!t.hasNoise,onClick:c[3]||(c[3]=p=>_.$emit("preview"))},[c[12]||(c[12]=e("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[e("path",{d:"M3 9v6h4l5 4V5L7 9H3m13-1q4 4 0 8m3-11q7 7 0 14"})],-1)),I(" "+u(n(i)("studio.mixer.solo")),1)],8,Yn),e("button",{class:"link-button",id:"take",type:"button",disabled:T.value||!t.ready,onClick:c[4]||(c[4]=p=>g.value=g.value>=999999?2:g.value+1)},[c[13]||(c[13]=e("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[e("path",{d:"M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q3 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3"})],-1)),I(" "+u(n(i)("studio.mixer.take")),1)],8,Qn),e("button",{id:"renderer",class:"link-button",type:"button",disabled:T.value||!t.ready,onClick:c[5]||(c[5]=p=>t.fallback?_.$emit("retry"):m.value=m.value==="recorded"?"synthetic":"recorded")},u(n(i)(t.fallback?"studio.mixer.retry":m.value==="recorded"?"studio.mixer.legacy":"studio.mixer.recorded")),9,ea)]),t.fallback?(x(),S("p",ta,u(n(i)("studio.mixer.fallback")),1)):Y("",!0)]),e("div",na,[e("div",aa,[e("label",sa,u(n(i)("studio.library.level")),1),e("output",oa,u(T.value?"—":E(h.value)),1)]),Me(e("select",{id:"level","onUpdate:modelValue":c[6]||(c[6]=p=>d.value=p),disabled:!t.ready||T.value},[y.some(p=>p.value===d.value)?Y("",!0):(x(),S("option",{key:0,value:d.value},u(E(d.value))+" SNR",9,ra)),(x(),S(V,null,se(y,p=>e("option",{key:p.value,value:p.value},u(n(i)("studio.library.levels."+p.label)),9,la)),64))],8,ia),[[Tt,d.value]]),Me(e("input",{id:"snr","onUpdate:modelValue":c[7]||(c[7]=p=>h.value=p),disabled:!t.ready||T.value,type:"range",min:"-6",max:"24",step:"0.5","aria-label":n(i)("studio.mixer.snr"),"aria-valuetext":E(h.value),style:ie({"--level":(h.value+6)/.3+"%"}),onChange:c[8]||(c[8]=p=>d.value=h.value)},null,44,ua),[[st,h.value,void 0,{number:!0}]]),e("p",da,[I(u(n(i)("studio.mixer.measured"))+" ",1),e("b",null,u(t.achieved===null?"—":E(t.achieved)),1)])])],8,In))}});function pa(t){return t==="rnnoise"||at&&t==="voice-isolator"||dt.some(a=>a===t)}function ma(){const t=new URLSearchParams(location.search).get("engine"),a=Ft({backend:pa(t)?t:"large",attenuationDb:0,vadThreshold:0,lookahead:0});function o(){a.attenuationDb=a.vadThreshold=a.lookahead=0}return{settings:a,resetSettings:o}}function va(){let t,a;try{const o=G.activeIsa();return t=o[0],a=o[1],Pe(o[0],o[1])}finally{G.__wbindgen_free(t,a,1)}}function fa(){let t,a;try{const o=G.version();return t=o[0],a=o[1],Pe(o[0],o[1])}finally{G.__wbindgen_free(t,a,1)}}function ha(){return{__proto__:null,"./nnnoiseless_bg.js":{__proto__:null,__wbg___wbindgen_throw_344f42d3211c4765:function(a,o){throw new Error(Pe(a,o))},__wbindgen_init_externref_table:function(){const a=G.__wbindgen_externrefs,o=a.grow(4);a.set(0,void 0),a.set(o+0,void 0),a.set(o+1,null),a.set(o+2,!0),a.set(o+3,!1)}}}}typeof FinalizationRegistry>"u"||new FinalizationRegistry(t=>G.__wbg_denoiser_free(t,1));function Pe(t,a){return ya(t>>>0,a)}let be=null;function ba(){return(be===null||be.byteLength===0)&&(be=new Uint8Array(G.memory.buffer)),be}let xe=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0});xe.decode();const ga=2146435072;let $e=0;function ya(t,a){return $e+=a,$e>=ga&&(xe=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0}),xe.decode(),$e=a),xe.decode(ba().subarray(t,t+a))}let G;function _a(t,a){return G=t.exports,be=null,G.__wbindgen_start(),G}async function wa(t,a){if(typeof Response=="function"&&t instanceof Response){if(typeof WebAssembly.instantiateStreaming=="function")try{return await WebAssembly.instantiateStreaming(t,a)}catch(b){if(t.ok&&o(t.type)&&t.headers.get("Content-Type")!=="application/wasm")console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n",b);else throw b}const f=await t.arrayBuffer();return await WebAssembly.instantiate(f,a)}else{const f=await WebAssembly.instantiate(t,a);return f instanceof WebAssembly.Instance?{instance:f,module:t}:f}function o(f){switch(f){case"basic":case"cors":case"default":return!0}return!1}}async function ka(t){if(G!==void 0)return G;t!==void 0&&(Object.getPrototypeOf(t)===Object.prototype?{module_or_path:t}=t:console.warn("using deprecated parameters for the initialization function; pass a single object instead")),t===void 0&&(t=new URL(""+new URL("nnnoiseless_bg-EvvMC-9i.wasm",import.meta.url).href,import.meta.url));const a=ha();(typeof t=="string"||typeof Request=="function"&&t instanceof Request||typeof URL=="function"&&t instanceof URL)&&(t=fetch(t));const{instance:o,module:f}=await wa(await t,a);return _a(o)}const xa={class:"topbar"},Ma=["href"],Sa={id:"main"},Aa=["data-status"],Ca={class:"mic-heading"},Ta={id:"mic-title"},Fa={class:"mic-monitor"},Ra={class:"mic-console"},Da=["hidden","aria-valuenow"],$a=["disabled"],Ea={viewBox:"0 0 24 24","aria-hidden":"true"},Oa={key:0,x:"5",y:"5",width:"14",height:"14",rx:"2",fill:"currentColor"},Pa={key:1},Ua=["hidden"],Ba={class:"mic-reading"},Ia={id:"meter-label"},Na={id:"vad-value"},Wa={class:"checkbox"},za=["disabled"],ja=["hidden"],Va={class:"settings","aria-labelledby":"settings-title"},La={class:"engine-row"},qa={id:"settings-title"},Ha=["hidden"],Ka={key:0,id:"model-card"},Ga={id:"model-name"},Xa={id:"model-description"},Za={id:"model-specs"},Ja=["href"],Ya={class:"result-values"},Qa={key:1,class:"fields"},es={class:"row"},ts=["for"],ns=["id","for"],as=["id","onUpdate:modelValue","max","step","disabled"],ss={class:"intro"},os={class:"actions"},is=["disabled"],rs={class:"filebutton"},ls=["aria-label","disabled"],us=["data-playing","aria-label"],ds={class:"clip"},cs={id:"clip-info",role:"status"},ps={id:"format"},ms=["lang","hidden"],vs=["id","aria-label","aria-keyshortcuts","title","data-active","disabled","onClick"],fs=["title"],hs={class:"transport"},bs={class:"volume"},gs=["aria-expanded","aria-label"],ys={viewBox:"0 0 24 24","aria-hidden":"true"},_s={key:0,d:"m16 9.5 5 5m0-5-5 5"},ws={key:0,d:"M18.5 6.8a7.5 7.5 0 0 1 0 10.4"},ks=["value","aria-label","aria-valuetext"],xs=["aria-label"],Ms={id:"position"},Ss=["max","value","disabled","aria-label","aria-valuetext"],As={id:"duration"},Cs={class:"results"},Ts={id:"process-time",role:"status"},Fs=["disabled"],Rs={href:"./licenses/models.txt"},Ds={id:"badge-version"},$s={id:"badge-isa"},Es=["hidden"],Os=["href"],Ps={href:"./noise/credits.json"},Us={id:"transition-status",role:"status"},Bs=ge({__name:"Studio",setup(t){Lt(["main","microphone","library","studio"]);const{settings:a,resetSettings:o}=ma(),{voiceId:f,voice:b,scene:d,level:g,seed:m,renderer:l,noise:v,achieved:h,fallback:y,localFile:T,clip:M,denoised:A,clipStatus:E,processStatus:R,loadClip:_,retry:c,engineChosen:p,overlay:Z,cancel:W,position:O,duration:P,volume:z,activeTrack:j,stopPlayback:ue,play:L,seek:D,setVolume:J}=wn(a),{micStatus:q,micError:de,meter:ce,bypass:pe,startMic:Ae,stopMic:me}=Tn(a),w=$("loading"),U=re(),N=$(""),B=$(""),C=F(()=>w.value==="ready"),H=F(()=>we.wasm.find(k=>Oe(k)===a.backend)),K=$();le(Z,k=>{const s=K.value;s&&(k?s.showModal():s.close())});const Q=F(()=>a.backend==="rb50"||a.backend==="rc05"),te=F(()=>ot(Q.value?"./comparison.html#krisp-duo-title":p.value?"./comparison.html?engine="+a.backend+"#frontier":"./comparison.html#frontier")),ee=F(()=>a.backend==="rnnoise"),ne=F(()=>a.backend==="voice-isolator"),mt=F(()=>ne.value?"Voice Isolator · FP16":"FastEnhancer · "+a.backend),vt=F(()=>ne.value?i("studio.settings.isolatorDescription"):Q.value?i("studio.settings.models.research"):i(`studio.settings.models.${a.backend}`)),ft=F(()=>i(ee.value?"studio.mic.speechEstimate":"studio.mic.outputPeak")),ye=F(()=>!T.value),Ue=F(()=>T.value?.name??i("studio.clip.sampleName",{language:b.value.title||b.value.language,scene:i(`studio.library.scenes.${d.value}`)})),Be=F(()=>E.value==="ready"?Ue.value:i(`studio.clip.status.${E.value}`)),ht=F(()=>"https://huggingface.co/"+b.value.repo),Ie=F(()=>Ye(O.value)),Ne=F(()=>Ye(M.value?P.value:0)),We=F(()=>qe(O.value,P.value)),_e=$(!1),Ce=F(()=>Math.round(z.value*100)),bt=F(()=>Ce.value+"%"),gt=F(()=>{const k=de.value;return k?i("studio.mic.unavailable",{error:De(k.error)}):""}),ze=F(()=>{const k=R.value;switch(k.type){case"idle":return"";case"loadingModel":return k.engine==="voice-isolator"?i("studio.processing.loadingIsolator"):i("studio.processing.loadingEnhancer",{engine:k.engine});case"processing":return i("studio.processing.progress",{progress:oe(k.percent/100,{style:"percent"})});case"processed":return i("studio.processing.complete",{elapsed:oe(k.elapsed,{maximumFractionDigits:0}),speed:oe(k.speed,{minimumFractionDigits:1,maximumFractionDigits:k.speed<1?2:1})});case"processingFailed":return i("studio.processing.failed",{error:De(k.error)});default:return i(`studio.processing.${k.type}`)}}),yt=F(()=>ze.value||(E.value==="decoding"?Be.value:i("studio.processing.starting"))),_t=F(()=>{if(j.value==="before")return M.value?.samples;if(j.value==="after")return A.value??void 0;if(j.value==="noise")return v.value??void 0});function je(k){if(k.key==="Escape"&&!k.defaultPrevented){W();return}if(Z.value||!k.altKey||k.ctrlKey||k.metaKey||k.repeat)return;const s=Le.find(r=>r.label===k.key.toUpperCase());!s||!M.value||s.id==="after"&&!A.value||(k.preventDefault(),L(s.id))}const Ve=[15,29,55,42,72,98,63,44,27,46,72,56,35,16,24,40,54,34,23,35,19,11,19,30,21,12,17,8,11,6,5,4],Le=[{id:"before",label:"A"},{id:"after",label:"B"}],wt=[{id:"attenuation",field:"attenuationDb",max:30,step:1},{id:"vad",field:"vadThreshold",max:.95,step:.05},{id:"lookahead",field:"lookahead",max:6,step:1}];function qe(k,s){return(s>0?k/s*100:0)+"%"}function He(k){return oe(k,{minimumFractionDigits:2,maximumFractionDigits:2})}function kt(k){const s=a[k];return k==="lookahead"?i("studio.settings.lookahead.value",s):s?k==="attenuationDb"?i("studio.settings.attenuation.value",{value:oe(s)}):He(s):i("studio.settings.off")}function xt(k){const s=k.currentTarget,r=s.files?.[0];r&&(T.value=r),s.value=""}function Mt(){M.value&&A.value&&Xt(M.value,A.value,Ue.value)}function St(){q.value==="running"?me():(ue(),Ae())}Rt(()=>{document.title=i("studio.title")});let Te=!0;return Se(()=>{Te=!1,window.removeEventListener("keydown",je)}),Dt(async()=>{window.addEventListener("keydown",je);try{if(await ka(),!Te)return;N.value=fa(),B.value=va(),w.value="ready",_()}catch(k){if(!Te)return;w.value="failed",U.value=k}}),(k,s)=>(x(),S(V,null,[e("header",xa,[ae(qt),e("a",{class:"compare",href:te.value},[e("span",null,u(n(i)("studio.compare")),1),s[17]||(s[17]=I()),s[18]||(s[18]=e("span",{"aria-hidden":"true"},"↗",-1))],8,Ma),ae(Ht),ae(Kt)]),e("main",Sa,[e("section",{id:"microphone",class:"mic","data-status":n(q),"aria-labelledby":"mic-title"},[e("div",Ca,[e("h1",Ta,u(n(i)("studio.mic.title")),1),e("p",null,u(n(i)(ne.value?"studio.mic.filesOnly":"studio.mic.headphones")),1)]),e("div",Fa,[e("div",Ra,[e("div",{id:"vad-meter",hidden:ne.value,role:"meter","aria-labelledby":"meter-label","aria-valuemin":"0","aria-valuemax":"1","aria-valuenow":Number(n(ce).toFixed(2))},[(x(),S(V,null,se(2,r=>e("div",{key:r,class:"meter-wing"},[(x(),S(V,null,se(Ve,(ve,Ke)=>e("i",{key:Ke,style:ie({height:ve+"%"}),class:Fe({lit:n(ce)*Ve.length>Ke})},null,6)),64))])),64))],8,Da),e("button",{id:"btn-mic",type:"button",disabled:!C.value||ne.value||n(q)==="starting",onClick:St},[(x(),S("svg",Ea,[n(q)==="running"?(x(),S("rect",Oa)):(x(),S("g",Pa,[...s[19]||(s[19]=[e("rect",{x:"9",y:"2",width:"6",height:"13",rx:"3"},null,-1),e("path",{d:"M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8"},null,-1)])]))])),e("span",null,u(n(i)(`studio.mic.status.${n(q)}`)),1)],8,$a)]),e("div",{class:"mic-controls",hidden:ne.value},[e("div",Ba,[e("span",Ia,u(ft.value),1),s[20]||(s[20]=I()),e("output",Na,u(He(n(ce))),1)]),e("label",Wa,[Me(e("input",{id:"ctl-bypass",disabled:ne.value,"onUpdate:modelValue":s[0]||(s[0]=r=>fe(pe)?pe.value=r:null),type:"checkbox"},null,8,za),[[$t,n(pe)]]),e("span",null,u(n(i)("studio.mic.bypass")),1)])],8,Ua)]),e("p",{id:"mic-error",role:"alert",hidden:!n(de)},u(gt.value),9,ja)],8,Aa),e("section",Va,[e("div",La,[e("h2",qa,u(n(i)("studio.settings.title")),1),e("button",{id:"reset",type:"button",hidden:!ee.value,onClick:s[1]||(s[1]=(...r)=>n(o)&&n(o)(...r))},u(n(i)("studio.settings.reset")),9,Ha),ae(Dn,{modelValue:n(a).backend,"onUpdate:modelValue":s[2]||(s[2]=r=>n(a).backend=r),disabled:!C.value||n(q)==="starting"},null,8,["modelValue","disabled"])]),ee.value?(x(),S("div",Qa,[(x(),S(V,null,se(wt,r=>e("div",{key:r.id,class:"field"},[e("div",es,[e("label",{for:`ctl-${r.id}`},u(n(i)(`studio.settings.${r.id}.label`)),9,ts),e("output",{id:`out-${r.id}`,for:`ctl-${r.id}`},u(kt(r.field)),9,ns)]),Me(e("input",{id:`ctl-${r.id}`,"onUpdate:modelValue":ve=>n(a)[r.field]=ve,type:"range",min:"0",max:r.max,step:r.step,disabled:!ee.value,style:ie({"--level":qe(n(a)[r.field],r.max)})},null,12,as),[[st,n(a)[r.field],void 0,{number:!0}]]),e("p",null,u(n(i)(`studio.settings.${r.id}.description`)),1)])),64))])):(x(),S("details",Ka,[e("summary",Ga,u(mt.value),1),e("p",Xa,u(vt.value),1),e("dl",Za,[e("div",null,[e("dt",null,u(n(i)("studio.settings.runtime")),1),e("dd",null,u(ne.value?"ONNX Runtime · CPU":"ONNX Runtime Web"),1)]),e("div",null,[e("dt",null,u(n(i)("studio.settings.sampleRate")),1),s[21]||(s[21]=e("dd",null,"48 kHz",-1))]),e("div",null,[e("dt",null,u(n(i)("studio.settings.processing")),1),e("dd",null,u(n(i)("studio.settings.onDevice")),1)])]),H.value?(x(),S("a",{key:0,class:"engine-result",href:te.value},[e("span",null,[I(u(n(i)("studio.settings.measured"))+" ",1),s[22]||(s[22]=e("span",{"aria-hidden":"true"},"↗",-1))]),e("span",Ya,[e("b",null,u(n(oe)(H.value.quality,{minimumFractionDigits:2}))+" dB",1),s[23]||(s[23]=I(" SI-SDR ",-1)),e("b",null,u(n(Nt)(H.value)),1),I(" "+u(n(i)("studio.settings.realtime")),1)])],8,Ja)):Y("",!0)]))]),e("div",ss,[e("div",null,[e("h2",null,u(n(i)("studio.heading")),1),e("p",null,u(n(i)("studio.intro")),1)]),e("div",os,[ye.value?Y("",!0):(x(),S("button",{key:0,id:"btn-demo",type:"button",disabled:!C.value,onClick:s[3]||(s[3]=r=>T.value=void 0)},u(n(i)("studio.useSamples")),9,is)),e("label",rs,[e("input",{id:"file-input",type:"file",accept:"audio/*","aria-label":n(i)("studio.chooseFile"),disabled:!C.value,onChange:xt},null,40,ls),s[24]||(s[24]=e("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[e("path",{d:"M12 16V3m-6 6 6-6 6 6M3 15v6h18v-6"})],-1)),e("span",null,u(n(i)("studio.openAudio")),1)])])]),ye.value?(x(),nt(ca,{key:0,voice:n(f),"onUpdate:voice":s[4]||(s[4]=r=>fe(f)?f.value=r:null),scene:n(d),"onUpdate:scene":s[5]||(s[5]=r=>fe(d)?d.value=r:null),level:n(g),"onUpdate:level":s[6]||(s[6]=r=>fe(g)?g.value=r:null),seed:n(m),"onUpdate:seed":s[7]||(s[7]=r=>fe(m)?m.value=r:null),renderer:n(l),"onUpdate:renderer":s[8]||(s[8]=r=>fe(l)?l.value=r:null),ready:C.value,engine:n(a).backend,"has-noise":!!n(v),solo:n(j)==="noise",fallback:n(y),achieved:n(h),onPreview:s[9]||(s[9]=r=>n(L)("noise")),onRetry:n(c)},null,8,["voice","scene","level","seed","renderer","ready","engine","has-noise","solo","fallback","achieved","onRetry"])):Y("",!0),e("section",{id:"studio",class:"deck","data-playing":n(j),"aria-label":n(i)("studio.clip.label")},[e("div",ds,[s[25]||(s[25]=e("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[e("path",{d:"M2 10v4m4-8v12m4-16v20m4-16v12m4-10v8m4-6v4"})],-1)),e("strong",cs,u(Be.value),1),e("span",ps,u(n(M)?n(i)("studio.clip.format"):""),1)]),e("blockquote",{id:"transcript",lang:n(b).lang,hidden:!ye.value||!n(M)},u(n(b).text),9,ms),e("div",{id:"waveforms",style:ie({"--progress":We.value})},[(x(),S(V,null,se(Le,r=>e("figure",{key:r.id,class:Fe({playing:n(j)===r.id})},[e("figcaption",null,[e("button",{id:`play-${r.id}`,type:"button","aria-label":n(i)(`studio.clip.${r.id}.${n(j)===r.id?"pause":"play"}`),"aria-keyshortcuts":"Alt+"+r.label,title:"Alt + "+r.label,"data-active":n(j)===r.id,disabled:r.id==="before"?!n(M):!n(A),onClick:ve=>n(L)(r.id)},null,8,vs),e("h2",null,u(n(i)(`studio.clip.${r.id}.title`)),1),e("span",{class:"track",title:"Alt + "+r.label},[s[26]||(s[26]=e("small",null,"Alt + ",-1)),I(u(r.label),1)],8,fs)]),ae(Gt,{id:`wave-${r.id}`,track:r.id,samples:r.id==="before"?n(M)?.samples??null:n(A),"aria-label":n(i)(`studio.clip.${r.id}.waveform`),onSeek:s[10]||(s[10]=ve=>n(M)&&n(D)(ve*n(P)))},null,8,["id","track","samples","aria-label"])],2)),64)),e("div",hs,[ae(Jt,{samples:_t.value,position:n(O),rate:n(M)?.sampleRate??48e3},null,8,["samples","position","rate"]),e("div",bs,[e("button",{id:"volume-toggle",type:"button","aria-expanded":_e.value,"aria-label":n(i)("studio.clip.volume"),onClick:s[11]||(s[11]=r=>_e.value=!_e.value)},[(x(),S("svg",ys,[s[28]||(s[28]=e("path",{d:"M4 9v6h4l5 4V5L8 9H4Z"},null,-1)),n(z)===0?(x(),S("path",_s)):(x(),S(V,{key:1},[s[27]||(s[27]=e("path",{d:"M16 9.5a3.5 3.5 0 0 1 0 5"},null,-1)),n(z)>=.5?(x(),S("path",ws)):Y("",!0)],64))]))],8,gs),_e.value?(x(),S("input",{key:0,id:"volume",type:"range",min:"0",max:"100",step:"1",value:Ce.value,"aria-label":n(i)("studio.clip.volume"),"aria-valuetext":n(i)("studio.clip.volumeValue",{value:Ce.value}),style:ie({"--level":bt.value}),onInput:s[12]||(s[12]=r=>n(J)(r.currentTarget.valueAsNumber/100))},null,44,ks)):Y("",!0)]),e("button",{id:"rewind",type:"button","aria-label":n(i)("studio.clip.rewind"),onClick:s[13]||(s[13]=r=>n(D)(0))},[...s[29]||(s[29]=[e("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[e("path",{d:"M5 5v14m14-14L9 12l10 7Z"})],-1)])],8,xs),e("span",Ms,u(Ie.value),1),e("input",{id:"seek",type:"range",min:"0",max:n(P),step:"0.01",value:n(O),disabled:!n(M),"aria-label":n(i)("studio.clip.position"),"aria-valuetext":n(i)("studio.clip.positionReadout",{position:Ie.value,duration:Ne.value}),style:ie({"--level":We.value}),onInput:s[14]||(s[14]=r=>n(D)(r.currentTarget.valueAsNumber))},null,44,Ss),e("span",As,u(Ne.value),1)])],4),e("div",Cs,[e("span",Ts,u(ze.value),1),e("button",{id:"download",type:"button",disabled:!n(A),onClick:Mt},[s[30]||(s[30]=e("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[e("path",{d:"M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"})],-1)),e("span",null,u(n(i)("studio.clip.save")),1)],8,Fs)])],8,us),e("footer",null,[e("span",null,[e("a",Rs,u(n(i)("studio.footer.modelCredits")),1),s[31]||(s[31]=I(" · WebAssembly ",-1)),e("strong",{id:"badge-status",class:Fe({ok:C.value,bad:w.value==="failed"})},u(n(i)(`studio.footer.${w.value}`,{error:U.value?n(De)(U.value):""})),3),s[32]||(s[32]=I(" · ",-1)),e("span",Ds,u(N.value),1),s[33]||(s[33]=I(" · ",-1)),e("span",$s,u(B.value),1)]),e("span",{id:"credits",hidden:!ye.value},[e("span",null,u(n(i)("studio.footer.generatedSpeech")),1),s[36]||(s[36]=I(" · ",-1)),e("a",{id:"voice-model",href:ht.value},u(n(b).model)+" ↗",9,Os),n(v)?(x(),S(V,{key:0},[s[34]||(s[34]=I(" · ",-1)),e("span",null,u(n(i)(n(y)||n(l)!=="recorded"?"studio.mixer.synthetic":"studio.mixer.field")),1),s[35]||(s[35]=I(" · ",-1)),e("a",Ps,u(n(i)("studio.mixer.credits")),1)],64)):Y("",!0)],8,Es)])]),e("dialog",{ref_key:"loadingDialog",ref:K,class:"transition","aria-labelledby":"transition-status",onCancel:s[16]||(s[16]=Et((...r)=>n(W)&&n(W)(...r),["prevent"]))},[s[38]||(s[38]=e("div",{class:"spinner","aria-hidden":"true"},null,-1)),e("p",Us,u(yt.value),1),e("button",{type:"button",autofocus:"",onClick:s[15]||(s[15]=(...r)=>n(W)&&n(W)(...r))},[I(u(n(i)("studio.processing.cancel"))+" ",1),s[37]||(s[37]=e("kbd",null,"Esc",-1))])],544)],64))}});await Ot();Pt(Bs).use(Ut).mount("#app");
