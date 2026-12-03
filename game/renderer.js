import {drawCar,polygon} from './cars.js';
import {buildLandscape,coastalLight,rng,startingGantry} from './scenery.js';
import {clamp} from './tracks.js';
import {brakeGuide} from './physics.js';
import {bridgeDeck} from './circuit-art.js';
import {stormLight} from './storm.js';
import {ghostPose} from './records.js';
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
const lampPositions=[
 {front:23,head:5.4,back:-25,tail:7},{front:25,head:8.4,back:-25,tail:8},
 {front:21,head:6,back:-21,tail:6},{front:27,head:5.7,back:-29,tail:7.6},
 {front:26,head:5.3,back:-28,tail:7},{front:31,head:4.6,back:-30,tail:7}
];
function headlightBeams(c,car,p,angle){
 const {front,head}=lampPositions[car.model],reach=126+Math.min(72,car.speed*.22);
 c.save();c.translate(p.x,p.y);c.rotate(angle);c.globalCompositeOperation='screen';
 for(const side of [-1,1]){
   const y=head*side;
   const tone=c.createLinearGradient(front,0,front+reach,0);
   tone.addColorStop(0,'#fff0b7cb');tone.addColorStop(.25,'#ffe6a196');
   tone.addColorStop(.65,'#e9d5a342');tone.addColorStop(1,'#d0ddeb00');
   c.beginPath();c.moveTo(front,y-1.8);
   c.quadraticCurveTo(front+reach*.50,y-13,front+reach,y-25);
   c.quadraticCurveTo(front+reach+14,y,front+reach,y+25);
   c.quadraticCurveTo(front+reach*.47,y+13,front,y+1.8);
   c.closePath();c.fillStyle=tone;c.fill();
 }
 c.restore();
}
function vehicleLamps(c,car,p,angle,night,wet){
 if(!car.braking&&!night)return;
 const {front,head,back,tail}=lampPositions[car.model];
 c.save();c.translate(p.x,p.y);c.rotate(angle);
 for(const side of [-1,1]){
   const y=tail*side;
   if(night){
     c.shadowBlur=8;c.shadowColor='#ffe5a1';c.fillStyle='#fff5ce';c.fillRect(front,head*side-1.1,3.2,2.2);
   }
   if(car.braking){
     const length=wet||night?22+Math.min(42,car.speed*.14):12+Math.min(22,car.speed*.08);
     c.shadowBlur=0;
     const trail=c.createLinearGradient(back-length,0,back,0);
     trail.addColorStop(0,'#ff331e00');trail.addColorStop(.75,night?'#fd3b2b91':'#ff4b3468');trail.addColorStop(1,'#ff4d42c2');
     polygon(c,[[back-length,y-2.8],[back,y-1.6],[back,y+1.6],[back-length,y+2.8]],trail);
     c.shadowBlur=night?10:4;c.shadowColor='#f84432';c.fillStyle='#ff6e54';c.fillRect(back-1,y-1.8,3.1,3.6);
     c.shadowBlur=0;c.fillStyle='#ffe1ac';c.fillRect(back-1,y-1.4,1.1,2.8);
   }else if(night){
     c.shadowBlur=3;c.shadowColor='#fd4938';c.fillStyle='#cf6754';c.fillRect(back,y-1.05,1.7,2.1);
   }
 }c.restore();
}
function brakingLine(c,track,car,upper){
 const {speed,curve,distance}=brakeGuide(track,car);
 if(Math.abs(curve)<.00145||car.speed<70)return;
 const offset=-Math.sign(curve)*track.width*.115,over=(car.speed-speed+24)/48;
 const cyan=[123,215,203],amber=[250,185,93],red=[255,94,70];
 const a=over<=1?cyan:amber,b=over<=1?amber:red,k=clamp(over<=1?over:over-1,0,1);
 const ink=a.map((channel,i)=>Math.round(blend(channel,b[i],k))).join(',');
 c.save();
 for(let i=0;i<6;i++){
   const s=car.s+distance-27+i*12;
   if(Boolean(track.bridge?.on(s))!==upper)continue;
   const p=track.at(s,offset*(1-i*.15));
   c.save();c.translate(p.x,p.y-(track.bridge?.lift(s)??0));c.rotate(p.angle);
   polygon(c,[[-3,-5],[-.5,-5],[5,0],[-.5,5],[-3,5],[1.5,0]],'rgba('+ink+','+(.55+i*.067)+')');
   c.restore();
 }
 c.restore();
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
  this.smoke=dustInk(['#fff8e5cf','#e7e5db99','#eadfc000']);
  this.sand=dustInk(['#f4c28cbd','#d7a46b9b','#eab77800']);
  const rainSeed=rng(19237);
  this.rain=Array.from({length:182},()=>({x:rainSeed(),y:rainSeed(),depth:rainSeed()}));
 }
 load(track){
  this.track=track;
  if(!this.maps.has(track)){
   if(this.maps.size>=3)this.maps.delete(this.maps.keys().next().value);
   const {night,wet}=track;
   this.maps.set(track,{...buildLandscape(track),lightLane:wet||night?wetLane(track):null,wet,night});
  }
  this.map=this.maps.get(track);this.cam=null;this.marks=[];this.dust=[];this.last=new Map();this.since=0;
  this.random=rng(track.code.charCodeAt(0)*3271+track.code.charCodeAt(1));
 }
 effects(cars,dt){
  this.since+=dt;const make=this.since>=.035;if(make)this.since=0;
  const random=this.random,{wet}=this.track,storm=this.track.biome==='storm',mesa=this.track.biome==='mesa';
  for(const car of cars){const p=this.track.at(car.s,car.lane),a=p.angle+car.yaw,cs=Math.cos(a),sn=Math.sin(a);
   const upper=Boolean(this.track.bridge?.on(car.s));p.y-=this.track.bridge?.lift(car.s)??0;
   const tail=[-1,1].map(sign=>({x:p.x-19*cs-sign*9*sn,y:p.y-19*sn+sign*9*cs}));
   const prev=this.last.get(car.id),skidding=car.speed>55&&car.slip>.14;
   if(skidding&&prev&&prev.upper===upper&&prev.skid){
    for(let k=0;k<2;k++)this.marks.push({a:prev.tail[k],b:tail[k],power:car.slip,age:0,upper});
   }
   this.last.set(car.id,{tail,upper,skid:skidding});
   if(make&&car.speed>55){
    if(car.slip>.18||car.boost||car.impact||car.scrape||(wet&&car.speed>(storm?75:165))){
     for(let j=0;j<(storm?(car.id===0?6:3):(car.id===0?4:2));j++){
      const contact=car.scrape>0||car.impact>0;
      const kind=contact?'spark':car.boost&&(!storm||j%3===0)?'boost':wet?'spray':mesa?'sand':'smoke';
      const wheel=tail[random()<.5?0:1],velocity=14+random()*(contact?125:storm?146:wet?69:38),side=(random()-.5)*(contact?81:storm?82:wet?54:35);
      this.dust.push({x:wheel.x,y:wheel.y,vx:-cs*velocity-sn*side,vy:-sn*velocity+cs*side-4,age:0,
       life:contact||kind==='spray'?(storm?.26:.18)+random()*(storm?.38:.22):.38+random()*.54,kind,upper,size:3+random()*3});
     }
    }
   }
  }
  this.marks=this.marks.filter(x=>(x.age+=dt)<17);
  this.dust=this.dust.filter(x=>{x.x+=x.vx*dt;x.y+=x.vy*dt;return (x.age+=dt)<x.life;});
 }
 drawRain(ctx,time,storm){
  const {width,height}=ctx.canvas;
  for(let layer=0;layer<2;layer++){
   ctx.beginPath();ctx.lineCap='round';ctx.lineWidth=layer?.91:.72;ctx.strokeStyle=storm?(layer?'#d8eefa62':'#b4dce345'):(layer?'#d9e4db55':'#b4d0c836');
   for(let i=layer;i<this.rain.length;i+=2){
     const {x,y,depth}=this.rain[i],fall=time*(149+depth*130)*(storm?1.7:1),length=(6+depth*13)*(storm?1.35:1);
     const windX=((x*width-fall*.39)%width+width)%width,windY=(y*height+fall)%height;
     ctx.moveTo(windX,windY);ctx.lineTo(windX-length*.38,windY+length);
   }ctx.stroke();
  }
 }
 drawEffects(c,upper){
  c.lineCap='round';c.lineWidth=2.6;
  for(const m of this.marks){if(m.upper!==upper)continue;c.strokeStyle='rgba(18,29,30,'+((.30+.42*m.power)*Math.min(1,(17-m.age)/5))+')';c.beginPath();c.moveTo(m.a.x,m.a.y);c.lineTo(m.b.x,m.b.y);c.stroke();}
  for(const f of this.dust){if(f.upper!==upper)continue;const q=f.age/f.life;
   if(f.kind==='spark'){c.strokeStyle=q>.55?'#f8b858':'#fff2b1';c.lineWidth=1.5*(1-q)+.6;c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.x-f.vx*.070,f.y-f.vy*.070);c.stroke();}
   else if(f.kind==='smoke'||f.kind==='sand'){const rad=f.size+q*(f.kind==='sand'?21:16);c.globalAlpha=(1-q)*(f.kind==='sand'?.71:.65);c.drawImage(f.kind==='sand'?this.sand:this.smoke,f.x-rad,f.y-rad-f.age*9,rad*2,rad*2);c.globalAlpha=1;}
   else if(f.kind==='spray'){
    if(this.map.beacon&&f.size>4){
      const rad=f.size+q*13;c.globalAlpha=(1-q)*.44;
      c.drawImage(this.smoke,f.x-rad,f.y-rad,rad*2,rad*2);c.globalAlpha=1;
    }
    c.strokeStyle='rgba(202,224,217,'+(.52*(1-q))+')';c.lineWidth=.65+1.1*(1-q);c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.x-f.vx*.09,f.y-f.vy*.09);c.stroke();
   }
   else{c.strokeStyle='rgba(255,204,108,'+(.75*(1-q))+')';c.lineWidth=1+2.1*(1-q);c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.x-f.vx*.18,f.y-f.vy*.18);c.stroke();}
  }
 }
 drawMarker(c,me,p,grid){
  // Identify the grid car from below. The painted slot number sits above its nose.
  const x=p.x,y=grid?p.y+45:p.y-31;
  c.fillStyle='#132f32';c.beginPath();c.roundRect(x-22,y-13,44,15,2);c.fill();
  c.beginPath();const edge=grid?y-13:y+2;
  c.moveTo(x-4,edge);c.lineTo(x,edge+(grid?-5:5));c.lineTo(x+4,edge);c.fill();
  c.fillStyle='#fff6d6';c.font='bold 9px Helvetica';c.textAlign='center';c.fillText('YOU  '+me.no,x,y-2.5);
 }
 drawCallout(c,event,time,driver,cars,reduced){
  const remaining=event.until-time;
  if(remaining<=0)return;
  c.save();
  c.font='italic 800 15px Helvetica';const lw=c.measureText(event.label).width;
  c.font='700 9px Menlo, monospace';const dw=c.measureText(event.detail).width;
  c.restore();
  const w=Math.ceil(Math.max(lw,dw))+22,h=36,rise=reduced?0:8*(1-remaining/.9);
  // Resolve placement in screen space against every vehicle, including its marker.
  // The box is either entirely clear of the pack or omitted for this frame.
  const options=[[0,-102],[-135,-64],[135,-64],[0,86],[-151,63],[151,63]];
  const gap=options.map(([dx,dy])=>[driver.x+dx-w/2,driver.y+dy-rise])
    .find(([x,y])=>x>=12&&y>=12&&x+w<=c.canvas.width-12&&y+h<=c.canvas.height-12&&
      cars.every(p=>x>p.x+48||x+w<p.x-48||y>p.y+42||y+h<p.y-48));
  if(!gap)return;
  const [x,y]=gap;
  c.save();c.globalAlpha=clamp(remaining/.33,0,1);
  c.fillStyle='#193136';c.fillRect(x,y,w,h);
  c.fillStyle=event.kind==='apex'?'#ffc775':'#b0e4d5';c.fillRect(x,y,3,h);
  c.textAlign='left';c.textBaseline='alphabetic';c.font='italic 800 15px Helvetica';
  c.fillText(event.label,x+11,y+16);
  c.font='700 9px Menlo, monospace';c.fillStyle='#f8ecce';c.fillText(event.detail,x+11,y+30);
  c.restore();
 }
 draw(race,dt){
  const c=this.ctx,t=this.track,me=race.cars[0],p=t.at(me.s,me.lane),grid=race.mode==='grid';
  p.y-=t.bridge?.lift(me.s)??0;
  const reduced=this.motion.matches,time=grid?3.3-race.countdown:3.3+race.time,{wet,night}=this.map;
  const lead=t.at(me.s+(grid?90:76),me.lane*.45);lead.y-=t.bridge?.lift(me.s+(grid?90:76))??0;
  const zoom=grid?(night?1.29:1.38):1.30-clamp(me.speed/2600,0,.13);
  const target={x:blend(p.x,lead.x,.68),y:blend(p.y,lead.y,.68)+(night&&grid?19:-14),z:zoom};
  if(!this.cam)this.cam={...target};const cam=this.cam,k=1-Math.exp(-dt*5);
  cam.x=blend(cam.x,target.x,k);cam.y=blend(cam.y,target.y,k);cam.z=blend(cam.z,target.z,k);
  c.setTransform(1,0,0,1,0,0);c.fillStyle=night?'#162544':'#248b94';c.fillRect(0,0,c.canvas.width,c.canvas.height);
  const kerbSwing=reduced?0:me.kerb*.95*Math.sin(me.s*.51);
  c.translate(c.canvas.width*(race.photo?.39:.5)-Math.sin(p.angle)*kerbSwing,c.canvas.height/2+Math.cos(p.angle)*kerbSwing);c.scale(cam.z,cam.z);
  if(!reduced){
   const stretch=(me.boost?.016:0)+clamp((me.speed-250)/200,0,1)*.012;
   if(stretch){c.rotate(p.angle);c.scale(1+stretch,1-stretch*.36);c.rotate(-p.angle);}
  }
  c.translate(-cam.x,-cam.y);c.drawImage(this.map.image,-570,-490);
  if(this.map.coast)coastalLight(c,this.map.coast,reduced?0:time,cam);
  if(this.map.beacon)stormLight(c,t,this.map.beacon,reduced?0:time,cam);
  const project=c.getTransform();
  const cars=race.cars.map(car=>({car,position:t.at(car.s,car.lane),lift:t.bridge?.lift(car.s)??0})).sort((a,b)=>a.position.y-a.lift-(b.position.y-b.lift));
  if(wet||night){
   c.save();c.clip(this.map.lightLane);
   for(const {car,position} of cars){const angle=position.angle+car.yaw;if(night)headlightBeams(c,car,position,angle);if(wet)wetLights(c,car,position,angle);}
   c.restore();
  }
  const ghost=race.mode==='run'&&race.ghostOn&&me.lastCross!==null?ghostPose(race.ghost,race.time-me.lastCross):null;
  const ghostPoint=ghost?t.at(ghost.s,ghost.lane):null;
  if(ghostPoint)ghostPoint.y-=t.bridge?.lift(ghost.s)??0;
  const tow=me.draft&&race.cars.find(car=>car.s-me.s>30&&car.s-me.s<145&&Math.abs(car.lane-me.lane)<24);
  const drawLayer=upper=>{
   if(race.mode==='run')brakingLine(c,t,me,upper);
   this.drawEffects(c,upper);
   if(ghostPoint&&Boolean(t.bridge?.on(ghost.s))===upper&&
      cars.every(({position,lift})=>Math.hypot(position.x-ghostPoint.x,position.y-lift-ghostPoint.y)>57)){
     const angle=ghostPoint.angle+ghost.yaw;
     c.save();c.translate(ghostPoint.x,ghostPoint.y);c.rotate(angle);
     c.globalAlpha=.51;
     polygon(c,[[-54,0],[-26,-4.2],[-21,0],[-26,4.2]],'#7de8d478');
     drawCar(c,ghost.model,'#a7f0db','PB',0,0,0);
     c.restore();
   }
   for(const {car,position:pos,lift} of cars){
    if(Boolean(t.bridge?.on(car.s))!==upper)continue;
    const ang=pos.angle+car.yaw,point={x:pos.x,y:pos.y-lift};
    c.save();c.translate(point.x+7,point.y+7);c.rotate(ang);c.fillStyle=wet||night?'#111e2a78':'#35413241';
    c.beginPath();c.ellipse(0,0,29,12,0,0,7);c.fill();
    c.fillStyle='#16272859';c.beginPath();c.ellipse(-3,-3,25,11,0,0,7);c.fill();c.restore();
    wake(c,car,point,ang,time,Boolean(tow&&(car===tow||car===me)),wet);
    drawCar(c,car.model,car.paint,car.no,point.x,point.y,ang);
    vehicleLamps(c,car,point,ang,night,wet);
   }
   if(!upper&&me.finish===null&&!t.bridge?.on(me.s))this.drawMarker(c,me,p,grid);
  };
  // Anything on the lower road draws before the deck, including labels and tyre smoke.
  // Shadows from cars on the upper road are projected into this lower layer.
  drawLayer(false);
  startingGantry(c,t,grid?Math.min(5,1+Math.floor((3.3-race.countdown)*1.7)):-1);
  if(t.bridge){
   for(const {position:pos,lift} of cars){
    if(lift<1)continue;
    const x=pos.x+11+lift*.58,y=pos.y+10+lift*2.12;
    c.save();c.translate(x,y);c.rotate(pos.angle);
    polygon(c,[[-37,-13],[34,-13],[39,12],[-32,15]],'#1a333c27');
    polygon(c,[[-34,-9],[31,-9],[35,9],[-31,11]],'#1a333c59');c.restore();
   }
   bridgeDeck(c,t);drawLayer(true);bridgeDeck(c,t,true);
   if(me.finish===null&&t.bridge.on(me.s))this.drawMarker(c,me,p,grid);
  }
  c.setTransform(1,0,0,1,0,0);
  if(wet)this.drawRain(c,reduced?0:time,Boolean(this.map.beacon));
  if(race.callout&&race.mode==='run'){
   const screen=p=>project.transformPoint(p);
   this.drawCallout(c,race.callout,race.time,screen(p),cars.map(({position,lift})=>screen({x:position.x,y:position.y-lift})),reduced);
  }
 }
}
