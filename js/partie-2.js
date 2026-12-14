/* =========================================================
   partie-2.js — Suites des chapitres 02 et 03, chapitres 04 et 05
   1. 03 (suite) · le curseur du pH dissout la coquille (interaction signature)
   2. 02 (suite) · les coraux pâlissent à mesure qu'on descend
   3. 05 · copier le lien du récit
   4. 05 · le message dans la bouteille : on coche, le texte s'écrit tout seul
   5. 04 → 05 · les déchets qui coulent jusqu'au fond
   6. le son d'ambiance (bouton sous « pause », coupé par défaut)
   7. performance : coraux et algues en pause quand ils sont hors de l'écran
   L'apparition douce (.reveal), la navigation et le décor viennent de partie-1.js.
   Sans JS : tous les textes et chiffres restent dans le HTML.
   ========================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  // pas d'animation si l'utilisateur·rice les réduit ou a mis le site en pause
  const still = () => motionQuery.matches || root.classList.contains('is-paused');

  /* ---------- 1. Le pH et la coquille ---------- */
  const range = document.getElementById('ph-range');
  const shell = document.querySelector('.ph__shell');
  const out = document.getElementById('ph-out');
  if (range && shell && out) {
    // NOAA : pH de surface ≈ 8,2 avant l'ère industrielle, ≈ 8,1 aujourd'hui (≈ +30 % d'acidité),
    // ≈ 7,8 en 2100 si les émissions continuent ainsi
    // Trois repères sourcés, placés sur le curseur (0 → 100). Entre deux repères,
    // la coquille se dissout progressivement ; le texte affiche le repère le plus
    // proche (aucune valeur de pH intermédiaire inventée).
    const STEPS = [
      { at: 0, erode: 0, text: 'pH 8,2 vers 1850 : la coquille se forme sans peine.', value: 'pH 8,2 : vers 1850' },
      { at: 50, erode: 0.33, text: "pH 8,1 aujourd'hui : environ 30 % d'acidité en plus qu'avant l'ère industrielle. La coquille se forme moins bien.", value: "pH 8,1 : aujourd'hui" },
      { at: 100, erode: 1, text: "pH 7,8 en 2100 si nos émissions continuent ainsi : les coquilles auraient encore plus de mal à se former.", value: 'pH 7,8 : en 2100 si les émissions continuent' },
    ];
    // érosion visée : interpolation linéaire entre les deux repères qui encadrent la valeur
    const erodeAt = (v) => {
      let i = 0;
      while (i < STEPS.length - 2 && v > STEPS[i + 1].at) i++;
      const a = STEPS[i], b = STEPS[i + 1];
      return a.erode + (b.erode - a.erode) * ((v - a.at) / (b.at - a.at));
    };
    const nearest = (v) => STEPS.reduce((best, s) => (Math.abs(s.at - v) < Math.abs(best.at - v) ? s : best));

    // La coquille suit le curseur en douceur : à chaque image, elle rattrape une
    // partie de l'écart (amorti). En mouvement réduit, elle change d'un coup.
    let shown = erodeAt(Number(range.value)), target = shown, raf = 0;
    const paint = () => shell.style.setProperty('--erode', shown.toFixed(4));
    const glide = () => {
      raf = 0;
      shown += (target - shown) * 0.16;
      if (Math.abs(target - shown) < 0.002) shown = target; else raf = requestAnimationFrame(glide);
      paint();
    };
    let last = null;
    const update = () => {
      const v = Number(range.value);
      target = erodeAt(v);
      if (motionQuery.matches) { shown = target; paint(); } else if (!raf) raf = requestAnimationFrame(glide);
      const s = nearest(v);
      if (s !== last) {                       // le texte ne change qu'en passant d'un repère à l'autre
        const changed = last !== null;        // pas de fondu au chargement
        last = s;
        out.textContent = s.text;
        if (changed && !motionQuery.matches) out.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
      }
      range.setAttribute('aria-valuetext', s.value);
    };
    // Clavier : une flèche avance de 10 (au lieu de 1) pour ne pas devoir appuyer 50 fois
    range.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10 }[e.key];
      if (!step) return;
      e.preventDefault();
      range.value = String(Math.min(100, Math.max(0, Number(range.value) + step)));
      update();
    });
    range.addEventListener('input', update);
    paint();
    update();
  }

  /* ---------- 2. Les coraux qui pâlissent ---------- */
  const reefs = document.querySelectorAll('.reef');          // à gauche et à droite
  const reefChapter = document.querySelector('.chapter--recifs');
  if (reefs.length && reefChapter) {
    let ticking = false;
    let lastBleach = '';
    const bleach = () => {
      ticking = false;
      const r = reefChapter.getBoundingClientRect();
      // en couleurs à l'arrivée dans le chapitre → blanchis vers sa fin
      const p = (innerHeight - r.top) / (r.height);
      const v = Math.min(1, Math.max(0, (p - 0.4) / 0.5)).toFixed(3);
      // Performance : on ne réécrit la variable que si elle change (hors du chapitre,
      // elle reste à 0 ou 1) ; sinon le navigateur recalcule et repeint les coraux pour rien.
      if (v === lastBleach) return;
      lastBleach = v;
      reefs.forEach((r) => r.style.setProperty('--bleach', v));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(bleach); } }, { passive: true });
    addEventListener('resize', bleach);
    bleach();
  }

  /* ---------- outil : copier du texte (avec repli si l'API n'est pas permise) ---------- */
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed'; area.style.opacity = '0';
      document.body.append(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      area.remove();
      return ok;
    }
  }
  function flash(statusEl, msg) {
    statusEl.textContent = msg;
    clearTimeout(statusEl._t);
    statusEl._t = setTimeout(() => { statusEl.textContent = ''; }, 4000);
  }

  /* ---------- 3. Copier le lien du récit ---------- */
  const copyLink = document.getElementById('copy-link');
  const copyLinkStatus = document.getElementById('copy-link-status');
  if (copyLink && copyLinkStatus) {
    copyLink.hidden = false;                     // le bouton n'a de sens qu'avec JS
    copyLink.addEventListener('click', async () => {
      const url = location.href.split('#')[0];
      flash(copyLinkStatus, (await copyText(url)) ? 'Lien copié.' : 'Copie impossible : copiez l’adresse de la page.');
    });
  }

  /* ---------- 3 bis. La pétition (pas de serveur : confirmation sur la page) ---------- */
  const petition = document.getElementById('petition-form');
  const petitionStatus = document.getElementById('petition-status');
  if (petition && petitionStatus) {
    petition.addEventListener('submit', (e) => {
      e.preventDefault();
      const prenom = petition.elements.prenom.value.trim();
      const nom = petition.elements.nom.value.trim();
      if (!prenom || !nom) { flash(petitionStatus, 'Indiquez votre prénom et votre nom.'); return; }
      petition.reset();
      flash(petitionStatus, `Merci ${prenom} ${nom} ! Projet pédagogique : votre signature n'est envoyée nulle part.`);
    });
  }

  /* ---------- 4. Le message dans la bouteille ---------- */
  const form = document.getElementById('bottle-form');
  const letter = document.getElementById('letter-text');
  const copyLetter = document.getElementById('copy-letter');
  const letterStatus = document.getElementById('letter-status');
  if (form && letter && copyLetter && letterStatus) {
    const EMPTY = letter.textContent;
    copyLetter.hidden = false;
    form.addEventListener('submit', (e) => e.preventDefault());

    const compose = () => {
      const pledges = [...form.querySelectorAll('input[name="pledge"]:checked')].map((c) => '— ' + c.value);
      if (!pledges.length) return '';
      return 'À la mer,\n\n'
        + 'Tu nous protèges sans qu’on le voie : tu as absorbé plus de 90 % de la chaleur en trop et environ un quart de notre CO₂. À mon tour :\n\n'
        + pledges.join('\n')
        + '\n\nSigné : quelqu’un qui vit peut-être loin de la côte.';
    };

    // le texte s'écrit lettre par lettre (sauf en mouvement réduit ou en pause : tout de suite)
    let timer = 0;
    const write = (text) => {
      clearInterval(timer);
      letter.classList.remove('is-typing');
      if (!text) { letter.textContent = EMPTY; return; }
      if (still()) { letter.textContent = text; return; }
      // on repart de ce qui est déjà écrit si le début est identique (cocher une case ajoute à la fin)
      let i = text.startsWith(letter.textContent) ? letter.textContent.length : 0;
      letter.classList.add('is-typing');
      timer = setInterval(() => {
        i = Math.min(text.length, i + 3);
        letter.textContent = text.slice(0, i);
        if (i >= text.length) { clearInterval(timer); letter.classList.remove('is-typing'); }
      }, 16);
    };

    const update = () => {
      const text = compose();
      copyLetter.disabled = !text;
      write(text);
      // pour les lecteurs d'écran : une annonce courte, pas chaque lettre
      const n = form.querySelectorAll('input[name="pledge"]:checked').length;
      flash(letterStatus, n ? `Message mis à jour : ${n} engagement${n > 1 ? 's' : ''}.` : '');
    };
    form.addEventListener('change', update);

    // pas de serveur : l'envoi est confirmé sur la page
    copyLetter.addEventListener('click', () => {
      if (!compose()) return;
      flash(letterStatus, 'Merci ! Projet pédagogique : votre engagement n\'est envoyé nulle part, à vous de le faire vivre.');
    });
  }

  /* ---------- 5. Les déchets qui coulent (chapitre 04 → fond du chapitre 05) ----------
     Couche fixe derrière le texte. Ils entrent avec le chapitre 04 et coulent plus vite
     que la page défile (SPEED) ; quand le sol (.seabed) les rattrape, ils y restent posés.
     Pendant la chute, ils ondulent doucement (arrêté par le bouton pause).
     Mouvement réduit : pas de chute, les déchets dessinés sur le fond suffisent. */
  const trash = document.querySelector('.trash');
  const ch4 = document.getElementById('chapitre-4');
  const floor = document.querySelector('.seabed__floor');
  if (trash && ch4 && floor) {
    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const ease = (v) => v * v * (3 - 2 * v);
    // Contour d'un déchet : des points le long du dessin (symbole #dechet-…),
    // en fractions de son cadre (0 → 1). Sert à le poser exactement sur le sol.
    const outline = (el) => {
      const pts = [];
      const id = (el.querySelector('use')?.getAttribute('href') || '').slice(1);
      const sym = id && document.getElementById(id);
      if (sym) {
        const box = sym.viewBox.baseVal;
        sym.querySelectorAll('path:not(.dash)').forEach((p) => {
          try {
            const L = p.getTotalLength();
            for (let k = 0; k <= 80; k++) {
              const q = p.getPointAtLength((L * k) / 80);
              pts.push([(q.x - box.x) / box.width, (q.y - box.y) / box.height]);
            }
          } catch { /* tracé illisible : on garde le cadre */ }
        });
      }
      return pts.length ? pts : [[0, 0], [1, 0], [1, 1], [0, 1]];
    };
    const items = [...trash.querySelectorAll('.trash__item')].map((el, i) => ({
      el,
      x: +el.dataset.x,                 // position horizontale (part de la largeur)
      delay: +el.dataset.delay,         // entre plus ou moins tard dans la chute
      rest: +el.dataset.rest,           // angle une fois posé
      tilt: (i % 2 ? 1 : -1) * (14 + i * 5),
      lift: 2,                          // posé juste au-dessus du trait du sol, sans le traverser
      shape: outline(el),               // points du dessin, pour le poser par son vrai contour
      phase: i * 1.7,
      w: 0, h: 0, restTop: 0,
    }));
    // vitesse de chute : pixels parcourus à l'écran pour 1 pixel défilé
    const SPEED = 0.45;
    // écart entre les déchets : 1 = étalés sur toute la descente, plus petit = plus groupés
    const GROUP = 0.3;
    const MAX_DELAY = Math.max(...items.map((it) => it.delay), 0.01);
    let start = 0, end = 1, t = 0, last = 0, raf = 0, on = false;

    // Le sol (ground.svg) est une ligne qui ondule : on relève sa hauteur
    // le long du tracé pour poser chaque déchet exactement dessus.
    const groundPath = floor.querySelector('path');
    const vb = floor.viewBox.baseVal;
    const samples = [];
    if (groundPath) {
      const L = groundPath.getTotalLength();
      for (let i = 0; i <= 300; i++) {
        const q = groundPath.getPointAtLength((L * i) / 300);
        samples.push([q.x, q.y]);
      }
      samples.sort((a, b) => a[0] - b[0]);
    }
    const groundAt = (fx) => {           // fx : 0 → 1 sur la largeur ; renvoie 0 (haut) → 1 (bas)
      if (!samples.length) return 0.5;
      const x = vb.x + fx * vb.width;
      let i = samples.findIndex((p) => p[0] >= x);
      if (i <= 0) return (samples[Math.max(0, i)][1] - vb.y) / vb.height;
      const [x0, y0] = samples[i - 1], [x1, y1] = samples[i];
      const y = y0 + ((y1 - y0) * (x - x0)) / Math.max(1e-6, x1 - x0);
      return (y - vb.y) / vb.height;
    };

    const measure = () => {
      const top = (el) => el.getBoundingClientRect().top + scrollY;
      start = top(ch4) - innerHeight * 0.6;              // les premiers entrent avec le chapitre 04
      end = Math.max(start + 1, root.scrollHeight - innerHeight);
      const fr = floor.getBoundingClientRect();
      const floorTop = fr.top + scrollY;
      for (const it of items) {
        const cs = getComputedStyle(it.el);
        it.w = parseFloat(cs.width); it.h = parseFloat(cs.height);
        it.from = -it.h * 1.5 - 20;          // juste au-dessus de l'écran
        // Position posée : on tourne chaque point du contour (angle final), on regarde
        // le sol juste en dessous, et on descend le déchet jusqu'à ce que son point le
        // plus bas touche le trait. Il ne le traverse jamais et ne flotte pas au-dessus.
        const a = it.rest * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
        const cxPx = it.x * innerWidth;      // centre du déchet à l'écran
        let centre = Infinity;               // hauteur du centre (page) une fois posé
        for (const [u, v] of it.shape) {
          const dx = (u - 0.5) * it.w, dy = (v - 0.5) * it.h;
          const rx = dx * cos - dy * sin, ry = dx * sin + dy * cos;
          const g = floorTop + groundAt((cxPx + rx - fr.left) / Math.max(1, fr.width)) * fr.height;
          centre = Math.min(centre, g - it.lift - ry);
        }
        it.restTop = centre - it.h / 2;
        // départs échelonnés, mais chacun a le temps d'atteindre le fond avant la fin de la page
        const latest = end - (it.restTop - end - it.from) / SPEED;
        it.start = start + (it.delay / MAX_DELAY) * Math.max(0, latest - start) * GROUP;
      }
    };

    let wasAway = null;
    const render = () => {
      const away = scrollY < start - innerHeight * 0.5;
      if (away !== wasAway) {             // on n'écrit le style que lorsqu'il change
        wasAway = away;
        trash.style.visibility = away ? 'hidden' : '';
      }
      if (away) return;
      for (const it of items) {
        // il coule plus vite que la page ; quand le sol le rattrape, il y reste posé
        const fall = it.from + SPEED * Math.max(0, scrollY - it.start);
        const ground = it.restTop - scrollY;
        const y = Math.min(fall, ground);
        const land = ease(clamp01(1 - (ground - fall) / 180));   // 0 en pleine eau → 1 posé
        const drift = 1 - land;
        const x = it.x * innerWidth - it.w / 2 + Math.sin(t * 0.45 + it.phase) * 16 * drift;
        const rot = it.tilt * drift + it.rest * land + Math.sin(t * 0.6 + it.phase) * 9 * drift;
        it.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`;
      }
    };

    const frame = (now) => {
      raf = 0;
      if (!on) return;
      if (!still()) t += Math.min(0.05, (now - last) / 1000);
      last = now;
      render();
      if (!still() && trash.style.visibility !== 'hidden') raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };

    const setup = () => {
      on = !motionQuery.matches;
      trash.hidden = !on;
      root.classList.toggle('has-trash', on);
      if (on) { measure(); render(); kick(); }
    };
    // Performance : au défilement, on demande seulement une image (kick) ; le dessin se fait
    // une fois par image dans frame(), au lieu d'être fait deux fois (ici + dans frame).
    addEventListener('scroll', () => { if (on) kick(); }, { passive: true });
    // Les changements de taille arrivent en rafale (contenu qui apparaît, fenêtre redimensionnée) :
    // on les regroupe en une seule mesure par image pour éviter les recalculs de mise en page répétés.
    let measureRaf = 0;
    new ResizeObserver(() => {
      if (!on || measureRaf) return;
      measureRaf = requestAnimationFrame(() => { measureRaf = 0; measure(); render(); });
    }).observe(document.body);
    new MutationObserver(kick).observe(root, { attributes: true, attributeFilter: ['class'] });  // bouton pause
    motionQuery.addEventListener('change', setup);
    setup();
  }

  /* ---------- 6. Le son d'ambiance ----------
     Coupé par défaut (pas de lecture automatique) : le bouton sous « pause » l'active.
     Le son suit la plongée :
       - en surface (accueil) : les vagues sur la plage (reinsamba, CC BY-NC 4.0) ;
       - sous l'eau : le fond sous-marin (DCSFX, CC0) et, très bas, une mélodie de cloches
         (thatjeffcarter, CC BY 4.0, original converti en MP3 pour l'alléger).
     On passe de l'un à l'autre en fondu pendant la plongée du hero ; une piste ne démarre
     qu'au moment où on l'entend (la musique commence donc sous l'eau). Fondu à l'activation
     et à l'arrêt. Le son continue quand on change d'onglet. Fichiers chargés au premier clic. */
  const soundBtn = document.getElementById('sound-toggle');
  const heroSection = document.getElementById('chapitre-1');
  if (soundBtn && 'Audio' in window) {
    const label = soundBtn.querySelector('.sound-toggle__label');
    const tracks = [
      { el: new Audio(), src: 'assets/son-vagues.wav', level: 0.22, under: false },   // surface
      { el: new Audio(), src: 'assets/son-fond-marin.wav', level: 0.18, under: true },  // discret : un fond
      { el: new Audio(), src: 'assets/141865__thatjeffcarter__we-listen-melody.mp3', level: 0.08, under: true },  // très bas, en fond
    ];
    tracks.forEach((t) => { t.el.loop = true; t.el.preload = 'none'; });
    let on = false, fadeId = 0, mix = 0;   // mix : 0 (silence) → 1 (fondu terminé)

    // profondeur : 0 en surface → 1 sous l'eau, selon l'avancée de la plongée du hero
    const depth = () => {
      if (!heroSection) return 1;
      const r = heroSection.getBoundingClientRect();
      const dive = -r.top / Math.max(1, r.height - innerHeight);
      const x = Math.min(1, Math.max(0, (dive - 0.35) / 0.45));
      return x * x * (3 - 2 * x);
    };
    const apply = () => {
      const u = depth();
      tracks.forEach((t) => {
        const v = Math.min(1, mix * t.level * (t.under ? u : 1 - u));
        t.el.volume = v;
        if (v > 0.001 && on && t.el.paused) {          // on l'entend : elle démarre
          if (!t.el.src) t.el.src = t.src;
          t.el.play().catch(() => {});
        } else if (v <= 0.001 && !t.el.paused) {        // inaudible : en pause
          t.el.pause();
        }
      });
    };

    const fadeTo = (target, ms, done) => {
      clearInterval(fadeId);
      const from = mix, t0 = performance.now();
      fadeId = setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / ms);
        mix = from + (target - from) * k;
        apply();
        if (k >= 1) { clearInterval(fadeId); if (done) done(); }
      }, 40);
    };
    const play = () => { mix = Math.max(mix, 0.002); apply(); fadeTo(1, 1500); };
    const stop = () => fadeTo(0, 800, () => { if (!on) tracks.forEach((t) => t.el.pause()); });

    // en défilant, les vagues laissent la place au fond sous-marin (et inversement en remontant)
    let soundTick = false;
    addEventListener('scroll', () => {
      if (!on || soundTick) return;
      soundTick = true;
      requestAnimationFrame(() => { soundTick = false; apply(); });
    }, { passive: true });

    soundBtn.hidden = false;
    soundBtn.addEventListener('click', () => {
      on = !on;
      soundBtn.setAttribute('aria-pressed', String(on));
      label.textContent = on ? 'Couper le son' : 'Activer le son';
      if (on) play();
      else stop();
    });
  }

  /* ---------- 7. Performance : décor en pause hors de l'écran ----------
     Les coraux et les algues se balancent en boucle (animations CSS). Ce sont des
     éléments SVG : le navigateur doit les repeindre à chaque image, même quand on ne
     les voit pas (Lighthouse : « non-composited animations »). On met donc leurs
     animations en pause tant qu'ils sont hors de l'écran (.is-offscreen, partie-2.css). */
  const decor = document.querySelectorAll('.reef, .seabed');
  if (decor.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle('is-offscreen', !e.isIntersecting));
    }, { rootMargin: '100px 0px' });   // reprend un peu avant d'entrer à l'écran
    decor.forEach((el) => io.observe(el));
  }
})();
