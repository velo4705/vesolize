import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { existsSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  base: './',
  mode: 'portable',
  plugins: [
    react(),
    tailwindcss(),
    viteSingleFile({ useRecommendedBuildConfig: true, removeViteModuleLoader: true }),
    {
      name: 'rename-portable-output',
      closeBundle() {
        const source = 'dist-portable/index.html';
        if (existsSync(source)) {
          renameSync(source, 'dist-portable/vesolize-offline.html');
          for (const entry of readdirSync('dist-portable')) {
            if (entry !== 'vesolize-offline.html') {
              rmSync(`dist-portable/${entry}`, { recursive: true, force: true });
            }
          }
        }
      },
    },
  ],
  build: {
    outDir: 'dist-portable',
    target: 'es2022',
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
});
