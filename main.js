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

  /* ───────────────────────── Data ───────────────────────── */

  const PROJECTS = [
    {
      year: '2026',
      items: [
        {
          name: 'CrackAlgo', url: 'https://crackalgo.in', badge: 'live', badgeText: '500+ users',
          desc: 'Interview prep with live LeetCode, Codeforces & GitHub stats.',
          long: 'A unified tech-interview prep platform that pulls live stats from the LeetCode, Codeforces and GitHub APIs into a single profile. In production with 500+ registered users.',
          points: ['Curated DSA sheets, a company-wise question bank and a 20-pattern DSA module.', 'System design resources, CS notes, aptitude/HR banks, progress analytics and a leaderboard.'],
          tags: ['Next.js', 'React', 'REST APIs', 'Vercel'],
        },
        {
          name: 'Slipstream', url: 'https://github.com/sumeetdk16/SLIP-STREAM', badge: 'ext', badgeText: 'MV3',
          desc: 'Carries AI chat context across ChatGPT, Claude, Gemini & more.',
          long: 'A Manifest V3 Chrome extension that carries live AI conversation context across ChatGPT, Claude, Gemini, Copilot, Grok and Perplexity, so a model switch no longer costs 3–4 messages of re-explaining.',
          points: ['Groq LLM API (GPT-OSS 120B) compresses chats into a five-section handoff brief, with a trimmed-transcript fallback.', '6 platform adapters with usage-limit detection, local-only privacy and a 58-test suite.'],
          tags: ['JavaScript', 'Chrome MV3', 'Groq API', 'Storage API'],
        },
        {
          name: 'PK Solar Power', url: null, badge: 'client', badgeText: 'client',
          desc: 'Full-stack business site for a rooftop solar installer.',
          long: 'Built through Veloce Studios: a full-stack business website for a rooftop solar installation company, covering UI design, backend logic and production deployment.',
          points: ['Owned the work end to end, from requirements brief to production release.'],
          tags: ['React', 'Node.js', 'UI/UX', 'Deployment'],
        },
        {
          name: 'FrameVerse', url: null, badge: 'client', badgeText: 'client',
          desc: 'Full-stack e-commerce and product platform.',
          long: 'Built through Veloce Studios: a full-stack e-commerce and product platform where I owned the frontend, backend and deployment.',
          points: ['Product catalogue, storefront UI and backend APIs shipped by a solo developer.'],
          tags: ['React', 'Node.js', 'JavaScript'],
        },
      ],
    },
    {
      year: 'Earlier',
      items: [
        {
          name: 'Waste Snap', url: 'https://github.com/sumeetdk16/waste-snap',
          desc: 'Image classifier for recyclable vs. general waste.',
          long: 'A real-time waste image classifier that tells recyclable items from general garbage, saves the location and tracks points for users.',
          points: ['Image classification model served through a Node.js backend.'],
          tags: ['React', 'Node.js', 'TensorFlow', 'MongoDB'],
        },
        {
          name: 'Newsify', url: 'https://github.com/sumeetdk16/newsify',
          desc: 'News reader with topic and regional feeds.',
          long: 'A news curation app with custom topic and regional interests, dynamic article aggregation and responsive headline previews.',
          points: ['Aggregates articles from a public news API.'],
          tags: ['React', 'Node.js', 'News API', 'Tailwind'],
        },
        {
          name: 'Task Master', url: 'https://github.com/sumeetdk16/task-master',
          desc: 'Full-stack task manager with CRUD workflows.',
          long: 'A full-stack task manager with CRUD for complex workflows and real-time updates.',
          points: ['Express REST API with MongoDB persistence.'],
          tags: ['React', 'Express', 'MongoDB'],
        },
        {
          name: 'Currency Xchange', url: 'https://github.com/sumeetdk16/currency-xchange',
          desc: 'Live exchange-rate converter built on custom hooks.',
          long: 'A global exchange-rate tracker using custom React hooks to keep state in sync with an external rates API.',
          points: ['Clean Tailwind UI with instant conversion.'],
          tags: ['React', 'Custom Hooks', 'Tailwind'],
        },
      ],
    },
  ];

  const ICONS = {
    api: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h4l2-6 4 12 2-6h4"/></svg>',
    db: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/></svg>',
    test: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6L4 19a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/></svg>',
  };

  const TECH = [
    { n: 'C++', c: 'Languages', s: 'cplusplus', b: '#00599C' },
    { n: 'C', c: 'Languages', s: 'c', b: '#5C6BC0' },
    { n: 'JavaScript', c: 'Languages', s: 'javascript', b: '#EAB308', ic: 'F7DF1E' },
    { n: 'Python', c: 'Languages', s: 'python', b: '#3776AB' },
    { n: 'React', c: 'Frontend', s: 'react', b: '#149ECA' },
    { n: 'Next.js', c: 'Frontend', s: 'nextdotjs', b: '#737373', mono: true },
    { n: 'HTML', c: 'Frontend', s: 'html5', b: '#E34F26' },
    { n: 'CSS', c: 'Frontend', s: 'css', b: '#663399' },
    { n: 'Tailwind CSS', c: 'Frontend', s: 'tailwindcss', b: '#06B6D4' },
    { n: 'Node.js', c: 'Backend', s: 'nodedotjs', b: '#5FA04E' },
    { n: 'Express', c: 'Backend', s: 'express', b: '#737373', mono: true },
    { n: 'REST APIs', c: 'Backend', i: 'api', b: '#0EA5E9' },
    { n: 'MongoDB', c: 'Databases', s: 'mongodb', b: '#47A248' },
    { n: 'MySQL', c: 'Databases', s: 'mysql', b: '#4479A1' },
    { n: 'SQL', c: 'Databases', i: 'db', b: '#336791' },
    { n: 'Git', c: 'Tools', s: 'git', b: '#F05032' },
    { n: 'GitHub', c: 'Tools', s: 'github', b: '#737373', mono: true },
    { n: 'VS Code', c: 'Tools', i: 'code', b: '#007ACC' },
    { n: 'Postman', c: 'Tools', s: 'postman', b: '#FF6C37' },
    { n: 'Vercel', c: 'Tools', s: 'vercel', b: '#737373', mono: true },
    { n: 'Chrome Extensions', c: 'Tools', s: 'googlechrome', b: '#4285F4' },
    { n: 'LLM APIs', c: 'Tools', i: 'spark', b: '#F55036' },
    { n: 'Automated Testing', c: 'Tools', i: 'test', b: '#10B981' },
  ];

  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const ARROW = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>';

  /* ───────────────────────── Sound (hover to play) ───────────────────────── */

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
    const blip = (freq = 660, vol = 0.05, dur = 0.07, type = 'sine') => {
      if (!unlocked || !ctx || reduceMotion.matches) return;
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
    return { blip, hover: () => blip(880, 0.025, 0.05), click: () => blip(520, 0.05, 0.08, 'triangle') };
  })();

  /* ───────────────────────── Theme ───────────────────────── */

  function setTheme(dark) {
    root.classList.toggle('dark', dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
    document.dispatchEvent(new CustomEvent('themechange'));
  }

  function initTheme() {
    $$('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Sound.click();
        const next = !root.classList.contains('dark');
        if (!document.startViewTransition || reduceMotion.matches) return setTheme(next);
        const r = btn.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        const vt = document.startViewTransition(() => setTheme(next));
        vt.ready.then(() => {
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
            { duration: 550, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' }
          );
        });
      });
    });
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

  /* ───────────────────────── Count-up ───────────────────────── */

  function countUp(el) {
    const to = +el.dataset.count;
    if (reduceMotion.matches) { el.textContent = to.toLocaleString(); return; }
    const start = performance.now();
    const dur = 1200;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * eased).toLocaleString();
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

  /* ───────────────────────── Projects (year groups) ───────────────────────── */

  function renderProjects() {
    const host = $('[data-projects]');
    if (!host) return;
    host.innerHTML = PROJECTS.map((g, gi) => `
      <div data-reveal data-y="14" data-delay="${gi * 0.06}">
        <button type="button" class="year-btn" aria-expanded="true">
          <svg class="tri" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 9.5h10l-5 6z"/></svg>
          <span class="year-tag">${esc(g.year)}</span>
        </button>
        <ul class="year-list">
          ${g.items.map((p) => {
            const badge = p.badge ? `<span class="proj-badge ${p.badge === 'live' ? 'live' : ''}">${esc(p.badgeText)}</span>` : '';
            const inner = `<span class="proj-text"><span>${esc(p.name)}</span>${badge}<span class="proj-desc">${esc(p.desc)}</span></span>`;
            return p.url
              ? `<li><a class="proj-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${inner}<span class="proj-arrow" aria-hidden="true">${ARROW}</span></a></li>`
              : `<li><a class="proj-link" href="#experience" data-open-exp>${inner}<span class="proj-arrow" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg></span></a></li>`;
          }).join('')}
        </ul>
      </div>`).join('');

    $$('.year-btn', host).forEach((btn) => {
      const list = btn.nextElementSibling;
      btn.addEventListener('click', () => {
        Sound.click();
        const open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!open));
        const h = list.scrollHeight;
        if (open) {
          list.style.height = h + 'px';
          requestAnimationFrame(() => { list.style.height = '0px'; list.style.opacity = '0'; });
        } else {
          list.style.height = h + 'px';
          list.style.opacity = '1';
          list.addEventListener('transitionend', function te(ev) {
            if (ev.propertyName !== 'height') return;
            list.style.height = 'auto';
            list.removeEventListener('transitionend', te);
          });
        }
      });
    });

    $$('[data-open-exp]', host).forEach((a) => a.addEventListener('click', () => {
      const first = $('.acc-item');
      if (first && !first.classList.contains('open')) $('.acc-head', first).click();
    }));
  }

  function renderProjectCards() {
    const host = $('[data-project-cards]');
    if (!host) return;
    host.innerHTML = PROJECTS.map((g) => `
      <div class="section-heading row" data-reveal data-y="12"><span class="year-tag">${esc(g.year)}</span></div>
      <div class="proj-cards">
        ${g.items.map((p, i) => `
          <${p.url ? `a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer"` : 'div'} class="proj-card" data-reveal data-y="18" data-delay="${(i % 2) * 0.06}">
            <span class="blueprint"></span>
            <div class="proj-card-top">
              <h3>${esc(p.name)}${p.badge ? ` <span class="proj-badge ${p.badge === 'live' ? 'live' : ''}">${esc(p.badgeText)}</span>` : ''}</h3>
              ${p.url ? `<span class="proj-arrow">${ARROW}</span>` : ''}
            </div>
            <p>${esc(p.long)}</p>
            <ul>${p.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
            <div class="tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
          </${p.url ? 'a' : 'div'}>`).join('')}
      </div>`).join('');
  }

  /* ───────────────────────── Tech stack ───────────────────────── */

  function renderTech() {
    const grid = $('.tech-grid');
    if (!grid) return;
    grid.innerHTML = TECH.map((t, i) => {
      const ico = t.s
        ? `<img src="https://cdn.simpleicons.org/${t.s}/${t.mono ? '000000' : (t.ic || t.b.slice(1))}" alt="" width="16" height="16" loading="lazy" ${t.mono ? 'class="mono-ico"' : ''} />`
        : ICONS[t.i];
      return `<div data-reveal data-y="14" data-delay="${Math.min(i * 0.025, 0.5)}" data-cat="${esc(t.c)}"><div class="tech-pill" style="--brand:${t.b}" data-i="${i}">${ico}<span>${esc(t.n)}</span></div></div>`;
    }).join('');

    const notes = [523.25, 587.33, 659.25, 783.99, 880, 987.77, 1046.5];
    $$('.tech-pill', grid).forEach((p) => {
      p.addEventListener('pointerenter', () => Sound.blip(notes[(+p.dataset.i) % notes.length], 0.03, 0.12));
      p.addEventListener('click', () => Sound.blip(notes[(+p.dataset.i) % notes.length] / 2, 0.05, 0.18, 'triangle'));
    });

    // Filter dropdown
    const sel = $('[data-filter]');
    const btn = $('.select-btn', sel);
    const menu = $('.select-menu', sel);
    const cats = ['All', ...new Set(TECH.map((t) => t.c))];
    const count = (c) => (c === 'All' ? TECH.length : TECH.filter((t) => t.c === c).length);
    let current = 'All';
    menu.innerHTML = cats.map((c) => `<li role="option" data-c="${esc(c)}" aria-selected="${c === current}"><span>${esc(c)}</span><span class="mono">${count(c)}</span></li>`).join('');
    const apply = (c) => {
      current = c;
      $('.select-label', sel).textContent = c;
      $('.select-count', sel).textContent = count(c);
      $$('li', menu).forEach((li) => { li.classList.toggle('active-opt', li.dataset.c === c); li.setAttribute('aria-selected', String(li.dataset.c === c)); });
      let k = 0;
      $$('[data-cat]', grid).forEach((w) => {
        const show = c === 'All' || w.dataset.cat === c;
        w.style.display = show ? '' : 'none';
        if (show && !reduceMotion.matches) {
          w.animate([{ opacity: 0, transform: 'translateY(8px)', filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 380, delay: k++ * 22, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
        }
      });
    };
    apply('All');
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
      apply(li.dataset.c);
      close();
    });
    document.addEventListener('click', (e) => { if (!sel.contains(e.target)) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* ───────────────────────── Accordion ───────────────────────── */

  function initAccordion() {
    $$('.acc-item').forEach((item) => {
      const head = $('.acc-head', item);
      head.addEventListener('click', () => {
        Sound.click();
        const open = !item.classList.contains('open');
        item.classList.toggle('open', open);
        head.setAttribute('aria-expanded', String(open));
      });
    });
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
      const ok = document.execCommand('copy');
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
        toast('Email copied to clipboard');
        setTimeout(() => btn.classList.remove('copied'), 1800);
      });
    });
  }

  /* ───────────────────────── GitHub data ───────────────────────── */

  const ghCache = (key, ttlMs, fetcher) => {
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

  const ghProfile = () => ghCache('gh-profile', 36e5, async () => {
    const [u, repos] = await Promise.all([
      fetch(`https://api.github.com/users/${GH_USER}`).then((r) => { if (!r.ok) throw new Error('gh'); return r.json(); }),
      fetch(`https://api.github.com/users/${GH_USER}/repos?per_page=100`).then((r) => (r.ok ? r.json() : [])),
    ]);
    const stars = Array.isArray(repos) ? repos.reduce((a, r) => a + (r.stargazers_count || 0), 0) : null;
    return { name: u.name, login: u.login, avatar: u.avatar_url, bio: u.bio, followers: u.followers, following: u.following, repos: u.public_repos, stars };
  });

  function initGitHubNumbers() {
    ghProfile().then((p) => {
      if (p.stars != null && p.stars > 0) $$('[data-gh-stars]').forEach((el) => (el.textContent = p.stars));
      const reposEl = $('[data-gh="repos"]');
      if (reposEl && p.repos) reposEl.dataset.count = p.repos;
    }).catch(() => {});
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
          <p class="pv-bio">Building with React, Next.js & Node.js. CodeChef 3★ · 920+ DSA problems.</p>
          <div class="pv-stats"><span>Pune, India</span></div>
        </div>
      </div>`;
    const github = (p) => `
      <div class="pv-card">
        <div class="pv-cover gh"></div>
        <div class="pv-body">
          <img class="pv-avatar" src="${p && p.avatar ? esc(p.avatar) : 'profile.jpg'}" alt="" />
          <div class="pv-name">${esc((p && p.name) || 'Sumeet Kobarne')}</div>
          <div class="pv-handle">github.com/${GH_USER}</div>
          ${p && p.bio ? `<p class="pv-bio">${esc(p.bio)}</p>` : ''}
          <div class="pv-stats">
            <span><b>${p ? p.followers : '—'}</b> followers</span>
            <span><b>${p ? p.repos : 12}</b> repos</span>
            <span><b>${p && p.stars != null ? p.stars : 44}</b> stars</span>
          </div>
        </div>
      </div>`;
    const place = (el) => {
      const r = el.getBoundingClientRect();
      pv.style.left = r.left + r.width / 2 + 'px';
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

  function initActivity() {
    const host = $('[data-activity]');
    if (!host) return;
    const fail = () => {
      host.innerHTML = `<div class="activity-msg" role="status">GitHub activity is temporarily unavailable. Visit <a href="https://github.com/${GH_USER}" target="_blank" rel="noopener">my GitHub profile</a>.</div>`;
    };
    const getJSON = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error('activity'); return r.json(); });
    const load = () => ghCache('gh-activity', 36e5, () =>
      getJSON('/api/github-activity').catch(() => getJSON(`https://github-contributions-api.jogruber.de/v4/${GH_USER}?y=last`))
    );
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      load().then((data) => {
        const days = (data && data.contributions) || [];
        if (!days.length) return fail();
        renderCalendar(host, days, data.total ? Object.values(data.total)[0] : days.reduce((a, d) => a + d.count, 0));
      }).catch(fail);
    }, { rootMargin: '400px 0px' });
    io.observe(host);
  }

  function renderCalendar(host, days, total) {
    const first = new Date(days[0].date + 'T00:00:00');
    const pad = first.getDay();
    const cells = Array(pad).fill(null).concat(days);
    const weeks = Math.ceil(cells.length / 7);
    const months = [];
    let lastM = -1;
    for (let w = 0; w < weeks; w++) {
      const d = cells[w * 7] || cells[w * 7 + 6];
      if (!d) continue;
      const m = new Date(d.date + 'T00:00:00').getMonth();
      if (m !== lastM) {
        if (w < weeks - 2) months.push({ w, label: new Date(d.date + 'T00:00:00').toLocaleString('en', { month: 'short' }) });
        lastM = m;
      }
    }
    const fmt = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' });
    host.innerHTML = `
      <div class="cal-scroll">
        <div class="cal">
          <div class="cal-months" style="width:${weeks * 14 - 3}px">${months.map((m, i) => (i === 0 && m.w > 0 && months[1] && months[1].w - m.w < 3) ? '' : `<span style="left:${m.w * 14}px">${m.label}</span>`).join('')}</div>
          <div class="cal-grid">
            ${cells.map((d, i) => d
              ? `<span class="cal-cell" data-l="${d.level}" data-tip="${d.count} contribution${d.count === 1 ? '' : 's'} · ${fmt(d.date)}" style="transition-delay:${Math.floor(i / 7) * 12}ms"></span>`
              : '<span style="visibility:hidden"></span>').join('')}
          </div>
        </div>
      </div>
      <div class="cal-foot">
        <span><b>${Number(total).toLocaleString()}</b> contributions in the last year</span>
        <span class="legend"><span>Less</span><i style="background:var(--gh-0)"></i><i style="background:var(--gh-1)"></i><i style="background:var(--gh-2)"></i><i style="background:var(--gh-3)"></i><i style="background:var(--gh-4)"></i><span>More</span></span>
      </div>`;
    const cal = $('.cal', host);
    const io = new IntersectionObserver((e) => {
      if (!e[0].isIntersecting) return;
      cal.classList.add('is-in');
      setTimeout(() => $$('.cal-cell', cal).forEach((c) => (c.style.transitionDelay = '')), 1500);
      io.disconnect();
    }, { threshold: 0.3 });
    io.observe(cal);
    bindTips(host);
  }

  /* ───────────────────────── Tooltip ───────────────────────── */

  const tipEl = $('.tooltip');
  function bindTips(scope = document) {
    if (!tipEl || !finePointer.matches) return;
    $$('[data-tip]', scope).forEach((el) => {
      if (el._tip) return;
      el._tip = true;
      el.addEventListener('mouseenter', () => {
        tipEl.textContent = el.dataset.tip;
        const r = el.getBoundingClientRect();
        const below = r.top < 60;
        tipEl.style.left = Math.min(innerWidth - 80, Math.max(80, r.left + r.width / 2)) + 'px';
        tipEl.style.top = (below ? r.bottom + 8 : r.top - 30) + 'px';
        tipEl.classList.add('show');
      });
      el.addEventListener('mouseleave', () => tipEl.classList.remove('show'));
    });
  }

  /* ───────────────────────── Gutter dots spotlight ───────────────────────── */

  function initGutters() {
    const lits = $$('.dots-lit');
    if (!lits.length || !finePointer.matches) return;
    let raf = 0, mx = -999, my = -999;
    const update = () => {
      raf = 0;
      lits.forEach((el) => {
        const r = el.getBoundingClientRect();
        const near = mx > r.left - 140 && mx < r.right + 140;
        el.style.setProperty('--gx', mx - r.left + 'px');
        el.style.setProperty('--gy', my - r.top + 'px');
        el.style.setProperty('--lit', near ? 1 : 0);
      });
    };
    addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    document.addEventListener('pointerleave', () => lits.forEach((el) => el.style.setProperty('--lit', 0)));
  }

  /* ───────────────────────── Avatar follow pointer ───────────────────────── */

  function initFollowPointer() {
    const fp = $('.follow-pointer');
    if (!fp || !finePointer.matches) return;
    const label = $('.follow-label', fp);
    $$('[data-follow-label]').forEach((el) => {
      el.addEventListener('pointerenter', () => { label.textContent = el.dataset.followLabel; fp.classList.add('show'); Sound.hover(); });
      el.addEventListener('pointermove', (e) => { fp.style.transform = `translate(${e.clientX - 2}px, ${e.clientY - 2}px) scale(1)`; });
      el.addEventListener('pointerleave', () => { fp.classList.remove('show'); fp.style.transform += ' scale(.6)'; });
    });
  }

  /* ───────────────────────── Dither helpers ───────────────────────── */

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const hex = (h) => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
  const isDark = () => root.classList.contains('dark');
  const visible = (el, cb) => {
    const io = new IntersectionObserver((e) => cb(e[0].isIntersecting));
    io.observe(el);
    return io;
  };

  /* ───────────────────────── Banner (dithered landscape) ───────────────────────── */

  function initBanner() {
    const cv = $('.banner-canvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const SCALE = 3;
    let W = 0, H = 0, img = null, t0 = performance.now(), shown = true, raf = 0, last = 0;

    // 1-D value noise for ridgelines
    const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(rnd(i), rnd(i + 1), u); };
    const fbm = (x) => noise(x) * 0.6 + noise(x * 2.1) * 0.27 + noise(x * 4.3) * 0.13;

    const palettes = {
      light: { skyTop: hex('#a7c7f2'), skyBot: hex('#ffd9b8'), sun: hex('#fff3d6'), m: [hex('#9db2d6'), hex('#6f86b3'), hex('#3d4f7a')], mist: hex('#fbe7d6'), cloud: hex('#ffffff') },
      dark: { skyTop: hex('#04060f'), skyBot: hex('#1b2547'), sun: hex('#e8edf7'), m: [hex('#26335c'), hex('#18213f'), hex('#0b1025')], mist: hex('#24305a'), cloud: hex('#3a4a78') },
    };

    const resize = () => {
      const r = cv.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width / SCALE));
      H = Math.max(1, Math.round(r.height / SCALE));
      cv.width = W; cv.height = H;
      img = ctx.createImageData(W, H);
      draw(performance.now());
    };

    const LEVELS = 10;
    const q = (v, th) => { const s = v / 255 * (LEVELS - 1); const base = Math.floor(s); return ((s - base) > th ? base + 1 : base) / (LEVELS - 1) * 255; };

    function draw(now) {
      if (!img) return;
      const P = isDark() ? palettes.dark : palettes.light;
      const dark = isDark();
      const time = (now - t0) / 1000;
      const data = img.data;
      const sunX = W * 0.72, sunY = H * (dark ? 0.32 : 0.5), sunR = Math.max(6, H * 0.16);
      const ridges = [
        { base: 0.58, amp: 0.22, freq: 5 / W * 3, off: 10 },
        { base: 0.70, amp: 0.18, freq: 7 / W * 3, off: 40 },
        { base: 0.84, amp: 0.12, freq: 9 / W * 3, off: 90 },
      ];
      const ridgeY = ridges.map((r) => {
        const arr = new Float32Array(W);
        for (let x = 0; x < W; x++) arr[x] = H * (r.base - r.amp * fbm(x * r.freq + r.off));
        return arr;
      });
      const drift = time * 1.2;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const th = BAYER[(y & 3) * 4 + (x & 3)];
          let c = mix(P.skyTop, P.skyBot, Math.pow(y / H, 1.2));
          // sun / moon glow
          const dx = x - sunX, dy = (y - sunY) * 1.0;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < sunR) c = P.sun;
          else c = mix(c, P.sun, Math.max(0, 1 - (d - sunR) / (sunR * (dark ? 2.2 : 3.2))) * (dark ? 0.35 : 0.55));
          // stars
          if (dark && y < H * 0.6) {
            const s = rnd(x * 7.13 + y * 91.7);
            if (s > 0.993) c = mix(c, [255, 255, 255], 0.55 + 0.45 * Math.sin(time * 2 + s * 100));
          }
          // drifting clouds
          const cy = H * 0.26;
          const cn = fbm((x + drift) * 0.045) * fbm((x + drift) * 0.11 + 7);
          const band = Math.exp(-Math.pow((y - cy - (cn - 0.3) * H * 0.2) / (H * 0.07), 2));
          if (band * cn > 0.2) c = mix(c, P.cloud, Math.min(0.6, (band * cn - 0.2) * 2.4));
          // mountains back → front
          for (let k = 0; k < 3; k++) {
            if (y >= ridgeY[k][x]) {
              const depth = (y - ridgeY[k][x]) / H;
              c = mix(P.m[k], P.mist, Math.max(0, 0.35 - depth * 1.2) * (k === 0 ? 1 : 0.5));
            }
          }
          const i = (y * W + x) * 4;
          data[i] = q(c[0], th); data[i + 1] = q(c[1], th); data[i + 2] = q(c[2], th); data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    }

    const loop = (now) => {
      raf = 0;
      if (!shown || document.hidden || reduceMotion.matches) return;
      if (now - last > 110) { last = now; draw(now); }
      raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf && shown) raf = requestAnimationFrame(loop); };
    new ResizeObserver(resize).observe(cv);
    visible(cv, (v) => { shown = v; kick(); });
    document.addEventListener('visibilitychange', kick);
    document.addEventListener('themechange', () => draw(performance.now()));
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

    // procedural continents on a sphere
    const land = (lon, lat) => {
      const v = Math.sin(3 * lon + 1.3 * Math.sin(2 * lat)) * 0.55
        + Math.sin(5 * lat + 2 * lon + 0.7) * 0.35
        + Math.sin(7 * lon - 4 * lat) * 0.2
        + Math.sin(11 * lon + 9 * lat + 2) * 0.12;
      return v > 0.28;
    };
    const cloudF = (lon, lat) => Math.sin(9 * lon + 2.2 * Math.sin(13 * lat)) + 0.6 * Math.sin(23 * lat + 4 * lon) + 0.3 * Math.sin(31 * lon - 19 * lat);

    const draw = () => {
      if (!img) return;
      const d = img.data;
      d.fill(0);
      const R = 0.68 * W;
      const cy = H + Math.sqrt(Math.max(0, R * R - (W * W) / 4)) * 0.92;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const nx = (x - W / 2) / R, ny = (cy - y) / R;
          const r2 = nx * nx + ny * ny;
          if (r2 >= 1) {
            // atmosphere halo
            const edge = Math.sqrt(r2) - 1;
            if (edge < 0.035 && BAYER[(y & 3) * 4 + (x & 3)] < (1 - edge / 0.035) * 0.55) {
              const i = (y * W + x) * 4; d[i] = C[2][0]; d[i + 1] = C[2][1]; d[i + 2] = C[2][2]; d[i + 3] = 255;
            }
            continue;
          }
          const nz = Math.sqrt(1 - r2);
          const lat = Math.asin(0.66 * ny - 0.75 * nz);
          const lon = Math.atan2(nx, 0.75 * ny + 0.66 * nz) + rot;
          const isLand = land(lon, lat);
          const cl = cloudF(lon + rot * 0.4, lat);
          const light = Math.max(0, Math.min(1, 0.22 + 0.4 * nx + 0.06 * ny + 0.4 * nz));
          const th = BAYER[(y & 3) * 4 + (x & 3)];
          if (th > Math.min(1, 3.5 * nz) * Math.min(1, 0.5 + 0.75 * light)) continue;
          const v = Math.min(0.99, 0.8 * light + (isLand ? 0.14 : 0));
          let idx = Math.floor(3 * v + th);
          idx = cl > 1.45 && light > 0.55 ? 3 : isLand ? Math.min(2, Math.max(1, idx + 1)) : Math.min(1, idx);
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
      const frames = Array.from({ length: 97 }, (_, k) => {
        const a = (k / 96) * Math.PI * 2 - 0.8;
        const front = Math.cos(a);
        const sx = Math.sin(a) * Math.min(w, footer.clientWidth) * 0.34;
        const sy = h * (0.22 + 0.09 * Math.sin(a) - 0.15 * front);
        return { offset: k / 96, transform: `translate(-50%, -50%) translate(${sx}px, ${sy}px) rotate(${-18 + 14 * Math.sin(a)}deg) scale(${0.88 + 0.12 * front})`, opacity: front >= -0.15 ? 1 : 0 };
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
    visible(cv, (v) => { shown = v; sync(); });
    document.addEventListener('visibilitychange', sync);
    document.addEventListener('themechange', () => { C = colors(); draw(); });
  }

  /* ───────────────────────── Command palette ───────────────────────── */

  function initPalette() {
    const pal = $('.palette');
    if (!pal) return;
    const input = $('.palette-input', pal);
    const list = $('.palette-list', pal);
    const onHome = !!$('#home');
    const sec = (id) => (onHome ? '#' + id : 'index.html#' + id);
    const I = {
      hash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/></svg>',
      box: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>',
      link: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>',
      bolt: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
    };
    const ITEMS = [
      ...[['Home', 'home'], ['About', 'about'], ['Contact', 'contact'], ['Projects', 'projects'], ['Tech Stack', 'tech-stack'], ['Experience', 'experience'], ['Problem solving', 'stats'], ['GitHub Activity', 'github-activity']]
        .map(([l, id]) => ({ g: 'Sections', l, href: sec(id), ico: I.hash })),
      { g: 'Pages', l: 'All projects', href: 'projects.html', ico: I.box },
      ...PROJECTS.flatMap((g) => g.items).map((p) => ({ g: 'Projects', l: p.name, sub: p.desc, href: p.url || sec('experience'), ext: !!p.url, ico: I.box })),
      { g: 'Links', l: 'GitHub', sub: GH_USER, href: 'https://github.com/' + GH_USER, ext: true, ico: I.link },
      { g: 'Links', l: 'LinkedIn', sub: 'sumeet-kobarne', href: 'https://www.linkedin.com/in/sumeet-kobarne/', ext: true, ico: I.link },
      { g: 'Links', l: 'LeetCode', sub: 'sumeetdk', href: 'https://leetcode.com/sumeetdk', ext: true, ico: I.link },
      { g: 'Links', l: 'CodeChef', sub: '3★ · 1680', href: 'https://www.codechef.com/users/sumeetdk', ext: true, ico: I.link },
      { g: 'Links', l: 'GeeksforGeeks', sub: 'sumeetdk', href: 'https://www.geeksforgeeks.org/user/sumeetdk/', ext: true, ico: I.link },
      { g: 'Actions', l: 'Toggle theme', act: () => $('[data-theme-toggle]').click(), ico: I.bolt },
      { g: 'Actions', l: 'Copy email', sub: EMAIL, act: async () => { await copy(EMAIL); toast('Email copied to clipboard'); }, ico: I.bolt },
      { g: 'Actions', l: 'Open resume', sub: 'PDF', href: 'resume.pdf', ext: true, ico: I.bolt },
    ];
    let shown = [], active = 0, lastFocus = null;

    const render = () => {
      const qv = input.value.trim().toLowerCase();
      shown = ITEMS.filter((it) => !qv || (it.l + ' ' + (it.sub || '') + ' ' + it.g).toLowerCase().includes(qv));
      active = Math.min(active, Math.max(0, shown.length - 1));
      if (!shown.length) { list.innerHTML = '<li class="palette-empty">No results. Try “projects” or “github”.</li>'; return; }
      let g = '';
      list.innerHTML = shown.map((it, i) => {
        const head = it.g !== g ? `<li class="palette-group" role="presentation">${esc((g = it.g))}</li>` : '';
        return `${head}<li class="palette-item ${i === active ? 'active' : ''}" role="option" data-i="${i}" aria-selected="${i === active}"><span class="pi-ico">${it.ico}</span><span>${esc(it.l)}</span>${it.sub ? `<span class="pi-sub">${esc(it.sub)}</span>` : ''}</li>`;
      }).join('');
      const a = $('.palette-item.active', list);
      if (a) a.scrollIntoView({ block: 'nearest' });
    };
    const open = () => {
      lastFocus = document.activeElement;
      pal.hidden = false;
      input.value = ''; active = 0; render();
      requestAnimationFrame(() => input.focus());
      document.body.style.overflow = 'hidden';
    };
    const close = () => {
      pal.hidden = true;
      document.body.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    const run = (it) => {
      if (!it) return;
      close();
      if (it.act) return it.act();
      if (it.ext) window.open(it.href, '_blank', 'noopener');
      else location.href = it.href;
    };
    $$('[data-open-palette]').forEach((b) => b.addEventListener('click', () => { Sound.click(); open(); }));
    $$('[data-close-palette]', pal).forEach((b) => b.addEventListener('click', close));
    input.addEventListener('input', () => { active = 0; render(); });
    list.addEventListener('click', (e) => { const li = e.target.closest('.palette-item'); if (li) run(shown[+li.dataset.i]); });
    list.addEventListener('mousemove', (e) => {
      const li = e.target.closest('.palette-item');
      if (li && +li.dataset.i !== active) { active = +li.dataset.i; $$('.palette-item', list).forEach((x) => x.classList.toggle('active', +x.dataset.i === active)); }
    });
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? open() : close(); return; }
      if (pal.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % Math.max(1, shown.length); render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + shown.length) % Math.max(1, shown.length); render(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(shown[active]); }
      else if (e.key === 'Tab') { e.preventDefault(); input.focus(); }
    });
  }

  /* ───────────────────────── Footer clock ───────────────────────── */

  function initClock() {
    const el = $('[data-clock]');
    const yr = $('[data-year]');
    if (yr) yr.textContent = new Date().getFullYear();
    if (!el) return;
    const fmt = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true });
    const tick = () => (el.textContent = fmt.format(new Date()).toUpperCase());
    tick();
    setInterval(tick, 15000);
  }

  /* ───────────────────────── Boot ───────────────────────── */

  renderProjects();
  renderProjectCards();
  renderTech();
  $$('[data-reveal]').forEach(reveal);
  $$('[data-count]').forEach((el) => countIO.observe(el));
  initTheme();
  initAccordion();
  initCopy();
  initGitHubNumbers();
  initHoverPreview();
  initActivity();
  bindTips();
  initGutters();
  initFollowPointer();
  initBanner();
  initEarth();
  initPalette();
  initClock();
  $$('.pill-sm, .cta, .contact-card, .stat, .proj-link').forEach((el) => el.addEventListener('pointerenter', Sound.hover));
})();
