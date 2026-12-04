// TAB / SHIFT+TAB bilan maydonlar orasida yurganda, fokusdagi maydon
// tepadagi sarlavha yoki pastdagi menyu ostida qolib ketmasin.
// Maydon chetga yaqinlashsa, sahifa oldindan suriladi — shunda keyingi
// (yoki oldingi) qator ham ko'rinib turadi.

const FIELDS = 'input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea';
const GAP = 12;       // chetdan minimal bo'shliq
const LOOKAHEAD = 110; // keyingi qator ko'rinib turishi uchun qo'shimcha joy

function scrollParent(el) {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const oy = getComputedStyle(p).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && p.scrollHeight > p.clientHeight) return p;
  }
  return null;
}

function visibleBounds(container) {
  if (container) {
    const r = container.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom };
  }
  let top = 0;
  const header = document.querySelector('header.sticky');
  if (header) top = Math.max(top, header.getBoundingClientRect().bottom);

  const vv = window.visualViewport;
  let bottom = vv ? vv.offsetTop + vv.height : window.innerHeight; // telefon klaviaturasi ochiq bo'lsa ham
  const nav = document.querySelector('nav.fixed');
  if (nav) {
    const nr = nav.getBoundingClientRect();
    if (nr.height > 0 && nr.top < bottom) bottom = nr.top;
  }
  return { top, bottom };
}

function keepInView(el) {
  if (!el || !el.isConnected) return;
  const container = scrollParent(el);
  const { top, bottom } = visibleBounds(container);
  const r = el.getBoundingClientRect();
  const room = bottom - top;
  const ahead = Math.max(0, Math.min(LOOKAHEAD, (room - r.height) / 2 - GAP));

  let delta = 0;
  if (r.bottom > bottom - GAP - ahead) delta = r.bottom - (bottom - GAP - ahead);
  else if (r.top < top + GAP + ahead) delta = r.top - (top + GAP + ahead);
  if (Math.abs(delta) < 2) return;

  if (container) container.scrollBy({ top: delta, behavior: 'smooth' });
  else window.scrollBy({ top: delta, behavior: 'smooth' });
}

let lastKeyWasTab = false;

export function installFocusScroll() {
  if (typeof window === 'undefined') return;

  document.addEventListener('keydown', (e) => { lastKeyWasTab = e.key === 'Tab'; }, true);
  document.addEventListener('pointerdown', () => { lastKeyWasTab = false; }, true);

  document.addEventListener('focusin', (e) => {
    const el = e.target;
    if (!(el instanceof HTMLElement) || !el.matches(FIELDS)) return;
    // Brauzer o'zi surib bo'lgach, biz to'g'rilaymiz
    requestAnimationFrame(() => keepInView(el));
    // Telefonda klaviatura ochilib ekran qisqargandan keyin ham bir marta tekshiramiz
    if (!lastKeyWasTab) setTimeout(() => { if (document.activeElement === el) keepInView(el); }, 350);
  });
}
