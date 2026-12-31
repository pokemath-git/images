/* =====================================================================
   1. CONSTANTS, POKÉMON DATA, TRAINER EXP, BALLS, BADGES & TRAINERS
   ===================================================================== */
const STORAGE_KEY = 'poke_math_battle_profiles_v2';

const STAGES = [
  { id: 'grass',   region: 'Kanto', name: 'Route 1 Meadow (Kanto)',    className: 'stage-grass' },
  { id: 'forest',  region: 'Kanto', name: 'Viridian Forest (Kanto)',   className: 'stage-forest' },
  { id: 'meadow',  region: 'Kanto', name: 'Route 3 Fairy Hills (Kanto)', className: 'stage-meadow' },
  { id: 'cave',    region: 'Kanto', name: 'Mt. Moon Cave (Kanto)',     className: 'stage-cave' },
  { id: 'beach',   region: 'Kanto', name: 'Seafoam Coast (Kanto)',     className: 'stage-beach' },
  { id: 'ice',     region: 'Kanto', name: 'Seafoam Islands (Kanto)',   className: 'stage-ice' },
  { id: 'volcano', region: 'Kanto', name: 'Cinnabar Mansion (Kanto)',  className: 'stage-volcano' },
  { id: 'night',   region: 'Kanto', name: 'Lavender Tower (Kanto)',    className: 'stage-night' },
  { id: 'johto_grass',  region: 'Johto', name: 'Route 29 Meadow (Johto)',   className: 'stage-grass' },
  { id: 'johto_forest', region: 'Johto', name: 'Ilex Forest (Johto)',       className: 'stage-forest' },
  { id: 'johto_meadow', region: 'Johto', name: 'National Park (Johto)',     className: 'stage-meadow' },
  { id: 'johto_ice',    region: 'Johto', name: 'Ice Path (Johto)',          className: 'stage-ice' },
  { id: 'johto_volcano',region: 'Johto', name: 'Burned Tower (Johto)',      className: 'stage-volcano' },
  { id: 'johto_night',  region: 'Johto', name: 'Route 37 Dusk (Johto)',     className: 'stage-night' }
];

const STARTERS = [
  { id: 1, name: 'Bulbasaur', moves: ['VINE WHIP', 'TACKLE', 'RAZOR LEAF', 'LEECH SEED'] },
  { id: 4, name: 'Charmander', moves: ['EMBER', 'SCRATCH', 'FIRE SPIN', 'GROWL'] },
  { id: 7, name: 'Squirtle', moves: ['WATER GUN', 'TACKLE', 'BUBBLE', 'WITHDRAW'] },
  { id: 25, name: 'Pikachu', moves: ['THUNDERSHOCK', 'QUICK ATTACK', 'SPARK', 'SLAM'] },
  { id: 133, name: 'Eevee', moves: ['QUICK ATTACK', 'TACKLE', 'SWIFT', 'BITE'] }
];

const EVOLUTION_TABLE = {
  1:  { toId: 2,  toName: 'Ivysaur',    reqLevel: 7,  moves: ['RAZOR LEAF', 'VINE WHIP', 'SLEEP POWDER', 'SOLAR BEAM'] },
  2:  { toId: 3,  toName: 'Venusaur',   reqLevel: 11, moves: ['SOLAR BEAM', 'PETAL DANCE', 'RAZOR LEAF', 'BODY SLAM'] },
  4:  { toId: 5,  toName: 'Charmeleon', reqLevel: 7,  moves: ['FIRE FANG', 'EMBER', 'SLASH', 'SMOKESCREEN'] },
  5:  { toId: 6,  toName: 'Charizard',  reqLevel: 11, moves: ['FLAMETHROWER', 'WING ATTACK', 'FIRE SPIN', 'SLASH'] },
  7:  { toId: 8,  toName: 'Wartortle',  reqLevel: 7,  moves: ['WATER PULSE', 'BITE', 'RAPID SPIN', 'BUBBLE'] },
  8:  { toId: 9,  toName: 'Blastoise',  reqLevel: 11, moves: ['HYDRO PUMP', 'AQUA TAIL', 'SKULL BASH', 'WATER PULSE'] },
  25: { toId: 26, toName: 'Raichu',     reqLevel: 9,  moves: ['THUNDERBOLT', 'SPARK', 'QUICK ATTACK', 'IRON TAIL'] },
  133:{ toId: 134,toName: 'Vaporeon',   reqLevel: 9,  moves: ['WATER PULSE', 'QUICK ATTACK', 'AURORA BEAM', 'SURF'] },
  10: { toId: 11, toName: 'Metapod',    reqLevel: 5,  moves: ['HARDEN', 'TACKLE', 'STRING SHOT', 'BUG BITE'] },
  11: { toId: 12, toName: 'Butterfree', reqLevel: 8,  moves: ['GUST', 'CONFUSION', 'SLEEP POWDER', 'SILVER WIND'] },
  13: { toId: 14, toName: 'Kakuna',     reqLevel: 5,  moves: ['HARDEN', 'POISON STING', 'STRING SHOT', 'BUG BITE'] },
  14: { toId: 15, toName: 'Beedrill',   reqLevel: 8,  moves: ['TWINEEDLE', 'FURY ATTACK', 'PURSUIT', 'FOCUS ENERGY'] },
  16: { toId: 17, toName: 'Pidgeotto',  reqLevel: 7,  moves: ['GUST', 'QUICK ATTACK', 'WING ATTACK', 'SAND ATTACK'] },
  17: { toId: 18, toName: 'Pidgeot',    reqLevel: 11, moves: ['AIR SLASH', 'WING ATTACK', 'QUICK ATTACK', 'FEATHER DANCE'] },
  19: { toId: 20, toName: 'Raticate',   reqLevel: 7,  moves: ['HYPER FANG', 'QUICK ATTACK', 'BITE', 'SUPER FANG'] },
  21: { toId: 22, toName: 'Fearow',     reqLevel: 8,  moves: ['DRILL PECK', 'AERIAL ACE', 'FURY ATTACK', 'QUICK ATTACK'] },
  23: { toId: 24, toName: 'Arbok',      reqLevel: 8,  moves: ['SLUDGE BOMB', 'BITE', 'ACID', 'CRUNCH'] },
  27: { toId: 28, toName: 'Sandslash',  reqLevel: 8,  moves: ['EARTHQUAKE', 'SLASH', 'ROCK SLIDE', 'SWIFT'] },
  29: { toId: 30, toName: 'Nidorina',   reqLevel: 7,  moves: ['BITE', 'POISON FANG', 'DOUBLE SLAP', 'BODY SLAM'] },
  30: { toId: 31, toName: 'Nidoqueen',  reqLevel: 11, moves: ['EARTHQUAKE', 'SLUDGE BOMB', 'BODY SLAM', 'CRUNCH'] },
  32: { toId: 33, toName: 'Nidorino',   reqLevel: 7,  moves: ['HORN ATTACK', 'POISON STING', 'BITE', 'DOUBLE SLAP'] },
  33: { toId: 34, toName: 'Nidoking',   reqLevel: 11, moves: ['EARTHQUAKE', 'SLUDGE WAVE', 'MEGAHORN', 'THUNDERBOLT'] },
  35: { toId: 36, toName: 'Clefable',   reqLevel: 9,  moves: ['MOONBLAST', 'POUND', 'METRONOME', 'SING'] },
  37: { toId: 38, toName: 'Ninetales',  reqLevel: 9,  moves: ['FLAMETHROWER', 'FIRE SPIN', 'QUICK ATTACK', 'CONFUSION'] },
  39: { toId: 40, toName: 'Wigglytuff', reqLevel: 9,  moves: ['DOUBLE SLAP', 'SING', 'BODY SLAM', 'REST'] },
  41: { toId: 42, toName: 'Golbat',     reqLevel: 8,  moves: ['WING ATTACK', 'BITE', 'AIR CUTTER', 'SUPERSONIC'] },
  42: { toId: 169,toName: 'Crobat',     reqLevel: 11, moves: ['CROSS POISON', 'AIR SLASH', 'BITE', 'WING ATTACK'] },
  43: { toId: 44, toName: 'Gloom',      reqLevel: 7,  moves: ['ACID', 'ABSORB', 'SLEEP POWDER', 'STUN SPORE'] },
  44: { toId: 45, toName: 'Vileplume',  reqLevel: 11, moves: ['PETAL DANCE', 'SOLAR BEAM', 'SLUDGE BOMB', 'SLEEP POWDER'] },
  46: { toId: 47, toName: 'Parasect',   reqLevel: 8,  moves: ['X-SCISSOR', 'GIGA DRAIN', 'SPORE', 'SLASH'] },
  48: { toId: 49, toName: 'Venomoth',   reqLevel: 9,  moves: ['BUG BUZZ', 'PSYBEAM', 'SILVER WIND', 'SLUDGE BOMB'] },
  50: { toId: 51, toName: 'Dugtrio',    reqLevel: 8,  moves: ['EARTHQUAKE', 'MAGNITUDE', 'SLASH', 'ROCK SLIDE'] },
  52: { toId: 53, toName: 'Persian',    reqLevel: 8,  moves: ['POWER GEM', 'SLASH', 'BITE', 'PAY DAY'] },
  54: { toId: 55, toName: 'Golduck',    reqLevel: 9,  moves: ['AQUA TAIL', 'CONFUSION', 'WATER PULSE', 'SCRATCH'] },
  56: { toId: 57, toName: 'Primeape',   reqLevel: 8,  moves: ['CROSS CHOP', 'KARATE CHOP', 'LOW KICK', 'ROCK SLIDE'] },
  58: { toId: 59, toName: 'Arcanine',   reqLevel: 10, moves: ['FLAMETHROWER', 'FIRE FANG', 'BITE', 'QUICK ATTACK'] },
  60: { toId: 61, toName: 'Poliwhirl',  reqLevel: 7,  moves: ['BUBBLE BEAM', 'BODY SLAM', 'HYPNOSIS', 'WATER GUN'] },
  61: { toId: 62, toName: 'Poliwrath',  reqLevel: 11, moves: ['HYDRO PUMP', 'SUBMISSION', 'BODY SLAM', 'BUBBLE BEAM'] },
  63: { toId: 64, toName: 'Kadabra',    reqLevel: 7,  moves: ['PSYBEAM', 'CONFUSION', 'RECOVER', 'TELEPORT'] },
  64: { toId: 65, toName: 'Alakazam',   reqLevel: 11, moves: ['PSYCHIC', 'PSYBEAM', 'RECOVER', 'CALM MIND'] },
  66: { toId: 67, toName: 'Machoke',    reqLevel: 7,  moves: ['KARATE CHOP', 'LOW KICK', 'SEISMIC TOSS', 'FOCUS ENERGY'] },
  67: { toId: 68, toName: 'Machamp',    reqLevel: 11, moves: ['CROSS CHOP', 'DYNAMIC PUNCH', 'SUBMISSION', 'BULK UP'] },
  69: { toId: 70, toName: 'Weepinbell', reqLevel: 7,  moves: ['VINE WHIP', 'ACID', 'RAZOR LEAF', 'SLEEP POWDER'] },
  70: { toId: 71, toName: 'Victreebel', reqLevel: 11, moves: ['RAZOR LEAF', 'SLUDGE BOMB', 'LEAF BLADE', 'SLEEP POWDER'] },
  72: { toId: 73, toName: 'Tentacruel', reqLevel: 9,  moves: ['SURF', 'SLUDGE WAVE', 'WATER PULSE', 'ICE BEAM'] },
  74: { toId: 75, toName: 'Graveler',   reqLevel: 7,  moves: ['ROCK THROW', 'MAGNITUDE', 'TACKLE', 'ROLLOUT'] },
  75: { toId: 76, toName: 'Golem',      reqLevel: 11, moves: ['EARTHQUAKE', 'ROCK BLAST', 'MEGA PUNCH', 'ROLLOUT'] },
  77: { toId: 78, toName: 'Rapidash',   reqLevel: 10, moves: ['FLAMETHROWER', 'FIRE SPIN', 'QUICK ATTACK', 'SLAM'] },
  79: { toId: 80, toName: 'Slowbro',    reqLevel: 9,  moves: ['SURF', 'PSYCHIC', 'WATER PULSE', 'HEADBUTT'] },
  81: { toId: 82, toName: 'Magneton',   reqLevel: 9,  moves: ['THUNDERBOLT', 'SPARK', 'IRON TAIL', 'DISCHARGE'] },
  84: { toId: 85, toName: 'Dodrio',     reqLevel: 9,  moves: ['DRILL PECK', 'QUICK ATTACK', 'FURY ATTACK', 'AERIAL ACE'] },
  86: { toId: 87, toName: 'Dewgong',    reqLevel: 9,  moves: ['ICE BEAM', 'AURORA BEAM', 'WATER PULSE', 'AQUA TAIL'] },
  88: { toId: 89, toName: 'Muk',        reqLevel: 9,  moves: ['SLUDGE BOMB', 'SLUDGE WAVE', 'BODY SLAM', 'DARK PULSE'] },
  90: { toId: 91, toName: 'Cloyster',   reqLevel: 9,  moves: ['ICE BEAM', 'AURORA BEAM', 'BUBBLE BEAM', 'CLAMP'] },
  92: { toId: 93, toName: 'Haunter',    reqLevel: 7,  moves: ['SHADOW BALL', 'DARK PULSE', 'CONFUSION', 'NIGHT SHADE'] },
  93: { toId: 94, toName: 'Gengar',     reqLevel: 11, moves: ['SHADOW BALL', 'DARK PULSE', 'SLUDGE BOMB', 'PSYCHIC'] },
  95: { toId: 208,toName: 'Steelix',    reqLevel: 11, moves: ['IRON TAIL', 'EARTHQUAKE', 'ROCK SLIDE', 'CRUNCH'] },
  96: { toId: 97, toName: 'Hypno',      reqLevel: 8,  moves: ['PSYCHIC', 'PSYBEAM', 'DREAM EATER', 'HYPNOSIS'] },
  98: { toId: 99, toName: 'Kingler',    reqLevel: 8,  moves: ['CRABHAMMER', 'BUBBLE BEAM', 'VICE GRIP', 'SLAM'] },
  100:{ toId: 101,toName: 'Electrode',  reqLevel: 9,  moves: ['THUNDERBOLT', 'SPARK', 'SWIFT', 'DISCHARGE'] },
  102:{ toId: 103,toName: 'Exeggutor',  reqLevel: 9,  moves: ['PSYCHIC', 'SOLAR BEAM', 'LEAF BLADE', 'CONFUSION'] },
  104:{ toId: 105,toName: 'Marowak',    reqLevel: 8,  moves: ['BONEMERANG', 'EARTHQUAKE', 'ROCK SLIDE', 'HEADBUTT'] },
  109:{ toId: 110,toName: 'Weezing',    reqLevel: 9,  moves: ['SLUDGE BOMB', 'SLUDGE WAVE', 'DARK PULSE', 'SHADOW BALL'] },
  111:{ toId: 112,toName: 'Rhydon',     reqLevel: 10, moves: ['EARTHQUAKE', 'ROCK BLAST', 'MEGAHORN', 'SLAM'] },
  116:{ toId: 117,toName: 'Seadra',     reqLevel: 8,  moves: ['DRAGON PULSE', 'WATER PULSE', 'SURF', 'AURORA BEAM'] },
  117:{ toId: 230,toName: 'Kingdra',    reqLevel: 11, moves: ['HYDRO PUMP', 'DRAGON PULSE', 'ICE BEAM', 'SURF'] },
  118:{ toId: 119,toName: 'Seaking',    reqLevel: 8,  moves: ['WATERFALL', 'HORN ATTACK', 'AQUA TAIL', 'ICE BEAM'] },
  120:{ toId: 121,toName: 'Starmie',    reqLevel: 9,  moves: ['HYDRO PUMP', 'PSYCHIC', 'THUNDERBOLT', 'ICE BEAM'] },
  123:{ toId: 212,toName: 'Scizor',     reqLevel: 10, moves: ['X-SCISSOR', 'IRON TAIL', 'AIR SLASH', 'NIGHT SLASH'] },
  129:{ toId: 130,toName: 'Gyarados',   reqLevel: 8,  moves: ['HYDRO PUMP', 'BITE', 'DRAGON RAGE', 'SPLASH'] },
  138:{ toId: 139,toName: 'Omastar',    reqLevel: 10, moves: ['HYDRO PUMP', 'ANCIENT POWER', 'ICE BEAM', 'WATER PULSE'] },
  140:{ toId: 141,toName: 'Kabutops',   reqLevel: 10, moves: ['ROCK SLIDE', 'WATERFALL', 'X-SCISSOR', 'SLASH'] },
  147:{ toId: 148,toName: 'Dragonair',  reqLevel: 8,  moves: ['DRAGON PULSE', 'AQUA TAIL', 'SLAM', 'THUNDER WAVE'] },
  148:{ toId: 149,toName: 'Dragonite',  reqLevel: 12, moves: ['DRAGON PULSE', 'WING ATTACK', 'THUNDERBOLT', 'FLAMETHROWER'] },
  152:{ toId: 153,toName: 'Bayleef',    reqLevel: 7,  moves: ['RAZOR LEAF', 'BODY SLAM', 'GIGA DRAIN', 'REFLECT'] },
  153:{ toId: 154,toName: 'Meganium',   reqLevel: 11, moves: ['SOLAR BEAM', 'PETAL DANCE', 'EARTHQUAKE', 'BODY SLAM'] },
  155:{ toId: 156,toName: 'Quilava',    reqLevel: 7,  moves: ['FLAME WHEEL', 'QUICK ATTACK', 'FIRE SPIN', 'SWIFT'] },
  156:{ toId: 157,toName: 'Typhlosion', reqLevel: 11, moves: ['FLAMETHROWER', 'FIRE BLAST', 'SWIFT', 'EARTHQUAKE'] },
  158:{ toId: 159,toName: 'Croconaw',   reqLevel: 7,  moves: ['WATER GUN', 'BITE', 'ICE FANG', 'SLASH'] },
  159:{ toId: 160,toName: 'Feraligatr', reqLevel: 11, moves: ['HYDRO PUMP', 'CRUNCH', 'ICE BEAM', 'AQUA TAIL'] },
  161:{ toId: 162,toName: 'Furret',     reqLevel: 7,  moves: ['QUICK ATTACK', 'SLAM', 'SURF', 'BRICK BREAK'] },
  163:{ toId: 164,toName: 'Noctowl',    reqLevel: 8,  moves: ['AIR SLASH', 'PSYCHIC', 'SHADOW BALL', 'WING ATTACK'] },
  165:{ toId: 166,toName: 'Ledian',     reqLevel: 8,  moves: ['BUG BUZZ', 'AIR SLASH', 'SWIFT', 'SILVER WIND'] },
  167:{ toId: 168,toName: 'Ariados',    reqLevel: 8,  moves: ['CROSS POISON', 'X-SCISSOR', 'SHADOW BALL', 'NIGHT SLASH'] },
  170:{ toId: 171,toName: 'Lanturn',    reqLevel: 9,  moves: ['SURF', 'THUNDERBOLT', 'ICE BEAM', 'DISCHARGE'] },
  172:{ toId: 25, toName: 'Pikachu',    reqLevel: 5,  moves: ['THUNDERSHOCK', 'QUICK ATTACK', 'SPARK', 'SLAM'] },
  173:{ toId: 35, toName: 'Clefairy',   reqLevel: 5,  moves: ['POUND', 'MOONBLAST', 'DRAINING KISS', 'SING'] },
  174:{ toId: 39, toName: 'Jigglypuff', reqLevel: 5,  moves: ['POUND', 'DRAINING KISS', 'SING', 'BODY SLAM'] },
  175:{ toId: 176,toName: 'Togetic',    reqLevel: 8,  moves: ['METRONOME', 'CHARM', 'SWEET KISS', 'ANCIENT POWER'] },
  177:{ toId: 178,toName: 'Xatu',       reqLevel: 8,  moves: ['PSYCHIC', 'AIR SLASH', 'SHADOW BALL', 'PSYBEAM'] },
  179:{ toId: 180,toName: 'Flaaffy',    reqLevel: 7,  moves: ['SPARK', 'DISCHARGE', 'THUNDER WAVE', 'POWER GEM'] },
  180:{ toId: 181,toName: 'Ampharos',   reqLevel: 11, moves: ['THUNDERBOLT', 'THUNDER', 'POWER GEM', 'DRAGON PULSE'] },
  183:{ toId: 184,toName: 'Azumarill',  reqLevel: 8,  moves: ['AQUA TAIL', 'PLAY ROUGH', 'ICE BEAM', 'SURF'] },
  187:{ toId: 188,toName: 'Skiploom',   reqLevel: 7,  moves: ['BULLET SEED', 'FAIRY WIND', 'GIGA DRAIN', 'AERIAL ACE'] },
  188:{ toId: 189,toName: 'Jumpluff',   reqLevel: 10, moves: ['GIGA DRAIN', 'AIR SLASH', 'SLEEP POWDER', 'SEED BOMB'] },
  191:{ toId: 192,toName: 'Sunflora',   reqLevel: 8,  moves: ['SOLAR BEAM', 'PETAL DANCE', 'GIGA DRAIN', 'SLUDGE BOMB'] },
  194:{ toId: 195,toName: 'Quagsire',   reqLevel: 8,  moves: ['EARTHQUAKE', 'SURF', 'ICE BEAM', 'BODY SLAM'] },
  204:{ toId: 205,toName: 'Forretress', reqLevel: 9,  moves: ['IRON TAIL', 'X-SCISSOR', 'ROCK SLIDE', 'EARTHQUAKE'] },
  207:{ toId: 472,toName: 'Gliscor',    reqLevel: 10, moves: ['EARTHQUAKE', 'X-SCISSOR', 'NIGHT SLASH', 'AERIAL ACE'] },
  209:{ toId: 210,toName: 'Granbull',   reqLevel: 8,  moves: ['PLAY ROUGH', 'BITE', 'DRAINING KISS', 'BODY SLAM'] },
  215:{ toId: 461,toName: 'Weavile',    reqLevel: 10, moves: ['ICE BEAM', 'DARK PULSE', 'SLASH', 'QUICK ATTACK'] },
  216:{ toId: 217,toName: 'Ursaring',   reqLevel: 9,  moves: ['SLASH', 'BODY SLAM', 'CRUNCH', 'EARTHQUAKE'] },
  218:{ toId: 219,toName: 'Magcargo',   reqLevel: 9,  moves: ['FLAMETHROWER', 'ROCK SLIDE', 'LAVA PLUME', 'EARTHQUAKE'] },
  220:{ toId: 221,toName: 'Piloswine',  reqLevel: 9,  moves: ['ICE BEAM', 'EARTHQUAKE', 'ICY WIND', 'BODY SLAM'] },
  223:{ toId: 224,toName: 'Octillery',  reqLevel: 8,  moves: ['HYDRO PUMP', 'ICE BEAM', 'FLAMETHROWER', 'PSYBEAM'] },
  228:{ toId: 229,toName: 'Houndoom',   reqLevel: 9,  moves: ['FLAMETHROWER', 'DARK PULSE', 'FIRE FANG', 'BITE'] },
  231:{ toId: 232,toName: 'Donphan',    reqLevel: 9,  moves: ['EARTHQUAKE', 'ROLLOUT', 'ROCK SLIDE', 'SLAM'] },
  236:{ toId: 107,toName: 'Hitmonchan', reqLevel: 7,  moves: ['FIRE PUNCH', 'ICE PUNCH', 'MACH PUNCH', 'CLOSE COMBAT'] },
  238:{ toId: 124,toName: 'Jynx',       reqLevel: 8,  moves: ['ICE BEAM', 'PSYCHIC', 'LOVELY KISS', 'POWDER SNOW'] },
  239:{ toId: 125,toName: 'Electabuzz', reqLevel: 8,  moves: ['THUNDERBOLT', 'THUNDER PUNCH', 'SWIFT', 'PSYCHIC'] },
  240:{ toId: 126,toName: 'Magby',      reqLevel: 8,  moves: ['FLAMETHROWER', 'FIRE PUNCH', 'LAVA PLUME', 'CONFUSION'] },
  246:{ toId: 247,toName: 'Pupitar',    reqLevel: 9,  moves: ['ROCK SLIDE', 'EARTHQUAKE', 'CRUNCH', 'DARK PULSE'] },
  247:{ toId: 248,toName: 'Tyranitar',  reqLevel: 13, moves: ['CRUNCH', 'ROCK SLIDE', 'EARTHQUAKE', 'HYPER BEAM'] }
};

const EEVEELUTIONS = [
  { id: 134, name: 'Vaporeon', type: 'water',    moves: ['WATER PULSE', 'AURORA BEAM', 'QUICK ATTACK', 'SURF'] },
  { id: 135, name: 'Jolteon',  type: 'electric', moves: ['THUNDERBOLT', 'PIN MISSILE', 'QUICK ATTACK', 'THUNDER'] },
  { id: 136, name: 'Flareon',  type: 'fire',     moves: ['FLAMETHROWER', 'FIRE FANG', 'QUICK ATTACK', 'FIRE SPIN'] },
  { id: 196, name: 'Espeon',   type: 'psychic',  moves: ['PSYCHIC', 'PSYBEAM', 'QUICK ATTACK', 'SWIFT'] },
  { id: 197, name: 'Umbreon',  type: 'dark',     moves: ['DARK PULSE', 'BITE', 'QUICK ATTACK', 'SHADOW BALL'] },
  { id: 470, name: 'Leafeon',  type: 'grass',    moves: ['LEAF BLADE', 'RAZOR LEAF', 'QUICK ATTACK', 'GIGA DRAIN'] },
  { id: 471, name: 'Glaceon',  type: 'ice',      moves: ['ICE BEAM', 'ICY WIND', 'QUICK ATTACK', 'BLIZZARD'] },
  { id: 700, name: 'Sylveon',  type: 'fairy',    moves: ['MOONBLAST', 'DRAINING KISS', 'QUICK ATTACK', 'SWIFT'] }
];

const WILD_POOL = {
  // Kanto Regions (Mainline Game Habitats)
  grass: [
    { id: 19, name: 'Rattata' }, { id: 16, name: 'Pidgey' }, { id: 21, name: 'Spearow' },
    { id: 52, name: 'Meowth' }, { id: 58, name: 'Growlithe' }, { id: 37, name: 'Vulpix' }
  ],
  forest: [
    { id: 10, name: 'Caterpie' }, { id: 13, name: 'Weedle' }, { id: 43, name: 'Oddish' },
    { id: 69, name: 'Bellsprout' }, { id: 25, name: 'Pikachu' }, { id: 48, name: 'Venonat' }
  ],
  meadow: [
    { id: 35, name: 'Clefairy' }, { id: 39, name: 'Jigglypuff' }, { id: 173, name: 'Cleffa' },
    { id: 174, name: 'Igglybuff' }, { id: 122, name: 'Mr. Mime' }, { id: 133, name: 'Eevee' }
  ],
  cave: [
    { id: 41, name: 'Zubat' }, { id: 74, name: 'Geodude' }, { id: 95, name: 'Onix' },
    { id: 63, name: 'Abra' }, { id: 66, name: 'Machop' }, { id: 35, name: 'Clefairy' }
  ],
  beach: [
    { id: 54, name: 'Psyduck' }, { id: 60, name: 'Poliwag' }, { id: 98, name: 'Krabby' },
    { id: 120, name: 'Staryu' }, { id: 116, name: 'Horsea' }, { id: 79, name: 'Slowpoke' }
  ],
  ice: [
    { id: 86, name: 'Seel' }, { id: 87, name: 'Dewgong' }, { id: 90, name: 'Shellder' },
    { id: 91, name: 'Cloyster' }, { id: 124, name: 'Jynx' }, { id: 131, name: 'Lapras' }
  ],
  volcano: [
    { id: 37, name: 'Vulpix' }, { id: 58, name: 'Growlithe' }, { id: 77, name: 'Ponyta' },
    { id: 126, name: 'Magmar' }, { id: 109, name: 'Koffing' }, { id: 88, name: 'Grimer' }
  ],
  night: [
    { id: 92, name: 'Gastly' }, { id: 93, name: 'Haunter' }, { id: 96, name: 'Drowzee' },
    { id: 104, name: 'Cubone' }, { id: 52, name: 'Meowth' }, { id: 41, name: 'Zubat' }
  ],

  // Johto Regions (Mainline Game Habitats)
  johto_grass: [
    { id: 161, name: 'Sentret' }, { id: 163, name: 'Hoothoot' }, { id: 187, name: 'Hoppip' },
    { id: 179, name: 'Mareep' }, { id: 209, name: 'Snubbull' }, { id: 175, name: 'Togepi' }
  ],
  johto_forest: [
    { id: 165, name: 'Ledyba' }, { id: 167, name: 'Spinarak' }, { id: 43, name: 'Oddish' },
    { id: 46, name: 'Paras' }, { id: 198, name: 'Murkrow' }, { id: 214, name: 'Heracross' }
  ],
  johto_meadow: [
    { id: 35, name: 'Clefairy' }, { id: 39, name: 'Jigglypuff' }, { id: 175, name: 'Togepi' },
    { id: 183, name: 'Marill' }, { id: 209, name: 'Snubbull' }, { id: 191, name: 'Sunkern' }
  ],
  johto_ice: [
    { id: 220, name: 'Swinub' }, { id: 221, name: 'Piloswine' }, { id: 215, name: 'Sneasel' },
    { id: 225, name: 'Delibird' }, { id: 124, name: 'Jynx' }, { id: 86, name: 'Seel' }
  ],
  johto_volcano: [
    { id: 218, name: 'Slugma' }, { id: 228, name: 'Houndour' }, { id: 126, name: 'Magmar' },
    { id: 77, name: 'Ponyta' }, { id: 37, name: 'Vulpix' }, { id: 109, name: 'Koffing' }
  ],
  johto_night: [
    { id: 198, name: 'Murkrow' }, { id: 228, name: 'Houndour' }, { id: 215, name: 'Sneasel' },
    { id: 200, name: 'Misdreavus' }, { id: 92, name: 'Gastly' }, { id: 197, name: 'Umbreon' }
  ]
};

const CERULEAN_CAVE_POOL = [
  { id: 42, name: 'Golbat' },
  { id: 64, name: 'Kadabra' },
  { id: 82, name: 'Magneton' },
  { id: 101, name: 'Electrode' },
  { id: 112, name: 'Rhydon' },
  { id: 132, name: 'Ditto' },
  { id: 26, name: 'Raichu' },
  { id: 55, name: 'Golduck' }
];

const MT_SILVER_POOL = [
  { id: 217, name: 'Ursaring' },
  { id: 232, name: 'Donphan' },
  { id: 215, name: 'Sneasel' },
  { id: 221, name: 'Piloswine' },
  { id: 247, name: 'Pupitar' },
  { id: 42,  name: 'Golbat' },
  { id: 126, name: 'Magmar' },
  { id: 125, name: 'Electabuzz' }
];

const MOVE_NAMES_DEFAULT = ['TACKLE', 'QUICK ATTACK', 'SWIFT', 'SLAM'];
const frontSprite = (id, isShiny = false) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${isShiny ? 'shiny/' : ''}${id}.png`;
const backSprite = (id, isShiny = false) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/${isShiny ? 'shiny/' : ''}${id}.png`;
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// 1 in 25 base Shiny odds with an invisible 40-encounter pity guarantee
const SHINY_ODDS = 25;
const SHINY_PITY_LIMIT = 40;
function rollShiny(profile = null) {
  const p = profile || (typeof getActiveProfile === 'function' ? getActiveProfile() : null);
  if (!p) return Math.random() < (1 / SHINY_ODDS);
  const streakWithoutShiny = (p.encountersSinceShiny || 0) + 1;
  const isShiny = streakWithoutShiny >= SHINY_PITY_LIMIT || Math.random() < (1 / SHINY_ODDS);
  p.encountersSinceShiny = isShiny ? 0 : streakWithoutShiny;
  if (typeof saveData === 'function') saveData();
  return isShiny;
}

// Invisible flee rate when a wild Pokémon breaks free from a Poké Ball
const FLEE_TIER_SETS = {
  commonEarly: new Set([10, 13, 16, 19, 21, 29, 32, 41, 43, 46, 48, 52, 54, 60, 69, 74, 84, 98, 118, 120, 129, 161, 163, 165, 167, 183, 187, 191, 194]),
  middleStage: new Set([2, 5, 8, 11, 14, 17, 20, 30, 33, 42, 44, 61, 64, 67, 70, 75, 93, 148, 176]),
  fullyEvolved: new Set([3, 6, 9, 12, 15, 18, 26, 31, 34, 36, 40, 45, 53, 55, 59, 62, 65, 68, 71, 76, 82, 87, 89, 91, 94, 99, 101, 103, 110, 112, 121, 130, 134, 135, 136, 149, 169, 196, 197, 208, 230, 470, 471, 700])
};

function getInvisibleFleeRate(enemy) {
  if (!enemy) return 0.12;
  if (enemy.isMewtwo || enemy.isLegendaryBird || enemy.isShiny || enemy.id === 150 || enemy.id === 144 || enemy.id === 145 || enemy.id === 146) return 0;
  if (FLEE_TIER_SETS.fullyEvolved.has(enemy.id)) return randInt(5, 6) / 100;
  if (FLEE_TIER_SETS.middleStage.has(enemy.id)) return randInt(7, 9) / 100;
  if (FLEE_TIER_SETS.commonEarly.has(enemy.id)) return 0.20;
  return randInt(10, 15) / 100;
}

/* =====================================================================
   MAIN-SERIES TRAINER LEVEL & EXPERIENCE FORMULA (Medium Fast: n^3)
   ===================================================================== */
function getCumulativeExpForTrainerLevel(level) {
  if (level <= 1) return 0;
  return Math.pow(level, 3);
}

function getTrainerLevelProgress(profile) {
  const level = Math.max(1, profile.trainerLevel || 1);
  const totalExp = Math.max(0, profile.trainerExp || 0);
  const currentLevelFloor = getCumulativeExpForTrainerLevel(level);
  const nextLevelTarget = getCumulativeExpForTrainerLevel(level + 1);
  const span = Math.max(1, nextLevelTarget - currentLevelFloor);
  const intoLevel = Math.max(0, totalExp - currentLevelFloor);
  const pct = level >= 100 ? 100 : Math.min(100, Math.round((intoLevel / span) * 100));
  return { level, totalExp, currentLevelFloor, nextLevelTarget, intoLevel, span, pct };
}

// Main-series Pokémon EXP yield formula: floor((b * L) / 7)
function calculateMainlineBattleExp(enemyId, enemyLevel, isTrainerBattle = false) {
  const meta = POKEDEX_INFO[enemyId];
  const baseStatSum = meta && meta.baseStats
    ? (meta.baseStats.hp + meta.baseStats.atk + meta.baseStats.def + meta.baseStats.spd)
    : 220;
  const baseYield = Math.max(50, Math.min(306, Math.round(baseStatSum * 0.45)));
  const trainerBonus = isTrainerBattle ? 1.5 : 1.0;
  const level = Math.max(1, enemyLevel || 4);
  return Math.max(12, Math.floor((baseYield * level * trainerBonus) / 7));
}

function awardTrainerExp(profile, enemyId, enemyLevel, isTrainerBattle = false) {
  if (!profile) return { gained: 0, leveledUp: false, newLevel: 1, unlocks: [] };
  if (typeof profile.trainerLevel !== 'number') profile.trainerLevel = 1;
  if (typeof profile.trainerExp !== 'number') profile.trainerExp = 0;

  const gained = calculateMainlineBattleExp(enemyId, enemyLevel, isTrainerBattle);
  profile.trainerExp += gained;

  const oldLevel = profile.trainerLevel;
  while (profile.trainerLevel < 100 && profile.trainerExp >= getCumulativeExpForTrainerLevel(profile.trainerLevel + 1)) {
    profile.trainerLevel++;
  }

  const leveledUp = profile.trainerLevel > oldLevel;
  const unlocks = [];
  if (oldLevel < 12 && profile.trainerLevel >= 12) {
    unlocks.push('Great Balls (1.5× catch rate)');
    profile.pokeballs.great_ball = (profile.pokeballs.great_ball || 0) + 3;
  }
  if (oldLevel < 20 && profile.trainerLevel >= 20) {
    unlocks.push('Ultra Balls (2× catch rate)');
    profile.pokeballs.ultra_ball = (profile.pokeballs.ultra_ball || 0) + 3;
  }

  return { gained, leveledUp, oldLevel, newLevel: profile.trainerLevel, unlocks };
}

/* =====================================================================
   POKÉ BALL DEFINITIONS, UNLOCKS & DROP RULES
   ===================================================================== */
const POKEBALL_DEFS = {
  poke_ball: {
    key: 'poke_ball',
    name: 'Poké Ball',
    multiplier: 1.0,
    displayRate: '1x',
    unlockLevel: 1,
    color: 'text-rose-700',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png',
    ruleText: 'A device for catching wild Pokémon. 1x catch rate.'
  },
  great_ball: {
    key: 'great_ball',
    name: 'Great Ball',
    multiplier: 1.498,
    displayRate: '1.5x',
    unlockLevel: 12,
    color: 'text-sky-700',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/great-ball.png',
    ruleText: 'A better ball that makes catching Pokémon easier! 1.5x catch rate.'
  },
  ultra_ball: {
    key: 'ultra_ball',
    name: 'Ultra Ball',
    multiplier: 1.995,
    displayRate: '2x',
    unlockLevel: 20,
    color: 'text-amber-700',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/ultra-ball.png',
    ruleText: 'A super strong ball that catches tough Pokémon! 2x catch rate.'
  },
  master_ball: {
    key: 'master_ball',
    name: 'Master Ball',
    multiplier: 255,
    displayRate: '100%',
    unlockLevel: 1,
    color: 'text-fuchsia-700',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/master-ball.png',
    ruleText: '100% guaranteed catch against Mewtwo in Cerulean Cave!'
  }
};

function isBallUnlocked(ballKey, profile) {
  const def = POKEBALL_DEFS[ballKey];
  if (!def) return false;
  const tLv = profile.trainerLevel || 1;
  const owned = (profile.pokeballs && profile.pokeballs[ballKey]) || 0;
  return tLv >= (def.unlockLevel || 1) || owned > 0;
}

function evaluatePokeball(ballKey, enemy, profile) {
  const def = POKEBALL_DEFS[ballKey] || POKEBALL_DEFS.poke_ball;
  if (def.key === 'master_ball') {
    return { def, mult: 255, chancePct: 100, bonusActive: true, statusNote: 'Guaranteed Catch!' };
  }
  const mult = def.multiplier;
  const hpRatio = Math.max(0, Math.min(35, enemy.hp)) / 35;
  const baseChance = 0.90 - hpRatio * 0.25;
  const chancePct = Math.min(100, Math.round(baseChance * mult * 100));
  const statusNote = def.key === 'poke_ball'
    ? '1x catch rate'
    : `${def.displayRate} catch rate`;
  return { def, mult, chancePct, bonusActive: mult > 1, statusNote };
}

const POKEMON_TYPES = {
  1: ['grass', 'poison'], 2: ['grass', 'poison'], 3: ['grass', 'poison'],
  4: ['fire'], 5: ['fire'], 6: ['fire', 'flying'],
  7: ['water'], 8: ['water'], 9: ['water'],
  10: ['bug'], 11: ['bug'], 12: ['bug', 'flying'],
  13: ['bug', 'poison'], 14: ['bug', 'poison'], 15: ['bug', 'poison'],
  16: ['normal', 'flying'], 17: ['normal', 'flying'], 18: ['normal', 'flying'],
  19: ['normal'], 20: ['normal'], 21: ['normal', 'flying'], 22: ['normal', 'flying'],
  23: ['poison'], 24: ['poison'],
  25: ['electric'], 26: ['electric'],
  27: ['ground'], 28: ['ground'],
  29: ['poison'], 30: ['poison'], 31: ['poison', 'ground'],
  32: ['poison'], 33: ['poison'], 34: ['poison', 'ground'],
  35: ['fairy'], 36: ['fairy'],
  37: ['fire'], 38: ['fire'],
  39: ['normal', 'fairy'], 40: ['normal', 'fairy'],
  41: ['poison', 'flying'], 42: ['poison', 'flying'],
  43: ['grass', 'poison'], 44: ['grass', 'poison'], 45: ['grass', 'poison'],
  46: ['bug', 'grass'], 47: ['bug', 'grass'],
  48: ['bug', 'poison'], 49: ['bug', 'poison'],
  50: ['ground'], 51: ['ground'],
  52: ['normal'], 53: ['normal'],
  54: ['water'], 55: ['water'],
  56: ['fighting'], 57: ['fighting'],
  58: ['fire'], 59: ['fire'],
  60: ['water'], 61: ['water'], 62: ['water', 'fighting'],
  63: ['psychic'], 64: ['psychic'], 65: ['psychic'],
  66: ['fighting'], 67: ['fighting'], 68: ['fighting'],
  69: ['grass', 'poison'], 70: ['grass', 'poison'], 71: ['grass', 'poison'],
  72: ['water', 'poison'], 73: ['water', 'poison'],
  74: ['rock', 'ground'], 75: ['rock', 'ground'], 76: ['rock', 'ground'],
  77: ['fire'], 78: ['fire'],
  79: ['water', 'psychic'], 80: ['water', 'psychic'],
  81: ['electric', 'steel'], 82: ['electric', 'steel'],
  83: ['normal', 'flying'],
  84: ['normal', 'flying'], 85: ['normal', 'flying'],
  86: ['water'], 87: ['water', 'ice'],
  88: ['poison'], 89: ['poison'],
  90: ['water'], 91: ['water', 'ice'],
  92: ['ghost', 'poison'], 93: ['ghost', 'poison'], 94: ['ghost', 'poison'],
  95: ['rock', 'ground'],
  96: ['psychic'], 97: ['psychic'],
  98: ['water'], 99: ['water'],
  100: ['electric'], 101: ['electric'],
  102: ['grass', 'psychic'], 103: ['grass', 'psychic'],
  104: ['ground'], 105: ['ground'],
  106: ['fighting'], 107: ['fighting'], 108: ['normal'],
  109: ['poison'], 110: ['poison'],
  111: ['ground', 'rock'], 112: ['ground', 'rock'],
  113: ['normal'], 114: ['grass'], 115: ['normal'],
  116: ['water'], 117: ['water'],
  118: ['water'], 119: ['water'],
  120: ['water'], 121: ['water', 'psychic'],
  122: ['psychic', 'fairy'], 123: ['bug', 'flying'],
  124: ['ice', 'psychic'], 125: ['electric'], 126: ['fire'],
  127: ['bug'], 128: ['normal'],
  129: ['water'], 130: ['water', 'flying'], 131: ['water', 'ice'],
  132: ['normal'], 133: ['normal'], 134: ['water'], 135: ['electric'], 136: ['fire'],
  137: ['normal'],
  138: ['rock', 'water'], 139: ['rock', 'water'],
  140: ['rock', 'water'], 141: ['rock', 'water'],
  142: ['rock', 'flying'], 143: ['normal'],
  144: ['ice', 'flying'], 145: ['electric', 'flying'], 146: ['fire', 'flying'],
  147: ['dragon'], 148: ['dragon'], 149: ['dragon', 'flying'],
  150: ['psychic'], 151: ['psychic'],
  152: ['grass'], 153: ['grass'], 154: ['grass'],
  155: ['fire'], 156: ['fire'], 157: ['fire'],
  158: ['water'], 159: ['water'], 160: ['water'],
  161: ['normal'], 162: ['normal'],
  163: ['normal', 'flying'], 164: ['normal', 'flying'],
  165: ['bug', 'flying'], 166: ['bug', 'flying'],
  167: ['bug', 'poison'], 168: ['bug', 'poison'],
  169: ['poison', 'flying'],
  170: ['water', 'electric'], 171: ['water', 'electric'],
  172: ['electric'], 173: ['fairy'], 174: ['normal', 'fairy'],
  175: ['fairy'], 176: ['fairy', 'flying'],
  177: ['psychic', 'flying'], 178: ['psychic', 'flying'],
  179: ['electric'], 180: ['electric'], 181: ['electric'],
  182: ['grass'],
  183: ['water', 'fairy'], 184: ['water', 'fairy'],
  185: ['rock'], 186: ['water'],
  187: ['grass', 'flying'], 188: ['grass', 'flying'], 189: ['grass', 'flying'],
  190: ['normal'],
  191: ['grass'], 192: ['grass'],
  193: ['bug', 'flying'],
  194: ['water', 'ground'], 195: ['water', 'ground'],
  196: ['psychic'], 197: ['dark'],
  198: ['dark', 'flying'], 199: ['water', 'psychic'],
  200: ['ghost'], 201: ['psychic'], 202: ['psychic'], 203: ['normal', 'psychic'],
  204: ['bug'], 205: ['bug', 'steel'],
  206: ['normal'], 207: ['ground', 'flying'],
  208: ['steel', 'ground'],
  209: ['fairy'], 210: ['fairy'],
  211: ['water', 'poison'], 212: ['bug', 'steel'],
  213: ['bug', 'rock'], 214: ['bug', 'fighting'],
  215: ['dark', 'ice'], 461: ['dark', 'ice'], 472: ['ground', 'flying'],
  216: ['normal'], 217: ['normal'],
  218: ['fire'], 219: ['fire', 'rock'],
  220: ['ice', 'ground'], 221: ['ice', 'ground'],
  222: ['water', 'rock'],
  223: ['water'], 224: ['water'],
  225: ['ice', 'flying'], 226: ['water', 'flying'], 227: ['steel', 'flying'],
  228: ['dark', 'fire'], 229: ['dark', 'fire'],
  230: ['water', 'dragon'],
  231: ['ground'], 232: ['ground'],
  233: ['normal'], 234: ['normal'], 235: ['normal'],
  236: ['fighting'], 237: ['fighting'],
  238: ['ice', 'psychic'], 239: ['electric'], 240: ['fire'],
  241: ['normal'], 242: ['normal'],
  243: ['electric'], 244: ['fire'], 245: ['water'],
  246: ['rock', 'ground'], 247: ['rock', 'ground'], 248: ['rock', 'dark'],
  249: ['psychic', 'flying'], 250: ['fire', 'flying'], 251: ['psychic', 'grass'],
  470: ['grass'], 471: ['ice'], 700: ['fairy']
};

const TYPE_ADVANTAGE = {
  fire: ['grass', 'bug'],
  water: ['fire', 'rock', 'ground'],
  grass: ['water', 'rock', 'ground'],
  electric: ['water', 'flying'],
  rock: ['fire', 'flying', 'bug'],
  ground: ['fire', 'electric', 'rock', 'poison'],
  flying: ['grass', 'bug', 'fighting'],
  bug: ['grass', 'psychic'],
  poison: ['grass'],
  fighting: ['normal', 'rock'],
  psychic: ['fighting', 'poison']
};

// Move elemental types and base power for STAB & effectiveness calculation
const MOVE_DATA = {
  'VINE WHIP': { type: 'grass', power: 45 }, 'RAZOR LEAF': { type: 'grass', power: 55 },
  'LEECH SEED': { type: 'grass', power: 40 }, 'SOLAR BEAM': { type: 'grass', power: 85 },
  'PETAL DANCE': { type: 'grass', power: 80 }, 'LEAF BLADE': { type: 'grass', power: 70 },
  'GIGA DRAIN': { type: 'grass', power: 65 }, 'ABSORB': { type: 'grass', power: 35 },
  'SLEEP POWDER': { type: 'grass', power: 40 }, 'STUN SPORE': { type: 'grass', power: 40 },
  'EMBER': { type: 'fire', power: 45 }, 'FIRE SPIN': { type: 'fire', power: 50 },
  'FIRE FANG': { type: 'fire', power: 60 }, 'FLAMETHROWER': { type: 'fire', power: 75 },
  'WATER GUN': { type: 'water', power: 45 }, 'BUBBLE': { type: 'water', power: 40 },
  'WITHDRAW': { type: 'water', power: 40 }, 'WATER PULSE': { type: 'water', power: 60 },
  'AQUA TAIL': { type: 'water', power: 70 }, 'HYDRO PUMP': { type: 'water', power: 85 },
  'SURF': { type: 'water', power: 75 }, 'BUBBLE BEAM': { type: 'water', power: 60 },
  'CRABHAMMER': { type: 'water', power: 75 },
  'THUNDERSHOCK': { type: 'electric', power: 45 }, 'SPARK': { type: 'electric', power: 60 },
  'THUNDERBOLT': { type: 'electric', power: 75 }, 'THUNDER': { type: 'electric', power: 85 },
  'AURORA BEAM': { type: 'ice', power: 60 }, 'ICE BEAM': { type: 'ice', power: 75 },
  'ICY WIND': { type: 'ice', power: 55 }, 'BLIZZARD': { type: 'ice', power: 85 },
  'PSYCHIC': { type: 'psychic', power: 75 }, 'PSYBEAM': { type: 'psychic', power: 60 },
  'CONFUSION': { type: 'psychic', power: 50 }, 'RECOVER': { type: 'psychic', power: 45 },
  'TELEPORT': { type: 'psychic', power: 40 }, 'CALM MIND': { type: 'psychic', power: 50 },
  'HYPNOSIS': { type: 'psychic', power: 45 }, 'REST': { type: 'psychic', power: 45 },
  'DARK PULSE': { type: 'dark', power: 70 }, 'BITE': { type: 'dark', power: 55 },
  'PURSUIT': { type: 'dark', power: 45 }, 'SHADOW BALL': { type: 'ghost', power: 70 },
  'MOONBLAST': { type: 'fairy', power: 75 }, 'DRAINING KISS': { type: 'fairy', power: 55 },
  'PLAY ROUGH': { type: 'fairy', power: 75 },
  'CHARM': { type: 'fairy', power: 45 }, 'SWEET KISS': { type: 'fairy', power: 45 },
  'NIGHT SHADE': { type: 'ghost', power: 55 }, 'CLAMP': { type: 'water', power: 50 },
  'BUG BITE': { type: 'bug', power: 50 }, 'STRING SHOT': { type: 'bug', power: 40 },
  'SILVER WIND': { type: 'bug', power: 60 }, 'TWINEEDLE': { type: 'bug', power: 55 },
  'PIN MISSILE': { type: 'bug', power: 55 },
  'POISON STING': { type: 'poison', power: 40 }, 'ACID': { type: 'poison', power: 45 },
  'SLUDGE BOMB': { type: 'poison', power: 75 },
  'GUST': { type: 'flying', power: 45 }, 'WING ATTACK': { type: 'flying', power: 60 },
  'AIR SLASH': { type: 'flying', power: 70 }, 'AIR CUTTER': { type: 'flying', power: 55 },
  'FEATHER DANCE': { type: 'flying', power: 45 },
  'KARATE CHOP': { type: 'fighting', power: 55 }, 'LOW KICK': { type: 'fighting', power: 50 },
  'SEISMIC TOSS': { type: 'fighting', power: 65 }, 'CROSS CHOP': { type: 'fighting', power: 80 },
  'DYNAMIC PUNCH': { type: 'fighting', power: 80 }, 'SUBMISSION': { type: 'fighting', power: 70 },
  'BULK UP': { type: 'fighting', power: 50 },
  'ROCK THROW': { type: 'rock', power: 50 }, 'ROLLOUT': { type: 'rock', power: 55 },
  'ROCK BLAST': { type: 'rock', power: 65 }, 'POWER GEM': { type: 'rock', power: 70 },
  'ANCIENT POWER': { type: 'rock', power: 60 },
  'MAGNITUDE': { type: 'ground', power: 60 }, 'EARTHQUAKE': { type: 'ground', power: 85 },
  'SAND ATTACK': { type: 'ground', power: 40 },
  'IRON TAIL': { type: 'steel', power: 75 },
  'DRAGON RAGE': { type: 'dragon', power: 65 },
  'DRILL PECK': { type: 'flying', power: 75 },
  'SKY ATTACK': { type: 'flying', power: 85 },
  'AGILITY': { type: 'psychic', power: 45 },
  'MIST': { type: 'ice', power: 40 },
  'FIRE BLAST': { type: 'fire', power: 85 },
  'STRUGGLE BUG': { type: 'bug', power: 50 },
  'PECK': { type: 'flying', power: 45 },
  'AERIAL ACE': { type: 'flying', power: 60 },
  'LEECH LIFE': { type: 'bug', power: 55 },
  'PSYBEAM': { type: 'psychic', power: 60 },
  'SIGNAL BEAM': { type: 'bug', power: 65 },
  'WATER PULSE': { type: 'water', power: 60 },
  'AMNESIA': { type: 'psychic', power: 45 },
  'HEADBUTT': { type: 'normal', power: 65 },
  'SLUDGE': { type: 'poison', power: 60 },
  'MINIMIZE': { type: 'normal', power: 40 },
  'ACID ARMOR': { type: 'poison', power: 45 },
  'HYPNOSIS': { type: 'psychic', power: 45 },
  'DREAM EATER': { type: 'psychic', power: 80 },
  'BONEMERANG': { type: 'ground', power: 65 },
  'BONE CLUB': { type: 'ground', power: 55 },
  'SMOG': { type: 'poison', power: 40 },
  'SLUDGE WAVE': { type: 'poison', power: 80 },
  'POWER WHIP': { type: 'grass', power: 85 },
  'ANCIENT POWER': { type: 'rock', power: 60 },
  'SMOKESCREEN': { type: 'normal', power: 40 },
  'DRAGON PULSE': { type: 'dragon', power: 75 },
  'HYDRO PUMP': { type: 'water', power: 85 },
  'HORN ATTACK': { type: 'normal', power: 55 },
  'WATERFALL': { type: 'water', power: 70 },
  'RECOVER': { type: 'psychic', power: 45 },
  'MIMIC': { type: 'normal', power: 45 },
  'DOUBLE SLAP': { type: 'normal', power: 50 },
  'POWDER SNOW': { type: 'ice', power: 45 },
  'LOVELY KISS': { type: 'normal', power: 45 },
  'FIRE PUNCH': { type: 'fire', power: 70 },
  'LAVA PLUME': { type: 'fire', power: 70 },
  'ICE SHARD': { type: 'ice', power: 45 },
  'ROCK SLIDE': { type: 'rock', power: 70 },
  'DEFENSE CURL': { type: 'normal', power: 40 },
  'FURIOUS SWIPES': { type: 'normal', power: 50 },
  'FURY SWIPES': { type: 'normal', power: 50 },
  'UPROAR': { type: 'normal', power: 65 },
  'AIR SLASH': { type: 'flying', power: 70 },
  'SUPERSONIC': { type: 'normal', power: 40 },
  'SILVER WIND': { type: 'bug', power: 60 },
  'BUG BUZZ': { type: 'bug', power: 75 },
  'POISON FANG': { type: 'poison', power: 55 },
  'CROSS POISON': { type: 'poison', power: 70 },
  'SPORE': { type: 'grass', power: 45 },
  'X-SCISSOR': { type: 'bug', power: 70 },
  'THUNDER WAVE': { type: 'electric', power: 40 },
  'DISCHARGE': { type: 'electric', power: 70 },
  'AQUA JET': { type: 'water', power: 45 },
  'PLAY ROUGH': { type: 'fairy', power: 75 },
  'FAIRY WIND': { type: 'fairy', power: 45 },
  'BULLET SEED': { type: 'grass', power: 50 },
  'INGRAIN': { type: 'grass', power: 40 },
  'MEGA DRAIN': { type: 'grass', power: 50 },
  'WING ATTACK': { type: 'flying', power: 60 },
  'NIGHT SLASH': { type: 'dark', power: 65 },
  'ASTONISH': { type: 'ghost', power: 40 },
  'HEX': { type: 'ghost', power: 60 },
  'CRUNCH': { type: 'dark', power: 70 },
  'BRICK BREAK': { type: 'fighting', power: 65 },
  'MEGAHORN': { type: 'bug', power: 85 },
  'CLOSE COMBAT': { type: 'fighting', power: 85 },
  'ICY WIND': { type: 'ice', power: 55 },
  'METAL CLAW': { type: 'steel', power: 50 },
  'EMBER': { type: 'fire', power: 45 },
  'FLAME BURST': { type: 'fire', power: 65 },
  'FLAME WHEEL': { type: 'fire', power: 60 },
  'FIRE PUNCH': { type: 'fire', power: 75 },
  'ICE PUNCH': { type: 'ice', power: 75 },
  'ICE FANG': { type: 'ice', power: 65 },
  'THUNDER PUNCH': { type: 'electric', power: 75 },
  'MACH PUNCH': { type: 'fighting', power: 45 },
  'SEED BOMB': { type: 'grass', power: 75 },
  'REFLECT': { type: 'psychic', power: 40 },
  'HYPER BEAM': { type: 'normal', power: 90 },
  'PRESENT': { type: 'normal', power: 50 },
  'DRILL PEK': { type: 'flying', power: 70 },
  'FOUL PLAY': { type: 'dark', power: 75 },
  'TACKLE': { type: 'normal', power: 45 }, 'SCRATCH': { type: 'normal', power: 45 },
  'GROWL': { type: 'normal', power: 40 }, 'QUICK ATTACK': { type: 'normal', power: 50 },
  'SLAM': { type: 'normal', power: 65 }, 'SWIFT': { type: 'normal', power: 55 },
  'SLASH': { type: 'normal', power: 65 }, 'SMOKESCREEN': { type: 'normal', power: 40 },
  'RAPID SPIN': { type: 'normal', power: 50 }, 'SKULL BASH': { type: 'normal', power: 80 },
  'HARDEN': { type: 'normal', power: 40 }, 'FURY ATTACK': { type: 'normal', power: 45 },
  'FOCUS ENERGY': { type: 'normal', power: 45 }, 'HYPER FANG': { type: 'normal', power: 70 },
  'SUPER FANG': { type: 'normal', power: 65 }, 'POUND': { type: 'normal', power: 45 },
  'METRONOME': { type: 'normal', power: 55 }, 'SING': { type: 'normal', power: 40 },
  'DOUBLE SLAP': { type: 'normal', power: 50 }, 'BODY SLAM': { type: 'normal', power: 70 },
  'SUPERSONIC': { type: 'normal', power: 40 }, 'PAY DAY': { type: 'normal', power: 50 },
  'VICE GRIP': { type: 'normal', power: 55 }, 'SPLASH': { type: 'normal', power: 35 }
};

const TYPE_DEFENSE_CHART = {
  normal:   { weak: ['fighting'], resist: [], immune: ['ghost'] },
  fire:     { weak: ['water', 'ground', 'rock'], resist: ['fire', 'grass', 'ice', 'bug', 'steel', 'fairy'], immune: [] },
  water:    { weak: ['electric', 'grass'], resist: ['fire', 'water', 'ice', 'steel'], immune: [] },
  electric: { weak: ['ground'], resist: ['electric', 'flying', 'steel'], immune: [] },
  grass:    { weak: ['fire', 'ice', 'poison', 'flying', 'bug'], resist: ['water', 'electric', 'grass', 'ground'], immune: [] },
  ice:      { weak: ['fire', 'fighting', 'rock', 'steel'], resist: ['ice'], immune: [] },
  fighting: { weak: ['flying', 'psychic', 'fairy'], resist: ['bug', 'rock', 'dark'], immune: [] },
  poison:   { weak: ['ground', 'psychic'], resist: ['grass', 'fighting', 'poison', 'bug', 'fairy'], immune: [] },
  ground:   { weak: ['water', 'grass', 'ice'], resist: ['poison', 'rock'], immune: ['electric'] },
  flying:   { weak: ['electric', 'ice', 'rock'], resist: ['grass', 'fighting', 'bug'], immune: ['ground'] },
  psychic:  { weak: ['bug', 'ghost', 'dark'], resist: ['fighting', 'psychic'], immune: [] },
  bug:      { weak: ['fire', 'flying', 'rock'], resist: ['grass', 'fighting', 'ground'], immune: [] },
  rock:     { weak: ['water', 'grass', 'fighting', 'ground', 'steel'], resist: ['normal', 'fire', 'poison', 'flying'], immune: [] },
  ghost:    { weak: ['ghost', 'dark'], resist: ['poison', 'bug'], immune: ['normal', 'fighting'] },
  dragon:   { weak: ['ice', 'dragon', 'fairy'], resist: ['fire', 'water', 'electric', 'grass'], immune: [] },
  dark:     { weak: ['fighting', 'bug', 'fairy'], resist: ['ghost', 'dark'], immune: ['psychic'] },
  steel:    { weak: ['fire', 'fighting', 'ground'], resist: ['normal', 'grass', 'ice', 'flying', 'psychic', 'bug', 'rock', 'dragon', 'steel', 'fairy'], immune: ['poison'] },
  fairy:    { weak: ['poison', 'steel'], resist: ['fighting', 'bug', 'dark'], immune: ['dragon'] }
};

// CP Multiplier (CPM) scaled by level for combined Attack and Defense stats
function getCpMultiplier(level) {
  const lv = Math.max(1, Math.min(80, level || 1));
  return Math.min(0.84, 0.16 + Math.sqrt(lv) * 0.085);
}

// Single combined Attack and combined Defense stat scaled by level (CPM)
function getScaledBattleStats(speciesId, level) {
  const meta = getPokedexMeta(speciesId);
  const cpm = getCpMultiplier(level);
  const combinedAtk = (meta.baseStats.atk + 15) * cpm;
  const combinedDef = (meta.baseStats.def + 15) * cpm;
  return { attack: combinedAtk, defense: combinedDef, cpm };
}

// Type effectiveness multiplier:
// Super effective = 1.6x, Not very effective = 0.625x, Immunity = double resistance (0.390625x)
function getAttackEffectiveness(moveType, defenderSpeciesId) {
  const defTypes = POKEMON_TYPES[defenderSpeciesId] || ['normal'];
  let mult = 1;
  defTypes.forEach(dType => {
    const chart = TYPE_DEFENSE_CHART[dType];
    if (!chart) return;
    if (chart.immune.includes(moveType)) {
      mult *= 0.390625; // Double resistance (0.625 * 0.625)
    } else if (chart.weak.includes(moveType)) {
      mult *= 1.6;
    } else if (chart.resist.includes(moveType)) {
      mult *= 0.625;
    }
  });
  return mult;
}

// Damage = floor(0.5 * Power * (attack / defence) * multipliers) + 1
function calculateBattleDamage({ attackerId, attackerLevel, defenderId, defenderLevel, moveName = null, bonusMultiplier = 1 }) {
  const atkStats = getScaledBattleStats(attackerId, attackerLevel);
  const defStats = getScaledBattleStats(defenderId, defenderLevel);

  const attackerTypes = POKEMON_TYPES[attackerId] || ['normal'];
  const moveInfo = (moveName && MOVE_DATA[moveName])
    ? MOVE_DATA[moveName]
    : { type: attackerTypes[0], power: 55 };

  const effectiveness = getAttackEffectiveness(moveInfo.type, defenderId);
  const stab = attackerTypes.includes(moveInfo.type) ? 1.2 : 1.0;
  const multipliers = effectiveness * stab * bonusMultiplier;

  const rawDamage = (0.5 * moveInfo.power * (atkStats.attack / Math.max(1, defStats.defense)) * multipliers) + 1;
  return {
    damage: Math.max(1, Math.floor(rawDamage)),
    effectiveness,
    stab,
    moveName: moveName || 'ATTACK',
    moveType: moveInfo.type
  };
}

function getTypeMatchups(speciesId) {
  const defTypes = POKEMON_TYPES[speciesId] || ['normal'];
  const allAttackTypes = Object.keys(TYPE_DEFENSE_CHART);
  const weaknesses = [];
  const resistances = [];

  allAttackTypes.forEach(atkType => {
    const mult = getAttackEffectiveness(atkType, speciesId);
    if (mult > 1.05) {
      weaknesses.push({ type: atkType, mult: Number(mult.toFixed(2)) });
    } else if (mult < 0.95) {
      resistances.push({ type: atkType, mult: Number(mult.toFixed(6)) });
    }
  });

  return { weaknesses, resistances };
}

const ITEM_DEFS = {
  potion:       { key: 'potion',       name: 'Potion',       heal: 20,   rarity: 'Common',    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/potion.png' },
  super_potion: { key: 'super_potion', name: 'Super Potion', heal: 50,   rarity: 'Uncommon',  img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/super-potion.png' },
  hyper_potion: { key: 'hyper_potion', name: 'Hyper Potion', heal: 120,  rarity: 'Rare',      img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/hyper-potion.png' },
  max_potion:   { key: 'max_potion',   name: 'Max Potion',   heal: 9999, rarity: 'Legendary', img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/max-potion.png' }
};

function rollDroppedItem() {
  const r = Math.random();
  if (r < 0.50) return ITEM_DEFS.potion;
  if (r < 0.80) return ITEM_DEFS.super_potion;
  if (r < 0.95) return ITEM_DEFS.hyper_potion;
  return ITEM_DEFS.max_potion;
}

const BADGE_ARTWORK_URLS = {
  brock:    'https://pokemath-git.github.io/images/Boulder_Badge.webp',
  misty:    'https://pokemath-git.github.io/images/Cascade_Badge.webp',
  surge:    'https://pokemath-git.github.io/images/Thunder_Badge.webp',
  erika:    'https://pokemath-git.github.io/images/Rainbow_Badge.webp',
  koga:     'https://pokemath-git.github.io/images/Soul_Badge.webp',
  sabrina:  'https://pokemath-git.github.io/images/Marsh_Badge.webp',
  blaine:   'https://pokemath-git.github.io/images/Volcano_Badge.webp',
  giovanni: 'https://pokemath-git.github.io/images/Earth_Badge.webp',
  falkner:  'https://pokemath-git.github.io/images/Zephyr_Badge.webp',
  bugsy:    'https://pokemath-git.github.io/images/Hive_Badge.webp',
  whitney:  'https://pokemath-git.github.io/images/Plain_badge.webp',
  morty:    'https://pokemath-git.github.io/images/Fog_Badge.webp',
  chuck:    'https://pokemath-git.github.io/images/Storm_Badge.webp',
  jasmine:  'https://pokemath-git.github.io/images/Mineral_Badge.webp',
  pryce:    'https://pokemath-git.github.io/images/Glacier_Badge.webp',
  clair:    'https://pokemath-git.github.io/images/Rising_Badge.webp'
};

function getBadgeArtworkHtml(badgeId, sizeClass = 'w-11 h-11', extraClass = '') {
  const url = BADGE_ARTWORK_URLS[badgeId];
  const fallbackSvg = BADGE_SVGS[badgeId] || `<span class="text-3xl">🏅</span>`;
  if (!url) return fallbackSvg;
  return `
    <div class="${sizeClass} mx-auto flex items-center justify-center relative">
      <img src="${url}" alt="${badgeId} badge" class="w-full h-full object-contain ${extraClass}"
           onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
      <div style="display:none;" class="w-full h-full items-center justify-center">${fallbackSvg}</div>
    </div>
  `;
}

const BADGE_SVGS = {
  brock:    `<svg viewBox="0 0 64 64" class="w-10 h-10 mx-auto"><polygon points="32,6 54,19 54,45 32,58 10,45 10,19" fill="#9ca3af" stroke="#374151" stroke-width="4"/><polygon points="32,14 46,22 46,42 32,50 18,42 18,22" fill="#d1d5db"/></svg>`,
  misty:    `<svg viewBox="0 0 64 64" class="w-10 h-10 mx-auto"><path d="M32 6 C32 6 12 28 12 40 A20 20 0 0 0 52 40 C52 28 32 6 32 6 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="4"/><path d="M24 38 A10 10 0 0 0 34 48" fill="none" stroke="#e0f2fe" stroke-width="3" stroke-linecap="round"/></svg>`,
  surge:    `<svg viewBox="0 0 64 64" class="w-10 h-10 mx-auto"><polygon points="32,4 40,22 60,22 44,34 50,54 32,42 14,54 20,34 4,22 24,22" fill="#facc15" stroke="#ca8a04" stroke-width="3"/><polygon points="32,14 37,26 49,26 39,34 43,46 32,38 21,46 25,34 15,26 27,26" fill="#fef08a"/></svg>`,
  erika:    `<svg viewBox="0 0 64 64" class="w-10 h-10 mx-auto"><circle cx="32" cy="18" r="10" fill="#ef4444" stroke="#7f1d1d" stroke-width="2"/><circle cx="46" cy="28" r="10" fill="#f97316" stroke="#7c2d12" stroke-width="2"/><circle cx="41" cy="45" r="10" fill="#eab308" stroke="#713f12" stroke-width="2"/><circle cx="23" cy="45" r="10" fill="#22c55e" stroke="#14532d" stroke-width="2"/><circle cx="18" cy="28" r="10" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2"/><circle cx="32" cy="32" r="9" fill="#fde047" stroke="#ca8a04" stroke-width="2"/></svg>`,
  koga:     `<svg viewBox="0 0 64 64" class="w-10 h-10 mx-auto"><path d="M32 54 C32 54 10 38 10 22 A12 12 0 0 1 32 16 A12 12 0 0 1 54 22 C54 38 32 54 32 54 Z" fill="#ec4899" stroke="#831843" stroke-width="4"/></svg>`,
  sabrina:  `<svg viewBox="0 0 64 64" class="w-10 h-10 mx-auto"><circle cx="32" cy="32" r="24" fill="#eab308" stroke="#854d0e" stroke-width="4"/><circle cx="32" cy="32" r="14" fill="#fef08a" stroke="#a16207" stroke-width="3"/></svg>`,
  blaine:   `<svg viewBox="0 0 64 64" class="w-10 h-10 mx-auto"><path d="M32 6 L46 28 L56 28 L42 54 L32 42 L22 54 L8 28 L18 28 Z" fill="#ef4444" stroke="#991b1b" stroke-width="3"/><path d="M32 18 L39 30 L32 38 L25 30 Z" fill="#fde047"/></svg>`,
  giovanni: `<svg viewBox="0 0 64 64" class="w-10 h-10 mx-auto"><path d="M32 56 L32 12 M32 24 C20 20 14 10 14 10 C14 10 16 26 32 32 M32 24 C44 20 50 10 50 10 C50 10 48 26 32 32 M32 38 C18 34 10 26 10 26 C10 26 14 42 32 46 M32 38 C46 34 54 26 54 26 C54 26 50 42 32 46" fill="#22c55e" stroke="#14532d" stroke-width="3" stroke-linejoin="round"/></svg>`,
  falkner:  `<svg viewBox="0 0 64 64" class="w-10 h-10 mx-auto"><path d="M12 44 C18 20 38 10 52 12 C48 28 36 46 12 44 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/></svg>`,
  bugsy:    `<svg viewBox="0 0 64 64" class="w-10 h-10 mx-auto"><ellipse cx="32" cy="34" rx="18" ry="20" fill="#ef4444" stroke="#7f1d1d" stroke-width="3"/><line x1="32" y1="14" x2="32" y2="54" stroke="#1f2937" stroke-width="3"/><circle cx="24" cy="30" r="4" fill="#1f2937"/><circle cx="40" cy="30" r="4" fill="#1f2937"/></svg>`,
  whitney:  `<svg viewBox="0 0 64 64" class="w-10 h-10 mx-auto"><polygon points="32,8 56,32 32,56 8,32" fill="#f9fafb" stroke="#9ca3af" stroke-width="4"/><polygon points="32,18 46,32 32,46 18,32" fill="#fde047" stroke="#eab308" stroke-width="2"/></svg>`,
  morty:    `<svg viewBox="0 0 64 64" class="w-10 h-10 mx-auto"><path d="M32 8 C18 8 10 20 10 32 C10 44 18 56 32 56 C46 56 54 44 54 32 C54 20 46 8 32 8 Z" fill="#a855f7" stroke="#581c87" stroke-width="3"/><circle cx="32" cy="32" r="10" fill="#e9d5ff"/></svg>`,
  chuck:    `<svg viewBox="0 0 64 64" class="w-10 h-10 mx-auto"><rect x="14" y="16" width="36" height="32" rx="10" fill="#ef4444" stroke="#7f1d1d" stroke-width="4"/><circle cx="32" cy="32" r="7" fill="#fca5a5"/></svg>`,
  jasmine:  `<svg viewBox="0 0 64 64" class="w-10 h-10 mx-auto"><polygon points="32,6 54,18 54,46 32,58 10,46 10,18" fill="#cbd5e1" stroke="#475569" stroke-width="4"/><rect x="24" y="24" width="16" height="16" fill="#64748b"/></svg>`,
  pryce:    `<svg viewBox="0 0 64 64" class="w-10 h-10 mx-auto"><polygon points="32,6 52,32 32,58 12,32" fill="#bae6fd" stroke="#0284c7" stroke-width="4"/><polygon points="32,16 42,32 32,48 22,32" fill="#e0f2fe"/></svg>`,
  clair:    `<svg viewBox="0 0 64 64" class="w-10 h-10 mx-auto"><path d="M32 6 L48 28 L40 56 L24 56 L16 28 Z" fill="#3b82f6" stroke="#1e3a8a" stroke-width="4"/><polygon points="32,16 40,30 32,46 24,30" fill="#93c5fd"/></svg>`,
  kanto_ribbon: `<svg viewBox="0 0 64 64" class="w-10 h-10 mx-auto"><polygon points="22,36 14,58 26,52 32,58 32,36" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/><polygon points="42,36 50,58 38,52 32,58 32,36" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.5"/><circle cx="32" cy="25" r="16" fill="#facc15" stroke="#92400e" stroke-width="3.5"/><circle cx="32" cy="25" r="10" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/><polygon points="32,17 34.5,22.5 40.5,23 36,27 37.2,33 32,30 26.8,33 28,27 23.5,23 29.5,22.5" fill="#dc2626"/></svg>`
};

const GYM_LEADER_SPRITES = {
  brock: 'https://play.pokemonshowdown.com/sprites/trainers/brock-lgpe.png',
  misty: 'https://play.pokemonshowdown.com/sprites/trainers/misty.png',
  surge: 'https://play.pokemonshowdown.com/sprites/trainers/ltsurge.png',
  erika: 'https://play.pokemonshowdown.com/sprites/trainers/erika.png',
  koga: 'https://play.pokemonshowdown.com/sprites/trainers/koga.png',
  sabrina: 'https://play.pokemonshowdown.com/sprites/trainers/sabrina.png',
  blaine: 'https://play.pokemonshowdown.com/sprites/trainers/blaine.png',
  giovanni: 'https://play.pokemonshowdown.com/sprites/trainers/giovanni.png',
  lorelei: 'https://play.pokemonshowdown.com/sprites/trainers/lorelei-gen3.png',
  bruno: 'https://play.pokemonshowdown.com/sprites/trainers/bruno.png',
  agatha: 'https://play.pokemonshowdown.com/sprites/trainers/agatha-lgpe.png',
  lance_e4: 'https://play.pokemonshowdown.com/sprites/trainers/lance.png',
  blue: 'https://play.pokemonshowdown.com/sprites/trainers/blue.png',
  falkner: 'https://play.pokemonshowdown.com/sprites/trainers/falkner.png',
  bugsy: 'https://play.pokemonshowdown.com/sprites/trainers/bugsy.png',
  whitney: 'https://play.pokemonshowdown.com/sprites/trainers/whitney.png',
  morty: 'https://play.pokemonshowdown.com/sprites/trainers/morty.png',
  chuck: 'https://play.pokemonshowdown.com/sprites/trainers/chuck.png',
  jasmine: 'https://play.pokemonshowdown.com/sprites/trainers/jasmine.png',
  pryce: 'https://play.pokemonshowdown.com/sprites/trainers/pryce.png',
  clair: 'https://play.pokemonshowdown.com/sprites/trainers/clair.png',
  will: 'https://play.pokemonshowdown.com/sprites/trainers/will.png',
  koga_e4: 'https://play.pokemonshowdown.com/sprites/trainers/koga.png',
  bruno_johto: 'https://play.pokemonshowdown.com/sprites/trainers/bruno.png',
  karen: 'https://play.pokemonshowdown.com/sprites/trainers/karen.png',
  lance: 'https://play.pokemonshowdown.com/sprites/trainers/lance.png',
  red: 'https://play.pokemonshowdown.com/sprites/trainers/red.png'
};

const INDIGO_PLATEAU_IMG = 'https://pokemath-git.github.io/images/Indigo_Plateau.webp';
const CERULEAN_CAVE_IMG = 'https://pokemath-git.github.io/images/Cerulean_Cave.webp';
const MT_SILVER_IMG = 'https://pokemath-git.github.io/images/Mt_Silver.webp';
const ENDING_IMG = 'https://pokemath-git.github.io/images/ending.webp';
const POWER_PLANT_IMG = 'https://pokemath-git.github.io/images/powerplant.webp';
const SEAFOAM_ISLANDS_IMG = 'https://pokemath-git.github.io/images/Seafoam_Islands.webp';
