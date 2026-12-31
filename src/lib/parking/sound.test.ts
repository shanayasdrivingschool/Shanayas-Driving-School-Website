import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ParkingSound } from './sound';

const parameter = () => ({ value:0, setTargetAtTime:vi.fn(), setValueAtTime:vi.fn(), exponentialRampToValueAtTime:vi.fn(), cancelScheduledValues:vi.fn(), linearRampToValueAtTime:vi.fn() });
const audioNode = () => ({ connect:vi.fn(), disconnect:vi.fn(), start:vi.fn(), stop:vi.fn(), frequency:parameter(), gain:parameter(), type:'', buffer:undefined, onended:undefined });
class TestContext {
  static created:TestContext[]=[];
  state='running'; currentTime=1; sampleRate=100; destination={}; gains:ReturnType<typeof audioNode>[]=[];
  sources:ReturnType<typeof audioNode>[]=[];
  resume=vi.fn().mockResolvedValue(undefined); close=vi.fn().mockResolvedValue(undefined);
  constructor(){TestContext.created.push(this);}
  createGain(){const n=audioNode();this.gains.push(n);return n;}
  createOscillator(){return audioNode();}
  createBiquadFilter(){return audioNode();}
  createBuffer(_channels:number,length:number){return {getChannelData:()=>new Float32Array(length)};}
  createBufferSource(){const n=audioNode();this.sources.push(n);return n;}
}
beforeEach(()=>{TestContext.created=[];vi.stubGlobal('AudioContext',TestContext);});
afterEach(()=>vi.unstubAllGlobals());

describe('optional game sound lifecycle',()=>{
  it('creates no audio until enabled and does not play muted impacts',async()=>{
    const sound=new ParkingSound();sound.update(2,true,false);sound.impact(1);
    expect(TestContext.created).toHaveLength(0);
    expect(await sound.enable(true)).toBe(true);
    const c=TestContext.created[0];sound.impact(0.8);expect(c.sources).toHaveLength(1);
    await sound.enable(false);sound.impact(1);expect(c.sources).toHaveLength(1);
    expect(c.gains[0].gain.setValueAtTime).toHaveBeenLastCalledWith(0,1);
    sound.dispose();
  });
  it('mutes all output on pause, restores on resume, and closes on disposal',async()=>{
    const sound=new ParkingSound();await sound.enable(true);const c=TestContext.created[0];
    sound.update(2,true,true);expect(c.gains[0].gain.setTargetAtTime).toHaveBeenLastCalledWith(0,1,0.025);
    sound.update(1,true,false);expect(c.gains[0].gain.setTargetAtTime).toHaveBeenLastCalledWith(0.22,1,0.025);
    sound.silence();expect(c.gains[0].gain.setValueAtTime).toHaveBeenLastCalledWith(0,1);
    sound.dispose();expect(c.close).toHaveBeenCalledOnce();
  });
  it('falls back quietly when Web Audio is unavailable',async()=>{
    vi.stubGlobal('AudioContext',undefined);vi.stubGlobal('webkitAudioContext',undefined);
    const sound=new ParkingSound();expect(await sound.enable(true)).toBe(false);
    expect(()=>{sound.update(1,true,false);sound.impact(1);sound.dispose();}).not.toThrow();
  });
  it('gates proximity beeps by range, interval and the sound preference',async()=>{
    const sound=new ParkingSound();await sound.enable(true);const c=TestContext.created[0];
    const before=c.gains.length;sound.sensor(Infinity);expect(c.gains).toHaveLength(before);
    sound.sensor(.8);expect(c.gains).toHaveLength(before+1);
    sound.sensor(.8);expect(c.gains).toHaveLength(before+1);
    c.currentTime+=.4;sound.sensor(.8);expect(c.gains).toHaveLength(before+2);
    await sound.enable(false);c.currentTime+=1;sound.sensor(.2);expect(c.gains).toHaveLength(before+2);
    sound.dispose();
  });

});
