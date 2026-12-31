import { describe, it, expect } from 'vitest';
import { contactSide, findContact, impactRecoil } from './impacts';
import { bodyBox, collides, IDLE, localPoint, type Car } from './physics';
import { LEVELS } from './levels';
import { newRun, tick } from './simulation';

const wallLevel = { ...LEVELS[0], obstacles: [{ x: 12, y: 8, heading: 0, length: 0.1, width: 6 }] };
const frontCar:Car = { x: 8.5, y: 8, heading: 0, speed: 2.8, steer: 0 };
function hitWall(speed=2.8) {
  const run=newRun(wallLevel);run.car={...frontCar,x:8.2,speed};
  for(let i=0;i<180 && !run.contacts;i++) tick(run,wallLevel,{...IDLE,pedal:1});
  return run;
}

describe('contact feedback',()=>{
  it('places a front contact on the wall face, with the normal pointing away',()=>{
    const contact=findContact(frontCar,wallLevel);
    expect(contact).not.toBeNull();
    expect(contact!.point.x).toBeCloseTo(12,2);
    expect(contact!.point.y).toBeCloseTo(8,5);
    expect(contact!.normal.x).toBe(-1);expect(contact!.normal.y).toBeCloseTo(0);
    expect(contactSide(contact!.point,bodyBox(frontCar))).toBe('Front bumper');
  });
  it('distinguishes rear and side hits on a rotated car',()=>{
    const box={...bodyBox(frontCar),heading:Math.PI/3};
    expect(contactSide(localPoint(box,-box.length/2,0),box)).toBe('Rear bumper');
    expect(contactSide(localPoint(box,0,box.width/2),box)).toBe('Left side');
    expect(contactSide(localPoint(box,0,-box.width/2),box)).toBe('Right side');
  });
  it('locates a boundary impact at the curb instead of the rear axle',()=>{
    const contact=findContact({...frontCar,x:32},LEVELS[0]);
    expect(contact?.point.x).toBe(35.4);expect(contact?.normal.x).toBe(-1);expect(contact?.obstacle).toBe(-1);
    expect(findContact(LEVELS[0].start,LEVELS[0])).toBeNull();
  });
  it('captures pre-stop speed, leaves scuffs, and keeps collision response non-penetrating',()=>{
    const r=hitWall();expect(r.impacts).toHaveLength(1);expect(r.car.speed).toBe(0);
    expect(r.impacts[0].speed).toBeGreaterThan(2.7);expect(r.impacts[0].side).toBe('Front bumper');
    expect(r.damage.some(d=>d.target===-1)).toBe(true);expect(r.damage.some(d=>d.target===0)).toBe(true);
    expect(collides(r.car,wallLevel)).toBe(false);
    for(let i=0;i<300;i++) tick(r,wallLevel,{...IDLE,pedal:1});
    expect(r.contacts).toBe(1);expect(r.impacts).toHaveLength(0);expect(r.damage).toHaveLength(2);
  });
  it('scales effects by speed, suppresses motion when requested, and settles to zero',()=>{
    const gentle=hitWall(0.3).impacts[0],hard=hitWall(2.8).impacts[0];
    expect(hard.strength).toBeGreaterThan(gentle.strength);
    hard.age=0.06;
    expect(Math.abs(impactRecoil(hard,false).x)).toBeGreaterThan(0);
    expect(impactRecoil(hard,true)).toEqual({x:0,y:0});
    hard.age=0.8;expect(impactRecoil(hard,false)).toEqual({x:0,y:0});
  });
  it('clears damage and particles on restart and ages finish feedback without moving the car',()=>{
    const r=hitWall();expect(r.damage.length).toBeGreaterThan(0);
    expect(newRun(wallLevel).damage).toHaveLength(0);expect(newRun(wallLevel).impacts).toHaveLength(0);
    r.complete=true;const x=r.car.x;tick(r,wallLevel,{...IDLE,pedal:1},0.1);
    expect(r.finishAge).toBe(0.1);expect(r.car.x).toBe(x);
  });
});
