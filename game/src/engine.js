// The forge itself: the rules of Blendsmith, with no DOM in it, so the screenshot
// scenes can drive it headlessly and the page only renders what it says.
import { BLENDS } from './words.js';
import { makeRandom, shuffled } from './random.js';

export const ROUNDS_PER_GAME = 10;
export const ROUND_SECONDS = 30;
export const MAX_HEARTS = 3;
export const HINT_COST = 25;
export const WRONG_COST = 10;
export const BASE_POINTS = 100;
export const STREAK_BONUS = 10;

/**
 * A fresh game. `seed` picks the ten blends; a person playing gets a clock seed, a
 * screenshot scene passes its own, so the same seed always forges the same game.
 */
export function newGame(seed) {
  const random = makeRandom(seed);
  const picks = shuffled(BLENDS, random).slice(0, ROUNDS_PER_GAME);
  return {
    seed,
    screen: 'title',
    round: 0,
    picks,
    current: null,
    slots: [],
    hearts: MAX_HEARTS,
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    firstTry: 0,
    attempts: 0,
    timeLeft: ROUND_SECONDS,
    feedback: '',
    feedbackKind: '',
    lastGain: 0,
    over: false,
    won: false,
  };
}

/** Deal the next round's blend, or end the game when the ten are done. */
export function startRound(game) {
  if (game.round >= ROUNDS_PER_GAME) {
    endGame(game);
    return;
  }
  game.current = game.picks[game.round];
  game.round += 1;
  // One slot per letter of the blend: a slot holds a typed letter, a hinted letter,
  // or nothing yet. Hints and typing share the slots, so they can never drift apart.
  game.slots = new Array(game.current.blend.length).fill(null);
  game.attempts = 0;
  game.timeLeft = ROUND_SECONDS;
  game.feedback = '';
  game.feedbackKind = '';
  game.lastGain = 0;
  game.screen = 'play';
}

/** Begin a game from the title screen. */
export function startGame(game) {
  game.screen = 'play';
  game.round = 0;
  game.hearts = MAX_HEARTS;
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.solved = 0;
  game.firstTry = 0;
  startRound(game);
}

/** One letter the player typed, into the first empty slot. False when full. */
export function typeLetter(game, letter) {
  if (game.screen !== 'play' || game.over) return false;
  for (let i = 0; i < game.slots.length; i += 1) {
    if (game.slots[i] === null) {
      game.slots[i] = { ch: letter, hint: false };
      return true;
    }
  }
  return false;
}

/** Take the last typed letter back (a hinted letter stays put). */
export function backspace(game) {
  if (game.screen !== 'play' || game.over) return;
  for (let i = game.slots.length - 1; i >= 0; i -= 1) {
    if (game.slots[i] !== null && !game.slots[i].hint) {
      game.slots[i] = null;
      return;
    }
  }
}

/**
 * Reveal the next hidden letter of the answer, for HINT_COST points. A revealed
 * letter sits in its slot in amber, and the player still types the rest.
 */
export function useHint(game) {
  if (game.screen !== 'play' || game.over) return false;
  const blend = game.current.blend;
  for (let i = 0; i < blend.length; i += 1) {
    if (game.slots[i] === null) {
      game.slots[i] = { ch: blend[i], hint: true };
      game.score = Math.max(0, game.score - HINT_COST);
      game.feedback = `Hint: letter ${i + 1} is “${blend[i].toUpperCase()}” (−${HINT_COST})`;
      game.feedbackKind = 'hint';
      return true;
    }
  }
  return false;
}

/** The answer as spelled so far, one character per slot, blanks as spaces. */
export function shownAnswer(game) {
  return game.slots.map((slot) => (slot === null ? ' ' : slot.ch)).join('');
}

/**
 * Hand in the typed answer. A right answer forges points from speed and streak; a
 * wrong one costs points and the round goes on. Returns 'right', 'wrong' or 'short'.
 */
export function submitAnswer(game) {
  if (game.screen !== 'play' || game.over) return 'short';
  const blend = game.current.blend;
  if (game.slots.some((slot) => slot === null)) {
    game.feedback = `The blend has ${blend.length} letters — keep typing.`;
    game.feedbackKind = 'info';
    return 'short';
  }
  const typed = game.slots.map((slot) => slot.ch).join('');
  if (typed !== blend) {
    game.score = Math.max(0, game.score - WRONG_COST);
    game.attempts += 1;
    game.streak = 0;
    game.slots = new Array(blend.length).fill(null);
    game.feedback = `Not quite — the blend is still in the forge. (−${WRONG_COST})`;
    game.feedbackKind = 'wrong';
    return 'wrong';
  }
  const timeBonus = Math.round((game.timeLeft / ROUND_SECONDS) * 50);
  const gain = BASE_POINTS + timeBonus + game.streak * STREAK_BONUS;
  game.score += gain;
  game.lastGain = gain;
  game.solved += 1;
  if (game.attempts === 0) game.firstTry += 1;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.feedback = `Forged! +${gain} points${game.streak > 1 ? ` — ${game.streak} in a row!` : ''}`;
  game.feedbackKind = 'right';
  game.screen = 'forged';
  return 'right';
}

/** Move on after a forged word, or after a lost heart: next round, or the end. */
export function nextRound(game) {
  if (game.over) return;
  if (game.hearts <= 0 || game.round >= ROUNDS_PER_GAME) {
    endGame(game);
    return;
  }
  startRound(game);
}

/** One tick of the round clock. A timeout loses a heart and shows the answer. */
export function tick(game, seconds) {
  if (game.screen !== 'play' || game.over) return;
  game.timeLeft = Math.max(0, game.timeLeft - seconds);
  if (game.timeLeft <= 0) {
    game.hearts -= 1;
    game.streak = 0;
    game.feedback = `Time! The blend was “${game.current.blend.toUpperCase()}”.`;
    game.feedbackKind = 'timeout';
    game.screen = 'forged';
    if (game.hearts <= 0) {
      game.won = false;
    }
  }
}

function endGame(game) {
  game.over = true;
  game.screen = 'over';
  game.won = game.hearts > 0;
}

/** The grade the end screen awards: S for a flawless forge, down to C. */
export function grade(game) {
  if (game.solved === ROUNDS_PER_GAME && game.firstTry === ROUNDS_PER_GAME) return 'S';
  if (game.solved >= 9) return 'A';
  if (game.solved >= 7) return 'B';
  if (game.solved >= 5) return 'C';
  return 'D';
}
