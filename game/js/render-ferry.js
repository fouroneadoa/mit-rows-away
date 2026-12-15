// Ferry scene renderer: one consistent world, directed light, hand grain,
// three depth layers (far bank / ferry / near water), named people centre.
'use strict';
function rr(c,x,y,w,h,r){ c.beginPath(); c.roundRect(x,y,w,h,r); }
function circ(c,x,y,r,col){ c.fillStyle=col; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); }
function tri(c,x1,y1,x2,y2,x3,y3,col){ c.fillStyle=col; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.lineTo(x3,y3); c.closePath(); c.fill(); }
function line(c,x1,y1,x2,y2,col,w){ c.strokeStyle=col; c.lineWidth=w; c.lineCap='round'; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); }
function txt(c,s,x,y,size,col,align,weight){ c.fillStyle=col; c.font=(weight||800)+' '+size+'px Arial, Helvetica, sans-serif'; c.textAlign=align||'left'; c.textBaseline='middle'; c.fillText(s,x,y); }
function grain(c,x,y,w,h,seed,n,alpha){
  const rnd = seeded(seed); c.save(); c.globalAlpha = alpha;
  for (let i=0;i<n;i++){ c.fillStyle = rnd()>.5 ? '#ffffff' : '#3a2c18';
    c.fillRect(x+rnd()*w, y+rnd()*h, 1.6, 1.6); }
  c.restore();
}
// Darker hand outline so every object reads at 300px.
function ink(c,w){ c.strokeStyle='rgba(58,40,24,.6)'; c.lineWidth=w; }
function face(c,cx,cy,u,grin){
  // eyes with highlights, brows, nose, smile, rosy cheeks
  [-5.5,5.5].forEach(dx=>{ circ(c,cx+dx*u,cy,u*1.9,'#2c2018');
    circ(c,cx+(dx+.7)*u,cy-.7*u,u*.65,'#ffffff');
    c.strokeStyle='rgba(58,40,24,.75)'; c.lineWidth=1.6*u; c.beginPath();
    c.arc(cx+dx*u,cy-2.6*u,3*u,Math.PI*1.15,Math.PI*1.85); c.stroke(); });
  line(c,cx+.6*u,cy+1.6*u,cx-.4*u,cy+4*u,'rgba(150,95,60,.8)',1.5*u);
  c.strokeStyle='#8a4a34'; c.lineWidth=2*u; c.lineCap='round'; c.beginPath();
  c.arc(cx,cy+3.4*u,(grin?6:5)*u,Math.PI*.18,Math.PI*.82); c.stroke();
  if(grin){ c.fillStyle='#ffffff'; c.beginPath();
    c.arc(cx,cy+3.4*u,6*u,Math.PI*.3,Math.PI*.7); c.lineTo(cx,cy+5*u); c.fill(); }
  circ(c,cx-9.5*u,cy+5.5*u,3.8*u,'rgba(244,130,110,.5)');
  circ(c,cx+9.5*u,cy+5.5*u,3.8*u,'rgba(244,130,110,.5)');
}
function label(c,s,x,y,u){
  txt(c,s,x+1.5*u,y+1.5*u,15*u,'rgba(24,44,54,.85)','center',900);
  txt(c,s,x,y,15*u,'#ffffff','center',900);
}
function drawProp(c,p,px,py,s,col,flip,lit){
  const u=s/50; c.save(); c.translate(px,py); if(flip)c.scale(-1,1);
  // short noon shadow, one direction for every object
  c.fillStyle='rgba(40,30,10,.28)'; c.beginPath(); c.ellipse(4*u,26*u,24*u,6*u,0,0,7); c.fill();
  if(lit){ const g=c.createRadialGradient(0,0,2,0,0,52*u); g.addColorStop(0,'rgba(255,226,130,.98)'); g.addColorStop(1,'rgba(255,226,130,0)'); c.fillStyle=g; c.beginPath(); c.arc(0,0,52*u,0,7); c.fill(); c.strokeStyle='#ffd94e'; c.lineWidth=4*u; for(let a=0;a<8;a++){ const an=a*Math.PI/4; c.beginPath(); c.moveTo(Math.cos(an)*48*u,Math.sin(an)*48*u); c.lineTo(Math.cos(an)*64*u,Math.sin(an)*64*u); c.stroke(); } }
  switch(p.id){
    case 'lantern': line(c,0,-32*u,0,-18*u,'#5a4028',3*u); circ(c,0,-33*u,3.5*u,'#f2c84b');
      circ(c,0,0,20*u,col); ink(c,2.6*u); c.beginPath(); c.arc(0,0,20*u,0,7); c.stroke();
      c.fillStyle='rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-8*u,-8*u,6*u,10*u,-.5,0,7); c.fill();
      c.strokeStyle='rgba(90,30,20,.45)'; c.lineWidth=2*u;
      [-13,-6.5,0,6.5,13].forEach(dx=>{c.beginPath();c.ellipse(dx*u,0,6*u,20*u,0,0,7);c.stroke();});
      c.fillStyle='#f2c84b'; c.fillRect(-8*u,-23*u,16*u,6*u); c.fillRect(-8*u,17*u,16*u,6*u);
      ink(c,1.8*u); c.strokeRect(-8*u,-23*u,16*u,6*u); c.strokeRect(-8*u,17*u,16*u,6*u);
      circ(c,0,26*u,3.4*u,'#2e9e6e');
      [-9,-4.5,0,4.5,9].forEach(dx=>line(c,dx*.3*u,28*u,dx*u,42*u,'#f2c84b',2.2*u)); break;
    case 'flag': line(c,0,-30*u,0,28*u,'#6e4a2a',4.5*u); circ(c,0,-32*u,4*u,'#f2c84b');
      tri(c,0,-28*u,34*u,-18*u,0,-8*u,col); tri(c,0,-18*u,34*u,-18*u,0,-8*u,'#f6f2e4');
      ink(c,2*u); c.beginPath(); c.moveTo(0,-28*u); c.lineTo(34*u,-18*u); c.lineTo(0,-8*u); c.closePath(); c.stroke();
      c.setLineDash([4*u,3*u]); line(c,3*u,-24*u,26*u,-18*u,'rgba(58,40,24,.5)',1.6*u); c.setLineDash([]); break;
    case 'basket': tri(c,-24*u,-4*u,24*u,-4*u,16*u,24*u,'#b8843e'); tri(c,-24*u,-4*u,-16*u,24*u,16*u,24*u,'#9c6e32');
      c.strokeStyle='rgba(90,60,26,.65)'; c.lineWidth=2*u;
      [3,10,17].forEach(yy=>{c.beginPath();c.moveTo((-24+ (yy+4)*.29)*u,yy*u);c.lineTo((24-(yy+4)*.29)*u,yy*u);c.stroke();});
      [-14,-5,4,13].forEach(xx=>line(c,xx*u,-4*u,xx*.72*u,24*u,'rgba(90,60,26,.5)',1.8*u));
      ink(c,2.4*u); c.beginPath(); c.moveTo(-24*u,-4*u); c.lineTo(24*u,-4*u); c.lineTo(16*u,24*u); c.lineTo(-16*u,24*u); c.closePath(); c.stroke();
      c.fillStyle='#8a5f2c'; c.beginPath(); c.ellipse(0,-4*u,24*u,5*u,0,0,7); c.fill();
      circ(c,-12*u,-11*u,11*u,col); circ(c,4*u,-15*u,12*u,col); circ(c,16*u,-9*u,10*u,'#f2c84b');
      circ(c,-15*u,-15*u,3.4*u,'rgba(255,255,255,.5)'); circ(c,1*u,-19*u,3.4*u,'rgba(255,255,255,.5)');
      c.fillStyle='#4a7a3a'; c.beginPath(); c.ellipse(-6*u,-24*u,7*u,3.4*u,-.6,0,7); c.fill();
      c.beginPath(); c.ellipse(10*u,-22*u,6*u,3*u,.5,0,7); c.fill(); break;
    case 'umbrella': line(c,0,-6*u,0,30*u,'#5a4028',4*u);
      c.strokeStyle='#5a4028'; c.lineWidth=3.4*u; c.beginPath(); c.arc(6*u,30*u,6*u,0,Math.PI); c.stroke();
      c.fillStyle=col; c.beginPath(); c.arc(0,-4*u,34*u,Math.PI,0); c.closePath(); c.fill();
      c.fillStyle='rgba(255,255,255,.4)'; c.beginPath(); c.arc(0,-4*u,34*u,Math.PI,Math.PI*1.42); c.lineTo(0,-4*u); c.fill();
      c.fillStyle='rgba(0,0,0,.16)'; c.beginPath(); c.arc(0,-4*u,34*u,Math.PI*1.72,0); c.lineTo(0,-4*u); c.fill();
      ink(c,2.4*u); c.beginPath(); c.arc(0,-4*u,34*u,Math.PI,0); c.stroke();
      c.strokeStyle='rgba(58,40,24,.45)'; c.lineWidth=1.8*u;
      [-34,-22,-11,11,22,34].forEach(dx=>{const dy=-4-Math.sqrt(Math.max(0,34*34-dx*dx));
        c.beginPath(); c.moveTo(0,-36*u); c.quadraticCurveTo(dx*.55*u,(dy-14)*u,dx*u,-4*u); c.stroke();});
      c.fillStyle=col; [-28,-14,0,14,28].forEach(dx=>{c.beginPath();c.arc(dx*u,-3*u,7.5*u,0,Math.PI);c.fill();});
      line(c,0,-38*u,0,-44*u,'#5a4028',3*u); circ(c,0,-45*u,3.6*u,'#f2c84b'); break;
    case 'crate': c.fillStyle=col; c.fillRect(-26*u,-14*u,52*u,34*u);
      c.fillStyle='rgba(255,255,255,.18)'; c.fillRect(-26*u,-14*u,52*u,7*u);
      c.fillStyle='rgba(0,0,0,.18)'; c.fillRect(-26*u,12*u,52*u,8*u);
      c.strokeStyle='#5f4526'; c.lineWidth=3*u; c.strokeRect(-26*u,-14*u,52*u,34*u);
      line(c,-26*u,-2*u,26*u,-2*u,'#5f4526',3*u); line(c,-26*u,9*u,26*u,9*u,'rgba(95,69,38,.6)',2*u);
      line(c,-13*u,-14*u,-13*u,20*u,'rgba(95,69,38,.55)',2*u); line(c,13*u,-14*u,13*u,20*u,'rgba(95,69,38,.55)',2*u);
      [[-22,-10],[22,-10],[-22,16],[22,16]].forEach(q=>circ(c,q[0]*u,q[1]*u,1.9*u,'#3a2c1c'));
      circ(c,-10*u,-20*u,9*u,'#9ec8d8'); circ(c,10*u,-20*u,9*u,'#7ab4c8'); tri(c,-19*u,-20*u,-27*u,-26*u,-27*u,-14*u,'#7ab4c8');
      tri(c,19*u,-20*u,27*u,-26*u,27*u,-14*u,'#9ec8d8');
      circ(c,-13*u,-22*u,2*u,'#223'); circ(c,7*u,-22*u,2*u,'#223');
      c.strokeStyle='rgba(40,80,100,.6)'; c.lineWidth=1.8*u;
      c.beginPath(); c.arc(-8*u,-19*u,5*u,-.8,.8); c.stroke();
      c.beginPath(); c.arc(12*u,-19*u,5*u,-.8,.8); c.stroke(); break;
    case 'buoy': tri(c,-18*u,20*u,18*u,20*u,8*u,-24*u,col); tri(c,-18*u,20*u,-8*u,-24*u,8*u,-24*u,'rgba(255,255,255,.28)');
      ink(c,2.4*u); c.beginPath(); c.moveTo(-18*u,20*u); c.lineTo(18*u,20*u); c.lineTo(8*u,-24*u); c.lineTo(-8*u,-24*u); c.closePath(); c.stroke();
      c.fillStyle='#f6f2e4'; c.fillRect(-13*u,-3*u,26*u,10*u); ink(c,1.8*u); c.strokeRect(-13*u,-3*u,26*u,10*u);
      [-8,0,8].forEach(dx=>line(c,dx*u,-13*u,(dx+2)*u,-24*u,'rgba(58,40,24,.5)',1.8*u));
      circ(c,0,-28*u,6*u,'#f2c84b'); ink(c,2*u); c.beginPath(); c.arc(0,-28*u,6*u,0,7); c.stroke();
      c.strokeStyle='rgba(255,255,255,.75)'; c.lineWidth=2.5*u;
      c.beginPath(); c.ellipse(0,24*u,30*u,7*u,0,0,7); c.stroke();
      c.beginPath(); c.ellipse(0,25*u,20*u,4.5*u,0,0,7); c.stroke(); break;
    case 'duck': tri(c,-24*u,2*u,-38*u,-9*u,-20*u,12*u,col);
      line(c,-26*u,1*u,-36*u,-7*u,'rgba(120,100,70,.6)',2*u);
      c.fillStyle=col; c.beginPath(); c.ellipse(0,8*u,26*u,15*u,0,0,7); c.fill();
      ink(c,2.2*u); c.beginPath(); c.ellipse(0,8*u,26*u,15*u,0,0,7); c.stroke();
      c.fillStyle='rgba(160,140,105,.35)'; c.beginPath(); c.ellipse(-4*u,8*u,15*u,8*u,-.25,0,7); c.fill();
      c.strokeStyle='rgba(120,100,70,.65)'; c.lineWidth=2*u;
      c.beginPath(); c.ellipse(-4*u,8*u,15*u,8*u,-.25,0,7); c.stroke();
      [-10,-2,6].forEach(dx=>{c.beginPath();c.arc(dx*u,6*u,5*u,.2,2.4);c.stroke();});
      circ(c,20*u,-8*u,11*u,col); ink(c,2.2*u); c.beginPath(); c.arc(20*u,-8*u,11*u,0,7); c.stroke();
      tri(c,29*u,-11*u,43*u,-5*u,29*u,-1*u,'#f28c2e');
      line(c,30*u,-6*u,41*u,-5*u,'#b85f14',2*u);
      circ(c,23*u,-11*u,2.8*u,'#222'); circ(c,24*u,-12*u,1*u,'#fff');
      circ(c,17*u,-3*u,3.4*u,'rgba(244,150,110,.45)');
      c.strokeStyle='rgba(255,255,255,.7)'; c.lineWidth=2.5*u; c.beginPath(); c.ellipse(0,24*u,34*u,7*u,0,0,7); c.stroke();
      c.beginPath(); c.ellipse(-6*u,25*u,22*u,4.5*u,0,0,7); c.stroke(); break;
    case 'kite': tri(c,0,-30*u,24*u,0,0,30*u,col); tri(c,0,-30*u,-24*u,0,0,30*u,'#f2e4c4');
      tri(c,0,-30*u,24*u,0,0,0,'rgba(255,255,255,.35)');
      ink(c,2.4*u); c.beginPath(); c.moveTo(0,-30*u); c.lineTo(24*u,0); c.lineTo(0,30*u); c.lineTo(-24*u,0); c.closePath(); c.stroke();
      line(c,0,-30*u,0,30*u,'rgba(58,40,24,.55)',2*u); line(c,-24*u,0,24*u,0,'rgba(58,40,24,.55)',2*u);
      circ(c,0,0,3.4*u,'#f2c84b');
      c.strokeStyle='#444'; c.lineWidth=2*u; c.beginPath(); c.moveTo(0,30*u);
      c.quadraticCurveTo(-12*u,40*u,-8*u,50*u); c.stroke();
      tri(c,-9*u,36*u,-2*u,40*u,-10*u,43*u,'#e84a3a'); tri(c,-11*u,45*u,-4*u,49*u,-12*u,52*u,'#2e9e6e'); break;
    case 'teapot': c.strokeStyle=col; c.lineWidth=5.5*u; c.beginPath(); c.arc(-20*u,2*u,10*u,1.2,4.6); c.stroke();
      circ(c,0,4*u,19*u,col); tri(c,15*u,-3*u,34*u,-13*u,20*u,9*u,col);
      ink(c,2.2*u); c.beginPath(); c.arc(0,4*u,19*u,0,7); c.stroke();
      c.fillStyle='rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-8*u,-4*u,5*u,9*u,-.5,0,7); c.fill();
      [[-6,10],[4,14],[8,2],[-2,-2]].forEach(q=>circ(c,q[0]*u,q[1]*u,2.6*u,'rgba(255,242,204,.9)'));
      c.fillStyle='#f2c84b'; c.fillRect(-9*u,-19*u,18*u,6*u); ink(c,1.8*u); c.strokeRect(-9*u,-19*u,18*u,6*u);
      circ(c,0,-22*u,4*u,'#f2c84b'); break;
    case 'flowers': line(c,-8*u,4*u,-13*u,-10*u,'#4a7a3a',3*u); line(c,8*u,4*u,13*u,-10*u,'#4a7a3a',3*u);
      line(c,0,4*u,0,-14*u,'#4a7a3a',3*u);
      c.fillStyle='#3f7a44'; [[-15,-2,-.7],[15,-2,.7],[-9,2,-.4],[9,2,.4]].forEach(q=>{
        c.beginPath(); c.ellipse(q[0]*u,q[1]*u,8*u,3.6*u,q[2],0,7); c.fill(); });
      tri(c,-16*u,2*u,16*u,2*u,11*u,26*u,'#b85a38'); tri(c,-16*u,2*u,-11*u,26*u,11*u,26*u,'#9c4a2e');
      c.fillStyle='#8a3f24'; c.fillRect(-17*u,0,34*u,6*u);
      c.fillStyle='rgba(255,242,204,.85)'; c.fillRect(-13*u,13*u,26*u,3.4*u);
      ink(c,2.2*u); c.beginPath(); c.moveTo(-16*u,2*u); c.lineTo(16*u,2*u); c.lineTo(11*u,26*u); c.lineTo(-11*u,26*u); c.closePath(); c.stroke();
      [[-14,-14],[0,-22],[14,-14],[-7,-6],[8,-7]].forEach(q=>{
        for(let a=0;a<6;a++){ const an=a*Math.PI/3;
          circ(c,(q[0]+Math.cos(an)*5.5)*u,(q[1]+Math.sin(an)*5.5)*u,4.6*u,col); }
        circ(c,q[0]*u,q[1]*u,3.6*u,'#fff2cc'); circ(c,q[0]*u,q[1]*u,1.6*u,'#b85a14'); }); break;
    case 'sign': line(c,0,-4*u,0,30*u,'#6e4a2a',5*u);
      line(c,-1.5*u,2*u,-1.5*u,28*u,'rgba(255,230,190,.45)',1.8*u);
      rr(c,-30*u,-30*u,60*u,30*u,5*u); c.fillStyle=col; c.fill();
      c.strokeStyle='#6e4a2a'; c.lineWidth=3*u; c.stroke();
      line(c,-26*u,-24*u,26*u,-24*u,'rgba(122,84,44,.4)',1.8*u);
      line(c,-26*u,-6*u,26*u,-6*u,'rgba(122,84,44,.4)',1.8*u);
      [[-25,-25],[25,-25],[-25,-5],[25,-5]].forEach(q=>circ(c,q[0]*u,q[1]*u,1.8*u,'#5a4028'));
      txt(c,'FERRY',0,-15*u,15*u,'#7a3a22','center',900); break;
    case 'coil': c.strokeStyle=col; [22,15,8].forEach(r=>{c.lineWidth=6.5*u;c.beginPath();c.ellipse(0,8*u,r*u,r*.55*u,0,0,7);c.stroke();});
      c.strokeStyle='rgba(90,60,26,.55)'; c.lineWidth=2*u; c.setLineDash([5*u,4*u]);
      [22,15].forEach(r=>{c.beginPath();c.ellipse(0,8*u,r*u,r*.55*u,0,0,7);c.stroke();}); c.setLineDash([]);
      line(c,20*u,14*u,34*u,26*u,col,5*u);
      line(c,24*u,17*u,30*u,14*u,'rgba(90,60,26,.6)',2*u); break;
    case 'catbowl': c.fillStyle=col; c.beginPath(); c.arc(0,-4*u,24*u,0,Math.PI); c.closePath(); c.fill();
      ink(c,2.2*u); c.beginPath(); c.arc(0,-4*u,24*u,0,Math.PI); c.stroke();
      c.fillStyle='rgba(255,255,255,.9)'; circ(c,0,9*u,3.6*u,'rgba(255,255,255,.9)');
      [[-6,4],[6,4],[-3,1.5],[3,1.5]].forEach(q=>circ(c,q[0]*u,q[1]*u,1.9*u,'rgba(255,255,255,.9)'));
      c.fillStyle='#f6e8d8'; c.beginPath(); c.ellipse(0,-4*u,24*u,6*u,0,0,7); c.fill();
      ink(c,1.8*u); c.beginPath(); c.ellipse(0,-4*u,24*u,6*u,0,0,7); c.stroke();
      circ(c,-8*u,-8*u,5*u,'#c88a5a'); circ(c,6*u,-8*u,5*u,'#c88a5a');
      circ(c,-1*u,-9*u,4.4*u,'#d89a68'); break;
    case 'hat': tri(c,-30*u,10*u,30*u,10*u,0,-20*u,col);
      c.fillStyle='rgba(255,255,255,.35)'; tri(c,-30*u,10*u,0,10*u,0,-20*u,'rgba(255,255,255,.35)');
      ink(c,2.4*u); c.beginPath(); c.moveTo(-30*u,10*u); c.lineTo(30*u,10*u); c.lineTo(0,-20*u); c.closePath(); c.stroke();
      [-20,-10,10,20].forEach(dx=>line(c,dx*u,10*u,0,-20*u,'rgba(120,90,40,.55)',1.8*u));
      c.strokeStyle='rgba(120,90,40,.5)'; c.lineWidth=1.8*u;
      [-8,0].forEach(yy=>{c.beginPath();c.moveTo((-30+(10-yy))*u,yy*u);
        c.quadraticCurveTo(0,(yy+5)*u,(30-(10-yy))*u,yy*u);c.stroke();});
      c.fillStyle='#c23a3a'; c.fillRect(-30*u,8*u,60*u,5*u);
      [-20,-10,0,10,20].forEach(dx=>circ(c,dx*u,10.5*u,1.7*u,'#ffd98a')); break;
  }
  c.restore();
}
function drawPeople(c,x,y,w,h,mood){
  const u=w/620;
  // Ba Sau: woven conical hat, teal ao ba ba with floral print, two hands
  // on the oar. Centre-left of ferry; short shadow falls one way (sun side).
  const bx=x+w*.40, by=y+h*.60;
  c.fillStyle='rgba(40,30,10,.32)'; c.beginPath(); c.ellipse(bx+9*u,by+82*u,38*u,8*u,0,0,7); c.fill();
  // trousers + sandals under the ao hem
  line(c,bx-8*u,by+60*u,bx-9*u,by+79*u,'#4a3a5e',10*u);
  line(c,bx+9*u,by+60*u,bx+11*u,by+79*u,'#5a4a6e',10*u);
  c.fillStyle='#7a5230';
  c.beginPath(); c.ellipse(bx-10*u,by+81*u,8*u,3.4*u,0,0,7); c.fill();
  c.beginPath(); c.ellipse(bx+13*u,by+81*u,8*u,3.4*u,0,0,7); c.fill();
  // oar first (behind her gripping hands), blade in the water with a ripple
  line(c,bx+34*u,by+44*u,bx+84*u,by+102*u,'#7a5230',6.5*u);
  line(c,bx+36*u,by+46*u,bx+82*u,by+100*u,'rgba(255,230,190,.4)',2*u);
  c.save(); c.translate(bx+90*u,by+108*u); c.rotate(.85);
  c.fillStyle='#a8743e'; c.beginPath(); c.ellipse(0,0,7*u,17*u,0,0,7); c.fill();
  ink(c,2*u); c.stroke(); c.restore();
  c.strokeStyle='rgba(255,255,255,.65)'; c.lineWidth=2.2*u;
  c.beginPath(); c.ellipse(bx+92*u,by+114*u,20*u,5*u,0,0,7); c.stroke();
  // ao ba ba: shaded side, floral print, collar, buttons, sash
  tri(c,bx-21*u,by+66*u,bx+21*u,by+66*u,bx+12*u,by+17*u,'#2e6e6a');
  tri(c,bx-21*u,by+66*u,bx-12*u,by+17*u,bx+12*u,by+17*u,'#37908a');
  ink(c,2.2*u); c.beginPath(); c.moveTo(bx-21*u,by+66*u); c.lineTo(bx+21*u,by+66*u);
  c.lineTo(bx+12*u,by+17*u); c.lineTo(bx-12*u,by+17*u); c.closePath(); c.stroke();
  [[-11,34],[0,40],[11,33],[-14,50],[-3,55],[9,50],[-8,62],[5,63]].forEach((q,i)=>{
    circ(c,bx+q[0]*u,by+q[1]*u,2.7*u,i%2?'rgba(255,214,224,.9)':'rgba(255,242,204,.9)');
    circ(c,bx+q[0]*u,by+q[1]*u,1.1*u,'#f2c84b'); });
  line(c,bx-8*u,by+17*u,bx,by+29*u,'#fff2cc',3.4*u);
  line(c,bx+8*u,by+17*u,bx,by+29*u,'#fff2cc',3.4*u);
  [36,46,56].forEach(dy=>circ(c,bx,by+dy*u,2.2*u,'#f2c84b'));
  line(c,bx-19*u,by+62*u,bx+19*u,by+62*u,'#c23a3a',4.5*u);
  // left arm bent, hand at her waist; right arm reaching to the oar grip
  line(c,bx-12*u,by+24*u,bx-27*u,by+44*u,'#37908a',11*u);
  line(c,bx-27*u,by+44*u,bx-17*u,by+60*u,'#e8b48c',8*u);
  circ(c,bx-16*u,by+61*u,5*u,'#e8b48c');
  line(c,bx+12*u,by+24*u,bx+31*u,by+42*u,'#2e6e6a',11*u);
  line(c,bx+31*u,by+42*u,bx+50*u,by+63*u,'#e8b48c',8*u);
  circ(c,bx+52*u,by+65*u,5.6*u,'#e8b48c'); ink(c,1.6*u);
  c.beginPath(); c.arc(bx+52*u,by+65*u,5.6*u,0,7); c.stroke();
  circ(c,bx+40*u,by+52*u,5.2*u,'#e8b48c');
  // head: hair under the hat, ears, full face
  circ(c,bx-14*u,by+3*u,4.4*u,'#e8b48c'); circ(c,bx+14*u,by+3*u,4.4*u,'#e8b48c');
  circ(c,bx,by,15*u,'#e8b48c');
  c.fillStyle='#3a2c22';
  c.beginPath(); c.ellipse(bx-12.5*u,by-2*u,4.6*u,9*u,.25,0,7); c.fill();
  c.beginPath(); c.ellipse(bx+12.5*u,by-2*u,4.6*u,9*u,-.25,0,7); c.fill();
  face(c,bx,by+1*u,u,false);
  // woven conical hat: brim ellipse, radial weave, red band, chin strap
  line(c,bx-15*u,by-4*u,bx-4*u,by+13*u,'#c23a3a',2*u);
  line(c,bx+15*u,by-4*u,bx+4*u,by+13*u,'#c23a3a',2*u);
  tri(c,bx-35*u,by-8*u,bx+35*u,by-8*u,bx,by-35*u,'#ecd9a8');
  tri(c,bx-35*u,by-8*u,bx,by-8*u,bx,by-35*u,'rgba(255,255,255,.4)');
  [-24,-12,12,24].forEach(dx=>line(c,bx+dx*u,by-8*u,bx,by-35*u,'rgba(140,105,50,.55)',1.8*u));
  c.strokeStyle='rgba(140,105,50,.5)'; c.lineWidth=1.8*u;
  [-20,-14].forEach(dy=>{ const half=35*(dy+35)/27;
    c.beginPath(); c.moveTo(bx-half*u,by+dy*u);
    c.quadraticCurveTo(bx,by+(dy+4)*u,bx+half*u,by+dy*u); c.stroke(); });
  ink(c,2.2*u); c.beginPath(); c.moveTo(bx-35*u,by-8*u); c.lineTo(bx+35*u,by-8*u);
  c.lineTo(bx,by-35*u); c.closePath(); c.stroke();
  c.fillStyle='#d9c08a'; c.beginPath(); c.ellipse(bx,by-8*u,35*u,5.4*u,0,0,7); c.fill();
  ink(c,2*u); c.stroke();
  c.fillStyle='#c23a3a'; c.fillRect(bx-35*u,by-12*u,70*u,4.6*u);
  [-24,-12,0,12,24].forEach(dx=>circ(c,bx+dx*u,by-9.7*u,1.7*u,'#ffd98a'));
  label(c,'Ba Sau',bx,by+96*u,u);
  // Mit: kid with panelled cap, striped shirt, pointing, checkered-cloth
  // basket in the other hand. Centre-right.
  const mx=x+w*.585, my=y+h*.635;
  c.fillStyle='rgba(40,30,10,.32)'; c.beginPath(); c.ellipse(mx+7*u,my+66*u,30*u,7*u,0,0,7); c.fill();
  line(c,mx-7*u,my+50*u,mx-8*u,my+63*u,'#f0c096',8*u);
  line(c,mx+8*u,my+50*u,mx+10*u,my+63*u,'#f0c096',8*u);
  c.fillStyle='#2e7ab8';
  c.beginPath(); c.ellipse(mx-9*u,my+65*u,7.5*u,3.2*u,0,0,7); c.fill();
  c.beginPath(); c.ellipse(mx+12*u,my+65*u,7.5*u,3.2*u,0,0,7); c.fill();
  // shorts, then striped shirt with pocket and collar
  tri(c,mx-14*u,my+56*u,mx+14*u,my+56*u,mx+12*u,my+40*u,'#2e5e8a');
  tri(c,mx-14*u,my+56*u,mx-12*u,my+40*u,mx+12*u,my+40*u,'#3a74a8');
  line(c,mx,my+44*u,mx,my+56*u,'rgba(20,40,60,.6)',2.4*u);
  tri(c,mx-16*u,my+44*u,mx+16*u,my+44*u,mx+11*u,my+13*u,'#e86a2e');
  tri(c,mx-16*u,my+44*u,mx-11*u,my+13*u,mx+11*u,my+13*u,'#f2823e');
  ink(c,2.2*u); c.beginPath(); c.moveTo(mx-16*u,my+44*u); c.lineTo(mx+16*u,my+44*u);
  c.lineTo(mx+11*u,my+13*u); c.lineTo(mx-11*u,my+13*u); c.closePath(); c.stroke();
  [[24,12.6],[32,14.2],[40,15.6]].forEach(q=>
    line(c,mx-q[1]*u,my+q[0]*u,mx+q[1]*u,my+q[0]*u,'rgba(255,242,204,.85)',3.2*u));
  c.fillStyle='#c85a20'; c.fillRect(mx+3*u,my+26*u,9*u,8*u);
  ink(c,1.6*u); c.strokeRect(mx+3*u,my+26*u,9*u,8*u);
  line(c,mx-7*u,my+13*u,mx,my+21*u,'#fff2cc',3*u);
  line(c,mx+7*u,my+13*u,mx,my+21*u,'#fff2cc',3*u);
  // pointing arm (sleeve, forearm, hand + finger)
  line(c,mx-11*u,my+20*u,mx-25*u,my+13*u,'#f2823e',10*u);
  line(c,mx-25*u,my+13*u,mx-40*u,my+5*u,'#f0c096',7.5*u);
  circ(c,mx-41*u,my+4*u,5*u,'#f0c096');
  line(c,mx-44*u,my+2*u,mx-53*u,my-1*u,'#f0c096',3.6*u);
  // basket arm + woven basket with red-check cloth (clear of the fish crate)
  line(c,mx+11*u,my+20*u,mx+24*u,my+36*u,'#e86a2e',10*u);
  line(c,mx+24*u,my+36*u,mx+31*u,my+50*u,'#f0c096',7.5*u);
  const kx=mx+34*u, ky=my+62*u;
  c.strokeStyle='#8a5f2c'; c.lineWidth=3*u; c.beginPath();
  c.arc(kx,ky-8*u,13*u,Math.PI*1.05,Math.PI*1.95); c.stroke();
  tri(c,kx-16*u,ky-8*u,kx+16*u,ky-8*u,kx+12*u,ky+13*u,'#b8843e');
  tri(c,kx-16*u,ky-8*u,kx-12*u,ky+13*u,kx+12*u,ky+13*u,'#9c6e32');
  c.strokeStyle='rgba(90,60,26,.65)'; c.lineWidth=1.8*u;
  [-1,6].forEach(dy=>{c.beginPath();c.moveTo((kx-15+ (dy+8)*.19),ky+dy*u);
    c.lineTo((kx+15-(dy+8)*.19),ky+dy*u);c.stroke();});
  ink(c,2.2*u); c.beginPath(); c.moveTo(kx-16*u,ky-8*u); c.lineTo(kx+16*u,ky-8*u);
  c.lineTo(kx+12*u,ky+13*u); c.lineTo(kx-12*u,ky+13*u); c.closePath(); c.stroke();
  c.fillStyle='#f6f2e4'; c.beginPath(); c.ellipse(kx,ky-8*u,16*u,5*u,0,0,7); c.fill();
  c.fillStyle='#d63a3a';
  [-10,-3,4].forEach(dx=>c.fillRect(kx+dx*u,ky-12*u,4*u,8*u));
  circ(c,mx+31*u,my+51*u,5*u,'#f0c096');
  // head: hair tufts, ears, grinning face, panelled cap with brim shade
  circ(c,mx-12*u,my+3*u,4*u,'#f0c096'); circ(c,mx+12*u,my+3*u,4*u,'#f0c096');
  circ(c,mx,my,13*u,'#f0c096');
  c.fillStyle='#2c2018';
  c.beginPath(); c.ellipse(mx-10.5*u,my-3*u,3.8*u,7*u,.3,0,7); c.fill();
  c.beginPath(); c.ellipse(mx+10.5*u,my-3*u,3.8*u,7*u,-.3,0,7); c.fill();
  face(c,mx,my+1.5*u,u*.92,true);
  c.fillStyle='#2e7ab8'; c.beginPath(); c.arc(mx,my-4*u,14*u,Math.PI,0); c.fill();
  c.fillStyle='rgba(255,255,255,.3)'; c.beginPath(); c.arc(mx,my-4*u,14*u,Math.PI,Math.PI*1.45);
  c.lineTo(mx,my-4*u); c.fill();
  ink(c,2.2*u); c.beginPath(); c.arc(mx,my-4*u,14*u,Math.PI,0); c.stroke();
  c.strokeStyle='rgba(20,50,80,.55)'; c.lineWidth=1.8*u;
  [-8,8].forEach(dx=>{c.beginPath();c.moveTo(mx,my-18*u);
    c.quadraticCurveTo(mx+dx*u,my-14*u,mx+dx*1.5*u,my-5*u);c.stroke();});
  circ(c,mx,my-18*u,3*u,'#f2c84b');
  c.fillStyle='#245e8c'; c.beginPath(); c.ellipse(mx+17*u,my-5*u,11*u,3.6*u,.12,0,7); c.fill();
  ink(c,1.8*u); c.stroke();
  label(c,'Mit',mx,my+72*u,u);
  // Mun the black cat between them: pink inner ears, whiskers, chest patch.
  const cx=x+w*.50, cy=y+h*.735;
  c.fillStyle='rgba(40,30,10,.32)'; c.beginPath(); c.ellipse(cx+5*u,cy+17*u,24*u,5*u,0,0,7); c.fill();
  c.strokeStyle='#2c2c34'; c.lineWidth=5.5*u; c.beginPath(); c.moveTo(cx-18*u,cy+8*u);
  c.quadraticCurveTo(cx-33*u,cy-8*u,cx-26*u,cy-21*u); c.stroke();
  line(c,cx-29*u,cy-12*u,cx-24*u,cy-15*u,'#5a5a68',3*u);
  c.fillStyle='#2c2c34'; c.beginPath(); c.ellipse(cx,cy+6*u,20*u,12*u,0,0,7); c.fill();
  c.fillStyle='#f6e8d8'; c.beginPath(); c.ellipse(cx+9*u,cy+9*u,7*u,6*u,0,0,7); c.fill();
  line(c,cx+2*u,cy+14*u,cx+2*u,cy+18*u,'#2c2c34',4*u);
  line(c,cx+14*u,cy+14*u,cx+14*u,cy+18*u,'#2c2c34',4*u);
  circ(c,cx+16*u,cy-6*u,10.5*u,'#2c2c34');
  tri(c,cx+7*u,cy-13*u,cx+10*u,cy-25*u,cx+15*u,cy-13*u,'#2c2c34');
  tri(c,cx+18*u,cy-13*u,cx+22*u,cy-25*u,cx+26*u,cy-12*u,'#2c2c34');
  tri(c,cx+9.5*u,cy-14*u,cx+11*u,cy-21*u,cx+13.5*u,cy-14*u,'#e88aa8');
  tri(c,cx+19.5*u,cy-14*u,cx+22*u,cy-21*u,cx+24*u,cy-13.5*u,'#e88aa8');
  circ(c,cx+13*u,cy-7*u,2.4*u,'#ffd94e'); circ(c,cx+20*u,cy-7*u,2.4*u,'#ffd94e');
  circ(c,cx+13*u,cy-7*u,1*u,'#222'); circ(c,cx+20*u,cy-7*u,1*u,'#222');
  tri(c,cx+15*u,cy-3*u,cx+18*u,cy-3*u,cx+16.5*u,cy-1*u,'#e88aa8');
  c.strokeStyle='rgba(255,255,255,.8)'; c.lineWidth=1.4*u;
  [[-1,-2],[-1,1],[1,-2],[1,1]].forEach(q=>{ c.beginPath();
    c.moveTo(cx+(16.5+q[0]*4)*u,cy+(-2+q[1])*u);
    c.lineTo(cx+(16.5+q[0]*13)*u,cy+(-3+q[1]*2)*u); c.stroke(); });
  txt(c,'Mun',cx+1.2*u,cy+31.2*u,13*u,'rgba(24,44,54,.85)','center',900);
  txt(c,'Mun',cx,cy+30*u,13*u,'#ffffff','center',900);
}
function drawScene(c,x,y,w,h,scene,side,changes,blinkOff){
  const sc=CROSSINGS[scene];
  c.save(); rr(c,x,y,w,h,14); c.clip();
  const g=c.createLinearGradient(x,y,x,y+h);
  g.addColorStop(0,sc.sky[0]); g.addColorStop(.45,sc.sky[1]); g.addColorStop(.62,sc.sky[2]);
  c.fillStyle=g; c.fillRect(x,y,w,h);
  // sun + halo, one light source
  const sx=x+w*sc.sunX, sy=y+h*sc.sunY;
  const halo=c.createRadialGradient(sx,sy,4,sx,sy,w*.30);
  halo.addColorStop(0,'rgba(255,244,190,.95)'); halo.addColorStop(1,'rgba(255,244,190,0)');
  c.fillStyle=halo; c.fillRect(x,y,w,h*.7); circ(c,sx,sy,w*.045,sc.sun);
  // clouds (far layer) with shaded bellies + distant birds
  [[.18,.12,1],[.62,.09,.8],[.86,.20,.65]].forEach(q=>{
    const cx=x+w*q[0], cy=y+h*q[1], s=w*.05*q[2];
    c.fillStyle='rgba(190,205,220,.55)';
    c.beginPath(); c.ellipse(cx,cy+s*.28,s*1.7,s*.5,0,0,7); c.fill();
    c.fillStyle='rgba(255,255,255,.9)';
    c.beginPath(); c.ellipse(cx,cy,s*1.7,s*.55,0,0,7);
    c.ellipse(cx+s,cy+s*.15,s*1.1,s*.42,0,0,7);
    c.ellipse(cx-s*.8,cy+s*.1,s*.9,s*.4,0,0,7); c.fill(); });
  c.strokeStyle='rgba(58,74,90,.65)'; c.lineWidth=Math.max(1.6,w*.0035); c.lineCap='round';
  [[.34,.10,1],[.40,.13,.75],[.28,.15,.6]].forEach(q=>{
    const bx2=x+w*q[0], by2=y+h*q[1], s=w*.016*q[2];
    c.beginPath(); c.moveTo(bx2-s,by2); c.quadraticCurveTo(bx2-s*.4,by2-s*.7,bx2,by2);
    c.quadraticCurveTo(bx2+s*.4,by2-s*.7,bx2+s,by2); c.stroke(); });
  // far hills (palest ridge) behind the tree line: atmospheric depth
  c.fillStyle=sc.bank; c.globalAlpha=.34;
  c.beginPath(); c.moveTo(x,y+h*.52);
  for(let i=0;i<=10;i++) c.lineTo(x+w*i/10, y+h*(.375+((i*53)%4)*.02));
  c.lineTo(x+w,y+h*.54); c.lineTo(x,y+h*.54); c.fill(); c.globalAlpha=1;
  // water tower on the far bank, between the houses (pale silhouette)
  { const tx=x+w*.66, ty=y+h*.50, tw=w*.052, th=h*.17;
    c.strokeStyle='rgba(90,80,70,.75)'; c.lineWidth=Math.max(2,w*.004);
    line(c,tx-tw*.42,ty,tx-tw*.2,ty-th*.62,'rgba(90,80,70,.75)',Math.max(2,w*.004));
    line(c,tx+tw*.42,ty,tx+tw*.2,ty-th*.62,'rgba(90,80,70,.75)',Math.max(2,w*.004));
    line(c,tx-tw*.34,ty-th*.3,tx+tw*.34,ty-th*.3,'rgba(90,80,70,.6)',Math.max(1.6,w*.003));
    c.fillStyle='#c8b490'; rr(c,tx-tw/2,ty-th,tw,th*.4,4); c.fill();
    c.fillStyle='rgba(255,255,255,.35)'; c.fillRect(tx-tw/2,ty-th,tw*.34,th*.4);
    line(c,tx-tw/2,ty-th*.82,tx+tw/2,ty-th*.82,'rgba(110,90,64,.65)',2);
    line(c,tx-tw/2,ty-th*.68,tx+tw/2,ty-th*.68,'rgba(110,90,64,.65)',2);
    for(let i=0;i<4;i++) line(c,tx-tw*.09,ty-th*(.14+i*.13),tx+tw*.09,ty-th*(.14+i*.13),
      'rgba(90,80,70,.7)',1.8);
    tri(c,tx-tw*.58,ty-th,tx+tw*.58,ty-th,tx,ty-th*1.22,sc.roof);
    ink(c,1.6); rr(c,tx-tw/2,ty-th,tw,th*.4,4); c.stroke(); }
  // far bank: tree line + houses (atmospheric, paler)
  c.fillStyle=sc.bank; c.globalAlpha=.78;
  c.beginPath(); c.moveTo(x,y+h*.50);
  for(let i=0;i<=12;i++) c.lineTo(x+w*i/12, y+h*(.44+((i*37)%5)*.012));
  c.lineTo(x+w,y+h*.54); c.lineTo(x,y+h*.54); c.fill(); c.globalAlpha=1;
  // palm trees in the gaps between houses, fronds + coconuts
  [[.238,1],[.565,.85],[.848,.92]].forEach(q=>{
    const px=x+w*q[0], py=y+h*.515, ph=h*.145*q[1], lean=w*.018;
    c.strokeStyle='rgba(96,72,44,.9)'; c.lineWidth=Math.max(2.4,w*.006); c.lineCap='round';
    c.beginPath(); c.moveTo(px,py);
    c.quadraticCurveTo(px+lean*.4,py-ph*.6,px+lean,py-ph); c.stroke();
    c.strokeStyle='rgba(58,110,58,.9)'; c.lineWidth=Math.max(2,w*.0045);
    for(let a=0;a<7;a++){ const an=Math.PI*(.08+a*.14), fl=w*.052;
      c.beginPath(); c.moveTo(px+lean,py-ph);
      c.quadraticCurveTo(px+lean+Math.cos(an)*fl*.6,py-ph-Math.sin(an)*fl*.55,
        px+lean+Math.cos(an)*fl,py-ph-Math.sin(an)*fl*.28+fl*.22); c.stroke(); }
    circ(c,px+lean-3,py-ph+4,3.2,'#7a5a34'); circ(c,px+lean+4,py-ph+5,3,'#8a6a3e'); });
  [[.10,.40],[.30,.42],[.72,.41],[.90,.43]].forEach((q,hi)=>{
    const hx=x+w*q[0], hy=y+h*q[1], hw=w*.11, hh=h*.075;
    c.fillStyle='rgba(40,30,10,.22)';
    c.beginPath(); c.ellipse(hx+hw*.55,hy+hh+3,hw*.55,4,0,0,7); c.fill();
    c.fillStyle='#f2e2c4'; c.fillRect(hx,hy,hw,hh);
    c.fillStyle='rgba(190,150,100,.45)'; c.fillRect(hx+hw*.72,hy,hw*.28,hh);
    c.fillStyle='rgba(255,255,255,.5)'; c.fillRect(hx,hy,hw*.2,hh);
    ink(c,1.8); c.strokeRect(hx,hy,hw,hh);
    if(hi%2===1){ c.fillStyle='#a8845e'; c.fillRect(hx+hw*.68,hy-hh*.95,hw*.13,hh*.55);
      ink(c,1.4); c.strokeRect(hx+hw*.68,hy-hh*.95,hw*.13,hh*.55);
      c.strokeStyle='rgba(255,255,255,.65)'; c.lineWidth=2.4; c.beginPath();
      c.moveTo(hx+hw*.74,hy-hh*1.02);
      c.quadraticCurveTo(hx+hw*.86,hy-hh*1.3,hx+hw*.76,hy-hh*1.52); c.stroke(); }
    // tiled roof: base, sun-side light, tile rows clipped to the triangle
    tri(c,hx-4,hy,hx+hw+4,hy,hx+hw/2,hy-hh*.8,sc.roof);
    c.save(); c.beginPath(); c.moveTo(hx-4,hy); c.lineTo(hx+hw+4,hy);
    c.lineTo(hx+hw/2,hy-hh*.8); c.closePath(); c.clip();
    c.fillStyle='rgba(255,255,255,.28)';
    c.fillRect(sc.sunX>=.5?hx+hw/2:hx-4,hy-hh*.85,hw/2+4,hh*.85);
    c.strokeStyle='rgba(70,34,20,.5)'; c.lineWidth=1.7;
    for(let r2=1;r2<=3;r2++){ const ry=hy-hh*.8*r2/4;
      c.beginPath(); c.moveTo(hx-4,ry);
      for(let s2=0;s2<8;s2++) c.quadraticCurveTo(
        hx+(hw+8)*(s2+.5)/8-4, ry+3.2, hx+(hw+8)*(s2+1)/8-4, ry);
      c.stroke(); }
    c.restore();
    ink(c,2); c.beginPath(); c.moveTo(hx-4,hy); c.lineTo(hx+hw+4,hy);
    c.lineTo(hx+hw/2,hy-hh*.8); c.closePath(); c.stroke();
    line(c,hx+hw/2,hy-hh*.8,hx+hw/2,hy-hh*.95,'#6e4a2a',2.4);
    circ(c,hx+hw/2,hy-hh*.98,2.6,'#f2c84b');
    // lit windows with cross frames, arched door with knob + step
    [.14,.68].forEach(fx=>{
      const wx=hx+hw*fx, wy=hy+hh*.2, ww=hw*.17, wh=hh*.42;
      c.fillStyle='#ffd98a'; c.fillRect(wx,wy,ww,wh);
      c.fillStyle='rgba(255,255,255,.55)'; c.fillRect(wx,wy,ww*.42,wh);
      ink(c,1.7); c.strokeRect(wx,wy,ww,wh);
      line(c,wx+ww/2,wy,wx+ww/2,wy+wh,'rgba(90,64,40,.8)',1.5);
      line(c,wx,wy+wh/2,wx+ww,wy+wh/2,'rgba(90,64,40,.8)',1.5); });
    const dx=hx+hw*.4, dw=hw*.2, dh=hh*.68, dy=hy+hh-dh;
    c.fillStyle='#5a4632'; c.beginPath(); c.moveTo(dx,hy+hh); c.lineTo(dx,dy+dw/2);
    c.arc(dx+dw/2,dy+dw/2,dw/2,Math.PI,0); c.lineTo(dx+dw,hy+hh); c.closePath(); c.fill();
    ink(c,1.7); c.stroke();
    circ(c,dx+dw*.78,dy+dh*.55,1.9,'#f2c84b');
    c.fillStyle='#c8b490'; c.fillRect(dx-2,hy+hh,dw+4,3); });
  // shoreline bushes with flower dots (river drawn next laps their feet)
  { const brnd=seeded(scene*13+4);
    for(let i=0;i<26;i++){ const bx3=x+w*(.015+i*.038+brnd()*.012), by3=y+h*(.508+brnd()*.012);
      const br=w*(.016+brnd()*.013);
      c.fillStyle=i%2?'rgba(62,128,66,.92)':'rgba(84,152,78,.92)';
      c.beginPath(); c.arc(bx3,by3,br,Math.PI,0); c.fill();
      c.fillStyle='rgba(255,255,255,.22)';
      c.beginPath(); c.arc(bx3-br*.3,by3-br*.35,br*.45,Math.PI,0); c.fill();
      if(i%3===0) circ(c,bx3+br*.3,by3-br*.5,2.2,'#ffd1dc'); } }
  // river (mid layer): sun glitter path, hand ripples, house reflections
  const rg=c.createLinearGradient(x,y+h*.52,x,y+h);
  rg.addColorStop(0,sc.river[0]); rg.addColorStop(1,sc.river[1]);
  c.fillStyle=rg; c.fillRect(x,y+h*.52,w,h*.48);
  // foam lapping the far shoreline
  c.strokeStyle='rgba(255,255,255,.55)'; c.lineWidth=2.2; c.beginPath();
  for(let i=0;i<=24;i++){ const fx2=x+w*i/24, fy2=y+h*.528+((i*29)%3)*1.6;
    i?c.lineTo(fx2,fy2):c.moveTo(fx2,fy2); } c.stroke();
  const rnd=seeded(scene*31+5);
  // wobbly reflections of the far houses + tower, broken into dashes
  [[.155,'#f2e2c4'],[.355,'#f2e2c4'],[.66,'#c8b490'],[.775,'#f2e2c4'],[.955,'#f2e2c4']]
  .forEach(q=>{ for(let i=0;i<7;i++){
      const ry=y+h*(.545+i*.02), rw=w*(.055-i*.004)*(0.7+rnd()*.6);
      c.strokeStyle=q[1]; c.globalAlpha=.30-i*.032; c.lineWidth=3;
      c.beginPath(); c.moveTo(x+w*q[0]-rw/2+(rnd()-.5)*8,ry);
      c.lineTo(x+w*q[0]+rw/2+(rnd()-.5)*8,ry); c.stroke(); }
    c.globalAlpha=1; });
  for(let i=0;i<230;i++){
    const gx=x+w*(sc.sunX+(rnd()-.5)*.6), gy=y+h*(.545+rnd()*.43);
    c.strokeStyle='rgba(255,246,200,'+(0.22+rnd()*.6)+')'; c.lineWidth=1.6+rnd()*1.4;
    c.beginPath(); c.moveTo(gx,gy); c.lineTo(gx+7+rnd()*24,gy); c.stroke(); }
  // four-point sparkles on the glitter path
  for(let i=0;i<16;i++){
    const gx=x+w*(sc.sunX+(rnd()-.5)*.42), gy=y+h*(.56+rnd()*.38), s=3+rnd()*3.5;
    line(c,gx-s,gy,gx+s,gy,'rgba(255,252,225,.75)',1.6);
    line(c,gx,gy-s,gx,gy+s,'rgba(255,252,225,.75)',1.6); }
  // hand ripples: pale crest with a darker trough just under it
  for(let i=0;i<46;i++){ const wy=y+h*(.555+rnd()*.41), wx=x+rnd()*w, wl=24+rnd()*26;
    c.strokeStyle='rgba(20,70,80,.28)'; c.lineWidth=2.2;
    c.beginPath(); c.moveTo(wx,wy+3); c.quadraticCurveTo(wx+wl/2,wy-1,wx+wl,wy+3); c.stroke();
    c.strokeStyle='rgba(255,255,255,.42)';
    c.beginPath(); c.moveTo(wx,wy); c.quadraticCurveTo(wx+wl/2,wy-4.5,wx+wl,wy); c.stroke(); }
  // ferry hull + deck (near layer)
  const fy=y+h*.80;
  // hull reflection shimmering below the waterline (seen in trophy/loupe)
  { const hrnd=seeded(scene*7+2);
    for(let i=0;i<9;i++){ const ry=fy+h*(.142+i*.013), rw=w*(.72-i*.045);
      c.strokeStyle=i%2?sc.roof:'#7a4a2c'; c.globalAlpha=.34-i*.03; c.lineWidth=3.4;
      c.beginPath(); c.moveTo(x+w*.5-rw/2+(hrnd()-.5)*14,ry);
      c.lineTo(x+w*.5+rw/2+(hrnd()-.5)*14,ry); c.stroke(); }
    c.globalAlpha=1; }
  // wake foam curling off bow and stern at the waterline
  c.strokeStyle='rgba(255,255,255,.7)'; c.lineWidth=2.6;
  [[.045,1],[.955,-1]].forEach(q=>{ for(let i=0;i<3;i++){
    c.beginPath(); c.ellipse(x+w*q[0],fy+h*(.055+i*.032),w*(.035+i*.02),4.5+i*1.6,0,
      q[1]>0?Math.PI*1.05:Math.PI*1.45,q[1]>0?Math.PI*1.95:Math.PI*2.35); c.stroke(); } });
  tri(c,x+w*.06,fy,x+w*.94,fy,x+w*.86,fy+h*.13,'#7a4a2c');
  tri(c,x+w*.06,fy,x+w*.14,fy+h*.13,x+w*.86,fy+h*.13,'#96603a');
  // hull planks: seams following the hull taper, knots, painted stripe
  c.save(); c.beginPath(); c.moveTo(x+w*.06,fy); c.lineTo(x+w*.94,fy);
  c.lineTo(x+w*.86,fy+h*.13); c.lineTo(x+w*.14,fy+h*.13); c.closePath(); c.clip();
  c.fillStyle='rgba(255,225,180,.16)'; c.fillRect(x+w*.06,fy,w*.44,h*.13);
  [.032,.064,.096].forEach(f=>{
    line(c,x+w*(.06+f*.62),fy+h*f,x+w*(.94-f*.62),fy+h*f,'rgba(58,34,16,.65)',2.6);
    line(c,x+w*(.06+f*.62),fy+h*f+2.6,x+w*(.94-f*.62),fy+h*f+2.6,'rgba(255,225,180,.3)',1.6); });
  for(let i=1;i<8;i++){ const vx=x+w*(.06+i*.11);
    line(c,vx,fy+4,vx+(i<4?7:-7),fy+h*.125,'rgba(58,34,16,.4)',2); }
  [[.22,.05],[.48,.085],[.70,.045],[.60,.105]].forEach(q=>{
    c.strokeStyle='rgba(58,34,16,.55)'; c.lineWidth=1.8;
    c.beginPath(); c.ellipse(x+w*q[0],fy+h*q[1],5,3.2,0,0,7); c.stroke();
    circ(c,x+w*q[0],fy+h*q[1],1.5,'rgba(58,34,16,.7)'); });
  c.fillStyle='#2e8a8a'; c.fillRect(x+w*.05,fy+3,w*.9,h*.016);
  c.fillStyle='#c23a3a'; c.fillRect(x+w*.05,fy+3+h*.016,w*.9,3);
  c.restore();
  ink(c,3); c.beginPath(); c.moveTo(x+w*.06,fy); c.lineTo(x+w*.94,fy);
  c.lineTo(x+w*.86,fy+h*.13); c.lineTo(x+w*.14,fy+h*.13); c.closePath(); c.stroke();
  // painted name on the bow flank + the boat's watching eye
  txt(c,'SAU 6',x+w*.415+1.6,fy+h*.066+1.6,Math.max(13,w*.033),'rgba(40,24,12,.85)','center',900);
  txt(c,'SAU 6',x+w*.415,fy+h*.066,Math.max(13,w*.033),'#fff6da','center',900);
  circ(c,x+w*.345,fy+h*.066,3.4,'#f2c84b'); circ(c,x+w*.485,fy+h*.066,3.4,'#f2c84b');
  { const ex=x+w*.815, ey=fy+h*.06, ew=w*.034;
    c.fillStyle='#f6f2e4'; c.beginPath(); c.ellipse(ex,ey,ew,ew*.52,0,0,7); c.fill();
    c.strokeStyle='#c23a3a'; c.lineWidth=3; c.stroke();
    circ(c,ex,ey,ew*.34,'#2c2018'); circ(c,ex+ew*.12,ey-ew*.14,ew*.11,'#ffffff'); }
  // deck planks with grain streaks and a shaded front edge
  c.fillStyle='#c89a62'; c.fillRect(x+w*.06,fy-8,w*.88,10);
  c.fillStyle='rgba(255,240,205,.5)'; c.fillRect(x+w*.06,fy-8,w*.88,3);
  c.fillStyle='rgba(90,60,30,.5)'; c.fillRect(x+w*.06,fy-1,w*.88,3);
  for(let i=1;i<9;i++) line(c,x+w*(.06+i*.098),fy-8,x+w*(.06+i*.098),fy+2,'rgba(90,60,30,.55)',2);
  { const drnd=seeded(scene*3+8); c.strokeStyle='rgba(120,84,44,.45)'; c.lineWidth=1.4;
    for(let i=0;i<14;i++){ const dx2=x+w*(.09+drnd()*.82), dy2=fy-6+drnd()*6;
      c.beginPath(); c.moveTo(dx2,dy2); c.lineTo(dx2+14+drnd()*22,dy2); c.stroke(); } }
  // canopy posts: wood grain + rope lashings top and bottom
  [.14,.86].forEach(f=>{
    const px2=x+w*f;
    line(c,px2,fy-6,px2,y+h*.26,'#6e4a2a',6.5);
    line(c,px2-1.6,fy-8,px2-1.6,y+h*.27,'rgba(255,230,190,.45)',1.8);
    [y+h*.285,fy-h*.075].forEach(ry=>{
      for(let i=0;i<4;i++) line(c,px2-4.5,ry+i*5,px2+4.5,ry+i*5-3,'#c8a468',2.6); }); });
  // palm-thatch canopy: layered leaf rows clipped to the roof triangle,
  // sun-side light, ridge caps, scalloped eave fringe with tassels
  tri(c,x+w*.08,y+h*.27,x+w*.92,y+h*.27,x+w*.50,y+h*.185,sc.roof);
  c.save(); c.beginPath(); c.moveTo(x+w*.08,y+h*.27); c.lineTo(x+w*.92,y+h*.27);
  c.lineTo(x+w*.50,y+h*.185); c.closePath(); c.clip();
  c.fillStyle='rgba(255,255,255,.30)';
  tri(c,x+w*(sc.sunX>=.5?.50:.08),y+h*.27,x+w*.50,y+h*.27,x+w*.50,y+h*.185,'rgba(255,255,255,.30)');
  c.fillStyle='rgba(40,20,10,.20)';
  tri(c,x+w*(sc.sunX>=.5?.08:.92),y+h*.27,x+w*.50,y+h*.27,x+w*.50,y+h*.185,'rgba(40,20,10,.20)');
  const trnd=seeded(scene*19+6);
  c.strokeStyle='rgba(70,34,20,.5)'; c.lineWidth=2;
  for(let r2=0;r2<5;r2++){ const ry=y+h*(.272-r2*.017), inset=w*(.02+r2*.075);
    c.beginPath(); c.moveTo(x+inset,ry);
    const n=Math.max(4,Math.round((w-inset*2)/26));
    for(let s2=0;s2<n;s2++) c.quadraticCurveTo(
      x+inset+(w-inset*2)*(s2+.5)/n, ry+6, x+inset+(w-inset*2)*(s2+1)/n, ry);
    c.stroke(); }
  c.lineWidth=1.7;
  for(let i=0;i<110;i++){ const lx=x+w*(.1+trnd()*.8), ly=y+h*(.2+trnd()*.065);
    c.strokeStyle=trnd()>.5?'rgba(70,34,20,.42)':'rgba(255,235,200,.34)';
    c.beginPath(); c.moveTo(lx,ly); c.lineTo(lx+(lx<x+w*.5?-9:9),ly+7); c.stroke(); }
  c.restore();
  ink(c,3); c.beginPath(); c.moveTo(x+w*.08,y+h*.27); c.lineTo(x+w*.92,y+h*.27);
  c.lineTo(x+w*.50,y+h*.185); c.closePath(); c.stroke();
  line(c,x+w*.08,y+h*.27,x+w*.50,y+h*.185,'rgba(70,34,20,.75)',4.5);
  line(c,x+w*.92,y+h*.27,x+w*.50,y+h*.185,'rgba(70,34,20,.75)',4.5);
  c.fillStyle=sc.roof;
  for(let i=0;i<16;i++){ const fx3=x+w*(.095+i*.054);
    c.beginPath(); c.arc(fx3,y+h*.27,w*.027,0,Math.PI); c.fill();
    ink(c,1.6); c.stroke(); }
  for(let i=0;i<8;i++){ const fx3=x+w*(.12+i*.108);
    line(c,fx3,y+h*.272,fx3,y+h*.272+11,'#f2c84b',2.4);
    circ(c,fx3,y+h*.272+13,2.6,'#c23a3a'); }
  if(sc.mood==='rain'||sc.mood==='storm'){ c.strokeStyle='rgba(230,240,250,.55)'; c.lineWidth=2;
    const rr2=seeded(99); for(let i=0;i<90;i++){ const rx=x+rr2()*w, ry=y+rr2()*h*.8;
      c.beginPath(); c.moveTo(rx,ry); c.lineTo(rx-6,ry+16); c.stroke(); } }
  if(sc.mood==='mist'){ c.fillStyle='rgba(255,255,255,.30)'; c.fillRect(x,y+h*.40,w,h*.16); }
  if(sc.mood==='wind'){ c.strokeStyle='rgba(255,255,255,.6)'; c.lineWidth=3;
    [.30,.38,.46].forEach(f=>{ c.beginPath(); c.moveTo(x+w*.06,y+h*f);
      c.quadraticCurveTo(x+w*.5,y+h*(f-.05),x+w*.94,y+h*f); c.stroke(); }); }
  // props, with this side's changes applied
  const byProp={}; changes.forEach(ch=>{ byProp[ch.propId]=ch; });
  const swapped={};
  changes.forEach(ch=>{ if(ch.kind==='SWAPPED'){ swapped[ch.propId]=ch.partnerId; swapped[ch.partnerId]=ch.propId; } });
  PROPS.forEach(p=>{
    let px=x+w*p.x, py=y+h*p.y, s=p.s*(w/620), col=p.c, flip=false, lit=false;
    const ch = side===1 ? byProp[p.id] : null;
    if(side===1 && swapped[p.id]){
      const q=PROPS.find(z=>z.id===swapped[p.id]); px=x+w*q.x; py=y+h*q.y;
    }
    if(ch){
      if(ch.kind==='VANISHED' && !blinkOff) return;
      if(ch.kind==='MOVED'){ px+=w*.13; py-=h*.055; }
      if(ch.kind==='RECOLOUR') col=p.c2;
      if(ch.kind==='GROWN') s*=1.75;
      if(ch.kind==='FLIPPED') flip=true;
      if(ch.kind==='LIT') lit=true;
    }
    drawProp(c,p,px,py,s,col,flip,lit);
  });
  drawPeople(c,x,y,w,h,sc.mood);
  // warm sun wash from the light side + soft corner vignette, then hand
  // grain. Same seed on both panels: texture must never fake a difference.
  const wash=c.createLinearGradient(x+(sc.sunX>=.5?w:0),y,x+(sc.sunX>=.5?0:w),y+h);
  wash.addColorStop(0,'rgba(255,222,150,.13)'); wash.addColorStop(.55,'rgba(255,222,150,0)');
  c.fillStyle=wash; c.fillRect(x,y,w,h);
  const vig=c.createRadialGradient(x+w/2,y+h/2,h*.42,x+w/2,y+h/2,h*.85);
  vig.addColorStop(0,'rgba(40,26,12,0)'); vig.addColorStop(1,'rgba(40,26,12,.14)');
  c.fillStyle=vig; c.fillRect(x,y,w,h);
  grain(c,x,y,w,h,scene*17+3,1150,.06);
  c.restore();
  c.strokeStyle='#3a2c1c'; c.lineWidth=4; rr(c,x,y,w,h,14); c.stroke();
}
function propPoint(p,x,y,w,h,changes,side){
  let px=x+w*p.x, py=y+h*p.y;
  if(side===1){ const ch=changes.find(z=>z.propId===p.id);
    if(ch&&ch.kind==='MOVED'){ px+=w*.13; py-=h*.055; }
    if(ch&&ch.kind==='SWAPPED'){ const q=PROPS.find(z=>z.id===ch.partnerId); px=x+w*q.x; py=y+h*q.y; } }
  return {x:px,y:py};
}
