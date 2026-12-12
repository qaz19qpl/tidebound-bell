// main.js — the run itself: title, tower map, battles, drafts, shops, rests,
// strange rooms, and the bell at the top. Owns all state; render.js draws,
// combat.js fights, cards/enemies/map/relics hold the content.
import { STARTER_DECK, makeCard, rollRewardChoices, rollRewardCard, cardDef } from './cards.js';
import { encounterFor, spawnEnemy } from './enemies.js';
import { generateTowerMap, findNode } from './map.js';
import { RELIC_LIBRARY, rollRelic } from './relics.js';
import { createCombat, playCard, endPlayerTurn, cardNeedsTarget } from './combat.js';
import { el, heroElement, enemyElement, cardElement, relicRow, mapElement, mapLegend, floatNumber } from './render.js';
import { sfx } from './audio.js';

const screen = document.getElementById('screen');
const overlay = document.getElementById('overlay');
const toastBox = document.getElementById('toast');

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let run = null;
let combat = null;
let selectedCard = -1;
let busy = false;

function newRun(seed) {
  const rng = mulberry32(seed);
  run = {
    seed, rng, floor: 0, gold: 60, kills: 0, battlesWon: 0,
    hero: { hp: 72, maxHp: 72, block: 0, strength: 0, weak: 0, vuln: 0, ember: 0 },
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], map: generateTowerMap(rng), currentNode: null, pendingNode: null,
  };
  combat = null;
  selectedCard = -1;
  updateTopbar();
  showTitle();
}

function updateTopbar() {
  document.getElementById('run-stats').innerHTML =
    `<span class="hp">❤ <b>${Math.max(0, run.hero.hp)}/${run.hero.maxHp}</b></span>` +
    `<span class="gold">🪙 <b>${run.gold}</b> gold</span>` +
    `<span>🏰 Floor <b>${run.currentNode ? findNode(run.map, run.currentNode).floor + 1 : 1}/9</b></span>` +
    `<span>🌱 Seed <b>${run.seed}</b></span>`;
  document.getElementById('deck-count').textContent = run.deck.length;
}

function toast(text) {
  toastBox.textContent = text;
  toastBox.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { toastBox.hidden = true; }, 2400);
}

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

// ---------------- title ----------------
function showTitle() {
  screen.innerHTML = '';
  const pad = el('div', 'screen-pad center-col');
  pad.style.justifyContent = 'center';
  pad.innerHTML = `
    <div style="font-size:92px;filter:drop-shadow(0 14px 26px rgba(0,0,0,.7))">🔔</div>
    <h1 class="title">TIDEBOUND BELL</h1>
    <p class="subtitle">The tower drowned. The bell did not stop. Climb nine flooded floors,
      build a deck of tide and ember, read every enemy's intent — and silence the Bellmother.</p>`;
  const start = el('button', 'big-btn', '⚔ &nbsp;BEGIN THE CLIMB');
  start.addEventListener('click', () => { sfx.bell(); showMap(); });
  const help = el('button', 'ghost-btn', 'How to play (H)');
  help.addEventListener('click', showHelp);
  pad.append(start, help);
  screen.append(pad);
}

// ---------------- map ----------------
function showMap() {
  combat = null;
  updateTopbar();
  screen.innerHTML = '';
  const pad = el('div', 'screen-pad');
  pad.style.paddingTop = '10px';
  const head = el('div', 'center-col');
  head.innerHTML = `<h1 class="title" style="font-size:32px">THE SUNKEN TOWER</h1>
    <p class="subtitle" style="font-size:16px">${run.currentNode
      ? 'Choose your next room — the glowing roads are open to you.'
      : 'Pick a door at the waterline. Every road ends at the bell.'}</p>`;
  pad.append(head, mapElement(run, enterRoom), mapLegend());
  screen.append(pad);
}

function enterRoom(node) {
  run.pendingNode = node;
  run.floor = node.floor;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') startBattle(node);
  else if (node.kind === 'rest') showRest(node);
  else if (node.kind === 'shop') showShop(node);
  else if (node.kind === 'treasure') showTreasure(node);
  else showEvent(node);
}

function finishRoom() {
  const node = run.pendingNode;
  if (node) { node.done = true; run.currentNode = node.id; }
  run.pendingNode = null;
  updateTopbar();
  showMap();
}

// ---------------- battle ----------------
function startBattle(node) {
  const ids = encounterFor(node.floor, node.kind, run.rng);
  const enemies = ids.map((id) => spawnEnemy(id, node.floor, run.rng));
  combat = createCombat(run, enemies, run.rng);
  selectedCard = -1;
  sfx.bell();
  renderBattle();
}

function renderBattle(events = []) {
  updateTopbar();
  screen.innerHTML = '';
  const battle = el('div');
  battle.id = 'battle';
  const arena = el('div');
  arena.id = 'arena';
  arena.append(relicRow(run));
  const log = el('div', '', combat.log);
  log.id = 'battle-log';
  arena.append(log);
  const heroZone = el('div');
  heroZone.id = 'hero-zone';
  heroZone.append(heroElement(run));
  arena.append(heroZone);
  const enemyZone = el('div');
  enemyZone.id = 'enemy-zone';
  const alive = combat.enemies.filter((e) => e.hp > 0);
  combat.enemies.forEach((enemy, index) => {
    if (enemy.hp <= 0) return;
    const node = enemyElement(enemy, selectedCard >= 0);
    node.dataset.index = index;
    node.addEventListener('click', () => {
      if (selectedCard >= 0) attemptPlay(selectedCard, enemy);
    });
    enemyZone.append(node);
  });
  arena.append(enemyZone);
  battle.append(arena);

  const handZone = el('div');
  handZone.id = 'hand-zone';
  const orb = el('div', combat.energy === 0 ? 'spent' : '',
    `<div><div class="e-num">${combat.energy}/3</div><div class="e-lab">⚡ ENERGY</div></div>`);
  orb.id = 'energy-orb';
  handZone.append(orb);
  const drawPile = pileElement('draw-pile', combat.drawPile.length, 'DRAW PILE', () => showPile('Draw pile', combat.drawPile));
  const discardPile = pileElement('discard-pile', combat.discardPile.length, 'DISCARD', () => showPile('Discard pile', combat.discardPile));
  const exhaustPile = pileElement('exhaust-pile', combat.exhaustPile.length, 'EXHAUST', () => showPile('Exhausted', combat.exhaustPile));
  handZone.append(drawPile, discardPile, exhaustPile);
  const endBtn = el('button', '', `END TURN ⏭<br><small style="font-size:12px">key E · ${alive.length} foe${alive.length === 1 ? '' : 's'} act next</small>`);
  endBtn.id = 'end-turn';
  endBtn.disabled = busy || combat.over;
  endBtn.addEventListener('click', doEndTurn);
  handZone.append(endBtn);
  const hand = el('div');
  hand.id = 'hand';
  const mid = (combat.hand.length - 1) / 2;
  combat.hand.forEach((instance, index) => {
    const def = cardDef(instance);
    const card = cardElement(instance, {
      unplayable: def.cost > combat.energy,
      selected: index === selectedCard,
      rotation: (index - mid) * 3.2,
      keyHint: index + 1,
    });
    card.addEventListener('click', () => onCardClicked(index));
    hand.append(card);
  });
  handZone.append(hand);
  battle.append(handZone);
  screen.append(battle);
  showEvents(events);
}

function pileElement(id, count, label, onClick) {
  const node = el('div', 'pile', `<div><div class="p-num">${count}</div><div class="p-lab">🂠 ${label}</div></div>`);
  node.id = id;
  node.title = `${label}: ${count} cards — click to look`;
  node.addEventListener('click', onClick);
  return node;
}

function showEvents(events) {
  for (const event of events) {
    if (event.kind === 'damage' || event.kind === 'burn') {
      const index = combat.enemies.indexOf(event.target);
      const host = screen.querySelector(`.fighter[data-index="${index}"]`);
      if (host) {
        host.classList.add('hit');
        floatNumber(host, event.amount > 0 ? `-${event.amount}` : '🛡 blocked',
          event.kind === 'burn' ? '#ff9a4d' : '#ff5a5e');
      }
      if (event.kind === 'burn') sfx.burn(); else sfx.hit();
    } else if (event.kind === 'heroDamage' && event.amount > 0) {
      const host = document.getElementById('hero-fighter');
      if (host) { host.classList.add('hit'); floatNumber(host, `-${event.amount}`, '#ff5a5e'); }
      sfx.hurt();
    } else if (event.kind === 'block') {
      const host = document.getElementById('hero-fighter');
      if (host) floatNumber(host, `🛡 +${event.amount}`, '#8fd8ff');
      sfx.block();
    }
  }
}

function onCardClicked(index) {
  if (busy || combat.over) return;
  const instance = combat.hand[index];
  const def = cardDef(instance);
  if (def.cost > combat.energy) { toast(`Not enough energy — ${def.name} costs ${def.cost}⚡`); return; }
  if (cardNeedsTarget(instance)) {
    const alive = combat.enemies.filter((e) => e.hp > 0);
    if (alive.length === 1) { attemptPlay(index, alive[0]); return; }
    selectedCard = selectedCard === index ? -1 : index;
    if (selectedCard >= 0) toast(`Choose a target for ${def.name} — click an enemy`);
    renderBattle();
    return;
  }
  attemptPlay(index, null);
}

function attemptPlay(index, target) {
  const events = playCard(run, combat, index, target);
  if (!events.length) return;
  selectedCard = -1;
  sfx.card();
  renderBattle(events);
  if (combat.over) setTimeout(afterBattle, 900);
}

function doEndTurn() {
  if (busy || combat.over) return;
  busy = true;
  selectedCard = -1;
  const events = endPlayerTurn(run, combat);
  renderBattle(events);
  setTimeout(() => {
    busy = false;
    if (combat.over) afterBattle();
    else renderBattle();
  }, 650);
}

function afterBattle() {
  const node = run.pendingNode;
  if (!combat.won) { showEnd(false); return; }
  run.battlesWon += 1;
  run.kills += combat.enemies.length;
  if (run.relics.includes('heartwood')) run.hero.hp = Math.min(run.hero.maxHp, run.hero.hp + 4);
  if (node.kind === 'boss') { showEnd(true); return; }
  const gold = (node.kind === 'elite' ? 38 : 16) + Math.floor(run.rng() * 12)
    + (run.relics.includes('coinpurse') ? 8 : 0);
  run.gold += gold;
  const relic = node.kind === 'elite' ? rollRelic(run.rng, run.relics) : null;
  if (relic) grantRelic(relic);
  showReward(node, gold, relic);
}

function grantRelic(id) {
  run.relics.push(id);
  if (id === 'heartwood') { run.hero.maxHp += 8; run.hero.hp += 8; }
}

// ---------------- reward draft ----------------
function showReward(node, gold, relic) {
  updateTopbar();
  sfx.coin();
  screen.innerHTML = '';
  const pad = el('div', 'screen-pad center-col');
  const luck = node.kind === 'elite' ? 2 : node.floor >= 5 ? 1 : 0;
  const choices = rollRewardChoices(run.rng, luck);
  pad.innerHTML = `<h1 class="title" style="font-size:38px">VICTORY — DRAFT A CARD</h1>
    <p class="subtitle">+${gold} 🪙 gold${relic ? ` · relic claimed: ${RELIC_LIBRARY[relic].icon} <b>${RELIC_LIBRARY[relic].name}</b> (${RELIC_LIBRARY[relic].text})` : ''}
    · your deck grows to ${run.deck.length + 1} cards — or skip and stay lean.</p>`;
  const row = el('div', 'choice-row');
  choices.forEach((id, i) => {
    const instance = makeCard(id);
    const card = cardElement(instance, { keyHint: i + 1 });
    card.addEventListener('click', () => {
      run.deck.push(instance);
      toast(`${cardDef(instance).name} added to your deck (${run.deck.length} cards)`);
      finishRoom();
    });
    row.append(card);
  });
  pad.append(row);
  const skip = el('button', 'ghost-btn', 'Skip — take only the gold');
  skip.addEventListener('click', finishRoom);
  pad.append(skip);
  screen.append(pad);
}

// ---------------- rest / shop / treasure / event ----------------
function showRest(node) {
  screen.innerHTML = '';
  const pad = el('div', 'screen-pad center-col');
  pad.style.justifyContent = 'center';
  const heal = Math.floor(run.hero.maxHp * 0.3);
  pad.innerHTML = `<div class="event-art">🛏️</div>
    <h1 class="title" style="font-size:36px">A DRY LANDING</h1>
    <p class="event-text">A bunk above the waterline, a kettle still warm. Rest, or hone a card by lantern-light.</p>`;
  const row = el('div', 'choice-row');
  const restBtn = el('button', 'big-btn', `💤 Rest — heal ${heal} HP`);
  restBtn.addEventListener('click', () => {
    run.hero.hp = Math.min(run.hero.maxHp, run.hero.hp + heal);
    toast(`You wake steadier: ${run.hero.hp}/${run.hero.maxHp} HP`);
    finishRoom();
  });
  const smithBtn = el('button', 'big-btn', '🔨 Upgrade a card');
  smithBtn.addEventListener('click', () => pickCardToUpgrade());
  row.append(restBtn, smithBtn);
  pad.append(row);
  screen.append(pad);
}

function pickCardToUpgrade() {
  const candidates = run.deck.filter((c) => !c.upgraded);
  if (!candidates.length) { toast('Every card is already upgraded'); return; }
  screen.innerHTML = '';
  const pad = el('div', 'screen-pad center-col');
  pad.innerHTML = `<h1 class="title" style="font-size:34px">CHOOSE A CARD TO UPGRADE</h1>
    <p class="subtitle">Upgrades are permanent for this run.</p>`;
  const grid = el('div', 'deck-grid');
  candidates.forEach((instance) => {
    const card = cardElement(instance);
    card.classList.add('pickable');
    card.addEventListener('click', () => {
      instance.upgraded = true;
      toast(`${cardDef(instance).name} — upgraded for good`);
      finishRoom();
    });
    grid.append(card);
  });
  pad.append(grid);
  screen.append(pad);
}

function showShop(node) {
  screen.innerHTML = '';
  const pad = el('div', 'screen-pad center-col');
  pad.innerHTML = `<h1 class="title" style="font-size:36px">🪙 THE TIDE-MERCHANT</h1>
    <p class="subtitle">“Coin sinks, keeper. Spend it before the water does.” You carry <b>${run.gold}</b> gold.</p>`;
  const row = el('div', 'choice-row');
  const stock = [0, 1, 2].map(() => makeCard(rollRewardCard(run.rng, 1)));
  stock.forEach((instance) => {
    const def = cardDef(instance);
    const price = def.rarity === 'rare' ? 150 : def.rarity === 'uncommon' ? 95 : 55;
    const cell = el('div', 'shop-item');
    cell.append(cardElement(instance));
    const buy = el('button', 'ghost-btn', `Buy — ${price} 🪙`);
    buy.addEventListener('click', () => {
      if (run.gold < price) { toast('Not enough gold'); return; }
      run.gold -= price;
      run.deck.push(instance);
      cell.classList.add('sold');
      sfx.coin();
      updateTopbar();
      toast(`${def.name} joins your deck`);
    });
    cell.append(el('div', 'price', `${price} 🪙`), buy);
    row.append(cell);
  });
  const relic = rollRelic(run.rng, run.relics);
  if (relic) {
    const cell = el('div', 'shop-item panel center-col');
    cell.style.width = '176px';
    cell.innerHTML = `<div style="font-size:64px">${RELIC_LIBRARY[relic].icon}</div>
      <b>${RELIC_LIBRARY[relic].name}</b><p style="color:var(--dim)">${RELIC_LIBRARY[relic].text}</p>`;
    const buy = el('button', 'ghost-btn', 'Buy — 140 🪙');
    buy.addEventListener('click', () => {
      if (run.gold < 140) { toast('Not enough gold'); return; }
      run.gold -= 140;
      grantRelic(relic);
      cell.classList.add('sold');
      sfx.coin();
      updateTopbar();
    });
    cell.append(el('div', 'price', '140 🪙'), buy);
    row.append(cell);
  }
  pad.append(row);
  const leave = el('button', 'big-btn', 'Leave the shop →');
  leave.addEventListener('click', finishRoom);
  pad.append(leave);
  screen.append(pad);
}

function showTreasure(node) {
  const relic = rollRelic(run.rng, run.relics);
  const gold = 30 + Math.floor(run.rng() * 25);
  run.gold += gold;
  if (relic) grantRelic(relic);
  sfx.coin();
  screen.innerHTML = '';
  const pad = el('div', 'screen-pad center-col');
  pad.style.justifyContent = 'center';
  pad.innerHTML = `<div class="event-art">🧰</div>
    <h1 class="title" style="font-size:36px">A WATERPROOF CHEST</h1>
    <p class="event-text">Inside: <b>${gold} 🪙 gold</b>${relic
      ? ` and the ${RELIC_LIBRARY[relic].icon} <b>${RELIC_LIBRARY[relic].name}</b> — ${RELIC_LIBRARY[relic].text}`
      : ', and a smell of tar'}.</p>`;
  const go = el('button', 'big-btn', 'Pocket it and climb →');
  go.addEventListener('click', finishRoom);
  pad.append(go);
  screen.append(pad);
  updateTopbar();
}

const EVENTS = [
  { art: '🪞', title: 'THE MIRROR POOL', text: 'Your reflection is ringing a bell you cannot hear. It offers a trade.',
    choices: [
      { label: 'Trade 8 HP for a rare card', act: () => { run.hero.hp -= 8; run.deck.push(makeCard(rollRewardCard(run.rng, 6))); return 'The reflection nods. A card surfaces.'; } },
      { label: 'Walk away dry', act: () => 'Some trades are traps. This one might have been.' },
    ] },
  { art: '🦀', title: 'A GENEROUS CRAB', text: 'A copper crab guards a purse. It clicks its claws in what might be Morse.',
    choices: [
      { label: 'Take 45 gold', act: () => { run.gold += 45; return 'The crab bows. Keeper’s honour.'; } },
      { label: 'Heal 12 HP instead', act: () => { run.hero.hp = Math.min(run.hero.maxHp, run.hero.hp + 12); return 'It shares its broth. Surprisingly good.'; } },
    ] },
  { art: '📜', title: 'THE LAST KEEPER’S LOG', text: '“Day 40. The bell rings itself now. I have hidden my best card in this page.”',
    choices: [
      { label: 'Take the hidden card', act: () => { run.deck.push(makeCard(rollRewardCard(run.rng, 3), true)); return 'An upgraded card, still warm.'; } },
      { label: 'Study: upgrade a random card', act: () => {
          const plain = run.deck.filter((c) => !c.upgraded);
          if (plain.length) plain[Math.floor(run.rng() * plain.length)].upgraded = true;
          return 'The log teaches you a sharper toll.';
        } },
    ] },
];

function showEvent(node) {
  const event = EVENTS[Math.floor(run.rng() * EVENTS.length)];
  screen.innerHTML = '';
  const pad = el('div', 'screen-pad center-col');
  pad.style.justifyContent = 'center';
  pad.innerHTML = `<div class="event-art">${event.art}</div>
    <h1 class="title" style="font-size:36px">${event.title}</h1>
    <p class="event-text">${event.text}</p>`;
  const row = el('div', 'choice-row');
  event.choices.forEach((choice) => {
    const btn = el('button', 'big-btn', choice.label);
    btn.style.fontSize = '17px';
    btn.addEventListener('click', () => {
      toast(choice.act());
      updateTopbar();
      if (run.hero.hp <= 0) showEnd(false);
      else finishRoom();
    });
    row.append(btn);
  });
  pad.append(row);
  screen.append(pad);
}

// ---------------- end of run ----------------
function showEnd(won) {
  if (won) sfx.win(); else sfx.lose();
  const node = run.pendingNode;
  if (node) { node.done = true; run.currentNode = node.id; }
  updateTopbar();
  screen.innerHTML = '';
  const pad = el('div', 'screen-pad center-col');
  pad.style.justifyContent = 'center';
  pad.innerHTML = `
    <div style="font-size:96px">${won ? '🌅' : '🌊'}</div>
    <h1 class="title">${won ? 'THE BELL FALLS SILENT' : 'THE TIDE TAKES YOU'}</h1>
    <p class="subtitle">${won
      ? 'Dawn over a quiet harbour. The tower keeps its rooms; you keep the silence.'
      : 'Somewhere above, a bell tolls once for the keeper. The next one is already climbing.'}</p>
    <div class="end-stats">
      <span><b>${run.battlesWon}</b>battles won</span>
      <span><b>${run.kills}</b>foes silenced</span>
      <span><b>${run.deck.length}</b>cards drafted</span>
      <span><b>${run.relics.length}</b>relics held</span>
      <span><b>${run.gold}</b>gold carried</span>
    </div>`;
  const again = el('button', 'big-btn', '↻ &nbsp;NEW RUN — NEW TOWER, NEW DECK');
  again.addEventListener('click', () => newRun(Math.floor(Math.random() * 900000) + 100000));
  pad.append(again);
  screen.append(pad);
}

// ---------------- overlays: deck, piles, map, help ----------------
function openOverlay(title, bodyNode) {
  overlay.innerHTML = '';
  const head = el('div', 'center-col');
  head.innerHTML = `<h1 class="title" style="font-size:32px">${title}</h1>`;
  const close = el('button', 'ghost-btn', 'Close (Esc)');
  close.addEventListener('click', () => { overlay.hidden = true; });
  overlay.append(head, bodyNode, close);
  overlay.hidden = false;
}

function showDeck() {
  const grid = el('div', 'deck-grid');
  const sorted = [...run.deck].sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name));
  sorted.forEach((instance) => grid.append(cardElement(instance)));
  openOverlay(`YOUR DECK — ${run.deck.length} CARDS`, grid);
}

function showPile(title, pile) {
  const grid = el('div', 'deck-grid');
  if (!pile.length) grid.innerHTML = '<p class="subtitle">Empty.</p>';
  [...pile].sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name))
    .forEach((instance) => grid.append(cardElement(instance)));
  openOverlay(`${title.toUpperCase()} — ${pile.length}`, grid);
}

function showMapOverlay() {
  const holder = el('div');
  holder.style.width = '1180px';
  holder.append(mapElement(run, null), mapLegend());
  openOverlay('THE SUNKEN TOWER', holder);
}

function showHelp() {
  const cols = el('div', 'help-cols');
  cols.innerHTML = `
    <div class="panel"><h3>⚔ BATTLE</h3>
      Each turn: <b>3 ⚡ Energy</b>, draw <b>5</b> cards. Click a card (or press
      <kbd>1</kbd>–<kbd>9</kbd>); targeted cards then ask you to click an enemy.
      <kbd>E</kbd> ends the turn. Block fades at your next turn; <b>🔥 Ember</b>
      burns enemies when your turn ends and ticks down.</div>
    <div class="panel"><h3>👁 READ THE INTENT</h3>
      The badge over each enemy is its next move: <b>⚔ 12</b> hits for 12,
      <b>⚔ 4×3</b> hits thrice, <b>🛡</b> braces, <b>⬆</b> grows stronger,
      <b>🌀</b> hexes you. Block the big turns, race the quiet ones.
      Weak cuts damage by a quarter; Vulnerable adds half again.</div>
    <div class="panel"><h3>🗺 THE CLIMB</h3>
      Nine floors of branching rooms end at <b>🔔 the Bellmother</b>.
      Draft a card after every battle, take relics from elites and chests,
      rest to heal or upgrade, and spend gold before the tide does.
      <kbd>D</kbd> deck · <kbd>M</kbd> map · <kbd>H</kbd> help.</div>`;
  openOverlay('HOW TO PLAY', cols);
}

document.getElementById('btn-deck').addEventListener('click', showDeck);
document.getElementById('btn-map').addEventListener('click', showMapOverlay);
document.getElementById('btn-help').addEventListener('click', showHelp);
document.getElementById('btn-restart').addEventListener('click', () => {
  newRun(Math.floor(Math.random() * 900000) + 100000);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'escape') { overlay.hidden = true; selectedCard = -1; if (combat && !combat.over) renderBattle(); return; }
  if (!overlay.hidden) return;
  if (key === 'd') showDeck();
  else if (key === 'm') showMapOverlay();
  else if (key === 'h') showHelp();
  else if (combat && !combat.over && key === 'e') doEndTurn();
  else if (combat && !combat.over && /^[1-9]$/.test(key)) {
    const index = Number(key) - 1;
    if (index < combat.hand.length) onCardClicked(index);
  }
});

// ---------------- staged scenes for screenshots (?shot=…) ----------------
// Deterministic mid-run tableaus rendered by the game's own code, so the
// maker's screenshots show a real deck, hand, energy, intents and map.
function stageShot(kind) {
  newRun(424242);
  run.deck = ['toll', 'toll', 'brace', 'brace', 'emberlash', 'tidecut', 'twinpeal', 'sandbag',
    'kindle', 'cinderstorm', 'oilskin', 'secondwind', 'bellhammer', 'emberheart', 'lantern', 'splash']
    .map((id) => makeCard(id, id === 'toll'));
  run.relics = ['brasskey', 'sparewick', 'tidepearl'];
  run.gold = 132;
  run.hero.hp = 54;
  updateTopbar();
  if (kind === 'map') {
    let node = run.map[0][1];
    for (let floor = 0; floor < 4; floor++) {
      node.done = true;
      run.currentNode = node.id;
      node = findNode(run.map, node.next[0]);
    }
    showMap();
    return;
  }
  if (kind === 'reward') {
    run.pendingNode = run.map[3][0];
    run.currentNode = run.map[3][0].id;
    showReward(run.map[3][0], 24, null);
    return;
  }
  const boss = kind === 'boss';
  const node = boss ? run.map[8][0] : run.map[4][0];
  run.pendingNode = node;
  run.currentNode = boss ? node.id : run.map[3][0].id;
  const enemies = boss
    ? [spawnEnemy('bellmother', 8, run.rng)]
    : [spawnEnemy('siren', 4, run.rng), spawnEnemy('barnacle', 4, run.rng)];
  combat = createCombat(run, enemies, run.rng);
  combat.hand = ['cinderstorm', 'tidecut', 'brace', 'kindle', 'twinpeal'].map((id) => makeCard(id));
  combat.drawPile = run.deck.slice(0, 8);
  combat.discardPile = run.deck.slice(8, 11);
  combat.energy = 3;
  run.hero.block = 11;
  if (boss) {
    enemies[0].hp = 96;
    enemies[0].ember = 6;
    enemies[0].vuln = 2;
    enemies[0].intent = { kind: 'attack', amount: 8, hits: 3 };
    combat.log = 'The Bellmother swings — ⚔ 8×3 when your turn ends. Ember is eating her bronze.';
  } else {
    enemies[0].ember = 4;
    enemies[0].intent = { kind: 'attack', amount: 11 };
    enemies[1].block = 9;
    enemies[1].vuln = 2;
    enemies[1].intent = { kind: 'attack', amount: 8, hits: 2 };
    combat.log = 'Turn 3 — the Fog Siren will strike for 11, the Brute twice for 8. Spend your 3⚡ well.';
  }
  renderBattle();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else newRun(Math.floor(Math.random() * 900000) + 100000);
