/**
 * LES SOURCES DES MENTIONS DU DEVIS, TIRÉES DES FICHIERS PUBLICS DE L'ÉTAT —
 * étape 2c-2, cahier §5.2 (CT12).
 *
 * CE QUE FAIT CE SCRIPT
 * ---------------------
 * Il fabrique `scripts/donnees/mentions-sources.json` : pour chaque texte que
 * le devis REPRODUIT (le formulaire de rétractation, l'information sur la
 * rétractation, les pièces remplacées, les modèles de certification du taux
 * réduit) et pour chaque article que cite la liste `MENTIONS_OBLIGATOIRES`
 * (`scripts/donnees/mentions-obligatoires.mjs`), son identifiant, sa version,
 * son TEXTE exact, un paragraphe par ligne, et le SHA-256 de ce texte.
 *
 * POURQUOI UN SCRIPT, ET POURQUOI IL NE TOURNE PAS SUR GITHUB : les textes
 * viennent de l'archive LEGI (les fichiers ouverts de la DILA, l'éditeur de
 * Légifrance) et du jeu « bofip-vigueur » (data.economie.gouv.fr). L'archive
 * fait plusieurs gigaoctets et n'est pas dans le dépôt. Le fichier engendré,
 * lui, est commité : `verifier-mentions` le relit à chaque passage, compare
 * chaque texte à son SHA-256, et compare les trois textes reproduits à un
 * SHA-256 écrit EN DUR (relevé dans les fichiers tirés de LEGI le 16/11) —
 * une réécriture du texte ET de son empreinte dans le fichier rougit. Ce
 * script dit seulement COMMENT le fichier a été fait, pour qu'on puisse le
 * refaire, et le vérifier (`--verifier`).
 *
 * LA RECETTE (écrite une fois, dans le fichier engendré aussi) : dans le
 * `BLOC_TEXTUEL` de l'article LEGI, chaque `<p>` et chaque `<br/>` commence
 * une ligne ; les balises sont retirées, les entités décodées, les retours à
 * la ligne du fichier XML deviennent des espaces ; chaque ligne est rognée à
 * ses deux bouts (`trim`) ; les lignes vides sont retirées ; les lignes sont
 * jointes par « \n » ; le SHA-256 est celui de cette chaîne en UTF-8. AUCUNE
 * autre espace n'est touchée : une espace insécable de la source reste. Pour
 * le BOFiP, la même recette sur `contenu_html` (chaque `<p>`, `<h…>`, `<li>`
 * commence une ligne).
 *
 * Utilisation (rien n'est écrit ailleurs que dans le fichier engendré) :
 *   node scripts/extraire-mentions-sources.mjs --legi <racine de l'extrait LEGI> --bofip <enregistrement bofip-vigueur.json>
 *   node scripts/extraire-mentions-sources.mjs --legi … --bofip … --verifier
 *
 * `--legi` est le dossier qui contient `legi/global/…` (l'archive globale du
 * 08/11/2026 et ses quotidiennes jusqu'au 16/11, extraites) ; `--bofip` le
 * fichier JSON rendu par l'API du jeu « bofip-vigueur » pour
 * BOI-LETTRE-000280 (un seul résultat, avec `contenu_html`).
 *
 * Codes de sortie : 0 juste ; 1 un refus (un SHA-256 des trois textes
 * reproduits qui n'est plus celui qu'on attend, un article dont le numéro ou
 * l'identifiant ne correspond pas, un fichier différent sous `--verifier`) ;
 * 2 la machine (un fichier source absent, des arguments manquants).
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CIBLE = path.join(RACINE, 'scripts/donnees/mentions-sources.json');

/** La date de lecture : celle de `VERSION_MENTIONS` (`src/data/mentions-devis.js`). */
const LU_LE = '2026-11-29';

/* Les trois empreintes relevées dans l'en-tête des fichiers tirés de LEGI le
   16/11 (`…/2c-2/textes/*-XML-brut.txt`), écrites ici en dur pour que ce
   script refuse d'écrire un texte reproduit qui aurait changé. */
const EMPREINTES_ATTENDUES = Object.freeze({
  LEGIARTI000045418600: 'b3cf051a88ba4a8243b8be8de260eba4f87f0a489a02334af4aef3f49f0189ca',
  LEGIARTI000053303407: '3ff122b3e417272d5499e93e417f34757062c8f6bcfddb82a6e4b192d9f3b74f',
  LEGIARTI000033959887: '3e1597cba0b6934e03dababc4d54a6513049aea074cba1a6b51345284a0f1c92',
});

const CONSO = 'LEGITEXT000006069565';
const COMMERCE = 'LEGITEXT000005634379';
const CGI = 'LEGITEXT000006069577';
const CIVIL = 'LEGITEXT000006070721';
const ENV = 'LEGITEXT000006074220';
const ASSUR = 'LEGITEXT000006073984';
const CCH = 'LEGITEXT000006074096';
const ARRETE_2017 = 'JORFTEXT000033935513';
const LOI_71_584 = 'JORFTEXT000000687670';

/* LA LISTE FERMÉE DES SOURCES. `reproduit` : le texte s'imprime mot pour mot
   (`REPRODUITS` de `mentions-devis.js`) ; sinon l'article est cité par
   `MENTIONS_OBLIGATOIRES`. Une source ajoutée ici sans être citée, ou citée
   sans être ici, fait rougir `verifier-mentions`. */
const SOURCES = [
  { cle: 'arrete_2017_art1', cid: ARRETE_2017, id: 'LEGIARTI000034153371', num: '1' },
  { cle: 'arrete_2017_art2', cid: ARRETE_2017, id: 'LEGIARTI000033959889', num: '2' },
  { cle: 'arrete_2017_art4', cid: ARRETE_2017, id: 'LEGIARTI000033959893', num: '4' },
  { cle: 'arrete_2017_annexe2', cid: ARRETE_2017, id: 'LEGIARTI000033959887', num: 'Annexe 2',
    reproduit: 'piecesRemplacees' },
  { cle: 'conso_L111_1', cid: CONSO, id: 'LEGIARTI000044142438', num: 'L111-1' },
  { cle: 'conso_R111_1', cid: CONSO, id: 'LEGIARTI000045987238', num: 'R111-1' },
  { cle: 'conso_R111_2', cid: CONSO, id: 'LEGIARTI000046074299', num: 'R111-2' },
  { cle: 'conso_L214_1', cid: CONSO, id: 'LEGIARTI000032226990', num: 'L214-1' },
  { cle: 'conso_L221_3', cid: CONSO, id: 'LEGIARTI000032226882', num: 'L221-3' },
  { cle: 'conso_L221_5', cid: CONSO, id: 'LEGIARTI000053310511', num: 'L221-5' },
  { cle: 'conso_L221_9', cid: CONSO, id: 'LEGIARTI000044563126', num: 'L221-9' },
  { cle: 'conso_L221_10', cid: CONSO, id: 'LEGIARTI000032226864', num: 'L221-10' },
  { cle: 'conso_L221_18', cid: CONSO, id: 'LEGIARTI000032226842', num: 'L221-18' },
  { cle: 'conso_L221_25', cid: CONSO, id: 'LEGIARTI000044563179', num: 'L221-25' },
  { cle: 'conso_L221_28', cid: CONSO, id: 'LEGIARTI000044563170', num: 'L221-28' },
  { cle: 'conso_L224_114', cid: CONSO, id: 'LEGIARTI000051828342', num: 'L224-114' },
  { cle: 'conso_L224_115', cid: CONSO, id: 'LEGIARTI000051828344', num: 'L224-115' },
  { cle: 'conso_R221_1', cid: CONSO, id: 'LEGIARTI000045418603', num: 'R221-1' },
  { cle: 'conso_annexe_R221_1', cid: CONSO, id: 'LEGIARTI000045418600', num: 'Annexe à l\'article R221-1',
    reproduit: 'formulaire' },
  { cle: 'conso_R221_3', cid: CONSO, id: 'LEGIARTI000045418591', num: 'R221-3' },
  { cle: 'conso_annexe_R221_3', cid: CONSO, id: 'LEGIARTI000053303407', num: 'Annexe à l\'article R221-3',
    reproduit: 'avisType' },
  { cle: 'commerce_R123_237', cid: COMMERCE, id: 'LEGIARTI000045710304', num: 'R123-237' },
  { cle: 'commerce_R123_238', cid: COMMERCE, id: 'LEGIARTI000006259054', num: 'R123-238' },
  { cle: 'cgi_278_0_bis_A', cid: CGI, id: 'LEGIARTI000053545596', num: '278-0 bis A' },
  { cle: 'cgi_279_0_bis', cid: CGI, id: 'LEGIARTI000051215062', num: '279-0 bis' },
  { cle: 'cgi_293_E', cid: CGI, id: 'LEGIARTI000048826675', num: '293 E' },
  { cle: 'civil_1375', cid: CIVIL, id: 'LEGIARTI000032042416', num: '1375' },
  { cle: 'env_L541_21_2_3', cid: ENV, id: 'LEGIARTI000041570415', num: 'L541-21-2-3' },
  { cle: 'env_D541_45_1', cid: ENV, id: 'LEGIARTI000042879507', num: 'D541-45-1' },
  { cle: 'assur_L243_2', cid: ASSUR, id: 'LEGIARTI000031010272', num: 'L243-2' },
  { cle: 'cch_L271_1', cid: CCH, id: 'LEGIARTI000037667917', num: 'L271-1' },
  { cle: 'cch_L271_2', cid: CCH, id: 'LEGIARTI000031012910', num: 'L271-2' },
  { cle: 'loi_71_584_art1', cid: LOI_71_584, id: 'LEGIARTI000039280616', num: '1' },
  { cle: 'loi_71_584_art2', cid: LOI_71_584, id: 'LEGIARTI000006474230', num: '2' },
];

/* Les titres, tels que LEGI les écrit (une apostrophe droite : c'est la
   donnée de la source, pas un texte d'Opus). */
const TITRES = Object.freeze({
  [ARRETE_2017]: 'Arrêté du 24 janvier 2017 relatif à la publicité des prix des prestations de dépannage, de réparation et '
    + "d'entretien dans le secteur du bâtiment et de l'équipement de la maison",
  [LOI_71_584]: 'Loi n° 71-584 du 16 juillet 1971 tendant à réglementer les retenues de garantie en matière de marchés de '
    + "travaux définis par l'article 1779-3° du code civil",
  [CONSO]: 'Code de la consommation',
  [COMMERCE]: 'Code de commerce',
  [CGI]: 'Code général des impôts',
  [CIVIL]: 'Code civil',
  [ENV]: "Code de l'environnement",
  [ASSUR]: 'Code des assurances',
  [CCH]: "Code de la construction et de l'habitation",
});

const BOFIP = { cle: 'bofip_lettre_000280', identifiant: 'BOI-LETTRE-000280', reproduit: 'certification' };

/* ----------------------------------------------------------------------- */

function arguments_() {
  const a = process.argv.slice(2);
  const val = (nom) => { const i = a.indexOf(nom); return i >= 0 ? a[i + 1] : null; };
  return { legi: val('--legi'), bofip: val('--bofip'), verifier: a.includes('--verifier') };
}

function machine(message) {
  console.error(`✘ la machine : ${message}`);
  process.exit(2);
}

function refus(message) {
  console.error(`✘ ${message}`);
  process.exit(1);
}

const sha256 = (t) => createHash('sha256').update(t, 'utf8').digest('hex');

/* Le chemin d'un article dans l'archive LEGI : les dix premiers chiffres de
   l'identifiant du texte, puis de l'article, par paires. Un code est rangé
   sous `code_en_vigueur/LEGI`, un texte hors code sous `TNC_en_vigueur/JORF`. */
function cheminLegi(racine, cid, id) {
  const paires = (x) => x.replace(/^\D+/, '').slice(0, 10).match(/../g).join('/');
  const famille = cid.startsWith('LEGITEXT') ? 'code_en_vigueur/LEGI' : 'TNC_en_vigueur/JORF';
  return path.join(racine, 'legi/global/code_et_TNC_en_vigueur', famille, 'TEXT', paires(cid), cid,
    'article/LEGI/ARTI', paires(id), `${id}.xml`);
}

function balise(x, nom) {
  const m = x.match(new RegExp(`<${nom}(?:\\s[^>]*)?>([\\s\\S]*?)</${nom}>`));
  return m ? m[1].trim() : '';
}

/* Les entités : les numériques, et les cinq nommées du XML (plus « nbsp »).
   Une entité nommée inconnue LÈVE : on ne devine pas un caractère. */
const NOMMEES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'', nbsp: String.fromCharCode(0xa0) };
function decoder(t) {
  return t.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (tout, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    if (Object.hasOwn(NOMMEES, e)) return NOMMEES[e];
    throw new Error(`entité inconnue « ${tout} »`);
  });
}

/* LA RECETTE : une ligne par paragraphe. */
function lignesDe(html, ouvrants) {
  let h = html.replace(/[\r\n\t]+/g, ' ');
  h = h.replace(/<br\s*\/?>/gi, '\n');
  h = h.replace(new RegExp(`<(?:${ouvrants})(?:\\s[^>]*)?>|</(?:${ouvrants})>`, 'gi'), '\n');
  h = h.replace(/<[^>]+>/g, '');
  return decoder(h).split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
}

function sourceLegi(racine, s) {
  const f = cheminLegi(racine, s.cid, s.id);
  if (!existsSync(f)) machine(`le fichier de ${s.cle} manque : ${f}`);
  const x = readFileSync(f, 'utf8');
  const id = balise(x, 'ID');
  const num = decoder(balise(x, 'NUM'));
  if (id !== s.id || num !== s.num) refus(`${s.cle} : le fichier porte ${id} « ${num} », on attend ${s.id} « ${s.num} »`);
  const bloc = balise(x, 'BLOC_TEXTUEL');
  const contenu = balise(bloc, 'CONTENU') || bloc;
  const lignes = lignesDe(contenu, 'p|div|table|tr|li');
  const texte = lignes.join('\n');
  return {
    cle: s.cle,
    identifiant: s.id,
    cid: s.cid,
    texte_source: TITRES[s.cid],
    article: s.num,
    etat: balise(x, 'ETAT'),
    debut: balise(x, 'DATE_DEBUT'),
    fin: balise(x, 'DATE_FIN'),
    ...(s.reproduit ? { reproduit: s.reproduit } : {}),
    texte,
    sha256: sha256(texte),
  };
}

function sourceBofip(fichier) {
  if (!existsSync(fichier)) machine(`l'enregistrement du BOFiP manque : ${fichier}`);
  const d = JSON.parse(readFileSync(fichier, 'utf8'));
  const r = (d.results || [])[0];
  if (!r || r.identifiant_juridique !== BOFIP.identifiant || !r.contenu_html) refus(`${fichier} n'est pas l'enregistrement de ${BOFIP.identifiant}`);
  const lignes = lignesDe(r.contenu_html, 'p|div|li|h1|h2|h3|h4|h5|h6|table|tr');
  const texte = lignes.join('\n');
  return {
    cle: BOFIP.cle,
    identifiant: BOFIP.identifiant,
    cid: null,
    texte_source: r.titre,
    article: '§ 10 et § 20',
    etat: 'VIGUEUR',
    debut: r.debut_de_validite,
    fin: null,
    permalien: r.permalien,
    reproduit: BOFIP.reproduit,
    texte,
    sha256: sha256(texte),
  };
}

function fabriquer(legi, bofip) {
  const sources = SOURCES.map((s) => sourceLegi(legi, s));
  sources.push(sourceBofip(bofip));
  for (const [id, attendu] of Object.entries(EMPREINTES_ATTENDUES)) {
    const s = sources.find((x) => x.identifiant === id);
    if (!s) refus(`le texte reproduit ${id} manque à la liste`);
    if (s.sha256 !== attendu) refus(`${s.cle} : SHA-256 ${s.sha256}, on attend ${attendu} (relevé le 16/11) — le texte a changé, ou la recette`);
  }
  return {
    _lisez_moi: [
      'ENGENDRÉ par scripts/extraire-mentions-sources.mjs — ne pas modifier à la main.',
      'Chaque source : un texte que le devis reproduit mot pour mot, ou un article cité par MENTIONS_OBLIGATOIRES (scripts/donnees/mentions-obligatoires.mjs).',
      'Ce fichier ne s’imprime pas et n’entre pas dans le paquet de l’application : il sert aux contrôles (verifier-mentions).',
    ],
    lu_le: LU_LE,
    provenance: {
      legi: 'archive LEGI de la DILA : Freemium_legi_global_20261108-140000, puis les quotidiennes jusqu’à LEGI_20261116-104909 '
        + '(index local du 16/11) ; puis les quotidiennes du 16 au 28/11 (LEGI_20261116-212357 à LEGI_20261128-212330) '
        + 'balayées : aucun texte changé parmi les articles cités ici, 293 E revu IDENTIQUE.',
      bofip: 'data.economie.gouv.fr, jeu « bofip-vigueur » (mis à jour le 26/11/2026), enregistrement BOI-LETTRE-000280, lu le 29/11/2026.',
      legifrance: 'NON comparé à Légifrance (403 depuis le conteneur de travail) : c’est le geste du §11.7 du cahier, avant un vrai devis.',
    },
    recette: 'Une ligne par paragraphe : chaque <p> (et, pour le BOFiP, chaque <h…>, <li>, <div>) et chaque <br/> du texte '
      + 'commence une ligne ; les balises sont retirées, les entités décodées, les retours à la ligne du fichier deviennent '
      + 'des espaces ; chaque ligne est rognée à ses deux bouts ; les lignes vides sont retirées ; les lignes sont jointes '
      + 'par « \\n » ; le SHA-256 est celui de cette chaîne, en UTF-8. Aucune autre espace n’est touchée.',
    sources,
  };
}

const { legi, bofip, verifier } = arguments_();
if (!legi || !bofip) machine('il faut --legi <racine de l’extrait LEGI> et --bofip <enregistrement bofip-vigueur.json>');
if (!existsSync(path.join(legi, 'legi'))) machine(`${legi} ne contient pas de dossier « legi »`);
let fichier;
try {
  fichier = `${JSON.stringify(fabriquer(legi, bofip), null, 2)}\n`;
} catch (e) {
  refus(e.message);
}
if (verifier) {
  const present = existsSync(CIBLE) ? readFileSync(CIBLE, 'utf8') : '';
  if (present !== fichier) refus(`${path.relative(RACINE, CIBLE)} n’est pas celui que ce script fabrique (relancez sans --verifier, puis relisez le diff)`);
  console.log(`✔ ${path.relative(RACINE, CIBLE)} est celui que ce script fabrique (${JSON.parse(fichier).sources.length} sources)`);
  process.exit(0);
}
writeFileSync(CIBLE, fichier);
console.log(`✔ ${path.relative(RACINE, CIBLE)} écrit : ${JSON.parse(fichier).sources.length} sources`);
process.exit(0);
