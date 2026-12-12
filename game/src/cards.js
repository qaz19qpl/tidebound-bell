// cards.js — the card library: every card the bell-keeper can draft, and what
// playing it does. Effects are data; combat.js interprets them, so new cards
// are one entry here and combos come from stacking the same verbs.
export const CARD_LIBRARY = {
  // ---- starter deck ----
  toll:        { name: 'Toll the Bell', cost: 1, type: 'attack', rarity: 'starter', icon: '🔔',
                 text: 'Deal <b>6</b> damage.', fx: { damage: 6 }, up: { damage: 9 } },
  brace:       { name: 'Brace the Rope', cost: 1, type: 'skill', rarity: 'starter', icon: '🪢',
                 text: 'Gain <b>5</b> Block.', fx: { block: 5 }, up: { block: 8 } },
  // ---- common attacks ----
  emberlash:   { name: 'Ember Lash', cost: 1, type: 'attack', rarity: 'common', icon: '🔥',
                 text: 'Deal <b>5</b> damage. Apply <b>2</b> Ember.', fx: { damage: 5, ember: 2 }, up: { damage: 7, ember: 3 } },
  tidecut:     { name: 'Tidecut', cost: 1, type: 'attack', rarity: 'common', icon: '🌊',
                 text: 'Deal <b>7</b> damage. If you have Block, deal <b>4</b> more.', fx: { damage: 7, bonusIfBlock: 4 }, up: { damage: 9, bonusIfBlock: 6 } },
  twinpeal:    { name: 'Twin Peal', cost: 1, type: 'attack', rarity: 'common', icon: '🎐',
                 text: 'Deal <b>4</b> damage <b>twice</b>.', fx: { damage: 4, hits: 2 }, up: { damage: 5, hits: 2 } },
  undertow:    { name: 'Undertow', cost: 2, type: 'attack', rarity: 'common', icon: '🌀',
                 text: 'Deal <b>11</b> damage. Apply <b>1</b> Weak.', fx: { damage: 11, weak: 1 }, up: { damage: 14, weak: 2 } },
  splash:      { name: 'Breaking Wave', cost: 1, type: 'attack', rarity: 'common', icon: '💦',
                 text: 'Deal <b>5</b> damage to <b>ALL</b> enemies.', fx: { damage: 5, all: true }, up: { damage: 8, all: true } },
  // ---- common skills ----
  sandbag:     { name: 'Sandbag Wall', cost: 1, type: 'skill', rarity: 'common', icon: '🧱',
                 text: 'Gain <b>8</b> Block.', fx: { block: 8 }, up: { block: 11 } },
  secondwind:  { name: 'Second Wind', cost: 0, type: 'skill', rarity: 'common', icon: '🍃',
                 text: 'Draw <b>2</b> cards. Exhaust.', fx: { draw: 2, exhaust: true }, up: { draw: 3, exhaust: true } },
  lantern:     { name: 'Storm Lantern', cost: 0, type: 'skill', rarity: 'common', icon: '🏮',
                 text: 'Gain <b>1</b> Energy. Exhaust.', fx: { energy: 1, exhaust: true }, up: { energy: 2, exhaust: true } },
  oilskin:     { name: 'Oilskin Coat', cost: 1, type: 'skill', rarity: 'common', icon: '🧥',
                 text: 'Gain <b>6</b> Block. Draw <b>1</b> card.', fx: { block: 6, draw: 1 }, up: { block: 9, draw: 1 } },
  saltcircle:  { name: 'Salt Circle', cost: 1, type: 'skill', rarity: 'common', icon: '🧂',
                 text: 'Apply <b>2</b> Weak and <b>2</b> Vulnerable to <b>ALL</b> enemies.', fx: { weak: 2, vuln: 2, all: true }, up: { weak: 3, vuln: 3, all: true } },
  // ---- uncommon ----
  bellhammer:  { name: 'Bell Hammer', cost: 2, type: 'attack', rarity: 'uncommon', icon: '🔨',
                 text: 'Deal <b>16</b> damage. Apply <b>2</b> Vulnerable.', fx: { damage: 16, vuln: 2 }, up: { damage: 21, vuln: 2 } },
  cinderstorm: { name: 'Cinder Storm', cost: 2, type: 'attack', rarity: 'uncommon', icon: '🌋',
                 text: 'Deal <b>8</b> damage to <b>ALL</b> enemies. Apply <b>3</b> Ember to ALL.', fx: { damage: 8, ember: 3, all: true }, up: { damage: 11, ember: 4, all: true } },
  kindle:      { name: 'Kindle', cost: 1, type: 'skill', rarity: 'uncommon', icon: '🕯️',
                 text: 'Apply <b>5</b> Ember. Draw <b>1</b> card.', fx: { ember: 5, draw: 1 }, up: { ember: 8, draw: 1 } },
  riposte:     { name: 'Tide Riposte', cost: 1, type: 'attack', rarity: 'uncommon', icon: '🗡️',
                 text: 'Deal damage equal to your <b>Block</b>.', fx: { damageFromBlock: true }, up: { damageFromBlock: true, damage: 6 } },
  deepbreath:  { name: 'Deep Breath', cost: 1, type: 'skill', rarity: 'uncommon', icon: '🫧',
                 text: 'Gain <b>2</b> Energy next turn. Draw <b>1</b>.', fx: { energyNext: 2, draw: 1 }, up: { energyNext: 3, draw: 1 } },
  bulwark:     { name: 'Harbour Bulwark', cost: 2, type: 'skill', rarity: 'uncommon', icon: '⚓',
                 text: 'Gain <b>14</b> Block. Gain <b>1</b> Strength.', fx: { block: 14, strength: 1 }, up: { block: 18, strength: 1 } },
  galeforce:   { name: 'Gale Force', cost: 0, type: 'attack', rarity: 'uncommon', icon: '🌪️',
                 text: 'Deal <b>3</b> damage <b>3</b> times.', fx: { damage: 3, hits: 3 }, up: { damage: 4, hits: 3 } },
  // ---- powers: stay in play all battle ----
  emberheart:  { name: 'Ember Heart', cost: 1, type: 'power', rarity: 'uncommon', icon: '❤️‍🔥',
                 text: 'At the start of your turn, apply <b>2</b> Ember to <b>ALL</b> enemies.', fx: { power: 'emberHeart' }, up: { power: 'emberHeart', powerAmt: 3 } },
  tideward:    { name: 'Tide Ward', cost: 1, type: 'power', rarity: 'uncommon', icon: '🛡️',
                 text: 'At the start of your turn, gain <b>4</b> Block.', fx: { power: 'tideWard' }, up: { power: 'tideWard', powerAmt: 6 } },
  ringingears: { name: 'Ringing Ears', cost: 2, type: 'power', rarity: 'rare', icon: '👂',
                 text: 'Whenever you play an Attack, draw <b>1</b> card.', fx: { power: 'ringing' }, up: { power: 'ringing', costDelta: -1 } },
  // ---- rare finishers ----
  finaltoll:   { name: 'The Final Toll', cost: 3, type: 'attack', rarity: 'rare', icon: '⚰️',
                 text: 'Deal <b>28</b> damage. Exhaust.', fx: { damage: 28, exhaust: true }, up: { damage: 36, exhaust: true } },
  maelstrom:   { name: 'Maelstrom', cost: 2, type: 'attack', rarity: 'rare', icon: '🌊',
                 text: 'Deal <b>6</b> damage to <b>ALL</b> enemies <b>3</b> times.', fx: { damage: 6, hits: 3, all: true }, up: { damage: 8, hits: 3, all: true } },
  phoenixoil:  { name: 'Phoenix Oil', cost: 1, type: 'skill', rarity: 'rare', icon: '🧪',
                 text: 'Double the Ember on <b>ALL</b> enemies. Gain <b>1</b> Energy.', fx: { doubleEmber: true, energy: 1 }, up: { doubleEmber: true, energy: 2 } },
  calmeye:     { name: 'Eye of the Storm', cost: 1, type: 'skill', rarity: 'rare', icon: '👁️',
                 text: 'Draw <b>3</b> cards. Gain <b>1</b> Energy.', fx: { draw: 3, energy: 1 }, up: { draw: 4, energy: 1 } },
};

export const STARTER_DECK = [
  'toll', 'toll', 'toll', 'toll', 'toll',
  'brace', 'brace', 'brace', 'brace',
  'emberlash',
];

const RARITY_WEIGHTS = { common: 62, uncommon: 30, rare: 8 };

// One draftable card id, weighted by rarity; elite and boss drafts skew rarer.
export function rollRewardCard(rng, luck = 0) {
  const pool = Object.entries(CARD_LIBRARY).filter(([, c]) => c.rarity !== 'starter');
  let total = 0;
  const weights = pool.map(([, c]) => {
    let w = RARITY_WEIGHTS[c.rarity] || 10;
    if (c.rarity === 'rare') w += luck * 6;
    if (c.rarity === 'uncommon') w += luck * 4;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i][0];
  }
  return pool[pool.length - 1][0];
}

// Three distinct choices for a post-battle draft.
export function rollRewardChoices(rng, luck = 0) {
  const picks = new Set();
  while (picks.size < 3) picks.add(rollRewardCard(rng, luck));
  return [...picks];
}

// The effective card (upgraded cards merge their `up` numbers over the base).
export function cardDef(instance) {
  const base = CARD_LIBRARY[instance.id];
  if (!instance.upgraded || !base.up) return base;
  const fx = { ...base.fx, ...base.up };
  const cost = Math.max(0, base.cost + (base.up.costDelta || 0));
  return { ...base, fx, cost, name: base.name + '+' };
}

// Human-readable card text with upgraded numbers substituted where simple.
export function cardText(instance) {
  const def = cardDef(instance);
  if (!instance.upgraded) return def.text;
  const base = CARD_LIBRARY[instance.id];
  let text = base.text;
  for (const [key, value] of Object.entries(base.up || {})) {
    if (typeof value === 'number' && typeof base.fx[key] === 'number') {
      text = text.replace(`<b>${base.fx[key]}</b>`, `<b>${value}</b>`);
    }
  }
  return text;
}

export function makeCard(id, upgraded = false) {
  return { uid: Math.random().toString(36).slice(2, 9), id, upgraded };
}
