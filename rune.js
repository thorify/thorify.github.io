// Runa ᚦ rysowana wyładowaniami: stały szkielet i co jakiś czas błyskawica po jej krawędziach.
(() => {
  const cv = document.getElementById('rune'), cx = cv.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let w, h, pts, seg, bolts = [], next = 0, raf = 0, seen = true;

  function size() {
    const d = Math.min(devicePixelRatio || 1, 2), r = cv.getBoundingClientRect();
    w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; cx.setTransform(d, 0, 0, d, 0, 0);
    const wide = w > 820, H = wide ? Math.min(h * .84, 700) : Math.min(h * .47, 360);
    const x = wide ? Math.min(w * .5 + 190, w - H * .5) : w * .5 - H * .13, y = wide ? (h - H) / 2 : 26;
    pts = {a: [x, y], b: [x, y + H], c: [x, y + H * .2], d: [x + H * .36, y + H * .47], e: [x, y + H * .74]};
    seg = [['a', 'b'], ['c', 'd'], ['d', 'e']];
    draw(0);
  }
  function jag(p, q, amp) {             // łamana między punktami, dzielona na pół
    let l = [p, q];
    for (let k = 0; k < 6; k++, amp *= .52) {
      const n = [l[0]];
      for (let i = 1; i < l.length; i++) {
        const [a, b] = [l[i - 1], l[i]], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, o = (Math.random() - .5) * amp;
        n.push([(a[0] + b[0]) / 2 - dy / L * o, (a[1] + b[1]) / 2 + dx / L * o], b);
      }
      l = n;
    }
    return l;
  }
  const line = (l, c, t, a) => {
    cx.globalAlpha = a; cx.strokeStyle = c; cx.lineWidth = t; cx.beginPath();
    l.forEach((p, i) => i ? cx.lineTo(...p) : cx.moveTo(...p)); cx.stroke();
  };
  function strike(t) {
    const amp = Math.abs(pts.b[1] - pts.a[1]) * .075;
    const all = Math.random() < .35;
    (all ? seg : [seg[Math.random() * 3 | 0]]).forEach(([p, q]) => bolts.push({l: jag(pts[p], pts[q], amp), t}));
  }
  function draw(t) {
    cx.clearRect(0, 0, w, h); cx.lineCap = 'butt'; cx.lineJoin = 'miter';
    const H = pts.b[1] - pts.a[1];
    for (const [p, q] of [['a', 'b']]) line([pts[p], pts[q]], '#6a45a8', H * .062, .5);
    line([pts.c, pts.d, pts.e], '#6a45a8', H * .062, .5);
    line([pts.a, pts.b], '#c9a9ff', 1.2, .55); line([pts.c, pts.d, pts.e], '#c9a9ff', 1.2, .55);
    bolts = bolts.filter(b => t - b.t < 620);
    for (const b of bolts) {
      const k = 1 - (t - b.t) / 620, a = k * k * (Math.random() * .35 + .65);
      line(b.l, '#86f7b5', H * .022, a * .16); line(b.l, '#86f7b5', H * .009, a * .4); line(b.l, '#eafff2', 1.7, a);
    }
    cx.globalAlpha = 1;
  }
  function still() { bolts = []; const t = 0; seg.forEach(([p, q]) => bolts.push({l: jag(pts[p], pts[q], (pts.b[1] - pts.a[1]) * .075), t})); draw(t); bolts = []; }
  function loop(t) {
    if (t > next) { strike(t); next = t + 900 + Math.random() * 2600; }
    draw(t); raf = requestAnimationFrame(loop);
  }
  function go() { cancelAnimationFrame(raf); if (calm.matches) still(); else if (seen && !document.hidden) raf = requestAnimationFrame(loop); }
  addEventListener('resize', () => { size(); go(); });
  document.addEventListener('visibilitychange', go);
  calm.addEventListener('change', go);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; go(); }).observe(cv);
  size(); go();
})();
