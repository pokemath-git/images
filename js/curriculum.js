/* =====================================================================
   4. EARLY-MATH CURRICULUM GENERATOR (Age 6 Pedagogical Guardrails)
   ===================================================================== */
function generateProblem(rangeOverride = null) {
  const profile = getActiveProfile();
  const partner = getActivePokemon(profile);
  const partnerLabel = partner ? getDisplayName(partner) : 'Pikachu';
  const range = rangeOverride || profile.settings.range || '10';
  const style = profile.settings.questionStyle || 'mixed';
  const useStory = style === 'story' ? true : style === 'equation' ? false : Math.random() < 0.65;

  const concepts = ['joining', 'separating', 'partPartWhole', 'comparison', 'money', 'time'];
  const concept = concepts[randInt(0, concepts.length - 1)];

  let a = 3, b = 2, answer = 5, strategy = 'general', promptText = '', equationText = '';
  let helperData = { type: 'tenframe', a: 0, b: 0, total: 0, missing: 0 };

  const maxTotal = range === '5' ? 5 : range === '10' ? 10 : range === 'bridge10' ? 16 : 20;
  const minTotal = range === 'bridge10' ? 11 : 3;

  if (concept === 'money') {
    const quarters = Math.random() < 0.45 ? randInt(0, 2) : 0;
    const dimes = randInt(0, 2);
    const nickels = (quarters === 0 && dimes === 0) ? randInt(1, 3) : randInt(0, 2);
    answer = quarters * 25 + dimes * 10 + nickels * 5;
    strategy = (quarters > 0 || dimes > 0) ? 'general' : 'countingOn';
    const parts = [];
    if (quarters > 0) parts.push(`${quarters} quarter${quarters === 1 ? '' : 's'} (25¢)`);
    if (dimes > 0) parts.push(`${dimes} dime${dimes === 1 ? '' : 's'} (10¢)`);
    if (nickels > 0) parts.push(`${nickels} nickel${nickels === 1 ? '' : 's'} (5¢)`);
    equationText = `${parts.join(' + ')} = ?¢`;
    promptText = `You have ${parts.join(', ')}. How many cents in all?`;
    helperData = { type: 'money', quarters, dimes, nickels, total: answer };
  } else if (concept === 'time') {
    const hour = randInt(1, 10);
    const minsList = [0, 15, 30, 45];
    const mins = minsList[randInt(0, minsList.length - 1)];
    const addHours = randInt(1, 2);
    const targetHour = hour + addHours;
    const padM = (m) => (m === 0 ? '00' : String(m));
    answer = `${targetHour}:${padM(mins)}`;
    strategy = 'countingOn';
    equationText = `${hour}:${padM(mins)} + ${addHours} hr = ?`;
    promptText = `The clock shows ${hour}:${padM(mins)}. In ${addHours} hour${addHours === 1 ? '' : 's'}, what time will it be?`;
    helperData = { type: 'clock', hour, mins, addHours, targetHour, damageVal: targetHour };
  } else if (concept === 'joining') {
    if (range === 'bridge10') {
      a = randInt(6, 9);
      b = randInt(10 - a + 1, Math.min(9, maxTotal - a));
      strategy = 'making10';
    } else if (Math.random() < 0.35 && maxTotal >= 8) {
      const d = randInt(2, Math.floor(maxTotal / 2));
      a = d;
      b = Math.random() < 0.5 ? d : Math.min(d + 1, maxTotal - d);
      strategy = 'doubles';
    } else {
      a = randInt(1, Math.max(2, maxTotal - 2));
      b = randInt(1, Math.max(1, Math.min(3, maxTotal - a)));
      strategy = b <= 3 ? 'countingOn' : 'general';
    }
    answer = a + b;
    equationText = `${a} + ${b} = ?`;
    const stories = [
      `${partnerLabel} found ${a} Oran Berries and ${b} Sitrus Berries. How many berries in all?`,
      `${a} Pidgey sat on a branch. ${b} more landed beside them. How many Pidgey now?`,
      `You have ${a} Poké Balls and found ${b} more in the grass. How many altogether?`
    ];
    promptText = useStory ? stories[randInt(0, stories.length - 1)] : equationText;
    helperData = { type: 'tenframe', a, b, total: answer, op: '+' };
  } else if (concept === 'separating') {
    a = randInt(minTotal, maxTotal);
    b = randInt(1, Math.min(a - 1, range === '5' ? 4 : 9));
    answer = a - b;
    strategy = b <= 3 ? 'countingOn' : 'general';
    equationText = `${a} − ${b} = ?`;
    const stories = [
      `${a} Butterfree were flying together. ${b} flew into the trees. How many are left?`,
      `${partnerLabel} had ${a} Pecha Berries and ate ${b} of them. How many remain?`,
      `There were ${a} Squirtle by the pond. ${b} jumped in to swim away. How many are still on shore?`
    ];
    promptText = useStory ? stories[randInt(0, stories.length - 1)] : equationText;
    helperData = { type: 'numberline', start: a, jump: -b, target: answer, max: Math.max(10, a) };
  } else if (concept === 'partPartWhole') {
    const whole = range === 'bridge10' ? 10 : randInt(Math.max(4, minTotal), maxTotal);
    a = randInt(1, whole - 1);
    answer = whole - a;
    if (whole === 10) strategy = 'making10';
    equationText = `${a} + ? = ${whole}`;
    const stories = [
      `You need ${whole} Poké Balls for your trip. You already have ${a}. How many more do you need?`,
      `${partnerLabel} wants to collect ${whole} stickers. It has ${a} so far. How many more to go?`,
      `There are ${whole} berries in the basket. ${a} are red and the rest are blue. How many are blue?`
    ];
    promptText = useStory ? stories[randInt(0, stories.length - 1)] : equationText;
    helperData = { type: 'partwhole', whole, partA: a, partB: answer };
  } else {
    a = randInt(Math.max(3, minTotal), maxTotal);
    b = randInt(1, a - 1);
    answer = a - b;
    equationText = `${a} − ${b} = ?`;
    const stories = [
      `Squirtle has ${a} shells. Bulbasaur has ${b} shells. How many more shells does Squirtle have?`,
      `${partnerLabel} scored ${a} points. ${state.enemy.name} scored ${b} points. How many more points did ${partnerLabel} score?`
    ];
    promptText = useStory ? stories[randInt(0, stories.length - 1)] : `${a} − ${b} = ? (How many more is ${a} than ${b}?)`;
    helperData = { type: 'partwhole', whole: a, partA: b, partB: answer, isCompare: true };
  }

  const choicesSet = new Set([answer]);
  if (concept === 'time') {
    const hr = helperData.targetHour;
    const mm = helperData.mins === 0 ? '00' : String(helperData.mins);
    const candidates = [`${hr - 1}:${mm}`, `${hr + 1}:${mm}`, `${hr}:${mm === '00' ? '30' : '00'}`, `${Math.max(1, hr - 2)}:${mm}`];
    for (const c of candidates) {
      if (choicesSet.size < 4) choicesSet.add(c);
    }
  } else {
    const offsets = [-2, -1, 1, 2, 3, -3, 5, -5];
    while (choicesSet.size < 4) {
      const off = offsets[randInt(0, offsets.length - 1)];
      const cand = answer + off;
      if (cand >= 0) choicesSet.add(cand);
    }
  }
  const choices = Array.from(choicesSet).sort(() => Math.random() - 0.5);

  return {
    concept,
    conceptLabel: profile.stats.concepts[concept].label,
    strategy,
    promptText,
    equationText,
    answer,
    choices,
    helperData
  };
}

