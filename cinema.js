/* FINAL V2.3 — photographic control desk, entity-specific scale and behavior, pose cuts. */
(()=>{'use strict';
const generated=[0,1,2,5,8];
const calm=()=>document.body.classList.contains('calm')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const css=document.createElement('style');css.textContent=`
.game[data-view="cam"] #monitorShell{background:linear-gradient(#0e1414a0,#090d0dd0),url("${A.metal}") center/180px 70px;border-color:#68675a;box-shadow:inset 0 0 0 4px #111517,0 6px 24px #000b}
.game[data-view="cam"] #stage{border:9px solid #030506;box-shadow:0 0 0 2px #7a7768,0 0 0 7px #26292a,inset 0 0 16px #000; border-radius:12px}
#console{background:linear-gradient(#0c1212b0,#0b1010d9),url("${A.paneldeck}") center/cover;border:3px ridge #5b5b50;border-radius:0 0 9px 9px;padding:12px 14px 14px}
#console .consolehead{border-bottom:1px solid #797969;box-shadow:0 2px #050606;margin-bottom:8px;padding:3px 5px 7px}
#console .consolehead .mono{color:#e4d8b8;text-shadow:0 2px #000;letter-spacing:.12em}
#console .actions{background:linear-gradient(#0a0e0ea0,#0d1111e0),url("${A.paneldeck}") center/cover;padding:9px;gap:10px;border:2px inset #777361}
#console .action{display:grid;grid-template-rows:48px auto auto;justify-items:center;align-content:center;min-height:94px;gap:3px;background:linear-gradient(#252a29ef,#121614f5),url("${A.metal}") center/120px;border:2px ridge #68675a;box-shadow:0 3px 0 #000, inset 0 0 0 2px #111;letter-spacing:.04em;font-size:13px;color:#e6dfcc;text-shadow:0 1px 2px #000;border-radius:3px}
#console .action b{box-sizing:border-box;display:grid;place-items:center;width:clamp(58px,11vw,100px);height:46px;padding:3px 6px;border:0;border-radius:4px;box-shadow:0 3px 3px #000b,inset 0 0 4px #0008;color:#0c0c08;font-size:22px;text-shadow:0 1px #e7d4a355;line-height:1;background-size:100% 100%;background-repeat:no-repeat}
#console .action.door b{background-image:linear-gradient(#a3212477,#640b0b99),url("${A.keyred}");color:#ffe0c3;text-shadow:0 1px #210a05}
#console .action.light b{background-image:linear-gradient(#dd9a2133,#76501144),url("${A.keyamber}");color:#352309}
#console .action.alarm b{background-image:linear-gradient(#ac472055,#44170b66),url("${A.keygrey}");color:#eeb999}
#console .action.light.on b{filter:brightness(1.45);box-shadow:0 0 10px #ffc25a}
#console .action:active:not(:disabled) b{transform:translateY(3px);filter:brightness(1.25)}
#console .action:disabled{opacity:.65}#console .action span{font:10px system-ui;color:#bcb9a9}
#console #room{background:linear-gradient(#4a4a41a0,#1c211ef0),url("${A.keygrey}") center/100% 100%;border:2px ridge #69695d;min-height:46px;color:#e8dfce}
#cams .cam{background:linear-gradient(#2e302ac9,#101410ee),url("${A.metal}") center/120px 50px;border:2px ridge #67675b;padding:4px;box-shadow:0 3px #000}
#cams .cam .caption{grid-template-columns:minmax(36px,1fr) auto;align-items:center;gap:4px}#cams .cam .caption b{background:linear-gradient(#9d8f6755,#28261b66),url("${A.keygrey}") center/100% 100%;border-radius:3px;display:grid;place-items:center;height:26px;color:#e5ddc4;text-shadow:0 1px #000;box-shadow:0 2px 2px #000;font-size:14px}
#cams .cam.selected .caption b{background:linear-gradient(#388d3833,#215f2455),url("${A.keygreen}") center/100% 100%;color:#eaffd1;text-shadow:0 1px #152c0c;box-shadow:0 0 6px #8fff6577}
#cams .cam.critical .caption b{box-shadow:0 0 6px #ff6c48;color:#ffd4ac}#cams .cam .caption i{margin-right:3px}
#console .channel-label{padding-top:9px;color:#e1d8bc}
.poseframe{position:absolute;z-index:2;pointer-events:none;transform:translate(-50%,-50%);object-fit:contain;filter:brightness(.78) saturate(.65) contrast(1.06) drop-shadow(1px 2px 2px #0008)}
.poseframe.bust{mask-image:linear-gradient(#000 0 78%,transparent 100%)}.feed.lit .poseframe{filter:brightness(1.35) saturate(.6)}.feed.offline .poseframe{visibility:hidden}
.window-film{position:absolute;inset:0;z-index:1;background-position:center;background-size:cover;mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);filter:brightness(.76) saturate(.65);pointer-events:none}
.pose-source{visibility:hidden!important}.pose-shadow{z-index:1}
.attack-film{position:absolute;inset:0;z-index:2;object-fit:cover;width:100%;height:100%;filter:brightness(.8) saturate(.6);pointer-events:none;transform-origin:50% 55%}
.attack-film.cut{animation:cutattack .28s cubic-bezier(.1,.9,.2,1) both}@keyframes cutattack{0%{transform:scale(1.025);filter:brightness(.53) saturate(.6)}100%{transform:scale(1.08);filter:brightness(.95) saturate(.6)}}
.attack-film.sprite-attack{animation:spriteLunge .34s cubic-bezier(.2,.9,.2,1) both}@keyframes spriteLunge{from{transform:scale(.58) rotate(var(--attack-tilt,0deg));filter:brightness(.45)}to{transform:scale(1.65) rotate(0deg);filter:brightness(.9)}}.attack-film.final{animation:lastattack .45s ease-out both}@keyframes lastattack{0%{transform:scale(1.04)}45%{transform:scale(1.17)}100%{transform:scale(1.08)}}
@media(max-width:700px){#console{padding:8px 7px 10px}#console .actions{gap:5px;padding:5px}#console .action{grid-template-rows:40px auto auto;min-height:78px;font-size:11px;gap:2px;padding:5px 0}#console .action b{height:39px;width:57px}#console .action span{font-size:9px}#cams .cam .caption b{height:25px}}
@media(prefers-reduced-motion:reduce){.attack-film{animation:none!important}}body.calm .attack-film{animation:none!important}

/* True key caps: image supplies the bevel and wear, real label and hit area are HTML. */
#console .action.door,#console .action.light,#console .action.alarm{background:linear-gradient(#242a29e9,#111616f0),url("${A.metal}") center/120px; border:2px ridge #626258;box-shadow:inset 0 1px 3px #050605,0 2px #000;min-height:94px;grid-template-rows:61px auto;gap:4px;padding:4px 7px 7px}
#console .action.door b,#console .action.light b,#console .action.alarm b{display:flex;justify-content:center;align-items:center;gap:7px;border-radius:3px;width:min(100%,180px);height:59px;border:0;box-shadow:none;background-color:#0b100d; padding:5px 4px 12px;text-shadow:0 1px #fff4;line-height:1.2;font:700 15px system-ui;color:#1c160e;background-size:100% 100%;background-position:center;background-repeat:no-repeat}
#console .action b i{font-style:normal;font-size:17px}#console .action b strong{font:700 14px system-ui;letter-spacing:.01em}
#console .action.door b{background-image:linear-gradient(#ad302b50,#7d101a77),url("${A.keyred}");color:#ffe7bd;text-shadow:0 1px #572018}
#console .action.light b{background-image:url("${A.keyamber}");color:#2e200c}
#console .action.alarm b{background-image:linear-gradient(#7e1b1b35,#50151544),url("${A.keygrey}");color:#ffe4c6;text-shadow:0 1px #2a1510}
#console .action:active:not(:disabled){transform:none;border-style:ridge}#console .action:active:not(:disabled) b{transform:translateY(2px) scale(.98);filter:brightness(1.15)}
#console .action.light.on b{filter:brightness(1.35);box-shadow:none}
@media(max-width:700px){#console .action.door,#console .action.light,#console .action.alarm{min-height:79px;grid-template-rows:47px auto;padding:4px 2px 6px;gap:3px}#console .action.door b,#console .action.light b,#console .action.alarm b{width:100%;height:46px;gap:3px;padding:3px 1px 9px}#console .action b i{font-size:13px}#console .action b strong{font-size:11px}}
`;document.head.append(css);
for(let [key,label] of [['door','隔壁閉鎖'],['light','強制照明'],['alarm','警報起動']]){let button=$(key),icon=button.querySelector('b'),symbol=icon.textContent,caption=button.querySelector('span');let i=document.createElement('i'),text=document.createElement('strong');i.textContent=symbol;text.textContent=label;icon.replaceChildren(i,text);button.replaceChildren(icon,caption)}

// Fixed design, independent of difficulty. Size multipliers and x offsets reflect silhouette and room use.
// Each entry: scale, x bias, preferred routes (camera indices), movement rhythm in ms, cinematic style.
const P=[
[1.18,0,[0,4,3],880,'stalk'],[1.24,-.03,[5,0,2],430,'ceiling'],[1.12,.02,[3,1,4],720,'mimic'],[1.24,-.06,[2,1,5],340,'spread'],[1.17,.05,[5,2,4],590,'listen'],[1.05,0,[],900,'glass'],[1.12,-.04,[0,3,4],670,'echo'],[1.14,.04,[1,3],1300,'sob'],[1.34,0,[0,4,5,2],290,'crawl'],[1.22,0,[2,3,4],180,'signal'],[1.09,.06,[1,3],1700,'still'],[1.16,0,[],700,'loom'],[1.19,0,[2,5,4],840,'heavy'],[1.15,-.04,[3,1],720,'tilt'],[1.30,-.02,[1,2,4],320,'hands'],[1.15,.04,[5,2],670,'float'],[1.22,.03,[2,0,4],510,'chain'],[1.13,-.02,[3,1,0],800,'neck'],[1.19,.05,[1,3,4],750,'cloth'],[1.29,-.04,[2,5,4],410,'smoke'],[1.15,.03,[3,0,4],880,'lantern'],[1.13,.04,[1,3,4],690,'mirror'],[1.19,0,[5,2,4],600,'bell'],[1.30,0,[4,2],360,'wing']
];
// Preferred zones, not hard exclusions: retain the original fallback to avoid impossible waves.
for(let i=0;i<P.length;i++)if(P[i][2].length)ROUTES[i]=P[i][2].slice();
// Restrict predictive movement of the back-jointed one when a valid adjacent free preferred zone exists.
const oldTarget=target;target=function(m){if(m.id===8){let c=ADJ[m.cam].find(c=>P[8][2].includes(c)&&!occupied(c,m)&&c!==m.decoy);if(c!==undefined)return c}return oldTarget(m)};
// Record per-sprite dimensions. Actual new drawings override the old mesh only for the chosen characters.
const poseImgs=new Map();function pre(k){if(!poseImgs.has(k)){let im=new Image();im.src=A[k];poseImgs.set(k,im)}return poseImgs.get(k)}
for(let i of generated)for(let j=0;j<4;j++){for(let type of ['film','pose'])if(A[type+i+'_'+j])pre(type+i+'_'+j)}
const phase=(id,stage,t,observed)=>{let n=Math.floor(t/P[id][3]);switch(id){case 0:return stage<2?1:2;case 1:return stage===0?[0,1][n%2]:stage===1?[1,0,1][n%3]:[2,0,2][n%3];case 2:return stage<2?[0,1,0][n%3]:[2,1,2][n%3];case 8:return stage<2?[0,1,0,2][n%4]:[1,2,0,2][n%4];default:return 0}};
// Contact points are grounded using the *actual* pose aspect and transparent bounds, not sprite-center offsets.
const poseBounds=new Map();function alphaBox(key,im){if(poseBounds.has(key))return poseBounds.get(key);if(!im.complete||!im.naturalWidth)return null;let c=document.createElement('canvas');c.width=128;c.height=128;let g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,128,128);let d=g.getImageData(0,0,128,128).data,rows=new Uint16Array(128),cols=new Uint16Array(128),n=0;for(let y=0;y<128;y++)for(let x=0;x<128;x++)if(d[(y*128+x)*4+3]>100){rows[y]++;cols[x]++;n++}if(!n)return null;let q=(a,f)=>{let v=0;for(let i=0;i<a.length;i++){v+=a[i];if(v>=n*f)return(i+.5)/128}return 1};let b={top:q(rows,.004),bottom:q(rows,.996),left:q(cols,.004),right:q(cols,.996),aspect:im.naturalWidth/im.naturalHeight};poseBounds.set(key,b);return b}
const baseFeed=feed;
function placePose(el,c,m,k,node){let im=pre(k),b=alphaBox(k,im);if(!b)return false;let [x,y]=BHPlacement.lanes[c][m.stage];let p=P[m.id],st=m.stage,h=[.25,.40,.64,1.02][st]*p[0];let ceil=m.id===1;if(m.id===8)h*=[.73,.73,.76,.85][st];if(m.id===2&&k.endsWith('_2'))h*=.86;if(ceil){x=[.53,.49,.52,.50][st];y=[.12,.09,.035,-.045][st];h=[.20,.28,.40,.62][st]*p[0]}else{x+=p[1]}
 // Preserve silhouette proportions even when the feed is a thumbnail.
 let ar=el.clientWidth/Math.max(1,el.clientHeight)||4/3,span=Math.max(.2,b.bottom-b.top),hh=h/span,ww=hh*b.aspect/ar;if(ww>1.32){hh*=1.32/ww;ww=1.32}let ay=ceil?b.top:b.bottom,ax=(b.left+b.right)/2;node.style.width=100*ww+'%';node.style.height=100*hh+'%';node.style.left=100*(x+ww*(.5-ax))+'%';node.style.top=100*(y+hh*(.5-ay))+'%';node.classList.toggle('bust',m.id===2&&!k.endsWith('_2'));let sh=el.querySelector('.ground-shadow');if(sh&&!ceil){sh.style.left=100*x+'%';sh.style.top=100*Math.min(1.04,y)+'%';sh.style.width=Math.max(6,ww*55)+'%';sh.style.height=Math.max(1.8,hh*7)+'%'}return true}
function draw(el,c,room=false){if(room){if(window.BHFinalMotion?.draw(el,c,null,true))return;let g=el.querySelector('.windowghost');if(g&&A.film5_1){let stage=0;if(S.event)stage=Math.min(2,Math.max(0,Math.floor((1-(S.event.deadline-S.t)/(36*FACTOR[S.diff]))*3)));let j=calm()?stage:stage===0?0:stage===1?[1,2][Math.floor(performance.now()/1000)%2]:2;let k='film5_'+j;if(g.dataset.film!==k){g.dataset.film=k;g.style.backgroundImage='url("'+A[k]+'")';g.style.backgroundPosition='center';g.style.backgroundSize='cover';g.style.opacity='.91'}let cv=el.querySelector('canvas.motionmesh');if(cv)cv.classList.add('pose-source');g.style.opacity='.91';g.style.visibility='visible'}return}
 let m=here(c);if(!m){window.BHFinalMotion?.draw(el,c,null,false);return;}let p=P[m.id],cv=el.querySelector('canvas.motionmesh'),im=el.querySelector('img.creature');let isMain=el===$('mainfeed');
 // All 24 are enlarged individually, holding the floor/ceiling contact coordinate. The old layout recalculates on every feed call, so no cumulative growth.
 for(let node of [cv||im])if(node){let w=parseFloat(node.style.width),h=parseFloat(node.style.height),x=parseFloat(node.style.left),y=parseFloat(node.style.top);if([w,h,x,y].every(Number.isFinite)){let factor=p[0],anchor=BHPlacement.lanes[c][m.stage][1]*100;if(m.id===1)anchor=[15,12,6,-8][m.stage];if([9,15,19,23].includes(m.id))anchor-=m.id===23?18:20;node.style.width=w*factor+'%';node.style.height=h*factor+'%';node.style.left=x+p[1]*100+'%';node.style.top=anchor+(y-anchor)*factor+'%'}}
 if(window.BHFinalMotion?.draw(el,c,m,false))return;
 if(!isMain||![0,1,2,8].includes(m.id))return;
 let k='pose'+m.id+'_'+phase(m.id,m.stage,calm()?0:performance.now(),S.view==='cam'&&S.cam===c);let src=A[k];if(!src)return;let pose=el.querySelector('.poseframe');if(!pose){pose=document.createElement('img');pose.className='poseframe';pose.alt=M[m.id].name;el.append(pose)}if(placePose(el,c,m,k,pose)){if(pose.dataset.pose!==k){pose.dataset.pose=k;pose.src=src}for(let n of [im,cv])if(n)n.classList.add('pose-source')}
}
feed=function(el,c,room=false){baseFeed(el,c,room);draw(el,c,room)};
// Refresh pose cuts independently of the 5 Hz simulation. Low-fps deliberate movement, no interpolation between drawings.
setInterval(()=>{if(!S?.running||document.hidden||!$('overlay').hidden)return;if(S.view==='cam'){let el=$('mainfeed'),m=here(S.cam);if(m&&[0,1,2,8].includes(m.id))feed(el,S.cam,false)}else if(S.event?.id===1&&S.event.bad)draw($('mainfeed'),S.cam,true)},90);
// Individual first-person sequences. Five generated multi-cut attacks; remaining 19 transition from their own mesh sprite to their existing death art.
let serial=0;const baseShow=show;show=function(k){serial++;window.BHFinalMotion?.clearDeath();document.querySelectorAll('.attack-film').forEach(n=>n.remove());baseShow(k)};
const baseFinish=finish;finish=function(k,id=null,why=''){baseFinish(k,id,why);if(k!=='lost'||id===null||calm())return;const frame=$('endart').parentElement,token=++serial;if(window.BHFinalMotion?.death(id,frame))return;window.BHSound?.syncDeath(id,false);let img=document.createElement('img');img.className='attack-film';img.alt='襲撃記録';frame.append(img);let seq=generated.includes(id)?[1,2,3].map(j=>A['film'+id+'_'+j]):[A['portrait'+id],A['sprite'+id]||A['portrait'+id],A['death'+id]];let dur=generated.includes(id)?[330,300,520]:[Math.min(500,P[id][3]),300,580];let at=0;seq.forEach((src,i)=>{let delay=at;at+=dur[i];setTimeout(()=>{if(token!==serial||$('end').hidden)return;img.src=src;img.className='attack-film '+(i===seq.length-1?'final':'cut');if(!generated.includes(id)&&i===1){img.classList.add('sprite-attack');img.style.setProperty('--attack-tilt',([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23].map(x=>x%2?'-7deg':'7deg'))[id]);img.style.objectFit='contain';img.style.background='#080a09'}else{img.style.objectFit='cover';img.style.objectPosition='center 28%';img.style.background='none'}},delay)});setTimeout(()=>{if(token===serial){img.remove()}},at+300)};
window.BHCinema={P,phase,placePose,generated};
})();
