import {circuits,clamp} from './tracks.js';
import {grid,negotiateCorner,resolvePackContact,crossTimingLine} from './physics.js';
import {cups,scoreRound} from './cup.js';
import {racecraft,gradeCorner} from './racecraft.js';
import {lapRecorder,recordLap,recordsBook} from './records.js';
import {opponentLine} from './ai.js';
import {RaceCamera} from './renderer.js';
import {MotorAudio} from './audio.js';
import {el,buildPaddock,readInstruments,showClassification} from './hud.js';

const book=recordsBook(),sel={car:0,track:0,cup:null},sound=new MotorAudio(),camera=new RaceCamera(el('world')),keys=new Set();
let boostTap=false,race=null,held=false,mouseSteer=0,anchor=0,prevTime=0,hudTime=0,paused=false,cup=null;
function fit(){el('shell').style.setProperty('--fit',Math.min(innerWidth/1280,innerHeight/720));}
fit();window.addEventListener('resize',fit);
function release(){boostTap=false;keys.clear();held=false;mouseSteer=0;}
function paddock(){
 release();refreshPaddock();if(race)sound.update(race.cars[0],false);race=null;paused=false;cup=null;
 el('garage').hidden=false;el('road').hidden=true;el('pause').hidden=true;el('event').innerHTML='ROAD TROPHY <i>/</i> PADDOCK';
}
function startEvent(){
 cup=sel.cup===null?null:{...cups[sel.cup],round:0,results:[]};
 joinGrid();
}
function nextRound(){
 if(!cup||race.mode!=='result')return;
 if(cup.round+1===cup.route.length){startEvent();return;}
 cup.round++;
 joinGrid();
}
function joinGrid(){
 release();paused=false;sound.start();const track=circuits[cup?cup.route[cup.round]:sel.track];camera.load(track);
 race={track,cup,cars:grid(track,sel.car,Boolean(cup)),time:0,countdown:3.3,mode:'grid',craft:racecraft(),rec:lapRecorder(),ghost:book.get(track),ghostOn:book.ghost};hudTime=0;
 el('garage').hidden=true;el('road').hidden=false;el('road').classList.remove('raceDone');el('result').hidden=true;el('paused').hidden=true;
 el('pause').hidden=false;el('pause').innerHTML='Pause <kbd>Esc</kbd>';el('event').innerHTML=(cup?cup.name.toUpperCase()+' · ROUND '+(cup.round+1)+'/3':'ROAD TROPHY')+' <i>/</i> '+track.name.toUpperCase();
 el('pause').focus({preventScroll:true});
 prevTime=performance.now();camera.draw(race,0);readInstruments(race);sound.ping(false);
}
function togglePause(){
 if(!race||!['grid','run'].includes(race.mode))return;
 paused=!paused;release();el('paused').hidden=!paused;el('pause').innerHTML=paused?'Resume <kbd>Esc</kbd>':'Pause <kbd>Esc</kbd>';
 sound.update(race.cars[0],!paused&&race.mode==='run',race.track.wet);prevTime=performance.now();
 if(paused)el('resume').focus();
}
function mute(){const on=sound.mute();el('sound').textContent=on?'Sound on':'Sound off';el('sound').setAttribute('aria-label',on?'Mute sound':'Enable sound');}
const refreshPaddock=buildPaddock(sel,book);
function syncGhost(){
 const b=el('ghost');b.setAttribute('aria-pressed',String(book.ghost));b.textContent=book.ghost?'PB Ghost on':'PB Ghost off';
 if(race)race.ghostOn=book.ghost;
}
el('ghost').onclick=()=>{book.toggle();syncGhost();};syncGhost();el('start').onclick=startEvent;el('retry').onclick=joinGrid;el('next').onclick=nextRound;el('pause').onclick=togglePause;el('resume').onclick=togglePause;el('sound').onclick=mute;
document.querySelectorAll('.garageBack').forEach(b=>b.onclick=paddock);
const drivingKeys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyW','KeyA','KeyS','KeyD','KeyX'];
addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat){togglePause();return;}
 if(e.code==='KeyM'&&!e.repeat){mute();return;}
 if(race&&!paused&&race.mode!=='result'&&drivingKeys.includes(e.code)){e.preventDefault();keys.add(e.code);if(e.code==="KeyX"&&!e.repeat)boostTap=true;}
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{release();if(race&&!paused&&race.mode!=='result')togglePause();});
const world=el('world');
world.onpointerdown=e=>{if(e.button!==0||paused||race?.mode==='result')return;world.setPointerCapture(e.pointerId);held=true;anchor=e.clientX;mouseSteer=0;};
world.onpointermove=e=>{if(held)mouseSteer=clamp((e.clientX-anchor)/(world.clientWidth*.095),-1,1);};
world.onpointerup=world.onpointercancel=()=>{held=false;mouseSteer=0;};
function controls(){
 const down=(...codes)=>codes.some(k=>keys.has(k));
 return {gas:held||down('ArrowUp','KeyW'),brake:down('ArrowDown','KeyS'),steer:clamp(Number(down('ArrowRight','KeyD'))-Number(down('ArrowLeft','KeyA'))+mouseSteer,-1,1),slide:down('Space'),boost:boostTap||down('KeyX')};
}
function updateRaceNote(race,before,lapCount){
 const player=race.cars[0];
 if(player.splits.length>lapCount){
   const split=player.splits[lapCount];
   const best=!player.splits.slice(0,lapCount).some(previous=>previous<=split);
   race.note={label:race.newPB?'PERSONAL BEST':best?'+ LAP BEST':'LAP 0'+(lapCount+1),split,until:race.time+2.7};
 }else if(!(race.note?.split&&race.note.until>race.time)&&!player.impact&&!player.scrape){
   const passed=race.cars.some(opponent=>opponent.id!==0&&opponent.finish===null&&before[0]<=before[opponent.id]&&player.s>opponent.s&&Math.abs(player.lane-opponent.lane)>=23);
   if(passed)race.note={label:'CLEAN PASS',until:race.time+1.6};
 }
}
function advance(dt){
 if(race.mode==='grid'){
  const prev=Math.ceil(race.countdown);race.countdown-=dt;
  if(Math.ceil(race.countdown)<prev)sound.ping(race.countdown<=0);
  if(race.countdown<=0)race.mode='run';return;
 }
 const inp=controls(),{track,cars}=race;boostTap=false;race.time+=dt;
 const me=cars[0],previous={s:me.s,lane:me.lane,yaw:me.yaw};
 const before=cars.map(c=>c.s),orders=cars.map(car=>car.id?opponentLine(car,cars,track,race.time):inp),lapCount=cars[0].splits.length;
 for(const car of cars){
  if(car.finish!==null){
    car.speed=Math.max(0,car.speed-dt*78);car.s+=car.speed*dt;
    car.slip=0;car.boost=0;car.scrape=0;car.impact=0;car.kerb=0;car.braking=false;car.drifting=false;car.onStrip=false;continue;
  }
  car.draft=cars.some(other=>other!==car&&other.s-car.s>30&&other.s-car.s<145&&Math.abs(other.lane-car.lane)<24&&car.speed>95);
  negotiateCorner(car,track,orders[car.id],dt);
 }
 resolvePackContact(cars,before,track,dt);
 for(const car of cars)crossTimingLine(car,before[car.id],track,race.time,dt);
 if(race.mode==='run'){
   const callout=gradeCorner(race.craft,track,me,inp,before[0],dt);
   if(callout&&me.finish===null){
     const current=race.callout;
     if(callout.kind==='apex'||current?.kind!=='apex'||current.until<=race.time){
       race.callout={...callout,until:race.time+.9};
       if(callout.kind!=='line')sound.cue(callout.kind);
     }
   }
   race.newPB=recordLap(race.rec,track,me,race.time,previous,book);
   if(me.splits.length>lapCount||!race.ghost)race.ghost=book.get(track);
   updateRaceNote(race,before,lapCount);
 }

 camera.effects(cars,dt);
 if(race.mode==='run'&&cars[0].finish!==null){
   race.mode='classify';race.photo=true;race.note=null;race.callout=null;release();sound.cue('finish');el('pause').hidden=true;
   readInstruments(race);showClassification(race);
 }
 if(race.mode==='classify'){
   // The finish camera holds the actual crossing while the rest of the field runs to the line.
   const classified=cars.filter(car=>car.finish!==null).length;
   if(classified===cars.length){scoreRound(race.cup,cars);race.mode='result';}
   if(classified!==race.classified){race.classified=classified;showClassification(race);}
 }
}
function frame(now){
 const dt=Math.min(.08,Math.max(0,(now-prevTime)/1000));prevTime=now;
 if(race&&!paused&&race.mode!=='result'){
  // Small substeps keep contact impulses stable when a display misses a frame.
  const count=Math.max(1,Math.ceil(dt*100));for(let k=0;k<count&&race.mode!=='result';k++)advance(dt/count);
  if(race.mode==='run'||race.mode==='grid'||race.photo){camera.draw(race,dt);race.photo=false;}
  const active=race.callout&&race.callout.until>race.time?race.callout:null;
  const announcement=el('gradeAnnouncement');
  if(announcement.textContent!==(active?.label??''))announcement.textContent=active?.label??'';
  hudTime+=dt;if(hudTime>.048&&race.cars[0].finish===null){readInstruments(race);hudTime=0;}
  sound.update(race.cars[0],race.mode==='run',race.track.wet);
 }
 requestAnimationFrame(frame);
}
paddock();requestAnimationFrame(frame);
