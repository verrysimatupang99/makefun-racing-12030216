import { clamp, positiveModulo } from '../core/math.js';

function poly(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const point of points.slice(1)) ctx.lineTo(point[0], point[1]);
  ctx.closePath();
  ctx.fill();
}

export function drawBackdrop(ctx, width, height, state) {
  const palette = state.circuit.palette;
  const horizon = height * 0.445;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon + 40);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(0.72, palette.skyBottom);
  sky.addColorStop(1, palette.horizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizon + 48);

  const night = state.circuit.weather === 'starNight';
  if (night) {
    ctx.fillStyle = '#fff0cf';
    for (let i = 0; i < 85; i++) {
      const x = (i * 173.3) % width;
      const y = 18 + ((i * 67.7) % (horizon * 0.72));
      const r = 0.6 + ((i * 19) % 5) * 0.22;
      ctx.globalAlpha = 0.35 + (i % 4) * 0.13;
      ctx.fillRect(x, y, r, r);
    }
    ctx.globalAlpha = 1;
  }

  const sunX = width * (night ? 0.78 : state.circuit.weather === 'sunrise' ? 0.2 : 0.68);
  const sunY = horizon * (night ? 0.34 : 0.58);
  const sunRadius = night ? 26 : 42;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, sunRadius * 4.2);
  glow.addColorStop(0, night ? 'rgba(240,235,204,0.75)' : 'rgba(255,232,165,0.8)');
  glow.addColorStop(1, 'rgba(255,210,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - sunRadius * 4, sunY - sunRadius * 4, sunRadius * 8, sunRadius * 8);
  ctx.fillStyle = night ? '#e9e6cf' : '#ffe1a0';
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
  ctx.fill();

  const travel = positiveModulo(state.player.totalDistance, state.track.totalLength) * 0.01;
  drawMountainLayer(ctx, width, horizon, palette.mountain, 0.68, travel * 0.3, 1.15);
  drawMountainLayer(ctx, width, horizon + 18, palette.farHill, 0.84, travel * 0.55, 0.78);
  drawTerracedHills(ctx, width, height, horizon, palette, travel);
}

function drawMountainLayer(ctx, width, baseY, color, heightRatio, offset, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  const height = 150 * heightRatio;
  ctx.beginPath();
  ctx.moveTo(0, baseY + 20);
  const step = width / 9;
  for (let i = -1; i <= 10; i++) {
    const peakX = i * step + positiveModulo(offset * 3, step) - step;
    const peakY = baseY - height * (0.4 + ((i * 37) % 7) / 9);
    ctx.lineTo(peakX, peakY);
    ctx.lineTo(peakX + step * 0.52, baseY - height * (0.16 + ((i * 13) % 5) / 12));
  }
  ctx.lineTo(width, baseY + 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTerracedHills(ctx, width, height, horizon, palette, travel) {
  ctx.fillStyle = palette.nearHill;
  ctx.fillRect(0, horizon + 22, width, height - horizon);
  ctx.fillStyle = palette.farHill;
  poly(ctx, [[0, horizon + 36], [width * 0.16, horizon + 10], [width * 0.43, horizon + 42], [width * 0.68, horizon + 18], [width, horizon + 48], [width, height], [0, height]]);
  ctx.fillStyle = palette.fieldA;
  poly(ctx, [[0, horizon + 64], [width * 0.28, horizon + 32], [width * 0.66, horizon + 72], [width, horizon + 48], [width, height], [0, height]]);
  ctx.strokeStyle = 'rgba(255,240,207,0.13)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = horizon + 64 + row * 27 + positiveModulo(travel * 0.18, 18);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(width * 0.24, y - 18, width * 0.56, y + 18, width, y - 10);
    ctx.stroke();
  }
}

function flame(ctx, x, y, u) {
  ctx.fillStyle = '#e85f4c';
  poly(ctx, [[x, y - u * 2.4], [x + u * 0.9, y - u * 0.8], [x, y], [x - u * 0.9, y - u * 0.8]]);
  ctx.fillStyle = '#ffd166';
  poly(ctx, [[x, y - u * 1.5], [x + u * 0.45, y - u * 0.5], [x, y], [x - u * 0.45, y - u * 0.5]]);
}

function drawAlpaca(ctx, x, y, u) {
  ctx.fillStyle = '#f0dfbd';
  ctx.beginPath();
  ctx.ellipse(x, y - u * 1.1, u * 1.3, u * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + u * 0.68, y - u * 2.25, u * 0.34, u * 1.55);
  ctx.beginPath();
  ctx.ellipse(x + u * 0.9, y - u * 2.35, u * 0.45, u * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6d5038';
  for (const lx of [-0.75, -0.25, 0.3, 0.78]) ctx.fillRect(x + lx * u, y - u * 0.8, u * 0.13, u * 0.8);
}

function drawCrowd(ctx, x, y, u, seed) {
  for (let i = 0; i < 7; i++) {
    const px = x + (i - 3) * u * 0.55;
    const bob = Math.sin(seed * 20 + i) * u * 0.12;
    ctx.fillStyle = ['#e85f4c', '#39b9a8', '#e9b44c', '#c94d75'][i % 4];
    ctx.fillRect(px - u * 0.18, y - u * 1.05 + bob, u * 0.36, u * 0.75);
    ctx.fillStyle = '#6d4635';
    ctx.beginPath();
    ctx.arc(px, y - u * 1.22 + bob, u * 0.18, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBanner(ctx, x, y, u, palette) {
  ctx.strokeStyle = '#3a2c24';
  ctx.lineWidth = Math.max(1, u * 0.14);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - u * 4.4);
  ctx.stroke();
  const colors = [palette.accent, '#e85f4c', '#fff0cf', '#c94d75'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = colors[i];
    poly(ctx, [[x, y - u * (4.1 - i * 0.55)], [x + u * 1.5, y - u * (3.9 - i * 0.55)], [x, y - u * (3.65 - i * 0.55)]]);
  }
}

function drawHouse(ctx, x, y, u, market = false) {
  ctx.fillStyle = '#a96342';
  ctx.fillRect(x - u * 2.1, y - u * 2.4, u * 4.2, u * 2.4);
  ctx.fillStyle = '#573a30';
  poly(ctx, [[x - u * 2.5, y - u * 2.35], [x, y - u * 3.4], [x + u * 2.5, y - u * 2.35]]);
  ctx.fillStyle = '#f2c777';
  ctx.fillRect(x - u * 0.5, y - u * 1.35, u, u * 1.35);
  if (market) {
    ctx.fillStyle = '#39b9a8';
    for (let i = 0; i < 4; i++) ctx.fillRect(x - u * 2.1 + i * u * 1.05, y - u * 2.75, u * 0.55, u * 0.7);
  }
}

function drawTextile(ctx, x, y, u) {
  ctx.fillStyle = '#3a2c24';
  ctx.fillRect(x - u * 1.8, y - u * 3.3, u * 3.6, u * 0.18);
  const colors = ['#c94d75', '#e9b44c', '#39b9a8', '#fff0cf', '#e85f4c'];
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = colors[i];
    ctx.fillRect(x - u * 1.7 + i * u * 0.68, y - u * 3.12, u * 0.48, u * (1.8 + (i % 2) * 0.35));
  }
}

function drawChevron(ctx, x, y, u, side) {
  ctx.fillStyle = '#181f1f';
  ctx.fillRect(x - u * 1.25, y - u * 2.4, u * 2.5, u * 1.55);
  ctx.strokeStyle = '#e9b44c';
  ctx.lineWidth = Math.max(1.2, u * 0.2);
  for (let i = -1; i <= 1; i++) {
    const px = x + i * u * 0.58;
    ctx.beginPath();
    ctx.moveTo(px - side * u * 0.22, y - u * 2.15);
    ctx.lineTo(px + side * u * 0.22, y - u * 1.62);
    ctx.lineTo(px - side * u * 0.22, y - u * 1.1);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a2c24';
  ctx.fillRect(x - u * 0.12, y - u * 0.85, u * 0.24, u * 0.85);
}

function drawFinishGantry(ctx, x, y, roadPx, u, palette) {
  const half = roadPx * 1.15;
  const postH = Math.max(32, u * 6.5);
  ctx.fillStyle = '#2a2f2e';
  ctx.fillRect(x - half, y - postH, Math.max(3, u * 0.45), postH);
  ctx.fillRect(x + half - Math.max(3, u * 0.45), y - postH, Math.max(3, u * 0.45), postH);
  ctx.fillStyle = palette.accent;
  ctx.fillRect(x - half, y - postH, half * 2, Math.max(5, u * 0.72));
  ctx.fillStyle = '#fff0cf';
  const squares = 12;
  for (let i = 0; i < squares; i++) {
    if (i % 2 === 0) ctx.fillRect(x - half + (i / squares) * half * 2, y - postH + Math.max(5, u * 0.72), half * 2 / squares, Math.max(4, u * 0.52));
  }
  if (u > 3) {
    ctx.font = `800 ${Math.max(9, u * 1.05)}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#101817';
    ctx.fillText('SUN GATE FINISH', x, y - postH + Math.max(4, u * 0.38));
  }
}

export function drawSceneryObject(ctx, object, x, y, pixelsPerMeter, palette, roadPx = 100) {
  const u = Math.max(0.8, pixelsPerMeter * object.scale);
  if (y < -80 || y > 820 || x < -180 || x > 1460) return;
  ctx.save();
  ctx.globalAlpha = clamp(0.35 + pixelsPerMeter * 0.16, 0.35, 1);
  switch (object.kind) {
    case 'finishGantry': drawFinishGantry(ctx, x, y, roadPx, u, palette); break;
    case 'chevron': drawChevron(ctx, x, y, u, object.side); break;
    case 'banner': drawBanner(ctx, x, y, u, palette); break;
    case 'crowd': drawCrowd(ctx, x, y, u, object.seed); break;
    case 'alpaca': drawAlpaca(ctx, x, y, u); break;
    case 'terrace': {
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 ? '#87944d' : '#a59752';
        ctx.fillRect(x - u * 2.8 + i * u * 0.35, y - u * (0.42 + i * 0.42), u * (5.6 - i * 0.7), u * 0.28);
      }
      break;
    }
    case 'flower': {
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = ['#c94d75', '#e9b44c', '#fff0cf'][i % 3];
        ctx.beginPath();
        ctx.arc(x + (i - 2.5) * u * 0.42, y - u * (0.45 + (i % 2) * 0.22), u * 0.24, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'adobe': drawHouse(ctx, x, y, u); break;
    case 'market': drawHouse(ctx, x, y, u, true); break;
    case 'balcony': drawHouse(ctx, x, y, u * 1.2, true); break;
    case 'textile': drawTextile(ctx, x, y, u); break;
    case 'saltPile': ctx.fillStyle = '#fff6df'; poly(ctx, [[x - u * 1.7, y], [x, y - u * 2.5], [x + u * 1.9, y]]); break;
    case 'mirror': ctx.fillStyle = '#d7f4f4'; ctx.fillRect(x - u * 0.75, y - u * 3, u * 1.5, u * 3); ctx.fillStyle = '#fff'; ctx.fillRect(x - u * 0.45, y - u * 2.65, u * 0.22, u * 2.1); break;
    case 'flamingo': {
      ctx.strokeStyle = '#d94f6f'; ctx.lineWidth = Math.max(1, u * 0.12);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - u * 1.5); ctx.lineTo(x + u * 0.5, y - u * 2.15); ctx.stroke();
      ctx.fillStyle = '#e7819b'; ctx.beginPath(); ctx.ellipse(x, y - u * 1.2, u * 0.55, u * 0.32, 0, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'rock': ctx.fillStyle = '#684536'; poly(ctx, [[x - u * 1.8, y], [x - u, y - u * 1.8], [x + u * 0.3, y - u * 2.2], [x + u * 1.7, y - u * 0.7], [x + u * 1.5, y]]); break;
    case 'cactus': {
      ctx.strokeStyle = '#3f6e45'; ctx.lineWidth = u * 0.32;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - u * 3.6); ctx.moveTo(x, y - u * 2); ctx.lineTo(x - u, y - u * 2.7); ctx.moveTo(x, y - u * 2.4); ctx.lineTo(x + u, y - u * 3.1); ctx.stroke();
      break;
    }
    case 'cliff': ctx.fillStyle = '#7e4b31'; poly(ctx, [[x - u * 2.3, y], [x - u * 1.4, y - u * 4], [x + u * 1.2, y - u * 4.8], [x + u * 2.2, y]]); break;
    case 'condor': {
      ctx.strokeStyle = '#171b1c'; ctx.lineWidth = Math.max(1, u * 0.2);
      ctx.beginPath(); ctx.moveTo(x - u * 1.6, y - u * 4); ctx.quadraticCurveTo(x, y - u * 4.7, x + u * 1.6, y - u * 4); ctx.stroke();
      break;
    }
    case 'ice': ctx.fillStyle = '#d4e7e6'; poly(ctx, [[x - u, y], [x - u * 0.25, y - u * 2.7], [x + u * 0.8, y], [x + u * 0.2, y - u * 0.7]]); break;
    case 'cairn': for (let i = 0; i < 4; i++) { ctx.fillStyle = '#7c7763'; ctx.beginPath(); ctx.ellipse(x, y - u * (0.2 + i * 0.34), u * (0.9 - i * 0.15), u * 0.24, 0, 0, Math.PI * 2); ctx.fill(); } break;
    case 'stormPole': ctx.strokeStyle = '#313936'; ctx.lineWidth = u * 0.14; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - u * 4.5); ctx.stroke(); ctx.fillStyle = '#e7d078'; poly(ctx, [[x, y - u * 4.2], [x + u * 0.75, y - u * 3.55], [x + u * 0.16, y - u * 3.55], [x + u * 0.8, y - u * 2.65], [x - u * 0.3, y - u * 3.45], [x + u * 0.2, y - u * 3.45]]); break;
    case 'reed': for (let i = 0; i < 7; i++) { ctx.strokeStyle = i % 2 ? '#c5b56d' : '#728d52'; ctx.lineWidth = u * 0.08; ctx.beginPath(); ctx.moveTo(x + (i - 3) * u * 0.25, y); ctx.lineTo(x + (i - 3) * u * 0.3, y - u * (1.7 + (i % 3) * 0.35)); ctx.stroke(); } break;
    case 'boat': ctx.fillStyle = '#8d5735'; poly(ctx, [[x - u * 2.1, y - u * 0.5], [x + u * 2.1, y - u * 0.5], [x + u * 1.35, y], [x - u * 1.35, y]]); ctx.fillStyle = '#e0c65a'; ctx.fillRect(x - u * 1.4, y - u * 1.15, u * 0.22, u * 0.7); break;
    case 'pier': ctx.fillStyle = '#6b4a32'; ctx.fillRect(x - u * 2.4, y - u * 0.55, u * 4.8, u * 0.28); for (let i = 0; i < 4; i++) ctx.fillRect(x - u * 2 + i * u * 1.25, y - u * 0.55, u * 0.16, u * 0.85); break;
    case 'fisher': ctx.fillStyle = '#25302d'; ctx.fillRect(x - u * 0.15, y - u * 1.4, u * 0.3, u * 1.15); ctx.strokeStyle = '#25302d'; ctx.beginPath(); ctx.moveTo(x, y - u * 1.25); ctx.lineTo(x + u * 1.2, y - u * 2.1); ctx.stroke(); break;
    case 'observatory': ctx.fillStyle = '#e8e0c9'; ctx.beginPath(); ctx.arc(x, y - u * 1.2, u * 1.7, Math.PI, 0); ctx.fill(); ctx.fillRect(x - u * 1.7, y - u * 1.2, u * 3.4, u * 1.2); ctx.fillStyle = '#26313a'; ctx.fillRect(x - u * 0.25, y - u * 2.65, u * 0.5, u * 1.2); break;
    case 'brazier': flame(ctx, x, y - u * 0.5, u); ctx.fillStyle = '#3a2c24'; ctx.fillRect(x - u * 0.7, y - u * 0.45, u * 1.4, u * 0.35); break;
    case 'stoneRing': for (let i = 0; i < 5; i++) { ctx.fillStyle = '#6b6c61'; ctx.fillRect(x + (i - 2) * u * 0.7, y - u * (1.2 + (i % 2) * 0.5), u * 0.38, u * (1.1 + (i % 2) * 0.5)); } break;
    case 'astrolabe': ctx.strokeStyle = '#e0a94f'; ctx.lineWidth = u * 0.1; ctx.beginPath(); ctx.arc(x, y - u * 1.8, u * 1.1, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - u, y - u * 1.8); ctx.lineTo(x + u, y - u * 1.8); ctx.moveTo(x, y - u * 2.8); ctx.lineTo(x, y - u * 0.8); ctx.stroke(); break;
    case 'orchid': for (let i = 0; i < 5; i++) { ctx.fillStyle = ['#c94d75', '#fff0cf'][i % 2]; ctx.beginPath(); ctx.ellipse(x + (i - 2) * u * 0.33, y - u * 1.1, u * 0.22, u * 0.45, i, 0, Math.PI * 2); ctx.fill(); } break;
    case 'mossTree': ctx.fillStyle = '#4b3b2c'; ctx.fillRect(x - u * 0.28, y - u * 3.4, u * 0.56, u * 3.4); ctx.fillStyle = '#476d44'; ctx.beginPath(); ctx.ellipse(x, y - u * 3.5, u * 1.6, u * 0.9, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#74925b'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * u * 0.5, y - u * 3.1); ctx.lineTo(x + i * u * 0.45, y - u * 2.1); ctx.stroke(); } break;
    case 'waterfall': ctx.fillStyle = 'rgba(180,225,220,0.72)'; ctx.fillRect(x - u * 0.5, y - u * 5, u, u * 5); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x - u * 0.15, y - u * 4.8, u * 0.18, u * 4.6); break;
    case 'sunGate': drawFinishGantry(ctx, x, y, roadPx * 0.9, u, palette); break;
    case 'lamp': ctx.strokeStyle = '#2a2f2e'; ctx.lineWidth = u * 0.12; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - u * 3.3); ctx.stroke(); ctx.fillStyle = '#ffd88a'; ctx.beginPath(); ctx.arc(x, y - u * 3.45, u * 0.35, 0, Math.PI * 2); ctx.fill(); break;
    case 'nameBoard': {
      ctx.fillStyle = '#17201e'; ctx.fillRect(x - u * 2.4, y - u * 2.6, u * 4.8, u * 1.5);
      ctx.strokeStyle = palette.accent; ctx.strokeRect(x - u * 2.4, y - u * 2.6, u * 4.8, u * 1.5);
      if (u > 2.4) { ctx.fillStyle = '#fff0cf'; ctx.font = `700 ${u * 0.55}px "Trebuchet MS",sans-serif`; ctx.textAlign = 'center'; ctx.fillText(object.label ?? 'CORNER', x, y - u * 1.65, u * 4.3); }
      break;
    }
    default: {
      ctx.fillStyle = palette.accent;
      ctx.fillRect(x - u * 0.2, y - u * 2.6, u * 0.4, u * 2.6);
      ctx.fillStyle = '#fff0cf';
      poly(ctx, [[x, y - u * 2.6], [x + u * 1.2, y - u * 2.2], [x, y - u * 1.8]]);
    }
  }
  ctx.restore();
}
