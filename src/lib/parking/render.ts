import { advance, bodyBox, localPoint, parkingFit, wrap, VEHICLE, wheelAngles, type Box, type Level, type Point } from './physics';
import { followCamera } from './camera';
import { proximity } from './sensors';
import type { Run } from './simulation';
import { impactRecoil, type Damage, type Impact } from './impacts';

type Ctx = CanvasRenderingContext2D;
function line(c: Ctx, points: Point[], colour: string, width = 0.06) {
  if (!points.length) return;
  c.beginPath(); c.moveTo(points[0].x, points[0].y);
  points.slice(1).forEach(p => c.lineTo(p.x, p.y));
  c.strokeStyle = colour; c.lineWidth = width; c.stroke();
}
function rounded(c: Ctx, x: number, y: number, w: number, h: number, radius: number, fill: string) {
  c.beginPath(); c.roundRect(x, y, w, h, radius); c.fillStyle = fill; c.fill();
}
function arrow(c: Ctx, x: number, y: number, angle: number, colour: string, size = 0.7) {
  c.save(); c.translate(x, y); c.rotate(angle);
  line(c, [{x:-size,y:0},{x:size,y:0},{x:size * 0.35,y:size * 0.5}], colour, 0.09);
  line(c, [{x:size,y:0},{x:size * 0.35,y:-size * 0.5}], colour, 0.09); c.restore();
}
function drawCar(c: Ctx, box: Box, colour: string, steer = 0, player = false, braking = false, damage: Damage[] = [], reversing = false, travel = 0) {
  const angles = wheelAngles(steer), rearX = -box.length / 2 + VEHICLE.rearOverhang;
  c.save(); c.translate(box.x, box.y); c.rotate(box.heading);
  rounded(c, -box.length/2 - 0.04, -box.width/2 - 0.1, box.length + 0.18, box.width + 0.18, 0.36, '#00000035');
  for (const side of [-1, 1]) for (const front of [false, true]) {
    c.save(); c.translate(rearX + (front ? VEHICLE.wheelbase : 0), side * VEHICLE.track / 2);
    if (front) c.rotate(side > 0 ? angles.left : angles.right);
    rounded(c, -0.36, -0.16, 0.72, 0.32, 0.07, '#101b23');
    c.strokeStyle = '#5d6870'; c.lineWidth = 0.025; c.strokeRect(-0.25, -0.10, 0.5, 0.20); c.restore();
  }
  rounded(c, -box.length/2, -box.width/2 + 0.08, box.length, box.width - 0.16, 0.35, colour);
  rounded(c, -0.95, -0.66, 2.15, 1.32, 0.3, '#253949');
  rounded(c, -0.66, -0.59, 1.25, 1.18, 0.18, colour);
  line(c,[{x:1.19,y:-0.55},{x:0.83,y:-0.62}], '#b9d1dc', 0.07);
  line(c,[{x:1.19,y:0.55},{x:0.83,y:0.62}], '#b9d1dc', 0.07);
  rounded(c, 1.6, -0.73, 0.33, 0.25, 0.06, '#fff0bf');
  rounded(c, 1.6, 0.48, 0.33, 0.25, 0.06, '#fff0bf');
  for (const side of [-1,1]) {
    rounded(c, -2.12, side > 0 ? 0.45 : -0.7, 0.14, 0.25, 0.04, braking ? '#ff5147' : '#ba4547');
    rounded(c, 0.61, side > 0 ? 0.79 : -0.97, 0.29, 0.18, 0.05, colour);
    if (player && reversing) rounded(c, -2.14, side > 0 ? 0.21 : -0.38, 0.13, 0.17, 0.03, '#fffde6');
    if (player && braking) {
      c.save(); c.globalAlpha=0.18;
      rounded(c, -2.24, side > 0 ? 0.37 : -0.78, 0.28, 0.42, 0.1, '#ff574c'); c.restore();
    }
  }
  // Small wheel-side highlights give rolling motion without changing wheel geometry.
  if (player) for (const side of [-1,1]) for (const axle of [rearX, rearX + VEHICLE.wheelbase]) {
    const phase = (travel * 5) % 1;
    c.save(); c.translate(axle, side * VEHICLE.track / 2);
    if (axle !== rearX) c.rotate(side > 0 ? angles.left : angles.right);
    line(c,[{x:-0.25+phase*0.5,y:side*0.13},{x:-0.25+phase*0.5,y:side*0.18}],'#c3cbd9',0.04); c.restore();
  }
  for (const mark of damage) {
    c.save(); c.translate(mark.point.x,mark.point.y); c.rotate(mark.angle);
    const length=0.18+mark.strength*0.22;
    for(let i=-1;i<=1;i++) {
      const y=i*0.055;
      line(c,[{x:-length,y:y+0.015},{x:-length*.2,y:y-.025},{x:length*.35,y:y+.02},{x:length,y}], '#28343ac9',0.035);
    }
    line(c,[{x:-length*.65,y:0.1},{x:length*.6,y:0.075}],'#ffffff85',0.025);
    c.restore();
  }
  c.restore();
}

function drawImpact(c: Ctx, hit: Impact, motion: boolean) {
  const age=hit.age, life=Math.max(0,1-age/1.25);
  if (!life) return;
  c.save(); c.translate(hit.point.x,hit.point.y);
  if (motion) {
    // Contact burst: a few paint flecks and dust puffs, scaled to impact speed.
    for(let i=0;i<16;i++) {
      const angle=i*2.39996+hit.id*0.7, velocity=0.4+hit.strength*(0.6+(i%5)*0.28);
      const distance=velocity*(1-Math.exp(-age*3))/3;
      const x=Math.cos(angle)*distance+hit.normal.x*age*0.14;
      const y=Math.sin(angle)*distance+hit.normal.y*age*0.14;
      c.globalAlpha=life*(i%3===0 ? 0.35 : 0.9);
      if (i%3===0) {
        c.fillStyle='#d4cebc'; c.beginPath(); c.arc(x,y,0.05+age*0.15,0,Math.PI*2); c.fill();
      } else {
        const length=(0.04+hit.strength*0.07)*life;
        line(c,[{x,y},{x:x+Math.cos(angle)*length,y:y+Math.sin(angle)*length}],i%2?'#ffd69e':'#f0e9d8',0.04);
      }
    }
  }
  c.globalAlpha=Math.max(0,1-age/0.75);
  c.strokeStyle='#ffb094';c.lineWidth=0.055;
  c.beginPath();c.arc(0,0,motion ? 0.12+age*(0.6+hit.strength*0.7) : 0.23,0,Math.PI*2);c.stroke();
  // Centre cross remains legible without motion, including reduced-motion mode.
  line(c,[{x:-.09,y:-.09},{x:.09,y:.09}],'#fff1d9',0.045);
  line(c,[{x:-.09,y:.09},{x:.09,y:-.09}],'#fff1d9',0.045);
  c.restore();
}
function bay(c: Ctx, b: Box, active: boolean, complete: boolean, inside=false, valid=false, time=0) {
  c.save(); c.translate(b.x,b.y); c.rotate(b.heading);
  const l = b.length/2, w = b.width/2;
  if (active) {
    const colour=complete||valid?'#66bb6a':inside?'#ffa726':'#ffd54f';
    rounded(c,-l,-w,b.length,b.width,0.02,`${colour}26`);
    c.setLineDash([.5,.3]);c.lineDashOffset=-time*.6;
    c.strokeStyle=colour;c.lineWidth=.12;c.strokeRect(-l+.06,-w+.06,b.length-.12,b.width-.12);
    c.setLineDash([]);c.lineDashOffset=0;
    if(!inside&&!complete) for(const x of [-.35,.25]) line(c,[{x:x-.3,y:-.5},{x:x+.15,y:0},{x:x-.3,y:.5}],colour,.14);
  } else {
    line(c,[{x:-l,y:-w},{x:l,y:-w}], '#eceff1', 0.12);
    line(c,[{x:-l,y:w},{x:l,y:w}], '#eceff1', 0.12);
  }
  c.restore();
}

function drawLot(c: Ctx,level: Level) {
  const W=level.bounds.width,H=level.bounds.height,[bottom,top]=level.curbY;
  c.fillStyle='#474b52'; c.fillRect(0,0,W,H);
  c.fillStyle='#b3ada3';c.fillRect(0,0,W,bottom);c.fillRect(0,top,W,H-top);
  for(let x=0;x<W;x+=2) {
    line(c,[{x,y:0},{x,y:bottom}],'#9c9c96',0.025);
    line(c,[{x,y:top},{x,y:H}],'#9c9c96',0.025);
  }
  for(const y of [bottom,top]) {
    line(c,[{x:0,y:y-.08},{x:W,y:y-.08}],'#373b3d',.12);
    line(c,[{x:0,y},{x:W,y}],'#d6d4ca',.16);
  }
  c.strokeStyle='#303537'; c.lineWidth=.18;c.strokeRect(.5,.5,W-1,H-1);
  for(const x of [8,28]) arrow(c,x,H/2,0,'#c8ccc88c',1.2);
  level.bays.forEach(b=>bay(c,b,false,false));
}
const cameraState=new WeakMap<HTMLCanvasElement,{run:Run;rotation:number;at:number}>();
const sceneryCache=new WeakMap<Level,{canvas:HTMLCanvasElement;resolution:number}>();

export type RenderOptions = { guide: boolean; trail: boolean; braking: boolean; motion?: boolean; sensors?: boolean; highRes?: boolean; overview?: boolean; cacheScene?: boolean };
export function render(canvas: HTMLCanvasElement, level: Level, run: Run, options: RenderOptions) {
  const c = canvas.getContext('2d'); if (!c) return;
  const rect = canvas.getBoundingClientRect(), dpr = options.highRes === false ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  if (!rect.width || !rect.height) return;
  const width = Math.round(rect.width*dpr), height = Math.round(rect.height*dpr);
  if (canvas.width !== width || canvas.height !== height) { canvas.width=width; canvas.height=height; }
  c.setTransform(dpr,0,0,dpr,0,0); c.fillStyle='#5f8a43'; c.fillRect(0,0,rect.width,rect.height);
  const hit=run.impacts[run.impacts.length-1], motion=options.motion!==false;
  const shake=hit && hit.age<0.42 && motion ? Math.exp(-hit.age*12)*(1+hit.strength*4) : 0;
  const camera=followCamera(run.car,rect.width,rect.height);
  if(!options.overview){
    const now=performance.now(),previous=cameraState.get(canvas);
    if(previous?.run===run&&motion)camera.rotation=previous.rotation+wrap(camera.rotation-previous.rotation)*Math.min(1,(now-previous.at)*.008);
    cameraState.set(canvas,{run,rotation:camera.rotation,at:now});
  }
  if (options.overview) {
    const scale=Math.min(rect.width/(level.bounds.width+1),rect.height/(level.bounds.height+1));
    c.translate(rect.width/2,rect.height/2); c.scale(scale,-scale); c.translate(-level.bounds.width/2,-level.bounds.height/2);
  } else {
    c.translate(camera.x+Math.sin((hit?.age||0)*95)*shake,camera.y+Math.cos((hit?.age||0)*77)*shake*.65);
    c.scale(camera.scale,-camera.scale); c.rotate(camera.rotation); c.translate(-camera.centre.x,-camera.centre.y);
  }
  const W=level.bounds.width;
  if(options.cacheScene && !options.overview) {
    const resolution=Math.ceil(camera.scale*dpr);
    let cached=sceneryCache.get(level);
    if(!cached || cached.resolution!==resolution) {
      const layer=document.createElement('canvas');layer.width=Math.ceil(W*resolution);layer.height=Math.ceil(level.bounds.height*resolution);
      const context=layer.getContext('2d');
      if(context){context.scale(resolution,resolution);drawLot(context,level);cached={canvas:layer,resolution};sceneryCache.set(level,cached);}
    }
    if(cached)c.drawImage(cached.canvas,0,0,W,level.bounds.height);else drawLot(c,level);
  } else drawLot(c,level);
  const fit=parkingFit(run.car,level);
  bay(c,level.target,true,run.complete,fit.inside,fit.valid,motion&&!options.overview?run.elapsed:0);
  const colours=['#286ab1','#ac3939','#89949b','#c9a234','#488156','#4e5970','#d0d0c8'];
  level.obstacles.forEach((b,i)=>{
    const impact=[...run.impacts].reverse().find(h=>h.obstacle===i), recoil=impactRecoil(impact,!motion);
    drawCar(c,{...b,x:b.x-recoil.x*.18,y:b.y-recoil.y*.18},colours[i%colours.length],0,false,false,run.damage.filter(d=>d.target===i));
  });
  if(options.trail && run.trail.length>1) {
    // Trail samples store rear-axle positions; project both tyre tracks using the segment heading.
    for(const side of [-1,1]) line(c,run.trail.map((p,i,points)=>{
      const q=points[Math.max(0,i-1)], n=points[Math.min(points.length-1,i+1)];
      const heading=Math.atan2(n.y-q.y,n.x-q.x);
      return localPoint({...p,heading},0,side*VEHICLE.track/2);
    }),'#22272bbb',.12);
  }
  if(options.guide && !run.complete) {
    for(const direction of [-1,1]) for(const side of [-1,1]) {
      const points: Point[]=[];
      for(let i=0;i<=15;i++) points.push(localPoint(advance(run.car,run.car.steer,direction*i*.1),VEHICLE.wheelbase,side*VEHICLE.track/2));
      const active=direction===(run.lastDirection || 1);
      line(c,points,direction>0 ? (active?'#4fc3f7e6':'#4fc3f74d') : (active?'#ffb74de6':'#ffb74d4d'),.14);
    }
  }
  if(options.sensors && !options.overview && !run.complete) for(const sensor of proximity(run.car,level)) {
    if(sensor.distance>1.5) continue;
    c.save(); c.translate(sensor.origin.x,sensor.origin.y);c.rotate(sensor.angle);
    const colour=sensor.distance<.3?'#f44336':sensor.distance<.6?'#ff8a65':sensor.distance<1?'#ffca62':'#85c77a';
    for(let band=0;band<4;band++) {
      const r=.25+band*.28;
      c.beginPath();c.arc(0,0,r,-.3,.3);c.lineWidth=.08;c.strokeStyle=colour;
      c.globalAlpha=band < (sensor.distance<.3?4:sensor.distance<.6?3:sensor.distance<1?2:1) ? .95 : .15;c.stroke();
    }
    c.restore();
  }
  const recoil=impactRecoil(hit,!motion),body=bodyBox(run.car);
  drawCar(c,{...body,x:body.x+recoil.x,y:body.y+recoil.y},'#f4f5f7',run.car.steer,true,options.braking,run.damage.filter(d=>d.target===-1),run.car.speed<-.03,run.travelled);
  // Decorative canopies are outside the solid map boundary, clear of the aisle.
  for(let x=2;x<W;x+=7) {
    c.fillStyle='#00000025';c.beginPath();c.arc(x+.18,.48,1,0,Math.PI*2);c.fill();
    c.fillStyle='#305d35';c.beginPath();c.arc(x,.6,.85,0,Math.PI*2);c.fill();
    c.fillStyle='#447847';c.beginPath();c.arc(x-.2,.8,.6,0,Math.PI*2);c.fill();
  }
  run.impacts.forEach(impact=>drawImpact(c,impact,motion));
  if(run.collisionFlash>0) {
    const b=bodyBox(run.car);c.save();c.translate(b.x,b.y);c.rotate(b.heading);
    c.strokeStyle=`rgba(244,67,54,${Math.min(1,run.collisionFlash*2)})`;c.lineWidth=.09;
    c.strokeRect(-b.length/2-.12,-b.width/2-.12,b.length+.24,b.width+.24);c.restore();
  }
  if(run.complete && run.finishAge<1.4 && motion) {
    c.save();c.globalAlpha=(1-run.finishAge/1.4)*.7;c.strokeStyle='#8ae5bf';c.lineWidth=.07;
    c.beginPath();c.arc(level.target.x,level.target.y,1.2+run.finishAge*2.5,0,Math.PI*2);c.stroke();c.restore();
  }
}
