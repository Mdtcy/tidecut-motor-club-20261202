import {clamp} from './tracks.js';
import {chassis} from './cars.js';
import {surfaceGrip} from './physics.js';

export function racecraft(){
  return {gates:new Map(),perfect:0,graded:0,combo:0,tow:0,towReady:true};
}
function surge(car,duration,charge){
  car.charge=Math.min(1,car.charge+charge);
  car.boost=Math.max(car.boost,duration);
}
// Judge each named turn once per pass, at the exit of its fixed distance gate.
export function gradeCorner(state,track,car,input,before,dt){
  let note;
  for(const gate of track.apexes){
    const target=gate.s+Math.round((car.s-gate.s)/track.length)*track.length;
    if(car.s<target-100||before>target+15||target<0)continue;
    let attempt=state.gates.get(gate);
    if(attempt?.target!==target){
      attempt={target,brake:0,slide:0,clip:0,fault:false,done:false};
      state.gates.set(gate,attempt);
    }
    if(attempt.done)continue;
    const distance=car.s-target;
    if(distance<-10&&input.brake)attempt.brake+=dt;
    if(car.drifting)attempt.slide+=dt;
    if(Math.abs(distance)<42)attempt.clip=Math.max(attempt.clip,car.lane*Math.sign(gate.curve)/track.width);
    attempt.fault||=Boolean(car.scrape||car.impact);
    if(distance<15)continue;
    attempt.done=true;
    state.graded++;
    const spec=chassis[car.model],limit=Math.sqrt(420*surfaceGrip(spec,track)/gate.power);
    const pace=car.speed>=Math.min(spec.top*.77,limit*.76);
    if(!attempt.fault&&pace&&attempt.clip>=.105&&(attempt.brake>.045||attempt.slide>.085)){
      state.perfect++;state.combo=attempt.slide>.085?state.combo+1:0;
      surge(car,.66,.16);
      note={label:'PERFECT APEX',detail:'+ BOOST',kind:'apex'};
    }else if(!attempt.fault&&pace&&attempt.slide>.15&&attempt.clip>.02){
      state.combo++;
      surge(car,state.combo>1?.36:.22,.09);
      note={label:'CLEAN DRIFT ×'+state.combo,detail:'+ CHARGE',kind:'drift'};
    }else{
      state.combo=0;
      if(!attempt.fault&&pace&&attempt.clip>.02)note={label:'CLEAN LINE',detail:'APEX GRADE',kind:'line'};
    }
  }
  if(car.draft){
    state.tow+=dt;
    if(state.towReady&&state.tow>=.72){
      state.towReady=false;
      const power=chassis[car.model].towPower??1;
      surge(car,.43*power,.10);
      note??={label:'SLIPSTREAM SURGE',detail:'+ BOOST',kind:'tow'};
    }
  }else{
    state.tow=Math.max(0,state.tow-dt*1.65);
    if(!state.tow)state.towReady=true;
  }
  return note;
}
