import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { cpSync, existsSync, mkdirSync, createReadStream, statSync } from "node:fs";
import { resolve, extname } from "node:path";
import { COUNTER_API_TOKEN, fetchVisitCount } from "./counter.config.mjs";

const IMAGE_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".JPG": "image/jpeg",
};

function portfolioImagesPlugin(): Plugin {
  const imagesRoot = resolve(__dirname, "images");

  return {
    name: "copy-portfolio-images",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith("/images/")) {
          next();
          return;
        }

        const rel = decodeURIComponent(req.url.slice("/images/".length).split("?")[0] ?? "");
        const filePath = resolve(imagesRoot, rel);

        if (!filePath.startsWith(imagesRoot) || !existsSync(filePath) || !statSync(filePath).isFile()) {
          next();
          return;
        }

        const mime = IMAGE_MIME[extname(filePath)] ?? "application/octet-stream";
        res.setHeader("Content-Type", mime);
        res.setHeader("Cache-Control", "public, max-age=86400");
        createReadStream(filePath).pipe(res);
      });
    },
    closeBundle() {
      const to = resolve(__dirname, "dist/images");
      if (!existsSync(imagesRoot)) return;
      mkdirSync(resolve(__dirname, "dist"), { recursive: true });
      cpSync(imagesRoot, to, { recursive: true });
    },
  };
}

function visitCounterPlugin(env: Record<string, string>): Plugin {
  return {
    name: "visit-counter-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split("?")[0] ?? "";
        if (url !== "/api/visit") {
          next();
          return;
        }

        const readOnly = (req.url ?? "").includes("read=1");
        const token = env.COUNTER_API_TOKEN?.trim() || COUNTER_API_TOKEN;

        try {
          const count = await fetchVisitCount(readOnly, token);
          res.statusCode = count == null ? 502 : 200;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ count }));
        } catch {
          res.statusCode = 502;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ count: null }));
        }
      });
    },
  };
}

/**
 * Static-site build for Netlify / any static host.
 * `vite build` emits a fully self-contained `dist/` folder — no Node runtime at request time.
 * Legacy content images are copied from `/images` into `dist/images`.
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
  plugins: [react(), portfolioImagesPlugin(), visitCounterPlugin(env)],
  base: "/",
  publicDir: "public",
  build: {
    outDir: "dist",
    assetsDir: "assets",
    sourcemap: false,
    emptyOutDir: true,
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/gsap") || id.includes("node_modules/lenis")) {
            return "motion";
          }
          if (id.includes("node_modules/react") || id.includes("node_modules/react-dom") || id.includes("node_modules/react-router")) {
            return "react";
          }
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
};
});
