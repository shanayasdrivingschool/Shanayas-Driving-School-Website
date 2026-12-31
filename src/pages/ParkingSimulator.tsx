import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Check, ChevronLeft, Maximize, Menu, Pause, Play, RotateCcw, Settings, Star, Volume2, VolumeX, X } from 'lucide-react';
import { FIXED_STEP, IDLE, parkingFit, type Controls, type Level } from '@/lib/parking/physics';
import { LEVELS } from '@/lib/parking/levels';
import { newRun, readProgress, saveResult, tick, type Best } from '@/lib/parking/simulation';
import { render } from '@/lib/parking/render';
import { ParkingSound } from '@/lib/parking/sound';
import { proximity } from '@/lib/parking/sensors';
import './ParkingSimulator.css';

type Action = 'left' | 'right' | 'forward' | 'reverse' | 'brake' | 'centre';
const keyActions: Record<string, Action> = { ArrowLeft:'left', KeyA:'left', ArrowRight:'right', KeyD:'right', ArrowUp:'forward', KeyW:'forward', ArrowDown:'reverse', KeyS:'reverse', Space:'brake', KeyC:'centre' };
const initialHud = { speed:0, contacts:0, changes:0, hold:0, complete:false, status:'', impactId:0, impactSide:'', impactVisible:false, fps:0 };
const perfect = (best: Best | undefined, level: Level) => !!best && best.contacts === 0 && best.changes <= level.par;
const mark = (best: Best | undefined, level: Level) => perfect(best,level) ? '★' : best ? '✓' : '○';
const SETTINGS_KEY='shanayas.parking.settings.v2';
function readSettings() {
  const touch=window.matchMedia('(pointer: coarse)').matches;
  const defaults={sensors:true,trail:false,touch,highRes:!touch,cacheScene:false,motion:!window.matchMedia('(prefers-reduced-motion: reduce)').matches};
  try {
    const saved=JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}');
    for(const key of Object.keys(defaults) as (keyof typeof defaults)[]) if(typeof saved?.[key]==='boolean') defaults[key]=saved[key];
  } catch { /* Storage is optional. */ }
  return defaults;
}
function Preview({level}:{level:Level}) {
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const draw=()=>{if(ref.current)render(ref.current,level,newRun(level),{overview:true,guide:false,trail:false,braking:false});};
    draw();const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(draw):null;
    if(ref.current)observer?.observe(ref.current);return()=>observer?.disconnect();
  },[level]);
  return <canvas className="parking-preview" ref={ref} aria-hidden="true"/>;
}

export default function ParkingSimulator() {
  const location=useLocation(), navigate=useNavigate();
  const playing=location.hash.startsWith('#/play/'), groupOpen=location.hash==='#/group/diagonal';
  const levelIndex=Math.max(0,LEVELS.findIndex(l=>location.hash.endsWith(l.id)||l.id==='diagonal-45-forward'&&location.hash.endsWith('diagonal-45')));
  const level=LEVELS[levelIndex];
  const [paused,setPaused]=useState(false), [settingsOpen,setSettingsOpen]=useState(false), [help,setHelp]=useState(false);
  const [preferences,setPreferences]=useState(readSettings);
  const [soundOn,setSoundOn]=useState(false), [notice,setNotice]=useState('');
  const [progress,setProgress]=useState(readProgress), [hud,setHud]=useState(initialHud);
  const [pressed,setPressed]=useState<Set<Action>>(new Set());
  const root=useRef<HTMLElement>(null), canvas=useRef<HTMLCanvasElement>(null), groupDialog=useRef<HTMLDialogElement>(null), helpDialog=useRef<HTMLDialogElement>(null), resultDialog=useRef<HTMLDialogElement>(null);
  const run=useRef(newRun(level)), levelRef=useRef(level), audio=useRef<ParkingSound|null>(null), lastSoundImpact=useRef(0), lastBump=useRef(0);
  const inputs=useRef(new Map<string,Action>()), pausedRef=useRef(true), saved=useRef(false);
  const options=useRef(preferences), playingRef=useRef(playing);
  const go=useCallback((hash:string)=>navigate({pathname:'/parking-simulator',hash}),[navigate]);
  const start=(index:number)=>go(`#/play/${LEVELS[index].id==='diagonal-45-forward'?'diagonal-45':LEVELS[index].id}`);
  const clearInputs=useCallback(()=>{inputs.current.clear();setPressed(new Set());},[]);
  const input=useCallback((id:string,action:Action|null)=>{
    if(action)inputs.current.set(id,action);else inputs.current.delete(id);
    setPressed(new Set(inputs.current.values()));
  },[]);
  const reset=useCallback((index:number)=>{
    clearInputs();levelRef.current=LEVELS[index];run.current=newRun(LEVELS[index]);saved.current=false;lastSoundImpact.current=0;lastBump.current=0;
    setHud(initialHud);setPaused(false);setSettingsOpen(false);setNotice('');audio.current?.silence();
    canvas.current?.focus({preventScroll:true});
  },[clearInputs]);
  useEffect(()=>{reset(levelIndex);playingRef.current=playing;},[levelIndex,playing,reset]);
  useEffect(()=>{
    options.current=preferences;
    try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(preferences));}catch{/* Optional persistence. */}
  },[preferences]);
  useEffect(()=>{
    pausedRef.current=paused||help||settingsOpen||!playing;clearInputs();
    if(pausedRef.current)audio.current?.silence();
  },[paused,help,settingsOpen,playing,clearInputs]);
  useEffect(()=>{
    const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
    const changed=()=>setPreferences(p=>({...p,motion:!preference.matches}));
    preference.addEventListener('change',changed);return()=>preference.removeEventListener('change',changed);
  },[]);
  useEffect(()=>()=>audio.current?.dispose(),[]);
  useEffect(()=>{
    if(groupOpen)groupDialog.current?.showModal?.();else groupDialog.current?.close?.();
    if(help)helpDialog.current?.showModal?.();else helpDialog.current?.close?.();
  },[groupOpen,help]);
  useEffect(()=>{if(playing&&(paused||hud.complete)&&!help)resultDialog.current?.showModal?.();else resultDialog.current?.close?.();},[playing,paused,hud.complete,help]);
  useEffect(()=>{
    const down=(e:KeyboardEvent)=>{
      const target=e.target as HTMLElement;
      if(!playing||help||target.matches('input,select,textarea')||target.isContentEditable)return;
      if((e.code==='Space'||e.code==='Enter')&&target.closest('button,a'))return;
      if(keyActions[e.code]){e.preventDefault();if(!pausedRef.current)input(e.code,keyActions[e.code]);}
      if(!e.repeat&&e.code==='KeyR'){e.preventDefault();reset(levelIndex);}
      if(!e.repeat&&(e.code==='KeyP'||e.code==='Escape')){
        e.preventDefault();if(settingsOpen)setSettingsOpen(false);else setPaused(p=>!p);
      }
    };
    const up=(e:KeyboardEvent)=>{if(keyActions[e.code])input(e.code,null);};
    const blur=()=>{pausedRef.current=true;clearInputs();audio.current?.silence();if(playingRef.current)setPaused(true);};
    const visibility=()=>{if(document.hidden)blur();};
    window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);document.addEventListener('visibilitychange',visibility);
    return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',visibility);clearInputs();};
  },[playing,help,settingsOpen,input,clearInputs,reset,levelIndex]);
  useEffect(()=>{
    let frame=0,previous=0,accumulator=0,lastHud=0,frames=0,fps=0;
    const animate=(now:number)=>{
      const dt=previous?Math.min((now-previous)/1000,.1):0;previous=now;frames++;
      if(!playingRef.current){frame=requestAnimationFrame(animate);return;}
      const active=new Set(inputs.current.values());
      const controls:Controls={...IDLE,turn:Number(active.has('left'))-Number(active.has('right')),pedal:Number(active.has('forward'))-Number(active.has('reverse')),
        brake:active.has('brake')||(active.has('forward')&&active.has('reverse')),centre:active.has('centre')};
      if(!pausedRef.current){accumulator+=dt;while(accumulator>=FIXED_STEP){tick(run.current,levelRef.current,controls);accumulator-=FIXED_STEP;}}else accumulator=0;
      if(canvas.current)render(canvas.current,levelRef.current,run.current,{...options.current,guide:true,braking:controls.brake||controls.pedal*run.current.car.speed<0});
      const impact=run.current.impacts[run.current.impacts.length-1], quiet=pausedRef.current||run.current.complete||document.hidden;
      audio.current?.update(run.current.car.speed,controls.pedal!==0,quiet);
      if(audio.current && !quiet && options.current.sensors)audio.current.sensor(Math.min(...proximity(run.current.car,levelRef.current).map(s=>s.distance)));
      if(impact&&impact.id!==lastSoundImpact.current){if(!quiet)audio.current?.impact(impact.strength);lastSoundImpact.current=impact.id;}
      if(run.current.bumps!==lastBump.current){if(!quiet)audio.current?.impact(.08);lastBump.current=run.current.bumps;}
      if(run.current.complete&&!saved.current){saved.current=true;clearInputs();setProgress(saveResult(levelRef.current.id,run.current));}
      if(now-lastHud>100){
        fps=Math.round(frames*1000/(now-lastHud));frames=0;lastHud=now;
        const r=run.current,fit=parkingFit(r.car,levelRef.current);
        setHud({speed:r.car.speed,contacts:r.contacts,changes:r.changes,hold:r.hold,complete:r.complete,impactId:impact?.id||0,impactSide:impact?.side||'',impactVisible:!!impact&&impact.age<1.3,fps,
          status:r.complete?'Parked!':r.touching?'Contact — drive away to continue':fit.inside&&!fit.aligned?'Face the arrow':fit.inside&&!fit.stopped?'Stop inside the bay':fit.valid?'Hold still…':''});
      }
      frame=requestAnimationFrame(animate);
    };
    frame=requestAnimationFrame(animate);return()=>cancelAnimationFrame(frame);
  },[clearInputs]);
  function hold(action:Action) {
    return {
      onPointerDown:(e:ReactPointerEvent<HTMLButtonElement>)=>{if(pausedRef.current||hud.complete)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);input(`pointer-${e.pointerId}`,action);},
      onPointerUp:(e:ReactPointerEvent<HTMLButtonElement>)=>input(`pointer-${e.pointerId}`,null),
      onPointerCancel:(e:ReactPointerEvent<HTMLButtonElement>)=>input(`pointer-${e.pointerId}`,null),
      onLostPointerCapture:(e:ReactPointerEvent<HTMLButtonElement>)=>input(`pointer-${e.pointerId}`,null),
      onKeyDown:(e:React.KeyboardEvent<HTMLButtonElement>)=>{if((e.code==='Space'||e.code==='Enter')&&!pausedRef.current&&!hud.complete){e.preventDefault();input(`button-${action}`,action);}},
      onKeyUp:(e:React.KeyboardEvent<HTMLButtonElement>)=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();input(`button-${action}`,null);}},
      onBlur:()=>input(`button-${action}`,null),'data-active':pressed.has(action),
    };
  }
  async function toggleSound(){
    if(!audio.current)audio.current=new ParkingSound();
    const enabled=await audio.current.enable(!soundOn);if(!soundOn&&!enabled)setNotice('Sound is unavailable in this browser.');setSoundOn(enabled);
  }
  async function fullscreen(){
    try{if(document.fullscreenElement)await document.exitFullscreen();else if(root.current?.requestFullscreen)await root.current.requestFullscreen();else setNotice('Full screen is unavailable in this browser.');}
    catch{setNotice('Full screen is unavailable in this browser.');}
  }
  const best=progress[level.id], wonPerfect=hud.contacts===0&&hud.changes<=level.par;
  const completed=LEVELS.filter(l=>progress[l.id]).length, stars=LEVELS.filter(l=>perfect(progress[l.id],l)).length;
  const setting=(key:keyof typeof preferences,label:string)=><label><input type="checkbox" checked={preferences[key]} onChange={e=>setPreferences(p=>({...p,[key]:e.target.checked}))}/>{label}</label>;
  return <main className="parking-lab" ref={root} data-motion={preferences.motion}>
    {!playing&&<div className="parking-menu">
      <header className="parking-menu-header"><div className="parking-logo">P</div><div><h1>Shanaya’s Parking Trainer</h1><p>Two diagonal parking challenges. Take the wheel and find your space.</p></div></header>
      <div className="parking-progress"><span>{completed} / 2 completed</span><span>★ {stars} perfect</span><span>✸ {LEVELS.reduce((n,l)=>n+(progress[l.id]?.contacts||0),0)} crashes in best runs</span></div>
      <h2>Choose a scenario</h2>
      <button className="parking-group-card" onClick={()=>go('#/group/diagonal')} aria-label="Open diagonal parking levels"><Preview level={LEVELS[0]}/><div><h3>Diagonal parking</h3><p>Angled bays, forwards and in reverse.</p><div className="parking-progress-marks">{LEVELS.map(l=><span key={l.id} className={perfect(progress[l.id],l)?'is-perfect':''}>{mark(progress[l.id],l)}</span>)}<small>2 levels</small></div></div></button>
      <section className="parking-instructions"><h2>How to play</h2><p><kbd>←</kbd> <kbd>→</kbd> steer · <kbd>↑</kbd> forwards · <kbd>↓</kbd> reverse · <kbd>R</kbd> restart. WASD works too.</p><p>On a phone, steer at the bottom left and use the pedals at the bottom right. Steering returns towards straight as the car rolls.</p><p>Park the whole car inside the dashed bay, face the arrow and stay still for one second.</p><p><span className="parking-green">✓</span> Finish to complete a level. <span className="parking-gold">★</span> Finish with zero crashes and no more reversals than par for a perfect result.</p></section>
      <footer className="parking-menu-footer"><Link to="/" reloadDocument>Shanaya’s Driving School</Link><span>A simplified game, not a driving assessment.</span></footer>
    </div>}
    <dialog ref={groupDialog} className="parking-dialog parking-level-dialog" aria-label="Diagonal parking levels" onCancel={e=>{e.preventDefault();go('#/');}} onClick={e=>{if(e.target===e.currentTarget)go('#/');}}>
      <header><button onClick={()=>go('#/')} aria-label="Back to scenarios"><ChevronLeft size={20}/></button><div><h2>Diagonal parking</h2><p>Choose your level</p></div></header>
      <div className="parking-level-grid">{LEVELS.map((l,i)=><button className="parking-level-card" key={l.id} onClick={()=>start(i)}><Preview level={l}/><div><span className="parking-difficulty">{i?'Medium':'Easy'}</span><h3>{l.title}<span className={perfect(progress[l.id],l)?'parking-gold':'parking-green'}>{mark(progress[l.id],l)}</span></h3><p>{l.subtitle}</p><strong>Par: {l.par} {l.par===1?'reversal':'reversals'}</strong><small>{progress[l.id]?`Best: ${progress[l.id].changes} reversals · ${progress[l.id].contacts} crashes`:'Not completed yet'}</small></div></button>)}</div>
    </dialog>
    {playing&&<section className="parking-game" aria-label="Parking game">
      <canvas ref={canvas} tabIndex={0} aria-label={`${level.title}. Arrow keys or WASD to drive and steer. R restarts. P pauses.`}/>
      <header className="parking-topbar">
        <button onClick={()=>go('#/group/diagonal')} aria-label="Back to levels"><Menu size={20}/><span>Menu</span></button>
        <h1>{level.title}</h1>
        <div className="parking-counters"><span title={`Reversals / par ${level.par}`} aria-label={`${hud.changes} reversals, par ${level.par}`}>⇄ {hud.changes}<small>/{level.par}</small> <b className={hud.changes<=level.par?'parking-gold':''}>{hud.changes<=level.par?'★':'☆'}</b></span><span title="Crashes" aria-label={`${hud.contacts} crashes`}>✸ {hud.contacts} <b className={!hud.contacts?'parking-gold':''}>{!hud.contacts?'★':'☆'}</b></span></div>
        <button onClick={toggleSound} aria-label={soundOn?'Mute game sound':'Enable game sound'} aria-pressed={soundOn}>{soundOn?<Volume2 size={19}/>:<VolumeX size={19}/>}</button>
        <button onClick={()=>reset(levelIndex)} aria-label="Restart level" title="Restart (R)"><RotateCcw size={19}/></button>
        <button onClick={()=>setSettingsOpen(v=>!v)} aria-label="Options" aria-expanded={settingsOpen}><Settings size={19}/></button>
        <button onClick={fullscreen} aria-label="Toggle full screen"><Maximize size={19}/></button>
      </header>
      <span className="parking-fps">{hud.fps} FPS</span>
      {settingsOpen&&<section className="parking-settings" aria-label="Game options"><h2>Options<button onClick={()=>setSettingsOpen(false)} aria-label="Close options"><X size={17}/></button></h2>{setting('sensors','Parking sensors')}{setting('trail','Driven path')}{setting('highRes','High resolution')}{setting('cacheScene','Pre-render scenery')}{setting('touch','On-screen controls')}{setting('motion','Impact motion')}<label><input type="checkbox" checked={soundOn} onChange={toggleSound}/>Sound</label><button onClick={()=>{setSettingsOpen(false);setHelp(true);}}>Keyboard controls</button><button onClick={()=>{setSettingsOpen(false);setPaused(true);}} aria-label="Pause game"><Pause size={16}/>Pause game</button></section>}
      {preferences.touch&&<div className="parking-touch" aria-label="Driving controls"><div className="parking-touch-steer"><button aria-label="Steer left" {...hold('left')}><ArrowLeft/></button><button aria-label="Steer right" {...hold('right')}><ArrowRight/></button></div><div className="parking-touch-pedals"><button aria-label="Forward pedal" {...hold('forward')}><ArrowUp/><b>D</b></button><button aria-label="Reverse pedal" {...hold('reverse')}><ArrowDown/><b>R</b></button></div></div>}
      <div className="parking-speed">{Math.abs(hud.speed*3.6).toFixed(0)} <small>km/h</small></div>
      {hud.hold>0&&!hud.complete&&<div className="parking-hold"><span>Hold still…</span><progress value={hud.hold} max={1}/></div>}
      {hud.impactVisible&&!paused&&!help&&<div key={hud.impactId} className="parking-toast parking-impact-notice" role="status">✸ {hud.impactSide} contact — drive away to continue</div>}
      {notice&&<button className="parking-toast" onClick={()=>setNotice('')}>{notice} ×</button>}
      {(paused||hud.complete)&&!help&&<dialog ref={resultDialog} className="parking-dialog parking-result" onCancel={e=>{e.preventDefault();if(hud.complete)go('#/group/diagonal');else setPaused(false);}} aria-label={hud.complete?'Level complete':'Game paused'}>
        <div className={`parking-result-icon ${hud.complete&&wonPerfect?'parking-gold':'parking-green'}`}>{hud.complete?(wonPerfect?<Star size={48}/>:<Check size={48}/>):<Pause size={42}/>}</div>
        <h2>{hud.complete?'Parked!':'Paused'}</h2>
        {hud.complete?<><p>{wonPerfect?'Perfect parking!':'Level completed.'}</p><div className="parking-result-stats"><span>Reversals <b>{hud.changes} <small>/ par {level.par}</small></b></span><span>Crashes <b>{hud.contacts}</b></span></div><p className="parking-best">Best: {best?.changes??hud.changes} reversals · {best?.contacts??hud.contacts} crashes</p><button className="parking-primary" onClick={()=>{if(levelIndex===0)start(1);else go('#/group/diagonal');}}>{levelIndex===0?'Next scenario':'Back to levels'}<ArrowRight size={18}/></button><button onClick={()=>reset(levelIndex)}>Restart</button>{levelIndex===0&&<button onClick={()=>go('#/group/diagonal')}>Back to levels</button>}</>:<><button className="parking-primary" onClick={()=>{setPaused(false);canvas.current?.focus();}}><Play size={18}/>Resume driving</button><button onClick={()=>reset(levelIndex)}>Restart</button><button onClick={()=>go('#/group/diagonal')}>Back to levels</button></>}
      </dialog>}
    </section>}
    <dialog ref={helpDialog} className="parking-dialog parking-help" aria-label="Keyboard controls" onCancel={()=>setHelp(false)} onClose={()=>{setHelp(false);canvas.current?.focus();}}><header><h2>Keyboard controls</h2><button onClick={()=>setHelp(false)} aria-label="Close help"><X size={20}/></button></header><p>← → / A D: steer<br/>↑ ↓ / W S: forwards and reverse<br/>Space: brake · C: centre steering<br/>R: restart · P / Escape: pause</p><p>The front wheels turn while you hold a steering key. They keep their angle while stopped and centre as you move. Pressing the opposite pedal brakes before changing direction.</p><p>Blue and amber lines predict the front-wheel paths with the current steering. Sensors show nearby obstacles. Both are game aids, not a clearance guarantee.</p><button className="parking-primary" onClick={()=>setHelp(false)}>Back to driving</button></dialog>
    <span className="parking-sr-only" role="status">{paused?'Game paused':hud.status}</span>
  </main>;
}
