/* 零番隔壁 FINAL — approved animated assets, 2026-12-15. */
(()=>{'use strict';
const base='motion/';
const posters=window.BHFinalPosters||{};
const clips={
  'crawler_walk.webp':{w:384,h:260,box:[54/384,49/260,337/384,245/260]},
  'ceiling_side.webp':{w:570,h:270,box:[31/570,27/270,540/570,233/270]},
  'ceiling_front.webp':{w:510,h:269,box:[0,0,1,1]},
  'window_face.webp':{},
  'crawler_death.webp':{},'ceiling_death.webp':{},'window_death.webp':{}
};
const deaths={1:['ceiling_death.webp',3600],5:['window_death.webp',2880],8:['crawler_death.webp',3600]};
const reduce=()=>document.body.classList.contains('calm')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const ready=new Map();
for(const name of Object.keys(clips)){
  const im=new Image();ready.set(name,im);im.src=base+name;
}
const available=name=>{let im=ready.get(name);return !!(im?.complete&&im.naturalWidth);};
const srcFor=(name,still)=>still||!available(name)?posters[name]||null:base+name;
// Restore the exact original apparition (head AND hand), not the cropped V0.2 face.
const originalWindow=A.glass||posters['window_face.webp'];
if(originalWindow){A.portrait5=originalWindow;A.death5=originalWindow;}
const css=document.createElement('style');css.textContent=`
.bh-final-motion{position:absolute;z-index:2;pointer-events:none;object-fit:contain;transform:translate(-50%,-50%);filter:brightness(.78) saturate(.65) contrast(1.06) drop-shadow(1px 2px 2px #0008);animation:none!important;transition:none!important}
.feed.lit .bh-final-motion{filter:brightness(1.35) saturate(.6)}.feed.offline .bh-final-motion{visibility:hidden}
.feed.bh-final-active .poseframe,.feed.bh-final-active .motionmesh,.feed.bh-final-active .creature{visibility:hidden!important}
.feed.bh-final-window .motionmesh{visibility:hidden!important}.feed.bh-final-window .windowghost{left:74%;top:17%;width:26%;height:44%;animation:none!important;transform:none!important;transition:none!important;filter:brightness(.92) saturate(.8);mask-image:linear-gradient(90deg,transparent,#000 5%,#000 98%,transparent);}
#end[data-entity="5"] .story-frame .endart{background-size:contain!important;background-position:center!important;background-color:#000!important;animation:none!important;filter:none!important;transform:none!important}
.bh-final-death.bh-window-original{animation:bhWindowApproach 2.88s ease-in-out both!important;transform-origin:center}
@keyframes bhWindowApproach{0%{transform:scale(.97);filter:brightness(.65)}45%{transform:scale(1);filter:brightness(.92)}68%{transform:scale(1);filter:brightness(1.18)}78%{transform:scale(1);filter:brightness(.48)}100%{transform:scale(1);filter:brightness(0)}}
.bh-final-death{position:absolute;inset:0;width:100%;height:100%;z-index:5;object-fit:contain;background:#000;pointer-events:none;animation:none!important;filter:none!important}
.story-frame.bh-final-death-active .endart{animation:none!important}.story-frame.bh-final-death-active .attack-film{display:none!important}
.story-frame.bh-final-death-done .bh-final-death{visibility:hidden}.story-frame.bh-final-death-done .endart{background-image:none!important;background-color:#000!important;animation:none!important}
`;document.head.append(css);
function cleanFeed(el){el.classList.remove('bh-final-active','bh-final-window');el.querySelector('.bh-final-motion')?.remove();}
function draw(el,c,m,room=false){
  if(room){
    const g=el.querySelector('.windowghost');const src=g?originalWindow:null;
    if(!g||!src){cleanFeed(el);return false;}
    el.classList.add('bh-final-window');
    if(g.dataset.finalSrc!==src){g.dataset.finalSrc=src;g.style.backgroundImage='url("'+src+'")';}
    g.style.backgroundPosition='center';g.style.backgroundSize='contain';g.style.backgroundRepeat='no-repeat';g.style.opacity='1';g.style.visibility='visible';
    return true;
  }
  if(!m||![1,8].includes(m.id)){cleanFeed(el);return false;}
  const st=Math.max(0,Math.min(3,m.stage));
  // Side-on traversal at a distance, front-facing approach in close stages.
  const name=m.id===8?'crawler_walk.webp':st<2?'ceiling_side.webp':'ceiling_front.webp';
  const src=srcFor(name,reduce()||el!==$('mainfeed'));
  if(!src){cleanFeed(el);return false;}
  const b=clips[name], [l,t,r,d]=b.box;
  const ceiling=m.id===1;let [x,y]=BHPlacement.lanes[c][st];
  let h=[.25,.40,.64,1.02][st]*1.34*[.73,.73,.76,.85][st];
  if(ceiling){x=[.53,.49,.52,.50][st];y=[.12,.09,.035,-.045][st];h=[.20,.28,.40,.62][st]*1.24;}
  const ar=el.clientWidth/Math.max(1,el.clientHeight)||4/3;
  let hh=h/Math.max(.2,d-t),ww=hh*(b.w/b.h)/ar;
  if(ww>1.32){hh*=1.32/ww;ww=1.32;}
  const ay=ceiling?t:d,ax=(l+r)/2;
  let node=el.querySelector('.bh-final-motion');
  if(!node){node=document.createElement('img');node.className='bh-final-motion';node.alt=M[m.id].name;el.append(node);}
  if(node.dataset.finalSrc!==src){node.dataset.finalSrc=src;node.src=src;}
  node.style.width=100*ww+'%';node.style.height=100*hh+'%';node.style.left=100*(x+ww*(.5-ax))+'%';node.style.top=100*(y+hh*(.5-ay))+'%';
  const sh=el.querySelector('.ground-shadow');if(sh&&!ceiling){sh.style.left=100*x+'%';sh.style.top=100*Math.min(1.04,y)+'%';sh.style.width=Math.max(6,ww*55)+'%';sh.style.height=Math.max(1.8,hh*7)+'%';}
  el.classList.add('bh-final-active');return true;
}
let timer=null,token=0;
function clearDeath(){token++;clearTimeout(timer);timer=null;document.querySelectorAll('.bh-final-death').forEach(n=>n.remove());document.querySelectorAll('.bh-final-death-active,.bh-final-death-done').forEach(n=>n.classList.remove('bh-final-death-active','bh-final-death-done'));}
function death(id,frame){
  if(id===5&&originalWindow&&!reduce()){
    clearDeath();const serial=token;
    const img=document.createElement('img');img.className='bh-final-death bh-window-original';img.alt='襲撃記録：'+M[id].name;frame.classList.add('bh-final-death-active');frame.append(img);
    img.onload=()=>{if(serial!==token||!img.isConnected)return;window.BHSound?.syncDeath(id,true);timer=setTimeout(()=>{if(serial===token&&img.isConnected)frame.classList.add('bh-final-death-done');},2880);};
    img.onerror=()=>{if(serial===token)clearDeath();};img.src=originalWindow;return true;
  }
  const entry=deaths[id];if(!entry||reduce()||!available(entry[0]))return false;
  const [name,duration]=entry;clearDeath();const serial=token;
  const img=document.createElement('img');img.className='bh-final-death';img.alt='襲撃記録：'+M[id].name;frame.classList.add('bh-final-death-active');frame.append(img);
  img.onload=()=>{if(serial!==token||!img.isConnected)return;window.BHSound?.syncDeath(id,true);clearTimeout(timer);timer=setTimeout(()=>{if(serial!==token||!img.isConnected)return;frame.classList.add('bh-final-death-done');},duration);};
  img.onerror=()=>{if(serial===token)clearDeath();};
  // A unique URL restarts the animated WebP on each encounter; stop at the approved clip duration.
  img.src=base+name+'?incident='+Date.now()+'-'+serial;
  return true;
}
window.BHFinalMotion={draw,death,clearDeath,available};
})();
