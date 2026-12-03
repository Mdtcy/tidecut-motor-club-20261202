import {chassis,drawCar} from './cars.js';
import {circuits,routeDiagram} from './tracks.js';
import {lapTarget,raceOrder} from './physics.js';
export const el=id=>document.getElementById(id);
export function stopwatch(s){
 const ms=Math.max(0,Math.floor(s*1000));
 return Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0');
}
function chassisPlate(canvas,i){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,s=chassis[i];
 c.fillStyle=['#ced2b4','#d7bf8c','#a9c5bc'][i];c.fillRect(0,0,w,h);
 c.strokeStyle='#f6f0ce77';c.lineWidth=1;
 for(let j=-h;j<w+h;j+=18){c.beginPath();c.moveTo(j,0);c.lineTo(j-h,h);c.stroke();}
 c.fillStyle='#fff3d577';c.font='italic 900 109px Helvetica';c.fillText(s.no,8,101);
 c.save();c.translate(w*.535,h*.465+6);c.rotate(-.22);c.fillStyle='#1d38344d';c.beginPath();c.ellipse(1,2,80,23,0,0,7);c.fill();c.restore();
 drawCar(c,i,s.color,s.no,w*.535,h*.465,-.22,2.94);
 c.fillStyle='#27413a';c.font='bold 9px Menlo, monospace';c.fillText('TMC  /  '+s.no,10,h-9);
}
export function buildPaddock(sel,change){
 function choose(key,i){sel[key]=i;syncSelection();change();}
 function syncSelection(){for(const key of ['car','track'])document.querySelectorAll('.'+(key==='car'?'carCard':'trackChoice')).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===sel[key])));}
 for(const [i,s] of chassis.entries()){
  const b=document.createElement('button');b.className='carCard';b.setAttribute('aria-label','Choose '+s.name);
  b.innerHTML='<canvas class="carArt" width="250" height="146"></canvas><div class="carInfo"><small>'+s.type+'</small><strong>'+s.name+'</strong><div class="stats">'+['Top speed','Corner grip','Braking'].map((label,j)=>'<div class="stat"><span>'+label+'</span><span class="bars" aria-label="'+s.stats[j]+' of 5">'+[1,2,3,4,5].map(v=>'<i class="'+(v<=s.stats[j]?'hot':'')+'"></i>').join('')+'</span></div>').join('')+'</div></div>';
  el('carList').append(b);chassisPlate(b.querySelector('canvas'),i);b.onclick=()=>choose('car',i);
 }
 for(const [i,t] of circuits.entries()){
  const b=document.createElement('button');b.className='trackChoice';b.setAttribute('aria-label','Choose '+t.name);
  b.innerHTML='<canvas width="100" height="66"></canvas><div><strong>'+t.name+'</strong><small>'+t.area+'</small></div><span class="radio"></span>';
  el('trackList').append(b);const cx=b.querySelector('canvas').getContext('2d');cx.strokeStyle='#335652';routeDiagram(cx,t,3,4,94,58);b.onclick=()=>choose('track',i);
 }
 syncSelection();
}
export function readInstruments(race){
 const car=race.cars[0],rank=raceOrder(race.cars).indexOf(car)+1,t=race.track;
 el('lap').innerHTML=Math.min(lapTarget,car.splits.length+1)+'<em>/3</em>';el('pos').innerHTML=rank+'<em>/6</em>';
 el('clock').textContent=stopwatch(car.finish??race.time);el('speed').textContent=String(Math.round(car.speed*.64)).padStart(3,'0');
 el('gear').textContent=car.speed<5?'N':'G'+Math.min(6,1+Math.floor(car.speed/57));
 el('driving').textContent=race.mode==='grid'?'ON GRID':car.scrape?'BARRIER':car.impact?'CONTACT':car.boost?'BOOSTING':car.drifting?'POWER SLIDE':car.braking?'BRAKING':car.draft?'IN THE TOW':car.charge>.985?'BOOST READY':'ON THROTTLE';
 el('fuel').style.width=car.charge*100+'%';const ahead=t.bend(car.s+Math.max(66,car.speed*.40));
 const advisory=Math.min(chassis[car.model].top,Math.sqrt(360*chassis[car.model].grip*t.grip/Math.max(.0004,Math.abs(ahead))));
 el('surface').textContent=race.mode==='run'&&advisory<car.speed*.91?(ahead<0?'Left bend':'Right bend')+' · brake to '+Math.round(advisory*.64)+' km/h':t.area;
 const wrapped=((car.s%t.length)+t.length)%t.length;
 el('sector').textContent=wrapped<580?'01 / '+t.corner.toUpperCase():wrapped>t.length-250?'03 / TIMING LINE':'SECTOR 0'+(1+Math.floor(wrapped/t.length*3))+' / '+t.code;
 const map=el('map').getContext('2d');map.clearRect(0,0,166,88);map.strokeStyle='#bac6a7';routeDiagram(map,t,7,5,152,78,[...race.cars.slice(1),car]);
 el('mapName').textContent=t.name.toUpperCase();
 const grid=race.mode==='grid';el('signal').hidden=!grid;
 if(grid){const n=Math.min(5,1+Math.floor((3.3-race.countdown)*1.7));el('bulbs').innerHTML=[0,1,2,3,4].map(i=>'<i class="'+(i<n?'on':'')+'"></i>').join('');}
}
export function showClassification(race){
 const me=race.cars[0],order=raceOrder(race.cars),rank=order.indexOf(me)+1,fast=Math.min(...me.splits);
 el('placeLine').innerHTML='<strong>P'+rank+' / 6</strong><span>'+stopwatch(me.finish)+' TOTAL</span>';
 el('timing').innerHTML=me.splits.map((s,i)=>'<div class="split '+(s===fast?'best':'')+'"><span>LAP 0'+(i+1)+(s===fast?' · FASTEST':'')+'</span><b>'+stopwatch(s)+'</b></div>').join('');
 el('classification').innerHTML=order.map((car,i)=>'<div class="classRow '+(!car.id?'player':'')+'"><b>0'+(i+1)+'</b><span>'+car.name+'</span><em>'+chassis[car.model].name+'</em><time>'+(car.finish===null?'On track':i===0?stopwatch(car.finish):'+'+(car.finish-order[0].finish).toFixed(3))+'</time></div>').join('');
 if(el('result').hidden){el('result').hidden=false;el('road').classList.add('raceDone');el('retry').focus({preventScroll:true});}
}
