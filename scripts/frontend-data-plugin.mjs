import path from 'node:path';
import { createServer as createHttpServer } from 'node:http';
import { createServer } from 'vite';
import { loadSiteSummaries } from './site-summary-data.mjs';

const blogModule = 'virtual:home-blog-summaries';
const siteModule = 'virtual:site-summaries';
const modules = [blogModule, siteModule];
const internalPrefix = '\0';

/** Evaluate source content at build time; send only card fields to the browser. */
export function frontendDataPlugin() {
  let root;
  return {
    name: 'frontend-data-summaries',
    configResolved(config) { root = config.root; },
    resolveId(id) { if (modules.includes(id)) return internalPrefix + id; },
    async load(id) {
      if (!modules.some(name => id === internalPrefix + name)) return;
      const server = await createServer({
        configFile: false, root, appType: 'custom', logLevel: 'error',
        optimizeDeps: { noDiscovery: true, include: [] },
        server: { middlewareMode: true, hmr: { server: createHttpServer() }, watch: null },
        resolve: { alias: { '@': path.join(root, 'src') } },
        esbuild: { jsx: 'automatic' },
      });
      try {
        let data;
        if (id === internalPrefix + blogModule) {
          const { blogPosts } = await server.ssrLoadModule('/src/data/blogPosts.tsx');
          data = { homeBlogSummaries: blogPosts.slice(0, 3).map(({ slug, title, description, heroImage, heroImageAlt, heroImageSrcSet }) =>
            ({ slug, title, description, heroImage, heroImageAlt, heroImageSrcSet })) };
        } else {
          data = await loadSiteSummaries(server);
        }
        for (const module of server.moduleGraph.idToModuleMap.values()) {
          if (module.file && !module.file.includes('/node_modules/')) this.addWatchFile(module.file);
        }
        return Object.entries(data).map(([name, value]) => `export const ${name} = ${JSON.stringify(value)};`).join('\n');
      } finally { await server.close(); }
    },
    handleHotUpdate(context) {
      if (!context.file.startsWith(path.join(root, 'src', 'data') + path.sep)) return;
      for (const name of modules) {
        const module = context.server.moduleGraph.getModuleById(internalPrefix + name);
        if (module) context.server.moduleGraph.invalidateModule(module);
      }
      context.server.ws.send({ type: 'full-reload' });
    },
  };
}
