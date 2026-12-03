// Small structures share an oblique sun: deck, sailcloth, ropes and people all cast shadows to the right.
import {polygon} from './cars.js';
function stroke(c,x,y,u,v,ink,w){c.beginPath();c.strokeStyle=ink;c.lineWidth=w;c.moveTo(x,y);c.lineTo(u,v);c.stroke();}
function oval(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();}
export function surfBreak(c,points,r){
  // Broken crests follow the beach, with a second irregular line of spume between rocks.
  for(let k=0;k<points.length;k++){
    const a=points[k],b=points[(k+1)%points.length],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
    if(len<2)continue;
    const nx=-dy/len,ny=dx/len;
    for(let j=0;j<8;j++){
      const t=r(),d=(j<5?22:41)+4*Math.sin(k*.6)+r()*4,spread=2+r()*8;
      const x=a.x+dx*t+nx*d,y=a.y+dy*t+ny*d;
      stroke(c,x,y,x+dx/len*spread,y+dy/len*spread,'#f4f4d7a0',.8+r()*1.3);
    }
    if(k%5===0){
      const d=42+18*r(),x=a.x+nx*d,y=a.y+ny*d;
      oval(c,x+2,y+2,6,2.4,'#478c86');oval(c,x,y,4,2,'#857f69');stroke(c,x-2,y-1,x+2,y-1.4,'#d1be95',1);
    }
  }
}
function person(c,x,y,col){
 oval(c,x+2,y+1.6,2.7,1.1,'#524e3f66');
 stroke(c,x-.7,y,x-.6,y+1.3,'#3d5351',1.1);stroke(c,x+.7,y,x+.8,y+1.2,'#3d5351',1);
 stroke(c,x,y-4,x,y-.5,col,2.5);oval(c,x,y-5.5,1.1,1.25,'#ab7a54');
}
function parasol(c,x,y,r,colour){
 oval(c,x+8,y+3,r,r*.3,'#806f4c66');stroke(c,x,y,x,y-11,'#726752',1.3);
 for(let j=0;j<8;j++){
   const a=j*Math.PI/4,b=a+Math.PI/4;
   polygon(c,[[x,y-17],[x+r*Math.cos(a),y-11+r*.42*Math.sin(a)],[x+r*Math.cos(b),y-11+r*.42*Math.sin(b)]],j%2?colour:'#f6ddb0');
 }
}
function viewingDeck(c,x,y,r){
 c.save();c.translate(x,y);
 polygon(c,[[-45,-10],[24,-24],[50,-12],[-19,3]],'#d2b076');
 polygon(c,[[-45,-10],[-19,3],[-19,10],[-45,-3]],'#967651');
 polygon(c,[[-19,3],[50,-12],[50,-5],[-19,10]],'#927956');
 for(let j=0;j<9;j++)stroke(c,-40+7*j,-10-1.38*j,-16+7*j,2-1.38*j,'#ac8c5e',1);
 for(let j=0;j<2;j++){
  for(let i=0;i<10;i++){const u=-33+6.5*i+(j?11:0),v=-10-1.3*i+j*6;person(c,u+r(),v,['#cf6648','#f8e6b4','#427575','#213b43','#bd9861'][Math.floor(r()*5)]);}
 }
 for(let j=0;j<6;j++)stroke(c,-19+j*13.7,9-j*2.7,-19+j*13.7,1-j*2.7,'#6c6855',1.2);
 stroke(c,-19,1,50,-12.5,'#e5d8b8',1.5);parasol(c,-28,-11,16,'#dd6c46');parasol(c,6,-18,14,'#5d8e81');
 c.restore();
}
function paintFlag(c,x,y,h,col){
 stroke(c,x,y,x+10,y+4,'#917e5c77',1.8);stroke(c,x,y,x,y-h,'#606b60',1.3);
 polygon(c,[[x,y-h],[x+13,y-h+1],[x+25,y-h-1],[x+23,y-h+5],[x+13,y-h+7],[x,y-h+6]],col);
}
export function raceVillage(c,tr,r){
 const p=tr.at(-38,-tr.width*.5-64);
 if(tr.biome==='coast'){
   viewingDeck(c,p.x,p.y,r);
   for(let j=0;j<4;j++){const a=tr.at(80+j*22,-tr.width*.5-20);paintFlag(c,a.x,a.y,18+j%2*3,j%2?'#f8e4ac':'#e56942');}
 }else if(tr.biome==='mesa'){
   for(let j=0;j<4;j++){const a=tr.at(75+j*30,-tr.width*.5-15);paintFlag(c,a.x,a.y,19,['#f4bd63','#6a8680'][j%2]);}
 }else{
   for(let i=0;i<8;i++){const a=tr.at(14+i*97,-tr.width*.5-15);
    stroke(c,a.x,a.y,a.x,a.y-31,'#334e55',2.4);stroke(c,a.x,a.y-31,a.x+10,a.y-34,'#334e55',2);oval(c,a.x+9,a.y-33,4,2,'#fdd69b');}
 }
 for(let s=0;s<tr.length;s+=270){
  const next=tr.bend(s+32);if(Math.abs(next)<.0033)continue;
  const side=-Math.sign(next),a=tr.at(s,side*(tr.width*.5+16));
  c.save();c.translate(a.x,a.y);c.rotate(a.angle);
  if(tr.biome==='mesa'){
    polygon(c,[[-23,2],[17,2],[41,13],[3,14]],'#653e3270');
    polygon(c,[[-22,-4],[18,-4],[22,4],[-19,4]],'#e9ac76');
    c.fillStyle='#523630';c.fillRect(-18,-10,36,10);
    for(let k=0;k<3;k++){const x=-15+k*11;polygon(c,[[x,-9],[x+4,-9],[x+9,-5],[x+4,-1],[x,-1],[x+5,-5]],'#ffe0a1');}
  }else{
    c.fillStyle='#3e4a44';c.fillRect(-15,-4,30,8);
    for(let k=0;k<3;k++){const x=-12+k*9;polygon(c,[[x,-3],[x+4,-3],[x+8,0],[x+4,3],[x,3],[x+4,0]],'#f4ce71');}
  }c.restore();
 }
}
export function marram(c,x,y,size){
 c.save();c.translate(x,y);c.scale(size,size);
 for(let i=0;i<5;i++){const d=i-2;
 polygon(c,[[d*.7,0],[d*2.7-1,-3-Math.abs(Math.sin(i*2))*2],[d*1.4+1,-1]],i%2?'#97a176':'#a8a477');}c.restore();
}

export function cargoDerrick(c,x,y){
 c.save();c.translate(x,y);
 polygon(c,[[-12,-2],[11,-6],[49,10],[28,16]],'#45565455');
 for(const i of [-1,1]){stroke(c,i*9,1,i*6,-58,'#b28757',4);stroke(c,i*8,0,-i*6,-48,'#cba265',2);}
 polygon(c,[[-13,-52],[7,-55],[12,-50],[-9,-46]],'#e3aa63');polygon(c,[[-13,-52],[-9,-46],[-9,-38],[-13,-43]],'#895c46');
 polygon(c,[[-9,-46],[12,-50],[12,-42],[-9,-38]],'#bc895a');
 stroke(c,-5,-53,53,-79,'#c9a96e',3);stroke(c,-5,-63,53,-79,'#e5c485',2);
 for(let i=0;i<7;i++){let a=i/7,b=(i+1)/7;stroke(c,-5+58*a,-63-16*a,-5+58*b,-53-26*b,'#b88958',1.6);}
 stroke(c,48,-77,48,-37,'#3a474a',.8);stroke(c,53,-79,53,-38,'#3a474a',.8);
 oval(c,50,-38,3.2,1.8,'#e4bc72');c.restore();
}
export function dockGantry(ctx,x,y){
 ctx.save();ctx.translate(x,y);
 polygon(ctx,[[-45,0],[34,4],[88,26],[20,32],[-21,22]],'#172f3860');
 polygon(ctx,[[-34,3],[-25,4],[71,31],[63,32]],'#b8c8b72a');
 for(const [foot,cap] of [[-43,-28],[28,40]]){
   polygon(ctx,[[foot-7,4],[foot+5,4],[foot+13,9],[foot-2,10]],'#3b4f50');
   stroke(ctx,foot,5,cap,-61,'#263e43',7);
   stroke(ctx,foot+1,4,cap+1,-60,'#8b9882',2);
   stroke(ctx,foot+10,-1,cap+4,-56,'#516365',3);
 }
 polygon(ctx,[[-51,-63],[56,-67],[68,-61],[-42,-56]],'#b36e50');
 polygon(ctx,[[-42,-56],[68,-61],[68,-51],[-42,-46]],'#704e44');
 stroke(ctx,-46,-65,62,-68,'#dfad7f',1.6);
 for(let j=0;j<12;j++){
   const bolt=-39+j*9;
   stroke(ctx,bolt,-56-(bolt+42)*.044,bolt+7,-47-(bolt+42)*.044,'#d09b70',1.2);
 }
 stroke(ctx,5,-51,5,-15,'#263d42',1);stroke(ctx,11,-51,11,-16,'#263d42',1);
 polygon(ctx,[[1,-16],[16,-17],[15,-12],[3,-11]],'#cb9d65');
 oval(ctx,-19,-48,3,1.8,'#efd299');oval(ctx,46,-52,3,1.8,'#efd299');ctx.restore();
}
export function sandstoneButte(c,x,y,scale=1){
 c.save();c.translate(x,y);c.scale(scale,scale);
 polygon(c,[[-38,7],[31,-9],[71,10],[128,40],[111,48],[51,37],[-8,25]],'#824f3e69');
 polygon(c,[[-24,13],[40,5],[88,28],[108,34],[56,34],[-4,23]],'#79453768');
 polygon(c,[[-46,5],[-33,-13],[-27,-39],[-21,-49],[16,-54],[29,-48],[36,-23],[46,-8],[53,5],[30,15],[-16,19]],'#9c604b');
 polygon(c,[[-46,5],[-33,-13],[-27,-39],[-21,-49],[-9,-45],[-13,-13],[-24,-2],[-27,9]],'#c77f55');
 polygon(c,[[-21,-49],[16,-54],[29,-48],[13,-42],[-9,-45]],'#efa36c');
 polygon(c,[[-35,-10],[-12,-6],[25,-10],[35,-17],[40,-12],[26,-5],[-14,-1],[-38,-6]],'#cb825a');
 polygon(c,[[-28,-34],[-8,-30],[14,-29],[30,-37],[31,-33],[17,-25],[-10,-26],[-29,-29]],'#d08b60');
 polygon(c,[[16,-41],[28,-47],[36,-24],[44,-10],[53,5],[30,15],[21,5],[28,-12]],'#744c44');
 polygon(c,[[-13,-48],[-2,-48],[12,-49],[19,-47],[8,-44],[-9,-45]],'#ffd297');
 stroke(c,-19,-36,-15,-15,'#ebad715e',1.6);stroke(c,-6,-7,-14,8,'#713f345e',1.8);
 c.restore();
}
