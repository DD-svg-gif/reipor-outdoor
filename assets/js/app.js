/* REIPOR static storefront. No framework, external tracking, or payment dependencies. */
(() => {
  'use strict';
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Browsing remains usable when storage is unavailable. */ } };
  let lang = read('reipor.language', null);
  if (!['en','zh'].includes(lang)) lang = 'en';
  let favourites = read('reipor.favourites', []);
  if (!Array.isArray(favourites)) favourites = [];
  let inquiry = read('reipor.inquiry', []);
  if (!Array.isArray(inquiry)) inquiry = [];
  inquiry = inquiry.filter(x => x && typeof x.id === 'string' && Number.isInteger(x.quantity) && x.quantity > 0).map(x => ({id:x.id, quantity:Math.min(x.quantity,999)}));
  let products = [], config = {}, activeProduct = null, toastTimer;
  const categoryNames = {
    all:['All pieces','全部产品'], sofas:['Sofas','户外沙发'], dining:['Dining','餐桌椅'], loungers:['Loungers','躺椅与休闲床'], swings:['Swings & hanging chairs','秋千与吊篮'], parasols:['Parasols','遮阳伞'], cabana:['Cabanas & pavilions','凉亭与带篷床'], tables:['Tables & accessories','茶几与配件'], lighting:['Lighting','户外灯具'], saved:['Saved pieces','我的收藏']
  };
  const tr = (en, zh) => lang === 'zh' ? zh : en;
  const catName = key => (categoryNames[key] || categoryNames.all)[lang === 'zh' ? 1 : 0];
  const name = p => p.name[lang] || p.name.en;
  const svg = id => `<svg class="icon" aria-hidden="true"><use href="assets/icons.svg#${id}"></use></svg>`;
  const url = p => `product.html?id=${encodeURIComponent(p.id)}`;
  const getProduct = id => products.find(p => p.id === id);
  function translate() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    $$('[data-en][data-zh]').forEach(el => { el.textContent = el.dataset[lang]; });
    $('#language-toggle').textContent = lang === 'zh' ? '中文 / EN' : 'EN / 中文';
    $('#language-toggle').setAttribute('aria-label', tr('Switch to Chinese','切换为英文'));
    $('#search-input').placeholder = tr('Sofa, dining, lounger…','搜索沙发、餐桌椅、躺椅…');
    $('#search-toggle').setAttribute('aria-label',tr('Search products','搜索产品'));
    $('#menu-toggle').setAttribute('aria-label',tr('Open navigation','打开导航'));
    $$('.header-tools .inquiry-toggle').forEach(el => el.setAttribute('aria-label',tr('Open enquiry list','打开询盘清单')));
  }
  function toast(message) {
    const el = $('#toast'); el.textContent = message; el.classList.add('visible');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('visible'), 3000);
  }
  function updateCounts() { const count = inquiry.reduce((sum, x) => sum + x.quantity, 0); $$('.inquiry-count').forEach(el => el.textContent = count); }
  function persistInquiry() { save('reipor.inquiry', inquiry); updateCounts(); renderFormProducts(); }
  function addToInquiry(id) {
    if (!getProduct(id)) return;
    const existing = inquiry.find(x => x.id === id);
    if (existing) existing.quantity = Math.min(999, existing.quantity + 1); else inquiry.push({id, quantity:1});
    persistInquiry(); toast(tr('Added to your enquiry list.','已加入询盘清单。'));
  }
  function card(p) {
    const liked = favourites.includes(p.id);
    return `<article class="product-card"><div class="product-image"><a href="${url(p)}"><img src="${esc(p.image)}" alt="${esc(name(p))}" loading="lazy" decoding="async"></a><button class="icon-button favourite ${liked?'active':''}" data-favourite="${esc(p.id)}" aria-label="${esc(tr('Save ','收藏 ')+name(p))}" aria-pressed="${liked}">${svg('heart')}</button></div><p class="product-category">${esc(catName(p.category))}</p><a href="${url(p)}"><h3>${esc(name(p))}</h3></a><div class="product-meta"><span>${tr('Enquire for details','咨询产品详情')}</span><button data-add="${esc(p.id)}">${svg('plus')}${tr('Enquire','加入询盘')}</button></div></article>`;
  }
  function renderFeatured() { const el = $('[data-product-grid="featured"]'); if (el) el.innerHTML = products.filter(p => p.featured).slice(0,4).map(card).join(''); }
  function renderCollection() {
    const grid = $('[data-product-grid="collection"]'); if (!grid) return;
    const params = new URLSearchParams(location.search), key = params.get('category') || 'all', query = (params.get('q') || '').trim();
    let filtered = products.filter(p => (key==='all'||key==='saved'&&favourites.includes(p.id)||p.category===key) && (!query||matches(p,query)));
    if ($('#sort-products').value === 'name') filtered = filtered.sort((a,b) => name(a).localeCompare(name(b),lang));
    grid.innerHTML = filtered.map(card).join('');
    $('#product-count').textContent = tr(`${filtered.length} pieces`,`${filtered.length} 件产品`);
    $('#empty-collection').hidden = filtered.length > 0;
    $('#active-search').textContent = query ? tr(`Search results for “${query}”`,`“${query}”的搜索结果`) : '';
    $('#active-search').style.marginBottom = query ? '25px' : '0';
    $('#category-filters').innerHTML = Object.keys(categoryNames).map(c => `<button class="filter-chip ${c===key?'active':''}" data-category="${c}" aria-pressed="${c===key}">${esc(catName(c))}${c==='saved'?` (${favourites.length})`:''}</button>`).join('');
  }
  function matches(p,q) {
    const text = [p.name.en,p.name.zh,p.description.en,p.description.zh,p.code,catName(p.category),...categoryNames[p.category]].join(' ').toLowerCase();
    return q.toLowerCase().split(/\s+/).every(word => text.includes(word));
  }
  function renderProduct() {
    const container = $('#product-content'); if (!container) return;
    const id = new URLSearchParams(location.search).get('id');
    activeProduct = getProduct(id);
    if (!activeProduct) {
      container.innerHTML = `<div class="empty-state"><h1>${tr('Let’s find your next favourite.','寻找你的下一件心选。')}</h1><p>${tr('This product could not be found.','暂未找到该产品。')}</p><a class="button button-dark" href="collection.html">${tr('Explore the collection','浏览全部产品')}</a></div>`;
      return;
    }
    const p = activeProduct, liked = favourites.includes(p.id);
    document.title = `${name(p)} | REIPOR`;
    $('meta[name="description"]').content = p.description[lang];
    $('meta[property="og:title"]').content = document.title;
    $('meta[property="og:description"]').content = p.description[lang];
    $('meta[property="og:image"]').content = p.image;
    container.innerHTML = `<div class="breadcrumbs"><a href="index.html">REIPOR</a> / <a href="collection.html">${tr('Outdoor collection','户外产品')}</a> / <a href="collection.html?category=${p.category}">${esc(catName(p.category))}</a></div><div class="product-gallery"><img class="product-main-image" id="product-main-image" src="${esc(p.image)}" alt="${esc(name(p))}" fetchpriority="high" tabindex="0" role="button" aria-label="${tr('View larger image','查看大图')}"><div class="product-thumbnails">${p.gallery.map((src,i) => `<button class="${i===0?'active':''}" data-gallery="${i}" aria-label="${tr(`View image ${i+1}`,`查看第 ${i+1} 张图片`)}" aria-pressed="${i===0}"><img src="${esc(src)}" alt="${esc(name(p))} ${i+1}"></button>`).join('')}</div></div><div class="product-info"><p class="eyebrow">${esc(catName(p.category))}</p><h1>${esc(name(p))}</h1><p class="product-code">${tr('Reference','参考编号')} ${esc(p.code)}</p><p class="product-description">${esc(p.description[lang])}</p><div class="product-quote">${tr('A little more information, just for you.','了解更适合你的产品信息。')}<small>${tr('Ask us about specifications, configurations and pricing.','具体规格、可选配置与报价，欢迎咨询。')}</small></div><div class="product-actions"><button class="button button-dark" data-add="${esc(p.id)}">${tr('Add to enquiry','加入询盘清单')}${svg('plus')}</button><button class="icon-button button-outline favourite ${liked?'active':''}" data-favourite="${esc(p.id)}" aria-label="${tr('Save product','收藏产品')}" aria-pressed="${liked}">${svg('heart')}</button></div><a class="text-link" href="contact.html?intent=showroom">${tr('Experience it in our showroom','预约展厅，亲身体验')}${svg('arrow')}</a><p class="product-note">${tr('Images may show different settings, details or collection variants. Confirm your exact model, dimensions and finish with our team before ordering.','图片可能展示不同场景、细节或系列搭配。订购前，请与团队确认具体型号、尺寸与饰面。')}</p></div>`;
    const related = products.filter(x => x.category===p.category && x.id!==p.id);
    $('[data-product-grid="related"]').innerHTML = [...related,...products.filter(x => x.id!==p.id && !related.includes(x))].slice(0,4).map(card).join('');
  }
  function renderInquiry() {
    const el = $('#inquiry-items');
    if (!inquiry.length) {
      el.innerHTML = `<div class="empty-state"><p>${tr('Your outdoor story starts with a favourite piece.','从一件心仪产品，开启你的户外故事。')}</p><a class="text-link" href="collection.html">${tr('Explore the collection','探索户外系列')}${svg('arrow')}</a></div>`;
    } else el.innerHTML = inquiry.map(item => {
      const p = getProduct(item.id); if (!p) return '';
      return `<div class="inquiry-item"><a href="${url(p)}"><img src="${esc(p.image)}" alt="${esc(name(p))}"></a><div><a href="${url(p)}"><h3>${esc(name(p))}</h3></a><small>${esc(p.code)}</small><div class="quantity-control"><button data-quantity="${p.id}" data-delta="-1" aria-label="${tr('Decrease quantity','减少数量')}" ${item.quantity<=1?'disabled':''}>−</button><span>${item.quantity}</span><button data-quantity="${p.id}" data-delta="1" aria-label="${tr('Increase quantity','增加数量')}" ${item.quantity>=999?'disabled':''}>+</button></div></div><button class="remove-inquiry" data-remove="${p.id}" aria-label="${esc(tr('Remove ','移除 ')+name(p))}">${svg('close')}</button></div>`;
    }).join('');
    $('#download-list').disabled = inquiry.length === 0;
  }
  function renderSearch() {
    const query = $('#search-input').value.trim();
    const results = query ? products.filter(p => matches(p,query)).slice(0,6) : products.filter(p => p.featured).slice(0,4);
    $('#search-results').innerHTML = `<p class="search-hint">${query?tr('Matching pieces','搜索结果'):tr('A few favourites to begin with','从这些产品开始探索')}</p>` + (results.length ? results.map(p => `<a class="search-result" href="${url(p)}"><img src="${esc(p.image)}" alt="${esc(name(p))}"><div><h3>${esc(name(p))}</h3><p>${esc(catName(p.category))}</p></div>${svg('arrow')}</a>`).join('') : `<p class="search-hint">${tr('No pieces found. Try another word.','没有找到产品，请尝试其他关键词。')}</p>`);
  }
  function renderContact() {
    const el = $('#contact-details'); if (!el) return;
    const entries = [];
    if (validEmail(config.email)) entries.push(`<a href="mailto:${esc(config.email)}">${esc(config.email)}</a>`);
    if (config.phone) entries.push(`<a href="tel:${esc(config.phone.replace(/[^+\d]/g,''))}">${esc(config.phone)}</a>`);
    if (/^\d{7,15}$/.test(config.whatsapp || '')) entries.push(`<a href="https://wa.me/${config.whatsapp}" target="_blank" rel="noopener noreferrer">WhatsApp ${svg('arrow')}</a>`);
    const address = config.showroomAddress?.[lang] || config.showroomAddress?.en;
    if (address) entries.push(`<address>${esc(address)}</address>`);
    const hours = config.showroomHours?.[lang] || config.showroomHours?.en;
    if (hours) entries.push(`<p>${esc(hours)}</p>`);
    el.innerHTML = entries.join('');
    $('#form-delivery-note').textContent = validEmail(config.email)
      ? tr('Submitting prepares an email in your email application. Review it and press Send there to deliver your enquiry.','提交后将在你的邮件应用中准备邮件。请核对内容，并在邮件应用中点击发送。')
      : tr('Online delivery is not connected yet. This form does not send information. You can prepare and download your enquiry to keep a copy.','在线接收通道尚未接入，本表单不会发送信息。你可以整理并下载询盘文件，保留副本。');
    $('#send-enquiry span').textContent = validEmail(config.email) ? tr('Prepare email enquiry','准备询盘邮件') : tr('Prepare enquiry','准备询盘');
    renderFormProducts();
  }
  function renderFormProducts() {
    const el = $('#form-products'); if (!el) return;
    el.innerHTML = inquiry.length ? `<strong>${tr('Your selected pieces','已选产品')}</strong><ul>${inquiry.map(x => {const p=getProduct(x.id);return p?`<li>${esc(name(p))} · ${esc(p.code)} × ${x.quantity}</li>`:'';}).join('')}</ul><button type="button" class="text-link inquiry-toggle">${tr('Edit selection','编辑清单')}</button>` : '';
  }
  const validEmail = value => typeof value==='string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && !/[\r\n]/.test(value);
  function enquiryText(fields={}) {
    const lines = ['REIPOR / 瑞普户外家具',tr('PRODUCT ENQUIRY','产品询盘'),''];
    if (fields.name) lines.push(`${tr('Name','姓名')}: ${fields.name}`);
    if (fields.email) lines.push(`${tr('Email','邮箱')}: ${fields.email}`);
    if (fields.company) lines.push(`${tr('Company','公司')}: ${fields.company}`);
    if (fields.intent) lines.push(`${tr('Enquiry type','咨询类型')}: ${fields.intent}`);
    lines.push('',tr('SELECTED PRODUCTS','已选产品'));
    inquiry.forEach(x => {const p=getProduct(x.id); if(p) lines.push(`${p.code} | ${p.name.en} / ${p.name.zh} | ${tr('Quantity','数量')}: ${x.quantity}`);});
    if (fields.message) lines.push('',tr('MESSAGE','留言'),fields.message);
    lines.push('',tr('This is a prepared enquiry copy, not an order confirmation.','此文件为询盘副本，不是订单确认。'));
    return lines.join('\n');
  }
  function download(text, filename) {
    const blob = new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}), href = URL.createObjectURL(blob), a = document.createElement('a');
    a.href=href; a.download=filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(href),5000);
  }
  function contactFields() { return Object.fromEntries(new FormData($('#contact-form')).entries()); }
  function fullImage() {
    const main = $('#product-main-image'); if (!main) return;
    let dialog = $('#full-image-dialog');
    if (!dialog) {dialog=document.createElement('dialog');dialog.id='full-image-dialog';dialog.className='full-image-dialog';document.body.appendChild(dialog);}
    dialog.innerHTML=`<button class="icon-button" data-close-dialog aria-label="${tr('Close image','关闭图片')}">${svg('close')}</button><img src="${esc(main.getAttribute('src'))}" alt="${esc(main.alt)}">`;
    dialog.showModal();
  }
  function renderAll() {translate();renderFeatured();renderCollection();renderProduct();renderInquiry();renderContact();renderSearch();updateCounts();}
  $('#year').textContent = new Date().getFullYear();
  $$('.desktop-nav a').forEach(a => a.classList.toggle('active',a.dataset.page===document.body.dataset.page));
  $('#language-toggle').addEventListener('click',() => {lang=lang==='en'?'zh':'en';save('reipor.language',lang);renderAll();});
  $('#menu-toggle').addEventListener('click',() => {const nav=$('#mobile-nav');nav.hidden=!nav.hidden;$('#menu-toggle').setAttribute('aria-expanded',String(!nav.hidden));});
  $('#search-toggle').addEventListener('click',() => {renderSearch();$('#search-dialog').showModal();$('#search-input').focus();});
  $('#search-input').addEventListener('input',renderSearch);
  $('#search-form').addEventListener('submit',event => {event.preventDefault();const query=$('#search-input').value.trim();location.href='collection.html'+(query?'?q='+encodeURIComponent(query):'');});
  $('#sort-products')?.addEventListener('change',renderCollection);
  $('#download-list').addEventListener('click',() => download(enquiryText(),'REIPOR-product-enquiry.txt'));
  document.addEventListener('click',event => {
    const target = event.target.closest('button,a,img'); if (!target) return;
    if (target.closest('[data-close-dialog]')) { target.closest('dialog').close();return; }
    if (target.closest('.inquiry-toggle')) {renderInquiry();$('#inquiry-dialog').showModal();return;}
    const add=target.closest('[data-add]');if(add){addToInquiry(add.dataset.add);return;}
    const fav=target.closest('[data-favourite]');if(fav){const id=fav.dataset.favourite;favourites=favourites.includes(id)?favourites.filter(x=>x!==id):[...favourites,id];save('reipor.favourites',favourites);renderFeatured();renderCollection();renderProduct();toast(favourites.includes(id)?tr('Saved to your favourites.','已收藏。'):tr('Removed from favourites.','已取消收藏。'));return;}
    const filter=target.closest('[data-category]');if(filter){const params=new URLSearchParams(location.search);filter.dataset.category==='all'?params.delete('category'):params.set('category',filter.dataset.category);history.replaceState(null,'','collection.html'+(params.size?'?'+params:''));renderCollection();return;}
    const quantity=target.closest('[data-quantity]');if(quantity){const item=inquiry.find(x=>x.id===quantity.dataset.quantity);if(item)item.quantity=Math.max(1,Math.min(999,item.quantity+Number(quantity.dataset.delta)));persistInquiry();renderInquiry();return;}
    const remove=target.closest('[data-remove]');if(remove){inquiry=inquiry.filter(x=>x.id!==remove.dataset.remove);persistInquiry();renderInquiry();return;}
    const gallery=target.closest('[data-gallery]');if(gallery&&activeProduct){const i=Number(gallery.dataset.gallery);$('#product-main-image').src=activeProduct.gallery[i];$$('[data-gallery]').forEach(b=>{b.classList.toggle('active',b===gallery);b.setAttribute('aria-pressed',String(b===gallery));});return;}
    if(target.id==='product-main-image')fullImage();
  });
  document.addEventListener('keydown',event => {if(event.target.id==='product-main-image'&&['Enter',' '].includes(event.key)){event.preventDefault();fullImage();}});
  $$('dialog').forEach(dialog => dialog.addEventListener('click',event => {if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}}));
  $('#contact-form')?.addEventListener('submit',event => {
    event.preventDefault();const fields=contactFields(), text=enquiryText(fields);
    if(validEmail(config.email)) {
      const mailto=`mailto:${config.email}?subject=${encodeURIComponent('REIPOR enquiry — '+fields.name)}&body=${encodeURIComponent(text)}`;
      if(mailto.length>7500){download(text,'REIPOR-enquiry.txt');$('#form-status').textContent=tr('Your enquiry is long, so a copy has been downloaded. Please email it to '+config.email,'询盘内容较长，已下载副本，请通过邮箱发送至 '+config.email);}
      else {location.href=mailto;$('#form-status').textContent=tr('Your email draft is ready. Send it from your email application to complete your enquiry.','询盘邮件已准备好，请在邮件应用中确认并发送。');}
    } else {$('#form-status').textContent=tr('Enquiry prepared. Nothing has been sent. Use “Download enquiry” to save your copy.','询盘已整理，尚未发送。请点击“下载询盘文件”保存副本。');}
  });
  $('#download-enquiry')?.addEventListener('click',() => {if(!$('#contact-form').reportValidity())return;download(enquiryText(contactFields()),'REIPOR-enquiry.txt');$('#form-status').textContent=tr('Downloaded to your device. This copy has not been sent to REIPOR.','已下载到你的设备，此副本尚未发送给瑞普。');});
  translate();updateCounts();
  Promise.all([fetch('assets/js/products.json').then(r=>{if(!r.ok)throw Error('Products unavailable');return r.json();}),fetch('site.config.json').then(r=>{if(!r.ok)throw Error('Config unavailable');return r.json();})]).then(([p,c]) => {
    products=p;config=c;inquiry=inquiry.filter(x=>getProduct(x.id));favourites=favourites.filter(x=>getProduct(x));persistInquiry();
    const intent=new URLSearchParams(location.search).get('intent');if(intent&&$('#contact-form select[name="intent"]')&&['products','project','showroom'].includes(intent))$('#contact-form select[name="intent"]').value=intent;
    renderAll();
  }).catch(error => {console.error(error);const grid=$('[data-product-grid]')||$('#product-content');if(grid)grid.innerHTML=`<p class="loading-note">${tr('The collection could not load. Please refresh or view the site through its local preview server.','产品暂时无法载入，请刷新页面，或通过本地预览服务打开网站。')}</p>`;toast(tr('Unable to load collection. Please refresh.','暂时无法载入产品，请刷新页面。'));});
})();
