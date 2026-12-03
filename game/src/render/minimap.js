import { positiveModulo } from '../core/math.js';

function boundsFor(track) {
  const xs = track.segments.map((segment) => segment.x);
  const ys = track.segments.map((segment) => segment.y);
  return {
    minX: Math.min(...xs), maxX: Math.max(...xs),
    minY: Math.min(...ys), maxY: Math.max(...ys)
  };
}

function makeMapper(track, width, height, padding) {
  const bounds = boundsFor(track);
  const sx = (width - padding * 2) / Math.max(1, bounds.maxX - bounds.minX);
  const sy = (height - padding * 2) / Math.max(1, bounds.maxY - bounds.minY);
  const scale = Math.min(sx, sy);
  const offsetX = padding + (width - padding * 2 - (bounds.maxX - bounds.minX) * scale) / 2;
  const offsetY = padding + (height - padding * 2 - (bounds.maxY - bounds.minY) * scale) / 2;
  return (x, y) => ({
    x: offsetX + (x - bounds.minX) * scale,
    y: offsetY + (y - bounds.minY) * scale
  });
}

export function drawMinimap(canvas, state) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  const track = state.track;
  const map = makeMapper(track, width, height, 13);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(8,16,16,0.72)';
  ctx.fillRect(0, 0, width, height);

  ctx.beginPath();
  track.segments.forEach((segment, index) => {
    const p = map(segment.x, segment.y);
    if (index === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.strokeStyle = 'rgba(0,0,0,0.72)';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = state.circuit.palette.accent;
  ctx.lineWidth = 3;
  ctx.stroke();

  const start = map(track.segments[0].x, track.segments[0].y);
  ctx.fillStyle = '#fff0cf';
  ctx.fillRect(start.x - 4, start.y - 4, 8, 8);
  ctx.fillStyle = '#101817';
  ctx.fillRect(start.x - 2, start.y - 2, 4, 4);

  for (const car of state.opponents) {
    if (car.eliminationOut) continue;
    const sample = track.sampleAt(positiveModulo(car.totalDistance, track.totalLength));
    const p = map(sample.x, sample.y);
    ctx.fillStyle = car.rival.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const playerSample = track.sampleAt(positiveModulo(state.player.totalDistance, track.totalLength));
  const p = map(playerSample.x, playerSample.y);
  ctx.fillStyle = '#fff0cf';
  ctx.beginPath();
  ctx.arc(p.x, p.y, 5.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = state.player.machine.color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
  ctx.fill();
}
