// ===================== РЕДКОСТЬ И СЛОТЫ =====================
const RARITIES = {
  common:    { name: 'Обычное',     color: '#a1a1aa', mult: 1.0 },
  uncommon:  { name: 'Необычное',   color: '#4ade80', mult: 1.35 },
  rare:      { name: 'Редкое',      color: '#60a5fa', mult: 1.75 },
  epic:      { name: 'Эпическое',   color: '#c084fc', mult: 2.4 },
  legendary: { name: 'Легендарное', color: '#fbbf24', mult: 3.5 },
};

const EQUIP_SLOTS = {
  helmet:  'Шлем',
  weapon:  'Правая рука',
  armor:   'Броня',
  offhand: 'Левая рука',
  ring:    'Кольцо',
  boots:   'Сапоги'
};

// ===================== БАЗА ПРЕДМЕТОВ =====================
// wType — категория оружия из WEAPON_DAMAGE_TYPES (config.js)
// range — дальность по прямой, diagRange — дальность по диагонали
const ITEM_BASES = {
  weapon: [
    // --- ОДНОРУЧНОЕ (1H) ---
    { name: 'Меч стража',      icon: '🗡️', hands: 1, wType: 'sword',  baseDmg: 3, sta: 2, str: 1, range: 1, diagRange: 1, trait: '1H Меч · Выносливость' },
    { name: 'Боевой топор',    icon: '🪓', hands: 1, wType: 'axe',    baseDmg: 4, str: 2, armorPen: 1, range: 1, diagRange: 1, trait: '1H Топор · Сила' },
    { name: 'Жреческая булава',icon: '🏏', hands: 1, wType: 'mace',   baseDmg: 4, int: 2, range: 1, diagRange: 1, trait: '1H Булава · Интеллект (Маг.)' },
    { name: 'Кинжал тени',     icon: '🔪', hands: 1, wType: 'dagger', baseDmg: 3, agi: 2, critChance: 7, range: 1, diagRange: 1, trait: '1H Кинжал · Ловкость и крит' },

    // --- ДВУРУЧНОЕ (2H) ---
    { name: 'Двуручный меч',   icon: '⚔️', hands: 2, wType: 'sword',  baseDmg: 6, sta: 3, str: 2, range: 1, diagRange: 1, trait: '2H Меч · Выносливость и Сила' },
    { name: 'Секира берсерка', icon: '🪓', hands: 2, wType: 'axe',    baseDmg: 7, str: 4, armorPen: 2, range: 1, diagRange: 1, trait: '2H Топор · Макс. Сила' },
    { name: 'Молот правосудия',icon: '🔨', hands: 2, wType: 'mace',   baseDmg: 7, int: 4, armorPen: 3, range: 1, diagRange: 1, trait: '2H Булава · Интеллект (Маг.)' },
    { name: 'Боевое копьё',    icon: '🔱', hands: 2, wType: 'spear',  baseDmg: 6, agi: 2, str: 2, range: 2, diagRange: 2, trait: '2H Копьё · Дальность 2 кл.' },
    { name: 'Посох архимага',  icon: '🪄', hands: 2, wType: 'staff',  baseDmg: 6, int: 4, range: 4, diagRange: 3, trait: '2H Посох · Магия 4/3 кл.' },
    { name: 'Длинный лук',     icon: '🏹', hands: 2, wType: 'bow',    baseDmg: 6, agi: 4, critChance: 5, range: 4, diagRange: 3, trait: '2H Лук · Ловкость 4/3 кл.' }
  ],
  offhand: [
    { name: 'Башенный щит',    icon: '🛡️', def: 4, sta: 2, trait: 'Щит · Выносливость и броня' },
    { name: 'Клёпаный щит',    icon: '🔰', def: 2, sta: 1, str: 1, trait: 'Щит · Выносливость и защита' },
    { name: 'Магическая палочка', icon: '✨', wType: 'wand', baseDmg: 3, int: 3, critChance: 4, trait: 'Палочка · Интеллект и магия' }
  ],
  armor: [
    { name: 'Тяжёлые латы',    icon: '🦺', def: 5, hp: 12, physAtk: 1, trait: 'Макс. броня + немного урона' },
    { name: 'Лёгкий доспех',   icon: '🧥', def: 1, dmgPct: 18, agi: 2, trait: '+18% к урону, слабая броня' },
    { name: 'Кольчуга',        icon: '⛓️', def: 3, hp: 8, str: 1, trait: 'Средняя броня и сила' },
    { name: 'Мантия архимага', icon: '👘', def: 1, int: 3, magAtk: 3, trait: '+Интеллект и магия' }
  ],
  helmet: [
    { name: 'Латный шлем',     icon: '🪖', def: 3, sta: 1, trait: 'Крепкая защита головы' },
    { name: 'Капюшон тени',    icon: '🥷', def: 1, agi: 2, critChance: 5, trait: '+5% крита и ловкость' },
    { name: 'Диадема разума',  icon: '👑', def: 1, int: 2, magAtk: 2, trait: '+Интеллект и магия' }
  ],
  ring: [
    { name: 'Кольцо титана',   icon: '💍', str: 2, sta: 1, trait: '+Сила и Выносливость' },
    { name: 'Кольцо ловкача',  icon: '🧿', agi: 2, critChance: 6, trait: '+Ловкость и крит' },
    { name: 'Кольцо мудреца',  icon: '🔮', int: 2, magAtk: 2, trait: '+Интеллект и магия' }
  ],
  boots: [
    { name: 'Латные сапоги',   icon: '🥾', def: 2, sta: 1, trait: 'Тяжёлая поступь' },
    { name: 'Сапоги следопыта',icon: '👢', def: 1, agi: 2, dmgPct: 8, trait: '+8% урона и ловкость' },
    { name: 'Сапоги ветра',    icon: '👟', def: 1, agi: 3, trait: 'Высокая ловкость' }
  ]
};

const CONSUMABLES = [
  { name: 'Зелье лечения',  icon: '🧪', desc: 'Восстанавливает 20 HP',        effect: 'heal',     value: 20, price: 10 },
  { name: 'Бомба',          icon: '💣', desc: '20 урона ближайшему врагу',    effect: 'damage',   value: 20, price: 14 },
  { name: 'Эликсир силы',   icon: '💪', desc: '+2 к Силе до конца забега',    effect: 'buff_str', value: 2,  price: 22 },
  { name: 'Эликсир ловк.',  icon: '⚡', desc: '+2 к Ловкости до конца забега', effect: 'buff_agi', value: 2,  price: 22 },
  { name: 'Эликсир разума', icon: '🔮', desc: '+2 к Интеллекту в забеге',     effect: 'buff_int', value: 2,  price: 22 },
  { name: 'Мясо',           icon: '🍖', desc: 'Восстанавливает 8 HP',         effect: 'heal',     value: 8,  price: 5  },
];

function getRandomRarity(floorBonus = 0) {
  const r = Math.random() - floorBonus * 0.015;
  if (r < 0.04) return 'legendary';
  if (r < 0.16) return 'epic';
  if (r < 0.42) return 'rare';
  return 'common';
}

// Определяем, какой тип урона наносит оружие согласно WEAPON_DAMAGE_TYPES из config.js
function getWeaponDmgMode(item) {
  if (!item || !item.wType) return 'phys';
  return (typeof WEAPON_DAMAGE_TYPES !== 'undefined' && WEAPON_DAMAGE_TYPES[item.wType]) || 'phys';
}

// Максимально доступная редкость зависит от этажа / убитых боссов:
// Этажи 1-5: только common (серый)
// Этажи 6-10 (и 1-й босс): до uncommon (зелёный)
// Этажи 11-15 (и 2-й босс): до rare (синий)
// Этажи 16-20 (и 3-й босс): до epic (фиолетовый)
// Этажи 21+ (и 4-й босс): до legendary (золотой)
function getRandomRarity(floor = 1) {
  const tier = Math.floor((Math.max(1, floor) - 1) / (GAME_CONFIG.bossEveryFloors || 5));
  if (tier <= 0) return 'common';

  const r = Math.random();
  if (tier === 1) {
    return r < 0.35 ? 'uncommon' : 'common';
  }
  if (tier === 2) {
    if (r < 0.25) return 'rare';
    if (r < 0.65) return 'uncommon';
    return 'common';
  }
  if (tier === 3) {
    if (r < 0.18) return 'epic';
    if (r < 0.50) return 'rare';
    return 'uncommon';
  }
  if (r < 0.12) return 'legendary';
  if (r < 0.35) return 'epic';
  if (r < 0.70) return 'rare';
  return 'uncommon';
}

function generateEquipItem(floor = 1, forceRarity = null) {
  const slots = Object.keys(ITEM_BASES);
  const slot = slots.at(Math.floor(Math.random() * slots.length));
  const pool = ITEM_BASES[slot];
  const base = pool.at(Math.floor(Math.random() * pool.length));
  const rarity = forceRarity || getRandomRarity(floor);

  const mult = RARITIES[rarity].mult;
  const prefixes = {
    common: '',
    uncommon: 'Добр. ',
    rare: 'Редк. ',
    epic: 'Эпич. ',
    legendary: 'Легенд. '
  };

  const item = {
    id: Math.random().toString(36).substr(2, 9),
    type: 'equip',
    slot,
    wType: base.wType || null,
    icon: base.icon || '⚔️',
    hands: base.hands || 1,
    name: prefixes[rarity] + base.name,
    rarity,
    color: RARITIES[rarity].color,
    trait: base.trait || '',
    baseDmg: Math.round((base.baseDmg || 0) * mult),
    physAtk: Math.round((base.physAtk || 0) * mult),
    magAtk:  Math.round((base.magAtk || 0) * mult),
    def:     Math.round((base.def || 0) * mult),
    hp:      Math.round((base.hp || 0) * mult),
    str:     Math.round((base.str || 0) * mult),
    sta:     Math.round((base.sta || 0) * mult),
    agi:     Math.round((base.agi || 0) * mult),
    int:     Math.round((base.int || 0) * mult),
    armorPen: Math.round((base.armorPen || 0) * mult),
    dmgPct:   Math.round((base.dmgPct || 0) * (1 + (mult - 1) * 0.4)),
    critChance: Math.round((base.critChance || 0) * (1 + (mult - 1) * 0.3)),
    range: base.range || 1,
    diagRange: base.diagRange || base.range || 1
  };

  const power = item.baseDmg + item.physAtk + item.magAtk + item.def + item.str*2 + item.sta*2 + item.agi*2 + item.int*2;
  item.price = Math.max(8, Math.round(10 + power * 2.5));
  return item;
}


function generateConsumable() {
  const pool = CONSUMABLES;
  const base = pool.at(Math.floor(Math.random() * pool.length));
  return { id: Math.random().toString(36).substr(2, 9), type: 'consumable', ...base };
}

function formatItemStats(item) {
  if (item.type !== 'equip') return item.desc;
  const parts = [];
  if (item.slot === 'weapon') parts.push(item.hands === 2 ? '[2H]' : '[1H]');
  if (item.baseDmg) {
    const mode = getWeaponDmgMode(item);
    if (mode === 'mag') parts.push('🔮Урон+' + item.baseDmg);
    else if (mode === 'hybrid') parts.push('⚔️🔮Урон+' + item.baseDmg);
    else parts.push('⚔️Урон+' + item.baseDmg);
  }
  if (item.physAtk) parts.push('⚔️+' + item.physAtk);
  if (item.magAtk)  parts.push('🔮+' + item.magAtk);
  if (item.def)     parts.push('🛡️+' + item.def);
  if (item.hp)      parts.push('❤️+' + item.hp);
  if (item.str)     parts.push('💪+' + item.str);
  if (item.sta)     parts.push('🫀+' + item.sta);
  if (item.agi)     parts.push('⚡+' + item.agi);
  if (item.int)     parts.push('🧠+' + item.int);
  if (item.dmgPct)  parts.push('💥+' + item.dmgPct + '%');
  if (item.armorPen)parts.push('🔨-' + item.armorPen + 'бр');
  if (item.critChance) parts.push('🎯+' + item.critChance + '%');
  if (item.range > 1) parts.push('📏' + item.range + '/' + (item.diagRange || item.range) + 'кл');
  return parts.join(' ') + (item.trait ? ' · ' + item.trait : '');
}
// ===================== РЕСУРСЫ ДЛЯ КРАФТА =====================
const RESOURCES = {
  ore:  { id: 'ore',  name: 'Железная руда',   icon: '🪨', color: '#94a3b8' },
  dust: { id: 'dust', name: 'Магическая пыль', icon: '✨', color: '#38bdf8' },
  core: { id: 'core', name: 'Сердце титана',   icon: '💎', color: '#fbbf24' }
};

// ===================== СЕТОВЫЕ КОМПЛЕКТЫ И БОНУСЫ (2 И 4 ВЕЩИ) =====================
const ITEM_SETS = {
  titan: {
    id: 'titan',
    name: 'Бастион Титана',
    color: '#f97316',
    bonus2Desc: '(2) +40 макс. HP и +4 к броне',
    bonus2: { maxhp: 40, def: 4 },
    bonus4Desc: '(4) +25% к физ. атаке и +6 пробития брони',
    bonus4: { physPct: 25, armorPen: 6 }
  },
  shadow: {
    id: 'shadow',
    name: 'Призрачный Ветер',
    color: '#4ade80',
    bonus2Desc: '(2) +12% шанса крита и +4 Ловкости',
    bonus2: { critChance: 12, agi: 4 },
    bonus4Desc: '(4) +30% ко всему урону и +20% физ. атаки',
    bonus4: { dmgPct: 30, physPct: 20 }
  },
  arcane: {
    id: 'arcane',
    name: 'Звёздный Арканум',
    color: '#c084fc',
    bonus2Desc: '(2) +25% к маг. атаке и +4 Интеллекта',
    bonus2: { magPct: 25, int: 4 },
    bonus4Desc: '(4) +35% ко всему урону и +10% шанса крита',
    bonus4: { dmgPct: 35, critChance: 10 }
  }
};

// ===================== РЕЦЕПТЫ КУЗНИЦЫ =====================
const CRAFT_RECIPES = [
  // Сет Титана (Танк / Воин)
  { id: 'cr_titan_helm',  setId: 'titan',  slot: 'helmet', icon: '🪖', name: 'Шлем Титана',      rarity: 'epic', cost: { ore: 6, dust: 2, core: 0 }, gold: 60,  stats: { def: 6, sta: 4, hp: 25, trait: 'Сет: Бастион Титана' } },
  { id: 'cr_titan_armor', setId: 'titan',  slot: 'armor',  icon: '🦺', name: 'Кираса Титана',    rarity: 'epic', cost: { ore: 10,dust: 3, core: 1 }, gold: 100, stats: { def: 10, sta: 5, hp: 45, physAtk: 4, trait: 'Сет: Бастион Титана' } },
  { id: 'cr_titan_wpn',   setId: 'titan',  slot: 'weapon', icon: '⚔️', name: 'Клинок Титана',    rarity: 'legendary', hands: 1, wType: 'sword', cost: { ore: 12, dust: 4, core: 2 }, gold: 140, stats: { baseDmg: 12, str: 5, sta: 4, range: 1, diagRange: 1, trait: '1H · Сет: Бастион Титана' } },
  { id: 'cr_titan_boots', setId: 'titan',  slot: 'boots',  icon: '🥾', name: 'Сапоги Титана',    rarity: 'epic', cost: { ore: 5, dust: 2, core: 0 }, gold: 50,  stats: { def: 5, sta: 3, hp: 20, trait: 'Сет: Бастион Титана' } },

  // Сет Призрачного Ветра (Разбойник / Лучник)
  { id: 'cr_shad_helm',   setId: 'shadow', slot: 'helmet', icon: '🥷', name: 'Маска Ветра',      rarity: 'epic', cost: { ore: 4, dust: 4, core: 0 }, gold: 60,  stats: { def: 3, agi: 5, critChance: 7, trait: 'Сет: Призрачный Ветер' } },
  { id: 'cr_shad_armor',  setId: 'shadow', slot: 'armor',  icon: '🧥', name: 'Плащ Ветра',       rarity: 'epic', cost: { ore: 7, dust: 6, core: 1 }, gold: 100, stats: { def: 5, agi: 6, dmgPct: 22, trait: 'Сет: Призрачный Ветер' } },
  { id: 'cr_shad_wpn',    setId: 'shadow', slot: 'weapon', icon: '🏹', name: 'Лук Шторма',       rarity: 'legendary', hands: 2, wType: 'bow', cost: { ore: 8, dust: 8, core: 2 }, gold: 140, stats: { baseDmg: 14, agi: 7, critChance: 10, range: 4, diagRange: 3, trait: '2H Лук · Сет: Призрачный Ветер' } },
  { id: 'cr_shad_boots',  setId: 'shadow', slot: 'boots',  icon: '👢', name: 'Сапоги Ветра',     rarity: 'epic', cost: { ore: 4, dust: 4, core: 0 }, gold: 50,  stats: { def: 3, agi: 5, dmgPct: 12, trait: 'Сет: Призрачный Ветер' } },

  // Сет Звёздного Арканума (Маг / Жрец / Знаменосец)
  { id: 'cr_arc_helm',    setId: 'arcane', slot: 'helmet', icon: '👑', name: 'Венец Арканума',   rarity: 'epic', cost: { ore: 2, dust: 6, core: 0 }, gold: 60,  stats: { def: 3, int: 5, magAtk: 5, trait: 'Сет: Звёздный Арканум' } },
  { id: 'cr_arc_armor',   setId: 'arcane', slot: 'armor',  icon: '👘', name: 'Мантия Арканума',  rarity: 'epic', cost: { ore: 3, dust: 10,core: 1 }, gold: 100, stats: { def: 4, int: 7, magAtk: 8, hp: 20, trait: 'Сет: Звёздный Арканум' } },
  { id: 'cr_arc_wpn',     setId: 'arcane', slot: 'weapon', icon: '🪄', name: 'Посох Арканума',   rarity: 'legendary', hands: 2, wType: 'staff', cost: { ore: 4, dust: 12, core: 2 }, gold: 140, stats: { baseDmg: 15, int: 8, critChance: 8, range: 4, diagRange: 3, trait: '2H Посох · Сет: Звёздный Арканум' } },
  { id: 'cr_arc_boots',   setId: 'arcane', slot: 'boots',  icon: '👟', name: 'Сандалии Арканума',rarity: 'epic', cost: { ore: 2, dust: 5, core: 0 }, gold: 50,  stats: { def: 3, int: 5, magAtk: 4, trait: 'Сет: Звёздный Арканум' } }
];

function createCraftedItem(recipe) {
  return Object.assign({
    id: Math.random().toString(36).substr(2, 9),
    type: 'equip',
    slot: recipe.slot,
    setId: recipe.setId,
    wType: recipe.wType || null,
    icon: recipe.icon,
    hands: recipe.hands || 1,
    name: recipe.name,
    rarity: recipe.rarity,
    color: RARITIES[recipe.rarity].color,
    price: recipe.gold
  }, recipe.stats);
}
