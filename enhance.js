/* FINAL V2.1 — visual-only enhancement; original simulation and saves unchanged. */
(()=>{'use strict';
const style=document.createElement('style');style.textContent=`
.game[data-view="cam"] .stage{position:sticky;top:0;z-index:5;height:clamp(180px,45svh,540px);aspect-ratio:auto;box-shadow:0 8px 24px #000}
.eventpanel:not([hidden]){position:fixed;z-index:8;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,850px);max-height:88svh;overflow:auto;margin:0;padding:20px;background:linear-gradient(135deg,#242722,#101310);border:3px ridge #858578;box-shadow:0 0 0 100vmax #000a,0 20px 70px #000;animation:incidentIn .32s ease-out}
.eventpanel button{min-height:54px}.eventpanel img{max-height:32svh}.eventpanel h2,.end.attack h2{font-family:"Yu Mincho","Hiragino Mincho ProN",serif;letter-spacing:.15em;text-shadow:2px 1px #702d26,-1px 0 #343b35}
@keyframes incidentIn{from{opacity:0;transform:translate(-50%,-47%) scale(.96)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}
#fxlayer{position:fixed;inset:0;pointer-events:none;z-index:20;opacity:0;background:#000}#fxlayer.fade{animation:filmFade 1.5s ease both}#fxlayer.hit{animation:filmHit .65s ease both;background:radial-gradient(ellipse,transparent,#480b09 85%)}#fxlayer.signalnoise{animation:filmNoise .38s steps(3,end) both;background:repeating-linear-gradient(0deg,#b6c5ad44 0 2px,#0008 2px 7px)}
@keyframes filmFade{0%{opacity:1}35%{opacity:.95}100%{opacity:0}}@keyframes filmHit{0%{opacity:.65}100%{opacity:0}}@keyframes filmNoise{0%{opacity:.65}100%{opacity:0}}
.feed:not(.room):before{content:"";position:absolute;inset:-15%;z-index:3;pointer-events:none;background:repeating-linear-gradient(0deg,transparent 0 13px,#c4d5bc13 14px 15px,transparent 16px 32px);animation:scanroll 4s linear infinite}@keyframes scanroll{to{transform:translateY(32px)}}
.motionmesh{position:absolute;z-index:1;pointer-events:none;transform:translate(-50%,-50%);filter:brightness(.83) saturate(.58) contrast(1.04) drop-shadow(2px 4px 3px #0008)}.feed.lit .motionmesh{filter:brightness(1.42) saturate(.65)}.feed.offline .motionmesh{visibility:hidden}.motionmesh.ghost{opacity:.88;filter:brightness(.73) saturate(.5)}.motionmesh.signal{filter:brightness(.95) saturate(.4);mix-blend-mode:screen}.motionmesh.shadow{filter:brightness(.68) saturate(.25)}
.eventartwrap{position:relative;overflow:hidden;min-height:150px;max-height:32svh;background:#0b0d0b;border:1px solid #4a5145}.eventartwrap #eventart{display:block;border:0;object-fit:cover;min-height:150px}.eventartwrap.animated #eventart{filter:brightness(.34) blur(2px)}.eventartwrap .motionmesh{width:100%;height:100%;left:50%;top:50%;filter:brightness(.88) saturate(.7)}
.end:not(.attack) .endart,#daybreak:not([hidden]) .endart{animation:slowfilm 12s ease-out both}.end:not(.attack) .endbody,#daybreak:not([hidden]) .endbody{animation:storyreveal 2.5s both}@keyframes slowfilm{from{transform:scale(1.08);filter:brightness(.15)}to{transform:scale(1);filter:brightness(.85)}}@keyframes storyreveal{0%,30%{opacity:0;transform:translateY(10px)}100%{opacity:1;transform:none}}
@media(max-width:700px){.game[data-view="cam"] .stage{height:clamp(160px,36svh,320px)}.eventpanel:not([hidden]){padding:12px;grid-template-columns:1fr}.eventpanel img,.eventartwrap{max-height:23svh;min-height:80px}}
@media(prefers-reduced-motion:reduce){#fxlayer{display:none}.feed:before,.creature,.anomaly,.windowghost,.stage,.endart,.endbody{animation:none!important}}
body.calm #fxlayer,body.calm .feed:before{display:none}body.calm .stage,body.calm .endart,body.calm .endbody,body.calm .creature,body.calm .anomaly,body.calm .windowghost{animation:none!important}
`;document.head.append(style);
let fxlayer=document.createElement('div');fxlayer.id='fxlayer';fxlayer.setAttribute('aria-hidden','true');document.body.prepend(fxlayer);
const calmMotion=()=>document.body.classList.contains('calm')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const fx=kind=>{if(calmMotion())return;fxlayer.className='';void fxlayer.offsetWidth;fxlayer.className=kind};
const oldShow=show;show=function(k){oldShow(k);fx('fade')};
const oldSelect=select;select=function(c){oldSelect(c);if(S?.running)fx('signalnoise')};
const oldAdvance=advance;advance=function(m,reason){oldAdvance(m,reason);if(S?.running&&m.stage>=2&&S.view==='cam'&&S.cam===m.cam)fx('hit')};
const oldFinish=finish;finish=function(k,id,why){oldFinish(k,id,why);fx(k==='lost'?'hit':'fade')};
// A different movement field for each entity. x,y are normalized sprite coordinates.
// Piecewise affine mesh: shoulders, limbs, head and torso move independently.
const sin=Math.sin,cos=Math.cos,pi=Math.PI;
function deform(id,x,y,t,stage,calm=false){if(calm)return [0,0];let q=x-.5,side=q<0?-1:1,edge=Math.abs(q)*2,head=Math.max(0,1-y*3.2),feet=Math.max(0,(y-.5)*2),mid=sin(pi*y),a=1+stage*.19,u=0,v=0;
 switch(id){
 case 0:u=.004*sin(t*1.3+y*3)*mid;v=.004*sin(t*1.8)*mid;break; // nearly still, breathing
 case 1:u=.035*sin(t*4+y*5+side)*edge+.018*sin(t*2);v=.052*sin(t*4+q*8)*edge-.012*cos(t*2);break; // alternating ceiling limbs
 case 2:u=.04*sin(t*2.1)*head+.012*sin(t*3)*mid;v=.017*sin(t*2.1+q*5)*head;break; // smile and head tilt
 case 3:u=.065*sin(t*2.5+y*7+q*4)*edge;v=.038*sin(t*2+y*6)*mid;break; // tendrils
 case 4:u=.026*sin(t*3+q*5)*edge;v=.035*sin(t*3+q*7)*feet+.014*cos(t*1.6);break; // fingers and breath
 case 5:u=.035*sin(t*1.7)*head+.035*sin(t*3+q*7)*edge;v=.025*sin(t*3+q*6)*feet;break; // window reach
 case 6:u=.025*sin(t*2+y*4)+.018*sin(t*4)*side*edge;v=.018*cos(t*3+y*4);break; // echo sway
 case 7:u=.018*sin(t*2)*head+.012*sin(t*3+y*3)*mid;v=.02*sin(t*4)*mid;break; // sobbing
 case 8:u=.075*sin(t*5+y*7+side*1.7)*edge+.045*sin(t*3+y*5);v=.065*cos(t*5+q*8+y*3)*edge+.025*sin(t*4);break; // contorted limbs, crawl
 case 9:u=.075*sin(Math.floor(t*9)*2.7+y*31);v=.008*sin(t*5+y*9);break; // signal tearing
 case 10:if(stage>0){let k=Math.floor(t*1.1)%3-1;u=.06*k*head+.018*k*mid;v=.012*k*q}break; // mannequin only after posture change
 case 11:u=.025*sin(t*1.6+y*4)*edge;v=.012*sin(t*2)*mid;break; // looming
 case 12:u=.018*sin(t*2.8)*mid;v=.025*sin(t*2.8+q*5)*feet;break; // heavy suit
 case 13:u=.052*sin(t*2.6)*head;v=.016*sin(t*2.6+q*6)*head;break; // mask tilt
 case 14:u=.06*sin(t*5+q*12+y*7)*edge;v=.05*cos(t*5+q*12)*mid;break; // many hands
 case 15:u=.03*sin(t*2+y*4);v=.04*cos(t*2)*mid;break; // floating respirator
 case 16:u=.025*sin(t*3+y*5)+.04*sin(t*4+y*9)*edge;v=.035*sin(t*4+q*7)*feet;break; // chains
 case 17:u=.07*sin(t*1.8)*head;v=.026*sin(t*1.8+q*5)*head;break; // neck tilt
 case 18:u=.04*sin(t*3+y*8+q*4)*edge;v=.026*sin(t*2+y*6)*mid;break; // cloth ripple
 case 19:u=.065*sin(t*2.5+y*7+q*5)*edge;v=.04*sin(t*3+y*5)*mid;break; // smoke
 case 20:u=.025*sin(t*2.2+y*4)*mid+.035*sin(t*2.2)*edge;v=.015*cos(t*2.2)*feet;break; // swinging lantern
 case 21:u=.025*sin(t*1.4+y*3)*mid;v=.014*sin(t*2+q*5);break; // mirror
 case 22:u=.035*sin(t*2.5)*head;v=.02*cos(t*2.5+q*4)*head;break; // bell swing
 case 23:u=.075*sin(t*4+y*4)*side*edge;v=.065*cos(t*4+q*6)*edge+.015*sin(t*2);break; // wings
 }
 // FINAL V2.3: per-species stage silhouettes (lean, lateral spread, crouch and head-turn),
 // held at contact points. These supplement the existing movement fields rather than alter simulation.
 const shapes=[[.005,.015,.008,.01],[.02,.15,-.08,.04],[.06,-.02,.06,.11],[-.05,.2,.12,.01],[.04,.12,.08,.08],[.04,.06,.01,.11],[.09,.035,.02,.06],[-.025,-.055,.085,.02],[.11,.19,.22,.08],[.05,.04,.02,.16],[.06,.01,.02,.18],[-.045,.06,.02,.09],[.05,.08,.08,.01],[-.025,.025,.02,.16],[.02,.22,.10,.06],[.02,.04,.06,.05],[-.09,.09,.08,.025],[.09,.025,.01,.2],[.025,.13,.085,.02],[.03,.24,.14,.03],[-.035,.09,.035,.08],[.025,.025,.035,.13],[.05,.06,.03,.15],[.02,.27,.08,.04]];
 let [lean,spread,crouch,turn]=shapes[id],progress=stage/3,hold=id===10&&stage===0?0:1,beat=(Math.floor(t*(id===8?4:id===9?8:1.8))%4-1.5)/1.5;
 u+=hold*(lean*progress*(1-y)+spread*progress*q*mid+turn*head*beat*(.15+.45*progress));v+=hold*crouch*progress*(1-y)*mid;
 let anchor=id===1?Math.min(1,y*4):[9,15,19,23].includes(id)?1:Math.min(1,(1-y)*4);return [u*a*(.4+.6*anchor),v*a*anchor]}
const meshes=new Map();const cache=new Map();function imageFor(id){if(!cache.has(id)){let im=new Image();im.src=A['sprite'+id]||A['portrait'+id];cache.set(id,im)}return cache.get(id)}
function addMesh(parent,id,stage,source=null,opts={}){let cv=document.createElement('canvas');cv.className='motionmesh'+(id===3||id===19?' shadow':id===9?' signal':'')+(opts.ghost?' ghost':'');cv.setAttribute('aria-hidden','true');cv.width=320;cv.height=320;for(let k of ['width','height','left','top'])cv.style[k]=source?.style[k]||opts[k]||'100%';if(opts.flip)cv.style.transform='translate(-50%,-50%) scaleX(-1)';parent.append(cv);meshes.set(cv,{im:imageFor(id),id,stage,source,ready:false,seed:id*.39});return cv}
// Triangle texture mapping with small overlap to avoid seams on mobile Canvas2D.
function tri(ctx,im,s,d){let [a,b,c]=s,[p,q,r]=d,den=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(!den)return;let A1=((q[0]-p[0])*(c[1]-a[1])-(r[0]-p[0])*(b[1]-a[1]))/den,B1=((q[1]-p[1])*(c[1]-a[1])-(r[1]-p[1])*(b[1]-a[1]))/den,C1=((r[0]-p[0])*(b[0]-a[0])-(q[0]-p[0])*(c[0]-a[0]))/den,D1=((r[1]-p[1])*(b[0]-a[0])-(q[1]-p[1])*(c[0]-a[0]))/den;let cx=(p[0]+q[0]+r[0])/3,cy=(p[1]+q[1]+r[1])/3;ctx.save();ctx.beginPath();for(let i=0;i<3;i++){let z=d[i],dx=z[0]-cx,dy=z[1]-cy,l=Math.hypot(dx,dy)||1;ctx[i?'lineTo':'moveTo'](z[0]+dx/l*.55,z[1]+dy/l*.55)}ctx.closePath();ctx.clip();ctx.transform(A1,B1,C1,D1,p[0]-A1*a[0]-C1*a[1],p[1]-B1*a[0]-D1*a[1]);ctx.drawImage(im,0,0);ctx.restore()}
function meshFrame(now=performance.now()){if(document.hidden)return;for(let [cv,o] of meshes){if(!cv.isConnected){meshes.delete(cv);continue}if(cv.closest('[hidden]'))continue;let im=o.im;if(!im.complete||!im.naturalWidth)continue;let box=cv.getBoundingClientRect();if(!box.width||!box.height)continue;let ratio=Math.min(1,480/Math.max(box.width,box.height)),w=Math.max(16,Math.round(box.width*ratio)),h=Math.max(16,Math.round(box.height*ratio));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}let ctx=cv.getContext('2d'),calm=calmMotion(),t=Math.floor(now/100)/10+o.seed;let scale=Math.min(w*.86/im.naturalWidth,h*.86/im.naturalHeight),dw=im.naturalWidth*scale,dh=im.naturalHeight*scale,ox=(w-dw)/2,oy=(h-dh)/2;ctx.clearRect(0,0,w,h);if(calm||(o.id===10&&o.stage===0)){ctx.drawImage(im,ox,oy,dw,dh)}else{let nx=5,ny=8,src=[],dst=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){let x=i/nx,y=j/ny,[u,v]=deform(o.id,x,y,t,o.stage);src.push([x*im.naturalWidth,y*im.naturalHeight]);dst.push([ox+(x+u)*dw,oy+(y+v)*dh])}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;for(let ids of [[a,b,c],[b,d,c]])tri(ctx,im,ids.map(i=>src[i]),ids.map(i=>dst[i]))}}if(!o.ready){if(o.source)o.source.style.opacity='0';o.ready=true}}}
const oldFeed=feed;feed=function(el,c,room=false){oldFeed(el,c,room);if(el!==$('mainfeed'))return;let m=room?null:here(c);let im=el.querySelector('img.creature');if(m&&im&&!el.querySelector('canvas.motionmesh'))addMesh(el,m.id,m.stage,im,{flip:m.decoy===c});let g=el.querySelector('.windowghost');if(g&&!el.querySelector('canvas.motionmesh'))addMesh(el,5,2,g,{ghost:true,width:'27%',height:'63%',left:'87%',top:'40%'});};
const art=$('eventart'),wrap=document.createElement('div');wrap.className='eventartwrap';art.before(wrap);wrap.append(art);
const oldEvent=renderEvent;renderEvent=function(e){oldEvent(e);let key=e.bad&&e.cause!==5&&[0,1,3,6,7].includes(e.id)?String(e.cause):'';if(wrap.dataset.motion!==key){wrap.dataset.motion=key;wrap.querySelector('canvas')?.remove();wrap.classList.toggle('animated',!!key);if(key)addMesh(wrap,e.cause,2,null,{width:'100%',height:'100%',left:'50%',top:'50%'})}};
const oldRender=render;render=function(){if(S?.running)$('game').dataset.view=S.view;oldRender()};
setInterval(meshFrame,100);
// Keep V2 audio recovery and accessibility controls.
function unlockAudio(test=false){if(!sound)return;initAudio();if(!audio)return;try{let b=audio.createBuffer(1,1,audio.sampleRate),n=audio.createBufferSource();n.buffer=b;n.connect(audio.destination);n.start();audio.resume().then(()=>{volume();if(test)tone(440,.25,.18,'triangle',0,440)}).catch(()=>{})}catch{}}
for(let ev of ['pointerup','touchend'])document.addEventListener(ev,()=>{if(sound&&S?.running&&audio?.state!=='running')unlockAudio()}, {passive:true,capture:true});
let ab=document.createElement('button');ab.textContent='音声復旧';ab.onclick=()=>{sound=true;unlockAudio(true);render();msg('テスト音が聞こえるか確認してください。');render()};$('mute').after(ab);
let calm=document.createElement('button');calm.textContent='演出軽減';calm.onclick=()=>{let on=document.body.classList.toggle('calm');calm.textContent=on?'演出軽減 ON':'演出軽減';try{localStorage.setItem('bulkhead5-calm',on?'1':'0')}catch{}};$('pause').after(calm);try{if(localStorage.getItem('bulkhead5-calm')==='1'){document.body.classList.add('calm');calm.textContent='演出軽減 ON'}}catch{}
let oldInit=initAudio;initAudio=function(){oldInit();if(audio&&bed&&!bed.datasetV2){bed.datasetV2=true;for(let [hz,v] of [[145,.035],[192,.022],[285,.012]]){let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=hz;g.gain.value=v;o.connect(g).connect(bed);o.start()}}};
$('door').onclick=()=>act('door');$('light').onclick=()=>act('light');$('alarm').onclick=()=>act('alarm');$('room').onclick=()=>goRoom();$('eventreturn').onclick=()=>goRoom(true);
// Exposed only for deterministic visual regression tests.
window.BHMotion={deform,meshFrame,meshes};
})();
