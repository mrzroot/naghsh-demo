// Hero motion for Naghsh Kaghaz: a fan of paper sheets that spreads toward the pointer; a click prints a fresh sheet off the stack.
(() => {
  const hero = document.querySelector('.intro');
  if (!hero) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'site-motion';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;border-radius:inherit';
  hero.style.position = 'relative';
  hero.style.isolation = 'isolate';
  hero.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0.5, y: 0.5, inside: false };
  let w = 0, h = 0, raf = 0, visible = true, t = 0;
  const color = (name, fallback) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  // --- subject-specific state and drawing ---
  const N = 6, ink = [0.82, 0.6, 0.74, 0.5, 0.8, 0.66, 0.42];
  let spread = 0.05, print = 0, printed = false;

  function sheet(px, py, sw, sh, angle, lift, lines, paper, edge, accent) {
    ctx.save();
    ctx.translate(px, py - lift); ctx.rotate(angle);
    ctx.globalAlpha = 0.3; ctx.fillStyle = paper; ctx.fillRect(-sw / 2, -sh, sw, sh);
    ctx.globalAlpha = 0.28; ctx.strokeStyle = edge; ctx.strokeRect(-sw / 2, -sh, sw, sh);
    ctx.fillStyle = accent; ctx.globalAlpha = 0.26;
    // printed lines run right-to-left like the Persian page they come from
    for (let i = 0; i < lines; i++) {
      const lw = (sw - 20) * ink[i];
      ctx.fillRect(sw / 2 - 10 - lw, -sh + 14 + i * sh * 0.11, lw, 2.5);
    }
    ctx.restore();
  }

  function draw() {
    const paper = color('--paper', '#fbf6e8'), edge = color('--line', '#cbbb9f'), accent = color('--accent', '#804323');
    ctx.clearRect(0, 0, w, h);
    const target = (pointer.inside ? 0.03 + (1 - pointer.x) * 0.09 : 0.05) + Math.sin(t * 0.02) * 0.004;
    spread += (target - spread) * 0.06;
    if (print > 0) print = Math.max(0, print - 0.012);
    const p = 1 - print;
    const sw = Math.min(h * 0.32, 110), sh = sw * 1.41;
    const px = Math.max(sw * 0.95, w * 0.14), py = h * 0.5 + sh * 0.5;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < N; i++) {
      const top = i === N - 1, angle = (i - (N - 1) / 2) * spread;
      const lift = top && print > 0 ? Math.sin(p * Math.PI) * sh * 0.3 : 0;
      const lines = top ? (print > 0 ? Math.floor(p * ink.length) : printed ? ink.length : 0) : 0;
      sheet(px, py, sw, sh, top ? angle - lift * 0.002 : angle, lift, lines, paper, edge, accent);
    }
    ctx.globalAlpha = 1;
  }

  function loop() {
    raf = 0;
    if (!visible || document.hidden || reduced.matches) return;
    t++; draw();
    raf = requestAnimationFrame(loop);
  }
  const start = () => { if (!raf) raf = requestAnimationFrame(loop); };

  hero.addEventListener('pointermove', e => {
    const b = hero.getBoundingClientRect();
    pointer.x = (e.clientX - b.left) / b.width; pointer.y = (e.clientY - b.top) / b.height; pointer.inside = true;
  });
  hero.addEventListener('pointerleave', () => { pointer.inside = false; });
  hero.addEventListener('pointerdown', () => { printed = true; print = reduced.matches ? 0 : 1; if (reduced.matches) draw(); });
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(hero);
  document.addEventListener('visibilitychange', start);
  reduced.addEventListener('change', () => { draw(); start(); });
  resize(); start();
})();
