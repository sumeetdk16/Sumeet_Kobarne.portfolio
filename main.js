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
          name: 'AI Agent', url: 'https://github.com/sumeetdk16/python-ai-agent-ollama',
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
  ];

  // cover: shot = screenshot in /images/projects, art = line illustration key; status: live | building | delivered
  const META = {
    'CrackAlgo': { status: 'live', sub: 'DSA Sheet Tracker & Coding Profile Dashboard', shot: 'crackalgo', home: true },
    'Slipstream': { status: 'live', sub: 'Carry AI chats across ChatGPT, Claude & Gemini', shot: 'slipstream', home: true },
    'Monetra': { status: 'live', sub: 'Food & Shopping Spends in One Dashboard', shot: 'monetra', home: true },
    'AI Agent': { status: 'building', sub: 'Local-first Python AI Assistant', art: 'terminal' },
    'PK Solar Power': { status: 'live', sub: 'Rooftop Solar Installer · Client Website', shot: 'pksolar', freelance: true },
    'Veloce Studio': { status: 'live', sub: 'Web Design & Development Agency', shot: 'veloce', freelance: true },
    'Whitfield Dental': { status: 'live', sub: 'Dental Clinic Website', shot: 'whitfield' },
    'Diamond D Pools': { status: 'live', sub: 'Pool Service Business Website', shot: 'diamondd' },
  };
  const GROQ_URL = 'https://cdn.jsdelivr.net/npm/@lobehub/icons-static-svg@latest/icons/groq.svg';
  const STACK_ICON = {
    'Next.js': ['nextdotjs', '000000', 1], 'React': ['react', '61DAFB'], 'Vercel': ['vercel', '000000', 1], 'JavaScript': ['javascript', 'F7DF1E'],
    'Chrome Extension': ['googlechrome', '4285F4'], 'Chrome MV3': ['googlechrome', '4285F4'], 'Python': ['python', '3776AB'], 'Ollama': ['ollama', '000000', 1],
    'Node.js': ['nodedotjs', '5FA04E'], 'GSAP': ['greensock', '0AE448'], 'Three.js': ['threedotjs', '000000', 1], 'Supabase': ['supabase', '3FCF8E'], 'HTML': ['html5', 'E34F26'], 'CSS': ['css', '663399'], 'C++': ['cplusplus', '00599C'],
    'REST APIs': ['swagger', '85EA2D'], 'Groq API': ['@groq', '000000', 1], 'LLM': ['@groq', '000000', 1], 'AI': ['@groq', '000000', 1], 'Storage API': 'db', 'Graph Analytics': 'api', 'UI/UX': 'code', 'Deployment': ['vercel', '000000', 1], 'DSA': 'code',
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
    { n: 'REST APIs', c: 'Backend', s: 'swagger', b: '#85EA2D' },
    { n: 'MongoDB', c: 'Databases', s: 'mongodb', b: '#47A248' },
    { n: 'MySQL', c: 'Databases', s: 'mysql', b: '#4479A1' },
    { n: 'SQL', c: 'Databases', s: 'postgresql', b: '#336791' },
    { n: 'Git & GitHub', c: 'Tools', s: 'git', b: '#F05032' },
    { n: 'VS Code', c: 'Tools', u: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg', b: '#007ACC' },
    { n: 'Postman', c: 'Tools', s: 'postman', b: '#FF6C37' },
    { n: 'Vercel', c: 'Tools', s: 'vercel', b: '#737373', mono: true },
    { n: 'Chrome Extensions', c: 'Tools', s: 'googlechrome', b: '#4285F4' },
    { n: 'Groq / LLM APIs', c: 'AI', u: 'https://cdn.jsdelivr.net/npm/@lobehub/icons-static-svg@latest/icons/groq.svg', mono: true, b: '#F55036' },
    { n: 'Ollama', c: 'AI', s: 'ollama', b: '#737373', mono: true },
    { n: 'Automated Testing', c: 'Tools', s: 'selenium', b: '#43B02A' },
    { n: 'Agile', c: 'Tools', s: 'jira', b: '#0052CC' },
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
    // a drop hitting water: a sine "bloop" whose pitch shoots up, then a
    // smaller bubble just after
    const bloop = (at, f0, f1, vol, dur) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, at);
      o.frequency.exponentialRampToValueAtTime(f1, at + dur);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol, at + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(g).connect(ctx.destination);
      o.start(at);
      o.stop(at + dur + 0.02);
    };
    const plop = () => {
      if (!enabled || !unlocked || !ctx || reduceMotion.matches) return;
      const t = ctx.currentTime;
      bloop(t, 260, 1250, 0.09, 0.09);
      bloop(t + 0.11, 700, 1900, 0.03, 0.05);
      bloop(t + 0.2, 950, 2300, 0.018, 0.04);
    };
    const setEnabled = (on) => { enabled = on; try { localStorage.setItem('sound', on ? 'on' : 'off'); } catch (e) {} };
    return { blip, hover: () => blip(880, 0.022, 0.05), click: () => blip(520, 0.045, 0.08, 'triangle'), plop, get enabled() { return enabled; }, setEnabled };
  })();

  /* ───────────────────────── Pixel "S" logo ───────────────────────── */

  function renderLogo() {
    // Terminal tile: chunky 6x8 pixel "S" + blinking block cursor → "S_"
    const S = ['.####.', '##..##', '##....', '.###..', '..###.', '....##', '##..##', '.####.'];
    let px = '';
    S.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') px += `M${3 + x} ${4 + y}h1v1h-1z`; }));
    // Continuous-curvature "squircle" tile (smoother than a plain rx corner)
    const tile = 'M4.8 0h6.4C14.6 0 16 1.4 16 4.8v6.4c0 3.4-1.4 4.8-4.8 4.8H4.8C1.4 16 0 14.6 0 11.2V4.8C0 1.4 1.4 0 4.8 0Z';
    $$('[data-logo]').forEach((host, i) => {
      const id = (n) => `lg-${n}-${i}`;
      // 16-unit grid rendered at 32px → every logo pixel lands on exactly 2×2 device pixels
      host.innerHTML = `<svg viewBox="0 0 16 16" width="32" height="32" aria-hidden="true">
        <defs>
          <clipPath id="${id('clip')}"><path d="${tile}"/></clipPath>
          <linearGradient id="${id('sheen')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="${id('rim')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" class="lg-rim-a"/><stop offset=".5" class="lg-rim-b"/>
          </linearGradient>
          <pattern id="${id('scan')}" width="16" height="1" patternUnits="userSpaceOnUse">
            <rect width="16" height=".5" fill="#fff" fill-opacity=".03"/>
          </pattern>
          <filter id="${id('glow')}" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation=".4"/>
            <feComponentTransfer result="b"><feFuncA type="linear" slope=".55"/></feComponentTransfer>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <g clip-path="url(#${id('clip')})">
          <path class="lg-tile" d="${tile}"/>
          <rect class="lg-scan" width="16" height="16" fill="url(#${id('scan')})"/>
          <rect width="16" height="16" fill="url(#${id('sheen')})"/>
          <g shape-rendering="crispEdges">
            <path class="lg-glyph" d="${px}" filter="url(#${id('glow')})"/>
            <rect class="lg-cursor" x="10" y="10" width="3" height="2" filter="url(#${id('glow')})"/>
          </g>
        </g>
        <path d="${tile}" fill="none" stroke="url(#${id('rim')})" stroke-width=".5" transform="translate(.25 .25) scale(.96875)"/>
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
    const next = !isDark();
    Sound.plop();
    if (!document.startViewTransition || reduceMotion.matches) return setTheme(next);
    let x = innerWidth / 2, y = innerHeight / 2;
    if (origin) {
      const r = origin.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
    document.querySelectorAll('.theme-ink').forEach((c) => c.remove());
    const mobile = matchMedia('(max-width: 767px), (pointer: coarse)').matches;
    const duration = mobile ? 1400 : 1800;
    const ink = makeInk(x, y, mobile, next);
    const vt = document.startViewTransition(() => {
      setTheme(next);
      // the canvas exists only in the new state, so it gets its own live
      // view-transition layer painted above the revealed page
      document.body.append(ink.canvas);
    });
    vt.ready.then(() => {
      const anim = root.animate(
        { clipPath: ink.frames },
        { duration, easing: 'linear', pseudoElement: '::view-transition-new(root)' }
      );
      const tick = () => {
        if (!ink.canvas.isConnected || anim.playState === 'finished') return;
        ink.draw(Math.min(1, (anim.currentTime || 0) / duration));
        requestAnimationFrame(tick);
      };
      tick();
    }).catch(() => {});
    vt.finished.finally(() => ink.canvas.remove());
  }

  /* Koi whirlpool: a drop lands on the toggle, and a school of koi (the pond
     banner's fish) bursts out of it in a spiral. The new theme shows through the
     wakes they leave behind; the wakes widen and merge until the old theme is
     gone. The wakes are a keyframed path() clip on the new snapshot; the koi and
     ripples are painted live on a canvas from the same trajectories. */
  function makeInk(x, y, mobile, toDark) {
    const { sin, cos, hypot, max, min, PI } = Math;
    const TAU = PI * 2;
    const w = innerWidth, h = innerHeight;
    const far = hypot(max(x, w - x), max(y, h - y));
    const smooth = (u) => { u = max(0, min(1, u)); return u * u * (3 - 2 * u); };
    const canvas = document.createElement('canvas');
    canvas.className = 'theme-ink';
    canvas.setAttribute('aria-hidden', 'true');
    const dpr = min(2, devicePixelRatio || 1);
    canvas.width = Math.ceil(w * dpr);
    canvas.height = Math.ceil(h * dpr);
    const c = canvas.getContext('2d');
    if (!c) return { canvas, frames: [], draw() {} };
    c.scale(dpr, dpr);

    // Same palette and markings as the koi pond banner (koi-pond.js defaults).
    const PAL = ['#f6f1e7', '#f07a1e', '#d9391f', '#f4b63c', '#26262b'];
    const WIDTHS = [0.46, 0.84, 1.0, 1.0, 0.92, 0.78, 0.6, 0.42, 0.27, 0.16];
    const N = WIDTHS.length;
    const KINDS = [
      { base: 0, fin: 0, spots: [[2, 4, 0, 8, 0.085]] },
      { base: 1, fin: 1, spots: [[0, 3, 1, 8, 0.07]] },
      { base: 0, fin: 0, spots: [[1, 3, 0, 7, 0.08], [4, 3, 2, 8, 0.035]] },
      { base: 3, fin: 3, spots: [[1, 1, 3, 6, 0.04]] },
      { base: 2, fin: 0, spots: [[0, 2, 0, 2, 0.06], [0, 2, 5, 8, 0.05]] },
    ];
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const mixWhite = (hex, k) => {
      const n = parseInt(hex.slice(1), 16);
      const ch = (v) => Math.round(v + (255 - v) * k);
      return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
    };

    // Aim the school only along directions that cross the visible page,
    // so a toggle in a corner doesn't send half the fish off-screen.
    const probe = min(far * 0.5, 420);
    const open = [];
    for (let i = 0; i < 360; i++) {
      const a = (i / 360) * TAU, px = x + cos(a) * probe, py = y + sin(a) * probe;
      if (px > 20 && px < w - 20 && py > 20 && py < h - 20) open.push(a);
    }
    if (!open.length) for (let i = 0; i < 360; i++) open.push((i / 360) * TAU);
    const COUNT = mobile ? 7 : 9;
    const fish = Array.from({ length: COUNT }, (_, i) => {
      const kind = KINDS[i % KINDS.length];
      const spots = [];
      for (const [col, n, from, to, big] of kind.spots) {
        for (let q = 0; q < n; q++) {
          spots.push({ i: Math.round(from + (to - from) * ((q + rnd() * 0.8) / n)), off: (rnd() - 0.5) * 1.5, r: big * (0.7 + rnd() * 0.6), col: PAL[col], sx: 1 + rnd() * 0.8 });
        }
      }
      return {
        a: open[Math.min(open.length - 1, Math.floor(open.length * (i + 0.2 + 0.6 * rnd()) / COUNT))],
        len: (mobile ? 90 : 132) * (0.85 + rnd() * 0.35),
        t0: (i / COUNT) * 0.22 + rnd() * 0.03, // released one after another, a pinwheel stream
        spin: 0.9 + rnd() * 0.5,       // how hard it curls into the whirlpool
        wake: 0.6 + rnd() * 0.35,      // how fast its wake spreads
        ph: rnd() * TAU,
        base: PAL[kind.base], fin: mixWhite(PAL[kind.fin], 0.25), spots,
      };
    });

    // Where a fish is at time t: out from the toggle along a curling spiral.
    // Kick and glide: each sweep of the tail shoves the koi forward, then it
    // coasts, so the swim pulses in time with the tail (same phase as drawKoi).
    const KICK = 0.55;
    const pos = (f, t) => {
      t += KICK * sin(2 * (t * 38 + f.ph - (N - 1) * 0.62)) / 76;
      const u = max(0, (t - f.t0) / (1 - f.t0));
      const r = (far + 280) * u ** 1.3;
      const th = f.a + f.spin * (r / far) + 0.2 * sin(u * 5 + f.ph) * smooth(u * 4);
      return [x + cos(th) * r, y + sin(th) * r];
    };

    // clip-path keyframes: one wake per fish plus the pool at the toggle, the
    // same command structure every frame so they interpolate.
    const K = 72, DISC = 40, FRAMES = 60;
    // The wake starts at the tail, not the head, and carries the tail's sweep:
    // each stretch of water is pushed sideways by as much as the tail was
    // swinging when it passed there, so the wake snakes the way the koi swims.
    const BODY = 0.77; // spine length as a share of the koi's length (9 segments of 0.085)
    // distance swum along each path, tabulated once so walk() is a lookup
    const STEP = 0.0015;
    for (const f of fish) {
      const arc = [0];
      let [px, py] = pos(f, f.t0);
      for (let q = f.t0 + STEP; q < 1.4; q += STEP) {
        const [ax, ay] = pos(f, q);
        arc.push(arc[arc.length - 1] + hypot(ax - px, ay - py)); px = ax; py = ay;
      }
      f.arc = arc;
    }
    const arcAt = (f, s) => {
      const u = max(0, (s - f.t0) / STEP), i = min(f.arc.length - 2, Math.floor(u)), k = min(1, u - i);
      return f.arc[i] + (f.arc[i + 1] - f.arc[i]) * k;
    };
    const walk = (f, s, dist, dir) => { // time at which the koi is dist px further along (1) or back (-1)
      const goal = arcAt(f, s) + dist * dir, a = f.arc;
      if (goal <= 0) return f.t0;
      let lo = 0, hi = a.length - 1;
      if (goal >= a[hi]) return f.t0 + hi * STEP;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; a[m] < goal ? (lo = m) : (hi = m); }
      return f.t0 + (lo + (goal - a[lo]) / (a[hi] - a[lo] || 1)) * STEP;
    };
    const tailSwing = (f, when) => sin(when * 38 + f.ph - (N - 1) * 0.62) * f.len * 0.045 * 1.72;
    const f1 = (v) => v.toFixed(1);
    // Every outline is wound the same way, or overlapping wakes would cancel
    // out under nonzero.
    const orient = (pts) => {
      let area = 0;
      for (let i = 0, n = pts.length; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        area += a[0] * b[1] - b[0] * a[1];
      }
      if (area < 0) pts.reverse();
      return pts;
    };
    // Closed smooth outline through pts (midpoint quadratics), as path data.
    const outline = (pts) => {
      const n = pts.length, mid = (i) => {
        const a = pts[i % n], b = pts[(i + 1) % n];
        return `${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2)}`;
      };
      let d = `M${mid(0)}`;
      for (let i = 1; i <= n; i++) d += `Q${f1(pts[i % n][0])} ${f1(pts[i % n][1])} ${mid(i)}`;
      return d + 'Z';
    };
    // The same outline traced on a canvas context, from a flat [x, y, ...] list.
    const trace = (g, a) => {
      const n = a.length / 2;
      const mx = (i) => (a[(i % n) * 2] + a[((i + 1) % n) * 2]) / 2;
      const my = (i) => (a[(i % n) * 2 + 1] + a[((i + 1) % n) * 2 + 1]) / 2;
      g.moveTo(mx(0), my(0));
      for (let i = 1; i <= n; i++) g.quadraticCurveTo(a[(i % n) * 2], a[(i % n) * 2 + 1], mx(i), my(i));
      g.closePath();
    };
    const frames = [];
    const shapes = []; // per frame: flat point lists, kept so the canvas can follow the clip exactly
    for (let fi = 0; fi <= FRAMES; fi++) {
      const t = fi / FRAMES;
      let d = '';
      const frame = [];
      const add = (pts) => { orient(pts); d += outline(pts); frame.push(Float32Array.from(pts.flat())); };
      for (const f of fish) {
        const left = [], right = [];
        const t1 = max(f.t0, walk(f, t, f.len * BODY, -1)); // where the tail is now
        for (let k = 0; k < K; k++) {
          const s0 = f.t0 + ((t1 - f.t0) * k) / (K - 1);
          const p = pos(f, s0), q = pos(f, s0 + 0.004);
          let tx = q[0] - p[0], ty = q[1] - p[1];
          const len = hypot(tx, ty) || 1; tx /= len; ty /= len;
          const age = t1 - s0;
          // the tail passed this spot one body length after the head did
          const passed = walk(f, s0, f.len * BODY, 1);
          const swing = tailSwing(f, passed) * (1.3 + 3 * smooth(age * 5));
          // every sweep throws a pulse of water out sideways: scalloped edges
          const push = 0.75 + 0.5 * Math.abs(cos(passed * 38 + f.ph - (N - 1) * 0.62));
          const cx = p[0] - ty * swing, cy = p[1] + tx * swing;
          // older stretches of wake are wider; the newest tapers in at the tail
          const half = (2 + age * far * 0.7 * f.wake) * push * smooth((K - 1 - k) / 6);
          left.push([cx - ty * half, cy + tx * half]);
          right.unshift([cx + ty * half, cy - tx * half]);
        }
        add(left.concat(right));
      }
      // the pool: a small splash, then (late) a flood that finishes the job
      const pool = max(28 * smooth(t * 9), (far + 40) * smooth((t - 0.5) / 0.5));
      const disc = [];
      for (let k = 0; k < DISC; k++) {
        const a = (k / DISC) * TAU;
        disc.push([x + cos(a) * pool, y + sin(a) * pool]);
      }
      add(disc);
      frames.push(`path(nonzero, "${d}")`);
      shapes.push(frame);
    }

    // The clip as the browser draws it at time t: a linear blend of the two
    // nearest keyframes, which is exactly how path() keyframes interpolate.
    const water = (g, t) => {
      const ft = max(0, min(1, t)) * FRAMES, i = min(FRAMES - 1, Math.floor(ft)), k = ft - i;
      const A = shapes[i], B = shapes[i + 1];
      for (let o = 0; o < A.length; o++) {
        const a = A[o], b = B[o];
        const m = new Float32Array(a.length);
        for (let j = 0; j < a.length; j++) m[j] = a[j] + (b[j] - a[j]) * k;
        trace(g, m);
      }
    };

    function smoothPath(pts, start) {
      const n = pts.length / 2;
      start ? c.moveTo(pts[0], pts[1]) : c.lineTo(pts[0], pts[1]);
      for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(pts[i * 2], pts[i * 2 + 1], (pts[i * 2] + pts[i * 2 + 2]) / 2, (pts[i * 2 + 1] + pts[i * 2 + 3]) / 2);
      c.lineTo(pts[n * 2 - 2], pts[n * 2 - 1]);
    }

    // Spine points come from the fish's own trajectory (see spineAt), so the
    // body bends exactly through the curve it is swimming.
    function drawKoi(f, spine, t) {
      const L = f.len, hw = L * 0.108;
      const sp = spine.slice(), nx = [];
      const phase = t * 38 + f.ph, amp = L * 0.045;
      for (let i = 0; i < N; i++) {
        const a = max(0, i - 1), b = min(N - 1, i + 1);
        let tx = sp[a * 2] - sp[b * 2], ty = sp[a * 2 + 1] - sp[b * 2 + 1];
        const d = hypot(tx, ty) || 1; tx /= d; ty /= d;
        nx.push(-ty, tx);
        const off = sin(phase - i * 0.62) * amp * (0.12 + (i / (N - 1)) ** 1.6 * 1.6);
        sp[i * 2] -= ty * off; sp[i * 2 + 1] += tx * off;
      }
      const hd = hypot(sp[0] - sp[2], sp[1] - sp[3]) || 1;
      const dirx = (sp[0] - sp[2]) / hd, diry = (sp[1] - sp[3]) / hd;
      const left = [], right = [];
      for (let i = 0; i < N; i++) {
        const ww = hw * WIDTHS[i];
        left.push(sp[i * 2] + nx[i * 2] * ww, sp[i * 2 + 1] + nx[i * 2 + 1] * ww);
        right.unshift(sp[i * 2] - nx[i * 2] * ww, sp[i * 2 + 1] - nx[i * 2 + 1] * ww);
      }
      const noseX = sp[0] + dirx * L * 0.075, noseY = sp[1] + diry * L * 0.075;
      const body = () => {
        c.beginPath();
        smoothPath(left, true);
        smoothPath(right, false);
        c.quadraticCurveTo(noseX - nx[0] * hw * 0.42, noseY - nx[1] * hw * 0.42, noseX, noseY);
        c.quadraticCurveTo(noseX + nx[0] * hw * 0.42, noseY + nx[1] * hw * 0.42, left[0], left[1]);
        c.closePath();
      };
      const li = N - 1;
      const ta = Math.atan2(sp[li * 2 + 1] - sp[li * 2 - 1], sp[li * 2] - sp[li * 2 - 2]) + sin(phase - N * 0.62 - 0.5) * 0.5;
      const tail = () => {
        const bx = sp[li * 2], by = sp[li * 2 + 1], tl = L * 0.27;
        c.beginPath();
        c.moveTo(bx + nx[li * 2] * hw * 0.16, by + nx[li * 2 + 1] * hw * 0.16);
        c.quadraticCurveTo(bx + cos(ta + 0.7) * tl * 0.5, by + sin(ta + 0.7) * tl * 0.5, bx + cos(ta + 0.46) * tl, by + sin(ta + 0.46) * tl);
        c.quadraticCurveTo(bx + cos(ta) * tl * 0.72, by + sin(ta) * tl * 0.72, bx + cos(ta) * tl * 0.5, by + sin(ta) * tl * 0.5);
        c.quadraticCurveTo(bx + cos(ta) * tl * 0.72, by + sin(ta) * tl * 0.72, bx + cos(ta - 0.46) * tl, by + sin(ta - 0.46) * tl);
        c.quadraticCurveTo(bx + cos(ta - 0.7) * tl * 0.5, by + sin(ta - 0.7) * tl * 0.5, bx - nx[li * 2] * hw * 0.16, by - nx[li * 2 + 1] * hw * 0.16);
        c.closePath();
      };
      const finAt = (i, side, len, spread) => {
        const bx = sp[i * 2] + nx[i * 2] * hw * WIDTHS[i] * 0.85 * side, by = sp[i * 2 + 1] + nx[i * 2 + 1] * hw * WIDTHS[i] * 0.85 * side;
        const back = Math.atan2(sp[i * 2 + 3] - sp[i * 2 + 1], sp[i * 2 + 2] - sp[i * 2]);
        const a = back - side * (spread + sin(phase * 0.5 + side) * 0.18);
        const ex = bx + cos(a) * len, ey = by + sin(a) * len;
        const ox = -sin(a) * len * 0.34, oy = cos(a) * len * 0.34;
        c.beginPath();
        c.moveTo(bx, by);
        c.quadraticCurveTo((bx + ex) / 2 + ox, (by + ey) / 2 + oy, ex, ey);
        c.quadraticCurveTo((bx + ex) / 2 - ox * 0.5, (by + ey) / 2 - oy * 0.5, bx, by);
        c.fill();
      };
      // soft shadow under the fish
      c.save(); c.translate(6, 9); c.fillStyle = 'rgba(0,0,0,.22)'; body(); c.fill(); tail(); c.fill(); c.restore();
      // fins and tail
      c.globalAlpha = 0.8;
      c.fillStyle = f.fin;
      tail(); c.fill();
      finAt(2, 1, L * 0.2, 0.75); finAt(2, -1, L * 0.2, 0.75);
      finAt(5, 1, L * 0.1, 0.6); finAt(5, -1, L * 0.1, 0.6);
      c.globalAlpha = 1;
      // body and markings
      c.fillStyle = f.base; body(); c.fill();
      c.save(); body(); c.clip();
      for (const p of f.spots) {
        const pi = max(0, min(N - 1, p.i)), pw = hw * WIDTHS[pi];
        c.fillStyle = p.col;
        c.beginPath();
        c.ellipse(sp[pi * 2] + nx[pi * 2] * pw * p.off * 0.6, sp[pi * 2 + 1] + nx[pi * 2 + 1] * pw * p.off * 0.6,
          L * p.r * p.sx, L * p.r, Math.atan2(nx[pi * 2], -nx[pi * 2 + 1]), 0, TAU);
        c.fill();
      }
      // rounded shading: darker flanks, a light ridge along the back
      c.lineCap = c.lineJoin = 'round';
      c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = hw * 0.5; body(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.3)';
      c.beginPath(); c.moveTo(sp[0], sp[1]);
      for (let i = 1; i < 6; i++) c.lineTo(sp[i * 2], sp[i * 2 + 1]);
      c.stroke();
      c.restore();
      // eyes
      c.fillStyle = '#1b1b1f';
      for (const s of [1, -1]) {
        c.beginPath();
        c.arc(sp[0] + dirx * L * 0.015 + nx[0] * hw * 0.5 * s, sp[1] + diry * L * 0.015 + nx[1] * hw * 0.5 * s, L * 0.016, 0, TAU);
        c.fill();
      }
    }

    // Walk back along the trajectory to lay the body out at even spacing.
    function spineAt(f, t) {
      const seg = f.len * 0.085, out = [];
      let [px, py] = pos(f, t), acc = 0, s0 = t;
      out.push(px, py);
      while (out.length < N * 2 && s0 > f.t0) {
        s0 -= 0.0015;
        const [qx, qy] = pos(f, s0);
        acc += hypot(qx - px, qy - py);
        px = qx; py = qy;
        if (acc >= seg) { out.push(qx, qy); acc = 0; }
      }
      // still emerging from the toggle: tuck the rest of the body in behind
      while (out.length < N * 2) out.push(px, py);
      return out;
    }

    // Inner shadow lives on a small offscreen pair: the old page's surface
    // overhangs the new one, so the parted water reads as having depth.
    const SC = mobile ? 0.35 : 0.5;
    const SW = Math.ceil(w * SC), SH = Math.ceil(h * SC);
    const mk = (cw, ch) => { const o = document.createElement('canvas'); o.width = cw; o.height = ch; return [o, o.getContext('2d')]; };
    const [outC, outG] = mk(SW, SH), [shC, shG] = mk(SW, SH);
    // The water region as a bitmap. Erasing with the path itself
    // (destination-out fill) leaves seams along the overlapping wakes in
    // Chrome; compositing against a plainly filled mask does not.
    const [maskC, maskG] = mk(canvas.width, canvas.height), [lipC, lipG] = mk(canvas.width, canvas.height);
    const shade = toDark ? 'rgba(0,0,0,.7)' : 'rgba(20,16,10,.38)';

    function surface(t) {
      if (t >= 0.995 || !maskG || !lipG || !outG || !shG) return;
      maskG.setTransform(dpr, 0, 0, dpr, 0, 0);
      maskG.clearRect(0, 0, w, h);
      maskG.fillStyle = '#000';
      maskG.beginPath(); water(maskG, t); maskG.fill();
      // meniscus: a bright lip right on the edge, falling off into a faint
      // shadow on the old side
      lipG.setTransform(dpr, 0, 0, dpr, 0, 0);
      lipG.globalCompositeOperation = 'source-over';
      lipG.clearRect(0, 0, w, h);
      lipG.lineJoin = 'round';
      lipG.beginPath(); water(lipG, t);
      lipG.strokeStyle = toDark ? 'rgba(0,0,0,.16)' : 'rgba(0,0,0,.1)'; lipG.lineWidth = 9; lipG.stroke();
      lipG.strokeStyle = 'rgba(255,255,255,.75)'; lipG.lineWidth = 3; lipG.stroke();
      lipG.setTransform(1, 0, 0, 1, 0, 0);
      lipG.globalCompositeOperation = 'destination-out';
      lipG.drawImage(maskC, 0, 0);
      c.drawImage(lipC, 0, 0, w, h);
      // inner shadow: blur the outside region, keep only what falls inside
      outG.globalCompositeOperation = 'source-over';
      outG.clearRect(0, 0, SW, SH);
      outG.fillStyle = '#000'; outG.fillRect(0, 0, SW, SH);
      outG.globalCompositeOperation = 'destination-out';
      outG.drawImage(maskC, 0, 0, SW, SH);
      shG.globalCompositeOperation = 'source-over';
      shG.clearRect(0, 0, SW, SH);
      const off = SW + 64;
      shG.shadowColor = shade; shG.shadowBlur = 22 * SC; shG.shadowOffsetX = off; shG.shadowOffsetY = 10 * SC;
      shG.drawImage(outC, -off, 0);
      shG.shadowColor = 'transparent';
      shG.globalCompositeOperation = 'destination-in';
      shG.drawImage(maskC, 0, 0, SW, SH);
      c.drawImage(shC, 0, 0, w, h);
    }

    function ring(rx, ry, r, alpha) {
      // a water ring: highlight on the near side, shade on the far side
      c.lineWidth = 1.4;
      c.strokeStyle = `rgba(255,255,255,${(alpha * 0.9).toFixed(3)})`;
      c.beginPath(); c.arc(rx, ry - 0.8, r, 0, TAU); c.stroke();
      c.strokeStyle = `rgba(0,0,0,${(alpha * 0.35).toFixed(3)})`;
      c.beginPath(); c.arc(rx, ry + 0.8, r, 0, TAU); c.stroke();
    }

    function draw(t) {
      c.clearRect(0, 0, w, h);
      surface(t);

      // ripples where the drop lands
      for (let k = 0; k < 4; k++) {
        const age = t - k * 0.06;
        if (age <= 0 || age > 0.45) continue;
        ring(x, y, 14 + age * 560 * (1 - k * 0.12), 0.6 * (1 - age / 0.45));
      }

      const fade = smooth((1 - t) * 8);
      for (const f of fish) {
        const [hx, hy] = pos(f, t);
        const out = f.len * 1.5;
        if (hx < -out || hx > w + out || hy < -out || hy > h + out) continue;
        const emerge = smooth(hypot(hx - x, hy - y) / (f.len * 0.9));
        if (emerge * fade < 0.01) continue;
        c.save();
        c.globalAlpha = emerge * fade;
        drawKoi(f, spineAt(f, t), t);
        c.restore();
      }
    }

    return { canvas, frames, draw };
  }

  function initTheme() {
    $$('[data-theme-toggle]').forEach((btn) => btn.addEventListener('click', () => toggleTheme(btn)));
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
        ? `<img ${ic[2] ? 'class="mono-ico"' : ''} src="${ic[0][0] === '@' ? GROQ_URL : `https://cdn.simpleicons.org/${ic[0]}/${ic[1]}`}" alt="" width="18" height="18" loading="lazy" />`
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
      ? `<span class="p-shot"><img src="images/projects/${p.shot}.webp" alt="${esc(p.name)}${p.sub ? ` — ${esc(p.sub)}` : ''}, by Sumeet Kobarne" loading="lazy" width="960" height="600" /></span>`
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
      const ico = (t.s || t.u)
        ? `<img src="${t.u || `https://cdn.simpleicons.org/${t.s}/${t.mono ? '000000' : t.b.slice(1)}`}" alt="" width="16" height="16" loading="lazy" ${t.mono ? 'class="mono-ico"' : ''} />`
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
          <img class="pv-avatar" src="profile.webp" alt="" />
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
          <img class="pv-avatar" src="${p && p.avatar ? esc(p.avatar) : 'profile.webp'}" alt="" />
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

  function initAvatarQuotes() {
    const av = $('[data-avatar-quotes]');
    if (!av) return;
    const box = $('.av-quote', av), txt = $('.av-text', av);
    const quotes = [
      ['i was created to create.'],
      ['i turn ideas into shipped products.'],
      ['always building something.'],
      ['code, coffee, repeat.'],
      ['small details, big difference.']
    ];
    let i = -1;
    const show = () => {
      i = (i + 1) % quotes.length;
      txt.textContent = quotes[i][0];
      box.classList.add('on');
    };
    const hide = () => box.classList.remove('on');
    if (finePointer.matches) {
      av.addEventListener('pointerenter', show);
      av.addEventListener('pointerleave', hide);
    } else {
      av.addEventListener('click', () => (box.classList.contains('on') ? hide() : show()));
    }
    av.addEventListener('focus', show);
    av.addEventListener('blur', hide);
  }

  const onVisible = (el, cb) => new IntersectionObserver((e) => cb(e[0].isIntersecting)).observe(el);

  /* ───────────────────────── Visitor counter ("Say hi to +N peeps") ───────────────────────── */

  function initVisitors() {
    const pill = $('[data-visitors]');
    if (!pill) return;
    const NS = 'sumeetkobarne-portfolio', KEY = 'visitors', BASE = 700;
    const local = /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname);
    let first = false;
    try { first = !local && !localStorage.getItem('sk-visited'); } catch (e) {}
    const url = `https://abacus.jasoncameron.dev/${first ? 'hit' : 'get'}/${NS}/${KEY}`;
    getJSON(url).then((d) => {
      const raw = +d.value;
      if (!isFinite(raw) || raw <= 0) return;
      const n = BASE + raw; // 700 baseline + one per new browser
      try { localStorage.setItem('sk-visited', '1'); } catch (e) {}
      const odo = $('[data-odometer]', pill);
      const chars = n.toLocaleString('en-US').split('');
      odo.innerHTML = chars.map((ch) => (/\d/.test(ch)
        ? `<span class="odo-digit"><span class="odo-strip" data-d="${ch}">${'0123456789'.split('').map((x) => `<span>${x}</span>`).join('')}</span></span>`
        : `<span>${ch}</span>`)).join('');
      $('[data-visitors-sr]', pill).textContent = `Say hi to ${n.toLocaleString('en-US')}+ visitors`;
      pill.classList.add('has-count');
      const roll = () => $$('.odo-strip', odo).forEach((s) => (s.style.transform = `translateY(${-10 * +s.dataset.d}%)`));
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
      { g: 'Pages', l: 'All projects', ico: I.box, href: '/projects' },
      { g: 'Pages', l: 'Resume', sub: 'PDF', ico: I.file, href: 'resume.pdf', ext: true },
      ...[['Projects', 'projects'], ['Tech stack', 'tech-stack'], ['Experience', 'experience'], ['Freelance work', 'freelance'], ['Education', 'education'], ['Problem solving', 'problem-solving'], ['GitHub activity', 'github-activity']]
        .map(([l, id]) => ({ g: 'Info', l, ico: I.hash, href: sec(id) })),
      ...ALL_PROJECTS().filter((p) => p.url).map((p) => ({ g: 'Open source', l: p.name, sub: p.desc, ico: I.box, href: p.url, ext: true })),
      { g: 'Elsewhere', l: 'GitHub', sub: GH_USER, ico: I.link, href: 'https://github.com/' + GH_USER, ext: true },
      { g: 'Elsewhere', l: 'LinkedIn', sub: 'sumeet-kobarne', ico: I.link, href: 'https://www.linkedin.com/in/sumeet-kobarne/', ext: true },
      { g: 'Elsewhere', l: 'X', sub: '@sumeetcodes', ico: I.link, href: 'https://x.com/sumeetcodes', ext: true },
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
      if (where === 'projects' && !isHome) return (location.href = '/projects');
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
    // Koi pond fish colours (koi-pond.js); the near-black koi is left out, it would vanish on the black screen.
    const koi = ['#f07a1e', '#d9391f', '#f4b63c', '#f6f1e7'];
    const line = word.parentElement;
    document.documentElement.style.overflow = 'hidden';
    return new Promise((resolve) => {
      let i = 0;
      const step = () => {
        word.textContent = words[i];
        line.style.color = koi[i % koi.length];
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
  initAvatarQuotes();
  initVisitors();
  initCmdbar();
  initSoundToggle();
  initRoles();
  initCursor();
  initPet();
  $$('.social, .btn-primary, .btn-ghost, .pill-btn, .round-btn, .explore-pill, .p-card, .link-card').forEach((el) => el.addEventListener('pointerenter', Sound.hover));
  runPreloader().then(() => {
    // as the preloader slides up, let the intro (scroll gradient reveal) text rise in
    requestAnimationFrame(() => root.classList.add('preloaded'));
    revealAll();
  });
})();

/* ---------- glass surface (bottom dock) ----------
   Port of reactbits "GlassSurface": an SVG displacement-map filter used as a
   backdrop-filter, with per-channel offsets for chromatic aberration.
   Chromium only (other engines keep the plain blur fallback in CSS). */
(() => {
  const bar = document.querySelector('.dock-bar');
  const isChromium = /Chrome\//.test(navigator.userAgent);
  if (!bar || !isChromium || /Firefox\//.test(navigator.userAgent)) return;
  const NS = 'http://www.w3.org/2000/svg';
  const o = { radius: 22, borderWidth: 0.07, brightness: 50, opacity: 0.93, blur: 11, displace: 0.5, scale: -140, r: 0, g: 0, b: 0 };
  const id = 'glass-filter';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none';
  svg.innerHTML = `<defs><filter id="${id}" color-interpolation-filters="sRGB" x="0%" y="0%" width="100%" height="100%">
    <feImage x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>
    <feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" result="dR" class="gr"/>
    <feColorMatrix in="dR" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="red"/>
    <feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" result="dG" class="gg"/>
    <feColorMatrix in="dG" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="green"/>
    <feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" result="dB" class="gb"/>
    <feColorMatrix in="dB" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="blue"/>
    <feBlend in="red" in2="green" mode="screen" result="rg"/>
    <feBlend in="rg" in2="blue" mode="screen" result="out"/>
    <feGaussianBlur in="out" stdDeviation="${o.displace}"/>
  </filter></defs>`;
  document.body.appendChild(svg);
  svg.querySelector('.gr').setAttribute('scale', o.scale + o.r);
  svg.querySelector('.gg').setAttribute('scale', o.scale + o.g);
  svg.querySelector('.gb').setAttribute('scale', o.scale + o.b);
  const img = svg.querySelector('feImage');
  const update = () => {
    const { width: w, height: h } = bar.getBoundingClientRect();
    if (!w || !h) return;
    const edge = Math.min(w, h) * (o.borderWidth * 0.5);
    const radius = parseFloat(getComputedStyle(bar).borderTopLeftRadius) || o.radius;
    const map = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="${NS}"><defs>
      <linearGradient id="rg" x1="100%" y1="0%" x2="0%" y2="0%"><stop offset="0%" stop-color="#0000"/><stop offset="100%" stop-color="red"/></linearGradient>
      <linearGradient id="bg" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#0000"/><stop offset="100%" stop-color="blue"/></linearGradient><filter id="soft" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${o.blur}"/></filter></defs>
      <rect width="${w}" height="${h}" fill="black"/>
      <rect width="${w}" height="${h}" rx="${radius}" fill="url(#rg)"/>
      <rect width="${w}" height="${h}" rx="${radius}" fill="url(#bg)" style="mix-blend-mode:difference"/>
      <rect x="${edge}" y="${edge}" width="${w - edge * 2}" height="${h - edge * 2}" rx="${radius}" fill="hsl(0 0% ${o.brightness}% / ${o.opacity})" filter="url(#soft)"/></svg>`;
    img.setAttribute('href', 'data:image/svg+xml,' + encodeURIComponent(map));
  };
  update();
  new ResizeObserver(update).observe(bar);
  bar.classList.add('glass');
})();
