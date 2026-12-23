// Petit script local : l'ouverture qui vole, le léger glissement des personnages, l'air qui passe (pétales, feuilles, bulles, lucioles).
// Sans lui, la page est complète. « Mouvement réduit » : rien ne bouge.
(() => {
  const $ = (s) => [...document.querySelectorAll(s)], calme = matchMedia('(prefers-reduced-motion: reduce)'), film = document.querySelector('.film video'), pause = document.querySelector('.pause');
  if (!film) return;
  const racine = document.documentElement, glisse = $('[data-p]'), lieux = $('[data-air]'), vents = $('.vents'), mer = document.querySelector('.mer .tableau'); racine.classList.add('js');
  let bouge = false, vu = true;

  const jouer = () => {
    if (!film.src && !navigator.connection?.saveData) { film.src = matchMedia('(max-width:760px), (max-aspect-ratio:1/1)').matches ? film.dataset.haut : film.dataset.large; film.addEventListener('playing', () => film.classList.add('va'), { once: true }); }
    if (film.src && vu && bouge) film.play().catch(() => {});
  };
  new IntersectionObserver(([e]) => { vu = e.isIntersecting; vu ? jouer() : film.pause(); }).observe(film);
  new IntersectionObserver((L) => L.forEach((e) => e.target.classList.toggle('va', e.isIntersecting))).observe(vents[0]);

  // glissement : chaque personnage détouré avance un peu plus vite ou plus lentement que son paysage
  let prevu = 0;
  const poser = () => { prevu = 0; const h = innerHeight; for (const e of glisse) { const b = e.parentElement.getBoundingClientRect(); if (b.bottom < -h || b.top > 2 * h) continue; const d = Math.max(-1, Math.min(1, (b.top + b.height / 2 - h / 2) / h)); e.style.transform = bouge ? `translate3d(0,${(-d * e.dataset.p * h).toFixed(1)}px,0)` : ''; } };
  addEventListener('scroll', () => { if (bouge) prevu ||= requestAnimationFrame(poser); }, { passive: true });

  // l'air : une vingtaine de formes, selon le lieu traversé
  const toile = document.createElement('canvas'), g = toile.getContext('2d'); toile.className = 'air'; toile.setAttribute('aria-hidden', 'true');
  const PETALE = new Path2D('M0 9C-5 5-6-2-4-6c1-2 2.6-2.4 3.4-1L0-6l.6-1C1.4-8.4 3-8 4-6 6-2 5 5 0 9z'), FEUILLE = new Path2D('M0 10C-6 5-5-4 0-10 5-4 6 5 0 10z');
  let L = 0, H = 0, air = 'petales', N = [], t0 = 0, tour = 0;
  const taille = () => { const k = Math.min(devicePixelRatio || 1, 1.5); L = innerWidth; H = innerHeight; toile.width = L * k; toile.height = H * k; g.setTransform(k, 0, 0, k, 0, 0); };
  const naitre = (n, partout) => { const z = 0.5 + Math.random(), m = air === 'bulles'; Object.assign(n, { air, z, x: partout ? Math.random() * L : m ? Math.random() * L : -20 - Math.random() * L * 0.3, y: m ? (partout ? Math.random() * H : H + 20) : Math.random() * H * (partout ? 1 : 0.9), a: Math.random() * 7, w: (Math.random() - 0.5) * 2, f: Math.random() * 7, vie: 0 }); return n; };
  const dessiner = (t) => {
    if (!bouge) return; tour = requestAnimationFrame(dessiner); const dt = Math.min(0.05, (t - t0) / 1000); t0 = t; if (dt <= 0) return;
    const milieu = lieux.find((e) => { const b = e.getBoundingClientRect(); return b.top <= H * 0.55 && b.bottom > H * 0.55; }); if (milieu) air = milieu.dataset.air;
    g.clearRect(0, 0, L, H); const eau = mer.getBoundingClientRect(), haut = eau.top + eau.height * 0.5;       // les bulles restent sous l'eau
    for (const n of N) {
      n.vie += n.air === air ? dt : -dt * 1.6; if (n.vie < 0) { if (air === 'rien') { n.vie = 0; n.air = 'rien'; continue; } naitre(n, true); } if (n.air === 'rien') { if (air !== 'rien') naitre(n, true); continue; }
      const s = t / 1000; n.vie = Math.min(n.vie, 1); g.globalAlpha = n.vie * 0.9 * (L < 760 ? 0.55 : Math.max(0.22, Math.min(1, (n.x / L - 0.4) * 8)));       // presque effacés devant les textes
      if (n.air === 'petales' || n.air === 'feuilles') {
        n.x += (46 + 34 * Math.sin(s * 0.5 + n.f)) * n.z * dt; n.y += (18 + 20 * Math.sin(s * 0.9 + n.f * 2)) * n.z * dt; n.a += n.w * dt;
        g.save(); g.translate(n.x, n.y); g.rotate(n.a); g.scale(n.z * 0.85, n.z * 0.85 * (0.35 + 0.65 * Math.abs(Math.sin(s * 1.3 + n.f)))); g.fillStyle = n.air === 'petales' ? (n.f > 3.5 ? '#F6C3D4' : '#FBE3EA') : (n.f > 4 ? '#D9803A' : n.f > 2 ? '#E2B64A' : '#A9512B'); g.fill(n.air === 'petales' ? PETALE : FEUILLE); g.restore();
      } else if (n.air === 'bulles') { n.y -= 34 * n.z * dt; n.x += Math.sin(s * 1.4 + n.f) * 9 * dt; g.globalAlpha *= n.y < haut || n.y > eau.bottom ? 0 : 0.6; g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.beginPath(); g.arc(n.x, n.y, 2 + n.z * 3, 0, 7); g.stroke(); }
      else { n.x += Math.sin(s * 0.4 + n.f) * 14 * dt; n.y += Math.cos(s * 0.55 + n.f * 1.7) * 11 * dt; g.globalAlpha *= 0.25 + 0.75 * Math.max(0, Math.sin(s * 0.9 + n.f * 3)); const r = 7 * n.z, d = g.createRadialGradient(n.x, n.y, 0, n.x, n.y, r); d.addColorStop(0, '#FFF6C8'); d.addColorStop(0.3, 'rgba(255,214,120,.8)'); d.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = d; g.beginPath(); g.arc(n.x, n.y, r, 0, 7); g.fill(); }
      if (n.x > L + 30 || n.y > H + 30 || n.y < -30) naitre(n, false);
    }
  };
  const regler = (b) => {
    bouge = b; racine.classList.toggle('arrete', !b); pause.setAttribute('aria-label', b ? 'Arrêter le mouvement' : 'Reprendre le mouvement'); poser(); cancelAnimationFrame(tour);
    if (b) { if (!toile.isConnected) document.body.append(toile); taille(); if (!N.length) N = Array.from({ length: L < 760 ? 9 : 18 }, () => naitre({}, true)); t0 = performance.now(); tour = requestAnimationFrame(dessiner); jouer(); } else { g.clearRect(0, 0, L, H); film.pause(); }
  };
  addEventListener('resize', taille); pause.hidden = false; pause.addEventListener('click', () => regler(!bouge));
  calme.addEventListener?.('change', () => regler(!calme.matches)); regler(!calme.matches);
})();
