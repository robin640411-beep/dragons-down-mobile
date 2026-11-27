// Dragons Down — Mobile Web UI Controller
import { SCENARIOS, LINEAGES, CLASSES, TILE_SLOTS } from './data.js';
import { GameEngine } from './engine.js';

const engine = new GameEngine();
let selectedScenarioId = SCENARIOS[0].id;
let selectedLineageId = LINEAGES[0].id;
let selectedClassId = CLASSES[0].id;
let destiny = { epic: 1, spells: 1, gold: 1, fame: 1 };
let haggleMult = 3;

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function showToast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 2400);
}

function switchScreen(id) {
  $$('.screen').forEach(s => s.classList.remove('active'));
  $(`#screen-${id}`).classList.add('active');
  $('#hud').classList.toggle('hidden', id !== 'game');
}

function openModal(html) {
  $('#modal-sheet').innerHTML = html;
  $('#modal-overlay').classList.remove('hidden');
}

function closeModal() {
  $('#modal-overlay').classList.add('hidden');
}

// --- 1. TITLE SCREEN ---
function renderTitle() {
  const list = $('#scenario-list');
  list.innerHTML = SCENARIOS.map(sc => `
    <div class="scenario-card" data-sc="${sc.id}">
      <div class="scenario-top">
        <span class="scenario-title">${sc.number} · ${sc.name}</span>
        <span class="scenario-tag">${sc.tag}</span>
      </div>
      <p class="scenario-desc">${sc.lore}</p>
      <div class="scenario-meta">
        <span>🗺️ ${sc.mode === 'explore' ? '探索世界' : '開放世界'}</span>
        <span>⏳ 最多 ${sc.maxTurns} 回合</span>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('.scenario-card').forEach(card => {
    card.onclick = () => {
      selectedScenarioId = card.dataset.sc;
      renderHeroSetup();
      switchScreen('hero');
    };
  });
}

// --- 2. HERO CREATION ---
function renderHeroSetup() {
  const sc = SCENARIOS.find(s => s.id === selectedScenarioId);
  $('#hero-scenario-title').textContent = `${sc.number}：${sc.name}`;

  $('#lineage-picker').innerHTML = LINEAGES.map(l => `
    <div class="pick-card ${l.id === selectedLineageId ? 'selected' : ''}" data-id="${l.id}">
      <img src="${l.img}" alt="${l.name}" loading="lazy" />
      <div class="pick-name">${l.name}</div>
      <div class="pick-sub">❤️${l.hearts} 💪${l.might} ⚡${l.speed} ✨${l.magic}</div>
    </div>
  `).join('');
  $('#lineage-picker').querySelectorAll('.pick-card').forEach(el => {
    el.onclick = () => { selectedLineageId = el.dataset.id; renderHeroSetup(); };
  });

  $('#class-picker').innerHTML = CLASSES.map(c => `
    <div class="pick-card ${c.id === selectedClassId ? 'selected' : ''}" data-id="${c.id}">
      <img src="${c.img}" alt="${c.name}" loading="lazy" />
      <div class="pick-name">${c.name}</div>
      <div class="pick-sub">❤️${c.hearts} 💪${c.might} ⚡${c.speed} ✨${c.magic}</div>
    </div>
  `).join('');
  $('#class-picker').querySelectorAll('.pick-card').forEach(el => {
    el.onclick = () => { selectedClassId = el.dataset.id; renderHeroSetup(); };
  });

  // Scenario 4 Destiny
  const destEl = $('#destiny-picker');
  if (sc.id === 'wanderers_of_fate') {
    destEl.classList.remove('hidden');
    const used = destiny.epic + destiny.spells + destiny.gold + destiny.fame;
    $('#destiny-remaining').textContent = 4 - used;
    const labels = { epic: '💎 史詩寶物', spells: '✨ 法術', gold: '🪙 金幣', fame: '⭐ 聲望' };
    $('#destiny-grid').innerHTML = Object.entries(labels).map(([k, lbl]) => `
      <div class="destiny-item">
        <span>${lbl}</span>
        <div class="destiny-ctrl">
          <button data-k="${k}" data-d="-1">-</button>
          <b>${destiny[k]}</b>
          <button data-k="${k}" data-d="1">+</button>
        </div>
      </div>
    `).join('');
    $('#destiny-grid').querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        const k = b.dataset.k, d = Number(b.dataset.d);
        const curUsed = destiny.epic + destiny.spells + destiny.gold + destiny.fame;
        if (d > 0 && curUsed >= 4) return;
        if (d < 0 && destiny[k] <= 0) return;
        destiny[k] += d;
        renderHeroSetup();
      };
    });
  } else {
    destEl.classList.add('hidden');
  }

  const l = LINEAGES.find(x => x.id === selectedLineageId);
  const c = CLASSES.find(x => x.id === selectedClassId);
  $('#hero-summary').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
      <b style="color:var(--gold);font-size:15px">${l.name} ${c.name}</b>
      <span>🪙 ${c.gold + (l.bonusGold || 0)} 金幣</span>
    </div>
    <div style="font-size:12px;color:var(--text-muted)">
      狡詐 ${l.cunning + c.cunning} · 智慧 ${l.wisdom + c.wisdom} · 魅力 ${l.charisma + c.charisma}
    </div>
    <div class="cube-row">
      ${'<span class="cube cube-heart">♥</span>'.repeat(l.hearts + c.hearts)}
      ${'<span class="cube cube-might">力</span>'.repeat(l.might + c.might)}
      ${'<span class="cube cube-speed">速</span>'.repeat(l.speed + c.speed)}
      ${'<span class="cube cube-magic">魔</span>'.repeat(l.magic + c.magic)}
    </div>
    <div style="margin-top:8px;font-size:12px;color:#d6c7b0">
      <div>• <b>血統</b>：${l.advantage}</div>
      <div>• <b>職業</b>：${c.advantage}</div>
    </div>
  `;
}

// --- 3. GAMEPLAY RENDERING ---
function renderGame() {
  const st = engine.state;
  const h = st.hero;

  // HUD
  $('#hud-turn').textContent = `第 ${st.turn} / ${st.scenario.maxTurns} 回合`;
  $('#hud-phase').textContent = st.phase === 'combat' ? '⚔️ 戰鬥階段' : '行動階段';
  $('#hud-lp').textContent = h.lp;
  $('#hud-fame').textContent = h.fame;
  $('#hud-gold').textContent = h.gold;
  $('#hud-hp').textContent = h.cubes.healthy.heart;

  // Map Toolbar
  const curTile = engine.getCurrentTile();
  const curClr = engine.getCurrentClearingDef();
  const terrainMap = { plain: '平原', mountain: '山脈', cave: '洞穴', woods: '森林' };
  $('#location-info').textContent = `${curTile.def.name} · 空地 ${h.clearing} (${terrainMap[curClr.terrain]})`;

  let pipsHtml = '';
  for (let i = 0; i < 4; i++) {
    if (i >= h.maxActions) pipsHtml += '<span class="pip cave-lost" title="洞穴失去行動"></span>';
    else if (i < h.actionsLeft) pipsHtml += '<span class="pip"></span>';
    else pipsHtml += '<span class="pip used"></span>';
  }
  $('#action-pips').innerHTML = pipsHtml;

  renderMap();
  renderClearingStrip();
  renderActionDock();
  renderHeroBoard();
  renderLog();

  if (st.phase === 'combat' && st.combat) {
    renderCombatModal();
  } else if (st.phase === 'ended' && st.gameOver) {
    renderGameOverModal();
  }
}

function renderMap() {
  const st = engine.state;
  const h = st.hero;
  const canvas = $('#map-canvas');
  const reachable = engine.canAct() ? engine.getReachableClearings() : [];
  const explorable = engine.canAct() ? engine.getExplorableSlots() : [];

  let svgLines = '';
  let html = '';

  for (const slot of TILE_SLOTS) {
    const tile = st.placedTiles[slot.slotId];
    if (!tile) {
      if (explorable.includes(slot.slotId)) {
        html += `<button class="explore-slot" data-explore="${slot.slotId}" style="left:${slot.x + 120}px;top:${slot.y + 120}px">＋ 探索新板塊</button>`;
      }
      continue;
    }

    // Draw internal paths on SVG
    const getPos = (num) => {
      const c = tile.def.clearings.find(x => x.num === num);
      return { x: slot.x + c.rx * 240, y: slot.y + c.ry * 240 };
    };
    for (const [a, b] of tile.def.paths) {
      const p1 = getPos(a), p2 = getPos(b);
      svgLines += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="rgba(226,177,91,0.45)" stroke-width="2.5" />`;
    }
    for (const key of tile.discoveredHidden) {
      const [a, b] = key.split('-').map(Number);
      const p1 = getPos(a), p2 = getPos(b);
      svgLines += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="#58d68d" stroke-width="2.5" stroke-dasharray="5,4" />`;
    }

    // Tile visual
    html += `
      <div class="hex-tile" style="left:${slot.x}px;top:${slot.y}px">
        <img class="tile-bg" src="${tile.def.img}" alt="${tile.def.name}" />
        <div class="hex-tile-label">${tile.def.name}</div>
      </div>
    `;

    // Clearings
    for (const c of tile.def.clearings) {
      const cx = slot.x + c.rx * 240;
      const cy = slot.y + c.ry * 240;
      const isCur = h.slotId === slot.slotId && h.clearing === c.num;
      const isReach = reachable.some(r => r.slotId === slot.slotId && r.clearing === c.num);
      const mons = tile.monsters[c.num] || [];
      const hasSite = tile.site && tile.site.clearing === c.num;

      html += `
        <div class="clearing-node terrain-${c.terrain} ${isCur ? 'current' : ''} ${isReach ? 'reachable' : ''}"
             data-slot="${slot.slotId}" data-clr="${c.num}"
             style="left:${cx}px;top:${cy}px">
          ${isCur ? `<img class="clearing-hero-chip" src="${h.cls.token}" alt="Hero" />` : c.num}
          ${mons.length > 0 ? `<span class="clearing-badge badge-monster">👹${mons.length}</span>` : ''}
          ${hasSite ? `<span class="clearing-badge badge-site">${tile.site.discovered ? '💎' : '❓'}</span>` : ''}
          ${c.isKeep ? `<span class="clearing-badge badge-keep">🏰</span>` : ''}
        </div>
      `;
    }
  }

  canvas.innerHTML = `<svg class="map-svg" viewBox="0 0 920 760">${svgLines}</svg>${html}`;

  canvas.querySelectorAll('.clearing-node.reachable').forEach(node => {
    node.onclick = () => {
      const res = engine.actionMove(node.dataset.slot, Number(node.dataset.clr));
      if (!res.ok) showToast(res.msg);
      renderGame();
    };
  });

  canvas.querySelectorAll('.explore-slot').forEach(btn => {
    btn.onclick = () => {
      const res = engine.actionExplore(btn.dataset.explore);
      if (!res.ok) showToast(res.msg);
      else showToast(`探索了【${res.tile.def.name}】！`);
      renderGame();
    };
  });
}

function renderClearingStrip() {
  const h = engine.state.hero;
  const t = engine.getCurrentTile();
  const mons = engine.getMonstersAt(h.slotId, h.clearing);
  const chips = [];

  if (h.statuses.hidden) chips.push('<span class="strip-chip gold">🥷 已隱藏</span>');
  if (h.statuses.sneak) chips.push('<span class="strip-chip">👣 潛行中</span>');
  if (h.statuses.alert) chips.push('<span class="strip-chip gold">⚡ 警戒 (+1速)</span>');
  if (h.statuses.blocked) chips.push('<span class="strip-chip danger">⛔ 已被阻擋</span>');
  if (t.def.isCiv && h.clearing === 3) chips.push('<span class="strip-chip gold">🏰 要塞 / 學者商人</span>');
  if (t.site && t.site.clearing === h.clearing) {
    chips.push(`<span class="strip-chip gold">${t.site.discovered ? `💎 ${t.site.name}（剩 ${t.site.pile.length} 寶）` : '❓ 疑似有寶藏遺址（請搜尋）'}</span>`);
  }
  mons.forEach(m => chips.push(`<span class="strip-chip danger">👹 ${m.name} (HP ${m.def[m.side].hp - m.wounds})</span>`));

  if (chips.length === 0) chips.push('<span class="strip-chip">點擊發光的空地即可移動</span>');
  $('#clearing-strip').innerHTML = chips.join('');
}

function renderActionDock() {
  const h = engine.state.hero;
  const t = engine.getCurrentTile();
  const can = engine.canAct();
  const atKeep = t.def.isCiv && h.clearing === 3;
  const canLoot = can && t.site && t.site.clearing === h.clearing && t.site.discovered && t.site.pile.length > 0;

  $('#action-dock').innerHTML = `
    <button class="act-btn" id="act-search" ${!can ? 'disabled' : ''}><span class="act-icon">🔍</span>搜尋</button>
    <button class="act-btn ${canLoot ? 'highlight' : ''}" id="act-loot" ${!canLoot ? 'disabled' : ''}><span class="act-icon">💎</span>掠奪</button>
    <button class="act-btn" id="act-rest" ${!can || h.actionsLeft < 2 ? 'disabled' : ''}><span class="act-icon">⛺</span>休息</button>
    <button class="act-btn ${atKeep ? 'highlight' : ''}" id="act-trade" ${!can || !atKeep ? 'disabled' : ''}><span class="act-icon">⚖️</span>交易</button>
    <button class="act-btn" id="act-sneak" ${!can || h.statuses.sneak ? 'disabled' : ''}><span class="act-icon">🥷</span>潛行</button>
    <button class="act-btn" id="act-alert" ${!can || h.statuses.alert ? 'disabled' : ''}><span class="act-icon">⚡</span>警戒</button>
    <button class="act-btn" id="act-retire" ${!atKeep ? 'disabled' : ''}><span class="act-icon">🏆</span>退休</button>
    <button class="act-btn end-turn" id="act-end"><span class="act-icon">⚔️</span>結束行動</button>
  `;

  $('#act-search').onclick = () => openSearchModal();
  $('#act-loot').onclick = () => {
    const res = engine.actionLoot();
    if (!res.ok) showToast(res.msg);
    else if (res.treasure) showToast(`獲得【${res.treasure.name}】！`);
    else showToast(`掠奪擲骰 [${res.dice.join(', ')}] 空手而歸`);
    renderGame();
  };
  $('#act-rest').onclick = () => openRestModal();
  $('#act-trade').onclick = () => { haggleMult = 3; openTradeModal(); };
  $('#act-sneak').onclick = () => { engine.actionSneak(); renderGame(); };
  $('#act-alert').onclick = () => { engine.actionAlert(); renderGame(); };
  $('#act-retire').onclick = () => {
    openModal(`
      <h3 class="modal-title">🏆 確定在要塞退休？<button class="modal-close" id="m-close">✕</button></h3>
      <p style="font-size:13px;color:var(--text-muted)">退休後將立即結算傳奇點數（每 10 聲望換算 1 LP）並結束本局冒險。</p>
      <button class="btn btn-primary btn-block" id="btn-confirm-retire">確認退休並結算</button>
    `);
    $('#m-close').onclick = closeModal;
    $('#btn-confirm-retire').onclick = () => { closeModal(); engine.retireHero(false); renderGame(); };
  };
  $('#act-end').onclick = () => {
    engine.endActionPhase();
    renderGame();
  };
}

function openSearchModal() {
  openModal(`
    <h3 class="modal-title">🔍 選擇搜尋目標<button class="modal-close" id="m-close">✕</button></h3>
    <p style="font-size:12px;color:var(--text-muted)">擲 2 顆搜尋骰，需出現兩個放大鏡（🔍🔍）才成功。連續搜尋同一目標可保留已擲出的放大鏡！</p>
    <div style="display:grid;gap:8px">
      <button class="btn btn-primary" id="s-site">💎 搜尋寶藏遺址</button>
      <button class="btn btn-secondary" id="s-path">🛤️ 搜尋隱密小徑</button>
    </div>
  `);
  $('#m-close').onclick = closeModal;
  $('#s-site').onclick = () => {
    const res = engine.actionSearch('site');
    closeModal();
    showToast(res.success ? (res.found ? `發現【${res.found}】！` : '搜尋成功，此處無遺址') : `搜尋失敗 (${res.dice.join(' ')})`);
    renderGame();
  };
  $('#s-path').onclick = () => {
    const res = engine.actionSearch('path');
    closeModal();
    showToast(res.success ? (res.found ? `發現隱密小徑 ${res.found}！` : '搜尋成功，此處無隱密小徑') : `搜尋失敗 (${res.dice.join(' ')})`);
    renderGame();
  };
}

function openRestModal() {
  const left = engine.state.hero.actionsLeft;
  openModal(`
    <h3 class="modal-title">⛺ 選擇休息方式<button class="modal-close" id="m-close">✕</button></h3>
    <div style="display:grid;gap:8px">
      <button class="btn btn-secondary" id="r-1" ${left < 2 ? 'disabled' : ''}>快速休息（消耗 2 行動 → 恢復 1 方塊）</button>
      <button class="btn btn-secondary" id="r-2" ${left < 3 ? 'disabled' : ''}>短暫休息（消耗 3 行動 → 恢復 2 方塊）</button>
      <button class="btn btn-primary" id="r-3" ${left < 4 ? 'disabled' : ''}>長休息（消耗 4 行動 → 恢復 3 方塊）</button>
    </div>
  `);
  $('#m-close').onclick = closeModal;
  [1, 2, 3].forEach(t => {
    const b = $(`#r-${t}`);
    if (b) b.onclick = () => { engine.actionRest(t); closeModal(); renderGame(); };
  });
}

function openTradeModal() {
  const st = engine.state;
  const h = st.hero;
  const shop = st.scholarStock;
  const relicsInBag = h.backpack.filter(x => x.relic);

  openModal(`
    <h3 class="modal-title">⚖️ 要塞交易與學者商店<button class="modal-close" id="m-close">✕</button></h3>
    <div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:13px">
      <span>持有金幣：<b>🪙 ${h.gold}</b></span>
      <span>目前售價倍率：<b>${haggleMult}x</b></span>
    </div>

    ${relicsInBag.length > 0 && st.scenario.id === 'trove_of_great_wyrm' ? `
      <div class="panel" style="margin-bottom:10px;border-color:var(--gold)">
        <h3>🏆 歸還騎士團聖物（+1 LP / 件）</h3>
        ${relicsInBag.map(r => `
          <button class="btn btn-primary btn-block btn-sm" style="margin-bottom:6px" data-relic="${r.uid}">歸還【${r.name}】</button>
        `).join('')}
      </div>
    ` : ''}

    <div class="panel" style="margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <h3 style="margin:0">🛍️ 學者待售品</h3>
        <button class="btn btn-ghost btn-sm" id="btn-haggle" ${shop.closedThisTurn || haggleMult <= 1 ? 'disabled' : ''}>🤝 議價（智慧 ${h.wisdom}）</button>
      </div>
      ${shop.closedThisTurn ? '<p style="font-size:12px;color:var(--red)">學者本回合已關門謝客。</p>' : `
        <div class="equip-grid">
          ${shop.treasures.map((c, i) => `
            <div class="item-mini" data-buy="treasures" data-idx="${i}">
              <img src="${c.img}" />
              <div class="item-mini-info">
                <div class="item-mini-name">${c.name}</div>
                <div class="item-mini-meta">🪙 ${c.price * haggleMult}</div>
              </div>
            </div>
          `).join('')}
          ${shop.items.map((c, i) => `
            <div class="item-mini" data-buy="items" data-idx="${i}">
              <img src="${c.img}" />
              <div class="item-mini-info">
                <div class="item-mini-name">${c.name}</div>
                <div class="item-mini-meta">🪙 ${c.price * haggleMult}</div>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    </div>

    <div class="panel" style="margin-bottom:10px">
      <h3>📜 任務（已接 ${h.missions.length}/2）</h3>
      ${h.missions.map((m, i) => `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:12px">
          <span><b>${m.name}</b>：${m.desc}</span>
          <button class="btn btn-primary btn-sm" data-complete-m="${i}" ${engine.isMissionReady(m) ? '' : 'disabled'}>領獎</button>
        </div>
      `).join('')}
      ${shop.missions.map((m, i) => `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:12px;color:var(--text-muted)">
          <span>${m.name}（🪙${m.rewardGold}/⭐${m.rewardFame}）</span>
          <button class="btn btn-secondary btn-sm" data-accept-m="${i}">承接</button>
        </div>
      `).join('')}
    </div>

    <div class="panel">
      <h3>🪙 出售背包物品（原價 1x）</h3>
      ${h.backpack.length === 0 ? '<p style="font-size:12px;color:var(--text-muted)">背包空空如也。</p>' : `
        <div class="equip-grid">
          ${h.backpack.map(c => `
            <div class="item-mini" data-sell="${c.uid}">
              <img src="${c.img}" />
              <div class="item-mini-info">
                <div class="item-mini-name">${c.name}</div>
                <div class="item-mini-meta">賣 🪙 ${c.price}</div>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `);

  $('#m-close').onclick = () => { closeModal(); renderGame(); };
  $('#btn-haggle')?.addEventListener('click', () => {
    const res = engine.tradeHaggle(haggleMult);
    if (res.ok) haggleMult = res.mult;
    openTradeModal();
  });
  $$('[data-relic]').forEach(b => b.onclick = () => { engine.tradeReturnRelic(b.dataset.relic); openTradeModal(); });
  $$('[data-buy]').forEach(el => el.onclick = () => {
    const res = engine.tradeBuy(el.dataset.buy, Number(el.dataset.idx), haggleMult);
    if (!res.ok) showToast(res.msg);
    openTradeModal();
  });
  $$('[data-sell]').forEach(el => el.onclick = () => { engine.tradeSell(el.dataset.sell); openTradeModal(); });
  $$('[data-accept-m]').forEach(b => b.onclick = () => {
    const res = engine.tradeAcceptMission(Number(b.dataset.acceptM));
    if (!res.ok) showToast(res.msg);
    openTradeModal();
  });
  $$('[data-complete-m]').forEach(b => b.onclick = () => { engine.tradeCompleteMission(Number(b.dataset.completeM)); openTradeModal(); });
}

// --- COMBAT MODAL ---
function renderCombatModal() {
  const st = engine.state;
  const h = st.hero;
  const c = st.combat;
  const monsters = engine.getMonstersAt(h.slotId, h.clearing);
  const maxCubes = 5 + (h.cls.extraCombatCube || 0) + (h.statuses.alert ? 1 : 0);
  const weapon = h.equipped.weapon;

  const usedCubes = c.alloc.might + c.alloc.atkSpd + c.alloc.manSpd + (c.alloc.spellId ? (h.spells.find(s => s.id === c.alloc.spellId)?.cost || 0) : 0);

  openModal(`
    <h3 class="modal-title">⚔️ 戰鬥第 ${c.round} 輪</h3>
    <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px">
      點擊怪物選擇目標，再分配最多 <b>${maxCubes}</b> 顆方塊（已用 ${usedCubes}）。
    </div>

    ${monsters.map(m => {
      const mSt = m.def[m.side];
      return `
        <div class="monster-card ${c.targetUid === m.uid ? 'targeted' : ''}" data-m="${m.uid}">
          <img src="${m.side === 'front' ? m.def.frontImg : m.def.backImg}" />
          <div style="flex:1">
            <div style="font-weight:700;color:${c.targetUid === m.uid ? '#ff9e9e' : 'var(--text)'}">
              ${m.name} ${m.def.armored ? '🛡️' : ''} ${c.targetUid === m.uid ? '🎯' : ''}
            </div>
            <div style="font-size:12px;color:var(--text-muted)">
              ❤️ HP ${mSt.hp - m.wounds}/${mSt.hp} · ⚔️ 傷 ${mSt.dmg} · 攻速 ${mSt.atkSpd} · 閃速 ${mSt.manSpd}
            </div>
          </div>
        </div>
      `;
    }).join('')}

    <div style="margin:10px 0">
      <div class="alloc-row">
        <div>
          <b>💪 武器力量</b>
          <div style="font-size:11px;color:var(--text-muted)">${weapon ? `${weapon.name} (需 ${weapon.minMight}~${weapon.maxMight})` : '未裝備武器'}</div>
        </div>
        <div class="alloc-btns">
          <button id="m-dec">-</button><b>${c.alloc.might}</b><button id="m-inc">+</button>
        </div>
      </div>

      <div class="alloc-row">
        <div><b>⚡ 攻擊速度</b><div style="font-size:11px;color:var(--text-muted)">高於敵方閃速即自動命中</div></div>
        <div class="alloc-btns">
          <button id="as-dec">-</button><b>${c.alloc.atkSpd}</b><button id="as-inc">+</button>
        </div>
      </div>

      <div class="alloc-row">
        <div><b>💨 閃避速度</b><div style="font-size:11px;color:var(--text-muted)">抵禦敵方命中</div></div>
        <div class="alloc-btns">
          <button id="ms-dec">-</button><b>${c.alloc.manSpd}</b><button id="ms-inc">+</button>
        </div>
      </div>

      ${h.spells.length > 0 ? `
        <div class="alloc-row">
          <div><b>✨ 施放法術</b><div style="font-size:11px;color:var(--text-muted)">健康魔法方塊：${h.cubes.healthy.magic}</div></div>
          <select id="spell-sel" style="background:#14100d;color:var(--text);border:1px solid var(--border);border-radius:8px;padding:6px">
            <option value="">不施法</option>
            ${h.spells.map(sp => `<option value="${sp.id}" ${c.alloc.spellId === sp.id ? 'selected' : ''} ${h.cubes.healthy.magic < sp.cost ? 'disabled' : ''}>${sp.name} (${sp.cost}魔)</option>`).join('')}
          </select>
        </div>
      ` : ''}
    </div>

    <div style="background:#14100d;border-radius:10px;padding:8px 10px;margin-bottom:10px;font-size:12px;max-height:95px;overflow-y:auto">
      ${c.log.map(l => `<div>${l}</div>`).join('')}
    </div>

    <div style="display:grid;grid-template-columns:1fr 2fr;gap:8px">
      <button class="btn btn-secondary" id="btn-evade">💨 脫離</button>
      <button class="btn btn-danger" id="btn-fight">⚔️ 結算本輪</button>
    </div>
  `);

  $$('.monster-card').forEach(el => el.onclick = () => { c.targetUid = el.dataset.m; renderCombatModal(); });
  $('#m-dec').onclick = () => { if (c.alloc.might > 0) { c.alloc.might--; renderCombatModal(); } };
  $('#m-inc').onclick = () => {
    if (!weapon) return;
    if (c.alloc.might < Math.min(weapon.maxMight, h.cubes.healthy.might) && usedCubes < maxCubes) {
      c.alloc.might++; c.alloc.spellId = null; renderCombatModal();
    }
  };
  $('#as-dec').onclick = () => { if (c.alloc.atkSpd > 0) { c.alloc.atkSpd--; renderCombatModal(); } };
  $('#as-inc').onclick = () => {
    if (c.alloc.atkSpd + c.alloc.manSpd < h.cubes.healthy.speed && usedCubes < maxCubes) {
      c.alloc.atkSpd++; renderCombatModal();
    }
  };
  $('#ms-dec').onclick = () => { if (c.alloc.manSpd > 0) { c.alloc.manSpd--; renderCombatModal(); } };
  $('#ms-inc').onclick = () => {
    if (c.alloc.atkSpd + c.alloc.manSpd < h.cubes.healthy.speed && usedCubes < maxCubes) {
      c.alloc.manSpd++; renderCombatModal();
    }
  };
  $('#spell-sel')?.addEventListener('change', (e) => {
    c.alloc.spellId = e.target.value || null;
    if (c.alloc.spellId) c.alloc.might = 0;
    renderCombatModal();
  });
  $('#btn-evade').onclick = () => {
    const res = engine.combatEvade();
    if (!res.ok) showToast(res.msg);
    else { closeModal(); renderGame(); }
  };
  $('#btn-fight').onclick = () => {
    const res = engine.combatResolveRound({ ...c.alloc });
    c.alloc = { might: 0, atkSpd: 0, manSpd: 0, spellId: null };
    if (res.ended) closeModal();
    renderGame();
  };
}

// --- HERO BOARD TAB ---
function renderHeroBoard() {
  const h = engine.state.hero;
  const slotNames = { weapon: '武器', head: '頭部', chest: '胸甲', shield: '盾牌' };
  const eqList = Object.entries(slotNames).map(([slot, lbl]) => {
    const it = h.equipped[slot];
    return it ? `
      <div class="item-mini" data-unequip="${slot}">
        <img src="${it.img}" />
        <div class="item-mini-info">
          <div class="item-mini-name">${it.name} ${it.damaged ? '⚠️' : ''}</div>
          <div class="item-mini-meta">${lbl} · 點擊卸下</div>
        </div>
      </div>
    ` : `
      <div class="item-mini" style="opacity:0.45">
        <div class="item-mini-info"><div class="item-mini-name">${lbl}（空）</div></div>
      </div>
    `;
  }).join('');

  $('#hero-board-view').innerHTML = `
    <div class="panel">
      <h3>🛡️ ${h.name}</h3>
      <div style="font-size:12px;color:var(--text-muted);margin-bottom:6px">
        狡詐 ${h.cunning} · 智慧 ${h.wisdom} · 魅力 ${h.charisma} · 擊殺 ${h.kills}
      </div>
      <div style="font-size:12px;margin-bottom:4px">健康方塊：</div>
      <div class="cube-row">
        ${'<span class="cube cube-heart">♥</span>'.repeat(h.cubes.healthy.heart)}
        ${'<span class="cube cube-might">力</span>'.repeat(h.cubes.healthy.might)}
        ${'<span class="cube cube-speed">速</span>'.repeat(h.cubes.healthy.speed)}
        ${'<span class="cube cube-magic">魔</span>'.repeat(h.cubes.healthy.magic)}
      </div>
      <div style="font-size:12px;margin:8px 0 4px;color:var(--text-muted)">受傷方塊（需休息恢復）：</div>
      <div class="cube-row">
        ${'<span class="cube cube-heart cube-wounded">♥</span>'.repeat(h.cubes.wounded.heart)}
        ${'<span class="cube cube-might cube-wounded">力</span>'.repeat(h.cubes.wounded.might)}
        ${'<span class="cube cube-speed cube-wounded">速</span>'.repeat(h.cubes.wounded.speed)}
        ${'<span class="cube cube-magic cube-wounded">魔</span>'.repeat(h.cubes.wounded.magic)}
      </div>
    </div>

    <div class="panel">
      <h3>⚔️ 已裝備</h3>
      <div class="equip-grid">${eqList}</div>
    </div>

    <div class="panel">
      <h3>🎒 背包（點擊裝備 / 使用 / 研習）</h3>
      ${h.backpack.length === 0 ? '<p style="font-size:12px;color:var(--text-muted)">背包內沒有物品。</p>' : `
        <div class="equip-grid">
          ${h.backpack.map(it => `
            <div class="item-mini" data-bag="${it.uid}" data-type="${it.type}">
              <img src="${it.img}" />
              <div class="item-mini-info">
                <div class="item-mini-name">${it.name}</div>
                <div class="item-mini-meta">${it.type === 'scroll' ? '📖 研習' : it.type === 'consumable' ? '🧪 使用' : '裝備'} · 🪙${it.price}</div>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    </div>

    <div class="panel">
      <h3>✨ 已知法術</h3>
      ${h.spells.length === 0 ? '<p style="font-size:12px;color:var(--text-muted)">尚未學會任何法術。</p>' :
        h.spells.map(sp => `<div style="font-size:12px;margin-bottom:6px"><b>${sp.name}</b>（${sp.cost} 魔）：${sp.desc}</div>`).join('')}
    </div>
  `;

  $$('[data-unequip]').forEach(el => el.onclick = () => { engine.unequipItem(el.dataset.unequip); renderGame(); });
  $$('[data-bag]').forEach(el => el.onclick = () => {
    if (el.dataset.type === 'scroll') {
      const res = engine.actionLearn(el.dataset.bag);
      if (!res.ok) showToast(res.msg);
      else showToast(res.learned ? `學會了【${res.spell.name}】！` : '研習失敗，可再試一次');
    } else {
      const res = engine.equipItem(el.dataset.bag);
      if (res && !res.ok && res.msg) showToast(res.msg);
    }
    renderGame();
  });
}

function renderLog() {
  $('#log-list').innerHTML = engine.state.logs.map(l => `
    <div class="log-entry ${l.type}"><b>[R${l.turn}]</b> ${l.msg}</div>
  `).join('');
}

function renderGameOverModal() {
  const g = engine.state.gameOver;
  openModal(`
    <h3 class="modal-title">${g.won ? '🏆 冒險勝利！' : '💀 冒險結束'}</h3>
    <p style="font-size:15px;font-weight:700;color:${g.won ? 'var(--gold)' : 'var(--red)'}">${g.summary}</p>
    <p style="font-size:13px;color:var(--text-muted)">
      最終傳奇點數：${g.finalLP} · 聲望：${engine.state.hero.fame} · 金幣：${engine.state.hero.gold} · 擊殺怪物：${engine.state.hero.kills}
    </p>
    <button class="btn btn-primary btn-block" id="btn-restart">🔄 返回主選單</button>
  `);
  $('#btn-restart').onclick = () => { closeModal(); switchScreen('title'); };
}

// --- EVENT WIRING ---
$('#btn-back-title').onclick = () => switchScreen('title');
$('#btn-start-game').onclick = () => {
  if (selectedScenarioId === 'wanderers_of_fate') {
    const sum = destiny.epic + destiny.spells + destiny.gold + destiny.fame;
    if (sum !== 4) { showToast('請將 4 點命運志向全部分配完畢！'); return; }
  }
  engine.startNewGame({ scenarioId: selectedScenarioId, lineageId: selectedLineageId, classId: selectedClassId, destiny: { ...destiny } });
  switchScreen('game');
  renderGame();
  // Center map viewport on Keep
  const vp = $('#map-viewport');
  vp.scrollLeft = 220;
  vp.scrollTop = 160;
};

$$('.nav-btn').forEach(btn => {
  btn.onclick = () => {
    $$('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    $$('.tab-view').forEach(v => v.classList.remove('active'));
    $(`#tab-${btn.dataset.tab}`).classList.add('active');
  };
});

$('#btn-rules-quick').onclick = () => {
  openModal(`
    <h3 class="modal-title">📖 龍降之地規則速查<button class="modal-close" id="m-close">✕</button></h3>
    <div style="font-size:13px;line-height:1.6;color:#d8cbb8">
      <p><b>1. 行動階段</b>：每回合 4 點行動（進入或身處洞穴僅 3 點）。移動到山脈需 2 點行動。探索可放置新板塊。</p>
      <p><b>2. 搜尋與掠奪</b>：搜尋擲 2 顆骰，雙放大鏡才成功（連續搜尋同一目標可保留成功骰）。發現遺址後即可掠奪寶物。</p>
      <p><b>3. 戰鬥階段</b>：擲 4 顆召喚骰召喚怪物。戰鬥中最多配置 5 顆行動方塊（警戒 +1 速度）。攻速高於閃速自動命中；傷害 ≥ 怪物生命即擊殺，否則造成 1 創傷。</p>
      <p><b>4. 退休獲勝</b>：回到要塞（中央空地 3）退休，每 10 聲望可換 1 LP，達成劇本目標即獲勝！</p>
    </div>
  `);
  $('#m-close').onclick = closeModal;
};

$('#btn-scenario-info').onclick = () => {
  const sc = engine.state.scenario;
  openModal(`
    <h3 class="modal-title">📜 ${sc.number}：${sc.name}<button class="modal-close" id="m-close">✕</button></h3>
    <p style="font-size:13px;line-height:1.5">${sc.victoryDesc.replace(/\n/g, '<br>')}</p>
    <div class="section-label" style="margin-top:10px">策略提示</div>
    <ul style="font-size:12px;color:var(--text-muted);padding-left:18px;line-height:1.5">
      ${sc.tips.map(t => `<li>${t}</li>`).join('')}
    </ul>
  `);
  $('#m-close').onclick = closeModal;
};

renderTitle();
