function polygon(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const point of points.slice(1)) ctx.lineTo(point[0], point[1]);
  ctx.closePath();
  ctx.fill();
}

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function silhouettePath(ctx, silhouette, x, y, w, h) {
  const cx = x;
  const left = x - w / 2;
  const right = x + w / 2;
  const top = y - h;
  const bottom = y;
  const shapes = {
    dart: [[cx - w * 0.3, top + h * 0.25], [cx + w * 0.3, top + h * 0.25], [right * 0.995, bottom - h * 0.18], [cx + w * 0.36, bottom], [cx - w * 0.36, bottom], [left * 0.995, bottom - h * 0.18]],
    comet: [[cx - w * 0.43, top + h * 0.38], [cx - w * 0.28, top + h * 0.12], [cx, top + h * 0.05], [cx + w * 0.28, top + h * 0.12], [cx + w * 0.43, top + h * 0.38], [cx + w * 0.4, bottom], [cx - w * 0.4, bottom]],
    brute: [[left + w * 0.03, top + h * 0.42], [left + w * 0.14, top + h * 0.18], [right - w * 0.14, top + h * 0.18], [right - w * 0.03, top + h * 0.42], [right - w * 0.04, bottom], [left + w * 0.04, bottom]],
    kite: [[left + w * 0.08, top + h * 0.45], [cx - w * 0.12, top + h * 0.1], [cx + w * 0.12, top + h * 0.1], [right - w * 0.08, top + h * 0.45], [right - w * 0.15, bottom], [cx + w * 0.15, bottom - h * 0.08], [cx - w * 0.15, bottom - h * 0.08], [left + w * 0.15, bottom]],
    mule: [[left + w * 0.1, top + h * 0.45], [left + w * 0.18, top + h * 0.1], [right - w * 0.18, top + h * 0.1], [right - w * 0.1, top + h * 0.45], [right - w * 0.08, bottom], [left + w * 0.08, bottom]],
    falcon: [[cx - w * 0.37, top + h * 0.45], [cx - w * 0.22, top + h * 0.14], [cx, top], [cx + w * 0.22, top + h * 0.14], [cx + w * 0.37, top + h * 0.45], [cx + w * 0.32, bottom], [cx - w * 0.32, bottom]],
    titan: [[left + w * 0.02, top + h * 0.4], [left + w * 0.1, top + h * 0.15], [right - w * 0.1, top + h * 0.15], [right - w * 0.02, top + h * 0.4], [right - w * 0.02, bottom], [left + w * 0.02, bottom]],
    veil: [[cx - w * 0.33, top + h * 0.42], [cx - w * 0.16, top + h * 0.06], [cx + w * 0.16, top + h * 0.06], [cx + w * 0.33, top + h * 0.42], [cx + w * 0.3, bottom], [cx - w * 0.3, bottom]]
  };
  polygon(ctx, shapes[silhouette] ?? shapes.dart);
}

export function drawRaceCar(ctx, x, y, width, machine, options = {}) {
  const scale = width / 220;
  const h = width * 0.48;
  const drift = options.drift ?? 0;
  const steer = options.steer ?? 0;
  const angle = (drift * steer * 0.22) + (options.collisionTilt ?? 0);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.globalAlpha = options.alpha ?? 1;
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.04, width * 0.48, width * 0.105, 0, 0, Math.PI * 2);
  ctx.fill();

  const tireW = width * 0.16;
  const tireH = h * 0.42;
  ctx.fillStyle = '#080b0b';
  rounded(ctx, -width * 0.48, -tireH * 0.82, tireW, tireH, tireW * 0.28);
  rounded(ctx, width * 0.32, -tireH * 0.82, tireW, tireH, tireW * 0.28);
  ctx.fillStyle = '#1c2020';
  rounded(ctx, -width * 0.455, -tireH * 0.68, tireW * 0.45, tireH * 0.66, tireW * 0.14);
  rounded(ctx, width * 0.35, -tireH * 0.68, tireW * 0.45, tireH * 0.66, tireW * 0.14);

  ctx.fillStyle = machine.color;
  silhouettePath(ctx, machine.silhouette, 0, -h * 0.18, width * 0.82, h * 0.74);

  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  polygon(ctx, [[-width * 0.31, -h * 0.72], [-width * 0.16, -h * 1.0], [width * 0.16, -h * 1.0], [width * 0.31, -h * 0.72], [width * 0.22, -h * 0.58], [-width * 0.22, -h * 0.58]]);
  ctx.fillStyle = '#121b1c';
  polygon(ctx, [[-width * 0.17, -h * 0.77], [-width * 0.08, -h * 0.96], [width * 0.08, -h * 0.96], [width * 0.17, -h * 0.77]]);

  ctx.fillStyle = machine.accent;
  const stripeY = -h * 0.5;
  if (machine.silhouette === 'titan') {
    ctx.fillRect(-width * 0.34, stripeY, width * 0.68, h * 0.09);
    ctx.fillRect(-width * 0.08, -h * 0.78, width * 0.16, h * 0.5);
  } else if (machine.silhouette === 'kite') {
    polygon(ctx, [[-width * 0.36, stripeY], [-width * 0.1, stripeY - h * 0.12], [0, stripeY], [-width * 0.13, stripeY + h * 0.1]]);
    polygon(ctx, [[width * 0.36, stripeY], [width * 0.1, stripeY - h * 0.12], [0, stripeY], [width * 0.13, stripeY + h * 0.1]]);
  } else {
    polygon(ctx, [[-width * 0.28, stripeY], [width * 0.28, stripeY], [width * 0.2, stripeY + h * 0.1], [-width * 0.2, stripeY + h * 0.1]]);
  }

  ctx.fillStyle = '#0b0e0e';
  ctx.fillRect(-width * 0.36, -h * 1.05, width * 0.72, h * 0.08);
  ctx.fillStyle = machine.accent;
  if (machine.silhouette === 'brute' || machine.silhouette === 'titan') {
    ctx.fillRect(-width * 0.44, -h * 1.12, width * 0.88, h * 0.1);
    ctx.fillRect(-width * 0.36, -h * 1.03, width * 0.05, h * 0.26);
    ctx.fillRect(width * 0.31, -h * 1.03, width * 0.05, h * 0.26);
  } else if (machine.silhouette === 'dart') {
    ctx.fillRect(-width * 0.31, -h * 1.17, width * 0.62, h * 0.08);
    ctx.fillRect(-width * 0.22, -h * 1.1, width * 0.04, h * 0.25);
    ctx.fillRect(width * 0.18, -h * 1.1, width * 0.04, h * 0.25);
  } else {
    polygon(ctx, [[-width * 0.38, -h * 1.08], [width * 0.38, -h * 1.08], [width * 0.31, -h * 0.98], [-width * 0.31, -h * 0.98]]);
  }

  ctx.fillStyle = '#ff5d49';
  rounded(ctx, -width * 0.3, -h * 0.43, width * 0.15, h * 0.08, 2 * scale);
  rounded(ctx, width * 0.15, -h * 0.43, width * 0.15, h * 0.08, 2 * scale);
  ctx.fillStyle = '#ffd9a0';
  ctx.font = `${Math.max(7, width * 0.11)}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numberWidth = width * 0.2;
  rounded(ctx, -numberWidth / 2, -h * 0.48, numberWidth, h * 0.2, 3 * scale);
  ctx.fillStyle = '#17201e';
  ctx.fillText(String(options.number ?? 13), 0, -h * 0.38);

  if (options.boosting) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#ffd166';
    polygon(ctx, [[-width * 0.18, -h * 0.12], [-width * 0.1, -h * 0.12], [-width * 0.15, h * 0.3 + Math.random() * h * 0.12]]);
    polygon(ctx, [[width * 0.18, -h * 0.12], [width * 0.1, -h * 0.12], [width * 0.15, h * 0.3 + Math.random() * h * 0.12]]);
    ctx.fillStyle = '#39b9a8';
    polygon(ctx, [[-width * 0.14, -h * 0.1], [-width * 0.11, -h * 0.1], [-width * 0.13, h * 0.2]]);
    polygon(ctx, [[width * 0.14, -h * 0.1], [width * 0.11, -h * 0.1], [width * 0.13, h * 0.2]]);
    ctx.globalCompositeOperation = 'source-over';
  }

  ctx.restore();
}

export function drawNameplate(ctx, x, y, width, label, color) {
  if (width < 42) return;
  ctx.save();
  ctx.font = `700 ${Math.max(9, width * 0.09)}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = Math.max(38, ctx.measureText(label).width + 14);
  ctx.fillStyle = 'rgba(13,22,22,0.78)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 10, w, 20, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff0cf';
  ctx.fillText(label, x, y);
  ctx.restore();
}
