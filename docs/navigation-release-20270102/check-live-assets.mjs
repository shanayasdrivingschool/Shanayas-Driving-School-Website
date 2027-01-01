import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const root='/private/tmp/shanayas-navigation-release-20270102/public_html';
const origin='https://www.shanayasdrivingschool.com';
const overlay=JSON.parse(await fs.readFile('/private/tmp/navigation-release-overlay.json','utf8'));
const localIndex=await fs.readFile(path.join(root,'index.html'),'utf8');
const entry=localIndex.match(/<script[^>]*type="module"[^>]*src="([^"]+)"/)?.[1];
if(!entry)throw Error('Missing build entry');
const main=await fetch(origin+'/',{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(25000)});
const html=await main.text();
if(!main.ok||!html.includes(entry)){console.log(JSON.stringify({ready:false,status:main.status,expected:entry,served:html.match(/<script[^>]*type="module"[^>]*src="([^"]+)"/)?.[1]}));process.exit(2);}
const files=[...overlay.added,...overlay.changed.filter(f=>f.endsWith('.html'))];
const results=[];let next=0;
const digest=buf=>createHash('sha256').update(buf).digest('hex');
await Promise.all(Array.from({length:6},async()=>{while(next<files.length){const f=files[next++];const url=origin+'/'+f.replace(/(^|\/)index\.html$/,'$1');const response=await fetch(url,{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(30000)});const body=Buffer.from(await response.arrayBuffer());const expected=await fs.readFile(path.join(root,f));results.push({path:f,status:response.status,matching:response.ok&&digest(body)===digest(expected),sha256:digest(body)});}}));
const output={checkedAt:new Date().toISOString(),origin,entry,files:results.length,passed:results.every(x=>x.matching),results};
await fs.writeFile('/private/tmp/navigation-live-http.json',JSON.stringify(output,null,2));console.log(JSON.stringify({...output,results:results.filter(x=>!x.matching)}));if(!output.passed)process.exitCode=1;
