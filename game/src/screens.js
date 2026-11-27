// Gobble Dash screens: everything the player sees — the title screen, the
// HUD over a run in play, and the two end screens (caught / escaped).
// Drawing the actors themselves lives in actors.js.

import {
  ESCAPE_DISTANCE, FARMER_MIN_GAP, GROUND_Y, TURKEY_X, VIEW_HEIGHT, VIEW_WIDTH,
} from './tuning.js';
import {
  drawBackground, drawCorn, drawFarmer, drawFallingKnife, drawGate,
  drawHayBale, drawOven, drawPumpkin, drawTurkey,
} from './actors.js';
import { toScreenX } from './run.js';

export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPanel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70, 42, 12, 0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawHud(ctx, run) {
  drawPanel(ctx, 14, 12, 300, 64, 'rgba(255, 248, 230, 0.88)');
  ctx.fillStyle = '#4a2c12';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${run.score}`, 28, 40);
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`Distance ${Math.floor(run.distance)} m / ${ESCAPE_DISTANCE} m`, 28, 64);

  drawPanel(ctx, VIEW_WIDTH - 214, 12, 200, 64, 'rgba(255, 248, 230, 0.88)');
  ctx.fillStyle = '#4a2c12';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('Lives', VIEW_WIDTH - 196, 38);
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < run.lives ? '#d63c2f' : 'rgba(120, 100, 80, 0.3)';
    ctx.beginPath();
    ctx.arc(VIEW_WIDTH - 138 + i * 32, 32, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  // escape progress bar
  ctx.fillStyle = 'rgba(120, 100, 80, 0.35)';
  ctx.fillRect(VIEW_WIDTH - 196, 50, 164, 10);
  ctx.fillStyle = '#87a93c';
  const progress = Math.min(1, run.distance / ESCAPE_DISTANCE);
  ctx.fillRect(VIEW_WIDTH - 196, 50, 164 * progress, 10);

  // farmer danger meter: how close Bram's hands are
  const danger = 1 - Math.min(1, Math.max(0, (run.farmerGap - FARMER_MIN_GAP) / 300));
  drawPanel(ctx, 14, VIEW_HEIGHT - 46, 250, 32, 'rgba(255, 248, 230, 0.8)');
  ctx.fillStyle = '#4a2c12';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('FARMER', 26, VIEW_HEIGHT - 25);
  ctx.fillStyle = 'rgba(120, 100, 80, 0.35)';
  ctx.fillRect(96, VIEW_HEIGHT - 36, 150, 12);
  ctx.fillStyle = danger > 0.7 ? '#d63c2f' : '#e8a13c';
  ctx.fillRect(96, VIEW_HEIGHT - 36, 150 * danger, 12);

  // combo chain: corn and near misses build it, hits break it
  if (run.combo > 0) {
    drawPanel(ctx, VIEW_WIDTH - 264, VIEW_HEIGHT - 46, 250, 32, 'rgba(255, 248, 230, 0.85)');
    ctx.fillStyle = '#b3541e';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    const mult = 1 + Math.min(4, Math.floor(run.combo / 3));
    ctx.fillText(`COMBO x${mult}  (chain ${run.combo})`, VIEW_WIDTH - 248, VIEW_HEIGHT - 25);
  }
}

export function drawWorld(ctx, run) {
  const progress = Math.min(1, run.distance / ESCAPE_DISTANCE);
  drawBackground(ctx, run.scrollX, progress);

  for (const corn of run.corns) {
    const sx = toScreenX(run, corn.x);
    if (sx > -40 && sx < VIEW_WIDTH + 40) drawCorn(ctx, sx, corn.y, run.time * 4 + corn.x * 0.02);
  }
  for (const ob of run.obstacles) {
    const sx = toScreenX(run, ob.x);
    if (sx < -90 || sx > VIEW_WIDTH + 90) continue;
    if (ob.kind === 'oven') drawOven(ctx, sx, GROUND_Y);
    else if (ob.kind === 'pumpkin') drawPumpkin(ctx, sx, GROUND_Y, 27);
    else if (ob.kind === 'hay') drawHayBale(ctx, sx, GROUND_Y);
    else if (ob.kind === 'knife') drawFallingKnife(ctx, sx, ob.y, 2.2);
  }

  // the freedom gate appears near the end of the run
  const gateWorldX = ESCAPE_DISTANCE * 14;
  const gateScreenX = toScreenX(run, gateWorldX);
  if (gateScreenX > -220 && gateScreenX < VIEW_WIDTH + 60) drawGate(ctx, gateScreenX, GROUND_Y);

  const farmerX = TURKEY_X - run.farmerGap;
  const menace = 1 - Math.min(1, Math.max(0, (run.farmerGap - FARMER_MIN_GAP) / 320));
  drawFarmer(ctx, farmerX, GROUND_Y - 2, run.farmerRunPhase, menace);

  const hurtFlash = run.turkey.hurtTimer > 0 && Math.floor(run.time * 10) % 2 === 0;
  drawTurkey(ctx, TURKEY_X, run.turkey.y, run.turkey.runPhase, { hurtFlash });

  // particle bursts (feathers, corn sparks, dust) fade as they age
  for (const p of run.particles || []) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (run.turkey.hurtTimer > 0.9) {
    ctx.fillStyle = '#b3231b';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OUCH!', TURKEY_X + 30, run.turkey.y - 74);
  } else if (run.lastEventTimer > 0 && run.lastEvent) {
    ctx.fillStyle = '#3f7a1e';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(run.lastEvent, TURKEY_X + 26, run.turkey.y - 70);
  }
}

export function drawTitleScreen(ctx, demoRun, time) {
  drawBackground(ctx, time * 18, 0);
  drawTurkey(ctx, 300, GROUND_Y - 26 + Math.sin(time * 2.2) * 5, time * 9, {});
  drawFarmer(ctx, 128, GROUND_Y - 2, time * 11, 0.25);
  drawOven(ctx, 836, GROUND_Y);
  drawPumpkin(ctx, 742, GROUND_Y, 25);
  drawCorn(ctx, 620, GROUND_Y - 120, time * 4);

  drawPanel(ctx, 150, 54, 660, 218, 'rgba(255, 246, 222, 0.94)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#b3541e';
  ctx.font = 'bold 57px Georgia, serif';
  ctx.fillText('GOBBLE DASH', VIEW_WIDTH / 2, 128);
  ctx.fillStyle = '#4a2c12';
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText('The Great Thanksgiving Escape', VIEW_WIDTH / 2, 166);
  ctx.font = '17px Georgia, serif';
  ctx.fillText('You are the turkey. Dinner is at six. RUN.', VIEW_WIDTH / 2, 200);
  ctx.fillText('Dodge the oven, duck the carving knives, grab the corn,', VIEW_WIDTH / 2, 226);
  ctx.fillText(`and reach the cornfield gate ${ESCAPE_DISTANCE} m away — Bram is right behind you!`, VIEW_WIDTH / 2, 250);

  drawPanel(ctx, 262, 300, 436, 108, 'rgba(74, 44, 18, 0.88)');
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('↑ / W / SPACE — jump (twice for a double jump)', VIEW_WIDTH / 2, 334);
  ctx.fillText('↓ / S — duck under knives', VIEW_WIDTH / 2, 362);
  ctx.fillText('Click or press Enter to start', VIEW_WIDTH / 2, 390);

  ctx.fillStyle = '#fff7dd';
  ctx.font = 'bold 26px Georgia, serif';
  const pulse = 0.72 + Math.sin(time * 4) * 0.28;
  ctx.globalAlpha = pulse;
  ctx.fillText('▶  CLICK TO RUN FOR YOUR LIFE', VIEW_WIDTH / 2, 462);
  ctx.globalAlpha = 1;
  void demoRun;
}

export function drawEndScreen(ctx, run) {
  drawWorld(ctx, run);
  ctx.fillStyle = run.phase === 'escaped' ? 'rgba(38, 84, 24, 0.55)' : 'rgba(90, 16, 10, 0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  const escaped = run.phase === 'escaped';
  drawPanel(ctx, 190, 120, 580, 300, 'rgba(255, 246, 222, 0.96)');
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#3f7a1e' : '#b3231b';
  ctx.font = 'bold 50px Georgia, serif';
  ctx.fillText(escaped ? 'YOU ESCAPED!' : 'CAUGHT!', VIEW_WIDTH / 2, 192);
  ctx.fillStyle = '#4a2c12';
  ctx.font = '20px Georgia, serif';
  if (escaped) {
    ctx.fillText('The turkey slips through the cornfield gate, free at last.', VIEW_WIDTH / 2, 236);
    ctx.fillText('Somewhere behind, a farmer stares at an empty oven.', VIEW_WIDTH / 2, 264);
  } else {
    ctx.fillText(run.message || 'Farmer Bram caught up!', VIEW_WIDTH / 2, 236);
    ctx.fillText('The table is set… but there is always next Thanksgiving.', VIEW_WIDTH / 2, 264);
  }
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(`Final score ${run.score}`, VIEW_WIDTH / 2, 312);
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`Distance ${Math.floor(run.distance)} m  •  Lives left ${Math.max(0, run.lives)}  •  Best combo chain ${run.bestCombo || 0}`, VIEW_WIDTH / 2, 342);

  drawPanel(ctx, 330, 356, 300, 48, 'rgba(74, 44, 18, 0.92)');
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('↻  CLICK TO RUN AGAIN', VIEW_WIDTH / 2, 388);
}
