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
  { id: 'proteines', label: 'Protéines', emo: '🍗' },
  { id: 'laitiers', label: 'Produits laitiers & alternatives', emo: '🧀' },
  { id: 'legumineuses', label: 'Légumineuses, noix & graines', emo: '🫘' },
  { id: 'condiments', label: 'Condiments, sauces & épices', emo: '🧂' },
  { id: 'sucres', label: 'Sucres & desserts', emo: '🍫' },
  { id: 'boissons', label: 'Boissons', emo: '☕' },
  { id: 'plats', label: 'Plats & produits transformés', emo: '🍕' },
];
const CAT_BY_ID = Object.fromEntries(CATS.map(c => [c.id, c]));
// Le titre et l'icône des protéines suivent le régime choisi (il ne reste pas de viande en végétarien).
const PROT_BY_DIET = {
  tout: { label: 'Protéines : viandes, poissons, œufs & tofu', emo: '🍗' },
  pesc: { label: 'Protéines : poissons, fruits de mer, œufs & tofu', emo: '🐟' },
  vege: { label: 'Protéines : œufs, tofu & tempeh', emo: '🥚' },
  vegan: { label: 'Protéines végétales : tofu, tempeh & seitan', emo: '🌱' },
};
const catLabel = c => (c.id === 'proteines' ? PROT_BY_DIET[prefs.diet] || PROT_BY_DIET.tout : c).label;
const catEmo = c => (c.id === 'proteines' ? PROT_BY_DIET[prefs.diet] || PROT_BY_DIET.tout : c).emo;
const catShort = c => catLabel(c).split(/ :|,| &/)[0];
const BASES = { 1: 'Essentiel', 2: 'Courant', 3: 'Complet' };
const LIGHT_LABEL = { v: 'OK', y: 'OK dosé', o: 'Limité', r: 'À éviter' };
const CONF_LABEL = { haute: 'Confiance haute', moyenne: 'Confiance moyenne', basse: 'Estimation (à vérifier)' };

// Numéro de version lu sur l'adresse de ce script (app.js?v=N) : les données sont
// chargées avec le même numéro, pour ne jamais mélanger code récent et données anciennes.
const ASSET_V = new URL(document.currentScript.src).searchParams.get('v') || '0';

/* ---------- Préférences (stockées sur l'appareil) ---------- */
const PREFS_KEY = 'fodmap.prefs.v1';
const prefs = (() => {
  const d = { base: 2, fav: [], tol: [], strict: false, diet: 'vege', tab: 'aliments' };
  try { return Object.assign(d, JSON.parse(localStorage.getItem(PREFS_KEY)) || {}); } catch { return d; }
})();
const favs = new Set(prefs.fav);
const tols = new Set(prefs.tol);
function savePrefs() {
  prefs.fav = [...favs]; prefs.tol = [...tols];
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch { /* mode privé */ }
}

/* ---------- État des filtres ---------- */
// quick : filtres rapides cumulatifs (v, y, o, r, fav, trap) ; vide = « Tout »
const state = { q: '', cat: '', quick: new Set(), group: '' };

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
      syn: [], note: '', alts: [], trap: false, conf: 'haute', diet: 'vegan',
    };
    for (const x of f.slice(3)) {
      if (x.startsWith('syn:')) food.syn = x.slice(4).split(',').map(s => s.trim()).filter(Boolean);
      else if (x.startsWith('note:')) food.note = x.slice(5).trim();
      else if (x.startsWith('régime:')) food.diet = /omni/.test(x) ? 'omni' : /pisci/.test(x) ? 'pesc' : 'vege';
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

/* ---------- Calcul des feux (avec tolérances et mode strict) ---------- */
const isFree = p => /volont/i.test(p.qte);
/* Mode strict : un vert qui n'est valable que jusqu'à une quantité donnée devient jaune (« OK dosé »).
   Seul « à volonté » reste vert. */
function effPortions(food) {
  return food.portions.map(p => {
    const perso = p.feu !== 'v' && p.groups.length > 0 && p.groups.every(g => tols.has(g));
    const eff = perso ? 'v' : p.feu;
    const disp = eff === 'v' && prefs.strict && !isFree(p) ? 'y' : eff;
    return { ...p, eff, disp, perso };
  });
}
function summary(food) {
  const ps = effPortions(food);
  const perso = ps.some(p => p.perso);
  if (ps.every(p => p.eff === 'v')) {
    const last = ps[ps.length - 1];
    if (ps.length === 1 && isFree(last)) return { light: 'v', text: '✅ À volonté', perso };
    if (prefs.strict) return { light: 'y', text: `🟡 OK jusqu'à ${last.main}`, perso };
    return { light: 'v', text: `✅ OK · ${last.main}`, perso };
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

/* ---------- Régime ---------- */
const DIET_LABEL = { pesc: 'Piscivore', vege: 'Végétarien', vegan: 'Végétalien', tout: 'Tout' };
// Un aliment convient si son régime est au moins aussi restrictif que celui choisi.
const DIET_RANK = { vegan: 0, vege: 1, pesc: 2, omni: 3 };
const dietOK = f => prefs.diet === 'tout' || DIET_RANK[f.diet] <= DIET_RANK[prefs.diet];
const recipeDietOK = r => r.ings.every(i => !i.foodId || dietOK(BY_ID.get(i.foodId)));
// Mode strict : une recette n'apparaît que si tous ses ingrédients sont verts « à volonté »
// (summary() renvoie 'y' pour un ingrédient seulement OK jusqu'à une quantité).
const recipeStrictOK = r => !prefs.strict || r.ings.every(i => !i.foodId || summary(BY_ID.get(i.foodId)).light === 'v');
const recipeOK = r => recipeDietOK(r) && recipeStrictOK(r);

function passFilters(f, { ignoreCat = false, ignoreDiet = false } = {}) {
  if (f.level > prefs.base) return false;
  if (!ignoreDiet && !dietOK(f)) return false;
  if (!ignoreCat && state.cat && f.cat !== state.cat) return false;
  if (state.group && !f.allGroups.includes(state.group)) return false;
  if (state.quick.size) {
    // Cumulatif : l'aliment s'affiche s'il correspond à au moins un filtre sélectionné
    const q = state.quick;
    const hit = (q.has('fav') && favs.has(f.id)) || (q.has('trap') && f.trap) || q.has(summary(f).light);
    if (!hit) return false;
  }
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
      html += `<h2 class="section-title"><span aria-hidden="true">${catEmo(c)}</span>${esc(catLabel(c))} <span>· ${items.length}</span></h2>`;
      html += `<div class="grid">${items.map(cardHTML).join('')}</div>`;
    }
  }

  // Résultats masqués par le régime ?
  if (qn && prefs.diet !== 'tout') {
    const hid = ALL.filter(f => !dietOK(f) && passFilters(f, { ignoreDiet: true }) && score(f, qn) > 0).length;
    if (hid) {
      html += `<div class="hint"><span>${hid} résultat${hid > 1 ? 's' : ''} masqué${hid > 1 ? 's' : ''} par le régime ${DIET_LABEL[prefs.diet]}.</span><button type="button" data-set-diet="tout">Afficher</button></div>`;
    }
  }
  // Résultats présents dans une base plus large ?
  if (qn && prefs.base < 3) {
    const more = ALL.filter(f => f.level > prefs.base && score(f, qn) > 0).length;
    if (more) {
      html += `<div class="hint"><span>${more} autre${more > 1 ? 's' : ''} résultat${more > 1 ? 's' : ''} dans la base Complète.</span><button type="button" data-set-base="3">Afficher</button></div>`;
    }
  }
  html += `<p class="stats">${list.length} aliment${list.length > 1 ? 's' : ''} affiché${list.length > 1 ? 's' : ''} · base ${BASES[prefs.base]} (${ALL.filter(f => f.level <= prefs.base).length})${prefs.diet !== 'tout' ? ' · ' + DIET_LABEL[prefs.diet].toLowerCase() : ''}</p>`;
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
    chips.push(`<button type="button" class="chip" data-cat="${c.id}" aria-pressed="${state.cat === c.id}"><span aria-hidden="true">${catEmo(c)}</span>${esc(catShort(c))} <span class="count">${counts[c.id] || 0}</span></button>`);
  }
  $('#cat-chips').innerHTML = chips.join('');
}

function syncControls() {
  const cur = { base: String(prefs.base), mode: prefs.strict ? 'strict' : 'normal', diet: prefs.diet };
  document.querySelectorAll('.segmented[data-pref]').forEach(g => g.querySelectorAll('button').forEach(b =>
    b.setAttribute('aria-checked', String(b.dataset.value === cur[g.dataset.pref]))));
  if (!prefs.strict) state.quick.delete('y');
  $('[data-light="y"]').hidden = !prefs.strict;
  document.querySelectorAll('#light-chips .chip[data-light], #light-chips .chip[data-flag]').forEach(b => {
    b.setAttribute('aria-pressed', String(state.quick.has(b.dataset.light || b.dataset.flag)));
  });
  $('[data-quick-all]').setAttribute('aria-pressed', String(state.quick.size === 0));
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
      <span class="pill ${p.disp}" aria-hidden="true"></span>
      <span class="q">${esc(p.main)}${p.menage ? `<small>${esc(p.menage)}</small>` : ''}</span>
      <span class="groups">${p.groups.map(g => `<span class="gtag${tols.has(g) ? ' tol' : ''}" title="${esc(GROUPS[g].label)}${tols.has(g) ? ' (toléré)' : ''}">${esc(GROUPS[g].label)}</span>`).join('')}</span>
      <span class="lbl ${p.disp}">${LIGHT_LABEL[p.disp]}${p.perso ? `<span class="was">${LIGHT_LABEL[p.feu]}</span>` : ''}</span>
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
        <div class="muted" style="font-size:.85rem">${cat ? esc(catLabel(cat)) : ''}</div>
      </div>
      <button type="button" class="star" data-fav="${f.id}" aria-pressed="${favs.has(f.id)}" aria-label="Favori">${favs.has(f.id) ? '★' : '☆'}</button>
      <button type="button" class="close" data-close aria-label="Fermer">✕</button>
    </div>
    <div class="verdict ${s.light}">${esc(s.text)}${s.perso ? ' <span class="tag perso">selon mes tolérances</span>' : ''}</div>
    <ul class="portions" aria-label="Portions">${portions}</ul>
    ${f.trap ? `<div class="box trap"><h4>⚠️ Piège</h4>Source de FODMAP souvent cachée ou inattendue : lisez bien les étiquettes.</div>` : ''}
    ${f.note ? `<div class="box"><h4>À savoir</h4>${esc(f.note)}</div>` : ''}
    ${alts ? `<div class="box"><h4>Alternatives</h4><div class="alts">${alts}</div></div>` : ''}
    ${(() => {
      const n = RECIPES.filter(r => recipeOK(r) && r.ings.some(i => i.foodId === f.id)).length;
      return n ? `<button type="button" class="btn-recipes" data-show-recipes="${f.id}">🍲 Voir ${n > 1 ? `les ${n} recettes` : 'la recette'} avec cet aliment</button>` : '';
    })()}
    <div class="meta">
      <span>${{ vegan: '🌱 Végétalien', vege: '🥚 Végétarien', pesc: '🐟 Piscivore (poisson ou fruits de mer)', omni: '🍖 Contient de la viande' }[f.diet]}</span>
      <span>${CONF_LABEL[f.conf]}</span>
      <span>Base : ${BASES[f.level]}</span>
      ${f.syn.length ? `<span>Aussi : ${esc(f.syn.join(', '))}</span>` : ''}
    </div>`;
}

let sheetCurrent = null; // { kind: 'food' | 'recipe', id }
function openSheet(kind, id, mode = 'push') {
  const item = kind === 'recipe' ? RBY_ID.get(id) : BY_ID.get(id);
  if (!item) return;
  sheetCurrent = { kind, id };
  kind === 'recipe' ? renderRecipeSheet(item) : renderSheet(item);
  const st = { [kind]: id };
  const hash = '#' + (kind === 'recipe' ? 'recette-' : '') + id;
  if (mode === 'push') history.pushState(st, '', hash);
  else if (mode === 'replace') history.replaceState(st, '', hash);
  if (!sheet.open) sheet.showModal();
  $('#sheet-body').scrollTop = 0;
}
const openFood = (id, mode) => openSheet('food', id, mode);
function refreshSheet() {
  if (!sheet.open || !sheetCurrent) return;
  const { kind, id } = sheetCurrent;
  kind === 'recipe' ? renderRecipeSheet(RBY_ID.get(id)) : renderSheet(BY_ID.get(id));
}
function openFromHash(mode) {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('recette-') && RBY_ID.has(h.slice(8))) { setTab('recettes'); openSheet('recipe', h.slice(8), mode); return true; }
  if (h && BY_ID.has(h)) { openSheet('food', h, mode); return true; }
  return false;
}

sheet.addEventListener('close', () => {
  sheetCurrent = null;
  if (history.state && (history.state.food || history.state.recipe)) history.back();
});
window.addEventListener('popstate', e => {
  if (e.state && e.state.food) openSheet('food', e.state.food, 'none');
  else if (e.state && e.state.recipe) openSheet('recipe', e.state.recipe, 'none');
  else if (sheet.open) sheet.close();
});
window.addEventListener('hashchange', () => { if (!sheet.open) openFromHash('replace'); });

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
  if (alt) return openFood(alt.dataset.alt, 'replace');
  const ing = e.target.closest('[data-food]');
  if (ing) return openFood(ing.dataset.food, 'replace');
  const show = e.target.closest('[data-show-recipes]');
  if (show) {
    rstate.ing = show.dataset.showRecipes; rstate.type = '';
    search.value = ''; state.q = '';
    sheet.close();
    setTab('recettes');
  }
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
  savePrefs(); syncControls(); renderAll();
});
$('#tol-reset').addEventListener('click', () => {
  tols.clear(); savePrefs(); renderTol(); syncControls(); renderAll();
});
$('#btn-tol').addEventListener('click', () => { renderTol(); $('#tol-sheet').showModal(); });
$('#btn-help').addEventListener('click', () => $('#help-sheet').showModal());

/* ---------- Contrôles ---------- */
const search = $('#search');
let tSearch;
search.addEventListener('input', () => {
  clearTimeout(tSearch);
  tSearch = setTimeout(() => { state.q = search.value; syncControls(); renderAll(); window.scrollTo({ top: 0 }); }, 80);
});
search.addEventListener('keydown', e => { if (e.key === 'Enter') search.blur(); });
$('#search-clear').addEventListener('click', () => { search.value = ''; state.q = ''; syncControls(); renderAll(); search.focus(); });
document.addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement !== search && !document.querySelector('dialog[open]')) { e.preventDefault(); search.focus(); }
});

document.querySelector('.row.controls').addEventListener('click', e => {
  const b = e.target.closest('.segmented[data-pref] button');
  if (!b) return;
  const k = b.closest('[data-pref]').dataset.pref, v = b.dataset.value;
  if (k === 'base') prefs.base = +v;
  else if (k === 'mode') prefs.strict = v === 'strict';
  else prefs.diet = v;
  savePrefs(); syncControls(); renderAll(); refreshSheet();
});
$('#light-chips').addEventListener('click', e => {
  if (e.target.closest('[data-quick-all]')) {
    state.quick.clear(); syncControls(); render(); return;
  }
  const b = e.target.closest('.chip[data-light], .chip[data-flag]');
  if (!b) return;
  const k = b.dataset.light || b.dataset.flag;
  state.quick.has(k) ? state.quick.delete(k) : state.quick.add(k);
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
  const d = e.target.closest('[data-set-diet]');
  if (d) { prefs.diet = d.dataset.setDiet; savePrefs(); syncControls(); render(); }
});

/* ---------- Recettes ---------- */
const RTYPES = [
  { id: 'petit-dejeuner', label: 'Petit-déjeuner', emo: '🥣' },
  { id: 'plat', label: 'Plats', emo: '🍽️' },
  { id: 'entree', label: 'Entrées & salades', emo: '🥗' },
  { id: 'dessert', label: 'Desserts', emo: '🍰' },
  { id: 'en-cas', label: 'En-cas', emo: '🍌' },
  { id: 'base', label: 'Sauces & bases', emo: '🫙' },
];
const RTYPE_BY_ID = Object.fromEntries(RTYPES.map(t => [t.id, t]));
let RECIPES = [];
let RBY_ID = new Map();
const rstate = { type: '', ing: '' };
const recipesEl = $('#recipes');

function parseRecipes(text) {
  const out = [];
  let r = null;
  for (const line of text.split('\n')) {
    const t = line.trim();
    if (!t || (t.startsWith('#') && !t.startsWith('## '))) continue;
    if (t.startsWith('## ')) {
      r = { title: t.slice(3).trim(), emoji: '🍽️', type: 'plat', temps: '', portions: '', ings: [], steps: [], tip: '' };
      r.id = slug(r.title);
      out.push(r);
      continue;
    }
    if (!r) continue;
    if (t.startsWith('- ')) {
      const [qty, name, prec] = t.slice(2).split('|').map(x => x.trim());
      const food = BY_NAME.get(norm(name || ''));
      r.ings.push({ qty, name: food ? food.name : name, foodId: food ? food.id : '', prec: prec || '' });
    } else if (/^\d+\.\s/.test(t)) {
      r.steps.push(t.replace(/^\d+\.\s*/, ''));
    } else {
      const i = t.indexOf(':');
      if (i < 0) continue;
      const k = t.slice(0, i).trim(), v = t.slice(i + 1).trim();
      if (k === 'astuce') r.tip = v;
      else if (k in r) r[k] = v;
    }
  }
  for (const x of out) {
    x.keys = norm(x.title).split(' ');
    x.ingKeys = x.ings.flatMap(i => {
      const f = BY_ID.get(i.foodId);
      return norm(i.name + ' ' + (f ? f.syn.join(' ') : '')).split(' ');
    });
  }
  return out;
}

function recipeScore(r, qn) {
  let total = 0;
  for (const t of qn.split(' ').filter(Boolean)) {
    const s = Math.max(tokenScore(t, r.keys), tokenScore(t, r.ingKeys) * 0.9);
    if (!s) return 0;
    total += s;
  }
  return total;
}

function recipePass(r, { ignoreType = false, ignoreDiet = false } = {}) {
  if (!ignoreDiet && !recipeDietOK(r)) return false;
  if (!recipeStrictOK(r)) return false;
  if (!ignoreType && rstate.type && r.type !== rstate.type) return false;
  if (rstate.ing && !r.ings.some(i => i.foodId === rstate.ing)) return false;
  return true;
}

function recipeCardHTML(r) {
  const t = RTYPE_BY_ID[r.type];
  const ings = r.ings.filter(i => i.foodId).map(i => {
    const n = esc(i.name);
    return i.foodId === rstate.ing ? `<mark>${n}</mark>` : n;
  });
  return `<button type="button" class="rcard" data-recipe="${r.id}">
    <span class="remo" aria-hidden="true">${r.emoji}</span>
    <span class="rbody">
      <span class="rtitle">${esc(r.title)}</span>
      <span class="rmeta" style="display:block">⏱ ${esc(r.temps)} · 👤 ${esc(r.portions)} pers.${t ? ' · ' + esc(t.label) : ''}</span>
      <span class="ring">${[...new Set(ings)].join(', ')}</span>
    </span>
  </button>`;
}

function renderRecipes() {
  if (!RECIPES.length) { recipesEl.innerHTML = '<div class="empty">Chargement des recettes…</div>'; return; }
  const qn = norm(state.q);
  let list = RECIPES.filter(r => recipePass(r));
  if (qn) {
    list = list.map(r => [r, recipeScore(r, qn)]).filter(([, s]) => s > 0)
      .sort((a, b) => b[1] - a[1] || a[0].title.localeCompare(b[0].title, 'fr')).map(([r]) => r);
  }
  const food = rstate.ing && BY_ID.get(rstate.ing);
  let html = '';
  if (food) {
    html += `<div class="hint"><span>${food.emoji} Recettes avec <strong>${esc(food.name)}</strong></span><button type="button" data-clear-ing>Toutes les recettes</button></div>`;
  }
  if (!list.length) {
    html += `<div class="empty">Aucune recette ${food ? `avec ${esc(food.name)} ` : ''}${qn ? `pour « ${esc(state.q)} » ` : ''}pour l'instant.</div>`;
  } else if (qn || rstate.type) {
    html += `<div class="rgrid">${list.map(recipeCardHTML).join('')}</div>`;
  } else {
    for (const t of RTYPES) {
      const items = list.filter(r => r.type === t.id);
      if (!items.length) continue;
      html += `<h2 class="section-title"><span aria-hidden="true">${t.emo}</span>${esc(t.label)} <span>· ${items.length}</span></h2>`;
      html += `<div class="rgrid">${items.map(recipeCardHTML).join('')}</div>`;
    }
  }
  if (prefs.diet !== 'tout') {
    const hid = RECIPES.filter(r => !recipeDietOK(r) && recipePass(r, { ignoreDiet: true }) && (!qn || recipeScore(r, qn) > 0)).length;
    if (hid) html += `<div class="hint"><span>${hid} recette${hid > 1 ? 's' : ''} masquée${hid > 1 ? 's' : ''} par le régime ${DIET_LABEL[prefs.diet]}.</span><button type="button" data-set-diet="tout">Afficher</button></div>`;
  }
  html += `<p class="stats">${list.length} recette${list.length > 1 ? 's' : ''} sur ${RECIPES.length}${prefs.diet !== 'tout' ? ' · ' + DIET_LABEL[prefs.diet].toLowerCase() : ''} · quantités prévues pour rester dans les portions vertes par personne</p>`;
  recipesEl.innerHTML = html;
  renderRecipeControls();
}

function renderRecipeControls() {
  const qn = norm(state.q);
  const pool = RECIPES.filter(r => recipePass(r, { ignoreType: true }) && (!qn || recipeScore(r, qn) > 0));
  const counts = {};
  for (const r of pool) counts[r.type] = (counts[r.type] || 0) + 1;
  const chips = [`<button type="button" class="chip" data-rtype="" aria-pressed="${!rstate.type}">Toutes <span class="count">${pool.length}</span></button>`];
  for (const t of RTYPES) {
    if (!counts[t.id] && rstate.type !== t.id) continue;
    chips.push(`<button type="button" class="chip" data-rtype="${t.id}" aria-pressed="${rstate.type === t.id}"><span aria-hidden="true">${t.emo}</span>${esc(t.label)} <span class="count">${counts[t.id] || 0}</span></button>`);
  }
  $('#rtype-chips').innerHTML = chips.join('');
  const sel = $('#ing-filter');
  buildIngredientSelect();
  sel.value = rstate.ing;
  sel.classList.toggle('active', !!rstate.ing);
}

function buildIngredientSelect() {
  // Aliments des recettes compatibles avec le régime choisi (+ l'aliment déjà sélectionné)
  const counts = new Map();
  if (rstate.ing) counts.set(rstate.ing, 0);
  for (const r of RECIPES.filter(recipeOK)) for (const id of new Set(r.ings.map(i => i.foodId).filter(Boolean))) counts.set(id, (counts.get(id) || 0) + 1);
  const foods = [...counts.keys()].map(id => BY_ID.get(id)).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  $('#ing-filter').innerHTML = '<option value="">🥕 Avec un aliment ▾</option>' +
    foods.map(f => `<option value="${f.id}">${f.emoji} ${esc(f.name)} (${counts.get(f.id)})</option>`).join('');
}

function renderRecipeSheet(r) {
  const t = RTYPE_BY_ID[r.type];
  const ings = r.ings.map(i => {
    const f = BY_ID.get(i.foodId);
    const s = f ? summary(f) : null;
    const name = i.foodId === rstate.ing ? `<mark>${esc(i.name)}</mark>` : esc(i.name);
    const sub = [i.prec, s ? s.text : ''].filter(Boolean).join(' · ');
    const inner = `<span class="pill ${s ? s.light : ''}" aria-hidden="true"></span>
        <span class="iq">${esc(i.qty)}</span>
        <span class="iname">${name}${sub ? `<small>${esc(sub)}</small>` : ''}</span>
        ${f ? '<span class="chev" aria-hidden="true">›</span>' : ''}`;
    return `<li>${f ? `<button type="button" data-food="${f.id}" aria-label="${esc(i.qty)} ${esc(i.name)} : voir la fiche">${inner}</button>` : `<button type="button" disabled>${inner}</button>`}</li>`;
  }).join('');
  $('#sheet-body').innerHTML = `
    <div class="sheet-head">
      <span class="big-emo" aria-hidden="true">${r.emoji}</span>
      <div style="flex:1;min-width:0">
        <h2 id="sheet-title">${esc(r.title)}</h2>
        <div class="muted" style="font-size:.85rem">${t ? esc(t.label) : ''}</div>
      </div>
      <button type="button" class="close" data-close aria-label="Fermer">✕</button>
    </div>
    <div class="rmeta-row"><span class="tag">⏱ ${esc(r.temps)}</span><span class="tag">👤 ${esc(r.portions)} personne${+r.portions > 1 ? 's' : ''}</span></div>
    <h3>Ingrédients</h3>
    <ul class="ing-list">${ings}</ul>
    <h3>Préparation</h3>
    <ol class="steps">${r.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    ${r.tip ? `<div class="box"><h4>💡 Astuce</h4>${esc(r.tip)}</div>` : ''}
    <div class="box"><h4>À savoir</h4>Les quantités restent dans les portions vertes par personne. Si vous ajoutez au même repas d'autres aliments limités, pensez à l'effet cumulatif. Touchez un ingrédient pour voir sa fiche.</div>`;
}

recipesEl.addEventListener('click', e => {
  const c = e.target.closest('[data-recipe]');
  if (c) return openSheet('recipe', c.dataset.recipe);
  if (e.target.closest('[data-clear-ing]')) { rstate.ing = ''; renderRecipes(); }
  const d = e.target.closest('[data-set-diet]');
  if (d) { prefs.diet = d.dataset.setDiet; savePrefs(); syncControls(); renderRecipes(); }
});
$('#rtype-chips').addEventListener('click', e => {
  const b = e.target.closest('[data-rtype]');
  if (!b) return;
  rstate.type = b.dataset.rtype; renderRecipes();
});
$('#ing-filter').addEventListener('change', e => { rstate.ing = e.target.value; renderRecipes(); window.scrollTo({ top: 0 }); });

/* ---------- Onglets ---------- */
function setTab(tab) {
  prefs.tab = tab === 'recettes' ? 'recettes' : 'aliments';
  savePrefs();
  document.body.dataset.tab = prefs.tab;
  document.querySelectorAll('.tab').forEach(b => {
    if (b.dataset.tab === prefs.tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  const ph = prefs.tab === 'recettes' ? 'Recette ou ingrédient…' : 'Rechercher un aliment…';
  search.placeholder = ph; search.setAttribute('aria-label', ph.replace('…', ''));
  document.querySelector('.top').classList.remove('compact');
  window.scrollTo({ top: 0 });
  renderAll();
}
function renderAll() {
  if (!ALL.length) return;
  if (prefs.tab === 'recettes') renderRecipes(); else render();
}
document.querySelector('.tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-tab]');
  if (b) setTab(b.dataset.tab);
});

/* ---------- Démarrage ---------- */
(function initStatic() {
  $('#group-filter').insertAdjacentHTML('beforeend',
    Object.entries(GROUPS).map(([k, g]) => `<option value="${k}">Contient : ${esc(g.label)}</option>`).join(''));
  $('#help-groups').innerHTML = Object.values(GROUPS).map(g => `<li><strong>${esc(g.label)}</strong> : ${esc(g.ex)}</li>`).join('');
})();

async function init() {
  results.innerHTML = '<div class="empty">Chargement…</div>';
  document.body.dataset.tab = prefs.tab;
  syncControls();
  try {
    const texts = await Promise.all([1, 2, 3].map(n => fetch(`data/niveau-${n}.txt?v=${ASSET_V}`).then(r => {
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
  try {
    const rt = await fetch(`data/recettes.txt?v=${ASSET_V}`).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); });
    RECIPES = parseRecipes(rt);
    RBY_ID = new Map(RECIPES.map(r => [r.id, r]));
  } catch { /* les recettes sont facultatives : l'onglet Aliments reste utilisable */ }
  setTab(prefs.tab);

  // Lien direct vers une fiche (#avocat) ou une recette (#recette-porridge-…)
  if (location.hash) {
    const h = location.hash;
    history.replaceState(null, '', location.pathname + location.search);
    history.pushState(null, '', h);
    if (!openFromHash('replace')) history.replaceState(null, '', location.pathname + location.search);
  }
}
init();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('service-worker.js').catch(() => {}));
}
