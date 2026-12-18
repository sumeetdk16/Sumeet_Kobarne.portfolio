// Build step: render the project cards into dist/*.html so crawlers see them
// without running JavaScript. main.js stays the single source of truth: this
// script lifts the project data and card template out of it and runs them in
// Node. main.js still re-renders the same markup in the browser.
//
// Usage: node scripts/prerender.mjs <distDir>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const DOMAIN = 'https://sumeet-kobarne-portfolio.vercel.app';
const dist = process.argv[2] || 'dist';
const src = readFileSync('main.js', 'utf8');

// Pull one top-level `const NAME = …` or `function NAME(…) {…}` out of the IIFE
// (2-space indent).
function lift(name) {
  const m = src.match(new RegExp(`\\n  (const ${name} = |function ${name}\\()`));
  if (!m) throw new Error(`prerender: "${name}" not found in main.js`);
  const start = m.index + 1;
  const lineEnd = src.indexOf('\n', start);
  const first = src.slice(start, lineEnd);
  if (first.trimEnd().endsWith(';')) return first;
  const close = first.startsWith('  function') ? '\n  }\n' : /\[\s*$/.test(first) ? '\n  ];' : '\n  };';
  const end = src.indexOf(close, start);
  if (end < 0) throw new Error(`prerender: end of "${name}" not found`);
  return src.slice(start, end + close.length);
}

const names = ['PROJECTS', 'EXTRA_PROJECTS', 'META', 'GROQ_URL', 'STACK_ICON', 'ART', 'ICONS', 'esc', 'ALL_PROJECTS', 'STATUS_LABEL', 'stackAvatars', 'projectCard'];
const code = names.map(lift).join('\n') + '\n;({ ALL_PROJECTS, projectCard, esc });';
const { ALL_PROJECTS, projectCard } = vm.runInNewContext(code, {});

const all = ALL_PROJECTS();
const cards = (list) => list.map(projectCard).join('');

function fill(html, attr, list) {
  const re = new RegExp(`(<div class="mx-projects" ${attr}[^>]*>)(</div>)`);
  if (!re.test(html)) throw new Error(`prerender: host [${attr}] not found`);
  const body = cards(list);
  return html.replace(re, (_, open, close) => open + body + close);
}

// Homepage: featured projects + freelance work
let home = readFileSync(join(dist, 'index.html'), 'utf8');
home = fill(home, 'data-projects="home"', all.filter((p) => p.home));
home = fill(home, 'data-freelance', all.filter((p) => p.freelance));
writeFileSync(join(dist, 'index.html'), home);

// Projects page: every project, plus an ItemList for structured data
let proj = readFileSync(join(dist, 'projects.html'), 'utf8');
proj = fill(proj, 'data-project-cards', all);
const itemList = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  '@id': `${DOMAIN}/projects#list`,
  name: 'Projects by Sumeet Kobarne',
  numberOfItems: all.length,
  itemListElement: all.map((p, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'CreativeWork',
      name: p.name,
      ...(p.url ? { url: p.url } : {}),
      description: p.long,
      ...(p.sub ? { alternativeHeadline: p.sub } : {}),
      keywords: p.tags.join(', '),
      ...(p.shot ? { image: `${DOMAIN}/images/projects/${p.shot}.webp` } : {}),
      author: { '@id': `${DOMAIN}/#person` },
    },
  })),
};
const ld = `  <script type="application/ld+json">${JSON.stringify(itemList).replace(/</g, '\\u003c')}</script>\n</head>`;
proj = proj.replace('</head>', () => ld);
writeFileSync(join(dist, 'projects.html'), proj);

console.log(`prerender: ${all.length} projects rendered into ${dist}/index.html and ${dist}/projects.html`);
