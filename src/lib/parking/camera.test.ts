import { describe, expect, it } from 'vitest';
import { followCamera, screenPoint } from './camera';
import { bodyBox, localPoint } from './physics';

describe('car-following camera',()=>{
  for(const [width,height] of [[1440,800],[390,844],[844,390]]) {
    it(`keeps the car centred horizontally and pointing up at ${width}×${height}`,()=>{
      for(const heading of [0,.8,-1.1,Math.PI,6.2]) {
        const car={x:14,y:9,heading},camera=followCamera(car,width,height),body=bodyBox(car);
        const centre=screenPoint(body,camera),nose=screenPoint(localPoint(body,2,0),camera);
        expect(centre.x).toBeCloseTo(width/2);
        expect(centre.y).toBeGreaterThan(height/2);
        expect(nose.x).toBeCloseTo(centre.x);expect(nose.y).toBeLessThan(centre.y);
        expect(camera.scale*4.38).toBeGreaterThan(60);
      }
    });
  }
});
