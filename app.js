const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (n, a = 0, b = 1) => Math.min(Math.max(n, a), b);
const ease = t => 1 - (1 - t) ** 3;

// Every project brings its own color. The page takes the color of what you are looking at.
const moods = {
  hero: ['#e3cfea', '#1c1220'], violet: ['#3a17a3', '#fff'], wine: ['#ecd9dd', '#3c1421'],
  leaf: ['#0f4a38', '#fff'], sun: ['#f4c63d', '#1c1220'],
  pink: ['#f5bfe0', '#2b0f24'], sky: ['#d5e1f7', '#14204a'], orange: ['#f4733a', '#22090a'],
  paper: ['#f2eff5', '#1c1220'], film: ['#f4c63d', '#1c1220'], product: ['#5a1730', '#fff'], ads: ['#3a17a3', '#fff'], reels: ['#f5bfe0', '#2b0f24'], mint: ['#bfe5d3', '#0c2a20']
};
let current = 'hero';
function setMood(name) {
  if (name === current) return;
  current = name;
  root.style.setProperty('--bg', moods[name][0]);
  root.style.setProperty('--ink', moods[name][1]);
}
const colored = $$('[data-mood]');

// Scroll scenes
const wide = () => innerWidth > 820;
$$('.burst .pin, .open .pin, .field .pin').forEach(pin => {
  // The pin and its runway share a track, so the scene holds still while you scroll.
  const track = document.createElement('div'), run = document.createElement('div');
  run.className = 'runway'; if (calm) run.style.height = '0';
  pin.before(track); track.append(pin, run);
});
const burst = $('.burst .pin').parentNode, open = $('.open .pin').parentNode;
const spots = [[-.405, -.235, -4], [-.235, 0, 3], [.235, 0, -3], [.405, -.235, 4], [-.405, .235, 3], [.405, .235, -3]];
const field = $('.field .pin').parentNode, frame = $('.frame'), shots = $$('.shot'), makes = $$('.makes li'), ask = $('.frame h2'), list = $('.makes');
const posters = $$('.posters img'), names = $$('.burst h2 span');
// Words in these blocks light up as you read.
const lit = $$('.lit, .say').map(el => {
  [...el.childNodes].forEach(n => {
    if (n.nodeType !== 3) return;
    const f = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach(w => {
      if (!w.trim()) return f.append(w);
      const s = document.createElement('span'); s.textContent = w; f.append(s);
    });
    n.replaceWith(f);
  });
  return {el, words: [...el.querySelectorAll('span')]};
});
const decks = $('.decks'), strips = $$('.strip'), dock = $('.dock'), contact = $('.contact'), hire = $('.box .btn');
const progress = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(r.height - innerHeight, 1)); };

// One frame takes the shape of each job: wide film, product video, feed ad, phone reel.
const stops = [[0, -1], [.04, -1], [.2, 0], [.36, 0], [.45, 1], [.58, 1], [.67, 2], [.8, 2], [.89, 3], [1, 3]];
let calmStop = .3, job = 0;
function shape(i, w, h) {
  if (i < 0) return [w, h, w / 2, h / 2, 0];
  const big = wide(), roomW = big ? w * .545 : w - 32, roomH = big ? h * .88 : Math.min(h * .6, h - 290);
  const ratio = [big ? 1.95 : 1.6, 16 / 9, 4 / 5, 9 / 16][i], fw = Math.min(roomW, roomH * ratio);
  // On a phone the frame and its text sit together, centered above the Hire me bar.
  return [fw, fw / ratio, big ? w * .6975 : w / 2, big ? h / 2 : Math.max((h - 250) / 2, 16 + fw / ratio / 2), big ? 28 : 20];
}
function drawFrame(w, h) {
  const r = field.getBoundingClientRect(), near = r.top < h && r.bottom > 0, f = calm ? calmStop : progress(field);
  let k = 0; while (k < stops.length - 2 && f > stops[k + 1][0]) k++;
  const [a, from] = stops[k], [b, to] = stops[k + 1], u = clamp((f - a) / (b - a)), t = u * u * (3 - 2 * u);
  const A = shape(from, w, h), B = shape(to, w, h), [fw, fh, x, y, round] = A.map((n, i) => n + (B[i] - n) * t);
  frame.style.cssText = `width:${fw}px;height:${fh}px;transform:translate(${x - fw / 2}px,${y - fh / 2}px);border-radius:${round}px`;
  list.style.top = wide() ? '' : `${y + fh / 2 + 18}px`;
  const level = from + (to - from) * t, now = Math.max(Math.round(level), 0), zoom = clamp(level + 1);
  ask.style.opacity = clamp(1 - zoom * 3);
  shots[0].firstElementChild.style.height = `${66 + 34 * zoom}%`;
  shots.forEach((s, i) => {
    const show = clamp(level - i + 1);
    if (i) s.style.clipPath = `inset(${100 * (1 - show)}% 0 0 0)`;
    const v = s.querySelector('video'), on = near && !calm && (i ? show > 0 : true) && level < i + 1;
    if (v && on !== v.on) { v.on = on; on ? v.play().catch(() => {}) : v.pause(); }
  });
  job = now;
  makes.forEach((m, i) => m.classList.toggle('now', i === now));
}
makes.forEach((m, i) => m.firstElementChild.addEventListener('click', () => {
  const at = [.28, .52, .74, .96][i];
  if (calm) { calmStop = at; draw(); }
  else scrollTo({top: field.getBoundingClientRect().top + scrollY + at * (field.offsetHeight - innerHeight), behavior: 'smooth'});
}));

function draw() {
  const h = innerHeight, w = innerWidth;
  if (wide()) {
    const p = calm ? 1 : progress(burst);
    posters.forEach((img, i) => {
      const t = ease(clamp((p - .08 - i * .05) / .45)), [x, y, r] = spots[i];
      img.style.transform = `translate(${x * w * t}px,${y * h * t}px) rotate(${r * t}deg) scale(${.7 + .3 * t})`;
    });
    names.forEach((n, i) => { const t = clamp(p / .3); n.style.transform = `translateX(${(i ? 1 : -1) * t * 60}vw)`; });
    const q = calm ? 1 : ease(clamp(progress(open) / .8));
    $('.window').style.clipPath = `inset(${46 * (1 - q)}% ${31 * (1 - q)}% ${8 * (1 - q)}% round ${24 * (1 - q)}px)`;
  } else {
    posters.forEach(i => i.style.transform = ''); names.forEach(n => n.style.transform = ''); $('.window').style.clipPath = '';
  }
  drawFrame(w, h);
  let mood = 'hero';
  colored.forEach(e => { if (e.getBoundingClientRect().top < h * .55) mood = e.dataset.mood; });
  setMood(mood === 'field' ? ['film', 'product', 'ads', 'reels'][job] : mood);
  dock.classList.toggle('up', (hire.getBoundingClientRect().top > h - 10 || hire.getBoundingClientRect().bottom < 0) && contact.getBoundingClientRect().top > h * .8);
  if (calm) return;
  const s = $('.thread').getBoundingClientRect();
  root.style.setProperty('--sew', (1 - clamp((h * .75 - s.top) / (s.height * .95))).toFixed(4));
  lit.forEach(({el, words}) => {
    const l = el.getBoundingClientRect(), on = clamp((h * .82 - l.top) / (l.height + h * .12)) * words.length;
    words.forEach((e, i) => e.classList.toggle('on', i < on));
  });
  if (wide()) {
    // The two decks slide past each other.
    const d = decks.getBoundingClientRect(), p = clamp((h * .45 - d.top) / d.height);
    strips.forEach((s, i) => { const room = s.offsetWidth - w; s.style.transform = `translateX(${-room * (i ? 1 - p : p)}px)`; });
  }
}
let waiting = false;
addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(() => { waiting = false; draw(); }); } }, {passive: true});
addEventListener('resize', draw);
draw();

// Videos play only on screen.
if (calm) $$('video').forEach(v => v.controls = true);
else {
  const seen = new IntersectionObserver(l => l.forEach(({target: v, isIntersecting: y}) => y ? v.play().catch(() => v.controls = true) : v.pause()), {threshold: .15});
  $$('video').filter(v => !frame.contains(v)).forEach(v => seen.observe(v));
}
