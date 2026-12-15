/* FINAL UI hotfix — pinned monitor, visible event rail, full original window apparition. */
(()=>{'use strict';
const game=$('game'),shell=$('monitorShell'),alert=$('eventalert');
if(!game||!shell||!alert)return;
const pin=document.createElement('div');pin.id='bh-fixed-top';
const slot=document.createElement('div');slot.id='bh-event-slot';slot.append(alert);
const controls=document.createElement('div');controls.id='bh-scroll-controls';
const header=game.querySelector('.top'),status=game.querySelector('.statusbar');
if(!header||!status)return;
game.prepend(pin);pin.append(header,status,shell);status.append(slot);
const eventButton=$('eventreturn');
eventButton.textContent='';eventButton.setAttribute('aria-label','突発事象発生：監視室へ');
eventButton.title='突発事象発生：監視室へ';
$('eventnotice').hidden=true;
game.append(controls);
const consolePanel=$('console');
const settings=document.createElement('details');settings.id='bh-settings';
const settingsTab=document.createElement('summary');settingsTab.textContent='設定';
const settingsBody=document.createElement('div');settingsBody.className='bh-settings-body';
const topRight=header.querySelector('.topright');
const audioLabel=topRight.querySelector('.audioopt');
const mute=$('mute');mute.hidden=true;mute.tabIndex=-1;
settingsBody.append(audioLabel,$('pause'));settings.append(settingsTab,settingsBody);
// Keep the original mute node (the legacy renderer references it), but never display it.
topRight.hidden=true;
for(const el of [consolePanel,settings,$('message'),$('eventpanel'),game.querySelector('.foot')])if(el)controls.append(el);
const style=document.createElement('style');style.textContent=`
#bh-fixed-top,#bh-event-slot,#bh-scroll-controls{display:contents}
html:has(#game[data-view="cam"]:not([hidden])),body:has(#game[data-view="cam"]:not([hidden])){overflow:hidden!important;overscroll-behavior:none}
#game[data-view="cam"]:not([hidden]){position:fixed;inset:0 0 auto;display:flex;flex-direction:column;gap:0;height:100vh;height:100svh;max-height:100svh;width:100%;margin:0 auto;padding-bottom:0;overflow:hidden;overscroll-behavior:none;box-sizing:border-box}
#game[data-view="cam"] #bh-fixed-top{display:flex;flex-direction:column;flex:0 0 auto;min-width:0;position:relative;z-index:5;background:#080c0a}
#game[data-view="cam"] #bh-event-slot{display:flex;align-items:center;height:54px;min-height:54px;flex:0 0 54px;margin:0 0 5px;overflow:hidden}
#game[data-view="cam"] #bh-event-slot:has(#eventalert[hidden])::before{content:'EVENT / 突発事象なし';display:flex;align-items:center;box-sizing:border-box;width:100%;height:100%;padding:0 10px;background:#111713;border:1px solid #39463e;color:#7f9282;font:11px ui-monospace,monospace;letter-spacing:.06em}
#game[data-view="cam"] #eventalert:not([hidden]){display:flex;box-sizing:border-box;width:100%;height:100%;margin:0;padding:3px 8px;flex:0 0 100%;font-size:12px}
#game[data-view="cam"] #eventnotice{min-width:0;line-height:1.3;overflow-wrap:anywhere}
#game[data-view="cam"] #eventreturn{flex:0 0 auto;min-height:42px;max-height:46px;padding:5px 9px;font-size:12px}
#game[data-view="cam"] #monitorShell{position:relative!important;top:auto!important;flex:0 0 auto;margin:0;transform:none}
#game[data-view="cam"] #stage{width:min(100%,62svh,var(--bh-monitor-w,62svh));height:auto!important;aspect-ratio:4/3}
#game[data-view="cam"] #bh-scroll-controls{display:block;flex:1 1 auto;min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:0 0 max(12px,env(safe-area-inset-bottom));}
#game[data-view="cam"] #console{margin-top:0}
#game[data-view="cam"] #bh-fixed-top .top{margin-bottom:5px}
#game[data-view="cam"] #bh-fixed-top .statusbar{margin-bottom:4px}
#game[data-view="room"] #bh-event-slot{display:contents}
.eventartwrap.bh-original-window{height:auto!important;max-height:none!important;min-height:0!important;aspect-ratio:4/3;background:#050806}
.eventartwrap.bh-original-window #eventart{width:100%!important;height:100%!important;min-height:0!important;max-height:none!important;object-fit:contain!important;filter:none!important}
@media(max-width:700px){
#game[data-view="cam"] #stage{width:min(100%,55svh,var(--bh-monitor-w,55svh));height:auto!important}
#game[data-view="cam"] #bh-event-slot{height:50px;min-height:50px;flex-basis:50px;margin-bottom:4px}
#game[data-view="cam"] #eventreturn{min-height:40px;font-size:11px}
}
@media(max-height:500px){
#game[data-view="cam"] #stage{width:min(100%,55svh,var(--bh-monitor-w,55svh))}
#game[data-view="cam"] #bh-event-slot{height:42px;min-height:42px;flex-basis:42px;margin-bottom:3px}
#game[data-view="cam"] #eventreturn{min-height:32px;max-height:36px}
#game[data-view="cam"] .topright button{min-height:32px;padding:3px 7px}
#game[data-view="cam"] #monitorShell .bezel-label,#game[data-view="cam"] #monitorShell .bezel-foot{padding:1px 4px}
}
/* Compact surveillance console: essential controls take priority over decorative chrome. */
#game[data-view="cam"]{padding-top:max(3px,env(safe-area-inset-top));}
#game[data-view="cam"] #bh-fixed-top .top{display:block;margin:0 0 3px;padding:0}
#game[data-view="cam"] #bh-fixed-top .top>div:first-child{display:flex;align-items:center;gap:7px;min-width:0}
#game[data-view="cam"] .brand{font-size:13px;white-space:nowrap;letter-spacing:.04em}
#game[data-view="cam"] #shift{font-size:10px;letter-spacing:0;line-height:1.3;overflow-wrap:anywhere}
#game[data-view="cam"] #bh-fixed-top .statusbar{padding:3px 6px;margin:0 0 3px;font-size:11px;gap:5px}
#game[data-view="cam"] #bh-event-slot{height:44px;min-height:44px;flex-basis:44px;margin-bottom:3px}
#game[data-view="cam"] #eventreturn{min-height:38px;max-height:40px}
#game[data-view="cam"] #monitorShell{padding:5px 8px 4px}
#game[data-view="cam"] #monitorShell .bezel-label{padding:1px 4px 4px;font-size:9px}
#game[data-view="cam"] #monitorShell .bezel-foot{display:none}
#game[data-view="cam"] #stage{border-width:4px;border-radius:6px}
#game[data-view="cam"] #stage .hud{padding:5px 7px;font-size:10px}
#game[data-view="cam"] #stage .hudbottom{padding:5px 7px;font-size:10px}
#game[data-view="cam"] #console{padding:5px 7px 7px}
#game[data-view="cam"] #console .consolehead{padding:0 2px 3px;margin:0 0 4px}
#game[data-view="cam"] #console .consolehead .mono{font-size:9px;letter-spacing:.06em}
#game[data-view="cam"] #console #room{min-height:40px;padding:4px 8px}
#game[data-view="cam"] #console .actions{padding:3px 4px 5px;gap:5px}
#game[data-view="cam"] #console .action.door,#game[data-view="cam"] #console .action.light,#game[data-view="cam"] #console .action.alarm{min-height:65px;grid-template-rows:39px auto;gap:2px;padding:3px 2px 4px}
#game[data-view="cam"] #console .action.door b,#game[data-view="cam"] #console .action.light b,#game[data-view="cam"] #console .action.alarm b{height:38px;padding:2px 3px 7px}
#game[data-view="cam"] #console .action span{font-size:9px}
#game[data-view="cam"] #console .channel-label{padding:4px 2px 3px;font-size:9px}
#game[data-view="cam"] #cams{margin-top:0;gap:4px}
#game[data-view="cam"] #cams .cam{min-height:0;border-width:2px}
#game[data-view="cam"] #cams .cam .feed{height:clamp(38px,8.2svh,78px);aspect-ratio:auto}
#game[data-view="cam"] #cams .cam .caption{min-height:21px;padding:2px 4px;font-size:10px;line-height:1.2}
#bh-settings{margin:4px 0 0;border:1px solid #62665a;border-radius:3px;background:linear-gradient(#30352e,#131914);color:#dedfd1}
#bh-settings>summary{display:flex;align-items:center;justify-content:space-between;min-height:44px;padding:7px 12px;font-size:13px;cursor:pointer;list-style:none;touch-action:manipulation}
#bh-settings>summary::-webkit-details-marker{display:none}
#bh-settings>summary::after{content:'＋';color:#b5bcaa}
#bh-settings[open]>summary::after{content:'−'}
#bh-settings .bh-settings-body{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;border-top:1px solid #51564b}
#bh-settings .audioopt{font-size:13px;flex:1;justify-content:flex-start}
#bh-settings .audioopt input{width:min(150px,35vw)}
#bh-settings #pause{min-height:44px;font-size:12px;padding:6px 12px}
@media(max-width:700px){
#game[data-view="cam"] #cams{grid-template-columns:repeat(3,minmax(0,1fr))}
#game[data-view="cam"] #console .action b strong{font-size:11px}
#game[data-view="cam"] #console .action b i{font-size:13px}
#game[data-view="cam"] #console .action span{line-height:1.15}
}
/* Large-screen priority: use the full available image width on portrait phones. */
#game[data-view="cam"]{padding-left:5px;padding-right:5px}
#game[data-view="cam"] #bh-fixed-top .statusbar{min-height:32px;padding:0 3px 0 6px;gap:4px}
#game[data-view="cam"] #bh-event-slot{display:grid;place-items:center;position:relative;overflow:visible;width:38px;height:32px;min-height:32px;flex:0 0 38px;margin:0 0 0 auto}
#game[data-view="cam"] #bh-event-slot:has(#eventalert[hidden])::before{content:'';display:block;width:12px;height:12px;padding:0;border-radius:50%;border:1px solid #664740;background:#352220;box-shadow:inset 0 1px 3px #000}
#game[data-view="cam"] #eventalert:not([hidden]){position:absolute;inset:0;display:block;width:100%;height:100%;padding:0;margin:0;border:0;background:none}
#game[data-view="cam"] #eventreturn{display:grid;place-items:center;width:100%;height:100%;min-height:0;max-height:none;padding:0;border:0;background:transparent;box-shadow:none}
#game[data-view="cam"] #eventreturn::before{content:'';display:block;width:15px;height:15px;border:1px solid #ffb9a4;border-radius:50%;background:#f94732;box-shadow:0 0 5px #ff4b36,0 0 12px #f22b20,inset 0 1px 2px #ffd3be;animation:bhEventLamp 1.25s ease-in-out infinite alternate}
@keyframes bhEventLamp{to{box-shadow:0 0 3px #ff4b36,0 0 6px #f22b20,inset 0 1px 2px #ffd3be}}
#game[data-view="cam"] #monitorShell{padding:4px 5px 5px}
#game[data-view="cam"] #monitorShell::before,#game[data-view="cam"] #monitorShell::after{display:none}
#game[data-view="cam"] #monitorShell .bezel-label{padding:0 2px 3px}
#game[data-view="cam"] #stage{width:min(100%,var(--bh-monitor-w,100%));height:auto!important;aspect-ratio:4/3}
#game[data-view="cam"] #console .channel-label{padding:4px 2px 2px}
#game[data-view="cam"] #cams .cam{display:grid;grid-template-columns:minmax(0,1fr) minmax(43px,.9fr);align-items:center;gap:3px;padding:2px;min-height:44px;min-width:0;overflow:hidden}
#game[data-view="cam"] #cams .cam .feed{width:100%;height:auto;aspect-ratio:4/3;border-width:1px}
#game[data-view="cam"] #cams .cam .caption{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:17px auto;align-items:center;gap:1px;padding:0;min-width:0;min-height:0}
#game[data-view="cam"] #cams .cam .caption b{height:17px;min-width:0;font-size:11px;line-height:1}
#game[data-view="cam"] #cams .cam .caption span{grid-column:1/-1;grid-row:2;font-size:9px;line-height:1.2;white-space:normal;overflow-wrap:anywhere}
#game[data-view="cam"] #cams .cam .caption i{grid-column:2;grid-row:1;font-size:8px;margin:0}
@media(max-width:700px){
#game[data-view="cam"] #cams{grid-template-columns:repeat(3,minmax(0,1fr))}
#game[data-view="cam"] #cams .cam .feed{max-width:66px}
}
@media(min-width:701px){
#game[data-view="cam"] #cams .cam .feed{max-width:88px}
}
`;document.head.append(style);
const stage=$('stage');
const heightWithMargin=el=>{const c=getComputedStyle(el);return el.offsetHeight+(parseFloat(c.marginTop)||0)+(parseFloat(c.marginBottom)||0);};
let pending=0;
function fitMonitor(){
  if(game.hidden||game.dataset.view!=='cam'||!game.clientHeight)return;
  const gc=getComputedStyle(game);
  const contentH=game.clientHeight-(parseFloat(gc.paddingTop)||0)-(parseFloat(gc.paddingBottom)||0);
  // Event lamp is inside status, so its height must not be counted twice.
  const chrome=heightWithMargin(header)+heightWithMargin(status)+Math.max(0,shell.offsetHeight-stage.offsetHeight);
  const required=heightWithMargin(consolePanel);
  const portrait=matchMedia('(max-width:700px) and (orientation:portrait)').matches;
  // Prioritize the full-width image on portrait phones. Always keep the action row
  // accessible; on very short displays only the lower camera/settings panel scrolls.
  const actions=consolePanel.querySelector('.actions'),head=consolePanel.querySelector('.consolehead');
  const actionBudget=heightWithMargin(actions)+heightWithMargin(head)+18;
  const budget=portrait?actionBudget:required;
  const maxH=Math.max(100,contentH-chrome-budget-4);
  const w=Math.floor(maxH*4/3)+'px';
  if(game.style.getPropertyValue('--bh-monitor-w')!==w)game.style.setProperty('--bh-monitor-w',w);
}
function scheduleFit(){if(pending)return;pending=requestAnimationFrame(()=>{pending=0;fitMonitor();});}
if(typeof ResizeObserver==='function'){
  const ro=new ResizeObserver(scheduleFit);
  for(const el of [game,header,status,slot,consolePanel])ro.observe(el);
}
window.addEventListener('resize',scheduleFit,{passive:true});
window.addEventListener('orientationchange',scheduleFit,{passive:true});
let lastView=null;
const baseRender=render;render=function(){baseRender();if(!S?.running)return;const next=S.view;if(next==='cam'&&S.event){const max=Math.max(-1,...S.active.map(x=>x.stage));$('risk').textContent=max>=3?'侵入直前':max===2?'危険':max===1?'接近':'正常';$('risk').className=max>=2?'warn':'';}if(next!==lastView){settings.open=false; if(next==='cam'){consolePanel.after(settings);}else{ $('eventpanel').after(settings); }controls.scrollTop=0;lastView=next;fitMonitor();scheduleFit();}};
const baseEvent=renderEvent;renderEvent=function(e){baseEvent(e);const wrap=$('eventart')?.parentElement;if(wrap)wrap.classList.toggle('bh-original-window',e.id===1&&e.bad);};
const baseFinish=finish;finish=function(k,id=null,why=''){if(!S?.running)return;$('end').dataset.entity=id===null?'':String(id);baseFinish(k,id,why);};
})();
