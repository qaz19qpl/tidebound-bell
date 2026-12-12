// render.js — turns run state into the page: fighter portraits with intent
// badges, the fanned hand, the tower map, and every choice screen. Pure
// presentation; main.js owns the state and the clicks.
import { cardDef, cardText } from './cards.js';
import { intentLabel, intentClass } from './enemies.js';
import { ROOM_KINDS, nodePosition } from './map.js';
import { RELIC_LIBRARY } from './relics.js';
import { portraitSvg } from './art.js';

export const el = (tag, className, html) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html !== undefined) node.innerHTML = html;
  return node;
};

export function statusChips(fighter) {
  const chips = [];
  if (fighter.ember > 0) chips.push(`<span class="status-chip st-ember">🔥 Ember ${fighter.ember}</span>`);
  if (fighter.weak > 0) chips.push(`<span class="status-chip st-weak">🌀 Weak ${fighter.weak}</span>`);
  if (fighter.vuln > 0) chips.push(`<span class="status-chip st-vuln">💔 Vuln ${fighter.vuln}</span>`);
  if (fighter.strength > 0) chips.push(`<span class="status-chip st-str">⬆ Str ${fighter.strength}</span>`);
  return chips.join('');
}

export function heroElement(run) {
  const hero = run.hero;
  const node = el('div', 'fighter bob');
  node.id = 'hero-fighter';
  node.innerHTML = `
    <div class="portrait">${portraitSvg('hero')}</div>
    ${hero.block > 0 ? `<div class="block-chip">🛡 ${hero.block}</div>` : ''}
    <div class="name">The Bell-Keeper</div>
    <div class="hpbar"><div class="fill hero" style="width:${Math.max(0, (hero.hp / hero.maxHp) * 100)}%"></div>
      <div class="num">❤ ${Math.max(0, hero.hp)} / ${hero.maxHp}</div></div>
    <div class="status-row">${statusChips(hero)}</div>`;
  return node;
}

export function enemyElement(enemy, targetable) {
  const node = el('div', `fighter bob${targetable ? ' targetable' : ''}`);
  node.dataset.enemy = enemy.name;
  node.innerHTML = `
    <div class="intent ${intentClass(enemy)}" title="Intent: what it does when your turn ends">${intentLabel(enemy)}</div>
    <div class="portrait">${portraitSvg(enemy.art)}</div>
    ${enemy.block > 0 ? `<div class="block-chip">🛡 ${enemy.block}</div>` : ''}
    <div class="name">${enemy.elite ? '💀 ' : ''}${enemy.name}</div>
    <div class="hpbar"><div class="fill" style="width:${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%"></div>
      <div class="num">❤ ${Math.max(0, enemy.hp)} / ${enemy.maxHp}</div></div>
    <div class="status-row">${statusChips(enemy)}</div>`;
  return node;
}

export function cardElement(instance, opts = {}) {
  const def = cardDef(instance);
  const node = el('div', `card ${def.type}${instance.upgraded ? ' upgraded' : ''}${opts.unplayable ? ' unplayable' : ''}${opts.selected ? ' selected' : ''}`);
  node.innerHTML = `
    <div class="cost">${def.cost}</div>
    <div class="cname">${def.name}</div>
    <div class="cart">${def.icon}</div>
    <div class="ctype">${def.type}</div>
    <div class="ctext">${cardText(instance)}</div>
    <div class="rarity">${def.rarity}${opts.keyHint ? ` · key ${opts.keyHint}` : ''}</div>`;
  if (opts.rotation) node.style.transform = `rotate(${opts.rotation}deg) translateY(${Math.abs(opts.rotation) * 2.2}px)`;
  return node;
}

export function relicRow(run) {
  const row = el('div');
  row.id = 'relic-row';
  for (const id of run.relics) {
    const relic = RELIC_LIBRARY[id];
    const chip = el('div', 'relic', relic.icon);
    chip.title = `${relic.name} — ${relic.text}`;
    row.append(chip);
  }
  return row;
}

// The whole tower on one screen: rooms, the roads between them, where you
// stand, and the bell waiting at the top. Available rooms glow.
export function mapElement(run, onPick) {
  const wrap = el('div');
  wrap.id = 'map-wrap';
  const lines = [];
  for (const row of run.map) {
    for (const node of row) {
      const from = nodePosition(node, run.map);
      for (const nextId of node.next) {
        const target = run.map.flat().find((n) => n.id === nextId);
        const to = nodePosition(target, run.map);
        const lit = run.currentNode === node.id && !target.done;
        lines.push(`<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}"
          stroke="${lit ? '#f2c14e' : 'rgba(185,172,147,.4)'}" stroke-width="${lit ? 4 : 2.5}" stroke-dasharray="7 6"/>`);
      }
    }
  }
  const svg = el('div');
  svg.innerHTML = `<svg id="map-svg" viewBox="0 0 1192 540" preserveAspectRatio="none">${lines.join('')}</svg>`;
  wrap.append(svg.firstChild);
  const available = availableNodes(run);
  for (const row of run.map) {
    for (const node of row) {
      const pos = nodePosition(node, run.map);
      const kind = ROOM_KINDS[node.kind];
      const classes = ['map-node'];
      if (node.kind === 'boss') classes.push('boss');
      if (node.done) classes.push('done');
      if (run.currentNode === node.id) classes.push('current');
      if (available.includes(node.id)) classes.push('available');
      const chip = el('div', classes.join(' '),
        `${node.done ? '✓' : kind.icon}${node.kind === 'boss' ? `<span class="nlab">${kind.label}</span>` : ''}`);
      chip.style.left = `${pos.x}px`;
      chip.style.top = `${pos.y}px`;
      chip.title = kind.label;
      if (available.includes(node.id) && onPick) chip.addEventListener('click', () => onPick(node));
      wrap.append(chip);
    }
  }
  return wrap;
}

export function availableNodes(run) {
  if (!run.currentNode) return run.map[0].map((n) => n.id);
  const here = run.map.flat().find((n) => n.id === run.currentNode);
  return here ? here.next.filter((id) => !run.map.flat().find((n) => n.id === id).done) : [];
}

export function mapLegend() {
  const legend = el('div');
  legend.id = 'map-legend';
  legend.innerHTML = Object.values(ROOM_KINDS).map((k) => `<span>${k.icon} ${k.label}</span>`).join('');
  return legend;
}

export function floatNumber(host, text, color) {
  const node = el('div', 'float-num', text);
  node.style.color = color;
  node.style.left = `${38 + Math.random() * 30}%`;
  node.style.top = '70px';
  host.append(node);
  setTimeout(() => node.remove(), 1050);
}
