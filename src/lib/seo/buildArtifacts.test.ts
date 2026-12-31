import {describe,it,expect,vi} from 'vitest';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
vi.mock('vite',()=>({loadEnv:()=>({})}));
import {buildSeoStudioArtifacts} from '../../../scripts/build-seo-studio-artifacts.mjs';
describe('static and runtime metadata parity',()=>{
  it('exports inventory and applies only published metadata to static HTML and runtime JSON',async()=>{
    const dir=await mkdtemp(path.join(tmpdir(),'seo-artifacts-test-'));
    vi.stubEnv('SEO_STUDIO_ENABLED','true');vi.stubEnv('VITE_SUPABASE_URL','https://example.test');vi.stubEnv('VITE_SUPABASE_ANON_KEY','test-public-key');
    vi.stubGlobal('AbortSignal',{timeout:()=>undefined});
    vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>[{path:'/example/',metadata:{seoTitle:'Published title',metaDescription:'Published description',robots:'noindex, follow',pageType:'AboutPage',ogTitle:'Social title',ogImageUrl:'https://example.test/image.webp'}}]}));
    try{
      await mkdir(path.join(dir,'example'));
      await writeFile(path.join(dir,'example','index.html'),'<!doctype html><html lang="en-CA"><head><title>Source title</title><meta name="description" content="Source description"><link rel="canonical" href="https://www.shanayasdrivingschool.com/example/"></head><body><main><h1>Page heading</h1><p>Actual content.</p></main></body></html>');
      await writeFile(path.join(dir,'sitemap.xml'),'<?xml version="1.0"?><urlset><url><loc>https://www.shanayasdrivingschool.com/example/</loc></url></urlset>');
      await writeFile(path.join(dir,'seo-sitemap.json'),JSON.stringify([{path:'/example/'}]));
      await buildSeoStudioArtifacts(dir,[{path:'/example/'}]);
      const html=await readFile(path.join(dir,'example','index.html'),'utf8');
      expect(html).toContain('<title>Published title</title>');expect(html).toContain('Social title');expect(html).toContain('AboutPage');
      const runtime=JSON.parse(await readFile(path.join(dir,'public-seo-metadata.json'),'utf8'));expect(runtime['/example'].seoTitle).toBe('Published title');
      const inventory=JSON.parse(await readFile(path.join(dir,'seo-inventory.json'),'utf8'));expect(inventory.pages[0].html).toContain('Actual content.');expect(inventory.pages[0].fields.seoTitle).toBe('Source title');
      expect(await readFile(path.join(dir,'sitemap.xml'),'utf8')).not.toContain('<loc>');
    }finally{vi.unstubAllGlobals();vi.unstubAllEnvs();await rm(dir,{recursive:true,force:true});}
  });
});
