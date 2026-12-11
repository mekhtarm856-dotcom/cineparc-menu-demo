// Cineparc — a velvet salon lit from above: the sections are a fine printed
// programme, and the light follows the finger. No dish photo on the way in.

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI'];

export function lobby(x) {
  const other = x.lang === 'fr' ? 'en' : 'fr'; // a second line of small capitals, as on a printed card
  return `
  <section class="lobby" data-theme="night">
    <i class="drape left" aria-hidden="true"></i><i class="drape right" aria-hidden="true"></i>
    <i class="beam one" aria-hidden="true"></i><i class="beam two" aria-hidden="true"></i>
    <i class="spot" aria-hidden="true"></i>
    <div class="crest">
      <span class="mascot" data-in style="--i:0"></span>
      <h1 data-in style="--i:2"><span class="wordmark"></span><span class="sr">${x.esc(x.menu.brand.name)}</span></h1>
    </div>
    <nav class="programme">
      ${x.menu.categories.map((c, n) => `
      <button type="button" data-enter="${c.id}" data-in style="--i:${3 + n}">
        <i aria-hidden="true">${ROMAN[n]}</i>
        <b>${x.esc(x.name(c))}</b>
        <small lang="${other}" dir="ltr" aria-hidden="true">${x.esc(c.name[other])}</small>
        <u>${x.count(c.id)}</u>
      </button>`).join('')}
    </nav>
  </section>`;
}

export function mount(el, x) {
  const spot = el.querySelector('.spot');
  let lit;
  const light = (row) => {
    if (row === lit) return;
    lit?.classList.remove('lit');
    lit = row;
    lit?.classList.add('lit');
  };
  const follow = (e) => {
    const r = el.getBoundingClientRect();
    spot.style.transform = `translate3d(${e.clientX - r.left}px,${e.clientY - r.top}px,0)`;
    spot.classList.add('on');
    light(document.elementFromPoint(e.clientX, e.clientY)?.closest('.programme button'));
  };
  const rest = () => { spot.classList.remove('on'); light(null); };
  el.addEventListener('pointerdown', follow, { passive: true });
  el.addEventListener('pointermove', follow, { passive: true });
  el.addEventListener('pointercancel', rest);
  el.addEventListener('pointerleave', rest);
  el.addEventListener('click', (e) => {
    const row = e.target.closest('[data-enter]');
    if (!row) return;
    const r = row.getBoundingClientRect();
    x.enter(row.dataset.enter, { x: e.clientX || r.left + r.width / 2, y: r.top + r.height / 2 });
  });
}

/** The room dims to one red glow, the title is announced, the lights come back. */
export function travel(id, from, jump, x) {
  if (document.querySelector('.veil')) return;
  const c = x.menu.categories.find((k) => k.id === id);
  const veil = document.createElement('div');
  veil.className = 'veil';
  veil.style.setProperty('--x', `${from.x}px`);
  veil.style.setProperty('--y', `${from.y}px`);
  veil.innerHTML = `<div><b>${x.esc(x.name(c))}</b><i></i></div>`;
  document.body.append(veil);
  const [title, rule] = veil.firstElementChild.children;
  const soft = 'cubic-bezier(.22,.8,.24,1)';
  title.animate([{ opacity: 0, transform: 'translateY(22px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0px)' }], { duration: 560, delay: 160, fill: 'both', easing: soft });
  rule.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 620, delay: 240, fill: 'both', easing: soft });
  veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, fill: 'both', easing: soft })
    .finished.then(() => new Promise((done) => setTimeout(done, 460)))
    .then(() => {
      jump();
      return veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: 'both', easing: 'ease-in-out' }).finished;
    })
    .finally(() => veil.remove());
}

export const decor = () => '<i class="fx" aria-hidden="true"></i>';

export function backdrop(c, n, x) {
  const word = x.esc(x.name(c).toLocaleUpperCase(x.lang));
  return `
    <p class="over" data-depth="38">${word}</p>
    <i class="fold left" data-depth="14"></i><i class="fold right" data-depth="14"></i>
    <i class="mote m1" data-depth="90"></i><i class="mote m2" data-depth="55"></i><i class="mote m3" data-depth="130"></i>`;
}

/** Plates turn slowly through depth, and a band of light travels across the photograph. */
export function pose(s, d, a, pitch) {
  s.plate.style.transform = `translate3d(${d * pitch * 0.82}px,0,${-a * 300}px) rotateY(${-d * 34}deg)`;
  s.plate.style.opacity = 1 - a * a;
  s.fx.style.transform = `scale(${1 - a * 0.4},1)`;
  // the picture trails inside its frame, like a camera panning past the dish
  s.img.style.transform = `translate3d(${-d * 10}%,0,0) scale(${1.05 + a * 0.2})`;
  s.sheen.style.transform = `translate3d(${(a * 2.8 - 1.4) * 100 * Math.sign(d || 1)}%,0,0)`;
  s.info.style.transform = `translate3d(${d * pitch * 0.55}px,${a * 18}px,0)`;
  s.info.style.opacity = Math.max(0, 1 - a * 2);
}
