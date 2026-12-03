// Ears and hands: keyboard, mouse and the round clock, all in one place. The engine
// decides what a move does; this file only turns presses and clicks into engine calls
// and asks the renderer to redraw. Sounds are tiny WebAudio beeps, made in code —
// no sound files, nothing over the network.
import {
  backspace, nextRound, startGame, submitAnswer, tick, typeLetter, useHint,
} from './engine.js';
import { render } from './render.js';

const TICK_SECONDS = 0.1;

/** A short beep from the WebAudio API; silent when the browser has no audio. */
function beep(audio, frequency, length, kind) {
  if (audio === null) return;
  try {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = kind;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.08, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + length);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + length);
  } catch {
    // A browser that refuses audio still plays fine without it.
  }
}

/**
 * Wire the page to a game: keyboard, clicks, and the clock. `root` is the element
 * render() draws into; `onChange` runs after every redraw (the shots module uses it
 * to know when a scene is ready to capture).
 */
export function wireInput(game, root, onChange) {
  let audio = null;
  let timer = null;
  let advanceTimer = null;

  const draw = () => {
    render(game, root);
    if (typeof onChange === 'function') onChange(game);
  };

  const stopClock = () => {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  };

  const startClock = () => {
    stopClock();
    timer = setInterval(() => {
      if (game.screen !== 'play') {
        stopClock();
        return;
      }
      tick(game, TICK_SECONDS);
      const fill = root.querySelector('.timer-fill');
      const text = root.querySelector('.timer-text');
      const bar = root.querySelector('.timer');
      if (fill !== null) fill.style.width = `${Math.max(0, (game.timeLeft / 30) * 100)}%`;
      if (text !== null) text.textContent = `${Math.ceil(game.timeLeft)}s`;
      if (bar !== null) bar.classList.toggle('low', game.timeLeft <= 10);
      if (game.screen === 'forged') {
        stopClock();
        beep(audio, 180, 0.25, 'sawtooth');
        draw();
        scheduleAdvance();
      }
    }, TICK_SECONDS * 1000);
  };

  /** After a word is forged (or a heart lost), move on by itself after a beat. */
  const scheduleAdvance = () => {
    if (advanceTimer !== null) clearTimeout(advanceTimer);
    advanceTimer = setTimeout(() => {
      advanceTimer = null;
      if (game.screen === 'forged') {
        nextRound(game);
        draw();
        if (game.screen === 'play') startClock();
      }
    }, 1800);
  };

  const ensureAudio = () => {
    if (audio === null) {
      try {
        const Ctor = window.AudioContext ?? window.webkitAudioContext;
        audio = Ctor ? new Ctor() : null;
      } catch {
        audio = null;
      }
    }
    if (audio !== null && audio.state === 'suspended') audio.resume().catch(() => {});
  };

  const submit = () => {
    const result = submitAnswer(game);
    if (result === 'right') {
      beep(audio, 660, 0.15, 'sine');
      setTimeout(() => beep(audio, 880, 0.2, 'sine'), 120);
      stopClock();
      draw();
      scheduleAdvance();
    } else if (result === 'wrong') {
      beep(audio, 140, 0.2, 'square');
      root.classList.remove('shake');
      void root.offsetWidth;
      root.classList.add('shake');
      draw();
    } else {
      draw();
    }
  };

  const act = (action) => {
    ensureAudio();
    if (action === 'start' || action === 'again') {
      startGame(game);
      draw();
      startClock();
    } else if (action === 'next') {
      if (advanceTimer !== null) {
        clearTimeout(advanceTimer);
        advanceTimer = null;
      }
      nextRound(game);
      draw();
      if (game.screen === 'play') startClock();
    } else if (action === 'hint') {
      if (useHint(game)) {
        beep(audio, 440, 0.1, 'sine');
        draw();
      }
    } else if (action === 'submit') {
      submit();
    } else if (action === 'clear') {
      while (game.slots.some((slot) => slot !== null && !slot.hint)) backspace(game);
      draw();
    }
  };

  root.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action], [data-letter]');
    if (target === null) return;
    if (target.dataset.letter) {
      ensureAudio();
      if (game.screen === 'play' && typeLetter(game, target.dataset.letter.toLowerCase())) {
        beep(audio, 520, 0.05, 'sine');
        draw();
      }
      return;
    }
    act(target.dataset.action);
  });

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (game.screen === 'title' && (key === 'Enter' || key === ' ')) {
      event.preventDefault();
      act('start');
      return;
    }
    if (game.screen === 'over' && key === 'Enter') {
      act('again');
      return;
    }
    if (game.screen === 'forged' && key === 'Enter') {
      act('next');
      return;
    }
    if (game.screen !== 'play') return;
    if (/^[a-zA-Z]$/.test(key)) {
      ensureAudio();
      if (typeLetter(game, key.toLowerCase())) {
        beep(audio, 520, 0.05, 'sine');
        draw();
      }
    } else if (key === 'Backspace') {
      backspace(game);
      draw();
    } else if (key === 'Enter') {
      submit();
    } else if (key === 'h' || key === 'H') {
      act('hint');
    }
  });

  draw();
  return { draw, startClock, stopClock };
}
