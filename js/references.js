/* =========================================================
   references.js — page « Sources et crédits »
   Les blocs montent doucement en fondu quand ils arrivent à l'écran
   (même mouvement que .reveal dans le récit). Sans JS ou en mouvement
   réduit : tout est visible tout de suite (voir css/references.css).
   ========================================================= */
(() => {
  'use strict';
  if (!('IntersectionObserver' in window)) return;

  const root = document.documentElement;
  root.classList.add('refs-js');

  const blocks = [...document.querySelectorAll('.refs__intro, .refs__toc, .refs__zone > h2, .refs__text, .ref, .refs__back-end')];
  // dans une même liste, les références arrivent l'une après l'autre
  document.querySelectorAll('.refs__list').forEach((list) => {
    [...list.children].forEach((li, i) => li.style.setProperty('--i', Math.min(i, 4)));
  });

  const show = (el) => el.classList.add('is-in');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
    }
  }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });

  blocks.forEach((el) => {
    el.classList.add('refs-reveal');
    io.observe(el);
  });

  // saut direct vers une zone (#zone-4…) : ce qui est déjà au-dessus de l'écran apparaît aussi
  addEventListener('hashchange', () => {
    blocks.forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) show(el); });
  });
})();
