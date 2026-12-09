{
/* ===== So Watt · espace résident·e·s · prototype ===== */
const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let O = [], C = [], BYID = {};
const KEY = 'sowatt.demo.v1';
let S = {};
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
S.prefs = Object.assign({ photo: true, mail: true, phone: false, pub: true, notif: true }, S.prefs || {});
S.bookings = S.bookings || [];
S.adm = S.adm || [];
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });

/* ---------- dates ---------- */
const pad2 = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const TODAY = new Date(); TODAY.setHours(12, 0, 0, 0);
const TODAY_ISO = iso(TODAY);
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const fmtLong = d => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtShort = d => d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- icônes et motifs ---------- */
const P = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.8c1.7.8 2.8 2.5 3 5.2"/>',
  building: '<path d="M4 21V5l8-3 8 3v16"/><path d="M9 21v-4h6v4M8 8h2M14 8h2M8 12h2M14 12h2"/>',
  cal: '<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/>',
  hash: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/><path d="M10 8.5 9 15.5M15 8.5l-1 7M8 10.5h8M7.5 13.5h8"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  chev: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  share: '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  alert: '<path d="M12 3 2.5 20h19z"/><path d="M12 10v4.5M12 17.5h.01"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  bell: '<path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  dots: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  badge: '<rect x="5" y="2.5" width="14" height="19" rx="3"/><path d="M10 6h4"/><circle cx="12" cy="12" r="2.6"/><path d="M8.5 18c.6-1.6 1.9-2.4 3.5-2.4s2.9.8 3.5 2.4"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
  camera: '<path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>',
  tool: '<path d="M14.5 6.5a4 4 0 0 0 5 5l-8.8 8.8a2.1 2.1 0 0 1-3-3l8.8-8.8a4 4 0 0 1-2-2z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'
};
const ic = (n, s = 22, w = 2.2, extra = '') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${P[n]}</svg>`;
const BURST_D = 'M100 8 118 62 178 30 146 84 196 104 140 118 170 176 112 140 92 196 80 136 22 166 56 112 4 90 64 76 36 22 88 58Z';
const burst = (s, col, st) => `<svg class="boil" width="${s}" height="${s}" viewBox="0 0 200 200" style="${st}" aria-hidden="true"><path d="${BURST_D}" fill="${col}"/></svg>`;
const zz = (w, col, st = '') => `<svg class="boil" width="${w}" height="${Math.round(w * 14 / 124)}" viewBox="0 0 124 14" style="display:block;${st}" aria-hidden="true"><polyline points="2,12 12,2 22,12 32,2 42,12 52,2 62,12 72,2 82,12 92,2 102,12 112,2 122,12" fill="none" stroke="${col}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ---------- données ---------- */
const CATS = [['ART', 'Artistes'], ['SERV', 'Services'], ['ARTISANAT', 'Artisanat'], ['ASSO', 'Associations'], ['COM', 'Communication'], ['ATELIER', 'Ateliers'], ['BAT', 'Bâtiment'], ['BIENETRE', 'Bien-être'], ['RESTO', 'Restauration']];
const CATBG = { ART: '#FDE3D9', ATELIER: '#FCEFC7', ARTISANAT: '#F6DDEB', ASSO: '#DDF0E7', COM: '#DCE8FB', SERV: '#D7EEEE', BIENETRE: '#EAE3F6', BAT: '#E7E9EC', RESTO: '#F1E2D3' };
const FLOORS = [['RDC', 'RDC', 0], ['R1', '1er', 1], ['R2', '2e', 2], ['R3', '3e', 3]];
const FL_SHORT = { RDC: 'RDC', R1: '1er', R2: '2e', R3: '3e', SS: 'Sous-sol', COUR: 'Cour', B: 'Bât. B' };
const ROOMS = ['s012', 's171', 's013', 's011', 's010', 's009', 's008', 'foyer'];
const SLOTS = [['m', 'Matin', '8 h – 12 h'], ['a', 'Après-midi', '13 h – 18 h'], ['s', 'Soir', '18 h – 22 h']];
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return Math.abs(h); };
const initials = n => (n || '?').replace(/\(.*?\)/g, '').split(/[\s'’&-]+/).filter(w => /[A-Za-zÀ-ÿ]/.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join('');
const people = o => {
  if (!o || !o.people) return [];
  const out = [];
  o.people.replace(/\(.*?\)/g, '').replace(/et (toute )?son équipe/gi, '').split(/,| et | - /).map(s => s.trim()).filter(s => s.length > 1).forEach(c => {
    const w = c.split(/\s+/);
    if (w.length >= 4 && w.length % 2 === 0) for (let i = 0; i < w.length; i += 2) out.push(w[i] + ' ' + w[i + 1]); else out.push(c);
  });
  return out;
};
/* équipe : profils reliés à une structure (démo stockée sur l'appareil) */
const teamOf = id => {
  S.team = S.team || {};
  if (!S.team[id]) S.team[id] = people(BYID[id]).map(n => ({ n, st: 'none', ref: false }));
  return S.team[id];
};
const inviterOf = id => { const r = (S.team && S.team[id] || []).find(m => m.ref && m.st === 'on'); return r ? r.n : (id === 'bouillon' ? 'Estelle Demangeat' : (people(BYID[id])[0] || 'Votre équipe')); };
const onApp = id => teamOf(id).filter(m => m.st === 'on').length;
const inviteUrl = id => location.origin + location.pathname + '#rejoindre-' + id;
const firstName = n => (n || '').split(' ')[0];
const statusOf = o => {
  if (S.user && o.id === S.user.structure) return (S.fiche && S.fiche.status) || 'imp';
  const h = hash(o.id) % 100; return h < 23 ? 'ok' : h < 28 ? 'rev' : 'imp';
};
const STL = { ok: ['Validée', 'st-ok', 'var(--okt)'], rev: ['En relecture', 'st-rev', 'var(--rust)'], imp: ['À confirmer', 'st-imp', 'var(--muted)'] };
const logo = (o, size = 48, r = 12) => o.logo
  ? `<img class="logo" src="../logos/${esc(o.id)}.webp" alt="" style="width:${size}px;height:${size}px;border-radius:${r}px;object-fit:contain;background:#fff;border:1px solid var(--line);padding:${Math.round(size*.08)}px" loading="lazy">`
  : `<span class="logo" style="width:${size}px;height:${size}px;border-radius:${r}px;background:${CATBG[o.cat] || '#F2EAE4'};font-size:${Math.round(size * .36)}px" aria-hidden="true">${esc(initials(o.name))}</span>`;
const floorTxt = o => (o.floorLabel || FL_SHORT[o.floor] || '') + (o.room ? `, bureau ${o.room}` : '');
const me = () => S.user && BYID[S.user.structure];

/* ---------- interface commune ---------- */
const tabs = cur => `<nav class="tabs" aria-label="Navigation principale">${[
  ['accueil', 'home', 'Accueil'], ['annuaire', 'users', 'Annuaire'], ['lieu', 'building', 'Le lieu'], ['projets', 'link', 'Projets'], ['moi', 'user', 'Moi']
].map(([h, i, l]) => `<a href="#${h}" ${cur === h ? 'aria-current="page"' : ''}>${ic(i, 24)}${l}</a>`).join('')}</nav>`;
const backBtn = (to, label = 'Retour') => `<a class="ib" href="#${to}" aria-label="${label}" style="margin-left:-10px">${ic('back', 24, 2.4)}</a>`;
/* typographie française : espaces insécables avant ? ! ; : dans les textes affichés */
const FR = t => t.replace(/ ([?!;»])/g, '\u202f$1').replace(/« /g, '«\u202f').replace(/ :(?=\s|$)/g, '\u00a0:');
function frTypo(root) {
  if (!root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { if (n.parentElement && /^(SCRIPT|STYLE|CODE)$/.test(n.parentElement.tagName)) continue; const v = FR(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
  root.querySelectorAll('[placeholder]').forEach(e => e.placeholder = FR(e.placeholder));
}
let toastT;
const toast = m => { document.querySelector('.toast')?.remove(); clearTimeout(toastT); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = FR(m); document.body.appendChild(t); toastT = setTimeout(() => t.remove(), 2600); };
const sheet = html => {
  closeSheet();
  const bg = document.createElement('div'); bg.className = 'sheet-bg';
  sheetFrom = document.activeElement;
  bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" tabindex="-1"><div class="grab"></div>${html}</div>`;
  bg.addEventListener('click', e => { if (e.target === bg) closeSheet(); });
  document.body.appendChild(bg); frTypo(bg);
  const sh = bg.querySelector('.sheet'), h = sh.querySelector('h2'); if (h) { h.id = 'shT'; sh.setAttribute('aria-labelledby', 'shT'); }
  sh.focus({ preventScroll: true });
};
let sheetFrom = null;
const closeSheet = () => { const b = document.querySelector('.sheet-bg'); if (!b) return; b.remove(); if (sheetFrom && document.body.contains(sheetFrom)) sheetFrom.focus({ preventScroll: true }); sheetFrom = null; };
const go = h => { if (location.hash === '#' + h) render(); else location.hash = h; };

/* ---------- écrans : entrée ---------- */
function vConnexion() {
  return `<div class="scr" style="background:var(--cream)">
  <div style="position:relative;background:var(--orange);overflow:hidden;padding:calc(env(safe-area-inset-top) + 44px) 24px 56px">
    ${burst(320, '#4AAA83', 'position:absolute;right:-90px;top:60px')}
    ${zz(120, '#0B3049', 'position:absolute;left:24px;bottom:24px')}
    <div style="position:relative;width:108px;height:108px;border-radius:50%;background:var(--cream);display:flex;align-items:center;justify-content:center"><img src="brand/logo.png" alt="So Watt !" style="width:88px"></div>
    <h1 style="position:relative;margin-top:28px;font-size:clamp(42px,12vw,54px);line-height:.95;transform:rotate(-4deg);transform-origin:left center" tabindex="-1">Tout le<br>So Watt<br>dans votre<br>poche</h1>
  </div>
  <div class="grow col pad g16" style="padding-top:22px">
    <p style="color:var(--ink2)">L'annuaire des 100 structures, le plan, les salles et la vie du lieu. Réservé aux résident·e·s.</p>
    <div class="grow"></div>
    <div class="col g12">
      <button class="btn" data-act="slack">${ic('hash')}Continuer avec Slack</button>
      <a class="btn out" href="#email">${ic('mail')}Recevoir un lien par e-mail</a>
      <p class="small muted" style="text-align:center">Pas sur le Slack ? Le lien par e-mail donne le même accès.</p>
    </div>
    <div class="row" style="justify-content:space-between;gap:12px">
      <p class="xs muted">Prototype : connexion simulée</p>
      <a href="https://baptiste-segard.github.io/sowatt-map/" class="b small" style="min-height:44px;display:flex;align-items:center">Carte publique</a>
    </div>
  </div></div>`;
}
function slackSheet() {
  sheet(`<div class="col g14">
    <div class="row g12"><span class="logo" style="background:var(--navy);color:#fff">${ic('hash', 26)}</span><div><p class="b">Slack · So Watt !</p><p class="small muted">Écran de Slack, simulé pour la démo</p></div></div>
    <h2>La carte So Watt demande à vous connaître</h2>
    <ul class="col g8" style="margin:0;padding-left:20px;color:var(--ink2)"><li>votre nom et votre photo de profil</li><li>votre adresse e-mail</li></ul>
    <p class="small muted">Aucun accès à vos messages ni aux canaux.</p>
    <button class="btn" data-act="slackok">Autoriser</button>
    <button class="btn ghost" data-act="close">Annuler</button></div>`);
}
function vEmail() {
  return `<div class="scr pad col g16">
    ${backBtn('connexion')}
    <h1 tabindex="-1" style="font-size:36px">Recevoir un lien</h1>
    <p class="muted">Indiquez l'adresse que vous avez donnée à Intermède. Vous recevrez un lien et un code.</p>
    <form class="col g16" data-form="email">
      <div class="field"><label for="em">Adresse e-mail</label><input id="em" type="email" inputmode="email" autocomplete="email" required placeholder="prenom@structure.fr" value="${esc(S.email || '')}"></div>
      <button class="btn" type="submit">Envoyer le lien</button>
    </form>
    <p class="demo">Prototype : aucun e-mail n'est envoyé.</p>
  </div>`;
}
function maskMail(m) { const [a, b] = (m || 'vous@exemple.fr').split('@'); return a[0] + '••••@' + (b || ''); }
function vCode() {
  return `<div class="scr pad col">
    ${backBtn('email')}
    <div style="margin-top:12px;width:84px;height:84px;position:relative;display:flex;align-items:center;justify-content:center">${burst(84, '#FA643C', 'position:absolute;inset:0')}<span style="position:relative">${ic('mail', 32, 2.4)}</span></div>
    <h1 tabindex="-1" style="margin-top:18px;font-size:36px">Regardez vos e‑mails</h1>
    <p class="muted" style="margin-top:10px">Un lien et un code sont partis vers <b style="color:var(--navy)">${esc(maskMail(S.email))}</b>.</p>
    <fieldset style="border:0;padding:0;margin:24px 0 0"><legend class="b">Tapez le code reçu</legend>
    <div class="otp" style="margin-top:10px" data-otp>${[0, 1, 2, 3, 4, 5].map(i => `<input inputmode="numeric" pattern="[0-9]*" maxlength="1" aria-label="Chiffre ${i + 1}" ${i === 0 ? 'autocomplete="one-time-code"' : ''}>`).join('')}</div></fieldset>
    <div class="row g10" style="margin-top:16px;align-items:flex-start;padding:14px;border-radius:14px;background:var(--cream)">${ic('info', 20, 2.2, 'style="flex:none;margin-top:2px;color:var(--muted)"')}<p class="small" style="color:var(--ink2)">Appli installée ? Tapez le code ici : vous restez dans l'appli, sans repasser par le navigateur.</p></div>
    <div class="grow"></div>
    <div class="col" style="align-items:center;gap:2px;margin-top:20px">
      <p class="small muted">Code valable 15 minutes</p>
      <button class="btn ghost" data-act="resend" id="resend" style="width:auto">Renvoyer le code</button>
      <a href="#email" class="b small" style="min-height:44px;display:flex;align-items:center">Changer d'adresse e-mail</a>
      <p class="demo">Prototype : n'importe quel code à 6 chiffres fonctionne.</p>
    </div>
  </div>`;
}
function vStructure() {
  const sid = (S.pending && S.pending.structure) || 'bouillon';
  const o = BYID[sid] || O[0];
  const invited = S.pending && S.pending.invited;
  const team = people(o);
  const inviter = inviterOf(sid);
  const free = teamOf(sid).filter(m => m.st !== 'on' && m.n !== inviter);
  const nm = (S.pending && S.pending.name) || (invited ? null : (sid === 'bouillon' ? 'Estelle Demangeat' : team[0] || 'Résident·e'));
  const via = S.pending && S.pending.via === 'mail' ? 'Connecté·e par e-mail' : 'Connecté·e avec Slack';
  return `<div class="scr pad col">
    <div class="prog" aria-label="Étape 1 sur 2"><i class="on"></i><i></i></div>
    <div class="row g12" style="margin-top:24px"><span class="av" style="width:48px;height:48px;background:var(--orange)">${nm ? esc(initials(nm)) : ic('user', 22)}</span><div><p class="small muted">${via}</p><p class="b">${nm ? esc(nm) : 'Choisissez votre nom ci-dessous'}</p></div></div>
    ${invited ? `<p class="badge st-rev" style="margin-top:20px;width:fit-content">${ic('users', 15, 2.6)}Invitation de ${esc(inviterOf(sid))}</p>` : ''}
    <h1 tabindex="-1" style="margin-top:${invited ? 12 : 22}px;font-size:34px">${invited ? `Bienvenue chez ${esc(o.name)}` : `Bienvenue, ${esc(firstName(nm))}. C'est bien votre structure ?`}</h1>
    <p class="muted" style="margin-top:10px">${invited ? 'Votre lien vous relie directement à la structure. Il reste à dire qui vous êtes.' : 'Votre adresse figure dans la liste des résident·e·s tenue par Intermède.'}</p>
    ${invited && free.length ? `<fieldset style="border:0;padding:0;margin:18px 0 0" class="col g8"><legend class="b" style="margin-bottom:8px">Qui êtes-vous ?</legend>${free.map(m => `<button class="row g12" data-act="whoami" data-n="${esc(m.n)}" aria-pressed="${m.n === nm}" style="min-height:52px;padding:0 14px;border-radius:14px;cursor:pointer;text-align:left;border:${m.n === nm ? '2px solid var(--navy)' : '1.5px solid var(--line2)'};background:${m.n === nm ? 'var(--paper)' : '#fff'}"><span class="av" style="width:34px;height:34px;font-size:12px">${esc(initials(m.n))}</span><span class="grow b">${esc(m.n)}</span>${m.n === nm ? ic('check', 20, 2.8) : ''}</button>`).join('')}<button class="btn ghost sm" data-act="whoadd" style="align-self:flex-start;color:var(--rust);padding-left:0">Je ne suis pas dans la liste</button></fieldset>` : ''}
    <div class="col g14" style="margin-top:20px;border:1.5px solid var(--line);border-radius:18px;padding:16px">
      <div class="row g14">${logo(o, 56, 14)}<div><p class="disp" style="font-size:22px;text-transform:none;letter-spacing:.01em">${esc(o.name)}</p><p class="small muted">${esc(o.catLabel)} · ${esc(FL_SHORT[o.floor] || '')}</p></div></div>
      <div class="row g8" style="padding:10px 12px;border-radius:12px;background:var(--cream)"><span style="width:10px;height:10px;border-radius:50%;border:2px solid var(--muted);flex:none"></span><p class="small" style="color:var(--ink2)"><b style="color:var(--navy)">Fiche importée.</b> Reprise du tableur d'Intermède, pas encore confirmée par l'équipe.</p></div>
      ${team.length ? `<div class="row g8"><div class="row">${team.slice(0, 4).map((p, i) => `<span class="av" style="width:30px;height:30px;font-size:11px;border:2px solid #fff;${i ? 'margin-left:-8px' : ''}">${esc(initials(p))}</span>`).join('')}</div><p class="small muted">${team.length > 1 ? team.length + ' personnes dans l\'équipe' : esc(team[0])}</p></div>` : ''}
    </div>
    <div class="grow" style="min-height:20px"></div>
    <div class="col g10">
      <button class="btn" data-act="claim" data-id="${esc(o.id)}" data-nm="${esc(nm || '')}" ${nm ? '' : 'disabled'}>${invited ? `Rejoindre ${esc(o.name)}` : 'Oui, c\'est ma structure'}</button>
      ${invited ? '' : '<a class="btn out" href="#choisir" style="min-height:52px;font-size:16px">Non, je suis dans une autre structure</a>'}
      <p class="xs muted" style="text-align:center">Vous pourrez confirmer la fiche plus tard, en 5 minutes, ou laisser une ou un collègue s'en charger.</p>
    </div>
  </div>`;
}
function vRejoindre(id) {
  const o = BYID[id]; if (!o) return vConnexion();
  return `<div class="scr" style="background:var(--cream)">
  <div style="position:relative;background:var(--green);overflow:hidden;padding:calc(env(safe-area-inset-top) + 40px) 24px 40px">
    ${burst(260, '#FA643C', 'position:absolute;right:-80px;top:-40px')}
    ${zz(110, '#0B3049', 'position:absolute;left:24px;bottom:18px')}
    <div style="position:relative;width:96px;height:96px;border-radius:50%;background:var(--cream);display:flex;align-items:center;justify-content:center"><img src="brand/logo.png" alt="So Watt !" style="width:78px"></div>
    <p class="b" style="position:relative;margin-top:20px;max-width:62%">${esc(inviterOf(id))} vous invite</p>
    <h1 tabindex="-1" style="position:relative;margin-top:6px;font-size:40px">Rejoignez ${esc(o.name)} sur l'appli</h1>
  </div>
  <div class="grow col pad g16" style="padding-top:20px">
    <div class="card row g14">${logo(o, 52, 14)}<div><p class="b">${esc(o.name)}</p><p class="small muted">${esc(o.catLabel)} · ${esc(FL_SHORT[o.floor] || '')}</p></div></div>
    <p class="small" style="color:var(--ink2)">Ce lien vous relie directement à la structure : pas besoin de la chercher ni d'attendre Intermède.</p>
    <div class="grow"></div>
    <div class="col g12">
      <button class="btn" data-act="joinslack" data-id="${esc(id)}">${ic('hash')}Continuer avec Slack</button>
      <button class="btn out" data-act="joinmail" data-id="${esc(id)}">${ic('mail')}Recevoir un lien par e-mail</button>
      <p class="demo">Lien valable 14 jours, réservé à cette structure.</p>
    </div>
  </div></div>`;
}
function vChoisir() {
  return `<div class="scr pad col g14">
    ${backBtn('structure')}
    <h1 tabindex="-1">Votre structure</h1>
    <p class="small muted">Si votre e-mail ne correspond pas, Intermède confirme votre arrivée.</p>
    <label class="search">${ic('search', 20, 2.4, 'style="color:var(--muted)"')}<input data-in="pick" placeholder="Nom de la structure" aria-label="Rechercher votre structure" autocomplete="off"></label>
    <div class="list" id="res">${pickList('')}</div>
  </div>`;
}
function pickList(q) {
  const n = norm(q);
  return O.filter(o => !n || norm(o.name + ' ' + (o.people || '')).includes(n)).map(o => `<a class="it" href="#structure" data-act="pick" data-id="${esc(o.id)}">${logo(o, 40, 10)}<div class="grow"><p class="b">${esc(o.name)}</p><p class="small muted">${esc(o.catLabel)}</p></div>${ic('chev', 20, 2.2, 'style="color:var(--muted)"')}</a>`).join('');
}
/* ---------- onboarding : pourquoi cette démarche ---------- */
function vPourquoi() {
  const to = S.whyTo || 'connexion';
  const inv = to.startsWith('rejoindre-') ? BYID[to.slice(10)] : null;
  const logged = !!S.user;
  const slide = (bg, art, body) => `<section aria-roledescription="diapositive"><div style="position:relative;flex:none;height:min(30vh,250px);background:${bg};overflow:hidden;padding-top:env(safe-area-inset-top)">${art}</div><div class="col g14 pad" style="padding-top:22px">${body}</div></section>`;
  const why = (icn, col, bg, t, d) => `<div class="why"><span style="background:${bg};color:${col}">${ic(icn, 20, 2.4)}</span><div><p class="b">${t}</p><p class="small" style="color:var(--ink2);margin-top:2px">${d}</p></div></div>`;
  const s1 = slide('var(--orange)', `${burst(280, '#4AAA83', 'position:absolute;right:-70px;top:30px')}${zz(110, '#0B3049', 'position:absolute;left:24px;bottom:22px')}<div style="position:absolute;left:24px;top:calc(env(safe-area-inset-top) + 34px);display:flex;align-items:flex-end;gap:2px"><span class="disp" style="font-size:96px;line-height:.8;color:var(--navy)">100</span></div><p class="disp" style="position:absolute;left:26px;top:calc(env(safe-area-inset-top) + 126px);font-size:22px;color:var(--navy);transform:rotate(-3deg)">structures,<br>un seul lieu</p>`,
    `<p class="small b" style="color:var(--rust)">${inv ? esc(inviterOf(inv.id)) + ' vous invite · ' : ''}Bienvenue au So Watt</p>
     <h1 tabindex="-1" style="font-size:32px">Un tiers-lieu, ça se fait ensemble</h1>
     <p style="color:var(--ink2)">Ni tout à fait un bureau, ni tout à fait chez soi : un lieu où artistes, artisans, associations et entreprises partagent bien plus que des murs. Des savoir-faire, des coups de main, des idées, des projets.</p>
     <p style="color:var(--ink2)">Cette appli est l'outil de ce collectif : se trouver, s'entraider, faire vivre le lieu.</p>`);
  const s2 = slide('var(--green)', `${burst(240, '#FA643C', 'position:absolute;left:-60px;top:20px')}<div style="position:absolute;right:24px;top:calc(env(safe-area-inset-top) + 60px);display:flex;flex-direction:column;gap:8px;width:58%">${['Annuaire', 'Projets', 'Salles', 'Signalements'].map((t, i) => `<span style="background:var(--cream);color:var(--navy);border-radius:14px;padding:10px 14px;font-weight:800;font-size:14px;transform:rotate(${[-2, 1.5, -1, 2][i]}deg);box-shadow:0 3px 10px rgba(11,48,73,.15)">${t}</span>`).join('')}</div>`,
    `<p class="small b" style="color:var(--rust)">Ce qu'on y fait</p>
     <h1 tabindex="-1" style="font-size:32px">Se trouver, s'associer, prendre soin du lieu</h1>
     <div class="col g12">${why('users', 'var(--okt)', 'var(--oksoft)', 'Trouver qui fait quoi', 'Une structure, une personne, un savoir-faire, et où la trouver dans le bâtiment.')}
     ${why('link', 'var(--navy)', '#DCE4EA', 'Lancer ou rejoindre un projet', 'Une sortie entre midi et deux, un groupe de travail, un coup de main entre voisins.')}
     ${why('cal', 'var(--rust)', 'var(--osoft)', 'Faire vivre le lieu au quotidien', 'Réserver une salle, signaler un souci, gérer son badge.')}</div>`);
  const s3 = slide('var(--navy)', `${burst(220, '#FA643C', 'position:absolute;right:-50px;top:-30px')}${zz(110, '#4AAA83', 'position:absolute;left:24px;bottom:24px')}<div style="position:absolute;left:24px;top:calc(env(safe-area-inset-top) + 40px);width:88px;height:88px;border-radius:24px;background:var(--cream);display:flex;align-items:center;justify-content:center;color:var(--navy)">${ic('check', 44, 3)}</div>`,
    `<p class="small b" style="color:var(--rust)">Ce qu'on vous demande</p>
     <h1 tabindex="-1" style="font-size:32px">Votre fiche, votre place dans le collectif</h1>
     <p style="color:var(--ink2)">C'est par elle que les autres découvrent ce que vous faites et pensent à vous pour un projet. On l'a préremplie avec le tableur d'Intermède : 5 minutes suffisent pour la rendre juste.</p>
     <ol class="col g10" style="list-style:none;padding:0;margin:0">${['Vous relisez la fiche de votre structure', 'Vous reliez vos collègues avec un lien', 'Intermède relit, la fiche passe en couleur'].map((t, i) => `<li class="row g12"><span style="width:28px;height:28px;flex:none;border-radius:50%;background:var(--navy);color:#fff;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center">${i + 1}</span><p style="font-size:15px">${t}</p></li>`).join('')}</ol>`);
  const s4 = slide('var(--cream)', `${burst(200, '#4AAA83', 'position:absolute;left:calc(50% - 100px);top:calc(env(safe-area-inset-top) + 20px)')}<div style="position:absolute;left:calc(50% - 34px);top:calc(env(safe-area-inset-top) + 86px);color:var(--navy)">${ic('lock', 68, 2.4)}</div>`,
    `<p class="small b" style="color:var(--rust)">Vos informations</p>
     <h1 tabindex="-1" style="font-size:32px">Entre résident·e·s, et c'est vous qui choisissez</h1>
     <div class="col g12">${why('lock', 'var(--navy)', 'var(--cream)', 'Réservée aux résident·e·s', 'On entre avec le Slack du So Watt ou l\'e-mail donné à Intermède. Pas de store, pas de public.')}
     ${why('eye', 'var(--okt)', 'var(--oksoft)', 'Vous décidez de ce qui s\'affiche', 'Photo, e-mail, téléphone : chacun s\'active ou se masque, à tout moment.')}
     ${why('globe', 'var(--rust)', 'var(--osoft)', 'La carte publique reste sobre', 'Nom et activité seulement, jamais vos contacts.')}</div>
     <p class="xs muted">Quand vous quittez le lieu, votre accès se ferme. Une question : Marie ou Zoé, chez Intermède.</p>`);
  const n = 4, end = logged ? 'Revenir à l\'appli' : inv ? `Rejoindre ${inv.name}` : 'Me connecter';
  return `<div class="scr" style="background:#fff;flex:none;height:100dvh;min-height:0;overflow:hidden;position:relative">
    <button class="btn ghost sm" data-act="whyskip" style="position:absolute;right:12px;top:calc(env(safe-area-inset-top) + 10px);z-index:3;width:auto;color:var(--navy);background:rgba(255,255,255,.85)">${logged ? 'Fermer' : 'Passer'}</button>
    <div class="ob" id="ob" aria-label="Pourquoi cette appli, ${n} écrans">${s1}${s2}${s3}${s4}</div>
    <div class="col g14" style="flex:none;padding:12px 20px calc(env(safe-area-inset-bottom) + 16px);border-top:1px solid var(--line)">
      <div class="obd" id="obd" aria-hidden="true">${[...Array(n)].map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
      <button class="btn" data-act="whynext" id="obn" data-end="${esc(end)}">Suivant</button>
    </div></div>`;
}
function obSync() {
  const ob = document.getElementById('ob'); if (!ob) return;
  const i = Math.round(ob.scrollLeft / ob.clientWidth), n = ob.children.length;
  document.querySelectorAll('#obd i').forEach((d, k) => d.classList.toggle('on', k === i));
  const b = document.getElementById('obn'); b.textContent = i >= n - 1 ? b.dataset.end : 'Suivant';
  [...ob.children].forEach((sec, k) => sec.setAttribute('aria-hidden', k !== i));
}
const whyDone = () => { S.seenWhy = true; const to = S.whyTo || 'connexion'; delete S.whyTo; save(); go(S.user ? 'moi' : to); };

/* ---------- badges ---------- */
const BST = { none: ['Pas de badge', 'var(--muted)'], ask: ['Demande envoyée', 'var(--rust)'], on: ['Actif', 'var(--okt)'], lost: ['Déclaré perdu · désactivé', 'var(--rust)'], ret: ['À rendre à Intermède', 'var(--rust)'] };
const myBadge = () => { S.badge = S.badge || { st: 'none' }; return S.badge; };
const badgeOfMember = m => (S.user && m.n === S.user.name) ? myBadge().st : m.b || (m.st === 'on' || m.st === 'inv' ? (hash(m.n) % 5 ? 'on' : 'none') : 'none');
function badgeCard() {
  const b = myBadge(), s = BST[b.st];
  const act = b.st === 'none' ? `<button class="btn sm" data-act="bask">Demander un badge</button>`
    : b.st === 'ask' ? `<p class="xs muted">Intermède vous prévient quand il est prêt, à retirer à l'accueil.</p>`
    : b.st === 'on' ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn out sm" style="width:100%" data-act="blost">Perdu ou volé</button><button class="btn ghost sm" style="width:100%" data-act="bret">Je pars du lieu</button></div>`
    : b.st === 'lost' ? `<button class="btn sm" data-act="bask" data-r="Remplacement">Demander un remplacement</button>`
    : `<p class="xs muted">Déposez-le à Intermède (RDC) ou dans la boîte du hall.</p>`;
  return `<section class="card col g12" style="padding:16px"><div class="row g12"><span class="logo" style="width:44px;height:44px;background:${b.st === 'on' ? 'var(--navy)' : 'var(--cream)'};color:${b.st === 'on' ? '#fff' : 'var(--navy)'}">${ic('badge', 22)}</span><div class="grow"><p class="b">Mon badge</p><p class="xs" style="color:${s[1]};font-weight:700">${s[0]}${b.num ? ' · n° ' + esc(b.num) : ''}</p></div></div>${act}
    <p class="xs muted">L'appli gère les demandes. Ouvrir les portes avec le téléphone dépend du système de contrôle d'accès : à l'étude avec Intermède.</p></section>`;
}
function badgeAskSheet(r) {
  sheet(`<form class="col g14" data-form="bask"><h2>Demander un badge</h2>
    <div class="chips" style="margin:0;padding:0;flex-wrap:wrap" role="group" aria-label="Motif">${['Arrivée', 'Remplacement', 'Badge supplémentaire'].map(c => `<button type="button" class="chip" data-act="chip1" aria-pressed="${c === (r || 'Arrivée')}">${c}</button>`).join('')}</div>
    <div class="field"><label for="bm">Précision (facultatif)</label><input id="bm" placeholder="Horaires particuliers, accès week-end…"></div>
    <p class="xs muted">Intermède reçoit la demande avec votre nom et votre structure. Pas besoin d'écrire un mail.</p>
    <button class="btn" type="submit">Envoyer à Intermède</button><button type="button" class="btn ghost" data-act="close">Annuler</button></form>`);
}

function vInstaller() {
  const ios = S.os ? S.os === 'ios' : /iPhone|iPad|iPod/.test(navigator.userAgent) || !/Android/.test(navigator.userAgent);
  const steps = ios
    ? [`Touchez ${ic('share', 18, 2.4, 'style="vertical-align:-3px" role="img" aria-label="Partager"')} <b>Partager</b> en bas de Safari`, 'Choisissez <b>Sur l\'écran d\'accueil</b>', 'Touchez <b>Ajouter</b>, en haut à droite']
    : [`Touchez ${ic('dots', 18, 2.4, 'style="vertical-align:-3px"')} le menu de Chrome`, 'Choisissez <b>Installer l\'application</b>', 'Confirmez avec <b>Installer</b>'];
  return `<div class="scr pad col">
    <div class="prog" aria-label="Étape 2 sur 2"><i class="on"></i><i class="on"></i></div>
    <div style="margin-top:22px;height:150px;border-radius:22px;background:var(--cream);display:flex;align-items:center;justify-content:center;gap:18px;position:relative;overflow:hidden">
      ${burst(150, '#4AAA83', 'position:absolute;left:calc(50% - 75px);top:0')}
      <span style="width:50px;height:50px;border-radius:13px;background:#E6DDD5;position:relative"></span>
      <span class="col" style="align-items:center;gap:6px;position:relative"><img src="brand/icon-180.png" alt="" style="width:68px;height:68px;border-radius:16px;box-shadow:0 6px 18px rgba(11,48,73,.18)"><span class="xs b">So Watt</span></span>
      <span style="width:50px;height:50px;border-radius:13px;background:#E6DDD5;position:relative"></span>
    </div>
    <h1 tabindex="-1" style="margin-top:22px;font-size:34px">Gardez le So Watt à portée de pouce</h1>
    <p class="muted" style="margin-top:8px">Une icône sur votre écran d'accueil, sans passer par un store.</p>
    <div role="group" aria-label="Téléphone" class="row" style="margin-top:16px;padding:4px;border-radius:12px;background:var(--cream)">
      <button aria-pressed="${ios}" data-act="os" data-os="ios" style="flex:1;height:44px;border:0;border-radius:9px;font-weight:800;cursor:pointer;background:${ios ? '#fff' : 'transparent'};color:${ios ? 'var(--navy)' : 'var(--muted)'}">iPhone</button>
      <button aria-pressed="${!ios}" data-act="os" data-os="and" style="flex:1;height:44px;border:0;border-radius:9px;font-weight:800;cursor:pointer;background:${!ios ? '#fff' : 'transparent'};color:${!ios ? 'var(--navy)' : 'var(--muted)'}">Android</button>
    </div>
    <ol class="col g12" style="margin:16px 0 0;padding:0;list-style:none">${steps.map((s, i) => `<li class="row g12"><span style="width:30px;height:30px;flex:none;border-radius:50%;background:var(--osoft);color:var(--rust);font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center">${i + 1}</span><p style="font-size:15px">${s}</p></li>`).join('')}</ol>
    ${ios ? `<div class="row g10" style="margin-top:16px;align-items:flex-start;padding:12px 14px;border-radius:14px;border:1.5px dashed var(--line2)">${ic('chat', 20, 2.2, 'style="flex:none;margin-top:1px;color:var(--rust)"')}<p class="small" style="color:var(--ink2)">Ouvert depuis Slack ? Touchez d'abord <b style="color:var(--navy)">•••</b> puis <b style="color:var(--navy)">Ouvrir dans Safari</b>.</p></div>` : ''}
    <div class="grow" style="min-height:20px"></div>
    <div class="col g4">
      ${installEvt ? '<button class="btn" data-act="install">Installer maintenant</button>' : '<a class="btn" href="#accueil">C\'est fait</a>'}
      <a class="btn ghost" href="#accueil">Plus tard</a>
    </div>
  </div>`;
}

/* ---------- écrans : au quotidien ---------- */
function upcomingEvents() {
  const out = [];
  O.forEach(o => (o.agenda || []).forEach(a => { if ((a.end || '') >= TODAY_ISO && /^\d{4}-\d{2}/.test(a.date || '') && !/en préparation/i.test(a.quoi || '')) out.push({ a, o }); }));
  return out.sort((x, y) => (x.a.date < y.a.date ? -1 : 1));
}
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
function evDate(a) {
  const parts = String(a.date || '').split('/'), p = parts[0].split('-').map(Number);
  if (!p[1]) return { big: String(p[0]), small: 'date à venir' };
  const mo = MOIS[p[1] - 1], yr = p[0] !== TODAY.getFullYear() ? ' ' + p[0] : '';
  if (!p[2]) return { big: mo.replace('.', ''), small: yr.trim() || 'ce mois-ci' };
  if (parts.length > 2) return { big: String(p[2]), small: mo + ' +' + (parts.length - 1) };
  return { big: parts[1] ? `${p[2]}–${+parts[1]}` : String(p[2]), small: mo + yr };
}
function evCard(a, o) {
  const d = evDate(a), home = !a.lieu || /so ?watt/i.test(a.lieu);
  const t = (a.quoi || '').replace(/\s+(\d{1,2}h\d{0,2})$/i, '');
  const hr = ((a.quoi || '').match(/(\d{1,2}h\d{0,2})$/i) || [])[1];
  return `<a href="#fiche-${esc(o.id)}" class="evc" title="${esc(a.quoi)}">
    <div class="evd"><span class="disp">${esc(d.big)}</span><span>${esc(d.small)}</span></div>
    <div class="evb"><p class="evt">${esc(t)}</p>
      <p class="evl">${ic(home ? 'building' : 'pin', 14, 2.4)}<span>${home ? 'Au So Watt' : esc(cap1(a.lieu))}${hr ? ' · ' + esc(hr) : ''}</span></p>
      <p class="evo">${logo(o, 22, 6)}<span>${esc(o.name)}</span></p></div></a>`;
}
function myBookings() { return S.bookings.filter(b => b.date >= TODAY_ISO).sort((a, b) => (a.date + a.slot < b.date + b.slot ? -1 : 1)); }
const roomById = id => C.find(c => c.id === id);
const roomNum = c => (c.id.match(/^s(\d+)/) || [])[1];
function vAccueil() {
  const u = S.user, o = me(), st = o ? statusOf(o) : 'imp';
  const ev = upcomingEvents(), bk = myBookings();
  const cta = !o ? '' : st === 'imp'
    ? `<a href="#confirmer" class="row g14" style="padding:16px;border-radius:18px;background:var(--navy);color:#fff;text-decoration:none">${logo(o, 48)}<div class="grow"><p class="b">Confirmez la fiche ${esc(o.name)}</p><p class="small" style="color:#CFC3B8">5 minutes · elle reste pâle sur la carte d'ici là</p></div>${ic('chev', 20, 2.4)}</a>`
    : st === 'rev'
      ? `<a href="#fiche-${esc(o.id)}" class="row g14 card" style="text-decoration:none;color:inherit;border:1.5px solid var(--osoft)">${logo(o, 48)}<div class="grow"><p class="b">Fiche envoyée à Intermède</p><p class="small muted">En relecture · réf. ${esc(S.fiche.ref || '')}</p></div></a>` : '';
  return `<div class="scr" style="background:var(--paper)"><div class="grow col pad g16">
    <div class="row" style="justify-content:space-between;align-items:flex-start">
      <div><p class="small muted">${esc(cap1(fmtLong(TODAY)))}</p><h1 tabindex="-1" style="margin-top:2px">Bonjour ${esc(u.first)}</h1>${zz(70, '#FA643C', 'margin-top:8px')}</div>
      <button class="ib w" data-act="bell" aria-label="Notifications" style="position:relative">${ic('bell')}<span style="position:absolute;top:10px;right:11px;width:9px;height:9px;border-radius:50%;background:var(--orange);border:2px solid #fff"></span></button>
    </div>
    <a href="#annuaire" class="search" style="background:#fff;border:1px solid var(--line);text-decoration:none;color:var(--muted)">${ic('search', 20, 2.4)}<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0">Structure, personne, savoir‑faire…</span></a>
    ${cta}
    ${o && teamOf(o.id).some(m => m.st === 'none' || m.st === 'pend') && (teamOf(o.id).find(m => m.n === u.name) || {}).ref ? `<a href="#equipe" class="card row g12" style="text-decoration:none;color:inherit">${ic('users', 22, 2.2, 'style="flex:none;color:var(--okt)"')}<div class="grow"><p class="b">${teamOf(o.id).some(m => m.st === 'pend') ? 'Une personne demande à rejoindre ' + esc(o.name) : 'Reliez votre équipe'}</p><p class="small muted">${teamOf(o.id).some(m => m.st === 'pend') ? esc(teamOf(o.id).find(m => m.st === 'pend').n) + ' · accepter ou refuser' : teamOf(o.id).filter(m => m.st === 'none').length + ' collègue' + (teamOf(o.id).filter(m => m.st === 'none').length > 1 ? 's' : '') + ' pas encore dans l\'appli'}</p></div>${ic('chev', 20)}</a>` : ''}
    ${myBadge().st === 'none' ? `<button data-act="bask" class="card row g12" style="border:1.5px dashed var(--line2);background:transparent;text-align:left;cursor:pointer;width:100%">${ic('badge', 22, 2.2, 'style="flex:none"')}<div class="grow"><p class="b">Pas encore de badge ?</p><p class="small muted">Demandez-le ici, Intermède le prépare</p></div>${ic('chev', 20)}</button>` : ''}
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
      <a href="#reserver" class="card col g10" style="text-decoration:none;color:inherit;min-height:98px"><span style="width:38px;height:38px;border-radius:10px;background:var(--osoft);display:flex;align-items:center;justify-content:center">${ic('cal', 20)}</span><span class="b">Réserver</span></a>
      <button data-act="signal" class="card col g10" style="border:0;text-align:left;cursor:pointer;min-height:98px"><span style="width:38px;height:38px;border-radius:10px;background:var(--oksoft);color:var(--okt);display:flex;align-items:center;justify-content:center">${ic('alert', 20)}</span><span class="b">Signaler</span></button>
    </div>
    ${(() => { const os = SG().filter(x => (x.mine || S.sgAlso[x.id]) && sgOpen(x)); return os.length ? `<section class="col g10"><div class="row" style="justify-content:space-between;align-items:baseline"><h2>Mes signalements</h2><a href="#signalements" class="b small" style="min-height:44px;display:flex;align-items:center;padding-left:8px">Tout voir</a></div>${os.slice(0, 2).map(sgCard).join('')}</section>` : ''; })()}
    ${(() => { const ps = PJ().filter(p => !isMine(p)).slice(0, 2); return `<section class="col g10"><div class="row" style="justify-content:space-between;align-items:baseline"><h2>Projets du moment</h2><a href="#projets" class="b small" style="min-height:44px;display:flex;align-items:center;padding-left:8px">Tout voir</a></div>${ps.map(p => projCard(p, true)).join('')}<button class="card row g12" data-act="pnew" style="border:1.5px dashed var(--line2);background:transparent;cursor:pointer;width:100%;text-align:left">${ic('plus', 22, 2.6, 'style="flex:none"')}<div class="grow"><p class="b">Lancer un projet</p><p class="small muted">Une sortie, un groupe de travail, un coup de main</p></div></button></section>`; })()}
    <section class="col g10"><h2>Mes réservations</h2>
      ${bk.length ? bk.slice(0, 3).map(b => { const c = roomById(b.room), d = fromIso(b.date), sl = SLOTS.find(s => s[0] === b.slot); return `<div class="card row g14"><div style="width:52px;flex:none;text-align:center;padding:6px 0;border-radius:12px;background:var(--cream)"><p class="xs b" style="color:var(--rust);text-transform:uppercase">${esc(d.toLocaleDateString('fr-FR', { weekday: 'short' }))}</p><p class="disp" style="font-size:22px">${d.getDate()}</p></div><div class="grow"><p class="b">${esc(c ? c.name : b.room)} · ${esc(FL_SHORT[c && c.floor] || '')}</p><p class="small muted">${esc(sl[1])}, ${esc(sl[2])}${b.ext ? ' · public extérieur' : ''}</p></div><button class="ib" data-act="unbook" data-k="${esc(b.k)}" aria-label="Annuler cette réservation">${ic('x', 20)}</button></div>`; }).join('')
      : `<a href="#reserver" class="card row g12" style="text-decoration:none;color:inherit;border:1.5px dashed var(--line2);background:transparent"><span class="muted">${ic('plus')}</span><p>Aucune réservation à venir. <b>Réserver une salle</b></p></a>`}
    </section>
    <section class="col g10"><div class="row" style="justify-content:space-between;align-items:baseline;gap:12px"><h2>À venir chez les résident·e·s</h2>${ev.length > 1 ? `<a href="#agenda" class="b small" style="min-height:44px;display:flex;align-items:center;white-space:nowrap;padding-left:8px">Tout voir (${ev.length})</a>` : ''}</div>
      ${ev.length ? `<ul class="evs">${ev.map(({ a, o }) => `<li>${evCard(a, o)}</li>`).join('')}</ul>` : '<p class="muted small">Rien d\'annoncé pour l\'instant.</p>'}
    </section>
  </div>${tabs('accueil')}</div>`;
}
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
let F = { q: '', cats: [], fl: '' };
function vAnnuaire() {
  return `<div class="scr"><div class="pad col g12" style="border-bottom:1px solid var(--line);padding-bottom:12px">
    <div class="row" style="justify-content:space-between;align-items:baseline"><h1 tabindex="-1">Annuaire</h1><p class="small muted" id="cnt"></p></div>
    <label class="search">${ic('search', 20, 2.4, 'style="color:var(--muted)"')}<input data-in="q" value="${esc(F.q)}" placeholder="Nom, métier, personne…" aria-label="Rechercher dans l'annuaire" autocomplete="off" type="search"></label>
    <div class="chips" id="fcats" role="group" aria-label="Catégories, plusieurs choix possibles">${[['', 'Toutes']].concat(CATS).map(([k, l]) => `<button class="chip" data-act="fcat" data-k="${k}" aria-pressed="${k ? F.cats.includes(k) : !F.cats.length}">${k && F.cats.includes(k) ? ic('check', 14, 3, 'style="margin:-2px 4px 0 -4px;vertical-align:middle"') : ''}${l}</button>`).join('')}</div>
    <div id="fsel" aria-live="polite">${fSel()}</div>
    <div class="chips" id="ffls" role="group" aria-label="Étage">${[['', 'Tous les étages'], ['RDC', 'RDC'], ['R1', '1er'], ['R2', '2e'], ['R3', '3e'], ['X', 'Ailleurs']].map(([k, l]) => `<button class="chip" data-act="ffl" data-k="${k}" aria-pressed="${F.fl === k}" style="font-size:13px">${l}</button>`).join('')}</div>
  </div>
  <div class="grow" style="padding:0 20px"><div class="list" id="res"></div><p class="demo" style="padding:14px 0">Statuts de démonstration. En vrai, chaque structure confirme sa fiche.</p></div>
  ${tabs('annuaire')}</div>`;
}
function fSel() {
  if (!F.cats.length) return '';
  return `<div class="row g8" style="flex-wrap:wrap;align-items:center">${F.cats.map(k => { const l = (CATS.find(c => c[0] === k) || [k, k])[1]; return `<button class="chip" data-act="fcat" data-k="${esc(k)}" aria-pressed="true" aria-label="Retirer ${esc(l)}" style="height:36px;font-size:13px;background:var(--navy);color:#fff;border-color:var(--navy)">${esc(l)} ${ic('x', 14, 3, 'style="margin:-2px -4px 0 4px;vertical-align:middle"')}</button>`; }).join('')}<button class="btn ghost sm" data-act="fcatclear" style="width:auto;min-height:36px;padding:0 6px;color:var(--rust)">Tout effacer</button></div>`;
}
function annRefresh() {
  const fc = document.getElementById('fcats');
  if (fc) fc.querySelectorAll('.chip').forEach(b => { const k = b.dataset.k, on = k ? F.cats.includes(k) : !F.cats.length; b.setAttribute('aria-pressed', on); const l = (CATS.find(c => c[0] === k) || ['', 'Toutes'])[1]; b.innerHTML = (k && on ? ic('check', 14, 3, 'style="margin:-2px 4px 0 -4px;vertical-align:middle"') : '') + esc(l); });
  const ff = document.getElementById('ffls'); if (ff) ff.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === F.fl));
  const fs = document.getElementById('fsel'); if (fs) { fs.innerHTML = fSel(); frTypo(fs); }
  const r = document.getElementById('res'); if (r) r.innerHTML = annList();
}
function annList() {
  const n = norm(F.q);
  const r = O.filter(o => (!F.cats.length || F.cats.includes(o.cat)) && (!F.fl || (F.fl === 'X' ? !['RDC', 'R1', 'R2', 'R3'].includes(o.floor) : o.floor === F.fl))
    && (!n || norm([o.name, o.people, o.desc, o.offre, (o.themes || []).join(' '), o.catLabel].join(' ')).includes(n)));
  const c = document.getElementById('cnt'); if (c) c.textContent = r.length + (r.length > 1 ? ' structures' : ' structure');
  return r.length ? r.map(o => { const st = STL[statusOf(o)]; const mine = S.user && o.id === S.user.structure; return `<a class="it" href="#fiche-${esc(o.id)}">${logo(o)}<div class="grow"><p class="b">${esc(o.name)}</p><p class="small muted">${esc(o.catLabel)} <span style="white-space:nowrap">· ${esc(FL_SHORT[o.floor] || '')}</span>${mine ? ' · <b style="color:var(--navy)">votre structure</b>' : ''}</p></div><span class="st" style="color:${st[2]}">${st[0]}</span></a>`; }).join('')
    : `<div class="col g10" style="padding:40px 0;align-items:center;text-align:center"><p class="b">Aucune structure ne correspond</p><p class="small muted">Essayez un métier : céramique, vidéo, comptabilité…</p><button class="btn out sm" data-act="freset">Effacer la recherche</button></div>`;
}
function vFiche(id) {
  const o = BYID[id]; if (!o) return vAnnuaire();
  const st = statusOf(o), sl = STL[st], team = people(o), mine = S.user && o.id === S.user.structure;
  const ev = (o.agenda || []).filter(a => (a.end || '') >= TODAY_ISO);
  const desc = mine && S.fiche && S.fiche.edits && S.fiche.edits.desc ? S.fiche.edits.desc : o.desc;
  const themes = mine && S.fiche && S.fiche.edits ? S.fiche.edits.themes : o.themes || [];
  const pubs = mine && S.fiche && S.fiche.edits ? S.fiche.edits.publics : o.publics || [];
  return `<div class="scr"><div style="position:relative;height:150px;flex:none;background:var(--navy);overflow:hidden">
    ${burst(220, '#4AAA83', 'position:absolute;right:-50px;top:-40px')}${zz(96, '#FA643C', 'position:absolute;left:124px;bottom:20px')}
    <button class="ib w" data-act="back" aria-label="Retour" style="position:absolute;left:14px;top:calc(env(safe-area-inset-top) + 14px)">${ic('back', 22, 2.4)}</button>
  </div>
  <div class="grow col g16" style="padding:0 20px 24px;margin-top:-44px;position:relative">
    <div style="border:4px solid #fff;border-radius:24px;width:fit-content;background:#fff;box-shadow:0 4px 14px rgba(11,48,73,.16)">${logo(o, 84, 20)}</div>
    <div class="col g8"><h1 tabindex="-1" style="font-size:32px">${esc(o.name)}</h1><p class="muted" style="font-size:15px">${esc(o.catLabel)} · ${esc(floorTxt(o))}</p><span class="badge ${sl[1]}" style="width:fit-content">${st === 'ok' ? ic('check', 15, 2.8) : ''}${sl[0]}</span></div>
    ${mine && st === 'imp' ? '<a class="btn" href="#confirmer">Confirmer ma fiche</a>' : ''}
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">
      <button data-act="slackdm" class="col g4" style="align-items:center;justify-content:center;height:72px;border-radius:16px;border:0;background:var(--navy);color:#fff;font-weight:800;font-size:13px;cursor:pointer">${ic('chat')}Slack</button>
      ${o.website ? `<a href="${esc(o.website)}" target="_blank" rel="noopener" class="col g4" style="align-items:center;justify-content:center;height:72px;border-radius:16px;background:var(--cream);color:var(--navy);text-decoration:none;font-weight:800;font-size:13px">${ic('globe')}Site</a>` : `<button data-act="mailinfo" class="col g4" style="align-items:center;justify-content:center;height:72px;border-radius:16px;border:0;background:var(--cream);font-weight:800;font-size:13px;cursor:pointer">${ic('mail')}E-mail</button>`}
      <a href="#lieu-${esc(o.id)}" class="col g4" style="align-items:center;justify-content:center;height:72px;border-radius:16px;background:var(--cream);color:var(--navy);text-decoration:none;font-weight:800;font-size:13px">${ic('pin')}Dans le lieu</a>
    </div>
    ${o.offre ? `<section class="col g8"><h2>Ce qu'ils proposent</h2><p style="color:var(--ink2)">${esc(o.offre)}</p></section>` : ''}
    ${desc ? `<section class="col g8"><h2>${o.offre ? 'En quelques mots' : 'Ce qu\'ils font'}</h2><p style="color:var(--ink2)">${esc(desc)}</p></section>` : ''}
    ${(() => { const cs = (S.conn || []).filter(c => c.st === 'ok' && (c.a === o.id || c.b === o.id)); return cs.length ? `<section class="col g10"><h2>Travaille avec</h2><div class="list">${cs.map(c => { const x = BYID[c.a === o.id ? c.b : c.a]; return x ? `<a href="#fiche-${esc(x.id)}" class="it">${logo(x, 40, 10)}<div class="grow"><p class="b">${esc(x.name)}</p><p class="xs muted">${esc(c.kind)}${c.txt ? ' · ' + esc(c.txt) : ''}</p></div></a>` : ''; }).join('')}</div></section>` : ''; })()}
    ${team.length ? `<section class="col g10"><div class="row" style="justify-content:space-between"><h2>L'équipe</h2>${mine ? '<a href="#equipe" class="b small" style="min-height:44px;display:flex;align-items:center;padding:0 8px">Gérer</a>' : ''}</div>${(mine ? teamOf(o.id).filter(m => m.st !== 'pend').map(m => m.n) : team).map(p => { const m = mine && teamOf(o.id).find(x => x.n === p); return `<div class="row g12"><span class="av">${esc(initials(p))}</span><div><p class="b">${esc(p)}</p>${m ? `<p class="xs" style="color:${ST_M[m.st][1]};font-weight:700">${ST_M[m.st][0]}</p>` : ''}</div></div>`; }).join('')}<p class="xs muted">Les photos s'affichent avec l'accord de chaque personne.</p></section>` : ''}
    ${[['Thèmes', themes], ['Publics', pubs]].filter(x => x[1].length).map(([l, arr]) => `<div class="col g8"><p class="xs b muted">${l}</p><div class="row g8" style="flex-wrap:wrap">${arr.map(t => `<span style="padding:6px 12px;border-radius:16px;border:1.5px solid var(--line2);font-size:13px;font-weight:700">${esc(t)}</span>`).join('')}</div></div>`).join('')}
    ${ev.length ? `<section class="col g8"><h2>À venir</h2><ul class="col g8" style="list-style:none;margin:0;padding:0">${ev.map(a => `<li>${evCard(a, o).replace('class="evc"', 'class="evc full"')}</li>`).join('')}</ul></section>` : ''}
    <div class="row g10" style="padding:12px 14px;border-radius:14px;background:var(--paper)">${ic('lock', 20, 2.2, 'style="flex:none;color:var(--muted)"')}<p class="xs" style="color:var(--ink2)">Mail et téléphone visibles des résident·e·s seulement, jamais sur la carte publique.</p></div>
  </div></div>`;
}

/* ---------- agenda ---------- */
function vAgenda() {
  const ev = upcomingEvents(), byMonth = {};
  ev.forEach(x => { const p = x.a.date.split('-').map(Number), k = new Date(p[0], p[1] - 1, 1).toLocaleDateString('fr-FR', { month: 'long' }) + (p[0] !== TODAY.getFullYear() ? ' ' + p[0] : ''); (byMonth[k] = byMonth[k] || []).push(x); });
  return `<div class="scr" style="background:var(--paper)"><div class="grow col pad g16">
    <div class="row g4">${backBtn('accueil')}</div>
    <div><h1 tabindex="-1">À venir chez les résident·e·s</h1><p class="small muted" style="margin-top:6px">Ateliers, formations, spectacles : ce que les structures du lieu ont annoncé.</p></div>
    ${ev.length ? Object.entries(byMonth).map(([m, xs]) => `<section class="col g8"><h2>${esc(cap1(m))}</h2><ul class="col g8" style="list-style:none;margin:0;padding:0">${xs.map(({ a, o }) => `<li>${evCard(a, o).replace('class="evc"', 'class="evc full"')}</li>`).join('')}</ul></section>`).join('')
      : `<div class="col g10" style="align-items:center;text-align:center;padding:40px 0">${burst(72, '#4AAA83', '')}<p class="b">Rien d'annoncé pour l'instant</p></div>`}
    <p class="xs muted">Votre structure organise quelque chose ? Ajoutez-le à votre fiche ou dites-le à Intermède.</p>
  </div>${tabs('accueil')}</div>`;
}

/* ---------- le lieu ---------- */
let L = { fl: 'R1', z: 1.6, sel: null };
function vLieu(id) {
  if (id) { const o = BYID[id] || C.find(c => c.id === id); if (o) { L.sel = id; if (['RDC', 'R1', 'R2', 'R3'].includes(o.floor)) L.fl = o.floor; L.z = 2; } }
  const sel = L.sel && (BYID[L.sel] || C.find(c => c.id === L.sel));
  return `<div class="scr" style="background:var(--cream)"><div class="pad col g12" style="padding-bottom:10px">
    <div class="row" style="justify-content:space-between"><h1 tabindex="-1">Le lieu</h1><a class="btn out sm" href="https://baptiste-segard.github.io/sowatt-map/" target="_blank" rel="noopener" style="min-height:44px">Vue 3D</a></div>
    <div style="position:relative"><label class="search" style="background:#fff">${ic('search', 20, 2.4, 'style="color:var(--muted)"')}<input data-in="lq" placeholder="Structure, salle, WC…" aria-label="Chercher dans le lieu" autocomplete="off" type="search"></label><div id="lres" class="card col" style="position:absolute;left:0;right:0;top:56px;z-index:6;padding:4px 14px;box-shadow:0 8px 24px rgba(11,48,73,.15);display:none"></div></div>
    <div role="group" aria-label="Étage" class="row" style="padding:4px;border-radius:14px;background:#fff">${FLOORS.map(([k, l]) => `<button aria-pressed="${L.fl === k}" data-act="lfl" data-k="${k}" style="flex:1;height:44px;border:0;border-radius:10px;font-weight:800;cursor:pointer;background:${L.fl === k ? 'var(--navy)' : 'transparent'};color:${L.fl === k ? '#fff' : 'var(--muted)'}">${l}</button>`).join('')}</div>
  </div>
  <div style="position:relative;margin:0 20px">
    <div class="plan-wrap" id="pw" style="height:max(300px,calc(100dvh - 400px - env(safe-area-inset-top) - env(safe-area-inset-bottom)))"><div class="plan" id="plan" style="width:${L.z * 100}%">
      <img class="pl" src="../plans/floor${FLOORS.find(f => f[0] === L.fl)[2]}.webp" alt="Plan du ${esc(FL_SHORT[L.fl])}">
      ${C.filter(c => c.floor === L.fl).map(c => `<button class="pin cs ${L.sel === c.id ? 'on' : ''}" data-act="lsel" data-id="${esc(c.id)}" style="left:${c.px / 842 * 100}%;top:${c.py / 1190 * 100}%;width:${roomNum(c) ? 34 : 24}px;height:24px" aria-label="${esc(c.name)}">${roomNum(c) || (c.id.startsWith('wc') ? 'WC' : '•')}</button>`).join('')}
      ${O.filter(o => o.floor === L.fl && o.px).map(o => `<button class="pin ${L.sel === o.id ? 'on' : ''}" data-act="lsel" data-id="${esc(o.id)}" style="left:${o.px / 842 * 100}%;top:${o.py / 1190 * 100}%;width:${L.sel === o.id ? 40 : 28}px;height:${L.sel === o.id ? 40 : 28}px;background:${CATBG[o.cat]}" aria-label="${esc(o.name)}">${o.logo ? `<img src="../logos/${esc(o.id)}.webp" alt="">` : esc(initials(o.name))}</button>`).join('')}
    </div></div>
    <div class="col g8" style="position:absolute;right:10px;top:10px"><button class="ib w" data-act="zin" aria-label="Zoomer" style="box-shadow:0 2px 8px rgba(11,48,73,.2)">${ic('plus', 22, 2.6)}</button><button class="ib w" data-act="zout" aria-label="Dézoomer" style="box-shadow:0 2px 8px rgba(11,48,73,.2)">${ic('minus', 22, 2.6)}</button></div>
  </div>
  <div class="grow"></div>
  <div style="background:#fff;border-radius:24px 24px 0 0;padding:12px 20px 16px;margin-top:12px;box-shadow:0 -4px 20px rgba(11,48,73,.08)">${sel ? lieuCard(sel) : `<p class="small muted" style="text-align:center;padding:8px 0">Touchez un logo ou une salle sur le plan.</p>`}</div>
  ${tabs('lieu')}</div>`;
}
function lieuCard(x) {
  if (x.cat) return `<div class="col g12"><div class="row g12">${logo(x)}<div class="grow"><p class="b">${esc(x.name)}</p><p class="small muted">${esc(x.catLabel)} · ${esc(floorTxt(x))}</p></div></div><div class="row g8"><a class="btn sm" style="flex:1" href="#fiche-${esc(x.id)}">Voir la fiche</a><button class="btn out sm" style="flex:1" data-act="slackdm">Écrire sur Slack</button></div></div>`;
  const book = ROOMS.includes(x.id);
  return `<div class="col g10"><div class="row g12"><span class="logo" style="background:var(--navy);color:#fff">${roomNum(x) || ic('pin')}</span><div class="grow"><p class="b">${esc(x.name)}</p><p class="small muted">${esc(FL_SHORT[x.floor])}${x.cap ? ' · ' + esc(x.cap) : ''}</p></div></div><p class="small" style="color:var(--ink2)">${esc(x.desc)}</p>${book ? `<a class="btn sm" href="#reserver" data-act="prebook" data-id="${esc(x.id)}">Réserver cette salle</a>` : ''}</div>`;
}
function centerSel() {
  const pw = document.getElementById('pw'), pin = pw && pw.querySelector('.pin.on'); if (!pw) return;
  if (!pin) { pw.scrollLeft = (pw.scrollWidth - pw.clientWidth) / 2; pw.scrollTop = (pw.scrollHeight - pw.clientHeight) / 2; return; }
  pw.scrollLeft = pin.offsetLeft - pw.clientWidth / 2; pw.scrollTop = pin.offsetTop - pw.clientHeight / 2;
}

/* ---------- réserver ---------- */
let R = { day: TODAY_ISO, sel: null };
const taken = (room, date, slot) => S.bookings.some(b => b.room === room && b.date === date && b.slot === slot) ? 'me' : (hash(room + date + slot) % 10 < 3 ? 'x' : '');
function vReserver() {
  const days = [...Array(7)].map((_, i) => addDays(TODAY, i));
  const o = me();
  return `<div class="scr" style="background:var(--paper)"><div class="pad col g12" style="background:#fff;border-bottom:1px solid var(--line);padding-bottom:12px">
    <div class="row g4">${backBtn('accueil')}<h1 tabindex="-1" style="font-size:30px">Réserver une salle</h1></div>
    <div class="row" style="justify-content:space-between" role="group" aria-label="Jour">${days.map(d => { const k = iso(d), we = d.getDay() === 0 || d.getDay() === 6; return `<button class="day" data-act="day" data-k="${k}" aria-pressed="${R.day === k}" style="color:${R.day === k ? '#fff' : we ? 'var(--muted)' : 'var(--navy)'}" aria-label="${esc(fmtLong(d))}"><span class="xs b">${esc(d.toLocaleDateString('fr-FR', { weekday: 'short' }))}</span><span class="disp" style="font-size:20px">${d.getDate()}</span></button>`; }).join('')}</div>
  </div>
  <div class="grow col g12" style="padding:16px 20px">
    ${ROOMS.map(id => { const c = roomById(id); if (!c) return ''; const isSel = R.sel && R.sel.room === id; return `<div class="card col g12" style="${isSel ? 'box-shadow:0 0 0 2px var(--navy)' : ''}"><div class="row g12"><span class="logo" style="width:44px;height:44px;background:${id === 'foyer' ? 'var(--cream)' : id === 's171' ? 'var(--green)' : 'var(--orange)'};color:var(--navy)">${roomNum(c) || ic('home', 22)}</span><div class="grow"><p class="b">${esc(c.name)}</p><p class="xs muted">${esc(FL_SHORT[c.floor])} · ${esc(c.cap)}${id === 'foyer' ? ' · au-delà de 50, Zoé est prévenue' : ''}</p></div></div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${SLOTS.map(([k, l, h]) => { const t = taken(id, R.day, k); const on = isSel && R.sel.slot === k; return `<button class="slot" data-act="slot" data-room="${id}" data-k="${k}" aria-pressed="${on}" ${t ? 'disabled' : ''}><b>${l}</b><span>${t === 'me' ? 'Votre réservation' : t ? 'Pris' : h}</span></button>`; }).join('')}</div></div>`; }).join('')}
    <p class="demo">Disponibilités de démonstration. En vrai : le planning d'Intermède.</p>
  </div>
  ${R.sel ? `<div style="position:sticky;bottom:0;z-index:6;background:#fff;border-top:1px solid var(--line);padding:12px 20px calc(env(safe-area-inset-bottom) + 14px)" class="col g10"><div class="row" style="justify-content:space-between;gap:10px"><p class="b" style="font-size:15px">${esc(roomById(R.sel.room).name)} · ${esc(fmtShort(fromIso(R.day)))} · ${esc(SLOTS.find(s => s[0] === R.sel.slot)[1].toLowerCase())}</p><p class="xs b" style="color:var(--okt)">Gratuit</p></div><button class="btn" data-act="book">Réserver pour ${esc(o ? o.name : 'ma structure')}</button></div>` : tabs('reserver')}
  </div>`;
}
function bookSheet() {
  const c = roomById(R.sel.room), sl = SLOTS.find(s => s[0] === R.sel.slot);
  sheet(`<form class="col g14" data-form="book"><h2>Confirmer la réservation</h2>
    <div class="card row g12" style="background:var(--paper)"><span class="logo" style="width:44px;height:44px;background:var(--orange)">${roomNum(c) || ic('home')}</span><div><p class="b">${esc(c.name)}</p><p class="small muted">${esc(cap1(fmtLong(fromIso(R.day))))} · ${esc(sl[1])}, ${esc(sl[2])}</p></div></div>
    <div class="field"><label for="obj">Objet (facultatif)</label><input id="obj" placeholder="Réunion client, atelier…"></div>
    <div class="set" style="border:0"><div class="grow"><p class="b" style="font-size:15px">Public extérieur</p><p class="xs muted">Clients, visiteurs : Intermède est prévenue</p></div><button type="button" class="sw" role="switch" aria-checked="false" data-act="swl" aria-label="Public extérieur"></button></div>
    <button class="btn" type="submit">Réserver</button><button type="button" class="btn ghost" data-act="close">Annuler</button></form>`);
}

/* ---------- moi ---------- */
function vMoi() {
  const u = S.user, o = me(), st = o ? STL[statusOf(o)] : null, p = S.prefs;
  const row = (k, t, sub) => `<div class="set"><div class="grow"><p class="b" style="font-size:15px">${t}</p><p class="xs muted">${sub(p[k])}</p></div><button class="sw" role="switch" aria-checked="${!!p[k]}" data-act="pref" data-k="${k}" aria-label="${t}"></button></div>`;
  return `<div class="scr" style="background:var(--paper)"><div class="grow col pad g14">
    <div class="row g14"><span class="av" style="width:64px;height:64px;background:var(--orange);font-family:Fredoka,sans-serif;font-stretch:75%;font-size:24px">${esc(initials(u.name))}</span><div><h1 tabindex="-1" style="font-size:30px">${esc(u.name)}</h1><p class="small muted" style="margin-top:4px">${esc(o ? o.name : '')}</p>${zz(70, '#4AAA83', 'margin-top:8px')}</div></div>
    ${o ? `<a href="#fiche-${esc(o.id)}" class="card row g12" style="text-decoration:none;color:inherit">${logo(o, 44)}<div class="grow"><p class="b">Ma structure</p><p class="xs muted">Fiche : ${st[0].toLowerCase()}</p></div>${ic('chev', 20, 2.2, 'style="color:var(--muted)"')}</a>
    <a href="#equipe" class="card row g12" style="text-decoration:none;color:inherit"><span class="logo" style="width:44px;height:44px;background:var(--oksoft);color:var(--okt)">${ic('users', 22)}</span><div class="grow"><p class="b">Mon équipe</p><p class="xs muted">${onApp(o.id)} sur ${teamOf(o.id).filter(m => m.st !== 'pend').length} dans l'appli${teamOf(o.id).some(m => m.st === 'pend') ? ' · <b style="color:var(--rust)">1 demande</b>' : ''}</p></div>${ic('chev', 20, 2.2, 'style="color:var(--muted)"')}</a>` : ''}
    ${badgeCard()}
    <section class="card col" style="padding:16px"><h2>Ce que j'accepte d'afficher</h2><p class="xs muted" style="margin:4px 0 6px">Vous pouvez changer d'avis à tout moment.</p>
      ${row('photo', 'Ma photo', v => v ? 'Résident·e·s seulement' : 'Masquée, initiales à la place')}
      ${row('mail', 'Mon e-mail', v => v ? 'Résident·e·s seulement' : 'Masqué')}
      ${row('phone', 'Mon téléphone', v => v ? 'Résident·e·s seulement' : 'Masqué')}
      ${row('pub', 'Mon nom sur la carte publique', v => v ? 'Visible de tous, sans contact' : 'Masqué du public')}
    </section>
    <section class="card col" style="padding:4px 16px">
      ${row('notif', 'Me prévenir de mes réservations', v => v ? 'La veille, à 18 h' : 'Aucun rappel')}
      <div class="set"><div class="grow"><p class="b" style="font-size:15px">${u.via === 'mail' ? 'Connecté·e par e-mail' : 'Connecté·e avec Slack'}</p><p class="xs muted">Accès géré par Intermède</p></div><button class="btn ghost sm" data-act="logout" style="color:var(--rust)">Se déconnecter</button></div>
    </section>
    <a href="#signalements" class="card row g12" style="text-decoration:none;color:inherit"><span class="logo" style="width:40px;height:40px;background:var(--cream);color:var(--navy)">${ic('tool', 20)}</span><div class="grow"><p class="b">Mes signalements</p><p class="xs muted">${(() => { const n = SG().filter(x => (x.mine || S.sgAlso[x.id]) && sgOpen(x)).length; return n ? n + ' en cours' : 'Suivre une demande'; })()}</p></div>${ic('chev', 20, 2.2, 'style="color:var(--muted)"')}</a>
    <a href="#pourquoi" class="card row g12" style="text-decoration:none;color:inherit"><span class="logo" style="width:40px;height:40px;background:var(--osoft);color:var(--rust)">${ic('info', 20)}</span><div class="grow"><p class="b">Pourquoi cette appli ?</p><p class="xs muted">Revoir la présentation</p></div>${ic('chev', 20, 2.2, 'style="color:var(--muted)"')}</a>
    <a href="#intermede" class="card row g12" style="text-decoration:none;color:inherit;border:1.5px dashed var(--line2);background:transparent"><span class="logo" style="width:40px;height:40px;background:var(--navy);color:#fff">${ic('users', 20)}</span><div class="grow"><p class="b">Espace Intermède</p><p class="xs muted">Démo : ce que voient Zoé et Marie</p></div>${ic('chev', 20)}</a>
  </div>${tabs('moi')}</div>`;
}

/* ---------- mon équipe ---------- */
const ST_M = { on: ['Sur l\'appli', 'var(--okt)'], inv: ['Invité·e', 'var(--rust)'], none: ['Pas encore inscrit·e', 'var(--muted)'], pend: ['Demande en attente', 'var(--rust)'] };
function vEquipe() {
  const o = me(); if (!o) return vAccueil();
  const t = teamOf(o.id), meM = t.find(m => m.n === S.user.name), isRef = meM && meM.ref;
  const pend = t.filter(m => m.st === 'pend'), rest = t.filter(m => m.st !== 'pend');
  rest.sort((a, b) => (a.n === S.user.name ? -1 : b.n === S.user.name ? 1 : ({ on: 0, inv: 1, none: 2 }[a.st] - { on: 0, inv: 1, none: 2 }[b.st])));
  return `<div class="scr" style="background:var(--paper)"><div class="grow col pad g14">
    <div class="row g4">${backBtn('moi')}<div class="grow"></div></div>
    <div class="row g14">${logo(o, 56, 14)}<div><h1 tabindex="-1" style="font-size:32px">Mon équipe</h1><p class="small muted" style="margin-top:4px">${esc(o.name)} · ${onApp(o.id)} sur ${t.filter(m => m.st !== 'pend').length} dans l'appli</p></div></div>
    ${isRef ? `<button class="btn" data-act="invite">${ic('share', 20, 2.4)}Inviter des collègues</button>` : `<p class="small muted">Seul·e·s les référent·e·s gèrent l'équipe. Les vôtres : ${esc(t.filter(m => m.ref).map(m => m.n).join(', ') || '—')}.</p>`}
    ${pend.length && isRef ? `<section class="col g10"><h2>À valider</h2>${pend.map(m => `<div class="card col g12" style="border:1.5px solid var(--osoft)"><div class="row g12"><span class="av" style="background:var(--osoft)">${esc(initials(m.n))}</span><p style="font-size:15px" class="grow"><b>${esc(m.n)}</b> s'est connecté·e avec ${esc(m.via || 'Slack')} et dit faire partie de ${esc(o.name)}.</p></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn sm" style="width:100%" data-act="mok" data-n="${esc(m.n)}">Accepter</button><button class="btn out sm" style="width:100%" data-act="mdel" data-n="${esc(m.n)}" data-m="Demande refusée">Refuser</button></div></div>`).join('')}</section>` : ''}
    <section class="card col" style="padding:4px 16px">${rest.map(m => { const s = ST_M[m.st], mine = m.n === S.user.name; return `<div class="set g12"><span class="av" style="${m.st === 'on' ? '' : 'background:var(--cream);color:var(--muted)'}">${esc(initials(m.n))}</span><div class="grow"><p class="b" style="font-size:15px">${esc(m.n)}${mine ? ' <span class="muted" style="font-weight:600">(vous)</span>' : ''}</p><p class="xs" style="color:${s[1]};font-weight:700">${s[0]}${m.ref ? ' · référent·e' : ''}</p>${isRef && m.st !== 'none' ? `<p class="xs muted" style="margin-top:1px">${ic('badge', 12, 2.4, 'style="vertical-align:-2px"')} ${badgeOfMember(m) === 'on' ? 'Badge actif' : badgeOfMember(m) === 'ret' ? 'Badge à rendre' : 'Sans badge'}</p>` : ''}</div>${!isRef || mine ? '' : m.st === 'none' ? `<button class="btn out sm" data-act="minv" data-n="${esc(m.n)}">Inviter</button>` : m.st === 'inv' ? `<button class="btn ghost sm" data-act="minv" data-n="${esc(m.n)}" style="color:var(--rust)">Relancer</button>` : `<button class="ib" data-act="mmenu" data-n="${esc(m.n)}" aria-label="Options pour ${esc(m.n)}">${ic('dots', 22, 2.6)}</button>`}</div>`; }).join('')}</section>
    ${isRef ? `<button class="btn out" data-act="madd">${ic('plus', 20, 2.6)}Ajouter quelqu'un</button>` : ''}
    <p class="xs muted">Intermède est prévenue de chaque arrivée et de chaque départ. Quand quelqu'un quitte la structure, son accès se ferme et son badge est désactivé.</p>
    <p class="demo">Démo : les noms viennent du tableur d'Intermède, les statuts restent sur cet appareil.</p>
  </div>${tabs('moi')}</div>`;
}
function inviteSheet() {
  const o = me(), url = inviteUrl(o.id);
  sheet(`<div class="col g14"><h2>Inviter des collègues</h2>
    <p class="small" style="color:var(--ink2)">Toute personne qui ouvre ce lien rejoint <b>${esc(o.name)}</b> directement, sans chercher la structure. Vous voyez chaque arrivée dans Mon équipe.</p>
    <div class="row g8" style="padding:12px 14px;border-radius:12px;background:var(--paper)"><code class="small grow" style="overflow-wrap:anywhere">${esc(url)}</code></div>
    <button class="btn" data-act="copylink">Copier le lien</button>
    <button class="btn out" data-act="slackshare">${ic('hash', 20)}Partager sur Slack</button>
    <a class="btn ghost" href="#rejoindre-${esc(o.id)}" data-act="close">Voir ce que reçoit un·e collègue</a>
    <p class="demo">Lien valable 14 jours, réservé à votre structure.</p></div>`);
}

/* ---------- confirmer sa fiche (validation de l'entité) ---------- */
const ALL_THEMES = () => [...new Set(O.flatMap(o => o.themes || []))].sort((a, b) => a.localeCompare(b, 'fr'));
const ALL_PUBS = () => [...new Set(O.flatMap(o => o.publics || []))].sort((a, b) => a.localeCompare(b, 'fr'));
function vConfirmer() {
  const o = me(); if (!o) return vAccueil();
  if (!S.cf || S.cf.id !== o.id) S.cf = { id: o.id, step: 0, desc: o.desc || '', themes: (o.themes || []).slice(0, 3), publics: (o.publics || []).slice() };
  const cf = S.cf, n = cf.step;
  const head = `<div class="row" style="justify-content:space-between">${n < 4 ? `<button class="ib" data-act="cfback" aria-label="Retour" style="margin-left:-10px">${ic('back', 24, 2.4)}</button><button class="btn ghost sm" data-act="cflater">Finir plus tard</button>` : ''}</div>
    ${n < 4 ? `<div class="prog" aria-label="Étape ${n + 1} sur 4">${[0, 1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>` : ''}`;
  const chipSet = (arr, sel, act, max) => `<div class="row g8" style="flex-wrap:wrap">${arr.map(t => `<button class="chip" data-act="${act}" data-k="${esc(t)}" aria-pressed="${sel.includes(t)}">${esc(t)}</button>`).join('')}</div>${max ? `<p class="xs muted">${sel.length} sur ${max} au maximum. Un mot manque ? Dites-le à Intermède à la dernière étape.</p>` : ''}`;
  let body = '';
  if (n === 0) body = `<p class="small b" style="color:var(--rust)">Étape 1 · Présentation</p><h1 tabindex="-1" style="font-size:32px">C'est comme ça que vous vous présentez ?</h1>
    <div class="row g12 card" style="background:var(--paper)">${logo(o, 48)}<div><p class="b">${esc(o.name)}</p><p class="small muted">${esc(o.catLabel)} · ${esc(floorTxt(o))}</p></div></div>
    <div class="field"><label for="cfd">Ce que vous faites, en deux ou trois phrases</label><textarea id="cfd" data-in="cfdesc">${esc(cf.desc)}</textarea></div>`;
  if (n === 1) body = `<p class="small b" style="color:var(--rust)">Étape 2 · Thèmes et publics</p><h1 tabindex="-1" style="font-size:32px">Sur quoi travaillez‑vous ?</h1>${chipSet(ALL_THEMES(), cf.themes, 'cfth', 3)}<h2 style="margin-top:8px">Avec qui ?</h2>${chipSet(ALL_PUBS(), cf.publics, 'cfpu', 0)}`;
  if (n === 2) body = `<p class="small b" style="color:var(--rust)">Étape 3 · Affichage</p><h1 tabindex="-1" style="font-size:32px">Ce que vous acceptez d'afficher</h1><div class="card col" style="padding:4px 16px;background:var(--paper)">${[['photo', 'Les photos de l\'équipe'], ['mail', 'L\'e-mail de contact'], ['phone', 'Le téléphone'], ['pub', 'La fiche sur la carte publique']].map(([k, t]) => `<div class="set"><p class="grow b" style="font-size:15px">${t}</p><button class="sw" role="switch" aria-checked="${!!S.prefs[k]}" data-act="pref" data-k="${k}" aria-label="${t}"></button></div>`).join('')}</div><p class="xs muted">Contacts et photos restent réservés aux résident·e·s. La carte publique ne montre jamais les contacts.</p>`;
  if (n === 3) body = `<p class="small b" style="color:var(--rust)">Dernière étape</p><h1 tabindex="-1" style="font-size:32px">Relire et envoyer</h1>
    ${[['Présentation', cf.desc || '—', 0], ['Thèmes', cf.themes.join(', ') || '—', 1], ['Publics', cf.publics.join(', ') || '—', 1], ['Affichage', ['photo', 'mail', 'phone', 'pub'].filter(k => S.prefs[k]).map(k => ({ photo: 'photos', mail: 'e-mail', phone: 'téléphone', pub: 'carte publique' })[k]).join(', ') || 'rien', 2]].map(([t, v, s]) => `<div class="row g10" style="align-items:flex-start;padding:12px 0;border-bottom:1px solid #ECE4DD"><div class="grow"><p class="xs b muted">${t}</p><p style="font-size:15px">${esc(v)}</p></div><button class="btn ghost sm" data-act="cfgo" data-k="${s}" style="color:var(--rust)">Modifier</button></div>`).join('')}
    <div class="field"><label for="cfm">Un mot pour Intermède (facultatif)</label><input id="cfm" placeholder="Un thème manque, une précision…"></div>
    <p class="xs muted">Intermède relit chaque fiche avant publication. La version actuelle reste visible en attendant.</p>`;
  if (n === 4) body = `<div style="width:96px;height:96px;position:relative;display:flex;align-items:center;justify-content:center;margin-top:20px">${burst(96, '#4AAA83', 'position:absolute;inset:0')}<span style="position:relative">${ic('check', 40, 3)}</span></div>
    <h1 tabindex="-1" style="font-size:36px">Votre fiche est chez Intermède</h1><p class="muted">Référence ${esc(S.fiche.ref)}. Vous serez prévenu·e dès qu'elle est en ligne.</p>
    <ol class="col g12" style="list-style:none;padding:0;margin:8px 0 0">${[['Confirmée par vous', 1], ['Relue par Intermède', 0], ['En couleur sur la carte', 0]].map(([t, d], i) => `<li class="row g12"><span style="width:30px;height:30px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;background:${d ? 'var(--navy)' : i === 1 ? 'var(--osoft)' : 'var(--cream)'};color:${d ? '#fff' : 'var(--navy)'}">${d ? ic('check', 16, 3) : i + 1}</span><p class="b">${t}</p></li>`).join('')}</ol>`;
  const foot = n < 3 ? `<button class="btn" data-act="cfnext">Continuer</button>` : n === 3 ? `<button class="btn" data-act="cfsend">Envoyer à Intermède</button>` : `<a class="btn" href="#accueil">Retour à l'accueil</a><a class="btn ghost" href="#intermede">Voir côté Intermède (démo)</a>`;
  return `<div class="scr pad col g16">${head}${body}<div class="grow"></div><div class="col g8">${foot}</div></div>`;
}

/* ---------- espace Intermède (démo) ---------- */
function vIntermede() {
  const o = me();
  const items = [];
  sgAdminItems().forEach(it => items.push(it));
  if (S.fiche && S.fiche.status === 'rev' && o) items.push({ k: 'fiche', html: `<div class="row g12" style="align-items:flex-start">${logo(o, 40, 10)}<div class="grow"><p class="xs b" style="color:var(--okt);text-transform:uppercase;letter-spacing:.06em">Fiche à valider</p><p style="font-size:15px"><b>${esc(o.name)}</b> a confirmé sa fiche (réf. ${esc(S.fiche.ref)}).</p></div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn sm" style="width:100%" data-act="admok">Valider</button><button class="btn out sm" style="width:100%" data-act="admko">À retoucher</button></div>` });
  if (!S.adm.includes('acc')) items.push({ k: 'acc', html: `<div class="row g12" style="align-items:flex-start"><span class="av" style="width:40px;height:40px;background:var(--osoft)">LM</span><div class="grow"><p class="xs b" style="color:var(--rust);text-transform:uppercase;letter-spacing:.06em">Demande d'accès</p><p style="font-size:15px"><b>Léa M.</b> s'est connectée avec Slack. Son e-mail n'est pas dans la liste. Elle dit faire partie de <b>Brick&amp;Num</b>.</p></div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn sm" style="width:100%" data-act="adm" data-k="acc" data-m="Accès accordé à Léa M.">Accepter</button><button class="btn out sm" style="width:100%" data-act="adm" data-k="acc" data-m="Demande refusée">Refuser</button></div>` });
  const bd = myBadge();
  if (bd.st === 'ask') items.push({ k: 'badge', html: `<div class="row g12" style="align-items:flex-start"><span class="logo" style="width:40px;height:40px;border-radius:10px;background:var(--cream)">${ic('badge', 20)}</span><div class="grow"><p class="xs b" style="color:var(--rust);text-transform:uppercase;letter-spacing:.06em">Badge à préparer</p><p style="font-size:15px"><b>${esc(S.user.name)}</b> (${esc(o ? o.name : '')}) · ${esc(bd.why || 'Arrivée')}</p></div></div><button class="btn sm" data-act="bgive">Badge remis</button>` });
  if (bd.st === 'lost' && !bd.off) items.push({ k: 'blost', html: `<div class="row g12" style="align-items:flex-start"><span class="logo" style="width:40px;height:40px;border-radius:10px;background:var(--osoft);color:var(--rust)">${ic('alert', 20)}</span><div class="grow"><p class="xs b" style="color:var(--rust);text-transform:uppercase;letter-spacing:.06em">Badge perdu</p><p style="font-size:15px">Badge n° ${esc(bd.num || '—')} de <b>${esc(S.user.name)}</b> : à désactiver dans le contrôle d'accès.</p></div></div><button class="btn sm" data-act="boff">C'est désactivé</button>` });
  if (bd.st === 'ret') items.push({ k: 'bret', html: `<div class="row g12"><span class="logo" style="width:40px;height:40px;border-radius:10px;background:var(--cream)">${ic('badge', 20)}</span><div class="grow"><p class="xs b muted" style="text-transform:uppercase;letter-spacing:.06em">Badge à récupérer</p><p style="font-size:15px"><b>${esc(S.user.name)}</b> quitte le lieu</p></div></div><button class="btn out sm" style="align-self:flex-start" data-act="bback">Rendu</button>` });
  if (!S.adm.includes('bdemo')) items.push({ k: 'bdemo', html: `<div class="row g12">${BYID.capstone ? logo(BYID.capstone, 40, 10) : ''}<div class="grow"><p class="xs b muted" style="text-transform:uppercase;letter-spacing:.06em">Badge non rendu</p><p style="font-size:15px">Rémi R. a quitté <b>Capstone</b> il y a 8 jours</p></div></div><button class="btn out sm" style="align-self:flex-start" data-act="adm" data-k="bdemo" data-m="Rappel envoyé à Rémi R.">Relancer</button>` });
  if (!S.adm.includes('team')) items.push({ k: 'team', html: `<div class="row g12">${BYID.capstone ? logo(BYID.capstone, 40, 10) : ''}<div class="grow"><p class="xs b muted" style="text-transform:uppercase;letter-spacing:.06em">Équipe</p><p style="font-size:15px"><b>Capstone</b> ajoute une personne à son équipe</p></div></div><button class="btn out sm" style="align-self:flex-start" data-act="adm" data-k="team" data-m="Ajout validé">Valider</button>` });
  if (!S.adm.includes('inv')) items.push({ k: 'inv', html: `<div class="row g12"><span class="logo" style="width:40px;height:40px;border-radius:10px">CP</span><div class="grow"><p class="xs b muted" style="text-transform:uppercase;letter-spacing:.06em">Invitation</p><p style="font-size:15px"><b>Cabinet Parez</b> n'a pas encore répondu</p></div></div><button class="btn out sm" style="align-self:flex-start" data-act="adm" data-k="inv" data-m="Relance envoyée">Relancer</button>` });
  const ok = O.filter(x => statusOf(x) === 'ok').length;
  return `<div class="scr" style="background:var(--paper)"><div style="position:relative;overflow:hidden;background:var(--navy);color:#fff;padding:calc(env(safe-area-inset-top) + 16px) 20px 18px" class="col g12">
    ${burst(130, '#FA643C', 'position:absolute;right:-46px;top:-34px')}
    <div class="row" style="position:relative">${`<a class="ib" href="#moi" aria-label="Retour" style="margin-left:-10px;color:#fff">${ic('back', 24, 2.4)}</a>`}<p class="xs b" style="letter-spacing:.08em;text-transform:uppercase;color:#BFE3D2">Intermède · démo</p></div>
    <h1 tabindex="-1" style="position:relative;font-size:33px">${items.length ? items.length + (items.length > 1 ? ' choses' : ' chose') + ' à traiter' : 'Tout est à jour'}</h1>
    <div style="position:relative"><div class="row small" style="justify-content:space-between"><span>Fiches validées</span><b>${ok} / ${O.length}</b></div><div style="margin-top:8px;height:8px;border-radius:4px;background:rgba(255,255,255,.18)"><div style="width:${ok / O.length * 100}%;height:8px;border-radius:4px;background:var(--green)"></div></div></div>
  </div>
  <div class="grow col g10" style="padding:16px 20px">${items.length ? items.map(i => `<div class="card col g12">${i.html}</div>`).join('') : `<div class="col g10" style="align-items:center;text-align:center;padding:40px 0">${burst(80, '#4AAA83', '')}<p class="b">Rien en attente</p><button class="btn out sm" data-act="admreset">Remettre la démo à zéro</button></div>`}</div></div>`;
}

/* ---------- routeur ---------- */
const PRE = ['connexion', 'email', 'code', 'structure', 'choisir', 'pourquoi'];
const isPre = h => PRE.includes(h) || h.startsWith('rejoindre-');
let lastRoute = '';
function render() {
  let h = location.hash.slice(1) || (S.user ? 'accueil' : 'connexion');
  if (!S.user && !isPre(h)) h = 'connexion';
  if (S.user && h.startsWith('rejoindre-')) { toast('Vous êtes déjà connecté·e : voici votre équipe'); h = 'equipe'; }
  if (S.user && ['connexion', 'email', 'code'].includes(h)) h = 'accueil';
  if (!S.user && !S.seenWhy && (h === 'connexion' || h.startsWith('rejoindre-'))) { S.whyTo = h; save(); h = 'pourquoi'; history.replaceState(null, '', '#pourquoi'); }
  closeSheet();
  let html;
  if (h.startsWith('fiche-')) html = vFiche(h.slice(6));
  else if (h.startsWith('rejoindre-')) html = vRejoindre(h.slice(10));
  else if (h.startsWith('lieu-')) html = vLieu(h.slice(5));
  else if (h.startsWith('projet-')) html = vProjet(h.slice(7));
  else if (h.startsWith('signalement-')) html = vSignalement(h.slice(12));
  else html = ({ connexion: vConnexion, email: vEmail, code: vCode, structure: vStructure, choisir: vChoisir, installer: vInstaller, accueil: vAccueil, annuaire: vAnnuaire, lieu: () => vLieu(), reserver: vReserver, moi: vMoi, confirmer: vConfirmer, equipe: vEquipe, intermede: vIntermede, pourquoi: vPourquoi, agenda: vAgenda, projets: vProjets, nouveau: vNouveau, convergences: vConvergences, signaler: vSignaler, signalements: vSignalements }[h] || vAccueil)();
  app.innerHTML = html; frTypo(app);
  if (h === 'annuaire') document.getElementById('res').innerHTML = annList();
  if (h.startsWith('lieu')) requestAnimationFrame(centerSel);
  if (h !== lastRoute) { window.scrollTo(0, 0); const t = app.querySelector('h1'); if (t && lastRoute) t.focus({ preventScroll: true }); }
  if (h === 'code') startResend();
  if (h === 'pourquoi') { const ob = document.getElementById('ob'); ob.addEventListener('scroll', () => { clearTimeout(ob._t); ob._t = setTimeout(obSync, 60); }, { passive: true }); obSync(); }
  lastRoute = h;
  const TOP = { connexion: '#FA643C', email: '#FFFFFF', code: '#FFFFFF', structure: '#FFFFFF', choisir: '#FFFFFF', installer: '#FFFFFF', accueil: '#F7F1EC', annuaire: '#FFFFFF', lieu: '#F2EAE4', reserver: '#FFFFFF', moi: '#F7F1EC', equipe: '#F7F1EC', confirmer: '#FFFFFF', intermede: '#0B3049', pourquoi: '#FA643C', agenda: '#F7F1EC', projets: '#F7F1EC', convergences: '#F7F1EC', signalements: '#F7F1EC' };
  const top = h.startsWith('fiche-') ? '#0B3049' : h.startsWith('rejoindre-') ? '#4AAA83' : h.startsWith('lieu') ? '#F2EAE4' : (TOP[h] || '#FFFFFF');
  document.documentElement.style.setProperty('--top', top);
  document.documentElement.style.setProperty('--sb', ['#FA643C', '#4AAA83', '#0B3049'].includes(top) ? 'transparent' : '#0B3049');
  const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.setAttribute('content', top);
  document.title = 'So Watt · ' + (app.querySelector('h1')?.textContent || 'Résident·e·s').replace(/\s+/g, ' ').trim();
}
let resendT;
function startResend() {
  clearInterval(resendT); let n = 45; const b = document.getElementById('resend'); if (!b) return;
  const tick = () => { if (!document.body.contains(b)) return clearInterval(resendT); b.disabled = n > 0; b.classList.toggle('wait', n > 0); b.textContent = n > 0 ? `Renvoi possible dans 0:${pad2(n)}` : 'Renvoyer le code'; n--; };
  tick(); resendT = setInterval(tick, 1000);
}

/* ---------- actions ---------- */
const ACT = {
  close: closeSheet,
  back: () => { if (history.length > 1) history.back(); else go('annuaire'); },
  slack: slackSheet,
  slackok: () => { S.pending = Object.assign({ structure: 'bouillon' }, S.pending && S.pending.invited ? S.pending : {}, { via: 'slack' }); save(); closeSheet(); go('structure'); },
  joinslack: t => { S.pending = { structure: t.dataset.id, invited: true, via: 'slack' }; save(); slackSheet(); },
  joinmail: t => { S.pending = { structure: t.dataset.id, invited: true, via: 'mail' }; save(); go('email'); },
  whoami: t => { S.pending.name = t.dataset.n; save(); render(); },
  whoadd: () => sheet(`<form class="col g14" data-form="whoadd"><h2>Votre nom</h2><div class="field"><label for="wn">Prénom et nom</label><input id="wn" autocomplete="name" required></div><button class="btn" type="submit">Continuer</button><p class="xs muted">La ou le référent·e de la structure confirme votre arrivée.</p></form>`),
  invite: inviteSheet,
  copylink: async () => { try { await navigator.clipboard.writeText(inviteUrl(me().id)); toast('Lien copié'); } catch (e) { toast('Copie impossible ici : sélectionnez le lien'); } },
  slackshare: () => { closeSheet(); toast('Message Slack prêt avec le lien (démo)'); },
  minv: t => { const m = teamOf(me().id).find(x => x.n === t.dataset.n); const again = m.st === 'inv'; m.st = 'inv'; save(); toast((again ? 'Relance envoyée à ' : 'Invitation envoyée à ') + firstName(m.n) + ' (démo)'); render(); },
  mok: t => { const m = teamOf(me().id).find(x => x.n === t.dataset.n); m.st = 'on'; save(); toast(firstName(m.n) + ' fait maintenant partie de l\'équipe'); render(); },
  mdel: t => { const tm = teamOf(me().id); const i = tm.findIndex(x => x.n === t.dataset.n); if (i >= 0) tm.splice(i, 1); save(); closeSheet(); toast(t.dataset.m || 'Retiré·e de l\'équipe'); render(); },
  mref: t => { const m = teamOf(me().id).find(x => x.n === t.dataset.n); m.ref = !m.ref; save(); closeSheet(); toast(m.ref ? firstName(m.n) + ' devient référent·e' : firstName(m.n) + ' n\'est plus référent·e'); render(); },
  mmenu: t => { const m = teamOf(me().id).find(x => x.n === t.dataset.n); sheet(`<div class="col g12"><h2>${esc(m.n)}</h2><button class="btn out" data-act="mref" data-n="${esc(m.n)}">${m.ref ? 'Retirer le rôle de référent·e' : 'Rendre référent·e'}</button><button class="btn out" data-act="mdel" data-n="${esc(m.n)}" data-m="${esc(firstName(m.n))} a quitté l'équipe : accès fermé${badgeOfMember(m) === 'on' ? ', badge désactivé et rappel de retour envoyé' : ''}" style="color:var(--rust);border-color:var(--rust)">A quitté la structure</button><button class="btn ghost" data-act="close">Annuler</button></div>`); },
  madd: () => sheet(`<form class="col g14" data-form="madd"><h2>Ajouter quelqu'un</h2><div class="field"><label for="an">Prénom et nom</label><input id="an" required></div><div class="field"><label for="ae">E-mail</label><input id="ae" type="email" inputmode="email" required></div><button class="btn" type="submit">Envoyer l'invitation</button><p class="xs muted">Intermède ajoute la personne à la liste des résident·e·s.</p></form>`),
  pick: t => { S.pending = Object.assign(S.pending || { via: 'slack' }, { structure: t.dataset.id, name: null }); save(); },
  claim: t => {
    const o = BYID[t.dataset.id]; const nm = t.dataset.nm;
    const tm = teamOf(o.id); let m = tm.find(x => norm(x.n) === norm(nm));
    if (!m) { m = { n: nm, st: 'on', ref: false }; tm.unshift(m); }
    m.st = 'on'; if (!tm.some(x => x.ref)) m.ref = true;
    if (o.id === 'bouillon' && !tm.some(x => x.st === 'pend') && !(S.pending && S.pending.invited)) tm.push({ n: 'Camille R.', st: 'pend', via: 'Slack', ref: false });
    S.user = { name: nm, first: firstName(nm), structure: o.id, via: (S.pending && S.pending.via) || 'slack' };
    S.fiche = { status: 'imp' }; delete S.cf; delete S.pending; save();
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    go(standalone ? 'accueil' : 'installer');
  },
  os: t => { S.os = t.dataset.os; render(); },
  install: async () => { if (!installEvt) return go('accueil'); installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; go('accueil'); },
  resend: () => { toast('Nouveau code envoyé'); startResend(); },
  bell: () => toast(myBookings().length ? 'Rappel : votre réservation approche' : 'Pas de nouvelle notification'),
  chip1: t => { t.parentElement.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === t)); },
  fcat: t => { const k = t.dataset.k; F.cats = !k ? [] : F.cats.includes(k) ? F.cats.filter(x => x !== k) : F.cats.concat(k); annRefresh(); },
  fcatclear: () => { F.cats = []; annRefresh(); },
  ffl: t => { F.fl = t.dataset.k; annRefresh(); },
  freset: () => { F = { q: '', cats: [], fl: '' }; render(); },
  slackdm: () => toast('Ouvre la conversation dans Slack (démo)'),
  mailinfo: () => toast('E-mail visible des résident·e·s connecté·e·s'),
  lfl: t => { L.fl = t.dataset.k; L.sel = null; L.z = 1.6; if (location.hash !== '#lieu') location.hash = 'lieu'; else render(); },
  lsel: t => { L.sel = t.dataset.id; const pw = document.getElementById('pw'); const sx = pw.scrollLeft, sy = pw.scrollTop; render(); const p2 = document.getElementById('pw'); p2.scrollLeft = sx; p2.scrollTop = sy; },
  zin: () => zoom(1), zout: () => zoom(-1),
  prebook: t => { R.sel = null; },
  day: t => { R.day = t.dataset.k; R.sel = null; render(); },
  slot: t => { const y = window.scrollY; R.sel = { room: t.dataset.room, slot: t.dataset.k }; render(); window.scrollTo(0, y); },
  book: bookSheet,
  swl: t => t.setAttribute('aria-checked', t.getAttribute('aria-checked') !== 'true'),
  unbook: t => { S.bookings = S.bookings.filter(b => b.k !== t.dataset.k); save(); toast('Réservation annulée'); render(); },
  pref: t => { const k = t.dataset.k; S.prefs[k] = !S.prefs[k]; save(); t.setAttribute('aria-checked', S.prefs[k]); const sub = t.parentElement.querySelector('.xs'); if (sub && lastRoute === 'moi') render(); },
  logout: () => sheet(`<div class="col g14"><h2>Se déconnecter ?</h2><p class="muted">Vos réservations restent enregistrées. Il faudra vous reconnecter avec Slack ou un lien e-mail.</p><button class="btn" data-act="logoutok">Se déconnecter</button><button class="btn ghost" data-act="close">Annuler</button></div>`),
  logoutok: () => { delete S.user; delete S.pending; save(); closeSheet(); go('connexion'); },
  cfnext: () => { S.cf.step++; save(); render(); },
  cfback: () => { if (S.cf.step > 0) { S.cf.step--; save(); render(); } else go('accueil'); },
  cfgo: t => { S.cf.step = +t.dataset.k; save(); render(); },
  cflater: () => { save(); toast('Brouillon gardé sur cet appareil'); go('accueil'); },
  cfth: t => { const k = t.dataset.k, a = S.cf.themes; const i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else if (a.length < 3) a.push(k); else { toast('3 thèmes au maximum'); return; } save(); t.setAttribute('aria-pressed', a.includes(k)); t.closest('.scr').querySelector('.xs.muted').textContent = `${a.length} sur 3 au maximum. Un mot manque ? Dites-le à Intermède à la dernière étape.`; },
  cfpu: t => { const k = t.dataset.k, a = S.cf.publics; const i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.push(k); save(); t.setAttribute('aria-pressed', a.includes(k)); },
  cfsend: () => { const cf = S.cf; S.fiche = { status: 'rev', ref: 'SW-' + TODAY.getFullYear() + '-' + String(hash(cf.id + Date.now()) % 9000 + 1000), edits: { desc: cf.desc, themes: cf.themes.slice(), publics: cf.publics.slice() } }; cf.step = 4; save(); render(); },
  admok: () => { S.fiche.status = 'ok'; save(); toast('Fiche validée : elle passe en couleur sur la carte'); render(); },
  admko: () => { S.fiche.status = 'imp'; if (S.cf) S.cf.step = 0; save(); toast('Retour envoyé à la structure'); render(); },
  adm: t => { S.adm.push(t.dataset.k); save(); toast(t.dataset.m); render(); },
  whynext: () => { const ob = document.getElementById('ob'); const i = Math.round(ob.scrollLeft / ob.clientWidth); if (i >= ob.children.length - 1) return whyDone(); ob.scrollTo({ left: (i + 1) * ob.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); },
  whyskip: () => whyDone(),
  bask: t => badgeAskSheet(t.dataset.r),
  blost: () => sheet(`<div class="col g14"><h2>Badge perdu ou volé ?</h2><p class="muted">Intermède le désactive tout de suite : il n'ouvrira plus aucune porte, même retrouvé par quelqu'un d'autre.</p><button class="btn" data-act="blostok">Désactiver mon badge</button><button class="btn ghost" data-act="close">Annuler</button></div>`),
  blostok: () => { const b = myBadge(); b.st = 'lost'; b.off = false; save(); closeSheet(); toast('Intermède est prévenue : badge en cours de désactivation'); render(); },
  bret: () => sheet(`<div class="col g14"><h2>Vous quittez le So Watt ?</h2><p class="muted">Intermède est prévenue et désactive le badge le jour de votre départ. Pensez à le déposer à l'accueil.</p><button class="btn" data-act="bretok">Prévenir Intermède</button><button class="btn ghost" data-act="close">Annuler</button></div>`),
  bretok: () => { myBadge().st = 'ret'; save(); closeSheet(); toast('Intermède est prévenue de votre départ'); render(); },
  bgive: () => { const b = myBadge(); b.st = 'on'; b.num = String(1000 + hash(S.user.name + Date.now()) % 9000); save(); toast('Badge remis : la personne est prévenue'); render(); },
  boff: () => { myBadge().off = true; save(); toast('Badge désactivé'); render(); },
  bback: () => { const b = myBadge(); b.st = 'none'; delete b.num; save(); toast('Badge rendu, merci'); render(); },
  admreset: () => { S.adm = []; if (S.fiche && S.fiche.status === 'ok') S.fiche.status = 'imp'; save(); render(); }
};
function zoom(d) {
  const pw = document.getElementById('pw'); const old = L.z; L.z = Math.max(1, Math.min(3.2, L.z + d * .8)); if (L.z === old) return;
  const cx = (pw.scrollLeft + pw.clientWidth / 2) / pw.scrollWidth, cy = (pw.scrollTop + pw.clientHeight / 2) / pw.scrollHeight;
  document.getElementById('plan').style.width = L.z * 100 + '%';
  pw.scrollLeft = cx * pw.scrollWidth - pw.clientWidth / 2; pw.scrollTop = cy * pw.scrollHeight - pw.clientHeight / 2;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t || !ACT[t.dataset.act]) return;
  if (t.tagName === 'BUTTON' || t.dataset.act === 'pick') { if (t.tagName === 'BUTTON') e.preventDefault(); }
  ACT[t.dataset.act](t, e);
});
document.addEventListener('input', e => {
  const t = e.target, k = t.dataset && t.dataset.in;
  if (k === 'q') { F.q = t.value; document.getElementById('res').innerHTML = annList(); }
  if (k === 'pick') document.getElementById('res').innerHTML = pickList(t.value);
  if (k === 'cfdesc') { S.cf.desc = t.value; save(); }
  if (k === 'lq') {
    const n = norm(t.value), box = document.getElementById('lres');
    if (!n) { box.style.display = 'none'; return; }
    const hits = C.filter(c => norm(c.name).includes(n)).concat(O.filter(o => norm(o.name + ' ' + (o.people || '')).includes(n))).slice(0, 6);
    box.innerHTML = hits.length ? hits.map(x => `<a href="#lieu-${esc(x.id)}" class="row g10" style="min-height:48px;text-decoration:none;color:inherit;border-bottom:1px solid #ECE4DD">${x.cat ? logo(x, 32, 8) : `<span class="logo" style="width:32px;height:32px;border-radius:8px;background:var(--navy);color:#fff;font-size:12px">${roomNum(x) || '•'}</span>`}<span class="grow b small">${esc(x.name)}</span><span class="xs muted">${esc(FL_SHORT[x.floor] || '')}</span></a>`).join('') : '<p class="small muted" style="padding:12px 0">Rien trouvé</p>';
    box.style.display = 'flex';
  }
  if (t.closest && t.closest('[data-otp]')) {
    t.value = t.value.replace(/\D/g, '').slice(-1);
    const ins = [...t.closest('[data-otp]').querySelectorAll('input')];
    if (t.value && t.nextElementSibling) t.nextElementSibling.focus();
    const code = ins.map(i => i.value).join('');
    if (code.length === 6) { S.pending = Object.assign({ structure: 'bouillon' }, S.pending && S.pending.invited ? S.pending : {}, { via: 'mail' }); save(); setTimeout(() => go('structure'), 250); }
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeSheet();
  if (e.key === 'Tab') { const sh = document.querySelector('.sheet'); if (sh) { const f = [...sh.querySelectorAll('button:not([disabled]), a[href], input, textarea, [tabindex="0"]')]; if (f.length) { const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); } } } }
  const t = e.target; if (e.key === 'Backspace' && t.closest && t.closest('[data-otp]') && !t.value && t.previousElementSibling) t.previousElementSibling.focus();
});
document.addEventListener('paste', e => {
  const t = e.target; if (!(t.closest && t.closest('[data-otp]'))) return;
  const d = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); if (!d) return; e.preventDefault();
  [...t.closest('[data-otp]').querySelectorAll('input')].forEach((i, k) => { i.value = d[k] || ''; });
  if (d.length === 6) { S.pending = Object.assign({ structure: 'bouillon' }, S.pending && S.pending.invited ? S.pending : {}, { via: 'mail' }); save(); go('structure'); }
});
document.addEventListener('submit', e => {
  const f = e.target, k = f.dataset.form; if (!k) return; e.preventDefault();
  if (k === 'email') { const v = f.querySelector('#em').value.trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { toast('Adresse e-mail incomplète'); return; } S.email = v; save(); go('code'); }
  if (k === 'bask') { const b = myBadge(); b.why = (f.querySelector('.chip[aria-pressed=true]') || {}).textContent || 'Arrivée'; b.st = 'ask'; save(); closeSheet(); toast('Demande envoyée à Intermède'); render(); }
  if (k === 'whoadd') { const v = f.querySelector('#wn').value.trim(); if (!v) return; S.pending.name = v; save(); closeSheet(); render(); }
  if (k === 'madd') { const n = f.querySelector('#an').value.trim(); if (!n) return; teamOf(me().id).push({ n, st: 'inv', ref: false }); save(); closeSheet(); toast('Invitation envoyée à ' + firstName(n) + ' (démo)'); render(); }
  if (k === 'book') {
    const ext = f.querySelector('.sw').getAttribute('aria-checked') === 'true';
    S.bookings.push({ k: R.sel.room + R.day + R.sel.slot, room: R.sel.room, date: R.day, slot: R.sel.slot, obj: f.querySelector('#obj').value, ext });
    const rc = roomById(R.sel.room), sl0 = SLOTS.find(x => x[0] === R.sel.slot); save(); closeSheet(); toast(`${rc ? rc.name : 'Salle'} réservée ${fmtShort(fromIso(R.day))}, ${sl0[1].toLowerCase()}`); R.sel = null; go('accueil');
  }
});
window.addEventListener('hashchange', render);

/* ---------- démarrage ---------- */
const domReady = new Promise(r => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', r) : r());
Promise.all([fetch('data/occupants.json').then(r => r.json()), fetch('data/common.json').then(r => r.json()), domReady]).then(([o, c]) => {
  O = o.sort((a, b) => a.name.localeCompare(b.name, 'fr')); C = c; O.forEach(x => { BYID[x.id] = x; });
  render();
}).catch(() => { app.innerHTML = '<div class="scr pad"><h1>Oups</h1><p class="muted" style="margin-top:12px">Les données n\'ont pas pu être chargées. Rechargez la page.</p></div>'; });
try { if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|claudeusercontent/.test(location.host)) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}

/* ===== So Watt · projets, groupes et connexions entre structures ===== */
/* Chacun·e peut lancer un projet (sortie, groupe de travail, projet commun, coup de main),
   les autres se disent motivé·e·s. On annonce aussi les connexions entre structures,
   affichées une fois confirmées des deux côtés (même règle que l'Ecosystem Map). */

const PTYPES = {
  sortie: { l: 'Sortie', d: 'Expo, spectacle, balade entre midi et deux ou après le travail', ic: 'cal', bg: 'var(--orange)', fg: 'var(--navy)', soft: 'var(--osoft)', tx: 'var(--rust)' },
  groupe: { l: 'Groupe de travail', d: 'Se retrouver régulièrement autour d\'un sujet commun', ic: 'users', bg: 'var(--green)', fg: 'var(--navy)', soft: 'var(--oksoft)', tx: 'var(--okt)' },
  projet: { l: 'Projet commun', d: 'Monter quelque chose à plusieurs structures', ic: 'link', bg: 'var(--navy)', fg: '#fff', soft: '#DCE4EA', tx: 'var(--navy)' },
  coup: { l: 'Coup de main', d: 'Proposer ou demander un service, prêter du matériel', ic: 'heart', bg: 'var(--cream)', fg: 'var(--navy)', soft: 'var(--cream)', tx: 'var(--ink2)' }
};
const CKINDS = ['On travaille ensemble', 'Projet commun', 'On s\'échange des services', 'On se recommande'];

/* Projets de démonstration : seul « Midi au musée » est une vraie idée (Baptiste, Studio CAD).
   Les autres portent la mention « Exemple ». */
const PROJ_SEED = [
  { id: 'turner', type: 'sortie', title: 'Midi au musée : l\'expo Turner', when: 'Jeudi 17 déc., 12 h 15 – 13 h 45', where: 'Palais des Beaux-Arts, place de la République, Lille',
    desc: 'On part ensemble voir « Voyage à l\'anglaise. Turner et les artistes du Grand Tour » (jusqu\'au 22 mars 2027). Une petite heure de visite, retour au So Watt pour 14 h. Chacun prend son billet sur place ; on s\'organise pour le trajet en métro ou en covoiturage.',
    max: 12, by: { n: 'Baptiste Ségard', org: 'studiocad' }, motiv: [], created: '2026-12-09', link: 'https://pba.lille.fr' },
  { id: 'matos', type: 'groupe', title: 'Mutualiser le matériel image et son', when: 'Un midi par mois, à caler ensemble', where: 'Salle 012', demo: true,
    desc: 'Caméras, micros, éclairages, fonds : on fait l\'inventaire de ce que chacun possède au So Watt et on se prête le matériel plutôt que de louer à l\'extérieur.',
    by: { n: 'Exemple', org: '' }, motiv: [{ n: 'Résident·e', org: '' }, { n: 'Résident·e', org: '' }, { n: 'Résident·e', org: '' }], theme: 'Image, vidéo & son', created: '2026-12-02' },
  { id: 'repair', type: 'coup', title: 'Atelier réparation entre résident·e·s', when: 'À définir ensemble', where: 'Le Foyer', demo: true,
    desc: 'Une heure pour réparer ensemble une lampe, un vêtement ou un ordinateur qui traîne au bureau. On cherche des volontaires qui savent faire et des volontaires qui ont des objets à réparer.',
    by: { n: 'Exemple', org: '' }, motiv: [{ n: 'Résident·e', org: '' }], created: '2026-11-28' }
];

const PJ = () => { S.proj = S.proj || []; S.mot = S.mot || {}; S.conn = S.conn || []; return PROJ_SEED.map(p => Object.assign({}, p, (S.projEdit || {})[p.id] || {})).concat(S.proj).filter(p => !p.closed || p.mine); };
const projById = id => PJ().find(p => p.id === id);
const isMot = p => !!S.mot[p.id];
const motCount = p => p.motiv.length + (isMot(p) ? 1 : 0);
const isMine = p => p.mine || (S.user && p.by.n === S.user.name);
let PV = { tab: 'feed' };

/* ---------- points de convergence (calculés sur les vraies fiches) ---------- */
function convergences() {
  const o = me(); const mine = o ? (o.themes || []) : [];
  return mine.map(t => ({ t, orgs: O.filter(x => x.id !== o.id && (x.themes || []).includes(t)) })).filter(x => x.orgs.length).sort((a, b) => b.orgs.length - a.orgs.length);
}
function hotspots() {
  const m = {}; O.forEach(o => (o.themes || []).forEach(t => { m[t] = (m[t] || 0) + 1; }));
  const taken = new Set(PJ().map(p => p.theme).filter(Boolean));
  return Object.entries(m).filter(([t]) => !taken.has(t)).sort((a, b) => b[1] - a[1]).slice(0, 4);
}

/* ---------- composants ---------- */
const ptag = (p, sm) => { const t = PTYPES[p.type]; return `<span class="row g4" style="display:inline-flex;align-items:center;padding:${sm ? '3px 9px' : '5px 11px'};border-radius:20px;background:${t.soft};color:${t.tx};font-size:12px;font-weight:800">${ic(t.ic, 13, 2.6)}${esc(t.l)}</span>`; };
const motAvatars = p => { const n = motCount(p); if (!n) return `<span class="xs muted">Personne encore : soyez le premier ou la première</span>`;
  const list = (isMot(p) ? [{ n: S.user.name }] : []).concat(p.motiv).slice(0, 4);
  return `<span class="row" style="align-items:center">${list.map((m, i) => `<span class="av" style="width:28px;height:28px;font-size:11px;border:2px solid #fff;margin-left:${i ? -8 : 0}px;background:${['var(--oksoft)', 'var(--osoft)', 'var(--cream)', '#DCE4EA'][i % 4]}">${m.n === 'Résident·e' ? ic('user', 14, 2.4) : esc(initials(m.n))}</span>`).join('')}<span class="xs b" style="margin-left:8px;color:var(--ink2)">${n} motivé·e${n > 1 ? 's' : ''}${p.max ? ' sur ' + p.max : ''}</span></span>`; };
function projCard(p, compact) {
  const t = PTYPES[p.type], o = BYID[p.by.org], full = p.max && motCount(p) >= p.max && !isMot(p);
  return `<article class="card col g10" style="padding:16px;position:relative">
    <div class="row" style="justify-content:space-between;gap:8px">${ptag(p, true)}${p.demo ? '<span class="xs b muted">Exemple</span>' : isMine(p) ? '<span class="xs b" style="color:var(--rust)">Votre projet</span>' : ''}</div>
    <a href="#projet-${esc(p.id)}" style="text-decoration:none;color:inherit" class="col g4"><h3 style="font-size:18px;line-height:1.25;font-weight:800">${esc(p.title)}</h3>
    <p class="small muted row g4" style="align-items:flex-start">${ic('cal', 15, 2.4, 'style="flex:none;margin-top:2px"')}<span>${esc(p.when)}</span></p>
    ${!compact && p.where ? `<p class="small muted row g4" style="align-items:flex-start">${ic('pin', 15, 2.4, 'style="flex:none;margin-top:2px"')}<span>${esc(p.where)}</span></p>` : ''}</a>
    <div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap">${motAvatars(p)}
      ${isMine(p) ? `<a href="#projet-${esc(p.id)}" class="btn out sm" style="width:auto">Gérer</a>` : `<button class="btn ${isMot(p) ? 'out' : ''} sm" style="width:auto" data-act="pmot" data-id="${esc(p.id)}" aria-pressed="${isMot(p)}" ${full ? 'disabled' : ''}>${isMot(p) ? ic('check', 16, 3) + ' Motivé·e' : full ? 'Complet' : 'Je suis motivé·e'}</button>`}</div>
    ${o && !compact ? `<p class="xs muted row g8" style="align-items:center">${logo(o, 20, 5)}<span>Proposé par ${esc(p.by.n)} · ${esc(o.name)}</span></p>` : ''}
  </article>`;
}
function connCard(c) {
  const a = BYID[c.a], b = BYID[c.b]; if (!a || !b) return '';
  return `<article class="card col g10" style="padding:16px">
    <div class="row g10" style="align-items:center">${logo(a, 40, 10)}<span style="color:var(--orange)">${ic('link', 20, 2.6)}</span>${logo(b, 40, 10)}<div class="grow" style="min-width:0"><p class="b" style="font-size:15px">${esc(a.name)} × ${esc(b.name)}</p><p class="xs b" style="color:${c.st === 'ok' ? 'var(--okt)' : 'var(--rust)'}">${esc(c.kind)} · ${c.st === 'ok' ? 'confirmé des deux côtés' : 'en attente de ' + esc(b.name)}</p></div></div>
    ${c.txt ? `<p class="small" style="color:var(--ink2)">${esc(c.txt)}</p>` : ''}
    ${c.st !== 'ok' && c.by === (S.user && S.user.name) ? `<button class="btn ghost sm" style="width:auto;align-self:flex-start;padding-left:0;color:var(--rust)" data-act="cdemo" data-id="${esc(c.id)}">Démo : simuler la confirmation par ${esc(b.name)}</button>` : ''}
  </article>`;
}

/* ---------- écran Projets ---------- */
function vProjets() {
  const all = PJ(), o = me(), conv = convergences(), hot = hotspots();
  const mineL = all.filter(p => isMine(p) || isMot(p)), feed = all.filter(p => !isMine(p));
  const conns = S.conn.filter(c => o && (c.a === o.id || c.b === o.id) || c.st === 'ok');
  const seg = [['feed', 'À rejoindre'], ['mine', 'Les miens'], ['liens', 'Connexions']];
  let body = '';
  if (PV.tab === 'feed') body = `
    ${conv.length ? `<a href="#convergences" class="row g12" style="padding:16px;border-radius:18px;background:var(--navy);color:#fff;text-decoration:none;position:relative;overflow:hidden">${burst(110, '#4AAA83', 'position:absolute;right:-34px;top:-30px;opacity:.9')}<div class="grow" style="position:relative"><p class="xs b" style="color:#FFB79F;text-transform:uppercase;letter-spacing:.06em">Points de convergence</p><p class="b" style="font-size:17px;margin-top:2px">${conv[0].orgs.length} structures travaillent comme vous sur « ${esc(conv[0].t)} »</p><p class="small" style="color:#CFC3B8;margin-top:2px">Voir qui, et lancer un groupe</p></div>${ic('chev', 22, 2.4, 'style="position:relative"')}</a>` : ''}
    ${feed.length ? feed.map(p => projCard(p)).join('') : `<p class="muted small">Pas encore de projet proposé par les autres résident·e·s.</p>`}
    ${hot.length ? `<section class="col g10" style="margin-top:6px"><h2>Des groupes qui n'existent pas encore</h2><p class="small muted" style="margin-top:-4px">Les thèmes qui reviennent le plus dans les fiches du lieu, sans groupe pour l'instant.</p>
      ${hot.map(([t, n]) => `<div class="card row g12" style="padding:14px"><div class="grow"><p class="b">${esc(t)}</p><p class="xs muted">${n} structures concernées</p></div><button class="btn out sm" style="width:auto" data-act="pnew" data-type="groupe" data-theme="${esc(t)}">Lancer</button></div>`).join('')}</section>` : ''}`;
  if (PV.tab === 'mine') body = mineL.length ? mineL.map(p => projCard(p)).join('')
    : `<div class="col g12" style="align-items:center;text-align:center;padding:36px 8px">${burst(80, '#FA643C', '')}<p class="b">Vous ne portez ni ne suivez aucun projet</p><p class="small muted">Dites-vous motivé·e pour un projet, ou lancez le vôtre : une sortie, un groupe, un coup de main.</p><button class="btn sm" style="width:auto" data-act="pnew">Lancer un projet</button></div>`;
  if (PV.tab === 'liens') body = `
    <p class="small muted">Une connexion dit publiquement que deux structures du lieu travaillent ensemble. Elle s'affiche sur les deux fiches une fois confirmée par l'autre structure.</p>
    ${conns.length ? conns.map(connCard).join('') : `<div class="card col g8" style="border:1.5px dashed var(--line2);background:transparent"><p class="b">Aucune connexion annoncée</p><p class="small muted">Vous travaillez déjà avec une structure du So Watt ? Dites-le, ça donne des idées aux autres.</p></div>`}
    <button class="btn out" data-act="cnew">${ic('link', 18, 2.6)} Annoncer une connexion</button>`;
  return `<div class="scr" style="background:var(--paper)"><div class="grow col pad g14">
    <div class="row" style="justify-content:space-between;align-items:flex-start;gap:12px"><div><h1 tabindex="-1">Projets</h1><p class="small muted" style="margin-top:4px">Sorties, groupes de travail, coups de main : proposez, rejoignez.</p></div>${zz(56, '#4AAA83', 'margin-top:14px;flex:none')}</div>
    <div style="display:grid;grid-template-columns:1fr auto;gap:8px"><button class="btn" data-act="pnew">${ic('plus', 18, 3)} Lancer un projet</button><button class="btn out" style="width:auto;padding:0 14px" data-act="cnew" aria-label="Annoncer une connexion">${ic('link', 20, 2.6)}</button></div>
    <div class="row" role="group" aria-label="Affichage" style="background:#fff;border-radius:12px;padding:4px;gap:4px">${seg.map(([k, l]) => `<button data-act="ptab" data-k="${k}" aria-pressed="${PV.tab === k}" style="flex:1;height:44px;border:0;border-radius:9px;font-weight:800;font-size:14px;cursor:pointer;background:${PV.tab === k ? 'var(--navy)' : 'transparent'};color:${PV.tab === k ? '#fff' : 'var(--ink2)'}">${l}${k === 'mine' && mineL.length ? ` (${mineL.length})` : ''}</button>`).join('')}</div>
    ${body}
  </div>${tabs('projets')}</div>`;
}

/* ---------- détail d'un projet ---------- */
function vProjet(id) {
  const p = projById(id); if (!p) return vProjets();
  const t = PTYPES[p.type], o = BYID[p.by.org], mine = isMine(p), n = motCount(p), full = p.max && n >= p.max && !isMot(p);
  const list = (isMot(p) ? [{ n: S.user.name, org: S.user.structure }] : []).concat(p.motiv);
  return `<div class="scr" style="background:#fff"><div style="position:relative;flex:none;background:${t.bg};color:${t.fg};overflow:hidden;padding:calc(env(safe-area-inset-top) + 8px) 20px 22px">
    ${burst(200, p.type === 'sortie' ? '#4AAA83' : '#FA643C', 'position:absolute;right:-60px;top:-40px;opacity:.95')}
    <div class="row" style="position:relative">${backBtn('projets').replace('class="ib"', `class="ib" style="color:${t.fg}"`)}</div>
    <div class="col g8" style="position:relative;margin-top:6px"><span class="xs b" style="text-transform:uppercase;letter-spacing:.06em">${esc(t.l)}${p.demo ? ' · exemple' : ''}</span><h1 tabindex="-1" style="font-size:30px;color:${t.fg}">${esc(p.title)}</h1></div></div>
  <div class="grow col pad g16" style="padding-top:18px">
    <div class="col g10">
      <p class="row g10" style="align-items:flex-start">${ic('cal', 20, 2.4, 'style="flex:none;color:var(--rust)"')}<span class="b">${esc(p.when)}</span></p>
      ${p.where ? `<p class="row g10" style="align-items:flex-start">${ic('pin', 20, 2.4, 'style="flex:none;color:var(--rust)"')}<span>${esc(p.where)}</span></p>` : ''}
      ${p.max ? `<p class="row g10" style="align-items:flex-start">${ic('users', 20, 2.4, 'style="flex:none;color:var(--rust)"')}<span>${p.max} places · ${Math.max(0, p.max - n)} restante${p.max - n > 1 ? 's' : ''}</span></p>` : ''}
    </div>
    <p style="color:var(--ink2);line-height:1.55">${esc(p.desc)}</p>
    ${p.link ? `<a class="b small" href="${esc(p.link)}" target="_blank" rel="noopener" style="color:var(--rust)">En savoir plus ${ic('chev', 14, 2.6, 'style="vertical-align:-2px"')}</a>` : ''}
    ${o ? `<a href="#fiche-${esc(o.id)}" class="card row g12" style="text-decoration:none;color:inherit;background:var(--paper)">${logo(o, 40, 10)}<div class="grow"><p class="xs muted">Proposé par</p><p class="b">${esc(p.by.n)} · ${esc(o.name)}</p></div>${ic('chev', 18)}</a>` : ''}
    <section class="col g10"><h2>Motivé·e·s${n ? ' (' + n + ')' : ''}</h2>
      ${list.length ? `<ul class="list" style="list-style:none;margin:0;padding:0">${list.map(m => { const mo = BYID[m.org]; return `<li class="it" style="cursor:default"><span class="av" style="width:36px;height:36px;font-size:13px">${m.n === 'Résident·e' ? ic('user', 16, 2.4) : esc(initials(m.n))}</span><div class="grow"><p class="b" style="font-size:15px">${m.n === S.user.name ? 'Vous' : esc(m.n)}</p>${mo ? `<p class="xs muted">${esc(mo.name)}</p>` : ''}</div></li>`; }).join('')}</ul>`
        : `<p class="small muted">Personne pour l'instant. Partagez le projet sur Slack pour le faire connaître.</p>`}
    </section>
    <div class="col g10" style="position:sticky;bottom:calc(env(safe-area-inset-bottom) + 76px);background:#fff;padding-top:8px">
      ${mine ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn" style="width:100%" data-act="pshare" data-id="${esc(p.id)}">${ic('share', 18, 2.6)} Partager</button><button class="btn out" style="width:100%" data-act="pmsg" data-id="${esc(p.id)}">Écrire au groupe</button></div>
        <button class="btn ghost sm" data-act="pclose" data-id="${esc(p.id)}" style="color:var(--rust)">${p.closed ? 'Rouvrir le projet' : 'Clore le projet'}</button>`
      : `<button class="btn ${isMot(p) ? 'out' : ''}" data-act="pmot" data-id="${esc(p.id)}" aria-pressed="${isMot(p)}" ${full ? 'disabled' : ''}>${isMot(p) ? ic('check', 18, 3) + ' Vous êtes motivé·e · se retirer' : full ? 'Complet' : 'Je suis motivé·e'}</button>
        <button class="btn ghost sm" data-act="pshare" data-id="${esc(p.id)}">${ic('share', 16, 2.6)} Partager sur Slack</button>`}
    </div>
  </div>${tabs('projets')}</div>`;
}

/* ---------- lancer un projet ---------- */
let NP = {};
function vNouveau() {
  const t = NP.type || '';
  return `<div class="scr" style="background:#fff"><form class="grow col pad g16" data-form="pnew" novalidate>
    <div class="row g4">${backBtn('projets', 'Annuler')}</div>
    <div><h1 tabindex="-1">Lancer un projet</h1><p class="small muted" style="margin-top:6px">Visible par tous les résident·e·s dès sa publication. Vous pourrez le modifier ou le clore.</p></div>
    <fieldset style="border:0;padding:0;margin:0" class="col g8"><legend class="b" style="margin-bottom:8px">C'est quoi ?</legend>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${Object.entries(PTYPES).map(([k, v]) => `<button type="button" data-act="ptype" data-k="${k}" aria-pressed="${t === k}" class="col g6" style="text-align:left;padding:12px;border-radius:14px;cursor:pointer;min-height:104px;border:2px solid ${t === k ? 'var(--navy)' : 'var(--line)'};background:${t === k ? v.soft : '#fff'};color:var(--navy)"><span style="width:32px;height:32px;border-radius:9px;background:${v.bg};color:${v.fg};display:flex;align-items:center;justify-content:center">${ic(v.ic, 17, 2.6)}</span><span class="b" style="font-size:14px">${v.l}</span><span class="xs muted" style="line-height:1.3">${v.d}</span></button>`).join('')}</div></fieldset>
    <div class="field"><label for="npt">Titre</label><input id="npt" required maxlength="70" value="${esc(NP.title || '')}" placeholder="${t === 'sortie' ? 'Midi au musée : l\'expo Turner' : t === 'groupe' ? 'Groupe « transition écologique »' : t === 'coup' ? 'Je prête un vidéoprojecteur' : 'Ce que vous proposez'}" data-in="np" data-k="title"></div>
    <div class="field"><label for="npd">En quelques mots</label><textarea id="npd" rows="4" data-in="np" data-k="desc" placeholder="Ce que vous proposez, pour qui, ce qu'on attend des motivé·e·s.">${esc(NP.desc || '')}</textarea></div>
    <div class="field"><label for="npw">Quand ?</label><input id="npw" value="${esc(NP.when || '')}" data-in="np" data-k="when" placeholder="Jeudi 17 déc., 12 h 15 · ou « À définir ensemble »"></div>
    <div class="field"><label for="npl">Où ?</label><input id="npl" value="${esc(NP.where || '')}" data-in="np" data-k="where" placeholder="Le Foyer, salle 012, une adresse à Lille…"></div>
    <div class="field"><label for="npm">Nombre de places (facultatif)</label><input id="npm" inputmode="numeric" pattern="[0-9]*" value="${esc(NP.max || '')}" data-in="np" data-k="max" placeholder="Sans limite"></div>
    <div class="row g12" style="padding:4px 0"><div class="grow"><p class="b">Annoncer sur le Slack du So Watt</p><p class="xs muted">Un message dans #général avec le lien du projet</p></div><button type="button" class="sw" role="switch" aria-checked="${NP.slack !== false}" aria-label="Annoncer sur Slack" data-act="npslack" style="${NP.slack !== false ? 'background:var(--green)' : ''}"></button></div>
    <button class="btn" type="submit">Publier le projet</button>
    <p class="demo">Prototype : rien n'est publié sur Slack.</p>
  </form>${tabs('projets')}</div>`;
}

/* ---------- convergences ---------- */
function vConvergences() {
  const o = me(), conv = convergences();
  return `<div class="scr" style="background:var(--paper)"><div class="grow col pad g16">
    <div class="row g4">${backBtn('projets')}</div>
    <div><h1 tabindex="-1">Points de convergence</h1><p class="small muted" style="margin-top:6px">Les structures qui partagent des thèmes avec ${esc(o ? o.name : 'vous')}, d'après les fiches du lieu. Une bonne base pour un groupe de travail ou un projet commun.</p></div>
    ${conv.map(c => `<section class="card col g12" style="padding:16px"><div class="row" style="justify-content:space-between;gap:10px;align-items:flex-start"><div><p class="b" style="font-size:17px">${esc(c.t)}</p><p class="xs muted">${c.orgs.length} structure${c.orgs.length > 1 ? 's' : ''}</p></div><button class="btn sm" style="width:auto" data-act="pnew" data-type="groupe" data-theme="${esc(c.t)}">Lancer un groupe</button></div>
      <div class="col">${c.orgs.slice(0, 5).map(x => `<div class="row g10" style="align-items:center;padding:6px 0;border-top:1px solid var(--line)"><a href="#fiche-${esc(x.id)}" class="row g12 grow" style="align-items:center;text-decoration:none;color:inherit;min-width:0;min-height:48px">${logo(x, 36, 9)}<div class="grow" style="min-width:0"><p class="b" style="font-size:15px">${esc(x.name)}</p><p class="xs muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.catLabel)} · ${esc(FL_SHORT[x.floor] || '')}</p></div></a><button class="ib" data-act="cnew" data-to="${esc(x.id)}" aria-label="Annoncer une connexion avec ${esc(x.name)}" title="Annoncer une connexion" style="color:var(--rust);flex:none">${ic('link', 18, 2.6)}</button></div>`).join('')}
      ${c.orgs.length > 5 ? `<p class="xs muted" style="padding-top:6px">et ${c.orgs.length - 5} autre${c.orgs.length - 5 > 1 ? 's' : ''}</p>` : ''}</div></section>`).join('') || '<p class="muted">Confirmez d\'abord les thèmes de votre fiche pour voir les convergences.</p>'}
  </div>${tabs('projets')}</div>`;
}

/* ---------- annoncer une connexion ---------- */
function connSheet(to) {
  const o = me(), opts = O.filter(x => !o || x.id !== o.id).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  sheet(`<form class="col g14" data-form="cnew"><h2>Annoncer une connexion</h2>
    <p class="small muted" style="margin-top:-6px">${o ? esc(o.name) + ' et une autre structure du So Watt' : 'Deux structures du lieu'} travaillent ensemble ? La connexion s'affiche quand l'autre structure l'a confirmée.</p>
    <div class="field"><label for="cto">Avec quelle structure ?</label><select id="cto" required style="height:52px;border-radius:12px;border:1.5px solid var(--line2);padding:0 12px;font:inherit;background:#fff"><option value="">Choisir…</option>${opts.map(x => `<option value="${esc(x.id)}" ${x.id === to ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
    <div class="chips" style="margin:0;padding:0;flex-wrap:wrap" role="group" aria-label="Type de connexion">${CKINDS.map((c, i) => `<button type="button" class="chip" data-act="chip1" aria-pressed="${!i}">${c}</button>`).join('')}</div>
    <div class="field"><label for="ctx">En une phrase (facultatif)</label><input id="ctx" maxlength="120" placeholder="Ex. : on a refait ensemble le site d'une association"></div>
    <button class="btn" type="submit">Envoyer pour confirmation</button><button type="button" class="btn ghost" data-act="close">Annuler</button></form>`);
}

/* ---------- actions ---------- */
Object.assign(ACT, {
  ptab: t => { PV.tab = t.dataset.k; render(); },
  pmot: t => { const id = t.dataset.id, p = projById(id); if (S.mot[id]) { delete S.mot[id]; toast('Vous n\'êtes plus dans la liste'); } else { S.mot[id] = true; toast(p && p.demo ? 'Noté ! (projet d\'exemple)' : `Noté ! ${p ? firstName(p.by.n) : 'La personne'} est prévenu·e`); } save(); render(); },
  pnew: t => { NP = { type: t.dataset.type || '', theme: t.dataset.theme || '' }; if (NP.theme) { NP.title = `Groupe « ${NP.theme} »`; NP.desc = `Un groupe pour les structures du So Watt qui travaillent sur ${NP.theme.toLowerCase()} : se présenter, partager des contacts et des outils, monter des projets ensemble.`; NP.when = 'Un midi par mois, à caler ensemble'; } go('nouveau'); },
  ptype: t => { NP.type = t.dataset.k; render(); },
  npslack: t => { NP.slack = NP.slack === false; t.setAttribute('aria-checked', NP.slack !== false); t.style.background = NP.slack !== false ? 'var(--green)' : ''; },
  pshare: t => { const p = projById(t.dataset.id); sheet(`<div class="col g14"><h2>Partager le projet</h2><div class="card" style="background:var(--paper)"><p class="xs b muted">Aperçu du message Slack</p><p style="margin-top:6px"><b>${esc(p.title)}</b><br>${esc(p.when)}${p.where ? ' · ' + esc(p.where) : ''}<br><span class="small muted">Motivé·e ? Dites-le dans l'appli So Watt.</span></p></div><button class="btn" data-act="pshared">${ic('chat', 18, 2.4)} Publier dans #général</button><button class="btn out" data-act="pcopy">Copier le lien</button><button class="btn ghost" data-act="close">Annuler</button><p class="demo">Prototype : rien n'est envoyé.</p></div>`); },
  pshared: () => { closeSheet(); toast('Annoncé dans #général'); },
  pcopy: () => { try { navigator.clipboard.writeText(location.href); } catch (e) {} closeSheet(); toast('Lien copié'); },
  pmsg: t => { const p = projById(t.dataset.id); sheet(`<form class="col g14" data-form="pmsg"><h2>Écrire aux motivé·e·s</h2><p class="small muted" style="margin-top:-6px">${motCount(p)} personne${motCount(p) > 1 ? 's' : ''} reçoivent le message dans Slack (ou par e-mail pour celles et ceux qui n'y sont pas).</p><div class="field"><label for="pmt">Message</label><textarea id="pmt" rows="4" required placeholder="Rendez-vous à 12 h 10 dans le hall…"></textarea></div><button class="btn" type="submit">Envoyer</button><button type="button" class="btn ghost" data-act="close">Annuler</button></form>`); },
  pclose: t => { const id = t.dataset.id, mine = S.proj.find(p => p.id === id); if (mine) mine.closed = !mine.closed; else { S.projEdit = S.projEdit || {}; const e = S.projEdit[id] = S.projEdit[id] || {}; e.closed = !e.closed; e.mine = true; } save(); toast(projById(id) && projById(id).closed ? 'Projet clos : il n\'apparaît plus dans la liste' : 'Projet rouvert'); render(); },
  cnew: t => connSheet(t.dataset.to),
  cdemo: t => { const c = S.conn.find(x => x.id === t.dataset.id); if (c) { c.st = 'ok'; save(); toast('Connexion confirmée : elle s\'affiche sur les deux fiches'); render(); } }
});

document.addEventListener('input', e => { const t = e.target; if (t.dataset && t.dataset.in === 'np') NP[t.dataset.k] = t.value; });
document.addEventListener('submit', e => {
  const f = e.target, k = f.dataset.form;
  if (k === 'pnew') {
    e.preventDefault();
    if (!NP.type) { toast('Choisissez le type de projet'); return; }
    const title = (NP.title || '').trim(); if (!title) { toast('Donnez un titre au projet'); f.querySelector('#npt').focus(); return; }
    const p = { id: 'p' + Date.now().toString(36), type: NP.type, title, desc: (NP.desc || '').trim() || 'Pas encore de description.', when: (NP.when || '').trim() || 'À définir ensemble', where: (NP.where || '').trim(), max: parseInt(NP.max, 10) || 0, by: { n: S.user.name, org: S.user.structure }, motiv: [], mine: true, theme: NP.theme || '', created: TODAY_ISO };
    S.proj = S.proj || []; S.proj.unshift(p); save(); const sl = NP.slack !== false; NP = {}; toast(sl ? 'Projet publié et annoncé sur Slack' : 'Projet publié'); go('projet-' + p.id);
  }
  if (k === 'cnew') {
    e.preventDefault();
    const to = f.querySelector('#cto').value; if (!to) { toast('Choisissez la structure'); return; }
    const o = me(); if (!o) return;
    if (S.conn.some(c => (c.a === o.id && c.b === to) || (c.b === o.id && c.a === to))) { toast('Cette connexion est déjà annoncée'); return; }
    S.conn.unshift({ id: 'c' + Date.now().toString(36), a: o.id, b: to, kind: (f.querySelector('.chip[aria-pressed=true]') || {}).textContent || CKINDS[0], txt: f.querySelector('#ctx').value.trim(), st: 'pend', by: S.user.name });
    save(); closeSheet(); PV.tab = 'liens'; toast(`Envoyé à ${BYID[to].name} pour confirmation`); go('projets');
  }
  if (k === 'pmsg') { e.preventDefault(); closeSheet(); toast('Message envoyé aux motivé·e·s'); }
});

/* ===== So Watt · signalements suivis ===== */
/* Une personne signale (catégorie, lieu, photo, urgence) ; Marie ou Zoé (Intermède) valident ou non,
   puis font avancer la demande : devis, intervention planifiée, en cours, terminé.
   À chaque étape, la personne qui a signalé est prévenue. */

const SG_CATS = [['chauffage', 'Chauffage'], ['elec', 'Électricité'], ['eau', 'Eau, WC'], ['proprete', 'Propreté'], ['securite', 'Sécurité, accès'], ['wifi', 'Internet'], ['salle', 'Salle de réunion'], ['autre', 'Autre']];
const SG_URG = [['gene', 'Gênant'], ['bloquant', 'Bloquant'], ['danger', 'Danger']];
/* étapes du suivi, dans l'ordre */
const SG_STEPS = [
  ['recu', 'Envoyé', 'Intermède a reçu le signalement'],
  ['valide', 'Pris en compte', 'Marie ou Zoé a validé la demande'],
  ['devis', 'Devis demandé', 'Un prestataire chiffre l\'intervention'],
  ['planifie', 'Intervention prévue', 'Une date est fixée'],
  ['encours', 'En cours', 'L\'intervention a commencé'],
  ['fini', 'Terminé', 'Le problème est réglé']
];
const SG_ST = { recu: ['Envoyé', 'var(--ink2)', 'var(--cream)'], valide: ['Pris en compte', 'var(--navy)', '#DCE4EA'], devis: ['Devis demandé', 'var(--rust)', 'var(--osoft)'], planifie: ['Intervention prévue', 'var(--rust)', 'var(--osoft)'], encours: ['En cours', 'var(--rust)', 'var(--osoft)'], fini: ['Terminé', 'var(--okt)', 'var(--oksoft)'], refus: ['Non retenu', 'var(--muted)', 'var(--cream)'] };
const SG_SEED = [
  { id: 'SG-0412', cat: 'chauffage', fl: 'R2', where: 'Couloir côté rue, près du 219', desc: 'Le radiateur du couloir reste froid depuis lundi.', urg: 'gene', st: 'devis', by: 'Résident·e', org: '', at: '2026-12-03', also: 3, demo: true,
    log: [['recu', '2026-12-03', ''], ['valide', '2026-12-03', 'Zoé : merci, on fait venir le chauffagiste.'], ['devis', '2026-12-05', 'Devis demandé à l\'entreprise de maintenance.']] },
  { id: 'SG-0409', cat: 'proprete', fl: 'RDC', where: 'Cuisine du Foyer', desc: 'L\'évier de gauche se vide mal.', urg: 'gene', st: 'fini', by: 'Résident·e', org: '', at: '2026-11-27', also: 1, demo: true,
    log: [['recu', '2026-11-27', ''], ['valide', '2026-11-27', ''], ['encours', '2026-11-28', ''], ['fini', '2026-11-29', 'Marie : siphon nettoyé, ça s\'écoule normalement.']] }
];
const SG = () => { S.sg = S.sg || []; S.sgAlso = S.sgAlso || {}; S.sgEdit = S.sgEdit || {}; return S.sg.concat(SG_SEED.map(x => Object.assign({}, x, S.sgEdit[x.id] || {}))); };
const sgById = id => SG().find(x => x.id === id);
const sgOpen = x => !['fini', 'refus'].includes(x.st);
const sgCat = k => (SG_CATS.find(c => c[0] === k) || ['', 'Autre'])[1];
const sgPill = x => { const s = SG_ST[x.st]; return `<span class="xs b" style="padding:4px 10px;border-radius:12px;background:${s[2]};color:${s[1]};white-space:nowrap">${s[0]}</span>`; };
const fmtD = iso => fromIso(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
let SGN = {};

function sgCard(x) {
  return `<a href="#signalement-${esc(x.id)}" class="card row g12" style="text-decoration:none;color:inherit;align-items:flex-start;padding:14px">
    ${x.photo ? `<img src="${x.photo}" alt="" style="width:52px;height:52px;border-radius:10px;object-fit:cover;flex:none">` : `<span style="width:52px;height:52px;border-radius:10px;background:var(--cream);display:flex;align-items:center;justify-content:center;flex:none;color:var(--navy)">${ic('tool', 22, 2.2)}</span>`}
    <div class="grow" style="min-width:0"><div class="row" style="justify-content:space-between;gap:8px;align-items:flex-start"><p class="b" style="font-size:15px">${esc(sgCat(x.cat))} · ${esc(FL_SHORT[x.fl] || '')}</p>${sgPill(x)}</div>
    <p class="small muted" style="margin-top:2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(x.desc)}</p>
    <p class="xs muted" style="margin-top:4px">${esc(x.id)} · ${fmtD(x.at)}${x.also ? ` · ${x.also + (S.sgAlso[x.id] ? 1 : 0)} personne${x.also + (S.sgAlso[x.id] ? 1 : 0) > 1 ? 's' : ''} concernée${x.also + (S.sgAlso[x.id] ? 1 : 0) > 1 ? 's' : ''}` : ''}</p></div></a>`;
}

/* ---------- nouveau signalement ---------- */
function vSignaler() {
  const open = SG().filter(x => sgOpen(x) && !x.mine && (!SGN.cat || x.cat === SGN.cat));
  return `<div class="scr" style="background:#fff"><form class="grow col pad g16" data-form="sgnew" novalidate>
    <div class="row g4">${backBtn('signalements', 'Annuler')}</div>
    <div><h1 tabindex="-1">Signaler un souci</h1><p class="small muted" style="margin-top:6px">Marie ou Zoé (Intermède) reçoivent le signalement et vous tiennent au courant à chaque étape.</p></div>
    <fieldset style="border:0;padding:0;margin:0"><legend class="b" style="margin-bottom:8px">Quel type de souci ?</legend>
      <div class="row g8" style="flex-wrap:wrap">${SG_CATS.map(([k, l]) => `<button type="button" class="chip" data-act="sgcat" data-k="${k}" aria-pressed="${SGN.cat === k}">${l}</button>`).join('')}</div></fieldset>
    ${SGN.cat && open.length ? `<div class="col g8" style="padding:12px;border-radius:14px;background:var(--osoft)"><p class="small b" style="color:var(--rust)">Déjà signalé, est-ce le même problème ?</p>${open.map(x => `<div class="row g10" style="align-items:center"><div class="grow" style="min-width:0"><p class="small b">${esc(FL_SHORT[x.fl] || '')} · ${esc(x.where)}</p><p class="xs muted">${esc(SG_ST[x.st][0])} · ${esc(x.desc)}</p></div><button type="button" class="btn ${S.sgAlso[x.id] ? '' : 'out'} sm" style="width:auto;background:${S.sgAlso[x.id] ? 'var(--navy)' : '#fff'}" data-act="sgalso" data-id="${esc(x.id)}" aria-pressed="${!!S.sgAlso[x.id]}">${S.sgAlso[x.id] ? ic('check', 15, 3) + ' Moi aussi' : 'Moi aussi'}</button></div>`).join('')}<p class="xs muted">« Moi aussi » vous ajoute au suivi sans créer de doublon.</p></div>` : ''}
    <fieldset style="border:0;padding:0;margin:0"><legend class="b" style="margin-bottom:8px">Où ?</legend>
      <div class="row g8" style="flex-wrap:wrap;margin-bottom:10px">${[['RDC', 'RDC'], ['R1', '1er'], ['R2', '2e'], ['R3', '3e'], ['X', 'Extérieur']].map(([k, l]) => `<button type="button" class="chip" data-act="sgfl" data-k="${k}" aria-pressed="${SGN.fl === k}">${l}</button>`).join('')}</div>
      <div class="field"><label for="sgw" class="sr">Précision du lieu</label><input id="sgw" data-in="sgn" data-k="where" value="${esc(SGN.where || '')}" placeholder="Bureau 124, couloir, toilettes côté rue…"></div></fieldset>
    <div class="field"><label for="sgd">Ce qui se passe</label><textarea id="sgd" rows="3" data-in="sgn" data-k="desc" placeholder="Depuis quand, ce que vous avez constaté…">${esc(SGN.desc || '')}</textarea></div>
    <div class="col g8"><p class="b">Photo</p>
      ${SGN.photo ? `<div style="position:relative;align-self:flex-start"><img src="${SGN.photo}" alt="Photo jointe" style="width:140px;height:140px;object-fit:cover;border-radius:14px;display:block"><button type="button" class="ib" data-act="sgnophoto" aria-label="Retirer la photo" style="position:absolute;top:-10px;right:-10px;background:var(--navy);color:#fff;width:36px;height:36px">${ic('x', 16, 3)}</button></div>`
        : `<label class="card row g12" style="cursor:pointer;border:1.5px dashed var(--line2);background:var(--paper);min-height:64px"><span style="width:40px;height:40px;border-radius:10px;background:var(--navy);color:#fff;display:flex;align-items:center;justify-content:center;flex:none">${ic('camera', 20, 2.4)}</span><span class="grow"><span class="b" style="display:block">Prendre ou joindre une photo</span><span class="xs muted">Facultatif, mais ça aide beaucoup</span></span><input type="file" accept="image/*" capture="environment" data-photo style="position:absolute;opacity:0;width:1px;height:1px"></label>`}</div>
    <fieldset style="border:0;padding:0;margin:0"><legend class="b" style="margin-bottom:8px">Urgence</legend>
      <div class="row" role="group" style="background:var(--paper);border-radius:12px;padding:4px;gap:4px">${SG_URG.map(([k, l]) => `<button type="button" data-act="sgurg" data-k="${k}" aria-pressed="${(SGN.urg || 'gene') === k}" style="flex:1;height:44px;border:0;border-radius:9px;font-weight:800;cursor:pointer;background:${(SGN.urg || 'gene') === k ? (k === 'danger' ? 'var(--rust)' : 'var(--navy)') : 'transparent'};color:${(SGN.urg || 'gene') === k ? '#fff' : 'var(--ink2)'}">${l}</button>`).join('')}</div>
      ${SGN.urg === 'danger' ? `<p class="small" style="color:var(--rust);margin-top:8px;font-weight:700">Danger immédiat (fuite de gaz, incendie, personne blessée) : appelez le 112. Prévenez ensuite Intermède.</p>` : ''}</fieldset>
    <button class="btn" type="submit">Envoyer à Intermède</button>
    <p class="demo">Prototype : rien n'est envoyé.</p>
  </form>${tabs('accueil')}</div>`;
}

/* ---------- liste ---------- */
function vSignalements() {
  const all = SG(), mine = all.filter(x => x.mine || S.sgAlso[x.id]), others = all.filter(x => !x.mine && !S.sgAlso[x.id] && sgOpen(x));
  return `<div class="scr" style="background:var(--paper)"><div class="grow col pad g14">
    <div class="row g4">${backBtn('accueil')}</div>
    <div><h1 tabindex="-1">Signalements</h1><p class="small muted" style="margin-top:4px">Suivez vos demandes, de l'envoi jusqu'à la réparation.</p></div>
    <button class="btn" data-act="signal">${ic('plus', 18, 3)} Signaler un souci</button>
    <section class="col g10"><h2>Mes signalements</h2>${mine.length ? mine.map(sgCard).join('') : `<p class="small muted">Aucun pour l'instant.</p>`}</section>
    ${others.length ? `<section class="col g10"><h2>En cours dans le lieu</h2><p class="small muted" style="margin-top:-4px">Déjà signalés par d'autres : inutile de les envoyer à nouveau.</p>${others.map(sgCard).join('')}</section>` : ''}
  </div>${tabs('accueil')}</div>`;
}

/* ---------- suivi d'un signalement ---------- */
function vSignalement(id) {
  const x = sgById(id); if (!x) return vSignalements();
  const done = new Set(x.log.map(l => l[0])), refus = x.st === 'refus';
  const steps = refus ? [SG_STEPS[0], ['refus', 'Non retenu', '']] : SG_STEPS.filter(s => !(s[0] === 'devis' && !done.has('devis') && ['planifie', 'encours', 'fini'].includes(x.st)) && !(s[0] === 'planifie' && !done.has('planifie') && ['encours', 'fini'].includes(x.st)));
  const cur = steps.findIndex(s => s[0] === x.st);
  const concerned = x.mine || S.sgAlso[x.id];
  return `<div class="scr" style="background:#fff"><div class="grow col pad g16">
    <div class="row" style="justify-content:space-between">${backBtn('signalements')}${sgPill(x)}</div>
    <div><p class="xs b muted">${esc(x.id)} · signalé le ${fmtD(x.at)}${x.demo ? ' · exemple' : ''}</p><h1 tabindex="-1" style="font-size:28px;margin-top:4px">${esc(sgCat(x.cat))}, ${esc(FL_SHORT[x.fl] || '')}</h1><p class="small muted" style="margin-top:4px">${esc(x.where || '')}</p></div>
    ${x.photo ? `<img src="${x.photo}" alt="Photo du problème" style="width:100%;max-height:260px;object-fit:cover;border-radius:16px">` : ''}
    <p style="color:var(--ink2)">${esc(x.desc)}</p>
    <div class="row g8" style="flex-wrap:wrap"><span class="xs b" style="padding:4px 10px;border-radius:12px;background:${x.urg === 'danger' ? 'var(--rust)' : 'var(--cream)'};color:${x.urg === 'danger' ? '#fff' : 'var(--ink2)'}">${esc((SG_URG.find(u => u[0] === x.urg) || ['', 'Gênant'])[1])}</span>${x.also ? `<span class="xs b" style="padding:4px 10px;border-radius:12px;background:var(--cream);color:var(--ink2)">${x.also + (S.sgAlso[x.id] ? 1 : 0) + (x.mine ? 0 : 0)} autre${x.also > 1 ? 's' : ''} personne${x.also > 1 ? 's' : ''} concernée${x.also > 1 ? 's' : ''}</span>` : ''}</div>
    <section class="col"><h2 style="margin-bottom:12px">Suivi</h2>
      <ol style="list-style:none;margin:0;padding:0">${steps.map((s, i) => { const lg = x.log.find(l => l[0] === s[0]), ok = i <= cur, last = i === steps.length - 1, now = i === cur;
        const dot = s[0] === 'refus' ? 'var(--muted)' : ok ? (s[0] === 'fini' ? 'var(--green)' : 'var(--navy)') : '#fff';
        return `<li class="row g12" style="align-items:stretch"><div class="col" style="align-items:center;width:24px;flex:none"><span style="width:${now ? 22 : 16}px;height:${now ? 22 : 16}px;margin-top:${now ? 0 : 3}px;border-radius:50%;background:${dot};border:2.5px solid ${ok ? dot : 'var(--line2)'};display:flex;align-items:center;justify-content:center;color:#fff;flex:none">${ok && !now ? ic('check', 10, 4) : ''}</span>${last ? '' : `<span style="flex:1;width:2.5px;background:${i < cur ? 'var(--navy)' : 'var(--line)'};margin:3px 0;min-height:18px"></span>`}</div>
          <div class="grow" style="padding-bottom:${last ? 0 : 14}px"><p class="b" style="font-size:15px;color:${ok ? 'var(--navy)' : 'var(--muted)'}">${esc(s[1])}${lg ? `<span class="xs muted" style="font-weight:600"> · ${fmtD(lg[1])}</span>` : ''}</p>${lg && lg[2] ? `<p class="small" style="margin-top:4px;padding:10px 12px;border-radius:12px;background:var(--paper);color:var(--ink2)">${esc(lg[2])}</p>` : !ok ? `<p class="xs muted">${esc(s[2])}</p>` : ''}</div></li>`; }).join('')}</ol>
    </section>
    ${concerned ? `<div class="row g12" style="padding:12px 14px;border-radius:14px;background:var(--oksoft)">${ic('bell', 20, 2.4, 'style="flex:none;color:var(--okt)"')}<p class="small" style="color:var(--okt);font-weight:700">Vous êtes prévenu·e à chaque étape, sur Slack ou par e-mail.</p></div>`
      : sgOpen(x) ? `<button class="btn out" data-act="sgalso" data-id="${esc(x.id)}">Moi aussi, je suis concerné·e</button>` : ''}
    ${x.mine && x.st === 'recu' ? `<button class="btn ghost sm" data-act="sgcancel" data-id="${esc(x.id)}" style="color:var(--rust)">Annuler ce signalement</button>` : ''}
  </div>${tabs('accueil')}</div>`;
}

/* ---------- côté Intermède : faire avancer une demande ---------- */
const SG_NEXT = { recu: [['valide', 'Valider'], ['refus', 'Ne pas retenir']], valide: [['devis', 'Demander un devis'], ['planifie', 'Planifier'], ['encours', 'En cours']], devis: [['planifie', 'Devis accepté · planifier']], planifie: [['encours', 'Intervention commencée']], encours: [['fini', 'Terminé']] };
function sgAdminItems() {
  return SG().filter(sgOpen).map(x => ({ k: 'sg-' + x.id, html: `<div class="row g12" style="align-items:flex-start">${x.photo ? `<img src="${x.photo}" alt="" style="width:40px;height:40px;border-radius:10px;object-fit:cover;flex:none">` : `<span class="logo" style="width:40px;height:40px;border-radius:10px;background:${x.urg === 'danger' ? 'var(--rust)' : 'var(--cream)'};color:${x.urg === 'danger' ? '#fff' : 'var(--navy)'}">${ic('tool', 20)}</span>`}<div class="grow"><p class="xs b" style="color:var(--rust);text-transform:uppercase;letter-spacing:.06em">Signalement · ${esc(SG_ST[x.st][0])}${x.urg !== 'gene' ? ' · ' + esc((SG_URG.find(u => u[0] === x.urg) || [])[1]) : ''}</p><p style="font-size:15px"><b>${esc(sgCat(x.cat))}, ${esc(FL_SHORT[x.fl] || '')}</b> · ${esc(x.desc)}</p><p class="xs muted">${esc(x.id)} · ${x.mine ? esc(S.user.name) : 'résident·e'}${x.also ? ' · ' + (x.also + (S.sgAlso[x.id] ? 1 : 0)) + ' concerné·e·s' : ''}</p></div></div>
    <div class="row g8" style="flex-wrap:wrap">${(SG_NEXT[x.st] || []).map(([st, l], i) => `<button class="btn ${i ? 'out' : ''} sm" style="width:auto" data-act="sgadv" data-id="${esc(x.id)}" data-st="${st}">${l}</button>`).join('')}<a class="btn ghost sm" style="width:auto" href="#signalement-${esc(x.id)}">Voir</a></div>` }));
}
function sgAdvSheet(id, st) {
  const x = sgById(id), lab = { valide: 'Valider la demande', refus: 'Ne pas retenir', devis: 'Demander un devis', planifie: 'Planifier l\'intervention', encours: 'Intervention commencée', fini: 'Marquer comme terminé' }[st];
  const ph = { valide: 'Merci, on s\'en occupe.', refus: 'Pourquoi : ce n\'est pas du ressort d\'Intermède, déjà prévu…', devis: 'Prestataire contacté, retour attendu sous…', planifie: 'Le chauffagiste passe jeudi matin.', encours: '', fini: 'Ce qui a été fait.' }[st];
  sheet(`<form class="col g14" data-form="sgadv" data-id="${esc(id)}" data-st="${st}"><h2>${lab}</h2><p class="small muted" style="margin-top:-6px">${esc(x.id)} · ${esc(sgCat(x.cat))}, ${esc(FL_SHORT[x.fl] || '')}</p>
    ${st === 'planifie' ? `<div class="field"><label for="sgdt">Date de l'intervention</label><input id="sgdt" type="date" value="${TODAY_ISO}"></div>` : ''}
    <div class="field"><label for="sgm">Message à la personne ${st === 'refus' ? '' : '(facultatif)'}</label><textarea id="sgm" rows="3" placeholder="${esc(ph)}" ${st === 'refus' ? 'required' : ''}></textarea></div>
    <p class="xs muted">${x.mine ? esc(S.user.name) : 'La personne'}${x.also ? ' et les ' + (x.also + (S.sgAlso[x.id] ? 1 : 0)) + ' autres concerné·e·s' : ''} ${x.also ? 'sont prévenu·e·s' : 'est prévenu·e'} sur Slack ou par e-mail.</p>
    <button class="btn" type="submit">${lab}</button><button type="button" class="btn ghost" data-act="close">Annuler</button></form>`);
}

/* photo : réduite à 900 px de côté avant stockage local */
document.addEventListener('change', e => {
  const t = e.target; if (!t.matches || !t.matches('[data-photo]') || !t.files[0]) return;
  const img = new Image(), url = URL.createObjectURL(t.files[0]);
  img.onload = () => { const k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); SGN.photo = c.toDataURL('image/jpeg', .72); URL.revokeObjectURL(url); render(); };
  img.onerror = () => toast('Impossible de lire cette image'); img.src = url;
});
document.addEventListener('input', e => { const t = e.target; if (t.dataset && t.dataset.in === 'sgn') SGN[t.dataset.k] = t.value; });

Object.assign(ACT, {
  signal: () => { SGN = { urg: 'gene' }; go('signaler'); },
  sgcat: t => { SGN.cat = SGN.cat === t.dataset.k ? '' : t.dataset.k; render(); },
  sgfl: t => { SGN.fl = t.dataset.k; render(); },
  sgurg: t => { SGN.urg = t.dataset.k; render(); },
  sgnophoto: () => { delete SGN.photo; render(); },
  sgalso: t => { const id = t.dataset.id; S.sgAlso = S.sgAlso || {}; if (S.sgAlso[id]) delete S.sgAlso[id]; else S.sgAlso[id] = true; save(); toast(S.sgAlso[id] ? 'Ajouté·e au suivi : vous serez prévenu·e' : 'Retiré·e du suivi'); render(); },
  sgcancel: t => { S.sg = S.sg.filter(x => x.id !== t.dataset.id); save(); toast('Signalement annulé'); go('signalements'); },
  sgadv: t => sgAdvSheet(t.dataset.id, t.dataset.st)
});
document.addEventListener('submit', e => {
  const f = e.target, k = f.dataset.form;
  if (k === 'sgnew') {
    e.preventDefault();
    if (!SGN.cat) { toast('Choisissez le type de souci'); return; }
    if (!SGN.fl) { toast('Indiquez l\'étage'); return; }
    if (!(SGN.desc || '').trim()) { toast('Décrivez le problème en quelques mots'); f.querySelector('#sgd').focus(); return; }
    const n = 413 + SG().filter(x => x.mine).length, x = { id: 'SG-0' + n, cat: SGN.cat, fl: SGN.fl, where: (SGN.where || '').trim(), desc: SGN.desc.trim(), urg: SGN.urg || 'gene', photo: SGN.photo || '', st: 'recu', at: TODAY_ISO, mine: true, also: 0, log: [['recu', TODAY_ISO, '']] };
    S.sg = S.sg || []; S.sg.unshift(x);
    try { save(); } catch (er) { delete x.photo; save(); }
    SGN = {}; toast(`Envoyé à Intermède · réf. ${x.id}`); go('signalement-' + x.id);
  }
  if (k === 'sgadv') {
    e.preventDefault();
    const id = f.dataset.id, st = f.dataset.st, msg = f.querySelector('#sgm').value.trim(), dt = f.querySelector('#sgdt');
    if (st === 'refus' && !msg) { toast('Expliquez pourquoi, la personne sera prévenue'); return; }
    const own = (S.sg || []).find(x => x.id === id), base = sgById(id);
    const log = base.log.concat([[st, TODAY_ISO, (dt ? 'Prévu le ' + fromIso(dt.value).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + '. ' : '') + msg]]);
    if (own) { own.st = st; own.log = log; } else { S.sgEdit[id] = { st, log }; }
    save(); closeSheet(); toast(`${SG_ST[st][0]} · ${base.mine ? 'vous êtes' : 'la personne est'} prévenu·e`); render();
  }
});

}
