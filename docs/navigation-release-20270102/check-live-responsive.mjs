import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const root=process.env.NAVIGATION_BUILD_DIR || '/private/tmp/shanayas-navigation-build';
const out='/private/tmp/shanayas-navigation-live-browser';await fs.mkdir(out,{recursive:true});
const server=http.createServer(async(req,res)=>{try{let file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+'/')&&file!==root)throw Error();let stat=await fs.stat(file).catch(()=>null);if(stat?.isDirectory())file=path.join(file,'index.html');if(!stat||stat.isDirectory()&&!await fs.stat(file).catch(()=>null))file=path.join(root,'index.html');res.setHeader('Cache-Control','no-store');const ext=path.extname(file);res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'})[ext]??'application/octet-stream');res.end(await fs.readFile(file));}catch{res.statusCode=404;res.end();}});
await new Promise(resolve=>server.listen(8097,'127.0.0.1',resolve));
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=9337',`--user-data-dir=${out}/profile`,'about:blank'],{stdio:'ignore'});
const pause=ms=>new Promise(r=>setTimeout(r,ms));let ws;const results=[];
try{
 let tabs;for(let i=0;i<100;i++){try{tabs=await(await fetch('http://127.0.0.1:9337/json/list')).json();break;}catch{await pause(100);}}
 assert.ok(tabs?.length,'Chrome did not start');ws=new WebSocket(tabs[0].webSocketDebuggerUrl);await new Promise(resolve=>ws.addEventListener('open',resolve,{once:true}));
 let seq=0;const pending=new Map();const runtimeErrors=[];
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p?.reject(Error(m.error.message)):p?.resolve(m.result);}if(m.method==='Runtime.exceptionThrown')runtimeErrors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);});
 const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value;};
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});ws.addEventListener('message',event=>{const message=JSON.parse(event.data);if(message.method!=='Fetch.requestPaused')return;const {requestId,request}=message.params;const allowed=new URL(request.url).origin==='https://www.shanayasdrivingschool.com'&&['GET','HEAD'].includes(request.method);send(allowed?'Fetch.continueRequest':'Fetch.failRequest',allowed?{requestId}:{requestId,errorReason:'BlockedByClient'}).catch(()=>{});});await send('Fetch.enable',{patterns:[{urlPattern:'*',requestStage:'Request'}]});
 const wait=async expression=>{for(let i=0;i<100;i++){if(await evaluate(expression))return;await pause(100);}throw Error('Timed out: '+expression);};
 const navigate=async route=>{await send('Page.navigate',{url:`https://www.shanayasdrivingschool.com${route}`});await wait(`location.pathname === ${JSON.stringify(new URL(route, 'http://localhost').pathname)} && !document.getElementById('seo-fallback') && Boolean(document.querySelector('#root')?.textContent.trim())`);};
 const visible = `el => !!(el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden')`;
 const click = async expression => { const rect = await evaluate(`(()=>{const e=${expression}; if(!e)throw Error('Missing click target'); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};})()`); await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...rect});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...rect}); };
 const key = async (key,code=key) => {await send('Input.dispatchKeyEvent',{type:'keyDown',key,code});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code});};
 for(const width of [320,375,390,430,768,1024,1280,1440,1920]) {
   await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
   await navigate('/'); await wait('Boolean(document.querySelector("[data-site-header]"))'); await pause(500);
   assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth + 1'),`Overflow at ${width}`);
   const desktop=await evaluate(`getComputedStyle(document.querySelector('nav[aria-label="Main navigation"]')).display !== 'none'`);
   if(desktop){
     for(const category of ['Driving Lessons','Road Test','Packages & Pricing','Locations','Resources','About Us']) {
       await click(`[...document.querySelectorAll('nav[aria-label="Main navigation"] button')].find(x=>x.textContent.trim()===${JSON.stringify(category)})`);
       await wait(`document.getElementById(${JSON.stringify('desktop-dropdown-'+category.toLowerCase().replace(/[^a-z0-9]+/g,'-'))}).getClientRects().length > 0`);
       const box=await evaluate(`(()=>{let r=document.getElementById(${JSON.stringify('desktop-dropdown-'+category.toLowerCase().replace(/[^a-z0-9]+/g,'-'))}).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};})()`);
       assert.ok(box.left>=0&&box.right<=width+1&&box.top>=0&&box.bottom<=901,JSON.stringify({width,category,box}));
       await pause(300);
       if(width===1440 && category==='Driving Lessons')await fs.writeFile(`${out}/desktop-menu.png`,Buffer.from((await send('Page.captureScreenshot',{format:'png'})).data,'base64'));
       await key('Escape');
       assert.equal(await evaluate('document.activeElement.textContent.trim()'),category);
     }
     await evaluate(`[...document.querySelectorAll('nav[aria-label="Main navigation"] button')].find(x=>x.textContent.trim()==='Driving Lessons').focus()`);
     await key('ArrowDown');await wait(`document.activeElement.closest('[id="desktop-dropdown-driving-lessons"]') !== null`);await key('Escape');
     await evaluate(`[...document.querySelectorAll('nav[aria-label="Main navigation"] button')].find(x=>x.textContent.trim()==='Locations').click()`);
     await send('Input.dispatchMouseEvent',{type:'mousePressed',x:10,y:850,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:10,y:850,button:'left',clickCount:1});await wait(`document.querySelector('nav[aria-label="Main navigation"] button[aria-expanded="true"]') === null`);
     await click(`document.querySelector('[aria-label="Search the website"]')`);await wait('!!document.querySelector("#website-search")');
     await send('Input.insertText',{text:'parking'});await wait('document.querySelectorAll("a[data-search-result]").length>0');
     await key('ArrowDown');assert.ok(await evaluate('document.activeElement.matches("[data-search-result]")'));
     await key('Escape');await wait('!document.querySelector("[role=dialog]")');
   } else {
     await click(`document.querySelector('button[aria-label="Open menu"]')`);await wait(`!!document.querySelector('[aria-label="Website navigation"]')`);
     assert.equal(await evaluate('document.body.style.overflow'),'hidden');
     await click(`document.querySelector('button[aria-label="Toggle Driving Lessons menu"]')`);
     assert.ok(await evaluate(`Array.from(document.querySelectorAll('[aria-label="Website navigation"] a')).some(a=>a.textContent==='All Driving Courses'&&a.getClientRects().length)`));
     await pause(300);
     const targets=await evaluate(`Array.from(document.querySelectorAll('[aria-label="Website navigation"] a, [aria-label="Website navigation"] button, [aria-label="Website navigation"] input')).filter(e=>e.getClientRects().length).map(e=>({name:e.textContent.trim()||e.getAttribute('aria-label'),height:e.getBoundingClientRect().height,width:e.getBoundingClientRect().width}))`);
     assert.ok(targets.every(target=>target.height>=44&&target.width>=44),JSON.stringify(targets.filter(target=>target.height<44||target.width<44)));
     if(width===390)await fs.writeFile(`${out}/mobile-menu.png`,Buffer.from((await send('Page.captureScreenshot',{format:'png'})).data,'base64'));
     const bounds=await evaluate('({scroll:document.documentElement.scrollWidth,width:innerWidth,bar:!!document.querySelector(".site-mobile-actions") && getComputedStyle(document.querySelector(".site-mobile-actions")).display})');
     assert.ok(bounds.scroll<=width+1,JSON.stringify(bounds));
     if(width<768) assert.equal(bounds.bar,'none');
     const input = `document.querySelector('[aria-label="Website navigation"] input[type="search"]')`;
     await wait(`!!${input}`);await evaluate(`${input}.focus()`);await send('Input.insertText',{text:'parking'});await wait(`document.querySelectorAll('[aria-label="Website navigation"] a[data-search-result]').length>0`);await key('ArrowDown');assert.ok(await evaluate('document.activeElement.matches("a[data-search-result]")'));
     await key('Escape');await wait(`!document.querySelector('[aria-label="Website navigation"]')`);assert.notEqual(await evaluate('document.body.style.overflow'),'hidden');
   }
   results.push({width,mode:desktop?'desktop':'compact',menus:'passed',overflow:'none'});
 }
 console.log(JSON.stringify({runtimeErrors}));assert.deepEqual(runtimeErrors.filter(error=>!error.includes('Failed to load Stripe.js')),[]);
 await fs.writeFile(`${out}/results.json`,JSON.stringify(results,null,2));console.log(JSON.stringify({passed:true,results}));
}catch(error){await fs.writeFile(`${out}/failure.json`,JSON.stringify({message:String(error),results},null,2));throw error;}finally{ws?.close();chrome.kill();server.close();}