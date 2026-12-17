/* Scroll Gradient Reveal — vanilla port of the React component by Cycloto (https://cycloto.com).
   A pinned full-screen section: one solid colour, then a soft "hill" of gradient
   colour rises from the bottom as you scroll until the after colour fills the screen.
   WebGL with film grain; falls back to a plain colour fade without WebGL.

   Markup:
     <section data-scroll-reveal='{ ...options }'>
       <div data-sgr-before>…</div>   (optional text shown before the reveal)
       <div data-sgr-after>…</div>    (optional text shown once revealed)
     </section>
   Options mirror the React props. afterColor / gradient may also be given per
   theme as { light, dark }; the theme is read from <html class="dark">.
   afterContent: a selector for page content (e.g. "#main-content") that blurs in
   as the after state, the same way the after text does. */
(function () {
  'use strict';

  var MAX_COLORS = 8; // before + up to 6 gradient colours + after

  var DEFAULTS = {
    beforeColor: '#F7F3F0',
    gradient: ['#F1E3DC', '#D9A48C', '#B0603F', '#5E2A1B'],
    afterColor: '#120A07',
    scrollLength: 3,
    waveHeight: 0.6,
    waveWidth: 0.25,
    wavePosition: 0.5,
    softness: 0.38,
    grain: 4,
    smoothness: 0.12,
    beforePosition: 'center',
    afterPosition: 'center',
    fontSize: 56,
    tabletFontSize: 48,
    phoneFontSize: 34,
    label: 'Scroll gradient reveal'
  };

  function clamp01(v) { return Math.min(1, Math.max(0, v)); }
  function smooth(a, b, v) { var t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); }
  // The gradient uses the first 85% of the scroll; the last 15% holds on the after colour.
  function revealOf(raw) { return clamp01(raw / 0.85); }

  var colorCtx = null;
  function toRGB(input) {
    var str = String(input || '#000').trim();
    if (!colorCtx) colorCtx = document.createElement('canvas').getContext('2d');
    if (colorCtx) { colorCtx.fillStyle = '#000'; colorCtx.fillStyle = str; str = String(colorCtx.fillStyle); }
    if (str[0] === '#') {
      var n = parseInt(str.slice(1, 7), 16);
      return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
    }
    var nums = str.match(/[\d.]+/g);
    if (nums && nums.length >= 3) return [+nums[0] / 255, +nums[1] / 255, +nums[2] / 255];
    return [0, 0, 0];
  }

  /* ---------- WebGL ---------- */

  var VERT = 'attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }';
  var FRAG = [
    'precision highp float;',
    'uniform vec2 uRes;',
    'uniform float uP;',
    'uniform vec3 uCol[' + MAX_COLORS + '];',
    'uniform float uCount;',
    'uniform float uAmp;',
    'uniform float uWidth;',
    'uniform float uCenter;',
    'uniform float uBand;',
    'uniform float uGrain;',
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
    'vec3 lin(int j){',
    '  vec3 c = uCol[0];',
    '  for (int k = 0; k < ' + MAX_COLORS + '; k++) { if (k == j) c = uCol[k]; }',
    '  return c * c;',
    '}',
    // one continuous Catmull-Rom curve through every stop (in linear light):
    // no corners and no flat spots at the stops, so no visible seams
    'vec3 ramp(float t){',
    '  float n = uCount - 1.0;',
    '  float seg = clamp(t, 0.0, 1.0) * n;',
    '  float fi = min(floor(seg), n - 1.0);',
    '  float f = seg - fi;',
    '  int i = int(fi);',
    '  int last = int(n);',
    '  vec3 p0 = lin(i > 0 ? i - 1 : 0);',
    '  vec3 p1 = lin(i);',
    '  vec3 p2 = lin(i + 1);',
    '  vec3 p3 = lin(i + 2 < last ? i + 2 : last);',
    '  float f2 = f * f, f3 = f2 * f;',
    '  vec3 c = 0.5 * ((2.0 * p1) + (-p0 + p2) * f + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * f2 + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * f3);',
    '  return sqrt(clamp(c, 0.0, 1.0));',
    '}',
    'void main(){',
    '  vec2 uv = gl_FragCoord.xy / uRes;',
    '  float p = clamp(uP, 0.0, 1.0);',
    '  float g = clamp(p / 0.5, 0.0, 1.0);',
    '  float grow = 1.0 - (1.0 - g) * (1.0 - g);',
    '  float rise = p * p * (3.0 - 2.0 * p);',
    '  rise = pow(rise, 1.35);',
    '  float aspect = uRes.x / uRes.y;',
    '  float w = uWidth * clamp(1.6 / aspect, 1.0, 1.9);',
    '  float a = (uv.x - uCenter) / max(w, 0.01);',
    '  float bell = exp(-a * a);',
    '  float edge = rise * (1.0 + uBand + 0.02) + uAmp * grow * bell;',
    '  float t = clamp((edge - uv.y) / max(uBand, 0.001), 0.0, 1.0);',
    '  t = t * t * (3.0 - 2.0 * t);',
    '  vec3 col = ramp(t);',
    // triangular dither (always on) kills 8-bit banding; grain adds texture on top
    '  vec2 sd = gl_FragCoord.xy + fract(uP * 97.0);',
    '  float tri = hash(sd) + hash(sd + 17.31) - 1.0;',
    '  col += tri * ((1.5 + uGrain) / 255.0);',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  function compile(gl, type, src) {
    var sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { gl.deleteShader(sh); return null; }
    return sh;
  }

  function freeGL(gl, p) {
    if (gl.isContextLost()) return;
    gl.useProgram(null);
    if (p.prog) {
      if (p.vs) gl.detachShader(p.prog, p.vs);
      if (p.fs) gl.detachShader(p.prog, p.fs);
      gl.deleteProgram(p.prog);
    }
    if (p.vs) gl.deleteShader(p.vs);
    if (p.fs) gl.deleteShader(p.fs);
    if (p.buf) gl.deleteBuffer(p.buf);
  }

  function initGL(canvas) {
    var gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false });
    if (!gl) return null;
    var vs = compile(gl, gl.VERTEX_SHADER, VERT);
    var fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    var prog = vs && fs ? gl.createProgram() : null;
    if (!vs || !fs || !prog) { freeGL(gl, { vs: vs, fs: fs, prog: prog }); return null; }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { freeGL(gl, { vs: vs, fs: fs, prog: prog }); return null; }
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    if (!buf) { freeGL(gl, { vs: vs, fs: fs, prog: prog }); return null; }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var u = {};
    ['uRes', 'uP', 'uCol', 'uCount', 'uAmp', 'uWidth', 'uCenter', 'uBand', 'uGrain'].forEach(function (n) {
      u[n] = gl.getUniformLocation(prog, n);
    });
    return { gl: gl, prog: prog, vs: vs, fs: fs, buf: buf, u: u };
  }

  // Where a text block sits, and the base transform that centres it.
  function placement(pos) {
    var isCenter = pos === 'center';
    var isTop = pos.indexOf('top') === 0;
    var midX = isCenter || /center$/.test(pos);
    var pad = 'clamp(20px, 3.5vw, 48px)';
    return {
      style: {
        left: midX ? '50%' : pad,
        right: midX ? 'auto' : pad,
        top: isCenter ? '50%' : isTop ? pad : 'auto',
        bottom: !isCenter && !isTop ? pad : 'auto',
        textAlign: midX ? 'center' : 'left',
        maxWidth: midX ? '90%' : '',
        width: midX ? 'max-content' : ''
      },
      base: 'translate(' + (midX ? '-50%' : '0') + ', ' + (isCenter ? '-50%' : '0') + ')'
    };
  }

  function themed(v) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      return document.documentElement.classList.contains('dark') ? (v.dark || v.light) : (v.light || v.dark);
    }
    return v;
  }

  function mount(section) {
    var opts = {};
    try { opts = JSON.parse(section.getAttribute('data-scroll-reveal') || '{}'); } catch (e) {}
    var o = {};
    Object.keys(DEFAULTS).forEach(function (k) { o[k] = DEFAULTS[k]; });
    Object.keys(opts).forEach(function (k) { o[k] = opts[k]; });

    var beforeEl = section.querySelector('[data-sgr-before]');
    var afterEl = section.querySelector('[data-sgr-after]');

    // Build: section > track (scrollLength screens tall) > sticky stage > canvas + fade + text.
    section.classList.add('sgr');
    if (!section.hasAttribute('aria-label')) section.setAttribute('aria-label', o.label);
    var track = document.createElement('div');
    track.className = 'sgr-track';
    track.style.height = Math.max(1.5, o.scrollLength) * 100 + 'vh';
    var stage = document.createElement('div');
    stage.className = 'sgr-stage';
    var canvas = document.createElement('canvas');
    canvas.className = 'sgr-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    var fade = document.createElement('div');
    fade.className = 'sgr-fade';
    fade.setAttribute('aria-hidden', 'true');
    stage.appendChild(canvas);
    stage.appendChild(fade);
    track.appendChild(stage);

    var before = placement(o.beforePosition);
    var after = placement(o.afterPosition);
    [[beforeEl, before, 1], [afterEl, after, 0]].forEach(function (t) {
      if (!t[0]) return;
      t[0].classList.add('sgr-text');
      Object.keys(t[1].style).forEach(function (k) { t[0].style[k] = t[1].style[k]; });
      t[0].style.transform = t[1].base;
      t[0].style.opacity = String(t[2]);
      stage.appendChild(t[0]);
    });
    section.appendChild(track);

    var colorList, colorKey, colorsFor = '', colors = new Float32Array(MAX_COLORS * 3);
    function readColors() {
      var grad = (themed(o.gradient) || []).filter(Boolean).slice(0, MAX_COLORS - 2);
      var bc = themed(o.beforeColor), ac = themed(o.afterColor);
      colorList = [bc].concat(grad, [ac]);
      colorKey = colorList.join('|');
      stage.style.background = bc;
      fade.style.background = ac;
    }
    readColors();

    var gl = initGL(canvas);
    function setNoGL() { canvas.style.display = 'none'; fade.style.display = 'block'; }
    if (!gl) setNoGL();

    var shown = 0, target = 0, raf = 0, visible = true;
    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

    function draw() {
      var reveal = revealOf(shown);
      if (!gl) { fade.style.opacity = String(reveal); return; }
      if (colorsFor !== colorKey) {
        colors = new Float32Array(MAX_COLORS * 3);
        colorList.forEach(function (c, i) { colors.set(toRGB(c), i * 3); });
        colorsFor = colorKey;
      }
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      var h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      var c = gl.gl, u = gl.u;
      c.viewport(0, 0, w, h);
      c.uniform2f(u.uRes, w, h);
      c.uniform1f(u.uP, reveal);
      c.uniform3fv(u.uCol, colors);
      c.uniform1f(u.uCount, colorList.length);
      c.uniform1f(u.uAmp, o.waveHeight);
      c.uniform1f(u.uWidth, o.waveWidth);
      c.uniform1f(u.uCenter, o.wavePosition);
      c.uniform1f(u.uBand, Math.max(0.02, o.softness));
      c.uniform1f(u.uGrain, +themed(o.grain) || 0);
      c.drawArrays(c.TRIANGLES, 0, 3);
    }

    function place(el, base, opacity, shift, blur) {
      if (!el) return;
      el.style.opacity = String(opacity);
      el.style.transform = base + ' translateY(' + shift + 'px)';
      el.style.filter = blur > 0.05 ? 'blur(' + blur + 'px)' : 'none';
    }
    // Optional page content that "becomes" the after state: it overlaps the last
    // pinned screen, is held in place while the stage is pinned, and blurs in
    // exactly like the after text. Once the stage unpins it scrolls normally.
    var content = o.afterContent ? document.querySelector(o.afterContent) : null;
    if (content) content.classList.add('sgr-after-content');
    function overlap() {
      if (content) section.style.marginBottom = -stage.offsetHeight + 'px';
    }
    function moveContent(inn) {
      if (!content) return;
      // how far below the viewport top the content's layout box currently sits
      var hold = Math.max(0, track.getBoundingClientRect().bottom - stage.offsetHeight);
      var shift = (1 - inn) * 24;
      var blur = (1 - inn) * 6;
      content.style.opacity = String(inn);
      content.style.transform = hold > 0 || shift > 0.05 ? 'translateY(' + (shift - hold) + 'px)' : '';
      content.style.filter = blur > 0.05 ? 'blur(' + blur + 'px)' : '';
      content.style.pointerEvents = inn > 0.98 ? '' : 'none';
      // during the final hold, fade the flat stage away so the page's own
      // background takes over without a seam when the stage unpins
      stage.style.opacity = String(1 - smooth(0.86, 1, shown));
    }

    function moveText() {
      var reveal = revealOf(shown);
      var out = smooth(0.12, 0.45, reveal);
      var inn = smooth(0.78, 1.0, reveal);
      place(beforeEl, before.base, 1 - out, -out * 24, out * 6);
      place(afterEl, after.base, inn, (1 - inn) * 24, (1 - inn) * 6);
      moveContent(inn);
      // flag the intro as on screen so fixed chrome (logo, dock) can invert to match it
      var onIntro = out < 0.5;
      if (onIntro !== document.documentElement.classList.contains('intro-on')) document.documentElement.classList.toggle('intro-on', onIntro);
    }

    function setFontSize() {
      var width = stage.getBoundingClientRect().width || 1200;
      var size = width >= 1200 ? o.fontSize : width >= 810 ? o.tabletFontSize : o.phoneFontSize;
      stage.style.setProperty('--sgr-size', size + 'px');
    }

    function read() {
      var rect = track.getBoundingClientRect();
      var total = rect.height - stage.offsetHeight;
      target = total > 0 ? clamp01(-rect.top / total) : 0;
    }
    function tick() {
      raf = 0;
      var k = mq && mq.matches ? 1 : 1 - clamp01(o.smoothness) * 0.9;
      var diff = target - shown;
      shown = Math.abs(diff) < 0.0005 ? target : shown + diff * k;
      draw();
      moveText();
      if (shown !== target) raf = requestAnimationFrame(tick);
    }
    function kick() {
      if (!visible) return;
      read();
      if (!raf) raf = requestAnimationFrame(tick);
    }

    if (typeof IntersectionObserver !== 'undefined') {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) kick();
        else { read(); shown = target; draw(); moveText(); } // settle after a jump (e.g. anchor links)
      }).observe(track);
    }
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(function () { setFontSize(); overlap(); draw(); kick(); }).observe(stage);
    }
    // Re-colour when the site theme flips.
    new MutationObserver(function () { readColors(); draw(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); gl = null; setNoGL(); draw(); });
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);

    setFontSize();
    overlap();
    read();
    shown = target;
    tick();
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-scroll-reveal]'), mount);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
