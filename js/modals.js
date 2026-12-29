function openNicknameModal(uid, onComplete = null) {
  const p = getActiveProfile();
  const mon = p ? p.caught.find(c => c.uid === uid) : null;
  if (!mon) {
    if (onComplete) onComplete();
    return;
  }
  state.pendingNicknameUid = uid;
  state.pendingAfterNickname = onComplete;

  document.getElementById('nick-sprite').src = frontSprite(mon.id, mon.isShiny);
  document.getElementById('nick-species-label').textContent = `Species: ${mon.isShiny ? '✨ Shiny ' : ''}${mon.name}`;
  const input = document.getElementById('nick-input');
  input.value = mon.nickname || '';
  document.getElementById('modal-nickname').classList.remove('hidden');
  setTimeout(() => input.focus(), 50);
}

function closeNicknameModal(saveName) {
  const p = getActiveProfile();
  const uid = state.pendingNicknameUid;
  const mon = p && uid ? p.caught.find(c => c.uid === uid) : null;
  if (mon && saveName) {
    mon.nickname = document.getElementById('nick-input').value.trim();
    saveData();
  }
  document.getElementById('modal-nickname').classList.add('hidden');
  const callback = state.pendingAfterNickname;
  state.pendingNicknameUid = null;
  state.pendingAfterNickname = null;

  renderAll();
  if (!document.getElementById('modal-pokedex').classList.contains('hidden') && state.selectedPokedexUid === uid) {
    openPokedexDetail(uid);
  }
  if (callback) callback();
}

function openPokedexModal(preserveSelection = false) {
  const p = getActiveProfile();
  state.selectedPokedexUid = null;
  if (!preserveSelection) {
    state.pokedexMultiSelect = false;
    state.pokedexSelectedUids = [];
  } else {
    state.pokedexSelectedUids = state.pokedexSelectedUids.filter(uid =>
      uid !== p.activePokemonUid && p.caught.some(c => c.uid === uid)
    );
  }

  document.getElementById('pokedex-detail-view').classList.add('hidden');
  document.getElementById('pokedex-detail-view').classList.remove('flex');
  document.getElementById('pokedex-grid-view').classList.remove('hidden');

  const sortSelect = document.getElementById('pokedex-sort-select');
  if (sortSelect) sortSelect.value = state.pokedexSortBy || 'recent';

  const selectModeBtn = document.getElementById('btn-pokedex-select-mode');
  const multiBar = document.getElementById('pokedex-multiselect-bar');
  if (state.pokedexMultiSelect) {
    selectModeBtn.textContent = 'Done';
    selectModeBtn.className = 'px-3 py-1.5 rounded-xl bg-amber-400 text-[#1f1600] text-xs font-extrabold transition cursor-pointer';
    multiBar.classList.remove('hidden');
  } else {
    selectModeBtn.textContent = 'Select';
    selectModeBtn.className = 'px-3 py-1.5 rounded-xl bg-[#1e293b] hover:bg-[#334155] border border-[#334155] text-xs font-extrabold text-amber-300 transition cursor-pointer';
    multiBar.classList.add('hidden');
  }

  const selCount = state.pokedexSelectedUids.length;
  document.getElementById('pokedex-selected-count').textContent = `${selCount} selected`;
  const relSelBtn = document.getElementById('btn-pokedex-release-selected');
  relSelBtn.disabled = selCount === 0;
  relSelBtn.textContent = selCount > 0 ? `Release (${selCount})` : 'Release Selected';

  const uniqueCaughtCount = new Set(p.caught.map(c => c.id)).size;
  const pct = Math.min(100, Math.round((uniqueCaughtCount / TOTAL_DEX_SPECIES) * 100));
  document.getElementById('pokedex-progress-caught').textContent = uniqueCaughtCount;
  document.getElementById('pokedex-progress-total').textContent = `/ ${TOTAL_DEX_SPECIES}`;
  document.getElementById('pokedex-progress-pct').textContent = `${pct}%`;
  document.getElementById('pokedex-progress-bar').style.width = `${pct}%`;

  const indexedList = p.caught.map((mon, idx) => ({ mon, idx }));
  const sortBy = state.pokedexSortBy || 'recent';
  indexedList.sort((a, b) => {
    if (sortBy === 'dex') {
      return a.mon.id - b.mon.id || b.mon.level - a.mon.level || a.idx - b.idx;
    }
    if (sortBy === 'level') {
      return b.mon.level - a.mon.level || a.mon.id - b.mon.id || b.idx - a.idx;
    }
    if (sortBy === 'name') {
      const nameA = getDisplayName(a.mon).toLowerCase();
      const nameB = getDisplayName(b.mon).toLowerCase();
      return nameA.localeCompare(nameB) || a.mon.id - b.mon.id;
    }
    // 'recent': most recently caught first
    const timeA = typeof a.mon.caughtAt === 'number' ? a.mon.caughtAt : a.idx;
    const timeB = typeof b.mon.caughtAt === 'number' ? b.mon.caughtAt : b.idx;
    return timeB - timeA || b.idx - a.idx;
  });

  const grid = document.getElementById('pokedex-grid');
  grid.innerHTML = '';

  indexedList.forEach(({ mon: c }) => {
    const isPartner = c.uid === p.activePokemonUid;
    const isSelected = state.pokedexSelectedUids.includes(c.uid);
    const dexNum = '#' + String(c.id).padStart(3, '0');
    const dispName = getDisplayName(c);
    const card = document.createElement('button');
    card.type = 'button';

    let cardClasses = 'relative text-left p-3 rounded-2xl border transition flex flex-col items-center ';
    if (state.pokedexMultiSelect) {
      if (isPartner) {
        cardClasses += 'bg-[#151e2e] border-[#26334a] opacity-55 cursor-not-allowed';
      } else if (isSelected) {
        cardClasses += 'bg-rose-950/50 border-rose-400 shadow-[0_0_16px_rgba(244,63,94,0.28)] cursor-pointer';
      } else {
        cardClasses += 'bg-[#182234] hover:bg-[#1f2c42] border-[#2b3952] hover:border-slate-500 cursor-pointer';
      }
    } else {
      cardClasses += isPartner
        ? 'bg-[#1a2c38] border-amber-400/90 shadow-[0_0_16px_rgba(251,191,36,0.2)] cursor-pointer'
        : 'bg-[#182234] hover:bg-[#1f2c42] border-[#2b3952] hover:border-slate-500 cursor-pointer';
    }
    card.className = cardClasses;

    const selectBadgeHtml = state.pokedexMultiSelect
      ? (isPartner
          ? `<span class="text-[10px] font-extrabold text-amber-300">★</span>`
          : `<span class="w-4 h-4 rounded-md border flex items-center justify-center text-[10px] font-extrabold ${
              isSelected ? 'bg-rose-500 border-rose-300 text-white' : 'bg-[#0f172a] border-slate-500 text-transparent'
            }">✓</span>`)
      : `<span class="text-sky-400 font-extrabold">Lv.${c.level}</span>`;

    card.innerHTML = `
      <div class="w-full flex items-center justify-between text-[11px] font-bold mb-1">
        <span class="text-slate-400">${dexNum}</span>
        ${selectBadgeHtml}
      </div>
      ${c.isShiny ? `<span class="absolute top-7 right-2.5 text-xs bg-amber-400/20 border border-amber-400/80 text-amber-300 px-1.5 py-0.5 rounded-full font-extrabold" title="Shiny Pokémon">✨</span>` : ''}
      <img src="${frontSprite(c.id, c.isShiny)}" alt="${c.name}" class="pixelated w-20 h-20 object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)] my-1" />
      <div class="text-sm font-extrabold text-white truncate w-full text-center">${dispName}</div>
      ${c.nickname ? `<div class="text-[11px] font-semibold text-slate-400 truncate w-full text-center">(${c.name})</div>` : ''}
      ${state.pokedexMultiSelect ? `<div class="text-[10px] font-bold text-sky-400 mt-0.5">Lv.${c.level}</div>` : ''}
      ${isPartner ? `<span class="mt-1.5 mx-auto inline-block px-2.5 py-0.5 rounded-full bg-amber-400 text-[#1f1600] text-[10px] font-extrabold tracking-wide text-center">PARTNER</span>` : ''}
    `;

    card.onclick = () => {
      sfx.click();
      if (state.pokedexMultiSelect) {
        if (isPartner) return;
        if (isSelected) {
          state.pokedexSelectedUids = state.pokedexSelectedUids.filter(id => id !== c.uid);
        } else {
          state.pokedexSelectedUids.push(c.uid);
        }
        openPokedexModal(true);
      } else {
        openPokedexDetail(c.uid);
      }
    };
    grid.appendChild(card);
  });

  document.getElementById('modal-pokedex').classList.remove('hidden');
}

function openPokedexDetail(uid) {
  const p = getActiveProfile();
  const mon = p.caught.find(c => c.uid === uid);
  if (!mon) {
    openPokedexModal();
    return;
  }
  state.selectedPokedexUid = uid;
  document.getElementById('pokedex-grid-view').classList.add('hidden');
  const detailView = document.getElementById('pokedex-detail-view');
  detailView.classList.remove('hidden');
  detailView.classList.add('flex');

  const isPartner = mon.uid === p.activePokemonUid;
  const meta = getPokedexMeta(mon.id, mon.name);
  const dispName = getDisplayName(mon);
  const dexNum = '#' + String(mon.id).padStart(3, '0');

  document.getElementById('pdx-detail-name').textContent = dispName;
  document.getElementById('pdx-detail-shiny-tag').classList.toggle('hidden', !mon.isShiny);
  document.getElementById('pdx-detail-number').textContent = dexNum;
  const subSpeciesEl = document.getElementById('pdx-detail-species-sub');
  if (mon.nickname && mon.nickname.trim()) {
    subSpeciesEl.textContent = `Species: ${mon.isShiny ? '✨ Shiny ' : ''}${mon.name}`;
    subSpeciesEl.classList.remove('hidden');
  } else {
    subSpeciesEl.classList.add('hidden');
  }

  document.getElementById('pdx-detail-sprite').src = frontSprite(mon.id, mon.isShiny);
  document.getElementById('pdx-detail-partner-star').classList.toggle('hidden', !isPartner);

  const typesWrap = document.getElementById('pdx-detail-types');
  typesWrap.innerHTML = '';
  const types = POKEMON_TYPES[mon.id] || ['normal'];
  types.forEach(tKey => {
    const st = TYPE_BADGE_STYLES[tKey] || TYPE_BADGE_STYLES.normal;
    const badge = document.createElement('span');
    badge.className = 'px-3.5 py-0.5 rounded-full text-xs font-extrabold capitalize shadow';
    badge.style.backgroundColor = st.bg;
    badge.style.color = st.text;
    badge.textContent = tKey;
    typesWrap.appendChild(badge);
  });

  document.getElementById('pdx-detail-category').textContent = meta.category;
  const rarStyle = RARITY_BADGE_STYLES[meta.rarity] || RARITY_BADGE_STYLES.Common;
  const rarityEl = document.getElementById('pdx-detail-rarity');
  rarityEl.className = `flex items-center justify-center gap-1.5 text-xs font-bold mt-1 ${rarStyle.text}`;
  rarityEl.innerHTML = `<span class="w-2.5 h-2.5 rounded-full ${rarStyle.dot} inline-block"></span><span>${meta.rarity}</span>`;

  document.getElementById('pdx-detail-entry').textContent = meta.entry;
  document.getElementById('pdx-detail-height').textContent = meta.height;
  document.getElementById('pdx-detail-weight').textContent = meta.weight;

  const baseStatsEl = document.getElementById('pdx-detail-basestats');
  baseStatsEl.innerHTML = '';
  const statRows = [
    { label: 'HP',      val: meta.baseStats.hp,  color: 'bg-emerald-500' },
    { label: 'Attack',  val: meta.baseStats.atk, color: 'bg-amber-500' },
    { label: 'Defense', val: meta.baseStats.def, color: 'bg-sky-500' },
    { label: 'Speed',   val: meta.baseStats.spd, color: 'bg-purple-500' }
  ];
  statRows.forEach(sr => {
    const pct = Math.min(100, Math.round((sr.val / 150) * 100));
    const row = document.createElement('div');
    row.className = 'flex items-center gap-2.5 text-xs sm:text-sm';
    row.innerHTML = `
      <span class="w-16 text-slate-300 font-semibold shrink-0">${sr.label}</span>
      <div class="flex-1 h-2 bg-[#0f172a] rounded-full overflow-hidden">
        <div class="h-full ${sr.color} rounded-full" style="width:${pct}%"></div>
      </div>
      <span class="w-8 text-right font-extrabold text-white shrink-0">${sr.val}</span>
    `;
    baseStatsEl.appendChild(row);
  });

  const abWrap = document.getElementById('pdx-detail-abilities');
  abWrap.innerHTML = '';
  (meta.abilities || ['Keen Eye']).forEach(ab => {
    const pill = document.createElement('span');
    pill.className = 'px-3 py-1 rounded-full bg-[#243249] border border-[#334155] text-xs font-bold text-slate-200';
    pill.textContent = ab;
    abWrap.appendChild(pill);
  });

  const { weaknesses, resistances } = getTypeMatchups(mon.id);
  const weakWrap = document.getElementById('pdx-detail-weaknesses');
  const resWrap = document.getElementById('pdx-detail-resistances');
  weakWrap.innerHTML = '';
  resWrap.innerHTML = '';

  if (weaknesses.length === 0) {
    weakWrap.innerHTML = `<span class="text-xs font-semibold text-slate-400">None</span>`;
  } else {
    weaknesses.forEach(w => {
      const st = TYPE_BADGE_STYLES[w.type] || TYPE_BADGE_STYLES.normal;
      const badge = document.createElement('span');
      badge.className = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold capitalize shadow';
      badge.style.backgroundColor = st.bg;
      badge.style.color = st.text;
      badge.innerHTML = `<span>${w.type}</span><span class="px-1 rounded bg-black/25 text-[10px]">${w.mult}×</span>`;
      weakWrap.appendChild(badge);
    });
  }

  if (resistances.length === 0) {
    resWrap.innerHTML = `<span class="text-xs font-semibold text-slate-400">None</span>`;
  } else {
    resistances.forEach(r => {
      const st = TYPE_BADGE_STYLES[r.type] || TYPE_BADGE_STYLES.normal;
      const labelMult = r.mult <= 0.4 ? '0.39×' : '0.625×';
      const badge = document.createElement('span');
      badge.className = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold capitalize shadow';
      badge.style.backgroundColor = st.bg;
      badge.style.color = st.text;
      badge.innerHTML = `<span>${r.type}</span><span class="px-1 rounded bg-black/25 text-[10px]">${labelMult}</span>`;
      resWrap.appendChild(badge);
    });
  }

  const scaledStats = getScaledBattleStats(mon.id, mon.level);
  document.getElementById('pdx-detail-hp').textContent = `${mon.hp}/${mon.maxHp}`;
  document.getElementById('pdx-detail-atk-power').textContent = `${Math.round(scaledStats.attack)} / ${Math.round(scaledStats.defense)}`;
  document.getElementById('pdx-detail-level').textContent = mon.level;

  const movesWrap = document.getElementById('pdx-detail-moves');
  movesWrap.innerHTML = '';
  getMovesForSpecies(mon.id).forEach(mv => {
    const mTag = document.createElement('span');
    mTag.className = 'font-pixel text-[8px] px-2 py-1 rounded-lg bg-[#0f172a] border border-[#2b3952] text-slate-300';
    mTag.textContent = mv;
    movesWrap.appendChild(mTag);
  });

  const makePartnerBtn = document.getElementById('btn-pdx-make-partner');
  if (isPartner) {
    makePartnerBtn.textContent = '★ Active Partner';
    makePartnerBtn.disabled = true;
    makePartnerBtn.className = 'flex-1 py-3 px-4 rounded-xl bg-slate-700 text-slate-300 font-extrabold text-xs sm:text-sm cursor-default';
  } else {
    makePartnerBtn.textContent = 'Make partner';
    makePartnerBtn.disabled = false;
    makePartnerBtn.className = 'flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm shadow transition cursor-pointer';
    makePartnerBtn.onclick = () => {
      sfx.click();
      p.activePokemonUid = mon.uid;
      saveData();
      document.getElementById('modal-pokedex').classList.add('hidden');
      renderAll();
      setNarration(
        mon.isShiny
          ? `✨ Go! Shiny ${getDisplayName(mon)} is now your active partner!`
          : `Go! ${getDisplayName(mon)} is now your active partner!`,
        'blue'
      );
      if (mon.isShiny) {
        setTimeout(() => triggerShinyBurst('player'), 80);
      }
    };
  }

  const releaseBtn = document.getElementById('btn-pdx-release');
  const canRelease = p.caught.length > 1 && !isPartner;
  if (!canRelease) {
    releaseBtn.disabled = true;
    releaseBtn.className = 'flex-1 py-3 px-4 rounded-xl bg-slate-800 text-slate-500 font-extrabold text-xs sm:text-sm cursor-not-allowed';
    releaseBtn.title = isPartner ? 'Switch partner before releasing' : 'You must keep at least 1 Pokémon';
  } else {
    releaseBtn.disabled = false;
    releaseBtn.className = 'flex-1 py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs sm:text-sm shadow transition cursor-pointer';
    releaseBtn.title = 'Release Pokémon';
    releaseBtn.onclick = () => {
      sfx.click();
      const releasedName = getDisplayName(mon);
      p.caught = p.caught.filter(item => item.uid !== mon.uid);
      saveData();
      renderAll();
      setNarration(`Bye-bye, ${releasedName}! Take care in the wild!`, 'amber');
      openPokedexModal();
    };
  }
}

function openPokeballSelectModal() {
  const p = getActiveProfile();
  const list = document.getElementById('ball-select-list');
  const ctx = document.getElementById('ball-select-context');
  const types = (POKEMON_TYPES[state.enemy.id] || ['normal']).map(t => t.toUpperCase()).join('/');
  ctx.textContent = `Wild ${state.enemy.name} (${types} • ${state.enemy.hp} HP) — Tap a Poké Ball to equip it:`;
  list.innerHTML = '';

  const selectableBalls = [POKEBALL_DEFS.poke_ball, POKEBALL_DEFS.great_ball, POKEBALL_DEFS.ultra_ball];
  selectableBalls.forEach(ball => {
    const unlocked = isBallUnlocked(ball.key, p);
    const qty = p.pokeballs?.[ball.key] || 0;
    const evalInfo = evaluatePokeball(ball.key, state.enemy, p);
    const isSelected = (p.selectedBall || 'poke_ball') === ball.key;
    const disabled = !unlocked || qty <= 0;

    const btn = document.createElement('button');
    btn.disabled = disabled;
    btn.className = `w-full flex items-center justify-between p-2.5 rounded-xl border-2 text-left transition ${
      disabled
        ? 'bg-slate-100 border-slate-200 opacity-55 cursor-not-allowed'
        : isSelected
          ? 'bg-amber-100 border-amber-500 shadow-sm cursor-pointer'
          : 'bg-white border-slate-300 hover:border-sky-400 cursor-pointer'
    }`;
    const lockLabel = !unlocked
      ? `<span class="text-[10px] font-extrabold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">Unlocks Lv.${ball.unlockLevel}</span>`
      : `<span class="text-[10px] font-bold text-slate-500">(x${qty})</span>`;
    btn.innerHTML = `
      <div class="flex items-center gap-2.5 min-w-0 pr-2">
        <img src="${ball.img}" alt="${ball.name}" class="pixelated w-9 h-9 object-contain shrink-0" />
        <div class="min-w-0">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-xs font-extrabold ${ball.color}">${ball.name}</span>
            ${lockLabel}
          </div>
          <div class="text-[11px] font-semibold text-slate-600 leading-tight">${ball.ruleText}</div>
        </div>
      </div>
      <div class="shrink-0 text-right">
        <div class="text-xs font-extrabold ${evalInfo.bonusActive ? 'text-emerald-700' : 'text-slate-700'}">${evalInfo.chancePct}%</div>
        <div class="text-[10px] font-bold text-slate-500">${ball.displayRate}</div>
      </div>
    `;
    if (!disabled) {
      btn.onclick = () => {
        sfx.click();
        p.selectedBall = ball.key;
        saveData();
        document.getElementById('modal-pokeball-select').classList.add('hidden');
        renderAll();
      };
    }
    list.appendChild(btn);
  });

  document.getElementById('modal-pokeball-select').classList.remove('hidden');
}

function openItemsModal() {
  const p = getActiveProfile();
  const partner = getActivePokemon(p);
  const ballsList = document.getElementById('pokeballs-list');
  ballsList.innerHTML = '';

  const displayBalls = [POKEBALL_DEFS.poke_ball, POKEBALL_DEFS.great_ball, POKEBALL_DEFS.ultra_ball];
  let shownBallsCount = 0;
  displayBalls.forEach(ball => {
    const qty = (p.pokeballs && p.pokeballs[ball.key]) || 0;
    if (qty <= 0) return;
    shownBallsCount++;
    const row = document.createElement('div');
    row.className = 'flex items-center justify-between border rounded-xl p-3 bg-[#182234] border-[#2b3952]';
    const titleColor = ball.key === 'poke_ball' ? 'text-rose-400' : ball.key === 'great_ball' ? 'text-sky-400' : 'text-amber-400';
    row.innerHTML = `
      <div class="flex items-center gap-3 min-w-0 pr-2">
        <div class="w-11 h-11 rounded-xl bg-[#0f172a] border border-[#2b3952] flex items-center justify-center shrink-0">
          <img src="${ball.img}" alt="${ball.name}" class="pixelated w-8 h-8 object-contain" />
        </div>
        <div class="min-w-0">
          <div class="text-xs sm:text-sm font-extrabold ${titleColor} flex items-center gap-1.5 flex-wrap">
            <span>${ball.name}</span>
          </div>
          <div class="text-[11px] text-slate-300 leading-snug mt-0.5">${ball.ruleText}</div>
        </div>
      </div>
      <span class="font-pixel text-xs text-white bg-[#0f172a] border border-[#2b3952] px-2.5 py-1.5 rounded-lg shrink-0">x${qty}</span>
    `;
    ballsList.appendChild(row);
  });
  if (shownBallsCount === 0) {
    ballsList.innerHTML = `<div class="text-xs text-slate-400 bg-[#182234]/60 border border-[#2b3952] rounded-xl p-3 text-center">No Poké Balls in your bag right now. Answer questions to earn more!</div>`;
  }

  const list = document.getElementById('items-list');
  list.innerHTML = '';
  let shownItemsCount = 0;

  // Revive item row (automatically revives partner to 50% HP upon fainting)
  const reviveQty = p.revives || 0;
  if (reviveQty > 0) {
    shownItemsCount++;
    const reviveRow = document.createElement('div');
    reviveRow.className = 'flex items-center justify-between bg-[#182234] border border-[#2b3952] rounded-xl p-3';
    reviveRow.innerHTML = `
      <div class="flex items-center gap-3 min-w-0 pr-2">
        <div class="w-11 h-11 rounded-xl bg-[#0f172a] border border-[#2b3952] flex items-center justify-center shrink-0">
          <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/revive.png" alt="Revive" class="pixelated w-8 h-8 object-contain" />
        </div>
        <div class="min-w-0">
          <div class="text-xs sm:text-sm font-extrabold text-amber-300">Revive <span class="text-[10px] text-slate-400 font-semibold">(Auto-Use)</span></div>
          <div class="text-[11px] text-slate-300">Automatically revives a fainted partner to 50% HP • Owned: <b class="text-white">${reviveQty}</b></div>
        </div>
      </div>
      <span class="font-pixel text-xs text-white bg-[#0f172a] border border-[#2b3952] px-2.5 py-1.5 rounded-lg shrink-0">x${reviveQty}</span>
    `;
    list.appendChild(reviveRow);
  }

  Object.values(ITEM_DEFS).forEach(def => {
    const qty = (p.items && p.items[def.key]) || 0;
    if (qty <= 0) return;
    shownItemsCount++;
    const canUse = qty > 0 && partner && partner.hp < partner.maxHp;
    const titleColor = def.key === 'potion' ? 'text-emerald-400' : def.key === 'super_potion' ? 'text-sky-400' : def.key === 'hyper_potion' ? 'text-purple-400' : 'text-amber-400';
    const row = document.createElement('div');
    row.className = 'flex items-center justify-between bg-[#182234] border border-[#2b3952] rounded-xl p-3';
    row.innerHTML = `
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-xl bg-[#0f172a] border border-[#2b3952] flex items-center justify-center shrink-0">
          <img src="${def.img}" alt="${def.name}" class="pixelated w-8 h-8 object-contain" />
        </div>
        <div>
          <div class="text-xs sm:text-sm font-extrabold ${titleColor}">${def.name} <span class="text-[10px] text-slate-400 font-semibold">(${def.rarity})</span></div>
          <div class="text-[11px] text-slate-300">${def.heal >= 9999 ? 'Restores full HP' : `Restores +${def.heal} HP`} • Owned: <b class="text-white">${qty}</b></div>
        </div>
      </div>
      <button ${!canUse ? 'disabled' : ''} class="px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${canUse ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow cursor-pointer' : 'bg-[#0f172a] border border-[#2b3952] text-slate-500 cursor-not-allowed'}">Use</button>
    `;
    row.querySelector('button').onclick = () => {
      if (!canUse) return;
      p.items[def.key]--;
      partner.hp = Math.min(partner.maxHp, partner.hp + def.heal);
      sfx.levelUp();
      saveData();
      renderAll();
      setNarration(`🧪 Used ${def.name}! ${getDisplayName(partner)} restored HP to ${partner.hp}/${partner.maxHp}!`, 'emerald');
      openItemsModal();
    };
    list.appendChild(row);
  });

  if (shownItemsCount === 0) {
    list.innerHTML = `<div class="text-xs text-slate-400 bg-[#182234]/60 border border-[#2b3952] rounded-xl p-3 text-center">No healing items in your bag right now. Defeat wild Pokémon to find more!</div>`;
  }

  const rewardsSection = document.getElementById('regional-rewards-section');
  const rewardsGrid = document.getElementById('regional-rewards-grid');
  if (Array.isArray(p.rewards) && p.rewards.includes('kanto_ribbon')) {
    rewardsSection.classList.remove('hidden');
    rewardsGrid.innerHTML = `
      <div class="p-3 rounded-xl border text-center bg-[#1c2538] border-amber-400/80 shadow-[0_0_14px_rgba(251,191,36,0.18)]">
        <div class="mb-1">${BADGE_SVGS.kanto_ribbon}</div>
        <div class="text-xs font-extrabold text-amber-300">Kanto Ribbon</div>
        <div class="text-[10px] text-amber-200/80 font-semibold">Kanto Champion</div>
      </div>
    `;
  } else {
    rewardsSection.classList.add('hidden');
  }

  const badgesGrid = document.getElementById('badges-grid');
  badgesGrid.innerHTML = '';
  GYM_LEADERS.forEach(g => {
    const earned = p.badges.includes(g.id);
    const card = document.createElement('div');
    card.className = `p-2.5 rounded-xl border text-center ${earned ? 'bg-[#1a283b] border-amber-400/80 shadow-[0_0_12px_rgba(251,191,36,0.15)]' : 'bg-[#141c2b] border-[#243044] opacity-55'}`;
    card.innerHTML = `
      <div class="mb-1">${earned ? getBadgeArtworkHtml(g.id, 'w-11 h-11', 'drop-shadow') : '<div class="w-11 h-11 mx-auto flex items-center justify-center text-xl">🔒</div>'}</div>
      <div class="text-[11px] font-extrabold text-white">${g.badge}</div>
      <div class="text-[10px] text-slate-400">${g.name}</div>
    `;
    badgesGrid.appendChild(card);
  });

  const johtoSection = document.getElementById('johto-badges-section');
  const johtoGrid = document.getElementById('johto-badges-grid');
  const allKantoEarned = GYM_LEADERS.every(g => p.badges.includes(g.id));
  const hasAnyJohto = JOHTO_GYM_LEADERS.some(g => p.badges.includes(g.id));
  if (allKantoEarned || hasAnyJohto) {
    johtoSection.classList.remove('hidden');
    johtoGrid.innerHTML = '';
    JOHTO_GYM_LEADERS.forEach(g => {
      const earned = p.badges.includes(g.id);
      const card = document.createElement('div');
      card.className = `p-2.5 rounded-xl border text-center ${earned ? 'bg-[#1c233d] border-indigo-400/80 shadow-[0_0_12px_rgba(129,140,248,0.18)]' : 'bg-[#141c2b] border-[#243044] opacity-55'}`;
      card.innerHTML = `
        <div class="mb-1">${earned ? getBadgeArtworkHtml(g.id, 'w-11 h-11', 'drop-shadow') : '<div class="w-11 h-11 mx-auto flex items-center justify-center text-xl">🔒</div>'}</div>
        <div class="text-[11px] font-extrabold text-white">${g.badge}</div>
        <div class="text-[10px] text-slate-400">${g.name}</div>
      `;
      johtoGrid.appendChild(card);
    });
  } else {
    johtoSection.classList.add('hidden');
  }

  document.getElementById('modal-items').classList.remove('hidden');
}

function openProgressModal() {
  const p = getActiveProfile();
  const s = p.stats;
  const tProg = getTrainerLevelProgress(p);
  const acc = s.totalAnswered > 0 ? Math.round((s.totalCorrect / s.totalAnswered) * 100) : 0;

  const summary = document.getElementById('progress-summary');
  summary.innerHTML = `
    <div class="bg-[#182234] border border-amber-400/70 rounded-2xl p-3.5 col-span-2 sm:col-span-3 shadow-[0_0_16px_rgba(251,191,36,0.12)]">
      <div class="flex items-center justify-between text-xs sm:text-sm font-extrabold text-amber-300 mb-2">
        <span>🏅 Trainer Level ${tProg.level}</span>
        <span class="text-slate-300">${tProg.totalExp.toLocaleString()} / ${tProg.nextLevelTarget.toLocaleString()} EXP</span>
      </div>
      <div class="w-full h-2.5 bg-[#0f172a] rounded-full overflow-hidden">
        <div class="h-full bg-gradient-to-r from-[#f59e0b] to-[#fbbf24] rounded-full transition-all duration-300" style="width:${tProg.pct}%"></div>
      </div>
    </div>
    <div class="bg-[#182234] border border-[#2b3952] rounded-xl p-3">
      <div class="text-xl font-extrabold text-emerald-400">${acc}%</div>
      <div class="text-[11px] font-bold text-slate-400 mt-0.5">Accuracy</div>
    </div>
    <div class="bg-[#182234] border border-[#2b3952] rounded-xl p-3">
      <div class="text-xl font-extrabold text-sky-400">${s.totalCorrect}/${s.totalAnswered}</div>
      <div class="text-[11px] font-bold text-slate-400 mt-0.5">Solved</div>
    </div>
    <div class="bg-[#182234] border border-[#2b3952] rounded-xl p-3">
      <div class="text-xl font-extrabold text-amber-400">${p.badges.length}</div>
      <div class="text-[11px] font-bold text-slate-400 mt-0.5">Badges</div>
    </div>
    <div class="bg-[#182234] border border-[#2b3952] rounded-xl p-3">
      <div class="text-xl font-extrabold text-indigo-400">${s.hintsUsed || 0}</div>
      <div class="text-[11px] font-bold text-slate-400 mt-0.5">Hints Used</div>
    </div>
    <div class="bg-[#182234] border border-[#2b3952] rounded-xl p-3">
      <div class="text-xl font-extrabold text-rose-400">${s.answersShown || 0}</div>
      <div class="text-[11px] font-bold text-slate-400 mt-0.5">Answers Shown</div>
    </div>
    <div class="bg-[#182234] border border-[#2b3952] rounded-xl p-3">
      <div class="text-xl font-extrabold text-purple-400">${p.caught.length}</div>
      <div class="text-[11px] font-bold text-slate-400 mt-0.5">Caught</div>
    </div>
  `;

  const renderBars = (containerId, mapObj) => {
    const el = document.getElementById(containerId);
    el.innerHTML = '';
    Object.values(mapObj).forEach(item => {
      const pct = item.total > 0 ? Math.round((item.right / item.total) * 100) : 0;
      const row = document.createElement('div');
      row.className = 'bg-[#182234] border border-[#2b3952] rounded-xl p-3 text-xs';
      row.innerHTML = `
        <div class="flex justify-between font-bold text-slate-200 mb-1.5">
          <span>${item.label}</span>
          <span class="text-emerald-400 font-extrabold">${item.right}/${item.total} (${pct}%)</span>
        </div>
        <div class="w-full h-2 bg-[#0f172a] rounded-full overflow-hidden">
          <div class="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-300" style="width:${pct}%"></div>
        </div>
      `;
      el.appendChild(row);
    });
  };

  renderBars('progress-concepts', s.concepts);
  renderBars('progress-strategies', s.strategies);
  document.getElementById('modal-progress').classList.remove('hidden');
}

let pendingDeleteProfileId = null;

function openDeleteProfileConfirm(profileId) {
  const target = profiles.find(p => p.id === profileId);
  if (!target) return;
  pendingDeleteProfileId = profileId;
  document.getElementById('delete-profile-msg').textContent =
    `Delete ${target.name}'s profile (${target.caught.length} caught Pokémon, ${target.badges.length} badges)? This cannot be undone.`;
  document.getElementById('modal-delete-profile').classList.remove('hidden');
}

function confirmDeleteProfile() {
  if (!pendingDeleteProfileId) return;
  const idx = profiles.findIndex(p => p.id === pendingDeleteProfileId);
  if (idx === -1) {
    pendingDeleteProfileId = null;
    document.getElementById('modal-delete-profile').classList.add('hidden');
    return;
  }
  const deletedName = profiles[idx].name;
  const wasActive = profiles[idx].id === state.activeProfileId;
  profiles.splice(idx, 1);
  pendingDeleteProfileId = null;
  document.getElementById('modal-delete-profile').classList.add('hidden');

  if (profiles.length === 0) {
    state.activeProfileId = null;
    state.gymBattle = null;
    state.pendingGymChallenge = null;
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    document.getElementById('modal-profiles').classList.add('hidden');
    document.getElementById('modal-settings').classList.add('hidden');
    openWelcomeWizard();
    return;
  }

  if (wasActive) {
    state.activeProfileId = profiles[0].id;
    state.gymBattle = null;
    state.pendingGymChallenge = null;
    saveData();
    document.getElementById('modal-profiles').classList.add('hidden');
    document.getElementById('modal-settings').classList.add('hidden');
    spawnWildPokemon();
    setNarration(`🗑️ Deleted ${deletedName}'s profile. Switched to ${profiles[0].name}!`, 'amber');
  } else {
    saveData();
    if (!document.getElementById('modal-profiles').classList.contains('hidden')) {
      openProfilesModal();
    }
    setNarration(`🗑️ Deleted ${deletedName}'s profile.`, 'amber');
  }
}

function openProfilesModal() {
  const list = document.getElementById('profiles-list');
  list.innerHTML = '';
  profiles.forEach(prof => {
    const partner = getActivePokemon(prof);
    const isCurrent = prof.id === state.activeProfileId;
    const tLv = prof.trainerLevel || 1;
    const row = document.createElement('div');
    row.className = `flex items-center justify-between gap-2 p-2.5 rounded-xl border-2 ${isCurrent ? 'bg-emerald-50 border-emerald-500' : 'bg-white border-slate-300'}`;
    row.innerHTML = `
      <div class="flex items-center gap-2.5 min-w-0">
        <img src="${frontSprite(partner ? partner.id : 4, partner ? partner.isShiny : false)}" alt="Starter" class="pixelated w-11 h-11 shrink-0" />
        <div class="min-w-0">
          <div class="font-bold text-sm text-[#2b3440] truncate">${prof.name} <span class="text-xs font-extrabold text-amber-700">• 🏅 Lv.${tLv}</span></div>
          <div class="text-xs text-slate-500 truncate">${partner ? `${getDisplayName(partner)} Lv.${partner.level}` : ''} • ${prof.caught.length} Caught • ${prof.badges.length} Badges</div>
        </div>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <button type="button" class="btn-switch-prof px-3 py-1.5 rounded-lg text-xs font-bold ${isCurrent ? 'bg-emerald-600 text-white' : 'bg-sky-500 hover:bg-sky-600 text-white cursor-pointer'}">${isCurrent ? 'Active' : 'Switch'}</button>
        <button type="button" title="Delete ${prof.name}" class="btn-del-prof px-2.5 py-1.5 rounded-lg text-xs font-bold bg-rose-100 hover:bg-rose-500 text-rose-700 hover:text-white border border-rose-300 transition cursor-pointer">🗑️</button>
      </div>
    `;
    if (!isCurrent) {
      row.querySelector('.btn-switch-prof').onclick = () => {
        sfx.click();
        state.activeProfileId = prof.id;
        state.gymBattle = null;
        state.pendingGymChallenge = null;
        saveData();
        document.getElementById('modal-profiles').classList.add('hidden');
        spawnWildPokemon();
      };
    }
    row.querySelector('.btn-del-prof').onclick = () => {
      sfx.click();
      openDeleteProfileConfirm(prof.id);
    };
    list.appendChild(row);
  });
  document.getElementById('modal-profiles').classList.remove('hidden');
}

function updateShowAnswerOptionUI() {
  document.querySelectorAll('.show-ans-opt-btn').forEach(btn => {
    const isActive = btn.dataset.showMode === state.selectedShowAnswerMode;
    btn.className = `show-ans-opt-btn rounded-xl border-2 px-2 py-2.5 text-center transition cursor-pointer flex flex-col items-center justify-center ${
      isActive
        ? 'bg-[#0c4a6e] border-[#38bdf8] shadow-[0_0_14px_rgba(56,189,248,0.3)]'
        : 'bg-[#111827] hover:bg-[#1e293b] border-[#2b3952]'
    }`;
  });
}

function updateSettingsTabUI() {
  const tab = state.settingsTab || 'math';
  const mathPanel = document.getElementById('settings-panel-math');
  const battlePanel = document.getElementById('settings-panel-battle');
  const mathBtn = document.getElementById('tab-settings-math');
  const battleBtn = document.getElementById('tab-settings-battle');

  if (tab === 'battle') {
    mathPanel.classList.add('hidden');
    battlePanel.classList.remove('hidden');
    battleBtn.className = 'settings-tab-btn py-2.5 px-3 rounded-xl font-extrabold text-xs sm:text-sm transition cursor-pointer flex items-center justify-center gap-1.5 bg-[#0c4a6e] border-2 border-[#38bdf8] text-white shadow-[0_0_14px_rgba(56,189,248,0.28)]';
    mathBtn.className = 'settings-tab-btn py-2.5 px-3 rounded-xl font-extrabold text-xs sm:text-sm transition cursor-pointer flex items-center justify-center gap-1.5 text-slate-300 hover:bg-[#182234] border-2 border-transparent';
  } else {
    battlePanel.classList.add('hidden');
    mathPanel.classList.remove('hidden');
    mathBtn.className = 'settings-tab-btn py-2.5 px-3 rounded-xl font-extrabold text-xs sm:text-sm transition cursor-pointer flex items-center justify-center gap-1.5 bg-[#0c4a6e] border-2 border-[#38bdf8] text-white shadow-[0_0_14px_rgba(56,189,248,0.28)]';
    battleBtn.className = 'settings-tab-btn py-2.5 px-3 rounded-xl font-extrabold text-xs sm:text-sm transition cursor-pointer flex items-center justify-center gap-1.5 text-slate-300 hover:bg-[#182234] border-2 border-transparent';
  }
}

function updateQuickGradeUI() {
  const activeGrade = state.selectedGradeLevel || 'grade1';
  const gradeMeta = ONTARIO_GRADE_CURRICULUM[activeGrade] || ONTARIO_GRADE_CURRICULUM.grade1;
  const p = getActiveProfile();
  const subEl = document.getElementById('settings-profile-subtitle');
  if (subEl) {
    subEl.textContent = `${gradeMeta.icon} ${gradeMeta.label} — Ontario Curriculum`;
  }

  document.querySelectorAll('.quick-grade-btn').forEach(btn => {
    const isSelected = btn.dataset.gradeId === activeGrade;
    btn.className = `quick-grade-btn rounded-xl border-2 p-2.5 text-left transition cursor-pointer flex flex-col justify-between ${
      isSelected
        ? 'bg-[#1f2937] border-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.28)]'
        : 'bg-[#111827] hover:bg-[#1e293b] border-[#2b3952]'
    }`;
    const tag = btn.querySelector('.grade-active-tag');
    const chk = btn.querySelector('.grade-active-check');
    if (tag) tag.classList.toggle('hidden', !isSelected);
    if (chk) chk.classList.toggle('hidden', !isSelected);
  });
}

function updateAutoAdjustTagUI() {
  const isOn = document.getElementById('set-auto-difficulty').checked;
  const pill = document.getElementById('settings-auto-adjust-pill');
  if (pill) {
    pill.classList.toggle('hidden', !isOn);
  }
}

function openSettingsModal() {
  const p = getActiveProfile();
  state.settingsTab = 'math';
  state.selectedGradeLevel = p.settings.gradeLevel || 'grade1';

  document.getElementById('settings-profile-title').textContent = `⚙️ ${p.name}'s Settings`;
  document.getElementById('settings-quick-grade-sub').textContent =
    `One tap sets the Ontario math curriculum level for ${p.name}`;
  document.getElementById('settings-delete-profile-hint').textContent =
    `Remove ${p.name}'s profile and all saved progress`;

  document.getElementById('set-helper-mode').value = p.settings.helperMode;
  document.getElementById('set-range').value = p.settings.range;
  document.getElementById('set-style').value = p.settings.questionStyle;
  document.getElementById('set-input').value = p.settings.inputMode;
  document.getElementById('set-rename-on-catch').checked = p.settings.renameOnCatch !== false;
  document.getElementById('set-milestone-burst').checked = p.settings.milestoneBurst !== false;
  document.getElementById('set-auto-difficulty').checked = p.settings.autoDifficulty !== false;
  document.getElementById('set-visual-helpers').checked = p.settings.visualHelpers !== false;
  state.selectedShowAnswerMode = p.settings.showAnswerMode || 'after1';

  updateSettingsTabUI();
  updateQuickGradeUI();
  updateAutoAdjustTagUI();
  updateShowAnswerOptionUI();
  document.getElementById('modal-settings').classList.remove('hidden');
}

/* =====================================================================
   8. ONBOARDING WIZARD & 5-QUESTION SKILL CHECK
   ===================================================================== */
const SKILL_CHECK_QUESTIONS = [
  { q: '3 + 2 = ?', choices: [4, 5, 6, 7], ans: 5 },
  { q: '8 − 3 = ?', choices: [4, 5, 6, 11], ans: 5 },
  { q: '6 + ? = 10', choices: [3, 4, 5, 6], ans: 4 },
  { q: '9 + 5 = ?', choices: [13, 14, 15, 16], ans: 14 },
  { q: '15 − 7 = ?', choices: [7, 8, 9, 10], ans: 8 }
];

function openWelcomeWizard() {
  state.selectedStarterId = 4;
  document.getElementById('welcome-name-input').value = '';
  document.getElementById('welcome-step-1').classList.remove('hidden');
  document.getElementById('welcome-step-2').classList.add('hidden');

  const grid = document.getElementById('starter-grid');
  grid.innerHTML = '';
  STARTERS.forEach(s => {
    const card = document.createElement('button');
    card.type = 'button';
    const isSel = s.id === state.selectedStarterId;
    card.className = `starter-card p-2 rounded-xl border-2 flex flex-col items-center cursor-pointer transition ${isSel ? 'bg-amber-100 border-amber-500 scale-105' : 'bg-white border-slate-300'}`;
    card.innerHTML = `
      <img src="${frontSprite(s.id)}" alt="${s.name}" class="pixelated w-14 h-14 object-contain" />
      <span class="text-xs font-bold mt-1">${s.name}</span>
    `;
    card.onclick = () => {
      sfx.click();
      state.selectedStarterId = s.id;
      document.querySelectorAll('.starter-card').forEach(el => {
        el.classList.remove('bg-amber-100', 'border-amber-500', 'scale-105');
        el.classList.add('bg-white', 'border-slate-300');
      });
      card.classList.remove('bg-white', 'border-slate-300');
      card.classList.add('bg-amber-100', 'border-amber-500', 'scale-105');
    };
    grid.appendChild(card);
  });

  document.getElementById('modal-welcome').classList.remove('hidden');
}

function finishOnboarding(rangeChoice) {
  const rawName = document.getElementById('welcome-name-input').value.trim();
  const prof = createProfile(rawName || 'Trainer', state.selectedStarterId, rangeChoice);
  profiles.push(prof);
  state.activeProfileId = prof.id;
  saveData();
  document.getElementById('modal-welcome').classList.add('hidden');
  spawnWildPokemon();
}

function startSkillCheck() {
  state.scIndex = 0;
  state.scScore = 0;
  document.getElementById('welcome-step-1').classList.add('hidden');
  document.getElementById('welcome-step-2').classList.remove('hidden');
  renderSkillCheckStep();
}

function renderSkillCheckStep() {
  const item = SKILL_CHECK_QUESTIONS[state.scIndex];
  document.getElementById('sc-progress').textContent = `Question ${state.scIndex + 1} of ${SKILL_CHECK_QUESTIONS.length}`;
  document.getElementById('sc-question').textContent = item.q;
  const box = document.getElementById('sc-choices');
  box.innerHTML = '';
  item.choices.forEach(ch => {
    const btn = document.createElement('button');
    btn.className = 'move-btn py-3 px-4 font-pixel text-sm text-center text-[#2b3440]';
    btn.textContent = ch;
    btn.onclick = () => {
      sfx.click();
      if (ch === item.ans) state.scScore++;
      state.scIndex++;
      if (state.scIndex < SKILL_CHECK_QUESTIONS.length) {
        renderSkillCheckStep();
      } else {
        const recommended = state.scScore <= 2 ? '5' : state.scScore === 3 ? '10' : state.scScore === 4 ? 'bridge10' : '20';
        finishOnboarding(recommended);
      }
    };
    box.appendChild(btn);
  });
}

