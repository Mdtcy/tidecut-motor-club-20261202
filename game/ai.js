import {clamp} from './tracks.js';
import {chassis} from './cars.js';

export function opponentLine(car,cars,track,time){
  const me=cars[0],near=track.bend(car.s+36),look=track.bend(car.s+100);
  const laneChoice=Math.sin(time*.3+car.id*2.47)*track.width*.23;
  let lane=laneChoice+clamp(near*3200,-18,18);
  const traffic=cars.filter(other=>other!==car&&other.s>car.s-7&&other.s<car.s+82).sort((a,b)=>a.s-b.s)[0];
  if(traffic&&Math.abs(traffic.lane-lane)<24)lane=traffic.lane+(traffic.lane>0?-30:30);
  lane=clamp(lane,-track.width*.35,track.width*.35);
  const skill=.82+.024*(car.id%4),gap=car.s-me.s;
  const catchup=clamp(1-gap/1850,.81,1.12);
  const cornerLimit=Math.sqrt((425+car.id*15)*track.grip/Math.max(.0008,Math.abs(look)));
  const target=Math.min(chassis[car.model].top*skill*catchup,cornerLimit*(.99+car.id*.012));
  return {gas:car.speed<target+4,brake:car.speed>target+14,steer:clamp((lane-car.lane)*.047,-1,1),slide:Math.abs(near)>.0065&&car.speed>198&&car.id%2===0,boost:gap<0};
}
