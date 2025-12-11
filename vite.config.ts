import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'single-file-bundler',
      enforce: 'post',
      generateBundle(options, bundle) {
        const htmlFile = bundle['index.html'];
        if (!htmlFile) return;

        let html = (htmlFile as any).source as string;
        const toDelete = [];

        for (const [fileName, chunk] of Object.entries(bundle)) {
          const c = chunk as any;
          
          // Inline CSS
          if (c.type === 'asset' && fileName.endsWith('.css')) {
            const regex = new RegExp(`<link[^>]*href=["'][^"']*${fileName}["'][^>]*>`, 'i');
            if (regex.test(html)) {
              // Use callback to avoid replacing special patterns like $&
              html = html.replace(regex, () => `<style>${c.source}</style>`);
              toDelete.push(fileName);
            }
          }
          
          // Inline JS
          if (c.type === 'chunk' && c.isEntry) {
            const scriptRegex = new RegExp(`<script[^>]*src=["'][^"']*${fileName}["'][^>]*><\/script>`, 'i');
            const preloadRegex = new RegExp(`<link[^>]*rel=["']modulepreload["'][^>]*href=["'][^"']*${fileName}["'][^>]*>`, 'i');
            
            if (scriptRegex.test(html)) {
              // Escape closing script tags to prevent breaking the HTML structure
              const sanitizedCode = c.code.replace(/<\/script>/g, '<\\/script>');
              
              // CRITICAL FIX: Use a callback function for replacement.
              // Direct string replacement interprets '$' characters (like $&, $1) as patterns,
              // which destroys the bundled JavaScript code causing SyntaxErrors.
              html = html.replace(scriptRegex, () => `<script type="module">${sanitizedCode}</script>`);
              
              if (preloadRegex.test(html)) {
                html = html.replace(preloadRegex, () => '');
              }
              
              toDelete.push(fileName);
            }
          }
        }
        
        // Remove assets to ensure only index.html remains
        toDelete.forEach(file => delete bundle[file]);
        
        (htmlFile as any).source = html;
      }
    }
  ],
  base: './', 
  build: {
    outDir: 'dist',
    cssCodeSplit: false,
    assetsInlineLimit: 100000000, 
    modulePreload: {
      polyfill: false 
    },
    rollupOptions: {
      output: {
        entryFileNames: '[name].js', 
        assetFileNames: '[name].[ext]',
      },
    },
  },
});