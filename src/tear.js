// Paper-tear transition: a copy of the old page is ripped into two halves over the new one.
const Tear = (() => {
  let layer = null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function cancel() {
    if (layer) layer.remove();
    layer = null;
  }

  // Jagged vertical rip as [x%, y%] points: slow wander plus fine fibre noise.
  function rip() {
    const pts = [];
    let drift = 50;
    for (let y = 0; y <= 100; y += 1.25) {
      drift = Math.min(58, Math.max(42, drift + (Math.random() - .5) * 3.6));
      pts.push([drift + (Math.random() - .5) * 2.2, y]);
    }
    return pts;
  }

  function clip(pts, side, offset, fuzz) {
    const edge = pts.map(([x, y]) => {
      const out = offset + Math.random() * fuzz;
      return `calc(${x.toFixed(2)}% ${side ? '-' : '+'} ${out.toFixed(1)}px) ${y}%`;
    });
    const corners = side ? ['100% 100%', '100% 0%'] : ['0% 100%', '0% 0%'];
    return `polygon(${edge.join(',')},${corners.join(',')})`;
  }

  function el(cls, parent) {
    const node = document.createElement('div');
    node.className = cls;
    parent.append(node);
    return node;
  }

  // Snapshot the current view, let `swap` render the next page, then tear the snapshot.
  function run(view, swap) {
    cancel();
    if (reduced.matches || !view.firstChild || !Element.prototype.animate) return swap();

    const top = view.getBoundingClientRect().top;
    const snapshot = view.firstElementChild.cloneNode(true);
    snapshot.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    snapshot.querySelectorAll('img').forEach(n => { n.loading = 'eager'; });

    layer = el('tear', document.body);
    layer.setAttribute('aria-hidden', 'true');
    layer.inert = true;
    const points = rip();
    const halves = [0, 1].map(side => {
      const half = el('tear-half', layer);
      el('tear-shade', half).style.clipPath = clip(points, side, 16, 2);
      el('tear-shade', half).style.clipPath = clip(points, side, 9, 2);
      el('tear-fibre', half).style.clipPath = clip(points, side, 3, 9);
      el('tear-core', half).style.clipPath = clip(points, side, 1, 4);
      const face = el('tear-face', half);
      face.style.clipPath = clip(points, side, -5, 1.5);
      el('bg', face);
      const page = side ? snapshot : snapshot.cloneNode(true);
      page.style.transform = `translateY(${top}px)`;
      face.append(page);
      return half;
    });

    swap();

    const current = layer;
    const animations = halves.map((half, side) => {
      const dir = side ? 1 : -1;
      return half.animate([
        { transform: 'translate(0,0) rotate(0deg)', offset: 0 },
        { transform: `translate(${dir * 1.2}%,0) rotate(${dir * 2.5}deg)`, offset: .22 },
        { transform: `translate(${dir * 2}%,0) rotate(${dir * 3}deg)`, offset: .34 },
        { transform: `translate(${dir * 75}%,9%) rotate(${dir * 19}deg)`, offset: 1 }
      ], { duration: 950, easing: 'cubic-bezier(.5,.05,.6,1)', fill: 'forwards' });
    });
    Promise.all(animations.map(a => a.finished)).then(() => {
      if (layer === current) cancel();
    }, () => {});
  }

  return { run, cancel };
})();
