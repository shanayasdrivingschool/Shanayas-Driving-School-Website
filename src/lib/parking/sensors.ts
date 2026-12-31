import { bodyBox, localPoint, type Pose, type Level, type Point, type Box } from './physics';

export type Sensor = { origin: Point; angle: number; distance: number };
function rayBox(origin: Point, direction: Point, box: Box): number {
  const c = Math.cos(box.heading), s = Math.sin(box.heading);
  const dx = origin.x - box.x, dy = origin.y - box.y;
  const axes = [[dx * c + dy * s, direction.x * c + direction.y * s, box.length / 2],
    [-dx * s + dy * c, -direction.x * s + direction.y * c, box.width / 2]];
  let near = 0, far = 1.5;
  for (const [position, velocity, extent] of axes) {
    if (Math.abs(velocity) < 1e-9) { if (Math.abs(position) > extent) return Infinity; continue; }
    const a = (-extent - position) / velocity, b = (extent - position) / velocity;
    near = Math.max(near, Math.min(a, b)); far = Math.min(far, Math.max(a, b));
    if (near > far) return Infinity;
  }
  return near;
}
/** Fan sensors cover both bumpers and the sides; distances are from the body edge. */
export function proximity(car: Pose, level: Level): Sensor[] {
  const body = bodyBox(car);
  const walls: Box[] = [
    { x: 0.3, y: level.bounds.height / 2, length: 0.6, width: level.bounds.height, heading: 0 },
    { x: level.bounds.width - 0.3, y: level.bounds.height / 2, length: 0.6, width: level.bounds.height, heading: 0 },
    { x: level.bounds.width / 2, y: 0.3, length: level.bounds.width, width: 0.6, heading: 0 },
    { x: level.bounds.width / 2, y: level.bounds.height - 0.3, length: level.bounds.width, width: 0.6, heading: 0 },
  ];
  return Array.from({ length: 12 }, (_, i) => {
    const local = i * Math.PI / 6;
    const edge = Math.min(body.length / 2 / Math.max(Math.abs(Math.cos(local)), 1e-9), body.width / 2 / Math.max(Math.abs(Math.sin(local)), 1e-9));
    const origin = localPoint(body, Math.cos(local) * edge, Math.sin(local) * edge), angle = body.heading + local;
    let distance = Infinity;
    for (const offset of [-0.12, 0, 0.12]) {
      const direction = { x: Math.cos(angle + offset), y: Math.sin(angle + offset) };
      for (const box of [...level.obstacles, ...walls]) distance = Math.min(distance, rayBox(origin, direction, box));
    }
    return { origin, angle, distance };
  });
}
