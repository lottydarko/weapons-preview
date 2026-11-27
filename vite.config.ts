import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SHIM_DIR = path.resolve(__dirname, 'src/preview/shims');
const MODELS_DIR = path.resolve(__dirname, 'models');
const SHIM_MAP: Record<string, string> = {
  './mapData': path.join(SHIM_DIR, 'mapData.ts'),
  './fpsBridge': path.join(SHIM_DIR, 'fpsBridge.ts'),
  './textures': path.join(SHIM_DIR, 'textures.ts'),
  './infrastructureSystem': path.join(SHIM_DIR, 'infrastructureSystem.ts'),
  './metroSystem': path.join(SHIM_DIR, 'metroSystem.ts'),
  './trafficSystem': path.join(SHIM_DIR, 'trafficSystem.ts'),
};

function simPreviewShimPlugin(): Plugin {
  return {
    name: 'sim-preview-shims',
    resolveId(source, importer) {
      if (importer && importer.includes(`${path.sep}src${path.sep}sim${path.sep}`) && SHIM_MAP[source]) {
        return SHIM_MAP[source];
      }
      return null;
    },
  };
}

function serveAndCopyModelsPlugin(): Plugin {
  const attachMiddleware = (middlewares: {
    use: (
      prefix: string,
      handler: (
        req: { url?: string },
        res: {
          statusCode: number;
          setHeader: (k: string, v: string) => void;
          end: (chunk?: Buffer | string) => void;
        },
        next: () => void
      ) => void
    ) => void;
  }) => {
    middlewares.use('/models', (req, res, next) => {
      const rel = (req.url || '/').split('?')[0].replace(/^\/+/, '');
      const fullPath = path.resolve(MODELS_DIR, rel);
      if (!fullPath.startsWith(MODELS_DIR) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        next();
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      if (ext === '.glb') {
        res.setHeader('Content-Type', 'model/gltf-binary');
      } else if (ext === '.json') {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
      } else {
        res.setHeader('Content-Type', 'application/octet-stream');
      }
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.end(fs.readFileSync(fullPath));
    });
  };

  return {
    name: 'serve-and-copy-models',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
    closeBundle() {
      const srcDir = path.join(MODELS_DIR, 'makehuman');
      const dstDir = path.resolve(__dirname, 'dist/models/makehuman');
      if (fs.existsSync(srcDir)) {
        fs.mkdirSync(dstDir, { recursive: true });
        fs.cpSync(srcDir, dstDir, { recursive: true });
      }
    },
  };
}

export default defineConfig({
  plugins: [tailwindcss(), simPreviewShimPlugin(), serveAndCopyModelsPlugin()],
  server: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: true,
    hmr: false,
  },
  preview: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
