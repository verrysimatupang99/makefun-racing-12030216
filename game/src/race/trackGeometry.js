import { clamp, createSeededRandom, positiveModulo, smoothstep, lerp } from '../core/math.js';

export const SEGMENT_LENGTH = 20;
export const ROAD_WIDTH = 22;
export const ROAD_HALF_WIDTH = ROAD_WIDTH / 2;

function expandSections(circuit) {
  const raw = [];
  const features = [];
  for (const section of circuit.sections) {
    const start = raw.length;
    for (let i = 0; i < section.count; i++) {
      raw.push({ curve: section.curve, rise: section.rise, sectionFeature: section.feature });
    }
    if (section.feature && !['start', 'finish'].includes(section.feature)) {
      features.push({ index: start + Math.floor(section.count / 2), name: section.feature, curve: section.curve });
    }
  }
  return { raw, features };
}

function smoothValues(values, radius, falloff = 1) {
  return values.map((_, index) => {
    let total = 0;
    let weight = 0;
    for (let offset = -radius; offset <= radius; offset++) {
      const distance = Math.abs(offset);
      const w = (radius + 1 - distance) ** falloff;
      total += values[(index + offset + values.length) % values.length] * w;
      weight += w;
    }
    return total / weight;
  });
}

export class TrackModel {
  constructor(circuit) {
    this.circuit = circuit;
    const { raw, features } = expandSections(circuit);
    this.namedFeatures = features;
    const count = raw.length;
    const smoothCurves = smoothValues(raw.map((segment) => segment.curve), 2, 1.4);
    const rises = raw.map((segment) => segment.rise);

    const unwrappedElevations = [0];
    for (let i = 0; i < count; i++) {
      unwrappedElevations.push(unwrappedElevations[i] + rises[i] * SEGMENT_LENGTH);
    }
    const endError = unwrappedElevations[count];
    this.segments = raw.map((segment, index) => {
      const distance = index * SEGMENT_LENGTH;
      const correction = endError * (distance / (count * SEGMENT_LENGTH));
      return {
        index,
        z: distance,
        curve: smoothCurves[index],
        rawCurve: segment.curve,
        rise: rises[index],
        elevation: unwrappedElevations[index] - correction,
        feature: segment.sectionFeature,
        x: 0,
        y: 0,
        heading: 0,
        objects: []
      };
    });

    this.totalLength = count * SEGMENT_LENGTH;
    this.buildCenterline();
    this.placeScenery();
  }

  buildCenterline() {
    let x = 0;
    let y = 0;
    let heading = 0;
    const points = [];
    for (const segment of this.segments) {
      points.push({ x, y });
      heading += segment.curve * SEGMENT_LENGTH * 0.0048;
      x += Math.sin(heading) * SEGMENT_LENGTH;
      y -= Math.cos(heading) * SEGMENT_LENGTH;
      segment.x = x;
      segment.y = y;
      segment.heading = heading;
    }
    const closeX = x;
    const closeY = y;
    this.segments.forEach((segment, index) => {
      const t = index / this.segments.length;
      segment.x -= closeX * t;
      segment.y -= closeY * t;
    });
  }

  placeScenery() {
    const random = createSeededRandom(this.circuit.id);
    const kinds = this.circuit.scenery;
    for (const segment of this.segments) {
      const strong = Math.abs(segment.curve) > 1.15;
      if (segment.index % 5 === 0 && random() > 0.12) {
        const side = random() > 0.5 ? 1 : -1;
        const kind = kinds[Math.floor(random() * kinds.length) % kinds.length];
        segment.objects.push({ kind, side, offset: 13.5 + random() * 13, scale: 0.85 + random() * 0.75, seed: random() });
      }
      if (segment.index % 13 === 0 && random() > 0.32) {
        const side = random() > 0.5 ? 1 : -1;
        const kind = kinds[Math.floor(random() * kinds.length) % kinds.length];
        segment.objects.push({ kind, side, offset: 21 + random() * 22, scale: 1 + random() * 1.2, seed: random() });
      }
      if (strong && segment.index % 5 === 0) {
        segment.objects.push({ kind: 'chevron', side: Math.sign(segment.curve) || 1, offset: 13.2, scale: 1, seed: random(), curve: segment.curve });
      }
      if (segment.index === 0) {
        segment.objects.push({ kind: 'finishGantry', side: 0, offset: 0, scale: 1, seed: 0.5 });
      }
      if (segment.feature && !['start', 'finish'].includes(segment.feature) && segment.index % 9 === 0) {
        segment.objects.push({ kind: 'nameBoard', side: segment.curve > 0 ? -1 : 1, offset: 15.5, scale: 1, seed: random(), label: segment.feature });
      }
    }

    const last = this.segments.length - 1;
    const festivalIndexes = [last - 5, last - 3, last - 1, 1, 2, 3, 4, 5];
    festivalIndexes.forEach((index, order) => {
      const segment = this.segments[(index + this.segments.length) % this.segments.length];
      const side = order % 2 === 0 ? -1 : 1;
      segment.objects.push({ kind: order % 3 === 0 ? 'crowd' : 'banner', side, offset: 13.8 + (order % 3) * 1.6, scale: 1.05, seed: random() });
      if (order % 2 === 0) segment.objects.push({ kind: 'lamp', side: -side, offset: 14.8, scale: 0.9, seed: random() });
    });
  }

  segmentIndexAt(distance) {
    return Math.floor(positiveModulo(distance, this.totalLength) / SEGMENT_LENGTH) % this.segments.length;
  }

  segmentAt(distance) {
    return this.segments[this.segmentIndexAt(distance)];
  }

  sampleAt(distance) {
    const wrapped = positiveModulo(distance, this.totalLength);
    const exact = wrapped / SEGMENT_LENGTH;
    const index = Math.floor(exact) % this.segments.length;
    const next = (index + 1) % this.segments.length;
    const t = exact - Math.floor(exact);
    const a = this.segments[index];
    const b = this.segments[next];
    let elevationB = b.elevation;
    if (next === 0) {
      const endElevation = a.elevation + a.rise * SEGMENT_LENGTH;
      elevationB = lerp(b.elevation, endElevation, 0.5);
    }
    return {
      curve: lerp(a.curve, b.curve, t),
      elevation: lerp(a.elevation, elevationB, t),
      x: lerp(a.x, b.x, t),
      y: lerp(a.y, b.y, t),
      heading: lerp(a.heading, b.heading, t),
      index,
      segment: a
    };
  }

  curveAt(distance) {
    return this.sampleAt(distance).curve;
  }

  gradeAt(distance) {
    const ahead = this.sampleAt(distance + SEGMENT_LENGTH).elevation;
    const here = this.sampleAt(distance).elevation;
    return (ahead - here) / SEGMENT_LENGTH;
  }

  strongestCurveAhead(distance, lookahead = 360) {
    let strongest = null;
    const steps = Math.ceil(lookahead / 30);
    for (let i = 1; i <= steps; i++) {
      const ahead = i * 30;
      const curve = this.curveAt(distance + ahead);
      const severity = Math.abs(curve);
      if (severity > 0.65 && (!strongest || severity > strongest.severity)) {
        strongest = { curve, severity, distance: ahead, side: curve > 0 ? 'RIGHT' : 'LEFT' };
      }
      if (strongest && severity < 0.35 && ahead > strongest.distance + 60) break;
    }
    return strongest;
  }

  nextNamedFeature(distance, lookahead = 700) {
    const current = positiveModulo(distance, this.totalLength);
    let best = null;
    for (const feature of this.namedFeatures) {
      const featureZ = feature.index * SEGMENT_LENGTH;
      const ahead = positiveModulo(featureZ - current, this.totalLength);
      if (ahead < lookahead && (!best || ahead < best.distance)) best = { ...feature, distance: ahead };
    }
    return best;
  }

  minimapPoints(padding = 12) {
    const xs = this.segments.map((segment) => segment.x);
    const ys = this.segments.map((segment) => segment.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const width = Math.max(1, maxX - minX);
    const height = Math.max(1, maxY - minY);
    return this.segments.map((segment) => ({
      x: padding + ((segment.x - minX) / width) * (200 - padding * 2),
      y: padding + ((segment.y - minY) / height) * (150 - padding * 2),
      segment
    }));
  }

  recommendedSpeedAt(distance) {
    const severity = Math.abs(this.curveAt(distance));
    const gradePenalty = clamp(this.gradeAt(distance) * 50, -12, 18);
    return clamp(258 / (1 + severity * 0.76) - gradePenalty, 76, 282);
  }
}
