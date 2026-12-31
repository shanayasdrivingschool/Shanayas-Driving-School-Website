import { VEHICLE, localPoint, type Box, type Level } from './physics';

/** Two rows of angled bays around a six-metre aisle. All dimensions are metres. */
function diagonal(reverse: boolean): Level {
  const angle = (reverse ? 120 : 45) * Math.PI / 180;
  const sin = Math.sin(angle), cos = Math.abs(Math.cos(angle));
  const width = 36, bayWidth = 2.6, depth = 5, aisle = 6;
  const spacing = bayWidth / sin, count = Math.floor((width - 4) / spacing);
  const rowDepth = depth * sin + bayWidth * cos;
  const height = 2 * rowDepth + aisle + 3.75;
  const rowOffset = depth / 2 + bayWidth * cos / (2 * sin);
  const aisleTop = height - 1.8 - rowDepth, aisleBottom = aisleTop - aisle;
  const bays: Box[] = [];
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < count - row; i++) {
      const heading = row ? -angle : angle;
      bays.push({
        x: (width - count * spacing) / 2 + (i + 0.5 + row / 2) * spacing + Math.cos(heading) * rowOffset,
        y: (row ? aisleBottom : aisleTop) + Math.sin(heading) * rowOffset,
        heading, length: depth, width: bayWidth,
      });
    }
  }
  const targetIndex = reverse ? 5 : 4;
  const target = { ...bays[targetIndex], heading: reverse ? angle - Math.PI : angle };
  const obstacles = bays.filter((_, i) => i !== targetIndex && i !== count + 3)
    .map((b, i) => ({ ...b, length: VEHICLE.length, width: VEHICLE.width, heading: b.heading + (i % 5 === 2 ? Math.PI : 0) }));
  const startCentre = { x: 3, y: (aisleTop + aisleBottom) / 2 - 0.6, heading: 0 };
  return {
    id: reverse ? 'diagonal-60-reverse' : 'diagonal-45-forward',
    title: reverse ? 'Diagonal 60°, reverse' : 'Diagonal 45°',
    subtitle: reverse ? 'Reverse into the marked bay.' : 'Drive forwards into the marked bay.',
    angle, reverse, par: reverse ? 1 : 0, target, bays, obstacles,
    start: { ...localPoint(startCentre, -(VEHICLE.length / 2 - VEHICLE.rearOverhang), 0), heading: 0 },
    bounds: { width, height }, curbY: [1.8, height - 1.65],
  };
}
export const LEVELS = [diagonal(false), diagonal(true)];
