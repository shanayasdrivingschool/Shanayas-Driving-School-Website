import { act, cleanup, fireEvent, render as mount, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ParkingSimulator from './ParkingSimulator';
import { render as draw } from '@/lib/parking/render';
import { LEVELS } from '@/lib/parking/levels';
import { localPoint, VEHICLE } from '@/lib/parking/physics';

vi.mock('@/lib/parking/render',()=>({render:vi.fn()}));
let nextFrame:FrameRequestCallback, now:number;
beforeEach(()=>{
  now=100;
  vi.stubGlobal('requestAnimationFrame',(fn:FrameRequestCallback)=>{nextFrame=fn;return 1;});
  vi.stubGlobal('cancelAnimationFrame',vi.fn());
  vi.stubGlobal('localStorage',{getItem:()=>null,setItem:vi.fn()});
  vi.stubGlobal('PointerEvent',class extends MouseEvent { pointerId:number; constructor(type:string,options:PointerEventInit={}) {super(type,options);this.pointerId=options.pointerId||0;} });
  vi.stubGlobal('matchMedia',()=>({matches:false,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
  HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};
  HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');};
  vi.mocked(draw).mockClear();
});
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
function frames(count=120) {act(()=>{for(let i=0;i<count;i++){now+=1000/120;nextFrame(now);}});}
function currentRun() {const calls=vi.mocked(draw).mock.calls;return calls[calls.length-1][2];}
function start() {mount(<MemoryRouter initialEntries={['/parking-simulator#/play/diagonal-45']}><ParkingSimulator/></MemoryRouter>);frames(2);}

describe('parking controls and lifecycle',()=>{
  it('drives via the keyboard, pauses, releases held inputs, and resumes without acceleration',()=>{
    start();fireEvent.keyDown(document.body,{code:'ArrowUp'});frames();
    expect(currentRun().car.speed).toBeGreaterThan(1);
    fireEvent.keyDown(document.body,{code:'KeyP'});
    const x=currentRun().car.x;frames();expect(currentRun().car.x).toBe(x);
    fireEvent.click(screen.getByRole('button',{name:'Resume driving'}));frames(300);
    expect(currentRun().car.speed).toBe(0);
  });
  it('supports simultaneous touch steering and throttle, and releases cancelled pointers',()=>{
    start();fireEvent.click(screen.getByRole('button',{name:'Options'}));fireEvent.click(screen.getByRole('checkbox',{name:'On-screen controls'}));fireEvent.click(screen.getByRole('button',{name:'Close options'}));const left=screen.getByRole('button',{name:'Steer left'}),forward=screen.getByRole('button',{name:'Forward pedal'});
    Object.assign(left,{setPointerCapture:vi.fn()});Object.assign(forward,{setPointerCapture:vi.fn()});
    fireEvent.pointerDown(left,{pointerId:1});fireEvent.pointerDown(forward,{pointerId:2});frames(60);
    expect(currentRun().car.speed).toBeGreaterThan(0.5);expect(currentRun().car.steer).toBeGreaterThan(0.2);
    fireEvent.pointerCancel(left,{pointerId:1});fireEvent.pointerCancel(forward,{pointerId:2});frames(240);
    expect(currentRun().car.speed).toBe(0);expect(left).toHaveAttribute('data-active','false');
  });
  it('clears old inputs and resets the vehicle when changing levels',()=>{
    start();fireEvent.keyDown(document.body,{code:'ArrowUp'});frames(60);
    fireEvent.click(screen.getByRole('button',{name:'Back to levels'}));fireEvent.click(screen.getByRole('button',{name:/Diagonal 60°, reverse/}));frames(60);
    expect(currentRun().car.x).toBe(LEVELS[1].start.x);expect(currentRun().car.speed).toBe(0);
    expect(screen.getByRole('heading',{name:'Diagonal 60°, reverse',level:1})).toBeInTheDocument();
  });
  it('pauses on focus loss and never advances in the background',()=>{
    start();fireEvent.keyDown(document.body,{code:'KeyW'});frames(60);
    fireEvent.blur(window);const x=currentRun().car.x;frames(240);
    expect(currentRun().car.x).toBe(x);expect(screen.getByRole('heading',{name:'Paused'})).toBeInTheDocument();
    fireEvent.keyUp(document.body,{code:'KeyW'});
  });
  it('shows impact feedback after a playable collision and clears damage on restart',()=>{
    start();fireEvent.keyDown(document.body,{code:'ArrowUp'});
    for(let i=0;i<150 && !currentRun().contacts;i++) frames(10);
    frames(12);
    expect(currentRun().contacts).toBe(1);
    expect(screen.getByText(/Front bumper contact/)).toBeInTheDocument();
    expect(currentRun().damage.length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button',{name:'Restart level'}));frames(12);
    expect(currentRun().damage).toHaveLength(0);expect(currentRun().contacts).toBe(0);
    expect(screen.queryByText(/Front bumper contact/)).not.toBeInTheDocument();
  });
  it('lets the player disable impact motion and keeps sound opt-in',()=>{
    start();expect(screen.getByRole('button',{name:'Enable game sound'})).toHaveAttribute('aria-pressed','false');
    fireEvent.click(screen.getByRole('button',{name:'Options'}));fireEvent.click(screen.getByRole('checkbox',{name:'Impact motion'}));frames(12);
    const calls=vi.mocked(draw).mock.calls;
    expect(calls[calls.length-1][3].motion).toBe(false);
  });
  it('defaults to gentle feedback when the system requests reduced motion',()=>{
    vi.stubGlobal('matchMedia',()=>({matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
    start();fireEvent.click(screen.getByRole('button',{name:'Options'}));expect(screen.getByRole('checkbox',{name:'Impact motion'})).not.toBeChecked();
    const calls=vi.mocked(draw).mock.calls;expect(calls[calls.length-1][3].motion).toBe(false);
  });
  it('starts at the scenario menu and opens both levels without requiring a previous win',()=>{
    mount(<MemoryRouter initialEntries={['/parking-simulator']}><ParkingSimulator/></MemoryRouter>);
    expect(screen.queryByRole('region',{name:'Parking game'})).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button',{name:'Open diagonal parking levels'}));
    expect(screen.getByRole('dialog',{name:'Diagonal parking levels'})).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button',{name:/Diagonal 60°, reverse/}));frames(3);
    expect(currentRun().car).toMatchObject(LEVELS[1].start);
    expect(screen.getByRole('heading',{name:'Diagonal 60°, reverse',level:1})).toBeInTheDocument();
  });
  it('awards a perfect finish after the hold and starts the next scenario with a clean car',()=>{
    start();const level=LEVELS[0];
    const rear=localPoint(level.target,-(VEHICLE.length/2-VEHICLE.rearOverhang),0);
    Object.assign(currentRun().car,{...rear,heading:level.target.heading,speed:0,steer:0});frames(140);
    expect(screen.getByRole('dialog',{name:'Level complete'})).toBeInTheDocument();
    expect(screen.getByText('Perfect parking!')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button',{name:'Next scenario'}));frames(3);
    expect(currentRun().car).toMatchObject(LEVELS[1].start);
    expect(currentRun().contacts).toBe(0);expect(currentRun().complete).toBe(false);
  });
  it('loads saved options and keeps them when restarting',()=>{
    vi.stubGlobal('localStorage',{getItem:(key:string)=>key.includes('settings')?'{"sensors":false,"touch":true}':null,setItem:vi.fn()});
    start();expect(screen.getByRole('button',{name:'Steer left'})).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button',{name:'Restart level'}));frames(3);
    expect(vi.mocked(draw).mock.calls[vi.mocked(draw).mock.calls.length-1][3].sensors).toBe(false);
    fireEvent.click(screen.getByRole('button',{name:'Options'}));
    expect(screen.getByRole('checkbox',{name:'Parking sensors'})).not.toBeChecked();
  });

});
