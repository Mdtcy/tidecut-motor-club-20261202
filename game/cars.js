// Local X points forward. All liveries, wheel assemblies and silhouettes are drawn at game scale.
export const chassis=[
  {name:'Manta R',group:'Club Sport',type:'LONGTAIL GT',color:'#f94e28',ink:'#fff2cf',no:'07',top:350,pull:82,grip:1.00,brake:200,slide:1.02,stats:[5,3,3]},
  {name:'Needle V',group:'Club Sport',type:'OPEN WHEEL',color:'#f4c442',ink:'#183334',no:'28',top:332,pull:96,grip:1.18,brake:224,slide:.79,stats:[4,5,4]},
  {name:'Ibex RS',group:'Club Sport',type:'RALLY SPECIAL',color:'#58b6b9',ink:'#fff1cb',no:'54',top:315,pull:115,grip:1.08,brake:242,slide:1.32,stats:[3,4,5]},
  {name:'Vesper GT',group:'Harbor GT',type:'ENDURANCE PROTOTYPE',color:'#155846',ink:'#e3bc66',no:'19',top:343,pull:88,grip:1.12,brake:215,slide:.91,stats:[5,4,4]},
  {name:'Cobalt Wedge',group:'Harbor GT',type:'WET SPECIALIST',color:'#3579e3',ink:'#d5f6ff',no:'24',top:326,pull:100,grip:1.22,wetGrip:1.08,brake:233,slide:.83,stats:[4,5,5]},
  {name:'Vermilion Proto',group:'Harbor GT',type:'SLIPSTREAM SPECIAL',color:'#dc452e',ink:'#ffdea2',no:'88',top:369,pull:84,grip:.99,brake:211,slide:1.12,towPower:1.18,stats:[5,3,4]}
];
export const rivals=['Lio Vale','Edda Salt','Pax Rill','Mori Pike','Sola Flint'];
export function polygon(c,pts,fill,stroke) {
  c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
  if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=.6;c.stroke();}
}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function seam(c,pts,colour,width){
  c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=width;c.strokeStyle=colour;c.stroke();
}
function wheel(c,x,y,w,h){
  c.fillStyle='#162426';c.beginPath();c.roundRect(x,y,w,h,1.8);c.fill();
  rect(c,x+1,y+.75,w-2,.9,'#526065');rect(c,x+1,y+h-1.5,w-2,.6,'#090f12');
  for(let k=2;k<w-1;k+=2)seam(c,[[x+k,y+.7],[x+k-.4,y+h-1]],'#46545588',.45);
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
  }else if(model===2){
    for(const side of [-1,1]){wheel(c,-19,side*12-2,9,4.6);wheel(c,9,side*12-2,9,4.6);}
    polygon(c,[[-21,-10],[-18,-13],[-9,-13],[-7,-11],[8,-11],[11,-13],[18,-12],[23,-8],[23,9],[18,12],[11,13],[7,11],[-7,11],[-10,13],[-18,13],[-22,10]],paint,black);
    polygon(c,[[-16,-8],[-8,-9],[7,-8],[12,-5.5],[12,6],[6,8],[-9,9],[-16,7]],glass);
    polygon(c,[[-9,-7],[3,-7],[6,-5],[6,6],[-9,7]],cream);
    polygon(c,[[7,-7],[11,-5],[11,5],[9,6]],shine);
    rect(c,14,-8,2.5,16,cream);rect(c,-21,-10,2.6,20,black);
    for(const side of [-1,1])rect(c,20,side*6-1,2.5,3,cream);
  }else if(model===3){
    for(const side of [-1,1]){
      wheel(c,-20,side*11.4-2.25,11,4.5);wheel(c,9,side*11-2.15,10,4.3);
    }
    polygon(c,[[-30,-9],[-26,-12],[-17,-13],[-3,-12],[10,-13],[19,-11],[27,-8],[30,-4],[30,4],[27,8],[19,11],[10,13],[-3,12],[-17,13],[-26,12],[-30,9]],paint,black);
    for(const t of [-1,1]){
      polygon(c,[[-29,8*t],[-20,10*t],[-7,10*t],[12,11*t],[24,7*t],[27,4*t],[20,6*t],[7,9*t],[-7,8*t],[-20,8.4*t]],t<0?'#8fb993':'#092a2c');
      polygon(c,[[12,11*t],[22,9*t],[27,6*t],[25,4*t],[19,6*t]],'#f6df9c',black);
      polygon(c,[[-22,6*t],[-13,6*t],[-9,8.5*t],[-19,8.5*t]],'#122c2c',black);
      seam(c,[[-22,7.6*t],[-14,7.6*t],[-11,8.3*t]],'#38786b',.64);
      rect(c,-30,t*7.8-1.25,1.8,2.5,'#ef582f');
    }
    polygon(c,[[-29,-2.5],[27,-2.5],[30,-.5],[30,2.5],[-29,2.5]],'#e7b552');
    polygon(c,[[-12,-5],[1,-7],[9,-5.5],[15,-1],[15,2],[9,5.5],[0,7],[-12,5],[-16,1]],glass,black);
    polygon(c,[[6,-5.5],[13,-1.9],[13,2],[8,4.7],[7,2],[9,-1]],'#8bb9af');
    polygon(c,[[-11,-4.6],[-2,-5.1],[1,-3.6],[1,3.5],[-11,5],[-14,2],[-14,-3]],'#f3d486',black);
    polygon(c,[[-24,-4],[-17,-4],[-14,-2],[-18,-1],[-24,-1]],'#123235');
    rect(c,-29,-10,2.6,20,'#172c2e');rect(c,-29,-10,.7,20,'#ddb263');
   }else if(model===4){
    for(const t of [-1,1]){wheel(c,-23,t*12-2,12,5);wheel(c,8,t*10-2,10,4);}
    polygon(c,[[-29,-11],[-23,-14],[-10,-14],[3,-12],[18,-10],[29,-5],[29,5],[18,10],[3,12],[-10,14],[-23,14],[-29,11]],paint,black);
    polygon(c,[[-25,-9],[-13,-11],[2,-10],[20,-6],[26,-2],[24,2],[5,1],[-13,-3],[-25,-5]],'#bfe9f5');
    polygon(c,[[-16,-6],[-4,-8],[10,-5],[14,0],[10,6],[-2,8],[-16,5]],glass,black);
    polygon(c,[[3,-6],[11,-4],[13,0],[8,4],[6,1],[8,-1]],'#87becd');
    polygon(c,[[-15,-5],[-6,-5],[-1,-3],[-1,4],[-14,5]],'#ceebec',black);
    for(const t of [-1,1]){
      polygon(c,[[17,t*8],[25,t*6],[27,t*3],[20,t*4]],'#e4fcf6',black);
      seam(c,[[-24,t*12],[-11,t*12],[-6,t*10]],'#bdeaf6',1);
      for(let j=0;j<3;j++)rect(c,-22+j*2,t*7-2,1.2,4,'#172d3c');
      rect(c,-28,t*7-1.6,2.4,3.2,red);
    }
    rect(c,-29,-12,2.9,24,'#1a2e3c');rect(c,-28,-11,.9,22,'#afd1e5');
  }else{
    for(const t of [-1,1]){wheel(c,-25,t*12-2.8,12,5.6);wheel(c,10,t*11-2.4,10,4.8);}
    polygon(c,[[-32,-5],[-27,-13],[-17,-14],[-9,-9],[7,-9],[17,-12],[26,-10],[34,-3],[34,3],[26,10],[17,12],[7,9],[-9,9],[-17,14],[-27,13],[-32,5]],paint,black);
    for(const t of [-1,1]){
      polygon(c,[[-29,t*9],[-19,t*13],[-13,t*10],[-21,t*8]],'#eca46d');
      polygon(c,[[-20,t*10],[-13,t*8],[-4,t*9],[-12,t*11]],'#26343c');
      polygon(c,[[17,t*10],[26,t*8],[31,t*4],[27,t*3],[23,t*6]],'#ffe5a9',black);
      rect(c,-30,t*7-1.2,2,2.4,red);
    }
    polygon(c,[[-31,-2],[32,-2],[34,0],[32,2],[-31,2]],'#fbdc8d');
    polygon(c,[[-12,-5],[0,-6],[9,-4],[14,0],[9,4],[0,6],[-12,5],[-17,0]],glass,black);
    polygon(c,[[5,-4],[11,-2],[13,0],[8,3],[6,1]],shine);
    polygon(c,[[-11,-4],[-3,-4],[1,-2],[0,4],[-11,4],[-13,1]],'#ffe4aa');
    rect(c,-31,-13,4,26,'#212b31');rect(c,-30,-12,1,24,'#db703e');
  }
  // Panel relief and specular edges stay legible when the chassis is enlarged on its entry plate.
  if(model===0){
    polygon(c,[[-21,-12],[-10,-12],[-5,-9],[7,-10],[16,-10],[24,-6],[19,-6],[-4,-8],[-11,-10],[-22,-10]],'#fff2ba77');
    polygon(c,[[-22,10],[-12,10],[-5,8],[6,8],[17,8],[23,5],[21,9],[7,11],[-4,10],[-12,12.4],[-22,12.4]],'#782e276f');
    for(const t of [-1,1]){
      polygon(c,[[-13,10*t],[-7,8.5*t],[-3,8.7*t],[-8.6,10.4*t]],'#2d3937');
      seam(c,[[11.5,5.7*t],[14.7,6.5*t],[20.8,4.3*t]],'#281f2855',.6);
      polygon(c,[[16,8.5*t],[24,5*t],[23,4*t],[17,6.6*t]],'#fff6d5',black);
      rect(c,1.6,9*t-1.2,2.8,2.2,paint);rect(c,-26,6*t-1.3,1.4,2.6,'#fe6943');
    }
    polygon(c,[[8,-5.2],[10.3,-4.1],[10,.5],[7.8,4.6],[7.4,3.9]],'#c0d1c8');
    rect(c,-22,-10.6,1.1,21.2,'#d2c8ac');rect(c,24,-2,.7,4,black);
  }else if(model===1){
    for(const t of [-1,1]){
      polygon(c,[[-13,4*t],[-9,8*t],[2,7.3*t],[5,5.4*t],[-5,5.5*t]],'#fff0ae');
      polygon(c,[[-10,5.2*t],[-5,5.4*t],[-7.4,7.6*t],[-10.6,7.2*t]],'#294443');
      seam(c,[[10,3.3*t],[16,7.8*t],[19,9*t]],'#b2b49a',.55);
      rect(c,20.4,7.8*t-1.4,4.4,2.8,'#35463e');rect(c,-25.8,11.8*t-1,6.2,1.4,paint);
    }
    rect(c,24.9,-10.3,.6,20.6,'#f9e9aa');rect(c,-23.5,-10,.7,20,'#b9b99c');
    c.beginPath();c.arc(-.4,-.35,2.05,0,7);c.fillStyle='#fff0c4';c.fill();
    polygon(c,[[.2,-1.9],[1.6,-1],[1.7,.8],[.3,1.6],[.65,0]],'#29404b');
    seam(c,[[-3.8,-3.3],[1.9,-3],[4.7,0],[2,3.1],[-1,3.7]],'#70827a',.75);
  }else if(model===2){
    for(const t of [-1,1]){
      polygon(c,[[-19,12*t],[-10,12*t],[-8,10*t],[8,10*t],[10,12*t],[18,11*t],[18,9.6*t],[-18,9*t]],t<0?'#c0d8c8':'#376365');
      rect(c,-3,t*8.6-.35,2.8,.7,'#304442');
      for(let i=0;i<2;i++){c.beginPath();c.arc(22, t*(2.5+i*3),1.2,0,7);c.fillStyle=cream;c.fill();c.lineWidth=.37;c.strokeStyle=black;c.stroke();}
      rect(c,-21.5,6.1*t-.8,1.6,2.2,'#be4c36');
    }
    polygon(c,[[6.7,-6.3],[8.1,-6.1],[10.6,-4],[10.4,-3.2]],'#cedbcc');
    rect(c,15.6,-2.5,1.8,5,'#374d4d');rect(c,-11.7,-5,.7,10,'#799396');
  }
  if(model!==1){c.fillStyle=black;c.font='bold italic 8px Helvetica, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(num,model>=3?-7:-3.5,.5);}
  c.restore();
}
