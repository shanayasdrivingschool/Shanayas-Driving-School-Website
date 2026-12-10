import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

export function responsiveImagesPlugin() {
  let root;
  let manifest;
  const load = async () => manifest ??= JSON.parse(await readFile(path.join(root,'src/data/responsiveImageManifest.json'),'utf8'));
  return {
    name: 'responsive-image-assets',
    configResolved(config) { root=config.root; },
    async buildStart() {
      for (const [src,image] of Object.entries(await load())) {
        const file=path.join(root,'public',decodeURIComponent(src));
        this.addWatchFile(file);
        const data=await readFile(file);
        if (createHash('sha256').update(data).digest('hex')!==image.sourceSha256)
          this.error(`Responsive variants are stale for ${src}. Run python3 scripts/generate-responsive-images.py.`);
        for (const variant of image.variants) {
          this.addWatchFile(path.join(root,'public',variant.src));
          await readFile(path.join(root,'public',variant.src));
        }
      }
    },
    async transformIndexHtml() {
      const hero=(await load())['/logos/hero-main.webp'];
      return [{ tag:'link', attrs:{'data-home-image':'',rel:'preload',as:'image',href:'/logos/hero-main.webp',imagesrcset:hero.srcSet,imagesizes:'(min-width: 1024px) 320px, (min-width: 640px) 240px, 180px',fetchpriority:'high'},injectTo:'head' }];
    },
  };
}
