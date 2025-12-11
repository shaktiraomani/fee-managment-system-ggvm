// RUN THIS SCRIPT AFTER 'npm run build'
// node scripts/bundle-gas.js

const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '..', 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');
const jsPath = path.join(distDir, 'main.js');
const cssPath = path.join(distDir, 'style.css');

if (!fs.existsSync(indexHtmlPath)) {
  console.error('Error: dist/index.html not found. Run "npm run build" first.');
  process.exit(1);
}

let html = fs.readFileSync(indexHtmlPath, 'utf-8');

// Inline JS
if (fs.existsSync(jsPath)) {
  const jsContent = fs.readFileSync(jsPath, 'utf-8');
  // Remove the external script tag
  html = html.replace(/<script type="module" crossorigin src="\/main.js"><\/script>/, '');
  html = html.replace(/<script type="module" crossorigin src="main.js"><\/script>/, '');
  // Add inline script
  html = html.replace('</body>', `<script>${jsContent}</script></body>`);
  console.log('Inlined main.js');
}

// Inline CSS
if (fs.existsSync(cssPath)) {
  const cssContent = fs.readFileSync(cssPath, 'utf-8');
  // Remove the external link tag
  html = html.replace(/<link rel="stylesheet" crossorigin href="\/style.css">/, '');
  html = html.replace(/<link rel="stylesheet" crossorigin href="style.css">/, '');
  // Add inline style
  html = html.replace('</head>', `<style>${cssContent}</style></head>`);
  console.log('Inlined style.css');
}

fs.writeFileSync(indexHtmlPath, html);
console.log('Successfully created single-file deployment at dist/index.html');
