import { type Car, type Controls, type Level, type Point, FIXED_STEP, integrate, parkingFit, bodyBox, clamp, localPoint, VEHICLE } from './physics';
import { contactSide, damageAt, findContact, type Damage, type Impact } from './impacts';

export type Run = {
  car: Car; contacts: number; changes: number; lastDirection: number;
  touching: boolean; contactPoint: Point | null; collisionFlash: number; hold: number; complete: boolean;
  elapsed: number; trail: Point[]; travelled: number;
  impacts: Impact[]; damage: Damage[]; finishAge: number; blockedDirection: number; bumps: number;
};
export function newRun(level: Level): Run {
  return { car: { ...level.start, speed: 0, steer: 0 }, contacts: 0, changes: 0, lastDirection: 0,
    touching: false, contactPoint: null, collisionFlash: 0, hold: 0, complete: false, elapsed: 0, trail: [], travelled: 0,
    impacts: [], damage: [], finishAge: 0, blockedDirection: 0, bumps: 0 };
}
export function tick(run: Run, level: Level, input: Controls, dt = FIXED_STEP) {
  run.impacts = run.impacts.filter(impact => { impact.age += dt; return impact.age < 1.4; });
  run.collisionFlash = Math.max(0, run.collisionFlash - dt);
  if (run.complete) { run.finishAge = Math.min(3, run.finishAge + dt); return; }
  if (input.pedal === -run.blockedDirection) run.blockedDirection = 0;
  const blocked = run.blockedDirection !== 0 && input.pedal === run.blockedDirection;
  const next = integrate(run.car, blocked ? {...input,pedal:0} : input, dt);
  const contact = findContact(next, level);
  if (contact) {
    if (!run.touching) {
      run.contacts++; run.collisionFlash = 0.85; run.contactPoint = { x: run.car.x, y: run.car.y };
      const speed = Math.max(Math.abs(run.car.speed), Math.abs(next.speed));
      const strength = clamp(speed / 3, 0.08, 1);
      run.impacts.push({ ...contact, id: run.contacts, age: 0, speed, strength, side: contactSide(contact.point, bodyBox(next), contact.normal) });
      run.damage.push(damageAt(contact.point, bodyBox(run.car), -1, strength));
      if (contact.obstacle >= 0 && contact.obstacle < level.obstacles.length) {
        run.damage.push(damageAt(contact.point, level.obstacles[contact.obstacle], contact.obstacle, strength));
      }
      run.damage = run.damage.slice(-32);
    }
    run.blockedDirection = Math.sign(next.speed || run.car.speed) || run.blockedDirection;
    run.touching = true;
    // Retain steering so a stopped driver can steer away. Never accept penetration.
    run.car = { ...run.car, speed: 0, steer: next.steer };
  } else {
    const distance = Math.hypot(next.x - run.car.x, next.y - run.car.y);
    run.travelled += distance;
    for (const axle of [0,VEHICLE.wheelbase]) for (const side of [-1,1]) {
      const before = localPoint(run.car,axle,side*VEHICLE.track/2), after = localPoint(next,axle,side*VEHICLE.track/2);
      if (level.curbY.some(y => (before.y-y)*(after.y-y)<0)) run.bumps++;
    }
    if (run.contactPoint && Math.hypot(next.x - run.contactPoint.x, next.y - run.contactPoint.y) > 0.18) {
      run.touching = false; run.contactPoint = null;
    }
    run.car = next;
    const direction = Math.abs(next.speed) > 0.12 ? Math.sign(next.speed) : 0;
    if (direction && direction !== run.lastDirection) {
      if (run.lastDirection) run.changes++;
      run.lastDirection = direction;
    }
    const previous = run.trail[run.trail.length - 1];
    if (!previous || Math.hypot(next.x - previous.x, next.y - previous.y) > 0.16) {
      run.trail.push({ x: next.x, y: next.y });
      if (run.trail.length > 1800) run.trail.shift();
    }
  }
  run.elapsed += dt;
  run.hold = parkingFit(run.car, level).valid ? run.hold + dt : 0;
  if (run.hold >= 1) { run.complete = true; run.car.speed = 0; }
}

export type Best = { contacts: number; changes: number };
export type Progress = Record<string, Best>;
const STORAGE_KEY = 'shanayas.parking.v1';
export function readProgress(): Progress {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).filter(([, v]) => {
      const b = v as Best;
      return b && Number.isInteger(b.contacts) && b.contacts >= 0 && Number.isInteger(b.changes) && b.changes >= 0;
    })) as Progress;
  } catch { return {}; }
}
export function saveResult(id: string, run: Run): Progress {
  const progress = readProgress(), old = progress[id];
  if (!old || run.contacts < old.contacts || (run.contacts === old.contacts && run.changes < old.changes)) {
    progress[id] = { contacts: run.contacts, changes: run.changes };
  }
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch { /* Private browsing can disable persistence. */ }
  return progress;
}
