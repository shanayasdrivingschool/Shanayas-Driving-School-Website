import { describe, expect, it } from 'vitest';
import { proximity } from './sensors';
import { LEVELS } from './levels';
import { bodyBox, localPoint } from './physics';

describe('parking sensors',()=>{
  it('measures from the bumper, including when the vehicle rotates',()=>{
    for(const heading of [0,Math.PI/3,Math.PI]) {
      const car={x:15,y:10,heading},body=bodyBox(car),point=localPoint(body,body.length/2+.7+.05,0);
      const level={...LEVELS[0],obstacles:[{...point,heading,length:.1,width:4}]};
      expect(proximity(car,level)[0].distance).toBeCloseTo(.7,6);
    }
  });
  it('does not detect an object behind the front sensor or beyond range',()=>{
    const car={x:15,y:10,heading:0};
    const level={...LEVELS[0],obstacles:[{x:12,y:10,heading:0,length:1,width:3}]};
    expect(proximity(car,level)[0].distance).toBe(Infinity);
    expect(proximity(car,{...level,obstacles:[]}).every(s=>s.distance===Infinity)).toBe(true);
  });
  it('detects the solid map boundary',()=>{
    const car={x:31.5,y:10,heading:0};
    expect(proximity(car,{...LEVELS[0],obstacles:[]})[0].distance).toBeCloseTo(.3,6);
  });
});
