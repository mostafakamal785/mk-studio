'use strict';
// حركة فوق الموقع دون تغيير منطق السلة في app.js (يُحمَّل بعده).
(() => {
  const $ = s => document.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const count = $('#count');

  // زر سلة عائم يظهر بعد اختفاء الرأس، حتى لا يصعد الزائر ليرى طلبه
  const float = document.createElement('button');
  float.type = 'button';
  float.className = 'float-cart';
  float.innerHTML = '<span></span><b></b><strong></strong>';
  document.body.append(float);
  float.addEventListener('click', () => $('#cart-open').click());
  let headerSeen = true;
  const syncFloat = () => {
    float.children[0].textContent = $('#cart-open [data-t=cart]').textContent;
    float.children[1].textContent = count.textContent;
    float.children[2].textContent = $('#total').textContent;
    float.classList.toggle('show', !headerSeen && Number(count.textContent) > 0);
  };
  new IntersectionObserver(([e]) => { headerSeen = e.isIntersecting; syncFloat(); }).observe($('.header'));

  let last = count.textContent;
  new MutationObserver(() => {
    if (!calm && count.textContent !== last) {
      [count, float.children[1]].forEach(el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
    }
    last = count.textContent;
    syncFloat();
  }).observe(count, { childList: true });
  new MutationObserver(syncFloat).observe($('#total'), { childList: true });
  syncFloat();

  if (calm) return;

  // شرر يصعد من أسفل الواجهة (مواضع ثابتة بلا عشوائية)
  const hero = $('.hero');
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('span');
    s.className = 'ember';
    s.setAttribute('aria-hidden', 'true');
    s.style.left = `${(i * 61 + 7) % 100}%`;
    s.style.setProperty('--drift', `${((i * 37) % 90) - 45}px`);
    s.style.animationDuration = `${4.5 + (i % 5) * 0.9}s`;
    s.style.animationDelay = `${(i * 0.53) % 5}s`;
    hero.append(s);
  }
  const photo = $('.roast-photo');
  [28, 48, 66].forEach((x, i) => {
    const s = document.createElement('span');
    s.className = 'steam';
    s.setAttribute('aria-hidden', 'true');
    s.style.left = `${x}%`;
    s.style.animationDelay = `${i * 1.7}s`;
    photo.append(s);
  });

  // الظهور مع التمرير
  const io = new IntersectionObserver(entries => {
    let order = 0;
    entries.filter(e => e.isIntersecting).forEach(({ target }) => {
      const delay = (order++ % 4) * 0.1;
      target.style.setProperty('--d', `${delay}s`);
      target.classList.add('in');
      setTimeout(() => target.classList.add('done'), 1400 + delay * 1000);
      io.unobserve(target);
    });
  }, { threshold: 0.12 });
  const watch = el => { el.classList.add('reveal'); io.observe(el); };
  document.querySelectorAll('.roast-photo,.roast-copy,.section-top,.footer-content>div').forEach(watch);

  // app.js يعيد رسم البطاقات عند كل إضافة: لا نعيد حركة بطاقة ظهرت من قبل
  const seen = new Set();
  const key = card => card.querySelector('img').getAttribute('src');
  let shownList = '';
  const cards = () => {
    const list = Array.from(document.querySelectorAll('#products .product'));
    const now = list.map(key).join();
    if (now !== shownList) seen.clear();
    shownList = now;
    list.forEach(card => { if (!seen.has(key(card))) watch(card); });
  };
  document.addEventListener('transitionend', e => {
    const card = e.target.closest?.('.product.in');
    if (card) seen.add(key(card));
  });
  new MutationObserver(cards).observe($('#products'), { childList: true });
  cards();

  // صورة الصنف تطير إلى السلة عند الإضافة
  document.addEventListener('click', e => {
    const button = e.target.closest('#products [data-action=increase]');
    if (!button) return;
    const img = button.closest('.product').querySelector('img');
    const from = img.getBoundingClientRect();
    const target = float.classList.contains('show') || !headerSeen ? float : count;
    const to = target.getBoundingClientRect();
    const toY = target === float && !float.classList.contains('show') ? innerHeight - 40 : to.top + to.height / 2;
    const toX = target === float && !float.classList.contains('show') ? innerWidth / 2 : to.left + to.width / 2;
    const size = Math.min(from.width, 150);
    const ghost = img.cloneNode();
    ghost.className = 'fly';
    ghost.removeAttribute('loading');
    ghost.alt = '';
    Object.assign(ghost.style, { left: `${from.left + (from.width - size) / 2}px`, top: `${from.top + (from.height - size) / 2}px`, width: `${size}px`, height: `${size}px` });
    document.body.append(ghost);
    const dx = toX - (from.left + from.width / 2);
    const dy = toY - (from.top + from.height / 2);
    ghost.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${dx * 0.45}px,${dy * 0.45 - 90}px) scale(.7)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px,${dy}px) scale(.12)`, opacity: 0.3 }
    ], { duration: 750, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.finally(() => ghost.remove());
  }, true);
})();
