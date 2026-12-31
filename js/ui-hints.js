/* =====================================================================
   5. RENDERING BATTLE STAGE, VISUAL HINT POP-UP & INPUTS
   ===================================================================== */
function renderAll() {
  const p = getActiveProfile();
  if (!p) return;
  const partner = getActivePokemon(p);
  if (!partner) return;

  document.getElementById('header-profile-name').textContent = p.name;
  const tProg = getTrainerLevelProgress(p);
  document.getElementById('header-trainer-level').textContent = `🏅 Lv.${tProg.level}`;

  const stage = STAGES[p.stageIndex % STAGES.length];
  if (state.gymBattle) {
    const total = state.gymBattle.leader.team.length;
    const rolePrefix = state.gymBattle.leader.isChampion
      ? 'CHAMPION'
      : state.gymBattle.leader.isEliteFour
        ? 'ELITE FOUR'
        : 'GYM';
    document.getElementById('header-stage-badge').textContent =
      `${rolePrefix}: ${state.gymBattle.leader.name.toUpperCase()} (${state.gymBattle.index + 1}/${total})`;
  } else if (state.enemy.isMewtwo) {
    document.getElementById('header-stage-badge').textContent = 'CERULEAN CAVE • BOSS';
  } else if (state.enemy.isLegendaryBird) {
    document.getElementById('header-stage-badge').textContent = state.enemy.locationName || 'LEGENDARY ENCOUNTER';
  } else if (p.inCeruleanCave) {
    document.getElementById('header-stage-badge').textContent = `Cerulean Cave (${p.ceruleanCaveWins || 0}/30)`;
  } else if (p.inMtSilver) {
    document.getElementById('header-stage-badge').textContent = `Mt. Silver (${p.mtSilverWins || 0}/30)`;
  } else {
    document.getElementById('header-stage-badge').textContent = stage.name;
  }
  document.getElementById('pokedex-count').textContent = p.caught.length;
  const totalHealing = Object.values(p.items || {}).reduce((s, n) => s + n, 0) + (p.revives || 0);
  const totalBalls = Object.values(p.pokeballs || {}).reduce((s, n) => s + n, 0);
  document.getElementById('items-count').textContent = totalHealing + totalBalls;

  const arena = document.getElementById('battle-arena');
  arena.classList.remove('stage-grass', 'stage-forest', 'stage-beach', 'stage-cave', 'stage-volcano', 'stage-ice', 'stage-night', 'stage-meadow');
  arena.classList.add(stage.className);

  // Partner HUD
  document.getElementById('player-name').textContent = getDisplayName(partner).toUpperCase();
  document.getElementById('player-shiny-badge').classList.toggle('hidden', !partner.isShiny);
  document.getElementById('player-level').textContent = `Lv.${partner.level}`;
  document.getElementById('player-hp-text').textContent = `${partner.hp}/${partner.maxHp}`;
  const pSpriteEl = document.getElementById('player-sprite');
  pSpriteEl.onerror = () => { pSpriteEl.onerror = null; pSpriteEl.src = backSprite(partner.id, false); };
  pSpriteEl.src = backSprite(partner.id, partner.isShiny);

  const pHpPct = Math.max(0, Math.min(100, (partner.hp / partner.maxHp) * 100));
  const pHpBar = document.getElementById('player-hp-bar');
  pHpBar.style.width = `${pHpPct}%`;
  pHpBar.classList.toggle('yellow', pHpPct <= 50 && pHpPct > 25);
  pHpBar.classList.toggle('red', pHpPct <= 25);

  const expPct = Math.max(0, Math.min(100, (partner.exp / partner.expToNext) * 100));
  document.getElementById('player-exp-bar').style.width = `${expPct}%`;

  // Enemy HUD
  document.getElementById('enemy-name').textContent = state.enemy.name.toUpperCase();
  document.getElementById('enemy-shiny-badge').classList.toggle('hidden', !state.enemy.isShiny);
  document.getElementById('enemy-level').textContent = `Lv.${state.enemy.level}`;
  const eSpriteEl = document.getElementById('enemy-sprite');
  eSpriteEl.onerror = () => { eSpriteEl.onerror = null; eSpriteEl.src = frontSprite(state.enemy.id, false); };
  eSpriteEl.src = frontSprite(state.enemy.id, state.enemy.isShiny);

  const glSprite = document.getElementById('gym-leader-sprite');
  if (state.gymBattle) {
    glSprite.src = GYM_LEADER_SPRITES[state.gymBattle.leader.id] || '';
    glSprite.classList.remove('hidden');
  } else {
    glSprite.classList.add('hidden');
  }
  const eHpPct = Math.max(0, Math.min(100, (state.enemy.hp / state.enemy.maxHp) * 100));
  const eHpBar = document.getElementById('enemy-hp-bar');
  eHpBar.style.width = `${eHpPct}%`;
  eHpBar.classList.toggle('yellow', eHpPct <= 50 && eHpPct > 25);
  eHpBar.classList.toggle('red', eHpPct <= 25);

  // Update Type Advantage / Weakness Badges below each Pokémon's turf mound
  renderBattleMatchupBadges(partner, state.enemy);

  // Streak Badge (appears on new streak >= 2, then fades out smoothly after 5 seconds)
  const streakBadge = document.getElementById('streak-badge');
  if (p.streak >= 2) {
    document.getElementById('streak-count').textContent = p.streak;
    if (state.lastShownStreak !== p.streak) {
      state.lastShownStreak = p.streak;
      clearTimeout(state.streakFadeTimer);
      clearTimeout(state.streakHideTimer);

      streakBadge.classList.remove('hidden', 'anim-pop');
      streakBadge.classList.add('opacity-0');
      void streakBadge.offsetWidth;
      streakBadge.classList.remove('opacity-0');
      streakBadge.classList.add('opacity-100', 'anim-pop');

      state.streakFadeTimer = setTimeout(() => {
        streakBadge.classList.remove('opacity-100', 'anim-pop');
        streakBadge.classList.add('opacity-0');
        state.streakHideTimer = setTimeout(() => {
          streakBadge.classList.add('hidden');
        }, 720);
      }, 5000);
    }
  } else {
    state.lastShownStreak = 0;
    clearTimeout(state.streakFadeTimer);
    clearTimeout(state.streakHideTimer);
    streakBadge.classList.add('hidden', 'opacity-0');
    streakBadge.classList.remove('opacity-100', 'anim-pop');
  }

  // Catch Phase vs Question/Attack Phase UI
  const isCatchReady = !state.gymBattle && state.enemy.hp <= 35;
  const catchRow = document.getElementById('catch-action-row');
  const questionCard = document.getElementById('question-card');
  const catchReadyCard = document.getElementById('catch-ready-card');
  const hintBtn = document.getElementById('btn-toggle-helper');

  if (isCatchReady) {
    let activeBallKey = state.enemy.isMewtwo ? 'master_ball' : (p.selectedBall || 'poke_ball');
    if (!state.enemy.isMewtwo) {
      if (!isBallUnlocked(activeBallKey, p) || (p.pokeballs?.[activeBallKey] || 0) <= 0) {
        if ((p.pokeballs?.poke_ball || 0) > 0) {
          activeBallKey = 'poke_ball';
        } else if (isBallUnlocked('great_ball', p) && (p.pokeballs?.great_ball || 0) > 0) {
          activeBallKey = 'great_ball';
        } else if (isBallUnlocked('ultra_ball', p) && (p.pokeballs?.ultra_ball || 0) > 0) {
          activeBallKey = 'ultra_ball';
        } else {
          activeBallKey = 'poke_ball';
        }
        p.selectedBall = activeBallKey;
      }
    }

    const evalInfo = evaluatePokeball(activeBallKey, state.enemy, p);
    const qtyCount = state.enemy.isMewtwo ? 1 : (p.pokeballs?.[activeBallKey] || 0);
    const outOfBalls = !state.enemy.isMewtwo && qtyCount <= 0;

    questionCard.classList.add('hidden');
    hintBtn.classList.add('hidden');
    catchReadyCard.classList.remove('hidden');
    catchRow.classList.remove('hidden');

    document.getElementById('catch-selected-ball-img').src = evalInfo.def.img;
    document.getElementById('catch-selected-ball-name').textContent = state.enemy.isMewtwo
      ? `${evalInfo.def.name} (x1)`
      : `${evalInfo.def.name} (x${qtyCount})`;
    document.getElementById('catch-selected-ball-rate').textContent = `${evalInfo.chancePct}% Catch (${evalInfo.def.displayRate})`;
    document.getElementById('catch-selected-ball-desc').textContent = outOfBalls
      ? 'No Poké Balls left! Tap Skip or answer more math questions to earn Poké Balls.'
      : evalInfo.def.ruleText;

    const throwBtn = document.getElementById('btn-throw-ball');
    throwBtn.disabled = outOfBalls;
    throwBtn.classList.toggle('opacity-50', outOfBalls);
    throwBtn.classList.toggle('cursor-not-allowed', outOfBalls);

    document.getElementById('catch-btn-ball-img').src = evalInfo.def.img;
    document.getElementById('catch-btn-label').textContent = state.enemy.isMewtwo
      ? 'THROW MASTER BALL!'
      : outOfBalls
        ? 'NO BALLS LEFT'
        : `CATCH! (${evalInfo.chancePct}%)`;

    document.getElementById('btn-change-ball').classList.toggle('hidden', Boolean(state.enemy.isMewtwo));
  } else {
    questionCard.classList.remove('hidden');
    hintBtn.classList.remove('hidden');
    catchReadyCard.classList.add('hidden');
    catchRow.classList.add('hidden');
  }

  renderInputMode();
}

function renderBattleMatchupBadges(partner, enemy) {
  const playerTagEl = document.getElementById('player-matchup-tag');
  const enemyTagEl = document.getElementById('enemy-matchup-tag');
  if (!playerTagEl || !enemyTagEl || !partner || !enemy) return;

  const playerTypes = POKEMON_TYPES[partner.id] || ['normal'];
  const enemyTypes = POKEMON_TYPES[enemy.id] || ['normal'];

  // Find which of the attacker's own types are super-effective against the defender
  const playerSuperEffectiveTypes = playerTypes.filter(t => getAttackEffectiveness(t, enemy.id) > 1.05);
  const enemySuperEffectiveTypes = enemyTypes.filter(t => getAttackEffectiveness(t, partner.id) > 1.05);

  const renderOfficialTypeIcon = (typeKey) => {
    const st = TYPE_BADGE_STYLES[typeKey] || TYPE_BADGE_STYLES.normal;
    const iconUrl = OFFICIAL_TYPE_ICONS[typeKey];
    if (iconUrl) {
      return `<span class="inline-flex items-center justify-center w-4 h-4 rounded-full p-0.5 shrink-0 shadow-sm border border-white/40" style="background-color:${st.bg}" title="${st.label}"><img src="${iconUrl}" alt="${st.label}" class="w-full h-full object-contain" onerror="this.parentElement.replaceWith(document.createTextNode('${st.icon}'))" /></span>`;
    }
    return `<span title="${st.label}">${st.icon}</span>`;
  };

  const buildSideBadges = (hasAdvantage, superEffectiveAgainstThisDefender) => {
    const pills = [];
    if (hasAdvantage) {
      pills.push(`<span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-400 border border-amber-700 text-black text-[10px] sm:text-[11px] font-extrabold shadow-md tracking-wide">ADVANTAGE</span>`);
    }
    if (superEffectiveAgainstThisDefender.length > 0) {
      const iconsHtml = superEffectiveAgainstThisDefender
        .map(typeKey => renderOfficialTypeIcon(typeKey))
        .join('');
      pills.push(`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-600/95 border border-rose-200 text-white text-[10px] sm:text-[11px] font-extrabold shadow-md tracking-wide">${iconsHtml}<span>WEAKNESS</span></span>`);
    }
    return pills.length ? `<div class="flex flex-wrap items-center justify-center gap-1">${pills.join('')}</div>` : '';
  };

  // Player gets ADVANTAGE if player has a super-effective type vs enemy;
  // Player gets WEAKNESS (with enemy's super-effective type icon) only if enemy has a super-effective type vs player.
  const playerHtml = buildSideBadges(playerSuperEffectiveTypes.length > 0, enemySuperEffectiveTypes);
  const enemyHtml = buildSideBadges(enemySuperEffectiveTypes.length > 0, playerSuperEffectiveTypes);

  if (playerHtml) {
    playerTagEl.innerHTML = playerHtml;
    playerTagEl.classList.remove('hidden');
  } else {
    playerTagEl.classList.add('hidden');
  }

  if (enemyHtml) {
    enemyTagEl.innerHTML = enemyHtml;
    enemyTagEl.classList.remove('hidden');
  } else {
    enemyTagEl.classList.add('hidden');
  }
}

function buildAnalogClockSvg(hour, mins, options = {}) {
  const {
    sizeClass = 'w-44 h-44 sm:w-48 sm:h-48',
    addHours = 0,
    animateSweep = false
  } = options;

  const startHourAngle = (((hour % 12) + (mins || 0) / 60) * 30) - 90;
  const deltaDeg = (addHours || 0) * 30;
  const minAngle = ((mins || 0) * 6) - 90;
  const hRad = startHourAngle * (Math.PI / 180);
  const mRad = minAngle * (Math.PI / 180);
  const hx = 100 + Math.cos(hRad) * 44;
  const hy = 100 + Math.sin(hRad) * 44;
  const mx = 100 + Math.cos(mRad) * 66;
  const my = 100 + Math.sin(mRad) * 66;

  let sweepOverlay = '';
  if (deltaDeg > 0) {
    const endHourAngle = startHourAngle + deltaDeg;
    const arcR = 31;
    const arcX1 = 100 + Math.cos(startHourAngle * Math.PI / 180) * arcR;
    const arcY1 = 100 + Math.sin(startHourAngle * Math.PI / 180) * arcR;
    const arcX2 = 100 + Math.cos(endHourAngle * Math.PI / 180) * arcR;
    const arcY2 = 100 + Math.sin(endHourAngle * Math.PI / 180) * arcR;
    sweepOverlay = `
      <!-- Faint dashed starting hour hand -->
      <line x1="100" y1="100" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#f87171" stroke-opacity="0.32" stroke-width="4" stroke-dasharray="3 3" stroke-linecap="round"/>
      <!-- Curved sweep path showing +hours -->
      <path d="M ${arcX1.toFixed(1)} ${arcY1.toFixed(1)} A ${arcR} ${arcR} 0 0 1 ${arcX2.toFixed(1)} ${arcY2.toFixed(1)}"
            fill="none" stroke="#facc15" stroke-width="2.5" stroke-linecap="round" class="nl-hop-path" style="animation-delay:0.25s" />
    `;
  }

  let ticksAndNums = '';
  for (let i = 1; i <= 12; i++) {
    const ang = (i * 30 - 90) * (Math.PI / 180);
    const nx = 100 + Math.cos(ang) * 62;
    const ny = 100 + Math.sin(ang) * 62 + 4;
    const mxOut = 100 + Math.cos(ang) * 90;
    const myOut = 100 + Math.sin(ang) * 90 + 3;
    const minLabel = i === 12 ? ':00' : ':' + String(i * 5).padStart(2, '0');
    ticksAndNums += `
      <text x="${mxOut.toFixed(1)}" y="${myOut.toFixed(1)}" text-anchor="middle" fill="#60a5fa" font-size="8.5" font-weight="bold">${minLabel}</text>
      <text x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="bold">${i}</text>
    `;
  }

  // Minute tick dots around the dial so Grade 3-5 exact minutes (e.g., 3:17) are also readable
  let minuteDots = '';
  for (let m = 0; m < 60; m++) {
    if (m % 5 === 0) continue;
    const mAng = (m * 6 - 90) * (Math.PI / 180);
    const dx = 100 + Math.cos(mAng) * 72;
    const dy = 100 + Math.sin(mAng) * 72;
    minuteDots += `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="1" fill="#64748b" />`;
  }

  const hourHandHtml = animateSweep && deltaDeg > 0
    ? `<g class="clock-hour-sweep" style="--hour-delta-deg: ${deltaDeg}deg;">
         <line x1="100" y1="100" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#f87171" stroke-width="5.5" stroke-linecap="round"/>
       </g>`
    : `<line x1="100" y1="100" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#f87171" stroke-width="5.5" stroke-linecap="round"/>`;

  return `
    <svg viewBox="0 0 200 200" class="${sizeClass}">
      <circle cx="100" cy="100" r="76" fill="#131c2e" stroke="#64748b" stroke-width="3"/>
      ${minuteDots}
      ${ticksAndNums}
      ${sweepOverlay}
      <!-- Minute hand -->
      <line x1="100" y1="100" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round"/>
      <!-- Short red hour hand -->
      ${hourHandHtml}
      <circle cx="100" cy="100" r="5" fill="#facc15"/>
    </svg>
  `;
}

function renderQuestion() {
  const q = state.currentQ;
  const p = getActiveProfile();
  if (!q || !p) return;

  document.getElementById('question-tag').textContent = q.conceptLabel;
  document.getElementById('question-text').textContent = q.promptText;

  const qVis = document.getElementById('question-visual');
  if (qVis) {
    if (q.helperData && q.helperData.type === 'clock' && q.helperData.mode === 'read') {
      qVis.innerHTML = buildAnalogClockSvg(q.helperData.hour, q.helperData.mins, {
        sizeClass: 'w-32 h-32 sm:w-36 sm:h-36 drop-shadow-sm',
        addHours: 0,
        animateSweep: false
      });
      qVis.classList.remove('hidden');
    } else {
      qVis.innerHTML = '';
      qVis.classList.add('hidden');
    }
  }

  const isCatchReady = !state.gymBattle && state.enemy.hp <= 35;
  if (p.settings.helperMode === 'always' && !isCatchReady) {
    openHintModal();
  }
  renderInputMode();
}

/* ---------------------------------------------------------------------
   HINT MODAL: VISUAL STEP-BY-STEP ILLUSTRATIONS & TWO-STEP REVEAL
   --------------------------------------------------------------------- */
function getHintMathInfo(q) {
  const h = q.helperData;
  if (q.concept === 'joining') {
    const isMultiDigit = h.a >= 10 || h.b >= 10 || h.total >= 10;
    const isLarge = h.total > 20 || h.a >= 20 || h.b >= 20;
    return {
      mode: 'add',
      a: h.a,
      b: h.b,
      ans: q.answer,
      isDoubleDigit: isMultiDigit,
      subtitle: isLarge
        ? `Start at ${h.a} and jump forward +${h.b} using place-value hops!`
        : `Start at ${h.a} and hop forward ${h.b} time${h.b === 1 ? '' : 's'}!`
    };
  }
  if (q.concept === 'separating') {
    const sub = Math.abs(h.jump);
    const isMultiDigit = h.start >= 10 || sub >= 10;
    const isLarge = h.start > 20 || sub >= 20;
    return {
      mode: 'sub',
      a: h.start,
      b: sub,
      ans: q.answer,
      isDoubleDigit: isMultiDigit,
      subtitle: isLarge
        ? `Start at ${h.start} and jump backward −${sub} using place-value hops!`
        : `Start at ${h.start} and hop backward ${sub} time${sub === 1 ? '' : 's'}!`
    };
  }
  if (q.concept === 'partPartWhole' && !h.isCompare) {
    const isMultiDigit = h.partA >= 10 || h.whole >= 10;
    const isLarge = h.whole > 20;
    return {
      mode: 'missing',
      a: h.partA,
      b: h.partB,
      whole: h.whole,
      ans: q.answer,
      isDoubleDigit: isMultiDigit,
      subtitle: isLarge
        ? `Start at ${h.partA} and jump up to ${h.whole}!`
        : `Start at ${h.partA} and count up to ${h.whole}!`
    };
  }
  if (q.concept === 'comparison' || h.isCompare) {
    const isMultiDigit = h.whole >= 10 || h.partA >= 10;
    const isLarge = h.whole > 20;
    return {
      mode: 'sub',
      a: h.whole,
      b: h.partA,
      ans: q.answer,
      isDoubleDigit: isMultiDigit,
      subtitle: isLarge
        ? `Start at ${h.whole} and jump back −${h.partA} to find the difference!`
        : `Compare ${h.whole} and ${h.partA} — hop back from ${h.whole} by ${h.partA}!`
    };
  }
  return { mode: q.concept, isDoubleDigit: false };
}

function openHintModal() {
  const q = state.currentQ;
  const p = getActiveProfile();
  if (!q) return;

  if (p && p.stats && !state.hintCountedForCurrentQ) {
    p.stats.hintsUsed = (p.stats.hintsUsed || 0) + 1;
    const sess = ensureActiveSession(p);
    if (sess) {
      sess.hints = (sess.hints || 0) + 1;
      sess.lastActiveAt = Date.now();
    }
    state.hintCountedForCurrentQ = true;
    saveData();
  }

  const eqTitle = document.getElementById('hint-modal-question');
  const storySub = document.getElementById('hint-modal-story-sub');
  eqTitle.textContent = q.equationText || q.promptText;
  if (q.equationText && q.promptText !== q.equationText) {
    storySub.textContent = q.promptText;
    storySub.classList.remove('hidden');
  } else {
    storySub.classList.add('hidden');
  }

  const triedBadge = document.getElementById('hint-tried-badge');
  if (state.mistakeCount >= 1 && state.lastWrongAnswer !== null && state.lastWrongAnswer !== undefined) {
    triedBadge.textContent = `You tried ${state.lastWrongAnswer}`;
    triedBadge.classList.remove('hidden');
  } else {
    triedBadge.classList.add('hidden');
  }

  const tabsWrap = document.getElementById('hint-method-tabs');
  const instruction = document.getElementById('hint-modal-instruction');
  const visualStage = document.getElementById('hint-visual-stage');
  const visualHelpersEnabled = !p || p.settings.visualHelpers !== false;

  if (!visualHelpersEnabled) {
    tabsWrap.classList.add('hidden');
    visualStage.classList.add('hidden');
    if (q.concept === 'time') {
      if (q.helperData.mode === 'read') {
        instruction.textContent = 'Look at the short red hand for the hour, and the long blue hand for the minutes.';
      } else {
        const mm = String(q.helperData.mins || 0).padStart(2, '0');
        instruction.textContent = `Start at ${q.helperData.hour}:${mm} and add ${q.helperData.addHours} hour${q.helperData.addHours === 1 ? '' : 's'}.`;
      }
    } else if (q.concept === 'money') {
      instruction.textContent = 'Add the coin values together (Quarter = 25¢, Dime = 10¢, Nickel = 5¢).';
    } else if (q.concept === 'fractions') {
      instruction.textContent = 'Divide the whole into equal parts indicated by the bottom number (denominator).';
    } else if (q.concept === 'multiplication' || q.concept === 'division') {
      instruction.textContent = q.concept === 'multiplication'
        ? 'Add equal groups together to find the total.'
        : 'Split the total into equal groups to find how many are in each group.';
    } else {
      const info = getHintMathInfo(q);
      instruction.textContent = info.subtitle;
    }
  } else {
    visualStage.classList.remove('hidden');
    if (q.concept === 'clock' || q.concept === 'time') {
      tabsWrap.classList.add('hidden');
      if (q.helperData.mode === 'read') {
        instruction.textContent = 'Read the short red hour hand first, then count the minutes on the outer blue ring!';
      } else {
        const mm = String(q.helperData.mins || 0).padStart(2, '0');
        instruction.textContent = `Start at ${q.helperData.hour}:${mm}, then move the short red hour hand forward ${q.helperData.addHours} hour${q.helperData.addHours === 1 ? '' : 's'}!`;
      }
    } else if (q.concept === 'money') {
      tabsWrap.classList.add('hidden');
      instruction.textContent = 'Count the big coins first, then add the smaller coins!';
    } else if (q.concept === 'fractions') {
      tabsWrap.classList.add('hidden');
      const h = q.helperData;
      if (h.mode === 'share') {
        instruction.textContent = `Split ${h.whole} into ${h.denom} equal groups and count ${h.num} group${h.num === 1 ? '' : 's'}!`;
      } else if (h.mode === 'compare') {
        instruction.textContent = 'More equal slices means each slice is smaller!';
      } else if (h.mode === 'equiv') {
        instruction.textContent = 'Look at how the same shaded bar splits into smaller equal pieces!';
      } else {
        instruction.textContent = 'Keep the bottom number (denominator) the same and add the top pieces!';
      }
    } else if (q.concept === 'multiplication' || q.concept === 'division') {
      tabsWrap.classList.add('hidden');
      const h = q.helperData;
      instruction.textContent = h.op === '×'
        ? `Count ${h.groups} equal groups of ${h.perGroup}!`
        : `Share ${h.total} equally into ${h.groups} groups!`;
    } else {
      tabsWrap.classList.remove('hidden');
      const info = getHintMathInfo(q);
      instruction.textContent = info.subtitle;
      const midTab = document.getElementById('hint-tab-middle');
      if (midTab) {
        midTab.innerHTML = info.isDoubleDigit
          ? '<span>🧱</span><span>Base-10 Blocks</span>'
          : '<span>🟦</span><span>Ten Frame</span>';
      }
      state.hintMethod = 'tenframe';
    }
  }

  updateHintActionControls();
  updateHintTabsUI();
  if (visualHelpersEnabled) {
    renderHintVisual();
  }
  document.getElementById('modal-hint').classList.remove('hidden');
}

function updateHintActionControls() {
  const q = state.currentQ;
  const p = getActiveProfile();
  const showAnsBtn = document.getElementById('btn-hint-show-answer');
  const revealBox = document.getElementById('hint-answer-box');
  const revealVal = document.getElementById('hint-answer-value');
  const encBox = document.getElementById('hint-encourage-banner');
  const readyLabel = document.getElementById('btn-hint-ready-label');

  if (!q) return;
  revealVal.textContent = q.answer;
  const showMode = (p && p.settings && p.settings.showAnswerMode) ? p.settings.showAnswerMode : 'after1';
  const canShowAnswer = showMode === 'always' || (showMode === 'after1' && state.mistakeCount >= 2);

  if (canShowAnswer) {
    showAnsBtn.classList.remove('hidden');
    if (state.answerRevealed) {
      showAnsBtn.innerHTML = '<span>🙈</span><span>Hide Answer</span>';
      revealBox.classList.remove('hidden');
      encBox.classList.add('hidden');
      readyLabel.textContent = 'Try It Now!';
    } else {
      showAnsBtn.innerHTML = '<span>💡</span><span>Show Answer</span>';
      revealBox.classList.add('hidden');
      encBox.classList.add('hidden');
      readyLabel.textContent = "I'm Ready to Try!";
    }
  } else {
    showAnsBtn.classList.add('hidden');
    revealBox.classList.add('hidden');
    encBox.classList.remove('hidden');
    readyLabel.textContent = "I'm Ready to Try!";
  }
}

function updateHintTabsUI() {
  document.querySelectorAll('.hint-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.method === state.hintMethod);
  });
}

function renderHintVisual() {
  const stage = document.getElementById('hint-visual-stage');
  const q = state.currentQ;
  if (!stage || !q) return;
  stage.innerHTML = '';

  if (q.concept === 'time') {
    const h = q.helperData;
    const isReadMode = h.mode === 'read';
    const clockSvg = buildAnalogClockSvg(h.hour, h.mins, {
      sizeClass: 'w-44 h-44 sm:w-48 sm:h-48',
      addHours: isReadMode ? 0 : (h.addHours || 1),
      animateSweep: !isReadMode
    });

    const pillHtml = state.answerRevealed
      ? `<span class="px-3 py-0.5 rounded-lg bg-[#103829] border border-[#22c55e] text-[#4ade80] font-extrabold tracking-wider">${q.answer}</span>`
      : `<span class="px-2.5 py-0.5 rounded-lg bg-[#3b3014] border border-[#ca8a04] text-[#facc15] font-extrabold tracking-wider">?:??</span>`;

    const hourLegend = isReadMode
      ? `Short = Hour (${h.hour})`
      : `Short = Hour (+${h.addHours})`;
    const minValPad = String(h.mins || 0).padStart(2, '0');
    const minLegend = isReadMode
      ? `Long = Minutes (:${minValPad})`
      : `Long = Minutes`;
    const footerLabel = isReadMode ? 'Time shown:' : 'New time:';

    stage.innerHTML = `
      <div class="flex flex-col items-center gap-2 anim-slide-up">
        ${clockSvg}
        <div class="flex items-center gap-4 text-xs font-bold">
          <span class="flex items-center gap-1.5 text-[#f87171]"><span class="w-3 h-1.5 rounded-full bg-[#f87171] inline-block"></span>${hourLegend}</span>
          <span class="flex items-center gap-1.5 text-[#38bdf8]"><span class="w-3 h-1.5 rounded-full bg-[#38bdf8] inline-block"></span>${minLegend}</span>
        </div>
        <div class="text-sm font-extrabold text-white mt-0.5">
          ${footerLabel} ${pillHtml}
        </div>
      </div>
    `;
    return;
  }

  if (q.concept === 'money') {
    const h = q.helperData;
    const wrap = document.createElement('div');
    wrap.className = 'flex flex-col items-center gap-3 w-full';
    const coinsRow = document.createElement('div');
    coinsRow.className = 'flex flex-wrap items-center justify-center gap-2.5';

    let delay = 0;
    const addCoin = (label, sub, cls) => {
      const c = document.createElement('div');
      c.style.animationDelay = `${delay * 90}ms`;
      c.className = `tf-dot aspect-square shrink-0 flex flex-col items-center justify-center rounded-full border-2 shadow-md font-extrabold leading-tight ${cls}`;
      c.innerHTML = `<span>${label}</span><span class="text-[9px] opacity-85">${sub}</span>`;
      coinsRow.appendChild(c);
      delay++;
    };

    for (let i = 0; i < (h.quarters || 0); i++) addCoin('25¢', 'Quarter', 'w-16 h-16 bg-slate-200 border-slate-500 text-slate-900 text-sm');
    for (let i = 0; i < (h.dimes || 0); i++) addCoin('10¢', 'Dime', 'w-12 h-12 bg-slate-300 border-slate-500 text-slate-900 text-[11px]');
    for (let i = 0; i < (h.nickels || 0); i++) addCoin('5¢', 'Nickel', 'w-14 h-14 bg-zinc-300 border-zinc-500 text-zinc-900 text-xs');

    wrap.appendChild(coinsRow);
    const ansDisplay = state.answerRevealed ? `${q.answer}¢` : '?¢';
    const caption = document.createElement('p');
    caption.className = 'text-sm font-bold text-white text-center';
    caption.innerHTML = `Count all the coins together = <span class="text-[#facc15] font-extrabold">${ansDisplay}</span>`;
    wrap.appendChild(caption);
    stage.appendChild(wrap);
    return;
  }

  if (q.concept === 'fractions') {
    const h = q.helperData;
    const ansText = state.answerRevealed ? String(q.answer) : '?';
    if (h.mode === 'share') {
      const perGroup = h.whole / h.denom;
      let groupsHtml = '';
      for (let g = 0; g < h.denom; g++) {
        const isHighlighted = g < h.num;
        let dots = '';
        for (let d = 0; d < Math.min(perGroup, 12); d++) {
          dots += `<span class="w-3 h-3 rounded-full ${isHighlighted ? 'bg-amber-300 shadow-[0_0_6px_rgba(253,224,71,0.7)]' : 'bg-sky-400/70'} inline-block"></span>`;
        }
        groupsHtml += `
          <div class="rounded-xl p-2.5 border-2 ${isHighlighted ? 'bg-amber-500/15 border-amber-400' : 'bg-[#121b2c] border-[#2b3f5e]'} flex flex-col items-center gap-1.5">
            <div class="text-[10px] font-extrabold ${isHighlighted ? 'text-amber-300' : 'text-slate-400'}">Group ${g + 1}</div>
            <div class="flex flex-wrap justify-center gap-1 max-w-[76px]">${dots}</div>
            <div class="text-xs font-extrabold text-white">${perGroup}</div>
          </div>
        `;
      }
      stage.innerHTML = `
        <div class="w-full flex flex-col items-center gap-3 anim-slide-up">
          <div class="flex flex-wrap justify-center gap-2 w-full">${groupsHtml}</div>
          <p class="text-xs sm:text-sm font-bold text-white text-center">
            ${h.num}/${h.denom} of ${h.whole} = <span class="text-[#facc15] font-extrabold">${ansText}</span>
          </p>
        </div>
      `;
    } else if (h.mode === 'compare') {
      const buildBar = (denom, label, colorCls) => {
        let segs = '';
        for (let i = 0; i < denom; i++) {
          segs += `<div class="flex-1 h-8 border-r last:border-r-0 border-slate-700 ${i === 0 ? colorCls : 'bg-[#121b2c]'}"></div>`;
        }
        return `
          <div class="w-full">
            <div class="text-xs font-extrabold text-slate-200 mb-1">${label}</div>
            <div class="w-full flex rounded-lg overflow-hidden border-2 border-slate-500">${segs}</div>
          </div>
        `;
      };
      stage.innerHTML = `
        <div class="w-full flex flex-col gap-3 anim-slide-up">
          ${buildBar(h.d1, h.f1, 'bg-amber-400')}
          ${buildBar(h.d2, h.f2, 'bg-sky-400')}
          <p class="text-xs sm:text-sm font-bold text-white text-center">
            Larger shaded piece = <span class="text-[#facc15] font-extrabold">${ansText}</span>
          </p>
        </div>
      `;
    } else if (h.mode === 'equiv') {
      const buildBar = (num, denom, label, colorCls) => {
        let segs = '';
        for (let i = 0; i < denom; i++) {
          segs += `<div class="flex-1 h-8 border-r last:border-r-0 border-slate-700 ${i < num ? colorCls : 'bg-[#121b2c]'}"></div>`;
        }
        return `
          <div class="w-full">
            <div class="text-xs font-extrabold text-slate-200 mb-1">${label}</div>
            <div class="w-full flex rounded-lg overflow-hidden border-2 border-slate-500">${segs}</div>
          </div>
        `;
      };
      stage.innerHTML = `
        <div class="w-full flex flex-col gap-3 anim-slide-up">
          ${buildBar(h.baseN, h.baseD, `${h.baseN}/${h.baseD}`, 'bg-sky-400')}
          ${buildBar(h.eqN, h.eqD, `${state.answerRevealed ? h.eqN : '?'}/${h.eqD}`, 'bg-emerald-400')}
          <p class="text-xs sm:text-sm font-bold text-white text-center">
            Same shaded length: ${h.baseN}/${h.baseD} = <span class="text-[#facc15] font-extrabold">${ansText}</span>
          </p>
        </div>
      `;
    } else {
      let segs = '';
      for (let i = 0; i < h.denom; i++) {
        const cls = i < h.n1 ? 'bg-sky-400' : i < h.n1 + h.n2 ? 'bg-amber-400' : 'bg-[#121b2c]';
        segs += `<div class="flex-1 h-9 border-r last:border-r-0 border-slate-700 ${cls}"></div>`;
      }
      stage.innerHTML = `
        <div class="w-full flex flex-col items-center gap-3 anim-slide-up">
          <div class="w-full flex rounded-xl overflow-hidden border-2 border-slate-500">${segs}</div>
          <div class="flex items-center gap-4 text-xs font-bold">
            <span class="text-sky-300">■ ${h.n1}/${h.denom}</span>
            <span class="text-amber-300">■ ${h.n2}/${h.denom}</span>
          </div>
          <p class="text-xs sm:text-sm font-bold text-white text-center">
            ${h.n1}/${h.denom} + ${h.n2}/${h.denom} = <span class="text-[#facc15] font-extrabold">${ansText}</span>
          </p>
        </div>
      `;
    }
    return;
  }

  if (q.concept === 'multiplication' || q.concept === 'division') {
    const h = q.helperData;
    const ansText = state.answerRevealed ? String(q.answer) : '?';
    let groupsHtml = '';
    const displayGroups = Math.min(h.groups, 8);
    for (let g = 0; g < displayGroups; g++) {
      let dots = '';
      for (let d = 0; d < Math.min(h.perGroup, 12); d++) {
        dots += `<span class="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block"></span>`;
      }
      groupsHtml += `
        <div class="rounded-xl p-2 bg-[#121b2c] border border-[#2b3f5e] flex flex-col items-center gap-1">
          <div class="flex flex-wrap justify-center gap-1 max-w-[64px]">${dots}</div>
          <span class="text-[10px] font-extrabold text-slate-300">${h.op === '÷' && !state.answerRevealed ? '?' : h.perGroup}</span>
        </div>
      `;
    }
    stage.innerHTML = `
      <div class="w-full flex flex-col items-center gap-2.5 anim-slide-up">
        <div class="flex flex-wrap justify-center gap-2 w-full">${groupsHtml}</div>
        <p class="text-xs sm:text-sm font-bold text-white text-center">
          ${h.op === '×'
            ? `${h.groups} groups of ${h.perGroup} = <span class="text-[#facc15] font-extrabold">${ansText}</span>`
            : `${h.total} split into ${h.groups} equal groups = <span class="text-[#facc15] font-extrabold">${ansText}</span> each`}
        </p>
      </div>
    `;
    return;
  }

  const info = getHintMathInfo(q);

  if (state.hintMethod === 'tenframe') {
    if (info.isDoubleDigit) {
      renderBase10BlocksView(stage, info);
    } else {
      renderTenFrameView(stage, info);
    }
  } else if (state.hintMethod === 'numberline') {
    renderNumberLineView(stage, info);
  } else {
    renderStackedView(stage, info);
  }
}

function renderBase10BlocksView(stage, info) {
  const a = info.a;
  const b = info.b;
  const isSub = info.mode === 'sub';
  const opSign = isSub ? '−' : '+';

  const decompose = (n) => ({
    thousands: Math.floor(n / 1000),
    hundreds: Math.floor((n % 1000) / 100),
    tens: Math.floor((n % 100) / 10),
    ones: n % 10
  });

  const da = decompose(a);
  const db = decompose(b);
  const hasLargePlace = a >= 100 || b >= 100;

  const formatPlaceSummary = (d) => {
    const parts = [];
    if (d.thousands > 0) parts.push(`${d.thousands}k`);
    if (d.hundreds > 0) parts.push(`${d.hundreds} hundred${d.hundreds === 1 ? '' : 's'}`);
    if (d.tens > 0 || (d.thousands === 0 && d.hundreds === 0)) parts.push(`${d.tens} ten${d.tens === 1 ? '' : 's'}`);
    parts.push(`${d.ones} one${d.ones === 1 ? '' : 's'}`);
    return parts.join(', ');
  };

  const buildPlaceGroup = (count, maxIcons, itemHtml, badgeColor) => {
    if (count <= 0) return '';
    const shown = Math.min(count, maxIcons);
    let icons = '';
    for (let i = 0; i < shown; i++) {
      icons += itemHtml(i);
    }
    const overflowBadge = count > maxIcons
      ? `<span class="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-600 text-[10px] font-extrabold ${badgeColor}">×${count}</span>`
      : '';
    return `<div class="flex flex-wrap items-end justify-center gap-1">${icons}${overflowBadge}</div>`;
  };

  const buildBlocksHtml = (d, isSecondCard) => {
    let delayIdx = 0;
    const sections = [];

    // Thousands cubes (1,000)
    if (d.thousands > 0) {
      const thCls = isSecondCard ? (isSub ? 'b10-thousand tf-dot-removed' : 'b10-thousand-yellow') : 'b10-thousand';
      sections.push(buildPlaceGroup(d.thousands, 3, () => {
        const html = `<div style="animation-delay:${(delayIdx++) * 65}ms" class="tf-dot ${thCls}" title="1,000"></div>`;
        return html;
      }, 'text-purple-300'));
    }

    // Hundreds flats (100)
    if (d.hundreds > 0) {
      const hCls = isSecondCard ? (isSub ? 'b10-flat tf-dot-removed' : 'b10-flat-yellow') : 'b10-flat';
      sections.push(buildPlaceGroup(d.hundreds, 4, () => {
        const html = `<div style="animation-delay:${(delayIdx++) * 65}ms" class="tf-dot ${hCls}" title="100"></div>`;
        return html;
      }, 'text-emerald-300'));
    }

    // Tens rods (10)
    if (d.tens > 0) {
      const rCls = isSecondCard ? (isSub ? 'b10-rod tf-dot-removed' : 'b10-rod-yellow') : 'b10-rod';
      sections.push(buildPlaceGroup(d.tens, hasLargePlace ? 5 : 9, () => {
        const html = `<div style="animation-delay:${(delayIdx++) * 55}ms" class="tf-dot ${rCls}" title="10"></div>`;
        return html;
      }, 'text-sky-300'));
    }

    // Ones cubes (1)
    if (d.ones > 0) {
      const cCls = isSecondCard ? (isSub ? 'b10-cube tf-dot-removed' : 'b10-cube-yellow') : 'b10-cube';
      let cubesHtml = `<div class="grid grid-cols-3 gap-1 items-end shrink-0">`;
      for (let o = 0; o < d.ones; o++) {
        cubesHtml += `<div style="animation-delay:${(delayIdx++) * 45}ms" class="tf-dot ${cCls}" title="1"></div>`;
      }
      cubesHtml += `</div>`;
      sections.push(cubesHtml);
    }

    return `
      <div class="flex flex-wrap items-end justify-center gap-2 min-h-[58px] my-1.5 overflow-hidden w-full">
        ${sections.join('')}
      </div>
    `;
  };

  let bannerMsg = '';
  if (!isSub && da.ones + db.ones >= 10) {
    bannerMsg = `✨ Ones: ${da.ones} + ${db.ones} = ${da.ones + db.ones}. Trade 10 ones for 1 ten rod!`;
  } else if (!isSub && da.tens + db.tens >= 10) {
    bannerMsg = `✨ Tens: ${da.tens} + ${db.tens} = ${da.tens + db.tens}. Trade 10 tens for 1 hundred flat!`;
  } else if (isSub && da.ones < db.ones) {
    bannerMsg = `✨ Trade 1 ten rod for 10 ones so you can subtract ${db.ones}!`;
  } else if (isSub && da.tens < db.tens) {
    bannerMsg = `✨ Trade 1 hundred flat for 10 ten rods so you can subtract ${db.tens} tens!`;
  } else if (isSub) {
    bannerMsg = `✨ Subtract each place value: ${formatPlaceSummary(db)}!`;
  } else {
    const sumD = decompose(a + b);
    bannerMsg = `✨ Combine the blocks to get ${formatPlaceSummary(sumD)}!`;
  }

  const eqLeft = info.mode === 'missing' ? `${a} + ? = ${info.whole}` : `${a} ${opSign} ${b} =`;
  const ansPill = state.answerRevealed
    ? `<span class="px-2.5 py-0.5 rounded-lg bg-[#103829] border border-[#22c55e] text-[#4ade80] font-extrabold">${info.ans}</span>`
    : `<span class="px-2.5 py-0.5 rounded-lg bg-[#3b3014] border border-[#ca8a04] text-[#facc15] font-extrabold">?</span>`;

  const legendHtml = hasLargePlace
    ? `<div class="flex flex-wrap items-center justify-center gap-3 text-[10px] font-bold text-slate-300">
         ${(da.thousands > 0 || db.thousands > 0) ? `<span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-purple-400 inline-block"></span>1,000 Cube</span>` : ''}
         <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-emerald-400 inline-block"></span>100 Flat</span>
         <span class="flex items-center gap-1"><span class="w-1.5 h-3 rounded-full bg-sky-400 inline-block"></span>10 Rod</span>
         <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-sm bg-sky-300 inline-block"></span>1 Cube</span>
       </div>`
    : '';

  stage.innerHTML = `
    <div class="w-full flex flex-col items-center gap-2">
      ${legendHtml}
      <div class="grid grid-cols-2 gap-2 w-full">
        <div class="bg-[#131d2f] border border-[#25456b] rounded-2xl p-2 sm:p-2.5 text-center flex flex-col justify-between min-w-0 overflow-hidden">
          <div class="text-xs sm:text-sm font-extrabold text-[#38bdf8]">${a}</div>
          ${buildBlocksHtml(da, false)}
          <div class="text-[10px] sm:text-[11px] font-semibold text-slate-300 leading-tight">${formatPlaceSummary(da)}</div>
        </div>
        <div class="bg-[#131d2f] border ${isSub ? 'border-[#7f1d1d]' : 'border-[#6b561c]'} rounded-2xl p-2 sm:p-2.5 text-center flex flex-col justify-between min-w-0 overflow-hidden">
          <div class="text-xs sm:text-sm font-extrabold ${isSub ? 'text-[#f87171]' : 'text-[#facc15]'}">${opSign} ${b}</div>
          ${buildBlocksHtml(db, true)}
          <div class="text-[10px] sm:text-[11px] font-semibold text-slate-300 leading-tight">${formatPlaceSummary(db)}</div>
        </div>
      </div>
      <div class="w-full rounded-xl bg-[#271b47] border border-[#6d28d9] px-3 py-2 text-center text-xs sm:text-sm font-bold text-purple-100 anim-slide-up">
        ${bannerMsg}
      </div>
      <div class="text-sm sm:text-base font-extrabold text-white mt-0.5">
        ${info.mode === 'missing'
          ? `${a} + ${ansPill} = ${info.whole}`
          : `${eqLeft} ${ansPill}`}
      </div>
    </div>
  `;
}

function renderTenFrameView(stage, info) {
  const wrap = document.createElement('div');
  wrap.className = 'flex flex-col items-center gap-2.5 w-full';

  let totalNeeded = 10;
  if (info.mode === 'add') totalNeeded = info.a + info.b;
  else if (info.mode === 'missing') totalNeeded = info.whole;
  else totalNeeded = info.a;

  const frameCount = totalNeeded > 10 ? 2 : 1;
  const framesRow = document.createElement('div');
  framesRow.className = frameCount > 1 ? 'flex flex-col gap-2 items-center' : 'flex justify-center';

  let cellIdx = 0;
  const bridgeNeeded = (info.mode === 'add' && info.a < 10 && info.a + info.b > 10) ? (10 - info.a) : 0;

  for (let f = 0; f < frameCount; f++) {
    const frame = document.createElement('div');
    frame.className = 'dark-ten-frame';
    for (let c = 0; c < 10; c++) {
      const cell = document.createElement('div');
      cell.className = 'dark-tf-cell';

      let dotClass = '';
      let animDelay = cellIdx * 55;

      if (info.mode === 'add') {
        if (cellIdx < info.a) {
          dotClass = 'tf-dot tf-dot-blue';
        } else if (cellIdx < info.a + info.b) {
          if (bridgeNeeded > 0 && cellIdx < 10) {
            dotClass = 'tf-dot tf-dot-gold tf-dot-gold-pulse';
          } else {
            dotClass = 'tf-dot tf-dot-green';
          }
        }
      } else if (info.mode === 'missing') {
        if (cellIdx < info.a) {
          dotClass = 'tf-dot tf-dot-blue';
        } else if (cellIdx < info.whole) {
          dotClass = 'tf-dot tf-dot-gold tf-dot-gold-pulse';
        }
      } else {
        const remain = Math.max(0, info.a - info.b);
        if (cellIdx < remain) {
          dotClass = 'tf-dot tf-dot-blue';
        } else if (cellIdx < info.a) {
          dotClass = 'tf-dot tf-dot-removed';
        }
      }

      if (dotClass) {
        const dot = document.createElement('div');
        dot.className = dotClass;
        dot.style.animationDelay = `${animDelay}ms`;
        cell.appendChild(dot);
      }

      frame.appendChild(cell);
      cellIdx++;
    }
    framesRow.appendChild(frame);
  }

  wrap.appendChild(framesRow);

  const ansWord = state.answerRevealed ? String(info.ans) : '?';
  const caption = document.createElement('p');
  caption.className = 'text-xs sm:text-sm font-bold text-white text-center px-2 mt-0.5';
  if (info.mode === 'add') {
    if (bridgeNeeded > 0) {
      const rest = info.b - bridgeNeeded;
      caption.textContent = `Make a 10 first: ${info.a} + ${bridgeNeeded} = 10, plus ${rest} more = ${ansWord}`;
    } else {
      caption.textContent = `Count ${info.a} blue + ${info.b} green dots = ${ansWord}`;
    }
  } else if (info.mode === 'missing') {
    caption.textContent = `${info.a} blue dots + ${ansWord} gold dots = ${info.whole} in all!`;
  } else {
    caption.textContent = `Start with ${info.a}, cross out ${info.b} — count what's left: ${ansWord}`;
  }
  wrap.appendChild(caption);
  stage.appendChild(wrap);
}

function renderNumberLineView(stage, info) {
  const startNum = info.a;
  const hops = info.b;
  const endNum = info.mode === 'sub' ? info.ans : (info.mode === 'missing' ? info.whole : info.ans);
  const dir = info.mode === 'sub' ? -1 : 1;
  const span = Math.abs(endNum - startNum);

  // Use an Open Number Line with place-value jumps (+100s, +10s, +1s) whenever span > 15 or numbers > 25
  if (span > 15 || Math.max(startNum, endNum) > 25) {
    const absDelta = Math.abs(endNum - startNum);
    const thousands = Math.floor(absDelta / 1000);
    const hundreds = Math.floor((absDelta % 1000) / 100);
    const tens = Math.floor((absDelta % 100) / 10);
    const ones = absDelta % 10;

    const jumpSteps = [];
    if (thousands > 0) jumpSteps.push(thousands * 1000);
    if (hundreds > 0) jumpSteps.push(hundreds * 100);
    if (tens > 0) jumpSteps.push(tens * 10);
    if (ones > 0) jumpSteps.push(ones);
    if (jumpSteps.length === 0) jumpSteps.push(0);

    // Build ordered nodes from left (smaller) to right (larger)
    const points = [{ val: startNum, kind: 'start' }];
    let cur = startNum;
    jumpSteps.forEach((stepAmt, idx) => {
      cur += dir * stepAmt;
      const isFinal = idx === jumpSteps.length - 1;
      points.push({
        val: cur,
        kind: isFinal ? 'end' : 'mid',
        jumpLabel: `${dir > 0 ? '+' : '−'}${stepAmt}`
      });
    });

    const ordered = dir > 0 ? points : [...points].reverse();
    const nPts = ordered.length;
    const width = 380;
    const height = 124;
    const padX = 36;
    const stepX = nPts > 1 ? (width - padX * 2) / (nPts - 1) : 100;
    const lineY = 82;

    const posByVal = new Map();
    ordered.forEach((pt, i) => {
      posByVal.set(pt.val, padX + i * stepX);
    });

    let svg = `<svg viewBox="0 0 ${width} ${height}" class="w-full max-w-full overflow-visible">`;
    svg += `<line x1="${padX - 14}" y1="${lineY}" x2="${width - padX + 14}" y2="${lineY}" stroke="#475569" stroke-width="3" stroke-linecap="round"/>`;

    // Draw place-value hop arcs in chronological order
    const arcColor = dir > 0 ? '#38bdf8' : '#f87171';
    for (let i = 0; i < points.length - 1; i++) {
      const fromPt = points[i];
      const toPt = points[i + 1];
      const x1 = posByVal.get(fromPt.val);
      const x2 = posByVal.get(toPt.val);
      const midX = (x1 + x2) / 2;
      const peakY = 24;
      const delay = (i * 0.25).toFixed(2);
      svg += `
        <path d="M ${x1} ${lineY - 7} Q ${midX} ${peakY} ${x2} ${lineY - 7}"
              fill="none" stroke="${arcColor}" stroke-width="2.8" stroke-linecap="round"
              class="nl-hop-path" style="animation-delay:${delay}s" />
        <rect x="${midX - 24}" y="${peakY - 12}" width="48" height="16" rx="6" fill="#0f172a" stroke="${arcColor}" stroke-width="1.2"
              class="anim-slide-up" style="animation-delay:${delay}s" />
        <text x="${midX}" y="${peakY - 1}" text-anchor="middle" fill="${arcColor}" font-size="10.5" font-weight="bold"
              class="anim-slide-up" style="animation-delay:${delay}s">${toPt.jumpLabel}</text>
      `;
    }

    // Draw node ticks & labels
    ordered.forEach((pt) => {
      const x = posByVal.get(pt.val);
      const isStart = pt.kind === 'start';
      const isEnd = pt.kind === 'end';
      const showTarget = isEnd && state.answerRevealed;
      const dotFill = isStart ? '#facc15' : showTarget ? '#34d399' : isEnd ? '#f59e0b' : '#94a3b8';
      const textFill = isStart ? '#facc15' : showTarget ? '#34d399' : isEnd ? '#facc15' : '#e2e8f0';
      const label = (isEnd && !state.answerRevealed) ? '?' : pt.val;

      svg += `
        <line x1="${x}" y1="${lineY - 6}" x2="${x}" y2="${lineY + 6}" stroke="#64748b" stroke-width="2.2"/>
        <circle cx="${x}" cy="${lineY}" r="${isStart || isEnd ? 5.5 : 4}" fill="${dotFill}"/>
        <text x="${x}" y="${lineY + 22}" text-anchor="middle" fill="${textFill}" font-size="12" font-weight="bold">${label}</text>
      `;
    });

    svg += `</svg>`;

    const ansText = state.answerRevealed ? String(info.ans) : '?';
    const jumpBreakdown = jumpSteps.map(s => `${dir > 0 ? '+' : '−'}${s}`).join(', ');
    const summary = info.mode === 'sub'
      ? `Start at ${startNum}, jump back (${jumpBreakdown}) → Lands on ${ansText}`
      : `Start at ${startNum}, jump forward (${jumpBreakdown}) → Lands on ${ansText}`;

    stage.innerHTML = `
      <div class="w-full flex flex-col items-center gap-1.5">
        ${svg}
        <p class="text-xs sm:text-sm font-bold text-white text-center">${summary}</p>
      </div>
    `;
    return;
  }

  // Unit-hop number line for small spans (<= 15)
  const minTick = Math.max(0, Math.min(startNum, endNum) - 1);
  const maxTick = Math.max(10, startNum, endNum);
  const count = maxTick - minTick + 1;

  const width = Math.max(320, count * 30);
  const height = 118;
  const padX = 20;
  const stepX = count > 1 ? (width - padX * 2) / (count - 1) : 30;
  const lineY = 78;

  let svg = `<svg viewBox="0 0 ${width} ${height}" class="w-full max-w-full overflow-visible">`;
  svg += `<line x1="${padX - 6}" y1="${lineY}" x2="${width - padX + 6}" y2="${lineY}" stroke="#475569" stroke-width="3" stroke-linecap="round"/>`;

  for (let h = 0; h < hops; h++) {
    const fromVal = startNum + h * dir;
    const toVal = fromVal + dir;
    const x1 = padX + (fromVal - minTick) * stepX;
    const x2 = padX + (toVal - minTick) * stepX;
    const midX = (x1 + x2) / 2;
    const peakY = 26;
    const arcColor = dir > 0 ? '#38bdf8' : '#f87171';
    const delay = (h * 0.14).toFixed(2);
    svg += `
      <path d="M ${x1} ${lineY - 6} Q ${midX} ${peakY} ${x2} ${lineY - 6}"
            fill="none" stroke="${arcColor}" stroke-width="2.5" stroke-linecap="round"
            class="nl-hop-path" style="animation-delay:${delay}s" />
      <text x="${midX}" y="${peakY - 4}" text-anchor="middle" fill="${arcColor}" font-size="9.5" font-weight="bold"
            class="anim-slide-up" style="animation-delay:${delay}s">${dir > 0 ? '+1' : '-1'}</text>
    `;
  }

  for (let n = minTick; n <= maxTick; n++) {
    const x = padX + (n - minTick) * stepX;
    const isStart = n === startNum;
    const isEnd = n === endNum;
    const showTarget = isEnd && state.answerRevealed;
    const dotFill = isStart ? '#facc15' : showTarget ? '#34d399' : '#94a3b8';
    const textFill = isStart ? '#facc15' : showTarget ? '#34d399' : '#e2e8f0';
    const label = (isEnd && !state.answerRevealed) ? '?' : n;
    svg += `
      <line x1="${x}" y1="${lineY - 5}" x2="${x}" y2="${lineY + 5}" stroke="#64748b" stroke-width="2"/>
      <circle cx="${x}" cy="${lineY}" r="${isStart || isEnd ? 5 : 3}" fill="${dotFill}"/>
      <text x="${x}" y="${lineY + 20}" text-anchor="middle" fill="${textFill}" font-size="11" font-weight="bold">${label}</text>
    `;
  }
  svg += `</svg>`;

  const ansText = state.answerRevealed ? String(info.ans) : '?';
  const summary = info.mode === 'sub'
    ? `Start at ${startNum}, hop back ${hops} → Lands on ${ansText}`
    : `Start at ${startNum}, hop forward ${hops} → Lands on ${ansText}`;

  stage.innerHTML = `
    <div class="w-full flex flex-col items-center gap-1">
      ${svg}
      <p class="text-xs sm:text-sm font-bold text-white text-center">${summary}</p>
    </div>
  `;
}

function renderStackedView(stage, info) {
  const topNum = info.mode === 'missing' ? info.whole : info.a;
  const botNum = info.mode === 'missing' ? info.a : info.b;
  const isAdd = info.mode === 'add';
  const opSign = isAdd ? '+' : '−';
  const maxVal = Math.max(topNum, botNum, info.ans);
  const numCols = Math.max(1, String(maxVal).length);

  // Single-digit vertical alignment
  if (numCols === 1) {
    const ansBox = state.answerRevealed
      ? `<span class="inline-flex items-center justify-center w-9 h-10 rounded-xl bg-[#103829] border-2 border-[#22c55e] text-[#4ade80] font-extrabold text-xl">${info.ans}</span>`
      : `<span class="inline-flex items-center justify-center w-9 h-10 rounded-xl bg-[#3b3014] border-2 border-[#ca8a04] text-[#facc15] font-extrabold text-xl">?</span>`;

    stage.innerHTML = `
      <div class="flex flex-col items-center gap-2 anim-slide-up">
        <div class="bg-[#121b2c] border border-[#2a3b57] rounded-2xl px-7 py-4 shadow-inner">
          <div class="grid grid-cols-2 gap-3 text-center">
            <div></div>
            <div class="text-[11px] font-extrabold tracking-wider text-[#38bdf8] uppercase">ONES</div>

            <div></div>
            <div class="text-2xl font-extrabold text-white">${topNum}</div>

            <div class="text-xl font-extrabold text-[#38bdf8] text-right pr-1">${opSign}</div>
            <div class="text-2xl font-extrabold text-white">${botNum}</div>

            <div class="col-span-2 border-t-2 border-slate-500 my-1"></div>

            <div></div>
            <div class="flex justify-center">${ansBox}</div>
          </div>
        </div>
        <p class="text-xs sm:text-sm font-bold text-white text-center">
          ${info.mode === 'missing'
            ? `Count up from ${botNum} to reach ${topNum}!`
            : `Line up the Ones place: ${topNum} ${opSign} ${botNum} = ${state.answerRevealed ? info.ans : '?'}`}
        </p>
      </div>
    `;
    return;
  }

  // Dynamic N-column (2, 3, 4, or 5 digits) place-value computation from right (Ones) to left
  const placeMetaAll = [
    { key: 'ones', label: 'ONES', shortLabel: 'ONES', textCls: 'text-[#38bdf8]', ringCls: 'ring-sky-400 bg-sky-500/15', borderCls: 'border-[#38bdf8]', badgeCls: 'bg-[#16324f] text-[#38bdf8]', cardBgCls: 'bg-[#131e31] hover:bg-[#1a2942]' },
    { key: 'tens', label: 'TENS', shortLabel: 'TENS', textCls: 'text-[#f87171]', ringCls: 'ring-rose-400 bg-rose-500/15', borderCls: 'border-[#f87171]', badgeCls: 'bg-[#3f1822] text-[#fca5a5]', cardBgCls: 'bg-[#26141c] hover:bg-[#331a25]' },
    { key: 'hundreds', label: 'HUNDREDS', shortLabel: '100s', textCls: 'text-[#34d399]', ringCls: 'ring-emerald-400 bg-emerald-500/15', borderCls: 'border-[#34d399]', badgeCls: 'bg-[#11382b] text-[#6ee7b7]', cardBgCls: 'bg-[#102620] hover:bg-[#16362d]' },
    { key: 'thousands', label: 'THOUSANDS', shortLabel: '1000s', textCls: 'text-[#c084fc]', ringCls: 'ring-purple-400 bg-purple-500/15', borderCls: 'border-[#c084fc]', badgeCls: 'bg-[#3b1866] text-[#e9d5ff]', cardBgCls: 'bg-[#201436] hover:bg-[#2b1b47]' },
    { key: 'tenthousands', label: '10-THOUS', shortLabel: '10Ks', textCls: 'text-[#fbbf24]', ringCls: 'ring-amber-400 bg-amber-500/15', borderCls: 'border-[#fbbf24]', badgeCls: 'bg-[#452c0f] text-[#fde68a]', cardBgCls: 'bg-[#291c0d] hover:bg-[#382612]' }
  ];

  // Build arrays indexed 0 = Ones, 1 = Tens, 2 = Hundreds, etc.
  const topDigits = [];
  const botDigits = [];
  const ansDigits = [];
  for (let p = 0; p < numCols; p++) {
    const div = Math.pow(10, p);
    topDigits.push(topNum >= div || p === 0 ? Math.floor((topNum / div) % 10) : null);
    botDigits.push(botNum >= div || p === 0 ? Math.floor((botNum / div) % 10) : null);
    ansDigits.push(info.ans >= div || p === 0 ? Math.floor((info.ans / div) % 10) : null);
  }

  // Compute carry / borrow per column from right to left
  const carryInto = new Array(numCols).fill(0);
  const effectiveTop = [...topDigits].map(d => d || 0);
  const borrowedFrom = new Array(numCols).fill(false);
  const resultDigits = new Array(numCols).fill(0);
  const stepDescriptions = [];

  for (let p = 0; p < numCols; p++) {
    const meta = placeMetaAll[p] || placeMetaAll[placeMetaAll.length - 1];
    const tVal = effectiveTop[p];
    const bVal = botDigits[p] || 0;

    if (isAdd) {
      const cIn = carryInto[p];
      const colSum = tVal + bVal + cIn;
      const writeDigit = colSum % 10;
      const carryOut = Math.floor(colSum / 10);
      resultDigits[p] = writeDigit;
      if (carryOut > 0 && p + 1 < numCols) {
        carryInto[p + 1] = carryOut;
      }

      const exprParts = [`${tVal}`, `${bVal}`];
      if (cIn > 0) exprParts.push(`${cIn} (carry)`);
      if (carryOut > 0 && p + 1 < numCols) {
        const nextMeta = placeMetaAll[p + 1];
        stepDescriptions.push({
          key: meta.key,
          label: meta.label,
          badgeCls: meta.badgeCls,
          borderCls: meta.borderCls,
          cardBgCls: meta.cardBgCls,
          text: `${exprParts.join(' + ')} = ${colSum} → write ${writeDigit}, carry ${carryOut} to ${nextMeta ? nextMeta.label : 'next'}`
        });
      } else {
        stepDescriptions.push({
          key: meta.key,
          label: meta.label,
          badgeCls: meta.badgeCls,
          borderCls: meta.borderCls,
          cardBgCls: meta.cardBgCls,
          text: `${exprParts.join(' + ')} = ${state.answerRevealed || p < numCols - 1 ? colSum : '?'}`
        });
      }
    } else {
      let curTop = effectiveTop[p];
      let didBorrow = false;
      if (curTop < bVal && p + 1 < numCols) {
        // Borrow from next non-zero column to the left
        let k = p + 1;
        while (k < numCols && effectiveTop[k] === 0) {
          effectiveTop[k] = 9;
          borrowedFrom[k] = true;
          k++;
        }
        if (k < numCols) {
          effectiveTop[k] -= 1;
          borrowedFrom[k] = true;
        }
        curTop += 10;
        didBorrow = true;
      }
      const diff = curTop - bVal;
      resultDigits[p] = diff;

      if (didBorrow) {
        stepDescriptions.push({
          key: meta.key,
          label: meta.label,
          badgeCls: meta.badgeCls,
          borderCls: meta.borderCls,
          cardBgCls: meta.cardBgCls,
          text: `Borrow 10: ${curTop} − ${bVal} = ${diff}`
        });
      } else {
        const borrowNote = borrowedFrom[p] ? ' (after borrow)' : '';
        stepDescriptions.push({
          key: meta.key,
          label: meta.label,
          badgeCls: meta.badgeCls,
          borderCls: meta.borderCls,
          cardBgCls: meta.cardBgCls,
          text: `${curTop}${borrowNote} − ${bVal} = ${state.answerRevealed || p < numCols - 1 ? diff : '?'}`
        });
      }
    }
  }

  // Render columns from left (highest place value, index numCols - 1) to right (Ones, index 0)
  const colIndices = [];
  for (let p = numCols - 1; p >= 0; p--) colIndices.push(p);

  const spot = state.stackedSpotCol;
  const hasAnyCarry = isAdd && carryInto.some(c => c > 0);
  const gridColsClass = `grid-cols-${numCols + 1}`;
  const headerFontSize = numCols >= 4 ? 'text-[9px]' : 'text-[10px] sm:text-[11px]';
  const digitFontSize = numCols >= 4 ? 'text-xl sm:text-2xl' : 'text-2xl';
  const boxSizeCls = numCols >= 4 ? 'w-7 h-9 text-lg' : 'w-8 h-9 sm:w-9 sm:h-10 text-lg sm:text-xl';

  const headerCells = colIndices.map(p => {
    const meta = placeMetaAll[p];
    const lbl = numCols >= 3 ? meta.shortLabel : meta.label;
    return `<div class="${headerFontSize} font-extrabold tracking-wider ${meta.textCls} uppercase">${lbl}</div>`;
  }).join('');

  const carryCells = hasAnyCarry ? `
    <div class="text-xs font-extrabold text-indigo-300 text-right pr-1">+</div>
    ${colIndices.map(p => {
      const c = carryInto[p];
      return `<div class="flex justify-center">${c > 0
        ? `<span class="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-indigo-500 text-white text-[11px] font-extrabold flex items-center justify-center shadow-[0_0_8px_rgba(99,102,241,0.7)]">${c}</span>`
        : ''}</div>`;
    }).join('')}
  ` : '';

  const topCells = colIndices.map(p => {
    const meta = placeMetaAll[p];
    const glow = spot === meta.key ? `ring-2 ${meta.ringCls} rounded-lg px-1` : 'px-1';
    const d = topDigits[p];
    return `<div class="${digitFontSize} font-extrabold ${meta.textCls} ${glow}">${d === null ? '' : d}</div>`;
  }).join('');

  const botCells = colIndices.map(p => {
    const meta = placeMetaAll[p];
    const glow = spot === meta.key ? `ring-2 ${meta.ringCls} rounded-lg px-1` : 'px-1';
    const d = botDigits[p];
    return `<div class="${digitFontSize} font-extrabold ${meta.textCls} ${glow}">${d === null ? '' : d}</div>`;
  }).join('');

  const ansCells = colIndices.map(p => {
    const meta = placeMetaAll[p];
    const glow = spot === meta.key ? `ring-2 ${meta.ringCls} rounded-lg px-1` : 'px-1';
    const isLeadingCol = p === numCols - 1;
    const digitShown = ansDigits[p] === null ? '' : ansDigits[p];

    if (state.answerRevealed) {
      return `<div class="flex justify-center ${glow}"><span class="inline-flex items-center justify-center ${boxSizeCls} rounded-xl bg-[#103829] border-2 border-[#22c55e] text-[#4ade80] font-extrabold">${digitShown}</span></div>`;
    }
    if (isLeadingCol) {
      return `<div class="flex justify-center ${glow}"><span class="inline-flex items-center justify-center ${boxSizeCls} rounded-xl bg-[#3b3014] border-2 border-[#ca8a04] text-[#facc15] font-extrabold">?</span></div>`;
    }
    return `<div class="flex justify-center ${glow}"><span class="inline-flex items-center justify-center ${boxSizeCls} rounded-xl text-white font-extrabold">${resultDigits[p]}</span></div>`;
  }).join('');

  const stepsHtml = stepDescriptions.map((st, idx) => {
    const isActive = spot === st.key;
    return `
      <button type="button" data-spot="${st.key}" class="stacked-step-btn w-full text-left rounded-xl ${st.cardBgCls} border ${isActive ? st.borderCls : 'border-[#2b3f5e]'} px-3 py-1.5 sm:py-2 flex items-center gap-2 transition cursor-pointer">
        <span class="shrink-0 px-2 py-0.5 rounded-md ${st.badgeCls} text-[10px] font-extrabold tracking-wider">STEP ${idx + 1} • ${st.label}</span>
        <span class="text-xs sm:text-sm font-bold text-white leading-snug">${st.text}</span>
      </button>
    `;
  }).join('');

  stage.innerHTML = `
    <div class="w-full flex flex-col items-center gap-2.5 anim-slide-up">
      <div class="bg-[#121b2c] border border-[#2a3b57] rounded-2xl px-4 sm:px-6 py-3 shadow-inner">
        <div class="grid ${gridColsClass} gap-1.5 sm:gap-2 items-center text-center">
          <div></div>
          ${headerCells}

          ${carryCells}

          <div></div>
          ${topCells}

          <div class="text-xl font-extrabold text-[#38bdf8] text-right pr-1">${opSign}</div>
          ${botCells}

          <div class="col-span-${numCols + 1} border-t-2 border-slate-500 my-1"></div>

          <div></div>
          ${ansCells}
        </div>
      </div>

      <div class="w-full flex flex-col gap-1.5">
        ${stepsHtml}
      </div>
      <p class="text-[11px] font-semibold text-slate-400">Tap any step to spotlight its column</p>
    </div>
  `;

  stage.querySelectorAll('.stacked-step-btn').forEach(btn => {
    btn.onclick = () => {
      sfx.click();
      const col = btn.dataset.spot;
      state.stackedSpotCol = (state.stackedSpotCol === col) ? null : col;
      renderHintVisual();
    };
  });
}

function renderInputMode() {
  const p = getActiveProfile();
  const q = state.currentQ;
  const movesGrid = document.getElementById('moves-grid');
  const numpadWrap = document.getElementById('numpad-container');

  if (!p || !q) return;

  const isCatchReady = !state.gymBattle && state.enemy.hp <= 35;
  if (isCatchReady) {
    movesGrid.classList.add('hidden');
    numpadWrap.classList.add('hidden');
    numpadWrap.classList.remove('flex');
    return;
  }

  if (p.settings.inputMode === 'numpad') {
    movesGrid.classList.add('hidden');
    numpadWrap.classList.remove('hidden');
    numpadWrap.classList.add('flex');
    document.getElementById('numpad-display').textContent = state.numpadValue || '?';
  } else {
    numpadWrap.classList.add('hidden');
    numpadWrap.classList.remove('flex');
    movesGrid.classList.remove('hidden');
    movesGrid.innerHTML = '';

    const partner = getActivePokemon(p);
    const moveList = partner ? getMovesForSpecies(partner.id) : MOVE_NAMES_DEFAULT;
    q.choices.forEach((choice, idx) => {
      const moveName = moveList[idx] || 'ATTACK';
      const btn = document.createElement('button');
      btn.className = 'move-btn p-2.5 sm:p-3 flex flex-col items-start justify-center text-left';
      btn.innerHTML = `
        <span class="font-pixel text-[8px] sm:text-[9px] text-slate-500 mb-1">${moveName}</span>
        <span class="font-pixel text-sm sm:text-base text-[#2b3440]">${choice}</span>
      `;
      btn.onclick = () => submitAnswer(choice, moveName);
      movesGrid.appendChild(btn);
    });
  }
}

