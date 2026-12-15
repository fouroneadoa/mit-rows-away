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
function drawProp(c,p,px,py,s,col,flip,lit){
  const u=s/50; c.save(); c.translate(px,py); if(flip)c.scale(-1,1);
  // short noon shadow, one direction for every object
  c.fillStyle='rgba(40,30,10,.28)'; c.beginPath(); c.ellipse(4*u,26*u,24*u,6*u,0,0,7); c.fill();
  if(lit){ const g=c.createRadialGradient(0,0,2,0,0,52*u); g.addColorStop(0,'rgba(255,226,130,.98)'); g.addColorStop(1,'rgba(255,226,130,0)'); c.fillStyle=g; c.beginPath(); c.arc(0,0,52*u,0,7); c.fill(); c.strokeStyle='#ffd94e'; c.lineWidth=4*u; for(let a=0;a<8;a++){ const an=a*Math.PI/4; c.beginPath(); c.moveTo(Math.cos(an)*48*u,Math.sin(an)*48*u); c.lineTo(Math.cos(an)*64*u,Math.sin(an)*64*u); c.stroke(); } }
  switch(p.id){
    case 'lantern': line(c,0,-30*u,0,-18*u,'#5a4028',3*u); circ(c,0,0,20*u,col);
      c.strokeStyle='rgba(0,0,0,.25)'; c.lineWidth=2*u;
      [-12,0,12].forEach(dx=>{c.beginPath();c.ellipse(dx*u,0,7*u,20*u,0,0,7);c.stroke();});
      c.fillStyle='#f2c84b'; c.fillRect(-8*u,-23*u,16*u,6*u); c.fillRect(-8*u,17*u,16*u,6*u);
      line(c,0,23*u,0,32*u,'#f2c84b',3*u); break;
    case 'flag': line(c,0,-28*u,0,28*u,'#6e4a2a',4*u);
      tri(c,0,-28*u,34*u,-18*u,0,-8*u,col); tri(c,0,-18*u,34*u,-18*u,0,-8*u,'#f6f2e4'); break;
    case 'basket': tri(c,-24*u,-4*u,24*u,-4*u,16*u,24*u,'#b8843e'); tri(c,-24*u,-4*u,-16*u,24*u,16*u,24*u,'#9c6e32');
      circ(c,-12*u,-10*u,11*u,col); circ(c,4*u,-14*u,12*u,col); circ(c,16*u,-8*u,10*u,'#f2c84b');
      line(c,-12*u,-20*u,-8*u,-28*u,'#4a7a3a',3*u); break;
    case 'umbrella': line(c,0,-6*u,0,30*u,'#5a4028',4*u);
      c.fillStyle=col; c.beginPath(); c.arc(0,-4*u,34*u,Math.PI,0); c.closePath(); c.fill();
      c.fillStyle='rgba(255,255,255,.45)'; c.beginPath(); c.arc(0,-4*u,34*u,Math.PI,Math.PI*1.5); c.lineTo(0,-4*u); c.fill();
      circ(c,0,-38*u,4*u,'#f2c84b'); break;
    case 'crate': c.fillStyle=col; c.fillRect(-26*u,-14*u,52*u,34*u);
      c.strokeStyle='#5f4526'; c.lineWidth=3*u; c.strokeRect(-26*u,-14*u,52*u,34*u);
      line(c,-26*u,-2*u,26*u,-2*u,'#5f4526',3*u);
      circ(c,-10*u,-20*u,9*u,'#9ec8d8'); circ(c,10*u,-20*u,9*u,'#7ab4c8'); tri(c,-19*u,-20*u,-27*u,-26*u,-27*u,-14*u,'#7ab4c8'); break;
    case 'buoy': tri(c,-18*u,20*u,18*u,20*u,8*u,-24*u,col); c.fillStyle='#f6f2e4'; c.fillRect(-12*u,-2*u,24*u,9*u);
      circ(c,0,-28*u,6*u,'#f2c84b'); c.strokeStyle='rgba(255,255,255,.7)'; c.lineWidth=2.5*u;
      c.beginPath(); c.ellipse(0,24*u,30*u,7*u,0,0,7); c.stroke(); break;
    case 'duck': c.fillStyle=col; c.beginPath(); c.ellipse(0,8*u,26*u,15*u,0,0,7); c.fill();
      circ(c,20*u,-8*u,11*u,col); tri(c,29*u,-10*u,42*u,-5*u,29*u,-2*u,'#f28c2e');
      circ(c,23*u,-11*u,2.6*u,'#222'); tri(c,-24*u,2*u,-36*u,-8*u,-20*u,12*u,col);
      c.strokeStyle='rgba(255,255,255,.65)'; c.lineWidth=2.5*u; c.beginPath(); c.ellipse(0,24*u,34*u,7*u,0,0,7); c.stroke(); break;
    case 'kite': tri(c,0,-30*u,24*u,0,0,30*u,col); tri(c,0,-30*u,-24*u,0,0,30*u,'#f2e4c4');
      line(c,0,30*u,-8*u,48*u,'#444',2*u); circ(c,-4*u,38*u,4*u,'#e84a3a'); circ(c,-8*u,47*u,4*u,'#2e9e6e'); break;
    case 'teapot': circ(c,0,4*u,19*u,col); tri(c,16*u,-2*u,34*u,-12*u,20*u,8*u,col);
      c.strokeStyle=col; c.lineWidth=5*u; c.beginPath(); c.arc(-20*u,2*u,10*u,1.2,4.6); c.stroke();
      c.fillStyle='#f2c84b'; c.fillRect(-9*u,-19*u,18*u,6*u); circ(c,0,-22*u,4*u,'#f2c84b'); break;
    case 'flowers': tri(c,-16*u,2*u,16*u,2*u,11*u,26*u,'#b85a38'); tri(c,-16*u,2*u,-11*u,26*u,11*u,26*u,'#9c4a2e');
      [[-14,-14],[0,-22],[14,-14],[-7,-6],[8,-7]].forEach(q=>{circ(c,q[0]*u,q[1]*u,9*u,col);circ(c,q[0]*u,q[1]*u,3.5*u,'#fff2cc');});
      line(c,0,2*u,0,-12*u,'#4a7a3a',3*u); break;
    case 'sign': line(c,0,-4*u,0,30*u,'#6e4a2a',5*u); rr(c,-30*u,-30*u,60*u,30*u,5*u); c.fillStyle=col; c.fill();
      c.strokeStyle='#6e4a2a'; c.lineWidth=3*u; c.stroke();
      txt(c,'FERRY',0,-15*u,15*u,'#7a3a22','center',900); break;
    case 'coil': c.strokeStyle=col; [22,15,8].forEach(r=>{c.lineWidth=6*u;c.beginPath();c.ellipse(0,8*u,r*u,r*.55*u,0,0,7);c.stroke();});
      line(c,20*u,14*u,34*u,26*u,col,5*u); break;
    case 'catbowl': c.fillStyle=col; c.beginPath(); c.arc(0,-4*u,24*u,0,Math.PI); c.closePath(); c.fill();
      c.fillStyle='#f6e8d8'; c.beginPath(); c.ellipse(0,-4*u,24*u,6*u,0,0,7); c.fill();
      circ(c,-8*u,-8*u,5*u,'#c88a5a'); circ(c,6*u,-8*u,5*u,'#c88a5a'); break;
    case 'hat': tri(c,-30*u,10*u,30*u,10*u,0,-20*u,col); c.strokeStyle='rgba(120,90,40,.5)'; c.lineWidth=2*u;
      line(c,-18*u,10*u,0,-20*u,'rgba(120,90,40,.5)',2*u); line(c,18*u,10*u,0,-20*u,'rgba(120,90,40,.5)',2*u);
      c.fillStyle='#c23a3a'; c.fillRect(-30*u,8*u,60*u,5*u); break;
  }
  c.restore();
}
function drawPeople(c,x,y,w,h,mood){
  const u=w/620;
  // Ba Sau: conical hat, teal ao ba ba, oar. Centre-left of ferry.
  const bx=x+w*.40, by=y+h*.60;
  c.fillStyle='rgba(40,30,10,.3)'; c.beginPath(); c.ellipse(bx+6*u,by+78*u,34*u,8*u,0,0,7); c.fill();
  tri(c,bx-20*u,by+76*u,bx+20*u,by+76*u,bx+12*u,by+18*u,'#2e6e6a');
  tri(c,bx-20*u,by+76*u,bx-12*u,by+18*u,bx+12*u,by+18*u,'#37908a');
  circ(c,bx,by,15*u,'#e8b48c'); tri(c,bx-34*u,by-8*u,bx+34*u,by-8*u,bx,by-34*u,'#ecd9a8');
  c.fillStyle='#c23a3a'; c.fillRect(bx-34*u,by-11*u,68*u,5*u);
  line(c,bx+12*u,by+30*u,bx+52*u,by+66*u,'#e8b48c',9*u);
  line(c,bx+40*u,by+52*u,bx+86*u,by+104*u,'#7a5230',6*u);
  txt(c,'Ba Sau',bx,by+94*u,15*u,'#ffffff','center',900);
  // Mit: kid with cap, pointing, centre-right.
  const mx=x+w*.585, my=y+h*.635;
  c.fillStyle='rgba(40,30,10,.3)'; c.beginPath(); c.ellipse(mx+5*u,my+58*u,26*u,7*u,0,0,7); c.fill();
  tri(c,mx-15*u,my+56*u,mx+15*u,my+56*u,mx+10*u,my+14*u,'#e86a2e');
  tri(c,mx-15*u,my+56*u,mx-10*u,my+14*u,mx+10*u,my+14*u,'#f2823e');
  circ(c,mx,my,13*u,'#f0c096'); c.fillStyle='#2e7ab8'; c.beginPath(); c.arc(mx,my-4*u,14*u,Math.PI,0); c.fill();
  c.fillRect(mx+8*u,my-8*u,18*u,5*u);
  line(c,mx-10*u,my+24*u,mx-38*u,my+6*u,'#f0c096',8*u);
  txt(c,'Mit',mx,my+72*u,15*u,'#ffffff','center',900);
  // Mun the black cat between them.
  const cx=x+w*.50, cy=y+h*.735;
  c.fillStyle='rgba(40,30,10,.3)'; c.beginPath(); c.ellipse(cx+4*u,cy+16*u,22*u,5*u,0,0,7); c.fill();
  c.fillStyle='#2c2c34'; c.beginPath(); c.ellipse(cx,cy+6*u,20*u,12*u,0,0,7); c.fill();
  circ(c,cx+16*u,cy-6*u,10*u,'#2c2c34');
  tri(c,cx+8*u,cy-13*u,cx+11*u,cy-24*u,cx+15*u,cy-13*u,'#2c2c34');
  tri(c,cx+18*u,cy-13*u,cx+22*u,cy-24*u,cx+25*u,cy-12*u,'#2c2c34');
  circ(c,cx+19*u,cy-7*u,2.2*u,'#ffd94e');
  c.strokeStyle='#2c2c34'; c.lineWidth=5*u; c.beginPath(); c.moveTo(cx-18*u,cy+8*u); c.quadraticCurveTo(cx-32*u,cy-8*u,cx-26*u,cy-20*u); c.stroke();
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
  // clouds (far layer)
  c.fillStyle='rgba(255,255,255,.85)';
  [[.18,.12,1],[.62,.09,.8],[.86,.20,.65]].forEach(q=>{
    const cx=x+w*q[0], cy=y+h*q[1], s=w*.05*q[2];
    c.beginPath(); c.ellipse(cx,cy,s*1.7,s*.55,0,0,7); c.ellipse(cx+s,cy+s*.15,s*1.1,s*.42,0,0,7); c.fill(); });
  // far bank: tree line + houses (atmospheric, paler)
  c.fillStyle=sc.bank; c.globalAlpha=.75;
  c.beginPath(); c.moveTo(x,y+h*.50);
  for(let i=0;i<=12;i++) c.lineTo(x+w*i/12, y+h*(.44+((i*37)%5)*.012));
  c.lineTo(x+w,y+h*.54); c.lineTo(x,y+h*.54); c.fill(); c.globalAlpha=1;
  [[.10,.40],[.30,.42],[.72,.41],[.90,.43]].forEach(q=>{
    const hx=x+w*q[0], hy=y+h*q[1], hw=w*.11, hh=h*.075;
    c.fillStyle='#f2e2c4'; c.fillRect(hx,hy,hw,hh);
    tri(c,hx-4,hy,hx+hw+4,hy,hx+hw/2,hy-hh*.8,sc.roof);
    c.fillStyle='#5a4632'; c.fillRect(hx+hw*.4,hy+hh*.35,hw*.2,hh*.65); });
  // river (mid layer) with sun glitter path
  const rg=c.createLinearGradient(x,y+h*.52,x,y+h);
  rg.addColorStop(0,sc.river[0]); rg.addColorStop(1,sc.river[1]);
  c.fillStyle=rg; c.fillRect(x,y+h*.52,w,h*.48);
  const rnd=seeded(scene*31+5);
  for(let i=0;i<130;i++){
    const gx=x+w*(sc.sunX+(rnd()-.5)*.55), gy=y+h*(.55+rnd()*.42);
    c.strokeStyle='rgba(255,246,200,'+(0.25+rnd()*.55)+')'; c.lineWidth=2;
    c.beginPath(); c.moveTo(gx,gy); c.lineTo(gx+8+rnd()*20,gy); c.stroke(); }
  c.strokeStyle='rgba(255,255,255,.35)'; c.lineWidth=2;
  for(let i=0;i<26;i++){ const wy=y+h*(.56+rnd()*.4), wx=x+rnd()*w;
    c.beginPath(); c.moveTo(wx,wy); c.quadraticCurveTo(wx+16,wy-4,wx+34,wy); c.stroke(); }
  // ferry hull + deck (near layer)
  const fy=y+h*.80;
  tri(c,x+w*.06,fy,x+w*.94,fy,x+w*.86,fy+h*.13,'#7a4a2c');
  tri(c,x+w*.06,fy,x+w*.14,fy+h*.13,x+w*.86,fy+h*.13,'#96603a');
  c.fillStyle='#c89a62'; c.fillRect(x+w*.06,fy-8,w*.88,10);
  c.strokeStyle='rgba(90,60,30,.55)'; c.lineWidth=2;
  for(let i=1;i<9;i++) line(c,x+w*(.06+i*.098),fy-8,x+w*(.06+i*.098),fy+2,'rgba(90,60,30,.55)',2);
  // canopy posts + roof stripe
  line(c,x+w*.14,fy-6,x+w*.14,y+h*.26,'#6e4a2a',6); line(c,x+w*.86,fy-6,x+w*.86,y+h*.26,'#6e4a2a',6);
  tri(c,x+w*.08,y+h*.27,x+w*.92,y+h*.27,x+w*.50,y+h*.185,sc.roof);
  c.fillStyle='rgba(255,255,255,.35)'; tri(c,x+w*.08,y+h*.27,x+w*.50,y+h*.27,x+w*.50,y+h*.185,'rgba(255,255,255,.35)');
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
  grain(c,x,y,w,h,scene*17+side,700,.05);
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
