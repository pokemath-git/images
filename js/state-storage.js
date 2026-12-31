function triggerShinyBurst(target = 'enemy') {
  const el = document.getElementById(target === 'player' ? 'player-shiny-burst' : 'enemy-shiny-burst');
  if (!el) return;
  el.classList.add('hidden');
  const ring = el.querySelector('.shiny-sparkle-ring');
  if (ring) {
    ring.classList.remove('shiny-sparkle-ring');
    void ring.offsetWidth;
    ring.classList.add('shiny-sparkle-ring');
  }
  el.classList.remove('hidden');
  sfx.shinyChime();
  clearTimeout(el._shinyTimer);
  el._shinyTimer = setTimeout(() => {
    el.classList.add('hidden');
  }, 1500);
}

/* Web Audio API Retro Sound Effects (Zero external URLs needed) */
const sfx = (() => {
  let ctx = null;
  const getCtx = () => {
    if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  };
  const playTone = (freq, type = 'sine', duration = 0.12, delay = 0, vol = 0.08) => {
    if (state && state.muted) return;
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime + delay);
    gain.gain.setValueAtTime(vol, c.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(c.currentTime + delay);
    osc.stop(c.currentTime + delay + duration);
  };
  return {
    click: () => playTone(520, 'triangle', 0.06, 0, 0.05),
    attackHit: () => {
      playTone(180, 'sawtooth', 0.09, 0, 0.09);
      playTone(110, 'square', 0.14, 0.06, 0.09);
    },
    gentleMiss: () => {
      playTone(260, 'sine', 0.14, 0, 0.07);
      playTone(210, 'sine', 0.18, 0.1, 0.07);
    },
    ballWobble: () => playTone(380, 'triangle', 0.08, 0, 0.06),
    flee: () => {
      playTone(440, 'triangle', 0.09, 0, 0.07);
      playTone(330, 'triangle', 0.12, 0.08, 0.07);
      playTone(220, 'triangle', 0.16, 0.16, 0.07);
    },
    levelUp: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 'triangle', 0.14, i * 0.08, 0.08));
    },
    catchFanfare: () => {
      [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) => playTone(f, 'square', 0.13, i * 0.09, 0.06));
    },
    shinyChime: () => {
      [987.77, 1318.51, 1567.98, 2093.0].forEach((f, i) => playTone(f, 'sine', 0.22, i * 0.07, 0.08));
    }
  };
})();

function getPokedexMeta(speciesId, fallbackName = 'Pokémon') {
  if (POKEDEX_INFO[speciesId]) return POKEDEX_INFO[speciesId];
  return {
    category: 'Wild Pokémon',
    rarity: 'Common',
    height: '0.8 m',
    weight: '15.0 kg',
    abilities: ['Keen Eye'],
    baseStats: { hp: 55, atk: 55, def: 55, spd: 55 },
    entry: `${fallbackName} is a lively Pokémon discovered along the trainer routes.`
  };
}

function getMovesForSpecies(speciesId) {
  if (SPECIES_MOVES[speciesId]) return SPECIES_MOVES[speciesId];
  const starter = STARTERS.find(s => s.id === speciesId);
  if (starter) return starter.moves;
  const eeveeEvo = EEVEELUTIONS.find(e => e.id === speciesId);
  if (eeveeEvo) return eeveeEvo.moves;
  for (const evo of Object.values(EVOLUTION_TABLE)) {
    if (evo.toId === speciesId && evo.moves) return evo.moves;
  }
  return MOVE_NAMES_DEFAULT;
}

function makePokemonInstance(speciesId, speciesName, level = 4, nickname = '', isShiny = false, capturedAboveEvo = false) {
  const maxHp = 20 + Math.max(0, level - 4) * 3;
  const evo = EVOLUTION_TABLE[speciesId];
  const needsDelay = Boolean(capturedAboveEvo && evo && level >= evo.reqLevel);
  return {
    uid: 'pk_' + Date.now() + '_' + Math.floor(Math.random() * 100000),
    id: speciesId,
    name: speciesName,
    nickname: nickname || '',
    isShiny: Boolean(isShiny),
    caughtAt: Date.now(),
    level: level,
    exp: 0,
    expToNext: 60 + level * 12,
    hp: maxHp,
    maxHp: maxHp,
    evoBattlesRemaining: needsDelay ? 5 : 0
  };
}

function getDisplayName(pk) {
  return (pk.nickname && pk.nickname.trim()) ? pk.nickname.trim() : pk.name;
}

const DIFFICULTY_TIERS = [
  { tier: 1, gradeId: 'grade1', gradeLabel: 'Grade 1', range: '5',        title: 'Grade 1 — Gentle Start',   desc: 'Addition & subtraction within 5 & missing-number warm-ups' },
  { tier: 2, gradeId: 'grade1', gradeLabel: 'Grade 1', range: '10',       title: 'Grade 1 — Core',           desc: 'Facts within 10, comparisons & nickels/dimes coins' },
  { tier: 3, gradeId: 'grade1', gradeLabel: 'Grade 1', range: 'bridge10', title: 'Grade 1 — Bridging 10',    desc: 'Making 10 strategies, whole-hour clocks & coins up to 50¢' },
  { tier: 4, gradeId: 'grade1', gradeLabel: 'Grade 1+',range: '20',       title: 'Grade 1 — Confident',      desc: 'Addition & subtraction mastery within 20 & half-hour clocks' },
  { tier: 5, gradeId: 'grade2', gradeLabel: 'Grade 2', range: '50',       title: 'Grade 2 — Warm-up',        desc: 'Unlocks Fractions (halves, thirds, fourths), sums to 50 & equal groups' },
  { tier: 6, gradeId: 'grade2', gradeLabel: 'Grade 2', range: '100',      title: 'Grade 2 — Core',           desc: 'Numbers to 100, unit fractions, times tables to 5×5 & quarter-hours' },
  { tier: 7, gradeId: 'grade3', gradeLabel: 'Grade 3', range: '200',      title: 'Grade 3 — Warm-up',        desc: 'Multi-digit math to 200, unit & non-unit fractions & making change' },
  { tier: 8, gradeId: 'grade3', gradeLabel: 'Grade 3', range: '500',      title: 'Grade 3 — Core',           desc: 'Numbers to 500, multiplication/division to 7×7 & 5-min clocks' },
  { tier: 9, gradeId: 'grade4_5', gradeLabel: 'Grade 4–5', range: '1000', title: 'Grade 4 — Core',           desc: 'Numbers to 1,000, facts to 12×12 & equivalent fractions' },
  { tier: 10, gradeId: 'grade4_5', gradeLabel: 'Grade 4–5', range: '10000', title: 'Grade 4–5 — Mastery',    desc: 'Numbers to 10,000, multi-step operations & fraction sums' }
];

function getTierInfoForSettings(gradeId, range) {
  const exact = DIFFICULTY_TIERS.find(t => t.gradeId === gradeId && t.range === String(range));
  if (exact) return exact;
  const byRange = DIFFICULTY_TIERS.find(t => t.range === String(range));
  if (byRange) return byRange;
  const byGrade = DIFFICULTY_TIERS.find(t => t.gradeId === gradeId);
  return byGrade || DIFFICULTY_TIERS[0];
}

function getTierStepLabel(tierNum) {
  const t = DIFFICULTY_TIERS.find(x => x.tier === tierNum) || DIFFICULTY_TIERS[0];
  return `${t.gradeLabel} (T${t.tier})`;
}

function formatJourneyTimestamp(ts) {
  const d = new Date(ts || Date.now());
  const datePart = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  return `${datePart}, ${timePart}`;
}

function recordLevelMilestone(profile, { fromTier, toTier, gradeId, range, reason, type = 'auto', ts = Date.now() }) {
  if (!profile) return;
  if (!profile.stats) profile.stats = createEmptyStats();
  if (!Array.isArray(profile.stats.levelMilestones)) profile.stats.levelMilestones = [];
  const targetTier = toTier || getTierInfoForSettings(gradeId, range).tier;
  const targetMeta = DIFFICULTY_TIERS.find(t => t.tier === targetTier) || DIFFICULTY_TIERS[0];
  profile.stats.levelMilestones.unshift({
    id: 'ms_' + ts + '_' + Math.floor(Math.random() * 10000),
    fromTier: fromTier || null,
    toTier: targetTier,
    gradeLabel: targetMeta.gradeLabel,
    reason: reason || `Level set to ${targetMeta.gradeLabel}`,
    type,
    ts
  });
  if (profile.stats.levelMilestones.length > 25) {
    profile.stats.levelMilestones.length = 25;
  }
}

function ensureActiveSession(profile) {
  if (!profile) return null;
  if (!profile.stats) profile.stats = createEmptyStats();
  if (!Array.isArray(profile.stats.sessions)) profile.stats.sessions = [];
  const now = Date.now();
  const SESSION_GAP_MS = 30 * 60 * 1000; // New session after 30 minutes of inactivity
  let latest = profile.stats.sessions[0];
  const curTierInfo = getTierInfoForSettings(profile.settings?.gradeLevel || 'grade1', profile.settings?.range || '20');

  if (!latest || (now - (latest.lastActiveAt || latest.startedAt || 0)) > SESSION_GAP_MS) {
    latest = {
      id: 'sess_' + now + '_' + Math.floor(Math.random() * 10000),
      startedAt: now,
      lastActiveAt: now,
      startTier: curTierInfo.tier,
      endTier: curTierInfo.tier,
      gradeLabel: curTierInfo.gradeLabel,
      answered: 0,
      correct: 0,
      hints: 0,
      answersShown: 0
    };
    profile.stats.sessions.unshift(latest);
    if (profile.stats.sessions.length > 20) {
      profile.stats.sessions.length = 20;
    }
  }
  return latest;
}


function createEmptyStats() {
  return {
    totalAnswered: 0,
    totalCorrect: 0,
    bestStreak: 0,
    hintsUsed: 0,
    answersShown: 0,
    concepts: {
      joining: { label: 'Joining (Add)', right: 0, total: 0 },
      separating: { label: 'Separating (Subtract)', right: 0, total: 0 },
      partPartWhole: { label: 'Part-Part-Whole', right: 0, total: 0 },
      comparison: { label: 'Comparison', right: 0, total: 0 },
      money: { label: 'Money & Financial Literacy', right: 0, total: 0 },
      time: { label: 'Telling Time', right: 0, total: 0 },
      multiplication: { label: 'Multiplication', right: 0, total: 0 },
      division: { label: 'Division', right: 0, total: 0 },
      fractions: { label: 'Fractions', right: 0, total: 0 }
    },
    strategies: {
      countingOn: { label: 'Counting On (+1/+2/+3)', right: 0, total: 0 },
      making10: { label: 'Making 10', right: 0, total: 0 },
      doubles: { label: 'Doubles & Near Doubles', right: 0, total: 0 },
      equalGroups: { label: 'Equal Groups & Arrays', right: 0, total: 0 },
      fractionModels: { label: 'Fraction Parts & Halves', right: 0, total: 0 },
      general: { label: 'General Number Sense', right: 0, total: 0 }
    },
    baselineGradeId: 'grade1',
    baselineTier: 2,
    sessions: [],
    levelMilestones: [],
    recentActivity: [],
    dailyLog: {}
  };
}

function migrateProfile(profile) {
  if (!Array.isArray(profile.caught) || profile.caught.length === 0) {
    const s = STARTERS[1];
    const inst = makePokemonInstance(s.id, s.name, 5, '', false);
    profile.caught = [inst];
    profile.activePokemonUid = inst.uid;
  } else {
    profile.caught = profile.caught.map((c, idx) => {
      if (!c.uid) {
        const inst = makePokemonInstance(c.id, c.name, c.level || 4, c.nickname || '', Boolean(c.isShiny));
        inst.caughtAt = idx + 1;
        return inst;
      }
      if (typeof c.isShiny !== 'boolean') c.isShiny = false;
      if (typeof c.caughtAt !== 'number') c.caughtAt = idx + 1;
      if (typeof c.level !== 'number') c.level = 4;
      if (typeof c.exp !== 'number') c.exp = 0;
      if (typeof c.expToNext !== 'number') c.expToNext = 60 + c.level * 12;
      if (typeof c.maxHp !== 'number') c.maxHp = 20 + Math.max(0, c.level - 4) * 3;
      if (typeof c.hp !== 'number') c.hp = c.maxHp;
      if (typeof c.nickname !== 'string') c.nickname = '';
      if (typeof c.evoBattlesRemaining !== 'number') c.evoBattlesRemaining = 0;
      return c;
    });
  }
  if (!Array.isArray(profile.legendaryBirdsHandled)) profile.legendaryBirdsHandled = [];
  if (typeof profile.encountersSinceShiny !== 'number') profile.encountersSinceShiny = 0;
  if (!profile.activePokemonUid || !profile.caught.some(c => c.uid === profile.activePokemonUid)) {
    profile.activePokemonUid = profile.caught[0].uid;
  }
  if (!profile.stats) profile.stats = createEmptyStats();
  if (typeof profile.stats.hintsUsed !== 'number') profile.stats.hintsUsed = 0;
  if (typeof profile.stats.answersShown !== 'number') profile.stats.answersShown = 0;
  if (typeof profile.stats.bestStreak !== 'number') profile.stats.bestStreak = profile.streak || 0;
  if (!Array.isArray(profile.stats.recentActivity)) profile.stats.recentActivity = [];
  if (!profile.stats.dailyLog || typeof profile.stats.dailyLog !== 'object') profile.stats.dailyLog = {};
  if (!profile.stats.concepts.money) profile.stats.concepts.money = { label: 'Money & Financial Literacy', right: 0, total: 0 };
  if (!profile.stats.concepts.time) profile.stats.concepts.time = { label: 'Telling Time', right: 0, total: 0 };
  if (!profile.stats.concepts.multiplication) profile.stats.concepts.multiplication = { label: 'Multiplication', right: 0, total: 0 };
  if (!profile.stats.concepts.division) profile.stats.concepts.division = { label: 'Division', right: 0, total: 0 };
  if (!profile.stats.concepts.fractions) profile.stats.concepts.fractions = { label: 'Fractions', right: 0, total: 0 };
  if (!profile.stats.strategies) profile.stats.strategies = createEmptyStats().strategies;
  if (!profile.stats.strategies.equalGroups) profile.stats.strategies.equalGroups = { label: 'Equal Groups & Arrays', right: 0, total: 0 };
  if (!profile.stats.strategies.fractionModels) profile.stats.strategies.fractionModels = { label: 'Fraction Parts & Halves', right: 0, total: 0 };

  if (!profile.settings) {
    profile.settings = {
      gradeLevel: 'grade1',
      helperMode: 'auto',
      range: '20',
      questionStyle: 'mixed',
      inputMode: 'moves',
      renameOnCatch: true,
      milestoneBurst: true,
      autoDifficulty: true,
      visualHelpers: true,
      showAnswerMode: 'after1'
    };
  }
  if (!['grade1', 'grade2', 'grade3', 'grade4_5'].includes(profile.settings.gradeLevel)) {
    if (profile.settings.range === '1000' || profile.settings.range === '10000') profile.settings.gradeLevel = 'grade4_5';
    else if (profile.settings.range === '200' || profile.settings.range === '500') profile.settings.gradeLevel = 'grade3';
    else if (profile.settings.range === '50' || profile.settings.range === '100') profile.settings.gradeLevel = 'grade2';
    else profile.settings.gradeLevel = 'grade1';
  }
  if (typeof profile.settings.renameOnCatch !== 'boolean') profile.settings.renameOnCatch = true;
  if (typeof profile.settings.milestoneBurst !== 'boolean') profile.settings.milestoneBurst = true;
  if (typeof profile.settings.autoDifficulty !== 'boolean') profile.settings.autoDifficulty = true;
  if (typeof profile.settings.visualHelpers !== 'boolean') profile.settings.visualHelpers = true;
  if (!['after1', 'always', 'off'].includes(profile.settings.showAnswerMode)) {
    profile.settings.showAnswerMode = profile.settings.showAnswerBtn === false ? 'off' : 'after1';
  }
  if (typeof profile.trainerLevel !== 'number' || profile.trainerLevel < 1) profile.trainerLevel = 1;
  if (typeof profile.trainerExp !== 'number') profile.trainerExp = 0;
  if (!profile.items) profile.items = { potion: 1, super_potion: 0, hyper_potion: 0, max_potion: 0 };
  if (typeof profile.revives !== 'number') profile.revives = 1;
  if (typeof profile.rareCandies !== 'number') profile.rareCandies = 0;

  if (!profile.pokeballs || typeof profile.pokeballs.poke_ball !== 'number') {
    profile.pokeballs = { poke_ball: 5, great_ball: 0, ultra_ball: 0 };
  } else {
    profile.pokeballs = {
      poke_ball: Math.max(0, profile.pokeballs.poke_ball),
      great_ball: Math.max(0, profile.pokeballs.great_ball || 0),
      ultra_ball: Math.max(0, profile.pokeballs.ultra_ball || 0)
    };
  }
  if (!profile.selectedBall || !POKEBALL_DEFS[profile.selectedBall] || profile.selectedBall === 'master_ball') {
    profile.selectedBall = 'poke_ball';
  }

  if (!Array.isArray(profile.stats.sessions)) profile.stats.sessions = [];
  if (!Array.isArray(profile.stats.levelMilestones)) profile.stats.levelMilestones = [];
  const initTierInfo = getTierInfoForSettings(profile.settings.gradeLevel, profile.settings.range);
  if (!profile.stats.baselineGradeId) profile.stats.baselineGradeId = initTierInfo.gradeId;
  if (typeof profile.stats.baselineTier !== 'number') profile.stats.baselineTier = initTierInfo.tier;
  if (profile.stats.levelMilestones.length === 0) {
    const gMeta = ONTARIO_GRADE_CURRICULUM[profile.settings.gradeLevel] || ONTARIO_GRADE_CURRICULUM.grade1;
    recordLevelMilestone(profile, {
      fromTier: null,
      toTier: initTierInfo.tier,
      gradeId: profile.settings.gradeLevel,
      range: profile.settings.range,
      reason: `Started with ${gMeta.label} preset`,
      type: 'preset',
      ts: Date.now()
    });
  }
  if (!Array.isArray(profile.recentResults)) profile.recentResults = [];
  if (!Array.isArray(profile.badges)) profile.badges = [];
  if (!Array.isArray(profile.eliteFourDefeated)) profile.eliteFourDefeated = [];
  if (!Array.isArray(profile.championsDefeated)) profile.championsDefeated = [];
  if (!Array.isArray(profile.rewards)) profile.rewards = [];
  if (typeof profile.inCeruleanCave !== 'boolean') profile.inCeruleanCave = false;
  if (typeof profile.ceruleanCaveWins !== 'number') profile.ceruleanCaveWins = 0;
  if (typeof profile.inMtSilver !== 'boolean') profile.inMtSilver = false;
  if (typeof profile.mtSilverWins !== 'number') profile.mtSilverWins = 0;
  if (typeof profile.redDefeated !== 'boolean') profile.redDefeated = false;
  if (typeof profile.dexFillMode !== 'boolean') profile.dexFillMode = false;
  if (!Array.isArray(profile.encounteredSpecies)) profile.encounteredSpecies = [];
  profile.caught.forEach(c => {
    if (!profile.encounteredSpecies.includes(c.id)) profile.encounteredSpecies.push(c.id);
  });
}

function createProfile(name, starterId = 4, range = '5') {
  const starter = STARTERS.find(s => s.id === starterId) || STARTERS[1];
  const starterInst = makePokemonInstance(starter.id, starter.name, 5, '', false);
  return {
    id: 'p_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    name: name || 'Trainer',
    trainerLevel: 1,
    trainerExp: 0,
    activePokemonUid: starterInst.uid,
    stageIndex: 0,
    streak: 0,
    recentResults: [],
    battlesWon: 0,
    caught: [starterInst],
    items: { potion: 1, super_potion: 0, hyper_potion: 0, max_potion: 0 },
    revives: 1,
    rareCandies: 0,
    pokeballs: { poke_ball: 5, great_ball: 0, ultra_ball: 0 },
    selectedBall: 'poke_ball',
    badges: [],
    eliteFourDefeated: [],
    championsDefeated: [],
    rewards: [],
    legendaryBirdsHandled: [],
    inCeruleanCave: false,
    ceruleanCaveWins: 0,
    inMtSilver: false,
    mtSilverWins: 0,
    redDefeated: false,
    dexFillMode: false,
    encounteredSpecies: [starter.id],
    encountersSinceShiny: 0,
    settings: {
      gradeLevel: (range === '50' || range === '100') ? 'grade2' : (range === '200' || range === '500') ? 'grade3' : (range === '1000' || range === '10000') ? 'grade4_5' : 'grade1',
      helperMode: 'auto',
      range: range,
      questionStyle: 'mixed',
      inputMode: 'moves',
      renameOnCatch: true,
      milestoneBurst: true,
      autoDifficulty: true,
      visualHelpers: true,
      showAnswerMode: 'after1'
    },
    stats: (() => {
      const st = createEmptyStats();
      const gId = (range === '50' || range === '100') ? 'grade2' : (range === '200' || range === '500') ? 'grade3' : (range === '1000' || range === '10000') ? 'grade4_5' : 'grade1';
      const tInfo = getTierInfoForSettings(gId, range);
      const gMeta = ONTARIO_GRADE_CURRICULUM[gId] || ONTARIO_GRADE_CURRICULUM.grade1;
      st.baselineGradeId = gId;
      st.baselineTier = tInfo.tier;
      st.levelMilestones.push({
        id: 'ms_init_' + Date.now(),
        fromTier: null,
        toTier: tInfo.tier,
        gradeLabel: tInfo.gradeLabel,
        reason: `Started with ${gMeta.label} preset`,
        type: 'preset',
        ts: Date.now()
      });
      return st;
    })()
  };
}

let profiles = [];
let state = {
  activeProfileId: null,
  muted: false,
  enemy: { id: 19, name: 'Rattata', level: 4, hp: 100, maxHp: 100, isShiny: false },
  gymBattle: null,
  pendingGymChallenge: null,
  gymProgressStreak: 0,
  gymProgressWins: 0,
  currentQ: null,
  hintMethod: 'tenframe',
  mistakeCount: 0,
  consecutiveWrongQuestions: 0,
  mistakeOnCurrent: false,
  lastWrongAnswer: null,
  answerRevealed: false,
  hintCountedForCurrentQ: false,
  answerCountedForCurrentQ: false,
  stackedSpotCol: null,
  lastShownStreak: 0,
  streakFadeTimer: null,
  streakHideTimer: null,
  rewardFadeTimer: null,
  rewardHideTimer: null,
  busy: false,
  numpadValue: '',
  pendingNicknameUid: null,
  pendingAfterNickname: null,
  selectedPokedexUid: null,
  pokedexSortBy: 'recent',
  pokedexMultiSelect: false,
  pokedexSelectedUids: [],
  selectedShowAnswerMode: 'after1',
  selectedGradeLevel: 'grade1',
  settingsTab: 'math',
  progressTab: 'overview',
  selectedStarterId: 4,
  scIndex: 0,
  scScore: 0
};

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      activeProfileId: state.activeProfileId,
      profiles
    }));
  } catch (e) { /* Ignore storage errors */ }
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
      profiles = parsed.profiles;
      profiles.forEach(migrateProfile);
      state.activeProfileId = parsed.activeProfileId || profiles[0].id;
      return true;
    }
  } catch (e) { /* Ignore parse errors */ }
  return false;
}

function getActiveProfile() {
  return profiles.find(p => p.id === state.activeProfileId) || profiles[0];
}

function getActivePokemon(profile) {
  const p = profile || getActiveProfile();
  if (!p || !p.caught.length) return null;
  return p.caught.find(c => c.uid === p.activePokemonUid) || p.caught[0];
}

