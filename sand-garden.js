/* ==========================================================================
   Raked Sand Garden — vanilla port of "Raked Sand Garden Background" by
   Kedhareswer Naidu (21st.dev, MIT). A karesansui gravel bed seen from above
   under a low sun: furrows across the bed, rings round each stone, moss at the
   stones' feet, every furrow lit and shadowed per pixel. Drag to rake.

   The heightfield helpers (rsg*) are the original's, de-typed. The WebGL
   renderer and pointer driver are rebuilt for this site.

   Usage:  <div data-sand-garden='{"stones":3,"seed":7}'></div>
   Options: light ("auto"|"day"|"night"), stones (0–5), groove (px), tines,
            autoRake, interactive, seed. "auto" follows .dark on <html>.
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

  function rsgClearPath(F, gw, gh, cell, w, h, reach) {
    var best = [h * 0.5, 0];
    var fewest = Infinity;
    var ycs = [0.5, 0.46, 0.54, 0.42, 0.58];
    var ams = [0.065, 0.045, 0.03, 0.015, 0];
    for (var a = 0; a < ycs.length; a++) {
      for (var b = 0; b < ams.length; b++) {
        var yc = ycs[a], am = ams[b];
        var hits = 0;
        for (var x = 0; x < w; x += cell * 3) {
          var e = (x + 0.12 * w) / (1.24 * w);
          var cy = (yc + Math.sin(e * Math.PI * 2) * am) * h;
          var i = Math.floor(x / cell);
          for (var o = -reach; o <= reach; o += cell * 2) {
            var j = Math.floor((cy + o) / cell);
            if (j >= 0 && j < gh && i < gw && F[(j * gw + i) * 4 + 3] > 0.01) hits++;
          }
        }
        if (hits < fewest) { fewest = hits; best = [yc * h, am * h]; }
        if (!hits) return best;
      }
    }
    return best;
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

  var FRAG = [
    '#version 300 es',
    'precision highp float;',
    'uniform sampler2D uTex;',
    'uniform vec2 uRes, uTs;',
    'uniform float uDpr, uCell, uGroove, uTines, uNight, uMaxH;',
    'uniform vec3 uSun, uSunCol, uSky, uSand, uRock, uMoss, uWood, uCane;',
    'uniform vec4 uRake;',   // head centre xy (css px), travel direction zw
    'uniform vec3 uRakeP;',  // visibility, lift (0 pressed … 1 raised), unused
    'out vec4 outColor;',
    'vec4 F(vec2 p){ return texture(uTex, p / (uCell * uTs)); }',
    'float H(vec2 p){ return texture(uTex, p / (uCell * uTs)).r; }',
    'float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }',
    'float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);',
    '  return mix(mix(h12(i), h12(i + vec2(1, 0)), u.x), mix(h12(i + vec2(0, 1)), h12(i + vec2(1, 1)), u.x), u.y); }',
    'float sdBox(vec2 p, vec2 b, float r){ vec2 d = abs(p) - b + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }',

    // Shadow cast by the gravel and stones: march toward the sun over the heightfield.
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

    // The rake, seen from above: a cedar head across the stroke, a cane handle toward the gardener.
    'vec2 rakeLocal(vec2 p, float sc){ vec2 d = uRake.zw; vec2 n = vec2(-d.y, d.x); vec2 q = p - uRake.xy; return vec2(dot(q, d), dot(q, n)) / sc; }',
    'float headSd(vec2 l){ float half_ = uGroove * uTines * .5 + uGroove * .35; float th = uGroove * .3; return sdBox(l, vec2(th, half_), th * .5); }',
    'float handleSd(vec2 l){ float hw = max(2.2, uGroove * .16); float L = 340.; return sdBox(l - vec2(L * .5 + uGroove * .1, 0.), vec2(L * .5, hw), hw); }',

    'void main(){',
    '  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;',
    '  vec3 s = normalize(uSun);',
    '  vec4 f = F(p);',
    '  float e = uCell * .8;',
    '  float gx = (H(p + vec2(e, 0)) - H(p - vec2(e, 0))) / (2. * e);',
    '  float gy = (H(p + vec2(0, e)) - H(p - vec2(0, e))) / (2. * e);',
    '  vec3 n = normalize(vec3(-gx, -gy, 1.));',

    // Albedo: pale gravel with grain and the odd dark or bright pebble; stone; moss.
    '  float grain = vn(p * .7) * .6 + vn(p * 2.1) * .4;',
    '  vec3 sand = uSand * (.9 + .14 * grain);',
    '  float pk = h12(floor(p * .55));',
    '  sand *= pk > .955 ? .72 : (pk < .03 ? 1.08 : 1.);',
    '  sand *= 1. - .05 * uNight * vn(p * .02);',
    '  vec3 rock = uRock * (.78 + .4 * vn(p * .09) + .12 * vn(p * .5));',
    '  rock = mix(rock, rock * vec3(1.12, 1.1, .92), smoothstep(.62, .75, vn(p * .13 + 7.)));',
    '  vec3 moss = uMoss * (.7 + .55 * vn(p * .35) + .2 * vn(p * 1.3));',
    '  vec3 alb = mix(sand, rock, f.g);',
    '  alb = mix(alb, moss, f.b);',

    // Cavity: troughs and stone feet catch less sky.
    '  float r0 = uGroove * .45;',
    '  float avg = .25 * (H(p + vec2(r0, 0)) + H(p - vec2(r0, 0)) + H(p + vec2(0, r0)) + H(p - vec2(0, r0)));',
    '  float ao = clamp(1. + (f.r - avg) * .07, .55, 1.12);',

    '  float sh = shade(p, s);',
    '  float diff = max(dot(n, s), 0.) * sh;',
    '  float amb = .55 + .45 * n.z;',
    '  vec3 col = alb * (uSunCol * diff * .62 + uSky * amb * ao * 1.05);',
    // A little sheen on the stones.
    '  vec3 hv = normalize(s + vec3(0, 0, 1));',
    '  col += f.g * uSunCol * pow(max(dot(n, hv), 0.), 24.) * .08 * sh;',

    // Rake: its shadow first, then the rake itself.
    '  float vis = uRakeP.x;',
    '  if (vis > .001) {',
    '    float lift = uRakeP.y;',
    '    float sc = 1. + .05 * lift;',
    '    vec2 sxy = s.xy / s.z;',
    '    float eH = 3. + 18. * lift;',
    '    float aP = dot(p - uRake.xy, uRake.zw);',
    '    float eHd = eH + 5. + max(0., aP) * .32;',
    '    float shH = 1. - smoothstep(-1.5 - eH * .08, 1.5 + eH * .08, headSd(rakeLocal(p + sxy * eH, sc)));',
    '    float shL = 1. - smoothstep(-1.5 - eHd * .05, 1.5 + eHd * .05, handleSd(rakeLocal(p + sxy * eHd, sc)));',
    '    col *= 1. - vis * .5 * max(shH, shL);',
    '    vec2 l = rakeLocal(p, sc);',
    '    float aa = 1. / (uDpr * sc);',
    // handle: a lit cylinder
    '    float hdl = handleSd(l);',
    '    float hw = max(2.2, uGroove * .16);',
    '    float cu = clamp(l.y / hw, -1., 1.);',
    '    vec2 dn = vec2(-uRake.w, uRake.z);',
    '    vec3 cn = normalize(vec3(dn * cu, sqrt(1. - cu * cu) + .05));',
    '    float node = smoothstep(.85, 1., abs(sin(l.x * .045)));',
    '    vec3 cane = uCane * (.88 + .12 * vn(vec2(l.x * .2, l.y))) * (1. - .25 * node);',
    '    vec3 cCol = cane * (uSunCol * max(dot(cn, s), 0.) * .6 + uSky * .9);',
    '    col = mix(col, cCol, vis * (1. - smoothstep(-aa, aa, hdl)));',
    // head: cedar bar, grain along its length, bevelled edges, dowel tops of the tines
    '    float hd = headSd(l);',
    '    float th = uGroove * .3;',
    '    vec3 wood = uWood * (.8 + .25 * vn(vec2(l.x * .9, l.y * .05)) + .1 * sin(l.y * .5 + vn(l * .1) * 6.));',
    '    float bev = clamp(-hd / (th * .6), 0., 1.);',
    '    vec2 bn2 = normalize(vec2(l.x, 0.) + 1e-4);',
    '    vec3 bnW = normalize(vec3(uRake.zw * bn2.x * (1. - bev), 1.));',
    '    vec3 wCol = wood * (uSunCol * max(dot(bnW, s), 0.) * .6 + uSky * .9);',
    '    float tine = uGroove;',
    '    float tu = l.y + (uTines - 1.) * .5 * tine;',
    '    float ti = clamp(floor(tu / tine + .5), 0., uTines - 1.);',
    '    float dw = length(vec2(l.x, tu - ti * tine));',
    '    wCol = mix(wCol, wCol * .7, (1. - smoothstep(th * .42, th * .42 + aa, dw)) * .8);',
    '    col = mix(col, wCol, vis * (1. - smoothstep(-aa, aa, hd)));',
    '  }',

    // Soft vignette, a cool cast at night, then a filmic curve.
    '  vec2 uv = p * uDpr / uRes;',
    '  float vg = smoothstep(1.25, .35, length((uv - .5) * vec2(1., 1.25)));',
    '  col *= mix(.8, 1., vg);',
    '  col *= mix(vec3(1.), vec3(.86, .93, 1.1), uNight);',
    '  col = col * (2.51 * col + .03) / (col * (2.43 * col + .59) + .14);',
    '  col += (h12(gl_FragCoord.xy) - .5) / 255.;',
    '  outColor = vec4(clamp(col, 0., 1.), 1.);',
    '}'
  ].join('\n');

  /* ---------------------------------------------------------------- mount */

  var cssDone = false;
  function injectCss() {
    if (cssDone) return;
    cssDone = true;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function mount(root, opts) {
    injectCss();
    opts = opts || {};
    var light = opts.light || 'auto';
    var nStones = opts.stones == null ? 3 : opts.stones;
    var tines = opts.tines == null ? 6 : Math.max(2, Math.round(opts.tines));
    var autoRake = opts.autoRake !== false && !reduced;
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

    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    root.appendChild(canvas);
    var gl = canvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
    if (!gl) {
      canvas.remove();
      var fb = document.createElement('div');
      fb.className = 'rsg-fallback';
      root.appendChild(fb);
      if (light === 'auto') new MutationObserver(syncNight).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      return;
    }

    var soft = false;
    try {
      var dbg = gl.getExtension('WEBGL_debug_renderer_info');
      var ren = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '';
      soft = /swiftshader|llvmpipe|software|basic render/i.test(String(ren));
    } catch (e) {}

    function compile(type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      return sh;
    }
    var prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.bindAttribLocation(prog, 0, 'aPos');
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (err) {
      console.warn('[sand-garden]', err);
      canvas.remove();
      var fb2 = document.createElement('div');
      fb2.className = 'rsg-fallback';
      root.appendChild(fb2);
      return;
    }
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    var U = {};
    ['uTex', 'uRes', 'uTs', 'uDpr', 'uCell', 'uGroove', 'uTines', 'uNight', 'uMaxH', 'uSun', 'uSunCol', 'uSky', 'uSand', 'uRock', 'uMoss', 'uWood', 'uCane', 'uRake', 'uRakeP'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });

    var tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(U.uTex, 0);

    // Garden state
    var W = 0, Hh = 0, scale = 1, cell = 1, gw = 0, gh = 0, groove = 20, depth = 4, F = null, maxH = 10;
    var dirtyLo = Infinity, dirtyHi = -1;
    var built = false, autoDone = !autoRake;

    function setLook() {
      var L = isNight() ? NIGHT : DAY;
      gl.uniform3fv(U.uSun, L.sun); gl.uniform3fv(U.uSunCol, L.sunCol); gl.uniform3fv(U.uSky, L.sky);
      gl.uniform3fv(U.uSand, L.sand); gl.uniform3fv(U.uRock, L.rock); gl.uniform3fv(U.uMoss, L.moss);
      gl.uniform3fv(U.uWood, L.wood); gl.uniform3fv(U.uCane, L.cane); gl.uniform1f(U.uNight, L.night);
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
      var stones = rsgStones(nStones, seed, W, Hh);
      rsgLay(F, gw, gh, cell, stones, groove, tines, depth);
      maxH = depth;
      for (var i = 0; i < F.length; i += 4) if (F[i] > maxH) maxH = F[i];
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, gw, gh, 0, gl.RGBA, gl.FLOAT, F);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform2f(U.uTs, gw, gh);
      gl.uniform1f(U.uDpr, scale);
      gl.uniform1f(U.uCell, cell);
      gl.uniform1f(U.uGroove, groove);
      gl.uniform1f(U.uTines, tines);
      gl.uniform1f(U.uMaxH, maxH + 1);
      setLook();
      built = true;
      dirtyLo = Infinity; dirtyHi = -1;
      request();
    }

    function markRows(rg) {
      if (!rg) return;
      if (rg[0] < dirtyLo) dirtyLo = rg[0];
      if (rg[1] > dirtyHi) dirtyHi = rg[1];
    }

    function flush() {
      if (dirtyHi < dirtyLo) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, dirtyLo, gw, dirtyHi - dirtyLo + 1, gl.RGBA, gl.FLOAT, F, dirtyLo * gw * 4);
      dirtyLo = Infinity; dirtyHi = -1;
    }

    // Rake state
    var rk = { x: 0, y: 0, dx: 1, dy: 0, vis: 0, visT: 0, lift: 1, press: 0, down: false, lastX: 0, lastY: 0, pid: null };

    // Drags the pressed rake from its last point to (tx, ty), stamping fresh furrows as it goes.
    function rakeTo(tx, ty) {
      var sx = tx - rk.lastX, sy = ty - rk.lastY;
      var dist = Math.hypot(sx, sy);
      if (dist < 0.5) return;
      var step = Math.max(cell, groove * 0.22);
      var nst = Math.ceil(dist / step);
      var ux = sx / dist, uy = sy / dist;
      var turn = Math.min(1, step / (groove * 1.4));
      for (var k = 1; k <= nst; k++) {
        var t = k / nst;
        var cx = rk.lastX + sx * t, cy = rk.lastY + sy * t;
        var ndx = rk.dx + (ux - rk.dx) * turn, ndy = rk.dy + (uy - rk.dy) * turn;
        var nl = Math.hypot(ndx, ndy) || 1;
        rk.dx = ndx / nl; rk.dy = ndy / nl;
        rk.press = Math.min(1, rk.press + (dist / nst) / (groove * 2));
        markRows(rsgStamp(F, gw, gh, cell, cx, cy, rk.dx, rk.dy, dist / nst, groove, tines, depth, rk.press));
      }
      rk.lastX = tx; rk.lastY = ty;
    }

    // Opening stroke across the bed, on a path clear of every island's rings.
    var auto = null;
    function startAuto() {
      if (autoDone || !built) return;
      autoDone = true;
      var reach = groove * tines / 2 + groove * 0.5;
      var cp = rsgClearPath(F, gw, gh, cell, W, Hh, reach);
      var x0 = -0.12 * W;
      auto = { t0: performance.now(), dur: Math.max(2200, Math.min(4200, W * 2.6)), yc: cp[0], amp: cp[1] };
      rk.x = rk.lastX = x0; rk.y = rk.lastY = auto.yc + Math.sin(0) * auto.amp;
      rk.dx = 1; rk.dy = 0; rk.press = 0; rk.visT = 1; rk.vis = 1; rk.lift = 0;
      request();
    }
    function stepAuto(now) {
      var e = Math.min(1, (now - auto.t0) / auto.dur);
      var ease = e < 0.5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
      var x = -0.12 * W + ease * 1.24 * W;
      var y = auto.yc + Math.sin(ease * Math.PI * 2) * auto.amp;
      rakeTo(x, y);
      rk.x = x; rk.y = y;
      if (e >= 1) { auto = null; rk.visT = 0; rk.lift = 1; rk.press = 0; }
    }

    // Render loop: runs only while something moves, then holds the frame.
    var raf = 0, needDraw = false;
    function request() { needDraw = true; if (!raf) raf = requestAnimationFrame(tick); }
    function tick(now) {
      raf = 0;
      if (!built) return;
      var more = false;
      if (auto) { stepAuto(now); more = true; }
      var dv = rk.visT - rk.vis;
      if (Math.abs(dv) > 0.005) { rk.vis += dv * 0.18; more = true; } else rk.vis = rk.visT;
      var lt = rk.down || auto ? 0 : 1;
      var dl = lt - rk.lift;
      if (Math.abs(dl) > 0.005) { rk.lift += dl * 0.22; more = true; } else rk.lift = lt;
      flush();
      if (needDraw || more) {
        needDraw = false;
        gl.uniform4f(U.uRake, rk.x, rk.y, rk.dx, rk.dy);
        gl.uniform3f(U.uRakeP, rk.vis, rk.lift, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      if (more) raf = requestAnimationFrame(tick);
    }

    // Pointer
    function local(ev) {
      var r = root.getBoundingClientRect();
      return [ev.clientX - r.left, ev.clientY - r.top];
    }
    if (interactive) {
      root.classList.add('rsg-live');
      root.addEventListener('pointerenter', function (ev) {
        if (ev.pointerType === 'touch') return;
        var p = local(ev);
        rk.x = p[0]; rk.y = p[1]; rk.visT = 1; request();
      });
      root.addEventListener('pointermove', function (ev) {
        var p = local(ev);
        if (rk.down && ev.pointerId === rk.pid) {
          if (auto) auto = null;
          rakeTo(p[0], p[1]);
        } else if (ev.pointerType !== 'touch') {
          var mx = p[0] - rk.x, my = p[1] - rk.y, ml = Math.hypot(mx, my);
          if (ml > 1) {
            var k = Math.min(1, ml / 60);
            var ndx = rk.dx + (mx / ml - rk.dx) * k * 0.5, ndy = rk.dy + (my / ml - rk.dy) * k * 0.5;
            var nl = Math.hypot(ndx, ndy) || 1;
            rk.dx = ndx / nl; rk.dy = ndy / nl;
          }
          rk.visT = 1;
        }
        rk.x = p[0]; rk.y = p[1];
        request();
      });
      root.addEventListener('pointerdown', function (ev) {
        if (ev.button !== 0 || !built) return;
        auto = null;
        var p = local(ev);
        rk.down = true; rk.pid = ev.pointerId; rk.press = 0;
        rk.x = rk.lastX = p[0]; rk.y = rk.lastY = p[1]; rk.visT = 1;
        try { root.setPointerCapture(ev.pointerId); } catch (e) {}
        request();
      });
      function release(ev, keep) {
        if (!rk.down || ev.pointerId !== rk.pid) return;
        rk.down = false;
        if (keep && rk.press > 0.3) markRows(rsgBerm(F, gw, gh, cell, rk.lastX, rk.lastY, rk.dx, rk.dy, groove, tines, depth));
        rk.press = 0;
        if (ev.pointerType === 'touch') rk.visT = 0;
        request();
      }
      root.addEventListener('pointerup', function (ev) { release(ev, true); });
      root.addEventListener('pointercancel', function (ev) { release(ev, false); });
      root.addEventListener('pointerleave', function (ev) {
        if (rk.down || auto) return;
        rk.visT = 0; request();
      });
    }

    // Build when near the viewport; rake the opening stroke once it is on screen.
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        if (!built) build();
        if (en.intersectionRatio > 0.35) startAuto();
      });
    }, { rootMargin: '300px 0px', threshold: [0, 0.35] });
    io.observe(root);

    var lastW = 0, rT = 0;
    new ResizeObserver(function () {
      var w = root.getBoundingClientRect().width;
      if (!built || Math.abs(w - lastW) < 2) { lastW = w; return; }
      lastW = w;
      clearTimeout(rT);
      rT = setTimeout(build, 180);
    }).observe(root);

    if (light === 'auto') {
      new MutationObserver(function () {
        syncNight();
        if (built) { setLook(); request(); }
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    }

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
