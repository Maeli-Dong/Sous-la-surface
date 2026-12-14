/* =========================================================
   aurora-flow.js — Voile de lumière qui ondule par-dessus le dégradé
   Adapté du composant « Aurora Flow » (Componentry, registre shadcn,
   @componentry/aurora-flow) : le composant d'origine est en React ;
   ici, c'est la même idée en JavaScript simple (le site n'a pas de framework).
   Le shader est repris et simplifié : des couches de bruit (fbm) se déforment
   lentement et dessinent des voiles de couleur avec la palette Figma.
   Licence d'origine : MIT, Copyright (c) 2026 Harsh Jadhav
   (https://github.com/harshjdhv/componentry/blob/main/LICENSE).

   Le canvas #aurora est posé sur le dégradé (#ocean) en « soft-light » :
   il ne remplace pas les couleurs des chapitres, il les fait onduler.
   - Pause (bouton du site) : le voile s'arrête.
   - prefers-reduced-motion : une seule image fixe, pas d'animation.
   - Sans WebGL : rien ne s'affiche, le site reste complet.
   ========================================================= */
(() => {
  'use strict';

  const canvas = document.getElementById('aurora');
  if (!canvas) return;
  const root = document.documentElement;
  const hero = document.getElementById('chapitre-1');

  const VERT = 'attribute vec2 position; void main(){ gl_Position = vec4(position, 0.0, 1.0); }';

  const FRAG = `
precision highp float;

uniform vec2  u_res;
uniform vec2  u_pointer;
uniform vec2  u_flowDirection;
uniform float u_time;
uniform float u_scroll;
uniform vec3  u_color0;
uniform vec3  u_color1;
uniform vec3  u_color2;
uniform vec3  u_color3;
uniform vec3  u_color4;

const float LAYERS = 5.0;           // couches de bruit (7 dans l'original : plus léger ici)
const float FLOW_STRENGTH = 1.0;
const float POINTER_STRENGTH = 0.5;
const float INTENSITY = 1.0;
const float LIGHTING = 0.6;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

mat2 rotate2d(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.52;
  mat2 turn = mat2(0.84, 0.54, -0.54, 0.84);
  for (int i = 0; i < 7; i++) {
    if (float(i) >= LAYERS) break;
    value += amplitude * valueNoise(p);
    p = turn * p * 2.03 + 0.17;
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  float t = u_time * 0.075;
  vec2 direction = normalize(u_flowDirection + vec2(0.0001));
  vec2 crossDirection = vec2(-direction.y, direction.x);

  // le curseur pousse doucement le voile
  vec2 pointer = (u_pointer - 0.5) * vec2(aspect, 1.0);
  vec2 pointerDelta = pointer - p;
  float pointerFalloff = smoothstep(0.68, 0.0, length(pointerDelta));
  p += crossDirection * pointerDelta.x * pointerFalloff * 0.035 * POINTER_STRENGTH;
  p += direction * pointerDelta.y * pointerFalloff * 0.022 * POINTER_STRENGTH;

  // le voile suit un peu le défilement (parallaxe) : il ne reste pas collé à l'écran
  p.y += u_scroll * 0.09;

  vec2 broadP = p;
  float warpA = fbm(broadP * 0.82 + direction * t * 0.71 + vec2(2.7, -1.3));
  float warpB = fbm(rotate2d(0.73) * broadP * 1.08 - crossDirection * t * 0.53 + vec2(-4.1, 3.6));
  float warpC = fbm(rotate2d(-0.46) * broadP * 1.42 + vec2(-t * 0.31, t * 0.43) + 8.2);

  vec2 silk = broadP;
  silk += vec2(warpA - 0.5, warpB - 0.5) * 0.72 * FLOW_STRENGTH;
  silk += direction * (warpC - 0.5) * 0.28 * FLOW_STRENGTH;

  float fieldA = fbm(rotate2d(0.28) * silk * 0.74 + direction * t * 0.83 + 1.9);
  float fieldB = fbm(rotate2d(-0.81) * silk * 0.91 - crossDirection * t * 0.61 + 5.4);
  float fieldC = fbm(rotate2d(1.17) * silk * 1.16 + vec2(t * 0.37, -t * 0.29) + 9.7);

  float softness = 0.08;
  float veilA = smoothstep(0.28 - softness, 0.76 + softness, fieldA + (warpB - 0.5) * 0.28);
  float veilB = smoothstep(0.34 - softness, 0.82 + softness, fieldB + (warpC - 0.5) * 0.24);
  float veilC = smoothstep(0.42 - softness, 0.86 + softness, fieldC + (fieldA - 0.5) * 0.18);

  float folded = 0.5 + 0.5 * sin(silk.y * 2.7 + silk.x * 0.72 + warpA * 3.1 - warpB * 1.9 + t * 0.47);
  float silkFold = smoothstep(0.18, 0.92, folded) * smoothstep(0.12, 0.94, fieldB);

  vec3 color = mix(u_color0, u_color1, clamp(0.22 + veilA * 0.62, 0.0, 1.0));
  color = mix(color, u_color2, veilB * 0.58 * INTENSITY);
  color = mix(color, u_color3, veilC * 0.42 * INTENSITY);
  color += u_color4 * silkFold * 0.13 * INTENSITY;

  // une lueur douce qui se déplace lentement
  vec2 lightCenter = vec2(0.5 + sin(t * 0.3 + 1.4) * 0.24, 0.48 + cos(t * 0.23 - 0.8) * 0.18);
  vec2 lightDelta = rotate2d(0.42 + warpA * 0.22) * (uv - lightCenter) * vec2(0.74, 1.32);
  float bloom = exp(-dot(lightDelta, lightDelta) / (0.34 * 0.34)) * (0.76 + fieldC * 0.24);
  color += mix(u_color3, u_color4, 0.58) * bloom * 0.22 * LIGHTING;

  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`;

  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false });
  if (!gl) { canvas.hidden = true; return; }

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) { canvas.hidden = true; return; }
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.hidden = true; return; }
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'position');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const U = {};
  ['u_res', 'u_pointer', 'u_flowDirection', 'u_time', 'u_scroll',
   'u_color0', 'u_color1', 'u_color2', 'u_color3', 'u_color4']
    .forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });

  // palette Figma, du plus sombre au plus clair (nuit → abysse → lagon → brume → écume)
  const PALETTE = ['#24374C', '#1E4D57', '#4D7C84', '#7F95AC', '#E1E4ED'];
  PALETTE.forEach((hex, i) => {
    const n = parseInt(hex.slice(1), 16);
    gl.uniform3f(U['u_color' + i], (n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255);
  });
  const angle = -18 * Math.PI / 180;               // sens du courant (comme l'original)
  gl.uniform2f(U.u_flowDirection, Math.cos(angle), Math.sin(angle));

  // Le voile est très flou : on le calcule en demi-résolution, le navigateur l'agrandit.
  const SCALE = 0.5;
  function resize() {
    canvas.width = Math.max(1, Math.round(innerWidth * SCALE));
    canvas.height = Math.max(1, Math.round(innerHeight * SCALE));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.u_res, canvas.width, canvas.height);
    dirty = true;
  }

  // curseur (lissé), en coordonnées 0 → 1, y vers le haut
  const pointer = { x: 0.5, y: 0.5 }, target = { x: 0.5, y: 0.5 };
  addEventListener('pointermove', (e) => {
    target.x = e.clientX / innerWidth;
    target.y = 1 - e.clientY / innerHeight;
  }, { passive: true });

  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = motionQuery.matches;
  motionQuery.addEventListener('change', (e) => { reduced = e.matches; dirty = true; });

  let elapsed = 7.25;      // image de départ (et image fixe en mouvement réduit)
  let last = performance.now();
  let scroll = scrollY / innerHeight;
  let dirty = true;

  resize();
  addEventListener('resize', resize);

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const still = reduced || root.classList.contains('is-paused');

    // Pendant le hero, la vidéo couvre tout : le voile reste caché, puis il apparaît
    // en fondu à la fin de la plongée (pour ne pas créer de coupure avec l'eau qui monte).
    const diveEnd = hero ? hero.offsetHeight - innerHeight : 0;
    const fade = Math.min(1, Math.max(0, (scrollY - diveEnd) / (innerHeight * 0.6)));
    canvas.style.opacity = fade.toFixed(3);

    if (fade > 0 && (!still || dirty)) {
      if (!still) elapsed += dt;
      pointer.x += (target.x - pointer.x) * (still ? 1 : 0.035);
      pointer.y += (target.y - pointer.y) * (still ? 1 : 0.035);
      const s = scrollY / innerHeight;
      scroll += (s - scroll) * (still ? 1 : 0.08);
      gl.uniform1f(U.u_time, elapsed);
      gl.uniform2f(U.u_pointer, pointer.x, pointer.y);
      gl.uniform1f(U.u_scroll, scroll);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      dirty = false;
    }
    if (still) dirty = dirty || scrollY / innerHeight !== scroll;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
