'use strict';
(() => {
  const data = window.MIKTAL;
  const $ = id => document.getElementById(id);
  const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be unavailable in private or file browsing. */ } };
  let lang = read('miktal-language') === 'en' ? 'en' : 'ar';
  let category = 'all';
  const cart = Object.create(null);
  const stored = read('miktal-cart');
  if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
    data.products.forEach(p => { if (Number.isSafeInteger(stored[p.id]) && stored[p.id] > 0 && stored[p.id] <= 999) cart[p.id] = stored[p.id]; });
  }
  const copy = {
    ar: {skip:'انتقل إلى القائمة',menu:'القائمة',roast:'كيف نحمّص',cart:'السلة',browse:'تصفّح القائمة',discover:'اختر ما يناسب قهوتك',roastCopy:'نحمّص على مهل حتى تظهر نكهة التمر والمكسرات. نتركها تبرد، ثم نحشو الحبات ونرتّبها.',menuIntro:'تمر، وقهوة، وما يرافقهما.',all:'الكل',add:'أضف للسلة',increase:'زيادة الكمية',decrease:'تقليل الكمية',remove:'إزالة',clear:'إفراغ السلة',total:'الإجمالي',send:'إرسال الطلب على واتساب',preview:'معاينة رسالة الطلب',demoExplain:'هذا نموذج عرض. لا يُرسل أي طلب أو رسالة.',previewHint:'ستظهر معاينة الرسالة داخل الموقع.',copy:'نسخ النص',copied:'تم نسخ النص',copyFail:'تعذّر النسخ. حدّد النص وانسخه يدويًا.',studio:'أريد موقعًا مثله',credit:'تصميم وتنفيذ M.K Studio',close:'إغلاق',empty:'السلة فارغة. اختر ما تحب من القائمة.',heroAlt:'تمر وقهوة في سلة من الخوص',roastAlt:'تحميص التمر والمكسرات',filters:'تصفية القائمة حسب الصنف',orderTitle:'طلبي من',quantity:'الكمية',unit:'سعر الوحدة',added:'تم تحديث السلة',language:'Switch to English',studioMessage:'أريد موقعًا مثل موقع مكتل'},
    en: {skip:'Skip to menu',menu:'The menu',roast:'How we roast',cart:'Cart',browse:'Explore the menu',discover:'Find something for your coffee',roastCopy:'We roast slowly to bring out the flavour of dates and nuts. Once cooled, the dates are filled and arranged.',menuIntro:'Dates, coffee, and their companions.',all:'All',add:'Add to cart',increase:'Increase quantity',decrease:'Decrease quantity',remove:'Remove',clear:'Clear cart',total:'Total',send:'Send order on WhatsApp',preview:'Order message preview',demoExplain:'This is a portfolio demo. No order or message is sent.',previewHint:'A message preview will open inside the site.',copy:'Copy text',copied:'Text copied',copyFail:'Unable to copy. Select the message and copy it manually.',studio:'I want a site like this',credit:'Designed and built by M.K Studio',close:'Close',empty:'Your cart is empty. Pick something from the menu.',heroAlt:'Dates and coffee in a woven palm basket',roastAlt:'Roasting dates and nuts',filters:'Filter menu by category',orderTitle:'My order from',quantity:'Quantity',unit:'Unit price',added:'Cart updated',language:'التبديل إلى العربية',studioMessage:'I would like a website like Miktal'}
  };
  const t = key => copy[lang][key];
  const money = value => `${value} ${data.currency[lang]}`;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const entries = () => data.products.filter(p => cart[p.id]);
  const total = () => entries().reduce((sum,p) => sum + p.price * cart[p.id], 0);
  function stepper(p) {
    return `<div class="stepper"><button type="button" data-action="decrease" data-id="${p.id}" aria-label="${escape(t('decrease') + ': ' + p[lang])}">−</button><output aria-label="${escape(t('quantity') + ': ' + p[lang])}">${cart[p.id]}</output><button type="button" data-action="increase" data-id="${p.id}" aria-label="${escape(t('increase') + ': ' + p[lang])}" ${cart[p.id]>=999?'disabled':''}>+</button></div>`;
  }
  function renderProducts() {
    $('products').innerHTML = data.products.filter(p => category === 'all' || p.cat === category).map(p => `<article class="product"><div class="product-image"><img src="img/${p.id}.webp" width="600" height="600" loading="lazy" alt="${escape(p[lang])}"></div><div class="product-meta"><span>${escape(data.categories.find(c=>c.id===p.cat)[lang])}</span><span>${escape(p['size_'+lang])}</span></div><h3>${escape(p[lang])}</h3><p>${escape(p['desc_'+lang])}</p><div class="product-bottom"><span class="price">${money(p.price)}</span>${cart[p.id] ? stepper(p) : `<button class="add" type="button" data-action="increase" data-id="${p.id}" aria-label="${escape(t('add') + ': ' + p[lang])}">${t('add')} +</button>`}</div></article>`).join('');
  }
  function message() {
    return `${t('orderTitle')} ${data.brand[lang]}\n\n` + entries().map(p => `${p[lang]} (${p['size_'+lang]})\n${t('quantity')}: ${cart[p.id]} × ${money(p.price)} = ${money(cart[p.id]*p.price)}`).join('\n\n') + `\n\n${t('total')}: ${money(total())}`;
  }
  function renderCart() {
    $('count').textContent = entries().reduce((sum,p)=>sum+cart[p.id],0);
    $('cart-open').setAttribute('aria-label',`${t('cart')}: ${$('count').textContent}`);
    $('cart-items').innerHTML = entries().length ? entries().map(p => `<article class="cart-line"><h3>${escape(p[lang])}</h3><p class="small">${escape(p['size_'+lang])} · ${money(p.price)}</p><div class="line-details">${stepper(p)}<strong>${money(cart[p.id]*p.price)}</strong></div><button class="remove" type="button" data-action="remove" data-id="${p.id}" aria-label="${escape(t('remove')+': '+p[lang])}">${t('remove')}</button></article>`).join('') : `<p class="empty">${t('empty')}</p>`;
    $('total').textContent = money(total());
    $('order').disabled = $('clear').disabled = !entries().length;
    $('message').textContent = message();
  }
  function render() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = `${data.brand[lang]} | ${data.brand['kind_'+lang]}`;
    document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
    document.querySelectorAll('[data-label]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.label)));
    document.querySelectorAll('[data-alt]').forEach(el=>el.alt=t(el.dataset.alt));
    document.querySelectorAll('[data-brand]').forEach(el=>el.textContent=data.brand[el.dataset.brand==='name'?lang:el.dataset.brand+'_'+lang]);
    $('language').textContent=lang==='ar'?'English':'العربية';
    $('language').setAttribute('aria-label',t('language'));
    document.querySelectorAll('.studio').forEach(el=>el.href='https://wa.me/201147320608?text='+encodeURIComponent(t('studioMessage')));
    $('filters').setAttribute('aria-label',t('filters'));
    $('filters').innerHTML=[{id:'all', [lang]:t('all')},...data.categories].map(c=>`<button type="button" data-category="${c.id}" aria-pressed="${category===c.id}">${escape(c[lang])}</button>`).join('');
    $('copy-status').textContent='';
    $('announcement').textContent='';
    renderProducts(); renderCart();
  }
  document.addEventListener('click', e=> {
    const button=e.target.closest('[data-action]');
    if (!button) return;
    const {id,action}=button.dataset;
    if (!data.products.some(p=>p.id===id)) return;
    const region=button.closest('#cart-items') ? $('cart-items') : $('products');
    if (action==='remove') delete cart[id];
    else { const next=(cart[id]||0)+(action==='increase'?1:-1); if(next>0) cart[id]=Math.min(next,999); else delete cart[id]; }
    save('miktal-cart',cart); renderProducts(); renderCart();
    const replacement=Array.from(region.querySelectorAll('[data-action]')).find(b=>b.dataset.id===id && b.dataset.action===action && !b.disabled) || Array.from(region.querySelectorAll('[data-action]')).find(b=>b.dataset.id===id && !b.disabled) || (region===$('cart-items')?document.querySelector('[data-close="cart"]'):$('filters').querySelector('button'));
    replacement?.focus({preventScroll:true});
    $('announcement').textContent=t('added');
  });
  $('filters').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(!b)return;category=b.dataset.category;render();$('filters').querySelector(`[data-category="${category}"]`).focus({preventScroll:true});});
  $('language').addEventListener('click',()=>{lang=lang==='ar'?'en':'ar';save('miktal-language',lang);render();});
  const returnFocus = new WeakMap();
  function open(dialog) { returnFocus.set(dialog,document.activeElement);dialog.showModal();dialog.querySelector('button')?.focus(); }
  [$('cart'),$('preview')].forEach(dialog=>{
    dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
    dialog.addEventListener('close',()=>returnFocus.get(dialog)?.focus({preventScroll:true}));
  });
  document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.close).close()));
  $('cart-open').addEventListener('click',()=>open($('cart')));
  $('order').addEventListener('click',()=>{if(entries().length){$('copy-status').textContent='';open($('preview'));}});
  $('clear').addEventListener('click',()=>{Object.keys(cart).forEach(id=>delete cart[id]);save('miktal-cart',cart);renderProducts();renderCart();document.querySelector('[data-close="cart"]').focus();});
  $('copy').addEventListener('click',async()=>{
    let copied=false;
    try {await navigator.clipboard.writeText(message());copied=true;} catch {
      const selection=window.getSelection();const range=document.createRange();range.selectNodeContents($('message'));selection.removeAllRanges();selection.addRange(range);
      try {copied=document.execCommand('copy');} catch { /* The message remains selectable. */ }
      if(copied)selection.removeAllRanges();
    }
    $('copy-status').textContent=t(copied?'copied':'copyFail');
  });
  render();
})();
