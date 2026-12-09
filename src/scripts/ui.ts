// Small behaviours shared by every page. Each block finds its own elements and does nothing if absent.
import { wavesPath } from '../lib/art';

// Writing menu: opens on hover or click, closes on Escape, outside click or when focus leaves.
document.querySelectorAll<HTMLElement>('[data-menu]').forEach((menu) => {
  const button = menu.querySelector<HTMLButtonElement>('button')!;
  const cols = menu.querySelector<HTMLElement>('.cols')!;
  const hl = menu.querySelector<HTMLElement>('.hl')!;
  let timer: number | undefined;
  let openedByHover = false;
  const set = (open: boolean) => {
    menu.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
    if (!open) { hl.style.opacity = '0'; openedByHover = false; }
  };
  // A mouse opens the menu by hovering; the click that follows must not shut it again.
  button.addEventListener('click', () => {
    if (openedByHover) { openedByHover = false; return; }
    set(!menu.classList.contains('open'));
  });
  menu.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(timer);
    if (!menu.classList.contains('open')) openedByHover = true;
    set(true);
  });
  menu.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') timer = window.setTimeout(() => { if (!menu.contains(document.activeElement)) set(false); }, 180); });
  menu.addEventListener('focusout', (e) => { if (!menu.contains(e.relatedTarget as Node | null)) set(false); });
  document.addEventListener('click', (e) => { if (!menu.contains(e.target as Node)) set(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); button.focus(); }
  });
  cols.querySelectorAll<HTMLElement>('a').forEach((a) => {
    const move = () => {
      const c = cols.getBoundingClientRect(), b = a.getBoundingClientRect();
      hl.style.width = `${b.width}px`;
      hl.style.height = `${b.height}px`;
      hl.style.transform = `translate(${b.left - c.left}px, ${b.top - c.top}px)`;
      hl.style.opacity = '1';
    };
    a.addEventListener('pointerenter', move);
    a.addEventListener('focus', move);
  });
  cols.addEventListener('pointerleave', () => { hl.style.opacity = '0'; });
});

// Narrow-screen menu sheet: close on Escape and on outside click.
document.querySelectorAll<HTMLDetailsElement>('details.sheet').forEach((sheet) => {
  document.addEventListener('click', (e) => { if (!sheet.contains(e.target as Node)) sheet.open = false; });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sheet.open) { sheet.open = false; sheet.querySelector('summary')?.focus(); }
  });
});

// Code blocks get a copy button. Wrapped here so Markdown stays plain.
document.querySelectorAll<HTMLElement>('.prose pre').forEach((pre) => {
  const label = document.documentElement.lang === 'zh' ? ['复制', '已复制'] : ['Copy', 'Copied'];
  const wrap = document.createElement('div');
  wrap.className = 'code';
  wrap.dataset.copyScope = '';
  pre.replaceWith(wrap);
  wrap.append(pre);
  wrap.insertAdjacentHTML('beforeend', `<button class="copy" type="button" data-copy-from="code" data-done="${label[1]}"><span class="idle">${label[0]}</span><span class="done" aria-hidden="true">${label[1]}</span><span class="sr" role="status"></span></button>`);
});

// Copy buttons: copy, then confirm in place (and to screen readers).
const copyTimers = new WeakMap<Element, number>();
document.addEventListener('click', async (e) => {
  const button = (e.target as Element).closest<HTMLButtonElement>('button.copy');
  if (!button) return;
  const from = button.dataset.copyFrom;
  const scope = button.closest('[data-copy-scope]') ?? document;
  const text = button.dataset.copy ?? (from ? scope.querySelector(from)?.textContent ?? '' : '');
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    return; // Clipboard refused: say nothing rather than claim success.
  }
  const status = button.querySelector('[role="status"]');
  button.classList.add('ok');
  if (status) status.textContent = button.dataset.done ?? '';
  clearTimeout(copyTimers.get(button));
  copyTimers.set(button, window.setTimeout(() => {
    button.classList.remove('ok');
    if (status) status.textContent = '';
  }, 1600));
});

// Footnote references show their text in a card on hover or focus.
document.querySelectorAll<HTMLAnchorElement>('.prose sup a[data-footnote-ref]').forEach((ref) => {
  const note = document.getElementById(decodeURIComponent(ref.hash.slice(1)));
  if (!note) return;
  const copy = note.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[data-footnote-backref]').forEach((b) => b.remove());
  const tip = document.createElement('span');
  tip.className = 'fn-tip';
  tip.setAttribute('role', 'note');
  tip.textContent = copy.textContent!.trim();
  ref.after(tip);
  // Escape puts the card away; it comes back the next time the reference is pointed at or focused.
  const sup = ref.closest('sup')!;
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sup.matches(':hover, :focus-within')) sup.classList.add('shut'); });
  sup.addEventListener('focusout', () => sup.classList.remove('shut'));
  sup.addEventListener('pointerleave', () => sup.classList.remove('shut'));
});

// Contents: mark the section being read and slide the line to it.
document.querySelectorAll<HTMLElement>('nav.toc').forEach((toc) => {
  const links = [...toc.querySelectorAll<HTMLAnchorElement>('a')];
  const heads = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  const mark = toc.querySelector<HTMLElement>('.mark')!;
  const spy = () => {
    let at = 0;
    heads.forEach((h, i) => { if (h && h.getBoundingClientRect().top < window.innerHeight * 0.35) at = i; });
    links.forEach((a, i) => (i === at ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    mark.style.transform = `translateY(${links[at].parentElement!.offsetTop}px)`;
    toc.classList.add('spied');
  };
  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('resize', spy);
  spy();
});

// Narrow-screen contents bar closes after a jump.
document.querySelectorAll<HTMLDetailsElement>('details.toc-bar').forEach((bar) => {
  bar.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) bar.open = false; });
});

// Banner: the swell in the sounding lines follows the pointer.
document.querySelectorAll<HTMLElement>('[data-banner]').forEach((banner) => {
  const group = banner.querySelector<SVGGElement>('[data-waves]');
  const svg = banner.querySelector('svg');
  if (!group || !svg || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const g = JSON.parse(banner.dataset.banner!) as { x: number; y: number; w: number; h: number; seed: number };
  let target = 300, current = 300, frame = 0;
  const tick = () => {
    current += (target - current) * 0.12;
    group.innerHTML = wavesPath(g.seed, g.x, g.y, g.w, g.h, current);
    frame = Math.abs(target - current) > 0.5 ? requestAnimationFrame(tick) : 0;
  };
  banner.addEventListener('pointermove', (e) => {
    // Map the pointer through the svg's own transform, so cropping (slice) is accounted for.
    const m = svg.getScreenCTM();
    if (!m) return;
    const x = (e.clientX - m.e) / m.a;
    target = Math.max(g.x + 40, Math.min(g.x + g.w - 40, x));
    if (!frame) frame = requestAnimationFrame(tick);
  });
});
