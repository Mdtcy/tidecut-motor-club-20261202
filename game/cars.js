// Local X points forward. All liveries, wheel assemblies and silhouettes are drawn at game scale.
export const chassis=[
  {name:'Manta R',type:'LONGTAIL GT',color:'#f94e28',ink:'#fff2cf',no:'07',top:350,pull:82,grip:1.00,brake:200,slide:1.02,stats:[5,3,3]},
  {name:'Needle V',type:'OPEN WHEEL',color:'#f4c442',ink:'#183334',no:'28',top:332,pull:96,grip:1.18,brake:224,slide:.79,stats:[4,5,4]},
  {name:'Ibex RS',type:'RALLY SPECIAL',color:'#58b6b9',ink:'#fff1cb',no:'54',top:315,pull:115,grip:1.08,brake:242,slide:1.32,stats:[3,4,5]}
];
export const rivals=['Lio Vale','Edda Salt','Pax Rill','Mori Pike','Sola Flint'];
export function polygon(c,pts,fill,stroke) {
  c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
  if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=.6;c.stroke();}
}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function wheel(c,x,y,w,h){
  c.fillStyle='#162426';c.beginPath();c.roundRect(x,y,w,h,1.8);c.fill();
  rect(c,x+1,y+.75,w-2,.9,'#526065');rect(c,x+1,y+h-1.5,w-2,.6,'#090f12');
}
export function drawCar(c,model,paint,num,x,y,a,size=1) {
  c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);
  const glass='#172f3a',shine='#719ba1',cream='#fff1c8',black='#1a282a',red='#eb492f';
  if(model===0){
    for(const side of [-1,1]){wheel(c,-20,side*11-2.2,11,4.4);wheel(c,10,side*10-2,9,4);}
    polygon(c,[[-26,-10],[-21,-13],[-10,-13],[-4,-10],[9,-11],[19,-10],[27,-6],[28,5],[20,10],[6,11],[-4,10],[-12,13],[-22,13],[-26,10]],paint,black);
    polygon(c,[[-24,-3],[24,-3],[27,-.8],[-24,-.8]],cream);
    polygon(c,[[-22,2],[25,2],[23,4],[-23,4]],cream);
    polygon(c,[[-13,-7],[3,-8],[12,-5.4],[14,0],[11,5.8],[2,8],[-14,6]],glass);
    polygon(c,[[5,-7.4],[12,-4.6],[13,2],[10,5.8],[6,6.8],[8,-1]],shine);
    polygon(c,[[-11,-5],[-2,-6],[4,-5],[5,5],[-9,5]],paint);
    for(let k=0;k<4;k++)rect(c,-19+k*1.6,-4,1,8,black);
    for(const side of [-1,1]){polygon(c,[[15,side*10],[24,side*6],[21,side*5],[16,side*7]],cream);rect(c,-25,side*7-1,2,3,red);}
    rect(c,-24,-12,3,24,black);rect(c,-24,-11,.9,22,shine);
  }else if(model===1){
    for(const side of [-1,1]){
      polygon(c,[[-17,side*12],[-7,side*2],[12,side*2],[16,side*12],[8,side*6],[-8,side*6]],'#58605c',black);
      wheel(c,-22,side*11-3.5,12,7);wheel(c,11,side*11-3,10,6);
    }
    polygon(c,[[-24,-5],[-17,-5],[-8,-9],[4,-8],[10,-3],[27,-2],[27,2],[10,3],[4,8],[-8,9],[-17,5],[-24,5]],paint,black);
    rect(c,-25,-12,5,24,black);rect(c,-25,-12,1.7,24,paint);rect(c,23,-11,3,22,paint);
    polygon(c,[[-18,-1],[5,-2],[22,-1],[24,1],[-18,2]],cream);
    c.fillStyle=glass;c.beginPath();c.ellipse(1,0,6,3.8,0,0,7);c.fill();
    c.fillStyle='#ef6034';c.beginPath();c.arc(-.5,0,2.6,0,7);c.fill();
  }else{
    for(const side of [-1,1]){wheel(c,-19,side*12-2,9,4.6);wheel(c,9,side*12-2,9,4.6);}
    polygon(c,[[-21,-10],[-18,-13],[-9,-13],[-7,-11],[8,-11],[11,-13],[18,-12],[23,-8],[23,9],[18,12],[11,13],[7,11],[-7,11],[-10,13],[-18,13],[-22,10]],paint,black);
    polygon(c,[[-16,-8],[-8,-9],[7,-8],[12,-5.5],[12,6],[6,8],[-9,9],[-16,7]],glass);
    polygon(c,[[-9,-7],[3,-7],[6,-5],[6,6],[-9,7]],cream);
    polygon(c,[[7,-7],[11,-5],[11,5],[9,6]],shine);
    rect(c,14,-8,2.5,16,cream);rect(c,-21,-10,2.6,20,black);
    for(const side of [-1,1])rect(c,20,side*6-1,2.5,3,cream);
  }
  if(model!==1){c.fillStyle=black;c.font='bold italic 8px Helvetica, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(num,-3.5,.5);}
  c.restore();
}
