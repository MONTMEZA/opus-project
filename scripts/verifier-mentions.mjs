/**
 * LES MENTIONS QU'UN DEVIS IMPRIME — étape 2c-2, le 60e contrôle (cahier
 * §5.4 ; CT3, CT4, CT6, CT8, CT12, CT14).
 *
 * POURQUOI CE CONTRÔLE
 * --------------------
 * Un devis remis à un particulier qui ne porte pas le formulaire de
 * rétractation, ou qui le porte faux, se paie cher (code de la consommation,
 * L. 242-5 et L. 242-6). Et la remise (2c-3) FIGERA le texte de chaque devis :
 * une faute écrite aujourd'hui serait demain dans des documents qu'on ne
 * corrige plus. Ce contrôle tient donc les textes de droit que la page
 * imprime (`src/data/mentions-devis.js`) contre leurs SOURCES, et la liste
 * des mentions qu'un devis doit porter (`scripts/donnees/`) contre la page
 * COMPOSÉE :
 *
 *   1. le NOMBRE d'entrées de `MENTIONS_OBLIGATOIRES`, écrit EN DUR ici
 *      (retirer une entrée doit rougir : sinon la liste se vide et tout reste
 *      vert) ;
 *   2. chaque entrée : ses onze champs ; sa citation, sous-chaîne EXACTE du
 *      texte de sa source (ou `null` dans la liste fermée des décisions) ; ses
 *      faits, chemins de `supabase/champs-instantane.json` ; ses points de
 *      « Pour le remettre », clés de `MOTIFS_DEVIS` ou de `MOTIFS` ; son
 *      prédicat et sa clé du document, des listes fermées ; ses natures,
 *      ÉGALES à la grille (`grille-2c-2.json`), et son `qui` exactement les
 *      réponses où la nature n'est pas « aucun » ;
 *   3. chaque source : le SHA-256 de son texte égale celui qu'elle annonce,
 *      ET, pour les trois textes reproduits, celui qui est écrit EN DUR ici
 *      (relevé dans les en-têtes des fichiers tirés de LEGI) — réécrire un
 *      texte ET son SHA dans le fichier des sources rougit quand même (S2) ;
 *   4. chaque texte reproduit = `commeImprime(source)`, puis ses paires, et
 *      RIEN d'autre ; et une copie EN TOUTES LETTRES du texte imprimé est
 *      ici ; chaque paire a son genre (une donnée, un passage officiel, un
 *      retrait) — une paire d'un autre genre ferait du texte une rédaction
 *      d'Opus (S6) ;
 *   5. chaque rédaction d'Opus, chaque marqueur, chaque type d'installation
 *      et la mention de franchise sont comparés à leur copie en toutes
 *      lettres ; aucun ne contient un mot de `scripts/donnees/mots-interdits.mjs`
 *      (la MÊME liste que B.14 de `verifier-apercu`) hors des exceptions
 *      nommées ;
 *   6. la PRÉSENCE dans les deux sens, sur un PLAN DE CAS (CT8) : chaque
 *      entrée apparaît dans le document composé (son témoin, à sa clé)
 *      EXACTEMENT quand son `qui` et son `quand` le disent — d'après un
 *      ORACLE écrit ici depuis le cahier (§3.0), jamais d'après
 *      `droitsDuClient` (sinon la règle se jugerait elle-même). Le plan n'est
 *      pas le produit de tous les axes (des dizaines de milliers de pages) :
 *      un plan par PAIRES (chaque couple de valeurs de deux axes paraît au
 *      moins une fois), plus le produit complet des axes qui décident des
 *      blocs de droit, plus un cas NOMMÉ par sabotage du cahier (§8.2) ;
 *      le tout en moins de 30 s ;
 *   7. chaque page : le texte du HTML contient les témoins trouvés dans le
 *      document, et `INVARIANTS_DE_PAGE` est tenu (l'ordre des blocs, le
 *      formulaire seul à commencer une page, les signatures jamais seules) —
 *      DANS LES TROIS PRÉSENTATIONS depuis M1, étape 2 (« Épuré »,
 *      « Classique », « Compact » : le même document, trois pages). Les
 *      témoins des TOTAUX (« Total », « TVA », « Acompte » ou « Arrhes ») se
 *      cherchent dans les tables des totaux et de la TVA seulement : dans
 *      « Classique », les titres des colonnes du détail disent aussi
 *      « Total » et « TVA », et les y trouver ne prouverait rien. Et dans
 *      « Classique », la première ligne chiffrée porte, dans ses colonnes, la
 *      quantité et le prix à l'unité du document, avec des titres de
 *      colonnes avant elle.
 *
 * Ce que ce contrôle NE PEUT PAS savoir : si la liste est COMPLÈTE. Il
 * vérifie que chaque entrée s'imprime quand elle le doit, pas qu'il n'en
 * manque aucune. Seul un juriste le peut : le drapeau `MENTIONS_RELUES_*` de
 * `src/data/legal.js`, tenu par `verifier-legal`.
 *
 * Ni base, ni réseau, ni navigateur : il tourne dans GitHub.
 *
 *   npm run verifier-mentions
 */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

import * as MD_IMPRIMES from '../src/data/mentions-devis.js';
import * as RECETTES from './donnees/mentions-recettes.mjs';
import {
  MENTIONS_OBLIGATOIRES, REPONSES, NATURES, QUAND, OU, JETONS_DU_TEMOIN, CAS_HORS_SOURCES, SANS_CITATION,
} from './donnees/mentions-obligatoires.mjs';
import { MOTS_INTERDITS, fautesDesMots, contreEpreuves } from './donnees/mots-interdits.mjs';
import { instantaneDuDevis } from '../src/lib/instantane-devis.js';
import { documentDuDevis, MARQUEURS } from '../src/lib/document-devis.js';
import { devisHtml, INVARIANTS_DE_PAGE, PRESENTATIONS } from '../src/lib/devis-html.js';
import { rowToDevis, ligneDepuisBase, totauxDepuisBase, MOTIFS_DEVIS } from '../src/lib/devis.js';
import { MOTIFS, TYPES_INSTALLATION, enteteImprimeDetaille } from '../src/lib/emetteur.js';
import { clientDepuisBase } from '../src/lib/clients.js';
import { formeCourte } from '../src/data/formes-juridiques.js';
import { PNG_PALETTE } from './donnees/logos-essai.mjs';

let echecs = 0;
const verifier = (nom, ok, detail = '') => {
  if (ok) { console.log(`  ✔ ${nom}`); return; }
  echecs += 1;
  console.error(`  ✘ ${nom}${detail ? `\n      ${String(detail).slice(0, 1500)}` : ''}`);
};
const section = (titre) => console.log(`\n${titre}`);
const lireJson = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const sha256 = (t) => createHash('sha256').update(Buffer.from(String(t), 'utf8')).digest('hex');
const trier = (v) => {
  if (Array.isArray(v)) return v.map(trier);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, trier(v[k])]));
  return v;
};
const egal = (a, b) => JSON.stringify(trier(a)) === JSON.stringify(trier(b));
const NBSP = String.fromCharCode(0xa0);
/* CE QUE CE CONTRÔLE JUGE : les textes IMPRIMÉS (`src/data/mentions-devis.js`)
   et leurs RECETTES (`commeImprime` et `PAIRES`), qui vivent dans
   `scripts/donnees/mentions-recettes.mjs` depuis l'étape 0 bis de M2 — elles
   ne servent qu'ici et à l'empreinte de `verifier-legal`, et ne partent plus
   dans le paquet du téléphone. Les deux, réunis sous un seul nom : chaque
   vérification ci-dessous lit exactement ce qu'elle lisait avant. Et rien
   d'autre de ces recettes ne revient dans `src/` : un export de plus d'un
   côté ou de l'autre se DÉCIDE (vérifié tout de suite). */
const MD = Object.freeze({ ...MD_IMPRIMES, ...RECETTES });

const SOURCES = lireJson('./donnees/mentions-sources.json').sources;
const GRILLE = lireJson('./donnees/grille-2c-2.json');
const CHAMPS = lireJson('../supabase/champs-instantane.json');
const CHEMINS = new Set((CHAMPS.champs || []).map((c) => c.chemin));

/* ================================================================== */
/*  1. Le compte, en dur                                               */
/* ================================================================== */
/* 39 : les 38 de l'annexe B du cahier, dont l'entrée 38 (la construction
   neuve) GARDÉE, non imprimée (réponse Q2 = C du propriétaire, 29/11) ; et
   l'entrée 21 coupée en deux le 30/11 (les modalités dans les conditions, les
   réclamations dans les informations : une entrée n'a qu'une clé du
   document). Ce nombre ne se déplace que dans un commit qui dit pourquoi. */
const MENTIONS_ATTENDUES = 39;
section('1. Le nombre des mentions obligatoires');
verifier(`MENTIONS_OBLIGATOIRES compte EXACTEMENT ${MENTIONS_ATTENDUES} entrées (en dur)`,
  Array.isArray(MENTIONS_OBLIGATOIRES) && MENTIONS_OBLIGATOIRES.length === MENTIONS_ATTENDUES,
  `${MENTIONS_OBLIGATOIRES && MENTIONS_OBLIGATOIRES.length} entrée(s)`);

/* ================================================================== */
/*  2. Chaque entrée                                                    */
/* ================================================================== */
section('2. Chaque entrée : ses champs, sa citation, ses faits, ses points, sa nature');
const CHAMPS_D_UNE_ENTREE = ['cle', 'source', 'citation', 'cas', 'qui', 'quand', 'ou', 'temoin', 'faits', 'bloque', 'nature'];
const LETTRES = Object.keys(REPONSES);
const REPONSE_DE_LA_GRILLE = { C: 'consommateur', N: 'non_professionnel', H: 'professionnel_hors_activite', P: 'professionnel', V: 'vide' };
const CLES_DES_POINTS = new Set([...Object.keys(MOTIFS_DEVIS), ...MOTIFS.map((m) => m.cle)]);
const LIGNE_DE_LA_GRILLE = (cle) => (GRILLE.lignes || []).find((l) => Array.isArray(l.mentions) && l.mentions.includes(cle));
const fautesEntrees = [];
const clesVues = new Set();
for (const e of MENTIONS_OBLIGATOIRES) {
  const ou = `« ${e && e.cle} »`;
  if (!e || !egal(Object.keys(e).sort(), [...CHAMPS_D_UNE_ENTREE].sort())) { fautesEntrees.push(`${ou} : ses champs`); continue; }
  if (clesVues.has(e.cle)) fautesEntrees.push(`${ou} : en double`);
  clesVues.add(e.cle);
  const src = SOURCES.find((s) => s.cle === (e.source && e.source.cle));
  if (!src) fautesEntrees.push(`${ou} : sa source « ${e.source && e.source.cle} » n’est pas dans mentions-sources.json`);
  else if (src.identifiant !== e.source.identifiant) fautesEntrees.push(`${ou} : l’identifiant de sa source diffère`);
  if (e.citation === null) {
    if (!SANS_CITATION.includes(e.cle)) fautesEntrees.push(`${ou} : sans citation, hors de la liste fermée des décisions`);
  } else if (typeof e.citation !== 'string' || !e.citation || !src || !src.texte.includes(e.citation)) {
    fautesEntrees.push(`${ou} : sa citation n’est pas une sous-chaîne EXACTE de sa source`);
  }
  for (const c of e.cas) {
    if (!SOURCES.some((s) => s.cle === c) && !Object.prototype.hasOwnProperty.call(CAS_HORS_SOURCES, c)) {
      fautesEntrees.push(`${ou} : le cas « ${c} » n’est ni une source ni un cas hors sources`);
    }
  }
  for (const f of e.faits) if (!CHEMINS.has(f)) fautesEntrees.push(`${ou} : le fait « ${f} » n’est pas un chemin de l’instantané`);
  for (const b of e.bloque) if (!CLES_DES_POINTS.has(b)) fautesEntrees.push(`${ou} : le point « ${b} » n’existe pas`);
  if (!Object.prototype.hasOwnProperty.call(QUAND, e.quand)) fautesEntrees.push(`${ou} : le prédicat « ${e.quand} »`);
  if (!OU.includes(e.ou)) fautesEntrees.push(`${ou} : la clé du document « ${e.ou} »`);
  if ((e.ou === 'aucun') !== (e.temoin === null)) fautesEntrees.push(`${ou} : un témoin ⇔ une clé du document`);
  const ligne = LIGNE_DE_LA_GRILLE(e.cle);
  if (!ligne) fautesEntrees.push(`${ou} : aucune ligne de la grille ne la porte`);
  for (const x of LETTRES) {
    if (!NATURES.includes(e.nature[x])) fautesEntrees.push(`${ou} : la nature ${x}`);
    if (ligne && e.nature[x] !== ligne.natures[REPONSE_DE_LA_GRILLE[x]]) {
      fautesEntrees.push(`${ou} : sa nature pour ${x} (${e.nature[x]}) n’est pas celle de la grille (${ligne.natures[REPONSE_DE_LA_GRILLE[x]]})`);
    }
  }
  const quiAttendu = LETTRES.filter((x) => e.nature[x] !== 'aucun');
  if (!egal([...e.qui].sort(), [...quiAttendu].sort())) fautesEntrees.push(`${ou} : son qui (${e.qui.join('')}) ≠ les réponses de la grille (${quiAttendu.join('')})`);
  if (e.temoin) {
    for (const g of e.temoin) {
      for (const alt of g) {
        const m = /^\{(.+)\}$/.exec(alt);
        if (m && !Object.prototype.hasOwnProperty.call(JETONS_DU_TEMOIN, alt) && !CHEMINS.has(m[1])) {
          fautesEntrees.push(`${ou} : le témoin ${alt} n’est ni un jeton ni un chemin`);
        }
      }
    }
  }
}
verifier(`les ${MENTIONS_OBLIGATOIRES.length} entrées ont leurs onze champs ; chaque citation est une sous-chaîne EXACTE de sa source (ou une `
  + 'décision de la liste fermée) ; chaque fait est un chemin de l’instantané ; chaque point existe ; prédicat et clé des listes fermées ; '
  + 'les natures ÉGALES à la grille, et « qui » = les réponses où elle n’est pas « aucun »', fautesEntrees.length === 0,
fautesEntrees.join(' | '));
const lignesSansMention = (GRILLE.lignes || []).filter((l) => !(l.mentions || []).every((m) => clesVues.has(m))).map((l) => l.id);
verifier('…et chaque mention que la grille nomme est une entrée de la liste', lignesSansMention.length === 0, lignesSansMention.join(', '));

/* ================================================================== */
/*  3. Les sources                                                      */
/* ================================================================== */
section('3. Les sources : le SHA-256 de chaque texte, et celui des trois textes reproduits, EN DUR');
/* Relevés dans les en-têtes des fichiers tirés de LEGI (`…/textes/*-XML-brut.txt`
   du cahier), indépendants du dépôt : réécrire un texte ET son SHA dans
   `mentions-sources.json` ne passe pas (CT12, S2). */
const SHA_EN_DUR = Object.freeze({
  conso_annexe_R221_1: 'b3cf051a88ba4a8243b8be8de260eba4f87f0a489a02334af4aef3f49f0189ca',
  arrete_2017_annexe2: '3e1597cba0b6934e03dababc4d54a6513049aea074cba1a6b51345284a0f1c92',
  conso_annexe_R221_3: '3ff122b3e417272d5499e93e417f34757062c8f6bcfddb82a6e4b192d9f3b74f',
});
const fautesSha = SOURCES.filter((s) => typeof s.texte !== 'string' || sha256(s.texte) !== s.sha256).map((s) => s.cle);
verifier(`les ${SOURCES.length} sources : le SHA-256 de chaque texte (UTF-8, lignes jointes par « \\n ») égale celui qu’elle annonce`,
  SOURCES.length > 30 && fautesSha.length === 0, fautesSha.join(', '));
const fautesEnDur = Object.entries(SHA_EN_DUR).filter(([cle, sha]) => {
  const s = SOURCES.find((x) => x.cle === cle);
  return !s || s.sha256 !== sha || sha256(s.texte) !== sha;
}).map(([cle]) => cle);
verifier('…et les trois textes reproduits (le formulaire, l’annexe 2 de l’arrêté, l’avis type) ont le SHA écrit EN DUR ici',
  fautesEnDur.length === 0, fautesEnDur.join(', '));

/* ================================================================== */
/*  4. Les textes reproduits                                            */
/* ================================================================== */
section('4. Chaque texte reproduit = commeImprime(source) puis ses paires, et rien d’autre — et sa copie en toutes lettres');
const GENRES_DE_PAIRE = ['donnee', 'passage_officiel', 'retrait'];
function refaire(cle) {
  const p = MD.PAIRES[cle];
  const s = SOURCES.find((x) => x.cle === p.source);
  if (!s) throw new Error(`source ${p.source} absente`);
  let lignes = MD.commeImprime(s.texte).split('\n').slice(p.lignes[0], p.lignes[1]);
  for (const q of p.paires) {
    if (!GENRES_DE_PAIRE.includes(q.genre)) throw new Error(`une paire du genre « ${q.genre} »`);
    if (typeof q.origine !== 'string' || !q.origine.trim()) throw new Error('une paire sans origine');
    if (q.vers === null) {
      if (lignes.filter((l) => l === q.de).length !== 1) throw new Error(`le paragraphe à retirer « ${q.de} » n’est pas là une fois`);
      lignes = lignes.filter((l) => l !== q.de);
    } else {
      const t = lignes.join('\n');
      if (t.split(q.de).length !== 2) throw new Error(`la paire « ${q.de} » n’est pas là une fois`);
      /* LE GENRE DE LA PAIRE, jugé (S6, DR22) — sinon un mot d'Opus glissé
         dans une paire ferait du texte officiel une rédaction d'Opus :
           - une DONNÉE ne fait que remplacer la marque de l'instruction
             (« (2) », le crochet) par des PLACES : les lettres hors des
             places et de « tél. » sont celles de `de` sans sa marque ;
           - un PASSAGE OFFICIEL remplace la marque « (n) » par un passage
             que la source cite ENTRE GUILLEMETS — tel quel, ou sans « la
             mention inutile » que l'instruction dit de supprimer ;
           - un RETRAIT ne fait que retirer : `vers` est `de` sans sa marque
             (ou vide, ou le paragraphe entier retiré). */
      const lettres = (x) => String(x).replace(/\{[A-Za-z]+\}/g, '').replace(/tél\./g, '').replace(/[^\p{L}]/gu, '');
      const sansMarque = (x) => String(x).replace(/\(\d\)|\[[^\]]*\]/g, '');
      if (q.genre === 'donnee' && (lettres(q.vers) !== lettres(sansMarque(q.de)) || !/\{[A-Za-z]+\}/.test(q.vers))) {
        throw new Error(`la donnée « ${q.vers} » porte autre chose que des places`);
      }
      if (q.genre === 'passage_officiel') {
        const norm = MD.commeImprime(s.texte);
        const cites = [...norm.matchAll(/«\s*([^»]*?)\s*»/g)].map((x) => x[1]);
        const sansInutile = cites.map((x) => x.replace(/ ou [^[\]]*\[supprimer les mentions inutiles\]/g, ''));
        if (![...cites, ...sansInutile].some((x) => q.vers === q.de.replace(/\(\d\)\.?/, x))) {
          throw new Error(`le passage « ${q.vers.slice(0, 60)}… » n’est pas un passage que la source cite`);
        }
      }
      if (q.genre === 'retrait' && !(q.vers === '' || q.vers === sansMarque(q.de).replace(/\s+([.,;:])/g, '$1').trim())) {
        throw new Error(`le retrait « ${q.de} » → « ${q.vers} » ne fait pas que retirer`);
      }
      lignes = t.split(q.de).join(q.vers).split('\n');
    }
  }
  return lignes;
}
const fautesRefaits = [];
for (const cle of Object.keys(MD.REPRODUITS)) {
  if (!MD.PAIRES[cle]) { fautesRefaits.push(`${cle} : sans paires`); continue; }
  try {
    if (!egal(refaire(cle), MD.REPRODUITS[cle])) fautesRefaits.push(`${cle} : ne se refait pas depuis sa source`);
  } catch (err) { fautesRefaits.push(`${cle} : ${err.message}`); }
}
for (const cle of Object.keys(MD.PAIRES)) if (!MD.REPRODUITS[cle]) fautesRefaits.push(`${cle} : des paires sans texte`);
verifier(`les ${Object.keys(MD.REPRODUITS).length} textes reproduits se refont depuis leur source (commeImprime, puis les paires, chacune `
  + 'trouvée UNE fois, d’un des trois genres — donnée, passage officiel, retrait — et rien d’autre)',
egal(Object.keys(MD.REPRODUITS).sort(), ['avisType', 'certification10', 'certification55', 'formulaire', 'piecesRemplacees'])
  && fautesRefaits.length === 0, fautesRefaits.join(' | '));
/* L'ordre D7 : normaliser d'ABORD, puis les paires (écrites normalisées) —
   une paire qui porte « ’ » ne se trouverait pas dans la source brute. */
verifier('…l’ordre D7 : la source est normalisée AVANT les paires — le passage officiel (6), écrit avec « ’ », est dans la source '
  + 'NORMALISÉE et pas dans la source brute (qui a l’apostrophe droite)',
Object.values(MD.PAIRES).some((p) => {
  const s = SOURCES.find((x) => x.cle === p.source);
  const passages = (t) => [...t.matchAll(/(?:«|")\s*([^»"]*?)\s*(?:»|")/g)]
    .map((x) => x[1].replace(/ ou [^[\]]*\[supprimer les mentions inutiles\]/g, ''));
  return p.paires.some((q) => q.genre === 'passage_officiel' && typeof q.vers === 'string' && q.vers.includes('’')
    && !passages(s.texte).includes(q.vers) && passages(MD.commeImprime(s.texte)).includes(q.vers));
}));
const NORMALISE = [['l\'a "x" et “y”', 'l’a «x» et «y»'], ['A l\'attention :', 'A l’attention :'], [`10${NBSP}%`, `10${NBSP}%`],
  ['(*) Rayez', '(*) Rayez'], ['a : b ; c ? d !', 'a : b ; c ? d !']];
const fautesNorm = NORMALISE.filter(([a, b]) => MD.commeImprime(a) !== b).map(([a]) => a);
let leve = false;
try { MD.commeImprime('un " seul'); } catch (err) { leve = true; }
verifier('commeImprime, en toutes lettres : l’apostrophe et les guillemets SEULS changent — aucune espace, aucune lettre (« A l’attention » reste '
  + 'sans accent), « (*) » gardé ; un guillemet sans son pair LÈVE', fautesNorm.length === 0 && leve, fautesNorm.join(' | '));
/* OÙ VIVENT LES RECETTES (étape 0 bis de M2, 05/12/2026) : `commeImprime` et
   `PAIRES` ne servent qu'aux contrôles ; rangées dans `mentions-devis.js`,
   que la page importe, elles partaient dans le paquet du téléphone. La
   propriété : `mentions-devis.js` n'exporte QUE les six textes imprimés, les
   recettes n'exportent QUE leurs deux noms, et aucun nom n'est des deux
   côtés (la réunion `MD`, plus haut, en cacherait un). */
const EXPORTS_IMPRIMES = ['MARQUEURS_DROIT', 'MENTION_FRANCHISE', 'OPUS', 'REPRODUITS', 'TYPES_INSTALLATION_IMPRIMES', 'VERSION_MENTIONS'];
const EXPORTS_RECETTES = ['PAIRES', 'commeImprime'];
verifier('`commeImprime` et `PAIRES` vivent dans `scripts/donnees/mentions-recettes.mjs`, et lui seul : `mentions-devis.js` (le paquet du '
  + 'téléphone) n’exporte que ses six textes imprimés, sans aucune recette',
egal(Object.keys(MD_IMPRIMES).sort(), EXPORTS_IMPRIMES) && egal(Object.keys(RECETTES).sort(), EXPORTS_RECETTES)
  && Object.keys(MD).length === EXPORTS_IMPRIMES.length + EXPORTS_RECETTES.length,
`${Object.keys(MD_IMPRIMES).sort().join(', ')} | ${Object.keys(RECETTES).sort().join(', ')}`);

/* LES COPIES EN TOUTES LETTRES — fabriquées le 30/11/2026 depuis l'objet
   exporté, puis RELUES (l'insécable écrite `${NBSP}`) : un texte imprimé qui
   change sans sa copie, ou l'inverse, rougit. Changer un texte de droit se
   DÉCIDE : `mentions-devis.js`, cette copie, et la relecture du juriste
   (`MENTIONS_RELUES_*`, que l'empreinte rend périmée). */
const COPIE_REPRODUITS = {
  avisType: [
    'INFORMATIONS CONCERNANT L’EXERCICE DU DROIT DE RÉTRACTATION',
    'Droit de rétractation',
    'Vous avez le droit de vous rétracter du présent contrat sans donner de motif dans un délai de quatorze jours.',
    'Le délai de rétractation expire quatorze jours après le jour de la conclusion du contrat.',
    'Pour exercer le droit de rétractation, vous devez nous notifier ({nom}, {adresse}, {codePostal} {commune}, tél. {telephone}, {email}) votre décision de rétractation du présent contrat au moyen d’une déclaration dénuée d’ambiguïté (par exemple, lettre envoyée par la poste ou courrier électronique). Vous pouvez utiliser le modèle de formulaire de rétractation mais ce n’est pas obligatoire.',
    'Pour que le délai de rétractation soit respecté, il suffit que vous transmettiez votre communication relative à l’exercice du droit de rétractation avant l’expiration du délai de rétractation.',
    'Effets de rétractation',
    'En cas de rétractation de votre part du présent contrat, nous vous rembourserons tous les paiements reçus de vous, y compris les frais de livraison (à l’exception des frais supplémentaires découlant du fait que vous avez choisi, le cas échéant, un mode de livraison autre que le mode moins coûteux de livraison standard proposé par nous) sans retard excessif et, en tout état de cause, au plus tard quatorze jours à compter du jour où nous sommes informés de votre décision de rétractation du présent contrat. Nous procéderons au remboursement en utilisant le même moyen de paiement que celui que vous aurez utilisé pour la transaction initiale, sauf si vous convenez expressément d’un moyen différent ; en tout état de cause, ce remboursement n’occasionnera pas de frais pour vous.',
    'Si vous avez demandé de commencer la prestation de services pendant le délai de rétractation, vous devrez nous payer un montant proportionnel à ce qui vous a été fourni jusqu’au moment où vous nous avez informé de votre rétractation du présent contrat, par rapport à l’ensemble des prestations prévues par le contrat.',
  ],
  formulaire: [
    'MODÈLE DE FORMULAIRE DE RÉTRACTATION',
    '(Veuillez compléter et renvoyer le présent formulaire uniquement si vous souhaitez vous rétracter du contrat.)',
    'A l’attention de {nom}, {adresse}, {codePostal} {commune}, {email} :',
    'Je/nous (*) vous notifie/notifions (*) par la présente ma/notre (*) rétractation du contrat portant sur la vente du bien (*)/pour la prestation de services (*) ci-dessous :',
    'Commandé le (*)/reçu le (*) :',
    'Nom du (des) consommateur(s) :',
    'Adresse du (des) consommateur(s) :',
    'Signature du (des) consommateur(s) (uniquement en cas de notification du présent formulaire sur papier) :',
    'Date :',
    '(*) Rayez la mention inutile.',
  ],
  piecesRemplacees: [
    'Souhaitez-vous conserver les pièces, éléments ou appareils remplacés ?',
    'OUI □ NON □',
    'Signature du consommateur précédée de la mention manuscrite « Lu et approuvé ».',
  ],
  certification10: [
    `Je soussigné(e)............................ certifie, que les travaux réalisés concernent des locaux à usage d’habitation achevés depuis plus de deux ans et qu’ils n’auront pas pour effet, sur une période de deux ans au plus, de concourir à la production d’un immeuble neuf au sens du 2° du 2 du I de l’article 257 du CGI, ni d’entraîner une augmentation de la surface de plancher des locaux existants supérieure à 10${NBSP}%.`,
  ],
  certification55: [
    'Je soussigné(e)........................... (Nom, prénoms) certifie, en qualité de preneur de la prestation, que les travaux réalisés concernent des locaux à usage d’habitation achevés depuis plus de deux ans, qu’ils n’auront pas pour effet, sur une période de deux ans au plus, de concourir à la production d’un immeuble neuf au sens du 2° du 2 du I de l’article 257 du CGI, ni d’entraîner une augmentation de la surface de plancher des locaux existants supérieure à 10 % et qu’ils ont la nature de travaux de rénovation énergétique.',
  ],
};
verifier('…et chaque texte reproduit est ÉGAL à sa copie en toutes lettres (A sans accent, « (*) », les espaces de la source)',
  egal(MD.REPRODUITS, COPIE_REPRODUITS));

/* ================================================================== */
/*  5. Les rédactions d'Opus, les marqueurs, les types, la franchise   */
/* ================================================================== */
section('5. Les rédactions d’Opus, les marqueurs, les types d’installation, la franchise : leur copie, et les mots interdits');
const COPIE_OPUS = {
  titreUrgenceSeule: 'Droit de rétractation',
  urgence: 'Le droit de rétractation ne peut être exercé pour les travaux d’entretien ou de réparation à réaliser en urgence au domicile du consommateur et expressément sollicités par lui, dans la limite des pièces de rechange et travaux strictement nécessaires pour répondre à l’urgence (code de la consommation, art. L. 221-28, 8°). Les lignes marquées « réparation urgente » sont proposées à ce titre.',
  mixte: 'Les informations ci-dessous valent pour les travaux qui ne sont pas marqués « réparation urgente ».',
  demandeTitre: 'Demande de commencer les travaux avant la fin du délai de rétractation',
  demande: 'Je demande que l’exécution des travaux commence avant la fin du délai de rétractation. Je reconnais qu’après que le professionnel aura entièrement exécuté le contrat, je ne disposerai plus du droit de rétractation.',
  piecesTitre: 'Pièces, éléments ou appareils remplacés',
  certificationTitre: 'Certification du client pour le taux réduit de TVA',
  certificationPrefixe10: `Pour les travaux au taux de 10${NBSP}% :`,
  certificationPrefixe55: `Pour les travaux au taux de 5,5${NBSP}% :`,
  certificationPrefixe55Photovoltaique: `Pour les travaux au taux de 5,5${NBSP}%, autres que l’installation de panneaux photovoltaïques :`,
  certificationDate: 'Date :',
  certificationSignature: 'Signature du client :',
  retenue: 'Retenue de garantie : {taux} du montant de chaque acompte (loi n° 71-584 du 16 juillet 1971). Elle garantit l’exécution des travaux, pour satisfaire, le cas échéant, aux réserves faites à la réception par le maître de l’ouvrage. Le maître de l’ouvrage consigne une somme égale à la retenue entre les mains d’un consignataire accepté par les deux parties ou, à défaut, désigné par le président du tribunal judiciaire ou du tribunal de commerce. La retenue n’est pas pratiquée si l’entrepreneur fournit, pour un montant égal, une caution personnelle et solidaire d’une banque, d’un établissement financier habilité ou d’une société de caution mutuelle. À l’expiration d’un délai d’un an à compter de la réception des travaux, faite avec ou sans réserve, la caution est libérée ou les sommes consignées sont versées à l’entrepreneur, même en l’absence de mainlevée, si le maître de l’ouvrage n’a pas notifié à la caution ou au consignataire, par lettre recommandée, son opposition motivée par l’inexécution des obligations de l’entrepreneur.',
  dechetsTitre: 'Déchets du chantier',
  dechetsQuantite: 'Estimation de la quantité totale de déchets : {quantite} {unite}.',
  dechetsUnites: {
    m3: { singulier: 'm³', pluriel: 'm³' },
    t: { singulier: 'tonne', pluriel: 'tonnes' },
  },
  dechetsCollecte: 'Collecte séparée prévue pour : {flux}.',
  dechetsAucuneCollecte: 'Aucune collecte séparée n’est prévue.',
  dechetsSurPlace: 'Sur le chantier : {surPlace}.',
  dechetsPoints: 'Points de collecte prévus :',
  dechetsLieu: '{raisonSociale}, {adresse}, {codePostal} {commune} — {type}',
  dechetsAucunDepot: 'Aucun dépôt : rien ne quittera le chantier.',
  dechetsCout: 'Estimation des coûts de gestion et d’enlèvement de ces déchets : {montant} (compris dans les prix du devis).',
  dechetsRubriques: {
    quantite: 'l’estimation de la quantité',
    tri: 'le tri',
    lieu: 'les points de collecte',
    cout: 'l’estimation des coûts',
  },
  energieTitre: 'Travaux d’économies d’énergie ou d’énergie renouvelable',
  energieSigne: '{travaux} : l’entreprise détient le label ou signe de qualité « {intitule} »{delivre}, valable jusqu’au {fin} ; son justificatif est à annexer à ce devis.',
  energieDelivrePar: ' (délivré par {organisme})',
  energieDelivreParNumero: ' (délivré par {organisme}, n° {reference})',
  energieNonDetenu: '{travaux} : l’entreprise ne détient pas de label ou de signe de qualité pour ces catégories de travaux.',
  energieSansSousTraitant: 'L’entreprise ne recourt à aucun sous-traitant pour ces travaux.',
  energieSousTraitants: 'Sous-traitants qui contribueront à l’exécution du contrat :',
  energieSousTraitant: '{raisonSociale}, SIRET {siret} : {etat}.',
  energieSousTraitantDetient: 'détient un label ou signe de qualité pour {travaux}, valable jusqu’au {fin}, son justificatif à annexer à ce devis',
  energieSousTraitantNeDetientPas: 'ne détient pas de label ou de signe de qualité pour {travaux}',
  energieSousTraitantSeparateur: ' ; ',
  energieManque: {
    label: 'le label des travaux cochés',
    sousTraitance: 'la réponse sur les sous-traitants',
  },
  energieAides: 'Lorsque l’octroi d’une aide financière est subordonné à la détention d’un label ou d’un signe de qualité pour une catégorie de travaux, cette aide ne peut pas être obtenue pour les travaux de cette catégorie réalisés par une entreprise qui ne le détient pas.',
  septJours: 'Aucun paiement ni aucune contrepartie, sous quelque forme que ce soit, ne sera reçu avant l’expiration d’un délai de sept jours à compter de la conclusion du contrat.',
  payableALaSignature: {
    acompte: 'L’acompte est payable à la signature du devis.',
    arrhes: 'Les arrhes sont payables à la signature du devis.',
    sansNature: 'La somme demandée d’avance est payable à la signature du devis.',
  },
  payableAuHuitiemeJour: {
    acompte: 'L’acompte est payable au plus tôt le huitième jour suivant la conclusion du contrat.',
    arrhes: 'Les arrhes sont payables au plus tôt le huitième jour suivant la conclusion du contrat.',
    sansNature: 'La somme demandée d’avance est payable au plus tôt le huitième jour suivant la conclusion du contrat.',
  },
  decennale: 'Attestation d’{assuranceDecennale} de l’entreprise : à joindre à ce devis.',
  signaturesTitre: 'Signatures',
  signaturesEntreprise: 'Pour l’entreprise',
  signaturesClient: 'Le client',
  signaturesBonPourAccord: 'Bon pour accord sur le devis n° {numero} d’un montant de {montant}',
  signaturesDate: 'Date :',
  signaturesSignature: 'Signature :',
  signaturesPied: 'Fait en ……… exemplaires originaux.',
};
const COPIE_MARQUEURS_DROIT = {
  acompteSignature: { texte: '[à compléter : quand se paie la somme demandée d’avance — pas avant sept jours pour ce client]', cle: 'devis_acompte_signature' },
  acompteSignatureNeuf: { texte: '[à compléter : quand se paie la somme demandée d’avance — voyez « Conditions »]', cle: 'devis_acompte_signature' },
  decennale: { texte: '[à compléter : l’attestation de votre {assuranceDecennale}, ou « Non » dans « Le chantier »]', cle: 'devis_decennale' },
  attestationDate: { texte: '[à compléter : la date de fin de votre attestation décennale]', cle: 'devis_attestation_date' },
  attestation: { texte: '[à compléter : l’attestation de votre {assuranceDecennale}]', cle: 'devis_attestation' },
  dechets: { texte: '[à compléter : ce que deviendront les déchets du chantier, ou « Non » si ce ne sont ni des travaux sur un bâtiment ni du jardinage]', cle: 'devis_dechets' },
  dechetsRubriques: { texte: '[à compléter : {rubriques} des déchets du chantier]', cle: 'devis_dechets_rubriques' },
  energie: { texte: '[à compléter : les travaux d’économies d’énergie de ce devis, ou « Aucun de ces travaux »]', cle: 'devis_energie' },
  energieMentions: { texte: '[à compléter : {manque} — label RGE et sous-traitance]', cle: 'devis_energie_mentions' },
  energieMentionsPrudence: { texte: '[à compléter : {manque} — label RGE et sous-traitance]', cle: 'devis_energie_mentions_prudence' },
  tauxReduitNeuf: { texte: '[à compléter : un taux réduit sur un bâtiment neuf — voyez « Le chantier »]', cle: 'devis_taux_reduit_neuf' },
  voirEnTete: { texte: '[à compléter : voir l’en-tête]', cle: null },
};
const COPIE_TYPES = [
  { cle: 'decheterie_publique', libelle: 'Déchèterie publique' },
  { cle: 'decheterie_pro', libelle: 'Déchèterie professionnelle' },
  { cle: 'negoce', libelle: 'Point de reprise d’un distributeur de matériaux' },
  { cle: 'tri', libelle: 'Installation de tri, de transit ou de regroupement' },
  { cle: 'valorisation', libelle: 'Installation de valorisation (recyclage)' },
  { cle: 'stockage_inertes', libelle: 'Installation de stockage de déchets inertes' },
  { cle: 'stockage_non_dangereux', libelle: 'Installation de stockage de déchets non dangereux' },
  { cle: 'stockage_dangereux', libelle: 'Installation de stockage de déchets dangereux' },
  { cle: 'vegetaux', libelle: 'Plateforme de compostage ou de broyage de végétaux' },
  { cle: 'collecteur', libelle: 'Collecteur (benne posée sur le chantier)' },
  { cle: 'depot_entreprise', libelle: 'Dépôt de l’entreprise' },
  { cle: 'autre', libelle: null },
];
const COPIE_FRANCHISE = 'TVA non applicable, article 293 B du CGI';
verifier('chaque rédaction d’Opus est ÉGALE à sa copie en toutes lettres (clés comprises : une rédaction ajoutée sans sa copie rougit)',
  egal(MD.OPUS, COPIE_OPUS));
verifier('…chaque marqueur du droit, son texte ET la clé du point qu’il montre ; les douze types d’installation tels qu’ils s’impriment ; la '
  + 'mention de franchise', egal(MD.MARQUEURS_DROIT, COPIE_MARQUEURS_DROIT) && egal(MD.TYPES_INSTALLATION_IMPRIMES, COPIE_TYPES)
  && MD.MENTION_FRANCHISE === COPIE_FRANCHISE);
verifier('…et les types d’installation sont ceux de « Mon entreprise », dans le même ordre (`TYPES_INSTALLATION`, `emetteur.js`) ; seul '
  + '« Dépôt de votre entreprise » devient « Dépôt de l’entreprise » (la page parle au client) ; « autre » imprime le libellé précisé',
egal(MD.TYPES_INSTALLATION_IMPRIMES.map((t) => t.cle), TYPES_INSTALLATION.map((t) => t.cle))
  && MD.TYPES_INSTALLATION_IMPRIMES.every((t) => {
    const ecran = TYPES_INSTALLATION.find((x) => x.cle === t.cle);
    if (t.cle === 'autre') return t.libelle === null;
    if (t.cle === 'depot_entreprise') return t.libelle === 'Dépôt de l’entreprise' && ecran.libelle !== t.libelle;
    return ecran && ecran.libelle === t.libelle;
  }));
/* Des PROPRIÉTÉS, en plus de la copie : si un jour la copie suit un texte
   fautif, elles rougissent quand même (S18, S18 bis, S27, S74). */
const proprietes = [
  ['les sept jours ne citent pas la loi (DR2) et ne parlent pas de « signature »',
    !/L\.\s?221-10|Conformément|signature/i.test(MD.OPUS.septJours) && MD.OPUS.septJours.includes('ne sera reçu')],
  ['« au plus tôt le huitième jour suivant la CONCLUSION du contrat », jamais « suivant la signature »',
    Object.values(MD.OPUS.payableAuHuitiemeJour).every((t) => t.includes('huitième jour suivant la conclusion du contrat') && !/suivant la signature/.test(t))],
  ['la retenue : jamais « un an » sans « opposition »', !/un an/.test(MD.OPUS.retenue) || /opposition/.test(MD.OPUS.retenue)],
  ['le nombre des originaux s’écrit à la main (« ……… »), jamais « deux »', MD.OPUS.signaturesPied.includes('………') && !/deux/i.test(MD.OPUS.signaturesPied)],
  ['l’attestation décennale « à joindre », jamais « jointe »', /à joindre à ce devis/.test(MD.OPUS.decennale) && !/jointe/.test(MD.OPUS.decennale)],
  ['un justificatif « à annexer », jamais « annexé »', [MD.OPUS.energieSigne, MD.OPUS.energieSousTraitantDetient].every((t) => /à annexer/.test(t) && !/annexée?s? à ce devis/.test(t))],
  ['la case est « □ » (U+25A1), jamais « ■ », « ☒ », « ✓ », « ✔ »',
    MD.REPRODUITS.piecesRemplacees[1] === `OUI ${String.fromCharCode(0x25a1)} NON ${String.fromCharCode(0x25a1)}`
      && !/[■☒✓✔]/.test(JSON.stringify([MD.OPUS, MD.REPRODUITS]))],
];
const proprietesFausses = proprietes.filter(([, ok]) => !ok).map(([n]) => n);
verifier('…et des PROPRIÉTÉS écrites à part (si la copie suivait un jour un texte fautif) : les sept jours sans la loi, le huitième jour après la '
  + 'CONCLUSION, « un an » avec « opposition », « ……… exemplaires », « à joindre », « à annexer », « □ »',
proprietesFausses.length === 0, proprietesFausses.join(' | '));
const epreuves = contreEpreuves();
verifier(`la liste des mots interdits (${MOTS_INTERDITS.length} règles, scripts/donnees/mots-interdits.mjs — la MÊME que B.14) : sa contre-épreuve`,
  MOTS_INTERDITS.length >= 15 && MOTS_INTERDITS.some((r) => r.cle === 'marque_instruction') && epreuves.length === 0, epreuves.join(' | '));
const imprimes = [];
const feuilles = (v, chemin) => {
  if (typeof v === 'string') imprimes.push([chemin, v]);
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (k !== 'cle') feuilles(x, `${chemin}.${k}`);
};
feuilles(MD.REPRODUITS, 'REPRODUITS'); feuilles(MD.OPUS, 'OPUS'); feuilles(MD.MARQUEURS_DROIT, 'MARQUEURS_DROIT');
MD.TYPES_INSTALLATION_IMPRIMES.forEach((t) => t.libelle && imprimes.push([`TYPES.${t.cle}`, t.libelle]));
imprimes.push(['MENTION_FRANCHISE', MD.MENTION_FRANCHISE]);
const fautifsMots = imprimes.map(([c, t]) => [c, fautesDesMots(t)]).filter(([, f]) => f.length).map(([c, f]) => `${c} : ${f.join(', ')}`);
verifier(`les ${imprimes.length} textes imprimés (lus dans les OBJETS exportés, jamais dans le texte du fichier) : aucun mot interdit hors `
  + 'des exceptions nommées', imprimes.length > 100 && fautifsMots.length === 0, fautifsMots.join(' | '));

/* ================================================================== */
/*  6. La présence, dans les deux sens, sur un plan de cas              */
/* ================================================================== */
section('6. Chaque mention, à sa place, EXACTEMENT quand elle est due — sur un plan par paires, plus un cas nommé par sabotage');
const debut = Date.now();
/* LE TEMPS, écrit ici : le plan et les pages se composent en moins de
   30 s (le délai par contrôle de `npm run verifier` est 300 s). */
const TEMPS_MAX_MS = 30000;

/* --- Les données des cas : INVENTÉES (cinq zéros en tête des SIRET, une
   entreprise « ESSAI », un client « Mme TÉMOIN »). ------------------------ */
const MAINTENANT = Date.UTC(2026, 10, 26, 9, 30);
const ENT = Object.freeze({
  id: 'ent-1', pro_id: 'pro-1', siren: '000004887', siret: '00000488700014', denomination: 'ESSAI A', nom_commercial: null,
  est_ei: false, forme_juridique: '5499', est_siege: true, tva: 'FR26000004887', adresse: '12 RUE DE L ESSAI 13004 MARSEILLE',
  code_postal: '13004', commune: 'MARSEILLE', statut_diffusion: 'O', maj_insee: '2026-09-02', source: 'registre',
  verifie_le: '2026-09-28T22:30:00.000Z', retiree_le: null,
});
const EM_COMPLET = Object.freeze({
  id: 'em-1', pro_id: 'pro-1', denomination_ei: null, registre: 'rcs', greffe_ville: 'Marseille', capital_centimes: 100000,
  capital_variable: false, en_liquidation: false, locataire_gerant: false, etablissement_adresse: null,
  etablissement_code_postal: null, etablissement_ville: null, siege_adresse: null, siege_code_postal: null, siege_ville: null,
  telephone: '04 91 00 00 00', email: 'contact@exemple-opus.test', regime_tva: 'reel', regime_tva_declare_le: '2026-09-01T10:00:00Z',
  mediateur_nom: 'Médiation Témoin', mediateur_adresse: '1 rue du Médiateur, Paris', mediateur_site: 'https://exemple-opus.test/',
  garantie_legale_texte: 'Parfait achèvement, biennale et décennale.', garantie_commerciale_texte: 'Deux ans sur la pose.',
  sav_texte: 'Sous quarante-huit heures.', modalites_paiement_texte: 'Paiement à réception de facture.',
  modalites_execution_texte: 'Travaux réalisés aux dates convenues.', reclamations_texte: 'Par écrit, réponse sous quinze jours.',
  modifie_le: '2026-11-01T10:00:00Z',
});
/* L'en-tête INCOMPLET : ce qu'un particulier doit avoir et que rien n'écrit —
   le marqueur pour un client protégé, rien pour un client professionnel. */
const EM_INCOMPLET = Object.freeze({
  ...EM_COMPLET, telephone: null, email: null, mediateur_nom: null, mediateur_adresse: null, mediateur_site: null,
  garantie_legale_texte: null, garantie_commerciale_texte: null, sav_texte: null, modalites_paiement_texte: null,
  modalites_execution_texte: null, reclamations_texte: null,
});
const assurance = (id, o) => ({
  id, pro_id: 'pro-1', nature: 'decennale', libelle: null, assureur_nom: 'Assureur Témoin', assureur_coordonnees: '1 rue des Assureurs, Paris',
  couverture: 'France métropolitaine', numero_contrat: 'C-42', valide_jusquau: '2027-06-30', created_at: '2026-10-01T08:00:00+00:00',
  attestation_chemin: 'pro-1/attestation-decennale.pdf', ...o,
});
const ASSURANCES = {
  jointe: [assurance('as-1', {})],
  sans_date: [assurance('as-1', { valide_jusquau: null })],
  absente: [assurance('as-2', { nature: 'rc_pro', numero_contrat: null })],
  /* FINIE LA VEILLE du jour des cas (2c-5c, E0b) : hors de l'axe
     `attestation`, pour les deux cas nommés « 2c-5c » seulement. Sans eux, ce
     contrôle ne composait aucune assurance finie, et ne voyait donc rien de ce
     que la page en dit. */
  finie: [assurance('as-1', { valide_jusquau: '2026-11-25' })],
};
const TARIFS = Object.freeze({ pro_id: 'pro-1', frais_deplacement_centimes: 3500, frais_deplacement_texte: 'au-delà de 20 km', affiche: false });
const CLIENT = Object.freeze({
  id: 'cli-1', pro_id: 'pro-1', type: 'particulier', nom: 'Mme TÉMOIN', siret: null, telephone: '06 39 98 00 11',
  email: 'temoin@exemple-opus.test', adresse: '99 rue du Témoin', code_postal: '13410', ville: 'Lambesc', notes: null, archive: false,
  created_at: '2026-10-05T10:00:00+00:00', modifie_le: '2026-10-05T10:00:00+00:00',
});
const LIEU = Object.freeze({
  id: 'lieu-1', pro_id: 'pro-1', raison_sociale: 'Recyclage témoin', adresse: '5 chemin du Témoin', code_postal: '13410', ville: 'Lambesc',
  type_installation: 'decheterie_pro', libelle: null, created_at: '2026-10-01T08:00:00+00:00',
});
const TRAVAUX_COCHES = ['isolation_combles', 'chaudiere'];
const signe = (o) => ({
  id: 'lab-1', pro_id: 'pro-1', organisme: 'Organisme témoin', intitule: 'Signe témoin', reference: null,
  categories: ['isolation_combles', 'chaudiere', 'photovoltaique'], valide_jusquau: '2027-06-30',
  justificatif_chemin: 'pro-1/certificat-lab-1.pdf', created_at: '2026-10-01T08:00:00+00:00', ...o,
});
const SIGNES = {
  valable: [signe({})],
  expire: [signe({ valide_jusquau: '2026-10-01' })],
  sans_certificat: [signe({ justificatif_chemin: null })],
};
const sousTraitant = (o) => ({
  id: 'st-1', pro_id: 'pro-1', raison_sociale: 'Sous-traitant témoin', siret: '00000496000019', label_detient: false,
  label_categories: null, label_valide_jusquau: null, label_justificatif_chemin: null, created_at: '2026-10-01T08:00:00+00:00', ...o,
});
const SOUS_TRAITANTS = {
  complet: [sousTraitant({})],
  incomplet: [sousTraitant({ label_detient: null })],
  expire: [sousTraitant({ label_detient: true, label_categories: ['chaudiere'], label_valide_jusquau: '2026-10-01',
    label_justificatif_chemin: 'pro-1/justificatif-st-1.pdf' })],
};

/* --- Les AXES du plan (cahier §5.4, point 6). ------------------------- */
const AXES = {
  reponse: ['consommateur', 'non_professionnel', 'professionnel_hors_activite', 'professionnel', 'vide'],
  neuf: [true, false, null],
  urgence: ['aucune', 'quelques', 'toutes'],
  regime: ['reel', 'franchise'],
  taux: ['10', '55', 'les_deux', 'normal'],
  neufTva: [true, false],
  retenue: [false, true],
  /* « vide » : un acompte, et « Quand le client paie » jamais touché
     (`acompte_a_la_signature` vide) — le cas de DROIT-6 (30/11), que le
     plan ne composait pas. */
  acompte: ['absent', 'huitieme', 'signature', 'vide'],
  nature: ['acompte', 'arrhes', null],
  dechets: [true, false, null],
  rubriques: ['remplies', 'aucun_depot', 'rien'],
  energie: ['cochee', 'aucun', 'photovoltaique', 'vide'],
  signe: ['valable', 'expire', 'sans_certificat'],
  sousTraitance: [true, false, null],
  sousTraitant: ['complet', 'incomplet', 'expire'],
  declaration: [false, true],
  option: [false, true],
  attestation: ['jointe', 'sans_date', 'absente'],
  decennale: [null, true, false],
  entete: ['complet', 'incomplet'],
};
const NOMS_AXES = Object.keys(AXES);
/* La seule contrainte : en franchise, aucune ligne ne porte de taux (la base
   le refuse, D13) — le taux devient « sans ». */
const normaliser = (c) => (c.regime === 'franchise' ? { ...c, taux: 'normal' } : c);

/* Le plan par PAIRES, glouton et déterministe : chaque couple de valeurs de
   deux axes, s'il est possible, paraît dans au moins un cas. */
function planParPaires() {
  const cle = (i, a, j, b) => `${i}=${JSON.stringify(a)}&${j}=${JSON.stringify(b)}`;
  const restantes = new Set();
  NOMS_AXES.forEach((i, ii) => NOMS_AXES.slice(ii + 1).forEach((j) => AXES[i].forEach((a) => AXES[j].forEach((b) => restantes.add(cle(i, a, j, b))))));
  const couvertes = (c) => {
    const r = [];
    NOMS_AXES.forEach((i, ii) => NOMS_AXES.slice(ii + 1).forEach((j) => r.push(cle(i, c[i], j, c[j]))));
    return r;
  };
  const plan = [];
  let impossibles = 0;
  while (restantes.size) {
    const [premiere] = restantes;
    const [g, d] = premiere.split('&').map((x) => x.split('='));
    const c = { [g[0]]: JSON.parse(g[1]), [d[0]]: JSON.parse(d[1]) };
    for (const axe of NOMS_AXES) {
      if (axe in c) continue;
      let meilleur = AXES[axe][0];
      let score = -1;
      for (const v of AXES[axe]) {
        const n = Object.keys(c).filter((x) => {
          const [a, b] = NOMS_AXES.indexOf(x) < NOMS_AXES.indexOf(axe) ? [x, axe] : [axe, x];
          return restantes.has(cle(a, a === axe ? v : c[a], b, b === axe ? v : c[b]));
        }).length;
        if (n > score) { score = n; meilleur = v; }
      }
      c[axe] = meilleur;
    }
    const n = normaliser(c);
    const avant = restantes.size;
    couvertes(n).forEach((k) => restantes.delete(k));
    if (restantes.size === avant) { restantes.delete(premiere); impossibles += 1; } else plan.push(n);
  }
  return { plan, impossibles };
}

/* Un cas, en entrées de l'instantané. Chaque ligne chiffrée vaut 100,00 €
   HT ; les totaux sont ceux que la base poserait (arrondi demi vers le
   haut, par taux). */
function entreesDuCas(c) {
  const taux = c.regime === 'franchise' ? [0, 0] : ({ 10: [1000, 1000], 55: [550, 550], les_deux: [1000, 550], normal: [2000, 2000] })[c.taux];
  const urg = ({ aucune: [false, false], quelques: [true, false], toutes: [true, true] })[c.urgence];
  let rang = 0;
  const ligne = (o) => {
    rang += 1;
    return {
      id: `lig-${rang}`, devis_id: 'dev-1', ordre: rang * 1000, type: 'poste', designation: `Travaux témoin ${rang}`,
      quantite_milliemes: 1000, unite: 'u', prix_unitaire_centimes: 10000, taux_tva_centiemes: 2000, total_centimes: 10000, offert: false,
      main_oeuvre: false, fourniture_non_comprise: false, surface_sol_milliemes: null, surface_murs_milliemes: null, urgence: false,
      generation: 3, modifie_le: '2026-11-20T10:00:00+00:00', ...o,
    };
  };
  const lignes = [ligne({ taux_tva_centiemes: taux[0], urgence: urg[0] }), ligne({ taux_tva_centiemes: taux[1], urgence: urg[1] })];
  if (c.option) lignes.push(ligne({ type: 'option', designation: 'Option témoin', taux_tva_centiemes: taux[0], urgence: false }));
  const parTaux = {};
  lignes.filter((l) => l.type === 'poste').forEach((l) => { parTaux[l.taux_tva_centiemes] = (parTaux[l.taux_tva_centiemes] || 0) + l.total_centimes; });
  const tvaDe = (base, t) => Math.floor((base * t + 5000) / 10000);
  const tva = Object.entries(parTaux).map(([t, base]) => ({
    taux_tva_centiemes: Number(t), base_centimes: base, remise_centimes: 0, tva_centimes: tvaDe(base, Number(t)),
    nb_lignes: lignes.filter((l) => l.type === 'poste' && l.taux_tva_centiemes === Number(t)).length,
  }));
  const ht = Object.values(parTaux).reduce((a, b) => a + b, 0);
  const tvaTotale = tva.reduce((a, b) => a + b.tva_centimes, 0);
  const ttc = ht + tvaTotale;
  const opt = lignes.filter((l) => l.type === 'option').reduce((a, l) => a + l.total_centimes + tvaDe(l.total_centimes, l.taux_tva_centiemes), 0);
  const acompteDemande = c.acompte !== 'absent';
  const devis = {
    id: 'dev-1', pro_id: 'pro-1', client_id: 'cli-1', quote_request_id: null, sos_request_id: null, source: 'manuelle', statut: 'brouillon',
    objet: 'Rénovation témoin', lieu_adresse: '4 rue de l’Essai', lieu_code_postal: '13410', lieu_ville: 'Lambesc',
    delai_execution: 'Trois semaines', retenue_garantie_centiemes: c.retenue ? 500 : null, remise_centiemes: null, remise_centimes: null,
    acompte_centiemes: acompteDemande ? 3000 : null, acompte_centimes: null, acompte_nature: acompteDemande ? c.nature : null,
    validite_jours: 30, total_ht_centimes: ht, total_tva_centimes: tvaTotale, total_ttc_centimes: ttc, remise_ht_centimes: 0,
    acompte_ttc_centimes: acompteDemande ? Math.floor((ttc * 3000 + 5000) / 10000) : 0, total_ttc_options_centimes: ttc + opt,
    pour_qui: c.reponse === 'vide' ? null : c.reponse, pour_qui_client: 'cli-1', chantier_neuf_conso: c.neuf,
    chantier_neuf_conso_le: c.neuf === true ? '2026-11-20T10:00:00+00:00' : null, chantier_neuf_tva: c.neufTva,
    engage_decennale: c.decennale, acompte_a_la_signature: c.acompte === 'signature' ? true : (c.acompte === 'huitieme' ? false : null),
    cout_devis_centimes: 0, generation: 3, created_at: '2026-11-20T10:00:00+00:00', modifie_le: '2026-11-20T10:00:00+00:00',
    dechets_concerne: c.dechets,
    dechets_quantite_milliemes: c.rubriques === 'rien' ? null : 2500, dechets_unite: c.rubriques === 'rien' ? null : 'm3',
    dechets_flux: c.rubriques === 'rien' ? null : ['bois'], dechets_sur_place: null,
    dechets_lieux: c.rubriques === 'remplies' ? ['lieu-1'] : null, dechets_sans_depot: c.rubriques === 'aucun_depot' ? true : null,
    dechets_cout_centimes: c.rubriques === 'rien' ? null : 15000,
    energie_travaux: ({ cochee: TRAVAUX_COCHES, aucun: ['aucun'], photovoltaique: ['photovoltaique'], vide: null })[c.energie],
    energie_sans_label: c.declaration && (c.energie === 'cochee' || c.energie === 'photovoltaique')
      ? (c.energie === 'cochee' ? TRAVAUX_COCHES : ['photovoltaique']) : null,
    energie_sous_traitance: c.sousTraitance, energie_sous_traitants: c.sousTraitance === true ? ['st-1'] : null,
  };
  const devisLu = {
    devis: rowToDevis(devis), lignes: lignes.map(ligneDepuisBase), ventilation: totauxDepuisBase({ ...devis, devis_tva: tva }).ventilation,
  };
  return {
    devisLu, entreprise: ENT, emetteur: { ...(c.entete === 'complet' ? EM_COMPLET : EM_INCOMPLET), regime_tva: c.regime },
    assurances: ASSURANCES[c.attestation], tarifs: TARIFS, preuveTva: null, lieux: [LIEU], labels: SIGNES[c.signe],
    sousTraitants: SOUS_TRAITANTS[c.sousTraitant], client: clientDepuisBase(CLIENT), maintenant: MAINTENANT, statut: 'essai', mode: 'apercu',
  };
}

/* --- L'ORACLE (cahier §3.0, écrit ici, à part de `droitsDuClient`) ----- */
const LETTRE = { consommateur: 'C', non_professionnel: 'N', professionnel_hors_activite: 'H', professionnel: 'P', vide: 'V' };
function faitsDuCas(c, e) {
  const chiffrees = e.devisLu.lignes.filter((l) => l.type === 'poste' || l.type === 'option');
  const urgentes = chiffrees.filter((l) => l.urgence === true).length;
  const d = e.devisLu.devis;
  const taux = (t) => chiffrees.some((l) => l.tauxTvaCentiemes === t);
  return {
    reel: c.regime === 'reel', franchise: c.regime === 'franchise', neuf: c.neuf === true, neufTva: c.neufTva === true,
    toutUrgent: chiffrees.length > 0 && urgentes === chiffrees.length, uneUrgente: urgentes > 0,
    taux10: taux(1000), taux55: taux(550), retenue: c.retenue, acompte: c.acompte !== 'absent',
    dechets: c.dechets !== false, decennale: c.decennale !== false,
    energie: !(Array.isArray(d.energieTravaux) && d.energieTravaux.length === 1 && d.energieTravaux[0] === 'aucun'),
    garantieEcrite: c.entete === 'complet',
  };
}
/* L'exception des réparations urgentes (L. 221-28 8°, L. 221-10 4°, « au
   domicile du consommateur ») : pour qui le rang 10 l'applique — écrite ICI,
   en lettres, à part de `REPONSES_EXCEPTION_URGENCE` (devis.js), qu'elle
   juge. Relecture DROIT-1 du 30/11 : la page l'appliquait aussi à H et V. */
const EXCEPTION_URGENCE = ['C', 'N'];
const ORACLE_QUAND = {
  toujours: () => true,
  remise: () => false,
  reel: (f) => f.reel,
  reelTaux10: (f) => f.reel && f.taux10 && !f.neufTva,
  reelTaux55: (f) => f.reel && f.taux55 && !f.neufTva,
  avis: (f, x) => !f.neuf && !(f.toutUrgent && EXCEPTION_URGENCE.includes(x)),
  formulaire: (f) => !f.neuf,
  phraseUrgence: (f, x) => !f.neuf && f.uneUrgente && EXCEPTION_URGENCE.includes(x),
  septJours: (f, x) => !f.neuf && !(f.toutUrgent && EXCEPTION_URGENCE.includes(x)),
  pieces: () => true,
  energie: (f) => f.energie,
  retenue: (f) => f.retenue,
  dechets: (f) => f.dechets,
  decennale: (f) => f.decennale,
  franchise: (f) => f.franchise,
  acompte: (f) => f.acompte,
  neuf: (f) => f.neuf,
  garantieEcrite: (f) => f.garantieEcrite,
  reglementee: () => false,
};
verifier('l’oracle connaît EXACTEMENT les prédicats de la liste fermée `QUAND`',
  egal(Object.keys(ORACLE_QUAND).sort(), Object.keys(QUAND).sort()));

/* IMPRIMÉES CHEZ TOUS QUAND ELLES SONT ÉCRITES — une liste FERMÉE, chacune
   avec sa raison : pour une réponse qui ne les DOIT pas, leur texte peut
   s'imprimer (l'entreprise l'a écrit), mais jamais leur MARQUEUR. */
const IMPRIMEES_SI_ECRITES = Object.freeze({
  telephone_email: 'les coordonnées que l’entreprise a écrites s’impriment pour tous ; le marqueur, pour un client protégé seulement',
  garanties_legales: 'idem (entrée 18)',
  garantie_commerciale_sav: 'idem (entrée 19)',
  mediateur: 'idem (entrée 20)',
  modalites_paiement_execution: 'idem (entrée 21)',
  traitement_reclamations: 'idem (entrée 21 bis)',
  numero_tva: 'le numéro que l’annuaire publie s’imprime aussi en franchise, à côté de la mention 293 B (2c-1)',
});

const NON_IMPRIMES = ['avisEcran', 'marqueursVus', 'numeroAffiche'];
function chainesDe(v, sortie = []) {
  if (typeof v === 'string') sortie.push(v);
  else if (Array.isArray(v)) v.forEach((x) => chainesDe(x, sortie));
  else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => { if (!NON_IMPRIMES.includes(k)) chainesDe(x, sortie); });
  return sortie;
}
const valeurDuChemin = (i, chemin) => chemin.split('.').reduce((o, k) => (o == null ? null : o[k]), i);
function marqueursDe(cle, i) {
  const textes = [];
  for (const m of [...Object.values(MD.MARQUEURS_DROIT), ...Object.values(MARQUEURS)]) if (m.cle === cle) textes.push(m.texte.split('{')[0]);
  const detail = enteteImprimeDetaille({ entreprise: i.entreprise, emetteur: i.emetteur, assurances: i.assurances, tarifs: i.tarifs,
    preuveTva: i.preuve_tva });
  [...detail.identite, ...detail.mentions].filter((l) => l.cle === cle).forEach((l) => textes.push(l.texte));
  return textes;
}
function groupeTrouve(groupe, textes, doc, i, e) {
  for (const alt of groupe) {
    if (alt === '{forme_imprimee}') {
      const f = i.entreprise && i.entreprise.est_ei ? 'EI' : formeCourte(i.entreprise && i.entreprise.forme_juridique);
      if (f && textes.some((t) => t.includes(f))) return true;
    } else if (alt === '{premiere_designation}') {
      const p = (i.lignes || []).find((l) => (l.type || 'poste') === 'poste');
      if (p && doc.decompte.some((b) => b.genre === 'ligne' && b.designation === p.designation)) return true;
    } else if (alt === '{premiere_ligne_chiffree}') {
      const p = (i.lignes || []).find((l) => (l.type || 'poste') === 'poste');
      if (p && doc.decompte.some((b) => b.genre === 'ligne' && b.designation === p.designation && /\d.*×.*\d/.test(b.detail || ''))) return true;
    } else if (/^\{.+\}$/.test(alt)) {
      const v = valeurDuChemin(i, alt.slice(1, -1));
      if (typeof v === 'string' && v.trim() && textes.some((t) => t.includes(v.trim()))) return true;
    } else if (textes.some((t) => t.includes(alt))) return true;
  }
  /* Quand la donnée manque : le MARQUEUR d'un point qui garde la mention,
     vu par la composition ET posé à cette place. */
  return e.bloque.some((cle) => doc.marqueursVus.includes(cle) && marqueursDe(cle, i).some((m) => textes.some((t) => t.includes(m))));
}
const marqueurPose = (e, doc, i, textes) => e.bloque.some((cle) => doc.marqueursVus.includes(cle)
  && marqueursDe(cle, i).some((m) => textes.some((t) => t.includes(m))));

/* --- Le plan : par paires, plus le produit des axes qui décident des
   blocs, plus les cas NOMMÉS (un par sabotage du cahier §8.2). ---------- */
const { plan: PAIRES_DU_PLAN, impossibles } = planParPaires();
const DEFAUT = Object.fromEntries(NOMS_AXES.map((a) => [a, AXES[a][0]]));
const PRODUIT = [];
let tour = 0;
for (const reponse of AXES.reponse) {
  for (const neuf of AXES.neuf) {
    for (const urgence of AXES.urgence) {
      for (const regime of AXES.regime) {
        for (const option of AXES.option) {
          for (const taux of AXES.taux) {
            for (const neufTva of AXES.neufTva) {
              if (regime === 'franchise' && taux !== 'normal') continue;
              tour += 1;
              const tourne = Object.fromEntries(NOMS_AXES.map((a) => [a, AXES[a][tour % AXES[a].length]]));
              PRODUIT.push(normaliser({ ...tourne, reponse, neuf, urgence, regime, option, taux, neufTva }));
            }
          }
        }
      }
    }
  }
}
const NOMMES = [
  ['S12 — un client professionnel : ni l’avis, ni le formulaire', { reponse: 'professionnel', neuf: false, urgence: 'aucune' }],
  ['S13 / S13 bis — tout urgent : pas d’avis, mais le formulaire', { reponse: 'consommateur', neuf: false, urgence: 'toutes', option: false }],
  ['S17 — sans acompte : les sept jours quand même', { reponse: 'consommateur', neuf: false, urgence: 'aucune', acompte: 'absent' }],
  ['S21 — 10 % et 5,5 % : les deux certifications', { reponse: 'consommateur', regime: 'reel', taux: 'les_deux', neufTva: false }],
  ['S21 bis — le photovoltaïque coché à 5,5 %', { reponse: 'consommateur', regime: 'reel', taux: '55', neufTva: false, energie: 'photovoltaique' }],
  ['S21 ter — « Oui » à la question TVA : aucune certification', { reponse: 'consommateur', regime: 'reel', taux: 'les_deux', neufTva: true }],
  ['S23 — un client professionnel à 10 % : la certification quand même', { reponse: 'professionnel', regime: 'reel', taux: '10', neufTva: false }],
  ['S24 ter — une OPTION seule à 10 %', { reponse: 'consommateur', regime: 'reel', taux: 'normal', option: true, neufTva: false }],
  ['S35 — hors de son activité : pas de bloc énergie', { reponse: 'professionnel_hors_activite', energie: 'cochee' }],
  ['Q2 = C — « Oui » au neuf : ni avis, ni formulaire, ni sept jours, mais les pièces', { reponse: 'consommateur', neuf: true, urgence: 'quelques' }],
  ['S15 — devis mixte, la phrase de l’urgence', { reponse: 'non_professionnel', neuf: false, urgence: 'quelques' }],
  /* Relecture 2c-2 du 30/11 : les deux décisions du propriétaire sur QUAND
     se paie la somme demandée d'avance. */
  ['DROIT-6 — pour son entreprise, « Quand le client paie » jamais touché : aucune échéance',
    { reponse: 'professionnel', neuf: false, urgence: 'aucune', acompte: 'vide', nature: 'acompte' }],
  ['DROIT-6 — pour son entreprise, « Dès le 8e jour » choisi : le huitième jour',
    { reponse: 'professionnel', neuf: false, urgence: 'aucune', acompte: 'huitieme', nature: 'arrhes' }],
  ['DROIT-3 — « Oui » au neuf, « À la signature » : le marqueur renvoie à « Conditions »',
    { reponse: 'consommateur', neuf: true, urgence: 'aucune', acompte: 'signature', nature: 'acompte' }],
  /* 2c-5c, E0b : une attestation décennale jointe, mais FINIE. */
  ['2c-5c — l’attestation décennale finie la veille, seule, « Oui » à la décennale',
    { reponse: 'consommateur', neuf: false, urgence: 'aucune', attestation: 'finie', decennale: true }],
  ['2c-5c — la même, « Non » à la décennale', { reponse: 'consommateur', neuf: false, urgence: 'aucune', attestation: 'finie', decennale: false }],
];
/* CE QUE LA PAGE DIT DE L'ATTESTATION DÉCENNALE (2c-5c, E0b), écrit ICI en
   toutes lettres, à part de la composition : selon l'attestation du cas et la
   réponse à la question décennale (« Oui », ou rien, qui compte « Oui »). À
   « Non », rien. La présence d'une mention ne suffisait pas à le voir : « à
   joindre » et le marqueur la tiennent tous les deux.
   `finie` dit la règle d'AUJOURD'HUI (une attestation finie compte comme
   absente, et sa ligne porte un marqueur de plus à « Non ») : la règle
   « prévenir sans bloquer » la changera, ici, en le disant. */
const A_JOINDRE_ICI = 'Attestation d’assurance décennale de l’entreprise : à joindre à ce devis.';
const PAS_DE_REPONSE_ICI = '[à compléter : l’attestation de votre assurance décennale, ou « Non » dans « Le chantier »]';
const PAS_JOINTE_ICI = '[à compléter : l’attestation de votre assurance décennale]';
const PAS_DE_DATE_ICI = '[à compléter : la date de fin de votre attestation décennale]';
const NOUVELLE_ICI = '[à compléter : la nouvelle attestation de votre assurance décennale, la précédente était valable jusqu’au 25/11/2026]';
const ATTESTATION_ATTENDUE = Object.freeze({
  jointe: { oui: [A_JOINDRE_ICI], vide: [A_JOINDRE_ICI], non: [] },
  sans_date: { oui: [PAS_DE_DATE_ICI], vide: [PAS_DE_REPONSE_ICI], non: [] },
  absente: { oui: [PAS_JOINTE_ICI], vide: [PAS_DE_REPONSE_ICI], non: [] },
  finie: { oui: [PAS_JOINTE_ICI], non: [NOUVELLE_ICI] },
});
/* S24 ter : l'option porte le taux de la PREMIÈRE ligne ; ici les postes
   sont à 20 %, donc l'option est mise à 10 % à part. */
const PLAN = [
  ...PAIRES_DU_PLAN.map((c, k) => ({ nom: `paires ${k + 1}`, c })),
  ...PRODUIT.map((c, k) => ({ nom: `produit ${k + 1}`, c })),
  ...NOMMES.map(([nom, o]) => ({ nom, c: normaliser({ ...DEFAUT, ...o }) })),
];

const fautesPresence = [];
const fautesPrecision = [];
const fautesEcheance = [];
const branchesEcheance = {};
const fautesAttestation = [];
const branchesAttestation = {};
const fautesPage = [];
const refus = [];
let pages = 0;
/* AVEC UN LOGO (M2, étape 2a ; cahier M2 §7.3) : le logo ne déplace aucune
   mention. Sur QUELQUES cas seulement (le plafond de 30 s ci-dessous) — un
   cas sur 120 du plan, et les cas nommés —, le même instantané reçoit un
   chemin de logo, la composition le petit logo de démonstration (un PNG à
   palette, `scripts/donnees/logos-essai.mjs`), et l'on exige : le MÊME
   document à la clé `logo` près ; dans chaque présentation, le MÊME texte de
   page (une image n'a pas de texte), le même ordre des blocs, le même
   nombre de `.page-a-part`, UNE image et un seul bloc de logo, posés avant
   le premier titre de section. */
const CHEMIN_DU_LOGO_ICI = 'pro-essai/logo-1764950400000.png';
const AVEC_LOGO_ICI = new Set(PLAN.filter((x, k) => k % 120 === 0 || !/^(paires|produit) /.test(x.nom)).map((x) => x.nom));
const fautesLogo = [];
let pagesAvecLogo = 0;
const ordreDesBlocsDe = (doc, html) => INVARIANTS_DE_PAGE.ordreDesBlocs.map((k) => {
  if (k === 'signatures') return doc.signatures ? html.indexOf('<div class="signatures">') : -1;
  if (k === 'source') return doc.emetteur.source ? html.indexOf('<p class="source">') : -1;
  return doc[k] ? html.indexOf(`<p class="titre-section">${doc[k].titre.replace(/&/g, '&amp;')}</p>`) : -1;
});
const vuDans = new Set();
const POLICES_ESSAI = Object.freeze({ inter400: 'SU5URVItNDAw', inter700: 'SU5URVItNzAw', oswald600: 'T1NXQUxELTYwMA==' });
const ENTITES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': '\'' };
const texteDuHtml = (html) => html.replace(/<style>[\s\S]*?<\/style>/, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&(amp|lt|gt|quot|#39);/g, (m) => ENTITES[m]);
/* Le texte des tables des TOTAUX et de la TVA, et d'elles seules (M1) : là
   où vivent les témoins « Total », « TVA », « Acompte » ou « Arrhes ». */
const texteDesTotaux = (html) => [...html.matchAll(/<table class="(?:totaux|tva)">[\s\S]*?<\/table>/g)].map((m) => texteDuHtml(m[0])).join(' ');
const echapperIci = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');
/* Les présentations, en toutes lettres : une présentation de plus ou de
   moins dans le gabarit se voit ici. */
const PRESENTATIONS_ICI = Object.freeze(['epure', 'classique', 'compact']);
let classiquesJugees = 0;
for (const { nom, c } of PLAN) {
  let i;
  let doc;
  const e = entreesDuCas(c);
  try {
    if (nom.startsWith('S24 ter')) {
      const o = e.devisLu.lignes.find((l) => l.type === 'option');
      o.tauxTvaCentiemes = 1000;
    }
    const r = instantaneDuDevis(e);
    if (!r.ok) { refus.push(`${nom} : ${r.raison || JSON.stringify(r).slice(0, 120)}`); continue; }
    i = r.instantane;
    doc = documentDuDevis(i);
  } catch (err) { refus.push(`${nom} : ${err.message}`); continue; }
  const f = faitsDuCas(c, e);
  if (nom.startsWith('S24 ter')) f.taux10 = true;
  const x = LETTRE[c.reponse];
  for (const m of MENTIONS_OBLIGATOIRES) {
    if (m.ou === 'aucun') continue;
    const textes = chainesDe(doc[m.ou]);
    const due = m.qui.includes(x) && ORACLE_QUAND[m.quand](f, x);
    const presente = m.temoin.every((g) => groupeTrouve(g, textes, doc, i, m));
    if (due && !presente) fautesPresence.push(`${nom} (${x}) : « ${m.cle} » DUE et absente de ${m.ou}`);
    if (!due) {
      if (IMPRIMEES_SI_ECRITES[m.cle]) {
        if (marqueurPose(m, doc, i, textes)) fautesPresence.push(`${nom} (${x}) : « ${m.cle} » pas due, et son MARQUEUR est posé`);
      } else {
        const temoinSeul = m.temoin.some((g) => g.some((alt) => !/^\{/.test(alt) && textes.some((t) => t.includes(alt))));
        if (temoinSeul) fautesPresence.push(`${nom} (${x}) : « ${m.cle} » PAS due, et présente dans ${m.ou}`);
      }
    }
    if (due && presente) vuDans.add(`${m.cle}:${x}`);
  }
  /* LES PRÉCISIONS que les témoins ne voient pas (un témoin commun à deux
     formes) : le préfixe du photovoltaïque (S21 bis), la phrase du devis
     mixte (S15, S16). */
  const cert = chainesDe(doc.certification);
  const pv = Array.isArray(i.devis.energie_travaux) && i.devis.energie_travaux.includes('photovoltaique');
  if (cert.length && f.taux55 && f.reel && !f.neufTva) {
    const attendu = pv ? MD.OPUS.certificationPrefixe55Photovoltaique : MD.OPUS.certificationPrefixe55;
    const autre = pv ? MD.OPUS.certificationPrefixe55 : MD.OPUS.certificationPrefixe55Photovoltaique;
    if (!cert.includes(attendu) || cert.includes(autre)) fautesPrecision.push(`${nom} : le préfixe du 5,5 % (photovoltaïque ${pv ? 'coché' : 'non coché'})`);
  }
  /* QUAND SE PAIE LA SOMME DEMANDÉE D'AVANCE (relecture 2c-2 du 30/11 :
     DROIT-3 et DROIT-6, deux décisions du propriétaire) — l'échéance
     attendue, écrite ICI avec les COPIES en toutes lettres, à part de la
     composition : le marqueur du rang 10 quand « À la signature » n'est pas
     permis (permis : « pour son entreprise », ou tout urgent pour une
     réponse de l'exception) — sa variante « voyez « Conditions » » sur un
     neuf ; rien d'autre sur un neuf ; « à la signature » permis ; rien avec
     les sept jours ; rien pour « pour son entreprise » quand la pastille n'a
     pas été touchée ; sinon le huitième jour. */
  if (c.acompte !== 'absent') {
    const nat = c.nature === 'acompte' || c.nature === 'arrhes' ? c.nature : 'sansNature';
    const exception = f.toutUrgent && EXCEPTION_URGENCE.includes(x);
    const permis = x === 'P' || exception;
    const sept = x !== 'P' && !f.neuf && !exception;
    let attendue;
    let branche;
    if (c.acompte === 'signature' && !permis) {
      branche = f.neuf ? 'marqueur du neuf' : 'marqueur ordinaire';
      attendue = f.neuf ? COPIE_MARQUEURS_DROIT.acompteSignatureNeuf.texte : COPIE_MARQUEURS_DROIT.acompteSignature.texte;
    } else if (f.neuf) { branche = 'neuf, rien'; attendue = null; } else if (c.acompte === 'signature') {
      branche = 'à la signature'; attendue = COPIE_OPUS.payableALaSignature[nat];
    } else if (sept) { branche = 'les sept jours'; attendue = null; } else if (x === 'P' && c.acompte === 'vide') {
      branche = 'pour son entreprise, rien de choisi'; attendue = null;
    } else { branche = 'huitième jour'; attendue = COPIE_OPUS.payableAuHuitiemeJour[nat]; }
    branchesEcheance[branche] = (branchesEcheance[branche] || 0) + 1;
    const toutes = [...Object.values(COPIE_OPUS.payableALaSignature), ...Object.values(COPIE_OPUS.payableAuHuitiemeJour),
      COPIE_MARQUEURS_DROIT.acompteSignature.texte, COPIE_MARQUEURS_DROIT.acompteSignatureNeuf.texte];
    const vues = chainesDe(doc.conditions).filter((t) => toutes.includes(t));
    if (JSON.stringify(vues) !== JSON.stringify(attendue ? [attendue] : [])) fautesEcheance.push(`${nom} (${x}, ${branche}) : ${JSON.stringify(vues)}`);
  }
  /* L'attestation décennale : exactement le texte attendu, et lui seul —
     TOUT texte des informations qui parle d'attestation (la relecture d'E0 :
     « … : jointe. », écrit à côté du marqueur, passait). La ligne de
     l'assurance elle-même n'en est pas : elle commence par « Assurance ». */
  {
    const reponse = c.decennale === true ? 'oui' : (c.decennale === false ? 'non' : 'vide');
    const attendus = ATTESTATION_ATTENDUE[c.attestation][reponse];
    const branche = `${c.attestation} · ${reponse}`;
    branchesAttestation[branche] = (branchesAttestation[branche] || 0) + 1;
    const vus = chainesDe(doc.informations).filter((t) => (/attestation/i.test(t) || t.includes('à joindre à ce devis')) && !t.startsWith('Assurance '));
    if (JSON.stringify(vus) !== JSON.stringify(attendus)) fautesAttestation.push(`${nom} (${branche}) : ${JSON.stringify(vus)}`);
  }
  let docLogo = null;
  if (AVEC_LOGO_ICI.has(nom)) {
    try {
      docLogo = documentDuDevis({ ...i, emetteur: { ...i.emetteur, logo_chemin: CHEMIN_DU_LOGO_ICI } },
        { logo: { chemin: CHEMIN_DU_LOGO_ICI, base64: PNG_PALETTE } });
    } catch (err) { fautesLogo.push(`${nom} : la composition avec un logo lève (${err.message})`); }
    if (docLogo) {
      const { logo, ...reste } = docLogo;
      if (!logo || logo.type !== 'image/png' || logo.base64 !== PNG_PALETTE) fautesLogo.push(`${nom} : le document ne porte pas le logo`);
      if (JSON.stringify(trier(reste)) !== JSON.stringify(trier(doc))) fautesLogo.push(`${nom} : le document change, au-delà de la clé « logo »`);
    }
  }
  const mixte = EXCEPTION_URGENCE.includes(x) && !f.neuf && f.uneUrgente && !f.toutUrgent;
  const retr = doc.retractation;
  const premiere = retr && retr.enveloppes[0] ? retr.enveloppes[0].map((el) => el.texte) : [];
  if (mixte !== (premiere.includes(MD.OPUS.urgence) && premiere.includes(MD.OPUS.mixte))) {
    fautesPrecision.push(`${nom} : la phrase du devis mixte ${mixte ? 'manque à la première enveloppe' : 'est là sans devis mixte'}`);
  }

  /* 7. LA PAGE : le texte du HTML porte chaque témoin trouvé, et les
     invariants de page tiennent — dans chacune des trois présentations. */
  for (const presentation of PRESENTATIONS_ICI) {
    const ici = `${nom} [${presentation}]`;
    let html;
    try { html = devisHtml(doc, POLICES_ESSAI, presentation); } catch (err) { fautesPage.push(`${ici} : le gabarit lève (${err.message})`); continue; }
    pages += 1;
    const texte = texteDuHtml(html);
    const totaux = texteDesTotaux(html);
    for (const m of MENTIONS_OBLIGATOIRES) {
      if (m.ou === 'aucun') continue;
      const ou = m.ou === 'totaux' ? totaux : texte;
      for (const g of m.temoin) {
        for (const alt of g) {
          if (/^\{/.test(alt)) continue;
          if (chainesDe(doc[m.ou]).some((t) => t.includes(alt)) && !ou.includes(alt)) {
            fautesPage.push(`${ici} : « ${alt} » dans le document, pas dans la page${m.ou === 'totaux' ? ' (les tables des totaux)' : ''}`);
          }
        }
      }
    }
    const titres = INVARIANTS_DE_PAGE.ordreDesBlocs.map((k) => {
      if (k === 'signatures') return doc.signatures ? html.indexOf(`<div class="signatures">`) : -1;
      if (k === 'source') return doc.emetteur.source ? html.indexOf('<p class="source">') : -1;
      return doc[k] ? html.indexOf(`<p class="titre-section">${doc[k].titre.replace(/&/g, '&amp;')}</p>`) : -1;
    }).filter((q) => q >= 0);
    if (titres.some((q, k) => k > 0 && q < titres[k - 1])) fautesPage.push(`${ici} : l’ordre des blocs`);
    const aPart = (html.match(/class="[^"]*\bpage-a-part\b[^"]*"/g) || []).length;
    if (aPart !== (doc.formulaire ? 1 : 0)) fautesPage.push(`${ici} : ${aPart} élément(s) .page-a-part pour ${doc.formulaire ? 'un' : 'aucun'} formulaire`);
    if (doc.formulaire && !html.includes(`<div class="droit ${INVARIANTS_DE_PAGE.classePageAPart}"><div class="garde-ensemble"><p class="titre-section">${MD.REPRODUITS.formulaire[0]}</p>`)) {
      fautesPage.push(`${ici} : le formulaire ne commence pas son bloc .page-a-part`);
    }
    if (docLogo) {
      let hl = null;
      try { hl = devisHtml(docLogo, POLICES_ESSAI, presentation); } catch (err) { fautesLogo.push(`${ici} : le gabarit lève avec un logo (${err.message})`); }
      if (hl) {
        pagesAvecLogo += 1;
        /* Les balises deviennent des espaces : le bloc du logo en ajoute ; on
           compare le texte, les blancs réduits. */
        const plat = (h) => texteDuHtml(h).replace(/\s+/g, ' ').trim();
        if (plat(hl) !== plat(html)) fautesLogo.push(`${ici} : le texte de la page change avec un logo`);
        const avec = ordreDesBlocsDe(doc, hl);
        const sans = ordreDesBlocsDe(doc, html);
        const presents = avec.filter((q) => q >= 0);
        if (JSON.stringify(avec.map((q) => q >= 0)) !== JSON.stringify(sans.map((q) => q >= 0))
          || presents.some((q, k) => k > 0 && q < presents[k - 1])) fautesLogo.push(`${ici} : l’ordre des blocs, avec un logo`);
        if ((hl.match(/class="[^"]*\bpage-a-part\b[^"]*"/g) || []).length !== (doc.formulaire ? 1 : 0)) fautesLogo.push(`${ici} : .page-a-part, avec un logo`);
        const images = (hl.match(/<img\b/g) || []).length;
        const blocs = (hl.match(/class="logo-bloc"/g) || []).length;
        const im = hl.indexOf('<img ');
        const titre = hl.indexOf('<p class="titre-section">');
        if (images !== 1 || blocs !== 1 || im < 0 || (titre >= 0 && im > titre)) {
          fautesLogo.push(`${ici} : ${images} image(s), ${blocs} bloc(s) de logo, l’image ${titre >= 0 && im > titre ? 'APRÈS' : 'avant'} le premier titre`);
        }
        if ((html.match(/<img\b/g) || []).length !== 0) fautesLogo.push(`${ici} : une image sur la page SANS logo`);
      }
    }
    const s = html.indexOf('<div class="signatures">');
    const ouvert = html.lastIndexOf('<div class="garde-ensemble">', s);
    if (s < 0 || ouvert < 0 || !/<p\b/.test(html.slice(ouvert, s))) fautesPage.push(`${ici} : les signatures seules dans leur enveloppe`);
    /* « CLASSIQUE » (cahier M1, P10) : la première ligne chiffrée du détail
       — la première entrée de genre `ligne` qui a un prix à l'unité — porte,
       dans ses colonnes, la quantité et le prix à l'unité du DOCUMENT, et des
       titres de colonnes la précèdent. Les lignes du détail sont rendues dans
       l'ordre du document : la k-ième `div.ligne` est la k-ième ligne. */
    if (presentation === 'classique') {
      const lignes = doc.decompte.filter((b) => b.genre === 'ligne');
      const k = lignes.findIndex((l) => l.cases && l.cases.prixUnitaire != null);
      if (k >= 0) {
        classiquesJugees += 1;
        const l = lignes[k];
        const debuts = [...html.matchAll(/<div class="ligne">/g)].map((x) => x.index);
        const debut = debuts[k];
        const fin = debuts[k + 1] ?? html.length;
        const morceau = debut == null ? '' : html.slice(debut, fin);
        const attendus = [`<div class="col-quantite">${l.cases.quantite == null ? '' : echapperIci(l.cases.quantite)}</div>`,
          `<div class="col-prix">${echapperIci(l.cases.prixUnitaire)}</div>`];
        if (!attendus.every((a) => morceau.includes(a))) fautesPage.push(`${ici} : la première ligne chiffrée n’a pas sa quantité et son prix à l’unité dans ses colonnes`);
        if (debut == null || html.lastIndexOf('<div class="colonnes-entete">', debut) < 0) fautesPage.push(`${ici} : aucun titre de colonnes avant la première ligne chiffrée`);
      }
    }
  }
}
const duree = Date.now() - debut;
verifier(`le plan : ${PAIRES_DU_PLAN.length} cas par paires (${impossibles} couple(s) impossible(s) : la franchise et un taux), `
  + `${PRODUIT.length} du produit des axes qui décident des blocs, ${NOMMES.length} nommés — tous composés, aucun refus`,
PAIRES_DU_PLAN.length >= 20 && PLAN.length >= 200 && refus.length === 0, refus.slice(0, 8).join(' | '));
verifier(`chaque mention due est à sa place, et une mention qui n’est pas due n’y est pas (ou, pour les ${Object.keys(IMPRIMEES_SI_ECRITES).length} `
  + 'imprimées chez tous quand elles sont écrites, sans son marqueur) — sur tout le plan', fautesPresence.length === 0,
fautesPresence.slice(0, 12).join(' | '));
const jamaisVues = MENTIONS_OBLIGATOIRES.filter((m) => m.ou !== 'aucun').flatMap((m) => m.qui.map((x) => `${m.cle}:${x}`))
  .filter((k) => !vuDans.has(k) && !k.startsWith('profession_reglementee'));
verifier('…et le plan ÉPROUVE chaque mention imprimée pour chaque réponse qui la doit (sinon « présente quand due » ne prouverait rien)',
  jamaisVues.length === 0, jamaisVues.join(', '));
verifier('…et les précisions que les témoins ne voient pas : le préfixe du photovoltaïque (S21 bis), la phrase du devis mixte dans la première '
  + 'enveloppe de la rétractation (S15, S16)', fautesPrecision.length === 0, fautesPrecision.slice(0, 8).join(' | '));
const BRANCHES_ECHEANCE = ['marqueur du neuf', 'marqueur ordinaire', 'à la signature', 'huitième jour', 'pour son entreprise, rien de choisi',
  'les sept jours', 'neuf, rien'];
verifier(`…et QUAND se paie la somme demandée d’avance, sur tout le plan (DROIT-3 et DROIT-6 du 30/11) : la phrase ou le marqueur attendus, `
  + `et rien d’autre — ${JSON.stringify(branchesEcheance)}`, fautesEcheance.length === 0 && BRANCHES_ECHEANCE.every((b) => branchesEcheance[b] > 0),
fautesEcheance.slice(0, 8).join(' | ') || `branche jamais vue : ${BRANCHES_ECHEANCE.filter((b) => !(branchesEcheance[b] > 0)).join(', ')}`);
const BRANCHES_ATTESTATION = Object.entries(ATTESTATION_ATTENDUE).flatMap(([etat, r]) => Object.keys(r).map((k) => `${etat} · ${k}`));
verifier(`…et ce que la page dit de l’attestation décennale, sur tout le plan (2c-5c) : « à joindre », ou le marqueur de ce qui manque, et rien `
  + `d’autre — jointe, sans date, absente, et finie la veille — ${JSON.stringify(branchesAttestation)}`,
fautesAttestation.length === 0 && BRANCHES_ATTESTATION.length === 11 && BRANCHES_ATTESTATION.every((b) => branchesAttestation[b] > 0),
fautesAttestation.slice(0, 8).join(' | ') || `branche jamais vue : ${BRANCHES_ATTESTATION.filter((b) => !(branchesAttestation[b] > 0)).join(', ')}`);
section('7. Chaque page : les témoins dans le texte du HTML, et les invariants de page (les trois présentations)');
verifier('les présentations du gabarit sont, en toutes lettres, « epure », « classique », « compact »',
  JSON.stringify([...PRESENTATIONS]) === JSON.stringify(PRESENTATIONS_ICI), JSON.stringify(PRESENTATIONS));
verifier(`sur les ${pages} pages (${PLAN.length} cas × ${PRESENTATIONS_ICI.length} présentations) : chaque témoin du document est dans la page — ceux des totaux `
  + 'dans les tables des totaux ; les blocs dans l’ordre d’INVARIANTS_DE_PAGE ; le formulaire, et lui seul, commence un bloc .page-a-part ; '
  + `les signatures jamais seules dans leur enveloppe ; dans Classique (${classiquesJugees} pages), la première ligne chiffrée porte sa quantité et `
  + 'son prix à l’unité dans ses colonnes, des titres de colonnes avant elle',
pages === 3 * PLAN.length && fautesPage.length === 0 && classiquesJugees > 0, fautesPage.slice(0, 10).join(' | '));
verifier(`avec un logo (M2), sur ${AVEC_LOGO_ICI.size} cas × ${PRESENTATIONS_ICI.length} présentations (${pagesAvecLogo} pages, le petit logo de `
  + 'démonstration) : le même document à la clé « logo » près, le même texte de page, le même ordre des blocs, le même formulaire à part, '
  + 'une image et un seul bloc de logo, avant le premier titre — le logo ne déplace aucune mention',
AVEC_LOGO_ICI.size >= 8 && pagesAvecLogo === 3 * AVEC_LOGO_ICI.size && fautesLogo.length === 0, fautesLogo.slice(0, 10).join(' | '));
verifier(`le tout en moins de ${TEMPS_MAX_MS / 1000} s (écrit ici) : ${(duree / 1000).toFixed(1)} s pour ${PLAN.length} cas`, duree < TEMPS_MAX_MS);

console.log('');
if (echecs) {
  console.error(`✘ ${echecs} vérification(s) en échec.\n`);
  process.exit(1);
}
console.log('✔ Les mentions des devis sont celles de leurs sources, et chacune est à sa place quand elle est due.\n');
