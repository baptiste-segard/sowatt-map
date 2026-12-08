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
  ['accueil', 'home', 'Accueil'], ['annuaire', 'users', 'Annuaire'], ['lieu', 'building', 'Le lieu'], ['reserver', 'cal', 'Salles'], ['moi', 'user', 'Moi']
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
    `<p class="small b" style="color:var(--rust)">${inv ? esc(inviterOf(inv.id)) + ' vous invite · ' : ''}Pourquoi cette appli ?</p>
     <h1 tabindex="-1" style="font-size:32px">On se croise tous les jours sans vraiment se connaître</h1>
     <p style="color:var(--ink2)">Au So Watt, une graphiste travaille à deux portes d'un studio son, une association cherche l'atelier qui saura réparer ses objets. L'appli rend ces savoir-faire visibles, pour que les collaborations naissent ici plutôt qu'ailleurs.</p>`);
  const s2 = slide('var(--green)', `${burst(240, '#FA643C', 'position:absolute;left:-60px;top:20px')}<div style="position:absolute;right:24px;top:calc(env(safe-area-inset-top) + 40px);display:flex;flex-direction:column;gap:10px;width:62%">${['Annuaire', 'Plan des étages', 'Salles', 'Badges'].map((t, i) => `<span style="background:var(--cream);color:var(--navy);border-radius:14px;padding:10px 14px;font-weight:800;font-size:14px;transform:rotate(${[-2, 1.5, -1, 2][i]}deg);box-shadow:0 3px 10px rgba(11,48,73,.15)">${t}</span>`).join('')}</div>`,
    `<p class="small b" style="color:var(--rust)">Ce que vous y gagnez</p>
     <h1 tabindex="-1" style="font-size:32px">Le quotidien du lieu, au même endroit</h1>
     <div class="col g12">${why('users', 'var(--okt)', 'var(--oksoft)', 'Trouver qui fait quoi', 'Une structure, une personne, un savoir-faire : en deux secondes, et où la trouver dans le bâtiment.')}
     ${why('cal', 'var(--rust)', 'var(--osoft)', 'Réserver une salle', 'Sans courir après le planning sur la porte.')}
     ${why('badge', 'var(--navy)', 'var(--cream)', 'Gérer les badges', 'Demander un badge, déclarer une perte, le rendre au départ.')}</div>`);
  const s3 = slide('var(--navy)', `${burst(220, '#FA643C', 'position:absolute;right:-50px;top:-30px')}${zz(110, '#4AAA83', 'position:absolute;left:24px;bottom:24px')}<div style="position:absolute;left:24px;top:calc(env(safe-area-inset-top) + 40px);width:88px;height:88px;border-radius:24px;background:var(--cream);display:flex;align-items:center;justify-content:center;color:var(--navy)">${ic('check', 44, 3)}</div>`,
    `<p class="small b" style="color:var(--rust)">Ce qu'on vous demande</p>
     <h1 tabindex="-1" style="font-size:32px">5 minutes pour une fiche juste</h1>
     <p style="color:var(--ink2)">Les fiches viennent du tableur d'Intermède : certaines sont datées ou incomplètes. Personne ne connaît votre activité mieux que vous.</p>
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
    <section class="col g10"><h2>Mes réservations</h2>
      ${bk.length ? bk.slice(0, 3).map(b => { const c = roomById(b.room), d = fromIso(b.date), sl = SLOTS.find(s => s[0] === b.slot); return `<div class="card row g14"><div style="width:52px;flex:none;text-align:center;padding:6px 0;border-radius:12px;background:var(--cream)"><p class="xs b" style="color:var(--rust);text-transform:uppercase">${esc(d.toLocaleDateString('fr-FR', { weekday: 'short' }))}</p><p class="disp" style="font-size:22px">${d.getDate()}</p></div><div class="grow"><p class="b">${esc(c ? c.name : b.room)} · ${esc(FL_SHORT[c && c.floor] || '')}</p><p class="small muted">${esc(sl[1])}, ${esc(sl[2])}${b.ext ? ' · public extérieur' : ''}</p></div><button class="ib" data-act="unbook" data-k="${esc(b.k)}" aria-label="Annuler cette réservation">${ic('x', 20)}</button></div>`; }).join('')
      : `<a href="#reserver" class="card row g12" style="text-decoration:none;color:inherit;border:1.5px dashed var(--line2);background:transparent"><span class="muted">${ic('plus')}</span><p>Aucune réservation à venir. <b>Réserver une salle</b></p></a>`}
    </section>
    <section class="col g10"><div class="row" style="justify-content:space-between;align-items:baseline;gap:12px"><h2>À venir chez les résident·e·s</h2>${ev.length > 1 ? `<a href="#agenda" class="b small" style="min-height:44px;display:flex;align-items:center;white-space:nowrap;padding-left:8px">Tout voir (${ev.length})</a>` : ''}</div>
      ${ev.length ? `<ul class="evs">${ev.map(({ a, o }) => `<li>${evCard(a, o)}</li>`).join('')}</ul>` : '<p class="muted small">Rien d\'annoncé pour l\'instant.</p>'}
    </section>
  </div>${tabs('accueil')}</div>`;
}
function signalSheet() {
  sheet(`<form class="col g14" data-form="signal"><h2>Signaler un souci</h2>
    <div class="chips" style="margin:0;padding:0;flex-wrap:wrap">${['Chauffage', 'Propreté', 'Poubelles', 'Wifi', 'Salle de réunion', 'Autre'].map((c, i) => `<button type="button" class="chip" data-act="chip1" aria-pressed="${i === 0}">${c}</button>`).join('')}</div>
    <div class="field"><label for="sg">Ce qui se passe</label><textarea id="sg" placeholder="Où, depuis quand…" required></textarea></div>
    <button class="btn" type="submit">Envoyer à Intermède</button><button type="button" class="btn ghost" data-act="close">Annuler</button><p class="demo">Prototype : rien n'est envoyé.</p></form>`);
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
  else html = ({ connexion: vConnexion, email: vEmail, code: vCode, structure: vStructure, choisir: vChoisir, installer: vInstaller, accueil: vAccueil, annuaire: vAnnuaire, lieu: () => vLieu(), reserver: vReserver, moi: vMoi, confirmer: vConfirmer, equipe: vEquipe, intermede: vIntermede, pourquoi: vPourquoi, agenda: vAgenda }[h] || vAccueil)();
  app.innerHTML = html; frTypo(app);
  if (h === 'annuaire') document.getElementById('res').innerHTML = annList();
  if (h.startsWith('lieu')) requestAnimationFrame(centerSel);
  if (h !== lastRoute) { window.scrollTo(0, 0); const t = app.querySelector('h1'); if (t && lastRoute) t.focus({ preventScroll: true }); }
  if (h === 'code') startResend();
  if (h === 'pourquoi') { const ob = document.getElementById('ob'); ob.addEventListener('scroll', () => { clearTimeout(ob._t); ob._t = setTimeout(obSync, 60); }, { passive: true }); obSync(); }
  lastRoute = h;
  const TOP = { connexion: '#FA643C', email: '#FFFFFF', code: '#FFFFFF', structure: '#FFFFFF', choisir: '#FFFFFF', installer: '#FFFFFF', accueil: '#F7F1EC', annuaire: '#FFFFFF', lieu: '#F2EAE4', reserver: '#FFFFFF', moi: '#F7F1EC', equipe: '#F7F1EC', confirmer: '#FFFFFF', intermede: '#0B3049', pourquoi: '#FA643C', agenda: '#F7F1EC' };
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
  signal: signalSheet,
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
  if (k === 'signal') { closeSheet(); toast('Signalement envoyé à Intermède'); }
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
Promise.all([fetch('data/occupants.json').then(r => r.json()), fetch('data/common.json').then(r => r.json())]).then(([o, c]) => {
  O = o.sort((a, b) => a.name.localeCompare(b.name, 'fr')); C = c; O.forEach(x => { BYID[x.id] = x; });
  render();
}).catch(() => { app.innerHTML = '<div class="scr pad"><h1>Oups</h1><p class="muted" style="margin-top:12px">Les données n\'ont pas pu être chargées. Rechargez la page.</p></div>'; });
try { if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|claudeusercontent/.test(location.host)) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
}
