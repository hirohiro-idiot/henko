/* BULKHEAD ZERO / SOUND OVERHAUL 1.1
 * Original CC0/CC BY source files: see audio/CREDITS.md.
 * All processing is local Web Audio. No external requests, no recording.
 */
(()=>{'use strict';
const files=["baby.wav","laugh.wav","bell.wav","switch.wav","foot1.ogg","foot2.ogg","door.ogg","creak.ogg","cloth.ogg","latch.ogg","metal.ogg","glass.ogg","growl.wav","roar.wav","breath.ogg","scream1.ogg","scream2.ogg","slime.ogg","water.ogg","alarm.ogg","ominous.ogg","wind.ogg"];
const paths=Object.fromEntries(files.map(f=>[f.split('.')[0],'audio/'+f]));
const buffers=new Map(), raw=new Map(), failed=new Set();
let choir=null,choirGain=null;
let loading=false,ctx=null,fxBus=null,musicBus=null,ambBus=null,comp=null,verb=null,wet=null,bgm=null,wind=null,scene=null,deathPending=null,deathTimer=null,quietTimer=null,lastMix=-1;
const voices=new Set(),timers=new Set();
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const rnd=(a,b)=>a+Math.random()*(b-a);
const running=()=>!!(sound&&audio&&master&&!document.hidden);
const live=()=>running()&&S?.running&&$('overlay').hidden;
const oldEffect=effect,oldCue=soundCue;
function fetchBank(){
 if(loading)return; loading=true;
 // Start on the first sound-enabled interaction, not on silent mode.
 for(const [key,url] of Object.entries(paths)){
  const p=fetch(url,{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()});
  raw.set(key,p);
  p.catch(()=>failed.add(key));
 }
}
async function decode(key){
 if(!ctx||buffers.has(key)||failed.has(key))return;
 try{const bytes=await raw.get(key);if(!bytes)return;
 const b=await ctx.decodeAudioData(bytes.slice(0));if(b.duration>0){buffers.set(key,b);if(key==='ominous'||key==='wind')ensureLoops()}}
 catch{failed.add(key);}
}
function ramp(param,v,d=.25){if(!ctx||!param)return;try{let t=ctx.currentTime;param.cancelScheduledValues(t);param.setTargetAtTime(v,t,d)}catch{}}
function setup(){
 if(!audio||!master||!sound)return false;
 if(ctx===audio)return true;
 ctx=audio;
 try{
  comp=ctx.createDynamicsCompressor();comp.threshold.value=-15;comp.knee.value=18;comp.ratio.value=4;comp.attack.value=.008;comp.release.value=.28;
  master.disconnect();master.connect(comp);comp.connect(ctx.destination);
  fxBus=ctx.createGain();musicBus=ctx.createGain();ambBus=ctx.createGain();
  fxBus.gain.value=.85;musicBus.gain.value=0;ambBus.gain.value=0;
  fxBus.connect(master);musicBus.connect(master);ambBus.connect(master);
  verb=ctx.createConvolver();wet=ctx.createGain();wet.gain.value=.24;
  const len=Math.floor(ctx.sampleRate*1.65), impulse=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=impulse.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.4)*.6;}
  verb.buffer=impulse;verb.connect(wet);wet.connect(fxBus);
  fetchBank();for(const key of raw.keys())decode(key);return true;
 }catch(e){try{master.disconnect();master.connect(ctx.destination)}catch{}ctx=null;return false}
}
function stopVoice(n){try{n.stop()}catch{}}
function cancelCues(){for(const n of voices)stopVoice(n);voices.clear();for(const t of timers)clearTimeout(t);timers.clear()}
function stopLoops(){if(choir){stopVoice(choir);choir=null;}for(const n of [bgm,wind])if(n)stopVoice(n);bgm=wind=null;}
function clearDeath(){clearTimeout(deathTimer);clearTimeout(quietTimer);deathTimer=quietTimer=null;deathPending=null;}
function later(fn,ms){const t=setTimeout(()=>{timers.delete(t);fn()},ms);timers.add(t);return t}
function loop(key,bus){
 const b=buffers.get(key);if(!b||!ctx||!bus)return null;
 const n=ctx.createBufferSource();n.buffer=b;n.loop=true;n.connect(bus);n.start();return n;
}
// Original procedural vocal-formant drone: no external recording.
function vocalBuffer(){
 const sr=ctx.sampleRate,L=sr*12,b=ctx.createBuffer(2,L,sr);
 for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<L;i++){
 const t=i/sr;let v=0;
 for(const [f,a] of [[165,.65],[174,.25],[220,.12]]){
 const phase=2*Math.PI*f*t+0.65*Math.sin(2*Math.PI*5*t+ch*.8)+.4*Math.sin(2*Math.PI*t/6);
 for(let h=1;h<=18;h++){const hz=f*h;const w=(.25*Math.exp(-(((hz-350)/180)**2))+.42*Math.exp(-(((hz-850)/290)**2))+.12*Math.exp(-(((hz-2500)/480)**2)))/Math.sqrt(h);v+=a*w*Math.sin(h*phase+ch*.13*h);}
 }
 d[i]=v*.22*(.55+.45*Math.sin(Math.PI*t/12)**2)*Math.min(1,t*4,(12-t)*4);
 }}
 return b;
}
function ensureLoops(){
 if(!ctx||!running()||!S?.running||scene==='end')return;
 if(!bgm)bgm=loop('ominous',musicBus);
 if(!choir){try{if(!buffers.has('originalChoir'))buffers.set('originalChoir',vocalBuffer());choirGain=ctx.createGain();choirGain.gain.value=.75;choirGain.connect(musicBus);choir=loop('originalChoir',choirGain);}catch{}}
 if(!wind)wind=loop('wind',ambBus);
 if(bed)ramp(bed.gain,bgm?.09:.32,.8);
}
function mix(force=false){
 if(!ctx||!S?.running||!running())return;
 const now=ctx.currentTime;if(!force&&now-lastMix<.5)return;lastMix=now;
 ensureLoops();
 const paused=!$('overlay').hidden,room=S.view==='room';
 const danger=Math.max(0,...S.active.map(m=>m.stage));
 // Low continuous pressure; later days and close threats add tension.
 ramp(musicBus.gain,paused?.015:(.075+S.day*.023+danger*.017)*(room?.83:1),.55);
 ramp(ambBus.gain,paused?.018:room?.10:.067,.6);
 if(choirGain)ramp(choirGain.gain,1.8+danger*.22,.8);
 if(bgm)ramp(bgm.playbackRate,.86+S.day*.025+danger*.017,1.2);
}
function sample(key,opt={}){
 if(!running()||!ctx||!fxBus)return false;
 const b=buffers.get(key);if(!b)return false;
 try{
  const n=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();
  const t=ctx.currentTime+Math.max(0,opt.at||0),rate=clamp((opt.rate||1)*(opt.jitter===false?1:rnd(.965,1.035)),.4,2);
  const off=clamp(opt.offset||0,0,Math.max(0,b.duration-.02));
  const duration=Math.max(.02,Math.min(opt.length||4,(b.duration-off)/rate));
  n.buffer=b;n.playbackRate.value=rate;
  f.type='lowpass';f.frequency.value=clamp(opt.cut||7000,180,16000);f.Q.value=.35;
  const gain=clamp(opt.gain??.5,0,1.15);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.012);
  g.gain.setValueAtTime(gain,t+Math.max(.013,duration-.065));g.gain.linearRampToValueAtTime(0,t+duration);
  n.connect(f);f.connect(g);let output=g;
  if(ctx.createStereoPanner){const pan=ctx.createStereoPanner();pan.pan.value=clamp(opt.pan||0,-1,1);g.connect(pan);output=pan}
  output.connect(fxBus);
  if(verb&&(opt.reverb??.3)>0){const send=ctx.createGain();send.gain.value=opt.reverb??.3;output.connect(send);send.connect(verb)}
  voices.add(n);n.onended=()=>{voices.delete(n);try{n.disconnect();f.disconnect();g.disconnect();output.disconnect()}catch{}};
  n.start(t,off);n.stop(t+duration+.008);return true;
 }catch{return false}
}
// Each row: sample, seconds, pitch, gain, low-pass Hz, stereo offset.
// Individual cue motifs: 24 distinct recipes; shared sound recordings are deliberately transformed.
const cues=[
 [['foot1',0,.62,.62,1800],['foot2',.77,.58,.62,1600],['creak',1.1,.62,.20,1400]], // 0 standing
 [['creak',0,1.12,.40,4400],['latch',.29,1.25,.36,4600],['creak',.59,.83,.35,3200]], // 1 ceiling
 [['laugh',0,.83,.42,3200],['laugh',.46,1.16,.22,4600,.4]], // 2 mimic
 [['slime',0,.60,.52,1100],['water',.28,.72,.26,1300]], // 3 puddle
 [['breath',0,.78,.52,2700],['growl',.8,.58,.17,1400]], // 4 listener
 [['glass',0,.60,.37,2100],['glass',.38,.66,.34,2200],['glass',.92,.58,.43,1800]], // 5 window
 [['foot1',0,.83,.42,2800,-.5],['foot1',.12,.82,.27,1900,.5],['foot2',.73,.81,.4,2600,-.5]], // 6 doubles
 [['baby',0,.96,.54,3800],['baby',.32,.64,.13,1700,.3]], // 7 crying
 [['foot1',0,1.23,.38,4500],['foot2',.14,1.02,.41,3900],['foot1',.46,.74,.6,2200],['foot2',.57,1.31,.30,4500]], // 8 crawler
 [['switch',0,1.7,.40,6400],['alarm',.1,.56,.16,900],['switch',.52,.79,.32,5100]], // 9 interference
 [['creak',0,1.48,.42,4800],['latch',.9,.78,.28,3300]], // 10 doll
 [['foot2',0,.78,.46,1800],['breath',.4,.88,.36,2700]], // 11 behind
 [['metal',0,.48,.52,1400],['water',.32,.82,.35,3400],['metal',.95,.52,.49,1500]], // 12 diving
 [['breath',0,1.28,.29,3800],['bell',.33,1.4,.14,3600]], // 13 white mask
 [['foot1',0,1.46,.32,3800],['foot2',.11,1.55,.30,4000],['foot1',.24,1.6,.28,4500],['cloth',.39,1.1,.3,3200]], // 14 hands
 [['breath',0,.53,.53,1400],['breath',1.1,.68,.43,1900]], // 15 gasmask
 [['latch',0,.65,.47,2500],['metal',.3,.87,.34,2600],['latch',.7,.56,.42,2200]], // 16 chain
 [['creak',0,1.7,.41,5400],['creak',.6,.72,.30,2800]], // 17 neck
 [['cloth',0,.7,.49,2900],['cloth',.62,.91,.34,3600]], // 18 shroud
 [['wind',0,1.5,.33,2100],['breath',.3,1.45,.21,3800]], // 19 soot
 [['bell',0,1.55,.17,3800],['foot2',.52,.68,.25,1800]], // 20 lamp
 [['glass',0,1.4,.31,6000],['glass',.23,.73,.3,3200]], // 21 mirror
 [['bell',0,.48,.36,2100],['bell',1.1,.66,.24,1600]], // 22 bell
 [['roar',0,.48,.47,1500],['cloth',.3,.55,.29,2300],['metal',.72,.48,.28,1000]] // 23 zero
];
const attacks=[
 [['foot1',0,.57,.8,2000],['metal',.64,.53,.94,1800],['roar',.72,.6,.42,2300]],
 [['creak',0,.75,.45,3200],['latch',.72,.9,.40,3800],['creak',1.48,1.3,.5,4200],['scream1',2.02,.76,.72,5000],['metal',2.39,.60,.94,1900]],
 [['laugh',0,1.04,.65,4400],['laugh',.22,.58,.55,2400],['scream2',.65,.9,.76,6500]],
 [['slime',0,.63,.78,1900],['water',.25,.51,.45,1100],['growl',.61,.55,.52,1500]],
 [['breath',0,.7,.74,2400],['roar',.56,.79,.78,4800]],
 [['glass',0,.59,.42,2500],['glass',.62,.63,.5,3000],['breath',1.14,.8,.33,3400],['scream2',1.86,.83,.78,5800],['glass',2.04,.88,.85,6500]],
 [['foot1',0,.7,.6,2500,-.7],['foot1',.14,.73,.6,2400,.7],['scream1',.58,.72,.75,5000]],
 [['baby',0,1,.62,4500],['scream2',.75,1.3,.72,6500]],
 [['foot1',0,.99,.43,3000],['foot2',.28,1.14,.46,3500],['foot1',.78,.82,.57,2700],['breath',1.36,.66,.48,2400],['foot1',2.04,1.42,.60,4200],['foot2',2.17,1.32,.63,4300],['roar',2.12,.81,.78,5500],['metal',2.43,.51,.94,2200]],
 [['switch',0,1.6,.57,8000],['alarm',.15,.54,.64,1300],['scream1',.55,1.43,.58,7000]],
 [['creak',0,.85,.52,3300],['latch',.40,1.2,.55,6000],['metal',.71,.76,.74,4100]],
 [['breath',0,.85,.74,4500],['scream1',.55,.87,.8,6500]],
 [['metal',0,.49,.65,1400],['water',.26,.63,.42,2200],['metal',.69,.43,1,2000]],
 [['breath',0,1.35,.44,3800],['scream2',.56,1.14,.78,6500]],
 [['foot2',0,1.4,.55,3500],['foot1',.15,1.6,.45,4600],['cloth',.31,1.3,.42,4200],['roar',.63,1.04,.7,6000]],
 [['breath',0,.53,.7,1700],['growl',.36,.69,.55,2500],['roar',.68,.65,.78,3600]],
 [['latch',0,.57,.7,2300],['metal',.35,.74,.54,3500],['metal',.72,.46,.89,1800]],
 [['creak',0,1.65,.60,5500],['creak',.35,.68,.65,2200],['scream1',.69,.99,.72,6100]],
 [['cloth',0,.79,.6,3500],['cloth',.36,1.25,.52,5000],['growl',.68,.83,.75,3800]],
 [['wind',0,1.2,.58,2800],['breath',.28,.56,.42,1700],['roar',.7,.52,.63,1800]],
 [['bell',0,1.24,.29,3600],['foot2',.35,.68,.5,2200],['scream2',.7,.87,.66,4800]],
 [['glass',0,1.25,.48,6500],['glass',.38,.78,.57,4800],['glass',.7,.64,.9,5800]],
 [['bell',0,.49,.62,1900],['bell',.36,.7,.45,3500],['metal',.74,.44,.87,1800]],
 [['roar',0,.52,.62,2000],['cloth',.28,.49,.45,2600],['scream2',.5,.73,.7,5700],['metal',.85,.41,1,1800]]
];
function playRecipe(recipe,opt={}){
 let count=0;
 for(const [key,at,rate,gain,cut,pan=0] of recipe||[]){
  // Cut long ambience samples when used as one-shot cues.
  let length=key==='baby'?(opt.attack?.7:2.5):['wind','water','alarm','bell'].includes(key)?(opt.attack?1.15:1.5):opt.attack?1.5:1.7;
  if(sample(key,{at:at*(opt.timeScale||1),rate:rate*(opt.pitch||1),gain:gain*(opt.level??1),cut:cut*(opt.filter||1),pan:clamp((opt.pan||0)+pan,-1,1),length,reverb:opt.attack?.18:opt.reverb??.42}))count++;
 }
 return count;
}
const cooldown=new Map();
function cue(id,opts={}){
 if(!live())return false;
 const m=S.active.find(x=>x.id===id);
 const stage=m?.stage??1;
 const selected=m&&S.view==='cam'&&m.cam===S.cam;
 const pan=m?clamp((m.cam-2.5)/3.5,-.75,.75):id%2?.45:-.45;
 const gain=(selected?.83:.57)*(.70+.12*stage);
 const t=ctx?.currentTime??0;if((cooldown.get(id)??-99)+1.1>t&&!opts.force)return true;
 const n=playRecipe(cues[id],{level:gain,filter:selected?1:.67,pan,reverb:selected?.29:.58,pitch:1-stage*.025});
 if(n)cooldown.set(id,t);
 return !!n;
}
effect=function(id,attack=false){
 if(attack){oldEffect(id,attack);return}
 if(!cue(id))oldEffect(id,attack);
};
soundCue=function(id){
 caption(M[id].hint);
 if(!cue(id)){oldCue(id);}
};
const init=initAudio;initAudio=function(){init();if(setup()){ensureLoops();mix(true)}};
const oldSpawn=spawnWave;spawnWave=function(){
 cancelCues();cooldown.clear();oldSpawn();
 const run=S;S.active.forEach((m,i)=>later(()=>{if(S===run&&live()&&S.active.includes(m))cue(m.id,{force:true})},400+i*740));
};
const oldSelect=select;select=function(c){
 const active=S?.running,previous=S?.view==='cam'?S.cam:-1;
 oldSelect(c);
 if(active&&live()&&previous!==c){sample('switch',{gain:.35,rate:1.12,length:.22,reverb:.04});const m=here(c);if(m)cue(m.id);}
};
const oldRoom=goRoom;goRoom=function(inspect=false){oldRoom(inspect);if(live())sample('latch',{gain:.27,rate:1.1,length:.45,reverb:.1});mix(true)};
function motor(){
 if(!ctx||!running())return;
 const t=ctx.currentTime,g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.10,t+.12);g.gain.setValueAtTime(.10,t+.66);g.gain.linearRampToValueAtTime(0,t+.86);g.connect(fxBus);
 for(const [type,f] of [['sawtooth',56],['triangle',112],['sine',330]]){const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f*.65,t);o.frequency.exponentialRampToValueAtTime(f*1.3,t+.18);o.frequency.exponentialRampToValueAtTime(f*.65,t+.85);o.connect(g);voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect()};o.start(t);o.stop(t+.87);}
}
const oldAct=act;act=function(kind){
 const valid=live()&&S.view==='cam'&&S.cool<=S.t&&S.event?.id!==3;
 if(valid){
  if(kind==='door'){motor();sample('door',{gain:.58,rate:.64,cut:3600,length:1.15,reverb:.37});sample('metal',{at:.83,gain:.95,rate:.48,cut:2300,length:.65,reverb:.32});sample('latch',{at:1.02,gain:.45,rate:.65,length:.4,reverb:.2})}
  if(kind==='light'){sample('switch',{gain:.50,rate:1.05,length:.27,reverb:.08});sample('latch',{at:.05,gain:.25,rate:1.3,length:.3,reverb:.08})}
  if(kind==='alarm'){sample('alarm',{gain:.62,rate:.92,length:1.75,cut:4300,reverb:.22})}
 }
 oldAct(kind);
};
const oldResolve=resolve;resolve=function(m){oldResolve(m);if(live())sample('latch',{gain:.23,rate:1.25,length:.35,reverb:.1})};
const oldRender=render;render=function(){oldRender();mix()};
const oldModal=modal;modal=function(...args){oldModal(...args);cancelCues();mix(true)};
const oldClose=closeModal;closeModal=function(...args){oldClose(...args);mix(true)};
const oldShow=show;show=function(k){
 scene=k;
 if(k!=='end'){clearDeath();cancelCues();cooldown.clear();}
 if(k!=='game'){stopLoops();if(bed)ramp(bed.gain,0,.12)}
 oldShow(k);
 if(k==='game'&&ctx){ensureLoops();mix(true)}
};
function prepareDeath(id){
 if(!running()||!ctx||!attacks[id]?.some(x=>buffers.has(x[0])))return false;
 clearDeath();cancelCues();deathPending={id,started:false};
 ramp(musicBus.gain,0,.06);ramp(ambBus.gain,0,.06);if(bed)ramp(bed.gain,0,.06);
 // If the animated image cannot load, do not lose the sound.
 deathTimer=setTimeout(()=>syncDeath(id,false),650);
 return true;
}
function syncDeath(id,full=false){
 if(!deathPending||deathPending.id!==id||deathPending.started||!running()||$('end').hidden)return;
 deathPending.started=true;clearTimeout(deathTimer);
 volume(); // preserve user volume; extend through the approved film, not just 1.5 s
 const special=[1,5,8].includes(id);
 const timeScale=full?1:special?.48:1;
 const n=playRecipe(attacks[id],{attack:true,level:.90,timeScale,pan:0});
 // Existing creature screams, transformed into contrasting high/low registers.
 if(!attacks[id].some(x=>x[0].startsWith('scream')))sample(id%2?'scream2':'scream1',{at:(special?2.05:.55)*timeScale,rate:id%2?1.18:.76,gain:.40,cut:5900,length:.85,reverb:.23});
 if(!n)oldEffect(id,true);
 // Quiet after the impact and tail; no sound leaks into a retry.
 clearTimeout(endTimer);clearTimeout(quietTimer);
 quietTimer=setTimeout(()=>{if(deathPending?.id===id){cancelCues();quiet()}},full?(id===5?3000:3750):1900);
}
function endLength(id){return deathPending?.id===id?5200:1500}
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelCues();stopLoops();clearDeath()}else if(S?.running&&sound&&ctx){ensureLoops();mix(true)}});
window.BHSound={prepareDeath,syncDeath,endLength,diagnostics:()=>({loaded:[...buffers.keys()],failed:[...failed],profiles:cues.length,attacks:attacks.length})};
})();
