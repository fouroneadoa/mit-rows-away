// BANK THE POT — OR MIT ROWS AWAY : catalogue data.
// 12 crossings x 12 changes = 144 (48 EASY + 48 MED + 48 HARD).
// Each crossing shows 8 BIG changes on the panels + 4 small BONUS changes.
// 7 kinds, 8 tools, 48 memories (4 per crossing). All names are original.
'use strict';
const KINDS = ['VANISHED','MOVED','RECOLOUR','GROWN','SWAPPED','FLIPPED','LIT'];
const TOOLS = ['BANK','WAGER x2','FREEZE -150','HINT -150','CLUE -80','BLINK (B)','LOUPE (L)','SONAR'];
const CROSSINGS = [
  {name:'Noon Ferry at Ba Sau Landing', time:'11:40', sky:['#7ec8e8','#cfeef2','#fff3cf'], sun:'#fff2b0', sunX:.82, sunY:.14, river:['#2e8fa3','#57c4bd'], bank:'#5d9c59', roof:'#b8542f', mood:'noon'},
  {name:'Windy Reach, Kite String Crossing', time:'15:20', sky:['#6fb6dd','#bfe3ee','#ffe9c4'], sun:'#ffe9a8', sunX:.16, sunY:.20, river:['#2b7f9e','#4fb3b8'], bank:'#4f9155', roof:'#9c4a34', mood:'wind'},
  {name:'Festival Dusk at Lantern Pier', time:'17:50', sky:['#5a6fb8','#e88a5a','#ffd98a'], sun:'#ffb45e', sunX:.50, sunY:.34, river:['#3a5f8a','#c97a4e'], bank:'#3f6b4a', roof:'#7a3b4f', mood:'dusk'},
  {name:'Morning Mist, Duckweed Bend', time:'06:10', sky:['#a8c8d8','#e8f0e4','#fff6da'], sun:'#fff0c0', sunX:.24, sunY:.18, river:['#4a9a94','#8fc8a8'], bank:'#6aa86a', roof:'#a86a3a', mood:'mist'},
  {name:'Rain Shower over Coconut Wharf', time:'13:05', sky:['#7a94a8','#b8c8cc','#e8e4d4'], sun:'#e8e8d8', sunX:.70, sunY:.12, river:['#3a7a8a','#6aa8a0'], bank:'#4a7a52', roof:'#8a5a3a', mood:'rain'},
  {name:'Golden Hour, Rice Barge Channel', time:'17:15', sky:['#7a9cc8','#f2b878','#ffe0a0'], sun:'#ffcf7a', sunX:.86, sunY:.30, river:['#3a7a94','#d89a5a'], bank:'#5a8a4e', roof:'#b85a30', mood:'golden'},
  {name:'Market Morning, Basket Steps', time:'08:30', sky:['#86c4e4','#d4f0e8','#fff2cc'], sun:'#fff2b0', sunX:.78, sunY:.16, river:['#2e94a0','#5cc4b4'], bank:'#62a05c', roof:'#c06038', mood:'market'},
  {name:'Still Afternoon, Lotus Hollow', time:'14:40', sky:['#74bce0','#c8ecdc','#fff0c8'], sun:'#fff0a8', sunX:.30, sunY:.13, river:['#2c8a8c','#54bca4'], bank:'#54965a', roof:'#a85038', mood:'still'},
  {name:'Storm Edge, Rope Bridge Ferry', time:'16:05', sky:['#5c748c','#98aeb4','#e0dcc4'], sun:'#e8e0c8', sunX:.60, sunY:.14, river:['#2c6478','#4c94a0'], bank:'#426e4a', roof:'#7c4a36', mood:'storm'},
  {name:'First Light, Fish Trap Shoals', time:'05:50', sky:['#8aa8cc','#f2c498','#ffedc4'], sun:'#ffd98f', sunX:.12, sunY:.30, river:['#407a96','#c8986a'], bank:'#527e56', roof:'#9c5638', mood:'dawn'},
  {name:'High Sun, Salt Pan Crossing', time:'12:30', sky:['#68bce8','#c4eef4','#fff6d8'], sun:'#fff6c0', sunX:.50, sunY:.10, river:['#2494a8','#4cc8c0'], bank:'#6aa862', roof:'#c4683c', mood:'noon'},
  {name:'Boss Crossing: The Long Dusk', time:'18:20', sky:['#4c5a9c','#d87858','#ffc478'], sun:'#ff9e52', sunX:.50, sunY:.38, river:['#2e527e','#b86a4c'], bank:'#355c42', roof:'#6e3448', mood:'dusk'},
];
// Named props on every ferry. x,y are panel-relative (0..1); s = size px at 620px panel.
const PROPS = [
  {id:'lantern', label:'red paper lantern', x:.16, y:.30, s:54, c:'#d63a2e', c2:'#2e7ab8'},
  {id:'flag',    label:'striped ferry flag', x:.50, y:.16, s:58, c:'#e8842e', c2:'#2e7ab8'},
  {id:'basket',  label:'mango basket', x:.30, y:.66, s:56, c:'#e8a83a', c2:'#c23a6e'},
  {id:'umbrella',label:'market umbrella', x:.78, y:.34, s:64, c:'#2e9e6e', c2:'#e83a7a'},
  {id:'crate',   label:'fish crate', x:.66, y:.68, s:56, c:'#8a6a42', c2:'#5a8a3a'},
  {id:'buoy',    label:'river buoy', x:.10, y:.78, s:50, c:'#e84a3a', c2:'#f2e8d8'},
  {id:'duck',    label:'white river duck', x:.88, y:.80, s:52, c:'#f6f2e4', c2:'#3a3a3a'},
  {id:'kite',    label:'diamond kite', x:.70, y:.14, s:54, c:'#7a4ec8', c2:'#e8b83a'},
  {id:'teapot',  label:'blue teapot', x:.44, y:.72, s:50, c:'#2e6ab8', c2:'#d63a2e'},
  {id:'flowers', label:'marigold pot', x:.86, y:.58, s:52, c:'#f2a81e', c2:'#e84a8a'},
  {id:'sign',    label:'landing sign', x:.08, y:.52, s:54, c:'#f2e4c4', c2:'#3a6e8a'},
  {id:'coil',    label:'rope coil', x:.56, y:.82, s:52, c:'#c8a468', c2:'#8a5a8a'},
  {id:'catbowl', label:'Mun the cat bowl', x:.24, y:.83, s:48, c:'#e86a9e', c2:'#2e9e8a'},
  {id:'hat',     label:'spare conical hat', x:.36, y:.44, s:52, c:'#e8d8a8', c2:'#c23a3a'},
];
const STORIES = {
  VANISHED:'gone - Mit hid it under the bench', MOVED:'slid across the deck',
  RECOLOUR:'painted a new colour overnight', GROWN:'grew while nobody watched',
  SWAPPED:'traded places with its neighbour', FLIPPED:'turned to face the other bank',
  LIT:'lit up like a festival bulb',
};
// Scene 0 big-8 kinds are fixed so frame 0 chips add up exactly:
// VANISHED 2, RECOLOUR 1, MOVED 2, GROWN 1, SWAPPED 1, FLIPPED 1 = 8.
const SCENE0_KINDS = ['VANISHED','RECOLOUR','MOVED','GROWN','VANISHED','MOVED','SWAPPED','FLIPPED'];
const SCENE0_PROPS = ['lantern','umbrella','buoy','flowers','kite','crate','basket','duck'];
function seeded(n){ let s = n * 2654435761 % 4294967296; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
// Build the full 144-change catalogue deterministically.
function buildCatalogue(){
  const all = [];
  for (let ci = 0; ci < 12; ci++){
    const rnd = seeded(ci + 7);
    const order = PROPS.map((_, i) => i).sort(() => rnd() - .5);
    const changes = [];
    for (let k = 0; k < 12; k++){
      const tier = k < 4 ? 'EASY' : k < 8 ? 'MED' : 'HARD';
      let kind, prop;
      if (ci === 0 && k < 8){ kind = SCENE0_KINDS[k]; prop = PROPS.find(p => p.id === SCENE0_PROPS[k]); }
      else { kind = KINDS[(ci * 3 + k * 2) % 7]; prop = PROPS[order[k % PROPS.length]]; }
      const partner = PROPS[order[(k + 5) % PROPS.length]];
      changes.push({ id: ci + '-' + k, crossing: ci, tier, kind, propId: prop.id,
        partnerId: partner.id, big: k < 8,
        name: prop.label, story: prop.label + ' ' + STORIES[kind] });
    }
    all.push(changes);
  }
  return all;
}
const CATALOGUE = buildCatalogue();
const MEMORIES = [];
for (let ci = 0; ci < 12; ci++)
  for (let m = 0; m < 4; m++)
    MEMORIES.push(CROSSINGS[ci].name.split(',')[0] + ' memory ' + (m + 1) + ' of 4');
