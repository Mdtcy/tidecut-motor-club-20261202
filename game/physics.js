import {chassis,rivals} from './cars.js';
import {clamp} from './tracks.js';

export const lapTarget=3;
export function grid(track,model){
  return [0,1,2,3,4,5].map((id)=>{
    const slot=[3,0,1,2,4,5][id], m=(model+id)%3;
    return {id,model:m,name:id===0?'You':rivals[id-1],paint:id<3?chassis[m].color:['#e9dda4','#72a384','#eb865d'][id-3],
      no:id===0?chassis[m].no:['19','63','12','41','86'][id-1],s:-53-Math.floor(slot/2)*68-(slot%2)*17,lane:(slot%2?.23:-.23)*track.width,
      speed:0,sideSpeed:0,slip:0,yaw:0,charge:.34,boost:0,draft:false,scrape:0,impact:0,braking:false,drifting:false,
      splits:[],lastCross:null,finish:null,started:false};
  });
}
// Longitudinal progress follows the ribbon; steering chooses the line. Excess corner speed pushes outwards.
export function negotiateCorner(car,track,control,dt){
  const spec=chassis[car.model],curve=track.bend(car.s+12),v=car.speed,limit=track.width*.5-12;
  const grip=spec.grip*track.grip,capacity=340*grip;
  const lateralG=curve*v*v, sliding=control.slide&&v>84;
  car.braking=control.brake;
  car.drifting=sliding;
  car.scrape=Math.max(0,car.scrape-dt);car.impact=Math.max(0,car.impact-dt);
  if(control.boost&&car.charge>.985&&!car.boost){car.boost=1.65;car.charge=0;}
  car.boost=Math.max(0,car.boost-dt);
  const tractive=control.gas?spec.pull*(1-.45*v/spec.top):0;
  const resistance=control.gas?3:19;
  const scrub=Math.max(0,Math.abs(lateralG)-capacity*(sliding?1.4:1))*.083;
  car.speed=clamp(v+(tractive-resistance-scrub-(control.brake?spec.brake:0)-(sliding?14:0)+(car.boost?152:0))*dt,0,spec.top*(car.boost?1.28:1));
  const push=-Math.sign(curve)*Math.max(0,Math.abs(lateralG)-capacity*.68)*(sliding?.14:.34);
  const target=(control.steer*Math.min(119,car.speed*.66)*grip+push);
  car.sideSpeed+=(target-car.sideSpeed)*(1-Math.exp(-dt*(sliding?3.4:7.5)));
  car.lane+=car.sideSpeed*dt;
  if(Math.abs(car.lane)>=limit){
    car.lane=clamp(car.lane,-limit,limit);
    if(Math.sign(car.sideSpeed)===Math.sign(car.lane)&&Math.abs(car.sideSpeed)>6&&car.speed>75){
      car.speed=Math.max(40,car.speed-dt*(85+Math.abs(car.sideSpeed)*.32));
      car.scrape=.17;
    }
    car.sideSpeed*=Math.exp(-dt*6);
  }
  const direction=control.steer||Math.sign(curve)||1;
  const wantedYaw=Math.atan2(car.sideSpeed,Math.max(65,car.speed))+(sliding?.36*spec.slide*direction:0);
  car.yaw+=(wantedYaw-car.yaw)*(1-Math.exp(-dt*5.7));
  car.slip+=(Number(sliding||car.scrape>0||scrub>18)-car.slip)*(1-Math.exp(-dt*8));
  car.s+=car.speed*dt/clamp(1-curve*car.lane,.63,1.6);
  if(!car.boost) car.charge=Math.min(1,car.charge+dt*((sliding?.091:0)+(car.draft?.22:0)));
}
export function resolvePackContact(cars,dt){
  for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){
    const a=cars[i],b=cars[j],ds=b.s-a.s,dl=b.lane-a.lane;
    if(Math.abs(ds)>43||Math.abs(dl)>19||a.finish!==null||b.finish!==null)continue;
    const nudge=(19-Math.abs(dl))*(1-Math.exp(-dt*14))*Math.sign(dl||i-j);
    a.lane-=nudge;b.lane+=nudge;
    const rear=ds>0?a:b,front=ds>0?b:a;
    rear.speed-=Math.max(0,rear.speed-front.speed)*Math.min(1,dt*8);front.speed+=dt*4;
    a.impact=b.impact=.18;
  }
}
export function crossTimingLine(car,before,track,time,dt) {
  const n=Math.floor(car.s/track.length);
  if(car.finish!==null||n<=Math.floor(before/track.length))return;
  const when=time-dt+(n*track.length-before)/(car.s-before)*dt;
  if(car.lastCross!==null)car.splits.push(when-car.lastCross);
  car.lastCross=when;car.started=true;
  if(car.splits.length===lapTarget)car.finish=when;
}
export function raceOrder(cars){
  return [...cars].sort((a,b)=>(a.finish??Infinity)-(b.finish??Infinity)||b.s-a.s);
}
