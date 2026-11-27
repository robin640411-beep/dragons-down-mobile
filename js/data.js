// Dragons Down — Authentic Game Data (Traditional Chinese + Scenario Book Modules)

export const SCENARIOS = [
  {
    id: 'trove_of_great_wyrm',
    number: '劇本二',
    name: '巨龍寶庫',
    enName: 'The Trove of the Great Wyrm',
    mode: 'explore',
    maxTurns: 30,
    tag: '單人史詩推薦',
    lore: '黃金聖像、召喚印記與巨龍聖像是掌旗騎士團奉為聖物的三件史詩寶物，卻在深夜失竊，落入黑暗洞穴遠古巨龍守護的寶庫中。騎士團選中了你：探索險惡山脈、深入黑暗洞穴、奪回三件聖物、斬殺遠古巨龍，並在第 30 回合前回到要塞退休！',
    victoryDesc: '於第 30 回合前在要塞退休：10點 地方英雄 / 12點 一方名俠 / 14點 王國英雄 / 16點 傳奇英雄。\n計分：擊殺遠古巨龍 +2 LP、在要塞歸還每件聖物 +1 LP、退休時每 10 聲望換 1 LP。',
    tips: [
      '最後一塊透過「探索」放置的板塊必為黑暗洞穴（內含寶庫與三件聖物）。',
      '要塞位居中央且有騎士團駐守，怪物不會進入；學者就在要塞旁，善用議價買裝備。',
      '遠古巨龍極度危險，先累積裝備與寶物再挑戰寶庫！',
    ],
  },
  {
    id: 'entering_dragons_down',
    number: '劇本一',
    name: '初入龍降之地',
    enName: 'Entering Dragons Down',
    mode: 'open',
    maxTurns: 30,
    tag: '單人入門',
    lore: '你告別安適的家，踏入巨龍從天而降的龍降之地。隱密的地下石室、古墓與窖藏藏著超乎想像的財富，也盤踞著兇殘的怪物。',
    victoryDesc: '採用「開放世界」規則（6 塊險惡山脈板塊已拼好）。於第 30 回合前活著退休且累積至少 12 點傳奇點數即獲勝（16 點為傳奇英雄）！',
    tips: [
      '花點時間搜尋隱密小徑，山區移動需要 2 點行動，抄近路能省下大量回合。',
      '多用潛行（Sneak），躲避難以應付的巨龍與巨人。',
      '發現寶藏遺址 (+1 LP/+5 聲望)、首次揭示史詩寶物 (+1 LP/+5 聲望) 都是重要分數來源。',
    ],
  },
  {
    id: 'wanderers_of_fate',
    number: '劇本四',
    name: '命運浪人',
    enName: 'Wanderers of Fate',
    mode: 'open',
    maxTurns: 30,
    tag: '自訂志向',
    lore: '冒險者成百上千湧入龍降之地，每個人對成功都有自己的定義。開局分配 4 點志向給「史詩寶物、法術、金幣、聲望」，走出屬於你的傳奇！',
    victoryDesc: '遊戲過程中不獲得 LP；結算時依你的志向倍率計算：史詩寶物(每件1點)、已學法術(每個1點)、淨增金幣(每20金1點)、聲望(每10聲望1點)。單人需達 30 LP 獲勝！',
    tips: [
      '讓英雄長處配合你的志向倍率，例如法師衝法術、戰士衝聲望。',
      '記得活著回到要塞退休，否則會被扣除 2~3 LP！',
    ],
  },
];

export const LINEAGES = [
  {
    id: 'dwarf', name: '矮人', en: 'Dwarf', img: 'assets/cards/lineage/dwarf.png',
    hearts: 3, might: 2, speed: 1, magic: 0,
    cunning: 1, wisdom: 2, charisma: 1,
    advantage: '山脈與洞穴專精：在洞穴空地不會失去行動點數，且搜尋寶藏遺址時 +1 免費重擲。',
    caveImmune: true,
  },
  {
    id: 'elf', name: '精靈', en: 'Elf', img: 'assets/cards/lineage/elf.png',
    hearts: 2, might: 1, speed: 2, magic: 1,
    cunning: 2, wisdom: 2, charisma: 2,
    advantage: '敏捷與魔力：起始多 1 顆速度與 1 顆魔法方塊，搜尋隱密小徑成功率提升。',
  },
  {
    id: 'halfling', name: '半身人', en: 'Halfling', img: 'assets/cards/lineage/halfling.png',
    hearts: 2, might: 1, speed: 2, magic: 0,
    cunning: 3, wisdom: 1, charisma: 2,
    advantage: '天生潛行者：進行躲藏（Hide）反應時，可免費忽略 1 個怪物符號（與潛行可疊加）。',
    hideBonus: 1,
  },
  {
    id: 'human', name: '人類', en: 'Human', img: 'assets/cards/lineage/human.png',
    hearts: 3, might: 1, speed: 2, magic: 0,
    cunning: 2, wisdom: 2, charisma: 2,
    advantage: '多才多藝：起始額外獲得 10 金幣，且所有屬性均衡，適合議價與任務。',
    bonusGold: 10,
  },
  {
    id: 'orc', name: '獸人', en: 'Orc', img: 'assets/cards/lineage/orc.png',
    hearts: 3, might: 3, speed: 1, magic: 0,
    cunning: 1, wisdom: 0, charisma: 0,
    advantage: '蠻荒之力：擁有極高的力量方塊，適合揮舞重型武器與硬撼巨龍。',
  },
];

export const CLASSES = [
  {
    id: 'warrior', name: '戰士', en: 'Warrior',
    img: 'assets/cards/class/warrior.png', token: 'assets/tokens/hero_warrior.webp',
    hearts: 2, might: 2, speed: 2, magic: 0, gold: 10,
    cunning: 1, wisdom: 1, charisma: 1,
    startItems: ['longsword', 'helmet', 'buckler'],
    startSpells: [],
    advantage: '戰鬥專家：戰鬥中每回合可多配置 1 顆力量或速度方塊（上限 6 顆）。',
    extraCombatCube: 1,
  },
  {
    id: 'barbarian', name: '野蠻人', en: 'Barbarian',
    img: 'assets/cards/class/barbarian.png', token: 'assets/tokens/hero_barbarian.webp',
    hearts: 3, might: 3, speed: 1, magic: 0, gold: 5,
    cunning: 1, wisdom: 0, charisma: 1,
    startItems: ['battleaxe', 'helmet'],
    startSpells: [],
    advantage: '狂暴斬擊：使用近戰武器造成傷害時 +1 基礎傷害。',
    meleeBonus: 1,
  },
  {
    id: 'knight', name: '騎士', en: 'Knight',
    img: 'assets/cards/class/knight.png', token: 'assets/tokens/hero_knight.webp',
    hearts: 2, might: 2, speed: 1, magic: 0, gold: 15,
    cunning: 0, wisdom: 2, charisma: 2,
    startItems: ['longsword', 'breastplate', 'helmet'],
    startSpells: [],
    advantage: '重甲守護：開局即擁有胸甲與長劍，在要塞交易時享有高魅力。',
  },
  {
    id: 'archer', name: '弓箭手', en: 'Archer',
    img: 'assets/cards/class/archer.png', token: 'assets/tokens/hero_archer.webp',
    hearts: 1, might: 1, speed: 3, magic: 0, gold: 10,
    cunning: 2, wisdom: 1, charisma: 1,
    startItems: ['shortbow', 'dagger'],
    startSpells: [],
    advantage: '致命伏擊：隱藏狀態下可使用遠程武器發動伏擊（Ambush），且遠程攻擊 +1 命中修正。',
  },
  {
    id: 'rogue', name: '盜賊', en: 'Rogue',
    img: 'assets/cards/class/rogue.png', token: 'assets/tokens/hero_rogue.webp',
    hearts: 1, might: 1, speed: 3, magic: 0, gold: 15,
    cunning: 3, wisdom: 1, charisma: 2,
    startItems: ['dagger', 'crossbow'],
    startSpells: [],
    advantage: '掠奪大師：掠奪（Loot）擲骰時，最終點數 -1（更容易拿到牌堆頂端的深層寶物）。',
    lootBonus: 1,
  },
  {
    id: 'cleric', name: '祭司', en: 'Cleric',
    img: 'assets/cards/class/cleric.png', token: 'assets/tokens/hero_cleric.webp',
    hearts: 2, might: 1, speed: 1, magic: 2, gold: 10,
    cunning: 0, wisdom: 3, charisma: 2,
    startItems: ['mace', 'chainmail'],
    startSpells: ['healing_light'],
    advantage: '神聖祝禱：休息（Rest）時額外多治療 1 顆受傷方塊，並自帶治癒法術。',
    restBonus: 1,
  },
  {
    id: 'wizard', name: '巫師', en: 'Wizard',
    img: 'assets/cards/class/wizard.png', token: 'assets/tokens/hero_wizard.webp',
    hearts: 1, might: 0, speed: 2, magic: 3, gold: 10,
    cunning: 1, wisdom: 3, charisma: 1,
    startItems: ['staff'],
    startSpells: ['fireball', 'arcane_shield'],
    advantage: '奧術大師：起始擁有 3 顆魔法方塊與強力火球術，擅長遠距伏擊與法術爆發。',
  },
  {
    id: 'druid', name: '德魯伊', en: 'Druid',
    img: 'assets/cards/class/druid.png', token: 'assets/tokens/hero_druid.webp',
    hearts: 2, might: 1, speed: 2, magic: 2, gold: 10,
    cunning: 1, wisdom: 2, charisma: 1,
    startItems: ['staff'],
    startSpells: ['lightning_bolt'],
    advantage: '荒野行者：進入山脈空地只需消耗 1 點行動（而非 2 點）。',
    mountainStride: true,
  },
];

export const ITEMS = {
  longsword: { id: 'longsword', name: '長劍', type: 'weapon', slot: 'weapon', price: 8, minMight: 1, maxMight: 3, swords: 1, length: 10, ranged: false, img: 'assets/cards/item/longsword.png' },
  battleaxe: { id: 'battleaxe', name: '戰斧', type: 'weapon', slot: 'weapon', price: 10, minMight: 2, maxMight: 4, swords: 1, length: 8, ranged: false, img: 'assets/cards/item/battleaxe.png' },
  mace: { id: 'mace', name: '釘鎚', type: 'weapon', slot: 'weapon', price: 7, minMight: 1, maxMight: 3, swords: 0, length: 7, ranged: false, img: 'assets/cards/item/mace.png' },
  dagger: { id: 'dagger', name: '匕首', type: 'weapon', slot: 'weapon', price: 4, minMight: 1, maxMight: 2, swords: 1, length: 4, ranged: false, img: 'assets/cards/item/dagger.png' },
  shortbow: { id: 'shortbow', name: '短弓', type: 'weapon', slot: 'weapon', price: 8, minMight: 1, maxMight: 2, swords: 1, length: 14, ranged: true, img: 'assets/cards/item/shortbow.png' },
  crossbow: { id: 'crossbow', name: '十字弓', type: 'weapon', slot: 'weapon', price: 12, minMight: 1, maxMight: 3, swords: 1, length: 12, ranged: true, img: 'assets/cards/item/crossbow.png' },
  staff: { id: 'staff', name: '法杖', type: 'weapon', slot: 'weapon', price: 6, minMight: 1, maxMight: 2, swords: 0, length: 9, ranged: false, img: 'assets/cards/item/staff.png' },
  helmet: { id: 'helmet', name: '鐵盔', type: 'armor', slot: 'head', price: 6, armor: 2, weight: 1, img: 'assets/cards/item/helmet.png' },
  breastplate: { id: 'breastplate', name: '胸甲', type: 'armor', slot: 'chest', price: 12, armor: 3, weight: 2, img: 'assets/cards/item/breastplate.png' },
  chainmail: { id: 'chainmail', name: '鎖子甲', type: 'armor', slot: 'chest', price: 10, armor: 2, weight: 1, img: 'assets/cards/item/chainmail.png' },
  buckler: { id: 'buckler', name: '小圓盾', type: 'armor', slot: 'shield', price: 6, armor: 2, weight: 1, img: 'assets/cards/item/buckler.png' },
};

export const TREASURES = [
  // 3 Sacred Relics for Scenario 2 (Deep Treasures)
  { id: 'golden_icon', name: '黃金聖像', epic: true, relic: true, deep: true, type: 'trinket', slot: 'misc', price: 25, bonus: '+1 魅力', img: 'assets/cards/treasure/golden_icon.png' },
  { id: 'dragon_icon', name: '巨龍聖像', epic: true, relic: true, deep: true, type: 'trinket', slot: 'misc', price: 25, bonus: '對龍類傷害 +1', dragonSlayer: 1, img: 'assets/cards/treasure/dragon_icon.png' },
  { id: 'summoning_marcation', name: '召喚印記', epic: true, relic: true, deep: true, type: 'trinket', slot: 'misc', price: 25, bonus: '魔法方塊 +1', img: 'assets/cards/treasure/summoning_marcation.png' },
  // Deep Treasures
  { id: 'adamantine_blade', name: '精金之刃', epic: true, deep: true, type: 'weapon', slot: 'weapon', price: 24, minMight: 1, maxMight: 4, swords: 2, length: 12, ranged: false, img: 'assets/cards/treasure/adamantine_blade.png' },
  { id: 'wyvern_armor', name: '飛龍皮甲', epic: true, deep: true, type: 'armor', slot: 'chest', price: 22, armor: 4, weight: 1, img: 'assets/cards/treasure/wyvern_armor.png' },
  { id: 'wise_ring', name: '睿智指環', epic: true, deep: true, type: 'trinket', slot: 'misc', price: 18, bonus: '智慧 +2', img: 'assets/cards/treasure/wise_ring.png' },
  // General Treasures
  { id: 't1', name: '鍊金術師的混合劑', epic: false, deep: false, type: 'consumable', slot: 'misc', price: 8, effect: 'heal_all', bonus: '一次性：恢復所有受傷方塊', img: 'assets/cards/treasure/treasure_1.png' },
  { id: 't2', name: '工匠調製劑', epic: false, deep: false, type: 'consumable', slot: 'misc', price: 7, effect: 'fame_5', bonus: '一次性：立即獲得 5 聲望與 10 金幣', img: 'assets/cards/treasure/treasure_2.png' },
  { id: 't3', name: '靈智飾珠', epic: false, deep: false, type: 'trinket', slot: 'misc', price: 12, bonus: '裝備：戰鬥速度 +1', speedBonus: 1, img: 'assets/cards/treasure/treasure_3.png' },
  { id: 't4', name: '擴容腰帶', epic: false, deep: false, type: 'trinket', slot: 'misc', price: 10, bonus: '裝備：力量傷害 +1', mightBonus: 1, img: 'assets/cards/treasure/treasure_4.png' },
  { id: 't5', name: '野獸腰帶', epic: true, deep: false, type: 'trinket', slot: 'misc', price: 16, bonus: '史詩：力量傷害 +1、生命防護 +1', mightBonus: 1, img: 'assets/cards/treasure/treasure_5.png' },
  { id: 't6', name: '秘銀護符', epic: false, deep: false, type: 'armor', slot: 'head', price: 12, armor: 3, weight: 0, img: 'assets/cards/treasure/treasure_6.png' },
  { id: 't7', name: '星辰法典（捲軸）', epic: false, deep: false, type: 'scroll', slot: 'misc', price: 11, spellId: 'star_nova', bonus: '可用「研習」學會法術：星辰爆裂', img: 'assets/cards/treasure/treasure_7.png' },
  { id: 't8', name: '烈焰卷軸', epic: true, deep: false, type: 'scroll', slot: 'misc', price: 15, spellId: 'flame_rift', bonus: '史詩：可用「研習」學會烈焰裂隙', img: 'assets/cards/treasure/treasure_8.png' },
];

export const SPELLS = {
  fireball: { id: 'fireball', name: '火球術', cost: 2, damage: 3, speed: 3, length: 15, ranged: true, woundCost: 1, desc: '遠程火焰傷害 3，施放後 1 顆魔法方塊受傷。', img: 'assets/cards/spell/spell_5.png' },
  lightning_bolt: { id: 'lightning_bolt', name: '閃電箭', cost: 1, damage: 2, speed: 4, length: 16, ranged: true, woundCost: 0, desc: '高速雷電傷害 2，不造成施法反噬。', img: 'assets/cards/spell/spell_3.png' },
  healing_light: { id: 'healing_light', name: '神聖治癒', cost: 1, damage: 0, speed: 5, length: 18, heal: 2, woundCost: 0, desc: '戰鬥中恢復 2 顆受傷方塊（含生命）。', img: 'assets/cards/spell/spell_1.png' },
  arcane_shield: { id: 'arcane_shield', name: '奧術護盾', cost: 1, damage: 0, speed: 5, length: 18, armorBuff: 3, woundCost: 0, desc: '本回合獲得 3 點護甲防護。', img: 'assets/cards/spell/spell_2.png' },
  star_nova: { id: 'star_nova', name: '星辰爆裂', cost: 2, damage: 4, speed: 3, length: 16, ranged: true, woundCost: 1, desc: '強力星辰爆發，造成 4 點無視護甲傷害。', img: 'assets/cards/spell/spell_4.png' },
  flame_rift: { id: 'flame_rift', name: '烈焰裂隙', cost: 2, damage: 5, speed: 4, length: 17, ranged: true, woundCost: 1, desc: '史詩法術：造成 5 點毀滅性火焰傷害！', img: 'assets/cards/spell/spell_6.png' },
};

export const MISSIONS = [
  { id: 'm1', name: '清剿山脈威脅', desc: '擊殺至少 2 隻怪物後，於要塞交回任務。', reqKills: 2, rewardGold: 15, rewardFame: 8, rewardLP: 1, img: 'assets/cards/mission/mission_1.png' },
  { id: 'm2', name: '探索失落寶藏', desc: '發現至少 1 處寶藏遺址後，於要塞回報。', reqSites: 1, rewardGold: 12, rewardFame: 6, rewardLP: 1, img: 'assets/cards/mission/mission_2.png' },
  { id: 'm3', name: '屠龍者試煉', desc: '擊殺任意龍類（幼龍、巨型飛龍或遠古巨龍）後於要塞回報。', reqDragon: true, rewardGold: 25, rewardFame: 15, rewardLP: 2, img: 'assets/cards/mission/mission_3.png' },
  { id: 'm4', name: '奪寶奇兵', desc: '持有至少 2 件寶物後於要塞展示。', reqTreasures: 2, rewardGold: 14, rewardFame: 6, rewardLP: 1, img: 'assets/cards/mission/mission_4.png' },
];

export const MONSTERS = {
  goblin_battler: {
    id: 'goblin_battler', name: '哥布林戰士', fame: 2, armored: false, dragon: false,
    frontImg: 'assets/monsters/goblin_battler_front.webp', backImg: 'assets/monsters/goblin_battler_back.webp',
    front: { atkSpd: 2, atkLen: 4, dmg: 1, manSpd: 2, hp: 1 },
    back:  { atkSpd: 3, atkLen: 4, dmg: 1, manSpd: 1, hp: 1 },
  },
  kobold: {
    id: 'kobold', name: '狗頭人', fame: 2, armored: false, dragon: false,
    frontImg: 'assets/monsters/kobold_front.webp', backImg: 'assets/monsters/kobold_back.webp',
    front: { atkSpd: 2, atkLen: 3, dmg: 1, manSpd: 2, hp: 1 },
    back:  { atkSpd: 1, atkLen: 3, dmg: 2, manSpd: 2, hp: 1 },
  },
  axe_orc: {
    id: 'axe_orc', name: '斧手獸人', fame: 4, armored: true, dragon: false,
    frontImg: 'assets/monsters/axe_orc_front.webp', backImg: 'assets/monsters/axe_orc_back.webp',
    front: { atkSpd: 1, atkLen: 6, dmg: 2, manSpd: 1, hp: 2 },
    back:  { atkSpd: 2, atkLen: 6, dmg: 2, manSpd: 1, hp: 2 },
  },
  bow_orc: {
    id: 'bow_orc', name: '弓手獸人', fame: 4, armored: false, dragon: false, ranged: true,
    frontImg: 'assets/monsters/bow_orc_front.webp', backImg: 'assets/monsters/bow_orc_back.webp',
    front: { atkSpd: 2, atkLen: 10, dmg: 2, manSpd: 2, hp: 2 },
    back:  { atkSpd: 3, atkLen: 10, dmg: 1, manSpd: 1, hp: 2 },
  },
  giant_spider: {
    id: 'giant_spider', name: '巨型蜘蛛', fame: 4, armored: false, dragon: false,
    frontImg: 'assets/monsters/giant_spider_front.webp', backImg: 'assets/monsters/giant_spider_back.webp',
    front: { atkSpd: 3, atkLen: 2, dmg: 2, manSpd: 2, hp: 2 },
    back:  { atkSpd: 2, atkLen: 2, dmg: 3, manSpd: 1, hp: 2 },
  },
  troll: {
    id: 'troll', name: '巨魔', fame: 6, armored: false, dragon: false,
    frontImg: 'assets/monsters/troll_front.webp', backImg: 'assets/monsters/troll_back.webp',
    front: { atkSpd: 1, atkLen: 5, dmg: 3, manSpd: 1, hp: 3 },
    back:  { atkSpd: 2, atkLen: 5, dmg: 3, manSpd: 0, hp: 3 },
  },
  griffon: {
    id: 'griffon', name: '獅鷲', fame: 7, armored: false, dragon: false,
    frontImg: 'assets/monsters/griffon_front.webp', backImg: 'assets/monsters/griffon_back.webp',
    front: { atkSpd: 3, atkLen: 4, dmg: 3, manSpd: 2, hp: 3 },
    back:  { atkSpd: 2, atkLen: 4, dmg: 4, manSpd: 2, hp: 3 },
  },
  giant: {
    id: 'giant', name: '山嶺巨人', fame: 8, armored: false, dragon: false,
    frontImg: 'assets/monsters/giant_front.webp', backImg: 'assets/monsters/giant_back.webp',
    front: { atkSpd: 1, atkLen: 8, dmg: 4, manSpd: 1, hp: 4 },
    back:  { atkSpd: 0, atkLen: 8, dmg: 5, manSpd: 1, hp: 4 },
  },
  juvenile_dragon: {
    id: 'juvenile_dragon', name: '幼龍', fame: 10, armored: true, dragon: true,
    frontImg: 'assets/monsters/juvenile_dragon_front.webp', backImg: 'assets/monsters/juvenile_dragon_back.webp',
    front: { atkSpd: 2, atkLen: 0, dmg: 3, manSpd: 3, hp: 3 },
    back:  { atkSpd: 3, atkLen: 0, dmg: 3, manSpd: 2, hp: 3 },
  },
  great_drake: {
    id: 'great_drake', name: '巨型飛龍', fame: 20, armored: true, dragon: true,
    frontImg: 'assets/monsters/great_drake_front.webp', backImg: 'assets/monsters/great_drake_back.webp',
    front: { atkSpd: 2, atkLen: 0, dmg: 4, manSpd: 1, hp: 4 },
    back:  { atkSpd: 1, atkLen: 0, dmg: 5, manSpd: 2, hp: 4 },
  },
  great_wyrm: {
    id: 'great_wyrm', name: '遠古巨龍', fame: 25, armored: true, dragon: true, boss: true,
    frontImg: 'assets/monsters/great_wyrm_front.webp', backImg: 'assets/monsters/great_wyrm_back.webp',
    front: { atkSpd: 2, atkLen: 0, dmg: 5, manSpd: 2, hp: 5 },
    back:  { atkSpd: 3, atkLen: 0, dmg: 4, manSpd: 1, hp: 5 },
  },
};

// Hex Map Tile definitions (Malevolent Mountains + Black Caves)
// Axial-like pixel slots around center Keep (x=335, y=270)
export const TILE_SLOTS = [
  { slotId: 'center', x: 335, y: 270, label: '中央' },
  { slotId: 'north',  x: 335, y: 65,  label: '北方' },
  { slotId: 'ne',     x: 525, y: 168, label: '東北' },
  { slotId: 'se',     x: 525, y: 372, label: '東南' },
  { slotId: 'south',  x: 335, y: 475, label: '南方' },
  { slotId: 'sw',     x: 145, y: 372, label: '西南' },
  { slotId: 'nw',     x: 145, y: 168, label: '西北' },
];

// Which slots are adjacent for cross-tile paths
export const SLOT_ADJACENCY = {
  center: ['north', 'ne', 'se', 'south', 'sw', 'nw'],
  north:  ['center', 'ne', 'nw'],
  ne:     ['center', 'north', 'se'],
  se:     ['center', 'ne', 'south'],
  south:  ['center', 'se', 'sw'],
  sw:     ['center', 'south', 'nw'],
  nw:     ['center', 'sw', 'north'],
};

export const TILE_DEFS = {
  keep: {
    id: 'keep', name: '要塞', en: 'Keep', isCiv: true, img: 'assets/tiles/keep.webp',
    clearings: [
      { num: 1, terrain: 'plain', rx: 0.50, ry: 0.24 },
      { num: 2, terrain: 'plain', rx: 0.74, ry: 0.50 },
      { num: 3, terrain: 'plain', rx: 0.50, ry: 0.52, isKeep: true },
      { num: 4, terrain: 'plain', rx: 0.26, ry: 0.50 },
    ],
    paths: [[1, 3], [2, 3], [4, 3], [1, 2], [1, 4]],
    hiddenPaths: [],
    wandering: null, local: null,
  },
  high_pass: {
    id: 'high_pass', name: '高山隘口', en: 'High Pass', isCiv: false, img: 'assets/tiles/high_pass.webp',
    clearings: [
      { num: 1, terrain: 'mountain', rx: 0.50, ry: 0.22 },
      { num: 2, terrain: 'mountain', rx: 0.75, ry: 0.38 },
      { num: 3, terrain: 'plain',    rx: 0.72, ry: 0.68 },
      { num: 4, terrain: 'mountain', rx: 0.48, ry: 0.76 },
      { num: 5, terrain: 'cave',     rx: 0.26, ry: 0.62 },
      { num: 6, terrain: 'mountain', rx: 0.28, ry: 0.34 },
    ],
    paths: [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1]],
    hiddenPaths: [[1, 4], [2, 5]],
    wandering: { symbol: 'mountain', monster: 'juvenile_dragon' },
    local: { symbol: 'claw', monster: 'axe_orc' },
    defaultSite: { name: '古墓', clearing: 5, guardian: 'giant', deep: 1, normal: 3 },
  },
  barriers: {
    id: 'barriers', name: '屏障山', en: 'Barriers', isCiv: false, img: 'assets/tiles/barriers.webp',
    clearings: [
      { num: 1, terrain: 'mountain', rx: 0.50, ry: 0.22 },
      { num: 2, terrain: 'cave',     rx: 0.74, ry: 0.42 },
      { num: 3, terrain: 'cave',     rx: 0.68, ry: 0.72 },
      { num: 4, terrain: 'plain',    rx: 0.42, ry: 0.76 },
      { num: 5, terrain: 'mountain', rx: 0.24, ry: 0.54 },
      { num: 6, terrain: 'mountain', rx: 0.32, ry: 0.30 },
    ],
    paths: [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [2, 5]],
    hiddenPaths: [[1, 6], [3, 6]],
    wandering: { symbol: 'mountain', monster: 'griffon' },
    local: { symbol: 'fang', monster: 'troll' },
    defaultSite: { name: '密室', clearing: 3, guardian: 'troll', deep: 1, normal: 3 },
  },
  lonely_mountains: {
    id: 'lonely_mountains', name: '孤山', en: 'Lonely Mountains', isCiv: false, img: 'assets/tiles/lonely_mountains.webp',
    clearings: [
      { num: 1, terrain: 'mountain', rx: 0.50, ry: 0.22 },
      { num: 2, terrain: 'mountain', rx: 0.74, ry: 0.42 },
      { num: 3, terrain: 'mountain', rx: 0.66, ry: 0.74 },
      { num: 4, terrain: 'plain',    rx: 0.38, ry: 0.74 },
      { num: 5, terrain: 'woods',    rx: 0.24, ry: 0.48 },
      { num: 6, terrain: 'cave',     rx: 0.48, ry: 0.48 },
    ],
    paths: [[1, 2], [2, 3], [3, 4], [4, 5], [5, 1], [1, 6], [4, 6]],
    hiddenPaths: [[2, 6], [3, 6]],
    wandering: { symbol: 'mountain', monster: 'juvenile_dragon' },
    local: { symbol: 'wing', monster: 'griffon' },
    defaultSite: { name: '窖藏', clearing: 6, guardian: 'great_drake', deep: 2, normal: 3 },
  },
  narrow_ridges: {
    id: 'narrow_ridges', name: '狹脊山', en: 'Narrow Ridges', isCiv: false, img: 'assets/tiles/narrow_ridges.webp',
    clearings: [
      { num: 1, terrain: 'plain',    rx: 0.50, ry: 0.22 },
      { num: 2, terrain: 'mountain', rx: 0.74, ry: 0.40 },
      { num: 3, terrain: 'mountain', rx: 0.70, ry: 0.70 },
      { num: 4, terrain: 'woods',    rx: 0.44, ry: 0.76 },
      { num: 5, terrain: 'plain',    rx: 0.24, ry: 0.52 },
      { num: 6, terrain: 'mountain', rx: 0.34, ry: 0.32 },
    ],
    paths: [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1], [2, 6]],
    hiddenPaths: [[3, 5]],
    wandering: { symbol: 'mountain', monster: 'giant' },
    local: { symbol: 'claw', monster: 'bow_orc' },
    defaultSite: { name: '隱密營地', clearing: 2, guardian: 'axe_orc', deep: 0, normal: 3 },
  },
  tri_peaks: {
    id: 'tri_peaks', name: '三峰山', en: 'Tri-Peaks', isCiv: false, img: 'assets/tiles/tri_peaks.webp',
    clearings: [
      { num: 1, terrain: 'mountain', rx: 0.50, ry: 0.22 },
      { num: 2, terrain: 'mountain', rx: 0.75, ry: 0.44 },
      { num: 3, terrain: 'plain',    rx: 0.65, ry: 0.74 },
      { num: 4, terrain: 'mountain', rx: 0.35, ry: 0.74 },
      { num: 5, terrain: 'cave',     rx: 0.25, ry: 0.44 },
      { num: 6, terrain: 'plain',    rx: 0.50, ry: 0.50 },
    ],
    paths: [[1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [1, 2], [3, 4]],
    hiddenPaths: [[4, 5], [2, 3]],
    wandering: { symbol: 'mountain', monster: 'juvenile_dragon' },
    local: { symbol: 'fang', monster: 'goblin_battler' },
    defaultSite: { name: '失落祭壇', clearing: 5, guardian: 'giant_spider', deep: 1, normal: 2 },
  },
  black_caves: {
    id: 'black_caves', name: '黑暗洞穴', en: 'Black Caves', isCiv: false, img: 'assets/tiles/black_caves.webp',
    clearings: [
      { num: 1, terrain: 'cave', rx: 0.50, ry: 0.22 },
      { num: 2, terrain: 'cave', rx: 0.50, ry: 0.50 }, // Trove is placed here in Scenario 2!
      { num: 3, terrain: 'cave', rx: 0.74, ry: 0.44 },
      { num: 4, terrain: 'cave', rx: 0.66, ry: 0.74 },
      { num: 5, terrain: 'cave', rx: 0.34, ry: 0.74 },
      { num: 6, terrain: 'cave', rx: 0.26, ry: 0.44 },
    ],
    paths: [[1, 2], [2, 3], [2, 4], [2, 5], [2, 6], [1, 3], [5, 6]],
    hiddenPaths: [[3, 4], [4, 5]],
    wandering: { symbol: 'mountain', monster: 'juvenile_dragon' },
    local: { symbol: 'fang', monster: 'kobold' },
    defaultSite: { name: '巨龍寶庫', clearing: 2, guardian: 'great_wyrm', isTrove: true, deep: 3, normal: 3 },
  },
};
