// ===================== РАСЫ И ИХ ПАССИВНЫЕ БОНУСЫ =====================
const RACES = {
  human: {
    id: 'human', name: 'Человек', icon: '🧑',
    passiveName: 'Универсальность',
    passiveDesc: '+1 ко всем статам и +10% золота',
    statBonus: { str: 1, sta: 1, agi: 1, int: 1 },
    goldMult: 1.1
  },
  dwarf: {
    id: 'dwarf', name: 'Дворф', icon: '🧔',
    passiveName: 'Каменная кожа',
    passiveDesc: '+3 Выносливости, +2 Силы и +2 базовой брони',
    statBonus: { str: 2, sta: 3, agi: 0, int: 0 },
    flatDef: 2
  },
  elf: {
    id: 'elf', name: 'Эльф', icon: '🧝',
    passiveName: 'Острый глаз',
    passiveDesc: '+3 Ловкости, +2 Интеллекта и +8% шанса крита',
    statBonus: { str: 0, sta: 0, agi: 3, int: 2 },
    flatCrit: 8
  },
  orc: {
    id: 'orc', name: 'Орк', icon: '👹',
    passiveName: 'Ярость крови',
    passiveDesc: '+4 Силы, +2 Выносливости, +15% урона при низком HP',
    statBonus: { str: 4, sta: 2, agi: 0, int: 0 },
    lowHpDmgPct: 15
  }
};

// ===================== КЛАССЫ (6 КЛАССОВ, СТАРТОВОЕ ОРУЖИЕ И СПРАЙТЫ) =====================
const CLASSES = {
  warrior: {
    id: 'warrior', name: 'Воин', icon: '⚔️', spriteKey: 'hero_warrior',
    passiveName: 'Мастер оружия',
    passiveDesc: 'Носит 2 одноручных оружия. +15% к физ. атаке',
    physMult: 1.15,
    starterWeapon: { name: 'Учебный меч', icon: '🗡️', hands: 1, wType: 'sword', baseDmg: 2, sta: 1, range: 1, diagRange: 1, trait: '1H Меч · Стартовый' },
    skills: [
      { id: 'w_cleave', name: 'Рассечение', icon: '🪓', cd: 3, type: 'aoe_melee', mult: 1.3, desc: 'Удар по всем врагам вокруг (130% физ. урона)' },
      { id: 'w_shield', name: 'Глухая оборона', icon: '🛡️', cd: 4, type: 'buff_def', val: 5, dur: 3, desc: '+5 к броне на 3 хода и лечит 10% HP' },
      { id: 'w_charge', name: 'Сокрушение', icon: '🔨', cd: 4, type: 'single_phys', mult: 1.8, ignoreDef: true, desc: 'Мощный удар (180%), игнорирующий броню' },
      { id: 'w_ult',    name: 'Вихрь стали', icon: '🌪️', cd: 8, isUlt: true, type: 'aoe_melee', mult: 2.4, desc: 'УЛЬТА: 240% физ. урона всем врагам вокруг' }
    ]
  },
  rogue: {
    id: 'rogue', name: 'Разбойник', icon: '🗡️', spriteKey: 'hero_rogue',
    passiveName: 'Удар в спину',
    passiveDesc: 'Носит 2 одноручных оружия. +12% шанса крита',
    flatCrit: 12,
    starterWeapon: { name: 'Заточка', icon: '🔪', hands: 1, wType: 'dagger', baseDmg: 2, agi: 1, critChance: 4, range: 1, diagRange: 1, trait: '1H Кинжал · Стартовый' },
    skills: [
      { id: 'r_stab',   name: 'Коварный выпад', icon: '🔪', cd: 2, type: 'single_phys', mult: 1.5, forceCrit: true, desc: 'Гарантированный критический удар (150%)' },
      { id: 'r_poison', name: 'Ядовитый клинок', icon: '🧪', cd: 4, type: 'single_phys', mult: 1.4, healPct: 15, desc: '140% урона и восстанавливает 15% HP' },
      { id: 'r_fan',    name: 'Веер клинков', icon: '🎯', cd: 4, type: 'aoe_ranged', radius: 3, mult: 1.2, desc: 'Бросок кинжалов по всем видимым в 3 кл.' },
      { id: 'r_ult',    name: 'Танец теней', icon: '🌑', cd: 8, isUlt: true, type: 'aoe_ranged', radius: 4, mult: 2.2, forceCrit: true, desc: 'УЛЬТА: Крит (220%) по всем видимым в 4 кл.' }
    ]
  },
  archer: {
    id: 'archer', name: 'Лучник', icon: '🏹', spriteKey: 'hero_archer',
    passiveName: 'Меткий стрелок',
    passiveDesc: '+15% к физ. атаке и +6% шанса крита. Стреляет из лука издалека',
    physMult: 1.15, flatCrit: 6,
    starterWeapon: { name: 'Короткий лук', icon: '🏹', hands: 2, wType: 'bow', baseDmg: 2, agi: 1, range: 4, diagRange: 3, trait: '2H Лук · Стартовый 4/3 кл.' },
    skills: [
      { id: 'a_shot',   name: 'Прицельный выстрел', icon: '🎯', cd: 2, type: 'single_phys', radius: 4, mult: 1.6, desc: '160% физ. урона на дистанции до 4 кл.' },
      { id: 'a_volley', name: 'Град стрел', icon: '🌧️', cd: 4, type: 'aoe_ranged', radius: 4, mult: 1.25, desc: '125% физ. урона всем видимым врагам в 4 кл.' },
      { id: 'a_step',   name: 'Второе дыхание', icon: '🍃', cd: 4, type: 'heal_pct', val: 25, desc: 'Восстанавливает 25% макс. HP' },
      { id: 'a_ult',    name: 'Смертоносный ливень', icon: '☄️', cd: 8, isUlt: true, type: 'aoe_ranged', radius: 5, mult: 2.3, forceCrit: true, desc: 'УЛЬТА: Крит-обстрел (230%) всех видимых в 5 кл.' }
    ]
  },
  mage: {
    id: 'mage', name: 'Маг', icon: '🔮', spriteKey: 'hero_mage',
    passiveName: 'Тайные знания',
    passiveDesc: '+20% к маг. атаке. Бьёт посохом на дистанции 4/3 кл.',
    magMult: 1.2,
    starterWeapon: { name: 'Посох ученика', icon: '🪄', hands: 2, wType: 'staff', baseDmg: 2, int: 1, range: 4, diagRange: 3, trait: '2H Посох · Стартовый 4/3 кл.' },
    skills: [
      { id: 'm_bolt',   name: 'Огненный шар', icon: '🔥', cd: 2, type: 'single_mag', radius: 4, mult: 1.6, desc: '160% маг. урона видимому врагу (до 4 кл.)' },
      { id: 'm_nova',   name: 'Кольцо льда', icon: '❄️', cd: 4, type: 'aoe_ranged', radius: 2, mult: 1.3, desc: '130% маг. урона всем врагам в 2 клетках' },
      { id: 'm_barrier',name: 'Магический щит', icon: '💠', cd: 5, type: 'heal_mag', mult: 1.5, desc: 'Восстанавливает HP (150% от маг. атаки)' },
      { id: 'm_ult',    name: 'Метеоритный дождь', icon: '☄️', cd: 8, isUlt: true, type: 'aoe_ranged', radius: 5, mult: 2.6, desc: 'УЛЬТА: 260% маг. урона всем видимым в 5 кл.' }
    ]
  },
  priest: {
    id: 'priest', name: 'Жрец', icon: '✨', spriteKey: 'hero_priest',
    passiveName: 'Благословение света',
    passiveDesc: '+15% к маг. атаке и +15% к макс. здоровью',
    magMult: 1.15, hpMult: 1.15,
    starterWeapon: { name: 'Дубинка послушника', icon: '🏏', hands: 1, wType: 'mace', baseDmg: 2, int: 1, range: 1, diagRange: 1, trait: '1H Булава · Стартовая' },
    skills: [
      { id: 'p_smite',  name: 'Кара небес', icon: '⚡', cd: 2, type: 'single_mag', radius: 4, mult: 1.5, desc: '150% маг. урона видимому врагу' },
      { id: 'p_heal',   name: 'Молитва исцеления', icon: '💚', cd: 3, type: 'heal_pct', val: 35, desc: 'Восстанавливает 35% макс. HP' },
      { id: 'p_wrath',  name: 'Священный гнев', icon: '☀️', cd: 5, type: 'aoe_ranged', radius: 3, mult: 1.4, healPct: 15, desc: '140% маг. урона вокруг и лечит 15% HP' },
      { id: 'p_ult',    name: 'Воплощение света', icon: '👼', cd: 8, isUlt: true, type: 'heal_and_nuke', radius: 4, mult: 2.2, desc: 'УЛЬТА: Полностью лечит и бьёт врагов на 220%' }
    ]
  },
  buffer: {
    id: 'buffer', name: 'Знаменосец', icon: '📯', spriteKey: 'hero_buffer',
    tavernOnly: true, // Нельзя выбрать на старте — нанимается только в Таверне!
    passiveName: 'Боевое знамя (Аура)',
    passiveDesc: 'Пока жив в отряде: даёт ВСЕМ союзникам +15% к урону и +2 к броне!',
    partyAura: { dmgPct: 15, def: 2 },
    starterWeapon: { name: 'Жезл глашатая', icon: '✨', hands: 1, wType: 'mace', baseDmg: 1, int: 1, sta: 1, range: 2, diagRange: 2, trait: '1H Жезл · Поддержка 2 кл.' },
    skills: [
      { id: 'bf_rally', name: 'Боевой клич', icon: '📯', cd: 3, type: 'party_buff_atk', val: 25, dur: 3, desc: '+25% к урону ВСЕГО отряда на 3 хода' },
      { id: 'bf_guard', name: 'Стена щитов', icon: '🔰', cd: 4, type: 'party_buff_def', val: 4, dur: 3, desc: '+4 к броне ВСЕГО отряда на 3 хода' },
      { id: 'bf_mend',  name: 'Песнь бодрости', icon: '🎶', cd: 4, type: 'party_heal', val: 20, desc: 'Восстанавливает 20% макс. HP ВСЕМУ отряду' },
      { id: 'bf_ult',   name: 'Героический гимн', icon: '👑', cd: 8, isUlt: true, type: 'party_ult', desc: 'УЛЬТА: +40% урона, +6 брони и лечение 35% HP всему отряду!' }
    ]
  }
};

// ===================== СПЕЦИАЛИЗАЦИИ И ДРЕВО ТАЛАНТОВ =====================
const SPECIALIZATIONS = {
  warrior: {
    berserker: {
      id: 'berserker', name: 'Берсерк', icon: '🪓',
      desc: '+10% физ. атаки и +5% шанса крита',
      passive: { physMult: 1.10, critBonus: 5 },
      tree: [
        { id: 'b_rage',   name: 'Кровожадность',   icon: '🩸', maxRank: 2, desc: '+12% к физ. атаке за ранг',      effect: { physPct: 12 } },
        { id: 'b_crit',   name: 'Смертельный взмах',icon: '💥', maxRank: 2, desc: '+6% шанса крита за ранг',       effect: { critChance: 6 } },
        { id: 'b_pen',    name: 'Сокрушитель лат', icon: '🔨', maxRank: 2, desc: '+3 пробития брони за ранг',     effect: { armorPen: 3 } },
        { id: 'b_frenzy', name: 'Неистовство',     icon: '🔥', maxRank: 2, desc: '+15% ко всему урону за ранг',   effect: { dmgPct: 15 } }
      ]
    },
    guardian: {
      id: 'guardian', name: 'Страж', icon: '🛡️',
      desc: '+20% макс. HP и +3 брони',
      passive: { hpMult: 1.20, flatDef: 3 },
      tree: [
        { id: 'g_wall',   name: 'Железная стена',  icon: '🏰', maxRank: 2, desc: '+3 к броне за ранг',            effect: { def: 3 } },
        { id: 'g_vital',  name: 'Закалка',         icon: '❤️', maxRank: 2, desc: '+25 макс. HP за ранг',          effect: { maxhp: 25 } },
        { id: 'g_thorns', name: 'Ответный удар',   icon: '⚔️', maxRank: 2, desc: '+3 к Силе за ранг',             effect: { str: 3 } },
        { id: 'g_bastion',name: 'Непоколебимость', icon: '💎', maxRank: 2, desc: '+4 Вын. и +2 брони за ранг',    effect: { sta: 4, def: 2 } }
      ]
    }
  },
  rogue: {
    assassin: {
      id: 'assassin', name: 'Убийца', icon: '🗡️',
      desc: '+10% крита и +3 пробития брони',
      passive: { critBonus: 10, armorPen: 3 },
      tree: [
        { id: 'a_lethal', name: 'Смертоносность',  icon: '🎯', maxRank: 2, desc: '+7% шанса крита за ранг',       effect: { critChance: 7 } },
        { id: 'a_ambush', name: 'Засада',          icon: '🌑', maxRank: 2, desc: '+15% ко всему урону за ранг',   effect: { dmgPct: 15 } },
        { id: 'a_pierce', name: 'Точный укол',     icon: '📌', maxRank: 2, desc: '+3 пробития брони за ранг',     effect: { armorPen: 3 } },
        { id: 'a_agi',    name: 'Тень ветра',      icon: '⚡', maxRank: 2, desc: '+4 Ловкости за ранг',           effect: { agi: 4 } }
      ]
    },
    duelist: {
      id: 'duelist', name: 'Дуэлянт', icon: '🤺',
      desc: '+3 брони и +15% физ. атаки',
      passive: { flatDef: 3, physMult: 1.15 },
      tree: [
        { id: 'd_parry',  name: 'Парирование',     icon: '🛡️', maxRank: 2, desc: '+3 к броне за ранг',            effect: { def: 3 } },
        { id: 'd_blade',  name: 'Вихрь клинков',   icon: '⚔️', maxRank: 2, desc: '+12% к физ. атаке за ранг',     effect: { physPct: 12 } },
        { id: 'd_reflex', name: 'Рефлексы',        icon: '⚡', maxRank: 2, desc: '+3 Ловк. и +15 HP за ранг',     effect: { agi: 3, maxhp: 15 } },
        { id: 'd_master', name: 'Мастер дуэли',    icon: '👑', maxRank: 2, desc: '+10% урона и +5% крита за ранг',effect: { dmgPct: 10, critChance: 5 } }
      ]
    }
  },
archer: {
sniper: {
id: 'sniper', name: 'Снайпер', icon: '🎯',
desc: '+15% физ. атаки и +8% шанса крита',
passive: { physMult: 1.15, critBonus: 8 },
tree: [
{ id: 'sn_aim',   name: 'Орлиный взор',    icon: '🦅', maxRank: 2, desc: '+7% шанса крита за ранг',       effect: { critChance: 7 } },
{ id: 'sn_pierce',name: 'Бронебойная стрела',icon:'🏹', maxRank: 2, desc: '+4 пробития брони за ранг',     effect: { armorPen: 4 } },
{ id: 'sn_agi',   name: 'Лёгкость шага',   icon: '⚡', maxRank: 2, desc: '+4 Ловкости за ранг',           effect: { agi: 4 } },
{ id: 'sn_deadly',name: 'Смертельный выстрел',icon:'💥',maxRank: 2, desc: '+16% ко всему урону за ранг',   effect: { dmgPct: 16 } }
]
},
ranger: {
id: 'ranger', name: 'Следопыт', icon: '🐺',
desc: '+15% макс. HP и +12% ко всему урону',
passive: { hpMult: 1.15, dmgPct: 12 },
tree: [
{ id: 'rg_surv',  name: 'Закалка дикой природы',icon:'❤️',maxRank: 2, desc: '+25 макс. HP и +2 брони',       effect: { maxhp: 25, def: 2 } },
{ id: 'rg_rapid', name: 'Беглый огонь',    icon: '🌪️', maxRank: 2, desc: '+12% к физ. атаке за ранг',     effect: { physPct: 12 } },
{ id: 'rg_str',   name: 'Тугая тетива',    icon: '💪', maxRank: 2, desc: '+3 Силы и +2 Ловкости за ранг', effect: { str: 3, agi: 2 } },
{ id: 'rg_hunt',  name: 'Охотник на чудовищ',icon:'🏆',maxRank: 2, desc: '+14% урона и +5% крита за ранг',effect: { dmgPct: 14, critChance: 5 } }
]
}
},
mage: {
pyromancer: {
id: 'pyromancer', name: 'Пиромант', icon: '🔥',
desc: '+15% маг. атаки и +10% урона',
passive: { magMult: 1.15, dmgPct: 10 },
tree: [
{ id: 'pm_fire',  name: 'Пылающая душа',   icon: '🔥', maxRank: 2, desc: '+15% к маг. атаке за ранг',     effect: { magPct: 15 } },
{ id: 'pm_int',   name: 'Мудрость огня',   icon: '🧠', maxRank: 2, desc: '+4 Интеллекта за ранг',         effect: { int: 4 } },
{ id: 'pm_crit',  name: 'Взрывная волна',  icon: '💥', maxRank: 2, desc: '+6% шанса крита за ранг',       effect: { critChance: 6 } },
{ id: 'pm_inferno',name:'Инферно',         icon: '☄️', maxRank: 2, desc: '+18% ко всему урону за ранг',   effect: { dmgPct: 18 } }
]
},
cryomancer: {
id: 'cryomancer', name: 'Криомант', icon: '❄️',
desc: '+20% макс. HP и +3 брони',
passive: { hpMult: 1.20, flatDef: 3 },
tree: [
{ id: 'cm_armor', name: 'Ледяной панцирь', icon: '🧊', maxRank: 2, desc: '+3 брони и +15 HP за ранг',     effect: { def: 3, maxhp: 15 } },
{ id: 'cm_frost', name: 'Стужа',           icon: '❄️', maxRank: 2, desc: '+12% к маг. атаке за ранг',     effect: { magPct: 12 } },
{ id: 'cm_mind',  name: 'Холодный расчёт', icon: '🔮', maxRank: 2, desc: '+3 Инт. и +5% крита за ранг',   effect: { int: 3, critChance: 5 } },
{ id: 'cm_glacier',name:'Вечная мерзлота', icon: '🏔️', maxRank: 2, desc: '+30 макс. HP и +3 брони',       effect: { maxhp: 30, def: 3 } }
]
}
},
priest: {
inquisitor: {
id: 'inquisitor', name: 'Инквизитор', icon: '⚡',
desc: '+15% маг. атаки и +8% шанса крита',
passive: { magMult: 1.15, critBonus: 8 },
tree: [
{ id: 'iq_zeal',  name: 'Фанатизм',        icon: '☀️', maxRank: 2, desc: '+15% к маг. атаке за ранг',     effect: { magPct: 15 } },
{ id: 'iq_judge', name: 'Приговор',        icon: '⚖️', maxRank: 2, desc: '+6% шанса крита за ранг',       effect: { critChance: 6 } },
{ id: 'iq_smite', name: 'Святой огонь',    icon: '🔥', maxRank: 2, desc: '+4 Интеллекта за ранг',         effect: { int: 4 } },
{ id: 'iq_wrath', name: 'Гнев небес',      icon: '🌩️', maxRank: 2, desc: '+15% ко всему урону за ранг',   effect: { dmgPct: 15 } }
]
},
paladin: {
id: 'paladin', name: 'Храмовник', icon: '🛡️',
desc: '+25% макс. HP и +3 брони',
passive: { hpMult: 1.25, flatDef: 3 },
tree: [
{ id: 'pl_faith', name: 'Оплот веры',      icon: '🏰', maxRank: 2, desc: '+3 брони и +20 HP за ранг',     effect: { def: 3, maxhp: 20 } },
{ id: 'pl_light', name: 'Сила света',      icon: '✨', maxRank: 2, desc: '+3 Вын. и +2 Инт. за ранг',     effect: { sta: 3, int: 2 } },
{ id: 'pl_aegis', name: 'Благословение',   icon: '💚', maxRank: 2, desc: '+35 макс. HP за ранг',          effect: { maxhp: 35 } },
{ id: 'pl_avatar',name: 'Аватар света',    icon: '👼', maxRank: 2, desc: '+12% маг. атаки и +3 брони',    effect: { magPct: 12, def: 3 } }
]
}
},
buffer: {
marshal: {
id: 'marshal', name: 'Маршал', icon: '🚩',
desc: '+20% макс. HP и +4 брони',
passive: { hpMult: 1.20, flatDef: 4 },
tree: [
{ id: 'mr_armor', name: 'Командирские латы',icon: '🛡️', maxRank: 2, desc: '+4 к броне за ранг',            effect: { def: 4 } },
{ id: 'mr_vital', name: 'Несокрушимый дух',icon: '❤️', maxRank: 2, desc: '+35 макс. HP за ранг',          effect: { maxhp: 35 } },
{ id: 'mr_sta',   name: 'Стойкость',       icon: '🫀', maxRank: 2, desc: '+4 Выносливости за ранг',       effect: { sta: 4 } },
{ id: 'mr_lead',  name: 'Вдохновение',     icon: '👑', maxRank: 2, desc: '+15% ко всему урону за ранг',   effect: { dmgPct: 15 } }
]
},
skald: {
id: 'skald', name: 'Скальд', icon: '🎶',
desc: '+15% маг. атаки и +15% ко всему урону',
passive: { magMult: 1.15, dmgPct: 15 },
tree: [
{ id: 'sk_int',   name: 'Древние саги',    icon: '🔮', maxRank: 2, desc: '+4 Интеллекта за ранг',         effect: { int: 4 } },
{ id: 'sk_mag',   name: 'Гимн силы',       icon: '⚡', maxRank: 2, desc: '+15% к маг. атаке за ранг',     effect: { magPct: 15 } },
{ id: 'sk_crit',  name: 'Боевой ритм',     icon: '💥', maxRank: 2, desc: '+6% шанса крита за ранг',       effect: { critChance: 6 } },
{ id: 'sk_fury',  name: 'Песнь победы',    icon: '🔥', maxRank: 2, desc: '+18% ко всему урону за ранг',   effect: { dmgPct: 18 } }
]
}
}
};
