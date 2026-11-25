import {readFileSync} from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {fileURLToPath} from 'node:url';
import {defineConfig, type Plugin} from 'vite';

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SITE_ORIGIN = 'https://varaduplenchwar.netlify.app';
const GENERATED_SITE_FILES = ['404.html', 'robots.txt', 'sitemap.xml', 'favicon.svg', 'social-preview.png', '_headers'];

function siteFilesPlugin(): Plugin {
  const readTextFile = (fileName: string) => readFileSync(
    path.resolve(ROOT_DIR, fileName),
    'utf8'
  ).replace(/__SITE_ORIGIN__/g, SITE_ORIGIN);

  return {
    name: 'portfolio-site-files',
    enforce: 'post',
    transformIndexHtml(html: string) {
      return html.replace(/__SITE_ORIGIN__/g, SITE_ORIGIN);
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const fileName = request.url?.split('?')[0]?.slice(1);
        if (fileName !== 'robots.txt' && fileName !== 'sitemap.xml') {
          next();
          return;
        }

        response.statusCode = 200;
        response.setHeader('Content-Type', fileName === 'sitemap.xml' ? 'application/xml; charset=utf-8' : 'text/plain; charset=utf-8');
        response.end(readTextFile(fileName));
      });
    },
    generateBundle(_options, bundle) {
      const stylesheet = Object.keys(bundle).find((fileName) => fileName.endsWith('.css'));

      GENERATED_SITE_FILES.forEach((fileName) => {
        if (fileName === 'social-preview.png') {
          this.emitFile({
            type: 'asset',
            fileName,
            source: readFileSync(path.resolve(ROOT_DIR, fileName))
          });
          return;
        }

        let source = readTextFile(fileName);
        if (fileName === '404.html' && stylesheet) {
          source = source.replace('./styles.css', `/${stylesheet}`);
        }

        this.emitFile({type: 'asset', fileName, source});
      });
    }
  };
}

export default defineConfig(() => {
  return {
    plugins: [siteFilesPlugin(), react(), tailwindcss()],
    resolve: {
      alias: {
        '@': ROOT_DIR,
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
