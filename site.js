/* shared behaviour for every page */
document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', () => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav background once the page scrolls */
  const nav = $('#nav');
  const onScroll = () => nav && nav.classList.toggle('scrolled', scrollY > 20);
  addEventListener('scroll', onScroll, {passive: true}); onScroll();

  /* reveal on scroll; anything already on screen shows at once */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), {rootMargin: '0px 0px -6% 0px'});
  $$('.rv').forEach(el => io.observe(el));
  setTimeout(() => $$('.rv').forEach(el => el.getBoundingClientRect().top < innerHeight && el.classList.add('in')), 60);

  /* rotating role in the hero */
  const rot = $('.role-rot');
  if (rot && !reduce) {
    const items = [...rot.children]; let i = 0;
    setInterval(() => {
      const cur = items[i]; i = (i + 1) % items.length; const nxt = items[i];
      cur.classList.remove('on'); cur.classList.add('out');
      nxt.classList.remove('out'); nxt.classList.add('on');
      setTimeout(() => cur.classList.remove('out'), 700);
    }, 2600);
  }

  /* count-up stats */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, n = +el.dataset.n, suf = el.dataset.s || '', t0 = performance.now();
    if (reduce) { el.textContent = n + suf; return; }
    (function tick(now) {
      const p = Math.min(1, (now - t0) / 1200);
      el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }), {threshold: .5});
  $$('[data-n]').forEach(el => cio.observe(el));

  /* FAQ: keep one answer open at a time */
  $$('.qa details').forEach(d => d.addEventListener('toggle', () => {
    if (d.open) $$('.qa details').forEach(o => o !== d && (o.open = false));
  }));

  /* copy email */
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => {
    const t = b.dataset.copy, lab = b.querySelector('small');
    const done = () => { if (lab) { lab.textContent = 'Copied'; setTimeout(() => lab.textContent = 'Copy', 1600); } };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(done).catch(() => {});
  }));

  /* live Lahore time in the footer */
  const clock = $('#pkt');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-GB', {hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Karachi'});
    const tick = () => clock.textContent = fmt.format(new Date());
    tick(); setInterval(tick, 20000);
  }

  /* contact form: opens the visitor's email app with everything filled in */
  const form = $('#projectForm');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(form), err = $('#fErr');
    const name = (f.get('name') || '').trim(), email = (f.get('email') || '').trim(), msg = (f.get('message') || '').trim();
    if (!name || !email || !msg || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      err.textContent = 'Please add your name, a valid email and a few words about the project.'; return;
    }
    err.textContent = '';
    const body = [
      `Name: ${name}`, `Email: ${email}`,
      f.get('company') ? `Company / website: ${f.get('company')}` : '',
      `Looking for: ${f.getAll('need[]').join(', ') || '-'}`,
      `Budget: ${f.get('budget') || '-'}`, '', msg
    ].filter(Boolean).join('\n');
    location.href = 'mailto:ayeshazubram@gmail.com?subject=' + encodeURIComponent('New project enquiry: ' + name) + '&body=' + encodeURIComponent(body);
  });
});
