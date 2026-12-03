// Blendsmith boots here: one game, one screen, keyboard and mouse wired up. A
// `?shot=cover|play|end&seed=N` address stages a screenshot scene instead of a
// fresh title screen, with no clock running, so the frame stays put for capture.
import { newGame } from './engine.js';
import { wireInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 2147483647);
const shot = params.get('shot');

const root = document.getElementById('app');
const game = newGame(seed);
const { draw } = wireInput(game, root);

if (shot !== null) {
  stageShot(shot, game, draw);
}
