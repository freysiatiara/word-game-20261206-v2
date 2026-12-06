// The word list Letterfall validates against: common English words, 3-7
// letters, hand-curated. The spawner drops letters of real words from this
// list, so a valid word is always buildable from the rain.
export const WORDS = [
"CAT","DOG","SUN","MOON","STAR","RAIN","WIND","FIRE","WATER","EARTH",
"SEA","SKY","TREE","LEAF","FLOWER","BIRD","FISH","WOLF","BEAR","LION",
"APPLE","BREAD","HONEY","SUGAR","SALT","CAKE","SOUP","RICE","BEAN","CORN",
"HOUSE","DOOR","WINDOW","TABLE","CHAIR","BRIDGE","TOWER","CASTLE","ROAD","PATH",
"BOOK","PAGE","STORY","WORD","LETTER","SONG","MUSIC","DANCE","GAME","PLAY",
"TIME","DAY","NIGHT","WEEK","MONTH","YEAR","MORNING","EVENING","SPRING","WINTER",
"HAPPY","BRAVE","QUICK","SMART","KIND","CALM","WILD","FREE","TRUE","GOOD",
"RUN","JUMP","SWIM","CLIMB","DANCE","SING","READ","WRITE","DRAW","BUILD",
"GREEN","BLUE","RED","GOLD","SILVER","BLACK","WHITE","PURPLE","ORANGE","PINK",
"STONE","RIVER","OCEAN","MOUNTAIN","FOREST","DESERT","ISLAND","VALLEY","CLOUD","STORM",
"HEART","MIND","DREAM","HOPE","LOVE","PEACE","JOY","LUCK","MAGIC","POWER",
"KING","QUEEN","KNIGHT","DRAGON","WIZARD","PIRATE","HERO","ANGEL","GHOST","GIANT",
"SHIP","BOAT","TRAIN","PLANE","HORSE","WHEEL","KEY","LOCK","BELL","DRUM",
"LIGHT","SHADOW","THUNDER","LIGHTNING","RAINBOW","SNOW","ICE","FROST","FLAME","EMBER",
"GARDEN","MARKET","SCHOOL","FARM","TOWN","CITY","VILLAGE","BRIDGE","CASTLE","TEMPLE",
"CLOUD","BREEZE","MEADOW","PRAIRIE","JUNGLE","CANYON","GLACIER","VOLCANO","LAGOON","REEF",
"BANANA","ORANGE","GRAPE","LEMON","PEACH","MELON","BERRY","CHERRY","MANGO","PLUM",
"PIANO","GUITAR","VIOLIN","TRUMPET","DRUM","FLUTE","HARP","BANJO","CELLO","HORN",
"DOCTOR","TEACHER","FARMER","BAKER","SINGER","WRITER","PAINTER","SOLDIER","PILOT","CHEF",
];
export const WORD_SET = new Set(WORDS);
/** True when w (case-insensitive) is a valid bankable word: 3+ letters, in the list. */
export function isWord(w) {
  const u = String(w).toUpperCase();
  return u.length >= 3 && WORD_SET.has(u);
}
/**
 * With one wildcard tile, find a real word the tray can stand for.
 * Tries A-Z in the wildcard slot (first slot holding '★'), returns the word
 * or null. All candidates have the same length, so first alphabetical hit wins.
 */
export function wordWithWildcard(tiles) {
  const slot = tiles.indexOf("★");
  if (slot === -1) return null;
  for (let c = 65; c <= 90; c += 1) {
    const cand = tiles.slice();
    cand[slot] = String.fromCharCode(c);
    const w = cand.join("");
    if (isWord(w)) return w;
  }
  return null;
}
/** A random word of 3-6 letters to seed a rain wave. */
export function pickWaveWord(rng) {
  const pool = WORDS.filter((w) => w.length >= 3 && w.length <= 6);
  return pool[Math.floor(rng() * pool.length)];
}
