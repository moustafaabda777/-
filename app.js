const PRODUCTS = [
  {id:'p1', name:'حلويات عشوائية', price:79, image:'assats/izcp36eUFCbXv3aQLYPJPWYNzCjSKwI6toEj6XJ3.webp', category:'حلويات', rating:4.6, orders:312, deal:true, ship:'الشحن سريع', bestseller:true},
  {id:'p2', name:'زجاجة ماء حرارية', price:49, image:'assats/izcp36eUFCbXv3aQLYPJPWYNzCjSKwI6toEj6XJ3.webp', category:'منتجات يومية', rating:4.4, orders:198, ship:'الشحن مجاني', new:true},
  {id:'p3', name:'مصباح LED مكتبي', price:119, image:'assats/discount-30.jpg', category:'لوازم مكتبية', rating:4.8, orders:421, deal:true, ship:'الشحن سريع', bestseller:true},
  {id:'p4', name:'مكبّر صوت بلوتوث', price:199, image:'assats/Gemini_Generated_Image_lmnyddlmnyddlmny.png', category:'إلكترونيات', rating:4.7, orders:365, ship:'الشحن مجاني'}
]

const ls = {
  get(k){ try { return JSON.parse(localStorage.getItem(k)||'null') } catch { return null } },
  set(k,v){ localStorage.setItem(k, JSON.stringify(v)) },
}

const GOOGLE_CLIENT_ID = window.GOOGLE_CLIENT_ID || ''
const PROMO_CODE = "QRF9Q8^Q=4LW'--E"
const PROMO_CODES = [
  {code:PROMO_CODE, kind:'percent', value:10},
  {code:'SAVE10', kind:'percent', value:10},
  {code:'DEAL15', kind:'percent', value:15},
  {code:'HOT20', kind:'percent', value:20},
  {code:'MEGA25', kind:'percent', value:25},
  {code:'ULTRA30', kind:'percent', value:30},
  {code:'BONUS5', kind:'points', value:5},
  {code:'BONUS10', kind:'points', value:10},
  {code:'GIFT20', kind:'points', value:20},
]

function resetPointsToZero(){ ls.set('points', 0) }
function getPoints(){ return Number(ls.get('points')||0) }
function setPoints(v){ ls.set('points', Number(v)) }
function ensurePointsInitialized(){ if(ls.get('points')==null) ls.set('points', 0) }

function getCart(){ return Array.isArray(ls.get('cart')) ? ls.get('cart') : [] }
function setCart(items){ ls.set('cart', items) }
function addToCart(id){ const cart = getCart(); const i = cart.findIndex(x=>x.id===id); if(i>-1){ cart[i].qty+=1 } else { cart.push({id, qty:1}) } setCart(cart); renderCartBadge() }
function removeFromCart(id){ const cart = getCart().filter(x=>x.id!==id); setCart(cart); renderCartBadge() }
function isInCart(id){ return getCart().some(x=>x.id===id) }
function cartCount(){ return getCart().reduce((n,x)=>n+x.qty,0) }
function getQty(id){ const it=getCart().find(x=>x.id===id); return it?it.qty:0 }
function setQty(id, qty){ const cart=getCart(); const i=cart.findIndex(x=>x.id===id); if(i>-1){ if(qty<=0){ cart.splice(i,1) } else { cart[i].qty=qty } setCart(cart); renderCartBadge() } }
function incQty(id){ const cart=getCart(); const i=cart.findIndex(x=>x.id===id); if(i>-1){ cart[i].qty+=1 } else { cart.push({id, qty:1}) } setCart(cart); renderCartBadge() }
function decQty(id){ const cart=getCart(); const i=cart.findIndex(x=>x.id===id); if(i>-1){ const q=cart[i].qty-1; if(q<=0){ cart.splice(i,1) } else { cart[i].qty=q } setCart(cart); renderCartBadge() } }

function renderCatalog(){
  const el = document.getElementById('catalog');
  if(!el) return;
  let list = PRODUCTS.slice();
  if(state.category && state.category!=='الكل'){
    if(state.category==='عروض اليوم') list = list.filter(p=>p.deal)
    else if(state.category==='الأكثر طلباً') list = list.slice().sort((a,b)=>b.orders-a.orders)
    else if(state.category==='الأعلى تقييماً') list = list.slice().sort((a,b)=>b.rating-a.rating)
    else list = list.filter(p=>p.category===state.category)
  }
  if(state.search){ const q=state.search.trim().toLowerCase(); list = list.filter(p=>p.name.toLowerCase().includes(q)) }
  el.innerHTML = list.map(p=>`
    <article class="card">
      <img src="${p.image}" alt="${p.name}">
      ${p.caption?`<div class="caption">${p.caption}</div>`:''}
      <div class="info">
        <strong>${p.id==='p3'?'صندوق العاب عشواءي':'خصم نار 30%'}</strong> ${p.bestseller?`<span class="badge">الأكثر مبيعًا</span>`:''} ${p.new?`<span class="badge">جديد</span>`:''}
        <div>${renderStars(p.rating)} <small>(${p.rating?.toFixed?.(1)||'—'})</small></div>
        <div class="price">${p.price} نقطة <span class="badge">${p.ship||''}</span></div>
        <div class="qty">
          <button class="icon-btn" data-dec="${p.id}" title="نقصان">-</button>
          <span>${getQty(p.id)}</span>
          <button class="icon-btn" data-inc="${p.id}" title="زيادة">+</button>
          ${isInCart(p.id)?`<button class="btn danger" data-remove="${p.id}">إزالة</button>`:`<button class="btn primary" data-add="${p.id}">أضف إلى السلة</button>`}
      </div>
    </article>
  `).join('');
  el.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>{ const id=b.dataset.add; addToCart(id); trackRecent(id); renderRecent(); renderCatalog(); renderCartPage(); renderCheckout(); }))
  el.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{ removeFromCart(b.dataset.remove); renderCatalog(); renderCartPage(); renderCheckout(); }))
  el.querySelectorAll('[data-inc]').forEach(b=>b.addEventListener('click',()=>{ const id=b.dataset.inc; incQty(id); trackRecent(id); renderRecent(); renderCatalog(); renderCartPage(); renderCheckout(); }))
  el.querySelectorAll('[data-dec]').forEach(b=>b.addEventListener('click',()=>{ decQty(b.dataset.dec); renderCatalog(); renderCartPage(); renderCheckout(); }))
}

function renderCategories(){
  const nav = document.getElementById('categories');
  if(!nav) return;
  nav.innerHTML = CATEGORIES.map(c=>`<button class="chip ${c===state.category?'active':''}" data-cat="${c}">${c}</button>`).join('');
  nav.querySelectorAll('[data-cat]').forEach(b=>b.addEventListener('click',()=>{ state.category=b.dataset.cat; ls.set('interestCategory', b.dataset.cat); renderCategories(); renderDeals(); renderInterest(); renderCatalog(); }))
}

function renderDeals(){
  const box = document.getElementById('deals');
  if(!box) return;
  const list = PRODUCTS.filter(p=>p.deal).slice(0,3);
  box.innerHTML = list.length?`<h2>عروض اليوم</h2><div class="catalog">${list.map(p=>`
    <article class="card">
      <img src="${p.image}" alt="${p.name}">
      <div class="info">
        <strong>${p.id==='p3'?'صندوق العاب عشواءي':'خصم نار 30%'}</strong>
        <div>${renderStars(p.rating)} <small>(${p.rating?.toFixed?.(1)||'—'})</small></div>
        <div class="price">${p.price} نقطة <span class="badge">${p.ship||''}</span></div>
        <div class="qty">
          <button class="icon-btn" data-dec="${p.id}" title="نقصان">-</button>
          <span>${getQty(p.id)}</span>
          <button class="icon-btn" data-inc="${p.id}" title="زيادة">+</button>
          ${isInCart(p.id)?`<button class="btn danger" data-remove="${p.id}">إزالة</button>`:`<button class="btn primary" data-add="${p.id}">أضف إلى السلة</button>`}
      </div>
    </article>`).join('')}</div>`:'';
  box.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>{ const id=b.dataset.add; addToCart(id); trackRecent(id); renderRecent(); renderDeals(); renderCatalog(); renderCartPage(); renderCheckout(); }))
  box.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{ removeFromCart(b.dataset.remove); renderDeals(); renderCatalog(); renderCartPage(); renderCheckout(); }))
  box.querySelectorAll('[data-inc]').forEach(b=>b.addEventListener('click',()=>{ const id=b.dataset.inc; incQty(id); trackRecent(id); renderRecent(); renderDeals(); renderCatalog(); renderCartPage(); renderCheckout(); }))
  box.querySelectorAll('[data-dec]').forEach(b=>b.addEventListener('click',()=>{ decQty(b.dataset.dec); renderDeals(); renderCatalog(); renderCartPage(); renderCheckout(); }))
}
function renderBanner(){
  const box = document.getElementById('banner');
  if(!box) return;
  const slides = PRODUCTS.filter(p=>p.deal).slice(0,3);
  box.innerHTML = slides.length?`
    <div class="slides">
      ${slides.map((p,i)=>`<div class="slide ${i===(state.bannerIndex||0)?'active':''}" data-i="${i}"><img src="${p.image}" alt="${p.name}"><div class="title">خصومات نار🔥🔥🔥</div></div>`).join('')}
    </div>
    <div class="dots">${slides.map((_,i)=>`<span class="dot ${i===(state.bannerIndex||0)?'active':''}" data-dot="${i}"></span>`).join('')}</div>
  `:'';
  box.querySelectorAll('[data-dot]').forEach(d=>d.addEventListener('click',()=>{ state.bannerIndex = Number(d.dataset.dot); renderBanner() }))
}
function startBanner(){ if(state.bannerTimer) clearInterval(state.bannerTimer); state.bannerTimer = setInterval(()=>{ const total = PRODUCTS.filter(p=>p.deal).slice(0,3).length; state.bannerIndex = ((state.bannerIndex||0)+1)%Math.max(1,total); renderBanner() }, 4000) }
function trackRecent(id){ let r = Array.isArray(ls.get('recent'))?ls.get('recent'):[]; r = [id, ...r.filter(x=>x!==id)].slice(0,10); ls.set('recent', r) }
function renderSectionList(targetId, title, items){ const box=document.getElementById(targetId); if(!box) return; box.innerHTML = items.length?`<h2>${title}</h2><div class="catalog">${items.map(p=>`
  <article class="card">
    <img src="${p.image}" alt="${p.name}">
    <div class="info">
      <strong>${p.id==='p3'?'صندوق العاب عشواءي':'خصم نار 30%'}</strong>
      <div>${renderStars(p.rating)} <small>(${p.rating?.toFixed?.(1)||'—'})</small></div>
      <div class="price">${p.price} نقطة <span class="badge">${p.ship||''}</span></div>
      <div class="qty">
        <button class="icon-btn" data-dec="${p.id}" title="نقصان">-</button>
        <span>${getQty(p.id)}</span>
        <button class="icon-btn" data-inc="${p.id}" title="زيادة">+</button>
        ${isInCart(p.id)?`<button class="btn danger" data-remove="${p.id}">إزالة</button>`:`<button class="btn primary" data-add="${p.id}">أضف إلى السلة</button>`}
      </div>
    </div>
  </article>`).join('')}</div>`:''; box.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>{ const id=b.dataset.add; addToCart(id); trackRecent(id); renderCatalog(); renderDeals(); renderSectionList(targetId,title,items); renderCartPage(); renderCheckout(); })); box.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{ removeFromCart(b.dataset.remove); renderCatalog(); renderDeals(); renderSectionList(targetId,title,items); renderCartPage(); renderCheckout(); })); box.querySelectorAll('[data-inc]').forEach(b=>b.addEventListener('click',()=>{ const id=b.dataset.inc; incQty(id); trackRecent(id); renderCatalog(); renderDeals(); renderSectionList(targetId,title,items); renderCartPage(); renderCheckout(); })); box.querySelectorAll('[data-dec]').forEach(b=>b.addEventListener('click',()=>{ const id=b.dataset.dec; decQty(id); trackRecent(id); renderCatalog(); renderDeals(); renderSectionList(targetId,title,items); renderCartPage(); renderCheckout(); })) }
function renderSuggested(){ const list = PRODUCTS.slice().sort((a,b)=>b.orders-a.orders).slice(0,4); renderSectionList('suggested','منتجات مقترحة', list) }
function renderInterest(){ const cat = ls.get('interestCategory'); if(!cat){ const el=document.getElementById('interest'); if(el) el.innerHTML=''; return } const list = PRODUCTS.filter(p=>p.category===cat).slice(0,4); renderSectionList('interest','بحسب الاهتمام', list) }
function renderRecent(){ const r = Array.isArray(ls.get('recent'))?ls.get('recent'):[]; const list = r.map(id=>PRODUCTS.find(p=>p.id===id)).filter(Boolean).slice(0,4); renderSectionList('recent','شوهدت مؤخرًا', list) }

function addToCatalog(id){ addToCart(id) }

function renderWallet(){
  const b = document.getElementById('points-balance');
  if(b) b.textContent = String(getPoints())
}

function redeemPromo(code){
  const entry = (PROMO_CODES||[]).find(x=>x.code===code);
  if(!entry){ alert('كود غير صالح'); return }
  if(entry.kind==='percent'){
    const v = Number(entry.value)||0;
    ls.set('discount_percent', v);
    alert(`تم تطبيق خصم ${v}% على المجموع`);
    renderCheckout();
  } else if(entry.kind==='points'){
    let used = Array.isArray(ls.get('used_codes'))?ls.get('used_codes'):[];
    if(used.includes(entry.code)){ alert('تم استخدام هذا الكود مسبقًا'); return }
    const add = Number(entry.value)||0;
    setPoints(getPoints()+add);
    used = [entry.code, ...used];
    ls.set('used_codes', used);
    alert(`تم إضافة ${add} نقاط إلى حسابك`);
    renderWallet();
    renderCheckout();
  }
}

function getUser(){ return ls.get('user') || null }
function setUser(u){ ls.set('user', u) }
function decodeJwt(t){ try{ if(window.jwt_decode) return window.jwt_decode(t) }catch{} const p=t.split('.')[1]; try{ return JSON.parse(atob(p.replace(/-/g,'+').replace(/_/g,'/'))) }catch{ return {} } }
function onCredentialResponse(r){ const d=decodeJwt(r.credential); setUser({name:d.name,email:d.email,picture:d.picture}); ensurePointsInitialized(); renderWallet(); renderAuth(); renderCatalog(); renderCartPage(); renderCheckout(); }
function initGoogle(){ if(!window.google || !GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID==='CHANGE_ME') return; google.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID, callback:onCredentialResponse}); const b=document.getElementById('gsi-button'); if(b) google.accounts.id.renderButton(b,{theme:'outline',size:'medium',shape:'circle'}); google.accounts.id.prompt() }
function logout(){ const u=getUser(); if(!u) return; if(window.google && google.accounts?.id?.revoke){ google.accounts.id.revoke(u.email, ()=>{ setUser(null); renderAuth(); renderCatalog(); renderCartPage(); renderCheckout(); }) } else { setUser(null); renderAuth(); renderCatalog(); renderCartPage(); renderCheckout(); } }
function renderAuth(){
  const a=document.getElementById('auth-area');
  if(!a) return;
  const u=getUser();
  if(u){
    a.innerHTML=`<img src="${u.picture}" class="avatar" alt="${u.name}"><button class="icon-btn" id="logout-btn" title="تسجيل الخروج"><svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M10 3a2 2 0 0 0-2 2v3h2V5h10v14H10v-3H8v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H10Zm1 7-4 4 4 4v-3h6v-2h-6V10Z"/></svg></button>`;
    a.querySelector('#logout-btn')?.addEventListener('click',logout)
  } else {
    a.innerHTML=`<button class="icon-btn" id="google-signin-btn" title="تسجيل الدخول عبر Google"><svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M21.35 11.1h-9.4v2.8h5.4c-.25 1.7-1.7 4.95-5.4 4.95a6.45 6.45 0 1 1 0-12.9 5.6 5.6 0 0 1 3.95 1.55l1.9-1.85A8.94 8.94 0 0 0 12 4.2a9.25 9.25 0 1 0 0 18.5c5.35 0 9.1-3.75 9.1-9.05 0-.6-.05-1.15-.15-1.75Z"/></svg></button><div id="gsi-button"></div>`;
    a.querySelector('#google-signin-btn')?.addEventListener('click',()=>{ initGoogle(); if(window.google) google.accounts.id.prompt() })
  }
}

function renderCartBadge(){
  const nav = document.querySelector('.nav a[href="cart.html"]');
  if(!nav) return;
  const n = cartCount();
  nav.textContent = n>0 ? `السلة (${n})` : 'السلة'
}

function formatCartItem(item){
  const p = PRODUCTS.find(x=>x.id===item.id);
  return { ...p, qty:item.qty, total: p.price*item.qty };
}

function renderCartPage(){
  const container = document.getElementById('cart-page');
  if(!container) return;
  const items = getCart().map(formatCartItem);
  if(items.length===0){
    container.innerHTML = `<div class="empty">السلة فارغة</div>`;
    return;
  }
  const total = items.reduce((s,x)=>s+x.total,0);
  container.innerHTML = `
    <div class="list">
      ${items.map(x=>`<div class="row"><div>${x.name}
        <span class="qty">
          <button class="icon-btn" data-dec="${x.id}" title="نقصان">-</button>
          <span>${x.qty}</span>
          <button class="icon-btn" data-inc="${x.id}" title="زيادة">+</button>
        </span></div>
        <div><button class="btn danger" data-remove="${x.id}">إزالة</button> ${x.total} نقطة</div></div>`).join('')}
      <div class="row"><strong>المجموع</strong><strong>${total} نقطة</strong></div>
    </div>
    <div class="summary">
      <a class="btn primary" href="checkout.html">المتابعة للدفع بالنقاط</a>
    </div>
  `;
  container.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{ removeFromCart(b.dataset.remove); renderCartPage(); renderCatalog(); renderCheckout(); }))
  container.querySelectorAll('[data-inc]').forEach(b=>b.addEventListener('click',()=>{ incQty(b.dataset.inc); renderCartPage(); renderCatalog(); renderCheckout(); }))
  container.querySelectorAll('[data-dec]').forEach(b=>b.addEventListener('click',()=>{ decQty(b.dataset.dec); renderCartPage(); renderCatalog(); renderCheckout(); }))
}

function renderCheckout(){
  const container = document.getElementById('checkout-page');
  if(!container) return;
  const items = getCart().map(formatCartItem);
  const total = items.reduce((s,x)=>s+x.total,0);
  const points = getPoints();
  const discountPercent = Number(ls.get('discount_percent')||0);
  const discountAmount = Math.floor(total*discountPercent/100);
  const payable = total - discountAmount;
  container.innerHTML = `
    <div class="list">
      ${items.length?items.map(x=>`<div class="row"><div>${x.name}
        <span class="qty">
          <button class="icon-btn" data-dec="${x.id}" title="نقصان">-</button>
          <span>${x.qty}</span>
          <button class="icon-btn" data-inc="${x.id}" title="زيادة">+</button>
        </span></div>
        <div><button class="btn danger" data-remove="${x.id}">إزالة</button> ${x.total} نقطة</div></div>`).join(''):`<div class="empty">السلة فارغة</div>`}
      <div class="row"><strong>المجموع</strong><strong>${total} نقطة</strong></div>
      ${discountPercent>0?`<div class="row"><strong>خصم (${discountPercent}%)</strong><strong>-${discountAmount} نقطة</strong></div>
      <div class="row"><strong>المبلغ بعد الخصم</strong><strong>${payable} نقطة</strong></div>`:''}
    </div>
    <div class="summary">
      <div class="notice">الدفع المتاح: <strong>بالنقاط فقط</strong>. سيتم طلب الاسم وإرسال رسالة بريد.</div>
      <div class="promo">
        <input id="promo-code" class="input" placeholder="أدخل كود الخصم">
        <button id="apply-promo" class="btn">تفعيل الكود</button>
      </div>
      <input id="buyer-name" class="input" placeholder="اكتب اسمك الكامل" required>
      <button id="pay-points" class="btn primary">إتمام الشراء بالنقاط</button>
      ${points<payable?`<div class="danger">رصيدك (${points} نقطة) غير كافٍ للدفع (${payable} نقطة).</div>`:''}
    </div>
  `;
  document.getElementById('pay-points')?.addEventListener('click',()=>{
    const name = document.getElementById('buyer-name').value.trim();
    if(!name){ alert('يرجى كتابة الاسم الكامل'); return }
    const bodyLines = [
      `الاسم: ${name}`,
      `المجموع قبل الخصم: ${total}`,
      `خصم: ${discountPercent}% = ${discountAmount} نقطة`,
      `الإجمالي المستحق بعد الخصم: ${payable}`,
      `تفاصيل السلة:`,
      ...items.map(x=>`- ${x.name} × ${x.qty} = ${x.total} نقطة`),
      `الرصيد قبل العملية: ${points} نقطة`,
    ];
    const mail = `mailto:moustafaabda777@gmail.com?subject=${encodeURIComponent('طلب شراء بالنقاط')}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
    window.location.href = mail;
    if(points>=payable){ setPoints(points-payable); setCart([]); ls.set('discount_percent', 0); alert('تم الدفع بالنقاط وإرسال تفاصيل الطلب عبر البريد'); window.location.href='index.html' } else { alert('تم إرسال التفاصيل. لا يكفي رصيدك، سيتم التواصل معك.') }
  });
  container.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{ removeFromCart(b.dataset.remove); renderCheckout(); renderCartPage(); renderCatalog(); }))
  container.querySelectorAll('[data-inc]').forEach(b=>b.addEventListener('click',()=>{ incQty(b.dataset.inc); renderCheckout(); renderCartPage(); renderCatalog(); }))
  container.querySelectorAll('[data-dec]').forEach(b=>b.addEventListener('click',()=>{ decQty(b.dataset.dec); renderCheckout(); renderCartPage(); renderCatalog(); }))
  document.getElementById('apply-promo')?.addEventListener('click',()=>{ const code = document.getElementById('promo-code').value.trim(); if(!code){ alert('أدخل الكود'); return } redeemPromo(code) })
}

function boot(){
  ensurePointsInitialized();
  renderWallet();
  renderCategories();
  renderDeals();
  renderBanner();
  startBanner();
  renderCartBadge();
  renderCatalog();
  renderSuggested();
  renderInterest();
  renderRecent();
  renderCartPage();
  renderCheckout();
  document.getElementById('add-points-btn')?.addEventListener('click', addPointsInteractive)
  const savedTheme = ls.get('theme')||'dark'; if(savedTheme==='light'){ document.body.classList.add('light') }
  document.getElementById('theme-toggle')?.addEventListener('click',()=>{ const isLight = document.body.classList.toggle('light'); ls.set('theme', isLight?'light':'dark') })
  document.getElementById('search-input')?.addEventListener('input',(e)=>{ state.search = e.target.value; renderDeals(); renderCatalog(); })
  
}

document.addEventListener('DOMContentLoaded', boot)
function addPointsInteractive(){
  const v = prompt('أدخل عدد النقاط لإضافتها');
  if(v==null) return;
  const n = Number(v);
  if(!Number.isFinite(n) || n<=0){ alert('يرجى إدخال رقم صحيح أكبر من صفر'); return }
  setPoints(getPoints()+n);
  renderWallet();
  renderCheckout();
}
const state = { category:'الكل', search:'', bannerIndex:0, bannerTimer:null }
const CATEGORIES = ['الكل','إلكترونيات','لوازم مكتبية','حلويات','منتجات يومية','عروض اليوم','الأكثر طلباً','الأعلى تقييماً']

function renderStars(r){ const n=Math.round(r||0); return '★★★★★'.slice(0,5).split('').map((s,i)=>`<span class="stars">${i<n?'★':'☆'}</span>`).join('') }
