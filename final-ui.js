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
for(const el of [$('console'),$('message'),$('eventpanel'),game.querySelector('.foot')])if(el)controls.append(el);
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
#game[data-view="cam"] #stage{width:min(100%,62svh);height:auto!important;aspect-ratio:4/3}
#game[data-view="cam"] #bh-scroll-controls{display:block;flex:1 1 auto;min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:0 0 max(12px,env(safe-area-inset-bottom));}
#game[data-view="cam"] #console{margin-top:0}
#game[data-view="cam"] #bh-fixed-top .top{margin-bottom:5px}
#game[data-view="cam"] #bh-fixed-top .statusbar{margin-bottom:4px}
#game[data-view="room"] #bh-event-slot{display:contents}
.eventartwrap.bh-original-window{height:auto!important;max-height:none!important;min-height:0!important;aspect-ratio:4/3;background:#050806}
.eventartwrap.bh-original-window #eventart{width:100%!important;height:100%!important;min-height:0!important;max-height:none!important;object-fit:contain!important;filter:none!important}
@media(max-width:700px){
#game[data-view="cam"] #stage{width:min(100%,47svh);height:auto!important}
#game[data-view="cam"] #bh-event-slot{height:50px;min-height:50px;flex-basis:50px;margin-bottom:4px}
#game[data-view="cam"] #eventreturn{min-height:40px;font-size:11px}
}
@media(max-height:500px){
#game[data-view="cam"] #stage{width:min(100%,40svh)}
#game[data-view="cam"] #bh-event-slot{height:42px;min-height:42px;flex-basis:42px;margin-bottom:3px}
#game[data-view="cam"] #eventreturn{min-height:32px;max-height:36px}
#game[data-view="cam"] .topright button{min-height:32px;padding:3px 7px}
#game[data-view="cam"] #monitorShell .bezel-label,#game[data-view="cam"] #monitorShell .bezel-foot{padding:1px 4px}
}
`;document.head.append(style);
let lastView=null;
const baseRender=render;render=function(){baseRender();if(!S?.running)return;const next=S.view;if(next!==lastView){controls.scrollTop=0;lastView=next;}};
const baseEvent=renderEvent;renderEvent=function(e){baseEvent(e);const wrap=$('eventart')?.parentElement;if(wrap)wrap.classList.toggle('bh-original-window',e.id===1&&e.bad);};
const baseFinish=finish;finish=function(k,id=null,why=''){if(!S?.running)return;$('end').dataset.entity=id===null?'':String(id);baseFinish(k,id,why);};
})();
