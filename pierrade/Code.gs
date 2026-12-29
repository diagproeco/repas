/**
 * Qui amène quoi : mémoire commune des pages de soirée
 * Première page : https://diagproeco.github.io/repas/pierrade/
 * Garde seulement qui a pris quoi, dans les propriétés de ce script.
 * N'accède ni aux mails, ni au Drive, ni à l'agenda : aucune autorisation Google à donner.
 * Une soirée = une « liste » (ex. pierrade-2026). Une autre page peut se servir du même script avec un autre nom de liste.
 */
const MAX_LISTES = 30;
const MAX_CHOSES = 60;
const MAX_GENS = 15;
const MAX_PLUS = 20;
const MAX_NOM = 60;
const MAX_OCTETS = 8800;
const ID = /^[a-z][a-z0-9-]{1,39}$/;

function rendre_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function lire_(liste) {
  const vide = { v: 0, pris: {}, plus: [] };
  const t = PropertiesService.getScriptProperties().getProperty('liste:' + liste);
  if (!t) return vide;
  try { return JSON.parse(t); } catch (e) { return vide; }
}

/** Rend une erreur, ou null si c'est écrit. */
function ecrire_(liste, etat) {
  const props = PropertiesService.getScriptProperties();
  if (etat.v === 0 && props.getKeys().filter(function (k) { return k.indexOf('liste:') === 0; }).length >= MAX_LISTES) return 'plein';
  etat.v += 1;
  const t = JSON.stringify(etat);
  if (unescape(encodeURIComponent(t)).length > MAX_OCTETS) return 'plein';
  props.setProperty('liste:' + liste, t);
  return null;
}

function doGet(e) {
  const liste = String((e && e.parameter && e.parameter.liste) || '');
  if (!ID.test(liste)) return rendre_({ ok: true, service: 'qui-amene-quoi' });
  return rendre_({ ok: true, etat: lire_(liste) });
}

function doPost(e) {
  let o = null;
  try { o = JSON.parse(e.postData.contents); } catch (err) { return rendre_({ ok: false, err: 'json' }); }
  if (!o || typeof o !== 'object') return rendre_({ ok: false, err: 'json' });
  const liste = String(o.liste || '');
  if (!ID.test(liste)) return rendre_({ ok: false, err: 'liste' });
  if (o.op === 'lire') return rendre_({ ok: true, etat: lire_(liste) });
  if (!ID.test(String(o.qui || ''))) return rendre_({ ok: false, err: 'qui' });

  const verrou = LockService.getScriptLock();
  if (!verrou.tryLock(10000)) return rendre_({ ok: false, err: 'occupe' });
  try {
    const etat = lire_(liste);
    const err = (o.op === 'choisir' ? choisir_(etat, o) : o.op === 'ajouter' ? ajouter_(etat, o) : 'op') || ecrire_(liste, etat);
    return rendre_(err ? { ok: false, err: err, etat: lire_(liste) } : { ok: true, etat: etat });
  } finally {
    verrou.releaseLock();
  }
}

function gens_(etat, id) {
  return Object.prototype.hasOwnProperty.call(etat.pris, id) ? etat.pris[id] : [];
}

/**
 * « J'amène » (oui: true) ou « finalement non » (oui: false). Refaire deux fois la même demande ne change rien.
 * Avec seul: true, une chose déjà prise par quelqu'un d'autre est refusée : pas de doublon.
 */
function choisir_(etat, o) {
  const id = String(o.chose || '');
  if (!ID.test(id)) return 'chose';
  const enPlus = etat.plus.findIndex(function (p) { return p.id === id; });
  if (id.indexOf('p-') === 0 && enPlus < 0) return 'chose';
  const gens = gens_(etat, id).filter(function (g) { return g !== o.qui; });
  if (o.oui === true && o.seul === true && gens.length) return 'pris';
  if (o.oui === true) gens.push(o.qui);
  if (gens.length > MAX_GENS) return 'plein';
  if (gens.length) etat.pris[id] = gens; else delete etat.pris[id];
  if (!gens.length && enPlus >= 0) etat.plus.splice(enPlus, 1);
  return Object.keys(etat.pris).length > MAX_CHOSES ? 'plein' : null;
}

/** « Autre chose » : une ligne en plus, prise par celui qui l'ajoute. Elle disparaît quand plus personne ne l'amène. */
function ajouter_(etat, o) {
  const id = String(o.id || '');
  if (!/^p-[a-z0-9]{6,12}$/.test(id)) return 'id';
  if (etat.plus.some(function (p) { return p.id === id; })) return null;
  if (etat.plus.length >= MAX_PLUS) return 'plein';
  const nom = String(o.nom || '').replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_NOM);
  if (!nom) return 'nom';
  etat.plus.push({ id: id, nom: nom });
  etat.pris[id] = [o.qui];
  return null;
}
