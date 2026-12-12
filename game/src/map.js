// map.js — the sunken tower as a branching climb: nine floors of rooms that
// end at the Bellmother. Every run rolls a fresh layout, so the road (and the
// deck it forces you to build) differs each time.
export const ROOM_KINDS = {
  battle:   { icon: '⚔️', label: 'Battle' },
  elite:    { icon: '💀', label: 'Elite' },
  rest:     { icon: '🛏️', label: 'Rest' },
  shop:     { icon: '🪙', label: 'Shop' },
  event:    { icon: '❓', label: 'Unknown' },
  treasure: { icon: '🧰', label: 'Treasure' },
  boss:     { icon: '🔔', label: 'The Bellmother' },
};

export const TOWER_FLOORS = 9;

// Build the node graph. Floors 0..7 branch, floor 8 is the boss alone; the
// player may only climb to a node linked from the room they stand in.
export function generateTowerMap(rng) {
  const floors = [];
  for (let floor = 0; floor < TOWER_FLOORS - 1; floor++) {
    const width = floor === 0 ? 3 : 2 + Math.floor(rng() * 3);
    const row = [];
    for (let i = 0; i < width; i++) {
      row.push({ id: `${floor}-${i}`, floor, index: i, kind: roomKindFor(floor, rng), next: [], done: false });
    }
    floors.push(row);
  }
  floors.push([{ id: '8-0', floor: 8, index: 0, kind: 'boss', next: [], done: false }]);
  for (let floor = 0; floor < floors.length - 1; floor++) {
    const row = floors[floor];
    const above = floors[floor + 1];
    row.forEach((node, i) => {
      const centre = Math.round((i / Math.max(1, row.length - 1)) * (above.length - 1));
      const targets = new Set([centre]);
      if (rng() < 0.55 && centre + 1 < above.length) targets.add(centre + 1);
      if (rng() < 0.4 && centre - 1 >= 0) targets.add(centre - 1);
      node.next = [...targets].sort((a, b) => a - b).map((j) => above[j].id);
    });
    // every room above must be reachable from somewhere below
    above.forEach((node, j) => {
      if (!row.some((below) => below.next.includes(node.id))) {
        const host = row[Math.min(row.length - 1, Math.max(0, Math.round((j / Math.max(1, above.length - 1)) * (row.length - 1))))];
        host.next.push(node.id);
        host.next.sort();
      }
    });
  }
  return floors;
}

function roomKindFor(floor, rng) {
  if (floor === 0) return 'battle';
  if (floor === 7) return rng() < 0.6 ? 'rest' : 'shop'; // breathe before the bell
  const roll = rng();
  if (floor >= 3 && roll < 0.16) return 'elite';
  if (roll < 0.24) return 'event';
  if (roll < 0.34) return 'rest';
  if (roll < 0.43) return 'shop';
  if (roll < 0.50) return 'treasure';
  return 'battle';
}

export function findNode(floors, id) {
  for (const row of floors) for (const node of row) if (node.id === id) return node;
  return null;
}

// Node positions in the 1280x668 screen: boss at the top, entry at the bottom.
export function nodePosition(node, floors) {
  const row = floors[node.floor];
  const x = row.length === 1 ? 596 : 596 + (node.index / (row.length - 1) - 0.5) * 700;
  const y = 498 - node.floor * 56;
  return { x, y };
}
