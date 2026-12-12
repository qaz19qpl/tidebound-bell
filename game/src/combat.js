// combat.js — one battle, start to finish: energy, draw and discard piles,
// block, Ember that burns at turn's end, telegraphed enemy intents, and the
// powers that keep working while they sit in play. Rendering lives elsewhere;
// this module only moves numbers and reports what happened as events.
import { cardDef } from './cards.js';
import { rollIntent } from './enemies.js';

export function shuffled(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function createCombat(run, enemies, rng) {
  const combat = {
    rng, enemies, turn: 0, energy: 0, energyNext: 0,
    drawPile: shuffled(rng, run.deck), hand: [], discardPile: [], exhaustPile: [],
    powers: [], firstAttackDone: false, over: false, won: false, log: '',
  };
  run.hero.block = run.relics.includes('brasskey') ? 6 : 0;
  run.hero.strength = run.relics.includes('foghorn') ? 1 : 0;
  run.hero.weak = 0;
  run.hero.vuln = 0;
  if (run.relics.includes('saltpouch')) enemies.forEach((e) => { e.weak += 1; });
  enemies.forEach((e) => rollIntent(e, rng));
  startPlayerTurn(run, combat, true);
  return combat;
}

export function startPlayerTurn(run, combat, first = false) {
  combat.turn += 1;
  run.hero.block = first ? run.hero.block : 0;
  combat.energy = 3 + combat.energyNext + (first && run.relics.includes('gullfeather') ? 1 : 0);
  combat.energyNext = 0;
  for (const power of combat.powers) {
    if (power.kind === 'tideWard') gainBlock(run, combat, power.amount);
    if (power.kind === 'emberHeart') combat.enemies.forEach((e) => { if (e.hp > 0) e.ember += power.amount; });
  }
  drawCards(combat, 5 + (first && run.relics.includes('tidepearl') ? 1 : 0));
  combat.log = first ? 'The tower stirs. Read their intents, then ring.' : `Turn ${combat.turn} — the bell swings back to you.`;
}

export function drawCards(combat, count) {
  for (let i = 0; i < count; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = shuffled(combat.rng, combat.discardPile);
      combat.discardPile = [];
    }
    if (combat.hand.length >= 10) return;
    combat.hand.push(combat.drawPile.pop());
  }
}

export function gainBlock(run, combat, amount) {
  const bonus = run.relics.includes('glassfloat') ? 2 : 0;
  run.hero.block += amount + bonus;
  return amount + bonus;
}

function damageEnemy(run, combat, enemy, raw, events) {
  let amount = raw + run.hero.strength + (run.relics.includes('ironclapper') ? 1 : 0);
  if (run.hero.weak > 0) amount = Math.floor(amount * 0.75);
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  enemy.hp -= amount - blocked;
  events.push({ kind: 'damage', target: enemy, amount: amount - blocked, blocked });
  if (enemy.hp <= 0) events.push({ kind: 'slain', target: enemy });
}

function damageHero(run, raw, events) {
  let amount = raw;
  if (run.hero.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(run.hero.block, amount);
  run.hero.block -= blocked;
  run.hero.hp -= amount - blocked;
  events.push({ kind: 'heroDamage', amount: amount - blocked, blocked });
}

// Play hand[handIndex] at target (an enemy, or null for untargeted cards).
// Returns the events the renderer turns into floating numbers and shakes.
export function playCard(run, combat, handIndex, target) {
  const instance = combat.hand[handIndex];
  if (!instance || combat.over) return [];
  const def = cardDef(instance);
  if (def.cost > combat.energy) return [];
  const fx = def.fx;
  const needsTarget = !fx.all && (fx.damage || fx.ember || fx.weak || fx.vuln || fx.damageFromBlock);
  const foe = needsTarget ? target : null;
  if (needsTarget && (!foe || foe.hp <= 0)) return [];
  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  const events = [{ kind: 'played', name: def.name }];
  const targets = fx.all ? combat.enemies.filter((e) => e.hp > 0) : foe ? [foe] : [];
  if (def.type === 'attack' && !combat.firstAttackDone) {
    combat.firstAttackDone = true;
    if (run.relics.includes('sparewick') && targets.length) targets[0].ember += 3;
  }
  const hits = fx.hits || 1;
  for (let h = 0; h < hits; h++) {
    for (const enemy of targets) {
      if (enemy.hp <= 0) continue;
      let raw = fx.damage || 0;
      if (fx.damageFromBlock) raw += run.hero.block;
      if (fx.bonusIfBlock && run.hero.block > 0) raw += fx.bonusIfBlock;
      if (raw > 0 || fx.damageFromBlock) damageEnemy(run, combat, enemy, raw, events);
    }
  }
  for (const enemy of targets) {
    if (enemy.hp <= 0) continue;
    if (fx.ember) enemy.ember += fx.ember;
    if (fx.weak) enemy.weak += fx.weak;
    if (fx.vuln) enemy.vuln += fx.vuln;
  }
  if (fx.doubleEmber) combat.enemies.forEach((e) => { e.ember *= 2; });
  if (fx.block) events.push({ kind: 'block', amount: gainBlock(run, combat, fx.block) });
  if (fx.strength) run.hero.strength += fx.strength;
  if (fx.energy) combat.energy += fx.energy;
  if (fx.energyNext) combat.energyNext += fx.energyNext;
  if (fx.draw) drawCards(combat, fx.draw);
  if (fx.power) {
    combat.powers.push({ kind: fx.power, amount: fx.powerAmt || (fx.power === 'tideWard' ? 4 : 2) });
    events.push({ kind: 'power', name: def.name });
  }
  if (def.type === 'attack' && combat.powers.some((p) => p.kind === 'ringing')) drawCards(combat, 1);
  if (def.type !== 'power') (fx.exhaust ? combat.exhaustPile : combat.discardPile).push(instance);
  combat.log = `You play ${def.name}.`;
  checkBattleEnd(run, combat, events);
  return events;
}

export function cardNeedsTarget(instance) {
  const fx = cardDef(instance).fx;
  return !fx.all && !!(fx.damage || fx.ember || fx.weak || fx.vuln || fx.damageFromBlock);
}

export function checkBattleEnd(run, combat, events = []) {
  if (combat.enemies.every((e) => e.hp <= 0)) {
    combat.over = true;
    combat.won = true;
    events.push({ kind: 'victory' });
  } else if (run.hero.hp <= 0) {
    combat.over = true;
    combat.won = false;
    events.push({ kind: 'defeat' });
  }
  return combat.over;
}

// End the player's turn: Ember burns, intents land, statuses tick down,
// a fresh hand is drawn. This is where reading the intents pays off.
export function endPlayerTurn(run, combat) {
  if (combat.over) return [];
  const events = [];
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.ember > 0) {
      enemy.hp -= enemy.ember;
      events.push({ kind: 'burn', target: enemy, amount: enemy.ember });
      enemy.ember = Math.max(0, enemy.ember - 1);
      if (enemy.hp <= 0) { events.push({ kind: 'slain', target: enemy }); continue; }
    }
    enemy.block = 0;
    const it = enemy.intent;
    if (it.kind === 'attack') {
      let per = it.amount + enemy.strength;
      if (enemy.weak > 0) per = Math.floor(per * 0.75);
      for (let h = 0; h < (it.hits || 1); h++) damageHero(run, Math.max(0, per), events);
      combat.log = `${enemy.name} strikes for ${per}${it.hits > 1 ? ` ×${it.hits}` : ''}.`;
    } else if (it.kind === 'defend') {
      enemy.block += it.amount;
      combat.log = `${enemy.name} braces behind ${it.amount} Block.`;
    } else if (it.kind === 'buff') {
      enemy.strength += it.strength;
      combat.log = `${enemy.name} swells with Strength.`;
    } else if (it.kind === 'debuff') {
      if (it.weak) run.hero.weak += it.weak;
      if (it.vuln) run.hero.vuln += it.vuln;
      combat.log = `${enemy.name} hexes you.`;
    }
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    rollIntent(enemy, combat.rng);
    if (run.hero.hp <= 0) break;
  }
  if (run.hero.weak > 0) run.hero.weak -= 1;
  if (run.hero.vuln > 0) run.hero.vuln -= 1;
  if (!checkBattleEnd(run, combat, events)) startPlayerTurn(run, combat);
  return events;
}
