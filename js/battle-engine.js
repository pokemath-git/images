/* =====================================================================
   6. BATTLE LOOP, DAMAGE, TRAINER EXP, BALL DROPS, GYM, CHAMPION & MEWTWO
   ===================================================================== */
const BURNED_TOWER_BEASTS = [
  { id: 243, name: 'Raikou',  type: 'electric', level: 50, catchLevel: 60, requiredBadge: 'chuck', badgeLabel: 'Storm Badge' },
  { id: 245, name: 'Suicune', type: 'water',    level: 50, catchLevel: 60, requiredBadge: 'pryce', badgeLabel: 'Glacier Badge' },
  { id: 244, name: 'Entei',   type: 'fire',     level: 50, catchLevel: 60, requiredBadge: 'clair', badgeLabel: 'Rising Badge' }
];

function openBurnedTowerApproachModal(p) {
  const stageBox = document.getElementById('gym-approach-stage');
  const bgImg = document.getElementById('gym-approach-bg-img');
  const scrimEl = document.getElementById('gym-approach-scrim');
  const lineupEl = document.getElementById('gym-approach-lineup');
  const fallbackEl = document.getElementById('gym-approach-fallback');
  const typeBadgeEl = document.getElementById('gym-approach-type-badge');
  const titleEl = document.getElementById('gym-approach-title');

  state.pendingGymChallenge = {
    reason: 'Burned Tower Awakening!',
    challenger: { isBurnedTowerEvent: true }
  };

  document.getElementById('gym-approach-actions').classList.remove('hidden');
  document.getElementById('gym-victory-actions').classList.add('hidden');

  const typeStyle = TYPE_BADGE_STYLES.fire || TYPE_BADGE_STYLES.normal;
  typeBadgeEl.textContent = 'LEGENDARY BEASTS • JOHTO';
  typeBadgeEl.style.backgroundColor = typeStyle.bg;
  typeBadgeEl.style.borderColor = typeStyle.border;
  typeBadgeEl.style.color = typeStyle.text;

  stageBox.style.background = 'linear-gradient(180deg, #1e1b4b 0%, #4c1d95 52%, #7c2d12 100%)';

  const mortyMeta = JOHTO_GYM_LEADERS.find(g => g.id === 'morty');
  if (mortyMeta && mortyMeta.cityImg) {
    bgImg.onload = () => {
      bgImg.classList.remove('hidden');
      scrimEl.classList.remove('hidden');
    };
    bgImg.onerror = () => {
      bgImg.classList.add('hidden');
      scrimEl.classList.add('hidden');
    };
    bgImg.src = mortyMeta.cityImg;
  } else {
    bgImg.classList.add('hidden');
    scrimEl.classList.add('hidden');
  }

  titleEl.textContent = 'Ecruteak Burned Tower';
  lineupEl.innerHTML = '';
  fallbackEl.classList.add('hidden');
  fallbackEl.classList.remove('flex');

  BURNED_TOWER_BEASTS.forEach((beast, idx) => {
    const wrap = document.createElement('div');
    wrap.style.zIndex = String(15 + idx);
    wrap.style.marginLeft = '-12px';
    wrap.style.marginRight = '-12px';
    wrap.className = 'shrink-0 flex items-end justify-center pb-1 select-none';
    wrap.innerHTML = `
      <img src="${frontSprite(beast.id)}" alt="${beast.name}" title="${beast.name} (Lv.${beast.level})"
           style="height: ${idx === 1 ? 124 : 112}px; width: auto;"
           class="pixelated object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)] anim-float" />
    `;
    lineupEl.appendChild(wrap);
  });

  document.getElementById('gym-approach-msg').textContent =
    'Smoke rises from the Burned Tower in Ecruteak City! Raikou, Suicune, and Entei awaken! Step inside to confront them?';
  document.getElementById('modal-gym-approach').classList.remove('hidden');
}

function startBurnedTowerSequence(p) {
  state.pendingGymChallenge = null;
  state.gymBattle = null;
  p.pendingBurnedTower = false;
  p.burnedTowerVisited = true;
  if (!Array.isArray(p.roamingBeasts)) p.roamingBeasts = [];

  const towerStageIdx = STAGES.findIndex(s => s.id === 'johto_volcano');
  const ecruteakStageIdx = STAGES.findIndex(s => s.region === 'Johto');
  if (towerStageIdx >= 0) p.stageIndex = towerStageIdx;
  else if (ecruteakStageIdx >= 0) p.stageIndex = ecruteakStageIdx;

  state.burnedTowerQueue = BURNED_TOWER_BEASTS.map(b => ({ ...b }));
  saveData();
  spawnNextBurnedTowerBeast(p);
}

function spawnNextBurnedTowerBeast(p) {
  if (!Array.isArray(state.burnedTowerQueue) || state.burnedTowerQueue.length === 0) {
    state.burnedTowerQueue = null;
    saveData();
    setNarration('🌪️ Raikou, Suicune, and Entei fled across Johto! Earn the Storm, Glacier, and Rising Badges to track them down at Lv.60!', 'blue');
    spawnWildPokemon();
    return;
  }

  const nextBeast = state.burnedTowerQueue[0];
  const eSprite = document.getElementById('enemy-sprite');
  if (eSprite) {
    eSprite.classList.remove('anim-flee');
    eSprite.classList.add('anim-float');
    eSprite.style.opacity = '1';
  }
  state.busy = false;
  state.enemy = {
    id: nextBeast.id,
    name: nextBeast.name,
    level: nextBeast.level,
    hp: 100,
    maxHp: 100,
    isShiny: false,
    isBurnedTowerFlee: true
  };
  sfx.levelUp();
  setNarration(`🔥 A wild Lv.50 ${nextBeast.name} leaped out in the Burned Tower! Battle it to weaken it, then throw a Poké Ball!`, 'blue');
  renderAll();
  nextQuestion();
}

function handleBurnedTowerBeastFlee(p) {
  const eSprite = document.getElementById('enemy-sprite');
  const currentBeast = state.burnedTowerQueue && state.burnedTowerQueue.length > 0
    ? state.burnedTowerQueue.shift()
    : { id: state.enemy.id, name: state.enemy.name, catchLevel: 60 };

  if (!Array.isArray(p.roamingBeasts)) p.roamingBeasts = [];
  if (!p.roamingBeasts.some(b => b.id === currentBeast.id)) {
    p.roamingBeasts.push({
      id: currentBeast.id,
      name: currentBeast.name,
      level: 60,
      caught: false
    });
  }
  saveData();

  state.busy = true;
  sfx.flee();
  if (eSprite) {
    eSprite.classList.remove('anim-float', 'anim-flee');
    void eSprite.offsetWidth;
    eSprite.classList.add('anim-flee');
  }
  setNarration(`💨 Lv.50 ${currentBeast.name} roared and fled into the Johto wilderness!`, 'amber');

  setTimeout(() => {
    if (eSprite) {
      eSprite.classList.remove('anim-flee');
      eSprite.classList.add('anim-float');
      eSprite.style.opacity = '1';
    }
    state.busy = false;
    spawnNextBurnedTowerBeast(p);
  }, 1350);
}

function openMtSilverIntroModal(p) {
  const iconEl = document.getElementById('region-clear-icon');
  const imgWrap = document.getElementById('region-clear-img-wrap');
  const imgEl = document.getElementById('region-clear-img');
  const titleEl = document.getElementById('region-clear-title');
  const textEl = document.getElementById('region-clear-text');
  const summaryEl = document.getElementById('region-clear-summary');

  iconEl.classList.add('hidden');
  imgWrap.classList.remove('hidden');
  imgEl.src = MT_SILVER_IMG;
  imgEl.alt = 'Mt. Silver Snowy Summit';

  titleEl.textContent = 'THE SUMMIT OF MT. SILVER';
  textEl.textContent =
    'A steep, blizzard-swept trail opens up toward the freezing peak of Mt. Silver! Rumor speaks of a silent, legendary Trainer waiting at the very top. Defeat 30 fierce mountain Pokémon along the climb to reach the summit!';
  summaryEl.classList.add('hidden');
  summaryEl.innerHTML = '';

  document.getElementById('region-clear-kanto-choices').classList.add('hidden');
  document.getElementById('region-clear-mtsilver-choices').classList.remove('hidden');
  document.getElementById('region-clear-ending-choices').classList.add('hidden');
  document.getElementById('btn-region-clear-ok').classList.add('hidden');
  document.getElementById('modal-region-clear').classList.remove('hidden');
}

function openJourneyEndingModal(p) {
  const iconEl = document.getElementById('region-clear-icon');
  const imgWrap = document.getElementById('region-clear-img-wrap');
  const imgEl = document.getElementById('region-clear-img');
  const titleEl = document.getElementById('region-clear-title');
  const textEl = document.getElementById('region-clear-text');
  const summaryEl = document.getElementById('region-clear-summary');

  const uniqueCaught = new Set((p.caught || []).map(c => c.id)).size;
  const totalBadges = (p.badges || []).length;
  const totalAnswered = p.stats?.totalAnswered || 0;
  const totalCorrect = p.stats?.totalCorrect || 0;
  const accPct = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 100;
  const trainerLv = p.trainerLevel || 1;
  const trainerName = p.name || 'Trainer';

  iconEl.classList.add('hidden');
  imgWrap.classList.remove('hidden');
  imgEl.src = ENDING_IMG;
  imgEl.alt = 'Pokémon Journey Ending';

  titleEl.textContent = 'LEGEND OF MT. SILVER!';
  textEl.textContent =
    `Standing atop the snowy peak of Mt. Silver, ${trainerName} defeated Pokémon Trainer Red! From your very first math battle in Kanto to conquering Johto and the summit's greatest challenge, your determination and brainpower shone through every step of the way.`;

  summaryEl.innerHTML = `
    <div class="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 mb-1">✨ Journey Highlights</div>
    <div>🏅 <b>Trainer Level:</b> Lv.${trainerLv} • <b>Badges Earned:</b> ${totalBadges}/16</div>
    <div>📖 <b>Pokédex Progress:</b> ${uniqueCaught} / ${TOTAL_DEX_SPECIES} species discovered</div>
    <div>🧮 <b>Math Mastery:</b> ${totalCorrect} problems solved (${accPct}% accuracy)</div>
    <div class="text-xs text-slate-600 pt-1">Continue exploring Kanto &amp; Johto to encounter unseen Pokémon and complete your Pokédex, or start a brand-new adventure!</div>
  `;
  summaryEl.classList.remove('hidden');

  document.getElementById('region-clear-kanto-choices').classList.add('hidden');
  document.getElementById('region-clear-mtsilver-choices').classList.add('hidden');
  document.getElementById('region-clear-ending-choices').classList.remove('hidden');
  document.getElementById('btn-region-clear-ok').classList.add('hidden');
  document.getElementById('modal-region-clear').classList.remove('hidden');
}

function recordEncounteredSpecies(p, speciesId) {
  if (!p || !speciesId) return;
  if (!Array.isArray(p.encounteredSpecies)) p.encounteredSpecies = [];
  if (!p.encounteredSpecies.includes(speciesId)) {
    p.encounteredSpecies.push(speciesId);
  }
}

function setNarration(msg, tone = 'normal') {
  const el = document.getElementById('narration-text');
  el.textContent = msg;
  el.classList.remove('text-[#2b3440]', 'text-emerald-700', 'text-amber-700', 'text-sky-700');
  el.classList.add(
    tone === 'emerald' ? 'text-emerald-700' :
    tone === 'amber' ? 'text-amber-700' :
    tone === 'blue' ? 'text-sky-700' : 'text-[#2b3440]'
  );
}

function showRewardDropBanner(itemsText) {
  const badge = document.getElementById('reward-drop-badge');
  if (!badge) return;
  clearTimeout(state.rewardFadeTimer);
  clearTimeout(state.rewardHideTimer);

  badge.textContent = `🎁 Found ${itemsText}`;
  badge.classList.remove('hidden', 'anim-pop', 'anim-pop-centered');
  badge.classList.add('opacity-0');
  void badge.offsetWidth;
  badge.classList.remove('opacity-0');
  badge.classList.add('opacity-100', 'anim-pop-centered');

  state.rewardFadeTimer = setTimeout(() => {
    badge.classList.remove('opacity-100', 'anim-pop-centered');
    badge.classList.add('opacity-0');
    state.rewardHideTimer = setTimeout(() => {
      badge.classList.add('hidden');
    }, 520);
  }, 5000);
}

function recordSkillAttempt(p, q, chosenVal, isCorrect) {
  if (!p || !p.stats || !q) return;
  if (!p.stats.skillBreakdown) p.stats.skillBreakdown = {};
  const cat = q.skillCategory || 'addition';
  const sub = q.skillSubcategory || q.conceptLabel || 'General Practice';

  if (!p.stats.skillBreakdown[cat]) {
    p.stats.skillBreakdown[cat] = { right: 0, total: 0, subs: {} };
  }
  const catNode = p.stats.skillBreakdown[cat];
  catNode.total++;
  if (isCorrect) catNode.right++;

  if (!catNode.subs[sub]) {
    catNode.subs[sub] = { right: 0, total: 0 };
  }
  catNode.subs[sub].total++;
  if (isCorrect) catNode.subs[sub].right++;

  if (p.streak > (p.stats.bestStreak || 0)) {
    p.stats.bestStreak = p.streak;
  }

  const todayKey = new Date().toISOString().slice(0, 10);
  if (!p.stats.dailyLog) p.stats.dailyLog = {};
  if (!p.stats.dailyLog[todayKey]) p.stats.dailyLog[todayKey] = { right: 0, total: 0 };
  p.stats.dailyLog[todayKey].total++;
  if (isCorrect) p.stats.dailyLog[todayKey].right++;

  const sess = ensureActiveSession(p);
  if (sess) {
    sess.lastActiveAt = Date.now();
    sess.answered = (sess.answered || 0) + 1;
    if (isCorrect) sess.correct = (sess.correct || 0) + 1;
    const curTierInfo = getTierInfoForSettings(p.settings?.gradeLevel || 'grade1', p.settings?.range || '20');
    sess.endTier = curTierInfo.tier;
    sess.gradeLabel = curTierInfo.gradeLabel;
  }

  if (!Array.isArray(p.stats.recentActivity)) p.stats.recentActivity = [];
  p.stats.recentActivity.unshift({
    eq: q.equationText || q.promptText,
    answer: String(q.answer),
    chosen: String(chosenVal),
    correct: isCorrect,
    category: cat,
    subcategory: sub,
    ts: Date.now()
  });
  if (p.stats.recentActivity.length > 15) {
    p.stats.recentActivity.length = 15;
  }
}

function submitAnswer(chosenVal, chosenMoveName = null) {
  if (state.busy || !state.currentQ) return;
  const p = getActiveProfile();
  const partner = getActivePokemon(p);
  const q = state.currentQ;
  const isCorrect = String(chosenVal) === String(q.answer);
  const pName = partner ? getDisplayName(partner) : 'Partner';
  const moveList = partner ? getMovesForSpecies(partner.id) : MOVE_NAMES_DEFAULT;
  const usedMove = chosenMoveName || moveList[0];

  p.stats.totalAnswered++;
  p.stats.concepts[q.concept].total++;
  p.stats.strategies[q.strategy].total++;

  if (isCorrect) {
    state.busy = true;
    sfx.attackHit();
    p.stats.totalCorrect++;
    p.stats.concepts[q.concept].right++;
    p.stats.strategies[q.strategy].right++;

    let autoDifficultyNote = '';
    if (!Array.isArray(p.recentResults)) p.recentResults = [];
    if (!state.mistakeOnCurrent) {
      p.streak++;
      state.gymProgressStreak++;
      state.consecutiveWrongQuestions = 0;

      // Record first-try success in a smooth 8-question rolling accuracy window
      p.recentResults.push(true);
      if (p.recentResults.length > 8) p.recentResults.shift();

      const winTotal = p.recentResults.length;
      const winCorrect = p.recentResults.filter(Boolean).length;
      const winAcc = winTotal > 0 ? (winCorrect / winTotal) : 0;

      // Gentle ramp: step up once at least 6 questions in the current tier are answered with >= 80% accuracy
      if (p.settings.autoDifficulty && winTotal >= 6 && winAcc >= 0.80) {
        const currentGradeId = ONTARIO_GRADE_CURRICULUM[p.settings.gradeLevel] ? p.settings.gradeLevel : 'grade1';
        const gradeMeta = ONTARIO_GRADE_CURRICULUM[currentGradeId];
        const ladder = gradeMeta.ranges;
        const idx = ladder.indexOf(p.settings.range);
        const sPct = Math.round(winAcc * 100);

        const prevGradeId = currentGradeId;
        const prevRange = p.settings.range;
        const prevTierInfo = getTierInfoForSettings(currentGradeId, prevRange);
        if (idx >= 0 && idx < ladder.length - 1) {
          p.settings.range = ladder[idx + 1];
          p.recentResults = [];
          const newTierInfo = getTierInfoForSettings(currentGradeId, p.settings.range);
          recordLevelMilestone(p, {
            fromTier: prevTierInfo.tier,
            toTier: newTierInfo.tier,
            gradeId: currentGradeId,
            range: p.settings.range,
            reason: `Steady mastery: ${winCorrect}/${winTotal} correct (${sPct}%) in rolling window`,
            type: 'auto'
          });
          state.pendingRankUp = {
            playerName: p.name,
            prevGradeId,
            prevRange,
            nextGradeId: currentGradeId,
            nextRange: p.settings.range
          };
          autoDifficultyNote = ` 📈 Great mastery! Stepped up to ${gradeMeta.label} (${newTierInfo.title.split('—')[1]?.trim() || 'Up to ' + p.settings.range})!`;
        } else if (idx === ladder.length - 1) {
          const gradeIdx = ONTARIO_GRADE_ORDER.indexOf(currentGradeId);
          if (gradeIdx >= 0 && gradeIdx < ONTARIO_GRADE_ORDER.length - 1) {
            const nextGradeId = ONTARIO_GRADE_ORDER[gradeIdx + 1];
            const nextGradeMeta = ONTARIO_GRADE_CURRICULUM[nextGradeId];
            p.settings.gradeLevel = nextGradeId;
            p.recentResults = [];
            // Skip duplicate boundary range (e.g., Grade 1 '20' -> Grade 2 '50') so progression feels continuous
            const nextRange = (nextGradeMeta.ranges[0] === p.settings.range && nextGradeMeta.ranges.length > 1)
              ? nextGradeMeta.ranges[1]
              : nextGradeMeta.ranges[0];
            p.settings.range = nextRange;
            const newTierInfo = getTierInfoForSettings(nextGradeId, nextRange);
            recordLevelMilestone(p, {
              fromTier: prevTierInfo.tier,
              toTier: newTierInfo.tier,
              gradeId: nextGradeId,
              range: nextRange,
              reason: `Mastered ${gradeMeta.label} (${winCorrect}/${winTotal} correct, ${sPct}%) — unlocked Fractions & ${nextGradeMeta.label}!`,
              type: 'auto'
            });
            state.pendingRankUp = {
              playerName: p.name,
              prevGradeId,
              prevRange,
              nextGradeId,
              nextRange
            };
            autoDifficultyNote = ` 🎓 Level Up! Advanced to ${nextGradeMeta.label} (Fractions unlocked, Up to ${nextRange})!`;
          }
        }
      }
    }
    recordSkillAttempt(p, q, chosenVal, true);
    const isStreak = p.streak >= 3;
    const streakBonus = isStreak ? 1.25 : 1.0;
    const calc = calculateBattleDamage({
      attackerId: partner ? partner.id : 25,
      attackerLevel: partner ? partner.level : 5,
      defenderId: state.enemy.id,
      defenderLevel: state.enemy.level,
      moveName: usedMove,
      bonusMultiplier: streakBonus
    });
    const dmg = calc.damage;

    const pSprite = document.getElementById('player-sprite');
    const eSprite = document.getElementById('enemy-sprite');
    const burst = document.getElementById('attack-burst');
    pSprite.classList.add('anim-attack-player');
    setTimeout(() => {
      burst.classList.remove('hidden');
      eSprite.classList.add('anim-hit');
      state.enemy.hp = Math.max(0, state.enemy.hp - dmg);
      renderAll();
    }, 200);

    const effNote = calc.effectiveness > 1.05
      ? " It's super effective (1.6×)!"
      : calc.effectiveness < 0.95
        ? " It's not very effective..."
        : '';

    setNarration(
      (isStreak
        ? `${p.streak}x Streak! ${pName} used ${usedMove} for ${dmg} DMG!${effNote}`
        : `${pName} used ${usedMove} and dealt ${dmg} DMG!${effNote}`) + autoDifficultyNote,
      'emerald'
    );

    setTimeout(() => {
      pSprite.classList.remove('anim-attack-player');
      eSprite.classList.remove('anim-hit');
      burst.classList.add('hidden');
      state.busy = false;
      state.numpadValue = '';
      gainExp(isStreak ? 30 : 20);

      const dropNotes = [];
      const totalCorrect = p.stats.totalCorrect || 0;
      const totalBallsOwned = (p.pokeballs?.poke_ball || 0) + (p.pokeballs?.great_ball || 0) + (p.pokeballs?.ultra_ball || 0);

      // Safety Net (Zero-Ball Trigger): Professor's Care Package of 3 Poké Balls
      if (totalBallsOwned === 0) {
        p.pokeballs.poke_ball = (p.pokeballs.poke_ball || 0) + 3;
        if (!p.selectedBall) p.selectedBall = 'poke_ball';
        dropNotes.push("Professor's Care Package (+3 Poké Balls)");
      } else {
        // Steady Drip (Every 2 Correct Answers): Drop 1 Poké Ball
        if (totalCorrect > 0 && totalCorrect % 2 === 0) {
          p.pokeballs.poke_ball = (p.pokeballs.poke_ball || 0) + 1;
          dropNotes.push('+1 Poké Ball');
        }
        // Milestone Burst (Every 10 Correct Answers, if enabled in Battle settings):
        // Lv. 1-12: +3 Poké Balls | Lv. 13-20: +2 Poké Balls, +1 Great Ball | Lv. 21+: +1 Poké Ball, +1 Great Ball, +1 Ultra Ball
        if (p.settings.milestoneBurst !== false && totalCorrect > 0 && totalCorrect % 10 === 0) {
          const tLv = p.trainerLevel || 1;
          if (tLv <= 12) {
            p.pokeballs.poke_ball = (p.pokeballs.poke_ball || 0) + 3;
            dropNotes.push('Milestone Burst (+3 Poké Balls)');
          } else if (tLv <= 20) {
            p.pokeballs.poke_ball = (p.pokeballs.poke_ball || 0) + 2;
            p.pokeballs.great_ball = (p.pokeballs.great_ball || 0) + 1;
            dropNotes.push('Milestone Burst (+2 Poké Balls, +1 Great Ball)');
          } else {
            p.pokeballs.poke_ball = (p.pokeballs.poke_ball || 0) + 1;
            p.pokeballs.great_ball = (p.pokeballs.great_ball || 0) + 1;
            p.pokeballs.ultra_ball = (p.pokeballs.ultra_ball || 0) + 1;
            dropNotes.push('Milestone Burst (+1 Poké Ball, +1 Great Ball, +1 Ultra Ball)');
          }
        }
      }

      // Streak rewards (every 5 correct in a row): +1 Great Ball & +1 Healing Item
      if (!state.mistakeOnCurrent && p.streak > 0 && p.streak % 5 === 0) {
        p.pokeballs.great_ball = (p.pokeballs.great_ball || 0) + 1;
        const itemDrop = rollDroppedItem();
        p.items[itemDrop.key] = (p.items[itemDrop.key] || 0) + 1;
        dropNotes.push(`+1 Great Ball, +1 ${itemDrop.name}`);
      }

      if (dropNotes.length > 0) {
        showRewardDropBanner(dropNotes.join(' • '));
      }

      saveData();

      if (!state.gymBattle && !p.inCeruleanCave && !p.inMtSilver && !p.dexFillMode && !state.enemy.isMewtwo && !state.pendingGymChallenge && !state.mistakeOnCurrent && state.gymProgressStreak >= 20) {
        state.pendingGymChallenge = { reason: '20x Streak!' };
      }

      if (state.enemy.hp <= 0) {
        if (state.gymBattle) {
          handleGymPokemonDefeated(p);
        } else if (state.enemy.isBurnedTowerFlee) {
          setNarration(`🔥 Wild Lv.50 ${state.enemy.name} is weakened! Throw a Poké Ball to try catching it!`, 'amber');
          renderAll();
        } else if (state.enemy.isMewtwo) {
          setNarration(`Lv.80 Mewtwo is weakened! Throw your MASTER BALL to catch it!`, 'amber');
          renderAll();
        } else if (state.enemy.isLegendaryBird) {
          p.pokeballs.ultra_ball = (p.pokeballs.ultra_ball || 0) + 1;
          const trainerExpRes = awardTrainerExp(p, state.enemy.id, state.enemy.level, false);
          saveData();
          setNarration(`⚡ Legendary ${state.enemy.name} is weakened (+${trainerExpRes.gained} Trainer EXP, +1 Ultra Ball)! Throw a Poké Ball or Skip!`, 'amber');
          renderAll();
        } else {
          const trainerExpRes = awardTrainerExp(p, state.enemy.id, state.enemy.level, false);
          saveData();
          let msg = `Wild ${state.enemy.name} is weakened (+${trainerExpRes.gained} Trainer EXP)! Catch or Skip!`;
          if (trainerExpRes.leveledUp) {
            sfx.levelUp();
            msg = `🎉 Trainer reached Lv.${trainerExpRes.newLevel}!` +
              (trainerExpRes.unlocks.length ? ` Unlocked ${trainerExpRes.unlocks.join(' & ')}!` : ' Catch or Skip!');
          }
          setNarration(msg, trainerExpRes.leveledUp ? 'blue' : 'amber');
          renderAll();
        }
      } else if (state.enemy.isBurnedTowerFlee && state.enemy.hp <= 35) {
        setNarration(`🔥 Wild Lv.50 ${state.enemy.name} is weak! Throw a Poké Ball to try catching it!`, 'amber');
        renderAll();
      } else if (!state.gymBattle && state.enemy.hp <= 35) {
        setNarration(`Wild ${state.enemy.name} is weak and ready to catch! Throw a Poké Ball, Change Poké Ball, or Skip!`, 'amber');
        renderAll();
      } else if (state.pendingRankUp) {
        const rankPayload = state.pendingRankUp;
        state.pendingRankUp = null;
        state.pendingRankUpCallback = () => nextQuestion();
        openTrainerRankUpModal(rankPayload);
      } else {
        nextQuestion();
      }
    }, 800);
  } else {
    sfx.gentleMiss();
    p.streak = 0;
    recordSkillAttempt(p, q, chosenVal, false);
    state.gymProgressStreak = 0;
    if (!Array.isArray(p.recentResults)) p.recentResults = [];
    if (!state.mistakeOnCurrent) {
      state.consecutiveWrongQuestions = (state.consecutiveWrongQuestions || 0) + 1;
      p.recentResults.push(false);
      if (p.recentResults.length > 8) p.recentResults.shift();

      const winTotal = p.recentResults.length;
      const winCorrect = p.recentResults.filter(Boolean).length;
      const winAcc = winTotal > 0 ? (winCorrect / winTotal) : 1;

      // Smooth accuracy window for stepping down: ease down gently after >= 6 questions in the tier with <= 40% accuracy (or 4 consecutive misses)
      if (p.settings.autoDifficulty && ((winTotal >= 6 && winAcc <= 0.40) || state.consecutiveWrongQuestions >= 2)) {
        const currentGradeId = ONTARIO_GRADE_CURRICULUM[p.settings.gradeLevel] ? p.settings.gradeLevel : 'grade1';
        const gradeMeta = ONTARIO_GRADE_CURRICULUM[currentGradeId];
        const ladder = gradeMeta.ranges;
        const idx = ladder.indexOf(p.settings.range);
        const prevTierInfo = getTierInfoForSettings(currentGradeId, p.settings.range);
        const sPct = Math.round(winAcc * 100);

        if (idx > 0) {
          p.settings.range = ladder[idx - 1];
          p.recentResults = [];
          const newTierInfo = getTierInfoForSettings(currentGradeId, p.settings.range);
          recordLevelMilestone(p, {
            fromTier: prevTierInfo.tier,
            toTier: newTierInfo.tier,
            gradeId: currentGradeId,
            range: p.settings.range,
            reason: `Eased down gently to ${newTierInfo.gradeLabel} (Up to ${p.settings.range}) after ${winCorrect}/${winTotal} (${sPct}%) for confidence building`,
            type: 'auto_down'
          });
        } else if (idx === 0) {
          const gradeIdx = ONTARIO_GRADE_ORDER.indexOf(currentGradeId);
          if (gradeIdx > 0) {
            const prevGradeId = ONTARIO_GRADE_ORDER[gradeIdx - 1];
            const prevGradeMeta = ONTARIO_GRADE_CURRICULUM[prevGradeId];
            p.settings.gradeLevel = prevGradeId;
            p.recentResults = [];
            // Step back to the highest distinct range of the previous grade
            const prevTopRange = prevGradeMeta.ranges[prevGradeMeta.ranges.length - 1];
            p.settings.range = (prevTopRange === p.settings.range && prevGradeMeta.ranges.length > 1)
              ? prevGradeMeta.ranges[prevGradeMeta.ranges.length - 2]
              : prevTopRange;
            const newTierInfo = getTierInfoForSettings(prevGradeId, p.settings.range);
            recordLevelMilestone(p, {
              fromTier: prevTierInfo.tier,
              toTier: newTierInfo.tier,
              gradeId: prevGradeId,
              range: p.settings.range,
              reason: `Eased down gently to ${newTierInfo.gradeLabel} (Up to ${p.settings.range}) after ${winCorrect}/${winTotal} (${sPct}%) for confidence building`,
              type: 'auto_down'
            });
          }
        }
        state.consecutiveWrongQuestions = 0;
      }
    }
    state.mistakeOnCurrent = true;
    state.mistakeCount++;
    state.lastWrongAnswer = chosenVal;

    const enemyMoves = getMovesForSpecies(state.enemy.id);
    const enemyMove = enemyMoves[randInt(0, enemyMoves.length - 1)];
    const enemyCalc = calculateBattleDamage({
      attackerId: state.enemy.id,
      attackerLevel: state.enemy.level,
      defenderId: partner.id,
      defenderLevel: partner.level,
      moveName: enemyMove
    });
    const dmg = enemyCalc.damage;
    partner.hp = Math.max(0, partner.hp - dmg);

    const pSprite = document.getElementById('player-sprite');
    pSprite.classList.add('anim-hit');
    setTimeout(() => pSprite.classList.remove('anim-hit'), 450);

    const enemyEffNote = enemyCalc.effectiveness > 1.05 ? ' (Super effective 1.6×!)' : '';
    if (partner.hp <= 0) {
      if ((p.revives || 0) > 0) {
        p.revives = Math.max(0, (p.revives || 0) - 1);
        partner.hp = Math.max(1, Math.ceil(partner.maxHp * 0.5));
        setNarration(
          `💖 ${pName} fainted, so a Revive was automatically used! ${pName} recovered to ${partner.hp}/${partner.maxHp} HP (50%)!`,
          'blue'
        );
      } else {
        partner.hp = Math.max(1, Math.ceil(partner.maxHp * 0.5));
        setNarration(`${state.enemy.name} used ${enemyMove} for ${dmg} DMG${enemyEffNote}! ${pName} rested to recover 50% HP — check the Hint!`, 'amber');
      }
    } else {
      setNarration(
        `${state.enemy.name} used ${enemyMove} for ${dmg} DMG${enemyEffNote}! Check the Hint!`,
        'amber'
      );
    }
    renderAll();
    saveData();

    if (p.settings.helperMode !== 'off') {
      openHintModal();
    }
  }
}

function getNextChallenger(p) {
  const allKantoBadges = GYM_LEADERS.every(g => (p.badges || []).includes(g.id));
  const allJohtoBadges = JOHTO_GYM_LEADERS.every(g => (p.badges || []).includes(g.id));
  const e4Done = p.eliteFourDefeated || [];
  const champs = p.championsDefeated || [];

  if (!allKantoBadges) {
    return GYM_LEADERS.find(g => !(p.badges || []).includes(g.id));
  }
  const nextKantoE4 = KANTO_ELITE_FOUR.find(e => !e4Done.includes(e.id));
  if (nextKantoE4) {
    return nextKantoE4;
  }
  if (!champs.includes(KANTO_CHAMPION.id)) {
    return KANTO_CHAMPION;
  }
  if (!allJohtoBadges) {
    return JOHTO_GYM_LEADERS.find(g => !(p.badges || []).includes(g.id));
  }
  const nextJohtoE4 = JOHTO_ELITE_FOUR.find(e => !e4Done.includes(e.id));
  if (nextJohtoE4) {
    return nextJohtoE4;
  }
  if (!champs.includes(JOHTO_CHAMPION.id)) {
    return JOHTO_CHAMPION;
  }
  return JOHTO_CHAMPION;
}

function openGymApproachModal(p, challengerOverride = null) {
  const nextChallenger = challengerOverride || getNextChallenger(p);
  state.pendingGymChallenge = {
    reason: state.pendingGymChallenge?.reason || 'Challenge Ready!',
    challenger: nextChallenger
  };

  const stageBox = document.getElementById('gym-approach-stage');
  const bgImg = document.getElementById('gym-approach-bg-img');
  const scrimEl = document.getElementById('gym-approach-scrim');
  const lineupEl = document.getElementById('gym-approach-lineup');
  const fallbackEl = document.getElementById('gym-approach-fallback');
  const typeBadgeEl = document.getElementById('gym-approach-type-badge');
  const titleEl = document.getElementById('gym-approach-title');

  // Reset modal to Approach mode (in case it was previously used for Badge Victory)
  document.getElementById('gym-approach-actions').classList.remove('hidden');
  document.getElementById('gym-victory-actions').classList.add('hidden');

  const specKey = nextChallenger.specialtyType || (nextChallenger.isChampion ? 'champion' : 'normal');
  const typeStyle = TYPE_BADGE_STYLES[specKey] || TYPE_BADGE_STYLES.normal;
  typeBadgeEl.textContent = nextChallenger.isMewtwoBoss
    ? 'LEGENDARY • PSYCHIC'
    : nextChallenger.isLegendaryBirdBoss
      ? `LEGENDARY • ${typeStyle.label}`
      : nextChallenger.isChampion
        ? 'CHAMPION'
        : `${typeStyle.label} TYPE`;
  typeBadgeEl.style.backgroundColor = typeStyle.bg;
  typeBadgeEl.style.borderColor = typeStyle.border;
  typeBadgeEl.style.color = typeStyle.text;

  stageBox.style.background = `linear-gradient(180deg, ${typeStyle.gradFrom} 0%, ${typeStyle.gradVia} 58%, ${typeStyle.gradTo} 100%)`;

  if (nextChallenger.cityImg) {
    bgImg.onload = () => {
      bgImg.classList.remove('hidden');
      scrimEl.classList.remove('hidden');
    };
    bgImg.onerror = () => {
      bgImg.classList.add('hidden');
      scrimEl.classList.add('hidden');
    };
    bgImg.src = nextChallenger.cityImg;
  } else {
    bgImg.classList.add('hidden');
    scrimEl.classList.add('hidden');
  }

  titleEl.textContent = nextChallenger.gymName || (nextChallenger.city ? `${nextChallenger.city} Gym` : 'Gym Challenge');

  lineupEl.innerHTML = '';
  fallbackEl.classList.add('hidden');
  fallbackEl.classList.remove('flex');

  if (nextChallenger.isMewtwoBoss || nextChallenger.isLegendaryBirdBoss) {
    const bossSpeciesId = nextChallenger.isMewtwoBoss ? 150 : nextChallenger.speciesId;
    const bossName = nextChallenger.name;
    const mwWrap = document.createElement('div');
    mwWrap.className = 'shrink-0 flex items-end justify-center pb-1';
    mwWrap.innerHTML = `
      <img src="${frontSprite(bossSpeciesId)}" alt="${bossName}"
           style="height: 152px; width: auto;"
           class="pixelated object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.8)] anim-float" />
    `;
    lineupEl.appendChild(mwWrap);
    document.getElementById('gym-approach-msg').textContent = nextChallenger.isMewtwoBoss
      ? 'A powerful presence stirs in the depths of Cerulean Cave! Are you ready to battle Lv.80 Mewtwo?'
      : nextChallenger.approachPrompt;
    document.getElementById('modal-gym-approach').classList.remove('hidden');
    return;
  }

  const team = nextChallenger.team || [];
  const splitIdx = Math.floor(team.length / 2);
  const leftMons = team.slice(0, splitIdx);
  const rightMons = team.slice(splitIdx);

  // Tighten horizontal overlap based on team size so all sprites stay safely inside 10px side margins
  const monOverlapPx = team.length >= 6 ? -26 : team.length === 5 ? -24 : -18;
  const leaderOverlapPx = team.length >= 6 ? -18 : -16;

  const createMonNode = (mon, zLayer) => {
    const redHeights = { 25: 54, 196: 70, 143: 112, 3: 102, 6: 106, 9: 98 };
    const meta = nextChallenger.isRedBoss
      ? { height: redHeights[mon.id] || 84, flying: mon.id === 6 }
      : (POKEMON_LINEUP_META[mon.id] || { height: 74 });
    const wrap = document.createElement('div');
    wrap.style.zIndex = String(zLayer);
    wrap.style.marginLeft = `${monOverlapPx}px`;
    wrap.style.marginRight = `${monOverlapPx}px`;
    wrap.className = `shrink-0 flex items-end justify-center select-none ${meta.flying ? 'self-start mt-1' : ''}`;
    wrap.innerHTML = `
      <img src="${frontSprite(mon.id)}" alt="${mon.name}" title="${mon.name} (Lv.${mon.level})"
           style="height: ${meta.height}px; width: auto;"
           class="pixelated object-contain drop-shadow-[0_4px_7px_rgba(0,0,0,0.75)] ${meta.flying ? 'anim-float' : ''}" />
    `;
    return wrap;
  };

  leftMons.forEach((mon, idx) => {
    lineupEl.appendChild(createMonNode(mon, 10 + idx));
  });

  const leaderWrap = document.createElement('div');
  leaderWrap.style.zIndex = '25';
  leaderWrap.style.marginLeft = `${leaderOverlapPx}px`;
  leaderWrap.style.marginRight = `${leaderOverlapPx}px`;
  leaderWrap.className = 'shrink-0 flex items-end justify-center select-none';
  const leaderImg = document.createElement('img');
  leaderImg.src = GYM_LEADER_SPRITES[nextChallenger.id] || '';
  leaderImg.alt = nextChallenger.name;
  leaderImg.style.height = '106px';
  leaderImg.style.width = 'auto';
  leaderImg.className = 'pixelated object-contain drop-shadow-[0_5px_9px_rgba(0,0,0,0.85)]';
  leaderImg.onerror = () => {
    leaderWrap.classList.add('hidden');
    document.getElementById('gym-approach-fallback-icon').textContent = nextChallenger.badgeIcon || '🏟️';
    document.getElementById('gym-approach-fallback-name').textContent = nextChallenger.name.toUpperCase();
    fallbackEl.classList.remove('hidden');
    fallbackEl.classList.add('flex');
  };
  leaderWrap.appendChild(leaderImg);
  lineupEl.appendChild(leaderWrap);

  rightMons.forEach((mon, idx) => {
    lineupEl.appendChild(createMonNode(mon, 20 - idx));
  });

  document.getElementById('gym-approach-msg').textContent = nextChallenger.isRedBoss
    ? '... ... ...! Pokémon Trainer Red stands silently at the summit of Mt. Silver! Are you ready for the ultimate battle?'
    : `Are you ready to battle ${nextChallenger.name}?`;

  document.getElementById('modal-gym-approach').classList.remove('hidden');
}

function openGymBadgeVictoryModal(p, leader) {
  const stageBox = document.getElementById('gym-approach-stage');
  const bgImg = document.getElementById('gym-approach-bg-img');
  const scrimEl = document.getElementById('gym-approach-scrim');
  const lineupEl = document.getElementById('gym-approach-lineup');
  const fallbackEl = document.getElementById('gym-approach-fallback');
  const typeBadgeEl = document.getElementById('gym-approach-type-badge');
  const titleEl = document.getElementById('gym-approach-title');

  const specKey = leader.specialtyType || 'normal';
  const typeStyle = TYPE_BADGE_STYLES[specKey] || TYPE_BADGE_STYLES.normal;
  typeBadgeEl.textContent = `${typeStyle.label} BADGE`;
  typeBadgeEl.style.backgroundColor = typeStyle.bg;
  typeBadgeEl.style.borderColor = typeStyle.border;
  typeBadgeEl.style.color = typeStyle.text;

  stageBox.style.background = `linear-gradient(180deg, ${typeStyle.gradFrom} 0%, ${typeStyle.gradVia} 58%, ${typeStyle.gradTo} 100%)`;

  if (leader.cityImg) {
    bgImg.onload = () => {
      bgImg.classList.remove('hidden');
      scrimEl.classList.remove('hidden');
    };
    bgImg.onerror = () => {
      bgImg.classList.add('hidden');
      scrimEl.classList.add('hidden');
    };
    bgImg.src = leader.cityImg;
  } else {
    bgImg.classList.add('hidden');
    scrimEl.classList.add('hidden');
  }

  titleEl.textContent = leader.gymName || `${leader.city} Gym`;

  lineupEl.innerHTML = '';
  fallbackEl.classList.add('hidden');
  fallbackEl.classList.remove('flex');

  const bigBadgeVisual = getBadgeArtworkHtml(
    leader.id,
    'w-28 h-28 sm:w-32 sm:h-32',
    'drop-shadow-[0_8px_18px_rgba(0,0,0,0.75)]'
  );

  const badgeCenterWrap = document.createElement('div');
  badgeCenterWrap.className = 'w-full h-full flex items-center justify-center anim-pop';
  badgeCenterWrap.innerHTML = `
    <div class="w-36 h-36 sm:w-40 sm:h-40 rounded-full bg-white/15 backdrop-blur-[2px] border-2 border-white/40 shadow-[0_0_30px_rgba(253,224,71,0.45)] flex items-center justify-center anim-float">
      ${bigBadgeVisual}
    </div>
  `;
  lineupEl.appendChild(badgeCenterWrap);

  const playerName = p.name || 'Trainer';
  const badgeName = leader.badge || 'Gym Badge';
  const congratsVariants = [
    `Congratulations, ${playerName}! You got the ${badgeName}!`,
    `Amazing battle, ${playerName}! You earned the ${badgeName}!`,
    `Way to go, ${playerName}! The ${badgeName} is yours!`,
    `Victory! Congratulations, ${playerName}, you won the ${badgeName}!`
  ];
  document.getElementById('gym-approach-msg').textContent =
    congratsVariants[randInt(0, congratsVariants.length - 1)];

  document.getElementById('gym-approach-actions').classList.add('hidden');
  document.getElementById('gym-victory-actions').classList.remove('hidden');
  document.getElementById('modal-gym-approach').classList.remove('hidden');
}

function startNextGymLeader(p, challengerOverride = null) {
  const nextChallenger = challengerOverride || getNextChallenger(p);
  state.pendingGymChallenge = null;

  if (nextChallenger && nextChallenger.isBurnedTowerEvent) {
    startBurnedTowerSequence(p);
    return;
  }

  if (nextChallenger.isMewtwoBoss) {
    state.gymBattle = null;
    p.stageIndex = STAGES.findIndex(s => s.id === 'cave');
    const mwShiny = rollShiny(p);
    state.enemy = { id: 150, name: 'Mewtwo', level: 80, hp: 100, maxHp: 100, isMewtwo: true, isShiny: mwShiny };
    sfx.levelUp();
    setNarration(
      mwShiny
        ? `✨ A wild SHINY Lv.80 Mewtwo appeared deep inside Cerulean Cave!`
        : `⚡ A wild Lv.80 Mewtwo appeared deep inside Cerulean Cave!`,
      'blue'
    );
    renderAll();
    if (mwShiny) triggerShinyBurst('enemy');
    nextQuestion();
    return;
  }

  if (nextChallenger.isLegendaryBirdBoss) {
    state.gymBattle = null;
    const bStageIdx = STAGES.findIndex(s => s.id === nextChallenger.stageId);
    if (bStageIdx >= 0) p.stageIndex = bStageIdx;
    const birdShiny = rollShiny(p);
    state.enemy = {
      id: nextChallenger.speciesId,
      name: nextChallenger.name,
      level: nextChallenger.level,
      hp: 100,
      maxHp: 100,
      isShiny: birdShiny,
      isLegendaryBird: true,
      locationName: nextChallenger.locationName
    };
    sfx.levelUp();
    setNarration(
      birdShiny
        ? `✨ A wild SHINY Lv.50 ${nextChallenger.name} appeared at ${nextChallenger.locationName}!`
        : `⚡ A wild Lv.50 ${nextChallenger.name} appeared at ${nextChallenger.locationName}!`,
      'blue'
    );
    renderAll();
    if (birdShiny) triggerShinyBurst('enemy');
    nextQuestion();
    return;
  }

  state.gymBattle = { leader: nextChallenger, index: 0 };
  const stageIdx = STAGES.findIndex(s => s.id === nextChallenger.stage);
  if (stageIdx >= 0) p.stageIndex = stageIdx;
  const first = nextChallenger.team[0];
  state.enemy = { id: first.id, name: first.name, level: first.level, hp: 100, maxHp: 100, isShiny: false };
  sfx.levelUp();
  const total = nextChallenger.team.length;
  const titleMsg = nextChallenger.isRedBoss
    ? `🧢 ...! Pokémon Trainer Red challenges you at the summit of Mt. Silver! (1/${total}: ${first.name})`
    : nextChallenger.isChampion
      ? `🏆 ${nextChallenger.name} of the ${nextChallenger.region} Region challenges you! (1/${total}: ${first.name})`
      : nextChallenger.isEliteFour
        ? `⚔️ Elite Four ${nextChallenger.name} challenges you! (1/${total}: ${first.name})`
        : `🏆 Gym Leader ${nextChallenger.name} challenges you! (1/${total}: ${first.name})`;
  setNarration(titleMsg, 'blue');
  renderAll();
  nextQuestion();
}

function handleGymPokemonDefeated(p) {
  const gb = state.gymBattle;
  const defeatedMon = gb.leader.team[gb.index];
  const trainerExpRes = awardTrainerExp(p, defeatedMon.id, defeatedMon.level, true);
  saveData();

  const total = gb.leader.team.length;
  gb.index++;
  if (gb.index < total) {
    const nextMon = gb.leader.team[gb.index];
    state.enemy = { id: nextMon.id, name: nextMon.name, level: nextMon.level, hp: 100, maxHp: 100, isShiny: false };
    const lvMsg = trainerExpRes.leveledUp ? ` (Trainer Lv.${trainerExpRes.newLevel}!)` : '';
    setNarration(`${gb.leader.name} sent out ${nextMon.name}! (+${trainerExpRes.gained} Trainer EXP${lvMsg})`, 'blue');
    renderAll();
    nextQuestion();
  } else {
    const leader = gb.leader;
    state.gymBattle = null;
    state.gymProgressStreak = 0;
    state.gymProgressWins = 0;
    sfx.catchFanfare();

    if (leader.isRedBoss) {
      p.inMtSilver = false;
      p.mtSilverWins = 0;
      p.redDefeated = true;
      p.revives = (p.revives || 0) + 5;
      p.pokeballs.ultra_ball = (p.pokeballs.ultra_ball || 0) + 3;
      showRewardDropBanner('+5 Revives • +3 Ultra Balls');
      saveData();
      setNarration(`🧢 You defeated Pokémon Trainer Red atop Mt. Silver!`, 'emerald');
      openJourneyEndingModal(p);
      return;
    }

    if (leader.isChampion) {
      if (!Array.isArray(p.championsDefeated)) p.championsDefeated = [];
      if (!p.championsDefeated.includes(leader.id)) {
        p.championsDefeated.push(leader.id);
      }

      p.revives = (p.revives || 0) + 4;
      p.pokeballs.ultra_ball = (p.pokeballs.ultra_ball || 0) + 1;
      showRewardDropBanner('+4 Revives • +1 Ultra Ball');

      document.getElementById('region-clear-icon').classList.remove('hidden');
      document.getElementById('region-clear-img-wrap').classList.add('hidden');
      document.getElementById('region-clear-summary').classList.add('hidden');
      document.getElementById('region-clear-ending-choices').classList.add('hidden');

      if (leader.region === 'Kanto') {
        if (!Array.isArray(p.rewards)) p.rewards = [];
        if (!p.rewards.includes('kanto_ribbon')) {
          p.rewards.push('kanto_ribbon');
        }
        saveData();
        setNarration(`🏆 You defeated ${leader.name}, earned the Kanto Ribbon, +4 Revives, and +1 Ultra Ball!`, 'emerald');
        document.getElementById('region-clear-title').textContent = 'KANTO CHAMPION DEFEATED!';
        document.getElementById('region-clear-text').textContent =
          'You earned the Kanto Ribbon, +4 Revives, and +1 Ultra Ball! The guard blocking Cerulean Cave steps aside. Do you venture forward?';
        document.getElementById('region-clear-kanto-choices').classList.remove('hidden');
        document.getElementById('region-clear-mtsilver-choices').classList.add('hidden');
        document.getElementById('btn-region-clear-ok').classList.add('hidden');
        document.getElementById('modal-region-clear').classList.remove('hidden');
      } else {
        saveData();
        setNarration(`🏆 You defeated ${leader.name}, became Champion, and unlocked the path to Mt. Silver!`, 'emerald');
        openMtSilverIntroModal(p);
      }
      return;
    }

    if (leader.isEliteFour) {
      if (!Array.isArray(p.eliteFourDefeated)) p.eliteFourDefeated = [];
      if (!p.eliteFourDefeated.includes(leader.id)) {
        p.eliteFourDefeated.push(leader.id);
      }
      p.pokeballs.ultra_ball = (p.pokeballs.ultra_ball || 0) + 1;

      const regionE4List = leader.region === 'Johto' ? JOHTO_ELITE_FOUR : KANTO_ELITE_FOUR;
      const allRegionE4Cleared = regionE4List.every(member => p.eliteFourDefeated.includes(member.id));
      let e4ReviveNote = '';
      if (allRegionE4Cleared) {
        p.revives = (p.revives || 0) + 2;
        e4ReviveNote = ' and +2 Revives for defeating all of the Elite Four';
        showRewardDropBanner('+2 Revives • +1 Ultra Ball');
      } else {
        showRewardDropBanner('+1 Ultra Ball');
      }

      saveData();
      const nextChallenger = getNextChallenger(p);
      const nextLabel = nextChallenger && nextChallenger.isChampion
        ? `Champion ${nextChallenger.name}`
        : `Elite Four ${nextChallenger ? nextChallenger.name : 'next challenger'}`;
      setNarration(`⚔️ You defeated Elite Four ${leader.name} and earned +1 Ultra Ball${e4ReviveNote}! Up next: ${nextLabel}!`, 'emerald');
      openGymApproachModal(p, nextChallenger);
      return;
    }

    if (!p.badges.includes(leader.id)) {
      p.badges.push(leader.id);
    }
    p.revives = (p.revives || 0) + 1;
    p.pokeballs.ultra_ball = (p.pokeballs.ultra_ball || 0) + 1;
    showRewardDropBanner('+1 Revive • +1 Ultra Ball');
    // Automatically drop & apply 1 Rare Candy (+1 Pokémon level) when a Gym Leader is defeated
    p.rareCandies = (p.rareCandies || 0) + 1;
    const activePartner = getActivePokemon(p);
    let rareCandyNote = '';
    if (activePartner) {
      p.rareCandies = Math.max(0, p.rareCandies - 1);
      activePartner.level++;
      activePartner.maxHp += 3;
      activePartner.hp = activePartner.maxHp;
      activePartner.expToNext = 60 + activePartner.level * 12;
      rareCandyNote = ` 🍬 A Rare Candy raised ${getDisplayName(activePartner)} to Lv.${activePartner.level}!`;
    }
    if (leader.id === 'koga') {
      p.pendingLegendaryBird = 'zapdos';
    } else if (leader.id === 'blaine') {
      p.pendingLegendaryBird = 'articuno';
    } else if (leader.id === 'giovanni') {
      p.pendingLegendaryBird = 'moltres';
    } else if (leader.id === 'morty' && !p.burnedTowerVisited) {
      p.pendingBurnedTower = true;
    }
    saveData();
    renderAll();
    setNarration(`🏅 You defeated Gym Leader ${leader.name}, earned the ${leader.badge}, +1 Revive, and +1 Ultra Ball!${rareCandyNote}`, 'emerald');
    openGymBadgeVictoryModal(p, leader);
    if (activePartner) {
      const evo = EVOLUTION_TABLE[activePartner.id];
      if ((activePartner.id === 133 && activePartner.level >= 9) || (evo && activePartner.level >= evo.reqLevel)) {
        triggerPartnerEvolution(activePartner);
      }
    }
  }
}

function recordPokemonDefeatedRewards(p) {
  return [];
}

function openEeveelutionChoiceModal(partner) {
  const oldName = getDisplayName(partner);
  document.getElementById('eevee-evo-text').textContent =
    `${oldName} is evolving! Pick which Eeveelution you want:`;

  const grid = document.getElementById('eeveelution-grid');
  grid.innerHTML = '';

  EEVEELUTIONS.forEach(evo => {
    const st = TYPE_BADGE_STYLES[evo.type] || TYPE_BADGE_STYLES.normal;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'p-2.5 rounded-xl border-2 border-[#2b3440] bg-white hover:bg-amber-50 hover:border-amber-500 shadow-[0_3px_0_#2b3440] active:translate-y-0.5 transition flex flex-col items-center cursor-pointer';
    card.innerHTML = `
      <img src="${frontSprite(evo.id, partner.isShiny)}" alt="${evo.name}" class="pixelated w-16 h-16 object-contain drop-shadow" />
      <span class="text-xs font-extrabold text-[#2b3440] mt-1">${evo.name}</span>
      <span class="mt-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase" style="background-color:${st.bg};color:${st.text};">${st.label}</span>
    `;
    card.onclick = () => {
      sfx.levelUp();
      partner.id = evo.id;
      partner.name = evo.name;
      partner.evoBattlesRemaining = 0;
      saveData();
      document.getElementById('modal-eeveelution').classList.add('hidden');
      document.getElementById('evo-text').textContent = `${oldName} evolved into ${evo.name}!`;
      document.getElementById('evo-sprite').src = frontSprite(evo.id, partner.isShiny);
      document.getElementById('modal-evolution').classList.remove('hidden');
      renderAll();
    };
    grid.appendChild(card);
  });

  document.getElementById('modal-eeveelution').classList.remove('hidden');
}

function triggerPartnerEvolution(partner) {
  if (!partner) return false;
  const evo = EVOLUTION_TABLE[partner.id];
  if (partner.id === 133 && partner.level >= 9) {
    partner.evoBattlesRemaining = 0;
    openEeveelutionChoiceModal(partner);
    return true;
  }
  if (evo && partner.level >= evo.reqLevel) {
    partner.evoBattlesRemaining = 0;
    const oldName = getDisplayName(partner);
    partner.id = evo.toId;
    partner.name = evo.toName;
    document.getElementById('evo-text').textContent = `${oldName} evolved into ${evo.toName}!`;
    document.getElementById('evo-sprite').src = frontSprite(evo.toId, partner.isShiny);
    document.getElementById('modal-evolution').classList.remove('hidden');
    return true;
  }
  return false;
}

function recordPartnerBattleCompletion(p) {
  const partner = getActivePokemon(p);
  if (!partner || !partner.evoBattlesRemaining || partner.evoBattlesRemaining <= 0) return;
  partner.evoBattlesRemaining = Math.max(0, partner.evoBattlesRemaining - 1);
  if (partner.evoBattlesRemaining === 0) {
    sfx.levelUp();
    triggerPartnerEvolution(partner);
  }
}

function gainExp(amount) {
  const p = getActiveProfile();
  const partner = getActivePokemon(p);
  if (!partner) return;

  partner.exp += amount;
  if (partner.exp >= partner.expToNext) {
    partner.exp -= partner.expToNext;
    partner.level++;
    partner.maxHp += 3;
    partner.hp = partner.maxHp;
    partner.expToNext = 60 + partner.level * 12;
    sfx.levelUp();

    const evo = EVOLUTION_TABLE[partner.id];
    if ((partner.evoBattlesRemaining || 0) > 0) {
      partner.evoBattlesRemaining = Math.max(0, partner.evoBattlesRemaining - 1);
    }
    const waitingOnCapturedBattles = (partner.evoBattlesRemaining || 0) > 0;
    if (!waitingOnCapturedBattles && ((partner.id === 133 && partner.level >= 9) || (evo && partner.level >= evo.reqLevel))) {
      triggerPartnerEvolution(partner);
    } else {
      setNarration(`🎉 ${getDisplayName(partner)} grew to Lv.${partner.level} and restored full HP!`, 'blue');
    }
  }
  saveData();
  renderAll();
}

function throwPokeBall() {
  if (state.busy || state.gymBattle) return;
  const p = getActiveProfile();
  const isMewtwo = Boolean(state.enemy.isMewtwo);
  let activeBallKey = isMewtwo ? 'master_ball' : (p.selectedBall || 'poke_ball');

  if (!isMewtwo) {
    if (!isBallUnlocked(activeBallKey, p) || (p.pokeballs?.[activeBallKey] || 0) <= 0) {
      setNarration(`You don't have any ${POKEBALL_DEFS[activeBallKey]?.name || 'Poké Balls'} left!`, 'amber');
      renderAll();
      return;
    }
  }

  const evalInfo = evaluatePokeball(activeBallKey, state.enemy, p);
  if (!isMewtwo) {
    p.pokeballs[activeBallKey] = Math.max(0, (p.pokeballs[activeBallKey] || 0) - 1);
    if (p.pokeballs[activeBallKey] === 0) {
      if ((p.pokeballs.poke_ball || 0) > 0) p.selectedBall = 'poke_ball';
      else if (isBallUnlocked('great_ball', p) && (p.pokeballs.great_ball || 0) > 0) p.selectedBall = 'great_ball';
      else if (isBallUnlocked('ultra_ball', p) && (p.pokeballs.ultra_ball || 0) > 0) p.selectedBall = 'ultra_ball';
    }
    saveData();
  }

  state.busy = true;
  sfx.click();
  document.getElementById('catch-action-row').classList.add('hidden');

  const ball = document.getElementById('pokeball-anim');
  const ballImg = document.getElementById('pokeball-anim-img');
  ballImg.src = evalInfo.def.img;
  ballImg.alt = evalInfo.def.name;

  const eSprite = document.getElementById('enemy-sprite');
  ball.classList.remove('hidden', 'anim-ball-throw', 'anim-ball-wobble');
  void ball.offsetWidth;
  ball.classList.add('anim-ball-throw');
  setNarration(
    isMewtwo
      ? `Throwing the MASTER BALL at Lv.80 Mewtwo...`
      : `Throwing a ${evalInfo.def.name} at ${state.enemy.name} (${evalInfo.chancePct}% catch rate)...`,
    'blue'
  );

  const isBurnedTowerBeast = Boolean(state.enemy.isBurnedTowerFlee);
  const caughtSuccess = !isBurnedTowerBeast && (isMewtwo || (Math.random() * 100 < evalInfo.chancePct));

  setTimeout(() => {
    eSprite.style.opacity = '0.15';
    ball.classList.remove('anim-ball-throw');
    ball.classList.add('anim-ball-wobble');
    sfx.ballWobble();
    setTimeout(() => sfx.ballWobble(), 450);
    setTimeout(() => sfx.ballWobble(), 900);
  }, 650);

  setTimeout(() => {
    ball.classList.add('hidden');
    eSprite.style.opacity = '1';

    if (!caughtSuccess) {
      state.busy = false;
      if (state.enemy.isBurnedTowerFlee) {
        handleBurnedTowerBeastFlee(p);
        return;
      }
      const fleeRate = getInvisibleFleeRate(state.enemy);
      if (fleeRate > 0 && Math.random() < fleeRate) {
        state.busy = true;
        sfx.flee();
        eSprite.classList.remove('anim-float', 'anim-flee');
        void eSprite.offsetWidth;
        eSprite.classList.add('anim-flee');

        const fledName = state.enemy.name;
        p.battlesWon++;
        const fleeDrops = recordPokemonDefeatedRewards(p);
        recordPartnerBattleCompletion(p);
        if (p.inCeruleanCave) {
          p.ceruleanCaveWins = (p.ceruleanCaveWins || 0) + 1;
        } else if (p.inMtSilver) {
          p.mtSilverWins = (p.mtSilverWins || 0) + 1;
        } else if (p.dexFillMode) {
          p.stageIndex = (p.stageIndex + 1) % STAGES.length;
        } else {
          state.gymProgressWins++;
          p.stageIndex = (p.stageIndex + 1) % STAGES.length;
          if (!state.pendingGymChallenge && state.gymProgressWins >= 20) {
            state.pendingGymChallenge = { reason: '20 Pokémon Beaten!' };
          }
        }
        saveData();
        const fleeDropNote = fleeDrops.length ? ` (Found ${fleeDrops.join(', ')}!)` : '';
        setNarration(`💨 Oh no! Wild ${fledName} broke free and fled into the tall grass!${fleeDropNote}`, 'amber');
        setTimeout(() => {
          eSprite.classList.remove('anim-flee');
          eSprite.classList.add('anim-float');
          state.busy = false;
          if (p.inCeruleanCave && p.ceruleanCaveWins >= 30) {
            openGymApproachModal(p, MEWTWO_BOSS);
          } else if (p.inMtSilver && p.mtSilverWins >= 30) {
            openGymApproachModal(p, RED_BOSS);
          } else if (state.pendingGymChallenge) {
            openGymApproachModal(p);
          } else {
            spawnWildPokemon();
          }
        }, 1350);
        return;
      }
      sfx.gentleMiss();
      setNarration(`Oh no! ${state.enemy.name} broke free from the ${evalInfo.def.name}! Try again or skip!`, 'amber');
      renderAll();
      return;
    }

    sfx.catchFanfare();
    const catchLv = isMewtwo ? 80 : (state.enemy.level || 4);
    const wasShiny = Boolean(state.enemy.isShiny);
    const caughtMon = makePokemonInstance(state.enemy.id, state.enemy.name, catchLv, '', wasShiny, true);
    p.caught.push(caughtMon);
    p.battlesWon++;
    const catchDrops = recordPokemonDefeatedRewards(p);
    if (p.activePokemonUid !== caughtMon.uid) {
      recordPartnerBattleCompletion(p);
    }

    // Award Trainer EXP if caught before 0 HP
    let trainerExpRes = { gained: 0, leveledUp: false, newLevel: p.trainerLevel, unlocks: [] };
    if (state.enemy.hp > 0) {
      trainerExpRes = awardTrainerExp(p, state.enemy.id, state.enemy.level, false);
    }

    if (isMewtwo) {
      p.inCeruleanCave = false;
      p.ceruleanCaveWins = 0;
      p.pokeballs.ultra_ball = (p.pokeballs.ultra_ball || 0) + 1;
      catchDrops.push('+1 Ultra Ball');
    } else if (state.enemy.isRoamingBeast) {
      if (Array.isArray(p.roamingBeasts)) {
        const entry = p.roamingBeasts.find(b => b.id === state.enemy.id);
        if (entry) entry.caught = true;
      }
      p.pokeballs.ultra_ball = (p.pokeballs.ultra_ball || 0) + 1;
      catchDrops.push('+1 Ultra Ball');
    } else if (state.enemy.isLegendaryBird) {
      p.pokeballs.ultra_ball = (p.pokeballs.ultra_ball || 0) + 1;
      catchDrops.push('+1 Ultra Ball');
    } else if (p.inCeruleanCave) {
      p.ceruleanCaveWins = (p.ceruleanCaveWins || 0) + 1;
    } else if (p.inMtSilver) {
      p.mtSilverWins = (p.mtSilverWins || 0) + 1;
    } else if (p.dexFillMode) {
      p.stageIndex = (p.stageIndex + 1) % STAGES.length;
    } else {
      state.gymProgressWins++;
      p.stageIndex = (p.stageIndex + 1) % STAGES.length;
      if (!state.pendingGymChallenge && state.gymProgressWins >= 20) {
        state.pendingGymChallenge = { reason: '20 Pokémon Beaten!' };
      }
    }
    saveData();

    const expTag = trainerExpRes.gained > 0 ? ` (+${trainerExpRes.gained} Trainer EXP)` : '';
    const dropTag = catchDrops.length > 0 ? ` • 🎁 ${catchDrops.join(', ')}!` : '';
    setNarration(
      wasShiny
        ? `✨ Gotcha! Shiny ${state.enemy.name} (Lv.${catchLv}) was caught in a ${evalInfo.def.name}!${expTag}${dropTag}`
        : `Gotcha! ${state.enemy.name} (Lv.${catchLv}) was caught in a ${evalInfo.def.name}!${expTag}${dropTag}`,
      'emerald'
    );
    state.busy = false;
    const afterCatchStep = () => {
      if (isMewtwo) {
        setNarration('🎉 Mewtwo joined your Pokédex! Your journey continues in Johto!', 'emerald');
        spawnWildPokemon();
      } else if (p.inCeruleanCave && p.ceruleanCaveWins >= 30) {
        openGymApproachModal(p, MEWTWO_BOSS);
      } else if (p.inMtSilver && p.mtSilverWins >= 30) {
        openGymApproachModal(p, RED_BOSS);
      } else if (state.pendingGymChallenge) {
        openGymApproachModal(p);
      } else {
        spawnWildPokemon();
      }
    };

    if (p.settings.renameOnCatch !== false) {
      openNicknameModal(caughtMon.uid, afterCatchStep);
    } else {
      renderAll();
      afterCatchStep();
    }
  }, 2150);
}

function skipCatch() {
  if (state.busy) return;
  const p = getActiveProfile();
  sfx.click();
  p.battlesWon++;
  const skipDrops = recordPokemonDefeatedRewards(p);
  recordPartnerBattleCompletion(p);
  saveData();
  if (skipDrops.length > 0) {
    setNarration(`🎁 Milestone Reward: ${skipDrops.join(', ')}!`, 'blue');
  }

  if (state.enemy.hp > 0) {
    awardTrainerExp(p, state.enemy.id, state.enemy.level, false);
  }

  if (state.enemy.isBurnedTowerFlee) {
    handleBurnedTowerBeastFlee(p);
    return;
  }

  if (state.enemy.isLegendaryBird || state.enemy.isRoamingBeast) {
    saveData();
    spawnWildPokemon();
    return;
  }

  if (p.inCeruleanCave) {
    p.ceruleanCaveWins = (p.ceruleanCaveWins || 0) + 1;
    saveData();
    if (p.ceruleanCaveWins >= 30) {
      openGymApproachModal(p, MEWTWO_BOSS);
    } else {
      spawnWildPokemon();
    }
    return;
  }

  if (p.inMtSilver) {
    p.mtSilverWins = (p.mtSilverWins || 0) + 1;
    saveData();
    if (p.mtSilverWins >= 30) {
      openGymApproachModal(p, RED_BOSS);
    } else {
      spawnWildPokemon();
    }
    return;
  }

  if (p.dexFillMode) {
    p.stageIndex = (p.stageIndex + 1) % STAGES.length;
    saveData();
    spawnWildPokemon();
    return;
  }

  state.gymProgressWins++;
  p.stageIndex = (p.stageIndex + 1) % STAGES.length;
  if (!state.pendingGymChallenge && state.gymProgressWins >= 20) {
    state.pendingGymChallenge = { reason: '20 Pokémon Beaten!' };
  }
  saveData();
  if (state.pendingGymChallenge) {
    openGymApproachModal(p);
  } else {
    spawnWildPokemon();
  }
}

function spawnWildPokemon() {
  const p = getActiveProfile();
  if (!Array.isArray(p.legendaryBirdsHandled)) p.legendaryBirdsHandled = [];

  // Burned Tower awakening event right after Ecruteak Gym (Fog Badge)
  if (p.pendingBurnedTower || (p.badges.includes('morty') && !p.burnedTowerVisited)) {
    openBurnedTowerApproachModal(p);
    return;
  }

  // Roaming Lv.60 Raikou (Storm Badge), Suicune (Glacier Badge), and Entei (Rising Badge)
  if (!p.inCeruleanCave && !p.inMtSilver && !p.dexFillMode && Array.isArray(p.roamingBeasts) && p.roamingBeasts.length > 0) {
    const eligibleBeasts = p.roamingBeasts.filter(b => {
      if (b.caught) return false;
      const meta = BURNED_TOWER_BEASTS.find(m => m.id === b.id);
      return meta && (p.badges || []).includes(meta.requiredBadge);
    });
    if (eligibleBeasts.length > 0 && Math.random() < 0.25) {
      const beast = eligibleBeasts[randInt(0, eligibleBeasts.length - 1)];
      const johtoStages = STAGES.filter(s => s.region === 'Johto');
      if (johtoStages.length > 0) {
        const chosenStage = johtoStages[randInt(0, johtoStages.length - 1)];
        const stIdx = STAGES.findIndex(s => s.id === chosenStage.id);
        if (stIdx >= 0) p.stageIndex = stIdx;
      }
      const isShiny = rollShiny(p);
      state.enemy = {
        id: beast.id,
        name: beast.name,
        level: 60,
        hp: 100,
        maxHp: 100,
        isShiny,
        isRoamingBeast: true
      };
      setNarration(
        isShiny
          ? `✨ A roaming SHINY Lv.60 ${beast.name} appeared in Johto! Weaken it to catch it!`
          : `⚡ A roaming Lv.60 ${beast.name} appeared in Johto! Weaken it to catch it!`,
        'blue'
      );
      renderAll();
      if (isShiny) triggerShinyBurst('enemy');
      nextQuestion();
      return;
    }
  }

  // Check post-Gym Legendary Bird encounters (75% chance after Soul Badge, Volcano Badge, or all 8 Kanto Badges)
  const birdChecks = [
    { key: 'zapdos',   unlocked: p.badges.includes('koga') },
    { key: 'articuno', unlocked: p.badges.includes('blaine') },
    { key: 'moltres',  unlocked: GYM_LEADERS.every(g => p.badges.includes(g.id)) && (p.eliteFourDefeated || []).length === 0 }
  ];

  for (const chk of birdChecks) {
    if (chk.unlocked && !p.legendaryBirdsHandled.includes(chk.key)) {
      p.legendaryBirdsHandled.push(chk.key);
      p.pendingLegendaryBird = null;
      if (Math.random() < 0.75) {
        const bird = LEGENDARY_BIRD_ENCOUNTERS[chk.key];
        saveData();
        openGymApproachModal(p, bird);
        return;
      }
      saveData();
    }
  }

  if (p.inCeruleanCave) {
    const caveStageIdx = STAGES.findIndex(s => s.id === 'cave');
    if (caveStageIdx >= 0) p.stageIndex = caveStageIdx;
    const pick = CERULEAN_CAVE_POOL[randInt(0, CERULEAN_CAVE_POOL.length - 1)];
    const lv = randInt(55, 67);
    const isShiny = rollShiny(p);
    recordEncounteredSpecies(p, pick.id);
    saveData();
    state.enemy = { id: pick.id, name: pick.name, level: lv, hp: 100, maxHp: 100, isShiny };
    setNarration(
      isShiny
        ? `✨ A wild SHINY ${pick.name} (Lv.${lv}) appeared in Cerulean Cave! (${p.ceruleanCaveWins || 0}/30)`
        : `Wild ${pick.name} (Lv.${lv}) appeared in Cerulean Cave! (${p.ceruleanCaveWins || 0}/30)`,
      isShiny ? 'blue' : 'normal'
    );
    renderAll();
    if (isShiny) triggerShinyBurst('enemy');
    nextQuestion();
    return;
  }

  if (p.inMtSilver) {
    const silverStageIdx = STAGES.findIndex(s => s.id === 'johto_ice');
    if (silverStageIdx >= 0) p.stageIndex = silverStageIdx;
    const pick = MT_SILVER_POOL[randInt(0, MT_SILVER_POOL.length - 1)];
    const lv = randInt(48, 58);
    const isShiny = rollShiny(p);
    recordEncounteredSpecies(p, pick.id);
    saveData();
    state.enemy = { id: pick.id, name: pick.name, level: lv, hp: 100, maxHp: 100, isShiny };
    setNarration(
      isShiny
        ? `✨ A wild SHINY ${pick.name} (Lv.${lv}) appeared on Mt. Silver! (${p.mtSilverWins || 0}/30)`
        : `❄️ Wild ${pick.name} (Lv.${lv}) appeared on Mt. Silver! (${p.mtSilverWins || 0}/30)`,
      isShiny ? 'blue' : 'normal'
    );
    renderAll();
    if (isShiny) triggerShinyBurst('enemy');
    nextQuestion();
    return;
  }

  if (p.dexFillMode) {
    const seenSet = new Set([...(p.encounteredSpecies || []), ...(p.caught || []).map(c => c.id)]);
    const allWildEntries = [];
    STAGES.forEach((st, idx) => {
      const stPool = WILD_POOL[st.id] || [];
      stPool.forEach(mon => allWildEntries.push({ ...mon, stageIdx: idx }));
    });
    CERULEAN_CAVE_POOL.forEach(mon => {
      const cIdx = STAGES.findIndex(s => s.id === 'cave');
      allWildEntries.push({ ...mon, stageIdx: cIdx >= 0 ? cIdx : 0 });
    });
    MT_SILVER_POOL.forEach(mon => {
      const mIdx = STAGES.findIndex(s => s.id === 'johto_ice');
      allWildEntries.push({ ...mon, stageIdx: mIdx >= 0 ? mIdx : 0 });
    });

    const unseenEntries = allWildEntries.filter(e => !seenSet.has(e.id));
    const candidateList = unseenEntries.length > 0 ? unseenEntries : allWildEntries;
    const chosen = candidateList[randInt(0, candidateList.length - 1)];
    p.stageIndex = chosen.stageIdx;

    const trainerLv = p.trainerLevel || 1;
    const lv = Math.max(2, trainerLv + 5);
    const isShiny = rollShiny(p);
    const isFirstSighting = !seenSet.has(chosen.id);
    recordEncounteredSpecies(p, chosen.id);
    saveData();

    state.enemy = { id: chosen.id, name: chosen.name, level: lv, hp: 100, maxHp: 100, isShiny };
    const dexTag = isFirstSighting ? '🆕 New Pokédex Discovery! ' : '';
    setNarration(
      isShiny
        ? `✨ ${dexTag}A wild SHINY ${chosen.name} (Lv.${lv}) appeared across Kanto & Johto!`
        : `${dexTag}Wild ${chosen.name} (Lv.${lv}) appeared! Solve to attack!`,
      isFirstSighting || isShiny ? 'blue' : 'normal'
    );
    renderAll();
    if (isShiny) triggerShinyBurst('enemy');
    nextQuestion();
    return;
  }

  const kantoCleared = (p.championsDefeated || []).includes(KANTO_CHAMPION.id);
  const validStages = STAGES.filter(s => kantoCleared ? s.region === 'Johto' : s.region === 'Kanto');
  const currentStage = STAGES[p.stageIndex % STAGES.length];
  if (!validStages.some(s => s.id === currentStage.id)) {
    const fallbackStage = validStages[0] || STAGES[0];
    p.stageIndex = STAGES.findIndex(s => s.id === fallbackStage.id);
  }

  const stage = STAGES[p.stageIndex % STAGES.length];
  const pool = WILD_POOL[stage.id] || WILD_POOL.grass;
  const pick = pool[randInt(0, pool.length - 1)];
  const trainerLv = p.trainerLevel || 1;
  const lv = Math.max(2, trainerLv + 5);
  const isShiny = rollShiny(p);
  recordEncounteredSpecies(p, pick.id);
  saveData();

  state.enemy = { id: pick.id, name: pick.name, level: lv, hp: 100, maxHp: 100, isShiny };
  setNarration(
    isShiny
      ? `✨ A wild SHINY ${pick.name} (Lv.${lv}) appeared! Solve to attack!`
      : `Wild ${pick.name} (Lv.${lv}) appeared! Solve to attack!`,
    isShiny ? 'blue' : 'normal'
  );
  renderAll();
  if (isShiny) triggerShinyBurst('enemy');
  nextQuestion();
}

function nextQuestion() {
  state.mistakeCount = 0;
  state.mistakeOnCurrent = false;
  state.lastWrongAnswer = null;
  state.answerRevealed = false;
  state.hintCountedForCurrentQ = false;
  state.answerCountedForCurrentQ = false;
  state.stackedSpotCol = null;
  state.numpadValue = '';
  state.currentQ = generateProblem();
  renderQuestion();
}
