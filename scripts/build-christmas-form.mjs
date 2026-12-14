/** Build the standalone form with the same public Vite configuration as the app.
 * No private environment variables are written; Vite replaces only imported VITE_* values.
 * The CRM/CAPTCHA chunks stay behind dynamic imports until a valid submission.
 */
import { build, loadEnv } from "vite";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const env = { ...loadEnv("production", root, "VITE_"), ...process.env };
if (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_ANON_KEY) throw new Error("Christmas form requires the same public Supabase configuration as the app.");
const result = await build({
  configFile: false, root, publicDir: false, base: "./", mode: "production", logLevel: "warn",
  resolve: { alias: { "@": path.join(root, "src") } },
  build: {
    outDir: path.join(root, "public/christmas/form-assets"), emptyOutDir: false,
    minify: "esbuild", target: "es2020", sourcemap: false,
    rollupOptions: { input: path.join(root, "src/standalone/christmasLeadForm.ts"), output: { entryFileNames: "lead-form-[hash].js", chunkFileNames: "[name]-[hash].js" } },
  },
});
const builds = Array.isArray(result) ? result : [result];
const output = builds.flatMap(item => item.output ?? []);
const entry = output.find(item => item.type === "chunk" && item.isEntry);
if (!entry) throw new Error("Christmas lead form entry missing");
const htmlPath = path.join(root, "public/christmas/index.html");
const html = await readFile(htmlPath, "utf8");
const marker = /<!-- christmas-lead-form -->[\s\S]*?<!-- \/christmas-lead-form -->/;
if (!marker.test(html)) throw new Error("Christmas form script marker missing");
await writeFile(htmlPath, html.replace(marker, `<!-- christmas-lead-form --><script type="module" src="/christmas/form-assets/${entry.fileName}"></script><!-- /christmas-lead-form -->`));
console.log(`Christmas form built: ${entry.fileName} (${Buffer.byteLength(entry.code)} bytes); submission code loads on demand.`);
