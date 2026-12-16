/* ==========================================================================
   Caustic Pool background — vanilla port of "Caustic Pool" by @kedhareswer
   (21st.dev). WebGL2 water-ripple sim + caustic light on a sandy floor.
   Fixed behind the whole page; reacts to the pointer; follows light/dark theme.
   ========================================================================== */
(function () {
  'use strict';

  var MAX_DROPS = 12;

  var DEFAULTS = {
    propagation: 0.245, damping: 0.996, edgeWidth: 0.045, edgeDamp: 0.9, clampH: 1.6,
    simRate: 60, maxSub: 4,
    brushRadius: 0.032, brushBase: 0.012, brushGain: 0.9, brushMax: 0.09,
    clickStrength: 0.22, clickRadius: 0.05,
    ambient: true, ambientCount: 4, ambientStrength: 0.018, ambientRate: 1,
    idle: 2.2, drivenMult: 0.45,
    ghost: true, ghostReturn: 10, ghostFade: 1.5, ghostSpeed: 4, ghostGain: 2,
    causticA: 9, detFloor: 0.06, clamp1: 6, contrast: 1.22, clamp2: 8,
    floorBase: 0.34, causticGain: 0.3, veinThresh: 1, veinGain: 0.1, veinColor: [140, 204, 217],
    baseDepth: 1.05, depthScale: 1.4, depthNoise: 2, depthNoiseAmp: 0.25,
    absorb: [107, 33, 20], absorbScale: 1.7, deepColor: [5, 26, 37], deepGain: 0.3,
    parallax: 2.4, nScale: 8.5, sun1: [0.3, 0.45, 0.82], sun2: [-0.5, 0.15, 0.78],
    spec1: 150, spec2: 70, spec2Gain: 0.35, glintGain: 0.85, glintColor: [255, 247, 224],
    fresnelPow: 4, fresnelGain: 0.22, skyColor: [41, 77, 102],
    sandHi: [219, 179, 120], sandLo: [158, 117, 77],
    rippleScale: 6.5, warpScale: 3, warp: 0.6, bandFreq: 9, bandSkew: 4, bandGain: 0.06,
    grainScale: 240, grainAmp: 0.045, octaves: 4, lacunarity: 2.03, gain: 0.5,
    exposure: 1.55, grain: 0.022, gamma: 0.4545,
    vigOuter: 1.28, vigInner: 0.32, vigDark: 0.6, vigBright: 1.05
  };

  // light theme → the original "tidepool"; dark theme → "deep-ocean"
  var PRESETS = {
    light: {
      floorBase: 0.5, causticGain: 0.34, baseDepth: 0.8, depthScale: 1.0,
      absorbScale: 1.1, deepColor: [90, 170, 190], deepGain: 0.3,
      sandHi: [230, 205, 160], sandLo: [180, 155, 115], skyColor: [150, 200, 220],
      veinColor: [210, 240, 250], exposure: 1.8, vigDark: 0.8
    },
    dark: {
      causticA: 12, contrast: 1.5, veinGain: 0.12, veinColor: [90, 150, 210],
      floorBase: 0.1, causticGain: 0.2, baseDepth: 1.6, depthScale: 1.9,
      absorb: [90, 45, 22], absorbScale: 2.6, deepColor: [2, 8, 16], deepGain: 0.3,
      sandHi: [70, 90, 105], sandLo: [20, 30, 40], skyColor: [12, 28, 48],
      fresnelGain: 0.2, exposure: 1.0, glintColor: [180, 210, 240], glintGain: 0.45,
      vigDark: 0.35
    }
  };

  var SIM_UNIFORMS = [['propagation', 'f'], ['damping', 'f'], ['edgeWidth', 'f'], ['edgeDamp', 'f'], ['clampH', 'f']];
  var PAINT_UNIFORMS = [
    ['causticA', 'f'], ['detFloor', 'f'], ['clamp1', 'f'], ['contrast', 'f'], ['clamp2', 'f'],
    ['floorBase', 'f'], ['causticGain', 'f'], ['veinThresh', 'f'], ['veinGain', 'f'], ['veinColor', 'c'],
    ['baseDepth', 'f'], ['depthScale', 'f'], ['depthNoise', 'f'], ['depthNoiseAmp', 'f'],
    ['absorb', 'c'], ['absorbScale', 'f'], ['deepColor', 'c'], ['deepGain', 'f'],
    ['parallax', 'f'], ['nScale', 'f'], ['sun1', 'v'], ['sun2', 'v'],
    ['spec1', 'f'], ['spec2', 'f'], ['spec2Gain', 'f'], ['glintGain', 'f'], ['glintColor', 'c'],
    ['fresnelPow', 'f'], ['fresnelGain', 'f'], ['skyColor', 'c'], ['sandHi', 'c'], ['sandLo', 'c'],
    ['rippleScale', 'f'], ['warpScale', 'f'], ['warp', 'f'], ['bandFreq', 'f'], ['bandSkew', 'f'],
    ['bandGain', 'f'], ['grainScale', 'f'], ['grainAmp', 'f'], ['octaves', 'i'],
    ['lacunarity', 'f'], ['gain', 'f'], ['exposure', 'f'], ['grain', 'f'], ['gamma', 'f'],
    ['vigOuter', 'f'], ['vigInner', 'f'], ['vigDark', 'f'], ['vigBright', 'f']
  ];

  function uName(n) { return 'u' + n[0].toUpperCase() + n.slice(1); }
  function declare(list) {
    return list.map(function (u) {
      var t = u[1] === 'i' ? 'int' : u[1] === 'f' ? 'float' : 'vec3';
      return 'uniform ' + t + ' ' + uName(u[0]) + ';';
    }).join('\n');
  }

  var VERT = '#version 300 es\n' +
    'out vec2 vUv;\n' +
    'void main(){\n' +
    '  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));\n' +
    '  vUv = p;\n' +
    '  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);\n' +
    '}';

  var SIM_FRAG = '#version 300 es\n' +
    'precision highp float;\n' +
    'uniform sampler2D uState;\n' +
    'uniform vec2 uTexel;\n' +
    'uniform float uAspect;\n' +
    'uniform int uDropCount;\n' +
    'uniform vec4 uDrops[' + MAX_DROPS + '];\n' +
    declare(SIM_UNIFORMS) + '\n' +
    'in vec2 vUv;\n' +
    'out vec4 o;\n' +
    'void main(){\n' +
    '  vec2 uv = vUv;\n' +
    '  float c = texture(uState, uv).r, p = texture(uState, uv).g;\n' +
    '  float l = texture(uState, uv - vec2(uTexel.x, 0.0)).r;\n' +
    '  float r = texture(uState, uv + vec2(uTexel.x, 0.0)).r;\n' +
    '  float u = texture(uState, uv + vec2(0.0, uTexel.y)).r;\n' +
    '  float d = texture(uState, uv - vec2(0.0, uTexel.y)).r;\n' +
    '  float nv = (2.0 * c - p) + (l + r + u + d - 4.0 * c) * uPropagation;\n' +
    '  nv *= uDamping;\n' +
    '  for (int i = 0; i < ' + MAX_DROPS + '; i++) {\n' +
    '    if (i >= uDropCount) break;\n' +
    '    vec2 dp = uv - uDrops[i].xy;\n' +
    '    dp.x *= uAspect;\n' +
    '    float rr = uDrops[i].w;\n' +
    '    nv += uDrops[i].z * exp(-dot(dp, dp) / (rr * rr));\n' +
    '  }\n' +
    '  vec2 e = min(uv, 1.0 - uv);\n' +
    '  nv *= mix(uEdgeDamp, 1.0, smoothstep(0.0, uEdgeWidth, min(e.x, e.y)));\n' +
    '  o = vec4(clamp(nv, -uClampH, uClampH), c, 0.0, 1.0);\n' +
    '}';

  var PAINT_FRAG = '#version 300 es\n' +
    'precision highp float;\n' +
    'uniform sampler2D uState;\n' +
    'uniform vec2 uTexel;\n' +
    'uniform vec2 uResolution;\n' +
    'uniform float uTime;\n' +
    'uniform float uAspect;\n' +
    declare(PAINT_UNIFORMS) + '\n' +
    'in vec2 vUv;\n' +
    'out vec4 frag;\n' +
    'float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }\n' +
    'float vnoise(vec2 p){\n' +
    '  vec2 i = floor(p), f = fract(p);\n' +
    '  f = f * f * (3.0 - 2.0 * f);\n' +
    '  float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));\n' +
    '  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);\n' +
    '}\n' +
    'float fbm(vec2 p){\n' +
    '  float s = 0.0, a = 0.5;\n' +
    '  for (int i = 0; i < 8; i++) { if (i >= uOctaves) break; s += a * vnoise(p); p *= uLacunarity; a *= uGain; }\n' +
    '  return s;\n' +
    '}\n' +
    'vec3 sand(vec2 uv){\n' +
    '  vec2 p = uv * vec2(uAspect, 1.0);\n' +
    '  float rip = fbm(p * uRippleScale + fbm(p * uWarpScale) * uWarp);\n' +
    '  float band = 0.5 + 0.5 * sin(rip * uBandFreq + p.x * uBandSkew);\n' +
    '  vec3 b = mix(uSandHi, uSandLo, rip);\n' +
    '  b = mix(b, b * (1.0 + uBandGain), band);\n' +
    '  return b + (vnoise(p * uGrainScale) - 0.5) * uGrainAmp;\n' +
    '}\n' +
    'void main(){\n' +
    '  vec2 uv = vUv, t = uTexel;\n' +
    '  float hc = texture(uState, uv).r;\n' +
    '  float hl = texture(uState, uv - vec2(t.x, 0.0)).r, hr = texture(uState, uv + vec2(t.x, 0.0)).r;\n' +
    '  float hu = texture(uState, uv + vec2(0.0, t.y)).r, hd = texture(uState, uv - vec2(0.0, t.y)).r;\n' +
    '  float hpp = texture(uState, uv + t).r, hmm = texture(uState, uv - t).r;\n' +
    '  float hpm = texture(uState, uv + vec2(t.x, -t.y)).r, hmp = texture(uState, uv + vec2(-t.x, t.y)).r;\n' +
    '  float hx = (hr - hl) * 0.5, hy = (hu - hd) * 0.5;\n' +
    '  float hxx = hr - 2.0 * hc + hl, hyy = hu - 2.0 * hc + hd, hxy = (hpp - hpm - hmp + hmm) * 0.25;\n' +
    '  float jxx = 1.0 - uCausticA * hxx, jyy = 1.0 - uCausticA * hyy, jxy = -uCausticA * hxy;\n' +
    '  float det = jxx * jyy - jxy * jxy;\n' +
    '  float ca = clamp(1.0 / max(abs(det), uDetFloor), 0.0, uClamp1);\n' +
    '  ca = clamp(pow(ca, uContrast), 0.0, uClamp2);\n' +
    '  vec2 land = uv + vec2(hx, hy) * uParallax;\n' +
    '  vec3 col = sand(land) * (uFloorBase + ca * uCausticGain);\n' +
    '  col += uVeinColor * max(ca - uVeinThresh, 0.0) * uVeinGain;\n' +
    '  float depth = clamp(uBaseDepth - hc * uDepthScale + fbm(land * uDepthNoise) * uDepthNoiseAmp, 0.2, 3.0);\n' +
    '  col *= exp(-uAbsorb * depth * uAbsorbScale);\n' +
    '  col += uDeepColor * depth * uDeepGain;\n' +
    '  vec3 N = normalize(vec3(-hx * uNScale, -hy * uNScale, 1.0)), V = vec3(0.0, 0.0, 1.0);\n' +
    '  vec3 s1 = normalize(uSun1 + vec3(0.0, 0.0, 1e-4));\n' +
    '  vec3 s2 = normalize(uSun2 + vec3(0.0, 0.0, 1e-4));\n' +
    '  float sp = pow(max(dot(N, normalize(s1 + V)), 0.0), uSpec1)\n' +
    '           + pow(max(dot(N, normalize(s2 + V)), 0.0), uSpec2) * uSpec2Gain;\n' +
    '  col += sp * uGlintColor * uGlintGain;\n' +
    '  col = mix(col, uSkyColor, pow(1.0 - N.z, uFresnelPow) * uFresnelGain);\n' +
    '  col *= mix(uVigDark, uVigBright, smoothstep(uVigOuter, uVigInner, length((uv - 0.5) * vec2(uAspect, 1.0))));\n' +
    '  col = vec3(1.0) - exp(-col * uExposure);\n' +
    '  col += (hash(uv * uResolution + fract(uTime)) - 0.5) * uGrain;\n' +
    '  frag = vec4(pow(max(col, vec3(0.0)), vec3(uGamma)), 1.0);\n' +
    '}';

  function clamp(v, a, b) { return Math.min(Math.max(v, a), b); }

  function ghostPos(t, speed) {
    var k = 6.283185307;
    var x = 0.5 + 0.3 * Math.sin(t * 0.037 * k * speed) + 0.12 * Math.sin(t * 0.011 * k * speed + 1.7);
    var y = 0.5 + 0.28 * Math.cos(t * 0.043 * k * speed) + 0.13 * Math.cos(t * 0.017 * k * speed + 4.1);
    return [clamp(x, 0.06, 0.94), clamp(y, 0.06, 0.94)];
  }
  function brushStrength(speed, p) { return Math.min(p.brushBase + speed * p.brushGain, p.brushMax); }
  function approach(cur, target, dt, dur) {
    var step = dt / Math.max(dur, 0.05);
    return cur + Math.max(-step, Math.min(step, target - cur));
  }

  // ---------------------------------------------------------------------------
  function start() {
    var root = document.documentElement;
    var canvas = document.querySelector('[data-caustic-bg]');
    if (!canvas) return;

    var SIM_RES = 256;
    // Render below native resolution: caustics are soft and this keeps a
    // full-viewport fragment shader cheap on high-DPI screens.
    var RENDER_SCALE = 0.7;

    var reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    var params = null;
    function currentParams() {
      var isDark = root.classList.contains('dark');
      return Object.assign({}, DEFAULTS, isDark ? PRESETS.dark : PRESETS.light);
    }
    params = currentParams();
    document.addEventListener('themechange', function () {
      params = currentParams();
      if (reduceMq.matches && paintOnce) paintOnce();
    });

    var gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' });
    if (!gl) return fallback();
    var extFloat = gl.getExtension('EXT_color_buffer_float');
    var extHalf = gl.getExtension('EXT_color_buffer_half_float');
    if (!extFloat && !extHalf) return fallback();
    gl.getExtension('OES_texture_half_float_linear');

    function fallback() { canvas.classList.add('is-fallback'); }

    function compile(type, src) {
      var s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error('caustic-bg:', gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    }
    function link(vs, fs) {
      var v = compile(gl.VERTEX_SHADER, vs), f = compile(gl.FRAGMENT_SHADER, fs);
      if (!v || !f) return null;
      var p = gl.createProgram();
      gl.attachShader(p, v); gl.attachShader(p, f);
      gl.linkProgram(p);
      gl.deleteShader(v); gl.deleteShader(f);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        console.error('caustic-bg:', gl.getProgramInfoLog(p));
        return null;
      }
      return p;
    }

    var simProg = link(VERT, SIM_FRAG), paintProg = link(VERT, PAINT_FRAG);
    if (!simProg || !paintProg) return fallback();

    function findUniforms(prog, tuned, named) {
      var t = tuned.map(function (u) { return [gl.getUniformLocation(prog, uName(u[0])), u[0], u[1]]; });
      var n = {};
      named.forEach(function (k) { n[k] = gl.getUniformLocation(prog, k); });
      return { tuned: t, named: n };
    }
    var simU = findUniforms(simProg, SIM_UNIFORMS, ['uState', 'uTexel', 'uAspect', 'uDropCount', 'uDrops']);
    var paintU = findUniforms(paintProg, PAINT_UNIFORMS, ['uState', 'uTexel', 'uResolution', 'uTime', 'uAspect']);

    function upload(set, p) {
      set.tuned.forEach(function (e) {
        var loc = e[0], key = e[1], kind = e[2], val = p[key];
        if (kind === 'c') gl.uniform3f(loc, val[0] / 255, val[1] / 255, val[2] / 255);
        else if (kind === 'v') gl.uniform3f(loc, val[0], val[1], val[2]);
        else if (kind === 'i') gl.uniform1i(loc, val | 0);
        else gl.uniform1f(loc, val);
      });
    }

    function makeTarget() {
      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, SIM_RES, SIM_RES, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex: tex, fbo: fbo };
    }
    var targets = [makeTarget(), makeTarget()];
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return fallback();
    targets.forEach(function (t) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
      gl.viewport(0, 0, SIM_RES, SIM_RES);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    var vao = gl.createVertexArray();
    var cur = 0;
    var cssW = 1, cssH = 1;

    function resize() {
      cssW = Math.max(window.innerWidth, 1);
      cssH = Math.max(window.innerHeight, 1);
      var dpr = Math.min(window.devicePixelRatio || 1, 2) * RENDER_SCALE;
      var w = Math.max(Math.floor(cssW * dpr), 2), h = Math.max(Math.floor(cssH * dpr), 2);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    }
    resize();
    window.addEventListener('resize', function () { resize(); if (reduceMq.matches && paintOnce) paintOnce(); });

    // ---- drops (ripple sources) ----
    var dropBuf = new Float32Array(MAX_DROPS * 4);
    var drops = [];
    function addDrop(x, y, strength, radius) {
      if (drops.length < MAX_DROPS) drops.push([x, y, strength, radius]);
    }
    function flushDrops() {
      var n = Math.min(drops.length, MAX_DROPS);
      for (var i = 0; i < n; i++) dropBuf.set(drops[i], i * 4);
      drops = [];
      return n;
    }

    // ambient rain
    var sources = [], ambientCount = 0;
    function seedSources(n) {
      sources = [];
      for (var i = 0; i < n; i++) {
        sources.push({
          px: 0.2 + 0.6 * Math.random(), py: 0.2 + 0.6 * Math.random(),
          ax: 0.1 + 0.1 * Math.random(), ay: 0.1 + 0.1 * Math.random(),
          sx: 0.05 + 0.08 * Math.random(), sy: 0.05 + 0.08 * Math.random(),
          phx: Math.random() * 6.28, phy: Math.random() * 6.28,
          next: Math.random() * 1.2, period: 0.7 + Math.random() * 1.1
        });
      }
    }
    seedSources(params.ambientCount);
    ambientCount = params.ambientCount;

    var t0 = performance.now();
    function clock() { return (performance.now() - t0) / 1000; }

    // ---- pointer (window-level, since the canvas sits behind the content) ----
    var lastX = 0.5, lastY = 0.5, havePrev = false, pressed = false, lastPointerT = -1e9;
    function toUv(e) {
      return [clamp(e.clientX / cssW, 0, 1), clamp(1 - e.clientY / cssH, 0, 1)];
    }
    window.addEventListener('pointermove', function (e) {
      var uv = toUv(e);
      if (havePrev && (pressed || e.pointerType === 'mouse')) {
        var d = Math.hypot(uv[0] - lastX, uv[1] - lastY);
        addDrop(uv[0], uv[1], brushStrength(d, params), params.brushRadius);
      }
      lastX = uv[0]; lastY = uv[1]; havePrev = true; lastPointerT = clock();
    }, { passive: true });
    window.addEventListener('pointerdown', function (e) {
      var uv = toUv(e);
      pressed = true;
      addDrop(uv[0], uv[1], params.clickStrength, params.clickRadius);
      lastX = uv[0]; lastY = uv[1]; havePrev = true; lastPointerT = clock();
    }, { passive: true });
    function release() { pressed = false; }
    window.addEventListener('pointerup', release, { passive: true });
    window.addEventListener('pointercancel', release, { passive: true });
    document.addEventListener('pointerleave', function () { pressed = false; havePrev = false; });

    // ---- idle motion ----
    var ghostMix = 0, ghostLX = 0.5, ghostLY = 0.5, ghostInit = false;
    function stirAmbient(now, dt) {
      var p = params;
      if (!p.ambient) return;
      if (p.ambientCount !== ambientCount) { seedSources(p.ambientCount); ambientCount = p.ambientCount; }
      var idle = now - lastPointerT > p.idle;
      sources.forEach(function (s) {
        s.next -= dt;
        if (s.next > 0) return;
        s.next = s.period / Math.max(p.ambientRate, 0.05) * (0.7 + Math.random() * 0.6);
        var x = clamp(s.px + s.ax * Math.sin(now * s.sx * 6.28 + s.phx), 0.06, 0.94);
        var y = clamp(s.py + s.ay * Math.cos(now * s.sy * 6.28 + s.phy), 0.06, 0.94);
        addDrop(x, y, p.ambientStrength * (idle ? 1 : p.drivenMult), 0.03 + Math.random() * 0.02);
      });
    }
    function stirGhost(now, dt) {
      var p = params;
      var active = p.ghost && now - lastPointerT > p.ghostReturn;
      ghostMix = approach(ghostMix, active ? 1 : 0, dt, p.ghostFade);
      var g = ghostPos(now, p.ghostSpeed);
      if (!ghostInit) { ghostLX = g[0]; ghostLY = g[1]; ghostInit = true; }
      if (ghostMix > 0.001) {
        var d = Math.hypot(g[0] - ghostLX, g[1] - ghostLY);
        var s = brushStrength(d, p) * ghostMix * p.ghostGain;
        if (s > 1e-4) addDrop(g[0], g[1], s, p.brushRadius);
      }
      ghostLX = g[0]; ghostLY = g[1];
    }

    // ---- sim + paint ----
    function stepOnce(dt) {
      var now = clock();
      stirAmbient(now, dt);
      stirGhost(now, dt);
      var n = flushDrops();
      var src = targets[cur], dst = targets[cur ^ 1];
      gl.useProgram(simProg);
      gl.bindVertexArray(vao);
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo);
      gl.viewport(0, 0, SIM_RES, SIM_RES);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, src.tex);
      gl.uniform1i(simU.named.uState, 0);
      gl.uniform2f(simU.named.uTexel, 1 / SIM_RES, 1 / SIM_RES);
      gl.uniform1f(simU.named.uAspect, cssW / cssH);
      gl.uniform1i(simU.named.uDropCount, n);
      gl.uniform4fv(simU.named.uDrops, dropBuf);
      upload(simU, params);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      cur ^= 1;
    }
    function paint() {
      gl.useProgram(paintProg);
      gl.bindVertexArray(vao);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, targets[cur].tex);
      gl.uniform1i(paintU.named.uState, 0);
      gl.uniform2f(paintU.named.uTexel, 1 / SIM_RES, 1 / SIM_RES);
      gl.uniform2f(paintU.named.uResolution, canvas.width, canvas.height);
      gl.uniform1f(paintU.named.uTime, clock());
      gl.uniform1f(paintU.named.uAspect, cssW / cssH);
      upload(paintU, params);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    var paintOnce = paint;

    // warm-up so the first frame already has ripples
    for (var i = 0; i < 6; i++) {
      addDrop(0.2 + 0.6 * Math.random(), 0.2 + 0.6 * Math.random(), 0.05 + 0.07 * Math.random(), 0.035 + 0.03 * Math.random());
      if (i % 3 === 2) stepOnce(1 / 60);
    }
    for (var j = 0; j < 26; j++) stepOnce(1 / 60);

    canvas.classList.add('is-ready');

    var raf = 0, prev = performance.now(), acc = 0;
    function frame(ts) {
      raf = 0;
      var dt = (ts - prev) / 1000;
      if (dt > 0.25) dt = 0.25;
      prev = ts;
      var step = 1 / Math.max(params.simRate, 1);
      acc += dt;
      var sub = 0;
      while (acc >= step && sub < params.maxSub) { stepOnce(step); acc -= step; sub++; }
      if (sub === 0 && acc > 0) { stepOnce(step); acc = 0; }
      paint();
      raf = requestAnimationFrame(frame);
    }
    function run() {
      if (reduceMq.matches) { paint(); return; }
      if (!raf) { prev = performance.now(); raf = requestAnimationFrame(frame); }
    }
    reduceMq.addEventListener('change', function () {
      if (reduceMq.matches) { if (raf) cancelAnimationFrame(raf); raf = 0; paint(); } else run();
    });

    canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    });
    // On restore, a reload is the simplest way to rebuild every GL resource.
    canvas.addEventListener('webglcontextrestored', function () { location.reload(); });

    run();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
