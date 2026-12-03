import {drawCar} from './cars.js';
import {buildLandscape,startingGantry} from './scenery.js';
import {clamp} from './tracks.js';
const blend=(a,b,k)=>a+(b-a)*k;
export class RaceCamera{
 constructor(canvas){this.ctx=canvas.getContext('2d',{alpha:false});this.maps=new Map();
  this.smoke=document.createElement('canvas');this.smoke.width=this.smoke.height=48;
  const s=this.smoke.getContext('2d');
  for(const [x,y,r] of [[19,24,18],[30,24,15],[25,15,14]]){
    const g=s.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#f6e9cdad');g.addColorStop(.58,'#ebddc797');g.addColorStop(1,'#eadfc000');s.fillStyle=g;s.fillRect(x-r,y-r,r*2,r*2);
  }}
 load(track){
  this.track=track;
  if(!this.maps.has(track))this.maps.set(track,buildLandscape(track));
  this.map=this.maps.get(track);this.cam=null;this.marks=[];this.dust=[];this.last=new Map();this.since=0;
 }
 effects(cars,dt){
  this.since+=dt;const make=this.since>=.035;if(make)this.since=0;
  for(const car of cars){const p=this.track.at(car.s,car.lane),a=p.angle+car.yaw,cs=Math.cos(a),sn=Math.sin(a);
   if(make&&car.speed>55){
    const tail=[-1,1].map(sign=>({x:p.x-19*cs-sign*9*sn,y:p.y-19*sn+sign*9*cs}));
    const prev=this.last.get(car.id);
    if(prev&&car.slip>.17)for(let k=0;k<2;k++)this.marks.push({a:prev[k],b:tail[k],power:car.slip,age:0});
    this.last.set(car.id,tail);
    if(car.slip>.18||car.boost||car.impact){
     for(let j=0;j<(car.id===0?4:2);j++){
      const contact=car.scrape>0||car.impact>0||car.slip>.48&&j===0;
      const q=tail[Math.random()<.5?0:1],v=14+Math.random()*(contact?125:38),side=(Math.random()-.5)*(contact?81:32);
      this.dust.push({x:q.x,y:q.y,vx:-cs*v-sn*side,vy:-sn*v+cs*side-4,age:0,life:contact?.18+Math.random()*.22:.36+Math.random()*.51,
       kind:contact?'spark':car.boost?'boost':'smoke',size:3+Math.random()*3});
     }
    }
   }
  }
  this.marks=this.marks.filter(x=>(x.age+=dt)<17);
  this.dust=this.dust.filter(x=>{x.x+=x.vx*dt;x.y+=x.vy*dt;return (x.age+=dt)<x.life;});
 }
 draw(race,dt){
  const c=this.ctx,t=this.track,me=race.cars[0],p=t.at(me.s,me.lane),grid=race.mode==='grid';
  const lead=t.at(me.s+(grid?90:76),me.lane*.45);
  const zoom=grid?1.38:1.30-clamp(me.speed/2600,0,.13);
  const target={x:blend(p.x,lead.x,.68),y:blend(p.y,lead.y,.68)-14,z:zoom};
  if(!this.cam)this.cam={...target};const cam=this.cam,k=1-Math.exp(-dt*5);
  cam.x=blend(cam.x,target.x,k);cam.y=blend(cam.y,target.y,k);cam.z=blend(cam.z,target.z,k);
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#248b94';c.fillRect(0,0,c.canvas.width,c.canvas.height);
  c.translate(c.canvas.width/2,c.canvas.height/2);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y);c.drawImage(this.map,-570,-490);
  c.lineCap='round';c.lineWidth=2.6;
  for(const m of this.marks){c.strokeStyle='rgba(18,29,30,'+((.30+.42*m.power)*Math.min(1,(17-m.age)/5))+')';c.beginPath();c.moveTo(m.a.x,m.a.y);c.lineTo(m.b.x,m.b.y);c.stroke();}
  for(const f of this.dust){const q=f.age/f.life;
   if(f.kind==='spark'){c.strokeStyle=q>.55?'#f8b858':'#fff2b1';c.lineWidth=1.5*(1-q)+.6;c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.x-f.vx*.070,f.y-f.vy*.070);c.stroke();}
   else if(f.kind==='smoke'){const rad=f.size+q*14;c.globalAlpha=(1-q)*.64;c.drawImage(this.smoke,f.x-rad,f.y-rad-f.age*9,rad*2,rad*2);c.globalAlpha=1;}
   else{c.strokeStyle='rgba(255,204,108,'+(.75*(1-q))+')';c.lineWidth=1+2.1*(1-q);c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.x-f.vx*.18,f.y-f.vy*.18);c.stroke();}
  }
  for(const car of [...race.cars].sort((a,b)=>t.at(a.s,a.lane).y-t.at(b.s,b.lane).y)){
   const pos=t.at(car.s,car.lane),ang=pos.angle+car.yaw;
   c.save();c.translate(pos.x+3,pos.y+4);c.rotate(ang);c.fillStyle='#16272866';c.beginPath();c.ellipse(0,0,27,12,0,0,7);c.fill();c.restore();
   if(car.speed>110){
    c.save();c.translate(pos.x,pos.y);c.rotate(ang);
    for(let i=0;i<4;i++){const side=(i%2?1:-1)*(14+3*(i>>1)),x=-21-13*(i>>1);
     c.strokeStyle=car.boost?'#ffd675':'#f2edce58';c.lineWidth=car.boost?1.8:1;c.beginPath();c.moveTo(x,side);c.lineTo(x-10-car.speed*.052,side);c.stroke();}
    c.restore();
   }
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
 }
}
