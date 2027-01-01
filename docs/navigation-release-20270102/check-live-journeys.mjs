import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const root=process.env.NAVIGATION_BUILD_DIR || '/private/tmp/shanayas-navigation-build';
const out='/private/tmp/shanayas-navigation-live-journeys';await fs.mkdir(out,{recursive:true});
const server=http.createServer(async(req,res)=>{try{let file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+'/')&&file!==root)throw Error();let stat=await fs.stat(file).catch(()=>null);if(stat?.isDirectory())file=path.join(file,'index.html');if(!stat||stat.isDirectory()&&!await fs.stat(file).catch(()=>null))file=path.join(root,'index.html');res.setHeader('Cache-Control','no-store');const ext=path.extname(file);res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'})[ext]??'application/octet-stream');res.end(await fs.readFile(file));}catch{res.statusCode=404;res.end();}});
await new Promise(resolve=>server.listen(8098,'127.0.0.1',resolve));
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=9338',`--user-data-dir=${out}/profile`,'about:blank'],{stdio:'ignore'});
const pause=ms=>new Promise(r=>setTimeout(r,ms));let ws;const results=[];
try{
 let tabs;for(let i=0;i<100;i++){try{tabs=await(await fetch('http://127.0.0.1:9338/json/list')).json();break;}catch{await pause(100);}}
 assert.ok(tabs?.length,'Chrome did not start');ws=new WebSocket(tabs[0].webSocketDebuggerUrl);await new Promise(resolve=>ws.addEventListener('open',resolve,{once:true}));
 let seq=0;const pending=new Map();const runtimeErrors=[];
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p?.reject(Error(m.error.message)):p?.resolve(m.result);}if(m.method==='Runtime.exceptionThrown')runtimeErrors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);});
 const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value;};
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});ws.addEventListener('message',event=>{const message=JSON.parse(event.data);if(message.method!=='Fetch.requestPaused')return;const {requestId,request}=message.params;const allowed=new URL(request.url).origin==='https://www.shanayasdrivingschool.com'&&['GET','HEAD'].includes(request.method);send(allowed?'Fetch.continueRequest':'Fetch.failRequest',allowed?{requestId}:{requestId,errorReason:'BlockedByClient'}).catch(()=>{});});await send('Fetch.enable',{patterns:[{urlPattern:'*',requestStage:'Request'}]});
 const wait=async expression=>{for(let i=0;i<100;i++){if(await evaluate(expression))return;await pause(100);}throw Error('Timed out: '+expression);};
 const navigate=async route=>{await send('Page.navigate',{url:`https://www.shanayasdrivingschool.com${route}`});await wait(`location.pathname.replace(/\\/$/, "") === ${JSON.stringify(new URL(route, 'http://localhost').pathname.replace(/\/$/, ""))} && !document.getElementById('seo-fallback') && Boolean(document.querySelector('#root')?.textContent.trim())`);};
 const visible = `el => !!(el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden')`;
 const click = async expression => { const rect = await evaluate(`(()=>{const e=${expression}; if(!e)throw Error('Missing click target'); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};})()`); await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...rect});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...rect}); };
 const key = async (key,code=key) => {await send('Input.dispatchKeyEvent',{type:'keyDown',key,code});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code});};
 const chooseText = (tag,text) => `[...document.querySelectorAll(${JSON.stringify(tag)})].find(e=>e.textContent.trim()===${JSON.stringify(text)}&&e.getClientRects().length)`;
 for(const width of [390,1440]) {
   await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
   await navigate('/');await evaluate('sessionStorage.clear();localStorage.removeItem("driving-school-cart.v1")');
   await navigate('/driving-lessons/');await wait(`document.querySelectorAll('a[href*="location=victoria"]').length>0`);
   const href=await evaluate(`[...document.querySelectorAll('a')].find(a=>a.textContent.trim()==='Book a lesson')?.getAttribute('href') || [...document.querySelectorAll('a[href*="/courses"][href*="location=victoria"]')][0]?.getAttribute('href')`);
   assert.match(href,/location=victoria/);await navigate('/courses/parking-course');await wait('!!document.getElementById("product-location")');assert.match(await evaluate('document.getElementById("product-location").textContent'),/Victoria/);
   await evaluate('document.getElementById("product-location").click()');await wait(`!![...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Colwood')`);await evaluate(`${chooseText('button','Colwood')}.click()`);await wait('location.search.includes("location=colwood") && document.getElementById("product-location").textContent.includes("Colwood")');
   await navigate('/locations/langford/');await navigate('/courses/parking-course');await wait('!!document.getElementById("product-location")');assert.match(await evaluate('document.getElementById("product-location").textContent'),/Colwood/);
   results.push({width,areaPersistence:'Victoria inferred; Colwood manual choice retained after Langford landing'});
   await evaluate(`localStorage.setItem('driving-school-cart.v1',JSON.stringify([{itemType:'course',productId:'parking-course',locationId:'victoria',quantity:2,customization:{lessonDurationMinutes:60}},{itemType:'package',productId:'fresh-start',locationId:'langford',quantity:1,customization:{lessonDurationMinutes:90}}]))`);
   await navigate('/cart');await wait(`!!document.querySelector('a[href*="editItem"]')`);
   await evaluate(`document.querySelector('a[href*="parking-course"][href*="editItem"]').click()`);await wait(`!!${chooseText('button','Save and return to cart')}`);
   assert.match(await evaluate('document.getElementById("product-location").textContent'),/Victoria/);
   await evaluate(`document.getElementById('product-location').click()`);await wait(`!!${chooseText('button','Colwood')}`);await evaluate(`${chooseText('button','Colwood')}.click()`);await wait('location.search.includes("location=colwood") && document.getElementById("product-location").textContent.includes("Colwood")');
   await evaluate(`${chooseText('button','Save and return to cart')}.click()`);await wait('location.pathname==="/cart"');
   await wait('JSON.parse(localStorage.getItem("driving-school-cart.v1"))[0].locationId==="colwood"');
   const cart=await evaluate('JSON.parse(localStorage.getItem("driving-school-cart.v1"))');assert.equal(cart.length,2);assert.equal(cart[0].locationId,'colwood');assert.equal(cart[0].quantity,2);assert.equal(cart[0].customization.lessonDurationMinutes,60);
   await navigate('/checkout');await wait(`!!document.querySelector('a[href*="editItem"][href*="fresh-start"]')`);await evaluate(`document.querySelector('a[href*="editItem"][href*="fresh-start"]').click()`);await wait(`!!${chooseText('button','Save and return to checkout')}`);
   await evaluate(`${chooseText('button','Save and return to checkout')}.click()`);await wait('location.pathname==="/checkout"');assert.equal(await evaluate('JSON.parse(localStorage.getItem("driving-school-cart.v1")).length'),2);
   results.push({width,cartAndCheckoutEdit:'configuration restored; original item replaced; return destinations correct; no duplicate'});
   await navigate('/road-test-vehicle?enquiry=rental-promotion&location=victoria#car-availability');await wait('!!document.getElementById("car-availability")');await pause(500);
   assert.ok(await evaluate('document.getElementById("car-availability").textContent.includes("232.50")'));const anchor=await evaluate('({top:document.getElementById("car-availability").getBoundingClientRect().top,header:document.querySelector("[data-site-header]").getBoundingClientRect().bottom})');assert.ok(anchor.top>=anchor.header-1,JSON.stringify(anchor));
   results.push({width,rental:'promotion requirements shown; availability anchor visible below sticky header; no live submission'});
   for(const route of ['/packages/fresh-start','/courses/parking-course','/policies/privacy-policy','/blog/pass-road-test/']) {
     await navigate(route);await wait('!!document.querySelector("nav[aria-label=Breadcrumb]") && !!document.getElementById("breadcrumb-schema")');
     const trail=await evaluate(`(()=>{let n=document.querySelector('nav[aria-label="Breadcrumb"]');let schema=JSON.parse(document.getElementById('breadcrumb-schema').textContent);return {visible:n.textContent,schema:schema.itemListElement.map(x=>x.name),count:document.querySelectorAll('#breadcrumb-schema').length,canonical:document.querySelector('link[rel="canonical"]').href};})()`);
     assert.equal(trail.count,1);for(const name of trail.schema)assert.ok(trail.visible.includes(name),JSON.stringify({route,trail}));assert.ok(!trail.canonical.includes('?'));
   }
   results.push({width,breadcrumbs:'visible labels match single JSON-LD trail; canonical URLs clean'});
   await send('Page.navigate',{url:'https://www.shanayasdrivingschool.com/courses/parking-course?location=oak-bay'});await wait('location.pathname.startsWith("/contact")');assert.ok(await evaluate('location.search.includes("location=oak-bay")&&location.search.includes("course=parking-course")'));
   results.push({width,unpricedArea:'Oak Bay retains selected course in quote enquiry'});
 }
 assert.deepEqual(runtimeErrors.filter(error=>!error.includes('Failed to load Stripe.js')),[]);await fs.writeFile(`${out}/results.json`,JSON.stringify(results,null,2));console.log(JSON.stringify({passed:true,results}));
}catch(error){await fs.writeFile(`${out}/failure.json`,JSON.stringify({message:String(error),results},null,2));throw error;}finally{ws?.close();chrome.kill();server.close();}
