// relics.js — keepsakes pried from elites, chests and the shop. Each bends
// one rule of the run, so two decks built from the same cards still diverge.
export const RELIC_LIBRARY = {
  brasskey:   { name: 'Brass Key', icon: '🗝️', text: 'Start each battle with 6 Block.' },
  sparewick:  { name: 'Spare Wick', icon: '🕯️', text: 'Your first Attack each battle applies 3 Ember.' },
  tidepearl:  { name: 'Tide Pearl', icon: '🦪', text: 'Draw 1 extra card on the first turn of each battle.' },
  gullfeather:{ name: 'Gull Feather', icon: '🪶', text: 'Gain 1 extra Energy on the first turn of each battle.' },
  ironclapper:{ name: 'Iron Clapper', icon: '🔩', text: 'Attacks deal 1 extra damage.' },
  saltpouch:  { name: 'Salt Pouch', icon: '🧂', text: 'Enemies start each battle with 1 Weak.' },
  heartwood:  { name: 'Heartwood Charm', icon: '🌿', text: 'Heal 4 HP after each battle. +8 Max HP now.' },
  coinpurse:  { name: 'Coin Purse', icon: '👛', text: 'Battles pay 8 extra gold.' },
  foghorn:    { name: 'Foghorn', icon: '📯', text: 'Start each battle with 1 Strength.' },
  glassfloat: { name: 'Glass Float', icon: '🔮', text: 'Block you gain is increased by 2.' },
};

export function rollRelic(rng, owned) {
  const fresh = Object.keys(RELIC_LIBRARY).filter((id) => !owned.includes(id));
  if (!fresh.length) return null;
  return fresh[Math.floor(rng() * fresh.length)];
}
