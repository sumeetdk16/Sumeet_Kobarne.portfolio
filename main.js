/* Sumeet Kobarne — portfolio interactions (no dependencies) */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const GH_USER = 'sumeetdk16';
  const EMAIL = 'kobarne21@gmail.com';
  const isHome = !!$('#home');

  /* ───────────────────────── Data (resume + GitHub) ───────────────────────── */

  const PROJECTS = [
    {
      year: '2026',
      items: [
        {
          name: 'CrackAlgo', url: 'https://crackalgo.in',
          desc: 'DSA sheet tracker with live coding-profile stats.',
          long: 'A unified tech-interview prep platform that aggregates live stats from the LeetCode, Codeforces and GitHub APIs into a single profile. Live in production with 500+ registered users.',
          points: ['Curated DSA sheets, a company-wise question bank and a 20-pattern DSA module.', 'System design resources, CS subject notes, aptitude/HR banks, progress analytics and a leaderboard.'],
          tags: ['Next.js', 'React', 'REST APIs', 'Vercel'],
        },
        {
          name: 'Monetra', url: 'https://monetra-jet.vercel.app',
          desc: 'Your spending from food & shopping apps in one dashboard.',
          long: 'A browser extension that brings spending from Swiggy, Zomato, Amazon, Flipkart, Blinkit, Zepto, JioMart and Myntra into one dashboard. It reads order history from apps you are already signed in to and keeps everything in the browser.',
          points: ['No account, no server and no analytics — read-only, local-first.', 'Dashboard, storage, analytics, sync pipeline and a companion website.'],
          tags: ['JavaScript', 'Chrome Extension', 'Vercel'],
        },
        {
          name: 'Slipstream', url: 'https://slipstream-lime.vercel.app',
          desc: 'Switch AI models without losing your conversation.',
          long: 'A Manifest V3 Chrome extension that carries live AI conversation context across ChatGPT, Claude, Gemini, Copilot, Grok and Perplexity — no more 3–4 messages lost re-explaining after a model switch.',
          points: ['Groq LLM API (GPT-OSS 120B) compresses chats into a five-section handoff brief, with a trimmed-transcript fallback.', '6 platform adapters with usage-limit detection, a local-only privacy model and a 58-test suite.'],
          tags: ['JavaScript', 'Chrome MV3', 'Groq API', 'Storage API'],
        },
        {
          name: 'Criminal Network Analysis', url: 'https://github.com/sumeetdk16/criminal-network-analysis',
          desc: 'SIH 2026 — AI decision support for investigators.',
          long: 'Built for Smart India Hackathon 2026 (PS 26189): ingests fragmented multi-source crime data, resolves records into single identities, builds a relationship graph, ranks influence and flags suspicious patterns — citing the source record behind every claim.',
          points: ['Entity resolution, graph analytics and pattern detection on fully synthetic data.', 'One-command setup with no database or model downloads.'],
          tags: ['Python', 'Graph Analytics', 'AI'],
        },
        {
          name: 'Ollama AI Agent', url: 'https://github.com/sumeetdk16/python-ai-agent-ollama',
          desc: 'A personal AI assistant with tools, running locally.',
          long: 'A personal AI agent written in Python that runs on a local Ollama model, with a small tool layer and a knowledge base.',
          points: ['Local-first: runs fully on your own machine through Ollama.'],
          tags: ['Python', 'Ollama', 'LLM'],
        },
      ],
    },
    {
      year: 'Client work',
      items: [
        {
          name: 'PK Solar Power', url: 'https://pksolarpower.in/', badge: 'client',
          desc: 'Full-stack site for a rooftop solar installer.',
          long: 'A full-stack business website for a rooftop solar installer serving Bhusawal, Jalgaon, Pune, Nashik and more: city landing pages, a quote form, subsidy info and gallery, with UI design, backend logic and production deployment.',
          points: ['Delivered end to end as a solo developer, from requirements brief to production release.'],
          tags: ['React', 'Node.js', 'UI/UX', 'Deployment'],
        },
        {
          name: 'FrameVerse', url: null, badge: 'client',
          desc: 'Full-stack e-commerce and product platform.',
          long: 'Built through Veloce Studios: a full-stack e-commerce / product platform where I owned the frontend, backend and deployment.',
          points: ['Delivered end to end as a solo developer.'],
          tags: ['React', 'Node.js', 'JavaScript'],
        },
        {
          name: 'Whitfield Dental', url: 'https://whitfield-dental.vercel.app',
          desc: 'Website for a dental clinic.',
          long: 'A marketing website for a dental practice — services, team and appointment calls to action.',
          points: ['Responsive, fast static build deployed on Vercel.'],
          tags: ['HTML', 'CSS', 'JavaScript'],
        },
        {
          name: 'Diamond D Pools', url: 'https://diamondd-pools-site.vercel.app',
          desc: 'Website for a pool-service business in East Texas.',
          long: 'A service-business website for pool cleaning, maintenance and repair, with service areas and a free-estimate flow.',
          points: ['Responsive static build deployed on Vercel.'],
          tags: ['HTML', 'CSS', 'JavaScript'],
        },
      ],
    },
  ];
  const EXTRA_PROJECTS = [
    {
      name: 'Veloce Studio', url: 'https://website-agency-psi.vercel.app/',
      desc: 'Website for my freelance web design & development studio.',
      long: 'The site for Veloce Studio, my freelance web design & development agency: services, selected work, process, FAQ and client reviews, with a light/dark theme and motion-rich GSAP and WebGL interactions.',
      points: ['Built and deployed as a solo developer.'],
      tags: ['Next.js', 'React', 'GSAP', 'Three.js', 'Supabase'],
    },
    {
      name: 'DSA Practice', url: 'https://github.com/sumeetdk16/DSA-PRACTICE',
      desc: 'Daily DSA solutions in C++.',
      long: 'Daily solutions to data structures and algorithms problems from LeetCode and other platforms, focused on patterns and complexity analysis.',
      points: ['Arrays, strings, trees, graphs, two pointers, sliding window, bit manipulation and number theory.'],
      tags: ['C++', 'DSA'],
    },
  ];

  // cover: shot = screenshot in /images/projects, art = line illustration key; status: live | building | delivered
  const META = {
    'CrackAlgo': { status: 'live', sub: 'DSA Sheet Tracker & Coding Profile Dashboard', shot: 'crackalgo', home: true },
    'Slipstream': { status: 'live', sub: 'Carry AI chats across ChatGPT, Claude & Gemini', shot: 'slipstream', home: true },
    'Monetra': { status: 'live', sub: 'Food & Shopping Spends in One Dashboard', shot: 'monetra', home: true },
    'Criminal Network Analysis': { status: 'building', sub: 'Smart India Hackathon 2026 · PS 26189', art: 'graph', home: true },
    'Ollama AI Agent': { status: 'building', sub: 'Local-first Python AI Assistant', art: 'terminal' },
    'PK Solar Power': { status: 'live', sub: 'Rooftop Solar Installer · Client Website', shot: 'pksolar', freelance: true },
    'Veloce Studio': { status: 'live', sub: 'Web Design & Development Agency', shot: 'veloce', freelance: true },
    'FrameVerse': { status: 'delivered', sub: 'E-commerce & Product Platform', art: 'frames' },
    'Whitfield Dental': { status: 'live', sub: 'Dental Clinic Website', shot: 'whitfield' },
    'Diamond D Pools': { status: 'live', sub: 'Pool Service Business Website', shot: 'diamondd' },
    'DSA Practice': { status: 'building', sub: 'Daily DSA Solutions in C++', art: 'code' },
  };
  const STACK_ICON = {
    'Next.js': ['nextdotjs', '000000', 1], 'React': ['react', '61DAFB'], 'Vercel': ['vercel', '000000', 1], 'JavaScript': ['javascript', 'F7DF1E'],
    'Chrome Extension': ['googlechrome', '4285F4'], 'Chrome MV3': ['googlechrome', '4285F4'], 'Python': ['python', '3776AB'], 'Ollama': ['ollama', '000000', 1],
    'Node.js': ['nodedotjs', '5FA04E'], 'GSAP': ['greensock', '0AE448'], 'Three.js': ['threedotjs', '000000', 1], 'Supabase': ['supabase', '3FCF8E'], 'HTML': ['html5', 'E34F26'], 'CSS': ['css', '663399'], 'C++': ['cplusplus', '00599C'],
    'REST APIs': 'api', 'Groq API': 'spark', 'LLM': 'spark', 'AI': 'spark', 'Storage API': 'db', 'Graph Analytics': 'api', 'UI/UX': 'code', 'Deployment': ['vercel', '000000', 1], 'DSA': 'code',
  };
  const ART = {
    graph: '<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M30 28 60 18l32 14-8 34-34 10-22-24zM60 18l-10 58M30 28l54 38M92 32 28 52" stroke-opacity=".55"/><g fill="var(--bg)"><circle cx="30" cy="28" r="7"/><circle cx="60" cy="18" r="5"/><circle cx="92" cy="32" r="9"/><circle cx="84" cy="66" r="6"/><circle cx="50" cy="76" r="5"/><circle cx="28" cy="52" r="6"/></g><circle cx="92" cy="32" r="3.5" fill="#ef4444" stroke="none"/><path d="M8 84h104" stroke-dasharray="2 4" stroke-opacity=".4"/></svg>',
    terminal: '<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="10" width="100" height="70" rx="8" fill="var(--bg)"/><path d="M10 24h100"/><circle cx="20" cy="17" r="2"/><circle cx="28" cy="17" r="2"/><circle cx="36" cy="17" r="2"/><path d="m22 38 8 6-8 6M36 50h18"/><path d="M22 62h44M22 70h28" stroke-opacity=".45"/><path d="M84 40c8-6 16 0 12 8s4 14 10 10" stroke-opacity=".6"/></svg>',
    solar: '<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="92" cy="20" r="8"/><path d="M92 4v5M92 31v5M76 20h5M103 20h5M81 9l3 3M100 28l3 3M103 9l-3 3" stroke-opacity=".6"/><path d="m14 70 18-34h58L72 70z" fill="var(--bg)"/><path d="M26 47h56M20 58h56M46 36l-8 34M66 36l-8 34" stroke-opacity=".6"/><path d="M48 70v12M36 82h24"/></svg>',
    frames: '<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><rect x="16" y="18" width="40" height="52" rx="3" fill="var(--bg)" transform="rotate(-6 36 44)"/><rect x="64" y="14" width="42" height="56" rx="3" fill="var(--bg)" transform="rotate(5 85 42)"/><rect x="40" y="28" width="40" height="52" rx="3" fill="var(--bg)"/><path d="m46 70 10-14 8 9 6-6 6 11" stroke-opacity=".6"/><circle cx="68" cy="40" r="4"/><path d="M84 82h18M93 76v12" stroke="#ef4444"/></svg>',
    code: '<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="m40 28-18 17 18 17M80 28l18 17-18 17M66 20 54 70"/><path d="M14 82h92" stroke-dasharray="2 4" stroke-opacity=".4"/><text x="60" y="14" text-anchor="middle" font-size="8" fill="currentColor" stroke="none" font-family="monospace">O(n log n)</text></svg>',
  };

  const ICONS = {
    api: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/></svg>',
    db: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 16 4-4-4-4M6 8l-4 4 4 4M14.5 4l-5 16"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.94 14.06 4 20M14 4l1.2 3.8L19 9l-3.8 1.2L14 14l-1.2-3.8L9 9l3.8-1.2z"/></svg>',
    test: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6L4 19a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/></svg>',
    agile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>',
  };

  const TECH = [
    { n: 'C++', c: 'Languages', s: 'cplusplus', b: '#00599C' },
    { n: 'C', c: 'Languages', s: 'c', b: '#5C6BC0' },
    { n: 'JavaScript', c: 'Languages', s: 'javascript', b: '#EAB308' },
    { n: 'Python', c: 'Languages', s: 'python', b: '#3776AB' },
    { n: 'React', c: 'Frontend', s: 'react', b: '#61DAFB' },
    { n: 'Next.js', c: 'Frontend', s: 'nextdotjs', b: '#0070F3', mono: true },
    { n: 'HTML', c: 'Frontend', s: 'html5', b: '#E34F26' },
    { n: 'CSS', c: 'Frontend', s: 'css', b: '#663399' },
    { n: 'Tailwind CSS', c: 'Frontend', s: 'tailwindcss', b: '#06B6D4' },
    { n: 'Node.js', c: 'Backend', s: 'nodedotjs', b: '#5FA04E' },
    { n: 'Express', c: 'Backend', s: 'express', b: '#68A063', mono: true },
    { n: 'REST APIs', c: 'Backend', i: 'api', b: '#0EA5E9' },
    { n: 'MongoDB', c: 'Databases', s: 'mongodb', b: '#47A248' },
    { n: 'MySQL', c: 'Databases', s: 'mysql', b: '#4479A1' },
    { n: 'SQL', c: 'Databases', i: 'db', b: '#336791' },
    { n: 'Git & GitHub', c: 'Tools', s: 'git', b: '#F05032' },
    { n: 'VS Code', c: 'Tools', i: 'code', b: '#007ACC' },
    { n: 'Postman', c: 'Tools', s: 'postman', b: '#FF6C37' },
    { n: 'Vercel', c: 'Tools', s: 'vercel', b: '#737373', mono: true },
    { n: 'Chrome Extensions', c: 'Tools', s: 'googlechrome', b: '#4285F4' },
    { n: 'Groq / LLM APIs', c: 'AI', i: 'spark', b: '#F55036' },
    { n: 'Ollama', c: 'AI', s: 'ollama', b: '#737373', mono: true },
    { n: 'Automated Testing', c: 'Tools', i: 'test', b: '#10B981' },
    { n: 'Agile', c: 'Tools', i: 'agile', b: '#8B5CF6' },
  ];

  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const ARROW = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  const isDark = () => root.classList.contains('dark');

  /* ───────────────────────── Sound ───────────────────────── */

  const Sound = (() => {
    let ctx = null;
    let unlocked = false;
    const unlock = () => {
      if (unlocked) return;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        unlocked = true;
      } catch (e) { /* no audio */ }
    };
    ['pointerdown', 'keydown'].forEach((ev) => window.addEventListener(ev, unlock, { once: true, passive: true }));
    let enabled = true;
    try { enabled = localStorage.getItem('sound') !== 'off'; } catch (e) {}
    const blip = (freq = 660, vol = 0.05, dur = 0.07, type = 'sine') => {
      if (!enabled || !unlocked || !ctx || reduceMotion.matches) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(freq * 1.5, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    };
    const setEnabled = (on) => { enabled = on; try { localStorage.setItem('sound', on ? 'on' : 'off'); } catch (e) {} };
    return { blip, hover: () => blip(880, 0.022, 0.05), click: () => blip(520, 0.045, 0.08, 'triangle'), get enabled() { return enabled; }, setEnabled };
  })();

  /* ───────────────────────── Pixel "S" logo ───────────────────────── */

  function renderLogo() {
    // Crisp terminal tile: pixel "S" + blinking cursor block → "S_"
    const S = ['.###.', '#...#', '#....', '.###.', '....#', '#...#', '.###.'];
    let px = '';
    S.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') px += `M${2 + x} ${3 + y}h1v1h-1z`; }));
    $$('[data-logo]').forEach((host) => {
      host.innerHTML = `<svg viewBox="0 0 13 13" width="34" height="34" shape-rendering="crispEdges" aria-hidden="true">
        <rect class="lg-tile" x="0.4" y="0.4" width="12.2" height="12.2" rx="3" shape-rendering="geometricPrecision"/>
        <path class="lg-glyph" d="${px}"/>
        <rect class="lg-cursor" x="8" y="9" width="3" height="1"/>
      </svg>`;
    });
  }


  /* ───────────────────────── Theme ───────────────────────── */

  function setTheme(dark) {
    root.classList.toggle('dark', dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
    document.dispatchEvent(new CustomEvent('themechange'));
  }

  function toggleTheme(origin) {
    Sound.click();
    const next = !isDark();
    if (!document.startViewTransition || reduceMotion.matches) return setTheme(next);
    let x = innerWidth / 2, y = innerHeight / 2;
    if (origin) {
      const r = origin.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
    const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => setTheme(next));
    vt.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
        { duration: 550, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  }

  function initTheme() {
    $$('[data-theme-toggle]').forEach((btn) => btn.addEventListener('click', () => toggleTheme(btn)));
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      try { if (!localStorage.getItem('theme')) setTheme(e.matches); } catch (_) {}
    });
  }

  /* ───────────────────────── Scroll reveal ───────────────────────── */

  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      revealIO.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -40px 0px', threshold: 0.08 });

  function reveal(el) {
    const d = el.dataset;
    if (d.y) el.style.setProperty('--ry', d.y + 'px');
    if (d.blur) el.style.setProperty('--rb', d.blur + 'px');
    if (d.duration) el.style.setProperty('--rd', d.duration + 's');
    if (d.delay) el.style.setProperty('--rdl', d.delay + 's');
    revealIO.observe(el);
  }
  const revealAll = (scope = document) => $$('[data-reveal]', scope).forEach(reveal);

  /* ───────────────────────── Count-up ───────────────────────── */

  function countUp(el) {
    const to = +el.dataset.count;
    if (!isFinite(to)) return;
    if (reduceMotion.matches) { el.textContent = to.toLocaleString(); return; }
    const start = performance.now();
    const dur = 1200;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))).toLocaleString();
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      countUp(e.target);
      countIO.unobserve(e.target);
    });
  }, { threshold: 0.6 });

  /* ───────────────────────── Projects ───────────────────────── */

  const ALL_PROJECTS = () => PROJECTS.flatMap((g) => g.items).concat(EXTRA_PROJECTS).map((p) => ({ ...p, ...(META[p.name] || {}) }));
  const STATUS_LABEL = { live: 'Live', building: 'Building', delivered: 'Delivered' };

  function stackAvatars(tags) {
    const seen = new Set();
    const icons = [];
    tags.forEach((t) => {
      const ic = STACK_ICON[t];
      if (!ic) return;
      const key = Array.isArray(ic) ? ic[0] : ic;
      if (seen.has(key)) return;
      seen.add(key);
      const html = Array.isArray(ic)
        ? `<img ${ic[2] ? 'class="mono-ico"' : ''} src="https://cdn.simpleicons.org/${ic[0]}/${ic[1]}" alt="" width="18" height="18" loading="lazy" />`
        : ICONS[ic];
      icons.push(`<span data-tip="${esc(t)}">${html}</span>`);
    });
    const shown = icons.slice(0, 3).join('');
    const more = icons.length > 3 ? `<span class="more">+${icons.length - 3} more</span>` : '';
    return `<div class="stack-ava">${shown}${more}</div>`;
  }

  function projectCard(p, i) {
    const tag = p.url ? `a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer"` : 'div';
    const close = p.url ? 'a' : 'div';
    const cover = p.shot
      ? `<span class="p-shot"><img src="images/projects/${p.shot}.jpg" alt="" loading="lazy" width="960" height="600" /></span>`
      : `<span class="p-art">${ART[p.art] || ART.code}</span>`;
    return `<${tag} class="p-card" data-reveal data-y="18" data-delay="${((i % 2) * 0.06).toFixed(2)}">
      <div class="p-cover">
        <div class="p-cover-head"><strong>${esc(p.name)}</strong><span>${esc(p.sub || '')}</span></div>
        ${cover}
        <span class="p-tag">@sumeetdk16</span>
      </div>
      <div class="p-title-row"><h3>${esc(p.name)}</h3>${p.url ? `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>` : ''}</div>
      <p class="p-desc">${esc(p.long)}</p>
      <div class="p-foot">${stackAvatars(p.tags)}<span class="p-status ${p.status}">${STATUS_LABEL[p.status] || ''}</span></div>
    </${close}>`;
  }

  function renderProjects() {
    $$('[data-projects], [data-project-cards]').forEach((host) => {
      const all = ALL_PROJECTS();
      const list = host.hasAttribute('data-project-cards') ? all : all.filter((p) => p.home);
      host.innerHTML = list.map(projectCard).join('');
      revealAll(host);
      bindTips(host);
    });
    $$('[data-freelance]').forEach((host) => {
      const list = ALL_PROJECTS().filter((p) => p.freelance);
      host.innerHTML = list.map(projectCard).join('');
      revealAll(host);
      bindTips(host);
    });
    // grid / list toggle (remembered)
    const host = $('[data-projects], [data-project-cards]');
    const btns = $$('[data-view]');
    if (!host || !btns.length) return;
    const apply = (v, animate) => {
      host.dataset.layout = v;
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
      if (animate && !reduceMotion.matches) host.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
    };
    let saved = 'grid';
    try { saved = localStorage.getItem('proj-view') || 'grid'; } catch (e) {}
    apply(saved, false);
    btns.forEach((b) => b.addEventListener('click', () => {
      Sound.click();
      apply(b.dataset.view, true);
      try { localStorage.setItem('proj-view', b.dataset.view); } catch (e) {}
    }));
  }

  /* ───────────────────────── Tech stack ───────────────────────── */

  function renderTech() {
    const grid = $('.tech-grid');
    if (!grid) return;
    grid.innerHTML = TECH.map((t, i) => {
      const ico = t.s
        ? `<img src="https://cdn.simpleicons.org/${t.s}/${t.mono ? '000000' : t.b.slice(1)}" alt="" width="16" height="16" loading="lazy" ${t.mono ? 'class="mono-ico"' : ''} />`
        : ICONS[t.i];
      return `<div class="tech-cell" data-reveal data-y="14" data-delay="${Math.min(i * 0.015, 0.4)}" data-cat="${esc(t.c)}"><div class="tech-pill" style="--brand:${t.b}" data-i="${i}"><span class="ti">${ico}</span><span>${esc(t.n)}</span></div></div>`;
    }).join('');

    // pentatonic notes — "hover to play"
    const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
    $$('.tech-pill', grid).forEach((p) => {
      const f = notes[(+p.dataset.i) % notes.length];
      p.addEventListener('pointerenter', () => Sound.blip(f, 0.03, 0.14));
      p.addEventListener('click', () => Sound.blip(f / 2, 0.05, 0.2, 'triangle'));
    });

    const sel = $('[data-filter]');
    if (!sel) return;
    const btn = $('.select-btn', sel);
    const menu = $('.select-menu', sel);
    const cats = ['All', ...new Set(TECH.map((t) => t.c))];
    const count = (c) => (c === 'All' ? TECH.length : TECH.filter((t) => t.c === c).length);
    menu.innerHTML = cats.map((c) => `<li role="option" data-c="${esc(c)}"><span>${esc(c)}</span><span class="mono">${count(c)}</span></li>`).join('');
    const apply = (c, animate) => {
      $('.select-label', sel).textContent = c;
      $('.select-count', sel).textContent = count(c);
      $$('li', menu).forEach((li) => { li.classList.toggle('active-opt', li.dataset.c === c); li.setAttribute('aria-selected', String(li.dataset.c === c)); });
      let k = 0;
      $$('[data-cat]', grid).forEach((w) => {
        const show = c === 'All' || w.dataset.cat === c;
        w.style.display = show ? '' : 'none';
        if (show && animate && !reduceMotion.matches) {
          w.animate([{ opacity: 0, transform: 'translateY(10px)', filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 380, delay: k++ * 18, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
        }
      });
    };
    apply('All', false);
    const close = () => { sel.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      Sound.click();
      const open = !sel.classList.contains('open');
      sel.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    menu.addEventListener('click', (e) => {
      const li = e.target.closest('li');
      if (!li) return;
      Sound.click();
      apply(li.dataset.c, true);
      close();
    });
    document.addEventListener('click', (e) => { if (!sel.contains(e.target)) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* ───────────────────────── Toast + copy ───────────────────────── */

  let toastT;
  function toast(msg) {
    const t = $('.toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('show'), 1800);
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (_) {}
      ta.remove();
      return ok;
    }
  }

  function initCopy() {
    $$('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        Sound.click();
        const ok = await copy(btn.dataset.copy);
        if (!ok) { location.href = 'mailto:' + btn.dataset.copy; return; }
        btn.classList.add('copied');
        toast('Email copied');
        setTimeout(() => btn.classList.remove('copied'), 1800);
      });
    });
  }

  /* ───────────────────────── GitHub data ───────────────────────── */

  const cached = (key, ttlMs, fetcher) => {
    try {
      const raw = sessionStorage.getItem(key);
      if (raw) {
        const { t, v } = JSON.parse(raw);
        if (Date.now() - t < ttlMs) return Promise.resolve(v);
      }
    } catch (e) {}
    return fetcher().then((v) => {
      try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), v })); } catch (e) {}
      return v;
    });
  };
  const getJSON = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });

  let profileP = null;
  const ghProfile = () => profileP || (profileP = cached('gh-profile-v2', 36e5, async () => {
    const [u, repos] = await Promise.all([
      getJSON(`https://api.github.com/users/${GH_USER}`),
      getJSON(`https://api.github.com/users/${GH_USER}/repos?per_page=100`).catch(() => []),
    ]);
    const own = Array.isArray(repos) ? repos.filter((r) => !r.fork) : [];
    return {
      name: u.name, login: u.login, avatar: u.avatar_url, bio: u.bio,
      followers: u.followers, following: u.following, repos: u.public_repos,
      stars: own.reduce((a, r) => a + (r.stargazers_count || 0), 0),
      created: own.map((r) => ({ name: r.name, date: (r.created_at || '').slice(0, 10) })),
    };
  }));

  let activityP = null;
  const ghActivity = () => activityP || (activityP = cached('gh-activity-v2', 36e5, () =>
    getJSON('/api/github-activity').catch(() => getJSON(`https://github-contributions-api.jogruber.de/v4/${GH_USER}?y=last`))
  ));

  /* ───────────────────────── GitHub activity stats ───────────────────────── */

  function setNum(el, v) {
    if (!el) return;
    if (v == null || !isFinite(v)) { el.textContent = '—'; return; }
    el.dataset.count = v;
    el.textContent = '0';
    countIO.observe(el);
  }

  function initGitHubStats() {
    const host = $('[data-gh-stats]');
    if (!host) return;
    const io = new IntersectionObserver((e) => {
      if (!e[0].isIntersecting) return;
      io.disconnect();
      ghActivity().then((d) => {
        const days = ((d && d.contributions) || []).filter((x) => x.date <= new Date().toISOString().slice(0, 10));
        let best = 0, cur = 0;
        days.forEach((x) => { cur = x.count > 0 ? cur + 1 : 0; best = Math.max(best, cur); });
        setNum($('[data-stat="streak"]', host), best);
        setNum($('[data-stat="active"]', host), days.filter((x) => x.count > 0).length);
        setNum($('[data-stat="busiest"]', host), days.reduce((m, x) => Math.max(m, x.count), 0));
        setNum($('[data-stat="total"]', host), days.reduce((a, x) => a + x.count, 0));
      }).catch(() => $$('[data-stat]', host).forEach((el) => setNum(el, null)));
    }, { rootMargin: '300px 0px' });
    io.observe(host);

    // "Last pushed to <repo> · 3h ago" from the public events feed
    const last = $('[data-gh-last]');
    if (last) {
      cached('gh-events-v1', 6e5, () => getJSON(`https://api.github.com/users/${GH_USER}/events/public?per_page=30`).then((ev) => {
        const push = ev.find((x) => x.type === 'PushEvent') || ev[0];
        return push ? { repo: push.repo.name.split('/')[1], at: push.created_at } : null;
      })).then((p) => {
        if (!p) return;
        const mins = Math.max(1, Math.round((Date.now() - new Date(p.at)) / 6e4));
        const ago = mins < 60 ? `${mins}m` : mins < 1440 ? `${Math.round(mins / 60)}h` : `${Math.round(mins / 1440)}d`;
        last.innerHTML = `Last push to <b>${esc(p.repo)}</b><br>${ago} ago`;
        last.hidden = false;
      }).catch(() => {});
    }
  }

  /* ───────────────────────── Competitive-programming stats (live) ───────────────────────── */

  function initCPStats() {
    const host = $('#problem-solving');
    if (!host) return;
    const set = (k, v) => $$(`[data-cp="${k}"]`, host).forEach((el) => { if (v != null) el.textContent = Number.isFinite(+v) ? (+v).toLocaleString('en-IN') : v; });
    const io = new IntersectionObserver((e) => {
      if (!e[0].isIntersecting) return;
      io.disconnect();
      cached('cp-stats-v1', 36e5, () => getJSON('/api/cp-stats')).then(({ leetcode: lc, codechef: cc }) => {
        if (lc) {
          ['solved', 'easy', 'medium', 'hard', 'activeDays', 'maxStreak'].forEach((k) => set('lc.' + k, lc[k]));
          ['easy', 'medium', 'hard'].forEach((k) => { const b = $(`[data-cp-bar="${k}"]`, host); if (b && lc[k] != null) b.style.flex = lc[k]; });
        }
        if (cc) {
          ['rating', 'contests', 'solved'].forEach((k) => set('cc.' + k, cc[k]));
          if (cc.stars) set('cc.stars-str', cc.stars + '★');
        }
        const note = $('[data-cp-note]', host);
        if (note) note.textContent = 'Live · LeetCode & CodeChef';
      }).catch(() => { /* keep the built-in numbers */ });
    }, { rootMargin: '400px 0px' });
    io.observe(host);
  }

  /* ───────────────────────── Hover preview (contact) ───────────────────────── */

  function initHoverPreview() {
    const pv = $('.hover-preview');
    if (!pv || !finePointer.matches) return;
    let hideT;
    const linkedin = () => `
      <div class="pv-card">
        <div class="pv-cover"></div>
        <div class="pv-body">
          <img class="pv-avatar" src="profile.jpg" alt="" />
          <div class="pv-name">Sumeet Kobarne <small>He/Him</small></div>
          <div class="pv-handle">Full-Stack Developer · CS @ SPPU</div>
          <p class="pv-bio">Building with React, Next.js & Node.js. CodeChef 3★ · 920+ DSA problems solved.</p>
          <div class="pv-stats"><span>Pune, Maharashtra</span></div>
        </div>
      </div>`;
    const github = (p) => `
      <div class="pv-card">
        <div class="pv-cover gh"></div>
        <div class="pv-body">
          <img class="pv-avatar" src="${p && p.avatar ? esc(p.avatar) : 'profile.jpg'}" alt="" />
          <div class="pv-name">Sumeet Kobarne <small>${GH_USER}</small></div>
          <p class="pv-bio">${esc((p && p.bio) || 'Building strong fundamentals through code. Learning, improving, and shipping consistently.')}</p>
          <div class="pv-stats">
            <span><b>${p ? p.followers : '—'}</b> followers</span>
            <span><b>${p ? p.following : '—'}</b> following</span>
            <span><b>${p ? p.repos : '—'}</b> repos</span>
          </div>
        </div>
      </div>`;
    const place = (el) => {
      const r = el.getBoundingClientRect();
      pv.style.left = Math.min(innerWidth - 144, Math.max(144, r.left + r.width / 2)) + 'px';
      pv.style.top = r.top + 'px';
    };
    $$('[data-preview]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        clearTimeout(hideT);
        const kind = el.dataset.preview;
        pv.innerHTML = kind === 'github' ? github(null) : linkedin();
        if (kind === 'github') ghProfile().then((p) => { if (pv.classList.contains('show')) pv.innerHTML = github(p); }).catch(() => {});
        place(el);
        pv.classList.add('show');
      });
      el.addEventListener('mouseleave', () => { hideT = setTimeout(() => pv.classList.remove('show'), 60); });
    });
    addEventListener('scroll', () => pv.classList.remove('show'), { passive: true });
  }

  /* ───────────────────────── GitHub activity calendar ───────────────────────── */

  const STICKERS = [
    '<svg viewBox="0 0 24 24"><path d="m12 2 2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17l-5.9 3.2 1.3-6.6L2.5 9l6.6-.8z" fill="#f9df6d" stroke="#d4a72c" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M12 21v-8" stroke="#4d7c3a" stroke-width="2" stroke-linecap="round"/><path d="M12 13C12 8 8 5 3 5c0 5 4 8 9 8zM12 11c0-4 3-7 8-7 0 4-3 7-8 7z" fill="#9be3a3" stroke="#4d7c3a" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M12 20.5s-8-4.7-8-10.3A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 8 2.6c0 5.6-8 10.3-8 10.3z" fill="#f38376" stroke="#c2554a" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M12 2c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7z" fill="#f7ad61" stroke="#c97a2e" stroke-width="1.2" stroke-linejoin="round"/><circle cx="19" cy="18" r="2" fill="#e8749a"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M5 15c0-5 3-11 7-11s7 6 7 11a7 7 0 0 1-14 0z" fill="#fabfd9" stroke="#c4708f" stroke-width="1.2"/><circle cx="9.5" cy="14" r="1" fill="#3f3a33"/><circle cx="14.5" cy="14" r="1" fill="#3f3a33"/></svg>',
  ];

  function initActivity() {
    const host = $('[data-activity]');
    if (!host) return;
    const fail = () => {
      host.innerHTML = `<div class="activity-msg" role="status">GitHub activity is temporarily unavailable. Visit <a href="https://github.com/${GH_USER}" target="_blank" rel="noopener">my GitHub profile</a>.</div>`;
    };
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      Promise.all([ghActivity(), ghProfile().catch(() => null)]).then(([data, prof]) => {
        const days = ((data && data.contributions) || []).slice().sort((a, b) => (a.date < b.date ? -1 : 1));
        if (!days.length) return fail();
        renderCalendar(host, days, prof ? prof.created : []);
      }).catch(fail);
    }, { rootMargin: '450px 0px' });
    io.observe(host);
  }

  function renderCalendar(host, days, created) {
    const parse = (iso) => new Date(iso + 'T00:00:00Z');
    const fmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    const mfmt = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });
    const todayISO = new Date().toISOString().slice(0, 10);
    const inRange = days.filter((d) => d.date <= todayISO);
    const byDate = new Map(inRange.map((d) => [d.date, d]));
    const repoBy = new Map();
    (created || []).forEach((r) => { if (byDate.has(r.date)) repoBy.set(r.date, (repoBy.get(r.date) || []).concat(r.name)); });

    // build week columns, Sunday-first, padding start and the rest of this week
    const first = parse(inRange[0].date);
    const start = new Date(first); start.setUTCDate(start.getUTCDate() - start.getUTCDay());
    const last = parse(inRange[inRange.length - 1].date);
    const end = new Date(last); end.setUTCDate(end.getUTCDate() + (6 - end.getUTCDay()));
    const cells = [];
    for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
      const iso = d.toISOString().slice(0, 10);
      cells.push({ iso, day: byDate.get(iso), upcoming: iso > todayISO });
    }
    const weeks = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

    const months = [];
    let lastM = -1;
    weeks.forEach((w, wi) => {
      const firstReal = w.find((c) => c.day);
      if (!firstReal) return;
      const m = parse(firstReal.iso).getUTCMonth();
      if (m !== lastM) { months.push({ wi, label: mfmt.format(parse(firstReal.iso)) }); lastM = m; }
    });
    if (months.length > 1 && months[1].wi - months[0].wi < 3) months.shift();

    let sticker = 0;
    const W = 16;
    const total = inRange.reduce((a, d) => a + d.count, 0);
    host.innerHTML = `
      <div class="cal-scroll">
        <div class="cal armed">
          <div class="cal-months" style="width:${weeks.length * W}px">${months.map((m) => `<span style="left:${m.wi * W}px">${m.label}</span>`).join('')}</div>
          <div class="cal-weeks" role="grid" aria-label="GitHub contributions in the last year">
            ${weeks.map((w, wi) => `<div class="cal-week" role="row" style="animation-delay:${wi * 9}ms">${w.map((c) => {
              if (c.upcoming) return '<div class="cal-day" role="gridcell"><span class="cal-upcoming" aria-hidden="true"></span></div>';
              if (!c.day) return '<div class="cal-day" role="gridcell"></div>';
              const repos = repoBy.get(c.iso);
              const when = fmt.format(parse(c.iso));
              if (repos) {
                const tip = `New repo · ${repos.join(', ')} · ${when}`;
                return `<div class="cal-day" role="gridcell"><span class="cal-sticker" tabindex="-1" data-tip="${esc(tip)}" aria-label="${esc(tip)}">${STICKERS[sticker++ % STICKERS.length]}</span></div>`;
              }
              const n = c.day.count;
              const lvl = Math.max(0, Math.min(4, +c.day.level || (n > 0 ? 1 : 0)));
              const size = n >= 100 ? 'n3' : n >= 10 ? 'n2' : 'n1';
              const tip = `${n === 0 ? 'No' : n} contribution${n === 1 ? '' : 's'} on ${when}`;
              return `<div class="cal-day" role="gridcell"><span class="cal-dot ${size}" data-l="${lvl}" data-tip="${esc(tip)}" aria-label="${esc(tip)}">${n > 0 ? n : ''}</span></div>`;
            }).join('')}</div>`).join('')}
          </div>
        </div>
      </div>
      <div class="cal-legend">
        <span>Less</span><i style="background:var(--cal-0)"></i><i style="background:var(--cal-1)"></i><i style="background:var(--cal-2)"></i><i style="background:var(--cal-3)"></i><i style="background:var(--cal-4)"></i><span>More</span>
        <span class="gap"></span>${STICKERS[3]}<span>New repo</span>
      </div>
      <p class="cal-total"><b>${total.toLocaleString()}</b> contributions in the last year</p>`;

    const scroller = $('.cal-scroll', host);
    scroller.scrollLeft = scroller.scrollWidth;
    const cal = $('.cal', host);
    const show = () => { cal.classList.remove('armed'); cal.classList.add('shown'); };
    if (reduceMotion.matches) show();
    else {
      const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { show(); io.disconnect(); } }, { threshold: 0.35 });
      io.observe(cal);
    }
    bindTips(host);
  }

  /* ───────────────────────── Tooltip ───────────────────────── */

  const tipEl = $('.tooltip');
  function showTip(el, text, side) {
    if (!tipEl) return;
    tipEl.textContent = text;
    tipEl.classList.toggle('side', !!side);
    const r = el.getBoundingClientRect();
    if (side) {
      tipEl.style.left = r.right + 10 + 'px';
      tipEl.style.top = r.top + r.height / 2 + 'px';
    } else {
      const below = r.top < 60;
      tipEl.style.left = Math.min(innerWidth - 90, Math.max(90, r.left + r.width / 2)) + 'px';
      tipEl.style.top = (below ? r.bottom + 8 : r.top - 30) + 'px';
    }
    tipEl.classList.add('show');
  }
  const hideTip = () => tipEl && tipEl.classList.remove('show');
  function bindTips(scope = document) {
    if (!tipEl || !finePointer.matches) return;
    $$('[data-tip]', scope).forEach((el) => {
      if (el._tip) return;
      el._tip = true;
      el.addEventListener('mouseenter', () => showTip(el, el.dataset.tip, el.dataset.tipSide));
      el.addEventListener('mouseleave', hideTip);
    });
  }

  /* ───────────────────────── Avatar follow pointer ───────────────────────── */

  function initFollowPointer() {
    const fp = $('.follow-pointer');
    if (!fp || !finePointer.matches) return;
    const label = $('.follow-label', fp);
    $$('[data-follow-label]').forEach((el) => {
      el.addEventListener('pointerenter', (e) => {
        label.textContent = el.dataset.followLabel;
        fp.style.transform = `translate(${e.clientX - 2}px, ${e.clientY - 2}px)`;
        fp.classList.add('show');
        Sound.hover();
      });
      el.addEventListener('pointermove', (e) => { fp.style.transform = `translate(${e.clientX - 2}px, ${e.clientY - 2}px)`; });
      el.addEventListener('pointerleave', () => fp.classList.remove('show'));
    });
  }

  /* ───────────────────────── Dither helpers ───────────────────────── */

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const hex = (h) => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
  const onVisible = (el, cb) => new IntersectionObserver((e) => cb(e[0].isIntersecting)).observe(el);
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise1 = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(rnd(i), rnd(i + 1), u); };
  const fbm = (x) => noise1(x) * 0.6 + noise1(x * 2.1) * 0.27 + noise1(x * 4.3) * 0.13;
  const rnd2 = (x, y) => rnd(x * 57.3 + y * 131.7);

  /* ───────────────────────── Banner (pixel-art valley) ───────────────────────── */

  function initBanner() {
    const cv = $('.banner-canvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const SCALE = 4;
    let W = 0, H = 0, base = null, frame = null, rockMask = null, falls = [], shown = true, raf = 0, last = 0;

    const PAL = {
      light: {
        sky: ['#d8e9f2', '#eef4ea'], far: ['#a9c1c3', '#c6d6d2'], rock: ['#3e4a50', '#5d6b70', '#82918f', '#a8b4ac'],
        moss: ['#4f7a45', '#7da35a'], tree: ['#173a25', '#24522f', '#3b7540', '#62a052', '#9cc96a'],
        water: ['#ffffff', '#a8d8ee', '#5f9fc2'], mist: '#eef6f4', sun: null,
      },
      dark: {
        sky: ['#070b18', '#1a2440'], far: ['#1f2b45', '#2a3857'], rock: ['#131921', '#1f2833', '#2e3a48', '#3f4d5c'],
        moss: ['#1d3324', '#2b4a33'], tree: ['#06120b', '#0c2014', '#15321f', '#21482d', '#33663f'],
        water: ['#dbe8ff', '#93b4e6', '#58789f'], mist: '#24324c', sun: '#eef2ff',
      },
    };
    const C = {};
    const loadPal = () => {
      const P = isDark() ? PAL.dark : PAL.light;
      for (const k in P) C[k] = Array.isArray(P[k]) ? P[k].map(hex) : P[k] ? hex(P[k]) : null;
    };

    // Ordered-dither between two colours
    const dith = (a, b, t, x, y) => (t > BAYER[(y & 3) * 4 + (x & 3)] ? b : a);
    const ramp = (cols, t, x, y) => {
      t = Math.max(0, Math.min(0.999, t)) * (cols.length - 1);
      const i = Math.floor(t);
      return dith(cols[i], cols[Math.min(i + 1, cols.length - 1)], t - i, x, y);
    };

    function buildBase() {
      loadPal();
      const img = ctx.createImageData(W, H);
      const d = img.data;
      const put = (x, y, c) => { const i = (y * W + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; };
      const dark = isDark();
      rockMask = new Uint8Array(W * H);

      // ridgelines
      const farY = new Float32Array(W), cliffY = new Float32Array(W);
      for (let x = 0; x < W; x++) {
        farY[x] = H * (0.36 - 0.18 * fbm(x * 0.045 + 3));
        // cliff mass sits in the middle-right; tall in the centre, shoulders to the sides
        const cx = (x / W - 0.62) / 0.42;
        const shoulder = Math.max(0, 1 - cx * cx);
        cliffY[x] = H * (0.95 - shoulder * (0.72 + 0.12 * fbm(x * 0.09 + 11))) + (fbm(x * 0.4) - 0.5) * 3;
      }
      // waterfall columns (x, width) — drop off the cliff edge
      falls = [];
      [[0.47, 2], [0.56, 4], [0.66, 3], [0.78, 2]].forEach(([fx, w]) => {
        const x0 = Math.round(W * fx);
        if (x0 + w < W) falls.push({ x0, w, top: Math.round(cliffY[x0 + 1]) + 1 });
      });

      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          let c = ramp(C.sky, y / (H * 0.7), x, y);
          if (dark && C.sun) {
            const dx = x - W * 0.2, dy = y - H * 0.2, r = Math.hypot(dx, dy);
            if (r < 4.2) c = C.sun;
            else if (r < 11) c = dith(c, mix(c, C.sun, 0.25), (11 - r) / 7, x, y);
            if (y < H * 0.55 && rnd2(x, y) > 0.985) c = mix(c, [255, 255, 255], 0.75);
          }
          if (y >= farY[x]) c = ramp(C.far, (y - farY[x]) / (H * 0.35), x, y);
          if (y >= cliffY[x]) {
            // stratified rock: horizontal ledges + vertical cracks
            const depth = (y - cliffY[x]) / H;
            const strata = 0.5 + 0.5 * Math.sin(y * 0.9 + fbm(x * 0.15) * 6);
            const crack = noise1(x * 0.55 + Math.floor(y / 5) * 3.1) > 0.82 ? -0.35 : 0;
            const lightSide = 0.25 + 0.4 * noise1(x * 0.07 + 5);
            let t = Math.max(0, Math.min(0.99, lightSide + strata * 0.3 - depth * 0.6 + crack));
            c = ramp(C.rock, t, x, y);
            // moss on ledges
            if (strata > 0.86 && rnd2(x, y) > 0.35) c = dith(C.moss[0], C.moss[1], noise1(x * 0.3), x, y);
            rockMask[y * W + x] = 1;
          }
          put(x, y, c);
        }
      }

      // forest: canopy blobs on the left and along the bottom
      const blobs = [];
      let seed = 1;
      const R = () => rnd(seed++ * 3.7);
      for (let i = 0; i < 34; i++) {
        const left = i < 20;
        const bx = left ? R() * W * 0.42 : R() * W;
        const by = left ? H * (0.15 + R() * 0.85) : H * (0.78 + R() * 0.3);
        const br = (left ? 5 + R() * 9 : 3 + R() * 6) * (H / 65);
        blobs.push({ bx, by, br });
      }
      blobs.sort((a, b) => a.by - b.by);
      for (const b of blobs) {
        const x0 = Math.max(0, Math.floor(b.bx - b.br - 2)), x1 = Math.min(W - 1, Math.ceil(b.bx + b.br + 2));
        const y0 = Math.max(0, Math.floor(b.by - b.br - 2)), y1 = Math.min(H - 1, Math.ceil(b.by + b.br + 2));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const dx = (x - b.bx) / b.br, dy = (y - b.by) / (b.br * 0.92);
            const wob = (noise1(x * 0.8 + b.bx) - 0.5) * 0.35 + (noise1(y * 0.8 + b.by) - 0.5) * 0.25;
            const r2 = dx * dx + dy * dy;
            if (r2 > 1 + wob) continue;
            // light from upper-left
            const lit = Math.max(0, Math.min(1, 0.55 - dx * 0.35 - dy * 0.45 + (rnd2(x, y) - 0.5) * 0.25));
            put(x, y, ramp(C.tree, lit, x, y));
            rockMask[y * W + x] = 0;
          }
        }
        // trunk hint
        const tx = Math.round(b.bx), tyStart = Math.round(b.by + b.br * 0.8);
        for (let y = tyStart; y < Math.min(H, tyStart + 3); y++) if (tx >= 0 && tx < W) { put(tx, y, C.tree[0]); rockMask[y * W + tx] = 0; }
      }
      base = img;
      frame = ctx.createImageData(W, H);
    }

    function draw(now) {
      if (!base) return;
      frame.data.set(base.data);
      const d = frame.data;
      const t = now / 1000;
      const put = (x, y, c) => { const i = (y * W + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; };
      for (const f of falls) {
        let y = f.top;
        for (; y < H; y++) {
          let any = false;
          for (let k = 0; k < f.w; k++) {
            const x = f.x0 + k;
            if (!rockMask[y * W + x]) continue;
            any = true;
            const flow = (y * 0.45 - t * 8 + k * 1.7 + rnd(x) * 6) % 4;
            const edge = k === 0 || k === f.w - 1;
            put(x, y, flow < 0.9 ? C.water[0] : edge ? C.water[2] : C.water[1]);
          }
          if (!any && y > f.top + 4) break; // hit the canopy: splash here
        }
        // splash + spray where the fall meets the trees / ground
        for (let yy = Math.max(0, y - 3); yy < Math.min(H, y + 2); yy++) {
          for (let x = f.x0 - 4; x < f.x0 + f.w + 4; x++) {
            if (x < 0 || x >= W) continue;
            const dist = Math.abs(x - (f.x0 + f.w / 2)) / (f.w / 2 + 4);
            const a = (1 - dist) * (0.55 + 0.35 * Math.sin(t * 3 + x * 1.3));
            if (a > BAYER[(yy & 3) * 4 + (x & 3)]) put(x, yy, (x + yy + Math.floor(t * 4)) % 3 ? C.water[1] : C.water[0]);
          }
        }
      }
      // drifting mist band across the cliff base
      const mist = C.mist;
      for (let y = Math.round(H * 0.62); y < Math.round(H * 0.8); y++) {
        for (let x = 0; x < W; x++) {
          const a = 0.32 * noise1(x * 0.06 + t * 0.25 + y * 0.2) * Math.sin(((y - H * 0.62) / (H * 0.18)) * Math.PI);
          if (a > BAYER[(y & 3) * 4 + (x & 3)]) put(x, y, mist);
        }
      }
      ctx.putImageData(frame, 0, 0);
    }

    const resize = () => {
      const r = cv.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width / SCALE));
      H = Math.max(1, Math.round(r.height / SCALE));
      cv.width = W; cv.height = H;
      buildBase();
      draw(performance.now());
    };
    const loop = (now) => {
      raf = 0;
      if (!shown || document.hidden || reduceMotion.matches) return;
      if (now - last > 90) { last = now; draw(now); }
      raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf && shown) raf = requestAnimationFrame(loop); };
    new ResizeObserver(resize).observe(cv);
    onVisible(cv, (v) => { shown = v; kick(); });
    document.addEventListener('visibilitychange', kick);
    document.addEventListener('themechange', () => { buildBase(); draw(performance.now()); });
  }

  /* ───────────────────────── Footer planet ───────────────────────── */

  function initEarth() {
    const cv = $('.earth-canvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const footer = cv.closest('footer');
    const sat = $('.satellite');
    let W = 0, H = 0, img = null, rot = 0, shown = false, raf = 0, last = 0, anim = null;

    const colors = () => ['deep', 'ocean', 'light', 'cloud'].map((k) => getComputedStyle(cv).getPropertyValue('--earth-' + k).trim().split(/\s+/).map(Number));
    let C = colors();

    const land = (lon, lat) => (Math.sin(3 * lon + 1.3 * Math.sin(2 * lat)) * 0.55
      + Math.sin(5 * lat + 2 * lon + 0.7) * 0.35
      + Math.sin(7 * lon - 4 * lat) * 0.2
      + Math.sin(11 * lon + 9 * lat + 2) * 0.12) > 0.28;
    const cloudF = (lon, lat) => Math.sin(9 * lon + 2.2 * Math.sin(13 * lat)) + 0.6 * Math.sin(23 * lat + 4 * lon) + 0.3 * Math.sin(31 * lon - 19 * lat);

    const draw = () => {
      if (!img) return;
      const d = img.data;
      d.fill(0);
      const R = 0.68 * W;
      const cy = H + Math.sqrt(Math.max(0, R * R - (W * W) / 4));
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const nx = (x - W / 2) / R, ny = (cy - y) / R;
          const r2 = nx * nx + ny * ny;
          if (r2 >= 1) continue;
          const nz = Math.sqrt(1 - r2);
          const lat = Math.asin(0.66 * ny - 0.75 * nz);
          const lon = Math.atan2(nx, 0.75 * ny + 0.66 * nz) + rot;
          const isLand = land(lon, lat);
          const cl = cloudF(lon + rot * 0.4, lat);
          const light = Math.max(0, Math.min(1, 0.22 + 0.4 * nx + 0.06 * ny + 0.4 * nz));
          const th = BAYER[(y & 3) * 4 + (x & 3)];
          if (th > Math.min(1, 3.5 * nz) * Math.min(1, 0.48 + 0.75 * light)) continue;
          const v = Math.min(0.99, 0.8 * light + (isLand ? 0.12 : 0) + Math.max(0, Math.min(0.12, (cl - 0.8) * 0.12)));
          let idx = Math.floor(3 * v + th);
          idx = cl > 1.5 && light > 0.58 ? 3 : isLand ? Math.min(2, Math.max(1, idx + 1)) : Math.min(1, idx);
          const i = (y * W + x) * 4;
          d[i] = C[idx][0]; d[i + 1] = C[idx][1]; d[i + 2] = C[idx][2]; d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    const orbit = () => {
      if (!sat || !sat.animate) return;
      const r = cv.getBoundingClientRect();
      const w = r.width, h = r.height;
      const R = 0.68 * w;
      const l = h + Math.sqrt(Math.max(0, R * R - (w * w) / 4));
      const frames = Array.from({ length: 97 }, (_, k) => {
        const a = (k / 96) * Math.PI * 2 - 0.8;
        const front = Math.cos(a);
        const sx = Math.sin(a) * Math.min(w, footer.clientWidth) * 0.34;
        const sy = h * (0.27 + 0.09 * Math.sin(a) - 0.15 * front);
        const surf = l - Math.sqrt(Math.max(0, R * R - sx * sx));
        const op = front >= 0 ? 1 : Math.max(0, Math.min(1, (surf - sy - 6) / 18));
        return { offset: k / 96, transform: `translate(-50%, -50%) translate(${sx}px, ${sy}px) rotate(${-18 + 14 * Math.sin(a)}deg) scale(${0.88 + 0.12 * front})`, opacity: op };
      });
      const tm = anim ? anim.currentTime : 0;
      if (anim) anim.cancel();
      anim = sat.animate(frames, { duration: 32000, iterations: Infinity, easing: 'linear' });
      anim.currentTime = tm || 0;
      if (!shown || reduceMotion.matches) anim.pause();
    };

    const resize = () => {
      const r = cv.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width / 2));
      H = Math.max(1, Math.round(r.height / 2));
      cv.width = W; cv.height = H;
      img = ctx.createImageData(W, H);
      orbit();
      draw();
    };
    const loop = (now) => {
      raf = 0;
      if (!shown || document.hidden || reduceMotion.matches) return;
      if (now - last >= 80) { rot += last ? Math.min(now - last, 100) * 1.8e-5 : 0; last = now; draw(); }
      raf = requestAnimationFrame(loop);
    };
    const sync = () => {
      if (anim) (shown && !document.hidden && !reduceMotion.matches) ? anim.play() : anim.pause();
      if (!raf && shown) { last = 0; raf = requestAnimationFrame(loop); }
    };
    new ResizeObserver(resize).observe(cv);
    onVisible(cv, (v) => { shown = v; sync(); });
    document.addEventListener('visibilitychange', sync);
    document.addEventListener('themechange', () => { C = colors(); draw(); });
  }

  /* ───────────────────────── Visitor counter ("Say hi to +N peeps") ───────────────────────── */

  function initVisitors() {
    const pill = $('[data-visitors]');
    if (!pill) return;
    const NS = 'sumeetkobarne-portfolio', KEY = 'visitors';
    const local = /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname);
    let first = false;
    try { first = !local && !localStorage.getItem('sk-visited'); } catch (e) {}
    const url = `https://abacus.jasoncameron.dev/${first ? 'hit' : 'get'}/${NS}/${KEY}`;
    getJSON(url).then((d) => {
      const n = +d.value;
      if (!isFinite(n) || n <= 0) return;
      try { localStorage.setItem('sk-visited', '1'); } catch (e) {}
      const odo = $('[data-odometer]', pill);
      const chars = n.toLocaleString('en-US').split('');
      odo.innerHTML = chars.map((ch) => (/\d/.test(ch)
        ? `<span class="odo-digit"><span class="odo-strip" data-d="${ch}">${'0123456789'.split('').map((x) => `<span>${x}</span>`).join('')}</span></span>`
        : `<span>${ch}</span>`)).join('');
      $('[data-visitors-sr]', pill).textContent = `Say hi to ${n.toLocaleString('en-US')} peeps`;
      pill.classList.add('has-count');
      const roll = () => $$('.odo-strip', odo).forEach((s) => (s.style.transform = `translateY(${-14 * +s.dataset.d}px)`));
      if (reduceMotion.matches) roll();
      else onVisible(pill, (v) => v && requestAnimationFrame(roll));
    }).catch(() => {});
  }

  /* ───────────────────────── Custom cursor ───────────────────────── */

  function initCursor() {
    const dot = $('[data-cursor]');
    if (!dot || !finePointer.matches || reduceMotion.matches) { if (dot) dot.remove(); return; }
    root.classList.add('has-cursor');
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
    const tick = () => {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
      dot.style.transform = `translate(${cx}px, ${cy}px)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    addEventListener('pointermove', (e) => {
      x = e.clientX; y = e.clientY;
      dot.classList.add('on');
      const t = e.target.closest && e.target.closest('a, button, [role="button"], .tech-pill, .cal-dot, .cal-sticker, .u, .pet, input, textarea');
      dot.classList.toggle('big', !!t && !/input|textarea/i.test(t.tagName));
      dot.classList.toggle('text', !!t && /input|textarea/i.test(t.tagName));
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => dot.classList.remove('on'));
    addEventListener('pointerdown', () => dot.classList.add('press'));
    addEventListener('pointerup', () => dot.classList.remove('press'));
  }

  /* ───────────────────────── Pixel pet (chases the cursor, naps when idle) ───────────────────────── */

  function initPet() {
    const pet = $('[data-pet]');
    if (!pet || !finePointer.matches || reduceMotion.matches) { if (pet) pet.remove(); return; }
    // 16×16 sprites — # outline, o fur, e eye, p pink, - closed eye
    const F = {
      sit: [
        '................', '....#.....#.....', '...#p#...#p#....', '...#oo###oo#....', '...#ooooooo#....', '...#oeoooeo#....',
        '...#ooopooo#....', '....#ooooo#.....', '....#ooooo#.....', '...#ooooooo#....', '...#ooooooo#.##.', '...#ooooooo##oo#',
        '...#oo#o#oo#o##.', '...#oo#o#oo##...', '....##.#.##.....', '................'],
      run1: [
        '................', '................', '...........#..#.', '..........#o##o#', '#.........#oooo#', '#o........#oeoe#',
        '.#o.......#ooop#', '..#########ooo#.', '..#ooooooooooo#.', '..#ooooooooooo#.', '..#oooooooooo#..', '...#o#####o#o#..',
        '...#o#...#o##o#.', '...##.....##.##.', '................', '................'],
      run2: [
        '................', '................', '...........#..#.', '..........#o##o#', '..........#oooo#', '##........#oeoe#',
        '.#o#......#ooop#', '..#########ooo#.', '..#ooooooooooo#.', '..#ooooooooooo#.', '..#oooooooooo#..', '...#o##o###o#...',
        '..#o#..#o##o#...', '..##...##.##....', '................', '................'],
      sleep: [
        '................', '................', '................', '................', '................', '................',
        '................', '................', '.....#....#.....', '....#p#..#p#....', '...#oo####oo#...', '..#oo-oo-ooooo#.',
        '..#ooopoooooooo#', '..#oooooooooo#o#', '...############.', '................'],
    };
    const COL = { '#': '#18181b', o: '#fafafa', e: '#18181b', p: '#f9a8d4', '-': '#18181b' };
    const frames = {};
    for (const k in F) {
      const c = document.createElement('canvas'); c.width = c.height = 16;
      const g = c.getContext('2d');
      F[k].forEach((row, y) => [...row].forEach((ch, x) => { if (COL[ch]) { g.fillStyle = COL[ch]; g.fillRect(x, y, 1, 1); } }));
      frames[k] = c;
    }
    const cv = $('canvas', pet), g = cv.getContext('2d');
    const draw = (k) => { g.clearRect(0, 0, 16, 16); g.drawImage(frames[k], 0, 0); };

    let px = 32, py = 64, tx = px, ty = py, idle = 0, step = 0, follow = true;
    try { follow = localStorage.getItem('pet') !== 'stay'; } catch (e) {}
    addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    pet.addEventListener('click', () => {
      follow = !follow;
      try { localStorage.setItem('pet', follow ? 'follow' : 'stay'); } catch (e) {}
      Sound.blip(follow ? 988 : 660, 0.04, 0.12);
      toast(follow ? 'Pixel is following you' : 'Pixel will stay put');
    });
    draw('sit');
    setInterval(() => {
      if (document.hidden) return;
      const dx = tx - (px + 16), dy = ty - (py + 28), d = Math.hypot(dx, dy);
      if (follow && d > 44) {
        const sp = Math.min(14, d / 6 + 4);
        px += (dx / d) * sp; py += (dy / d) * sp;
        idle = 0; step++;
        draw(step % 2 ? 'run1' : 'run2');
        pet.classList.toggle('flip', dx < 0);
      } else {
        idle++;
        draw(idle > 60 ? 'sleep' : 'sit');
      }
      pet.classList.toggle('asleep', idle > 60);
      px = Math.max(0, Math.min(innerWidth - 32, px)); py = Math.max(0, Math.min(innerHeight - 32, py));
      pet.style.transform = `translate(${px}px, ${py}px)`;
    }, 80);
  }

  /* ───────────────────────── Bottom dock + command panel ───────────────────────── */

  function initCmdbar() {
    const host = $('[data-cmdbar]');
    if (!host) return;
    const bar = $('.cmdbar', host);
    const panel = $('[data-panel]', bar);
    const dock = $('[data-dock]', bar);
    let mode = null, items = [], active = 0, input = null;

    const sec = (id) => (isHome ? '#' + id : 'index.html#' + id);
    const I = {
      sound: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>',
      sun: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
      copy: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
      cal: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
      mail: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
      hash: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/></svg>',
      file: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
      box: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>',
      link: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>',
      home: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    };
    const ALL = () => [
      { g: 'Actions', l: isDark() ? 'Lights on' : 'Lights off', sub: 'toggle theme', ico: I.sun, act: () => toggleTheme($('[data-dock] [data-theme-toggle]')) },
      { g: 'Actions', l: Sound.enabled ? 'Mute sounds' : 'Unmute sounds', sub: 'hover & click sounds', ico: I.sound, act: () => toggleSound() },
      { g: 'Actions', l: 'Book a call', ico: I.cal, act: () => open('book-call') },
      { g: 'Actions', l: 'Say hi', sub: 'send a message', ico: I.mail, act: () => open('say-hi') },
      { g: 'Actions', l: 'Copy email', sub: EMAIL, ico: I.copy, act: async () => { await copy(EMAIL); toast('Email copied'); } },
      { g: 'Pages', l: 'Home', ico: I.home, href: isHome ? '#home' : '/' },
      { g: 'Pages', l: 'All projects', ico: I.box, href: 'projects.html' },
      { g: 'Pages', l: 'Resume', sub: 'PDF', ico: I.file, href: 'resume.pdf', ext: true },
      ...[['Projects', 'projects'], ['Tech stack', 'tech-stack'], ['Experience', 'experience'], ['Freelance work', 'freelance'], ['Education', 'education'], ['Problem solving', 'problem-solving'], ['GitHub activity', 'github-activity'], ['Certifications', 'learning']]
        .map(([l, id]) => ({ g: 'Info', l, ico: I.hash, href: sec(id) })),
      ...ALL_PROJECTS().filter((p) => p.url).map((p) => ({ g: 'Open source', l: p.name, sub: p.desc, ico: I.box, href: p.url, ext: true })),
      { g: 'Elsewhere', l: 'GitHub', sub: GH_USER, ico: I.link, href: 'https://github.com/' + GH_USER, ext: true },
      { g: 'Elsewhere', l: 'LinkedIn', sub: 'sumeet-kobarne', ico: I.link, href: 'https://www.linkedin.com/in/sumeet-kobarne/', ext: true },
      { g: 'Elsewhere', l: 'LeetCode', sub: 'sumeetdk', ico: I.link, href: 'https://leetcode.com/sumeetdk', ext: true },
      { g: 'Elsewhere', l: 'CodeChef', sub: '3★ · 1680', ico: I.link, href: 'https://www.codechef.com/users/sumeetdk', ext: true },
      { g: 'Elsewhere', l: 'GeeksforGeeks', sub: 'sumeetdk', ico: I.link, href: 'https://www.geeksforgeeks.org/user/sumeetdk/', ext: true },
    ];
    const GROUPS = ['Actions', 'Pages', 'Open source', 'Info', 'Elsewhere'];

    const fitPanel = () => {
      const inner = panel.firstElementChild;
      panel.style.height = mode && inner ? inner.offsetHeight + 'px' : '0px';
    };
    const fitWidth = () => {
      const closedW = dock.scrollWidth + 2;
      bar.style.width = (mode ? Math.max(closedW, Math.min(innerWidth * 0.92, 480)) : closedW) + 'px';
    };

    function renderList() {
      const q = input.value.trim().toLowerCase();
      items = ALL().filter((it) => !q || `${it.l} ${it.sub || ''} ${it.g}`.toLowerCase().includes(q));
      items.sort((a, b) => GROUPS.indexOf(a.g) - GROUPS.indexOf(b.g));
      active = Math.min(active, Math.max(0, items.length - 1));
      let html = '';
      if (!items.length) html = `<div class="cb-empty">Nothing for “${esc(input.value)}”</div>`;
      else GROUPS.forEach((g) => {
        const list = items.map((it, i) => ({ it, i })).filter((x) => x.it.g === g);
        if (!list.length) return;
        html += `<div class="cb-group"><div class="cb-group-label">${g}</div>${list.map(({ it, i }) =>
          `<div class="cb-item ${i === active ? 'active' : ''}" role="option" data-i="${i}" aria-selected="${i === active}"><span class="ci-ico">${it.ico}</span><span>${esc(it.l)}</span>${it.sub ? `<span class="ci-sub">${esc(it.sub)}</span>` : ''}</div>`).join('')}</div>`;
      });
      $('.cb-list', panel).innerHTML = html;
      fitPanel();
      const a = $('.cb-item.active', panel);
      if (a) a.scrollIntoView({ block: 'nearest' });
    }

    function renderSearch() {
      panel.innerHTML = `<div class="cmdbar-panel-inner">
        <div class="cb-search-row"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input class="cb-input" type="text" placeholder="Type a command or search…" autocomplete="off" spellcheck="false" aria-label="Search commands" /><kbd>esc</kbd></div>
        <div class="cb-list" role="listbox"></div></div>`;
      input = $('.cb-input', panel);
      input.addEventListener('input', () => { active = 0; renderList(); });
      renderList();
      setTimeout(() => input.focus(), 30);
    }

    function renderSayHi() {
      panel.innerHTML = `<div class="cmdbar-panel-inner"><form class="cb-form" data-hi>
        <div class="cb-title">Say hi</div>
        <p class="cb-desc">Drop a note — it opens in your email app, addressed to me.</p>
        <input class="cb-field" name="name" placeholder="Your name" autocomplete="name" required />
        <textarea class="cb-field" name="msg" rows="3" placeholder="What's on your mind?" required></textarea>
        <div class="cb-actions"><button type="button" class="cb-note" data-copy-mail>or copy ${EMAIL}</button><button class="tactile-pill" type="submit">Send <span aria-hidden="true">→</span></button></div>
      </form></div>`;
      fitPanel();
      const f = $('[data-hi]', panel);
      setTimeout(() => f.name.focus(), 250);
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const subject = `Hi from ${f.name.value.trim()}`;
        location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(f.msg.value.trim())}`;
        close();
      });
      $('[data-copy-mail]', panel).addEventListener('click', async () => { await copy(EMAIL); toast('Email copied'); });
    }

    let calMonth = null, selDay = null, selSlot = null;
    function renderBook() {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      if (!calMonth) calMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const y = calMonth.getFullYear(), m = calMonth.getMonth();
      const firstDow = new Date(y, m, 1).getDay();
      const dim = new Date(y, m + 1, 0).getDate();
      const mName = calMonth.toLocaleDateString('en', { month: 'long', year: 'numeric' });
      const canPrev = calMonth > new Date(today.getFullYear(), today.getMonth(), 1);
      let cells = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => `<span class="dow">${d}</span>`).join('');
      for (let i = 0; i < firstDow; i++) cells += '<span></span>';
      for (let d = 1; d <= dim; d++) {
        const dt = new Date(y, m, d);
        const disabled = dt <= today || dt.getDay() === 0;
        const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        cells += `<button type="button" data-day="${iso}" ${disabled ? 'disabled' : ''} class="${selDay === iso ? 'sel' : ''} ${+dt === +today ? 'today' : ''}">${d}</button>`;
      }
      const slots = ['10:00 AM', '12:30 PM', '4:00 PM', '6:30 PM', '8:30 PM'];
      panel.innerHTML = `<div class="cmdbar-panel-inner"><div class="cb-form">
        <div class="cb-title">Book a call</div>
        <p class="cb-desc">Pick a day and a slot (IST). I'll confirm with a calendar invite.</p>
        <div class="cal-head"><span class="mname">${mName}</span><span class="nav">
          <button type="button" data-nav="-1" aria-label="Previous month" ${canPrev ? '' : 'disabled'}>‹</button>
          <button type="button" data-nav="1" aria-label="Next month">›</button></span></div>
        <div class="cal-pick">${cells}</div>
        ${selDay ? `<div class="slots">${slots.map((s) => `<button type="button" data-slot="${s}" class="${selSlot === s ? 'sel' : ''}">${s}</button>`).join('')}</div>` : ''}
        <div class="cb-actions"><span class="cb-note">${selDay ? new Date(selDay + 'T00:00:00').toLocaleDateString('en', { weekday: 'short', day: 'numeric', month: 'short' }) + (selSlot ? ' · ' + selSlot : '') : 'No day selected'}</span>
        <button type="button" class="tactile-pill" data-request ${selDay && selSlot ? '' : 'disabled style="opacity:.5;pointer-events:none"'}>Request call <span aria-hidden="true">→</span></button></div>
      </div></div>`;
      fitPanel();
      $$('[data-nav]', panel).forEach((b) => b.addEventListener('click', () => { calMonth = new Date(y, m + +b.dataset.nav, 1); Sound.click(); renderBook(); }));
      $$('[data-day]', panel).forEach((b) => b.addEventListener('click', () => { selDay = b.dataset.day; selSlot = null; Sound.click(); renderBook(); }));
      $$('[data-slot]', panel).forEach((b) => b.addEventListener('click', () => { selSlot = b.dataset.slot; Sound.click(); renderBook(); }));
      const req = $('[data-request]', panel);
      if (req) req.addEventListener('click', () => {
        const when = `${new Date(selDay + 'T00:00:00').toDateString()} at ${selSlot} IST`;
        location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Call request — ' + when)}&body=${encodeURIComponent(`Hi Sumeet,\n\nCould we talk on ${when}?\n\n`)}`;
        close();
      });
    }

    function open(m) {
      Sound.click();
      mode = m;
      bar.dataset.state = 'open';
      bar.dataset.mode = m;
      $$('[data-mode]', dock).forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
      if (m === 'search') { active = 0; renderSearch(); }
      else if (m === 'say-hi') renderSayHi();
      else renderBook();
      fitWidth();
    }
    function close() {
      if (!mode) return;
      mode = null;
      bar.dataset.state = 'closed';
      delete bar.dataset.mode;
      $$('[data-mode]', dock).forEach((b) => b.classList.remove('on'));
      if (input) input.blur();
      fitPanel();
      fitWidth();
    }
    const run = (it) => {
      if (!it) return;
      close();
      if (it.act) return it.act();
      if (it.ext) window.open(it.href, '_blank', 'noopener');
      else location.href = it.href;
    };
    const go = (where) => {
      Sound.click();
      close();
      if (where === 'resume') return window.open('resume.pdf', '_blank', 'noopener');
      if (where === 'projects' && !isHome) return (location.href = 'projects.html');
      const el = document.getElementById(where);
      if (el) el.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
      else location.href = '/#' + where;
    };

    $$('[data-mode]', dock).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); mode === b.dataset.mode ? close() : open(b.dataset.mode); }));
    $$('[data-go]', dock).forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));
    $$('button', dock).forEach((b) => b.addEventListener('pointerenter', Sound.hover));
    panel.addEventListener('click', (e) => { const it = e.target.closest('.cb-item'); if (it) run(items[+it.dataset.i]); });
    panel.addEventListener('mousemove', (e) => {
      const it = e.target.closest('.cb-item');
      if (it && +it.dataset.i !== active) { active = +it.dataset.i; $$('.cb-item', panel).forEach((x) => x.classList.toggle('active', +x.dataset.i === active)); }
    });
    document.addEventListener('pointerdown', (e) => { if (mode && !bar.contains(e.target)) close(); });
    $$('[data-open-bar]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); open(b.dataset.openBar); }));

    document.addEventListener('keydown', (e) => {
      const ae = document.activeElement;
      const typing = ae && (/input|textarea|select/i.test(ae.tagName) || ae.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); mode === 'search' ? close() : open('search'); return; }
      if (e.key === '/' && !typing) { e.preventDefault(); open('search'); return; }
      if (!mode) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (mode !== 'search' || !items.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % items.length; renderList(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + items.length) % items.length; renderList(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(items[active]); }
    });
    addEventListener('resize', () => { fitWidth(); if (mode) fitPanel(); });
    requestAnimationFrame(fitWidth);
    document.fonts && document.fonts.ready.then(fitWidth);
    bindTips(bar);
  }

  /* ───────────────────────── Sound toggle ───────────────────────── */

  function syncSoundButtons() {
    $$('[data-sound-toggle]').forEach((b) => {
      const on = Sound.enabled;
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', on ? 'Sound on' : 'Sound off');
      b.dataset.tip = on ? 'Sound on' : 'Sound off';
    });
  }
  function toggleSound() {
    Sound.setEnabled(!Sound.enabled);
    Sound.click();
    syncSoundButtons();
    toast(Sound.enabled ? 'Sounds on' : 'Sounds muted');
  }
  function initSoundToggle() {
    syncSoundButtons();
    $$('[data-sound-toggle]').forEach((b) => b.addEventListener('click', toggleSound));
  }

  /* ───────────────────────── Rotating role ("I'm a [ … ]") ───────────────────────── */

  function initRoles() {
    const box = $('[data-roles]');
    if (!box) return;
    const roles = box.dataset.roles.split('|');
    const text = $('.role-text', box);
    let i = 0;
    const measure = (t) => { text.textContent = t; return box.scrollWidth; };
    box.style.width = box.offsetWidth + 'px';
    if (reduceMotion.matches) return;
    setInterval(() => {
      if (document.hidden) return;
      i = (i + 1) % roles.length;
      box.classList.add('swap');
      setTimeout(() => {
        box.style.width = 'auto';
        const w = measure(roles[i]);
        box.style.width = box.offsetWidth + 'px';
        box.style.width = w + 'px';
        box.classList.remove('swap');
      }, 230);
    }, 2600);
    addEventListener('resize', () => { box.style.width = 'auto'; box.style.width = box.offsetWidth + 'px'; });
  }

  /* ───────────────────────── Preloader (greetings) ───────────────────────── */

  function runPreloader() {
    const el = $('[data-preloader]');
    if (!el || root.classList.contains('no-preload')) { if (el) el.remove(); return Promise.resolve(); }
    const word = $('[data-word]', el);
    const words = ['Hello', 'नमस्ते', 'नमस्कार', 'Hola', 'Bonjour', 'Ciao', 'こんにちは', 'Olá', 'Hallo', 'Xin chào', 'Hello'];
    document.documentElement.style.overflow = 'hidden';
    return new Promise((resolve) => {
      let i = 0;
      const step = () => {
        word.textContent = words[i];
        i++;
        if (i < words.length) setTimeout(step, i === 1 ? 700 : 150);
        else setTimeout(() => {
          el.classList.add('leaving');
          document.documentElement.style.overflow = '';
          try { sessionStorage.setItem('sk-greeted', '1'); } catch (e) {}
          resolve();
          setTimeout(() => el.remove(), 1000);
        }, 450);
      };
      step();
    });
  }

  /* ───────────────────────── Boot ───────────────────────── */

  renderLogo();
  renderProjects();
  renderTech();
  $$('[data-count]').forEach((el) => countIO.observe(el));
  initTheme();
  initCopy();
  initGitHubStats();
  initCPStats();
  initHoverPreview();
  initActivity();
  bindTips();
  initFollowPointer();
  initBanner();
  initEarth();
  initVisitors();
  initCmdbar();
  initSoundToggle();
  initRoles();
  initCursor();
  initPet();
  $$('.social, .btn-primary, .btn-ghost, .pill-btn, .round-btn, .explore-pill, .p-card, .link-card').forEach((el) => el.addEventListener('pointerenter', Sound.hover));
  runPreloader().then(() => revealAll());
})();
