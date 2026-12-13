/* =========================================================
   partie-2.js — Suites des chapitres 02 et 03, chapitres 04 et 05
   1. 03 (suite) · le curseur du pH dissout la coquille (interaction signature)
   2. 02 (suite) · les coraux pâlissent à mesure qu'on descend
   3. 05 · copier le lien du récit
   4. 05 · le message dans la bouteille : on coche, le texte s'écrit tout seul
   5. 04 → 05 · les déchets qui coulent jusqu'au fond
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
    const STEPS = [
      { erode: 0, text: 'pH 8,2 vers 1850 : la coquille se forme sans peine.', value: 'pH 8,2 : vers 1850' },
      { erode: 0.33, text: "pH 8,1 aujourd'hui : environ 30 % d'acidité en plus qu'avant l'ère industrielle. La coquille se forme moins bien.", value: "pH 8,1 : aujourd'hui" },
      { erode: 1, text: "pH 7,8 en 2100 si nos émissions continuent ainsi : les coquilles auraient encore plus de mal à se former.", value: 'pH 7,8 : en 2100 si les émissions continuent' },
    ];
    const update = () => {
      const s = STEPS[Number(range.value)] || STEPS[1];
      shell.style.setProperty('--erode', s.erode);
      out.textContent = s.text;
      range.setAttribute('aria-valuetext', s.value);
    };
    range.addEventListener('input', update);
    update();
  }

  /* ---------- 2. Les coraux qui pâlissent ---------- */
  const reef = document.querySelector('.reef');
  const reefChapter = document.querySelector('.chapter--recifs');
  if (reef && reefChapter) {
    let ticking = false;
    const bleach = () => {
      ticking = false;
      const r = reefChapter.getBoundingClientRect();
      // en couleurs à l'arrivée dans le chapitre → blanchis vers sa fin
      const p = (innerHeight - r.top) / (r.height);
      reef.style.setProperty('--bleach', Math.min(1, Math.max(0, (p - 0.4) / 0.5)).toFixed(3));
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

    copyLetter.addEventListener('click', async () => {
      const text = compose();
      if (!text) return;
      flash(letterStatus, (await copyText(text)) ? 'Message copié : à vous de le faire circuler.' : 'Copie impossible : sélectionnez le texte à la main.');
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
    const items = [...trash.querySelectorAll('.trash__item')].map((el, i) => ({
      el,
      x: +el.dataset.x,                 // position horizontale (part de la largeur)
      delay: +el.dataset.delay,         // entre plus ou moins tard dans la chute
      rest: +el.dataset.rest,           // angle une fois posé
      tilt: (i % 2 ? 1 : -1) * (14 + i * 5),
      sink: 3 + ((i * 7) % 10),         // un peu enfoncé dans le sol
      phase: i * 1.7,
      w: 0, h: 0, half: 0,
    }));
    // vitesse de chute : pixels parcourus à l'écran pour 1 pixel défilé
    const SPEED = 0.45;
    // écart entre les déchets : 1 = étalés sur toute la descente, plus petit = plus groupés
    const GROUP = 0.3;
    const MAX_DELAY = Math.max(...items.map((it) => it.delay), 0.01);
    let start = 0, end = 1, floorDoc = 0, t = 0, last = 0, raf = 0, on = false;

    const measure = () => {
      const top = (el) => el.getBoundingClientRect().top + scrollY;
      start = top(ch4) - innerHeight * 0.6;              // les premiers entrent avec le chapitre 04
      end = Math.max(start + 1, root.scrollHeight - innerHeight);
      floorDoc = top(floor) + floor.getBoundingClientRect().height / 2;   // ligne du sol (page)
      for (const it of items) {
        const cs = getComputedStyle(it.el);
        it.w = parseFloat(cs.width); it.h = parseFloat(cs.height);
        const a = it.rest * Math.PI / 180;   // demi-hauteur une fois tourné
        it.half = (Math.abs(it.w * Math.sin(a)) + Math.abs(it.h * Math.cos(a))) / 2;
        it.from = -it.h * 1.5 - 20;          // juste au-dessus de l'écran
        it.lie = it.sink - it.half - it.h / 2;   // décalage par rapport au sol une fois posé
        // départs échelonnés, mais chacun a le temps d'atteindre le fond avant la fin de la page
        const latest = end - (floorDoc - end + it.lie - it.from) / SPEED;
        it.start = start + (it.delay / MAX_DELAY) * Math.max(0, latest - start) * GROUP;
      }
    };

    const render = () => {
      const away = scrollY < start - innerHeight * 0.5;
      trash.style.visibility = away ? 'hidden' : '';
      if (away) return;
      for (const it of items) {
        // il coule plus vite que la page ; quand le sol le rattrape, il y reste posé
        const fall = it.from + SPEED * Math.max(0, scrollY - it.start);
        const ground = floorDoc - scrollY + it.lie;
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
    addEventListener('scroll', () => { if (on) { render(); kick(); } }, { passive: true });
    new ResizeObserver(() => { if (on) { measure(); render(); } }).observe(document.body);
    new MutationObserver(kick).observe(root, { attributes: true, attributeFilter: ['class'] });  // bouton pause
    motionQuery.addEventListener('change', setup);
    setup();
  }
})();
