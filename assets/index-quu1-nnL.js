import"./modulepreload-polyfill-B5Qt9EMX.js";import{a as _e,o as F,b as C,F as j,r as me,n as re,e as R,f as Ee,g as B,w as ie,s as oe,h as Rn,t as m,u as ce,j as nn,k as Dn,l as t,m as s,p as z,q as _,v as Oe,x as tn,y as Ke,z as te,A as q,B as Fe,C as Wn,D as an,E as se,G as sn,H as Xe,I as $n,J as Bn,K as Ln,L as de,M as xe,N as Nn,d as On,c as Un,i as zn}from"./i18n-CrMi0sU4.js";import{u as rn,P as on,d as Ue,l as Pn,s as ln,m as jn,c as Hn,_ as un,L as In,a as Vn}from"./LabBrand-BS_8ZGrq.js";import{e as dn,m as cn,a as qn,M as Gn,b as Kn,p as Xn,u as Zn,c as Jn,L as Qn}from"./models-n1_Mz6RE.js";import{s as Yn,r as ne,_ as et,a as nt}from"./Waveform.vue_vue_type_script_setup_true_lang-DPfUVO4Q.js";const tt={class:"transport-levels","aria-hidden":"true"},at=_e({__name:"TransportMeter",props:{samples:{},position:{},rate:{}},setup(e){const n=e,{reduced:a}=rn(),l=R(()=>{if(!n.samples)return[3,3,3,3,3];if(a.value)return[5,10,16,9,5];const i=Math.round(n.rate*.02),o=Math.round(n.position*n.rate),f=[];for(let u=o-i*5;u<o;u+=i){let p=0;for(let r=Math.max(0,u);r<Math.min(u+i,n.samples.length);r++)p+=n.samples[r]**2;const c=10*Math.log10(p/i+1e-10);f.push(Math.max(3,Math.min(20,(c+60)*.4)))}return f});return(i,o)=>(F(),C("span",tt,[(F(!0),C(j,null,me(l.value,(f,u)=>(F(),C("i",{key:u,style:re({height:f+"px"})},null,4))),128))]))}});function st(){let e,n;try{const a=W.activeIsa();return e=a[0],n=a[1],Ce(a[0],a[1])}finally{W.__wbindgen_free(e,n,1)}}function rt(e,n,a,l,i){const o=fn(e,W.__wbindgen_malloc),f=ge,u=W.denoiseBuffer(o,f,n,a,l,i);var p=mn(u[0],u[1]).slice();return W.__wbindgen_free(u[0],u[1]*4,4),p}function ot(e,n,a,l){const i=fn(e,W.__wbindgen_malloc),o=ge,f=ut(l,W.__wbindgen_malloc),u=ge,p=W.denoiseHushBuffer(i,o,n,a,f,u);if(p[3])throw dt(p[2]);var c=mn(p[0],p[1]).slice();return W.__wbindgen_free(p[0],p[1]*4,4),c}function it(){let e,n;try{const a=W.version();return e=a[0],n=a[1],Ce(a[0],a[1])}finally{W.__wbindgen_free(e,n,1)}}function lt(){return{__proto__:null,"./nnnoiseless_bg.js":{__proto__:null,__wbg___wbindgen_is_function_1ff95bcc5517c252:function(n){return typeof n=="function"},__wbg___wbindgen_is_object_a27215656b807791:function(n){const a=n;return typeof a=="object"&&a!==null},__wbg___wbindgen_is_string_ea5e6cc2e4141dfe:function(n){return typeof n=="string"},__wbg___wbindgen_is_undefined_c05833b95a3cf397:function(n){return n===void 0},__wbg___wbindgen_throw_344f42d3211c4765:function(n,a){throw new Error(Ce(n,a))},__wbg_call_a6e5c5dce5018821:function(){return Me(function(n,a,l){return n.call(a,l)},arguments)},__wbg_crypto_38df2bab126b63dc:function(n){return n.crypto},__wbg_getRandomValues_c44a50d8cfdaebeb:function(){return Me(function(n,a){n.getRandomValues(a)},arguments)},__wbg_length_1f0964f4a5e2c6d8:function(n){return n.length},__wbg_msCrypto_bd5a034af96bcba6:function(n){return n.msCrypto},__wbg_new_with_length_e6785c33c8e4cce8:function(n){return new Uint8Array(n>>>0)},__wbg_node_84ea875411254db1:function(n){return n.node},__wbg_process_44c7a14e11e9f69e:function(n){return n.process},__wbg_prototypesetcall_4770620bbe4688a0:function(n,a,l){Uint8Array.prototype.set.call(Ze(n,a),l)},__wbg_randomFillSync_6c25eac9869eb53c:function(){return Me(function(n,a){n.randomFillSync(a)},arguments)},__wbg_require_b4edbdcf3e2a1ef0:function(){return Me(function(){return module.require},arguments)},__wbg_static_accessor_GLOBAL_4ef717fb391d88b7:function(){const n=typeof global>"u"?null:global;return Ae(n)?0:fe(n)},__wbg_static_accessor_GLOBAL_THIS_8d1badc68b5a74f4:function(){const n=typeof globalThis>"u"?null:globalThis;return Ae(n)?0:fe(n)},__wbg_static_accessor_SELF_146583524fe1469b:function(){const n=typeof self>"u"?null:self;return Ae(n)?0:fe(n)},__wbg_static_accessor_WINDOW_f2829a2234d7819e:function(){const n=typeof window>"u"?null:window;return Ae(n)?0:fe(n)},__wbg_subarray_3ed232c8a6baee09:function(n,a,l){return n.subarray(a>>>0,l>>>0)},__wbg_versions_276b2795b1c6a219:function(n){return n.versions},__wbindgen_cast_0000000000000001:function(n,a){return Ze(n,a)},__wbindgen_cast_0000000000000002:function(n,a){return Ce(n,a)},__wbindgen_init_externref_table:function(){const n=W.__wbindgen_externrefs,a=n.grow(4);n.set(0,void 0),n.set(a+0,void 0),n.set(a+1,null),n.set(a+2,!0),n.set(a+3,!1)}}}}typeof FinalizationRegistry>"u"||new FinalizationRegistry(e=>W.__wbg_denoiser_free(e,1));typeof FinalizationRegistry>"u"||new FinalizationRegistry(e=>W.__wbg_hushdenoiser_free(e,1));function fe(e){const n=W.__externref_table_alloc();return W.__wbindgen_externrefs.set(n,e),n}function mn(e,n){return e=e>>>0,pn().subarray(e/4,e/4+n)}function Ze(e,n){return e=e>>>0,ze().subarray(e/1,e/1+n)}let he=null;function pn(){return(he===null||he.byteLength===0)&&(he=new Float32Array(W.memory.buffer)),he}function Ce(e,n){return mt(e>>>0,n)}let be=null;function ze(){return(be===null||be.byteLength===0)&&(be=new Uint8Array(W.memory.buffer)),be}function Me(e,n){try{return e.apply(this,n)}catch(a){const l=fe(a);W.__wbindgen_exn_store(l)}}function Ae(e){return e==null}function ut(e,n){const a=n(e.length*1,1)>>>0;return ze().set(e,a/1),ge=e.length,a}function fn(e,n){const a=n(e.length*4,4)>>>0;return pn().set(e,a/4),ge=e.length,a}function dt(e){const n=W.__wbindgen_externrefs.get(e);return W.__externref_table_dealloc(e),n}let Te=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0});Te.decode();const ct=2146435072;let $e=0;function mt(e,n){return $e+=n,$e>=ct&&(Te=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0}),Te.decode(),$e=n),Te.decode(ze().subarray(e,e+n))}let ge=0,W;function pt(e,n){return W=e.exports,he=null,be=null,W.__wbindgen_start(),W}async function ft(e,n){if(typeof Response=="function"&&e instanceof Response){if(typeof WebAssembly.instantiateStreaming=="function")try{return await WebAssembly.instantiateStreaming(e,n)}catch(i){if(e.ok&&a(e.type)&&e.headers.get("Content-Type")!=="application/wasm")console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n",i);else throw i}const l=await e.arrayBuffer();return await WebAssembly.instantiate(l,n)}else{const l=await WebAssembly.instantiate(e,n);return l instanceof WebAssembly.Instance?{instance:l,module:e}:l}function a(l){switch(l){case"basic":case"cors":case"default":return!0}return!1}}async function ht(e){if(W!==void 0)return W;e!==void 0&&(Object.getPrototypeOf(e)===Object.prototype?{module_or_path:e}=e:console.warn("using deprecated parameters for the initialization function; pass a single object instead")),e===void 0&&(e=new URL(""+new URL("nnnoiseless_bg-C4S40Mrx.wasm",import.meta.url).href,import.meta.url));const n=lt();(typeof e=="string"||typeof Request=="function"&&e instanceof Request||typeof URL=="function"&&e instanceof URL)&&(e=fetch(e));const{instance:a,module:l}=await ft(await e,n);return pt(a)}function Je(e){return Math.floor(e/60)+":"+String(Math.floor(e%60)).padStart(2,"0")}function bt(e,n,a){const{reduced:l}=rn(),i=new WeakMap,o=B(0),f=B(1),u=B(1),p=B();let c,r,g,x=0,y=0,w=0,M=0;function A(){return g?g.context.currentTime-x:o.value}function k(E=0){M++,cancelAnimationFrame(y),clearTimeout(w),g&&(g.onended=null,g.stop(),g.disconnect(),g=void 0),p.value=void 0,o.value=Math.max(0,Math.min(E,f.value))}function h(E,U=0){f.value=E,k(U)}async function v(E){const U=E===p.value;k(A());const G=E==="noise"?a.value:E==="before"?e.value?.samples:n.value;if(U||!e.value||!G?.length)return;const{sampleRate:le}=e.value,X=M,H=c??=new AudioContext;if(await H.resume(),X!==M)return;let T=i.get(G);T||(T=H.createBuffer(1,G.length,le),T.getChannelData(0).set(G),i.set(G,T)),r||(r=H.createGain(),r.connect(H.destination)),r.gain.cancelScheduledValues(H.currentTime),r.gain.value=u.value*(e.value.monitorGain??1);const D=H.createBufferSource();D.buffer=T,D.connect(r),D.onended=()=>{D===g&&k()},o.value>=T.duration&&(o.value=0),x=H.currentTime-o.value,D.start(0,o.value),g=D,p.value=E;function N(){o.value=Math.min(f.value,A()),l.value?w=window.setTimeout(N,250):y=requestAnimationFrame(N)}N()}function $(E){const U=p.value;k(E),U&&v(U)}function L(E){u.value=Math.max(0,Math.min(1,E)),r&&c&&r.gain.setTargetAtTime(u.value*(e.value?.monitorGain??1),c.currentTime,.03)}return Ee(()=>{k(),c&&c.state!=="closed"&&c.close()}),{position:o,duration:f,volume:u,activeTrack:p,stopPlayback:k,resetTimeline:h,play:v,seek:$,setVolume:L}}const pe=48e3,Se=2*Math.PI;function gt(e,n,a){const l=new Float32Array(n),i=()=>(a=Math.imul(a,1664525)+1013904223>>>0,a/4294967296);let o=0,f=0;for(let u=0;u<n;u++){const p=u/pe,c=2*i()-1;switch(o+=.025*(c-o),f+=.35*(c-f),e){case"fan":l[u]=o+.32*f+.12*Math.sin(Se*120*p)+.035*Math.sin(Se*240*p);break;case"traffic":{const r=p%3.8-1.9,g=1/(1+3*r*r),x=Math.sin(Se*(94*p-5*r*r));l[u]=(.35+g)*o+g*(.084*x+.22*f);break}case"rain":l[u]=.27*f+.13*c;break;case"typing":l[u]=.04*o;break}}if(e==="typing"||e==="rain"){const u=e==="rain",p=u?.008:.17;let c=Math.floor(pe*p);for(;c<n;){const r=u?1100+i()*3600:350+i()*900,g=.35+.65*i(),x=u?.002:.006;for(let y=0;y<x*6*pe&&c+y<n;y++){const w=y/pe,M=Math.sin(Se*r*w)+(u?.2:.8)*(2*i()-1);l[c+y]+=g*Math.exp(-w/x)*M}c+=Math.round(pe*p*(.35+1.6*i()))}}return l}const hn=["fan","typing","rain","traffic","clean"],Qe=731;function _t({scene:e,seed:n,renderer:a}){if(a!=="recorded")return[];switch(e){case"fan":return[n%2?"desk":"laptop"];case"rain":return[n%2?"shower":"window","drop","drip"];case"typing":return["key","switch","space","return"];case"traffic":return["road",n%2?"pass":"engine","brake"];case"clean":return[]}}function Be(e,n,a){const l=n*48,i=e.length-l;let o=a*i;return(f=1)=>{const u=Math.floor(o),p=o-u,c=g=>e[g]*(1-p)+(e[g+1]??e[l])*p;let r=c(u+l);if(u>=i-l){const g=u-(i-l),x=(g+p)/l*Math.PI/2;r=r*Math.cos(x)+c(g)*Math.sin(x)}return o=(o+f)%i,r}}function vt(e,n,a){let l=n.seed;const i=()=>(l=Math.imul(l,1664525)+1013904223>>>0,l/4294967296),o=new Float32Array(e),f=e/ne,u=n.seed%2;function p(c,r,g,x=1,y=0){const w=Math.round(r*ne);for(let M=Math.max(0,-w);M+w<e&&M*x<c.length-1;M++){const A=M*x,k=Math.floor(A),h=y?Math.min(1,A/y,(c.length-1-A)/y):1;o[w+M]+=h*g*(c[k]+(c[k+1]-c[k])*(A-k))}}if(n.scene==="fan"){const c=Be(u?a.desk:a.laptop,450,i());for(let r=0;r<e;r++)o[r]=c()}else if(n.scene==="typing"){let c=n.seed;for(let g=0;g<e;g++)c=Math.imul(c,22695477)+1>>>0,o[g]=(c/4294967296-.5)*.001;let r=.045;for(;r<f;){const g=3+Math.floor(i()*(u?10:6));for(let x=0;x<g&&r<f;x++){const y=x===g-1?i()<.35?"return":"space":i()<(u?.75:.25)?"key":"switch",w=a[y],M=Math.floor(w.length*.46),A=.9+.21*i(),k=.5+.5*i();p(w.subarray(0,M),r,k,A,ne*.002),p(w.subarray(M),r+.032+i()*.054,k*.86,A,ne*.002),r+=(u?.076:.11)+.096*i()}r+=.19+.48*i()}}else if(n.scene==="rain"){const c=Be(u?a.shower:a.window,600,i());for(let r=0;r<e;r++)o[r]=c()*(.88+.12*Math.sin(r/ne*1.5));for(let r=i()*.2;r<f;r+=(.07+i()*.28)*(1+.5*Math.sin(r)))p(i()<.5?a.drip:a.drop,r,(u?.32:.65)*(.35+i()),.75+i()*.55)}else if(n.scene==="traffic"){const c=Be(a.road,650,i());for(let r=0;r<e;r++)o[r]=c()*.42;for(let r=-.72+i()*.8;r<f;r+=(u?3.4:6)+i()*1.6)p(u?a.pass:a.engine,r,.69+i()*.25,.9+.2*i()),i()<.5&&p(a.brake,r+(u?2.45:4.9),.21,.87+i()*.2)}return o}function yt(e,n){const a=[],l=ne/50;let i=0;for(let r=0;r<e.length;r+=l){let g=0,x=0;const y=Math.min(e.length,r+l);for(let M=r;M<y;M++)g+=e[M]**2,x+=n[M]**2;const w=g/(y-r);i=Math.max(i,w),a.push({voice:g,background:x,power:w,size:y-r})}const o=Math.max(1e-7,i*10**-3.5);let f=0,u=0,p=0,c=0;for(const r of a)r.power>=o?(f+=r.voice,u+=r.background):(p+=r.background,c+=r.size);return{voice:f,background:u,pauseRms:c?Math.sqrt(p/c):null}}function wt(e,n,a){const{scene:l,seed:i,snr:o,renderer:f}=n,u={samples:e,noise:null,gain:1,noiseGain:0,achieved:null,peak:0};if(l==="clean"||!e.length)return u;const p=f==="legacy",c=f==="recorded"?vt(e.length,n,a):(p?gt:Yn)(l,e.length,i),r=yt(e,c);if(!r.voice||!r.background)return u;const g=$=>$.reduce((L,E)=>L+E*E,0),x=p?g(e)/g(c):r.voice/r.background,y=Math.sqrt(x)*10**(-o/20),w=new Float32Array(e.length);let M=0,A=0;for(let $=0;$<w.length;$++){const L=c[$]*y;w[$]=e[$]+L,M=Math.max(M,Math.abs(w[$])),A=Math.max(A,Math.abs(L))}const k=p?M:Math.max(M,A),h=k>.95?.95/k:1;for(let $=0;$<w.length;$++)w[$]*=h,c[$]*=y*h;const v=10*Math.log10(r.voice/(r.background*y**2));return{samples:w,noise:c,gain:h,noiseGain:y,achieved:v,peak:M*h}}const kt=[{id:"en-us",language:"English (US)",voice:"Heart",model:"Kokoro 82M",text:"The coffee shop on the corner just opened. Want to grab a table by the window before it gets busy?"},{id:"es",language:"Español",voice:"Alex",model:"Kokoro 82M",text:"Acabo de llegar a la estación. Te espero junto a la entrada principal, donde venden flores."},{id:"pt-br",language:"Português (Brasil)",voice:"Dora",model:"Kokoro 82M",text:"Hoje eu acordei bem cedo e fui caminhar na praia. O sol estava nascendo atrás das montanhas."},{id:"fr",language:"Français",voice:"Siwis",model:"Kokoro 82M",text:"Il reste encore un peu de temps avant le concert. On peut faire un tour dans le quartier si tu veux."},{id:"it",language:"Italiano",voice:"Nicola",model:"Kokoro 82M",text:"Ho preparato la cena per tutti. Se passi dal mercato, puoi prendere del pane fresco e qualche pomodoro?"},{id:"ja",language:"日本語",voice:"Alpha",model:"Kokoro 82M",text:"明日は天気がよさそうですね。少し早く起きて、海まで散歩に行きませんか。"},{id:"zh",language:"普通话",voice:"Xiaobei",model:"Kokoro 82M",text:"我在公园里发现了一条小路，沿着小路一直走，就能看到一座漂亮的小桥。"},{id:"hi",language:"हिन्दी",voice:"Omega",model:"Kokoro 82M",text:"आज मेरे भाई का जन्मदिन है। हम सब मिलकर उसके लिए गाना गाने वाले हैं।"},{id:"en-gb",language:"English (UK)",voice:"George",model:"Kokoro 82M",text:"The train leaves in about twenty minutes. We've got just enough time to pick up the tickets and find our platform."}],xt=[{id:"es-mx",language:"Español (México)",voice:"Regina",text:"¿Me escuchas bien? Estoy saliendo de la oficina. Si quieres, nos vemos en la cafetería de siempre."},{id:"es-es",language:"Español (España)",voice:"Iker",text:"¿Te acuerdas de aquel viaje a la montaña? Salimos muy temprano y vimos amanecer desde el tren."},{id:"de",language:"Deutsch",voice:"Anton",text:"Der Bus kommt in fünf Minuten. Wenn wir uns beeilen, schaffen wir es noch rechtzeitig zum Bahnhof."},{id:"demo",language:"English",voice:"Phonon",text:"Can you hear the fan in the background? Switch between the two tracks, and listen to the quiet spaces between my words."}],Mt=-17.1,At=-20,St=-16.8,Tt=-18.2,Ft=-18,Ct=-17.6,Et=-14.3,Rt=-20.3,Dt=-17.2,Wt=-19.2,$t=-17.6,Bt={de:Mt,"en-gb":-17.4,"en-us":-17.6,es:At,"f1-ja":-18.6,fr:St,imogen:Tt,it:Ft,ja:Ct,meilin:Et,"pt-br":-19,"reverb-de":-18.6,"reverb-es":-18.6,"reverb-fr":-17.4,"reverb-it":-20.2,savannah:Rt,thiago:Dt,ximena:Wt,zh:$t},Lt=[{id:"es-call",lang:"es",language:"Español",voice:"Ximena",engine:"zonos",title:"Videollamada",text:"Perdona por el ruido, estoy trabajando desde casa. ¿Puedes ver mi pantalla?"},{id:"es-stream",lang:"es-mx",language:"Español (México)",voice:"Regina",engine:"phonon",title:"Streaming",text:"Muchísimas gracias por la suscripción. Ahora sí, vamos a probar si esto funciona."},{id:"es-game",lang:"es-es",language:"Español (España)",voice:"Iker",engine:"phonon",title:"Gaming",text:"Espera, espera… tengo a dos detrás. Cúbreme mientras recargo."},{id:"es-street",lang:"es-mx",language:"Español (México)",voice:"Regina",engine:"phonon",title:"En la calle",text:"Acabo de salir del metro. Dame cinco minutos y llego."}],Nt=[{id:"savannah",script:"en-us",voice:"Savannah",engine:"zonos",primary:!0},{id:"imogen",script:"en-gb",voice:"Imogen",engine:"zonos",primary:!0},{id:"ximena",script:"es",voice:"Ximena",engine:"zonos",primary:!0},{id:"meilin",script:"zh",voice:"Meilin",engine:"zonos",primary:!0},{id:"thiago",script:"pt-br",voice:"Thiago",engine:"zonos",primary:!1},{id:"reverb-it",script:"it",voice:"Expressive",engine:"reverb",primary:!0},{id:"reverb-fr",script:"fr",voice:"Standard",engine:"reverb",primary:!1},{id:"reverb-es",script:"es",voice:"Standard 1",engine:"reverb",primary:!1},{id:"reverb-de",script:"de",voice:"Standard",engine:"reverb",primary:!1},{id:"f1-ja",script:"ja",voice:"F1",engine:"supertonic",primary:!0}],bn={kokoro:{model:"Kokoro 82M",repo:"hexgrad/Kokoro-82M"},phonon:{model:"Gradium Phonon 40M",repo:"melser/phonon-40m-multilingual-onnx"},zonos:{model:"ZONOS3-Mini",repo:"melser/ZONOS3-Mini-onnx"},reverb:{model:"Reverb TTS",repo:"melser/Reverb-TTS-onnx"},supertonic:{model:"Supertonic 3",repo:"Supertone/supertonic-3"}},Ot=[...kt.map(e=>({...e,engine:"kokoro"})),...xt.map(e=>({...e,engine:"phonon"}))],Ut=Ot.flatMap(({id:e,language:n,text:a,voice:l,engine:i})=>{const o=Nt.filter(u=>u.script===e);return[{id:e,voice:l,engine:i,primary:!o.some(u=>u.primary)},...o].sort((u,p)=>Number(p.primary)-Number(u.primary)).map(u=>({...u,...bn[u.engine],script:e,language:n,text:a,lang:e==="demo"?"en":e}))}),K=[...Ut.map(e=>({...e,title:""})),...Lt.map(e=>({...e,...bn[e.engine],primary:!0,script:e.id}))],Le=Bt;function zt(e){if(!Object.hasOwn(Le,e))return 1;const n=K.find(l=>l.id===e)?.script,a=K.filter(l=>l.script===n).map(l=>Le[l.id]).filter(Number.isFinite);return 10**((Math.min(...a)-Le[e])/20)}function Pt(e,n){const a=K.find(l=>l.id===e);if(a)return a;for(const l of n){const i=l.toLowerCase(),o=K.find(f=>f.script===i)??K.find(f=>f.lang.split("-")[0]===i.split("-")[0]);if(o)return o}return K[0]}async function Ye(e){const n=await new OfflineAudioContext(1,1,ne).decodeAudioData(e),a=new Float32Array(n.length);for(let l=0;l<n.numberOfChannels;l++){const i=n.getChannelData(l);for(let o=0;o<i.length;o++)a[o]+=i[o]/n.numberOfChannels}return a}function jt(e){const n=new URLSearchParams(location.search),a=B(Pt(n.get("voice"),navigator.languages).id),l=R(()=>K.find(T=>T.id===a.value)??K[0]),i=B(hn.find(T=>T===n.get("scene"))??"fan"),o=Number(n.get("snr")||"6"),f=B(o>=-6&&o<=24?Math.round(o*2)/2:6),u=Number(n.get("seed")||Qe),p=B(Number.isInteger(u)&&u>=1&&u<=999999?u:Qe),c=n.get("mix"),r=B(c==="legacy"||c==="synthetic"?c:"recorded"),g=B(!1),x=oe(null),y=B(null),w=oe(),M=oe(null),A=oe(null),k=B("loading"),h=oe({type:"starting"}),v=bt(M,A,x),$=new Map;let L,E,U="";function G(){if(w.value)return;const T=new URL(location.href);T.searchParams.set("voice",a.value),T.searchParams.set("scene",i.value),T.searchParams.set("snr",String(f.value)),T.searchParams.set("seed",String(p.value)),T.searchParams.set("mix",g.value?"synthetic":r.value),history.replaceState(history.state,"",T)}async function le(T,D){const N=$.get(T);if(N)return N;const O=await fetch(new URL(T,document.baseURI),{signal:D});if(!O.ok)throw new Error("Sample unavailable");const P=await Ye(await O.arrayBuffer());return D.throwIfAborted(),$.set(T,P),P}async function X(){L?.abort(),E?.abort();const T=L=new AbortController,{signal:D}=T,N=w.value,O=l.value.id,P=!N&&U===O?v.position.value:0;v.stopPlayback(P),k.value="decoding",h.value={type:"idle"},M.value=A.value=x.value=null,y.value=null,g.value=!1;const Q={scene:i.value,snr:f.value,seed:p.value,renderer:r.value};try{const Y=N?await Ye(await N.arrayBuffer()):await le(`audio/${O}.wav`,D);if(D.aborted)return;let I=Y;if(!N){const Z={};try{await Promise.all(_t(Q).map(async J=>{Z[J]=await le(`noise/${J}.flac`,D)}))}catch{if(D.aborted)return;g.value=!0,Q.renderer="synthetic"}if(D.aborted)return;const V=wt(Y,Q,Z);I=V.samples,x.value=V.noise,y.value=V.achieved,G()}M.value={samples:I,sampleRate:ne,monitorGain:N?1:zt(O)},U=N?"":O,k.value="ready",v.resetTimeline(I.length/ne,P),H()}catch(Y){if(D.aborted)return;k.value="unavailable",h.value={type:N?"decodeFailed":"sampleUnavailable"},console.warn(dn(Y))}}async function H(){if(!M.value)return;E?.abort(),E=new AbortController;const{signal:T}=E;v.stopPlayback(v.position.value);const{samples:D,sampleRate:N}=M.value,{backend:O,attenuationDb:P,vadThreshold:Q,lookahead:Y}=e;A.value=null,O!=="rnnoise"&&(h.value={type:"loadingModel",engine:O});try{let I;if(O==="rnnoise"||O==="hush"){const V=O==="hush"?await cn(O):null;if(T.aborted)return;const J=performance.now();A.value=V?ot(D,N,P,V):rt(D,N,P,Q,Y),I=performance.now()-J}else{const V=ve=>{T.aborted||(h.value={type:"processing",percent:ve})},J=O==="voice-isolator"?await Rn(D,T,V):await qn(O,D,T,V);if(T.aborted)return;A.value=J.output,I=J.elapsed}const Z=D.length/N*1e3/Math.max(.1,I);h.value={type:"processed",elapsed:I,speed:Z}}catch(I){T.aborted||(h.value={type:"processingFailed",error:I})}}return ie([a,i,f,p,r,w],()=>{X()}),ie(e,()=>{H()}),Ee(()=>{L?.abort(),E?.abort()}),{voiceId:a,voice:l,scene:i,level:f,seed:p,renderer:r,noise:x,achieved:y,fallback:g,localFile:w,clip:M,denoised:A,clipStatus:k,processStatus:h,loadClip:X,...v}}const en={"Isolator busy":"isolatorBusy","Isolator duration":"isolatorDuration","Cannot start ONNX Runtime":"onnxStartup","Inference fell behind. Try FastEnhancer tiny or RNNoise.":"inferenceBehind","Unexpected FastEnhancer input":"unexpectedEnhancerInput","Invalid model output":"invalidModelOutput"};function Ne(e){if(e instanceof Gn)return m("studio.diagnostics.downloadModel",{file:e.file});const n=dn(e);return Object.hasOwn(en,n)?m(`studio.diagnostics.${en[n]}`):n}const Ht=`(() => {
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
`,It=`let wasm_bindgen = (function(exports) {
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
`,Vt=""+new URL("nnnoiseless_bg-C4S40Mrx.wasm",import.meta.url).href,qt=48e3,Gt=16e3,Kt=`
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
`;async function Xt(e){const n=new Blob([Kt,It,`
`,Ht],{type:"application/javascript"}),a=URL.createObjectURL(n);try{await e.audioWorklet.addModule(a)}finally{URL.revokeObjectURL(a)}}function Zt(e){const n=B("idle"),a=B(0),l=B(!1),i=oe();let o;function f(){const p=o;if(o=void 0,p){const{ctx:c,stream:r,node:g,source:x,worker:y}=p;y?.terminate(),g&&(g.port.onmessage=null,g.port.close(),g.disconnect()),x?.disconnect(),r?.getTracks().forEach(w=>w.stop()),c&&c.state!=="closed"&&c.close()}n.value="idle",a.value=0}async function u(){const{backend:p}=e;if(o||p==="voice-isolator")return;const c={};o=c,i.value=void 0,n.value="starting";function r(g){o===c&&(f(),i.value={type:"unavailable",error:g})}try{const g=p==="rnnoise"?void 0:await cn(p);if(o!==c)return;const x=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1}});if(o!==c){x.getTracks().forEach(A=>A.stop());return}c.stream=x;const y=c.ctx=new AudioContext({sampleRate:p==="hush"?Gt:qt});if(await y.resume(),o!==c||(await Xt(y),o!==c))return;const w=c.node=new AudioWorkletNode(y,"nnnoiseless-denoiser",{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]});if(w.port.onmessage=({data:A})=>{o===c&&(A.type==="vad"?a.value=Math.max(0,Math.min(1,A.value)):A.type==="ready"?n.value="running":A.type==="error"&&r(A.message))},p==="rnnoise"||p==="hush"){const A=await(await fetch(Vt)).arrayBuffer();if(o!==c)return;const k=await WebAssembly.compile(A);if(o!==c)return;w.port.postMessage({type:"init",module:k,backend:p,modelBytes:g,attenuationDb:e.attenuationDb,vadThreshold:e.vadThreshold})}else{const A=c.worker=Kn();A.onerror=v=>r(v.message||"Cannot start ONNX Runtime"),A.onmessage=({data:v})=>r(v.error);const{port1:k,port2:h}=new MessageChannel;w.port.postMessage({type:"enhancer",port:k},[k]),A.postMessage({bytes:g,port:h},[h])}(c.source=y.createMediaStreamSource(x)).connect(w),w.connect(y.destination),w.port.postMessage({type:"bypass",value:l.value})}catch(g){r(g)}}return ie(()=>e.backend,()=>{o&&(f(),i.value={type:"backendChanged"})}),ie([()=>e.attenuationDb,()=>e.vadThreshold],([p,c])=>{const r=o?.node?.port;r?.postMessage({type:"attenuation",value:p}),r?.postMessage({type:"vadThreshold",value:c})}),ie(l,p=>{o?.node?.port.postMessage({type:"bypass",value:p})}),Ee(f),{micStatus:n,micError:i,meter:a,bypass:l,startMic:u,stopMic:f}}const Jt=["aria-pressed","title"],Qt=_e({__name:"EnginePicker",props:Oe({disabled:{type:Boolean}},{modelValue:{required:!0},modelModifiers:{}}),emits:["update:modelValue"],setup(e){const n=ce(e,"modelValue"),a=B(!1),l=R(()=>(tn?[...Ue.wasm,Pn]:[...Ue.wasm]).map(f=>{const u=ln(f),p=u==="rnnoise"||u==="hush",c=f.comparisonOnly?"ONNX Runtime · CPU":p?"WebAssembly":"FastEnhancer · ONNX",r=p||f.comparisonOnly?f.name:u,g=u==="hush"?"16 kHz":"48 kHz";return{value:u,order:p?0:f.comparisonOnly?2:1,size:f.mb,color:Hn(f),badge:jn(f),label:r+(u==="tono9"?" ★":""),group:a.value?void 0:c,detail:[a.value?c:"",g,m("frontier.delay",{value:f.latency})].filter(Boolean).join(" · "),keywords:[c,f.name,g,f.params].join(" ")}}).sort((f,u)=>!a.value&&f.order!==u.order?f.order-u.order:f.size-u.size));return(i,o)=>(F(),nn(on,{id:"ctl-backend",modelValue:n.value,"onUpdate:modelValue":o[1]||(o[1]=f=>n.value=f),label:s(m)("studio.settings.engine"),options:l.value,disabled:e.disabled},{tools:Dn(()=>[t("button",{type:"button",class:"size-order","aria-pressed":a.value,title:s(m)("frontier.metrics.mb"),onClick:o[0]||(o[0]=f=>a.value=!a.value)},[o[2]||(o[2]=t("svg",{viewBox:"0 0 20 20","aria-hidden":"true"},[t("path",{d:"M5 3v14m-3-3 3 3 3-3m2-10h2m-2 5h5m-5 5h8"})],-1)),z(" "+_(s(m)("frontier.table.size")),1)],8,Jt)]),_:1},8,["modelValue","label","options","disabled"]))}}),Yt=un(Qt,[["__scopeId","data-v-d68abd85"]]),ea={viewBox:"0 0 54 40",class:"scene-icon","aria-hidden":"true"},na={class:"blades"},ta=["transform"],aa={key:4,class:"silence"},sa=_e({__name:"SceneIcon",props:{scene:{}},setup(e){return(n,a)=>(F(),C("svg",ea,[e.scene==="fan"?(F(),C(j,{key:0},[a[1]||(a[1]=t("path",{d:"M24 29 22 35h10l-2-6M17 36h20"},null,-1)),a[2]||(a[2]=t("circle",{cx:"27",cy:"17",r:"14.5"},null,-1)),t("g",na,[(F(),C(j,null,me([0,120,240],l=>t("path",{key:l,transform:"rotate("+l+" 27 17)",d:"M26 16C22 11 24 4 30 6S37 14 28 17Z",class:"paint"},null,8,ta)),64)),a[0]||(a[0]=t("circle",{cx:"27",cy:"17",r:"2",fill:"currentColor"},null,-1))])],64)):e.scene==="typing"?(F(),C(j,{key:1},[a[3]||(a[3]=Ke('<path d="M21 10V7c0-6 12 1 12-5M4 30v2a2 2 0 0 0 2 2h42a2 2 0 0 0 2-2v-2" data-v-efb80389></path><rect x="4" y="10" width="46" height="21" rx="3" data-v-efb80389></rect><g class="keys" data-v-efb80389><path d="M9 15h2m4 0h2m4 0h2m4 0h2m4 0h2m4 0h5M9 20h5m4 0h2m4 0h2m4 0h2m4 0h2m4 0h2M9 25h4m27 0h5" data-v-efb80389></path><rect class="paint" x="17" y="24" width="19" height="3" rx="1" data-v-efb80389></rect></g>',3))],64)):e.scene==="rain"?(F(),C(j,{key:2},[a[4]||(a[4]=t("path",{d:"M17 22a7 7 0 0 1-1-14 10 10 0 0 1 18 1 6 6 0 0 1 7 2 6 6 0 0 1-1 11Z"},null,-1)),a[5]||(a[5]=t("g",{class:"drops"},[t("path",{d:"m17 26-3 6m10-6-5 10m12-10-3 6m10-6-5 10"})],-1))],64)):e.scene==="traffic"?(F(),C(j,{key:3},[a[6]||(a[6]=Ke('<path d="M2 20h7M5 25h5M2 30h11" data-v-efb80389></path><g class="car" data-v-efb80389><path d="M15 28H12v-7l5-2 5-8h13l7 8 8 2v7h-4m-8 0H24M17 19h25M30 12v7M46 23h3" data-v-efb80389></path><circle class="paint" cx="20" cy="28" r="4" data-v-efb80389></circle><circle class="paint" cx="42" cy="28" r="4" data-v-efb80389></circle></g>',2))],64)):(F(),C("g",aa,[...a[7]||(a[7]=[t("path",{d:"M4 21h8c5 0 5-12 10-12s5 23 10 23 5-11 10-11h8"},null,-1),t("path",{class:"drops",d:"M39 5v9m-4.5-4.5h9M47 13v4m-2-2h4"},null,-1)])]))]))}}),ra=un(sa,[["__scopeId","data-v-efb80389"]]),oa=["aria-label"],ia={class:"source-control"},la={for:"voice"},ua={class:"voice-control"},da=["aria-label","title","disabled"],ca={class:"voice-links"},ma=["disabled","title","aria-label"],pa=["disabled"],fa={role:"status"},ha=["value","aria-label"],ba={class:"scene-bank"},ga={id:"scenes"},_a=["data-scene","aria-pressed","disabled","onClick"],va={class:"scene-actions"},ya=["aria-pressed","disabled"],wa=["disabled"],ka=["disabled"],xa={key:0,class:"fallback",role:"status"},Ma={class:"level-control"},Aa={class:"row"},Sa={for:"level"},Ta={for:"snr"},Fa=["disabled"],Ca=["value"],Ea=["value"],Ra=["disabled","aria-label","aria-valuetext"],Da={class:"measured",id:"actual-snr"},Wa=_e({__name:"SceneMixer",props:Oe({ready:{type:Boolean},fallback:{type:Boolean},achieved:{},engine:{},solo:{type:Boolean},hasNoise:{type:Boolean}},{voice:{required:!0},voiceModifiers:{},scene:{required:!0},sceneModifiers:{},level:{required:!0},levelModifiers:{},seed:{required:!0},seedModifiers:{},renderer:{required:!0},rendererModifiers:{}}),emits:Oe(["preview","retry"],["update:voice","update:scene","update:level","update:seed","update:renderer"]),setup(e){const n=R(()=>{const k=new Intl.DisplayNames(Xe.value,{type:"language"});return[...K].sort((h,v)=>+!!h.title-+!!v.title||h.language.localeCompare(v.language,Xe.value)).map(({id:h,language:v,voice:$,model:L,lang:E,title:U})=>({value:h,label:(U||v)+" · "+$,lang:E,group:U?v.split(" (")[0]:void 0,detail:L+" · "+E.toUpperCase(),keywords:v+" "+k.of(E)}))}),a=ce(e,"voice"),l=R(()=>{const k=K.find(v=>v.id===a.value),h=K.filter(v=>v.script===k?.script);if(k&&h.length>1)return h[(h.indexOf(k)+1)%h.length]}),i=ce(e,"scene"),o=ce(e,"level"),f=ce(e,"seed"),u=ce(e,"renderer"),p=e;function c(){const k=n.value,h=k.findIndex(v=>v.value===a.value);a.value=k[(h+1)%k.length].value}const r=B(o.value),g=[{value:15,label:"light"},{value:6,label:"medium"},{value:0,label:"heavy"}],x=R(()=>i.value==="clean"),y=B(""),w=B(!1),M=k=>se(k,{maximumFractionDigits:1,signDisplay:"exceptZero"})+" dB";ie(o,k=>{r.value=k}),ie([a,i,o,u,f,()=>p.engine,()=>p.fallback],()=>{w.value=!1,y.value=""});async function A(){const k=new URLSearchParams({voice:a.value,scene:i.value,seed:String(f.value),snr:String(o.value),mix:p.fallback?"synthetic":u.value,engine:p.engine}),h=sn("./index.html?"+k);try{await navigator.clipboard.writeText(h),w.value=!0}catch{y.value=h}}return(k,h)=>(F(),C("section",{id:"library",class:"library","aria-label":s(m)("studio.library.label")},[t("div",ia,[t("label",la,_(s(m)("studio.library.voice")),1),t("div",ua,[te(on,{id:"voice",modelValue:a.value,"onUpdate:modelValue":h[0]||(h[0]=v=>a.value=v),label:s(m)("studio.library.voice"),disabled:!e.ready,options:n.value},null,8,["modelValue","label","disabled","options"]),t("button",{id:"btn-demo",type:"button","aria-label":s(m)("studio.nextVoice"),title:s(m)("studio.nextVoice"),disabled:!e.ready,onClick:c},[...h[9]||(h[9]=[t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M4 12h15m-6-6 6 6-6 6"})],-1)])],8,da)]),t("div",ca,[l.value?(F(),C("button",{key:0,id:"same-script",class:"link-button",type:"button",disabled:!e.ready,title:s(m)("studio.sameScript",{voice:l.value.voice}),"aria-label":s(m)("studio.sameScript",{voice:l.value.voice}),onClick:h[1]||(h[1]=v=>a.value=l.value.id)},[h[10]||(h[10]=t("span",{"aria-hidden":"true"},"⇄",-1)),z(" "+_(l.value.voice),1)],8,ma)):q("",!0),t("button",{id:"share",class:"link-button",type:"button",disabled:!e.ready,onClick:A},[h[11]||(h[11]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"m9 15 6-6m-4-3 2-2a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l3-3"})],-1)),t("span",fa,_(s(m)(w.value?"studio.mixer.copied":"studio.mixer.share")),1)],8,pa)]),y.value?(F(),C("input",{key:0,value:y.value,readonly:"","aria-label":s(m)("studio.mixer.share"),onFocus:h[2]||(h[2]=v=>v.target.select())},null,40,ha)):q("",!0)]),t("fieldset",ba,[t("legend",null,_(s(m)("studio.library.background")),1),t("div",ga,[(F(!0),C(j,null,me(s(hn),v=>(F(),C("button",{key:v,type:"button","data-scene":v,"aria-pressed":v===i.value,disabled:!e.ready,onClick:$=>i.value=v},[te(ra,{scene:v},null,8,["scene"]),t("span",null,_(s(m)("studio.library.scenes."+v)),1)],8,_a))),128))]),t("div",va,[t("button",{id:"solo",class:"link-button",type:"button","aria-pressed":e.solo,disabled:!e.hasNoise,onClick:h[3]||(h[3]=v=>k.$emit("preview"))},[h[12]||(h[12]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M3 9v6h4l5 4V5L7 9H3m13-1q4 4 0 8m3-11q7 7 0 14"})],-1)),z(" "+_(s(m)("studio.mixer.solo")),1)],8,ya),t("button",{class:"link-button",id:"take",type:"button",disabled:x.value||!e.ready,onClick:h[4]||(h[4]=v=>f.value=f.value>=999999?2:f.value+1)},[h[13]||(h[13]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q3 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3"})],-1)),z(" "+_(s(m)("studio.mixer.take")),1)],8,wa),t("button",{id:"renderer",class:"link-button",type:"button",disabled:x.value||!e.ready,onClick:h[5]||(h[5]=v=>e.fallback?k.$emit("retry"):u.value=u.value==="recorded"?"synthetic":"recorded")},_(s(m)(e.fallback?"studio.mixer.retry":u.value==="recorded"?"studio.mixer.legacy":"studio.mixer.recorded")),9,ka)]),e.fallback?(F(),C("p",xa,_(s(m)("studio.mixer.fallback")),1)):q("",!0)]),t("div",Ma,[t("div",Aa,[t("label",Sa,_(s(m)("studio.library.level")),1),t("output",Ta,_(x.value?"—":M(r.value)),1)]),Fe(t("select",{id:"level","onUpdate:modelValue":h[6]||(h[6]=v=>o.value=v),disabled:!e.ready||x.value},[g.some(v=>v.value===o.value)?q("",!0):(F(),C("option",{key:0,value:o.value},_(M(o.value))+" SNR",9,Ca)),(F(),C(j,null,me(g,v=>t("option",{key:v.value,value:v.value},_(s(m)("studio.library.levels."+v.label)),9,Ea)),64))],8,Fa),[[Wn,o.value]]),Fe(t("input",{id:"snr","onUpdate:modelValue":h[7]||(h[7]=v=>r.value=v),disabled:!e.ready||x.value,type:"range",min:"-6",max:"24",step:"0.5","aria-label":s(m)("studio.mixer.snr"),"aria-valuetext":M(r.value),style:re({"--level":(r.value+6)/.3+"%"}),onChange:h[8]||(h[8]=v=>o.value=r.value)},null,44,Ra),[[an,r.value,void 0,{number:!0}]]),t("p",Da,[z(_(s(m)("studio.mixer.measured"))+" ",1),t("b",null,_(e.achieved===null?"—":M(e.achieved)),1)])])],8,oa))}});function $a(e){return e==="rnnoise"||e==="hush"||tn&&e==="voice-isolator"||Xn.some(n=>n===e)}function Ba(){const e=new URLSearchParams(location.search).get("engine"),n=$n({backend:$a(e)?e:"rnnoise",attenuationDb:0,vadThreshold:0,lookahead:0});function a(){n.attenuationDb=n.vadThreshold=n.lookahead=0}return{settings:n,resetSettings:a}}const La={class:"topbar"},Na=["href"],Oa={id:"main"},Ua={class:"intro"},za={class:"actions"},Pa=["disabled"],ja={class:"filebutton primary"},Ha=["aria-label","disabled"],Ia={id:"studio",class:"studio"},Va=["data-playing","aria-label"],qa={class:"clip"},Ga={id:"clip-info",role:"status"},Ka={id:"format"},Xa=["lang","hidden"],Za=["id","aria-label","aria-keyshortcuts","title","data-active","disabled","onClick"],Ja=["title"],Qa={class:"transport"},Ya={class:"volume"},es=["aria-expanded","aria-label"],ns={viewBox:"0 0 24 24","aria-hidden":"true"},ts={key:0,d:"m16 9.5 5 5m0-5-5 5"},as={key:0,d:"M18.5 6.8a7.5 7.5 0 0 1 0 10.4"},ss=["value","aria-label","aria-valuetext"],rs=["aria-label"],os={id:"position"},is=["max","value","disabled","aria-label","aria-valuetext"],ls={id:"duration"},us={class:"results"},ds={id:"process-time",role:"status"},cs=["disabled"],ms={class:"settings","aria-labelledby":"settings-title"},ps={class:"row"},fs={id:"settings-title"},hs=["hidden"],bs={for:"ctl-backend"},gs=["hidden"],_s={id:"model-name"},vs={id:"model-description"},ys={key:0,id:"model-specs"},ws=["href"],ks={class:"result-values"},xs=["hidden"],Ms={class:"row"},As=["for"],Ss=["id","for"],Ts=["id","onUpdate:modelValue","max","step","disabled"],Fs={class:"mic-title"},Cs={id:"mic-title"},Es=["hidden"],Rs={class:"row"},Ds={id:"meter-label"},Ws={id:"vad-value"},$s=["aria-valuenow"],Bs=["hidden"],Ls=["disabled"],Ns=["disabled"],Os=["hidden"],Us={href:"./licenses/models.txt"},zs={id:"badge-version"},Ps={id:"badge-isa"},js=["hidden"],Hs=["href"],Is={href:"./noise/credits.json"},Vs=_e({__name:"Studio",setup(e){Zn(["main","library","studio","microphone"]);const{settings:n,resetSettings:a}=Ba(),{voiceId:l,voice:i,scene:o,level:f,seed:u,renderer:p,noise:c,achieved:r,fallback:g,localFile:x,clip:y,denoised:w,clipStatus:M,processStatus:A,loadClip:k,position:h,duration:v,volume:$,activeTrack:L,stopPlayback:E,play:U,seek:G,setVolume:le}=jt(n),{micStatus:X,micError:H,meter:T,bypass:D,startMic:N,stopMic:O}=Zt(n),P=B("loading"),Q=oe(),Y=B(""),I=B(""),Z=R(()=>P.value==="ready"),V=R(()=>Ue.wasm.find(S=>ln(S)===n.backend)),J=B(new URLSearchParams(location.search).get("engine")===n.backend),ve=R(()=>sn(J.value?"./comparison.html?engine="+n.backend+"#frontier":"./comparison.html#frontier")),ue=R(()=>n.backend==="rnnoise"),ae=R(()=>n.backend==="hush"),ee=R(()=>n.backend==="voice-isolator"),gn=R(()=>ee.value?"Voice Isolator · FP16":ae.value?"Hush · 16 kHz":"FastEnhancer · "+n.backend),_n=R(()=>ee.value?m("studio.settings.isolatorDescription"):ae.value?m("studio.settings.hushDescription"):m(`studio.settings.models.${n.backend}`)),vn=R(()=>m(ue.value?"studio.mic.speechEstimate":ae.value?"studio.mic.signalQuality":"studio.mic.outputPeak")),ye=R(()=>!x.value),Pe=R(()=>x.value?.name??m("studio.clip.sampleName",{language:i.value.title||i.value.language,scene:m(`studio.library.scenes.${o.value}`)})),yn=R(()=>M.value==="ready"?Pe.value:m(`studio.clip.status.${M.value}`)),wn=R(()=>"https://huggingface.co/"+i.value.repo),je=R(()=>Je(h.value)),He=R(()=>Je(y.value?v.value:0)),Ie=R(()=>De(h.value,v.value)),we=B(!1),Re=R(()=>Math.round($.value*100)),kn=R(()=>Re.value+"%"),xn=R(()=>{const S=H.value;return S?.type==="backendChanged"?m("studio.mic.backendChanged"):S?m("studio.mic.unavailable",{error:Ne(S.error)}):""}),Mn=R(()=>{const S=A.value;switch(S.type){case"idle":return"";case"loadingModel":return S.engine==="voice-isolator"?m("studio.processing.loadingIsolator"):S.engine==="hush"?m("studio.processing.loadingHush"):m("studio.processing.loadingEnhancer",{engine:S.engine});case"processing":return m("studio.processing.progress",{progress:se(S.percent/100,{style:"percent"})});case"processed":return m("studio.processing.complete",{elapsed:se(S.elapsed,{maximumFractionDigits:0}),speed:se(S.speed,{minimumFractionDigits:1,maximumFractionDigits:S.speed<1?2:1})});case"processingFailed":return m("studio.processing.failed",{error:Ne(S.error)});default:return m(`studio.processing.${S.type}`)}}),An=R(()=>{if(L.value==="before")return y.value?.samples;if(L.value==="after")return w.value??void 0;if(L.value==="noise")return c.value??void 0});function Ve(S){if(!S.altKey||S.ctrlKey||S.metaKey||S.repeat)return;const d=qe.find(b=>b.label===S.key.toUpperCase());!d||!y.value||d.id==="after"&&!w.value||(S.preventDefault(),U(d.id))}const qe=[{id:"before",label:"A"},{id:"after",label:"B"}],Sn=[{id:"attenuation",field:"attenuationDb",max:30,step:1},{id:"vad",field:"vadThreshold",max:.95,step:.05},{id:"lookahead",field:"lookahead",max:6,step:1}];function De(S,d){return(d>0?S/d*100:0)+"%"}function Ge(S){return se(S,{minimumFractionDigits:2,maximumFractionDigits:2})}function Tn(S){const d=n[S];return S==="lookahead"?m("studio.settings.lookahead.value",d):d?S==="attenuationDb"?m("studio.settings.attenuation.value",{value:se(d)}):Ge(d):m("studio.settings.off")}function Fn(S){const d=S.currentTarget,b=d.files?.[0];b&&(x.value=b),d.value=""}function Cn(){y.value&&w.value&&nt(y.value,w.value,Pe.value)}function En(){X.value==="running"?O():(E(),N())}Bn(()=>{document.title=m("studio.title")});let We=!0;return Ee(()=>{We=!1,window.removeEventListener("keydown",Ve)}),Ln(async()=>{window.addEventListener("keydown",Ve);try{if(await ht(),!We)return;Y.value=it(),I.value=st(),P.value="ready",k()}catch(S){if(!We)return;P.value="failed",Q.value=S}}),(S,d)=>(F(),C(j,null,[t("header",La,[te(In),t("a",{class:"compare",href:ve.value},[t("span",null,_(s(m)("studio.compare")),1),d[16]||(d[16]=z()),d[17]||(d[17]=t("span",{"aria-hidden":"true"},"↗",-1))],8,Na),te(Jn),te(Qn)]),t("main",Oa,[t("div",Ua,[t("div",null,[t("h1",null,[t("span",null,_(s(m)("studio.heading")),1),d[18]||(d[18]=t("span",null,".",-1))]),t("p",null,_(s(m)("studio.intro")),1)]),t("div",za,[ye.value?q("",!0):(F(),C("button",{key:0,id:"btn-demo",type:"button",disabled:!Z.value,onClick:d[0]||(d[0]=b=>x.value=void 0)},_(s(m)("studio.useSamples")),9,Pa)),t("label",ja,[t("input",{id:"file-input",type:"file",accept:"audio/*","aria-label":s(m)("studio.chooseFile"),disabled:!Z.value,onChange:Fn},null,40,Ha),d[19]||(d[19]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M12 16V3m-6 6 6-6 6 6M3 15v6h18v-6"})],-1)),t("span",null,_(s(m)("studio.openAudio")),1)])])]),ye.value?(F(),nn(Wa,{key:0,voice:s(l),"onUpdate:voice":d[1]||(d[1]=b=>de(l)?l.value=b:null),scene:s(o),"onUpdate:scene":d[2]||(d[2]=b=>de(o)?o.value=b:null),level:s(f),"onUpdate:level":d[3]||(d[3]=b=>de(f)?f.value=b:null),seed:s(u),"onUpdate:seed":d[4]||(d[4]=b=>de(u)?u.value=b:null),renderer:s(p),"onUpdate:renderer":d[5]||(d[5]=b=>de(p)?p.value=b:null),ready:Z.value,engine:s(n).backend,"has-noise":!!s(c),solo:s(L)==="noise",fallback:s(g),achieved:s(r),onPreview:d[6]||(d[6]=b=>s(U)("noise")),onRetry:s(k)},null,8,["voice","scene","level","seed","renderer","ready","engine","has-noise","solo","fallback","achieved","onRetry"])):q("",!0),t("div",Ia,[t("section",{class:"deck","data-playing":s(L),"aria-label":s(m)("studio.clip.label")},[t("div",qa,[d[20]||(d[20]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M2 10v4m4-8v12m4-16v20m4-16v12m4-10v8m4-6v4"})],-1)),t("strong",Ga,_(yn.value),1),t("span",Ka,_(s(y)?s(m)("studio.clip.format"):""),1)]),t("blockquote",{id:"transcript",lang:s(i).lang,hidden:!ye.value||!s(y)},_(s(i).text),9,Xa),t("div",{id:"waveforms",style:re({"--progress":Ie.value})},[(F(),C(j,null,me(qe,b=>t("figure",{key:b.id,class:xe({playing:s(L)===b.id})},[t("figcaption",null,[t("button",{id:`play-${b.id}`,type:"button","aria-label":s(m)(`studio.clip.${b.id}.${s(L)===b.id?"pause":"play"}`),"aria-keyshortcuts":"Alt+"+b.label,title:"Alt + "+b.label,"data-active":s(L)===b.id,disabled:b.id==="before"?!s(y):!s(w),onClick:ke=>s(U)(b.id)},null,8,Za),t("h2",null,_(s(m)(`studio.clip.${b.id}.title`)),1),t("span",{class:"track",title:"Alt + "+b.label},[d[21]||(d[21]=t("small",null,"Alt + ",-1)),z(_(b.label),1)],8,Ja)]),te(et,{id:`wave-${b.id}`,track:b.id,samples:b.id==="before"?s(y)?.samples??null:s(w),"aria-label":s(m)(`studio.clip.${b.id}.waveform`),onSeek:d[7]||(d[7]=ke=>s(y)&&s(G)(ke*s(v)))},null,8,["id","track","samples","aria-label"])],2)),64)),t("div",Qa,[te(at,{samples:An.value,position:s(h),rate:s(y)?.sampleRate??48e3},null,8,["samples","position","rate"]),t("div",Ya,[t("button",{id:"volume-toggle",type:"button","aria-expanded":we.value,"aria-label":s(m)("studio.clip.volume"),onClick:d[8]||(d[8]=b=>we.value=!we.value)},[(F(),C("svg",ns,[d[23]||(d[23]=t("path",{d:"M4 9v6h4l5 4V5L8 9H4Z"},null,-1)),s($)===0?(F(),C("path",ts)):(F(),C(j,{key:1},[d[22]||(d[22]=t("path",{d:"M16 9.5a3.5 3.5 0 0 1 0 5"},null,-1)),s($)>=.5?(F(),C("path",as)):q("",!0)],64))]))],8,es),we.value?(F(),C("input",{key:0,id:"volume",type:"range",min:"0",max:"100",step:"1",value:Re.value,"aria-label":s(m)("studio.clip.volume"),"aria-valuetext":s(m)("studio.clip.volumeValue",{value:Re.value}),style:re({"--level":kn.value}),onInput:d[9]||(d[9]=b=>s(le)(b.currentTarget.valueAsNumber/100))},null,44,ss)):q("",!0)]),t("button",{id:"rewind",type:"button","aria-label":s(m)("studio.clip.rewind"),onClick:d[10]||(d[10]=b=>s(G)(0))},[...d[24]||(d[24]=[t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M5 5v14m14-14L9 12l10 7Z"})],-1)])],8,rs),t("span",os,_(je.value),1),t("input",{id:"seek",type:"range",min:"0",max:s(v),step:"0.01",value:s(h),disabled:!s(y),"aria-label":s(m)("studio.clip.position"),"aria-valuetext":s(m)("studio.clip.positionReadout",{position:je.value,duration:He.value}),style:re({"--level":Ie.value}),onInput:d[11]||(d[11]=b=>s(G)(b.currentTarget.valueAsNumber))},null,44,is),t("span",ls,_(He.value),1)])],4),t("div",us,[t("span",ds,_(Mn.value),1),t("button",{id:"download",type:"button",disabled:!s(w),onClick:Cn},[d[25]||(d[25]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"})],-1)),t("span",null,_(s(m)("studio.clip.save")),1)],8,cs)])],8,Va),t("section",ms,[t("div",ps,[t("h2",fs,_(s(m)("studio.settings.title")),1),t("button",{id:"reset",type:"button",hidden:!ue.value&&!ae.value,onClick:d[12]||(d[12]=(...b)=>s(a)&&s(a)(...b))},_(s(m)("studio.settings.reset")),9,hs)]),t("label",bs,_(s(m)("studio.settings.engine")),1),te(Yt,{modelValue:s(n).backend,"onUpdate:modelValue":[d[13]||(d[13]=b=>s(n).backend=b),d[14]||(d[14]=b=>J.value=!0)],disabled:s(X)==="starting"},null,8,["modelValue","disabled"]),t("div",{id:"model-card",hidden:ue.value},[ue.value?q("",!0):(F(),C(j,{key:0},[t("strong",_s,_(gn.value),1),t("p",vs,_(_n.value),1),ae.value?q("",!0):(F(),C("dl",ys,[t("div",null,[t("dt",null,_(s(m)("studio.settings.runtime")),1),t("dd",null,_(ee.value?"ONNX Runtime · CPU":"ONNX Runtime Web"),1)]),t("div",null,[t("dt",null,_(s(m)("studio.settings.sampleRate")),1),d[26]||(d[26]=t("dd",null,"48 kHz",-1))]),t("div",null,[t("dt",null,_(s(m)("studio.settings.processing")),1),t("dd",null,_(s(m)("studio.settings.onDevice")),1)])])),V.value?(F(),C("a",{key:1,class:"engine-result",href:ve.value},[t("span",null,[z(_(s(m)("studio.settings.measured"))+" ",1),d[27]||(d[27]=t("span",{"aria-hidden":"true"},"↗",-1))]),t("span",ks,[t("b",null,_(s(se)(V.value.quality,{minimumFractionDigits:2}))+" dB",1),d[28]||(d[28]=z(" SI-SDR ",-1)),t("b",null,_(s(Vn)(V.value)),1),z(" "+_(s(m)("studio.settings.realtime")),1)])],8,ws)):q("",!0)],64))],8,gs),(F(),C(j,null,me(Sn,b=>t("div",{key:b.id,class:"field",hidden:!ue.value&&!(ae.value&&b.id==="attenuation")},[t("div",Ms,[t("label",{for:`ctl-${b.id}`},_(s(m)(`studio.settings.${b.id}.label`)),9,As),t("output",{id:`out-${b.id}`,for:`ctl-${b.id}`},_(Tn(b.field)),9,Ss)]),Fe(t("input",{id:`ctl-${b.id}`,"onUpdate:modelValue":ke=>s(n)[b.field]=ke,type:"range",min:"0",max:b.max,step:b.step,disabled:!ue.value&&!(ae.value&&b.id==="attenuation"),style:re({"--level":De(s(n)[b.field],b.max)})},null,12,Ts),[[an,s(n)[b.field],void 0,{number:!0}]]),t("p",null,_(s(m)(`studio.settings.${b.id}.description`)),1)],8,xs)),64))])]),t("section",{id:"microphone",class:xe(["mic",{"files-only":ee.value}]),"aria-labelledby":"mic-title"},[t("div",Fs,[d[29]||(d[29]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("rect",{x:"9",y:"2",width:"6",height:"13",rx:"3"}),t("path",{d:"M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8"})],-1)),t("div",null,[t("h2",Cs,_(s(m)("studio.mic.title")),1),t("p",null,_(s(m)(ee.value?"studio.mic.filesOnly":"studio.mic.headphones")),1)])]),t("div",{class:"meter-block",hidden:ee.value},[t("div",Rs,[t("span",Ds,_(vn.value),1),t("output",Ws,_(Ge(s(T))),1)]),t("div",{class:"meter",role:"meter","aria-labelledby":"meter-label","aria-valuemin":"0","aria-valuemax":"1","aria-valuenow":Number(s(T).toFixed(2))},[t("div",{id:"vad-meter",style:re({width:De(s(T),1)})},null,4)],8,$s)],8,Es),t("label",{class:"checkbox",hidden:ee.value},[Fe(t("input",{id:"ctl-bypass",disabled:ee.value,"onUpdate:modelValue":d[15]||(d[15]=b=>de(D)?D.value=b:null),type:"checkbox"},null,8,Ls),[[Nn,s(D)]]),t("span",null,_(s(m)("studio.mic.bypass")),1)],8,Bs),t("button",{id:"btn-mic",type:"button",disabled:!Z.value||ee.value||s(X)==="starting",class:xe({danger:s(X)==="running"}),onClick:En},_(s(m)(`studio.mic.status.${s(X)}`)),11,Ns),t("p",{id:"mic-error",role:"alert",hidden:!s(H)},_(xn.value),9,Os)],2),t("footer",null,[t("span",null,[t("a",Us,_(s(m)("studio.footer.modelCredits")),1),d[30]||(d[30]=z(" · WebAssembly ",-1)),t("strong",{id:"badge-status",class:xe({ok:Z.value,bad:P.value==="failed"})},_(s(m)(`studio.footer.${P.value}`,{error:Q.value?s(Ne)(Q.value):""})),3),d[31]||(d[31]=z(" · ",-1)),t("span",zs,_(Y.value),1),d[32]||(d[32]=z(" · ",-1)),t("span",Ps,_(I.value),1)]),t("span",{id:"credits",hidden:!ye.value},[t("span",null,_(s(m)("studio.footer.generatedSpeech")),1),d[35]||(d[35]=z(" · ",-1)),t("a",{id:"voice-model",href:wn.value},_(s(i).model)+" ↗",9,Hs),s(c)?(F(),C(j,{key:0},[d[33]||(d[33]=z(" · ",-1)),t("span",null,_(s(m)(s(g)||s(p)!=="recorded"?"studio.mixer.synthetic":"studio.mixer.field")),1),d[34]||(d[34]=z(" · ",-1)),t("a",Is,_(s(m)("studio.mixer.credits")),1)],64)):q("",!0)],8,js)])])],64))}});await On();Un(Vs).use(zn).mount("#app");
