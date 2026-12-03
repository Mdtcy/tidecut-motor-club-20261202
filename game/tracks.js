// Closed survey splines. The distance table keeps both timing loops and painted kerbs on a common metre scale.
const surveys = [
  {name:'Lantern Reach', climate:'Daylight', medals:[11.8,13.8,16.6], area:'LIMESTONE COAST', code:'LR', seamApex:432, strips:[[86,168,-.29],[1740,1836,.24]], corner:'Lantern hook', biome:'coast', grip:1, width:120,
    points:[[1190,1100],[1550,1030],[1680,908],[1640,757],[1430,735],[1130,828],[901,753],[880,603],[1080,465],[1000,315],[750,292],[560,425],[367,397],[205,528],[276,738],[513,889],[820,1155]]},
  {name:'Dusk Skerry', climate:'Golden hour', medals:[11.4,13.7,16.6], area:'RED MESA', code:'CS', strips:[[117,215,.24],[2530,2638,-.28]], corner:'Copper Switch', biome:'mesa', grip:1.12, width:105,
    points:[[1050,1130],[1470,1000],[1610,740],[1450,590],[1230,684],[1040,912],[834,854],[905,661],[1120,482],[996,333],[726,415],[504,332],[290,482],[468,681],[580,888],[540,1035],[747,1160]]},
  {name:'Brine Terminal', climate:'Wet daylight', medals:[11.6,13.4,16.4], area:'AFTER-RAIN DOCKS', code:'BT', strips:[[128,226,-.29],[2060,2160,.26]], corner:'Crane elbow', biome:'port', grip:.79, width:112,
    points:[[1090,1100],[1560,1100],[1680,992],[1670,691],[1570,610],[1270,605],[1165,505],[1160,330],[1000,265],[534,271],[365,400],[364,665],[518,777],[873,784],[945,881],[948,1010]]},
  {name:'Nocturne Quay', climate:'Night', medals:[11.25,13.4,16], area:'FLOODLIT HARBOR', code:'NQ', corner:'Beacon bend', biome:'night', grip:.94, width:116,
    strips:[[113,218,.28],[1820,1916,-.23]],
    points:[[1150,1065],[1502,1065],[1696,945],[1720,744],[1573,631],[1349,640],[1225,539],[1210,357],[1044,255],[606,255],[335,365],[271,614],[430,816],[638,828],[790,1040]]},
  {name:'Saltspan Overpass', climate:'Daylight', medals:[10.65,12.6,15.2], area:'SALT FLATS FIGURE EIGHT', code:'SS', corner:'Underpass', biome:'salt', grip:1.04, width:112,
    upperPoint:8, strips:[[42,135,-.28],[604,704,.25]],
    points:[[720,900],[970,720],[1237,529],[1497,459],[1681,552],[1739,727],[1610,926],[1337,971],[970,720],[675,522],[450,452],[264,547],[209,728],[341,923],[535,987]]},
  {name:'Squall Causeway', area:'STORMWATCH SEA WALL', code:'SC', climate:'Night rain', medals:[11.05,13.5,16.6], corner:'Breakwater hairpin', biome:'storm', grip:.76, width:122,
    strips:[[140,235,-.26],[1810,1915,.27]],
    points:[[1050,1030],[1380,1030],[1615,957],[1718,768],[1615,633],[1330,666],[1175,544],[1280,373],[1100,258],[760,285],[483,361],[292,520],[340,737],[557,819],[784,858],[869,1001]]}
];
const mix=(a,b,t)=>a+(b-a)*t;
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function surveyRoad(spec) {
  const pts=spec.points, n=pts.length, line=[], stations=[];
  let length=0,prev=null;
  for(let i=0;i<n;i++){
    const [a,b,c,d]=[-1,0,1,2].map(k=>pts[(i+k+n)%n]);
    for(let j=0;j<70;j++){
      const t=j/70, coord=k=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t);
      const x=coord(0),y=coord(1);
      if(prev) length+=Math.hypot(x-prev.x,y-prev.y);
      if(j===0)stations.push(length);
      prev={x,y,s:length};line.push(prev);
    }
  }
  length+=Math.hypot(prev.x-line[0].x,prev.y-line[0].y);
  const wrap=s=>((s%length)+length)%length;
  const raw=s=>{
    s=wrap(s);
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
  // Survey each radius once; runtime scoring uses fixed world gates, not frame peaks.
  const candidates=[];
  for(let s=32;s<length-32;s+=12){
    const curve=bend(s),power=Math.abs(curve);
    if(power>=.0022&&power>=Math.abs(bend(s-12))&&power>=Math.abs(bend(s+12)))candidates.push({s,curve,power});
  }
  const apexes=spec.seamApex?[{s:spec.seamApex,curve:bend(spec.seamApex),power:Math.abs(bend(spec.seamApex))}]:[];
  for(const gate of candidates.sort((a,b)=>b.power-a.power)){
    if(apexes.every(other=>Math.min(Math.abs(other.s-gate.s),length-Math.abs(other.s-gate.s))>210))
      apexes.push(gate);
  }
  apexes.sort((a,b)=>a.s-b.s);
  const track={...spec,line,length,at,bend,wrap,apexes,wet:spec.biome==='port'||spec.biome==='storm',
    night:spec.biome==='night'||spec.biome==='storm',km:(length/6000).toFixed(2),
    strips:spec.strips.map(([start,end,position])=>({start,end,lane:position*spec.width,half:14}))};
  if(spec.upperPoint!==undefined){
    const center=stations[spec.upperPoint],start=center-220,end=center+220;
    track.bridge={center,start,end,on:s=>wrap(s)>start&&wrap(s)<end,
      lift:s=>{const t=clamp((220-Math.abs(wrap(s)-center))/105,0,1);return 37*t*t*(3-2*t);}};
  }
  return track;
}
export const circuits=surveys.map(surveyRoad);

export function routeDiagram(ctx,track,x,y,w,h,markers=[]) {
  const pts=track.line,minX=Math.min(...pts.map(p=>p.x)),maxX=Math.max(...pts.map(p=>p.x));
  const minY=Math.min(...pts.map(p=>p.y)),maxY=Math.max(...pts.map(p=>p.y));
  const scale=Math.min(w/(maxX-minX),h/(maxY-minY)),ox=x+(w-(maxX-minX)*scale)/2-minX*scale,oy=y+(h-(maxY-minY)*scale)/2-minY*scale;
  ctx.save();ctx.beginPath();
  for(let i=0;i<pts.length;i+=6){const p=pts[i];if(!i)ctx.moveTo(ox+p.x*scale,oy+p.y*scale);else ctx.lineTo(ox+p.x*scale,oy+p.y*scale);}
  ctx.closePath();ctx.lineWidth=3;ctx.lineJoin='round';ctx.stroke();
  if(track.bridge){
    ctx.beginPath();for(let d=track.bridge.center-113;d<=track.bridge.center+113;d+=8){
      const p=track.at(d);if(d===track.bridge.center-113)ctx.moveTo(ox+p.x*scale,oy+p.y*scale);else ctx.lineTo(ox+p.x*scale,oy+p.y*scale);
    }
    ctx.strokeStyle='#303c40';ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle='#f8e9b7';ctx.lineWidth=2.5;ctx.stroke();
  }
  const start=pts[0];ctx.fillStyle='#f34a27';ctx.fillRect(ox+start.x*scale-3,oy+start.y*scale-3,6,6);
  for(const c of markers){const p=track.at(c.s);ctx.beginPath();ctx.arc(ox+p.x*scale,oy+p.y*scale,c.id===0?5:2.4,0,Math.PI*2);ctx.fillStyle=c.id===0?'#fff8de':'#ffa341';ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#142e31';ctx.stroke();}
  ctx.restore();
}
