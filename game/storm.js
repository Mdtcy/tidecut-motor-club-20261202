import {polygon} from './cars.js';

function stroke(c,a,b,ink,width){
 c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle=ink;c.lineWidth=width;c.stroke();
}
function sweep(c,t,offset,width,ink){
 c.beginPath();
 for(let s=0;s<t.length;s+=8){
  const p=t.at(s,offset);
  if(s===0)c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y);
 }
 c.closePath();c.lineJoin='round';c.lineWidth=width;c.strokeStyle=ink;c.stroke();
}
export function breakwater(c,t,r){
 const w=t.width/2;
 // Both faces of the sea wall rise from water, with submerged aprons and armor stone.
 for(const [width,ink] of [[w*2+177,'#5c96a64a'],[w*2+139,'#457384'],[w*2+129,'#a8c1c1'],[w*2+120,'#42616e'],[w*2+92,'#263e4a'],[w*2+61,'#68777a']])sweep(c,t,0,width,ink);
 for(const side of [-1,1])for(let s=8;s<t.length;s+=19){
  const q=t.at(s,side*(w+41+r()*23)),a=q.angle;
  const size=6+r()*11;
  c.save();c.translate(q.x,q.y);c.rotate(a+(r()-.5)*.65);
  polygon(c,[[-size,1],[-size*.63,-size*.47],[size*.21,-size*.55],[size*.9,-3],[size*.51,size*.63],[-size*.37,size*.52]],'#334c58');
  polygon(c,[[-size,1],[-size*.67,-size*.53],[size*.21,-size*.64],[size*.78,-3],[size*.1,0],[-size*.48,1]],s%3?'#66818b':'#8aa1a3');
  c.restore();
 }
}
export function squallLamps(c,t,r){
 const w=t.width/2;
 for(const side of [-1,1]){
  sweep(c,t,side*(w+13),4,'#35434b');
  sweep(c,t,side*(w+12),1.7,'#a2ada6');
 }
 for(let s=-270,i=0;s<t.length-270;s+=67,i++){
  const side=i%2?-1:1,p=t.at(s,side*(w+16)),hood=t.at(s+3,side*(w-4));
  const gold=i%3!==1,colour=gold?'255,194,109':'145,221,236';
  const lamp=c.createRadialGradient(hood.x,hood.y,2,hood.x,hood.y,88);
  for(const [stop,alpha] of [[0,.70],[.27,.34],[.68,.11],[1,0]])lamp.addColorStop(stop,'rgba('+colour+','+alpha+')');
  c.fillStyle=lamp;c.fillRect(hood.x-88,hood.y-88,176,176);
  for(let j=0;j<11;j++){
   const reflection=t.at(s+(r()-.5)*17,side*(w-7-j*6));
   stroke(c,reflection,{x:reflection.x+4+r()*9,y:reflection.y-.6},'rgba('+colour+','+(.38-j*.027)+')',1.2+j%2*.6);
  }
  stroke(c,p,{x:hood.x,y:hood.y-12},'#1c303c',4.8);
  stroke(c,{x:hood.x-5,y:hood.y-12},{x:hood.x+5,y:hood.y-12},gold?'#ffd68e':'#bceef1',2.8);
 }
 const base=t.at(115,-w-75);
 c.save();c.translate(base.x,base.y);
 polygon(c,[[-64,13],[-41,-18],[41,-23],[64,-7],[52,27],[-34,36]],'#456472','#91a7a5');
 polygon(c,[[-46,13],[-30,-13],[38,-16],[50,-2],[41,15],[-24,25]],'#76888a','#263c4a');
 polygon(c,[[-20,10],[8,9],[72,26],[48,31]],'#20374491');
 for(let i=0;i<5;i++){
  const y=-14*i,x=18-i*1.65;
  polygon(c,[[-x,y],[x,y],[x-1.65,y-14],[-x+1.65,y-14]],i%2?'#b05747':'#dce4d4','#3f535e');
  polygon(c,[[x*.25,y],[x,y],[x-1.65,y-14],[x*.2,y-14]],'#283c5860');
 }
 c.fillStyle='#203542';c.fillRect(-12,-89,24,19);c.fillStyle='#fff0b6';c.fillRect(-8,-87,16,10);
 c.fillStyle='#2b435a';c.fillRect(-2,-87,3,10);
 polygon(c,[[-16,-89],[0,-103],[16,-89]],'#af5549','#192d3f');
 c.fillStyle='#152632';c.fillRect(-30,17,68,12);
 c.fillStyle='#f1e7c4';c.font='bold 8px Menlo, monospace';c.textAlign='center';c.fillText('STORMWATCH',4,26);
 c.restore();
 return {x:base.x,y:base.y-82};
}

export function stormLight(c,t,beacon,time,view){
 const w=t.width/2,cycle=time%8.8,flash=Math.max(0,1-Math.abs(cycle-4.33)*4.6);
 const center=t.wrap((time*.32)%1*t.length);
 for(let i=0;i<80;i++){
  const s=(i/80)*t.length,a=t.at(s,w+74),b=t.at(s+24,w+73);
  if(Math.abs(a.x-view.x)>740||Math.abs(a.y-view.y)>350)continue;
  const phase=(i*.31+time*.69)%1;
  const p=t.at(s,w+66+phase*19),q=t.at(s+12+phase*15,w+66+phase*19);
  stroke(c,p,q,'rgba(188,228,236,'+(Math.sin(phase*Math.PI)*.48)+')',1.7);
  if(i%4===0)stroke(c,a,b,'#d2ebf249',2.3);
 }
 c.save();c.translate(beacon.x,beacon.y);c.rotate((time*.46)%6.283-1.85);
 const beam=c.createLinearGradient(0,0,514,0);beam.addColorStop(0,'#fff2b9e0');beam.addColorStop(.24,'#f8e5ae7c');beam.addColorStop(1,'#e4f3df00');
 polygon(c,[[0,-4],[514,-62],[514,66],[0,5]],beam);c.restore();
 const light=c.createRadialGradient(beacon.x,beacon.y,2,beacon.x,beacon.y,32);
 light.addColorStop(0,'#fff5c9');light.addColorStop(.27,'#ffe2958a');light.addColorStop(1,'#ffe29500');
 c.fillStyle=light;c.fillRect(beacon.x-32,beacon.y-32,64,64);
 if(flash){
  const a=t.at(-86,w+243),b=t.at(-17,w+185),d=t.at(-212,w+103),p=t.at(center,w+110);
  c.save();c.globalAlpha=flash;
  stroke(c,a,b,'#d6f2ff',2);stroke(c,b,d,'#c0e4ff',1.3);stroke(c,b,{x:b.x+26,y:b.y+34},'#bbdeff',1);
  const strike=c.createRadialGradient(p.x,p.y,8,p.x,p.y,740);
  strike.addColorStop(0,'#bbdfff51');strike.addColorStop(1,'#b8dcff00');c.fillStyle=strike;c.fillRect(p.x-740,p.y-740,1480,1480);
  c.restore();
 }
}
