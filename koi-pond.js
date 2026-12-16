/* ==========================================================================
   Koi Pond by Louis Studios (MIT) — https://21st.dev/@louisstudios/components/koi-pond
   Vanilla port of the React component: the render loop, shader, koi, scenery and
   2D fallback are unchanged; React state/refs became plain closures.

   Usage:  <div data-koi-pond='{"count":5,"demo":true}'></div>
           or  KoiPond.mount(el, options)  →  { destroy, drop }
   Options mirror the React props (count, colors, tint, light, pad, petals, speed,
   interactive, demo, seed, loop, feather, radius, plants, maxDpr, paused, label,
   onRipple). A `dark` object in data-koi-pond overrides options in dark theme.
   ========================================================================== */
(function () {
  'use strict';

  var TAU = Math.PI * 2;
  var N_SPINE = 10;
  var MAX_RIP = 12;
  var MAX_BEND = 8;
  var WIDTHS = [0.46, 0.84, 1.0, 1.0, 0.92, 0.78, 0.6, 0.42, 0.27, 0.16];
  var RATES = [0.55, -0.4, 0.24, -0.2, 0.3];

  var DEFAULTS = {
    count: 5,
    colors: ['#f6f1e7', '#f07a1e', '#d9391f', '#f4b63c', '#26262b'],
    tint: '#33592f',
    light: '#f1ffd9',
    pad: '#6fae5c',
    petals: ['#ffffff', '#f7bfd6', '#cdbdf2'],
    speed: 1,
    interactive: true,
    demo: false,
    seed: 7,
    loop: 40,
    feather: 18,
    radius: 36,
    plants: true,
    maxDpr: 1.5,
    paused: false,
    label: 'Koi pond',
    onRipple: null
  };

  /* Water sound for a tap on the pond: a soft rising bubble "bloop", a muffled splash and
     sometimes a smaller second bubble. Synthesised, no files. Panned to where the tap
     landed. Silent when the site is muted (localStorage "sound" = "off") or under
     reduced motion. */
  var PondSound = (function () {
    var ctx = null, out = null, last = 0;
    function allowed() {
      try { if (localStorage.getItem('sound') === 'off') return false; } catch (e) {}
      return !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
    function ensure() {
      if (!ctx) {
        try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; }
        out = ctx.createBiquadFilter();            // keep the whole thing round, nothing sharp
        out.type = 'lowpass'; out.frequency.value = 2400; out.Q.value = 0.4;
        out.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    function bubble(t, f0, rise, dur, vol, dest) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f0 * rise, t + dur * 0.7);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(dest);
      o.start(t); o.stop(t + dur + 0.03);
    }
    function splash(t, vol, dest) {
      var len = Math.floor(ctx.sampleRate * 0.16);
      var b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0), lp = 0;
      for (var i = 0; i < len; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.25; d[i] = lp * Math.pow(1 - i / len, 3); }
      var src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = b;
      bp.type = 'bandpass'; bp.frequency.value = 900 + Math.random() * 400; bp.Q.value = 0.9;
      g.gain.value = vol;
      src.connect(bp); bp.connect(g); g.connect(dest);
      src.start(t);
    }
    return {
      // x: 0–1 across the pond, strength: 0–1
      plop: function (x, strength) {
        if (!allowed() || !ensure()) return;
        var t = ctx.currentTime;
        if (t - last < 0.05) return;               // rapid taps don't stack into a buzz
        last = t;
        var s = strength == null ? 1 : strength;
        var dest = out;
        if (ctx.createStereoPanner) {
          var pan = ctx.createStereoPanner();
          pan.pan.value = Math.max(-0.6, Math.min(0.6, (x - 0.5) * 1.2));
          pan.connect(out);
          dest = pan;
        }
        var f0 = 380 + Math.random() * 220;
        bubble(t, f0, 2.1 + Math.random() * 0.5, 0.17, 0.11 * s, dest);
        splash(t, 0.05 * s, dest);
        if (Math.random() < 0.55) bubble(t + 0.06 + Math.random() * 0.05, f0 * (1.5 + Math.random() * 0.4), 1.8, 0.09, 0.04 * s, dest);
      }
    };
  })();

  function mulberry(seed) {
    var a = (seed | 0) + 0x6d2b79f5;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var probe = null;
  function toRgb(c, fallback) {
    try {
      if (!probe) {
        var cv = document.createElement('canvas');
        cv.width = cv.height = 1;
        probe = cv.getContext('2d', { willReadFrequently: true });
      }
      if (!probe) return fallback;
      probe.clearRect(0, 0, 1, 1);
      probe.fillStyle = 'rgba(1,2,3,0.5)';
      probe.fillStyle = c;
      if (probe.fillStyle === 'rgba(1, 2, 3, 0.5)') return fallback;
      probe.fillRect(0, 0, 1, 1);
      var d = probe.getImageData(0, 0, 1, 1).data;
      if (d[3] === 0) return fallback;
      return [d[0] / 255, d[1] / 255, d[2] / 255];
    } catch (e) {
      return fallback;
    }
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mixRgb(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function css(c, a) {
    if (a === undefined) a = 1;
    return 'rgba(' + Math.round(clamp(c[0], 0, 1) * 255) + ',' + Math.round(clamp(c[1], 0, 1) * 255) + ',' + Math.round(clamp(c[2], 0, 1) * 255) + ',' + a + ')';
  }
  var BLACK = [0, 0, 0];
  var WHITE = [1, 1, 1];

  var VERT = 'attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }';
  var FRAG = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'uniform vec2 uRes;',
    'uniform float uDpr;',
    'uniform float uU;',
    'uniform float uFeather;',
    'uniform float uRadius;',
    'uniform float uCell;',
    'uniform float uPh[5];',
    'uniform float uDrift;',
    'uniform vec4 uRip[' + MAX_RIP + '];',
    'uniform vec3 uBend[' + MAX_BEND + '];',
    'uniform vec3 uTint;',
    'uniform vec3 uLight;',
    'uniform sampler2D uUnder;',
    'uniform sampler2D uTop;',
    'const float TAU = 6.28318530718;',
    'vec2 hash2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }',
    'float cells(vec2 q, float ph) {',
    '  vec2 n = floor(q); vec2 f = fract(q);',
    '  float f1 = 8.0; float f2 = 8.0;',
    '  for (int j = -1; j <= 1; j++) {',
    '    for (int i = -1; i <= 1; i++) {',
    '      vec2 g = vec2(float(i), float(j));',
    '      vec2 o = 0.5 + 0.4 * sin(ph + TAU * hash2(n + g));',
    '      float d = length(g + o - f);',
    '      if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) { f2 = d; }',
    '    }',
    '  }',
    '  return f2 - f1;',
    '}',
    'float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float vnoise(vec2 p) {',
    '  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);',
    '}',
    'float sdBox(vec2 p, vec2 b, float r) {',
    '  vec2 q = abs(p) - b + r;',
    '  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;',
    '}',
    'void main() {',
    '  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;',
    '  vec2 disp = vec2(0.0);',
    '  float glint = 0.0;',
    '  for (int k = 0; k < ' + MAX_RIP + '; k++) {',
    '    vec4 r = uRip[k];',
    '    if (r.z >= 0.0) {',
    '      vec2 dv = p - r.xy;',
    '      float d = length(dv) + 0.001;',
    '      float x = d - r.z * uU * 135.0;',
    '      float w = uU * (20.0 + r.z * 16.0);',
    '      float env = exp(-x * x / (w * w));',
    '      float amp = r.w * exp(-r.z * 1.15) * smoothstep(0.0, 0.12, r.z);',
    '      float ph = x * 0.36 / uU;',
    '      disp += dv / d * sin(ph) * env * amp;',
    '      glint += cos(ph) * env * amp;',
    '    }',
    '  }',
    '  vec2 bend = vec2(0.0);',
    '  for (int k = 0; k < ' + MAX_BEND + '; k++) {',
    '    vec3 f = uBend[k];',
    '    vec2 dv = p - f.xy;',
    '    float rr = uU * 46.0;',
    '    bend += dv * exp(-dot(dv, dv) / (rr * rr)) * f.z;',
    '  }',
    '  vec2 sway = vec2(sin(p.y * 0.021 / uU + uDrift), cos(p.x * 0.019 / uU - uDrift)) * 1.6 * uU;',
    '  vec2 uvU = (p + disp * 8.0 * uU + sway) / uRes;',
    '  vec3 under = texture2D(uUnder, uvU).rgb;',
    '  vec2 cp = (p + disp * 14.0 * uU + bend) / uCell;',
    '  vec2 orbit = vec2(cos(uDrift), sin(uDrift)) * 0.7;',
    '  cp += 0.2 * vec2(sin(cp.y * 1.3 + uDrift), sin(cp.x * 1.1 - uDrift));',
    '  cp += 0.46 * (vec2(vnoise(cp * 1.9 + orbit), vnoise(cp * 1.9 + 7.3 - orbit)) - 0.5);',
    '  cp += 0.05 * (vec2(vnoise(cp * 5.1 - orbit), vnoise(cp * 5.1 + 3.1 + orbit)) - 0.5);',
    '  float e1 = cells(cp, uPh[0]);',
    '  float e2 = cells(cp * 0.61 + vec2(3.7, 1.9), uPh[1]);',
    '  float v1 = smoothstep(0.22, 0.75, vnoise(cp * 1.1 + orbit * 0.6 + 4.0));',
    '  float v2 = smoothstep(0.25, 0.8, vnoise(cp * 0.8 - orbit * 0.6 + 9.0));',
    '  float lines = exp(-e1 * e1 * 150.0) * (0.3 + 0.62 * v1) + exp(-e2 * e2 * 300.0) * (0.18 + 0.5 * v2);',
    '  float glow = exp(-e1 * e1 * 11.0) * (0.4 + 0.45 * v1) + exp(-e2 * e2 * 18.0) * (0.22 + 0.35 * v2);',
    '  vec3 col = mix(under, uTint, 0.1);',
    '  col *= 0.8 + 0.7 * glow;',
    '  col += uLight * (lines * 0.47 + glow * glow * 0.08);',
    '  col += uLight * glint * 0.2;',
    '  col *= 1.0 + glint * 0.25;',
    '  col = min(col, max(under * 1.05, vec3(0.9)));',
    '  vec4 top = texture2D(uTop, (p + disp * 3.0 * uU + sway * 0.6) / uRes);',
    '  col = col * (1.0 - top.a) + top.rgb * (1.0 + lines * 0.12);',
    '  float f = max(uFeather, 0.001);',
    '  float e = -sdBox(p - uRes * 0.5, uRes * 0.5, min(uRadius, min(uRes.x, uRes.y) * 0.5));',
    '  float n = vnoise(p * 0.05 / uU) * 0.65 + vnoise(p * 0.13 / uU) * 0.35;',
    '  float a = uFeather > 0.0 ? smoothstep(0.15 * f, 1.45 * f, e + (n - 0.5) * 0.3 * f) : step(0.0, e);',
    '  col = mix(col, mix(uTint, uLight, 0.62), (1.0 - smoothstep(0.0, 3.2 * f, e)) * 0.45 * step(0.001, uFeather));',
    '  col = clamp(col, 0.0, 1.0);',
    '  gl_FragColor = vec4(col * a, a);',
    '}'
  ].join('\n');

  function mount(root, options) {
    var o = {};
    var k;
    for (k in DEFAULTS) o[k] = DEFAULTS[k];
    for (k in options || {}) if (options[k] !== undefined) o[k] = options[k];

    var count = o.count, colors = o.colors, tint = o.tint, light = o.light, pad = o.pad, petals = o.petals;
    var seed = o.seed, loop = o.loop, feather = o.feather, radius = o.radius, plants = o.plants, maxDpr = o.maxDpr;
    // Mutable at runtime through the returned handle.
    var live = { speed: o.speed, interactive: o.interactive, demo: o.demo, paused: o.paused, onRipple: o.onRipple };
    var disposed = false;

    // DOM: canvas, focus ring and keyboard marker (as rendered by the React version).
    root.classList.add('koi-pond');
    root.setAttribute('role', 'img');
    root.setAttribute('aria-label', o.label);
    if (live.interactive) {
      root.setAttribute('aria-roledescription', 'interactive pond');
      root.setAttribute('aria-keyshortcuts', 'Enter Space');
      root.tabIndex = 0;
    }
    var rs = root.style;
    if (getComputedStyle(root).position === 'static') rs.position = 'relative';
    rs.overflow = 'hidden';
    rs.outline = 'none';
    rs.touchAction = 'pan-y';
    rs.webkitTapHighlightColor = 'transparent';
    if (live.interactive) rs.cursor = 'pointer';

    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    var inset = Math.max(4, feather * 0.9);
    var ring = document.createElement('div');
    ring.setAttribute('aria-hidden', 'true');
    ring.style.cssText = 'position:absolute;inset:' + inset + 'px;border-radius:' + Math.max(0, radius - inset * 0.5) + 'px;' +
      'box-shadow:0 0 0 2px rgba(255,255,255,0.92),0 0 0 4px rgba(12,40,20,0.55);opacity:0;transition:opacity 160ms ease;pointer-events:none';
    var mark = document.createElement('div');
    mark.setAttribute('aria-hidden', 'true');
    mark.style.cssText = 'position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;' +
      'border:2px solid rgba(255,255,255,0.9);box-shadow:0 0 0 1.5px rgba(12,40,20,0.5),inset 0 0 0 1.5px rgba(12,40,20,0.35);' +
      'box-sizing:border-box;opacity:0;transform:scale(0.6);pointer-events:none;' +
      'transition:opacity 160ms ease,transform 260ms cubic-bezier(0.3,1.5,0.5,1),left 220ms cubic-bezier(0.3,1.3,0.5,1),top 220ms cubic-bezier(0.3,1.3,0.5,1)';
    root.insertBefore(mark, root.firstChild);
    root.insertBefore(ring, root.firstChild);
    root.insertBefore(canvas, root.firstChild);
    var keyPt = { x: 0.5, y: 0.5 };

    var mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
    var reduced = !!mq && mq.matches;
    var onMq = function () { reduced = !!mq && mq.matches; };
    if (mq && mq.addEventListener) mq.addEventListener('change', onMq);

    // Colours, all derived from the options.
    var tintC = toRgb(tint, [0.114, 0.353, 0.169]);
    var lightC = toRgb(light, [0.945, 1, 0.851]);
    var padC = toRgb(pad, [0.435, 0.682, 0.361]);
    var koiC = (colors.length ? colors : ['#f6f1e7']).map(function (c) { return toRgb(c, [0.96, 0.94, 0.9]); });
    var petalC = (petals.length ? petals : ['#ffffff']).map(function (c) { return toRgb(c, [1, 1, 1]); });
    var pollenColor = '#f4d640';
    var stoneColors = ['#3f4a44', '#1c2620', '#5a5a2a'];
    var weedColor = '#b9d94c';
    var koi = function (i) { return koiC[i % koiC.length]; };

    var P = Math.max(4, loop);
    var count_ = Math.round(clamp(count, 0, 12));
    var W = 0, H = 0, U = 1, dpr = 1;

    // Layers.
    var under = document.createElement('canvas');
    var bed = document.createElement('canvas');
    var top = document.createElement('canvas');
    var uctx = under.getContext('2d');
    var gl = null, ctx2 = null, prog = null, texU = null, texT = null, loc = {};
    var maskC = null, cauC = null, cauData = null;

    function initGL() {
      try {
        gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: 'low-power' });
        if (!gl) return false;
        var mk = function (type, src) {
          var s = gl.createShader(type);
          gl.shaderSource(s, src);
          gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
          return s;
        };
        prog = gl.createProgram();
        gl.attachShader(prog, mk(gl.VERTEX_SHADER, VERT));
        gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
        gl.useProgram(prog);
        var buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        var ap = gl.getAttribLocation(prog, 'aPos');
        gl.enableVertexAttribArray(ap);
        gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
        loc = {};
        ['uRes', 'uDpr', 'uU', 'uFeather', 'uRadius', 'uCell', 'uPh', 'uDrift', 'uRip', 'uBend', 'uTint', 'uLight', 'uUnder', 'uTop']
          .forEach(function (n) { loc[n] = gl.getUniformLocation(prog, n); });
        var tex = function (unit) {
          var t = gl.createTexture();
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          return t;
        };
        texU = tex(0);
        texT = tex(1);
        gl.uniform1i(loc.uUnder, 0);
        gl.uniform1i(loc.uTop, 1);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
        gl.disable(gl.BLEND);
        return true;
      } catch (e) {
        gl = null;
        return false;
      }
    }
    var forced2d = window.__koiPond2d === true;
    var useGL = !forced2d && initGL();
    if (!useGL) ctx2 = canvas.getContext('2d');
    var topDirty = true;

    var onLost = function (e) { e.preventDefault(); useGL = false; };
    var onRestored = function () { useGL = initGL(); topDirty = true; kick(); };
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    // Fish.
    var rnd = mulberry(seed * 9973 + 11);
    var kinds = [0, 1, 3, 2, 4, 0, 1, 3, 4, 2, 0, 1];
    var fish = [];
    for (var fi = 0; fi < count_; fi++) {
      var kind = kinds[(fi + (seed % 5 + 5)) % kinds.length];
      var m1 = Math.max(1, Math.round(P / (13 + rnd() * 9))) * (rnd() < 0.5 ? -1 : 1);
      var m2 = Math.max(1, Math.abs(m1)) * (rnd() < 0.5 ? 2 : 3) * (rnd() < 0.5 ? -1 : 1);
      var patches = [];
      var base = 0, fin = 0;
      var blob = function (c, n, from, to, big) {
        for (var q = 0; q < n; q++) patches.push({ i: Math.round(from + (to - from) * ((q + rnd() * 0.8) / n)), off: (rnd() - 0.5) * 1.5, r: big * (0.7 + rnd() * 0.6), c: c, sx: 1 + rnd() * 0.8 });
      };
      if (kind === 0) { base = 0; fin = 0; blob(2, 4, 0, 8, 0.085); }
      else if (kind === 1) { base = 1; fin = 1; blob(0, 3, 1, 8, 0.07); }
      else if (kind === 2) { base = 3; fin = 3; blob(1, 1, 3, 6, 0.04); }
      else if (kind === 3) { base = 0; fin = 0; blob(1, 3, 0, 7, 0.08); blob(4, 3, 2, 8, 0.035); }
      else { base = 2; fin = 0; blob(0, 2, 0, 2, 0.06); blob(0, 2, 5, 8, 0.05); }
      fish.push({
        x: 0, y: 0, a: rnd() * TAU, v: 0, sp: new Float32Array(N_SPINE * 2),
        size: 0.86 + rnd() * 0.3, kind: kind, ph: rnd() * TAU,
        cx: 0.5 + (rnd() - 0.5) * 0.12, cy: 0.5 + (rnd() - 0.5) * 0.12,
        ax: 0.2 + rnd() * 0.14, ay: 0.17 + rnd() * 0.13, bx: 0.03 + rnd() * 0.06, by: 0.03 + rnd() * 0.06,
        m1: m1, m2: m2, p1: rnd() * TAU, p2: rnd() * TAU, p3: rnd() * TAU, p4: rnd() * TAU,
        fear: 0, away: 0, ox: Math.cos(fi * 2.4) * (18 + fi * 7), oy: Math.sin(fi * 2.4) * (18 + fi * 7),
        patches: patches, base: base, fin: fin
      });
    }
    function homeOf(f, t) {
      var th = (TAU * t) / P;
      return [
        (f.cx + f.ax * Math.sin(f.m1 * th + f.p1) + f.bx * Math.sin(f.m2 * th + f.p2)) * W,
        (f.cy + f.ay * Math.cos(f.m1 * th + f.p3) + f.by * Math.cos(f.m2 * th + f.p4)) * H
      ];
    }
    function LEN(f) { return 136 * U * f.size; }
    var seated = false;
    // Loop closure: after a few untouched loops the pose at the loop start is kept, and the koi are eased
    // back onto it over the last second of each loop, so the idle pond repeats exactly.
    var startPose = null;
    var poseLoop = -1;
    var touched = true;
    var POSE = 5 + N_SPINE * 2;
    function savePose() {
      return fish.map(function (f) { var p = new Float32Array(POSE); p[0] = f.x; p[1] = f.y; p[2] = f.a; p[3] = f.v; p.set(f.sp, 5); return p; });
    }
    function easePose(w) {
      if (!startPose) return;
      fish.forEach(function (f, i) {
        var p = startPose[i];
        f.x += (p[0] - f.x) * w; f.y += (p[1] - f.y) * w;
        f.a += Math.atan2(Math.sin(p[2] - f.a), Math.cos(p[2] - f.a)) * w;
        f.v += (p[3] - f.v) * w;
        for (var q = 0; q < N_SPINE * 2; q++) f.sp[q] += (p[5 + q] - f.sp[q]) * w;
        if (w >= 1) f.fear = 0;
      });
    }
    function seat(t) {
      fish.forEach(function (f) {
        var h = homeOf(f, t), nx_ = homeOf(f, t + 0.3);
        f.x = h[0]; f.y = h[1]; f.a = Math.atan2(nx_[1] - h[1], nx_[0] - h[0]); f.v = 30 * U;
        var seg = (LEN(f) * 0.78) / (N_SPINE - 1);
        for (var i = 0; i < N_SPINE; i++) { f.sp[i * 2] = f.x - Math.cos(f.a) * seg * i; f.sp[i * 2 + 1] = f.y - Math.sin(f.a) * seg * i; }
      });
      seated = true;
    }

    // Ripples.
    var ripples = [];
    var T = 0; // pond time in seconds
    function drop(x, y, s, user) {
      if (ripples.length >= MAX_RIP) {
        var o_ = 0;
        for (var i = 1; i < ripples.length; i++) if (ripples[i].s * Math.exp(-(T - ripples[i].t)) < ripples[o_].s * Math.exp(-(T - ripples[o_].t))) o_ = i;
        ripples.splice(o_, 1);
      }
      ripples.push({ x: x, y: y, t: T, s: s });
      if (s >= 0.8) {
        fish.forEach(function (f, i) {
          var dx = f.x - x, dy = f.y - y;
          var d = Math.hypot(dx, dy);
          if (d < 190 * U) { f.fear = 0.9 + 0.5 * (1 - d / (190 * U)); f.away = Math.atan2(dy, dx) + Math.sin(i * 7.3) * 0.5; }
        });
      }
      if (user) { touched = true; PondSound.plop(W > 0 ? clamp(x / W, 0, 1) : 0.5, Math.min(1, s)); }
      if (user && W > 0 && live.onRipple) live.onRipple({ x: clamp(x / W, 0, 1), y: clamp(y / H, 0, 1) });
      kick();
    }

    // Static scenery.
    function blobPath(c, x, y, rx, ry, rot, r, wob) {
      var n = 9;
      var pts = [];
      for (var i = 0; i < n; i++) {
        var a = (i / n) * TAU;
        var q = 1 + (r() - 0.5) * wob;
        var px_ = Math.cos(a) * rx * q, py_ = Math.sin(a) * ry * q;
        pts.push(x + px_ * Math.cos(rot) - py_ * Math.sin(rot), y + px_ * Math.sin(rot) + py_ * Math.cos(rot));
      }
      c.beginPath();
      for (var j = 0; j <= n; j++) {
        var a_ = j % n, b_ = (j + 1) % n;
        var mx = (pts[a_ * 2] + pts[b_ * 2]) / 2, my = (pts[a_ * 2 + 1] + pts[b_ * 2 + 1]) / 2;
        if (j === 0) c.moveTo(mx, my);
        else c.quadraticCurveTo(pts[a_ * 2], pts[a_ * 2 + 1], mx, my);
      }
      c.closePath();
    }
    function drawBed() {
      bed.width = under.width;
      bed.height = under.height;
      var c = bed.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      var r = mulberry(seed * 131 + 5);
      var deep = mixRgb(tintC, BLACK, 0.42);
      var mid = mixRgb(tintC, WHITE, 0.08);
      c.fillStyle = css(mixRgb(tintC, BLACK, 0.18));
      c.fillRect(0, 0, W, H);
      for (var i = 0; i < 46; i++) {
        var x = r() * W, y = r() * H, rad = (40 + r() * 110) * U;
        var g = c.createRadialGradient(x, y, 0, x, y, rad);
        var col = r() < 0.55 ? deep : mid;
        g.addColorStop(0, css(col, 0.5));
        g.addColorStop(1, css(col, 0));
        c.fillStyle = g;
        c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      // Stones.
      var stones = [
        [0.105, 0.27, 34, 37, 0], [0.3, 0.74, 39, 35, 2], [0.77, 0.36, 48, 42, 1], [0.36, 0.93, 26, 20, 1], [0.62, 0.86, 22, 18, 0], [0.9, 0.56, 24, 28, 1]
      ];
      stones.forEach(function (st) {
        var sx = (st[0] + (r() - 0.5) * 0.04) * W, sy = (st[1] + (r() - 0.5) * 0.04) * H;
        var rx = st[2] * U * (0.9 + r() * 0.25), ry = st[3] * U * (0.9 + r() * 0.25);
        var stone = toRgb(stoneColors[st[4]], [0.4, 0.45, 0.42]);
        var body = mixRgb(stone, tintC, 0.1);
        c.save();
        c.shadowColor = 'rgba(0,0,0,0.75)';
        c.shadowBlur = 20 * U * dpr;
        c.shadowOffsetX = 6 * U * dpr;
        c.shadowOffsetY = 10 * U * dpr;
        blobPath(c, sx, sy, rx, ry, r() * 3, r, 0.22);
        var sg = c.createRadialGradient(sx - rx * 0.3, sy - ry * 0.35, rx * 0.05, sx, sy, Math.max(rx, ry) * 1.1);
        sg.addColorStop(0, css(mixRgb(body, WHITE, 0.5)));
        sg.addColorStop(0.3, css(mixRgb(body, WHITE, 0.14)));
        sg.addColorStop(0.6, css(body));
        sg.addColorStop(1, css(mixRgb(body, BLACK, 0.7)));
        c.fillStyle = sg;
        c.fill();
        c.restore();
        c.save();
        c.globalAlpha = 0.3;
        c.fillStyle = css(mixRgb(body, WHITE, 0.75));
        c.beginPath();
        c.ellipse(sx - rx * 0.28, sy - ry * 0.36, rx * 0.34, ry * 0.16, -0.5, 0, TAU);
        c.fill();
        c.restore();
      });
      // Reeds lying under the surface: clumps of thin dark blades, mostly along the left and bottom banks.
      if (plants) {
        var rr = mulberry(seed * 211 + 9);
        var tufts = [
          [0.0, 0.2, 0.25, 8], [0.02, 0.44, 0, 12], [0.0, 0.7, -0.3, 9],
          [0.33, 1.0, -1.35, 9], [0.55, 0.99, -1.55, 12], [0.8, 1.0, -1.9, 9],
          [0.99, 0.63, Math.PI, 8], [0.13, 0.02, 1.2, 6]
        ];
        c.lineCap = 'round';
        tufts.forEach(function (tf) {
          for (var q = 0; q < tf[3]; q++) {
            var a = tf[2] + (rr() - 0.5) * 1.0;
            var len = (70 + rr() * 120) * U;
            var x0 = tf[0] * W + (rr() - 0.5) * 16 * U, y0 = tf[1] * H + (rr() - 0.5) * 30 * U;
            var bendA = a + (rr() - 0.5) * 0.8;
            var x1 = x0 + Math.cos(bendA) * len, y1 = y0 + Math.sin(bendA) * len;
            var lg = c.createLinearGradient(x0, y0, x1, y1);
            var blade = mixRgb(tintC, BLACK, 0.62 + rr() * 0.26);
            lg.addColorStop(0, css(blade, 0.92));
            lg.addColorStop(1, css(blade, 0.35));
            c.strokeStyle = lg;
            c.lineWidth = (1.1 + rr() * 1.9) * U;
            c.beginPath();
            c.moveTo(x0, y0);
            c.quadraticCurveTo(x0 + Math.cos(a) * len * 0.5, y0 + Math.sin(a) * len * 0.5, x1, y1);
            c.stroke();
          }
        });
      }
      // Duckweed specks.
      var weed = toRgb(weedColor, [0.72, 0.85, 0.3]);
      var clusters = [[0.3, 0.06], [0.07, 0.42], [0.2, 0.6], [0.55, 0.08], [0.9, 0.88], [0.47, 0.9], [0.86, 0.3], [0.68, 0.7], [0.14, 0.72]];
      clusters.forEach(function (cl) {
        var cxp = (cl[0] + (r() - 0.5) * 0.05) * W, cyp = (cl[1] + (r() - 0.5) * 0.05) * H;
        var n = 26 + Math.floor(r() * 30);
        for (var q = 0; q < n; q++) {
          var a = r() * TAU, d = Math.pow(r(), 0.7) * 46 * U;
          c.fillStyle = css(mixRgb(weed, tintC, r() * 0.35), 0.75 + r() * 0.25);
          c.beginPath();
          c.arc(cxp + Math.cos(a) * d * 1.3, cyp + Math.sin(a) * d * 0.8, (0.9 + r() * 1.1) * U, 0, TAU);
          c.fill();
        }
      });
    }
    function drawTop() {
      top.width = under.width;
      top.height = under.height;
      var c = top.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      if (!plants) return;
      var r = mulberry(seed * 577 + 3);
      var pads = [
        [0.055, 0.07, 40], [0.0, 0.3, 30], [0.015, 0.63, 36], [0.045, 0.86, 44], [0.2, 0.97, 30], [0.27, 0.9, 26], [0.12, 0.99, 28],
        [0.44, 0.02, 30], [0.5, 0.06, 20], [0.74, 0.1, 30], [0.84, 0.03, 34], [0.94, 0.12, 46], [1.0, 0.36, 34], [0.985, 0.8, 30], [0.93, 0.86, 22], [0.955, 0.97, 30], [0.7, 0.99, 24]
      ];
      pads.forEach(function (pd) {
        var x = (pd[0] + (r() - 0.5) * 0.02) * W, y = (pd[1] + (r() - 0.5) * 0.02) * H;
        var rad = pd[2] * U * (0.9 + r() * 0.25);
        var rot = r() * TAU;
        var notch = 0.22 + r() * 0.2;
        var shade = (r() - 0.5) * 0.16;
        var body = shade > 0 ? mixRgb(padC, WHITE, shade) : mixRgb(padC, BLACK, -shade);
        c.save();
        c.translate(x, y);
        c.rotate(rot);
        c.shadowColor = 'rgba(0,0,0,0.42)';
        c.shadowBlur = 12 * U * dpr;
        c.shadowOffsetX = 3 * U * dpr;
        c.shadowOffsetY = 6 * U * dpr;
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, rad, notch / 2, TAU - notch / 2);
        c.closePath();
        var g = c.createRadialGradient(-rad * 0.2, -rad * 0.2, rad * 0.1, 0, 0, rad);
        g.addColorStop(0, css(mixRgb(body, WHITE, 0.2)));
        g.addColorStop(0.8, css(body));
        g.addColorStop(1, css(mixRgb(body, BLACK, 0.16)));
        c.fillStyle = g;
        c.fill();
        c.shadowColor = 'transparent';
        c.strokeStyle = css(mixRgb(body, WHITE, 0.35), 0.5);
        c.lineWidth = 0.8 * U;
        for (var q = 1; q < 10; q++) {
          var a = notch / 2 + ((TAU - notch) * q) / 10;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(Math.cos(a) * rad * 0.92, Math.sin(a) * rad * 0.92);
          c.stroke();
        }
        c.restore();
      });
      var flowers = [
        [0.035, 0.09, 17, 0], [0.1, 0.83, 24, 0], [0.9, 0.16, 22, 1], [0.19, 0.95, 16, 1], [0.445, 0.03, 18, 2], [0.965, 0.8, 16, 2]
      ];
      flowers.forEach(function (fl) {
        var x = fl[0] * W, y = fl[1] * H, rad = fl[2] * U;
        var petal = petalC[fl[3] % petalC.length];
        c.save();
        c.translate(x, y);
        c.rotate(r() * TAU);
        c.shadowColor = 'rgba(0,0,0,0.35)';
        c.shadowBlur = 8 * U * dpr;
        c.shadowOffsetY = 3 * U * dpr;
        for (var ringI = 0; ringI < 3; ringI++) {
          var n = ringI === 0 ? 9 : ringI === 1 ? 7 : 5;
          var len = rad * (1 - ringI * 0.27);
          for (var q = 0; q < n; q++) {
            var a = (q / n) * TAU + ringI * 0.35;
            c.save();
            c.rotate(a);
            c.beginPath();
            c.moveTo(0, 0);
            c.quadraticCurveTo(len * 0.5, -len * 0.3, len, 0);
            c.quadraticCurveTo(len * 0.5, len * 0.3, 0, 0);
            var g = c.createLinearGradient(0, 0, len, 0);
            g.addColorStop(0, css(mixRgb(petal, BLACK, 0.1 - ringI * 0.03)));
            g.addColorStop(1, css(mixRgb(petal, WHITE, 0.25 + ringI * 0.2)));
            c.fillStyle = g;
            c.fill();
            c.restore();
            if (ringI === 0 && q === 0) c.shadowColor = 'transparent';
          }
          c.shadowColor = 'transparent';
        }
        c.fillStyle = pollenColor;
        c.beginPath();
        c.arc(0, 0, rad * 0.2, 0, TAU);
        c.fill();
        c.restore();
      });
    }
    function drawMask() {
      maskC = document.createElement('canvas');
      maskC.width = canvas.width;
      maskC.height = canvas.height;
      var c = maskC.getContext('2d');
      var f = feather * 0.9;
      var rr = Math.min(radius, Math.min(W, H) / 2);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = '#000000';
      if (feather > 0) {
        c.shadowColor = '#000000';
        c.shadowBlur = f * dpr;
        c.shadowOffsetX = W * 3 * dpr;
        c.translate(-W * 3, 0);
      }
      var x = f, y = f, w = W - f * 2, h = H - f * 2;
      c.beginPath();
      c.moveTo(x + rr, y);
      c.arcTo(x + w, y, x + w, y + h, rr);
      c.arcTo(x + w, y + h, x, y + h, rr);
      c.arcTo(x, y + h, x, y, rr);
      c.arcTo(x, y, x + w, y, rr);
      c.closePath();
      c.fill();
    }

    function resize() {
      var rect = root.getBoundingClientRect();
      var w = Math.max(1, Math.round(rect.width)), h = Math.max(1, Math.round(rect.height));
      var want = clamp(Math.min(window.devicePixelRatio || 1, maxDpr), 0.5, 3);
      var d = Math.min(want, Math.sqrt(1600000 / (w * h)));
      if (w === W && h === H && d === dpr) return;
      var sx = W ? w / W : 1, sy = H ? h / H : 1;
      W = w; H = h; dpr = d;
      U = clamp(Math.sqrt(W * H) / 590, 0.42, 1.7);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      under.width = canvas.width;
      under.height = canvas.height;
      drawBed();
      drawTop();
      topDirty = true;
      if (!useGL) drawMask();
      if (!seated) seat(T);
      else fish.forEach(function (f) { f.x *= sx; f.y *= sy; for (var i = 0; i < N_SPINE; i++) { f.sp[i * 2] *= sx; f.sp[i * 2 + 1] *= sy; } });
      ripples.forEach(function (r) { r.x *= sx; r.y *= sy; });
      startPose = null; poseLoop = -1; touched = true;
      kick();
    }

    // Pointer state.
    var now = function () { return performance.now() / 1000; };
    var ptr = { x: 0, y: 0, inside: false, lastMove: -10, lx: 0, ly: 0 };
    var nibble = 0;
    function local(e) {
      var r = root.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    }
    function onMove(e) {
      if (!live.interactive) return;
      var p = local(e);
      var moved = Math.hypot(p[0] - ptr.x, p[1] - ptr.y);
      ptr.x = p[0]; ptr.y = p[1]; ptr.inside = true;
      if (moved > 2) ptr.lastMove = now();
      if (!reduced && Math.hypot(p[0] - ptr.lx, p[1] - ptr.ly) > 34 * U) { ptr.lx = p[0]; ptr.ly = p[1]; drop(p[0], p[1], 0.3, false); }
    }
    function onDown(e) {
      if (!live.interactive) return;
      var t = e.target;
      if (t && t !== root && t.closest && t.closest('a,button,input,select,textarea,[role=button]')) return;
      var p = local(e);
      ptr.x = ptr.lx = p[0]; ptr.y = ptr.ly = p[1]; ptr.inside = true; ptr.lastMove = now();
      keyPt = { x: clamp(p[0] / W, 0, 1), y: clamp(p[1] / H, 0, 1) };
      drop(p[0], p[1], reduced ? 0.8 : 1, true);
    }
    function onLeave() { ptr.inside = false; }
    function onUp(e) { if (e.pointerType !== 'mouse') ptr.inside = false; }
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerdown', onDown);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointerup', onUp);
    root.addEventListener('pointercancel', onLeave);

    // Keyboard and focus (Enter/Space drops a ripple at the marker, arrows move it).
    function placeMark() { mark.style.left = keyPt.x * 100 + '%'; mark.style.top = keyPt.y * 100 + '%'; }
    function setRing(on) {
      ring.style.opacity = on ? '1' : '0';
      mark.style.opacity = on ? '1' : '0';
      mark.style.transform = on ? 'scale(1)' : 'scale(0.6)';
    }
    function onKeyDown(e) {
      if (!live.interactive || e.target !== root) return;
      var key = e.key;
      var stepBy = e.shiftKey ? 0.12 : 0.05;
      if (key === 'Enter' || key === ' ' || key === 'Spacebar') {
        e.preventDefault();
        var r = root.getBoundingClientRect();
        drop(keyPt.x * r.width, keyPt.y * r.height, 1, true);
      } else if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
        e.preventDefault();
        if (key === 'ArrowLeft') keyPt.x = clamp(keyPt.x - stepBy, 0.08, 0.92);
        if (key === 'ArrowRight') keyPt.x = clamp(keyPt.x + stepBy, 0.08, 0.92);
        if (key === 'ArrowUp') keyPt.y = clamp(keyPt.y - stepBy, 0.1, 0.9);
        if (key === 'ArrowDown') keyPt.y = clamp(keyPt.y + stepBy, 0.1, 0.9);
        placeMark();
      }
    }
    function onFocus(e) {
      if (e.target !== root) return;
      var vis = true;
      try { vis = root.matches(':focus-visible'); } catch (err) { /* older engines: show the ring */ }
      setRing(vis);
      placeMark();
    }
    function onBlur(e) { if (e.target === root) setRing(false); }
    root.addEventListener('keydown', onKeyDown);
    root.addEventListener('focus', onFocus);
    root.addEventListener('blur', onBlur);

    // Simulation.
    function step(dt) {
      var t0 = T;
      T += dt;
      for (var ri = ripples.length - 1; ri >= 0; ri--) if (T - ripples[ri].t > 4.2) ripples.splice(ri, 1);
      if (live.demo) {
        var n = Math.max(1, Math.round(P / 3.4));
        var k0 = Math.floor((t0 / P) * n - 0.15), k1 = Math.floor((T / P) * n - 0.15);
        if (k1 !== k0) {
          var kk = ((k1 % n) + n) % n;
          var r = mulberry(seed * 31 + kk * 101);
          drop((0.24 + r() * 0.52) * W, (0.26 + r() * 0.48) * H, 1, false);
        }
      }
      var fed = live.interactive && ptr.inside && now() - ptr.lastMove > 0.55;
      var cruise = 46 * U;
      var near = false;
      for (var i = 0; i < fish.length; i++) {
        var f = fish[i];
        var L = LEN(f);
        var tx, ty;
        if (fed) { tx = ptr.x + f.ox * U; ty = ptr.y + f.oy * U; } else { var h = homeOf(f, T); tx = h[0]; ty = h[1]; }
        var dx = tx - f.x, dy = ty - f.y;
        var dist = Math.hypot(dx, dy);
        var want, vt, turn = 2.4;
        if (f.fear > 0) {
          f.fear -= dt;
          // startled fish turn back at the bank instead of leaving the window
          var wx = Math.cos(f.away), wy = Math.sin(f.away);
          var mx = W * 0.08, my = H * 0.1;
          if ((f.x < mx && wx < 0) || (f.x > W - mx && wx > 0)) wx = -wx * 0.7;
          if ((f.y < my && wy < 0) || (f.y > H - my && wy > 0)) wy = -wy * 0.7;
          f.away = Math.atan2(wy, wx);
          want = f.away;
          vt = cruise * (2.2 + 3.2 * clamp(f.fear, 0, 1));
          turn = 9;
        } else {
          // keep a little apart from the others
          for (var j = 0; j < fish.length; j++) if (j !== i) {
            var ex = f.x - fish[j].x, ey = f.y - fish[j].y;
            var d = Math.hypot(ex, ey);
            if (d < 60 * U && d > 0.01) { var q = ((60 * U - d) / d) * 0.9; dx += ex * q; dy += ey * q; }
          }
          want = Math.atan2(dy, dx);
          vt = clamp(dist * 0.85, cruise * 0.35, cruise * 2.1);
          if (fed && dist < 30 * U) { vt = cruise * 0.22; want += Math.sin(T * 1.3 + i * 2.1) * 1.2; near = true; }
        }
        var da = want - f.a;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        f.a += clamp(da, -turn * dt, turn * dt);
        f.v += (vt - f.v) * Math.min(1, dt * (f.fear > 0 ? 7 : 2.2));
        f.x += Math.cos(f.a) * f.v * dt;
        f.y += Math.sin(f.a) * f.v * dt;
        var seg = (L * 0.78) / (N_SPINE - 1);
        f.sp[0] = f.x; f.sp[1] = f.y;
        for (var s = 1; s < N_SPINE; s++) {
          var sx_ = f.sp[s * 2] - f.sp[s * 2 - 2], sy_ = f.sp[s * 2 + 1] - f.sp[s * 2 - 1];
          var sd = Math.hypot(sx_, sy_) || 1;
          f.sp[s * 2] = f.sp[s * 2 - 2] + (sx_ / sd) * seg;
          f.sp[s * 2 + 1] = f.sp[s * 2 - 1] + (sy_ / sd) * seg;
        }
      }
      if (fed || ptr.inside) touched = true;
      // close the loop
      var li = Math.floor(T / P);
      if (li !== Math.floor(t0 / P)) {
        if (!touched && startPose && poseLoop >= 3) easePose(1);
        else if (!touched && li <= 3) { startPose = savePose(); poseLoop = li; }
        else if (touched) { startPose = null; poseLoop = -1; }
        if (!startPose && !touched && li > 3) { startPose = savePose(); poseLoop = 3; }
        touched = false;
      } else if (!touched && startPose && poseLoop >= 3) {
        var left = (li + 1) * P - T;
        if (left < 1) { var kq = dt / Math.max(left, dt); easePose(Math.min(1, kq * kq * 0.5 + kq * 0.5)); }
      }
      if (fed && near && !reduced) {
        nibble -= dt;
        if (nibble <= 0) { nibble = 1.1; drop(ptr.x, ptr.y, 0.28, false); }
      }
    }

    // Koi drawing.
    var px = new Float32Array(N_SPINE * 2);
    var nx = new Float32Array(N_SPINE * 2);
    function smooth(c, pts, start) {
      var n = pts.length / 2;
      if (start) c.moveTo(pts[0], pts[1]);
      else c.lineTo(pts[0], pts[1]);
      for (var i = 1; i < n - 1; i++) c.quadraticCurveTo(pts[i * 2], pts[i * 2 + 1], (pts[i * 2] + pts[i * 2 + 2]) / 2, (pts[i * 2 + 1] + pts[i * 2 + 3]) / 2);
      c.lineTo(pts[n * 2 - 2], pts[n * 2 - 1]);
    }
    function drawFish(c, f) {
      var L = LEN(f);
      var hw = L * 0.108;
      var waveF = Math.round(P * 1.5) / P;
      var phase = TAU * waveF * T + f.ph;
      var swim = clamp(f.v / (46 * U), 0.25, 2.6);
      var amp = L * 0.034 * (0.55 + 0.45 * swim);
      var i;
      for (i = 0; i < N_SPINE; i++) {
        var a = Math.max(0, i - 1), b = Math.min(N_SPINE - 1, i + 1);
        var tx = f.sp[a * 2] - f.sp[b * 2], ty = f.sp[a * 2 + 1] - f.sp[b * 2 + 1];
        var d = Math.hypot(tx, ty) || 1;
        tx /= d; ty /= d;
        nx[i * 2] = -ty; nx[i * 2 + 1] = tx;
        var u = i / (N_SPINE - 1);
        var off = Math.sin(phase - i * 0.62) * amp * (0.12 + Math.pow(u, 1.6) * 1.6);
        px[i * 2] = f.sp[i * 2] - ty * off;
        px[i * 2 + 1] = f.sp[i * 2 + 1] + tx * off;
      }
      var hx = px[0] - px[2], hy = px[1] - px[3];
      var hd = Math.hypot(hx, hy) || 1;
      var dirx = hx / hd, diry = hy / hd;
      var base = koi(f.base);
      var finC = mixRgb(koi(f.fin), WHITE, 0.25);
      var left = [], right = [];
      for (i = 0; i < N_SPINE; i++) {
        var w = hw * WIDTHS[i];
        left.push(px[i * 2] + nx[i * 2] * w, px[i * 2 + 1] + nx[i * 2 + 1] * w);
        right.unshift(px[i * 2] - nx[i * 2] * w, px[i * 2 + 1] - nx[i * 2 + 1] * w);
      }
      var noseX = px[0] + dirx * L * 0.075, noseY = px[1] + diry * L * 0.075;
      var bodyPath = function () {
        c.beginPath();
        smooth(c, left, true);
        smooth(c, right, false);
        c.quadraticCurveTo(noseX - nx[0] * hw * 0.42, noseY - nx[1] * hw * 0.42, noseX, noseY);
        c.quadraticCurveTo(noseX + nx[0] * hw * 0.42, noseY + nx[1] * hw * 0.42, left[0], left[1]);
        c.closePath();
      };
      var li = N_SPINE - 1;
      var tdx = px[li * 2] - px[li * 2 - 2], tdy = px[li * 2 + 1] - px[li * 2 - 1];
      var ta = Math.atan2(tdy, tdx) + Math.sin(phase - N_SPINE * 0.62 - 0.5) * 0.42 * (0.5 + 0.5 * swim);
      var tailPath = function () {
        var bx = px[li * 2], by = px[li * 2 + 1];
        var tl = L * 0.27;
        c.beginPath();
        c.moveTo(bx + nx[li * 2] * hw * 0.16, by + nx[li * 2 + 1] * hw * 0.16);
        var a1 = ta + 0.46, a2 = ta - 0.46;
        c.quadraticCurveTo(bx + Math.cos(ta + 0.7) * tl * 0.5, by + Math.sin(ta + 0.7) * tl * 0.5, bx + Math.cos(a1) * tl, by + Math.sin(a1) * tl);
        c.quadraticCurveTo(bx + Math.cos(ta) * tl * 0.72, by + Math.sin(ta) * tl * 0.72, bx + Math.cos(ta) * tl * 0.5, by + Math.sin(ta) * tl * 0.5);
        c.quadraticCurveTo(bx + Math.cos(ta) * tl * 0.72, by + Math.sin(ta) * tl * 0.72, bx + Math.cos(a2) * tl, by + Math.sin(a2) * tl);
        c.quadraticCurveTo(bx + Math.cos(ta - 0.7) * tl * 0.5, by + Math.sin(ta - 0.7) * tl * 0.5, bx - nx[li * 2] * hw * 0.16, by - nx[li * 2 + 1] * hw * 0.16);
        c.closePath();
      };
      var finF = function (fi_, side, len, spread) {
        var bx = px[fi_ * 2] + nx[fi_ * 2] * hw * WIDTHS[fi_] * 0.85 * side, by = px[fi_ * 2 + 1] + nx[fi_ * 2 + 1] * hw * WIDTHS[fi_] * 0.85 * side;
        var back = Math.atan2(px[fi_ * 2 + 3] - px[fi_ * 2 + 1], px[fi_ * 2 + 2] - px[fi_ * 2]);
        var a_ = back - side * (spread + Math.sin(phase * 0.5 + side) * 0.18);
        var ex = bx + Math.cos(a_) * len, ey = by + Math.sin(a_) * len;
        var ox = -Math.sin(a_) * len * 0.34, oy = Math.cos(a_) * len * 0.34;
        c.beginPath();
        c.moveTo(bx, by);
        c.quadraticCurveTo((bx + ex) / 2 + ox, (by + ey) / 2 + oy, ex, ey);
        c.quadraticCurveTo((bx + ex) / 2 - ox * 0.5, (by + ey) / 2 - oy * 0.5, bx, by);
        c.closePath();
        c.fill();
      };
      // Shadow on the pond floor.
      c.save();
      c.translate(7 * U, 11 * U);
      c.fillStyle = 'rgba(0,0,0,0.3)';
      bodyPath();
      c.fill();
      tailPath();
      c.fill();
      c.restore();
      // Fins.
      c.fillStyle = css(finC, 0.72);
      tailPath();
      c.fill();
      finF(2, 1, L * 0.2, 0.75);
      finF(2, -1, L * 0.2, 0.75);
      finF(5, 1, L * 0.1, 0.6);
      finF(5, -1, L * 0.1, 0.6);
      c.strokeStyle = css(mixRgb(finC, BLACK, 0.25), 0.35);
      c.lineWidth = 0.7 * U;
      for (var q = -2; q <= 2; q++) {
        var aq = ta + q * 0.17;
        c.beginPath();
        c.moveTo(px[li * 2], px[li * 2 + 1]);
        c.lineTo(px[li * 2] + Math.cos(aq) * L * 0.2, px[li * 2 + 1] + Math.sin(aq) * L * 0.2);
        c.stroke();
      }
      // Body.
      c.fillStyle = css(base);
      bodyPath();
      c.fill();
      c.save();
      bodyPath();
      c.clip();
      f.patches.forEach(function (p) {
        var pi = clamp(p.i, 0, N_SPINE - 1);
        var pw = hw * WIDTHS[pi];
        var cxp = px[pi * 2] + nx[pi * 2] * pw * p.off * 0.6, cyp = px[pi * 2 + 1] + nx[pi * 2 + 1] * pw * p.off * 0.6;
        c.fillStyle = css(koi(p.c));
        c.beginPath();
        c.ellipse(cxp, cyp, L * p.r * p.sx, L * p.r, Math.atan2(nx[pi * 2], -nx[pi * 2 + 1]), 0, TAU);
        c.fill();
      });
      // Rounded shading: dark flanks, a soft light ridge.
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.strokeStyle = css(mixRgb(base, BLACK, 0.7), 0.3);
      c.lineWidth = hw * 0.5;
      bodyPath();
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.3)';
      c.lineWidth = hw * 0.5;
      c.beginPath();
      c.moveTo(px[0], px[1]);
      for (i = 1; i < 6; i++) c.lineTo(px[i * 2], px[i * 2 + 1]);
      c.stroke();
      c.restore();
      // Dorsal fin and eyes.
      c.strokeStyle = css(mixRgb(base, BLACK, 0.45), 0.5);
      c.lineWidth = L * 0.016;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(px[6], px[7]);
      for (i = 4; i <= 6; i++) c.lineTo(px[i * 2], px[i * 2 + 1]);
      c.stroke();
      c.fillStyle = '#1b1b1f';
      [1, -1].forEach(function (s) {
        c.beginPath();
        c.arc(px[0] + dirx * L * 0.015 + nx[0] * hw * 0.5 * s, px[1] + diry * L * 0.015 + nx[1] * hw * 0.5 * s, L * 0.016, 0, TAU);
        c.fill();
      });
    }

    // Caustic for the 2D fallback: the same function at low resolution.
    var ph = new Float32Array(5);
    var fr = function (v) { return v - Math.floor(v); };
    function cellsJs(qx, qy, phase) {
      var nxx = Math.floor(qx), nyy = Math.floor(qy), fx = qx - nxx, fy = qy - nyy;
      var f1 = 8, f2 = 8;
      for (var j = -1; j <= 1; j++) for (var i = -1; i <= 1; i++) {
        var gx = nxx + i, gy = nyy + j;
        var ox = 0.5 + 0.4 * Math.sin(phase + TAU * fr(Math.sin(gx * 127.1 + gy * 311.7) * 43758.5453));
        var oy = 0.5 + 0.4 * Math.sin(phase + TAU * fr(Math.sin(gx * 269.5 + gy * 183.3) * 43758.5453));
        var d = Math.hypot(i + ox - fx, j + oy - fy);
        if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
      }
      return f2 - f1;
    }
    function cau(ux, uy) {
      var e1 = cellsJs(ux, uy, ph[0]), e2 = cellsJs(ux * 0.61 + 3.7, uy * 0.61 + 1.9, ph[1]);
      return Math.exp(-e1 * e1 * 130) * 0.5 + Math.exp(-e2 * e2 * 260) * 0.34 + Math.exp(-e1 * e1 * 11) * 0.07;
    }

    var ripU = new Float32Array(MAX_RIP * 4);
    var bendU = new Float32Array(MAX_BEND * 3);
    function render() {
      if (!W || !H) return;
      var th = (TAU * T) / P;
      for (var n = 0; n < 5; n++) ph[n] = (Math.max(1, Math.round((Math.abs(RATES[n]) * P) / TAU)) * Math.sign(RATES[n]) * th) % TAU + n * 1.7;
      var drift = Math.max(1, Math.round(P / 9)) * th;
      var cell = 80 * U;

      uctx.setTransform(1, 0, 0, 1, 0, 0);
      uctx.drawImage(bed, 0, 0);
      uctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fish.forEach(function (f) { drawFish(uctx, f); });

      var i;
      if (useGL && gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texU);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, under);
        if (topDirty) {
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, texT);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, top);
          topDirty = false;
        }
        for (i = 0; i < MAX_RIP; i++) {
          var r = ripples[i];
          ripU[i * 4] = r ? r.x : 0;
          ripU[i * 4 + 1] = r ? r.y : 0;
          ripU[i * 4 + 2] = r ? T - r.t : -1;
          ripU[i * 4 + 3] = r ? r.s : 0;
        }
        for (i = 0; i < MAX_BEND; i++) {
          var f = fish[i];
          bendU[i * 3] = f ? f.sp[4] : -9999;
          bendU[i * 3 + 1] = f ? f.sp[5] : -9999;
          bendU[i * 3 + 2] = f ? 0.35 + clamp(f.v / (46 * U), 0, 3) * 0.3 : 0;
        }
        gl.uniform2f(loc.uRes, W, H);
        gl.uniform1f(loc.uDpr, dpr);
        gl.uniform1f(loc.uU, U);
        gl.uniform1f(loc.uFeather, Math.max(0, feather));
        gl.uniform1f(loc.uRadius, Math.max(0, radius));
        gl.uniform1f(loc.uCell, cell);
        gl.uniform1fv(loc.uPh, ph);
        gl.uniform1f(loc.uDrift, drift);
        gl.uniform4fv(loc.uRip, ripU);
        gl.uniform3fv(loc.uBend, bendU);
        gl.uniform3f(loc.uTint, tintC[0], tintC[1], tintC[2]);
        gl.uniform3f(loc.uLight, lightC[0], lightC[1], lightC[2]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (ctx2) {
        var c = ctx2;
        var cw = 132, ch = Math.max(8, Math.round((132 * H) / W));
        if (!cauC || cauC.height !== ch) {
          cauC = document.createElement('canvas');
          cauC.width = cw;
          cauC.height = ch;
          cauData = cauC.getContext('2d').createImageData(cw, ch);
        }
        var d = cauData.data;
        var lr = lightC[0] * 255, lg = lightC[1] * 255, lb = lightC[2] * 255;
        for (var y = 0; y < ch; y++) for (var x = 0; x < cw; x++) {
          var qx = ((x + 0.5) / cw) * W, qy = ((y + 0.5) / ch) * H;
          for (var rj = 0; rj < ripples.length; rj++) {
            var rp = ripples[rj];
            var age = T - rp.t;
            var ex = qx - rp.x, ey = qy - rp.y;
            var dd = Math.hypot(ex, ey) + 0.001;
            var xx = dd - age * U * 135, ww = U * (20 + age * 16);
            var kq = Math.sin((xx * 0.36) / U) * Math.exp(-(xx * xx) / (ww * ww)) * rp.s * Math.exp(-age * 1.15) * Math.min(1, age / 0.12) * 14 * U;
            qx += (ex / dd) * kq; qy += (ey / dd) * kq;
          }
          var ux = qx / cell, uy = qy / cell;
          var wx = 0.16 * Math.sin(uy * 1.3 + drift), wy = 0.16 * Math.sin(ux * 1.1 - drift);
          ux += wx; uy += wy;
          var v = clamp(cau(ux, uy), 0, 1.2);
          var o_ = (y * cw + x) * 4;
          d[o_] = lr; d[o_ + 1] = lg; d[o_ + 2] = lb; d[o_ + 3] = Math.min(255, v * 255);
        }
        cauC.getContext('2d').putImageData(cauData, 0, 0);
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
        c.clearRect(0, 0, canvas.width, canvas.height);
        c.drawImage(under, 0, 0);
        c.fillStyle = css(mixRgb(tintC, BLACK, 0.5), 0.22);
        c.fillRect(0, 0, canvas.width, canvas.height);
        c.globalCompositeOperation = 'lighter';
        c.imageSmoothingEnabled = true;
        c.drawImage(cauC, 0, 0, canvas.width, canvas.height);
        c.globalCompositeOperation = 'source-over';
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.lineWidth = 1.2 * U;
        ripples.forEach(function (rp) {
          var age = T - rp.t;
          var a = rp.s * Math.exp(-age * 1.15) * 0.5;
          if (a < 0.02) return;
          c.strokeStyle = css(lightC, a);
          for (var q = 0; q < 3; q++) {
            var rad = age * U * 135 - q * 17 * U;
            if (rad > 0) { c.beginPath(); c.arc(rp.x, rp.y, rad, 0, TAU); c.stroke(); }
          }
        });
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.drawImage(top, 0, 0);
        if (maskC) {
          c.globalCompositeOperation = 'destination-in';
          c.drawImage(maskC, 0, 0);
          c.globalCompositeOperation = 'source-over';
        }
      }
    }

    // Loop control: runs only while visible, on screen and not paused.
    var raf = 0;
    var last = 0;
    var onScreen = true;
    var acc = 0;
    function running() { return !disposed && onScreen && !document.hidden; }
    function frame(ms) {
      raf = 0;
      if (!running()) return;
      var dtReal = last ? Math.min(0.05, (ms - last) / 1000) : 1 / 60;
      last = ms;
      if (live.paused) { render(); return; }
      var calm = reduced ? 0.1 : 1;
      var dt = dtReal * calm * Math.max(0, live.speed);
      acc += dtReal;
      var minGap = !useGL ? 1 / 31 : reduced && ripples.length === 0 ? 1 / 16 : 0;
      step(dt);
      if (acc >= minGap) { acc = 0; render(); }
      raf = requestAnimationFrame(frame);
    }
    function kick() {
      if (!raf && running()) { last = 0; raf = requestAnimationFrame(frame); }
    }
    document.addEventListener('visibilitychange', kick);
    var io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(function (es) { onScreen = es[es.length - 1].isIntersecting; kick(); });
      io.observe(root);
    }
    var ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(function () { resize(); });
      ro.observe(root);
    } else {
      window.addEventListener('resize', resize);
    }
    resize();
    kick();

    return {
      drop: function (x, y) { drop(x * W, y * H, 1, true); },
      setPaused: function (v) { live.paused = !!v; if (!v) kick(); },
      destroy: function () {
        disposed = true;
        if (raf) cancelAnimationFrame(raf);
        if (mq && mq.removeEventListener) mq.removeEventListener('change', onMq);
        document.removeEventListener('visibilitychange', kick);
        if (io) io.disconnect();
        if (ro) ro.disconnect();
        window.removeEventListener('resize', resize);
        root.removeEventListener('pointermove', onMove);
        root.removeEventListener('pointerdown', onDown);
        root.removeEventListener('pointerleave', onLeave);
        root.removeEventListener('pointerup', onUp);
        root.removeEventListener('pointercancel', onLeave);
        root.removeEventListener('keydown', onKeyDown);
        root.removeEventListener('focus', onFocus);
        root.removeEventListener('blur', onBlur);
        canvas.removeEventListener('webglcontextlost', onLost);
        canvas.removeEventListener('webglcontextrestored', onRestored);
        if (gl) {
          gl.deleteTexture(texU);
          gl.deleteTexture(texT);
          gl.deleteProgram(prog);
          var ext = gl.getExtension('WEBGL_lose_context');
          if (ext) ext.loseContext();
        }
        canvas.remove();
        ring.remove();
        mark.remove();
      }
    };
  }

  /* Auto-mount every [data-koi-pond]; remount with the `dark` overrides when the theme flips. */
  function optionsFor(el) {
    var cfg = {};
    try { cfg = JSON.parse(el.getAttribute('data-koi-pond') || '{}'); } catch (e) { cfg = {}; }
    var dark = cfg.dark;
    delete cfg.dark;
    if (dark && document.documentElement.classList.contains('dark')) for (var k in dark) cfg[k] = dark[k];
    return cfg;
  }
  function autoMount() {
    var els = Array.prototype.slice.call(document.querySelectorAll('[data-koi-pond]'));
    var handles = els.map(function (el) { return mount(el, optionsFor(el)); });
    document.addEventListener('themechange', function () {
      els.forEach(function (el, i) {
        var hadFocus = document.activeElement === el;
        handles[i].destroy();
        handles[i] = mount(el, optionsFor(el));
        if (hadFocus) el.focus({ preventScroll: true });
      });
    });
  }

  window.KoiPond = { mount: mount };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoMount);
  else autoMount();
})();
