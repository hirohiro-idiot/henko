/* FINAL UI hotfix — pinned monitor, visible event rail, full original window apparition. */
(()=>{'use strict';
const game=$('game'),shell=$('monitorShell'),alert=$('eventalert');
if(!game||!shell||!alert)return;
const pin=document.createElement('div');pin.id='bh-fixed-top';
const slot=document.createElement('div');slot.id='bh-event-slot';slot.append(alert);
const controls=document.createElement('div');controls.id='bh-scroll-controls';
const header=game.querySelector('.top'),status=game.querySelector('.statusbar');
if(!header||!status)return;
game.prepend(pin);pin.append(header,status,slot,shell);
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
`;document.head.append(style);
const stage=$('stage');
const heightWithMargin=el=>{const c=getComputedStyle(el);return el.offsetHeight+(parseFloat(c.marginTop)||0)+(parseFloat(c.marginBottom)||0);};
let pending=0;
function fitMonitor(){
  if(game.hidden||game.dataset.view!=='cam'||!game.clientHeight)return;
  const gc=getComputedStyle(game);
  const contentH=game.clientHeight-(parseFloat(gc.paddingTop)||0)-(parseFloat(gc.paddingBottom)||0);
  const chrome=heightWithMargin(header)+heightWithMargin(status)+heightWithMargin(slot)+Math.max(0,shell.offsetHeight-stage.offsetHeight);
  const required=heightWithMargin(consolePanel);
  // Include the closed settings tab when there is room; never resize the monitor when it opens.
  const settingsH=heightWithMargin(settingsTab)+4;
  const maxH=Math.max(112,contentH-chrome-required-(contentH>=520?settingsH:0)-8);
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
const baseRender=render;render=function(){baseRender();if(!S?.running)return;const next=S.view;if(next!==lastView){settings.open=false; if(next==='cam'){consolePanel.after(settings);}else{ $('eventpanel').after(settings); }controls.scrollTop=0;lastView=next;fitMonitor();scheduleFit();}};
const baseEvent=renderEvent;renderEvent=function(e){baseEvent(e);const wrap=$('eventart')?.parentElement;if(wrap)wrap.classList.toggle('bh-original-window',e.id===1&&e.bad);};
const baseFinish=finish;finish=function(k,id=null,why=''){if(!S?.running)return;$('end').dataset.entity=id===null?'':String(id);baseFinish(k,id,why);};
})();
