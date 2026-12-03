import {drawCar,polygon} from './cars.js';
import {buildLandscape,coastalLight,rng,startingGantry} from './scenery.js';
import {clamp} from './tracks.js';
const blend=(a,b,k)=>a+(b-a)*k;
function dustInk(colours){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=48;
 const ctx=canvas.getContext('2d');
 for(const [x,y,radius] of [[19,24,18],[30,24,15],[25,15,14]]){
  const tone=ctx.createRadialGradient(x,y,0,x,y,radius);
  tone.addColorStop(0,colours[0]);tone.addColorStop(.58,colours[1]);tone.addColorStop(1,colours[2]);
  ctx.fillStyle=tone;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
 }return canvas;
}
function wetLane(track){
 const path=new Path2D(),edge=track.width*.5-1;
 const start=track.at(0,-edge);path.moveTo(start.x,start.y);
 for(let distance=9;distance<track.length;distance+=9){const pt=track.at(distance,-edge);path.lineTo(pt.x,pt.y);}
 for(let distance=track.length;distance>=0;distance-=9){const pt=track.at(distance,edge);path.lineTo(pt.x,pt.y);}
 const end=track.at(0,edge);path.lineTo(end.x,end.y);path.closePath();return path;
}
function wetLights(ctx,car,position,angle){
 ctx.save();ctx.translate(position.x,position.y);ctx.rotate(angle);
 const lamp=ctx.createLinearGradient(14,0,114,0);
 lamp.addColorStop(0,'#f6e4a600');lamp.addColorStop(.17,'#f9df9b67');lamp.addColorStop(.52,'#e8d7ac37');lamp.addColorStop(1,'#d4ddd100');
 polygon(ctx,[[18,-9],[82,-20],[117,-13],[109,15],[68,16],[18,7]],lamp);
 const reflected=ctx.createLinearGradient(-61,0,-19,0);
 reflected.addColorStop(0,'#e66b4700');reflected.addColorStop(1,car.braking?'#f065486d':'#cc6a493b');
 polygon(ctx,[[-63,-7],[-50,-13],[-23,-10],[-21,-4],[-43,-5]],reflected);
 polygon(ctx,[[-57,9],[-43,4],[-21,4],[-24,11],[-43,12]],reflected);
 ctx.restore();
}
function wake(ctx,car,position,angle,time,towing,wet){
 if(car.speed<110)return;
 const speed=clamp((car.speed-110)/231,0,1),boost=Boolean(car.boost);
 ctx.save();ctx.translate(position.x,position.y);ctx.rotate(angle);
 const reach=(boost?75:towing?60:22)+speed*30;
 const air=ctx.createLinearGradient(-23-reach,0,-18,0);
 air.addColorStop(0,'#f5edcf00');air.addColorStop(.48,boost?'#ffd5829c':towing?'#e6eacf79':wet?'#d9e7da3e':'#f8f2d53e');air.addColorStop(1,boost?'#fddc9c80':'#f9f3d924');
 ctx.strokeStyle=air;ctx.lineCap='round';
 for(const side of [-1,1])for(let band=0;band<(boost||towing?3:2);band++){
   const rail=side*(13+band*3),length=reach*(1-band*.20),curl=side*(6+band*2);
   ctx.lineWidth=band===0?(boost?1.6:1.18):.75;
   ctx.beginPath();ctx.moveTo(-19-band*4,rail);
   ctx.bezierCurveTo(-32,rail+curl,-27-length*.66,rail-curl,-23-length,rail+curl*.24+car.yaw*14);ctx.stroke();
 }
 if(boost){
   const plume=22+15*(.5+.5*Math.sin(time*65+car.id*13));
   const flame=ctx.createLinearGradient(-25-plume,0,-22,0);
   flame.addColorStop(0,'#d7652d00');flame.addColorStop(.45,'#e97736d9');flame.addColorStop(.83,'#ffc16ddd');flame.addColorStop(1,'#fff3bf');
   for(const side of [-1,1]){
     const port=side*(car.model===1?4:6);
     polygon(ctx,[[-22,port-2.1],[-29,port-3.2],[-25-plume,port+side*3],[-30,port+3],[-22,port+1.9]],flame);
     polygon(ctx,[[-23,port-1.1],[-28,port-1.8],[-34-plume*.28,port+side*.6],[-24,port+1.2]],'#fff2b7bd');
   }
 }
 ctx.restore();
}
export class RaceCamera{
 constructor(canvas){this.ctx=canvas.getContext('2d',{alpha:false});this.maps=new Map();
  this.motion=matchMedia('(prefers-reduced-motion: reduce)');
  this.smoke=dustInk(['#f6e9cdb8','#e7e0cc83','#eadfc000']);
  this.sand=dustInk(['#f4c28cbd','#d7a46b9b','#eab77800']);
  const rainSeed=rng(19237);
  this.rain=Array.from({length:182},()=>({x:rainSeed(),y:rainSeed(),depth:rainSeed()}));
 }
 load(track){
  this.track=track;
  if(!this.maps.has(track))this.maps.set(track,{...buildLandscape(track),wetLane:track.biome==='port'?wetLane(track):null});
  this.map=this.maps.get(track);this.cam=null;this.marks=[];this.dust=[];this.last=new Map();this.since=0;
  this.random=rng(track.code.charCodeAt(0)*3271+track.code.charCodeAt(1));
 }
 effects(cars,dt){
  this.since+=dt;const make=this.since>=.035;if(make)this.since=0;
  const random=this.random,port=this.track.biome==='port',mesa=this.track.biome==='mesa';
  for(const car of cars){const p=this.track.at(car.s,car.lane),a=p.angle+car.yaw,cs=Math.cos(a),sn=Math.sin(a);
   if(make&&car.speed>55){
    const tail=[-1,1].map(sign=>({x:p.x-19*cs-sign*9*sn,y:p.y-19*sn+sign*9*cs}));
    const prev=this.last.get(car.id);
    if(prev&&car.slip>.17)for(let k=0;k<2;k++)this.marks.push({a:prev[k],b:tail[k],power:car.slip,age:0});
    this.last.set(car.id,tail);
    if(car.slip>.18||car.boost||car.impact||(port&&car.speed>165)){
     for(let j=0;j<(car.id===0?4:2);j++){
      const contact=car.scrape>0||car.impact>0||car.slip>.48&&j===0;
      const kind=contact?'spark':car.boost?'boost':port?'spray':mesa?'sand':'smoke';
      const wheel=tail[random()<.5?0:1],velocity=14+random()*(contact?125:port?69:38),side=(random()-.5)*(contact?81:port?54:35);
      this.dust.push({x:wheel.x,y:wheel.y,vx:-cs*velocity-sn*side,vy:-sn*velocity+cs*side-4,age:0,
       life:contact||kind==='spray'?.18+random()*.22:.38+random()*.54,kind,size:3+random()*3});
     }
    }
   }
  }
  this.marks=this.marks.filter(x=>(x.age+=dt)<17);
  this.dust=this.dust.filter(x=>{x.x+=x.vx*dt;x.y+=x.vy*dt;return (x.age+=dt)<x.life;});
 }
 drawRain(ctx,time){
  const {width,height}=ctx.canvas;
  for(let layer=0;layer<2;layer++){
   ctx.beginPath();ctx.lineCap='round';ctx.lineWidth=layer?.91:.72;ctx.strokeStyle=layer?'#d9e4db55':'#b4d0c836';
   for(let i=layer;i<this.rain.length;i+=2){
     const {x,y,depth}=this.rain[i],fall=time*(149+depth*130),length=6+depth*13;
     const windX=((x*width-fall*.39)%width+width)%width,windY=(y*height+fall)%height;
     ctx.moveTo(windX,windY);ctx.lineTo(windX-length*.38,windY+length);
   }ctx.stroke();
  }
 }
 draw(race,dt){
  const c=this.ctx,t=this.track,me=race.cars[0],p=t.at(me.s,me.lane),grid=race.mode==='grid';
  const reduced=this.motion.matches,time=grid?3.3-race.countdown:3.3+race.time,wet=Boolean(this.map.wetLane);
  const lead=t.at(me.s+(grid?90:76),me.lane*.45);
  const zoom=grid?1.38:1.30-clamp(me.speed/2600,0,.13);
  const target={x:blend(p.x,lead.x,.68),y:blend(p.y,lead.y,.68)-14,z:zoom};
  if(!this.cam)this.cam={...target};const cam=this.cam,k=1-Math.exp(-dt*5);
  cam.x=blend(cam.x,target.x,k);cam.y=blend(cam.y,target.y,k);cam.z=blend(cam.z,target.z,k);
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#248b94';c.fillRect(0,0,c.canvas.width,c.canvas.height);
  const kerbSwing=reduced?0:me.kerb*.95*Math.sin(me.s*.51);
  c.translate(c.canvas.width/2-Math.sin(p.angle)*kerbSwing,c.canvas.height/2+Math.cos(p.angle)*kerbSwing);c.scale(cam.z,cam.z);
  if(!reduced){
   const stretch=(me.boost?.016:0)+clamp((me.speed-250)/200,0,1)*.012;
   if(stretch){c.rotate(p.angle);c.scale(1+stretch,1-stretch*.36);c.rotate(-p.angle);}
  }
  c.translate(-cam.x,-cam.y);c.drawImage(this.map.image,-570,-490);
  if(this.map.coast)coastalLight(c,this.map.coast,reduced?0:time,cam);
  const cars=race.cars.map(car=>({car,position:t.at(car.s,car.lane)})).sort((a,b)=>a.position.y-b.position.y);
  if(wet){
   c.save();c.clip(this.map.wetLane);
   for(const {car,position} of cars)wetLights(c,car,position,position.angle+car.yaw);
   c.restore();
  }
  c.lineCap='round';c.lineWidth=2.6;
  for(const m of this.marks){c.strokeStyle='rgba(18,29,30,'+((.30+.42*m.power)*Math.min(1,(17-m.age)/5))+')';c.beginPath();c.moveTo(m.a.x,m.a.y);c.lineTo(m.b.x,m.b.y);c.stroke();}
  for(const f of this.dust){const q=f.age/f.life;
   if(f.kind==='spark'){c.strokeStyle=q>.55?'#f8b858':'#fff2b1';c.lineWidth=1.5*(1-q)+.6;c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.x-f.vx*.070,f.y-f.vy*.070);c.stroke();}
   else if(f.kind==='smoke'||f.kind==='sand'){const rad=f.size+q*(f.kind==='sand'?21:16);c.globalAlpha=(1-q)*(f.kind==='sand'?.71:.65);c.drawImage(f.kind==='sand'?this.sand:this.smoke,f.x-rad,f.y-rad-f.age*9,rad*2,rad*2);c.globalAlpha=1;}
   else if(f.kind==='spray'){
    c.strokeStyle='rgba(202,224,217,'+(.52*(1-q))+')';c.lineWidth=.65+1.1*(1-q);c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.x-f.vx*.09,f.y-f.vy*.09);c.stroke();
   }
   else{c.strokeStyle='rgba(255,204,108,'+(.75*(1-q))+')';c.lineWidth=1+2.1*(1-q);c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.x-f.vx*.18,f.y-f.vy*.18);c.stroke();}
  }
  const tow=me.draft&&race.cars.find(car=>car.s-me.s>30&&car.s-me.s<145&&Math.abs(car.lane-me.lane)<24);
  for(const {car,position:pos} of cars){
   const ang=pos.angle+car.yaw;
   c.save();c.translate(pos.x+7,pos.y+7);c.rotate(ang);c.fillStyle=wet?'#152a345b':'#35413241';c.beginPath();c.ellipse(0,0,29,12,0,0,7);c.fill();
   c.fillStyle='#16272859';c.beginPath();c.ellipse(-3,-3,25,11,0,0,7);c.fill();c.restore();
   wake(c,car,pos,ang,time,Boolean(tow&&(car===tow||car===me)),wet);
   drawCar(c,car.model,car.paint,car.no,pos.x,pos.y,ang);
   if(car.braking){c.save();c.translate(pos.x,pos.y);c.rotate(ang);c.fillStyle='#ff583d';c.fillRect(-24,-7,2.8,4);c.fillRect(-24,4,2.8,4);c.restore();}
  }
  startingGantry(c,t,grid?Math.min(5,1+Math.floor((3.3-race.countdown)*1.7)):-1);
  if(me.finish===null){
    // Identify the grid car from below. The painted slot number sits above its nose.
    const x=p.x,y=grid?p.y+45:p.y-31;
    c.fillStyle='#132f32';c.beginPath();c.roundRect(x-22,y-13,44,15,2);c.fill();
    c.beginPath();const edge=grid?y-13:y+2;
    c.moveTo(x-4,edge);c.lineTo(x,edge+(grid?-5:5));c.lineTo(x+4,edge);c.fill();
    c.fillStyle='#fff6d6';c.font='bold 9px Helvetica';c.textAlign='center';c.fillText('YOU  '+me.no,x,y-2.5);
  }
  c.setTransform(1,0,0,1,0,0);
  if(wet)this.drawRain(c,reduced?0:time);
 }
}
