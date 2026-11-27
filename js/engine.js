// Dragons Down — Core Rules Engine
import {
  SCENARIOS, LINEAGES, CLASSES, ITEMS, TREASURES, SPELLS, MISSIONS,
  MONSTERS, TILE_SLOTS, SLOT_ADJACENCY, TILE_DEFS,
} from './data.js';

export function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Dice helpers following Dragons Down Golden Rule (roll 2, take worst)
export const Dice = {
  search() {
    // 3 spyglasses (1), 3 blanks (0)
    const roll = () => (Math.random() < 0.5 ? '🔍' : '⬜');
    return [roll(), roll()];
  },
  loot() {
    // 0 (Grabby hand), 1, 2, 3, 4, 5
    const r = () => randInt(0, 5);
    return [r(), r()];
  },
  hide() {
    // 2 monster symbols, 4 blanks
    const r = () => (randInt(1, 6) <= 2 ? '👹' : '⬜');
    return [r(), r()];
  },
  hit() {
    // 3 hits, 1 equal, 2 blanks
    const faces = ['💥', '💥', '💥', '🟰', '⬜', '⬜'];
    return [faces[randInt(0, 5)], faces[randInt(0, 5)]];
  },
  haggle() {
    // 0, 1, 2, 3, 4, or '🚪' (closed door)
    const faces = [0, 1, 2, 3, 4, '🚪'];
    return [faces[randInt(0, 5)], faces[randInt(0, 5)]];
  },
  rangedMod() {
    const faces = [-1, 0, 0, 0, 1, 1];
    const a = faces[randInt(0, 5)];
    const b = faces[randInt(0, 5)];
    return { dice: [a, b], worst: Math.min(a, b) };
  },
  summoning() {
    const wSym = ['mountain', 'mountain', 'site', 'return', 'blank', 'blank'][randInt(0, 5)];
    const lSym = ['claw', 'fang', 'wing', 'site', 'return', 'blank'][randInt(0, 5)];
    return {
      wanderingSym: wSym,
      wanderingNum: randInt(1, 2),
      localSym: lSym,
      localNum: randInt(1, 2),
    };
  },
};

export class GameEngine {
  constructor() {
    this.state = null;
  }

  startNewGame({ scenarioId, lineageId, classId, destiny = { epic: 1, spells: 1, gold: 1, fame: 1 } }) {
    const scenario = SCENARIOS.find(s => s.id === scenarioId);
    const lineage = LINEAGES.find(l => l.id === lineageId);
    const cls = CLASSES.find(c => c.id === classId);

    // Build Treasure decks
    const relicIds = ['golden_icon', 'dragon_icon', 'summoning_marcation'];
    const relics = TREASURES.filter(t => relicIds.includes(t.id)).map(t => ({ ...t }));
    const deepDeck = shuffle(TREASURES.filter(t => t.deep && !t.relic).map(t => ({ ...t })));
    const normalDeck = shuffle(TREASURES.filter(t => !t.deep).map(t => ({ ...t })));

    // Build Hero Cubes
    const totalHearts = lineage.hearts + cls.hearts;
    const totalMight = lineage.might + cls.might;
    const totalSpeed = lineage.speed + cls.speed;
    const totalMagic = lineage.magic + cls.magic;

    const equipped = { weapon: null, head: null, chest: null, shield: null, misc: [] };
    const backpack = [];
    cls.startItems.forEach(itemId => {
      const it = { ...ITEMS[itemId], uid: `${itemId}_${Math.random().toString(36).slice(2, 6)}`, damaged: false };
      if (!equipped[it.slot]) equipped[it.slot] = it;
      else backpack.push(it);
    });

    const startGold = cls.gold + (lineage.bonusGold || 0);

    // Build Map Tiles
    const placedTiles = {};
    const exploreDeck = [];

    // Always place Keep at center
    placedTiles.center = this._createTileInstance('keep', 'center', scenario, deepDeck, normalDeck, relics);

    const mountainIds = shuffle(['high_pass', 'barriers', 'lonely_mountains', 'narrow_ridges', 'tri_peaks']);
    if (scenario.mode === 'open') {
      const slots = ['north', 'ne', 'se', 'south', 'sw'];
      mountainIds.forEach((tid, idx) => {
        placedTiles[slots[idx]] = this._createTileInstance(tid, slots[idx], scenario, deepDeck, normalDeck, relics);
      });
    } else {
      // Explore the Realm (Scenario 2: 5 mountains shuffled, Black Caves is last!)
      mountainIds.forEach(tid => exploreDeck.push(tid));
      exploreDeck.push('black_caves');
    }

    // Scholar merchant stock
    const scholarStock = {
      treasures: normalDeck.splice(0, 4),
      items: shuffle(Object.values(ITEMS)).slice(0, 3).map(it => ({ ...it, uid: `${it.id}_shop_${Math.random().toString(36).slice(2, 5)}` })),
      missions: shuffle(MISSIONS).slice(0, 4).map(m => ({ ...m })),
      closedThisTurn: false,
    };

    this.state = {
      scenario,
      destiny,
      turn: 1,
      phase: 'action', // 'action' | 'combat' | 'ended'
      gameOver: null,
      hero: {
        lineage,
        cls,
        name: `${lineage.name}${cls.name}`,
        slotId: 'center',
        clearing: 3, // Keep Clearing 3
        lp: 0,
        fame: 0,
        gold: startGold,
        startGold,
        outlaw: 0,
        cubes: {
          healthy: { heart: totalHearts, might: totalMight, speed: totalSpeed, magic: totalMagic },
          wounded: { heart: 0, might: 0, speed: 0, magic: 0 },
        },
        cunning: lineage.cunning + cls.cunning,
        wisdom: lineage.wisdom + cls.wisdom,
        charisma: lineage.charisma + cls.charisma,
        equipped,
        backpack,
        spells: cls.startSpells.map(sid => ({ ...SPELLS[sid] })),
        missions: [],
        statuses: { hidden: false, alert: false, sneak: false, makeNoise: false, blocked: false },
        actionsLeft: 4,
        maxActions: 4,
        enteredCaveThisTurn: false,
        consecutiveSearch: { target: null, keptSuccess: false },
        kills: 0,
        dragonKills: 0,
        greatWyrmKilled: false,
        sitesFound: 0,
        relicsReturned: [],
        revealedEpics: [],
      },
      placedTiles,
      exploreDeck,
      deepDeck,
      normalDeck,
      scholarStock,
      combat: null,
      logs: [],
    };

    this.log(`冒險開始！【${scenario.number}：${scenario.name}】`, 'system');
    this.log(`你扮演「${this.state.hero.name}」，從要塞（空地 3）出發。`, 'system');
    return this.state;
  }

  _createTileInstance(tileId, slotId, scenario, deepDeck, normalDeck, relics) {
    const def = TILE_DEFS[tileId];
    let site = null;
    if (def.defaultSite) {
      const s = def.defaultSite;
      let pile = [];
      if (s.isTrove && scenario.id === 'trove_of_great_wyrm') {
        // Scenario 2: 3 Sacred Relics on top of 3 random treasures!
        pile = [...shuffle(relics), ...normalDeck.splice(0, 3)];
      } else {
        pile = [...deepDeck.splice(0, s.deep || 0), ...normalDeck.splice(0, s.normal || 3)];
      }
      site = {
        name: s.name,
        clearing: s.clearing,
        guardian: s.guardian,
        isTrove: !!s.isTrove,
        discovered: false,
        pile,
      };
    }
    return {
      tileId,
      slotId,
      def,
      site,
      discoveredHidden: [], // array of "a-b"
      monsters: {}, // clearingNum -> array of monster instances
    };
  }

  log(msg, type = 'normal') {
    this.state.logs.unshift({ turn: this.state.turn, msg, type });
    if (this.state.logs.length > 80) this.state.logs.pop();
  }

  getCurrentTile() {
    return this.state.placedTiles[this.state.hero.slotId];
  }

  getCurrentClearingDef() {
    const t = this.getCurrentTile();
    return t.def.clearings.find(c => c.num === this.state.hero.clearing);
  }

  getMonstersAt(slotId, clearingNum) {
    const t = this.state.placedTiles[slotId];
    if (!t) return [];
    return t.monsters[clearingNum] || [];
  }

  // Reachable clearings from current position (same tile paths + discovered hidden paths + adjacent tile border connections)
  getReachableClearings() {
    const h = this.state.hero;
    const t = this.getCurrentTile();
    const res = [];
    // Same tile paths
    for (const [a, b] of t.def.paths) {
      if (a === h.clearing) res.push({ slotId: h.slotId, clearing: b });
      else if (b === h.clearing) res.push({ slotId: h.slotId, clearing: a });
    }
    // Discovered hidden paths
    for (const key of t.discoveredHidden) {
      const [a, b] = key.split('-').map(Number);
      if (a === h.clearing) res.push({ slotId: h.slotId, clearing: b });
      else if (b === h.clearing) res.push({ slotId: h.slotId, clearing: a });
    }
    // Cross-tile travel: from any outer clearing (1,2,3,4,5) you can cross to adjacent placed tiles' clearing 1 or 3
    for (const adjSlot of SLOT_ADJACENCY[h.slotId] || []) {
      const adjTile = this.state.placedTiles[adjSlot];
      if (!adjTile) continue;
      const targetClearing = adjTile.def.isCiv ? 3 : 1;
      res.push({ slotId: adjSlot, clearing: targetClearing, crossTile: true });
    }
    return res;
  }

  getExplorableSlots() {
    if (this.state.exploreDeck.length === 0) return [];
    const h = this.state.hero;
    return (SLOT_ADJACENCY[h.slotId] || []).filter(s => !this.state.placedTiles[s]);
  }

  moveCostTo(slotId, clearingNum) {
    const t = this.state.placedTiles[slotId];
    const c = t.def.clearings.find(x => x.num === clearingNum);
    if (c.terrain === 'mountain' && !this.state.hero.cls.mountainStride) return 2;
    return 1;
  }

  canAct() {
    const h = this.state.hero;
    return this.state.phase === 'action' && !h.statuses.blocked && h.actionsLeft > 0;
  }

  // --- ACTIONS ---
  actionMove(slotId, clearingNum) {
    if (!this.canAct()) return { ok: false, msg: '目前無法行動' };
    const h = this.state.hero;
    const cost = this.moveCostTo(slotId, clearingNum);
    const targetTile = this.state.placedTiles[slotId];
    const targetClearing = targetTile.def.clearings.find(c => c.num === clearingNum);

    if (h.actionsLeft < cost) return { ok: false, msg: `需要 ${cost} 點行動（山脈需 2 點）` };
    if (targetClearing.terrain === 'cave' && !h.enteredCaveThisTurn && !h.lineage.caveImmune) {
      if (h.actionsLeft <= cost) {
        return { ok: false, msg: '進入洞穴會失去 1 點行動，剩餘行動不足！' };
      }
    }

    h.actionsLeft -= cost;
    h.slotId = slotId;
    h.clearing = clearingNum;
    h.statuses.hidden = false;
    h.consecutiveSearch = { target: null, keptSuccess: false };

    if (targetClearing.terrain === 'cave' && !h.enteredCaveThisTurn && !h.lineage.caveImmune) {
      h.enteredCaveThisTurn = true;
      h.actionsLeft = Math.max(0, h.actionsLeft - 1);
      this.log(`進入洞穴空地，失去 1 點行動。`, 'system');
    }

    this.log(`移動至【${targetTile.def.name}】空地 ${clearingNum}。`);
    this._checkMonsterBlock();
    return { ok: true };
  }

  actionExplore(targetSlotId) {
    if (!this.canAct()) return { ok: false, msg: '目前無法探索' };
    if (this.state.exploreDeck.length === 0) return { ok: false, msg: '所有板塊已探索完畢' };
    const h = this.state.hero;
    h.actionsLeft -= 1;
    const nextTileId = this.state.exploreDeck.shift();
    const relicIds = ['golden_icon', 'dragon_icon', 'summoning_marcation'];
    const relics = TREASURES.filter(t => relicIds.includes(t.id)).map(t => ({ ...t }));
    this.state.placedTiles[targetSlotId] = this._createTileInstance(
      nextTileId, targetSlotId, this.state.scenario, this.state.deepDeck, this.state.normalDeck, relics
    );
    const newTile = this.state.placedTiles[targetSlotId];
    this.log(`🗺️ 探索了新板塊：【${newTile.def.name}】！`, 'loot');
    if (newTile.tileId === 'black_caves') {
      this.log(`🐉 黑暗洞穴現身！遠古巨龍守護的「巨龍寶庫」就在空地 2！`, 'combat');
    }
    return { ok: true, tile: newTile };
  }

  actionSearch(targetType) {
    // targetType: 'site' | 'path'
    if (!this.canAct()) return { ok: false, msg: '目前無法搜尋' };
    const h = this.state.hero;
    const t = this.getCurrentTile();
    h.actionsLeft -= 1;

    let dice = Dice.search();
    if (h.consecutiveSearch.target === targetType && h.consecutiveSearch.keptSuccess) {
      dice[0] = '🔍'; // Keep prior spyglass!
    }
    const success = dice[0] === '🔍' && dice[1] === '🔍';
    if (!success && (dice[0] === '🔍' || dice[1] === '🔍')) {
      h.consecutiveSearch = { target: targetType, keptSuccess: true };
    } else {
      h.consecutiveSearch = { target: null, keptSuccess: false };
    }

    if (!success) {
      this.log(`搜尋失敗（骰面：${dice.join(' ')}）。`);
      this._checkMonsterBlock();
      return { ok: true, success: false, dice };
    }

    if (targetType === 'site') {
      if (t.site && t.site.clearing === h.clearing && !t.site.discovered) {
        t.site.discovered = true;
        h.sitesFound += 1;
        this._awardLPFame(1, 5, `發現寶藏遺址【${t.site.name}】`);
        this._checkMonsterBlock();
        return { ok: true, success: true, dice, found: t.site.name };
      }
      this.log(`搜尋成功（${dice.join(' ')}），但此空地沒有未發現的寶藏遺址。`);
      return { ok: true, success: true, dice, found: null };
    } else {
      // Hidden path
      const undiscovered = t.def.hiddenPaths.find(([a, b]) =>
        (a === h.clearing || b === h.clearing) && !t.discoveredHidden.includes(`${a}-${b}`)
      );
      if (undiscovered) {
        t.discoveredHidden.push(`${undiscovered[0]}-${undiscovered[1]}`);
        this.log(`🔍 發現隱密小徑：空地 ${undiscovered[0]} ↔ 空地 ${undiscovered[1]}！`, 'loot');
        this._checkMonsterBlock();
        return { ok: true, success: true, dice, found: `空地 ${undiscovered[0]}↔${undiscovered[1]}` };
      }
      this.log(`搜尋成功（${dice.join(' ')}），此空地沒有新的隱密小徑。`);
      return { ok: true, success: true, dice, found: null };
    }
  }

  actionLoot() {
    if (!this.canAct()) return { ok: false, msg: '目前無法掠奪' };
    const h = this.state.hero;
    const t = this.getCurrentTile();
    if (!t.site || t.site.clearing !== h.clearing || !t.site.discovered) {
      return { ok: false, msg: '此處沒有已發現的寶藏遺址' };
    }
    if (t.site.pile.length === 0) return { ok: false, msg: '此寶藏遺址已被搜刮一空！' };

    h.actionsLeft -= 1;
    const dice = Dice.loot();
    let idx;
    if (dice[0] === 0 && dice[1] === 0) {
      idx = 0; // Best treasure on top!
    } else {
      let highest = Math.max(dice[0], dice[1]);
      if (h.cls.lootBonus) highest = Math.max(1, highest - h.cls.lootBonus);
      idx = highest - 1;
    }

    if (idx >= t.site.pile.length) {
      this.log(`掠奪擲骰 [${dice.join(', ')}] → 取第 ${idx + 1} 張，但寶堆僅剩 ${t.site.pile.length} 張，空手而歸。`);
      this._checkMonsterBlock();
      return { ok: true, dice, treasure: null };
    }

    const card = t.site.pile.splice(idx, 1)[0];
    this._giveTreasure(card);
    this.log(`💎 掠奪擲骰 [${dice.join(', ')}] → 獲得【${card.name}】！`, 'loot');
    this._checkMonsterBlock();
    return { ok: true, dice, treasure: card };
  }

  _giveTreasure(card) {
    const h = this.state.hero;
    const item = { ...card, uid: `${card.id}_${Math.random().toString(36).slice(2, 6)}`, damaged: false };
    if (item.epic && !h.revealedEpics.includes(item.id)) {
      h.revealedEpics.push(item.id);
      this._awardLPFame(1, 5, `首次揭示史詩寶物【${item.name}】`);
    }
    h.backpack.push(item);
  }

  actionRest(tier) {
    // tier: 1 (Quick: 2 acts -> 1 cube), 2 (Short: 3 acts -> 2 cubes), 3 (Long: 4 acts -> 3 cubes)
    if (!this.canAct()) return { ok: false, msg: '目前無法休息' };
    const cost = tier + 1;
    const h = this.state.hero;
    if (h.actionsLeft < cost) return { ok: false, msg: `需要 ${cost} 點行動` };
    h.actionsLeft -= cost;
    let healCount = tier + (h.cls.restBonus || 0);
    let healed = 0;
    const order = ['heart', 'might', 'speed', 'magic'];
    while (healCount > 0) {
      const k = order.find(x => h.cubes.wounded[x] > 0);
      if (!k) break;
      h.cubes.wounded[k] -= 1;
      h.cubes.healthy[k] += 1;
      healed += 1;
      healCount -= 1;
    }
    this.log(`⛺ 休息（消耗 ${cost} 行動），恢復了 ${healed} 顆方塊。`);
    this._checkMonsterBlock();
    return { ok: true, healed };
  }

  actionAlert() {
    if (!this.canAct()) return { ok: false, msg: '目前無法警戒' };
    const h = this.state.hero;
    h.actionsLeft -= 1;
    h.statuses.alert = true;
    this.log(`⚡ 進入警戒（Alert）狀態：本回合戰鬥可多配置 1 顆速度方塊，並可自由切換裝備。`);
    return { ok: true };
  }

  actionSneak() {
    if (!this.canAct()) return { ok: false, msg: '目前無法潛行' };
    const h = this.state.hero;
    h.actionsLeft -= 1;
    h.statuses.sneak = true;
    this.log(`🥷 進入潛行（Sneak）狀態：本回合躲藏反應可忽略 1 個怪物符號。`);
    return { ok: true };
  }

  actionLearn(scrollUid) {
    if (!this.canAct()) return { ok: false, msg: '目前無法研習' };
    const h = this.state.hero;
    const idx = h.backpack.findIndex(x => x.uid === scrollUid);
    if (idx === -1) return { ok: false, msg: '找不到卷軸' };
    const scroll = h.backpack[idx];
    const totalMagic = h.cubes.healthy.magic + h.cubes.wounded.magic;
    if (totalMagic <= 0) return { ok: false, msg: '需要至少 1 顆魔法方塊才能研習法術' };
    h.actionsLeft -= 1;
    const spell = SPELLS[scroll.spellId];
    if (Math.random() < 0.65) {
      h.backpack.splice(idx, 1);
      if (!h.spells.find(s => s.id === spell.id)) h.spells.push({ ...spell });
      this._awardLPFame(1, 5, `研習學會法術【${spell.name}】`);
      return { ok: true, learned: true, spell };
    } else {
      this.log(`📖 研習【${spell.name}】失敗，需要再試一次。`);
      return { ok: true, learned: false, spell };
    }
  }

  useConsumable(uid) {
    const h = this.state.hero;
    const idx = h.backpack.findIndex(x => x.uid === uid);
    if (idx === -1) return;
    const item = h.backpack.splice(idx, 1)[0];
    if (item.effect === 'heal_all') {
      for (const k of ['heart', 'might', 'speed', 'magic']) {
        h.cubes.healthy[k] += h.cubes.wounded[k];
        h.cubes.wounded[k] = 0;
      }
      this.log(`🧪 使用【${item.name}】，所有受傷方塊完全恢復！`, 'loot');
    } else if (item.effect === 'fame_5') {
      h.fame += 5;
      h.gold += 10;
      this.log(`🧪 使用【${item.name}】，獲得 5 聲望與 10 金幣！`, 'loot');
    }
  }

  equipItem(uid) {
    const h = this.state.hero;
    const idx = h.backpack.findIndex(x => x.uid === uid);
    if (idx === -1) return { ok: false };
    const item = h.backpack[idx];
    if (item.type === 'consumable') {
      this.useConsumable(uid);
      return { ok: true };
    }
    if (item.slot === 'misc') {
      h.backpack.splice(idx, 1);
      h.equipped.misc.push(item);
      this.log(`裝備了【${item.name}】。`);
      return { ok: true };
    }
    // Check weight
    if (item.type === 'armor' && h.cubes.healthy.might < (item.weight || 0)) {
      return { ok: false, msg: `健康力量方塊不足（需要 ${item.weight}）` };
    }
    if (item.type === 'weapon' && h.cubes.healthy.might < (item.minMight || 1)) {
      return { ok: false, msg: `健康力量方塊不足（需要 ${item.minMight}）` };
    }
    h.backpack.splice(idx, 1);
    if (h.equipped[item.slot]) {
      h.backpack.push(h.equipped[item.slot]);
    }
    h.equipped[item.slot] = item;
    this.log(`裝備了【${item.name}】。`);
    return { ok: true };
  }

  unequipItem(slot, uid = null) {
    const h = this.state.hero;
    if (slot === 'misc') {
      const i = h.equipped.misc.findIndex(x => x.uid === uid);
      if (i !== -1) h.backpack.push(h.equipped.misc.splice(i, 1)[0]);
    } else if (h.equipped[slot]) {
      h.backpack.push(h.equipped[slot]);
      h.equipped[slot] = null;
    }
  }

  // --- TRADE AT KEEP ---
  tradeSell(uid) {
    const h = this.state.hero;
    const idx = h.backpack.findIndex(x => x.uid === uid);
    if (idx === -1) return;
    const item = h.backpack.splice(idx, 1)[0];
    h.gold += item.price;
    this.log(`🪙 出售【${item.name}】，獲得 ${item.price} 金幣。`, 'loot');
  }

  tradeHaggle(currentMult) {
    const h = this.state.hero;
    const dice = Dice.haggle();
    if (dice.includes('🚪')) {
      this.state.scholarStock.closedThisTurn = true;
      this.log(`🚪 議價失敗（${dice.join(' ')}）！學者本回合關門謝客。`, 'combat');
      return { ok: false, closed: true, dice };
    }
    const highest = Math.max(dice[0], dice[1]);
    // Scholar respects Wisdom
    if (highest <= h.wisdom) {
      const nextMult = Math.max(1, currentMult - 1);
      this.log(`🤝 議價成功（${dice.join(' ')} ≤ 智慧 ${h.wisdom}）！價格降至 ${nextMult}x！`, 'loot');
      return { ok: true, dice, mult: nextMult };
    }
    this.log(`議價失敗（${dice.join(' ')} > 智慧 ${h.wisdom}）。`);
    return { ok: false, closed: false, dice };
  }

  tradeBuy(poolName, idx, mult) {
    const h = this.state.hero;
    const pool = this.state.scholarStock[poolName];
    const card = pool[idx];
    if (!card) return { ok: false, msg: '商品不存在' };
    const cost = card.price * mult;
    if (h.gold < cost) return { ok: false, msg: `金幣不足（需要 ${cost} 金幣）` };
    h.gold -= cost;
    pool.splice(idx, 1);
    if (poolName === 'treasures') this._giveTreasure(card);
    else h.backpack.push({ ...card, uid: `${card.id}_${Math.random().toString(36).slice(2, 6)}` });
    this.log(`🛍️ 花費 ${cost} 金幣購買了【${card.name}】！`, 'loot');
    return { ok: true };
  }

  tradeAcceptMission(idx) {
    const h = this.state.hero;
    if (h.missions.length >= 2) return { ok: false, msg: '最多同時持有 2 個未完成任務' };
    const m = this.state.scholarStock.missions.splice(idx, 1)[0];
    h.missions.push(m);
    this.log(`📜 承接任務：【${m.name}】。`, 'system');
    return { ok: true };
  }

  tradeCompleteMission(idx) {
    const h = this.state.hero;
    const m = h.missions[idx];
    if (!this.isMissionReady(m)) return { ok: false, msg: '尚未達成任務條件' };
    h.missions.splice(idx, 1);
    h.gold += m.rewardGold;
    this._awardLPFame(m.rewardLP, m.rewardFame, `完成任務【${m.name}】`);
    return { ok: true };
  }

  isMissionReady(m) {
    const h = this.state.hero;
    if (m.reqKills && h.kills < m.reqKills) return false;
    if (m.reqSites && h.sitesFound < m.reqSites) return false;
    if (m.reqDragon && h.dragonKills < 1) return false;
    if (m.reqTreasures && h.backpack.filter(x => x.price >= 7).length < m.reqTreasures) return false;
    return true;
  }

  tradeReturnRelic(uid) {
    const h = this.state.hero;
    const idx = h.backpack.findIndex(x => x.uid === uid && x.relic);
    if (idx === -1) return { ok: false };
    const relic = h.backpack.splice(idx, 1)[0];
    h.relicsReturned.push(relic.id);
    h.lp += 1;
    this.log(`🏆 將聖物【${relic.name}】歸還給要塞騎士團！獲得 +1 傳奇點數！`, 'loot');
    return { ok: true };
  }

  _awardLPFame(lp, fame, reason) {
    const h = this.state.hero;
    h.fame += fame;
    // Scenario 2 & 4 only grant LP via scenario rules
    if (this.state.scenario.id === 'entering_dragons_down') {
      h.lp += lp;
      this.log(`✨ ${reason}：+${lp} LP, +${fame} 聲望！`, 'loot');
    } else {
      this.log(`✨ ${reason}：+${fame} 聲望！`, 'loot');
    }
  }

  _checkMonsterBlock() {
    const h = this.state.hero;
    if (h.statuses.hidden) return;
    const monsters = this.getMonstersAt(h.slotId, h.clearing);
    if (monsters.length === 0) return;

    // Free Hide reaction!
    const dice = Dice.hide();
    let fails = dice.filter(d => d === '👹').length;
    if (h.statuses.sneak) fails = Math.max(0, fails - 1);
    if (h.lineage.hideBonus) fails = Math.max(0, fails - h.lineage.hideBonus);

    if (fails === 0) {
      h.statuses.hidden = true;
      this.log(`🥷 遭遇怪物阻擋，躲藏成功（${dice.join(' ')}）！進入隱藏狀態。`, 'system');
    } else {
      h.statuses.blocked = true;
      h.actionsLeft = 0;
      this.log(`⚠️ 遭遇怪物阻擋，躲藏失敗（${dice.join(' ')}）！你被阻擋並失去剩餘行動。`, 'combat');
    }
  }

  // --- END ACTION PHASE -> BATTLE PHASE ---
  endActionPhase() {
    const h = this.state.hero;
    const t = this.getCurrentTile();
    const s = Dice.summoning();

    if (!t.def.isCiv) {
      this.log(`🎲 怪物啟動骰：漫遊[${s.wanderingSym}×${s.wanderingNum}] / 本地[${s.localSym}×${s.localNum}]`, 'combat');
      // 1. Wandering
      if (s.wanderingSym === 'mountain' && t.def.wandering) {
        this._moveTileMonstersToHero(t);
        this._spawnMonsters(t, h.clearing, t.def.wandering.monster, s.wanderingNum);
      }
      // 2. Local
      if (t.def.local && s.localSym === t.def.local.symbol) {
        this._moveTileMonstersToHero(t);
        this._spawnMonsters(t, h.clearing, t.def.local.monster, s.localNum);
      }
      // 3. Treasure Site Guardian
      if ((s.wanderingSym === 'site' || s.localSym === 'site') && t.site) {
        const gId = t.site.guardian;
        const alreadyThere = (t.monsters[t.site.clearing] || []).some(m => m.id === gId);
        if (!alreadyThere && !(gId === 'great_wyrm' && h.greatWyrmKilled)) {
          this._spawnMonsters(t, t.site.clearing, gId, 1);
          this.log(`🐉 寶藏遺址守護者【${MONSTERS[gId].name}】降臨於空地 ${t.site.clearing}！`, 'combat');
        }
      }
    }

    const monstersHere = this.getMonstersAt(h.slotId, h.clearing);
    if (monstersHere.length > 0) {
      // Unblocked hero gets a free Hide reaction
      if (!h.statuses.blocked && !h.statuses.hidden) {
        const dice = Dice.hide();
        let fails = dice.filter(d => d === '👹').length;
        if (h.statuses.sneak) fails = Math.max(0, fails - 1);
        if (h.lineage.hideBonus) fails = Math.max(0, fails - h.lineage.hideBonus);
        if (fails === 0) {
          h.statuses.hidden = true;
          this.log(`🥷 戰鬥前躲藏成功（${dice.join(' ')}）！怪物無法主動攻擊你。`, 'system');
        }
      }

      if (h.statuses.hidden) {
        this.log(`你處於隱藏狀態，安全避開了空地中的怪物。`);
        this.finishTurn();
        return { combat: false };
      }

      // Enter Combat!
      this.state.phase = 'combat';
      this.state.combat = {
        round: 1,
        targetUid: monstersHere[0].uid,
        alloc: { might: 0, atkSpd: 0, manSpd: 0, spellId: null },
        armorBuff: 0,
        log: [`⚔️ 進入戰鬥！面對 ${monstersHere.map(m => m.name).join('、')}。`],
      };
      return { combat: true };
    }

    this.finishTurn();
    return { combat: false };
  }

  _moveTileMonstersToHero(tile) {
    const hc = this.state.hero.clearing;
    for (const cKey of Object.keys(tile.monsters)) {
      const cNum = Number(cKey);
      if (cNum === hc) continue;
      const list = tile.monsters[cNum] || [];
      if (list.length > 0) {
        tile.monsters[hc] = (tile.monsters[hc] || []).concat(list);
        tile.monsters[cNum] = [];
      }
    }
  }

  _spawnMonsters(tile, clearing, monsterId, count) {
    const def = MONSTERS[monsterId];
    if (!tile.monsters[clearing]) tile.monsters[clearing] = [];
    for (let i = 0; i < count; i++) {
      tile.monsters[clearing].push({
        uid: `${monsterId}_${Math.random().toString(36).slice(2, 6)}`,
        id: monsterId,
        name: def.name,
        def,
        side: 'front',
        wounds: 0,
      });
    }
    this.log(`👹 召喚了 ${count} 隻【${def.name}】至空地 ${clearing}！`, 'combat');
  }

  // --- COMBAT RESOLUTION ---
  combatEvade() {
    const h = this.state.hero;
    const monsters = this.getMonstersAt(h.slotId, h.clearing);
    const maxMan = Math.max(...monsters.map(m => m.def[m.side].manSpd));
    if (h.cubes.healthy.speed <= maxMan) {
      return { ok: false, msg: `需要大於 ${maxMan} 顆健康速度方塊才能脫離（目前 ${h.cubes.healthy.speed}）` };
    }
    this.log(`💨 成功消耗速度優勢脫離戰鬥！`, 'system');
    this.state.combat = null;
    this.finishTurn();
    return { ok: true };
  }

  combatResolveRound(alloc) {
    const h = this.state.hero;
    const t = this.getCurrentTile();
    const monsters = t.monsters[h.clearing] || [];
    const c = this.state.combat;
    const rLog = [];

    // 1. Monster Tactics: roll 1 Monster Die per monster to flip Front/Back
    for (const m of monsters) {
      if (randInt(1, 6) <= 2) {
        m.side = m.side === 'front' ? 'back' : 'front';
        rLog.push(`🔄 ${m.name} 切換戰術（${m.side === 'front' ? '正面' : '背面'}）`);
      }
    }

    // 2. Build Attack Queue
    const attacks = [];
    const weapon = h.equipped.weapon;
    const spell = alloc.spellId ? h.spells.find(s => s.id === alloc.spellId) : null;
    const speedBonus = h.equipped.misc.reduce((a, x) => a + (x.speedBonus || 0), 0);
    const mightBonus = h.equipped.misc.reduce((a, x) => a + (x.mightBonus || 0), 0);

    if (spell) {
      attacks.push({
        who: 'hero', type: 'spell', spell,
        atkSpd: spell.speed + alloc.atkSpd + speedBonus,
        atkLen: spell.length,
        targetUid: c.targetUid,
      });
    } else if (weapon && alloc.might >= weapon.minMight) {
      const baseDmg = alloc.might + weapon.swords + mightBonus + (weapon.ranged ? 0 : (h.cls.meleeBonus || 0));
      attacks.push({
        who: 'hero', type: 'weapon', weapon, baseDmg,
        atkSpd: alloc.atkSpd + speedBonus,
        atkLen: weapon.length,
        targetUid: c.targetUid,
      });
    }

    for (const m of monsters) {
      const st = m.def[m.side];
      attacks.push({
        who: 'monster', monster: m,
        atkSpd: st.atkSpd, atkLen: st.atkLen, dmg: st.dmg,
      });
    }

    // Sort fastest Attack Speed first, tie-break by Attack Length
    attacks.sort((a, b) => b.atkSpd - a.atkSpd || b.atkLen - a.atkLen);

    const heroManSpd = alloc.manSpd + speedBonus;
    let heroDead = false;

    for (const atk of attacks) {
      if (heroDead) break;
      if (atk.who === 'hero') {
        if (atk.type === 'spell' && atk.spell.heal) {
          let toHeal = atk.spell.heal;
          for (const k of ['heart', 'might', 'speed', 'magic']) {
            while (toHeal > 0 && h.cubes.wounded[k] > 0) {
              h.cubes.wounded[k] -= 1; h.cubes.healthy[k] += 1; toHeal -= 1;
            }
          }
          rLog.push(`✨ 施放【${atk.spell.name}】，恢復了受傷方塊！`);
          continue;
        }
        if (atk.type === 'spell' && atk.spell.armorBuff) {
          c.armorBuff = atk.spell.armorBuff;
          rLog.push(`🛡️ 施放【${atk.spell.name}】，本回合獲得 ${c.armorBuff} 護甲！`);
          continue;
        }

        const target = monsters.find(m => m.uid === atk.targetUid);
        if (!target) continue;
        const mSt = target.def[target.side];
        const hitRes = this._checkHit(atk.atkSpd, mSt.manSpd);
        if (!hitRes.hit) {
          rLog.push(`❌ 你的攻擊落空（命中骰：${hitRes.dice.join(' ')}）。`);
          continue;
        }

        let dmg = atk.type === 'spell' ? atk.spell.damage : atk.baseDmg;
        if (target.def.dragon && h.equipped.misc.some(x => x.dragonSlayer)) dmg += 1;
        if (atk.type === 'weapon' && target.def.armored && atk.weapon.swords > 0) dmg -= 1;
        if (atk.type === 'weapon' && atk.weapon.ranged) {
          const rm = Dice.rangedMod();
          dmg += rm.worst;
        }
        dmg = Math.max(0, dmg);

        const effHp = mSt.hp - target.wounds;
        if (dmg >= effHp && dmg > 0) {
          // Kill!
          const idx = monsters.findIndex(m => m.uid === target.uid);
          monsters.splice(idx, 1);
          h.fame += target.def.fame;
          h.kills += 1;
          if (target.def.dragon) h.dragonKills += 1;
          if (target.def.boss) {
            h.greatWyrmKilled = true;
            if (this.state.scenario.id === 'trove_of_great_wyrm') {
              h.lp += 2;
              rLog.push(`🏆 斬殺【${target.name}】！獲得 +2 LP 與 +${target.def.fame} 聲望！`);
            } else {
              rLog.push(`💀 斬殺【${target.name}】！獲得 +${target.def.fame} 聲望！`);
            }
          } else {
            rLog.push(`💀 斬殺【${target.name}】！獲得 +${target.def.fame} 聲望！`);
          }
        } else if (dmg > 0) {
          target.wounds += 1;
          rLog.push(`⚔️ 命中【${target.name}】（傷害 ${dmg}），造成 1 點創傷！`);
        } else {
          rLog.push(`🛡️ 攻擊被【${target.name}】的護甲完全擋下。`);
        }

        if (atk.type === 'spell' && atk.spell.woundCost > 0 && h.cubes.healthy.magic > 0) {
          h.cubes.healthy.magic -= 1;
          h.cubes.wounded.magic += 1;
        }
      } else {
        // Monster attacks Hero (skip if already dead)
        if (!monsters.includes(atk.monster)) continue;
        const hitRes = this._checkHit(atk.atkSpd, heroManSpd);
        if (!hitRes.hit) {
          rLog.push(`💨 閃避了【${atk.monster.name}】的攻擊！`);
          continue;
        }
        // Check hero armor (best equipped armor or arcane shield)
        const armors = [h.equipped.chest, h.equipped.head, h.equipped.shield].filter(Boolean);
        let bestArmor = armors.sort((a, b) => b.armor - a.armor)[0] || null;
        const effectiveArmorVal = Math.max(bestArmor ? bestArmor.armor : 0, c.armorBuff || 0);

        if (effectiveArmorVal > 0) {
          // Hero using armor takes 1 wound; armor damaged/destroyed if dmg >= armor
          this._woundHeroCube();
          if (bestArmor && atk.dmg > bestArmor.armor) {
            h.equipped[bestArmor.slot] = null;
            rLog.push(`💥 【${atk.monster.name}】重擊（傷害 ${atk.dmg}）摧毀了你的【${bestArmor.name}】，你受到 1 點創傷！`);
          } else if (bestArmor && atk.dmg === bestArmor.armor) {
            if (bestArmor.damaged) {
              h.equipped[bestArmor.slot] = null;
              rLog.push(`💥 【${bestArmor.name}】徹底損毀，你受到 1 點創傷！`);
            } else {
              bestArmor.damaged = true;
              rLog.push(`🛡️ 【${bestArmor.name}】擋下致命傷但受損，你受到 1 點創傷。`);
            }
          } else {
            rLog.push(`🛡️ 護甲擋下【${atk.monster.name}】攻擊（傷害 ${atk.dmg}），你受到 1 點創傷。`);
          }
        } else {
          // Unarmored!
          if (atk.dmg >= h.cubes.healthy.heart) {
            h.cubes.wounded.heart += h.cubes.healthy.heart;
            h.cubes.healthy.heart = 0;
            heroDead = true;
            rLog.push(`☠️ 【${atk.monster.name}】造成 ${atk.dmg} 點致命傷害，英雄陣亡！`);
          } else {
            this._woundHeroCube();
            rLog.push(`🩸 【${atk.monster.name}】命中（傷害 ${atk.dmg}），你受到 1 點創傷！`);
          }
        }
        if (h.cubes.healthy.heart <= 0) heroDead = true;
      }
    }

    c.log = rLog;
    c.armorBuff = 0;
    rLog.forEach(line => this.log(line, 'combat'));

    if (heroDead) {
      this._endGame(false, '英雄於戰鬥中陣亡');
      return { ended: true, dead: true };
    }

    if (monsters.length === 0) {
      this.log(`🎉 空地中的怪物已全數清除！`, 'loot');
      this.state.combat = null;
      this.finishTurn();
      return { ended: true, victory: true };
    }

    c.round += 1;
    c.targetUid = monsters[0].uid;
    return { ended: false };
  }

  _checkHit(atkSpd, manSpd) {
    if (atkSpd > manSpd) return { hit: true, dice: ['自動命中'] };
    const dice = Dice.hit();
    if (dice.includes('⬜')) return { hit: false, dice };
    if (dice[0] === '💥' && dice[1] === '💥') return { hit: true, dice };
    return { hit: atkSpd === manSpd, dice };
  }

  _woundHeroCube() {
    const h = this.state.hero;
    // Prefer wounding non-heart cubes first to stay alive, then heart
    const order = ['magic', 'speed', 'might', 'heart'];
    for (const k of order) {
      if (h.cubes.healthy[k] > 0) {
        h.cubes.healthy[k] -= 1;
        h.cubes.wounded[k] += 1;
        return k;
      }
    }
    return null;
  }

  finishTurn() {
    const h = this.state.hero;
    if (this.state.turn >= this.state.scenario.maxTurns) {
      this.retireHero(true);
      return;
    }
    this.state.turn += 1;
    this.state.phase = 'action';
    h.statuses = { hidden: false, alert: false, sneak: false, makeNoise: false, blocked: false };
    this.state.scholarStock.closedThisTurn = false;
    h.consecutiveSearch = { target: null, keptSuccess: false };

    const curC = this.getCurrentClearingDef();
    if (curC.terrain === 'cave' && !h.lineage.caveImmune) {
      h.actionsLeft = 3;
      h.maxActions = 3;
      h.enteredCaveThisTurn = true;
    } else {
      h.actionsLeft = 4;
      h.maxActions = 4;
      h.enteredCaveThisTurn = false;
    }
  }

  retireHero(isLastTurnAuto = false) {
    const h = this.state.hero;
    const sc = this.state.scenario;
    const atKeep = h.slotId === 'center' && h.clearing === 3;
    let finalLP = h.lp;
    let fameForLP = atKeep ? h.fame : Math.floor(h.fame / 2);

    if (sc.id === 'wanderers_of_fate') {
      const d = this.state.destiny;
      const epics = h.revealedEpics.length;
      const learnedSpells = Math.max(0, h.spells.length - h.cls.startSpells.length);
      const netGold = Math.max(0, h.gold - h.startGold);
      finalLP = epics * d.epic + learnedSpells * d.spells + Math.floor(netGold / 20) * d.gold + Math.floor(h.fame / 10) * d.fame;
      if (!atKeep) finalLP -= 2;
      const won = finalLP >= 30;
      this._endGame(won, won ? `以 ${finalLP} 點傳奇點數達成命運浪人勝利！` : `最終 ${finalLP} 點（需 30 點），挑戰失敗。`, finalLP);
      return;
    }

    finalLP += Math.floor(fameForLP / 10);
    if (isLastTurnAuto && atKeep && sc.id === 'entering_dragons_down') finalLP += 1;

    if (sc.id === 'trove_of_great_wyrm') {
      if (!atKeep) {
        this._endGame(false, '未能在第 30 回合前返回要塞退休！', finalLP);
        return;
      }
      let rank = '未達標（需至少 10 LP）';
      if (finalLP >= 16) rank = '🏆 傳奇英雄（Legendary Hero）';
      else if (finalLP >= 14) rank = '👑 王國英雄（National Hero）';
      else if (finalLP >= 12) rank = '⚔️ 一方名俠（Regional Hero）';
      else if (finalLP >= 10) rank = '🍺 地方英雄（Local Hero）';
      this._endGame(finalLP >= 10, `${rank} — 總計 ${finalLP} 傳奇點數`, finalLP);
    } else {
      const won = atKeep && finalLP >= 12;
      const rank = finalLP >= 16 ? '🏆 傳奇英雄！' : won ? '⚔️ 冒險成功！' : '未達 12 LP 門檻';
      this._endGame(won, `${rank} — 總計 ${finalLP} 傳奇點數`, finalLP);
    }
  }

  _endGame(won, summary, finalLP = null) {
    this.state.phase = 'ended';
    this.state.gameOver = {
      won,
      summary,
      finalLP: finalLP !== null ? finalLP : this.state.hero.lp,
    };
  }
}
