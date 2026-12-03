# Blendsmith — makefun-wordgame-20261203

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/konservasilingkungan5-alt/makefun-wordgame-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/konservasilingkungan5-alt/makefun-wordgame-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Blendsmith** — a word game about making words. Two words walk into the forge; one word walks out.

## The twist

Every round shows two parent words and a clue. The player forges the one real word they melt into — a portmanteau. `SMOKE + FOG = SMOG`. `HUNGRY + ANGRY = HANGRY`. The forged word is painted in two colours, one per parent, so the player sees exactly how the words fused.

## Rules

- 10 words per game, 30 seconds each, 3 hearts.
- Type the blend (keyboard) or tap the letter tiles (mouse), Enter to forge it.
- A right answer pays 100 points + a speed bonus + a streak bonus. A wrong guess costs 10 points. A hint reveals one letter for 25 points (H key).
- Run out of time and you lose a heart — and the answer is shown, so you learn it.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Static files under `game/`, no build step, no network. Screenshots are staged with `?shot=cover|play|end&seed=N` (see `shots.json`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
