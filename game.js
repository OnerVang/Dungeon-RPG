// ===================== ИНИЦИАЛИЗАЦИЯ ХОЛСТА =====================
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const logEl = document.getElementById('log');
const lootLogEl = document.getElementById('lootLog');
const gameHud = document.getElementById('gameHud');
const gameControls = document.getElementById('gameControls');
const invBtn = document.getElementById('invBtn');
const hubExitBtn = document.getElementById('hubExitBtn');
const expWrap = document.getElementById('expWrap');
const actionBar = document.getElementById('actionBar');
const partyBar = document.getElementById('partyBar');
let party = [];          // Активный отряд в забеге (до 5 героев)
let activeHeroIdx = 0;   // Индекс выбранного сейчас героя
const skillSlotsEl = document.getElementById('skillSlots');
const quickSlotsEl = document.getElementById('quickSlots');
let selectedRace = 'human';
let selectedClass = 'warrior';


let CELL = 32;
function resizeCanvas() {
  const maxW = Math.min(window.innerWidth - 16, 400);
  const maxH = Math.max(120, window.innerHeight - 240);
  const size = Math.min(maxW, maxH, VIEW * 32);
  CELL = Math.max(8, Math.floor(size / VIEW));
  canvas.width = canvas.height = CELL * VIEW;
  ctx.imageSmoothingEnabled = false;
}
resizeCanvas();
window.addEventListener('resize', () => { resizeCanvas(); draw(); });

const SPRITES = {
  // === 6 ИГРОВЫХ КЛАССОВ (16x16) ===
  hero_warrior: {
    rows: [
      '....s......s....',
      '....ssSSSSss....',
      '....sSSSSSSs....',
      '....sHhhhhHs....',
      '....sHhHHhHs....',
      '.....sHHHHs.....',
      '..bb.sSSSSs..w..',
      '.bBBbsSYYYs..w..',
      '.bBYbsSSSSs.www.',
      '.bBBbsSSSSs..h..',
      '..bb..sSSs...h..',
      '......s..s......',
      '.....ss..ss.....',
      '.....sS..Ss.....',
      '....ss....ss....',
      '................'
    ],
    pal: { s:'#334155', S:'#94a3b8', H:'#fcd9b8', h:'#1e293b', Y:'#fbbf24', b:'#1d4ed8', B:'#3b82f6', w:'#e2e8f0' }
  },
  hero_rogue: {
    rows: [
      '.....dddddd.....',
      '....dDDDDDDd....',
      '...dDDDDDDDDd...',
      '...dDhhhhhhDd...',
      '...dDhrrrrhDd...',
      '....dHHHHHHd....',
      '....rRRRRRRr....',
      '..w.dDDDDDDd.w..',
      '..w.dDYYYYDd.w..',
      '..h.dDDDDDDd.h..',
      '.....dDDDDd.....',
      '.....dd..dd.....',
      '....dd....dd....',
      '....dD....Dd....',
      '...dd......dd...',
      '................'
    ],
    pal: { d:'#0f172a', D:'#334155', H:'#fcd9b8', h:'#020617', r:'#dc2626', R:'#ef4444', Y:'#f59e0b', w:'#cbd5e1' }
  },
  hero_archer: {
    rows: [
      '.....gggggg.....',
      '....gGGGGGGg..y.',
      '...gGGGGGGGGgy..',
      '....gHhhhhHg.y..',
      '....gHhHHhHg.y..',
      '.....gHHHHg..y..',
      '....gGGGGGGgy...',
      '...gGGBBBBGGy...',
      '...gGGGGGGGGy...',
      '....gGGGGGGgy...',
      '.....gGGGGg..y..',
      '.....gg..gg..y..',
      '....gg....gg..y.',
      '....gG....Gg....',
      '...yy......yy...',
      '................'
    ],
    pal: { g:'#14532d', G:'#22c55e', H:'#fcd9b8', h:'#1a1a1a', B:'#78350f', y:'#d97706' }
  },
  hero_mage: {
    rows: [
      '.......bb.......',
      '......bBBb......',
      '.....bBBBBb...c.',
      '....bBBBBBBb.cCc',
      '..bbBBBBBBBBb.c.',
      '....bHhhhhHb..y.',
      '....bHhccHhb..y.',
      '.....bHHHHb...y.',
      '....bBBBBBBb..y.',
      '...bBBYYYYBBb.y.',
      '...bBBBBBBBBb.y.',
      '...bBBBBBBBBb.y.',
      '....bBBBBBBb..y.',
      '....bb....bb..y.',
      '...yy......yy...',
      '................'
    ],
    pal: { b:'#1e3a8a', B:'#3b82f6', H:'#fcd9b8', h:'#0f172a', c:'#38bdf8', C:'#e0f2fe', Y:'#fbbf24', y:'#92400e' }
  },
  hero_priest: {
    rows: [
      '.....YYYYYY.....',
      '....Y......Y....',
      '.....wWWWWw.....',
      '....wWwwwwWw....',
      '....wWwHHwWw....',
      '.....wHHHHw...Y.',
      '....wWWWWWWw.YYY',
      '...wWWYYYYWWw.Y.',
      '...wWWWWWWWWw.y.',
      '...wWWYYYYWWw.y.',
      '...wWWWWWWWWw.y.',
      '....wWWWWWWw..y.',
      '....ww....ww..y.',
      '...YY......YY...',
      '................',
      '................'
    ],
    pal: { w:'#94a3b8', W:'#f8fafc', H:'#fcd9b8', Y:'#facc15', y:'#b45309' }
  },
  hero_buffer: {
    rows: [
      '..............Y.',
      '.....pppppp..YYY',
      '....pPPPPPPp.YRR',
      '....pPhhhhHp.yRR',
      '....pPhHHhHp.yRR',
      '.....pHHHHp..y..',
      '....pPPPPPPp.y..',
      '...pPPYYYYPPpy..',
      '...pPPPPPPPPpy..',
      '....pPPPPPPp.y..',
      '.....pPPPPp..y..',
      '.....pp..pp..y..',
      '....pp....pp.y..',
      '....pP....Pp.y..',
      '...YY......YY...',
      '................'
    ],
    pal: { p:'#581c87', P:'#a855f7', H:'#fcd9b8', h:'#1a1a1a', Y:'#fbbf24', R:'#ef4444', y:'#92400e' }
  },
  hero: {
    rows: [
      '.....gggggg.....',
      '....gGGGGGGg....',
      '....gHhhhhHg....',
      '....gHhHHhHg....',
      '.....gHHHHg.....',
      '....gGGGGGGg....',
      '...gGGBBBBGGg...',
      '....gGGGGGGg....',
      '.....gGGGGg.....',
      '.....gg..gg.....',
      '....gg....gg....',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    pal: { g:'#14532d', G:'#4ade80', H:'#fcd9b8', h:'#1a1a1a', B:'#0f172a' }
  },

  // === МОНСТРЫ И БОССЫ (16x16) ===
  rat: {
    rows: [
      '................',
      '................',
      '................',
      '..ww........ww..',
      '.wPPw......wPPw.',
      '.wPPwwwwwwwwPPw.',
      '..wwwwWWWWwwww..',
      '.wwwwWWWWWWwwww.',
      '.wwrrWWWWWWrrww.',
      '.wwwwWWnnWWwwww.',
      '..wwwwWWWWwwww..',
      '...wwwwwwwwww.s.',
      '....ww....ww..s.',
      '...pp......pp.s.',
      '...............s',
      '................'
    ],
    pal: { w:'#3f3f46', W:'#71717a', P:'#f4a58a', r:'#ef4444', n:'#18181b', p:'#fda4af', s:'#a1a1aa' }
  },
  goblin: {
    rows: [
      '................',
      '....gggggggg....',
      '.gggGGGGGGGGggg.',
      'gGGGgGGGGGGgGGGg',
      '.gggGrrrrrrGggg.',
      '....GrYYYYrG....',
      '....GGGGGGGG....',
      '.....GwwwwG.....',
      '...bbGGGGGGbb...',
      '..bBBGGGGGGbBb..',
      '..bBBGGGGGGbBb..',
      '...bb.GGGG.bb...',
      '.....gg..gg.....',
      '....gg....gg....',
      '...bb......bb...',
      '................'
    ],
    pal: { g:'#14532d', G:'#22c55e', r:'#7f1d1d', Y:'#facc15', w:'#f8fafc', b:'#78350f', B:'#b45309' }
  },
  skeleton: {
    rows: [
      '.....wwwwww.....',
      '....wWWWWWWw....',
      '...wWWWWWWWWw...',
      '...wWkkWWkkWw...',
      '...wWkrWWrkWw...',
      '....wWWkkWWw....',
      '.....wWWWWw.....',
      '......wkwk......',
      '....wwwwwwww....',
      '...w.wWWWWw.w...',
      '..w..wWWWWw..w..',
      '..w...wwww...w..',
      '......w..w......',
      '.....ww..ww.....',
      '....ww....ww....',
      '................'
    ],
    pal: { w:'#71717a', W:'#e4e4e7', k:'#09090b', r:'#ef4444' }
  },
  orc: {
    rows: [
      '....gggggggg....',
      '...gGGGGGGGGg...',
      '..gGGGGGGGGGGg..',
      '..gGrrrrrrrrGg..',
      '..gGrYYrrYYrGg..',
      '..gGwGGGGGGwGg..',
      '...gwGGGGGGwg...',
      '..ssGGGGGGGGss..',
      '.sSSsBBBBBBsSSs.',
      '.sSSsBBBBBBsSSs.',
      '.sSSsBBBBBBsSSs.',
      '..ss.GGGGGG.ss..',
      '....gg....gg....',
      '...gg......gg...',
      '..ss........ss..',
      '................'
    ],
    pal: { g:'#14532d', G:'#16a34a', r:'#7f1d1d', Y:'#fbbf24', w:'#fef08a', s:'#334155', S:'#64748b', B:'#451a03' }
  },
  demon: {
    rows: [
      '.rr..........rr.',
      'rRRr........rRRr',
      '.rRRrrrrrrrrRRr.',
      '..rRRRRRRRRRRr..',
      '..rRYYYYYYYYRr..',
      '..rRYkkRRkkYRr..',
      '...rRRRRRRRRr...',
      '..rRRwwwwwwRRr..',
      '.rRRRRRRRRRRRRr.',
      'rRRrRRRRRRRRrRRr',
      'rRRrRRRRRRRRrRRr',
      '.rr.RRRRRRRR.rr.',
      '....rr....rr....',
      '...rr......rr...',
      '..kk........kk..',
      '................'
    ],
    pal: { r:'#7f1d1d', R:'#dc2626', Y:'#facc15', k:'#09090b', w:'#fef08a' }
  },
  boss: {
    rows: [
      'YY....YYYY....YY',
      'Yrr..YRRRRr..rrY',
      '.rrrRRRRRRRRrrr.',
      '.rRRRRRRRRRRRRr.',
      '.rRYYYYYYYYYYRr.',
      '.rRYkkRRRRkkYRr.',
      '..rRRRRRRRRRRr..',
      '.rRRwwwwwwwwRRr.',
      'sSSsRRRRRRRRsSSs',
      'sSSsRBBBBBBBsSSs',
      'sSSsRBBBBBBBsSSs',
      '.ss.RRRRRRRR.ss.',
      '....rr....rr....',
      '...rr......rr...',
      '..YY........YY..',
      '................'
    ],
    pal: { Y:'#fbbf24', r:'#7f1d1d', R:'#ef4444', k:'#09090b', w:'#ffffff', s:'#475569', S:'#94a3b8', B:'#18181b' }
  },

  // === ПРЕДМЕТЫ, ХАБ И ИНТЕРАКТИВ (16x16) ===
  heal: {
    rows: [
      '......yyyy......',
      '......yYYy......',
      '.......ww.......',
      '......wWWw......',
      '.....wRRRRw.....',
      '....wRRRRRRw....',
      '...wRRwRRRRRw...',
      '...wRRwRRRRRw...',
      '...wRRRRRRRRw...',
      '....wRRRRRRw....',
      '.....wRRRRw.....',
      '......wwww......',
      '................',
      '................',
      '................',
      '................'
    ],
    pal: { y:'#92400e', Y:'#d97706', w:'#94a3b8', W:'#e2e8f0', R:'#ef4444' }
  },
  atk: {
    rows: [
      '............ss..',
      '...........sSSs.',
      '..........sSSSs.',
      '.........sSSSs..',
      '........sSSSs...',
      '.......sSSSs....',
      '......sSSSs.....',
      '.....sSSSs......',
      '...yy.sSs.......',
      '....yYys........',
      '...yYyY.........',
      '..yYy.y.........',
      '.yy.............',
      '................',
      '................',
      '................'
    ],
    pal: { s:'#64748b', S:'#f1f5f9', y:'#78350f', Y:'#fbbf24' }
  },
  stairs: {
    rows: [
      '............ssss',
      '..........ssSSSS',
      '........ssSSSSSS',
      '......ssSSSSSSSS',
      '....ssSSSSSSSSSS',
      '..ssSSSSSSSSSSSS',
      'ssSSSSSSSSSSSSSS',
      'SSSSSSSSSSSSSSSS',
      'ssssssssssssssss',
      'SSSSSSSSSSSSSSSS',
      'ssssssssssssssss',
      'SSSSSSSSSSSSSSSS',
      'ssssssssssssssss',
      '................',
      '................',
      '................'
    ],
    pal: { s:'#451a03', S:'#d97706' }
  },
  merchant: {
    rows: [
      '....yyyyyyyy....',
      '...yYYYYYYYYy...',
      '..yYYYYYYYYYYy..',
      '...yHhhhhhhHy...',
      '...yHhHHHHhHy...',
      '....yHHHHHHy....',
      '...yYYYYYYYYy...',
      '..yYYBBBBBBYYy..',
      '..yYYBYYYYBYYy..',
      '..yYYBBBBBBYYy..',
      '...yYYYYYYYYy...',
      '....yy....yy....',
      '...yy......yy...',
      '................',
      '................',
      '................'
    ],
    pal: { y:'#78350f', Y:'#f59e0b', H:'#fcd9b8', h:'#1a1a1a', B:'#1e293b' }
  },
  chest: {
    rows: [
      '................',
      '................',
      '...yyyyyyyyyy...',
      '..yYYYYYYYYYYy..',
      '.yYYYYYYYYYYYYy.',
      '.yYYYYbbbbYYYYy.',
      '.yYYYYbYYbYYYYy.',
      '.yYYYYbbbbYYYYy.',
      '.yYYYYYYYYYYYYy.',
      '.yYYYYYYYYYYYYy.',
      '..yyyyyyyyyyyy..',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    pal: { y:'#451a03', Y:'#b45309', b:'#fbbf24' }
  },
  door: {
    rows: [
      '..cccccccccccc..',
      '.cDDDDDDDDDDDDc.',
      '.cDddddddddddDc.',
      '.cDddddddddddDc.',
'.cDddddddddddDc.',
'.cDddddddddddDc.',
'.cDddddddddyyDc.',
'.cDddddddddyyDc.',
'.cDddddddddddDc.',
'.cDddddddddddDc.',
'.cDddddddddddDc.',
'.cDddddddddddDc.',
'.cDDDDDDDDDDDDc.',
'..cccccccccccc..',
'................',
'................'
],
pal: { c:'#290f02', D:'#78350f', d:'#b45309', y:'#fbbf24' }
},
tavern: {
rows: [
'....pppppppp....',
'...pPPPPPPPPp...',
'...pPhhhhhhPp...',
'...pPhHHHHhPp...',
'....pHHHHHHp....',
'...pPPPPPPPPp...',
'..pPPYYYYYYPPp..',
'..pPPYPPPPYPPp..',
'...pPPPPPPPPp...',
'....pp....pp....',
'...pp......pp...',
'................',
'................',
'................',
'................',
'................'
],
pal: { p:'#581c87', P:'#a855f7', H:'#fcd9b8', h:'#1a1a1a', Y:'#fbbf24' }
},
smith: {
rows: [
'.....rrrrrr.....',
'....rRRRRRRr....',
'....rHhhhhHr....',
'....rHhHHhHr....',
'.....rHHHHr.....',
'...ssRRRRRRss...',
'..sSSBBBBBBsSS..',
'..sSSBBBBBBsSS..',
'...ssRRRRRRss...',
'....rr....rr....',
'...rr......rr...',
'................',
'................',
'................',
'................',
'................'
],
pal: { r:'#7c2d12', R:'#ea580c', H:'#fcd9b8', h:'#1a1a1a', s:'#334155', S:'#94a3b8', B:'#1e293b' }
}
};

function drawSprite(key, px, py, size) {
  drawUnit25D(key, px, py, size, key === 'boss', false);
}

// ===================== СОХРАНЕНИЕ И МЕТАПРОГРЕССИЯ =====================
let meta = loadMeta();
function loadMeta() {
  try {
    const raw = localStorage.getItem('dungeonMetaV2');
    if (raw) {
      const data = JSON.parse(raw);
      return Object.assign({
        hasSave: false,
        souls: 0, gold: 0, scrolls: 0,
        levels: {}, totalRuns: 0, bestFloor: 0,
        stash: [], roster: [], tavernPool: [],
        defeatedBossFloors: []
      }, data);
    }
  } catch(e) {}
  return {
    hasSave: false, souls: 0, gold: 0, scrolls: 0,
    levels: {}, totalRuns: 0, bestFloor: 0,
    res: { ore: 0, dust: 0, core: 0 },
    stash: [], roster: [], tavernPool: [], defeatedBossFloors: []
  };
}

function saveMeta() {
  try { localStorage.setItem('dungeonMetaV2', JSON.stringify(meta)); } catch(e) {}
}

// Сохраняем состояние всех героев отряда (уровни, шмот, сумки, таланты) в meta.roster
function savePartyProgress() {
  if (!party || party.length === 0) return;
  meta.hasSave = true;
  meta.activeUids = party.map(h => h.uid);
  party.forEach(activeHero => {
    const rIdx = meta.roster.findIndex(r => r.uid === activeHero.uid);
    if (rIdx !== -1) {
      meta.roster[rIdx] = JSON.parse(JSON.stringify(activeHero));
    }
  });
  saveMeta();
}

function upgradeLevel(id) { return meta.levels[id] || 0; }
function upgradeCost(u) { return u.base + upgradeLevel(u.id) * u.step; }
function canBuy(u) { return upgradeLevel(u.id) < u.max && meta.souls >= upgradeCost(u); }
function buyUpgrade(id) {
  const u = UPGRADES.find(x => x.id === id);
  if (!u || !canBuy(u)) return;
  meta.souls -= upgradeCost(u);
  meta.levels[id] = upgradeLevel(id) + 1;
  saveMeta(); showHub();
}

// ===================== СОСТОЯНИЕ ИГРЫ =====================
let map = [], seen = [], entities = [], player = null;
let floorNum = 0, gameState = 'menu', pendingLevelUp = false, shopStock = [];
let selectedInv = null; // { area: 'equip' | 'bag', key: slotName | idx }
let fxList = []; // Активные анимации ударов, выстрелов, цифр урона и смерти
let fxLoopRunning = false;

function spawnAttackFX(fromX, fromY, toX, toY, dmg, color = '#fbbf24', isCrit = false) {
  fxList.push({
    type: 'attack',
    fromX, fromY, toX, toY,
    text: (isCrit ? '💥-' : '-') + dmg,
    color,
    start: performance.now(),
    dur: 380
  });
  startFXLoop();
}

function spawnDeathFX(x, y, name = '') {
  fxList.push({
    type: 'death',
    x, y,
    text: '💀',
    start: performance.now(),
    dur: 550
  });
  startFXLoop();
}

function startFXLoop() {
  if (fxLoopRunning) return;
  fxLoopRunning = true;
  function tick(now) {
    fxList = fxList.filter(fx => (now - fx.start) < fx.dur);
    draw();
    if (fxList.length > 0) {
      requestAnimationFrame(tick);
    } else {
      fxLoopRunning = false;
    }
  }
  requestAnimationFrame(tick);
}

function rnd(n) { return Math.floor(Math.random() * n); }

// ===================== ИГРОК И РАСЧЁТ СТАТОВ =====================
function makePlayer() {
  const raceObj = RACES[selectedRace] || RACES.human;
  const classObj = CLASSES[selectedClass] || CLASSES.warrior;
  const rBonus = raceObj.statBonus || {};

  const p = {
    x: 0, y: 0,
    race: raceObj.id,
    class: classObj.id,
    spec: null,
    talentPoints: 0,
    talents: {},
    skillCooldowns: new Array(4).fill(0),
    quickBar: new Array(2).fill(null),
    tempBuffs: { def: 0, turns: 0 },
    baseStats: {
      str: 2 + upgradeLevel('str') + (rBonus.str || 0),
      sta: 2 + upgradeLevel('sta') + (rBonus.sta || 0),
      agi: 2 + upgradeLevel('agi') + (rBonus.agi || 0),
      int: 2 + upgradeLevel('int') + (rBonus.int || 0)
    },
    stats: { str: 2, sta: 2, agi: 2, int: 2 },
    baseMaxHp: 14, baseAtk: 2, baseDef: (raceObj.flatDef || 0),
    hp: 20, maxhp: 20, atk: 3, magAtk: 0, def: 0,
    critChance: 5, dmgPct: 0, armorPen: 0, range: 1, diagRange: 1,
    gold: 0, level: 1, exp: 0,
    expNext: Math.max(2, Math.floor(5 * Math.pow(0.85, upgradeLevel('lvl')))),
    maxBag: GAME_CONFIG.bagSize,
    equipment: { helmet: null, weapon: null, armor: null, offhand: null, ring: null, boots: null },
    inventory: []
  };

  if (classObj.starterWeapon) {
    p.equipment.weapon = Object.assign({
      id: 'starter_' + classObj.id,
      type: 'equip',
      slot: 'weapon',
      rarity: 'common',
      color: '#a1a1aa',
      price: 4
    }, classObj.starterWeapon);
  }

  recalcStats(p);
  p.hp = p.maxhp;
  return p;
}

function recalcStats(p = player) {
  const raceObj = RACES[p.race] || RACES.human;
  const classObj = CLASSES[p.class] || CLASSES.warrior;
  const specPool = (typeof SPECIALIZATIONS !== 'undefined' && SPECIALIZATIONS[p.class]) || {};
  const specObj = p.spec ? specPool[p.spec] : null;

  const totalStats = { ...p.baseStats };
  let bonusHp = 0, bonusPhys = 0, bonusMag = 0, bonusDef = (specObj && specObj.passive.flatDef) || 0;
  let bonusCrit = (raceObj.flatCrit || 0) + (classObj.flatCrit || 0) + ((specObj && specObj.passive.critBonus) || 0);
  let bonusDmgPct = (specObj && specObj.passive.dmgPct) || 0;
  let bonusPen = (specObj && specObj.passive.armorPen) || 0;
  let extraPhysMult = (specObj && specObj.passive.physMult) || 1;
  let extraMagMult = (specObj && specObj.passive.magMult) || 1;
  let extraHpMult = (specObj && specObj.passive.hpMult) || 1;
  let straightRange = 1, diagRange = 1;

  const setCounts = {};
  for (let slot in p.equipment) {
    const item = p.equipment[slot];
    if (!item) continue;
    if (item.setId) setCounts[item.setId] = (setCounts[item.setId] || 0) + 1;
    if (item.hp) bonusHp += item.hp;
    if (item.physAtk) bonusPhys += item.physAtk;
    if (item.magAtk) bonusMag += item.magAtk;
    if (item.def) bonusDef += item.def;
    if (item.critChance) bonusCrit += item.critChance;
    if (item.dmgPct) bonusDmgPct += item.dmgPct;
    if (item.armorPen) bonusPen += item.armorPen;

    if (item.baseDmg) {
      const mode = getWeaponDmgMode(item);
      if (mode === 'mag') bonusMag += item.baseDmg;
      else if (mode === 'hybrid') {
        bonusPhys += Math.ceil(item.baseDmg * 0.5);
        bonusMag += Math.ceil(item.baseDmg * 0.5);
      } else {
        bonusPhys += item.baseDmg;
      }
    }

    if (slot === 'weapon') {
      straightRange = item.range || 1;
      diagRange = item.diagRange || straightRange;
    }
  }
    // Применяем сетовые бонусы за 2 и 4 предмета одного комплекта
  if (typeof ITEM_SETS !== 'undefined') {
    for (let sId in setCounts) {
      const count = setCounts[sId];
      const setObj = ITEM_SETS[sId];
      if (!setObj) continue;

      const applyBonus = (b) => {
        if (!b) return;
        if (b.str) totalStats.str += b.str;
        if (b.sta) totalStats.sta += b.sta;
        if (b.agi) totalStats.agi += b.agi;
        if (b.int) totalStats.int += b.int;
        if (b.maxhp) bonusHp += b.maxhp;
        if (b.def) bonusDef += b.def;
        if (b.critChance) bonusCrit += b.critChance;
        if (b.armorPen) bonusPen += b.armorPen;
        if (b.dmgPct) bonusDmgPct += b.dmgPct;
        if (b.physPct) extraPhysMult += b.physPct / 100;
        if (b.magPct) extraMagMult += b.magPct / 100;
      };

      if (count >= 2) applyBonus(setObj.bonus2);
      if (count >= 4) applyBonus(setObj.bonus4);
    }
  }

  // Применяем бонусы от древа талантов специализации
  if (specObj && p.talents) {
    specObj.tree.forEach(node => {
      const rank = p.talents[node.id] || 0;
      if (rank <= 0) return;
      const ef = node.effect;
      if (ef.str) totalStats.str += ef.str * rank;
      if (ef.sta) totalStats.sta += ef.sta * rank;
      if (ef.agi) totalStats.agi += ef.agi * rank;
      if (ef.int) totalStats.int += ef.int * rank;
      if (ef.maxhp) bonusHp += ef.maxhp * rank;
      if (ef.def) bonusDef += ef.def * rank;
      if (ef.critChance) bonusCrit += ef.critChance * rank;
      if (ef.armorPen) bonusPen += ef.armorPen * rank;
      if (ef.dmgPct) bonusDmgPct += ef.dmgPct * rank;
      if (ef.physPct) extraPhysMult += (ef.physPct * rank) / 100;
      if (ef.magPct) extraMagMult += (ef.magPct * rank) / 100;
    });
  }

  p.stats = totalStats;

  let fromStats = { maxhp: 0, physAtk: 0, magAtk: 0, def: 0, critChance: 0 };
  for (let stKey in STAT_DEFS) {
    const pts = totalStats[stKey] || 0;
    const rules = STAT_DEFS[stKey].perPoint;
    for (let outKey in rules) {
      fromStats[outKey] = (fromStats[outKey] || 0) + pts * rules[outKey];
    }
  }

  let rawHp = (p.baseMaxHp + bonusHp + fromStats.maxhp) * (classObj.hpMult || 1) * extraHpMult;
  let rawPhys = (p.baseAtk + bonusPhys + fromStats.physAtk) * (classObj.physMult || 1) * extraPhysMult;
  let rawMag = (bonusMag + fromStats.magAtk) * (classObj.magMult || 1) * extraMagMult;

  // Аура Знаменосца (Бафера), если он жив в отряде
  let auraDmgPct = 0, auraDef = 0;
  if (typeof party !== 'undefined' && party && party.length > 0) {
    party.forEach(ally => {
      if (ally && ally.hp > 0) {
        const aClass = CLASSES[ally.class];
        if (aClass && aClass.partyAura) {
          auraDmgPct += aClass.partyAura.dmgPct || 0;
          auraDef += aClass.partyAura.def || 0;
        }
      }
    });
  }

  const buffDef = (p.tempBuffs && p.tempBuffs.turns > 0) ? (p.tempBuffs.def || 0) : 0;
  const buffDmgPct = (p.tempBuffs && p.tempBuffs.turns > 0) ? (p.tempBuffs.dmgPct || 0) : 0;

  p.maxhp = Math.round(rawHp);
  p.atk = Math.round(rawPhys);
  p.magAtk = Math.round(rawMag);
  p.def = Math.floor(p.baseDef + bonusDef + fromStats.def + buffDef + auraDef);
  p.critChance = Math.min(80, Math.round(5 + bonusCrit + fromStats.critChance));
  p.dmgPct = bonusDmgPct + auraDmgPct + buffDmgPct;
  p.armorPen = bonusPen;
  p.range = straightRange;
  p.diagRange = diagRange;


  if (p.hp > p.maxhp) p.hp = p.maxhp;
}



// ===================== ГЕНЕРАЦИЯ ЭТАЖЕЙ, БОССЫ И ТЕЛЕПОРТ В ХАБ =====================

// Проверка прямой видимости между двумя точками (через стены и закрытые двери не видно)
function hasLineOfSight(x0, y0, x1, y1) {
  let dx = Math.abs(x1 - x0);
  let dy = Math.abs(y1 - y0);
  let sx = x0 < x1 ? 1 : -1;
  let sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  let cx = x0, cy = y0;

  while (true) {
    if (cx === x1 && cy === y1) return true;
    // Промежуточная клетка (не старт и не финиш)
    if (!(cx === x0 && cy === y0)) {
      if (!map[cy] || map[cy][cx] === 0) return false;
      const closedDoor = entities.find(e => e.type === 'door' && !e.open && e.x === cx && e.y === cy);
      if (closedDoor) return false;
    }
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; cx += sx; }
    if (e2 < dx)  { err += dx; cy += sy; }
  }
}

let bossHazardTiles = []; // Красные клетки телеграфируемой атаки босса

function generateFloor(f) {
  map = []; seen = [];
  bossHazardTiles = [];
  for (let y = 0; y < MAP_H; y++) {
    map.push(new Array(MAP_W).fill(0));
    seen.push(new Array(MAP_W).fill(0));
  }
  entities = [];

  if (f === 0) {
    for (let y = 16; y < 32; y++) for (let x = 16; x < 32; x++) map[y][x] = 1;
    player.x = 24; player.y = 24;
    if (party && party.length > 0) {
      party.forEach(m => { m.x = player.x; m.y = player.y; m.hp = m.maxhp; });
    }
    entities.push({ type: 'npc', x: 28, y: 24, sprite: 'merchant', name: 'Торговец' });
    entities.push({ type: 'npc', x: 24, y: 20, sprite: 'chest',    name: 'Склад' });
    entities.push({ type: 'npc', x: 24, y: 28, sprite: 'tavern',   name: 'Таверна' });
    entities.push({ type: 'stairs', x: 20, y: 24, sprite: 'stairs', name: 'В подземелье' });
    entities.push({ type: 'npc', x: 20, y: 20, sprite: 'smith', name: 'Кузнец' });

    return;
  }

  const rooms = [];
  const startRoom = { x: 4, y: 4, w: 7, h: 7, cx: 7, cy: 7 };
  rooms.push(startRoom);
  for (let yy = startRoom.y; yy < startRoom.y + startRoom.h; yy++)
    for (let xx = startRoom.x; xx < startRoom.x + startRoom.w; xx++) map[yy][xx] = 1;

  // Просторные залы (от 6x6 до 11x11)
  const roomCount = 7 + Math.min(f, 5);
  for (let i = 0; i < roomCount; i++) {
    for (let t = 0; t < 90; t++) {
      const w = 6 + rnd(6);
      const h = 6 + rnd(6);
      const x = 2 + rnd(MAP_W - w - 4);
      const y = 2 + rnd(MAP_H - h - 4);
      const r = { x, y, w, h, cx: Math.floor(x + w / 2), cy: Math.floor(y + h / 2) };
      if (rooms.some(o => !(r.x + r.w + 2 < o.x || o.x + o.w + 2 < r.x || r.y + r.h + 2 < o.y || o.y + o.h + 2 < r.y))) continue;
      rooms.push(r);
      for (let yy = y; yy < y + h; yy++)
        for (let xx = x; xx < x + w; xx++) map[yy][xx] = 1;
      break;
    }
  }

  // Широкие коридоры между залами
  const corridorTiles = [];
  for (let i = 1; i < rooms.length; i++) {
    const a = rooms.at(i - 1), b = rooms.at(i);
    let cx = a.cx, cy = a.cy;
    while (cx !== b.cx) {
      if (map[cy][cx] === 0) { map[cy][cx] = 1; corridorTiles.push({ x: cx, y: cy }); }
      cx += Math.sign(b.cx - cx);
    }
    while (cy !== b.cy) {
      if (map[cy][cx] === 0) { map[cy][cx] = 1; corridorTiles.push({ x: cx, y: cy }); }
      cy += Math.sign(b.cy - cy);
    }
    if (map[cy][cx] === 0) { map[cy][cx] = 1; corridorTiles.push({ x: cx, y: cy }); }
  }

  // Двери на входах в залы
  corridorTiles.forEach(pt => {
    const inRoom = rooms.some(r => pt.x >= r.x && pt.x < r.x + r.w && pt.y >= r.y && pt.y < r.y + r.h);
    if (inRoom) return;
    const horizWall = (map[pt.y][pt.x - 1] === 0 && map[pt.y][pt.x + 1] === 0);
    const vertWall  = (map[pt.y - 1][pt.x] === 0 && map[pt.y + 1][pt.x] === 0);
    const touchesRoom = rooms.some(r =>
      (pt.x >= r.x - 1 && pt.x <= r.x + r.w && pt.y >= r.y - 1 && pt.y <= r.y + r.h)
    );
    if (touchesRoom && (horizWall || vertWall) && !entities.some(e => Math.abs(e.x - pt.x) + Math.abs(e.y - pt.y) <= 1)) {
      entities.push({ type: 'door', x: pt.x, y: pt.y, sprite: 'door', open: false });
    }
  });

  player.x = startRoom.cx; player.y = startRoom.cy;
  if (party && party.length > 0) {
    party.forEach(m => { m.x = player.x; m.y = player.y; });
  }

  const last = rooms.at(-1);
  const isBossFloor = (f % GAME_CONFIG.bossEveryFloors === 0);
  entities.push({ type: 'stairs', x: last.cx, y: last.cy, sprite: 'stairs', locked: isBossFloor });

  if (isBossFloor) {
    const bx = last.cx > last.x + 1 ? last.cx - 2 : last.cx + 2;
    entities.push(makeBoss(bx, last.cy, f));
  }

  // Наполняем просторные залы группами врагов и элитками
  const availableRooms = rooms.slice(1);
  availableRooms.forEach(r => {
    const groupSize = 2 + rnd(3) + Math.floor(f / 4);
    for (let i = 0; i < groupSize; i++) {
      const x = r.x + 1 + rnd(Math.max(1, r.w - 2));
      const y = r.y + 1 + rnd(Math.max(1, r.h - 2));
      if (entities.some(e => e.x === x && e.y === y)) continue;
      entities.push(makeEnemy(x, y, f));
    }
  });

  // Создаём бродячие патрули, курсирующие между залами
  const pCount = GAME_CONFIG.patrolCount || 3;
  if (availableRooms.length >= 2) {
    for (let p = 0; p < pCount; p++) {
      const rA = availableRooms.at(rnd(availableRooms.length));
      const rB = availableRooms.at(rnd(availableRooms.length));
      const patrolEnemy = makeEnemy(rA.cx, rA.cy, f);
      patrolEnemy.isPatrol = true;
      patrolEnemy.name = 'Патруль: ' + patrolEnemy.name;
      patrolEnemy.patrolWaypoints = [{ x: rA.cx, y: rA.cy }, { x: rB.cx, y: rB.cy }];
      patrolEnemy.wpIdx = 1;
      if (!entities.some(e => e.x === patrolEnemy.x && e.y === patrolEnemy.y)) {
        entities.push(patrolEnemy);
      }
    }
  }
}

function makeEnemy(x, y, f) {
  const kinds = [
    { name: 'Крыса',   sprite: 'rat',      hp: 14, atk: 5,  def: 1, exp: 4 },
    { name: 'Гоблин',  sprite: 'goblin',   hp: 22, atk: 7,  def: 2, exp: 7 },
    { name: 'Скелет',  sprite: 'skeleton', hp: 32, atk: 10, def: 4, exp: 12 },
    { name: 'Орк',     sprite: 'orc',      hp: 48, atk: 14, def: 6, exp: 20 },
    { name: 'Демон',   sprite: 'demon',    hp: 70, atk: 19, def: 8, exp: 32 },
  ];
  const maxIdx = Math.min(kinds.length - 1, Math.floor(f / 2));
  const k = kinds.at(rnd(maxIdx + 1));

  const isElite = Math.random() < (GAME_CONFIG.eliteChance || 0.30);
  const eliteMods = [
    { tag: 'Берсерк',   hpMult: 1.6, atkMult: 1.5, defAdd: 2, trait: 'berserk' },
    { tag: 'Панцирный', hpMult: 1.8, atkMult: 1.2, defAdd: 6, trait: 'armored' },
    { tag: 'Вампир',    hpMult: 1.6, atkMult: 1.35,defAdd: 3, trait: 'vampire' }
  ];
  const mod = isElite ? eliteMods.at(rnd(eliteMods.length)) : null;

  // Масштабирование от размера отряда и конфига
  const squadSize = (typeof party !== 'undefined' && party.length > 0) ? party.length : 1;
  const squadHpMult = 1 + (squadSize - 1) * ((GAME_CONFIG.squadScalingPct || 22) / 100);
  const squadAtkMult = 1 + (squadSize - 1) * ((GAME_CONFIG.squadScalingPct || 22) / 200);

  const cfgHpMult = GAME_CONFIG.enemyHpMult || 1.8;
  const cfgAtkMult = GAME_CONFIG.enemyAtkMult || 1.5;

  const baseHp = k.hp + Math.max(0, f - 1) * 7;
  const baseAtk = k.atk + Math.floor((f - 1) * 1.4);

  const hp = Math.round(baseHp * cfgHpMult * squadHpMult * (mod ? mod.hpMult : 1));
  const atk = Math.round(baseAtk * cfgAtkMult * squadAtkMult * (mod ? mod.atkMult : 1));
  const def = k.def + Math.floor((f - 1) * 0.6) + (mod ? mod.defAdd : 0);

  return {
    type: 'enemy',
    isBoss: false,
    isElite,
    eliteTrait: mod ? mod.trait : null,
    x, y,
    name: isElite ? ('★ ' + mod.tag + ' ' + k.name) : k.name,
    sprite: k.sprite,
    exp: Math.round(k.exp * (isElite ? 2.4 : 1)),
    hp, maxhp: hp, atk, def
  };
}

function makeBoss(x, y, f) {
  const squadSize = (typeof party !== 'undefined' && party.length > 0) ? party.length : 1;
  const squadHpMult = 1 + (squadSize - 1) * 0.30;
  const squadAtkMult = 1 + (squadSize - 1) * 0.15;

  const hp = Math.round((160 + f * 35) * (GAME_CONFIG.enemyHpMult || 1.8) * squadHpMult);
  const atk = Math.round((15 + f * 2.2) * (GAME_CONFIG.enemyAtkMult || 1.5) * squadAtkMult);
  const def = 6 + Math.floor(f * 0.8);

  return {
    type: 'enemy',
    isBoss: true,
    isElite: true,
    x, y,
    name: '👑 Владыка этажа ' + f,
    sprite: 'boss',
    exp: 70 + f * 12,
    hp, maxhp: hp, atk, def,
    bossTurnCount: 0,
    chargingSkill: null
  };
}

function teleportToHub() {
  if (gameState !== 'playing' || pendingLevelUp) return;
  if (floorNum === 0) {
    showLog('Ты уже в Хабе!');
    return;
  }
  meta.gold += player.gold;
  meta.bestFloor = Math.max(meta.bestFloor, floorNum);
  floorNum = 0;
  player.gold = meta.gold;
  if (party && party.length > 0) {
    party.forEach(m => { m.hp = m.maxhp; });
  } else {
    player.hp = player.maxhp;
  }
  savePartyProgress();
  generateFloor(0);
  if (typeof SoundEngine !== 'undefined') SoundEngine.startMusic(false);
  showLog('🌀 Телепорт в Хаб! Отряд, вещи и золото сохранены.');
  updateHUD();
  draw();
}

// ===================== ДВИЖЕНИЕ И БОЙ =====================
function enemyAt(x, y) { return entities.find(e => e.type === 'enemy' && e.x === x && e.y === y); }

function syncGameState() {
  if (!overlay) return;
  const isOverlayHidden = (overlay.style.display === 'none' || overlay.style.display === '');
  if (isOverlayHidden && gameState !== 'dead' && gameState !== 'hub') {
    gameState = 'playing';
    pendingLevelUp = false;
    levelUpQueue = [];
  }
}

function tryMove(dx, dy) {
  syncGameState();
  if (gameState !== 'playing' || pendingLevelUp) return;
  if (!player || player.hp <= 0) { die(); return; }

  const nx = player.x + dx, ny = player.y + dy;
  if (nx < 0 || nx >= MAP_W || ny < 0 || ny >= MAP_H) return;
  if (!map[ny] || map[ny][nx] === 0) return;

  const npc = entities.find(e => e.type === 'npc' && e.x === nx && e.y === ny);
  if (npc) {
    if (npc.name === 'Торговец') showShop();
    if (npc.name === 'Склад') showStash();
    if (npc.name === 'Таверна') showTavern();
    if (npc.name === 'Кузнец') showBlacksmith();
    return;
  }

  for (let step = 1; step <= player.range; step++) {
    const tx = player.x + dx * step, ty = player.y + dy * step;
    if (!map[ty] || map[ty][tx] === 0) break;
    if (!hasLineOfSight(player.x, player.y, tx, ty)) break;
    const target = enemyAt(tx, ty);
    if (target) {
      playerAttack(target, step > 1);
      return;
    }
  }

  const closedDoor = entities.find(e => e.type === 'door' && !e.open && e.x === nx && e.y === ny);
  if (closedDoor) {
    closedDoor.open = true;
    if (typeof SoundEngine !== 'undefined') SoundEngine.door();
    showLog('Дверь открыта');
    enemyTurnAll();
    updateHUD();
    draw();
    return;
  }

  const allyAtNext = party && party.find(m => m !== player && m.hp > 0 && m.x === nx && m.y === ny);
  if (allyAtNext) {
    allyAtNext.x = player.x;
    allyAtNext.y = player.y;
  }

  player.x = nx;
  player.y = ny;
  checkFloorLoot();

  const stairs = entities.find(e => e.type === 'stairs' && e.x === nx && e.y === ny);
  if (stairs) {
    if (stairs.locked) {
      showLog('Лестница запечатана! Сначала убей Босса этажа.');
    } else if (floorNum === 0) {
      meta.gold = player.gold;
      savePartyProgress();
      floorNum = 1;
      if (typeof SoundEngine !== 'undefined') SoundEngine.startMusic(true);
      player.gold = 0;
      showLog('Ты входишь в подземелье...');
      generateFloor(1);
      updateHUD();
      draw();
      return;
    } else {
      meta.gold += player.gold;
      meta.bestFloor = Math.max(meta.bestFloor, floorNum + 1);
      savePartyProgress();
      floorNum++;
      showLog('Спуск на этаж ' + floorNum + (floorNum % GAME_CONFIG.bossEveryFloors === 0 ? ' (БОСС!)' : '...'));
      generateFloor(floorNum);
      updateHUD();
      draw();
      return;
    }
  }

  enemyTurnAll();
  updateHUD();
  draw();
}

function isTargetInWeaponRange(tx, ty) {
  const dx = Math.abs(tx - player.x);
  const dy = Math.abs(ty - player.y);
  if (dx === 0 && dy === 0) return false;
  // По прямой (dx === 0 или dy === 0) используем player.range (до 4 для лука/посоха)
  if (dx === 0 || dy === 0) return Math.max(dx, dy) <= (player.range || 1);
  // По диагонали / под углом используем player.diagRange (до 3 для лука/посоха)
  return Math.max(dx, dy) <= (player.diagRange || player.range || 1);
}

function playerAttack(enemy, isRangedHit = false) {
  const mainWpn = player.equipment.weapon;
  const offWpn = player.equipment.offhand;
  const mainMode = getWeaponDmgMode(mainWpn);
  const offMode = offWpn && offWpn.baseDmg ? getWeaponDmgMode(offWpn) : null;

  // Определяем, какой тип урона активен в атаке
  const dealsPhys = (mainMode === 'phys' || mainMode === 'hybrid' || offMode === 'phys' || offMode === 'hybrid');
  const dealsMag  = (mainMode === 'mag'  || mainMode === 'hybrid' || offMode === 'mag'  || offMode === 'hybrid');

  const effEnemyDef = Math.max(0, (enemy.def || 0) - player.armorPen);
  let physPart = dealsPhys ? Math.max(1, player.atk - effEnemyDef) : 0;
  let magPart  = dealsMag  ? Math.max(1, player.magAtk) : 0;

  let rawDmg = physPart + magPart + rnd(2);
  rawDmg = Math.round(rawDmg * (1 + player.dmgPct / 100));

  const isCrit = Math.random() * 100 < player.critChance;
  const dmg = isCrit ? Math.round(rawDmg * GAME_CONFIG.baseCritMult) : rawDmg;

  enemy.hp -= dmg;
  const dmgIcon = (dealsPhys && dealsMag) ? '⚔️🔮' : (dealsMag ? '🔮' : '⚔️');
  let msg = (isCrit ? '💥 КРИТ! ' : '') + dmgIcon + ' ' + enemy.name + ': -' + dmg;
  spawnAttackFX(player.x, player.y, enemy.x, enemy.y, dmg, dealsMag ? '#38bdf8' : '#fbbf24', isCrit);
  if (typeof SoundEngine !== 'undefined') {
  if (dealsMag) SoundEngine.hitMag(isCrit);
  else SoundEngine.hitPhys(isCrit);
}
  flashRed();

  if (enemy.hp <= 0) {
    msg = enemy.name + ' повержен! +' + enemy.exp + ' опыта';
    entities = entities.filter(e => e !== enemy);
    if (typeof SoundEngine !== 'undefined') {
      if (enemy.isBoss) SoundEngine.bossKill();
      else SoundEngine.kill();
}
    spawnDeathFX(enemy.x, enemy.y, enemy.name);
    dropLootFromEnemy(enemy);
    gainExp(enemy.exp);

    if (enemy.isBoss) {
      const stairs = entities.find(e => e.type === 'stairs');
      if (stairs) stairs.locked = false;
      msg = '🏆 БОСС ПОВЕРЖЕН! Путь вниз открыт!';
    }
    if (!isRangedHit) { player.x = enemy.x; player.y = enemy.y; checkFloorLoot(); }
  } else {
    enemyTurnAll();
  }
  showLog(msg);
  updateHUD(); draw();
}


function dropLootFromEnemy(enemy) {
  if (enemy.isBoss) {
    if (!meta.defeatedBossFloors) meta.defeatedBossFloors = [];
    if (!meta.defeatedBossFloors.includes(floorNum)) {
      meta.defeatedBossFloors.push(floorNum);
      meta.scrolls = (meta.scrolls || 0) + 1;
      savePartyProgress();
      showLootLog('🏆 Первый босс этажа ' + floorNum + '! +1 📜 Свиток призыва!', '#fbbf24');
    } else {
      showLootLog('🏆 Босс повержен (свиток уже был получен ранее)', '#a1a1aa');
    }
  }

  const dropChance = enemy.isBoss ? GAME_CONFIG.bossDropChance : GAME_CONFIG.mobDropChance;
  if (Math.random() < 0.7 || enemy.isBoss) {
    const goldGain = (enemy.isBoss ? 25 : 2) + rnd(5 + floorNum * 2);
    player.gold += goldGain;
  }
  if (Math.random() < dropChance) {
    const isEquip = Math.random() < GAME_CONFIG.equipVsConsRatio || enemy.isBoss;
    if (isEquip) {
      let bossRarity = null;
      if (enemy.isBoss) {
        const bossNum = Math.floor(floorNum / (GAME_CONFIG.bossEveryFloors || 5));
        const tierMap = ['uncommon', 'uncommon', 'rare', 'epic', 'legendary'];
        bossRarity = tierMap.at(Math.min(tierMap.length - 1, bossNum));
      }
      const item = generateEquipItem(floorNum, bossRarity);
      entities.push({ type: 'loot_equip', x: enemy.x, y: enemy.y, item, sprite: 'atk' });
    } else {
      entities.push({ type: 'loot_consumable', x: enemy.x, y: enemy.y, item: generateConsumable(), sprite: 'heal' });
    }
  }
  if (!meta.res) meta.res = { ore: 0, dust: 0, core: 0 };
  if (enemy.isBoss) {
    meta.res.core = (meta.res.core || 0) + 1;
    meta.res.ore = (meta.res.ore || 0) + 2 + rnd(3);
    meta.res.dust = (meta.res.dust || 0) + 2 + rnd(3);
    saveMeta();
  } else if (enemy.isElite) {
    const key = Math.random() < 0.5 ? 'ore' : 'dust';
    meta.res[key] = (meta.res[key] || 0) + 1 + rnd(2);
    saveMeta();
  } else if (Math.random() < 0.35) {
    const key = Math.random() < 0.6 ? 'ore' : 'dust';
    meta.res[key] = (meta.res[key] || 0) + 1;
    saveMeta();
  }
}

function checkFloorLoot() {
  if (!player || !entities) return;
  const loot = entities.find(e =>
    (e.type === 'loot_equip' || e.type === 'loot_consumable') &&
    e.x === player.x && e.y === player.y
  );
  if (loot && loot.item) {
    showLootPopup(loot);
  }
}

function showLootPopup(loot) {
  if (typeof SoundEngine !== 'undefined') SoundEngine.loot();
  const item = loot.item;
  gameState = 'loot_popup';
  overlay.style.display = 'flex';
  overlay.style.justifyContent = 'center';

  const color = item.color || '#4ade80';
  const sellPrice = Math.max(1, Math.floor((item.price || 4) / 2));
  const members = (party && party.length > 0) ? party : [player];

  let html = '<h2 style="color:#fbbf24; font-size:17px; margin-bottom:6px;">🎁 Найден трофей!</h2>';
  html += '<div style="width:100%; max-width:340px; background:rgba(255,255,255,0.07); border:1.5px solid ' + color + '; border-radius:10px; padding:10px; margin-bottom:10px; text-align:left;">' +
    '<div style="font-size:15px; font-weight:700; color:' + color + ';">' + (item.icon || '📦') + ' ' + item.name + '</div>' +
    '<div style="font-size:11px; color:#ddd; margin-top:4px;">' + formatItemStats(item) + '</div>' +
  '</div>';

  html += '<div style="font-size:11px; color:#aaa; margin-bottom:6px;">Кому в рюкзак положить?</div>';
  html += '<div style="display:flex; flex-direction:column; gap:5px; width:100%; max-width:340px;">';

  members.forEach((hero, idx) => {
    if (hero.hp <= 0) return;
    const full = hero.inventory.length >= hero.maxBag;
    const classObj = CLASSES[hero.class] || CLASSES.warrior;
    const raceObj = RACES[hero.race] || RACES.human;
    html += '<button data-give-hero="' + idx + '" ' + (full ? 'disabled' : '') + ' style="margin:0; display:flex; justify-content:space-between; align-items:center; padding:8px 12px;">' +
      '<span>' + raceObj.icon + classObj.icon + ' ' + hero.heroName + '</span>' +
      '<span style="font-size:11px;">' + (full ? 'Рюкзак полон' : ('Сумка: ' + hero.inventory.length + '/' + hero.maxBag)) + '</span>' +
    '</button>';
  });

  html += '<div style="display:flex; gap:6px; margin-top:4px;">' +
    '<button id="lootQuickSell" style="flex:1; margin:0; background:#fbbf24; color:#1e1b4b;">Продать (+' + sellPrice + '🪙)</button>' +
    '<button id="lootLeave" style="flex:1; margin:0; background:rgba(255,255,255,0.12); color:#ddd;">Оставить</button>' +
  '</div>';
  html += '</div>';

  overlay.innerHTML = html;

  overlay.querySelectorAll('[data-give-hero]').forEach(btn => {
    btn.onclick = () => {
      const targetHero = members.at(+btn.dataset.giveHero);
      if (!targetHero || targetHero.inventory.length >= targetHero.maxBag) return;
      targetHero.inventory.push(item);
      entities = entities.filter(e => e !== loot);
      showLootLog((item.icon || '') + ' ' + item.name + ' → ' + targetHero.heroName.split(' ').at(0), color);
      overlay.style.display = 'none';
      gameState = 'playing';
      updateHUD();
      draw();
    };
  });

  document.getElementById('lootQuickSell').onclick = () => {
    player.gold += sellPrice;
    if (floorNum === 0) { meta.gold = player.gold; saveMeta(); }
    entities = entities.filter(e => e !== loot);
    showLootLog('Продано: +' + sellPrice + '🪙', '#fbbf24');
    overlay.style.display = 'none';
    gameState = 'playing';
    updateHUD();
    draw();
  };

  document.getElementById('lootLeave').onclick = () => {
    overlay.style.display = 'none';
    gameState = 'playing';
    draw();
  };
}

function enemyTurnAll() {
  alliesTurnAll();
  if (player && player.skillCooldowns) {
    player.skillCooldowns = player.skillCooldowns.map(cd => Math.max(0, cd - 1));
    if (player.tempBuffs && player.tempBuffs.turns > 0) {
      player.tempBuffs.turns--;
      if (player.tempBuffs.turns === 0) recalcStats();
    }
  }
  if (!entities) return;

  bossHazardTiles = [];
  const enemies = entities.filter(e => e.type === 'enemy');
  for (const enemy of enemies) {
    if (!entities.includes(enemy) || gameState !== 'playing') return;
    enemyTurn(enemy);
    if (enemy.chargingSkill && enemy.chargingSkill.tiles) {
      bossHazardTiles.push(...enemy.chargingSkill.tiles);
    }
  }

  // Проверяем, не погибли ли все герои отряда
  const members = (party && party.length > 0) ? party : [player];
  if (members.every(m => !m || m.hp <= 0)) {
    die();
  } else if (player && player.hp <= 0) {
    // Если пал выбранный герой — переключаемся на следующего живого союзника
    const nextAliveIdx = members.findIndex(m => m && m.hp > 0);
    if (nextAliveIdx !== -1) {
      switchActiveHero(nextAliveIdx);
      showLog('⚠️ Боец пал! Управление передано: ' + player.heroName);
    }
  }
}

function enemyTurn(enemy) {
  const members = (party && party.length > 0) ? party.filter(m => m && m.hp > 0) : (player && player.hp > 0 ? [player] : []);
  if (members.length === 0) return;

  // 1. ТАКТИКА БОССА: срабатывание заряженной в прошлый ход способности
  if (enemy.isBoss && enemy.chargingSkill) {
    const skill = enemy.chargingSkill;
    enemy.chargingSkill = null;
    let hitCount = 0;

    skill.tiles.forEach(pt => {
      const victim = members.find(m => m.x === pt.x && m.y === pt.y);
      if (victim) {
        const dmg = Math.max(2, Math.round(enemy.atk * skill.mult) - (victim.def || 0));
        victim.hp -= dmg;
        hitCount++;
        spawnAttackFX(enemy.x, enemy.y, victim.x, victim.y, dmg, '#ef4444', true);
        if (victim.hp <= 0) spawnDeathFX(victim.x, victim.y);
      }
    });

    showLog('🔥 ' + enemy.name + ' применяет «' + skill.name + '»!' + (hitCount > 0 ? (' Попал по ' + hitCount + ' цел.!') : ' Вы увернулись!'));
    flashRed();
    return;
  }

  // Ищем ближайшего живого героя отряда
  const nearestHero = [...members].sort((a, b) =>
    (Math.abs(a.x - enemy.x) + Math.abs(a.y - enemy.y)) - (Math.abs(b.x - enemy.x) + Math.abs(b.y - enemy.y))
  ).at(0);

  const dx = nearestHero.x - enemy.x;
  const dy = nearestHero.y - enemy.y;
  const dist = Math.max(Math.abs(dx), Math.abs(dy));
  const aggroRange = GAME_CONFIG.enemyAggroRange || 5;
  const seesHero = (dist <= aggroRange) && hasLineOfSight(enemy.x, enemy.y, nearestHero.x, nearestHero.y);

  // 2. ПОДГОТОВКА СПОСОБНОСТИ БОССА (каждые 3 хода в бою)
  if (enemy.isBoss && seesHero) {
    enemy.bossTurnCount = (enemy.bossTurnCount || 0) + 1;
    if (enemy.bossTurnCount % (GAME_CONFIG.bossSkillEvery || 3) === 0) {
      const tiles = [];
      if (Math.random() < 0.5) {
        // Кольцо огня вокруг босса (радиус 2)
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            if (ox === 0 && oy === 0) continue;
            const tx = enemy.x + ox, ty = enemy.y + oy;
            if (map[ty] && map[ty][tx] === 1) tiles.push({ x: tx, y: ty });
          }
        }
        enemy.chargingSkill = { name: 'Кольцо пламени', tiles, mult: 1.7 };
      } else {
        // Крестовой удар по 4 направлениям на 4 клетки
        const dirs = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
        dirs.forEach(d => {
          for (let s = 1; s <= 4; s++) {
            const tx = enemy.x + d.x * s, ty = enemy.y + d.y * s;
            if (!map[ty] || map[ty][tx] === 0) break;
            tiles.push({ x: tx, y: ty });
          }
        });
        enemy.chargingSkill = { name: 'Разлом земли', tiles, mult: 1.9 };
      }
      showLog('⚠️ ' + enemy.name + ' готовит «' + enemy.chargingSkill.name + '»! Отойдите с красных клеток!');
      return;
    }
  }

  // 3. Обычная атака вплотную по ближайшему герою
  if (Math.abs(dx) + Math.abs(dy) === 1) {
    const isEnemyCrit = Math.random() < 0.15;
    const rawEnemyDmg = Math.max(Math.ceil(enemy.atk * 0.25), enemy.atk - (nearestHero.def || 0) + rnd(3));
    const dmg = isEnemyCrit ? Math.round(rawEnemyDmg * 1.5) : rawEnemyDmg;

    nearestHero.hp -= dmg;
    if (typeof SoundEngine !== 'undefined') SoundEngine.enemyHit();
    spawnAttackFX(enemy.x, enemy.y, nearestHero.x, nearestHero.y, dmg, isEnemyCrit ? '#f97316' : '#ef4444', isEnemyCrit);

    if (enemy.eliteTrait === 'vampire') {
      enemy.hp = Math.min(enemy.maxhp, enemy.hp + Math.max(2, Math.round(dmg * 0.35)));
    }

    showLog((isEnemyCrit ? '💥 КРИТ! ' : '') + enemy.name + ' бьёт ' + nearestHero.heroName.split(' ').at(0) + ' на ' + dmg + '!');
    flashRed();
    if (nearestHero.hp <= 0) spawnDeathFX(nearestHero.x, nearestHero.y);
    return;
  }

  // 4. Преследование героя или движение бродячего патруля
  let targetX = null, targetY = null;
  if (seesHero) {
    targetX = nearestHero.x;
    targetY = nearestHero.y;
  } else if (enemy.isPatrol && enemy.patrolWaypoints && enemy.patrolWaypoints.length > 0) {
    const wp = enemy.patrolWaypoints.at(enemy.wpIdx || 0);
    if (enemy.x === wp.x && enemy.y === wp.y) {
      enemy.wpIdx = ((enemy.wpIdx || 0) + 1) % enemy.patrolWaypoints.length;
    }
    const nextWp = enemy.patrolWaypoints.at(enemy.wpIdx || 0);
    targetX = nextWp.x;
    targetY = nextWp.y;
  }

  if (targetX === null) return;

  const step = findNextStepBFS(enemy.x, enemy.y, targetX, targetY, null);
  if (!step) return;

  const blockedByHero = members.some(m => m.x === step.x && m.y === step.y);
  const blockedByEntity = entities.some(e => e !== enemy && e.type !== 'door' && e.type !== 'stairs' && e.x === step.x && e.y === step.y);
  if (blockedByHero || blockedByEntity) return;

  const doorAt = entities.find(e => e.type === 'door' && !e.open && e.x === step.x && e.y === step.y);
  if (doorAt) {
    doorAt.open = true;
    return;
  }

  enemy.x = step.x;
  enemy.y = step.y;
}

// ===================== УРОВНИ, СМЕРТЬ, ХАБ, МАГАЗИН И СКЛАД =====================
function useClassSkill(idx) {
  syncGameState();
  if (gameState !== 'playing' || pendingLevelUp || !player) return;
  const classObj = CLASSES[player.class];
  if (!classObj || !classObj.skills[idx]) return;
  if (player.skillCooldowns[idx] > 0) {
    showLog('Умение перезаряжается: ещё ' + player.skillCooldowns[idx] + ' ход.');
    return;
  }

  const sk = classObj.skills[idx];
  const visibleEnemies = entities.filter(e =>
    e.type === 'enemy' && hasLineOfSight(player.x, player.y, e.x, e.y)
  );

  // Поиск целей в зависимости от типа умения
  let targets = [];
  if (sk.type === 'aoe_melee') {
    targets = visibleEnemies.filter(e => Math.max(Math.abs(e.x - player.x), Math.abs(e.y - player.y)) <= 1);
    if (targets.length === 0) { showLog('Рядом нет врагов!'); return; }
  } else if (sk.type === 'aoe_ranged' || sk.type === 'heal_and_nuke') {
    const rad = sk.radius || 3;
    targets = visibleEnemies.filter(e => Math.max(Math.abs(e.x - player.x), Math.abs(e.y - player.y)) <= rad);
    if (sk.type === 'aoe_ranged' && targets.length === 0) { showLog('Нет целей в радиусе ' + rad + ' кл.'); return; }
  } else if (sk.type === 'single_phys' || sk.type === 'single_mag') {
    const rad = sk.radius || (player.range || 1);
    targets = visibleEnemies
      .filter(e => Math.max(Math.abs(e.x - player.x), Math.abs(e.y - player.y)) <= rad)
      .sort((a, b) => (Math.abs(a.x - player.x) + Math.abs(a.y - player.y)) - (Math.abs(b.x - player.x) + Math.abs(b.y - player.y)))
      .slice(0, 1);
    if (targets.length === 0) { showLog('Нет врагов в радиусе умения!'); return; }
  }

  // Эффекты лечения и защиты
  if (sk.type === 'buff_def') {
    player.tempBuffs = { def: sk.val || 5, turns: sk.dur || 3 };
    player.hp = Math.min(player.maxhp, player.hp + Math.round(player.maxhp * 0.1));
    recalcStats();
    showLog('🛡️ ' + sk.name + ': +' + sk.val + ' брони на ' + sk.dur + ' х.');
  } else if (sk.type === 'heal_mag') {
    const healAmt = Math.max(5, Math.round((player.magAtk || 3) * (sk.mult || 1.5)));
    player.hp = Math.min(player.maxhp, player.hp + healAmt);
    showLog('💠 ' + sk.name + ': +' + healAmt + ' HP');
  } else if (sk.type === 'heal_pct') {
    const members = (party && party.length > 0) ? party : [player];
    const alive = members.filter(m => m && m.hp > 0);
    // Ищем бойца с самым низким % HP в отряде
    const targetAlly = alive.sort((a, b) => (a.hp / a.maxhp) - (b.hp / b.maxhp)).at(0) || player;
    const healAmt = Math.max(5, Math.round(targetAlly.maxhp * ((sk.val || 30) / 100)));
    targetAlly.hp = Math.min(targetAlly.maxhp, targetAlly.hp + healAmt);
    const shortName = targetAlly.heroName ? targetAlly.heroName.split(' ').at(0) : 'Героя';
    showLog('💚 ' + sk.name + ': +' + healAmt + ' HP (' + shortName + ')');
  } else if (sk.type === 'heal_and_nuke') {
    player.hp = player.maxhp;
  } else if (sk.type === 'party_buff_atk') {
    const members = (party && party.length > 0) ? party : [player];
    members.forEach(m => {
      if (m.hp > 0) {
        m.tempBuffs = { def: (m.tempBuffs && m.tempBuffs.def) || 0, dmgPct: sk.val || 25, turns: sk.dur || 3 };
        recalcStats(m);
      }
    });
    showLog('📯 ' + sk.name + ': +' + sk.val + '% урона всему отряду!');
  } else if (sk.type === 'party_buff_def') {
    const members = (party && party.length > 0) ? party : [player];
    members.forEach(m => {
      if (m.hp > 0) {
        m.tempBuffs = { def: sk.val || 4, dmgPct: (m.tempBuffs && m.tempBuffs.dmgPct) || 0, turns: sk.dur || 3 };
        recalcStats(m);
      }
    });
    showLog('🔰 ' + sk.name + ': +' + sk.val + ' брони всему отряду!');
  } else if (sk.type === 'party_heal') {
    const members = (party && party.length > 0) ? party : [player];
    members.forEach(m => {
      if (m.hp > 0) m.hp = Math.min(m.maxhp, m.hp + Math.round(m.maxhp * ((sk.val || 20) / 100)));
    });
    showLog('🎶 ' + sk.name + ': лечение всего отряда!');
  } else if (sk.type === 'party_ult') {
    const members = (party && party.length > 0) ? party : [player];
    members.forEach(m => {
      if (m.hp > 0) {
        m.hp = Math.min(m.maxhp, m.hp + Math.round(m.maxhp * 0.35));
        m.tempBuffs = { def: 6, dmgPct: 40, turns: 4 };
        recalcStats(m);
      }
    });
    showLog('👑 ' + sk.name + ': мощнейшее усиление всего отряда!');
  }


  // Нанесение урона выбранным целям
  if (targets.length > 0) {
    const isMag = sk.type.includes('mag') || sk.type === 'heal_and_nuke' || (classObj.id === 'mage' || classObj.id === 'priest');
    const basePower = isMag ? Math.max(2, player.magAtk) : Math.max(2, player.atk);
    let totalHit = 0;

    targets.forEach(enemy => {
      const defCut = (isMag || sk.ignoreDef) ? 0 : Math.max(0, (enemy.def || 0) - player.armorPen);
      let dmg = Math.max(1, Math.round((basePower * (sk.mult || 1)) - defCut));
      dmg = Math.round(dmg * (1 + player.dmgPct / 100));
      const isCrit = sk.forceCrit || (Math.random() * 100 < player.critChance);
      if (isCrit) dmg = Math.round(dmg * GAME_CONFIG.baseCritMult);

      enemy.hp -= dmg;
      spawnAttackFX(player.x, player.y, enemy.x, enemy.y, dmg, isMag ? '#c084fc' : '#f97316', isCrit);
      if (typeof SoundEngine !== 'undefined') { isMag ? SoundEngine.hitMag(isCrit) : SoundEngine.hitPhys(isCrit); }
      totalHit += dmg;
      if (enemy.hp <= 0) {
        spawnDeathFX(enemy.x, enemy.y);
        entities = entities.filter(e => e !== enemy);
        dropLootFromEnemy(enemy);
        gainExp(enemy.exp);
        if (enemy.isBoss) {
          const stairs = entities.find(e => e.type === 'stairs');
          if (stairs) stairs.locked = false;
        }
      }
    });

    if (sk.healPct) {
      player.hp = Math.min(player.maxhp, player.hp + Math.round(player.maxhp * (sk.healPct / 100)));
    }
    showLog(sk.icon + ' ' + sk.name + ': ' + totalHit + ' урона (' + targets.length + ' цел.)');
    flashRed();
  }

  player.skillCooldowns[idx] = sk.cd;
  enemyTurnAll();
  updateHUD();
  draw();
}

function assignToQuickBar(slotIdx, itemName) {
  if (!player.quickBar) player.quickBar = new Array(2).fill(null);
  // Если этот предмет уже стоял в другом слоте — очищаем старый слот
  const otherSlot = slotIdx === 0 ? 1 : 0;
  if (player.quickBar.at(otherSlot) === itemName) {
    player.quickBar[otherSlot] = null;
  }
  player.quickBar[slotIdx] = itemName;
  showLog('Назначено в слот ' + (slotIdx + 1) + ': ' + itemName);
  renderActionBar();
  if (gameState === 'inventory') showInventory();
}

function showSkillsGuide() {
  if (!player) return;
  gameState = 'skills_guide';
  overlay.style.display = 'flex';
  overlay.style.justifyContent = 'center';

  const rObj = RACES[player.race] || RACES.human;
  const cObj = CLASSES[player.class] || CLASSES.warrior;
  const specObj = (player.spec && SPECIALIZATIONS[player.class]) ? SPECIALIZATIONS[player.class][player.spec] : null;

  let html = '<h2 style="color:#60a5fa; font-size:17px; margin-bottom:4px;">' + rObj.icon + cObj.icon + ' ' + player.heroName + '</h2>';
  html += '<div style="font-size:11px; color:#ccc; margin-bottom:8px;">' + rObj.name + ' · ' + cObj.name + (specObj ? (' (' + specObj.name + ')') : '') + '</div>';

  // Пассивки расы и класса
  html += '<div class="passive-box" style="margin-bottom:8px;">' +
    '<div><b>' + rObj.icon + ' ' + rObj.passiveName + ':</b> ' + rObj.passiveDesc + '</div>' +
    '<div style="margin-top:2px;"><b>' + cObj.icon + ' ' + cObj.passiveName + ':</b> ' + cObj.passiveDesc + '</div>' +
  '</div>';

  // Список всех 4 активных умений
  cObj.skills.forEach((sk, i) => {
    const cd = player.skillCooldowns.at(i) || 0;
    html += '<div class="skill-desc-card' + (sk.isUlt ? ' ult' : '') + '">' +
      '<div style="display:flex; justify-content:space-between; font-weight:700; font-size:12px;">' +
        '<span>' + sk.icon + ' ' + sk.name + (sk.isUlt ? ' <span style="color:#fbbf24;">[УЛЬТА]</span>' : '') + '</span>' +
        '<span style="color:#94a3b8; font-size:11px;">КД: ' + sk.cd + ' х.' + (cd > 0 ? (' (ост. ' + cd + ')') : '') + '</span>' +
      '</div>' +
      '<div style="font-size:11px; color:#ddd; margin-top:2px;">' + sk.desc + '</div>' +
    '</div>';
  });

  html += '<button id="closeSkillsGuide" style="margin-top:6px;">Закрыть</button>';
  overlay.innerHTML = html;

  document.getElementById('closeSkillsGuide').onclick = () => {
    overlay.style.display = 'none';
    gameState = 'playing';
    draw();
  };
}

const skillInfoBtn = document.getElementById('skillInfoBtn');
if (skillInfoBtn) {
  skillInfoBtn.onclick = () => {
    if (gameState === 'skills_guide') {
      overlay.style.display = 'none';
      gameState = 'playing';
      draw();
      return;
    }
    showSkillsGuide();
  };
}

function renderActionBar() {
  if (!player || !skillSlotsEl || !quickSlotsEl) return;
  const classObj = CLASSES[player.class] || CLASSES.warrior;

  // 4 кнопки умений класса
  skillSlotsEl.innerHTML = '';
  classObj.skills.forEach((sk, idx) => {
    const cd = player.skillCooldowns.at(idx) || 0;
    const btn = document.createElement('button');
    btn.className = 'skill-btn' + (sk.isUlt ? ' ult' : '');
    btn.disabled = cd > 0;
    btn.title = sk.name + ': ' + sk.desc;
    btn.innerHTML = sk.icon + (cd > 0 ? '<span class="cd-badge">' + cd + '</span>' : '');
    btn.onclick = () => useClassSkill(idx);
    skillSlotsEl.appendChild(btn);
  });

  // 2 быстрых слота под назначенные игроком расходники
  quickSlotsEl.innerHTML = '';
  if (!player.quickBar) player.quickBar = new Array(2).fill(null);

  for (let slotIdx = 0; slotIdx < 2; slotIdx++) {
    const assignedName = player.quickBar.at(slotIdx);
    const btn = document.createElement('button');
    btn.className = 'quick-btn';

    if (assignedName) {
      const matchingItems = player.inventory.filter(x => x.type === 'consumable' && x.name === assignedName);
      const count = matchingItems.length;
      const sample = matchingItems.at(0) || CONSUMABLES.find(c => c.name === assignedName);
      const icon = sample ? (sample.icon || '🧪') : '🧪';

      btn.innerHTML = icon + '<span class="quick-count">' + count + '</span>';
      btn.title = assignedName + ' (в рюкзаке: ' + count + ')';

      if (count === 0) {
        btn.disabled = true;
        btn.style.opacity = '0.35';
      } else {
        btn.onclick = () => {
          if (gameState !== 'playing') return;
          const invIdx = player.inventory.findIndex(x => x.type === 'consumable' && x.name === assignedName);
          if (invIdx === -1) return;
          const item = player.inventory.at(invIdx);

          if (item.effect === 'heal') {
            player.hp = Math.min(player.maxhp, player.hp + item.value);
            showLog('🧪 ' + item.name + ' (+' + item.value + ' HP)');
          } else if (item.effect === 'damage') {
            const nearest = entities
              .filter(e => e.type === 'enemy' && hasLineOfSight(player.x, player.y, e.x, e.y))
              .sort((a, b) => (Math.abs(a.x - player.x) + Math.abs(a.y - player.y)) - (Math.abs(b.x - player.x) + Math.abs(b.y - player.y)))
              .at(0);
            if (!nearest) { showLog('Нет видимых врагов для бомбы'); return; }
            nearest.hp -= item.value;
            showLog('💣 Бомба: -' + item.value + ' HP (' + nearest.name + ')');
            if (nearest.hp <= 0) {
              entities = entities.filter(e => e !== nearest);
              dropLootFromEnemy(nearest);
              gainExp(nearest.exp);
              if (nearest.isBoss) {
                const stairs = entities.find(e => e.type === 'stairs');
                if (stairs) stairs.locked = false;
              }
            }
          } else if (item.effect.startsWith('buff_')) {
            const st = item.effect.replace('buff_', '');
            player.baseStats[st] = (player.baseStats[st] || 0) + item.value;
            recalcStats();
            showLog(STAT_DEFS[st].name + ' +' + item.value);
          }

          player.inventory.splice(invIdx, 1);
          updateHUD();
          draw();
        };
      }
    } else {
      btn.disabled = true;
      btn.style.opacity = '0.35';
      btn.title = 'Пустой слот (назначьте расходник в рюкзаке)';
      btn.innerHTML = '·';
    }
    quickSlotsEl.appendChild(btn);
  }
}

let levelUpQueue = []; // Очередь героев, которым нужно распределить статы за уровень

function gainExp(n) {
  const members = (party && party.length > 0) ? party : [player];
  const alive = members.filter(h => h && h.hp > 0);
  if (alive.length === 0) return;

  const maxPartyLvl = Math.max(...alive.map(h => h.level));

  alive.forEach(hero => {
    const lvlDiff = Math.max(0, maxPartyLvl - hero.level);
    const catchUpMult = Math.min(2.5, 1 + lvlDiff * 0.25);
    const finalExp = Math.max(1, Math.round(n * catchUpMult));
    gainExpForHero(hero, finalExp);
  });

  processNextLevelUp();
}

function gainExpForHero(hero, n) {
  const maxLvl = GAME_CONFIG.maxLevel || 40;
  if (!hero || hero.level >= maxLvl) return;
  hero.exp += n;

  while (hero.exp >= hero.expNext && hero.level < maxLvl) {
    hero.exp -= hero.expNext;
    hero.level++;
    hero.expNext = Math.floor(hero.expNext * 1.45) + 3;
    hero.baseStats.sta += 1;

    if (hero.level % (GAME_CONFIG.talentEveryLevels || 5) === 0) {
      hero.talentPoints = (hero.talentPoints || 0) + 1;
    }

    recalcStats(hero);
    hero.hp = hero.maxhp;

    // Ставим этого героя в очередь на ручное распределение очков
    levelUpQueue.push(hero);
  }
}

function processNextLevelUp() {
  if (pendingLevelUp) return;
  if (!levelUpQueue || levelUpQueue.length === 0) {
    gameState = 'playing';
    overlay.style.display = 'none';
    updateHUD();
    draw();
    return;
  }
  const nextHero = levelUpQueue.shift();
  pendingLevelUp = true;
  showLevelUp(nextHero);
}

function showSpecChoice(onDone, targetHero = player) {
  gameState = 'spec_choice';
  overlay.style.display = 'flex';
  overlay.style.justifyContent = 'center';

  const classObj = CLASSES[targetHero.class] || CLASSES.warrior;
  const raceObj = RACES[targetHero.race] || RACES.human;
  const specs = SPECIALIZATIONS[targetHero.class] || {};

  let html = '<h2 style="color:#fbbf24; margin-bottom:4px;">🌟 Выбор специализации</h2>';
  html += '<div style="font-size:14px; font-weight:700; color:#4ade80; margin-bottom:6px;">' + raceObj.icon + classObj.icon + ' ' + targetHero.heroName + ' · Ур. ' + targetHero.level + '</div>';
  html += '<p style="font-size:11px; color:#ccc; margin:0 0 10px;">Выберите путь развития для этого бойца:</p>';

  for (let sk in specs) {
    const sp = specs[sk];
    html += '<div class="spec-card" data-pick-spec="' + sk + '">' +
      '<div style="font-size:15px; font-weight:700; color:#4ade80;">' + sp.icon + ' ' + sp.name + '</div>' +
      '<div style="font-size:11px; color:#ddd; margin-top:3px;">' + sp.desc + '</div>' +
    '</div>';
  }
  overlay.innerHTML = html;

  overlay.querySelectorAll('[data-pick-spec]').forEach(el => {
    el.onclick = () => {
      targetHero.spec = el.dataset.pickSpec;
      gameState = 'playing';
      recalcStats(targetHero);
      targetHero.hp = targetHero.maxhp;
      showLog(targetHero.heroName.split(' ').at(0) + ' выбрал специализацию: ' + specs[targetHero.spec].name + '!');
      if (onDone) onDone();
      else showTalents();
    };
  });
}

function showLevelUp(targetHero = player) {
  if (typeof SoundEngine !== 'undefined') SoundEngine.levelUp();
  gameState = 'levelup';
  overlay.style.display = 'flex';
  overlay.style.justifyContent = 'center';

  const rObj = RACES[targetHero.race] || RACES.human;
  const cObj = CLASSES[targetHero.class] || CLASSES.warrior;
  const st = targetHero.stats || targetHero.baseStats;

  overlay.innerHTML =
    '<div style="background:rgba(74,222,128,0.12); border:1px solid #4ade80; border-radius:10px; padding:8px 14px; margin-bottom:8px; width:100%; max-width:340px;">' +
      '<div style="font-size:15px; font-weight:800; color:#4ade80;">' + rObj.icon + cObj.icon + ' ' + targetHero.heroName + '</div>' +
      '<div style="font-size:13px; color:#fbbf24; font-weight:700;">⭐ Новый уровень: ' + targetHero.level + '!</div>' +
      '<div style="font-size:10px; color:#ccc; margin-top:4px;">💪' + st.str + ' · 🫀' + st.sta + ' · ⚡' + st.agi + ' · 🔮' + st.int + '</div>' +
    '</div>' +
    '<p style="margin:0 0 8px; font-size:12px;">Выберите бонус (+1 Выносливость уже добавлена):</p>' +
    '<button data-stat="str">💪 Сила +2</button>' +
    '<button data-stat="sta">🫀 Выносливость +2</button>' +
    '<button data-stat="agi">⚡ Ловкость +2</button>' +
    '<button data-stat="int">🔮 Интеллект +2</button>';

  overlay.querySelectorAll('button').forEach(b => {
    b.onclick = () => {
      const statKey = b.dataset.stat;
      targetHero.baseStats[statKey] += 2;
      recalcStats(targetHero);
      targetHero.hp = targetHero.maxhp;
      pendingLevelUp = false;
      updateHUD();

      const unlockLvl = GAME_CONFIG.specUnlockLevel || 5;
      if (targetHero.level >= unlockLvl && !targetHero.spec) {
        showSpecChoice(() => {
          processNextLevelUp();
        }, targetHero);
        return;
      }

      processNextLevelUp();
    };
  });
}

function showTalents() {
  if (!player || pendingLevelUp) return;
  const unlockLvl = GAME_CONFIG.specUnlockLevel || 5;

  if (player.level < unlockLvl) {
    showLog('Специализация и таланты откроются на ' + unlockLvl + ' уровне (сейчас ' + player.level + ' ур.)');
    return;
  }


  if (!player.spec) {
    showSpecChoice(() => showTalents());
    return;
  }

  gameState = 'talents';
  overlay.style.display = 'flex';
  overlay.style.justifyContent = 'center';

  const specObj = SPECIALIZATIONS[player.class][player.spec];
  let html = '<h2 style="color:#4ade80">' + specObj.icon + ' ' + specObj.name + '</h2>';
  html += '<div style="font-size:11px; color:#bbb; margin-bottom:6px;">' + specObj.desc + '</div>';
  html += '<div style="font-size:13px; color:#fbbf24; font-weight:700; margin-bottom:10px;">Очков талантов: ' + (player.talentPoints || 0) + '</div>';

  specObj.tree.forEach(node => {
    const rank = player.talents[node.id] || 0;
    const maxed = rank >= node.maxRank;
    const canLearn = !maxed && (player.talentPoints || 0) > 0;
    html += '<div class="talent-row">' +
      '<div style="flex:1;">' +
        '<div style="font-weight:700; font-size:12px;">' + node.icon + ' ' + node.name + ' <span style="color:#a78bfa;">(' + rank + '/' + node.maxRank + ')</span></div>' +
        '<div style="font-size:10px; color:#aaa;">' + node.desc + '</div>' +
      '</div>' +
      '<button data-learn="' + node.id + '" ' + (canLearn ? '' : 'disabled') + '>' + (maxed ? 'MAX' : '+1') + '</button>' +
    '</div>';
  });

  html += '<button id="closeTalents" style="margin-top:8px;">Закрыть</button>';
  overlay.innerHTML = html;

  overlay.querySelectorAll('[data-learn]').forEach(b => {
    b.onclick = () => {
      const id = b.dataset.learn;
      const node = specObj.tree.find(n => n.id === id);
      const cur = player.talents[id] || 0;
      if (node && cur < node.maxRank && player.talentPoints > 0) {
        player.talents[id] = cur + 1;
        player.talentPoints--;
        recalcStats();
        updateHUD();
        showTalents();
      }
    };
  });

  document.getElementById('closeTalents').onclick = () => {
    overlay.style.display = 'none';
    gameState = 'playing';
    draw();
  };
}

function computeSouls() {
  if (!player) return 0;
  return Math.max(0, floorNum - 1) * 2 + Math.max(0, player.level - 1) * 2 + Math.floor(player.gold / 5);
}

function die() {
  if (gameState === 'dead') return;
  gameState = 'dead';
  const earned = computeSouls();
  meta.souls += earned;
  meta.gold += player.gold;
  meta.totalRuns++;
  meta.bestFloor = Math.max(meta.bestFloor, floorNum);
  saveMeta();

  overlay.style.display = 'flex';
  overlay.style.justifyContent = 'center';
  overlay.innerHTML =
    '<h2 style="color:#ef4444">💀 Ты погиб</h2>' +
    '<p>Этаж: ' + floorNum + ' · Уровень: ' + player.level + '</p>' +
    '<p style="color:#a78bfa; font-size:18px; margin:8px 0">💎 +' + earned + ' душ</p>' +
    '<p style="color:#fbbf24; font-size:13px;">🪙 Золото (' + player.gold + ') сохранено в Хабе</p>' +
    '<button id="toHub">В зал героя</button>';
  document.getElementById('toHub').onclick = showHub;
  savePartyProgress()
}

function flashRed() {
  canvas.style.boxShadow = '0 0 30px rgba(239,68,68,0.8)';
  setTimeout(() => { canvas.style.boxShadow = '0 0 30px rgba(74,222,128,0.15)'; }, 150);
}

function showHub() {
  gameState = 'hub';
  overlay.style.display = 'flex';
  overlay.style.justifyContent = 'center';

  const curRace = RACES[selectedRace] || RACES.human;
  const curClass = CLASSES[selectedClass] || CLASSES.warrior;
  const hasSavedGame = meta.hasSave && meta.roster && meta.roster.length > 0;

  let html = '<h2 style="color:#4ade80; margin-bottom:4px;">⚔️ Подземелье RPG</h2>';

  if (hasSavedGame) {
    const leaderSave = meta.roster.find(h => h.isLeader) || meta.roster.at(0);
    const lClass = CLASSES[leaderSave.class] || CLASSES.warrior;
    const lRace = RACES[leaderSave.race] || RACES.human;
    html += '<div style="width:100%; max-width:340px; background:rgba(74,222,128,0.12); border:1.5px solid #4ade80; border-radius:10px; padding:8px; margin-bottom:8px;">' +
      '<div style="font-size:12px; font-weight:700;">' + lRace.icon + lClass.icon + ' ' + leaderSave.heroName + ' · Ур.' + leaderSave.level + ' (Героев: ' + meta.roster.length + ')</div>' +
      '<div style="font-size:10px; color:#ccc; margin:2px 0 6px;">🪙 ' + meta.gold + ' · 📜 Свитков: ' + (meta.scrolls || 0) + ' · Рекорд: эт. ' + meta.bestFloor + '</div>' +
      '<button id="continueRun" style="width:100%; margin:0; background:#4ade80; color:#052e16; font-size:14px; padding:9px;">▶️ Продолжить игру</button>' +
    '</div>';
  }

  html += '<div style="font-size:11px; color:#aaa; margin-bottom:4px;">' + (hasSavedGame ? 'ИЛИ НАЧАТЬ НОВОЕ ПУТЕШЕСТВИЕ:' : 'ВЫБЕРИТЕ РАСУ И КЛАСС ГЕРОЯ:') + '</div>';

  // Выбор расы
  html += '<div class="pick-grid">';
  for (let rk in RACES) {
    const r = RACES[rk];
    html += '<div class="pick-card' + (rk === selectedRace ? ' active' : '') + '" data-race="' + rk + '">' +
      '<span class="ico">' + r.icon + '</span>' + r.name + '</div>';
  }
  html += '</div>';

  // Выбор стартового класса (исключаем tavernOnly, например Знаменосца)
  html += '<div class="pick-grid" style="grid-template-columns: repeat(5, 1fr);">';
  for (let ck in CLASSES) {
    const c = CLASSES[ck];
    if (c.tavernOnly) continue;
    html += '<div class="pick-card' + (ck === selectedClass ? ' active' : '') + '" data-class="' + ck + '">' +
      '<span class="ico">' + c.icon + '</span>' + c.name + '</div>';
  }
  html += '</div>';

  html += '<div class="passive-box">' +
    '<div><b>' + curRace.icon + ' ' + curRace.passiveName + ':</b> ' + curRace.passiveDesc + '</div>' +
    '<div style="margin-top:2px;"><b>' + curClass.icon + ' ' + curClass.passiveName + ':</b> ' + curClass.passiveDesc + '</div>' +
  '</div>';

  html += '<button id="startNewRun" style="background:#fbbf24; color:#000; width:100%; max-width:340px; padding:9px; font-size:14px; margin:0;">🆕 Новая игра</button>';

  overlay.innerHTML = html;

  overlay.querySelectorAll('[data-race]').forEach(el => el.onclick = () => { selectedRace = el.dataset.race; showHub(); });
  overlay.querySelectorAll('[data-class]').forEach(el => el.onclick = () => { selectedClass = el.dataset.class; showHub(); });

  const contBtn = document.getElementById('continueRun');
  if (contBtn) contBtn.onclick = () => startRun(true);

  document.getElementById('startNewRun').onclick = () => {
    if (hasSavedGame && !confirm('Начать новую игру? Текущий отряд и прогресс будут перезаписаны!')) return;
    startRun(false);
  };
}

function startRun(isContinue = false) {
  floorNum = 0;
  shopStock = [];
  selectedInv = null;
  pendingLevelUp = false;
  levelUpQueue = [];

  if (isContinue && meta.hasSave && meta.roster && meta.roster.length > 0) {
    if (!meta.res) meta.res = { ore: 0, dust: 0, core: 0 };
    const activeIds = meta.activeUids && meta.activeUids.length > 0 ? meta.activeUids : [meta.roster.at(0).uid];
    party = activeIds
      .map(id => meta.roster.find(r => r.uid === id))
      .filter(Boolean)
      .map(saved => {
        const h = JSON.parse(JSON.stringify(saved));
        h.skillCooldowns = new Array(4).fill(0);
        h.tempBuffs = { def: 0, dmgPct: 0, turns: 0 };
        recalcStats(h);
        h.hp = h.maxhp;
        return h;
      });
    if (party.length === 0) party = [JSON.parse(JSON.stringify(meta.roster.at(0)))];
  } else {
    meta = {
      hasSave: true, souls: 0, gold: 0, scrolls: 0,
      res: { ore: 0, dust: 0, core: 0 },
      levels: {}, totalRuns: 0, bestFloor: 0,
      stash: [], roster: [], tavernPool: [], defeatedBossFloors: []
    };
    const leader = createHeroUnit(selectedRace, selectedClass, 'Герой (' + CLASSES[selectedClass].name + ')', true);
    meta.roster = [leader];
    party = [leader];
    generateTavernPool();
  }

  activeHeroIdx = 0;
  player = party.at(0);
  player.gold = meta.gold;
  savePartyProgress();

  gameState = 'playing';
  overlay.style.display = 'none';
  overlay.style.justifyContent = 'center';
  gameHud.style.display = 'flex';
  gameControls.style.display = 'grid';
  expWrap.style.display = 'flex';
  if (actionBar) actionBar.style.display = 'flex';
  if (partyBar) partyBar.style.display = 'grid';

  generateFloor(0);
  if (typeof SoundEngine !== 'undefined') SoundEngine.startMusic(false);
  showLog('Хаб: сверху Склад 📦, справа Торговец 🏪, снизу Таверна 🍺, слева спуск.');
  updateHUD();
  draw();
}

function showShop() {
  gameState = 'shop';
  overlay.style.display = 'flex';
  overlay.style.justifyContent = 'flex-start';

  if (shopStock.length === 0) {
    shopStock.push(generateEquipItem(Math.max(1, meta.bestFloor)));
    shopStock.push(generateEquipItem(Math.max(1, meta.bestFloor)));
    shopStock.push(generateConsumable());
    shopStock.push(generateConsumable());
  }

  let html = '<h2 style="color:#fbbf24">🏪 Торговец</h2>';
  html += '<p style="margin:0 0 8px">Золото: <span style="color:#fbbf24;font-weight:bold">🪙 ' + player.gold + '</span></p>';
  html += '<div class="shop-list">';
  shopStock.forEach((item, idx) => {
    const canAfford = player.gold >= item.price;
    const color = item.color || '#e5e5e5';
    html += '<div class="shop-item" style="border-left: 3px solid ' + color + ';">' +
      '<div class="info"><div class="name" style="color:' + color + '">' + (item.icon || '') + ' ' + item.name + '</div>' +
      '<div class="desc">' + formatItemStats(item) + '</div></div>' +
      '<button data-idx="' + idx + '" ' + (canAfford ? '' : 'disabled') + '>🪙 ' + item.price + '</button>' +
    '</div>';
  });
  html += '</div><button id="closeShop">Закрыть</button>';
  overlay.innerHTML = html;

  overlay.querySelectorAll('.shop-item button').forEach(b => {
    b.onclick = () => {
      const idx = +b.dataset.idx, item = shopStock.at(idx);
      if (player.gold >= item.price) {
        if (item.effect === 'scroll') {
          player.gold -= item.price;
          if (floorNum === 0) meta.gold = player.gold;
          meta.scrolls = (meta.scrolls || 0) + 1;
          saveMeta();
          shopStock.splice(idx, 1);
          showLog('Получен 📜 Свиток найма для Таверны!');
          updateHUD();
          showShop();
          return;
        }
        if (player.inventory.length >= player.maxBag) {
          showLog('Рюкзак полон!');
          return;
        }
        player.gold -= item.price;
        if (floorNum === 0) { meta.gold = player.gold; saveMeta(); }
        player.inventory.push(item);
        shopStock.splice(idx, 1);
        updateHUD();
        showShop();
      }
    };
  });
  document.getElementById('closeShop').onclick = () => { overlay.style.display = 'none'; gameState = 'playing'; draw(); };
}

function showBlacksmith() {
  gameState = 'blacksmith';
  overlay.style.display = 'flex';
  overlay.style.justifyContent = 'center';

  if (!meta.res) meta.res = { ore: 0, dust: 0, core: 0 };

  let html = '<h2 style="color:#f97316; margin-bottom:4px;">⚒️ Кузница Сетов</h2>';
  html += '<div style="display:flex; gap:10px; font-size:12px; margin-bottom:8px; background:rgba(255,255,255,0.06); padding:6px 12px; border-radius:8px;">' +
    '<span>🪨 ' + (meta.res.ore || 0) + '</span>' +
    '<span>✨ ' + (meta.res.dust || 0) + '</span>' +
    '<span>💎 ' + (meta.res.core || 0) + '</span>' +
    '<span style="color:#fbbf24;">🪙 ' + player.gold + '</span>' +
  '</div>';

  html += '<div style="width:100%; max-width:360px; max-height:240px; overflow-y:auto;">';
  CRAFT_RECIPES.forEach((rec, idx) => {
    const setObj = ITEM_SETS[rec.setId];
    const hasOre  = (meta.res.ore || 0) >= rec.cost.ore;
    const hasDust = (meta.res.dust || 0) >= rec.cost.dust;
    const hasCore = (meta.res.core || 0) >= rec.cost.core;
    const hasGold = player.gold >= rec.gold;
    const canCraft = hasOre && hasDust && hasCore && hasGold;

    const costParts = [];
    if (rec.cost.ore)  costParts.push('🪨' + rec.cost.ore);
    if (rec.cost.dust) costParts.push('✨' + rec.cost.dust);
    if (rec.cost.core) costParts.push('💎' + rec.cost.core);
    costParts.push('🪙' + rec.gold);

    html += '<div class="shop-item" style="border-left: 3px solid ' + setObj.color + '; margin-bottom:5px;">' +
      '<div class="info">' +
        '<div class="name" style="color:' + RARITIES[rec.rarity].color + '">' + rec.icon + ' ' + rec.name + '</div>' +
        '<div class="desc" style="color:' + setObj.color + '; font-weight:600;">Сет: ' + setObj.name + '</div>' +
        '<div class="desc">Цена: ' + costParts.join(' ') + '</div>' +
      '</div>' +
      '<button data-craft="' + idx + '" ' + (canCraft ? '' : 'disabled') + ' style="background:#f97316; color:#fff;">Выковать</button>' +
    '</div>';
  });
  html += '</div>';

  html += '<button id="closeSmith" style="margin-top:8px;">Закрыть</button>';
  overlay.innerHTML = html;

  overlay.querySelectorAll('[data-craft]').forEach(b => {
    b.onclick = () => {
      const rec = CRAFT_RECIPES.at(+b.dataset.craft);
      if (!rec) return;
      if (player.inventory.length >= player.maxBag) {
        showLog('Рюкзак полон! Освободите место.');
        return;
      }
      meta.res.ore  -= rec.cost.ore;
      meta.res.dust -= rec.cost.dust;
      meta.res.core -= rec.cost.core;
      player.gold   -= rec.gold;
      meta.gold = player.gold;

      const crafted = createCraftedItem(rec);
      player.inventory.push(crafted);
      savePartyProgress();
      showLog('⚒️ Выковано: ' + crafted.name + '!');
      updateHUD();
      showBlacksmith();
    };
  });

  document.getElementById('closeSmith').onclick = () => {
    overlay.style.display = 'none';
    gameState = 'playing';
    draw();
  };
}

function showStash() {
  gameState = 'stash';
  overlay.style.display = 'flex';
  overlay.style.justifyContent = 'flex-start';

  let html = '<h2 style="color:#60a5fa">📦 Склад в Хабе</h2>';
  html += '<div class="inv-columns">';

  html += '<div><div style="font-size:10px; color:#888; margin-bottom:4px;">СКЛАД (' + meta.stash.length + '/' + GAME_CONFIG.stashSize + ')</div><div class="inv-col">';
  if (meta.stash.length === 0) html += '<div style="color:#666; font-size:11px; padding:8px;">Пусто</div>';
  meta.stash.forEach((item, idx) => {
    html += '<div class="inv-row rarity-' + (item.rarity || 'common') + '">' +
      '<div class="info"><div class="name">' + (item.icon || '') + ' ' + item.name + '</div><div class="desc">' + formatItemStats(item) + '</div></div>' +
      '<button data-take="' + idx + '" style="background:#4ade80; color:#052e16;">Взять</button>' +
    '</div>';
  });
  html += '</div></div>';

  html += '<div><div style="font-size:10px; color:#888; margin-bottom:4px;">РЮКЗАК (' + player.inventory.length + '/' + player.maxBag + ')</div><div class="inv-col">';
  if (player.inventory.length === 0) html += '<div style="color:#666; font-size:11px; padding:8px;">Пусто</div>';
  player.inventory.forEach((item, idx) => {
    const sellPrice = Math.max(1, Math.floor((item.price || 4) / 2));
    html += '<div class="inv-row rarity-' + (item.rarity || 'common') + '">' +
      '<div class="info"><div class="name">' + (item.icon || '') + ' ' + item.name + '</div><div class="desc">' + formatItemStats(item) + '</div></div>' +
      '<div class="inv-actions">' +
        '<button data-put="' + idx + '" style="background:#60a5fa; color:#0f172a;">На склад</button>' +
        '<button data-sellstash="' + idx + '" style="background:#fbbf24; color:#1e1b4b;">+' + sellPrice + '🪙</button>' +
      '</div></div>';
  });
  html += '</div></div></div>';
  html += '<button id="closeStash">Закрыть</button>';
  overlay.innerHTML = html;

  overlay.querySelectorAll('[data-take]').forEach(b => b.onclick = () => {
    if (player.inventory.length >= player.maxBag) { showLog('Рюкзак полон!'); return; }
    const idx = +b.dataset.take;
    player.inventory.push(meta.stash.at(idx));
    meta.stash.splice(idx, 1);
    saveMeta(); showStash();
  });
  overlay.querySelectorAll('[data-put]').forEach(b => b.onclick = () => {
    if (meta.stash.length >= GAME_CONFIG.stashSize) { showLog('Склад полон!'); return; }
    const idx = +b.dataset.put;
    meta.stash.push(player.inventory.at(idx));
    player.inventory.splice(idx, 1);
    saveMeta(); showStash();
  });
  overlay.querySelectorAll('[data-sellstash]').forEach(b => b.onclick = () => {
    const idx = +b.dataset.sellstash;
    const item = player.inventory.at(idx);
    const sellPrice = Math.max(1, Math.floor((item.price || 4) / 2));
    player.gold += sellPrice;
    meta.gold = player.gold;
    player.inventory.splice(idx, 1);
    saveMeta(); updateHUD(); showStash();
  });
  document.getElementById('closeStash').onclick = () => { overlay.style.display = 'none'; gameState = 'playing'; draw(); };
}
// ===================== ЛОГИКА 1H / 2H И ЯЧЕИСТЫЙ ИНВЕНТАРЬ =====================
function equipFromBag(idx, targetSlot = null) {
  const item = player.inventory.at(idx);
  if (!item || item.type !== 'equip') return;

  const slot = targetSlot || item.slot;
  const freed = [];

  // Если надеваем двуручное оружие -> снимаем и правую, и левую руку
  if (slot === 'weapon' && item.hands === 2) {
    if (player.equipment.weapon) freed.push(player.equipment.weapon);
    if (player.equipment.offhand) freed.push(player.equipment.offhand);
    if (player.inventory.length - 1 + freed.length > player.maxBag) {
      showLog('Нет места в рюкзаке для двуручного оружия!');
      return;
    }
    player.equipment.weapon = item;
    player.equipment.offhand = null;
  } else if (slot === 'offhand') {
    // Если в правой руке двуручное оружие -> убираем его в рюкзак
    if (player.equipment.weapon && player.equipment.weapon.hands === 2) {
      freed.push(player.equipment.weapon);
      player.equipment.weapon = null;
    }
    if (player.equipment.offhand) freed.push(player.equipment.offhand);
    if (player.inventory.length - 1 + freed.length > player.maxBag) {
      showLog('Нет места в рюкзаке!');
      return;
    }
    player.equipment.offhand = item;
  } else {
    if (player.equipment[slot]) freed.push(player.equipment[slot]);
    player.equipment[slot] = item;
  }

  player.inventory.splice(idx, 1);
  freed.forEach(old => player.inventory.push(old));
  selectedInv = { area: 'equip', key: slot };
  recalcStats(); updateHUD(); showInventory();
}

function unequipSlot(slot) {
  const item = player.equipment[slot];
  if (!item) return;
  if (player.inventory.length >= player.maxBag) {
    showLog('Рюкзак полон!');
    return;
  }
  player.inventory.push(item);
  player.equipment[slot] = null;
  selectedInv = null;
  recalcStats(); updateHUD(); showInventory();
}

function sellFromBag(idx) {
  const item = player.inventory.at(idx);
  if (!item) return;
  const sellPrice = Math.max(1, Math.floor((item.price || 4) / 2));
  player.gold += sellPrice;
  if (floorNum === 0) { meta.gold = player.gold; saveMeta(); }
  player.inventory.splice(idx, 1);
  selectedInv = null;
  updateHUD(); showInventory();
}

function useConsumable(idx) {
  const item = player.inventory.at(idx);
  if (!item) return;
  if (item.effect === 'heal') {
    player.hp = Math.min(player.maxhp, player.hp + item.value);
    showLog('Использовано: ' + item.name);
  } else if (item.effect === 'damage') {
    const nearest = entities.filter(e => e.type === 'enemy')
      .sort((a, b) => (Math.abs(a.x - player.x) + Math.abs(a.y - player.y)) - (Math.abs(b.x - player.x) + Math.abs(b.y - player.y))).at(0);
    if (!nearest) { showLog('Нет врагов рядом'); return; }
    nearest.hp -= item.value;
    showLog('Бомба наносит ' + item.value + ' урона!');
    if (nearest.hp <= 0) {
      entities = entities.filter(e => e !== nearest);
      dropLootFromEnemy(nearest);
      gainExp(nearest.exp);
      if (nearest.isBoss) {
        const stairs = entities.find(e => e.type === 'stairs');
        if (stairs) stairs.locked = false;
      }
    }
  } else if (item.effect.startsWith('buff_')) {
    const st = item.effect.replace('buff_', '');
    player.baseStats[st] = (player.baseStats[st] || 0) + item.value;
    recalcStats();
    showLog(STAT_DEFS[st].name + ' +' + item.value);
  }
  player.inventory.splice(idx, 1);
  selectedInv = null;
  updateHUD(); showInventory(); draw();
}

function getEquipDiffHTML(item, targetSlot = null) {
  if (!item || item.type !== 'equip') return '';
  const slot = targetSlot || item.slot;

  // Создаём точную копию текущего героя со всеми его расовыми, классовыми и талант-бонусами
  const sim = {
    race: player.race,
    class: player.class,
    spec: player.spec,
    talents: { ...(player.talents || {}) },
    tempBuffs: player.tempBuffs ? { ...player.tempBuffs } : { def: 0, dmgPct: 0, turns: 0 },
    baseStats: { ...player.baseStats },
    baseMaxHp: player.baseMaxHp,
    baseAtk: player.baseAtk,
    baseDef: player.baseDef,
    hp: player.hp,
    equipment: { ...player.equipment }
  };

  if (slot === 'weapon' && item.hands === 2) {
    sim.equipment.weapon = item;
    sim.equipment.offhand = null;
  } else if (slot === 'offhand') {
    if (sim.equipment.weapon && sim.equipment.weapon.hands === 2) {
      sim.equipment.weapon = null;
    }
    sim.equipment.offhand = item;
  } else {
    sim.equipment[slot] = item;
  }

  recalcStats(sim);

  const checks = [
    { label: '⚔️Атк',  diff: sim.atk - player.atk },
    { label: '🔮Маг',  diff: sim.magAtk - player.magAtk },
    { label: '🛡️Бр',   diff: sim.def - player.def },
    { label: '❤️HP',   diff: sim.maxhp - player.maxhp },
    { label: '🎯Крит', diff: sim.critChance - player.critChance, suffix: '%' },
    { label: '💥Урон', diff: sim.dmgPct - player.dmgPct, suffix: '%' },
    { label: '🔨Проб', diff: sim.armorPen - player.armorPen }
  ];

  const badges = checks
    .filter(c => c.diff !== 0)
    .map(c => {
      const sign = c.diff > 0 ? '+' : '';
      const cls = c.diff > 0 ? 'diff-up' : 'diff-down';
      return '<span class="' + cls + '">' + c.label + ' ' + sign + c.diff + (c.suffix || '') + '</span>';
    });

  if (badges.length === 0) return '<div class="stat-diff" style="color:#888;">Характеристики не изменятся</div>';
  return '<div class="stat-diff">' + badges.join('') + '</div>';
}

function showTransferModal(itemIdx) {
  const item = player.inventory.at(itemIdx);
  if (!item) return;
  const members = (party && party.length > 0) ? party : [player];
  const others = members.filter(h => h !== player && h.hp > 0);

  if (others.length === 0) {
    showLog('В отряде нет других живых героев для передачи!');
    return;
  }

  let html = '<h2 style="color:#38bdf8; font-size:17px;">🤝 Передать предмет</h2>';
  html += '<div style="font-size:12px; color:' + (item.color || '#fff') + '; font-weight:700; margin-bottom:10px;">' + (item.icon || '') + ' ' + item.name + '</div>';
  html += '<div style="display:flex; flex-direction:column; gap:6px; width:100%; max-width:340px;">';

  members.forEach((hero, idx) => {
    if (hero === player || hero.hp <= 0) return;
    const full = hero.inventory.length >= hero.maxBag;
    const classObj = CLASSES[hero.class] || CLASSES.warrior;
    const raceObj = RACES[hero.race] || RACES.human;
    html += '<button data-transfer-to="' + idx + '" ' + (full ? 'disabled' : '') + ' style="margin:0; display:flex; justify-content:space-between; padding:8px 12px;">' +
      '<span>' + raceObj.icon + classObj.icon + ' ' + hero.heroName + '</span>' +
      '<span style="font-size:11px;">' + (full ? 'Полон' : ('Сумка: ' + hero.inventory.length + '/' + hero.maxBag)) + '</span>' +
    '</button>';
  });

  html += '<button id="cancelTransfer" style="margin-top:6px; background:rgba(255,255,255,0.12); color:#ddd;">Назад в рюкзак</button>';
  html += '</div>';
  overlay.innerHTML = html;

  overlay.querySelectorAll('[data-transfer-to]').forEach(btn => {
    btn.onclick = () => {
      const targetHero = members.at(+btn.dataset.transferTo);
      if (!targetHero || targetHero.inventory.length >= targetHero.maxBag) return;
      targetHero.inventory.push(item);
      player.inventory.splice(itemIdx, 1);
      selectedInv = null;
      showLog('Передано: ' + item.name + ' → ' + targetHero.heroName.split(' ').at(0));
      updateHUD();
      showInventory();
    };
  });

  document.getElementById('cancelTransfer').onclick = () => showInventory();
}

function showInventory() {
  gameState = 'inventory';
  overlay.style.display = 'flex';
  overlay.style.justifyContent = 'center';

  let html = '';

  // Панель переключения между героями отряда прямо внутри инвентаря
  if (party && party.length > 1) {
    html += '<div style="display:flex; gap:5px; width:100%; max-width:360px; margin-bottom:8px; justify-content:center;">';
    party.forEach((hero, idx) => {
      if (!hero) return;
      const rObj = RACES[hero.race] || RACES.human;
      const cObj = CLASSES[hero.class] || CLASSES.warrior;
      const isCur = (idx === activeHeroIdx);
      const shortName = hero.heroName ? hero.heroName.split(' ').at(0) : cObj.name;
      html += '<button data-inv-hero="' + idx + '" style="flex:1; margin:0; padding:6px 4px; font-size:11px; ' +
        (isCur
          ? 'background:#34d399; color:#052e16; border:1.5px solid #a7f3d0;'
          : 'background:rgba(30,41,59,0.9); color:#e2e8f0; border:1px solid rgba(148,163,184,0.3);') + '">' +
        rObj.icon + cObj.icon + ' ' + shortName +
      '</button>';
    });
    html += '</div>';
  }

  html += '<h2>🎒 Персонаж и Рюкзак</h2>';

  // Верхняя строка статов
  html += '<div class="stat-grid">';
  for (let st in STAT_DEFS) {
    html += '<div class="stat-box">' + STAT_DEFS[st].icon + ' ' + STAT_DEFS[st].name + '<b>' + (player.stats[st] || 0) + '</b></div>';
  }
  html += '</div>';

  html += '<div class="grid-inv-layout">';

  // Силуэт человека (6 ячеек)
  const dollSlots = [
    { key: 'helmet',  cls: 'doll-helmet',  emptyIcon: '🪖' },
    { key: 'weapon',  cls: 'doll-weapon',  emptyIcon: '⚔️' },
    { key: 'armor',   cls: 'doll-armor',   emptyIcon: '👕' },
    { key: 'offhand', cls: 'doll-offhand', emptyIcon: '🛡️' },
    { key: 'ring',    cls: 'doll-ring',    emptyIcon: '💍' },
    { key: 'boots',   cls: 'doll-boots',   emptyIcon: '👢' }
  ];

  const isTwoHandEquipped = player.equipment.weapon && player.equipment.weapon.hands === 2;

  html += '<div class="doll-grid">';
  dollSlots.forEach(s => {
    const item = player.equipment[s.key];
    const isSel = selectedInv && selectedInv.area === 'equip' && selectedInv.key === s.key;
    if (item) {
      const tag = item.slot === 'weapon' ? (item.hands === 2 ? '2H' : '1H') : '';
      html += '<div class="slot-cell ' + s.cls + ' border-' + item.rarity + (isSel ? ' selected' : '') + '" data-sel-equip="' + s.key + '">' +
        (item.icon || s.emptyIcon) +
        (tag ? '<span class="slot-tag">' + tag + '</span>' : '') +
      '</div>';
    } else if (s.key === 'offhand' && isTwoHandEquipped) {
      html += '<div class="slot-cell ' + s.cls + ' two-hand-ghost" title="Занято двуручным оружием">2H</div>';
    } else {
      html += '<div class="slot-cell empty ' + s.cls + '" data-sel-equip="' + s.key + '">' + s.emptyIcon + '</div>';
    }
  });
  html += '</div>';

  // Сетка ячеек рюкзака
  html += '<div class="bag-grid">';
  for (let i = 0; i < player.maxBag; i++) {
    const item = player.inventory.at(i);
    const isSel = selectedInv && selectedInv.area === 'bag' && selectedInv.key === i;
    if (item) {
      const bClass = item.type === 'equip' ? ('border-' + item.rarity) : '';
      const tag = (item.type === 'equip' && item.slot === 'weapon') ? (item.hands === 2 ? '2H' : '1H') : '';
      html += '<div class="slot-cell ' + bClass + (isSel ? ' selected' : '') + '" data-sel-bag="' + i + '">' +
        (item.icon || '📦') +
        (tag ? '<span class="slot-tag">' + tag + '</span>' : '') +
      '</div>';
    } else {
      html += '<div class="slot-cell empty"></div>';
    }
  }
  html += '</div></div>';

  // Инспектор выбранной ячейки внизу
  html += '<div class="item-inspector">';
  let selItem = null;
  if (selectedInv) {
    selItem = selectedInv.area === 'equip' ? player.equipment[selectedInv.key] : player.inventory.at(selectedInv.key);
  }

  if (selItem) {
    const color = selItem.color || '#e5e5e5';
    const sellPrice = Math.max(1, Math.floor((selItem.price || 4) / 2));
    const diffHtml = (selectedInv.area === 'bag' && selItem.type === 'equip') ? getEquipDiffHTML(selItem) : '';

    let setHtml = '';
    if (selItem.setId && typeof ITEM_SETS !== 'undefined' && ITEM_SETS[selItem.setId]) {
      const sObj = ITEM_SETS[selItem.setId];
      const equippedCount = Object.values(player.equipment).filter(it => it && it.setId === selItem.setId).length;
      setHtml = '<div style="font-size:10px; margin-top:3px; padding:3px 5px; background:rgba(0,0,0,0.35); border-radius:5px; border-left:2px solid ' + sObj.color + ';">' +
        '<div style="color:' + sObj.color + '; font-weight:700;">Сет «' + sObj.name + '» (' + equippedCount + '/4)</div>' +
        '<div style="color:' + (equippedCount >= 2 ? '#4ade80' : '#777') + ';">' + sObj.bonus2Desc + '</div>' +
        '<div style="color:' + (equippedCount >= 4 ? '#4ade80' : '#777') + ';">' + sObj.bonus4Desc + '</div>' +
      '</div>';
    }

    html += '<div><div style="font-weight:700; font-size:12px; color:' + color + '">' + (selItem.icon || '') + ' ' + selItem.name + '</div>' +
      '<div style="font-size:10px; color:#bbb;">' + formatItemStats(selItem) + '</div>' +
      diffHtml + setHtml + '</div>';

    html += '<div class="inspector-btns">';

    if (selectedInv.area === 'equip') {
      html += '<button id="actUnequip" style="background:#ef4444; color:#fff;">Снять в рюкзак</button>';
    } else if (selItem.type === 'equip') {
      html += '<button id="actEquip" style="background:#60a5fa; color:#0f172a;">Надеть</button>';
      const canDualWield = typeof DUAL_WIELD_CLASSES !== 'undefined' && DUAL_WIELD_CLASSES.includes(player.class);
      if (selItem.slot === 'weapon' && selItem.hands === 1 && canDualWield) {
        html += '<button id="actEquipOff" style="background:#818cf8; color:#0f172a;">Во 2-ю руку</button>';
      }
      if (party && party.length > 1) {
        html += '<button id="actTransfer" style="background:#38bdf8; color:#082f49;" title="Передать союзнику">🤝</button>';
      }
      html += '<button id="actSell" style="background:#fbbf24; color:#1e1b4b;">+' + sellPrice + '🪙</button>';
    } else {
      const inSlot1 = player.quickBar && player.quickBar.at(0) === selItem.name;
      const inSlot2 = player.quickBar && player.quickBar.at(1) === selItem.name;
      html += '<button id="actUse" style="background:#4ade80; color:#052e16;">Исп.</button>';
      html += '<button id="actSlot1" style="background:' + (inSlot1 ? '#a78bfa' : '#38bdf8') + '; color:#0f172a;">' + (inSlot1 ? '✓ Сл.1' : 'Сл.1') + '</button>';
      html += '<button id="actSlot2" style="background:' + (inSlot2 ? '#a78bfa' : '#38bdf8') + '; color:#0f172a;">' + (inSlot2 ? '✓ Сл.2' : 'Сл.2') + '</button>';
      if (party && party.length > 1) {
        html += '<button id="actTransfer" style="background:#38bdf8; color:#082f49;" title="Передать союзнику">🤝</button>';
      }
      html += '<button id="actSell" style="background:#fbbf24; color:#1e1b4b;">+' + sellPrice + '🪙</button>';
    }


    html += '</div>';
  } else {
    html += '<div style="color:#777; font-size:11px; margin:auto;">Нажмите на ячейку экипировки или рюкзака, чтобы осмотреть предмет</div>';
  }
  html += '</div>';

  html += '<button id="closeInv" style="margin-top:6px; padding:7px 20px;">Закрыть</button>';
  overlay.innerHTML = html;

  overlay.querySelectorAll('[data-sel-equip]').forEach(el => el.onclick = () => {
    selectedInv = { area: 'equip', key: el.dataset.selEquip };
    showInventory();
  });
  overlay.querySelectorAll('[data-sel-bag]').forEach(el => el.onclick = () => {
    selectedInv = { area: 'bag', key: +el.dataset.selBag };
    showInventory();
  });

  const btnUnequip = document.getElementById('actUnequip');
  if (btnUnequip) btnUnequip.onclick = () => unequipSlot(selectedInv.key);

  const btnEquip = document.getElementById('actEquip');
  if (btnEquip) btnEquip.onclick = () => equipFromBag(selectedInv.key);

  const btnEquipOff = document.getElementById('actEquipOff');
  if (btnEquipOff) btnEquipOff.onclick = () => equipFromBag(selectedInv.key, 'offhand');

  const btnUse = document.getElementById('actUse');
  if (btnUse) btnUse.onclick = () => useConsumable(selectedInv.key);

  const btnSlot1 = document.getElementById('actSlot1');
  if (btnSlot1) btnSlot1.onclick = () => assignToQuickBar(0, selItem.name);

  const btnSlot2 = document.getElementById('actSlot2');
  if (btnSlot2) btnSlot2.onclick = () => assignToQuickBar(1, selItem.name);

  const btnSell = document.getElementById('actSell');
  if (btnSell) btnSell.onclick = () => sellFromBag(selectedInv.key);

  const btnTransfer = document.getElementById('actTransfer');
  if (btnTransfer) btnTransfer.onclick = () => showTransferModal(selectedInv.key);

  overlay.querySelectorAll('[data-inv-hero]').forEach(btn => {
    btn.onclick = () => {
      const idx = +btn.dataset.invHero;
      if (!party.at(idx)) return;
      activeHeroIdx = idx;
      player = party.at(idx);
      selectedInv = null;
      updateHUD();
      showInventory();
    };
  });

  document.getElementById('closeInv').onclick = () => {
    overlay.style.display = 'none';
    overlay.style.justifyContent = 'center';
    selectedInv = null;
    gameState = 'playing';
    draw();
  };
}

// ===================== ОТРЯД (ДО 5 ГЕРОЕВ), ИИ СОЮЗНИКОВ И ТАВЕРНА =====================
const HERO_NAMES = ['Арен', 'Лира', 'Торин', 'Каэль', 'Мира', 'Гром', 'Селена', 'Вальд', 'Эйлин', 'Драго'];

function createHeroUnit(raceId, classId, customName = null, isLeader = false) {
  const prevRace = selectedRace, prevClass = selectedClass;
  selectedRace = raceId;
  selectedClass = classId;
  const h = makePlayer();
  selectedRace = prevRace;
  selectedClass = prevClass;

  h.uid = Math.random().toString(36).substr(2, 9);
  h.isLeader = isLeader;
  h.heroName = customName || (HERO_NAMES.at(rnd(HERO_NAMES.length)) + ' (' + CLASSES[classId].name + ')');
  return h;
}

function switchActiveHero(idx) {
  if (!party.at(idx) || party.at(idx).hp <= 0) return;
  activeHeroIdx = idx;
  player = party.at(idx);
  updateHUD();
  draw();
}

function renderPartyBar() {
  if (!partyBar || !party || party.length === 0) return;
  partyBar.innerHTML = '';

  party.forEach((hero, idx) => {
    const classObj = CLASSES[hero.class] || CLASSES.warrior;
    const raceObj = RACES[hero.race] || RACES.human;
    const isSelected = (idx === activeHeroIdx);
    const isDead = hero.hp <= 0;
    const ultReady = !isDead && !isSelected && (hero.skillCooldowns.at(3) === 0);

    const card = document.createElement('div');
    card.className = 'party-card' + (isSelected ? ' active' : '') + (isDead ? ' dead' : '');
    const hpPct = Math.max(0, Math.min(100, (hero.hp / hero.maxhp) * 100));

    card.innerHTML =
      '<div style="font-size:14px;">' + raceObj.icon + classObj.icon + '</div>' +
      '<div style="font-size:9px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + hero.heroName.split(' ').at(0) + '</div>' +
      '<div style="font-size:9px; color:#ccc;">' + Math.max(0, hero.hp) + '/' + hero.maxhp + '</div>' +
      '<div class="party-hp-bg"><div class="party-hp-fill" style="width:' + hpPct + '%"></div></div>';

    card.onclick = () => switchActiveHero(idx);

    // Если у невыбранного героя готов ультимейт — показываем кнопку ручного прожима!
    if (ultReady) {
      const ultBtn = document.createElement('button');
      ultBtn.className = 'ult-ready-btn';
      ultBtn.textContent = '⚡ УЛЬТА';
      ultBtn.onclick = (e) => {
        e.stopPropagation();
        const prevIdx = activeHeroIdx;
        player = hero;
        useClassSkill(3);
        player = party.at(prevIdx);
        updateHUD();
        draw();
      };
      card.appendChild(ultBtn);
    }

    partyBar.appendChild(card);
  });
}

// Поиск кратчайшего шага в обход стен и углов (BFS)
function findNextStepBFS(sx, sy, tx, ty, selfHero) {
  if (sx === tx && sy === ty) return null;
  const queue = [{ x: sx, y: sy, firstStep: null }];
  const visited = new Set([sx + ',' + sy]);
  const dirs = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

  while (queue.length > 0) {
    const cur = queue.shift();
    if (Math.abs(cur.x - tx) + Math.abs(cur.y - ty) <= 1 && (cur.x !== tx || cur.y !== ty)) {
      return cur.firstStep;
    }

    for (const d of dirs) {
      const nx = cur.x + d.x;
      const ny = cur.y + d.y;
      const key = nx + ',' + ny;
      if (visited.has(key)) continue;
      if (!map[ny] || map[ny][nx] !== 1) continue;

      // Не идём сквозь врагов и закрытые двери
      const blockedByEnemy = entities.some(e => e.type === 'enemy' && e.x === nx && e.y === ny);
      if (blockedByEnemy) continue;

      // На первом шаге избегаем наступать на других живых героев, но дальше по пути разрешаем проход
      if (!cur.firstStep) {
        const occupiedByHero = (nx === player.x && ny === player.y) ||
          party.some(other => other !== selfHero && other.hp > 0 && other.x === nx && other.y === ny);
        if (occupiedByHero) continue;
      }

      visited.add(key);
      queue.push({
        x: nx,
        y: ny,
        firstStep: cur.firstStep || { x: nx, y: ny }
      });
    }
  }
  return null;
}

// Ход всех союзников в отряде (кроме текущего выбранного игрока)
function alliesTurnAll() {
  if (!party || party.length <= 1 || floorNum === 0) return;

  party.forEach((ally, idx) => {
    if (idx === activeHeroIdx || ally.hp <= 0) return;

    // Откат умений союзника
    ally.skillCooldowns = ally.skillCooldowns.map(cd => Math.max(0, cd - 1));
    if (ally.tempBuffs && ally.tempBuffs.turns > 0) {
      ally.tempBuffs.turns--;
      if (ally.tempBuffs.turns === 0) recalcStats(ally);
    }

    const visibleEnemies = entities.filter(e => e.type === 'enemy' && hasLineOfSight(ally.x, ally.y, e.x, e.y));

    // 1. Авто-использование базовых умений (индексы 0, 1, 2; ульта [3] остаётся игроку!)
    const classObj = CLASSES[ally.class] || CLASSES.warrior;
    let usedSkill = false;
    const aliveParty = party.filter(m => m && m.hp > 0);
    const mostInjured = [...aliveParty].sort((a, b) => (a.hp / a.maxhp) - (b.hp / b.maxhp)).at(0);

    for (let sIdx = 0; sIdx < 3; sIdx++) {
      if (ally.skillCooldowns.at(sIdx) > 0) continue;
      const sk = classObj.skills.at(sIdx);
      if (!sk) continue;

      const prevPlayer = player;

      // А. Жрец: лечит любого союзника в отряде, если у кого-то HP < 80%
      if (sk.type === 'heal_pct' && mostInjured && (mostInjured.hp / mostInjured.maxhp) < 0.80) {
        if (typeof SoundEngine !== 'undefined') SoundEngine.heal();
        player = ally; useClassSkill(sIdx); player = prevPlayer;
        usedSkill = true; break;
      }

      // Б. Маг / Лучник: личное лечение / щит при HP < 65%
      if (sk.type === 'heal_mag' && ally.hp < ally.maxhp * 0.65) {
        if (typeof SoundEngine !== 'undefined') SoundEngine.heal();
        player = ally; useClassSkill(sIdx); player = prevPlayer;
        usedSkill = true; break;
      }

      // В. Воин (танк): баф брони только на себя, если рядом враги или HP < 80%
      if (sk.type === 'buff_def' && (visibleEnemies.length > 0 || ally.hp < ally.maxhp * 0.80)) {
        player = ally; useClassSkill(sIdx); player = prevPlayer;
        usedSkill = true; break;
      }

      // Г. Знаменосец (Бафер): бафает весь отряд, если видны враги, или лечит отряд при ранениях
      if ((sk.type === 'party_buff_atk' || sk.type === 'party_buff_def') && visibleEnemies.length > 0) {
        player = ally; useClassSkill(sIdx); player = prevPlayer;
        usedSkill = true; break;
      }
      if (sk.type === 'party_heal' && mostInjured && (mostInjured.hp / mostInjured.maxhp) < 0.75) {
        if (typeof SoundEngine !== 'undefined') SoundEngine.heal();
        player = ally; useClassSkill(sIdx); player = prevPlayer;
        usedSkill = true; break;
      }

      // Д. Боевые умения по врагам в радиусе
      const rad = sk.radius || (ally.range || 1);
      const inRad = visibleEnemies.filter(e => Math.max(Math.abs(e.x - ally.x), Math.abs(e.y - ally.y)) <= rad);
      if (inRad.length > 0 && (sk.type.includes('single') || sk.type.includes('aoe'))) {
        player = ally; useClassSkill(sIdx); player = prevPlayer;
        usedSkill = true; break;
      }
    }
    if (usedSkill) return;

    // 2. Обычная атака, если враг в радиусе оружия
    const attackable = visibleEnemies.find(e => {
      const dx = Math.abs(e.x - ally.x), dy = Math.abs(e.y - ally.y);
      const lim = (dx === 0 || dy === 0) ? (ally.range || 1) : (ally.diagRange || ally.range || 1);
      return Math.max(dx, dy) <= lim;
    });

    if (attackable) {
      const dmg = Math.max(1, (ally.atk + ally.magAtk) - (attackable.def || 0));
      attackable.hp -= dmg;
      spawnAttackFX(ally.x, ally.y, attackable.x, attackable.y, dmg, '#60a5fa', false);
      if (attackable.hp <= 0) {
        spawnDeathFX(attackable.x, attackable.y);
        entities = entities.filter(e => e !== attackable);
        dropLootFromEnemy(attackable);
        party.forEach(m => { if (m.hp > 0) gainExpForHero(m, attackable.exp); });
        if (attackable.isBoss) {
          const stairs = entities.find(e => e.type === 'stairs');
          if (stairs) stairs.locked = false;
        }
      }
      return;
    }

    // 3. Движение по кратчайшему пути в обход углов
    const targetObj = visibleEnemies.at(0) || player;
    const distToTarget = Math.max(Math.abs(targetObj.x - ally.x), Math.abs(targetObj.y - ally.y));
    if (distToTarget <= 1) return;

    const step = findNextStepBFS(ally.x, ally.y, targetObj.x, targetObj.y, ally);
    if (step) {
      ally.x = step.x;
      ally.y = step.y;
    } else if (Math.abs(player.x - ally.x) + Math.abs(player.y - ally.y) > 8) {
      // Аварийный телепорт к лидеру, если союзник совсем отстал
      ally.x = player.x;
      ally.y = player.y;
    }
  });
}

function generateTavernPool() {
  const rKeys = Object.keys(RACES);
  const cKeys = Object.keys(CLASSES);
  const pool = [];
  for (let i = 0; i < 3; i++) {
    const rId = rKeys.at(rnd(rKeys.length));
    // В третьем слоте повышенный шанс встретить Знаменосца (Бафера)
    const cId = (i === 2 && Math.random() < 0.45) ? 'buffer' : cKeys.at(rnd(cKeys.length));
    pool.push(createHeroUnit(rId, cId, null, false));
  }
  meta.tavernPool = pool;
  saveMeta();
}

function showTavern() {
  gameState = 'tavern';
  overlay.style.display = 'flex';
  overlay.style.justifyContent = 'center';

  if (!meta.tavernPool || meta.tavernPool.length === 0) {
    generateTavernPool();
  }

  const maxSquad = GAME_CONFIG.maxPartySize || 5;
  let html = '<h2 style="color:#c084fc; margin-bottom:4px;">🍺 Таверна</h2>';
  html += '<div style="font-size:12px; margin-bottom:6px;">Свитки призыва: <b style="color:#fbbf24;">📜 ' + (meta.scrolls || 0) + '</b> · Отряд: <b>' + party.length + '/' + maxSquad + '</b></div>';

  // Блок 1: Выбор кандидата из пула (за 1 свиток)
  html += '<div style="font-size:11px; color:#fbbf24; margin-bottom:4px; font-weight:bold;">ДОСТУПНЫЕ НАЁМНИКИ (ВЫБЕРИТЕ ЗА 1 📜)</div>';
  html += '<div style="width:100%; max-width:360px; margin-bottom:8px;">';
  meta.tavernPool.forEach((cand, idx) => {
    const rObj = RACES[cand.race] || RACES.human;
    const cObj = CLASSES[cand.class] || CLASSES.warrior;
    html += '<div class="tavern-card" style="border-left-color:#fbbf24;">' +
      '<div style="flex:1;">' +
        '<div style="font-weight:700; font-size:12px;">' + rObj.icon + cObj.icon + ' ' + cand.heroName + '</div>' +
        '<div style="font-size:10px; color:#ccc;">' + rObj.name + ' · ' + cObj.passiveName + '</div>' +
      '</div>' +
      '<button data-recruit="' + idx + '" ' + ((meta.scrolls || 0) <= 0 ? 'disabled' : '') + ' style="background:#fbbf24; color:#1e1b4b;">Нанять 📜</button>' +
    '</div>';
  });
  html += '</div>';

  // Блок 2: Ваши постоянные герои (состав отряда)
  html += '<div style="font-size:11px; color:#4ade80; margin-bottom:4px; font-weight:bold;">ВАШИ ГЕРОИ (СОСТАВ ОТРЯДА)</div>';
  html += '<div style="width:100%; max-width:360px; max-height:140px; overflow-y:auto;">';
  meta.roster.forEach((rHero, rIdx) => {
    const inPartyIdx = party.findIndex(p => p.uid === rHero.uid);
    const isIn = inPartyIdx !== -1;
    const rObj = RACES[rHero.race] || RACES.human;
    const cObj = CLASSES[rHero.class] || CLASSES.warrior;

    html += '<div class="tavern-card' + (isIn ? ' in-squad' : '') + '">' +
      '<div style="flex:1;">' +
        '<div style="font-weight:700; font-size:12px;">' + rObj.icon + cObj.icon + ' ' + rHero.heroName + ' <span style="color:#4ade80;">Ур.' + rHero.level + '</span></div>' +
        '<div style="font-size:10px; color:#aaa;">❤️' + rHero.maxhp + ' ⚔️' + rHero.atk + ' 🔮' + rHero.magAtk + ' 🛡️' + rHero.def + '</div>' +
      '</div>';

    if (rHero.isLeader) {
      html += '<span style="font-size:10px; color:#fbbf24; font-weight:bold;">Лидер</span>';
    } else if (isIn) {
      html += '<button data-kick="' + inPartyIdx + '" style="background:#ef4444; color:#fff;">Убрать</button>';
    } else {
      html += '<button data-add="' + rIdx + '" ' + (party.length >= maxSquad ? 'disabled' : '') + '>В отряд</button>';
    }
    html += '</div>';
  });
  html += '</div>';

  html += '<button id="closeTavern" style="margin-top:6px;">Закрыть</button>';
  overlay.innerHTML = html;

  overlay.querySelectorAll('[data-recruit]').forEach(b => b.onclick = () => {
    if ((meta.scrolls || 0) <= 0) return;
    const idx = +b.dataset.recruit;
    const chosen = meta.tavernPool.at(idx);
    if (!chosen) return;
    meta.scrolls--;
    meta.roster.push(chosen);
    if (party.length < maxSquad) {
      chosen.x = player.x;
      chosen.y = player.y;
      party.push(chosen);
    }
    // Обновляем пул кандидатов после найма
    generateTavernPool();
    savePartyProgress();
    updateHUD();
    showTavern();
  });

  overlay.querySelectorAll('[data-add]').forEach(b => b.onclick = () => {
    if (party.length >= maxSquad) return;
    const h = meta.roster.at(+b.dataset.add);
    h.x = player.x; h.y = player.y; h.hp = h.maxhp;
    party.push(h);
    savePartyProgress(); updateHUD(); showTavern();
  });

  overlay.querySelectorAll('[data-kick]').forEach(b => b.onclick = () => {
    const idx = +b.dataset.kick;
    if (idx === 0) return;
    party.splice(idx, 1);
    if (activeHeroIdx >= party.length) {
      activeHeroIdx = 0;
      player = party.at(0);
    }
    savePartyProgress(); updateHUD(); showTavern();
  });

  document.getElementById('closeTavern').onclick = () => {
    overlay.style.display = 'none';
    gameState = 'playing';
    draw();
  };
}

// ===================== РЕНДЕР, HUD, УПРАВЛЕНИЕ И СТАРТ =====================
function draw() {
  if (!player || !seen || seen.length === 0) return;
  ctx.fillStyle = '#05050a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const vision = GAME_CONFIG.heroVisionRange || 6;

  // Открываем туман войны только там, куда доходит прямой взгляд героя
  for (let dy = -vision; dy <= vision; dy++) {
    for (let dx = -vision; dx <= vision; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) > vision) continue;
      const x = player.x + dx;
      const y = player.y + dy;
      if (x >= 0 && x < MAP_W && y >= 0 && y < MAP_H && seen[y]) {
        if (hasLineOfSight(player.x, player.y, x, y)) {
          seen[y][x] = 1;
        }
      }
    }
  }

  const camX = player.x - Math.floor(VIEW / 2);
  const camY = player.y - Math.floor(VIEW / 2);

  for (let vy = 0; vy < VIEW; vy++) {
    for (let vx = 0; vx < VIEW; vx++) {
      const mx = camX + vx;
      const my = camY + vy;
      const px = vx * CELL;
      const py = vy * CELL;

      if (mx < 0 || mx >= MAP_W || my < 0 || my >= MAP_H || !seen[my] || seen[my][mx] === 0) {
        ctx.fillStyle = '#040408';
        ctx.fillRect(px, py, CELL, CELL);
        continue;
      }

      const inRange = Math.max(Math.abs(mx - player.x), Math.abs(my - player.y)) <= vision;
      const visible = inRange && hasLineOfSight(player.x, player.y, mx, my);

      if (map[my][mx] === 0) {
        // Объёмная каменная стена с верхней гранью
        ctx.fillStyle = visible ? '#1e2235' : '#0f111a';
        ctx.fillRect(px, py, CELL, CELL);

        // Светлая верхняя кромка стены (эффект глубины)
        ctx.fillStyle = visible ? '#333a56' : '#181b29';
        ctx.fillRect(px + 1, py + 1, CELL - 2, Math.max(3, Math.floor(CELL * 0.22)));

        // Тонкая рамка каменного блока
        ctx.strokeStyle = visible ? 'rgba(148, 163, 184, 0.14)' : 'rgba(255,255,255,0.03)';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 0.5, py + 0.5, CELL - 1, CELL - 1);
      } else {
        // Пол: тёплый деревянный паркет в Хабе или каменные плиты в подземелье
        if (floorNum === 0) {
          ctx.fillStyle = visible ? '#292118' : '#14100c';
        } else {
          ctx.fillStyle = visible ? '#131622' : '#090b12';
        }
        ctx.fillRect(px, py, CELL, CELL);

        // Швы между плитками пола
        ctx.strokeStyle = visible ? 'rgba(255, 255, 255, 0.04)' : 'rgba(255, 255, 255, 0.015)';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 0.5, py + 0.5, CELL - 1, CELL - 1);

        // Падающая тень от верхней стены на пол
        if (my > 0 && map[my - 1] && map[my - 1][mx] === 0) {
          const shadowGrad = ctx.createLinearGradient(px, py, px, py + CELL * 0.45);
          shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
          shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = shadowGrad;
          ctx.fillRect(px, py, CELL, CELL * 0.45);
        }
      }
    }
  }

    // Отрисовка опасных красных зон способности Босса
  if (bossHazardTiles && bossHazardTiles.length > 0) {
    bossHazardTiles.forEach(pt => {
      const vx = pt.x - camX, vy = pt.y - camY;
      if (vx < 0 || vx >= VIEW || vy < 0 || vy >= VIEW) return;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.38)';
      ctx.fillRect(vx * CELL + 1, vy * CELL + 1, CELL - 2, CELL - 2);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(vx * CELL + 1, vy * CELL + 1, CELL - 2, CELL - 2);
    });
  }

  entities.forEach(e => {
    const vx = e.x - camX;
    const vy = e.y - camY;
    if (vx < 0 || vx >= VIEW || vy < 0 || vy >= VIEW) return;

    const dist = Math.max(Math.abs(e.x - player.x), Math.abs(e.y - player.y));
    if (dist > vision) return;
    if (!hasLineOfSight(player.x, player.y, e.x, e.y)) return;

    const px = vx * CELL;
    const py = vy * CELL;

    // Красная рамка только если враг в радиусе оружия И в прямой видимости
     if (e.type === 'enemy' && isTargetInWeaponRange(e.x, e.y)) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
      ctx.fillRect(px + 1, py + 1, CELL - 2, CELL - 2);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 1, py + 1, CELL - 2, CELL - 2);
    }

    if (e.type === 'door') {
      if (!e.open) {
        drawSprite('door', px, py, CELL);
      } else {
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 4, py + 4, CELL - 8, CELL - 8);
      }
    } else if (e.type === 'loot_equip' && e.item) {
      ctx.fillStyle = e.item.color || '#fff';
      ctx.beginPath();
      ctx.arc(px + CELL / 2, py + CELL / 2, CELL * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#000';
      ctx.font = 'bold ' + Math.floor(CELL * 0.4) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', px + CELL / 2, py + CELL / 2);
    } else if (e.type === 'loot_consumable') {
      drawSprite(e.sprite, px, py, CELL);
    } else {
      if (e.isElite && !e.isBoss) {
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 2, py + 2, CELL - 4, CELL - 4);
      }
      drawSprite(e.sprite, px, py, CELL);
      if (e.type === 'stairs' && e.locked) {
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold ' + Math.floor(CELL * 0.45) + 'px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🔒', px + CELL / 2, py + CELL / 2);
      }
    }


    if (e.type === 'enemy' && e.hp < e.maxhp) {
      const bw = CELL * 0.8;
      ctx.fillStyle = '#000';
      ctx.fillRect(px + CELL * 0.1, py + 1, bw, 3);
      ctx.fillStyle = e.isBoss ? '#fbbf24' : '#ef4444';
      ctx.fillRect(px + CELL * 0.1, py + 1, bw * (e.hp / e.maxhp), 3);
    }
  });

  const members = (party && party.length > 0) ? party : [player];
  members.forEach((hero, idx) => {
    if (!hero || hero.hp <= 0) return;
    const hvx = hero.x - camX;
    const hvy = hero.y - camY;
    if (hvx < 0 || hvx >= VIEW || hvy < 0 || hvy >= VIEW || CELL <= 2) return;

    const isSelected = (hero === player);
    const cx = hvx * CELL + CELL / 2;
    const cy = hvy * CELL + CELL / 2;

    const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, Math.max(2, CELL));
    if (isSelected) {
      glow.addColorStop(0, 'rgba(74, 222, 128, 0.35)');
      glow.addColorStop(1, 'rgba(74, 222, 128, 0)');
    } else {
      glow.addColorStop(0, 'rgba(96, 165, 250, 0.25)');
      glow.addColorStop(1, 'rgba(96, 165, 250, 0)');
    }
    ctx.fillStyle = glow;
    ctx.fillRect(cx - CELL, cy - CELL, CELL * 2, CELL * 2);

    const hClassObj = CLASSES[hero.class] || CLASSES.warrior;
    const hSprite = (hClassObj.spriteKey && SPRITES[hClassObj.spriteKey]) ? hClassObj.spriteKey : 'hero';
    drawSprite(hSprite, hvx * CELL, hvy * CELL, CELL);

  });
    // Отрисовка боевых анимаций (удары, снаряды, цифры урона, смерть)
  const now = performance.now();
  fxList.forEach(fx => {
    const t = Math.min(1, (now - fx.start) / fx.dur);
    if (fx.type === 'attack') {
      const fx1 = (fx.fromX - camX) * CELL + CELL / 2;
      const fy1 = (fx.fromY - camY) * CELL + CELL / 2;
      const fx2 = (fx.toX - camX) * CELL + CELL / 2;
      const fy2 = (fx.toY - camY) * CELL + CELL / 2;

      // Луч выстрела или дуга удара
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = Math.max(2, CELL * 0.1);
      ctx.beginPath();
      ctx.moveTo(fx1, fy1);
      ctx.lineTo(fx2, fy2);
      ctx.stroke();

      // Всплывающая цифра урона над целью
      ctx.fillStyle = fx.color;
      ctx.font = 'bold ' + Math.max(12, Math.floor(CELL * 0.45)) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(fx.text, fx2, fy2 - CELL * 0.3 - t * (CELL * 0.6));
      ctx.restore();
    } else if (fx.type === 'death') {
      const dx = (fx.x - camX) * CELL + CELL / 2;
      const dy = (fx.y - camY) * CELL + CELL / 2;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
      ctx.beginPath();
      ctx.arc(dx, dy, CELL * (0.3 + t * 0.4), 0, Math.PI * 2);
      ctx.fill();
      ctx.font = Math.max(14, Math.floor(CELL * 0.55)) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fx.text, dx, dy - t * (CELL * 0.5));
      ctx.restore();
    }
  });
    // Мягкая атмосферная виньетка по краям игрового поля
  const vig = ctx.createRadialGradient(
    canvas.width / 2, canvas.height / 2, canvas.width * 0.32,
    canvas.width / 2, canvas.height / 2, canvas.width * 0.72
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(2, 4, 12, 0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

}

function updateHUD() {
  if (!player) return;
  document.getElementById('hp').textContent = Math.max(0, player.hp);
  document.getElementById('maxhp').textContent = player.maxhp;
  document.getElementById('atk').textContent = player.atk + (player.magAtk ? '+' + player.magAtk : '');
  document.getElementById('def').textContent = player.def;
  document.getElementById('gold').textContent = floorNum === 0 ? meta.gold : player.gold;
  if (hubExitBtn) {
    hubExitBtn.style.opacity = floorNum === 0 ? '0.4' : '1';
  }
  if (expWrap) {
    document.getElementById('expLevel').textContent = 'Ур. ' + player.level;
    document.getElementById('expText').textContent = player.exp + ' / ' + player.expNext;
    document.getElementById('expFill').style.width = Math.min(100, Math.max(0, (player.exp / player.expNext) * 100)) + '%';
  }
  const tBtn = document.getElementById('talentBtn');
  const tpBadge = document.getElementById('tpBadge');
  if (tBtn && tpBadge) {
    const unlockLvl = GAME_CONFIG.specUnlockLevel || 5;
    const pts = player.talentPoints || 0;
    tBtn.style.opacity = player.level < unlockLvl ? '0.45' : '1';
    tpBadge.textContent = pts > 0 ? (' +' + pts) : '';
    tBtn.classList.toggle('has-points', pts > 0);
  }


  renderActionBar();
  renderPartyBar();
}

function showLog(msg) {
  if (logEl) logEl.textContent = msg;
}
function showLootLog(msg, color = '#e5e5e5') {
  if (!lootLogEl) return;
  lootLogEl.textContent = msg;
  lootLogEl.style.color = color;
}

const MOVE_DIRS = {
  up:    { x: 0,  y: -1 },
  down:  { x: 0,  y: 1 },
  left:  { x: -1, y: 0 },
  right: { x: 1,  y: 0 }
};

document.querySelectorAll('.controls button[data-dir]').forEach(b => {
  b.onclick = () => {
    const d = MOVE_DIRS[b.dataset.dir];
    if (d) tryMove(d.x, d.y);
  };
});

document.getElementById('waitBtn').onclick = () => {
  if (gameState !== 'playing' || pendingLevelUp || !player || player.hp <= 0) return;
  checkFloorLoot();
  enemyTurnAll();
  updateHUD();
  draw();
};

invBtn.onclick = () => {
  if (gameState === 'playing') showInventory();
};

hubExitBtn.onclick = () => {
  teleportToHub();
const talentBtn = document.getElementById('talentBtn');
if (talentBtn) {
  talentBtn.onclick = () => {
    if (pendingLevelUp) return;
    if (overlay.style.display === 'flex' && gameState === 'talents') {
      overlay.style.display = 'none';
      gameState = 'playing';
      draw();
      return;
    }
    showTalents();
  };
}

};

document.addEventListener('keydown', e => {
  if (e.key === 'i' || e.key === 'I' || e.key === 'ш' || e.key === 'Ш') {
    e.preventDefault();
    if (gameState === 'playing') showInventory();
    return;
  }
  const keyMap = {
    ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
    w: 'up', s: 'down', a: 'left', d: 'right',
    W: 'up', S: 'down', A: 'left', D: 'right'
  };
  const dirName = keyMap[e.key];
  if (dirName) {
    e.preventDefault();
    const d = MOVE_DIRS[dirName];
    tryMove(d.x, d.y);
  }
  if (e.key === ' ' || e.key === '.') {
    e.preventDefault();
    document.getElementById('waitBtn').click();
  }
});

let tsX = null, tsY = null;
canvas.addEventListener('click', e => {
  if (gameState !== 'playing' || pendingLevelUp || !player) return;
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const vx = Math.floor(((e.clientX - rect.left) * scaleX) / CELL);
  const vy = Math.floor(((e.clientY - rect.top) * scaleY) / CELL);

  const camX = player.x - Math.floor(VIEW / 2);
  const camY = player.y - Math.floor(VIEW / 2);
  const mx = camX + vx;
  const my = camY + vy;

  const target = enemyAt(mx, my);
  if (!target) return;

  if (!hasLineOfSight(player.x, player.y, target.x, target.y)) {
    showLog('Цель скрыта за стеной или дверью!');
    return;
  }

const dist = Math.max(Math.abs(target.x - player.x), Math.abs(target.y - player.y));
if (isTargetInWeaponRange(target.x, target.y)) {
  playerAttack(target, dist > 1);
} else {
  showLog('Слишком далеко! Дальность: ' + (player.range || 1) + ' по прямой / ' + (player.diagRange || 1) + ' по диаг.');
}

});

function openTalentsForce() {
  if (!player) return;
  const unlockLvl = GAME_CONFIG.specUnlockLevel || 5;
  if (player.level < unlockLvl) {
    showLog('Таланты откроются на ' + unlockLvl + ' уровне (сейчас ' + player.level + ' ур.)');
    return;
  }
  // Если окно талантов уже открыто — закрываем его
  if (overlay.style.display === 'flex' && gameState === 'talents') {
    overlay.style.display = 'none';
    gameState = 'playing';
    draw();
    return;
  }
  pendingLevelUp = false;
  if (!player.spec) {
    showSpecChoice(() => showTalents());
  } else {
    showTalents();
  }
}

player = makePlayer();
showHub();
