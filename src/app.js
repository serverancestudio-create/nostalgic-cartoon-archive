(() => {
  const view = document.getElementById('view');
  const decades = Object.keys(ARCHIVE);
  const scrollMemory = new Map();
  let currentPath = null;

  const slug = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

  function picture(folder, [id, title], lazy) {
    return `<span class="frame"><img src="assets/${folder}/${id}.webp" alt="${esc(title)} poster"
      ${lazy ? 'loading="lazy"' : ''} decoding="async"></span>`;
  }

  const keys = active => decades.map(d =>
    `<a class="key" href="#/${d}" ${d === active ? 'aria-current="page"' : ''}><span>${d}</span></a>`).join('');

  const sticker = (name, alt) => `<img class="sticker ${name}" src="assets/stickers/${name}.webp" alt="${alt}">`;

  const home = () => `
    <div class="page home">
      ${sticker('hand', "The Other Mother's metal hand")}
      ${sticker('bart', 'Bart Simpson peeking in')}
      ${sticker('teddy', "Mr. Bean's teddy bear")}
      ${sticker('panther', 'The Pink Panther lounging')}
      <header class="masthead">
        <h1><small>The Nostalgic</small> Cartoon <span>Archive</span></h1>
        <p>Five decades. Pick one and turn the page.</p>
      </header>
      <nav class="keypad" aria-label="Decades">${keys()}</nav>
    </div>`;

  function gallery(decade) {
    const cards = ARCHIVE[decade].map(c => c ? `
      <li><a class="card" href="#/${decade}/${slug(c[1])}">
        ${picture('thumbs', c, true)}
        <h2>${esc(c[1])}</h2>
        <p class="year">${c[2]}</p>
        <p class="story"><span>${esc(c[3])}</span> <span>${esc(c[4])}</span></p>
      </a></li>` : `
      <li><div class="card empty">
        <span class="frame missing"></span>
        <h2>Missing entry</h2>
        <p class="story"><span>This poster was not supplied.</span> <span>The slot is saved for it.</span></p>
      </div></li>`).join('');
    return `
      <div class="page">
        <nav class="bar" aria-label="Archive"><a class="back" href="#/">Home</a>
          <div class="keyrow">${keys(decade)}</div></nav>
        <h1 class="plate">The ${decade}s</h1>
        <ul class="grid">${cards}</ul>
      </div>`;
  }

  function detail(decade, c) {
    return `
      <div class="page">
        <nav class="bar" aria-label="Archive"><a class="back" href="#/${decade}">Back to the ${decade}s</a>
          <a class="back" href="#/">Home</a></nav>
        <article class="sheet">
          ${picture('posters', c, false)}
          <div>
            <h1>${esc(c[1])}</h1>
            <p class="year">${c[2]}</p>
            <p class="story"><span>${esc(c[3])}</span> <span>${esc(c[4])}</span></p>
          </div>
        </article>
      </div>`;
  }

  function resolve() {
    const [decade, name] = location.hash.replace(/^#\/?/, '').split('/');
    if (!decade) return { path: '', title: '', html: home() };
    if (ARCHIVE[decade]) {
      if (!name) return { path: decade, title: `The ${decade}s`, html: gallery(decade) };
      const c = ARCHIVE[decade].find(x => x && slug(x[1]) === name);
      if (c) return { path: `${decade}/${name}`, title: c[1], html: detail(decade, c) };
    }
    return { path: '404', title: 'Page not found', html: `
      <div class="page"><h1 class="plate">Page not found</h1>
      <p class="center"><a class="back" href="#/">Home</a></p></div>` };
  }

  // Loading placeholder and missing-image fallback.
  function watch(img) {
    const frame = img.closest('.frame');
    if (!frame) return;
    const done = () => frame.classList.add(img.naturalWidth ? 'loaded' : 'missing');
    if (img.complete) done();
    else { img.addEventListener('load', done); img.addEventListener('error', done); }
  }

  function render() {
    const next = resolve();
    if (next.path === currentPath) return;
    const first = currentPath === null;
    if (!first) scrollMemory.set(currentPath, scrollY);
    // Going up a level restores where the visitor was; going down starts at the top.
    const goingUp = !first && currentPath.startsWith(next.path) && next.path !== '';
    const swap = () => {
      view.innerHTML = next.html;
      view.querySelectorAll('img').forEach(watch);
      scrollTo(0, goingUp ? scrollMemory.get(next.path) || 0 : 0);
    };
    currentPath = next.path;
    document.title = (next.title ? `${next.title} · ` : '') + 'Nostalgic Cartoon Archive';
    if (first) swap();
    else {
      Tear.run(view, swap);
      view.focus({ preventScroll: true });
    }
  }

  history.scrollRestoration = 'manual';
  addEventListener('hashchange', render);
  addEventListener('resize', Tear.cancel);
  render();
})();
