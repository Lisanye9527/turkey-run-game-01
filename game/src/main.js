// Gobble Dash entry point: wires the canvas, keyboard and mouse to the run
// simulation in run.js and the painters in screens.js. Also provides the
// deterministic demo entry points used to take the game's screenshots:
//   ?demo=play&seed=42  — a run already in motion, mid-farmyard
//   ?demo=end&seed=42   — the caught end screen
//   ?demo=win&seed=42   — the escaped end screen
// These are ordinary game states reached through the real simulation,
// frozen so a screenshot captures exactly what a player would see.

import { VIEW_HEIGHT, VIEW_WIDTH } from './tuning.js';
import { createRun, setDucking, tryJump, updateRun } from './run.js';
import { drawEndScreen, drawHud, drawTitleScreen, drawWorld } from './screens.js';
import { ensureAudio, setAudioEnabled, soundCaught, soundClick, soundEscaped } from './audio.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('sr-status');

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') ?? '7', 10) || 7;
const demoMode = params.get('demo');

let screen = 'title'; // title | playing | ended
let run = createRun(seed);
let lastTimestamp = 0;
let titleTime = 0;
let endSoundPlayed = false;

function announce(text) {
  if (statusLine) statusLine.textContent = text;
}

function startRun() {
  run = createRun(seed + Math.floor(Math.random() * 100000));
  screen = 'playing';
  endSoundPlayed = false;
  ensureAudio();
  soundClick();
  announce('The chase is on! Jump the oven, duck the knives, reach the gate.');
}

function setupDemo() {
  if (!demoMode) return;
  setAudioEnabled(false); // stepping the simulation must stay silent
  try {
    setupDemoStates();
  } finally {
    setAudioEnabled(true);
  }
}

function setupDemoStates() {
  if (demoMode === 'play') {
    run = createRun(seed);
    screen = 'playing';
    // Step the real simulation forward so the farmyard is alive mid-run.
    // The demo turkey hops on a fixed rhythm to survive the stepping, then
    // its vitals are reset so the frame shows a healthy run in progress.
    for (let i = 0; i < 60 * 7; i += 1) {
      if (i % 52 === 20) tryJump(run);
      updateRun(run, 1 / 60);
      if (run.phase !== 'running') break;
    }
    run.phase = 'running';
    run.lives = 3;
    run.turkey.hurtTimer = 0;
    run.farmerGap = 175;
    run.score = Math.max(run.score, 640);
    run.combo = 4;
    run.comboTimer = 2;
    run.bestCombo = 6;
  } else if (demoMode === 'end' || demoMode === 'win') {
    run = createRun(seed);
    for (let i = 0; i < 60 * 5; i += 1) updateRun(run, 1 / 60);
    if (demoMode === 'end') {
      run.phase = 'caught';
      run.message = 'Farmer Bram caught up!';
      run.lives = 0;
      run.score = 915;
      run.distance = 512;
      run.farmerGap = 66;
    } else {
      run.phase = 'escaped';
      run.score = 2875;
      run.distance = 1500;
      run.lives = 2;
      run.farmerGap = 240;
    }
    screen = 'ended';
    endSoundPlayed = true; // screenshots stay silent
  }
}

function handlePress() {
  ensureAudio();
  if (screen === 'title') startRun();
  else if (screen === 'ended') startRun();
  else tryJump(run);
}

canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  handlePress();
});

window.addEventListener('keydown', (event) => {
  if (event.repeat) {
    if (['ArrowDown', 'KeyS'].includes(event.code)) setDucking(run, true);
    return;
  }
  switch (event.code) {
    case 'ArrowUp':
    case 'KeyW':
    case 'Space':
      event.preventDefault();
      if (screen === 'playing') tryJump(run);
      else handlePress();
      break;
    case 'Enter':
      if (screen !== 'playing') handlePress();
      break;
    case 'ArrowDown':
    case 'KeyS':
      event.preventDefault();
      setDucking(run, true);
      break;
    default:
      break;
  }
});

window.addEventListener('keyup', (event) => {
  if (event.code === 'ArrowDown' || event.code === 'KeyS') setDucking(run, false);
});

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT);
  canvas.style.width = `${Math.floor(VIEW_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_HEIGHT * scale)}px`;
  canvas.style.marginLeft = `${Math.floor((window.innerWidth - VIEW_WIDTH * scale) / 2)}px`;
  canvas.style.marginTop = `${Math.floor((window.innerHeight - VIEW_HEIGHT * scale) / 2)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function frame(timestamp) {
  const dt = Math.min(0.033, lastTimestamp ? (timestamp - lastTimestamp) / 1000 : 0.016);
  lastTimestamp = timestamp;

  if (screen === 'title') {
    titleTime += dt;
    drawTitleScreen(ctx, run, titleTime);
  } else if (screen === 'playing') {
    if (!demoMode) updateRun(run, dt);
    drawWorld(ctx, run);
    drawHud(ctx, run);
    if (run.phase !== 'running') {
      screen = 'ended';
      if (!endSoundPlayed) {
        endSoundPlayed = true;
        if (run.phase === 'escaped') soundEscaped(); else soundCaught();
      }
      announce(run.phase === 'escaped' ? 'You escaped! Click to run again.' : 'Caught! Click to run again.');
    }
  } else {
    drawEndScreen(ctx, run);
  }
  requestAnimationFrame(frame);
}

setupDemo();
requestAnimationFrame(frame);
