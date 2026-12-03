const prefix='tidecut.v5.';
export const medals=['Gold','Silver','Bronze'];
export const medalFor=(track,seconds)=>medals[track.medals.findIndex(target=>seconds<=target)]??null;

function load(key,fallback){
  try{return JSON.parse(localStorage.getItem(prefix+key))??fallback;}
  catch{return fallback;}
}
function save(key,value){
  try{localStorage.setItem(prefix+key,JSON.stringify(value));}
  catch{/* The current session still works in storage-restricted embeds. */}
}
export function recordsBook(){
  const laps=new Map();
  return {
    ghost:load('ghost',true)!==false,
    toggle(){this.ghost=!this.ghost;save('ghost',this.ghost);},
    get(track){
      if(!laps.has(track.code)){
        const lap=load('lap.'+track.code,null);
        const valid=lap&&Number.isFinite(lap.time)&&lap.time>0&&Number.isInteger(lap.model)&&lap.model>=0&&lap.model<6&&
          Array.isArray(lap.frames)&&lap.frames.length>1&&lap.frames.every(frame=>Array.isArray(frame)&&frame.length===4&&frame.every(Number.isFinite));
        laps.set(track.code,valid?lap:null);
      }
      return laps.get(track.code);
    },
    put(track,lap){
      if((this.get(track)?.time??Infinity)<=lap.time)return false;
      laps.set(track.code,lap);save('lap.'+track.code,lap);return true;
    }
  };
}
const frame=(elapsed,s,lane,yaw)=>[Math.round(elapsed*1000),Math.round(s*10)/10,Math.round(lane*10)/10,Math.round(yaw*1000)/1000];
export function lapRecorder(){
  return {cross:null,frames:[]};
}
export function recordLap(rec,track,car,time,before,book){
  if(car.lastCross===null)return false;
  const crossed=rec.cross!==car.lastCross,local=track.wrap(car.s);
  let improved=false;
  if(crossed){
    // Interpolate lateral pose to the same fractional frame used by official timing.
    const fraction=(car.s-local-before.s)/(car.s-before.s);
    const lane=before.lane+(car.lane-before.lane)*fraction,yaw=before.yaw+(car.yaw-before.yaw)*fraction;
    if(rec.frames.length>1){
      const time=car.lastCross-rec.cross,last=frame(time,track.length,lane,yaw);
      if(rec.frames.at(-1)[0]>=last[0])rec.frames.pop();
      rec.frames.push(last);
      improved=book.put(track,{time,model:car.model,frames:rec.frames});
    }
    rec.cross=car.lastCross;
    rec.frames=[frame(0,0,lane,yaw)];
  }else if(time-rec.cross>=rec.frames.at(-1)[0]/1000+.10){
    rec.frames.push(frame(time-rec.cross,local,car.lane,car.yaw));
  }
  return improved;
}
export function ghostPose(lap,time){
  if(!lap||time<0||time*1000>lap.frames.at(-1)[0])return null;
  const frames=lap.frames,ms=time*1000;
  let low=0,high=frames.length-1;
  while(high-low>1){const mid=(low+high)>>1;if(frames[mid][0]<=ms)low=mid;else high=mid;}
  const a=frames[low],b=frames[high],t=(ms-a[0])/(b[0]-a[0]);
  return {model:lap.model,s:a[1]+(b[1]-a[1])*t,lane:a[2]+(b[2]-a[2])*t,yaw:a[3]+(b[3]-a[3])*t};
}
