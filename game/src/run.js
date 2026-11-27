// Gobble Dash run logic: the world state for one escape attempt — the
// turkey's physics, Farmer Bram's pursuit, obstacle spawning and every
// collision. Rendering lives in actors.js / screens.js; this file is the
// simulation only, stepped with a fixed-ish dt from main.js.

import {
  BASE_SCROLL_SPEED, COMBO_WINDOW_SECONDS, CORN_SCORE, ESCAPE_DISTANCE,
  FARMER_MAX_GAP, FARMER_MIN_GAP, FARMER_START_GAP, GRAVITY, GROUND_Y,
  JUMP_VELOCITY, DOUBLE_JUMP_VELOCITY, MAX_SCROLL_SPEED, NEAR_MISS_SCORE,
  START_LIVES, TURKEY_RADIUS, TURKEY_X, VIEW_WIDTH,
} from './tuning.js';
import { createRng, randomBetween } from './rng.js';
import { soundCorn, soundHurt, soundJump, soundDoubleJump, soundNearMiss } from './audio.js';

export const OBSTACLE_KINDS = ['oven', 'pumpkin', 'hay', 'knife'];

export function createRun(seed) {
  return {
    phase: 'running', // running | caught | escaped
    seed,
    rng: createRng(seed),
    time: 0,
    distance: 0,
    score: 0,
    lives: START_LIVES,
    scrollX: 0,
    scrollSpeed: BASE_SCROLL_SPEED,
    turkey: {
      y: GROUND_Y - TURKEY_RADIUS,
      vy: 0,
      jumpsUsed: 0,
      ducking: false,
      hurtTimer: 0,
      runPhase: 0,
    },
    farmerGap: FARMER_START_GAP,
    farmerRunPhase: 0,
    obstacles: [],
    corns: [],
    particles: [],
    combo: 0,
    comboTimer: 0,
    bestCombo: 0,
    lastEvent: '',
    lastEventTimer: 0,
    nextSpawnX: VIEW_WIDTH + 320,
    endTimer: 0,
    message: '',
  };
}

// Small canvas particle bursts: feathers when hurt, golden sparks for corn,
// dust puffs for near misses. Pure decoration, updated with the world.
export function spawnParticles(run, x, y, color, count, spread) {
  for (let i = 0; i < count; i += 1) {
    const angle = run.rng() * Math.PI * 2;
    const speed = 40 + run.rng() * spread;
    run.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0.55 + run.rng() * 0.4,
      age: 0,
      color,
      size: 2.5 + run.rng() * 3.5,
    });
  }
}

function updateParticles(run, dt) {
  for (const p of run.particles) {
    p.age += dt;
    p.x += (p.vx - run.scrollSpeed * 0.35) * dt;
    p.y += p.vy * dt;
    p.vy += 320 * dt;
  }
  run.particles = run.particles.filter((p) => p.age < p.life);
}

function bumpCombo(run, eventLabel) {
  run.combo += 1;
  run.comboTimer = COMBO_WINDOW_SECONDS;
  run.bestCombo = Math.max(run.bestCombo, run.combo);
  run.lastEvent = eventLabel;
  run.lastEventTimer = 1.1;
}

export function comboMultiplier(run) {
  return 1 + Math.min(4, Math.floor(run.combo / 3));
}

export function turkeyGroundY(run) {
  return GROUND_Y - TURKEY_RADIUS + (run.turkey.ducking ? 8 : 0);
}

export function tryJump(run) {
  const turkey = run.turkey;
  if (run.phase !== 'running') return;
  if (turkey.jumpsUsed === 0) {
    turkey.vy = JUMP_VELOCITY;
    turkey.jumpsUsed = 1;
    turkey.ducking = false;
    soundJump();
  } else if (turkey.jumpsUsed === 1) {
    turkey.vy = DOUBLE_JUMP_VELOCITY;
    turkey.jumpsUsed = 2;
    soundDoubleJump();
  }
}

export function setDucking(run, ducking) {
  run.turkey.ducking = ducking && run.turkey.jumpsUsed === 0;
}

function spawnAhead(run) {
  const rng = run.rng;
  const gapScale = 1 - 0.28 * Math.min(1, run.distance / ESCAPE_DISTANCE);
  while (run.nextSpawnX < run.scrollX + VIEW_WIDTH + 500) {
    const roll = rng();
    const x = run.nextSpawnX;
    if (roll < 0.62) {
      const kinds = ['oven', 'pumpkin', 'hay'];
      const kind = kinds[Math.floor(rng() * kinds.length)];
      run.obstacles.push({ kind, x, y: GROUND_Y, hit: false, passed: false, vy: 0 });
      run.nextSpawnX += randomBetween(rng, 340, 560) * gapScale;
    } else if (roll < 0.78) {
      // a carving knife drops from the sky ahead of the turkey — duck or dodge
      run.obstacles.push({ kind: 'knife', x: x + 60, y: -40, hit: false, passed: false, vy: 0 });
      run.nextSpawnX += randomBetween(rng, 380, 560) * gapScale;
    } else {
      // a little arc of corn to reward the brave line
      const baseY = GROUND_Y - randomBetween(rng, 46, 130);
      for (let i = 0; i < 3; i += 1) {
        run.corns.push({ x: x + i * 44, y: baseY - Math.sin((i / 2) * Math.PI) * 22, taken: false });
      }
      run.nextSpawnX += randomBetween(rng, 360, 540);
    }
  }
}

function obstacleBox(ob) {
  switch (ob.kind) {
    case 'oven': return { left: ob.x - 38, right: ob.x + 38, top: GROUND_Y - 84, bottom: GROUND_Y };
    case 'pumpkin': return { left: ob.x - 26, right: ob.x + 26, top: GROUND_Y - 40, bottom: GROUND_Y };
    case 'hay': return { left: ob.x - 40, right: ob.x + 40, top: GROUND_Y - 48, bottom: GROUND_Y };
    case 'knife': return { left: ob.x - 16, right: ob.x + 30, top: ob.y - 10, bottom: ob.y + 12 };
    default: return { left: ob.x, right: ob.x, top: ob.y, bottom: ob.y };
  }
}

function turkeyBox(run) {
  const duckShrink = run.turkey.ducking ? 12 : 0;
  return {
    left: TURKEY_X - TURKEY_RADIUS + 6,
    right: TURKEY_X + TURKEY_RADIUS - 2,
    top: run.turkey.y - TURKEY_RADIUS + 4 + duckShrink,
    bottom: run.turkey.y + TURKEY_RADIUS - 2,
  };
}

function boxesOverlap(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function hurtTurkey(run) {
  run.lives -= 1;
  run.turkey.hurtTimer = 1.4;
  run.farmerGap = Math.max(FARMER_MIN_GAP + 6, run.farmerGap - 58);
  run.combo = 0;
  run.comboTimer = 0;
  spawnParticles(run, TURKEY_X, run.turkey.y - 10, '#e8dcc3', 14, 190);
  soundHurt();
  if (run.lives <= 0) {
    run.phase = 'caught';
    run.message = 'Out of feathers!';
  }
}

export function updateRun(run, dt) {
  if (run.phase !== 'running') {
    run.endTimer += dt;
    return;
  }
  run.time += dt;
  const turkey = run.turkey;

  // difficulty ramp: the longer the run, the faster the world scrolls and
  // the tighter the spawns get — the kitchen half is a real sprint.
  const ramp = Math.min(1, run.distance / ESCAPE_DISTANCE);
  run.scrollSpeed = BASE_SCROLL_SPEED + (MAX_SCROLL_SPEED - BASE_SCROLL_SPEED) * ramp;

  run.scrollX += run.scrollSpeed * dt;
  run.distance = run.scrollX / 14; // px to metres, roughly
  run.score += Math.floor(dt * 12);
  turkey.runPhase += dt * (run.scrollSpeed / 16);
  run.farmerRunPhase += dt * 15;

  if (run.comboTimer > 0) {
    run.comboTimer -= dt;
    if (run.comboTimer <= 0) run.combo = 0;
  }
  if (run.lastEventTimer > 0) run.lastEventTimer -= dt;
  updateParticles(run, dt);

  // turkey vertical physics
  turkey.vy += GRAVITY * dt;
  turkey.y += turkey.vy * dt;
  const floor = turkeyGroundY(run);
  if (turkey.y >= floor) {
    turkey.y = floor;
    turkey.vy = 0;
    turkey.jumpsUsed = 0;
  }
  if (turkey.hurtTimer > 0) turkey.hurtTimer -= dt;

  spawnAhead(run);

  // obstacles move with the world; knives also fall
  for (const ob of run.obstacles) {
    if (ob.kind === 'knife' && ob.y < GROUND_Y - 6) {
      ob.vy += 1500 * dt;
      ob.y += ob.vy * dt;
      if (ob.y > GROUND_Y - 6) ob.y = GROUND_Y - 6;
    }
  }
  const tBox = turkeyBox(run);
  for (const ob of run.obstacles) {
    if (!ob.hit && turkey.hurtTimer <= 0 && boxesOverlap(tBox, obstacleBox(ob))) {
      ob.hit = true;
      hurtTurkey(run);
    }
    // near miss: an obstacle slips past the turkey untouched — brave!
    if (!ob.passed && !ob.hit) {
      const box = obstacleBox(ob);
      if (box.right - run.scrollX < TURKEY_X - TURKEY_RADIUS) {
        ob.passed = true;
        const grazed = Math.abs(box.top - tBox.bottom) < 70 || ob.kind === 'knife';
        if (grazed) {
          run.score += NEAR_MISS_SCORE * comboMultiplier(run);
          bumpCombo(run, 'Near miss!');
          spawnParticles(run, TURKEY_X - 24, turkey.y + 16, '#d9c9a8', 7, 120);
          soundNearMiss();
        }
      }
    }
  }
  run.obstacles = run.obstacles.filter((ob) => ob.x > run.scrollX - 220);

  for (const corn of run.corns) {
    if (!corn.taken) {
      const dx = corn.x - run.scrollX - TURKEY_X;
      const dy = corn.y - turkey.y;
      if (Math.abs(dx) < 34 && Math.abs(dy) < 40) {
        corn.taken = true;
        run.score += CORN_SCORE * comboMultiplier(run);
        bumpCombo(run, 'Corn!');
        spawnParticles(run, TURKEY_X + 10, turkey.y - 16, '#ffd23c', 8, 130);
        soundCorn();
      }
    }
  }
  run.corns = run.corns.filter((corn) => !corn.taken && corn.x > run.scrollX - 160);

  // Farmer Bram presses closer whenever the turkey is hurt or slow,
  // and loses ground while the turkey runs clean.
  const targetGap = turkey.hurtTimer > 0 ? FARMER_MIN_GAP + 30 : FARMER_START_GAP + 60;
  const closing = targetGap < run.farmerGap ? 26 : -14;
  run.farmerGap += closing * dt;
  run.farmerGap = Math.max(FARMER_MIN_GAP - 20, Math.min(FARMER_MAX_GAP, run.farmerGap));

  if (run.farmerGap <= FARMER_MIN_GAP) {
    run.phase = 'caught';
    run.message = 'Farmer Bram caught up!';
  }
  if (run.distance >= ESCAPE_DISTANCE) {
    run.phase = 'escaped';
    run.score += 500;
    run.message = 'Through the cornfield gate!';
  }
}

// Screen-space helpers for the renderer: world x -> screen x.
export function toScreenX(run, worldX) {
  return worldX - run.scrollX;
}
