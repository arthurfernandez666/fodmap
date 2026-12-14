/* FODMAP — application statique, sans dépendance. */
'use strict';

/* ---------- Référentiels ---------- */
const GROUPS = {
  fru: { label: 'Fructanes', short: 'fructanes', ex: 'blé, seigle, ail, oignon, poireau (blanc)' },
  gos: { label: 'GOS', short: 'GOS', ex: 'légumineuses : pois chiches, lentilles, haricots' },
  lac: { label: 'Lactose', short: 'lactose', ex: 'lait, yaourt, fromage frais, glace' },
  fx:  { label: 'Excès de fructose', short: 'fructose', ex: 'miel, pomme, poire, mangue, agave' },
  sor: { label: 'Sorbitol', short: 'sorbitol', ex: 'pomme, poire, pêche, avocat, chewing-gums' },
  man: { label: 'Mannitol', short: 'mannitol', ex: 'champignons, chou-fleur, céleri, patate douce' },
};
const CATS = [
  { id: 'legumes', label: 'Légumes', emo: '🥦' },
  { id: 'fruits', label: 'Fruits', emo: '🍓' },
  { id: 'feculents', label: 'Céréales & féculents', emo: '🍞' },
  { id: 'proteines', label: 'Viandes, poissons & œufs', emo: '🍗' },
  { id: 'laitiers', label: 'Produits laitiers & alternatives', emo: '🧀' },
  { id: 'legumineuses', label: 'Légumineuses, noix & graines', emo: '🫘' },
  { id: 'condiments', label: 'Condiments, sauces & épices', emo: '🧂' },
  { id: 'sucres', label: 'Sucres & desserts', emo: '🍫' },
  { id: 'boissons', label: 'Boissons', emo: '☕' },
  { id: 'plats', label: 'Plats & produits transformés', emo: '🍕' },
];
const CAT_BY_ID = Object.fromEntries(CATS.map(c => [c.id, c]));
const BASES = { 1: 'Essentiel', 2: 'Courant', 3: 'Complet' };
const LIGHT_LABEL = { v: 'OK', o: 'Limité', r: 'À éviter' };
const CONF_LABEL = { haute: 'Confiance haute', moyenne: 'Confiance moyenne', basse: 'Estimation (à vérifier)' };

/* ---------- Préférences (stockées sur l'appareil) ---------- */
const PREFS_KEY = 'fodmap.prefs.v1';
const prefs = (() => {
  const d = { base: 2, fav: [], tol: [] };
  try { return Object.assign(d, JSON.parse(localStorage.getItem(PREFS_KEY)) || {}); } catch { return d; }
})();
const favs = new Set(prefs.fav);
const tols = new Set(prefs.tol);
function savePrefs() {
  prefs.fav = [...favs]; prefs.tol = [...tols];
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch { /* mode privé */ }
}

/* ---------- État des filtres ---------- */
const state = { q: '', cat: '', light: '', group: '', fav: false, trap: false };

/* ---------- Utilitaires ---------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function norm(s) {
  return String(s).toLowerCase()
    .replace(/œ/g, 'oe').replace(/æ/g, 'ae')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}
const singular = w => (w.length > 3 && /[sx]$/.test(w)) ? w.slice(0, -1) : w;
function slug(s) { return norm(s).replace(/ /g, '-'); }
function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (cur[j] < best) best = cur[j];
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

/* ---------- Lecture des fichiers de données ---------- */
function parsePortion(raw) {
  const s = raw.trim();
  const i = s.lastIndexOf('=');
  if (i < 0) return null;
  const qte = s.slice(0, i).trim();
  const [feu, grp] = s.slice(i + 1).trim().split(':');
  const m = qte.match(/^(.*?)\s*\((.*)\)\s*$/);
  return {
    qte,
    main: m ? m[1] : qte,
    menage: m ? m[2] : '',
    feu: ['v', 'o', 'r'].includes(feu) ? feu : 'o',
    groups: grp ? grp.split(',').map(g => g.trim()).filter(g => GROUPS[g]) : [],
  };
}
function parseData(text, level) {
  const foods = [];
  let cat = 'legumes';
  for (const line of text.split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    if (t.startsWith('@')) { cat = t.slice(1).trim(); continue; }
    const f = t.split('|').map(x => x.trim());
    if (f.length < 3) continue;
    const food = {
      id: slug(f[0]), name: f[0], emoji: f[1] || '🍽️', cat, level,
      portions: f[2].split(';').map(parsePortion).filter(Boolean),
      syn: [], note: '', alts: [], trap: false, conf: 'haute',
    };
    for (const x of f.slice(3)) {
      if (x.startsWith('syn:')) food.syn = x.slice(4).split(',').map(s => s.trim()).filter(Boolean);
      else if (x.startsWith('note:')) food.note = x.slice(5).trim();
      else if (x.startsWith('alt:')) food.alts = x.slice(4).split(/,(?![^()]*\))/).map(s => s.trim()).filter(Boolean);
      else {
        if (x.includes('!')) food.trap = true;
        if (x.includes('??')) food.conf = 'basse';
        else if (x.includes('?')) food.conf = 'moyenne';
      }
    }
    if (!food.portions.length) continue;
    food.allGroups = [...new Set(food.portions.flatMap(p => p.groups))];
    food.keys = {
      name: norm(food.name).split(' '),
      syn: food.syn.flatMap(s => norm(s).split(' ')),
    };
    food.nameNorm = norm(food.name);
    food.synNorm = food.syn.map(norm);
    foods.push(food);
  }
  return foods;
}

/* ---------- Calcul des feux (avec tolérances) ---------- */
function effPortions(food) {
  return food.portions.map(p => {
    const perso = p.feu !== 'v' && p.groups.length > 0 && p.groups.every(g => tols.has(g));
    return { ...p, eff: perso ? 'v' : p.feu, perso };
  });
}
function summary(food) {
  const ps = effPortions(food);
  const perso = ps.some(p => p.perso);
  if (ps.every(p => p.eff === 'v')) {
    const last = ps[ps.length - 1];
    const text = (ps.length === 1 && /volont/i.test(last.qte)) ? 'À volonté' : `OK · ${last.main}`;
    return { light: 'v', text: '✅ ' + text, perso };
  }
  if (ps[0].eff === 'v') {
    let k = 0; while (k + 1 < ps.length && ps[k + 1].eff === 'v') k++;
    return { light: 'o', text: `⚠️ Max ${ps[k].main}`, perso };
  }
  if (ps[0].eff === 'o') return { light: 'o', text: `⚠️ Petite quantité · ${ps[0].main}`, perso };
  const g = food.allGroups.filter(x => !tols.has(x)).map(x => GROUPS[x].short);
  return { light: 'r', text: '⛔ À éviter' + (g.length ? ' · ' + g.join(', ') : ''), perso };
}

/* ---------- Recherche ---------- */
function tokenScore(tok, words) {
  let best = 0;
  const st = singular(tok);
  for (const w of words) {
    const sw = singular(w);
    let s = 0;
    if (w === tok || sw === st) s = 100;
    else if (w.startsWith(tok)) s = 80;
    else if (tok.length >= 3 && w.includes(tok)) s = 50;
    else if (tok.length >= 4) {
      const max = tok.length >= 6 ? 2 : 1;
      const d = lev(st, sw, max);
      if (d <= max) s = d === 1 ? 70 : 45;         // faute de frappe sur le mot entier (1 ou 2 lettres)
      else if (tok.length >= 5 && w.length > tok.length) {
        const dp = lev(tok, w.slice(0, tok.length), max);
        if (dp <= max) s = 30 - 12 * dp;            // début de mot avec faute
      }
    }
    if (s > best) best = s;
    if (best === 100) break;
  }
  return best;
}
function score(food, qn) {
  const toks = qn.split(' ').filter(Boolean);
  let total = 0;
  for (const t of toks) {
    const sn = tokenScore(t, food.keys.name);
    const ss = tokenScore(t, food.keys.syn) * 0.85;
    const s = Math.max(sn, ss);
    if (!s) return 0;
    total += s;
  }
  if (food.nameNorm === qn) total += 120;
  else if (food.nameNorm.startsWith(qn)) total += 60;
  else if (food.synNorm.some(s => s === qn)) total += 50;
  total -= 3 * Math.max(0, food.keys.name.length - toks.length); // à égalité, le nom le plus court d'abord
  return Math.max(1, total);
}

/* ---------- Données ---------- */
let ALL = [];
let BY_ID = new Map();
let BY_NAME = new Map();

function passFilters(f, { ignoreCat = false } = {}) {
  if (f.level > prefs.base) return false;
  if (!ignoreCat && state.cat && f.cat !== state.cat) return false;
  if (state.group && !f.allGroups.includes(state.group)) return false;
  if (state.fav && !favs.has(f.id)) return false;
  if (state.trap && !f.trap) return false;
  if (state.light && summary(f).light !== state.light) return false;
  return true;
}

/* ---------- Rendu ---------- */
const results = $('#results');

function cardHTML(f) {
  const s = summary(f);
  return `<button type="button" class="card ${s.light}" data-id="${f.id}" aria-label="${esc(f.name)} : ${esc(LIGHT_LABEL[s.light])}">
    <span class="emo" aria-hidden="true">${f.emoji}</span>
    <span class="body">
      <span class="name"><span class="t">${esc(f.name)}</span>${favs.has(f.id) ? '<span class="fav" aria-label="favori">★</span>' : ''}${f.trap ? '<span class="tag trap">piège</span>' : ''}${s.perso ? '<span class="tag perso">perso</span>' : ''}</span>
      <span class="sum">${esc(s.text)}</span>
    </span>
  </button>`;
}

function render() {
  const qn = norm(state.q);
  let list;
  if (qn) {
    list = ALL.filter(f => passFilters(f))
      .map(f => [f, score(f, qn)]).filter(([, s]) => s > 0)
      .sort((a, b) => b[1] - a[1] || a[0].name.localeCompare(b[0].name, 'fr'))
      .map(([f]) => f);
  } else {
    list = ALL.filter(f => passFilters(f)).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  }

  let html = '';
  if (!list.length) {
    html += `<div class="empty">${qn ? `Aucun aliment trouvé pour « ${esc(state.q)} ».` : 'Aucun aliment ne correspond à ces filtres.'}</div>`;
  } else if (qn || state.cat) {
    html += `<div class="grid">${list.map(cardHTML).join('')}</div>`;
  } else {
    for (const c of CATS) {
      const items = list.filter(f => f.cat === c.id);
      if (!items.length) continue;
      html += `<h2 class="section-title"><span aria-hidden="true">${c.emo}</span>${esc(c.label)} <span>· ${items.length}</span></h2>`;
      html += `<div class="grid">${items.map(cardHTML).join('')}</div>`;
    }
  }

  // Résultats présents dans une base plus large ?
  if (qn && prefs.base < 3) {
    const more = ALL.filter(f => f.level > prefs.base && score(f, qn) > 0).length;
    if (more) {
      html += `<div class="hint"><span>${more} autre${more > 1 ? 's' : ''} résultat${more > 1 ? 's' : ''} dans la base Complète.</span><button type="button" data-set-base="3">Afficher</button></div>`;
    }
  }
  html += `<p class="stats">${list.length} aliment${list.length > 1 ? 's' : ''} affiché${list.length > 1 ? 's' : ''} · base ${BASES[prefs.base]} (${ALL.filter(f => f.level <= prefs.base).length})</p>`;
  results.innerHTML = html;
  renderCatChips();
}

function renderCatChips() {
  const base = ALL.filter(f => passFilters(f, { ignoreCat: true }));
  const qn = norm(state.q);
  const pool = qn ? base.filter(f => score(f, qn) > 0) : base;
  const counts = {};
  for (const f of pool) counts[f.cat] = (counts[f.cat] || 0) + 1;
  const chips = [`<button type="button" class="chip" data-cat="" aria-pressed="${!state.cat}">Tout <span class="count">${pool.length}</span></button>`];
  for (const c of CATS) {
    if (!counts[c.id] && state.cat !== c.id) continue;
    chips.push(`<button type="button" class="chip" data-cat="${c.id}" aria-pressed="${state.cat === c.id}"><span aria-hidden="true">${c.emo}</span>${esc(c.label.split(/,| &/)[0])} <span class="count">${counts[c.id] || 0}</span></button>`);
  }
  $('#cat-chips').innerHTML = chips.join('');
}

function syncControls() {
  document.querySelectorAll('.segmented button').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.base === prefs.base)));
  document.querySelectorAll('#light-chips .chip').forEach(b => {
    const on = b.dataset.light ? state.light === b.dataset.light : state[b.dataset.flag];
    b.setAttribute('aria-pressed', String(!!on));
  });
  $('#group-filter').value = state.group;
  $('#group-filter').classList.toggle('active', !!state.group);
  $('#tol-dot').hidden = tols.size === 0;
  $('#search-clear').hidden = !state.q;
}

/* ---------- Fiche aliment ---------- */
const sheet = $('#sheet');

function resolveAlt(name) {
  const n = norm(name);
  return BY_NAME.get(n) || ALL.find(f => f.nameNorm.startsWith(n)) || null;
}

function renderSheet(f) {
  const s = summary(f);
  const ps = effPortions(f);
  const cat = CAT_BY_ID[f.cat];
  const portions = ps.map(p => `<li>
      <span class="pill ${p.eff}" aria-hidden="true"></span>
      <span class="q">${esc(p.main)}${p.menage ? `<small>${esc(p.menage)}</small>` : ''}</span>
      <span class="groups">${p.groups.map(g => `<span class="gtag${tols.has(g) ? ' tol' : ''}" title="${esc(GROUPS[g].label)}${tols.has(g) ? ' (toléré)' : ''}">${esc(GROUPS[g].label)}</span>`).join('')}</span>
      <span class="lbl ${p.eff}">${LIGHT_LABEL[p.eff]}${p.perso ? `<span class="was">${LIGHT_LABEL[p.feu]}</span>` : ''}</span>
    </li>`).join('');
  const alts = f.alts.map(a => {
    const t = resolveAlt(a);
    return t
      ? `<button type="button" data-alt="${t.id}"><span aria-hidden="true">${t.emoji}</span>${esc(t.name)}</button>`
      : `<span class="tag">${esc(a)}</span>`;
  }).join('');

  $('#sheet-body').innerHTML = `
    <div class="sheet-head">
      <span class="big-emo" aria-hidden="true">${f.emoji}</span>
      <div style="flex:1;min-width:0">
        <h2 id="sheet-title">${esc(f.name)}</h2>
        <div class="muted" style="font-size:.85rem">${cat ? esc(cat.label) : ''}</div>
      </div>
      <button type="button" class="star" data-fav="${f.id}" aria-pressed="${favs.has(f.id)}" aria-label="Favori">${favs.has(f.id) ? '★' : '☆'}</button>
      <button type="button" class="close" data-close aria-label="Fermer">✕</button>
    </div>
    <div class="verdict ${s.light}">${esc(s.text)}${s.perso ? ' <span class="tag perso">selon mes tolérances</span>' : ''}</div>
    <ul class="portions" aria-label="Portions">${portions}</ul>
    ${f.trap ? `<div class="box trap"><h4>⚠️ Piège</h4>Source de FODMAP souvent cachée ou inattendue : lisez bien les étiquettes.</div>` : ''}
    ${f.note ? `<div class="box"><h4>À savoir</h4>${esc(f.note)}</div>` : ''}
    ${alts ? `<div class="box"><h4>Alternatives</h4><div class="alts">${alts}</div></div>` : ''}
    <div class="meta">
      <span>${CONF_LABEL[f.conf]}</span>
      <span>Base : ${BASES[f.level]}</span>
      ${f.syn.length ? `<span>Aussi : ${esc(f.syn.join(', '))}</span>` : ''}
    </div>`;
}

function openFood(id, mode = 'push') {
  const f = BY_ID.get(id);
  if (!f) return;
  renderSheet(f);
  if (mode === 'push') history.pushState({ food: id }, '', '#' + id);
  else if (mode === 'replace') history.replaceState({ food: id }, '', '#' + id);
  if (!sheet.open) sheet.showModal();
  $('#sheet-body').scrollTop = 0;
}

sheet.addEventListener('close', () => {
  if (history.state && history.state.food) history.back();
});
window.addEventListener('popstate', e => {
  if (e.state && e.state.food) openFood(e.state.food, 'none');
  else if (sheet.open) sheet.close();
});
window.addEventListener('hashchange', () => {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h && BY_ID.has(h) && !sheet.open) openFood(h, 'replace');
});

/* ---------- Feuilles génériques ---------- */
document.querySelectorAll('dialog').forEach(d => {
  d.addEventListener('click', e => {
    if (e.target === d) d.close();                     // clic sur le fond
    if (e.target.closest('[data-close]')) d.close();
  });
});

sheet.addEventListener('click', e => {
  const fav = e.target.closest('[data-fav]');
  if (fav) {
    const id = fav.dataset.fav;
    favs.has(id) ? favs.delete(id) : favs.add(id);
    savePrefs(); renderSheet(BY_ID.get(id)); render();
    return;
  }
  const alt = e.target.closest('[data-alt]');
  if (alt) openFood(alt.dataset.alt, 'replace');
});

/* ---------- Tolérances ---------- */
function renderTol() {
  $('#tol-list').innerHTML = Object.entries(GROUPS).map(([k, g]) => `
    <label class="tol-item">
      <input type="checkbox" data-tol="${k}" ${tols.has(k) ? 'checked' : ''}>
      <span><strong>${esc(g.label)}</strong><small>${esc(g.ex)}</small></span>
    </label>`).join('');
}
$('#tol-list').addEventListener('change', e => {
  const k = e.target.dataset.tol;
  if (!k) return;
  e.target.checked ? tols.add(k) : tols.delete(k);
  savePrefs(); syncControls(); render();
});
$('#tol-reset').addEventListener('click', () => {
  tols.clear(); savePrefs(); renderTol(); syncControls(); render();
});
$('#btn-tol').addEventListener('click', () => { renderTol(); $('#tol-sheet').showModal(); });
$('#btn-help').addEventListener('click', () => $('#help-sheet').showModal());

/* ---------- Contrôles ---------- */
const search = $('#search');
let tSearch;
search.addEventListener('input', () => {
  clearTimeout(tSearch);
  tSearch = setTimeout(() => { state.q = search.value; syncControls(); render(); window.scrollTo({ top: 0 }); }, 80);
});
search.addEventListener('keydown', e => { if (e.key === 'Enter') search.blur(); });
$('#search-clear').addEventListener('click', () => { search.value = ''; state.q = ''; syncControls(); render(); search.focus(); });
document.addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement !== search && !document.querySelector('dialog[open]')) { e.preventDefault(); search.focus(); }
});

document.querySelector('.segmented').addEventListener('click', e => {
  const b = e.target.closest('[data-base]');
  if (!b) return;
  prefs.base = +b.dataset.base; savePrefs(); syncControls(); render();
});
$('#light-chips').addEventListener('click', e => {
  const b = e.target.closest('.chip');
  if (!b) return;
  if (b.dataset.light) state.light = state.light === b.dataset.light ? '' : b.dataset.light;
  else state[b.dataset.flag] = !state[b.dataset.flag];
  syncControls(); render();
});
$('#cat-chips').addEventListener('click', e => {
  const b = e.target.closest('[data-cat]');
  if (!b) return;
  state.cat = b.dataset.cat; render();
});
$('#group-filter').addEventListener('change', e => { state.group = e.target.value; syncControls(); render(); });

/* En-tête fixe, replié au défilement vers le bas (les filtres réapparaissent en remontant).
   La marge haute du contenu suit la hauteur de l'en-tête déplié : pas de saut de mise en page. */
(function compactHeader() {
  const top = document.querySelector('.top');
  const syncPad = () => { if (!top.classList.contains('compact')) document.body.style.paddingTop = top.offsetHeight + 'px'; };
  new ResizeObserver(syncPad).observe(top);
  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y < 120) top.classList.remove('compact');
    else if (y > lastY + 8) top.classList.add('compact');
    else if (y < lastY - 8) top.classList.remove('compact');
    lastY = y;
  }, { passive: true });
})();
results.addEventListener('click', e => {
  const c = e.target.closest('.card');
  if (c) return openFood(c.dataset.id);
  const b = e.target.closest('[data-set-base]');
  if (b) { prefs.base = +b.dataset.setBase; savePrefs(); syncControls(); render(); }
});

/* ---------- Démarrage ---------- */
(function initStatic() {
  $('#group-filter').insertAdjacentHTML('beforeend',
    Object.entries(GROUPS).map(([k, g]) => `<option value="${k}">Contient : ${esc(g.label)}</option>`).join(''));
  $('#help-groups').innerHTML = Object.values(GROUPS).map(g => `<li><strong>${esc(g.label)}</strong> : ${esc(g.ex)}</li>`).join('');
})();

async function init() {
  results.innerHTML = '<div class="empty">Chargement…</div>';
  syncControls();
  try {
    const texts = await Promise.all([1, 2, 3].map(n => fetch(`data/niveau-${n}.txt`).then(r => {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    })));
    ALL = texts.flatMap((t, i) => parseData(t, i + 1));
  } catch (err) {
    results.innerHTML = '<div class="empty">Impossible de charger la base d\'aliments. Vérifiez votre connexion puis rechargez la page.</div>';
    return;
  }
  // Identifiants uniques
  const seen = new Set();
  for (const f of ALL) { let id = f.id, n = 2; while (seen.has(id)) id = `${f.id}-${n++}`; f.id = id; seen.add(id); }
  BY_ID = new Map(ALL.map(f => [f.id, f]));
  BY_NAME = new Map(ALL.map(f => [f.nameNorm, f]));
  render();

  // Lien direct vers une fiche (#avocat)
  const h = decodeURIComponent(location.hash.slice(1));
  if (h && BY_ID.has(h)) {
    history.replaceState(null, '', location.pathname + location.search);
    openFood(h, 'push');
  }
}
init();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('service-worker.js').catch(() => {}));
}
