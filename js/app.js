/* =====================================================================
   9. NUMBER PAD & EVENT WIRING
   ===================================================================== */
function buildNumpad() {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', ':', '⌫'];
  const wrap = document.getElementById('numpad-keys');
  wrap.innerHTML = '';
  keys.forEach(k => {
    const btn = document.createElement('button');
    btn.className = 'move-btn py-2 font-pixel text-xs text-center text-[#2b3440]';
    btn.textContent = k;
    btn.onclick = () => {
      sfx.click();
      if (k === '⌫') {
        state.numpadValue = state.numpadValue.slice(0, -1);
      } else if (state.numpadValue.length < 5) {
        state.numpadValue += k;
      }
      document.getElementById('numpad-display').textContent = state.numpadValue || '?';
    };
    wrap.appendChild(btn);
  });

  document.getElementById('numpad-submit').onclick = () => {
    if (!state.numpadValue) return;
    submitAnswer(state.numpadValue);
  };
}

function wireEvents() {
  buildNumpad();

  document.getElementById('btn-toggle-helper').onclick = () => {
    sfx.click();
    openHintModal();
  };

  document.querySelectorAll('.hint-tab-btn').forEach(btn => {
    btn.onclick = () => {
      sfx.click();
      state.hintMethod = btn.dataset.method;
      updateHintTabsUI();
      renderHintVisual();
    };
  });

  document.getElementById('btn-hint-replay').onclick = () => {
    sfx.click();
    renderHintVisual();
  };

  document.getElementById('btn-hint-show-answer').onclick = () => {
    sfx.click();
    state.answerRevealed = !state.answerRevealed;
    if (state.answerRevealed && !state.answerCountedForCurrentQ) {
      const p = getActiveProfile();
      if (p && p.stats) {
        p.stats.answersShown = (p.stats.answersShown || 0) + 1;
        const sess = ensureActiveSession(p);
        if (sess) {
          sess.answersShown = (sess.answersShown || 0) + 1;
          sess.lastActiveAt = Date.now();
        }
        state.answerCountedForCurrentQ = true;
        saveData();
      }
    }
    updateHintActionControls();
    renderHintVisual();
  };

  const closeHintFn = () => {
    sfx.click();
    document.getElementById('modal-hint').classList.add('hidden');
  };
  document.getElementById('btn-hint-close').onclick = closeHintFn;
  document.getElementById('btn-hint-ready').onclick = closeHintFn;

  document.getElementById('btn-throw-ball').onclick = throwPokeBall;
  document.getElementById('btn-change-ball').onclick = () => {
    sfx.click();
    openPokeballSelectModal();
  };
  document.getElementById('btn-skip-catch').onclick = skipCatch;

  document.getElementById('btn-gym-not-ready').onclick = () => {
    sfx.click();
    document.getElementById('modal-gym-approach').classList.add('hidden');
    state.pendingGymChallenge = null;
    state.gymProgressStreak = 0;
    state.gymProgressWins = 0;
    setNarration('No problem! Keep training in the wild until you are ready!', 'blue');
    spawnWildPokemon();
  };

  document.getElementById('btn-gym-lets-go').onclick = () => {
    sfx.click();
    document.getElementById('modal-gym-approach').classList.add('hidden');
    const p = getActiveProfile();
    const queued = state.pendingGymChallenge?.challenger || null;
    startNextGymLeader(p, queued);
  };

  document.getElementById('btn-gym-badge-continue').onclick = () => {
    sfx.click();
    document.getElementById('modal-gym-approach').classList.add('hidden');
    spawnWildPokemon();
  };

  const triggerSaveFeedback = () => {
    sfx.click();
    saveData();
    setNarration('💾 Progress saved! Your Pokémon, Trainer Level, items, and badges are safe!', 'emerald');
  };
  document.getElementById('btn-save').onclick = triggerSaveFeedback;
  document.getElementById('btn-save-m').onclick = triggerSaveFeedback;

  document.getElementById('btn-profiles').onclick = () => { sfx.click(); openProfilesModal(); };
  document.getElementById('btn-pokedex').onclick = () => { sfx.click(); openPokedexModal(); };
  document.getElementById('pokedex-sort-select').onchange = (e) => {
    sfx.click();
    state.pokedexSortBy = e.target.value;
    openPokedexModal(true);
  };
  document.getElementById('btn-pokedex-select-mode').onclick = () => {
    sfx.click();
    state.pokedexMultiSelect = !state.pokedexMultiSelect;
    if (!state.pokedexMultiSelect) state.pokedexSelectedUids = [];
    openPokedexModal(true);
  };
  document.getElementById('btn-pokedex-cancel-select').onclick = () => {
    sfx.click();
    state.pokedexMultiSelect = false;
    state.pokedexSelectedUids = [];
    openPokedexModal(true);
  };
  document.getElementById('btn-pokedex-release-selected').onclick = () => {
    const p = getActiveProfile();
    if (!p || state.pokedexSelectedUids.length === 0) return;
    const toRelease = new Set(state.pokedexSelectedUids);
    toRelease.delete(p.activePokemonUid);
    const remaining = p.caught.filter(mon => !toRelease.has(mon.uid));
    if (remaining.length === 0) return;
    const releasedCount = p.caught.length - remaining.length;
    if (releasedCount <= 0) return;
    sfx.click();
    p.caught = remaining;
    state.pokedexSelectedUids = [];
    state.pokedexMultiSelect = false;
    saveData();
    renderAll();
    setNarration(`Released ${releasedCount} Pokémon back into the wild!`, 'amber');
    openPokedexModal(false);
  };
  document.getElementById('btn-pokedex-back').onclick = () => { sfx.click(); openPokedexModal(true); };
  document.getElementById('btn-pokedex-detail-rename').onclick = () => {
    sfx.click();
    if (state.selectedPokedexUid) openNicknameModal(state.selectedPokedexUid);
  };
  document.getElementById('btn-items').onclick = () => { sfx.click(); openItemsModal(); };
  document.getElementById('btn-progress').onclick = () => { sfx.click(); openProgressModal(); };
  document.getElementById('btn-progress-m').onclick = () => { sfx.click(); openProgressModal(); };
  document.querySelectorAll('.progress-tab-btn').forEach(btn => {
    btn.onclick = () => {
      sfx.click();
      state.progressTab = btn.dataset.progressTab;
      updateProgressTabUI();
    };
  });
  document.getElementById('btn-settings').onclick = () => { sfx.click(); openSettingsModal(); };
  document.getElementById('btn-settings-m').onclick = () => { sfx.click(); openSettingsModal(); };

  const toggleMute = () => {
    state.muted = !state.muted;
    const icon = state.muted ? '🔇' : '🔊';
    document.getElementById('btn-mute').textContent = icon;
    document.getElementById('btn-mute-m').textContent = icon;
  };
  document.getElementById('btn-mute').onclick = toggleMute;
  document.getElementById('btn-mute-m').onclick = toggleMute;

  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.onclick = () => {
      sfx.click();
      document.getElementById(btn.dataset.target).classList.add('hidden');
    };
  });

  document.getElementById('btn-evo-continue').onclick = () => {
    sfx.click();
    document.getElementById('modal-evolution').classList.add('hidden');
  };

  document.getElementById('btn-region-go-johto').onclick = () => {
    sfx.click();
    const p = getActiveProfile();
    p.inCeruleanCave = false;
    saveData();
    document.getElementById('modal-region-clear').classList.add('hidden');
    setNarration('🚢 Welcome to the Johto Region! A new adventure begins!', 'blue');
    spawnWildPokemon();
  };

  document.getElementById('btn-region-enter-cave').onclick = () => {
    sfx.click();
    const p = getActiveProfile();
    p.inCeruleanCave = true;
    p.ceruleanCaveWins = 0;
    saveData();
    document.getElementById('modal-region-clear').classList.add('hidden');
    setNarration('🕯️ You entered Cerulean Cave! Defeat 30 cave Pokémon to awaken Mewtwo!', 'blue');
    spawnWildPokemon();
  };

  document.getElementById('btn-region-explore-dex').onclick = () => {
    sfx.click();
    const p = getActiveProfile();
    p.inMtSilver = false;
    p.dexFillMode = true;
    saveData();
    document.getElementById('modal-region-clear').classList.add('hidden');
    setNarration('🧭 Exploring Kanto & Johto to discover unseen Pokémon for your Pokédex!', 'blue');
    spawnWildPokemon();
  };

  document.getElementById('btn-region-climb-mtsilver').onclick = () => {
    sfx.click();
    const p = getActiveProfile();
    p.inMtSilver = true;
    p.mtSilverWins = 0;
    p.dexFillMode = false;
    saveData();
    document.getElementById('modal-region-clear').classList.add('hidden');
    setNarration('❄️ You began the steep climb up Mt. Silver! Defeat 30 mountain Pokémon to reach the summit!', 'blue');
    spawnWildPokemon();
  };

  document.getElementById('btn-ending-continue').onclick = () => {
    sfx.click();
    const p = getActiveProfile();
    p.inMtSilver = false;
    p.dexFillMode = true;
    saveData();
    document.getElementById('modal-region-clear').classList.add('hidden');
    setNarration('📖 Your post-game journey continues across Kanto & Johto! Tracking unseen Pokémon for your Pokédex!', 'emerald');
    spawnWildPokemon();
  };

  document.getElementById('btn-ending-restart').onclick = () => {
    sfx.click();
    const p = getActiveProfile();
    const keptName = p.name || 'Trainer';
    const keptSettings = { ...(p.settings || {}) };
    const starter = STARTERS[1];
    const starterInst = makePokemonInstance(starter.id, starter.name, 5, '', false);

    p.trainerLevel = 1;
    p.trainerExp = 0;
    p.caught = [starterInst];
    p.activePokemonUid = starterInst.uid;
    p.stageIndex = 0;
    p.streak = 0;
    p.recentResults = [];
    p.battlesWon = 0;
    p.items = { potion: 1, super_potion: 0, hyper_potion: 0, max_potion: 0 };
    p.revives = 1;
    p.rareCandies = 0;
    p.pokeballs = { poke_ball: 5, great_ball: 0, ultra_ball: 0 };
    p.selectedBall = 'poke_ball';
    p.badges = [];
    p.eliteFourDefeated = [];
    p.championsDefeated = [];
    p.rewards = [];
    p.legendaryBirdsHandled = [];
    p.inCeruleanCave = false;
    p.ceruleanCaveWins = 0;
    p.inMtSilver = false;
    p.mtSilverWins = 0;
    p.redDefeated = false;
    p.dexFillMode = false;
    p.pendingBurnedTower = false;
    p.burnedTowerVisited = false;
    p.roamingBeasts = [];
    p.encounteredSpecies = [starter.id];
    p.encountersSinceShiny = 0;
    p.settings = keptSettings;

    state.gymBattle = null;
    state.pendingGymChallenge = null;
    state.gymProgressStreak = 0;
    state.gymProgressWins = 0;
    state.burnedTowerQueue = null;

    saveData();
    document.getElementById('modal-region-clear').classList.add('hidden');
    setNarration(`🌟 Welcome back, ${keptName}! A brand-new adventure begins in Kanto!`, 'emerald');
    spawnWildPokemon();
  };

  document.getElementById('btn-region-clear-ok').onclick = () => {
    sfx.click();
    document.getElementById('modal-region-clear').classList.add('hidden');
    spawnWildPokemon();
  };

  document.getElementById('btn-nick-save').onclick = () => { sfx.click(); closeNicknameModal(true); };
  document.getElementById('btn-nick-skip').onclick = () => { sfx.click(); closeNicknameModal(false); };
  document.getElementById('nick-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') closeNicknameModal(true);
  });

  document.getElementById('btn-new-profile').onclick = () => {
    document.getElementById('modal-profiles').classList.add('hidden');
    openWelcomeWizard();
  };

  document.getElementById('btn-cancel-delete-profile').onclick = () => {
    sfx.click();
    pendingDeleteProfileId = null;
    document.getElementById('modal-delete-profile').classList.add('hidden');
  };

  document.getElementById('btn-confirm-delete-profile').onclick = () => {
    sfx.click();
    confirmDeleteProfile();
  };

  document.getElementById('btn-settings-delete-profile').onclick = () => {
    sfx.click();
    const p = getActiveProfile();
    if (p) openDeleteProfileConfirm(p.id);
  };

  document.querySelectorAll('.settings-tab-btn').forEach(btn => {
    btn.onclick = () => {
      sfx.click();
      state.settingsTab = btn.dataset.settingsTab;
      updateSettingsTabUI();
    };
  });

  document.querySelectorAll('.quick-grade-btn').forEach(btn => {
    btn.onclick = () => {
      sfx.click();
      const gradeId = btn.dataset.gradeId;
      state.selectedGradeLevel = gradeId;
      const preset = ONTARIO_GRADE_CURRICULUM[gradeId];
      if (preset) {
        document.getElementById('set-range').value = preset.defaultRange;
      }
      updateQuickGradeUI();
    };
  });

  document.getElementById('set-auto-difficulty').onchange = () => {
    updateAutoAdjustTagUI();
  };

  document.querySelectorAll('.show-ans-opt-btn').forEach(btn => {
    btn.onclick = () => {
      sfx.click();
      state.selectedShowAnswerMode = btn.dataset.showMode;
      updateShowAnswerOptionUI();
    };
  });

  document.getElementById('btn-save-settings').onclick = () => {
    const p = getActiveProfile();
    const prevGradeId = p.settings.gradeLevel || 'grade1';
    const prevRange = p.settings.range || '20';
    const prevAutoDiff = p.settings.autoDifficulty !== false;
    const prevTierInfo = getTierInfoForSettings(prevGradeId, prevRange);

    const nextGradeId = state.selectedGradeLevel || 'grade1';
    const nextRange = document.getElementById('set-range').value;
    const nextAutoDiff = document.getElementById('set-auto-difficulty').checked;
    const nextTierInfo = getTierInfoForSettings(nextGradeId, nextRange);
    const nextGradeMeta = ONTARIO_GRADE_CURRICULUM[nextGradeId] || ONTARIO_GRADE_CURRICULUM.grade1;

    if (prevGradeId !== nextGradeId || prevRange !== nextRange) {
      p.recentResults = [];
    }
    p.settings.gradeLevel = nextGradeId;
    p.settings.helperMode = document.getElementById('set-helper-mode').value;
    p.settings.range = nextRange;
    p.settings.questionStyle = document.getElementById('set-style').value;
    p.settings.inputMode = document.getElementById('set-input').value;
    p.settings.renameOnCatch = document.getElementById('set-rename-on-catch').checked;
    p.settings.milestoneBurst = document.getElementById('set-milestone-burst').checked;
    p.settings.autoDifficulty = nextAutoDiff;
    p.settings.visualHelpers = document.getElementById('set-visual-helpers').checked;
    p.settings.showAnswerMode = state.selectedShowAnswerMode;

    if (prevGradeId !== nextGradeId && nextRange === nextGradeMeta.defaultRange) {
      recordLevelMilestone(p, {
        fromTier: prevTierInfo.tier,
        toTier: nextTierInfo.tier,
        gradeId: nextGradeId,
        range: nextRange,
        reason: `Parent picked ${nextGradeMeta.label} preset`,
        type: 'preset'
      });
    } else if (prevGradeId !== nextGradeId || prevRange !== nextRange) {
      const rangeLabel = document.getElementById('set-range').selectedOptions[0]?.textContent || `Up to ${nextRange}`;
      recordLevelMilestone(p, {
        fromTier: prevTierInfo.tier,
        toTier: nextTierInfo.tier,
        gradeId: nextGradeId,
        range: nextRange,
        reason: `Parent updated level to ${nextGradeMeta.label} (${rangeLabel})`,
        type: 'preset'
      });
    } else if (prevAutoDiff !== nextAutoDiff) {
      recordLevelMilestone(p, {
        fromTier: prevTierInfo.tier,
        toTier: nextTierInfo.tier,
        gradeId: nextGradeId,
        range: nextRange,
        reason: `Auto-Adjust Difficulty turned ${nextAutoDiff ? 'ON' : 'OFF'}`,
        type: 'setting'
      });
    }

    saveData();
    document.getElementById('modal-settings').classList.add('hidden');
    nextQuestion();
  };

  document.getElementById('btn-relaunch-guide').onclick = () => {
    document.getElementById('modal-settings').classList.add('hidden');
    openWelcomeWizard();
  };

  document.getElementById('btn-start-grade1').onclick = () => { sfx.click(); finishOnboarding('5'); };
  document.getElementById('btn-start-grade2').onclick = () => { sfx.click(); finishOnboarding('50'); };
  document.getElementById('btn-start-skillcheck').onclick = () => { sfx.click(); startSkillCheck(); };
}

/* =====================================================================
   10. INITIALIZE APP
   ===================================================================== */
window.addEventListener('DOMContentLoaded', () => {
  wireEvents();
  const hasExisting = loadData();
  if (hasExisting) {
    const p = getActiveProfile();
    const partner = getActivePokemon(p);
    const evo = partner ? EVOLUTION_TABLE[partner.id] : null;
    if (partner && evo && partner.level >= evo.reqLevel && (!partner.evoBattlesRemaining || partner.evoBattlesRemaining <= 0)) {
      partner.evoBattlesRemaining = 1;
      saveData();
    }
    spawnWildPokemon();
  } else {
    openWelcomeWizard();
  }
});
