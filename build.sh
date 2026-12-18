#!/bin/bash
set -e

# Static site: copy the files that make up the site into dist/
rm -rf dist
mkdir -p dist
cp index.html projects.html style.css main.js scroll-gradient-reveal.js koi-pond.js sand-garden.js specular-button.js dist/
mkdir -p dist/images/projects && cp images/projects/*.webp dist/images/projects/
mkdir -p dist/images/avatars && cp images/avatars/*.svg dist/images/avatars/
cp images/crackalgo-logo.png dist/images/
for f in resume.pdf profile.jpg profile.webp og.jpg avatar-favicon.png robots.txt sitemap.xml; do
  cp "$f" dist/ 2>/dev/null || true
done

# Render project cards into the HTML so crawlers see them without JavaScript.
# If it fails, the site still works: main.js renders the cards in the browser.
if command -v node >/dev/null 2>&1; then
  node scripts/prerender.mjs dist || echo "warning: prerender failed; cards will render client-side only"
fi

# Minify JS and CSS (esbuild ships with vite in devDependencies)
ESBUILD=./node_modules/.bin/esbuild
if [ -x "$ESBUILD" ]; then
  for f in dist/*.js dist/style.css; do
    "$ESBUILD" "$f" --minify --log-level=warning --outfile="$f" --allow-overwrite
  done
else
  echo "warning: esbuild not found; shipping unminified JS/CSS"
fi

echo "Build complete — dist/ is ready"
