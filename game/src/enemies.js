// enemies.js — the drowned tower's tenants. Each enemy telegraphs its next
// move (its intent) from a small pattern, so the player plans around the hit
// instead of guessing: attack, defend, buff, or hex.
export const ENEMY_LIBRARY = {
  gull:      { name: 'Screech Gull', hp: [24, 30], art: 'gull',
               pattern: [{ kind: 'attack', amount: 6 }, { kind: 'attack', amount: 6, hits: 2 }, { kind: 'debuff', weak: 1 }] },
  crab:      { name: 'Copper Crab', hp: [34, 40], art: 'crab',
               pattern: [{ kind: 'defend', amount: 9 }, { kind: 'attack', amount: 9 }, { kind: 'attack', amount: 7 }] },
  acolyte:   { name: 'Drowned Acolyte', hp: [28, 34], art: 'acolyte',
               pattern: [{ kind: 'buff', strength: 2 }, { kind: 'attack', amount: 8 }, { kind: 'debuff', vuln: 1 }] },
  eel:       { name: 'Lantern Eel', hp: [26, 32], art: 'eel',
               pattern: [{ kind: 'attack', amount: 4, hits: 3 }, { kind: 'defend', amount: 6 }, { kind: 'attack', amount: 10 }] },
  barnacle:  { name: 'Barnacle Brute', hp: [48, 56], art: 'brute',
               pattern: [{ kind: 'attack', amount: 12 }, { kind: 'defend', amount: 12 }, { kind: 'attack', amount: 8, hits: 2 }] },
  siren:     { name: 'Fog Siren', hp: [32, 38], art: 'siren',
               pattern: [{ kind: 'debuff', weak: 2 }, { kind: 'attack', amount: 11 }, { kind: 'buff', strength: 2 }] },
  // elites guard the better drafts and drop relics
  warden:    { name: 'Rust Warden', hp: [82, 90], art: 'warden', elite: true,
               pattern: [{ kind: 'attack', amount: 14 }, { kind: 'defend', amount: 16 }, { kind: 'attack', amount: 7, hits: 3 }, { kind: 'buff', strength: 3 }] },
  kraken:    { name: 'Harbour Kraken', hp: [88, 96], art: 'kraken', elite: true,
               pattern: [{ kind: 'attack', amount: 6, hits: 3 }, { kind: 'debuff', vuln: 2 }, { kind: 'attack', amount: 17 }] },
  // the thing that rings the bell from inside
  bellmother:{ name: 'The Bellmother', hp: [150, 150], art: 'bellmother', boss: true,
               pattern: [{ kind: 'attack', amount: 15 }, { kind: 'debuff', weak: 2 }, { kind: 'attack', amount: 8, hits: 3 },
                         { kind: 'defend', amount: 20 }, { kind: 'buff', strength: 3 }, { kind: 'attack', amount: 21 }] },
};

// Which enemies share a room, by how deep into the tower the room sits.
export function encounterFor(floor, kind, rng) {
  if (kind === 'boss') return ['bellmother'];
  if (kind === 'elite') return [rng() < 0.5 ? 'warden' : 'kraken'];
  const early = [['gull'], ['crab'], ['gull', 'gull'], ['acolyte']];
  const mid = [['eel', 'gull'], ['barnacle'], ['siren', 'crab'], ['acolyte', 'eel'], ['crab', 'crab']];
  const late = [['siren', 'barnacle'], ['eel', 'eel', 'gull'], ['barnacle', 'acolyte'], ['siren', 'siren']];
  const table = floor <= 2 ? early : floor <= 5 ? mid : late;
  return table[Math.floor(rng() * table.length)];
}

export function spawnEnemy(id, floor, rng) {
  const def = ENEMY_LIBRARY[id];
  const span = def.hp[1] - def.hp[0];
  const hp = def.hp[0] + Math.floor(rng() * (span + 1)) + Math.max(0, floor - 3) * 2;
  return {
    id, name: def.name, art: def.art, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, strength: 0, weak: 0, vuln: 0, ember: 0,
    pattern: def.pattern, moveIndex: Math.floor(rng() * def.pattern.length),
    intent: null,
  };
}

// Roll the enemy's next telegraphed move. Patterns mostly advance in order,
// with a little jitter so a run never plays out quite the same twice.
export function rollIntent(enemy, rng) {
  if (rng() < 0.72) enemy.moveIndex = (enemy.moveIndex + 1) % enemy.pattern.length;
  else enemy.moveIndex = Math.floor(rng() * enemy.pattern.length);
  enemy.intent = { ...enemy.pattern[enemy.moveIndex] };
  return enemy.intent;
}

// The badge over an enemy's head: what it will do when the turn ends.
export function intentLabel(enemy) {
  const it = enemy.intent;
  if (!it) return '';
  if (it.kind === 'attack') {
    const per = Math.max(0, it.amount + enemy.strength);
    return it.hits > 1 ? `⚔ ${per}×${it.hits}` : `⚔ ${per}`;
  }
  if (it.kind === 'defend') return `🛡 ${it.amount}`;
  if (it.kind === 'buff') return `⬆ Strength +${it.strength}`;
  if (it.kind === 'debuff') return it.weak ? `🌀 Weak ${it.weak}` : `💔 Vulnerable ${it.vuln}`;
  return '?';
}

export function intentClass(enemy) {
  return enemy.intent ? enemy.intent.kind : '';
}
