{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const cfg = window.SITE || { root: '', clean: true, preview: false };

/* toast */
const toastEl = $('.toast');
let toastT = 0;
function toast(msg) { if (!toastEl) return; toastEl.textContent = msg; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2200); }

/* share and copy */
async function copyText(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok); } catch (e) { toast(t); } }
$$('[data-share]').forEach(b => b.addEventListener('click', async () => {
  const url = b.dataset.share || location.href, title = document.title;
  if (navigator.share) { try { await navigator.share({ title, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  copyText(url, 'نسخت الرابط');
}));
$$('[data-copy]').forEach(b => b.addEventListener('click', () => copyText(b.dataset.copy, 'نسخت الإيميل')));

/* top bar */
const top = $('.top');
const onScroll = () => top && top.classList.toggle('is-scrolled', scrollY > 20);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* preview-only font switcher */
const sw = $('.fontsw');
if (sw) {
  let f = 'hayyakum'; try { f = localStorage.getItem('font-v2') || f; } catch (e) {}
  const set = v => { document.documentElement.dataset.font = v; $$('button', sw).forEach(b => b.setAttribute('aria-pressed', b.dataset.font === v)); try { localStorage.setItem('font-v2', v); } catch (e) {} };
  $$('button', sw).forEach(b => b.addEventListener('click', () => set(b.dataset.font))); set(f);
}

/* hero spotlight */
const hero = $('.hero');
if (hero) {
  requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-in')));
  const fig = $('.hero__figure');
  if (!fine) $('.hint-text').textContent = 'المس الشاشة وحرك الضوء';
  let tx = .5, ty = .3, x = tx, y = ty, last = -1e9, raf = 0, visible = true;
  const aim = (cx, cy) => { const r = hero.getBoundingClientRect(); tx = (cx - r.left) / r.width; ty = (cy - r.top) / r.height; last = performance.now(); };
  hero.addEventListener('pointermove', e => aim(e.clientX, e.clientY));
  hero.addEventListener('pointerdown', e => aim(e.clientX, e.clientY));
  hero.addEventListener('touchmove', e => { const t = e.touches[0]; aim(t.clientX, t.clientY); }, { passive: true });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf && !reduce) raf = requestAnimationFrame(loop); }).observe(hero);
  function paint() {
    hero.style.setProperty('--mx', (x * 100).toFixed(2) + '%'); hero.style.setProperty('--my', (y * 100).toFixed(2) + '%');
    const hr = hero.getBoundingClientRect(), fr = fig.getBoundingClientRect();
    fig.style.setProperty('--fx', ((x * hr.width - (fr.left - hr.left)) / fr.width * 100).toFixed(2) + '%');
    fig.style.setProperty('--fy', ((y * hr.height - (fr.top - hr.top)) / fr.height * 100).toFixed(2) + '%');
  }
  function loop(t) {
    raf = 0; if (!visible) return;
    if (t - last > 2400) { const s = t / 1000; tx = .5 + Math.sin(s * .37) * .34; ty = .36 + Math.sin(s * .71) * .24; }
    x += (tx - x) * .1; y += (ty - y) * .1; paint();
    raf = requestAnimationFrame(loop);
  }
  if (reduce) { x = .5; y = .3; paint(); } else raf = requestAnimationFrame(loop);
}

/* starry sky behind the road, drawn once per size */
$$('.sky canvas').forEach(cv => {
  const draw = () => {
    const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    cv.width = w * dpr; cv.height = h * dpr; const c = cv.getContext('2d'); c.scale(dpr, dpr);
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const n = Math.round(w * h / 2600);
    for (let i = 0; i < n; i++) { const r = rnd() < .92 ? rnd() * .9 + .2 : rnd() * 1.4 + .9; c.globalAlpha = rnd() * .55 + .1; c.fillStyle = rnd() < .15 ? '#EBCB8E' : '#F4EEE3'; c.beginPath(); c.arc(rnd() * w, rnd() * h, r, 0, 6.283); c.fill(); }
  };
  new ResizeObserver(draw).observe(cv);
});

/* the lantern road: a gold path through every lamp, an orb that walks it as you scroll */
const road = $('.road');
if (road) {
  const svg = $('.road__svg', road), base = $('.road__base', road), lit = $('.road__lit', road), orb = $('.orb', road);
  const lanterns = $$('.lantern', road);
  let len = 0, stops = [];
  function build() {
    const rr = road.getBoundingClientRect(), desk = innerWidth >= 900;
    const pts = lanterns.map(l => { const r = $('.lamp', l).getBoundingClientRect(); return [r.left + r.width / 2 - rr.left, r.top + r.height / 2 - rr.top]; });
    const start = [pts[0][0], -40];
    let d = `M${start[0]},${start[1]} L${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i - 1], [x2, y2] = pts[i], dy = y2 - y1;
      const bulge = desk ? (i % 2 ? -150 : 150) : (i % 2 ? -34 : 34);
      d += ` C${x1 + bulge},${y1 + dy * .55} ${x2 + bulge},${y2 - dy * .55} ${x2},${y2}`;
    }
    svg.setAttribute('viewBox', `0 0 ${rr.width} ${rr.height}`);
    base.setAttribute('d', d); lit.setAttribute('d', d);
    len = lit.getTotalLength();
    lit.style.strokeDasharray = len;
    stops = pts.map(p => { let lo = 0, hi = len; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; lit.getPointAtLength(m).y < p[1] ? lo = m : hi = m; } return lo; });
    update();
  }
  function update() {
    if (!len) return;
    const rr = road.getBoundingClientRect();
    const focus = innerHeight * .62;
    const yTarget = focus - rr.top;
    let lo = 0, hi = len;
    for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; lit.getPointAtLength(m).y < yTarget ? lo = m : hi = m; }
    const at = reduce ? len : Math.max(0, Math.min(len, lo));
    const p = lit.getPointAtLength(at);
    lit.style.strokeDashoffset = len - at;
    orb.style.transform = `translate(${p.x}px,${p.y}px)`;
    orb.style.opacity = at <= 0 ? 0 : 1;
    lanterns.forEach((l, i) => l.classList.toggle('is-on', reduce || at >= stops[i] - 2));
  }
  new ResizeObserver(build).observe(road);
  addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  document.fonts && document.fonts.ready.then(build);
}

/* project filters */
const chips = $$('.chip');
chips.forEach(c => c.addEventListener('click', () => {
  chips.forEach(o => o.setAttribute('aria-pressed', o === c));
  const f = c.dataset.filter;
  $$('.proj').forEach(li => { const live = li.dataset.live === '1'; li.hidden = f === 'live' ? !live : f === 'wip' ? live : false; });
}));

/* badge barcode */
const g = $('.badge__code g');
if (g) { let xx = 0, seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  while (xx < 240) { const w = 1 + Math.floor(rnd() * 3.2); if (rnd() > .35) { const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); r.setAttribute('x', xx); r.setAttribute('width', w); r.setAttribute('height', 34); g.appendChild(r); } xx += w + 1 + Math.floor(rnd() * 2); } }

/* routes: every section has its own path; the address follows the section you are on */
const route = document.body.dataset.route;
const sections = $$('main > section[data-path]');
if (sections.length) {
  if (route && route !== 'home') { const s = $('#' + route); if (s) { history.scrollRestoration = 'manual'; requestAnimationFrame(() => s.scrollIntoView({ behavior: 'instant', block: 'start' })); } }
  const navs = $$('[data-nav]');
  const titles = Object.fromEntries(sections.map(s => [s.id, s.dataset.title]));
  let current = route || 'home';
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const id = e.target.id; if (id === current) return; current = id;
    navs.forEach(a => a.setAttribute('aria-current', a.dataset.nav === id));
    if (cfg.clean) { try { history.replaceState(null, '', cfg.root + e.target.dataset.path); } catch (err) {} }
    if (titles[id]) document.title = titles[id];
  }), { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));
  navs.forEach(a => a.addEventListener('click', ev => {
    const s = $('#' + a.dataset.nav); if (!s) return;
    ev.preventDefault(); s.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth', block: 'start' });
  }));
}
}
