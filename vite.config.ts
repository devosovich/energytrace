/// <reference types="vitest" />

import { Plugin, defineConfig, loadEnv } from 'vite';
import analog from '@analogjs/platform';

/**
 * Analog's production build defines `ngServerMode` from the top-level `build.ssr`, which is unset
 * because the server bundle is built as a separate `ssr` environment. Both bundles therefore get
 * `ngServerMode = false`, which strips Angular's server-only code paths — e.g. `@defer` blocks
 * with hydrate triggers render empty in the prerendered HTML. Set it correctly per environment.
 */
function ngServerModePerEnvironment(): Plugin {
  return {
    name: 'ng-server-mode-per-environment',
    configEnvironment(name, _config, env) {
      if (env.command === 'build' && name === 'ssr') {
        return { define: { ngServerMode: 'true' } };
      }
      return undefined;
    },
  };
}

/**
 * Inlines the global stylesheet into index.html so the first paint does not wait for a separate
 * render-blocking CSS request.
 */
function inlineGlobalCss(): Plugin {
  return {
    name: 'inline-global-css',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml(html, ctx) {
      if (!ctx.bundle) return html;
      return html.replace(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/g, (tag, href: string) => {
        const asset = Object.values(ctx.bundle!).find(
          (chunk) => chunk.type === 'asset' && href.endsWith('/' + chunk.fileName),
        );
        return asset && asset.type === 'asset' ? `<style>${asset.source}</style>` : tag;
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // `.env` files are not in process.env inside the config; loadEnv merges them with the real environment.
  const env = loadEnv(mode, '.', 'VITE_');

  return {
    // Served from https://devosovich.github.io/energytrace/ by default. On a custom domain build with VITE_BASE=/.
    base: env['VITE_BASE'] || '/energytrace/',
    build: {
      target: ['es2020'],
      // Small font subsets would otherwise become base64 in the stylesheet that is inlined into the
      // page, so every visitor would download subsets their text never uses.
      assetsInlineLimit: (file: string) => (/\.woff2?$/.test(file) ? false : undefined),
    },
    resolve: {
      mainFields: ['module'],
    },
    plugins: [
      analog({
        // Static site generation: every route below is pre-rendered to HTML at build time.
        ssr: true,
        static: true,
        prerender: {
          routes: ['/'],
        },
      }),
      ngServerModePerEnvironment(),
      inlineGlobalCss(),
    ],
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['src/test-setup.ts'],
      include: ['src/**/*.spec.ts'],
      reporters: ['default'],
    },
  };
});
