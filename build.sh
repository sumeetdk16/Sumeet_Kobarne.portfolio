#!/bin/bash
set -e

# Static site: copy the files that make up the site into dist/
rm -rf dist
mkdir -p dist
cp index.html projects.html style.css main.js scroll-gradient-reveal.js koi-pond.js sand-garden.js specular-button.js dist/
mkdir -p dist/images && cp -R images/projects dist/images/ && cp images/crackalgo-logo.png dist/images/
for f in resume.pdf profile.jpg avatar-favicon.png robots.txt sitemap.xml; do
  cp "$f" dist/ 2>/dev/null || true
done

echo "Build complete — dist/ is ready"
