/** Original low-speed, no-slip model. Metres, seconds, radians; x right, y up.
 * Pose is the REAR AXLE midpoint. Positive steering is left. */
export const VEHICLE = {
  wheelbase: 2.70, track: 1.56, width: 1.83, length: 4.38,
  rearOverhang: 0.78, maxSteer: 35 * Math.PI / 180,
  steeringRatio: 15, steerRate: Math.PI / 3,
  forwardLimit: 5.0, reverseLimit: 3.6, acceleration: 3.2,
  brake: 9.0, rollingDrag: 2.8,
} as const;
export const FIXED_STEP = 1 / 120;
export type Point = { x: number; y: number };
export type Pose = Point & { heading: number };
export type Car = Pose & { speed: number; steer: number };
export type Box = Pose & { length: number; width: number };
export type Controls = { turn: number; pedal: number; brake: boolean; centre: boolean; assist: boolean };
export const IDLE: Controls = { turn: 0, pedal: 0, brake: false, centre: false, assist: true };
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export const toward = (value: number, target: number, amount: number) => value + clamp(target - value, -amount, amount);

export function localPoint(pose: Pose, forward: number, left: number): Point {
  const c = Math.cos(pose.heading), s = Math.sin(pose.heading);
  return { x: pose.x + forward * c - left * s, y: pose.y + forward * s + left * c };
}
export function bodyBox(car: Pose): Box {
  return { ...localPoint(car, VEHICLE.length / 2 - VEHICLE.rearOverhang, 0), heading: car.heading, length: VEHICLE.length, width: VEHICLE.width };
}
export function corners(box: Box): Point[] {
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => localPoint(box, a * box.length / 2, b * box.width / 2));
}
export function contains(box: Box, point: Point, margin = 0): boolean {
  const dx = point.x - box.x, dy = point.y - box.y;
  const f = dx * Math.cos(box.heading) + dy * Math.sin(box.heading);
  const l = -dx * Math.sin(box.heading) + dy * Math.cos(box.heading);
  return Math.abs(f) <= box.length / 2 - margin && Math.abs(l) <= box.width / 2 - margin;
}
/** Separating-axis test, including touching boundaries. */
export function overlaps(a: Box, b: Box): boolean {
  const pa = corners(a), pb = corners(b);
  for (const angle of [a.heading, a.heading + Math.PI / 2, b.heading, b.heading + Math.PI / 2]) {
    const project = (p: Point) => p.x * Math.cos(angle) + p.y * Math.sin(angle);
    const va = pa.map(project), vb = pb.map(project);
    if (Math.max(...va) < Math.min(...vb) || Math.max(...vb) < Math.min(...va)) return false;
  }
  return true;
}
/** Exact constant-curvature arc; also used by the path preview. */
export function advance(pose: Pose, steer: number, distance: number): Pose {
  const curvature = Math.tan(steer) / VEHICLE.wheelbase;
  const next = pose.heading + distance * curvature;
  if (Math.abs(curvature) < 1e-8) return { ...localPoint(pose, distance, 0), heading: pose.heading };
  return {
    x: pose.x + (Math.sin(next) - Math.sin(pose.heading)) / curvature,
    y: pose.y - (Math.cos(next) - Math.cos(pose.heading)) / curvature,
    heading: wrap(next),
  };
}
export function wheelAngles(steer: number) {
  const k = Math.tan(steer) / VEHICLE.wheelbase;
  return {
    left: Math.atan(VEHICLE.wheelbase * k / (1 - VEHICLE.track * k / 2)),
    right: Math.atan(VEHICLE.wheelbase * k / (1 + VEHICLE.track * k / 2)),
  };
}
/** Call with fixed small timesteps. Opposite pedal brakes to zero before reversing. */
export function integrate(car: Car, input: Controls, dt: number): Car {
  let steer = car.steer;
  if (input.centre) steer = toward(steer, 0, VEHICLE.steerRate * dt);
  else if (input.turn) steer = clamp(steer + clamp(input.turn, -1, 1) * VEHICLE.steerRate * dt, -VEHICLE.maxSteer, VEHICLE.maxSteer);
  else if (input.assist) steer = toward(steer, 0, Math.abs(car.speed) * Math.PI / 20 * dt);
  let speed = car.speed;
  const pedal = clamp(input.pedal, -1, 1);
  if (input.brake) speed = toward(speed, 0, VEHICLE.brake * dt);
  else if (pedal && speed * pedal < 0) speed = toward(speed, 0, VEHICLE.brake * dt);
  else if (pedal) speed = clamp(speed + pedal * VEHICLE.acceleration * dt, -VEHICLE.reverseLimit, VEHICLE.forwardLimit);
  else speed = toward(speed, 0, VEHICLE.rollingDrag * dt);
  const distance = (car.speed + speed) * dt / 2;
  return { ...advance(car, (car.steer + steer) / 2, distance), speed, steer };
}

export type Level = {
  id: string; title: string; subtitle: string; angle: number; reverse: boolean; par: number; curbY: [number, number];
  start: Pose; target: Box; bays: Box[]; obstacles: Box[];
  bounds: { width: number; height: number };
};
export function collides(car: Pose, level: Level): boolean {
  const body = bodyBox(car);
  return corners(body).some(p => p.x < 0.6 || p.y < 0.6 || p.x > level.bounds.width - 0.6 || p.y > level.bounds.height - 0.6)
    || level.obstacles.some(box => overlaps(body, box));
}
export function parkingFit(car: Car, level: Level) {
  const inside = corners(bodyBox(car)).every(p => contains(level.target, p, 0.07));
  const angleError = Math.abs(wrap(car.heading - level.target.heading));
  const aligned = angleError < 7 * Math.PI / 180;
  const stopped = Math.abs(car.speed) < 0.06;
  return { inside, aligned, stopped, angleError, valid: inside && aligned && stopped };
}
