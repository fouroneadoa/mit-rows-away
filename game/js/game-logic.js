// Core priced decision IS the loop:
// Mit claims the easiest change every 20s. A wrong click lets Mit claim at
// once AND halves the unbanked pot. Each find grows the streak; BANK the pot
// safe or PUSH for more. WAGER x2 doubles the next find, a miss costs 2.
'use strict';
function freshState(scene){
  return { scene: scene||0, found:[], mit:[], streak:0, pot:0, banked:4740,
    time:120, mitIn:20, frozen:0, wager:false, hintId:null, clue:'',
    log:[], msg:'Click a change on either picture. Bank before Mit rows away!',
    over:false, trophy:false, blink:0, memorize:0, sonar:0, loupe:false,
    wrongAt:null, hintAt:0, unlocked:1, totalHints:0, totalFreeze:0, totalClue:0,
    crossingsBanked:0, lastFind:0, paused:false, started:false };
}
let S = freshState(0);
function bigChanges(){ return CATALOGUE[S.scene].filter(ch => ch.big); }
function leftCount(){ return 8 - S.found.length - S.mit.length; }
function nextPrice(){ if (S.wager) return (S.lastFind || 200) * 2; return 200 * (S.streak + 1); }
function claimByMit(n, why){
  for (let i = 0; i < n; i++){
    const rest = bigChanges().filter(ch => !S.found.includes(ch.id) && !S.mit.includes(ch.id));
    if (!rest.length) break;
    const easy = rest.find(ch => ch.tier === 'EASY') || rest[0];
    S.mit.push(easy.id);
    S.log.unshift('Mit claimed: ' + easy.name + ' (' + easy.kind + ')');
  }
  S.mitIn = 20; sfx.mit();
  S.msg = why + ' Mit has ' + S.mit.length + ' - first to 5 claims wins the crossing.';
  checkCrossingEnd();
}
function tryClick(ch){
  if (S.over || S.trophy || S.paused) return;
  S.started = true;
  if (ch && !S.found.includes(ch.id) && !S.mit.includes(ch.id)){
    S.found.push(ch.id); S.streak++;
    const price = S.wager ? (S.lastFind || 200) * 2 : 200 * S.streak;
    S.pot += price; S.lastFind = price; S.wager = false; S.hintId = null;
    S.log.unshift('+' + price + ' ' + ch.name + ' - ' + ch.story);
    S.msg = 'Found it: ' + ch.story + '. BANK +' + S.pot + ' or PUSH streak x' + S.streak + '?';
    sfx.find(S.streak); checkCrossingEnd();
  } else if (!ch) {
    const before = S.pot; S.pot = Math.floor(S.pot / 2); S.streak = 0;
    const wasWager = S.wager; S.wager = false;
    S.msg = 'Wrong! Pot ' + before + ' -> ' + S.pot + ' and Mit claims ' + (wasWager ? '2' : '1') + ' now.';
    sfx.wrong(); claimByMit(wasWager ? 2 : 1, 'Wrong click.');
  }
}
function bankPot(){
  if (S.pot <= 0 || S.over) { S.msg = 'Nothing to bank yet - find a change first.'; return; }
  S.banked += S.pot; S.crossingsBanked += S.pot;
  S.msg = 'Banked +' + S.pot + '. Safe. Streak resets, pot starts again.';
  S.log.unshift('BANKED +' + S.pot + ' (total ' + S.banked + ')');
  S.pot = 0; S.streak = 0; S.wager = false; sfx.bank();
}
function armWager(){
  if (S.wager) { S.msg = 'Wager already armed: next find pays x2, a miss gives Mit 2.'; return; }
  S.wager = true; S.msg = 'WAGER x2 armed: next find pays ' + nextPrice() + ', a miss gives Mit 2 claims.';
  sfx.tool();
}
function freezeMit(){
  if (S.banked < 150) { S.msg = 'FREEZE costs 150 banked - bank a pot first.'; return; }
  S.banked -= 150; S.totalFreeze += 150; S.frozen = 20;
  S.msg = 'FREEZE -150: Mit stands still for 20s. Push the streak!'; sfx.tool();
}
function hint(){
  const rest = bigChanges().filter(ch => !S.found.includes(ch.id) && !S.mit.includes(ch.id));
  if (!rest.length || S.banked < 150) { S.msg = 'HINT costs 150 banked.'; return; }
  S.banked -= 150; S.totalHints += 150; S.hintId = rest[0].id; S.hintAt = performance.now(); S.sonar = 1;
  S.msg = 'HINT -150: follow the gold sonar ring.'; sfx.tool();
}
function clue(){
  const rest = bigChanges().filter(ch => !S.found.includes(ch.id) && !S.mit.includes(ch.id));
  if (!rest.length || S.banked < 80) { S.msg = 'CLUE costs 80 banked.'; return; }
  S.banked -= 80; S.totalClue += 80;
  S.clue = 'CLUE: one left is ' + rest[0].kind + ' / ' + rest[0].tier + ' tier';
  S.msg = S.clue + ' (-80).'; sfx.tool();
}
function checkCrossingEnd(){
  const target = S.scene >= 2 ? 6 : 5;
  if (S.found.length >= target || S.mit.length >= target || leftCount() <= 0){
    S.over = true;
    const won = S.found.length > S.mit.length;
    S.msg = (won ? 'You win crossing ' + (S.scene + 1) + ' ' : 'Mit wins crossing ' + (S.scene + 1) + ' ')
      + S.found.length + '-' + S.mit.length + '. Bank the pot, then press N for the next crossing.';
    if (won) { S.unlocked = Math.max(S.unlocked, S.scene + 2); sfx.win(); }
    if (S.scene >= 11) S.trophy = true;
  }
}
function nextCrossing(){
  if (S.scene >= 11) { S.trophy = true; return; }
  const keep = { banked:S.banked, unlocked:S.unlocked, totalHints:S.totalHints,
    totalFreeze:S.totalFreeze, totalClue:S.totalClue, crossingsBanked:S.crossingsBanked };
  S = Object.assign(freshState(S.scene + 1), keep);
  S.msg = 'Crossing ' + (S.scene + 1) + '/12: ' + CROSSINGS[S.scene].name + ' ' + CROSSINGS[S.scene].time;
}
function tick(dt){
  if (!S.started || S.over || S.trophy || S.paused) return;
  S.time -= dt;
  if (S.frozen > 0) S.frozen -= dt;
  else { S.mitIn -= dt; if (S.mitIn <= 0) claimByMit(1, 'Mit rows in!'); }
  if (S.blink > 0) S.blink -= dt;
  if (S.sonar > 0) S.sonar = Math.max(0, S.sonar - dt * .5);
  if (S.time <= 0){ S.time = 0; S.over = true;
    S.msg = 'Time up! Bank what you can, press N for the next crossing.'; }
}
// Deterministic screenshot states (?shot=1..4). Numbers add up on purpose.
function applyShot(n){
  if (n === 1){
    S = freshState(0); S.started = true;
    const ch = bigChanges();
    S.found = ch.slice(0, 4).map(z => z.id); S.mit = ch.slice(4, 7).map(z => z.id);
    S.streak = 4; S.pot = 2000; S.lastFind = 800; S.time = 102; S.mitIn = 7;
    S.log = ['+200 red paper lantern - gone, Mit hid it',
      '+400 market umbrella - painted a new colour overnight',
      '+600 river buoy - slid across the deck',
      '+800 marigold pot - grew while nobody watched'];
    S.msg = 'BANK +2000 safe, or PUSH? Wrong click: pot 2000 -> 1000, Mit 3 -> 4.';
  } else if (n === 2){
    S = freshState(1); S.started = true;
    const ch = bigChanges();
    S.found = ch.slice(0, 4).map(z => z.id); S.mit = ch.slice(4, 6).map(z => z.id);
    S.streak = 4; S.pot = 2000; S.lastFind = 800; S.time = 47; S.frozen = 12; S.mitIn = 20;
    S.banked = 4740;
    S.log = ['FREEZE -150: Mit frozen, push now', '+800 last find = 200 x streak 4',
      'Pot 2000 = 200+400+600+800', 'Mit claimed 2 while you pushed'];
    S.msg = 'FREEZE running: Mit stands 12s. BANK +2000 or push for +1000?';
  } else if (n === 3){
    S = freshState(2); S.started = true;
    const ch = bigChanges();
    S.found = ch.slice(0, 5).map(z => z.id); S.mit = ch.slice(5, 7).map(z => z.id);
    S.streak = 5; S.pot = 3000; S.lastFind = 1000; S.time = 38; S.mitIn = 9;
    S.wager = true; S.blink = 1.2; S.memorize = .62; S.banked = 9480;
    S.log = ['WAGER x2 armed on the last change', '+1000 last find = 200 x streak 5',
      'Pot 3000 = 200+400+600+800+1000', 'Blink (B): memorize the right panel'];
    S.msg = 'Boss dusk: WAGER x2 pays +2000 = 1000x2 next, a miss gives Mit 2. BANK +3000?';
  } else if (n === 4){
    S = freshState(2); S.trophy = true; S.started = true;
    S.found = bigChanges().slice(0, 5).map(z => z.id);
    S.mit = bigChanges().slice(5, 7).map(z => z.id);
  }
}
