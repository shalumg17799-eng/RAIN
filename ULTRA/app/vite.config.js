import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Path aliases — keep in sync with tsconfig.json "paths".
const alias = {
  '@': fileURLToPath(new URL('./src', import.meta.url)),
  '@core': fileURLToPath(new URL('./src/core', import.meta.url)),
  '@markets': fileURLToPath(new URL('./src/markets', import.meta.url)),
  '@config': fileURLToPath(new URL('./src/config', import.meta.url)),
}

// Dev-only shim: serve /api/tts locally (mirrors the Vercel function) so the real
// ElevenLabs voice plays under `vite` dev. The key is read from .env via loadEnv
// and kept server-side (process.env) — it is NOT exposed to the client bundle.
function ttsDevServer(env) {
  return {
    name: 'tts-dev-proxy',
    apply: 'serve',
    configureServer(server) {
      for (const k of ['ELEVENLABS_API_KEY', 'ELEVENLABS_VOICE_ID', 'ELEVENLABS_MODEL_ID']) {
        if (env[k] && !process.env[k]) process.env[k] = env[k];
      }
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/tts')) return next();
        try {
          const params = new URL(req.url, 'http://localhost').searchParams;
          const slide = params.get('slide');
          // `tenant` and `persona` select the narration bank; absent means
          // USSFCU/CEO, matching the serverless function's defaults.
          const tenant = params.get('tenant');
          const persona = params.get('persona');
          const { synthesize } = await import('./api/_tts.js');
          const { buffer, contentType } = await synthesize(slide, tenant, persona);
          res.setHeader('Content-Type', contentType);
          res.setHeader('Cache-Control', 'no-store');
          res.statusCode = 200;
          res.end(buffer);
        } catch (err) {
          res.statusCode = err?.status || 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: err?.message || 'TTS failed' }));
        }
      });
    },
  };
}

// Dev-only shim: serve /api/sop-diff locally (the Corven SOP rev D comparison),
// the same way as /api/tts. The Anthropic key stays server-side.
function sopDiffDevServer(env) {
  return {
    name: 'sop-diff-dev-proxy',
    apply: 'serve',
    configureServer(server) {
      if (env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_API_KEY) process.env.ANTHROPIC_API_KEY = env.ANTHROPIC_API_KEY;
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/sop-diff')) return next();
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store');
        try {
          const { sopDiffStatus, runComparison, isSameOrigin } = await import('./api/_sopDiff.js');
          if (req.method !== 'POST') {
            res.statusCode = 200;
            res.end(JSON.stringify(sopDiffStatus()));
            return;
          }
          if (!isSameOrigin(req.headers)) {
            res.statusCode = 403;
            res.end(JSON.stringify({ error: 'The comparison only runs from the demo itself' }));
            return;
          }
          let raw = '';
          for await (const chunk of req) raw += chunk;
          const body = JSON.parse(raw || '{}');
          res.statusCode = 200;
          res.end(JSON.stringify(await runComparison(body.change)));
        } catch (err) {
          res.statusCode = err?.status || 500;
          res.end(JSON.stringify({ error: err?.message || 'Comparison failed' }));
        }
      });
    },
  };
}

// graphlib (inside the NFCU graph's hierarchical-layout worker) loads lodash
// through a shim guarded by `typeof require === "function"`. Bundled, `require`
// no longer exists, so the shim falls back to `window._`, and a worker has no
// `window`: the worker died on load and the graph fell back to main-thread
// layout. Point the shim at lodash itself (already in that worker via dagre).
function graphlibLodash() {
  const shim = fileURLToPath(new URL('./src/vendor/graphlib-lodash.cjs', import.meta.url));
  return {
    name: 'graphlib-lodash',
    enforce: 'pre',
    resolveId(source, importer) {
      // lib/*.js require './lodash'; lib/alg/*.js require '../lodash'.
      if (/^\.\.?\/lodash$/.test(source) && importer && /[\\/]graphlib[\\/]lib[\\/]/.test(importer)) return shim;
      return null;
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [graphlibLodash(), react(), tailwindcss(), ttsDevServer(env), sopDiffDevServer(env)],
    // Workers are bundled separately and take their own plugins.
    worker: { plugins: () => [graphlibLodash()] },
    // Kept after the R3F experiment: dedupe is cheap insurance against a second
    // React instance reaching any library that reads React internals.
    resolve: { alias, dedupe: ['react', 'react-dom'] },
    build: {
      rolldownOptions: {
        output: {
          advancedChunks: {
            groups: [
              // Persona scripts are no longer pinned here: each persona's flow
              // config is its own module, imported only by that persona's
              // manifest (or loaded on demand by core/engine/flowConfigs.js), so it
              // ships in that persona's chunk.
              // MapLibre and three are reached only through lazy boundaries
              // (LazySiteMap, IndoorScene3D). Pinned for the same reason as
              // above: Rolldown's automatic chunker has already been observed
              // folding a lazily-reached module into the eager entry once a
              // second dynamic route joined the graph, and the entry is the one
              // chunk that must not grow. ~245 KB and ~178 KB gzipped.
              { name: 'maplibre', test: /node_modules[\\/]maplibre-gl/ },
              { name: 'three', test: /node_modules[\\/]three[\\/]/ },
            ],
          },
        },
      },
    },
    server: {
      port: process.env.PORT ? parseInt(process.env.PORT) : undefined,
      // RAIN's own backend (rain-api, normally on :8000) is same-origin in the
      // docker build via nginx; this mirrors that for `vite` dev so the client's
      // default base (`/api/v4/ui2`, see data/rain/_shared/backendData.ts) works
      // unset. Override with VITE_RAIN_API_PROXY_TARGET for a backend elsewhere.
      proxy: {
        '/api/v4': { target: env.VITE_RAIN_API_PROXY_TARGET || 'http://localhost:8000', changeOrigin: true },
      },
    },
    // The graph library's layout workers (NFCU platform admin) import CommonJS
    // packages. The production build bundles each worker; the dev server serves
    // worker files unbundled, so their dependencies must be pre-bundled or the
    // workers fail to start ("Failed to fetch a worker script").
    optimizeDeps: {
      include: ['@neo4j-bloom/dagre', 'bin-pack', 'graphlib', 'cytoscape', 'cytoscape-cose-bilkent'],
      rolldownOptions: { plugins: [graphlibLodash()] },
    },
    // Vitest transforms .jsx through a different pipeline than the app build,
    // where it defaults to the classic JSX runtime — module-scope JSX in a .jsx
    // file then throws "React is not defined" under test but works in the app.
    // Pinning the automatic runtime makes the two pipelines agree. (Vite 8 and
    // Vitest 4 transform with Oxc; an `esbuild` option would be ignored.)
    oxc: { jsx: { runtime: 'automatic', importSource: 'react' } },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.js'],
      css: false,
      // Several suites load persona manifests, and the first to import NFCU's
      // platform admin pulls mermaid and the graph library. On a cold CI runner
      // that alone can exceed vitest's 5 s default.
      testTimeout: 30_000,
    },
  };
})
