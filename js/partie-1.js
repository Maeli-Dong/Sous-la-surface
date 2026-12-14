/* =========================================================
   partie-1.js — Chapitres 01 à 03
   Le hero est une vidéo (HTML) : en descendant, elle zoome et s'assombrit
   (variable CSS --dive), on plonge. Ensuite le décor est en plans :
     1. #ocean   (WebGL fait main) : dégradé de profondeur (palette Figma,
                 accroché aux chapitres), particules, ondulations du curseur
     2. #scene3d (Three.js)        : vraies bulles et vrais poissons en 3D,
                 avec perspective (parallaxe naturelle) et brume
     3. contenu  (DOM)             : titres et textes
   La vitesse de défilement est mesurée : plus on descend vite, plus les
   bulles s'étirent et les poissons nagent vite.
   Le texte reste toujours dans le HTML : sans JS, tout est lisible.
   ========================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');
  // adresse de ce fichier : sert à retrouver la bibliothèque Three.js (js/vendor/)
  const scriptURL = document.currentScript ? document.currentScript.src : location.href;

  /* ---------- Préférences de mouvement + bouton pause ---------- */
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = motionQuery.matches;
  let paused = false;
  motionQuery.addEventListener('change', (e) => { reduced = e.matches; syncVideo(); });

  const toggle = document.getElementById('motion-toggle');
  const toggleText = toggle.querySelector('.visually-hidden');
  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.setAttribute('aria-pressed', String(paused));
    toggleText.textContent = paused ? 'Relancer les animations' : 'Mettre en pause les animations';
    root.classList.toggle('is-paused', paused);
    syncVideo();
  });

  /* ---------- Éléments ---------- */
  const hero = document.getElementById('chapitre-1');
  const ch2 = document.getElementById('chapitre-2');
  const ch3 = document.getElementById('chapitre-3');
  const ch5 = document.getElementById('chapitre-5');   // « Agir » (partie 2) : la grande bulle y éclate
  const video = hero.querySelector('.hero__video');
  const nav = document.querySelector('.chapters');

  /* ---------- État partagé (px CSS, coordonnées du document) ---------- */
  const S = {
    vw: innerWidth, vh: innerHeight,
    scroll: scrollY,     // défilement réel
    vs: scrollY,         // défilement « lissé » (inertie des plans lointains)
    vel: 0,              // vitesse de défilement lissée (px/s)
    t: 0,
    heroTop: 0, heroEnd: 0, s2: 0, s3: 0, s3e: 0, s5: 0, end: 0,
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const clamp01 = (v) => clamp(v, 0, 1);
  const smooth = (a, b, v) => { const x = clamp01((v - a) / (b - a)); return x * x * (3 - 2 * x); };
  const docTop = (el) => el.getBoundingClientRect().top + scrollY;

  function measure() {
    S.vw = innerWidth;
    S.vh = innerHeight;
    S.heroTop = docTop(hero);
    S.heroEnd = S.heroTop + hero.offsetHeight;
    S.s2 = docTop(ch2);
    S.s3 = docTop(ch3);
    S.s3e = S.s3 + ch3.offsetHeight;
    S.s5 = ch5 ? docTop(ch5) : S.end;   // début du chapitre « Agir » : la bulle y éclate
    S.end = root.scrollHeight;
  }

  /* =========================================================
     1. Plongée du hero (--dive), vidéo, fil de navigation
        (point actif + ligne qui se remplit), apparition des blocs
     ========================================================= */
  // La vidéo ne tourne que si le mouvement est permis et si le hero est visible
  let lastDive = -1;
  function syncVideo() {
    if (!video) return;
    const visible = lastDive < 1;            // la plongée n'est pas finie
    if (!paused && !reduced && visible) {
      const p = video.play();
      if (p && p.catch) p.catch(() => {});   // lecture refusée : l'image d'attente reste
    } else if (!video.paused) {
      video.pause();
    }
  }

  const navLinks = [...nav.querySelectorAll('a')];
  const sections = [...document.querySelectorAll('main > section[id]')];
  let activeId = '';
  function updateNav() {
    const y = scrollY;
    const progress = clamp01(y / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4);
    nav.style.setProperty('--progress', progress);
    root.style.setProperty('--page', progress);     // jauge de profondeur (fioriture)
    // 0 en haut de page → 1 quand la scène du hero se décolle
    const dive = clamp01((y - S.heroTop) / Math.max(1, hero.offsetHeight - innerHeight));
    if (Math.abs(dive - lastDive) > 0.0005) {
      hero.style.setProperty('--dive', dive.toFixed(4));
      const crossed = (dive >= 1) !== (lastDive >= 1);
      lastDive = dive;                 // d'abord mettre à jour l'état… (bug : la vidéo restait en pause en remontant)
      if (crossed) syncVideo();        // …puis relancer ou arrêter la vidéo
    }
    const line = innerHeight * 0.5;
    let id = sections[0].id;
    for (const s of sections) if (s.getBoundingClientRect().top <= line) id = s.id;
    if (id === activeId) return;
    activeId = id;
    navLinks.forEach((a) => {
      if (a.hash === '#' + id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  let pending = [...document.querySelectorAll('.reveal')];
  const show = (el) => { el.classList.add('is-visible'); pending = pending.filter((p) => p !== el); };
  const revealObserver = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { show(e.target); revealObserver.unobserve(e.target); }
  }, { threshold: 0.2 });
  pending.forEach((el) => revealObserver.observe(el));
  // filet de sécurité (saut direct vers un chapitre)
  function checkReveals() {
    for (const el of pending) {
      const r = el.getBoundingClientRect();
      if (r.top < S.vh * 0.9 && r.bottom > 0) show(el);
    }
  }

  /* =========================================================
     2. Ondulations du curseur (onde simulée sur une grille)
     La grille suit le défilement : une onde reste « posée » sur l'eau.
     ========================================================= */
  const CELL = 6;
  const Ripple = {
    w: 0, h: 0, a: null, b: null, bytes: null, acc: 0,
    init() {
      this.w = Math.ceil(S.vw / CELL) + 2;
      this.h = Math.ceil(S.vh / CELL) + 2;
      this.a = new Float32Array(this.w * this.h);
      this.b = new Float32Array(this.w * this.h);
      this.bytes = new Uint8Array(this.w * this.h).fill(128);
      this.acc = 0;
    },
    step() {
      const { w, h } = this;
      const a = this.a, b = this.b;
      for (let y = 1; y < h - 1; y++) {
        let i = y * w + 1;
        for (let x = 1; x < w - 1; x++, i++) {
          b[i] = ((a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) * 0.5 - b[i]) * 0.982;
        }
      }
      this.a = b; this.b = a;
      const out = this.bytes, src = this.a;
      for (let i = 0; i < out.length; i++) {
        const v = 128 + src[i] * 3;
        out[i] = v < 0 ? 0 : v > 255 ? 255 : v;
      }
    },
    disturb(px, py, amp) {
      const cx = Math.round(px / CELL) + 1;
      const cy = Math.round((py + this.acc) / CELL) + 1;
      const R = 2;
      for (let dy = -R; dy <= R; dy++) {
        for (let dx = -R; dx <= R; dx++) {
          const x = cx + dx, y = cy + dy;
          if (x < 1 || y < 1 || x >= this.w - 1 || y >= this.h - 1) continue;
          const d = Math.hypot(dx, dy);
          if (d <= R) this.a[y * this.w + x] += amp * (1 - d / (R + 1));
        }
      }
    },
    scrollBy(dy) {
      this.acc += dy;
      let rows = Math.trunc(this.acc / CELL);
      if (!rows) return;
      this.acc -= rows * CELL;
      const n = this.w * this.h;
      rows = clamp(rows, -this.h, this.h);
      const off = Math.abs(rows) * this.w;
      for (const arr of [this.a, this.b]) {
        if (rows > 0) { arr.copyWithin(0, off); arr.fill(0, n - off); }
        else { arr.copyWithin(off, 0, n - off); arr.fill(0, 0, off); }
      }
    },
  };

  let lastPointer = null;
  function onPointer(x, y) {
    if (paused || reduced) { lastPointer = null; return; }
    if (lastPointer) {
      const dx = x - lastPointer.x, dy = y - lastPointer.y;
      const dist = Math.hypot(dx, dy);
      const steps = Math.min(30, Math.ceil(dist / CELL));
      const amp = Math.min(14, 4 + dist * 0.1);
      for (let s = 1; s <= steps; s++) {
        Ripple.disturb(lastPointer.x + (dx * s) / steps, lastPointer.y + (dy * s) / steps, amp / Math.sqrt(steps));
      }
    }
    lastPointer = { x, y };
  }
  addEventListener('pointermove', (e) => onPointer(e.clientX, e.clientY), { passive: true });
  addEventListener('pointerdown', (e) => { if (!paused && !reduced) Ripple.disturb(e.clientX, e.clientY, 60); }, { passive: true });
  addEventListener('touchmove', (e) => { const t = e.touches[0]; if (t) onPointer(t.clientX, t.clientY); }, { passive: true });
  root.addEventListener('pointerleave', () => { lastPointer = null; });

  /* =========================================================
     3. L'eau en WebGL (shader écrit à la main)
     Pas de lumière ajoutée : seulement le dégradé de profondeur
     lagon → abysse → nuit (palette Figma),
     des particules en suspension et les ondulations du curseur.
     ========================================================= */
  const VERT = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }';

  const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2  uView;       // viewport (px CSS)
uniform float uCanvasH;
uniform float uDpr;
uniform float uScroll;     // défilement réel
uniform float uPar;        // défilement lissé (plans lointains)
uniform float uTime;
uniform float uVel;        // vitesse de défilement (px/s)
uniform vec4  uStops;      // début ch.2, début ch.3, fin ch.3, fin du document
uniform sampler2D uRip;
uniform vec2  uRipSize;
uniform vec2  uRipOff;
uniform vec2  uRipTexel;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

// Particules en suspension (« neige marine »), un plan de profondeur
float motes(vec2 p, float k, float cellSize, float size, float t){
  vec2 q = vec2(p.x, p.y + uPar * k) / cellSize + vec2(t * 0.03, -t * 0.07) * k;
  vec2 cell = floor(q);
  vec2 rnd = vec2(hash(cell), hash(cell + 7.3)) * 0.8 + 0.1;
  vec2 d = fract(q) - rnd;
  d.y /= 1.0 + clamp((abs(uVel) - 500.0) * 0.0015 * k, 0.0, 3.0);   // traînée quand on descend vite
  return smoothstep(size, 0.0, length(d)) * step(0.7, hash(cell + 3.1));
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, uCanvasH - gl_FragCoord.y) / uDpr;
  float t = uTime;
  float vh = uView.y;

  // ---- ondulations du curseur => réfraction
  vec2 ruv = (p + uRipOff) / uRipSize;
  float hL = texture2D(uRip, ruv - vec2(uRipTexel.x, 0.0)).r;
  float hR = texture2D(uRip, ruv + vec2(uRipTexel.x, 0.0)).r;
  float hU = texture2D(uRip, ruv - vec2(0.0, uRipTexel.y)).r;
  float hD = texture2D(uRip, ruv + vec2(0.0, uRipTexel.y)).r;
  vec2 grad = vec2(hR - hL, hD - hU);

  vec2 doc = p + grad * 16.0 + vec2(0.0, uScroll);
  float y = doc.y;
  float sy = clamp(p.y / vh, 0.0, 1.0);

  // ---- dégradé de profondeur (palette Figma), accroché aux chapitres :
  // lagon (fin du hero et ch. 02) → abysse (ch. 03) → nuit (suite).
  // (l'écume et la brume, trop claires après la vidéo, ne sont plus utilisées dans le fond)
  // Chaque couleur se fond dans la suivante : aucune coupure entre les chapitres.
  vec3 cLagon  = vec3(0.302, 0.486, 0.518);   // #4D7C84
  vec3 cAbysse = vec3(0.118, 0.302, 0.341);   // #1E4D57
  vec3 cNuit   = vec3(0.141, 0.216, 0.298);   // #24374C
  vec3 col = cLagon;
  col = mix(col, cAbysse, smoothstep(uStops.y - vh * 0.7,  uStops.y + vh * 0.3,  y));
  col = mix(col, cNuit,   smoothstep(uStops.z - vh * 0.7,  uStops.z + vh * 0.3,  y));
  col *= 1.0 - 0.06 * sy;                      // à peine plus sombre vers le bas de l'écran

  // ---- particules : 2 plans de profondeur (parallaxe), très discrètes
  col += vec3(0.6, 0.75, 0.9) * (motes(p, 0.35, 34.0, 0.05, t) * 0.07 + motes(p, 1.25, 90.0, 0.045, t) * 0.12);

  // ---- relief des ondulations du curseur
  col += (-grad.x * 0.8 - grad.y * 1.0) * 0.16;         // très discret : un léger reflet, pas un relief marqué

  // vignette légère + grain de pellicule
  vec2 q = p / uView - 0.5;
  col *= 1.0 - 0.3 * dot(q, q);
  col += (hash(p + fract(t * 7.0) * 61.0) - 0.5) * 0.025;

  gl_FragColor = vec4(col, 1.0);
}`;

  function createOcean(canvas) {
    let gl = null;
    try {
      gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    } catch (e) { gl = null; }
    if (!gl) return null;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); return null; }
    gl.useProgram(prog);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aLoc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(aLoc);
    gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);

    const U = {};
    ['uView', 'uCanvasH', 'uDpr', 'uScroll', 'uPar', 'uTime', 'uVel', 'uStops',
     'uRip', 'uRipSize', 'uRipOff', 'uRipTexel']
      .forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });

    const makeTex = (unit) => {
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([10, 20, 35]));
      return tex;
    };
    const texRip = makeTex(0);
    gl.uniform1i(U.uRip, 0);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

    let ripW = 0, ripH = 0;
    let dpr = 1;

    return {
      resize() {
        dpr = Math.min(devicePixelRatio || 1, S.vw * S.vh > 2.2e6 ? 1 : 1.5);
        canvas.width = Math.round(S.vw * dpr);
        canvas.height = Math.round(S.vh * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
      },
      render() {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texRip);
        if (Ripple.w !== ripW || Ripple.h !== ripH) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, Ripple.w, Ripple.h, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, Ripple.bytes);
          ripW = Ripple.w; ripH = Ripple.h;
        } else {
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ripW, ripH, gl.LUMINANCE, gl.UNSIGNED_BYTE, Ripple.bytes);
        }
        gl.uniform2f(U.uView, S.vw, S.vh);
        gl.uniform1f(U.uCanvasH, canvas.height);
        gl.uniform1f(U.uDpr, dpr);
        gl.uniform1f(U.uScroll, S.scroll);
        gl.uniform1f(U.uPar, S.vs);
        gl.uniform1f(U.uTime, S.t);
        gl.uniform1f(U.uVel, S.vel);
        gl.uniform4f(U.uStops, S.s2, S.s3, S.s3e, S.end);
        gl.uniform2f(U.uRipSize, Ripple.w * CELL, Ripple.h * CELL);
        gl.uniform2f(U.uRipOff, CELL, CELL + Ripple.acc);
        gl.uniform2f(U.uRipTexel, 1 / Ripple.w, 1 / Ripple.h);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
    };
  }

  /* =========================================================
     4. Bulles et poissons en 3D (Three.js)
     Three.js est la seule bibliothèque du projet : écrire à la main des
     poissons articulés, l'éclairage et la perspective serait trop long.
     Copie locale (js/vendor/three.module.min.js, licence MIT, r170) :
     le site marche aussi sans connexion. Chargée seulement si besoin
     (import dynamique) ; si elle échoue, le site reste complet sans 3D.
     ========================================================= */
  let world = null;

  async function init3D() {
    let THREE;
    try {
      THREE = await import(new URL('vendor/three.module.min.js', scriptURL).href);
    } catch (e) {
      console.warn('3D non disponible (ouvrir le site via un serveur local).', e);
      return;
    }
    const canvas = document.getElementById('scene3d');
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch (e) { return; }
    renderer.setClearColor(0x000000, 0);

    const FOV = 40, CAM_Z = 10;
    const TAN = Math.tan((FOV / 2) * Math.PI / 180);
    const scene = new THREE.Scene();
    const FOG = new THREE.Color(0x1e4d57);       // abysse : les poissons (ch. 03) se fondent dans le dégradé
    scene.fog = new THREE.FogExp2(FOG, 0.05);
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 150);
    camera.position.z = CAM_Z;

    // Lumière : le soleil vient d'en haut, le fond est sombre
    scene.add(new THREE.HemisphereLight(0x7fb4f0, 0x01040a, 1.3));
    const sun = new THREE.DirectionalLight(0xd8ecff, 2.6);
    sun.position.set(-2, 10, 5);
    scene.add(sun);

    const time = { value: 0 };

    /* ---------- Le poisson : corps, nageoires, œil (géométrie construite en code) ---------- */
    function fishGeometry() {
      const parts = [];
      const body = new THREE.SphereGeometry(1, 32, 20);
      const p = body.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        const u = (x + 1) / 2;                                   // 0 = queue, 1 = tête
        const g = 0.22 + 0.78 * Math.sin(Math.PI * 0.5 * Math.min(1, u * 1.45));
        p.setY(i, p.getY(i) * 0.36 * g - 0.04 * (1 - u) * (1 - u));
        p.setZ(i, p.getZ(i) * 0.13 * g);
      }
      body.computeVertexNormals();
      parts.push([body, 'body']);

      const shape = (pts) => {
        const s = new THREE.Shape();
        s.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i += 2) s.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
        return new THREE.ShapeGeometry(s, 8);
      };
      // queue fourchue
      parts.push([shape([[-0.9, 0.04], [-1.12, 0.14], [-1.48, 0.42], [-1.3, 0.0], [-1.48, -0.42], [-1.12, -0.14], [-0.9, -0.04]]), 'fin']);
      // nageoire dorsale, anale, pectorale
      parts.push([shape([[0.3, 0.3], [0.0, 0.62], [-0.38, 0.5], [-0.2, 0.36], [-0.32, 0.24]]), 'fin']);
      parts.push([shape([[-0.28, -0.26], [-0.45, -0.46], [-0.66, -0.42], [-0.55, -0.3], [-0.55, -0.18]]), 'fin']);
      const pect = shape([[0.42, -0.08], [0.2, -0.3], [0.05, -0.3], [0.2, -0.16], [0.42, -0.08]]);
      pect.translate(0, 0, 0.12);
      parts.push([pect, 'fin']);
      // yeux
      for (const z of [0.1, -0.1]) {
        const eye = new THREE.SphereGeometry(0.055, 10, 8);
        eye.translate(0.72, 0.07, z);
        parts.push([eye, 'eye']);
      }

      // fusion de toutes les pièces + couleurs (dos sombre, flancs argentés, ventre clair)
      const pos = [], nor = [], col = [];
      const c = new THREE.Color();
      for (const [geo, kind] of parts) {
        const g = geo.index ? geo.toNonIndexed() : geo;
        if (!g.attributes.normal) g.computeVertexNormals();
        const P = g.attributes.position, N = g.attributes.normal;
        for (let i = 0; i < P.count; i++) {
          const x = P.getX(i), y = P.getY(i);
          pos.push(x, y, P.getZ(i));
          nor.push(N.getX(i), N.getY(i), N.getZ(i));
          if (kind === 'eye') c.setRGB(0.01, 0.01, 0.015);
          else if (kind === 'fin') c.setRGB(0.32, 0.46, 0.58);
          else {
            const v = clamp01((y + 0.3) / 0.6);                // 0 ventre → 1 dos
            c.setRGB(0.7, 0.76, 0.82)
              .lerp(new THREE.Color(0.38, 0.5, 0.62), smooth(0.2, 0.55, v))
              .lerp(new THREE.Color(0.04, 0.1, 0.16), smooth(0.6, 0.85, v));
            if (Math.abs(y - 0.02) < 0.018 && x < 0.6) c.multiplyScalar(0.75); // ligne latérale
          }
          col.push(c.r, c.g, c.b);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      return geo;
    }

    // des bancs indépendants du défilement : chacun suit le même trajet (PATH, plus bas),
    // à une profondeur au hasard, puis repart du début un peu plus tard
    // (z < 0 = plus loin que le texte ; zMin/zMax = plage de profondeur du banc)
    // Peu de poissons, en petits bancs lâches : spread = [le long du trajet, de part et d'autre, profondeur]
    const SCHOOLS = [
      { zMin: -4, zMax: -1, n: 3, size: 0.24, spread: [2.6, 0.9, 1] },
      { zMin: -9, zMax: -4, n: 4, size: 0.25, spread: [4, 1.3, 1.4] },
      { zMin: -14, zMax: -8, n: 5, size: 0.27, spread: [5.8, 1.9, 2] },
      { zMin: -22, zMax: -14, n: 6, size: 0.3, spread: [8.5, 2.7, 2.8] },
      { zMin: -30, zMax: -20, n: 6, size: 0.32, spread: [11, 3.4, 3.5] },
    ];
    const fishCount = SCHOOLS.reduce((n, s) => n + s.n, 0);
    const fishGeo = fishGeometry();
    const phase = new Float32Array(fishCount), speed = new Float32Array(fishCount);
    const fishes = [];
    let idx = 0;
    const rnd = Math.random;
    for (const s of SCHOOLS) {
      for (let i = 0; i < s.n; i++, idx++) {
        phase[idx] = rnd() * 6.28;
        speed[idx] = 9 + rnd() * 3;                       // battement de queue un peu plus vif (nage plus rapide)
        fishes.push({
          s, ox: (rnd() - 0.5) * 2, oy: (rnd() - 0.5) * 2, oz: (rnd() - 0.5) * 2,   // répartis au hasard, sans se serrer au centre
          scale: s.size * (0.8 + rnd() * 0.4), ph: rnd() * 6.28,
        });
      }
    }
    fishGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phase, 1));
    fishGeo.setAttribute('aSpeed', new THREE.InstancedBufferAttribute(speed, 1));
    const fishMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.5, side: THREE.DoubleSide });
    // la nage : la queue ondule (déformation dans le vertex shader)
    fishMat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = time;
      sh.vertexShader = 'attribute float aPhase;\nattribute float aSpeed;\nuniform float uTime;\n' +
        sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          float tailK = smoothstep(0.7, -1.5, position.x);
          transformed.z += sin(position.x * 2.4 - uTime * aSpeed + aPhase) * 0.24 * tailK;`);
    };
    const fishMesh = new THREE.InstancedMesh(fishGeo, fishMat, fishCount);
    fishMesh.frustumCulled = false;
    fishMesh.visible = false;          // les bancs sont lancés à l'entrée du chapitre 03
    scene.add(fishMesh);

    /* ---------- Les bulles : sphères qui tremblent, bord brillant (Fresnel), reflet du soleil ---------- */
    const BUBBLES = S.vw < 700 ? 50 : 90;
    const bubGeo = new THREE.SphereGeometry(1, 24, 16);
    const bPhase = new Float32Array(BUBBLES);
    for (let i = 0; i < BUBBLES; i++) bPhase[i] = rnd() * 6.28;
    bubGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(bPhase, 1));
    const bubMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: time, uStretch: { value: 1 }, uAlpha: { value: 0 }, uFog: { value: 0.05 } },
      vertexShader: `
        attribute float aPhase;
        uniform float uTime; uniform float uStretch;
        varying vec3 vN; varying vec3 vV; varying float vDist;
        void main(){
          vec3 p = position;
          p += normal * (sin(uTime * 5.0 + aPhase + p.y * 3.0) * 0.06 + sin(uTime * 3.7 + aPhase * 1.7 + p.x * 4.0) * 0.05);
          p.y *= uStretch;
          vec4 mv = modelViewMatrix * instanceMatrix * vec4(p, 1.0);
          vN = normalize(normalMatrix * mat3(instanceMatrix) * normal);
          vV = normalize(-mv.xyz);
          vDist = -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform float uAlpha; uniform float uFog;
        varying vec3 vN; varying vec3 vV; varying float vDist;
        void main(){
          vec3 N = normalize(vN), V = normalize(vV);
          float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.4);
          vec3 L = normalize(vec3(-0.3, 1.0, 0.45));
          float spec = pow(max(dot(N, normalize(L + V)), 0.0), 120.0);
          float spec2 = pow(max(dot(N, normalize(vec3(0.4, -0.7, 0.6) + V)), 0.0), 18.0) * 0.18;
          vec3 env = mix(vec3(0.12, 0.3, 0.5), vec3(0.75, 0.9, 1.0), 0.5 + 0.5 * N.y);
          vec3 col = env * fres * 1.25 + vec3(1.0) * spec * 1.8 + vec3(0.5, 0.8, 1.0) * spec2;
          float fog = 1.0 - exp(-uFog * uFog * vDist * vDist);
          float a = clamp(fres + spec + 0.03, 0.0, 1.0) * (1.0 - fog) * uAlpha;
          gl_FragColor = vec4(col, a);
        }`,
    });
    const bubMesh = new THREE.InstancedMesh(bubGeo, bubMat, BUBBLES);
    bubMesh.frustumCulled = false;
    scene.add(bubMesh);
    const bubbles = [];
    const halfH = (z) => (CAM_Z - z) * TAN;
    function spawnBubble(b, camY, anywhere) {
      b.z = -14 + Math.pow(rnd(), 0.7) * 19;                  // de très loin à tout près
      b.r = (0.03 + Math.pow(rnd(), 3) * 0.12) * (1 + Math.max(0, b.z) * 0.15);
      const hh = halfH(b.z), hw = hh * camera.aspect;
      b.x = (rnd() * 2 - 1) * hw;
      b.y = anywhere ? camY + (rnd() * 2 - 1) * hh : camY - hh - b.r - rnd() * hh * 0.6;
      b.vy = 0.35 + b.r * 5 + rnd() * 0.3;
      b.ph = rnd() * 6.28;
      return b;
    }

    // Le trajet des bancs (croquis de l'étudiant·e) : ils arrivent en bas à gauche,
    // filent vers la droite en bas de l'écran, puis tournent et remontent à droite.
    // Coordonnées « écran » : x de -1 (gauche) à 1 (droite), y de -1 (bas) à 1 (haut) ;
    // les points hors de [-1, 1] sont hors écran (entrée et sortie).
    const PATH = new THREE.CatmullRomCurve3([
      [-1.15, -0.70], [-0.70, -0.64], [-0.30, -0.56], [0.10, -0.57], [0.40, -0.50],
      [0.58, -0.36], [0.70, -0.16], [0.77, 0.18], [0.78, 0.60], [0.80, 1.40],
    ].map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal');
    const pathPt = new THREE.Vector3(), pathTan = new THREE.Vector3();
    // longueur du trajet en unités 3D, à la profondeur du banc (l'écran y est plus grand)
    function pathLength(hw, hh) {
      let len = 0, px = 0, py = 0;
      for (let i = 0; i <= 40; i++) {
        PATH.getPointAt(i / 40, pathPt);
        const x = pathPt.x * hw, y = pathPt.y * hh;
        if (i) len += Math.hypot(x - px, y - py);
        px = x; py = y;
      }
      return len;
    }

    // un banc repart du début du trajet : profondeur, vitesse et petit décalage au hasard
    function spawnSchool(s, first) {
      s.z = s.zMin + rnd() * (s.zMax - s.zMin);
      const hh = halfH(s.z), hw = hh * camera.aspect;
      s.len = pathLength(hw, hh);
      s.speed = (0.18 + rnd() * 0.14) * hh;                 // le trajet prend 15 à 25 s environ
      s.lag = s.spread[0] / s.len;                          // longueur du banc, en part du trajet
      s.side = (rnd() * 2 - 1) * hh * 0.08;                 // chaque banc passe un peu à côté de la ligne
      s.u = -s.lag;                                         // tout le banc part de hors écran (en bas à gauche)
      // arrivée au chapitre 03 : les bancs entrent tout de suite, l'un après l'autre ;
      // ensuite, courte pause avant chaque nouveau passage
      s.wait = first ? rnd() * 2.5 : 1 + rnd() * 3;
    }

    const dummy = new THREE.Object3D();
    let k = 1;          // unités 3D par pixel (au plan du texte)
    let started = false;

    world = {
      resize() {
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
        renderer.setSize(S.vw, S.vh, false);
        camera.aspect = S.vw / S.vh;
        camera.updateProjectionMatrix();
        k = (2 * CAM_Z * TAN) / S.vh;
        started = false;
      },
      update(dt, anim) {
        time.value = anim;
        const camY = -(S.vs + S.vh / 2) * k;
        camera.position.y = camY;
        const v = Math.abs(S.vel);

        // ---- bulles : seulement dans le chapitre 02
        const mid = S.vs + S.vh / 2;
        const zone = smooth(S.s2 - S.vh * 0.3, S.s2 + S.vh * 0.2, mid) * (1 - smooth(S.s3 - S.vh * 0.6, S.s3, mid));
        bubMat.uniforms.uAlpha.value = zone;
        bubMat.uniforms.uStretch.value = 1 + clamp((v - 300) * 0.0005, 0, 1.4);
        bubMesh.visible = zone > 0.001;
        if (bubMesh.visible) {
          if (!started) { bubbles.length = 0; for (let i = 0; i < BUBBLES; i++) bubbles.push(spawnBubble({}, camY, true)); started = true; }
          bubbles.forEach((b, i) => {
            b.y += b.vy * dt;
            b.ph += dt * 1.6;
            const hh = halfH(b.z);
            if (b.y > camY + hh + b.r * 2) spawnBubble(b, camY, false);
            else if (b.y < camY - hh * 1.8) { spawnBubble(b, camY, false); b.y = camY + hh; }
            dummy.position.set(b.x + Math.sin(b.ph) * 0.06, b.y, b.z);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.setScalar(b.r);
            dummy.updateMatrix();
            bubMesh.setMatrixAt(i, dummy.matrix);
          });
          bubMesh.instanceMatrix.needsUpdate = true;
        }

        // ---- poissons : pendant le chapitre 03, les bancs suivent le trajet (PATH),
        //      sans lien avec le défilement (en pause : dt = 0, ils s'arrêtent)
        // Ils entrent quand le chapitre 03 apparaît, puis restent : on peut remonter ou
        // changer de chapitre, les bancs continuent leur trajet sans disparaître.
        if (!fishMesh.visible && S.vs + S.vh > S.s3) {
          SCHOOLS.forEach((s) => spawnSchool(s, true));
          fishMesh.visible = true;
        }
        if (fishMesh.visible) {
          for (const s of SCHOOLS) {
            if (s.wait > 0) { s.wait -= dt; continue; }
            s.u += s.speed * dt / s.len;
            if (s.u - s.lag > 1) spawnSchool(s, false);        // tout le banc est sorti par le haut
          }
          const hide = (i) => { dummy.scale.setScalar(0); dummy.updateMatrix(); fishMesh.setMatrixAt(i, dummy.matrix); };
          fishes.forEach((f, i) => {
            const s = f.s;
            if (s.wait > 0) { hide(i); return; }
            // place du poisson dans le banc : un peu devant ou derrière (le long du trajet)…
            const u = s.u - f.ox * s.lag;
            if (u < 0 || u > 1) { hide(i); return; }
            const hh = halfH(s.z), hw = hh * camera.aspect;
            PATH.getPointAt(u, pathPt);
            PATH.getTangentAt(u, pathTan);
            const tx = pathTan.x * hw, ty = pathTan.y * hh, tl = Math.hypot(tx, ty) || 1;
            // …et un peu au-dessus ou au-dessous (perpendiculaire au trajet)
            const side = s.side + f.oy * s.spread[1];
            const x = pathPt.x * hw - (ty / tl) * side + Math.sin(anim * 0.5 + f.ph) * 0.15;
            const y = camY + pathPt.y * hh + (tx / tl) * side + Math.sin(anim * 0.8 + f.ph * 1.3) * 0.1;
            const z = s.z + f.oz * s.spread[2];
            dummy.position.set(x, y, z);
            // le poisson regarde vers la droite et suit la pente du trajet :
            // presque à plat en bas de l'écran, tête en haut dans la remontée
            dummy.rotation.set(0, Math.sin(anim * 0.7 + f.ph) * 0.15,
              Math.atan2(ty, tx) + Math.sin(anim * 0.9 + f.ph) * 0.06);
            dummy.scale.setScalar(f.scale);
            dummy.updateMatrix();
            fishMesh.setMatrixAt(i, dummy.matrix);
          });
          fishMesh.instanceMatrix.needsUpdate = true;
        }
        renderer.render(scene, camera);
      },
    };
    world.resize();
    root.classList.add('has-3d');
  }
  init3D();

  /* =========================================================
     5. Boucle principale
     ========================================================= */
  const ocean = createOcean(document.getElementById('ocean'));
  if (ocean) {
    root.classList.add('has-gl');
  }

  let lastW = 0, lastH = 0, dirty = true;
  function resizeAll() {
    measure();
    if (S.vw !== lastW || Math.abs(S.vh - lastH) > 120 || !Ripple.a) {
      Ripple.init();
      lastW = S.vw; lastH = S.vh;
    }
    if (ocean) ocean.resize();
    if (world) world.resize();
    updateNav();
    dirty = true;
  }
  resizeAll();
  syncVideo();
  new ResizeObserver(() => resizeAll()).observe(document.body);
  addEventListener('resize', resizeAll);
  if (document.fonts) document.fonts.ready.then(resizeAll);

  /* ---------- La grande bulle (du chapitre 02 jusqu'à « Agir ») ----------
     1. Les TITRES [data-bubble] : chacun a une « avancée » p (0 → 1) liée au
        défilement ; la bulle le traverse et le dévoile derrière elle
        (masque CSS au bord fondu). Une fois dévoilé, il reste visible.
     2. Sinon, elle tourne lentement autour du bloc le plus proche du milieu
        de l'écran (cartes de texte, schémas)…
     3. …ou se balade librement, de droite à gauche et de haut en bas.
     4. En approchant du chapitre « Agir », elle rejoint son titre et éclate
        (.is-popping). Si l'on remonte, elle revient.
     Sans JS, en mouvement réduit ou en pause : tout est visible, pas de bulle. */
  const bubbleEl = document.querySelector('.bubble');
  const bTargets = [...document.querySelectorAll('[data-bubble]')]
    .map((el) => ({ el, max: 0, fromRight: el.dataset.from === 'right' }));
  const orbitEls = [...document.querySelectorAll('.chapter--chaleur .panel, .chapter--co2 .panel, .chapter--p2:not(.chapter--agir) .panel, .sketch')];
  const agirTitle = document.querySelector('#chapitre-5 .intro__title');
  // vx/vy : vitesse (ressort amorti, sans à-coups) ; w : raideur lissée ; orbitEl : bloc suivi
  const B = { x: innerWidth * 0.62, y: innerHeight * 1.2, vx: 0, vy: 0, w: 2, a: 0, orbitEl: null, popped: false };

  function updateBubble(dt, still) {
    if (!bubbleEl) return;
    if (still) {
      for (const t of bTargets) {
        if (t.max < 1) { t.max = 1; t.el.classList.remove('is-wiping'); t.el.classList.add('is-visible'); }
      }
      bubbleEl.style.setProperty('--bo', '0');
      return;
    }

    let best = null, bestD = 2;
    for (const t of bTargets) {
      const r = t.el.getBoundingClientRect();
      const c = r.top + r.height / 2;                       // centre du bloc (à l'écran)
      const p = clamp01((S.vh * 0.92 - c) / (S.vh * 0.45)); // 0 : le bloc arrive en bas → 1 : il a passé le milieu
      if (p > t.max) t.max = p;
      const m = t.max;
      // position de la bulle dans le bloc : elle le traverse
      const lx = r.width * (t.fromRight ? 1.04 - 1.08 * m : -0.04 + 1.08 * m);
      // le texte est dévoilé derrière la bulle, avec un bord fondu (masque CSS)
      t.el.classList.toggle('is-wiping', m < 1);
      if (m < 1) t.el.style.setProperty('--wipe', lx.toFixed(1) + 'px');
      if (m > 0.55) t.el.classList.add('is-visible');       // lance les petites animations des données
      if (p > 0 && p < 1 && m < 1) {
        const d = Math.abs(p - 0.5);
        if (d < bestD) { bestD = d; best = { x: r.left + lx, y: c }; }
      }
    }

    // la bulle apparaît au chapitre 02 et reste jusqu'au chapitre « Agir », où elle éclate
    const mid = S.scroll + S.vh * 0.5;
    const zone = smooth(S.s2 - S.vh * 0.3, S.s2 + S.vh * 0.1, mid);

    // 4. « Agir » : quand son titre atteint le haut de l'écran (60 %), la bulle éclate ;
    //    si l'on remonte assez haut, elle revient (écart pour ne pas clignoter)
    const ar = agirTitle && agirTitle.getBoundingClientRect();
    const near = ar && ar.top < S.vh * 1.4;
    if (ar && !B.popped && ar.top + ar.height / 2 < S.vh * 0.6) {
      B.popped = true;
      bubbleEl.classList.remove('is-popping');
      void bubbleEl.offsetWidth;                 // relance l'animation d'éclatement
      bubbleEl.classList.add('is-popping');
    } else if (B.popped && (!ar || ar.top > S.vh * 1.1)) {
      B.popped = false;
      bubbleEl.classList.remove('is-popping');
    }
    if (B.popped) return;                        // éclatée : elle reste où elle était pendant l'animation

    let tx, ty, speed;
    const size = bubbleEl.offsetWidth || 200;
    if (near || best) B.orbitEl = null;
    if (near) {                    // 4. elle rejoint le titre « Agir » pour y éclater
      tx = ar.left + ar.width / 2; ty = Math.max(ar.top + ar.height / 2, S.vh * 0.5); speed = 3.5;
    } else if (best) {             // 1. elle traverse le titre en cours et le dévoile
      tx = best.x; ty = best.y; speed = 9;
    } else {
      // 2. le bloc le plus proche du milieu de l'écran
      //    (le bloc suivi est gardé tant qu'un autre n'est pas nettement plus proche : pas de va-et-vient)
      let orbit = null, orbitEl = null, od = Infinity;
      for (const el of orbitEls) {
        const r = el.getBoundingClientRect();
        if (r.bottom < S.vh * 0.15 || r.top > S.vh * 0.85) continue;
        let d = Math.abs(r.top + r.height / 2 - S.vh * 0.5);
        if (el === B.orbitEl) d -= S.vh * 0.15;
        if (d < od) { od = d; orbit = r; orbitEl = el; }
      }
      if (orbit) {                 // elle tourne autour, sur une ellipse un peu plus grande que le bloc
        const rx = orbit.width / 2 + size * 0.3, ry = orbit.height / 2 + size * 0.3;
        if (orbitEl !== B.orbitEl) {
          // nouveau bloc : on part de l'angle où se trouve déjà la bulle, au lieu de sauter de l'autre côté
          B.a = Math.atan2((B.y - orbit.top - orbit.height / 2) / ry, (B.x - orbit.left - orbit.width / 2) / rx);
          B.orbitEl = orbitEl;
        }
        B.a += dt * 0.42;
        tx = orbit.left + orbit.width / 2 + Math.cos(B.a) * rx;
        ty = orbit.top + orbit.height / 2 + Math.sin(B.a) * ry;
        speed = 2.2;
      } else {                     // 3. balade libre (deux mouvements lents qui se croisent)
        B.orbitEl = null;
        tx = S.vw * (0.5 + 0.36 * Math.sin(S.t * 0.21) + 0.08 * Math.sin(S.t * 0.57 + 2));
        ty = S.vh * (0.5 + 0.28 * Math.sin(S.t * 0.29 + 1.3) + 0.06 * Math.sin(S.t * 0.71));
        speed = 1.2;
      }
    }
    tx = clamp(tx, size * 0.2, S.vw - size * 0.2);
    ty = clamp(ty, S.vh * 0.12, S.vh * 0.88);
    // ressort à amortissement critique : la vitesse reste continue quand la cible change,
    // et la raideur passe en douceur d'un mode à l'autre (plus de coup de fouet)
    B.w += (speed - B.w) * (1 - Math.exp(-dt * 2.5));
    const kw = B.w;
    B.vx += (kw * kw * (tx - B.x) - 2 * kw * B.vx) * dt;
    B.vy += (kw * kw * (ty - B.y) - 2 * kw * B.vy) * dt;
    B.x += B.vx * dt;
    B.y += B.vy * dt;

    const w = Math.sin(S.t * 2.1) * 0.035;                  // elle tremble un peu, comme une vraie bulle
    bubbleEl.style.setProperty('--bx', B.x.toFixed(1) + 'px');
    bubbleEl.style.setProperty('--by', (B.y + Math.sin(S.t * 1.3) * 6).toFixed(1) + 'px');
    bubbleEl.style.setProperty('--sx', (1 + w).toFixed(3));
    bubbleEl.style.setProperty('--sy', (1 - w).toFixed(3));
    bubbleEl.style.setProperty('--bo', zone.toFixed(3));
  }

  let last = performance.now();
  let stepAcc = 0;
  let prevScroll = scrollY;
  let worldSized = false;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000) || 0.016;
    last = now;
    const still = paused || reduced;
    if (!still) S.t += dt * (1 + Math.min(Math.abs(S.vel) / 2500, 0.6));

    // défilement réel, défilement lissé (inertie des plans lointains), vitesse
    S.scroll = scrollY;
    const dReal = S.scroll - prevScroll;
    prevScroll = S.scroll;
    S.vs = still ? S.scroll : S.vs + (S.scroll - S.vs) * (1 - Math.exp(-dt * 7));
    S.vel += (clamp(dReal / dt, -4000, 4000) - S.vel) * (1 - Math.exp(-dt * 6));
    if (Math.abs(S.vel) < 1) S.vel = 0;
    if (still) S.vel = 0;
    if (world && !worldSized) { world.resize(); worldSized = true; dirty = true; }

    checkReveals();
    updateBubble(dt, still);
    if (still && dReal === 0 && !dirty) { requestAnimationFrame(frame); return; }
    dirty = false;

    Ripple.scrollBy(dReal);
    if (!still) {
      stepAcc += dt;
      let n = 0;
      while (stepAcc > 1 / 60 && n < 3) { Ripple.step(); stepAcc -= 1 / 60; n++; }
    }

    // pendant le hero, la vidéo couvre tout : inutile de dessiner l'eau dessous
    const underVideo = S.scroll < S.heroEnd - S.vh * 1.3;
    if (ocean && !underVideo) ocean.render();
    if (world) world.update(still ? 0 : dt, S.t);

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
