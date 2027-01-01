/* UNE APPLICATION D'AVANT lit des lignes de la base AVANT, puis APRÈS la migration.
   Lancé par `ancienne_application.py` ; les fonctions sont celles de SA copie, jamais
   réécrites. `node ancienne-application.mjs <copie> <avant.json> <apres.json> <version.json>`
   Avant 2c-5a (470e96e), `reponse-devis.js` n'existe pas : la liste y est en trois états. */
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

const [copie, fa, fb, fv] = process.argv.slice(2);
const D = await import(pathToFileURL(join(copie, 'src/lib/devis.js')));
const reponse = join(copie, 'src/lib/reponse-devis.js');
const R = existsSync(reponse) ? await import(pathToFileURL(reponse)) : null;
const E = await import(pathToFileURL(join(copie, 'src/lib/erreurs.js')));
const NEUVES = ['remplace_id', 'remplace_numero', 'remplace_jour'];
let ko = 0;
const dit = (ok, quoi, detail = '') => { if (!ok) ko += 1; console.log(`  ${ok ? '✔' : '✘'} ${quoi}${detail ? ` — ${detail}` : ''}`); };

/* Ce que `mesDevisSupabase` et `unDevisSupabase` font des lignes reçues, sans le réseau. */
function lire(lu) {
  const liste = D.avecLesLiens(lu.liste, lu.liens).map((d) => ({ ...D.rowToDevis(d), etat: d.etat, ...(R ? { rangement: R.rangementLu(d.rangement) } : null) }));
  const cartes = D.decouperListe(D.avecLesBlocs(liste, lu.blocs.filter((b) => D.idsDesBlocsALire(liste).includes(b.devis_id))));
  const totaux = R && R.totauxDeLaListe(lu.liste.map((x) => x.devis));
  return {
    cartes,
    ...(R ? {
      totaux,
      noms: R.ZONES.map((z) => R.nomDeLaCase(z, totaux)),
      fiches: lu.fiches.map((f) => [R.rangementLu(f), R.boutonDeLaReponse(f), R.ligneDeLaReponse(f), R.phraseDeLaSuppression(f), R.caseDuRetour(f)]),
    } : null),
    cases: liste.map((d) => (R ? [d.id, R.caseDeLaCarte(d), R.mentionDeLaCarte(d.rangement)] : [d.id, d.etat])),
    saisies: lu.devis.map(({ devis_lignes: l, ...d }) => ({
      devis: D.rowToDevis(d), lignes: (l || []).map(D.ligneDepuisBase), totaux: D.totauxDepuisBase({ ...d, devis_lignes: l }) })),
  };
}
const [a, b] = [fa, fb].map((f) => JSON.parse(readFileSync(f, 'utf8')));
const [la, lb] = [lire(a), lire(b)];
const cles = (x) => Object.keys(x).sort();
const neuves = (lu) => lu.devis.map((d) => cles(d).filter((k) => NEUVES.includes(k)).length);
dit(neuves(a).every((n) => n === 0) && neuves(b).every((n) => n === 3), 'les lignes brutes : aucune colonne neuve avant, les trois après', `${b.devis.length} devis`);
dit(b.devis.length === a.devis.length && cles(b.devis[0]).filter((k) => !cles(a.devis[0]).includes(k)).join() === [...NEUVES].sort().join(), 'et rien d’autre de plus');
for (const k of cles(la)) dit(JSON.stringify(la[k]) === JSON.stringify(lb[k]) && JSON.stringify(la[k]).length > 20, `${k} : ses fonctions rendent le même objet, avec et sans les trois colonnes`, `${JSON.stringify(la[k]).length} caractères`);
dit(lb.cases.every(([, c]) => c !== null), 'chaque devis a sa case', [...new Set(lb.cases.map((x) => x[1]))].map((c) => `${c} ${lb.cases.filter((x) => x[1] === c).length}`).join(', '));

/* Une version existe quand même (elle ne sait pas en faire) : rien ne casse. */
const v = JSON.parse(readFileSync(fv, 'utf8'));
const lv = lire(v);
const version = v.devis.find((d) => d.remplace_id);
const carte = lv.cases.find(([id]) => id === version.id);
dit(carte && carte[1] === 'brouillon', 'une nouvelle version, qu’elle ne connaît pas, est pour elle un brouillon ordinaire');
dit(lv.cases.every(([, c]) => c !== null) && lv.saisies.length === v.devis.length, 'et chaque autre devis garde une case');
for (const [quoi, code, details, message] of v.refus) {
  const e = { code, details, message };
  dit(E.messageClair(e).startsWith(message.slice(0, 40)), `le refus « ${quoi} » (${code}) : sa phrase est celle de la base`, `réessayable pour elle : ${!E.estUnRefusDefinitif(e)}`);
}
console.log(ko ? `\n✘ ${ko} en échec` : '\n✔ tout est juste');
process.exit(ko ? 1 : 0);
