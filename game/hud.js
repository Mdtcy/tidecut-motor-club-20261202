import {chassis,drawCar} from './cars.js';
import {circuits,routeDiagram} from './tracks.js';
import {cups,cupStandings} from './cup.js';
import {medalFor,medals} from './records.js';
import {brakeGuide,lapTarget,raceOrder} from './physics.js';
export const el=id=>document.getElementById(id);
export function stopwatch(s){
 const ms=Math.max(0,Math.floor(s*1000));
 return Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0');
}
function chassisPlate(canvas,i){
 const ctx=canvas.getContext('2d'),{width,height}=canvas,car=chassis[i];
 const [light,base,shade]=[['#dfe0c0','#bfc7ac','#a1b199'],['#e7d3a0','#cdb47e','#ad9467'],['#c8d7c9','#a9c4b8','#80a99e'],['#e0d9a6','#b7c29d','#7c9d80'],['#b5ccd9','#91aebf','#5c809b'],['#ead0aa','#cf9d79','#ae735e']][i];
 const tone=ctx.createLinearGradient(0,0,width*.8,height);tone.addColorStop(0,light);tone.addColorStop(.55,base);tone.addColorStop(1,shade);
 ctx.fillStyle=tone;ctx.fillRect(0,0,width,height);
 ctx.strokeStyle='#f9eed34a';ctx.lineWidth=1;
 for(let x=-height;x<width+height;x+=22){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x-height,height);ctx.stroke();}
 ctx.fillStyle='#fff3d568';ctx.font='italic 900 67px Helvetica';ctx.fillText(car.no,13,67);
 const x=width*.59,y=height*.50,angle=[-.18,-.18,-.16,-.17,-.17,-.16][i],scale=[2.03,1.87,1.94,1.96,1.91,1.84][i];
 ctx.save();ctx.translate(x+7,y+9);ctx.rotate(angle);ctx.scale(1,.34);
 const shadow=ctx.createRadialGradient(0,0,6,0,0,83);
 shadow.addColorStop(0,'#233a355e');shadow.addColorStop(.64,'#233a3545');shadow.addColorStop(1,'#233a3500');
 ctx.fillStyle=shadow;ctx.fillRect(-85,-85,170,170);ctx.restore();
 drawCar(ctx,i,car.color,car.no,x,y,angle,scale);
 ctx.fillStyle='#27413a';ctx.font='bold 9px Menlo, monospace';ctx.fillText('TMC  /  '+car.no,12,height-6);
}
function circuitPlate(canvas,track){
 const ctx=canvas.getContext('2d'),{width,height}=canvas;
 const [base,bank,edge,ink]={coast:['#7ba79d','#d9c497','#96c2aa','#254640'],mesa:['#b2684e','#dfa274','#efc38d','#593e34'],port:['#294b53','#466565','#7c9190','#ebdec0'],night:['#111f42','#293953','#9a764d','#fadc96'],salt:['#7c9f9a','#dfd9b9','#a6bab0','#314b47'],storm:['#203e58','#557379','#b0aa7c','#fff1c3']}[track.biome];
 ctx.fillStyle=base;ctx.fillRect(0,0,width,height);
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(width,0);ctx.lineTo(width,height*.24);
 ctx.bezierCurveTo(width*.77,height*.12,width*.6,height*.95,0,height*.86);ctx.closePath();
 ctx.fillStyle=bank;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=4;ctx.stroke();
 if(track.night){
  for(const [x,y] of [[7,12],[70,17],[88,25],[32,52]]){ctx.fillStyle='#d5a25b';ctx.fillRect(x,y,2,2);}
 }
 ctx.strokeStyle=ink;routeDiagram(ctx,track,8,6,width-16,height-12);
}
function targetLine(track,record){
 const earned=medals.indexOf(medalFor(track,record?.time));
 return medals.map((name,i)=>'<span class="medal '+name.toLowerCase()+(earned>=0&&earned<=i?' earned':'')+
   '" title="'+name+' target: '+stopwatch(track.medals[i])+'"><b>'+name[0]+'</b> '+stopwatch(track.medals[i])+'</span>').join('');
}
export function buildPaddock(sel,book){
 const courseButtons=[],carButtons=[];
 const choose=(key,value)=>{sel[key]=value;syncSelection();};
 function syncSelection(){
  const cup=cups[sel.cup];
  for(const [i,b] of carButtons.entries())b.setAttribute('aria-pressed',String(i===sel.car));
  for(const [i,b] of courseButtons.entries()){
    const t=circuits[i],rec=book.get(t);
    b.setAttribute('aria-pressed',String(i===sel.track&&!cup));
    b.classList.toggle('cupLeg',Boolean(cup?.route.includes(i)));
    b.disabled=Boolean(cup);
    const earned=medalFor(t,rec?.time);
    b.querySelector('.recordTag').textContent=earned??(rec?'PB':'');
    b.querySelector('.recordTag').className='recordTag '+(earned?.toLowerCase()??'');
    b.querySelector('.targets').innerHTML=targetLine(t,rec);
    b.setAttribute('aria-label','Choose '+t.name);
    b.title=rec?'Personal best '+stopwatch(rec.time):t.climate;
  }
  for(const [i,id] of ['single','coastal','stormCup'].entries())el(id).setAttribute('aria-pressed',String(sel.cup===(i?i-1:null)));
  el('cupRoute').hidden=!cup;
  el('circuitHeading').textContent=cup?'Cup circuits':'Choose your circuit';
  if(cup)el('cupRoute').innerHTML='<h3>Cup itinerary</h3><ol>'+cup.route.map((i,j)=>'<li><b>0'+(j+1)+'</b><span>'+circuits[i].name+'</span></li>').join('')+'</ol>';
  el('start').innerHTML=(cup?'Start '+cup.name:'Join starting grid')+' <span aria-hidden="true">↗</span>';
 }
 el('single').onclick=()=>choose('cup',null);el('coastal').onclick=()=>choose('cup',0);el('stormCup').onclick=()=>choose('cup',1);
 for(const group of ['Club Sport','Harbor GT']){
  const list=document.createElement('section');
  list.className='carGroup';list.innerHTML='<h3>'+group+'</h3><div class="cars"></div>';
  el('carList').append(list);
  for(const [i,car] of chassis.entries()){
   if(car.group!==group)continue;
   const b=document.createElement('button');b.className='carCard';b.setAttribute('aria-label','Choose '+car.name);
   b.innerHTML='<canvas class="carArt" width="250" height="74"></canvas><div class="carInfo"><div class="carHeading"><strong>'+car.name+'</strong><small>'+car.type+'</small></div><div class="stats">'+['Speed','Grip','Brake'].map((label,j)=>'<div class="stat"><span>'+label+'</span><span class="bars" aria-label="'+car.stats[j]+' of 5">'+[1,2,3,4,5].map(v=>'<i class="'+(v<=car.stats[j]?'hot':'')+'"></i>').join('')+'</span></div>').join('')+'</div></div>';
   list.lastElementChild.append(b);chassisPlate(b.querySelector('canvas'),i);b.onclick=()=>choose('car',i);carButtons[i]=b;
  }
 }
 for(const [i,t] of circuits.entries()){
  const b=document.createElement('button');b.className='trackChoice';
  b.innerHTML='<canvas width="94" height="54"></canvas><div class="courseCard"><div><strong>'+t.name+'</strong><span class="recordTag"></span></div><small>'+t.climate+' / '+t.area+'</small><span class="targets"></span></div>';
  el('trackList').append(b);circuitPlate(b.querySelector('canvas'),t);b.onclick=()=>choose('track',i);courseButtons.push(b);
 }
 syncSelection();
 return syncSelection;
}
export function readInstruments(race){
 const car=race.cars[0],rank=raceOrder(race.cars).indexOf(car)+1,t=race.track;
 el('lap').innerHTML=Math.min(lapTarget,car.splits.length+1)+'<em>/3</em>';el('pos').innerHTML=rank+'<em>/6</em>';
 el('clock').textContent=stopwatch(car.finish??race.time);el('speed').textContent=String(Math.round(car.speed*.64)).padStart(3,'0');
 el('gear').textContent=car.speed<5?'N':'G'+Math.min(6,1+Math.floor(car.speed/57));
 el('driving').textContent=race.mode==='grid'?'ON GRID':car.finish!==null?'FINISHED':car.scrape?'BARRIER':car.impact?'CONTACT':car.boost?'BOOSTING':car.onStrip?'CHARGING':car.drifting?'POWER SLIDE':car.braking?'BRAKING':car.draft?'IN THE TOW':car.charge>.985?'BOOST READY':'ON THROTTLE';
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
 el('ghost').title=race.ghost?'Compare against '+stopwatch(race.ghost.time)+' (PB)':'Record a full lap to set your ghost';
 const grid=race.mode==='grid';el('signal').hidden=!grid;
 if(grid){const n=Math.min(5,1+Math.floor((3.3-race.countdown)*1.7));el('bulbs').innerHTML=[0,1,2,3,4].map(i=>'<i class="'+(i<n?'on':'')+'"></i>').join('');}
}
export function showClassification(race){
 const me=race.cars[0],order=raceOrder(race.cars),rank=order.indexOf(me)+1,fast=Math.min(...me.splits),medal=medalFor(race.track,fast);
 const cup=race.cup,next=el('next'),board=el('cupBoard'),result=el('result'),fresh=result.hidden;
 const scored=cup&&cup.results.length>cup.round,final=scored&&cup.round+1===cup.route.length;
 const rows=cup?cupStandings(cup.results):[];
 const accuracy=race.craft.graded?Math.round(100*race.craft.perfect/race.craft.graded):0;
 const totalMs=Math.max(0,Math.floor(me.finish*1000));
 const tailMs=me.splits.slice(1).map(s=>Math.max(0,Math.floor(s*1000)));
 const lapMs=[Math.max(0,totalMs-tailMs.reduce((a,b)=>a+b,0)),...tailMs];
 el('placeLine').innerHTML='<strong>P'+rank+' / 6</strong><span>'+stopwatch((totalMs+.5)/1000)+' TOTAL</span>';
 el('raceAwards').innerHTML='<strong class="raceMedal '+(medal?.toLowerCase()??'')+'">'+(medal?medal+' medal':'No medal')+'</strong><span>PERFECT APEX <b>'+accuracy+'%</b> <small>'+race.craft.perfect+'/'+race.craft.graded+'</small></span>';
 el('timing').innerHTML=lapMs.map((ms,i)=>'<div class="split '+(me.splits[i]===fast?'best':'')+'"><span>LAP 0'+(i+1)+(me.splits[i]===fast?' · FASTEST':'')+'</span><b>'+stopwatch((ms+.5)/1000)+'</b></div>').join('');
 el('classification').innerHTML='<h3>Race classification</h3>'+order.map((car,i)=>'<div class="classRow '+(!car.id?'player':'')+'"><b>0'+(i+1)+'</b><span>'+car.name+'</span><em>'+chassis[car.model].name+'</em><time>'+(car.finish===null?'On track':i===0?stopwatch(car.finish):'+'+(car.finish-order[0].finish).toFixed(3))+'</time></div>').join('');
 el('retry').hidden=Boolean(cup);next.hidden=!cup;board.hidden=!cup;
 result.classList.toggle('cupResult',Boolean(cup));
 result.querySelector('.folio').textContent=cup?cup.name.toUpperCase()+' / ROUND '+(cup.round+1)+' OF '+cup.route.length:'OFFICIAL TIMING / FINISH';
 result.querySelector('h2').innerHTML=(final?(rows[0].id===0?'Cup champion':'Cup podium'):rank===1?'Race winner':'Chequered flag')+'<span>.</span>';
 const podium=el('podium');
 podium.hidden=!final;
 if(final)podium.innerHTML=rows.slice(0,3).map(({name,points},i)=>'<div><b>'+['1ST','2ND','3RD'][i]+'</b><strong>'+name+'</strong><span>'+points+' PTS</span></div>').join('');
 if(cup){
   const heading=final?'Final cup standings':'Cup standings';
   board.innerHTML='<h3>'+heading+'</h3>'+(rows.length?rows.map((row,i)=>'<div class="cupRow '+(!row.id?'player':'')+'"><b>0'+(i+1)+'</b><span>'+row.name+'</span><small title="Round finishes">'+row.rounds.map(n=>'P'+n).join(' ')+'</small><strong>'+row.points+'</strong></div>').join(''):'')+(scored?'':'<p>Points post when all six finish.</p>');
   next.disabled=!scored;next.textContent=final?'New cup ↗':'Next round ↗';
 }
 if(fresh){result.hidden=false;el('road').classList.add('raceDone');result.querySelector('h2').focus({preventScroll:true});}
}
