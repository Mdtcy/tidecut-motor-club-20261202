import {raceOrder} from './physics.js';

const pointsByPlace=[10,7,5,3,2,1];

export const cups=[
  {name:'Coastal Trophy',route:[0,1,4]},
  {name:'Night & Storm Cup',route:[2,3,5]}
];

export function cupStandings(rounds){
  const table=new Map();
  for(const finish of rounds)for(const [place,car] of finish.entries()){
    if(!table.has(car.id)) table.set(car.id,{id:car.id,name:car.name,points:0,rounds:[],places:[0,0,0,0,0,0],time:0});
    const row=table.get(car.id);
    row.points+=pointsByPlace[place];row.rounds.push(place+1);row.places[place]++;row.time+=car.time;
  }
  return [...table.values()].sort((a,b)=>{
    if(a.points!==b.points)return b.points-a.points;
    for(let place=0;place<6;place++)if(a.places[place]!==b.places[place])return b.places[place]-a.places[place];
    return a.time-b.time||a.id-b.id;
  });
}

export function scoreRound(cup,cars){
  // Only complete classifications count; keep the round index idempotent.
  if(!cup||cup.results.length!==cup.round||cars.some(car=>car.finish===null))return;
  cup.results.push(raceOrder(cars).map(({id,name,finish})=>({id,name,time:finish})));
}
