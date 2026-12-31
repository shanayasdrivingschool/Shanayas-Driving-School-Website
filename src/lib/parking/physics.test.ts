import { describe, it, expect, vi, afterEach } from 'vitest';
import { advance, bodyBox, collides, corners, FIXED_STEP, IDLE, integrate, localPoint, overlaps, parkingFit, VEHICLE, wheelAngles, wrap, type Car, type Pose } from './physics';
import { LEVELS } from './levels';
import { newRun, readProgress, saveResult, tick } from './simulation';

const car = (extra:Partial<Car>={}):Car=>({x:10,y:8,heading:0,speed:0,steer:0,...extra});
afterEach(()=>vi.unstubAllGlobals());

describe('original parking vehicle geometry',()=>{
  it('steers while stopped without translating or rotating the car',()=>{
    let c=car();for(let i=0;i<240;i++)c=integrate(c,{...IDLE,turn:1},FIXED_STEP);
    expect(c.x).toBe(10);expect(c.y).toBe(8);expect(c.heading).toBe(0);expect(c.steer).toBe(VEHICLE.maxSteer);
    expect(integrate(c,IDLE,1).steer).toBe(c.steer);
  });
  it('follows the analytical rear-axle turning circle and is step-independent',()=>{
    const steer=0.4,radius=VEHICLE.wheelbase/Math.tan(steer),distance=8;
    const p=advance(car(),steer,distance);
    expect(Math.hypot(p.x-10,p.y-(8+radius))).toBeCloseTo(radius,10);
    expect(p.heading).toBeCloseTo(distance/radius,10);
    let stepped:Pose=car();for(let i=0;i<1000;i++)stepped=advance(stepped,steer,distance/1000);
    expect(stepped.x).toBeCloseTo(p.x,9);expect(stepped.y).toBeCloseTo(p.y,9);
  });
  it('reverses yaw and retraces the exact arc with unchanged steering',()=>{
    const start=car(),forward=advance(start,0.35,5),back=advance(forward,0.35,-5);
    expect(back.x).toBeCloseTo(start.x,10);expect(back.y).toBeCloseTo(start.y,10);
    expect(advance(start,0.35,-2).heading).toBeLessThan(0);
  });
  it('uses inner/outer Ackermann angles that share one turning centre',()=>{
    const steer=0.4,{left,right}=wheelAngles(steer);
    expect(left).toBeGreaterThan(steer);expect(right).toBeLessThan(steer);
    expect(VEHICLE.wheelbase/Math.tan(left)+VEHICLE.track/2).toBeCloseTo(VEHICLE.wheelbase/Math.tan(right)-VEHICLE.track/2,10);
    expect(wheelAngles(-steer).left).toBeCloseTo(-right,10);
  });
  it('has rear-wheel off-tracking and a wider outer front-wheel arc',()=>{
    const r=VEHICLE.wheelbase/Math.tan(0.4);
    const innerRear=r-VEHICLE.track/2,innerFront=Math.hypot(VEHICLE.wheelbase,innerRear);
    const outerFront=Math.hypot(VEHICLE.wheelbase,r+VEHICLE.track/2);
    expect(innerFront).toBeGreaterThan(innerRear);expect(outerFront).toBeGreaterThan(innerFront);
    expect(bodyBox(car()).x).toBeCloseTo(10+VEHICLE.length/2-VEHICLE.rearOverhang);
  });
  it('brakes to zero before applying the opposite direction and enforces speed caps',()=>{
    const braking=integrate(car({speed:0.1}),{...IDLE,pedal:-1},0.1);
    expect(braking.speed).toBe(0);
    expect(integrate(braking,{...IDLE,pedal:-1},0.1).speed).toBeLessThan(0);
    let c=car();for(let i=0;i<2400;i++)c=integrate(c,{...IDLE,pedal:1},FIXED_STEP);
    expect(c.speed).toBe(VEHICLE.forwardLimit);
    for(let i=0;i<2400;i++)c=integrate(c,{...IDLE,pedal:-1},FIXED_STEP);
    expect(c.speed).toBe(-VEHICLE.reverseLimit);
  });
  it('returns steering only while rolling when assist is enabled',()=>{
    const moving=car({speed:1,steer:0.4});
    expect(integrate(moving,IDLE,0.1).steer).toBeLessThan(0.4);
    expect(integrate(moving,{...IDLE,assist:false},0.1).steer).toBe(0.4);
    expect(integrate(car({steer:0.4}),{...IDLE,centre:true},0.1).steer).toBeLessThan(0.4);
  });
});

describe('collision and completion rules',()=>{
  it('finds crossed rotated rectangles even when no corner is inside the other',()=>{
    const a={x:0,y:0,heading:0,length:6,width:1};
    expect(overlaps(a,{...a,heading:Math.PI/2})).toBe(true);
    expect(overlaps(a,{...a,y:2})).toBe(false);
  });
  for(const level of LEVELS) {
    it(`${level.id}: clear spawn, disjoint cars, target accepts the whole vehicle`,()=>{
      expect(collides(level.start,level)).toBe(false);
      level.obstacles.forEach((a,i)=>level.obstacles.slice(i+1).forEach(b=>expect(overlaps(a,b)).toBe(false)));
      const rear=localPoint(level.target,-(VEHICLE.length/2-VEHICLE.rearOverhang),0);
      const parked=car({...rear,heading:level.target.heading});
      expect(collides(parked,level)).toBe(false);expect(parkingFit(parked,level).valid).toBe(true);
      expect(parkingFit({...parked,heading:parked.heading+Math.PI},level).valid).toBe(false);
      expect(parkingFit({...parked,speed:0.4},level).valid).toBe(false);
      expect(parkingFit({...parked,x:parked.x+1.5},level).valid).toBe(false);
      const run=newRun(level);run.car=parked;
      for(let i=0;i<100;i++)tick(run,level,IDLE);
      expect(run.complete).toBe(false);
      for(let i=0;i<25;i++)tick(run,level,IDLE);
      expect(run.complete).toBe(true);
    });
    it(`${level.id}: an independently constructed straight–arc–straight manoeuvre fits without collisions`,()=>{
      // Analytical witness, not a game autopilot. Steering may be changed while stopped.
      const R=4.5,offset=VEHICLE.length/2-VEHICLE.rearOverhang;
      const goal=localPoint(level.target,-offset,0),angle=level.target.heading;
      const dir=level.reverse?-1:1;
      const steer=Math.atan(VEHICLE.wheelbase/R);
      const arc=advance({x:0,y:level.start.y,heading:0},steer,dir*R*Math.abs(angle));
      const finalDistance=(goal.y-arc.y)/Math.sin(angle);
      const arcStartX=goal.x-arc.x-finalDistance*Math.cos(angle);
      let p:Pose={...level.start};
      const travel=(distance:number,steering:number)=>{
        const steps=Math.ceil(Math.abs(distance)/0.025);
        for(let i=0;i<steps;i++) {
          p=advance(p,steering,distance/steps);
          expect(collides(p,level),`collision at ${JSON.stringify(p)}`).toBe(false);
        }
      };
      travel(arcStartX-level.start.x,0);
      travel(dir*R*Math.abs(angle),steer);
      travel(finalDistance,0);
      expect(Math.hypot(p.x-goal.x,p.y-goal.y)).toBeLessThan(1e-8);
      expect(Math.abs(wrap(p.heading-level.target.heading))).toBeLessThan(1e-8);
      expect(parkingFit({...p,speed:0,steer:0},level).valid).toBe(true);
    });
  }
  it('does not tunnel through a wall, counts sustained contact once, and allows backing away',()=>{
    const level={...LEVELS[0],obstacles:[{x:12,y:8,heading:0,length:0.1,width:6}]};
    const run=newRun(level);run.car=car({x:8,y:8,speed:3});
    for(let i=0;i<240;i++)tick(run,level,{...IDLE,pedal:1});
    expect(collides(run.car,level)).toBe(false);expect(run.contacts).toBe(1);expect(run.car.speed).toBe(0);
    const x=run.car.x;
    for(let i=0;i<120;i++)tick(run,level,{...IDLE,pedal:-1});
    expect(run.car.x).toBeLessThan(x-0.5);expect(run.touching).toBe(false);
  });
  it('clears the success hold when the car leaves the valid pose',()=>{
    const level=LEVELS[0],r=newRun(level),rear=localPoint(level.target,-(VEHICLE.length/2-VEHICLE.rearOverhang),0);
    r.car=car({...rear,heading:level.target.heading});
    for(let i=0;i<60;i++)tick(r,level,IDLE);
    expect(r.hold).toBeGreaterThan(0.4);tick(r,level,{...IDLE,pedal:1},0.1);
    expect(r.hold).toBe(0);expect(r.complete).toBe(false);
  });
  it('keeps best progress and tolerates malformed storage',()=>{
    const values=new Map<string,string>();
    vi.stubGlobal('localStorage',{getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>values.set(k,v),clear:()=>values.clear()});
    window.localStorage.clear();const r=newRun(LEVELS[0]);r.contacts=1;r.changes=2;
    saveResult('first',r);r.contacts=2;saveResult('first',r);
    expect(readProgress().first).toEqual({contacts:1,changes:2});
    window.localStorage.setItem('shanayas.parking.v1','{"bad":{"contacts":-2,"changes":null}}');
    expect(readProgress()).toEqual({});window.localStorage.clear();
  });
});
