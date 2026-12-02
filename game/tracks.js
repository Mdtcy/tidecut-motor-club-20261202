// Closed survey splines. The distance table keeps both timing loops and painted kerbs on a common metre scale.
const surveys = [
  {name:'Lantern Reach', area:'LIMESTONE COAST', code:'LR', corner:'Lantern hook', biome:'coast', grip:1, width:120,
    points:[[1190,1100],[1550,1030],[1680,908],[1640,757],[1430,735],[1130,828],[901,753],[880,603],[1080,465],[1000,315],[750,292],[560,425],[367,397],[205,528],[276,738],[513,889],[820,1155]]},
  {name:'Copper Switch', area:'RED MESA', code:'CS', corner:'Switchback', biome:'mesa', grip:1.12, width:105,
    points:[[1050,1130],[1470,1000],[1610,740],[1450,590],[1230,684],[1040,912],[834,854],[905,661],[1120,482],[996,333],[726,415],[504,332],[290,482],[468,681],[580,888],[540,1035],[747,1160]]},
  {name:'Brine Terminal', area:'AFTER-RAIN DOCKS', code:'BT', corner:'Crane elbow', biome:'port', grip:.79, width:112,
    points:[[1090,1100],[1560,1100],[1680,992],[1670,691],[1570,610],[1270,605],[1165,505],[1160,330],[1000,265],[534,271],[365,400],[364,665],[518,777],[873,784],[945,881],[948,1010]]}
];
const mix=(a,b,t)=>a+(b-a)*t;
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function surveyRoad(spec) {
  const pts=spec.points, n=pts.length, line=[];
  let length=0,prev=null;
  for(let i=0;i<n;i++){
    const [a,b,c,d]=[-1,0,1,2].map(k=>pts[(i+k+n)%n]);
    for(let j=0;j<70;j++){
      const t=j/70, coord=k=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t);
      const x=coord(0),y=coord(1);
      if(prev) length+=Math.hypot(x-prev.x,y-prev.y);
      prev={x,y,s:length};line.push(prev);
    }
  }
  length+=Math.hypot(prev.x-line[0].x,prev.y-line[0].y);
  const raw=s=>{
    s=((s%length)+length)%length;
    let l=0,h=line.length;
    while(l+1<h){const m=(l+h)>>1;if(line[m].s<=s)l=m;else h=m;}
    const a=line[l],b=line[h%line.length],t=(s-a.s)/((h===line.length?length:b.s)-a.s);
    return {x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)};
  };
  const at=(s,offset=0)=>{
    const a=raw(s),b=raw(s+2),c=raw(s-2);
    const angle=Math.atan2(b.y-c.y,b.x-c.x);
    return {x:a.x-Math.sin(angle)*offset,y:a.y+Math.cos(angle)*offset,angle};
  };
  const bend=s=>{
    const diff=at(s+24).angle-at(s-24).angle;
    return Math.atan2(Math.sin(diff),Math.cos(diff))/48;
  };
  return {...spec,line,length,at,bend,km:(length/6000).toFixed(2)};
}
export const circuits=surveys.map(surveyRoad);

export function routeDiagram(ctx,track,x,y,w,h,markers=[]) {
  const pts=track.line,minX=Math.min(...pts.map(p=>p.x)),maxX=Math.max(...pts.map(p=>p.x));
  const minY=Math.min(...pts.map(p=>p.y)),maxY=Math.max(...pts.map(p=>p.y));
  const scale=Math.min(w/(maxX-minX),h/(maxY-minY)),ox=x+(w-(maxX-minX)*scale)/2-minX*scale,oy=y+(h-(maxY-minY)*scale)/2-minY*scale;
  ctx.save();ctx.beginPath();
  for(let i=0;i<pts.length;i+=6){const p=pts[i];if(!i)ctx.moveTo(ox+p.x*scale,oy+p.y*scale);else ctx.lineTo(ox+p.x*scale,oy+p.y*scale);}
  ctx.closePath();ctx.lineWidth=3;ctx.lineJoin='round';ctx.stroke();
  const start=pts[0];ctx.fillStyle='#f34a27';ctx.fillRect(ox+start.x*scale-3,oy+start.y*scale-3,6,6);
  for(const c of markers){const p=track.at(c.s);ctx.beginPath();ctx.arc(ox+p.x*scale,oy+p.y*scale,c.id===0?5:2.4,0,Math.PI*2);ctx.fillStyle=c.id===0?'#fff8de':'#ffa341';ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#142e31';ctx.stroke();}
  ctx.restore();
}
