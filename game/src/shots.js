// The screenshot scenes behind ?shot=cover|play|end. Each one plays the real rules
// forward from a fresh game with a fixed seed, steered by a scripted player, so the
// frame is what a short game really looks like and the same seed always gives the
// same frame. No timers run in a scene: the engine is driven by direct calls.
import { nextRound, startGame, submitAnswer, tick, typeLetter, useHint } from './engine.js';

/** Type a whole word into the slots and forge it. */
function forgeWord(game, word) {
  for (const letter of word) typeLetter(game, letter);
  return submitAnswer(game);
}

/** Type a wrong word of the right length, so the round shows a miss first. */
function missWord(game) {
  const blend = game.current.blend;
  const wrong = blend.slice(0, -1) + (blend.endsWith('z') ? 'q' : 'z');
  for (const letter of wrong) typeLetter(game, letter);
  return submitAnswer(game);
}

/**
 * Set `game` to the named scene (cover, play or end; any other name is cover) and
 * return the state to draw. `draw` redraws the page after staging.
 */
export function stageShot(name, game, draw) {
  if (name !== 'play' && name !== 'end' && name !== 'forged') {
    game.screen = 'title';
    draw();
    return;
  }
  startGame(game);
  if (name === 'forged') {
    // One word forged cleanly, caught on the moment the two parents become one.
    forgeWord(game, game.current.blend);
    draw();
    return;
  }
  if (name === 'play') {
    // Two words forged cleanly, then a third round caught mid-thought: two letters
    // typed, one hint taken, eighteen seconds on the clock.
    forgeWord(game, game.current.blend);
    nextRound(game);
    forgeWord(game, game.current.blend);
    nextRound(game);
    const blend = game.current.blend;
    typeLetter(game, blend[0]);
    typeLetter(game, blend[1]);
    useHint(game);
    game.timeLeft = 18;
    game.feedback = `Hint: letter 3 is “${blend[2].toUpperCase()}” (−25)`;
    game.feedbackKind = 'hint';
    draw();
    return;
  }
  // End: a full game, mostly clean forges, one miss recovered, one heart lost to
  // the clock — a final score a real player could have earned.
  for (let round = 0; round < 10; round += 1) {
    if (game.over) break;
    if (round === 5) {
      missWord(game);
      forgeWord(game, game.current.blend);
    } else if (round === 8) {
      tick(game, 30);
    } else {
      forgeWord(game, game.current.blend);
    }
    if (game.screen === 'forged') nextRound(game);
    if (game.over) break;
  }
  draw();
}
