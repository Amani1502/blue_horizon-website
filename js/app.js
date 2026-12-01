/* ===== Blue Horizon – main script ===== */
const $  = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];

const state = { user: null };

/* ---------- WhatsApp helpers (static site: opens WhatsApp with the message ready) ---------- */
const waLink = text => 'https://wa.me/' + CONFIG.owner + '?text=' + encodeURIComponent(text);
function openWhatsApp(text) { const w = window.open(waLink(text), '_blank', 'noopener'); return !!w; }
function nowText() { return new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
function normalizePhone(p) {
  const d = String(p).replace(/\D+/g, '');
  if (/^[6-9]\d{9}$/.test(d)) return '91' + d;
  if (/^0[6-9]\d{9}$/.test(d)) return '91' + d.slice(1);
  if (/^[1-9]\d{10,14}$/.test(d)) return d;
  return null;
}
function prettyPhone(d) { return /^91\d{10}$/.test(d) ? '+91 ' + d.slice(2, 7) + ' ' + d.slice(7) : '+' + d; }
const store = {
  get(k, f) { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch (e) { return f; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 3500);
}
function setStatus(el, msg, type) { el.textContent = msg || ''; el.className = 'status' + (type ? ' ' + type : ''); }

/* ---------- broken image fallback (shows a pretty tile instead of a broken icon) ---------- */
document.addEventListener('error', e => {
  const im = e.target;
  if (im.tagName !== 'IMG' || im.dataset.fallback) return;
  im.dataset.fallback = '1';
  const label = (im.alt || 'Blue Horizon').replace(/[<>&]/g, '');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 500'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#1f7a8c'/><stop offset='1' stop-color='#102b35'/></linearGradient></defs><rect width='800' height='500' fill='url(#g)'/><text x='40' y='455' font-family='Georgia,serif' font-size='28' fill='#e7cd9f' fill-opacity='.65'>${label}</text></svg>`;
  im.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}, true);

/* ---------- page load, header, progress ---------- */
window.addEventListener('load', () => setTimeout(() => $('#loader').classList.add('done'), 1300));
$('#year').textContent = new Date().getFullYear();

const header = $('#header'), toTop = $('#toTop'), prog = $('#progress');
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  header.classList.toggle('scrolled', y > 40);
  toTop.classList.toggle('show', y > 700);
  prog.style.width = (h > 0 ? y / h * 100 : 0) + '%';
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();
toTop.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
$('#menuBtn').onclick = () => $('#navlinks').classList.toggle('open');
$$('#navlinks a').forEach(a => a.addEventListener('click', () => $('#navlinks').classList.remove('open')));

/* scroll reveal + counters */
const revObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revObs.unobserve(e.target); } }), { threshold: .12 });
$$('.reveal,.reveal-left,.reveal-right').forEach(el => revObs.observe(el));
const cntObs = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target, to = +el.dataset.count, t0 = performance.now();
  (function tick(t) {
    const p = Math.min((t - t0) / 1600, 1);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + (p === 1 ? '+' : '');
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
  cntObs.unobserve(el);
}), { threshold: .6 });
$$('[data-count]').forEach(el => cntObs.observe(el));

/* ---------- dates ---------- */
const todayISO = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
function linkDates(inId, outId) {
  const a = $('#' + inId), b = $('#' + outId);
  a.min = b.min = todayISO;
  a.addEventListener('change', () => { b.min = a.value || todayISO; if (b.value && b.value <= a.value) b.value = ''; });
}
linkDates('sIn', 'sOut'); linkDates('eIn', 'eOut');

/* ---------- WhatsApp float ---------- */
$('#waFloat').href = 'https://wa.me/' + CONFIG.owner + '?text=' + encodeURIComponent('Hello! I would like to know more about Blue Horizon Beach Resort & Villas.');

/* ---------- modals ---------- */
function openModal(id) { $(id).classList.add('show'); document.body.style.overflow = 'hidden'; }
function closeModals() { $$('.modal.show').forEach(m => m.classList.remove('show')); document.body.style.overflow = ''; }
$$('.modal').forEach(m => {
  m.addEventListener('click', e => { if (e.target === m) closeModals(); });
  $$('[data-close]', m).forEach(b => b.addEventListener('click', closeModals));
});
addEventListener('keydown', e => { if (e.key === 'Escape') { closeModals(); $('#lightbox').classList.remove('open'); } });

/* ---------- lightbox ---------- */
const lb = $('#lightbox'), lbImg = $('img', lb), lbCap = $('p', lb);
let lbList = [], lbIdx = 0;
function openLB(list, i) { lbList = list; lbIdx = i; showLB(); lb.classList.add('open'); }
function showLB() { const it = lbList[lbIdx]; lbImg.src = it.src; lbImg.alt = it.cap; lbCap.textContent = it.cap; }
const stepLB = d => { lbIdx = (lbIdx + d + lbList.length) % lbList.length; showLB(); };
$('.lb-close', lb).onclick = () => lb.classList.remove('open');
$('.lb-prev', lb).onclick = () => stepLB(-1);
$('.lb-next', lb).onclick = () => stepLB(1);
lb.addEventListener('click', e => { if (e.target === lb) lb.classList.remove('open'); });
addEventListener('keydown', e => { if (!lb.classList.contains('open')) return; if (e.key === 'ArrowLeft') stepLB(-1); if (e.key === 'ArrowRight') stepLB(1); });

/* ---------- guest sign-in (saved in this browser) ---------- */
function renderAuth() {
  const slot = $('#authSlot');
  if (state.user) {
    slot.innerHTML = '<span class="hello">👤 ' + escapeHtml(state.user.name.split(' ')[0]) + '</span><button class="btn outline-dark sm" id="logoutBtn" type="button">Logout</button>';
    $('#logoutBtn').onclick = doLogout;
  } else {
    slot.innerHTML = '<button class="btn gold sm" id="loginBtn" type="button">Guest Login</button>';
    $('#loginBtn').onclick = openAuth;
  }
  const locked = CONFIG.requireSignIn && !state.user;
  $('#lockNote').classList.toggle('show', locked);
  $('#enqForm').classList.toggle('locked', locked);
  if (state.user) {
    if (!$('#eName').value) $('#eName').value = state.user.name;
    if (!$('#ePhone').value) $('#ePhone').value = state.user.phone.replace(/^91(\d{10})$/, '$1');
  }
}
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function openAuth() { setStatus($('#authStatus'), ''); openModal('#authModal'); setTimeout(() => $('#rName').focus(), 80); }
$$('[data-open-login]').forEach(b => b.addEventListener('click', openAuth));

$('#loginForm').addEventListener('submit', e => {
  e.preventDefault();
  const st = $('#authStatus'), name = $('#rName').value.trim(), phone = normalizePhone($('#rPhone').value);
  if (name.length < 2) return setStatus(st, 'Please enter your full name.', 'error');
  if (!phone) return setStatus(st, 'Enter a valid mobile number (10 digits, or with country code).', 'error');
  state.user = { name, phone }; store.set('bh_guest', state.user);
  e.target.reset(); closeModals(); renderAuth(); toast('✅ Signed in. Welcome, ' + name.split(' ')[0] + '!');
  if (CONFIG.sendWhatsAppOnSignIn) {
    openWhatsApp('🔐 *Guest sign-in* – ' + CONFIG.siteName + '\nName: ' + name + '\nMobile: ' + prettyPhone(phone) + '\nTime: ' + nowText());
  }
  if (pendingEnquiry) { pendingEnquiry = false; $('#enquiry').scrollIntoView({ behavior: 'smooth' }); }
});
function doLogout() { state.user = null; store.set('bh_guest', null); renderAuth(); toast('You have been signed out.'); }

/* ---------- rooms ---------- */
function pickRoom(name) { $('#eRoom').value = name; $('#enquiry').scrollIntoView({ behavior: 'smooth' }); }
$$('[data-choose-room]').forEach(b => b.addEventListener('click', () => pickRoom(b.dataset.chooseRoom)));
$$('[data-room-view]').forEach(b => b.addEventListener('click', () => {
  const r = SITE.rooms[+b.dataset.roomView];
  $('#rmTitle').textContent = r.name; $('#rmDesc').textContent = r.desc;
  $('#rmAmen').innerHTML = r.amenities.map(a => '<span>' + escapeHtml(a) + '</span>').join('');
  $('#rmPrice').textContent = 'From ₹' + r.price.toLocaleString('en-IN') + ' / night';
  const list = r.photos.map((p, i) => ({ src: p.replace('w=1000', 'w=1600'), cap: r.name + ' · photo ' + (i + 1) }));
  $('#rmPhotos').innerHTML = r.photos.map((p, i) => '<img loading="lazy" src="' + p + '" alt="' + escapeHtml(r.name) + ' photo ' + (i + 1) + '" data-i="' + i + '">').join('');
  $$('#rmPhotos img').forEach(im => im.addEventListener('click', () => openLB(list, +im.dataset.i)));
  $('#rmEnquire').onclick = () => { closeModals(); pickRoom(r.name); };
  openModal('#roomModal');
}));

/* ---------- views tabs ---------- */
(function () {
  const img = $('#viewImg');
  $$('#viewTabs .tab').forEach(t => t.addEventListener('click', () => {
    $$('#viewTabs .tab').forEach(x => x.classList.remove('active')); t.classList.add('active');
    const v = SITE.views[+t.dataset.view];
    img.classList.add('swap');
    setTimeout(() => { delete img.dataset.fallback; img.src = v.img; img.alt = v.label; img.onload = () => img.classList.remove('swap'); img.onerror = () => img.classList.remove('swap'); }, 350);
    $('#viewTitle').textContent = v.title; $('#viewText').textContent = v.text;
    $('#viewEnquire').dataset.note = v.label;
  }));
  $('#viewEnquire').addEventListener('click', e => {
    const note = e.currentTarget.dataset.note || SITE.views[0].label;
    const m = $('#eMsg'); if (!m.value.includes(note)) m.value = (m.value ? m.value + '\n' : '') + 'Preferred view: ' + note;
    $('#enquiry').scrollIntoView({ behavior: 'smooth' });
  });
})();

/* ---------- food carousel + menu tabs ---------- */
(function () {
  const root = $('#foodCarousel'), track = $('.car-track', root), n = track.children.length, dots = $('.car-dots', root);
  let i = 0, timer;
  for (let k = 0; k < n; k++) { const d = document.createElement('i'); d.onclick = () => go(k); dots.appendChild(d); }
  function go(k) { i = (k + n) % n; track.style.transform = 'translateX(-' + i * 100 + '%)'; $$('i', dots).forEach((d, x) => d.classList.toggle('on', x === i)); restart(); }
  function restart() { clearInterval(timer); timer = setInterval(() => go(i + 1), 4800); }
  $('.prev', root).onclick = () => go(i - 1); $('.next', root).onclick = () => go(i + 1);
  let sx = 0;
  root.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  root.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); });
  go(0);

  $$('#menuTabs .tab').forEach(t => t.addEventListener('click', () => {
    $$('#menuTabs .tab').forEach(x => x.classList.remove('active')); t.classList.add('active');
    $$('.menu-panel').forEach(p => p.classList.toggle('active', p.dataset.panel === t.dataset.menu));
  }));
})();

/* ---------- gallery ---------- */
(function () {
  const figs = $$('#galGrid figure');
  const visible = () => figs.filter(f => !f.classList.contains('hide')).map(f => ({ src: $('img', f).src.replace('w=1000', 'w=1600'), cap: $('figcaption', f).textContent, el: f }));
  figs.forEach(f => f.addEventListener('click', () => { const l = visible(); openLB(l, l.findIndex(x => x.el === f)); }));
  $$('#galFilters .chip').forEach(b => b.addEventListener('click', () => {
    $$('#galFilters .chip').forEach(x => x.classList.remove('active')); b.classList.add('active');
    figs.forEach(f => f.classList.toggle('hide', b.dataset.f !== 'all' && f.dataset.c !== b.dataset.f));
  }));
})();

/* ---------- reviews ---------- */
(function () {
  const q = $$('#quotes blockquote'), dots = $('#quoteDots'); let i = 0;
  q.forEach((_, k) => { const d = document.createElement('i'); d.onclick = () => show(k); dots.appendChild(d); });
  function show(k) { i = k; q.forEach((b, x) => b.classList.toggle('show', x === i)); $$('i', dots).forEach((d, x) => d.classList.toggle('on', x === i)); }
  show(0); setInterval(() => show((i + 1) % q.length), 5500);
})();

/* ---------- quick availability strip → enquiry form ---------- */
$('#stripForm').addEventListener('submit', e => {
  e.preventDefault();
  $('#eIn').value = $('#sIn').value; $('#eOut').min = $('#sIn').value; $('#eOut').value = $('#sOut').value;
  $('#eGuests').value = $('#sGuests').value; $('#eRoom').value = $('#sRoom').value;
  $('#enquiry').scrollIntoView({ behavior: 'smooth' });
});

/* ---------- enquiry form → opens WhatsApp ---------- */
let pendingEnquiry = false, lastWaText = '';
$('#enqForm').addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target, st = $('#enqStatus');
  if (CONFIG.requireSignIn && !state.user) { pendingEnquiry = true; setStatus(st, 'Please sign in first – then your details stay filled in.', 'error'); openAuth(); return; }

  const f = Object.fromEntries(new FormData(form)), name = (f.name || '').trim(), phone = normalizePhone(f.phone || '');
  const a = new Date(f.checkin + 'T00:00:00'), b = new Date(f.checkout + 'T00:00:00'), today = new Date(); today.setHours(0, 0, 0, 0);
  if (name.length < 2) return setStatus(st, 'Please enter your name.', 'error');
  if (!phone) return setStatus(st, 'Enter a valid mobile number.', 'error');
  if (f.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) return setStatus(st, 'Enter a valid email or leave it empty.', 'error');
  if (!f.checkin || !f.checkout || isNaN(a) || isNaN(b) || a < today || b <= a) return setStatus(st, 'Choose a valid check-in (today or later) and a later check-out date.', 'error');
  setStatus(st, '');

  const nights = Math.round((b - a) / 864e5), fmt = d => d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const ref = 'BH' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + Math.random().toString(36).slice(2, 6).toUpperCase();
  lastWaText = '🌴 *New Enquiry* – ' + CONFIG.siteName + '\n'
    + 'Ref: ' + ref + '\nName: ' + name + '\nMobile: ' + prettyPhone(phone) + '\n'
    + (f.email ? 'Email: ' + f.email + '\n' : '')
    + 'Stay: ' + fmt(a) + ' → ' + fmt(b) + ' (' + nights + ' night' + (nights > 1 ? 's' : '') + ')\n'
    + 'Guests: ' + f.guests + '\nRoom: ' + f.room + '\nMeals: ' + f.meal + '\n'
    + ((f.message || '').trim() ? 'Requests: ' + f.message.trim() + '\n' : '')
    + 'Sent: ' + nowText();

  const history = store.get('bh_enquiries', []); history.push({ ref, name, phone, ...f, at: Date.now() }); store.set('bh_enquiries', history.slice(-20));

  const opened = openWhatsApp(lastWaText);
  form.hidden = true; $('#successBox').hidden = false; $('#refCode').textContent = ref;
  $('#waLine').textContent = opened
    ? 'WhatsApp has opened with your enquiry. Just press Send there. If nothing opened, tap the button below.'
    : 'Tap the button below to open WhatsApp and press Send.';
  const link = $('#waBtn'); link.href = waLink(lastWaText); link.hidden = false; link.textContent = 'Open WhatsApp again ↗';
  $('#successBox').scrollIntoView({ behavior: 'smooth', block: 'center' });
});
$('#againBtn').addEventListener('click', () => {
  $('#enqForm').hidden = false; $('#successBox').hidden = true;
  ['eIn', 'eOut', 'eMsg'].forEach(id => $('#' + id).value = '');
});

/* ---------- start ---------- */
state.user = store.get('bh_guest', null);
renderAuth();
