import { bodyBox, clamp, corners, overlaps, type Box, type Level, type Point, type Pose } from './physics';

export type Contact = { point: Point; normal: Point; obstacle: number };
export type Impact = Contact & { id: number; age: number; speed: number; strength: number; side: string };
export type Damage = { target: number; point: Point; angle: number; strength: number };
const cross = (a: Point, b: Point) => a.x * b.y - a.y * b.x;
const subtract = (a: Point, b: Point) => ({ x: a.x - b.x, y: a.y - b.y });

/** Clip the colliding footprints to locate the actual contact patch. */
function intersection(a: Box, b: Box): Point[] {
  let points = corners(a);
  const edges = corners(b);
  for (let i = 0; i < 4; i++) {
    const origin = edges[i], edge = subtract(edges[(i + 1) % 4], origin);
    const input = points; points = [];
    for (let j = 0; j < input.length; j++) {
      const from = input[j], to = input[(j + 1) % input.length];
      const d1 = cross(edge, subtract(from, origin)), d2 = cross(edge, subtract(to, origin));
      if (d1 >= -1e-9) points.push(from);
      if ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) {
        const t = d1 / (d1 - d2);
        points.push({ x: from.x + t * (to.x - from.x), y: from.y + t * (to.y - from.y) });
      }
    }
  }
  return points;
}
function rectangleContact(a: Box, b: Box, obstacle: number): Contact {
  let depth = Infinity, normal = { x: 0, y: 1 };
  const pa = corners(a), pb = corners(b);
  for (const angle of [a.heading, a.heading + Math.PI / 2, b.heading, b.heading + Math.PI / 2]) {
    const axis = { x: Math.cos(angle), y: Math.sin(angle) };
    const va = pa.map(p => p.x * axis.x + p.y * axis.y), vb = pb.map(p => p.x * axis.x + p.y * axis.y);
    const overlap = Math.min(Math.max(...va), Math.max(...vb)) - Math.max(Math.min(...va), Math.min(...vb));
    if (overlap < depth) {
      depth = overlap;
      const sign = (a.x - b.x) * axis.x + (a.y - b.y) * axis.y < 0 ? -1 : 1;
      normal = { x: axis.x * sign, y: axis.y * sign };
    }
  }
  const patch = intersection(a, b);
  const point = patch.length ? {
    x: patch.reduce((sum, p) => sum + p.x, 0) / patch.length,
    y: patch.reduce((sum, p) => sum + p.y, 0) / patch.length,
  } : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  return { point, normal, obstacle };
}
/** Normal points out of the obstacle, toward the player. -1 denotes the lot edge. */
export function findContact(car: Pose, level: Level): Contact | null {
  const box = bodyBox(car);
  const footprint = corners(box);
  const edges: { axis: 'x' | 'y'; at: number; sign: number; normal: Point }[] = [
    {axis:'x',at:0.6,sign:-1,normal:{x:1,y:0}},
    {axis:'x',at:level.bounds.width-0.6,sign:1,normal:{x:-1,y:0}},
    {axis:'y',at:0.6,sign:-1,normal:{x:0,y:1}},
    {axis:'y',at:level.bounds.height-0.6,sign:1,normal:{x:0,y:-1}},
  ];
  for(const edge of edges) {
    const patch=footprint.filter(p=>(p[edge.axis]-edge.at)*edge.sign>0);
    if(patch.length) {
      const point={x:patch.reduce((sum,p)=>sum+p.x,0)/patch.length,y:patch.reduce((sum,p)=>sum+p.y,0)/patch.length};
      point[edge.axis]=edge.at;
      return {point,normal:edge.normal,obstacle:-1};
    }
  }
  const index = level.obstacles.findIndex(obstacle => overlaps(box, obstacle));
  return index < 0 ? null : rectangleContact(box, level.obstacles[index], index);
}
function relative(point: Point, box: Box): Point {
  const dx = point.x - box.x, dy = point.y - box.y;
  return { x: dx * Math.cos(box.heading) + dy * Math.sin(box.heading), y: -dx * Math.sin(box.heading) + dy * Math.cos(box.heading) };
}
export function contactSide(point: Point, box: Box, normal?: Point): string {
  if(normal) {
    const forward=normal.x*Math.cos(box.heading)+normal.y*Math.sin(box.heading);
    const left=-normal.x*Math.sin(box.heading)+normal.y*Math.cos(box.heading);
    return Math.abs(forward)>=Math.abs(left)
      ? forward<0?'Front bumper':'Rear bumper'
      : left<0?'Left side':'Right side';
  }
  const p = relative(point, box);
  return Math.abs(p.x) / box.length > Math.abs(p.y) / box.width
    ? p.x > 0 ? 'Front bumper' : 'Rear bumper'
    : p.y > 0 ? 'Left side' : 'Right side';
}
/** Scuffs live in each car's local coordinates, so they move with that car. */
export function damageAt(point: Point, box: Box, target: number, strength: number): Damage {
  const p = relative(point, box);
  p.x = clamp(p.x, -box.length / 2 + 0.08, box.length / 2 - 0.08);
  p.y = clamp(p.y, -box.width / 2 + 0.15, box.width / 2 - 0.15);
  const end = box.length / 2 - Math.abs(p.x) < box.width / 2 - Math.abs(p.y);
  if (end) p.x = Math.sign(p.x || 1) * (box.length / 2 - 0.10);
  else p.y = Math.sign(p.y || 1) * (box.width / 2 - 0.16);
  return { target, point: p, angle: end ? Math.PI / 2 : 0, strength };
}
export function impactRecoil(impact: Impact | undefined, reducedMotion: boolean): Point {
  if (!impact || reducedMotion || impact.age > 0.55) return { x: 0, y: 0 };
  const amount = Math.sin(impact.age * 32) * Math.exp(-impact.age * 9) * (0.07 + impact.strength * 0.12);
  return { x: impact.normal.x * amount, y: impact.normal.y * amount };
}
