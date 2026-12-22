document.documentElement.classList.add('js');
const $$ = (s) => document.querySelectorAll(s);
const nav = document.querySelector('.nav');
const onScroll = () => nav && nav.classList.toggle('scrolled', scrollY > 10);
addEventListener('scroll', onScroll, { passive: true });
onScroll();
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.1 });
  $$('.reveal').forEach((el) => io.observe(el));
} else $$('.reveal').forEach((el) => el.classList.add('in'));
$$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
  const text = b.dataset.copy;
  try { await navigator.clipboard.writeText(text); }
  catch (_) { // old TV browsers / http: leave the code selected so it can be copied by hand
    const c = b.closest('.code-row,.cmd')?.querySelector('code');
    if (c) getSelection().selectAllChildren(c);
  }
  const old = b.textContent;
  b.textContent = b.dataset.done || old;
  setTimeout(() => { b.textContent = old; }, 2000);
}));
$$('[data-view]').forEach((b) => b.addEventListener('click', () => {
  const box = document.querySelector('.shots');
  box.dataset.active = b.dataset.view;
  $$('[data-view]').forEach((x) => x.setAttribute('aria-pressed', x === b));
}));
