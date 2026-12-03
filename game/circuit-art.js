import {polygon} from './cars.js';
import {dockGantry} from './landmarks.js';

function stroke(c,a,b,ink,width=1){
  c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle=ink;c.lineWidth=width;c.stroke();
}
function rect(c,x,y,w,h,ink){c.fillStyle=ink;c.fillRect(x,y,w,h);}
function pool(c,x,y,r,inner,outer){
  const light=c.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,inner);light.addColorStop(.34,outer);light.addColorStop(1,'#ffc77b00');
  c.fillStyle=light;c.fillRect(x-r,y-r,r*2,r*2);
}
function plate(c,x,y,text,width,ink='#e2b77b'){
  rect(c,x,y,width,12,'#152233');c.font='700 8px Menlo, monospace';c.fillStyle=ink;c.textAlign='center';c.fillText(text,x+width/2,y+9);
}
function longBoat(c,x,y,angle,number){
  c.save();c.translate(x,y);c.rotate(angle);
  polygon(c,[[-74,0],[-55,-16],[66,-15],[82,-8],[82,11],[64,16],[-60,16]],'#0e1d32');
  polygon(c,[[-76,-3],[-53,-18],[62,-18],[78,-10],[78,7],[58,13],[-53,13]],'#5b6769','#111d2b');
  polygon(c,[[-69,-3],[-53,-13],[60,-14],[73,-9],[73,6],[57,9],[-52,9]],'#303e52');
  rect(c,-20,-10,79,14,'#7b7c74');rect(c,-28,-13,24,18,'#abb2a1');
  rect(c,-28,-11,4,14,'#182d43');
  for(let i=0;i<8;i++)rect(c,-10+i*9,-7,5,2.5,i%3?'#d0ac6b':'#f1d191');
  rect(c,-68,-4,6,2,'#e1af65');rect(c,67,-3,5,2,'#e26355');
  c.fillStyle='#e5d3a1';c.font='bold 8px Menlo, monospace';c.fillText(number,-7,2);
  c.restore();
}
export function nightQuays(c,track,r){
  const w=track.width*.5;
  // Piers follow the straight waterfront; the ferry sits just clear of the riprap.
  const pier=track.at(-57,w+113);
  c.save();c.translate(pier.x,pier.y);c.rotate(pier.angle);
  rect(c,-249,-8,451,42,'#0e2138');rect(c,-249,-11,451,34,'#484f57');
  stroke(c,{x:-246,y:22},{x:201,y:22},'#aa9069',2);
  for(let i=-245;i<200;i+=25){
    rect(c,i,-9,1,31,'#1e3548');rect(c,i,15,5,10,'#252c38');
  }
  longBoat(c,-67,46,.015,'NQ / 14');
  for(const x of [-208,103,172]){
    stroke(c,{x,y:14},{x:x-2,y:58},'#978661',1.25);
    for(let j=0;j<13;j++){
      const d=j*3+r()*4;
      rect(c,x+(r()-.5)*(12+d*.28),26+d,4+r()*13,1.1,'#d5a16435');
    }
    pool(c,x,12,25,'#ffc9799c','#ffbe5344');rect(c,x-2,10,4,3,'#f8d790');
  }
  c.restore();
  for(const [s,offset,span] of [[-185,-132,145],[-38,-121,115],[112,-124,123],[422,-139,129],[1180,-145,102],[1780,-138,136],[2310,-130,144]]){
    const p=track.at(s,offset);
    if(track.line.some(v=>Math.hypot(v.x-p.x,v.y-p.y)<w+35))continue;
    c.save();c.translate(p.x,p.y);c.rotate(p.angle);
    polygon(c,[[-span/2,0],[span/2,0],[span/2+27,39],[-span/2+27,39]],'#182336');
    rect(c,-span/2,-31,span,40,'#60564f');rect(c,-span/2,-34,span,34,'#454d60');
    polygon(c,[[-span/2,-34],[-span/2+16,-45],[span/2-6,-45],[span/2,-34]],'#6a6f71');
    stroke(c,{x:-span/2,y:-34},{x:span/2,y:-34},'#8c8272');
    for(let i=-span/2+8;i<span/2-12;i+=14){
      rect(c,i,-29,1,26,'#29394d');rect(c,i,2,7,2,i%3?'#c8a76b':'#ecb456');
    }
    if(s===-38)plate(c,-34,-24,'NOCTURNE  /  QUAY',80);
    c.restore();
  }
  const quay=track.at(265,w+100);
  c.save();c.translate(quay.x,quay.y);c.scale(.80,.80);c.globalAlpha=.79;dockGantry(c,0,0);c.restore();
  // Architectural pools are baked into the scenery, unlike the car lights.
  for(let s=-235,i=0;s<track.length-235;s+=88,i++){
    const side=i%3===2?1:-1,foot=track.at(s,side*(w+13)),hood=track.at(s+2,side*(w-2));
    pool(c,hood.x,hood.y,92,'#ffd99594','#f1ae5c4f');
    stroke(c,foot,{x:foot.x+9,y:foot.y+5},'#172131',3);
    stroke(c,foot,{x:hood.x,y:hood.y-12},'#425163',3.2);
    stroke(c,{x:hood.x-5,y:hood.y-12},{x:hood.x+5,y:hood.y-12},'#e9b469',3.5);
    pool(c,hood.x,hood.y-12,13,'#fff1a8e5','#ffc57570');
    rect(c,hood.x-2.6,hood.y-13.2,5.2,2.4,'#ffeab1');
  }
  for(let s=30;s<track.length;s+=23){
    const bend=track.bend(s);
    if(Math.abs(bend)<.00165)continue;
    const a=track.at(s,Math.sign(bend)*(w+6));
    stroke(c,a,{x:a.x,y:a.y-8},'#37485a',2.6);
    pool(c,a.x,a.y-7,7,'#fff2b5c7','#ffc87344');rect(c,a.x-1.25,a.y-8.5,2.5,2.5,'#f7dca0');
  }
}

export function saltGround(c,track,r){
  // Broad basins run across the surveyed figure eight; neither loop changes the ground level.
  polygon(c,[[-470,1065],[32,913],[319,1117],[610,1245],[1128,1231],[1491,1127],[1814,1170],[2230,1420],[2270,1810],[-510,1810]],'#72a09f');
  polygon(c,[[-550,614],[-160,742],[119,962],[373,1140],[627,1190],[1122,1188],[1485,1062],[1891,1138],[2430,1275],[2430,-380],[-550,-380]],'#d0c6a6');
  polygon(c,[[-540,340],[-101,460],[340,247],[964,174],[1665,274],[1979,538],[2470,518],[2470,-410],[-540,-410]],'#bbc2a0');
  for(let i=0;i<114;i++){
    const x=r()*2210-155,y=r()*1300-17,w=17+r()**1.6*114,h=4+r()*31;
    const ink=['#c7bba0','#dcd4b2','#dae0c3','#a8b9a2','#e8dec1','#c3b99c'][i%6];
    polygon(c,[[x-w,y],[x-w*.42,y-h],[x+w*.48,y-h*.82],[x+w,y+h*.1],[x+w*.7,y+h*.38],[x-w*.45,y+h*.65]],ink);
    if(i%4===0)stroke(c,{x:x-w*.65,y:y-2},{x:x+w*.41,y:y-h*.41},'#f7e9c35e',1.7);
  }
  for(let i=0;i<1600;i++){
    const x=r()*2400-200,y=r()*1390,w=1+r()**2*8;
    stroke(c,{x,y},{x:x+w,y:y-.7},i%3?'#f2e8c848':'#80958b3d',.6);
  }
  for(const [s,side] of [[47,-1],[1273,-1],[2675,1],[3370,1]]){
    const p=track.at(s,side*(track.width*.5+32));c.save();c.translate(p.x,p.y);c.rotate(p.angle);
    stroke(c,{x:-13,y:0},{x:0,y:18},'#576c6570',3);stroke(c,{x:13,y:0},{x:26,y:18},'#576c6570',3);
    rect(c,-15,-9,3,17,'#5e7168');rect(c,12,-9,3,17,'#5e7168');
    plate(c,-39,-12,s===47?'SALTSPAN':'SPAN / 02',78,'#ece4c4');c.restore();
  }
}

function bridgePoint(track,s,offset=0){
  const p=track.at(s,offset);
  return {x:p.x,y:p.y-track.bridge.lift(s)};
}
function sidePath(c,track,offset,x=0,y=0){
  const {start,end}=track.bridge;
  c.beginPath();
  for(let s=start;s<=end;s+=4){
    const p=bridgePoint(track,s,offset);if(s===start)c.moveTo(p.x+x,p.y+y);else c.lineTo(p.x+x,p.y+y);
  }
}
function bridgeRibbon(c,track,w,x,y,ink){
  const {start,end}=track.bridge;
  c.beginPath();
  for(let s=start;s<=end;s+=4){const p=bridgePoint(track,s,w);if(s===start)c.moveTo(p.x+x,p.y+y);else c.lineTo(p.x+x,p.y+y);}
  for(let s=end;s>=start;s-=4){const p=bridgePoint(track,s,-w);c.lineTo(p.x+x,p.y+y);}
  c.closePath();c.fillStyle=ink;c.fill();
}
export function bridgeGround(c,t){
  const w=t.width*.5,{center}=t.bridge;
  // The shadow lands on ground-level asphalt, well beyond the vertical extent of the fascia.
  bridgeRibbon(c,t,w+9,29,57,'#253d3b21');bridgeRibbon(c,t,w+7,25,52,'#213a3a40');
  bridgeRibbon(c,t,w+4,23,47,'#18343a36');
  for(const d of [-148,148])for(const side of [-1,1]){
    const p=t.at(center+d,side*(w-7)),z=t.bridge.lift(center+d);
    polygon(c,[[p.x-9,p.y+3],[p.x+5,p.y-4],[p.x+48,p.y+14],[p.x+35,p.y+23]],'#37494253');
    rect(c,p.x-8,p.y-z,16,z+5,'#64736d');rect(c,p.x-8,p.y-z,4,z+5,'#acaa91');
    rect(c,p.x-13,p.y+1,24,5,'#8d9684');
  }
}
export function bridgeDeck(c,t,rails=false){
  const {start,end}=t.bridge,w=t.width*.5;
  if(!rails){
    bridgeRibbon(c,t,w+7,0,10,'#4c5556');bridgeRibbon(c,t,w+7,0,5,'#789087');
    bridgeRibbon(c,t,w+7,0,0,'#c5c2a3');bridgeRibbon(c,t,w-1,0,0,'#4b5351');
    const across=c.createLinearGradient(t.at(start).x,t.at(start).y,t.at(end).x,t.at(end).y);
    across.addColorStop(0,'#f3e5bf08');across.addColorStop(.5,'#b0c3b128');across.addColorStop(1,'#f3e5bf08');
    bridgeRibbon(c,t,w-1,0,0,across);
    for(const side of [-1,1]){
      sidePath(c,t,side*(w-4));c.strokeStyle='#f4ead0';c.lineWidth=1.7;c.stroke();
      sidePath(c,t,side*19);c.strokeStyle='#c5cfac10';c.lineWidth=14;c.stroke();
    }
    for(let offset=-w+8;offset<w-5;offset+=7){
      sidePath(c,t,offset);c.strokeStyle=offset%3===0?'#20292728':'#f1efd015';c.lineWidth=.75;c.stroke();
    }
    for(let s=start+14;s<=end-10;s+=27)stroke(c,bridgePoint(t,s,-2),bridgePoint(t,s+12,-2),'#ebdcb08f',1.5);
    for(const s of [start+39,end-43])stroke(c,bridgePoint(t,s,-w),bridgePoint(t,s,w),'#313c3e',2.5);
    return;
  }
  for(const side of [1,-1]){
    const offset=side*(w+4);
    sidePath(c,t,offset,0,-5);c.strokeStyle='#3c5657';c.lineWidth=4;c.stroke();
    sidePath(c,t,offset,0,-8);c.strokeStyle='#c4c7a9';c.lineWidth=2.8;c.stroke();
    for(let s=start+6;s<=end-4;s+=15){
      const p=bridgePoint(t,s,offset);
      stroke(c,p,{x:p.x,y:p.y-10},'#41595b',2.1);
      rect(c,p.x-1.3,p.y-9.5,2.6,2.1,'#ebdfb6');
    }
  }
}
