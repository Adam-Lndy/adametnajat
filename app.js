(() => {
'use strict';
const C = window.SITE_CONFIG, KEY = 'dateAnswer';
const T = Object.assign({
  questionNote: '(T’as pas le choix)',
  noteLabel: 'Un petit mot pour moi ?',
  notePlaceholder: 'Écris ce que tu veux…'
}, C.texts);
const $ = (s) => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Mémorisation locale de la réponse ---------- */
const store = {
  get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
  set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} },
  clear() { try { localStorage.removeItem(KEY); } catch {} }
};
if (/[?&]reset\b/.test(location.search)) store.clear();

/* ---------- Textes ---------- */
document.title = T.pageTitle;
document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = T[el.dataset.t] ?? ''; });
document.querySelectorAll('[data-p]').forEach((el) => { el.placeholder = T[el.dataset.p] ?? ''; });

/* ---------- Petits cœurs ---------- */
const COLORS = ['#f4a3ad', '#e5636f', '#f6b8c2', '#f0a58f'];
function spawn(layer, cls, vars) {
  const s = document.createElement('span');
  s.className = cls;
  s.textContent = pick(['♥', '♥', '♥', '✦']);
  s.setAttribute('aria-hidden', 'true');
  s.style.setProperty('--c', pick(COLORS));
  for (const k in vars) s.style.setProperty('--' + k, vars[k]);
  layer.appendChild(s);
  s.addEventListener('animationend', () => s.remove());
}
if (!reduce) {
  for (let i = 0; i < 16; i++) {
    spawn($('#bg'), 'float', { x: rnd(0, 100) + '%', s: rnd(12, 30) + 'px', d: rnd(14, 26) + 's', dl: -rnd(0, 24) + 's' });
  }
}

/* ---------- Navigation entre les écrans ---------- */
const stages = [...document.querySelectorAll('.stage')];
const nope = $('#nope');
let cur = '', timers = [];
const later = (f, ms) => { timers.push(setTimeout(f, ms)); };
const every = (f, ms) => { timers.push(setInterval(f, ms)); };

function go(name) {
  timers.splice(0).forEach((t) => { clearTimeout(t); clearInterval(t); });
  cur = name;
  stages.forEach((s) => s.classList.toggle('on', s.dataset.stage === name));
  nope.classList.remove('show');
  if (name === 'question') later(settle, 1100);
  if (name === 'cats') startCats();
  if (name === 'final') startFinal();
}

/* ---------- 1. Le « Non » impossible à atteindre ---------- */
let moved = false;
function park() {
  if (moved) return;
  const r = $('#slot').getBoundingClientRect();
  nope.style.left = r.left + 'px';
  nope.style.top = r.top + 'px';
}
function settle() { park(); nope.classList.toggle('show', cur === 'question'); }

function dodge(px, py) {
  const w = nope.offsetWidth, h = nope.offsetHeight, m = 14, W = innerWidth, H = innerHeight;
  const y = $('#yes').getBoundingClientRect();
  let best = null, ok = null;
  for (let i = 0; i < 50; i++) {
    const x = rnd(m, Math.max(m, W - w - m)), t = rnd(m, Math.max(m, H - h - m));
    const free = x > y.right + 20 || x + w < y.left - 20 || t > y.bottom + 20 || t + h < y.top - 20;
    if (!free) continue;
    best = [x, t];
    if (Math.hypot(x + w / 2 - px, t + h / 2 - py) > Math.min(W, H) * 0.3) { ok = [x, t]; break; }
  }
  const [x, t] = ok || best || [m, m];
  moved = true;
  nope.style.left = x + 'px';
  nope.style.top = t + 'px';
}
const pt = (e) => (e.touches && e.touches[0]) || e;
const near = (px, py, d) => {
  const r = nope.getBoundingClientRect();
  return Math.hypot(Math.max(r.left - px, 0, px - r.right), Math.max(r.top - py, 0, py - r.bottom)) < d;
};
const live = () => cur === 'question' && nope.classList.contains('show');

nope.addEventListener('pointerenter', (e) => dodge(e.clientX, e.clientY));
['pointerdown', 'mousedown', 'touchstart', 'click'].forEach((ev) => {
  nope.addEventListener(ev, (e) => {
    e.preventDefault(); e.stopPropagation();
    const p = pt(e); dodge(p.clientX, p.clientY);
  }, { passive: false });
});
document.addEventListener('pointermove', (e) => {
  if (live() && near(e.clientX, e.clientY, e.pointerType === 'touch' ? 90 : 70)) dodge(e.clientX, e.clientY);
});
document.addEventListener('touchstart', (e) => {
  const p = e.touches[0];
  if (live() && near(p.clientX, p.clientY, 90)) dodge(p.clientX, p.clientY);
}, { passive: true });
addEventListener('resize', () => {
  if (!moved) return park();
  nope.style.left = Math.min(parseFloat(nope.style.left), innerWidth - nope.offsetWidth - 8) + 'px';
  nope.style.top = Math.min(parseFloat(nope.style.top), innerHeight - nope.offsetHeight - 8) + 'px';
});
if (document.fonts) document.fonts.ready.then(() => { if (cur === 'question') settle(); });

$('#yes').addEventListener('click', () => go('cats'));

/* ---------- 2. Les deux chats ---------- */
const FS = 'stroke="#efd5cf" stroke-width="2" stroke-linejoin="round"';
const cat = (cls, fur, flip) => `
<g class="cat ${cls}"><g transform="scale(${flip ? -1 : 1} 1)"><g class="tilt">
<path d="M-34 52c-30 4-38-26-22-40" fill="none" stroke="${fur}" stroke-width="12" stroke-linecap="round"/>
<ellipse cx="0" cy="30" rx="36" ry="32" fill="${fur}" ${FS}/>
<ellipse class="arm" cx="36" cy="24" rx="26" ry="9" fill="${fur}" ${FS} transform="rotate(-14 36 24)"/>
<path d="M-29-33L-25-66-3-48Z M29-33L25-66 3-48Z" fill="${fur}" ${FS}/>
<path d="M-24-40L-22-56-11-47Z M24-40L22-56 11-47Z" fill="#f6b8c2"/>
<circle cx="0" cy="-20" r="30" fill="${fur}" ${FS}/>
<g class="eo" fill="#4a2a32"><circle cx="-11" cy="-21" r="3.6"/><circle cx="11" cy="-21" r="3.6"/></g>
<path class="ec" d="M-16-21q5-6 10 0M6-21q5-6 10 0" fill="none" stroke="#4a2a32" stroke-width="2.6" stroke-linecap="round"/>
<circle cx="-20" cy="-10" r="5" fill="#f6a5b1" opacity=".55"/><circle cx="20" cy="-10" r="5" fill="#f6a5b1" opacity=".55"/>
<path d="M-3-13h6l-3 4z" fill="#f08a94"/>
<path d="M0-9q-3 5-8 1M0-9q3 5 8 1" fill="none" stroke="#4a2a32" stroke-width="1.8" stroke-linecap="round"/>
<path d="M-31-14l-15-3M-31-9l-15 3M31-14l15-3M31-9l15 3" stroke="#c9a9a2" stroke-width="1.4" stroke-linecap="round"/>
</g></g></g>`;
$('#cats-svg').innerHTML =
  '<ellipse cx="160" cy="196" rx="100" ry="7" fill="#e5636f" opacity=".12"/>' +
  cat('l', '#fffaf5', false) + cat('r', '#f2c7a0', true);

function startCats() {
  const box = $('#cats');
  box.classList.remove('hug');
  later(() => box.classList.add('hug'), 800);
  if (reduce) return;
  later(() => every(() => spawn($('#hearts'), 'h', {
    x: rnd(28, 72) + '%', y: rnd(0, 40) + '%', s: rnd(14, 26) + 'px', dx: rnd(-34, 34) + 'px', r: rnd(-25, 25) + 'deg'
  }), 380), 3000);
}
$('#next').addEventListener('click', () => go('pick'));

/* ---------- 3. Choix du jour ---------- */
const [a, b] = [C.dates.start, C.dates.end].map((s) => s.split('-').map(Number));
const days = [];
for (let d = new Date(a[0], a[1] - 1, a[2]), end = new Date(b[0], b[1] - 1, b[2]); d <= end; d.setDate(d.getDate() + 1)) {
  days.push(new Date(d));
}
const F = (o) => new Intl.DateTimeFormat('fr-FR', o);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const full = (d) => cap(F({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d));

// Jours impossibles à choisir (clé = AAAA-MM-JJ, valeur = message affiché). Modifiable dans config.js : blockedDays
const BLOCKED = C.blockedDays || {
  '2026-12-21': 'Non, j’ai pas envie, lundi il pleut',
  '2026-12-25': 'Non, désolé, c’est dans trop longtemps',
  '2026-12-26': 'Non, désolé, c’est dans trop longtemps'
};
const deny = $('#deny');
const grid = $('#days');
let chosen = null;
days.forEach((d) => {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'day';
  el.setAttribute('role', 'radio');
  el.setAttribute('aria-checked', 'false');
  el.setAttribute('aria-label', full(d));
  el.innerHTML = `<i class="mark" aria-hidden="true"></i><span class="w">${cap(F({ weekday: 'long' }).format(d))}</span>` +
    `<b>${d.getDate()}</b><span class="m">${F({ month: 'long', year: 'numeric' }).format(d)}</span>`;
  el.addEventListener('click', () => {
    const refus = BLOCKED[iso(d)];
    if (refus) {
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
      deny.textContent = refus;
      deny.hidden = false;
      chosen = null;
      grid.querySelectorAll('.day').forEach((x) => x.setAttribute('aria-checked', 'false'));
      $('#confirm').disabled = true;
      return;
    }
    deny.hidden = true;
    chosen = { label: full(d), iso: iso(d) };
    grid.querySelectorAll('.day').forEach((x) => x.setAttribute('aria-checked', String(x === el)));
    $('#confirm').disabled = false;
  });
  grid.appendChild(el);
});

/* ---------- 4. Vérification, enregistrement et envoi ---------- */
const modal = $('#modal'), err = $('#err'), sendBtn = $('#send');
let sending = false;

$('#confirm').addEventListener('click', () => {
  if (!chosen) return;
  $('#pick').textContent = chosen.label;
  err.hidden = true;
  sendBtn.disabled = false;
  sendBtn.textContent = T.checkOk;
  modal.hidden = false;
  sendBtn.focus();
});
const closeModal = () => { if (!sending) modal.hidden = true; };
$('#back').addEventListener('click', closeModal);
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

async function sendEmail(rec) {
  const e = C.emailjs;
  const missing = [e.serviceId, e.templateId, e.publicKey].some((v) => !v || /^VOTRE_/.test(v)) ||
    !C.recipientEmail || /exemple\.com$/.test(C.recipientEmail);
  if (missing) throw new Error('config');
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ctl.signal,
      body: JSON.stringify({
        service_id: e.serviceId, template_id: e.templateId, user_id: e.publicKey,
        template_params: {
          to_email: C.recipientEmail,
          subject: `Elle a dit OUI ❤️ — ${rec.day}`,
          reponse: 'OUI ❤️',
          jour: rec.day,
          date_iso: rec.iso,
          envoye_le: new Date().toLocaleString('fr-FR'),
          mot: rec.note || '(pas de message)',
          message: `Elle a répondu OUI ❤️\nJournée choisie : ${rec.day}` +
            (rec.note ? `\n\nSon message :\n${rec.note}` : '')
        }
      })
    });
    if (!r.ok) throw new Error(`EmailJS ${r.status} : ${await r.text()}`);
  } finally { clearTimeout(timer); }
}

sendBtn.addEventListener('click', async () => {
  if (sending || !chosen) return;
  sending = true;
  sendBtn.disabled = true;
  sendBtn.textContent = T.sending;
  err.hidden = true;
  const rec = { answer: 'oui', day: chosen.label, iso: chosen.iso, note: $('#note').value.trim(), at: new Date().toISOString(), sent: false };
  store.set(rec);
  try {
    await sendEmail(rec);
    rec.sent = true;
    store.set(rec);
    modal.hidden = true;
    go('final');
  } catch (e) {
    console.error('[email]', e);
    err.textContent = e.message === 'config' ? T.errConfig : T.errSend;
    err.hidden = false;
    sendBtn.disabled = false;
    sendBtn.textContent = T.retry;
  } finally { sending = false; }
});

/* ---------- 5. Message final ---------- */
function startFinal() {
  const box = $('#msg');
  if (!box.children.length) {
    C.finalMessage.forEach((txt, i) => {
      const p = document.createElement('p');
      p.textContent = txt;
      if (i === C.finalMessage.length - 1 && txt.trim().length <= 20) p.className = 'closing';
      p.style.animationDelay = (1 + i * 1.2) + 's';
      box.appendChild(p);
    });
    const s = document.createElement('p');
    s.className = 'sign';
    s.textContent = C.signature;
    s.style.animationDelay = (1.4 + C.finalMessage.length * 1.2) + 's';
    box.parentNode.appendChild(s);
  }
  if (reduce) return;
  const rain = (delay) => spawn($('#bg'), 'float', { x: rnd(0, 100) + '%', s: rnd(14, 34) + 'px', d: rnd(7, 13) + 's', dl: delay + 's', n: 1 });
  for (let i = 0; i < 14; i++) rain(rnd(0, 5));
  every(() => rain(0), 500);
}

/* ---------- Démarrage ---------- */
const saved = store.get();
go(saved && saved.sent ? 'final' : 'question');
})();
