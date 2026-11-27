// Gobble Dash artwork: every character and prop is drawn with canvas paths
// in a warm autumn palette. No image files — the turkey, Farmer Bram, his
// oven and his carving knife are all painted here, one function per actor.

import { GROUND_Y, VIEW_WIDTH } from './tuning.js';

const SKY_TOP = '#f7b733';
const SKY_BOTTOM = '#fde8c8';

export function drawBackground(ctx, scrollX, progress) {
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  gradient.addColorStop(0, SKY_TOP);
  gradient.addColorStop(1, SKY_BOTTOM);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y);

  drawSun(ctx);
  drawDistantHills(ctx, scrollX * 0.15);
  if (progress > 0.55) drawKitchenSilhouette(ctx, scrollX * 0.3, progress);
  else drawBarnSilhouette(ctx, scrollX * 0.3);
  drawFenceRow(ctx, scrollX * 0.6);
  drawGround(ctx, scrollX);
  drawScatteredLeaves(ctx, scrollX);
}

function drawSun(ctx) {
  ctx.save();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(842, 84, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
  ctx.beginPath();
  ctx.arc(842, 84, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDistantHills(ctx, offset) {
  ctx.fillStyle = '#d98e4a';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_WIDTH; x += 40) {
    const y = GROUND_Y - 120 - Math.sin((x + offset) * 0.006) * 34;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawBarnSilhouette(ctx, offset) {
  const baseX = 560 - (offset % 1400);
  ctx.fillStyle = '#a63d2a';
  ctx.fillRect(baseX, GROUND_Y - 190, 190, 190);
  ctx.fillStyle = '#7e2c1e';
  ctx.beginPath();
  ctx.moveTo(baseX - 14, GROUND_Y - 190);
  ctx.lineTo(baseX + 95, GROUND_Y - 268);
  ctx.lineTo(baseX + 204, GROUND_Y - 190);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f3e2c7';
  ctx.fillRect(baseX + 70, GROUND_Y - 120, 52, 120);
  ctx.strokeStyle = '#7e2c1e';
  ctx.lineWidth = 5;
  ctx.strokeRect(baseX + 70, GROUND_Y - 120, 52, 120);
}

function drawKitchenSilhouette(ctx, offset, progress) {
  // The run's second half passes the farmhouse kitchen: a long counter,
  // hanging pans and a window — the table the turkey refuses to end up on.
  const baseX = 480 - (offset % 1500);
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(baseX, GROUND_Y - 210, 420, 210);
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(baseX, GROUND_Y - 210, 420, 26);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(baseX + 36, GROUND_Y - 168, 92, 74);
  ctx.strokeStyle = '#5d3a1e';
  ctx.lineWidth = 5;
  ctx.strokeRect(baseX + 36, GROUND_Y - 168, 92, 74);
  ctx.fillStyle = '#c7ccd4';
  for (let i = 0; i < 3; i += 1) {
    const panX = baseX + 190 + i * 64;
    ctx.beginPath();
    ctx.arc(panX, GROUND_Y - 128, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(panX - 3, GROUND_Y - 176, 6, 30);
  }
  if (progress > 0.8) {
    ctx.fillStyle = '#fff7dd';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText('THE TABLE → NO WAY!', baseX + 150, GROUND_Y - 196);
  }
}

function drawFenceRow(ctx, offset) {
  ctx.fillStyle = '#9c6b3f';
  const spacing = 118;
  const start = -(offset % spacing);
  for (let x = start; x < VIEW_WIDTH + spacing; x += spacing) {
    ctx.fillRect(x, GROUND_Y - 64, 12, 64);
  }
  ctx.fillRect(0, GROUND_Y - 52, VIEW_WIDTH, 8);
  ctx.fillRect(0, GROUND_Y - 26, VIEW_WIDTH, 8);
}

function drawGround(ctx, scrollX) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 108);
  ctx.fillStyle = '#a06a33';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 12);
  ctx.fillStyle = 'rgba(60, 35, 12, 0.35)';
  const dashSpacing = 74;
  const start = -(scrollX % dashSpacing);
  for (let x = start; x < VIEW_WIDTH + dashSpacing; x += dashSpacing) {
    ctx.fillRect(x, GROUND_Y + 52, 34, 6);
  }
}

function drawScatteredLeaves(ctx, scrollX) {
  ctx.fillStyle = 'rgba(214, 110, 40, 0.55)';
  const spacing = 170;
  const start = -(scrollX % spacing);
  for (let x = start; x < VIEW_WIDTH + spacing; x += spacing) {
    ctx.beginPath();
    ctx.ellipse(x + 40, GROUND_Y - 6, 12, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The hero: a plump, very determined turkey. runPhase drives the leg cycle
// and tail wag; blink comes from the caller so screenshots stay stable.
export function drawTurkey(ctx, x, y, runPhase, options = {}) {
  const { hurtFlash = false, dashing = false } = options;
  ctx.save();
  ctx.translate(x, y);
  if (dashing) ctx.rotate(-0.08);

  // tail fan
  const fanColors = ['#8a4b1f', '#c96a24', '#e09a3c', '#c96a24', '#8a4b1f'];
  for (let i = 0; i < fanColors.length; i += 1) {
    const angle = -2.35 + i * 0.34 + Math.sin(runPhase * 0.7 + i) * 0.04;
    ctx.save();
    ctx.translate(-16, -12);
    ctx.rotate(angle);
    ctx.fillStyle = fanColors[i];
    ctx.beginPath();
    ctx.ellipse(26, 0, 27, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // legs
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const legSwing = Math.sin(runPhase) * 13;
  ctx.beginPath();
  ctx.moveTo(-4, 18);
  ctx.lineTo(-4 + legSwing, 34);
  ctx.moveTo(10, 18);
  ctx.lineTo(10 - legSwing, 34);
  ctx.stroke();

  // body
  ctx.fillStyle = hurtFlash ? '#e4572e' : '#7a4416';
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hurtFlash ? '#f07a4e' : '#96602a';
  ctx.beginPath();
  ctx.ellipse(3, 3, 22, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // wing
  ctx.fillStyle = '#5d3310';
  ctx.beginPath();
  ctx.ellipse(-2, 2, 15, 9, 0.5 + Math.sin(runPhase * 1.4) * 0.12, 0, Math.PI * 2);
  ctx.fill();

  // neck and head
  ctx.strokeStyle = '#3f6fb5';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(22, -8);
  ctx.quadraticCurveTo(34, -20, 36, -30);
  ctx.stroke();
  ctx.fillStyle = '#4a7fc9';
  ctx.beginPath();
  ctx.arc(37, -33, 11, 0, Math.PI * 2);
  ctx.fill();
  // snood + wattle
  ctx.fillStyle = '#d63c2f';
  ctx.beginPath();
  ctx.ellipse(43, -26, 4, 8, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(33, -22, 5, 7, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // beak
  ctx.fillStyle = '#f2b035';
  ctx.beginPath();
  ctx.moveTo(46, -35);
  ctx.lineTo(60, -31);
  ctx.lineTo(46, -27);
  ctx.closePath();
  ctx.fill();
  // eye — wide with determination
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(40, -36, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1408';
  ctx.beginPath();
  ctx.arc(41.5, -36, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Farmer Bram: overalls, straw hat, and a carving knife he keeps waving.
// menace (0..1) raises the knife and leans him forward as he closes in.
export function drawFarmer(ctx, x, y, runPhase, menace) {
  ctx.save();
  ctx.translate(x, y);
  const lean = 0.1 + menace * 0.16;
  ctx.rotate(lean);

  // legs (chasing stride)
  ctx.strokeStyle = '#33507e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const stride = Math.sin(runPhase) * 16;
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-6 + stride, 2);
  ctx.moveTo(8, -34);
  ctx.lineTo(10 - stride, 2);
  ctx.stroke();
  // boots
  ctx.fillStyle = '#4a2c12';
  ctx.fillRect(-14 + stride, -2, 18, 8);
  ctx.fillRect(2 - stride, -2, 18, 8);

  // overalls + shirt
  ctx.fillStyle = '#3d639e';
  ctx.fillRect(-17, -78, 36, 48);
  ctx.fillStyle = '#c93b2e';
  ctx.fillRect(-19, -104, 40, 30);
  ctx.fillStyle = '#3d639e';
  ctx.fillRect(-17, -104, 36, 12);

  // back arm pumping
  ctx.strokeStyle = '#c93b2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-16, -98);
  ctx.lineTo(-28, -72 + Math.sin(runPhase) * 7);
  ctx.stroke();

  // knife arm, raised higher the closer he gets
  const armLift = -26 - menace * 26 + Math.sin(runPhase * 1.3) * 5;
  ctx.strokeStyle = '#c93b2e';
  ctx.beginPath();
  ctx.moveTo(18, -98);
  ctx.lineTo(36, -84 + armLift * 0.4);
  ctx.stroke();
  drawCarvingKnife(ctx, 38, -88 + armLift * 0.4, -0.5 - menace * 0.3);

  // head + straw hat
  ctx.fillStyle = '#eec39a';
  ctx.beginPath();
  ctx.arc(2, -118, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c766';
  ctx.fillRect(-18, -130, 42, 7);
  ctx.fillRect(-9, -142, 24, 13);
  // angry brow + eye
  ctx.strokeStyle = '#40260d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(6, -124);
  ctx.lineTo(15, -121);
  ctx.stroke();
  ctx.fillStyle = '#1c1408';
  ctx.beginPath();
  ctx.arc(11, -117, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (menace > 0.55) {
    ctx.save();
    ctx.fillStyle = '#b3231b';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('COME BACK, DINNER!', x + 6, y - 168);
    ctx.restore();
  }
}

export function drawCarvingKnife(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-4, -4, 22, 8);
  const blade = ctx.createLinearGradient(16, 0, 58, 0);
  blade.addColorStop(0, '#dfe5ec');
  blade.addColorStop(1, '#9aa5b1');
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(18, -6);
  ctx.lineTo(56, -3);
  ctx.quadraticCurveTo(62, 0, 56, 3);
  ctx.lineTo(18, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawOven(ctx, x, groundY) {
  const top = groundY - 86;
  ctx.save();
  ctx.translate(x, 0);
  ctx.fillStyle = '#4c4f57';
  ctx.fillRect(-40, top, 80, 86);
  ctx.fillStyle = '#33363d';
  ctx.fillRect(-40, top, 80, 14);
  ctx.fillStyle = '#ffb347';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(-32 + i * 19, top + 3, 9, 8);
  // glowing door window — something is already roasting in there
  const glow = ctx.createLinearGradient(0, top + 24, 0, top + 70);
  glow.addColorStop(0, '#ff9d2e');
  glow.addColorStop(1, '#d63c2f');
  ctx.fillStyle = glow;
  ctx.fillRect(-28, top + 24, 56, 44);
  ctx.strokeStyle = '#22242a';
  ctx.lineWidth = 4;
  ctx.strokeRect(-28, top + 24, 56, 44);
  ctx.fillStyle = '#ffd23c';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', 0, top - 8);
  ctx.restore();
}

export function drawFallingKnife(ctx, x, y, angle) {
  drawCarvingKnife(ctx, x, y, angle);
}

export function drawPumpkin(ctx, x, groundY, r) {
  ctx.save();
  ctx.translate(x, groundY - r + 4);
  ctx.fillStyle = '#e07b24';
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b85e14';
  ctx.lineWidth = 2;
  for (const off of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(r * off, 0, r * 0.34, r * 0.78, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#4e7a2a';
  ctx.fillRect(-3, -r * 0.95, 6, 9);
  ctx.restore();
}

export function drawHayBale(ctx, x, groundY) {
  ctx.save();
  ctx.translate(x, groundY - 26);
  ctx.fillStyle = '#e3b93c';
  ctx.beginPath();
  ctx.ellipse(0, 0, 42, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c49a24';
  ctx.lineWidth = 3;
  for (const off of [-24, 0, 24]) {
    ctx.beginPath();
    ctx.ellipse(off * 0.7, 0, 12, 24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCorn(ctx, x, y, bobPhase) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bobPhase) * 4);
  ctx.rotate(0.5);
  ctx.fillStyle = '#ffd23c';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a41c';
  ctx.lineWidth = 1.4;
  for (let row = -12; row <= 12; row += 8) {
    ctx.beginPath();
    ctx.moveTo(-8, row);
    ctx.lineTo(8, row);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d8a35';
  ctx.beginPath();
  ctx.ellipse(-8, 14, 5, 12, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGate(ctx, x, groundY) {
  // The cornfield gate: cross it and the turkey is free.
  ctx.save();
  ctx.translate(x, 0);
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(-8, groundY - 190, 14, 190);
  ctx.fillRect(120, groundY - 190, 14, 190);
  ctx.fillStyle = '#87a93c';
  ctx.fillRect(-8, groundY - 190, 142, 20);
  ctx.fillStyle = '#fff7dd';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', 63, groundY - 176);
  // cornstalks beyond the gate
  ctx.strokeStyle = '#5d8a35';
  ctx.lineWidth = 5;
  for (let i = 0; i < 5; i += 1) {
    const stalkX = 160 + i * 30;
    ctx.beginPath();
    ctx.moveTo(stalkX, groundY);
    ctx.lineTo(stalkX + 6, groundY - 130 - (i % 3) * 18);
    ctx.stroke();
  }
  ctx.restore();
}
