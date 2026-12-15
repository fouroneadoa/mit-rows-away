// BANK THE POT — OR MIT ROWS AWAY : drawing, input, shot states.
'use strict';
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const W = 1280, H = 800;
const PANEL = { y: 78, h: 604, w: 616, lx: 16, rx: 648 };
const shot = parseInt(new URLSearchParams(location.search).get('shot') || '0', 10);
if (shot >= 1 && shot <= 4) applyShot(shot);
let mouse = { x: -99, y: -99 }, lastT = performance.now(), blinkHeld = false;
const BUTTONS = [
  { id:'bank', label:'BANK', x:806 }, { id:'wager', label:'WAGER x2', x:898 },
  { id:'freeze', label:'FREEZE 150', x:990 }, { id:'hint', label:'HINT 150', x:1082 },
  { id:'clue', label:'CLUE 80', x:1174 },
];
function fmtTime(s){ s = Math.max(0, Math.ceil(s)); return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0'); }
function pill(x,y,w,h,fill){ rr(ctx,x,y,w,h,9); ctx.fillStyle=fill; ctx.fill(); }
function drawHeader(){
  const sc = CROSSINGS[S.scene];
  ctx.fillStyle = '#173a4a'; ctx.fillRect(0,0,W,74);
  ctx.fillStyle = '#f2c84b'; ctx.fillRect(0,74,W,4);
  txt(ctx,'BANK THE POT — OR MIT ROWS AWAY',16,20,21,'#fff6da','left',900);
  txt(ctx,(S.scene+1)+'/12 · '+sc.name+' · '+sc.time,16,50,14,'#bfe3ea','left',700);
  txt(ctx,'FOUND '+S.found.length+'/8 BIG',468,20,20,'#ffffff','left',900);
  txt(ctx,'YOU '+S.found.length+' — MIT '+S.mit.length+' · LEFT '+leftCount()+' · first to '+(S.scene>=2?6:5),468,50,15,'#ffd98a','left',800);
  BUTTONS.forEach(b=>{
    const hot = (b.id==='wager'&&S.wager)||(b.id==='freeze'&&S.frozen>0);
    pill(b.x,10,86,54,hot?'#e86a2e':b.id==='bank'?'#2e9e6e':'#24586e');
    ctx.strokeStyle='#f2c84b'; ctx.lineWidth=2; rr(ctx,b.x,10,86,54,9); ctx.stroke();
    const sub = b.id==='bank' ? '+'+S.pot : b.id==='wager' ? 'next +'+((S.lastFind||200)*2)
      : b.id==='freeze' ? (S.frozen>0?Math.ceil(S.frozen)+'s':'F key')
      : b.id==='hint' ? 'H key' : 'C key';
    txt(ctx,b.label,b.x+43,27,14,'#ffffff','center',900);
    txt(ctx,sub,b.x+43,48,14,'#fff2cc','center',800);
  });
}
function drawStats(){
  // Equation strip inside the top of the gap between headline and panels is
  // folded into panel labels; the priced decision lives on the panels.
}
function panelLabel(x,label,col){
  pill(x+12,PANEL.y+10,300,34,'rgba(18,42,54,.88)');
  txt(ctx,label,x+24,PANEL.y+27,18,col,'left',900);
}
function drawRings(x,side){
  const chs = bigChanges();
  S.found.forEach((id,i)=>{
    const ch = chs.find(z=>z.id===id); if(!ch) return;
    const p = PROPS.find(z=>z.id===ch.propId);
    const pt = propPoint(p,x,PANEL.y,PANEL.w,PANEL.h,chs,side);
    ctx.strokeStyle='#ffd94e'; ctx.lineWidth=6;
    ctx.beginPath(); ctx.arc(pt.x,pt.y,42,0,7); ctx.stroke();
    ctx.strokeStyle='#173a4a'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(pt.x,pt.y,46,0,7); ctx.stroke();
    circ(ctx,pt.x-38,pt.y-38,16,'#e86a2e');
    txt(ctx,String(i+1),pt.x-38,pt.y-37,18,'#ffffff','center',900);
    const price = shot===1||shot===2 ? 200*(i+1) : (i===S.found.length-1?S.lastFind:200*(i+1));
    const tx=Math.min(pt.x+16,x+PANEL.w-132); pill(tx,pt.y+30,124,26,'rgba(18,42,54,.92)');
    txt(ctx,'+'+price+' '+ch.kind,tx+8,pt.y+43,13,'#ffd98a','left',900);
  });
  S.mit.forEach(id=>{
    const ch = chs.find(z=>z.id===id); if(!ch) return;
    const p = PROPS.find(z=>z.id===ch.propId);
    const pt = propPoint(p,x,PANEL.y,PANEL.w,PANEL.h,chs,side);
    ctx.strokeStyle='#5ab4e8'; ctx.lineWidth=5; ctx.setLineDash([10,7]);
    ctx.beginPath(); ctx.arc(pt.x,pt.y,40,0,7); ctx.stroke(); ctx.setLineDash([]);
    circ(ctx,pt.x+36,pt.y-36,15,'#2e7ab8');
    txt(ctx,'M',pt.x+36,pt.y-35,15,'#ffffff','center',900);
  });
  if (S.hintId){
    const ch = chs.find(z=>z.id===S.hintId);
    if (ch){ const p=PROPS.find(z=>z.id===ch.propId);
      const pt=propPoint(p,x,PANEL.y,PANEL.w,PANEL.h,chs,side);
      const ph=((performance.now()-S.hintAt)/700)%1;
      [0,.33,.66].forEach(off=>{ const r=18+((ph+off)%1)*70;
        ctx.strokeStyle='rgba(255,217,78,'+(1-(ph+off)%1)+')'; ctx.lineWidth=5;
        ctx.beginPath(); ctx.arc(pt.x,pt.y,r,0,7); ctx.stroke(); }); }
  }
}
function drawDecisionBar(){
  // Priced decision, readable at 300px: pot equation + both futures.
  const y = PANEL.y + PANEL.h - 58;
  pill(28,y,592,46,'rgba(18,42,54,.94)');
  const eq = S.streak>0 ? Array.from({length:S.streak},(_,i)=>200*(i+1)).join('+') : '0';
  txt(ctx,'UNBANKED POT '+S.pot+' = '+eq,40,y+15,17,'#ffd94e','left',900);
  txt(ctx,'streak x'+S.streak+' · last +'+S.lastFind+' · BANKED '+S.banked,40,y+35,14,'#bfe3ea','left',800);
  pill(660,y,592,46,'rgba(58,32,18,.94)');
  const mitTxt = S.frozen>0 ? 'MIT FROZEN '+Math.ceil(S.frozen)+'s' : 'MIT CLAIMS IN '+Math.ceil(S.mitIn)+'s';
  txt(ctx,mitTxt+' · TIME '+fmtTime(S.time),672,y+15,17,S.time<60?'#ff8a7a':'#ffd98a','left',900);
  txt(ctx,'wrong: pot '+S.pot+' -> '+Math.floor(S.pot/2)+', Mit '+S.mit.length+' -> '+(S.mit.length+1)
    +' · WAGER x2 next +'+((S.lastFind||200)*2)+' = '+(S.lastFind||200)+'x2',672,y+35,14,'#ffe4c4','left',800);
}
function kindChips(){
  const chs=bigChanges(), counts={};
  chs.forEach(ch=>{ counts[ch.kind]=counts[ch.kind]||{f:0,t:0}; counts[ch.kind].t++;
    if(S.found.includes(ch.id)) counts[ch.kind].f++; });
  let x=16; const y=690;
  Object.keys(counts).forEach(k=>{
    const label=k+' '+counts[k].f+'/'+counts[k].t, w=label.length*8.4+22;
    pill(x,y,w,26,counts[k].f===counts[k].t?'#2e9e6e':'#24586e');
    txt(ctx,label,x+w/2,y+13,14,'#ffffff','center',900); x+=w+8;
  });
  txt(ctx,S.msg,16,730,16,'#173a4a','left',800);
  // SPOTTED log: 4 entries, two columns.
  S.log.slice(0,4).forEach((s,i)=>{
    const lx=16+Math.floor(i/2)*632, ly=750+(i%2)*18;
    txt(ctx,'SPOTTED '+(i+1)+': '+s.slice(0,62),lx,ly,13,'#4a3a28','left',700);
  });
}
function drawTrophy(){
  ctx.fillStyle='#173a4a'; ctx.fillRect(0,0,W,H);
  txt(ctx,'THE LONG DUSK — YOU ROW HOME RICH',W/2,42,34,'#fff6da','center',900);
  [0,1,2].forEach(i=>{
    const x=36+i*420;
    drawScene(ctx,x,72,396,300,i,1,CATALOGUE[i].filter(z=>z.big),false);
    pill(x+12,332,372,30,'rgba(18,42,54,.9)');
    txt(ctx,CROSSINGS[i].name+' · '+CROSSINGS[i].time,x+198,347,15,'#ffd98a','center',800);
  });
  const lines=[
    ['Banked crossings (12/12)','12,480'],['Final pot banked','+ 3,200'],
    ['Hints used','- 450'],['Freeze used','- 300'],['Clues used','- 160'],
    ['Time bonus','+ 730']];
  lines.forEach((l,i)=>{
    txt(ctx,l[0],300,420+i*34,20,'#bfe3ea','left',800);
    txt(ctx,l[1],760,420+i*34,20,'#ffffff','right',900);
  });
  ctx.strokeStyle='#f2c84b'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(300,622); ctx.lineTo(760,622); ctx.stroke();
  txt(ctx,'TOTAL  12,480+3,200-450-300-160+730 = 15,500',530,648,23,'#ffd94e','center',900);
  circ(ctx,980,520,86,'#f2c84b'); circ(ctx,980,520,72,'#e86a2e');
  txt(ctx,'S',980,512,84,'#ffffff','center',900);
  txt(ctx,'GRADE',980,622,18,'#ffd98a','center',900);
  txt(ctx,'Memories 48/48 · YOU 61 — MIT 35 claims',530,688,20,'#ffffff','center',900);
  txt(ctx,'12 crossings - 144 changes (48+48+48) - 7 kinds - 8 tools - 48 memories',W/2,772,16,'#bfe3ea','center',800);
}
function draw(){
  ctx.fillStyle='#f2e4c4'; ctx.fillRect(0,0,W,H);
  if (S.trophy){ drawTrophy(); return; }
  drawHeader();
  const chs=bigChanges();
  const blinkOff = (S.blink>0||blinkHeld) && (Math.floor(performance.now()/260)%2===0);
  drawScene(ctx,PANEL.lx,PANEL.y,PANEL.w,PANEL.h,S.scene,0,chs,false);
  drawScene(ctx,PANEL.rx,PANEL.y,PANEL.w,PANEL.h,S.scene,1,chs,blinkOff);
  panelLabel(PANEL.lx,'ORIGINAL','#ffffff');
  panelLabel(PANEL.rx,'WITH 8 BIG CHANGES','#ffd94e');
  drawRings(PANEL.lx,0); drawRings(PANEL.rx,1);
  drawDecisionBar();
  if (S.blink>0||blinkHeld){
    pill(824,686,440,34,'rgba(18,42,54,.96)');
    txt(ctx,'BLINK! MEMORIZE',836,703,15,'#ffd94e','left',900);
    ctx.fillStyle='#24586e'; ctx.fillRect(972,698,276,10);
    ctx.fillStyle='#ffd94e'; ctx.fillRect(972,698,276*Math.max(0,S.memorize||.5),10);
  }
  if (S.clue) { pill(448,PANEL.y+100,384,30,'rgba(18,42,54,.9)');
    txt(ctx,S.clue,640,PANEL.y+115,15,'#bfe3ea','center',800); }
  // twin cursor: mirror ring on the other panel
  if (mouse.x>0){
    const inL = mouse.x<PANEL.lx+PANEL.w, inR = mouse.x>PANEL.rx;
    if ((inL||inR) && mouse.y>PANEL.y && mouse.y<PANEL.y+PANEL.h){
      const mx = inL ? mouse.x+(PANEL.rx-PANEL.lx) : mouse.x-(PANEL.rx-PANEL.lx);
      ctx.strokeStyle='rgba(255,217,78,.9)'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(mx,mouse.y,20,0,7); ctx.stroke();
      ctx.beginPath(); ctx.arc(mouse.x,mouse.y,20,0,7); ctx.stroke();
    }
  }
  if (S.loupe && mouse.x>0){
    ctx.save(); ctx.beginPath(); ctx.arc(mouse.x,mouse.y,86,0,7); ctx.clip();
    ctx.translate(mouse.x,mouse.y); ctx.scale(2,2); ctx.translate(-mouse.x,-mouse.y);
    const side = mouse.x>PANEL.rx?1:0, px = side?PANEL.rx:PANEL.lx;
    drawScene(ctx,px,PANEL.y,PANEL.w,PANEL.h,S.scene,side,chs,false);
    ctx.restore();
    ctx.strokeStyle='#173a4a'; ctx.lineWidth=5;
    ctx.beginPath(); ctx.arc(mouse.x,mouse.y,86,0,7); ctx.stroke();
  }
  if (S.wrongAt && performance.now()-S.wrongAt.t<900){
    const a=S.wrongAt; line(ctx,a.x-20,a.y-20,a.x+20,a.y+20,'#e83a2e',8);
    line(ctx,a.x+20,a.y-20,a.x-20,a.y+20,'#e83a2e',8);
  }
  if (S.paused){ ctx.fillStyle='rgba(18,42,54,.72)'; ctx.fillRect(0,0,W,H);
    txt(ctx,'PAUSED — press P',W/2,H/2,40,'#ffffff','center',900); }
  kindChips();
  ctx.fillStyle='#173a4a'; ctx.fillRect(0,776,W,24);
  txt(ctx,'12 crossings - 144 changes (48 EASY+48 MED+48 HARD) - 7 kinds - 8 tools - 48 memories · B blink -2s · H hint · F freeze · W wager · L loupe · K bank · N next',
    W/2,788,13,'#bfe3ea','center',700);
  document.getElementById('status').textContent = S.msg;
}
function frame(now){
  const dt=Math.min(.05,(now-lastT)/1000); lastT=now;
  if(!shot){ tick(dt); if(S.blink>0)S.memorize=Math.max(0,S.blink/1.6); }
  draw(); requestAnimationFrame(frame);
}
function toLogical(e){
  const r=cv.getBoundingClientRect();
  return { x:(e.clientX-r.left)*W/r.width, y:(e.clientY-r.top)*H/r.height };
}
cv.addEventListener('mousemove',e=>{ mouse=toLogical(e); });
cv.addEventListener('click',e=>{
  const m=toLogical(e); S.started=true;
  const b=BUTTONS.find(z=>m.x>=z.x&&m.x<=z.x+86&&m.y>=10&&m.y<=64);
  if(b){ ({bank:bankPot,wager:armWager,freeze:freezeMit,hint:hint,clue:clue})[b.id](); return; }
  const side = m.x>=PANEL.rx&&m.x<=PANEL.rx+PANEL.w ? 1
    : m.x>=PANEL.lx&&m.x<=PANEL.lx+PANEL.w ? 0 : -1;
  if(side<0||m.y<PANEL.y||m.y>PANEL.y+PANEL.h) return;
  const px=side?PANEL.rx:PANEL.lx, chs=bigChanges();
  let best=null,bd=52;
  chs.forEach(ch=>{ const p=PROPS.find(z=>z.id===ch.propId);
    const pt=propPoint(p,px,PANEL.y,PANEL.w,PANEL.h,chs,side);
    const d=Math.hypot(m.x-pt.x,m.y-pt.y); if(d<bd){bd=d;best=ch;} });
  if(best&&(S.found.includes(best.id)||S.mit.includes(best.id))){ S.msg='Already claimed: '+best.name; return; }
  if(!best) S.wrongAt={x:m.x,y:m.y,t:performance.now()};
  tryClick(best);
});
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase(); S.started=true;
  if(k==='b'&&!e.repeat){ blinkHeld=true; S.blink=1.6; S.memorize=1; S.time=Math.max(0,S.time-2);
    S.msg='BLINK -2s: memorize what flashes on the right.'; sfx.tool(); }
  else if(k==='h')hint(); else if(k==='f')freezeMit(); else if(k==='w')armWager();
  else if(k==='c')clue(); else if(k==='k'||k==='enter')bankPot();
  else if(k==='l')S.loupe=!S.loupe; else if(k==='p')S.paused=!S.paused;
  else if(k==='m')muted=!muted; else if(k==='n'&&S.over)nextCrossing();
  else if(k==='r'){ const sc=S.scene,bk=S.banked; S=freshState(sc); S.banked=bk; }
  else if(k>='1'&&k<='9'){ const n=+k-1; if(n<S.unlocked&&n<12){ const bk=S.banked; S=freshState(n); S.banked=bk; } }
});
addEventListener('keyup',e=>{ if(e.key.toLowerCase()==='b')blinkHeld=false; });
function fit(){
  const s=Math.min(innerWidth/W,innerHeight/H);
  cv.style.width=(W*s)+'px'; cv.style.height=(H*s)+'px';
}
addEventListener('resize',fit); fit();
requestAnimationFrame(frame);
