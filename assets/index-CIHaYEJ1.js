import"./modulepreload-polyfill-B5Qt9EMX.js";import{a as _e,o as F,b as C,F as j,r as me,n as re,e as R,f as Re,g as B,w as ie,s as oe,h as Dn,t as p,u as ce,j as tn,k as Wn,l as t,m as s,p as U,q as g,v as Oe,x as an,y as Xe,z as te,A as q,B as Ce,C as $n,D as sn,E as se,G as rn,H as Ze,I as Bn,J as Ln,K as zn,L as de,M as xe,N as Nn,d as On,c as Un,i as Pn}from"./i18n-Bo6LPkoe.js";import{u as on,d as Te,s as Ue,P as ln,l as jn,m as Hn,c as Vn,_ as un,L as In,a as qn}from"./LabBrand-Sto2jywU.js";import{e as dn,m as cn,a as Gn,M as Kn,b as Xn,p as mn,u as Zn,c as Jn,L as Qn}from"./models-CmInv-T8.js";import{s as Yn,r as ne,_ as et,a as nt}from"./Waveform.vue_vue_type_script_setup_true_lang-BdZwa15e.js";const tt={class:"transport-levels","aria-hidden":"true"},at=_e({__name:"TransportMeter",props:{samples:{},position:{},rate:{}},setup(e){const n=e,{reduced:a}=on(),u=R(()=>{if(!n.samples)return[3,3,3,3,3];if(a.value)return[5,10,16,9,5];const i=Math.round(n.rate*.02),l=Math.round(n.position*n.rate),f=[];for(let o=l-i*5;o<l;o+=i){let c=0;for(let r=Math.max(0,o);r<Math.min(o+i,n.samples.length);r++)c+=n.samples[r]**2;const m=10*Math.log10(c/i+1e-10);f.push(Math.max(3,Math.min(20,(m+60)*.4)))}return f});return(i,l)=>(F(),C("span",tt,[(F(!0),C(j,null,me(u.value,(f,o)=>(F(),C("i",{key:o,style:re({height:f+"px"})},null,4))),128))]))}});function st(){let e,n;try{const a=W.activeIsa();return e=a[0],n=a[1],Ee(a[0],a[1])}finally{W.__wbindgen_free(e,n,1)}}function rt(e,n,a,u,i){const l=hn(e,W.__wbindgen_malloc),f=ge,o=W.denoiseBuffer(l,f,n,a,u,i);var c=pn(o[0],o[1]).slice();return W.__wbindgen_free(o[0],o[1]*4,4),c}function ot(e,n,a,u){const i=hn(e,W.__wbindgen_malloc),l=ge,f=ut(u,W.__wbindgen_malloc),o=ge,c=W.denoiseHushBuffer(i,l,n,a,f,o);if(c[3])throw dt(c[2]);var m=pn(c[0],c[1]).slice();return W.__wbindgen_free(c[0],c[1]*4,4),m}function it(){let e,n;try{const a=W.version();return e=a[0],n=a[1],Ee(a[0],a[1])}finally{W.__wbindgen_free(e,n,1)}}function lt(){return{__proto__:null,"./nnnoiseless_bg.js":{__proto__:null,__wbg___wbindgen_is_function_1ff95bcc5517c252:function(n){return typeof n=="function"},__wbg___wbindgen_is_object_a27215656b807791:function(n){const a=n;return typeof a=="object"&&a!==null},__wbg___wbindgen_is_string_ea5e6cc2e4141dfe:function(n){return typeof n=="string"},__wbg___wbindgen_is_undefined_c05833b95a3cf397:function(n){return n===void 0},__wbg___wbindgen_throw_344f42d3211c4765:function(n,a){throw new Error(Ee(n,a))},__wbg_call_a6e5c5dce5018821:function(){return Me(function(n,a,u){return n.call(a,u)},arguments)},__wbg_crypto_38df2bab126b63dc:function(n){return n.crypto},__wbg_getRandomValues_c44a50d8cfdaebeb:function(){return Me(function(n,a){n.getRandomValues(a)},arguments)},__wbg_length_1f0964f4a5e2c6d8:function(n){return n.length},__wbg_msCrypto_bd5a034af96bcba6:function(n){return n.msCrypto},__wbg_new_with_length_e6785c33c8e4cce8:function(n){return new Uint8Array(n>>>0)},__wbg_node_84ea875411254db1:function(n){return n.node},__wbg_process_44c7a14e11e9f69e:function(n){return n.process},__wbg_prototypesetcall_4770620bbe4688a0:function(n,a,u){Uint8Array.prototype.set.call(Je(n,a),u)},__wbg_randomFillSync_6c25eac9869eb53c:function(){return Me(function(n,a){n.randomFillSync(a)},arguments)},__wbg_require_b4edbdcf3e2a1ef0:function(){return Me(function(){return module.require},arguments)},__wbg_static_accessor_GLOBAL_4ef717fb391d88b7:function(){const n=typeof global>"u"?null:global;return Ae(n)?0:fe(n)},__wbg_static_accessor_GLOBAL_THIS_8d1badc68b5a74f4:function(){const n=typeof globalThis>"u"?null:globalThis;return Ae(n)?0:fe(n)},__wbg_static_accessor_SELF_146583524fe1469b:function(){const n=typeof self>"u"?null:self;return Ae(n)?0:fe(n)},__wbg_static_accessor_WINDOW_f2829a2234d7819e:function(){const n=typeof window>"u"?null:window;return Ae(n)?0:fe(n)},__wbg_subarray_3ed232c8a6baee09:function(n,a,u){return n.subarray(a>>>0,u>>>0)},__wbg_versions_276b2795b1c6a219:function(n){return n.versions},__wbindgen_cast_0000000000000001:function(n,a){return Je(n,a)},__wbindgen_cast_0000000000000002:function(n,a){return Ee(n,a)},__wbindgen_init_externref_table:function(){const n=W.__wbindgen_externrefs,a=n.grow(4);n.set(0,void 0),n.set(a+0,void 0),n.set(a+1,null),n.set(a+2,!0),n.set(a+3,!1)}}}}typeof FinalizationRegistry>"u"||new FinalizationRegistry(e=>W.__wbg_denoiser_free(e,1));typeof FinalizationRegistry>"u"||new FinalizationRegistry(e=>W.__wbg_hushdenoiser_free(e,1));function fe(e){const n=W.__externref_table_alloc();return W.__wbindgen_externrefs.set(n,e),n}function pn(e,n){return e=e>>>0,fn().subarray(e/4,e/4+n)}function Je(e,n){return e=e>>>0,Pe().subarray(e/1,e/1+n)}let he=null;function fn(){return(he===null||he.byteLength===0)&&(he=new Float32Array(W.memory.buffer)),he}function Ee(e,n){return mt(e>>>0,n)}let be=null;function Pe(){return(be===null||be.byteLength===0)&&(be=new Uint8Array(W.memory.buffer)),be}function Me(e,n){try{return e.apply(this,n)}catch(a){const u=fe(a);W.__wbindgen_exn_store(u)}}function Ae(e){return e==null}function ut(e,n){const a=n(e.length*1,1)>>>0;return Pe().set(e,a/1),ge=e.length,a}function hn(e,n){const a=n(e.length*4,4)>>>0;return fn().set(e,a/4),ge=e.length,a}function dt(e){const n=W.__wbindgen_externrefs.get(e);return W.__externref_table_dealloc(e),n}let Fe=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0});Fe.decode();const ct=2146435072;let Be=0;function mt(e,n){return Be+=n,Be>=ct&&(Fe=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0}),Fe.decode(),Be=n),Fe.decode(Pe().subarray(e,e+n))}let ge=0,W;function pt(e,n){return W=e.exports,he=null,be=null,W.__wbindgen_start(),W}async function ft(e,n){if(typeof Response=="function"&&e instanceof Response){if(typeof WebAssembly.instantiateStreaming=="function")try{return await WebAssembly.instantiateStreaming(e,n)}catch(i){if(e.ok&&a(e.type)&&e.headers.get("Content-Type")!=="application/wasm")console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n",i);else throw i}const u=await e.arrayBuffer();return await WebAssembly.instantiate(u,n)}else{const u=await WebAssembly.instantiate(e,n);return u instanceof WebAssembly.Instance?{instance:u,module:e}:u}function a(u){switch(u){case"basic":case"cors":case"default":return!0}return!1}}async function ht(e){if(W!==void 0)return W;e!==void 0&&(Object.getPrototypeOf(e)===Object.prototype?{module_or_path:e}=e:console.warn("using deprecated parameters for the initialization function; pass a single object instead")),e===void 0&&(e=new URL(""+new URL("nnnoiseless_bg-DVewWmz2.wasm",import.meta.url).href,import.meta.url));const n=lt();(typeof e=="string"||typeof Request=="function"&&e instanceof Request||typeof URL=="function"&&e instanceof URL)&&(e=fetch(e));const{instance:a,module:u}=await ft(await e,n);return pt(a)}function Qe(e){return Math.floor(e/60)+":"+String(Math.floor(e%60)).padStart(2,"0")}function bt(e,n,a){const{reduced:u}=on(),i=new WeakMap,l=B(0),f=B(1),o=B(1),c=B();let m,r,_,x=0,y=0,w=0,M=0;function A(){return _?_.context.currentTime-x:l.value}function k(E=0){M++,cancelAnimationFrame(y),clearTimeout(w),_&&(_.onended=null,_.stop(),_.disconnect(),_=void 0),c.value=void 0,l.value=Math.max(0,Math.min(E,f.value))}function h(E,O=0){f.value=E,k(O)}async function v(E){const O=E===c.value;k(A());const G=E==="noise"?a.value:E==="before"?e.value?.samples:n.value;if(O||!e.value||!G?.length)return;const{sampleRate:le}=e.value,X=M,H=m??=new AudioContext;if(await H.resume(),X!==M)return;let T=i.get(G);T||(T=H.createBuffer(1,G.length,le),T.getChannelData(0).set(G),i.set(G,T)),r||(r=H.createGain(),r.connect(H.destination)),r.gain.cancelScheduledValues(H.currentTime),r.gain.value=o.value*(e.value.monitorGain??1);const D=H.createBufferSource();D.buffer=T,D.connect(r),D.onended=()=>{D===_&&k()},l.value>=T.duration&&(l.value=0),x=H.currentTime-l.value,D.start(0,l.value),_=D,c.value=E;function z(){l.value=Math.min(f.value,A()),u.value?w=window.setTimeout(z,250):y=requestAnimationFrame(z)}z()}function $(E){const O=c.value;k(E),O&&v(O)}function L(E){o.value=Math.max(0,Math.min(1,E)),r&&m&&r.gain.setTargetAtTime(o.value*(e.value?.monitorGain??1),m.currentTime,.03)}return Re(()=>{k(),m&&m.state!=="closed"&&m.close()}),{position:l,duration:f,volume:o,activeTrack:c,stopPlayback:k,resetTimeline:h,play:v,seek:$,setVolume:L}}const pe=48e3,Se=2*Math.PI;function gt(e,n,a){const u=new Float32Array(n),i=()=>(a=Math.imul(a,1664525)+1013904223>>>0,a/4294967296);let l=0,f=0;for(let o=0;o<n;o++){const c=o/pe,m=2*i()-1;switch(l+=.025*(m-l),f+=.35*(m-f),e){case"fan":u[o]=l+.32*f+.12*Math.sin(Se*120*c)+.035*Math.sin(Se*240*c);break;case"traffic":{const r=c%3.8-1.9,_=1/(1+3*r*r),x=Math.sin(Se*(94*c-5*r*r));u[o]=(.35+_)*l+_*(.084*x+.22*f);break}case"rain":u[o]=.27*f+.13*m;break;case"typing":u[o]=.04*l;break}}if(e==="typing"||e==="rain"){const o=e==="rain",c=o?.008:.17;let m=Math.floor(pe*c);for(;m<n;){const r=o?1100+i()*3600:350+i()*900,_=.35+.65*i(),x=o?.002:.006;for(let y=0;y<x*6*pe&&m+y<n;y++){const w=y/pe,M=Math.sin(Se*r*w)+(o?.2:.8)*(2*i()-1);u[m+y]+=_*Math.exp(-w/x)*M}m+=Math.round(pe*c*(.35+1.6*i()))}}return u}const bn=["fan","typing","rain","traffic","clean"],Ye=731;function _t({scene:e,seed:n,renderer:a}){if(a!=="recorded")return[];switch(e){case"fan":return[n%2?"desk":"laptop"];case"rain":return[n%2?"shower":"window","drop","drip"];case"typing":return["key","switch","space","return"];case"traffic":return["road",n%2?"pass":"engine","brake"];case"clean":return[]}}function Le(e,n,a){const u=n*48,i=e.length-u;let l=a*i;return(f=1)=>{const o=Math.floor(l),c=l-o,m=_=>e[_]*(1-c)+(e[_+1]??e[u])*c;let r=m(o+u);if(o>=i-u){const _=o-(i-u),x=(_+c)/u*Math.PI/2;r=r*Math.cos(x)+m(_)*Math.sin(x)}return l=(l+f)%i,r}}function vt(e,n,a){let u=n.seed;const i=()=>(u=Math.imul(u,1664525)+1013904223>>>0,u/4294967296),l=new Float32Array(e),f=e/ne,o=n.seed%2;function c(m,r,_,x=1,y=0){const w=Math.round(r*ne);for(let M=Math.max(0,-w);M+w<e&&M*x<m.length-1;M++){const A=M*x,k=Math.floor(A),h=y?Math.min(1,A/y,(m.length-1-A)/y):1;l[w+M]+=h*_*(m[k]+(m[k+1]-m[k])*(A-k))}}if(n.scene==="fan"){const m=Le(o?a.desk:a.laptop,450,i());for(let r=0;r<e;r++)l[r]=m()}else if(n.scene==="typing"){let m=n.seed;for(let _=0;_<e;_++)m=Math.imul(m,22695477)+1>>>0,l[_]=(m/4294967296-.5)*.001;let r=.045;for(;r<f;){const _=3+Math.floor(i()*(o?10:6));for(let x=0;x<_&&r<f;x++){const y=x===_-1?i()<.35?"return":"space":i()<(o?.75:.25)?"key":"switch",w=a[y],M=Math.floor(w.length*.46),A=.9+.21*i(),k=.5+.5*i();c(w.subarray(0,M),r,k,A,ne*.002),c(w.subarray(M),r+.032+i()*.054,k*.86,A,ne*.002),r+=(o?.076:.11)+.096*i()}r+=.19+.48*i()}}else if(n.scene==="rain"){const m=Le(o?a.shower:a.window,600,i());for(let r=0;r<e;r++)l[r]=m()*(.88+.12*Math.sin(r/ne*1.5));for(let r=i()*.2;r<f;r+=(.07+i()*.28)*(1+.5*Math.sin(r)))c(i()<.5?a.drip:a.drop,r,(o?.32:.65)*(.35+i()),.75+i()*.55)}else if(n.scene==="traffic"){const m=Le(a.road,650,i());for(let r=0;r<e;r++)l[r]=m()*.42;for(let r=-.72+i()*.8;r<f;r+=(o?3.4:6)+i()*1.6)c(o?a.pass:a.engine,r,.69+i()*.25,.9+.2*i()),i()<.5&&c(a.brake,r+(o?2.45:4.9),.21,.87+i()*.2)}return l}function yt(e,n){const a=[],u=ne/50;let i=0;for(let r=0;r<e.length;r+=u){let _=0,x=0;const y=Math.min(e.length,r+u);for(let M=r;M<y;M++)_+=e[M]**2,x+=n[M]**2;const w=_/(y-r);i=Math.max(i,w),a.push({voice:_,background:x,power:w,size:y-r})}const l=Math.max(1e-7,i*10**-3.5);let f=0,o=0,c=0,m=0;for(const r of a)r.power>=l?(f+=r.voice,o+=r.background):(c+=r.background,m+=r.size);return{voice:f,background:o,pauseRms:m?Math.sqrt(c/m):null}}function wt(e,n,a){const{scene:u,seed:i,snr:l,renderer:f}=n,o={samples:e,noise:null,gain:1,noiseGain:0,achieved:null,peak:0};if(u==="clean"||!e.length)return o;const c=f==="legacy",m=f==="recorded"?vt(e.length,n,a):(c?gt:Yn)(u,e.length,i),r=yt(e,m);if(!r.voice||!r.background)return o;const _=$=>$.reduce((L,E)=>L+E*E,0),x=c?_(e)/_(m):r.voice/r.background,y=Math.sqrt(x)*10**(-l/20),w=new Float32Array(e.length);let M=0,A=0;for(let $=0;$<w.length;$++){const L=m[$]*y;w[$]=e[$]+L,M=Math.max(M,Math.abs(w[$])),A=Math.max(A,Math.abs(L))}const k=c?M:Math.max(M,A),h=k>.95?.95/k:1;for(let $=0;$<w.length;$++)w[$]*=h,m[$]*=y*h;const v=10*Math.log10(r.voice/(r.background*y**2));return{samples:w,noise:m,gain:h,noiseGain:y,achieved:v,peak:M*h}}const kt=[{id:"en-us",language:"English (US)",voice:"Heart",model:"Kokoro 82M",text:"The coffee shop on the corner just opened. Want to grab a table by the window before it gets busy?"},{id:"es",language:"Español",voice:"Alex",model:"Kokoro 82M",text:"Acabo de llegar a la estación. Te espero junto a la entrada principal, donde venden flores."},{id:"pt-br",language:"Português (Brasil)",voice:"Dora",model:"Kokoro 82M",text:"Hoje eu acordei bem cedo e fui caminhar na praia. O sol estava nascendo atrás das montanhas."},{id:"fr",language:"Français",voice:"Siwis",model:"Kokoro 82M",text:"Il reste encore un peu de temps avant le concert. On peut faire un tour dans le quartier si tu veux."},{id:"it",language:"Italiano",voice:"Nicola",model:"Kokoro 82M",text:"Ho preparato la cena per tutti. Se passi dal mercato, puoi prendere del pane fresco e qualche pomodoro?"},{id:"ja",language:"日本語",voice:"Alpha",model:"Kokoro 82M",text:"明日は天気がよさそうですね。少し早く起きて、海まで散歩に行きませんか。"},{id:"zh",language:"普通话",voice:"Xiaobei",model:"Kokoro 82M",text:"我在公园里发现了一条小路，沿着小路一直走，就能看到一座漂亮的小桥。"},{id:"hi",language:"हिन्दी",voice:"Omega",model:"Kokoro 82M",text:"आज मेरे भाई का जन्मदिन है। हम सब मिलकर उसके लिए गाना गाने वाले हैं।"},{id:"en-gb",language:"English (UK)",voice:"George",model:"Kokoro 82M",text:"The train leaves in about twenty minutes. We've got just enough time to pick up the tickets and find our platform."}],xt=[{id:"es-mx",language:"Español (México)",voice:"Regina",text:"¿Me escuchas bien? Estoy saliendo de la oficina. Si quieres, nos vemos en la cafetería de siempre."},{id:"es-es",language:"Español (España)",voice:"Iker",text:"¿Te acuerdas de aquel viaje a la montaña? Salimos muy temprano y vimos amanecer desde el tren."},{id:"de",language:"Deutsch",voice:"Anton",text:"Der Bus kommt in fünf Minuten. Wenn wir uns beeilen, schaffen wir es noch rechtzeitig zum Bahnhof."},{id:"demo",language:"English",voice:"Phonon",text:"Can you hear the fan in the background? Switch between the two tracks, and listen to the quiet spaces between my words."}],Mt=-17.1,At=-20,St=-16.8,Tt=-18.2,Ft=-18,Ct=-17.6,Et=-14.3,Rt=-20.3,Dt=-17.2,Wt=-19.2,$t=-17.6,Bt={de:Mt,"en-gb":-17.4,"en-us":-17.6,es:At,"f1-ja":-18.6,fr:St,imogen:Tt,it:Ft,ja:Ct,meilin:Et,"pt-br":-19,"reverb-de":-18.6,"reverb-es":-18.6,"reverb-fr":-17.4,"reverb-it":-20.2,savannah:Rt,thiago:Dt,ximena:Wt,zh:$t},Lt=[{id:"es-call",lang:"es",language:"Español",voice:"Ximena",engine:"zonos",title:"Videollamada",text:"Perdona por el ruido, estoy trabajando desde casa. ¿Puedes ver mi pantalla?"},{id:"es-stream",lang:"es-mx",language:"Español (México)",voice:"Regina",engine:"phonon",title:"Streaming",text:"Muchísimas gracias por la suscripción. Ahora sí, vamos a probar si esto funciona."},{id:"es-game",lang:"es-es",language:"Español (España)",voice:"Iker",engine:"phonon",title:"Gaming",text:"Espera, espera… tengo a dos detrás. Cúbreme mientras recargo."},{id:"es-street",lang:"es-mx",language:"Español (México)",voice:"Regina",engine:"phonon",title:"En la calle",text:"Acabo de salir del metro. Dame cinco minutos y llego."}],zt=[{id:"savannah",script:"en-us",voice:"Savannah",engine:"zonos",primary:!0},{id:"imogen",script:"en-gb",voice:"Imogen",engine:"zonos",primary:!0},{id:"ximena",script:"es",voice:"Ximena",engine:"zonos",primary:!0},{id:"meilin",script:"zh",voice:"Meilin",engine:"zonos",primary:!0},{id:"thiago",script:"pt-br",voice:"Thiago",engine:"zonos",primary:!1},{id:"reverb-it",script:"it",voice:"Expressive",engine:"reverb",primary:!0},{id:"reverb-fr",script:"fr",voice:"Standard",engine:"reverb",primary:!1},{id:"reverb-es",script:"es",voice:"Standard 1",engine:"reverb",primary:!1},{id:"reverb-de",script:"de",voice:"Standard",engine:"reverb",primary:!1},{id:"f1-ja",script:"ja",voice:"F1",engine:"supertonic",primary:!0}],gn={kokoro:{model:"Kokoro 82M",repo:"hexgrad/Kokoro-82M"},phonon:{model:"Gradium Phonon 40M",repo:"melser/phonon-40m-multilingual-onnx"},zonos:{model:"ZONOS3-Mini",repo:"melser/ZONOS3-Mini-onnx"},reverb:{model:"Reverb TTS",repo:"melser/Reverb-TTS-onnx"},supertonic:{model:"Supertonic 3",repo:"Supertone/supertonic-3"}},Nt=[...kt.map(e=>({...e,engine:"kokoro"})),...xt.map(e=>({...e,engine:"phonon"}))],Ot=Nt.flatMap(({id:e,language:n,text:a,voice:u,engine:i})=>{const l=zt.filter(o=>o.script===e);return[{id:e,voice:u,engine:i,primary:!l.some(o=>o.primary)},...l].sort((o,c)=>Number(c.primary)-Number(o.primary)).map(o=>({...o,...gn[o.engine],script:e,language:n,text:a,lang:e==="demo"?"en":e}))}),K=[...Ot.map(e=>({...e,title:""})),...Lt.map(e=>({...e,...gn[e.engine],primary:!0,script:e.id}))],ze=Bt;function Ut(e){if(!Object.hasOwn(ze,e))return 1;const n=K.find(u=>u.id===e)?.script,a=K.filter(u=>u.script===n).map(u=>ze[u.id]).filter(Number.isFinite);return 10**((Math.min(...a)-ze[e])/20)}function Pt(e,n){const a=K.find(u=>u.id===e);if(a)return a;for(const u of n){const i=u.toLowerCase(),l=K.find(f=>f.script===i)??K.find(f=>f.lang.split("-")[0]===i.split("-")[0]);if(l)return l}return K[0]}async function en(e){const n=await new OfflineAudioContext(1,1,ne).decodeAudioData(e),a=new Float32Array(n.length);for(let u=0;u<n.numberOfChannels;u++){const i=n.getChannelData(u);for(let l=0;l<i.length;l++)a[l]+=i[l]/n.numberOfChannels}return a}function jt(e){const n=new URLSearchParams(location.search),a=B(Pt(n.get("voice"),navigator.languages).id),u=R(()=>K.find(T=>T.id===a.value)??K[0]),i=B(bn.find(T=>T===n.get("scene"))??"fan"),l=Number(n.get("snr")||"6"),f=B(l>=-6&&l<=24?Math.round(l*2)/2:6),o=Number(n.get("seed")||Ye),c=B(Number.isInteger(o)&&o>=1&&o<=999999?o:Ye),m=n.get("mix"),r=B(m==="legacy"||m==="synthetic"?m:"recorded"),_=B(!1),x=oe(null),y=B(null),w=oe(),M=oe(null),A=oe(null),k=B("loading"),h=oe({type:"starting"}),v=bt(M,A,x),$=new Map;let L,E,O="";function G(){if(w.value)return;const T=new URL(location.href);T.searchParams.set("voice",a.value),T.searchParams.set("scene",i.value),T.searchParams.set("snr",String(f.value)),T.searchParams.set("seed",String(c.value)),T.searchParams.set("mix",_.value?"synthetic":r.value),history.replaceState(history.state,"",T)}async function le(T,D){const z=$.get(T);if(z)return z;const N=await fetch(new URL(T,document.baseURI),{signal:D});if(!N.ok)throw new Error("Sample unavailable");const P=await en(await N.arrayBuffer());return D.throwIfAborted(),$.set(T,P),P}async function X(){L?.abort(),E?.abort();const T=L=new AbortController,{signal:D}=T,z=w.value,N=u.value.id,P=!z&&O===N?v.position.value:0;v.stopPlayback(P),k.value="decoding",h.value={type:"idle"},M.value=A.value=x.value=null,y.value=null,_.value=!1;const Q={scene:i.value,snr:f.value,seed:c.value,renderer:r.value};try{const Y=z?await en(await z.arrayBuffer()):await le(`audio/${N}.wav`,D);if(D.aborted)return;let V=Y;if(!z){const Z={};try{await Promise.all(_t(Q).map(async J=>{Z[J]=await le(`noise/${J}.flac`,D)}))}catch{if(D.aborted)return;_.value=!0,Q.renderer="synthetic"}if(D.aborted)return;const I=wt(Y,Q,Z);V=I.samples,x.value=I.noise,y.value=I.achieved,G()}M.value={samples:V,sampleRate:ne,monitorGain:z?1:Ut(N)},O=z?"":N,k.value="ready",v.resetTimeline(V.length/ne,P),H()}catch(Y){if(D.aborted)return;k.value="unavailable",h.value={type:z?"decodeFailed":"sampleUnavailable"},console.warn(dn(Y))}}async function H(){if(!M.value)return;E?.abort(),E=new AbortController;const{signal:T}=E;v.stopPlayback(v.position.value);const{samples:D,sampleRate:z}=M.value,{backend:N,attenuationDb:P,vadThreshold:Q,lookahead:Y}=e;A.value=null,N!=="rnnoise"&&(h.value={type:"loadingModel",engine:N});try{let V;if(N==="rnnoise"||N==="hush"){const I=N==="hush"?await cn(N):null;if(T.aborted)return;const J=performance.now();A.value=I?ot(D,z,P,I):rt(D,z,P,Q,Y),V=performance.now()-J}else{const I=ve=>{T.aborted||(h.value={type:"processing",percent:ve})},J=N==="voice-isolator"?await Dn(D,T,I):await Gn(N,D,T,I);if(T.aborted)return;A.value=J.output,V=J.elapsed}const Z=D.length/z*1e3/Math.max(.1,V);h.value={type:"processed",elapsed:V,speed:Z}}catch(V){T.aborted||(h.value={type:"processingFailed",error:V})}}return ie([a,i,f,c,r,w],()=>{X()}),ie(e,()=>{H()}),Re(()=>{L?.abort(),E?.abort()}),{voiceId:a,voice:u,scene:i,level:f,seed:c,renderer:r,noise:x,achieved:y,fallback:_,localFile:w,clip:M,denoised:A,clipStatus:k,processStatus:h,loadClip:X,...v}}const nn={"Isolator busy":"isolatorBusy","Isolator duration":"isolatorDuration","Cannot start ONNX Runtime":"onnxStartup","Inference fell behind. Try FastEnhancer tiny or RNNoise.":"inferenceBehind","Unexpected FastEnhancer input":"unexpectedEnhancerInput","Invalid model output":"invalidModelOutput"};function Ne(e){if(e instanceof Kn)return p("studio.diagnostics.downloadModel",{file:e.file});const n=dn(e);return Object.hasOwn(nn,n)?p(`studio.diagnostics.${nn[n]}`):n}const Ht=`(() => {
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
`,Vt=`let wasm_bindgen = (function(exports) {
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
`,It=""+new URL("nnnoiseless_bg-DVewWmz2.wasm",import.meta.url).href,qt=48e3,Gt=16e3,Kt=`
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
`;async function Xt(e){const n=new Blob([Kt,Vt,`
`,Ht],{type:"application/javascript"}),a=URL.createObjectURL(n);try{await e.audioWorklet.addModule(a)}finally{URL.revokeObjectURL(a)}}function Zt(e){const n=B("idle"),a=B(0),u=B(!1),i=oe();let l;function f(){const c=l;if(l=void 0,c){const{ctx:m,stream:r,node:_,source:x,worker:y}=c;y?.terminate(),_&&(_.port.onmessage=null,_.port.close(),_.disconnect()),x?.disconnect(),r?.getTracks().forEach(w=>w.stop()),m&&m.state!=="closed"&&m.close()}n.value="idle",a.value=0}async function o(){const{backend:c}=e;if(l||c==="voice-isolator")return;const m={};l=m,i.value=void 0,n.value="starting";function r(_){l===m&&(f(),i.value={type:"unavailable",error:_})}try{const _=c==="rnnoise"?void 0:await cn(c);if(l!==m)return;const x=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1}});if(l!==m){x.getTracks().forEach(A=>A.stop());return}m.stream=x;const y=m.ctx=new AudioContext({sampleRate:c==="hush"?Gt:qt});if(await y.resume(),l!==m||(await Xt(y),l!==m))return;const w=m.node=new AudioWorkletNode(y,"nnnoiseless-denoiser",{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]});if(w.port.onmessage=({data:A})=>{l===m&&(A.type==="vad"?a.value=Math.max(0,Math.min(1,A.value)):A.type==="ready"?n.value="running":A.type==="error"&&r(A.message))},c==="rnnoise"||c==="hush"){const A=await(await fetch(It)).arrayBuffer();if(l!==m)return;const k=await WebAssembly.compile(A);if(l!==m)return;w.port.postMessage({type:"init",module:k,backend:c,modelBytes:_,attenuationDb:e.attenuationDb,vadThreshold:e.vadThreshold})}else{const A=m.worker=Xn();A.onerror=v=>r(v.message||"Cannot start ONNX Runtime"),A.onmessage=({data:v})=>r(v.error);const{port1:k,port2:h}=new MessageChannel;w.port.postMessage({type:"enhancer",port:k},[k]),A.postMessage({bytes:_,port:h,name:c},[h])}(m.source=y.createMediaStreamSource(x)).connect(w),w.connect(y.destination),w.port.postMessage({type:"bypass",value:u.value})}catch(_){r(_)}}return ie(()=>e.backend,()=>{l&&(f(),i.value={type:"backendChanged"})}),ie([()=>e.attenuationDb,()=>e.vadThreshold],([c,m])=>{const r=l?.node?.port;r?.postMessage({type:"attenuation",value:c}),r?.postMessage({type:"vadThreshold",value:m})}),ie(u,c=>{l?.node?.port.postMessage({type:"bypass",value:c})}),Re(f),{micStatus:n,micError:i,meter:a,bypass:u,startMic:o,stopMic:f}}const Jt=["aria-pressed","title"],Qt=_e({__name:"EnginePicker",props:Oe({disabled:{type:Boolean}},{modelValue:{required:!0},modelModifiers:{}}),emits:["update:modelValue"],setup(e){const n=ce(e,"modelValue"),a=B(!1),u=[...Te.wasm,...Te.reference.filter(l=>mn.some(f=>f===Ue(l))&&!Te.wasm.some(f=>f.name===l.name))],i=R(()=>(an?[...u,jn]:u).map(o=>{const c=Ue(o),m=c==="rnnoise"||c==="hush",r=o.comparisonOnly?"ONNX Runtime · CPU":m?"WebAssembly":"FastEnhancer · ONNX",_=m||o.comparisonOnly?o.name:c,x=c==="hush"?"16 kHz":"48 kHz";return{value:c,order:m?0:o.comparisonOnly?2:1,size:o.mb,color:Vn(o),badge:Hn(o),label:_+(c==="tono9"?" ★":""),group:a.value?void 0:r,detail:[a.value?r:"",x,p("frontier.delay",{value:o.latency})].filter(Boolean).join(" · "),keywords:[r,o.name,x,o.params].join(" ")}}).sort((o,c)=>!a.value&&o.order!==c.order?o.order-c.order:o.size-c.size));return(l,f)=>(F(),tn(ln,{id:"ctl-backend",modelValue:n.value,"onUpdate:modelValue":f[1]||(f[1]=o=>n.value=o),label:s(p)("studio.settings.engine"),options:i.value,disabled:e.disabled},{tools:Wn(()=>[t("button",{type:"button",class:"size-order","aria-pressed":a.value,title:s(p)("frontier.metrics.mb"),onClick:f[0]||(f[0]=o=>a.value=!a.value)},[f[2]||(f[2]=t("svg",{viewBox:"0 0 20 20","aria-hidden":"true"},[t("path",{d:"M5 3v14m-3-3 3 3 3-3m2-10h2m-2 5h5m-5 5h8"})],-1)),U(" "+g(s(p)("frontier.table.size")),1)],8,Jt)]),_:1},8,["modelValue","label","options","disabled"]))}}),Yt=un(Qt,[["__scopeId","data-v-ce1c15ee"]]),ea={viewBox:"0 0 54 40",class:"scene-icon","aria-hidden":"true"},na={class:"blades"},ta=["transform"],aa={key:4,class:"silence"},sa=_e({__name:"SceneIcon",props:{scene:{}},setup(e){return(n,a)=>(F(),C("svg",ea,[e.scene==="fan"?(F(),C(j,{key:0},[a[1]||(a[1]=t("path",{d:"M24 29 22 35h10l-2-6M17 36h20"},null,-1)),a[2]||(a[2]=t("circle",{cx:"27",cy:"17",r:"14.5"},null,-1)),t("g",na,[(F(),C(j,null,me([0,120,240],u=>t("path",{key:u,transform:"rotate("+u+" 27 17)",d:"M26 16C22 11 24 4 30 6S37 14 28 17Z",class:"paint"},null,8,ta)),64)),a[0]||(a[0]=t("circle",{cx:"27",cy:"17",r:"2",fill:"currentColor"},null,-1))])],64)):e.scene==="typing"?(F(),C(j,{key:1},[a[3]||(a[3]=Xe('<path d="M21 10V7c0-6 12 1 12-5M4 30v2a2 2 0 0 0 2 2h42a2 2 0 0 0 2-2v-2" data-v-efb80389></path><rect x="4" y="10" width="46" height="21" rx="3" data-v-efb80389></rect><g class="keys" data-v-efb80389><path d="M9 15h2m4 0h2m4 0h2m4 0h2m4 0h2m4 0h5M9 20h5m4 0h2m4 0h2m4 0h2m4 0h2m4 0h2M9 25h4m27 0h5" data-v-efb80389></path><rect class="paint" x="17" y="24" width="19" height="3" rx="1" data-v-efb80389></rect></g>',3))],64)):e.scene==="rain"?(F(),C(j,{key:2},[a[4]||(a[4]=t("path",{d:"M17 22a7 7 0 0 1-1-14 10 10 0 0 1 18 1 6 6 0 0 1 7 2 6 6 0 0 1-1 11Z"},null,-1)),a[5]||(a[5]=t("g",{class:"drops"},[t("path",{d:"m17 26-3 6m10-6-5 10m12-10-3 6m10-6-5 10"})],-1))],64)):e.scene==="traffic"?(F(),C(j,{key:3},[a[6]||(a[6]=Xe('<path d="M2 20h7M5 25h5M2 30h11" data-v-efb80389></path><g class="car" data-v-efb80389><path d="M15 28H12v-7l5-2 5-8h13l7 8 8 2v7h-4m-8 0H24M17 19h25M30 12v7M46 23h3" data-v-efb80389></path><circle class="paint" cx="20" cy="28" r="4" data-v-efb80389></circle><circle class="paint" cx="42" cy="28" r="4" data-v-efb80389></circle></g>',2))],64)):(F(),C("g",aa,[...a[7]||(a[7]=[t("path",{d:"M4 21h8c5 0 5-12 10-12s5 23 10 23 5-11 10-11h8"},null,-1),t("path",{class:"drops",d:"M39 5v9m-4.5-4.5h9M47 13v4m-2-2h4"},null,-1)])]))]))}}),ra=un(sa,[["__scopeId","data-v-efb80389"]]),oa=["aria-label"],ia={class:"source-control"},la={for:"voice"},ua={class:"voice-control"},da=["aria-label","title","disabled"],ca={class:"voice-links"},ma=["disabled","title","aria-label"],pa=["disabled"],fa={role:"status"},ha=["value","aria-label"],ba={class:"scene-bank"},ga={id:"scenes"},_a=["data-scene","aria-pressed","disabled","onClick"],va={class:"scene-actions"},ya=["aria-pressed","disabled"],wa=["disabled"],ka=["disabled"],xa={key:0,class:"fallback",role:"status"},Ma={class:"level-control"},Aa={class:"row"},Sa={for:"level"},Ta={for:"snr"},Fa=["disabled"],Ca=["value"],Ea=["value"],Ra=["disabled","aria-label","aria-valuetext"],Da={class:"measured",id:"actual-snr"},Wa=_e({__name:"SceneMixer",props:Oe({ready:{type:Boolean},fallback:{type:Boolean},achieved:{},engine:{},solo:{type:Boolean},hasNoise:{type:Boolean}},{voice:{required:!0},voiceModifiers:{},scene:{required:!0},sceneModifiers:{},level:{required:!0},levelModifiers:{},seed:{required:!0},seedModifiers:{},renderer:{required:!0},rendererModifiers:{}}),emits:Oe(["preview","retry"],["update:voice","update:scene","update:level","update:seed","update:renderer"]),setup(e){const n=R(()=>{const k=new Intl.DisplayNames(Ze.value,{type:"language"});return[...K].sort((h,v)=>+!!h.title-+!!v.title||h.language.localeCompare(v.language,Ze.value)).map(({id:h,language:v,voice:$,model:L,lang:E,title:O})=>({value:h,label:(O||v)+" · "+$,lang:E,group:O?v.split(" (")[0]:void 0,detail:L+" · "+E.toUpperCase(),keywords:v+" "+k.of(E)}))}),a=ce(e,"voice"),u=R(()=>{const k=K.find(v=>v.id===a.value),h=K.filter(v=>v.script===k?.script);if(k&&h.length>1)return h[(h.indexOf(k)+1)%h.length]}),i=ce(e,"scene"),l=ce(e,"level"),f=ce(e,"seed"),o=ce(e,"renderer"),c=e;function m(){const k=n.value,h=k.findIndex(v=>v.value===a.value);a.value=k[(h+1)%k.length].value}const r=B(l.value),_=[{value:15,label:"light"},{value:6,label:"medium"},{value:0,label:"heavy"}],x=R(()=>i.value==="clean"),y=B(""),w=B(!1),M=k=>se(k,{maximumFractionDigits:1,signDisplay:"exceptZero"})+" dB";ie(l,k=>{r.value=k}),ie([a,i,l,o,f,()=>c.engine,()=>c.fallback],()=>{w.value=!1,y.value=""});async function A(){const k=new URLSearchParams({voice:a.value,scene:i.value,seed:String(f.value),snr:String(l.value),mix:c.fallback?"synthetic":o.value,engine:c.engine}),h=rn("./index.html?"+k);try{await navigator.clipboard.writeText(h),w.value=!0}catch{y.value=h}}return(k,h)=>(F(),C("section",{id:"library",class:"library","aria-label":s(p)("studio.library.label")},[t("div",ia,[t("label",la,g(s(p)("studio.library.voice")),1),t("div",ua,[te(ln,{id:"voice",modelValue:a.value,"onUpdate:modelValue":h[0]||(h[0]=v=>a.value=v),label:s(p)("studio.library.voice"),disabled:!e.ready,options:n.value},null,8,["modelValue","label","disabled","options"]),t("button",{id:"btn-demo",type:"button","aria-label":s(p)("studio.nextVoice"),title:s(p)("studio.nextVoice"),disabled:!e.ready,onClick:m},[...h[9]||(h[9]=[t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M4 12h15m-6-6 6 6-6 6"})],-1)])],8,da)]),t("div",ca,[u.value?(F(),C("button",{key:0,id:"same-script",class:"link-button",type:"button",disabled:!e.ready,title:s(p)("studio.sameScript",{voice:u.value.voice}),"aria-label":s(p)("studio.sameScript",{voice:u.value.voice}),onClick:h[1]||(h[1]=v=>a.value=u.value.id)},[h[10]||(h[10]=t("span",{"aria-hidden":"true"},"⇄",-1)),U(" "+g(u.value.voice),1)],8,ma)):q("",!0),t("button",{id:"share",class:"link-button",type:"button",disabled:!e.ready,onClick:A},[h[11]||(h[11]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"m9 15 6-6m-4-3 2-2a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l3-3"})],-1)),t("span",fa,g(s(p)(w.value?"studio.mixer.copied":"studio.mixer.share")),1)],8,pa)]),y.value?(F(),C("input",{key:0,value:y.value,readonly:"","aria-label":s(p)("studio.mixer.share"),onFocus:h[2]||(h[2]=v=>v.target.select())},null,40,ha)):q("",!0)]),t("fieldset",ba,[t("legend",null,g(s(p)("studio.library.background")),1),t("div",ga,[(F(!0),C(j,null,me(s(bn),v=>(F(),C("button",{key:v,type:"button","data-scene":v,"aria-pressed":v===i.value,disabled:!e.ready,onClick:$=>i.value=v},[te(ra,{scene:v},null,8,["scene"]),t("span",null,g(s(p)("studio.library.scenes."+v)),1)],8,_a))),128))]),t("div",va,[t("button",{id:"solo",class:"link-button",type:"button","aria-pressed":e.solo,disabled:!e.hasNoise,onClick:h[3]||(h[3]=v=>k.$emit("preview"))},[h[12]||(h[12]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M3 9v6h4l5 4V5L7 9H3m13-1q4 4 0 8m3-11q7 7 0 14"})],-1)),U(" "+g(s(p)("studio.mixer.solo")),1)],8,ya),t("button",{class:"link-button",id:"take",type:"button",disabled:x.value||!e.ready,onClick:h[4]||(h[4]=v=>f.value=f.value>=999999?2:f.value+1)},[h[13]||(h[13]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q3 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3"})],-1)),U(" "+g(s(p)("studio.mixer.take")),1)],8,wa),t("button",{id:"renderer",class:"link-button",type:"button",disabled:x.value||!e.ready,onClick:h[5]||(h[5]=v=>e.fallback?k.$emit("retry"):o.value=o.value==="recorded"?"synthetic":"recorded")},g(s(p)(e.fallback?"studio.mixer.retry":o.value==="recorded"?"studio.mixer.legacy":"studio.mixer.recorded")),9,ka)]),e.fallback?(F(),C("p",xa,g(s(p)("studio.mixer.fallback")),1)):q("",!0)]),t("div",Ma,[t("div",Aa,[t("label",Sa,g(s(p)("studio.library.level")),1),t("output",Ta,g(x.value?"—":M(r.value)),1)]),Ce(t("select",{id:"level","onUpdate:modelValue":h[6]||(h[6]=v=>l.value=v),disabled:!e.ready||x.value},[_.some(v=>v.value===l.value)?q("",!0):(F(),C("option",{key:0,value:l.value},g(M(l.value))+" SNR",9,Ca)),(F(),C(j,null,me(_,v=>t("option",{key:v.value,value:v.value},g(s(p)("studio.library.levels."+v.label)),9,Ea)),64))],8,Fa),[[$n,l.value]]),Ce(t("input",{id:"snr","onUpdate:modelValue":h[7]||(h[7]=v=>r.value=v),disabled:!e.ready||x.value,type:"range",min:"-6",max:"24",step:"0.5","aria-label":s(p)("studio.mixer.snr"),"aria-valuetext":M(r.value),style:re({"--level":(r.value+6)/.3+"%"}),onChange:h[8]||(h[8]=v=>l.value=r.value)},null,44,Ra),[[sn,r.value,void 0,{number:!0}]]),t("p",Da,[U(g(s(p)("studio.mixer.measured"))+" ",1),t("b",null,g(e.achieved===null?"—":M(e.achieved)),1)])])],8,oa))}});function $a(e){return e==="rnnoise"||e==="hush"||an&&e==="voice-isolator"||mn.some(n=>n===e)}function Ba(){const e=new URLSearchParams(location.search).get("engine"),n=Bn({backend:$a(e)?e:"rnnoise",attenuationDb:0,vadThreshold:0,lookahead:0});function a(){n.attenuationDb=n.vadThreshold=n.lookahead=0}return{settings:n,resetSettings:a}}const La={class:"topbar"},za=["href"],Na={id:"main"},Oa={class:"intro"},Ua={class:"actions"},Pa=["disabled"],ja={class:"filebutton primary"},Ha=["aria-label","disabled"],Va={id:"studio",class:"studio"},Ia=["data-playing","aria-label"],qa={class:"clip"},Ga={id:"clip-info",role:"status"},Ka={id:"format"},Xa=["lang","hidden"],Za=["id","aria-label","aria-keyshortcuts","title","data-active","disabled","onClick"],Ja=["title"],Qa={class:"transport"},Ya={class:"volume"},es=["aria-expanded","aria-label"],ns={viewBox:"0 0 24 24","aria-hidden":"true"},ts={key:0,d:"m16 9.5 5 5m0-5-5 5"},as={key:0,d:"M18.5 6.8a7.5 7.5 0 0 1 0 10.4"},ss=["value","aria-label","aria-valuetext"],rs=["aria-label"],os={id:"position"},is=["max","value","disabled","aria-label","aria-valuetext"],ls={id:"duration"},us={class:"results"},ds={id:"process-time",role:"status"},cs=["disabled"],ms={class:"settings","aria-labelledby":"settings-title"},ps={class:"row"},fs={id:"settings-title"},hs=["hidden"],bs={for:"ctl-backend"},gs=["hidden"],_s={id:"model-name"},vs={id:"model-description"},ys={key:0,id:"model-specs"},ws=["href"],ks={class:"result-values"},xs=["hidden"],Ms={class:"row"},As=["for"],Ss=["id","for"],Ts=["id","onUpdate:modelValue","max","step","disabled"],Fs={class:"mic-title"},Cs={id:"mic-title"},Es=["hidden"],Rs={class:"row"},Ds={id:"meter-label"},Ws={id:"vad-value"},$s=["aria-valuenow"],Bs=["hidden"],Ls=["disabled"],zs=["disabled"],Ns=["hidden"],Os={href:"./licenses/models.txt"},Us={id:"badge-version"},Ps={id:"badge-isa"},js=["hidden"],Hs=["href"],Vs={href:"./noise/credits.json"},Is=_e({__name:"Studio",setup(e){Zn(["main","library","studio","microphone"]);const{settings:n,resetSettings:a}=Ba(),{voiceId:u,voice:i,scene:l,level:f,seed:o,renderer:c,noise:m,achieved:r,fallback:_,localFile:x,clip:y,denoised:w,clipStatus:M,processStatus:A,loadClip:k,position:h,duration:v,volume:$,activeTrack:L,stopPlayback:E,play:O,seek:G,setVolume:le}=jt(n),{micStatus:X,micError:H,meter:T,bypass:D,startMic:z,stopMic:N}=Zt(n),P=B("loading"),Q=oe(),Y=B(""),V=B(""),Z=R(()=>P.value==="ready"),I=R(()=>Te.wasm.find(S=>Ue(S)===n.backend)),J=B(new URLSearchParams(location.search).get("engine")===n.backend),ve=R(()=>rn(J.value?"./comparison.html?engine="+n.backend+"#frontier":"./comparison.html#frontier")),ue=R(()=>n.backend==="rnnoise"),ae=R(()=>n.backend==="hush"),ee=R(()=>n.backend==="voice-isolator"),_n=R(()=>ee.value?"Voice Isolator · FP16":ae.value?"Hush · 16 kHz":"FastEnhancer · "+n.backend),vn=R(()=>ee.value?p("studio.settings.isolatorDescription"):ae.value?p("studio.settings.hushDescription"):p(`studio.settings.models.${n.backend}`)),yn=R(()=>p(ue.value?"studio.mic.speechEstimate":ae.value?"studio.mic.signalQuality":"studio.mic.outputPeak")),ye=R(()=>!x.value),je=R(()=>x.value?.name??p("studio.clip.sampleName",{language:i.value.title||i.value.language,scene:p(`studio.library.scenes.${l.value}`)})),wn=R(()=>M.value==="ready"?je.value:p(`studio.clip.status.${M.value}`)),kn=R(()=>"https://huggingface.co/"+i.value.repo),He=R(()=>Qe(h.value)),Ve=R(()=>Qe(y.value?v.value:0)),Ie=R(()=>We(h.value,v.value)),we=B(!1),De=R(()=>Math.round($.value*100)),xn=R(()=>De.value+"%"),Mn=R(()=>{const S=H.value;return S?.type==="backendChanged"?p("studio.mic.backendChanged"):S?p("studio.mic.unavailable",{error:Ne(S.error)}):""}),An=R(()=>{const S=A.value;switch(S.type){case"idle":return"";case"loadingModel":return S.engine==="voice-isolator"?p("studio.processing.loadingIsolator"):S.engine==="hush"?p("studio.processing.loadingHush"):p("studio.processing.loadingEnhancer",{engine:S.engine});case"processing":return p("studio.processing.progress",{progress:se(S.percent/100,{style:"percent"})});case"processed":return p("studio.processing.complete",{elapsed:se(S.elapsed,{maximumFractionDigits:0}),speed:se(S.speed,{minimumFractionDigits:1,maximumFractionDigits:S.speed<1?2:1})});case"processingFailed":return p("studio.processing.failed",{error:Ne(S.error)});default:return p(`studio.processing.${S.type}`)}}),Sn=R(()=>{if(L.value==="before")return y.value?.samples;if(L.value==="after")return w.value??void 0;if(L.value==="noise")return m.value??void 0});function qe(S){if(!S.altKey||S.ctrlKey||S.metaKey||S.repeat)return;const d=Ge.find(b=>b.label===S.key.toUpperCase());!d||!y.value||d.id==="after"&&!w.value||(S.preventDefault(),O(d.id))}const Ge=[{id:"before",label:"A"},{id:"after",label:"B"}],Tn=[{id:"attenuation",field:"attenuationDb",max:30,step:1},{id:"vad",field:"vadThreshold",max:.95,step:.05},{id:"lookahead",field:"lookahead",max:6,step:1}];function We(S,d){return(d>0?S/d*100:0)+"%"}function Ke(S){return se(S,{minimumFractionDigits:2,maximumFractionDigits:2})}function Fn(S){const d=n[S];return S==="lookahead"?p("studio.settings.lookahead.value",d):d?S==="attenuationDb"?p("studio.settings.attenuation.value",{value:se(d)}):Ke(d):p("studio.settings.off")}function Cn(S){const d=S.currentTarget,b=d.files?.[0];b&&(x.value=b),d.value=""}function En(){y.value&&w.value&&nt(y.value,w.value,je.value)}function Rn(){X.value==="running"?N():(E(),z())}Ln(()=>{document.title=p("studio.title")});let $e=!0;return Re(()=>{$e=!1,window.removeEventListener("keydown",qe)}),zn(async()=>{window.addEventListener("keydown",qe);try{if(await ht(),!$e)return;Y.value=it(),V.value=st(),P.value="ready",k()}catch(S){if(!$e)return;P.value="failed",Q.value=S}}),(S,d)=>(F(),C(j,null,[t("header",La,[te(In),t("a",{class:"compare",href:ve.value},[t("span",null,g(s(p)("studio.compare")),1),d[16]||(d[16]=U()),d[17]||(d[17]=t("span",{"aria-hidden":"true"},"↗",-1))],8,za),te(Jn),te(Qn)]),t("main",Na,[t("div",Oa,[t("div",null,[t("h1",null,[t("span",null,g(s(p)("studio.heading")),1),d[18]||(d[18]=t("span",null,".",-1))]),t("p",null,g(s(p)("studio.intro")),1)]),t("div",Ua,[ye.value?q("",!0):(F(),C("button",{key:0,id:"btn-demo",type:"button",disabled:!Z.value,onClick:d[0]||(d[0]=b=>x.value=void 0)},g(s(p)("studio.useSamples")),9,Pa)),t("label",ja,[t("input",{id:"file-input",type:"file",accept:"audio/*","aria-label":s(p)("studio.chooseFile"),disabled:!Z.value,onChange:Cn},null,40,Ha),d[19]||(d[19]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M12 16V3m-6 6 6-6 6 6M3 15v6h18v-6"})],-1)),t("span",null,g(s(p)("studio.openAudio")),1)])])]),ye.value?(F(),tn(Wa,{key:0,voice:s(u),"onUpdate:voice":d[1]||(d[1]=b=>de(u)?u.value=b:null),scene:s(l),"onUpdate:scene":d[2]||(d[2]=b=>de(l)?l.value=b:null),level:s(f),"onUpdate:level":d[3]||(d[3]=b=>de(f)?f.value=b:null),seed:s(o),"onUpdate:seed":d[4]||(d[4]=b=>de(o)?o.value=b:null),renderer:s(c),"onUpdate:renderer":d[5]||(d[5]=b=>de(c)?c.value=b:null),ready:Z.value,engine:s(n).backend,"has-noise":!!s(m),solo:s(L)==="noise",fallback:s(_),achieved:s(r),onPreview:d[6]||(d[6]=b=>s(O)("noise")),onRetry:s(k)},null,8,["voice","scene","level","seed","renderer","ready","engine","has-noise","solo","fallback","achieved","onRetry"])):q("",!0),t("div",Va,[t("section",{class:"deck","data-playing":s(L),"aria-label":s(p)("studio.clip.label")},[t("div",qa,[d[20]||(d[20]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M2 10v4m4-8v12m4-16v20m4-16v12m4-10v8m4-6v4"})],-1)),t("strong",Ga,g(wn.value),1),t("span",Ka,g(s(y)?s(p)("studio.clip.format"):""),1)]),t("blockquote",{id:"transcript",lang:s(i).lang,hidden:!ye.value||!s(y)},g(s(i).text),9,Xa),t("div",{id:"waveforms",style:re({"--progress":Ie.value})},[(F(),C(j,null,me(Ge,b=>t("figure",{key:b.id,class:xe({playing:s(L)===b.id})},[t("figcaption",null,[t("button",{id:`play-${b.id}`,type:"button","aria-label":s(p)(`studio.clip.${b.id}.${s(L)===b.id?"pause":"play"}`),"aria-keyshortcuts":"Alt+"+b.label,title:"Alt + "+b.label,"data-active":s(L)===b.id,disabled:b.id==="before"?!s(y):!s(w),onClick:ke=>s(O)(b.id)},null,8,Za),t("h2",null,g(s(p)(`studio.clip.${b.id}.title`)),1),t("span",{class:"track",title:"Alt + "+b.label},[d[21]||(d[21]=t("small",null,"Alt + ",-1)),U(g(b.label),1)],8,Ja)]),te(et,{id:`wave-${b.id}`,track:b.id,samples:b.id==="before"?s(y)?.samples??null:s(w),"aria-label":s(p)(`studio.clip.${b.id}.waveform`),onSeek:d[7]||(d[7]=ke=>s(y)&&s(G)(ke*s(v)))},null,8,["id","track","samples","aria-label"])],2)),64)),t("div",Qa,[te(at,{samples:Sn.value,position:s(h),rate:s(y)?.sampleRate??48e3},null,8,["samples","position","rate"]),t("div",Ya,[t("button",{id:"volume-toggle",type:"button","aria-expanded":we.value,"aria-label":s(p)("studio.clip.volume"),onClick:d[8]||(d[8]=b=>we.value=!we.value)},[(F(),C("svg",ns,[d[23]||(d[23]=t("path",{d:"M4 9v6h4l5 4V5L8 9H4Z"},null,-1)),s($)===0?(F(),C("path",ts)):(F(),C(j,{key:1},[d[22]||(d[22]=t("path",{d:"M16 9.5a3.5 3.5 0 0 1 0 5"},null,-1)),s($)>=.5?(F(),C("path",as)):q("",!0)],64))]))],8,es),we.value?(F(),C("input",{key:0,id:"volume",type:"range",min:"0",max:"100",step:"1",value:De.value,"aria-label":s(p)("studio.clip.volume"),"aria-valuetext":s(p)("studio.clip.volumeValue",{value:De.value}),style:re({"--level":xn.value}),onInput:d[9]||(d[9]=b=>s(le)(b.currentTarget.valueAsNumber/100))},null,44,ss)):q("",!0)]),t("button",{id:"rewind",type:"button","aria-label":s(p)("studio.clip.rewind"),onClick:d[10]||(d[10]=b=>s(G)(0))},[...d[24]||(d[24]=[t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M5 5v14m14-14L9 12l10 7Z"})],-1)])],8,rs),t("span",os,g(He.value),1),t("input",{id:"seek",type:"range",min:"0",max:s(v),step:"0.01",value:s(h),disabled:!s(y),"aria-label":s(p)("studio.clip.position"),"aria-valuetext":s(p)("studio.clip.positionReadout",{position:He.value,duration:Ve.value}),style:re({"--level":Ie.value}),onInput:d[11]||(d[11]=b=>s(G)(b.currentTarget.valueAsNumber))},null,44,is),t("span",ls,g(Ve.value),1)])],4),t("div",us,[t("span",ds,g(An.value),1),t("button",{id:"download",type:"button",disabled:!s(w),onClick:En},[d[25]||(d[25]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("path",{d:"M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"})],-1)),t("span",null,g(s(p)("studio.clip.save")),1)],8,cs)])],8,Ia),t("section",ms,[t("div",ps,[t("h2",fs,g(s(p)("studio.settings.title")),1),t("button",{id:"reset",type:"button",hidden:!ue.value&&!ae.value,onClick:d[12]||(d[12]=(...b)=>s(a)&&s(a)(...b))},g(s(p)("studio.settings.reset")),9,hs)]),t("label",bs,g(s(p)("studio.settings.engine")),1),te(Yt,{modelValue:s(n).backend,"onUpdate:modelValue":[d[13]||(d[13]=b=>s(n).backend=b),d[14]||(d[14]=b=>J.value=!0)],disabled:s(X)==="starting"},null,8,["modelValue","disabled"]),t("div",{id:"model-card",hidden:ue.value},[ue.value?q("",!0):(F(),C(j,{key:0},[t("strong",_s,g(_n.value),1),t("p",vs,g(vn.value),1),ae.value?q("",!0):(F(),C("dl",ys,[t("div",null,[t("dt",null,g(s(p)("studio.settings.runtime")),1),t("dd",null,g(ee.value?"ONNX Runtime · CPU":"ONNX Runtime Web"),1)]),t("div",null,[t("dt",null,g(s(p)("studio.settings.sampleRate")),1),d[26]||(d[26]=t("dd",null,"48 kHz",-1))]),t("div",null,[t("dt",null,g(s(p)("studio.settings.processing")),1),t("dd",null,g(s(p)("studio.settings.onDevice")),1)])])),I.value?(F(),C("a",{key:1,class:"engine-result",href:ve.value},[t("span",null,[U(g(s(p)("studio.settings.measured"))+" ",1),d[27]||(d[27]=t("span",{"aria-hidden":"true"},"↗",-1))]),t("span",ks,[t("b",null,g(s(se)(I.value.quality,{minimumFractionDigits:2}))+" dB",1),d[28]||(d[28]=U(" SI-SDR ",-1)),t("b",null,g(s(qn)(I.value)),1),U(" "+g(s(p)("studio.settings.realtime")),1)])],8,ws)):q("",!0)],64))],8,gs),(F(),C(j,null,me(Tn,b=>t("div",{key:b.id,class:"field",hidden:!ue.value&&!(ae.value&&b.id==="attenuation")},[t("div",Ms,[t("label",{for:`ctl-${b.id}`},g(s(p)(`studio.settings.${b.id}.label`)),9,As),t("output",{id:`out-${b.id}`,for:`ctl-${b.id}`},g(Fn(b.field)),9,Ss)]),Ce(t("input",{id:`ctl-${b.id}`,"onUpdate:modelValue":ke=>s(n)[b.field]=ke,type:"range",min:"0",max:b.max,step:b.step,disabled:!ue.value&&!(ae.value&&b.id==="attenuation"),style:re({"--level":We(s(n)[b.field],b.max)})},null,12,Ts),[[sn,s(n)[b.field],void 0,{number:!0}]]),t("p",null,g(s(p)(`studio.settings.${b.id}.description`)),1)],8,xs)),64))])]),t("section",{id:"microphone",class:xe(["mic",{"files-only":ee.value}]),"aria-labelledby":"mic-title"},[t("div",Fs,[d[29]||(d[29]=t("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},[t("rect",{x:"9",y:"2",width:"6",height:"13",rx:"3"}),t("path",{d:"M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8"})],-1)),t("div",null,[t("h2",Cs,g(s(p)("studio.mic.title")),1),t("p",null,g(s(p)(ee.value?"studio.mic.filesOnly":"studio.mic.headphones")),1)])]),t("div",{class:"meter-block",hidden:ee.value},[t("div",Rs,[t("span",Ds,g(yn.value),1),t("output",Ws,g(Ke(s(T))),1)]),t("div",{class:"meter",role:"meter","aria-labelledby":"meter-label","aria-valuemin":"0","aria-valuemax":"1","aria-valuenow":Number(s(T).toFixed(2))},[t("div",{id:"vad-meter",style:re({width:We(s(T),1)})},null,4)],8,$s)],8,Es),t("label",{class:"checkbox",hidden:ee.value},[Ce(t("input",{id:"ctl-bypass",disabled:ee.value,"onUpdate:modelValue":d[15]||(d[15]=b=>de(D)?D.value=b:null),type:"checkbox"},null,8,Ls),[[Nn,s(D)]]),t("span",null,g(s(p)("studio.mic.bypass")),1)],8,Bs),t("button",{id:"btn-mic",type:"button",disabled:!Z.value||ee.value||s(X)==="starting",class:xe({danger:s(X)==="running"}),onClick:Rn},g(s(p)(`studio.mic.status.${s(X)}`)),11,zs),t("p",{id:"mic-error",role:"alert",hidden:!s(H)},g(Mn.value),9,Ns)],2),t("footer",null,[t("span",null,[t("a",Os,g(s(p)("studio.footer.modelCredits")),1),d[30]||(d[30]=U(" · WebAssembly ",-1)),t("strong",{id:"badge-status",class:xe({ok:Z.value,bad:P.value==="failed"})},g(s(p)(`studio.footer.${P.value}`,{error:Q.value?s(Ne)(Q.value):""})),3),d[31]||(d[31]=U(" · ",-1)),t("span",Us,g(Y.value),1),d[32]||(d[32]=U(" · ",-1)),t("span",Ps,g(V.value),1)]),t("span",{id:"credits",hidden:!ye.value},[t("span",null,g(s(p)("studio.footer.generatedSpeech")),1),d[35]||(d[35]=U(" · ",-1)),t("a",{id:"voice-model",href:kn.value},g(s(i).model)+" ↗",9,Hs),s(m)?(F(),C(j,{key:0},[d[33]||(d[33]=U(" · ",-1)),t("span",null,g(s(p)(s(_)||s(c)!=="recorded"?"studio.mixer.synthetic":"studio.mixer.field")),1),d[34]||(d[34]=U(" · ",-1)),t("a",Vs,g(s(p)("studio.mixer.credits")),1)],64)):q("",!0)],8,js)])])],64))}});await On();Un(Is).use(Pn).mount("#app");
