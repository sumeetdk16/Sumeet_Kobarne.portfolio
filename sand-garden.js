/* ==========================================================================
   Raked Sand Garden — vanilla port of "Raked Sand Garden Background" by
   Kedhareswer Naidu (21st.dev, MIT). A karesansui gravel bed seen from above
   under a low sun: furrows across the bed, rings round each stone, moss at the
   stones' feet, every furrow lit and shadowed per pixel. Drag to rake.

   The heightfield helpers (rsg*) are the original's, de-typed. The WebGL
   renderer and pointer driver are rebuilt for this site.

   Usage:  <div data-sand-garden='{"stones":3,"seed":7}'></div>
   Options: light ("auto"|"day"|"night"), stones (0–5), groove (px), tines,
            interactive, seed. "auto" follows .dark on <html>.
   The gravel only changes while you drag. The lit gravel is cached in an
   offscreen texture; a stroke relights just the patch it touched.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- garden */

  function rsgRandom(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rsgCell(w, h, groove, dpr) {
    dpr = dpr || 1;
    return Math.max(dpr >= 2 ? 1 : 1.5, Math.min(Math.sqrt((w * h) / 420000), groove / 4.5));
  }

  function rsgHash(i, j) {
    var n = Math.imul(i, 374761393) + Math.imul(j, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function rsgNoise(x, y) {
    var ix = Math.floor(x), iy = Math.floor(y);
    var fx = x - ix, fy = y - iy;
    var ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    var a = rsgHash(ix, iy) + (rsgHash(ix + 1, iy) - rsgHash(ix, iy)) * ux;
    var b = rsgHash(ix, iy + 1) + (rsgHash(ix + 1, iy + 1) - rsgHash(ix, iy + 1)) * ux;
    return a + (b - a) * uy;
  }

  function rsgFurrow(u, groove, depth) {
    var t = 0.5 + 0.5 * Math.cos((2 * Math.PI * u) / groove);
    return -depth * Math.pow(t, 1.5);
  }

  function rsgStones(groups, seed, w, h) {
    var rnd = rsgRandom(seed * 7919 + 13);
    // [x, y, size, tall, squash, lean, moss, companions]
    var plan = [
      [0.07, 0.84, 1.45, 1.0, 0.82, 0, 0.3, 2],
      [0.8, 0.17, 1.15, 0.5, 0.52, 0.6, 0.2, 1],
      [0.6, 0.86, 1.0, 0.2, 0.74, 0, 0, 0],
      [0.36, 0.18, 0.8, 0.85, 0.85, 0, 0.3, 1],
      [0.96, 0.86, 0.9, 0.45, 0.6, -0.5, 0.25, 0]
    ];
    var base = Math.max(20, Math.min(84, Math.min(w, h) * 0.066));
    var out = [];
    var n = Math.max(0, Math.min(5, Math.round(groups)));
    for (var g = 0; g < n; g++) {
      var P = plan[g];
      var ax = P[0], ay = P[1], size = P[2], tall = P[3], sq = P[4], lean = P[5], moss = P[6], comp = P[7];
      var r = base * size * (0.92 + rnd() * 0.16);
      var x = (ax + (rnd() - 0.5) * 0.03) * w;
      var y = (ay + (rnd() - 0.5) * 0.03) * h;
      var mw = r * moss;
      out.push({ x: x, y: y, r: r, e: sq * (0.94 + rnd() * 0.12), a: rnd() * Math.PI, p1: rnd() * 6.28, p2: rnd() * 6.28, tall: tall, lean: lean, moss: mw });
      for (var c = 0; c < comp; c++) {
        var ang = (0.15 + rnd() * 0.7) * Math.PI * (ay < 0.5 ? -1 : 1);
        var cr = r * (0.34 + rnd() * 0.18);
        var dist = r * 0.9 + cr * (0.9 + rnd() * 0.5);
        out.push({ x: x + Math.cos(ang) * dist, y: y + Math.sin(ang) * dist, r: cr, e: 0.7 + rnd() * 0.25, a: rnd() * Math.PI, p1: rnd() * 6.28, p2: rnd() * 6.28, tall: 0.45 + rnd() * 0.3, lean: rnd() - 0.5, moss: mw * 0.8 });
      }
    }
    return out;
  }

  function rsgRim(s, th) {
    return 1 + 0.08 * Math.sin(2 * th + s.p2) + 0.08 * Math.sin(3 * th + s.p1) + 0.05 * Math.sin(5 * th + s.p2 * 1.7);
  }

  function rsgMossAt(s, th) {
    if (s.moss <= 0) return 0;
    var lump = rsgNoise(Math.cos(th) * 1.6 + s.p1 * 3, Math.sin(th) * 1.6 + s.p2 * 3);
    return s.moss * (0.15 + 1.0 * lump + 1.1 * Math.max(0, Math.cos(th + s.a + 2.42)));
  }

  function rsgLocal(s, x, y) {
    var dx = x - s.x, dy = y - s.y;
    var c = Math.cos(s.a), si = Math.sin(s.a);
    var lx = dx * c + dy * si;
    var ly = (-dx * si + dy * c) / s.e;
    return [lx, ly, Math.atan2(ly, lx)];
  }

  function rsgLay(F, gw, gh, cell, stones, groove, tines, depth) {
    var n = gw * gh;
    var dist = new Float32Array(n).fill(1e9);
    var mean = 0, s, k, i, j;
    for (k = 0; k < stones.length; k++) mean += stones[k].r / (stones.length || 1);
    var blend = mean * 0.8 + groove;
    var ring = groove * Math.min(tines, 4);
    for (var si0 = 0; si0 < stones.length; si0++) {
      s = stones[si0];
      var pts = [];
      var steps = 200;
      var c = Math.cos(s.a), sn = Math.sin(s.a);
      for (k = 0; k < steps; k++) {
        var th0 = (k / steps) * Math.PI * 2;
        var rr = s.r * rsgRim(s, th0) + rsgMossAt(s, th0);
        var plx = Math.cos(th0) * rr, ply = Math.sin(th0) * rr * s.e;
        pts.push(s.x + plx * c - ply * sn, s.y + plx * sn + ply * c);
      }
      var reach = s.r * 1.25 + s.moss * 2.3 + ring + groove * 2;
      var i0 = Math.max(0, Math.floor((s.x - reach) / cell));
      var i1 = Math.min(gw - 1, Math.ceil((s.x + reach) / cell));
      var j0 = Math.max(0, Math.floor((s.y - reach) / cell));
      var j1 = Math.min(gh - 1, Math.ceil((s.y + reach) / cell));
      for (j = j0; j <= j1; j++) {
        var y = (j + 0.5) * cell;
        for (i = i0; i <= i1; i++) {
          var x = (i + 0.5) * cell;
          var best = 1e18;
          for (k = 0; k < pts.length; k += 2) {
            var ddx = x - pts[k], ddy = y - pts[k + 1];
            var d2 = ddx * ddx + ddy * ddy;
            if (d2 < best) best = d2;
          }
          var L = rsgLocal(s, x, y);
          var lx = L[0], ly = L[1], th = L[2];
          var rad = Math.hypot(lx, ly);
          var rim = s.r * rsgRim(s, th);
          var d = rad < rim + rsgMossAt(s, th) ? -Math.sqrt(best) : Math.sqrt(best);
          var p = j * gw + i;
          var a0 = dist[p];
          var kk = Math.max(0, blend - Math.abs(a0 - d)) / blend;
          dist[p] = Math.min(a0, d) - kk * kk * blend * 0.25;
          var q = rad / rim;
          if (q < 1.02) {
            var along = Math.max(-1, Math.min(1, lx / (s.r * 1.1)));
            var crown = 1 + s.lean * along * 0.9;
            var shape = Math.pow(Math.max(0, 1 - Math.min(1, q) * Math.min(1, q)), s.tall > 0.7 ? 0.26 : 0.42);
            var crag = (1 - Math.abs(2 * rsgNoise(x * 0.045 + s.p1, y * 0.045) - 1)) * 0.7 + (1 - Math.abs(2 * rsgNoise(x * 0.11, y * 0.11 + s.p2) - 1)) * 0.3;
            var top = s.r * s.tall * shape * crown * (0.85 + 0.3 * rsgNoise(x * 0.018 + s.p2, y * 0.018)) + crag * Math.min(5, s.r * (0.02 + 0.03 * Math.min(1, s.tall)));
            var m = Math.max(0, Math.min(1, (1.02 - q) / 0.05));
            F[p * 4] = Math.max(F[p * 4], top * m);
            F[p * 4 + 1] = Math.max(F[p * 4 + 1], m);
          }
        }
      }
    }
    var gap = groove * 0.3;
    for (j = 0; j < gh; j++) {
      var yy = (j + 0.5) * cell;
      for (i = 0; i < gw; i++) {
        var pp = j * gw + i;
        var xx = (i + 0.5) * cell;
        if (F[pp * 4 + 1] >= 0.999) { F[pp * 4 + 3] = 1; continue; }
        var wob = (rsgNoise(xx * 0.0022, yy * 0.0016) - 0.5) * groove * 0.9 + (rsgNoise(xx * 0.012, yy * 0.01 + 3.7) - 0.5) * groove * 0.12;
        var line = rsgFurrow(yy + wob, groove, depth);
        var swell = (rsgNoise(xx * 0.006, yy * 0.006) - 0.5) * depth * 0.35;
        var hgt = line + swell;
        var moss = 0;
        var dd = dist[pp];
        if (dd < 1e8) {
          var rag = (rsgNoise(xx * 0.06, yy * 0.06) - 0.5) * 5;
          if (dd < rag) {
            moss = Math.max(0, Math.min(1, (rag - dd) / 3)) * (1 - F[pp * 4 + 1]);
            var mound = depth * 0.2 + rsgNoise(xx * 0.2, yy * 0.2) * 2 + rsgNoise(xx * 0.6, yy * 0.6) * 0.8;
            hgt = hgt * (1 - moss) + mound * moss;
          }
          var u = dd - gap;
          if (u < ring + groove) {
            var rings = (u < 0 ? 0 : rsgFurrow(u - groove * 0.5, groove, depth)) + swell;
            var b = Math.max(0, Math.min(1, (u - ring + groove * 0.15) / (groove * 0.3)));
            var blended = rings * (1 - b) + line * b;
            var berm = depth * 0.3 * Math.exp(-Math.pow((u - ring) / (groove * 0.28), 2));
            var wgt = 1 - moss;
            hgt = hgt * (1 - wgt) + (blended + berm) * wgt;
          }
        }
        F[pp * 4] = F[pp * 4 + 1] > 0 ? Math.max(F[pp * 4], hgt) : hgt;
        F[pp * 4 + 2] = moss;
        F[pp * 4 + 3] = dd < 1e8 ? Math.max(0, Math.min(1, (ring + groove * 0.6 - (dd - gap)) / (groove * 0.3))) : 0;
      }
    }
  }

  function rsgStamp(F, gw, gh, cell, cx, cy, dx, dy, along, groove, tines, depth, press) {
    if (press === undefined) press = 1;
    var half = (groove * tines) / 2;
    var shoulder = groove * 0.5;
    var pr = Math.max(0, Math.min(1, press));
    var reach = (half + shoulder) * Math.sqrt(Math.max(0.12, pr));
    var R = reach + along;
    var i0 = Math.max(0, Math.floor((cx - R) / cell));
    var i1 = Math.min(gw - 1, Math.ceil((cx + R) / cell));
    var j0 = Math.max(0, Math.floor((cy - R) / cell));
    var j1 = Math.min(gh - 1, Math.ceil((cy + R) / cell));
    if (i0 > i1 || j0 > j1) return null;
    var nx = -dy, ny = dx;
    var first = -((tines - 1) / 2) * groove;
    for (var j = j0; j <= j1; j++) {
      var y = (j + 0.5) * cell - cy;
      for (var i = i0; i <= i1; i++) {
        var x = (i + 0.5) * cell - cx;
        var a = x * dx + y * dy;
        if (a > along || a < -along) continue;
        var u = x * nx + y * ny;
        var au = Math.abs(u);
        if (au > reach) continue;
        var p = (j * gw + i) * 4;
        var keep = Math.max(F[p + 1], F[p + 2], F[p + 3]);
        if (keep > 0.98) continue;
        var wa = Math.min(1, 2 - (2 * Math.abs(a)) / along);
        var edge = Math.min(1, (reach - au) / (groove * 0.25));
        var k = Math.min(1, wa * edge) * (1 - keep);
        var target = au <= half ? rsgFurrow(u - first, groove, depth) : depth * 0.3 * Math.sin(Math.PI * Math.min(1, (au - half) / shoulder));
        F[p] += (target - F[p]) * k;
      }
    }
    return [j0, j1];
  }

  function rsgBerm(F, gw, gh, cell, cx, cy, dx, dy, groove, tines, depth) {
    var half = (groove * tines) / 2;
    var R = half + groove * 1.6;
    var i0 = Math.max(0, Math.floor((cx - R) / cell));
    var i1 = Math.min(gw - 1, Math.ceil((cx + R) / cell));
    var j0 = Math.max(0, Math.floor((cy - R) / cell));
    var j1 = Math.min(gh - 1, Math.ceil((cy + R) / cell));
    if (i0 > i1 || j0 > j1) return null;
    for (var j = j0; j <= j1; j++) {
      var y = (j + 0.5) * cell - cy;
      for (var i = i0; i <= i1; i++) {
        var x = (i + 0.5) * cell - cx;
        var a = x * dx + y * dy;
        var u = (x * -dy + y * dx) / half;
        if (Math.abs(u) > 1.15 || a < -groove * 0.3) continue;
        var p = (j * gw + i) * 4;
        if (Math.max(F[p + 1], F[p + 2], F[p + 3]) > 0.02) continue;
        var front = groove * (0.35 + 0.5 * (1 - u * u));
        var across = Math.max(0, Math.min(1, (1.15 - Math.abs(u)) / 0.3));
        var heap = depth * (0.3 + 0.2 * (1 - u * u)) * Math.exp(-Math.pow((a - front) / (groove * 0.4), 2)) * across;
        if (heap > 0.01) F[p] = Math.max(F[p], heap);
      }
    }
    return [j0, j1];
  }

  function rsgScale(w, h, dpr, soft) {
    var budget = soft ? 600000 : 2200000;
    return Math.max(0.5, Math.min(dpr, 2, Math.sqrt(budget / Math.max(1, w * h))));
  }

  /* ----------------------------------------------------------------- looks */

  var DAY = {
    sun: [-0.62, -0.55, 0.42], sunCol: [1.9, 1.75, 1.52], sky: [0.42, 0.46, 0.53],
    sand: [0.84, 0.83, 0.8], rock: [0.4, 0.39, 0.37], moss: [0.21, 0.26, 0.14],
    wood: [0.47, 0.36, 0.26], cane: [0.74, 0.65, 0.47], night: 0
  };
  var NIGHT = {
    sun: [0.6, -0.55, 0.3], sunCol: [0.8, 0.83, 0.9], sky: [0.085, 0.09, 0.105],
    sand: [0.8, 0.8, 0.8], rock: [0.55, 0.55, 0.56], moss: [0.34, 0.42, 0.27],
    wood: [0.56, 0.42, 0.3], cane: [0.78, 0.68, 0.5], night: 1
  };

  var CSS = [
    '.rsg-root{position:relative;width:100%;overflow:hidden;isolation:isolate;touch-action:pan-y;user-select:none;-webkit-user-select:none}',
    '.rsg-root canvas{position:absolute;inset:0;display:block;width:100%;height:100%;max-width:none}',
    '.rsg-root.rsg-live canvas{cursor:none}',
    '.rsg-fallback{position:absolute;inset:0;background-color:#d6d0c2;background-image:repeating-linear-gradient(180deg,rgba(255,255,255,.35) 0 3px,rgba(0,0,0,.08) 6px,rgba(0,0,0,.16) 9px,rgba(255,255,255,.2) 14px)}',
    '.rsg-night .rsg-fallback{background-color:#1d2330;background-image:repeating-linear-gradient(180deg,rgba(255,255,255,.08) 0 3px,rgba(0,0,0,.2) 9px,rgba(255,255,255,.05) 14px)}'
  ].join('');

  var LABEL = 'A raked gravel garden seen from above. Drag across it to rake new furrows.';

  var VERT = '#version 300 es\nin vec2 aPos;void main(){gl_Position=vec4(aPos,0.,1.);}';

  var COMMON = [
    '#version 300 es',
    'precision highp float;',
    'uniform vec2 uRes;',
    'uniform float uDpr, uGroove, uTines, uNight;',
    'uniform vec3 uSun, uSunCol, uSky;',
    'out vec4 outColor;',
    'float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }',
    'float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);',
    '  return mix(mix(h12(i), h12(i + vec2(1, 0)), u.x), mix(h12(i + vec2(0, 1)), h12(i + vec2(1, 1)), u.x), u.y); }',
    'vec3 tone(vec3 c){ return c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); }',
    'vec2 pix(){ return vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr; }'
  ].join('\n');

  // Pass 1: the lit gravel. Expensive (a shadow march per pixel), so it is drawn once and
  // then only inside the patch a stroke has just changed, into an offscreen texture.
  var GROUND = COMMON + '\n' + [
    'uniform sampler2D uTex;',
    'uniform vec2 uTs;',
    'uniform float uCell, uMaxH;',
    'uniform vec3 uSand, uRock, uMoss;',
    'vec4 F(vec2 p){ return texture(uTex, p / (uCell * uTs)); }',
    'float H(vec2 p){ return texture(uTex, p / (uCell * uTs)).r; }',
    'float shade(vec2 p, vec3 s){',
    '  vec2 dir = normalize(s.xy); float slope = s.z / length(s.xy);',
    '  float h0 = H(p) + .12;',
    '  float maxT = min(700., (uMaxH - h0) / slope + 2.);',
    '  float res = 1., t = .5;',
    '  for (int i = 0; i < 72; i++) {',
    '    if (t > maxT || res < .02) break;',
    '    float d = h0 + t * slope - H(p + dir * t);',
    '    res = min(res, clamp(.5 + d / (.55 + t * .07), 0., 1.));',
    '    t += max(.45 * uCell, t * .085);',
    '  }',
    '  return res * res * (3. - 2. * res);',
    '}',
    'void main(){',
    '  vec2 p = pix();',
    '  vec3 s = normalize(uSun);',
    '  vec4 f = F(p);',
    '  float e = uCell * .8;',
    '  float gx = (H(p + vec2(e, 0)) - H(p - vec2(e, 0))) / (2. * e);',
    '  float gy = (H(p + vec2(0, e)) - H(p - vec2(0, e))) / (2. * e);',
    '  vec3 n = normalize(vec3(-gx, -gy, 1.));',
    '  float grain = vn(p * .7) * .6 + vn(p * 2.1) * .4;',
    '  vec3 sand = uSand * (.9 + .14 * grain);',
    '  float pk = h12(floor(p * .55));',
    '  sand *= pk > .955 ? .72 : (pk < .03 ? 1.08 : 1.);',
    '  sand *= 1. - .05 * uNight * vn(p * .02);',
    '  vec3 rock = uRock * (.78 + .4 * vn(p * .09) + .12 * vn(p * .5));',
    '  rock = mix(rock, rock * vec3(1.12, 1.1, .92), smoothstep(.62, .75, vn(p * .13 + 7.)));',
    '  vec3 moss = uMoss * (.7 + .55 * vn(p * .35) + .2 * vn(p * 1.3));',
    '  vec3 alb = mix(mix(sand, rock, f.g), moss, f.b);',
    '  float r0 = uGroove * .45;',
    '  float avg = .25 * (H(p + vec2(r0, 0)) + H(p - vec2(r0, 0)) + H(p + vec2(0, r0)) + H(p - vec2(0, r0)));',
    '  float ao = clamp(1. + (f.r - avg) * .07, .55, 1.12);',
    '  float sh = shade(p, s);',
    '  float diff = max(dot(n, s), 0.) * sh;',
    '  float amb = .55 + .45 * n.z;',
    '  vec3 col = alb * (uSunCol * diff * .62 + uSky * amb * ao * 1.05);',
    '  vec3 hv = normalize(s + vec3(0, 0, 1));',
    '  col += f.g * uSunCol * pow(max(dot(n, hv), 0.), 24.) * .08 * sh;',
    '  vec2 uv = p * uDpr / uRes;',
    '  float vg = smoothstep(1.25, .35, length((uv - .5) * vec2(1., 1.25)));',
    '  col *= mix(.8, 1., vg);',
    '  col *= mix(vec3(1.), vec3(.86, .93, 1.1), uNight);',
    '  col = tone(col);',
    '  col += (h12(gl_FragCoord.xy) - .5) / 255.;',
    '  outColor = vec4(clamp(col, 0., 1.), 1.);',
    '}'
  ].join('\n');

  // Pass 2, every frame: the cached gravel plus the rake and its shadow. Cheap.
  var SCREEN = COMMON + '\n' + [
    'uniform sampler2D uGround;',
    'uniform vec3 uWood, uCane;',
    'uniform vec4 uRake;',   // head centre xy (css px), travel direction zw
    'uniform vec2 uRakeP;',  // visibility, lift (0 pressed … 1 raised)
    'float sdBox(vec2 p, vec2 b, float r){ vec2 d = abs(p) - b + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }',
    'vec2 rakeLocal(vec2 p, float sc){ vec2 d = uRake.zw; vec2 n = vec2(-d.y, d.x); vec2 q = p - uRake.xy; return vec2(dot(q, d), dot(q, n)) / sc; }',
    'float headSd(vec2 l){ float hl = uGroove * uTines * .5 + uGroove * .35; float th = uGroove * .3; return sdBox(l, vec2(th, hl), th * .5); }',
    'float handleSd(vec2 l){ float hw = max(2.2, uGroove * .16); float L = 340.; return sdBox(l - vec2(L * .5 + uGroove * .1, 0.), vec2(L * .5, hw), hw); }',
    'void main(){',
    '  vec3 col = texelFetch(uGround, ivec2(gl_FragCoord.xy), 0).rgb;',
    '  float vis = uRakeP.x;',
    '  if (vis > .001) {',
    '    vec2 p = pix();',
    '    vec3 s = normalize(uSun);',
    '    float lift = uRakeP.y;',
    '    float sc = 1. + .05 * lift;',
    '    vec2 sxy = s.xy / s.z;',
    '    float eH = 3. + 18. * lift;',
    '    float aP = dot(p - uRake.xy, uRake.zw);',
    '    float eHd = eH + 5. + max(0., aP) * .32;',
    '    float shH = 1. - smoothstep(-1.5 - eH * .08, 1.5 + eH * .08, headSd(rakeLocal(p + sxy * eH, sc)));',
    '    float shL = 1. - smoothstep(-1.5 - eHd * .05, 1.5 + eHd * .05, handleSd(rakeLocal(p + sxy * eHd, sc)));',
    '    col *= 1. - vis * .45 * max(shH, shL);',
    '    vec2 l = rakeLocal(p, sc);',
    '    float aa = 1. / (uDpr * sc);',
    '    float hdl = handleSd(l);',
    '    float hw = max(2.2, uGroove * .16);',
    '    float cu = clamp(l.y / hw, -1., 1.);',
    '    vec2 dn = vec2(-uRake.w, uRake.z);',
    '    vec3 cn = normalize(vec3(dn * cu, sqrt(1. - cu * cu) + .05));',
    '    float node = smoothstep(.85, 1., abs(sin(l.x * .045)));',
    '    vec3 cane = uCane * (.88 + .12 * vn(vec2(l.x * .2, l.y))) * (1. - .25 * node);',
    '    vec3 cCol = tone(cane * (uSunCol * max(dot(cn, s), 0.) * .6 + uSky * .9));',
    '    col = mix(col, cCol, vis * (1. - smoothstep(-aa, aa, hdl)));',
    '    float hd = headSd(l);',
    '    float th = uGroove * .3;',
    '    vec3 wood = uWood * (.8 + .25 * vn(vec2(l.x * .9, l.y * .05)) + .1 * sin(l.y * .5 + vn(l * .1) * 6.));',
    '    float bev = clamp(-hd / (th * .6), 0., 1.);',
    '    float bx = l.x >= 0. ? 1. : -1.;',
    '    vec3 bnW = normalize(vec3(uRake.zw * bx * (1. - bev), 1.));',
    '    vec3 wCol = tone(wood * (uSunCol * max(dot(bnW, s), 0.) * .6 + uSky * .9));',
    '    float tu = l.y + (uTines - 1.) * .5 * uGroove;',
    '    float ti = clamp(floor(tu / uGroove + .5), 0., uTines - 1.);',
    '    float dw = length(vec2(l.x, tu - ti * uGroove));',
    '    wCol = mix(wCol, wCol * .7, (1. - smoothstep(th * .42, th * .42 + aa, dw)) * .8);',
    '    col = mix(col, wCol, vis * (1. - smoothstep(-aa, aa, hd)));',
    '  }',
    '  outColor = vec4(col, 1.);',
    '}'
  ].join('\n');

  /* ---------------------------------------------------------------- sound */
  // Gravel under a rake, synthesised: a soft hiss of sand with a few dull pebble rolls,
  // on a seamless loop, filtered warm. Driven once per frame from a smoothed drag speed
  // with gentle ramps only (never cancelled), so it swells and fades without clicks.
  // Honours the site's mute (localStorage "sound" = "off") and reduced motion.
  var Scrape = (function () {
    var ctx = null, src = null, gain = null, lp = null, lp2 = null, idle = 0, sm = 0, base = 1;
    function allowed() {
      try { if (localStorage.getItem('sound') === 'off') return false; } catch (e) {}
      return !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
    function noise(c) {
      var sr = c.sampleRate, len = Math.floor(sr * 3), X = Math.floor(sr * 0.25);
      var tmp = new Float32Array(len + X);
      var rnd = rsgRandom(4242), gAmp = 0, gEnv = 0, gDecay = 0.99, l1 = 0, l2 = 0, g1 = 0, wob = 0;
      for (var i = 0; i < tmp.length; i++) {
        var w = rnd() * 2 - 1;
        l1 += (w - l1) * 0.16;
        l2 += (l1 - l2) * 0.28;                              // rounded hiss
        wob += ((rnd() * 2 - 1) - wob) * 0.0004;             // slow unevenness, like grains shifting
        if (rnd() < 0.0005) { gAmp = 0.08 + rnd() * 0.16; gDecay = 0.988 + rnd() * 0.008; }
        gEnv += (gAmp - gEnv) * 0.05;
        gAmp *= gDecay;
        g1 += ((rnd() * 2 - 1) * gEnv - g1) * 0.18;          // dull pebble roll
        tmp[i] = l2 * (1 + wob * 6) * 1.1 + g1 * 0.6;
      }
      // Seamless loop: crossfade the extra tail into the head (equal power).
      var b = c.createBuffer(1, len, sr), d = b.getChannelData(0);
      for (var k = 0; k < len; k++) d[k] = tmp[k];
      for (var j = 0; j < X; j++) {
        var t = j / X;
        d[j] = tmp[j] * Math.sin(t * Math.PI / 2) + tmp[len + j] * Math.cos(t * Math.PI / 2);
      }
      return b;
    }
    function ensure() {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; }
      src = ctx.createBufferSource();
      src.buffer = noise(ctx);
      src.loop = true;
      var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 140; hp.Q.value = 0.5;
      var body = ctx.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 600; body.Q.value = 0.6; body.gain.value = 3;
      lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1000; lp.Q.value = 0.4;
      lp2 = ctx.createBiquadFilter(); lp2.type = 'lowpass'; lp2.frequency.value = 2000; lp2.Q.value = 0.4;
      gain = ctx.createGain(); gain.gain.value = 0;
      src.connect(hp); hp.connect(body); body.connect(lp); lp.connect(lp2); lp2.connect(gain); gain.connect(ctx.destination);
      src.start();
      return true;
    }
    return {
      start: function () {
        if (!allowed() || !ensure()) return;
        clearTimeout(idle);
        sm = 0;
        base = 0.9 + Math.random() * 0.1;
      },
      // Called every frame while dragging. speed: CSS px per second; dt: ms since last frame.
      update: function (speed, dt) {
        if (!ctx || !gain) return;
        if (!allowed()) { gain.gain.setTargetAtTime(0, ctx.currentTime, 0.1); return; }
        var target = Math.min(1, speed / 1000);
        sm += (target - sm) * (1 - Math.exp(-dt / (target > sm ? 90 : 160)));   // swell a bit faster than it fades
        var t = ctx.currentTime;
        gain.gain.setTargetAtTime(0.11 * Math.sqrt(sm), t, 0.06);
        lp.frequency.setTargetAtTime(900 + 1200 * sm, t, 0.1);
        lp2.frequency.setTargetAtTime(1800 + 1500 * sm, t, 0.1);
        src.playbackRate.setTargetAtTime(base * (0.92 + 0.14 * sm), t, 0.15);
      },
      stop: function () {
        if (!ctx || !gain) return;
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.14);
        sm = 0;
        clearTimeout(idle);
        idle = setTimeout(function () { if (ctx && ctx.state === 'running') ctx.suspend(); }, 1500);
      }
    };
  })();

  /* ---------------------------------------------------------------- mount */

  var cssDone = false;
  function injectCss() {
    if (cssDone) return;
    cssDone = true;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function fallback(root, canvas) {
    if (canvas) canvas.remove();
    var fb = document.createElement('div');
    fb.className = 'rsg-fallback';
    root.insertBefore(fb, root.firstChild);
  }

  function mount(root, opts) {
    injectCss();
    opts = opts || {};
    var light = opts.light || 'auto';
    var nStones = opts.stones == null ? 3 : opts.stones;
    var tines = opts.tines == null ? 6 : Math.max(2, Math.round(opts.tines));
    var interactive = opts.interactive !== false;
    var seed = opts.seed == null ? 1 : opts.seed;

    root.classList.add('rsg-root');
    root.setAttribute('role', 'img');
    root.setAttribute('aria-label', LABEL);

    function isNight() {
      return light === 'night' || (light === 'auto' && document.documentElement.classList.contains('dark'));
    }
    function syncNight() { root.classList.toggle('rsg-night', isNight()); }
    syncNight();
    if (light === 'auto') {
      new MutationObserver(function () {
        syncNight();
        if (onTheme) onTheme();
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    }
    var onTheme = null;

    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    root.insertBefore(canvas, root.firstChild);
    var gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: false });
    if (!gl) { fallback(root, canvas); return; }

    var soft = false;
    try {
      var dbg = gl.getExtension('WEBGL_debug_renderer_info');
      soft = /swiftshader|llvmpipe|software|basic render/i.test(String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : ''));
    } catch (e) {}

    function compile(type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      return sh;
    }
    function program(fs, names) {
      var pr = gl.createProgram();
      gl.attachShader(pr, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, fs));
      gl.bindAttribLocation(pr, 0, 'aPos');
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      var u = { prog: pr };
      names.forEach(function (k) { u[k] = gl.getUniformLocation(pr, k); });
      return u;
    }
    var BASE = ['uRes', 'uDpr', 'uGroove', 'uTines', 'uNight', 'uSun', 'uSunCol', 'uSky'];
    var G, S;
    try {
      G = program(GROUND, BASE.concat(['uTex', 'uTs', 'uCell', 'uMaxH', 'uSand', 'uRock', 'uMoss']));
      S = program(SCREEN, BASE.concat(['uGround', 'uWood', 'uCane', 'uRake', 'uRakeP']));
    } catch (err) {
      console.warn('[sand-garden]', err);
      fallback(root, canvas);
      return;
    }

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    function mkTex(unit, filter) {
      var t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    }
    var hTex = mkTex(0, gl.LINEAR);   // heightfield
    var gTex = mkTex(1, gl.NEAREST);  // cached lit gravel
    var fbo = gl.createFramebuffer();

    gl.useProgram(G.prog); gl.uniform1i(G.uTex, 0);
    gl.useProgram(S.prog); gl.uniform1i(S.uGround, 1);

    // Garden state
    var W = 0, Hh = 0, scale = 1, cell = 1, gw = 0, gh = 0, groove = 20, depth = 4, F = null, maxH = 10;
    var rowLo = Infinity, rowHi = -1;               // heightfield rows to upload
    var dx0 = Infinity, dy0 = Infinity, dx1 = -Infinity, dy1 = -Infinity; // gravel to relight, css px
    var full = true, built = false;

    function setBase(u) {
      var L = isNight() ? NIGHT : DAY;
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform1f(u.uDpr, scale);
      gl.uniform1f(u.uGroove, groove);
      gl.uniform1f(u.uTines, tines);
      gl.uniform1f(u.uNight, L.night);
      gl.uniform3fv(u.uSun, L.sun); gl.uniform3fv(u.uSunCol, L.sunCol); gl.uniform3fv(u.uSky, L.sky);
    }
    function setUniforms() {
      var L = isNight() ? NIGHT : DAY;
      gl.useProgram(G.prog);
      setBase(G);
      gl.uniform2f(G.uTs, gw, gh);
      gl.uniform1f(G.uCell, cell);
      gl.uniform1f(G.uMaxH, maxH + 1);
      gl.uniform3fv(G.uSand, L.sand); gl.uniform3fv(G.uRock, L.rock); gl.uniform3fv(G.uMoss, L.moss);
      gl.useProgram(S.prog);
      setBase(S);
      gl.uniform3fv(S.uWood, L.wood); gl.uniform3fv(S.uCane, L.cane);
    }

    function build() {
      var r = root.getBoundingClientRect();
      W = Math.max(1, r.width); Hh = Math.max(1, r.height);
      var dpr = window.devicePixelRatio || 1;
      scale = rsgScale(W, Hh, dpr, soft);
      canvas.width = Math.round(W * scale);
      canvas.height = Math.round(Hh * scale);
      groove = opts.groove || Math.max(14, Math.min(26, Math.round(Math.min(W, Hh * 2.2) / 40)));
      depth = groove * 0.2;
      cell = rsgCell(W, Hh, groove, dpr);
      gw = Math.ceil(W / cell); gh = Math.ceil(Hh / cell);
      F = new Float32Array(gw * gh * 4);
      rsgLay(F, gw, gh, cell, rsgStones(nStones, seed, W, Hh), groove, tines, depth);
      maxH = depth;
      for (var i = 0; i < F.length; i += 4) if (F[i] > maxH) maxH = F[i];
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, hTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, gw, gh, 0, gl.RGBA, gl.FLOAT, F);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, gTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gTex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      setUniforms();
      if (!rk.placed) {
        rk.placed = true;
        rk.x = rk.tx = W * 0.66; rk.y = rk.ty = Hh * 0.42;
        rk.dx = 0.94; rk.dy = -0.34;
      } else {
        rk.x = rk.tx = Math.min(W - 10, rk.x); rk.y = rk.ty = Math.min(Hh - 10, rk.y);
      }
      built = true;
      full = true;
      rowLo = Infinity; rowHi = -1;
      request();
    }

    onTheme = function () { if (built) { setUniforms(); full = true; request(); } };

    function touch(rg, cx, cy, R) {
      if (!rg) return;
      if (rg[0] < rowLo) rowLo = rg[0];
      if (rg[1] > rowHi) rowHi = rg[1];
      if (cx - R < dx0) dx0 = cx - R;
      if (cy - R < dy0) dy0 = cy - R;
      if (cx + R > dx1) dx1 = cx + R;
      if (cy + R > dy1) dy1 = cy + R;
    }

    // Rake state
    // The rake always stays in the garden: resting where it was left, raised to follow the
    // pointer, lowered into the gravel only while dragging.
    var rk = { x: 0, y: 0, vx: 0, vy: 0, dx: 1, dy: 0, vis: 1, visT: 1, lift: 0.2, press: 0, down: false, hover: false, placed: false, lastX: 0, lastY: 0, pid: null, tx: 0, ty: 0 };
    function restLift() { return rk.down ? 0 : (rk.hover ? 1 : 0.2); }

    // Drags the pressed rake from its last point to (tx, ty), stamping fresh furrows as it goes.
    function rakeTo(tx, ty) {
      var sx = tx - rk.lastX, sy = ty - rk.lastY;
      var dist = Math.hypot(sx, sy);
      if (dist < 0.5) return;
      var ux = sx / dist, uy = sy / dist;
      // Don't touch the gravel until the stroke has a direction; then start square to it,
      // so a stroke never begins with the head swinging round from its resting angle.
      if (!rk.started) {
        if (dist < groove * 0.4) return;
        rk.started = true;
        rk.dx = ux; rk.dy = uy;
      }
      var step = Math.max(cell, groove * 0.2);
      var nst = Math.ceil(dist / step);
      var turn = Math.min(1, step / (groove * 0.4));
      var along = dist / nst;
      var R = (groove * tines) / 2 + groove * 0.5 + along;
      var halfW = (groove * tines) / 2 + groove * 0.5;
      for (var k = 1; k <= nst; k++) {
        var t = k / nst;
        var cx = rk.lastX + sx * t, cy = rk.lastY + sy * t;
        var ndx = rk.dx + (ux - rk.dx) * turn, ndy = rk.dy + (uy - rk.dy) * turn;
        var nl = Math.hypot(ndx, ndy) || 1;
        ndx /= nl; ndy /= nl;
        // On a turn the outer end of the head sweeps farther than its centre: lengthen the
        // stamp to match, so the outside of a curve has no unraked slivers.
        var dth = Math.acos(Math.max(-1, Math.min(1, ndx * rk.dx + ndy * rk.dy)));
        rk.dx = ndx; rk.dy = ndy;
        var len = along + halfW * dth;
        rk.press = Math.min(1, rk.press + along / (groove * 2));
        touch(rsgStamp(F, gw, gh, cell, cx, cy, rk.dx, rk.dy, len, groove, tines, depth, rk.press), cx, cy, R + halfW * dth);
      }
      rk.lastX = tx; rk.lastY = ty;
    }

    // Upload changed heightfield rows, then relight only the patch that changed
    // (padded by how far a fresh ridge's shadow can fall).
    function relight() {
      if (rowHi >= rowLo) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, hTex);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, rowLo, gw, rowHi - rowLo + 1, gl.RGBA, gl.FLOAT, F, rowLo * gw * 4);
        rowLo = Infinity; rowHi = -1;
      }
      if (!full && dx1 < dx0) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(G.prog);
      if (!full) {
        var pad = depth * 8 + 8;
        var x0 = Math.max(0, Math.floor((dx0 - pad) * scale));
        var x1 = Math.min(canvas.width, Math.ceil((dx1 + pad) * scale));
        var y0 = Math.max(0, Math.floor((dy0 - pad) * scale));
        var y1 = Math.min(canvas.height, Math.ceil((dy1 + pad) * scale));
        if (x1 > x0 && y1 > y0) {
          gl.enable(gl.SCISSOR_TEST);
          gl.scissor(x0, canvas.height - y1, x1 - x0, y1 - y0);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          gl.disable(gl.SCISSOR_TEST);
        }
      } else {
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      full = false;
      dx0 = dy0 = Infinity; dx1 = dy1 = -Infinity;
    }

    // Render loop: runs only while something moves, then holds the frame.
    var raf = 0;
    function request() { if (!raf) { if (!rk.down && !rk.hover) lastTick = 0; raf = requestAnimationFrame(tick); } }
    var lastTick = 0;
    function tick(now) {
      raf = 0;
      if (!built) return;
      var dt = lastTick ? Math.max(4, Math.min(50, now - lastTick)) : 16;
      lastTick = now;
      var more = false;
      // The rake glides after the pointer (frame-rate independent easing), so a jerky
      // mouse still draws clean curves and the rake never jumps.
      var gap = Math.hypot(rk.tx - rk.x, rk.ty - rk.y);
      var moved = 0;
      if (rk.down || rk.hover) {
        if (gap > 0.25 || Math.hypot(rk.vx, rk.vy) > 4) {
          // Critically damped spring: velocity stays continuous, so the path has no kinks
          // and every turn is a curve the rake head can follow square-on.
          var w = rk.down ? 17 : 22, nx = rk.x, ny = rk.y;
          for (var ss = 0; ss < dt; ss += 4) {
            var h = Math.min(4, dt - ss) / 1000;
            rk.vx += (w * w * (rk.tx - nx) - 2 * w * rk.vx) * h;
            rk.vy += (w * w * (rk.ty - ny) - 2 * w * rk.vy) * h;
            nx += rk.vx * h; ny += rk.vy * h;
          }
          moved = Math.hypot(nx - rk.x, ny - rk.y);
          if (rk.down && rk.started) {
            rakeTo(nx, ny);
          } else if (moved > 0.05) {
            if (rk.down) rakeTo(nx, ny);
            // Raised: turn the head toward the direction of travel, gently.
            var k = 1 - Math.exp(-moved / 45);
            var ndx = rk.dx + ((nx - rk.x) / moved - rk.dx) * k, ndy = rk.dy + ((ny - rk.y) / moved - rk.dy) * k;
            var nl = Math.hypot(ndx, ndy) || 1;
            rk.dx = ndx / nl; rk.dy = ndy / nl;
          }
          rk.x = nx; rk.y = ny;
          more = true;
        }
      }
      if (rk.down) { Scrape.update((moved / dt) * 1000, dt); more = true; }
      var dv = rk.visT - rk.vis;
      if (Math.abs(dv) > 0.01) { rk.vis += dv * (1 - Math.exp(-dt / 60)); more = true; } else rk.vis = rk.visT;
      var lt = restLift();
      var dl = lt - rk.lift;
      if (Math.abs(dl) > 0.005) { rk.lift += dl * (1 - Math.exp(-dt / 70)); more = true; } else rk.lift = lt;
      relight();
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(S.prog);
      gl.uniform4f(S.uRake, rk.x, rk.y, rk.dx, rk.dy);
      gl.uniform2f(S.uRakeP, rk.vis, rk.lift);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (more) request();
    }

    // Pointer: the rake appears only while dragging.
    function local(ev) {
      var r = root.getBoundingClientRect();
      return [ev.clientX - r.left, ev.clientY - r.top];
    }
    if (interactive) {
      root.classList.add('rsg-live');
      root.addEventListener('pointerenter', function (ev) {
        if (ev.pointerType === 'touch') return;
        rk.hover = true; request();
      });
      root.addEventListener('pointerleave', function () {
        if (rk.down) return;
        rk.hover = false; rk.tx = rk.x; rk.ty = rk.y; rk.vx = rk.vy = 0; request();
      });
      root.addEventListener('pointerdown', function (ev) {
        if (ev.button !== 0 || !built) return;
        var p = local(ev);
        rk.down = true; rk.pid = ev.pointerId; rk.press = 0; rk.started = false;
        // Lower the rake where it is (it's already gliding after the pointer), then follow.
        if (!rk.hover) { rk.x = p[0]; rk.y = p[1]; rk.vx = rk.vy = 0; }
        rk.lastX = rk.x; rk.lastY = rk.y;
        rk.tx = p[0]; rk.ty = p[1];
        rk.visT = 1;
        root.classList.add('rsg-down');
        Scrape.start();
        root.dispatchEvent(new CustomEvent('sandgarden:rake', { bubbles: true }));
        try { root.setPointerCapture(ev.pointerId); } catch (e) {}
        request();
      });
      root.addEventListener('pointermove', function (ev) {
        if (!built) return;
        var p = local(ev);
        if (rk.down) {
          if (ev.pointerId !== rk.pid) return;
        } else {
          if (ev.pointerType === 'touch') return;
          rk.hover = true;   // raised: the rake follows, no gravel moves
        }
        rk.tx = p[0]; rk.ty = p[1];
        request();
      });
      function release(ev, keep) {
        if (!rk.down || ev.pointerId !== rk.pid) return;
        rk.down = false;
        if (keep && rk.started && rk.press > 0.3) {
          touch(rsgBerm(F, gw, gh, cell, rk.lastX, rk.lastY, rk.dx, rk.dy, groove, tines, depth), rk.lastX, rk.lastY, (groove * tines) / 2 + groove * 1.6);
        }
        rk.press = 0;
        if (ev.pointerType === 'touch') { rk.hover = false; rk.tx = rk.x; rk.ty = rk.y; rk.vx = rk.vy = 0; }
        root.classList.remove('rsg-down');
        Scrape.stop();
        request();
      }
      root.addEventListener('pointerup', function (ev) { release(ev, true); });
      root.addEventListener('pointercancel', function (ev) { release(ev, false); });
    }

    // Lay the garden out when it nears the viewport, in idle time so scrolling stays smooth.
    var io = new IntersectionObserver(function (es) {
      if (built || !es.some(function (en) { return en.isIntersecting; })) return;
      io.disconnect();
      (window.requestIdleCallback || function (f) { return setTimeout(f, 1); })(build, { timeout: 600 });
    }, { rootMargin: '600px 0px' });
    io.observe(root);

    var lastW = 0, rT = 0;
    new ResizeObserver(function () {
      var w = root.getBoundingClientRect().width;
      if (!built || Math.abs(w - lastW) < 2) { lastW = w; return; }
      lastW = w;
      clearTimeout(rT);
      rT = setTimeout(build, 180);
    }).observe(root);

    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); built = false; });
  }

  function boot() {
    var els = document.querySelectorAll('[data-sand-garden]');
    for (var i = 0; i < els.length; i++) {
      var cfg = {};
      try { cfg = JSON.parse(els[i].getAttribute('data-sand-garden') || '{}'); } catch (e) {}
      mount(els[i], cfg);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
