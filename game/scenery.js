import {polygon} from './cars.js';
import {surfBreak,raceVillage,marram,cargoDerrick,dockGantry,sandstoneButte} from './landmarks.js';
import {breakwater,squallLamps} from './storm.js';
import {bridgeGround,nightQuays,saltGround} from './circuit-art.js';
const TAU=Math.PI*2;
export function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function line(c,x,y,u,v,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();}
function box(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
function ellipse(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=fill;c.fill();}
function pathThrough(c,pts,close=false){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));if(close)c.closePath();}
const palettes={
 coast:{water:'#218c98',shoal:'#70c8bb',foam:'#d2e6cc',rock:'#b38967',wall:'#946749',rim:'#e6c58a',land:'#e8cca1',dirt:'#d3bc8c',veg:'#617e54',road:'#505656'},
 mesa:{water:'#b47b59',shoal:'#d49166',foam:'#f0ba85',rock:'#bb714e',wall:'#8c503e',rim:'#f0b77c',land:'#e5aa77',dirt:'#d99b6d',veg:'#797448',road:'#544f50'},
 port:{water:'#1f4856',shoal:'#4c777c',foam:'#789b98',rock:'#70837f',wall:'#405b62',rim:'#a4ad9e',land:'#829187',dirt:'#72847d',veg:'#546b61',road:'#2d404a'},
 night:{water:'#162544',shoal:'#253c59',foam:'#576775',rock:'#51586a',wall:'#343e52',rim:'#766b60',land:'#3e4c5c',dirt:'#4d5563',veg:'#36505a',road:'#242e3d'},
 storm:{water:'#17364a',shoal:'#387185',foam:'#bad4d9',rock:'#4c6674',wall:'#344b60',rim:'#a7b8b5',land:'#556d73',dirt:'#6a7778',veg:'#49606d',road:'#334554'},
 salt:{water:'#7caaa5',shoal:'#9fbdaf',foam:'#d0dcc1',rock:'#afa688',wall:'#918e76',rim:'#e3dbc1',land:'#c9c6a7',dirt:'#b8b39a',veg:'#718774',road:'#4b5351'}
};
function shorePath(track){
 const pts=[];
 for(let i=0;i<288;i++){const t=i/288,s=t*track.length,w=130+28*Math.sin(t*TAU*6)+18*Math.cos(t*TAU*13)+9*Math.sin(t*TAU*27)+5*Math.cos(t*TAU*47);
   pts.push(track.at(s,w));}
 // Remove small folds where the offset shore crosses itself on the inside of a tight inlet.
 for(let i=0;i<pts.length-2;i++)for(let j=i+2;j<pts.length-1;j++){
   const a=pts[i],b=pts[i+1],u=pts[j],v=pts[j+1];
   const dx=b.x-a.x,dy=b.y-a.y,ex=v.x-u.x,ey=v.y-u.y,den=dx*ey-dy*ex;
   if(Math.abs(den)<.0001)continue;
   const t=((u.x-a.x)*ey-(u.y-a.y)*ex)/den,q=((u.x-a.x)*dy-(u.y-a.y)*dx)/den;
   if(t>0&&t<1&&q>0&&q<1&&j-i<pts.length/2){pts.splice(i+1,j-i,{x:a.x+t*dx,y:a.y+t*dy});break;}
 }
 return pts;
}
function terrain(c,track,p,r,pts){
 // Broad tidal shelves and rock veneers, each following the same surveyed shoreline.
 for(let j=0;j<10;j++){
   const w=[216,190,132,91,67,52,37,26,15,5][j],cols=[p.shoal,p.water,p.shoal,p.foam,p.shoal,p.foam,p.rock,p.wall,p.rock,p.rim];
   pathThrough(c,pts,true);c.lineJoin='round';c.lineWidth=w;c.strokeStyle=cols[j];c.globalAlpha=[.25,.83,.66,.5,.94,.95,1,1,1,1][j];c.stroke();
 }c.globalAlpha=1;pathThrough(c,pts,true);c.fillStyle=p.land;c.fill();
 c.save();c.clip();
 for(let k=0;k<1750;k++){
   const x=r()*2100,y=r()*1600,w=2+r()**3*47,h=w*(.12+r()*.31);
   polygon(c,[[x-w,y],[x-w*.28,y-h],[x+w*.89,y-h*.4],[x+w,y],[x,y+h*.42]],k%3?p.dirt:p.rim);
 }
 for(let k=0;k<3200;k++){
  const x=r()*1900,y=r()*1400;
  if(track.biome==='coast'&&k%7===0)marram(c,x,y,.66+r()*.67);
  else line(c,x,y,x+1+r()*3,y-.7,'#a0876639',.75);
 }
 c.restore();
 for(let k=0;k<pts.length;k++){
  const a=pts[k],b=pts[(k+1)%pts.length];
  if(b.x-a.x<-1)continue;
  const drop=6+7*r();polygon(c,[[a.x,a.y],[b.x,b.y],[b.x+4,b.y+drop],[a.x+2,a.y+drop*.7]],k%3?p.rock:p.wall);
 }
}
function isInland(x,y,shore){
 let inside=false;
 for(let i=0,j=shore.length-1;i<shore.length;j=i++){
  const a=shore[i],b=shore[j];
  if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)inside=!inside;
 }
 return inside;
}
function boat(c,x,y,a,s,r){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
 for(const k of [-1,1]){line(c,-15,k*4,-51,k*12,'#bbdfcb',2);line(c,-20,k*5,-70,k*15,'#8cc8b9',1);}
 polygon(c,[[-17,-5],[-3,-7],[17,-4],[24,0],[14,5],[-10,7],[-17,5]],'#214b52');
 polygon(c,[[-16,-6],[0,-7],[16,-4],[22,-1],[14,3],[-11,5],[-16,3]],'#fff0cf');
 polygon(c,[[-13,-3],[13,-2],[2,3],[-12,3]],'#b7754c');
 polygon(c,[[7,-1],[-5,-17],[-13,-2]],r>.5?'#e77a42':'#f4e8b9');
 polygon(c,[[8,-1],[2,-15],[16,-3]],'#fff3cb');c.restore();
}
function palm(c,x,y,s,r){
 c.save();c.translate(x,y);c.scale(s,s);
 const lean=3+r()*6;line(c,0,0,22,13,'#ac9a74',4);ellipse(c,27,13,13,3,'#aa9b76');
 polygon(c,[[-2,1],[1,1],[lean+2,-22],[lean+1,-35],[lean-2,-33],[lean-2,-19]],'#89785b');
 line(c,-.5,-1,lean-1,-26,'#c3a77a',1);
 c.translate(lean,-29);
 const a=r()*TAU;
 for(let j=0;j<9;j++){
   const t=a+j*TAU/9,len=17+12*r();c.save();c.rotate(t);c.scale(1,.77);
   polygon(c,[[0,0],[len*.28,-3.1],[len*.62,-4.6],[len*.92,-1.7],[len+3,2],[len*.85,.4],[len*.8,2],[len*.71,.6],[len*.64,2.7],[len*.57,1.5],[len*.44,3],[len*.28,2]],['#4a7259','#718957','#628355','#879857'][j%4]);
   line(c,0,0,len*.83,-1,'#a4a467',.75);c.restore();
 }c.restore();
}
function boulder(c,x,y,s,p,r){
 const h=s*(.5+r()*.34);
 polygon(c,[[x-s,y],[x-s*.5,y-h],[x+s*.09,y-h*1.3],[x+s*.83,y-h*.71],[x+s,y],[x+s*.35,y+h*.32],[x-s*.7,y+h*.19]],p.rock);
 polygon(c,[[x-s,y],[x-s*.5,y-h],[x+s*.09,y-h*1.3],[x+s*.3,y-h*.6],[x-s*.26,y-h*.12]],p.rim);
 polygon(c,[[x+s*.3,y-h*.6],[x+s*.83,y-h*.71],[x+s,y],[x+s*.35,y+h*.32]],p.wall);
}
function lighthouse(c,x,y){
 c.save();c.translate(x,y);
 polygon(c,[[-10,6],[10,7],[73,30],[88,27],[23,0]],'rgba(95,77,51,.26)');
 ellipse(c,0,2,18,8,'#967e5e');ellipse(c,-1,0,17,6,'#f5dfab');
 const bands=['#f6e8bc','#cc5237','#faeac0','#d25438','#faebc4'];
 for(let j=0;j<5;j++){let y0=-j*12,y1=y0-12,w=13-j*.95,wt=w-.95;
  polygon(c,[[-w,y0],[-wt,y1],[wt,y1],[w,y0],[w*.5,y0+2],[-w*.6,y0+2]],bands[j]);
  polygon(c,[[w*.27,y0+2],[wt*.28,y1+2],[wt,y1],[w,y0]],'rgba(67,56,40,.22)');
 }box(c,-8,-65,16,7,'#25424a');box(c,-11,-66,22,2,'#f4d6a3');box(c,-9,-79,18,13,'#344b4c');
 box(c,-6,-77,4,9,'#ffe5a0');box(c,0,-77,4,9,'#f3bf75');line(c,-13,-64,13,-64,'#34474a',2);
 polygon(c,[[-13,-79],[0,-89],[13,-79],[5,-77],[-6,-77]],'#af4934');line(c,0,-89,0,-95,'#253f43',1);
 box(c,-4,-10,5,11,'#685744');box(c,-2,-41,3,6,'#444b49');c.restore();
}
function hut(c,x,y,kind){
 const a=kind==='port'?'#4f7983':'#bf6548';
 polygon(c,[[x-23,y-8],[x+14,y-15],[x+31,y-7],[x+31,y+6],[x-6,y+14],[x-23,y+6]],'#edddb1');
 polygon(c,[[x-6,y],[x+31,y-8],[x+31,y+6],[x-6,y+14]],'#bba784');
 for(let i=0;i<3;i++)box(c,x+1+i*9,y+2-i*2,4,5,'#4c6664');
 polygon(c,[[x-26,y-9],[x+12,y-17],[x+21,y-23],[x-16,y-15]],'#edb078');
 polygon(c,[[x-16,y-15],[x+21,y-23],[x+35,y-8],[x-5,y+1]],a);
 for(let j=0;j<7;j++)line(c,x-12+j*5,y-15-j,x-2+j*5,y-2-j,'#d38964',.9);
}
function container(c,x,y,w,col){
 polygon(c,[[x,y+9],[x+w,y+9],[x+w+19,y+23],[x+16,y+22]],'#263d436b');
 box(c,x,y,w,16,'#394c4d');box(c,x,y-5,w,15,col);
 polygon(c,[[x,y-5],[x+5,y-9],[x+w+4,y-9],[x+w,y-5]],'#ded5b364');
 polygon(c,[[x+w,y-5],[x+w+4,y-9],[x+w+4,y+7],[x+w,y+13]],'#35474b9d');
 for(let k=3;k<w;k+=4)line(c,x+k,y-4,x+k,y+9,k%3?'#ffffff3a':'#28444436',.8);
}
function decorate(c,tr,p,r,shore){
 const kind=tr.biome;
 for(let i=0;i<82;i++){
  const s=(i+r()*.7)*tr.length/82,side=i%4?-1:1,off=tr.width*.5+36+r()*41,pt=tr.at(s,side*off);
  if((s<580||s>tr.length-220)&&side===-1)continue;
  if(kind==='coast'&&i%3!==0)palm(c,pt.x,pt.y,.64+r()*.55,r);
  else if(kind==='port')container(c,pt.x,pt.y,28+r()*19,['#be775b','#587e80','#ccaf71'][i%3]);
  else boulder(c,pt.x,pt.y,6+r()*17,p,r);
 }
 for(let i=0;i<26;i++){
  const s=r()*tr.length,pt=tr.at(s,225+r()*290);
  if(isInland(pt.x,pt.y,shore))continue;
  if(kind==='coast'&&i%3===0)boat(c,pt.x,pt.y,r()*TAU,.7+r()*.7,r());
  else if(kind!=='mesa'){ellipse(c,pt.x,pt.y,4,2,'#bce1ce');box(c,pt.x-1.3,pt.y-6,3,6,'#d85736');}
 }
 // Inside the opening hook: a staffed navigation light, a mesa lookout or the quay's container yard.
 const site=tr.at(305,-tr.width*.5-67);
 if(kind==='coast'){
   // Sheltered grass ledge and a footpath up to the light.
   polygon(c,[[-101,5],[-92,-22],[-65,-28],[-20,-24],[8,-31],[49,-20],[60,0],[48,18],[13,22],[-40,24],[-70,15]].map(([x,y])=>[x+site.x,y+site.y]),'#b7b486');
   for(let k=0;k<145;k++){const x=(r()-.5)*142,y=(r()-.5)*36;marram(c,site.x+x-17,site.y+y,.42+r()*.55);}
   line(c,site.x-58,site.y+27,site.x+12,site.y+4,'#dfc59a',5);
   hut(c,site.x-45,site.y+7,kind);c.save();c.translate(site.x+12,site.y+7);c.scale(1.28,1.28);lighthouse(c,0,0);c.restore();
   palm(c,site.x-78,site.y+6,1,r);
 }
 if(kind==='mesa'){
   sandstoneButte(c,site.x+20,site.y-8,1.18);for(let i=0;i<8;i++)boulder(c,site.x+i*11-30,site.y+r()*17,15+r()*21,p,r);hut(c,site.x-67,site.y+18,kind);
   for(const [distance,scale] of [[-170,.86],[750,1.25],[1450,.79],[2240,.94],[2950,.85],[3430,1.03]]){
     const perch=tr.at(distance,-tr.width*.5-106);
     if(tr.line.every(point=>(point.x-perch.x)**2+(point.y-perch.y)**2>140**2))sandstoneButte(c,perch.x,perch.y,scale);
   }
 }
 if(kind==='port'){
   const colours=['#aa684f','#527b82','#b49b66'];
   for(let j=0;j<3;j++)for(let i=0;i<3;i++)container(c,site.x+i*51-62,site.y+j*22-18,48,colours[(i+j)%3]);
   cargoDerrick(c,site.x+10,site.y+48);
   const quay=tr.at(-188,-tr.width*.5-72);
   box(c,quay.x-12,quay.y-48,184,88,'#65807b8e');
   line(c,quay.x-10,quay.y+40,quay.x+163,quay.y+40,'#c5be954e',1.5);
   for(let j=0;j<3;j++)container(c,quay.x+66+j*33,quay.y+20+(j%2)*7,28,colours[j]);
   dockGantry(c,quay.x+35,quay.y-1);
 }
 return site;
}
function roadRibbon(c,tr,offset,width,color,begin=0,end=tr.length){
 if(tr.bridge&&begin<tr.bridge.end&&end>tr.bridge.start){
   if(begin<tr.bridge.start)roadRibbon(c,tr,offset,width,color,begin,tr.bridge.start);
   if(end>tr.bridge.end)roadRibbon(c,tr,offset,width,color,tr.bridge.end,end);
   return;
 }
 const pts=[];for(let s=begin;s<end;s+=5)pts.push(tr.at(s,offset));pts.push(tr.at(end,offset));
 pathThrough(c,pts,end-begin>=tr.length);c.lineWidth=width;c.strokeStyle=color;c.lineJoin='round';c.stroke();
}
function brakeMarks(ctx,track){
 let last=-360;
 for(let distance=38;distance<track.length-250;distance+=14){
   if(track.bridge&&[distance,distance+34].some(track.bridge.on))continue;
   const bend=track.bend(distance+126);
   if(distance-last<270||Math.abs(bend)<.0043||Math.abs(track.bend(distance))>.00185)continue;
   last=distance;
   for(let row=0;row<3;row++){
     const mark=track.at(distance+row*16,-Math.sign(bend)*7);
     ctx.save();ctx.translate(mark.x,mark.y);ctx.rotate(mark.angle);
     polygon(ctx,[[-7,-15],[-2,-15],[9,0],[-2,15],[-7,15],[3,0]],row===2?'#eed1a192':'#dfc39873');ctx.restore();
   }
 }
}
function wetAsphalt(ctx,track,random){
 for(let i=0;i<138;i++){
   const distance=random()*track.length,point=track.at(distance,(random()-.5)*track.width*.79);
   const length=12+random()**2*62,width=1.7+random()*4.2;
   ctx.save();ctx.translate(point.x,point.y);ctx.rotate(point.angle);
   polygon(ctx,[[-length*.6,0],[-length*.26,-width],[length*.24,-width*.72],[length*.55,0],[length*.16,width*.8],[-length*.38,width*.61]],i%4?'#8da7a449':'#b8c3af48');
   if(i%3===0)line(ctx,-length*.22,-width*.46,length*.22,-width*.42,'#d5dfc163',.72);
   ctx.restore();
 }
 for(let i=-2;i<8;i++){
   const distance=14+i*97,point=track.at(distance,-track.width*.31);
   ctx.save();ctx.translate(point.x,point.y);ctx.rotate(point.angle);
   const reflection=ctx.createLinearGradient(0,-22,0,38);
   reflection.addColorStop(0,'#ffd39300');reflection.addColorStop(.25,'#ebbb7e40');reflection.addColorStop(1,'#f5ce9400');
   polygon(ctx,[[-10,-19],[7,-21],[31,36],[17,33],[11,22],[1,13]],reflection);
   for(let j=0;j<5;j++){
     const y=j*8-13;line(ctx,y*.35-2,y,y*.35+15-j*1.4,y-.6,'#efcd8c54',1+j%2*.6);
   }ctx.restore();
 }
}
function asphalt(c,tr,p,r){
 const w=tr.width;
 roadRibbon(c,tr,0,w+29,p.dirt);roadRibbon(c,tr,0,w+14,{port:'#9aab9f',night:'#656570',storm:'#a7b5b4'}[tr.biome]??'#bfb49c');roadRibbon(c,tr,0,w+2,'#313d40');roadRibbon(c,tr,0,w,p.road);
 for(let i=0;i<50;i++)roadRibbon(c,tr,(r()-.5)*w*.84,.6+r()*1.5,i%3?'#1a272811':'#fcf2d411');
 for(let s=0;s<tr.length;s+=1.15){if(tr.bridge?.on(s))continue;const a=tr.at(s,(r()-.5)*w*.96);line(c,a.x,a.y,a.x+r()*1.6+.4,a.y,'#f4e5c922',.8);}
 for(const side of [-1,1]){
   roadRibbon(c,tr,side*(w*.5-2.5),1.7,'#e7e4cc');
   for(let s=0,j=0;s<tr.length;s+=13.5,j++){
    const curve=tr.bend(s);
    if(tr.bridge&&[s,s+13.6].some(tr.bridge.on))continue;
    if(Math.sign(curve)!==side||Math.abs(curve)<.0015)continue;
    const off=w*.5-1;
    const corners=[tr.at(s,side*(off-4)),tr.at(s+13.6,side*(off-4)),tr.at(s+13.6,side*(off+6)),tr.at(s,side*(off+6))];
    pathThrough(c,corners,true);c.fillStyle=j%2?'#f2e8ce':'#c44733';c.fill();
    const a=corners[0],b=corners[3];line(c,a.x,a.y,b.x,b.y,'#846c4e',.65);
    const end=corners[2];line(c,b.x,b.y,end.x,end.y,j%2?'#a99d80':'#823a31',1.25);
   }
 }
 for(let s=25;s<tr.length;s+=32){
   if(tr.bridge&&[s,s+31].some(tr.bridge.on))continue;
   const curve=tr.bend(s);
   if(Math.abs(curve)<.0023)continue;
   const side=-Math.sign(curve),offset=side*(w/2+14),a=tr.at(s,offset),b=tr.at(s+31,offset);
   line(c,a.x+4,a.y+5,b.x+4,b.y+5,'#675c4a66',3);line(c,a.x,a.y,b.x,b.y,'#5d6861',4);line(c,a.x,a.y-1,b.x,b.y-1,'#e7dcc2',2);ellipse(c,a.x,a.y,2,2,'#45514f');
 }
 if(tr.wet){
  wetAsphalt(c,tr,r);
 }
 // Flecks of old rubber from hard braking on the approach to bends.
 for(let i=0;i<90;i++){const s=r()*tr.length;if(Math.abs(tr.bend(s+48))<.002)continue;
 const offset=(r()-.5)*w*.67,len=23+r()*80;for(const dx of [-7,7])roadRibbon(c,tr,offset+dx,1.7,'#202a2b65',s,s+len);}
 brakeMarks(c,tr);
}
function gridPaint(c,tr){
 const w=tr.width;
 for(let i=0;i<6;i++){
  const s=-53-Math.floor(i/2)*68-(i%2)*17,a=tr.at(s,(i%2?.23:-.23)*w);
  c.save();c.translate(a.x,a.y);c.rotate(a.angle);c.strokeStyle='#e0d6b8';c.lineWidth=2;c.beginPath();c.moveTo(13,-18);c.lineTo(27,-18);c.lineTo(27,18);c.lineTo(13,18);c.stroke();c.fillStyle='#e7dec3';c.font='700 8px Helvetica';c.fillText('0'+(1+i),14,-20);c.restore();
 }
 const a=tr.at(0);
 c.save();c.translate(a.x,a.y);c.rotate(a.angle);const cell=w/16;
 for(let j=0;j<3;j++)for(let i=0;i<16;i++)box(c,(j-1.5)*cell,-w/2+i*cell,cell+.2,cell+.2,(i+j)%2?'#233030':'#f7efd5');
 c.restore();
 // A painted direction marker is also a readable landmark at the line.
 const b=tr.biome==='storm'?tr.at(-115,w*.5+26):tr.at(-120,-w*.5-29);
 c.save();c.translate(b.x,b.y);c.rotate(tr.at(tr.biome==='storm'?-115:-120).angle);c.fillStyle=tr.biome==='storm'?'#c4d3cc':tr.biome==='night'?'#b8a37e':'#625c49';c.font='900 italic 17px Helvetica, sans-serif';c.textAlign='center';c.fillText('T I D E C U T   / /   M C',0,3);c.restore();
}
function boostPaint(c,tr){
 for(const {start,end,lane,half} of tr.strips){
  roadRibbon(c,tr,lane,half*2+3,'#203e3b',start,end);
  roadRibbon(c,tr,lane,half*2,'#35646a',start,end);
  for(const side of [-1,1])roadRibbon(c,tr,lane+side*(half-1),1.2,'#a2cebd',start,end);
  for(let s=start+9;s<end-9;s+=14){
    const p=tr.at(s,lane);c.save();c.translate(p.x,p.y);c.rotate(p.angle);
    polygon(c,[[-7,-half+3],[-2,-half+3],[7,0],[-2,half-3],[-7,half-3],[2,0]],'#dcf0c8');
    c.restore();
  }
 }
}
export function buildLandscape(tr){
 const sc=document.createElement('canvas');sc.width=3130;sc.height=2280;const c=sc.getContext('2d'),p=palettes[tr.biome],r=rng(81+(tr.biome==='mesa'?13:tr.name.length)*547);
 const storm=tr.biome==='storm',shore=tr.bridge||storm?null:shorePath(tr);
 const water=c.createLinearGradient(0,0,sc.width,sc.height);
 water.addColorStop(0,tr.biome==='coast'?'#286f80':p.water);water.addColorStop(.54,p.water);water.addColorStop(1,tr.biome==='coast'?'#146d7b':p.shoal);
 c.fillStyle=water;c.fillRect(0,0,sc.width,sc.height);c.translate(570,490);
 for(let i=0;i<9600;i++){
  const x=r()*3130-570,y=r()*2280-490,w=3+r()**3*25;
  line(c,x,y,x+w,y-1-r()*1.3,i%3?(tr.biome==='night'?'#8ba5c21a':'#ffffff18'):'#123e5118',.6+r());
 }
 if(storm)breakwater(c,tr,r);else if(tr.bridge)saltGround(c,tr,r);else terrain(c,tr,p,r,shore);
 if(tr.biome==='coast')surfBreak(c,shore,r);
 asphalt(c,tr,p,r);
 let site=null;
 const beacon=storm?squallLamps(c,tr,r):null;
 if(tr.biome==='night')nightQuays(c,tr,r);
 gridPaint(c,tr);
 if(!tr.night&&!tr.bridge){site=decorate(c,tr,p,r,shore);raceVillage(c,tr,r);}
 boostPaint(c,tr);
 if(tr.bridge)bridgeGround(c,tr);
 if(tr.biome==='mesa'){
   const glow=c.createLinearGradient(80,260,2100,1510);
   glow.addColorStop(0,'#ffc56332');glow.addColorStop(.45,'#ffb35d10');glow.addColorStop(1,'#73456c39');
   c.fillStyle=glow;c.fillRect(-570,-490,sc.width,sc.height);
 }
 // Printed grain ties the sea, sand and asphalt together without an external texture.
 const grain=document.createElement('canvas');grain.width=grain.height=128;
 const gc=grain.getContext('2d'),data=gc.createImageData(128,128);
 for(let j=0;j<data.data.length;j+=4){const tint=r()>.5?255:0;data.data[j]=data.data[j+1]=data.data[j+2]=tint;data.data[j+3]=r()*13;}
 gc.putImageData(data,0,0);c.setTransform(1,0,0,1,0,0);c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,sc.width,sc.height);
 const coast=tr.biome==='coast'?{shore,beacon:{x:site.x+12,y:site.y+7-72*1.28}}:null;
 return {image:sc,coast,beacon};
}
export function coastalLight(ctx,coast,time,view){
 const {shore,beacon}=coast;
 ctx.lineCap='round';
 for(let i=0;i<shore.length;i+=2){
   const start=shore[i],end=shore[(i+1)%shore.length];
   if(Math.abs(start.x-view.x)>670||Math.abs(start.y-view.y)>330)continue;
   const dx=end.x-start.x,dy=end.y-start.y,length=Math.hypot(dx,dy);
   if(length<4)continue;
   const tangentX=dx/length,tangentY=dy/length,midX=(start.x+end.x)*.5,midY=(start.y+end.y)*.5;
   for(let wave=0;wave<2;wave++){
     const phase=(time*.36+i*.037+wave*.45)%1,distance=33-phase*24;
     const crestX=midX-tangentY*distance,crestY=midY+tangentX*distance,spread=Math.min(length*.56+2,21);
     ctx.globalAlpha=Math.sin(Math.PI*phase)*(wave?.37:.64);
     ctx.strokeStyle=wave?'#deead1':'#fff5d9';ctx.lineWidth=wave?.8:1.7;
     ctx.beginPath();ctx.moveTo(crestX-tangentX*spread,crestY-tangentY*spread);
     ctx.quadraticCurveTo(crestX-tangentY*4,crestY+tangentX*4,crestX+tangentX*spread,crestY+tangentY*spread);ctx.stroke();
     if(i%8===0&&!wave){
       ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(crestX-tangentY*7,crestY+tangentX*7,5+phase*9,2.2+phase,Math.atan2(tangentY,tangentX),.15,TAU*.76);ctx.stroke();
     }
   }
 }
 ctx.globalAlpha=1;
 if(Math.abs(beacon.x-view.x)>850||Math.abs(beacon.y-view.y)>520)return;
 ctx.save();ctx.translate(beacon.x,beacon.y);ctx.rotate(-3.24+time*.16);
 const beam=ctx.createLinearGradient(0,0,492,0);
 beam.addColorStop(0,'#ffe6a4a6');beam.addColorStop(.26,'#ffe7a557');beam.addColorStop(.71,'#ffe1a126');beam.addColorStop(1,'#ffe1a100');
 polygon(ctx,[[1,-4],[492,-94],[492,93],[1,4]],beam);
 const core=ctx.createLinearGradient(0,0,376,0);
 core.addColorStop(0,'#fff4c67c');core.addColorStop(.28,'#fff4c637');core.addColorStop(1,'#fff4c600');
 polygon(ctx,[[0,-2],[376,-31],[376,23],[0,2]],core);
 ctx.restore();ellipse(ctx,beacon.x,beacon.y,3.9,2.8,'#fff1b7');
}
export function startingGantry(c,tr,stage){
 const night=tr.night;
 const p=tr.at(-19),nx=-Math.sin(p.angle),ny=Math.cos(p.angle),w=tr.width/2+7;
 const a={x:p.x-nx*w,y:p.y-ny*w},b={x:p.x+nx*w,y:p.y+ny*w};
 if(tr.biome!=='port'){
   line(c,a.x,a.y,a.x+15,a.y+7,'#2f352b45',3);line(c,b.x,b.y,b.x+15,b.y+7,'#2f352b45',3);
   line(c,a.x+15,a.y+7,b.x+15,b.y+7,'#25312e39',5);
   line(c,a.x+21,a.y+10,b.x+21,b.y+10,'#25312e2e',1.4);
 }else line(c,a.x+9,a.y+4,b.x+12,b.y+6,'#1a2c343a',5);
 for(const v of [a,b]){box(c,v.x-4,v.y-2,8,5,'#dad5bb');box(c,v.x-2.5,v.y-24,5,24,'#384845');box(c,v.x-2,v.y-24,1.5,24,'#cccfb5');}
 // Open truss: the road markings stay visible beneath the signal bridge.
 if(night){c.save();c.shadowColor='#f4b56a';c.shadowBlur=13;line(c,a.x,a.y-29,b.x+6,b.y-29,'#f9d08c',3);c.restore();}
 line(c,a.x,a.y-24,b.x,b.y-24,night?'#bb9571':'#243638',2);line(c,a.x+6,a.y-25,b.x+6,b.y-25,night?'#736b66':'#2a3d3d',2);
 for(let i=0;i<12;i++){const k=i/12,l=(i+1)/12;line(c,a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k-24,a.x+6+(b.x-a.x)*l,a.y+(b.y-a.y)*l-25,'#586761',1.3);}
 c.save();c.translate(p.x+3,p.y-25);box(c,-24,-8,48,16,'#1d3438');box(c,-24,-8,48,2,'#e2dcc3');
 for(let j=0;j<5;j++){const on=stage>j;if(night&&(on||stage===-1)){c.shadowColor=on?'#f95b37':'#83dbaa';c.shadowBlur=9;}ellipse(c,-17+j*8.5,1,3.1,3.4,stage===-1?'#8ed899':on?'#ff5d38':'#4e4941');if(on)ellipse(c,-17.7+j*8.5,0,1.2,1.1,'#ffd398');}c.restore();
}
