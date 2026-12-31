/* =====================================================================
   4. ONTARIO MATHEMATICS CURRICULUM GENERATOR (Grades 1–5)
   ===================================================================== */
const ONTARIO_GRADE_CURRICULUM = {
  grade1: {
    id: 'grade1',
    label: 'Grade 1',
    ages: 'Ages 6–7',
    icon: '🌱',
    defaultRange: '5',
    ranges: ['5', '10', 'bridge10', '20'],
    concepts: ['joining', 'separating', 'partPartWhole', 'comparison', 'money', 'time']
  },
  grade2: {
    id: 'grade2',
    label: 'Grade 2',
    ages: 'Ages 7–8',
    icon: '🌿',
    defaultRange: '100',
    ranges: ['20', '50', '100'],
    concepts: ['joining', 'separating', 'partPartWhole', 'comparison', 'money', 'time', 'fractions', 'multiplication']
  },
  grade3: {
    id: 'grade3',
    label: 'Grade 3',
    ages: 'Ages 8–9',
    icon: '⚡',
    defaultRange: '500',
    ranges: ['100', '200', '500'],
    concepts: ['joining', 'separating', 'partPartWhole', 'comparison', 'money', 'time', 'fractions', 'multiplication', 'division']
  },
  grade4_5: {
    id: 'grade4_5',
    label: 'Grade 4–5',
    ages: 'Ages 9–11',
    icon: '🔥',
    defaultRange: '10000',
    ranges: ['500', '1000', '10000'],
    concepts: ['joining', 'separating', 'partPartWhole', 'comparison', 'money', 'time', 'fractions', 'multiplication', 'division']
  }
};

const ONTARIO_GRADE_ORDER = ['grade1', 'grade2', 'grade3', 'grade4_5'];

function getRangeMaxTotal(range, gradeId) {
  const map = {
    '5': 5,
    '10': 10,
    'bridge10': 16,
    '20': 20,
    '50': 50,
    '100': 100,
    '200': 200,
    '500': 500,
    '1000': 1000,
    '10000': 10000
  };
  if (map[range]) return map[range];
  return (ONTARIO_GRADE_CURRICULUM[gradeId] && map[ONTARIO_GRADE_CURRICULUM[gradeId].defaultRange]) || 20;
}

function gcd(x, y) {
  let a = Math.abs(x), b = Math.abs(y);
  while (b) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a || 1;
}

function generateProblem(rangeOverride = null) {
  const profile = getActiveProfile();
  const partner = getActivePokemon(profile);
  const partnerLabel = partner ? getDisplayName(partner) : 'Pikachu';
  const gradeId = (profile.settings && ONTARIO_GRADE_CURRICULUM[profile.settings.gradeLevel])
    ? profile.settings.gradeLevel
    : 'grade1';
  const gradeMeta = ONTARIO_GRADE_CURRICULUM[gradeId];
  const range = rangeOverride || profile.settings.range || gradeMeta.defaultRange;
  const style = profile.settings.questionStyle || 'mixed';
  const useStory = style === 'story' ? true : style === 'equation' ? false : Math.random() < 0.65;

  let concepts = gradeMeta.concepts;
  if (gradeId === 'grade1') {
    if (range === '5') {
      concepts = ['joining', 'separating', 'partPartWhole'];
    } else if (range === '10') {
      concepts = ['joining', 'separating', 'partPartWhole', 'comparison', 'money'];
    } else {
      concepts = ['joining', 'separating', 'partPartWhole', 'comparison', 'money', 'time'];
    }
  }
  const concept = concepts[randInt(0, concepts.length - 1)];

  let a = 3, b = 2, answer = 5, strategy = 'general', promptText = '', equationText = '';
  let helperData = { type: 'tenframe', a: 0, b: 0, total: 0, missing: 0 };

  const maxTotal = getRangeMaxTotal(range, gradeId);
  const minTotal = range === 'bridge10' ? 11 : Math.max(3, Math.floor(maxTotal * 0.15));

  if (concept === 'fractions') {
    strategy = 'fractionModels';
    if (gradeId === 'grade1') {
      // Ontario Grade 1: Equal sharing into halves and fourths (quarters)
      const isHalf = Math.random() < 0.55;
      const denom = isHalf ? 2 : 4;
      const wholeItems = isHalf ? randInt(2, 6) * 2 : randInt(1, 4) * 4;
      answer = wholeItems / denom;
      const partWord = isHalf ? 'half (1/2)' : 'one-fourth (1/4)';
      equationText = `1/${denom} of ${wholeItems} = ?`;
      const stories = isHalf
        ? [
            `${partnerLabel} and Eevee share ${wholeItems} Oran Berries equally in half (1/2). How many berries does each get?`,
            `Cut a group of ${wholeItems} Poké Balls into 2 equal halves (1/2). How many Poké Balls are in one half?`
          ]
        : [
            `4 Pokémon share ${wholeItems} Pecha Berries equally. What is one-fourth (1/4) of ${wholeItems} berries?`,
            `Divide ${wholeItems} stickers into 4 equal fourths (1/4). How many stickers are in each fourth?`
          ];
      promptText = useStory ? stories[randInt(0, stories.length - 1)] : `What is ${partWord} of ${wholeItems}? (${equationText})`;
      helperData = { type: 'fraction', mode: 'share', whole: wholeItems, denom, num: 1, answer };
    } else if (gradeId === 'grade2') {
      // Ontario Grade 2: Halves, thirds, fourths & comparing unit fractions
      if (Math.random() < 0.55) {
        const denom = [2, 3, 4][randInt(0, 2)];
        const mult = randInt(2, 6);
        const wholeItems = denom * mult;
        answer = mult;
        const fracLabel = denom === 2 ? '1/2' : denom === 3 ? '1/3' : '1/4';
        equationText = `${fracLabel} of ${wholeItems} = ?`;
        promptText = useStory
          ? `${partnerLabel} splits ${wholeItems} Poké Puffs into ${denom} equal groups. How many are in ${fracLabel} of the group?`
          : `Find ${fracLabel} of ${wholeItems}. (${equationText})`;
        helperData = { type: 'fraction', mode: 'share', whole: wholeItems, denom, num: 1, answer };
      } else {
        const pairs = [
          { d1: 2, d2: 4, big: '1/2', small: '1/4' },
          { d1: 2, d2: 3, big: '1/2', small: '1/3' },
          { d1: 3, d2: 4, big: '1/3', small: '1/4' }
        ];
        const pick = pairs[randInt(0, pairs.length - 1)];
        answer = pick.big;
        equationText = `Larger: ${pick.big} or ${pick.small}?`;
        promptText = `Which fraction of a Berry Cake is larger: ${pick.big} or ${pick.small}?`;
        helperData = { type: 'fraction', mode: 'compare', f1: pick.big, f2: pick.small, d1: pick.d1, d2: pick.d2, answer };
        const choices = [pick.big, pick.small, 'Both equal', `1/${pick.d1 + pick.d2}`].sort(() => Math.random() - 0.5);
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
    } else if (gradeId === 'grade3') {
      // Ontario Grade 3: Unit & non-unit fractions of a set (halves, thirds, fourths, fifths, sixths, eighths)
      const denom = [3, 4, 5, 6, 8][randInt(0, 4)];
      const num = randInt(1, denom - 1);
      const groupSize = randInt(2, 6);
      const wholeItems = denom * groupSize;
      answer = num * groupSize;
      equationText = `${num}/${denom} of ${wholeItems} = ?`;
      promptText = useStory
        ? `A box holds ${wholeItems} Poké Balls. ${partnerLabel} uses ${num}/${denom} of them. How many Poké Balls is ${num}/${denom} of ${wholeItems}?`
        : `Solve: ${equationText}`;
      helperData = { type: 'fraction', mode: 'share', whole: wholeItems, denom, num, answer };
    } else {
      // Ontario Grade 4–5: Equivalent fractions & adding/subtracting fractions with like denominators
      if (Math.random() < 0.5) {
        const basePairs = [
          { n: 1, d: 2 }, { n: 1, d: 3 }, { n: 2, d: 3 },
          { n: 1, d: 4 }, { n: 3, d: 4 }, { n: 2, d: 5 }, { n: 3, d: 5 }
        ];
        const base = basePairs[randInt(0, basePairs.length - 1)];
        const mult = randInt(2, 4);
        const eqN = base.n * mult;
        const eqD = base.d * mult;
        answer = `${eqN}/${eqD}`;
        equationText = `${base.n}/${base.d} = ?/${eqD}`;
        promptText = `Which fraction is equivalent to ${base.n}/${base.d}?`;
        helperData = { type: 'fraction', mode: 'equiv', baseN: base.n, baseD: base.d, eqN, eqD, answer };
        const choicesSet = new Set([answer]);
        const distractors = [
          `${Math.max(1, eqN - 1)}/${eqD}`,
          `${eqN + 1}/${eqD}`,
          `${base.n}/${eqD}`,
          `${eqD}/${eqN}`
        ];
        for (const d of distractors) {
          if (choicesSet.size < 4 && d !== answer) choicesSet.add(d);
        }
        while (choicesSet.size < 4) {
          choicesSet.add(`${randInt(1, eqD - 1)}/${eqD + 1}`);
        }
        return {
          concept,
          conceptLabel: profile.stats.concepts[concept].label,
          strategy,
          promptText,
          equationText,
          answer,
          choices: Array.from(choicesSet).sort(() => Math.random() - 0.5),
          helperData
        };
      } else {
        const denom = [4, 5, 6, 8, 10, 12][randInt(0, 5)];
        const n1 = randInt(1, denom - 2);
        const n2 = randInt(1, denom - n1);
        const sumN = n1 + n2;
        answer = `${sumN}/${denom}`;
        equationText = `${n1}/${denom} + ${n2}/${denom} = ?`;
        promptText = useStory
          ? `${partnerLabel} drank ${n1}/${denom} of a Fresh Water and later drank ${n2}/${denom} more. How much did it drink in total?`
          : `Add the fractions: ${equationText}`;
        helperData = { type: 'fraction', mode: 'addLike', n1, n2, denom, sumN, answer };
        const choicesSet = new Set([answer]);
        const distractors = [
          `${sumN}/${denom * 2}`,
          `${Math.max(1, sumN - 1)}/${denom}`,
          `${Math.min(denom + 2, sumN + 1)}/${denom}`,
          `${Math.abs(n2 - n1) || 1}/${denom}`
        ];
        for (const d of distractors) {
          if (choicesSet.size < 4 && d !== answer) choicesSet.add(d);
        }
        while (choicesSet.size < 4) {
          choicesSet.add(`${randInt(1, denom)}/${denom + 2}`);
        }
        return {
          concept,
          conceptLabel: profile.stats.concepts[concept].label,
          strategy,
          promptText,
          equationText,
          answer,
          choices: Array.from(choicesSet).sort(() => Math.random() - 0.5),
          helperData
        };
      }
    }
  } else if (concept === 'multiplication') {
    strategy = 'equalGroups';
    if (gradeId === 'grade2') {
      // Ontario Grade 2: Equal groups & repeated addition up to 5 x 5
      a = randInt(2, 5);
      b = randInt(2, 5);
    } else if (gradeId === 'grade3') {
      // Ontario Grade 3: Multiplication facts up to 7 x 7 (and x10)
      a = randInt(2, 7);
      b = Math.random() < 0.2 ? 10 : randInt(2, 7);
    } else {
      // Ontario Grade 4–5: Multiplication facts up to 12 x 12
      a = randInt(3, 12);
      b = randInt(3, 12);
    }
    answer = a * b;
    equationText = `${a} × ${b} = ?`;
    const stories = [
      `There are ${a} nests with ${b} Exeggcute in each nest. How many Exeggcute in all?`,
      `${partnerLabel} trained for ${a} days and earned ${b} badges/stickers each day. How many altogether?`,
      `You lined up ${a} rows of ${b} Poké Balls. How many Poké Balls are there?`
    ];
    promptText = useStory ? stories[randInt(0, stories.length - 1)] : equationText;
    helperData = { type: 'groups', groups: a, perGroup: b, total: answer, op: '×' };
  } else if (concept === 'division') {
    strategy = 'equalGroups';
    if (gradeId === 'grade3') {
      b = randInt(2, 7);
      answer = randInt(2, 7);
    } else {
      b = randInt(3, 12);
      answer = randInt(3, 12);
    }
    a = b * answer;
    equationText = `${a} ÷ ${b} = ?`;
    const stories = [
      `${a} Oran Berries are shared equally among ${b} Pokémon. How many berries does each Pokémon get?`,
      `You pack ${a} Poké Balls equally into ${b} cases. How many Poké Balls go in each case?`,
      `${partnerLabel} arranges ${a} battle cards into ${b} equal stacks. How many cards are in each stack?`
    ];
    promptText = useStory ? stories[randInt(0, stories.length - 1)] : equationText;
    helperData = { type: 'groups', groups: b, perGroup: answer, total: a, op: '÷' };
  } else if (concept === 'money') {
    if (gradeId === 'grade1') {
      // Ontario Grade 1: Gentle coin ramp — nickels/dimes first, quarters introduced at Bridging 10 / Within 20
      const allowQuarters = (range === 'bridge10' || range === '20');
      const quarters = (allowQuarters && Math.random() < 0.35) ? 1 : 0;
      const dimes = randInt(0, 2);
      const nickels = (quarters === 0 && dimes === 0) ? randInt(1, 4) : randInt(0, 2);
      answer = quarters * 25 + dimes * 10 + nickels * 5;
      strategy = (quarters > 0 || dimes > 0) ? 'general' : 'countingOn';
      const parts = [];
      if (quarters > 0) parts.push(`${quarters} quarter${quarters === 1 ? '' : 's'} (25¢)`);
      if (dimes > 0) parts.push(`${dimes} dime${dimes === 1 ? '' : 's'} (10¢)`);
      if (nickels > 0) parts.push(`${nickels} nickel${nickels === 1 ? '' : 's'} (5¢)`);
      equationText = `${parts.join(' + ')} = ?¢`;
      promptText = `You have ${parts.join(', ')}. How many cents in all?`;
      helperData = { type: 'money', quarters, dimes, nickels, total: answer };
    } else if (gradeId === 'grade2') {
      // Ontario Grade 2: Coins up to 200¢ ($2) including quarters, dimes, nickels
      const quarters = randInt(1, 4);
      const dimes = randInt(1, 4);
      const nickels = randInt(0, 3);
      answer = quarters * 25 + dimes * 10 + nickels * 5;
      strategy = 'general';
      const parts = [];
      if (quarters > 0) parts.push(`${quarters} quarter${quarters === 1 ? '' : 's'} (25¢)`);
      if (dimes > 0) parts.push(`${dimes} dime${dimes === 1 ? '' : 's'} (10¢)`);
      if (nickels > 0) parts.push(`${nickels} nickel${nickels === 1 ? '' : 's'} (5¢)`);
      equationText = `${parts.join(' + ')} = ?¢`;
      promptText = `At the Poké Mart you count ${parts.join(', ')}. How many cents is that in total?`;
      helperData = { type: 'money', quarters, dimes, nickels, total: answer };
    } else {
      // Ontario Grade 3–5: Making change in whole dollars (Loonies/Toonies/$5/$10/$20 bills)
      const bill = gradeId === 'grade3' ? [5, 10][randInt(0, 1)] : [10, 20, 50][randInt(0, 2)];
      const cost = randInt(2, bill - 1);
      answer = bill - cost;
      strategy = 'making10';
      equationText = `$${bill} − $${cost} = $?`;
      promptText = `A Potion pack costs $${cost}. You pay with a $${bill} bill. How many dollars in change do you get back?`;
      helperData = { type: 'numberline', start: bill, jump: -cost, target: answer, max: bill };
    }
  } else if (concept === 'time') {
    const padM = (m) => (m < 10 ? '0' + m : String(m));
    // Ontario Curriculum:
    // Grade 1: read analog clocks to the hour (within 10/bridge10) & half-hour (within 20)
    // Grade 2: read analog clocks to the quarter-hour (:00, :15, :30, :45) & elapsed hours
    // Grade 3: read analog clocks to 5-minute & 1-minute intervals & elapsed hours
    // Grade 4-5: read analog clocks to the exact minute & elapsed hours
    const isReadClock = gradeId === 'grade1' ? true : Math.random() < 0.6;

    if (isReadClock) {
      const hour = randInt(1, 12);
      let mins = 0;
      if (gradeId === 'grade1') {
        mins = range === '20' ? [0, 30][randInt(0, 1)] : 0;
      } else if (gradeId === 'grade2') {
        mins = [0, 15, 30, 45][randInt(0, 3)];
      } else if (gradeId === 'grade3') {
        mins = Math.random() < 0.7 ? randInt(0, 11) * 5 : randInt(0, 59);
      } else {
        mins = randInt(0, 59);
      }
      answer = `${hour}:${padM(mins)}`;
      strategy = 'countingOn';
      equationText = `Read Clock = ?`;
      const readPrompts = [
        `What time does the clock show?`,
        `Look at the clock. What time is it?`,
        `${partnerLabel} checks the clock. What time does it show?`
      ];
      promptText = readPrompts[randInt(0, readPrompts.length - 1)];
      helperData = {
        type: 'clock',
        mode: 'read',
        hour,
        mins,
        addHours: 0,
        targetHour: hour,
        damageVal: hour
      };
    } else {
      const hour = randInt(1, 10);
      const minsList = gradeId === 'grade2'
        ? [0, 15, 30, 45]
        : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
      const mins = minsList[randInt(0, minsList.length - 1)];
      const addHours = randInt(1, 4);
      const targetHour = hour + addHours;
      answer = `${targetHour}:${padM(mins)}`;
      strategy = 'countingOn';
      equationText = `${hour}:${padM(mins)} + ${addHours} hr = ?`;
      promptText = `The clock shows ${hour}:${padM(mins)}. In ${addHours} hour${addHours === 1 ? '' : 's'}, what time will it be?`;
      helperData = {
        type: 'clock',
        mode: 'elapsed',
        hour,
        mins,
        addHours,
        targetHour,
        damageVal: targetHour
      };
    }
  } else if (concept === 'joining') {
    if (range === 'bridge10') {
      a = randInt(6, 9);
      b = randInt(10 - a + 1, Math.min(9, maxTotal - a));
      strategy = 'making10';
    } else if (maxTotal <= 20 && Math.random() < 0.35 && maxTotal >= 8) {
      const d = randInt(2, Math.floor(maxTotal / 2));
      a = d;
      b = Math.random() < 0.5 ? d : Math.min(d + 1, maxTotal - d);
      strategy = 'doubles';
    } else if (maxTotal <= 20) {
      a = randInt(1, Math.max(2, maxTotal - 2));
      b = randInt(1, Math.max(1, Math.min(4, maxTotal - a)));
      strategy = b <= 3 ? 'countingOn' : 'general';
    } else {
      // Multi-digit addition for Grades 2–5
      const minAdd = Math.max(10, Math.floor(maxTotal * 0.12));
      const maxAdd = Math.floor(maxTotal * 0.55);
      a = randInt(minAdd, maxAdd);
      b = randInt(minAdd, maxTotal - a);
      strategy = (a % 10 + b % 10 >= 10) ? 'making10' : 'general';
    }
    answer = a + b;
    equationText = `${a} + ${b} = ?`;
    const stories = [
      `${partnerLabel} found ${a} Oran Berries and ${b} Sitrus Berries. How many berries in all?`,
      `${a} Pidgey were resting in Viridian Forest. ${b} more landed nearby. How many Pidgey now?`,
      `You have ${a} Poké Balls and found ${b} more in the tall grass. How many altogether?`
    ];
    promptText = useStory ? stories[randInt(0, stories.length - 1)] : equationText;
    helperData = { type: 'tenframe', a, b, total: answer, op: '+' };
  } else if (concept === 'separating') {
    a = randInt(minTotal, maxTotal);
    const maxSub = maxTotal <= 20 ? Math.min(a - 1, range === '5' ? 4 : 9) : Math.max(12, Math.floor(a * 0.75));
    b = randInt(1, Math.max(1, maxSub));
    answer = a - b;
    strategy = b <= 3 ? 'countingOn' : 'general';
    equationText = `${a} − ${b} = ?`;
    const stories = [
      `${a} Butterfree were flying together. ${b} flew into the trees. How many are left?`,
      `${partnerLabel} had ${a} Pecha Berries and shared ${b} of them. How many remain?`,
      `There were ${a} Squirtle by the lake. ${b} dove in to swim away. How many are still on shore?`
    ];
    promptText = useStory ? stories[randInt(0, stories.length - 1)] : equationText;
    helperData = { type: 'numberline', start: a, jump: -b, target: answer, max: Math.max(10, a) };
  } else if (concept === 'partPartWhole') {
    const whole = range === 'bridge10' ? 10 : randInt(Math.max(4, minTotal), maxTotal);
    a = randInt(1, whole - 1);
    answer = whole - a;
    if (whole === 10 || whole === 100) strategy = 'making10';
    equationText = `${a} + ? = ${whole}`;
    const stories = [
      `You need ${whole} Poké Balls for your expedition. You already have ${a}. How many more do you need?`,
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
      `Squirtle collected ${a} shells. Bulbasaur collected ${b} shells. How many more shells does Squirtle have?`,
      `${partnerLabel} scored ${a} points. ${state.enemy.name} scored ${b} points. How many more points did ${partnerLabel} score?`
    ];
    promptText = useStory ? stories[randInt(0, stories.length - 1)] : `${a} − ${b} = ? (How many more is ${a} than ${b}?)`;
    helperData = { type: 'partwhole', whole: a, partA: b, partB: answer, isCompare: true };
  }

  const choicesSet = new Set([answer]);
  if (concept === 'time') {
    const hr = helperData.targetHour;
    const mVal = helperData.mins || 0;
    const padM = (m) => (m < 10 ? '0' + m : String(m));
    const wrapHr = (h) => (((h - 1) % 12) + 12) % 12 + 1;
    const mm = padM(mVal);
    const altMins1 = mVal === 0 ? '30' : padM((mVal + 30) % 60);
    const altMins2 = mVal === 0 ? '15' : padM((mVal + 15) % 60);
    const altMins3 = mVal % 5 === 0 ? padM((mVal + 5) % 60) : padM((mVal + 1) % 60);
    // Common beginner mistake: reading minute hand position as the hour or hour hand as minutes
    const minHandAsHour = mVal === 0 ? 12 : Math.max(1, Math.min(12, Math.round(mVal / 5) || 12));
    const hourHandAsMin = padM((hr % 12) * 5);

    const candidates = [
      `${wrapHr(hr + 1)}:${mm}`,
      `${wrapHr(hr - 1)}:${mm}`,
      `${hr}:${altMins1}`,
      `${hr}:${altMins2}`,
      `${hr}:${altMins3}`,
      `${minHandAsHour}:${hourHandAsMin}`
    ];
    for (const c of candidates) {
      if (choicesSet.size < 4 && c !== answer) choicesSet.add(c);
    }
  } else {
    const step = maxTotal >= 500 ? 10 : maxTotal >= 100 ? 5 : 1;
    const offsets = [-2 * step, -1 * step, 1 * step, 2 * step, 3 * step, -1, 1, 10, -10];
    while (choicesSet.size < 4) {
      const off = offsets[randInt(0, offsets.length - 1)];
      const cand = answer + off;
      if (cand >= 0 && cand !== answer) choicesSet.add(cand);
    }
  }
  const choices = Array.from(choicesSet).sort(() => Math.random() - 0.5);

  let skillCategory = 'addition';
  let skillSubcategory = 'Single-Digit Addition';

  if (concept === 'fractions') {
    skillCategory = 'fractions';
    if (gradeId === 'grade1') skillSubcategory = 'Equal Parts (Halves & Fourths)';
    else if (gradeId === 'grade2') skillSubcategory = 'Halves, Thirds & Fourths';
    else if (gradeId === 'grade3') skillSubcategory = 'Unit & Non-Unit Fractions';
    else skillSubcategory = 'Equivalent & Adding Fractions';
  } else if (concept === 'multiplication') {
    skillCategory = 'multiplication';
    skillSubcategory = gradeId === 'grade2' ? 'Equal Groups (Up to 5×5)' : 'Multiplication Facts';
  } else if (concept === 'division') {
    skillCategory = 'division';
    skillSubcategory = 'Equal Sharing & Division Facts';
  } else if (concept === 'money') {
    skillCategory = 'money';
    skillSubcategory = (gradeId === 'grade1' || gradeId === 'grade2') ? 'Canadian Coins (¢)' : 'Making Change ($)';
  } else if (concept === 'time') {
    skillCategory = 'time';
    if (helperData.mode === 'read') {
      skillSubcategory = gradeId === 'grade1'
        ? 'Reading Clocks (Hours & Half-Hours)'
        : gradeId === 'grade2'
          ? 'Reading Clocks (Quarter-Hours)'
          : 'Reading Clocks (5-Min & Exact Minutes)';
    } else {
      skillSubcategory = 'Elapsed Time (Hours)';
    }
  } else if (concept === 'joining') {
    skillCategory = 'addition';
    if (range === 'bridge10') {
      skillSubcategory = 'Making 10 (Bridging 10)';
    } else if (a >= 10 || b >= 10) {
      skillSubcategory = ((a % 10) + (b % 10) >= 10)
        ? 'Double-Digit Addition (With Regrouping)'
        : 'Double-Digit Addition (No Regrouping)';
    } else {
      skillSubcategory = 'Single-Digit Addition';
    }
  } else if (concept === 'separating') {
    skillCategory = 'subtraction';
    if (a >= 10 || b >= 10) {
      skillSubcategory = ((a % 10) < (b % 10))
        ? 'Double-Digit Subtraction (With Borrowing)'
        : 'Double-Digit Subtraction (No Borrowing)';
    } else {
      skillSubcategory = 'Single-Digit Subtraction';
    }
  } else if (concept === 'partPartWhole') {
    skillCategory = 'addition';
    skillSubcategory = 'Missing Addend (Part-Part-Whole)';
  } else {
    skillCategory = 'subtraction';
    skillSubcategory = 'Comparison (How Many More)';
  }

  return {
    concept,
    conceptLabel: profile.stats.concepts[concept].label,
    skillCategory,
    skillSubcategory,
    strategy,
    promptText,
    equationText,
    answer,
    choices,
    helperData
  };
}
