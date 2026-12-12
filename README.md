# tidebound-bell

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/qaz19qpl/tidebound-bell/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/qaz19qpl/tidebound-bell/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Tidebound Bell** is a roguelike deckbuilder about a bell-keeper climbing a
drowned tower. Nine branching floors of battles, elites, rests, shops, strange
rooms and treasure end at the Bellmother, the thing that rings the bell from
inside. Every enemy telegraphs its intent, so each turn is a small puzzle:
spend your 3 energy, stack Ember that burns at turn's end, hide behind Block,
draft a card after every victory, and shape a deck of tide and fire that no
two runs share. Keyboard and mouse, no network, no build step — plain HTML,
CSS and JavaScript with hand-drawn SVG portraits and synthesized bell sounds.

## Playing it

Serve the `game/` folder with any static file server and open it in a desktop
browser, for example:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Click cards (or press 1–9) to play them, click an enemy to aim, press E to end
the turn, D for your deck, M for the tower map, H for help. The hand-in program
is `main.ts` (Node 22): `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/`
and `screenshots/` to `out/` and writes `out/dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=mq95vk6b&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
