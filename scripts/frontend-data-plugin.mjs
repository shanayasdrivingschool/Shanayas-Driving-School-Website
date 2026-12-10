import path from 'node:path';
import { createServer as createHttpServer } from 'node:http';
import { createServer } from 'vite';

const blogModule = 'virtual:home-blog-summaries';
const internalPrefix = '\0';

/** Evaluate source content at build time; send only card fields to the browser. */
export function frontendDataPlugin() {
  let root;
  return {
    name: 'frontend-data-summaries',
    configResolved(config) { root = config.root; },
    resolveId(id) { if (id === blogModule) return internalPrefix + id; },
    async load(id) {
      if (id !== internalPrefix + blogModule) return;
      const server = await createServer({
        configFile: false, root, appType: 'custom', logLevel: 'error',
        server: { middlewareMode: true, hmr: { server: createHttpServer() }, watch: null },
        resolve: { alias: { '@': path.join(root, 'src') } },
        esbuild: { jsx: 'automatic' },
      });
      try {
        const { blogPosts } = await server.ssrLoadModule('/src/data/blogPosts.tsx');
        const summaries = blogPosts.slice(0, 3).map(({ slug, title, description, heroImage, heroImageAlt, heroImageSrcSet }) =>
          ({ slug, title, description, heroImage, heroImageAlt, heroImageSrcSet }));
        for (const module of server.moduleGraph.idToModuleMap.values()) {
          if (module.file && !module.file.includes('/node_modules/')) this.addWatchFile(module.file);
        }
        return `export const homeBlogSummaries = ${JSON.stringify(summaries)};`;
      } finally { await server.close(); }
    },
    handleHotUpdate(context) {
      if (!context.file.startsWith(path.join(root, 'src', 'data') + path.sep)) return;
      const module = context.server.moduleGraph.getModuleById(internalPrefix + blogModule);
      if (module) {
        context.server.moduleGraph.invalidateModule(module);
        context.server.ws.send({ type: 'full-reload' });
      }
    },
  };
}
