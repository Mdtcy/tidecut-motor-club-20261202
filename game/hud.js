import {chassis,drawCar} from './cars.js';
import {circuits,routeDiagram} from './tracks.js';
import {cupRoute,cupStandings} from './cup.js';
import {brakeGuide,lapTarget,raceOrder} from './physics.js';
export const el=id=>document.getElementById(id);
export function stopwatch(s){
 const ms=Math.max(0,Math.floor(s*1000));
 return Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0');
}
function chassisPlate(canvas,i){
 const ctx=canvas.getContext('2d'),{width,height}=canvas,car=chassis[i];
 const [light,base,shade]=[['#dfe0c0','#bfc7ac','#a1b199'],['#e7d3a0','#cdb47e','#ad9467'],['#c8d7c9','#a9c4b8','#80a99e'],['#e0d9a6','#b7c29d','#7c9d80']][i];
 const tone=ctx.createLinearGradient(0,0,width*.8,height);tone.addColorStop(0,light);tone.addColorStop(.55,base);tone.addColorStop(1,shade);
 ctx.fillStyle=tone;ctx.fillRect(0,0,width,height);
 ctx.strokeStyle='#f9eed34a';ctx.lineWidth=1;
 for(let x=-height;x<width+height;x+=22){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x-height,height);ctx.stroke();}
 ctx.fillStyle='#fff3d568';ctx.font='italic 900 92px Helvetica';ctx.fillText(car.no,12,91);
 const x=width*.52,y=height*.47,angle=[-.22,-.25,-.18,-.21][i],scale=[2.58,2.77,2.90,2.42][i];
 ctx.save();ctx.translate(x+7,y+9);ctx.rotate(angle);ctx.scale(1,.34);
 const shadow=ctx.createRadialGradient(0,0,6,0,0,83);
 shadow.addColorStop(0,'#233a355e');shadow.addColorStop(.64,'#233a3545');shadow.addColorStop(1,'#233a3500');
 ctx.fillStyle=shadow;ctx.fillRect(-85,-85,170,170);ctx.restore();
 drawCar(ctx,i,car.color,car.no,x,y,angle,scale);
 ctx.fillStyle='#27413a';ctx.font='bold 9px Menlo, monospace';ctx.fillText('TMC  /  '+car.no,12,height-10);
}
function circuitPlate(canvas,track){
 const ctx=canvas.getContext('2d'),{width,height}=canvas;
 const [base,bank,edge,ink]={coast:['#7ba79d','#d9c497','#96c2aa','#254640'],mesa:['#b2684e','#dfa274','#efc38d','#593e34'],port:['#294b53','#466565','#7c9190','#ebdec0'],night:['#111f42','#293953','#9a764d','#fadc96'],salt:['#7c9f9a','#dfd9b9','#a6bab0','#314b47']}[track.biome];
 ctx.fillStyle=base;ctx.fillRect(0,0,width,height);
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(width,0);ctx.lineTo(width,height*.24);
 ctx.bezierCurveTo(width*.77,height*.12,width*.6,height*.95,0,height*.86);ctx.closePath();
 ctx.fillStyle=bank;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=4;ctx.stroke();
 if(track.biome==='night'){
  for(const [x,y] of [[7,12],[70,17],[88,25],[32,52]]){ctx.fillStyle='#d5a25b';ctx.fillRect(x,y,2,2);}
 }
 ctx.strokeStyle=ink;routeDiagram(ctx,track,8,6,width-16,height-12);
}
export function buildPaddock(sel){
 function choose(key,i){sel[key]=i;syncSelection();}
 function syncSelection(){
  for(const key of ['car','track'])document.querySelectorAll('.'+(key==='car'?'carCard':'trackChoice')).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===sel[key])));
  el('single').setAttribute('aria-pressed',String(!sel.cup));el('trophy').setAttribute('aria-pressed',String(sel.cup));
  el('cupRoute').hidden=!sel.cup;
  if(sel.cup)el('cupRoute').innerHTML='<h3>Cup itinerary</h3><ol>'+cupRoute(sel.track).map((i,j)=>'<li><b>0'+(j+1)+'</b><span>'+circuits[i].name+'</span></li>').join('')+'</ol>';
  el('start').innerHTML=(sel.cup?'Start Trophy Cup':'Join starting grid')+' <span aria-hidden="true">↗</span>';
 }
 el('single').onclick=()=>choose('cup',false);el('trophy').onclick=()=>choose('cup',true);
 for(const [i,s] of chassis.entries()){
  const b=document.createElement('button');b.className='carCard';b.setAttribute('aria-label','Choose '+s.name);
  b.innerHTML='<canvas class="carArt" width="192" height="140"></canvas><div class="carInfo"><small>'+s.type+'</small><strong>'+s.name+'</strong><div class="stats">'+['Top speed','Corner grip','Braking'].map((label,j)=>'<div class="stat"><span>'+label+'</span><span class="bars" aria-label="'+s.stats[j]+' of 5">'+[1,2,3,4,5].map(v=>'<i class="'+(v<=s.stats[j]?'hot':'')+'"></i>').join('')+'</span></div>').join('')+'</div></div>';
  el('carList').append(b);chassisPlate(b.querySelector('canvas'),i);b.onclick=()=>choose('car',i);
 }
 const trackHints=['Long shore straights','Linked sandstone bends','Wet asphalt, tight elbows','Floodlit straights and dark water','One road, two levels'];
 for(const [i,t] of circuits.entries()){
  const b=document.createElement('button');b.className='trackChoice';b.setAttribute('aria-label','Choose '+t.name);
  b.innerHTML='<canvas width="110" height="62"></canvas><div><strong>'+t.name+'</strong><small>'+t.area+'</small><span class="trackHint">'+trackHints[i]+'</span></div><span class="radio"></span>';
  el('trackList').append(b);circuitPlate(b.querySelector('canvas'),t);b.onclick=()=>choose('track',i);
 }
 syncSelection();
}
export function readInstruments(race){
 const car=race.cars[0],rank=raceOrder(race.cars).indexOf(car)+1,t=race.track;
 el('lap').innerHTML=Math.min(lapTarget,car.splits.length+1)+'<em>/3</em>';el('pos').innerHTML=rank+'<em>/6</em>';
 el('clock').textContent=stopwatch(car.finish??race.time);el('speed').textContent=String(Math.round(car.speed*.64)).padStart(3,'0');
 el('gear').textContent=car.speed<5?'N':'G'+Math.min(6,1+Math.floor(car.speed/57));
 el('driving').textContent=race.mode==='grid'?'ON GRID':car.scrape?'BARRIER':car.impact?'CONTACT':car.boost?'BOOSTING':car.onStrip?'CHARGING':car.drifting?'POWER SLIDE':car.braking?'BRAKING':car.draft?'IN THE TOW':car.charge>.985?'BOOST READY':'ON THROTTLE';
 el('fuel').style.width=car.charge*100+'%';el('chargePct').textContent=Math.round(car.charge*100)+'%';
 const {curve:ahead,speed:advisory}=brakeGuide(t,car);
 el('surface').textContent=race.mode==='run'&&advisory<car.speed*.91?(ahead<0?'Left bend':'Right bend')+' · brake to '+Math.round(advisory*.64)+' km/h':t.area;
 const wrapped=t.wrap(car.s);
 el('sector').textContent=wrapped<580?'01 / '+t.corner.toUpperCase():wrapped>t.length-250?'03 / TIMING LINE':'SECTOR 0'+(1+Math.floor(wrapped/t.length*3))+' / '+t.code;
 const noteElement=el('raceNote'),note=race.note;
 noteElement.hidden=!note||note.until<=race.time;
 if(!noteElement.hidden){
  const label=noteElement.firstElementChild,split=noteElement.lastElementChild,time=note.split===undefined?'':stopwatch(note.split);
  if(label.textContent!==note.label)label.textContent=note.label;
  if(split.textContent!==time)split.textContent=time;
 }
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
 const cup=race.cup,next=el('next'),board=el('cupBoard'),result=el('result'),fresh=result.hidden;
 el('retry').hidden=Boolean(cup);next.hidden=!cup;board.hidden=!cup;
 result.classList.toggle('cupResult',Boolean(cup));
 result.querySelector('.folio').textContent=cup?'TROPHY CUP  /  ROUND '+(cup.round+1)+' OF '+cup.route.length:'OFFICIAL TIMING  /  FINISH';
 if(cup){
   const scored=cup.results.length>cup.round,final=cup.round+1===cup.route.length;
   const heading=final&&scored?'Final cup standings':'Cup standings';
   const rows=cupStandings(cup.results);
   board.innerHTML='<h3>'+heading+'</h3>'+(rows.length?rows.map((row,i)=>'<div class="cupRow '+(!row.id?'player':'')+'"><b>0'+(i+1)+'</b><span>'+row.name+'</span><strong>'+row.points+' <small>PTS</small></strong></div>').join(''):'')+(scored?'':'<p>Points post when all six finish.</p>');
   next.disabled=!scored;next.textContent=final?'New cup ↗':'Next round ↗';
 }
 if(fresh){result.hidden=false;el('road').classList.add('raceDone');result.querySelector('h2').focus({preventScroll:true});}

}
