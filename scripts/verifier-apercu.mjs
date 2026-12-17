/**
 * L'APERÇU D'UN DEVIS — étape 2c-1, cahier §8.1 (sections A à H, et B.15).
 *
 * CE QUE CE CONTRÔLE GARDE
 * ------------------------
 * L'aperçu imprime des FAITS (l'instantané, `instantane-devis.js`) devenus
 * des PHRASES (la composition, `document-devis.js`). Ce contrôle FAIT
 * TOURNER la chaîne : il ne lit pas le code pour deviner ce qu'il rend, il
 * l'appelle sur des cas écrits ici et compare la sortie à des valeurs
 * écrites EN TOUTES LETTRES (K11 : les oracles ne sont pas le code).
 *
 *   A. l'instantané — la liste fermée des champs (dans les deux sens), ce
 *      qui n'y entre jamais (téléphone, e-mail, notes du client), la réponse
 *      « à quel titre » valable, les refus, la parité avec les conversions
 *      de l'application, et le DÉTERMINISME : trois fuseaux et deux horloges
 *      fausses, dans des processus à part, doivent rendre la même chose ;
 *   B. la composition — sa forme, les totaux de la BASE, la table des places
 *      des motifs, « marqueur ⇔ motif » sur les 237 cas de
 *      `supabase/cas-remise.json` (la liste rendue par la VRAIE fonction
 *      SQL), la parité des clés de l'entreprise, les mentions dues à un
 *      particulier, les assurances échues, les frais, le régime, les unités,
 *      l'ordre des totaux, les places de 2c-2, le mode exemple, et les MOTS
 *      (§4.8), chaque règle avec ses exceptions fermées et sa contre-épreuve ;
 *   C. le gabarit HTML (`devis-html.js`) — il n'importe rien (lu par l'arbre
 *      de TypeScript) ; l'échappement ; les éléments, les attributs et le CSS
 *      jugés par des LISTES POSITIVES (le CSS lu par jetons, un échappement,
 *      un commentaire, une fonction se voient), avec leur contre-épreuve
 *      (chaque forme refusée, glissée dans une vraie page, est vue) ; la
 *      structure (une ligne = un `div.ligne`, ce qui ne se sépare pas) ; les
 *      marques ; le numéro en attente par sa STRUCTURE ; les polices et la
 *      palette ; et le gabarit n'écrit rien : le texte de la page = les
 *      chaînes du document, dans les deux sens ;
 *   E. le tampon (`tampon-apercu.js`), avec le VRAI pdf-lib, sur des PDF
 *      témoins fabriqués ici : chaque page marquée (tête, diagonale, pied,
 *      lus dans le flux décodé, en toutes lettres), le contenu d'origine
 *      gardé, la géométrie, les textes en liste fermée, les polices lues dans
 *      TOUS les objets (XObjects compris), les métadonnées, le déterminisme ;
 *   F. la fabrication (`fabrication-apercu.js`) avec de faux outils et une
 *      fausse horloge : la mise en page en A4, chaque échec avec son étape et
 *      sa phrase, les délais doux et dur, le verrou, la purge ;
 *   G. les réglages de l'afficheur, par valeur, et l'adresse permise ;
 *   H. la séance (`etapes-apercu.js`), jouée sur la VRAIE chaîne : les
 *      étapes, ce que VoiceOver entend, les refus, l'arrêt à chaque étape,
 *      l'aperçu précédent, la phrase du long devis, le navigateur ; et les
 *      Détails, qui ne reçoivent rien du document.
 *
 *   D. les polices engendrées (`polices-devis.js`) — ses exports, la licence
 *      en tête, l'empreinte et la taille de chaque WOFF2, sa cmap lue par un
 *      VRAI lecteur de WOFF2 écrit ici = celle que fontTools a rangée = celle
 *      écrite en toutes lettres = celle de la police d'origine dans les
 *      plages demandées, ses noms de licence, et qu'aucun fichier de
 *      l'application ne la charge au démarrage ;
 *   B.15 les empreintes (K8) — l'instantané, le document, la page et le
 *      tampon de chaque cas, figés par `--figer` dans
 *      `scripts/donnees/apercu-empreintes.json` : une empreinte qui change
 *      SOUS LA MÊME VERSION est refusée, même par `--figer`.
 *
 * E tourne AUSSI sur quatre PDF commités (`scripts/donnees/`, K16) : deux PDF
 * de Chromium faits par la vraie chaîne et les vraies polices, le premier
 * dont chaque page est un XObject, comme iOS, et (M2, étape 2a) l'exemple
 * « une ligne » avec un logo en PNG à palette (`generer-pdf-apercu.mjs`).
 *
 * Chaque vérification porte son NUMÉRO dans sa sortie (« A.1 », « C.4 ») :
 * le banc de sabotages relève le nom de celle qui rougit (K13). Une section
 * qui lève, ou qui ne se termine pas, rougit sous son numéro (`sousGarde`).
 *
 * DEPUIS L'ÉTAPE 4 (les enveloppes), il LIT aussi ce que `node` ne peut pas
 * ouvrir, par l'arbre de TypeScript : F.2 (`devis-pdf.js` : la forme du
 * `require` de pdf-lib que Metro tient pour facultative, `expo-print` après
 * sa sonde ; et `devis-pdf.web.js`, JOUÉ) ; G.3 et G.4 (`AfficheurPdf.js` :
 * les réglages étalés en dernier, la porte ; le cadre web fermé) ; H.2 à
 * H.4 (l'écran, la carte, la saisie, les exemples, et leurs mots) ; H.6 (le
 * témoin K9, ENGENDRÉ par `--figer`, et les huit caractères que l'iPhone
 * doit afficher) ; I.1 (la liste des fichiers de l'aperçu, DÉRIVÉE de la
 * fermeture de ses imports, comparée à git et aux listes des contrôles).
 *
 * Ni base, ni navigateur, ni réseau : il tourne dans GitHub.
 *
 * DEPUIS M1, étape 0 (01/12/2026, « les trois présentations du devis ») :
 * deux gardes d'Épuré que RIEN ne régénère (voir « LES GARDES D'ÉPURÉ »,
 * plus bas) — H.6 exige les six codes VUS sur l'iPhone, écrits en dur ; et
 * C.11 a garde les pages de chaque cas de B.15 (Épuré, et depuis le
 * 02/12/2026 Classique et Compact) dans
 * `scripts/donnees/apercu-pages-sans-logo.json`, dont le SHA-256 est écrit
 * en dur. `--figer` ne touche à aucune des deux.
 *
 * DEPUIS M1, étape 1b : `cheminsImprimes` (ce que chaque présentation
 * imprime, écrit en toutes lettres) sert C.9, C.2 et le texte de la page des
 * vérifications B ; B.17 juge les CASES d'une ligne par des oracles en
 * toutes lettres (et lit dans le code que le détail n'est fait que d'elles) ;
 * B.18 juge, par un oracle écrit ici, où « Classique » posera les titres des
 * colonnes.
 *
 * DEPUIS M1, étape 2 (le gabarit rend trois pages : « Épuré », « Classique »,
 * « Compact ») : les sections C jugent les pages des TROIS présentations, et
 * leurs comptes s'écrivent `3 *` le nombre de documents (une boucle réduite
 * à Épuré rougit) ; C.5 lit la ligne de Classique et ses titres de colonnes
 * case par case ; C.5 bis lit, par la cascade, ce qui ne se coupe pas ; C.10
 * mesure chaque nœud du détail ; C.11 applique la CARTE FERMÉE de ce qu'une
 * présentation a le droit d'écrire (écrite ici seulement : elle n'a rien à
 * faire dans l'application) et les largeurs des colonnes ; C.12 tient les
 * marqueurs en orange — ceux de la composition, jamais un texte tapé ;
 * B.15 garde chaque page (`html`, `htmlClassique`, `htmlCompact`) ; H.6
 * exige huit codes, dont Ec et Ek (pas encore vus sur l'iPhone).
 *
 *   npm run verifier-apercu
 *   npm run verifier-apercu -- --figer   (sur un poste : refige B.15 et engendre le témoin H.6)
 *   npm run verifier-apercu -- --figer-reference
 *       (sur un poste, et seulement si EMPREINTE_DES_PAGES_SANS_LOGO vaut
 *       null : écrit la référence des pages sans logo — une décision du
 *       propriétaire, jamais la réparation d'un contrôle rouge)
 */
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';

import {
  instantaneDuDevis, cheminsDeLInstantane, COLONNES_DE_L_INSTANTANE, VERSIONS_DU_RENDU, MODES, STATUTS_EDITEUR,
  VERSION_INSTANTANE, faitsDuDevis, instantaneDeLaBase,
} from '../src/lib/instantane-devis.js';
import {
  documentDuDevis, VERSION_COMPOSITION, MARQUES, MARQUEURS, RANG_EN_ATTENTE,
  SOURCE_EXEMPLE, FRAIS_HORS_DU_TOTAL, documentDuDevisValide, FORME_DU_NUMERO_VALIDE as FORME_DU_NUMERO_VALIDE_DOC,
} from '../src/lib/document-devis.js';
import {
  rowToDevis, ligneDepuisBase, totauxDepuisBase, totauxDuDevisLu, rangeesImprimees, sommeDesLignesLues,
  UNITES_IMPRIMEES, PLACES_DES_MOTIFS, compterLesPlaces, MOTIFS_DEVIS, CARTE_APERCU, typeDe,
  mentionComptee, tvaDe, LES_DECHETS, LE_LABEL, LE_CHANTIER, droitsDuClient, signaturePermise,
} from '../src/lib/devis.js';
import {
  enteteImprime, enteteImprimeDetaille, motifsEmetteur, MOTIFS, PREFIXE_MANQUE, assurancesDansLOrdre, validerEmetteur,
} from '../src/lib/emetteur.js';
import { clientDepuisBase } from '../src/lib/clients.js';
import { jourAParis, nombreDe } from '../src/lib/formats.js';
import { FORMES_JURIDIQUES } from '../src/data/formes-juridiques.js';
import { createRequire } from 'node:module';
import ts from 'typescript';
import {
  devisHtml, echapper, VERSION_GABARIT, PALETTE_PAPIER, RANG_GABARIT, TITRE_DE_LA_FENETRE, LIMITE_POLICE, CLASSES_EN_OSWALD,
  INVARIANTS_DE_PAGE, PRESENTATIONS, PRESENTATION_PAR_DEFAUT, feuilleDe, REGLES_EPURE, PALIERS_CLASSIQUE, AVANCES, REGLE_DES_COLONNES,
  TYPES_DU_LOGO, LIMITE_DU_LOGO_BASE64, PLACE_DU_LOGO, REGLES_DU_LOGO,
  devisHtmlValide, LIGNE_RESERVEE, REGLES_DE_LA_RESERVE, titreDUnDevisValide,
} from '../src/lib/devis-html.js';
/* M2 (étape 2a) : le logo pur, et ses octets d'essai FIGÉS en littéraux
   (cahier §7.2, PT-14 : jamais fabriqués par le zlib de node au passage). */
import * as LOGO from '../src/lib/logo.js';
import * as LOGOS from './donnees/logos-essai.mjs';
import * as A4 from '../src/lib/format-a4.js';
import * as TOUT_DEVIS from '../src/lib/devis.js';
import * as TOUT_EMETTEUR from '../src/lib/emetteur.js';
import * as TOUT_ETAPES from '../src/lib/etapes-apercu.js';
import {
  tamponner, TEXTES_DU_TAMPON, SEPARATEUR_TETE, FORME_DU_NUMERO, POLICES_STANDARD, issueDesPolices, geometrieDuTampon, policesDuDocument,
  lignesDeLaTete, marquesDeLaTete, piedDeLaPage, sEcritTelQuel,
} from '../src/lib/tampon-apercu.js';
/* 2c-3b-2 : le tampon d'un devis VALIDÉ (cahier 2c-3b §4.2). */
import {
  tamponnerValide, FORME_DU_NUMERO_VALIDE, marquesDeLaTeteValide, geometrieDuTamponValide, titreDuPdfValide,
} from '../src/lib/tampon-valide.js';
import {
  creerFabrique, PHRASES_DE_LA_FABRICATION, DELAI_DOUX, DELAI_DUR, OUTILS_REQUIS, OUTILS_REQUIS_VALIDE, PHRASES_DU_DEVIS_VALIDE,
} from '../src/lib/fabrication-apercu.js';
import {
  creerSeance, TEXTES_DES_ETAPES, PHRASES_DE_LA_SEANCE, BOUTONS, PHRASE_LONG_DEVIS, DELAI_PRECEDENT, DELAI_PHRASE_LONGUE,
  annoncePrete, nombreLocal, phraseDeLEnregistrement, ANNONCE_WEB,
  PHRASE_POLICES_DU_TELEPHONE, TEXTES_DE_L_ECRAN, resumeDuDocument, ligneAvantLeDocument, phraseDeCeQuiManque,
  phrasesDeLApercu, phraseDesPiecesAJoindre, faitsDeLaPage, PRESENTATIONS_DE_L_ECRAN, nomDeLaPresentation,
  teteDuChoix, phraseDeLaPresentation, logoIllisible, RAISONS_DE_LA_BASE, controleDe,
  resumeDuDocumentValide, marquesDeLaPage,
} from '../src/lib/etapes-apercu.js';
import { PROPS_AFFICHEUR, adresseAutorisee, DELAI_AFFICHAGE } from '../src/lib/reglages-afficheur.js';
import {
  composerLApercu, faitsDeLApercu, A_JOINDRE, A_ANNEXER,
  composerLeDevisValide, PHRASE_DES_VERSIONS, PHRASE_DES_VERSIONS_PLUS_RECENTES, PHRASES_DU_LOGO_VALIDE, CAUSES_DU_LOGO_VALIDE,
} from '../src/lib/composition-apercu.js';
/* Les empreintes de contrôle d'Opus Dev (K9) : sorties de
   `composition-apercu.js` à l'étape 0 bis de M2 (TECHNIQUE-2), pour ne plus
   partir dans la version publiée (H.4, et les marques de `lire-exports`) ;
   …et, depuis l'étape 0 de 2c-3b (TEL-5), la comparaison d'Opus Dev :
   `cheminsQuiDifferent` (sortie d'`instantane-devis.js`), le préfixe et les
   lignes « Base et téléphone » (sorties de `detailsDeFabrication`,
   `etapes-apercu.js`) ; …et, depuis l'allègement de 2c-3b-2 (11/12/2026), ce
   qui ne servait qu'à Opus Dev dans des fichiers publiés : l'empreinte
   FNV-1a et les Détails de la fabrication (`etapes-apercu.js`), les textes
   et la liste des exemples (`etapes-apercu.js`, `DevisScreen.js`), la ligne
   de l'exemple « devis validé » (`etapes-apercu.js`), son `composer` et sa
   fabrique (`devis-pdf.js`). Code inchangé ; les empreintes ne bougent pas
   (H.6, en dur). */
import {
  empreintesDeControle, MAINTENANT_DES_EMPREINTES, MARQUES_DU_TEMOIN, cheminsQuiDifferent, PREFIXE_BASE_ET_TELEPHONE, lignesDeLaComparaison,
  empreinteFnv1a, detailsDeFabrication, ligneAvantLExempleValide, TEXTES_D_OPUS_DEV, EXEMPLES_APERCU, composerDeLExempleValide,
  fabriqueDeLExempleValide,
} from '../src/lib/empreintes-apercu.js';
import { OPUS as OPUS_IMPRIME, MARQUEURS_DROIT, REPRODUITS as REPRODUITS_IMPRIMES } from '../src/data/mentions-devis.js';
import { TRAVAUX_ENERGIE } from '../src/data/travaux-energie.js';
import { MOTS_INTERDITS, juger as jugerUnMot, contreEpreuves as contreEpreuvesDesMots } from './donnees/mots-interdits.mjs';
import { C as COULEURS } from '../src/theme.js';
/* Le préfixe des places « à venir » de 2c-1 : la composition ne les pose plus
   depuis 2c-2 (TEMPS 2, chaque bloc est imprimé) ; il reste écrit ICI pour
   que B.12 et B.14 vérifient qu'aucune ne s'imprime. */
const PREFIXE_A_VENIR = '[prochaine version d’Opus : ';
/* Les mêmes littéraux dans un objet ordinaire : un accès par un nom calculé
   (`LITTERAUX_DES_LOGOS[n]`) ne se vérifie pas sur un espace de noms. */
const LITTERAUX_DES_LOGOS = Object.freeze({ ...LOGOS });

/* `@cantoo/pdf-lib` par `createRequire` (K-m3) : un `import` prendrait la
   construction `es/`, alors que Metro empaquette `cjs/`. */
const exiger = createRequire(import.meta.url);
const PDFLib = exiger('@cantoo/pdf-lib');

/* Des « polices » pour le gabarit : des chaînes base64, une par police, pour
   reconnaître chaque `@font-face`. Les vraies, engendrées, viennent à
   l'étape 3 (`polices-devis.js`, section D). */
const POLICES_ESSAI = Object.freeze({ inter400: 'SU5URVItNDAw', inter700: 'SU5URVItNzAw', oswald600: 'T1NXQUxELTYwMA==' });

const SOUS_PROCESSUS = process.argv.includes('--sous-processus');
/* `--figer` : écrire `scripts/donnees/apercu-empreintes.json` (B.15) — jamais
   en CI, et jamais par-dessus une empreinte qui change SOUS LA MÊME VERSION. */
const FIGER = process.argv.includes('--figer');
const ICI = fileURLToPath(import.meta.url);

/* ------------------------------------------------------------------ */
/*  LES GARDES D'ÉPURÉ (M1, étape 0 — cahier M1 §7.1) : deux constantes  */
/*  que RIEN ne régénère                                                */
/* ------------------------------------------------------------------ */
/* POURQUOI. M1 ajoute deux présentations de la page (« Classique » et
   « Compact »), M2 le logo : à chaque fois les versions montent, et
   `--figer` refige B.15. Or le propriétaire a décidé le 01/12/2026 que la
   page d'aujourd'hui — « Épuré », la présentation par défaut — reste celle
   qu'il a vue sur son iPhone, AU CARACTÈRE PRÈS. B.15 ne garde pas une telle
   décision : il suit les versions, il ne dit pas « cette page-là, et pas une
   autre » — un `--figer` après une version montée efface la preuve.

   D'où deux gardes écrites EN DUR, ici, que ni `--figer` ni aucune autre
   commande ne réécrit :
   - EMPREINTES_VUES_SUR_L_IPHONE : les six codes que « Détails de la
     fabrication » a montrés sur l'iPhone du propriétaire le 30/11/2026
     (2c-2, question 6 : « oui ») — H.6 exige les mêmes ;
   - EMPREINTE_DES_PAGES_SANS_LOGO : le SHA-256 du fichier
     `scripts/donnees/apercu-pages-sans-logo.json`, qui garde l'empreinte
     des pages de chaque cas que B.15 compose (C.11 a). Ce fichier ne s'écrit
     que par `--figer-reference`, et seulement quand cette constante vaut
     `null` DANS CE FICHIER.

   Les changer est une DÉCISION du propriétaire, et elle se voit : une ligne
   de CE contrôle change dans le diff (et, pour la seconde, le fichier de
   référence avec elle). Ce n'est jamais la réparation d'un contrôle rouge.
   DEPUIS M1, étape 2 (le 01/12/2026) : Ec et Ek — les cinq exemples rendus
   en « Classique » et en « Compact » — s'ajoutent à la première, le jour de
   leur calcul. ATTENTION : ces deux-là ne sont PAS ENCORE VUES sur
   l'iPhone (l'écran qui choisit la présentation est là depuis l'étape 3,
   mais le propriétaire ne l'a pas encore essayé) ;
   les six autres, si. Quand l'iPhone les montrera, elles devront être
   égales à celles-ci. La seconde garde a changé UNE fois, le 02/12/2026
   (M1, après la relecture) : la référence s'est étendue aux trois
   présentations, et aux deux cas nouveaux de la relecture, sans qu'aucune
   des 278 pages d'Épuré ne bouge (`--figer-reference` le refuse sinon ;
   relu aussi par une comparaison des deux fichiers).
   M1 BIS (02/12/2026) : Ec change, et elle seule — « Classique » a ses
   colonnes ajustées au devis (décision du propriétaire du 02/12/2026).
   L'ancienne, `80c2204b`, n'avait jamais été vue sur l'iPhone ; la
   nouvelle, `8d46d808`, ne l'est pas encore. E1, E5, E60, Eu, En, Ek et le
   tampon ne bougent pas.
   M2 (étape 3, 05/12/2026 ; cahier M2 §7.2) : El s'ajoute, AVANT le tampon —
   le sixième exemple (« avec un logo ») rendu dans les trois présentations.
   Elle n'est PAS dans `EMPREINTES_VUES_LE_30_11` : elle n'a jamais été vue
   sur l'iPhone. Les huit autres ne bougent pas.
   2c-3b-2 (11/12/2026 ; cahier 2c-3b §4.8), EN LE DÉCIDANT : Er s'ajoute
   après El — l'exemple « devis validé » (la seconde porte, le bloc de
   « 5 postes », DEV-2026-0001, le 10/12/2026) rendu dans les trois
   présentations —, et Tv après le tampon (le témoin marqué par le tampon
   d'un devis validé, = EMPREINTE_TV_DU_TEMOIN). Ni l'une ni l'autre n'a été
   vue sur l'iPhone ; les neuf d'avant ne bougent pas. */
const EMPREINTES_VUES_SUR_L_IPHONE = Object.freeze({
  E1: 'eca09b1c', E5: '329616fc', E60: '3c820a3c', Eu: '57b90ad1', En: 'eb09f397',
  Ec: '8d46d808', /* recalculée le 02/12/2026 (M1 bis : les colonnes ajustées au devis), PAS ENCORE vue sur l'iPhone */
  Ek: 'b93f90c3', /* calculée le 01/12/2026 (M1, étape 2), PAS ENCORE vue sur l'iPhone */
  El: '8421e301', /* calculée le 05/12/2026 (M2, étape 3 : l'exemple avec un logo), PAS ENCORE vue sur l'iPhone */
  Er: '542efddb', /* calculée le 11/12/2026 (2c-3b-2 : l'exemple « devis validé »), PAS ENCORE vue sur l'iPhone */
  tampon: '04bea5c4',
  Tv: 'ce041130', /* calculée le 11/12/2026 (2c-3b-2 : le tampon d'un devis validé), PAS ENCORE vue sur l'iPhone */
});
/* Les six codes vus sur l'iPhone le 30/11/2026 (2c-2) ; Ec, Ek et El ne le
   sont pas encore. */
const EMPREINTES_VUES_LE_30_11 = Object.freeze(['E1', 'E5', 'E60', 'Eu', 'En', 'tampon']);
const EMPREINTE_DES_PAGES_SANS_LOGO = '4bfa2e82dc7371b87e9105692788d7fbdfd7bc2b465ac4109f384faacc59b060';
/* LA SECONDE RÉFÉRENCE, « AVEC LOGO » (M2, étape 2a ; cahier §3.6, ECT-21 b) :
   le SHA-256 de `scripts/donnees/apercu-pages-avec-logo.json` — les pages des
   cas dont la fiche a un `logo_chemin` (le logo imprimé, ou la page sans
   logo quand il est illisible), dans les trois présentations. La même
   machinerie que la première (`jugerLaReference`), le même chemin de
   décision visible (la constante à null dans le diff, puis
   --figer-reference). Figée le 05/12/2026, sans avoir été vue sur
   l'iPhone. */
const EMPREINTE_DES_PAGES_AVEC_LOGO = '867e1f15b90ca74de6c0763351d03a9c42587163d0907e66837d63dcd08e8e13';
/* LA TROISIÈME RÉFÉRENCE, « PAGES VALIDÉES » (2c-3b-2, cahier 2c-3b §4.5) :
   le SHA-256 de `scripts/donnees/apercu-pages-validees.json` — la page d'un
   devis VALIDÉ de chaque cas de K.1, dans les trois présentations. Elle garde
   la page validée même le jour où l'aperçu change. Écrite seulement par
   `--figer-reference-validees`, et seulement quand cette constante vaut
   `null` DANS LE DIFF. Figée le 11/12/2026, sans avoir été vue sur
   l'iPhone. */
const EMPREINTE_DES_PAGES_VALIDEES = '0ed853e257529d7e636e51090645a7e30c5347bff6945901c3036742530e5cd3';
/* Tv (2c-3b-2, cahier 2c-3b §4.8) : le témoin (`apercu-chromium-1.pdf`)
   marqué par le tampon d'un devis VALIDÉ (« Document d’essai — sans
   valeur », « DEV-2026-0001 »), en FNV-1a — huit caractères que
   « Détails de la fabrication » montrera sur l'iPhone avec l'exemple
   validé : égaux, ils diront que Hermes tamponne un devis validé comme
   `node`. Calculée le 11/12/2026, PAS ENCORE vue sur l'iPhone ; H.6 l'exige. */
const EMPREINTE_TV_DU_TEMOIN = 'ce041130';
/* `--figer-reference` : écrire `scripts/donnees/apercu-pages-sans-logo.json`
   — jamais en CI, seulement si la constante ci-dessus vaut `null`, et jamais
   par-dessus une page qui y est déjà et qui aurait changé. */
const FIGER_REFERENCE = process.argv.includes('--figer-reference');
/* `--figer-reference-validees` : écrire `scripts/donnees/apercu-pages-validees.json`
   (K.1 bis) — les mêmes règles que `--figer-reference`. */
const FIGER_REFERENCE_VALIDEES = process.argv.includes('--figer-reference-validees');
const NS = ' ';

/* ------------------------------------------------------------------ */
/*  Outils                                                              */
/* ------------------------------------------------------------------ */

let echecs = 0;
const verifier = (nom, ok, detail = '') => {
  if (ok) { console.log(`  ✔ ${nom}`); return; }
  echecs += 1;
  console.error(`  ✘ ${nom}${detail ? `\n      ${String(detail).slice(0, 1500)}` : ''}`);
};
/* LA SECTION EN COURS, et le FILET d'un contrôle qui s'arrête (banc de
   l'étape 2a de M2) : une exception qui sort d'une section — hors de
   `sousGarde` — arrêtait le contrôle sur une pile, sans nommer aucune
   vérification. Elle se nomme désormais par la section où elle a eu lieu,
   et le contrôle rend 1. */
let sectionEnCours = '(avant la première section)';
const section = (titre) => { sectionEnCours = titre; console.log(`\n${titre}`); };
process.on('uncaughtException', (e) => {
  const numero = (/^([A-J]\.\d+(?:\.\d+)?(?: \(\d+\))?)/.exec(sectionEnCours) || [null, sectionEnCours.slice(0, 40)])[1];
  console.error(`  ✘ ${numero} le contrôle s’arrête dans cette section (« ${sectionEnCours.slice(0, 120)} ») : ${e && e.message}`);
  console.error(e && e.stack ? String(e.stack).split('\n').slice(0, 4).join('\n') : '');
  process.exit(1);
});
const lire = (f) => readFileSync(f, 'utf8');
/* Un JSON aux clés TRIÉES : deux objets égaux s'écrivent pareil, quel que
   soit l'ordre de leurs clés. */
const trier = (v) => {
  if (Array.isArray(v)) return v.map(trier);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, trier(v[k])]));
  return v;
};
const canon = (v) => JSON.stringify(trier(v));
const egal = (a, b) => canon(a) === canon(b);
/* Les commentaires partent avant toute lecture du code : un contrôle qui
   accuse la documentation qui explique le défaut, ce projet l'a vu dix fois. */
const sansCommentaires = (c) => c.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
/* LA LIMITE D'UN LOGO, LUE DANS `schema.sql` (cahier §7.2, A.7 et C.13) :
   la borne de l'espace `logos` (`file_size_limit`), écrite UNE fois dans la
   base ; un base64 de N octets a au plus ceil(N / 3) × 4 caractères. Le
   gabarit (`LIMITE_DU_LOGO_BASE64`) doit égaler ce calcul — C.13 le dit. */
const OCTETS_DE_L_ESPACE_LOGOS = (() => {
  const m = /values \('logos', 'logos', false, (\d+), array\['image\/png', 'image\/jpeg'\]\)/.exec(lire('supabase/schema.sql'));
  return m ? Number(m[1]) : null;
})();
const LIMITE_LUE_DANS_LE_SCHEMA = OCTETS_DE_L_ESPACE_LOGOS == null ? null : Math.ceil(OCTETS_DE_L_ESPACE_LOGOS / 3) * 4;
/* Les premiers octets DÉCODÉS qu'exige chaque type (écrits ici, pas lus
   dans le gabarit). */
const DEBUTS_DU_LOGO = Object.freeze({
  'image/png': [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A],
  'image/jpeg': [0xFF, 0xD8, 0xFF],
});
/* Toutes les CHAÎNES d'un objet, avec leur chemin. */
function chaines(v, chemin = '', sortie = []) {
  if (typeof v === 'string') sortie.push({ chemin, texte: v });
  else if (Array.isArray(v)) v.forEach((x, i) => chaines(x, `${chemin}[${i}]`, sortie));
  else if (v && typeof v === 'object') Object.keys(v).forEach((k) => chaines(v[k], chemin ? `${chemin}.${k}` : k, sortie));
  return sortie;
}
/* Un compte de clés (un multiensemble), pour comparer deux listes de motifs. */
const compte = (cles) => cles.reduce((m, c) => ({ ...m, [c]: (m[c] || 0) + 1 }), {});

/* ------------------------------------------------------------------ */
/*  Les données des cas — inventées, et écrites ici                     */
/* ------------------------------------------------------------------ */

/* Le 26/11/2026 à 10 h 30 à Paris (UTC+1 en hiver). */
const MAINTENANT = Date.UTC(2026, 10, 26, 9, 30);

/* L'entreprise telle que `api.monEntreprise()` la rend : des colonnes en
   plus (`id`, `pro_id`, `statut_diffusion`, `retiree_le`) que l'instantané
   ne garde pas. `verifie_le` à 22 h 30 à Greenwich, 0 h 30 à Paris (UTC+2
   en septembre) : le jour de Paris est le 29/09, celui de Greenwich le 28
   (D28). */
const ENT = Object.freeze({
  id: 'ent-1', pro_id: 'pro-1', siren: '000004887', siret: '00000488700014', denomination: 'ESSAI A', nom_commercial: null,
  est_ei: false, forme_juridique: '5499', est_siege: true, tva: 'FR26000004887', adresse: '12 RUE DE L ESSAI 13004 MARSEILLE',
  code_postal: '13004', commune: 'MARSEILLE', statut_diffusion: 'O', maj_insee: '2026-09-02', source: 'registre',
  verifie_le: '2026-09-28T22:30:00.000Z', retiree_le: null,
});
/* La fiche « Mon entreprise », COMPLÈTE, au régime réel — avec ses colonnes
   techniques, que l'instantané ne garde pas. */
const EM = Object.freeze({
  id: 'em-1', pro_id: 'pro-1', denomination_ei: null, registre: 'rcs', greffe_ville: 'Marseille', capital_centimes: 100000,
  capital_variable: false, en_liquidation: false, locataire_gerant: false, etablissement_adresse: null,
  etablissement_code_postal: null, etablissement_ville: null, siege_adresse: null, siege_code_postal: null, siege_ville: null,
  telephone: '04 91 00 00 00', email: 'contact@exemple-opus.test', regime_tva: 'reel', regime_tva_declare_le: '2026-09-01T10:00:00Z',
  mediateur_nom: 'Médiation Solution', mediateur_adresse: 'Adresse de son contrat', mediateur_site: 'https://sasmediationsolution-conso.fr/',
  garantie_legale_texte: 'Parfait achèvement, biennale et décennale.', garantie_commerciale_texte: 'Deux ans sur la pose.',
  sav_texte: 'Sous quarante-huit heures.', modalites_paiement_texte: 'Paiement à réception de facture.',
  modalites_execution_texte: 'Travaux réalisés aux dates convenues.', reclamations_texte: 'Par écrit, réponse sous quinze jours.',
  modifie_le: '2026-11-01T10:00:00Z',
});
const DECENNALE_VALABLE = Object.freeze({
  id: 'as-1', pro_id: 'pro-1', nature: 'decennale', libelle: null, assureur_nom: 'Assureur Témoin', assureur_coordonnees: '1 rue des Assureurs, Paris',
  couverture: 'France métropolitaine', numero_contrat: 'C-42', valide_jusquau: '2027-06-30', created_at: '2026-10-01T08:00:00+00:00',
  attestation_chemin: 'pro-1/attestation-decennale.pdf',
});
const RC_ECHUE = Object.freeze({
  ...DECENNALE_VALABLE, id: 'as-2', nature: 'rc_pro', assureur_nom: 'Second Assureur', numero_contrat: null,
  valide_jusquau: '2026-10-01', created_at: '2026-10-02T08:00:00+00:00',
});
const TARIFS_35 = Object.freeze({ pro_id: 'pro-1', frais_deplacement_centimes: 3500, frais_deplacement_texte: 'au-delà de 20 km', affiche: false });

/* LES COLONNES QUE `devisBrut` A GAGNÉES EN 2c-2, et leur valeur vide —
   puis, en 2c-3b-1 (cahier 2c-3b, §3.6 et CT-4 : « si les cas A passent par
   une ligne brute, `AJOUTS_VIDES_DU_DEVIS` gagne les quatre noms en
   snake_case »), les quatre colonnes de 49.4 octies : le numéro d'un devis
   validé (`annee`, `rang`, `numero`) et sa date (`remis_le`), que SEULE la
   validation de la base pose — vides pour un brouillon, c'est-à-dire pour
   tous les cas de ce fichier. Une vraie ligne de la base les porte ; les
   DONNÉES d'un cas les taisent quand elles sont vides. */
const AJOUTS_VIDES_DU_DEVIS = Object.freeze({
  dechets_concerne: null, dechets_quantite_milliemes: null, dechets_unite: null, dechets_flux: null, dechets_sur_place: null,
  dechets_lieux: null, dechets_sans_depot: null, dechets_cout_centimes: null, energie_travaux: null, energie_sans_label: null,
  energie_sous_traitance: null, energie_sous_traitants: null,
  annee: null, rang: null, numero: null, remis_le: null,
});
/* LES ENTRÉES QUE L'INSTANTANÉ A GAGNÉES EN 2c-2 (les trois listes), et leur
   valeur vide : lues, et sans ligne. */
const AJOUTS_VIDES_DES_ENTREES = Object.freeze({ lieux: [], labels: [], sousTraitants: [] });
/* LES CLÉS QUE `rowToDevis` APPRENDRA, et leur valeur vide — pour les cas de
   `supabase/cas-remise.json` (CTL-1, relecture du 05/12). Ce fichier porte la
   SORTIE de `rowToDevis` (en camelCase) : le jour où `rowToDevis` lit une
   colonne de plus (le numéro et la date de remise, en 2c-3a), `generer-cas-
   remise` la range dans les 237 cas, et B.15 les déclarait TOUS « données
   changées » — sans échappatoire, puisque monter une version n'y fait rien.
   La sortie que le message conseillait (un cas renommé) fait refuser
   `--figer-reference` tant que la référence existe, donc pousse à la
   SUPPRIMER : la preuve qu'aucune page ancienne n'a changé serait partie au
   pire moment, juste avant le figeage. On écrit ICI la clé apprise et sa
   valeur vide (`numero: null`, par exemple) : retirée avant l'empreinte des
   données, sous la même garde « null ou [] » que les deux autres. VIDE
   jusqu'à 2c-3b-1 ; depuis (cahier 2c-3b, §3.6, CT-4), `rowToDevis` lit les
   quatre colonnes de 49.4 octies — l'année, le rang, le numéro et la date
   d'un devis validé —, vides pour les 237 cas, qui sont des brouillons :
   `generer-cas-remise` les y a rangées, à `null`, et RIEN d'autre (relu par
   script : 948 clés, 237 × 4). Ce commentaire annonçait le numéro « en
   2c-3a » : 2c-3a ne l'a pas appris, c'est 2c-3b-1. */
const AJOUTS_VIDES_DES_CAS_REMISE = Object.freeze({ annee: null, rang: null, numero: null, remisLe: null });
/* LE JUMEAU POUR `supabase/cas-instantane.json` (2c-3b-1, cahier 2c-3b §3.6) :
   ce fichier range les LECTURES brutes du téléphone (`lectures.devis` est
   un `select *` de `devis`, aux noms de la base), et `generer-cas-instantane`
   y a rangé les quatre colonnes de 49.4 octies, à `null` — les 36 cas sont
   des brouillons. Aucune empreinte ne lit ces cas (la parité les compare à
   la sortie de la base, J.1) : le registre ne retire rien. Il DÉCLARE ce
   que ces colonnes valent dans chaque cas, et J.1 l'exige — un numéro, une
   date ou un rang posés sur un cas de la parité diraient qu'un générateur
   a joué une validation que le miroir ne sait pas encore lire. */
const AJOUTS_VIDES_DES_LECTURES_INSTANTANE = Object.freeze({ annee: null, rang: null, numero: null, remis_le: null });
/* LE REGISTRE DES AJOUTS VIDES (étape 0 de M2, critique ECT-21 a) : chaque
   `AJOUTS_VIDES_*` de ce fichier y est nommé, et B.15 exige, EN DUR, que
   chacune de leurs valeurs soit `null` ou `[]`. Sans cela, déclarer
   « vide » une valeur qui ne l'est pas — `presentation_devis: 'classique'`
   — et l'ajouter aux cas anciens rendait leurs DONNÉES « inchangées », et
   `--figer` sous une version montée l'aurait accepté. */
const LES_AJOUTS_VIDES = Object.freeze({
  AJOUTS_VIDES_DU_DEVIS, AJOUTS_VIDES_DES_ENTREES, AJOUTS_VIDES_DES_CAS_REMISE, AJOUTS_VIDES_DES_LECTURES_INSTANTANE,
});
/* LES DONNÉES D'UN CAS, SANS CE QUE 2c-2 A AJOUTÉ DE VIDE (cahier §3.17,
   critique CT1) : un cas ancien garde ses données AU CARACTÈRE PRÈS — sinon
   « données changées » le pardonnerait dans B.15, et effacerait la preuve
   qu'aucun document n'a changé. Un champ nouveau qui n'est PAS vide reste :
   ce sont les données d'un cas nouveau. */
const sansLesClesVides = (o, ajouts) => Object.fromEntries(Object.entries(o)
  .filter(([k, v]) => !(Object.prototype.hasOwnProperty.call(ajouts, k) && canon(v) === canon(ajouts[k]))));
function sansLesAjoutsVides(donnees) {
  const d = sansLesClesVides(donnees, AJOUTS_VIDES_DES_ENTREES);
  if (d.brut && d.brut.devis) d.brut = { ...d.brut, devis: sansLesClesVides(d.brut.devis, AJOUTS_VIDES_DU_DEVIS) };
  return d;
}
/* …et celles d'un cas de `cas-remise.json` (CTL-1) : son `devis`, à la forme
   de `rowToDevis`, sans les clés apprises et vides. La COMPOSITION, elle,
   reçoit le cas tel quel. */
function sansLesAjoutsVidesDuCasRemise(k) {
  return k && k.devis ? { ...k, devis: sansLesClesVides(k.devis, AJOUTS_VIDES_DES_CAS_REMISE) } : k;
}

/* Un devis tel que la BASE le range (noms de colonnes) — `rowToDevis` en
   fait la forme de l'application, comme `api.unDevis`. */
const devisBrut = (o = {}) => ({
  id: 'dev-1', pro_id: 'pro-1', client_id: 'cli-1', quote_request_id: null, sos_request_id: null, source: 'manuelle', statut: 'brouillon',
  objet: 'Salle de bains', lieu_adresse: '4 rue de l’Essai', lieu_code_postal: '13410', lieu_ville: 'Lambesc',
  delai_execution: 'Trois semaines', retenue_garantie_centiemes: null, remise_centiemes: null, remise_centimes: null,
  acompte_centiemes: null, acompte_centimes: null, acompte_nature: null, validite_jours: 30, total_ht_centimes: 56250,
  total_tva_centimes: 5625, total_ttc_centimes: 61875, remise_ht_centimes: 0, acompte_ttc_centimes: 0,
  total_ttc_options_centimes: 61875, pour_qui: 'consommateur', pour_qui_client: 'cli-1', chantier_neuf_conso: null,
  chantier_neuf_conso_le: null, chantier_neuf_tva: null, engage_decennale: null, acompte_a_la_signature: null,
  cout_devis_centimes: 0, generation: 3, created_at: '2026-11-20T10:00:00+00:00', modifie_le: '2026-11-20T10:00:00+00:00',
  /* 2c-2 (cahier §8.1, A.5) : les colonnes des déchets et de l'énergie, VIDES
     — une vraie ligne de la base les porte toutes. Les DONNÉES d'un cas les
     taisent quand elles sont vides (`sansLesAjoutsVides`, B.15) : les
     données des cas anciens ne changent pas. */
  ...AJOUTS_VIDES_DU_DEVIS,
  ...o,
});
let rangDeLigne = 0;
const ligneBrute = (o = {}) => {
  rangDeLigne += 1;
  return {
    id: `lig-${String(rangDeLigne).padStart(3, '0')}`, devis_id: 'dev-1', ordre: rangDeLigne * 1000, type: 'poste', designation: 'Carrelage',
    quantite_milliemes: 12500, unite: 'm2', prix_unitaire_centimes: 4500, taux_tva_centiemes: 1000, total_centimes: 56250, offert: false,
    main_oeuvre: false, fourniture_non_comprise: false, surface_sol_milliemes: null, surface_murs_milliemes: null, urgence: false,
    generation: 3, modifie_le: '2026-11-20T10:00:00+00:00', ...o,
  };
};
const tvaBrute = (taux, base, tva, nb = 1, remise = 0) => ({
  taux_tva_centiemes: taux, base_centimes: base, remise_centimes: remise, tva_centimes: tva, nb_lignes: nb,
});
const CLIENT_BRUT = Object.freeze({
  id: 'cli-1', pro_id: 'pro-1', type: 'particulier', nom: 'Mme TÉMOIN', siret: null, telephone: '06 39 98 00 11',
  email: 'temoin@exemple-opus.test', adresse: '99 rue du Témoin', code_postal: '13410', ville: 'Lambesc',
  notes: 'NOTE-TÉMOIN : ne jamais imprimer', archive: false, created_at: '2026-10-05T10:00:00+00:00', modifie_le: '2026-10-05T10:00:00+00:00',
});
const CLIENT_ENT_BRUT = Object.freeze({
  ...CLIENT_BRUT, id: 'cli-2', type: 'entreprise', nom: 'SCI DU TÉMOIN', siret: '00004800900013', telephone: null, email: null, notes: null,
});

/* Ce que `api.unDevis` rend : la même composition que `unDevisSupabase`
   (A.5 vérifie que l'API compose bien ainsi). */
const lu = (d, lignes, tva) => ({
  devis: rowToDevis(d), lignes: lignes.map(ligneDepuisBase), ventilation: totauxDepuisBase({ ...d, devis_tva: tva }).ventilation,
});

/* UN CAS : les lignes BRUTES (pour la parité A.5), et les entrées de
   l'instantané qui en sont tirées. Tout ce qui n'est pas dit est le cas
   « complet » : réel, client particulier, une décennale valable, 35 € de
   déplacement, le n° de TVA de l'annuaire. */
function cas(nom, o = {}) {
  rangDeLigne = 0;
  const devis = devisBrut(o.devis || {});
  const lignes = (o.lignes || [{}]).map((l) => ligneBrute(l));
  const tva = o.tva || [tvaBrute(1000, 56250, 5625)];
  const client = Object.prototype.hasOwnProperty.call(o, 'client') ? o.client : CLIENT_BRUT;
  const brut = { devis, lignes, tva, client };
  const entrees = {
    devisLu: Object.prototype.hasOwnProperty.call(o, 'devisLu') ? o.devisLu : lu(devis, lignes, tva),
    entreprise: Object.prototype.hasOwnProperty.call(o, 'entreprise') ? o.entreprise : ENT,
    emetteur: Object.prototype.hasOwnProperty.call(o, 'emetteur') ? o.emetteur : EM,
    assurances: Object.prototype.hasOwnProperty.call(o, 'assurances') ? o.assurances : [DECENNALE_VALABLE],
    tarifs: Object.prototype.hasOwnProperty.call(o, 'tarifs') ? o.tarifs : TARIFS_35,
    preuveTva: Object.prototype.hasOwnProperty.call(o, 'preuveTva') ? o.preuveTva : null,
    /* 2c-2 : les trois listes de « Mon entreprise », ENTIÈRES (lignes brutes,
       comme `api.monEmetteur()` les rend) ; lues et vides par défaut. */
    lieux: Object.prototype.hasOwnProperty.call(o, 'lieux') ? o.lieux : [],
    labels: Object.prototype.hasOwnProperty.call(o, 'labels') ? o.labels : [],
    sousTraitants: Object.prototype.hasOwnProperty.call(o, 'sousTraitants') ? o.sousTraitants : [],
    client: client ? clientDepuisBase(client) : null,
    maintenant: o.maintenant ?? MAINTENANT,
    statut: o.statut ?? 'essai',
    mode: o.mode ?? 'apercu',
  };
  /* M2 (étape 2a) : le logo, un paramètre de la COMPOSITION (cahier §3.4),
     jamais une entrée de l'instantané — rangé À CÔTÉ des entrées, et
     SEULEMENT pour un cas qui en porte un : les cas anciens n'ont pas de clé
     `logo`, leurs données ne changent pas (B.15). */
  return { nom, brut, entrees, attendu: o.attendu || {}, ...(Object.prototype.hasOwnProperty.call(o, 'logo') ? { logo: o.logo } : {}) };
}
/* Le logo d'un cas, tel que `documentDuDevis` le reçoit : `null` pour un cas
   qui n'en porte pas. */
const logoDu = (c) => (c && Object.prototype.hasOwnProperty.call(c, 'logo') ? c.logo : null);
/* LES CHEMINS ET LES FICHES DES CAS AVEC LOGO (M2) : la forme que la base
   exige (`emetteur_logo_chemin_check` : `<pro_id>/logo-<13 chiffres>.png` ou
   `.jpg`). */
const CHEMIN_PNG = 'pro-1/logo-1764950400000.png';
const CHEMIN_JPG = 'pro-1/logo-1764950400000.jpg';
const EM_LOGO_PNG = Object.freeze({ ...EM, logo_chemin: CHEMIN_PNG });
const EM_LOGO_JPG = Object.freeze({ ...EM, logo_chemin: CHEMIN_JPG });
const avecLogo = (nom, em, logo, o = {}) => cas(nom, { ...o, emetteur: em, logo });

const PIECE = { type: 'piece', designation: 'Salle de bains', quantite_milliemes: null, unite: null, prix_unitaire_centimes: null,
  taux_tva_centiemes: null, total_centimes: null };
const ZONE = { ...PIECE, type: 'zone', designation: 'Rez-de-chaussée' };
const RESERVE = { ...PIECE, type: 'reserve', designation: 'Sous réserve de l’état du support' };
const sansTaux = (l) => ({ ...l, taux_tva_centiemes: 0 });

const PREUVE = Object.freeze({ pro_id: 'pro-1', siren: '000004887', numero: 'FR26000004887', source: 'vies',
  reconnu_le: '2026-10-20T13:51:01+00:00', declare_le: null, declaration_texte: null });

/* LES LIGNES DE « MON ENTREPRISE » (2c-2), telles que la base les rend : avec
   leur `pro_id` et leur `created_at`, que l'instantané ne garde pas. Des
   données INVENTÉES : un exploitant, un organisme et un sous-traitant qui
   n'existent pas (un SIRET à cinq zéros en tête). */
const lieuBrut = (id, o = {}) => ({
  id, pro_id: 'pro-1', raison_sociale: `Recyclage témoin ${id}`, adresse: '5 chemin du Témoin', code_postal: '13410', ville: 'Lambesc',
  type_installation: 'decheterie_pro', libelle: null, created_at: '2026-10-01T08:00:00+00:00', ...o,
});
const labelBrut = (id, o = {}) => ({
  id, pro_id: 'pro-1', organisme: 'Organisme témoin', intitule: `Signe témoin ${id}`, reference: null, categories: ['isolation_combles'],
  valide_jusquau: '2027-06-30', justificatif_chemin: `pro-1/certificat-${id}.pdf`, created_at: '2026-10-01T08:00:00+00:00', ...o,
});
const sousTraitantBrut = (id, o = {}) => ({
  id, pro_id: 'pro-1', raison_sociale: `Sous-traitant témoin ${id}`, siret: '00000496000019', label_detient: false,
  label_categories: null, label_valide_jusquau: null, label_justificatif_chemin: null, created_at: '2026-10-01T08:00:00+00:00', ...o,
});
/* Les listes ENTIÈRES du cas « ce que le devis choisit », dans l'ordre de la
   lecture (`created_at`, puis `id`) — sauf les signes, passés EXPRÈS dans le
   désordre : l'instantané doit les ranger lui-même. */
const LIEUX_RICHES = Object.freeze([
  lieuBrut('lieu-1'), lieuBrut('lieu-2', { created_at: '2026-10-02T08:00:00+00:00', type_installation: 'autre', libelle: 'Quai de tri' }),
  lieuBrut('lieu-3', { created_at: '2026-10-03T08:00:00+00:00' }), lieuBrut('lieu-autre', { pro_id: 'pro-2' }),
]);
const LABELS_RICHES = Object.freeze([
  labelBrut('lab-b'), labelBrut('lab-c', { created_at: '2026-09-01T08:00:00+00:00', categories: ['photovoltaique'] }),
  labelBrut('lab-a', { reference: 'QB-12' }), labelBrut('lab-autre', { pro_id: 'pro-2', created_at: '2026-07-01T08:00:00+00:00' }),
  labelBrut('lab-d', { created_at: '2026-08-01T08:00:00+00:00', categories: ['chaudiere', 'isolation_combles'] }),
]);
const SOUS_TRAITANTS_RICHES = Object.freeze([
  sousTraitantBrut('st-1', { label_detient: true, label_categories: ['chaudiere'], label_valide_jusquau: '2027-01-31',
    label_justificatif_chemin: 'pro-1/justificatif-st-1.pdf' }),
  sousTraitantBrut('st-2', { created_at: '2026-10-02T08:00:00+00:00' }),
  sousTraitantBrut('st-3', { created_at: '2026-10-03T08:00:00+00:00' }), sousTraitantBrut('st-autre', { pro_id: 'pro-2' }),
]);
/* Le devis qui CHOISIT : des doublons, un orphelin, la ligne d'une autre
   entreprise — rien de cela ne doit entrer dans l'instantané. */
const DEVIS_QUI_CHOISIT = Object.freeze({
  dechets_concerne: true, dechets_quantite_milliemes: 2500, dechets_unite: 'm3', dechets_flux: ['bois', 'platre'],
  dechets_sur_place: ['broyage'], dechets_lieux: ['lieu-2', 'lieu-1', 'lieu-2', 'lieu-orphelin', 'lieu-autre'],
  dechets_cout_centimes: 15000, energie_travaux: ['isolation_combles', 'chaudiere'], energie_sans_label: ['chaudiere'],
  energie_sous_traitance: true, energie_sous_traitants: ['st-2', 'st-1', 'st-2', 'st-orphelin', 'st-autre'],
  acompte_a_la_signature: false, chantier_neuf_conso: false, chantier_neuf_tva: false,
});

/* Un texte tapé au PLAFOND de la base (2 000 caractères, la borne des
   désignations), fait de mots du métier : une troncature, où qu'elle coupe,
   se voit (relecture M1, CONTROLES-2). */
const TEXTE_AU_PLAFOND = (genre) => Array.from({ length: 20 }, (_, k) => `${genre} ${k + 1} : piquetage des enduits anciens, `
  + 'dépoussiérage, primaire d’accrochage, ragréage fibré, ponçage et contrôle de planéité à la règle de deux mètres')
  .join(' ; ').slice(0, 2000).trimEnd();

/* LES PALIERS DE « CLASSIQUE », CHACUN EMPLOYÉ PAR LA RÉFÉRENCE (M1 bis,
   second commit, critique K1 de la recommandation). Avec les 280 cas
   d'avant, les pages de la référence (C.11 a) n'employaient que 9 des 17
   largeurs permises : la quantité à 16 et 25 mm, le prix à 19 et 22, la TVA
   à 10 et 14, le total à 19, 22 et 26 (MESURÉ). Retirer un palier jamais
   employé, dans le gabarit ET dans ce contrôle, ne changeait donc AUCUNE
   page de la référence. D'où un cas par palier qui manquait, au réel, et en
   franchise pour la quantité, le prix et le total (sans « HT », les montants
   y tombent ailleurs) : UNE ligne (et la ligne d'une option, pour le total
   d'une option), dont la colonne visée tombe au palier voulu par la PLUS
   LONGUE valeur qu'il tient — les chiffres tabulaires ayant tous la même
   avance, « 99 999,99 € HT » est la plus longue valeur à cinq chiffres ; la
   quantité, la plus longue de son unité (« forfaits » est le plus large des
   mots). Les autres colonnes tombent où elles tombent. Un cas qui met deux
   colonnes à leur palier les nomme toutes les deux.
   Ces valeurs ont été CHOISIES par une sonde (dossier de travail de M1 bis),
   parmi les lignes aux bornes de la base que l'oracle (C.11.8) engendre ;
   elles sont écrites ICI, en toutes lettres : ni le gabarit ni l'oracle ne
   les recalculent. Les totaux sont ceux que la base pose (le total d'une
   ligne arrondi au centime, la TVA une fois par taux), sous ses plafonds
   (9 999 999 999 centimes) : d'où le prix à huit chiffres SANS TVA au réel,
   seul à tenir sous le plafond du TTC.
   C.11 exige que chaque largeur de la carte soit employée par une page de
   la référence ; C.11.8, que chaque palier que les formes de l'oracle
   atteignent le soit, régime par régime. Ajoutés À LA FIN de cette liste :
   `CAS_A[0]` et les cas d'avant ne bougent pas, et la référence ne fait que
   GAGNER des lignes. */
const totauxEcrits = (ht, tva, ttc, ttcOptions = ttc) => ({
  total_ht_centimes: ht, total_tva_centimes: tva, total_ttc_centimes: ttc, total_ttc_options_centimes: ttcOptions,
});
const auPalier = (nom, regime, lignes, tva, totaux) => cas(nom, {
  ...(regime === 'franchise' ? { emetteur: { ...EM, regime_tva: 'franchise' } } : {}), lignes, tva, devis: totaux,
});

/* LES CAS A (§8.1 : une trentaine) — chacun avec ce qu'on attend de lui,
   écrit ici. */
const CAS_A = [
  cas('réel, complet', { attendu: { valable: 'consommateur' } }),
  cas('franchise, sans taxe', {
    emetteur: { ...EM, regime_tva: 'franchise' }, lignes: [sansTaux({})], tva: [tvaBrute(0, 56250, 0)],
    devis: { total_tva_centimes: 0, total_ttc_centimes: 56250, total_ttc_options_centimes: 56250 },
  }),
  cas('franchise avec une ligne taxée (D13)', {
    emetteur: { ...EM, regime_tva: 'franchise' },
    attendu: { refus: 'Vous êtes déclaré en franchise de TVA, mais des lignes portent un taux de TVA : en franchise, '
      + 'vous n’en facturez pas. Corrigez ces lignes, ou votre régime dans « Mon entreprise ».' },
  }),
  cas('non déclaré, titres et réserves seulement', {
    emetteur: { ...EM, regime_tva: null }, lignes: [PIECE, RESERVE], tva: [],
    devis: { total_ht_centimes: 0, total_tva_centimes: 0, total_ttc_centimes: 0, total_ttc_options_centimes: 0 },
  }),
  cas('non déclaré avec une ligne chiffrée (D13)', {
    emetteur: { ...EM, regime_tva: null }, lignes: [{ taux_tva_centiemes: null }],
    attendu: { refus: 'Votre régime de TVA n’est pas déclaré : ce devis porte des lignes chiffrées, mais Opus ne '
      + 'sait pas s’il faut y ajouter la TVA. Déclarez-le dans « Mon entreprise ».' },
  }),
  cas('aucune fiche « Mon entreprise », aucune ligne', {
    emetteur: null, lignes: [], tva: [],
    devis: { total_ht_centimes: 0, total_tva_centimes: 0, total_ttc_centimes: 0, total_ttc_options_centimes: 0 },
  }),
  cas('réel, une ligne à 0 (pas un refus, C-m1)', {
    lignes: [{}, sansTaux({ designation: 'Évacuation' })], tva: [tvaBrute(1000, 56250, 5625), tvaBrute(0, 56250, 0)],
  }),
  cas('à titre privé', { devis: { pour_qui: 'consommateur' }, attendu: { valable: 'consommateur' } }),
  cas('association, copropriété, société civile', { devis: { pour_qui: 'non_professionnel' }, attendu: { valable: 'non_professionnel' } }),
  cas('petite entreprise hors de son activité', {
    devis: { pour_qui: 'professionnel_hors_activite' }, attendu: { valable: 'professionnel_hors_activite' },
  }),
  cas('pour son entreprise', { devis: { pour_qui: 'professionnel' }, attendu: { valable: 'professionnel' } }),
  cas('« à quel titre » vide', { devis: { pour_qui: null, pour_qui_client: null }, attendu: { valable: null } }),
  cas('réponse donnée pour un AUTRE client', { devis: { pour_qui_client: 'cli-autre' }, attendu: { valable: null } }),
  cas('client absent', { devis: { client_id: null, pour_qui: null, pour_qui_client: null }, client: null, attendu: { valable: null } }),
  cas('client au devis, fiche introuvable', { client: null, attendu: { valable: 'consommateur' } }),
  cas('client entreprise, avec son SIRET', {
    devis: { client_id: 'cli-2', pour_qui: 'professionnel', pour_qui_client: 'cli-2' }, client: CLIENT_ENT_BRUT,
    attendu: { valable: 'professionnel' },
  }),
  cas('une assurance échue (D8)', { assurances: [DECENNALE_VALABLE, RC_ECHUE] }),
  cas('une assurance sans date', { assurances: [{ ...DECENNALE_VALABLE, valide_jusquau: null }] }),
  cas('une assurance qui finit le jour même', { assurances: [{ ...DECENNALE_VALABLE, valide_jusquau: '2026-11-26' }] }),
  cas('n° de TVA déclaré sur l’honneur', {
    entreprise: { ...ENT, tva: null },
    preuveTva: { ...PREUVE, source: 'declaration', declare_le: '2026-11-09T10:00:00.123456+00:00', declaration_texte: 'texte' },
  }),
  cas('preuve de TVA d’essai', { entreprise: { ...ENT, tva: null }, preuveTva: { ...PREUVE, source: 'essai' } }),
  cas('preuve de TVA pour un autre SIREN', {
    entreprise: { ...ENT, tva: null }, preuveTva: { ...PREUVE, siren: '000048009', numero: 'FR91000048009' },
  }),
  cas('déplacement offert', { tarifs: { ...TARIFS_35, frais_deplacement_centimes: 0, frais_deplacement_texte: null } }),
  cas('déplacement en texte seul', { tarifs: { ...TARIFS_35, frais_deplacement_centimes: null, frais_deplacement_texte: 'selon la distance' } }),
  cas('aucun tarif', { tarifs: null }),
  cas('franchise, déplacement à 35 €', {
    emetteur: { ...EM, regime_tva: 'franchise' }, lignes: [sansTaux({})], tva: [tvaBrute(0, 56250, 0)],
    devis: { total_tva_centimes: 0, total_ttc_centimes: 56250, total_ttc_options_centimes: 56250, cout_devis_centimes: 3000 },
  }),
  cas('devis vide', {
    devis: { objet: null, lieu_adresse: null, lieu_code_postal: null, lieu_ville: null, delai_execution: null, validite_jours: null,
      cout_devis_centimes: null, client_id: null, pour_qui: null, pour_qui_client: null, total_ht_centimes: 0,
      total_tva_centimes: 0, total_ttc_centimes: 0, total_ttc_options_centimes: 0 },
    lignes: [], tva: [], client: null,
  }),
  cas('mode exemple', { mode: 'exemple' }),
  cas('éditeur en société (plus d’essai)', { statut: 'societe' }),
  cas('aucune entreprise rattachée', { entreprise: null }),
  cas('23 h 30 à Paris le 26/11 : déjà le 27', { maintenant: Date.UTC(2026, 10, 26, 23, 30) }),
  cas('payant, réduction, acompte, arrhes, retenue, options', {
    lignes: [ZONE, PIECE, {}, { designation: 'Dépose', unite: 'forfait', quantite_milliemes: 1000, prix_unitaire_centimes: 15000,
      taux_tva_centiemes: 2000, total_centimes: 0, offert: true },
    { type: 'option', designation: 'Faïence murale', quantite_milliemes: 3000, unite: 'jour', prix_unitaire_centimes: 15000,
      taux_tva_centiemes: 1000, total_centimes: 45000 }, RESERVE],
    tva: [tvaBrute(2000, 0, 0), tvaBrute(1000, 53437, 5344, 1, 2813)],
    devis: { remise_centiemes: 500, remise_ht_centimes: 2813, total_ht_centimes: 53437, total_tva_centimes: 5344,
      total_ttc_centimes: 58781, acompte_centiemes: 3000, acompte_nature: 'arrhes', acompte_ttc_centimes: 17634,
      retenue_garantie_centiemes: 500, total_ttc_options_centimes: 108281, cout_devis_centimes: 3000 },
  }),
  cas('une réparation urgente, client pour son entreprise', {
    lignes: [{ urgence: true }], devis: { pour_qui: 'professionnel' }, attendu: { valable: 'professionnel' },
  }),
  cas('une réparation urgente, client à titre privé', { lignes: [{ urgence: true }] }),
  cas('acompte sans nature', { devis: { acompte_centimes: 10000, acompte_ttc_centimes: 10000 } }),
  cas('des entrées qui disent « artisan »', {
    entreprise: { ...ENT, denomination: 'ARTISANS DU BATI', nom_commercial: 'L’Artisan du carrelage', forme_juridique: '5453' },
    lignes: [{ designation: 'Pose artisanale de tomettes' }],
    devis: { objet: 'Travaux d’artisan', delai_execution: 'Selon l’artisan, avant le 12/12/2026' },
    emetteur: { ...EM, modalites_execution_texte: 'Main d’œuvre artisanale, paiement à la signature.' },
  }),
  cas('les totaux de la base diffèrent du miroir d’un centime (B.2)', {
    lignes: [PIECE, {}, { designation: 'Joints', quantite_milliemes: 1000, unite: 'forfait', prix_unitaire_centimes: 2001,
      taux_tva_centiemes: 1000, total_centimes: 2001 }],
    tva: [tvaBrute(1000, 58252, 5826, 2)],
    devis: { total_ht_centimes: 58252, total_tva_centimes: 5826, total_ttc_centimes: 64078, total_ttc_options_centimes: 64078 },
  }),
  cas('chaque unité (B.10)', {
    lignes: [
      { designation: 'Sol', unite: 'm2', quantite_milliemes: 1000, total_centimes: 4500 },
      { designation: 'Plinthes', unite: 'm', quantite_milliemes: 1000, prix_unitaire_centimes: 1000, total_centimes: 1000 },
      { designation: 'Plinthes bis', unite: 'm', quantite_milliemes: 2500, prix_unitaire_centimes: 1000, total_centimes: 2500 },
      { designation: 'Béton', unite: 'm3', quantite_milliemes: 2000, prix_unitaire_centimes: 1000, total_centimes: 2000 },
      { designation: 'Robinet', unite: 'u', quantite_milliemes: 3000, prix_unitaire_centimes: 1000, total_centimes: 3000 },
      { designation: 'Main d’œuvre', unite: 'h', quantite_milliemes: 1500, prix_unitaire_centimes: 1000, total_centimes: 1500 },
      { designation: 'Location', unite: 'jour', quantite_milliemes: 1000, prix_unitaire_centimes: 1000, total_centimes: 1000 },
      { designation: 'Location bis', unite: 'jour', quantite_milliemes: 2000, prix_unitaire_centimes: 1000, total_centimes: 2000 },
      { designation: 'Nettoyage', unite: 'forfait', quantite_milliemes: 1000, prix_unitaire_centimes: 1000, total_centimes: 1000 },
      { designation: 'Nettoyages', unite: 'forfait', quantite_milliemes: 2000, prix_unitaire_centimes: 1000, total_centimes: 2000 },
    ],
    tva: [tvaBrute(1000, 20500, 2050, 10)],
    devis: { total_ht_centimes: 20500, total_tva_centimes: 2050, total_ttc_centimes: 22550, total_ttc_options_centimes: 22550 },
  }),
  cas('fourniture non comprise', { lignes: [{ fourniture_non_comprise: true }] }),
  /* LES PLACES DE 2c-2 QUE LA RELECTURE « CONTENU » DU 27/11 A TROUVÉES
     ABSENTES : les déchets, le label RGE, l'attestation décennale — et la
     place de l'acompte, qui disparaissait avec les modalités de paiement. */
  cas('déchets « Non », décennale « Non », énergie « Aucun de ces travaux »', {
    devis: { dechets_concerne: false, engage_decennale: false, energie_travaux: ['aucun'] },
  }),
  cas('déchets « Oui », décennale « Oui », des travaux d’énergie, à titre privé', {
    devis: { dechets_concerne: true, engage_decennale: true, energie_travaux: ['isolation_combles', 'ventilation'] },
  }),
  cas('des travaux d’énergie, association', { devis: { pour_qui: 'non_professionnel', energie_travaux: ['ventilation'] } }),
  cas('des travaux d’énergie, « à quel titre » vide', {
    devis: { pour_qui: null, pour_qui_client: null, energie_travaux: ['ventilation'] },
  }),
  cas('des travaux d’énergie, petite entreprise hors de son activité', {
    devis: { pour_qui: 'professionnel_hors_activite', energie_travaux: ['ventilation'] },
  }),
  cas('des travaux d’énergie, pour son entreprise', { devis: { pour_qui: 'professionnel', energie_travaux: ['ventilation'] } }),
  cas('aucune assurance déclarée', { assurances: [] }),
  cas('arrhes, client pour son entreprise, sans modalités de paiement', {
    devis: { pour_qui: 'professionnel', acompte_centiemes: 3000, acompte_nature: 'arrhes', acompte_ttc_centimes: 18563 },
    emetteur: { ...EM, modalites_paiement_texte: null },
  }),
  /* DROIT-6 (décision du propriétaire du 30/11, « Ne rien imprimer ») : le
     cas d'au-dessus laisse « Quand le client paie » VIDE, et la page ne dit
     plus rien de l'échéance pour un client « pour son entreprise ». Le même,
     « Dès le 8e jour » CHOISI : la page imprime ce que l'artisan a choisi,
     « Les arrhes sont payables au plus tôt le huitième jour… ». Sans lui,
     aucun document n'imprimerait plus cette phrase (B.12, l'échéance). */
  cas('arrhes, client pour son entreprise, « Dès le 8e jour » choisi', {
    devis: { pour_qui: 'professionnel', acompte_centiemes: 3000, acompte_nature: 'arrhes', acompte_ttc_centimes: 18563,
      acompte_a_la_signature: false },
  }),
  /* 2c-2 (cahier §3.16, A.5, S73) : ce que le devis CHOISIT dans « Mon
     entreprise », et rien d'autre — les lieux dans l'ordre du DEVIS, sans
     doublon ni orphelin ni ligne d'une autre entreprise ; les signes qui
     portent un travail coché, rangés par `created_at` puis `id` ; les
     sous-traitants que le devis nomme, dans son ordre. Les identifiants
     attendus sont écrits ici, en toutes lettres. */
  cas('ce que le devis choisit dans « Mon entreprise » (2c-2)', {
    devis: DEVIS_QUI_CHOISIT, lieux: LIEUX_RICHES, labels: LABELS_RICHES, sousTraitants: SOUS_TRAITANTS_RICHES,
    attendu: { valable: 'consommateur', lieux: ['lieu-2', 'lieu-1'], labels: ['lab-d', 'lab-a', 'lab-b'], sousTraitants: ['st-2', 'st-1'] },
  }),
  /* …et le même devis passé « pour son entreprise » : les listes sont
     filtrées pareil (elles ne disent rien du client) ; aucune n'y est
     nécessaire. */
  cas('ce que le devis choisit, client pour son entreprise (2c-2)', {
    devis: { ...DEVIS_QUI_CHOISIT, pour_qui: 'professionnel' }, lieux: LIEUX_RICHES, labels: LABELS_RICHES,
    sousTraitants: SOUS_TRAITANTS_RICHES,
    attendu: { valable: 'professionnel', lieux: ['lieu-2', 'lieu-1'], labels: ['lab-d', 'lab-a', 'lab-b'], sousTraitants: ['st-2', 'st-1'] },
  }),
  /* CONTRADICTEUR (CTL-1, S73b) : des lieux dans « Mon entreprise », AUCUN choisi par le devis — l'instantané n'en garde aucun. */
  cas('des lieux dans « Mon entreprise », aucun choisi par le devis (contradicteur, S73b)', {
    devis: { ...DEVIS_QUI_CHOISIT, dechets_lieux: null }, lieux: LIEUX_RICHES, labels: LABELS_RICHES, sousTraitants: SOUS_TRAITANTS_RICHES,
    attendu: { valable: 'consommateur', lieux: [] },
  }),
  /* Un DATE DE BORD (cahier §8.1, A.6, CT13) : 23 h 30 à Paris le 26/11 — le
     jour est le 27 —, un signe qui finit le 27, un sous-traitant dont le
     label finit le 26. Sous « Non » aux déchets, aucun lieu ; la
     sous-traitance « Non » ne garde aucun sous-traitant, même nommé. */
  cas('un signe et un sous-traitant à date de bord, 23 h 30 à Paris (2c-2)', {
    maintenant: Date.UTC(2026, 10, 26, 23, 30),
    devis: { dechets_concerne: false, dechets_lieux: ['lieu-1'], energie_travaux: ['isolation_combles'], energie_sous_traitance: true,
      energie_sous_traitants: ['st-1'] },
    lieux: [lieuBrut('lieu-1')],
    labels: [labelBrut('lab-1', { valide_jusquau: '2026-11-27' }), labelBrut('lab-2', { valide_jusquau: '2026-11-26', categories: ['ventilation'] })],
    sousTraitants: [sousTraitantBrut('st-1', { label_detient: true, label_categories: ['isolation_combles'],
      label_valide_jusquau: '2026-11-26', label_justificatif_chemin: 'pro-1/justificatif-st-1.pdf' })],
    attendu: { lieux: [], labels: ['lab-1'], sousTraitants: ['st-1'] },
  }),
  cas('sous-traitance « Non » : un sous-traitant resté nommé ne compte pas (2c-2)', {
    devis: { energie_travaux: ['chaudiere'], energie_sous_traitance: false, energie_sous_traitants: ['st-1'] },
    sousTraitants: [sousTraitantBrut('st-1')], labels: [labelBrut('lab-1', { categories: ['chaudiere'] })],
    attendu: { lieux: [], labels: ['lab-1'], sousTraitants: [] },
  }),
  /* Le bâtiment neuf et la TVA du neuf « Oui », « à la signature » : trois
     faits que l'instantané garde, sans rien imprimer de neuf en 2c-2 temps 1
     (la date du « Oui », posée par la base, ne s'imprime jamais). */
  cas('bâtiment neuf « Oui », TVA du neuf « Oui », à la signature (2c-2)', {
    devis: { chantier_neuf_conso: true, chantier_neuf_conso_le: '2026-11-20T10:00:00.123456+00:00', chantier_neuf_tva: true,
      acompte_a_la_signature: true, dechets_concerne: false, energie_travaux: ['aucun'] },
  }),
  /* LA RELECTURE DE M1 (CONTROLES-1, 02/12/2026). Aucune page jugée n'avait
     une OPTION avec des précisions : la base accepte « fourniture non
     comprise » sur une option (`devis_ligne_forme_check`), la carte d'une
     ligne la propose, et une composition ou une colonne de Classique qui la
     perdait passait `npm run verifier` (mesuré). Deux options, à 10 % et à
     5,5 %, fourniture non comprise : l'oracle de B.17 les écrit en toutes
     lettres (il voit une perte dans la COMPOSITION), C.9 voit une perte dans
     le GABARIT. Ajouté À LA FIN : `CAS_A[0]` et `PAGES[0]` ne bougent pas. */
  cas('deux options, fourniture non comprise (relecture M1)', {
    lignes: [{}, { type: 'option', designation: 'Faïence murale', quantite_milliemes: 3000, unite: 'jour', prix_unitaire_centimes: 15000,
      taux_tva_centiemes: 1000, total_centimes: 45000, fourniture_non_comprise: true },
    { type: 'option', designation: 'Volet roulant', quantite_milliemes: 2000, unite: 'u', prix_unitaire_centimes: 22500,
      taux_tva_centiemes: 550, total_centimes: 45000, fourniture_non_comprise: true }],
    devis: { total_ttc_options_centimes: 158850 },
  }),
  /* LA RELECTURE DE M1 (CONTROLES-2, 02/12/2026). La plus longue désignation
     des pages que jugent C.5 et C.9 faisait 27 caractères : une troncature
     au-delà (une désignation, un titre de zone ou de pièce, une option, une
     réserve) passait `npm run verifier` (mesuré, à 400 et au-delà). Ici, des
     textes tapés au plafond de la base (2 000 caractères) sur chaque genre
     de ligne qui imprime un texte : C.5 et C.9 voient ce qui manquerait. */
  cas('des textes tapés de 2 000 caractères, le plafond de la base (relecture M1)', {
    lignes: [{ ...ZONE, designation: TEXTE_AU_PLAFOND('Zone') }, { ...PIECE, designation: TEXTE_AU_PLAFOND('Pièce') },
      { designation: TEXTE_AU_PLAFOND('Poste') },
      { type: 'option', designation: TEXTE_AU_PLAFOND('Option'), quantite_milliemes: 3000, unite: 'jour', prix_unitaire_centimes: 15000,
        taux_tva_centiemes: 1000, total_centimes: 45000 }, { ...RESERVE, designation: TEXTE_AU_PLAFOND('Réserve') }],
    devis: { total_ttc_options_centimes: 111375 },
  }),
  /* LES PALIERS DE « CLASSIQUE », CHACUN EMPLOYÉ PAR LA RÉFÉRENCE (M1 bis,
     second commit, critique K1) : voir « auPalier », plus haut. Au réel. */
  auPalier('Classique, au réel : la quantité au palier de 20 mm (« 99 999,999 u »)', 'reel',
    [{ designation: 'Fournitures à l’unité', unite: 'u', quantite_milliemes: 99999999, prix_unitaire_centimes: 100,
      taux_tva_centiemes: 2000, total_centimes: 10000000 }], [tvaBrute(2000, 10000000, 2000000)], totauxEcrits(10000000, 2000000, 12000000)),
  auPalier('Classique, au réel : la quantité au palier de 29 mm (« 99 999,999 forfaits »)', 'reel',
    [{ designation: 'Interventions au forfait', unite: 'forfait', quantite_milliemes: 99999999, prix_unitaire_centimes: 100,
      taux_tva_centiemes: 2000, total_centimes: 10000000 }], [tvaBrute(2000, 10000000, 2000000)], totauxEcrits(10000000, 2000000, 12000000)),
  auPalier('Classique, au réel : le prix et le total au palier de 24 mm (« 99 999,99 € HT »)', 'reel',
    [{ designation: 'Charpente', unite: 'u', quantite_milliemes: 1000, prix_unitaire_centimes: 9999999, taux_tva_centiemes: 2000,
      total_centimes: 9999999 }], [tvaBrute(2000, 9999999, 2000000)], totauxEcrits(9999999, 2000000, 11999999)),
  auPalier('Classique, au réel : le prix au palier de 26 mm (« 999 999,99 € HT »)', 'reel',
    [{ designation: 'Gros œuvre', unite: 'u', quantite_milliemes: 1000, prix_unitaire_centimes: 99999999, taux_tva_centiemes: 2000,
      total_centimes: 99999999 }], [tvaBrute(2000, 99999999, 20000000)], totauxEcrits(99999999, 20000000, 119999999)),
  auPalier('Classique, au réel : le prix et le total au palier de 30 mm (« 99 999 999,99 € HT », sans TVA)', 'reel',
    [{ designation: 'Ouvrage d’art', unite: 'u', quantite_milliemes: 1000, prix_unitaire_centimes: 9999999999, taux_tva_centiemes: 0,
      total_centimes: 9999999999 }], [tvaBrute(0, 9999999999, 0)], totauxEcrits(9999999999, 0, 9999999999)),
  auPalier('Classique, au réel : le total d’une option au palier de 34 mm (« 9 999 999,99 € HT, soit … € TTC »)', 'reel',
    [{ designation: 'Petite fourniture', unite: 'u', quantite_milliemes: 1000, prix_unitaire_centimes: 100, taux_tva_centiemes: 2000,
      total_centimes: 100 },
    { type: 'option', designation: 'Extension', unite: 'u', quantite_milliemes: 1000, prix_unitaire_centimes: 999999999,
      taux_tva_centiemes: 2000, total_centimes: 999999999 }], [tvaBrute(2000, 100, 20)], totauxEcrits(100, 20, 120, 1200000119)),
  /* …et en franchise (prix 30, total 30 et 34 n'y sont atteints par aucune
     valeur : PALIERS_HORS_DE_LA_FRANCHISE, plus bas). */
  auPalier('Classique, en franchise : la quantité au palier de 20 mm (« 99 999,999 u »)', 'franchise',
    [{ designation: 'Fournitures à l’unité', unite: 'u', quantite_milliemes: 99999999, prix_unitaire_centimes: 100,
      taux_tva_centiemes: 0, total_centimes: 10000000 }], [tvaBrute(0, 10000000, 0)], totauxEcrits(10000000, 0, 10000000)),
  auPalier('Classique, en franchise : la quantité au palier de 25 mm (« 9 999,99 forfaits »)', 'franchise',
    [{ designation: 'Interventions au forfait', unite: 'forfait', quantite_milliemes: 9999990, prix_unitaire_centimes: 100,
      taux_tva_centiemes: 0, total_centimes: 999999 }], [tvaBrute(0, 999999, 0)], totauxEcrits(999999, 0, 999999)),
  auPalier('Classique, en franchise : la quantité au palier de 29 mm (« 99 999,999 forfaits »)', 'franchise',
    [{ designation: 'Interventions au forfait', unite: 'forfait', quantite_milliemes: 99999999, prix_unitaire_centimes: 100,
      taux_tva_centiemes: 0, total_centimes: 10000000 }], [tvaBrute(0, 10000000, 0)], totauxEcrits(10000000, 0, 10000000)),
  auPalier('Classique, en franchise : le prix et le total au palier de 22 mm (« 999 999,99 € »)', 'franchise',
    [{ designation: 'Gros œuvre', unite: 'u', quantite_milliemes: 1000, prix_unitaire_centimes: 99999999, taux_tva_centiemes: 0,
      total_centimes: 99999999 }], [tvaBrute(0, 99999999, 0)], totauxEcrits(99999999, 0, 99999999)),
  auPalier('Classique, en franchise : le prix et le total au palier de 24 mm (« 9 999 999,99 € »)', 'franchise',
    [{ designation: 'Ouvrage d’art', unite: 'u', quantite_milliemes: 1000, prix_unitaire_centimes: 999999999, taux_tva_centiemes: 0,
      total_centimes: 999999999 }], [tvaBrute(0, 999999999, 0)], totauxEcrits(999999999, 0, 999999999)),
  auPalier('Classique, en franchise : le prix et le total au palier de 26 mm (« 99 999 999,99 € »)', 'franchise',
    [{ designation: 'Ouvrage d’art', unite: 'u', quantite_milliemes: 1000, prix_unitaire_centimes: 9999999999, taux_tva_centiemes: 0,
      total_centimes: 9999999999 }], [tvaBrute(0, 9999999999, 0)], totauxEcrits(9999999999, 0, 9999999999)),
  /* LES DEUX RÉGLAGES DE LA RÈGLE, CHACUN VU PAR LA RÉFÉRENCE (banc final de
     M1 bis, trous T3 et T8 ; C.11.8, « la référence voit chaque décision »).
     Retirer la MARGE (0,15 mm), ou la ramener à 0,05 mm : « 9 999,99 u »
     passe de 20 à 16 mm. Retirer la LIMITE de « une ligne d'abord » pour la
     quantité (25 mm) : « 125,75 m linéaires » passe de deux lignes dans
     16 mm à une ligne dans 29 mm. Joués comme des décisions (le gabarit ET
     le contrôle, VERSION_GABARIT montée, B.15 refigée), aucune page de la
     référence ne changeait. Valeurs choisies par C.11.8 (les formes qui
     changent) et écrites ici en toutes lettres. Au réel. */
  auPalier('Classique, au réel : la quantité au palier de 20 mm par la marge de 0,15 mm (« 9 999,99 u », 16 mm sans elle)', 'reel',
    [{ designation: 'Chevilles et fixations', unite: 'u', quantite_milliemes: 9999990, prix_unitaire_centimes: 100,
      taux_tva_centiemes: 2000, total_centimes: 999999 }], [tvaBrute(2000, 999999, 200000)], totauxEcrits(999999, 200000, 1199999)),
  auPalier('Classique, au réel : la quantité sur deux lignes dans 16 mm par la limite de 25 mm (« 125,75 m linéaires », 29 mm sans elle)',
    'reel', [{ designation: 'Plinthes en chêne', unite: 'm', quantite_milliemes: 125750, prix_unitaire_centimes: 1200,
      taux_tva_centiemes: 2000, total_centimes: 150900 }], [tvaBrute(2000, 150900, 30180)], totauxEcrits(150900, 30180, 181080)),
  /* LES CAS AVEC LOGO (M2, étape 2a ; cahier §7.2), À LA FIN : un cas
     ajouté ne déplace aucun cas ancien. Leurs octets sont FIGÉS en
     littéraux (`scripts/donnees/logos-essai.mjs`). Le TYPE vient des
     octets, jamais de l'extension du chemin (le quatrième). Joués par
     TOUTES les sections C, dans les trois présentations. */
  avecLogo('M2 : un logo PNG opaque', EM_LOGO_PNG, { chemin: CHEMIN_PNG, base64: LOGOS.PNG_OPAQUE }),
  avecLogo('M2 : un logo PNG transparent (RGBA)', EM_LOGO_PNG, { chemin: CHEMIN_PNG, base64: LOGOS.PNG_TRANSPARENT }),
  avecLogo('M2 : un logo JPEG', EM_LOGO_JPG, { chemin: CHEMIN_JPG, base64: LOGOS.JPEG }),
  avecLogo('M2 : un logo PNG rangé sous un chemin .jpg (le type vient des octets)', EM_LOGO_JPG,
    { chemin: CHEMIN_JPG, base64: LOGOS.PNG_PALETTE }),
  /* …un logo à palette sur un devis long et un client « pour son
     entreprise » (la page sans droit de rétractation), en franchise. */
  avecLogo('M2 : un logo PNG à palette, en franchise, pour un client « pour son entreprise »',
    Object.freeze({ ...EM_LOGO_PNG, regime_tva: 'franchise' }), { chemin: CHEMIN_PNG, base64: LOGOS.PNG_PALETTE }, {
      devis: { pour_qui: 'professionnel', total_tva_centimes: 0, total_ttc_centimes: 56250, total_ttc_options_centimes: 56250 },
      lignes: [sansTaux({})], tva: [tvaBrute(0, 56250, 0)],
    }),
  /* LES CAS SANS LOGO QUI EN AVAIENT UN (cahier §3.6) : la fiche porte un
     `logo_chemin`, et la page n'a pas de logo — leur page doit être ÉGALE,
     au caractère près, à celle du même devis sans `logo_chemin` (C.13). */
  avecLogo('M2 : le logo n’a pas pu être lu (téléchargement)', EM_LOGO_PNG, { chemin: CHEMIN_PNG, echec: 'telechargement' }),
  avecLogo('M2 : un logo SVG (signature refusée)', EM_LOGO_PNG, { chemin: CHEMIN_PNG, base64: LOGOS.SVG }),
  avecLogo('M2 : un logo de 5 000 × 100 pixels (au-delà de 4 000 de côté)', EM_LOGO_PNG, { chemin: CHEMIN_PNG, base64: LOGOS.PNG_TROP_LARGE }),
  avecLogo('M2 : un logo JPEG arithmétique (en-tête illisible)', EM_LOGO_JPG, { chemin: CHEMIN_JPG, base64: LOGOS.JPEG_ARITHMETIQUE }),
];

/* LE RÉSULTAT D'UN CAS : l'instantané (ou ce qui a été levé), et le
   document quand il y a un aperçu. */
function resultat(c) {
  let r;
  try {
    r = instantaneDuDevis(c.entrees);
  } catch (e) {
    return { leve: String(e && e.message) };
  }
  if (!r.ok) return { refus: r };
  let document = null;
  try {
    document = documentDuDevis(r.instantane, { logo: logoDu(c) });
  } catch (e) {
    return { instantane: r.instantane, documentLeve: String(e && e.message) };
  }
  return { instantane: r.instantane, document };
}

/* Les entrées de `jourAParis` sur les bords (A.6) — et ce qu'il doit rendre,
   écrit ici. Le changement d'heure d'été : dernier dimanche de mars à
   01:00 UTC ; d'hiver : dernier dimanche d'octobre à 01:00 UTC. */
const BORDS_DE_JOUR = [
  ['2026-11-26T22:59:59.999Z', '2026-11-26'], ['2026-11-26T23:00:00Z', '2026-11-27'],
  ['2026-07-14T21:59:59Z', '2026-07-14'], ['2026-07-14T22:00:00Z', '2026-07-15'],
  ['2026-03-28T22:59:59Z', '2026-03-28'], ['2026-03-28T23:00:00Z', '2026-03-29'],
  ['2026-03-29T00:59:59Z', '2026-03-29'], ['2026-03-29T01:00:00Z', '2026-03-29'],
  ['2026-03-29T21:59:59Z', '2026-03-29'], ['2026-03-29T22:00:00Z', '2026-03-30'],
  ['2026-10-24T21:59:59Z', '2026-10-24'], ['2026-10-24T22:00:00Z', '2026-10-25'],
  ['2026-10-25T00:59:59Z', '2026-10-25'], ['2026-10-25T01:00:00Z', '2026-10-25'],
  ['2026-10-25T22:59:59Z', '2026-10-25'], ['2026-10-25T23:00:00Z', '2026-10-26'],
  ['2026-12-31T23:00:00Z', '2027-01-01'], ['2026-11-26T23:30:00+02:00', '2026-11-26'],
  ['2026-11-09T10:00:00.123456+00:00', '2026-11-09'], ['2026-09-02', '2026-09-02'],
  ['2026-02-31', null], ['2026-09-02T10:00:00', null], ['n’importe quoi', null],
  [Date.UTC(2026, 10, 26, 23, 0), '2026-11-27'], [new Date(Date.UTC(2026, 5, 1, 21, 59)), '2026-06-01'],
];

/* CE QUE LE SOUS-PROCESSUS REND (A.6) : tous les cas A, et les bords de
   jour. Le même calcul est fait ici, dans le processus du contrôle. */
/* Un gabarit qui LÈVE sur un cas (un logo faux, depuis M2) ne fait pas
   tomber le contrôle entier ici, avant toute section : la page vaut alors
   « LÈVE : … », et ce sont les sections qui jugent les pages (B.15, C.3,
   C.13…) qui le nomment (trouvé au banc de l'étape 2a, S30 et S32 : le
   contrôle s'arrêtait sur une pile, sans nommer aucune vérification). */
const pageOuLevee = (document) => {
  try { return devisHtml(document, POLICES_ESSAI); } catch (e) { return `LÈVE : ${e && e.message}`; }
};
/* LES CAS DE LA PARITÉ DE L'INSTANTANÉ (2c-3a, commit 2, cahier §5.3) :
   `supabase/cas-instantane.json`, engendré par la VRAIE fonction de la base
   (`scripts/generer-cas-instantane.mjs`). Lu ICI, avant `deterministe` : A.6
   fait entrer les faits du miroir sur ces cas dans ce qu'il compare entre
   ses trois fuseaux et ses deux horloges fausses (PT-15) ; la section J les
   juge. Un fichier illisible rend une liste vide, que J.1 fait rougir. */
let ERREUR_CAS_INSTANTANE = '';
const LES_CAS_INSTANTANE = (() => {
  try {
    const f = JSON.parse(lire('supabase/cas-instantane.json'));
    return Array.isArray(f && f.cas) ? f.cas : [];
  } catch (e) {
    ERREUR_CAS_INSTANTANE = String(e && e.message);
    return [];
  }
})();
/* LES ENTRÉES DU MIROIR, à partir des LECTURES d'un cas (aux noms de la
   base) : les conversions qu'`api.js` applique aujourd'hui — `rowToDevis`,
   `ligneDepuisBase`, `totauxDepuisBase`, `clientDepuisBase`. */
function entreesDuMiroir(c) {
  const L = c.lectures;
  const data = { ...L.devis, devis_tva: L.devis_tva };
  return {
    devisLu: { devis: rowToDevis(data), lignes: L.lignes.map(ligneDepuisBase), ventilation: totauxDepuisBase(data).ventilation },
    entreprise: L.entreprise,
    emetteur: L.emetteur,
    assurances: L.assurances,
    tarifs: L.tarifs,
    preuveTva: L.preuve_tva,
    lieux: L.lieux,
    labels: L.labels,
    sousTraitants: L.sous_traitants,
    client: L.client ? clientDepuisBase(L.client) : null,
  };
}
const faitsDuMiroir = (c) => {
  try { return faitsDuDevis({ ...entreesDuMiroir(c), maintenant: c.maintenant }); } catch (e) { return { leve: String(e && e.message) }; }
};
const deterministe = () => ({
  cas: CAS_A.map((c) => {
    const r = resultat(c);
    return { nom: c.nom, ...r, html: r.document ? pageOuLevee(r.document) : null };
  }),
  jours: BORDS_DE_JOUR.map(([e]) => jourAParis(e)),
  /* 2c-3a (A.6 étendue, PT-15) : les faits du miroir sur les cas de la
     parité — le jour aux dix bords de Paris compris. */
  instantane: LES_CAS_INSTANTANE.map((c) => ({ n: c.n, r: faitsDuMiroir(c) })),
});

/* Le sous-processus écrit dans un FICHIER (`--sortie <chemin>`) : écrite sur
   la sortie standard, une grande réponse est coupée par `process.exit`
   avant d'être lue (mesuré : le parent recevait une sortie vide). */
if (SOUS_PROCESSUS) {
  writeFileSync(process.argv[process.argv.indexOf('--sortie') + 1], JSON.stringify({
    resultat: trier(deterministe()),
    /* Ce que le sous-processus a VU : sans cela, un fuseau ou une horloge
       ignorés passeraient pour un déterminisme prouvé. */
    vu: { maintenant: Date.now(), decalage: new Date(Date.UTC(2026, 10, 26, 12)).getTimezoneOffset() },
  }));
  process.exit(0);
}

/* `--montrer <numéro>` : le document d'un cas A, pour le relire à l'œil. */
if (process.argv.includes('--montrer')) {
  const n = Number(process.argv[process.argv.indexOf('--montrer') + 1]);
  const c = CAS_A[n];
  console.log(c ? `${c.nom}\n${JSON.stringify(resultat(c), null, 1)}` : `Aucun cas ${n} (0 à ${CAS_A.length - 1}).`);
  process.exit(0);
}

/* ================================================================== */
/*  A. L'INSTANTANÉ                                                     */
/* ================================================================== */

const RESULTATS_A = CAS_A.map((c) => ({ c, r: resultat(c) }));
const FICHIER = JSON.parse(lire('supabase/champs-instantane.json'));
const CHEMINS_DU_FICHIER = (FICHIER.champs || []).map((x) => x.chemin);

section('A.0 Les cas eux-mêmes');
{
  const leves = RESULTATS_A.filter(({ r }) => r.leve || r.documentLeve).map(({ c, r }) => `${c.nom} : ${r.leve || r.documentLeve}`);
  verifier(`A.0 les ${CAS_A.length} cas se composent sans lever (sauf les refus attendus)`, leves.length === 0, leves.join(' | '));
  verifier('A.0 une trentaine de cas au moins (§8.1)', CAS_A.length >= 30, String(CAS_A.length));
}

section('A.1 Les clés de l’instantané = supabase/champs-instantane.json, dans les deux sens');
{
  const vus = new Set();
  const horsListe = [];
  /* Une table vide (`null`) ne produit que son propre chemin : il est permis
     seulement si le fichier a des champs SOUS lui. */
  const estUneTable = (p) => CHEMINS_DU_FICHIER.some((f) => f.startsWith(`${p}.`) || f.startsWith(`${p}[].`));
  for (const { c, r } of RESULTATS_A) {
    if (!r.instantane) continue;
    for (const p of cheminsDeLInstantane(r.instantane)) {
      if (CHEMINS_DU_FICHIER.includes(p)) vus.add(p);
      else if (!estUneTable(p)) horsListe.push(`${c.nom} : ${p}`);
    }
  }
  verifier('A.1 aucune clé produite hors de la liste fermée', horsListe.length === 0, horsListe.slice(0, 12).join(' | '));
  const jamaisVus = CHEMINS_DU_FICHIER.filter((p) => !vus.has(p));
  verifier('A.1 chaque champ de la liste est produit par au moins un cas', jamaisVus.length === 0, jamaisVus.join(', '));
  const doublons = CHEMINS_DU_FICHIER.filter((p, i) => CHEMINS_DU_FICHIER.indexOf(p) !== i);
  verifier('A.1 chaque champ une seule fois dans la liste', doublons.length === 0, doublons.join(', '));
  const champsIncomplets = (FICHIER.champs || []).filter((x) => !x.chemin || !x.type || !x.source || !x.imprime
    || !['en_place', 'copie', 'pose', 'aucun'].includes(x.en2c3));
  verifier('A.1 chaque champ dit son type, sa source, ce qu’il imprime et ce qu’en fera 2c-3', champsIncomplets.length === 0,
    champsIncomplets.map((x) => x.chemin).join(', '));
  /* 2c-2 (cahier §3.16) : LE COMPTE, en dur — 110 chemins en 2c-1, 146 avec
     l'instantané 2 (14 colonnes du devis, 21 chemins des trois listes, 1 de
     la preuve de TVA). Un chemin ajouté ou retiré se décide, et se dit ici. */
  /* M2 (étape 2a, cahier §7.2) : 148 — les deux colonnes de « Mon
     entreprise » que M2 ajoute (`presentation_devis`, `logo_chemin`), et
     AUCUN chemin `logo.*` : les octets du logo ne sont pas une entrée de
     l'instantané (§3.4), la base ne sait pas les lire. */
  verifier('A.1 la liste compte 148 chemins (110 en 2c-1, + 14 du devis, + 21 des trois listes, + 1 de la preuve de TVA, '
    + '+ 2 de « Mon entreprise » en M2)', CHEMINS_DU_FICHIER.length === 148, String(CHEMINS_DU_FICHIER.length));
  const deM2 = ['emetteur.presentation_devis', 'emetteur.logo_chemin'];
  const champsM2 = deM2.map((c) => (FICHIER.champs || []).find((x) => x.chemin === c));
  verifier('A.1 M2 : emetteur.presentation_devis et emetteur.logo_chemin sont dans la liste, après emetteur.reclamations_texte, leur source '
    + 'nomme « emetteur.… », aucun ne s’imprime (« non (…) »), 2c-3 les COPIE ; et aucun chemin « logo » ou « logo.* »',
  champsM2.every((x) => x && x.source.endsWith(` ; ${x.chemin}`) && /^non \(/.test(x.imprime) && x.en2c3 === 'copie')
    && egal(CHEMINS_DU_FICHIER.slice(CHEMINS_DU_FICHIER.indexOf('emetteur.reclamations_texte') + 1,
      CHEMINS_DU_FICHIER.indexOf('emetteur.reclamations_texte') + 3), deM2)
    && !CHEMINS_DU_FICHIER.some((x) => /^logo($|[.[])/.test(x) || /\.logo($|[.[])/.test(x)),
  JSON.stringify(champsM2));
  /* « imprime » est d'une forme FERMÉE (critique CT11) : « oui », « non »,
     « oui (…) » ou « non (…) » — le poison inverse de C.2 lit le premier
     mot ; une prose libre ne dirait plus si le champ s'imprime. */
  const imprimeLibre = (FICHIER.champs || []).filter((x) => !/^(oui|non)( \(.+\))?$/s.test(String(x.imprime))
    || (/^(oui|non) \(/.test(x.imprime) && (x.imprime.match(/\(/g) || []).length !== (x.imprime.match(/\)/g) || []).length));
  verifier('A.1 « imprime » : « oui », « non », « oui (…) » ou « non (…) », rien d’autre (CT11)', imprimeLibre.length === 0,
    imprimeLibre.map((x) => `${x.chemin} : ${x.imprime}`).slice(0, 6).join(' | '));
  /* La « source » nomme la LECTURE du téléphone ET la COLONNE de la base
     (critique BA15) : « … ; table.colonne », la table d'après le chemin, la
     colonne = la feuille du chemin. Les champs calculés (sans colonne) sont
     une liste fermée. */
  const TABLES_DE_LA_BASE = [['devis.ventilation[].', 'devis_tva'], ['devis.', 'devis'], ['lignes[].', 'devis_lignes'],
    ['entreprise.', 'entreprise_registre'], ['emetteur.', 'emetteur'], ['assurances[].', 'emetteur_assurances'], ['tarifs.', 'tarifs_pro'],
    ['preuve_tva.', 'preuves_tva'], ['client.', 'clients'], ['lieux[].', 'emetteur_lieux_depot'], ['labels[].', 'emetteur_labels'],
    ['sous_traitants[].', 'emetteur_sous_traitants']];
  const SANS_COLONNE = ['version', 'devis.pour_qui_valable', 'jour', 'annee', 'statut', 'mode', 'versions.composition', 'versions.gabarit'];
  const sourcesFausses = (FICHIER.champs || []).filter((x) => {
    if (SANS_COLONNE.includes(x.chemin)) return / ; [a-z_]+\.[a-z_]+$/.test(x.source) && x.chemin !== 'devis.pour_qui_valable';
    const t = TABLES_DE_LA_BASE.find(([pre]) => x.chemin.startsWith(pre));
    return !t || !String(x.source).endsWith(` ; ${t[1]}.${x.chemin.slice(t[0].length)}`) || !/^api\.[a-zA-Z]+\(/.test(x.source);
  });
  verifier('A.1 chaque « source » nomme la lecture du téléphone (« api.… ») ET la colonne de la base (« ; table.colonne », BA15)',
    sourcesFausses.length === 0, sourcesFausses.map((x) => `${x.chemin} : ${x.source}`).slice(0, 6).join(' | '));
  /* Les colonnes de la fonction sont celles du fichier, table par table. */
  const duFichier = (table) => CHEMINS_DU_FICHIER.filter((p) => p.startsWith(`${table}.`) && !p.slice(table.length + 1).includes('.')
    && !p.includes('[]')).map((p) => p.slice(table.length + 1));
  const ecarts = ['entreprise', 'emetteur', 'tarifs', 'preuve_tva', 'client'].filter((t) => !egal(duFichier(t), COLONNES_DE_L_INSTANTANE[t]));
  const devisDuFichier = duFichier('devis').filter((c) => c !== 'pour_qui_valable');
  if (!egal(devisDuFichier, COLONNES_DE_L_INSTANTANE.devis)) ecarts.push('devis');
  const sousListe = (prefixe) => CHEMINS_DU_FICHIER.filter((p) => p.startsWith(prefixe)).map((p) => p.slice(prefixe.length));
  if (!egal(sousListe('lignes[].'), COLONNES_DE_L_INSTANTANE.lignes)) ecarts.push('lignes');
  if (!egal(sousListe('assurances[].'), COLONNES_DE_L_INSTANTANE.assurances)) ecarts.push('assurances');
  if (!egal(sousListe('devis.ventilation[].'), COLONNES_DE_L_INSTANTANE.ventilation)) ecarts.push('ventilation');
  /* 2c-2 : les trois listes de « Mon entreprise », en dur. */
  for (const t of ['lieux', 'labels', 'sous_traitants']) if (!egal(sousListe(`${t}[].`), COLONNES_DE_L_INSTANTANE[t])) ecarts.push(t);
  if (!egal(Object.keys(COLONNES_DE_L_INSTANTANE), ['devis', 'ventilation', 'lignes', 'client', 'entreprise', 'emetteur', 'assurances',
    'tarifs', 'preuve_tva', 'lieux', 'labels', 'sous_traitants'])) ecarts.push('les tables de COLONNES_DE_L_INSTANTANE');
  verifier('A.1 les colonnes d’instantane-devis.js = celles du fichier, table par table et dans l’ordre', ecarts.length === 0, ecarts.join(', '));
}

section('A.2 Le téléphone, l’e-mail et les notes du client n’entrent jamais');
{
  const fautes = [];
  const temoins = [CLIENT_BRUT.telephone, CLIENT_BRUT.email, CLIENT_BRUT.notes, 'NOTE-TÉMOIN'];
  for (const { c, r } of RESULTATS_A) {
    if (!r.instantane) continue;
    const cl = r.instantane.client;
    if (cl && ['telephone', 'email', 'notes', 'archive', 'pro_id', 'proId', 'id', 'created_at', 'creeLe', 'modifie_le', 'modifieLe']
      .some((k) => Object.prototype.hasOwnProperty.call(cl, k))) fautes.push(`${c.nom} : une clé interdite dans client`);
    const tout = JSON.stringify(r);
    temoins.forEach((t) => { if (tout.includes(t)) fautes.push(`${c.nom} : « ${t} » se retrouve dans la sortie`); });
  }
  /* M2 (étape 2a, cahier §7.2) : « ni le chemin du logo ni son base64 ne
     sortent comme texte » se juge APRÈS le gabarit (il lit les pages) — en
     tête de la section C.13. */
  const fichePleine = clientDepuisBase(CLIENT_BRUT);
  verifier('A.2 la fiche passée PORTE bien les trois champs (sinon le contrôle ne prouve rien)',
    fichePleine.telephone && fichePleine.email && fichePleine.notes, JSON.stringify(fichePleine));
  verifier('A.2 ni dans l’instantané, ni dans le document, sur tous les cas', fautes.length === 0, fautes.slice(0, 8).join(' | '));
}

section('A.3 La réponse « à quel titre » valable, en littéraux');
{
  const fautes = [];
  let jugés = 0;
  for (const { c, r } of RESULTATS_A) {
    if (!Object.prototype.hasOwnProperty.call(c.attendu, 'valable')) continue;
    jugés += 1;
    const vu = r.instantane ? r.instantane.devis.pour_qui_valable : '(pas d’instantané)';
    if (vu !== c.attendu.valable) fautes.push(`${c.nom} : ${JSON.stringify(vu)} au lieu de ${JSON.stringify(c.attendu.valable)}`);
  }
  verifier(`A.3 ${jugés} cas : les quatre réponses, le vide, la réponse pour un AUTRE client, le client absent`,
    fautes.length === 0 && jugés >= 10, fautes.join(' | ') || String(jugés));
}

section('A.4 Les refus et ce qui lève');
{
  const fautes = [];
  for (const { c, r } of RESULTATS_A) {
    if (c.attendu.refus) {
      if (!r.refus || r.refus.raison !== 'regime_contradictoire' || r.refus.phrase !== c.attendu.refus) {
        fautes.push(`${c.nom} : ${JSON.stringify(r.refus || 'pas de refus')}`);
      }
    } else if (r.refus) fautes.push(`${c.nom} : refus inattendu ${JSON.stringify(r.refus)}`);
  }
  verifier('A.4 les deux cas de D13 refusent, avec la phrase écrite ici en toutes lettres ; aucun autre ne refuse', fautes.length === 0,
    fautes.join(' | '));
  /* 2c-2 (cahier §3.16, D17, S50) avait posé un refus, `liste_non_lue` :
     une liste de « Mon entreprise » dont le devis avait besoin, qu'il
     cherchait, et que la lecture n'avait pas rendue (`null`), arrêtait
     l'aperçu. RÉÉCRIT À L'ÉTAPE 0 DE 2c-3b (cahier §2.3, ECR-8), EN LE
     DISANT : ce refus ne pouvait plus arriver, et il est RETIRÉ. La BASE
     rend toujours ses trois listes (`[]` quand il n'y a rien), la
     démonstration passe `[]` (`api.js`, la lecture de démonstration de
     l'instantané), les exemples d'Opus Dev passent les leurs. Ce qui reste
     vrai, et qui est gardé ici : une liste `null` reste `null` dans
     l'instantané (jamais `[]`, qui dirait « aucun ») — seule la comparaison
     d'Opus Dev peut en recevoir une, et la dit comme un chemin qui diffère ;
     aucune raison `liste_non_lue` n'est plus rendue ; le régime
     contradictoire passe toujours en premier ; et la démonstration passe
     bien des listes (`Array.isArray(me.…) ? me.… : []`, les trois). */
  {
    const riche = CAS_A.find((x) => x.nom === 'ce que le devis choisit dans « Mon entreprise » (2c-2)');
    const pro = CAS_A.find((x) => x.nom === 'ce que le devis choisit, client pour son entreprise (2c-2)');
    const essais = [
      ['lieux non lus, le devis en choisit', { ...riche.entrees, lieux: null }, ['lieux']],
      ['signes non lus, des travaux cochés, à titre privé', { ...riche.entrees, labels: null }, ['labels']],
      ['sous-traitants non lus, « Oui » et nommés, à titre privé', { ...riche.entrees, sousTraitants: null }, ['sous_traitants']],
      ['les trois non lues', { ...riche.entrees, lieux: null, labels: null, sousTraitants: null }, ['lieux', 'labels', 'sous_traitants']],
      ['signes et sous-traitants non lus, client pour son entreprise', { ...pro.entrees, labels: null, sousTraitants: null },
        ['labels', 'sous_traitants']],
      ['lieux non lus, client pour son entreprise', { ...pro.entrees, lieux: null }, ['lieux']],
    ];
    const ecartsListes = [];
    for (const [nom, entrees, nulles] of essais) {
      const r = instantaneDuDevis(entrees);
      if (!r.ok) ecartsListes.push(`${nom} : refusé (${r.raison}${r.liste ? `:${r.liste}` : ''})`);
      else {
        const pasNulles = nulles.filter((k) => r.instantane[k] !== null);
        if (pasNulles.length) ecartsListes.push(`${nom} : ${pasNulles.join(', ')} n’est plus null (${JSON.stringify(pasNulles.map((k) => r.instantane[k]))})`);
      }
    }
    const regimeAvant = instantaneDuDevis({ ...riche.entrees, lieux: null, emetteur: { ...EM, regime_tva: null } });
    if (!(regimeAvant.ok === false && regimeAvant.raison === 'regime_contradictoire')) {
      ecartsListes.push(`le régime contradictoire : ${JSON.stringify(regimeAvant).slice(0, 120)}`);
    }
    const codeDe = (f) => sansCommentaires(lire(f));
    const encore = ['src/lib/instantane-devis.js', 'src/lib/etapes-apercu.js', 'src/lib/composition-apercu.js']
      .filter((f) => codeDe(f).includes('liste_non_lue'));
    const phrasesRestees = Object.keys(PHRASES_DE_LA_SEANCE).filter((k) => /NonLus$/.test(k));
    const demo = codeDe('src/lib/api.js');
    const demoListes = ['lieux', 'labels', 'sousTraitants'].filter((k) => !demo.includes(`${k}: Array.isArray(me.${k}) ? me.${k} : [],`));
    verifier(`A.4 ECR-8 (étape 0 de 2c-3b) : le refus « liste_non_lue » est RETIRÉ — une liste non lue n’arrête plus l’instantané, `
      + `et y reste \`null\` (jamais \`[]\`, qui dirait « aucun ») (${essais.length} cas) ; le régime contradictoire passe toujours `
      + 'en premier ; « liste_non_lue » n’est plus dans le code de l’instantané, de la séance ni de la composition ; les trois phrases '
      + '« …NonLus » sont parties ; et la démonstration passe bien des listes',
    ecartsListes.length === 0 && encore.length === 0 && phrasesRestees.length === 0 && demoListes.length === 0,
    `${ecartsListes.join(' | ') || '—'} ; encore dans : ${encore.join(', ') || '—'} ; phrases restées : ${phrasesRestees.join(', ') || '—'} ; `
      + `listes de la démonstration sans repli : ${demoListes.join(', ') || '—'}`);
  }
  const zero = RESULTATS_A.find(({ c }) => c.nom.startsWith('réel, une ligne à 0'));
  verifier('A.4 au régime réel, une ligne à 0 N’EST PAS un refus (C-m1)', !!(zero && zero.r.document), JSON.stringify(zero && zero.r.refus));
  const base = CAS_A[0].entrees;
  const absent = [instantaneDuDevis({ ...base, devisLu: null }), instantaneDuDevis({ ...base, devisLu: { devis: null, lignes: [] } })];
  verifier('A.4 un devis absent → { ok: false, raison: « devis_absent » }',
    absent.every((x) => egal(x, { ok: false, raison: 'devis_absent' })), JSON.stringify(absent));
  const leve = (nom, entrees) => {
    try { instantaneDuDevis(entrees); return `${nom} : n’a pas levé`; } catch (e) { return null; }
  };
  const sansCle = (cle) => { const x = { ...base }; delete x[cle]; return x; };
  const nonLeves = [
    leve('mode « remis »', { ...base, mode: 'remis' }),
    leve('mode absent', sansCle('mode')),
    leve('mode undefined', { ...base, mode: undefined }),
    leve('maintenant absent', sansCle('maintenant')),
    leve('maintenant null', { ...base, maintenant: null }),
    leve('maintenant en chaîne', { ...base, maintenant: '2026-11-26T10:00:00Z' }),
    leve('maintenant illisible', { ...base, maintenant: new Date('pas une date') }),
    leve('statut inconnu', { ...base, statut: 'essais' }),
    leve('client oublié', sansCle('client')),
    leve('entreprise oubliée', sansCle('entreprise')),
    /* 2c-2 : les trois listes sont des entrées OBLIGATOIRES — une liste
       oubliée par un appelant ne doit pas passer pour une liste lue et vide. */
    leve('lieux oubliés', sansCle('lieux')),
    leve('signes de qualité oubliés', sansCle('labels')),
    leve('sous-traitants oubliés', sansCle('sousTraitants')),
    leve('lieux undefined', { ...base, lieux: undefined }),
    leve('fiche d’un autre client', { ...base, client: clientDepuisBase({ ...CLIENT_BRUT, id: 'cli-autre' }) }),
  ].filter(Boolean);
  verifier('A.4 lèvent : un mode hors liste ou absent, un « maintenant » absent ou illisible, un statut inconnu, une clé oubliée '
    + '(les trois listes de 2c-2 comprises), la fiche d’un autre client', nonLeves.length === 0, nonLeves.join(' | '));
  verifier('A.4 les listes fermées des modes et des statuts', egal(MODES, ['apercu', 'exemple'])
    && egal(STATUTS_EDITEUR, ['essai', 'particulier', 'micro', 'societe']), JSON.stringify([MODES, STATUTS_EDITEUR]));
  const casse = instantaneDuDevis({ ...base, client: clientDepuisBase({ ...CLIENT_BRUT, id: 'CLI-1' }) });
  verifier('A.4 la fiche se reconnaît sans la casse (deux uuid)', casse.ok === true, JSON.stringify(casse).slice(0, 200));
}

section('A.5 La parité avec la base (K10) : lignes brutes → conversions de l’application → instantané');
{
  /* Les colonnes, LUES DANS LE FICHIER : c'est la liste qui fait foi. */
  const cols = (prefixe) => CHEMINS_DU_FICHIER.filter((p) => p.startsWith(prefixe) && !p.slice(prefixe.length).includes('.')
    && !p.slice(prefixe.length).includes('[]')).map((p) => p.slice(prefixe.length));
  const projeter = (ligne, colonnes) => Object.fromEntries(colonnes.map((k) => [k, ligne && ligne[k] !== undefined ? ligne[k] : null]));
  const parOrdre = (a, b) => (a.ordre - b.ordre) || (a.id < b.id ? -1 : 1);
  const fautes = [];
  for (const { c, r } of RESULTATS_A) {
    if (!r.instantane || c.entrees.devisLu === null) continue;
    const i = r.instantane;
    const b = c.brut;
    const devisCols = cols('devis.').filter((k) => k !== 'pour_qui_valable');
    const { ventilation, pour_qui_valable: _v, ...devisVu } = i.devis;
    if (!egal(devisVu, projeter(b.devis, devisCols))) fautes.push(`${c.nom} : devis`);
    const tva = b.tva.filter((t) => t.nb_lignes > 0).sort((x, y) => y.taux_tva_centiemes - x.taux_tva_centiemes);
    if (!egal(ventilation, tva.map((t) => projeter(t, cols('devis.ventilation[].'))))) fautes.push(`${c.nom} : ventilation`);
    if (!egal(i.lignes, [...b.lignes].sort(parOrdre).map((l) => projeter(l, cols('lignes[].'))))) fautes.push(`${c.nom} : lignes`);
    const clientAttendu = b.client && b.devis.client_id ? projeter(b.client, cols('client.')) : null;
    if (!egal(i.client, clientAttendu)) fautes.push(`${c.nom} : client`);
    const e = c.entrees;
    const ent = e.entreprise ? { ...projeter(e.entreprise, cols('entreprise.')), maj_insee: jourAParis(e.entreprise.maj_insee),
      verifie_le: jourAParis(e.entreprise.verifie_le) } : null;
    if (!egal(i.entreprise, ent)) fautes.push(`${c.nom} : entreprise`);
    if (!egal(i.emetteur, e.emetteur ? projeter(e.emetteur, cols('emetteur.')) : null)) fautes.push(`${c.nom} : emetteur`);
    if (!egal(i.tarifs, e.tarifs ? projeter(e.tarifs, cols('tarifs.')) : null)) fautes.push(`${c.nom} : tarifs`);
    if (!egal(i.preuve_tva, e.preuveTva ? projeter(e.preuveTva, cols('preuve_tva.')) : null)) fautes.push(`${c.nom} : preuve_tva`);
    const ass = assurancesDansLOrdre(e.assurances || []).map((a) => projeter(a, cols('assurances[].')));
    if (!egal(i.assurances, ass)) fautes.push(`${c.nom} : assurances`);
    /* 2c-2 (cahier §3.16, BA7, S73) : LES TROIS LISTES, filtrées par le
       devis — un oracle écrit ICI, à part des règles de `devis.js` : les
       identifiants du devis, distincts, dans SON ordre, qui désignent une
       ligne de la même entreprise ; les signes dont une catégorie est un
       travail coché, rangés par `created_at` puis `id` ; aucun lieu sous
       « Non » aux déchets, aucun sous-traitant hors « Oui ». */
    const dv = b.devis;
    const memePro = (x) => x.pro_id == null || String(x.pro_id) === String(dv.pro_id);
    const parIds = (ids, liste) => [...new Set((ids || []).filter((x) => x != null))]
      .map((id) => (liste || []).find((x) => x.id === id && memePro(x))).filter(Boolean);
    const coches = Array.isArray(dv.energie_travaux) && !dv.energie_travaux.includes('aucun') ? dv.energie_travaux : [];
    const triCree = (x, y) => (String(x.created_at) < String(y.created_at) ? -1 : (String(x.created_at) > String(y.created_at) ? 1
      : (String(x.id) < String(y.id) ? -1 : (String(x.id) > String(y.id) ? 1 : 0))));
    const attendues = {
      lieux: dv.dechets_concerne === false ? [] : parIds(dv.dechets_lieux, e.lieux),
      labels: (e.labels || []).filter((x) => memePro(x) && (x.categories || []).some((k) => coches.includes(k))).sort(triCree),
      sous_traitants: dv.energie_sous_traitance === true ? parIds(dv.energie_sous_traitants, e.sousTraitants) : [],
    };
    for (const t of ['lieux', 'labels', 'sous_traitants']) {
      if (!egal(i[t], attendues[t].map((x) => projeter(x, cols(`${t}[].`))))) fautes.push(`${c.nom} : ${t}`);
    }
    /* …et, pour les cas qui le disent, les identifiants en toutes lettres. */
    for (const [cle, t] of [['lieux', 'lieux'], ['labels', 'labels'], ['sousTraitants', 'sous_traitants']]) {
      if (c.attendu[cle] && !egal((i[t] || []).map((x) => x.id), c.attendu[cle])) {
        fautes.push(`${c.nom} : ${t} ${JSON.stringify((i[t] || []).map((x) => x.id))} au lieu de ${JSON.stringify(c.attendu[cle])}`);
      }
    }
    const garde = ['lieux', 'labels', 'sous_traitants'].flatMap((t) => (i[t] || []).flatMap((x) => Object.keys(x)))
      .filter((k) => k === 'pro_id' || k === 'created_at' || k === 'proId');
    if (garde.length) fautes.push(`${c.nom} : une liste garde ${[...new Set(garde)].join(', ')}`);
  }
  verifier('A.5 chaque cas : l’instantané = les lignes brutes projetées sur le fichier — les trois listes de 2c-2 FILTRÉES par le devis '
    + '(son ordre, sans doublon, sans orphelin, sans la ligne d’une autre entreprise ; les signes par created_at puis id), sans pro_id '
    + 'ni created_at', fautes.length === 0, fautes.slice(0, 10).join(' | '));
  /* M2 (étape 2a, cahier §7.2) : la parité APPREND les deux colonnes de
     « Mon entreprise » — elles viennent du fichier, donc de `projeter` ;
     ici, la preuve qu'elles passent VRAIMENT : un cas les porte remplies
     (le chemin du logo), les autres vides. */
  const lc = RESULTATS_A.filter(({ r }) => r.instantane && r.instantane.emetteur).map(({ c, r }) => [c, r.instantane.emetteur]);
  verifier('A.5 M2 : emetteur.presentation_devis et emetteur.logo_chemin passent la parité — vides sur les cas sans logo, le chemin de '
    + 'la fiche sur les cas avec logo (jamais déduit des octets)',
  lc.length > 0 && lc.every(([, em]) => 'presentation_devis' in em && 'logo_chemin' in em)
    && lc.filter(([c]) => logoDu(c) !== null).every(([c, em]) => em.logo_chemin === c.entrees.emetteur.logo_chemin
      && em.logo_chemin === logoDu(c).chemin)
    && lc.filter(([c]) => logoDu(c) === null).every(([, em]) => em.logo_chemin === null && em.presentation_devis === null)
    && lc.some(([c]) => logoDu(c) !== null), String(lc.length));
  const nommes = CAS_A.filter((c) => c.attendu.lieux || c.attendu.labels || c.attendu.sousTraitants);
  verifier('A.5 …dont quatre cas, au moins, aux identifiants écrits en toutes lettres (le devis qui choisit, la date de bord, « Non »)',
    nommes.length >= 4 && nommes.some((c) => (c.attendu.lieux || []).length >= 2) && nommes.some((c) => (c.attendu.labels || []).length >= 3),
    String(nommes.length));
  /* Les jours de l'entreprise, en littéraux : la fiche mise à jour le
     02/09 (une date) et consultée le 29/09 À PARIS (22 h 30 à Greenwich le
     28). */
  const std = RESULTATS_A[0].r.instantane;
  verifier('A.5 les jours de l’entreprise, à Paris : « 2026-09-02 » et « 2026-09-29 »',
    std.entreprise.maj_insee === '2026-09-02' && std.entreprise.verifie_le === '2026-09-29',
    JSON.stringify([std.entreprise.maj_insee, std.entreprise.verifie_le]));
  /* Les conversions de l'application, sur une ligne brute, en littéraux :
     elles ont déménagé d'`api.js` sans changer. */
  const brut = { id: 'l', devis_id: 'd', ordre: '1000', type: null, designation: undefined, quantite_milliemes: '12500', unite: 'm2',
    prix_unitaire_centimes: 4500, taux_tva_centiemes: null, total_centimes: 56250, offert: 'true', main_oeuvre: true,
    fourniture_non_comprise: false, surface_sol_milliemes: null, surface_murs_milliemes: 3000, urgence: true, generation: 7,
    modifie_le: 'm', devis: { id: 'd', objet: 'O', source: 's', modifie_le: 'm2' } };
  verifier('A.5 ligneDepuisBase, en littéraux', egal(ligneDepuisBase(brut), {
    id: 'l', devisId: 'd', ordre: 1000, type: 'poste', designation: null, quantiteMilliemes: 12500, unite: 'm2',
    prixUnitaireCentimes: 4500, tauxTvaCentiemes: null, totalCentimes: 56250, offert: false, mainOeuvre: true,
    fournitureNonComprise: false, surfaceSolMilliemes: null, surfaceMursMilliemes: 3000, urgence: true, generation: 7, modifieLe: 'm',
    devis: { id: 'd', objet: 'O', source: 's', modifieLe: 'm2' },
  }) && ligneDepuisBase(null) === null, JSON.stringify(ligneDepuisBase(brut)));
  verifier('A.5 clientDepuisBase, en littéraux', egal(clientDepuisBase({ id: 'c', pro_id: 'p', type: '', nom: 'N', siret: '',
    telephone: 't', email: '', adresse: 'a', code_postal: null, ville: 'v', notes: '', archive: 1, created_at: 'x' }), {
    id: 'c', proId: 'p', type: 'particulier', nom: 'N', siret: null, telephone: 't', email: null, adresse: 'a', codePostal: null,
    ville: 'v', notes: null, archive: true, creeLe: 'x', modifieLe: null,
  }), '');
  /* `api.js` compose `unDevis` et la fiche du carnet par CES conversions
     (lu) — sinon la parité jouée ici ne dirait rien de l'application. */
  const api = sansCommentaires(lire('src/lib/api.js'));
  const corpsUnDevis = (/async function unDevisSupabase\([\s\S]*?\n\}/.exec(api) || [''])[0];
  verifier('A.5 (lu) api.unDevis = { devis: rowToDevis(devis), lignes: ….map(ligneDepuisBase), ventilation: totauxDepuisBase(data).ventilation }',
    /devis: rowToDevis\(devis\),/.test(corpsUnDevis) && /lignes: \(lignes \|\| \[\]\)\.map\(ligneDepuisBase\),/.test(corpsUnDevis)
      && /ventilation: totauxDepuisBase\(data\)\.ventilation,/.test(corpsUnDevis), corpsUnDevis.slice(0, 300));
  verifier('A.5 (lu) api.js importe ligneDepuisBase de devis.js et clientDepuisBase de clients.js, et ne les redéfinit plus',
    /import\s*\{[^}]*\bligneDepuisBase\b[^}]*\}\s*from\s*'\.\/devis'/.test(api) && /import\s*\{\s*clientDepuisBase\s*\}\s*from\s*'\.\/clients'/.test(api)
      && !/function rowToLigne\b/.test(api) && !/function rowToClient\b/.test(api) && !/\browToClient\(/.test(api) && !/\browToLigne\b/.test(api));
  verifier('A.5 (lu) la saisie pose les totaux par totauxDuDevisLu', /poserTotaux\(totauxDuDevisLu\(r\)\);/
    .test(sansCommentaires(lire('src/screens/SaisieDevisScreen.js'))));
  verifier('A.5 totauxDuDevisLu, en littéraux', egal(totauxDuDevisLu({
    devis: { totalHtCentimes: 100, totalTvaCentimes: 20, totalTtcCentimes: 120, remiseHtCentimes: 5, acompteTtcCentimes: 30,
      totalTtcOptionsCentimes: null, remiseCentimes: 5, acompteNature: 'arrhes' },
    ventilation: [{ taux: 2000 }],
  }), {
    ht: 100, tva: 20, ttc: 120, reduction: 5, brut: 105, acompte: 30, ttcOptions: 120,
    demande: totauxDuDevisLu({ devis: { remiseCentimes: 5, acompteNature: 'arrhes' } }).demande, ventilation: [{ taux: 2000 }],
  }) && totauxDuDevisLu({ devis: { remiseCentimes: 5, acompteNature: 'arrhes' } }).demande.remiseCentimes === 5
    && totauxDuDevisLu({ devis: { remiseCentimes: 5, acompteNature: 'arrhes' } }).demande.acompteNature === 'arrhes'
    && egal(totauxDuDevisLu(null).ventilation, []), JSON.stringify(totauxDuDevisLu({ devis: {} })));
}

section('A.6 Le déterminisme (K7) : trois fuseaux, deux horloges fausses');
{
  const ici = canon(deterministe());
  /* Une horloge fausse : le `Date` global remplacé AVANT que le contrôle ne
     charge un seul fichier (`--import`), pour que même une horloge lue au
     chargement d'un module soit fausse. */
  const horloge = (t) => `data:text/javascript,${encodeURIComponent(
    `const V=Date;const T=${t};class F extends V{constructor(...a){if(a.length===0)super(T);else super(...a);}`
    + 'static now(){return T;}}globalThis.Date=F;',
  )}`;
  const RUNS = [
    { nom: 'TZ=Europe/Paris', tz: 'Europe/Paris', decalage: -60 },
    { nom: 'TZ=America/Martinique', tz: 'America/Martinique', decalage: 240 },
    { nom: 'TZ=Pacific/Kiritimati', tz: 'Pacific/Kiritimati', decalage: -840 },
    { nom: 'horloge fausse 2031-01-01 (TZ=Pacific/Kiritimati)', tz: 'Pacific/Kiritimati', decalage: -840, t: Date.UTC(2031, 0, 1) },
    { nom: 'horloge fausse 1999-12-31 23:59 (TZ=America/Martinique)', tz: 'America/Martinique', decalage: 240,
      t: Date.UTC(1999, 11, 31, 23, 59) },
  ];
  const dossier = mkdtempSync(path.join(tmpdir(), 'verifier-apercu-'));
  for (const [rang, run] of RUNS.entries()) {
    const fichier = path.join(dossier, `${rang}.json`);
    const args = [...(run.t != null ? ['--import', horloge(run.t)] : []), ICI, '--sous-processus', '--sortie', fichier];
    const p = spawnSync(process.execPath, args, { env: { ...process.env, TZ: run.tz }, encoding: 'utf8' });
    let sortie = null;
    try { sortie = JSON.parse(lire(fichier)); } catch { sortie = null; }
    const vu = sortie && sortie.vu;
    const horlogeVue = run.t == null || (vu && vu.maintenant === run.t);
    verifier(`A.6 ${run.nom} : le sous-processus a VU ce fuseau${run.t != null ? ' et cette horloge' : ''}`,
      p.status === 0 && vu && vu.decalage === run.decalage && horlogeVue, `${p.status} ${JSON.stringify(vu)} ${(p.stderr || '').slice(0, 300)}`);
    verifier(`A.6 ${run.nom} : instantanés, documents, pages HTML, jours et faits du miroir sur cas-instantane.json IDENTIQUES`,
      !!sortie && canon(sortie.resultat) === ici,
      sortie ? 'une différence' : (p.stderr || '').slice(0, 300));
  }
  rmSync(dossier, { recursive: true, force: true });
  /* 2c-3a : ce qu'A.6 compare porte VRAIMENT les faits du miroir sur les cas
     de la parité (une liste vide rendrait la comparaison aveugle). */
  const dIci = deterministe();
  verifier(`A.6 la comparaison porte les faits du miroir sur les ${LES_CAS_INSTANTANE.length} cas de supabase/cas-instantane.json (2c-3a)`,
    LES_CAS_INSTANTANE.length > 0 && dIci.instantane.length === LES_CAS_INSTANTANE.length && dIci.instantane.every((x) => x.r && x.r.ok === true),
    ERREUR_CAS_INSTANTANE || JSON.stringify(dIci.instantane.filter((x) => !(x.r && x.r.ok)).slice(0, 3)));
  const jours = BORDS_DE_JOUR.map(([e, attendu]) => ({ e: String(e), vu: jourAParis(e), attendu })).filter((x) => x.vu !== x.attendu);
  verifier(`A.6 jourAParis sur ${BORDS_DE_JOUR.length} bords : minuit, les deux changements d’heure, les dates seules, l’illisible`,
    jours.length === 0, JSON.stringify(jours));
  /* 2c-2, TEMPS 1 (cahier §3.17) : l'instantané monte seul à 2 — la
     composition et le gabarit RESTENT à 1, écrits en dur, et B.15 doit
     montrer qu'aucun document n'a changé. Le TEMPS 2 écrira « === 2 » pour
     les trois (CT1, S59). M1, étape 1b (01/12/2026) : la composition monte
     SEULE à 4 (les cases, les titres des colonnes, la liste des marqueurs) ;
     l'instantané garde sa forme (2), le gabarit aussi (2) — B.15 doit
     montrer qu'AUCUNE page n'a changé. M1, étape 2 : le gabarit monte SEUL
     à 3 (les trois présentations, l'orange des marqueurs tiré de la
     composition) — et aucune page d'Épuré ne change (C.11 a, H.6). M1 bis
     (02/12/2026) : le gabarit monte SEUL à 4 (« Classique » : les colonnes
     ajustées au devis, le filet des lignes) — la composition reste à 4,
     l'instantané à 2, et aucune page d'Épuré ni de Compact ne change
     (C.11 a, H.6).
     M2, ÉTAPE 2a (05/12/2026, cahier §3.6) : l'instantané monte SEUL à 3 (deux
     colonnes de « Mon entreprise » : `presentation_devis`, `logo_chemin`) ;
     la composition et le gabarit restent à 4 — B.15 prouve alors, par sa
     règle d'aujourd'hui, qu'aucun document ni aucune page des cas anciens ne
     change. L'étape 2b montera la composition (5) et le gabarit (5).
     M2, ÉTAPE 2b (05/12/2026, cahier §3.6, §9) : la composition monte à 5 et
     le gabarit à 5, ENSEMBLE — le logo (la clé `logo` du document, son
     élément et ses règles dans la page) reçoit ses numéros ; l'instantané
     reste à 3. Ce contrôle les écrit EN DUR, et c'est voulu (S35 : un
     gabarit laissé à 4 rougit ici). Ce que B.15 ne peut plus prouver à
     cette montée (deux versions changent ensemble, donc tout document et
     toute page seraient « permis » par `--figer`) est tenu ailleurs : les
     pages par C.11 a (sans logo), la seconde référence (avec logo) et H.6 ;
     les documents et les instantanés par le script de comparaison de
     l'étape, qui recompose chaque cas avec les anciens numéros et retrouve
     les empreintes d'avant.
     2c-3b-2 (11/12/2026, cahier 2c-3b §4.6) : le gabarit monte SEUL à 6 —
     il sait rendre la page d'un devis VALIDÉ (`devisHtmlValide` : le rang,
     la date, la ligne et la boîte réservées), et la page de l'aperçu, elle,
     ne change pas d'un caractère (C.11 a, la référence avec logo, H.6 ;
     B.15 : seuls les instantanés, qui portent les versions, changent). La
     composition reste à 5 (`documentDuDevis` rend le même document au
     caractère près), l'instantané à 3. */
  verifier('A.6 les versions portées par l’instantané = VERSION_COMPOSITION et VERSION_GABARIT ; 2c-3b-2 : VERSION_INSTANTANE = 3 '
    + '(les deux colonnes de « Mon entreprise »), VERSION_COMPOSITION = 5 (le logo) et VERSION_GABARIT = 6 (la page d’un devis '
    + 'validé : le rang, la date, la ligne et la boîte réservées), en dur',
    VERSIONS_DU_RENDU.composition === VERSION_COMPOSITION && VERSIONS_DU_RENDU.gabarit === VERSION_GABARIT && VERSION_INSTANTANE === 3
      && VERSION_COMPOSITION === 5 && VERSION_GABARIT === 6 && RESULTATS_A[0].r.instantane.version === 3
      && RESULTATS_A[0].r.instantane.versions.composition === VERSION_COMPOSITION
      && RESULTATS_A[0].r.instantane.versions.gabarit === VERSION_GABARIT,
    JSON.stringify([VERSIONS_DU_RENDU, VERSION_GABARIT]));
  /* Les fichiers de la chaîne ne lisent aucune horloge, aucune langue — et,
     depuis M1 bis, le GABARIT non plus : il calcule les largeurs des
     colonnes de « Classique », en entiers, et l'iPhone doit rendre la même
     page que `node`. */
  /* M2 (étape 2a) : `logo.js` y entre — il décide si un logo s'imprime, et
     le téléphone doit en décider comme `node`. 2c-3b-2 : `tampon-valide.js`
     y entre — il marque la page d'un devis validé, et le téléphone doit la
     marquer comme `node` (Tv, H.6). */
  const FICHIERS_PURS = ['src/lib/instantane-devis.js', 'src/lib/document-devis.js', 'src/lib/devis-html.js', 'src/lib/logo.js',
    'src/lib/tampon-valide.js'];
  const interdits = [/\bIntl\b/, /\bDate\.now\b/, /new Date\(\s*\)/, /\blocaleCompare\b/, /\btoLocale\w*\(/, /\bMath\.round\b/,
    /\.toFixed\(/, /\bparseFloat\b/, /\bprocess\./, /\bDate\.parse\b/];
  const trouves = [];
  FICHIERS_PURS.forEach((f) => {
    const c = sansCommentaires(lire(f));
    interdits.forEach((re) => { if (re.test(c)) trouves.push(`${f} : ${re}`); });
  });
  const formats = sansCommentaires(lire('src/lib/formats.js'));
  ['jourAParis', 'instantDe', 'dernierDimanche', 'nombreDe'].forEach((nom) => {
    const corps = (new RegExp(`function ${nom}\\([\\s\\S]*?\\n\\}`).exec(formats) || [''])[0];
    if (!corps) trouves.push(`formats.js : ${nom} introuvable`);
    interdits.forEach((re) => { if (re.test(corps)) trouves.push(`formats.js ${nom} : ${re}`); });
  });
  verifier('A.6 ni Intl, ni horloge, ni langue, ni arrondi flottant dans la chaîne (instantané, composition, gabarit, logo, jourAParis, nombreDe)',
    trouves.length === 0, trouves.join(' | '));
  /* Les imports : des listes FERMÉES (des fichiers purs, que `node` ouvre). */
  const importsDe = (f) => [...sansCommentaires(lire(f)).matchAll(/^import[\s\S]*?from\s+'([^']+)';/gm)].map((m) => m[1]).sort();
  verifier('A.6 instantane-devis.js n’importe que ./devis.js et ./formats.js',
    egal(importsDe('src/lib/instantane-devis.js'), ['./devis.js', './formats.js']), JSON.stringify(importsDe('src/lib/instantane-devis.js')));
  verifier('A.6 document-devis.js n’importe que ./centimes.js, ./devis.js, ./emetteur.js, ./formats.js, '
    + '../data/mentions-devis.js et ../data/travaux-energie.js (2c-2), et ./logo.js (M2 : c’est LUI qui appelle faitsDuLogo)',
    egal(importsDe('src/lib/document-devis.js'), ['../data/mentions-devis.js', '../data/travaux-energie.js', './centimes.js', './devis.js',
      './emetteur.js', './formats.js', './logo.js']),
    JSON.stringify(importsDe('src/lib/document-devis.js')));
  /* `logo.js` n'importe RIEN — ni par `import`, ni par `require`, ni par un
     `import()` (cahier §3.3). Lu sans ses commentaires. */
  const logoCode = sansCommentaires(lire('src/lib/logo.js'));
  verifier('A.6 logo.js n’importe RIEN (ni import, ni require, ni import())', importsDe('src/lib/logo.js').length === 0
    && !/\brequire\s*\(/.test(logoCode) && !/\bimport\s*\(/.test(logoCode) && !/^\s*import\b/m.test(logoCode),
  JSON.stringify(importsDe('src/lib/logo.js')));
  verifier('A.6 formats.js et clients.js n’importent toujours rien',
    importsDe('src/lib/formats.js').length === 0 && importsDe('src/lib/clients.js').length === 0,
    JSON.stringify([importsDe('src/lib/formats.js'), importsDe('src/lib/clients.js')]));
}

section('A.7 Le logo pur (M2, cahier §3.3) : signature, en-tête, faits, plan — sur des octets FIGÉS en littéraux');
{
  /* (a) LES LITTÉRAUX : `scripts/donnees/logos-essai.mjs` n'importe rien et
     n'exporte que des chaînes littérales (lu par l'arbre syntaxique) ; les
     PIXELS de ses trois PNG — l'IDAT inflaté, déterministe — égaux à leur
     empreinte écrite ICI (PT-14 : un littéral récrit sans le dire rougit). */
  const sf = ts.createSourceFile('logos-essai.mjs', lire('scripts/donnees/logos-essai.mjs'), ts.ScriptTarget.Latest, true);
  const mauvais = sf.statements.filter((s) => !(ts.isVariableStatement(s)
    && (s.modifiers || []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    && (s.declarationList.flags & ts.NodeFlags.Const) !== 0
    && s.declarationList.declarations.every((d) => d.initializer && ts.isStringLiteral(d.initializer))));
  verifier('A.7 logos-essai.mjs n’importe rien et n’exporte que des chaînes littérales (export const X = \'…\')',
    mauvais.length === 0 && Object.keys(LOGOS).length === 25, `${mauvais.length} instruction(s) hors de la forme ; ${Object.keys(LOGOS).length} exports`);
  const pixelsDe = (b) => {
    const o = Buffer.from(b, 'base64');
    const morceaux = [];
    for (let k = 8; k + 8 <= o.length;) {
      const n = o.readUInt32BE(k);
      if (o.toString('latin1', k + 4, k + 8) === 'IDAT') morceaux.push(o.subarray(k + 8, k + 8 + n));
      k += 12 + n;
    }
    return createHash('sha256').update(zlib.inflateSync(Buffer.concat(morceaux))).digest('hex');
  };
  const PIXELS_FIGES = {
    PNG_OPAQUE: 'eb72695829150f3319d50a1d96ac6d1cb0caaf4d7559d1216d0b62c0330910d7',
    PNG_TRANSPARENT: '64969a19f0bde97b20a9d779b5d93a4b439d80c2d8e4d189edca9dc5cb0ffe41',
    PNG_PALETTE: '92f4065af7b6f34c3c0aa93411d5d6ed6f13b7c26c3b3736dce777bc3d8f587b',
  };
  const pixelsFaux = Object.entries(PIXELS_FIGES).filter(([n, h]) => pixelsDe(LITTERAUX_DES_LOGOS[n]) !== h).map(([n]) => n);
  verifier('A.7 les pixels des trois PNG d’essai (l’IDAT inflaté) = leur empreinte écrite en dur', pixelsFaux.length === 0, pixelsFaux.join(', '));

  /* (b) CHAQUE LITTÉRAL, ce que logo.js en dit — en toutes lettres : la
     signature (512 octets lus), l'en-tête (le JPEG lu de segment en segment :
     la vignette EXIF ne donne pas 16 × 16), les faits (avec la limite de
     l'espace), le plan. */
  const octetsDe = (b) => [...Buffer.from(b, 'base64')];
  const ORACLE = {
    PNG_OPAQUE: ['png', [120, 48], { ok: true, type: 'image/png', largeur: 120, hauteur: 48, octets: 215 }],
    PNG_TRANSPARENT: ['png', [64, 64], { ok: true, type: 'image/png', largeur: 64, hauteur: 64, octets: 325 }],
    PNG_PALETTE: ['png', [96, 40], { ok: true, type: 'image/png', largeur: 96, hauteur: 40, octets: 220 }],
    JPEG: ['jpeg', [80, 40], { ok: true, type: 'image/jpeg', largeur: 80, hauteur: 40, octets: 884 }],
    JPEG_VIGNETTE: ['jpeg', [80, 40], { ok: true, type: 'image/jpeg', largeur: 80, hauteur: 40, octets: 1195 }],
    JPEG_ARITHMETIQUE: ['jpeg', null, { ok: false, raison: 'entete' }],
    JPEG_SANS_SOF: ['jpeg', null, { ok: false, raison: 'entete' }],
    PNG_TRONQUE: ['png', null, { ok: false, raison: 'entete' }],
    PNG_ZERO: ['png', null, { ok: false, raison: 'entete' }],
    PNG_GEANT: ['png', [20000, 20000], { ok: false, raison: 'pixels' }],
    PNG_TROP_LARGE: ['png', [5000, 100], { ok: false, raison: 'pixels' }],
    SVG: ['svg', null, { ok: false, raison: 'signature' }],
    SVG_ESPACE: ['svg', null, { ok: false, raison: 'signature' }],
    PDF: ['pdf', null, { ok: false, raison: 'signature' }],
    PSD: ['psd', null, { ok: false, raison: 'signature' }],
    EPS: ['eps', null, { ok: false, raison: 'signature' }],
    GIF: ['gif', null, { ok: false, raison: 'signature' }],
    BMP: ['bmp', null, { ok: false, raison: 'signature' }],
    TIFF: ['tiff', null, { ok: false, raison: 'signature' }],
    WEBP: ['webp', null, { ok: false, raison: 'signature' }],
    HEIC: ['heic', null, { ok: false, raison: 'signature' }],
    HEIF: ['heif', null, { ok: false, raison: 'signature' }],
    AVIF: ['avif', null, { ok: false, raison: 'signature' }],
    AVIF_COMPAT: ['avif', null, { ok: false, raison: 'signature' }],
    TEXTE: [null, null, { ok: false, raison: 'signature' }],
  };
  const fautesB = [];
  for (const [n, [sig, dims, faits]] of Object.entries(ORACLE)) {
    const o = octetsDe(LITTERAUX_DES_LOGOS[n]);
    const s = LOGO.signatureDuLogo(o.slice(0, 512));
    const e = LOGO.enTeteDuFichier(o);
    const f = LOGO.faitsDuLogo(LITTERAUX_DES_LOGOS[n]);
    if (s !== sig) fautesB.push(`${n} : signature ${s}`);
    if (!egal(e, dims ? { largeur: dims[0], hauteur: dims[1] } : null)) fautesB.push(`${n} : en-tête ${JSON.stringify(e)}`);
    if (!egal(f, faits)) fautesB.push(`${n} : faits ${JSON.stringify(f)}`);
  }
  verifier(`A.7 les ${Object.keys(ORACLE).length} littéraux : signature, en-tête et faits, en toutes lettres (la vignette EXIF ignorée, `
    + 'l’arithmétique, un JPEG sans SOF, un PNG tronqué ou 0 × 0 refusés, 20 000 et 5 000 pixels refusés, un SVG précédé d’un BOM et de '
    + '« <?xml » reconnu)', fautesB.length === 0 && Object.keys(ORACLE).length === Object.keys(LOGOS).length, fautesB.slice(0, 6).join(' | '));

  /* (c) LES BASE64 MALFORMÉS ET LA LIMITE : longueur non multiple de 4
     (PT-11), un caractère hors de l'alphabet, un « = » au milieu, trop de
     « = » ; au-delà de la limite (un vrai PNG gonflé à 2 097 153 octets) ;
     une limite passée en option. Les octets comptés depuis la longueur. */
  const gros = Buffer.concat([Buffer.from(LOGOS.PNG_OPAQUE, 'base64'), Buffer.alloc(LOGO.LIMITE_DU_LOGO_OCTETS + 1 - 215)]).toString('base64');
  const juste = Buffer.concat([Buffer.from(LOGOS.PNG_OPAQUE, 'base64'), Buffer.alloc(LOGO.LIMITE_DU_LOGO_OCTETS - 215)]).toString('base64');
  const MAL = [['iVBORw0KGgo', 'base64'], ['iVBORw0KGgo$AAA', 'base64'], ['iVBO=w0KGgoA', 'base64'], ['iVBORw0KGg===', 'base64'],
    ['', 'base64'], [gros, 'octets']];
  const fautesC = MAL.filter(([b, r]) => !egal(LOGO.faitsDuLogo(b), { ok: false, raison: r })).map(([b]) => b.slice(0, 16));
  verifier('A.7 un base64 malformé (longueur non multiple de 4, un caractère hors de l’alphabet, un « = » au milieu, trop de « = », vide) '
    + 'rend « base64 » ; un PNG de 2 097 153 octets rend « octets », un de 2 097 152 passe ; une limite passée en option est tenue',
  fautesC.length === 0 && LOGO.faitsDuLogo(juste).ok === true
    && egal(LOGO.faitsDuLogo(LOGOS.JPEG, { limiteOctets: 883 }), { ok: false, raison: 'octets' }) && LOGO.faitsDuLogo(LOGOS.JPEG, { limiteOctets: 884 }).ok,
  fautesC.join(', '));
  verifier('A.7 les octets se comptent depuis la LONGUEUR et le remplissage (« QQ== » 1, « QUI= » 2, « QUJD » 3)',
    LOGO.octetsDuBase64Compte('QQ==') === 1 && LOGO.octetsDuBase64Compte('QUI=') === 2 && LOGO.octetsDuBase64Compte('QUJD') === 3
    && LOGO.remplissageDuBase64('QQ==') === 2 && LOGO.remplissageDuBase64('QU=I') === -1, '');

  /* (d) LE PLAN (`planDePreparation`), signature par signature : le format
     de SORTIE (TIFF, BMP, GIF, WebP → PNG ; HEIC, HEIF, AVIF → JPEG),
     TOUJOURS un redessin (un côté, jamais plus grand que l'original), le
     second passage, « petit » sous 600, les refus qui nomment le format, et
     les bornes AVANT décodage (30 Mo, 12 000 pixels, 60 Mpx). */
  const plan = (o) => LOGO.planDePreparation(o);
  const fautesD = [];
  const attendre = (nom, o, attendu) => { const r = plan(o); if (!egal(r, attendu)) fautesD.push(`${nom} : ${JSON.stringify(r)}`); };
  for (const [sig, format] of [['tiff', 'png'], ['bmp', 'png'], ['gif', 'png'], ['webp', 'png'], ['heic', 'jpeg'], ['heif', 'jpeg'], ['avif', 'jpeg']]) {
    attendre(sig, { signature: sig, octetsDuFichier: 1000 }, { ok: true, format, cote: null, compression: format === 'jpeg' ? 0.9 : 1,
      secondPassage: null, petit: null, mesurer: true });
  }
  attendre('png 120 × 48', { signature: 'png', largeur: 120, hauteur: 48, octetsDuFichier: 215 },
    { ok: true, format: 'png', cote: 120, compression: 1, secondPassage: null, petit: true, mesurer: false });
  attendre('jpeg 3 000 × 2 000', { signature: 'jpeg', largeur: 3000, hauteur: 2000, octetsDuFichier: 900000 },
    { ok: true, format: 'jpeg', cote: 1200, compression: 0.9, secondPassage: { cote: 800 }, petit: false, mesurer: false });
  attendre('png 1 000 × 500', { signature: 'png', largeur: 1000, hauteur: 500 },
    { ok: true, format: 'png', cote: 1000, compression: 1, secondPassage: { cote: 800 }, petit: false, mesurer: false });
  attendre('png 800 × 300', { signature: 'png', largeur: 800, hauteur: 300 },
    { ok: true, format: 'png', cote: 800, compression: 1, secondPassage: null, petit: false, mesurer: false });
  attendre('png 599 × 100', { signature: 'png', largeur: 599, hauteur: 100 },
    { ok: true, format: 'png', cote: 599, compression: 1, secondPassage: null, petit: true, mesurer: false });
  attendre('png 600 × 100', { signature: 'png', largeur: 600, hauteur: 100 },
    { ok: true, format: 'png', cote: 600, compression: 1, secondPassage: null, petit: false, mesurer: false });
  attendre('pdf', { signature: 'pdf' }, { ok: false, refus: 'R1' });
  attendre('svg', { signature: 'svg' }, { ok: false, refus: 'R2' });
  attendre('psd', { signature: 'psd' }, { ok: false, refus: 'R8', format: 'PSD' });
  attendre('eps', { signature: 'eps' }, { ok: false, refus: 'R8', format: 'EPS' });
  attendre('inconnu', { signature: null }, { ok: false, refus: 'R3' });
  attendre('png sans en-tête lisible', { signature: 'png', octetsDuFichier: 20 }, { ok: false, refus: 'R3' });
  attendre('jpeg sans en-tête lisible', { signature: 'jpeg' }, { ok: false, refus: 'R3' });
  attendre('31 457 281 octets', { signature: 'heic', octetsDuFichier: 31457281 }, { ok: false, refus: 'R4bis' });
  attendre('12 001 × 10', { signature: 'png', largeur: 12001, hauteur: 10 }, { ok: false, refus: 'R4bis' });
  attendre('12 000 × 5 001', { signature: 'png', largeur: 12000, hauteur: 5001 }, { ok: false, refus: 'R4bis' });
  attendre('un PDF de 40 Mo (la borne avant décodage d’abord)', { signature: 'pdf', octetsDuFichier: 41943040 }, { ok: false, refus: 'R4bis' });
  const borne = plan({ signature: 'heic', octetsDuFichier: 31457280 });
  const borne2 = plan({ signature: 'png', largeur: 12000, hauteur: 5000 });
  verifier('A.7 le plan, signature par signature : le format de sortie, toujours un redessin (jamais plus grand que l’original), le second '
    + 'passage au-delà de 800, « petit » sous 600, les refus qui nomment le format, les bornes AVANT décodage (30 Mo, 12 000 px, 60 Mpx)',
  fautesD.length === 0 && borne.ok === true && borne2.ok === true && borne2.cote === 1200, fautesD.slice(0, 6).join(' | '));
  const suite = LOGO.suiteDuPlan;
  const pl = plan({ signature: 'png', largeur: 1500, hauteur: 900 });
  const petitPl = plan({ signature: 'png', largeur: 700, hauteur: 300 });
  verifier('A.7 ce qui suit un rendu : sous 1 048 576 octets on garde ; au-delà, un second passage à 800, puis le refus R4',
    egal(suite(pl, { passage: 1, octets: 1048576 }), { garder: true }) && egal(suite(pl, { passage: 1, octets: 1048577 }), { repasser: { cote: 800 } })
    && egal(suite(pl, { passage: 2, octets: 1048577 }), { refus: 'R4' }) && egal(suite(petitPl, { passage: 1, octets: 2000000 }), { refus: 'R4' })
    && egal(suite(null, { passage: 1, octets: 10 }), { refus: 'R4' }), '');

  /* (e) LES NOMBRES DU §3.3, en dur ; et la limite du gabarit tirée de la
     base (une seule source pour le nombre). */
  verifier('A.7 les nombres du §3.3 : 2 097 152, 1 048 576, 1 200, 800, 600, 4 000 et 8 Mpx, 30 Mo, 12 000 et 60 Mpx, 0,9',
    LOGO.LIMITE_DU_LOGO_OCTETS === 2097152 && LOGO.CIBLE_DU_LOGO_OCTETS === 1048576 && LOGO.COTE_DU_LOGO === 1200
    && LOGO.COTE_DU_SECOND_PASSAGE === 800 && LOGO.COTE_D_UN_PETIT_LOGO === 600 && egal(LOGO.PIXELS_DU_LOGO, { cote: 4000, total: 8000000 })
    && egal(LOGO.AVANT_DECODAGE, { octets: 31457280, cote: 12000, total: 60000000 }) && LOGO.COMPRESSION_DU_JPEG === 0.9
    && egal(LOGO.TYPES_DE_LOGO, { png: 'image/png', jpeg: 'image/jpeg' }), '');
  verifier('A.7 la limite de l’espace « logos » lue dans schema.sql (file_size_limit) = LIMITE_DU_LOGO_OCTETS de logo.js ; '
    + 'LIMITE_DU_LOGO_BASE64 du gabarit = ceil(file_size_limit / 3) × 4',
  OCTETS_DE_L_ESPACE_LOGOS === LOGO.LIMITE_DU_LOGO_OCTETS && LIMITE_LUE_DANS_LE_SCHEMA === 2796204
    && LIMITE_DU_LOGO_BASE64 === LIMITE_LUE_DANS_LE_SCHEMA && egal([...TYPES_DU_LOGO], ['image/png', 'image/jpeg']),
  `${OCTETS_DE_L_ESPACE_LOGOS} / ${LIMITE_LUE_DANS_LE_SCHEMA} / ${LIMITE_DU_LOGO_BASE64}`);
}

section('A.8 Le contrat de documentDuDevis (M2, cahier §3.4, PT-7) : il LÈVE sur un appel faux ; un logo illisible = aucun logo');
try {
  const leve = (f) => { try { f(); return false; } catch { return true; } };
  const sans = RESULTATS_A[0].r.instantane;
  const avec = structuredClone(sans);
  avec.emetteur.logo_chemin = CHEMIN_PNG;
  const avecJpg = structuredClone(sans);
  avecJpg.emetteur.logo_chemin = CHEMIN_JPG;
  const docSans = documentDuDevis(sans);
  verifier('A.8 il LÈVE : une fiche avec logo_chemin sans option logo (et avec logo: undefined) ; un logo non nul sans logo_chemin ; un '
    + 'chemin qui n’est pas logo_chemin ; un logo qui n’est pas un objet ; un logo qui a son base64 ET son échec, ou ni l’un ni l’autre',
  leve(() => documentDuDevis(avec)) && leve(() => documentDuDevis(avec, {})) && leve(() => documentDuDevis(avec, { logo: undefined }))
    && leve(() => documentDuDevis(sans, { logo: { chemin: CHEMIN_PNG, base64: LOGOS.PNG_OPAQUE } }))
    && leve(() => documentDuDevis(avec, { logo: { chemin: CHEMIN_JPG, base64: LOGOS.PNG_OPAQUE } }))
    && leve(() => documentDuDevis(avec, { logo: LOGOS.PNG_OPAQUE }))
    && leve(() => documentDuDevis(avec, { logo: { chemin: CHEMIN_PNG, base64: LOGOS.PNG_OPAQUE, echec: 'delai' } }))
    && leve(() => documentDuDevis(avec, { logo: { chemin: CHEMIN_PNG } }))
    && !leve(() => documentDuDevis(avec, { logo: null })) && !leve(() => documentDuDevis(sans, { logo: null })), '');
  /* Un logo ILLISIBLE donne le document SANS clé `logo`, ÉGAL à celui du
     même instantané sans logo_chemin (le chemin ne s'imprime pas). */
  const ILLISIBLES = [['null', null], ['échec de lecture', { chemin: CHEMIN_PNG, echec: 'telechargement' }],
    ['SVG', { chemin: CHEMIN_PNG, base64: LOGOS.SVG }], ['PDF', { chemin: CHEMIN_PNG, base64: LOGOS.PDF }],
    ['5 000 pixels', { chemin: CHEMIN_PNG, base64: LOGOS.PNG_TROP_LARGE }], ['tronqué', { chemin: CHEMIN_PNG, base64: LOGOS.PNG_TRONQUE }],
    ['arithmétique', { chemin: CHEMIN_PNG, base64: LOGOS.JPEG_ARITHMETIQUE }], ['base64 malformé', { chemin: CHEMIN_PNG, base64: 'iVBORw0KGgo' }]];
  const fautesI = ILLISIBLES.filter(([, logo]) => {
    const d = documentDuDevis(avec, { logo });
    return Object.prototype.hasOwnProperty.call(d, 'logo') || !egal(d, docSans);
  }).map(([n]) => n);
  verifier(`A.8 un logo illisible (${ILLISIBLES.map(([n]) => n).join(', ')}) rend un document SANS clé « logo », ÉGAL à celui du même `
    + 'instantané sans logo_chemin', fautesI.length === 0, fautesI.join(', '));
  /* Un logo LISIBLE : { type, base64 } — le type vient des OCTETS (un PNG
     rangé sous un chemin .jpg reste un PNG) —, et rien d'autre ne change. */
  const dPng = documentDuDevis(avec, { logo: { chemin: CHEMIN_PNG, base64: LOGOS.PNG_OPAQUE } });
  const dJpgPng = documentDuDevis(avecJpg, { logo: { chemin: CHEMIN_JPG, base64: LOGOS.PNG_PALETTE } });
  const dJpeg = documentDuDevis(avecJpg, { logo: { chemin: CHEMIN_JPG, base64: LOGOS.JPEG_VIGNETTE } });
  const sansSonLogo = (d) => { const { logo, ...reste } = d; return reste; };
  verifier('A.8 un logo lisible : document.logo = { type, base64 } (le type lu dans les octets, pas dans l’extension du chemin), le reste '
    + 'du document ÉGAL à celui sans logo',
  egal(dPng.logo, { type: 'image/png', base64: LOGOS.PNG_OPAQUE }) && egal(dJpgPng.logo, { type: 'image/png', base64: LOGOS.PNG_PALETTE })
    && egal(dJpeg.logo, { type: 'image/jpeg', base64: LOGOS.JPEG_VIGNETTE })
    && [dPng, dJpgPng, dJpeg].every((d) => egal(sansSonLogo(d), docSans)), JSON.stringify([dPng.logo && dPng.logo.type, dJpgPng.logo && dJpgPng.logo.type]));
} catch (e) {
  /* Une composition qui LÈVE ici (un cas de départ qui aurait gagné un
     logo_chemin — banc de l'étape 2a, S31) se NOMME, au lieu d'arrêter le
     contrôle sur une pile. */
  verifier('A.8 la section se termine (sinon : la composition, ou le cas de départ « réel, complet », a changé)', false, e && e.message);
}

/* ================================================================== */
/*  B. LA COMPOSITION                                                   */
/* ================================================================== */

const DOCS_A = RESULTATS_A.filter(({ r }) => r.document).map(({ c, r }) => ({ c, i: r.instantane, d: r.document }));
const docDe = (debut) => {
  const x = DOCS_A.find(({ c }) => c.nom.startsWith(debut));
  if (!x) throw new Error(`verifier-apercu : aucun cas « ${debut} »`);
  return x;
};
/* CE QUE CHAQUE PRÉSENTATION IMPRIME (M1, cahier §2.5, T2) — une fonction
   du CONTRÔLE, écrite ICI en toutes lettres, jamais importée du code (un
   contrôle qui relirait la règle du code la tiendrait pour vraie par
   construction). La table du cahier, ligne par ligne :
   - jamais imprimés TELS QUELS, dans aucune présentation : ce que l'écran
     seul lit (`avisEcran`, `marqueursVus`), la liste des marqueurs de la page
     (`marqueursDeLaPage` : des textes que la page imprime AILLEURS, une
     seconde fois ici), et le numéro (`numeroAffiche`, `numero.libelle`,
     `numero.prefixe` : le gabarit l'écrit en UN morceau, le tampon en pied)
     — exactement ce que C.9 exclut depuis 2c-1 ;
   - le DÉTAIL d'une ligne (`detail`, sous la désignation) : Épuré et Compact,
     jamais Classique ;
   - ses CASES (`cases.quantite`, `cases.prixUnitaire`, `cases.tva`,
     `cases.precisions`) et les TITRES DES COLONNES (`intitules.*`) :
     Classique seulement (une valeur `null` n'est pas une chaîne : elle n'est
     jamais attendue) ;
   - tout le reste : les trois.
   Le chemin d'une case se reconnaît par une expression ANCRÉE — jamais par
   le mot « colonnes », pris deux fois dans le document ET imprimé (le
   tableau de TVA, les signatures), jamais par `includes` (N14). */
const PRESENTATIONS_DU_CONTROLE = Object.freeze(['epure', 'classique', 'compact']);
/* M2 (étape 2a, cahier §7.2) : `logo` — son type et son base64 ne
   s'impriment JAMAIS comme du texte (le gabarit en fait l'adresse d'une
   image ; C.13 juge que `src` est EXACTEMENT celle du document). */
const CHEMINS_JAMAIS_IMPRIMES = Object.freeze(['avisEcran', 'marqueursVus', 'marqueursDeLaPage', 'numeroAffiche', 'numero.libelle',
  'numero.prefixe', 'logo']);
/* Un chemin SOUS une clé : la clé elle-même, un élément de sa liste, ou un
   champ de son objet (« logo.type »). */
const sousLeChemin = (chemin, k) => chemin === k || chemin.startsWith(`${k}[`) || chemin.startsWith(`${k}.`);
const CHEMIN_D_UNE_CASE = /^(decompte|options\.lignes)\[\d+\]\.(cases|intitules|detail)(\.|$)/;
function cheminsImprimes(chemin, presentation) {
  if (!PRESENTATIONS_DU_CONTROLE.includes(presentation)) throw new Error(`verifier-apercu : une présentation inconnue (${presentation})`);
  if (CHEMINS_JAMAIS_IMPRIMES.some((k) => sousLeChemin(chemin, k))) return false;
  const m = CHEMIN_D_UNE_CASE.exec(chemin);
  if (!m) return true;
  if (m[2] === 'detail') return presentation !== 'classique';
  return presentation === 'classique';
}
/* Ce que la PAGE montre : tout le document, sauf ce que l'écran seul lit
   (`HORS_DE_LA_PAGE`) — et, dans la famille des cases, ce qu'Épuré
   n'imprime pas (`cheminsImprimes(…, 'epure')` : ni les cases, ni les titres
   des colonnes). Les vérifications B jugent la vue d'ÉPURÉ (cahier §2.5).
   Le numéro, lui, RESTE dans ce texte, comme depuis 2c-1 : la page le
   montre (en un morceau), et les vérifications B le lisent ; seul C.9, qui
   compare nœud par nœud, l'écarte. Sans `marqueursDeLaPage` dans
   `HORS_DE_LA_PAGE`, B.6 compterait chaque marqueur DEUX fois. */
const HORS_DE_LA_PAGE = ['avisEcran', 'marqueursVus', 'marqueursDeLaPage', 'logo'];
const texteDeLaPage = (d) => chaines(d).filter((x) => !HORS_DE_LA_PAGE.some((k) => sousLeChemin(x.chemin, k))
  && (!CHEMIN_D_UNE_CASE.test(x.chemin) || cheminsImprimes(x.chemin, 'epure')));
/* CE QUE LES TROIS PRÉSENTATIONS IMPRIMENT ENSEMBLE (M1, étape 2, cahier
   §2.5 et I5) : l'UNION, par `cheminsImprimes` — le détail d'Épuré et de
   Compact, les cases et les titres des colonnes de Classique. B.9 la juge :
   une case de Classique sans « HT » au réel, ou une colonne « TVA » en
   franchise, ne s'imprime que là, et la vue d'Épuré ne la verrait pas. */
const texteDesTroisPages = (d) => chaines(d).filter((x) => !HORS_DE_LA_PAGE.some((k) => sousLeChemin(x.chemin, k))
  && (!CHEMIN_D_UNE_CASE.test(x.chemin) || PRESENTATIONS_DU_CONTROLE.some((p) => cheminsImprimes(x.chemin, p))));
/* Un montant imprimé → des centimes (« 1 234,50 € » → 123450 ; « Offert » → 0). */
const centimesDe = (t) => {
  if (t === 'Offert') return 0;
  const m = /(\d[\d  ]*),(\d{2}) €/.exec(String(t || ''));
  return m ? Number(m[1].replace(/[  ]/g, '')) * 100 + Number(m[2]) : null;
};

section('B.1 La sortie : des chaînes, `version` entier, `numero.enAttente` booléen, des null');
{
  const fautes = [];
  const parcourir = (v, chemin) => {
    if (v === null || typeof v === 'string') return;
    if (Array.isArray(v)) { v.forEach((x, k) => parcourir(x, `${chemin}[${k}]`)); return; }
    if (typeof v === 'number') { if (!(chemin === 'version' && Number.isInteger(v))) fautes.push(`${chemin} : nombre`); return; }
    if (typeof v === 'boolean') { if (chemin !== 'numero.enAttente') fautes.push(`${chemin} : booléen`); return; }
    if (typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) {
      Object.keys(v).forEach((k) => parcourir(v[k], chemin ? `${chemin}.${k}` : k));
      return;
    }
    fautes.push(`${chemin} : ${typeof v}`);
  };
  DOCS_A.forEach(({ c, d }) => { const avant = fautes.length; parcourir(d, ''); if (fautes.length > avant) fautes.push(`(${c.nom})`); });
  verifier('B.1 aucune autre valeur, aucun objet venu de la base (K-m2)', fautes.length === 0, fautes.slice(0, 10).join(' | '));
  const cles = Object.keys(DOCS_A[0].d).sort();
  /* 2c-2 (cahier §8.1, B.1) : moins `decompteAVenir` et `aVenir`, plus les
     blocs de droit, les signatures et le formulaire. M1, étape 1b : plus
     `marqueursDeLaPage`, et RIEN d'autre (les cases et les titres des
     colonnes vivent SUR les lignes ; ce sont des chaînes et des `null`, que
     la vérification d'au-dessus accepte). */
  verifier('B.1 les blocs du document, en liste fermée', egal(cles, ['avisEcran', 'certification', 'chantier', 'client', 'conditions',
    'dechets', 'decompte', 'decompteVide', 'emetteur', 'enTete', 'energie', 'executionAnticipee', 'formulaire', 'informations', 'marques',
    'marqueursDeLaPage', 'marqueursVus', 'numero', 'numeroAffiche', 'options', 'piecesRemplacees', 'retractation', 'signatures', 'titre',
    'titres', 'totaux', 'version']), cles.join(', '));
  /* M2 (étape 2a, cahier §7.2) : `logo` entre dans la liste fermée — mais
     PRÉSENTE SEULEMENT quand le document porte un logo : les mêmes clés
     plus `logo` sur un document avec logo, les mêmes clés sans lui sur tous
     les autres (un logo illisible compris). `logo` = { type, base64 }, rien
     d'autre, le type dans la liste du gabarit. */
  const casLogo = DOCS_A.filter(({ d: x }) => Object.prototype.hasOwnProperty.call(x, 'logo'));
  const fautesLogo = DOCS_A.filter(({ c, d: x }) => {
    const a = Object.prototype.hasOwnProperty.call(x, 'logo');
    const attendues = a ? [...cles, 'logo'].sort() : cles;
    if (!egal(Object.keys(x).sort(), attendues)) return true;
    if (!a) return false;
    return !egal(Object.keys(x.logo), ['type', 'base64']) || !TYPES_DU_LOGO.includes(x.logo.type)
      || typeof x.logo.base64 !== 'string' || !logoDu(c) || x.logo.base64 !== logoDu(c).base64;
  }).map(({ c }) => c.nom);
  verifier(`B.1 M2 : « logo » seulement sur les documents qui portent un logo (${casLogo.length} cas), { type, base64 } et rien d’autre — `
    + 'les autres documents ont exactement les clés d’avant M2', fautesLogo.length === 0 && casLogo.length >= 5, fautesLogo.join(' | '));
  /* `marqueursDeLaPage` (M1, cahier §2.2) : des chaînes, triées par l'ordre
     des unités de code (`a < b`, la règle qui ne dépend d'aucun moteur),
     sans doublon, sur CHAQUE document. */
  const malRangees = DOCS_A.filter(({ d: x }) => !Array.isArray(x.marqueursDeLaPage)
    || x.marqueursDeLaPage.some((t, k, l) => typeof t !== 'string' || (k > 0 && !(l[k - 1] < t))));
  verifier('B.1 marqueursDeLaPage : des chaînes, dans l’ordre des unités de code, sans doublon (chaque document)', malRangees.length === 0,
    malRangees.map(({ c }) => c.nom).join(', '));
  const d = DOCS_A[0].d;
  verifier('B.1 en toutes lettres : le titre, le numéro en attente, la date, les titres de blocs, la validité, le coût',
    d.titre === 'DEVIS' && egal(d.numero, { libelle: 'N°', prefixe: 'DEV-2026-', enAttente: true }) && !('rang' in d.numero)
      && d.numeroAffiche === 'DEV-2026-····' && RANG_EN_ATTENTE === '····'
      && d.enTete.date === 'Date : le jour où ce devis sera remis'
      && d.enTete.validite === `Validité de l’offre : 30${NS}jours à compter de la date du devis` && d.enTete.cout === 'Devis gratuit'
      && egal(d.titres, { client: 'Client', decompte: 'Détail des travaux' }), JSON.stringify([d.numero, d.enTete]));
  verifier('B.1 les trois marques, en toutes lettres', egal(MARQUES, {
    apercu: 'APERÇU — ce document n’est pas remis', essai: 'Document d’essai — sans valeur', exemple: 'Exemple — données inventées',
  }) && egal(d.marques, { apercu: MARQUES.apercu, essai: MARQUES.essai, exemple: null })
    && docDe('éditeur en société').d.marques.essai === null && docDe('mode exemple').d.marques.exemple === MARQUES.exemple,
  JSON.stringify(d.marques));
}

section('B.2 Les totaux viennent de la BASE ; les sous-totaux, des lignes imprimées');
{
  const { d } = docDe('les totaux de la base diffèrent');
  const net = d.totaux.rangees.find((r) => r.cle === 'net');
  /* 562,50 + 20,01 = 582,51 € par les lignes ; la base dit 582,52 €. */
  verifier('B.2 « Total HT » imprime la base (582,52 €), pas la somme des lignes (582,51 €)',
    net && net.montant === `582,52${NS}€`, JSON.stringify(net));
  verifier('B.2 …et le sous-total de la pièce, la somme des totaux de ligne imprimés (582,51 € HT)',
    d.decompte[0].sousTotal === `Sous-total : 582,51${NS}€${NS}HT`, JSON.stringify(d.decompte[0]));
  /* S21 : un poste dont le total RELU par la base (562,51 €) n'est pas celui
     du miroir (12,5 m² × 45,00 € = 562,50 €). La ligne ET le sous-total de sa
     pièce impriment le RELU : un sous-total refait par `totalLigne` (le
     miroir) ne serait plus la somme des totaux imprimés juste au-dessus — et
     sur les autres cas, où relu et miroir s'accordent, rien ne le verrait
     (mesuré par le banc des sabotages de 2c-1). */
  const releve = cas('un total relu qui n’est pas celui du miroir (B.2)', {
    lignes: [PIECE, { total_centimes: 56251 }], tva: [tvaBrute(1000, 56251, 5625)],
    devis: { total_ht_centimes: 56251, total_tva_centimes: 5625, total_ttc_centimes: 61876, total_ttc_options_centimes: 61876 },
  });
  const ri = instantaneDuDevis(releve.entrees);
  const rd = ri.ok ? documentDuDevis(ri.instantane) : null;
  verifier('B.2 un poste dont le total RELU (562,51 €) n’est pas celui du miroir (12,5 × 45,00 € = 562,50 €) : sa ligne et le '
    + 'sous-total de sa pièce impriment le relu', !!rd && rd.decompte.length === 2
    && rd.decompte[0].sousTotal === `Sous-total : 562,51${NS}€${NS}HT` && rd.decompte[1].total === `562,51${NS}€${NS}HT`,
  rd ? JSON.stringify(rd.decompte) : JSON.stringify(ri).slice(0, 300));
  /* Sur tous les cas : chaque sous-total = la somme des totaux de ligne
     imprimés sous son titre (une zone compte ses pièces). */
  const fautes = [];
  DOCS_A.forEach(({ c, d: doc }) => {
    const titres = [];
    doc.decompte.forEach((b) => {
      if (b.genre === 'zone') { titres.splice(0, titres.length, { b, somme: 0, vu: false }); return; }
      if (b.genre === 'piece') {
        const zone = titres.find((t) => t.b.genre === 'zone');
        titres.splice(0, titres.length, ...(zone ? [zone] : []), { b, somme: 0, vu: false });
        return;
      }
      if (b.genre === 'ligne') titres.forEach((t) => { t.somme += centimesDe(b.total); t.vu = true; });
      titres.forEach((t) => { t.b.attendu = t.vu ? t.somme : null; });
    });
    doc.decompte.filter((b) => b.genre === 'zone' || b.genre === 'piece').forEach((b) => {
      const imprime = b.sousTotal == null ? null : centimesDe(b.sousTotal);
      if (imprime !== (b.attendu ?? null)) fautes.push(`${c.nom} : ${b.titre} ${b.sousTotal} ≠ ${b.attendu}`);
      delete b.attendu;
    });
  });
  verifier('B.2 sur tous les cas, chaque sous-total = la somme des totaux de ligne imprimés sous son titre', fautes.length === 0,
    fautes.join(' | '));
  const opt = docDe('payant, réduction').d;
  verifier('B.2 « si toutes les options sont commandées » imprime le total de la base (1 082,81 €)',
    (opt.totaux.rangees.find((r) => r.cle === 'options') || {}).montant === `1${NS}082,81${NS}€`, JSON.stringify(opt.totaux.rangees));
  verifier('B.2 sommeDesLignesLues, en littéraux : les postes seulement, et null si un total manque',
    sommeDesLignesLues([{ type: 'poste', totalCentimes: 100 }, { type: 'option', totalCentimes: 50 }, { type: 'reserve' },
      { totalCentimes: 1 }]) === 101 && sommeDesLignesLues([{ type: 'poste', totalCentimes: null }]) === null
      && sommeDesLignesLues([]) === 0, String(sommeDesLignesLues([{ type: 'poste', totalCentimes: 100 }])));
}

section('B.3 La table des places des motifs (§4.2 bis)');
{
  /* 2c-2 (cahier §4.1, Q2 = C) : 37 « dans la page » (les 27 de 2c-1 et
     dix qui passent), 4 « hors de la page », 1 « pas encore », 1 « pas
     d'aperçu » — 43 clés, aucune du bâtiment neuf. */
  const PAGE = ['devis_client', 'devis_lignes', 'devis_taux_sans_tva', 'devis_lieu', 'devis_delai', 'devis_validite',
    'devis_acompte_nature', 'devis_cout', 'entreprise', 'identite', 'adresse_etablissement', 'conso_adresse_etablissement', 'nom_ei',
    'adresse_siege', 'conso_adresse_siege', 'registre', 'capital', 'conso_telephone', 'conso_email', 'regime_tva', 'conso_tva_intra',
    'conso_mediateur', 'conso_garantie_legale', 'conso_modalites_paiement', 'conso_modalites_execution', 'conso_reclamations',
    'frais_deplacement', 'devis_acompte_signature', 'devis_decennale', 'devis_attestation_date', 'devis_attestation', 'devis_dechets',
    'devis_dechets_rubriques', 'devis_energie', 'devis_energie_mentions', 'devis_energie_mentions_prudence', 'devis_taux_reduit_neuf'];
  const HORS_PAGE = ['devis_pour_qui', 'devis_acompte_ramene', 'devis_reduction_ramenee', 'entreprise_ancienne'];
  const PAS_ENCORE = ['conso_profession_reglementee'];
  const attendu = Object.fromEntries([...PAGE.map((k) => [k, 'page']), ...HORS_PAGE.map((k) => [k, 'hors_page']),
    ...PAS_ENCORE.map((k) => [k, 'pas_encore']), ['devis_taux_franchise', 'pas_d_apercu']]);
  verifier('B.3 PLACES_DES_MOTIFS = le tableau du §4.2 bis, écrit ici', egal(PLACES_DES_MOTIFS, attendu),
    Object.keys({ ...attendu, ...PLACES_DES_MOTIFS }).filter((k) => attendu[k] !== PLACES_DES_MOTIFS[k]).join(', '));
  const lesDeux = [...Object.keys(MOTIFS_DEVIS), ...MOTIFS.map((m) => m.cle)];
  verifier('B.3 elle couvre MOTIFS_DEVIS et MOTIFS (emetteur.js), dans les deux sens, chaque clé une fois',
    egal([...lesDeux].sort(), Object.keys(PLACES_DES_MOTIFS).sort()) && new Set(lesDeux).size === lesDeux.length,
    `${lesDeux.filter((k) => !(k in PLACES_DES_MOTIFS)).join(', ')} / ${Object.keys(PLACES_DES_MOTIFS).filter((k) => !lesDeux.includes(k)).join(', ')}`);
  verifier('B.3 compterLesPlaces, en littéraux (une clé inconnue compte « pas encore » ; « hors de la page » à part)', egal(compterLesPlaces([
    { cle: 'devis_lieu' }, { cle: 'conso_email' }, { cle: 'devis_decennale' }, { cle: 'devis_taux_franchise' }, { cle: 'inconnue' },
    null, { cle: 'toString' }, { cle: 'devis_pour_qui' }, { cle: 'conso_profession_reglementee' },
  ]), { page: 3, horsPage: 1, pasEncore: 5 }) && PAGE.length === 37 && egal(compterLesPlaces(null), { page: 0, horsPage: 0, pasEncore: 0 }),
  JSON.stringify(compterLesPlaces([{ cle: 'devis_lieu' }, { cle: 'devis_pour_qui' }])));
  verifier('B.3 la carte de l’aperçu a son nom (CARTE_APERCU)', CARTE_APERCU === 'apercu', String(CARTE_APERCU));
}

/* L'entreprise et la fiche FIXÉES, complètes, pour B.4 : seules les clés du
   DEVIS sont jugées là.
   2c-2 (cahier §4.1, BA3) : les listes que la base a vues — les assurances,
   les lieux, les signes, les sous-traitants, des lignes d'un AUTRE artisan
   comprises — sont FILTRÉES par l'entreprise du devis AVANT de composer (la
   RLS et le `.eq('pro_id')` du téléphone, rejoués : l'instantané ne garde pas
   `pro_id`), puis COMPLÉTÉES par un fabricant fixe (`cas-remise.json` ne
   porte que les colonnes de la règle). Le cas 116 (la seule décennale
   valable est celle d'un autre) le prouve : il compose avec le marqueur
   `devis_attestation`, jamais avec « à joindre ». */
const deLEntrepriseDuCas = (k) => (x) => x && (x.pro_id ?? x.proId ?? null) === k.devis.proId;
const COMPLETER_ASSURANCE = (a, n) => ({ id: `as-${n}`, libelle: null, assureur_nom: 'Assureur Témoin',
  assureur_coordonnees: '1 rue des Assureurs, Paris', couverture: 'France métropolitaine', numero_contrat: `C-${n}`,
  created_at: `2026-10-0${1 + (n % 8)}T08:00:00+00:00`, ...a });
const COMPLETER_LIEU = (l) => ({ raison_sociale: 'Recyclage témoin', adresse: '5 chemin du Témoin', code_postal: '13410', ville: 'Lambesc',
  type_installation: 'decheterie_pro', libelle: null, ...l });
const COMPLETER_LABEL = (l) => ({ organisme: 'Organisme témoin', intitule: 'Signe témoin', reference: null, ...l });
const COMPLETER_SOUS_TRAITANT = (st) => ({ raison_sociale: 'Sous-traitant témoin', siret: '00000496000019', ...st });
const listeDuCas = (k, liste, completer) => (Array.isArray(liste)
  ? liste.filter(deLEntrepriseDuCas(k)).map((x, n) => completer(x, n + 1)) : liste);
const docDuCasRemise = (k) => {
  const d = k.devis;
  const client = d.clientId ? { id: d.clientId, proId: d.proId, type: 'particulier', nom: 'Client témoin', siret: null,
    telephone: null, email: null, adresse: '1 rue du Témoin', codePostal: '13410', ville: 'Lambesc', notes: null } : null;
  return instantaneDuDevis({
    devisLu: { devis: d, lignes: k.lignes, ventilation: [] }, entreprise: ENT, emetteur: { ...EM, regime_tva: k.regime },
    assurances: listeDuCas(k, k.assurances || [], COMPLETER_ASSURANCE), tarifs: TARIFS_35, preuveTva: null,
    lieux: listeDuCas(k, k.lieux, COMPLETER_LIEU), labels: listeDuCas(k, k.labels, COMPLETER_LABEL),
    sousTraitants: listeDuCas(k, k.sousTraitants, COMPLETER_SOUS_TRAITANT),
    client, maintenant: MAINTENANT, statut: 'essai', mode: 'apercu',
  });
};

section('B.4 Marqueur ⇔ motif, sur les 237 cas de supabase/cas-remise.json (la VRAIE fonction SQL, K11)');
const DOCS_REMISE = [];
{
  const CAS = JSON.parse(lire('supabase/cas-remise.json')).cas;
  verifier('B.4 les 237 cas sont là', CAS.length === 237, String(CAS.length));
  const fautes = [];
  let apercus = 0;
  let refus = 0;
  for (const k of CAS) {
    const attendusDevis = (k.attendu || []).map((m) => m.cle).filter((c) => c in MOTIFS_DEVIS);
    let r;
    try { r = docDuCasRemise(k); } catch (e) { fautes.push(`cas ${k.n} : lève ${e.message}`); continue; }
    if (!r.ok) {
      refus += 1;
      const chiffre = k.lignes.some((l) => ['poste', 'option'].includes(typeDe(l)));
      const juste = (k.regime === 'franchise' && attendusDevis.includes('devis_taux_franchise'))
        || (k.regime == null && chiffre);
      if (!juste) fautes.push(`cas ${k.n} (${k.nom}) : refus sans raison (${k.regime})`);
      continue;
    }
    if (attendusDevis.includes('devis_taux_franchise')) fautes.push(`cas ${k.n} : devis_taux_franchise sans refus d’aperçu`);
    let doc;
    try { doc = documentDuDevis(r.instantane); } catch (e) { fautes.push(`cas ${k.n} : la composition lève ${e.message}`); continue; }
    apercus += 1;
    DOCS_REMISE.push({ k, i: r.instantane, d: doc });
    const poses = compte(doc.marqueursVus.filter((c) => c in MOTIFS_DEVIS));
    const dus = compte(attendusDevis.filter((c) => PLACES_DES_MOTIFS[c] === 'page'));
    if (!egal(poses, dus)) fautes.push(`cas ${k.n} (${k.nom}) : posés ${JSON.stringify(poses)} ≠ dus ${JSON.stringify(dus)}`);
    /* Un marqueur posé ⇒ son motif est rendu par la base (sens 1, toutes
       places confondues). */
    const horsBase = Object.keys(poses).filter((c) => !attendusDevis.includes(c));
    if (horsBase.length) fautes.push(`cas ${k.n} : marqueur sans motif ${horsBase.join(', ')}`);
  }
  verifier(`B.4 ${apercus} aperçus et ${refus} refus : chaque marqueur posé a son motif, chaque motif « dans la page » son marqueur`,
    fautes.length === 0 && apercus > 150, fautes.slice(0, 8).join(' | '));
}

/* ------------------------------------------------------------------ */
/*  B.5 — les entrées de l'en-tête (le complément de l'étape 0)          */
/* ------------------------------------------------------------------ */
const ENT_A = { ...ENT };
const ENT_B = { ...ENT, denomination: null, est_ei: true, forme_juridique: '1000', est_siege: false, tva: null,
  adresse: '3 CHEMIN DES ESSAIS', code_postal: '13410', commune: 'LAMBESC' };
const ENT_C = { ...ENT_B, est_siege: true, adresse: null };
const ENTREPRISES = [
  null, ENT_A, { ...ENT_A, nom_commercial: 'Le Mur Droit' }, { ...ENT_A, denomination: null }, { ...ENT_A, est_siege: false },
  { ...ENT_A, adresse: null }, { ...ENT_A, source: 'administration', tva: null }, { ...ENT_A, source: 'essai', maj_insee: null, verifie_le: null },
  { ...ENT_A, siret: null, siren: null, tva: null }, ENT_B, { ...ENT_B, est_ei: null }, { ...ENT_B, est_ei: null, forme_juridique: null },
  ENT_C, { ...ENT_C, est_siege: null }, { ...ENT_A, forme_juridique: '6578', tva: null }, { ...ENT_A, forme_juridique: '5202' },
  { ...ENT_A, forme_juridique: '5710' }, { ...ENT_A, forme_juridique: '5308' }, { ...ENT_A, forme_juridique: '5453' },
  { ...ENT_A, forme_juridique: '9999' },
];
const EMETTEURS = [
  null, {}, EM, { ...EM, capital_centimes: null, capital_variable: true }, { ...EM, capital_centimes: null },
  { ...EM, registre: 'rne', greffe_ville: null }, { ...EM, greffe_ville: null }, { ...EM, registre: 'aucun', greffe_ville: null },
  { ...EM, registre: null, greffe_ville: null }, { ...EM, en_liquidation: true, locataire_gerant: true }, { ...EM, regime_tva: 'franchise' },
  { ...EM, regime_tva: null }, { ...EM, siege_adresse: '1 rue du Siège', siege_code_postal: '13000', siege_ville: 'Marseille',
    etablissement_adresse: '9 rue saisie', etablissement_code_postal: '13100', etablissement_ville: 'Aix' },
  { ...EM, siege_adresse: '1 rue du Siège', siege_code_postal: null, siege_ville: 'Marseille' },
  { ...EM, denomination_ei: 'Jean Dupont EI', registre: 'rne', greffe_ville: null },
  { ...EM, garantie_commerciale_texte: null, sav_texte: null },
  { ...EM, telephone: null, email: '   ', mediateur_nom: null, mediateur_adresse: null, mediateur_site: null,
    garantie_legale_texte: null, modalites_paiement_texte: null,
    modalites_execution_texte: null, reclamations_texte: null },
];
const TARIFS_B5 = [null, { frais_deplacement_centimes: 0, frais_deplacement_texte: null }, TARIFS_35,
  { frais_deplacement_centimes: null, frais_deplacement_texte: 'selon la distance' }, { frais_deplacement_centimes: null, frais_deplacement_texte: null }];
const PREUVES_B5 = [null, PREUVE, { ...PREUVE, source: 'essai' }, { ...PREUVE, source: 'declaration', declare_le: '2026-11-09T10:00:00+00:00' },
  { ...PREUVE, siren: '000048009', numero: 'FR91000048009' }];
/* Comme la BASE range la fiche (`tient_l_emetteur` : un texte rogné de ses
   blancs ASCII, et vide → null) : la parité se juge sur ce qui peut exister. */
const commeLaBase = (e) => (e ? Object.fromEntries(Object.entries(e).map(([k, v]) => {
  if (typeof v !== 'string') return [k, v];
  const t = v.replace(/^[ \t\r\n]+|[ \t\r\n]+$/g, '');
  return [k, t === '' ? null : t];
})) : e);
/* Seules les fiches que la BASE accepte (`validerEmetteur`, le miroir de
   ses contraintes) : « RCS » sans ville du greffe est refusé
   (`emetteur_greffe_check`), et le marqueur « la ville du greffe », porté
   par la clé `registre`, n'y a pas de motif — un état qui ne peut pas
   exister ne se juge pas. */
const EMETTEURS_ACCEPTES = EMETTEURS.filter((em) => em === null || validerEmetteur(commeLaBase(em)).ok === true);
const ENTREES_B5 = [];
ENTREPRISES.forEach((en, i) => EMETTEURS_ACCEPTES.forEach((em, j) => {
  ENTREES_B5.push({
    entreprise: en, emetteur: commeLaBase(em), assurances: [DECENNALE_VALABLE], tarifs: TARIFS_B5[(i + j) % TARIFS_B5.length],
    preuveTva: PREUVES_B5[(i + 2 * j) % PREUVES_B5.length],
  });
}));

section(`B.5 Les clés de l’entreprise : enteteImprimeDetaille = le miroir d’emetteur_incomplet (${ENTREES_B5.length} entrées)`);
{
  const HORS = ['entreprise_ancienne', 'conso_profession_reglementee'];
  const fautes = [];
  const fautesTextes = [];
  for (const x of ENTREES_B5) {
    const det = enteteImprimeDetaille(x);
    const cles = [...det.identite, ...det.mentions].map((l) => l.cle).filter(Boolean).sort();
    const motifs = motifsEmetteur({ ...x, metiers: null, maintenant: new Date(MAINTENANT) }).map((m) => m.split(': ')[0])
      .filter((c) => !HORS.includes(c)).sort();
    if (!egal(cles, motifs)) fautes.push(`${JSON.stringify(cles)} ≠ ${JSON.stringify(motifs)}`);
    const ancien = enteteImprime(x);
    const garde = (l) => !l.seulementSurLeDevis;
    if (!egal(ancien.identite, det.identite.filter(garde).map((l) => l.texte))
      || !egal(ancien.mentions, det.mentions.filter(garde).map((l) => l.texte)) || ancien.source !== det.source) {
      fautesTextes.push(JSON.stringify(x).slice(0, 120));
    }
  }
  verifier('B.5 sur chaque entrée, les clés posées = les motifs du miroir, hors entreprise_ancienne et conso_profession_reglementee',
    fautes.length === 0, `${fautes.length} écart(s) : ${fautes.slice(0, 4).join(' | ')}`);
  verifier('B.5 enteteImprime = les textes d’enteteImprimeDetaille (sans les lignes « seulement sur le devis »), et la même source',
    fautesTextes.length === 0, fautesTextes.slice(0, 3).join(' | '));
  /* Le cas que la refonte a ajouté, en littéraux : une SARL (au RCS par sa
     forme) déclarée au RNE allume le motif `registre` ; le devis le montre,
     l'en-tête de « Mon entreprise » ne change pas. */
  const rne = { entreprise: ENT_A, emetteur: { ...EM, registre: 'rne', greffe_ville: null } };
  const lignes = [...enteteImprimeDetaille(rne).identite].filter((l) => l.cle === 'registre');
  verifier('B.5 une SARL déclarée au RNE : « [à compléter : où votre entreprise est immatriculée] » sur le devis seulement',
    lignes.length === 1 && lignes[0].seulementSurLeDevis === true
      && lignes[0].texte === `${PREFIXE_MANQUE}où votre entreprise est immatriculée]`
      && !enteteImprime(rne).identite.includes(lignes[0].texte)
      && motifsEmetteur({ ...rne, maintenant: new Date(MAINTENANT) }).some((m) => m.startsWith('registre: ')), JSON.stringify(lignes));
  verifier('B.5 PREFIXE_MANQUE, en toutes lettres', PREFIXE_MANQUE === '[à compléter : ', JSON.stringify(PREFIXE_MANQUE));
  verifier('B.5 les fiches écartées comme impossibles en base : « RCS sans greffe » SEULEMENT',
    EMETTEURS.length - EMETTEURS_ACCEPTES.length === 1 && !EMETTEURS_ACCEPTES.some((e) => e && e.registre === 'rcs' && !e.greffe_ville),
    EMETTEURS.filter((em) => em && validerEmetteur(commeLaBase(em)).ok !== true)
      .map((em) => JSON.stringify(validerEmetteur(commeLaBase(em)))).join(' | '));
}

section('B.6 Les mentions dues à un particulier suivent `mentionComptee`, par CLÉ');
{
  /* Une EI hors RCS, sans adresse d'établissement connue, hors du siège, sans
     n° de TVA, et une fiche qui ne dit aucun de ses contacts : TOUTES les
     mentions dues à un particulier manquent. */
  const ent = { ...ENT_B, adresse: null };
  const em = { ...EM, denomination_ei: 'Jean Témoin EI', registre: 'rne', greffe_ville: null, capital_centimes: null,
    telephone: null, email: null, mediateur_nom: null, mediateur_adresse: null, mediateur_site: null, garantie_legale_texte: null,
    modalites_paiement_texte: null, modalites_execution_texte: null, reclamations_texte: null };
  const TOUTES = ['conso_adresse_etablissement', 'conso_adresse_siege', 'conso_email', 'conso_garantie_legale', 'conso_mediateur',
    'conso_modalites_execution', 'conso_modalites_paiement', 'conso_reclamations', 'conso_telephone', 'conso_tva_intra'];
  const GARDEES_POUR_UN_PRO = ['conso_adresse_etablissement', 'conso_adresse_siege'];
  const fautes = [];
  for (const [pourQui, client] of [[null, null], ['consommateur', 'cli-1'], ['non_professionnel', 'cli-1'],
    ['professionnel_hors_activite', 'cli-1'], ['professionnel', 'cli-1'], ['professionnel', 'cli-autre']]) {
    const c = cas(`B.6 ${pourQui}`, { entreprise: ent, emetteur: em, devis: { pour_qui: pourQui, pour_qui_client: client } });
    const r = resultat(c);
    const valable = r.instantane.devis.pour_qui_valable;
    const vus = r.document.marqueursVus.filter((k) => k.startsWith('conso_')).sort();
    const attendu = valable === 'professionnel' ? GARDEES_POUR_UN_PRO : TOUTES;
    if (!egal(vus, attendu)) fautes.push(`${pourQui}/${client} : ${vus.join(', ')}`);
    const crochets = texteDeLaPage(r.document).filter((x) => x.texte.startsWith('[pour un particulier : ')).length;
    if (crochets !== attendu.length) fautes.push(`${pourQui}/${client} : ${crochets} « [pour un particulier : … ] » au lieu de ${attendu.length}`);
    if (!egal(attendu.filter((k) => mentionComptee(k, valable)), attendu)) fautes.push(`${pourQui} : mentionComptee diverge`);
  }
  verifier('B.6 pour un client « professionnel » (réponse valable) : seules les deux adresses ; pour les autres réponses, le vide, '
    + 'et la réponse donnée pour un autre client : toutes', fautes.length === 0, fautes.join(' | '));
}

section('B.7 Une assurance échue reste imprimée, suivie de son marqueur (D8)');
{
  const { d } = docDe('une assurance échue');
  const k = d.informations.findIndex((t) => t.startsWith('Responsabilité civile professionnelle — Second Assureur'));
  verifier('B.7 la ligne de l’assurance reste, et le marqueur la suit, en toutes lettres', k >= 0 && d.informations[k + 1]
    === '[à compléter : la nouvelle attestation de votre responsabilité civile professionnelle, la précédente était valable jusqu’au 01/10/2026]',
  JSON.stringify(d.informations.slice(0, 4)));
  /* 2c-2 (DÉCIDÉ, cahier §3.17) : les données des cas anciens ne changent
     pas, donc leurs pages portent désormais les marqueurs des blocs
     nouveaux (déchets, énergie). La propriété de D8 reste ENTIÈRE, et elle
     se dit autrement : le marqueur de l'assurance échue n'ajoute AUCUN
     point — la page montre exactement les points du même cas sans
     l'assurance échue (« réel, complet »). Plus stricte que « aucun
     point », qui ne vaut plus pour aucun cas ancien. */
  const pointsSans = docDe('réel, complet').d.marqueursVus;
  verifier('B.7 ce marqueur ne montre aucun point de la liste (D8 : pas de clé) — les points sont ceux du même cas sans lui',
    egal(d.marqueursVus, pointsSans) && !d.marqueursVus.includes('devis_attestation'),
    JSON.stringify([d.marqueursVus, pointsSans]));
  const sansMarqueur = ['une assurance qui finit le jour même', 'une assurance sans date', 'réel, complet']
    .filter((n) => docDe(n).d.informations.some((t) => t.includes('la nouvelle attestation')));
  verifier('B.7 aucune attestation réclamée le jour même de la fin, sans date, ni valable', sansMarqueur.length === 0, sansMarqueur.join(', '));
  const autre = documentDuDevis(instantaneDuDevis({ ...CAS_A[0].entrees, assurances: [{ ...RC_ECHUE, nature: 'autre', libelle: 'Bris de machine' },
    { ...RC_ECHUE, id: 'as-9', nature: 'decennale' }] }).instantane);
  /* 2c-2 (DÉCIDÉ, cahier §8.1, B.7) : quand la décennale est échue et que
     le marqueur du rang 11 est posé (ici `devis_decennale` : la réponse est
     vide, elle vaut « Oui »), les deux NE SE
     CUMULENT PAS — la ligne de la décennale reste, suivie du seul marqueur
     du rang 11 ; une autre nature garde le marqueur sans clé de D8. La
     phrase « … assurance décennale, la précédente… » ne se lit donc plus
     que quand le rang 11 n'est pas posé : un cas « Non » à la décennale le
     prouve, en toutes lettres. */
  const D8_BRIS = '[à compléter : la nouvelle attestation de votre assurance « Bris de machine », la précédente était valable jusqu’au 01/10/2026]';
  const D8_DEC = '[à compléter : la nouvelle attestation de votre assurance décennale, la précédente était valable jusqu’au 01/10/2026]';
  const R11 = '[à compléter : l’attestation de votre assurance décennale, ou « Non » dans « Le chantier »]';
  const nonDec = documentDuDevis(instantaneDuDevis(cas('décennale échue, « Non » au chantier', { devis: { engage_decennale: false },
    assurances: [{ ...RC_ECHUE, id: 'as-9', nature: 'decennale' }] }).entrees).instantane);
  verifier('B.7 la nature dans la phrase : « assurance « Bris de machine » » ; la décennale échue ne cumule pas D8 et le rang 11 ; '
    + '« assurance décennale » quand le rang 11 n’est pas posé',
    autre.informations.includes(D8_BRIS) && !autre.informations.includes(D8_DEC)
      && autre.informations.filter((t) => t === R11).length === 1 && autre.marqueursVus.includes('devis_decennale')
      && nonDec.informations.includes(D8_DEC) && !nonDec.informations.includes(R11)
      && !nonDec.marqueursVus.some((k) => ['devis_decennale', 'devis_attestation', 'devis_attestation_date'].includes(k)),
    JSON.stringify([autre.informations, nonDec.informations]));
}

section('B.8 Les frais de déplacement (D25), et le coût du devis');
{
  const fin = 'Facturé seulement s’il figure dans le détail des travaux.';
  const lu8 = (n) => docDe(n).d.conditions.filter((t) => t.startsWith('Tarif de déplacement') || t.startsWith('Déplacement')
    || t.includes('frais de déplacement'));
  const attendus = [
    ['réel, complet', [`Tarif de déplacement : 35,00${NS}€${NS}TTC — au-delà de 20 km. ${fin}`]],
    ['franchise, déplacement à 35 €', [`Tarif de déplacement : 35,00${NS}€ — au-delà de 20 km. ${fin}`]],
    ['déplacement en texte seul', [`Tarif de déplacement : selon la distance. ${fin}`]],
    ['déplacement offert', ['Déplacement offert']],
    ['aucun tarif', ['[à compléter : vos frais de déplacement]']],
  ];
  const fautes = attendus.filter(([n, a]) => !egal(lu8(n), a)).map(([n]) => `${n} : ${JSON.stringify(lu8(n))}`);
  verifier('B.8 la phrase des frais, en toutes lettres : « TTC » au réel seulement ; le texte de l’artisan tel quel ; « Déplacement offert » ; '
    + 'le marqueur', fautes.length === 0 && FRAIS_HORS_DU_TOTAL === fin, fautes.join(' | '));
  verifier('B.8 le marqueur des frais montre son point (frais_deplacement)', docDe('aucun tarif').d.marqueursVus.includes('frais_deplacement'),
    JSON.stringify(docDe('aucun tarif').d.marqueursVus));
  const point = documentDuDevis(instantaneDuDevis({ ...CAS_A[0].entrees,
    tarifs: { frais_deplacement_centimes: 3500, frais_deplacement_texte: 'au-delà de 20 km.' } }).instantane);
  verifier('B.8 un texte qui finit par un point ne le double pas',
    point.conditions.includes(`Tarif de déplacement : 35,00${NS}€${NS}TTC — au-delà de 20 km. ${fin}`), JSON.stringify(point.conditions));
  verifier('B.8 le coût du devis : « Devis payant : 30,00 € TTC » au réel, « Devis payant : 30,00 € » en franchise, « Devis gratuit », le marqueur',
    docDe('payant, réduction').d.enTete.cout === `Devis payant : 30,00${NS}€${NS}TTC`
      && docDe('franchise, déplacement à 35 €').d.enTete.cout === `Devis payant : 30,00${NS}€`
      && docDe('réel, complet').d.enTete.cout === 'Devis gratuit'
      && docDe('devis vide').d.enTete.cout === '[à compléter : gratuit ou payant]', '');
}

section('B.9 Le régime sur la page (§4.5) : HT et TTC au réel, rien de la TVA ailleurs, un taux une seule fois — sur ce que les TROIS '
  + 'présentations impriment');
{
  const fautes = [];
  const reel = (doc) => doc.i.emetteur && doc.i.emetteur.regime_tva === 'reel';
  const tous = [...DOCS_A, ...DOCS_REMISE];
  for (const doc of tous) {
    const nom = doc.c ? doc.c.nom : `cas-remise ${doc.k.n}`;
    const textes = texteDesTroisPages(doc.d).filter((x) => !x.chemin.startsWith('totaux.'));
    if (reel(doc)) {
      /* Chaque « € » hors des totaux est suivi de « HT » ou de « TTC » —
         sauf le capital d'une société, qui n'est pas un prix. */
      textes.forEach(({ chemin, texte }) => {
        const t = texte.replace(/au capital de [\d  ]+,\d{2} €/g, '');
        const nus = [...t.matchAll(/€(?! (HT|TTC)(?![\p{L}]))/gu)];
        if (nus.length) fautes.push(`${nom} : ${chemin} « ${texte} »`);
      });
    } else {
      const EXCEPTIONS = ['TVA non applicable, article 293 B du CGI', 'N° de TVA intracommunautaire : ', 'n° de TVA : ',
        '[à compléter : votre régime de TVA]'];
      texteDesTroisPages(doc.d).forEach(({ chemin, texte }) => {
        let t = texte;
        EXCEPTIONS.forEach((e) => { t = t.split(e).join(''); });
        if (/(?<![\p{L}])(HT|TTC|TVA)(?![\p{L}])/u.test(t)) fautes.push(`${nom} : ${chemin} « ${texte} »`);
      });
    }
    const tableau = doc.d.totaux.tableau;
    if (tableau) {
      const taux = tableau.lignes.map((l) => l[0]);
      if (new Set(taux).size !== taux.length) fautes.push(`${nom} : un taux deux fois dans le tableau`);
      doc.d.totaux.rangees.forEach((r) => { if (taux.some((x) => r.libelle.includes(x))) fautes.push(`${nom} : un taux dans « ${r.libelle} »`); });
    } else if (reel(doc) && doc.i.devis.ventilation.length) fautes.push(`${nom} : pas de tableau de TVA au réel`);
  }
  verifier(`B.9 sur ${tous.length} documents, dans ce que les trois présentations impriment (le détail, les cases et les titres des colonnes `
    + 'compris) : au réel tout montant dit HT ou TTC (hors totaux) ; en franchise et non déclaré, ni HT, '
    + 'ni TTC, ni TVA (hors la mention 293 B, le n° de TVA et le marqueur du régime) ; chaque taux une fois, dans le tableau seulement',
  fautes.length === 0, fautes.slice(0, 6).join(' | '));
  /* S28 : au réel, une option dit son HT ET son TTC — « X HT, soit Y TTC »,
     Y = X + la TVA de son taux (`tvaDe`, le miroir de `devis_tva_de`) ; une
     option offerte dit « Offert ». La règle du dessus (« tout montant dit HT
     ou TTC ») laissait passer une option réduite à son HT : seule l'empreinte
     (B.15) la voyait, et une empreinte se refige. */
  const fautesOptions = [];
  let optionsJugees = 0;
  for (const doc of tous.filter(reel)) {
    const nom = doc.c ? doc.c.nom : `cas-remise ${doc.k.n}`;
    const brutes = (doc.i.lignes || []).filter((l) => typeDe(l) === 'option');
    const imprimees = doc.d.options ? doc.d.options.lignes : [];
    if (brutes.length !== imprimees.length) {
      fautesOptions.push(`${nom} : ${brutes.length} option(s), ${imprimees.length} imprimée(s)`);
    } else {
      brutes.forEach((l, k) => {
        const t = imprimees[k].total;
        if (l.offert === true) { if (t !== 'Offert') fautesOptions.push(`${nom} : « ${t} » pour une option offerte`); return; }
        optionsJugees += 1;
        const m = new RegExp(`^(.+)${NS}HT, soit (.+)${NS}TTC$`).exec(t);
        const tva = tvaDe(l.total_centimes, l.taux_tva_centiemes);
        if (!m || tva == null || centimesDe(m[1]) !== l.total_centimes || centimesDe(m[2]) !== l.total_centimes + tva) {
          fautesOptions.push(`${nom} : « ${t} »`);
        }
      });
    }
  }
  const opt9 = docDe('payant, réduction').d;
  verifier(`B.9 au réel, chaque option dit son HT ET son TTC, « X HT, soit Y TTC » (Y = X + la TVA de son taux), sur ${optionsJugees} `
    + 'option(s) ; en toutes lettres : « 450,00 € HT, soit 495,00 € TTC »', fautesOptions.length === 0 && optionsJugees > 0
    && !!opt9.options && opt9.options.lignes[0].total === `450,00${NS}€${NS}HT, soit 495,00${NS}€${NS}TTC`,
  fautesOptions.slice(0, 4).join(' | ') || JSON.stringify(opt9.options && opt9.options.lignes[0]));
  /* S34 (banc des sabotages de 2c-2) : LE TOTAL EST CELUI DE LA BASE, sur
     CHAQUE document — la rangée « Total TTC » (« Total » hors du réel) ET le
     montant du « Bon pour accord » au-dessus de la signature du client.
     Le coût des déchets, estimé à part (Q5 = A : « compris dans les
     prix »), n'y entre jamais. Jusqu'ici, seule l'EMPREINTE (B.15) voyait
     ce coût ajouté au total : une empreinte ne dit pas quoi, et se refige. */
  const fautesTotal = [];
  let totauxJuges = 0;
  let avecCoutDechets = 0;
  for (const doc of tous) {
    const nom = doc.c ? doc.c.nom : `cas-remise ${doc.k.n}`;
    const base = doc.i.devis.total_ttc_centimes;
    if (base == null) continue;
    totauxJuges += 1;
    if (doc.i.devis.dechets_cout_centimes != null && Number(doc.i.devis.dechets_cout_centimes) > 0) avecCoutDechets += 1;
    const r = doc.d.totaux.rangees.find((x) => x.cle === 'total');
    if (!r || centimesDe(r.montant) !== Number(base)) fautesTotal.push(`${nom} : « ${r ? r.montant : 'aucun total'} » (base : ${base})`);
    const client = doc.d.signatures && doc.d.signatures.colonnes[1];
    const bon = client ? client.elements.map((e) => e.texte).find((t) => t.startsWith('Bon pour accord sur le devis n° ')) : null;
    if (!bon || centimesDe(bon.split('d’un montant de ')[1]) !== Number(base)) fautesTotal.push(`${nom} : « ${bon} » (base : ${base})`);
  }
  verifier(`B.9 sur ${totauxJuges} documents, le « Total » imprimé ET le montant du « Bon pour accord » = le total TTC de la BASE ; `
    + `le coût des déchets n’y entre jamais (${avecCoutDechets} document(s) en portent un) — S34`,
  fautesTotal.length === 0 && totauxJuges > 270 && avecCoutDechets > 0, fautesTotal.slice(0, 4).join(' | '));
  const f = docDe('franchise, sans taxe').d;
  verifier('B.9 en franchise : « Total » seul dans les totaux, aucun tableau, la mention 293 B dans l’identité',
    egal(f.totaux.rangees.map((r) => r.libelle), ['Total']) && f.totaux.tableau === null
      && f.emetteur.identite.includes('TVA non applicable, article 293 B du CGI'), JSON.stringify(f.totaux));
  const nd = docDe('non déclaré, titres').d;
  verifier('B.9 non déclaré : « Total » sans taxe, le marqueur du régime, des titres et des réserves seulement',
    egal(nd.totaux.rangees.map((r) => r.libelle), ['Total']) && nd.emetteur.identite.includes('[à compléter : votre régime de TVA]')
      && nd.decompte.every((b) => b.genre !== 'ligne'), JSON.stringify(nd.totaux));
}

section('B.10 Les unités, le pluriel, « Offert », « sans TVA », « Base HT après réduction »');
{
  const { d } = docDe('chaque unité');
  const x = (q, u) => `${q}${NS}${u} × 10,00${NS}€${NS}HT · TVA 10${NS}%`;
  const attendus = [`1${NS}m² × 45,00${NS}€${NS}HT · TVA 10${NS}%`, x('1', 'm linéaire'), x('2,5', 'm linéaires'), x('2', 'm³'),
    x('3', 'u'), x('1,5', 'h'), x('1', 'jour'), x('2', 'jours'), x('1', 'forfait'), x('2', 'forfaits')];
  verifier('B.10 le détail de chaque unité, en toutes lettres', egal(d.decompte.map((b) => b.detail), attendus),
    JSON.stringify(d.decompte.map((b) => b.detail)));
  verifier('B.10 UNITES_IMPRIMEES, en toutes lettres', egal(UNITES_IMPRIMEES, {
    m2: { singulier: 'm²', pluriel: 'm²' }, m: { singulier: 'm linéaire', pluriel: 'm linéaires' }, m3: { singulier: 'm³', pluriel: 'm³' },
    u: { singulier: 'u', pluriel: 'u' }, h: { singulier: 'h', pluriel: 'h' }, jour: { singulier: 'jour', pluriel: 'jours' },
    forfait: { singulier: 'forfait', pluriel: 'forfaits' },
  }), JSON.stringify(UNITES_IMPRIMEES));
  verifier('B.10 nombreDe : « 1 jour », « 2 jours », « 1 page », « 1 point », « 0 point », « 1,5 jour », le nombre écrit gardé',
    nombreDe(1, 'jour', 'jours') === '1 jour' && nombreDe(2, 'jour', 'jours') === '2 jours' && nombreDe(1, 'page', 'pages') === '1 page'
      && nombreDe(1, 'point', 'points') === '1 point' && nombreDe(0, 'point', 'points') === '0 point'
      && nombreDe(1.5, 'jour', 'jours', '1,5') === '1,5 jour' && nombreDe(1234, 'jour', 'jours', `1${NS}234`) === `1${NS}234 jours`
      && nombreDe(-3, 'point', 'points') === '-3 points', nombreDe(2, 'jour', 'jours'));
  const ml = DOCS_A.filter(({ d: doc }) => texteDeLaPage(doc).some(({ texte }) => /(?<![\p{L}])ml(?![\p{L}])/iu.test(texte)));
  verifier('B.10 jamais « ml »', ml.length === 0, ml.map(({ c }) => c.nom).join(', '));
  const o = docDe('payant, réduction').d;
  verifier('B.10 une ligne offerte dit « Offert » ; le tableau dit « Base HT après réduction » quand il y a une réduction, « Base HT » sinon',
    o.decompte.some((b) => b.genre === 'ligne' && b.total === 'Offert') && o.totaux.tableau.colonnes[1] === 'Base HT après réduction'
      && docDe('réel, complet').d.totaux.tableau.colonnes[1] === 'Base HT'
      && egal(o.totaux.tableau.colonnes, ['Taux', 'Base HT après réduction', 'TVA']), JSON.stringify(o.totaux.tableau));
  const z = docDe('réel, une ligne à 0').d;
  const ligne0 = z.decompte.find((b) => b.designation === 'Évacuation');
  verifier('B.10 au réel, une ligne à 0 : « sans TVA », son marqueur, et son point (devis_taux_sans_tva)',
    ligne0 && ligne0.detail.endsWith(' · sans TVA') && egal(ligne0.marqueurs, ['[à compléter : le taux de TVA de cette ligne]'])
      /* 2c-2 (DÉCIDÉ, §3.17) : les données du cas ne changent pas, donc ses
         blocs nouveaux (déchets, énergie) montrent leurs deux points ; la
         ligne à 0 en ajoute UN, le sien — exactement, ni plus ni moins. */
      && egal([...z.marqueursVus].sort(), ['devis_dechets', 'devis_energie', 'devis_taux_sans_tva'])
      && egal(docDe('réel, complet').d.marqueursVus, ['devis_dechets', 'devis_energie'])
      && egal(z.totaux.tableau.lignes.map((l) => l[0]), [`10${NS}%`, 'Sans TVA']),
    JSON.stringify([ligne0, z.marqueursVus, z.totaux.tableau]));
  const sansTauxAuReel = documentDuDevis(instantaneDuDevis({ ...CAS_A[0].entrees,
    devisLu: lu(devisBrut(), [ligneBrute({ taux_tva_centiemes: null })], []) }).instantane);
  verifier('B.10 une ligne SANS taux ne dit pas « sans TVA » et ne porte aucun marqueur (rien ne contredit le régime)',
    !sansTauxAuReel.decompte[0].detail.includes('TVA') && egal(sansTauxAuReel.decompte[0].marqueurs, []), JSON.stringify(sansTauxAuReel.decompte));
  const fnc = docDe('fourniture non comprise').d.decompte[0].detail;
  verifier('B.10 « · fourniture non comprise » et « · réparation urgente »', fnc.endsWith(' · fourniture non comprise')
    && docDe('une réparation urgente, client à titre privé').d.decompte[0].detail.endsWith(' · réparation urgente'), fnc);
}

section('B.11 L’ordre des totaux (D27)');
{
  const o = docDe('payant, réduction').d.totaux;
  verifier('B.11 avant et après la réduction, la TVA, le total, l’acompte et le reste, PUIS « options comprises »',
    egal(o.rangees.map((r) => r.cle), ['brut', 'reduction', 'net', 'tva', 'total', 'acompte', 'reste', 'options']), o.rangees.map((r) => r.cle).join(', '));
  verifier('B.11 les libellés, en toutes lettres', egal(o.rangees.map((r) => [r.libelle, r.montant, r.ton]), [
    ['Total HT avant réduction', `562,50${NS}€`, 'normal'], [`Réduction 5${NS}%`, `−${NS}28,13${NS}€`, 'normal'],
    ['Total HT', `534,37${NS}€`, 'normal'], ['TVA', `53,44${NS}€`, 'normal'], ['Total TTC', `587,81${NS}€`, 'fort'],
    [`Arrhes 30${NS}% du total, sans les options`, `176,34${NS}€`, 'normal'],
    ['Reste à payer, sans les options, avant la retenue de garantie', `411,47${NS}€`, 'normal'],
    ['Total TTC si toutes les options sont commandées', `1${NS}082,81${NS}€`, 'normal'],
  ]) && egal(o.notes, ['La réduction ne porte pas sur les options.']), JSON.stringify(o.rangees.map((r) => [r.libelle, r.montant])));
  const sn = docDe('acompte sans nature').d;
  verifier('B.11 un acompte sans nature : le marqueur à la place du mot, et son point (devis_acompte_nature)',
    sn.totaux.rangees.some((r) => r.libelle === '[à compléter : acompte ou arrhes], sans les options')
      && sn.marqueursVus.includes('devis_acompte_nature'), JSON.stringify(sn.totaux.rangees.map((r) => r.libelle)));
  verifier('B.11 rangeesImprimees ne pose la note de la réduction que s’il y a des options',
    rangeesImprimees({ ht: 900, tva: 0, ttc: 900, reduction: 100, brut: 1000, acompte: 0, ttcOptions: 900, demande: {} }, 'reel').notes.length === 0
      && rangeesImprimees({ ht: 900, tva: 0, ttc: 900, reduction: 100, brut: 1000, acompte: 0, ttcOptions: 1900, demande: {} }, 'reel',
        { nbOptions: 1 }).notes.length === 1, '');
}

section('B.12 Les blocs de droit : la grille, la suite des genres, « à joindre » ou le marqueur, les listes de « Mon entreprise »');
{
  /* 2c-2 (cahier §8.1, B.12 RÉÉCRIT ; D4, CT7, CT13). La GRILLE
     (`scripts/donnees/grille-2c-2.json`, hors de `src/`) dit, pour chaque
     réponse à « À quel titre ? », quels blocs de droit le client reçoit ;
     `droitsDuClient` (devis.js) l'écrit pour la composition. Deux écritures,
     dont une qui JUGE : elles se comparent ici, puis la composition est
     comparée à `droitsDuClient` sur CHAQUE document (cas A et 237 cas de la
     base). `verifier-mentions` juge la même grille sur son plan (947 cas
     depuis le 30/11 : l'acompte « vide » est une valeur de plus). */
  const GRILLE = JSON.parse(lire('scripts/donnees/grille-2c-2.json'));
  const avecDroit = GRILLE.lignes.filter((l) => l.droit);
  /* Des faits NEUTRES : rien ne retire un bloc (pas de neuf, pas tout
     urgent, réel, une ligne à 10 %, une à 5,5 %, un travail d'énergie). */
  const NEUTRES = [{ type: 'poste', urgence: false, tauxTvaCentiemes: 1000, totalCentimes: 1000 },
    { type: 'poste', urgence: true, tauxTvaCentiemes: 550, totalCentimes: 1000 }];
  const fautesGrille = [];
  for (const l of avecDroit) {
    for (const reponse of GRILLE.reponses) {
      const dr = droitsDuClient({ valable: reponse === 'vide' ? null : reponse, chantierNeuf: false, chantierNeufTva: false,
        regime: 'reel', lignes: NEUTRES, energieTravaux: ['isolation_combles'] });
      if (!(l.droit in dr)) fautesGrille.push(`${l.id} : « ${l.droit} » n’est pas un droit de droitsDuClient`);
      else if (dr[l.droit] !== (l.natures[reponse] !== 'aucun')) fautesGrille.push(`${l.id} / ${reponse} : ${dr[l.droit]} (grille : ${l.natures[reponse]})`);
    }
  }
  verifier(`B.12 la grille (${avecDroit.length} lignes à droit × ${GRILLE.reponses.length} réponses) = droitsDuClient, sur des faits neutres`,
    fautesGrille.length === 0 && avecDroit.length === 8 && egal(GRILLE.reponses,
      ['consommateur', 'non_professionnel', 'professionnel_hors_activite', 'professionnel', 'vide']), fautesGrille.slice(0, 6).join(' | '));

  /* LA COMPOSITION JUGÉE PAR LA GRILLE, document par document (cas A et
     237 cas de la base). L'oracle est écrit ICI, À PART de `droitsDuClient`
     (deux écritures, dont une qui juge : un oracle qui appellerait la
     fonction jugée ne verrait pas qu'on la casse — S13, S13 bis) : la
     grille dit ce que la RÉPONSE donne, puis les FAITS retirent (cahier
     §3.0) : un bâtiment neuf retire l'avis, le formulaire, l'urgence, les
     sept jours ; des lignes toutes urgentes retirent l'avis, les sept jours
     et la demande — SEULEMENT pour les réponses où la ligne « urgence » de la
     grille n'est pas « aucun », celles où Opus applique l'exception (la
     règle du rang 10 ; relecture DROIT-1 du 30/11 : avant, une petite
     entreprise hors de son activité et une réponse vide les perdaient
     aussi) ; la TVA du neuf et le régime retirent la certification ;
     « Aucun de ces travaux » retire l'énergie. */
  const TOUS = [...DOCS_A.map(({ c, i, d }) => ({ nom: c.nom, i, d })), ...DOCS_REMISE.map(({ k, i, d }) => ({ nom: `cas-remise ${k.n}`, i, d }))];
  const NATURES = Object.fromEntries(avecDroit.map((l) => [l.id, l.natures]));
  const oracle = (i) => {
    const reponse = i.devis.pour_qui_valable ?? 'vide';
    const du = (id) => NATURES[id][reponse] !== 'aucun';
    const neuf = i.devis.chantier_neuf_conso === true;
    const chiffrees = (i.lignes || []).filter((l) => l.type === 'poste' || l.type === 'option');
    const tout = chiffrees.length > 0 && chiffrees.every((l) => l.urgence === true);
    const urgentes = chiffrees.some((l) => l.urgence === true);
    const regime = i.emetteur ? i.emetteur.regime_tva : null;
    const auTaux = (t) => du('certification') && regime === 'reel' && i.devis.chantier_neuf_tva !== true
      && chiffrees.some((l) => l.taux_tva_centiemes != null && Number(l.taux_tva_centiemes) === t);
    const t = i.devis.energie_travaux;
    /* La ligne « urgence » de la grille dit À QUI l'exception des réparations
       urgentes s'applique (la règle du rang 10) : des lignes toutes urgentes
       ne retirent l'avis et les sept jours que pour ces réponses-là. */
    const exception = du('urgence');
    const avis = du('retractation_avis') && !neuf && !(tout && exception);
    const phraseUrgence = exception && !neuf && urgentes;
    return {
      avis, phraseUrgence, mixte: phraseUrgence && !tout, septJours: du('sept_jours') && !neuf && !(tout && exception),
      formulaire: du('formulaire') && !neuf, pieces: du('pieces'), certification10: auTaux(1000), certification55: auTaux(550),
      energie: du('energie') && !(Array.isArray(t) && t.length === 1 && t[0] === 'aucun'), toutUrgent: tout,
    };
  };
  const presence = [];
  for (const { nom, i, d } of TOUS) {
    const o = oracle(i);
    const attendus = {
      retractation: o.avis || o.phraseUrgence, formulaire: o.formulaire, piecesRemplacees: o.pieces,
      certification: o.certification10 || o.certification55, executionAnticipee: o.avis, energie: o.energie, signatures: true,
      dechets: i.devis.dechets_concerne !== false,
    };
    for (const [k, v] of Object.entries(attendus)) if (Boolean(d[k]) !== Boolean(v)) presence.push(`${nom} : ${k} ${d[k] ? 'imprimé' : 'absent'}`);
    /* L'avis ENTIER ou la phrase de l'urgence seule, jamais l'un pour l'autre. */
    if (d.retractation && (d.retractation.titre === OPUS_IMPRIME.titreUrgenceSeule) !== (!o.avis && o.phraseUrgence)) {
      presence.push(`${nom} : le titre de la rétractation`);
    }
    /* La certification : un modèle par taux présent (10 % puis 5,5 %). */
    if (d.certification && d.certification.enveloppes.length !== Number(o.certification10) + Number(o.certification55)) {
      presence.push(`${nom} : ${d.certification.enveloppes.length} modèle(s) de certification`);
    }
    /* Les sept jours (« Aucun paiement… »), quel que soit l'acompte (S17). */
    if (d.conditions.includes(OPUS_IMPRIME.septJours) !== o.septJours) presence.push(`${nom} : les sept jours`);
    /* La phrase mixte, en tête de l'avis, seulement sur un devis mixte — et
       dans CET ordre : l'urgence, puis « Les informations ci-dessous… »
       (S65 ; relevé par le banc : la présence seule ne voyait pas
       l'inversion). */
    const mixte = Boolean(d.retractation) && d.retractation.enveloppes[0].some((e) => e.texte === OPUS_IMPRIME.mixte);
    if (mixte !== (o.avis && o.mixte)) presence.push(`${nom} : la phrase mixte`);
    if (mixte && !(d.retractation.enveloppes[0][0].texte === OPUS_IMPRIME.urgence && d.retractation.enveloppes[0][1].texte === OPUS_IMPRIME.mixte)) {
      presence.push(`${nom} : l’ordre de la phrase de l’urgence et de la phrase mixte`);
    }
    /* Sur un devis « Oui » au neuf, AUCUNE échéance du paiement ne s'imprime
       (ni « au plus tôt le huitième jour », ni « à la signature ») : ces
       chantiers sortent des règles du code de la consommation sur les
       contrats hors établissement et à distance (L. 221-2 12° ; relecture
       DROIT-4 du 30/11), et « à la signature »
       y reste interdit (le marqueur du rang 10 le dit) — S20. */
    const echeances = [...Object.values(OPUS_IMPRIME.payableAuHuitiemeJour), ...Object.values(OPUS_IMPRIME.payableALaSignature)];
    if (i.devis.chantier_neuf_conso === true && d.conditions.some((x) => echeances.includes(x))) presence.push(`${nom} : une échéance sur un neuf`);
  }
  /* Et la règle écrite une fois dans `devis.js` donne la même chose que la
     grille sur ces documents (elle est jugée, pas l'oracle). */
  const droitsDe = (i) => droitsDuClient({
    valable: i.devis.pour_qui_valable ?? null, chantierNeuf: i.devis.chantier_neuf_conso, chantierNeufTva: i.devis.chantier_neuf_tva,
    regime: ['reel', 'franchise'].includes(i.emetteur && i.emetteur.regime_tva) ? i.emetteur.regime_tva : null,
    lignes: (i.lignes || []).map((l) => ({ id: l.id, type: typeDe(l), urgence: l.urgence, tauxTvaCentiemes: l.taux_tva_centiemes,
      totalCentimes: l.total_centimes })),
    energieTravaux: i.devis.energie_travaux,
  });
  const ecarts = TOUS.filter(({ i }) => {
    const a = oracle(i); const b = droitsDe(i);
    return ['avis', 'phraseUrgence', 'mixte', 'septJours', 'formulaire', 'pieces', 'certification10', 'certification55', 'energie', 'toutUrgent']
      .some((k) => a[k] !== b[k]);
  }).map(({ nom }) => nom);
  const vus = (k) => TOUS.filter(({ i }) => oracle(i)[k]).length;
  verifier(`B.12 sur ${TOUS.length} documents, chaque bloc de droit est imprimé EXACTEMENT quand la grille et les faits le donnent (un oracle `
    + 'écrit ici) — l’avis ou l’urgence seule, un modèle de certification par taux, les sept jours, la phrase mixte ; droitsDuClient y égale l’oracle',
  presence.length === 0 && ecarts.length === 0 && TOUS.length > 270 && vus('toutUrgent') > 0 && vus('mixte') > 0
    && TOUS.some(({ i }) => i.devis.chantier_neuf_conso === true) && vus('certification55') > 0,
  [...presence.slice(0, 5), ...ecarts.slice(0, 3).map((n) => `droitsDuClient ≠ oracle : ${n}`)].join(' | '));

  /* QUAND SE PAIE LA SOMME DEMANDÉE D'AVANCE (relecture 2c-2 du 30/11 :
     DROIT-3 et DROIT-6, deux décisions du propriétaire) — l'échéance
     attendue, écrite ICI, à part de la composition, document par document :
       - « À la signature » choisi, un acompte, et la règle du rang 10 ne le
         permet pas (elle le permet pour un client « pour son entreprise »,
         ou quand TOUTES les lignes chiffrées sont urgentes pour une réponse
         où l'exception s'applique : la ligne « urgence » de la grille) : le
         marqueur du rang 10 — sa VARIANTE « voyez « Conditions » » sur un
         devis « Oui » au neuf (DROIT-3 : « pas avant sept jours » y serait
         faux ou incomplet) ;
       - sinon, sur un devis « Oui » au neuf : rien ;
       - « À la signature » permis : « … payable à la signature du devis » ;
       - avec les sept jours : rien (ils le disent déjà) ;
       - sans eux : « … au plus tôt le huitième jour… », SAUF pour un client
         « pour son entreprise » quand l'artisan n'a pas touché « Quand le
         client paie » (vide : rien, DROIT-6 — « Ne rien imprimer »).
     Une seule phrase au plus, et le point `devis_acompte_signature` vu
     exactement quand un marqueur est posé. Chaque branche doit être vue sur
     au moins un document : sinon la règle n'est pas éprouvée. */
  const ECHEANCES_ET_MARQUEURS = [...Object.values(OPUS_IMPRIME.payableAuHuitiemeJour), ...Object.values(OPUS_IMPRIME.payableALaSignature),
    MARQUEURS_DROIT.acompteSignature.texte, MARQUEURS_DROIT.acompteSignatureNeuf.texte];
  const echeanceAttendue = (i) => {
    const dv = i.devis;
    if (dv.acompte_centiemes == null && dv.acompte_centimes == null) return { texte: null, branche: 'sans acompte' };
    const reponse = dv.pour_qui_valable ?? 'vide';
    const n = dv.acompte_nature === 'acompte' || dv.acompte_nature === 'arrhes' ? dv.acompte_nature : 'sansNature';
    const neuf = dv.chantier_neuf_conso === true;
    const o = oracle(i);
    const permis = reponse === 'professionnel' || (o.toutUrgent && NATURES.urgence[reponse] !== 'aucun');
    if (dv.acompte_a_la_signature === true && !permis) {
      return neuf ? { texte: MARQUEURS_DROIT.acompteSignatureNeuf.texte, branche: 'marqueur du neuf' }
        : { texte: MARQUEURS_DROIT.acompteSignature.texte, branche: 'marqueur ordinaire' };
    }
    if (neuf) return { texte: null, branche: 'neuf, rien' };
    if (dv.acompte_a_la_signature === true) return { texte: OPUS_IMPRIME.payableALaSignature[n], branche: 'à la signature' };
    if (o.septJours) return { texte: null, branche: 'les sept jours' };
    if (reponse === 'professionnel' && dv.acompte_a_la_signature !== false) return { texte: null, branche: 'pour son entreprise, rien de choisi' };
    return { texte: OPUS_IMPRIME.payableAuHuitiemeJour[n], branche: 'huitième jour' };
  };
  const fautesEcheance = [];
  const branchesVues = {};
  for (const { nom, i, d } of TOUS) {
    const { texte, branche } = echeanceAttendue(i);
    branchesVues[branche] = (branchesVues[branche] || 0) + 1;
    const trouvees = d.conditions.filter((x) => ECHEANCES_ET_MARQUEURS.includes(x));
    if (!egal(trouvees, texte ? [texte] : [])) fautesEcheance.push(`${nom} (${branche}) : ${JSON.stringify(trouvees)}`);
    const marqueur = texte === MARQUEURS_DROIT.acompteSignature.texte || texte === MARQUEURS_DROIT.acompteSignatureNeuf.texte;
    if (d.marqueursVus.includes('devis_acompte_signature') !== marqueur) fautesEcheance.push(`${nom} (${branche}) : le point du rang 10`);
  }
  const BRANCHES = ['marqueur du neuf', 'marqueur ordinaire', 'à la signature', 'huitième jour', 'pour son entreprise, rien de choisi',
    'les sept jours', 'neuf, rien'];
  verifier(`B.12 l’échéance de la somme demandée d’avance, document par document, par un oracle écrit ici — ${JSON.stringify(branchesVues)}`,
    fautesEcheance.length === 0 && BRANCHES.every((b) => branchesVues[b] > 0), fautesEcheance.slice(0, 5).join(' | ')
      || `branche jamais vue : ${BRANCHES.filter((b) => !(branchesVues[b] > 0)).join(', ')}`);

  /* LA SUITE DES GENRES de chaque bloc à forme FIXE, en toutes lettres
     (CT13) : une zone retirée, un genre changé, une case de plus se
     voient. Les déchets et l'énergie ne portent que du texte. */
  const sequence = (b) => b.enveloppes.map((env) => env.map((e) => e.genre).join(',')).join(' | ');
  const AVIS = 'intertitre,texte | texte | texte | texte | intertitre,texte | texte';
  const FORMES = {
    retractation: [AVIS, `texte,texte,${AVIS}`, 'texte'],
    piecesRemplacees: ['texte,texte,case,texte,case,zone_signature'],
    certification: ['texte,texte,pointilles,texte,zone,zone_signature',
      'texte,texte,pointilles,texte | texte,texte,pointilles,texte,zone,zone_signature'],
    executionAnticipee: ['case,texte'],
    formulaire: ['texte | texte | zone | zone | zone | zone | zone_signature | zone | texte'],
  };
  const genres = [];
  for (const { nom, d } of TOUS) {
    for (const [k, formes] of Object.entries(FORMES)) if (d[k] && !formes.includes(sequence(d[k]))) genres.push(`${nom} : ${k} « ${sequence(d[k])} »`);
    for (const k of ['dechets', 'energie']) if (d[k] && d[k].enveloppes.flat().some((e) => e.genre !== 'texte')) genres.push(`${nom} : ${k} hors texte`);
    if (d.retractation && d.retractation.titre === OPUS_IMPRIME.titreUrgenceSeule && sequence(d.retractation) !== 'texte') genres.push(`${nom} : urgence seule`);
    if (d.retractation && sequence(d.retractation).startsWith('texte,texte,') && !droitsDe(TOUS.find((x) => x.d === d).i).mixte) {
      genres.push(`${nom} : la phrase mixte sans devis mixte`);
    }
    const sg = d.signatures;
    const colonnes = sg && sg.colonnes.map((c) => `${c.titre}:${c.elements.map((e) => e.genre).join(',')}`);
    const okSg = sg && sg.titre === 'Signatures' && sg.pied === 'Fait en ……… exemplaires originaux.' && colonnes.length === 2
      && /^Pour l’entreprise:(texte,)?zone,zone_signature$/.test(colonnes[0]) && /^Le client:(texte,)?texte,zone,zone_signature$/.test(colonnes[1])
      && sg.colonnes.every((c) => egal(c.elements.slice(-2).map((e) => e.texte), ['Date :', 'Signature :']))
      && sg.colonnes[1].elements[sg.colonnes[1].elements.length - 3].texte.startsWith(`Bon pour accord sur le devis n° ${d.numeroAffiche} d’un montant de `);
    if (!okSg) genres.push(`${nom} : signatures ${JSON.stringify(colonnes)}`);
  }
  verifier('B.12 la suite des GENRES de chaque bloc, en toutes lettres (avis, pièces, certification, demande, formulaire, signatures) ; '
    + 'déchets et énergie : du texte seul', genres.length === 0, genres.slice(0, 5).join(' | '));

  /* LES TEXTES DES ZONES, en liste FERMÉE : une zone n'est qu'un libellé ;
     rien n'y est écrit à la place du client (S11 : « Lu et approuvé » écrit
     par Opus) — la seule mention de « Lu et approuvé » est celle du modèle,
     qui la DEMANDE au client. */
  const ZONES = [
    'Signature du consommateur précédée de la mention manuscrite « Lu et approuvé ».', 'Date :', 'Signature du client :',
    'Je/nous (*) vous notifie/notifions (*) par la présente ma/notre (*) rétractation du contrat portant sur la vente du bien (*)/pour la '
      + 'prestation de services (*) ci-dessous :',
    'Commandé le (*)/reçu le (*) :', 'Nom du (des) consommateur(s) :', 'Adresse du (des) consommateur(s) :',
    'Signature du (des) consommateur(s) (uniquement en cas de notification du présent formulaire sur papier) :',
  ];
  const zonesFausses = [];
  for (const { nom, d } of TOUS) {
    for (const k of ['retractation', 'piecesRemplacees', 'certification', 'executionAnticipee', 'formulaire', 'dechets', 'energie']) {
      if (!d[k]) continue;
      d[k].enveloppes.flat().forEach((e) => {
        if (e.genre.startsWith('zone') && !ZONES.includes(e.texte)) zonesFausses.push(`${nom} : ${k} « ${e.texte} »`);
        if (e.genre === 'case' && e.texte !== '□') zonesFausses.push(`${nom} : une case « ${e.texte} »`);
        if (e.genre === 'intertitre' && !['Droit de rétractation', 'Effets de rétractation'].includes(e.texte)) zonesFausses.push(`${nom} : intertitre`);
      });
    }
  }
  verifier('B.12 les zones, les cases et les intertitres : leurs textes en liste fermée (aucune donnée dans une zone, aucune case cochée)',
    zonesFausses.length === 0, zonesFausses.slice(0, 4).join(' | '));

  /* « À JOINDRE » XOR LE MARQUEUR DE L'ATTESTATION (S26) : la ligne de la
     décennale et un marqueur du rang 11 ne se cumulent jamais ; ni l'une ni
     l'autre quand le devis répond « Non ». La ligne n'a pas de clé : B.4 ne
     la compte pas. */
  const ligneAJoindre = OPUS_IMPRIME.decennale.replace('{assuranceDecennale}', 'assurance décennale');
  const marqueurs11 = [MARQUEURS_DROIT.decennale, MARQUEURS_DROIT.attestation, MARQUEURS_DROIT.attestationDate]
    .map((m) => m.texte.replace('{assuranceDecennale}', 'assurance décennale'));
  const xor = [];
  for (const { nom, i, d } of TOUS) {
    const a = d.informations.filter((t) => t === ligneAJoindre).length;
    const m = d.informations.filter((t) => marqueurs11.includes(t)).length;
    const attendu = i.devis.engage_decennale === false ? 0 : 1;
    if (a + m !== attendu) xor.push(`${nom} : ${a} « à joindre » et ${m} marqueur(s) (${attendu} attendu)`);
  }
  verifier('B.12 « à joindre » XOR le marqueur de l’attestation, jamais les deux, aucun des deux sur un « Non »', xor.length === 0
    && ligneAJoindre === 'Attestation d’assurance décennale de l’entreprise : à joindre à ce devis.', xor.slice(0, 4).join(' | '));

  /* « … PAYABLE(S) À LA SIGNATURE DU DEVIS » (S19) : l'exception de B.14 est
     TEXTUELLE et ne connaît pas le client ; ici, la phrase n'apparaît que
     quand la signature est PERMISE pour ce client et ces lignes. */
  const phrasesSignature = Object.values(OPUS_IMPRIME.payableALaSignature);
  const s19 = TOUS.filter(({ i, d }) => d.conditions.some((t) => phrasesSignature.includes(t))
    && !signaturePermise({ reponse: i.devis.pour_qui_valable ?? null, toutUrgent: droitsDe(i).toutUrgent }))
    .map(({ nom }) => nom);
  verifier('B.12 « … payable(s) à la signature du devis. » seulement quand la signature est permise (S19)', s19.length === 0
    && TOUS.some(({ d }) => d.conditions.some((t) => phrasesSignature.includes(t))), s19.slice(0, 4).join(' | '));

  /* LES LISTES DE « MON ENTREPRISE » (2c-2, §3.16) : un lieu en double ne
     s'imprime qu'une fois ; un lieu orphelin ou d'une autre entreprise,
     jamais ; de même pour les sous-traitants. */
  const choisit = docDe('ce que le devis choisit dans « Mon entreprise » (2c-2)').d;
  const textesD = choisit.dechets ? choisit.dechets.enveloppes.flat().map((e) => e.texte).join('\n') : '';
  const textesE = choisit.energie ? choisit.energie.enveloppes.flat().map((e) => e.texte).join('\n') : '';
  const compte = (t, x) => t.split(x).length - 1;
  verifier('B.12 un lieu choisi deux fois s’imprime une fois ; l’orphelin et celui d’une autre entreprise, jamais ; de même pour les sous-traitants',
    compte(textesD, 'Recyclage témoin lieu-2') === 1 && compte(textesD, 'Recyclage témoin lieu-1') === 1 && !textesD.includes('lieu-autre')
      && !textesD.includes('lieu-orphelin') && compte(textesE, 'Sous-traitant témoin st-2') === 1 && !textesE.includes('st-autre')
      && !textesE.includes('st-orphelin'), JSON.stringify([textesD.slice(0, 300), textesE.slice(0, 300)]));

  /* DEUX SIGNES DE MÊME FIN pour un même travail : le PREMIER dans l'ordre
     de la lecture (`created_at`, puis `id`) est nommé (CT18) ; un signe
     ÉCHU ne fait jamais dire « détient ». */
  const deuxSignes = documentDuDevis(instantaneDuDevis(cas('deux signes de même fin (2c-2)', {
    devis: { energie_travaux: ['isolation_combles'], energie_sans_label: null, energie_sous_traitance: false },
    labels: [labelBrut('lab-z', { created_at: '2026-09-01T08:00:00+00:00' }), labelBrut('lab-y', { created_at: '2026-09-01T08:00:00+00:00' }),
      labelBrut('lab-x', { created_at: '2026-10-01T08:00:00+00:00' })],
  }).entrees).instantane);
  const echu = documentDuDevis(instantaneDuDevis(cas('un signe échu (2c-2)', {
    devis: { energie_travaux: ['isolation_combles'], energie_sans_label: null, energie_sous_traitance: false },
    labels: [labelBrut('lab-e', { valide_jusquau: '2026-01-31' })],
  }).entrees).instantane);
  const tDeux = deuxSignes.energie ? deuxSignes.energie.enveloppes.flat().map((e) => e.texte).join('\n') : '';
  const tEchu = echu.energie ? echu.energie.enveloppes.flat().map((e) => e.texte).join('\n') : '';
  verifier('B.12 deux signes de même fin : le premier dans l’ordre (created_at, puis id) est nommé ; un signe échu ne fait jamais dire « détient »',
    tDeux.includes('« Signe témoin lab-y »') && !tDeux.includes('lab-z') && !tDeux.includes('lab-x')
      && !tEchu.includes('l’entreprise détient') && !tEchu.includes('lab-e'), JSON.stringify([tDeux.slice(0, 300), tEchu.slice(0, 300)]));

  /* LE BANC DES SABOTAGES DE 2c-2 (S33, S36, S36 ter, S39, S62) : ces
     défauts n'étaient vus QUE par les empreintes (B.15), qui ne disent pas
     quoi et se refigent. Chacun a désormais son ORACLE, écrit ici, à part
     des règles de `devis.js` qu'il juge, sur CHAQUE document (cas A et
     237 cas de la base). */
  const jourDe = (v) => { const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(v == null ? '' : v)); return m ? m[1] : null; };
  const ecrit = (v) => typeof v === 'string' && v.trim() !== '';
  const textesDu = (b) => (b ? b.enveloppes.flat().map((e) => e.texte) : []);

  /* S33 — « AUCUN DÉPÔT » (DROIT-R2) : imprimé si et seulement si le devis le
     dit ET que son tri ne nomme aucune sorte qui part à part (`aucune`
     seule, ou rien). Un tri qui nomme du bois ET « Aucun dépôt » : la page
     ne dit pas « rien ne quittera le chantier » (le point du lieu le dit). */
  const fautesDepot = [];
  const vusDepot = { imprime: 0, retenu: 0 };
  for (const { nom, i, d } of TOUS) {
    if (!d.dechets) continue;
    const flux = Array.isArray(i.devis.dechets_flux) ? i.devis.dechets_flux : [];
    const nommeUneSorte = flux.some((f) => f !== 'aucune');
    const attendu = i.devis.dechets_sans_depot === true && !nommeUneSorte;
    const imprime = textesDu(d.dechets).includes(OPUS_IMPRIME.dechetsAucunDepot);
    if (imprime !== attendu) fautesDepot.push(`${nom} : « Aucun dépôt » ${imprime ? 'imprimé' : 'absent'} (tri ${JSON.stringify(flux)})`);
    if (attendu) vusDepot.imprime += 1;
    if (i.devis.dechets_sans_depot === true && nommeUneSorte) vusDepot.retenu += 1;
  }
  verifier(`B.12 « Aucun dépôt : rien ne quittera le chantier. » s’imprime SI ET SEULEMENT SI le devis le dit et que son tri ne nomme `
    + `aucune sorte (S33) — ${vusDepot.imprime} fois imprimé, ${vusDepot.retenu} fois retenu par le tri`,
  fautesDepot.length === 0 && vusDepot.imprime > 0 && vusDepot.retenu > 0, fautesDepot.slice(0, 4).join(' | '));

  /* S36, S36 ter, S39 — LES PHRASES DU LABEL ET DES SOUS-TRAITANTS. L'état
     d'un travail coché se recalcule ici, à part d'`etatsDesTravaux` : un
     signe le PORTE quand sa liste le contient ; il est VALABLE au jour de
     l'instantané (`fin >= i.jour`) ; JOINT quand son justificatif est
     écrit. Alors :
       - « l’entreprise détient … » nomme un travail SSI un signe valable et
         joint le porte (couvert) ;
       - « l’entreprise ne détient pas … » le nomme SSI le devis le déclare
         sans label ET qu'aucun signe valable ne le porte — jamais un travail
         couvert, ni un « sans certificat » (S36) ;
       - un sous-traitant dit « détient … pour » EXACTEMENT les travaux
         cochés que son label porte, s'il est valable au jour, et « ne détient
         pas … pour » tous les autres (DR6, S36 ter) ;
       - la phrase des aides suit dès qu'un « ne détient pas » est imprimé,
         par l'entreprise OU par un sous-traitant, et jamais sans lui (S39).
     Les morceaux de phrase sont écrits ici en toutes lettres : un texte qui
     change se DÉCIDE (verifier-mentions 5 en tient la copie). */
  const libelleDe = (cle) => (TRAVAUX_ENERGIE.find((t) => t.cle === cle) || {}).libelle;
  const DETIENT = ' : l’entreprise détient le label ou signe de qualité ';
  const NE_DETIENT_PAS = ' : l’entreprise ne détient pas de label ou de signe de qualité ';
  const ST_DETIENT = 'détient un label ou signe de qualité pour ';
  const ST_NE_DETIENT_PAS = 'ne détient pas de label ou de signe de qualité pour ';
  const fautesLabel = [];
  const vusLabel = { couvertDeclare: 0, neDetientPas: 0, stPartiel: 0, aidesParUnSousTraitant: 0, stExpire: 0 };
  for (const { nom, i, d } of TOUS) {
    if (!d.energie) continue;
    const textes = textesDu(d.energie);
    const coches = (Array.isArray(i.devis.energie_travaux) ? i.devis.energie_travaux : []).filter((c) => libelleDe(c));
    const declares = Array.isArray(i.devis.energie_sans_label) ? i.devis.energie_sans_label : [];
    const labels = Array.isArray(i.labels) ? i.labels : [];
    const avant = (marque) => textes.filter((t) => t.includes(marque)).map((t) => t.split(marque)[0]).join(' | ');
    const detientE = avant(DETIENT);
    const neDetientE = avant(NE_DETIENT_PAS);
    let entrepriseNeDetient = false;
    for (const w of coches) {
      const lib = libelleDe(w);
      const portent = labels.filter((l) => Array.isArray(l.categories) && l.categories.includes(w));
      const valables = portent.filter((l) => jourDe(l.valide_jusquau) !== null && jourDe(l.valide_jusquau) >= i.jour);
      const couvert = valables.some((l) => ecrit(l.justificatif_chemin));
      const neDetient = declares.includes(w) && valables.length === 0;
      if (detientE.includes(lib) !== couvert) fautesLabel.push(`${nom} : « ${lib} » ${couvert ? 'couvert sans « détient »' : '« détient » sans être couvert'}`);
      if (neDetientE.includes(lib) !== neDetient) {
        fautesLabel.push(`${nom} : « ${lib} » ${neDetient ? 'sans « ne détient pas »' : '« ne détient pas » alors qu’un signe valable le porte, ou sans déclaration'}`);
      }
      if (couvert && declares.includes(w)) vusLabel.couvertDeclare += 1;
      if (neDetient) { entrepriseNeDetient = true; vusLabel.neDetientPas += 1; }
    }
    const sts = i.devis.energie_sous_traitance === true && Array.isArray(i.sous_traitants) ? i.sous_traitants : [];
    let unSousTraitantNeDetient = false;
    for (const s of sts) {
      const t = textes.find((x) => x.startsWith(`${s.raison_sociale}, SIRET `));
      if (!t) { fautesLabel.push(`${nom} : le sous-traitant « ${s.raison_sociale} » n’est pas imprimé`); continue; }
      if (s.label_detient !== true && s.label_detient !== false) continue;
      const fin = jourDe(s.label_valide_jusquau);
      const valable = s.label_detient === true && fin !== null && fin >= i.jour;
      if (s.label_detient === true && !valable) vusLabel.stExpire += 1;
      const siens = valable && Array.isArray(s.label_categories) ? coches.filter((w) => s.label_categories.includes(w)) : [];
      const autres = coches.filter((w) => !siens.includes(w));
      const morceaux = t.split(' : ').slice(1).join(' : ').split(' ; ');
      const det = morceaux.filter((m) => m.startsWith(ST_DETIENT)).join(' | ');
      const neDet = morceaux.filter((m) => m.startsWith(ST_NE_DETIENT_PAS)).join(' | ');
      for (const w of coches) {
        const lib = libelleDe(w);
        if (det.includes(lib) !== siens.includes(w)) fautesLabel.push(`${nom} : ${s.raison_sociale} ${siens.includes(w) ? 'sans' : 'avec'} « détient » pour « ${lib} »`);
        if (neDet.includes(lib) !== autres.includes(w)) fautesLabel.push(`${nom} : ${s.raison_sociale} ${autres.includes(w) ? 'sans' : 'avec'} « ne détient pas » pour « ${lib} »`);
      }
      if (autres.length) unSousTraitantNeDetient = true;
      if (siens.length && autres.length) vusLabel.stPartiel += 1;
    }
    const aides = textes.includes(OPUS_IMPRIME.energieAides);
    if (aides !== (entrepriseNeDetient || unSousTraitantNeDetient)) fautesLabel.push(`${nom} : la phrase des aides ${aides ? 'sans' : 'absente malgré un'} « ne détient pas »`);
    if (unSousTraitantNeDetient && !entrepriseNeDetient) vusLabel.aidesParUnSousTraitant += 1;
  }
  verifier('B.12 le label et les sous-traitants, jugés par un oracle : « détient » pour un travail couvert seulement ; « ne détient pas » '
    + 'pour un travail déclaré qu’aucun signe valable ne porte (jamais un couvert, S36) ; un sous-traitant, pour EXACTEMENT ce que son label '
    + `valable porte (DR6, S36 ter) ; la phrase des aides dès un « ne détient pas », de l’entreprise ou d’un sous-traitant (S39) — ${JSON.stringify(vusLabel)}`,
  fautesLabel.length === 0 && vusLabel.couvertDeclare > 0 && vusLabel.neDetientPas > 0 && vusLabel.stPartiel > 0
    && vusLabel.aidesParUnSousTraitant > 0, fautesLabel.slice(0, 4).join(' | '));

  /* S62 — LES COORDONNÉES DE L'AVIS ET DU FORMULAIRE (D9) : chaque
     coordonnée écrite dans « Mon entreprise » s'y imprime — jamais
     remplacée par « [à compléter : voir l’en-tête] » ; et quand rien ne
     manque (une société nommée, son adresse, le téléphone et l'adresse
     électronique), ce marqueur n'y paraît pas. */
  const fautesD9 = [];
  let d9Juges = 0;
  let d9Complets = 0;
  const VOIR = MARQUEURS_DROIT.voirEnTete.texte;
  for (const { nom, i, d } of TOUS) {
    const em = i.emetteur || {};
    const email = ecrit(em.email) ? em.email.trim() : null;
    const tel = ecrit(em.telephone) ? em.telephone.trim() : null;
    const ent = i.entreprise;
    const rienNeManque = Boolean(email && tel && ent && ent.est_ei !== true && ecrit(ent.denomination) && ecrit(ent.adresse));
    const avis = textesDu(d.retractation).find((t) => t.includes('vous devez nous notifier'));
    const attention = textesDu(d.formulaire).find((t) => t.startsWith('A l’attention de '));
    for (const [ou, t, avecTel] of [['avis', avis, true], ['formulaire', attention, false]]) {
      if (!t) continue;
      d9Juges += 1;
      if (rienNeManque) d9Complets += 1;
      if (email && !t.includes(email)) fautesD9.push(`${nom} : ${ou} sans l’adresse électronique écrite`);
      if (avecTel && tel && !t.includes(`tél. ${tel}`)) fautesD9.push(`${nom} : ${ou} sans le téléphone écrit`);
      if (rienNeManque && t.includes(VOIR)) fautesD9.push(`${nom} : ${ou} porte « voir l’en-tête » alors que rien ne manque`);
    }
  }
  verifier(`B.12 l’avis et le formulaire impriment chaque coordonnée écrite — jamais « voir l’en-tête » à sa place (D9, S62) — sur `
    + `${d9Juges} blocs, dont ${d9Complets} où rien ne manque`, fautesD9.length === 0 && d9Juges > 50 && d9Complets > 20,
  fautesD9.slice(0, 4).join(' | '));


  /* CONTRADICTEUR (relecture 2c-2, CTL-1) — ORACLES DE CONTENU, écrits ici,
     à part de la composition : qui l'avis et le formulaire nomment, la suite
     EXACTE de leurs textes, le modèle sous chaque préfixe de certification,
     la nature dans la phrase du paiement, le taux de la retenue, le nom sous
     « Pour l’entreprise ». */
  const fautesC = [];
  const vusC = { avis: 0, formulaire: 0, signatures: 0, cert10: 0, cert55: 0, arrhes: 0, acompte: 0, sansNature: 0, retenue: 0, clientEtranger: 0 };
  const netC = (x) => (typeof x === 'string' && x.trim() ? x.trim() : null);
  const AVT = REPRODUITS_IMPRIMES.avisType;
  const FOR = REPRODUITS_IMPRIMES.formulaire;
  const PREF = [[OPUS_IMPRIME.certificationPrefixe10, REPRODUITS_IMPRIMES.certification10[0], 'cert10'],
    [OPUS_IMPRIME.certificationPrefixe55, REPRODUITS_IMPRIMES.certification55[0], 'cert55'],
    [OPUS_IMPRIME.certificationPrefixe55Photovoltaique, REPRODUITS_IMPRIMES.certification55[0], 'cert55']];
  for (const { nom, i, d } of TOUS) {
    const ent = enteteImprimeDetaille({ entreprise: i.entreprise, emetteur: i.emetteur, assurances: i.assurances, tarifs: i.tarifs, preuveTva: i.preuve_tva });
    const p0 = ent.identite[0];
    const nomEnt = p0 && p0.genre === 'nom' && p0.cle == null ? p0.texte : null;
    const etab = (i.entreprise || i.emetteur) ? TOUT_EMETTEUR.adresseImprimee(i.entreprise, i.emetteur).etablissement.join(', ') : '';
    const cli = i.client || {};
    const etranger = (x) => (x && !(nomEnt && nomEnt.includes(x)) && !(etab && etab.includes(x)) ? x : null);
    const nomCli = etranger(netC(cli.nom));
    const adrCli = etranger(netC(cli.adresse));
    if (nomCli) vusC.clientEtranger += 1;
    const coordonnees = (ou, coord) => {
      if (nomEnt && !coord.includes(nomEnt)) fautesC.push(`${nom} : ${ou} sans le nom de l’entreprise`);
      if (etab && !coord.includes(etab)) fautesC.push(`${nom} : ${ou} sans l’adresse de l’entreprise`);
      if (nomCli && coord.includes(nomCli)) fautesC.push(`${nom} : ${ou} nomme le client`);
      if (adrCli && coord.includes(adrCli)) fautesC.push(`${nom} : ${ou} porte l’adresse du client`);
    };
    const tr = textesDu(d.retractation);
    if (tr.some((t) => t.includes('vous devez nous notifier'))) {
      vusC.avis += 1;
      const k = tr.indexOf(AVT[1]);
      const suite = k < 0 ? [] : tr.slice(k);
      const attendus = [AVT[1], AVT[2], AVT[3], null, AVT[5], AVT[6], AVT[7], AVT[8]];
      if (d.retractation.titre !== AVT[0] || suite.length !== 8 || attendus.some((a, j) => a !== null && suite[j] !== a)) {
        fautesC.push(`${nom} : l’avis n’est pas la suite EXACTE de l’avis type`);
      }
      coordonnees('l’avis', suite[3] || '');
    }
    if (d.formulaire) {
      vusC.formulaire += 1;
      const tf = textesDu(d.formulaire);
      const attendus = [FOR[1], null, FOR[3], FOR[4], FOR[5], FOR[6], FOR[7], FOR[8], FOR[9]];
      if (d.formulaire.titre !== FOR[0] || tf.length !== 9 || attendus.some((a, j) => a !== null && tf[j] !== a)) {
        fautesC.push(`${nom} : le formulaire n’est pas la suite EXACTE du modèle`);
      }
      coordonnees('le formulaire', tf[1] || '');
    }
    const colE = d.signatures && d.signatures.colonnes && d.signatures.colonnes[0];
    if (colE) {
      vusC.signatures += 1;
      const textesE = colE.elements.filter((e) => e.genre === 'texte').map((e) => e.texte);
      if (colE.titre !== OPUS_IMPRIME.signaturesEntreprise || !egal(textesE, nomEnt ? [nomEnt] : [])) {
        fautesC.push(`${nom} : « Pour l’entreprise » porte ${JSON.stringify(textesE)} au lieu de ${JSON.stringify(nomEnt)}`);
      }
    }
    if (d.certification) {
      for (const env of d.certification.enveloppes) {
        for (let j = 0; j < env.length; j += 1) {
          const p = PREF.find(([pref]) => env[j].texte === pref);
          if (!p) continue;
          vusC[p[2]] += 1;
          const modele = env.slice(j + 1, j + 4).map((e) => e.texte).join('');
          if (modele !== p[1]) fautesC.push(`${nom} : sous « ${p[0]} », un autre modèle`);
        }
      }
    }
    const natureC = i.devis.acompte_nature === 'acompte' || i.devis.acompte_nature === 'arrhes' ? i.devis.acompte_nature : 'sansNature';
    for (const s of d.conditions) {
      for (const n of ['acompte', 'arrhes', 'sansNature']) {
        if (s !== OPUS_IMPRIME.payableALaSignature[n] && s !== OPUS_IMPRIME.payableAuHuitiemeJour[n]) continue;
        vusC[n] += 1;
        if (n !== natureC) fautesC.push(`${nom} : la phrase du paiement dit « ${n} » pour un devis « ${natureC} »`);
      }
    }
    const retenues = d.conditions.filter((s) => s.startsWith('Retenue de garantie : '));
    if (i.devis.retenue_garantie_centiemes != null) {
      vusC.retenue += 1;
      const debut = `Retenue de garantie : ${TOUT_DEVIS.tauxLisible(i.devis.retenue_garantie_centiemes)} du montant de chaque acompte`;
      if (retenues.length !== 1 || !retenues[0].startsWith(debut)) fautesC.push(`${nom} : la retenue ne dit pas son taux (${JSON.stringify(retenues)})`);
    } else if (retenues.length) fautesC.push(`${nom} : une retenue sans retenue demandée`);
  }
  verifier(`B.12 (contradicteur) le CONTENU des blocs de droit, par des oracles écrits ici — ${JSON.stringify(vusC)}`,
    fautesC.length === 0 && vusC.avis > 20 && vusC.formulaire > 20 && vusC.signatures > 100 && vusC.cert10 > 0 && vusC.cert55 > 0
    && vusC.arrhes > 0 && vusC.acompte > 0 && vusC.retenue > 0 && vusC.clientEtranger > 20, fautesC.slice(0, 5).join(' | '));

  /* CONTRADICTEUR (CTL-1, suite) — déchets et énergie, sur le code JUSTE :
     le coût, l'unité, les sortes, les lieux ; chaque date « valable jusqu’au »
     du bloc énergie est celle d'un signe ou d'un sous-traitant de l'instantané,
     et chaque SIRET celui d'un sous-traitant. */
  const fautesD = [];
  const vusD = { cout: 0, unite: 0, collecte: 0, lieux: 0, dates: 0, sirets: 0 };
  const chiffresSeuls = (x) => String(x || '').replace(/\D/g, '');
  const jj = (x) => (typeof x === 'string' && /^\d{4}-\d{2}-\d{2}/.test(x) ? `${x.slice(8, 10)}/${x.slice(5, 7)}/${x.slice(0, 4)}` : null);
  for (const { nom, i, d } of TOUS) {
    const dv = i.devis;
    const td = textesDu(d.dechets);
    if (d.dechets) {
      if (dv.dechets_cout_centimes != null) {
        vusD.cout += 1;
        const c = Number(dv.dechets_cout_centimes);
        const euros = `${Math.floor(c / 100)}`.replace(/\B(?=(\d{3})+(?!\d))/g, '#');
        const attendu = `${euros},${String(c % 100).padStart(2, '0')}`;
        const lu = td.find((t) => t.startsWith('Estimation des coûts'));
        if (!lu || lu.replace(/[ \u00a0\u202f]/g, '#').indexOf(`: ${attendu}`.replace(/ /g, '#')) < 0) fautesD.push(`${nom} : coût des déchets ${lu} (attendu ${attendu})`);
      }
      const q = td.find((t) => t.startsWith('Estimation de la quantité'));
      if (q && dv.dechets_unite) {
        vusD.unite += 1;
        const bon = dv.dechets_unite === 't' ? /tonnes?\.$/ : /m³\.$/;
        if (!bon.test(q)) fautesD.push(`${nom} : unité ${q} pour ${dv.dechets_unite}`);
      }
      const col = td.find((t) => t.startsWith('Collecte séparée prévue pour : '));
      if (col) {
        vusD.collecte += 1;
        const dits = col.slice('Collecte séparée prévue pour : '.length, -1).split(', ');
        const choisis = TOUT_DEVIS.FLUX_DECHETS.filter((f) => (dv.dechets_flux || []).includes(f.cle)).map((f) => f.libelle);
        if (!egal(dits, choisis)) fautesD.push(`${nom} : sortes ${JSON.stringify(dits)} au lieu de ${JSON.stringify(choisis)}`);
      }
      for (const l of i.lieux || []) {
        vusD.lieux += 1;
        const ligne = td.find((t) => t.includes(l.raison_sociale));
        if (!ligne || !ligne.includes(l.adresse) || !ligne.includes(l.code_postal) || !ligne.includes(l.ville)) fautesD.push(`${nom} : lieu ${l.id} incomplet : ${ligne}`);
      }
    }
    if (d.energie) {
      const te = textesDu(d.energie).join(' ');
      const fins = new Set([...(i.labels || []).map((x) => jj(x.valide_jusquau)), ...(i.sous_traitants || []).map((x) => jj(x.label_valide_jusquau))].filter(Boolean));
      for (const m of te.matchAll(/valable jusqu’au (\d{2}\/\d{2}\/\d{4})/g)) {
        vusD.dates += 1;
        if (!fins.has(m[1])) fautesD.push(`${nom} : « valable jusqu’au ${m[1]} », aucune fin de l’instantané (${[...fins].join(', ')})`);
      }
      const sirets = new Set((i.sous_traitants || []).map((x) => chiffresSeuls(x.siret)));
      for (const m of te.matchAll(/SIRET ([\d \u00a0\u202f]{14,20})/g)) {
        vusD.sirets += 1;
        if (!sirets.has(chiffresSeuls(m[1]))) fautesD.push(`${nom} : SIRET ${m[1]} d’aucun sous-traitant`);
      }
    }
  }
  verifier(`B.12 (contradicteur) déchets et énergie, par des oracles écrits ici — ${JSON.stringify(vusD)}`, fautesD.length === 0
    && vusD.cout > 0 && vusD.unite > 0 && vusD.collecte > 0 && vusD.lieux > 0 && vusD.dates > 0 && vusD.sirets > 0, fautesD.slice(0, 5).join(' | '));

  /* L'ORDRE DES SORTES (épreuve du 30/11, sabotage C8). L'oracle « les
     sortes » ci-dessus attend l'ordre du CATALOGUE (`FLUX_DECHETS`), mais
     aucun document des cas ne range ses sortes dans un autre ordre :
     l'application les range à chaque appui (`ordonnerFlux`). Une
     composition qui imprimait l'ordre de la LIGNE passait donc au vert,
     B.15 compris. Or la base ne trie rien : une ligne écrite par une version
     plus ancienne ou par un client modifié peut porter un autre ordre, et la
     page doit rester la même. Un document composé ICI, hors des empreintes
     (comme ceux de B.7) : un cas qui imprime déjà une collecte, ses sortes
     remplacées par deux sortes du catalogue rangées À L'ENVERS. */
  const avecCollecte = TOUS.find(({ d }) => textesDu(d.dechets).some((t) => t.startsWith('Collecte séparée prévue pour : ')));
  const [sorteA, sorteB] = [TOUT_DEVIS.FLUX_DECHETS[1], TOUT_DEVIS.FLUX_DECHETS[5]];
  let collecteEnvers = null;
  if (avecCollecte) {
    const docEnvers = documentDuDevis({ ...avecCollecte.i, devis: { ...avecCollecte.i.devis, dechets_flux: [sorteB.cle, sorteA.cle] } });
    collecteEnvers = textesDu(docEnvers.dechets).find((t) => t.startsWith('Collecte séparée prévue pour : ')) || null;
  }
  verifier('B.12 (contradicteur) deux sortes de déchets rangées à l’envers du catalogue s’impriment dans l’ordre du catalogue '
    + '(un document composé ici, hors des empreintes)',
  !!avecCollecte && !!sorteA && !!sorteB && sorteA.cle !== sorteB.cle
    && collecteEnvers === `Collecte séparée prévue pour : ${sorteA.libelle}, ${sorteB.libelle}.`,
  `${avecCollecte ? avecCollecte.nom : 'aucun cas n’imprime de collecte'} : ${collecteEnvers}`);

  /* Et aucune place « [prochaine version d’Opus : …] » ne s'imprime plus,
     sur aucun cas (Q2 = C : pas même celle du bâtiment neuf). */
  const restent = TOUS.flatMap(({ nom, d }) => texteDeLaPage(d).filter((x) => x.texte.includes(PREFIXE_A_VENIR)).map((x) => `${nom} : ${x.texte}`));
  verifier('B.12 aucune place « [prochaine version d’Opus : …] » sur aucune page', restent.length === 0, restent.slice(0, 4).join(' | '));
}

section('B.12 bis Les marqueurs « [à compléter : …] » de la composition, en toutes lettres, avec leur point');
{
  verifier('B.12 bis chaque marqueur, son texte et la clé du point qu’il montre (la désignation : aucune, la base l’interdit vide)',
    egal(MARQUEURS, {
      client: { texte: '[à compléter : le client de ce devis]', cle: 'devis_client' },
      lieu: { texte: '[à compléter : le lieu des travaux]', cle: 'devis_lieu' },
      delai: { texte: '[à compléter : le délai d’exécution]', cle: 'devis_delai' },
      validite: { texte: '[à compléter : la durée de validité]', cle: 'devis_validite' },
      cout: { texte: '[à compléter : gratuit ou payant]', cle: 'devis_cout' },
      lignes: { texte: '[à compléter : au moins un poste chiffré]', cle: 'devis_lignes' },
      designation: { texte: '[à compléter : la désignation]', cle: null },
      nature: { texte: '[à compléter : acompte ou arrhes]', cle: 'devis_acompte_nature' },
      tauxDeLaLigne: { texte: '[à compléter : le taux de TVA de cette ligne]', cle: 'devis_taux_sans_tva' },
    }), JSON.stringify(MARQUEURS));
  /* 2c-2 (cahier §8.1, B.12 bis) : les marqueurs de DROIT, et leur clé, EN
     LITTÉRAUX — une clé changée, un texte récrit (« à la signature »
     revenu dans celui du rang 10, CT5) rougissent ici, pas seulement dans
     `verifier-mentions`. Une clé `null` : un marqueur qui ne montre aucun
     point (D8). */
  verifier('B.12 bis les marqueurs de droit de 2c-2 (mentions-devis.js), leur texte et leur clé, en toutes lettres',
    egal(MARQUEURS_DROIT, {
      acompteSignature: { texte: '[à compléter : quand se paie la somme demandée d’avance — pas avant sept jours pour ce client]',
        cle: 'devis_acompte_signature' },
      acompteSignatureNeuf: { texte: '[à compléter : quand se paie la somme demandée d’avance — voyez « Conditions »]', cle: 'devis_acompte_signature' },
      decennale: { texte: '[à compléter : l’attestation de votre {assuranceDecennale}, ou « Non » dans « Le chantier »]', cle: 'devis_decennale' },
      attestationDate: { texte: '[à compléter : la date de fin de votre attestation décennale]', cle: 'devis_attestation_date' },
      attestation: { texte: '[à compléter : l’attestation de votre {assuranceDecennale}]', cle: 'devis_attestation' },
      dechets: { texte: '[à compléter : ce que deviendront les déchets du chantier, ou « Non » si ce ne sont ni des travaux sur un '
        + 'bâtiment ni du jardinage]', cle: 'devis_dechets' },
      dechetsRubriques: { texte: '[à compléter : {rubriques} des déchets du chantier]', cle: 'devis_dechets_rubriques' },
      energie: { texte: '[à compléter : les travaux d’économies d’énergie de ce devis, ou « Aucun de ces travaux »]', cle: 'devis_energie' },
      energieMentions: { texte: '[à compléter : {manque} — label RGE et sous-traitance]', cle: 'devis_energie_mentions' },
      energieMentionsPrudence: { texte: '[à compléter : {manque} — label RGE et sous-traitance]', cle: 'devis_energie_mentions_prudence' },
      tauxReduitNeuf: { texte: '[à compléter : un taux réduit sur un bâtiment neuf — voyez « Le chantier »]', cle: 'devis_taux_reduit_neuf' },
      voirEnTete: { texte: '[à compléter : voir l’en-tête]', cle: null },
    }) && !MARQUEURS_DROIT.acompteSignature.texte.includes('à la signature')
      && !MARQUEURS_DROIT.acompteSignatureNeuf.texte.includes('à la signature'), JSON.stringify(MARQUEURS_DROIT));
  const vide = docDe('devis vide').d;
  /* 2c-2 (DÉCIDÉ) : six marqueurs de 2c-1, plus les deux des blocs
     nouveaux (déchets et énergie : la réponse vide vaut « Oui », la règle
     des rangs 13 et 14). Les marqueurs de 2c-2 et leur clé, en littéraux,
     juste dessous. */
  verifier('B.12 bis le devis vide montre les huit marqueurs du devis qui le concernent (six de 2c-1, déchets, énergie), et leurs points',
    egal([...vide.marqueursVus].filter((k) => k.startsWith('devis_')).sort(),
      ['devis_client', 'devis_cout', 'devis_dechets', 'devis_delai', 'devis_energie', 'devis_lieu', 'devis_lignes', 'devis_validite'])
      && vide.dechets && vide.dechets.enveloppes.flat().some((e) => e.texte === MARQUEURS_DROIT.dechets.texte)
      && vide.energie && vide.energie.enveloppes.flat().some((e) => e.texte === MARQUEURS_DROIT.energie.texte)
      && vide.decompteVide === MARQUEURS.lignes.texte && egal(vide.client, [MARQUEURS.client.texte])
      && vide.enTete.validite === MARQUEURS.validite.texte, JSON.stringify(vide.marqueursVus));
  const sansFiche = docDe('client au devis, fiche introuvable').d;
  verifier('B.12 bis un client au devis dont la fiche n’a pas été lue : le marqueur, mais AUCUN point (devis_client n’est pas allumé)',
    egal(sansFiche.client, [MARQUEURS.client.texte]) && !sansFiche.marqueursVus.includes('devis_client'), JSON.stringify(sansFiche.marqueursVus));
}

section('B.13 Le mode exemple');
{
  const ex = docDe('mode exemple').d;
  const exemple2 = documentDuDevis(instantaneDuDevis({ ...CAS_A[0].entrees, entreprise: { ...ENT, source: 'exemple' } }).instantane);
  const sources = [ex, exemple2].map((d) => d.emetteur.source);
  const fuites = [ex, exemple2].flatMap((d) => texteDeLaPage(d).filter(({ texte }) => /Sirene|DGFiP|INSEE|annuaire/i.test(texte)));
  verifier('B.13 la source dit « Identité inventée pour l’exemple » (en mode exemple, et pour une identité d’exemple), jamais Sirene ni DGFiP',
    egal(sources, [SOURCE_EXEMPLE, SOURCE_EXEMPLE]) && SOURCE_EXEMPLE === 'Identité inventée pour l’exemple' && fuites.length === 0,
    JSON.stringify([sources, fuites]));
}

section('B.14 Les mots (§4.8) : chaque règle, ses exceptions FERMÉES, et sa contre-épreuve');
/* Ce qui vient d'un CHAMP s'imprime tel quel (Q1, recommandation A) : on le
   MASQUE avant de juger, pour ne juger que ce qu'Opus écrit lui-même. */
function saisiesDe(i) {
  const s = [];
  const pousser = (v) => { if (typeof v === 'string' && v.trim()) s.push(v); };
  const d = i.devis || {};
  ['objet', 'lieu_adresse', 'lieu_code_postal', 'lieu_ville', 'delai_execution'].forEach((k) => pousser(d[k]));
  (i.lignes || []).forEach((l) => pousser(l.designation));
  if (i.entreprise) ['denomination', 'nom_commercial', 'adresse', 'commune', 'code_postal'].forEach((k) => pousser(i.entreprise[k]));
  if (i.emetteur) Object.values(i.emetteur).forEach(pousser);
  (i.assurances || []).forEach((a) => ['libelle', 'assureur_nom', 'assureur_coordonnees', 'couverture', 'numero_contrat'].forEach((k) => pousser(a[k])));
  if (i.tarifs) pousser(i.tarifs.frais_deplacement_texte);
  if (i.client) ['nom', 'adresse', 'ville', 'code_postal'].forEach((k) => pousser(i.client[k]));
  return [...new Set(s)].sort((a, b) => b.length - a.length);
}
const masquer = (texte, saisies) => saisies.reduce((t, s) => t.split(s).join('◆'), texte);
/* 2c-2 (DÉCIDÉ, cahier §5.6, D24 ; CT3, CT6, CT19) : la liste des mots
   n'est plus écrite ICI. Elle vit dans `scripts/donnees/mots-interdits.mjs`,
   importée par B.14 ET par `verifier-mentions` — une seule écriture, les
   mêmes frontières, des exceptions NOMMÉES (chacune avec son voisin
   refusé). Ce qui change par rapport à la liste de 2c-1, et qui est dit ici
   pour qu'on ne le prenne pas pour un affaiblissement :
     - « certifi… » couvre TOUTES ses formes (2c-1 : « certifié(e)(s) »
       seulement) — PLUS strict ; les deux modèles de l'administration et le
       titre de leur bloc sont des exceptions nommées ;
     - « Opus » perd l'exception `PREFIXE_A_VENIR` (plus aucune place « à
       venir » en 2c-2, Q2 = C) — PLUS strict ;
     - « garanti… » perd l'exception « ce que la loi dit de la retenue de
       garantie » (une place « à venir », remplie) — PLUS strict ;
     - « à la signature » gagne trois exceptions : les trois phrases EXACTES
       du paiement (`OPUS.payableALaSignature`) — une ouverture NOMMÉE, que
       B.12 tient par le CLIENT (S19 : l'exception est textuelle) ;
     - trois règles NOUVELLES : la signature électronique, une clause de
       juridiction, « joint(e) / annexé(e) à ce devis ».
   La forme 6901 (« registre ») et les trois formes « artisanales » restent
   des exceptions, prises dans `FORMES_JURIDIQUES` comme avant. */
const REGLES = MOTS_INTERDITS;
/* UN MODÈLE DE CERTIFICATION SE JUGE ENTIER (2c-2, DÉCIDÉ). La composition
   le coupe en trois éléments (`modeleCertifie` : « Je soussigné(e) », ses
   points, la suite), le gabarit en trois nœuds. Jugés un par un, la suite
   « certifie, que… » rougirait, et l'exception — le modèle EXACT de
   l'administration — ne pourrait jamais s'appliquer. Ici on REFAIT le
   modèle, l'inverse exact de `modeleCertifie`, et c'est lui qu'on juge :
   une suite sabotée (un mot changé) ne contient plus le modèle exact, et la
   règle « certifi… » la refuse. Rien d'autre n'est fusionné. */
const DEBUT_DU_MODELE = 'Je soussigné(e)';
function avecLesModelesEntiers(liste, texteDe = (x) => x.texte, refaire = (a, b, c, t) => ({ ...a, chemin: `${a.chemin}+`, texte: t })) {
  /* Dans un document, `chaines` rend aussi le GENRE de chaque élément
     (« texte », « pointilles »…) : il est sauté pour trouver les deux
     éléments qui suivent, et gardé tel quel dans la sortie. */
  const estGenre = (x) => typeof x.chemin === 'string' && x.chemin.endsWith('.genre');
  const sortie = [];
  const absorbes = new Set();
  for (let k = 0; k < liste.length; k += 1) {
    if (absorbes.has(k)) continue;
    const a = liste[k];
    if (estGenre(a) || texteDe(a) !== DEBUT_DU_MODELE) { sortie.push(a); continue; }
    const suivants = [];
    for (let j = k + 1; j < liste.length && suivants.length < 2; j += 1) if (!estGenre(liste[j])) suivants.push(j);
    const [jb, jc] = suivants;
    const [b, c] = [liste[jb], liste[jc]];
    if (b && c && /^\.{3,}$/.test(texteDe(b)) && /^\s*(\(Nom, prénoms\)\s+)?certifie,/.test(texteDe(c))) {
      const suite = texteDe(c).startsWith(' ') ? texteDe(c) : ` ${texteDe(c)}`;
      sortie.push(refaire(a, b, c, `${texteDe(a)}${texteDe(b)}${suite}`));
      absorbes.add(jb); absorbes.add(jc);
    } else sortie.push(a);
  }
  return sortie;
}
const DATE = /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b|\b\d{4}-\d{2}-\d{2}\b/;
/* Une date ne s'imprime que dans deux champs fermés : la source de
   l'identité (`maj_insee`, `verifie_le`, la date d'une preuve de TVA), et le
   marqueur d'une assurance échue (D8). */
/* 2c-2 (DÉCIDÉ, cahier §5.6) : le CHEMIN `energie` gagne les fins de
   validité d'un label — et SEULEMENT elles : chaque date de son texte doit
   suivre « valable jusqu’au ». Une autre date dans ce bloc rougit. */
const DATE_G = new RegExp(DATE.source, 'g');
const datesDeFinSeules = (texte) => [...texte.matchAll(DATE_G)].every((m) => texte.slice(0, m.index).endsWith('valable jusqu’au '));
const dateAutorisee = (chemin, texte) => chemin === 'emetteur.source' || texte.startsWith('[à compléter : la nouvelle attestation de votre ')
  || (/^energie\.enveloppes\[\d+\]\[\d+\]\.texte$/.test(chemin) && datesDeFinSeules(texte));
const juger = jugerUnMot;
{
  /* La contre-épreuve d'abord : une règle qui ne refuse rien ne garde rien,
     et une règle qui refuse la sortie juste serait affaiblie un jour. */
  const mortes = REGLES.filter((r) => !r.fautif.every((t) => juger(r, t)) || r.juste.some((t) => juger(r, t))).map((r) => r.nom);
  verifier('B.14 contre-épreuve : chaque règle refuse ses exemples fautifs et laisse passer ses exemples justes', mortes.length === 0
    && DATE.test('le 01/02/2026') && !DATE.test('C-42'), mortes.join(' | '));
  /* 2c-2 : la contre-épreuve de la liste PARTAGÉE (chaque exception
     acceptée par sa règle, son voisin refusé, sa copie égale au texte
     imprimé). */
  const fautesListe = contreEpreuvesDesMots();
  /* 15 règles depuis le banc des sabotages de 2c-2 : la marque
     d'instruction « (1) » à « (9) » (S7) s'est ajoutée aux 14. */
  verifier('B.14 la liste partagée (scripts/donnees/mots-interdits.mjs) tient sa propre contre-épreuve, et c’est elle que B.14 juge',
    fautesListe.length === 0 && REGLES === MOTS_INTERDITS && MOTS_INTERDITS.length === 15
      && MOTS_INTERDITS.some((r) => r.cle === 'marque_instruction'), fautesListe.slice(0, 4).join(' | '));

  /* 2c-2 (cahier §5.6, CT3) : `REPRODUITS` et `OPUS` sont jugés PAR L'OBJET
     EXPORTÉ — un parcours en profondeur de leurs chaînes, chaque modèle de
     certification ENTIER —, jamais par une expression sur le texte du
     fichier, jamais par les sources ni les citations (`scripts/donnees/`),
     qui ne s'impriment pas. */
  const chainesDe = (v, chemin = '') => {
    if (typeof v === 'string') return [{ chemin, texte: v }];
    if (Array.isArray(v)) return v.flatMap((x, k) => chainesDe(x, `${chemin}[${k}]`));
    if (v && typeof v === 'object') return Object.entries(v).flatMap(([k, x]) => chainesDe(x, chemin ? `${chemin}.${k}` : k));
    return [];
  };
  const jugerObjet = (objet, nom) => chainesDe(objet, nom).flatMap(({ chemin, texte }) => REGLES.filter((r) => juger(r, texte))
    .map((r) => `${chemin} : ${r.nom} « ${texte.slice(0, 80)} »`));
  const imprimes = [...jugerObjet(OPUS_IMPRIME, 'OPUS'), ...jugerObjet(REPRODUITS_IMPRIMES, 'REPRODUITS'),
    ...jugerObjet(Object.fromEntries(Object.entries(MARQUEURS_DROIT).map(([k, m]) => [k, m.texte])), 'MARQUEURS_DROIT')];
  const nbChaines = chainesDe(OPUS_IMPRIME).length + chainesDe(REPRODUITS_IMPRIMES).length;
  verifier(`B.14 les ${nbChaines} chaînes de OPUS et REPRODUITS (mentions-devis.js), et les marqueurs de droit, lues par l’objet exporté : `
    + 'aucune règle ne rougit', imprimes.length === 0 && nbChaines === 83, `${nbChaines} chaînes (83 en dur : un parcours qui ne lit plus rien rougit) ; `
    + imprimes.slice(0, 4).join(' | '));
  /* La contre-épreuve : une SOURCE de la loi rougirait (« garantie »,
     « registre »…) — c'est pourquoi B.14 ne les lit pas ; un texte d'Opus
     qui les contient rougit. */
  const sources = JSON.parse(lire('scripts/donnees/mentions-sources.json')).sources;
  const sourcesQuiRougiraient = sources.filter((x) => REGLES.some((r) => juger(r, x.texte))).length;
  const opusSabote = jugerObjet({ ...OPUS_IMPRIME, sabot: 'Travaux garantis, inscrits au registre' }, 'OPUS');
  verifier('B.14 contre-épreuve : des sources de la loi rougiraient (elles ne sont pas lues) ; un texte d’Opus qui dit « garantis » et « registre » rougit',
    sourcesQuiRougiraient > 0 && opusSabote.length === 2, `${sourcesQuiRougiraient} source(s) ; ${opusSabote.join(' | ')}`);

  /* LA COMPOSITION SUR CHAQUE CODE DE `FORMES_JURIDIQUES` — une
     énumération, pas un échantillon. */
  const parForme = Object.keys(FORMES_JURIDIQUES).map((code) => {
    const c = cas(`forme ${code}`, { entreprise: { ...ENT, forme_juridique: code, est_ei: null, denomination: 'ENTREPRISE TÉMOIN' },
      emetteur: { ...EM, denomination_ei: 'Jean Témoin EI' } });
    return { code, c, r: resultat(c) };
  });
  const formesEnEchec = parForme.filter(({ r }) => !r.document).map(({ code, r }) => `${code} : ${r.leve || r.documentLeve || JSON.stringify(r.refus)}`);
  verifier(`B.14 la composition passe sur les ${parForme.length} codes de FORMES_JURIDIQUES`, formesEnEchec.length === 0,
    formesEnEchec.slice(0, 5).join(' | '));
  const artisan = REGLES[0];
  const fautesFormes = parForme.filter(({ code, r }) => r.document && texteDeLaPage(r.document).some(({ texte }) => {
    const t = masquer(texte, saisiesDe(r.instantane));
    return ['5453', '5553', '5653'].includes(code) ? juger(artisan, t) : artisan.re.test(t);
  })).map(({ code }) => code);
  verifier('B.14 sur des entrées NEUTRES, « artisan » ne vient que des trois formes de l’INSEE (5453, 5553, 5653)', fautesFormes.length === 0
    && parForme.filter(({ code, r }) => ['5453', '5553', '5653'].includes(code)
      && texteDeLaPage(r.document).some(({ texte }) => artisan.re.test(texte))).length === 3, fautesFormes.join(', '));

  /* Les mots, sur le TEXTE de tous les documents. */
  const tous = [...DOCS_A, ...DOCS_REMISE, ...parForme.filter(({ r }) => r.document).map(({ c, r }) => ({ c, i: r.instantane, d: r.document }))];
  const fautes = [];
  for (const doc of tous) {
    const nom = doc.c ? doc.c.nom : `cas-remise ${doc.k.n}`;
    const saisies = saisiesDe(doc.i);
    for (const { chemin, texte } of avecLesModelesEntiers(texteDeLaPage(doc.d))) {
      const t = masquer(texte, saisies);
      REGLES.forEach((r) => { if (juger(r, t)) fautes.push(`${nom} : ${r.nom} dans ${chemin} « ${texte} »`); });
      if (DATE.test(t) && !dateAutorisee(chemin, texte)) fautes.push(`${nom} : une date dans ${chemin} « ${texte} »`);
    }
  }
  verifier(`B.14 sur ${tous.length} documents, aucune règle des mots ne rougit (exceptions fermées)`, fautes.length === 0,
    fautes.slice(0, 6).join(' | '));

  /* Les entrées qui disent « artisan » ressortent INTACTES. */
  const { d } = docDe('des entrées qui disent « artisan »');
  const textes = texteDeLaPage(d).map((x) => x.texte);
  const intactes = ['Pose artisanale de tomettes', 'Objet : Travaux d’artisan', 'Délai d’exécution : Selon l’artisan, avant le 12/12/2026',
    'Nom commercial : L’Artisan du carrelage', 'Modalités d’exécution : Main d’œuvre artisanale, paiement à la signature.']
    .filter((t) => !textes.includes(t));
  verifier('B.14 des entrées qui contiennent « artisan » ressortent intactes (Q1)', intactes.length === 0
    && textes.some((t) => t.startsWith('ARTISANS DU BATI — SARL coopérative artisanale')), intactes.join(' | '));

  /* Les chaînes LITTÉRALES de la composition, commentaires retirés : les
     mêmes règles (les dates mises à part : aucune n'y est écrite). */
  const code = sansCommentaires(lire('src/lib/document-devis.js'));
  /* Le code entre `${…}` d'un gabarit n'est pas du texte : il part. */
  const sansExpressions = (t) => {
    let r = '';
    for (let k = 0, prof = 0; k < t.length; k += 1) {
      if (prof === 0 && t[k] === '$' && t[k + 1] === '{') { prof = 1; k += 1; r += '◆'; continue; }
      if (prof > 0) { if (t[k] === '{') prof += 1; else if (t[k] === '}') prof -= 1; continue; }
      r += t[k];
    }
    return r;
  };
  const litteraux = [...code.matchAll(/'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)]
    .map((m) => (m[1] != null ? m[1] : sansExpressions(m[2] ?? '')));
  /* 2c-2 (DÉCIDÉ) : « certifi… » couvre désormais TOUTES ses formes, et
     deux sortes de chaînes du code ne s'impriment jamais : les messages
     d'un `throw new Error(…)` (une faute de programmation, jamais une page)
     et les NOMS des blocs du document (« certification », une clé). Elles
     sont retirées par leur RÔLE, relevé dans le code — pas par leur texte. */
  const messagesDErreur = new Set([...code.matchAll(/new Error\(\s*(?:'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`)/g)]
    .map((m) => (m[1] != null ? m[1] : sansExpressions(m[2] ?? ''))));
  const nomsDesBlocs = new Set(Object.keys(DOCS_A[0].d));
  const fautesCode = litteraux.filter((t) => !messagesDErreur.has(t) && !nomsDesBlocs.has(t))
    .flatMap((t) => REGLES.filter((r) => juger(r, t)).map((r) => `${r.nom} : « ${t} »`));
  verifier(`B.14 les ${litteraux.length} chaînes littérales de document-devis.js passent les mêmes règles`, fautesCode.length === 0
    && litteraux.length > 40, fautesCode.join(' | '));
}


section('B.16 Les aides de l’écran ne s’impriment jamais ; ni case cochée, ni exemple d’un déchet (2c-2, D25, CT15)');
{
  /* Une AIDE est un texte écrit pour l'artisan (« vous », « votre »,
     « vos »…), qui ne doit JAMAIS arriver sur le papier, où il parlerait au
     client de la place de l'artisan. Elles sont cherchées de TROIS façons
     (cahier §8.1) : une liste écrite ; un parcours en PROFONDEUR de tous les
     objets exportés de devis.js et emetteur.js ; la SORTIE des fonctions
     exportées, appelées sans argument et sur chaque devis des cas. Puis
     chacune est cherchée dans le texte de chaque page de chaque cas. */
  const MARQUES_D_AIDE = /(?<![\p{L}\p{N}_])(vous|votre|vos)(?![\p{L}\p{N}_])/iu;
  const LISTE_ECRITE = ['PHRASE_RETENUE', 'AIDE_RETENUE', 'AIDE_VALIDITE', 'AIDE_NATURE_ACOMPTE', 'AIDE_NATURE_ACOMPTE_PRO',
    'AIDE_NATURE_ACOMPTE_PRUDENCE', 'AIDE_ACOMPTE', 'AIDE_ACOMPTE_TTC', 'AIDE_REDUCTION', 'AIDE_REDUCTION_HT', 'AIDE_COUT_DEVIS',
    'AIDE_TAUX_REDUIT', 'AIDE_URGENCE', 'ECHEANCE_ACOMPTE', 'ECHEANCE_ACOMPTE_PRUDENCE', 'ECHEANCE_ACOMPTE_URGENCE',
    'AMENDE_DES_DECHETS', 'AMENDE_DE_LA_SOUS_TRAITANCE', 'AMENDE_DU_LABEL'];
  const absentes = LISTE_ECRITE.filter((k) => !(k in TOUT_DEVIS));
  const chainesProfondes = (v, vus = new Set()) => {
    if (typeof v === 'string') return [v];
    if (!v || typeof v !== 'object' || vus.has(v)) return [];
    vus.add(v);
    return (Array.isArray(v) ? v : Object.values(v)).flatMap((x) => chainesProfondes(x, vus));
  };
  const aides = new Set();
  /* Un MARQUEUR (« [à compléter : votre régime de TVA] ») parle à
     l'artisan lui aussi, entre crochets, et s'imprime sur l'aperçu À
     DESSEIN (B.4, B.12 bis) : il n'est pas une aide. */
  const MARQUEUR = /^\[(à compléter|pour un particulier) : /;
  const ajouter = (t) => { if (typeof t === 'string' && MARQUES_D_AIDE.test(t) && t.length >= 20 && !MARQUEUR.test(t)) aides.add(t); };
  /* Le module lu comme un objet ordinaire (le linter ne valide pas un accès
     calculé à un espace de noms importé). */
  const exportsDevis = { ...TOUT_DEVIS };
  LISTE_ECRITE.filter((k) => k in exportsDevis).forEach((k) => chainesProfondes(exportsDevis[k]).forEach(ajouter));
  for (const module of [TOUT_DEVIS, TOUT_EMETTEUR, TOUT_ETAPES]) {
    for (const v of Object.values(module)) {
      if (typeof v !== 'function') { chainesProfondes(v).forEach(ajouter); continue; }
      /* La SORTIE : sans argument, puis sur le devis de quelques cas (et, contradicteur, quelques formes simples). */
      const essais = [[], [true, 0], [true, 1], [true, 2], [false, 1], [false, 2], ...DOCS_A.slice(0, 12).map(({ c }) => [rowToDevis(c.brut.devis)])];
      for (const args of essais) {
        try { chainesProfondes(v(...args)).forEach(ajouter); } catch { /* une fonction qui lève n'aide pas */ }
      }
    }
  }
  /* Les MORCEAUX cherchés : chaque PHRASE de chaque aide, coupée aussi aux
     places `{…}` — une aide recopiée À MOITIÉ (sa première phrase) doit se
     voir aussi (relevé par le banc : la première version ne cherchait que
     l'aide entière). Une phrase de 30 caractères au moins, pour ne pas
     chercher un « Par prudence. ». */
  const morceaux = [...new Set([...aides].flatMap((t) => t.split(/\{[^}]+\}/))
    .flatMap((x) => x.split(/(?<=[.!?:;])\s+/)).map((x) => x.trim()).filter((m) => m.length >= 30))];
  const TOUS16 = [...DOCS_A.map(({ c, d }) => ({ nom: c.nom, d })), ...DOCS_REMISE.map(({ k, d }) => ({ nom: `cas-remise ${k.n}`, d }))];
  const imprimees = [];
  for (const { nom, d } of TOUS16) {
    /* Le CORPS d'un marqueur (« où votre entreprise est immatriculée »)
       est retiré avec ses crochets : seul ce qui reste est cherché. */
    const textes = texteDeLaPage(d).map((x) => x.texte.replace(/\[(à compléter|pour un particulier) : [^\]]*\]/g, '◆'));
    for (const m of morceaux) if (textes.some((t) => t.includes(m))) imprimees.push(`${nom} : « ${m.slice(0, 70)} »`);
  }
  verifier(`B.16 ${aides.size} aides trouvées (liste écrite, parcours en profondeur, sortie des fonctions ; au moins 59 en dur) : `
    + `aucune dans le texte des ${TOUS16.length} pages`, absentes.length === 0 && aides.size >= 59 && imprimees.length === 0,
  `${absentes.join(', ')} ${imprimees.slice(0, 4).join(' | ')}`);
  /* La contre-épreuve : une aide recopiée dans une page est vue. */
  const temoin = morceaux.find((m) => m.includes('retenue')) || morceaux[0];
  verifier('B.16 contre-épreuve : une aide recopiée dans une page est vue', [{ texte: `Conditions : ${temoin}.` }]
    .some((x) => morceaux.some((m) => x.texte.includes(m))), temoin);

  /* Une case n'est JAMAIS cochée, sur aucune page. */
  const COCHEES = /[■☒✓✔]/u;
  const cochees = TOUS16.flatMap(({ nom, d }) => texteDeLaPage(d).filter((x) => COCHEES.test(x.texte)).map((x) => `${nom} : ${x.chemin}`));
  verifier('B.16 aucune case cochée (« ■ », « ☒ », « ✓ », « ✔ ») sur aucune page ; la case est « □ » (B.12)', cochees.length === 0
    && COCHEES.test('☒') && !COCHEES.test('□'), cochees.slice(0, 4).join(' | '));

  /* Les exemples d'un déchet sont une aide de l'écran : cherchés pour les
     QUATORZE sortes (CT13 : une seule en porte aujourd'hui, mesuré). */
  const avecExemples = TOUT_DEVIS.FLUX_DECHETS.filter((f) => typeof f.exemples === 'string' && f.exemples.trim());
  const exemplesImprimes = TOUS16.flatMap(({ nom, d }) => texteDeLaPage(d)
    .filter((x) => avecExemples.some((f) => x.texte.includes(f.exemples))).map((x) => `${nom} : ${x.chemin}`));
  verifier(`B.16 les exemples d’un déchet (${avecExemples.length} sorte(s) sur ${TOUT_DEVIS.FLUX_DECHETS.length}) ne s’impriment jamais`,
    TOUT_DEVIS.FLUX_DECHETS.length === 14 && avecExemples.length >= 1 && exemplesImprimes.length === 0, exemplesImprimes.slice(0, 4).join(' | '));
}

section('B.17 Les cases d’une ligne (M1) : des oracles en toutes lettres, et le détail fait d’elles (lu dans le code)');
{
  /* POURQUOI (cahier §7.3, P3). Les cases d'une ligne (la quantité, le prix
     à l'unité, le taux de TVA, les précisions) seront les colonnes de
     « Classique ». Comparer les cases au détail ne prouverait rien : le
     détail EST fait des cases (`assemblerLeDetail`), les deux seraient
     d'accord même fausses. D'où des ORACLES écrits ICI, en toutes lettres,
     cas par cas — et, à part, la lecture du code qui dit que le détail ne
     vient que d'elles. */
  const vide = { quantite: null, prixUnitaire: null, tva: null, precisions: null };
  const unite = (q, u, prix = `10,00${NS}€${NS}HT`) => ({ quantite: `${q}${NS}${u}`, prixUnitaire: prix, tva: `10${NS}%`, precisions: null });
  const fautes = [];
  const juger = (nom, vu, attendu) => { if (!egal(vu, attendu)) fautes.push(`${nom} : ${JSON.stringify(vu)}`); };
  /* Chaque unité (le cas de B.10), au réel, à 10 %. */
  const parUnite = docDe('chaque unité').d.decompte.map((b) => b.cases);
  juger('chaque unité', parUnite, [unite('1', 'm²', `45,00${NS}€${NS}HT`), unite('1', 'm linéaire'), unite('2,5', 'm linéaires'),
    unite('2', 'm³'), unite('3', 'u'), unite('1,5', 'h'), unite('1', 'jour'), unite('2', 'jours'), unite('1', 'forfait'),
    unite('2', 'forfaits')]);
  /* Au réel, un taux à 0 : « sans TVA ». */
  const z = docDe('réel, une ligne à 0').d.decompte.find((b) => b.designation === 'Évacuation');
  juger('réel, taux à 0', z && z.cases, { quantite: `12,5${NS}m²`, prixUnitaire: `45,00${NS}€${NS}HT`, tva: 'sans TVA', precisions: null });
  /* La fourniture non comprise ; la réparation urgente. */
  juger('fourniture non comprise', docDe('fourniture non comprise').d.decompte[0].cases,
    { quantite: `12,5${NS}m²`, prixUnitaire: `45,00${NS}€${NS}HT`, tva: `10${NS}%`, precisions: 'fourniture non comprise' });
  juger('réparation urgente', docDe('une réparation urgente, client à titre privé').d.decompte[0].cases,
    { quantite: `12,5${NS}m²`, prixUnitaire: `45,00${NS}€${NS}HT`, tva: `10${NS}%`, precisions: 'réparation urgente' });
  /* Une ligne OFFERTE garde son prix à l'unité ; son total dit « Offert ». Et
     une option a ses cases, comme une ligne du détail. */
  const riche = docDe('payant, réduction, acompte, arrhes, retenue, options').d;
  const offerte = riche.decompte.find((b) => b.designation === 'Dépose');
  juger('ligne offerte', offerte && [offerte.cases, offerte.total],
    [{ quantite: `1${NS}forfait`, prixUnitaire: `150,00${NS}€${NS}HT`, tva: `20${NS}%`, precisions: null }, 'Offert']);
  juger('une option', riche.options && riche.options.lignes[0].cases,
    { quantite: `3${NS}jours`, prixUnitaire: `150,00${NS}€${NS}HT`, tva: `10${NS}%`, precisions: null });
  /* Une OPTION garde ses précisions (relecture M1, CONTROLES-1) : deux
     options, à 10 % et à 5,5 %, fourniture non comprise. */
  const deuxOptions = docDe('deux options, fourniture non comprise').d;
  juger('deux options, fourniture non comprise', deuxOptions.options && deuxOptions.options.lignes.map((l) => l.cases),
    [{ quantite: `3${NS}jours`, prixUnitaire: `150,00${NS}€${NS}HT`, tva: `10${NS}%`, precisions: 'fourniture non comprise' },
      { quantite: `2${NS}u`, prixUnitaire: `225,00${NS}€${NS}HT`, tva: `5,5${NS}%`, precisions: 'fourniture non comprise' }]);
  /* Au réel, une ligne SANS taux : aucune case de TVA (la colonne existera,
     la case restera vide). */
  const docSans = (lignes, o = {}) => documentDuDevis(instantaneDuDevis({ ...CAS_A[0].entrees, ...o,
    devisLu: lu(devisBrut(), lignes.map((l) => ligneBrute(l)), []) }).instantane);
  rangDeLigne = 0;
  juger('réel, ligne sans taux', docSans([{ taux_tva_centiemes: null }]).decompte[0].cases,
    { quantite: `12,5${NS}m²`, prixUnitaire: `45,00${NS}€${NS}HT`, tva: null, precisions: null });
  /* En franchise : le prix sans « HT », aucune TVA. */
  juger('franchise', docDe('franchise, sans taxe').d.decompte[0].cases,
    { quantite: `12,5${NS}m²`, prixUnitaire: `45,00${NS}€`, tva: null, precisions: null });
  /* Les DEUX précisions ensemble, dans cet ordre, jointes par « · » (aucun cas
     A ne les porte toutes les deux : sans ce cas, le joint ne se verrait
     nulle part). */
  rangDeLigne = 0;
  juger('fourniture ET urgence', docSans([{ fourniture_non_comprise: true, urgence: true }]).decompte[0].cases,
    { quantite: `12,5${NS}m²`, prixUnitaire: `45,00${NS}€${NS}HT`, tva: `10${NS}%`, precisions: 'fourniture non comprise · réparation urgente' });
  /* Une ligne INCOMPLÈTE (une quantité, pas de prix) : ni quantité ni prix —
     comme son détail d'Épuré, qui ne dit rien de ce qui n'est pas chiffré. */
  rangDeLigne = 0;
  const incomplete = docSans([{ prix_unitaire_centimes: null, total_centimes: null }]).decompte[0];
  juger('ligne incomplète', incomplete.cases, { ...vide, tva: `10${NS}%` });
  verifier('B.17 les cases, en toutes lettres : chaque unité, « sans TVA », la fourniture, l’urgence, les deux ensemble, une ligne offerte, '
    + 'une option, deux options avec leurs précisions, une ligne sans taux, la franchise, une ligne incomplète', fautes.length === 0,
  fautes.slice(0, 4).join(' | '));
  /* Sur TOUS les documents : chaque ligne (détail et options) a ses quatre
     cases, des chaînes ou des `null`, jamais une chaîne vide. */
  const formes = [];
  for (const { c, d } of DOCS_A) {
    const lignes = [...d.decompte.filter((b) => b.genre === 'ligne'), ...(d.options ? d.options.lignes : [])];
    for (const l of lignes) {
      const k = l.cases;
      if (!k || !egal(Object.keys(k).sort(), ['precisions', 'prixUnitaire', 'quantite', 'tva'])
        || Object.values(k).some((v) => !(v === null || (typeof v === 'string' && v !== '')))) formes.push(`${c.nom} : ${JSON.stringify(k)}`);
    }
    if (d.decompte.some((b) => b.genre !== 'ligne' && 'cases' in b)) formes.push(`${c.nom} : des cases hors d’une ligne`);
  }
  verifier('B.17 sur chaque document : chaque ligne du détail et des options a ses quatre cases (chaînes non vides ou null), et elles seules',
    formes.length === 0, formes.slice(0, 4).join(' | '));

  /* LA LECTURE DU CODE (arbre de TypeScript) : dans `document-devis.js`, la
     clé `detail` n'est posée QUE par `assemblerLeDetail(…)`, sur les `cases`
     posées dans le MÊME objet ; `assemblerLeDetail` n'est appelé QUE là ; et
     une variable `cases` ne vient QUE de `casesDeLaLigne(…)`. Sans cela, le
     détail d'Épuré et les colonnes de Classique pourraient diverger sans
     qu'aucun oracle ne le voie (le détail d'un cas qu'aucun oracle n'écrit). */
  const sf = ts.createSourceFile('document-devis.js', lire('src/lib/document-devis.js'), ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const nomDe = (prop) => (prop.name && (ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name)) ? prop.name.text : null);
  const estAppelDe = (n, nom) => !!n && ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === nom;
  const lecture = [];
  let appels = 0;
  let poses = 0;
  const visiter = (n) => {
    if (estAppelDe(n, 'assemblerLeDetail')) {
      appels += 1;
      const parent = n.parent;
      if (!(ts.isPropertyAssignment(parent) && parent.initializer === n && nomDe(parent) === 'detail')) {
        lecture.push(`assemblerLeDetail appelé hors d’une clé « detail » : ${n.getText(sf)}`);
      } else {
        const voisine = parent.parent.properties.find((q) => nomDe(q) === 'cases');
        let source = null;
        if (voisine && ts.isShorthandPropertyAssignment(voisine)) source = voisine.name.text;
        else if (voisine && ts.isPropertyAssignment(voisine)) source = voisine.initializer.getText(sf);
        const argument = n.arguments.length === 1 ? n.arguments[0].getText(sf) : null;
        if (!source || argument !== source) lecture.push(`le détail n’est pas fait des cases de SA ligne : ${parent.parent.getText(sf).slice(0, 120)}`);
      }
    }
    if (ts.isPropertyAssignment(n) && nomDe(n) === 'detail') {
      poses += 1;
      if (!estAppelDe(n.initializer, 'assemblerLeDetail')) lecture.push(`une clé « detail » posée autrement : ${n.getText(sf)}`);
    }
    if (ts.isShorthandPropertyAssignment(n) && n.name.text === 'detail') lecture.push('une clé « detail » posée par une variable');
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.EqualsToken
      && ((ts.isPropertyAccessExpression(n.left) && n.left.name.text === 'detail')
        || (ts.isElementAccessExpression(n.left) && /detail/.test(n.left.argumentExpression.getText(sf))))) {
      lecture.push(`« detail » écrit après coup : ${n.getText(sf)}`);
    }
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.name.text === 'cases' && !estAppelDe(n.initializer, 'casesDeLaLigne')) {
      lecture.push(`une variable « cases » qui ne vient pas de casesDeLaLigne : ${n.getText(sf)}`);
    }
    ts.forEachChild(n, visiter);
  };
  visiter(sf);
  verifier('B.17 dans document-devis.js, « detail » n’est posé QUE par assemblerLeDetail(cases), sur les cases de SA ligne '
    + '(casesDeLaLigne) — deux fois : une ligne du détail, une option', lecture.length === 0 && appels === 2 && poses === 2
    && !(Array.isArray(sf.parseDiagnostics) && sf.parseDiagnostics.length), `${lecture.slice(0, 3).join(' | ')} (appels ${appels}, clés ${poses})`);
}

section('B.18 Où « Classique » posera les titres des colonnes (M1) : un oracle de placement écrit ICI');
{
  /* POURQUOI (cahier §2.3, §7.3, T3 ; réponse (a) du propriétaire à Q1).
     L'oracle est écrit dans le contrôle, jamais relu dans la composition :
     les titres vont sur la première entrée de genre `ligne` du détail, puis
     sur la première qui suit chaque zone et chaque pièce (une réserve entre
     les deux ne compte pas), et sur la première ligne des options. */
  const attendusDe = (d) => {
    const attendus = [];
    let attendre = true;
    d.decompte.forEach((e, i) => {
      if (e.genre === 'zone' || e.genre === 'piece') attendre = true;
      else if (e.genre === 'ligne') { if (attendre) attendus.push(i); attendre = false; }
    });
    return attendus;
  };
  const intitulesAttendus = (reel) => ({
    designation: 'Désignation', quantite: 'Quantité', prixUnitaire: 'Prix unitaire', tva: reel ? 'TVA' : null, total: 'Total',
  });
  const juger18 = (nom, i, d, fautes) => {
    const porteurs = d.decompte.map((e, k) => ('intitules' in e ? k : null)).filter((k) => k != null);
    const attendus = attendusDe(d);
    const reel = !!(i.emetteur && i.emetteur.regime_tva === 'reel');
    if (!egal(porteurs, attendus)) fautes.push(`${nom} : ${JSON.stringify(porteurs)} au lieu de ${JSON.stringify(attendus)}`);
    if (d.decompte.some((e) => e.genre === 'ligne') && porteurs.length === 0) fautes.push(`${nom} : un détail avec des lignes, sans titres`);
    if (d.decompte.some((e) => e.genre !== 'ligne' && 'intitules' in e)) fautes.push(`${nom} : des titres hors d’une ligne`);
    const options = d.options ? d.options.lignes : [];
    const porteursOptions = options.map((e, k) => ('intitules' in e ? k : null)).filter((k) => k != null);
    if (!egal(porteursOptions, options.length ? [0] : [])) fautes.push(`${nom} : options ${JSON.stringify(porteursOptions)}`);
    [...porteurs.map((k) => d.decompte[k]), ...(options.length ? [options[0]] : [])].forEach((e) => {
      if (!egal(e.intitules, intitulesAttendus(reel))) fautes.push(`${nom} : ${JSON.stringify(e.intitules)} (réel : ${reel})`);
    });
  };
  const fautes = [];
  DOCS_A.forEach(({ c, i, d }) => juger18(c.nom, i, d, fautes));
  DOCS_REMISE.forEach(({ k, i, d }) => juger18(`cas-remise ${k.n}`, i, d, fautes));
  verifier(`B.18 sur les ${DOCS_A.length + DOCS_REMISE.length} documents (cas A et cas-remise) : les titres des colonnes là où l’oracle `
    + 'les attend, et seulement là, en toutes lettres (« TVA » au réel seulement)', fautes.length === 0, fautes.slice(0, 4).join(' | '));
  /* Les cinq exemples (ceux que l'iPhone ouvre). */
  const EX18 = await import(pathToFileURL(path.resolve('src/data/apercu-exemples.js')).href);
  const fautesEx = [];
  for (const nom of ['exempleUneLigne', 'exempleCinqPostes', 'exempleSoixanteLignes', 'exempleToutUrgent', 'exempleBatimentNeuf']) {
    const lu18 = await EX18[nom](MAINTENANT);
    const { motifs: ignores, ...entrees } = lu18 && lu18.ok ? lu18.donnees : {};
    const r = lu18 && lu18.ok ? instantaneDuDevis({ ...entrees, maintenant: MAINTENANT }) : null;
    if (!r || !r.ok) { fautesEx.push(`${nom} : ne se compose pas (${ignores ? 'motifs lus' : 'sans motifs'})`); continue; }
    /* Le logo, comme la composition le reçoit (M2) : un exemple qui en
       porterait un se compose avec lui — et H.6 le voit. Une composition qui
       lève se nomme ici (banc de l'étape 2a, S33). */
    try { juger18(nom, r.instantane, documentDuDevis(r.instantane, { logo: lu18.donnees.logo }), fautesEx); } catch (e) { fautesEx.push(`${nom} : ${e.message}`); }
  }
  verifier('B.18 les cinq exemples : les titres là où l’oracle les attend', fautesEx.length === 0, fautesEx.slice(0, 4).join(' | '));
  /* UN CAS EN TOUTES LETTRES (P18) : deux zones, une pièce, une première
     ligne INCOMPLÈTE, une réserve ENTRE DEUX LIGNES (la ligne qui la suit ne
     reçoit pas les titres : une réserve ne compte pas — le banc de l'étape
     1b l'a montré, aucun autre cas ne le voyait), une réserve entre une zone
     et sa première ligne — et la place attendue écrite à la main, pas
     seulement par l'oracle. */
  const deuxZones = cas('deux zones, une première ligne incomplète (B.18)', {
    lignes: [ZONE, PIECE, { designation: 'Ragréage', prix_unitaire_centimes: null, total_centimes: null }, {}, RESERVE,
      { designation: 'Faïence' }, { ...ZONE, designation: 'Étage' }, RESERVE, { designation: 'Peinture' },
      { ...PIECE, designation: 'Chambre' }, { designation: 'Parquet' },
      { type: 'option', designation: 'Plinthes', quantite_milliemes: 1000, unite: 'forfait', prix_unitaire_centimes: 5000,
        taux_tva_centiemes: 1000, total_centimes: 5000 },
      { type: 'option', designation: 'Seuil', quantite_milliemes: 1000, unite: 'forfait', prix_unitaire_centimes: 3000,
        taux_tva_centiemes: 1000, total_centimes: 3000 }],
  });
  const r2 = resultat(deuxZones);
  const d2 = r2.document;
  const fautes2 = [];
  if (d2) juger18(deuxZones.nom, r2.instantane, d2, fautes2);
  verifier('B.18 un cas en toutes lettres (deux zones, des réserves, une première ligne incomplète, deux options) : les titres sur les '
    + 'entrées 2, 8 et 10 du détail (pas sur la 5, qui suit une réserve), et sur la première option seulement', !!d2 && fautes2.length === 0
    && egal(d2.decompte.map((e, k) => ('intitules' in e ? k : null)).filter((k) => k != null), [2, 8, 10])
    && d2.decompte[4].genre === 'reserve' && d2.decompte[5].genre === 'ligne'
    && d2.decompte[2].cases.prixUnitaire === null && 'intitules' in d2.options.lignes[0] && !('intitules' in d2.options.lignes[1]),
  `${r2.leve || r2.documentLeve || (r2.refus ? JSON.stringify(r2.refus).slice(0, 160) : '')} ${fautes2.join(' | ')}`);
}

/* ================================================================== */
/*  C. LE GABARIT HTML                                                  */
/* ================================================================== */

/* LES LISTES POSITIVES (§4.4), écrites ICI et pas lues dans le gabarit : un
   oracle qui serait le code ne garderait rien (K11). */
/* M2 (étape 2a) : `img` entre dans la liste — UNE image, le logo de
   l'entreprise, jugée plus bas (`jugerLogo`) : seul enfant d'un `.logo-bloc`,
   `alt=""`, une adresse `data:` du type annoncé et pas plus longue que la
   limite LUE dans `schema.sql`. */
const ELEMENTS_PERMIS = ['html', 'head', 'meta', 'title', 'style', 'body', 'div', 'span', 'p', 'table', 'thead', 'tbody', 'tr', 'th',
  'td', 'svg', 'rect', 'polygon', 'img'];
const ATTRIBUTS_PERMIS = {
  '*': ['class', 'aria-hidden'],
  html: ['lang'],
  meta: ['charset'],
  svg: ['xmlns', 'viewbox', 'width', 'height', 'preserveaspectratio'],
  rect: ['x', 'y', 'width', 'height', 'fill'],
  polygon: ['points', 'fill'],
  img: ['src', 'alt'],
};
/* L'IMAGE DU LOGO, jugée (C.3 / C.4) : au plus UNE `<img>`, seul enfant d'un
   `.logo-bloc` qui n'a qu'elle, sa seule classe `logo`, ses attributs en
   minuscules, `alt=""`, et `src` = EXACTEMENT `data:image/png;base64,` ou
   `data:image/jpeg;base64,` suivi d'un base64 strict (sans blanc, longueur
   multiple de 4, au plus la limite lue dans `schema.sql`) dont les premiers
   octets décodés sont ceux du type. Un `.logo-bloc` sans image est refusé. */
function jugerLogo(elements, fautes) {
  const images = elements.filter((e) => e.nom === 'img');
  if (images.length > 1) fautes.push(`${images.length} <img> (une au plus : le logo)`);
  for (const img of images) {
    for (const [a] of img.attributs) if (a !== a.toLowerCase()) fautes.push(`l’attribut « ${a} » de <img> n’est pas en minuscules`);
    if (!egal(classesDe(img), ['logo'])) fautes.push(`<img> sans la seule classe « logo » (« ${classesDe(img).join(' ')} »)`);
    const attr = (n) => { const x = img.attributs.find(([a]) => a.toLowerCase() === n); return x ? x[1] : undefined; };
    if (attr('alt') !== '') fautes.push(`<img> : alt doit valoir "" (« ${attr('alt')} »)`);
    const src = attr('src');
    const m = typeof src === 'string' ? /^data:(image\/png|image\/jpeg);base64,([A-Za-z0-9+/]*={0,2})$/.exec(src) : null;
    if (!m) { fautes.push(`<img> : src n’est pas une adresse data:image/png ou data:image/jpeg en base64 strict (« ${String(src).slice(0, 40)} »)`); }
    else {
      const b64 = m[2];
      if (b64.length === 0 || b64.length % 4 !== 0) fautes.push(`<img> : un base64 de ${b64.length} caractères (un multiple de 4, non vide)`);
      if (LIMITE_LUE_DANS_LE_SCHEMA == null || b64.length > LIMITE_LUE_DANS_LE_SCHEMA) fautes.push(`<img> : un base64 au-delà de la limite lue dans schema.sql (${b64.length})`);
      const debut = [...Buffer.from(b64.slice(0, 16), 'base64')];
      const attendu = DEBUTS_DU_LOGO[m[1]];
      if (!attendu.every((o, k) => debut[k] === o)) fautes.push(`<img> : les premiers octets ne sont pas ceux de ${m[1]}`);
    }
    const parent = img.parent;
    if (!parent || parent.nom !== 'div' || !egal(classesDe(parent), ['logo-bloc']) || parent.enfants.length !== 1) {
      fautes.push('<img> n’est pas le SEUL enfant d’un div.logo-bloc qui n’a qu’elle');
    }
  }
  for (const b of elements.filter((e) => aLaClasse(e, 'logo-bloc'))) {
    if (!(b.enfants.length === 1 && b.enfants[0].nom === 'img')) fautes.push('un .logo-bloc sans son image');
  }
}
const XMLNS_SVG = 'http://www.w3.org/2000/svg';
const PALETTE_ATTENDUE = { encre: '#1A1B19', gris: '#6A665C', filet: '#CFC9BB', orangeLire: '#B14212', orangeBande: '#E85C1F' };
const PROPRIETES_PERMISES = ['font-family', 'font-size', 'font-weight', 'font-style', 'font-variant-numeric', 'font-feature-settings',
  'line-height', 'color', 'text-align', 'text-transform', 'letter-spacing', 'white-space', 'overflow-wrap', 'word-break', 'hyphens',
  '-webkit-text-size-adjust', 'width', 'min-width', 'max-width', 'max-height', 'vertical-align', 'display', 'table-layout', 'border-collapse',
  'border-spacing', 'box-sizing', 'visibility', 'position', 'left', 'right', 'top', 'bottom', 'break-inside', 'page-break-inside',
  'break-before', 'page-break-before', 'break-after', 'page-break-after', 'orphans', 'widows'];
const proprietePermise = (p) => PROPRIETES_PERMISES.includes(p) || /^(margin|padding)(-(top|right|bottom|left))?$/.test(p)
  || /^border(-(top|right|bottom|left))?(-(width|style|color))?$/.test(p);
/* Les mots-clés permis, propriété par propriété ; une propriété absente n'en
   permet aucun. */
const MOTS_CLES = {
  display: ['block', 'inline', 'inline-block', 'table', 'table-row', 'table-cell', 'none'],
  position: ['relative', 'absolute'],
  hyphens: ['manual'],
  visibility: ['hidden', 'visible'],
  'border-collapse': ['collapse', 'separate'],
  'table-layout': ['fixed', 'auto'],
  'white-space': ['nowrap', 'normal'],
  'text-align': ['left', 'right', 'center'],
  'vertical-align': ['top', 'bottom', 'middle', 'baseline'],
  'overflow-wrap': ['anywhere', 'normal', 'break-word'],
  'word-break': ['normal'],
  'font-style': ['normal'],
  'font-variant-numeric': ['tabular-nums'],
  'text-transform': ['none'],
  'box-sizing': ['border-box', 'content-box'],
};
['break-inside', 'page-break-inside', 'break-before', 'page-break-before', 'break-after', 'page-break-after']
  .forEach((p) => { MOTS_CLES[p] = ['avoid', 'auto']; });
const NOMBRES_SANS_UNITE = ['line-height', 'font-weight', 'orphans', 'widows'];
const UNITES_PERMISES = ['pt', 'mm', 'em'];

/* LE CSS, LU PAR JETONS (K14) : un échappement, un commentaire, une
   fonction, un `!` se voient comme des jetons — pas une expression qui lit
   une règle « comme on l'a écrite ». */
function jetonsCss(css, fautes) {
  const j = [];
  let k = 0;
  while (k < css.length) {
    const c = css[k];
    const reste = css.slice(k);
    if (/\s/.test(c)) { k += 1; continue; }
    if (c === '\\') { fautes.push('un échappement « \\ »'); k += 1; continue; }
    if (reste.startsWith('/*')) {
      fautes.push('un commentaire « /* »');
      const f = css.indexOf('*/', k + 2);
      k = f < 0 ? css.length : f + 2;
      continue;
    }
    if (c === '"' || c === '\'') {
      const f = css.indexOf(c, k + 1);
      if (f < 0) { fautes.push('une chaîne jamais fermée'); break; }
      j.push({ t: 'chaine', v: css.slice(k + 1, f) });
      k = f + 1;
      continue;
    }
    const nb = /^[+-]?(?:\d+\.?\d*|\.\d+)/.exec(reste);
    if (nb) {
      k += nb[0].length;
      const u = /^(%|[A-Za-z_][A-Za-z0-9_-]*)/.exec(css.slice(k));
      if (u) k += u[0].length;
      j.push({ t: u ? (u[0] === '%' ? 'pourcent' : 'dimension') : 'nombre', n: Number(nb[0]), u: u && u[0] !== '%' ? u[0] : null,
        v: `${nb[0]}${u ? u[0] : ''}` });
      continue;
    }
    if (c === '#') {
      const h = /^#[A-Za-z0-9_-]+/.exec(reste);
      if (h) { j.push({ t: 'diese', v: h[0] }); k += h[0].length; continue; }
    }
    if (c === '@') {
      const a = /^@-?[A-Za-z_][A-Za-z0-9_-]*/.exec(reste);
      if (a) { j.push({ t: 'arobase', v: a[0].slice(1) }); k += a[0].length; continue; }
    }
    const id = /^-{0,2}[A-Za-z_\u0080-￿][A-Za-z0-9_\-\u0080-￿]*/.exec(reste);
    if (id) {
      k += id[0].length;
      if (css[k] === '(') {
        if (id[0].toLowerCase() === 'url') {
          const f = css.indexOf(')', k);
          if (f < 0) { fautes.push('une adresse jamais fermée'); break; }
          j.push({ t: 'url', v: css.slice(k + 1, f) });
          k = f + 1;
        } else {
          j.push({ t: 'fonction', v: id[0] });
          k += 1;
        }
        continue;
      }
      j.push({ t: 'ident', v: id[0] });
      continue;
    }
    if ('{}:;,().*>+~[]=!/|$^'.includes(c)) { j.push({ t: 'delim', v: c }); k += 1; continue; }
    fautes.push(`un caractère inattendu « ${c} »`);
    k += 1;
  }
  return j;
}
const estDelim = (x, v) => x && x.t === 'delim' && x.v === v;
function reglesCss(css) {
  const fautes = [];
  const j = jetonsCss(css, fautes);
  const regles = [];
  let k = 0;
  const bloc = () => {
    const decl = [];
    while (k < j.length && !estDelim(j[k], '}')) {
      const nom = j[k];
      if (estDelim(nom, '{')) { fautes.push('un bloc dans un bloc'); k += 1; continue; }
      if (!nom || nom.t !== 'ident') { fautes.push(`une déclaration illisible (« ${nom && nom.v} »)`); k += 1; continue; }
      k += 1;
      if (!estDelim(j[k], ':')) { fautes.push(`« ${nom.v} » sans « : »`); continue; }
      k += 1;
      const valeur = [];
      while (k < j.length && !estDelim(j[k], ';') && !estDelim(j[k], '}')) {
        if (estDelim(j[k], '{')) fautes.push('un « { » dans une valeur');
        valeur.push(j[k]);
        k += 1;
      }
      if (estDelim(j[k], ';')) k += 1;
      decl.push({ propriete: nom.v, valeur });
    }
    k += 1;
    return decl;
  };
  while (k < j.length) {
    const prelude = [];
    while (k < j.length && !estDelim(j[k], '{') && !estDelim(j[k], ';')) { prelude.push(j[k]); k += 1; }
    if (k >= j.length) { if (prelude.length) fautes.push('une règle sans bloc'); break; }
    if (estDelim(j[k], ';')) { fautes.push(`une instruction sans bloc (« ${prelude.map((x) => x.v).join(' ')} »)`); k += 1; continue; }
    k += 1;
    regles.push({ prelude, declarations: bloc() });
  }
  return { regles, fautes };
}
const texteValeur = (v) => v.map((x) => x.v).join(' ');
/* Les sélecteurs d'une règle : des éléments permis, des classes, des
   virgules — rien d'autre (ni « : », ni « [ », ni « * », ni « > »). */
function selecteurs(prelude, fautes) {
  const liste = [[]];
  for (let k = 0; k < prelude.length; k += 1) {
    const x = prelude[k];
    if (estDelim(x, ',')) { liste.push([]); continue; }
    if (estDelim(x, '.') && prelude[k + 1] && prelude[k + 1].t === 'ident') { liste[liste.length - 1].push(`.${prelude[k + 1].v}`); k += 1; continue; }
    if (x.t === 'ident' && ELEMENTS_PERMIS.includes(x.v)) { liste[liste.length - 1].push(x.v); continue; }
    fautes.push(`un sélecteur hors de la liste (« ${x.v} »)`);
  }
  return liste.map((s) => s.join(' '));
}
/* LA FEUILLE DE STYLE, jugée. → { fautes, faces, regles } */
function jugerCss(css) {
  const { regles, fautes } = reglesCss(css);
  const faces = [];
  let pages = 0;
  const parSelecteur = {};
  for (const r of regles) {
    const tete = r.prelude[0];
    if (tete && tete.t === 'arobase') {
      if (r.prelude.length !== 1) fautes.push(`@${tete.v} suivi d’autre chose`);
      if (tete.v === 'page') {
        pages += 1;
        if (r.declarations.length !== 1 || r.declarations[0].propriete !== 'size' || texteValeur(r.declarations[0].valeur) !== '210mm 297mm') {
          fautes.push(`@page n’est pas exactement « size: 210mm 297mm » (${r.declarations.map((d) => d.propriete).join(', ')})`);
        }
      } else if (tete.v === 'font-face') {
        const props = r.declarations.map((d) => d.propriete).sort();
        if (!egal(props, ['font-display', 'font-family', 'font-style', 'font-weight', 'src'])) fautes.push(`@font-face : ${props.join(', ')}`);
        const val = (p) => (r.declarations.find((d) => d.propriete === p) || { valeur: [] }).valeur;
        const src = val('src');
        const PREFIXE = 'data:font/woff2;base64,';
        if (src.length !== 1 || src[0].t !== 'url' || !src[0].v.startsWith(PREFIXE)) {
          fautes.push(`@font-face : la source n’est pas UNE adresse data:font/woff2 (« ${texteValeur(src).slice(0, 60)} »)`);
        } else {
          const b64 = src[0].v.slice(PREFIXE.length);
          if (!/^[A-Za-z0-9+/]+={0,2}$/.test(b64) || b64.length > 1000000) fautes.push('@font-face : base64 illisible ou au-delà de 1 Mo');
          faces.push({ famille: texteValeur(val('font-family')), graisse: texteValeur(val('font-weight')), b64 });
        }
        if (texteValeur(val('font-display')) !== 'swap' || texteValeur(val('font-style')) !== 'normal') fautes.push('@font-face : swap et normal');
      } else fautes.push(`@${tete.v} refusé`);
      continue;
    }
    const sel = selecteurs(r.prelude, fautes);
    sel.forEach((s) => { parSelecteur[s] = [...(parSelecteur[s] || []), ...r.declarations]; });
    const vus = {};
    for (const d of r.declarations) {
      const p = d.propriete;
      vus[p] = texteValeur(d.valeur);
      if (/[A-Z]/.test(p)) { fautes.push(`une propriété en majuscules (« ${p} »)`); continue; }
      if (!proprietePermise(p)) { fautes.push(`la propriété « ${p} » n’est pas permise`); continue; }
      for (const x of d.valeur) {
        if (estDelim(x, '!')) fautes.push(`« !important » (${p})`);
        else if (x.t === 'fonction') fautes.push(`la fonction « ${x.v}( » (${p})`);
        else if (x.t === 'url') fautes.push(`une adresse hors d’un @font-face (${p})`);
        else if (x.t === 'dimension' && !UNITES_PERMISES.includes(x.u)) fautes.push(`l’unité « ${x.u} » (${p})`);
        else if (x.t === 'nombre' && x.n !== 0 && !NOMBRES_SANS_UNITE.includes(p)) fautes.push(`un nombre sans unité (${p}: ${x.v})`);
        else if (x.t === 'pourcent' && !['width', 'min-width', 'max-width', '-webkit-text-size-adjust'].includes(p)) fautes.push(`un % (${p})`);
        else if (x.t === 'diese' && !Object.values(PALETTE_ATTENDUE).includes(x.v.toUpperCase())) fautes.push(`la couleur ${x.v} (${p})`);
        else if (x.t === 'chaine' && p !== 'font-family') fautes.push(`une chaîne (${p})`);
        else if (x.t === 'delim' && !(estDelim(x, ',') && p === 'font-family')) fautes.push(`« ${x.v} » (${p})`);
        else if (x.t === 'arobase') fautes.push(`@${x.v} dans une valeur`);
        else if (x.t === 'ident') {
          /* 2c-2 (DÉCIDÉ, D8, cahier §8.1 C.3 / C.4) : « break-before: page »
             et son jumeau « page-break-before: always » sont permis pour la
             SEULE classe `.page-a-part` (le formulaire de rétractation
             commence une page), seule dans son sélecteur. Partout ailleurs ils
             restent refusés ; la contre-épreuve le prouve plus bas. */
          const pageAPart = egal(sel, [`.${INVARIANTS_DE_PAGE.classePageAPart}`])
            && ((p === 'break-before' && x.v === 'page') || (p === 'page-break-before' && x.v === 'always'));
          /* « margin: … auto » : pour les SEULS sélecteurs qui l'emploient
             (les totaux et la TVA, calés à droite ; le logo, M2, centré ou
             calé à droite). Ailleurs, refusé (le cahier M2 §7.2 le voulait
             pour `.logo` seul : `.totaux` et `.tva` l'emploient depuis
             2c-1). */
          const margeAuto = /^margin/.test(p) && x.v === 'auto' && sel.length === 1 && ['.totaux', '.tva', '.logo'].includes(sel[0]);
          const permis = p === 'font-family' || (MOTS_CLES[p] || []).includes(x.v) || pageAPart
            || margeAuto || (/^border/.test(p) && ['solid', 'none'].includes(x.v));
          if (!permis) fautes.push(`« ${p}: ${x.v} »`);
        }
      }
      if (p === 'font-family' && /Oswald/.test(vus[p]) && !sel.every((s) => CLASSES_EN_OSWALD.map((c) => `.${c}`).includes(s))) {
        fautes.push(`Oswald sur « ${sel.join(', ')} » (des libellés fixes seulement)`);
      }
      /* M0 (étape « modèles et logo ») : RIEN NE SORT DU FLUX pour aller
         écrire dans la marge, là où le tampon pose sa tête (de 7 à 13,3 mm du
         haut) et son pied (`format-a4.js`). Aucune valeur NÉGATIVE de marge,
         de remplissage ou de décalage ; `position: absolute` et les quatre
         décalages pour les SEULS points du rang en attente (`.points`), et
         `position: relative` pour le SEUL rang qui les porte (`.rang`) — ce
         que le gabarit emploie aujourd'hui, figé ici. Un modèle de page qui
         en voudrait ailleurs le décidera dans ce contrôle. */
      if (/^(margin|padding)(-(top|right|bottom|left))?$|^(top|right|bottom|left)$/.test(p)
        && d.valeur.some((x) => typeof x.n === 'number' && x.n < 0)) {
        fautes.push(`une valeur négative (« ${sel.join(', ')} { ${p}: ${vus[p]} } ») : rien ne sort du flux`);
      }
      if (p === 'position' && !egal(sel, vus[p] === 'absolute' ? ['.points'] : ['.rang'])) {
        fautes.push(`« position: ${vus[p]} » sur « ${sel.join(', ')} » (permis : absolute pour .points, relative pour .rang)`);
      }
      if (/^(top|right|bottom|left)$/.test(p) && !egal(sel, ['.points'])) {
        fautes.push(`le décalage « ${p} » sur « ${sel.join(', ')} » (permis pour .points seulement)`);
      }
    }
    /* Chaque `break-*` avec son jumeau `page-break-*`, de même valeur. */
    for (const cote of ['inside', 'before', 'after']) {
      /* Le jumeau de « break-before: page » s'écrit « page-break-before:
         always » (la propriété ancienne n'a pas « page ») : la SEULE paire de
         valeurs différentes admise, pour la seule `.page-a-part`. */
      const pairePage = cote === 'before' && vus['break-before'] === 'page' && vus['page-break-before'] === 'always'
        && egal(sel, [`.${INVARIANTS_DE_PAGE.classePageAPart}`]);
      if (pairePage) continue;
      if ((`break-${cote}` in vus) !== (`page-break-${cote}` in vus) || vus[`break-${cote}`] !== vus[`page-break-${cote}`]) {
        if ((`break-${cote}` in vus) || (`page-break-${cote}` in vus)) fautes.push(`break-${cote} sans son jumeau (${sel.join(', ')})`);
      }
    }
  }
  if (pages !== 1) fautes.push(`${pages} règles @page (une exigée)`);
  const decl = (s, p) => (parSelecteur[s] || []).filter((d) => d.propriete === p).map((d) => texteValeur(d.valeur));
  if (!egal(decl('html', 'margin'), ['0']) || !egal(decl('html', 'padding'), ['0']) || !egal(decl('body', 'margin'), ['0'])
    || !egal(decl('body', 'padding'), ['0'])) fautes.push('« html, body { margin: 0; padding: 0 } » manque (T14)');
  if (!decl('.bande', 'display').includes('block')) fautes.push('la bande (SVG) sans display: block (T14)');
  if (!egal(decl('.gabarit', 'visibility'), ['hidden'])) fautes.push('le gabarit du rang n’est pas caché');
  if (!egal(decl('.points', 'position'), ['absolute']) || !egal(decl('.rang', 'position'), ['relative'])) fautes.push('le rang n’est pas posé (§4.6)');
  return { fautes, faces, regles };
}

/* LE HTML, LU PAR ÉLÉMENTS ET ATTRIBUTS (la casse ignorée) : un arbre. */
const ENTITES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': '\'' };
/* 2c-3b-2 : la page d'un devis VALIDÉ porte UNE entité de plus, celle de la
   ligne réservée (`LIGNE_RESERVEE`, un espace de largeur nulle) — acceptée
   sur elle SEULE ; l'aperçu, lui, la refuse toujours. */
const ENTITES_DE_LA_PAGE_VALIDEE = { ...ENTITES, '&#8203;': '\u200b' };
function lireHtml(html, { valide = false } = {}) {
  const entites = valide ? ENTITES_DE_LA_PAGE_VALIDEE : ENTITES;
  const fautes = [];
  const racine = { nom: '#racine', attributs: [], enfants: [], parent: null };
  let courant = racine;
  let k = 0;
  const DOCTYPE = '<!doctype html>';
  if (html.startsWith(DOCTYPE)) k = DOCTYPE.length; else fautes.push('le doctype manque');
  const decoder = (brut) => {
    if (/>/.test(brut)) fautes.push(`« > » brut dans un texte (« ${brut.slice(0, 50)} »)`);
    return brut.split(/(&[^;\s<]*;?)/).map((m) => {
      if (!m.startsWith('&')) return m;
      if (m in entites) return entites[m];
      fautes.push(`une entité inconnue (« ${m} »)`);
      return m;
    }).join('');
  };
  while (k < html.length) {
    const lt = html.indexOf('<', k);
    const brut = html.slice(k, lt < 0 ? html.length : lt);
    if (brut) courant.enfants.push({ texte: decoder(brut), parent: courant });
    if (lt < 0) break;
    const reste = html.slice(lt);
    const m = /^<(\/?)([A-Za-z][A-Za-z0-9-]*)((?:\s+[^\s="'<>/]+(?:="[^"<>]*")?)*)\s*>/.exec(reste);
    if (!m) { fautes.push(`une balise illisible (« ${reste.slice(0, 40)} »)`); k = lt + 1; continue; }
    k = lt + m[0].length;
    const nom = m[2].toLowerCase();
    if (m[1]) {
      if (courant.nom !== nom) fautes.push(`</${nom}> ferme <${courant.nom}>`);
      else courant = courant.parent;
      continue;
    }
    const attributs = [...m[3].matchAll(/\s+([^\s="'<>/]+)(?:="([^"<>]*)")?/g)].map((a) => [a[1], a[2] == null ? null : a[2]]);
    const el = { nom, attributs, enfants: [], parent: courant };
    courant.enfants.push(el);
    if (nom === 'style') {
      const fin = html.toLowerCase().indexOf('</style>', k);
      if (fin < 0) { fautes.push('<style> jamais fermé'); break; }
      el.css = html.slice(k, fin);
      k = fin + '</style>'.length;
      continue;
    }
    /* `meta` et `img` sont des éléments VIDES (M2 : le logo). */
    if (nom !== 'meta' && nom !== 'img') courant = el;
  }
  if (courant !== racine) fautes.push(`<${courant.nom}> jamais fermé`);
  return { racine, fautes };
}
const parcourir = (n, f) => { f(n); (n.enfants || []).forEach((e) => parcourir(e, f)); };
const classesDe = (el) => ((el.attributs || []).find(([a]) => a.toLowerCase() === 'class') || [null, ''])[1].split(/\s+/).filter(Boolean);
const aLaClasse = (el, c) => !!el.nom && classesDe(el).includes(c);
const texteDe = (n) => (n.texte != null ? n.texte : (n.enfants || []).map(texteDe).join(''));
const ancetres = (n) => { const a = []; for (let p = n.parent; p; p = p.parent) a.push(p); return a; };
/* Le HTML jugé : éléments, attributs, feuille de style. */
function jugerHtml(html, { valide = false } = {}) {
  const { racine, fautes } = lireHtml(html, { valide });
  let css = null;
  const elements = [];
  parcourir(racine, (n) => { if (n.nom && n.nom !== '#racine') elements.push(n); });
  for (const el of elements) {
    if (!ELEMENTS_PERMIS.includes(el.nom)) { fautes.push(`l’élément <${el.nom}>`); continue; }
    const permis = [...ATTRIBUTS_PERMIS['*'], ...(ATTRIBUTS_PERMIS[el.nom] || [])];
    for (const [a, v] of el.attributs) {
      const al = a.toLowerCase();
      if (!permis.includes(al)) fautes.push(`l’attribut « ${a} » sur <${el.nom}>`);
      if (v == null) fautes.push(`l’attribut « ${a} » sans valeur`);
      if (al === 'xmlns' && v !== XMLNS_SVG) fautes.push(`xmlns « ${v} »`);
      if (al === 'fill' && !Object.values(PALETTE_ATTENDUE).includes(String(v).toUpperCase())) fautes.push(`fill « ${v} »`);
      if (al === 'lang' && v !== 'fr') fautes.push(`lang « ${v} »`);
      if (al === 'charset' && String(v).toLowerCase() !== 'utf-8') fautes.push(`charset « ${v} »`);
    }
    if (el.nom === 'style') {
      if (!el.parent || el.parent.nom !== 'head') fautes.push('un <style> hors de <head>');
      else if (css != null) fautes.push('deux <style>');
      else css = el.css;
    }
  }
  if (css == null) fautes.push('aucun <style>');
  jugerLogo(elements, fautes);
  const jugeCss = css == null ? { fautes: [], faces: [], regles: [] } : jugerCss(css);
  fautes.push(...jugeCss.fautes);
  const html0 = elements.find((e) => e.nom === 'html');
  if (!html0 || !html0.attributs.some(([a, v]) => a === 'lang' && v === 'fr')) fautes.push('<html lang="fr"> manque');
  const titre = elements.find((e) => e.nom === 'title');
  if (valide) {
    if (!titre || !/^Devis DEV-[0-9]{4}-[0-9]{4,}$/.test(texteDe(titre))) fautes.push('<title>Devis DEV-AAAA-NNNN</title> manque');
  } else if (!titre || texteDe(titre) !== 'Aperçu du devis') fautes.push('<title>Aperçu du devis</title> manque');
  return { racine, fautes, faces: jugeCss.faces, elements };
}
/* Les nœuds de texte du CORPS, dans l'ordre. */
function textesDuCorps(racine) {
  const corps = [];
  parcourir(racine, (n) => {
    if (n.texte != null && n.parent && ancetres(n).some((a) => a.nom === 'body')) corps.push(n);
  });
  return corps;
}
/* Les chaînes du document que la PAGE d'une présentation imprime : ni les
   clés de rangement (`genre`, `cle`, `ton`), ni ce que `cheminsImprimes`
   écarte pour elle (ce que l'écran seul lit, la liste des marqueurs de la
   page, le numéro — que le gabarit écrit en un morceau, le tampon en pied —,
   et, selon la présentation, le détail ou les cases). M1, étape 2 : C.9 la
   passe pour chacune des trois. */
const textesImprimes = (d, presentation) => chaines(d).filter((x) => cheminsImprimes(x.chemin, presentation)
  && !/\.(genre|cle|ton)$/.test(x.chemin)).map((x) => x.texte);

/* Les pages de tous les documents : ceux des cas A, et ceux des 237 cas de
   `cas-remise.json` — DANS LES TROIS PRÉSENTATIONS (M1, étape 2), Épuré
   d'abord pour chaque document : `PAGES[0]` est la page Épuré du premier
   cas, et une recherche par nom trouve Épuré. Le nom d'une page Classique
   ou Compact porte sa présentation entre crochets. */
const DOCUMENTS_DES_PAGES = [...DOCS_A.map((x) => ({ nom: x.c.nom, i: x.i, d: x.d })),
  ...DOCS_REMISE.map((x) => ({ nom: `cas-remise ${x.k.n}`, i: x.i, d: x.d }))];
/* Les documents de la référence SANS logo (M2) : ceux dont la fiche n'a pas
   de `logo_chemin` — C.11.8 et C.11.10 lisent ses pages « Classique ». */
const NB_DOCUMENTS_SANS_CHEMIN_DE_LOGO = DOCUMENTS_DES_PAGES.filter((x) => !(x.i && x.i.emetteur && x.i.emetteur.logo_chemin)).length;
const PAGES = DOCUMENTS_DES_PAGES.flatMap((x) => PRESENTATIONS_DU_CONTROLE.map((presentation) => {
  let html = null;
  let leve = null;
  try { html = devisHtml(x.d, POLICES_ESSAI, presentation); } catch (e) { leve = e.message; }
  return { ...x, nom: presentation === 'epure' ? x.nom : `${x.nom} [${presentation}]`, presentation, html, leve,
    juge: html ? jugerHtml(html) : null };
}));
/* LES COMPTES (M1, cahier §7.5, m7) : une section qui juge les pages en
   juge 3 × le nombre des documents, chaque présentation autant de fois —
   écrit `3 *`, jamais un nombre : une boucle réduite à Épuré (un filtre
   glissé dans une section) rougit. */
const TROIS_FOIS = (jugees) => jugees.length === 3 * DOCUMENTS_DES_PAGES.length
  && PRESENTATIONS_DU_CONTROLE.every((p) => jugees.filter((x) => x.presentation === p).length === DOCUMENTS_DES_PAGES.length);
const compteDesPages = (jugees) => `${jugees.length} pages jugées (${PRESENTATIONS_DU_CONTROLE.map((p) => `${p} `
  + `${jugees.filter((x) => x.presentation === p).length}`).join(', ')}) pour ${DOCUMENTS_DES_PAGES.length} documents`;

/* Une section qui LÈVE, ou qui ne se termine pas, rougit sous SON numéro :
   un contrôle qui plante ne vérifie rien, et le banc de sabotages relève le
   numéro (K13). Sans le minuteur, une promesse jamais tenue (un verrou jamais
   rendu) ferait sortir node en silence, sans un « ✘ ». */
const DELAI_D_UNE_SECTION = 20000;
const sousGarde = async (numero, f) => {
  let minuteur = null;
  try {
    await Promise.race([f(), new Promise((_, rejeter) => {
      minuteur = setTimeout(() => rejeter(new Error(`ne se termine pas en ${DELAI_D_UNE_SECTION / 1000} s`)), DELAI_D_UNE_SECTION);
    })]);
  } catch (e) {
    verifier(`${numero} s’exécute jusqu’au bout`, false, `lève : ${e && e.message}`);
  } finally {
    clearTimeout(minuteur);
  }
};

section('C.1 Le gabarit n’importe rien (arbre syntaxique)');
/* Les imports et les chargements d'un fichier, lus par l'arbre de
   TypeScript : un commentaire qui NOMME un module ne compte pas, un import
   écrit sur trois lignes se voit. */
function chargementsDe(fichier) {
  const texte = lire(fichier);
  const sf = ts.createSourceFile(fichier, texte, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const vus = [];
  const visiter = (n) => {
    if (ts.isImportDeclaration(n)) vus.push(`import ${n.moduleSpecifier.getText(sf)}`);
    else if (ts.isExportDeclaration(n) && n.moduleSpecifier) vus.push(`export from ${n.moduleSpecifier.getText(sf)}`);
    else if (ts.isCallExpression(n) && (n.expression.kind === ts.SyntaxKind.ImportKeyword
      || (ts.isIdentifier(n.expression) && n.expression.text === 'require'))) vus.push(`${n.expression.getText(sf)}(${n.arguments.map((a) => a.getText(sf)).join(', ')})`);
    ts.forEachChild(n, visiter);
  };
  visiter(sf);
  return { vus, illisible: Array.isArray(sf.parseDiagnostics) && sf.parseDiagnostics.length > 0 };
}
await sousGarde('C.1', async () => {
  const g = chargementsDe('src/lib/devis-html.js');
  verifier('C.1 devis-html.js : aucun import, aucun require, aucun import()', !g.illisible && g.vus.length === 0, g.vus.join(' | '));
  /* Les autres fichiers de la chaîne : des listes FERMÉES. */
  const attendus = {
    'src/lib/format-a4.js': [],
    'src/lib/tampon-apercu.js': [],
    'src/lib/etapes-apercu.js': [],
    'src/lib/reglages-afficheur.js': [],
    /* 2c-3b-2 : le tampon d'un devis validé importe les morceaux du tampon
       de l'aperçu, et rien d'autre ; la fabrication les deux tampons. */
    'src/lib/tampon-valide.js': ['import \'./tampon-apercu.js\''],
    'src/lib/fabrication-apercu.js': ['import \'./format-a4.js\'', 'import \'./tampon-apercu.js\'', 'import \'./tampon-valide.js\''],
  };
  const ecarts = Object.entries(attendus).map(([f, a]) => {
    const vu = chargementsDe(f);
    return vu.illisible || !egal([...vu.vus].sort(), a) ? `${f} : ${vu.vus.join(', ') || 'rien'}` : null;
  }).filter(Boolean);
  verifier('C.1 format-a4, tampon, séance, réglages de l’afficheur n’importent rien ; le tampon validé, le tampon de l’aperçu seulement ; '
    + 'la fabrication, les deux tampons et le format seulement',
    ecarts.length === 0, ecarts.join(' | '));
  /* Ni horloge, ni langue, ni arrondi flottant dans ce qui décide. */
  const interdits = [/\bIntl\b/, /\bDate\.now\b/, /new Date\(/, /\blocaleCompare\b/, /\btoLocale\w*\(/, /\bMath\.round\b/, /\.toFixed\(/,
    /\bparseFloat\b/, /\bprocess\./, /\bsetTimeout\b/, /\bsetInterval\b/, /\bMath\.random\b/];
  const trouves = Object.keys(attendus).concat('src/lib/devis-html.js').flatMap((f) => {
    const c = sansCommentaires(lire(f));
    return interdits.filter((re) => re.test(c)).map((re) => `${f} : ${re}`);
  });
  verifier('C.1 ni horloge, ni minuteur, ni hasard, ni langue, ni arrondi flottant : tout est PASSÉ (maintenant, attendre)',
    trouves.length === 0, trouves.join(' | '));
});

section('C.2 L’échappement');
await sousGarde('C.2', async () => {
  const c = cas('échappement', {
    lignes: [{ designation: '<script>alert(1)</script>' }, { designation: '"onload=alert(2) x=\'y\' & <b>gras</b>' }],
    client: { ...CLIENT_BRUT, nom: '<img src=x onerror=alert(3)>' },
    devis: { objet: 'R&D <style>p{}</style>' },
  });
  const r = resultat(c);
  const html = r.document ? devisHtml(r.document, POLICES_ESSAI) : '';
  const j = html ? jugerHtml(html) : { fautes: ['pas de page'], racine: { enfants: [] } };
  const textes = textesDuCorps(j.racine).map((n) => n.texte);
  verifier('C.2 une désignation « <script>…</script> » et « "onload= » ressortent ÉCHAPPÉES, la page reste juste',
    html.includes('&lt;script&gt;alert(1)&lt;/script&gt;') && !/<script/i.test(html) && !/<img/i.test(html) && html.includes('&quot;onload=')
      && j.fautes.length === 0, j.fautes.slice(0, 4).join(' | '));
  /* M2 (étape 2a, cahier §7.2) : « aucun <img » est devenu « le seul <img>
     est celui du gabarit, dans un .logo-bloc, et SEULEMENT si le document
     porte un logo » — sur CHAQUE page des trois présentations. */
  const fautesImg = PAGES.filter((x) => x.html).map((x) => {
    const n = (x.html.match(/<img\b/gi) || []).length;
    const attendu = x.d && x.d.logo ? 1 : 0;
    const dansLeBloc = (x.html.match(/<div class="logo-bloc"><img class="logo" alt="" src="data:image\/(png|jpeg);base64,/g) || []).length;
    return n === attendu && dansLeBloc === attendu ? null : `${x.nom} : ${n} <img>, ${dansLeBloc} dans un .logo-bloc, ${attendu} attendu`;
  }).filter(Boolean);
  const avecImage = PAGES.filter((x) => x.html && x.d && x.d.logo).length;
  verifier(`C.2 M2 : le seul <img> d’une page est celui du gabarit, dans un .logo-bloc, et SEULEMENT si le document porte un logo — `
    + `${PAGES.length} pages, dont ${avecImage} avec une image`, fautesImg.length === 0 && avecImage >= 15, fautesImg.slice(0, 4).join(' | '));
  verifier('C.2 …et se relisent INTACTES dans le texte de la page', textes.includes('<script>alert(1)</script>')
    && textes.includes('"onload=alert(2) x=\'y\' & <b>gras</b>') && textes.includes('<img src=x onerror=alert(3)>')
    && textes.includes('Objet : R&D <style>p{}</style>'), JSON.stringify(textes.slice(0, 30)));
  verifier('C.2 echapper(), en littéraux', echapper('<a href="x">&\'</a>') === '&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;',
    echapper('<a href="x">&\'</a>'));

  /* CHAQUE CHAMP TAPÉ, ou venu du répertoire, porte son poison (relecture
     « contrôles » du 27/11) : les trois champs d'au-dessus seuls laissaient
     passer une réserve ou le détail d'une ligne écrits SANS `echapper`, et
     la page de ce cas restait identique à l'octet. Chaque poison est
     numéroté : on sait lequel a fui. */
  let rang = 0;
  const poison = () => { rang += 1; return `P${String(rang).padStart(2, '0')}<b>x</b>"onload=y' &`; };
  const ligneP = (type, o = {}) => ({ type, designation: poison(), ...(type === 'poste' || type === 'option' ? {} : {
    quantite_milliemes: null, unite: null, prix_unitaire_centimes: null, taux_tva_centiemes: null, total_centimes: null }), ...o });
  const optsPoison = {
    lignes: [ligneP('zone'), ligneP('piece'), ligneP('poste'), ligneP('option', { total_centimes: 45000 }), ligneP('reserve')],
    client: { ...CLIENT_BRUT, nom: poison(), adresse: poison(), code_postal: poison(), ville: poison() },
    devis: { objet: poison(), lieu_adresse: poison(), lieu_code_postal: poison(), lieu_ville: poison(), delai_execution: poison(),
      dechets_concerne: true, dechets_lieux: ['lieu-p'], energie_travaux: ['isolation_combles'], energie_sous_traitance: true,
      energie_sous_traitants: ['st-p'] },
    entreprise: { ...ENT, est_ei: true, est_siege: false, denomination: poison(), nom_commercial: poison(), adresse: poison(),
      commune: poison(), code_postal: poison() },
    emetteur: { ...EM, denomination_ei: poison(), greffe_ville: poison(), etablissement_adresse: poison(), etablissement_code_postal: poison(),
      etablissement_ville: poison(), siege_adresse: poison(), siege_code_postal: poison(), siege_ville: poison(), telephone: poison(),
      email: poison(), mediateur_nom: poison(), mediateur_adresse: poison(), mediateur_site: poison(), garantie_legale_texte: poison(),
      garantie_commerciale_texte: poison(), sav_texte: poison(), modalites_paiement_texte: poison(), modalites_execution_texte: poison(),
      reclamations_texte: poison() },
    assurances: [{ ...DECENNALE_VALABLE, nature: 'autre', libelle: poison(), assureur_nom: poison(), assureur_coordonnees: poison(),
      couverture: poison(), numero_contrat: poison() }],
    tarifs: { ...TARIFS_35, frais_deplacement_texte: poison() },
    /* 2c-2 (cahier §8.1, C.2) : les trois listes de « Mon entreprise »
       portent leurs poisons aussi — chaque champ TAPÉ d'un lieu, d'un signe,
       d'un sous-traitant. */
    lieux: [lieuBrut('lieu-p', { raison_sociale: poison(), adresse: poison(), ville: poison(), type_installation: 'autre', libelle: poison() })],
    labels: [labelBrut('lab-p', { organisme: poison(), intitule: poison(), reference: poison() })],
    sousTraitants: [sousTraitantBrut('st-p', { raison_sociale: poison() })],
  };
  const cp = cas('échappement, chaque champ', optsPoison);
  /* M2 (étape 2a, cahier §7.2) : le MÊME cas, AVEC un logo — chaque champ
     empoisonné doit ressortir pareil quand la page porte une image. */
  const cpLogo = cas('échappement, chaque champ, avec un logo', {
    ...optsPoison, emetteur: { ...optsPoison.emetteur, logo_chemin: CHEMIN_PNG }, logo: { chemin: CHEMIN_PNG, base64: LOGOS.PNG_OPAQUE },
  });
  const poisons = Array.from({ length: rang }, (_, k) => `P${String(k + 1).padStart(2, '0')}<b>x</b>"onload=y' &`);
  /* DANS CHACUNE DES TROIS PRÉSENTATIONS (M1, étape 2) : les champs que SA
     page imprime, par `cheminsImprimes`. */
  for (const [cpx, avecLeLogo] of [[cp, false], [cpLogo, true]]) for (const presentation of PRESENTATIONS_DU_CONTROLE) {
    const rp = resultat(cpx);
    const htmlP = rp.document ? devisHtml(rp.document, POLICES_ESSAI, presentation) : '';
    const jp = htmlP ? jugerHtml(htmlP) : { fautes: ['pas de page'], racine: { enfants: [] } };
    const textesP = textesDuCorps(jp.racine).map((n) => n.texte);
    const imprimesP = chaines(rp.document || {}).filter((y) => cheminsImprimes(y.chemin, presentation));
    const portes = poisons.filter((x) => imprimesP.some(({ texte }) => texte.includes(x)));
    const perdus = portes.filter((x) => !textesP.some((y) => y.includes(x)));
    verifier(`C.2 (${presentation}${avecLeLogo ? ', avec un logo' : ''}) ${portes.length} champs empoisonnés que la page imprime (sur `
      + `${poisons.length}) : aucun élément ni `
      + 'attribut né d’un champ, la page dans ses listes positives, chaque texte relu INTACT (2c-2 : le seuil monte de 35 à 48, les huit '
      + 'champs des trois listes)',
    portes.length >= 48 && poisons.length === 52 && !/<b>/.test(htmlP) && !/<b /.test(htmlP)
      && jp.fautes.length === 0 && perdus.length === 0 && (avecLeLogo ? Boolean(rp.document && rp.document.logo)
        && (htmlP.match(/<img /g) || []).length === 1 : !/<img/i.test(htmlP)),
    `${jp.fautes.slice(0, 3).join(' | ')} ${perdus.join(', ')} — non imprimés : ${poisons.filter((x) => !portes.includes(x)).map((x) => x.slice(0, 3)).join(', ')}`);
  }

  /* 2c-2 (cahier §8.1, C.2 ; CT11) : LE POISON INVERSE. A.1 ne juge que la
     FORME de `imprime` ; ici, pour les chemins dont `imprime` commence par
     « non » et qui portent une valeur tapée ou un identifiant, une valeur
     RECONNAISSABLE posée dans les entrées ne doit sortir ni dans le
     document ni dans la page : le texte de la déclaration sur l'honneur, la
     date du « Oui » au neuf, les trois identifiants des listes, les deux
     chemins de justificatif, le chemin de l'attestation. Et l'adresse du
     COMPTE (`users.email`), posée à côté des entrées, n'entre même pas dans
     l'instantané. */
  const INV = (k) => `INVERSE-${k}-zq`;
  const ci = cas('poison inverse (2c-2)', {
    devis: { chantier_neuf_conso: false, chantier_neuf_conso_le: INV('neuf'), dechets_concerne: true, dechets_lieux: [INV('lieu')],
      energie_travaux: ['isolation_combles'], energie_sous_traitance: true, energie_sous_traitants: [INV('st')] },
    preuveTva: { ...PREUVE, source: 'declaration', declare_le: '2026-11-09T10:00:00+00:00', declaration_texte: INV('declaration') },
    assurances: [{ ...DECENNALE_VALABLE, attestation_chemin: `pro-1/${INV('attestation')}.pdf` }],
    /* Les noms par défaut des témoins CONTIENNENT leur identifiant : ils sont
       remplacés ici, sinon l'identifiant sortirait par le nom. */
    lieux: [lieuBrut(INV('lieu'), { raison_sociale: 'Recyclage témoin inverse' })],
    labels: [labelBrut(INV('label'), { intitule: 'Signe témoin inverse', justificatif_chemin: `pro-1/${INV('justificatif')}.pdf` })],
    sousTraitants: [sousTraitantBrut(INV('st'), { raison_sociale: 'Sous-traitant témoin inverse', label_detient: true, label_categories: ['isolation_combles'], label_valide_jusquau: '2027-06-30',
      label_justificatif_chemin: `pro-1/${INV('justificatif-st')}.pdf` })],
  });
  const ri = resultat({ ...ci, entrees: { ...ci.entrees, compte: { email: INV('compte@exemple-opus.test') } } });
  const cles = ['neuf', 'lieu', 'st', 'declaration', 'attestation', 'label', 'justificatif', 'justificatif-st'];
  const docI = ri.document ? JSON.stringify(ri.document) : '';
  const pageI = ri.document ? devisHtml(ri.document, POLICES_ESSAI) : '';
  const sortis = cles.filter((k) => docI.includes(INV(k)) || pageI.includes(INV(k)));
  const textesI = ri.document ? texteDeLaPage(ri.document).map((x) => x.texte).join('\n') : '';
  verifier('C.2 le poison INVERSE : ce que `imprime` dit « non » (déclaration sur l’honneur, date du neuf, trois identifiants, trois chemins) '
    + 'ne sort ni dans le document ni dans la page ; l’adresse du compte n’entre pas dans l’instantané',
  Boolean(ri.document) && sortis.length === 0 && !JSON.stringify(ri.instantane || {}).includes('compte@exemple-opus.test')
    /* …et la page de ce cas imprime BIEN le lieu, le signe et le sous-traitant choisis par leur identifiant : sinon l'essai ne prouve rien. */
    && textesI.includes('Recyclage témoin') && textesI.includes('Sous-traitant témoin'),
  `${ri.leve || ''} sortis : ${sortis.join(', ')}`);

  /* …ET LE GABARIT, SEUL, sur CHAQUE chaîne du document (le banc des
     corrections du 27/11) : le détail d'une ligne n'est fait que de nombres
     et d'unités, aucun champ tapé n'y passe — son `echapper` retiré, la
     vérification d'au-dessus restait verte. Chaque chaîne du document
     composé reçoit donc le poison, sauf ce qui est STRUCTURE (`genre`,
     `ton`, `cle`) et ce que la présentation n'imprime pas tel quel
     (`cheminsImprimes` : le numéro, ce que l'écran seul lit, la liste des
     marqueurs, et — M1, étape 1b — les cases et les titres des colonnes,
     qu'Épuré n'imprime pas) ; la page doit le rendre échappé, et le relire
     intact. */
  const STRUCTURE = new Set(['genre', 'ton', 'cle']);
  const POISON = '<b>x</b>"onload=y\' &';
  /* M1, étape 2 : dans CHAQUE présentation — en « Classique », les cases (la
     quantité, le prix à l'unité, le taux, les précisions) et les titres des
     colonnes reçoivent le poison, et doivent ressortir échappés et intacts :
     un titre de colonne écrit EN LITTÉRAL par le gabarit (S14) ne ressort
     pas empoisonné, une case sans `echapper` (S43) ressort en élément. */
  const docRiche = docDe('payant, réduction, acompte, arrhes, retenue, options').d;
  const docCases = docDe('fourniture non comprise').d;
  /* `cheminsImprimes` LUI-MÊME, en LITTÉRAUX (le banc de l'étape 4, S51) :
     c'est lui qui choisit ce que C.2 empoisonne et ce que C.9 relit. Qu'il
     écarte un chemin IMPRIMÉ — tout chemin qui contient « colonnes », par
     exemple : les titres des signatures et le tableau de TVA —, et ce chemin
     n'est plus empoisonné ici : C.2 restait vert (227 → 203 chaînes, au-dessus
     de son plancher de 80), seul C.9 rougissait. Des chemins de VRAIS
     documents (ils doivent exister dans l'un des deux), et ce que chaque
     présentation en imprime : Épuré, Classique, Compact. */
  const ORACLE_IMPRIMES = [
    ['signatures.colonnes[0].titre', true, true, true],
    ['signatures.colonnes[1].elements[1].texte', true, true, true],
    ['totaux.tableau.colonnes[0]', true, true, true],
    ['totaux.tableau.lignes[0][1]', true, true, true],
    ['decompte[2].designation', true, true, true],
    ['decompte[2].detail', true, false, true],
    ['options.lignes[0].detail', true, false, true],
    ['decompte[2].cases.quantite', false, true, false],
    ['decompte[3].cases.prixUnitaire', false, true, false],
    ['decompte[2].intitules.prixUnitaire', false, true, false],
    ['options.lignes[0].cases.tva', false, true, false],
    ['numeroAffiche', false, false, false],
    ['numero.libelle', false, false, false],
    ['marqueursDeLaPage[0]', false, false, false],
  ];
  const cheminsReels = new Set([...chaines(docRiche), ...chaines(docCases)].map((x) => x.chemin));
  const oracleFaux = ORACLE_IMPRIMES.flatMap(([c, ...attendus]) => PRESENTATIONS_DU_CONTROLE
    .filter((p, k) => cheminsImprimes(c, p) !== attendus[k]).map((p) => `${c} (${p} : ${cheminsImprimes(c, p)})`));
  const oracleAbsent = ORACLE_IMPRIMES.map(([c]) => c).filter((c) => !cheminsReels.has(c));
  verifier(`C.2 \`cheminsImprimes\`, en littéraux : ${ORACLE_IMPRIMES.length} chemins de deux vrais documents (titres des signatures `
    + 'et tableau de TVA compris), et ce que chaque présentation en imprime (S51)', oracleFaux.length === 0 && oracleAbsent.length === 0,
  `faux : ${oracleFaux.slice(0, 4).join(' | ')} ; absents des documents : ${oracleAbsent.join(', ')}`);
  for (const presentation of PRESENTATIONS_DU_CONTROLE) {
    const empoisonne = [];
    const empoisonner = (v, chemin) => {
      if (typeof v === 'string') {
        const cle = chemin.split('.').pop().replace(/\[\d+\]$/, '');
        if (STRUCTURE.has(cle) || !cheminsImprimes(chemin, presentation)) return v;
        empoisonne.push(`${v}${POISON}`);
        return `${v}${POISON}`;
      }
      if (Array.isArray(v)) return v.map((x, k) => empoisonner(x, `${chemin}[${k}]`));
      if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, empoisonner(x, chemin ? `${chemin}.${k}` : k)]));
      return v;
    };
    const perdusG = [];
    const fautesG = [];
    for (const doc of [docRiche, docCases]) {
      const avant = empoisonne.length;
      const htmlG = devisHtml(empoisonner(doc, ''), POLICES_ESSAI, presentation);
      const jg = jugerHtml(htmlG);
      const textesG = textesDuCorps(jg.racine).map((n) => n.texte);
      if (/<b[ >]/.test(htmlG)) fautesG.push('un élément <b> né d’une chaîne');
      fautesG.push(...jg.fautes.slice(0, 3));
      perdusG.push(...empoisonne.slice(avant).filter((x) => !textesG.some((y) => y.includes(x))));
    }
    const casesEmpoisonnees = empoisonne.filter((x) => /^(?:\d|sans TVA|fourniture non comprise)/.test(x)).length;
    verifier(`C.2 (${presentation}) le GABARIT échappe chacune des ${empoisonne.length} chaînes de deux documents (le détail d’une ligne, ou ses `
      + 'cases et les titres des colonnes, compris) : aucun élément né d’une chaîne, chacune relue intacte',
    empoisonne.length >= 80 && fautesG.length === 0 && perdusG.length === 0
      && (presentation !== 'classique' || (casesEmpoisonnees > 0 && empoisonne.some((x) => x.startsWith('Quantité')))),
    `${fautesG.slice(0, 3).join(' | ')} ${perdusG.slice(0, 4).join(' | ')} (cases empoisonnées : ${casesEmpoisonnees})`);
  }
});

section('C.3 et C.4 Les éléments, les attributs, et le CSS lu par jetons (listes positives) — dans les trois présentations');
await sousGarde('C.3', async () => {
  const leves = PAGES.filter((x) => x.leve).map((x) => `${x.nom} : ${x.leve}`);
  verifier(`C.3 les ${PAGES.length} pages se composent (cas A et cas-remise, trois présentations)`, leves.length === 0, leves.slice(0, 4).join(' | '));
  const jugees = PAGES.filter((x) => x.juge);
  const fautes = jugees.filter((x) => x.juge.fautes.length).map((x) => `${x.nom} : ${x.juge.fautes.slice(0, 3).join(' ; ')}`);
  verifier(`C.3 C.4 sur les ${jugees.length} pages : éléments, attributs, CSS — tout dans les listes positives ; UNE <style> — `
    + compteDesPages(jugees), fautes.length === 0 && TROIS_FOIS(jugees), fautes.slice(0, 4).join(' | '));
  /* LA CONTRE-ÉPREUVE : chaque forme refusée, glissée dans une vraie page,
     est vue ; la page juste passe (ci-dessus). */
  const base = PAGES[0].html;
  const dansLeCorps = (bout) => base.replace('</body>', `${bout}</body>`);
  const dansLeStyle = (bout) => base.replace('</style>', `\n${bout}</style>`);
  const remplacer = (a, b) => (base.includes(a) ? base.replace(a, b) : `${base}(motif « ${a} » introuvable)`);
  const SABOTS_HTML = [
    ['<script>', dansLeCorps('<script>alert(1)</script>')],
    ['<SCRIPT> en majuscules', dansLeCorps('<SCRIPT>alert(1)</SCRIPT>')],
    ['<a href>', dansLeCorps('<a href="https://exemple.test">x</a>')],
    ['<img>', dansLeCorps('<img src="x">')],
    ['<link>', remplacer('</head>', '<link href="x"></head>')],
    ['<iframe>', dansLeCorps('<iframe></iframe>')],
    ['<foreignObject> dans le SVG', remplacer('</svg>', '<foreignObject></foreignObject></svg>')],
    ['un <style> dans le SVG', remplacer('</svg>', '<style>p{}</style></svg>')],
    ['un attribut style=', dansLeCorps('<p style="color: #1A1B19">x</p>')],
    ['un attribut onclick=', dansLeCorps('<p onclick="x">x</p>')],
    ['un attribut entre apostrophes', dansLeCorps('<p class=\'x\'>x</p>')],
    ['un commentaire HTML', dansLeCorps('<!-- x -->')],
    ['un xmlns étranger', remplacer(`xmlns="${XMLNS_SVG}"`, 'xmlns="https://exemple.test/svg"')],
    ['un fill hors palette', remplacer('fill="#E85C1F"', 'fill="#FF0000"')],
    ['une entité inconnue', dansLeCorps('<p>&nbsp;</p>')],
    ['un « > » brut', dansLeCorps('<p>a > b</p>')],
  ];
  const SABOTS_CSS = [
    ['position: fixed', dansLeStyle('.x { position: fixed; }')],
    ['p\\osition: fixed', dansLeStyle('.x { p\\osition: fixed; }')],
    ['var()', dansLeStyle('.x { --p: fixed; position: var(--p); }')],
    ['@media', dansLeStyle('@media print { .x { display: none; } }')],
    ['@supports', dansLeStyle('@supports (display: grid) { .x { display: block; } }')],
    ['@import', dansLeStyle('@import url(x.css);')],
    ['margin dans @page', remplacer('@page { size: 210mm 297mm; }', '@page { size: 210mm 297mm; margin: 0; }')],
    ['@page retiré', remplacer('@page { size: 210mm 297mm; }', '')],
    ['une taille en px', dansLeStyle('.x { width: 10px; }')],
    ['une hauteur en vh', dansLeStyle('.x { width: 10vh; }')],
    ['!important', dansLeStyle('.x { display: block !important; }')],
    ['background-color', dansLeStyle('.x { background-color: #1A1B19; }')],
    ['background (une image)', dansLeStyle('.x { background: url(https://exemple.test/a.png); }')],
    ['hyphens: auto', dansLeStyle('.x { hyphens: auto; }')],
    ['html, body sans marge 0', remplacer('html, body { margin: 0; padding: 0; }', 'html, body { padding: 0; }')],
    ['le SVG sans display: block', remplacer('.bande { display: block;', '.bande { display: inline;')],
    ['break-inside sans son jumeau', dansLeStyle('.x { break-inside: avoid; }')],
    /* 2c-2 : la page à part, et elle seule (D8, S9). */
    ['break-before: page sur une autre classe', dansLeStyle('.x { break-before: page; page-break-before: always; }')],
    ['break-before: page avec .page-a-part et une autre classe', dansLeStyle('.page-a-part, .x { break-before: page; page-break-before: always; }')],
    ['break-before: page sans son jumeau', dansLeStyle('.page-a-part { break-before: page; }')],
    ['page-break-before: always sans son jumeau', dansLeStyle('.page-a-part { page-break-before: always; }')],
    ['break-before: page avec un jumeau faux', dansLeStyle('.page-a-part { break-before: page; page-break-before: avoid; }')],
    ['break-after: page sur la page à part', dansLeStyle('.page-a-part { break-after: page; page-break-after: always; }')],
    ['break-before: always sur la page à part', dansLeStyle('.page-a-part { break-before: always; page-break-before: always; }')],
    ['une couleur hors palette', dansLeStyle('.x { color: #FF0000; }')],
    ['une propriété en majuscules', dansLeStyle('.x { COLOR: #1A1B19; }')],
    ['un commentaire CSS', dansLeStyle('/* x */')],
    ['border-radius', dansLeStyle('.x { border-radius: 2pt; }')],
    ['opacity', dansLeStyle('.x { opacity: 0.5; }')],
    ['transform', dansLeStyle('.x { transform: none; }')],
    ['box-shadow', dansLeStyle('.x { box-shadow: none; }')],
    ['display: flex', dansLeStyle('.x { display: flex; }')],
    ['display: grid', dansLeStyle('.x { display: grid; }')],
    ['counter()', dansLeStyle('.x { content: counter(page); }')],
    ['@top-center', dansLeStyle('@top-center { content: "x"; }')],
    ['::before', dansLeStyle('.x::before { color: #1A1B19; }')],
    ['Oswald sur un nom tapé', dansLeStyle('.titre-zone { font-family: Oswald, sans-serif; }')],
    ['une seconde source de police', remplacer('src: url(data:font/woff2;base64,', 'src: url(https://exemple.test/i.woff2), url(data:font/woff2;base64,')],
    ['la police data: en seconde place', remplacer('src: url(data:font/woff2;base64,SU5URVItNDAw)',
      'src: local(Inter), url(data:font/woff2;base64,SU5URVItNDAw)')],
    /* M0 : rien ne sort du flux (jugerCss). */
    ['une marge négative', dansLeStyle('.x { margin-top: -3mm; }')],
    ['une marge négative dans un raccourci', dansLeStyle('.x { margin: 0 0 0 -2mm; }')],
    ['un remplissage négatif', dansLeStyle('.x { padding-left: -1pt; }')],
    ['position: absolute sur un bloc de droit', dansLeStyle('.droit { position: absolute; }')],
    ['position: absolute pour .points ET une autre classe', dansLeStyle('.points, .marques { position: absolute; }')],
    ['position: relative hors de .rang', dansLeStyle('.marques { position: relative; }')],
    ['un décalage hors de .points', dansLeStyle('.marques { top: 0; }')],
    ['un décalage négatif sur .points', remplacer('.points { position: absolute; left: 0;', '.points { position: absolute; left: -5mm;')],
  ];
  const vus = [...SABOTS_HTML, ...SABOTS_CSS].map(([nom, h]) => ({ nom, fautes: jugerHtml(h).fautes }));
  const passes = vus.filter((x) => x.fautes.length === 0).map((x) => x.nom);
  verifier(`C.3 C.4 contre-épreuve : les ${vus.length} formes refusées, glissées dans une vraie page, sont TOUTES vues`, passes.length === 0,
    passes.join(' | '));
});

section('C.5 La structure : chaque ligne dans un div.ligne ; ce qui ne doit pas se séparer — dans les trois présentations');
await sousGarde('C.5', async () => {
  const fautes = [];
  const fautesColonnes = [];
  const jugees = PAGES.filter((p) => p.juge);
  const elementsDe = (n) => (n.enfants || []).filter((e) => e.nom);
  /* LES TITRES DES COLONNES, en toutes lettres (P1 du cahier M1) : la case
     de la rangée = la clé de même nom des titres de la ligne qui suit, ET ce
     texte-ci. */
  const TITRES_ECRITS = { designation: 'Désignation', quantite: 'Quantité', prixUnitaire: 'Prix unitaire', tva: 'TVA', total: 'Total' };
  const CASE_DU_TITRE = { 'entete-quantite': 'col-quantite', 'entete-prix': 'col-prix', 'entete-tva': 'col-tva', 'entete-montant': 'ligne-montant' };
  let entetesVues = 0;
  let casesVues = 0;
  for (const x of jugees) {
    const { racine } = x.juge;
    const ordre = [];
    parcourir(racine, (n) => { if (n.nom) ordre.push(n); });
    const lignes = ordre.filter((n) => n.nom === 'div' && aLaClasse(n, 'ligne'));
    const duDocument = [...x.d.decompte.filter((b) => b.genre === 'ligne'), ...(x.d.options ? x.d.options.lignes : [])];
    const classique = x.presentation === 'classique';
    const reel = !!(x.i.emetteur && x.i.emetteur.regime_tva === 'reel');
    const designations = lignes.map((l) => {
      const e = elementsDe(l);
      const t = e[0] && aLaClasse(e[0], 'ligne-texte') ? e[0] : null;
      return t && elementsDe(t)[0] ? texteDe(elementsDe(t)[0]) : null;
    });
    if (!egal(designations, duDocument.map((l) => l.designation))) fautes.push(`${x.nom} : les div.ligne ≠ les lignes du document`);
    /* Le premier enfant d'une ligne est `ligne-texte`, le DERNIER
       `ligne-montant` ; entre les deux, rien en Épuré et en Compact — en
       Classique, exactement la quantité, le prix à l'unité, puis le taux SI
       ET SEULEMENT SI le régime est réel. */
    const formeAttendue = ['ligne-texte', ...(classique ? ['col-quantite', 'col-prix', ...(reel ? ['col-tva'] : [])] : []), 'ligne-montant'];
    lignes.forEach((l, k) => {
      const e = elementsDe(l);
      const forme = e.map((c) => classesDe(c).join('.'));
      if (!egal(forme, formeAttendue)) fautesColonnes.push(`${x.nom} : la ligne ${k + 1} a ${JSON.stringify(forme)}, attendu ${JSON.stringify(formeAttendue)}`);
      const l2 = duDocument[k];
      if (!classique || !l2) return;
      /* Chaque case porte le morceau de SA ligne, vides comprises. */
      const attendues = [l2.cases.quantite, l2.cases.prixUnitaire, ...(reel ? [l2.cases.tva] : [])].map((v) => (v == null ? '' : v));
      const vues = e.slice(1, -1).map(texteDe);
      casesVues += vues.length;
      if (!egal(vues, attendues)) fautesColonnes.push(`${x.nom} : les cases de la ligne ${k + 1} : ${JSON.stringify(vues)} ≠ ${JSON.stringify(attendues)}`);
    });
    const montants = lignes.map((l) => {
      const e = elementsDe(l);
      const m = e[e.length - 1];
      return m && aLaClasse(m, 'ligne-montant') ? texteDe(m) : null;
    });
    if (!egal(montants, duDocument.map((l) => l.total))) fautes.push(`${x.nom} : un total hors de sa ligne`);
    const garde = (n) => ancetres(n).find((a) => a.nom === 'div' && aLaClasse(a, 'garde-ensemble')) || null;
    /* LES RANGÉES DE TITRES DES COLONNES (P1, T3) : autant que d'entrées
       qui portent `intitules` en Classique, aucune ailleurs ; chacune
       IMMÉDIATEMENT suivie de la ligne qui porte ces titres (la suivante des
       sœurs), dans le même garde-ensemble ; ses cases dans l'ordre, chacune
       avec le texte de sa clé, et la k-ième en face de la k-ième case de la
       ligne. */
    const entetes = ordre.filter((n) => n.nom === 'div' && aLaClasse(n, 'colonnes-entete'));
    const porteurs = duDocument.map((l, k) => ({ l, k })).filter(({ l }) => l.intitules);
    if (entetes.length !== (classique ? porteurs.length : 0)) {
      fautesColonnes.push(`${x.nom} : ${entetes.length} rangée(s) de titres des colonnes, ${classique ? porteurs.length : 0} attendue(s)`);
    } else {
      entetes.forEach((en, j) => {
        entetesVues += 1;
        const { l, k } = porteurs[j];
        const t = l.intitules;
        const avecTva = t.tva != null;
        if (avecTva !== reel) fautesColonnes.push(`${x.nom} : le titre « TVA » ${avecTva ? 'posé' : 'absent'} au régime ${reel ? 'réel' : 'non réel'}`);
        const cles = ['designation', 'quantite', 'prixUnitaire', ...(avecTva ? ['tva'] : []), 'total'];
        const classes = elementsDe(en).map((c) => classesDe(c).join('.'));
        const attendues = ['entete-designation', 'entete-quantite', 'entete-prix', ...(avecTva ? ['entete-tva'] : []), 'entete-montant'];
        if (!egal(classes, attendues)) fautesColonnes.push(`${x.nom} : la rangée ${j + 1} a ${JSON.stringify(classes)}`);
        const textes = elementsDe(en).map(texteDe);
        if (!egal(textes, cles.map((c) => t[c])) || !egal(textes, cles.map((c) => TITRES_ECRITS[c]))) {
          fautesColonnes.push(`${x.nom} : la rangée ${j + 1} dit ${JSON.stringify(textes)}`);
        }
        const freres = elementsDe(en.parent);
        const suivante = freres[freres.indexOf(en) + 1];
        if (suivante !== lignes[k]) fautesColonnes.push(`${x.nom} : la rangée ${j + 1} n’est pas suivie de la ligne « ${l.designation} »`);
        const g = garde(en);
        if (!g || !lignes[k] || !ancetres(lignes[k]).includes(g)) fautesColonnes.push(`${x.nom} : la rangée ${j + 1} hors du garde-ensemble de sa ligne`);
        const enFace = classes.slice(1).map((c) => CASE_DU_TITRE[c]);
        const casesDeLaLigne = lignes[k] ? elementsDe(lignes[k]).slice(1).map((c) => classesDe(c).join('.')) : [];
        if (!egal(enFace, casesDeLaLigne)) fautesColonnes.push(`${x.nom} : la rangée ${j + 1} n’est pas en face des cases de sa ligne`);
      });
    }
    /* Les totaux avec la DERNIÈRE ligne (ou option) qui les précède. */
    const totaux = ordre.filter((n) => n.nom === 'table' && aLaClasse(n, 'totaux'));
    if (!totaux.length) fautes.push(`${x.nom} : aucune table des totaux`);
    totaux.forEach((t) => {
      const g = garde(t);
      if (!g) fautes.push(`${x.nom} : des totaux hors de tout garde-ensemble`);
      else if (lignes.length && !ancetres(lignes[lignes.length - 1]).includes(g)) fautes.push(`${x.nom} : les totaux séparés de la dernière ligne`);
    });
    /* Chaque titre du détail avec la première ligne qui le suit. */
    const titres = ordre.filter((n) => (n.nom === 'div' && (aLaClasse(n, 'titre-zone') || aLaClasse(n, 'titre-piece')))
      || (n.nom === 'p' && aLaClasse(n, 'titre-section') && texteDe(n) !== x.d.titres.client));
    titres.forEach((t) => {
      const suivante = lignes.find((l) => ordre.indexOf(l) > ordre.indexOf(t));
      if (!suivante) return;
      const g = garde(t);
      if (!g || !ancetres(suivante).includes(g)) fautes.push(`${x.nom} : le titre « ${texteDe(t)} » séparé de sa première ligne`);
    });
  }
  verifier(`C.5 sur ${jugees.length} pages : une ligne = un div.ligne (désignation, total) ; les totaux avec la dernière ligne ; `
    + `chaque titre avec la première ligne qui le suit — ${compteDesPages(jugees)}`, fautes.length === 0 && TROIS_FOIS(jugees),
  fautes.slice(0, 5).join(' | '));
  verifier(`C.5 (M1) une ligne : « ligne-texte » d’abord, « ligne-montant » en dernier ; rien entre les deux en Épuré et en Compact ; en `
    + `Classique, la quantité, le prix à l’unité et (au réel seulement) le taux, chacun le morceau de SA ligne (${casesVues} cases) ; `
    + `${entetesVues} rangées de titres des colonnes, une par ligne qui les porte, en Classique seulement : leurs textes en toutes `
    + 'lettres, chacune suivie de sa ligne dans le même garde-ensemble, en face de ses cases',
  fautesColonnes.length === 0 && casesVues > 0 && entetesVues > 0, fautesColonnes.slice(0, 6).join(' | '));
  /* 2c-2 (cahier §8.1, C.5 ; D8, D10, CT13, EC1) : LE FORMULAIRE, ET LUI
     SEUL, PORTE `.page-a-part` — il commence une page ; et LES SIGNATURES
     NE SONT JAMAIS SEULES dans leur enveloppe : le `garde-ensemble` qui les
     porte commence par autre chose qu'elles (le dernier paragraphe du bloc
     qui les précède). Mesuré par la critique : sans cette enveloppe, une
     page ne portait QUE les signatures. */
  const fautes2c2 = [];
  for (const x of jugees) {
    const ordre = [];
    parcourir(x.juge.racine, (n) => { if (n.nom) ordre.push(n); });
    const aPart = ordre.filter((n) => aLaClasse(n, INVARIANTS_DE_PAGE.classePageAPart));
    if (aPart.length !== (x.d.formulaire ? 1 : 0)) fautes2c2.push(`${x.nom} : ${aPart.length} élément(s) .page-a-part`);
    aPart.forEach((n) => {
      const premier = textesDuCorps(n)[0];
      if (!x.d.formulaire || !premier || premier.texte !== x.d.formulaire.titre) fautes2c2.push(`${x.nom} : .page-a-part ne commence pas par le formulaire`);
    });
    const signatures = ordre.filter((n) => n.nom === 'div' && aLaClasse(n, 'signatures'));
    if (signatures.length !== 1) fautes2c2.push(`${x.nom} : ${signatures.length} bloc(s) de signatures`);
    signatures.forEach((sg) => {
      const env = ancetres(sg).find((a) => a.nom === 'div' && aLaClasse(a, 'garde-ensemble'));
      if (!env) { fautes2c2.push(`${x.nom} : des signatures hors de toute enveloppe`); return; }
      const avant = textesDuCorps(env).map((t) => t.texte);
      const debut = textesDuCorps(sg).map((t) => t.texte)[0];
      if (!avant.length || avant[0] === debut) fautes2c2.push(`${x.nom} : des signatures SEULES dans leur enveloppe`);
      if (aPart.some((n) => ancetres(sg).includes(n))) fautes2c2.push(`${x.nom} : des signatures dans le formulaire`);
      /* …et dans l'enveloppe du DERNIER bloc présent avant elles (la demande
         de commencer, sinon la certification…, sinon les informations ou
         les conditions) : l'hôte est recalculé ICI, à part du gabarit (S71 ;
         relevé par le banc : « pas seules » ne voyait pas un autre hôte). */
      const AVANT_LES_SIGNATURES = ['dechets', 'energie', 'retractation', 'piecesRemplacees', 'certification', 'executionAnticipee'];
      const bloc = [...AVANT_LES_SIGNATURES].reverse().find((k) => x.d[k]);
      let attendu = null;
      if (bloc) { const env = x.d[bloc].enveloppes[x.d[bloc].enveloppes.length - 1]; attendu = env[env.length - 1].texte; }
      else if (x.d.informations.length) attendu = x.d.informations[x.d.informations.length - 1];
      else if (x.d.conditions.length) attendu = x.d.conditions[x.d.conditions.length - 1];
      if (attendu && !avant.some((t) => t === attendu || t.includes(attendu))) fautes2c2.push(`${x.nom} : les signatures hors de l’enveloppe de « ${bloc || 'la fin'} »`);
    });
  }
  verifier(`C.5 sur ${jugees.length} pages : le formulaire, et lui seul, porte .page-a-part ; les signatures, une fois, jamais seules dans `
    + 'leur enveloppe, jamais dans le formulaire', fautes2c2.length === 0 && TROIS_FOIS(jugees), fautes2c2.slice(0, 5).join(' | '));
  const essai = docDe('payant, réduction').d;
  verifier('C.5 le cas « payant… » a bien une zone, une pièce, des options (sinon la structure n’est pas éprouvée)',
    essai.decompte.some((b) => b.genre === 'zone') && essai.decompte.some((b) => b.genre === 'piece') && !!essai.options, '');
  /* M2 (étape 2a, cahier §3.1 et §7.2) : LA PLACE DU LOGO, présentation par
     présentation — une fois, en haut de la page 1 (Q1, Q2) : en
     « Classique », entre la bande et l'en-tête (centré par sa règle) ; en
     « Épuré », en tête du bloc de l'entreprise (à gauche) ; en
     « Compact », en tête du bloc du devis (à droite). Écrit ICI, à part du
     gabarit. */
  const placeDuLogo = (racine, presentation) => {
    let bloc = null;
    parcourir(racine, (n) => { if (aLaClasse(n, 'logo-bloc')) bloc = n; });
    if (!bloc) return 'aucun .logo-bloc';
    const parent = bloc.parent;
    const freres = (parent.enfants || []).filter((e) => e.nom);
    if (presentation === 'classique') {
      const k = freres.indexOf(bloc);
      return parent.nom === 'body' && k === 1 && aLaClasse(freres[0], 'bande') && aLaClasse(freres[2], 'entete') ? null
        : 'en « Classique », pas entre la bande et l’en-tête';
    }
    const hote = presentation === 'epure' ? 'emetteur' : 'devis';
    return aLaClasse(parent, hote) && freres[0] === bloc && aLaClasse(parent.parent, 'entete') ? null
      : `en « ${presentation} », pas en tête de .entete .${hote}`;
  };
  const fautesPlace = [];
  let pagesAvecLogo = 0;
  for (const x of PAGES.filter((y) => y.html && y.d && y.d.logo)) {
    pagesAvecLogo += 1;
    const f = placeDuLogo(lireHtml(x.html).racine, x.presentation);
    if (f) fautesPlace.push(`${x.nom} : ${f}`);
  }
  verifier(`C.5 M2 : la place du logo sur ${pagesAvecLogo} pages — « Classique » entre la bande et l’en-tête, « Épuré » en tête du bloc de `
    + 'l’entreprise, « Compact » en tête du bloc du devis ; une seule fois', fautesPlace.length === 0 && pagesAvecLogo >= 15
    && pagesAvecLogo % 3 === 0, fautesPlace.slice(0, 4).join(' | '));
});

section('C.6 Les marques dans le flux — dans les trois présentations');
await sousGarde('C.6', async () => {
  const fautes = [];
  const jugees = PAGES.filter((p) => p.juge);
  for (const x of jugees) {
    const blocs = [];
    parcourir(x.juge.racine, (n) => { if (n.nom === 'div' && aLaClasse(n, 'marques')) blocs.push(n); });
    const vues = blocs.length === 1 ? blocs[0].enfants.map(texteDe) : null;
    const attendues = ['APERÇU — ce document n’est pas remis', ...(x.i.statut === 'essai' ? ['Document d’essai — sans valeur'] : []),
      ...(x.i.mode === 'exemple' ? ['Exemple — données inventées'] : [])];
    if (!egal(vues, attendues)) fautes.push(`${x.nom} : ${JSON.stringify(vues)}`);
  }
  verifier('C.6 « APERÇU — ce document n’est pas remis » toujours ; « Document d’essai — sans valeur » dès que le statut vaut essai ; '
    + `« Exemple — données inventées » en mode exemple — ${compteDesPages(jugees)}`, fautes.length === 0 && TROIS_FOIS(jugees),
  fautes.slice(0, 4).join(' | '));
  const societe = PAGES.find((x) => x.nom.startsWith('éditeur en société'));
  const exemple = PAGES.find((x) => x.nom === 'mode exemple');
  verifier('C.6 les cas « éditeur en société » et « mode exemple » sont bien jugés', !!(societe && societe.juge && exemple && exemple.juge), '');
});

section('C.7 Le numéro en attente, par sa STRUCTURE (§4.6) — dans les trois présentations');
await sousGarde('C.7', async () => {
  const fautes = [];
  const jugees = PAGES.filter((p) => p.juge);
  for (const x of jugees) {
    const numeros = [];
    parcourir(x.juge.racine, (n) => { if (n.nom === 'p' && aLaClasse(n, 'numero')) numeros.push(n); });
    if (numeros.length !== 1) { fautes.push(`${x.nom} : ${numeros.length} numéros`); continue; }
    const [n] = numeros;
    const [texte, rang, ...reste] = n.enfants;
    const forme = texte && texte.texte === `N° DEV-${x.i.annee}-` && rang && rang.nom === 'span' && aLaClasse(rang, 'rang') && !reste.length
      && rang.enfants.length === 2 && aLaClasse(rang.enfants[0], 'gabarit') && texteDe(rang.enfants[0]) === '0000'
      && rang.enfants[0].enfants.length === 1 && aLaClasse(rang.enfants[1], 'points') && texteDe(rang.enfants[1]) === '····'
      && rang.enfants[1].enfants.length === 1;
    if (!forme) fautes.push(`${x.nom} : ${JSON.stringify(texteDe(n))}`);
    if (x.d.numero.enAttente !== true || 'rang' in x.d.numero) fautes.push(`${x.nom} : le document n’est pas « en attente »`);
    const chiffres = textesDuCorps(x.juge.racine).filter((t) => /DEV-\d{4}-\d/.test(t.texte));
    if (chiffres.length) fautes.push(`${x.nom} : un rang écrit (« ${chiffres[0].texte} »)`);
  }
  verifier('C.7 « N° DEV-2026- », puis span.rang = span.gabarit « 0000 » + span.points « ···· », rien d’autre ; jamais un rang écrit — '
    + compteDesPages(jugees), fautes.length === 0 && RANG_GABARIT === '0000' && TROIS_FOIS(jugees), fautes.slice(0, 4).join(' | '));
  const d = DOCS_A[0].d;
  const leve = (doc) => { try { devisHtml(doc, POLICES_ESSAI); return false; } catch { return true; } };
  verifier('C.7 un numéro remis (enAttente faux, ou un rang) ne passe pas par le gabarit : il LÈVE',
    leve({ ...d, numero: { ...d.numero, enAttente: false } }) && leve({ ...d, numero: { ...d.numero, rang: '0001' } })
      && leve({ ...d, numeroAffiche: 'DEV-2025-····' }), '');
});

/* ================================================================== */
/*  LES POLICES ENGENDRÉES, et un VRAI lecteur de WOFF2 (C.8, D)        */
/* ================================================================== */

/* `polices-devis.js` n'est jamais importé en haut d'un fichier (§4.9) :
   ici non plus — il se charge au moment de s'en servir. */
let policesChargees = null;
const chargerPolices = async () => {
  if (!policesChargees) policesChargees = await import(pathToFileURL(path.resolve('src/data/polices-devis.js')).href);
  return policesChargees;
};
const CLES_POLICES = Object.freeze(['inter400', 'inter700', 'oswald600']);
const sha256 = (v) => createHash('sha256').update(typeof v === 'string' ? v : Buffer.from(v)).digest('hex');

/* LE LECTEUR DE WOFF2 (T11) — écrit ici, sans fontTools : un en-tête de 48
   octets, un répertoire de tables dont les longueurs sont en UIntBase128,
   PUIS un seul flux Brotli. `brotliDecompressSync` appelé sur le fichier
   entier échoue : il faut d'abord sauter l'en-tête et le répertoire. Il ne
   détransforme aucune table : il ne lit que `cmap`, `name` et `maxp`, que
   WOFF2 ne transforme jamais. Le générateur lit la même chose par fontTools :
   deux lecteurs indépendants doivent tomber d'accord (D.3). */
const ETIQUETTES_WOFF2 = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep',
  'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB', 'EBSC',
  'JSTF', 'MATH', 'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln', 'cvar', 'fdsc', 'feat', 'fmtx',
  'fvar', 'gvar', 'hsty', 'just', 'lcar', 'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill'];
function lireWoff2(octets) {
  const b = Buffer.from(octets);
  const leve = (m) => { throw new Error(`WOFF2 : ${m}`); };
  if (b.length < 48 || b.toString('latin1', 0, 4) !== 'wOF2') leve('pas de signature « wOF2 »');
  const saveur = b.readUInt32BE(4);
  if (saveur === 0x74746366) leve('une collection (ttcf), non attendue');
  if (b.readUInt32BE(8) !== b.length) leve(`longueur annoncée ${b.readUInt32BE(8)}, lue ${b.length}`);
  const nbTables = b.readUInt16BE(12);
  const tailleCompressee = b.readUInt32BE(20);
  let o = 48;
  const b128 = () => {
    let v = 0;
    for (let i = 0; i < 5; i += 1) {
      if (o >= b.length) leve('répertoire coupé');
      const x = b[o];
      o += 1;
      if (i === 0 && x === 0x80) leve('UIntBase128 qui commence par un zéro');
      if (v > 0x1FFFFFF) leve('UIntBase128 qui déborde');
      v = v * 128 + (x & 0x7f);
      if (!(x & 0x80)) return v;
    }
    return leve('UIntBase128 sur plus de cinq octets');
  };
  const tables = [];
  for (let i = 0; i < nbTables; i += 1) {
    const drapeaux = b[o];
    o += 1;
    let etiquette = ETIQUETTES_WOFF2[drapeaux & 0x3f];
    if ((drapeaux & 0x3f) === 0x3f) { etiquette = b.toString('latin1', o, o + 4); o += 4; }
    const version = drapeaux >> 6;
    const origine = b128();
    const transformee = etiquette === 'glyf' || etiquette === 'loca' ? version === 0 : version !== 0;
    tables.push({ etiquette, origine, longueur: transformee ? b128() : origine, transformee });
  }
  if (o + tailleCompressee > b.length) leve('flux compressé coupé');
  const flux = zlib.brotliDecompressSync(b.subarray(o, o + tailleCompressee));
  const attendu = tables.reduce((s, t) => s + t.longueur, 0);
  if (flux.length !== attendu) leve(`un flux de ${flux.length} octets pour des tables de ${attendu}`);
  const parEtiquette = {};
  let d = 0;
  for (const t of tables) {
    parEtiquette[t.etiquette] = { ...t, octets: flux.subarray(d, d + t.longueur) };
    d += t.longueur;
  }
  return { saveur, tables: parEtiquette, etiquettes: tables.map((t) => t.etiquette) };
}
/* Une police SFNT (le TTF d'origine) : douze octets, puis seize par table. */
function lireSfnt(octets) {
  const b = Buffer.from(octets);
  const n = b.readUInt16BE(4);
  const tables = {};
  for (let i = 0; i < n; i += 1) {
    const r = 12 + 16 * i;
    const etiquette = b.toString('latin1', r, r + 4);
    tables[etiquette] = { octets: b.subarray(b.readUInt32BE(r + 8), b.readUInt32BE(r + 8) + b.readUInt32BE(r + 12)) };
  }
  return { saveur: b.readUInt32BE(0), tables };
}
/* LES CARACTÈRES QU'UNE CMAP PORTE : ceux qui mènent à un glyphe autre que
   le glyphe vide (0), dans les tables Unicode (formats 4 et 12). Le format 4
   se lit EN ENTIER — `idDelta`, `idRangeOffset` —, pas seulement ses
   plages : un caractère d'une plage peut mener au glyphe vide. */
function caracteresDeLaCmap(cmap) {
  const c = Buffer.from(cmap);
  const points = new Set();
  let lues = 0;
  for (let i = 0; i < c.readUInt16BE(2); i += 1) {
    const plateforme = c.readUInt16BE(4 + i * 8);
    const codage = c.readUInt16BE(6 + i * 8);
    const off = c.readUInt32BE(8 + i * 8);
    if (!(plateforme === 0 || (plateforme === 3 && (codage === 1 || codage === 10)))) continue;
    const format = c.readUInt16BE(off);
    lues += 1;
    if (format === 4) {
      const seg2 = c.readUInt16BE(off + 6);
      const fins = off + 14;
      const debuts = fins + seg2 + 2;
      const deltas = debuts + seg2;
      const decalages = deltas + seg2;
      for (let k = 0; k < seg2 / 2; k += 1) {
        const a = c.readUInt16BE(debuts + 2 * k);
        const z = c.readUInt16BE(fins + 2 * k);
        const delta = c.readUInt16BE(deltas + 2 * k);
        const dec = c.readUInt16BE(decalages + 2 * k);
        for (let x = a; x <= z && x !== 0xFFFF; x += 1) {
          let g;
          if (dec === 0) g = (x + delta) & 0xFFFF;
          else {
            const g0 = c.readUInt16BE(decalages + 2 * k + dec + 2 * (x - a));
            g = g0 === 0 ? 0 : (g0 + delta) & 0xFFFF;
          }
          if (g !== 0) points.add(x);
        }
      }
    } else if (format === 12) {
      for (let k = 0; k < c.readUInt32BE(off + 12); k += 1) {
        const r = off + 16 + 12 * k;
        const a = c.readUInt32BE(r);
        const z = c.readUInt32BE(r + 4);
        const g0 = c.readUInt32BE(r + 8);
        for (let x = a; x <= z; x += 1) if (g0 + (x - a) !== 0) points.add(x);
      }
    } else {
      throw new Error(`cmap : le format ${format} n’est pas lu par ce lecteur`);
    }
  }
  if (!lues) throw new Error('cmap : aucune table Unicode');
  return points;
}
/* LES NOMS (plateforme Windows, anglais), en UTF-16 gros-boutiste. */
function nomsDeLaPolice(name) {
  const n = Buffer.from(name);
  const base = n.readUInt16BE(4);
  const noms = {};
  for (let i = 0; i < n.readUInt16BE(2); i += 1) {
    const r = 6 + i * 12;
    const [plateforme, codage, langue, id, longueur, off] = [0, 2, 4, 6, 8, 10].map((x) => n.readUInt16BE(r + x));
    if (plateforme === 3 && (codage === 1 || codage === 10) && langue === 0x409) {
      const o = n.subarray(base + off, base + off + longueur);
      let t = '';
      for (let k = 0; k + 1 < o.length; k += 2) t += String.fromCharCode(o.readUInt16BE(k));
      noms[id] = t;
    }
  }
  return noms;
}
/* « U+0020-007E,U+00A0 » ↔ un ensemble de points de code. */
function depuisPlages(texte) {
  const s = new Set();
  for (const p of String(texte).split(',')) {
    const m = /^U\+([0-9A-F]{4,6})(?:-([0-9A-F]{4,6}))?$/.exec(p.trim());
    if (!m) throw new Error(`une plage illisible : « ${p} »`);
    const a = parseInt(m[1], 16);
    const z = m[2] ? parseInt(m[2], 16) : a;
    for (let c = a; c <= z; c += 1) s.add(c);
  }
  return s;
}
function enPlages(points) {
  const tri = [...new Set(points)].sort((a, b) => a - b);
  const plages = [];
  for (const c of tri) {
    const derniere = plages[plages.length - 1];
    if (derniere && c === derniere[1] + 1) derniere[1] = c; else plages.push([c, c]);
  }
  const hex = (c) => c.toString(16).toUpperCase().padStart(4, '0');
  return plages.map(([a, b]) => (a === b ? `U+${hex(a)}` : `U+${hex(a)}-${hex(b)}`)).join(',');
}
/* Ce que chaque police PORTE, écrit EN TOUTES LETTRES (K11 : l'oracle n'est
   pas le code) — relevé le 27/11 sur les sous-ensembles engendrés. Inter :
   le latin de base, le latin-1, le latin étendu A (sans U+0149, que la police
   n'a pas), les virgules souscrites du roumain, la ponctuation, l'euro, le
   carré blanc (une case à cocher, pour 2c-2). Oswald : le latin de base et le
   latin-1, la ponctuation qu'il a — ni l'espace fine insécable, ni le trait
   d'union insécable, ni le latin étendu : il ne reçoit que des libellés
   fixes. */
const POINTS_ATTENDUS = Object.freeze({
  inter400: 'U+0020-007E,U+00A0-00AC,U+00AE-0148,U+014A-017F,U+0218-021B,U+2010-2027,U+202F-203A,U+20AC,U+2122,U+2212,U+2264-2265,U+25A1',
  inter700: 'U+0020-007E,U+00A0-00AC,U+00AE-0148,U+014A-017F,U+0218-021B,U+2010-2027,U+202F-203A,U+20AC,U+2122,U+2212,U+2264-2265,U+25A1',
  oswald600: 'U+0020-007E,U+00A0-00AC,U+00AE-00FF,U+0152-0153,U+0178,U+2010,U+2013-2014,U+2018-201A,U+201C-201E,U+2020-2022,'
    + 'U+2026,U+2030,U+2032-2033,U+2039-203A,U+20AC,U+2122,U+2212,U+2264-2265',
});
/* Les noms que chaque police doit garder, en toutes lettres : le droit
   d'auteur (0), le nom PostScript (6 : celui qu'un PDF écrit, et que le
   tampon lit pour dire « les polices d'Opus »), l'adresse de la licence
   (14) ; le nom 13 doit citer la licence. */
const NOMS_ATTENDUS = Object.freeze({
  inter400: { 0: 'Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter)', 6: 'Inter-Regular', 14: 'https://openfontlicense.org' },
  inter700: { 0: 'Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter)', 6: 'Inter-Bold', 14: 'https://openfontlicense.org' },
  oswald600: { 0: 'Copyright 2016 The Oswald Project Authors (https://github.com/googlefonts/OswaldFont)', 6: 'Oswald-SemiBold',
    14: 'https://scripts.sil.org/OFL' },
});
/* Une police engendrée, lue : ses octets, son WOFF2, sa cmap, ses noms. */
async function policesLues() {
  const P = await chargerPolices();
  return Object.fromEntries(CLES_POLICES.map((k) => {
    const octets = Buffer.from(P.POLICES_DEVIS[k], 'base64');
    const w = lireWoff2(octets);
    return [k, { octets, woff2: w, points: caracteresDeLaCmap(w.tables.cmap.octets), noms: nomsDeLaPolice(w.tables.name.octets),
      glyphes: w.tables.maxp.octets.readUInt16BE(4) }];
  }));
}

/* Les textes permis en Oswald (2c-1 : quatre libellés fixes ; 2c-2 : les
   titres des blocs de droit, annexe A.1.17 du cahier). */
const TEXTES_EN_OSWALD = Object.freeze(['DEVIS', 'Client', 'Détail des travaux', 'Options, non comprises dans le total',
  'INFORMATIONS CONCERNANT L’EXERCICE DU DROIT DE RÉTRACTATION', 'Droit de rétractation', 'Déchets du chantier',
  'Travaux d’économies d’énergie ou d’énergie renouvelable', 'Pièces, éléments ou appareils remplacés',
  'Certification du client pour le taux réduit de TVA', 'Demande de commencer les travaux avant la fin du délai de rétractation',
  'Signatures', 'MODÈLE DE FORMULAIRE DE RÉTRACTATION']);
section('C.8 Les polices, la palette, Oswald — dans les trois présentations');
await sousGarde('C.8', async () => {
  const fautes = [];
  const jugees = PAGES.filter((p) => p.juge);
  for (const x of jugees) {
    const f = x.juge.faces.map((y) => `${y.famille} ${y.graisse} ${y.b64}`).sort();
    const attendu = [`Inter 400 ${POLICES_ESSAI.inter400}`, `Inter 700 ${POLICES_ESSAI.inter700}`, `Oswald 600 ${POLICES_ESSAI.oswald600}`].sort();
    if (!egal(f, attendu)) fautes.push(`${x.nom} : ${JSON.stringify(f)}`);
    /* Oswald : des libellés fixes, et rien d'autre. 2c-2 (DÉCIDÉ, cahier
       §8.1 C.8 et annexe A.1.17) : les titres des blocs de droit, écrits
       ICI en toutes lettres (pas lus dans `OPUS`) ; « Droit de
       rétractation » en Oswald SEULEMENT comme titre du bloc d'un devis
       tout urgent — l'intertitre de l'avis, au même texte, reste en Inter
       gras ; jamais « □ », jamais « Pour l’entreprise » ni « Le client ». */
    let droitEnOswald = 0;
    parcourir(x.juge.racine, (n) => {
      if (n.nom && CLASSES_EN_OSWALD.some((c) => aLaClasse(n, c))) {
        const t = texteDe(n);
        if (t === 'Droit de rétractation') droitEnOswald += 1;
        if (!TEXTES_EN_OSWALD.includes(t) || t.includes('□')) fautes.push(`${x.nom} : « ${t} » en Oswald`);
      }
    });
    const blocUrgenceSeule = x.d.retractation && x.d.retractation.titre === 'Droit de rétractation' ? 1 : 0;
    if (droitEnOswald !== blocUrgenceSeule) fautes.push(`${x.nom} : « Droit de rétractation » ${droitEnOswald} fois en Oswald (${blocUrgenceSeule} attendu)`);
  }
  verifier('C.8 trois @font-face — Inter 400, Inter 700, Oswald 600 — chacun avec SA police, en seule source ; Oswald ne reçoit '
    + 'que « DEVIS », « Client », « Détail des travaux », « Options, non comprises dans le total » et les neuf titres des blocs de droit '
    + `(« Droit de rétractation » seulement comme titre de bloc) — ${compteDesPages(jugees)}`, fautes.length === 0 && TROIS_FOIS(jugees)
    && egal(CLASSES_EN_OSWALD,
    ['titre-devis', 'titre-section']) && OPUS_IMPRIME.signaturesTitre === 'Signatures', fautes.slice(0, 4).join(' | '));
  verifier('C.8 la palette du papier = celle de theme.js (encre, gris, filet, orange à lire, orange de la bande)',
    egal(PALETTE_PAPIER, PALETTE_ATTENDUE) && PALETTE_PAPIER.encre === COULEURS.ink && PALETTE_PAPIER.gris === COULEURS.muted
      && PALETTE_PAPIER.filet === COULEURS.line && PALETTE_PAPIER.orangeLire === COULEURS.accentTexte
      && PALETTE_PAPIER.orangeBande === COULEURS.accent, JSON.stringify(PALETTE_PAPIER));
  const d = DOCS_A[0].d;
  const leve = (p) => { try { devisHtml(d, p); return false; } catch { return true; } };
  verifier('C.8 une police absente, une police qui n’est pas du base64 (une parenthèse qui fermerait l’adresse), une police '
    + 'au-delà de 1 Mo : le gabarit LÈVE', leve(null) && leve({ ...POLICES_ESSAI, oswald600: undefined })
    && leve({ ...POLICES_ESSAI, inter400: 'AAAA) , url(https://exemple.test/x' }) && leve({ ...POLICES_ESSAI, inter700: 'A'.repeat(1000004) })
    && LIMITE_POLICE === 1000000, '');
  /* LES VRAIES POLICES (étape 3) : chaque page composée avec `polices-devis.js`
     passe les mêmes listes positives — le base64 réel ne trompe pas la
     lecture du CSS —, et ses trois @font-face portent EXACTEMENT les trois
     chaînes engendrées, chacune sous la limite. */
  const P = await chargerPolices();
  const lues = await policesLues();
  const fautesVraies = [];
  const attenduVrai = [`Inter 400 ${P.POLICES_DEVIS.inter400}`, `Inter 700 ${P.POLICES_DEVIS.inter700}`,
    `Oswald 600 ${P.POLICES_DEVIS.oswald600}`].sort();
  let pagesVraies = 0;
  for (const x of DOCS_A) {
    for (const presentation of PRESENTATIONS_DU_CONTROLE) {
      pagesVraies += 1;
      const html = devisHtml(x.d, P.POLICES_DEVIS, presentation);
      const j = jugerHtml(html);
      if (j.fautes.length) fautesVraies.push(`${x.c.nom} (${presentation}) : ${j.fautes.slice(0, 2).join(' ; ')}`);
      if (!egal(j.faces.map((y) => `${y.famille} ${y.graisse} ${y.b64}`).sort(), attenduVrai)) {
        fautesVraies.push(`${x.c.nom} (${presentation}) : les @font-face ne portent pas les polices engendrées`);
      }
      const adresses = (html.match(/url\(/g) || []).length;
      if (adresses !== 3) fautesVraies.push(`${x.c.nom} (${presentation}) : ${adresses} adresses url(…)`);
    }
  }
  verifier(`C.8 avec les VRAIES polices (polices-devis.js) : les ${pagesVraies} pages (${DOCS_A.length} cas, trois présentations) passent les `
    + 'listes positives, et leurs trois '
    + '@font-face portent exactement les trois chaînes engendrées, chacune sous 1 Mo', fautesVraies.length === 0
    && pagesVraies === 3 * DOCS_A.length && CLES_POLICES.every((k) => P.POLICES_DEVIS[k].length < LIMITE_POLICE), fautesVraies.slice(0, 3).join(' | '));
  /* OSWALD NE REÇOIT QUE CE QU'IL PORTE (K-m8) : chaque caractère de chaque
     texte posé dans une classe en Oswald est dans SA cmap — sinon WebKit
     prendrait, pour ce caractère, une police du téléphone, et la propriété
     des polices resterait verte. Et chaque caractère qu'OPUS écrit sur une
     page est dans celle d'Inter. Ce qui est TAPÉ (une désignation, un nom,
     un délai) peut porter n'importe quoi — une espace idéographique, un
     caractère chinois : WebKit le dessine alors dans une police du
     téléphone, pour ce caractère seulement ; on le retire avant de juger,
     blancs compris (`saisiesDe` ne garde pas une saisie faite de blancs). */
  const nonPortes = (texte, points) => [...String(texte)].filter((ch) => !points.has(ch.codePointAt(0)));
  const retirer = (t, liste) => liste.reduce((x, y) => x.split(y).join(''), t);
  const tapees = (i) => {
    const blanches = chaines({ d: i.devis, l: i.lignes, c: i.client, e: i.emetteur, n: i.entreprise, a: i.assurances, t: i.tarifs })
      .map((x) => x.texte).filter((t) => t.length > 0 && !t.trim());
    return [...saisiesDe(i), ...new Set(blanches)];
  };
  const horsOswald = new Map();
  const horsInter = new Map();
  let enOswald = 0;
  for (const x of PAGES.filter((p) => p.juge)) {
    parcourir(x.juge.racine, (n) => {
      if (n.nom && CLASSES_EN_OSWALD.some((c) => aLaClasse(n, c))) {
        enOswald += 1;
        nonPortes(texteDe(n), lues.oswald600.points).forEach((ch) => horsOswald.set(ch, `${x.nom} : « ${texteDe(n)} »`));
      }
    });
    const saisies = tapees(x.i);
    for (const n of textesDuCorps(x.juge.racine)) {
      nonPortes(retirer(n.texte, saisies), lues.inter400.points).forEach((ch) => horsInter.set(ch, `${x.nom} : « ${n.texte.slice(0, 50)} »`));
    }
  }
  const dire = (m) => [...m].slice(0, 4).map(([ch, ou]) => `U+${ch.codePointAt(0).toString(16).toUpperCase()} (${ou})`).join(' | ');
  verifier(`C.8 (K-m8) chaque caractère des ${enOswald} textes posés en Oswald est dans la cmap d’Oswald — lue dans le WOFF2 engendré`,
    horsOswald.size === 0 && enOswald > PAGES.length, dire(horsOswald));
  verifier(`C.8 sur les ${PAGES.length} pages, chaque caractère qu’Opus écrit (ce qui est tapé retiré) est dans la cmap d’Inter : `
    + 'aucun texte d’Opus ne prend une police du téléphone', horsInter.size === 0, dire(horsInter));
  verifier('C.8 contre-épreuve : « Łazienka » n’est pas portée par Oswald (d’où Inter gras pour un nom tapé) ; « Łukasz Ağaoğlu », '
    + '« Ștefan », « 12,5 m² × 45,00 € » le sont par Inter ; « 中 » et « 😀 » ne le sont pas, et se voient',
  egal(nonPortes('Łazienka', lues.oswald600.points), ['Ł']) && nonPortes('Łukasz Ağaoğlu Ștefan', lues.inter400.points).length === 0
    && nonPortes('12,5 m² × 45,00 €', lues.inter700.points).length === 0 && egal(nonPortes('a中😀', lues.inter400.points), ['中', '😀'])
    && ['DEVIS', 'Client', 'Détail des travaux', 'Options, non comprises dans le total']
      .every((t) => nonPortes(t, lues.oswald600.points).length === 0), '');
});

section('C.9 Le gabarit n’écrit rien : le texte de la page = les chaînes du document, dans les deux sens — dans les trois présentations');
await sousGarde('C.9', async () => {
  const fautes = [];
  const AJOUTS = (x) => [`N° DEV-${x.i.annee}-`, '0000', '····'];
  const jugees = PAGES.filter((p) => p.juge);
  for (const x of jugees) {
    const vus = compte(textesDuCorps(x.juge.racine).map((n) => n.texte));
    /* Ce que SA présentation imprime (`cheminsImprimes`) : le détail en
       Épuré et en Compact, les cases et les titres des colonnes en
       Classique. */
    const attendus = compte([...textesImprimes(x.d, x.presentation), ...AJOUTS(x)]);
    if (!egal(vus, attendus)) {
      const plus = Object.keys(vus).filter((t) => vus[t] !== attendus[t]);
      const moins = Object.keys(attendus).filter((t) => !(t in vus));
      fautes.push(`${x.nom} : ${JSON.stringify(plus.slice(0, 2))} / manquent ${JSON.stringify(moins.slice(0, 2))}`);
    }
  }
  verifier(`C.9 sur ${jugees.length} pages : chaque chaîne imprimée du document est dans la page, et la page n’a aucun autre texte `
    + `(sauf « N° DEV-2026- » et le rang en attente) — ${compteDesPages(jugees)}`, fautes.length === 0 && TROIS_FOIS(jugees),
  fautes.slice(0, 4).join(' | '));
  /* L'ORDRE DES BLOCS (§4.3) : en-tête, marques, client, chantier, détail,
     totaux, conditions, informations, source, place de 2c-2. LES TOTAUX SE
     REPÈRENT PAR LA STRUCTURE (M1, P2) : le premier nœud de texte sous
     `table.totaux` — plus par le libellé fort (« Total ») : en Classique, le
     titre de colonne « Total » du détail, au même texte, aurait servi de
     repère, et des totaux posés après les conditions seraient passés. */
  const ordreFaux = [];
  for (const x of jugees) {
    const noeuds = textesDuCorps(x.juge.racine);
    const t = noeuds.map((n) => n.texte);
    const pos = (v) => (v == null ? null : t.indexOf(v));
    const iTotaux = noeuds.findIndex((n) => ancetres(n).some((a) => a.nom === 'table' && aLaClasse(a, 'totaux')));
    const reperes = [pos('DEVIS'), pos(x.d.marques.apercu), pos(x.d.titres.client), pos(x.d.titres.decompte), iTotaux,
      x.d.conditions.length ? pos(x.d.conditions[0]) : null, x.d.informations.length ? pos(x.d.informations[0]) : null,
      pos(x.d.emetteur.source), pos(x.d.aVenir)].filter((v) => v != null);
    if (reperes.some((v, k) => v < 0 || (k > 0 && v <= reperes[k - 1]))) ordreFaux.push(`${x.nom} : ${JSON.stringify(reperes)}`);
  }
  verifier(`C.9 l’ordre des blocs du §4.3 (les totaux repérés par table.totaux) — ${compteDesPages(jugees)}`, ordreFaux.length === 0
    && TROIS_FOIS(jugees), ordreFaux.slice(0, 3).join(' | '));
  /* Les mots (§4.8) sur les NŒUDS TEXTE du HTML, `<style>` retiré. */
  const mots = [];
  for (const x of jugees) {
    const saisies = saisiesDe(x.i);
    for (const n of avecLesModelesEntiers(textesDuCorps(x.juge.racine), (y) => y.texte, (a, b, c, t) => ({ texte: t }))) {
      const t = masquer(n.texte, saisies);
      REGLES.forEach((r) => { if (juger(r, t)) mots.push(`${x.nom} : ${r.nom} « ${n.texte} »`); });
    }
  }
  verifier('C.9 les règles des mots (§4.8) sur le texte de toutes les pages', mots.length === 0, mots.slice(0, 4).join(' | '));
  /* LES MONTANTS DES TOTAUX À LEUR PLACE (relecture M1, CONTROLES-4,
     02/12/2026). Le contrôle des chaînes, plus haut, compte des TEXTES : deux
     montants échangés (le « Total » et le « si toutes les options », deux
     cases du tableau de TVA) laissent les mêmes textes, et seules des
     empreintes le voyaient — qu'un `--figer` après une version montée
     efface (mesuré : en Classique, en franchise, plus rien ne rougissait).
     D'où une vérification de SENS, qui survit à un `--figer` : sur chaque
     page des trois présentations, les rangées de `table.totaux`, lues dans
     l'ordre, = [libellé, montant, ton] des rangées du document ; la tête et
     les lignes de `table.tva` = le tableau du document (aucune table quand
     il n'en a pas). Elle échoue fermée : des totaux posés ailleurs que dans
     ces deux tables ne donnent aucune rangée lue. */
  const lireLesTotaux = (racine) => {
    const tables = [];
    parcourir(racine, (n) => { if (n.nom === 'table' && (aLaClasse(n, 'totaux') || aLaClasse(n, 'tva'))) tables.push(n); });
    const lues = [];
    const lignesTva = [];
    let teteTva = null;
    for (const tb of tables) {
      const trs = [];
      parcourir(tb, (n) => { if (n.nom === 'tr') trs.push(n); });
      for (const tr of trs) {
        const th = (tr.enfants || []).filter((e) => e.nom === 'th').map(texteDe);
        const td = (tr.enfants || []).filter((e) => e.nom === 'td').map(texteDe);
        if (aLaClasse(tb, 'totaux')) lues.push([...td, aLaClasse(tr, 'fort') ? 'fort' : 'normal']);
        else if (th.length) teteTva = th;
        else lignesTva.push(td);
      }
    }
    return { lues, teteTva, lignesTva };
  };
  const ecartDesTotaux = (racine, t) => {
    const { lues, teteTva, lignesTva } = lireLesTotaux(racine);
    const attendues = (t.rangees || []).map((r) => [r.libelle, r.montant, r.ton === 'fort' ? 'fort' : 'normal']);
    if (!egal(lues, attendues)) return `rangées ${JSON.stringify(lues).slice(0, 160)} au lieu de ${JSON.stringify(attendues).slice(0, 160)}`;
    const tab = t.tableau;
    if (tab ? !(egal(teteTva, tab.colonnes) && egal(lignesTva, tab.lignes)) : (teteTva != null || lignesTva.length > 0)) {
      return `tableau de TVA ${JSON.stringify([teteTva, lignesTva]).slice(0, 160)}`;
    }
    return null;
  };
  const fautesTotaux = [];
  let rangeesVues = 0;
  let tableauxVus = 0;
  for (const x of jugees) {
    const ecart = ecartDesTotaux(x.juge.racine, x.d.totaux);
    if (ecart) fautesTotaux.push(`${x.nom} : ${ecart}`);
    rangeesVues += lireLesTotaux(x.juge.racine).lues.length;
    if (x.d.totaux.tableau) tableauxVus += 1;
  }
  verifier(`C.9 les montants des totaux à leur place : les ${rangeesVues} rangées et les ${tableauxVus} tableaux de TVA, lus dans `
    + `l’ordre sur la page, = ceux du document — ${compteDesPages(jugees)}`, fautesTotaux.length === 0 && TROIS_FOIS(jugees)
    && rangeesVues > 0 && tableauxVus > 0, fautesTotaux.slice(0, 3).join(' | '));
  /* LA CONTRE-ÉPREUVE : une page rendue d'une copie du document où deux
     montants des rangées sont échangés, puis une où deux cases du tableau de
     TVA le sont, doit être vue, dans chaque présentation. */
  const temoinTotaux = DOCUMENTS_DES_PAGES.find((x) => x.d.totaux.tableau && x.d.totaux.tableau.lignes.length > 0
    && new Set((x.d.totaux.rangees || []).map((r) => r.montant)).size >= 2);
  const fausses = [];
  if (temoinTotaux) {
    const copie = () => JSON.parse(JSON.stringify(temoinTotaux.d));
    const rangeesEchangees = copie();
    const r = rangeesEchangees.totaux.rangees;
    const autre = r.findIndex((a) => a.montant !== r[0].montant);
    [r[0].montant, r[autre].montant] = [r[autre].montant, r[0].montant];
    const tableauEchange = copie();
    const ligne = tableauEchange.totaux.tableau.lignes[0];
    [ligne[1], ligne[2]] = [ligne[2], ligne[1]];
    for (const [nom, faux] of [['deux montants des rangées échangés', rangeesEchangees], ['deux cases du tableau de TVA échangées', tableauEchange]]) {
      for (const presentation of PRESENTATIONS_DU_CONTROLE) {
        const juge = jugerHtml(devisHtml(faux, POLICES_ESSAI, presentation));
        if (!ecartDesTotaux(juge.racine, temoinTotaux.d.totaux)) fausses.push(`${nom} [${presentation}] : pas vu`);
      }
    }
  }
  verifier(`C.9 la contre-épreuve des totaux : deux montants des rangées échangés, puis deux cases du tableau de TVA, sur `
    + `« ${temoinTotaux ? temoinTotaux.nom : '—'} », sont vus dans les ${PRESENTATIONS_DU_CONTROLE.length} présentations`,
  !!temoinTotaux && fausses.length === 0 && PRESENTATIONS_DU_CONTROLE.length === 3, fausses.join(' | '));
  /* Les chaînes LITTÉRALES du gabarit, commentaires retirés. */
  const code = sansCommentaires(lire('src/lib/devis-html.js'));
  const litteraux = [...code.matchAll(/'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)].map((m) => (m[1] != null ? m[1] : m[2] || ''));
  /* 2c-2 (DÉCIDÉ) : les noms des blocs (`INVARIANTS_DE_PAGE.ordreDesBlocs`,
     des clés du document) ne s'impriment pas ; « certification » en est un. */
  const nomsDesBlocsC9 = new Set([...INVARIANTS_DE_PAGE.ordreDesBlocs, ...Object.keys(DOCS_A[0].d)]);
  const fautesCode = litteraux.filter((t) => !nomsDesBlocsC9.has(t))
    .flatMap((t) => REGLES.filter((r) => juger(r, t)).map((r) => `${r.nom} : « ${t.slice(0, 60)} »`));
  verifier(`C.9 les ${litteraux.length} chaînes littérales de devis-html.js passent les mêmes règles`, fautesCode.length === 0
    && litteraux.length > 30, fautesCode.join(' | '));
  verifier('C.9 le titre de la fenêtre, en toutes lettres', TITRE_DE_LA_FENETRE === 'Aperçu du devis', TITRE_DE_LA_FENETRE);
});

/* ================================================================== */
/*  C.10 LES NOMBRES DU DROIT, TENUS PAR LA FEUILLE DE CHAQUE PAGE      */
/* ================================================================== */
/* POURQUOI (étape « modèles et logo », M0). `INVARIANTS_DE_PAGE`
   (`devis-html.js`) écrit en NOMBRES ce que les trois modèles de page à venir
   devront tous tenir : le corps des blocs de droit au moins 8,5 pt, une zone
   à écrire au moins 8 mm de haut, une zone de signature au moins 20 mm, la
   case à 12 pt, les points d'un modèle au moins 60 mm de large. Jusqu'à M0,
   AUCUN script ne lisait ces nombres (seuls l'ordre des blocs et la page à
   part l'étaient) : un modèle qui aurait mis les blocs de droit à 7 pt
   passait au vert, alors que le commentaire du gabarit disait le contraire.

   CE QUE CETTE SECTION FAIT. Pour chaque page rendue (les cas A et les 237
   cas de `cas-remise.json`), elle calcule la valeur que la FEUILLE de la page
   donne réellement à chaque élément concerné — la règle qui l'emporte (la
   spécificité, puis l'ordre), l'héritage, les `em`, les raccourcis
   `margin`/`padding` —, comme le ferait le moteur de la page, pour ce que
   C.3 permet d'y écrire (des éléments, des classes, des descendants, des
   virgules ; ni `!important`, ni attribut `style=`). Elle ne relit pas
   `INVARIANTS_DE_PAGE` pour savoir ce que fait la page : elle COMPARE ce que
   fait la page à ces nombres, qui sont AUSSI écrits en toutes lettres ici
   (K11) — changer un nombre du droit se décide dans ce contrôle.
   Et la page doit porter ces éléments : autant de `.zone`, de
   `.zone-signature`, de `.case` et de `.pointilles` que le document a
   d'éléments de ces genres (une classe renommée ferait sinon passer une
   zone de 0 mm sans que rien ne la voie).

   CE QU'ELLE NE FAIT PAS. Elle ne mesure pas la page imprimée : seul
   l'iPhone fait foi, et WebKit y grossit tout de 1,0667 (D30) — les nombres
   se comparent en unités du CSS. La largeur des points se calcule par les
   avances des glyphes de la VRAIE police (sa table `hmtx`, lue ici dans le
   WOFF2) plus l'espacement des lettres, SANS le crénage. */
const PT_PAR_MM = 72 / 25.4;
/* Les nombres du droit, en toutes lettres (K11). */
const NOMBRES_DU_DROIT = Object.freeze({ corpsDesBlocsPt: 8.5, zoneMm: 8, zoneSignatureMm: 20, casePt: 12, pointillesMm: 60 });
/* Les classes dont TOUT le texte est du droit : les conditions et les
   informations (`.bloc` : la phrase des sept jours, la retenue, l'attestation
   décennale…), les blocs 11 à 16 et le formulaire (`.droit`), les
   signatures. */
const CLASSES_DU_DROIT = Object.freeze(['bloc', 'droit', 'signatures']);

/* LA FEUILLE, LUE POUR LA CASCADE. Contrairement à `jetonsCss`, on garde les
   blancs : ils séparent deux éléments d'un sélecteur descendant (`.droit p`)
   de deux morceaux d'un même élément (`p.marqueur`). Les @-règles (polices,
   @page) ne portent rien pour les éléments. Un raccourci `margin`/`padding`
   se développe en ses quatre côtés ; au-delà de quatre valeurs, le moteur
   ignore la déclaration, et nous aussi. */
function cascadeDe(css) {
  const fautes = [];
  const regles = [];
  let rang = 0;
  const developper = (p, v) => {
    if (!/^(margin|padding)$/.test(p)) return [[p, v]];
    const x = v.split(/\s+/).filter(Boolean);
    if (!x.length || x.length > 4) return [];
    const [h, d, b, g] = x.length === 1 ? [x[0], x[0], x[0], x[0]] : x.length === 2 ? [x[0], x[1], x[0], x[1]]
      : x.length === 3 ? [x[0], x[1], x[2], x[1]] : x;
    return [[`${p}-top`, h], [`${p}-right`, d], [`${p}-bottom`, b], [`${p}-left`, g]];
  };
  for (const m of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    const prelude = m[1].trim();
    if (!prelude || prelude.startsWith('@')) continue;
    const declarations = [];
    for (const morceau of m[2].split(';')) {
      const i = morceau.indexOf(':');
      if (i < 0) { if (morceau.trim()) fautes.push(`une déclaration illisible (« ${morceau.trim().slice(0, 40)} »)`); continue; }
      for (const [p, v] of developper(morceau.slice(0, i).trim().toLowerCase(), morceau.slice(i + 1).trim())) {
        declarations.push({ p, v, rang });
        rang += 1;
      }
    }
    for (const s of prelude.split(',')) {
      const parties = s.trim().split(/\s+/).map((c) => /^([a-z][a-z0-9]*)?((?:\.[A-Za-z_][A-Za-z0-9_-]*)*)$/.exec(c));
      if (parties.some((x) => !x || !x[0])) { fautes.push(`un sélecteur que la cascade ne sait pas lire (« ${s.trim()} »)`); continue; }
      const composes = parties.map((x) => ({ balise: x[1] || null, classes: x[2] ? x[2].slice(1).split('.') : [] }));
      regles.push({ composes, specificite: [composes.reduce((n, c) => n + c.classes.length, 0), composes.filter((c) => c.balise).length],
        declarations });
    }
  }
  return { regles, fautes };
}
const correspondA = (c, el) => !!el && !!el.nom && el.nom !== '#racine' && (!c.balise || c.balise === el.nom)
  && c.classes.every((k) => classesDe(el).includes(k));
/* Un sélecteur descendant : le dernier morceau vise l'élément, chacun des
   autres un ancêtre, dans l'ordre (la lecture gourmande suffit pour des
   descendants seuls). */
function vise(composes, el) {
  if (!correspondA(composes[composes.length - 1], el)) return false;
  let i = composes.length - 2;
  for (let a = el.parent; a && i >= 0; a = a.parent) if (correspondA(composes[i], a)) i -= 1;
  return i < 0;
}
const plusFort = (a, b) => (a.specificite[0] - b.specificite[0]) || (a.specificite[1] - b.specificite[1]) || (a.rang - b.rang);
/* LE `display` QUE LE NAVIGATEUR DONNE À CHAQUE BALISE, quand la feuille
   n'en déclare aucun — écrit une fois, pour TOUTES les balises que C.3
   permet (`ELEMENTS_PERMIS`, comparées ci-dessous). Sans lui, une
   `<span class="zone">` émise par le gabarit n'aurait aucune déclaration et
   passerait pour un bloc : MESURÉ dans Chromium le 01/12, elle ne réserve
   alors aucune hauteur sous son libellé (0 × 0 mm). Une balise absente de
   cette table est une faute (une balise nouvelle se décide ici). */
const DISPLAY_PAR_DEFAUT = Object.freeze({
  html: 'block', body: 'block', div: 'block', p: 'block',
  head: 'none', meta: 'none', title: 'none', style: 'none',
  table: 'table', thead: 'table-header-group', tbody: 'table-row-group', tr: 'table-row', td: 'table-cell', th: 'table-cell',
  span: 'inline', svg: 'inline', rect: 'inline', polygon: 'inline',
  /* M2 (étape 2a) : le logo — une image est en ligne par défaut ; le
     gabarit la pose en `display: block` (`REGLES_DU_LOGO`). */
  img: 'inline',
});
/* LES STYLES CALCULÉS d'une page : `style(el)` → { taillePt, poids,
   famille, espacementPt, blanc, cache, aucun, display, paddingMm: { haut,
   bas } }, mis en mémoire élément par élément. `cache` : `visibility:
   hidden` ; `aucun` : `display: none` sur l'élément ou un ancêtre ;
   `display` : celui de l'élément SEUL (il ne s'hérite pas) — la valeur
   déclarée qui l'emporte, sinon celui de sa balise (`DISPLAY_PAR_DEFAUT`). */
function stylesDe(regles, fautes) {
  const memo = new Map();
  const declare = (el) => {
    const gagnantes = {};
    for (const r of regles) {
      if (!vise(r.composes, el)) continue;
      for (const d of r.declarations) {
        const x = { specificite: r.specificite, rang: d.rang, v: d.v };
        if (!gagnantes[d.p] || plusFort(x, gagnantes[d.p]) > 0) gagnantes[d.p] = x;
      }
    }
    return Object.fromEntries(Object.entries(gagnantes).map(([p, x]) => [p, x.v]));
  };
  const longueurPt = (v, emPt, quoi) => {
    const m = /^(-?(?:\d+\.?\d*|\.\d+))(pt|mm|em|px|%)?$/.exec(String(v).trim());
    if (!m) { fautes.push(`${quoi} : une longueur illisible (« ${v} »)`); return null; }
    const n = Number(m[1]);
    const u = m[2] || (n === 0 ? 'pt' : null);
    if (u === 'pt') return n;
    if (u === 'mm') return n * PT_PAR_MM;
    if (u === 'em') return n * emPt;
    if (u === '%') return (n / 100) * emPt;
    if (u === 'px') return n * 0.75;
    fautes.push(`${quoi} : un nombre sans unité (« ${v} »)`);
    return null;
  };
  const style = (el) => {
    if (!el || !el.nom || el.nom === '#racine') {
      return { taillePt: 12, poids: 400, famille: 'serif', espacementPt: 0, blanc: 'normal', cache: false, aucun: false };
    }
    if (memo.has(el)) return memo.get(el);
    const parent = style(el.parent);
    const d = declare(el);
    const taillePt = d['font-size'] != null ? longueurPt(d['font-size'], parent.taillePt, `font-size de <${el.nom}>`) : parent.taillePt;
    const t = taillePt == null ? 0 : taillePt;
    const poidsLu = d['font-weight'];
    const poids = poidsLu == null ? parent.poids : ({ normal: 400, bold: 700 }[poidsLu] || Number(poidsLu) || 0);
    const famille = d['font-family'] != null ? d['font-family'].split(',')[0].trim().replace(/^["']|["']$/g, '') : parent.famille;
    const espacementPt = d['letter-spacing'] == null ? parent.espacementPt
      : (d['letter-spacing'] === 'normal' ? 0 : longueurPt(d['letter-spacing'], t, `letter-spacing de <${el.nom}>`) || 0);
    const blanc = d['white-space'] != null ? d['white-space'] : parent.blanc;
    const cache = d.visibility != null ? d.visibility === 'hidden' : parent.cache;
    const aucun = parent.aucun || d.display === 'none';
    if (d.display == null && !Object.hasOwn(DISPLAY_PAR_DEFAUT, el.nom)) fautes.push(`<${el.nom}> : une balise dont C.10 ne connaît pas le display par défaut`);
    const display = d.display != null ? d.display : (DISPLAY_PAR_DEFAUT[el.nom] || 'inline');
    const cote = (c) => (d[`padding-${c}`] == null ? 0 : longueurPt(d[`padding-${c}`], t, `padding-${c} de <${el.nom}>`) || 0) / PT_PAR_MM;
    /* M1 (C.11.6) : la largeur HORIZONTALE totale d'une case, en mm — sa
       largeur, ses retraits gauche et droit, ses traits gauche et droit.
       `null` quand la largeur n'est pas une longueur (`100%`, rien). Le
       trait : la première longueur de `border-left` / `border-right`. */
    const largeurLue = d.width != null && /(pt|mm)$/.test(String(d.width).trim())
      ? longueurPt(d.width, t, `width de <${el.nom}>`) : null;
    const trait = (c) => {
      const v = d[`border-${c}`];
      if (v == null) return 0;
      const x = String(v).trim().split(/\s+/)[0];
      return longueurPt(x, t, `border-${c} de <${el.nom}>`) || 0;
    };
    const horizontalMm = largeurLue == null ? null
      : largeurLue / PT_PAR_MM + cote('left') + cote('right') + (trait('left') + trait('right')) / PT_PAR_MM;
    const s = { taillePt: t, poids, famille, espacementPt, blanc, cache, aucun, display,
      paddingMm: { haut: cote('top'), bas: cote('bottom'), gauche: cote('left'), droite: cote('right') },
      horizontalMm, declare: Object.freeze({ ...d }) };
    memo.set(el, s);
    return s;
  };
  return style;
}

/* LA VRAIE POLICE, pour la largeur des points : la cmap (un caractère → son
   glyphe, formats 4 et 12) et les avances de `hmtx` (WOFF2 ne la transforme
   que sur demande : transformée, elle n'est pas lue ici, et c'est un refus). */
function glyphesDeLaCmap(cmap) {
  const c = Buffer.from(cmap);
  const glyphes = new Map();
  for (let i = 0; i < c.readUInt16BE(2); i += 1) {
    const plateforme = c.readUInt16BE(4 + i * 8);
    const codage = c.readUInt16BE(6 + i * 8);
    const off = c.readUInt32BE(8 + i * 8);
    if (!(plateforme === 0 || (plateforme === 3 && (codage === 1 || codage === 10)))) continue;
    const format = c.readUInt16BE(off);
    if (format === 4) {
      const seg2 = c.readUInt16BE(off + 6);
      const fins = off + 14;
      const debuts = fins + seg2 + 2;
      const deltas = debuts + seg2;
      const decalages = deltas + seg2;
      for (let k = 0; k < seg2 / 2; k += 1) {
        const a = c.readUInt16BE(debuts + 2 * k);
        const z = c.readUInt16BE(fins + 2 * k);
        const delta = c.readUInt16BE(deltas + 2 * k);
        const dec = c.readUInt16BE(decalages + 2 * k);
        for (let x = a; x <= z && x !== 0xFFFF; x += 1) {
          let g;
          if (dec === 0) g = (x + delta) & 0xFFFF;
          else {
            const g0 = c.readUInt16BE(decalages + 2 * k + dec + 2 * (x - a));
            g = g0 === 0 ? 0 : (g0 + delta) & 0xFFFF;
          }
          if (g !== 0 && !glyphes.has(x)) glyphes.set(x, g);
        }
      }
    } else if (format === 12) {
      for (let k = 0; k < c.readUInt32BE(off + 12); k += 1) {
        const r = off + 16 + 12 * k;
        const a = c.readUInt32BE(r);
        const z = c.readUInt32BE(r + 4);
        const g0 = c.readUInt32BE(r + 8);
        for (let x = a; x <= z; x += 1) if (g0 + (x - a) !== 0 && !glyphes.has(x)) glyphes.set(x, g0 + (x - a));
      }
    }
  }
  return glyphes;
}
function avancesDe(b64) {
  const w = lireWoff2(Buffer.from(b64, 'base64'));
  const t = w.tables;
  if (!t.hmtx || t.hmtx.transformee || !t.hhea || !t.head || !t.cmap) throw new Error('la police n’a pas de hmtx lisible (absente ou transformée)');
  const nb = t.hhea.octets.readUInt16BE(34);
  const parEm = t.head.octets.readUInt16BE(18);
  const glyphes = glyphesDeLaCmap(t.cmap.octets);
  return (caractere) => {
    const g = glyphes.get(caractere.codePointAt(0));
    if (g == null) return null;
    return t.hmtx.octets.readUInt16BE(4 * Math.min(g, nb - 1)) / parEm;
  };
}

/* LES ÉLÉMENTS DU DOCUMENT par genre : les blocs 11 à 16, le formulaire, et
   les colonnes des signatures. */
function genresDuDocument(d) {
  const n = { zone: 0, zone_signature: 0, case: 0, pointilles: 0 };
  const blocs = INVARIANTS_DE_PAGE.ordreDesBlocs.filter((k) => k !== 'signatures' && k !== 'source');
  const elements = [...blocs.flatMap((k) => (d[k] && Array.isArray(d[k].enveloppes) ? d[k].enveloppes.flat() : [])),
    ...((d.signatures && d.signatures.colonnes) || []).flatMap((c) => c.elements || [])];
  elements.forEach((x) => { if (x && x.genre in n) n[x.genre] += 1; });
  return n;
}

/* UNE PAGE, JUGÉE : → { fautes, vus } (`vus` : combien d'éléments de chaque
   sorte ont été mesurés, pour que la vérification ne soit pas aveugle). */
function nombresDuDroit(html, d, avances) {
  const fautes = [];
  const { racine, fautes: lecture } = lireHtml(html);
  if (lecture.length) fautes.push(...lecture.slice(0, 2));
  const elements = [];
  parcourir(racine, (n) => { if (n.nom && n.nom !== '#racine') elements.push(n); });
  const feuille = elements.find((e) => e.nom === 'style');
  if (!feuille) return { fautes: ['aucun <style>'], vus: {} };
  /* M1 (cahier §7.5) : la page a EXACTEMENT une feuille — une seconde
     `<style>` (pour une présentation) échapperait à la cascade lue ici. */
  const nbFeuilles = elements.filter((e) => e.nom === 'style').length;
  if (nbFeuilles !== 1) fautes.push(`${nbFeuilles} <style> dans la page (une seule permise)`);
  const { regles, fautes: illisibles } = cascadeDe(feuille.css);
  fautes.push(...illisibles);
  const style = stylesDe(regles, fautes);
  const N = INVARIANTS_DE_PAGE;
  const nom = (el) => `<${el.nom}${classesDe(el).length ? `.${classesDe(el).join('.')}` : ''}>`;
  const vu = (el) => { const s = style(el); return !s.aucun && !s.cache; };
  const vus = { texte: 0, chaines: 0, zone: 0, zone_signature: 0, case: 0, pointilles: 0, detail: 0 };
  const dans = (el) => [el, ...ancetres(el)].some((a) => CLASSES_DU_DROIT.some((c) => aLaClasse(a, c)));
  for (const el of elements) {
    const texte = (el.enfants || []).some((e) => e.texte != null && e.texte.trim());
    if (texte && dans(el)) {
      vus.texte += 1;
      const s = style(el);
      if (!(s.taillePt >= N.corpsDesBlocsPt - 1e-9)) fautes.push(`${nom(el)} « ${texteDe(el).slice(0, 30)} » : ${+s.taillePt.toFixed(3)} pt (au moins ${N.corpsDesBlocsPt})`);
      if (!vu(el)) fautes.push(`${nom(el)} « ${texteDe(el).slice(0, 30)} » : caché (display: none ou visibility: hidden)`);
    }
    for (const [classe, genre, minimum] of [['zone', 'zone', N.zoneMm], ['zone-signature', 'zone_signature', N.zoneSignatureMm]]) {
      if (!aLaClasse(el, classe)) continue;
      vus[genre] += 1;
      const s = style(el);
      const hauteur = s.paddingMm.haut + s.paddingMm.bas;
      if (!(hauteur >= minimum - 1e-9)) fautes.push(`${nom(el)} : ${+hauteur.toFixed(3)} mm de haut (au moins ${minimum})`);
      /* Le remplissage ne réserve sa hauteur que dans un BLOC : MESURÉ dans
         Chromium le 01/12, `inline`, `table-row` ou une `<span>` la font
         tomber à 0 mm sous le libellé ; `inline-block`, `table` et
         `table-cell` gardent la hauteur mais, vides et sans largeur
         déclarée, n'ont plus de LARGEUR (0 mm) : plus de trait où écrire.
         Un modèle qui veut la zone sur la ligne de son libellé le décidera
         ICI, avec une largeur minimale. */
      if (s.display !== 'block') {
        fautes.push(`${nom(el)} : la zone n’est pas un bloc (display: ${s.display}) : `
          + (['inline-block', 'table-cell'].includes(s.display) ? 'vide et sans largeur déclarée, elle n’a plus de trait où écrire'
            : 'elle ne réserve pas sa hauteur sous son libellé'));
      }
      if ((el.enfants || []).length) fautes.push(`${nom(el)} : une zone à écrire n’est pas vide`);
      if (!vu(el)) fautes.push(`${nom(el)} : cachée`);
    }
    if (aLaClasse(el, 'case')) {
      vus.case += 1;
      const s = style(el);
      if (Math.abs(s.taillePt - N.casePt) > 1e-9) fautes.push(`${nom(el)} : ${+s.taillePt.toFixed(3)} pt (la case : ${N.casePt})`);
      if (!vu(el)) fautes.push(`${nom(el)} : cachée`);
    }
    if (aLaClasse(el, 'pointilles')) {
      vus.pointilles += 1;
      const s = style(el);
      const avance = /^Inter$/i.test(s.famille) ? avances[s.poids >= 600 ? 'inter700' : 'inter400'] : null;
      const lettres = [...texteDe(el)];
      if (!avance) { fautes.push(`${nom(el)} : les points ne sont pas en Inter (« ${s.famille} »)`); continue; }
      const parLettre = lettres.map(avance);
      if (parLettre.some((a) => a == null)) { fautes.push(`${nom(el)} : un caractère sans glyphe dans Inter`); continue; }
      const largeurMm = (parLettre.reduce((x, a) => x + a * s.taillePt, 0) + lettres.length * s.espacementPt) / PT_PAR_MM;
      if (!(largeurMm >= N.pointillesMm - 1e-9)) fautes.push(`${nom(el)} : ${+largeurMm.toFixed(2)} mm (au moins ${N.pointillesMm})`);
      if (s.blanc !== 'nowrap') fautes.push(`${nom(el)} : « white-space: ${s.blanc} » — les points se couperaient`);
      if (!vu(el)) fautes.push(`${nom(el)} : cachés`);
    }
  }
  /* LE TEXTE DU DROIT, RECONNU PAR LE DOCUMENT (relecture du 01/12) : la
     mesure ci-dessus ne lit que les éléments sous `.bloc`, `.droit` ou
     `.signatures` (`CLASSES_DU_DROIT`) ; un bloc émis sous une AUTRE classe,
     à 7 pt, en sortait sans un mot (MESURÉ : les déchets, l'énergie, les
     pièces remplacées, la demande de commencer, et même après un `--figer`
     de M1). Ici, chaque CHAÎNE que le document range dans un bloc de droit,
     les conditions, les informations ou les signatures doit se retrouver
     dans autant de nœuds de texte de la page à 8,5 pt au moins, visibles —
     où qu'ils soient, quelle que soit leur classe. C.9 garantit déjà que
     chacune est un nœud de texte entier. */
  const CHEMINS_DU_DROIT = [...N.ordreDesBlocs.filter((k) => k !== 'source'), 'conditions', 'informations'];
  const duDroit = chaines(d).filter((x) => CHEMINS_DU_DROIT.some((k) => x.chemin === k || x.chemin.startsWith(`${k}[`)
    || x.chemin.startsWith(`${k}.`)) && !/\.(genre|cle|ton)$/.test(x.chemin) && x.texte.trim()).map((x) => x.texte);
  const bons = {};
  for (const n of textesDuCorps(racine)) {
    if (!n.texte.trim()) continue;
    const s = style(n.parent);
    if (s.taillePt >= N.corpsDesBlocsPt - 1e-9 && !s.aucun && !s.cache) bons[n.texte] = (bons[n.texte] || 0) + 1;
  }
  for (const [t, c] of Object.entries(compte(duDroit))) {
    if ((bons[t] || 0) < c) {
      fautes.push(`« ${t.slice(0, 30)} » (texte du droit) : ${bons[t] || 0} fois mesuré à ${String(N.corpsDesBlocsPt).replace('.', ',')} pt au moins `
        + `et visible, ${c} attendu(s)`);
    }
  }
  vus.chaines = duDroit.length;
  /* LE DÉTAIL DES TRAVAUX, DANS CHAQUE PRÉSENTATION (M1, T6) : chaque nœud de
     texte sous une ligne, une réserve, un titre de zone ou de pièce, ou une
     rangée de titres des colonnes, à 8,5 pt au moins et visible — par la
     cascade : une taille en `em` ou en `%`, une règle plus précise, un
     `display: none` se voient ici, quelle que soit la présentation. */
  const CLASSES_DU_DETAIL = ['ligne', 'reserve', 'titre-zone', 'titre-piece', 'colonnes-entete'];
  for (const n of textesDuCorps(racine)) {
    if (!n.texte.trim() || !n.parent) continue;
    if (![n.parent, ...ancetres(n.parent)].some((a) => CLASSES_DU_DETAIL.some((c) => aLaClasse(a, c)))) continue;
    vus.detail += 1;
    const s = style(n.parent);
    if (!(s.taillePt >= N.corpsDesBlocsPt - 1e-9)) fautes.push(`« ${n.texte.slice(0, 30)} » (le détail) : ${+s.taillePt.toFixed(3)} pt (au moins ${N.corpsDesBlocsPt})`);
    if (s.aucun || s.cache) fautes.push(`« ${n.texte.slice(0, 30)} » (le détail) : caché (display: none ou visibility: hidden)`);
  }
  const attendus = genresDuDocument(d);
  for (const g of ['zone', 'zone_signature', 'case', 'pointilles']) {
    if (vus[g] !== attendus[g]) fautes.push(`${attendus[g]} élément(s) « ${g} » dans le document, ${vus[g]} dans la page (une classe a changé ?)`);
  }
  return { fautes, vus };
}

section('C.10 Les nombres du droit (INVARIANTS_DE_PAGE) : la feuille de chaque page les donne VRAIMENT à chaque élément concerné');
await sousGarde('C.10', async () => {
  verifier('C.10 les nombres du droit, en toutes lettres : corps 8,5 pt, zone 8 mm, zone de signature 20 mm, case 12 pt, points 60 mm',
    Object.keys(NOMBRES_DU_DROIT).every((k) => INVARIANTS_DE_PAGE[k] === NOMBRES_DU_DROIT[k]),
    JSON.stringify(Object.fromEntries(Object.keys(NOMBRES_DU_DROIT).map((k) => [k, INVARIANTS_DE_PAGE[k]]))));
  const P = await chargerPolices();
  const avances = { inter400: avancesDe(P.POLICES_DEVIS.inter400), inter700: avancesDe(P.POLICES_DEVIS.inter700) };
  const fautes = [];
  const total = { texte: 0, chaines: 0, zone: 0, zone_signature: 0, case: 0, pointilles: 0, detail: 0 };
  let pages = 0;
  let largeurMin = Infinity;
  const mesurees = PAGES.filter((p) => p.html);
  for (const x of mesurees) {
    pages += 1;
    const r = nombresDuDroit(x.html, x.d, avances);
    Object.keys(total).forEach((k) => { total[k] += r.vus[k] || 0; });
    r.fautes.forEach((f) => fautes.push(`${x.nom} : ${f}`));
  }
  /* La plus courte des suites de points, pour le compte rendu. */
  for (const x of PAGES.filter((p) => p.html)) {
    const { racine } = lireHtml(x.html);
    const feuille = [];
    parcourir(racine, (n) => { if (n.nom === 'style') feuille.push(n); });
    const style = stylesDe(cascadeDe(feuille[0].css).regles, []);
    parcourir(racine, (n) => {
      if (!aLaClasse(n, 'pointilles')) return;
      const s = style(n);
      const l = [...texteDe(n)];
      largeurMin = Math.min(largeurMin, (l.reduce((v, c) => v + avances.inter400(c) * s.taillePt, 0) + l.length * s.espacementPt) / PT_PAR_MM);
    });
  }
  verifier(`C.10 sur ${pages} pages : le texte du droit (${total.texte} éléments sous .bloc, .droit, .signatures ; et ${total.chaines} chaînes `
    + `du droit du DOCUMENT, retrouvées dans la page quelle que soit leur classe) au moins à 8,5 pt et visible ; ${total.zone} zones `
    + `en bloc d’au moins 8 mm et ${total.zone_signature} zones de signature en bloc d’au moins 20 mm, vides ; ${total.case} cases à 12 pt ; `
    + `${total.pointilles} suites de points d’au moins 60 mm (la plus courte : ${largeurMin.toFixed(1).replace('.', ',')} mm), sans retour à la ligne ; `
    + `autant de chacun que le document en a ; ${total.detail} nœuds de texte du détail à 8,5 pt au moins et visibles ; une seule <style> — `
    + compteDesPages(mesurees),
  fautes.length === 0 && pages > 200 && TROIS_FOIS(mesurees) && total.texte > 1000 && total.chaines > 1000 && total.zone > 0
    && total.zone_signature > 0 && total.case > 0 && total.pointilles > 0 && total.detail > 1000, fautes.slice(0, 5).join(' | '));

  /* LA CONTRE-ÉPREUVE : une page qui porte tout (des zones, des zones de
     signature, des cases, des points), puis chaque façon de casser un
     nombre du droit, glissée dans sa feuille ou dans son HTML, doit être
     VUE ; la page juste passe (ci-dessus). */
  const temoin = PAGES.find((x) => x.html && x.presentation === 'epure' && x.html.includes('class="titre-nom"')
    && (() => { const g = genresDuDocument(x.d); return g.zone && g.zone_signature && g.case && g.pointilles; })());
  verifier('C.10 une page témoin porte des zones, des zones de signature, des cases et des points', !!temoin, '');
  if (!temoin) return;
  const base = temoin.html;
  /* Un motif introuvable ferait passer un sabotage pour vu, ou pour manqué,
     sans rien casser : chacun est relevé, et la contre-épreuve le dit. */
  const introuvables = [];
  const styler = (h, bout) => h.replace('</style>', `\n${bout}</style>`);
  const style = (bout) => styler(base, bout);
  const remplacer = (a, b) => {
    if (base.includes(a)) return base.split(a).join(b);
    introuvables.push(a);
    return base;
  };
  /* Les blocs qui CHANGENT DE CLASSE, à 7 pt : la mesure par les classes
     ne les voit plus, seule celle par le document les voit (relecture du
     01/12, C6b et ses voisins). */
  const remplacerPuisStyler = (a, b, bout) => styler(remplacer(a, b), bout);
  const SABOTS = [
    ['le corps des blocs de droit à 8 pt', style('.droit { font-size: 8pt; }')],
    ['le corps des blocs de droit à 0,9 em', style('.droit { font-size: 0.9em; }')],
    ['un paragraphe du droit à 8 pt, par un sélecteur plus précis', style('.droit p { font-size: 8pt; }')],
    ['les intertitres à 7 pt', style('.intertitre { font-size: 7pt; }')],
    ['les conditions à 8 pt', style('.bloc { font-size: 8pt; }')],
    ['les signatures à 8 pt', style('.signatures { font-size: 8pt; }')],
    ['un paragraphe du droit caché', style('.bloc p { visibility: hidden; }')],
    ['la case à 10 pt', style('.case { font-size: 10pt; }')],
    ['la case à 14 pt', style('.case { font-size: 14pt; }')],
    ['une zone de 6 mm', style('.zone { padding: 6mm 0 0 0; }')],
    ['une zone de signature de 15 mm', style('.zone-signature { padding-top: 15mm; }')],
    ['une zone qui disparaît', style('.zone { display: none; }')],
    ['une zone en ligne (aucune hauteur sous son libellé)', style('.zone { display: inline; }')],
    ['une zone de signature en rangée de tableau', style('.zone-signature { display: table-row; }')],
    ['une zone en tableau fusionné', style('.zone { display: table; border-collapse: collapse; }')],
    ['une zone de signature en bloc en ligne (sans largeur)', style('.zone-signature { display: inline-block; }')],
    ['une zone dont la balise devient <span>, sans aucun CSS', remplacer('<div class="zone"></div>', '<span class="zone"></span>')],
    ['les points resserrés (0,5 mm)', style('.pointilles { letter-spacing: 0.5mm; }')],
    ['les points qui se coupent', style('.pointilles { white-space: normal; }')],
    ['les points en Oswald', style('.pointilles { font-family: Oswald, sans-serif; }')],
    ['une zone renommée dans la page', remplacer('<div class="zone"></div>', '<div class="zone-x"></div>')],
    ['une case sans sa classe', remplacer('<span class="case">', '<span>')],
    ['le formulaire sorti de .droit, à 7 pt', remplacerPuisStyler('<div class="droit page-a-part">', '<div class="formulaire page-a-part">',
      '.formulaire { font-size: 7pt; }')],
    ['les blocs 11 à 16 sous une autre classe, à 7 pt', remplacerPuisStyler('<div class="droit"><div class="garde-ensemble">',
      '<div class="mentions"><div class="garde-ensemble">', '.mentions { font-size: 7pt; }')],
    /* M1 (T6, S8, S10, S13, S40) : le détail des travaux, et la feuille. */
    ['le détail à 0,8 em (7,2 pt)', style('.detail { font-size: 0.8em; }')],
    ['le détail à 7 pt', style('.detail { font-size: 7pt; }')],
    ['une ligne qui disparaît', style('.ligne { display: none; }')],
    ['les titres de zone et de pièce cachés', style('.titre-nom { visibility: hidden; }')],
    ['une seconde <style>', remplacer('</head>', '<style>.detail { font-size: 7pt; }</style></head>')],
  ];
  /* …et sur la page CLASSIQUE du même cas : ses colonnes et ses titres de
     colonnes, que la page d'Épuré n'a pas. */
  const temoinClassique = PAGES.find((x) => x.html && x.presentation === 'classique' && x.d === temoin.d);
  const baseC = temoinClassique ? temoinClassique.html : '';
  const styleC = (bout) => baseC.replace('</style>', `\n${bout}</style>`);
  const SABOTS_CLASSIQUE = [
    ['les titres des colonnes à 7 pt', styleC('.colonnes-entete { font-size: 7pt; }')],
    ['le prix à l’unité à 0,8 em', styleC('.col-prix { font-size: 0.8em; }')],
    ['la quantité cachée', styleC('.col-quantite { visibility: hidden; }')],
  ];
  verifier('C.10 la page Classique du témoin porte des colonnes et des titres de colonnes ; sa page d’Épuré, un titre de zone ou de pièce',
    !!temoinClassique && baseC.includes('class="colonnes-entete"') && baseC.includes('class="col-quantite"')
    && temoin.html.includes('class="titre-nom"'), '');
  const passes = [...SABOTS.map(([n, h]) => [n, h, temoin.d]), ...SABOTS_CLASSIQUE.map(([n, h]) => [n, h, temoin.d])]
    .filter(([, h, d]) => nombresDuDroit(h, d, avances).fautes.length === 0).map(([n]) => n);
  verifier(`C.10 contre-épreuve : les ${SABOTS.length + SABOTS_CLASSIQUE.length} façons de casser un nombre du droit ou le détail, glissées `
    + `dans « ${temoin.nom} » (et sa page Classique), sont TOUTES vues`,
    passes.length === 0 && introuvables.length === 0,
    [...passes, ...introuvables.map((a) => `motif introuvable dans la page témoin : « ${a} »`)].join(' | '));
  /* La table des `display` par défaut couvre EXACTEMENT les balises que C.3
     permet : une balise permise demain sans son `display` se décide ici. */
  const permises = [...ELEMENTS_PERMIS].sort();
  const connues = Object.keys(DISPLAY_PAR_DEFAUT).sort();
  verifier(`C.10 la table des display par défaut couvre exactement les ${permises.length} balises que C.3 permet`,
    egal(permises, connues), `permises sans display : ${permises.filter((b) => !connues.includes(b)).join(', ') || '—'} ; `
      + `display sans balise permise : ${connues.filter((b) => !permises.includes(b)).join(', ') || '—'}`);
});

/* ================================================================== */
/*  C.5 bis CE QUI NE SE COUPE PAS, PAR LA CASCADE (M1, cahier §7.4)    */
/* ================================================================== */

/* C.5 lit le HTML ; ceci lit la FEUILLE de chaque page, par la cascade de
   C.10. POURQUOI : une présentation qui retirerait le `break-inside: avoid`
   d'une ligne — ou le remettrait à `auto` par une règle plus tardive —
   laisserait WebKit couper une ligne entre deux pages, et le HTML n'en
   dirait rien. Une ligne, une réserve, un ensemble gardé ne se coupent pas ;
   un titre de zone ou de pièce, et les titres des colonnes de « Classique »,
   ne restent jamais seuls en bas d'une page. Chaque élément de ces classes,
   dans chaque page des trois présentations : la valeur DÉCLARÉE qui
   l'emporte (ces propriétés ne s'héritent pas), et son jumeau
   `page-break-*`, que WebKit lit encore. */
const COUPURES_ATTENDUES = Object.freeze([
  ['ligne', 'inside'], ['reserve', 'inside'], ['garde-ensemble', 'inside'],
  ['titre-zone', 'after'], ['titre-piece', 'after'], ['colonnes-entete', 'after'],
]);
function coupuresDeLaPage(html) {
  const fautes = [];
  const { racine } = lireHtml(html);
  const feuilles = [];
  parcourir(racine, (n) => { if (n.nom === 'style') feuilles.push(n); });
  if (feuilles.length !== 1) return { fautes: [`${feuilles.length} <style> dans la page`], vus: {} };
  const c = cascadeDe(feuilles[0].css);
  fautes.push(...c.fautes);
  const style = stylesDe(c.regles, fautes);
  const vus = Object.fromEntries(COUPURES_ATTENDUES.map(([k]) => [k, 0]));
  parcourir(racine, (n) => {
    for (const [classe, ou] of COUPURES_ATTENDUES) {
      if (!aLaClasse(n, classe)) continue;
      vus[classe] += 1;
      const d = style(n).declare;
      if (d[`break-${ou}`] !== 'avoid' || d[`page-break-${ou}`] !== 'avoid') {
        fautes.push(`.${classe} : break-${ou} « ${d[`break-${ou}`] ?? '—'} », page-break-${ou} « ${d[`page-break-${ou}`] ?? '—'} » `
          + '(avoid attendu pour les deux)');
      }
    }
  });
  return { fautes, vus };
}
section('C.5 bis Ce qui ne se coupe pas (lignes, réserves, ensembles gardés) et ce qui ne reste pas seul en bas d’une page (titres, '
  + 'titres des colonnes) — par la cascade, dans les trois présentations');
await sousGarde('C.5 bis', async () => {
  const fautes = [];
  const jugees = PAGES.filter((x) => x.html);
  const parPresentation = Object.fromEntries(PRESENTATIONS_DU_CONTROLE.map((p) => [p, Object.fromEntries(COUPURES_ATTENDUES.map(([k]) => [k, 0]))]));
  for (const x of jugees) {
    const r = coupuresDeLaPage(x.html);
    r.fautes.forEach((f) => fautes.push(`${x.nom} : ${f}`));
    for (const [k, v] of Object.entries(r.vus)) parPresentation[x.presentation][k] += v;
  }
  const vus = (p) => COUPURES_ATTENDUES.map(([k]) => `${k} ${parPresentation[p][k]}`).join(', ');
  const chacune = PRESENTATIONS_DU_CONTROLE.every((p) => parPresentation[p].ligne > 0 && parPresentation[p].reserve > 0
    && parPresentation[p]['garde-ensemble'] > 0 && parPresentation[p]['titre-zone'] > 0 && parPresentation[p]['titre-piece'] > 0);
  verifier(`C.5 bis chaque ligne, réserve, ensemble gardé : break-inside et page-break-inside « avoid » ; chaque titre de zone, de `
    + `pièce, chaque rangée de titres des colonnes : break-after et page-break-after « avoid » — ${compteDesPages(jugees)} `
    + `(${PRESENTATIONS_DU_CONTROLE.map((p) => `${p} : ${vus(p)}`).join(' ; ')}) ; des titres des colonnes dans Classique, AUCUN ailleurs`,
  fautes.length === 0 && TROIS_FOIS(jugees) && chacune && parPresentation.classique['colonnes-entete'] > 0
    && parPresentation.epure['colonnes-entete'] === 0 && parPresentation.compact['colonnes-entete'] === 0, fautes.slice(0, 5).join(' | '));
  /* LA CONTRE-ÉPREUVE : pour chaque classe, dans une page de chaque
     présentation qui la porte, une règle glissée EN FIN de feuille (elle
     l'emporte) remet la coupure à « auto » — une fois sur la propriété
     moderne, une fois sur son jumeau — et doit être VUE. */
  const passes = [];
  let posees = 0;
  for (const [classe, ou] of COUPURES_ATTENDUES) {
    for (const p of PRESENTATIONS_DU_CONTROLE) {
      const page = jugees.find((x) => x.presentation === p && x.html.includes(`class="${classe}"`));
      if (!page) continue;
      for (const prop of [`break-${ou}`, `page-break-${ou}`]) {
        posees += 1;
        const html = page.html.replace('</style>', `\n.${classe} { ${prop}: auto; }</style>`);
        if (coupuresDeLaPage(html).fautes.length === 0) passes.push(`.${classe} { ${prop}: auto } dans ${page.nom}`);
      }
    }
  }
  verifier(`C.5 bis contre-épreuve : ${posees} coupures remises à « auto » en fin de feuille (chaque classe, chaque présentation qui la `
    + 'porte, la propriété et son jumeau) sont TOUTES vues', passes.length === 0 && posees >= 2 * (5 * 3 + 1), passes.join(' | '));
});

/* ================================================================== */
/*  C.11 a LA RÉFÉRENCE DES PAGES SANS LOGO (M1, étape 0, cahier §7.1)  */
/* ================================================================== */

/* POURQUOI : voir « LES GARDES D'ÉPURÉ », en tête de ce fichier. B.15 garde
   chaque page SOUS UNE VERSION ; ce fichier la garde POUR DE BON. Il porte,
   pour chaque cas que B.15 compose, l'empreinte SHA-256 de ses pages
   « Épuré », « Classique » et « Compact » (les trois depuis le 02/12/2026) :
   une page qui change ici rougit, quelles que soient les versions, et
   `--figer` n'y touche jamais.

   CE QUI EST VÉRIFIÉ :
   - le SHA-256 du fichier (fins de ligne ramenées à LF : un poste Windows ne
     doit pas le changer) = EMPREINTE_DES_PAGES_SANS_LOGO, écrite en dur : le
     refaire, même par `--figer-reference`, oblige à changer cette constante,
     dans le diff ;
   - son en-tête dit la décision ; un cas par ligne, une empreinte par
     présentation, et les présentations du fichier sont EXACTEMENT les trois
     du contrôle, dans leur ordre (`PRESENTATIONS_DU_CONTROLE`, écrite en
     toutes lettres) : une référence ramenée à « Épuré » seule, ou qui
     perdrait « Compact », rougit (CONTROLES-6 de la relecture de M1) ;
   - chaque cas du fichier se compose encore, parmi ceux de B.15 ;
   - sa page « Épuré » a la même empreinte, composée DEUX FOIS : sans nommer
     de présentation (`devisHtml(document, polices)`, ce que fait l'aperçu
     aujourd'hui) et en la nommant (`'epure'`) — une présentation par défaut
     qui ne serait plus « Épuré » se voit ainsi (S3 du cahier) ; toute autre
     présentation du fichier, sous son nom.
   - le fichier porte EXACTEMENT les cas de B.15, dans leur ordre, et rien
     d'autre : il est la forme que `ecrireReference` écrit, au caractère
     près. Depuis le 02/12/2026 (épreuve de la référence, R6 et X1) : avant,
     un cas absent n'était qu'« un cas nouveau », compté — et la référence
     pouvait RÉTRÉCIR (un cas, ou 79 sur 280, retirés, la constante
     recopiée) sans un rouge. Un cas NOUVEAU de B.15 rougit donc aussi : il
     entre dans la référence par une décision (la constante à `null`, puis
     `--figer-reference`, qui ajoute le cas et refuse si une page déjà là a
     changé). Une ligne en double (X9) ou un champ ajouté rougissent de même.

   REFAIRE LA RÉFÉRENCE APRÈS UNE PAGE CHANGÉE (une décision du
   propriétaire, par exemple PAGE-1, -2 ou -3 de la relecture de M1) : la
   constante à `null` NE SUFFIT PAS — `--figer-reference` refuse d'écrire
   par-dessus une page changée. Il faut AUSSI supprimer le fichier, dans le
   diff, puis lancer `--figer-reference` et recopier l'empreinte. Une fois le
   fichier supprimé, rien ne compare plus : c'est au relecteur du diff de
   voir quelles pages ont changé (H.6 garde en plus les cinq exemples). */
const FICHIER_REFERENCE = 'scripts/donnees/apercu-pages-sans-logo.json';
const EN_TETE_REFERENCE = 'La page « Épuré » d’un devis sans logo est celle d’avant M1 (décision du 01/12/2026) ; ses pages « Compact » sont '
  + 'celles de M1, et ses pages « Classique » celles de M1 bis (Classique : les colonnes ajustées au devis, décision du 02/12/2026), '
  + 'figées le 02/12/2026 sans avoir été vues sur l’iPhone ce jour-là. Les changer est une décision du propriétaire. '
  + 'ENGENDRÉ par « npm run verifier-apercu -- --figer-reference », qui ne l’écrit que si EMPREINTE_DES_PAGES_SANS_LOGO '
  + 'vaut null dans scripts/verifier-apercu.mjs, où le SHA-256 de ce fichier est écrit en dur. Ni --figer ni rien d’autre ne le récrit.';
const FICHIER_REFERENCE_LOGO = 'scripts/donnees/apercu-pages-avec-logo.json';
const EN_TETE_REFERENCE_LOGO = 'Les pages d’un devis dont la fiche « Mon entreprise » a un logo (M2, décisions du propriétaire du 01/12 et du '
  + '02/12/2026 : le logo en haut de la page 1, centré en « Classique », à gauche en « Épuré », à droite en « Compact », jamais agrandi) ; '
  + 'un logo illisible donne la page sans logo. Figées le 05/12/2026 sans avoir été vues sur l’iPhone. Les changer est une décision du '
  + 'propriétaire. ENGENDRÉ par « npm run verifier-apercu -- --figer-reference », qui ne l’écrit que si EMPREINTE_DES_PAGES_AVEC_LOGO vaut '
  + 'null dans scripts/verifier-apercu.mjs, où le SHA-256 de ce fichier est écrit en dur. Ni --figer ni rien d’autre ne le récrit.';
/* Les cas de B.15 dont les DONNÉES portent un `logo_chemin` (M2), en dur :
   l'univers de la seconde référence, et ce que la première écarte. */
const CAS_AVEC_UN_CHEMIN_DE_LOGO = 9;
const sansRetourChariot = (t) => t.replace(/\r\n/g, '\n');
const EMPREINTE_SHA256 = /^[0-9a-f]{64}$/;
/* LES CAS QUE B.15 COMPOSE, écrits UNE fois : B.15 (`empreintesActuelles`)
   et C.11 a lisent la MÊME liste, dans le même ordre — les cas A, puis les
   237 de `cas-remise.json`. */
function lesCasDeB15() {
  const liste = [];
  for (const c of CAS_A) {
    const { devisLu, client, ...autres } = c.entrees;
    /* M2 (étape 2a) : le logo d'un cas qui en porte un entre dans ses
       DONNÉES (ses octets changent la page) ; un cas ancien n'a pas de clé
       `logo` — ses données ne changent pas. `logo` suit le cas jusqu'à la
       composition (`documentDuDevis`, qui LÈVE sans lui quand la fiche a un
       `logo_chemin`). */
    const avecSonLogo = Object.prototype.hasOwnProperty.call(c, 'logo') ? { logo: c.logo } : {};
    liste.push({ nom: c.nom, donnees: sansLesAjoutsVides({ brut: c.brut, ...autres, ...avecSonLogo }), r: instantaneDuDevis(c.entrees),
      logo: logoDu(c) });
  }
  for (const k of JSON.parse(lire('supabase/cas-remise.json')).cas) {
    const { attendu, ...sansAttendu } = k;
    liste.push({ nom: `cas-remise ${k.n}`, donnees: { k: sansLesAjoutsVidesDuCasRemise(sansAttendu), ENT, EM, TARIFS_35, MAINTENANT },
      r: docDuCasRemise(k), logo: null });
  }
  return liste;
}
/* Les présentations que le gabarit sait rendre : `PRESENTATIONS`, de
   `devis-html.js` (égale à `PRESENTATIONS_DU_CONTROLE` : vérifié plus bas).
   C'est ce que `--figer-reference` écrit. */
const presentationsDuGabarit = () => [...PRESENTATIONS];
/* Le fichier : un cas par ligne, pour que son diff se relise. */
function ecrireReference(cas, enTete = EN_TETE_REFERENCE) {
  const noms = Object.keys(cas);
  return ['{', `  "_": ${JSON.stringify(enTete)},`, '  "cas": {',
    ...noms.map((k, i) => `    ${JSON.stringify(k)}: ${JSON.stringify(cas[k])}${i < noms.length - 1 ? ',' : ''}`), '  }', '}', ''].join('\n');
}

/* LE JUGEMENT D'UNE RÉFÉRENCE DES PAGES (M1 ; M2, étape 2a : DEUX
   références, la même machinerie — un cas retiré avec la constante
   recalculée, une ligne doublée, un ordre changé sont refusés pour l'une
   comme pour l'autre, cahier §3.6 et ECT-21 b). `R` : son étiquette, son
   fichier, sa constante (et son nom), son en-tête, son univers (une
   fonction sur un cas de `lesCasDeB15`, et sa phrase), le nombre de cas
   qu'elle écarte (en dur) et le nombre de cas qu'elle porte au moins. */
async function jugerLaReference(R) {
  const P = await chargerPolices();
  /* Les documents des cas que B.15 compose (ses refus n'ont pas de page). */
  const documents = new Map();
  let refus = 0;
  let ecartes = 0;
  for (const c of lesCasDeB15()) {
    if (!R.dansLUnivers(c)) { ecartes += 1; continue; }
    if (!c.r.ok) { refus += 1; continue; }
    documents.set(c.nom, documentDuDevis(c.r.instantane, { logo: c.logo }));
  }
  /* La page d'un cas sous une présentation. « Épuré » est composée deux
     fois, sans la nommer et en la nommant : les deux doivent être la même
     page. */
  const pageSous = (document, p) => {
    const nommee = sha256(devisHtml(document, P.POLICES_DEVIS, p));
    if (p !== 'epure') return { empreinte: nommee, ecart: null };
    const parDefaut = sha256(devisHtml(document, P.POLICES_DEVIS));
    return { empreinte: parDefaut, ecart: parDefaut === nommee ? null : 'la page composée sans présentation n’est pas la page « epure »' };
  };

  if (FIGER_REFERENCE) {
    if (process.env.CI) {
      verifier(`${R.etiquette} --figer-reference ne tourne jamais en CI : la référence se refait sur un poste, par une décision`, false, 'CI');
      return;
    }
    if (R.constante !== null && REFERENCES_A_FIGER.length === 0) {
      verifier(`${R.etiquette} --figer-reference REFUSE tant que ${R.nomConstante} n’est pas null : refaire la référence est une DÉCISION `
        + 'du propriétaire — mettez la constante à null DANS LE DIFF de scripts/verifier-apercu.mjs, relancez, puis recopiez l’empreinte '
        + 'imprimée', false, `${R.nomConstante} = '${R.constante}'`);
      return;
    }
  }
  /* M2 (étape 2a) : DEUX références. Sous --figer-reference, seule celle
     dont la constante vaut null s'écrit ; l'autre est jugée comme d'habitude
     (elle n'est pas refaite). Si aucune ne vaut null, chacune REFUSE. */
  if (FIGER_REFERENCE && R.constante === null) {
    let ancien = null;
    if (existsSync(R.fichier)) {
      try { ancien = JSON.parse(lire(R.fichier)); } catch (er) {
        verifier(`${R.etiquette} --figer-reference : le fichier existant se lit (sinon RIEN n’est écrit : supprimez-le, dans le diff, puis relancez)`,
          false, er.message);
        return;
      }
      /* Un fichier présent qui n'a pas la forme d'une référence (pas d'objet
         « cas ») ne se lit pas comme une référence VIDE (seconde épreuve,
         D2-v5) : on refuse, et le seul chemin qui repart de rien reste de
         SUPPRIMER le fichier, dans le diff. */
      const casAncien = ancien && ancien.cas;
      if (!casAncien || typeof casAncien !== 'object' || Array.isArray(casAncien)) {
        verifier(`${R.etiquette} --figer-reference : le fichier existant a la forme d’une référence (un objet « cas ») — sinon RIEN n’est écrit : `
          + 'supprimez-le, dans le diff, puis relancez', false, 'pas d’objet « cas »');
        return;
      }
    }
    const presentations = presentationsDuGabarit();
    /* Refuser AVANT d'écrire (relecture de la référence, S10b et S11) : un
       gabarit qui rendrait d'autres présentations, ou dans un autre ordre,
       écrirait un fichier que la garde refuse dans le même passage. */
    if (!egal(presentations, [...PRESENTATIONS_DU_CONTROLE])) {
      verifier(`${R.etiquette} --figer-reference REFUSE : le gabarit ne rend pas exactement epure, classique, compact, dans cet ordre `
        + '(PRESENTATIONS_DU_CONTROLE) — RIEN n’est écrit', false, `PRESENTATIONS = ${presentations.join(', ')}`);
      return;
    }
    const nouveau = {};
    const fautes = [];
    for (const [nom, document] of documents) {
      nouveau[nom] = {};
      for (const p of presentations) {
        const { empreinte, ecart } = pageSous(document, p);
        if (ecart) fautes.push(`${nom} : ${ecart}`);
        nouveau[nom][p] = empreinte;
      }
    }
    /* Ce qui est DÉJÀ dans le fichier ne change pas (cahier §7.1 : « refuse
       d'écrire si une seule page d'Épuré diffère ») : une page qui aurait
       changé, un cas qui ne se compose plus, une présentation que le
       gabarit ne rend plus, et RIEN n'est écrit. Changer une page de
       référence est une décision du propriétaire : on supprime le fichier,
       dans le diff, puis on relance. */
    for (const [nom, pages] of Object.entries((ancien && ancien.cas) || {})) {
      if (!nouveau[nom]) { fautes.push(`${nom} : ce cas du fichier ne se compose plus`); continue; }
      for (const [p, v] of Object.entries(pages || {})) {
        if (!(p in nouveau[nom])) fautes.push(`${nom} : la présentation « ${p} » du fichier, que le gabarit ne rend plus`);
        else if (nouveau[nom][p] !== v) fautes.push(`${nom} (${p}) : la page a changé`);
      }
    }
    verifier(`${R.etiquette} --figer-reference : aucune page déjà dans le fichier n’a changé, aucun cas n’a disparu, et « Épuré » est la page par `
      + 'défaut (sinon RIEN n’est écrit ; changer une page de référence est une décision du propriétaire : supprimez le fichier dans le '
      + 'diff, puis relancez)', fautes.length === 0, fautes.slice(0, 6).join(' | '));
    if (fautes.length) return;
    const texte = ecrireReference(nouveau, R.enTete);
    writeFileSync(R.fichier, texte);
    console.log(`  ✎ ${R.fichier} écrit : ${Object.keys(nouveau).length} cas × ${presentations.length} présentation(s) `
      + `(${presentations.join(', ')}). Recopiez son empreinte dans scripts/verifier-apercu.mjs : `
      + `const ${R.nomConstante} = '${sha256(sansRetourChariot(texte))}';`);
  }

  const texte = existsSync(R.fichier) ? lire(R.fichier) : null;
  verifier(`${R.etiquette} ${R.fichier} existe (le refaire est une décision du propriétaire : voir « LES GARDES D’ÉPURÉ », en tête de ce `
    + 'contrôle)', texte !== null, 'absent');
  if (texte === null) return;
  const empreinte = sha256(sansRetourChariot(texte));
  verifier(`${R.etiquette} son SHA-256 = ${R.nomConstante}, écrite en dur dans ce contrôle (refaire le fichier, même à l’identique `
    + 'd’une page changée, se voit dans le diff)',
  typeof R.constante === 'string' && EMPREINTE_SHA256.test(R.constante) && empreinte === R.constante,
  R.constante === null ? `la constante vaut null : recopiez « ${empreinte} »`
    : `le fichier a ${empreinte}, la constante ${R.constante} — ces pages sont une décision du propriétaire`);
  let ref = null;
  try { ref = JSON.parse(texte); } catch (er) {
    verifier(`${R.etiquette} le fichier se lit (JSON)`, false, er.message);
    return;
  }
  const cas = ref && ref.cas && typeof ref.cas === 'object' && !Array.isArray(ref.cas) ? ref.cas : {};
  const noms = Object.keys(cas);
  const presentationsDuFichier = noms.length ? Object.keys(cas[noms[0]] || {}) : [];
  const malFormes = noms.filter((n) => {
    const x = cas[n];
    return !x || typeof x !== 'object' || !egal(Object.keys(x), presentationsDuFichier)
      || !Object.values(x).every((v) => typeof v === 'string' && EMPREINTE_SHA256.test(v));
  });
  verifier(`${R.etiquette} son en-tête dit la décision ; ${noms.length} cas, chacun avec une empreinte SHA-256 par présentation `
    + `(${presentationsDuFichier.join(', ') || 'aucune'}), « epure » compris, les mêmes partout`,
  ref._ === R.enTete && noms.length >= R.auMoins && presentationsDuFichier.includes('epure') && malFormes.length === 0,
  `en-tête : ${String(ref && ref._).slice(0, 60)}… | ${malFormes.slice(0, 5).join(' | ')}`);
  /* CONTROLES-6 : la référence porte les TROIS présentations, dans l'ordre
     du contrôle — jamais « Épuré » seule (ce qu'elle était avant le
     02/12/2026), jamais une présentation de moins. Comparée à la liste
     écrite ICI, pas à celle du code jugé. */
  verifier(`${R.etiquette} les présentations de la référence = epure, classique, compact, dans cet ordre (PRESENTATIONS_DU_CONTROLE, écrite en `
    + 'toutes lettres dans ce contrôle) : une référence ramenée à « Épuré » seule, qui perd ou gagne une présentation, ou qui les range '
    + 'autrement, rougit',
  egal(presentationsDuFichier, [...PRESENTATIONS_DU_CONTROLE]) && egal(presentationsDuFichier, ['epure', 'classique', 'compact']),
  `le fichier porte : ${presentationsDuFichier.join(', ') || 'aucune'}`);
  const fautes = [];
  let pages = 0;
  for (const nom of noms) {
    const document = documents.get(nom);
    if (!document) { fautes.push(`${nom} : ce cas ne se compose plus (ou B.15 ne le compose plus)`); continue; }
    for (const [p, attendue] of Object.entries(cas[nom] || {})) {
      const { empreinte: e, ecart } = pageSous(document, p);
      pages += 1;
      if (ecart) fautes.push(`${nom} : ${ecart}`);
      if (e !== attendue) fautes.push(`${nom} (${p}) : la page a changé`);
    }
  }
  verifier(`${R.etiquette} les ${pages} pages du fichier = celles d’aujourd’hui, au caractère près (« Épuré » composée deux fois : sans nommer de `
    + 'présentation, et nommée)', fautes.length === 0 && pages >= noms.length && noms.length >= R.auMoins,
  `${fautes.length} écart(s) : ${fautes.slice(0, 5).join(' | ')} — ces pages sont celles que dit l’en-tête de la référence : `
    + 'les changer est une décision du propriétaire, pas la réparation de ce contrôle');
  /* La référence est COMPLÈTE et dans sa forme : exactement les cas de B.15,
     dans leur ordre, écrits comme `ecrireReference` les écrit (voir le
     commentaire de C.11 a). */
  const casDeB15 = [...documents.keys()];
  const absents = casDeB15.filter((n) => !(n in cas));
  const enTrop = noms.filter((n) => !documents.has(n));
  verifier(`${R.etiquette} la référence porte EXACTEMENT les ${casDeB15.length} cas de B.15 de son univers (${R.univers}), dans leur ordre : un cas retiré rougit `
    + '(elle ne peut pas rétrécir), un cas nouveau aussi (il y entre par une décision : la constante à null, puis --figer-reference)',
  egal(noms, casDeB15),
  `${absents.length} absent(s)${absents.length ? ` (${absents.slice(0, 4).join(' ; ')}${absents.length > 4 ? ' ; …' : ''})` : ''}, `
    + `${enTrop.length} en trop${enTrop.length ? ` (${enTrop.slice(0, 4).join(' ; ')})` : ''}${absents.length === 0 && enTrop.length === 0 ? ', ordre différent' : ''}`);
  verifier(`${R.etiquette} le fichier est, au caractère près, ce que --figer-reference écrit (un cas par ligne, ni ligne en double, ni champ `
    + 'ajouté, ni autre ordre)', sansRetourChariot(texte) === ecrireReference(cas, R.enTete),
  'le fichier n’est pas sous la forme qu’écrit --figer-reference');
  /* Ce compte ne dit « tous dans la référence » que si c'est VRAI (seconde
     épreuve de la référence : il s'imprimait aussi sous un ✘). */
  /* L'UNIVERS, compté EN DUR (cahier §3.6, PT-7) : les cas écartés de cette
     référence parce que leurs DONNÉES portent, ou ne portent pas, un
     `logo_chemin` — jamais parce que le document a, ou n'a pas, de logo
     (un appelant qui oublierait le logo le remplirait). */
  if (R.ecartesEnDur != null) {
    verifier(`${R.etiquette} son univers : ${R.univers} — ${R.ecartesEnDur} cas de B.15 écartés, en dur`, ecartes === R.ecartesEnDur,
      `${ecartes} écarté(s)`);
  } else {
    verifier(`${R.etiquette} son univers : ${R.univers} — ${R.auMoins} cas de B.15, en dur (ceux que la première référence écarte)`,
      documents.size + refus === R.auMoins, `${documents.size + refus} cas`);
  }
  console.log(`  … ${documents.size} cas composés par B.15 dans cet univers (et ${refus} refus, sans page)${egal(noms, casDeB15)
    ? ', tous dans la référence, dans leur ordre.' : ` ; la référence en porte ${noms.length}, ${absents.length} absent(s), ${enTrop.length} en trop.`}`);
}

/* LES DEUX RÉFÉRENCES (M2, étape 2a). L'univers d'une référence se lit
   dans les DONNÉES du cas : la fiche « Mon entreprise » porte-t-elle un
   `logo_chemin` ? (PT-7 : jamais « le document a-t-il un logo », qu'un
   appelant oublié remplirait.) */
const cheminDansLesDonnees = (c) => !!(c && c.donnees && c.donnees.emetteur && c.donnees.emetteur.logo_chemin);
const REFERENCES_DES_PAGES = Object.freeze([
  Object.freeze({
    etiquette: 'C.11 a', fichier: FICHIER_REFERENCE, constante: EMPREINTE_DES_PAGES_SANS_LOGO, nomConstante: 'EMPREINTE_DES_PAGES_SANS_LOGO',
    enTete: EN_TETE_REFERENCE, dansLUnivers: (c) => !cheminDansLesDonnees(c),
    univers: 'les cas dont les données n’ont pas de logo_chemin', ecartesEnDur: CAS_AVEC_UN_CHEMIN_DE_LOGO, auMoins: 201,
  }),
  Object.freeze({
    etiquette: 'C.13 (9)', fichier: FICHIER_REFERENCE_LOGO, constante: EMPREINTE_DES_PAGES_AVEC_LOGO, nomConstante: 'EMPREINTE_DES_PAGES_AVEC_LOGO',
    enTete: EN_TETE_REFERENCE_LOGO, dansLUnivers: cheminDansLesDonnees,
    univers: 'les cas dont les données ont un logo_chemin', ecartesEnDur: null, auMoins: CAS_AVEC_UN_CHEMIN_DE_LOGO,
  }),
]);
/* Sous --figer-reference, les références dont la constante vaut null. */
const REFERENCES_A_FIGER = REFERENCES_DES_PAGES.filter((R) => R.constante === null);

section(`C.11 a La référence des pages sans logo (M1) : ${FIGER_REFERENCE ? '--figer-reference (écrite seulement si EMPREINTE_DES_PAGES_SANS_LOGO vaut null)' : `${FICHIER_REFERENCE}, `
  + 'protégé par son SHA-256 écrit en dur'} — ce qu’aucun --figer ne régénère ; son univers : les cas sans logo_chemin`);
await sousGarde('C.11 a', async () => { await jugerLaReference(REFERENCES_DES_PAGES[0]); });

/* ================================================================== */
/*  C.11 CE QU'UNE PRÉSENTATION A LE DROIT D'ÉCRIRE (M1, cahier §3.4, §7.6) */
/* ================================================================== */

/* LA CARTE FERMÉE, écrite ICI SEULEMENT (elle n'a rien à faire dans le
   paquet de l'application, cahier I1). Pour « Classique » et « Compact » :
   les sélecteurs dont une règle d'Épuré peut être REMPLACÉE, ceux qui
   peuvent être AJOUTÉS, et, pour chacun, les propriétés qui peuvent changer
   ou s'ajouter, avec leurs valeurs permises — une liste de valeurs exactes,
   ou un genre jugé par sa fonction (`retraits` : 1 à 4 longueurs ≥ 0 en pt
   ou en mm ; `marges` : 1 à 4 longueurs ≥ 0 en mm ; `taille` : en pt, au
   moins 8,5). POURQUOI une carte et pas « tout sauf… » : une présentation ne
   peut toucher qu'au DÉTAIL des travaux ; le droit, l'en-tête, les totaux,
   les marqueurs et ce qui ne se coupe pas restent ceux d'Épuré, au
   caractère près. Ce qui n'est pas dans la carte est refusé ; l'élargir est
   une décision écrite dans ce fichier.
   Les traits, en toutes lettres : le filet (#CFC9BB) à gauche d'une
   colonne, l'encre (#1A1B19) sous les titres des colonnes. */
const TRAIT_DE_COLONNE = '0.5pt solid #CFC9BB';
const TRAIT_SOUS_LES_TITRES = '0.75pt solid #1A1B19';
/* LES PALIERS DE « CLASSIQUE », DÉCIDÉS (M1 bis, réponse du propriétaire du
   02/12/2026, « Ajustées au devis ») : écrits ICI en toutes lettres, pas
   lus dans le gabarit — la carte permet ces largeurs et elles seules, et
   l'oracle des formes (C.11.8) décide avec elles, jamais avec la liste du
   code jugé. Les changer est une décision, écrite ici ET dans
   `PALIERS_CLASSIQUE` (`devis-html.js`), avec `VERSION_GABARIT` montée. */
const PALIERS_DECIDES = Object.freeze({
  quantite: Object.freeze([16, 20, 25, 29]),
  prix: Object.freeze([19, 22, 24, 26, 30]),
  tva: Object.freeze([10, 14]),
  total: Object.freeze([19, 22, 24, 26, 30, 34]),
});
/* LES PALIERS QU'AUCUNE VALEUR N'ATTEINT EN FRANCHISE (M1 bis, second
   commit), écrits ICI en toutes lettres : sans « HT » (et, pour une option,
   sans « HT, soit … TTC »), le plus long prix et le plus long total que la
   base permet, « 99 999 999,99 € », tiennent dans 26 mm (MESURÉ par la
   sonde du second commit, et par le balayage de `mesure-apercu`). C.11.8 le
   tient dans les deux sens : les formes de l'oracle en franchise atteignent
   chaque autre palier, et aucun de ceux-là — une liste qui mentirait rougit. */
const PALIERS_HORS_DE_LA_FRANCHISE = Object.freeze({ prix: Object.freeze([30]), total: Object.freeze([30, 34]) });
const enMm = (liste) => liste.map((x) => `${x}mm`);
const CARTE_DES_PRESENTATIONS = Object.freeze({
  classique: Object.freeze({
    remplacees: Object.freeze({
      '.titre-nom': { 'text-align': ['center'] },
      /* LE FILET (M1 bis, une DÉCISION écrite ici) : une ligne de
         « Classique » se met en page en `table-layout: auto` — si un texte
         s'imprimait plus large que le calcul, sa case s'élargirait sur sa
         ligne au lieu de déborder sur la voisine. `fixed` (la valeur
         d'Épuré) n'est PAS permise ici : une valeur de la carte se juge
         même quand c'est celle d'Épuré, et une propriété de la carte est
         EXIGÉE (C.11.1 à .5). D'où `ligne` sortie de la liste interdite. */
      '.ligne': { 'table-layout': ['auto'] },
      '.ligne-texte': { padding: 'retraits' },
      '.ligne-montant': { width: enMm(PALIERS_DECIDES.total), padding: 'retraits', 'font-size': ['8.5pt'], 'border-left': [TRAIT_DE_COLONNE] },
    }),
    ajoutees: Object.freeze({
      '.col-quantite': { display: ['table-cell'], 'vertical-align': ['top'], 'text-align': ['right'], width: enMm(PALIERS_DECIDES.quantite),
        padding: 'retraits', 'font-size': ['8.5pt'], 'font-variant-numeric': ['tabular-nums'], 'border-left': [TRAIT_DE_COLONNE] },
      '.col-prix': { display: ['table-cell'], 'vertical-align': ['top'], 'text-align': ['right'], width: enMm(PALIERS_DECIDES.prix),
        padding: 'retraits', 'font-size': ['8.5pt'], 'font-variant-numeric': ['tabular-nums'], 'border-left': [TRAIT_DE_COLONNE] },
      '.col-tva': { display: ['table-cell'], 'vertical-align': ['top'], 'text-align': ['right'], width: enMm(PALIERS_DECIDES.tva),
        padding: 'retraits', 'font-size': ['8.5pt'], 'font-variant-numeric': ['tabular-nums'], 'border-left': [TRAIT_DE_COLONNE] },
      '.colonnes-entete': { display: ['table'], width: ['100%'], 'table-layout': ['fixed'], margin: 'marges',
        'border-bottom': [TRAIT_SOUS_LES_TITRES], 'font-size': ['8.5pt'], 'font-weight': ['700'], 'break-after': ['avoid'],
        'page-break-after': ['avoid'] },
      /* La désignation n'a pas de largeur à elle (elle prend le reste) : ni
         `width`, ni `text-align`, ni trait — son retrait droit est jugé en
         C.11.6, égal à celui de `.ligne-texte`. */
      '.entete-designation': { display: ['table-cell'], 'vertical-align': ['bottom'], padding: 'retraits' },
      /* Les titres des colonnes : les MÊMES paliers que leurs cases (C.11.6
         exige, page par page, la même largeur horizontale, et C.11.8 la
         même largeur que la règle décide). */
      '.entete-quantite': { display: ['table-cell'], 'vertical-align': ['bottom'], 'text-align': ['right'],
        width: enMm(PALIERS_DECIDES.quantite), padding: 'retraits', 'border-left': [TRAIT_DE_COLONNE] },
      '.entete-prix': { display: ['table-cell'], 'vertical-align': ['bottom'], 'text-align': ['right'], width: enMm(PALIERS_DECIDES.prix),
        padding: 'retraits', 'border-left': [TRAIT_DE_COLONNE] },
      '.entete-tva': { display: ['table-cell'], 'vertical-align': ['bottom'], 'text-align': ['right'], width: enMm(PALIERS_DECIDES.tva),
        padding: 'retraits', 'border-left': [TRAIT_DE_COLONNE] },
      '.entete-montant': { display: ['table-cell'], 'vertical-align': ['bottom'], 'text-align': ['right'],
        width: enMm(PALIERS_DECIDES.total), padding: 'retraits', 'border-left': [TRAIT_DE_COLONNE] },
    }),
  }),
  compact: Object.freeze({
    remplacees: Object.freeze({
      '.titre-zone': { margin: 'marges', 'font-size': 'taille' },
      '.titre-piece': { margin: 'marges', 'font-size': 'taille' },
      '.titre-nom': { padding: 'retraits' },
      '.titre-somme': { padding: 'retraits' },
      '.ligne-texte': { padding: 'retraits' },
      '.ligne-montant': { padding: 'retraits' },
      '.reserve': { padding: 'retraits' },
      '.detail': { display: ['inline'], padding: 'retraits' },
    }),
    ajoutees: Object.freeze({
      '.designation': { display: ['inline'] },
    }),
  }),
});
/* LA LISTE INTERDITE, en toutes lettres (C.11.4) : les classes qu'aucune
   présentation ne touche — le droit, l'en-tête, les totaux, les marqueurs,
   ce qui ne se coupe pas. Aucune n'est dans la carte ; et toute classe de la
   feuille d'Épuré qui n'est pas dans la carte doit y être (une classe
   nouvelle d'Épuré se DÉCIDE ici : touchable ou non). M1 bis (02/12/2026) :
   `ligne` en sort, par une DÉCISION — « Classique » met ses lignes en
   `table-layout: auto` (le filet), et rien d'autre (la carte). */
const CLASSES_INTERDITES = Object.freeze([
  'bande', 'entete', 'emetteur', 'devis', 'nom', 'mention', 'titre-devis', 'numero', 'rang', 'gabarit', 'points', 'marques',
  'titre-section', 'chantier', 'client', 'marqueur', 'a-venir-decompte', 'garde-ensemble', 'totaux', 'tva',
  'rangee-libelle', 'rangee-montant', 'fort', 'note', 'bloc', 'source', 'droit', 'intertitre', 'case', 'pointilles', 'zone-bloc',
  'zone', 'zone-signature', 'signatures', 'signatures-colonnes', 'signature-colonne', 'signature-titre', 'signatures-pied',
  'page-a-part',
]);
const PROPRIETES_INTERDITES = /^(color|line-height|letter-spacing|white-space|position|visibility|box-sizing|background(-.*)?)$/;
const GENRES_DE_VALEUR = Object.freeze({
  retraits: (v) => { const x = v.split(/\s+/); return x.length >= 1 && x.length <= 4 && x.every((t) => /^(0|\d+(\.\d+)?(pt|mm))$/.test(t)); },
  marges: (v) => { const x = v.split(/\s+/); return x.length >= 1 && x.length <= 4 && x.every((t) => /^(0|\d+(\.\d+)?mm)$/.test(t)); },
  taille: (v) => { const m = /^(\d+(\.\d+)?)pt$/.exec(v); return !!m && Number(m[1]) >= 8.5; },
});
const valeurPermise = (permis, v) => (Array.isArray(permis) ? permis.includes(v) : GENRES_DE_VALEUR[permis](v));

/* UNE FEUILLE, LUE PAR ACCOLADES (C.11.1, cahier m3) : les `@font-face` de
   tête sautés (et comptés : un `@font-face` après la première règle est une
   faute) ; chaque règle → son sélecteur, son texte, ses déclarations (une
   propriété écrite deux fois dans une règle est une faute : on ne
   comparerait plus que la dernière). */
function reglesParAccolades(css) {
  const regles = [];
  const fautes = [];
  let faces = 0;
  let tete = true;
  let i = 0;
  while (i < css.length) {
    const o = css.indexOf('{', i);
    if (o < 0) { if (css.slice(i).trim()) fautes.push(`du texte hors d’une règle (« ${css.slice(i).trim().slice(0, 30)} »)`); break; }
    const f = css.indexOf('}', o);
    const o2 = css.indexOf('{', o + 1);
    if (f < 0 || (o2 >= 0 && o2 < f)) { fautes.push('une accolade imbriquée ou jamais fermée'); break; }
    const selecteur = css.slice(i, o).trim();
    const corps = css.slice(o + 1, f);
    i = f + 1;
    if (selecteur === '@font-face') {
      if (!tete) fautes.push('un @font-face après la première règle');
      faces += 1;
      continue;
    }
    tete = false;
    const declarations = [];
    for (const morceau of corps.split(';').map((x) => x.trim()).filter(Boolean)) {
      const k = morceau.indexOf(':');
      if (k < 0) { fautes.push(`${selecteur} : une déclaration illisible (« ${morceau.slice(0, 30)} »)`); continue; }
      declarations.push([morceau.slice(0, k).trim().toLowerCase(), morceau.slice(k + 1).trim()]);
    }
    const proprietes = declarations.map(([p]) => p);
    if (new Set(proprietes).size !== proprietes.length) fautes.push(`${selecteur} : une propriété écrite deux fois`);
    regles.push({ selecteur, texte: `${selecteur} {${corps}}`, declarations: Object.fromEntries(declarations) });
  }
  return { regles, fautes, faces };
}
/* LA FEUILLE D'UNE PRÉSENTATION, JUGÉE CONTRE CELLE D'ÉPURÉ (C.11.2 à .5).
   → les fautes, et ce qui a été vu (règles remplacées, ajoutées). */
function jugerLaFeuille(cssEpure, cssAutre, presentation) {
  const carte = CARTE_DES_PRESENTATIONS[presentation];
  const e = reglesParAccolades(cssEpure);
  const a = reglesParAccolades(cssAutre);
  const fautes = [...e.fautes.map((f) => `Épuré : ${f}`), ...a.fautes];
  const vus = { remplacees: [], ajoutees: [], faces: a.faces };
  if (!carte) return { fautes: [...fautes, `aucune carte pour « ${presentation} »`], vus };
  if (a.faces !== e.faces || a.faces !== 3) fautes.push(`${a.faces} @font-face (Épuré : ${e.faces}, trois attendus)`);
  if (a.regles.length < e.regles.length) {
    fautes.push(`${a.regles.length} règles, moins qu’Épuré (${e.regles.length})`);
    return { fautes, vus };
  }
  /* Une déclaration NOUVELLE ou CHANGÉE (par rapport à Épuré) : les gardes
     générales du §3.4, en plus de la carte — une carte trop large par
     erreur ne laisserait pas passer une couleur, une taille en `em`, un
     `display: none`, une valeur négative. */
  const gardes = (selecteur, prop, v) => {
    if (PROPRIETES_INTERDITES.test(prop)) fautes.push(`${selecteur} : « ${prop} » est interdite à une présentation`);
    if (prop === 'font-size' && !GENRES_DE_VALEUR.taille(v)) fautes.push(`${selecteur} : font-size « ${v} » (en pt, au moins 8,5)`);
    if (prop === 'display' && v === 'none') fautes.push(`${selecteur} : display: none`);
    if (/(^|[\s(])-\d|(^|[\s(])-\./.test(v)) fautes.push(`${selecteur} : une valeur négative (« ${prop}: ${v} »)`);
  };
  for (let k = 0; k < e.regles.length; k += 1) {
    const re = e.regles[k];
    const ra = a.regles[k];
    if (ra.selecteur !== re.selecteur) { fautes.push(`règle ${k + 1} : « ${ra.selecteur} » à la place de « ${re.selecteur} »`); continue; }
    const permises = carte.remplacees[re.selecteur];
    if (!permises) {
      if (ra.texte !== re.texte) fautes.push(`${re.selecteur} : hors de la carte, la règle doit être celle d’Épuré au caractère près`);
      continue;
    }
    if (ra.texte !== re.texte) vus.remplacees.push(re.selecteur);
    /* Ce qui n'est pas dans la carte : GARDÉ, à la valeur d'Épuré. Ce qui
       est dans la carte : à une valeur permise, MÊME quand c'est celle
       d'Épuré (le total de « Classique » à 40 mm, la largeur d'Épuré, est
       hors de la carte : sa colonne prend l'un de ses paliers, de 19 à
       34 mm ; la ligne en `fixed`, la valeur d'Épuré, aussi : la carte veut
       le filet). M1 bis (critique K11) : une propriété de la carte, ou une
       déclaration d'Épuré, ne peut pas non plus DISPARAÎTRE — la carte
       juge les déclarations présentes ET exige les siennes. */
    for (const [prop, v] of Object.entries(re.declarations)) {
      if (!(prop in ra.declarations)) { fautes.push(`${re.selecteur} : « ${prop}: ${v} » d’Épuré, retirée`); continue; }
      if (prop in permises) continue;
      if (ra.declarations[prop] !== v) fautes.push(`${re.selecteur} : « ${prop}: ${v} » d’Épuré, perdue ou changée (« ${ra.declarations[prop] ?? '—'} »)`);
    }
    for (const prop of Object.keys(permises)) {
      if (!(prop in ra.declarations)) fautes.push(`${re.selecteur} : « ${prop} », exigée par la carte, absente`);
    }
    for (const [prop, v] of Object.entries(ra.declarations)) {
      if (re.declarations[prop] !== v) gardes(re.selecteur, prop, v);
      if (prop in permises) {
        if (!valeurPermise(permises[prop], v)) fautes.push(`${re.selecteur} : « ${prop}: ${v} » hors des valeurs permises`);
      } else if (re.declarations[prop] !== v) fautes.push(`${re.selecteur} : « ${prop} » ne peut ni changer ni s’ajouter`);
    }
  }
  const ajoutes = new Set();
  for (const ra of a.regles.slice(e.regles.length)) {
    const s = ra.selecteur;
    if (!/^\.[a-z][a-z0-9-]*$/.test(s)) { fautes.push(`un ajout au sélecteur composé ou hors des classes (« ${s} »)`); continue; }
    if (CLASSES_INTERDITES.includes(s.slice(1))) fautes.push(`${s} : une classe de la liste interdite`);
    if (ajoutes.has(s)) fautes.push(`${s} : ajouté deux fois`);
    ajoutes.add(s);
    const permises = carte.ajoutees[s];
    if (!permises) { fautes.push(`${s} : un ajout hors de la carte`); continue; }
    vus.ajoutees.push(s);
    /* Chaque propriété de la carte est EXIGÉE dans l'ajout (M1 bis, K11) :
       `tabular-nums` retiré d'une colonne de chiffres passait la carte, et
       les avances de la règle supposent les chiffres tabulaires. */
    for (const prop of Object.keys(permises)) {
      if (!(prop in ra.declarations)) fautes.push(`${s} : « ${prop} », exigée par la carte, absente`);
    }
    for (const [prop, v] of Object.entries(ra.declarations)) {
      gardes(s, prop, v);
      if (!(prop in permises)) fautes.push(`${s} : « ${prop} » hors de la carte`);
      else if (!valeurPermise(permises[prop], v)) fautes.push(`${s} : « ${prop}: ${v} » hors des valeurs permises`);
    }
  }
  return { fautes, vus };
}
/* LES LARGEURS HORIZONTALES (C.11.6, cahier P1, N13) : sur une page
   Classique, chaque titre de colonne a EXACTEMENT la largeur horizontale de
   sa case dans la ligne qui le suit (largeur + retraits + traits), au
   millième de mm, par la cascade de C.10 — sinon les traits de la rangée de
   titres ne prolongent pas ceux des lignes. Et `.entete-designation` a le
   retrait DROIT de `.ligne-texte`. */
const COLONNES_EN_FACE = Object.freeze([['entete-quantite', 'col-quantite'], ['entete-prix', 'col-prix'], ['entete-tva', 'col-tva'],
  ['entete-montant', 'ligne-montant']]);
function largeursDesColonnes(html) {
  const fautes = [];
  const { racine } = lireHtml(html);
  const feuilles = [];
  parcourir(racine, (n) => { if (n.nom === 'style') feuilles.push(n); });
  const c = cascadeDe(feuilles[0].css);
  const style = stylesDe(c.regles, fautes);
  let paires = 0;
  const enfantDe = (el, classe) => (el.enfants || []).find((x) => aLaClasse(x, classe));
  parcourir(racine, (rangee) => {
    if (!aLaClasse(rangee, 'colonnes-entete')) return;
    const freres = (rangee.parent.enfants || []).filter((x) => x.nom);
    const suivante = freres[freres.indexOf(rangee) + 1];
    if (!suivante || !aLaClasse(suivante, 'ligne')) { fautes.push('une rangée de titres qui n’est pas suivie d’une ligne'); return; }
    for (const [titre, colonne] of COLONNES_EN_FACE) {
      const t = enfantDe(rangee, titre);
      const k = enfantDe(suivante, colonne);
      if (!t && !k) continue;
      if (!t || !k) { fautes.push(`.${titre} sans .${colonne} en face (ou l’inverse)`); continue; }
      const a = style(t).horizontalMm;
      const b = style(k).horizontalMm;
      paires += 1;
      if (a == null || b == null || Math.abs(a - b) > 0.0005) fautes.push(`.${titre} ${a == null ? '—' : a.toFixed(3)} mm, .${colonne} ${b == null ? '—' : b.toFixed(3)} mm`);
    }
    const td = enfantDe(rangee, 'entete-designation');
    const lt = enfantDe(suivante, 'ligne-texte');
    if (!td || !lt) fautes.push('.entete-designation ou .ligne-texte manque');
    else {
      paires += 1;
      const a = style(td).paddingMm.droite;
      const b = style(lt).paddingMm.droite;
      if (Math.abs(a - b) > 0.0005) fautes.push(`retrait droit : .entete-designation ${a.toFixed(3)} mm, .ligne-texte ${b.toFixed(3)} mm`);
    }
  });
  return { fautes, paires };
}

section('C.11 Ce qu’une présentation a le droit d’écrire (M1) : la carte fermée, la liste interdite, les largeurs des colonnes');
await sousGarde('C.11', async () => {
  /* .7 Les présentations, leur ordre, la présentation par défaut ; la
     feuille d'Épuré EST celle d'avant M1 ; une présentation inconnue lève. */
  verifier('C.11.7 PRESENTATIONS = epure, classique, compact (dans cet ordre) ; PRESENTATION_PAR_DEFAUT = « epure » ; '
    + 'feuilleDe(« epure ») = REGLES_EPURE.join(« \\n »)',
  egal([...PRESENTATIONS], ['epure', 'classique', 'compact']) && egal([...PRESENTATIONS], [...PRESENTATIONS_DU_CONTROLE])
    && PRESENTATION_PAR_DEFAUT === 'epure' && feuilleDe('epure') === REGLES_EPURE.join('\n'),
  `${PRESENTATIONS.join(', ')} | ${PRESENTATION_PAR_DEFAUT}`);
  const leve = (f) => { try { f(); return false; } catch { return true; } };
  const unDocument = DOCUMENTS_DES_PAGES[0].d;
  const refus = composerLApercu({}, MAINTENANT, POLICES_ESSAI, { presentation: 'inconnue' });
  verifier('C.11.7 une présentation inconnue : feuilleDe et devisHtml LÈVENT ; composerLApercu rend « presentation_inconnue » sans composer',
    leve(() => feuilleDe('inconnue')) && leve(() => devisHtml(unDocument, POLICES_ESSAI, 'inconnue'))
    && leve(() => devisHtml(unDocument, POLICES_ESSAI, null)) && !leve(() => devisHtml(unDocument, POLICES_ESSAI))
    && refus && refus.ok === false && refus.raison === 'presentation_inconnue', JSON.stringify(refus));

  /* .4 La liste interdite et la carte : disjointes ; et chaque classe de la
     feuille d'Épuré est soit dans la carte, soit dans la liste interdite. */
  const dansLaCarte = new Set(Object.values(CARTE_DES_PRESENTATIONS)
    .flatMap((c) => [...Object.keys(c.remplacees), ...Object.keys(c.ajoutees)]).map((s) => s.slice(1)));
  const communes = CLASSES_INTERDITES.filter((k) => dansLaCarte.has(k));
  const classesDEpure = [...new Set(REGLES_EPURE.flatMap((r) => [...r.slice(0, r.indexOf('{')).matchAll(/\.([a-z][a-z0-9-]*)/g)]
    .map((m) => m[1])))];
  const nonDecidees = classesDEpure.filter((k) => !dansLaCarte.has(k) && !CLASSES_INTERDITES.includes(k));
  verifier(`C.11.4 la liste interdite (${CLASSES_INTERDITES.length} classes, en toutes lettres) n’a aucune classe de la carte ; chacune des `
    + `${classesDEpure.length} classes de la feuille d’Épuré est soit dans la carte, soit interdite`,
  communes.length === 0 && nonDecidees.length === 0 && classesDEpure.length > 30,
  `dans les deux : ${communes.join(', ') || '—'} | ni l’un ni l’autre : ${nonDecidees.join(', ') || '—'}`);

  /* .1 à .5 Chaque page Classique et Compact, contre la page Épuré DU MÊME
     document (la feuille lue dans la page, pas dans le module). */
  const fautes = [];
  const vus = { classique: new Set(), compact: new Set() };
  let jugees = 0;
  const feuilleDeLaPage = (html) => {
    const { racine } = lireHtml(html);
    const f = [];
    parcourir(racine, (n) => { if (n.nom === 'style') f.push(n); });
    return f.length === 1 ? f[0].css : null;
  };
  /* M2 (étape 2a, cahier §7.2) : les règles du LOGO sont retirées des DEUX
     feuilles avant de comparer — chacune telle que le gabarit l'écrit pour
     SA présentation (ses valeurs diffèrent : c'est voulu, et C.13 les juge
     en toutes lettres). Retirées au caractère près : une règle du logo
     changée resterait, et rougirait ici. */
  const sansLeLogo = (css, p) => (css == null ? null : REGLES_DU_LOGO[p].reduce((c, r) => c.replace(`\n${r}`, ''), css));
  for (const x of DOCUMENTS_DES_PAGES) {
    const pages = Object.fromEntries(PAGES.filter((y) => y.d === x.d && y.html).map((y) => [y.presentation, y.html]));
    if (!pages.epure) continue;
    const cssEpure = sansLeLogo(feuilleDeLaPage(pages.epure), 'epure');
    for (const p of ['classique', 'compact']) {
      if (!pages[p]) { fautes.push(`${x.nom} [${p}] : aucune page`); continue; }
      jugees += 1;
      const css = sansLeLogo(feuilleDeLaPage(pages[p]), p);
      if (css == null || cssEpure == null) { fautes.push(`${x.nom} [${p}] : pas exactement une <style>`); continue; }
      const r = jugerLaFeuille(cssEpure, css, p);
      r.fautes.forEach((f) => fautes.push(`${x.nom} [${p}] : ${f}`));
      [...r.vus.remplacees, ...r.vus.ajoutees].forEach((s) => vus[p].add(s));
    }
  }
  const attendusVus = (p) => [...Object.keys(CARTE_DES_PRESENTATIONS[p].remplacees), ...Object.keys(CARTE_DES_PRESENTATIONS[p].ajoutees)];
  const absents = ['classique', 'compact'].flatMap((p) => attendusVus(p).filter((s) => !vus[p].has(s)).map((s) => `${p} ${s}`));
  verifier(`C.11.1 à .5 sur ${jugees} feuilles (Classique et Compact, chacune contre la page Épuré du même document — `
    + `${DOCUMENTS_DES_PAGES.length} documents) : trois @font-face en tête ; avant les ajouts, les règles d’Épuré dans leur ordre, `
    + 'au caractère près hors de la carte ; une règle remplacée garde son sélecteur et chaque déclaration d’Épuré hors de la carte ; '
    + 'ce qui change ou s’ajoute est dans la carte, à une valeur permise ; aucune couleur, aucune taille hors pt ou sous 8,5, aucun '
    + 'display: none, aucune propriété interdite, aucune valeur négative ; chaque sélecteur de la carte est effectivement employé',
  fautes.length === 0 && jugees === 2 * DOCUMENTS_DES_PAGES.length && absents.length === 0,
  [...fautes.slice(0, 5), ...absents.map((s) => `jamais employé : ${s}`)].join(' | '));

  /* .6 Les largeurs des colonnes, sur chaque page Classique. */
  const fautesL = [];
  let paires = 0;
  let pagesL = 0;
  for (const x of PAGES.filter((y) => y.presentation === 'classique' && y.html)) {
    pagesL += 1;
    const r = largeursDesColonnes(x.html);
    paires += r.paires;
    r.fautes.forEach((f) => fautesL.push(`${x.nom} : ${f}`));
  }
  verifier(`C.11.6 sur ${pagesL} pages Classique : ${paires} titres de colonnes ont la largeur horizontale de leur case (largeur, `
    + 'retraits, traits — au millième de mm, par la cascade), et la désignation le retrait droit de la ligne',
  fautesL.length === 0 && pagesL === DOCUMENTS_DES_PAGES.length && paires > 100, fautesL.slice(0, 5).join(' | '));

  /* .10 CHAQUE LARGEUR DE LA CARTE EST EMPLOYÉE PAR LA RÉFÉRENCE (M1 bis,
     second commit, critique K1). La carte PERMET des largeurs ; seule une
     page de la référence (C.11 a, que `--figer` ne récrit jamais) GARDE ce
     que chacune produit. Une largeur que n'emploie aucune page de la
     référence peut disparaître des paliers — dans le gabarit ET dans ce
     contrôle — sans qu'aucune page ne change. D'où : pour chaque sélecteur
     de la carte qui porte une liste de largeurs en mm (les quatre cases de
     « Classique » et leurs quatre titres — pas la rangée des titres, à
     100 %), chacune de ses valeurs employée par au moins une page
     « Classique » de la référence, sur un élément de la page qui porte
     cette classe — une règle sans élément (la colonne « TVA » d'une page en
     franchise) n'emploie rien. Les pages sont celles
     des cas que le FICHIER de la référence nomme : C.11 a vérifie qu'elles y
     sont, au caractère près. Une largeur ajoutée à la carte sans un cas qui
     l'emploie rougit ici. */
  let nomsDeLaReference = null;
  try {
    const casDuFichier = JSON.parse(lire(FICHIER_REFERENCE)).cas;
    if (casDuFichier && typeof casDuFichier === 'object') nomsDeLaReference = new Set(Object.keys(casDuFichier));
  } catch { nomsDeLaReference = null; }
  const carteC = CARTE_DES_PRESENTATIONS.classique;
  const LARGEURS_DE_LA_CARTE = Object.entries({ ...carteC.remplacees, ...carteC.ajoutees })
    .filter(([, permises]) => Array.isArray(permises.width) && permises.width.every((v) => /^\d+mm$/.test(v)))
    .map(([s, permises]) => [s, permises.width]);
  const employees = new Map(LARGEURS_DE_LA_CARTE.map(([s]) => [s, new Set()]));
  let pagesDeLaReference = 0;
  for (const x of PAGES.filter((y) => y.presentation === 'classique' && y.html)) {
    if (!nomsDeLaReference || !nomsDeLaReference.has(x.nom.replace(/ \[classique\]$/, ''))) continue;
    pagesDeLaReference += 1;
    const css = feuilleDeLaPage(x.html);
    if (css == null) continue;
    const { regles } = reglesParAccolades(css);
    for (const [s] of LARGEURS_DE_LA_CARTE) {
      if (!x.html.includes(`class="${s.slice(1)}"`)) continue;
      const r = regles.filter((y) => y.selecteur === s);
      if (r.length === 1 && r[0].declarations.width) employees.get(s).add(r[0].declarations.width);
    }
  }
  const nbLargeurs = LARGEURS_DE_LA_CARTE.reduce((n, [, liste]) => n + liste.length, 0);
  const jamais = LARGEURS_DE_LA_CARTE.flatMap(([s, liste]) => liste.filter((v) => !employees.get(s).has(v)).map((v) => `${s} ${v}`));
  verifier(`C.11.10 chacune des ${nbLargeurs} largeurs de la carte (${LARGEURS_DE_LA_CARTE.length} sélecteurs : les quatre cases de `
    + '« Classique » et leurs quatre titres) est employée, sur un élément qui porte sa classe, par au moins une des '
    + `${pagesDeLaReference} pages « Classique » de la référence (${FICHIER_REFERENCE}) — sinon un palier pourrait disparaître sans `
    + 'qu’aucune page de la référence ne change',
  nomsDeLaReference !== null && jamais.length === 0 && LARGEURS_DE_LA_CARTE.length === 8
    && nbLargeurs === 2 * Object.values(PALIERS_DECIDES).reduce((n, liste) => n + liste.length, 0)
    && pagesDeLaReference === NB_DOCUMENTS_SANS_CHEMIN_DE_LOGO,
  nomsDeLaReference === null ? 'la référence ne se lit pas'
    : `jamais employées : ${jamais.join(' | ') || '—'} ; ${pagesDeLaReference} pages de la référence sur ${NB_DOCUMENTS_SANS_CHEMIN_DE_LOGO}`);

  /* LA CONTRE-ÉPREUVE : chaque façon de sortir de la carte, glissée dans la
     feuille d'une page (remplacer une règle à sa place, ou ajouter en fin),
     doit être VUE. */
  const temoin = DOCUMENTS_DES_PAGES.find((x) => {
    const c = PAGES.find((y) => y.d === x.d && y.presentation === 'classique');
    return c && c.html && c.html.includes('class="col-tva"');
  });
  const pageDe = (p) => PAGES.find((y) => y.d === temoin.d && y.presentation === p).html;
  const cssE = feuilleDeLaPage(pageDe('epure'));
  const remplacerRegle = (css, ancienne, nouvelle) => (css.includes(ancienne) ? css.replace(ancienne, nouvelle) : null);
  const ajouter = (css, regle) => `${css}\n${regle}`;
  const regleDe = (css, selecteur) => reglesParAccolades(css).regles.find((r) => r.selecteur === selecteur).texte;
  const SABOTS = [];
  for (const p of ['classique', 'compact']) {
    const css = feuilleDeLaPage(pageDe(p));
    const ligne = regleDe(css, '.ligne');
    const montant = regleDe(css, '.ligne-montant');
    const detail = regleDe(css, '.detail');
    const bloc = regleDe(css, '.bloc');
    SABOTS.push(
      [p, 'une règle hors de la carte changée (.bloc à 7 pt)', remplacerRegle(css, bloc, bloc.replace('font-size: 8.5pt', 'font-size: 7pt'))],
      [p, 'une ligne qui se coupe (.ligne, break-inside retiré)', remplacerRegle(css, ligne, ligne.replace('break-inside: avoid; ', ''))],
      [p, 'une couleur changée dans une règle remplaçable (.detail)', remplacerRegle(css, detail, detail.replace(/color: #[0-9A-F]+/, 'color: #000000'))],
      [p, 'une couleur ajoutée (.ligne-montant)', remplacerRegle(css, montant, montant.replace(' }', ' color: #B14212; }'))],
      [p, 'une taille en em (.ligne-montant)', remplacerRegle(css, montant, montant.replace(' }', ' font-size: 0.8em; }'))],
      [p, 'un retrait négatif (.ligne-montant)', remplacerRegle(css, montant, montant.replace(/padding: [^;]+;/, 'padding: 0 0 0 -1mm;'))],
      [p, 'une propriété interdite (.ligne-montant, line-height)', remplacerRegle(css, montant, montant.replace(' }', ' line-height: 1; }'))],
      [p, 'un ajout hors de la carte (.mention)', ajouter(css, '.mention { font-size: 9pt; }')],
      [p, 'un ajout au sélecteur composé (.bloc p)', ajouter(css, '.bloc p { margin: 0; }')],
      [p, 'un ajout qui cache (.detail, display: none)', ajouter(css, '.detail { display: none; }')],
      [p, 'deux règles d’Épuré inversées', (() => { const a = regleDe(css, '.nom'); const b = regleDe(css, '.mention');
        return css.replace(a, '§A§').replace(b, a).replace('§A§', b); })()],
    );
  }
  const cssC = feuilleDeLaPage(pageDe('classique'));
  const cssK = feuilleDeLaPage(pageDe('compact'));
  /* M1 bis (critique K8) : la largeur d'une colonne n'est plus FIXE — les
     sabotages s'écrivent sur la largeur PRÉSENTE (`width: <n>mm`), sinon le
     « sabotage » rend la feuille intacte et la contre-épreuve le compte
     comme vu par erreur (« motif introuvable »). */
  const largeurChangee = (css, selecteur, mm) => {
    const r = regleDe(css, selecteur);
    return /width: \d+mm/.test(r) ? remplacerRegle(css, r, r.replace(/width: \d+mm/, `width: ${mm}mm`)) : null;
  };
  SABOTS.push(
    ['classique', 'la colonne de prix à 32 mm (hors des paliers)', largeurChangee(cssC, '.col-prix', 32)],
    ['classique', 'le total à 40 mm (la largeur d’Épuré, hors des paliers)', largeurChangee(cssC, '.ligne-montant', 40)],
    ['classique', 'la quantité à 26 mm (la largeur de M1, hors des paliers)', largeurChangee(cssC, '.col-quantite', 26)],
    ['classique', 'le titre du prix à 33 mm (la largeur de M1, hors des paliers)', largeurChangee(cssC, '.entete-prix', 33)],
    ['classique', 'le filet retiré (.ligne en table-layout: fixed)',
      remplacerRegle(cssC, regleDe(cssC, '.ligne'), regleDe(cssC, '.ligne').replace('table-layout: auto', 'table-layout: fixed'))],
    ['classique', 'le filet effacé (.ligne sans table-layout)',
      remplacerRegle(cssC, regleDe(cssC, '.ligne'), regleDe(cssC, '.ligne').replace('table-layout: auto; ', ''))],
    ['classique', 'les chiffres tabulaires retirés d’une colonne (.col-prix)',
      remplacerRegle(cssC, regleDe(cssC, '.col-prix'), regleDe(cssC, '.col-prix').replace(' font-variant-numeric: tabular-nums;', ''))],
    ['classique', 'le titre de zone aligné à droite', remplacerRegle(cssC, regleDe(cssC, '.titre-nom'), regleDe(cssC, '.titre-nom').replace('center', 'right'))],
    ['compact', 'le titre de zone à 8 pt', remplacerRegle(cssK, regleDe(cssK, '.titre-zone'), regleDe(cssK, '.titre-zone').replace('9pt', '8pt'))],
    ['compact', 'une marge en pt (.titre-piece)', remplacerRegle(cssK, regleDe(cssK, '.titre-piece'), regleDe(cssK, '.titre-piece').replace('1mm 0 0 0', '3pt 0 0 0'))],
    ['compact', 'la désignation en bloc flottant (.designation, float)', ajouter(cssK, '.designation { float: left; }')],
  );
  const passes = SABOTS.filter(([p, , css]) => css == null || jugerLaFeuille(cssE, css, p).fautes.length === 0).map(([p, n, css]) => `${p} : ${n}${css == null ? ' (motif introuvable)' : ''}`);
  /* Et les largeurs : un titre de colonne d'un millimètre de trop, glissé
     dans la page Classique, est vu par C.11.6. */
  const pageC = pageDe('classique');
  const largeurFausse = largeursDesColonnes(pageC.replace('</style>', '\n.entete-prix { width: 34mm; }</style>')).fautes.length > 0;
  const retraitFaux = largeursDesColonnes(pageC.replace('</style>', '\n.entete-designation { padding: 1pt 1mm 1pt 0; }</style>')).fautes.length > 0;
  verifier(`C.11 contre-épreuve : les ${SABOTS.length} façons de sortir de la carte (dans « ${temoin.nom} ») sont TOUTES vues ; un titre de `
    + 'colonne d’un millimètre de trop et un retrait de la désignation faux le sont par C.11.6',
  passes.length === 0 && largeurFausse && retraitFaux && SABOTS.length > 25, [...passes, largeurFausse ? '' : 'largeur', retraitFaux ? '' : 'retrait'].filter(Boolean).join(' | '));
});

/* ================================================================== */
/*  C.11.8 ET C.11.9 LES COLONNES DE « CLASSIQUE », AJUSTÉES AU DEVIS (M1 bis) */
/* ================================================================== */

/* POURQUOI (critiques K1, K2, K5, K6 et K11 de M1 bis) : la carte (C.11) dit
   qu'une largeur est PERMISE, jamais qu'elle est JUSTE pour le document ; la
   référence (C.11 a) n'atteignait que 9 des 17 paliers (complétée par le
   second commit de M1 bis : les cas « auPalier ») ; et une colonne
   redevenue trop étroite passait tout. D'où, sous `node`, sans navigateur :
   - C.11.9, LA TABLE = LA POLICE : chaque avance de `AVANCES` (le gabarit)
     relue dans le WOFF2 embarqué (`hmtx`, la substitution `tnum` de `GSUB`),
     l'espace et l'insécable à leur largeur SANS `tnum` (576 : WebKit) ;
   - C.11.8, L'ORACLE DES FORMES : le domaine des valeurs d'une case est
     FINI — les chiffres tabulaires ont tous la même avance, donc la largeur
     ne dépend que de la FORME (le nombre de chiffres, les décimales, l'unité,
     HT ou TTC). Chaque forme est ENGENDRÉE par la composition elle-même (des
     lignes de devis aux bornes de la base, passées par l'instantané et
     `documentDuDevis` : `centimesLisibles`, `milliemesLisibles`,
     `UNITES_IMPRIMEES`, les taux, la ligne d'option), au réel ET en
     franchise, posée dans une page composée par le VRAI gabarit ; la largeur
     se lit dans la `<style>` de la page ; les avances, dans la police ; la
     règle, écrite ICI (ses paliers, sa marge, « une ligne jusqu'à 25 mm »
     pour la quantité) — jamais lue dans le code jugé. Il exige, colonne par
     colonne :
       (a) aucun morceau (entre deux espaces ordinaires) plus large que sa
           case, à marge NULLE : sinon il déborde, ou le filet élargit la
           case et désaligne les traits ;
       (b) pas plus de lignes que la règle n'en PROMET (écrit plus bas) ;
       (c) la largeur de la page = celle que la règle DÉCIDE : aucun palier
           plus petit ne tient chacune des valeurs, et aucun n'est plus petit
           que ce qu'elle demande ;
       (e) chaque titre, en gras (Inter 700, lue dans la police), sur une
           ligne dans le premier palier de sa colonne.
   Il juge aussi chaque page « Classique » du corpus (B.15), et exige que la
   référence emploie, régime par régime, chaque palier que ses formes
   atteignent (second commit de M1 bis). Depuis le banc final de M1 bis : les
   formes portent chaque valeur par un poste, un poste offert, une option et
   une option offerte (trou b1'), et la référence voit chaque décision sur
   les deux réglages de la règle, la marge et la limite de « une ligne
   d'abord » (trous T3 et T8). */

/* LA SUBSTITUTION D'UNE FONCTION DE `GSUB` (ici `tnum`) : glyphe → glyphe,
   par ses recherches de type 1 (substitution simple), ou 7 qui en enveloppe
   une. Un autre type sous `tnum` LÈVE : ce lecteur ne saurait pas le lire, et
   une table relue à moitié ne prouverait rien. */
function substitutionsDeGsub(octets, etiquette) {
  const d = Buffer.from(octets);
  const listeF = d.readUInt16BE(6);
  const listeL = d.readUInt16BE(8);
  const recherches = new Set();
  for (let i = 0; i < d.readUInt16BE(listeF); i += 1) {
    const r = listeF + 2 + 6 * i;
    if (d.toString('latin1', r, r + 4) !== etiquette) continue;
    const f = listeF + d.readUInt16BE(r + 4);
    for (let k = 0; k < d.readUInt16BE(f + 2); k += 1) recherches.add(d.readUInt16BE(f + 4 + 2 * k));
  }
  /* La couverture, dans l'ordre de ses INDEX (format 2 : `startCoverageIndex`). */
  const couverture = (o) => {
    const format = d.readUInt16BE(o);
    const glyphes = [];
    if (format === 1) {
      for (let i = 0; i < d.readUInt16BE(o + 2); i += 1) glyphes[i] = d.readUInt16BE(o + 4 + 2 * i);
    } else if (format === 2) {
      for (let i = 0; i < d.readUInt16BE(o + 2); i += 1) {
        const r = o + 4 + 6 * i;
        const debut = d.readUInt16BE(r);
        for (let g = debut; g <= d.readUInt16BE(r + 2); g += 1) glyphes[d.readUInt16BE(r + 4) + g - debut] = g;
      }
    } else throw new Error(`GSUB : une couverture de format ${format}`);
    return glyphes;
  };
  const sub = new Map();
  for (const li of [...recherches].sort((a, b) => a - b)) {
    const lo = listeL + d.readUInt16BE(listeL + 2 + 2 * li);
    const type = d.readUInt16BE(lo);
    for (let k = 0; k < d.readUInt16BE(lo + 4); k += 1) {
      let so = lo + d.readUInt16BE(lo + 6 + 2 * k);
      let t = type;
      if (t === 7) { t = d.readUInt16BE(so + 2); so += d.readUInt32BE(so + 4); }
      if (t !== 1) throw new Error(`GSUB « ${etiquette} » : une recherche de type ${t}, que ce lecteur ne lit pas`);
      const format = d.readUInt16BE(so);
      const cov = couverture(so + d.readUInt16BE(so + 2));
      cov.forEach((g, i) => {
        if (g == null || sub.has(g)) return;
        if (format === 1) sub.set(g, (g + d.readInt16BE(so + 4)) & 0xFFFF);
        else if (format === 2) sub.set(g, d.readUInt16BE(so + 6 + 2 * i));
        else throw new Error(`GSUB : une substitution simple de format ${format}`);
      });
    }
  }
  return sub;
}
/* LES AVANCES ENTIÈRES D'UNE POLICE (2 048 unités par cadratin, exigées),
   par point de code : `sans` (le glyphe de la cmap) et `avec` (`tnum`
   appliquée). `null` pour un caractère que la police n'a pas. */
function avancesEntieres(b64) {
  const w = lireWoff2(Buffer.from(b64, 'base64'));
  const t = w.tables;
  if (!t.hmtx || t.hmtx.transformee || !t.hhea || !t.head || !t.cmap || !t.GSUB) {
    throw new Error('la police n’a pas de hmtx lisible, ou pas de cmap, de hhea, de head ou de GSUB');
  }
  const parEm = t.head.octets.readUInt16BE(18);
  if (parEm !== 2048) throw new Error(`une police à ${parEm} unités par cadratin (2 048 attendues)`);
  const nb = t.hhea.octets.readUInt16BE(34);
  const glyphes = glyphesDeLaCmap(t.cmap.octets);
  const tnum = substitutionsDeGsub(t.GSUB.octets, 'tnum');
  const hmtx = (g) => t.hmtx.octets.readUInt16BE(4 * Math.min(g, nb - 1));
  return {
    tnum,
    sans: (cp) => { const g = glyphes.get(cp); return g == null ? null : hmtx(g); },
    avec: (cp) => { const g = glyphes.get(cp); return g == null ? null : hmtx(tnum.get(g) ?? g); },
  };
}
/* LE MODÈLE DE WEBKIT (le moteur de l'iPhone), mesuré sous WebKit 26.6 par
   la critique de M1 bis (C1) : `tnum` s'applique à chaque glyphe d'une case,
   SAUF à l'espace et à l'insécable, que WebKit dessine à la largeur d'espace
   de la police (576 ; Chromium : 550). */
const ESPACES_SANS_TNUM = Object.freeze([0x20, 0xa0]);
const avanceDeLaCase = (av) => (cp) => (ESPACES_SANS_TNUM.includes(cp) ? av.sans(cp) : av.avec(cp));

/* LA RÈGLE DÉCIDÉE, ÉCRITE ICI (M1 bis, recommandation §2.1 et ses trois
   corrections) : la marge, 3 vingtièmes de mm (0,15 mm) ; « une ligne
   d'abord », mais la quantité seulement jusqu'à 25 mm ; à défaut deux
   lignes ; à défaut chaque morceau ; à défaut le dernier palier. Tenir, à
   8,5 pt : u × 8,5 × 25,4 / (72 × 2 048) ≤ l − m / 20, soit, en entiers
   (sans réduire la fraction : une écriture À PART de celle du gabarit),
   u × 4 318 ≤ (20 l − m) × 147 456. */
const MARGE_DECIDEE = 3;
const UNE_LIGNE_JUSQUA_DECIDEE = Object.freeze({ quantite: 25 });
/* LES DÉCISIONS SANS EFFET (C.11.8, « la référence voit chaque décision ») :
   les autres valeurs des réglages qui ne changent aucune page des formes,
   donc aucune page possible. Écrites en toutes lettres, tenues dans les
   deux sens. */
const DECISIONS_SANS_EFFET = Object.freeze([
  'marge 2',
  'prix une ligne jusqu’à 19', 'prix une ligne jusqu’à 22', 'prix une ligne jusqu’à 24', 'prix une ligne jusqu’à 26',
  'total une ligne jusqu’à 19', 'total une ligne jusqu’à 22', 'total une ligne jusqu’à 24', 'total une ligne jusqu’à 26',
  'total une ligne jusqu’à 30',
]);
const tientO = (u, l, m) => u !== null && u * 4318 <= (20 * l - m) * 147456;
function unitesO(texte, av) {
  let u = 0;
  for (const c of texte) {
    const a = av(c.codePointAt(0));
    if (a == null) return null;
    u += a;
  }
  return u;
}
/* Les lignes d'un texte dans `l` mm, à la marge `m`, coupé à ses espaces
   ORDINAIRES (l'insécable lie), la première coupure qui tient ; `null` si
   un morceau ne tient pas. */
function lignesO(texte, l, m, av) {
  let n = 0;
  let ligne = null;
  const espace = av(0x20);
  for (const morceau of texte.split(' ')) {
    const u = unitesO(morceau, av);
    if (!tientO(u, l, m)) return null;
    if (ligne !== null && tientO(ligne + espace + u, l, m)) ligne += espace + u;
    else { n += 1; ligne = u; }
  }
  return n;
}
/* La règle se lit dans `regle` (`{ marge, uneLigneJusqua }`), par défaut
   celle DÉCIDÉE : une AUTRE règle (une autre marge, une autre limite de
   « une ligne d'abord ») sert à juger ce qu'une décision changerait
   (C.11.8, « la référence voit chaque décision », plus bas). */
const REGLE_DECIDEE = Object.freeze({ marge: MARGE_DECIDEE, uneLigneJusqua: UNE_LIGNE_JUSQUA_DECIDEE });
function palierO(texte, colonne, av, regle = REGLE_DECIDEE) {
  const paliers = PALIERS_DECIDES[colonne];
  const limite = regle.uneLigneJusqua[colonne] ?? paliers[paliers.length - 1];
  const n = (l) => lignesO(texte, l, regle.marge, av);
  return paliers.find((l) => l <= limite && n(l) !== null && n(l) <= 1)
    ?? paliers.find((l) => n(l) !== null && n(l) <= 2)
    ?? paliers.find((l) => n(l) !== null)
    ?? paliers[paliers.length - 1];
}
/* CE QUE LA RÈGLE PROMET, en lignes : une seule, sauf la quantité en mètres
   linéaires (« 125,75 m / linéaires ») et le total d'une option (« X € HT,
   soit / Y € TTC »), deux — trois dès un million d'euros HT (sept chiffres
   avant la virgule). */
const PROMESSE = (colonne, valeur, option) => {
  if (colonne === 'quantite') return valeur.includes(' ') ? 2 : 1;
  if (colonne === 'total' && option) return (valeur.split(',')[0].match(/\d/g) || []).length >= 7 ? 3 : 2;
  return 1;
};
/* Les sélecteurs d'une colonne : sa case, et son titre. */
const SELECTEURS_DES_COLONNES = Object.freeze({
  quantite: ['.col-quantite', '.entete-quantite'], prix: ['.col-prix', '.entete-prix'], tva: ['.col-tva', '.entete-tva'],
  total: ['.ligne-montant', '.entete-montant'],
});
const COLONNES_DE_CLASSIQUE = Object.freeze(['quantite', 'prix', 'tva', 'total']);
/* LA FEUILLE D'UNE PAGE : l'unique `<style>` (C.10 exige qu'il n'y en ait
   qu'une). */
function feuilleDUnePage(html) {
  const { racine } = lireHtml(html);
  const f = [];
  parcourir(racine, (n) => { if (n.nom === 'style') f.push(n); });
  return f.length === 1 ? f[0].css : null;
}
/* LES LARGEURS D'UNE PAGE « Classique », lues dans sa feuille : chaque case
   et son titre, en mm entiers, et ÉGAUX. */
function largeursDeLaPage(html) {
  const fautes = [];
  const css = feuilleDUnePage(html);
  if (css == null) return { fautes: ['pas exactement une <style>'], largeurs: null };
  const { regles } = reglesParAccolades(css);
  const largeurs = {};
  for (const k of COLONNES_DE_CLASSIQUE) {
    const vus = SELECTEURS_DES_COLONNES[k].map((s) => {
      const r = regles.filter((x) => x.selecteur === s);
      const m = r.length === 1 ? /^(\d+)mm$/.exec(r[0].declarations.width || '') : null;
      if (!m) fautes.push(`${s} : ${r.length} règle(s), largeur « ${r.length ? r[0].declarations.width : '—'} » (en mm entiers attendue)`);
      return m ? Number(m[1]) : null;
    });
    if (vus[0] !== vus[1]) fautes.push(`${k} : la case à ${vus[0]} mm, son titre à ${vus[1]} mm`);
    largeurs[k] = vus[0];
  }
  return { fautes, largeurs };
}
/* LES VALEURS DES COLONNES D'UN DOCUMENT : le détail et les options. */
function valeursDesColonnes(d) {
  const v = { quantite: [], prix: [], tva: [], total: [] };
  const lignes = [...d.decompte.filter((b) => b.genre === 'ligne').map((l) => ({ l, option: false })),
    ...((d.options && d.options.lignes) || []).map((l) => ({ l, option: true }))];
  for (const { l, option } of lignes) {
    const c = l.cases || {};
    if (c.quantite != null) v.quantite.push({ valeur: c.quantite, option });
    if (c.prixUnitaire != null) v.prix.push({ valeur: c.prixUnitaire, option });
    if (c.tva != null) v.tva.push({ valeur: c.tva, option });
    if (l.total != null) v.total.push({ valeur: l.total, option });
  }
  return v;
}
/* UNE PAGE « Classique », JUGÉE par l'oracle : → les fautes (a), (b), (c). */
function jugerLesColonnes(html, d, av) {
  const { fautes, largeurs } = largeursDeLaPage(html);
  if (!largeurs) return fautes;
  const valeurs = valeursDesColonnes(d);
  const montrer = (t) => `« ${t.replace(/\s/g, '·')} »`;
  for (const k of COLONNES_DE_CLASSIQUE) {
    const L = largeurs[k];
    if (L == null) continue;
    if (!PALIERS_DECIDES[k].includes(L)) fautes.push(`${k} : ${L} mm, hors des paliers décidés`);
    let attendu = PALIERS_DECIDES[k][0];
    for (const { valeur, option } of valeurs[k]) {
      attendu = Math.max(attendu, palierO(valeur, k, av));
      const n = lignesO(valeur, L, 0, av);
      if (n === null) fautes.push(`(a) ${k} ${montrer(valeur)} : un morceau plus large que sa case de ${L} mm`);
      else if (n > PROMESSE(k, valeur, option)) fautes.push(`(b) ${k} ${montrer(valeur)} : ${n} lignes dans ${L} mm (promis ${PROMESSE(k, valeur, option)})`);
    }
    if (L > attendu) fautes.push(`(c) ${k} : ${L} mm, alors que ${attendu} mm tient chacune de ses valeurs`);
    if (L < attendu) fautes.push(`(c) ${k} : ${L} mm, alors que la règle décidée demande ${attendu} mm`);
  }
  return fautes;
}
/* LES FORMES, ENGENDRÉES PAR LA COMPOSITION : des lignes de devis aux
   BORNES DE LA BASE (lues dans `supabase/schema.sql` : une quantité de 1 à
   99 999 999 millièmes, un prix et un total de ligne jusqu'à
   9 999 999 999 centimes, le TTC des options du devis aussi — d'où aucune
   option dont le TTC dépasserait), passées par l'instantané et
   `documentDuDevis`. Une page par forme : la colonne visée porte la forme,
   les autres des valeurs de leur premier palier. */
const PLAFOND_DE_LA_BASE = 9999999999;
const NEUFS = (k) => 10 ** k - 1;
function lesFormesDeLOracle() {
  const formes = [];
  for (const regime of ['reel', 'franchise']) {
    const taux = regime === 'reel' ? 2000 : 0;
    const poste = (o = {}) => ({ designation: 'Forme', quantite_milliemes: 1000, unite: 'u', prix_unitaire_centimes: 100,
      taux_tva_centiemes: taux, total_centimes: 100, ...o });
    const option = (o = {}) => ({ ...poste(o), type: 'option' });
    /* `vide` : la forme qui laisse SA colonne vide (une ligne sans taux, au
       réel) — la largeur y est le premier palier, et la colonne DOIT être vide. */
    /* `horsBase` : une forme que la base ne peut pas produire — un poste ou
       une option sans unité ou sans taux (`devis_ligne_forme_check`).
       L'oracle la juge quand même, par prudence ; « la référence voit
       chaque décision » (plus bas) ne la compte pas : aucune page réelle
       ne la porte. */
    const ajouter = (colonne, lignes, quoi, vide = false, prixNul = false) => formes.push({
      regime, colonne, lignes, quoi, vide, prixNul, horsBase: lignes.some((l) => l.unite == null || l.taux_tva_centiemes == null),
    });
    /* LES PORTEURS (banc final de M1 bis, trou b1') : une valeur de
       quantité, de prix ou de TVA est portée, chacune sur SA page, par un
       poste, un poste OFFERT, une option et une option OFFERTE. La
       composition garde la quantité, le prix et le taux d'une ligne offerte
       (seul son total dit « Offert ») : une largeur qui ignorerait un de ces
       genres de ligne serait trop étroite pour lui — une dépose offerte à
       1 250,00 € HT laissait la colonne Prix à 19 mm (MESURÉ), et aucune
       forme ne portait un prix non nul offert. Une option se pose après un
       poste aux valeurs de leur premier palier (le poste d'une forme `vide`
       laisse vide, lui aussi, la colonne de la forme). Un prix nul n'existe
       qu'offert (`devis_ligne_offert_check`) : par les deux porteurs offerts
       seulement. C.11.8 exige, plus bas, que chaque valeur soit vue par
       chacun de ses porteurs.
       TROIS PORTEURS DE PLUS (relecture de M1 bis, CONTROLES-1 et
       CONTROLES-2, fermés avant M2) : une ligne À PRÉCISIONS — un poste
       « fourniture non comprise · réparation urgente », une option
       « fourniture non comprise » (la base refuse l'urgence sur une
       option, `devis_ligne_urgence_check`) —, et un poste RANGÉ APRÈS une
       zone et une pièce. Sans eux, une règle qui saute les postes à
       précisions passait TOUT, et une règle qui ne lit que les lignes
       d'avant la première zone n'était vue que par Ec (H.6) — plus rien
       une fois Ec recopiée (MESURÉ). Leurs traits se décalaient jusqu'à
       12 mm, sans rien faire déborder : le filet élargit la case. */
    const offerte = (o) => ({ ...o, offert: true, total_centimes: 0 });
    const AVEC_PRECISIONS = Object.freeze({ fourniture_non_comprise: true, urgence: true });
    const PORTEURS = [
      ['poste', (o) => [poste(o)], false],
      ['poste offert', (o) => [poste(offerte(o))], true],
      ['option', (o, vide) => [poste(vide ? o : {}), option(o)], false],
      ['option offerte', (o, vide) => [poste(vide ? o : {}), option(offerte(o))], true],
      ['poste à précisions', (o) => [poste({ ...o, ...AVEC_PRECISIONS })], false],
      ['option à précisions', (o, vide) => [poste(vide ? o : {}), option({ ...o, fourniture_non_comprise: true })], false],
      ['poste après une zone et une pièce', (o, vide) => [poste(vide ? o : {}), ZONE, PIECE, poste(o)], false],
    ];
    const porter = (colonne, o, quoi, { vide = false, prixNul = false } = {}) => PORTEURS
      .filter(([, , offerts]) => offerts || !prixNul)
      .forEach(([nom, lignes]) => ajouter(colonne, lignes(o, vide), `${quoi}, ${nom}`, vide, prixNul));
    for (const unite of [...Object.keys(UNITES_IMPRIMEES), null]) {
      for (let e = 1; e <= 5; e += 1) {
        for (let dd = 0; dd <= 3; dd += 1) {
          for (const entier of (e === 1 ? [1, 9] : [NEUFS(e)])) {
            const q = entier * 1000 + (dd === 0 ? 0 : NEUFS(dd) * 10 ** (3 - dd));
            porter('quantite', { quantite_milliemes: q, unite }, `quantité ${q} ${unite}`);
          }
        }
      }
    }
    for (let k = 1; k <= 8; k += 1) porter('prix', { prix_unitaire_centimes: NEUFS(k) * 100 + 99 }, `prix à ${k} chiffres`);
    porter('prix', { prix_unitaire_centimes: 0 }, 'prix nul', { prixNul: true });
    /* LE TOTAL a aussi ses porteurs : un poste, un poste à précisions, un
       poste rangé après une zone et une pièce ; le total d'une option, par
       une option et une option à précisions (un total offert dit
       « Offert », et n'en a pas d'autre). Sans eux, une colonne Total qui
       sauterait les postes à précisions, ou ne lirait que les lignes
       d'avant la première zone, passait l'oracle (MESURÉ, étape 0 de M2). */
    for (let k = 1; k <= 8; k += 1) {
      const t = NEUFS(k) * 100 + 99;
      ajouter('total', [poste({ total_centimes: t })], `total à ${k} chiffres`);
      ajouter('total', [poste({ total_centimes: t, ...AVEC_PRECISIONS })], `total à ${k} chiffres, poste à précisions`);
      ajouter('total', [poste(), ZONE, PIECE, poste({ total_centimes: t })], `total à ${k} chiffres, poste après une zone et une pièce`);
    }
    ajouter('total', [poste({ offert: true, total_centimes: 0 })], 'total offert');
    const taux0 = regime === 'reel' ? [2000, 550, 1000, 0, null] : [0];
    for (let k = 1; k <= 8; k += 1) {
      for (const ht of [10 ** (k - 1) * 100, NEUFS(k) * 100 + 99]) {
        for (const t of taux0) {
          const tva = t == null ? 0 : tvaDe(ht, t);
          if (tva == null || ht + tva > PLAFOND_DE_LA_BASE) continue;
          ajouter('total', [poste(), option({ total_centimes: ht, taux_tva_centiemes: t })], `option ${ht} c à ${t} c. de point`);
          ajouter('total', [poste(), option({ total_centimes: ht, taux_tva_centiemes: t, fourniture_non_comprise: true })],
            `option ${ht} c à ${t} c. de point, à précisions`);
        }
      }
    }
    ajouter('total', [poste(), option({ offert: true, total_centimes: 0 })], 'option offerte');
    if (regime === 'reel') {
      for (const t of [...TOUT_DEVIS.TAUX_TVA, null]) porter('tva', { taux_tva_centiemes: t }, `taux ${t}`, { vide: t === null });
    }
  }
  return formes;
}
/* Une forme → son document et sa page « Classique ». */
function pageDeLaForme(f) {
  const c = cas(`oracle ${f.quoi}`, {
    emetteur: f.regime === 'franchise' ? { ...EM, regime_tva: 'franchise' } : EM,
    lignes: f.lignes,
    tva: [tvaBrute(f.regime === 'franchise' ? 0 : 2000, 100, f.regime === 'franchise' ? 0 : 20)],
  });
  const r = resultat(c);
  if (!r.document) return { refus: r.leve || r.documentLeve || JSON.stringify(r.refus).slice(0, 200) };
  return { document: r.document, html: devisHtml(r.document, POLICES_ESSAI, 'classique') };
}

section('C.11.8 et C.11.9 Les colonnes de « Classique », ajustées au devis (M1 bis) : la table = la police, et l’oracle des formes');
await sousGarde('C.11.8', async () => {
  const debut = Date.now();
  const P = await chargerPolices();
  const av400 = avancesEntieres(P.POLICES_DEVIS.inter400);
  const av700 = avancesEntieres(P.POLICES_DEVIS.inter700);
  const avCase = avanceDeLaCase(av400);

  /* .9 LA TABLE = LA POLICE. */
  const octets400 = Buffer.from(P.POLICES_DEVIS.inter400, 'base64');
  verifier('C.11.9 la police d’où viennent les avances est nommée : Inter 400, l’empreinte SHA-256 de son WOFF2 = celle de la police '
    + 'embarquée (EMPREINTES_POLICES.inter400) = celle de ses octets',
  REGLE_DES_COLONNES.police.cle === 'inter400' && REGLE_DES_COLONNES.police.sha256 === P.EMPREINTES_POLICES.inter400
    && sha256(octets400) === REGLE_DES_COLONNES.police.sha256 && REGLE_DES_COLONNES.avances === AVANCES,
  `${REGLE_DES_COLONNES.police.cle} ${REGLE_DES_COLONNES.police.sha256} | police ${P.EMPREINTES_POLICES.inter400}`);
  const ecartsTable = [];
  for (const [cle, a] of Object.entries(AVANCES)) {
    const cp = parseInt(cle, 16);
    if (!/^[0-9a-f]+$/.test(cle) || cp.toString(16) !== cle) { ecartsTable.push(`clé « ${cle} » mal écrite`); continue; }
    const lu = avCase(cp);
    if (lu == null || a !== lu) ecartsTable.push(`U+${cle.padStart(4, '0')} : la table ${a}, la police ${lu}`);
  }
  verifier(`C.11.9 les ${Object.keys(AVANCES).length} avances de la table = la police, caractère par caractère (hmtx après tnum ; l’espace `
    + `et l’insécable sans tnum : ${av400.sans(0x20)} et ${av400.sans(0xa0)}, Chromium ${av400.avec(0x20)})`,
  ecartsTable.length === 0 && Object.keys(AVANCES).length > 30 && av400.sans(0x20) === 576 && av400.avec(0x20) === 550 && av400.tnum.size > 20,
  ecartsTable.slice(0, 6).join(' | '));

  /* .8 LES FORMES, et leurs pages. */
  const formes = lesFormesDeLOracle();
  const refus = [];
  const pages = [];
  for (const f of formes) {
    const x = pageDeLaForme(f);
    if (x.refus) refus.push(`${f.regime} ${f.quoi} : ${x.refus}`);
    else pages.push({ f, ...x });
  }
  /* Ce que les formes portent, réellement, dans LEUR colonne : la forme est
     là, et la colonne visée la porte (sinon la page n'éprouve rien). */
  const formesVues = { quantite: new Set(), prix: new Set(), tva: new Set(), total: new Set() };
  const aveugles = [];
  for (const x of pages) {
    const v = valeursDesColonnes(x.document);
    Object.entries(v).forEach(([k, liste]) => liste.forEach((y) => formesVues[k].add(`${x.f.regime}|${y.option ? 'o' : ''}|${y.valeur}`)));
    if (!v[x.f.colonne].length !== x.f.vide) aveugles.push(`${x.f.regime} ${x.f.quoi}${x.f.vide ? ' (devait laisser sa colonne vide)' : ''}`);
  }
  verifier(`C.11.8 les ${formes.length} lignes de l’oracle se composent toutes (aucun refus), et chacune porte une valeur dans sa colonne (sauf la ligne sans taux, qui la laisse vide)`,
    refus.length === 0 && aveugles.length === 0 && formes.length > 400, [...refus, ...aveugles].slice(0, 5).join(' | '));
  const parColonne = Object.fromEntries(Object.entries(formesVues).map(([k, s]) => [k, s.size]));
  /* LES PORTEURS VUS (trou b1') : chaque valeur de quantité, de prix et de
     TVA que les formes portent l'est, dans les DOCUMENTS (une option est
     dans `options`, une ligne offerte dit « Offert » à son total), par un
     poste, un poste offert, une option et une option offerte — un prix nul,
     par les deux porteurs offerts, et par eux seuls. Sans eux, une largeur
     qui ignorerait les lignes offertes ou les options passerait l'oracle.
     Et (CONTROLES-1 et CONTROLES-2 de M1 bis, fermés à l'étape 0 de M2) par
     un poste À PRÉCISIONS, une option à précisions et un poste RANGÉ APRÈS
     une zone et une pièce, lus dans le document — les précisions dans les
     cases de la ligne, le rang par les blocs « zone » et « pièce » qui la
     précèdent dans le détail ; et chaque TOTAL autre qu'« Offert » par un
     poste, un poste à précisions et un poste après une zone et une pièce
     (celui d'une option, par une option et une option à précisions).
     Retirer un de ces porteurs des formes rougit ici. */
  const TOUS_LES_PORTEURS = ['option', 'option offerte', 'option à précisions', 'poste', 'poste offert', 'poste à précisions',
    'poste après une zone et une pièce'];
  const PORTEURS_DU_TOTAL = { poste: ['poste', 'poste à précisions', 'poste après une zone et une pièce'], option: ['option', 'option à précisions'] };
  const porteursVus = new Map();
  const totauxVus = new Map();
  const prixNuls = new Set();
  for (const x of pages) {
    const lignesDuDocument = [];
    let apresZone = false;
    let apresPiece = false;
    for (const b of x.document.decompte) {
      if (b.genre === 'zone') apresZone = true;
      else if (b.genre === 'piece') apresPiece = true;
      else if (b.genre === 'ligne') lignesDuDocument.push({ l: b, option: false, rangee: apresZone && apresPiece });
    }
    ((x.document.options && x.document.options.lignes) || []).forEach((l) => lignesDuDocument.push({ l, option: true, rangee: false }));
    for (const { l, option, rangee } of lignesDuDocument) {
      const genre = option ? 'option' : 'poste';
      const suite = `${l.cases && l.cases.precisions != null ? ' à précisions' : ''}${rangee ? ' après une zone et une pièce' : ''}`;
      const porteur = `${genre}${l.total === 'Offert' ? (option ? ' offerte' : ' offert') : ''}${suite}`;
      for (const [k, v] of [['quantite', l.cases && l.cases.quantite], ['prix', l.cases && l.cases.prixUnitaire], ['tva', l.cases && l.cases.tva]]) {
        if (v == null) continue;
        const cle = `${x.f.regime}|${k}|${v}`;
        if (!porteursVus.has(cle)) porteursVus.set(cle, new Set());
        porteursVus.get(cle).add(porteur);
        if (x.f.prixNul && k === 'prix' && x.f.colonne === 'prix' && l.total === 'Offert') prixNuls.add(cle);
      }
      if (l.total != null && l.total !== 'Offert') {
        const cle = `${x.f.regime}|${genre}|${l.total}`;
        if (!totauxVus.has(cle)) totauxVus.set(cle, new Set());
        totauxVus.get(cle).add(`${genre}${suite}`);
      }
    }
  }
  const trie = (t) => [...t].sort();
  const malPortees = [...porteursVus].filter(([cle, s]) => !egal(trie(s),
    trie(prixNuls.has(cle) ? ['option offerte', 'poste offert'] : TOUS_LES_PORTEURS)))
    .map(([cle, s]) => `${cle.replace(/\s/g, '·')} : ${trie(s).join(', ')}`);
  verifier(`C.11.8 chacune des ${porteursVus.size} valeurs de quantité, de prix et de TVA des formes est portée par un poste, un poste `
    + `offert, une option, une option offerte, un poste à précisions, une option à précisions et un poste rangé après une zone et une `
    + `pièce (les ${prixNuls.size} prix nuls, par les deux porteurs offerts seulement)`,
  malPortees.length === 0 && prixNuls.size === 2 && porteursVus.size > 200, malPortees.slice(0, 5).join(' | '));
  const totauxMalPortes = [...totauxVus].filter(([cle, s]) => !egal(trie(s), trie(PORTEURS_DU_TOTAL[cle.split('|')[1]])))
    .map(([cle, s]) => `${cle.replace(/\s/g, '·')} : ${trie(s).join(', ')}`);
  const totauxDOption = [...totauxVus.keys()].filter((c) => c.split('|')[1] === 'option').length;
  verifier(`C.11.8 chacun des ${totauxVus.size} totaux des formes (autres qu’« Offert ») est porté par un poste, un poste à précisions et `
    + `un poste rangé après une zone et une pièce — les ${totauxDOption} totaux d’option, par une option et une option à précisions`,
  totauxMalPortes.length === 0 && totauxVus.size > 100 && totauxDOption > 50, totauxMalPortes.slice(0, 5).join(' | '));
  /* La table couvre EXACTEMENT les caractères des formes (et les dix
     chiffres, que les formes « 9…9 » ne montrent pas tous) : une unité
     nouvelle (« kg ») ajoute des caractères, qui doivent y entrer, lus dans
     la police. */
  const caracteres = new Set('0123456789');
  Object.values(formesVues).forEach((s) => s.forEach((x) => [...x.split('|')[2]].forEach((c) => caracteres.add(c))));
  const cles = new Set([...caracteres].map((c) => c.codePointAt(0).toString(16)));
  const manquent = [...cles].filter((k) => !(k in AVANCES));
  const enTrop = Object.keys(AVANCES).filter((k) => !cles.has(k));
  verifier(`C.11.9 la table couvre EXACTEMENT les ${cles.size} caractères des formes (et les dix chiffres) : ni un de moins, ni un de trop`,
    manquent.length === 0 && enTrop.length === 0, `manquent : ${manquent.join(', ') || '—'} | en trop : ${enTrop.join(', ') || '—'}`);

  /* La règle du gabarit, ses données = celles décidées ICI. */
  verifier('C.11.8 les paliers du gabarit (PALIERS_CLASSIQUE) = ceux décidés, écrits dans ce contrôle ; croissants ; la marge = 3 '
    + 'vingtièmes de mm ; « une ligne d’abord » jusqu’à 25 mm pour la quantité, sans limite pour les autres ; la fraction = 8,5 pt',
  egal(PALIERS_CLASSIQUE, PALIERS_DECIDES) && REGLE_DES_COLONNES.paliers === PALIERS_CLASSIQUE
    && Object.values(PALIERS_DECIDES).every((p) => p.every((x, i) => Number.isInteger(x) && (i === 0 || x > p[i - 1])))
    && REGLE_DES_COLONNES.margeVingtiemesDeMm === MARGE_DECIDEE
    && egal(REGLE_DES_COLONNES.uneLigneJusqua, { quantite: 25, prix: 30, tva: 14, total: 34 })
    && REGLE_DES_COLONNES.fraction.unites * 147456 === REGLE_DES_COLONNES.fraction.vingtiemesDeMm * 4318
    && REGLE_DES_COLONNES.taillePt === '8.5',
  JSON.stringify({ paliers: PALIERS_CLASSIQUE, marge: REGLE_DES_COLONNES.margeVingtiemesDeMm, une: REGLE_DES_COLONNES.uneLigneJusqua }));

  /* (a) (b) (c) sur chaque page de l'oracle, puis sur chaque page
     « Classique » du corpus. */
  const fautes = [];
  for (const x of pages) jugerLesColonnes(x.html, x.document, avCase).forEach((f) => fautes.push(`${x.f.regime} ${x.f.quoi} : ${f}`));
  verifier(`C.11.8 l’oracle, sur les ${pages.length} pages de ses formes (quantité ${parColonne.quantite}, prix ${parColonne.prix}, `
    + `TVA ${parColonne.tva}, total ${parColonne.total} valeurs distinctes, au réel et en franchise) : (a) aucun morceau plus large que sa `
    + 'case, à marge nulle ; (b) pas plus de lignes que promis ; (c) la largeur = celle que la règle décide',
  fautes.length === 0 && pages.length > 400, `${fautes.length} faute(s) : ${fautes.slice(0, 6).join(' | ')}`);
  const fautesCorpus = [];
  let jugees = 0;
  for (const x of PAGES.filter((y) => y.presentation === 'classique' && y.html)) {
    jugees += 1;
    jugerLesColonnes(x.html, x.d, avCase).forEach((f) => fautesCorpus.push(`${x.nom} : ${f}`));
  }
  verifier(`C.11.8 l’oracle, sur les ${jugees} pages « Classique » du corpus : (a), (b), (c)`,
    fautesCorpus.length === 0 && jugees === DOCUMENTS_DES_PAGES.length, fautesCorpus.slice(0, 6).join(' | '));

  /* LES PALIERS ATTEINTS, RÉGIME PAR RÉGIME (M1 bis, second commit,
     critique K1). Les formes de l'oracle couvrent toutes les valeurs qu'une
     case peut porter : le palier que la règle DÉCIDÉE (`palierO`, écrite
     ici) donne à chacune dit quels paliers une page peut employer. Au réel :
     tous. En franchise : tous, sauf PALIERS_HORS_DE_LA_FRANCHISE — et aucun
     de ceux-là (une liste qui mentirait rougit, dans les deux sens). Puis la
     RÉFÉRENCE (les pages « Classique » des cas que son fichier nomme) doit
     employer, régime par régime, chaque palier que les formes atteignent,
     par une colonne qui porte une valeur : retirer un palier — dans le
     gabarit ET dans ce contrôle — change alors au moins une page de la
     référence, et C.11 a le voit. */
  const PAR_REGIME = ['reel', 'franchise'];
  const vide = () => Object.fromEntries(COLONNES_DE_CLASSIQUE.map((k) => [k, new Set()]));
  const atteints = { reel: vide(), franchise: vide() };
  for (const x of pages) {
    Object.entries(valeursDesColonnes(x.document)).forEach(([k, liste]) => liste
      .forEach(({ valeur }) => atteints[x.f.regime][k].add(palierO(valeur, k, avCase))));
  }
  const attenduEn = (regime, k) => (regime === 'franchise' && k === 'tva' ? []
    : PALIERS_DECIDES[k].filter((l) => !(regime === 'franchise' && (PALIERS_HORS_DE_LA_FRANCHISE[k] || []).includes(l))));
  const ecartsAtteints = PAR_REGIME.flatMap((r) => COLONNES_DE_CLASSIQUE
    .filter((k) => !egal([...atteints[r][k]].sort((a, b) => a - b), attenduEn(r, k)))
    .map((k) => `${r} ${k} : les formes atteignent ${[...atteints[r][k]].sort((a, b) => a - b).join('·') || '—'}, attendu `
      + `${attenduEn(r, k).join('·') || '—'}`));
  verifier('C.11.8 les formes de l’oracle atteignent, au réel, chaque palier décidé de chaque colonne ; en franchise, chaque palier de '
    + 'la quantité, du prix et du total sauf PALIERS_HORS_DE_LA_FRANCHISE (prix 30, total 30 et 34), et aucun de ceux-là',
  ecartsAtteints.length === 0 && egal(PALIERS_HORS_DE_LA_FRANCHISE, { prix: [30], total: [30, 34] }), ecartsAtteints.join(' | '));
  let nomsReference = null;
  try {
    const casDuFichier = JSON.parse(lire(FICHIER_REFERENCE)).cas;
    if (casDuFichier && typeof casDuFichier === 'object') nomsReference = new Set(Object.keys(casDuFichier));
  } catch { nomsReference = null; }
  const employes = { reel: vide(), franchise: vide() };
  let pagesReference = 0;
  for (const x of PAGES.filter((y) => y.presentation === 'classique' && y.html)) {
    if (!nomsReference || !nomsReference.has(x.nom.replace(/ \[classique\]$/, ''))) continue;
    pagesReference += 1;
    const regime = x.i && x.i.emetteur ? x.i.emetteur.regime_tva : null;
    if (!PAR_REGIME.includes(regime)) continue;
    const { largeurs } = largeursDeLaPage(x.html);
    if (!largeurs) continue;
    Object.entries(valeursDesColonnes(x.d)).forEach(([k, liste]) => { if (liste.length) employes[regime][k].add(largeurs[k]); });
  }
  const nonEmployes = PAR_REGIME.flatMap((r) => COLONNES_DE_CLASSIQUE
    .flatMap((k) => [...atteints[r][k]].sort((a, b) => a - b).filter((l) => !employes[r][k].has(l)).map((l) => `${r} ${k} ${l} mm`)));
  const nbAtteints = PAR_REGIME.reduce((n, r) => n + COLONNES_DE_CLASSIQUE.reduce((m, k) => m + atteints[r][k].size, 0), 0);
  verifier(`C.11.8 la référence emploie, régime par régime, chacun des ${nbAtteints} paliers que les formes atteignent (au réel et en `
    + `franchise), par une colonne qui porte une valeur, sur ses ${pagesReference} pages « Classique » : retirer un palier, dans le `
    + 'gabarit ET dans ce contrôle, change au moins une page de la référence',
  nomsReference !== null && nonEmployes.length === 0 && nbAtteints > 20 && pagesReference === NB_DOCUMENTS_SANS_CHEMIN_DE_LOGO,
  nomsReference === null ? 'la référence ne se lit pas' : `jamais employés par la référence : ${nonEmployes.join(' | ') || '—'}`);

  /* LA RÉFÉRENCE VOIT CHAQUE DÉCISION SUR LA RÈGLE (banc final de M1 bis,
     trous T3 et T8). La règle a, en plus de ses paliers, deux RÉGLAGES : la
     marge, et la limite de « une ligne d'abord ». Joués comme des décisions
     — retirer la marge, ou retirer la limite de la quantité, dans le
     gabarit ET dans ce contrôle, VERSION_GABARIT montée, B.15 refigée —,
     ils passaient tout : aucune page de la référence ne changeait, alors
     que « 9 999,99 u » passait de 20 à 16 mm (une sécurité pour l'iPhone
     que plus rien ne gardait) et « 125,75 m linéaires » de 16 à 29 mm. Ici,
     pour chaque AUTRE valeur de chaque réglage — une marge de 0 à 20
     vingtièmes de mm (1 mm), la limite de chaque colonne à chacun de ses
     autres paliers —, la règle écrite ICI (`palierO`, avec cette autre
     règle) calcule les largeurs de chaque page des formes et de chaque page
     « Classique » de la référence. Une autre valeur qui changerait une page
     des formes doit changer au moins une page de la référence : la décision
     se voit alors dans C.11 a, et n'entre que par la constante remise à
     null dans le diff. Celles qui ne changent AUCUNE page des formes (donc
     aucune page possible) sont écrites en toutes lettres
     (DECISIONS_SANS_EFFET) et tenues dans les deux sens : des formes qui
     perdraient une valeur ne le feraient pas en silence. */
  const largeursSelon = (d, regle, memo) => {
    const v = valeursDesColonnes(d);
    return COLONNES_DE_CLASSIQUE.map((k) => v[k].reduce((m, { valeur }) => {
      const cle = `${k}|${valeur}`;
      if (!memo.has(cle)) memo.set(cle, palierO(valeur, k, avCase, regle));
      return Math.max(m, memo.get(cle));
    }, PALIERS_DECIDES[k][0])).join('·');
  };
  const AUTRES_REGLES = [
    ...Array.from({ length: 21 }, (_, m) => m).filter((m) => m !== MARGE_DECIDEE)
      .map((m) => [`marge ${m}`, { marge: m, uneLigneJusqua: UNE_LIGNE_JUSQUA_DECIDEE }]),
    ...COLONNES_DE_CLASSIQUE.flatMap((k) => {
      const p = PALIERS_DECIDES[k];
      const decidee = UNE_LIGNE_JUSQUA_DECIDEE[k] ?? p[p.length - 1];
      return p.filter((l) => l !== decidee)
        .map((l) => [`${k} une ligne jusqu’à ${l}`, { marge: MARGE_DECIDEE, uneLigneJusqua: { ...UNE_LIGNE_JUSQUA_DECIDEE, [k]: l } }]);
    }),
  ];
  /* Toutes les autres valeurs sont jugées, une fois chacune : 21 marges
     moins la décidée, et, par colonne, ses paliers moins sa limite. Sans ce
     compte, une colonne oubliée dans la liste ne serait jamais jugée. */
  const nomsDesRegles = AUTRES_REGLES.map(([nom]) => nom);
  const toutesJugees = new Set(nomsDesRegles).size === AUTRES_REGLES.length
    && nomsDesRegles.filter((n) => n.startsWith('marge ')).length === 21 - (Number.isInteger(MARGE_DECIDEE) && MARGE_DECIDEE >= 0 && MARGE_DECIDEE <= 20 ? 1 : 0)
    && COLONNES_DE_CLASSIQUE.every((k) => nomsDesRegles.filter((n) => n.startsWith(`${k} une ligne jusqu’à `)).length === PALIERS_DECIDES[k].length - 1);
  const memoDecidee = new Map();
  const pagesReferenceC = PAGES.filter((y) => y.presentation === 'classique' && y.html && nomsReference
    && nomsReference.has(y.nom.replace(/ \[classique\]$/, '')));
  const pagesDeLaBase = pages.filter((x) => !x.f.horsBase);
  const decideesFormes = pagesDeLaBase.map((x) => largeursSelon(x.document, REGLE_DECIDEE, memoDecidee));
  const decideesReference = pagesReferenceC.map((x) => largeursSelon(x.d, REGLE_DECIDEE, memoDecidee));
  const sansEffet = [];
  const invisibles = [];
  for (const [nom, regle] of AUTRES_REGLES) {
    const memo = new Map();
    const formesChangees = pagesDeLaBase.filter((x, i) => largeursSelon(x.document, regle, memo) !== decideesFormes[i]);
    const referenceChangee = pagesReferenceC.filter((x, i) => largeursSelon(x.d, regle, memo) !== decideesReference[i]);
    if (formesChangees.length === 0) sansEffet.push(nom);
    else if (referenceChangee.length === 0) invisibles.push(`${nom} (${formesChangees.length} page(s) des formes, dont « ${formesChangees[0].f.quoi} »)`);
  }
  verifier(`C.11.8 la référence voit chaque décision sur la règle : chacune des ${AUTRES_REGLES.length} autres valeurs de ses réglages (la marge `
    + 'de 0 à 20 vingtièmes de mm ; la limite de « une ligne d’abord » de chaque colonne à chacun de ses autres paliers) qui changerait une '
    + `des ${pagesDeLaBase.length} pages des formes que la base peut produire change au moins une des ${pagesReferenceC.length} pages `
    + `« Classique » de la référence ; les ${sansEffet.length} sans effet sur aucune d’elles = DECISIONS_SANS_EFFET`,
  nomsReference !== null && toutesJugees && invisibles.length === 0 && pagesReferenceC.length === NB_DOCUMENTS_SANS_CHEMIN_DE_LOGO
    && egal(sansEffet, DECISIONS_SANS_EFFET) && AUTRES_REGLES.length - sansEffet.length >= 10
    && pagesDeLaBase.length > 1000 && pagesDeLaBase.length < pages.length,
  `${toutesJugees ? '' : 'pas toutes jugées, ou deux fois ; '}invisibles : ${invisibles.join(' | ') || '—'} ; sans effet : ${sansEffet.join(', ')}`);

  /* (e) LES TITRES, en gras, sur une ligne dans le premier palier. */
  const avTitre = (cp) => av700.sans(cp);
  const intitules = new Set();
  pages.forEach((x) => [...x.document.decompte, ...((x.document.options && x.document.options.lignes) || [])]
    .forEach((l) => { if (l.intitules) Object.entries(l.intitules).forEach(([k, t]) => { if (t != null) intitules.add(`${k}|${t}`); }); }));
  const VERS_COLONNE = { quantite: 'quantite', prixUnitaire: 'prix', tva: 'tva', total: 'total' };
  const fautesE = [];
  let titres = 0;
  for (const x of intitules) {
    const [cle, t] = x.split('|');
    if (!(cle in VERS_COLONNE)) continue;
    titres += 1;
    const plancher = PALIERS_DECIDES[VERS_COLONNE[cle]][0];
    if (lignesO(t, plancher, 0, avTitre) !== 1) fautesE.push(`« ${t} » ne tient pas sur une ligne dans ${plancher} mm`);
  }
  verifier(`C.11.8 (e) les ${titres} titres des colonnes, en gras (Inter 700, lue dans la police), tiennent sur une ligne dans le premier `
    + 'palier de leur colonne', fautesE.length === 0 && titres === 4, fautesE.join(' | '));

  /* FEUILLEDE ne prend que des largeurs de ses paliers (K11). */
  const leve = (f) => { try { f(); return false; } catch { return true; } };
  const plancher = { quantite: 16, prix: 19, tva: 10, total: 19 };
  const acceptees = COLONNES_DE_CLASSIQUE.every((k) => PALIERS_DECIDES[k].every((l) => !leve(() => feuilleDe('classique', { ...plancher, [k]: l }))));
  const refusees = [
    () => feuilleDe('classique'), () => feuilleDe('classique', null), () => feuilleDe('classique', { ...plancher, quantite: 17 }),
    () => feuilleDe('classique', { ...plancher, prix: 33 }), () => feuilleDe('classique', { ...plancher, total: '19' }),
    () => feuilleDe('classique', { ...plancher, tva: 10.5 }), () => feuilleDe('classique', { quantite: 16, prix: 19, tva: 10 }),
    () => feuilleDe('classique', { ...plancher, autre: 16 }), () => feuilleDe('classique', { ...plancher, total: 40 }),
    () => feuilleDe('epure', plancher), () => feuilleDe('compact', plancher),
  ];
  const passent = refusees.map((f, i) => (leve(f) ? null : i)).filter((i) => i !== null);
  verifier('C.11.8 feuilleDe(« classique », largeurs) accepte chaque palier décidé, et LÈVE sans largeurs, ou sur une largeur hors de '
    + 'ses paliers (17, 33, 40 mm, « 19 », 10,5), une clé de moins ou de trop ; Épuré et Compact lèvent si on leur en donne',
  acceptees && passent.length === 0, `acceptées : ${acceptees} ; passent : ${passent.join(', ')}`);

  /* LA CONTRE-ÉPREUVE DE L'ORACLE (K5) : une largeur PERMISE par la carte
     mais FAUSSE pour ce document — un autre palier, ou la feuille d'un autre
     document — passe la carte, et l'oracle la VOIT. */
  const temoin = DOCUMENTS_DES_PAGES.find((x) => {
    const c = PAGES.find((y) => y.d === x.d && y.presentation === 'classique');
    return c && c.html && c.html.includes('class="col-tva"');
  });
  const pageC = PAGES.find((y) => y.d === temoin.d && y.presentation === 'classique').html;
  const pageE = PAGES.find((y) => y.d === temoin.d && y.presentation === 'epure').html;
  const lu = largeursDeLaPage(pageC).largeurs;
  const autre = (k) => PALIERS_DECIDES[k].find((l) => l !== lu[k]);
  const avec = (html, k, l) => {
    let h = html;
    for (const s of SELECTEURS_DES_COLONNES[k]) {
      const i = h.indexOf(`${s} {`);
      const j = h.indexOf('}', i);
      h = `${h.slice(0, i)}${h.slice(i, j).replace(/width: \d+mm/, `width: ${l}mm`)}${h.slice(j)}`;
    }
    return h;
  };
  const autreDocument = PAGES.find((y) => y.presentation === 'classique' && y.html && egal(largeursDeLaPage(y.html).largeurs, lu) === false
    && largeursDeLaPage(y.html).largeurs.tva === lu.tva);
  const FAUSSES = [
    ...COLONNES_DE_CLASSIQUE.map((k) => [`${k} à ${autre(k)} mm au lieu de ${lu[k]} (un autre palier)`, avec(pageC, k, autre(k))]),
    ...COLONNES_DE_CLASSIQUE.filter((k) => lu[k] !== PALIERS_DECIDES[k][PALIERS_DECIDES[k].length - 1])
      .map((k) => [`${k} au dernier palier`, avec(pageC, k, PALIERS_DECIDES[k][PALIERS_DECIDES[k].length - 1])]),
    autreDocument ? ['la feuille d’un autre document', pageC.replace(/<style>[\s\S]*<\/style>/, () => `<style>${feuilleDUnePage(autreDocument.html)}</style>`)]
      : ['la feuille d’un autre document', null],
  ];
  const cssE = feuilleDUnePage(pageE);
  const malVues = FAUSSES.filter(([, html]) => !html || jugerLaFeuille(cssE, feuilleDUnePage(html), 'classique').fautes.length !== 0
    || jugerLesColonnes(html, temoin.d, avCase).length === 0).map(([n, html]) => `${n}${html ? '' : ' (introuvable)'}`);
  verifier(`C.11.8 contre-épreuve (K5) : ${FAUSSES.length} largeurs PERMISES mais FAUSSES pour « ${temoin.nom} » (un autre palier, le `
    + 'dernier, la feuille d’un autre document) passent la carte, et l’oracle les VOIT toutes', malVues.length === 0 && FAUSSES.length >= 6,
  malVues.join(' | '));
  console.log(`  … l’oracle : ${formes.length} lignes, ${pages.length} pages, en ${Date.now() - debut} ms.`);
});

/* ================================================================== */
/*  C.12 LES MARQUEURS EN ORANGE : CEUX DE LA COMPOSITION, ET EUX SEULS (M1, TECH-4, cahier §5, §7.7) */
/* ================================================================== */

/* POURQUOI : jusqu'à M1, un paragraphe se lisait en orange dès que son
   texte commençait par « [ ». Un texte TAPÉ qui commencerait par « [ » (le
   nom d'un client, d'un sous-traitant) aurait été imprimé en orange, comme
   un « [à compléter : …] » — on l'aurait pris pour un manque. Depuis
   M1, seul un texte que la COMPOSITION a posé comme marqueur
   (`marqueursDeLaPage`) se lit en orange. Ceci le tient de trois façons :
   par le code (aucun test du premier caractère), par un oracle sur toutes
   les pages, et par des textes tapés qui commencent par « [ ». */
section('C.12 Les marqueurs en orange (M1, TECH-4) : ceux que la composition a posés, et eux seuls — jamais un texte tapé');
await sousGarde('C.12', async () => {
  /* .1 Le code, par l'arbre syntaxique de TypeScript. */
  const fichier = 'src/lib/devis-html.js';
  const sf = ts.createSourceFile(fichier, lire(fichier), ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const fautes1 = [];
  const crochet = (n) => n && (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && n.text.startsWith('[');
  const declarations = new Map();
  const visiter = (n) => {
    if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression)
      && ['startsWith', 'charAt', 'indexOf', 'at', 'slice', 'substring', 'codePointAt', 'charCodeAt'].includes(n.expression.name.text)
      && n.arguments.some(crochet)) fautes1.push(`${n.getText(sf).slice(0, 60)}`);
    if (ts.isBinaryExpression(n) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken,
      ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken].includes(n.operatorToken.kind)
      && (crochet(n.left) || crochet(n.right))) fautes1.push(`${n.getText(sf).slice(0, 60)}`);
    if (ts.isRegularExpressionLiteral(n) && /^\/\^\\\[/.test(n.text)) fautes1.push(`une expression régulière qui teste « [ » en tête : ${n.text}`);
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer
      && (ts.isArrowFunction(n.initializer) || ts.isFunctionExpression(n.initializer))) declarations.set(n.name.text, n.initializer);
    if (ts.isFunctionDeclaration(n) && n.name) declarations.set(n.name.text, n);
    ts.forEachChild(n, visiter);
  };
  visiter(sf);
  const fP = declarations.get('p');
  const troisieme = fP && fP.parameters.length === 3 && ts.isIdentifier(fP.parameters[2].name) ? fP.parameters[2].name.text : null;
  const litLeTroisieme = !!troisieme && new RegExp(`\\b${troisieme}\\.has\\(`).test(fP.body.getText(sf));
  /* Ni `rangees`, ni `ligne`, ni `titre` (ni ce qu'elles appellent pour une
     ligne : la case, la rangée des titres) ne reçoivent l'ensemble : leur
     texte ne passe jamais par `p`, et une ligne ne colore rien par son
     texte. */
  /* L'ENSEMBLE s'appelle `marqueurs` dans ce fichier : un IDENTIFIANT de ce
     nom (jamais la propriété `l.marqueurs`, les marqueurs d'une ligne). */
  const nommeLEnsemble = (racineN) => {
    let vu = false;
    const v = (n) => {
      if (ts.isIdentifier(n) && n.text === 'marqueurs' && !(n.parent && ts.isPropertyAccessExpression(n.parent) && n.parent.name === n)) vu = true;
      ts.forEachChild(n, v);
    };
    v(racineN);
    return vu;
  };
  const sansEnsemble = ['rangees', 'ligne', 'titre', 'rangeeDesIntitules', 'caseDe'].map((nom) => {
    const f = declarations.get(nom);
    if (!f) return `${nom} introuvable`;
    const params = f.parameters.map((x) => x.name.getText(sf));
    return nommeLEnsemble(f) ? `${nom} (${params.join(', ')})` : null;
  }).filter(Boolean);
  const appelsAvecLEnsemble = [];
  const visiterAppels = (n) => {
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && ['rangees', 'ligne', 'titre'].includes(n.expression.text)
      && n.arguments.some(nommeLEnsemble)) appelsAvecLEnsemble.push(n.getText(sf).slice(0, 60));
    ts.forEachChild(n, visiterAppels);
  };
  visiterAppels(sf);
  /* …ni par le `contexte` qu'on leur passe. */
  const visiterContexte = (n) => {
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.name.text === 'contexte' && n.initializer && nommeLEnsemble(n.initializer)) {
      appelsAvecLEnsemble.push(`contexte = ${n.initializer.getText(sf).slice(0, 50)}`);
    }
    ts.forEachChild(n, visiterContexte);
  };
  visiterContexte(sf);
  const letsDeModule = sf.statements.filter((s) => ts.isVariableStatement(s) && !(s.declarationList.flags & ts.NodeFlags.Const))
    .map((s) => s.getText(sf).slice(0, 50));
  verifier('C.12.1 devis-html.js : aucun test du premier caractère contre « [ » (startsWith, charAt, ===, expression régulière) ; `p` a '
    + 'trois paramètres et lit le troisième (`.has(`) ; ni rangees, ni ligne, ni titre (ni la case, ni la rangée des titres) ne '
    + 'reçoivent l’ensemble des marqueurs ; aucun let ni var au niveau du module',
  fautes1.length === 0 && litLeTroisieme && sansEnsemble.length === 0 && appelsAvecLEnsemble.length === 0 && letsDeModule.length === 0,
  [...fautes1, troisieme ? '' : 'p n’a pas trois paramètres', litLeTroisieme ? '' : 'p ne lit pas son troisième paramètre',
    ...sansEnsemble, ...appelsAvecLEnsemble, ...letsDeModule].filter(Boolean).join(' | '));

  /* .2 et .3 L'ORACLE, indépendant du gabarit : dans chaque page, les <p>
     qui portent la classe `marqueur` sont EXACTEMENT les <p> dont le texte
     commence par « [ » et qui ne sont pas une saisie (`saisiesDe`, B.14) ;
     et chacun de ces textes est dans `marqueursDeLaPage` du document (un
     marqueur nouveau demain ne s'échappera pas : aucun préfixe n'est listé
     ici). Sur les pages des cas (les trois présentations) ET des cinq
     exemples (les trois présentations). */
  const EXC = await import(pathToFileURL(path.resolve('src/data/apercu-exemples.js')).href);
  const exemples = [];
  for (const nom of ['exempleUneLigne', 'exempleCinqPostes', 'exempleSoixanteLignes', 'exempleToutUrgent', 'exempleBatimentNeuf']) {
    const lu = await EXC[nom](MAINTENANT);
    const { motifs, ...entrees } = lu.donnees;
    const r = instantaneDuDevis({ ...entrees, maintenant: MAINTENANT });
    if (!r.ok) { exemples.push({ nom, refus: r.raison }); continue; }
    const d = documentDuDevis(r.instantane);
    for (const presentation of PRESENTATIONS_DU_CONTROLE) {
      exemples.push({ nom: `${nom} [${presentation}]`, i: r.instantane, d, presentation, html: devisHtml(d, POLICES_ESSAI, presentation) });
    }
  }
  const fautes2 = [];
  let paragraphes = 0;
  let orange = 0;
  const oracle = (x, fautes) => {
    const saisies = saisiesDe(x.i);
    const posees = new Set(x.d.marqueursDeLaPage);
    const { racine } = lireHtml(x.html);
    parcourir(racine, (n) => {
      if (n.nom !== 'p') return;
      paragraphes += 1;
      const t = texteDe(n);
      const estMarqueur = t.startsWith('[') && !saisies.some((s) => t.startsWith(s));
      const enOrange = aLaClasse(n, 'marqueur');
      if (enOrange) orange += 1;
      if (enOrange !== estMarqueur) fautes.push(`${x.nom} : « ${t.slice(0, 40)} » ${enOrange ? 'en orange' : 'à l’encre'}`);
      if (estMarqueur && !posees.has(t)) fautes.push(`${x.nom} : « ${t.slice(0, 40)} » commence par « [ » sans être dans marqueursDeLaPage`);
    });
  };
  const pagesOracle = [...PAGES.filter((x) => x.html), ...exemples.filter((x) => x.html)];
  for (const x of pagesOracle) oracle(x, fautes2);
  const refusExemples = exemples.filter((x) => x.refus).map((x) => `${x.nom} : ${x.refus}`);
  verifier(`C.12.2 et .3 sur ${pagesOracle.length} pages (les ${DOCUMENTS_DES_PAGES.length} documents et les cinq exemples, dans les trois `
    + `présentations) : ${paragraphes} paragraphes, dont ${orange} en orange — exactement ceux qui commencent par « [ » sans être une `
    + 'saisie, et chacun est dans marqueursDeLaPage',
  fautes2.length === 0 && refusExemples.length === 0 && pagesOracle.length === 3 * (DOCUMENTS_DES_PAGES.length + 5) && orange > 100,
  [...refusExemples, ...fautes2.slice(0, 5)].join(' | '));

  /* .4 DES TEXTES TAPÉS QUI COMMENCENT PAR « [ », dans des documents
     composés POUR CET ESSAI (jamais dans la référence) : deux exemples (le
     premier a un lieu de dépôt, le second un signe de qualité et un
     sous-traitant), un champ à la fois. La liste est écrite en toutes
     lettres, en deux parties, relevées par instrumentation le 01/12/2026 :
       - ceux qu'une page imprime EN TÊTE d'un paragraphe : l'essai prouve
         D'ABORD qu'un <p> commence par le texte injecté, dans chaque
         présentation, puis qu'il n'est JAMAIS en orange ;
       - ceux qui ne sont JAMAIS en tête d'un paragraphe (imprimés après un
         libellé — « Objet : … », « Lieu d’exécution : … », « Assureur : … » —,
         dans une phrase, ou hors d'un <p> : une désignation, un titre de
         zone) : sortis de l'essai EN LE DISANT, et l'essai vérifie qu'ils
         sont bien imprimés et jamais en tête — si l'un l'est demain, il doit
         passer dans la première liste. */
  const EN_TETE_D_UN_PARAGRAPHE = Object.freeze([
    ['exempleCinqPostes', 'entreprise.denomination'], ['exempleCinqPostes', 'entreprise.adresse'],
    ['exempleCinqPostes', 'lieux.0.raison_sociale'], ['exempleSoixanteLignes', 'sous_traitants.0.raison_sociale'],
    ['exempleCinqPostes', 'client.nom'], ['exempleCinqPostes', 'client.adresse'],
  ]);
  const JAMAIS_EN_TETE = Object.freeze([
    ['exempleCinqPostes', 'devis.objet'], ['exempleCinqPostes', 'devis.lieu_adresse'], ['exempleCinqPostes', 'devis.lieu_ville'],
    ['exempleCinqPostes', 'devis.delai_execution'], ['exempleCinqPostes', 'lignes.0.designation'], ['exempleCinqPostes', 'lignes.1.designation'],
    ['exempleCinqPostes', 'entreprise.nom_commercial'], ['exempleCinqPostes', 'entreprise.commune'], ['exempleCinqPostes', 'emetteur.greffe_ville'],
    ['exempleCinqPostes', 'emetteur.mediateur_nom'], ['exempleCinqPostes', 'emetteur.garantie_legale_texte'],
    ['exempleCinqPostes', 'emetteur.garantie_commerciale_texte'], ['exempleCinqPostes', 'emetteur.sav_texte'],
    ['exempleCinqPostes', 'emetteur.modalites_paiement_texte'], ['exempleCinqPostes', 'emetteur.modalites_execution_texte'],
    ['exempleCinqPostes', 'emetteur.reclamations_texte'], ['exempleCinqPostes', 'assurances.0.assureur_nom'],
    ['exempleCinqPostes', 'assurances.0.assureur_coordonnees'], ['exempleCinqPostes', 'assurances.0.couverture'],
    ['exempleCinqPostes', 'assurances.0.numero_contrat'], ['exempleCinqPostes', 'lieux.0.adresse'], ['exempleCinqPostes', 'lieux.0.ville'],
    ['exempleSoixanteLignes', 'labels.0.organisme'], ['exempleSoixanteLignes', 'labels.0.intitule'],
    ['exempleSoixanteLignes', 'labels.0.reference'], ['exempleCinqPostes', 'client.ville'],
  ]);
  const bases = {};
  for (const nom of ['exempleCinqPostes', 'exempleSoixanteLignes']) {
    const lu = await EXC[nom](MAINTENANT);
    const { motifs, ...entrees } = lu.donnees;
    bases[nom] = instantaneDuDevis({ ...entrees, maintenant: MAINTENANT }).instantane;
  }
  const poser = (o, chemin, v) => { const k = chemin.split('.'); let x = o; for (const c of k.slice(0, -1)) x = x[c]; x[k.at(-1)] = v; };
  const lireChemin = (o, chemin) => chemin.split('.').reduce((x, c) => (x == null ? x : x[c]), o);
  const fautes4 = [];
  let essais = 0;
  const AUJOURD_HUI = (d, presentation) => devisHtml(d, POLICES_ESSAI, presentation);
  const essayer = (base, chemin, n, rendre = AUJOURD_HUI) => {
    const i = structuredClone(bases[base]);
    if (lireChemin(i, chemin.split('.').slice(0, -1).join('.')) == null) { fautes4.push(`${base} : ${chemin} — son parent manque`); return null; }
    const avant = lireChemin(i, chemin);
    const tape = `[tapé ${n}] ${typeof avant === 'string' && avant ? avant : 'texte d’essai'}`;
    poser(i, chemin, tape);
    const d = documentDuDevis(i);
    return PRESENTATIONS_DU_CONTROLE.map((presentation) => {
      const { racine } = lireHtml(rendre(d, presentation));
      const enTete = [];
      parcourir(racine, (x) => { if (x.nom === 'p' && texteDe(x).startsWith(`[tapé ${n}]`)) enTete.push(x); });
      return { presentation, enTete, imprime: texteDe(racine).includes(`[tapé ${n}]`) };
    });
  };
  EN_TETE_D_UN_PARAGRAPHE.forEach(([base, chemin], k) => {
    const r = essayer(base, chemin, k);
    if (!r) return;
    for (const x of r) {
      essais += 1;
      if (!x.enTete.length) fautes4.push(`${chemin} [${x.presentation}] : aucun paragraphe ne commence par le texte tapé (l’essai ne prouverait rien)`);
      x.enTete.filter((p) => aLaClasse(p, 'marqueur')).forEach(() => fautes4.push(`${chemin} [${x.presentation}] : le texte tapé est en ORANGE`));
    }
  });
  JAMAIS_EN_TETE.forEach(([base, chemin], k) => {
    const r = essayer(base, chemin, 100 + k);
    if (!r) return;
    for (const x of r) {
      if (!x.imprime) fautes4.push(`${chemin} [${x.presentation}] : pas imprimé — ce champ ne prouve rien ici`);
      if (x.enTete.length) fautes4.push(`${chemin} [${x.presentation}] : EN TÊTE d’un paragraphe — il passe dans EN_TETE_D_UN_PARAGRAPHE`);
    }
  });
  verifier(`C.12.4 des textes tapés qui commencent par « [ » : ${EN_TETE_D_UN_PARAGRAPHE.length} champs imprimés en tête d’un paragraphe `
    + `(${essais} pages, les trois présentations), JAMAIS en orange ; ${JAMAIS_EN_TETE.length} champs sortis de l’essai parce qu’ils ne `
    + 'sont jamais en tête d’un paragraphe — et vérifiés imprimés, et jamais en tête',
  fautes4.length === 0 && essais === 3 * EN_TETE_D_UN_PARAGRAPHE.length, fautes4.slice(0, 6).join(' | '));

  /* LA CONTRE-ÉPREUVE : le gabarit d'avant M1 (un paragraphe en orange dès
     qu'il commence par « [ »), rejoué sur ces textes tapés : .4 voit CHAQUE
     champ en orange ; et l'oracle .2 voit une page où le nom du client,
     tapé « [tapé 999] Martin », serait en orange. */
  const AVANT_M1 = (d, presentation) => AUJOURD_HUI(d, presentation)
    .replace(/<p(?: class="([^"]*)")?>\[/g, (m, c) => `<p class="${[c, 'marqueur'].filter(Boolean).join(' ')}">[`);
  let vusEnOrange = 0;
  EN_TETE_D_UN_PARAGRAPHE.forEach(([base, chemin], k) => {
    const r = essayer(base, chemin, k, AVANT_M1);
    if (r) r.forEach((x) => { if (x.enTete.some((q) => aLaClasse(q, 'marqueur'))) vusEnOrange += 1; });
  });
  const iC = structuredClone(bases.exempleCinqPostes);
  poser(iC, 'client.nom', '[tapé 999] Martin');
  const dC = documentDuDevis(iC);
  const fautesC = [];
  oracle({ nom: 'contre-épreuve', i: iC, d: dC, html: AVANT_M1(dC, 'classique') }, fautesC);
  const fautesJuste = [];
  oracle({ nom: 'témoin', i: iC, d: dC, html: AUJOURD_HUI(dC, 'classique') }, fautesJuste);
  verifier('C.12 contre-épreuve : le gabarit d’avant M1 (orange dès « [ » en tête), rejoué sur les textes tapés, est vu par .4 pour CHAQUE '
    + 'champ dans chaque présentation, et par l’oracle .2 sur un nom de client « [tapé 999] Martin » (que le gabarit d’aujourd’hui laisse '
    + 'à l’encre)', vusEnOrange === 3 * EN_TETE_D_UN_PARAGRAPHE.length && fautesC.length > 0 && fautesJuste.length === 0,
  `vus : ${vusEnOrange} | oracle : ${fautesC.length} | témoin : ${fautesJuste.join(' ; ')}`);
});

/* ================================================================== */
/*  C.13 LE LOGO DE L'ENTREPRISE (M2, étape 2a ; cahier §3.1 à §3.6, §7.2) */
/* ================================================================== */

section('C.13 Le logo (M2) : ses règles en toutes lettres, présentes si et seulement si la page porte l’image, la place, ce que le '
  + 'gabarit refuse, la limite lue dans la base, la page sans logo, la présentation enregistrée, l’adresse de l’image, la seconde référence');
await sousGarde('C.13', async () => {
  /* M2 (étape 2a, cahier §7.2) : ni le CHEMIN du logo (il porte
     l'identifiant du compte) ni son base64 ne sortent comme TEXTE — ni dans
     une chaîne imprimée du document, sous aucune présentation, ni dans le
     texte des trois pages. Le base64 n'est que dans `document.logo`, et la
     page ne le porte que dans l'adresse de l'image (C.13). */
  const fautesLogo = [];
  let casAvecChemin = 0;
  let avecLogoImprime = 0;
  for (const { c, r } of RESULTATS_A) {
    if (!r.document) continue;
    const chemin = r.instantane.emetteur && r.instantane.emetteur.logo_chemin;
    const b64 = logoDu(c) && typeof logoDu(c).base64 === 'string' ? logoDu(c).base64 : null;
    if (!chemin) continue;
    casAvecChemin += 1;
    if (r.document.logo) avecLogoImprime += 1;
    const temoinsLogo = [chemin, chemin.split('/')[1], ...(b64 ? [b64.slice(0, 24), b64.slice(-24)] : [])];
    for (const presentation of PRESENTATIONS_DU_CONTROLE) {
      const textes = textesImprimes(r.document, presentation);
      const corps = textesDuCorps(lireHtml(devisHtml(r.document, POLICES_ESSAI, presentation)).racine).map((n) => n.texte).join('\n');
      temoinsLogo.forEach((x) => {
        if (textes.some((s) => s.includes(x))) fautesLogo.push(`${c.nom} [${presentation}] : « ${x.slice(0, 20)}… » dans une chaîne imprimée`);
        if (corps.includes(x)) fautesLogo.push(`${c.nom} [${presentation}] : « ${x.slice(0, 20)}… » dans le texte de la page`);
      });
    }
  }
  verifier(`A.2 (M2, jugé ici, après le gabarit) : ni le chemin du logo ni son base64 ne sortent comme texte, sur les ${casAvecChemin} cas dont la fiche a un logo `
    + `(${avecLogoImprime} avec un logo imprimé), dans les trois présentations`,
  fautesLogo.length === 0 && casAvecChemin >= 9 && avecLogoImprime >= 5, `${casAvecChemin} / ${avecLogoImprime} ; ${fautesLogo.slice(0, 4).join(' | ')}`);

  /* (1) LES RÈGLES, présentation par présentation, EN TOUTES LETTRES (Q1,
     Q2 du 02/12/2026 : « Compact » à droite ; une fois, en haut de la page
     1 ; au plus 25 mm de haut en « Classique », 22 en « Épuré », 15 en
     « Compact » ; jamais agrandi — `max-*`, jamais `width` ni `height`). */
  const REGLES_ECRITES = {
    epure: ['.logo-bloc { margin: 0 0 3mm 0; }', '.logo { display: block; max-width: 60mm; max-height: 22mm; }'],
    classique: ['.logo-bloc { margin: 0 0 4mm 0; }', '.logo { display: block; margin: 0 auto; max-width: 70mm; max-height: 25mm; }'],
    compact: ['.logo-bloc { margin: 0 0 2mm 0; }', '.logo { display: block; margin: 0 0 0 auto; max-width: 50mm; max-height: 15mm; }'],
  };
  verifier('C.13 (1) les règles du logo, en toutes lettres : « Épuré » 60 × 22 mm à gauche, « Classique » 70 × 25 mm centré, « Compact » '
    + '50 × 15 mm à droite — des max-*, jamais agrandi',
  egal(Object.fromEntries(Object.entries(REGLES_DU_LOGO).map(([k, v]) => [k, [...v]])), REGLES_ECRITES)
    && egal(Object.keys(PLACE_DU_LOGO), ['epure', 'classique', 'compact'])
    && PLACE_DU_LOGO.epure.hauteurMm === 22 && PLACE_DU_LOGO.classique.hauteurMm === 25 && PLACE_DU_LOGO.compact.hauteurMm === 15
    && PLACE_DU_LOGO.epure.cote === 'gauche' && PLACE_DU_LOGO.classique.cote === 'centre' && PLACE_DU_LOGO.compact.cote === 'droite',
  JSON.stringify(REGLES_DU_LOGO));

  /* (2) PRÉSENTES SI ET SEULEMENT SI la page porte l'élément — à la FIN de
     la feuille, une fois chacune ; sur chaque page des trois présentations. */
  const feuilleDe2 = (html) => { const m = /<style>([\s\S]*?)<\/style>/.exec(html); return m ? m[1] : ''; };
  const fautes2 = PAGES.filter((x) => x.html).map((x) => {
    const css = feuilleDe2(x.html);
    const img = /<img\b/.test(x.html);
    const r = REGLES_ECRITES[x.presentation];
    const presentes = r.map((y) => css.split(y).length - 1);
    if (img) return css.endsWith(`\n${r.join('\n')}`) && presentes.every((n) => n === 1) ? null : `${x.nom} : image, règles ${presentes}`;
    return presentes.every((n) => n === 0) && !/\.logo/.test(css) ? null : `${x.nom} : sans image, des règles du logo`;
  }).filter(Boolean);
  verifier(`C.13 (2) les règles du logo sont dans la feuille SI ET SEULEMENT SI la page porte l’image (à la fin, une fois chacune) — `
    + `${PAGES.length} pages`, fautes2.length === 0, fautes2.slice(0, 4).join(' | '));

  /* (3) LE CÔTÉ, ACCORDÉ ENTRE LES DEUX OBJETS DU CODE (CTL-4, relecture du
     05/12) : la première rédaction ne lisait que REGLES_ECRITES, la
     constante de ce contrôle — vraie quoi que fasse le gabarit. Désormais,
     présentation par présentation, le côté que DIT la règle de la page
     (`REGLES_DU_LOGO` : « margin: 0 auto » centre, « margin: 0 0 0 auto »
     pousse à droite, aucune marge laisse à gauche) est celui que porte
     `PLACE_DU_LOGO.cote` — que lit le cadre de « Mon entreprise ». Deux
     objets du gabarit, et rien de ce contrôle. C.5, lui, ne juge que
     l'élément HÔTE du logo (où il est dans l'arbre), pas son côté. */
  const coteDeLaRegle = (regle) => {
    const m = /margin:\s*([^;]*);/.exec(regle || '');
    if (!m) return 'gauche';
    const v = m[1].trim().replace(/\s+/g, ' ');
    if (v === '0 auto') return 'centre';
    if (v === '0 0 0 auto') return 'droite';
    return `inconnu (${v})`;
  };
  const cotes3 = Object.fromEntries(Object.keys(PLACE_DU_LOGO).map((pr) => [pr, coteDeLaRegle((REGLES_DU_LOGO[pr] || [])[1])]));
  verifier('C.13 (3) le côté : pour chaque présentation, la règle `.logo` du gabarit (REGLES_DU_LOGO) et PLACE_DU_LOGO.cote (que lit le '
    + 'cadre de « Mon entreprise ») disent le MÊME côté — « Épuré » à gauche, « Classique » au centre, « Compact » à droite (C.5 ne juge que '
    + 'l’élément hôte)',
  Object.keys(PLACE_DU_LOGO).length === 3 && Object.keys(PLACE_DU_LOGO).every((pr) => cotes3[pr] === PLACE_DU_LOGO[pr].cote)
    && cotes3.epure === 'gauche' && cotes3.classique === 'centre' && cotes3.compact === 'droite',
  JSON.stringify(cotes3));

  /* (4) LE GABARIT LÈVE sur un logo faux — jamais une page avec une
     adresse qu'il n'aurait pas jugée. */
  const leve = (f) => { try { f(); return false; } catch { return true; } };
  const base = DOCUMENTS_DES_PAGES[0].d;
  const avecLogoFaux = (logo) => () => devisHtml({ ...base, logo }, POLICES_ESSAI, 'epure');
  const trop = `iVBORw0KGgo${'A'.repeat(LIMITE_DU_LOGO_BASE64 - 7)}`;
  const juste = `iVBORw0KGgo${'A'.repeat(LIMITE_DU_LOGO_BASE64 - 11)}`;
  const LEVEES = [
    ['un type hors liste (image/gif)', { type: 'image/gif', base64: LOGOS.GIF }],
    ['un type absent', { base64: LOGOS.PNG_OPAQUE }],
    ['un base64 malformé', { type: 'image/png', base64: 'iVBORw0KGgo$' }],
    /* Les trois caractères qui FERMERAIENT l'adresse ou l'attribut (S7) :
       une espace, un guillemet, une parenthèse — chacun APRÈS le début d'un
       PNG (« iVBORw0KGgo ») et à une place où la longueur reste un multiple
       de 4 : seul l'alphabet peut le refuser (un « $ » glissé dans le début
       était refusé par le début, pas par l'alphabet — trouvé au banc, S7). */
    ['un base64 avec une espace', { type: 'image/png', base64: 'iVBORw0KGgo ' }],
    ['un base64 avec un guillemet', { type: 'image/png', base64: 'iVBORw0KGgo"' }],
    ['un base64 avec une parenthèse', { type: 'image/png', base64: 'iVBORw0KGgo)' }],
    ['un « = » au milieu', { type: 'image/png', base64: 'iVBORw0KGgo=AAAA' }],
    ['une longueur non multiple de 4', { type: 'image/png', base64: 'iVBORw0KGgo' }],
    ['trop long', { type: 'image/png', base64: trop }],
    ['un début qui contredit le type', { type: 'image/jpeg', base64: LOGOS.PNG_OPAQUE }],
    ['un base64 qui n’est pas une chaîne', { type: 'image/png', base64: null }],
    ['un logo null', null],
  ];
  const nonLevees = LEVEES.filter(([, l]) => !leve(avecLogoFaux(l))).map(([n]) => n);
  verifier(`C.13 (4) le gabarit LÈVE sur ${LEVEES.length} logos faux (${LEVEES.map(([n]) => n).join(', ')}), et rend la page d’un base64 `
    + 'de la longueur limite', nonLevees.length === 0 && trop.length === LIMITE_DU_LOGO_BASE64 + 4 && juste.length === LIMITE_DU_LOGO_BASE64
    && !leve(avecLogoFaux({ type: 'image/png', base64: juste })), nonLevees.join(', '));

  /* (5) LA LIMITE, calculée depuis schema.sql. */
  verifier('C.13 (5) LIMITE_DU_LOGO_BASE64 = ceil(file_size_limit de l’espace « logos », lu dans schema.sql, / 3) × 4',
    LIMITE_DU_LOGO_BASE64 === LIMITE_LUE_DANS_LE_SCHEMA && LIMITE_LUE_DANS_LE_SCHEMA === Math.ceil(2097152 / 3) * 4, String(LIMITE_DU_LOGO_BASE64));

  /* (6) UN LOGO ILLISIBLE, REFUSÉ OU TROP GRAND donne EXACTEMENT la page
     sans logo — par égalité DIRECTE, page à page, avec le même devis dont la
     fiche n'a pas de logo_chemin. */
  const P = await chargerPolices();
  const pagesDe = (d) => PRESENTATIONS_DU_CONTROLE.map((pr) => devisHtml(d, P.POLICES_DEVIS, pr));
  const sansChemin = RESULTATS_A[0].r.instantane;
  const avecChemin = structuredClone(sansChemin);
  avecChemin.emetteur.logo_chemin = CHEMIN_PNG;
  const pagesSans = pagesDe(documentDuDevis(sansChemin));
  const tropGrand = Buffer.concat([Buffer.from(LOGOS.PNG_OPAQUE, 'base64'), Buffer.alloc(LOGO.LIMITE_DU_LOGO_OCTETS + 1 - 215)]).toString('base64');
  const SANS_LOGO = [['échec de lecture', { chemin: CHEMIN_PNG, echec: 'delai' }], ['signature refusée (SVG)', { chemin: CHEMIN_PNG, base64: LOGOS.SVG }],
    ['pixels au-delà', { chemin: CHEMIN_PNG, base64: LOGOS.PNG_GEANT }], ['trop grand (2 097 153 octets)', { chemin: CHEMIN_PNG, base64: tropGrand }],
    ['en-tête illisible', { chemin: CHEMIN_PNG, base64: LOGOS.JPEG_SANS_SOF }], ['null', null]];
  const differents = SANS_LOGO.filter(([, logo]) => !egal(pagesDe(documentDuDevis(avecChemin, { logo })), pagesSans)).map(([n]) => n);
  /* …et les quatre cas A « qui en avaient un » : leurs pages = celles du même
     cas sans logo_chemin. */
  const casSansLogo = CAS_A.filter((c) => logoDu(c) !== null && !resultat(c).document.logo);
  const differentsA = casSansLogo.filter((c) => {
    const r = resultat(c);
    const i = structuredClone(r.instantane);
    i.emetteur.logo_chemin = null;
    return !egal(pagesDe(r.document), pagesDe(documentDuDevis(i)));
  }).map((c) => c.nom);
  verifier(`C.13 (6) un logo illisible, refusé ou trop grand (${SANS_LOGO.map(([n]) => n).join(', ')}) donne, dans les trois présentations, `
    + `EXACTEMENT la page sans logo ; de même les ${casSansLogo.length} cas A « qui en avaient un »`,
  differents.length === 0 && differentsA.length === 0 && casSansLogo.length === 4, [...differents, ...differentsA].join(', '));

  /* (7) LA PRÉSENTATION ENREGISTRÉE (cahier §3.5) : aucune demandée → celle
     de « Mon entreprise » ; vide → « Épuré » ; inconnue (une version plus
     récente) → « Épuré » ET presentationInconnue, jamais un refus ; une
     demandée l'emporte. Les pages égales à celles de la RÉFÉRENCE sans logo
     (« réel, complet »), par égalité directe de leur empreinte. */
  const ref = JSON.parse(lire(FICHIER_REFERENCE)).cas['réel, complet'];
  /* Les données du premier cas, comme la séance les lit (`donneesDe` vit
     plus bas, en H) : ses entrées sans l'instant, et `logo: null`. */
  const donneesC13 = (() => { const { maintenant, ...r } = CAS_A[0].entrees; return { ...r, logo: null }; })();
  const avecPresentation = (pres) => ({ ...donneesC13, emetteur: { ...EM, presentation_devis: pres } });
  const cl = composerLApercu(avecPresentation('classique'), MAINTENANT, P.POLICES_DEVIS);
  const inc = composerLApercu(avecPresentation('moderne'), MAINTENANT, P.POLICES_DEVIS);
  const vide = composerLApercu(avecPresentation(''), MAINTENANT, P.POLICES_DEVIS);
  const aucune = composerLApercu(donneesC13, MAINTENANT, P.POLICES_DEVIS);
  const demandee = composerLApercu(avecPresentation('classique'), MAINTENANT, P.POLICES_DEVIS, { presentation: 'compact' });
  const demandeeNull = composerLApercu(avecPresentation('compact'), MAINTENANT, P.POLICES_DEVIS, { presentation: null });
  verifier('C.13 (7) la présentation enregistrée : « classique » → la page Classique de la référence ; inconnue (« moderne ») → la page '
    + '« Épuré » et presentationInconnue, jamais un refus ; vide ou absente → « Épuré » ; une présentation demandée l’emporte ; null = '
    + 'aucune demandée',
  cl.ok && cl.presentation === 'classique' && cl.presentationEnregistree === 'classique' && cl.presentationInconnue === false
    && sha256(cl.html) === ref.classique
    && inc.ok && inc.presentation === 'epure' && inc.presentationEnregistree === null && inc.presentationInconnue === true
    && sha256(inc.html) === ref.epure
    && vide.ok && vide.presentation === 'epure' && vide.presentationInconnue === false && vide.presentationEnregistree === null
    && aucune.ok && aucune.presentation === 'epure' && aucune.presentationEnregistree === null && sha256(aucune.html) === ref.epure
    && demandee.ok && demandee.presentation === 'compact' && demandee.presentationEnregistree === 'classique' && sha256(demandee.html) === ref.compact
    && demandeeNull.ok && demandeeNull.presentation === 'compact',
  JSON.stringify([cl.presentation, inc.presentation, inc.presentationInconnue, vide.presentation, demandee.presentation]));
  const leveC = (d, o) => { try { composerLApercu(d, MAINTENANT, POLICES_ESSAI, o); return false; } catch { return true; } };
  const { logo: _sansCle, ...sansCle } = donneesC13;
  verifier('C.13 (7) composerLApercu EXIGE la clé « logo » (absente ou undefined : il LÈVE ; null : il compose) — et une présentation '
    + 'demandée inconnue est refusée AVANT, sans composer',
  leveC(sansCle) && leveC({ ...sansCle, logo: undefined }) && !leveC({ ...sansCle, logo: null })
    && composerLApercu(sansCle, MAINTENANT, POLICES_ESSAI, { presentation: 'inconnue' }).raison === 'presentation_inconnue', '');

  /* (8) L'ADRESSE DE L'IMAGE = EXACTEMENT `data:<type>;base64,<base64>` du
     document (C.9 ne lit pas les attributs, PT-11). */
  const fautes8 = PAGES.filter((x) => x.html && x.d && x.d.logo).map((x) => {
    const { racine } = lireHtml(x.html);
    let img = null;
    parcourir(racine, (n) => { if (n.nom === 'img') img = n; });
    const src = img && (img.attributs.find(([a]) => a === 'src') || [])[1];
    return src === `data:${x.d.logo.type};base64,${x.d.logo.base64}` ? null : x.nom;
  }).filter(Boolean);
  verifier('C.13 (8) l’adresse de l’image = EXACTEMENT « data:<document.logo.type>;base64,<document.logo.base64> », sur chaque page qui la porte',
    fautes8.length === 0, fautes8.join(', '));

  /* (10) CE QUE `faitsDuLogo` ACCEPTE, LE GABARIT NE LE REFUSE JAMAIS
     (PAGE-M2-1, relecture du 05/12). Les deux gardes du logo — les faits
     (logo.js), le début attendu du base64 (devis-html.js, `logoDe`) — ne
     regardent pas les mêmes octets : un PNG dont l'octet 8 valait 0x40 ou
     plus passait la première et faisait LEVER la seconde, dans les trois
     présentations, et l'aperçu de TOUS les devis refusait au lieu de rendre
     la page sans logo. La propriété, jouée sur le vrai chemin
     (`documentDuDevis` → `devisHtml`) : pour chaque littéral de
     logos-essai.mjs que `faitsDuLogo` accepte, pour le logo du sixième
     exemple (LOGO_DEMO), et pour CHACUNE de leurs variantes d'un octet sur
     les 32 premiers (chaque position, chaque valeur), si `faitsDuLogo`
     accepte la variante, le document porte le logo et `devisHtml` ne lève
     dans AUCUNE présentation. Le document est le plus petit des exemples
     (« 1 ligne »), et les polices sont celles d'essai : la propriété porte
     sur le logo, pas sur la page. */
  const EXL = await import(pathToFileURL(path.resolve('src/data/apercu-exemples.js')).href);
  const luUne = await EXL.exempleUneLigne(MAINTENANT);
  const { motifs: _m10, ...entrees10 } = luUne.donnees;
  const inst10 = structuredClone(instantaneDuDevis({ ...entrees10, maintenant: MAINTENANT }).instantane);
  inst10.emetteur.logo_chemin = CHEMIN_PNG;
  const sources10 = { ...LITTERAUX_DES_LOGOS, LOGO_DEMO: EXL.LOGO_DEMO };
  const acceptees10 = Object.keys(sources10).filter((n) => LOGO.faitsDuLogo(sources10[n]).ok);
  const fautes10 = [];
  let variantes10 = 0;
  for (const n of acceptees10) {
    const o = Buffer.from(sources10[n], 'base64');
    for (let pos = 0; pos < 32; pos += 1) {
      for (let v = 0; v < 256; v += 1) {
        const b = Buffer.from(o);
        b[pos] = v;
        const b64 = b.toString('base64');
        if (!LOGO.faitsDuLogo(b64).ok) continue;
        variantes10 += 1;
        let d10 = null;
        try { d10 = documentDuDevis(inst10, { logo: { chemin: CHEMIN_PNG, base64: b64 } }); } catch (e) {
          if (fautes10.length < 8) fautes10.push(`${n} octet ${pos} = ${v} : documentDuDevis lève (${e.message})`);
          continue;
        }
        if (!d10.logo) { if (fautes10.length < 8) fautes10.push(`${n} octet ${pos} = ${v} : accepté par faitsDuLogo, absent du document`); continue; }
        for (const presentation of PRESENTATIONS_DU_CONTROLE) {
          try { devisHtml(d10, POLICES_ESSAI, presentation); } catch (e) {
            if (fautes10.length < 8) fautes10.push(`${n} octet ${pos} = ${v} [${presentation}] : devisHtml lève (${e.message})`);
          }
        }
      }
    }
  }
  verifier(`C.13 (10) ce que faitsDuLogo accepte, le gabarit ne le refuse jamais : ${acceptees10.length} logos acceptés `
    + `(${acceptees10.join(', ')}) et leurs ${variantes10} variantes d’un octet acceptées (32 premiers octets × 256 valeurs) — le document porte `
    + 'le logo, et devisHtml ne lève dans aucune des trois présentations (PAGE-M2-1)',
  fautes10.length === 0 && acceptees10.length === 6 && acceptees10.includes('LOGO_DEMO') && variantes10 > 20000,
  fautes10.join(' | '));
});

/* (9) LA SECONDE RÉFÉRENCE, « avec logo », et sa constante — la même
   machinerie que la première (C.11 a). */
section(`C.13 (9) La référence des pages avec logo (M2) : ${FIGER_REFERENCE ? '--figer-reference (écrite seulement si EMPREINTE_DES_PAGES_AVEC_LOGO vaut null)'
  : `${FICHIER_REFERENCE_LOGO}, protégé par son SHA-256 écrit en dur`} ; son univers : les cas dont la fiche a un logo_chemin`);
await sousGarde('C.13 (9)', async () => { await jugerLaReference(REFERENCES_DES_PAGES[1]); });

/* ================================================================== */
/*  D. LES POLICES ENGENDRÉES — l'empreinte, la couverture, la licence  */
/* ================================================================== */

/* GitHub n'a pas `pyftsubset` : la CI ne refait pas les polices. Elle
   vérifie ce qui se vérifie sans lui (§4.9) — l'empreinte de chaque WOFF2,
   la liste de ses caractères lue par le lecteur écrit ici, ses noms de
   licence, et qu'aucun fichier ne le charge au démarrage. La régénération,
   elle : `npm run generer-polices-devis -- --verifier`, là où fontTools est
   installé. */
section('D.1 Le fichier engendré : ses exports en liste fermée, sa licence en tête, rien d’importé');
await sousGarde('D.1', async () => {
  const P = await chargerPolices();
  const exports = Object.keys(P).sort();
  verifier('D.1 les exports, en liste fermée : POLICES_DEVIS, EMPREINTES_POLICES, TAILLES_POLICES, POINTS_POLICES, NOMS_POLICES, '
    + 'ORIGINE_POLICES', egal(exports, ['EMPREINTES_POLICES', 'NOMS_POLICES', 'ORIGINE_POLICES', 'POINTS_POLICES', 'POLICES_DEVIS',
    'TAILLES_POLICES']), exports.join(', '));
  const tables = ['POLICES_DEVIS', 'EMPREINTES_POLICES', 'TAILLES_POLICES', 'POINTS_POLICES', 'NOMS_POLICES'];
  verifier('D.1 chacun gelé, aux trois clés inter400, inter700, oswald600 — celles que devisHtml attend',
    tables.every((t) => Object.isFrozen(P[t]) && egal(Object.keys(P[t]), CLES_POLICES)) && Object.isFrozen(P.ORIGINE_POLICES),
    tables.map((t) => `${t} : ${Object.keys(P[t]).join(',')}`).join(' | '));
  const texte = lire('src/data/polices-devis.js');
  const tete = texte.slice(0, texte.indexOf('*/'));
  verifier('D.1 l’en-tête dit ENGENDRÉ, et porte la licence : les deux droits d’auteur et le texte de la SIL Open Font License 1.1',
    /FICHIER ENGENDRÉ : NE PAS L’ÉCRIRE À LA MAIN/.test(tete) && tete.includes('scripts/generer-polices-devis.mjs')
    && tete.includes('Copyright 2020 The Inter Project Authors (https://github.com/rsms/inter)')
    && tete.includes('Copyright 2016 The Oswald Project Authors (https://github.com/googlefonts/OswaldFont)')
    && tete.includes('SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007') && tete.includes('TERMINATION')
    && tete.includes('Reserved Font Name'), tete.slice(0, 200));
  const sf = ts.createSourceFile('polices-devis.js', texte, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const vus = [];
  const visiter = (n) => {
    if (ts.isImportDeclaration(n) || (ts.isExportDeclaration(n) && n.moduleSpecifier)) vus.push(n.getText(sf).slice(0, 60));
    else if (ts.isCallExpression(n) && (n.expression.kind === ts.SyntaxKind.ImportKeyword
      || (ts.isIdentifier(n.expression) && n.expression.text === 'require'))) vus.push(n.getText(sf).slice(0, 60));
    ts.forEachChild(n, visiter);
  };
  visiter(sf);
  verifier('D.1 polices-devis.js n’importe rien (arbre syntaxique)', vus.length === 0, vus.join(' | '));
});

section('D.2 Chaque police : du base64 sous 1 Mo, un WOFF2, son empreinte SHA-256 et sa taille = celles rangées');
await sousGarde('D.2', async () => {
  const P = await chargerPolices();
  const fautes = [];
  for (const k of CLES_POLICES) {
    const b = P.POLICES_DEVIS[k];
    if (typeof b !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(b) || b.length % 4 !== 0 || b.length >= LIMITE_POLICE) {
      fautes.push(`${k} : pas du base64 sous ${LIMITE_POLICE}`);
      continue;
    }
    const o = Buffer.from(b, 'base64');
    if (o.toString('base64') !== b) fautes.push(`${k} : le base64 ne se relit pas à l’identique`);
    if (o.toString('latin1', 0, 4) !== 'wOF2') fautes.push(`${k} : pas un WOFF2`);
    if (sha256(o) !== P.EMPREINTES_POLICES[k]) fautes.push(`${k} : empreinte ${sha256(o)} ≠ rangée ${P.EMPREINTES_POLICES[k]}`);
    if (o.length !== P.TAILLES_POLICES[k]) fautes.push(`${k} : ${o.length} octets ≠ ${P.TAILLES_POLICES[k]} rangés`);
    if (!(o.length > 5000 && o.length < 40000)) fautes.push(`${k} : ${o.length} octets, hors de ce qu’un sous-ensemble pèse`);
  }
  verifier('D.2 inter400, inter700, oswald600 : base64 relu à l’identique, signature « wOF2 », SHA-256 et taille = celles rangées',
    fautes.length === 0, fautes.join(' | '));
  console.log(`  … ${CLES_POLICES.map((k) => `${k} ${P.TAILLES_POLICES[k]} octets (${P.EMPREINTES_POLICES[k].slice(0, 12)}…)`).join(' · ')}`);
});

section('D.3 Le lecteur de WOFF2 écrit ici : les tables, la cmap = la liste rangée = la liste écrite en toutes lettres');
await sousGarde('D.3', async () => {
  const P = await chargerPolices();
  const lues = await policesLues();
  const fautes = [];
  const REQUISES = ['cmap', 'glyf', 'head', 'hhea', 'hmtx', 'loca', 'maxp', 'name', 'OS/2', 'post'];
  for (const k of CLES_POLICES) {
    const l = lues[k];
    if (l.woff2.saveur !== 0x00010000) fautes.push(`${k} : saveur ${l.woff2.saveur.toString(16)} (TrueType attendu)`);
    const manque = REQUISES.filter((t) => !l.woff2.etiquettes.includes(t));
    if (manque.length) fautes.push(`${k} : tables absentes ${manque.join(', ')}`);
    const lu = enPlages(l.points);
    if (lu !== P.POINTS_POLICES[k]) fautes.push(`${k} : lu ici ${lu} ≠ rangé par fontTools ${P.POINTS_POLICES[k]}`);
    if (lu !== POINTS_ATTENDUS[k]) fautes.push(`${k} : lu ${lu} ≠ écrit ici ${POINTS_ATTENDUS[k]}`);
    if (!(l.glyphes > l.points.size)) fautes.push(`${k} : ${l.glyphes} glyphes pour ${l.points.size} caractères`);
  }
  verifier('D.3 les trois WOFF2 se lisent (en-tête, répertoire, un flux Brotli de la longueur des tables), TrueType, les dix tables '
    + 'requises ; leur cmap lue ici = celle que fontTools a rangée = celle écrite en toutes lettres', fautes.length === 0,
  fautes.join(' | '));
  verifier('D.3 Inter 400 et Inter 700 portent les MÊMES caractères ; Oswald, moins (aucun latin étendu)',
    enPlages(lues.inter400.points) === enPlages(lues.inter700.points) && !lues.oswald600.points.has(0x141)
    && lues.inter400.points.has(0x141) && lues.inter400.points.has(0x202F), '');
  const leve = (f) => { try { f(); return null; } catch (e) { return e.message; } };
  const o = lues.inter400.octets;
  const mauvais = [
    ['une signature changée', Buffer.concat([Buffer.from('wOFF'), o.subarray(4)])],
    ['un fichier coupé', o.subarray(0, o.length - 100)],
    ['un flux abîmé', Buffer.concat([o.subarray(0, o.length - 40), Buffer.alloc(40, 0x55)])],
  ].filter(([, b]) => !leve(() => lireWoff2(b))).map(([nom]) => nom);
  verifier('D.3 contre-épreuve : le lecteur REFUSE une signature changée, un fichier coupé, un flux abîmé', mauvais.length === 0,
    mauvais.join(' | '));
  /* L'ORIGINE : le sous-ensemble porte EXACTEMENT ce que la police d'origine
     porte dans les plages demandées — lu par le même lecteur, sur le TTF
     de node_modules. Et l'empreinte de ce TTF est celle que le générateur a
     rangée : sinon, la provenance écrite dans le fichier mentirait. */
  const origine = [];
  for (const k of CLES_POLICES) {
    const src = P.ORIGINE_POLICES.sources[k];
    const chemin = src && src.fichier;
    if (!chemin || !existsSync(chemin)) { origine.push(`${k} : la police d’origine manque (${chemin})`); continue; }
    const ttf = readFileSync(chemin);
    if (sha256(ttf) !== src.sha256) origine.push(`${k} : ${chemin} a changé depuis la génération — npm run generer-polices-devis`);
    const plages = depuisPlages(P.ORIGINE_POLICES.plages[k.startsWith('inter') ? 'inter' : 'oswald']);
    const dansLOrigine = [...caracteresDeLaCmap(lireSfnt(ttf).tables.cmap.octets)].filter((c) => plages.has(c));
    if (enPlages(dansLOrigine) !== enPlages(lues[k].points)) origine.push(`${k} : ${enPlages(dansLOrigine)} dans l’origine`);
  }
  verifier('D.3 chaque sous-ensemble = les caractères de SA police d’origine dans les plages rangées ; l’origine n’a pas changé',
    origine.length === 0, origine.join(' | '));
});

section('D.4 Les noms : le droit d’auteur, le nom PostScript, la licence — en toutes lettres, et = ceux rangés');
await sousGarde('D.4', async () => {
  const P = await chargerPolices();
  const lues = await policesLues();
  const fautes = [];
  for (const k of CLES_POLICES) {
    const n = lues[k].noms;
    const a = NOMS_ATTENDUS[k];
    for (const id of [0, 6, 14]) if (n[id] !== a[id]) fautes.push(`${k} : nom ${id} « ${n[id]} » ≠ « ${a[id]} »`);
    if (!/SIL Open Font License, Version 1\.1/.test(n[13] || '')) fautes.push(`${k} : le nom 13 ne cite pas l’OFL 1.1`);
    const r = P.NOMS_POLICES[k];
    if (!r || r.droitDAuteur !== n[0] || r.postscript !== n[6] || r.licence !== n[13] || r.adresseDeLaLicence !== n[14]
      || r.famille !== n[1] || r.version !== n[5]) fautes.push(`${k} : NOMS_POLICES ≠ ce que la police porte`);
  }
  verifier('D.4 les noms 0, 6, 13 et 14 de chaque police (la licence que l’OFL exige de garder), et NOMS_POLICES = la police',
    fautes.length === 0, fautes.join(' | '));
  /* Un PDF qui ne porte QUE ces trois polices, nommées comme un moteur les
     nomme (un préfixe de sous-ensemble) : le VRAI lecteur du tampon doit y
     voir « les polices d'Opus ». */
  const d = await PDFLib.PDFDocument.create({ updateMetadata: false });
  CLES_POLICES.forEach((k, i) => d.context.register(d.context.obj({ Type: 'Font', Subtype: 'TrueType',
    BaseFont: `${'ABC'[i].repeat(6)}+${lues[k].noms[6]}` })));
  const pol = policesDuDocument(PDFLib, d);
  verifier('D.4 les noms PostScript sont ceux que le tampon reconnaît : un PDF fait de ces trois polices est dit « polices d’Opus »',
    issueDesPolices(pol) === 'opus' && egal(pol.noms, ['Inter-Bold', 'Inter-Regular', 'Oswald-SemiBold']), JSON.stringify(pol));
});

section('D.5 Jamais chargé au démarrage : aucun fichier de l’application ne l’importe en haut');
await sousGarde('D.5', async () => {
  /* Les fichiers suivis ET ceux qui ne le sont pas encore (hors .gitignore) :
     un fichier nouveau, pas encore commité, est lu lui aussi. */
  const fichiers = spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'App.js', 'src'], { encoding: 'utf8' })
    .stdout.split('\n')
    .filter((f) => /\.(js|jsx|ts|tsx)$/.test(f) && existsSync(f) && f !== 'src/data/polices-devis.js');
  const fautes = [];
  for (const f of fichiers) {
    const texte = lire(f);
    if (!texte.includes('polices-devis')) continue;
    const sf = ts.createSourceFile(f, texte, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const dansUneFonction = (n) => {
      for (let p = n.parent; p; p = p.parent) {
        if (ts.isFunctionLike(p)) return true;
      }
      return false;
    };
    const visiter = (n) => {
      if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier && /polices-devis/.test(n.moduleSpecifier.getText(sf))) {
        fautes.push(`${f} : ${n.getText(sf).slice(0, 70)}`);
      } else if (ts.isCallExpression(n) && n.arguments.some((a) => /polices-devis/.test(a.getText(sf)))) {
        const appel = n.expression.getText(sf);
        if (n.expression.kind === ts.SyntaxKind.ImportKeyword) fautes.push(`${f} : import() — interdit dans src/`);
        else if (appel === 'require' && !dansUneFonction(n)) fautes.push(`${f} : require au niveau du module`);
      }
      ts.forEachChild(n, visiter);
    };
    visiter(sf);
  }
  verifier(`D.5 sur ${fichiers.length} fichiers de l’application : polices-devis.js n’est importé en haut d’aucun (ni import, ni `
    + 'export from, ni require hors d’une fonction)', fautes.length === 0 && fichiers.length > 50, fautes.join(' | '));
});

section('D.6 Le générateur : les versions fixées, les plages = celles rangées');
await sousGarde('D.6', async () => {
  const P = await chargerPolices();
  const g = sansCommentaires(lire('scripts/generer-polices-devis.mjs'));
  const constante = (nom) => {
    const m = new RegExp(`const ${nom} = ((?:'[^']*'\\s*\\+?\\s*)+);`).exec(g);
    return m ? [...m[1].matchAll(/'([^']*)'/g)].map((x) => x[1]).join('') : null;
  };
  verifier('D.6 fontTools 4.69.1 et brotli 1.2.1, fixés par le générateur et rangés dans le fichier ; les plages et les fonctions '
    + 'du générateur = celles rangées', constante('VERSION_FONTTOOLS') === '4.69.1' && constante('VERSION_BROTLI') === '1.2.1'
    && P.ORIGINE_POLICES.fonttools === '4.69.1' && P.ORIGINE_POLICES.brotli === '1.2.1'
    && constante('PLAGES_INTER') === P.ORIGINE_POLICES.plages.inter && constante('PLAGES_OSWALD') === P.ORIGINE_POLICES.plages.oswald
    && constante('FONCTIONS') === P.ORIGINE_POLICES.fonctions && P.ORIGINE_POLICES.fonctions === 'kern,liga,tnum,lnum',
  JSON.stringify({ ft: constante('VERSION_FONTTOOLS'), inter: constante('PLAGES_INTER') }));
});


/* ================================================================== */
/*  E. LE TAMPON — pdf-lib RÉEL, sur des PDF fabriqués ici              */
/* ================================================================== */

/* LES PDF TÉMOINS, fabriqués en mémoire par pdf-lib : des pages A4 (ou de la
   taille que Chromium écrit), des polices NOMMÉES comme Chromium les nomme
   (un préfixe de sous-ensemble), un contenu d'origine — retourné ou non —,
   une image si on la demande. Les PDF de Chromium eux-mêmes, figés dans le
   dépôt, viennent à l'étape 3 (avec les polices). */
const { PDFOperator, PDFOperatorNames: OP, PDFNumber, PDFString } = PDFLib;
const PNG_1PX = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const META_TEMOIN = Object.freeze({ createur: 'Essai', producteur: 'verifier-apercu', titre: 'Aperçu du devis' });
async function pdfTemoin({ pages = 2, polices = ['AAAAAA+Inter-Regular', 'BAAAAA+Oswald-SemiBold'], retourne = false, image = false,
  taille = [595.28, 841.89] } = {}) {
  const d = await PDFLib.PDFDocument.create({ updateMetadata: false });
  d.setCreator(META_TEMOIN.createur);
  d.setProducer(META_TEMOIN.producteur);
  d.setTitle(META_TEMOIN.titre);
  const refs = polices.map((nom) => d.context.register(d.context.obj({ Type: 'Font', Subtype: 'TrueType', BaseFont: nom })));
  const img = image ? await d.embedPng(PNG_1PX) : null;
  for (let k = 0; k < pages; k += 1) {
    const p = d.addPage(taille);
    const noms = refs.map((r, i) => p.node.newFontDictionary(`F${i}`, r));
    const ops = [];
    if (retourne) ops.push(PDFOperator.of(OP.ConcatTransformationMatrix, [1, 0, 0, -1, 0, taille[1]].map((n) => PDFNumber.of(n))));
    if (noms.length) {
      ops.push(PDFOperator.of(OP.BeginText), PDFOperator.of(OP.SetFontAndSize, [noms[0], PDFNumber.of(12)]),
        PDFOperator.of(OP.MoveText, [PDFNumber.of(72), PDFNumber.of(700)]), PDFOperator.of(OP.ShowText, [PDFString.of(`Contenu ${k + 1}`)]),
        PDFOperator.of(OP.EndText));
    }
    p.pushOperators(...ops);
    if (img) p.drawImage(img, { x: 10, y: 10, width: 20, height: 20 });
  }
  return d.save({ useObjectStreams: true, addDefaultPage: false });
}
/* Le même document, chaque page posée comme un XObject (ce que fait un
   afficheur qui recompose) : les polices ne sont plus dans les ressources de
   la page, mais dans celles du formulaire. */
async function enXobjet(octets) {
  const src = await PDFLib.PDFDocument.load(octets, { updateMetadata: false });
  const d = await PDFLib.PDFDocument.create({ updateMetadata: false });
  d.setCreator(META_TEMOIN.createur);
  d.setProducer(META_TEMOIN.producteur);
  const formes = await d.embedPages(src.getPages());
  for (const f of formes) d.addPage([595.28, 841.89]).drawPage(f, { x: 0, y: 0 });
  return d.save({ useObjectStreams: true, addDefaultPage: false });
}
const contenuDeLaPage = (doc, page) => {
  const c = page.node.Contents();
  const flux = c instanceof PDFLib.PDFArray ? c.asArray().map((r) => doc.context.lookup(r)) : [c];
  return flux.map((s) => Buffer.from(PDFLib.decodePDFRawStream(s).decode()).toString('latin1')).join('\n');
};
/* Un texte en WinAnsi, en hexadécimal — la table écrite ICI (K11) : ce que
   pdf-lib écrit dans le flux pour une police standard. */
const WINANSI = { 'Ç': 0xC7, '—': 0x97, '’': 0x92, '·': 0xB7, 'é': 0xE9 };
const hexWinAnsi = (t) => [...t].map((c) => {
  const v = c.charCodeAt(0) < 0x80 ? c.charCodeAt(0) : WINANSI[c];
  if (v == null) throw new Error(`verifier-apercu : « ${c} » hors de la table WinAnsi d’essai`);
  return v.toString(16).padStart(2, '0').toUpperCase();
}).join('');
const contientHex = (contenu, texte) => contenu.toUpperCase().includes(`<${hexWinAnsi(texte)}>`);
const MARQUES_ESSAI = Object.freeze({ apercu: 'APERÇU — ce document n’est pas remis', essai: 'Document d’essai — sans valeur', exemple: null });
const MARQUES_EXEMPLE = Object.freeze({ ...MARQUES_ESSAI, exemple: 'Exemple — données inventées' });
const tamponEssai = (octets, o = {}) => tamponner(o.pdfLib || PDFLib, octets, {
  textes: o.textes || MARQUES_ESSAI, numeroAffiche: o.numeroAffiche || 'DEV-2026-····', a4: A4,
});
const levee = async (f) => { try { await f(); return null; } catch (e) { return e; } };

const TEMOIN = await pdfTemoin();
const TEMOIN_RETOURNE = await pdfTemoin({ retourne: true });
const TEMOIN_CHROMIUM = await pdfTemoin({ pages: 3, taille: [595.92, 841.92] });
const TEMOIN_XOBJET = await enXobjet(TEMOIN);
const TEMOIN_IMAGE = await pdfTemoin({ polices: [], image: true, pages: 1 });
const TEMOIN_STANDARD = await pdfTemoin({ polices: ['Helvetica'], pages: 1 });
const TEMOIN_AUTRE = await pdfTemoin({ polices: ['CCCCCC+SFPro-Regular'], pages: 1 });
const TEMOIN_INTER_SEUL = await pdfTemoin({ polices: ['AAAAAA+Inter-Regular'], pages: 1 });
const ZERO_PAGE = await (await PDFLib.PDFDocument.create({ updateMetadata: false })).save({ addDefaultPage: false });

section('E.0 pdf-lib, résolu comme Metro le résout (cjs)');
verifier('E.0 @cantoo/pdf-lib se charge par createRequire, construction cjs, avec ce dont le tampon a besoin',
  typeof PDFLib.PDFDocument === 'function' && typeof PDFLib.rgb === 'function' && typeof PDFLib.degrees === 'function'
  && !!PDFLib.StandardFonts && /[\\/]cjs[\\/]/.test(exiger.resolve('@cantoo/pdf-lib')), exiger.resolve('@cantoo/pdf-lib'));

section('E.1 Les pages : gardées, aucune ajoutée ; zéro page refusée ; les options de chargement et d’écriture');
await sousGarde('E.1', async () => {
  const espion = [];
  const PDFLibEspion = {
    ...PDFLib,
    PDFDocument: {
      load: async (octets, options) => {
        espion.push(['load', options]);
        const d = await PDFLib.PDFDocument.load(octets, options);
        const save = d.save.bind(d);
        d.save = (o) => { espion.push(['save', o]); return save(o); };
        return d;
      },
    },
  };
  const t = await tamponEssai(TEMOIN_CHROMIUM, { pdfLib: PDFLibEspion });
  const relu = await PDFLib.PDFDocument.load(t.octets);
  verifier('E.1 trois pages de 595,92 × 841,92 (la taille de Chromium) → trois pages, de la MÊME taille',
    t.pages === 3 && relu.getPageCount() === 3 && egal(t.tailles, [{ largeur: 595.92, hauteur: 841.92 }, { largeur: 595.92, hauteur: 841.92 },
      { largeur: 595.92, hauteur: 841.92 }]) && relu.getPages().every((p) => p.getWidth() === 595.92 && p.getHeight() === 841.92),
    JSON.stringify(t.tailles));
  verifier('E.1 chargé avec { updateMetadata: false }, écrit avec { useObjectStreams: true, addDefaultPage: false }',
    egal(espion, [['load', { updateMetadata: false }], ['save', { useObjectStreams: true, addDefaultPage: false }]]), JSON.stringify(espion));
  const e = await levee(() => tamponEssai(ZERO_PAGE));
  verifier('E.1 un PDF de zéro page : le tampon LÈVE, code « vide » (aucune page n’est inventée)', !!e && e.code === 'vide', e && e.code);
});

section('E.2 Chaque page porte la tête, la diagonale et son pied ; le contenu d’origine est gardé, dans q … Q');
await sousGarde('E.2', async () => {
  const ORACLES = {
    tete: 'APERÇU — ce document n’est pas remis · Document d’essai — sans valeur',
    teteExemple: 'APERÇU — ce document n’est pas remis · Document d’essai — sans valeur · Exemple — données inventées',
    diagonale: 'APERÇU',
    pieds: ['Devis DEV-2026-···· — Page 1 sur 2', 'Devis DEV-2026-···· — Page 2 sur 2'],
  };
  for (const [nom, src, textes, tete] of [['A4', TEMOIN, MARQUES_ESSAI, ORACLES.tete], ['retourné', TEMOIN_RETOURNE, MARQUES_ESSAI, ORACLES.tete],
    ['exemple', TEMOIN, MARQUES_EXEMPLE, ORACLES.teteExemple]]) {
    const t = await tamponEssai(src, { textes });
    const d = await PDFLib.PDFDocument.load(t.octets);
    const fautes = d.getPages().map((p, k) => {
      const c = contenuDeLaPage(d, p);
      const manque = [[tete, 'la tête'], [ORACLES.diagonale, 'la diagonale'], [ORACLES.pieds[k], 'le pied']]
        .filter(([texte]) => !contientHex(c, texte)).map(([, quoi]) => quoi);
      if (!new RegExp(`^\\s*q\\b[\\s\\S]*\\(Contenu ${k + 1}\\)[\\s\\S]*\\bQ\\b[\\s\\S]*<${hexWinAnsi(tete)}>`, 'i').test(c)) {
        manque.push('le contenu d’origine dans q … Q, AVANT le tampon');
      }
      if (!/0\.8191\d*\s+0\.5735\d*\s+-0\.5735\d*\s+0\.8191\d*\s+[-\d.]+\s+[-\d.]+\s+(cm|Tm)\b/.test(c)) manque.push('la rotation de 35°');
      if (!/\bgs\b/.test(c)) manque.push('l’opacité (gs)');
      return manque.length ? `page ${k + 1} : ${manque.join(', ')}` : null;
    }).filter(Boolean);
    verifier(`E.2 ${nom} : sur CHAQUE page, « ${tete.slice(0, 30)}… », « APERÇU » à 35° et « Devis DEV-2026-···· — Page k sur 2 », `
      + 'en toutes lettres', d.getPageCount() === 2 && fautes.length === 0, fautes.join(' | '));
  }
  const t = await tamponEssai(TEMOIN_CHROMIUM);
  const d = await PDFLib.PDFDocument.load(t.octets);
  const pieds = d.getPages().map((p, k) => contientHex(contenuDeLaPage(d, p), `Devis DEV-2026-···· — Page ${k + 1} sur 3`));
  verifier('E.2 trois pages : « Page 1 sur 3 », « Page 2 sur 3 », « Page 3 sur 3 »', egal(pieds, [true, true, true]), JSON.stringify(pieds));
  verifier('E.2 piedDeLaPage, en littéraux', piedDeLaPage('DEV-2026-····', 2, 7) === 'Devis DEV-2026-···· — Page 2 sur 7'
    && SEPARATEUR_TETE === ' · ', piedDeLaPage('DEV-2026-····', 2, 7));
});

section('E.3 La géométrie : la tête dans la marge du haut, le pied dans celle du bas, la diagonale au centre');
await sousGarde('E.3', async () => {
  const MM_ = 72 / 25.4;
  /* Des mesures d'essai, écrites ici : 5 pt par caractère en tête, 4 au
     pied, une diagonale de 300 × 52. */
  const mesures = { largeurTete: (s) => [...s].length * 5, montantTete: 7, largeurPied: (s) => [...s].length * 4, largeurDiagonale: 300,
    montantDiagonale: 52 };
  const fautes = [];
  for (const boite of [{ x: 0, y: 0, largeur: 595.28, hauteur: 841.89 }, { x: 0, y: 0, largeur: 595.92, hauteur: 841.92 }]) {
    for (const lignes of [['APERÇU — ce document n’est pas remis · Document d’essai — sans valeur'],
      ['APERÇU — ce document n’est pas remis', 'Document d’essai — sans valeur · Exemple — données inventées']]) {
      const pied = 'Devis DEV-2026-···· — Page 1 sur 2';
      const g = geometrieDuTampon({ boite, mesures, lignes, pied, a4: A4 });
      const W = boite.largeur;
      const H = boite.hauteur;
      const pres = (a, b) => Math.abs(a - b) < 0.01;
      const nom = `${W} × ${H}, ${lignes.length} ligne(s)`;
      if (!pres(g.filet.y + g.filet.hauteur, H - 7 * MM_)) fautes.push(`${nom} : le filet ne commence pas à 7 mm du haut`);
      if (!(g.filet.y > H - 20 * MM_)) fautes.push(`${nom} : le filet descend dans le contenu (marge de 20 mm)`);
      if (!(g.filet.x >= 0 && g.filet.x + g.filet.largeur <= W)) fautes.push(`${nom} : le filet sort de la page`);
      g.lignes.forEach((l, k) => {
        if (l.texte !== lignes[k]) fautes.push(`${nom} : la ligne ${k} n’est pas la sienne`);
        if (!pres(l.x + l.largeur / 2, W / 2)) fautes.push(`${nom} : la ligne ${k} n’est pas centrée`);
        if (!(l.x >= 15 * MM_ - 0.01 && l.x + l.largeur <= W - 15 * MM_ + 0.01)) fautes.push(`${nom} : la ligne ${k} sort des marges`);
        if (k > 0 && !pres(g.lignes[k - 1].y - l.y, 9.5 * 1.25)) fautes.push(`${nom} : l’interligne de la tête`);
        if (!(l.y > g.filet.y && l.y + 7 < g.filet.y + g.filet.hauteur)) fautes.push(`${nom} : la ligne ${k} hors du filet`);
      });
      if (!pres(g.pied.y, 8 * MM_) || !pres(g.pied.x + g.pied.largeur / 2, W / 2) || g.pied.texte !== pied) fautes.push(`${nom} : le pied`);
      if (!(g.pied.y + 8.5 < 20 * MM_)) fautes.push(`${nom} : le pied monte dans le contenu`);
      /* Le milieu du mot, tourné de 35°, au milieu de la page. */
      const a = (35 * Math.PI) / 180;
      const mx = g.diagonale.x + 150 * Math.cos(a) - 26 * Math.sin(a);
      const my = g.diagonale.y + 150 * Math.sin(a) + 26 * Math.cos(a);
      if (!pres(mx, W / 2) || !pres(my, H / 2) || g.diagonale.texte !== 'APERÇU') fautes.push(`${nom} : la diagonale n’est pas au centre`);
    }
  }
  verifier('E.3 deux tailles (A4, Chromium), une et deux lignes : filet à 7 mm du haut et au-dessus des 20 mm, lignes centrées dans '
    + 'les marges de 15 mm, pied à 8 mm du bas, milieu de « APERÇU » au milieu de la page', fautes.length === 0, fautes.slice(0, 4).join(' | '));
  const largeur = (s) => [...s].length * 5;
  const deux = lignesDeLaTete(['APERÇU — ce document n’est pas remis', 'Document d’essai — sans valeur', 'Exemple — données inventées'], largeur, 300);
  verifier('E.3 trop large pour une ligne : la tête passe sur deux lignes, « · » entre les marques d’une même ligne',
    egal(deux, ['APERÇU — ce document n’est pas remis', 'Document d’essai — sans valeur · Exemple — données inventées']), JSON.stringify(deux));
  const une = lignesDeLaTete(['APERÇU — ce document n’est pas remis', 'Document d’essai — sans valeur'], largeur, 510.24);
  verifier('E.3 assez large : une seule ligne', egal(une, ['APERÇU — ce document n’est pas remis · Document d’essai — sans valeur']), JSON.stringify(une));
  let e = null;
  try { lignesDeLaTete(['APERÇU — ce document n’est pas remis'], largeur, 100); } catch (x) { e = x; }
  verifier('E.3 une marque plus large que la page : LÈVE (code « largeur »), jamais coupée', !!e && e.code === 'largeur', e && e.code);
  verifier('E.3 le format, en littéraux : A4 de 595,28 × 841,89, marges 56,69 / 42,52, contenu de 510,24',
    egal(A4.A4_PT, { largeur: 595.28, hauteur: 841.89 }) && egal(A4.MARGES_PT, { top: 56.69, right: 42.52, bottom: 56.69, left: 42.52 })
    && egal(A4.MARGES_MM, { top: '20mm', right: '15mm', bottom: '20mm', left: '15mm' }) && Math.abs(A4.LARGEUR_CONTENU_PT - 510.24) < 1e-9
    && A4.TAMPON.teteDepuisLeHautMm === 7 && A4.TAMPON.piedDepuisLeBasMm === 8 && A4.TAMPON.tailleTete === 9.5 && A4.TAMPON.taillePied === 8.5
    && A4.TAMPON.angleDiagonale === 35 && A4.TAMPON.opaciteDiagonale === 0.3 && A4.TAMPON.gris === '#6A665C' && Object.isFrozen(A4.TAMPON),
  JSON.stringify(A4.TAMPON));
});

section('E.4 Les textes du tampon : en littéraux, tels quels dans Helvetica, et une liste FERMÉE');
await sousGarde('E.4', async () => {
  verifier('E.4 les textes du tampon, en toutes lettres, = les marques de la composition', egal(TEXTES_DU_TAMPON, {
    apercu: 'APERÇU — ce document n’est pas remis', essai: 'Document d’essai — sans valeur', exemple: 'Exemple — données inventées',
    diagonale: 'APERÇU', devis: 'Devis', page: 'Page', sur: 'sur',
  }) && TEXTES_DU_TAMPON.apercu === MARQUES.apercu && TEXTES_DU_TAMPON.essai === MARQUES.essai && TEXTES_DU_TAMPON.exemple === MARQUES.exemple,
  JSON.stringify(TEXTES_DU_TAMPON));
  const d = await PDFLib.PDFDocument.create();
  const gras = await d.embedFont(PDFLib.StandardFonts.HelveticaBold);
  const normal = await d.embedFont(PDFLib.StandardFonts.Helvetica);
  const textes = [...Object.values(TEXTES_DU_TAMPON), 'APERÇU — ce document n’est pas remis · Document d’essai — sans valeur · Exemple — données inventées',
    'Devis DEV-2026-···· — Page 12 sur 12'];
  const nonTels = textes.filter((t) => !sEcritTelQuel(gras, t) || !sEcritTelQuel(normal, t));
  verifier('E.4 chaque texte du tampon s’écrit TEL QUEL en Helvetica et Helvetica-Bold (aucun « ? » fabriqué)', nonTels.length === 0,
    nonTels.join(' | '));
  verifier('E.4 contre-épreuve : une espace fine insécable (U+202F) ne s’écrit pas telle quelle — et un vrai « ? » ne compte pas',
    !sEcritTelQuel(normal, '5\u202f%') && !sEcritTelQuel(normal, 'a\u2003b') && sEcritTelQuel(normal, 'Et alors ?'), '');
  const refus = [];
  for (const [nom, o] of [
    ['un nom à la place de la marque d’essai', { textes: { ...MARQUES_ESSAI, essai: 'Mme TÉMOIN' } }],
    ['une clé de plus', { textes: { ...MARQUES_ESSAI, client: 'Mme TÉMOIN' } }],
    ['la marque « APERÇU » absente', { textes: { essai: MARQUES_ESSAI.essai } }],
    ['la marque « APERÇU » changée', { textes: { ...MARQUES_ESSAI, apercu: 'Aperçu' } }],
    ['un numéro remis', { numeroAffiche: 'DEV-2026-0001' }],
    ['un numéro sans année', { numeroAffiche: 'DEV-····' }],
  ]) {
    const e = await levee(() => tamponEssai(TEMOIN, o));
    if (!e || e.code !== 'hors_liste') refus.push(`${nom} (${e ? e.code : 'passé'})`);
  }
  verifier('E.4 hors de la liste fermée — un nom, une clé de plus, la marque absente ou changée, un numéro remis : LÈVE « hors_liste »',
    refus.length === 0, refus.join(' | '));
  verifier('E.4 la forme du numéro en attente', FORME_DU_NUMERO.test('DEV-2026-····') && !FORME_DU_NUMERO.test('DEV-2026-0001')
    && !FORME_DU_NUMERO.test('DEV-2026-···'), '');
  verifier('E.4 marquesDeLaTete, en littéraux', egal(marquesDeLaTete(MARQUES_EXEMPLE), ['APERÇU — ce document n’est pas remis',
    'Document d’essai — sans valeur', 'Exemple — données inventées']) && egal(marquesDeLaTete({ apercu: MARQUES_ESSAI.apercu, essai: null }),
    ['APERÇU — ce document n’est pas remis']), '');
});

section('E.5 Les polices du document, lues dans TOUS ses objets');
await sousGarde('E.5', async () => {
  const cas5 = [
    ['Inter et Oswald (le PDF de Chromium)', TEMOIN, { issue: 'opus', noms: ['Inter-Regular', 'Oswald-SemiBold'], aucune: false, images: 0 }],
    ['les mêmes, dans des XObjects', TEMOIN_XOBJET, { issue: 'opus', noms: ['Inter-Regular', 'Oswald-SemiBold'], aucune: false, images: 0 }],
    ['une image seule', TEMOIN_IMAGE, { issue: 'aucune', noms: [], aucune: true, images: 2 }],
    ['Helvetica seule (une police standard)', TEMOIN_STANDARD, { issue: 'aucune', noms: [], aucune: true, images: 0, standard: ['Helvetica'] }],
    ['une police du téléphone', TEMOIN_AUTRE, { issue: 'telephone', noms: ['SFPro-Regular'], aucune: false, images: 0, autres: ['SFPro-Regular'] }],
    ['Inter sans Oswald', TEMOIN_INTER_SEUL, { issue: 'telephone', noms: ['Inter-Regular'], aucune: false, images: 0 }],
  ];
  const fautes = [];
  for (const [nom, octets, a] of cas5) {
    const t = await tamponEssai(octets);
    const p = t.polices;
    const ok = issueDesPolices(p) === a.issue && egal(p.noms, a.noms) && p.aucune === a.aucune && p.images === a.images
      && (!a.standard || egal(p.standard, a.standard)) && (!a.autres || egal(p.autres, a.autres));
    if (!ok) fautes.push(`${nom} : ${JSON.stringify(p)}`);
  }
  verifier('E.5 Inter + Oswald → « opus » (même dans des XObjects) ; une image seule ou une police standard seule → « aucune » ; '
    + 'une autre police → « telephone » ; le préfixe de sous-ensemble retiré', fautes.length === 0, fautes.join(' | '));
  const x = await PDFLib.PDFDocument.load(TEMOIN_XOBJET);
  const ressources = x.getPage(0).node.Resources();
  const policesDeLaPage = ressources && ressources.lookup(PDFLib.PDFName.of('Font'));
  verifier('E.5 le témoin XObject est bien un témoin : la PAGE n’a aucune police dans ses ressources',
    !policesDeLaPage || policesDeLaPage.entries().length === 0, String(policesDeLaPage));
  verifier('E.5 les 14 polices standard, en littéraux', egal(POLICES_STANDARD, ['Courier', 'Courier-Bold', 'Courier-Oblique', 'Courier-BoldOblique',
    'Helvetica', 'Helvetica-Bold', 'Helvetica-Oblique', 'Helvetica-BoldOblique', 'Times-Roman', 'Times-Bold', 'Times-Italic', 'Times-BoldItalic',
    'Symbol', 'ZapfDingbats']) && issueDesPolices(null) === 'aucune', '');
});

section('E.6 Les métadonnées : lues, et laissées telles quelles');
await sousGarde('E.6', async () => {
  const t = await tamponEssai(TEMOIN);
  const d = await PDFLib.PDFDocument.load(t.octets, { updateMetadata: false });
  verifier('E.6 Creator, Producer et Title lus avant la marque, et INCHANGÉS après', egal(t.metadonnees, META_TEMOIN)
    && d.getCreator() === 'Essai' && d.getProducer() === 'verifier-apercu' && d.getTitle() === 'Aperçu du devis', JSON.stringify(t.metadonnees));
});

section('E.7 Le déterminisme du tampon, et l’empreinte FNV-1a');
await sousGarde('E.7', async () => {
  const a = await tamponEssai(TEMOIN);
  const b = await tamponEssai(TEMOIN);
  verifier('E.7 deux tampons du même témoin : les MÊMES octets', Buffer.compare(Buffer.from(a.octets), Buffer.from(b.octets)) === 0,
    `${a.octets.length} / ${b.octets.length}`);
  verifier('E.7 FNV-1a 32 bits, les valeurs publiées : « » 811c9dc5, « a » e40c292c, « foobar » bf9cf968 — en chaîne et en octets',
    empreinteFnv1a('') === '811c9dc5' && empreinteFnv1a('a') === 'e40c292c' && empreinteFnv1a('foobar') === 'bf9cf968'
    && empreinteFnv1a(Uint8Array.from([0x61])) === 'e40c292c' && empreinteFnv1a(Buffer.from('foobar')) === 'bf9cf968',
    [empreinteFnv1a(''), empreinteFnv1a('a'), empreinteFnv1a('foobar')].join(' '));
  let e = null;
  try { empreinteFnv1a(42); } catch (x) { e = x; }
  verifier('E.7 ni chaîne ni octets : LÈVE', !!e, '');
  console.log(`  … empreinte du témoin fabriqué ici, tamponné : ${empreinteFnv1a(a.octets)} (${a.octets.length} octets).`);
});

/* ------------------------------------------------------------------ */
/*  E, SUR LES QUATRE PDF DE DONNÉES (K16) — deux PDF de Chromium,      */
/*  faits par la vraie chaîne avec les polices engendrées, le premier   */
/*  dont chaque page est un XObject de forme, comme iOS, et (M2, étape  */
/*  2a) l'exemple « une ligne » AVEC un logo, un PNG à palette, pour    */
/*  qu'un PDF de moteur porte une image (`generer-pdf-apercu.mjs`). Le  */
/*  logo y compte DEUX images : Chromium range le PNG et son masque de  */
/*  transparence (mesuré le 05/12/2026). Un PDF fabriqué par pdf-lib    */
/*  n'a ni les polices embarquées ni la structure d'un PDF de moteur :  */
/*  la propriété des polices ne s'y éprouve que dans son cas NÉGATIF.   */
/* ------------------------------------------------------------------ */
const PDF_DE_DONNEES = Object.freeze(['apercu-chromium-1.pdf', 'apercu-chromium-60.pdf', 'apercu-xobjet.pdf', 'apercu-chromium-logo.pdf']);
const DE_CHROMIUM = Object.freeze(['apercu-chromium-1.pdf', 'apercu-chromium-60.pdf', 'apercu-chromium-logo.pdf']);
/* Le nombre d'images que chacun porte (E.5) : écrit en toutes lettres. */
const IMAGES_DES_PDF = Object.freeze({
  'apercu-chromium-1.pdf': 0, 'apercu-chromium-60.pdf': 0, 'apercu-xobjet.pdf': 0, 'apercu-chromium-logo.pdf': 2,
});
const lirePdfDeDonnees = (nom) => readFileSync(`scripts/donnees/${nom}`);
const ORACLE_TETE = Object.freeze({
  essai: 'APERÇU — ce document n’est pas remis · Document d’essai — sans valeur',
  exemple: 'APERÇU — ce document n’est pas remis · Document d’essai — sans valeur · Exemple — données inventées',
});
const policesDeLaPage = (page) => {
  const r = page.node.Resources();
  const f = r && r.lookup(PDFLib.PDFName.of('Font'));
  return f ? f.entries().length : 0;
};

section('E.1 (données) Les quatre PDF : là, de la bonne nature ; le tampon garde le nombre et la taille de leurs pages');
await sousGarde('E.1', async () => {
  const sources = {};
  const absents = PDF_DE_DONNEES.filter((n) => !existsSync(`scripts/donnees/${n}`));
  verifier('E.1 scripts/donnees/ porte apercu-chromium-1.pdf, apercu-chromium-60.pdf, apercu-xobjet.pdf et apercu-chromium-logo.pdf',
    absents.length === 0, `manquent : ${absents.join(', ')} — npm run generer-pdf-apercu`);
  /* Et l'inverse (M2, étape 2a) : chaque PDF de `scripts/donnees/` est ici,
     sinon un PDF ajouté sans être jugé ne prouverait rien. */
  const surLeDisque = readdirSync('scripts/donnees').filter((n) => /\.pdf$/i.test(n)).sort();
  const horsDeLaListe = surLeDisque.filter((n) => !PDF_DE_DONNEES.includes(n));
  verifier('E.1 chaque PDF de scripts/donnees/ est dans PDF_DE_DONNEES (et donc jugé par E et figé par B.15)', horsDeLaListe.length === 0
    && egal(Object.keys(IMAGES_DES_PDF).sort(), [...PDF_DE_DONNEES].sort()), `hors de la liste : ${horsDeLaListe.join(', ')}`);
  if (absents.length) return;
  for (const n of PDF_DE_DONNEES) sources[n] = await PDFLib.PDFDocument.load(lirePdfDeDonnees(n), { updateMetadata: false });
  const un = sources['apercu-chromium-1.pdf'];
  const soixante = sources['apercu-chromium-60.pdf'];
  const x = sources['apercu-xobjet.pdf'];
  const avecLogo = sources['apercu-chromium-logo.pdf'];
  const tailles = (d) => d.getPages().map((p) => `${p.getWidth()}×${p.getHeight()}`);
  /* LES BORNES DE CHROMIUM (2c-2, cahier §7, EC20 — DÉCIDÉ le 30/11/2026,
     PDF refaits par Chromium 153) : « une page pour une ligne » de 2c-1 est
     TOMBÉE — un devis à un particulier porte maintenant ses blocs de droit
     et le formulaire de rétractation, seul sur sa page. Mesuré sur les
     fichiers refaits : 4 pages pour une ligne, 7 pour soixante, chacun sous
     60 Ko (39 553 et 54 424 octets). Ce sont des pages de CHROMIUM : celles
     de l'iPhone ne se voient que sur l'iPhone. Refaire ces PDF avec un autre
     Chromium peut changer ces nombres : on les réécrit alors en le
     décidant. */
  verifier('E.1 trois PDF de Chromium (Skia/PDF), titrés « Aperçu du devis » ; 4 pages pour une ligne, 7 pour soixante (bornes de '
    + 'Chromium, 30/11/2026), 4 pour une ligne avec un logo, de la même taille (M2, 05/12/2026) ; chacun sous 60 Ko',
  DE_CHROMIUM.every((n) => /^Skia\/PDF/.test(sources[n].getProducer() || '')
      && sources[n].getTitle() === 'Aperçu du devis' && lirePdfDeDonnees(n).length < 60000) && un.getPageCount() === 4
      && soixante.getPageCount() === 7 && avecLogo.getPageCount() === 4 && egal(tailles(avecLogo), tailles(un)),
  DE_CHROMIUM.map((n) => `${n} : ${sources[n].getProducer()}, ${sources[n].getPageCount()} p.`).join(' | '));
  verifier('E.1 la variante XObject : les pages du premier, de la même taille, et AUCUNE police dans les ressources de ses pages '
    + '(elles vivent dans les XObjects, comme sous iOS)', egal(tailles(x), tailles(un)) && x.getPages().every((p) => policesDeLaPage(p) === 0)
    && un.getPages().every((p) => policesDeLaPage(p) > 0), `${tailles(x)} / ${tailles(un)}`);
  const fautes = [];
  for (const n of PDF_DE_DONNEES) {
    const t = await tamponEssai(lirePdfDeDonnees(n));
    const relu = await PDFLib.PDFDocument.load(t.octets);
    const avant = sources[n].getPages().map((p) => ({ largeur: p.getMediaBox().width, hauteur: p.getMediaBox().height }));
    if (t.pages !== sources[n].getPageCount() || relu.getPageCount() !== t.pages || !egal(t.tailles, avant) || !egal(tailles(relu), tailles(sources[n]))) {
      fautes.push(`${n} : ${t.pages} / ${relu.getPageCount()} pages, ${JSON.stringify(t.tailles)}`);
    }
  }
  verifier('E.1 chacun tamponné : autant de pages, de la MÊME taille (595,92 × 841,92, celle de Chromium) — aucune ajoutée',
    fautes.length === 0, fautes.join(' | '));
});

section('E.2 (données) Chaque page des quatre PDF : la tête, la diagonale, « Page k sur N », et le contenu d’origine gardé');
await sousGarde('E.2', async () => {
  const fautes = [];
  let pages = 0;
  for (const n of PDF_DE_DONNEES) {
    for (const [textes, tete] of [[MARQUES_ESSAI, ORACLE_TETE.essai], [MARQUES_EXEMPLE, ORACLE_TETE.exemple]]) {
      const source = await PDFLib.PDFDocument.load(lirePdfDeDonnees(n), { updateMetadata: false });
      const t = await tamponEssai(lirePdfDeDonnees(n), { textes });
      const d = await PDFLib.PDFDocument.load(t.octets);
      const total = d.getPageCount();
      d.getPages().forEach((p, k) => {
        pages += 1;
        const c = contenuDeLaPage(d, p);
        const manque = [[tete, 'la tête'], ['APERÇU', 'la diagonale'], [`Devis DEV-2026-···· — Page ${k + 1} sur ${total}`, 'le pied']]
          .filter(([texte]) => !contientHex(c, texte)).map(([, quoi]) => quoi);
        const origine = contenuDeLaPage(source, source.getPage(k));
        if (origine.length < 20 || !c.includes(origine)) manque.push('le contenu d’origine');
        if (!/0\.8191\d*\s+0\.5735\d*\s+-0\.5735\d*\s+0\.8191\d*\s+[-\d.]+\s+[-\d.]+\s+(cm|Tm)\b/.test(c)) manque.push('la rotation de 35°');
        if (manque.length) fautes.push(`${n}, page ${k + 1} : ${manque.join(', ')}`);
      });
    }
  }
  verifier(`E.2 sur ${pages} pages tamponnées (deux jeux de marques) : la tête en toutes lettres, « APERÇU » à 35°, `
    + '« Devis DEV-2026-···· — Page k sur N », lus dans le flux DÉCODÉ, et le flux d’origine entier', fautes.length === 0 && pages >= 16,
  fautes.slice(0, 4).join(' | '));
});

section('E.5 (données) Les polices : Inter et Oswald embarquées par Chromium, lues aussi quand la page est un XObject');
await sousGarde('E.5', async () => {
  const fautes = [];
  for (const n of PDF_DE_DONNEES) {
    const t = await tamponEssai(lirePdfDeDonnees(n));
    const p = t.polices;
    if (issueDesPolices(p) !== 'opus' || !egal(p.noms, ['Inter-Bold', 'Inter-Regular', 'Oswald-SemiBold']) || p.images !== IMAGES_DES_PDF[n]
      || p.aucune !== false || !egal(p.autres, []) || !egal(p.standard, [])) fautes.push(`${n} : ${JSON.stringify(p)}`);
    /* Et le PDF TAMPONNÉ garde ses images (M2, S89) : `t.polices` est lu
       AVANT le tampon ; on relit ce qui sort. */
    const apres = policesDuDocument(PDFLib, await PDFLib.PDFDocument.load(t.octets, { updateMetadata: false }));
    if (apres.images !== IMAGES_DES_PDF[n]) fautes.push(`${n}, tamponné : ${apres.images} image(s) au lieu de ${IMAGES_DES_PDF[n]}`);
  }
  verifier('E.5 les quatre → « opus » : Inter-Bold, Inter-Regular, Oswald-SemiBold, aucune autre ; aucune image, sauf le PDF au logo '
    + '(images: 2, le PNG et son masque), AVANT et APRÈS le tampon — la variante XObject comprise (lue dans TOUS les objets, pas dans les ressources des pages)',
  fautes.length === 0, fautes.join(' | '));
});

section('E.6 (données) Les métadonnées des PDF de Chromium : lues, et laissées telles quelles');
await sousGarde('E.6', async () => {
  const fautes = [];
  for (const n of DE_CHROMIUM) {
    const t = await tamponEssai(lirePdfDeDonnees(n));
    const d = await PDFLib.PDFDocument.load(t.octets, { updateMetadata: false });
    const m = t.metadonnees;
    if (m.titre !== 'Aperçu du devis' || !/^Skia\/PDF/.test(m.producteur || '') || !/Chrome/.test(m.createur || '')
      || d.getTitle() !== m.titre || d.getProducer() !== m.producteur || d.getCreator() !== m.createur) fautes.push(`${n} : ${JSON.stringify(m)}`);
  }
  verifier('E.6 Title « Aperçu du devis » (le <title> du gabarit), Producer Skia/PDF, Creator Chrome : lus, et INCHANGÉS par le tampon',
    fautes.length === 0, fautes.join(' | '));
});

section('E.7 (données) Le déterminisme du tampon sur les quatre, et l’empreinte FNV-1a du témoin (K9)');
await sousGarde('E.7', async () => {
  const fautes = [];
  for (const n of PDF_DE_DONNEES) {
    const a = await tamponEssai(lirePdfDeDonnees(n));
    const b = await tamponEssai(lirePdfDeDonnees(n));
    if (Buffer.compare(Buffer.from(a.octets), Buffer.from(b.octets)) !== 0) fautes.push(n);
  }
  verifier('E.7 deux tampons de chacun des quatre : les MÊMES octets', fautes.length === 0, fautes.join(' | '));
  const temoin = await tamponEssai(lirePdfDeDonnees('apercu-chromium-1.pdf'));
  console.log(`  … le témoin (apercu-chromium-1.pdf, marques d’essai), tamponné : FNV-1a ${empreinteFnv1a(temoin.octets)}, `
    + `${temoin.octets.length} octets — la valeur que les Détails doivent montrer sous Hermes (figée en B.15).`);
});

/* ================================================================== */
/*  F. LA FABRICATION — de faux outils, une fausse horloge, le VRAI      */
/*     tampon                                                           */
/* ================================================================== */

/* Une horloge qu'on avance à la main : `attendre(ms)` ne finit que quand on
   l'a avancée d'autant. */
function creerHorloge(depart = MAINTENANT) {
  let t = depart;
  const attentes = [];
  return {
    maintenant: () => t,
    attendre: (ms) => new Promise((r) => { attentes.push({ a: t + ms, r }); }),
    avancer: (ms) => {
      t += ms;
      attentes.filter((x) => x.a <= t).forEach((x) => { attentes.splice(attentes.indexOf(x), 1); x.r(); });
    },
  };
}
const vider = async (n = 40) => { for (let k = 0; k < n; k += 1) await new Promise((r) => { setImmediate(r); }); };
const differe = () => {
  let tenir = null;
  let lacher = null;
  const promesse = new Promise((r, j) => { tenir = r; lacher = j; });
  return { promesse, tenir, lacher };
};
const DOSSIER_APERCU = 'file:///docs/apercu-devis';
const DOSSIER_IMPRESSION = 'file:///cache/Print';
/* De faux outils : un disque en mémoire (un dossier doit être CRÉÉ avant
   qu'on y écrive), et chaque appel noté. */
function creerOutils(o = {}) {
  const fichiers = new Map(o.fichiers || []);
  const dossiers = new Set();
  const appels = [];
  const horloge = o.horloge || creerHorloge();
  let id = 0;
  let bruts = 0;
  const outils = {
    pdfLib: Object.prototype.hasOwnProperty.call(o, 'pdfLib') ? o.pdfLib : PDFLib,
    dossierApercu: DOSSIER_APERCU,
    dossierImpression: DOSSIER_IMPRESSION,
    imprimer: async (options) => {
      appels.push(['imprimer', options]);
      if (o.imprimer) return o.imprimer(options, fichiers);
      bruts += 1;
      const uri = `${DOSSIER_IMPRESSION}/brut-${bruts}.pdf`;
      fichiers.set(uri, o.pdf || TEMOIN);
      return { uri, numberOfPages: o.pages ?? 2 };
    },
    lireOctets: async (uri) => {
      appels.push(['lireOctets', uri]);
      if (o.lireOctets) return o.lireOctets(uri);
      if (!fichiers.has(uri)) throw new Error(`absent : ${uri}`);
      return fichiers.get(uri);
    },
    creerDossier: (d) => { appels.push(['creerDossier', d]); dossiers.add(d); },
    ecrire: async (uri, octets) => {
      appels.push(['ecrire', uri]);
      if (o.ecrire) return o.ecrire(uri);
      if (!dossiers.has(uri.slice(0, uri.lastIndexOf('/')))) throw new Error('le dossier n’existe pas');
      fichiers.set(uri, octets);
      return undefined;
    },
    effacer: (uri) => {
      appels.push(['effacer', uri]);
      if (o.effacer) o.effacer(uri);
      fichiers.delete(uri);
    },
    lister: (d) => {
      appels.push(['lister', d]);
      if (o.lister) return o.lister(d);
      return [...fichiers.keys()].filter((u) => u.startsWith(`${d}/`));
    },
    existe: (uri) => fichiers.has(uri),
    maintenant: horloge.maintenant,
    attendre: horloge.attendre,
    nouvelId: () => { id += 1; return `id-${id}`; },
  };
  (o.retirer || []).forEach((k) => { delete outils[k]; });
  return { outils, fichiers, dossiers, appels, horloge };
}
const fabriquerEssai = (fab) => fab.fabriquer({ html: '<!doctype html>', textes: MARQUES_ESSAI, numeroAffiche: 'DEV-2026-····' });

section('F.1 Le chemin nominal : la mise en page en A4, le brut effacé, le dossier créé, l’aperçu marqué');
await sousGarde('F.1', async () => {
  const f = creerOutils({ fichiers: [[`${DOSSIER_APERCU}/ancien.pdf`, TEMOIN], [`${DOSSIER_IMPRESSION}/vieux.pdf`, TEMOIN]] });
  const fab = creerFabrique(f.outils);
  const r = await fabriquerEssai(fab);
  const imp = f.appels.find(([n]) => n === 'imprimer');
  verifier('F.1 l’impression reçoit EXACTEMENT { html, width 595,28, height 841,89, margins 56,69 / 42,52 / 56,69 / 42,52, base64: false } — '
    + 'ni format, ni useMarkupFormatter', !!imp && egal(imp[1], { html: '<!doctype html>', width: 595.28, height: 841.89,
    margins: { top: 56.69, right: 42.52, bottom: 56.69, left: 42.52 }, base64: false }), JSON.stringify(imp && imp[1]));
  const ordre = (nom) => f.appels.findIndex(([n]) => n === nom);
  verifier('F.1 réussi : l’aperçu rangé dans apercu-devis/id-1.pdf, deux pages, le brut EFFACÉ et dit « pas encore là »',
    r.ok === true && r.uri === `${DOSSIER_APERCU}/id-1.pdf` && r.pages === 2 && r.pagesTelephone === 2 && f.fichiers.has(r.uri)
    && !f.fichiers.has(`${DOSSIER_IMPRESSION}/brut-1.pdf`) && r.brutEncoreLa === false && r.octets === f.fichiers.get(r.uri).length,
    JSON.stringify({ ...r, polices: undefined }));
  verifier('F.1 la purge d’abord (l’ancien aperçu et le vieux brut partis), puis la mise en page ; le dossier CRÉÉ avant l’écriture',
    !f.fichiers.has(`${DOSSIER_APERCU}/ancien.pdf`) && !f.fichiers.has(`${DOSSIER_IMPRESSION}/vieux.pdf`) && ordre('lister') < ordre('imprimer')
    && ordre('creerDossier') >= 0 && ordre('creerDossier') < ordre('ecrire'), JSON.stringify(f.appels.map(([n]) => n)));
  const relu = await PDFLib.PDFDocument.load(f.fichiers.get(r.uri));
  verifier('F.1 le fichier rangé est le PDF MARQUÉ (« Page 2 sur 2 » sur sa page 2)', relu.getPageCount() === 2
    && contientHex(contenuDeLaPage(relu, relu.getPage(1)), 'Devis DEV-2026-···· — Page 2 sur 2'), '');
  verifier('F.1 les durées de chaque étape, les polices et les métadonnées sont rendues', egal(Object.keys(r.durees).sort(),
    ['ecriture', 'marque', 'miseEnPage', 'purge', 'relecture', 'total']) && issueDesPolices(r.polices) === 'opus' && egal(r.metadonnees, META_TEMOIN)
    && fab.enCours() === null, JSON.stringify(r.durees));
  verifier('F.1 les outils requis, en littéraux ; les délais, 60 s et 90 s (« jusqu’à une minute », dit l’écran)', egal(OUTILS_REQUIS, ['imprimer', 'lireOctets', 'creerDossier',
    'ecrire', 'effacer', 'lister', 'existe', 'maintenant', 'attendre', 'nouvelId']) && DELAI_DOUX === 60000 && DELAI_DUR === 90000, '');
});
/* ------------------------------------------------------------------ */
/*  L'ARBRE DES ENVELOPPES (F.2, G.3, G.4, H.2 à H.4, I.1)             */
/* ------------------------------------------------------------------ */
/* Les enveloppes chargent React Native : `node` ne les ouvre pas. On les
   LIT, par l'arbre de TypeScript (un commentaire qui nomme un module ne
   compte pas, une forme écrite sur trois lignes se voit). */
const arbreDe = (f) => ts.createSourceFile(f, lire(f), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
function noeudsDe(racine, garder) {
  const r = [];
  const v = (n) => { if (garder(n)) r.push(n); ts.forEachChild(n, v); };
  v(racine);
  return r;
}
const estAppelDe = (n, nom) => ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === nom;
const premierArgument = (n) => (n.arguments[0] && ts.isStringLiteralLike(n.arguments[0]) ? n.arguments[0].text : null);
const fonctionDe = (n) => { for (let p = n.parent; p; p = p.parent) if (ts.isFunctionLike(p)) return p; return null; };
/* La première INSTRUCTION qui contient un nœud — le chemin que suit Metro
   (`isOptionalDependency`) : un `if` sans accolades est une instruction. */
const instructionDe = (n) => {
  for (let p = n.parent; p; p = p.parent) if (/Statement$/.test(ts.SyntaxKind[p.kind])) return p;
  return null;
};
const importsStatiquesDe = (sf) => sf.statements
  .filter((s) => (ts.isImportDeclaration(s) || ts.isExportDeclaration(s)) && s.moduleSpecifier)
  .map((s) => s.moduleSpecifier.text);
const requiresDe = (racine) => noeudsDe(racine, (n) => estAppelDe(n, 'require') && premierArgument(n) !== null);
const balisesJsx = (sf, nom) => noeudsDe(sf, (n) => (ts.isJsxSelfClosingElement(n) || ts.isJsxOpeningElement(n))
  && n.tagName.getText(sf) === nom);
const attributDe = (el, nom) => el.attributes.properties.find((a) => ts.isJsxAttribute(a) && a.name.getText() === nom) || null;
/* Le texte d'une fonction `const nom = … => { … };` de la saisie, sans
   commentaires et les blancs réduits : une fonction FIGÉE se compare ainsi. */
const reduit = (t) => sansCommentaires(t).replace(/\s+/g, ' ').trim();
function constanteDe(code, nom) {
  const debut = code.indexOf(`\n  const ${nom} = `);
  if (debut < 0) return null;
  const fin = code.indexOf('\n  };\n', debut);
  return fin < 0 ? null : code.slice(debut + 1, fin + 5);
}

section('F.2 L’enveloppe du téléphone (devis-pdf.js) : pdf-lib et expo-print chargés au geste, dans la forme que Metro tient pour facultative');
await sousGarde('F.2', async () => {
  const f = 'src/lib/devis-pdf.js';
  const sf = arbreDe(f);
  const req = requiresDe(sf);
  const de = (m) => req.filter((n) => premierArgument(n) === m);

  const pdf = de('@cantoo/pdf-lib');
  const formePdf = pdf.length === 1 && (() => {
    const st = instructionDe(pdf[0]);
    const bloc = st && st.parent;
    return !!bloc && ts.isBlock(bloc) && ts.isTryStatement(bloc.parent) && bloc.parent.tryBlock === bloc && !!fonctionDe(bloc.parent);
  })();
  verifier('F.2 `require(\'@cantoo/pdf-lib\')` : UN seul, dans une instruction enfant DIRECTE du bloc d’un `try` (jamais derrière '
    + 'un `if` à accolades, jamais dans le `finally`), dans une fonction (D29)', formePdf,
  pdf.map((n) => (instructionDe(n) ? instructionDe(n).getText(sf) : '?')).join(' | ') || 'aucun');

  const impression = de('expo-print');
  const fonction = impression.length === 1 ? fonctionDe(impression[0]) : null;
  const sonde = fonction ? noeudsDe(fonction, (n) => estAppelDe(n, 'requireOptionalNativeModule') && premierArgument(n) === 'ExpoPrint') : [];
  verifier('F.2 `require(\'expo-print\')` : UN seul, dans une fonction, APRÈS `requireOptionalNativeModule(\'ExpoPrint\')` dans la même',
    !!fonction && sonde.length === 1 && sonde[0].getStart(sf) < impression[0].getStart(sf), `${impression.length} require, ${sonde.length} sonde`);

  const interdits = ['expo-print', 'react-native-webview', '@cantoo/pdf-lib', 'react-native-share'];
  const enHaut = importsStatiquesDe(sf).filter((m) => interdits.includes(m) || /polices-devis|apercu-exemples|pdf-temoin|empreintes-apercu/.test(m));
  const auModule = req.filter((n) => !fonctionDe(n)).map((n) => premierArgument(n));
  verifier('F.2 devis-pdf.js n’importe en haut ni expo-print, ni react-native-webview, ni pdf-lib, ni les polices, les exemples, le '
    + 'témoin ou le calcul des empreintes ; aucun `require` au niveau du module', enHaut.length === 0 && auModule.length === 0, [...enHaut, ...auModule].join(', '));

  const formateurs = ['src/lib/devis-pdf.js', 'src/lib/fabrication-apercu.js'].flatMap((x) => {
    const a = arbreDe(x);
    return noeudsDe(a, (n) => ((ts.isPropertyAssignment(n) || ts.isShorthandPropertyAssignment(n))
      && ['format', 'useMarkupFormatter'].includes(n.name.getText(a))) || (ts.isIdentifier(n) && n.text === 'useMarkupFormatter'))
      .map((n) => `${x} : ${n.getText(a).slice(0, 50)}`);
  });
  verifier('F.2 ni `useMarkupFormatter`, ni `format` passés à l’impression (les mesures de `format-a4.js` décident seules)',
    formateurs.length === 0, formateurs.join(' | '));

  /* Les deux enveloppes rendent les MÊMES noms : `devis-pdf` s'importe SANS
     extension, et Metro prend l'une ou l'autre selon la plateforme (K12). */
  const exportes = (a) => a.statements.filter((s) => (ts.isFunctionDeclaration(s) || ts.isVariableStatement(s))
    && (s.modifiers || []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword))
    .flatMap((s) => (ts.isFunctionDeclaration(s) ? [s.name.text] : s.declarationList.declarations.map((d) => d.name.getText(a))))
    .sort();
  const web = arbreDe('src/lib/devis-pdf.web.js');
  verifier('F.2 devis-pdf.web.js rend les MÊMES noms que devis-pdf.js', egal(exportes(sf), exportes(web)),
    `${exportes(sf).join(', ')} / ${exportes(web).join(', ')}`);
  const webInterdits = [...importsStatiquesDe(web), ...requiresDe(web).map(premierArgument)]
    .filter((m) => [...interdits, 'expo-file-system', 'expo', 'react-native'].includes(m));
  verifier('F.2 devis-pdf.web.js ne nomme ni expo-print, ni react-native-webview, ni pdf-lib, ni expo-file-system',
    webInterdits.length === 0, webInterdits.join(', '));

  const W = await import(pathToFileURL(path.resolve('src/lib/devis-pdf.web.js')).href);
  const fw = W.fabriqueDuTelephone();
  const r = await fw.fabriquer({ html: '<p>x</p>' });
  const rv = await fw.fabriquerLeDevisValide({ html: '<p>x</p>' });
  verifier('F.2 la fabrique du navigateur, jouée : `surLeWeb`, aucune fabrication (l’étape `web`, pour l’aperçu comme pour un devis '
    + 'validé), rien à effacer, aucune empreinte',
    fw.surLeWeb === true && r.ok === false && r.etape === 'web' && rv.ok === false && rv.etape === 'web' && fw.enCours() === null
    && W.effacerApercu('file:///x.pdf') === false
    && W.purgerApercus() === 0 && (await W.empreintesDuTelephone()) === null, JSON.stringify([r, rv]));

  /* LES VRAIS OUTILS DU TÉLÉPHONE, FIGÉS PAR L'ARBRE (relecture « contrôles »
     du 27/11) : F.1 joue la fabrique avec des faux, F.2 ne lisait que la
     forme des `require`. Un effacement neutralisé laissait sur le téléphone
     le PDF brut d'expo-print — sans la marque « APERÇU », avec le nom et
     l'adresse du client —, et plus aucun aperçu ne se purgeait, sans qu'un
     contrôle rougisse. Chaque clé de l'objet rendu, avec le texte EXACT de sa
     valeur ; et les deux fonctions de nettoyage, ENTIÈRES. */
  const OUTILS_FIGES = {
    imprimer: '(options) => impression.printToFileAsync(options)',
    lireOctets: '(uri) => new File(uri).bytes()',
    creerDossier: '(uri) => { new Directory(uri).create({ intermediates: true, idempotent: true }); }',
    ecrire: '(uri, octets) => { new File(uri).write(octets); }',
    effacer: 'effacerFichier',
    lister: 'listerDossier',
    existe: '(uri) => new File(uri).exists',
    pdfLib: 'get pdfLib() { return modulePdf(); }',
    maintenant: '() => Date.now()',
    attendre: '(ms) => new Promise((resoudre) => { setTimeout(resoudre, ms); })',
    nouvelId: '() => nouvelIdentifiant() || `apercu-${Date.now()}`',
    dossierApercu: 'new Directory(Paths.cache, \'apercu-devis\').uri',
    dossierImpression: 'new Directory(Paths.cache, \'Print\').uri',
    /* 2c-3b-2 (cahier 2c-3b §4.4) : le fichier voisin d'un devis validé, et
       son dossier — que la purge ne nomme pas. */
    ecrireTexte: '(uri, texte) => { new File(uri).write(texte); }',
    dossierValides: 'new Directory(Paths.cache, \'devis-valides\').uri',
  };
  const fnOutils = sf.statements.find((s) => ts.isFunctionDeclaration(s) && s.name && s.name.text === 'outilsDuTelephone');
  const retours = fnOutils ? noeudsDe(fnOutils, (n) => ts.isReturnStatement(n) && !!n.expression && ts.isObjectLiteralExpression(n.expression)) : [];
  const vus = {};
  if (retours.length === 1) {
    for (const prop of retours[0].expression.properties) {
      const nom = prop.name ? prop.name.getText(sf) : '?';
      vus[nom] = reduit(ts.isPropertyAssignment(prop) ? prop.initializer.getText(sf) : prop.getText(sf));
    }
  }
  const attendus = Object.fromEntries(Object.entries(OUTILS_FIGES).map(([k, v]) => [k, reduit(v)]));
  verifier('F.2 `outilsDuTelephone()` rend UN objet, figé clé par clé (l’effacement, la purge, le dossier créé `idempotent`, l’écriture)',
    retours.length === 1 && egal(vus, attendus), JSON.stringify(Object.keys(vus).filter((k) => vus[k] !== attendus[k])));
  const FONCTIONS_FIGEES = {
    effacerFichier: 'function effacerFichier(uri) { try { const f = new File(uri); if (f.exists) f.delete(); } catch (e) { /* rien */ } }',
    listerDossier: 'function listerDossier(uri) { try { return new Directory(uri).list().map((x) => x.uri); } catch (e) { return []; } }',
  };
  const corpsFaux = Object.entries(FONCTIONS_FIGEES).filter(([nom, texte]) => {
    const fn = sf.statements.find((s) => ts.isFunctionDeclaration(s) && s.name && s.name.text === nom);
    return !fn || reduit(fn.getText(sf)) !== reduit(texte);
  }).map(([nom]) => nom);
  verifier('F.2 `effacerFichier` et `listerDossier`, ENTIÈRES (un fichier qui existe est effacé ; un dossier absent, c’est « rien »)',
    corpsFaux.length === 0, corpsFaux.join(', '));
});

section('F.3 Chaque échec a son étape et sa phrase, en toutes lettres');
await sousGarde('F.3', async () => {
  const P = {
    module: '[module] Cette version d’Opus ne sait pas encore fabriquer un aperçu : mettez Opus à jour.',
    moduleAbsent: '[module] Le module des PDF manque à ce paquet d’Opus : sur l’ordinateur, arrêtez le serveur (Ctrl+C), '
      + 'lancez « npm ci », puis « npx expo start -c ».',
    tropLong: '[mise en page] Le téléphone met trop longtemps à fabriquer les pages.',
    rendu: '[mise en page] Le téléphone n’a pas pu fabriquer les pages.',
    vide: '[mise en page] Le téléphone a rendu un document vide.',
    lecture: '[lecture] Le document fabriqué n’a pas pu être relu.',
    marque: '[marque sur chaque page] L’aperçu n’a pas pu être marqué sur chaque page : il n’est pas montré.',
    ecriture: '[écriture] L’aperçu n’a pas pu être rangé sur le téléphone.',
  };
  verifier('F.3 les phrases de la fabrication, en toutes lettres', egal(PHRASES_DE_LA_FABRICATION, P), JSON.stringify(PHRASES_DE_LA_FABRICATION));
  const brutVide = (pages) => (options, fichiers) => { fichiers.set(`${DOSSIER_IMPRESSION}/b.pdf`, TEMOIN); return { uri: `${DOSSIER_IMPRESSION}/b.pdf`, numberOfPages: pages }; };
  const CAS_F = [
    ['l’impression ne rend rien', { imprimer: () => undefined }, 'validité', P.vide],
    ['une adresse qui n’est pas une chaîne', { imprimer: () => ({ uri: 3, numberOfPages: 2 }) }, 'validité', P.vide],
    ['zéro page annoncée', { imprimer: brutVide(0) }, 'validité', P.vide, { efface: `${DOSSIER_IMPRESSION}/b.pdf` }],
    ['pdf-lib absent du paquet', { pdfLib: { absent: true, erreur: new Error('Cannot find module \'@cantoo/pdf-lib\'') } }, 'module',
      P.moduleAbsent, { detail: /Cannot find module/, sansImpression: true }],
    ['pdf-lib absent du paquet (Metro)', { pdfLib: { absent: true, erreur: new Error('Requiring unknown module "1234".') } }, 'module',
      P.moduleAbsent, { detail: /Requiring unknown module/, sansImpression: true }],
    ['pdf-lib qui plante à son chargement', { pdfLib: { absent: true, erreur: new TypeError('undefined is not a function') } }, 'module',
      P.module, { detail: /undefined is not a function/, sansImpression: true }],
    ['pdf-lib qui lève', { pdfLib: { ...PDFLib, PDFDocument: { load: async () => { throw new Error('casse'); } } } }, 'marque', P.marque,
      { efface: `${DOSSIER_IMPRESSION}/brut-1.pdf`, sansEcriture: true }],
    ['l’impression lève', { imprimer: () => { throw new Error('WKWebView'); } }, 'mise en page', P.rendu, { detail: /WKWebView/ }],
    ['la relecture lève', { lireOctets: () => { throw new Error('illisible'); } }, 'lecture', P.lecture, { efface: `${DOSSIER_IMPRESSION}/brut-1.pdf` }],
    ['la relecture ne rend aucun octet', { lireOctets: () => new Uint8Array(0) }, 'lecture', P.lecture],
    ['l’écriture lève', { ecrire: () => { throw new Error('disque plein'); } }, 'écriture', P.ecriture, { efface: `${DOSSIER_APERCU}/id-1.pdf` }],
    ['un PDF de zéro page derrière une page annoncée', { pdf: ZERO_PAGE, pages: 1 }, 'marque', P.vide],
    ['aucun outil', null, 'module', P.module, { detail: /aucun outil/ }],
    ['un outil manque', { retirer: ['nouvelId'] }, 'module', P.module, { detail: /outils absents : nouvelId/ }],
  ];
  const fautes = [];
  for (const [nom, o, etape, phrase, plus = {}] of CAS_F) {
    const f = o === null ? null : creerOutils(o);
    const r = await fabriquerEssai(creerFabrique(f ? f.outils : null));
    const noms = f ? f.appels.map(([n]) => n) : [];
    const ecarts = [];
    if (r.ok !== false || r.etape !== etape || r.phrase !== phrase) ecarts.push(`${r.etape} « ${r.phrase} »`);
    if (plus.detail && !plus.detail.test(String(r.detail))) ecarts.push(`détail « ${r.detail} »`);
    if (plus.efface && !f.appels.some(([n, u]) => n === 'effacer' && u === plus.efface)) ecarts.push(`${plus.efface} pas effacé`);
    if (plus.sansImpression && noms.includes('imprimer')) ecarts.push('l’impression a été appelée');
    if (plus.sansEcriture && noms.includes('ecrire')) ecarts.push('quelque chose a été écrit');
    if (f && [...f.fichiers.keys()].some((u) => u.startsWith(`${DOSSIER_APERCU}/`))) ecarts.push('un aperçu reste rangé');
    if (ecarts.length) fautes.push(`${nom} : ${ecarts.join(', ')}`);
  }
  verifier(`F.3 ${CAS_F.length} échecs : l’étape, la phrase EXACTE, le détail, le brut effacé, aucun aperçu laissé`, fautes.length === 0,
    fautes.join(' | '));
  const sansEffacer = creerOutils({ effacer: () => { throw new Error('verrouillé'); } });
  const r1 = await fabriquerEssai(creerFabrique(sansEffacer.outils));
  verifier('F.3 un effacement qui lève ne fait pas perdre l’aperçu — et le brut est dit « encore là »', r1.ok === true && r1.brutEncoreLa === true,
    JSON.stringify({ ok: r1.ok, brutEncoreLa: r1.brutEncoreLa }));
  const sansLister = creerOutils({ lister: () => { throw new Error('pas de dossier'); } });
  const r2 = await fabriquerEssai(creerFabrique(sansLister.outils));
  verifier('F.3 une purge qui lève ne fait pas perdre l’aperçu', r2.ok === true, JSON.stringify({ ok: r2.ok, etape: r2.etape }));
});

section('F.4 Le délai doux (60 s) : l’échec dit, le verrou TENU, le brut tardif effacé à son arrivée');
await sousGarde('F.4', async () => {
  const rendu = differe();
  const f = creerOutils({ imprimer: () => rendu.promesse });
  const fab = creerFabrique(f.outils);
  const p = fabriquerEssai(fab);
  await vider();
  const avant = fab.enCours();
  f.horloge.avancer(59999);
  await vider();
  const encore = await Promise.race([p.then(() => 'fini'), vider(5).then(() => 'en cours')]);
  f.horloge.avancer(1);
  const r = await p;
  const tenu = fab.enCours() !== null;
  f.fichiers.set(`${DOSSIER_IMPRESSION}/tard.pdf`, TEMOIN);
  rendu.tenir({ uri: `${DOSSIER_IMPRESSION}/tard.pdf`, numberOfPages: 2 });
  await vider();
  verifier('F.4 à 59,999 s rien ; à 60 s « [mise en page] Le téléphone met trop longtemps à fabriquer les pages. »',
    avant !== null && encore === 'en cours' && r.ok === false && r.etape === 'mise en page'
    && r.phrase === '[mise en page] Le téléphone met trop longtemps à fabriquer les pages.', `${encore} ${r.etape} ${r.phrase}`);
  verifier('F.4 le verrou reste TENU tant que le rendu tourne ; à son arrivée, son fichier est effacé et le verrou rendu',
    tenu && !f.fichiers.has(`${DOSSIER_IMPRESSION}/tard.pdf`) && fab.enCours() === null
    && !f.appels.some(([n]) => n === 'ecrire'), `${tenu} ${f.fichiers.has(`${DOSSIER_IMPRESSION}/tard.pdf`)} ${fab.enCours()}`);
});

section('F.5 Le délai dur (90 s) : un rendu qui ne revient jamais rend le verrou');
await sousGarde('F.5', async () => {
  let premiers = 0;
  const f = creerOutils({
    imprimer: (options, fichiers) => {
      premiers += 1;
      if (premiers === 1) return new Promise(() => {});
      fichiers.set(`${DOSSIER_IMPRESSION}/b2.pdf`, TEMOIN);
      return { uri: `${DOSSIER_IMPRESSION}/b2.pdf`, numberOfPages: 2 };
    },
  });
  const fab = creerFabrique(f.outils);
  const p = fabriquerEssai(fab);
  await vider();
  f.horloge.avancer(60000);
  const r = await p;
  await vider();
  f.horloge.avancer(29999);
  await vider();
  const tenuA89 = fab.enCours() !== null;
  f.horloge.avancer(1);
  await vider();
  const libreA90 = fab.enCours() === null;
  const r2 = await fabriquerEssai(fab);
  verifier('F.5 refus à 60 s ; verrou tenu jusqu’à 89,999 s, rendu à 90 s ; un nouvel aperçu se fabrique ensuite',
    r.etape === 'mise en page' && tenuA89 && libreA90 && r2.ok === true, `${r.etape} ${tenuA89} ${libreA90} ${r2.ok}`);
});

section('F.6 Deux aperçus demandés coup sur coup : un rendu à la fois');
await sousGarde('F.6', async () => {
  let actifs = 0;
  let maximum = 0;
  let n = 0;
  const f = creerOutils({
    imprimer: async (options, fichiers) => {
      actifs += 1;
      maximum = Math.max(maximum, actifs);
      n += 1;
      const uri = `${DOSSIER_IMPRESSION}/b${n}.pdf`;
      fichiers.set(uri, TEMOIN);
      await vider(5);
      actifs -= 1;
      return { uri, numberOfPages: 2 };
    },
  });
  const fab = creerFabrique(f.outils);
  const a = fabriquerEssai(fab);
  const tenu = fab.enCours() !== null;
  const b = fabriquerEssai(fab);
  const [ra, rb] = await Promise.all([a, b]);
  verifier('F.6 le verrou est pris dès l’appel ; les deux rendus passent l’un APRÈS l’autre ; deux aperçus distincts',
    tenu && maximum === 1 && n === 2 && ra.ok && rb.ok && ra.uri !== rb.uri && fab.enCours() === null, `${tenu} max ${maximum} n ${n}`);
  verifier('F.6 le second aperçu a purgé le premier (un seul aperçu sur le téléphone)', !f.fichiers.has(ra.uri) && f.fichiers.has(rb.uri), '');
});

section('F.7 La purge : apercu-devis/ entier, les seuls .pdf de l’impression, jamais d’erreur');
await sousGarde('F.7', async () => {
  const f = creerOutils({
    fichiers: [[`${DOSSIER_APERCU}/a.pdf`, TEMOIN], [`${DOSSIER_APERCU}/b.pdf`, TEMOIN], [`${DOSSIER_IMPRESSION}/x.pdf`, TEMOIN],
      [`${DOSSIER_IMPRESSION}/y.txt`, TEMOIN], ['file:///docs/autre/z.pdf', TEMOIN]],
  });
  const fab = creerFabrique(f.outils);
  const n = fab.purger();
  verifier('F.7 trois fichiers effacés ; y.txt et autre/z.pdf restent', n === 3 && egal([...f.fichiers.keys()].sort(),
    [`${DOSSIER_IMPRESSION}/y.txt`, 'file:///docs/autre/z.pdf'].sort()), JSON.stringify([...f.fichiers.keys()]));
  const absents = creerOutils({ lister: () => { throw new Error('dossier absent'); } });
  let e = null;
  let m = null;
  try { m = creerFabrique(absents.outils).purger(); } catch (x) { e = x; }
  const sansOutils = creerFabrique(null);
  verifier('F.7 un dossier absent, ou aucun outil : la purge rend 0 et ne lève pas', e === null && m === 0 && sansOutils.purger() === 0
    && sansOutils.effacer('file:///x.pdf') === false, String(e));
});

/* ================================================================== */
/*  G. LES RÉGLAGES DE L'AFFICHEUR                                      */
/* ================================================================== */

section('G.1 Les réglages de la WebView, par VALEUR');
verifier('G.1 originWhitelist [*], allowsLinkPreview faux, textInteractionEnabled faux, menuItems [], dataDetectorTypes none, '
  + 'incognito vrai, javaScriptEnabled faux — et rien d’autre', egal(PROPS_AFFICHEUR, {
  originWhitelist: ['*'], allowsLinkPreview: false, textInteractionEnabled: false, menuItems: [], dataDetectorTypes: 'none', incognito: true,
  javaScriptEnabled: false,
}) && Object.isFrozen(PROPS_AFFICHEUR) && Object.isFrozen(PROPS_AFFICHEUR.originWhitelist) && Object.isFrozen(PROPS_AFFICHEUR.menuItems)
  && ['allowingReadAccessToURL', 'allowFileAccess', 'allowFileAccessFromFileURLs', 'allowUniversalAccessFromFileURLs',
    'onShouldStartLoadWithRequest', 'source', 'injectedJavaScript'].every((k) => !(k in PROPS_AFFICHEUR)) && DELAI_AFFICHAGE === 10000,
JSON.stringify(PROPS_AFFICHEUR));

section('G.2 L’adresse permise : le fichier de l’aperçu, et lui seul');
await sousGarde('G.2', async () => {
  const ATTENDUE = 'file:///var/mobile/Containers/Data/Application/ABC/Documents/apercu-devis/id-1.pdf';
  const TABLE = [
    ['la même', ATTENDUE, ATTENDUE, true],
    ['sans file://', '/var/mobile/Containers/Data/Application/ABC/Documents/apercu-devis/id-1.pdf', ATTENDUE, true],
    ['avec /private devant /var', 'file:///private/var/mobile/Containers/Data/Application/ABC/Documents/apercu-devis/id-1.pdf', ATTENDUE, true],
    ['une espace écrite %20', 'file:///var/Mes%20Docs/id-1.pdf', 'file:///var/Mes Docs/id-1.pdf', true],
    ['un autre fichier du même dossier', 'file:///var/mobile/Containers/Data/Application/ABC/Documents/apercu-devis/id-2.pdf', ATTENDUE, false],
    ['le dossier seul', 'file:///var/mobile/Containers/Data/Application/ABC/Documents/apercu-devis/', ATTENDUE, false],
    ['une page web au même chemin', 'https://exemple.test/var/mobile/Containers/Data/Application/ABC/Documents/apercu-devis/id-1.pdf', ATTENDUE, false],
    ['about:blank', 'about:blank', ATTENDUE, false],
    ['une adresse vide', '', ATTENDUE, false],
    ['rien', null, ATTENDUE, false],
    ['un nombre', 42, ATTENDUE, false],
    ['une barre oblique écrite %2F', 'file:///var/a%2Fb.pdf', 'file:///var/a/b.pdf', false],
    ['un %xx illisible', 'file:///var/a%E0%A4%A.pdf', 'file:///var/a.pdf', false],
    ['une remontée ..', `${ATTENDUE}/../id-2.pdf`, ATTENDUE, false],
    ['la racine', 'file:///', 'file:///', false],
    ['aucune adresse attendue', ATTENDUE, null, false],
  ];
  const fautes = TABLE.filter(([, vue, attendue, oui]) => adresseAutorisee(vue, attendue) !== oui).map(([nom]) => nom);
  verifier(`G.2 ${TABLE.length} adresses : vrai pour le fichier de l’aperçu (avec ou sans file://, avec /private, %20 décodé), `
    + 'faux pour tout le reste', fautes.length === 0, fautes.join(' | '));
});
section('G.3 L’afficheur du téléphone (AfficheurPdf.js) : les réglages étalés EN DERNIER, la porte qui ne laisse passer que le fichier');
await sousGarde('G.3', async () => {
  const f = 'src/components/AfficheurPdf.js';
  const sf = arbreDe(f);
  const vues = balisesJsx(sf, 'WebView');
  const props = vues.length === 1 ? vues[0].attributes.properties : [];
  const etalees = props.filter((a) => ts.isJsxSpreadAttribute(a));
  const derniere = props[props.length - 1];
  verifier('G.3 UNE `WebView`, et `{...PROPS_AFFICHEUR}` est son SEUL étalement, posé EN DERNIER (un attribut écrit après le remplacerait)',
    vues.length === 1 && etalees.length === 1 && !!derniere && ts.isJsxSpreadAttribute(derniere)
    && derniere.expression.getText(sf) === 'PROPS_AFFICHEUR', props.map((a) => a.getText(sf).slice(0, 40)).join(' | '));
  verifier('G.3 aucune étiquette `accessibilityLabel` sur la `WebView` (E-m5 : elle cacherait le PDF à VoiceOver)',
    vues.length === 1 && !attributDe(vues[0], 'accessibilityLabel'), '');
  const porte = vues.length === 1 ? attributDe(vues[0], 'onShouldStartLoadWithRequest') : null;
  const nomPorte = porte && porte.initializer && ts.isJsxExpression(porte.initializer) && porte.initializer.expression
    && ts.isIdentifier(porte.initializer.expression) ? porte.initializer.expression.text : null;
  const declaration = nomPorte ? noeudsDe(sf, (n) => ts.isVariableDeclaration(n) && n.name.getText(sf) === nomPorte)[0] : null;
  const appelle = declaration ? noeudsDe(declaration, (n) => estAppelDe(n, 'adresseAutorisee')) : [];
  const rend = declaration ? noeudsDe(declaration, (n) => ts.isReturnStatement(n)) : [];
  verifier('G.3 `onShouldStartLoadWithRequest` passe par `adresseAutorisee` (importée de `reglages-afficheur.js`), et rend SON résultat',
    appelle.length === 1 && rend.length === 1 && rend[0].expression && ts.isIdentifier(rend[0].expression)
    && appelle[0].parent && ts.isVariableDeclaration(appelle[0].parent) && appelle[0].parent.name.getText(sf) === rend[0].expression.text
    && importsStatiquesDe(sf).includes('../lib/reglages-afficheur'), declaration ? declaration.getText(sf).slice(0, 200) : 'aucune porte');
  /* …et SES ARGUMENTS (relecture « contrôles » du 27/11) : `adresseAutorisee(uri, uri)` rendait toujours vrai, et la `WebView`
     aurait suivi n'importe quelle adresse — G.2 ne joue que la fonction pure. L'adresse DEMANDÉE, puis celle du fichier. */
  const vueDeLaPorte = declaration ? noeudsDe(declaration, (n) => ts.isVariableDeclaration(n) && n.name.getText(sf) === 'vue') : [];
  verifier('G.3 la porte appelle EXACTEMENT `adresseAutorisee(vue, uri)`, `vue` étant l’adresse de la requête (`requete && requete.url`)',
    appelle.length === 1 && appelle[0].getText(sf) === 'adresseAutorisee(vue, uri)' && vueDeLaPorte.length === 1
    && vueDeLaPorte[0].initializer && vueDeLaPorte[0].initializer.getText(sf) === 'requete && requete.url',
  appelle.length ? appelle[0].getText(sf) : 'aucun appel');
  const req = requiresDe(sf).filter((n) => premierArgument(n) === 'react-native-webview');
  const fn = req.length === 1 ? fonctionDe(req[0]) : null;
  const sonde = fn ? noeudsDe(fn, (n) => estAppelDe(n, 'requireOptionalNativeModule') && premierArgument(n) === 'RNCWebViewModule') : [];
  verifier('G.3 `react-native-webview` chargé au moment de montrer : UN `require`, dans une fonction, APRÈS la sonde de son module '
    + 'natif ; jamais importé en haut', !!fn && sonde.length === 1 && sonde[0].getStart(sf) < req[0].getStart(sf)
    && !importsStatiquesDe(sf).includes('react-native-webview'), `${req.length} require, ${sonde.length} sonde`);
  const source = vues.length === 1 ? attributDe(vues[0], 'source') : null;
  verifier('G.3 la `WebView` ne montre que l’adresse de l’aperçu (`source={{ uri }}`), et le délai d’une page blanche est '
    + '`DELAI_AFFICHAGE`', !!source && source.getText(sf) === 'source={{ uri }}' && /setTimeout\([\s\S]*DELAI_AFFICHAGE\);/.test(lire(f)), '');
});

section('G.4 Le cadre du navigateur (AfficheurPdf.web.js) : fermé, sans script, la bande par-dessus');
await sousGarde('G.4', async () => {
  const f = 'src/components/AfficheurPdf.web.js';
  const sf = arbreDe(f);
  const cadres = balisesJsx(sf, 'iframe');
  const sandbox = cadres.length === 1 ? attributDe(cadres[0], 'sandbox') : null;
  verifier('G.4 UN cadre, `sandbox` à la chaîne VIDE (aucun script, aucun formulaire, une origine opaque) ; ni `allow`, ni '
    + '`allow-scripts`', !!sandbox && !!sandbox.initializer && ts.isStringLiteral(sandbox.initializer) && sandbox.initializer.text === ''
    && !attributDe(cadres[0], 'allow') && !/allow-/.test(sansCommentaires(lire(f))), sandbox ? sandbox.getText(sf) : 'aucun');
  const srcDoc = cadres.length === 1 ? attributDe(cadres[0], 'srcDoc') : null;
  const litteraux = srcDoc ? noeudsDe(srcDoc, (n) => ts.isStringLiteralLike(n) || ts.isTemplateExpression(n)).map((n) => n.getText(sf)) : [];
  verifier('G.4 `srcDoc` = la page composée seule (`html`), sans `<script` ajouté ; le fichier n’écrit nulle part `<script`',
    !!srcDoc && /\bhtml\b/.test(srcDoc.getText(sf)) && litteraux.every((t) => !/script/i.test(t))
    && !/<script/i.test(sansCommentaires(lire(f))), srcDoc ? srcDoc.getText(sf) : 'aucun');
  const vuesSansAppui = balisesJsx(sf, 'View').filter((el) => {
    const a = attributDe(el, 'pointerEvents');
    return a && a.initializer && ts.isStringLiteral(a.initializer) && a.initializer.text === 'none';
  });
  verifier('G.4 la bande « APERÇU — ce document n’est pas remis » est posée PAR-DESSUS le cadre, sans recevoir d’appui ; la phrase '
    + 'du navigateur au-dessus', vuesSansAppui.length === 1 && /TEXTES_DE_L_ECRAN\.bandeWeb/.test(vuesSansAppui[0].parent.getText(sf))
    && /TEXTES_DE_L_ECRAN\.web\b/.test(lire(f)), '');
  /* PAGE-7 (banc de 2c-3b-4b, le 17/12, N12) : le motif d'au-dessus trouve
     AUSSI `bandeWebValide`. La bande toujours « APERÇU » (N12 ; N12-bis,
     les deux branches pareilles), ou l'aperçu qui ne passe plus `valide`
     (N12-ter), passaient les 60 contrôles : seule `mesure-apercu`, hors de
     `npm run verifier`, les voyait (MESURÉ). La bande porte donc
     EXACTEMENT l'expression qui choisit, l'afficheur reçoit `valide`
     (faux par défaut), et l'aperçu le lui passe pour la page du
     navigateur. Changer l'une des trois se DÉCIDE ici. */
  const expressionsBande = vuesSansAppui.length === 1
    ? noeudsDe(vuesSansAppui[0].parent, (n) => ts.isJsxExpression(n) && !!n.expression && !ts.isJsxAttribute(n.parent)).map((n) => n.getText(sf)) : [];
  const sfApercu = arbreDe('src/components/ApercuDevis.js');
  const afficheursWeb = balisesJsx(sfApercu, 'AfficheurPdf').filter((el) => !attributDe(el, 'uri'))
    .map((el) => el.attributes.getText(sfApercu).replace(/\s+/g, ' ').trim());
  verifier('G.4 (PAGE-7, N12) la bande dit « APERÇU » ou la phrase d’un devis VALIDÉ selon `valide` — EXACTEMENT `{valide ? '
    + 'TEXTES_DE_L_ECRAN.bandeWebValide : TEXTES_DE_L_ECRAN.bandeWeb}` —, l’afficheur reçoit `{ html, valide = false }`, et l’aperçu lui passe '
    + '`valide={etat.valide === true}`',
  JSON.stringify(expressionsBande) === JSON.stringify(['{valide ? TEXTES_DE_L_ECRAN.bandeWebValide : TEXTES_DE_L_ECRAN.bandeWeb}'])
    && /^export default function AfficheurPdf\(\{ html, valide = false \}\) \{$/m.test(lire(f))
    && JSON.stringify(afficheursWeb) === JSON.stringify(['html={etat.html} valide={etat.valide === true}']),
  JSON.stringify({ expressionsBande, afficheursWeb }));
  const modules = [...importsStatiquesDe(sf), ...requiresDe(sf).map(premierArgument)];
  verifier('G.4 le cadre web n’importe que react, react-native, le thème et les textes de l’écran',
    egal([...new Set(modules)].sort(), ['../lib/etapes-apercu', '../theme', 'react', 'react-native']), modules.join(', '));
});

/* ================================================================== */
/*  H. LA SÉANCE D'APERÇU                                               */
/* ================================================================== */

/* La VRAIE chaîne : l'instantané, la composition, la page, la fabrication
   (de faux outils, le vrai tampon). */
/* M1 (étape 3) : la présentation que la séance passe en troisième argument
   va au gabarit — sans elle, la page d'Épuré (le défaut de `devisHtml`). */
/* M2 (étape 2a) : le logo des données va à la composition (jamais à
   l'instantané), comme dans `composerLApercu`. */
/* M2 (étape 3) : une séance née du geste ne demande AUCUNE présentation
   (`null`) ; ce double la résout comme `composerLApercu` (la demandée, sinon
   l'enregistrée, sinon « Épuré ») et DIT laquelle il a montrée. G.5 juge la
   VRAIE résolution avec `composerLApercu` lui-même. */
const composerEssai = (donnees, maintenant, options = {}) => {
  const { logo = null, ...entrees } = donnees || {};
  const r = instantaneDuDevis({ ...entrees, maintenant });
  if (!r.ok) return r;
  const document = documentDuDevis(r.instantane, { logo });
  const brute = r.instantane.emetteur ? r.instantane.emetteur.presentation_devis : null;
  const enregistree = PRESENTATIONS.includes(brute) ? brute : null;
  const demandee = options && options.presentation != null ? options.presentation : null;
  const presentation = demandee || enregistree || PRESENTATION_PAR_DEFAUT;
  return {
    ok: true, html: devisHtml(document, POLICES_ESSAI, presentation), document, places: null, presentation,
    presentationEnregistree: enregistree, presentationInconnue: brute != null && brute !== '' && !enregistree,
  };
};
/* Les données d'un cas telles que la séance les lit : ses entrées, et son
   logo (`null` pour un cas qui n'en porte pas — la clé est obligatoire pour
   `composerLApercu`, M2). */
const donneesDe = (c) => { const { maintenant, ...reste } = c.entrees; return { ...reste, logo: logoDu(c) }; };
const BILAN_OK = Object.freeze({ ok: true, incompletes: [], enCours: 0, enEchec: 0, nonEnregistrees: 0, devisEnEchec: false, enteteRefuse: [], texte: '' });
function creerSeanceEssai(o = {}) {
  const horloge = o.horloge || creerHorloge();
  const f = o.outils === undefined ? creerOutils({ horloge, ...(o.outilsOptions || {}) }) : o.outils;
  const fabrique = o.fabrique || creerFabrique(f.outils);
  /* `appels` (M1, étape 3) : chaque appel de `composer`, avec ses TROIS
     arguments — G.5 juge qu'un successeur reçoit le MÊME objet de données,
     le MÊME instant, et sa présentation. */
  const journal = { annonces: [], vibrations: [], etats: [], lectures: 0, compositions: 0, files: 0, appels: [] };
  const seance = creerSeance({
    attendreLaFile: o.attendreLaFile || (async () => { journal.files += 1; return BILAN_OK; }),
    lire: async () => { journal.lectures += 1; return o.lire ? o.lire() : { ok: true, donnees: donneesDe(o.cas || CAS_A[0]) }; },
    composer: async (donnees, maintenant, options) => {
      journal.compositions += 1;
      journal.appels.push([donnees, maintenant, options]);
      return (o.composer || composerEssai)(donnees, maintenant, options);
    },
    fabrique,
    maintenant: horloge.maintenant,
    attendre: horloge.attendre,
    annoncer: (t) => journal.annonces.push(t),
    vibrer: (v) => journal.vibrations.push(v),
    ...(o.presentation !== undefined ? { presentation: o.presentation } : {}),
  });
  seance.abonner(() => {
    const e = seance.lire().etape;
    if (journal.etats[journal.etats.length - 1] !== e) journal.etats.push(e);
  });
  return { seance, journal, f, fabrique, horloge };
}

section('H.1 La séance jouée : les étapes, les annonces, les vibrations, le fichier tenu puis effacé');
await sousGarde('H.1', async () => {
  const s = creerSeanceEssai();
  await s.seance.demarrer();
  const e = s.seance.lire();
  verifier('H.1 enregistrement → lecture → mise en page → marque → prêt', egal(s.journal.etats, ['enregistrement', 'lecture', 'mise_en_page', 'marque', 'pret']),
    JSON.stringify(s.journal.etats));
  verifier('H.1 VoiceOver entend DEUX phrases : « Enregistrement de vos dernières modifications… » et « Aperçu prêt, 2 pages » ; une vibration '
    + 'de réussite', egal(s.journal.annonces, ['Enregistrement de vos dernières modifications…', 'Aperçu prêt, 2 pages'])
    && egal(s.journal.vibrations, ['reussite']), JSON.stringify(s.journal));
  verifier('H.1 l’état prêt : le fichier rangé, deux pages des deux côtés, les polices d’Opus, les durées de chaque étape ; lire() rend le MÊME objet',
    e.etape === 'pret' && e.uri === `${DOSSIER_APERCU}/id-1.pdf` && e.pages === 2 && e.pagesTelephone === 2 && issueDesPolices(e.polices) === 'opus'
    && ['enregistrement', 'lecture', 'composition', 'fabrication', 'miseEnPage', 'marque'].every((k) => typeof e.durees[k] === 'number')
    && Array.isArray(e.avisEcran) && s.seance.lire() === e && Object.isFrozen(e) && s.f.fichiers.has(e.uri), JSON.stringify({ ...e, polices: undefined }));
  s.seance.arreter();
  verifier('H.1 arrêter efface le fichier tenu', !s.f.fichiers.has(e.uri), '');
  verifier('H.1 les textes des étapes, en toutes lettres', egal(TEXTES_DES_ETAPES, {
    attente_precedent: 'Un aperçu précédent se termine encore…', enregistrement: 'Enregistrement de vos dernières modifications…',
    lecture: 'Lecture du devis…', mise_en_page: 'Mise en page…', marque: 'Marque « APERÇU » sur chaque page…',
    presentation: 'Présentation « {nom} »…',
    /* 2c-3b-2 (cahier 2c-3b §4.8, DR-20), EN LE DÉCIDANT : l'étape de la
       marque d'une page VALIDÉE (l'exemple « devis validé » d'Opus Dev) —
       « Marque « APERÇU » sur chaque page… » y serait faux. */
    marque_valide: 'Numéro du devis sur chaque page…',
  }) && egal(BOUTONS, { reessayer: 'Réessayer', revenir: 'Revenir au devis' }) && ANNONCE_WEB === 'Aperçu prêt.'
    && PHRASE_LONG_DEVIS === 'Sur un long devis, cela peut prendre jusqu’à une minute.' && DELAI_PHRASE_LONGUE === 5000 && DELAI_PRECEDENT === 30000
    && annoncePrete(1) === 'Aperçu prêt, 1 page' && annoncePrete(12) === 'Aperçu prêt, 12 pages', '');
  const ecarts = [-3, -2, -1, 0, 1, 1.5, 2, 3, 12, 1000].filter((n) => nombreLocal(n, 'ligne', 'lignes') !== nombreDe(n, 'ligne', 'lignes'));
  verifier('H.1 nombreLocal = nombreDe de formats.js, de −3 à 1000', ecarts.length === 0, ecarts.join(', '));
});
await sousGarde('H.1', async () => {
  /* Ce qui n'est pas en base : la phrase, « Revenir au devis », et RIEN
     d'autre n'est lu. */
  const ORACLES_FILE = [
    [{ ok: false, incompletes: [], enCours: 1, enEchec: 0 }, '[enregistrement] Il n’y a pas d’aperçu : 1 ligne n’est pas encore en base.'],
    [{ ok: false, incompletes: ['l1'], enCours: 0, enEchec: 0 },
      '[enregistrement] Il n’y a pas d’aperçu : 1 ligne n’est pas encore en base. Une ligne n’est pas complète.'],
    [{ ok: false, incompletes: ['l1', 'l2'], enCours: 1, enEchec: 0 },
      '[enregistrement] Il n’y a pas d’aperçu : 3 lignes ne sont pas encore en base. 2 lignes ne sont pas complètes.'],
    [{ ok: false, incompletes: [], enCours: 0, enEchec: 2, texte: 'Une écriture a échoué.' },
      '[enregistrement] Il n’y a pas d’aperçu : 2 lignes ne sont pas encore en base. Une écriture a échoué.'],
    /* Un champ refusé, SANS les noms (une saisie qui ne les donne pas) : la
       phrase générale — jamais « l’en-tête n’est pas encore en base » d'un
       devis qui y est (relecture « écran » du 27/11, grave). */
    [{ ok: false, incompletes: [], enCours: 0, enEchec: 0, enteteRefuse: ['objet'] },
      '[enregistrement] Il n’y a pas d’aperçu : ce que vous avez écrit n’est pas enregistré : corrigez-le dans le devis.'],
    [{ ok: false }, '[enregistrement] Il n’y a pas d’aperçu : l’en-tête du devis n’est pas encore en base.'],
    [null, '[enregistrement] Il n’y a pas d’aperçu : l’en-tête du devis n’est pas encore en base.'],
    /* LA FORME QUE REND `bilan()` (SaisieDevisScreen) : le champ refusé
       NOMMÉ, et l'endroit où il vit — « Conditions », « Déchets », le haut du
       devis —, dit même quand des lignes manquent aussi. */
    [{ ok: false, incompletes: [], incompletesNoms: [], enCours: 0, enEchec: 0, devisEnEchec: false, enteteRefuse: ['validiteJours'],
      refusNommes: ['Validité de l’offre'], refusOu: ['dans « Conditions »'], texte: '' },
    '[enregistrement] Il n’y a pas d’aperçu : ce que vous avez écrit dans « Validité de l’offre » n’est pas enregistré. '
      + 'Corrigez-le dans « Conditions ».'],
    [{ ok: false, incompletes: [], incompletesNoms: [], enCours: 0, enEchec: 0, devisEnEchec: false, enteteRefuse: ['dechetsCoutCentimes'],
      refusNommes: ['Coût estimé des déchets'], refusOu: ['dans « Déchets »'], texte: '' },
    '[enregistrement] Il n’y a pas d’aperçu : ce que vous avez écrit dans « Coût estimé des déchets » n’est pas enregistré. '
      + 'Corrigez-le dans « Déchets ».'],
    [{ ok: false, incompletes: [], enCours: 0, enEchec: 0, devisEnEchec: false, enteteRefuse: ['objet', 'validiteJours'],
      refusNommes: ['Objet', 'Validité de l’offre'], refusOu: ['en haut du devis', 'dans « Conditions »'], texte: '' },
    '[enregistrement] Il n’y a pas d’aperçu : ce que vous avez écrit dans « Objet » et « Validité de l’offre » n’est pas '
      + 'enregistré. Corrigez-le en haut du devis et dans « Conditions ».'],
    [{ ok: false, incompletes: [], enCours: 0, enEchec: 1, devisEnEchec: false, enteteRefuse: ['validiteJours'],
      refusNommes: ['Validité de l’offre'], refusOu: ['dans « Conditions »'], texte: 'Une ligne n’a pas pu être enregistrée.' },
    '[enregistrement] Il n’y a pas d’aperçu : 1 ligne n’est pas encore en base. Une ligne n’a pas pu être enregistrée. '
      + 'Ce que vous avez écrit dans « Validité de l’offre » n’est pas enregistré. Corrigez-le dans « Conditions ».'],
    [{ ok: false, incompletes: [], enCours: 0, enEchec: 0, devisEnEchec: true, enteteRefuse: ['validiteJours'],
      refusNommes: ['Validité de l’offre'], refusOu: ['dans « Conditions »'],
      texte: 'L’en-tête du devis n’est pas encore enregistré : l’envoi continue, mais rien ne garantit qu’il aboutira.' },
    '[enregistrement] Il n’y a pas d’aperçu : l’en-tête du devis n’est pas encore en base. L’en-tête du devis n’est pas encore '
      + 'enregistré : l’envoi continue, mais rien ne garantit qu’il aboutira. Ce que vous avez écrit dans « Validité de l’offre » '
      + 'n’est pas enregistré. Corrigez-le dans « Conditions ».'],
    /* LA LIGNE INCOMPLÈTE NOMMÉE (§6.3), la première quand il y en a
       plusieurs ; une désignation longue coupée à soixante caractères. */
    [{ ok: false, incompletes: ['l7'], incompletesNoms: ['  Pose de plinthes  '], enCours: 0, enEchec: 0, enteteRefuse: [], texte: '' },
      '[enregistrement] Il n’y a pas d’aperçu : 1 ligne n’est pas encore en base. La ligne « Pose de plinthes » n’est pas complète.'],
    [{ ok: false, incompletes: ['l1', 'l2'], incompletesNoms: ['Faïence murale', null], enCours: 0, enEchec: 0, enteteRefuse: [] },
      '[enregistrement] Il n’y a pas d’aperçu : 2 lignes ne sont pas encore en base. 2 lignes ne sont pas complètes, '
      + 'la première : « Faïence murale ».'],
    [{ ok: false, incompletes: ['l1'], incompletesNoms: [null], enCours: 0, enEchec: 0 },
      '[enregistrement] Il n’y a pas d’aperçu : 1 ligne n’est pas encore en base. Une ligne n’est pas complète.'],
    [{ ok: false, incompletes: ['l1'], incompletesNoms: [`${'a'.repeat(58)}b — et la suite qui ne tient pas`], enCours: 0, enEchec: 0 },
      `[enregistrement] Il n’y a pas d’aperçu : 1 ligne n’est pas encore en base. La ligne « ${'a'.repeat(58)}b… » n’est pas complète.`],
  ];
  const fautes = ORACLES_FILE.filter(([b, attendu]) => phraseDeLEnregistrement(b) !== attendu).map(([b]) => `${JSON.stringify(b)} → « ${phraseDeLEnregistrement(b)} »`);
  verifier('H.1 la phrase de ce qui n’est pas en base, en toutes lettres (le singulier à 1)', fautes.length === 0, fautes.join(' | '));
  const s = creerSeanceEssai({ attendreLaFile: async () => ORACLES_FILE[2][0] });
  await s.seance.demarrer();
  const e = s.seance.lire();
  verifier('H.1 la file n’est pas en base : refus, « Revenir au devis », et ni lecture, ni composition, ni impression',
    e.etape === 'refus' && e.phrase === ORACLES_FILE[2][1] && e.bouton === 'revenir' && e.origine === 'enregistrement' && s.journal.lectures === 0
    && s.journal.compositions === 0 && !s.f.appels.some(([n]) => n === 'imprimer') && egal(s.journal.vibrations, ['echec'])
    && egal(s.journal.annonces, ['Enregistrement de vos dernières modifications…', ORACLES_FILE[2][1]]), JSON.stringify(e));
});
await sousGarde('H.1', async () => {
  const fautes = [];
  /* La lecture ratée (le réseau) : « Réessayer ». */
  const lecture = creerSeanceEssai({ lire: () => ({ ok: false, phrase: '[lecture du devis] Pas de connexion.', bouton: 'reessayer', detail: 'réseau' }) });
  await lecture.seance.demarrer();
  const a = lecture.seance.lire();
  if (!(a.etape === 'refus' && a.phrase === '[lecture du devis] Pas de connexion.' && a.bouton === 'reessayer' && a.detail === 'réseau'
    && lecture.journal.compositions === 0)) fautes.push(`lecture ratée : ${JSON.stringify(a)}`);
  /* La lecture qui LÈVE : jamais un écran blanc. */
  const leve = creerSeanceEssai({ lire: () => { throw new Error('boum'); } });
  await leve.seance.demarrer();
  const b = leve.seance.lire();
  if (!(b.etape === 'refus' && b.phrase === '[lecture] Une erreur inattendue a arrêté l’aperçu.' && b.detail === 'boum' && b.bouton === 'reessayer')) {
    fautes.push(`lecture qui lève : ${JSON.stringify(b)}`);
  }
  /* Le devis absent (supprimé, ou plus à vous) : « Revenir au devis ». */
  const absent = creerSeanceEssai({ lire: () => ({ ok: true, donnees: { ...donneesDe(CAS_A[0]), devisLu: { devis: null, lignes: [], ventilation: [] } } }) });
  await absent.seance.demarrer();
  const c = absent.seance.lire();
  if (!(c.etape === 'refus' && c.phrase === '[lecture du devis] Ce devis n’existe plus, ou n’est plus à vous.' && c.bouton === 'revenir')) {
    fautes.push(`devis absent : ${JSON.stringify(c)}`);
  }
  /* Le régime contradictoire (D13) : la phrase de la composition, préfixée. */
  const casRegime = CAS_A.find((x) => x.nom === 'franchise avec une ligne taxée (D13)');
  const direct = instantaneDuDevis(casRegime.entrees);
  const regime = creerSeanceEssai({ cas: casRegime });
  await regime.seance.demarrer();
  const d = regime.seance.lire();
  if (!(direct.ok === false && direct.raison === 'regime_contradictoire' && d.etape === 'refus' && d.phrase === `[régime de TVA] ${direct.phrase}`
    && d.bouton === 'revenir' && !regime.f.appels.some(([n]) => n === 'imprimer'))) fautes.push(`régime : ${JSON.stringify(d)}`);
  /* La fabrication qui échoue : sa phrase, « Réessayer ». */
  const fab = creerSeanceEssai({ outilsOptions: { imprimer: () => { throw new Error('WKWebView'); } } });
  await fab.seance.demarrer();
  const g = fab.seance.lire();
  if (!(g.etape === 'refus' && g.phrase === '[mise en page] Le téléphone n’a pas pu fabriquer les pages.' && g.bouton === 'reessayer'
    && g.origine === 'mise en page' && typeof g.durees.fabrication === 'number' && egal(fab.journal.vibrations, ['echec']))) fautes.push(`fabrication : ${JSON.stringify(g)}`);
  /* Le module qui manque : « Revenir au devis » — le paquet chargé ne change
     pas d'un essai à l'autre, « Réessayer » ne pourrait pas réussir. */
  for (const [nom, erreur, phrase] of [
    ['absent du paquet', new Error('Cannot find module \'@cantoo/pdf-lib\''), PHRASES_DE_LA_FABRICATION.moduleAbsent],
    ['planté au chargement', new TypeError('undefined is not a function'), PHRASES_DE_LA_FABRICATION.module],
  ]) {
    const m = creerSeanceEssai({ outilsOptions: { pdfLib: { absent: true, erreur } } });
    await m.seance.demarrer();
    const x = m.seance.lire();
    if (!(x.etape === 'refus' && x.phrase === phrase && x.bouton === 'revenir' && x.origine === 'module')) fautes.push(`module ${nom} : ${JSON.stringify(x)}`);
  }
  /* 2c-2 (cahier §3.16, D17, S50) avait ici le refus d'une liste de « Mon
     entreprise » non lue (`liste_non_lue`, trois phrases, « Revenir au
     devis »). RÉÉCRIT À L'ÉTAPE 0 DE 2c-3b (ECR-8), EN LE DISANT : la
     branche est retirée de la séance (le refus ne pouvait plus arriver, A.4).
     Ce qui est gardé : les trois listes lues donnent un aperçu prêt ; et une
     composition qui rendrait encore `liste_non_lue` — pour n'importe quelle
     liste, une connue comprise — n'est plus qu'une erreur inattendue, avec
     « Réessayer ». */
  const casListes = CAS_A.find((x) => x.nom === 'ce que le devis choisit dans « Mon entreprise » (2c-2)');
  const lues = creerSeanceEssai({ cas: casListes });
  await lues.seance.demarrer();
  if (lues.seance.lire().etape !== 'pret') fautes.push(`les trois listes lues : ${JSON.stringify(lues.seance.lire()).slice(0, 200)}`);
  for (const liste of ['lieux', 'labels', 'sous_traitants', 'assurances']) {
    const inconnue = creerSeanceEssai({ composer: async () => ({ ok: false, raison: 'liste_non_lue', liste }) });
    await inconnue.seance.demarrer();
    const y = inconnue.seance.lire();
    if (!(y.etape === 'refus' && y.phrase === '[composition] Une erreur inattendue a arrêté l’aperçu.' && y.bouton !== 'revenir')) {
      fautes.push(`« liste_non_lue » (${liste}) : ${JSON.stringify(y)}`);
    }
  }
  verifier('H.1 les refus : lecture ratée (Réessayer), lecture qui lève, devis absent (Revenir), régime contradictoire (Revenir, préfixé), '
    + 'fabrication ratée (Réessayer), module qui manque (Revenir, deux phrases) ; et, depuis l’étape 0 de 2c-3b (ECR-8), une raison '
    + '« liste_non_lue » n’est plus qu’une erreur inattendue (Réessayer) — chacun avec sa phrase', fautes.length === 0, fautes.join(' | '));
  verifier('H.1 les phrases de la séance, en toutes lettres', egal(PHRASES_DE_LA_SEANCE, {
    precedent: 'Un aperçu précédent se termine encore : réessayez dans quelques secondes.',
    devisAbsent: '[lecture du devis] Ce devis n’existe plus, ou n’est plus à vous.', prefixeRegime: '[régime de TVA] ',
    prefixeEnregistrement: '[enregistrement] Il n’y a pas d’aperçu : ', enteteEnAttente: 'l’en-tête du devis n’est pas encore en base.',
    affichage: '[affichage] Le document n’a pas pu s’afficher.', inattendue: ' Une erreur inattendue a arrêté l’aperçu.',
    /* Les trois phrases « …NonLus » (2c-2) sont RETIRÉES à l'étape 0 de
       2c-3b (ECR-8), EN LE DISANT : leur refus ne pouvait plus arriver. */
    /* 2c-3a, commit 3 (cahier §6) : les trois refus de la lecture par la
       base — écrits ici en toutes lettres, EN LE DISANT (la liste grandit). */
    baseEnRetard: '[lecture du devis] La base d’Opus n’est pas encore à jour pour l’aperçu des devis : '
      + 'ce n’est pas que ce devis ait un problème.',
    versionBase: '[lecture du devis] La base d’Opus est plus récente que cette version de l’application : '
      + 'mettez Opus à jour pour voir l’aperçu.',
    formeBase: '[lecture du devis] La base d’Opus a répondu sous une forme que cette version de l’application ne sait pas lire : '
      + 'ce n’est pas que ce devis ait un problème.',
    /* 2c-3a, correction de l'épreuve (TEL-2, ECR-6) : une fonction que la
       base refuse d'exécuter (42501) — la session d'abord. Écrite ici en
       toutes lettres, EN LE DISANT (la liste grandit). */
    sessionPerdue: '[lecture du devis] Votre session a peut-être expiré : fermez Opus, rouvrez-le et reconnectez-vous, '
      + 'puis réessayez.',
  }), '');
});
await sousGarde('H.1', async () => {
  /* 2c-3a, commit 3 (cahier §4.5) : les trois refus de la lecture par la
     base, joués avec la VRAIE composition sur une réponse de la base
     abîmée — la phrase, « Revenir au devis » (relire rendrait la même
     réponse), l'origine « lecture », le détail (la raison, et la version
     quand il y en a une), RIEN d'imprimé, une vibration d'échec. */
  const fautes = [];
  const c0 = LES_CAS_INSTANTANE.find((c) => instantaneDeLaBase(c.base, { statut: 'essai', mode: 'apercu' }).ok);
  const vraie = (d, m, opt) => composerLApercu(d, m, POLICES_ESSAI, opt);
  const parLaBase = (faits) => ({ faitsDeLaBase: faits, statut: 'essai', mode: 'apercu', motifs: null, logo: null });
  const abimee = (f) => { const x = JSON.parse(JSON.stringify(c0.base)); f(x); return x; };
  const sansCle = abimee((x) => { delete x.lieux; });
  const essais = [
    ['base_en_retard', abimee((x) => { x.version = VERSION_INSTANTANE - 1; }), PHRASES_DE_LA_SEANCE.baseEnRetard, `base_en_retard ${VERSION_INSTANTANE - 1}`],
    ['version_base', abimee((x) => { x.version = VERSION_INSTANTANE + 1; }), PHRASES_DE_LA_SEANCE.versionBase, `version_base ${VERSION_INSTANTANE + 1}`],
    ['forme_base (version illisible)', abimee((x) => { x.version = '3'; }), PHRASES_DE_LA_SEANCE.formeBase, 'forme_base'],
    ['forme_base (une clé manque)', sansCle, PHRASES_DE_LA_SEANCE.formeBase, 'forme_base'],
  ];
  for (const [nom, faits, phrase, detail] of essais) {
    const s = creerSeanceEssai({ lire: () => ({ ok: true, donnees: parLaBase(faits) }), composer: vraie });
    await s.seance.demarrer();
    const x = s.seance.lire();
    if (!(x.etape === 'refus' && x.phrase === phrase && x.bouton === 'revenir' && x.origine === 'lecture' && x.detail === detail
      && !s.f.appels.some(([n]) => n === 'imprimer') && egal(s.journal.vibrations, ['echec']))) fautes.push(`${nom} : ${JSON.stringify(x)}`);
  }
  /* Correction de l'épreuve (ECR-3) : une valeur d'un type que la
     composition ne sait pas lire, à version ÉGALE et la forme intacte (un
     lieu de dépôt sans commune), fait LEVER la composition — sur le chemin
     de la base, c'est un refus `forme_base` : sa phrase, « Revenir au
     devis » (jamais « Réessayer » sur le même échec), le message de
     l'exception dans le détail. */
  const casLieu = LES_CAS_INSTANTANE.find((c) => instantaneDeLaBase(c.base, { statut: 'essai', mode: 'apercu' }).ok && c.base.lieux.length > 0);
  if (casLieu) {
    const sansCommune = JSON.parse(JSON.stringify(casLieu.base));
    sansCommune.lieux[0].ville = null;
    const s = creerSeanceEssai({ lire: () => ({ ok: true, donnees: parLaBase(sansCommune) }), composer: vraie });
    await s.seance.demarrer();
    const x = s.seance.lire();
    if (!(x.etape === 'refus' && x.phrase === PHRASES_DE_LA_SEANCE.formeBase && x.bouton === 'revenir' && x.origine === 'lecture'
      && typeof x.detail === 'string' && x.detail.startsWith('forme_base documentDuDevis : ') && !s.f.appels.some(([n]) => n === 'imprimer'))) {
      fautes.push(`une exception de la composition sur le chemin de la base : ${JSON.stringify(x).slice(0, 300)}`);
    }
  } else fautes.push('aucun cas de la parité ne porte un lieu de dépôt');
  /* La contre-épreuve : la même réponse, intacte, compose (le refus vient
     bien de l'abîme, pas du chemin). Et (relecture TEL-1) le temps de
     l'appel à la base, rendu par la lecture (`durees.base`), est recopié
     dans l'état prêt, comme celui du logo. */
  const intacte = creerSeanceEssai({ lire: () => ({ ok: true, durees: { base: 23 }, donnees: parLaBase(c0.base) }), composer: vraie });
  await intacte.seance.demarrer();
  if (intacte.seance.lire().etape !== 'pret') fautes.push(`la réponse intacte : ${JSON.stringify(intacte.seance.lire()).slice(0, 200)}`);
  else if (!(intacte.seance.lire().durees && intacte.seance.lire().durees.base === 23)) fautes.push(`durees.base non recopié : ${JSON.stringify(intacte.seance.lire().durees)}`);
  /* Les raisons que la séance connaît sont EXACTEMENT celles que
     `instantaneDeLaBase` rend pour une réponse de la base (hors D13, qui a
     déjà sa phrase) : une raison ajoutée d'un côté seulement rougit. */
  const rendues = new Set(essais.map(([, faits]) => instantaneDeLaBase(faits, { statut: 'essai', mode: 'apercu' }).raison));
  verifier('H.1 2c-3a : les trois refus de la lecture par la base (base en retard, base plus récente, forme illisible) — leur phrase, '
    + '« Revenir au devis », l’origine « lecture », le détail, rien d’imprimé ; une exception de la composition sur les faits de la base '
    + '(ECR-3) : `forme_base`, « Revenir au devis », son message dans le détail ; la réponse intacte compose, `durees.base` recopié (TEL-1) ; '
    + 'RAISONS_DE_LA_BASE = les raisons que rend instantaneDeLaBase', !!c0 && fautes.length === 0
    && egal(RAISONS_DE_LA_BASE, ['base_en_retard', 'version_base', 'forme_base']) && egal([...rendues].sort(), [...RAISONS_DE_LA_BASE].sort()),
  `${fautes.join(' | ')} — ${JSON.stringify([...rendues])}`);
  /* Le contrôle d'Opus Dev (cahier §4.4) : `controleDe` ne garde que les
     trois formes permises, figées, jamais une valeur ; la séance le
     RECOPIE dans l'état prêt, dans un refus de composition, et dans la
     séance d'une autre présentation ; sans contrôle, aucune clé. */
  const formes = [
    [{ egal: true }, { egal: true }], [{ egal: false, chemins: ['devis.objet', 'lignes[0].prix_unitaire_centimes'] }, { egal: false, chemins: ['devis.objet', 'lignes[0].prix_unitaire_centimes'] }],
    [{ echec: 'lecture du client' }, { echec: 'lecture du client' }], [{ egal: false, chemins: [] }, null], [{ egal: false, chemins: [3] }, null],
    [{ egal: 'oui' }, null], [null, null], [[], null], ['egal', null], [{ echec: '' }, null], [{ egal: true, valeur: 'Mme Martin' }, { egal: true }],
  ];
  const fControle = [];
  for (const [entree, attendu] of formes) {
    const r = controleDe(entree);
    if (canon(r) !== canon(attendu)) fControle.push(`${JSON.stringify(entree)} → ${JSON.stringify(r)}`);
    if (r && !Object.isFrozen(r)) fControle.push(`${JSON.stringify(entree)} : pas figé`);
  }
  const avecControle = creerSeanceEssai({ lire: () => ({ ok: true, controle: { egal: false, chemins: ['devis.objet'] }, donnees: parLaBase(c0.base) }),
    composer: vraie });
  await avecControle.seance.demarrer();
  const pret = avecControle.seance.lire();
  if (!(pret.etape === 'pret' && pret.controle && egal(pret.controle, { egal: false, chemins: ['devis.objet'] }))) fControle.push(`prêt : ${JSON.stringify(pret.controle)}`);
  const autre = avecControle.seance.dansLaPresentation('classique');
  if (autre) {
    await autre.demarrer();
    const pa = autre.lire();
    if (!(pa.etape === 'pret' && pa.controle && egal(pa.controle, { egal: false, chemins: ['devis.objet'] }))) fControle.push(`autre présentation : ${JSON.stringify(pa.controle)}`);
    autre.arreter();
  } else fControle.push('dansLaPresentation a rendu null');
  avecControle.seance.arreter();
  const refusControle = creerSeanceEssai({ lire: () => ({ ok: true, controle: { echec: 'calcul du téléphone' }, donnees: parLaBase(abimee((x) => { x.version = VERSION_INSTANTANE + 1; })) }),
    composer: vraie });
  await refusControle.seance.demarrer();
  const rc = refusControle.seance.lire();
  if (!(rc.etape === 'refus' && rc.controle && egal(rc.controle, { echec: 'calcul du téléphone' }))) fControle.push(`refus : ${JSON.stringify(rc)}`);
  const sansControle = creerSeanceEssai({ lire: () => ({ ok: true, donnees: parLaBase(c0.base) }), composer: vraie });
  await sansControle.seance.demarrer();
  if ('controle' in sansControle.seance.lire()) fControle.push('sans contrôle : une clé « controle »');
  sansControle.seance.arreter();
  const malForme = creerSeanceEssai({ lire: () => ({ ok: true, controle: { egal: false, chemins: [], valeur: 'x' }, donnees: parLaBase(c0.base) }), composer: vraie });
  await malForme.seance.demarrer();
  if ('controle' in malForme.seance.lire()) fControle.push('un contrôle mal formé est recopié');
  malForme.seance.arreter();
  verifier('H.1 2c-3a : `controleDe` ne garde que trois formes ({ egal: true }, { egal: false, chemins }, { echec }), figées, sans aucune '
    + 'valeur ; la séance le recopie dans l’état prêt, dans la séance d’une autre présentation et dans un refus ; sans contrôle ou mal formé, '
    + 'aucune clé', fControle.length === 0, fControle.join(' | '));
});
await sousGarde('H.1', async () => {
  /* L'ARRÊT, à chaque étape : plus rien ne suit, rien ne reste. */
  const fautes = [];
  const fileTenue = differe();
  const a = creerSeanceEssai({ attendreLaFile: () => fileTenue.promesse });
  const pa = a.seance.demarrer();
  await vider();
  a.seance.arreter();
  fileTenue.tenir(BILAN_OK);
  await pa;
  if (a.journal.lectures !== 0 || a.seance.lire().etape !== 'enregistrement') fautes.push('arrêt pendant l’enregistrement');

  const lu = differe();
  const b = creerSeanceEssai({ lire: () => lu.promesse });
  const pb = b.seance.demarrer();
  await vider();
  b.seance.arreter();
  lu.tenir({ ok: true, donnees: donneesDe(CAS_A[0]) });
  await pb;
  if (b.journal.compositions !== 0) fautes.push('arrêt pendant la lecture');

  const rendu = differe();
  const c = creerSeanceEssai({ outilsOptions: { imprimer: () => rendu.promesse } });
  const pc = c.seance.demarrer();
  await vider();
  c.seance.arreter();
  c.f.fichiers.set(`${DOSSIER_IMPRESSION}/arrete.pdf`, TEMOIN);
  rendu.tenir({ uri: `${DOSSIER_IMPRESSION}/arrete.pdf`, numberOfPages: 2 });
  await pc;
  await vider();
  if (c.f.fichiers.size !== 0 || c.f.appels.some(([n]) => n === 'ecrire') || c.seance.lire().etape !== 'mise_en_page') {
    fautes.push(`arrêt pendant la mise en page : ${JSON.stringify([...c.f.fichiers.keys()])}`);
  }

  /* Une fabrique qui ne lit PAS doitContinuer : son fichier tardif est
     effacé par la séance. */
  const tard = differe();
  const effaces = [];
  const sourde = {
    fabriquer: async ({ surEtape }) => { surEtape('marque'); await tard.promesse; return { ok: true, uri: `${DOSSIER_APERCU}/tard.pdf`, pages: 1,
      pagesTelephone: 1, polices: {}, metadonnees: {}, octets: 10, brutEncoreLa: false, durees: {} }; },
    effacer: (u) => effaces.push(u),
    enCours: () => null,
  };
  const d = creerSeanceEssai({ fabrique: sourde });
  const pd = d.seance.demarrer();
  await vider();
  const pendant = d.seance.lire().etape;
  d.seance.arreter();
  tard.tenir();
  await pd;
  if (pendant !== 'marque' || !egal(effaces, [`${DOSSIER_APERCU}/tard.pdf`]) || d.seance.lire().etape !== 'marque') {
    fautes.push(`arrêt pendant la marque : ${pendant} ${JSON.stringify(effaces)} ${d.seance.lire().etape}`);
  }
  verifier('H.1 arrêter pendant l’enregistrement, la lecture, la mise en page, la marque : aucune étape ne suit, le fichier tardif est effacé',
    fautes.length === 0, fautes.join(' | '));
  const e = creerSeanceEssai();
  e.seance.arreter();
  await e.seance.demarrer();
  verifier('H.1 une séance arrêtée ne redémarre pas', e.journal.files === 0 && e.seance.lire().etape === 'repos', '');
});
await sousGarde('H.1', async () => {
  /* UN APERÇU PRÉCÉDENT SE TERMINE ENCORE. */
  const fautes = [];
  const fini = { ok: true, uri: `${DOSSIER_APERCU}/f.pdf`, pages: 1, pagesTelephone: 1, polices: {}, metadonnees: {}, octets: 10,
    brutEncoreLa: false, durees: {} };
  const precedent = differe();
  let occupe = true;
  const fab = { fabriquer: async () => fini, effacer: () => {}, enCours: () => (occupe ? precedent.promesse : null) };
  const a = creerSeanceEssai({ fabrique: fab });
  const pa = a.seance.demarrer();
  await vider();
  const etapeA = a.seance.lire().etape;
  occupe = false;
  precedent.tenir();
  await pa;
  if (!(etapeA === 'attente_precedent' && a.seance.lire().etape === 'pret' && a.journal.annonces[0] === 'Un aperçu précédent se termine encore…')) {
    fautes.push(`précédent fini : ${etapeA} ${a.seance.lire().etape} ${JSON.stringify(a.journal.annonces)}`);
  }
  const jamais = { fabriquer: async () => fini, effacer: () => {}, enCours: () => new Promise(() => {}) };
  const b = creerSeanceEssai({ fabrique: jamais });
  const pb = b.seance.demarrer();
  await vider();
  b.horloge.avancer(29999);
  await vider();
  const encore = b.seance.lire().etape;
  b.horloge.avancer(1);
  await pb;
  const r = b.seance.lire();
  if (!(encore === 'attente_precedent' && r.etape === 'refus' && r.phrase === 'Un aperçu précédent se termine encore : réessayez dans quelques secondes.'
    && r.bouton === 'reessayer' && b.journal.files === 0)) fautes.push(`précédent jamais fini : ${encore} ${JSON.stringify(r)}`);
  verifier('H.1 un aperçu précédent qui se termine : on l’attend ; 30 s sans fin : « Un aperçu précédent se termine encore : réessayez… »',
    fautes.length === 0, fautes.join(' | '));
});
await sousGarde('H.1', async () => {
  /* La phrase du long devis, à 5 s ; le navigateur ; deux démarrages ; l'afficheur qui échoue. */
  const fautes = [];
  const rendu = differe();
  const a = creerSeanceEssai({ outilsOptions: { imprimer: () => rendu.promesse } });
  const pa = a.seance.demarrer();
  await vider();
  const avant = a.seance.lire();
  a.horloge.avancer(4999);
  await vider();
  const a4999 = a.seance.lire().long;
  a.horloge.avancer(1);
  await vider();
  const apres = a.seance.lire();
  a.f.fichiers.set(`${DOSSIER_IMPRESSION}/long.pdf`, TEMOIN);
  rendu.tenir({ uri: `${DOSSIER_IMPRESSION}/long.pdf`, numberOfPages: 2 });
  await pa;
  if (!(avant.etape === 'mise_en_page' && avant.long === false && a4999 === false && apres.etape === 'mise_en_page' && apres.long === true
    && apres.phraseLongue === 'Sur un long devis, cela peut prendre jusqu’à une minute.' && a.seance.lire().etape === 'pret'
    && a.journal.annonces.length === 2)) fautes.push(`phrase longue : ${JSON.stringify(apres)}`);

  for (const [nom, fab] of [['surLeWeb', { surLeWeb: true, fabriquer: async () => { throw new Error('jamais'); }, effacer: () => {}, enCours: () => null }],
    ['étape « web »', { fabriquer: async () => ({ ok: false, etape: 'web' }), effacer: () => {}, enCours: () => null }]]) {
    const w = creerSeanceEssai({ fabrique: fab });
    await w.seance.demarrer();
    const e = w.seance.lire();
    if (!(e.etape === 'web' && typeof e.html === 'string' && e.html.startsWith('<!doctype html>') && egal(w.journal.annonces,
      ['Enregistrement de vos dernières modifications…', 'Aperçu prêt.']) && egal(w.journal.vibrations, ['reussite'])
      && (nom !== 'surLeWeb' || !w.journal.etats.includes('mise_en_page')))) fautes.push(`${nom} : ${JSON.stringify({ ...e, html: undefined })}`);
  }

  const d = creerSeanceEssai();
  const p1 = d.seance.demarrer();
  const p2 = d.seance.demarrer();
  await Promise.all([p1, p2]);
  if (!(p1 === p2 && d.journal.files === 1)) fautes.push('deux démarrages');

  const premier = d.seance.lire().uri;
  d.seance.echecAffichage('10 s sans fin de chargement');
  const r = d.seance.lire();
  const efface = !d.f.fichiers.has(premier);
  await d.seance.demarrer();
  const ensuite = d.seance.lire();
  if (!(r.etape === 'refus' && r.phrase === '[affichage] Le document n’a pas pu s’afficher.' && r.bouton === 'reessayer'
    && r.detail === '10 s sans fin de chargement' && efface && ensuite.etape === 'pret' && ensuite.uri === `${DOSSIER_APERCU}/id-2.pdf`)) {
    fautes.push(`afficheur : ${JSON.stringify(r)} → ${ensuite.etape} ${ensuite.uri}`);
  }
  d.seance.echecAffichage('encore');
  d.seance.arreter();
  d.seance.echecAffichage('après');
  verifier('H.1 la phrase du long devis à 5 s, pas avant ; au navigateur, la page et « Aperçu prêt. » ; deux démarrages = un seul ; '
    + 'l’afficheur qui échoue efface le fichier et propose de réessayer', fautes.length === 0, fautes.join(' | '));
  let e = null;
  try { creerSeance({ attendreLaFile: async () => BILAN_OK }); } catch (x) { e = x; }
  verifier('H.1 un outil de la séance manque : creerSeance LÈVE', !!e && /il manque/.test(e.message), e && e.message);
});
/* ================================================================== */
/*  G.5 et G.6 — LE CHOIX DE LA PRÉSENTATION (M1, étape 3, cahier §6,   */
/*  §7.8). Posées ICI, après H.1 : elles jouent la séance avec ses faux */
/*  outils (`creerSeanceEssai`), déclarés juste au-dessus.              */
/* ================================================================== */

section('G.5 La séance d’une autre présentation (M1), jouée : ni enregistrement, ni lecture, la même lecture au même instant');
await sousGarde('G.5', async () => {
  const fautes = [];
  const dit = (ok, quoi) => { if (!ok) fautes.push(quoi); };
  /* UNE SÉANCE PRÊTE, en Épuré par défaut. L'horloge AVANCE avant le
     choix : un successeur qui recomposerait avec `maintenant()` (S61) ne
     recevrait plus l'instant d'origine. */
  const s = creerSeanceEssai();
  await s.seance.demarrer();
  const e0 = s.seance.lire();
  const [donnees0, instant0, options0] = s.journal.appels[0] || [];
  /* M2 (cahier §4.4, S46) : une séance née du geste ne demande AUCUNE
     présentation — `{ presentation: null }` à la composition, qui montre
     « Épuré » quand rien n'est enregistré, et le DIT. */
  dit(e0.etape === 'pret' && e0.presentation === 'epure' && egal(options0, { presentation: null })
    && e0.presentationEnregistree === null && e0.presentationInconnue === false,
  `la première séance : ${e0.etape}, ${e0.presentation}, ${JSON.stringify(options0)}, ${e0.presentationEnregistree}, ${e0.presentationInconnue}`);
  s.horloge.avancer(60000);
  const avant = { files: s.journal.files, lectures: s.journal.lectures, annonces: s.journal.annonces.length };
  const neuve = s.seance.dansLaPresentation('classique');
  dit(!!neuve && typeof neuve.demarrer === 'function' && neuve !== s.seance, 'dansLaPresentation(« classique ») rend une séance NEUVE');
  dit(!s.f.fichiers.has(e0.uri), 'l’ancienne séance est ARRÊTÉE : son fichier est effacé tout de suite (S57)');
  dit(s.seance.dansLaPresentation('compact') === null, 'un second appel sur la séance remplacée rend `null` (N12, S49)');
  dit(!!neuve && neuve.lire().etape === 'repos', 'la séance neuve n’est pas démarrée (le parent la démarre)');
  if (neuve) {
    const etats = [];
    neuve.abonner(() => { const x = neuve.lire().etape; if (etats[etats.length - 1] !== x) etats.push(x); });
    await neuve.demarrer();
    const e1 = neuve.lire();
    const annonces = s.journal.annonces.slice(avant.annonces);
    const [donnees1, instant1, options1] = s.journal.appels[1] || [];
    dit(s.journal.files === avant.files && s.journal.lectures === avant.lectures,
      `ni l’enregistrement ni la lecture ne sont rappelés (S56) : files ${s.journal.files - avant.files}, lectures ${s.journal.lectures - avant.lectures}`);
    dit(egal(etats, ['presentation', 'mise_en_page', 'marque', 'pret']), `les étapes : ${JSON.stringify(etats)}`);
    dit(annonces[0] === 'Présentation « Classique »…' && annonces.length === 2 && !annonces.some((a) => /Enregistrement/.test(a)),
      `les annonces : ${JSON.stringify(annonces)}`);
    dit(donnees1 === donnees0 && instant1 === instant0 && instant1 !== s.horloge.maintenant() && egal(options1, { presentation: 'classique' }),
      'composer reçoit le MÊME objet de données, le MÊME instant (pas celui de l’horloge, S61) et { presentation: « classique » }');
    dit(e1.etape === 'pret' && e1.presentation === 'classique' && e1.uri !== e0.uri && s.f.fichiers.has(e1.uri),
      `l’état prêt porte « classique » : ${e1.etape} ${e1.presentation}`);
    /* UN SUCCESSEUR DE SUCCESSEUR : la lecture suit. */
    s.horloge.avancer(1000);
    const troisieme = neuve.dansLaPresentation('compact');
    if (troisieme) await troisieme.demarrer();
    const [donnees2, instant2, options2] = s.journal.appels[2] || [];
    dit(!!troisieme && troisieme.lire().etape === 'pret' && troisieme.lire().presentation === 'compact' && donnees2 === donnees0
      && instant2 === instant0 && egal(options2, { presentation: 'compact' }) && s.journal.lectures === avant.lectures,
    'un successeur de successeur garde la même lecture et le même instant');
    /* …et une séance ARRÊTÉE n'en rend plus. */
    if (troisieme) {
      troisieme.arreter();
      dit(troisieme.dansLaPresentation('epure') === null, 'après arreter(), plus de successeur');
    }
  }
  /* LES `null` : sa propre présentation, une clé inconnue, avant le
     démarrage, pendant l'attente, après un refus. */
  const p = creerSeanceEssai();
  dit(p.seance.dansLaPresentation('classique') === null, 'une séance au repos (jamais démarrée) : `null`');
  await p.seance.demarrer();
  dit(p.seance.dansLaPresentation('epure') === null, 'sa propre présentation : `null`');
  for (const cle of ['inconnue', 'Classique', '', null, undefined, 'toString', '__proto__']) {
    dit(p.seance.dansLaPresentation(cle) === null, `une clé inconnue (${String(cle)}) : \`null\``);
  }
  dit(p.seance.lire().etape === 'pret' && p.f.fichiers.has(p.seance.lire().uri), 'les `null` n’arrêtent rien : la séance reste prête, son fichier aussi');
  const fileTenue = differe();
  const a = creerSeanceEssai({ attendreLaFile: () => fileTenue.promesse });
  const pa = a.seance.demarrer();
  await vider();
  dit(a.seance.lire().etape === 'enregistrement' && a.seance.dansLaPresentation('classique') === null, 'pendant l’attente : `null` (I8.1)');
  fileTenue.tenir(BILAN_OK);
  await pa;
  const r = creerSeanceEssai({ lire: () => ({ ok: false, phrase: '[lecture du devis] Pas de connexion.', bouton: 'reessayer' }) });
  await r.seance.demarrer();
  dit(r.seance.lire().etape === 'refus' && r.seance.dansLaPresentation('classique') === null, 'après un refus : `null`');
  /* AU NAVIGATEUR : l'état « web » porte la présentation, et le choix y
     marche aussi. */
  const web = { surLeWeb: true, fabriquer: async () => { throw new Error('jamais'); }, effacer: () => {}, enCours: () => null };
  const w = creerSeanceEssai({ fabrique: web });
  await w.seance.demarrer();
  const wn = w.seance.lire().etape === 'web' && w.seance.lire().presentation === 'epure' ? w.seance.dansLaPresentation('compact') : null;
  if (wn) await wn.demarrer();
  /* La règle que SEUL Compact ajoute (`.designation` en ligne) : la page
     rendue est bien celle de Compact, et pas celle d'Épuré. */
  const COMPACT_SEUL = '.designation { display: inline; }';
  dit(!!wn && wn.lire().etape === 'web' && wn.lire().presentation === 'compact' && wn.lire().html.includes(COMPACT_SEUL)
    && !w.seance.lire().html.includes(COMPACT_SEUL) && feuilleDe('compact').includes(COMPACT_SEUL) && !feuilleDe('epure').includes(COMPACT_SEUL),
    'au navigateur : l’état « web » porte la présentation, et un successeur rend la page Compact');
  verifier('G.5 `dansLaPresentation` : une séance NEUVE, l’ancienne arrêtée (fichier effacé), `null` au second appel ; le successeur ne '
    + 'rappelle ni la file ni la lecture, annonce « Présentation « Classique »… », compose avec les MÊMES données au MÊME instant ; '
    + '`null` au repos, pendant l’attente, après un refus, sur sa propre présentation et une clé inconnue', fautes.length === 0, fautes.join(' | '));
});
await sousGarde('G.5', async () => {
  const fautes = [];
  /* UN SUCCESSEUR REFUSÉ (composer lève une fois) : « Réessayer » repart de
     l'étape « présentation », sans relire. */
  let lever = false;
  const s = creerSeanceEssai({ composer: (d, m, o) => { if (lever) { lever = false; throw new Error('boum'); } return composerEssai(d, m, o); } });
  await s.seance.demarrer();
  lever = true;
  const neuve = s.seance.dansLaPresentation('compact');
  const lectures = s.journal.lectures;
  if (neuve) await neuve.demarrer();
  const refus = neuve ? neuve.lire() : null;
  if (!(refus && refus.etape === 'refus' && refus.bouton === 'reessayer' && refus.origine === 'composition')) fautes.push(`le refus : ${JSON.stringify(refus)}`);
  const etats = [];
  if (neuve) neuve.abonner(() => { const x = neuve.lire().etape; if (etats[etats.length - 1] !== x) etats.push(x); });
  if (neuve) await neuve.demarrer();
  if (!(neuve && neuve.lire().etape === 'pret' && etats[0] === 'presentation' && s.journal.lectures === lectures && !etats.includes('lecture'))) {
    fautes.push(`« Réessayer » : ${JSON.stringify(etats)}, lectures ${s.journal.lectures - lectures}`);
  }
  /* `presentation_inconnue` (une composition qui la rend) : « Revenir au
     devis » — réessayer rendrait le même refus (E11, S60). */
  const x = creerSeanceEssai({ composer: async () => ({ ok: false, raison: 'presentation_inconnue' }) });
  await x.seance.demarrer();
  const ex = x.seance.lire();
  if (!(ex.etape === 'refus' && ex.bouton === 'revenir' && ex.phrase === '[composition] Une erreur inattendue a arrêté l’aperçu.'
    && ex.detail === 'presentation_inconnue')) fautes.push(`presentation_inconnue : ${JSON.stringify(ex)}`);
  /* Une présentation inconnue à la CRÉATION lève (une faute de
     programmation) ; les trois clés passent — et `null` aussi depuis M2
     (« celle de « Mon entreprise » », cahier §4.4 ; S46). */
  const leve = (o) => { try { creerSeanceEssai(o); return false; } catch (e) { return /présentation inconnue/.test(e.message); } };
  if (!leve({ presentation: 'inconnue' }) || !leve({ presentation: '' }) || !leve({ presentation: 'Épuré' })) fautes.push('une présentation inconnue ne lève pas');
  if (['epure', 'classique', 'compact', null].some((p) => leve({ presentation: p }))) fautes.push('une présentation connue (ou `null`) lève');
  const cl = creerSeanceEssai({ presentation: 'classique' });
  await cl.seance.demarrer();
  if (!(cl.seance.lire().presentation === 'classique' && egal(cl.journal.appels[0][2], { presentation: 'classique' })
    && cl.journal.annonces[0] === 'Enregistrement de vos dernières modifications…')) fautes.push('une séance créée en Classique, sans lecture');
  verifier('G.5 un successeur refusé repart, sur « Réessayer », de l’étape « présentation » sans relire ; `presentation_inconnue` → '
    + '« Revenir au devis » ; une présentation inconnue LÈVE à la création (`null` non : M2) ; sans `lecture`, une séance en Classique '
    + 'enregistre et lit', fautes.length === 0, fautes.join(' | '));
  /* LES DEUX LISTES, ÉCRITES DEUX FOIS (C.1 : aucun des deux fichiers
     n'importe l'autre) — et les noms, par la seule porte. */
  verifier('G.5 `PRESENTATIONS_DE_L_ECRAN` = `PRESENTATIONS` du gabarit, dans le même ordre (« epure », « classique », « compact ») ; '
    + '`PRESENTATION_PAR_DEFAUT` = « epure » ; `nomDeLaPresentation` rend les trois noms, `null` pour tout le reste (S36)',
  egal(PRESENTATIONS_DE_L_ECRAN, PRESENTATIONS) && egal(PRESENTATIONS_DE_L_ECRAN, ['epure', 'classique', 'compact'])
    && Object.isFrozen(PRESENTATIONS_DE_L_ECRAN) && PRESENTATION_PAR_DEFAUT === 'epure'
    && nomDeLaPresentation('epure') === 'Épuré' && nomDeLaPresentation('classique') === 'Classique' && nomDeLaPresentation('compact') === 'Compact'
    && [undefined, null, '', 'Épuré', 'EPURE', 'toString', '__proto__', 'constructor', 0].every((k) => nomDeLaPresentation(k) === null),
  JSON.stringify(PRESENTATIONS_DE_L_ECRAN));
});

/* M2 (cahier §4.4, §7.2 ; S44 à S48, S103) : LA PRÉSENTATION ENREGISTRÉE ET
   LE LOGO, joués avec la VRAIE composition (`composerLApercu`) — le double
   `composerEssai` ne prouve pas la résolution. */
await sousGarde('G.5', async () => {
  const fautes = [];
  const dit = (ok, quoi) => { if (!ok) fautes.push(quoi); };
  const vraie = (d, m, opt) => composerLApercu(d, m, POLICES_ESSAI, opt);
  const web = () => ({ surLeWeb: true, fabriquer: async () => { throw new Error('jamais'); }, effacer: () => {}, enCours: () => null });
  const avecPresentation = (nom, valeur) => cas(nom, { emetteur: { ...EM, presentation_devis: valeur } });
  /* SANS PRÉSENTATION ENREGISTRÉE : « Épuré », la présentation par défaut. */
  const s0 = creerSeanceEssai({ composer: vraie });
  await s0.seance.demarrer();
  const e0 = s0.seance.lire();
  dit(e0.etape === 'pret' && e0.presentation === 'epure' && e0.presentationEnregistree === null && e0.presentationInconnue === false
    && egal(s0.journal.appels[0][2], { presentation: null }), `sans présentation enregistrée : ${e0.presentation}, ${e0.presentationEnregistree}`);
  /* « CLASSIQUE » ENREGISTRÉE : la séance née du geste s'ouvre en Classique,
     et sa page EST celle de Classique (au navigateur, l'état porte la page). */
  const cCl = avecPresentation('G.5 M2 : « classique » enregistrée', 'classique');
  const s1 = creerSeanceEssai({ cas: cCl, composer: vraie, fabrique: web() });
  await s1.seance.demarrer();
  const e1 = s1.seance.lire();
  const [d1, i1] = s1.journal.appels[0] || [];
  dit(e1.etape === 'web' && e1.presentation === 'classique' && e1.presentationEnregistree === 'classique' && e1.presentationInconnue === false
    && egal(s1.journal.appels[0][2], { presentation: null }) && e1.html === vraie(d1, i1, { presentation: 'classique' }).html
    && e1.html !== vraie(d1, i1, { presentation: 'epure' }).html, `« classique » enregistrée : ${e1.etape}, ${e1.presentation} (S37)`);
  /* LE CHOIX COMPARE À LA PRÉSENTATION MONTRÉE (S45) : « Classique » n'est
     pas un choix, « Épuré » en est un. */
  dit(s1.seance.dansLaPresentation('classique') === null, 'sur la présentation montrée (« classique ») : `null` (S45)');
  const avantDonnees = JSON.stringify(d1);
  const n1 = s1.seance.dansLaPresentation('epure');
  dit(!!n1, 'essayer « Épuré » quand « Classique » est montrée : une séance neuve (S45)');
  if (n1) {
    await n1.demarrer();
    const en = n1.lire();
    dit(en.presentation === 'epure' && en.presentationEnregistree === 'classique' && en.presentationInconnue === false
      && egal(s1.journal.appels[1][2], { presentation: 'epure' }) && s1.journal.appels[1][0] === d1,
    `le successeur montre « epure » et garde l’enregistrée « classique » : ${en.presentation}, ${en.presentationEnregistree}`);
    /* ESSAYER N'ÉCRIT RIEN (S44) : ni la file, ni une lecture, ni les données
       gardées (la présentation enregistrée reste « classique »). */
    const n2 = n1.dansLaPresentation('compact');
    if (n2) await n2.demarrer();
    dit(!!n2 && n2.lire().presentation === 'compact' && n2.lire().presentationEnregistree === 'classique'
      && JSON.stringify(d1) === avantDonnees && d1.emetteur.presentation_devis === 'classique'
      && s1.journal.files === 1 && s1.journal.lectures === 1,
    `essayer « Compact » n’écrit rien : files ${s1.journal.files}, lectures ${s1.journal.lectures}, données ${JSON.stringify(d1) === avantDonnees ? 'intactes' : 'CHANGÉES'} (S44)`);
  }
  /* UNE VALEUR ENREGISTRÉE INCONNUE (une version plus récente) : « Épuré »,
     JAMAIS un refus (S38), et l'état le dit. */
  const s2 = creerSeanceEssai({ cas: avecPresentation('G.5 M2 : une présentation enregistrée inconnue', 'futuriste'), composer: vraie });
  await s2.seance.demarrer();
  const e2 = s2.seance.lire();
  dit(e2.etape === 'pret' && e2.presentation === 'epure' && e2.presentationEnregistree === null && e2.presentationInconnue === true,
    `une présentation enregistrée inconnue : ${e2.etape}, ${e2.presentation}, ${e2.presentationInconnue} (S38)`);
  const n4 = s2.seance.dansLaPresentation('compact');
  if (n4) await n4.demarrer();
  dit(!!n4 && n4.lire().presentationInconnue === true && n4.lire().presentationEnregistree === null,
    'son successeur garde « inconnue » (la même lecture)');
  /* LE LOGO LU (S103, S47) : les faits rangés dans l'état GARDENT `logo`,
     `logoLu` dit ses pixels, le temps de la lecture passe aux durées ; un
     successeur ne relit rien, et reçoit le MÊME objet de données. */
  const cLogo = CAS_A.find((c) => c.nom === 'M2 : un logo PNG opaque');
  const s3 = creerSeanceEssai({ cas: cLogo, composer: vraie, lire: () => ({ ok: true, donnees: donneesDe(cLogo), durees: { logo: 42 } }) });
  await s3.seance.demarrer();
  const e3 = s3.seance.lire();
  dit(!!cLogo && e3.etape === 'pret' && !!e3.faits && e3.faits.logo === 'present' && !!e3.logoLu && e3.logoLu.type === 'image/png'
    && e3.durees.logo === 42 && s3.journal.annonces[s3.journal.annonces.length - 1] === annoncePrete(e3.pages),
  `un logo lu : faits ${JSON.stringify(e3.faits)}, logoLu ${JSON.stringify(e3.logoLu)}, durée ${e3.durees && e3.durees.logo} (S103)`);
  const n3 = s3.seance.dansLaPresentation('classique');
  if (n3) await n3.demarrer();
  dit(!!n3 && n3.lire().faits.logo === 'present' && s3.journal.lectures === 1 && s3.journal.appels[1][0] === s3.journal.appels[0][0]
    && s3.journal.appels[1][0].logo === s3.journal.appels[0][0].logo, `le logo n’est pas relu par un successeur : lectures ${s3.journal.lectures} (S47)`);
  /* UN LOGO ILLISIBLE NE REFUSE PAS L'APERÇU (S48) : l'état est prêt, les
     faits disent « illisible », l'annonce dit « sans votre logo ». */
  const cIll = CAS_A.find((c) => c.nom === 'M2 : le logo n’a pas pu être lu (téléchargement)');
  const s4 = creerSeanceEssai({ cas: cIll, composer: vraie });
  await s4.seance.demarrer();
  const e4 = s4.seance.lire();
  dit(!!cIll && e4.etape === 'pret' && !!e4.faits && e4.faits.logo === 'illisible' && !!e4.logoLu && e4.logoLu.echec === 'telechargement'
    && s4.journal.annonces[s4.journal.annonces.length - 1] === `${annoncePrete(e4.pages)}, sans votre logo`
    && annoncePrete(2, true) === 'Aperçu prêt, 2 pages, sans votre logo' && annoncePrete(1, true) === 'Aperçu prêt, 1 page, sans votre logo',
  `un logo illisible : ${e4.etape}, ${JSON.stringify(e4.faits)}, ${JSON.stringify(s4.journal.annonces)} (S48)`);
  verifier('G.5 M2 : sans présentation enregistrée → Épuré ; « classique » enregistrée → Classique (sa page) ; le choix compare à la '
    + 'présentation MONTRÉE ; essayer n’écrit rien et le successeur garde l’enregistrée ; une valeur inconnue → Épuré, jamais un refus ; '
    + 'le logo lu reste dans les faits de l’état, n’est pas relu ; un logo illisible ne refuse pas l’aperçu et l’annonce le dit',
  fautes.length === 0, fautes.join(' | '));
});

section('G.6 L’écran du choix (M1), lu dans le code : deux cibles sœurs, des `Option` dans un groupe, le nom lu dans l’état, rien n’écrit');
await sousGarde('G.6', async () => {
  const f = 'src/components/ApercuDevis.js';
  const sf = arbreDe(f);
  const code = sansCommentaires(lire(f));
  const sourceDe = (n) => n.getText(sf);
  /* LA RANGÉE : UNE vue `s.rangeeDouble`, et ses deux `Pressable` SŒURS —
     aucune dans l'autre (S28), aucune rangée de plus (S31). */
  const doubles = noeudsDe(sf, (n) => ts.isJsxElement(n) && sourceDe(n.openingElement.tagName) === 'View'
    && /style=\{s\.rangeeDouble\}/.test(sourceDe(n.openingElement)));
  const cibles = doubles.length === 1 ? noeudsDe(doubles[0], (n) => ts.isJsxElement(n) && sourceDe(n.openingElement.tagName) === 'Pressable') : [];
  const imbriquee = cibles.some((c) => noeudsDe(c, (n) => n !== c && ts.isJsxElement(n) && sourceDe(n.openingElement.tagName) === 'Pressable').length > 0);
  const parentDe = (n) => { for (let p = n.parent; p; p = p.parent) if (ts.isJsxElement(p)) return p; return null; };
  verifier('G.6 la rangée : UNE vue `s.rangeeDouble`, et dedans DEUX `Pressable` sœurs, aucune imbriquée dans l’autre (S28, S31)',
    doubles.length === 1 && cibles.length === 2 && !imbriquee && cibles.every((c) => parentDe(c) === doubles[0])
    && (code.match(/s\.rangeeDouble/g) || []).length === 1, `${doubles.length} rangée(s), ${cibles.length} cible(s)`);
  const [gauche, droite] = cibles;
  const attr = (el, nom) => { const a = el && attributDe(el.openingElement, nom); return a && a.initializer ? sourceDe(a.initializer) : null; };
  const styleDe = (nom) => { const m = new RegExp(`\\n {2}${nom}: \\{([^}]*)\\}`).exec(code); return m ? m[1] : ''; };
  verifier('G.6 chaque cible fait 44 points au moins par sa boîte (`minHeight: TOUCHE`) ; la droite garde sa largeur (S29)',
    !!gauche && !!droite && /s\.rangee,/.test(attr(gauche, 'style') || '') && /minHeight: TOUCHE/.test(styleDe('rangee'))
    && /s\.cibleDroite/.test(attr(droite, 'style') || '') && /minHeight: TOUCHE/.test(styleDe('cibleDroite'))
    && /minWidth: TOUCHE/.test(styleDe('cibleDroite')) && /flexShrink: 0/.test(styleDe('cibleDroite'))
    && /paddingVertical: S\.xs/.test(styleDe('cibleDroite')), `${styleDe('cibleDroite')}`);
  verifier('G.6 les deux cibles sont des boutons qui disent s’ils sont ouverts : `aria-expanded` (que le navigateur rend) ET '
    + '`accessibilityState` ; la droite s’annonce « Présentation : {nom} », avec son indice fermé et ouvert (E2, E9)',
  !!gauche && !!droite && attr(gauche, 'aria-expanded') === '{montre}' && attr(droite, 'aria-expanded') === '{choix}'
    && attr(droite, 'accessibilityState') === '{{ expanded: choix }}' && attr(droite, 'accessibilityRole') === '"button"'
    && attr(droite, 'accessibilityLabel') === '{`${TEXTES_DE_L_ECRAN.presentationCible} : ${nom}`}'
    && attr(droite, 'accessibilityHint') === '{choix ? TEXTES_DE_L_ECRAN.presentationIndiceOuvert : TEXTES_DE_L_ECRAN.presentationIndice}'
    && attr(droite, 'onPress') === "{() => basculer('presentation')}", '');
  /* LE NOM VIENT DE L'ÉTAT DE LA SÉANCE, par la seule porte (E4, S58) :
     `etat.presentation` n'est lu que par `nomDeLaPresentation(…)`, dans une
     comparaison `=== etat.presentation`, ou passé à `phrasesDeLApercu` ; et
     le corps n'a AUCUNE prop `presentation`. */
  const lectures = noeudsDe(sf, (n) => ts.isPropertyAccessExpression(n) && sourceDe(n) === 'etat.presentation');
  const permises = lectures.filter((n) => (ts.isCallExpression(n.parent) && sourceDe(n.parent.expression) === 'nomDeLaPresentation')
    || (ts.isBinaryExpression(n.parent) && n.parent.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken)
    || (ts.isPropertyAssignment(n.parent) && sourceDe(n.parent.name) === 'presentation'));
  const fonctionDuCorps = noeudsDe(sf, (n) => ts.isFunctionDeclaration(n) && n.name && n.name.text === 'ApercuDevis')[0];
  const props = fonctionDuCorps && fonctionDuCorps.parameters[0] && ts.isObjectBindingPattern(fonctionDuCorps.parameters[0].name)
    ? fonctionDuCorps.parameters[0].name.elements.map((x) => sourceDe(x.propertyName || x.name)) : [];
  verifier('G.6 le nom de la présentation se lit dans l’état de la séance, par `nomDeLaPresentation` seul — jamais la clé à l’écran, '
    + 'aucune prop `presentation` (E4, S58)', lectures.length >= 3 && permises.length === lectures.length
    /* 2c-3b-4b (étape D, plan v2 §D.1), CHANGÉ EN LE DISANT : le corps
       reçoit aussi la plateforme, l'issue de la dernière validation, l'étape
       de la chaîne, et les deux gestes « Valider et numéroter » et
       « Refaire l’aperçu » — toujours aucune prop `presentation`. */
    && /const nom = nomDeLaPresentation\(etat\.presentation\);/.test(code)
    && egal(props, ['seance', 'onRevenir', 'onChoisirPresentation', 'plateforme', 'issue', 'etapeDeLaChaine', 'onValider', 'onRefaire']),
  `${lectures.length} lecture(s), ${permises.length} permise(s) ; props ${props.join(', ')}`);
  /* LES CHOIX : des `Option` importées de `./ui`, dans un `radiogroup`,
     dans l'ordre de `PRESENTATIONS_DE_L_ECRAN`. */
  const options = balisesJsx(sf, 'Option');
  const groupe = options.length === 1 ? parentDe(options[0]) : null;
  /* …et `Option` elle-même, lue dans `ui.js`, DIT son état : un rond
     plein ne s'entend pas. Sans `aria-checked`, le navigateur ne rend
     aucun état et VoiceOver n'entend aucun choix (S30 — le banc de
     l'étape 4 a montré que G.6 ne le voyait pas : seul
     `verifier-emetteur` refusait). */
  const corpsOption = (/export function Option\(\{ choisi, libelle, aide, onPress \}\) \{[\s\S]*?\n\}\n/.exec(sansCommentaires(lire('src/components/ui.js'))) || [''])[0];
  verifier('G.6 les choix sont des `Option` (importées de `./ui`), posées par `PRESENTATIONS_DE_L_ECRAN.map`, dans une vue '
    + '`accessibilityRole="radiogroup"` (E2) ; et `Option`, lue dans `ui.js`, dit son état : rôle « radio », '
    + '`accessibilityState={{ checked: !!choisi }}` ET `aria-checked={!!choisi}` (S30)',
  options.length === 1 && /import \{ BtnMain, BtnOutline, Option \} from '\.\/ui';/.test(code)
    && !!groupe && attr(groupe, 'accessibilityRole') === '"radiogroup"' && /\{PRESENTATIONS_DE_L_ECRAN\.map\(\(p\) => \(\s*<Option/.test(code)
    && /choisi=\{p === etat\.presentation\}/.test(code) && /libelle=\{nomDeLaPresentation\(p\)\}/.test(code)
    && /accessibilityRole="radio"/.test(corpsOption) && /accessibilityState=\{\{ checked: !!choisi \}\}/.test(corpsOption)
    && /aria-checked=\{!!choisi\}/.test(corpsOption), corpsOption ? '' : 'Option introuvable dans ui.js');
  /* `onChoisirPresentation` n'est APPELÉE que dans la branche
     `vue === 'presentation'` — là où le document n'est pas monté. */
  const appels = noeudsDe(sf, (n) => estAppelDe(n, 'onChoisirPresentation'));
  const dansLaBranche = (n) => {
    for (let p = n.parent; p; p = p.parent) {
      if (ts.isBinaryExpression(p) && p.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken && sourceDe(p.left) === 'choix') return true;
    }
    return false;
  };
  verifier('G.6 `onChoisirPresentation` n’est appelée qu’UNE fois, dans la branche `choix` (= `vue === \'presentation\'`), avec '
    + '`(p, seance)` ; toucher la présentation déjà choisie rend le document (`setVue(null)`)',
  appels.length === 1 && dansLaBranche(appels[0]) && sourceDe(appels[0]) === 'onChoisirPresentation(p, seance)'
    && /const choix = vue === 'presentation';/.test(code)
    && /onPress=\{\(\) => \(p === etat\.presentation \? setVue\(null\) : onChoisirPresentation\(p, seance\)\)\}/.test(code), '');
  verifier('G.6 l’étape « présentation » est une attente (`ATTENTE` la contient) : aucune cible pendant une fabrication (I8.1)',
    /const ATTENTE = new Set\(\[[^\]]*'presentation'[^\]]*\]\);/.test(code), '');
  /* RIEN N'EST ÉCRIT : ni l'api, ni supabase, ni la file, ni le stockage
     du téléphone, dans l'écran, la carte, la séance et les deux gestes
     (S26). */
  const gestes = [constanteDe(lire('src/screens/SaisieDevisScreen.js'), 'changerPresentationApercu'),
    constanteDe(lire('src/OpusApp.js'), 'changerPresentationExemple')];
  const textes = [...['src/components/ApercuDevis.js', 'src/components/CarteApercu.js', 'src/lib/etapes-apercu.js'].map((x) => sansCommentaires(lire(x))),
    ...gestes.map((g) => g || '')];
  const ECRIT = /\bapi\b|supabase|AsyncStorage|localStorage|fileRef|\bfile\.|enregistrer|majDevis|setItem/;
  verifier('G.6 ni `api`, ni `supabase`, ni la file, ni `AsyncStorage`, ni `localStorage` dans l’écran, la carte, la séance et les deux '
    + 'gestes (S26)', gestes.every(Boolean) && textes.every((x) => !ECRIT.test(x)),
  textes.map((x, i) => (ECRIT.exec(x) || [null])[0] && `${i} : ${ECRIT.exec(x)[0]}`).filter(Boolean).join(' | '));
  verifier('G.6 chaque geste remonte la carte : `setCleCarte((k) => k + 1)` et `setCleExemple((k) => k + 1)` (S27 — sans clé neuve, le '
    + 'dépliant resterait ouvert sur l’ancienne séance)', !!gestes[0] && /setCleCarte\(\(k\) => k \+ 1\);/.test(gestes[0])
    && !!gestes[1] && /setCleExemple\(\(k\) => k \+ 1\);/.test(gestes[1]), '');
  /* LA CARTE transmet, et c'est tout. */
  const carte = sansCommentaires(lire('src/components/CarteApercu.js'));
  /* 2c-3b-4b (étape D, plan v2 §D.2), CHANGÉ EN LE DISANT : elle passe
     aussi la plateforme, l'issue, l'étape de la chaîne et les deux gestes —
     et aucune autre logique. */
  verifier('G.6 la carte reçoit `onChoisirPresentation` et le TRANSMET au corps, telle quelle (4b : avec la plateforme, l’issue, '
    + 'l’étape de la chaîne, `onValider` et `onRefaire`, transmis tels quels)',
  /export default function CarteApercu\(\{\s*seance, onFermer, onChoisirPresentation = null, issue = null, etapeDeLaChaine = null, onValider = null, onRefaire = null,?\s*\}\)/.test(carte)
    && reduit(carte).includes(reduit(['<ApercuDevis',
      '  seance={seance}',
      '  onRevenir={onFermer}',
      '  onChoisirPresentation={onChoisirPresentation}',
      '  plateforme={Platform.OS}',
      '  issue={issue}',
      '  etapeDeLaChaine={etapeDeLaChaine}',
      '  onValider={onValider}',
      '  onRefaire={onRefaire}',
      '/>'].join('\n'))), '');
});

section('H.2 L’écran de l’aperçu : rien n’envoie, rien ne partage, rien n’imprime ; la carte est modale ; la fabrication part du geste');
await sousGarde('H.2', async () => {
  /* Le `composer` de l'application est celui que ce contrôle fait tourner
     depuis le début (H.1) : la même composition, octet pour octet. */
  const motifsEssai = [{ cle: 'devis_client' }, { cle: 'devis_delai' }, { cle: 'emetteur_mediateur' }];
  const ecarts = CAS_A.filter((c) => {
    const a = composerLApercu(donneesDe(c), MAINTENANT, POLICES_ESSAI);
    const b = composerEssai(donneesDe(c), MAINTENANT);
    const m = composerLApercu({ ...donneesDe(c), motifs: motifsEssai }, MAINTENANT, POLICES_ESSAI);
    return !(a.ok === b.ok && (!a.ok || (a.html === b.html && egal(a.document, b.document) && a.places === null
      && m.html === a.html && egal(m.places, compterLesPlaces(motifsEssai)))));
  }).map((c) => c.nom);
  verifier(`H.2 composerLApercu = la composition de H, sur les ${CAS_A.length} cas ; « motifs » ne change pas la page, il donne les places`,
    ecarts.length === 0 && CAS_A.length > 3, ecarts.join(' | '));
  /* M1, étape 2 (cahier §6.5) : les deux enveloppes, figées ENTIÈRES — elles
     passent les VRAIES polices, et le troisième argument que la séance leur
     donne (la présentation), sans rien y ajouter ni en retirer. */
  const ENVELOPPE_FIGEE = 'export function composerPourLApercu(donnees, maintenant, options) {\n'
    + '  return composerLApercu(donnees, maintenant, policesDuDevis(), options);\n}';
  verifier('H.2 composerPourLApercu passe les VRAIES polices (`policesDuDevis()`) et les options de la séance, des deux côtés — la '
    + 'fonction figée ENTIÈRE (cahier M1 §6.5)',
  [lire('src/lib/devis-pdf.js'), lire('src/lib/devis-pdf.web.js')].every((t) => sansCommentaires(t).includes(ENVELOPPE_FIGEE)
    && (sansCommentaires(t).match(/composerLApercu\(/g) || []).length === 1), '');
  const ECRAN = ['src/components/ApercuDevis.js', 'src/components/CarteApercu.js', 'src/lib/etapes-apercu.js',
    'src/components/AfficheurPdf.js', 'src/components/AfficheurPdf.web.js'];
  const fautes = [];
  for (const f of ECRAN) {
    const a = arbreDe(f);
    /* Ce que le CODE nomme (l'arbre) : un texte des Détails qui écrit
       « Pages : expo-print 3 · pdf-lib 3 » n'imprime rien. */
    noeudsDe(a, (n) => ts.isIdentifier(n) && ['enregistrerTout', 'Share', 'printAsync', 'printToFileAsync', 'shareAsync'].includes(n.text))
      .forEach((n) => fautes.push(`${f} : ${n.text}`));
    [...importsStatiquesDe(a), ...requiresDe(a).map(premierArgument)]
      .filter((m) => /react-native-share|partage|expo-print|expo-sharing/.test(m)).forEach((m) => fautes.push(`${f} : ${m}`));
  }
  verifier('H.2 ni `enregistrerTout` (E-G1 : il FERME la carte), ni `react-native-share`, ni `../lib/partage`, ni `Share`, ni '
    + '`expo-print` dans l’écran, la carte, la séance et les afficheurs', fautes.length === 0, fautes.join(' | '));

  const carte = arbreDe('src/components/CarteApercu.js');
  const racines = noeudsDe(carte, (n) => ts.isReturnStatement(n) && n.expression && fonctionDe(n)
    && fonctionDe(n).name && fonctionDe(n).name.getText(carte) === 'CarteApercu');
  const premiere = racines.length === 1 ? noeudsDe(racines[0], (n) => ts.isJsxOpeningElement(n))[0] : null;
  verifier('H.2 la carte est MODALE pour VoiceOver : `accessibilityViewIsModal` sur sa vue racine ; elle ne monte aucun `ScrollView`',
    !!premiere && !!attributDe(premiere, 'accessibilityViewIsModal') && balisesJsx(carte, 'ScrollView').length === 0, '');

  const corps = arbreDe('src/components/ApercuDevis.js');
  const demarrages = noeudsDe(corps, (n) => ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression)
    && n.expression.name.text === 'demarrer');
  const dansUnAppui = (n) => {
    for (let p = n.parent; p; p = p.parent) {
      if (ts.isJsxAttribute(p)) return p.name.getText(corps) === 'onPress';
      if (ts.isCallExpression(p) && ts.isIdentifier(p.expression) && /^use/.test(p.expression.text)) return false;
    }
    return false;
  };
  verifier('H.2 l’écran ne DÉMARRE la séance que sur un appui (« Réessayer ») — jamais dans un effet au montage (K2, S59)',
    demarrages.length === 1 && dansUnAppui(demarrages[0]), demarrages.map((n) => n.getText(corps)).join(' | '));
  /* …ET NULLE PART AILLEURS dans les vues de l'aperçu, sous AUCUNE forme
     (relecture « contrôles » du 27/11) : un `useEffect(() => {
     seance.demarrer(); }, [seance])` posé dans CarteApercu.js passait tout —
     le cliquet du linter ne le voit pas, et la vérification d'au-dessus ne
     lisait que le corps. `seance.demarrer`, `seance['demarrer']`, une
     déstructuration : chacune compte. */
  const VUES = ['src/components/ApercuDevis.js', 'src/components/CarteApercu.js', 'src/components/AfficheurPdf.js',
    'src/components/AfficheurPdf.web.js'];
  const mentions = VUES.flatMap((f) => {
    const a = arbreDe(f);
    return noeudsDe(a, (n) => (ts.isPropertyAccessExpression(n) && n.name.text === 'demarrer')
      || (ts.isElementAccessExpression(n) && ts.isStringLiteralLike(n.argumentExpression) && n.argumentExpression.text === 'demarrer')
      || (ts.isBindingElement(n) && (n.propertyName || n.name).getText(a) === 'demarrer')
      || (ts.isShorthandPropertyAssignment(n) && n.name.text === 'demarrer')).map((n) => `${f} : ${n.getText(a).slice(0, 60)}`);
  });
  verifier('H.2 …et aucune autre mention de `demarrer` dans les vues de l’aperçu (la carte, le corps, les afficheurs), sous aucune forme',
    mentions.length === 1 && mentions[0].startsWith('src/components/ApercuDevis.js : seance.demarrer'), mentions.join(' | '));
  const arrets = noeudsDe(corps, (n) => estAppelDe(n, 'useEffect') && /seance\.arreter\(\)/.test(n.getText(corps)));
  verifier('H.2 l’écran ARRÊTE la séance dans le nettoyage d’un effet (`useEffect(() => () => seance.arreter(), [seance])`)',
    arrets.length === 1 && reduit(arrets[0].getText(corps)) === 'useEffect(() => () => seance.arreter(), [seance])',
    arrets.map((n) => n.getText(corps)).join(' | '));
  const documents = balisesJsx(corps, 'AfficheurPdf');
  const sousUnDefilement = documents.filter((el) => {
    for (let p = el.parent; p; p = p.parent) {
      if (ts.isJsxElement(p) && p.openingElement.tagName.getText(corps) === 'ScrollView') return true;
    }
    return false;
  });
  verifier('H.2 le document n’est JAMAIS dans un `ScrollView` (une page qui défile dans une page qui défile ne défile plus)',
    documents.length === 2 && sousUnDefilement.length === 0, `${documents.length} afficheurs, ${sousUnDefilement.length} sous un ScrollView`);
  /* UN SEUL APPEL DE `detailsDeFabrication` — RÉÉCRIT À L'ÉTAPE 0 DE 2c-3b
     (TEL-5), EN LE DISANT. Il y en avait deux (ECR-1) : celui de la vue
     « Détails de la fabrication », et `detailsDeFabrication({ etat })` sur
     l'écran de REFUS, pour la seule ligne « Base et téléphone ». Les lignes
     de la comparaison d'Opus Dev ont déménagé dans `empreintes-apercu.js`
     (`lignesDeLaComparaison`), que l'écran ne charge que par
     `comparaisonDev`, DANS la branche `if (__DEV__)` : le refus l'appelle
     directement, et la vue passe ses lignes à `detailsDeFabrication` par
     `comparaison`. Aucun ne reçoit le document. */
  /* 2c-3b-2, ALLÈGEMENT (11/12/2026), EN LE DÉCIDANT : `detailsDeFabrication`
     vit dans `empreintes-apercu.js` ; l'écran l'appelle par `outilsDev()`
     (figée plus bas : le `require` DANS la branche `if (__DEV__)`), et la vue
     ne se rend que sous `__DEV__ &&`. Un appel direct (l'ancienne forme) ne
     compte plus : il n'y en a aucun. */
  const details = noeudsDe(corps, (n) => ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression)
    && n.expression.name.text === 'detailsDeFabrication' && reduit(n.expression.expression.getText(corps)) === 'outilsDev()');
  const detailsDirects = noeudsDe(corps, (n) => estAppelDe(n, 'detailsDeFabrication'));
  const OUTILS_DEV_FIGEE = reduit([
    'function outilsDev() {',
    '  if (__DEV__) {',
    "    return require('../lib/empreintes-apercu');",
    '  }',
    '  return null;',
    '}',
  ].join('\n'));
  const detailsDeLaVue = details.filter((n) => /plateforme: \{ version: Platform\.Version \}/.test(n.getText(corps))
    && /comparaison: comparaisonDev\(etat\)/.test(n.getText(corps)));
  const appelsComparaison = noeudsDe(corps, (n) => estAppelDe(n, 'comparaisonDev'));
  verifier('H.2 les Détails reçoivent l’état, la version d’iOS, les adresses, les empreintes et les lignes de `comparaisonDev(etat)` — '
    + 'JAMAIS le document (C-M13) ; `detailsDeFabrication` n’est plus appelé qu’une fois, et `comparaisonDev` deux (la vue et le refus : '
    + 'étape 0 de 2c-3b, TEL-5)',
  details.length === 1 && detailsDeLaVue.length === 1 && detailsDirects.length === 0 && appelsComparaison.length === 2
    && reduit(sansCommentaires(lire('src/components/ApercuDevis.js'))).includes(OUTILS_DEV_FIGEE)
    && reduit(sansCommentaires(lire('src/components/ApercuDevis.js'))).includes(reduit("{__DEV__ && vue === 'details' && ("))
    && appelsComparaison.every((n) => reduit(n.getText(corps)) === 'comparaisonDev(etat)')
    && details.every((n) => !/document|html|donnees/.test(n.getText(corps).replace(/afficheur: adresses/, ''))),
  `${details.length} appel(s) de detailsDeFabrication, ${appelsComparaison.length} de comparaisonDev : `
    + details.map((n) => reduit(n.getText(corps)).slice(0, 80)).join(' | '));
  /* L'ÉCRAN DE REFUS, figé ENTIER (correction de l'épreuve, ECR-1) : la
     phrase, UN bouton, puis, en `__DEV__` seulement, le détail de l'erreur
     et la ligne « Base et téléphone » de la comparaison d'Opus Dev quand la
     séance en porte une — écrite par `lignesDeLaComparaison`, jamais
     réécrite. À L'ÉTAPE 0 DE 2c-3b (TEL-5), EN LE DISANT : elle n'est plus
     prise dans `detailsDeFabrication` par son préfixe, mais rendue par
     `comparaisonDev(etat)`, dont la forme ENTIÈRE est figée juste après (le
     `require` de `empreintes-apercu` DANS la branche `if (__DEV__)`, rien
     dans la version publiée). Avant cette correction,
     la séance recopiait la comparaison dans l'état d'un refus, et rien ne la
     montrait : c'est la forme qui EXIGE ce rendu (la démonstration ne fait
     jamais de comparaison — `api.mode === 'supabase'` —, aucune mesure au
     navigateur ne peut le voir sans écrire du code d'essai dans `src/`). */
  const REFUS_FIGE = reduit([
    "  if (etat.etape === 'refus') {",
    "    const revenir = etat.bouton === 'revenir';",
    "    return (",
    "      <ScrollView style={s.fondRefus} contentContainerStyle={s.refus}>",
    "        <Text style={s.refusTexte} accessibilityRole=\"alert\">{etat.phrase}</Text>",
    "        {revenir",
    "          ? <BtnMain label={BOUTONS.revenir} onPress={() => { if (onRevenir) onRevenir(); }} />",
    "          : <BtnMain label={BOUTONS.reessayer} onPress={() => { seance.demarrer(); }} />}",
    "        {__DEV__ && !!etat.detail && <Text style={s.detail}>{etat.detail}</Text>}",
    "        {__DEV__ && !!etat.controle && comparaisonDev(etat).map((l) => <Text key={l} style={s.detail}>{l}</Text>)}",
    "      </ScrollView>",
    "    );",
    "  }",
  ].join('\n'));
  const COMPARAISON_DEV_FIGEE = reduit([
    'function comparaisonDev(etat) {',
    '  if (__DEV__) {',
    "    return require('../lib/empreintes-apercu').lignesDeLaComparaison(etat && etat.controle);",
    '  }',
    '  return [];',
    '}',
  ].join('\n'));
  const corpsApercuReduit = reduit(sansCommentaires(lire('src/components/ApercuDevis.js')));
  verifier('H.2 l’écran de REFUS figé ENTIER : la phrase, un bouton, puis en `__DEV__` le détail et la ligne « Base et téléphone » '
    + '(rendue par `comparaisonDev(etat)`, figée ENTIÈRE : le `require` de `empreintes-apercu` dans la branche `if (__DEV__)`, `[]` '
    + 'sinon) quand la séance porte une comparaison (ECR-1 ; étape 0 de 2c-3b, TEL-5) ; plus aucun `PREFIXE_BASE_ET_TELEPHONE` dans l’écran',
  corpsApercuReduit.split(REFUS_FIGE).length === 2
    && corpsApercuReduit.split(COMPARAISON_DEV_FIGEE).length === 2
    && !corpsApercuReduit.includes('PREFIXE_BASE_ET_TELEPHONE'),
  `refus ${corpsApercuReduit.split(REFUS_FIGE).length - 1}, comparaisonDev ${corpsApercuReduit.split(COMPARAISON_DEV_FIGEE).length - 1}`);
  verifier('H.2 « Détails de la fabrication » n’existe qu’en `__DEV__`', /\{__DEV__ && \(\s*<View style=\{s\.dev\}>/.test(lire('src/components/ApercuDevis.js')), '');

  /* LES MOTS DE L'ÉCRAN (Annexe A.2), écrits ICI en toutes lettres (K11). */
  const ORACLE_ECRAN = {
    rangee: 'Aperçu du devis (page A4)',
    rangeeVoix: 'Voir l’aperçu du devis, en pages A4, sans numéro. Opus ne l’envoie nulle part.',
    pasEnBase: 'L’aperçu sera possible dès que ce devis aura une ligne ou un objet.',
    pasEncoreEnregistre: 'L’aperçu sera possible dès que ce devis sera enregistré.',
    android: 'L’aperçu en pages A4 se fait sur iPhone.',
    titre: 'Aperçu du devis',
    retour: '‹ Devis',
    retourVoix: 'Revenir au devis',
    depliant: 'Ce que montre cet aperçu',
    /* `replier` a rejoint `ORACLE_OPUS_DEV` (2c-3b-2, allègement, pistes A
       et B réunies, EN LE DÉCIDANT) : seul le bouton des Détails, en Opus
       Dev, le lit. */
    /* 2c-2 (cahier §6.1, D35 ; réponse Q2 du propriétaire, le 29/11) :
       `pasComplet` sort — la page ne porte plus aucune place « [prochaine
       version d’Opus : …] » —, et « Ce que montre cet aperçu » dit un fait
       par phrase, chacune dans son état (jouées plus bas).
       2c-3b-4b (plan v2 de la reprise, §E.3, mineur 4) : changée EN LE
       DÉCIDANT — le numéro et la date se posent à la VALIDATION. */
    numeroEtDate: 'Le numéro et la date du devis se poseront quand vous le validerez avec « Valider et numéroter » : '
      + 'ce sera la date du jour de la validation, pas celle du jour où vous l’enverrez.',
    /* M1 (cahier §6.2) : l'ancienne phrase (« La présentation changera avec
       les trois modèles et votre logo ; le contenu, non. ») est retirée ;
       celle-ci dit la présentation REGARDÉE. Copie suivie, mot pour mot. */
    presentation: 'Cet aperçu est en présentation « {nom} » ; le contenu du devis est le même dans les trois présentations.',
    /* Relecture DROIT-4 du 30/11 : « sortent du code de la consommation » était
       faux — L. 221-2 n'écarte ces chantiers que du chapitre des contrats hors
       établissement et à distance ; le médiateur, les informations de
       L. 111-1, le label RGE restent dus. Copie suivie, mot pour mot. */
    neuf: 'Ce devis porte sur un bâtiment neuf ou une transformation importante (« Le chantier ») : ces chantiers sortent des règles du code '
      + 'de la consommation sur les contrats signés hors de vos locaux ou à distance (art. L.\u00a0221-2), donc la page ne porte ni '
      + 'le droit de rétractation et son formulaire, ni la demande de commencer avant '
      + 'la fin du délai, ni les sept jours avant tout paiement. Ce que le code de la construction peut demander est dit sous '
      + '« À vérifier », dans « Pour le remettre ».',
    exemple: 'Cet exemple est inventé : il ne se remet jamais.',
    fichier: 'Opus ne l’envoie nulle part ; il est effacé quand vous fermez cet aperçu (après une fermeture forcée d’Opus, le prochain aperçu l’efface).',
    rienNeManque: 'Rien ne manque de ce qu’Opus vérifie aujourd’hui.',
    web: 'Au navigateur : ni pages, ni marque sur chaque page, ni numéros de page.',
    bandeWeb: 'APERÇU — ce document n’est pas remis',
    /* 2c-3b-4b (plan v2 §D.4, PAGE-7), changé EN LE DISANT à l'étape D :
       la bande d'une page VALIDÉE au navigateur. Mot pour mot. */
    bandeWebValide: 'Page du devis, sans ses pages A4 ni leurs marques : le document se fabrique sur iPhone.',
    /* 2c-3b-2, ALLÈGEMENT DU PAQUET PUBLIÉ (11/12/2026), EN LE DÉCIDANT : les
       textes qui ne servent qu'à Opus Dev (« Détails de la fabrication », la
       ligne, les sept boutons et le titre des exemples) ont déménagé dans
       `TEXTES_D_OPUS_DEV` (`empreintes-apercu.js`, chargé seulement sous
       `__DEV__`) — ils partaient dans la version publiée. Leur oracle,
       `ORACLE_OPUS_DEV`, plus bas, les tient mot pour mot, comme celui-ci. */
    /* M1 (cahier §6.2) : le choix de la présentation, en toutes lettres. */
    presentationCible: 'Présentation',
    presentationIndice: 'Essayer une autre présentation de ce devis.',
    presentationIndiceOuvert: 'Touchez de nouveau pour revenir au document.',
    /* M2 (cahier M2 §6.3, A1 à A4) : la tête du dépliant n'est plus UNE
       phrase — « l’aperçu s’ouvre toujours en « Épuré » » n'est plus vrai
       d'un devis (S43) : elle dit où vit le choix. Mot pour mot. */
    teteEnregistree: 'Choisissez une présentation pour voir ce devis autrement. Votre devis ne change pas, et ce choix n’est pas gardé : '
      + 'l’aperçu s’ouvre toujours dans la présentation de vos devis, « {nom} », choisie dans « Mon entreprise ».',
    teteParDefaut: 'Choisissez une présentation pour voir ce devis autrement. Votre devis ne change pas, et ce choix n’est pas gardé : '
      + 'l’aperçu s’ouvre toujours en « Épuré », tant que vous n’en choisissez pas une autre dans « Mon entreprise ».',
    teteInconnue: 'Choisissez une présentation pour voir ce devis autrement. Votre devis ne change pas, et ce choix n’est pas gardé : '
      + 'l’aperçu s’ouvre en « Épuré », car votre présentation enregistrée n’est pas connue de cette version d’Opus. Mettez Opus à jour.',
    teteExemple: 'Choisissez une présentation pour voir cet exemple autrement. Rien n’est gardé : un exemple s’ouvre toujours en « Épuré ».',
    /* A5 à A7 bis : la présentation regardée, pour un devis (la phrase de M1
       ne se dit plus que d'un exemple). */
    presentationEnregistree: 'Cet aperçu est dans la présentation de vos devis, « {nom} » ; le contenu du devis est le même dans les trois '
      + 'présentations.',
    presentationParDefaut: 'Cet aperçu est en « Épuré », la présentation par défaut ; le contenu du devis est le même dans les trois '
      + 'présentations.',
    presentationEssai: 'Cet aperçu essaie « {nom} » ; vos devis restent en « {enregistree} ». Le contenu du devis est le même dans les trois '
      + 'présentations.',
    presentationEssaiInconnue: 'Cet aperçu essaie « {nom} » ; vos devis restent dans la présentation choisie dans « Mon entreprise ». Le '
      + 'contenu du devis est le même dans les trois présentations.',
    /* A9 : le logo illisible — dans la liste ET au-dessus du document. */
    logoIllisible: 'Votre logo n’a pas pu être lu : cet aperçu est fait sans lui. Fermez cet aperçu et rouvrez-le ; s’il manque encore, '
      + 'renvoyez-le dans « Mon entreprise ».',
    /* 2c-3b-2 (cahier 2c-3b §4.8), EN LE DÉCIDANT : la phrase du septième
       exemple, la page d'un devis VALIDÉ, mot pour mot (DR-20) — son NOM
       (le bouton) est dans `ORACLE_OPUS_DEV`. */
    exempleValide: 'Cet exemple est inventé : il montre la page d’un devis validé, avec un numéro et une date qui ne sont pas réels.',
    presentations: {
      epure: { nom: 'Épuré', phrase: 'Chaque ligne avec son détail en dessous.' },
      classique: {
        nom: 'Classique',
        phrase: 'Un tableau à colonnes séparées par des traits : la quantité, le prix à l’unité et le total de chaque ligne, et son taux de '
          + 'TVA au régime réel.',
      },
      compact: { nom: 'Compact', phrase: 'Le détail des travaux plus serré, pour gagner un peu de place ; les textes de loi restent entiers.' },
    },
  };
  verifier('H.2 les textes de l’écran (`TEXTES_DE_L_ECRAN`) = l’Annexe A.2, mot pour mot, dans les deux sens',
    egal(TEXTES_DE_L_ECRAN, ORACLE_ECRAN), JSON.stringify(Object.keys(TEXTES_DE_L_ECRAN).filter((k) => !egal(TEXTES_DE_L_ECRAN[k], ORACLE_ECRAN[k]))));
  /* LES TEXTES D'OPUS DEV (2c-3b-2, allègement du paquet publié), écrits ICI
     en toutes lettres, comme ceux de l'écran (K11) : ils ont quitté
     `TEXTES_DE_L_ECRAN` pour `TEXTES_D_OPUS_DEV` (`empreintes-apercu.js`), et
     aucune clé n'est dans les deux (un texte ne peut pas revenir dans le
     paquet publié par une seconde copie). */
  const ORACLE_OPUS_DEV = {
    /* Le bouton des Détails, vue ouverte (il était dans `ORACLE_ECRAN`). */
    replier: 'Revenir au document',
    details: 'Détails de la fabrication',
    calculEmpreintes: 'Calcul des empreintes…',
    exemplesTitre: 'Pour les essais de l’aperçu (Opus Dev seulement)',
    exempleUneLigne: 'Exemple : 1 ligne',
    exempleCinqPostes: 'Exemple : 5 postes (9 lignes)',
    exempleSoixanteLignes: 'Exemple : 60 lignes',
    /* 2c-2 (cahier §7) : les deux exemples nouveaux, écrits ici en toutes
       lettres comme les trois autres. */
    exempleToutUrgent: 'Exemple : tout urgent',
    exempleBatimentNeuf: 'Exemple : bâtiment neuf',
    titreExemple: 'Exemple d’aperçu',
    /* A11 : le sixième exemple. */
    exempleAvecUnLogo: 'Exemple : avec un logo',
    /* 2c-3b-2 (cahier 2c-3b §4.8) : le septième, la page d'un devis VALIDÉ. */
    exempleDevisValide: 'Exemple : devis validé',
  };
  verifier('H.2 les textes d’Opus Dev (`TEXTES_D_OPUS_DEV`, `empreintes-apercu.js`) = leur oracle, mot pour mot, dans les deux sens, et '
    + 'AUCUNE de leurs clés n’est restée dans `TEXTES_DE_L_ECRAN` (2c-3b-2, allègement)',
  egal(TEXTES_D_OPUS_DEV, ORACLE_OPUS_DEV) && Object.isFrozen(TEXTES_D_OPUS_DEV)
    && Object.keys(ORACLE_OPUS_DEV).every((k) => !Object.prototype.hasOwnProperty.call(TEXTES_DE_L_ECRAN, k)),
  JSON.stringify({
    ecarts: Object.keys({ ...TEXTES_D_OPUS_DEV, ...ORACLE_OPUS_DEV }).filter((k) => !egal(TEXTES_D_OPUS_DEV[k], ORACLE_OPUS_DEV[k])),
    restees: Object.keys(ORACLE_OPUS_DEV).filter((k) => Object.prototype.hasOwnProperty.call(TEXTES_DE_L_ECRAN, k)),
  }));
  /* …ET AUCUNE AUTRE COPIE, NULLE PART (banc final de 2c-3b-2, le trou
     AL3c, MESURÉ) : « Revenir au document » et « Détails de la fabrication »
     remis en constantes libres dans `etapes-apercu.js` (publié) passaient
     tout — ce contrôle, qui ne regardait que les clés de
     `TEXTES_DE_L_ECRAN`, et `lire-exports`, dont les marques ne sont pas ces
     textes —, et le `.hbc` iOS publié reprenait 451 octets. LA PROPRIÉTÉ,
     par l'arbre : aucune chaîne du code (littéral, gabarit, texte JSX) d'un
     fichier de `src/`, d'`App.js` ou d'`index.js` AUTRE QUE
     `empreintes-apercu.js` ne contient un texte de `TEXTES_D_OPUS_DEV`. Les
     commentaires ne comptent pas (ils ne partent pas dans le paquet). Et la
     vérification n'est pas aveugle : chaque texte est bien trouvé, une fois,
     dans `empreintes-apercu.js`. */
  const fichiersDuPaquetH2 = spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'App.js', 'index.js', 'src'],
    { encoding: 'utf8' }).stdout.split('\n').filter((x) => /\.(js|jsx|ts|tsx)$/.test(x) && existsSync(x));
  const chainesDuCodeDe = (x) => {
    const a = ts.createSourceFile(x, lire(x), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const t = [];
    noeudsDe(a, (n) => ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n)
      || ts.isTemplateTail(n) || ts.isJsxText(n)).forEach((n) => t.push(n.text));
    return t;
  };
  const textesDev = Object.entries(TEXTES_D_OPUS_DEV);
  const copiesDev = [];
  const chezEux = {};
  for (const x of fichiersDuPaquetH2) {
    const chaines = chainesDuCodeDe(x);
    for (const [cle, texte] of textesDev) {
      const n = chaines.filter((c) => c.includes(texte)).length;
      if (!n) continue;
      if (x === 'src/lib/empreintes-apercu.js') chezEux[cle] = n;
      else copiesDev.push(`${x} : « ${texte} » (${cle})`);
    }
  }
  verifier(`H.2 aucun texte d’Opus Dev (\`TEXTES_D_OPUS_DEV\`) n’est écrit dans une chaîne du code d’un autre fichier que `
    + `empreintes-apercu.js (${fichiersDuPaquetH2.length} fichiers de src/, App.js, index.js) — une copie libre le renverrait dans la version `
    + 'publiée (banc final de 2c-3b-2, AL3c) ; et chacun y est bien trouvé, une fois',
  copiesDev.length === 0 && fichiersDuPaquetH2.length > 50 && textesDev.length === Object.keys(ORACLE_OPUS_DEV).length
    && textesDev.every(([cle]) => chezEux[cle] === 1),
  [...copiesDev, ...textesDev.filter(([cle]) => chezEux[cle] !== 1).map(([cle]) => `${cle} : ${chezEux[cle] || 0} fois dans empreintes-apercu.js`)]
    .join(' | ') || `${fichiersDuPaquetH2.length} fichiers`);
  /* LES COPIES DE `mesure-apercu` (M2, cahier §7.9) : la mesure au navigateur
     écrit ses textes attendus EN TOUTES LETTRES (K11) — sinon elle ne
     verrait pas un texte changé dans `etapes-apercu.js`. Mais une copie qui
     diverge de l'oracle ferait rougir la mesure… ou passer une mesure qui
     ne cherche plus le bon texte. Chaque copie = sa ligne de l'oracle, mot
     pour mot, et chacune écrite UNE fois. */
  {
    const m = lire('scripts/mesure-apercu.mjs');
    const COPIES = {
      PHRASE_DU_CHOIX_EXEMPLE: 'presentation', TETE_DE_L_EXEMPLE: 'teteExemple', TETE_DU_CHOIX: 'teteParDefaut',
      TETE_ENREGISTREE: 'teteEnregistree', PHRASE_ENREGISTREE: 'presentationEnregistree', PHRASE_PAR_DEFAUT: 'presentationParDefaut',
      PHRASE_DE_L_ESSAI: 'presentationEssai', LOGO_ILLISIBLE: 'logoIllisible',
    };
    const ecarts = Object.entries(COPIES).filter(([nom, cle]) => {
      const vus = [...m.matchAll(new RegExp(`\\bconst ${nom} = '([^'\\n]*)';`, 'g'))];
      return vus.length !== 1 || vus[0][1] !== ORACLE_ECRAN[cle];
    }).map(([nom]) => nom);
    verifier('H.2 les huit copies de `mesure-apercu` (têtes A1, A2, A4 ; phrases A5 à A7 et de M1 ; A9) = l’oracle, mot pour mot, une fois chacune',
      ecarts.length === 0, ecarts.join(', '));
    verifier('H.2 …et la mesure ne garde plus la tête de M1 (« l’aperçu s’ouvre toujours en « Épuré ». », fin de phrase), fausse pour un devis depuis M2',
      !m.includes('l’aperçu s’ouvre toujours en « Épuré ».'), '');
  }
  /* LA RÈGLE DES TEXTES DU CHOIX, CHANGÉE EN LE DISANT (M2, cahier M2 §6.3).
     Jusqu'à M1, ils ne disaient ni « Mon entreprise » ni « logo » : c'était
     M2 qui dirait où vit le choix, le jour où ce serait vrai. C'est vrai
     depuis M2 : ils le disent, comparés MOT POUR MOT à l'oracle ci-dessus
     (A1 à A11). La règle qui reste : AUCUN ne dit qu'un essai s'enregistre
     (une tête dit « ce choix n’est pas gardé » ou « Rien n’est gardé », un
     essai dit que « vos devis restent » où ils sont) ; AUCUNE phrase de
     REFUS n'écrit « Épuré » en dur (elle nommerait une présentation qui
     n'est peut-être pas celle de départ, ECT-3 de M1). Le compte fermé des
     textes du choix passe de 12 à 20 : les quatre têtes, les quatre phrases
     d'un devis, A9, et ceux de M1 (la tête unique en moins). Les noms et
     phrases sont gelés, jusque dans leurs objets. */
  const T_ = TEXTES_DE_L_ECRAN;
  const textesDuChoix = [T_.presentationCible, T_.presentationIndice, T_.presentationIndiceOuvert, T_.teteEnregistree, T_.teteParDefaut,
    T_.teteInconnue, T_.teteExemple, T_.presentation, T_.presentationEnregistree, T_.presentationParDefaut, T_.presentationEssai,
    T_.presentationEssaiInconnue, T_.logoIllisible, TEXTES_DES_ETAPES.presentation,
    ...Object.values(T_.presentations || {}).flatMap((x) => [x.nom, x.phrase])];
  const TETES = [T_.teteEnregistree, T_.teteParDefaut, T_.teteInconnue, T_.teteExemple];
  const ENREGISTRE_UN_ESSAI = /\b(est|sera|sont|seront) (gardée?s?|enregistrée?s?)\b|s’enregistre|enregistr(é|e)(e|s)? (dans|par) l’aperçu/i;
  verifier('H.2 les textes du choix de la présentation (20, M2) : aucun ne dit qu’un essai s’enregistre — chaque tête dit que le choix '
    + 'n’est pas gardé, chaque essai que « vos devis restent » ; aucune phrase de refus n’écrit « Épuré » en dur ; ses objets sont gelés',
  textesDuChoix.length === 20 && textesDuChoix.every((x) => typeof x === 'string' && x && !ENREGISTRE_UN_ESSAI.test(x))
    && TETES.every((x) => /ce choix n’est pas gardé|Rien n’est gardé/.test(x))
    && [T_.presentationEssai, T_.presentationEssaiInconnue].every((x) => x.includes('vos devis restent'))
    && Object.values(PHRASES_DE_LA_SEANCE).every((x) => !x.includes('Épuré'))
    && Object.isFrozen(T_.presentations) && Object.values(T_.presentations).every(Object.isFrozen)
    && egal(Object.keys(T_.presentations), PRESENTATIONS_DE_L_ECRAN), textesDuChoix.join(' | '));
  /* LA TÊTE ET LA PHRASE DE LA PRÉSENTATION, JOUÉES (M2, §6.3) : chaque
     cas, en toutes lettres — pas par l'oracle des textes, par la RÈGLE
     (`teteDuChoix`, `phraseDeLaPresentation`). */
  const O = ORACLE_ECRAN;
  const nomme = (t, nom, enr) => t.replace('{nom}', nom).replace('{enregistree}', enr || '');
  const JEU_TETE = [
    ['rien d’enregistré : A2', teteDuChoix({}), O.teteParDefaut],
    ['« classique » enregistrée : A1, son nom', teteDuChoix({ enregistree: 'classique' }), nomme(O.teteEnregistree, 'Classique')],
    ['« epure » enregistrée : A1, son nom', teteDuChoix({ enregistree: 'epure' }), nomme(O.teteEnregistree, 'Épuré')],
    ['une valeur inconnue : A3', teteDuChoix({ inconnue: true }), O.teteInconnue],
    ['une clé enregistrée qui n’est pas une présentation : A2', teteDuChoix({ enregistree: 'futuriste' }), O.teteParDefaut],
    ['un exemple : A4, même avec une présentation enregistrée', teteDuChoix({ exemple: true, enregistree: 'classique' }), O.teteExemple],
    ['ouvert en Épuré, rien d’enregistré : A6', phraseDeLaPresentation({ presentation: 'epure' }), O.presentationParDefaut],
    ['ouvert en Classique enregistrée : A5', phraseDeLaPresentation({ presentation: 'classique', enregistree: 'classique' }),
      nomme(O.presentationEnregistree, 'Classique')],
    ['ouvert en Épuré enregistrée : A5', phraseDeLaPresentation({ presentation: 'epure', enregistree: 'epure' }),
      nomme(O.presentationEnregistree, 'Épuré')],
    ['essai de Compact, rien d’enregistré : A7, « Épuré »', phraseDeLaPresentation({ presentation: 'compact' }),
      nomme(O.presentationEssai, 'Compact', 'Épuré')],
    ['essai d’Épuré, Classique enregistrée : A7, « Classique »', phraseDeLaPresentation({ presentation: 'epure', enregistree: 'classique' }),
      nomme(O.presentationEssai, 'Épuré', 'Classique')],
    ['ouvert en Épuré, valeur inconnue : A6', phraseDeLaPresentation({ presentation: 'epure', inconnue: true }), O.presentationParDefaut],
    ['essai de Compact, valeur inconnue : A7 bis', phraseDeLaPresentation({ presentation: 'compact', inconnue: true }),
      nomme(O.presentationEssaiInconnue, 'Compact')],
    ['un exemple : la phrase de M1', phraseDeLaPresentation({ presentation: 'classique', exemple: true, enregistree: 'compact' }),
      nomme(O.presentation, 'Classique')],
    ['une présentation montrée inconnue : rien', phraseDeLaPresentation({ presentation: 'futuriste', enregistree: 'classique' }), null],
    ['une présentation montrée absente : rien', phraseDeLaPresentation({}), null],
  ];
  const fauxTete = JEU_TETE.filter(([, a, b]) => a !== b).map(([n, a]) => `${n} : ${a}`);
  verifier(`H.2 M2 : la tête du dépliant (A1 à A4) et la phrase de la présentation (A5 à A7 bis), jouées (${JEU_TETE.length} cas, en toutes lettres)`,
    fauxTete.length === 0, fauxTete.join(' | '));
  const JEU = [
    [resumeDuDocument(3), '3 pages · « APERÇU » sur chaque page'], [resumeDuDocument(1), '1 page · « APERÇU » sur chaque page'],
    [ligneAvantLeDocument(3), 'Aperçu du devis, 3 pages'], [ligneAvantLeDocument(1), 'Aperçu du devis, 1 page'],
    /* 2c-2 (cahier §6.1, EC15) : TROIS places — dans la page, réglées dans
       Opus (`horsPage`), pas encore de place —, un morceau par place qui
       compte quelque chose, et le renvoi à la liste GARDÉ dès que l'une des
       deux dernières compte. Écrites ici en toutes lettres. */
    [phraseDeCeQuiManque(null), null], [phraseDeCeQuiManque({ page: 0, pasEncore: 0 }), 'Rien ne manque de ce qu’Opus vérifie aujourd’hui.'],
    [phraseDeCeQuiManque({ page: 0, horsPage: 0, pasEncore: 0 }), 'Rien ne manque de ce qu’Opus vérifie aujourd’hui.'],
    [phraseDeCeQuiManque({ page: 3, horsPage: 2, pasEncore: 1 }),
      '3 points se voient dans la page, entre crochets ; 2 se règlent dans Opus et ne s’impriment pas ; 1 n’a pas encore de place '
        + 'dans la page : la liste « Pour le remettre » les dit.'],
    [phraseDeCeQuiManque({ page: 3, pasEncore: 4 }),
      '3 points se voient dans la page, entre crochets ; 4 n’ont pas encore de place dans la page : la liste « Pour le remettre » les dit.'],
    [phraseDeCeQuiManque({ page: 1, pasEncore: 1 }),
      '1 point se voit dans la page, entre crochets ; 1 n’a pas encore de place dans la page : la liste « Pour le remettre » le dit.'],
    [phraseDeCeQuiManque({ page: 2, pasEncore: 0 }), '2 points se voient dans la page, entre crochets.'],
    [phraseDeCeQuiManque({ page: 1, horsPage: 0 }), '1 point se voit dans la page, entre crochets.'],
    [phraseDeCeQuiManque({ page: 0, horsPage: 1 }), '1 point se règle dans Opus et ne s’imprime pas : la liste « Pour le remettre » le dit.'],
    [phraseDeCeQuiManque({ page: 0, horsPage: 2 }),
      '2 points se règlent dans Opus et ne s’impriment pas : la liste « Pour le remettre » les dit.'],
    [phraseDeCeQuiManque({ page: 0, pasEncore: 2 }), '2 points n’ont pas encore de place dans la page : la liste « Pour le remettre » les dit.'],
    [phraseDeCeQuiManque({ page: 0, pasEncore: 1 }), '1 point n’a pas encore de place dans la page : la liste « Pour le remettre » le dit.'],
  ];
  const faux = JEU.filter(([a, b]) => a !== b).map(([a, b]) => `${a} ≠ ${b}`);
  verifier(`H.2 le résumé, la ligne avant le document et ce qu’il manque, joués (${JEU.length} cas, singulier et pluriel)`,
    faux.length === 0, faux.join(' | '));

  /* « CE QUE MONTRE CET APERÇU », UN FAIT PAR PHRASE (2c-2, cahier §6.1,
     §8.1 H.2) — chaque phrase AVEC et SANS son fait, dans l'ordre, écrite
     ici en toutes lettres. Les pièces « à joindre » ont TROIS états : une
     phrase qui nommerait l'attestation décennale sur une page qui ne la
     demande pas dirait faux. */
  /* 2c-3b-4b (plan v2 de la reprise, §E.3) : à la validation. */
  const N = 'Le numéro et la date du devis se poseront quand vous le validerez avec « Valider et numéroter » : '
    + 'ce sera la date du jour de la validation, pas celle du jour où vous l’enverrez.';
  /* M1 : la phrase de la présentation REGARDÉE — les cas ci-dessous la
     jouent en Épuré, et le dernier jeu joue les autres. M2 (§6.3) : pour un
     DEVIS ouvert en Épuré sans présentation enregistrée, c'est A6 ; la
     phrase de M1 ne se dit plus que d'un EXEMPLE (`PX`). */
  const P = 'Cet aperçu est en « Épuré », la présentation par défaut ; le contenu du devis est le même dans les trois présentations.';
  const PX = 'Cet aperçu est en présentation « Épuré » ; le contenu du devis est le même dans les trois présentations.';
  const A9 = 'Votre logo n’a pas pu être lu : cet aperçu est fait sans lui. Fermez cet aperçu et rouvrez-le ; s’il manque encore, '
    + 'renvoyez-le dans « Mon entreprise ».';
  const X = 'Cet exemple est inventé : il ne se remet jamais.';
  const DEC = 'L’attestation décennale n’est pas encore jointe : elle partira avec le devis quand vous l’enverrez.';
  const J1 = 'Le justificatif de label n’est pas encore joint : il partira avec le devis quand vous l’enverrez.';
  const J2 = 'Les justificatifs de label ne sont pas encore joints : ils partiront avec le devis quand vous l’enverrez.';
  const DJ1 = 'L’attestation décennale et le justificatif de label ne sont pas encore joints : ils partiront avec le devis quand '
    + 'vous l’enverrez.';
  const DJ2 = 'L’attestation décennale et les justificatifs de label ne sont pas encore joints : ils partiront avec le devis quand '
    + 'vous l’enverrez.';
  const NEUF = ORACLE_ECRAN.neuf;
  const FICHIER = ORACLE_ECRAN.fichier;
  const vrai = (o = {}) => ({ exemple: false, decennale: false, justificatifs: 0, neuf: false, ...o });
  const PH = (o) => phrasesDeLApercu({ presentation: 'epure', ...o });
  const JEU_FAITS = [
    ['aucun fait lu : la présentation seule', PH({ faits: null }), [P]],
    /* M1 (cahier §6.2, E4) : la présentation, par son NOM ; OMISE quand il
       n'est pas connu — jamais « undefined », jamais la clé. */
    ['sans présentation : la phrase est omise', phrasesDeLApercu({ faits: vrai() }), [N]],
    ['présentation `null` : omise', PH({ faits: vrai(), presentation: null }), [N]],
    ['présentation inconnue : omise', PH({ faits: vrai(), presentation: 'inconnue' }), [N]],
    ['une clé qui ressemble à un motif de `replace` : omise', PH({ faits: vrai(), presentation: '$&' }), [N]],
    ['en Classique (un essai : rien d’enregistré)', PH({ faits: vrai(), presentation: 'classique' }),
      [N, 'Cet aperçu essaie « Classique » ; vos devis restent en « Épuré ». Le contenu du devis est le même dans les trois présentations.']],
    ['en Compact (un essai : rien d’enregistré)', PH({ faits: vrai(), presentation: 'compact' }),
      [N, 'Cet aperçu essaie « Compact » ; vos devis restent en « Épuré ». Le contenu du devis est le même dans les trois présentations.']],
    /* M2 (§6.3) : la présentation ENREGISTRÉE, et l'essai qui la nomme. */
    ['en Classique enregistrée', PH({ faits: vrai(), presentation: 'classique', presentationEnregistree: 'classique' }),
      [N, 'Cet aperçu est dans la présentation de vos devis, « Classique » ; le contenu du devis est le même dans les trois présentations.']],
    ['un essai d’Épuré, Classique enregistrée', PH({ faits: vrai(), presentationEnregistree: 'classique' }),
      [N, 'Cet aperçu essaie « Épuré » ; vos devis restent en « Classique ». Le contenu du devis est le même dans les trois présentations.']],
    ['un essai de Compact, valeur enregistrée inconnue', PH({ faits: vrai(), presentation: 'compact', presentationInconnue: true }),
      [N, 'Cet aperçu essaie « Compact » ; vos devis restent dans la présentation choisie dans « Mon entreprise ». Le contenu du devis est le '
        + 'même dans les trois présentations.']],
    /* M2 (ECT-8, S103) : `faits.logo` ∈ { present, absent, illisible } — A9
       juste après la présentation, pour un logo illisible SEULEMENT. */
    ['un logo présent : rien de plus', PH({ faits: vrai({ logo: 'present' }) }), [N, P]],
    ['sans logo : rien de plus', PH({ faits: vrai({ logo: 'absent' }) }), [N, P]],
    ['un logo illisible : A9, après la présentation', PH({ faits: vrai({ logo: 'illisible' }) }), [N, P, A9]],
    ['un logo illisible, la décennale, le neuf, prêt', PH({ faits: vrai({ logo: 'illisible', decennale: true, neuf: true }), pret: true }),
      [N, DEC, P, A9, NEUF, FICHIER]],
    ['un exemple au logo illisible', PH({ faits: vrai({ logo: 'illisible', exemple: true }) }), [PX, A9, X]],
    ['un logo mal formé ne dit rien', PH({ faits: vrai({ logo: 'oui' }) }), [N, P]],
    ['un vrai devis sans pièce', PH({ faits: vrai() }), [N, P]],
    ['…la décennale à joindre', PH({ faits: vrai({ decennale: true }) }), [N, DEC, P]],
    ['…un justificatif', PH({ faits: vrai({ justificatifs: 1 }) }), [N, J1, P]],
    ['…deux justificatifs', PH({ faits: vrai({ justificatifs: 2 }) }), [N, J2, P]],
    ['…la décennale et un justificatif', PH({ faits: vrai({ decennale: true, justificatifs: 1 }) }), [N, DJ1, P]],
    ['…la décennale et trois justificatifs', PH({ faits: vrai({ decennale: true, justificatifs: 3 }) }), [N, DJ2, P]],
    ['…le bâtiment neuf', PH({ faits: vrai({ neuf: true }) }), [N, P, NEUF]],
    ['un exemple (ni numéro, ni pièces, même à joindre)', PH({ faits: vrai({ exemple: true, decennale: true, justificatifs: 2 }) }),
      [PX, X]],
    ['un exemple au bâtiment neuf', PH({ faits: vrai({ exemple: true, neuf: true }) }), [PX, NEUF, X]],
    ['ce qu’il manque d’abord, les avis ensuite, puis le fichier (iPhone)', PH({ places: { page: 1, horsPage: 0, pasEncore: 0 },
      faits: vrai(), avisEcran: ['Un avis.', { texte: 'Un autre.' }, '', null], pret: true }),
    ['1 point se voit dans la page, entre crochets.', N, P, 'Un avis.', 'Un autre.', FICHIER]],
    ['les polices du téléphone, seulement quand le document est prêt', PH({ faits: vrai(), pret: true, policesDuTelephone: true }),
      [N, P, PHRASE_POLICES_DU_TELEPHONE, FICHIER]],
    ['…pas avant', PH({ faits: vrai(), policesDuTelephone: true }), [N, P]],
    ['des faits mal formés se lisent dans leur forme FERMÉE', PH({ faits: { exemple: 'oui', decennale: 1, justificatifs: -2, neuf: 'x' } }),
      [N, P]],
  ];
  const fauxFaits = JEU_FAITS.filter(([, a, b]) => !egal(a, b)).map(([n, a]) => `${n} : ${JSON.stringify(a)}`);
  verifier(`H.2 « Ce que montre cet aperçu » : un fait par phrase, chacune AVEC et SANS son fait (${JEU_FAITS.length} cas, en toutes lettres)`,
    fauxFaits.length === 0, fauxFaits.join(' | '));
  /* 2c-3b-4b (plan v2 §B.1, §11 « B », EN LE DÉCIDANT) : CINQ clés → SIX —
     `logoEntier`, le logo JUGÉ par `etatDuLogoLu` (composition-apercu.js),
     que la règle 8 de `peutValider` lit. Recopié parmi six valeurs, `null`
     sinon (la règle le traite alors comme une lecture ratée). */
  verifier('H.2 les faits passent à l’écran dans une forme FERMÉE (`faitsDeLaPage`) : six clés (M2 : `logo`, S103 ; 2c-3b-4b : '
    + '`logoEntier`), des booléens, un entier, le logo parmi trois valeurs et le logo jugé parmi six ; `null` sans faits ; et les pièces '
    + 'se disent en trois états (`phraseDesPiecesAJoindre`)',
  faitsDeLaPage(null) === null && faitsDeLaPage('x') === null
    && egal(faitsDeLaPage({ justificatifs: '2', exemple: true }), { exemple: true, decennale: false, justificatifs: 2, neuf: false, logo: null,
      logoEntier: null })
    && egal(Object.keys(faitsDeLaPage({})), ['exemple', 'decennale', 'justificatifs', 'neuf', 'logo', 'logoEntier'])
    && Object.isFrozen(faitsDeLaPage({}))
    && ['present', 'absent', 'illisible'].every((l) => faitsDeLaPage({ logo: l }).logo === l)
    && [undefined, null, '', 'oui', 'Present', true].every((l) => faitsDeLaPage({ logo: l }).logo === null)
    && ['aucun', 'entier', 'non_lu', 'tronque', 'illisible', 'introuvable'].every((l) => faitsDeLaPage({ logoEntier: l }).logoEntier === l)
    && [undefined, null, '', 'present', 'Entier', 'non lu', 'tronqué', true, 0].every((l) => faitsDeLaPage({ logoEntier: l }).logoEntier === null)
    && logoIllisible({ logo: 'illisible' }) === true && [null, {}, { logo: 'present' }, { logo: 'absent' }].every((f) => logoIllisible(f) === false)
    && phraseDesPiecesAJoindre(false, 0) === null && phraseDesPiecesAJoindre(true, 0) === DEC && phraseDesPiecesAJoindre(false, 1) === J1
    && phraseDesPiecesAJoindre(true, 2) === DJ2 && phraseDesPiecesAJoindre('oui', 1.5) === null, '');
  /* LES FAITS SONT CEUX DE LA PAGE (`faitsDeLApercu`, calculés une fois par
     la composition) — sur chaque cas A composé : l'exemple = la marque de
     l'exemple ; la décennale et les justificatifs = ce que le texte de la
     page dit « à joindre » / « à annexer » ; le neuf = « Oui » au neuf pour
     un client protégé (la grille de la page). Les deux tournures sont
     celles des textes imprimés. Et chaque fait est VRAI au moins une fois :
     un jeu où tout serait faux ne prouverait rien.
     ATTENTION (relecture TECH-1 du 30/11) : cet oracle compte les tournures
     dans TOUT le texte de la page ; il ne vaut QUE parce qu'aucun cas A ne
     porte la tournure dans un texte TAPÉ. Avant la correction, le code
     faisait exactement ce compte, et cette vérification figeait le défaut
     (une désignation « Photos à joindre à ce devis » faisait annoncer une
     attestation décennale que la page ne demandait pas). La vérification
     qui suit, « un texte tapé ne change jamais les faits », tient l'autre
     moitié. */
  const compteDe = (textes, mot) => textes.reduce((n, t) => n + t.split(mot).length - 1, 0);
  const vus = { exemple: 0, decennale: 0, justificatifs: 0, neuf: 0 };
  const fauxPage = DOCS_A.map(({ c, i, d }) => {
    const f = faitsDeLApercu(i, d, logoDu(c));
    const textes = texteDeLaPage(d).map((x) => x.texte);
    const neuf = i.devis.chantier_neuf_conso === true && (i.devis.pour_qui_valable ?? null) !== 'professionnel';
    /* Au MÊME instant que le cas (un cas à date de bord en porte un à lui). */
    const c2 = composerLApercu(donneesDe(c), c.entrees.maintenant, POLICES_ESSAI);
    Object.keys(vus).forEach((k) => { if (f[k]) vus[k] += 1; });
    return f.exemple === (d.marques.exemple !== null) && f.decennale === (compteDe(textes, A_JOINDRE) > 0)
      && f.justificatifs === compteDe(textes, A_ANNEXER) && f.neuf === neuf && c2.ok && egal(c2.faits, f) ? null : c.nom;
  }).filter(Boolean);
  /* M2 (étape 2a, cahier §3.4) : les faits du LOGO — « present » si et
     seulement si le document porte un logo ; « illisible » si la fiche a un
     logo_chemin et que la page ne le porte pas ; « absent » sinon. Et
     `logoLu` : les pixels LUS dans les octets (un oracle écrit ici, à part
     de `faitsDuLogo` : la largeur et la hauteur de l'IHDR d'un PNG, du SOF0
     d'un JPEG), l'échec de la lecture, `null` sans chemin. Jamais le base64
     ni le chemin. */
  const pixelsLus = (b64) => {
    const o = Buffer.from(b64, 'base64');
    if (o[0] === 0x89) return { type: 'image/png', largeur: o.readUInt32BE(16), hauteur: o.readUInt32BE(20), octets: o.length };
    for (let k = 2; k + 9 < o.length;) {
      const m = o[k + 1];
      const n = o.readUInt16BE(k + 2);
      if (m === 0xC0) return { type: 'image/jpeg', largeur: o.readUInt16BE(k + 7), hauteur: o.readUInt16BE(k + 5), octets: o.length };
      k += 2 + n;
    }
    return null;
  };
  const vusLogo = { present: 0, absent: 0, illisible: 0 };
  const fauxLogo = DOCS_A.map(({ c, i, d }) => {
    const f = faitsDeLApercu(i, d, logoDu(c));
    const chemin = i.emetteur && i.emetteur.logo_chemin;
    const attendu = d.logo ? 'present' : (chemin ? 'illisible' : 'absent');
    vusLogo[f.logo] = (vusLogo[f.logo] || 0) + 1;
    const lo = logoDu(c);
    let lu = null;
    if (chemin) {
      if (lo && typeof lo.echec === 'string') lu = { echec: lo.echec };
      else if (d.logo) lu = pixelsLus(lo.base64);
    }
    const okLu = !chemin ? f.logoLu === null : (d.logo ? egal(f.logoLu, lu) : (f.logoLu && typeof f.logoLu.echec === 'string'
      && Object.keys(f.logoLu).length === 1 && (!lu || egal(f.logoLu, lu))));
    const sansFuite = !JSON.stringify(f).includes(chemin || '\u0000') && !(lo && lo.base64 && JSON.stringify(f).includes(lo.base64.slice(0, 16)));
    return f.logo === attendu && okLu && sansFuite ? null : `${c.nom} : ${JSON.stringify([f.logo, f.logoLu])}`;
  }).filter(Boolean);
  verifier(`H.2 M2 : les faits du logo (present, absent, illisible) et logoLu (les pixels lus dans les octets, ou l’échec) sur les `
    + `${DOCS_A.length} cas A — ${JSON.stringify(vusLogo)} ; jamais le chemin ni le base64`,
  fauxLogo.length === 0 && vusLogo.present >= 5 && vusLogo.illisible >= 4 && vusLogo.absent > 50, fauxLogo.slice(0, 4).join(' | '));
  verifier(`H.2 les faits sont ceux de la PAGE, sur les ${DOCS_A.length} cas A composés — et chacun est vrai au moins une fois `
    + `(${JSON.stringify(vus)}) ; les deux tournures sont celles des textes imprimés`,
  fauxPage.length === 0 && Object.values(vus).every((n) => n > 0)
    /* …et le neuf se tait pour un client « pour son entreprise » (ces blocs
       n'existent pas pour lui : la page ne les retire pas À CAUSE du neuf),
       même instantané par ailleurs. */
    && (() => {
      const n = DOCS_A.find(({ i }) => i.devis.chantier_neuf_conso === true);
      return !!n && faitsDeLApercu(n.i, n.d).neuf === true
        && faitsDeLApercu({ ...n.i, devis: { ...n.i.devis, pour_qui_valable: 'professionnel' } }, n.d).neuf === false
        && faitsDeLApercu({ ...n.i, devis: { ...n.i.devis, pour_qui_valable: 'non_professionnel' } }, n.d).neuf === true
        && faitsDeLApercu({ ...n.i, devis: { ...n.i.devis, chantier_neuf_conso: false } }, n.d).neuf === false;
    })()
    && OPUS_IMPRIME.decennale.includes(A_JOINDRE) && OPUS_IMPRIME.energieSigne.includes(A_ANNEXER)
    && OPUS_IMPRIME.energieSousTraitantDetient.includes(A_ANNEXER), fauxPage.slice(0, 4).join(' | '));
  /* UN TEXTE TAPÉ NE CHANGE JAMAIS LES FAITS (relecture TECH-1 du 30/11) :
     chaque texte libre de chaque cas A — l'objet, le lieu, le délai, les
     désignations, la fiche du client, les textes de « Mon entreprise »,
     les assurances, les lieux de dépôt, les signes, les sous-traitants —
     suffixé des DEUX tournures, doit rendre les MÊMES faits que le cas tel
     quel. Et la tournure tapée doit bien ARRIVER sur la page au moins une
     fois (sinon la vérification ne prouverait rien). */
  const TOURNURES_TAPEES = ` — pièces ${A_JOINDRE} ; plans ${A_ANNEXER}`;
  /* LA TOURNURE AU MILIEU NE SUFFIT PAS (épreuve des corrections de la
     relecture, 30/11/2026) : le texte tapé ci-dessus finit toujours par
     « à annexer à ce devis ». Deux règles fausses passaient donc au vert —
     la décennale reconnue à une information qui FINIT par « à joindre à ce
     devis » (avec ou sans point : c'est la forme « finit par » que la
     relecture avait d'abord proposée pour l'énergie), et les justificatifs
     comptés sur TOUTE la page, à tout élément qui finit comme un modèle
     d'Opus. Mesuré : avec la première, une garantie commerciale tapée
     « Conditions générales de garantie à joindre à ce devis. », sur un devis
     « Non » à la décennale, faisait rendre à `phraseDesPiecesAJoindre`
     « L’attestation décennale n’est pas encore jointe : elle partira avec
     le devis » (l'exemple « 5 postes », mesuré dans node).
     D'où des FORMES de plus : à la FIN de chaque texte tapé, la fin exacte
     de chaque modèle d'Opus qui porte une pièce — prise dans le MODÈLE
     (`mentions-devis.js`), jamais dans `composition-apercu.js`, qu'elle
     juge —, avec son point et sans lui. La forme « …à annexer à ce devis ; »
     d'un sous-traitant n'y est pas : c'est le reste connu de TECH-1 (une
     raison sociale qui la contiendrait mot pour mot compterait une pièce). */
  const finDuModele = (m) => m.slice(m.lastIndexOf('}') + 1);
  const FINS_DES_MODELES = [finDuModele(OPUS_IMPRIME.decennale), finDuModele(OPUS_IMPRIME.energieSigne),
    finDuModele(OPUS_IMPRIME.energieSousTraitantDetient) + finDuModele(OPUS_IMPRIME.energieSousTraitant)];
  const FORMES_TAPEES = [TOURNURES_TAPEES, ...FINS_DES_MODELES.flatMap((f) => [f, f.replace(/\.$/, '')])];
  const suffixer = (o, cles, forme) => {
    if (o && typeof o === 'object') for (const k of cles) if (typeof o[k] === 'string' && o[k]) o[k] += forme;
  };
  const fauxTapes = [];
  let tapesComparables = 0;
  const surLaPage = new Map(FORMES_TAPEES.map((f) => [f, 0]));
  for (const { c } of DOCS_A) {
    const base = composerLApercu(donneesDe(c), c.entrees.maintenant, POLICES_ESSAI);
    for (const forme of FORMES_TAPEES) {
      const t = structuredClone(donneesDe(c));
      if (t.devisLu && t.devisLu.devis) suffixer(t.devisLu.devis, ['objet', 'lieuAdresse', 'lieuVille', 'delaiExecution'], forme);
      if (t.devisLu && Array.isArray(t.devisLu.lignes)) t.devisLu.lignes.forEach((l) => suffixer(l, ['designation'], forme));
      suffixer(t.client, ['nom', 'adresse', 'ville'], forme);
      suffixer(t.emetteur, ['mediateur_nom', 'mediateur_adresse', 'garantie_legale_texte', 'garantie_commerciale_texte', 'sav_texte',
        'modalites_paiement_texte', 'modalites_execution_texte', 'reclamations_texte'], forme);
      suffixer(t.tarifs, ['frais_deplacement_texte'], forme);
      (t.assurances || []).forEach((a) => suffixer(a, ['libelle', 'assureur_nom', 'assureur_coordonnees', 'couverture', 'numero_contrat'], forme));
      (t.lieux || []).forEach((a) => suffixer(a, ['raison_sociale', 'adresse', 'libelle'], forme));
      (t.labels || []).forEach((a) => suffixer(a, ['organisme', 'intitule', 'reference'], forme));
      (t.sousTraitants || []).forEach((a) => suffixer(a, ['raison_sociale'], forme));
      const tape = composerLApercu(t, c.entrees.maintenant, POLICES_ESSAI);
      if (!base.ok || !tape.ok) { if (base.ok !== tape.ok) fauxTapes.push(`${c.nom} (« ${forme} ») : ${base.ok ? 'refusé' : 'accepté'} une fois tapé`); continue; }
      if (forme === TOURNURES_TAPEES) tapesComparables += 1;
      if (texteDeLaPage(tape.document).some((x) => x.texte.includes(forme))) surLaPage.set(forme, surLaPage.get(forme) + 1);
      if (!egal(base.faits, tape.faits)) fauxTapes.push(`${c.nom} (« ${forme} ») : ${JSON.stringify(base.faits)} → ${JSON.stringify(tape.faits)}`);
    }
  }
  const tournureSurLaPage = Math.min(...surLaPage.values());
  verifier(`H.2 un texte TAPÉ ne change jamais les faits : sur ${tapesComparables} cas A, chaque texte libre suffixé de « ${A_JOINDRE} » `
    + `et « ${A_ANNEXER} » au milieu, puis, À LA FIN, de la fin exacte de chaque modèle d’Opus qui porte une pièce, avec et sans son point `
    + `(${FORMES_TAPEES.length} formes), rend les mêmes faits (chaque forme arrive sur la page d’au moins ${tournureSurLaPage} cas)`,
  fauxTapes.length === 0 && tapesComparables >= 20 && tournureSurLaPage >= 20 && FORMES_TAPEES.length === 7
    && new Set(FORMES_TAPEES).size === 7 && FINS_DES_MODELES.every((f) => /à (joindre|annexer) à ce devis\.$/.test(f)),
  fauxTapes.slice(0, 4).join(' | '));
  /* LA SÉANCE LES PASSE à l'écran, dans leur forme fermée — et `null` quand
     la composition n'en donne pas. */
  const avecFaits = creerSeanceEssai({ composer: (dn, m) => composerLApercu(dn, m, POLICES_ESSAI) });
  await avecFaits.seance.demarrer();
  const sansFaits = creerSeanceEssai();
  await sansFaits.seance.demarrer();
  const ef = avecFaits.seance.lire();
  verifier('H.2 la séance passe les faits à l’état prêt, dans leur forme fermée (M2 : `logo` compris, S103 ; 2c-3b-4b : `logoEntier` '
    + 'aussi, six clés) ; une composition qui n’en donne pas laisse `null`',
  ef.etape === 'pret' && !!ef.faits && Object.isFrozen(ef.faits)
    && egal(Object.keys(ef.faits), ['exemple', 'decennale', 'justificatifs', 'neuf', 'logo', 'logoEntier']) && ef.faits.logo === 'absent'
    && ef.faits.logoEntier === 'aucun'
    && sansFaits.seance.lire().etape === 'pret' && sansFaits.seance.lire().faits === null, JSON.stringify(ef.faits));
  avecFaits.seance.arreter();
  sansFaits.seance.arreter();
  /* L'ÉCRAN ne recompose pas la règle : il appelle `phrasesDeLApercu` avec
     l'état de la séance, et `pasComplet` n'est plus nommé nulle part. */
  const corpsAp = sansCommentaires(lire('src/components/ApercuDevis.js'));
  verifier('H.2 l’écran appelle `phrasesDeLApercu` (etapes-apercu.js) avec les places, les FAITS, les avis, `pret`, les polices, (M1) la '
    + 'présentation de l’ÉTAT et (M2) l’enregistrée et le drapeau « inconnue » de l’ÉTAT, et (2c-3b-2, EN LE DÉCIDANT) `valide` de '
    + 'l’ÉTAT — et rien dans `src/` ne nomme plus `pasComplet`',
  /phrasesDeLApercu\(\{\s*places: etat\.places,\s*faits: etat\.faits,\s*avisEcran: etat\.avisEcran,\s*pret: etat\.etape === 'pret',/.test(corpsAp)
    && /policesDuTelephone: etat\.etape === 'pret' && issueDesPolices\(etat\.polices\) === 'telephone',\s*presentation: etat\.presentation,\s*presentationEnregistree: etat\.presentationEnregistree,\s*presentationInconnue: etat\.presentationInconnue,\s*valide: etat\.valide === true,\s*\}\);/.test(corpsAp)
    && !/pasComplet/.test(corpsAp) && !/pasComplet/.test(sansCommentaires(lire('src/lib/etapes-apercu.js'))), '');
  /* M2 (cahier §5.3) : LA TÊTE DU DÉPLIANT est la RÈGLE (`teteDuChoix`),
     avec l'état de la séance — jamais un texte fixe. Et A9 AU-DESSUS DU
     DOCUMENT, SUR L'IPHONE ET AU NAVIGATEUR (ECT-9, S114) : par l'arbre, la
     première expression de la vue du document est `logoIllisible(etat.faits)
     && <Text …>{TEXTES_DE_L_ECRAN.logoIllisible}</Text>`, sans
     `surLeTelephone` ni rien d'autre devant ; et elle vient AVANT les deux
     afficheurs. */
  verifier('H.2 M2 : la tête du dépliant est `teteDuChoix` avec l’enregistrée, « inconnue » et l’exemple de l’ÉTAT ; plus aucun '
    + '`presentationTete` dans `src/`',
  reduit(corpsAp).includes(reduit(['{teteDuChoix({',
    '  enregistree: etat.presentationEnregistree,',
    '  inconnue: etat.presentationInconnue,',
    '  exemple: !!(etat.faits && etat.faits.exemple),',
    '})}'].join('\n')))
    && spawnSync('git', ['grep', '-l', 'presentationTete', '--', 'src'], { encoding: 'utf8' }).stdout.trim() === '', '');
  const afficheurs = balisesJsx(corps, 'AfficheurPdf');
  const dedans = (v) => afficheurs.filter((b) => b.getStart(corps) >= v.getStart(corps) && b.end <= v.end);
  const vueDoc = noeudsDe(corps, (n) => ts.isJsxElement(n) && n.openingElement.tagName.getText(corps) === 'View'
    && /style=\{s\.place\}/.test(n.openingElement.getText(corps)) && dedans(n).length > 0);
  const premiers = vueDoc.length === 1 ? vueDoc[0].children.filter((c) => ts.isJsxExpression(c)) : [];
  const a9 = premiers[0] ? reduit(premiers[0].getText(corps)) : '';
  const posA9 = premiers[0] ? premiers[0].getStart(corps) : Infinity;
  const posAff = vueDoc.length === 1 ? Math.min(...dedans(vueDoc[0]).map((b) => b.getStart(corps))) : -1;
  verifier('H.2 M2 : A9 est AU-DESSUS du document, sur l’iPhone ET au navigateur — la première expression de la vue du document, sans '
    + '`surLeTelephone` (ECT-9, S114)',
  vueDoc.length === 1 && a9 === reduit('{logoIllisible(etat.faits) && <Text style={s.phrase}>{TEXTES_DE_L_ECRAN.logoIllisible}</Text>}')
    && posA9 < posAff, `${vueDoc.length} vue(s) du document ; première expression : ${a9.slice(0, 160)}`);
  /* L'ANCIENNE PHRASE a quitté tout `src/` (S32). */
  const anciennes = spawnSync('git', ['grep', '-l', 'La présentation changera avec les trois modèles', '--', 'src'], { encoding: 'utf8' }).stdout.trim();
  verifier('H.2 l’ancienne phrase « La présentation changera avec les trois modèles et votre logo ; le contenu, non. » n’est plus dans `src/`',
    anciennes === '', anciennes);
});

section('H.3 La saisie : l’ouverture figée, une attente de la file qui ne ferme RIEN, la rangée');
await sousGarde('H.3', async () => {
  const f = 'src/screens/SaisieDevisScreen.js';
  const code = lire(f);
  const OUVRIR = reduit([
    'const ouvrirApercu = () => {',
    '  if (gesteApercu.current || carteRef.current === CARTE_APERCU) return;',
    '  gesteApercu.current = true;',
    '  try {',
    '    if (carteRef.current && carteRef.current !== CARTE_APERCU) enregistrerCarte();',
    '    if (refEntete.current) refEntete.current.enregistrer();',
    '    Keyboard.dismiss();',
    '    poserRetour(null);',
    '    const seance = creerSeanceDeLApercu();',
    '    setIssueValidation(null);',
    '    poserSeanceApercu(seance);',
    '    poserCarte(CARTE_APERCU);',
    '    setCleCarte((k) => k + 1);',
    '    if (rappels.current.onCarte) rappels.current.onCarte(TEXTES_DE_L_ECRAN.titre);',
    '    seance.demarrer();',
    '  } finally {',
    '    gesteApercu.current = false;',
    '  }',
    '};',
  ].join('\n'));
  const ouvrir = constanteDe(code, 'ouvrirApercu');
  /* 2c-3b-4b (étape D, plan v2 §D.3), CHANGÉ EN LE DISANT : la séance vient
     de la fabrique COMMUNE à l'ouverture et à « Refaire l’aperçu », figée
     ENTIÈRE à son tour ; une ouverture efface l'issue d'une validation
     (elle appartenait à une autre lecture) ; la séance montrée passe par
     `poserSeanceApercu` (la référence ET l'état, une seule écriture). */
  const CREER = reduit([
    'const creerSeanceDeLApercu = () => creerSeance({',
    '  attendreLaFile,',
    '  lire: lireLApercu,',
    '  composer: composerPourLApercu,',
    '  fabrique: fabriqueDuTelephone(),',
    '  maintenant: () => new Date(),',
    '  attendre: (ms) => new Promise((resoudre) => { setTimeout(resoudre, ms); }),',
    '  annoncer: retour.annoncer,',
    '  vibrer: (nom) => (nom === \'reussite\' ? retour.reussite() : retour.echec()),',
    '});',
  ].join('\n'));
  const POSER = reduit([
    'const poserSeanceApercu = (seance) => {',
    '  seanceApercuRef.current = seance;',
    '  setSeanceApercu(seance);',
    '};',
  ].join('\n'));
  verifier('H.3 `ouvrirApercu` figée ENTIÈRE (E-m1) : le verrou par une référence, la carte ouverte enregistrée, l’en-tête envoyé, '
    + 'le retour remis à zéro, la séance créée (par `creerSeanceDeLApercu`, figée) PUIS démarrée par le geste, une clé neuve',
  !!ouvrir && reduit(ouvrir) === OUVRIR && reduit(code).includes(CREER) && reduit(code).includes(POSER)
    && (code.match(/\bcreerSeance\(/g) || []).length === 1,
  ouvrir ? reduit(ouvrir).slice(0, 400) : 'absente');
  const ATTENDRE = reduit([
    'const attendreLaFile = async () => {',
    '  if (refEntete.current) refEntete.current.enregistrer();',
    '  const f = fileRef.current;',
    '  if (f) await f.attendre(DELAI_ECRITURE);',
    '  return bilan();',
    '};',
  ].join('\n'));
  const attendre = constanteDe(code, 'attendreLaFile');
  verifier('H.3 `attendreLaFile` figée : ni `fermerCarte`, ni `poserRetour`, ni `enregistrerTout` (E-G1, S54)',
    !!attendre && reduit(attendre) === ATTENDRE && !/fermerCarte|poserRetour|enregistrerTout/.test(attendre), attendre || 'absente');
  verifier('H.3 `enregistrerCarte` ne fait rien pour la carte de l’aperçu (elle n’a aucun champ)',
    code.includes('if (id === CARTE_POUR_REMETTRE || id === CARTE_CHANTIER || id === CARTE_ENERGIE || id === CARTE_APERCU) return;'), '');
  const sf = arbreDe(f);
  const bas = balisesJsx(sf, 'BasDuDevis');
  const valeur = (el, nom) => { const a = el && attributDe(el, nom); return a && a.initializer ? a.initializer.getText(sf) : null; };
  verifier('H.3 `BasDuDevis` reçoit `devisEnBase` (l’état de la file), `brouillonEnRoute` (écrit, pas encore en base : l’envoi '
    + 'continue ou a échoué) et `onOuvrirApercu` (le geste), et déclare les trois',
  bas.length === 1 && valeur(bas[0], 'devisEnBase') === '{attente.devisEnBase}' && valeur(bas[0], 'onOuvrirApercu') === '{ouvrirApercu}'
    && valeur(bas[0], 'brouillonEnRoute') === '{!attente.devisEnBase && (attente.enCours || attente.devisErreur != null || attente.nb > 0)}'
    && /brouillonEnRoute = false,\n {2}devisEnBase = false, onOuvrirApercu = null,\n\}\) \{/.test(code),
  bas.length ? `${valeur(bas[0], 'devisEnBase')} ${valeur(bas[0], 'brouillonEnRoute')} ${valeur(bas[0], 'onOuvrirApercu')}` : '');
  const rangee = /\{Platform\.OS === 'android' \? \([\s\S]{0,160}TEXTES_DE_L_ECRAN\.android[\s\S]{0,80}\) : devisEnBase \? \([\s\S]{0,60}<Pressable\s+onPress=\{onOuvrirApercu\}\s+accessibilityRole="button"\s+accessibilityLabel=\{TEXTES_DE_L_ECRAN\.rangeeVoix\}[\s\S]{0,300}TEXTES_DE_L_ECRAN\.rangee\}[\s\S]{0,200}\) : \([\s\S]{0,80}\{brouillonEnRoute \? TEXTES_DE_L_ECRAN\.pasEncoreEnregistre : TEXTES_DE_L_ECRAN\.pasEnBase\}/;
  verifier('H.3 la rangée : sur Android une phrase et RIEN n’est appelé ; brouillon pas en base, sa phrase (vierge, ou écrit et en '
    + 'route) ; sinon une rangée qui ouvre', rangee.test(code), '');
  /* LE REFUS DE L'APERÇU NOMME LE CHAMP REFUSÉ ET SA CARTE (relecture
     « écran » du 27/11, grave) : `bilan()` les donne, sous les noms de la
     bande de la garde, et `ouVitLeChamp` dit l'endroit, figé ENTIER. */
  const OU = reduit([
    'function ouVitLeChamp(champ) {',
    '  if (CHAMPS_CONDITIONS.includes(champ)) return \'dans « Conditions »\';',
    '  if (CHAMPS_DECHETS.includes(champ)) return `dans « ${LES_DECHETS.rangee} »`;',
    '  if (CHAMPS_ENERGIE.includes(champ)) return `dans « ${LE_LABEL.rangee} »`;',
    '  if (CHAMPS_DU_CHANTIER.includes(champ)) return `dans « ${LE_CHANTIER.titre} »`;',
    '  return \'en haut du devis\';',
    '}',
  ].join('\n'));
  const ou = (/\nfunction ouVitLeChamp\(champ\) \{[\s\S]*?\n\}\n/.exec(code) || [''])[0];
  const corpsBilan = constanteDe(code, 'bilan') || '';
  verifier('H.3 le refus nomme ce qui bloque : `ouVitLeChamp` figée, et `bilan()` rend `refusNommes` (`nomsDesRefus`, `NOMS_ENTETE`), '
    + '`refusOu` et `incompletesNoms` — dans ses DEUX sorties', reduit(ou) === OU
    && /const refusNommes = nomsDesRefus\(enteteRefuse, \{\s+noms: NOMS_ENTETE,/.test(corpsBilan)
    && /const refusOu = \[\.\.\.new Set\(enteteRefuse\.map\(ouVitLeChamp\)\)\];/.test(corpsBilan)
    && /const incompletesNoms = lignesIncompletes\.map\(\(l\) => texteNet\(l\.designation\) \|\| null\);/.test(corpsBilan)
    && (corpsBilan.match(/refusNommes, refusOu/g) || []).length === 1 && /devisEnBase: false, enteteRefuse, refusNommes, refusOu,|devisEnEchec: false, enteteRefuse, refusNommes, refusOu,/.test(corpsBilan)
    && /incompletes, incompletesNoms, enCours, enEchec,/.test(corpsBilan) && /enteteRefuse, refusNommes,\s+refusOu, texte: phrase, quitter,/.test(corpsBilan),
  reduit(ou).slice(0, 200));
  /* Et chaque endroit dit, l'est sous le nom de la rangée à l'écran. */
  verifier('H.3 les endroits nommés sont ceux de l’écran : « Déchets », « Énergie (label RGE) », « Le chantier »',
    LES_DECHETS.rangee === 'Déchets' && LE_LABEL.rangee === 'Énergie (label RGE)' && LE_CHANTIER.titre === 'Le chantier',
    `${LES_DECHETS.rangee} | ${LE_LABEL.rangee} | ${LE_CHANTIER.titre}`);
  /* M1 (cahier §6.5) : la balise gagne `onChoisirPresentation`, et la voici
     ENTIÈRE. */
  verifier('H.3 la carte se monte avec SA séance, se ferme par `fermerCarte` (la flèche, la barre du bas, le retour : un seul chemin) et '
    + 'reçoit le geste du choix de la présentation — la balise figée ENTIÈRE',
  reduit(code).includes(reduit(['{carte === CARTE_APERCU && !!seanceApercu && (',
    '  <CarteApercu',
    '    key={`apercu-${cleCarte}`}',
    '    seance={seanceApercu}',
    '    onFermer={fermerCarte}',
    '    onChoisirPresentation={changerPresentationApercu}',
    /* 2c-3b-4b (étape D, plan v2 §D.3), CHANGÉ EN LE DISANT : l'issue n'est
       passée que pour la LECTURE dont elle vient (le jeton), puis l'étape
       de la chaîne et les deux gestes. */
    '    issue={issueValidation && issueValidation.jeton === seanceApercu.pourValider().jetonDeLecture ? issueValidation.issue : null}',
    '    etapeDeLaChaine={etapeChaine}',
    '    onValider={validerLeDevis}',
    '    onRefaire={refaireLApercu}',
    '  />',
    ')}'].join('\n'))) && (code.match(/<CarteApercu\b/g) || []).length === 1, '');
  /* LE GESTE DU CHOIX (M1, cahier §6.5), figé ENTIER : il demande à la
     séance prête une séance NEUVE (`dansLaPresentation`), la range dans une
     RÉFÉRENCE et dans l'état, change la clé de la carte, puis la démarre —
     ni enregistrement, ni lecture. */
  const CHANGER = reduit([
    'const changerPresentationApercu = (presentation, seance) => {',
    /* 2c-3b-4b (étape D, plan v2 §D.3, N17), CHANGÉ EN LE DISANT : le
       verrou de la chaîne lu EN TÊTE ; la séance posée par
       `poserSeanceApercu`. */
    '  if (validationRef.current) { direValidationEnCours(); return; }',
    '  if (carteRef.current !== CARTE_APERCU || !seance) return;',
    '  const neuve = seance.dansLaPresentation(presentation);',
    '  if (!neuve) return;',
    '  poserSeanceApercu(neuve);',
    '  setCleCarte((k) => k + 1);',
    '  neuve.demarrer();',
    '};',
  ].join('\n'));
  const changer = constanteDe(code, 'changerPresentationApercu');
  verifier('H.3 `changerPresentationApercu` figée ENTIÈRE (cahier M1 §6.5)', !!changer && reduit(changer) === CHANGER,
    changer ? reduit(changer).slice(0, 300) : 'absente');
  /* …et `fermerCarte` COMMENCE par arrêter la séance neuve : un choix PUIS
     une fermeture avant le rendu suivant laisseraient une séance sans corps
     pour l'arrêter (S62). La référence naît vide. */
  const fermer = constanteDe(code, 'fermerCarte');
  verifier('H.3 la PREMIÈRE instruction de `fermerCarte` arrête la séance d’une autre présentation ; `seanceApercuRef = useRef(null)` (S62)',
    /* 2c-3b-4b (étape D, plan v2 §D.3, N17), CHANGÉ EN LE DISANT : AVANT
       l'arrêt de la séance, le verrou de la chaîne « Valider et
       numéroter » (pendant la chaîne, rien ne ferme la carte). */
    !!fermer && reduit(fermer).startsWith('const fermerCarte = () => { if (validationRef.current) { direValidationEnCours(); return; } '
      + 'if (carteRef.current === CARTE_APERCU && seanceApercuRef.current) seanceApercuRef.current.arreter(); enregistrerCarte();')
    && /\n {2}const seanceApercuRef = useRef\(null\);\n/.test(code)
    && (code.match(/seanceApercuRef\.current = /g) || []).length === 1, fermer ? reduit(fermer).slice(0, 200) : 'absente');
  const imports = importsStatiquesDe(sf);
  verifier('H.3 la saisie importe l’enveloppe SANS extension (`../lib/devis-pdf`, `../components/CarteApercu`) : Metro choisit '
    + 'la variante de la plateforme (K12)', imports.includes('../lib/devis-pdf') && imports.includes('../components/CarteApercu')
    && !imports.some((m) => /devis-pdf\.|AfficheurPdf|CarteApercu\./.test(m)), imports.filter((m) => /apercu|pdf/i.test(m)).join(', '));
  const lecture = constanteDe(code, 'lireLApercu');
  /* 2c-3a, commit 3 (cahier §4.1, §4.6) — CES VÉRIFICATIONS SONT RÉCRITES,
     EN LE DISANT. Jusqu'au commit 2, `lireLApercu` refaisait trois lectures
     (le devis, « Mon entreprise », le client), chacune avec son échec
     nommé, passait les trois listes de « Mon entreprise » (`null` quand
     elles n'étaient pas lues, jamais `[]`) et lisait le logo dans
     `me.emetteur`. Depuis, l'aperçu d'un devis LIT LA BASE : un appel à
     `api.instantaneDuDevisDeLaBase`, en même temps que la liste « Pour le
     remettre » (qui ne bloque toujours rien) ; les listes viennent de la
     base, filtrées par le devis (`instantane_du_devis` ne rend jamais
     « non lu ») ; le chemin du logo vient de `faitsDeLaBase.emetteur`. Le
     miroir (`faitsDuDevis`) ne tourne plus dans la saisie que dans la
     comparaison d'Opus Dev, sous `if (__DEV__) { … }` — H.4 le tient par
     l'arbre. Les anciennes formes sont REFUSÉES ci-dessous : les revoir
     revenir dans `lireLApercu` serait refaire au téléphone ce que la base
     fait désormais.

     CORRECTIONS DE L'ÉPREUVE (08/12), EN LE DISANT — les quatre morceaux
     changent : le temps de l'appel à la base mesuré et rendu à part
     (`durees.base`, TEL-1, ECR-2) ; un détail LISIBLE, le code puis le
     message, au lieu de `String(e)`, qui rendait « [object Object] » pour
     toute erreur de PostgREST (ECR-4) ; un 42501 qui nomme une FONCTION
     devient la phrase de la session (`sessionPerdue`, TEL-2, ECR-6) ; la
     phrase du réseau est celle d'un écran qui n'a rien à montrer
     (`rienAffiche`, ECR-7) ; les lectures de la comparaison d'Opus Dev
     partent EN PARALLÈLE, comme avant 2c-3a (TEL-1) ; et le logo n'est lu
     que pour des faits de la version que l'application compose (TEL-3). */
  const DEBUT_LECTURE = reduit([
    "const lireLApercu = async () => {",
    "  const f = fileRef.current;",
    "  const id = f ? f.devisId() : null;",
    "  if (!id) return { ok: false, phrase: PHRASES_LECTURE.devisAbsent, bouton: 'revenir' };",
    "  const debutBase = Date.now();",
    "  let apercu = null;",
    "  try {",
    "    apercu = await api.apercuDuDevisDeLaBase(id);",
    "  } catch (e) {",
    "    const code = String((e && e.code) || '');",
    "    const message = String((e && e.message) || '');",
    "    const detail = `${code ? `${code} ` : ''}${message || String(e)}`;",
    "    if (code === 'OP027') return { ok: false, phrase: PHRASES_LECTURE.devisAbsent, bouton: 'revenir', detail };",
    "    if (e && e.baseEnRetard) return { ok: false, phrase: PHRASES_LECTURE.baseEnRetard, bouton: 'revenir', detail };",
    "    if (code === '42501' && /permission denied for function/i.test(message)) {",
    "      return { ok: false, phrase: PHRASES_LECTURE.sessionPerdue, bouton: 'revenir', detail };",
    "    }",
    "    const definitif = code === '42501' || estUneRequeteArreteeParLaBase(e);",
    "    return {",
    "      ok: false, phrase: `[lecture du devis] ${messageClair(e, '', { rienAffiche: true })}`, bouton: definitif ? 'revenir' : 'reessayer', detail,",
    "    };",
    "  }",
    "  const durees = { base: Date.now() - debutBase };",
    "  const faitsDeLaBase = apercu.instantane;",
  ].join('\n'));
  const lectureReduite = lecture ? reduit(lecture) : '';
  /* 2c-3b-2 (cahier 2c-3b §4.7), EN LE DÉCIDANT : l'aperçu lit
     `apercu_du_devis` en UN appel (`api.apercuDuDevisDeLaBase`) — les faits,
     la liste « Pour le remettre », le statut, les rendus et l'empreinte
     d'une seule transaction —, au lieu de deux appels en parallèle
     (l'instantané, puis `api.motifsRefusRemise`). Les refus de 2c-3a sont
     les MÊMES, figés comme avant ; plus aucun appel de
     `instantaneDuDevisDeLaBase` ni de `motifsRefusRemise` dans la lecture. */
  verifier('H.3 2c-3b-2 : `lireLApercu` lit `apercu_du_devis` en UN appel (`api.apercuDuDevisDeLaBase` : les faits de la BASE, la liste '
    + '« Pour le remettre », le statut, les rendus, l’empreinte), et mesure cet appel (`durees.base`, TEL-1) ; ses refus — ceux de 2c-3a, '
    + 'figés ENTIERS : ce devis absent (OP027), la base en retard, une fonction refusée (42501 : la phrase de la session, TEL-2), un autre '
    + 'droit refusé (42501) ou une requête arrêtée par la base (57014) → « Revenir au devis » ; le reste → « Réessayer », la phrase d’un '
    + 'écran qui n’a rien à montrer (ECR-7) ; un détail lisible, le code et le message (ECR-4) ; sans repli sur les lectures d’avant',
  !!lecture && lectureReduite.startsWith(DEBUT_LECTURE)
    && (lectureReduite.match(/api\.apercuDuDevisDeLaBase\(/g) || []).length === 1
    && (lectureReduite.match(/instantaneDuDevisDeLaBase|motifsRefusRemise/g) || []).length === 0
    && (lectureReduite.match(/ok: false/g) || []).length === 5
    && !/String\(e\) \}|detail: String\(e\)/.test(lectureReduite)
    && !['[lecture de « Mon entreprise »] ', '[lecture du client] ', 'me.lieux', 'me.labels', 'me.sousTraitants', 'me.emetteur']
      .some((t) => lecture.includes(t)), lectureReduite.slice(0, 160));
  /* La comparaison d'Opus Dev (cahier §4.4, PT-6), figée ENTIÈRE : les
     lectures d'aujourd'hui refaites, le miroir, la comparaison PAR CHEMINS
     (le jour et l'année exceptés), et trois sorties seulement — jamais une
     valeur, jamais un message. Elle ne tourne que sous `if (__DEV__)`, sur la
     vraie base (`api.mode === 'supabase'`) : en démonstration le miroir se
     comparerait à lui-même. À L'ÉTAPE 0 DE 2c-3b (TEL-5), EN LE DISANT :
     `cheminsQuiDifferent` a déménagé dans `empreintes-apercu.js`, et la
     forme figée gagne son `require`, écrit DANS cette branche (H.4 le tient
     aussi) — la comparaison ne part plus dans la version publiée. */
  const COMPARAISON = reduit([
    "  let comparaison = null;",
    "  if (__DEV__) {",
    "    if (api.mode === 'supabase') {",
    "      comparaison = (async () => {",
    "        try {",
    "          const pDevis = api.unDevis(id);",
    "          const pClient = pDevis.then((lu) => (lu && lu.devis && lu.devis.clientId ? api.ficheDuCarnet(lu.devis.clientId) : null));",
    "          const [rDevis, rMe, rEntreprise, rClient] = await Promise.allSettled([",
    "            pDevis,",
    "            avecDelai(api.monEmetteur(), 8000, 'La lecture de « Mon entreprise »'),",
    "            avecDelai(api.monEntreprise(), 8000, 'La lecture de « Mon entreprise »'),",
    "            pClient,",
    "          ]);",
    "          if (rDevis.status === 'rejected') return { echec: 'lecture du devis' };",
    "          if (rMe.status === 'rejected' || rEntreprise.status === 'rejected') return { echec: 'lecture de « Mon entreprise »' };",
    "          if (rClient.status === 'rejected') return { echec: 'lecture du client' };",
    "          const m = rMe.value || {};",
    "          const r = faitsDuDevis({",
    "            devisLu: rDevis.value || null,",
    "            entreprise: rEntreprise.value || null,",
    "            emetteur: m.emetteur || null,",
    "            assurances: Array.isArray(m.assurances) ? m.assurances : [],",
    "            tarifs: m.tarifs || null,",
    "            preuveTva: m.preuveTva || null,",
    "            lieux: Array.isArray(m.lieux) ? m.lieux : null,",
    "            labels: Array.isArray(m.labels) ? m.labels : null,",
    "            sousTraitants: Array.isArray(m.sousTraitants) ? m.sousTraitants : null,",
    "            client: rClient.value || null,",
    "            maintenant: Date.now(),",
    "          });",
    "          if (!r.ok) return { echec: 'calcul du téléphone' };",
    "          const { cheminsQuiDifferent } = require('../lib/empreintes-apercu');",
    "          const chemins = cheminsQuiDifferent(faitsDeLaBase, r.faits, { sauf: ['jour', 'annee'] });",
    "          return chemins.length ? { egal: false, chemins } : { egal: true };",
    "        } catch (x) {",
    "          return { echec: 'calcul du téléphone' };",
    "        }",
    "      })();",
    "    }",
    "  }",
  ].join('\n'));
  verifier('H.3 2c-3a : la comparaison base / téléphone d’Opus Dev figée ENTIÈRE — dans la branche « if (__DEV__) », sur la vraie base '
    + 'seulement, ses lectures EN PARALLÈLE (le devis puis son client, « Mon entreprise » et l’entreprise en même temps : TEL-1), le '
    + 'miroir sur les lectures d’aujourd’hui, des CHEMINS (jour et année exceptés), `{ egal }` ou `{ echec: <la lecture> }`, jamais une '
    + 'valeur ; elle ne refuse rien',
  lectureReduite.includes(COMPARAISON) && (lectureReduite.match(/faitsDuDevis\(/g) || []).length === 1
    && (lectureReduite.match(/cheminsQuiDifferent\(/g) || []).length === 1, '');
  /* M2 (cahier §4.1, §7.2 ; S48), suivi en 2c-3a : LE LOGO est lu APRÈS
     l'instantané (le chemin vient de `faitsDeLaBase.emetteur`), par
     `api.lireMonLogo`, borné à 15 s par `avecDelai` ; un délai dépassé, ou
     une réponse mal formée, devient `{ chemin, echec }` — JAMAIS un
     `ok: false` : un logo illisible ne refuse pas l'aperçu. Le bloc, figé
     ENTIER ; il vient APRÈS la dernière sortie en refus. */
  const BLOC_LOGO = reduit([
    "  const chemin = faitsDeLaBase.version === VERSION_INSTANTANE && faitsDeLaBase.emetteur && faitsDeLaBase.emetteur.logo_chemin",
    "    ? faitsDeLaBase.emetteur.logo_chemin : null;",
    "  let logo = null;",
    "  if (chemin) {",
    "    const t0 = Date.now();",
    "    try {",
    "      logo = await avecDelai(api.lireMonLogo(chemin), 15000, 'La lecture de votre logo');",
    "    } catch (e) {",
    "      logo = { chemin, echec: 'delai' };",
    "    }",
    "    if (!logo || logo.chemin !== chemin || (typeof logo.base64 !== 'string') === (typeof logo.echec !== 'string')) {",
    "      logo = { chemin, echec: 'lecture' };",
    "    }",
    "    durees.logo = Date.now() - t0;",
    "  }",
  ].join('\n'));
  const posBloc = lectureReduite.indexOf(BLOC_LOGO);
  const dernierRefus = lectureReduite.lastIndexOf('ok: false');
  verifier('H.3 M2 : `lireLApercu` lit le logo APRÈS l’instantané de la base (2c-3a) et APRÈS toute sortie en refus, par `api.lireMonLogo` '
    + 'borné à 15 s, et seulement pour des faits de la version que l’application compose (TEL-3) ; un échec (délai, réponse mal formée) '
    + 'devient `{ chemin, echec }`, jamais un `ok: false` (S48)',
  posBloc > 0 && dernierRefus >= 0 && posBloc > dernierRefus && (lectureReduite.match(/lireMonLogo/g) || []).length === 1,
  `${posBloc} > ${dernierRefus}`);
  /* La sortie, figée ENTIÈRE : le contrôle d'Opus Dev attendu APRÈS le
     logo (les deux tournent ensemble) et passé à côté des données, jamais
     dedans ; les faits de la base passés TELS QUELS (`composerLApercu` les
     éprouve), le statut, le mode, la liste (`null` si elle n'a pas été lue :
     elle ne bloque rien), et le logo. */
  const FIN_LECTURE = reduit([
    "  const controle = comparaison ? await comparaison : null;",
    "  return {",
    "    ok: true,",
    "    durees,",
    "    ...(controle ? { controle } : {}),",
    "    donnees: {",
    "      faitsDeLaBase,",
    "      statut: apercu.statut,",
    "      mode: 'apercu',",
    "      motifs: Array.isArray(apercu.motifs) ? apercu.motifs : null,",
    "      validation: { empreinte: apercu.empreinte, rendus: apercu.rendus },",
    "      logo,",
    "    },",
    "  };",
    "};",
  ].join('\n'));
  /* 2c-3b-2 (cahier 2c-3b §4.7), EN LE DÉCIDANT : le statut est celui de
     la BASE (`apercu.statut`, `statut_d_opus()`), plus `STATUT` de
     `legal.js` ; la liste vient du même appel ; l'empreinte et les rendus
     sont GARDÉS dans les données (`validation`), que la séance garde avec
     elles et que la composition ne lit pas — le geste de 2c-3b-4 les
     rendra à `valider_devis`. */
  verifier('H.3 2c-3b-2 : la sortie de `lireLApercu` figée ENTIÈRE — `faitsDeLaBase` tel quel, le `statut` de la BASE, `mode`, `motifs` '
    + '(non bloquant), `validation` (l’empreinte et les rendus, gardés), `logo`, `durees`, et le contrôle d’Opus Dev À CÔTÉ des données, '
    + 'attendu après le logo',
  !!lecture && lectureReduite.endsWith(FIN_LECTURE) && posBloc >= 0 && lectureReduite.indexOf(FIN_LECTURE) > posBloc,
  lectureReduite.slice(-200));
  /* …et la fonction ENTIÈRE n'est QUE ces quatre morceaux, bout à bout :
     une lecture glissée ENTRE eux (le devis relu hors de la branche
     `__DEV__`, S26 ; un repli sur le miroir) ne passe pas par un morceau
     resté intact. Changer `lireLApercu` se décide ici. */
  verifier('H.3 2c-3a : `lireLApercu` ENTIÈRE = le début, la comparaison d’Opus Dev, le logo, la sortie — rien d’autre entre eux (S26)',
    lectureReduite === reduit([DEBUT_LECTURE, COMPARAISON, BLOC_LOGO, FIN_LECTURE].join(' ')), '');
  /* `lireLeLogo` (storage.js) : la TAILLE avant tout encodage (BS6, S115).
     Par l'arbre : le `return { chemin, echec: 'taille' }` vient AVANT le
     seul appel de `lireEnDataUrl`, et `lireEnDataUrl` est le seul endroit
     qui appelle `readAsDataURL`. Et aucune exception ne sort : chaque
     `await` est dans un `try`. */
  const stockage = sansCommentaires(lire('src/lib/storage.js'));
  const corpsLogo = (/export async function lireLeLogo\(chemin, \{ adresse = null \} = \{\}\) \{[\s\S]*?\n\}\n/.exec(stockage) || [''])[0];
  const posTaille = corpsLogo.indexOf("if (!(taille > 0) || taille > LIMITE_DU_LOGO_OCTETS) return { chemin, echec: 'taille' };");
  const posEncodage = corpsLogo.indexOf('await lireEnDataUrl(blob)');
  verifier('H.3 M2 : `lireLeLogo` lit la TAILLE du blob AVANT de l’encoder (BS6, S115), dans l’espace privé `logos`, pour 60 s ; le '
    + 'seul `readAsDataURL` est dans `lireEnDataUrl` ; chaque `await` est dans un `try` (jamais une exception)',
  posTaille > 0 && posEncodage > posTaille && (corpsLogo.match(/await lireEnDataUrl\(/g) || []).length === 1
    && (stockage.match(/readAsDataURL\(/g) || []).length === 1 && /function lireEnDataUrl\(blob\) \{[\s\S]{0,420}readAsDataURL\(blob\)/.test(stockage)
    && corpsLogo.includes(".from('logos').createSignedUrl(chemin, 60)")
    && corpsLogo.includes('const taille = blob && typeof blob.size === \'number\' ? blob.size : -1;')
    && (corpsLogo.match(/\bawait\b/g) || []).length === 4 && (corpsLogo.match(/\btry \{/g) || []).length === 3,
  `taille ${posTaille}, encodage ${posEncodage}`);
  /* …et une RÉPONSE EN ÉCHEC n'est pas un logo (épreuve du banc M2, V38) :
     sans ce test, une adresse expirée (400) ou un fichier absent (404) rend
     un corps JSON de quelques dizaines d'octets, qui passe la borne de
     taille, s'encode, et devient un refus « signature » : l'artisan lirait
     que son logo n'est ni un PNG ni un JPEG, quand c'est le téléchargement
     qui a échoué. Le test vient AVANT la lecture du corps. */
  const posOk = corpsLogo.indexOf("if (!reponse.ok) return { chemin, echec: 'telechargement' };");
  verifier('H.3 M2 : `lireLeLogo` refuse une réponse en échec (`!reponse.ok` → `echec: \'telechargement\'`) AVANT d’en lire le corps : une page d’erreur n’est jamais encodée comme un logo (V38 du banc M2)',
    posOk > 0 && posOk < corpsLogo.indexOf('await reponse.blob()') && posOk > corpsLogo.indexOf('await fetch(url)')
    /* …et c'est le geste qui SUIT le fetch, au même niveau (épreuve des
       corrections, 06/12) : la ligne gardée dans une branche morte
       (`if (reponse === null) { … }`) restait « présente », et une page
       d'erreur s'encodait de nouveau. Les trois instructions se suivent. */
    && /const reponse = await fetch\(url\);\s*if \(!reponse\.ok\) return \{ chemin, echec: 'telechargement' \};\s*blob = await reponse\.blob\(\);/.test(corpsLogo),
    `ok ${posOk}, blob ${corpsLogo.indexOf('await reponse.blob()')}`);
  /* « STATUT » NE SE DÉCLARE QU'UNE FOIS, par l'import nommé, sans alias,
     des textes légaux (relecture « contrôles » du 27/11) : un
     `import { STATUT as STATUT_LEGAL }` suivi d'un `const STATUT = …` retirait
     la marque « Document d’essai — sans valeur » de la page et du tampon, et
     les 59 contrôles passaient. Lu dans l'ARBRE, pour les trois fichiers qui
     décident de la marque ou des exemples. */
  const declarationsDeStatut = (fichier) => noeudsDe(arbreDe(fichier), (n) => (ts.isImportSpecifier(n) && n.name.text === 'STATUT')
    || ((ts.isVariableDeclaration(n) || ts.isParameter(n) || ts.isBindingElement(n) || ts.isFunctionDeclaration(n)
      || ts.isClassDeclaration(n) || ts.isEnumDeclaration(n)) && !!n.name && ts.isIdentifier(n.name) && n.name.text === 'STATUT')
    || ((ts.isImportClause(n) || ts.isNamespaceImport(n)) && !!n.name && n.name.text === 'STATUT'));
  const fautesStatut = [];
  for (const [fichier, legal] of [['src/screens/DevisScreen.js', '../data/legal'], ['src/OpusApp.js', './data/legal']]) {
    const d = declarationsDeStatut(fichier);
    const seul = d.length === 1 && ts.isImportSpecifier(d[0]) && !d[0].propertyName;
    const de = seul ? d[0].parent.parent.parent.moduleSpecifier.text : null;
    if (!seul || de !== legal) fautesStatut.push(`${fichier} : ${d.length} déclaration(s)${de ? ` (de ${de})` : ''}`);
  }
  /* 2c-3b-2 (cahier 2c-3b §4.7), EN LE DÉCIDANT : la SAISIE ne déclare plus
     AUCUN « STATUT » — le statut de l'aperçu d'un devis vient de la BASE
     (`apercu_du_devis`, `statut_d_opus()`), et une redéfinition locale ne
     pourrait que le contredire. */
  const dansLaSaisie = declarationsDeStatut('src/screens/SaisieDevisScreen.js');
  if (dansLaSaisie.length !== 0) fautesStatut.push(`src/screens/SaisieDevisScreen.js : ${dansLaSaisie.length} déclaration(s), 0 attendue`);
  verifier('H.3 « STATUT » se déclare UNE fois dans « Mes devis » et OpusApp (l’import nommé, sans alias, des textes légaux — la marque '
    + 'd’essai ne se retire pas par une redéfinition), et AUCUNE fois dans la saisie, dont l’aperçu prend le statut de la BASE (2c-3b-2)',
  fautesStatut.length === 0, fautesStatut.join(' | '));
});

section('H.4 Les exemples : Opus Dev seulement, chargés au geste ; et les empreintes que le téléphone doit rendre (K9)');
await sousGarde('H.4', async () => {
  const opus = lire('src/OpusApp.js');
  const ecranDevis = lire('src/screens/DevisScreen.js');
  verifier('H.4 « Mes devis » ne montre les exemples que si `__DEV__` ET `STATUT === \'essai\'`, et jamais sur Android (l’aperçu A4 se '
    + 'fait sur iPhone)', /\{__DEV__ && STATUT === 'essai' && Platform\.OS !== 'android' && !!onExemple && \(/.test(ecranDevis)
    && /import \{ STATUT \} from '\.\.\/data\/legal';/.test(ecranDevis), '');
  const ouvrirExemple = constanteDe(opus, 'ouvrirExemple');
  /* M0 (étape « modèles et logo ») : la lecture charge les exemples DANS le
     `?` d'un ternaire sur `__DEV__` — la forme qui les retire du paquet
     publié (mesuré : la sortie anticipée seule les y laissait). La sortie
     anticipée reste : elle protège l'exécution, le ternaire protège le
     paquet. La forme, en toutes lettres. */
  verifier('H.4 l’ouverture d’un exemple exige les DEUX conditions, charge `apercu-exemples` AU GESTE et DANS la branche `__DEV__` '
    + '(un ternaire), et n’attend aucune file',
  !!ouvrirExemple && /^\s*const ouvrirExemple = \(fonction\) => \{\n\s*if \(!\(__DEV__ && STATUT === 'essai'\)\) return;/.test(ouvrirExemple)
    && ouvrirExemple.includes('      lire: async () => (__DEV__ ? require(\'./data/apercu-exemples\')[fonction](new Date()) : null),\n')
    && /attendreLaFile: async \(\) => \(\{ ok: true \}\),/.test(ouvrirExemple) && /seance\.demarrer\(\);/.test(ouvrirExemple),
  ouvrirExemple ? ouvrirExemple.slice(0, 400) : 'absente');

  /* M1 (cahier §6.5) : le JUMEAU du geste de la saisie, figé ENTIER — la
     séance prête d'un exemple en rend une neuve, qui reprend la lecture de
     l'exemple déjà fabriqué : AUCUN `require` ici. Et la balise de l'écran
     des exemples, ENTIÈRE. */
  const CHANGER_EXEMPLE = reduit([
    'const changerPresentationExemple = (presentation, seance) => {',
    '  if (!(__DEV__ && STATUT === \'essai\') || !seance) return;',
    '  const neuve = seance.dansLaPresentation(presentation);',
    '  if (!neuve) return;',
    '  setSeanceExemple(neuve);',
    '  setCleExemple((k) => k + 1);',
    '  neuve.demarrer();',
    '};',
  ].join('\n'));
  const changerExemple = constanteDe(opus, 'changerPresentationExemple');
  verifier('H.4 `changerPresentationExemple` figée ENTIÈRE (cahier M1 §6.5) : les deux conditions d’Opus Dev, la séance neuve, une clé '
    + 'neuve, démarrée — aucun `require`', !!changerExemple && reduit(changerExemple) === CHANGER_EXEMPLE && !/require/.test(changerExemple),
  changerExemple ? reduit(changerExemple).slice(0, 300) : 'absente');
  /* 2c-3b-2, ALLÈGEMENT (11/12/2026), EN LE DÉCIDANT : la balise commence
     par `__DEV__ &&` — Metro la plie dans la version publiée, où l'écran des
     exemples ne s'ouvre jamais (`ouvrirExemple` sort avant). */
  verifier('H.4 l’écran des exemples monte le corps avec SA séance, revient à « Mes devis », et reçoit le geste du choix — la balise '
    + 'figée ENTIÈRE, sous `__DEV__ &&` (2c-3b-2, allègement)', reduit(opus).includes(reduit(['{__DEV__ && screen === \'apercuExemple\' && !!seanceExemple && (',
    '  <ApercuDevis',
    '    key={`exemple-${cleExemple}`}',
    '    seance={seanceExemple}',
    '    onRevenir={() => setScreen(\'devis\')}',
    '    onChoisirPresentation={changerPresentationExemple}',
    '  />',
    ')}'].join('\n'))) && (opus.match(/<ApercuDevis\b/g) || []).length === 1, '');
  /* 2c-3b-2 (l'allègement du paquet, pistes A et B réunies), EN LE
     DÉCIDANT : le titre de l'écran d'un exemple vit dans `TEXTES_D_OPUS_DEV`,
     lu par `titreDeLExempleDev` (figée ENTIÈRE : le `require` DANS la branche
     `if (__DEV__)`) ; la barre de retour ne connaît l'écran des exemples
     qu'en `__DEV__` (son titre, son retour), pour que la version publiée
     n'en garde rien. Les quatre occurrences de `screen === 'apercuExemple'`
     sont celles-là et la balise ci-dessus. */
  const TITRE_EXEMPLE_FIGE = reduit([
    'function titreDeLExempleDev() {',
    '  if (__DEV__) {',
    "    return require('./lib/empreintes-apercu').TEXTES_D_OPUS_DEV.titreExemple;",
    '  }',
    "  return '';",
    '}',
  ].join('\n'));
  const opusReduit = reduit(sansCommentaires(opus));
  verifier('H.4 le titre de l’écran d’un exemple vient de `titreDeLExempleDev` (figée ENTIÈRE), et la barre de retour ne connaît cet écran '
    + 'qu’en `__DEV__` — son titre, son retour (2c-3b-2, pistes A et B)',
  opusReduit.split(TITRE_EXEMPLE_FIGE).length === 2
    && opusReduit.includes(reduit("|| (__DEV__ && screen === 'apercuExemple')"))
    && opusReduit.includes(reduit(": __DEV__ && screen === 'apercuExemple' ? titreDeLExempleDev()"))
    && opusReduit.includes(reduit("if (__DEV__ && screen === 'apercuExemple') { setScreen('devis'); return; }"))
    && (opusReduit.match(/screen === 'apercuExemple'/g) || []).length === 4 && !/TEXTES_APERCU/.test(opusReduit), '');

  /* Ce qui ne se charge qu'au geste n'est importé en haut d'AUCUN fichier
     (ni `import`, ni `export from`, ni `require` hors d'une fonction) — la
     règle de D.5, pour les trois. */
  const fichiers = spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'App.js', 'src'], { encoding: 'utf8' })
    .stdout.split('\n').filter((x) => /\.(js|jsx|ts|tsx)$/.test(x) && existsSync(x));
  const fautes = [];
  for (const x of fichiers) {
    const texte = lire(x);
    if (!/apercu-exemples|polices-devis|pdf-temoin|empreintes-apercu/.test(texte)) continue;
    const a = ts.createSourceFile(x, texte, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    importsStatiquesDe(a).filter((m) => /apercu-exemples|polices-devis|pdf-temoin|empreintes-apercu/.test(m))
      .forEach((m) => fautes.push(`${x} : import ${m}`));
    requiresDe(a).filter((n) => /apercu-exemples|polices-devis|pdf-temoin|empreintes-apercu/.test(premierArgument(n)) && !fonctionDe(n))
      .forEach((n) => fautes.push(`${x} : require('${premierArgument(n)}') au niveau du module`));
    noeudsDe(a, (n) => n.kind === ts.SyntaxKind.ImportKeyword && ts.isCallExpression(n.parent)).forEach(() => fautes.push(`${x} : import()`));
  }
  verifier(`H.4 sur ${fichiers.length} fichiers : apercu-exemples.js, polices-devis.js, pdf-temoin.js et empreintes-apercu.js ne sont `
    + 'importés en haut d’aucun',
    fautes.length === 0 && fichiers.length > 50, fautes.join(' | '));

  /* M0 (étape « modèles et logo », MESURÉ le 30/11/2026) : LA GARDE DU
     PAQUET. Une sortie anticipée « if (!__DEV__) return » ne retire RIEN du
     paquet publié : Metro remplace `__DEV__` par `false` et plie la
     condition, mais il garde le code qui suit un `return` — le témoin et les
     exemples partaient sur le téléphone (67 787 octets du `.hbc` iOS). Seul
     un `require` écrit DANS la branche « if (__DEV__) { … } » (son `then`,
     jamais son `else`) ou dans le `?` d'un ternaire « __DEV__ ? … : … » en
     sort : la branche disparaît avant que Metro ne relève les dépendances.
     LA PROPRIÉTÉ, sur tous les fichiers de `src/` et `App.js`, par l'arbre :
     chaque `require` d'apercu-exemples ou de pdf-temoin est dans une telle
     branche, dont la condition est `__DEV__` SEUL (parenthèses permises) ;
     et aucun de ces fichiers ne DÉCLARE `__DEV__` — une déclaration locale
     en ferait une variable, que Metro ne plie plus. Une liste attendue (les
     deux de `devis-pdf.js`, celui d'`OpusApp.js`) rend la vérification non
     aveugle. `lire-exports` vérifie la même chose dans le paquet construit
     (les marques du témoin et des exemples, absentes du `.hbc` iOS). */
  const estDev = (e) => {
    let x = e;
    while (x && ts.isParenthesizedExpression(x)) x = x.expression;
    return !!x && ts.isIdentifier(x) && x.text === '__DEV__';
  };
  const sousLaGardeDev = (n) => {
    for (let enfant = n, p = n.parent; p; enfant = p, p = p.parent) {
      if (ts.isIfStatement(p) && p.thenStatement === enfant && estDev(p.expression)) return true;
      if (ts.isConditionalExpression(p) && p.whenTrue === enfant && estDev(p.condition)) return true;
    }
    return false;
  };
  const declareDev = (n) => ((ts.isVariableDeclaration(n) || ts.isParameter(n) || ts.isBindingElement(n) || ts.isFunctionDeclaration(n)
    || ts.isClassDeclaration(n) || ts.isImportSpecifier(n) || ts.isImportClause(n) || ts.isNamespaceImport(n))
    && !!n.name && ts.isIdentifier(n.name) && n.name.text === '__DEV__');
  const gardes = [];
  const horsGarde = [];
  /* M2, relecture du 05/12 (CTL-2) : les DONNÉES DE DÉMONSTRATION
     (`demo.js`, `devis-demo.js`, décision Q4 du 02/12) entrent dans la règle.
     Leur garde n'était tenue que par `lire-exports`, qui ne tourne que dans
     le job GitHub : un `require` sorti de la branche `__DEV__` d'`api.js`
     passait `npm run verifier`, et n'était vu qu'après l'envoi. La règle 1,
     plus haut (aucun `require` au niveau du module), ne les vise PAS : la
     branche d'`api.js` est au niveau du module, et c'est voulu. */
  const DONNEES_DE_DEMO = /(^|\/)(demo|devis-demo)(\.js)?$/;
  for (const x of fichiers) {
    const texte = lire(x);
    if (!/apercu-exemples|pdf-temoin|empreintes-apercu|demo/.test(texte)) continue;
    const a = ts.createSourceFile(x, texte, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const cibles = requiresDe(a).filter((n) => /(^|\/)(apercu-exemples|pdf-temoin|empreintes-apercu|demo|devis-demo)(\.js)?$/.test(premierArgument(n)));
    for (const n of cibles) {
      const ligneDe = a.getLineAndCharacterOfPosition(n.getStart(a)).line + 1;
      (sousLaGardeDev(n) ? gardes : horsGarde).push(`${x}:${ligneDe} → ${premierArgument(n)}`);
    }
    if (cibles.length) noeudsDe(a, declareDev).forEach((n) => horsGarde.push(`${x} : déclare \`__DEV__\` (${n.getText(a).slice(0, 40)})`));
  }
  /* Étape 0 bis de M2 (TECHNIQUE-2) : le calcul des empreintes
     (`empreintes-apercu.js`) entre dans la règle — il partait dans la
     version publiée tant qu'il vivait dans `composition-apercu.js`.
     ÉTAPE 0 DE 2c-3b (TEL-5), EN LE DÉCIDANT : la comparaison base /
     téléphone d'Opus Dev (`cheminsQuiDifferent`, `lignesDeLaComparaison`) y
     a déménagé ; deux `require` de plus sont ATTENDUS sous la garde — celui
     de la comparaison dans `lireLApercu` (la saisie), et celui de
     `comparaisonDev` (l'écran de l'aperçu). */
  const ATTENDUS_SOUS_GARDE = [['src/lib/devis-pdf.js', '../data/apercu-exemples'], ['src/lib/devis-pdf.js', '../data/pdf-temoin'],
    ['src/lib/devis-pdf.js', './empreintes-apercu'], ['src/OpusApp.js', './data/apercu-exemples'],
    ['src/lib/api.js', '../data/demo'], ['src/lib/api.js', '../data/devis-demo'],
    ['src/screens/SaisieDevisScreen.js', '../lib/empreintes-apercu'], ['src/components/ApercuDevis.js', '../lib/empreintes-apercu'],
    /* 2c-3b-2, ALLÈGEMENT (11/12/2026), EN LE DÉCIDANT : ce qui ne sert
       qu'à Opus Dev a quitté des fichiers publiés pour `empreintes-apercu.js`
       — `ouvrirExemple` et le titre de l'écran des exemples (`OpusApp.js`),
       la liste et la ligne des exemples (`DevisScreen.js`), les Détails de la
       fabrication et la ligne de l'exemple « devis validé »
       (`ApercuDevis.js`) le chargent, chacun dans une branche ou un ternaire
       sur `__DEV__`. Chaque nombre est EXACT : un `require` de plus ou de
       moins se décide ici. */
    ['src/OpusApp.js', './lib/empreintes-apercu'], ['src/screens/DevisScreen.js', '../lib/empreintes-apercu']];
  const manquants = ATTENDUS_SOUS_GARDE.filter(([f, m]) => !gardes.some((g) => g.startsWith(`${f}:`) && g.endsWith(`→ ${m}`)));
  const COMPTES_SOUS_GARDE = [['src/OpusApp.js', './lib/empreintes-apercu', 2], ['src/screens/DevisScreen.js', '../lib/empreintes-apercu', 2],
    ['src/components/ApercuDevis.js', '../lib/empreintes-apercu', 3]];
  COMPTES_SOUS_GARDE.forEach(([f, m, n]) => {
    const vus = gardes.filter((g) => g.startsWith(`${f}:`) && g.endsWith(`→ ${m}`)).length;
    if (vus !== n) manquants.push([f, `${m} (${vus} sous la garde, ${n} attendus)`]);
  });
  verifier(`H.4 sur ${fichiers.length} fichiers : chaque \`require\` d’apercu-exemples, de pdf-temoin, d’empreintes-apercu, de demo et de devis-demo (CTL-2) est DANS une branche `
    + '« if (__DEV__) » ou un ternaire « __DEV__ ? » (une sortie anticipée « if (!__DEV__) return » ne les retire pas du paquet publié)',
  horsGarde.length === 0 && manquants.length === 0 && gardes.length >= ATTENDUS_SOUS_GARDE.length,
  [...horsGarde.map((t) => `hors de la branche __DEV__ : ${t}`), ...manquants.map(([f, m]) => `introuvable sous la garde : ${f} → ${m}`)]
    .join(' | ') || `${gardes.length} sous la garde`);
  /* 2c-3a, commit 3 (cahier §4.1, §4.6) : dans `lireLApercu`, les lectures
     d'AVANT (le devis, « Mon entreprise », le client) et le MIROIR
     (`faitsDuDevis`, `cheminsQuiDifferent`) ne vivent plus que dans la
     comparaison d'Opus Dev — DANS la branche « if (__DEV__) { … } », que
     Metro retire du paquet publié. Hors d'elle, l'aperçu d'un devis n'a
     qu'une source : `api.instantaneDuDevisDeLaBase`, qui, lui, n'est JAMAIS
     sous la garde (sinon la version publiée n'aurait plus de lecture). Par
     l'arbre : un appel glissé hors de la branche, ou la lecture de la base
     glissée dedans, se voit. */
  const saisieArbre = arbreDe('src/screens/SaisieDevisScreen.js');
  const declLecture = noeudsDe(saisieArbre, (n) => ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.name.text === 'lireLApercu');
  const corpsLecture = declLecture.length === 1 ? declLecture[0].initializer : null;
  const appelsDe = (nom) => (corpsLecture ? noeudsDe(corpsLecture, (n) => ts.isCallExpression(n) && (
    (ts.isIdentifier(n.expression) && n.expression.text === nom)
    || (ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === nom))) : []);
  const DU_MIROIR = ['unDevis', 'monEmetteur', 'monEntreprise', 'ficheDuCarnet', 'faitsDuDevis', 'cheminsQuiDifferent'];
  const horsDev = DU_MIROIR.flatMap((nom) => appelsDe(nom).filter((n) => !sousLaGardeDev(n)).map(() => nom));
  const vusDev = DU_MIROIR.filter((nom) => appelsDe(nom).some((n) => sousLaGardeDev(n)));
  /* 2c-3b-2 (cahier 2c-3b §4.7), EN LE DÉCIDANT : la lecture de la base
     est `api.apercuDuDevisDeLaBase` (`apercu_du_devis`, un appel), qui
     remplace `api.instantaneDuDevisDeLaBase`. */
  const lectureBase = appelsDe('apercuDuDevisDeLaBase');
  verifier('H.4 2c-3a : dans `lireLApercu`, les lectures d’avant (unDevis, monEmetteur, monEntreprise, ficheDuCarnet) et le miroir '
    + '(faitsDuDevis, cheminsQuiDifferent) ne sont appelés QUE dans la branche « if (__DEV__) » de la comparaison ; '
    + '`api.apercuDuDevisDeLaBase` (2c-3b-2) y est appelé une fois, HORS de la garde',
  !!corpsLecture && horsDev.length === 0 && egal(vusDev, DU_MIROIR) && lectureBase.length === 1 && !sousLaGardeDev(lectureBase[0]),
  `${declLecture.length} déclaration(s) ; hors de la branche : ${horsDev.join(', ') || 'aucun'} ; sous la garde : ${vusDev.join(', ')}`);
  /* …et AUCUN IMPORT STATIQUE des données de démonstration (CTL-2) : un
     `import … from '../data/demo'` en haut d'un fichier les ferait entrer
     dans le paquet publié, branche `__DEV__` ou non. Seuls les deux fichiers
     qui ne servent qu'à Opus Dev — `apercu-exemples.js` (chargé au geste,
     sous la garde) et `devis-demo.js` (chargé sous la garde d'`api.js`) —
     les importent, à bon droit. */
  const PERMIS_DEMO = ['src/data/apercu-exemples.js', 'src/data/devis-demo.js'];
  const importsDemo = [];
  const importsDemoPermis = [];
  for (const x of fichiers) {
    const texte = lire(x);
    if (!/demo/.test(texte)) continue;
    const a = ts.createSourceFile(x, texte, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    for (const m of importsStatiquesDe(a).filter((y) => DONNEES_DE_DEMO.test(y))) {
      (PERMIS_DEMO.includes(x) ? importsDemoPermis : importsDemo).push(`${x} : import ${m}`);
    }
    noeudsDe(a, (n) => n.kind === ts.SyntaxKind.ImportKeyword && ts.isCallExpression(n.parent)
      && n.parent.arguments.length > 0 && ts.isStringLiteral(n.parent.arguments[0]) && DONNEES_DE_DEMO.test(n.parent.arguments[0].text))
      .forEach(() => importsDemo.push(`${x} : import()`));
  }
  verifier(`H.4 sur ${fichiers.length} fichiers : demo.js et devis-demo.js ne sont importés en haut d’aucun fichier, sauf apercu-exemples.js et `
    + 'devis-demo.js, qui ne servent qu’à Opus Dev (CTL-2) — et ces deux-là les importent bien (la vérification n’est pas aveugle)',
  importsDemo.length === 0 && importsDemoPermis.length === 3
    && importsDemoPermis.includes('src/data/apercu-exemples.js : import ./demo.js')
    && importsDemoPermis.includes('src/data/apercu-exemples.js : import ./devis-demo.js')
    && importsDemoPermis.includes('src/data/devis-demo.js : import ./demo.js'),
  [...importsDemo, ...importsDemoPermis.map((t) => `(permis) ${t}`)].join(' | '));
  /* LE CALCUL DES EMPREINTES N'EST DÉFINI QU'À UN ENDROIT (étape 0 bis de
     M2) : `empreintes-apercu.js`. Le recopier dans un fichier chargé au
     démarrage (`composition-apercu.js`, d'où il vient) le renverrait dans la
     version publiée — et les marques de `lire-exports`, qui sont celles de
     CE fichier, ne le verraient pas. Par l'arbre : aucune déclaration (une
     fonction, une constante) nommée `empreintesDeControle`,
     `MAINTENANT_DES_EMPREINTES` ou `MARQUES_DU_TEMOIN` hors de ce fichier. */
  const NOMS_DES_EMPREINTES = ['empreintesDeControle', 'MAINTENANT_DES_EMPREINTES', 'MARQUES_DU_TEMOIN'];
  const definitions = [];
  for (const x of fichiers) {
    const texte = lire(x);
    if (!NOMS_DES_EMPREINTES.some((nom) => texte.includes(nom))) continue;
    const a = ts.createSourceFile(x, texte, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    noeudsDe(a, (n) => (ts.isFunctionDeclaration(n) || ts.isVariableDeclaration(n)) && !!n.name && ts.isIdentifier(n.name)
      && NOMS_DES_EMPREINTES.includes(n.name.text))
      .forEach((n) => definitions.push(`${x} : ${n.name.text}`));
  }
  verifier('H.4 le calcul des empreintes d’Opus Dev n’est défini que dans `empreintes-apercu.js` (sorti de `composition-apercu.js`, '
    + 'qui part dans la version publiée — TECHNIQUE-2)',
  definitions.length === NOMS_DES_EMPREINTES.length && definitions.every((d) => d.startsWith('src/lib/empreintes-apercu.js : '))
    && NOMS_DES_EMPREINTES.every((nom) => definitions.includes(`src/lib/empreintes-apercu.js : ${nom}`)),
  definitions.join(' | ') || 'aucune définition');
  /* 2c-3b-2, ALLÈGEMENT DU PAQUET PUBLIÉ (11/12/2026) : ce qui ne sert qu'à
     Opus Dev dans l'aperçu n'est défini QU'UNE fois, dans
     `empreintes-apercu.js` — le recopier dans un fichier publié
     (`etapes-apercu.js`, `devis-pdf.js`, `DevisScreen.js`, d'où ces noms
     viennent) le renverrait dans la version publiée, sans qu'une marque de
     `lire-exports` le voie forcément. Et les deux anciennes enveloppes de
     l'exemple « devis validé » (`composerPourLExempleValide` dans
     `devis-pdf.js` et `devis-pdf.web.js`) ne sont plus définies NULLE PART. */
  const NOMS_D_OPUS_DEV = ['TEXTES_D_OPUS_DEV', 'EXEMPLES_APERCU', 'composerDeLExempleValide', 'fabriqueDeLExempleValide',
    'ligneAvantLExempleValide', 'empreinteFnv1a', 'detailsDeFabrication'];
  const ANCIENS_NOMS = ['composerPourLExempleValide'];
  const definitionsDev = [];
  for (const x of fichiers) {
    const texte = lire(x);
    if (![...NOMS_D_OPUS_DEV, ...ANCIENS_NOMS].some((nom) => texte.includes(nom))) continue;
    const a = ts.createSourceFile(x, texte, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    noeudsDe(a, (n) => (ts.isFunctionDeclaration(n) || ts.isVariableDeclaration(n)) && !!n.name && ts.isIdentifier(n.name)
      && [...NOMS_D_OPUS_DEV, ...ANCIENS_NOMS].includes(n.name.text))
      .forEach((n) => definitionsDev.push(`${x} : ${n.name.text}`));
  }
  verifier('H.4 ce qui ne sert qu’à Opus Dev dans l’aperçu (textes et liste des exemples, composer et fabrique de l’exemple « devis '
    + 'validé », sa ligne pour VoiceOver, l’empreinte FNV-1a, les Détails de la fabrication) n’est défini qu’UNE fois, dans '
    + '`empreintes-apercu.js` ; `composerPourLExempleValide` nulle part (2c-3b-2, allègement)',
  definitionsDev.length === NOMS_D_OPUS_DEV.length
    && NOMS_D_OPUS_DEV.every((nom) => definitionsDev.includes(`src/lib/empreintes-apercu.js : ${nom}`)),
  definitionsDev.join(' | ') || 'aucune définition');
  const ex = arbreDe('src/data/apercu-exemples.js');
  const modulesEx = [...importsStatiquesDe(ex), ...requiresDe(ex).map(premierArgument)];
  verifier('H.4 les exemples ne lisent ni n’écrivent la base : ni `api`, ni `supabase`, ni le réseau',
    !modulesEx.some((m) => /api|supabase|storage|fetch/.test(m)) && !/\bfetch\(/.test(sansCommentaires(lire('src/data/apercu-exemples.js'))),
    modulesEx.join(', '));

  const EX = await import(pathToFileURL(path.resolve('src/data/apercu-exemples.js')).href);
  const P = await chargerPolices();
  /* 2c-2 (cahier §7) : deux exemples de plus, « tout urgent » (2 lignes) et
     « bâtiment neuf » (3 lignes) — CINQ, fabriqués et composés comme les
     trois de 2c-1. */
  /* M2 (cahier §5.5) : le sixième, « avec un logo » — les neuf lignes de
     « 5 postes ». */
  const ATTENDUS = [['exempleUneLigne', 1], ['exempleCinqPostes', 9], ['exempleSoixanteLignes', 60], ['exempleToutUrgent', 2],
    ['exempleBatimentNeuf', 3], ['exempleAvecUnLogo', 9]];
  const fauxEx = [];
  for (const [nom, n] of ATTENDUS) {
    if (typeof EX[nom] !== 'function') { fauxEx.push(`${nom} : n’est pas exporté`); continue; }
    const a = await EX[nom](MAINTENANT);
    const b = await EX[nom](MAINTENANT);
    const c = a && a.ok ? composerLApercu(a.donnees, MAINTENANT, P.POLICES_DEVIS) : null;
    const d = b && b.ok ? composerLApercu(b.donnees, MAINTENANT, P.POLICES_DEVIS) : null;
    if (!(a && a.ok && a.donnees.mode === 'exemple' && a.donnees.statut === 'essai' && a.donnees.devisLu.lignes.length === n
      && c && c.ok && d && d.ok && c.html === d.html && c.document.marques && c.document.marques.exemple === MARQUES.exemple)) {
      fauxEx.push(`${nom} : ${a && a.ok ? `${a.donnees.devisLu.lignes.length} lignes, ${a.donnees.mode}` : 'refus'} ${c && c.ok ? '' : `composition ${c && c.raison}`}`);
    }
  }
  verifier('H.4 les six exemples, fabriqués à la demande : 1, 9, 60, 2, 3 et 9 lignes, mode « exemple », statut « essai », la même page '
    + 'deux fois', fauxEx.length === 0, fauxEx.join(' | '));
  /* LE SIXIÈME ET LE LOGO DE DÉMONSTRATION (M2, cahier §5.5 ; S82, S33).
     Les cinq passent `logo: null` et leur fiche n'a pas de `logo_chemin` ;
     le sixième a les MÊMES données que « 5 postes » (le devis, ses lignes,
     son client), une fiche sans présentation enregistrée, et le logo de
     démonstration : `LOGO_DEMO`, sous le chemin de sa fiche. Sa page porte
     le logo dans les trois présentations, et il s'ouvre en « Épuré ». */
  const logos = [];
  const cinq = await EX.exempleCinqPostes(MAINTENANT);
  for (const [nom] of ATTENDUS.filter(([n]) => n !== 'exempleAvecUnLogo')) {
    const a = typeof EX[nom] === 'function' ? await EX[nom](MAINTENANT) : null;
    if (!(a && a.ok && a.donnees.logo === null && Object.prototype.hasOwnProperty.call(a.donnees, 'logo')
      && !(a.donnees.emetteur && a.donnees.emetteur.logo_chemin))) logos.push(`${nom} : ${a && a.ok ? JSON.stringify(a.donnees.logo) : 'refus'}`);
  }
  const six = typeof EX.exempleAvecUnLogo === 'function' ? await EX.exempleAvecUnLogo(MAINTENANT) : null;
  const sixD = six && six.ok ? six.donnees : null;
  if (!(sixD && sixD.logo && sixD.logo.base64 === EX.LOGO_DEMO && sixD.logo.chemin === sixD.emetteur.logo_chemin
    && /^1\/logo-\d{13}\.png$/.test(sixD.logo.chemin) && sixD.emetteur.presentation_devis == null
    && egal(sixD.devisLu, cinq.donnees.devisLu) && egal(sixD.client, cinq.donnees.client)
    && egal({ ...sixD.emetteur, logo_chemin: null }, { ...cinq.donnees.emetteur, logo_chemin: null }))) {
    logos.push(`le sixième : ${sixD ? JSON.stringify({ chemin: sixD.logo && sixD.logo.chemin, p: sixD.emetteur.presentation_devis }) : 'refus'}`);
  }
  for (const p of [null, ...PRESENTATIONS]) {
    const c = sixD ? composerLApercu(sixD, MAINTENANT, P.POLICES_DEVIS, { presentation: p }) : null;
    if (!(c && c.ok && c.document.logo && c.document.logo.type === 'image/png' && c.document.logo.base64 === EX.LOGO_DEMO
      && c.faits.logo === 'present' && c.presentation === (p || 'epure') && (c.html.match(/<img\b/g) || []).length === 1)) {
      logos.push(`le sixième en ${p} : ${c && c.ok ? `${c.presentation}, ${c.faits.logo}` : 'refus'}`);
    }
  }
  verifier('H.4 M2 : les cinq exemples passent `logo: null` (leur fiche sans `logo_chemin`) ; le sixième a les données de « 5 postes », une '
    + 'fiche sans présentation et le logo de démonstration, imprimé dans les trois présentations (il s’ouvre en « Épuré »)',
  logos.length === 0, logos.join(' | '));
  /* LE LOGO DE DÉMONSTRATION EST LE DESSIN DU SCRIPT (PT-14, S82, S113) :
     le littéral est DÉCODÉ (`inflate`, déterministe) et ses PIXELS, sa
     palette et sa transparence comparés au dessin que
     `scripts/generer-logo-demo.mjs` calcule — jamais une nouvelle sortie de
     `deflate`. Le littéral est celui des repères du fichier, et il vit
     dans CE fichier seul de `src/`. */
  const GEN = await import(pathToFileURL(path.resolve('scripts/generer-logo-demo.mjs')).href);
  const texteEx = lire(GEN.FICHIER_DES_EXEMPLES);
  const litteral = GEN.litteralDuFichier(texteEx);
  const ailleurs = fichiers.filter((x) => x !== GEN.FICHIER_DES_EXEMPLES && !!EX.LOGO_DEMO
    && lire(x).includes(EX.LOGO_DEMO.slice(400, 440)));
  const pixels = litteral ? GEN.pixelsDuLogoDemo(Buffer.from(litteral, 'base64')) : null;
  verifier('H.4 M2 : le logo de démonstration est le DESSIN du script (les pixels du littéral décodé, sa palette, sa transparence, '
    + `${GEN.LARGEUR} × ${GEN.HAUTEUR}) ; le littéral est entre ses repères, dans \`apercu-exemples.js\` seul (S82)`,
  !!litteral && litteral === EX.LOGO_DEMO && GEN.estLeDessin(litteral) && !!pixels && pixels.indices.some((v) => v === 1)
    && pixels.indices.some((v) => v === 2) && pixels.indices.some((v) => v === 0) && ailleurs.length === 0
    && LOGO.faitsDuLogo(litteral).ok === true && LOGO.faitsDuLogo(litteral).type === 'image/png',
  `${litteral ? litteral.length : 'aucun'} caractères ; ailleurs : ${ailleurs.join(', ')}`);
  /* LE CROCHET DE DÉVELOPPEMENT (M2, cahier §5.4) : `__opusPresentationDemo`
     n'est posé QUE dans `OpusApp.js`, DANS la branche « if (__DEV__) » — la
     version publiée ne l'a pas, ni le logo de démonstration qu'il charge. */
  const poses = [];
  for (const x of fichiers) {
    const texte = lire(x);
    if (!texte.includes('__opusPresentationDemo')) continue;
    const a = ts.createSourceFile(x, texte, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    noeudsDe(a, (n) => ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.EqualsToken
      && /__opusPresentationDemo$/.test(n.left.getText(a)))
      .forEach((n) => poses.push(`${x}:${sousLaGardeDev(n) ? 'garde' : 'HORS DE LA GARDE'}`));
  }
  verifier('H.4 M2 : le crochet `__opusPresentationDemo` n’est posé que dans `OpusApp.js`, DANS la branche « if (__DEV__) »',
    egal(poses, ['src/OpusApp.js:garde']), poses.join(' | ') || 'introuvable');

  /* CE QUE CHAQUE EXEMPLE EST LÀ POUR MONTRER (2c-2, cahier §7), lu dans le
     document COMPOSÉ et écrit ici en toutes lettres : un exemple qui ne
     montre plus ce qu'il annonce à l'écran tromperait l'essai sur l'iPhone
     sans rien casser. Les espaces insécables sont ramenées à une espace. */
  const pageDe = async (nom) => {
    if (typeof EX[nom] !== 'function') return null;
    const lu = await EX[nom](MAINTENANT);
    const c = lu && lu.ok ? composerLApercu(lu.donnees, MAINTENANT, P.POLICES_DEVIS) : null;
    if (!c || !c.ok) return null;
    const t = texteDeLaPage(c.document).map((x) => x.texte).join('\n').replace(/[\u00a0\u202f]/g, ' ');
    return { d: c.document, t };
  };
  const URGENCE = 'Le droit de rétractation ne peut être exercé pour les travaux d’entretien ou de réparation à réaliser en urgence';
  const AVIS = 'Vous avez le droit de vous rétracter du présent contrat';
  const SEPT_JOURS = 'ne sera reçu avant l’expiration d’un délai de sept jours';
  const RANG_10 = '[à compléter : quand se paie la somme demandée d’avance';
  const montre = [];
  const juger = (nom, attendus) => attendus.forEach(([quoi, ok]) => { if (!ok) montre.push(`${nom} : ${quoi}`); });
  const u = await pageDe('exempleToutUrgent');
  juger('tout urgent', u ? [
    ['la phrase de l’urgence', !!u.d.retractation && u.t.includes(URGENCE)], ['AUCUN avis type', !u.t.includes(AVIS)],
    ['le formulaire', !!u.d.formulaire], ['AUCUNE demande de commencer', u.d.executionAnticipee === null],
    ['AUCUNE phrase des sept jours', !u.t.includes(SEPT_JOURS)],
    ['« à la signature » permis : sa phrase, et aucun marqueur du rang 10',
      u.t.includes('L’acompte est payable à la signature du devis.') && !u.t.includes(RANG_10)],
    ['les pièces remplacées', !!u.d.piecesRemplacees]] : [['composé', false]]);
  const n = await pageDe('exempleBatimentNeuf');
  juger('bâtiment neuf', n ? [
    ['AUCUN bloc de rétractation, AUCUN formulaire, AUCUNE demande de commencer',
      n.d.retractation === null && n.d.formulaire === null && n.d.executionAnticipee === null],
    ['AUCUNE certification du taux réduit', n.d.certification === null],
    ['le marqueur du taux réduit sur un bâtiment neuf', n.t.includes('[à compléter : un taux réduit sur un bâtiment neuf — voyez « Le chantier »]')],
    ['AUCUNE phrase des sept jours', !n.t.includes(SEPT_JOURS)], ['les pièces remplacées', !!n.d.piecesRemplacees],
    ['AUCUNE place « [prochaine version d’Opus : …] » (réponse Q2 du 29/11)', !n.t.includes('[prochaine version d’Opus')]] : [['composé', false]]);
  const s60 = await pageDe('exempleSoixanteLignes');
  juger('60 lignes', s60 ? [
    ['un signe pour DEUX travaux, sa phrase regroupée', s60.t.includes('Isolation des combles perdus, Isolation d’un plancher bas sur local '
      + 'non chauffé : l’entreprise détient le label ou signe de qualité « Label de démonstration — isolation des combles et des planchers »')],
    ['un travail que l’entreprise ne détient pas', s60.t.includes('Fenêtres, portes-fenêtres, volets isolants, porte d’entrée sur l’extérieur : '
      + 'l’entreprise ne détient pas de label ou de signe de qualité pour ces catégories de travaux.')],
    ['un sous-traitant labellisé pour UNE PARTIE seulement : les deux moitiés de sa phrase',
      s60.t.includes('Isolations de démonstration, SIRET 000 004 960 00019 : détient un label ou signe de qualité pour Isolation des '
        + 'combles perdus') && s60.t.includes('; ne détient pas de label ou de signe de qualité pour Fenêtres')],
    ['« Aucun dépôt »', !!s60.d.dechets && s60.t.includes('Aucun dépôt : rien ne quittera le chantier.')],
    ['« à la signature » non permis : le marqueur du rang 10', s60.t.includes(RANG_10)],
    ['un devis MIXTE : la phrase de l’urgence, celle du devis mixte, puis l’avis type', s60.t.includes(URGENCE)
      && s60.t.includes('Les informations ci-dessous valent pour les travaux qui ne sont pas marqués « réparation urgente ».')
      && s60.t.includes(AVIS)],
    ['le formulaire et la demande de commencer', !!s60.d.formulaire && !!s60.d.executionAnticipee]] : [['composé', false]]);
  const un = await pageDe('exempleUneLigne');
  juger('1 ligne', un ? [['à titre privé : l’avis type et le formulaire', un.t.includes(AVIS) && !!un.d.formulaire]] : [['composé', false]]);
  verifier('H.4 chaque exemple montre ce qu’il annonce (cahier §7) : « tout urgent », « bâtiment neuf », « 60 lignes », « 1 ligne »',
    montre.length === 0, montre.join(' | '));

  /* LES BOUTONS DE « MES DEVIS » (2c-2, cahier §7) : un bouton par exemple
     fabriqué, dans l'ordre écrit ici, chacun avec SON nom de l'écran — un
     exemple sans bouton ne s'essaierait jamais sur l'iPhone, et un bouton
     sans exemple finirait sur un refus. */
  /* 2c-3b-2 (cahier 2c-3b §4.8), EN LE DÉCIDANT : le septième, la page d'un
     devis VALIDÉ (« Exemple : devis validé »), sous les six autres — G.7 le
     fait tourner par la seconde porte. */
  const ORDRE_DES_EXEMPLES = ['exempleUneLigne', 'exempleCinqPostes', 'exempleSoixanteLignes', 'exempleToutUrgent', 'exempleBatimentNeuf',
    'exempleAvecUnLogo', 'exempleDevisValide'];
  /* 2c-3b-2, ALLÈGEMENT (11/12/2026), EN LE DÉCIDANT : la liste des boutons
     (`EXEMPLES_APERCU`) et leurs noms (`TEXTES_D_OPUS_DEV`) ont quitté
     `DevisScreen.js` (publié) pour `empreintes-apercu.js` (Opus Dev
     seulement). La liste est lue DANS LE CODE (sa forme) ET jouée (sa
     valeur) ; « Mes devis » la lit dans le `?` d'un ternaire sur `__DEV__`,
     et n'en garde aucune copie. */
  const sourceDev = sansCommentaires(lire('src/lib/empreintes-apercu.js'));
  const boutons = [...sourceDev.matchAll(/Object\.freeze\(\{ fonction: '(\w+)', libelle: TEXTES_D_OPUS_DEV\.(\w+) \}\)/g)]
    .map((x) => [x[1], x[2]]);
  const exportes = Object.keys(EX).filter((k) => k.startsWith('exemple')).sort();
  const devisSansCommentaires = sansCommentaires(ecranDevis);
  verifier('H.4 « Mes devis » a un bouton par exemple fabriqué, dans l’ordre, chacun avec son nom d’Opus Dev (sept depuis 2c-3b-2) — la '
    + 'liste dans `empreintes-apercu.js`, lue par « Mes devis » sous `__DEV__`, sans copie (2c-3b-2, allègement)',
  egal(boutons.map(([f]) => f), ORDRE_DES_EXEMPLES) && boutons.every(([f, l]) => f === l && typeof TEXTES_D_OPUS_DEV[l] === 'string')
    && egal(EXEMPLES_APERCU.map((x) => [x.fonction, x.libelle]), ORDRE_DES_EXEMPLES.map((f) => [f, TEXTES_D_OPUS_DEV[f]]))
    && Object.isFrozen(EXEMPLES_APERCU) && EXEMPLES_APERCU.every((x) => Object.isFrozen(x))
    && egal(exportes, [...ORDRE_DES_EXEMPLES].sort())
    && devisSansCommentaires.includes("{(__DEV__ ? require('../lib/empreintes-apercu').EXEMPLES_APERCU : []).map((x) => (")
    && devisSansCommentaires.includes("{__DEV__ ? require('../lib/empreintes-apercu').TEXTES_D_OPUS_DEV.exemplesTitre : ''}")
    && !/fonction: '/.test(devisSansCommentaires) && !/TEXTES_DE_L_ECRAN/.test(devisSansCommentaires),
  JSON.stringify({ boutons, exportes }));
});

section('G.7 L’exemple « devis validé » d’Opus Dev (2c-3b-2, cahier 2c-3b §4.8), joué : la seconde porte, ses étapes, SES phrases, aucun « APERÇU »');
await sousGarde('G.7', async () => {
  /* POURQUOI. Le septième exemple est la page d'un devis VALIDÉ : il passe
     par la SECONDE porte (`composerLeDevisValide` en mode exemple, le tampon
     validé), jamais par celle de l'aperçu, qui doit rester incapable de
     produire une page sans « APERÇU ». Ses phrases sont les SIENNES (DR-20) :
     le résumé LIT les marques que la page porte, la ligne pour VoiceOver dit
     « Exemple de devis validé », la phrase de l'exemple est celle du cahier,
     et l'étape de la marque ne dit pas « APERÇU ». La séance est JOUÉE ici
     (de faux outils, le vrai tampon validé), avec le VRAI composer et la
     VRAIE fabrique de l'exemple (`composerDeLExempleValide`,
     `fabriqueDeLExempleValide`), qui vivent dans `empreintes-apercu.js`
     depuis l'allègement de 2c-3b-2 et que `node` peut faire tourner — avant,
     ils vivaient dans les enveloppes (`devis-pdf.js`), que `node` n'ouvre
     pas, et ce contrôle jouait une copie (figée plus bas). */
  const EX = await import(pathToFileURL(path.resolve('src/data/apercu-exemples.js')).href);
  const P = await chargerPolices();
  const fautes = [];
  const dit = (ok, quoi) => { if (!ok) fautes.push(quoi); };
  const ESSAI = MARQUES_ESSAI.essai;
  const EXEMPLE = 'Exemple — données inventées';
  const composerValide = composerDeLExempleValide(P.POLICES_DEVIS);

  /* L'EXEMPLE LUI-MÊME : le bloc de « 5 postes » (neuf lignes), le statut
     d'essai, les versions de l'application, DEV-2026-0001, le 10/12/2026 ;
     la même page quel que soit le jour où on l'ouvre. */
  const a = await EX.exempleDevisValide(MAINTENANT);
  const b = await EX.exempleDevisValide(Date.UTC(2031, 5, 1, 3, 0));
  const cinq = await EX.exempleCinqPostes(MAINTENANT);
  const bloc = a && a.ok ? a.donnees.bloc : null;
  dit(!!bloc && bloc.devis_id === cinq.donnees.devisLu.devis.id && a.donnees.devis.id === bloc.devis_id && a.donnees.devis.numero === 'DEV-2026-0001'
    && a.donnees.logo === null && bloc.statut_document === 'essai' && bloc.composition === VERSIONS_DU_RENDU.composition
    && bloc.gabarit === VERSIONS_DU_RENDU.gabarit && bloc.instantane.version === VERSION_INSTANTANE && bloc.instantane.jour === '2026-12-10'
    && bloc.instantane.annee === 2026 && bloc.instantane.lignes.length === 9 && !Object.prototype.hasOwnProperty.call(a.donnees, 'faitsDeLaBase'),
  `le bloc : ${bloc ? JSON.stringify({ id: bloc.devis_id, jour: bloc.instantane.jour, lignes: bloc.instantane.lignes.length, statut: bloc.statut_document }) : 'refus'}`);
  const pages = {};
  for (const p of [null, ...PRESENTATIONS]) {
    const c = a && a.ok ? composerValide(a.donnees, MAINTENANT, { presentation: p }) : null;
    const d = b && b.ok ? composerValide(b.donnees, MAINTENANT, { presentation: p }) : null;
    const ok = !!c && c.ok && c.valide === true && c.presentation === (p || 'epure') && c.numeroAffiche === 'DEV-2026-0001'
      && egal(c.textes, { apercu: null, essai: ESSAI, exemple: EXEMPLE }) && !c.html.includes('APERÇU') && !c.html.includes('····')
      && c.html.includes('Date : 10/12/2026') && c.html.includes('<title>Devis DEV-2026-0001</title>') && !!d && d.ok && d.html === c.html
      && !!c.faits && c.faits.exemple === true;
    dit(ok, `la page en ${p} : ${c && c.ok ? `${c.presentation}, ${JSON.stringify(c.textes)}` : `refus ${c && c.raison}`}`);
    if (c && c.ok) pages[p || 'defaut'] = c.html;
  }
  dit(new Set([pages.epure, pages.classique, pages.compact]).size === 3 && pages.defaut === pages.epure,
    'les trois présentations rendent trois pages ; sans présentation demandée, « Épuré » (la fiche de l’exemple n’en enregistre aucune)');
  /* Les options de la seconde porte : une présentation demandée pour un
     VRAI devis validé LÈVE (un devis validé prend celle de son bloc) ; une
     présentation inconnue est refusée ; un mode hors liste LÈVE. */
  const leve = (f) => { try { f(); return false; } catch { return true; } };
  dit(leve(() => composerLeDevisValide(a.donnees, P.POLICES_DEVIS, { presentation: 'classique' }))
    && leve(() => composerLeDevisValide(a.donnees, P.POLICES_DEVIS, { mode: 'remis' }))
    && composerLeDevisValide(a.donnees, P.POLICES_DEVIS, { mode: 'exemple', presentation: 'futuriste' }).raison === 'presentation_inconnue'
    && composerLeDevisValide(a.donnees, P.POLICES_DEVIS).ok === true
    && egal(composerLeDevisValide(a.donnees, P.POLICES_DEVIS).textes, { apercu: null, essai: ESSAI, exemple: null }),
  'les options : une présentation pour un vrai devis validé lève, une inconnue est refusée, un mode hors liste lève ; sans options, la marque d’exemple n’y est pas (mode « apercu »)');
  /* L'aperçu, lui, ne compose pas un bloc : sa porte n'a pas de chemin vers
     la page validée. */
  dit(leve(() => composerLApercu(a.donnees, MAINTENANT, P.POLICES_DEVIS)) || composerLApercu(a.donnees, MAINTENANT, P.POLICES_DEVIS).ok !== true,
    'composerLApercu ne compose pas le bloc d’un devis validé');

  /* LA SÉANCE, JOUÉE : la fabrique de l'exemple (`fabriquerLeDevisValide`
     provisoire), ses étapes, l'état prêt, SES phrases, et un successeur. */
  const horloge = creerHorloge();
  const f = creerOutils({ horloge });
  const fab = creerFabrique(f.outils);
  const fabriqueExemple = fabriqueDeLExempleValide(fab);
  const s = creerSeanceEssai({ horloge, outils: f, fabrique: fabriqueExemple, lire: () => a, composer: composerValide });
  await s.seance.demarrer();
  const e = s.seance.lire();
  const n = e.pages;
  dit(egal(s.journal.etats, ['enregistrement', 'lecture', 'mise_en_page', 'marque_valide', 'pret']), `les étapes : ${JSON.stringify(s.journal.etats)}`);
  dit(e.etape === 'pret' && e.valide === true && egal(e.marques, [ESSAI, EXEMPLE]) && e.presentation === 'epure' && !!e.faits && e.faits.exemple === true
    && typeof e.uri === 'string' && e.uri.startsWith(`${DOSSIER_APERCU}/`) && s.f.fichiers.has(e.uri)
    && ![...s.f.fichiers.keys()].some((k) => k.endsWith('.json')), `l’état prêt : ${JSON.stringify({ ...e, polices: undefined, metadonnees: undefined })}`);
  /* Le fichier fabriqué porte la page TAMPONNÉE par le tampon validé : le
     même tampon que `tamponnerValide` sur le brut, avec les marques de la
     page et le numéro écrit. */
  const attendu = await tamponnerValide(PDFLib, TEMOIN, { textes: { apercu: null, essai: ESSAI, exemple: EXEMPLE }, numeroAffiche: 'DEV-2026-0001', a4: A4 });
  /* Les OCTETS, et plus seulement la longueur (relecture de 2c-3b-2,
     CTL-5) : un autre rang de même longueur (« 0002 ») ou une autre date au
     même format passaient. Le tampon est déterministe : le même brut, les
     mêmes textes et le même numéro rendent le même fichier. */
  dit(s.f.fichiers.has(e.uri) && Buffer.from(s.f.fichiers.get(e.uri)).equals(Buffer.from(attendu.octets)),
    'le fichier fabriqué est le brut marqué par le tampon validé (les mêmes OCTETS que `tamponnerValide`, marques et numéro de la page)');
  const phrases = phrasesDeLApercu({ faits: e.faits, pret: true, presentation: e.presentation, valide: e.valide === true });
  dit(phrases.includes(TEXTES_DE_L_ECRAN.exempleValide) && !phrases.includes(TEXTES_DE_L_ECRAN.exemple)
    && !phrases.includes(TEXTES_DE_L_ECRAN.numeroEtDate), `les phrases : ${JSON.stringify(phrases)}`);
  dit(resumeDuDocumentValide(n, e.marques) === `${n} pages · « ${ESSAI} » et « ${EXEMPLE} » sur chaque page`
    && ligneAvantLExempleValide(n) === `Exemple de devis validé, ${n} pages`,
  `le résumé et la ligne : ${resumeDuDocumentValide(n, e.marques)} / ${ligneAvantLExempleValide(n)}`);
  const neuve = s.seance.dansLaPresentation('classique');
  if (neuve) {
    const etats = [];
    neuve.abonner(() => { const x = neuve.lire().etape; if (etats[etats.length - 1] !== x) etats.push(x); });
    await neuve.demarrer();
    dit(egal(etats, ['presentation', 'mise_en_page', 'marque_valide', 'pret']) && neuve.lire().presentation === 'classique'
      && neuve.lire().valide === true && s.journal.lectures === 1, `le successeur : ${JSON.stringify(etats)}, ${neuve.lire().presentation}`);
    neuve.arreter();
  } else dit(false, 'dansLaPresentation(« classique ») rend une séance neuve');
  /* Un aperçu, lui, garde son étape « Marque « APERÇU » » et n'a ni `valide`
     ni `marques` dans son état. */
  const ap = creerSeanceEssai();
  await ap.seance.demarrer();
  dit(egal(ap.journal.etats, ['enregistrement', 'lecture', 'mise_en_page', 'marque', 'pret'])
    && !Object.prototype.hasOwnProperty.call(ap.seance.lire(), 'valide') && !Object.prototype.hasOwnProperty.call(ap.seance.lire(), 'marques'),
  `un aperçu : ${JSON.stringify(ap.journal.etats)}`);
  ap.seance.arreter();
  verifier('G.7 l’exemple « devis validé » : le bloc de « 5 postes », DEV-2026-0001, le 10/12/2026, la même page à toute date, dans les trois '
    + 'présentations, sans « APERÇU » ; la séance jouée — l’étape « Numéro du devis sur chaque page… », le fichier du tampon validé avec les '
    + 'aperçus et sans fichier voisin, SES phrases (le résumé qui LIT les marques, « Exemple de devis validé », la phrase du cahier) ; un '
    + 'successeur ; un aperçu inchangé', fautes.length === 0, fautes.slice(0, 4).join(' | '));

  /* LES FONCTIONS DE L'ÉCRAN, jouées en toutes lettres. */
  const JEU_V = [
    [resumeDuDocumentValide(1, [ESSAI]), `1 page · « ${ESSAI} » sur chaque page`],
    [resumeDuDocumentValide(3, []), '3 pages'], [resumeDuDocumentValide(2, null), '2 pages'],
    [resumeDuDocumentValide(4, [ESSAI, EXEMPLE]), `4 pages · « ${ESSAI} » et « ${EXEMPLE} » sur chaque page`],
    [ligneAvantLExempleValide(1), 'Exemple de devis validé, 1 page'],
    [JSON.stringify(marquesDeLaPage({ apercu: null, essai: ESSAI, exemple: EXEMPLE })), JSON.stringify([ESSAI, EXEMPLE])],
    [JSON.stringify(marquesDeLaPage({ apercu: 'A', essai: null, exemple: '' })), JSON.stringify(['A'])],
    [JSON.stringify(marquesDeLaPage(null)), '[]'],
  ];
  const fauxV = JEU_V.filter(([x, y]) => x !== y).map(([x, y]) => `${x} ≠ ${y}`);
  verifier(`G.7 le résumé d’une page validée, la ligne pour VoiceOver et les marques lues, joués (${JEU_V.length} cas, en toutes lettres)`,
    fauxV.length === 0, fauxV.join(' | '));

  /* LES BRANCHEMENTS, lus dans le code : l'écran prend le résumé et la
     ligne de la page validée quand l'état l'est ; l'ouverture d'un exemple
     choisit la seconde porte pour CET exemple seulement ; les deux
     enveloppes figées ENTIÈRES ; aucun bouton « Valider et numéroter ». */
  const corpsAp = sansCommentaires(lire('src/components/ApercuDevis.js'));
  const opusEx = constanteDe(lire('src/OpusApp.js'), 'ouvrirExemple') || '';
  /* 2c-3b-2, ALLÈGEMENT (11/12/2026), EN LE DÉCIDANT : le composer et la
     fabrique de l'exemple ont quitté les deux enveloppes (publiées) pour
     `empreintes-apercu.js` (Opus Dev seulement) ; ils reçoivent les polices
     et la fabrique de l'application en paramètre (`ouvrirExemple`). Figés
     ENTIERS là ; ABSENTS des enveloppes, qui exportent `policesDuDevis`. */
  const ENVELOPPE_EXEMPLE = reduit([
    'export function composerDeLExempleValide(polices) {',
    '  return (donnees, maintenant, options) => {',
    '    const presentation = options && typeof options === \'object\' ? options.presentation ?? null : null;',
    '    return composerLeDevisValide(donnees, polices, { mode: \'exemple\', presentation });',
    '  };',
    '}',
  ].join('\n'));
  const FABRIQUE_EXEMPLE = reduit([
    'export function fabriqueDeLExempleValide(f) {',
    '  return { ...f, fabriquer: (o) => f.fabriquerLeDevisValide({ ...o, provisoire: true }) };',
    '}',
  ].join('\n'));
  const telephone = reduit(sansCommentaires(lire('src/lib/devis-pdf.js')));
  const web = reduit(sansCommentaires(lire('src/lib/devis-pdf.web.js')));
  const outilsDevSource = reduit(sansCommentaires(lire('src/lib/empreintes-apercu.js')));
  const fichiersSrc = spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'App.js', 'src'], { encoding: 'utf8' })
    .stdout.split('\n').filter((x) => /\.(js|jsx|ts|tsx)$/.test(x) && existsSync(x));
  /* Aucun BOUTON : les écrans (`src/screens`, `src/components`, `OpusApp.js`,
     `App.js`) ne nomment pas « Valider et numéroter » — les phrases de refus
     d'`erreurs.js` (2c-3b-0) le nomment, et ce n'est pas un bouton. */
  const valider = fichiersSrc.filter((x) => /^(src\/(screens|components)\/|src\/OpusApp\.js$|App\.js$)/.test(x))
    .filter((x) => /Valider et numéroter/.test(sansCommentaires(lire(x))));
  /* 2c-3b-4b (étape D, plan v2 §D.1, ligne D du §11), CHANGÉ EN LE DISANT :
     le bouton EXISTE désormais — UN seul, dans le corps de l'aperçu
     (`ApercuDevis.js`), ses mots tirés de `TEXTES_DE_LA_VALIDATION`
     (`TV.valider`) : jamais écrits à la main dans un écran, jamais un
     second bouton ailleurs. */
  const portesDuBouton = fichiersSrc.filter((x) => /^(src\/(screens|components)\/|src\/OpusApp\.js$|App\.js$)/.test(x))
    .flatMap((x) => (sansCommentaires(lire(x)).match(/\b(?:TV|TX|TEXTES_DE_LA_VALIDATION)\.valider\b/g) || []).map(() => x));
  const corpsApercuG7 = sansCommentaires(lire('src/components/ApercuDevis.js'));
  verifier('G.7 les branchements : l’écran prend le résumé et la ligne d’une page validée quand l’état l’est (`etat.valide`) ; '
    + '`ouvrirExemple` prend la seconde porte pour « exempleDevisValide » seulement ; `composerDeLExempleValide` et '
    + '`fabriqueDeLExempleValide` figées ENTIÈRES dans `empreintes-apercu.js`, absentes des deux enveloppes (2c-3b-2, allègement) ; '
    + 'le bouton « Valider et numéroter » (4b) : UN seul, dans `ApercuDevis.js`, par `TV.valider` — jamais écrit à la main dans un écran',
  corpsAp.includes("const resumeDeLEtat = (etat) => (etat.valide === true ? resumeDuDocumentValide(etat.pages, etat.marques) : resumeDuDocument(etat.pages));")
    && reduit(corpsAp).includes(reduit(['const ligneAvantDeLEtat = (etat) => (etat.valide === true',
      "  ? (__DEV__ ? require('../lib/empreintes-apercu').ligneAvantLExempleValide(etat.pages) : ligneAvantLeDocument(etat.pages))",
      '  : ligneAvantLeDocument(etat.pages));'].join('\n')))
    && corpsAp.includes('{resumeDeLEtat(etat)}') && corpsAp.includes('{ligneAvantDeLEtat(etat)}')
    && !/resumeDuDocument\(etat\.pages\)\}|ligneAvantLeDocument\(etat\.pages\)\}/.test(corpsAp)
    && opusEx.includes("const valide = fonction === 'exempleDevisValide';")
    && opusEx.includes("const outilsDev = __DEV__ ? require('./lib/empreintes-apercu') : null;")
    && opusEx.includes('composer: valide ? outilsDev.composerDeLExempleValide(policesDuDevis()) : composerPourLApercu,')
    && opusEx.includes('fabrique: valide ? outilsDev.fabriqueDeLExempleValide(fabriqueDuTelephone()) : fabriqueDuTelephone(),')
    && outilsDevSource.includes(ENVELOPPE_EXEMPLE) && outilsDevSource.includes(FABRIQUE_EXEMPLE)
    && ![telephone, web].some((x) => /ExempleValide|mode: 'exemple'/.test(x))
    && telephone.includes('export function policesDuDevis() {') && web.includes('export function policesDuDevis() {')
    && valider.length === 0
    && egal(portesDuBouton, ['src/components/ApercuDevis.js'])
    && /const TV = TEXTES_DE_LA_VALIDATION;/.test(corpsApercuG7)
    && (corpsApercuG7.match(/<BtnMain label=\{TV\.valider\} onPress=\{ouvrirConfirmation\}/g) || []).length === 1,
  `${valider.join(', ')} | portes : ${portesDuBouton.join(', ')}`);
});

/* ================================================================== */
/*  2c-3b-4b, ÉTAPE F (plan v2 §F.3) — LA ZONE DE VALIDATION DE         */
/*  L'APERÇU (G.8 a–i), « Détails » et la zone (H.2), et la forme       */
/*  ENTIÈRE de ce que l'état ajoute (H.6 b). Les écrans lus dans          */
/*  l'ARBRE, imprimés SANS leurs commentaires : ce qui compte, c'est la   */
/*  forme exacte des gardes, pas leur présence quelque part.              */
/* ================================================================== */
section('G.8 La zone « Valider et numéroter » de l’aperçu (plan v2 §D.1) : les déclarations, une porte, la feuille, les trois gardes telles quelles, les montages');
await sousGarde('G.8', async () => {
  const f = 'src/components/ApercuDevis.js';
  const sf = arbreDe(f);
  const imprimeur = ts.createPrinter({ removeComments: true });
  const imp = (n) => imprimeur.printNode(ts.EmitHint.Unspecified, n, sf).replace(/\s+/g, ' ').trim();
  const corps = noeudsDe(sf, (n) => ts.isFunctionDeclaration(n) && n.name && n.name.text === 'ApercuDevis')[0];
  const instr = corps ? corps.body.statements.map(imp) : [];
  const decl = (nom) => instr.find((x) => x.startsWith(`const ${nom} = `)) || null;
  /* (a) LES DÉCLARATIONS, en toutes lettres. */
  const imports = sf.statements.filter(ts.isImportDeclaration).map(imp);
  const DECLARATIONS = {
    decision: 'const decision = peutValider(etat, plateforme);',
    enChaine: "const enChaine = typeof etapeDeLaChaine === 'string' && etapeDeLaChaine !== '';",
    /* (d) LES TROIS GARDES DE §D.1, TELLES QUELLES. */
    boutonValider: "const boutonValider = !enChaine && !(issue && issue.genre === 'refus') && decision.visible === true && decision.suite === 'valider';",
    boutonRefaire: "const boutonRefaire = !enChaine && (decision.suite === 'refaire' || (issue && issue.genre === 'refus' && issue.suite === 'refaire'));",
    phraseNonValide: "const phraseNonValide = !enChaine && issue && issue.genre === 'refus' && issue.suite === 'revenir';",
    premiereLigne: "const premiereLigne = enChaine ? null : (issue && issue.genre === 'refus' && issue.phrase ? issue.phrase : (decision.suite === 'refaire' ? decision.phrase : null));",
    phraseAAnnoncer: "const phraseAAnnoncer = !enChaine && decision.suite === 'refaire' ? decision.phrase : null;",
  };
  const faussesDecl = Object.entries(DECLARATIONS).filter(([nom, t]) => decl(nom) !== t).map(([nom]) => `${nom} : ${decl(nom)}`);
  verifier('G.8 a les déclarations de la zone, en toutes lettres (la décision lue UNE fois par rendu, l’étape de la chaîne) ; d les TROIS GARDES '
    + 'de §D.1 telles quelles — « Valider et numéroter » ni pendant la chaîne ni après un REFUS de la base (B1 : après OP029, la carte ne remet '
    + 'pas le bouton), « Refaire l’aperçu » pour une règle ou un refus qui le propose, « n’a pas été validé » pour un refus définitif',
  faussesDecl.length === 0 && imports.includes("import { peutValider, confirmationDeLaValidation, texteDeLEtape } from '../lib/validation-devis';")
    && sf.statements.map(imp).includes('const TV = TEXTES_DE_LA_VALIDATION;'),
  faussesDecl.join(' | '));
  /* (b) UNE porte, dans le corps, au premier niveau (jamais dans un rappel). */
  const appelsDecision = noeudsDe(sf, (n) => estAppelDe(n, 'peutValider'));
  const appelsConf = noeudsDe(sf, (n) => estAppelDe(n, 'confirmationDeLaValidation'));
  verifier('G.8 b `peutValider` appelée UNE fois dans `ApercuDevis.js`, au premier niveau du corps (une fois par rendu) ; '
    + '`confirmationDeLaValidation` UNE fois, à l’ouverture de la feuille, sur `seance.pourValider()` lu À L’INSTANT',
  appelsDecision.length === 1 && appelsDecision[0].parent && appelsDecision[0].parent.parent
    && imp(appelsDecision[0].parent.parent.parent) === DECLARATIONS.decision && appelsDecision[0].parent.parent.parent.parent === corps.body
    && appelsConf.length === 1
    && imp(appelsConf[0]) === 'confirmationDeLaValidation(seance.pourValider())', `${appelsDecision.length} / ${appelsConf.length}`);
  /* (c) LA FEUILLE : ouverte une fois, ses textes, `confirmer` AVANT
     `annuler`, et la décision LUE À L'APPUI passée telle quelle. */
  const OUVRIR = 'const ouvrirConfirmation = () => { if (ouverteRef.current || enChaine || !onValider) return; const c = '
    + 'confirmationDeLaValidation(seance.pourValider()); if (!c) return; ouverteRef.current = true; setConfirmation(c); };';
  const CONFIRMER = "const confirmer = () => { fermerConfirmation(); setVue((v) => (v === 'presentation' ? null : v)); if (onValider) onValider(decision); };";
  const feuilles = noeudsDe(sf, (n) => ts.isJsxElement(n) && n.openingElement.tagName.getText(sf) === 'FeuilleBas');
  const feuille = feuilles.length === 1 ? imp(feuilles[0]) : '';
  const iConf = feuille.indexOf('<BtnMain block label={confirmation.confirmer} onPress={confirmer}/>');
  const iAnn = feuille.indexOf('<BtnOutline label={confirmation.annuler} onPress={fermerConfirmation}/>');
  verifier('G.8 c la feuille de confirmation : ouverte UNE fois (une référence, refusée pendant la chaîne), son titre, son corps, la ligne de '
    + 'l’essai, puis « Valider et numéroter » AVANT « Annuler » ; confirmer ferme la feuille, replie le choix de la présentation (N21) et '
    + 'passe la DÉCISION lue à l’appui, jamais recalculée (M-2)',
  decl('ouvrirConfirmation') === OUVRIR && decl('confirmer') === CONFIRMER && feuilles.length === 1
    && feuille.startsWith('<FeuilleBas titre={confirmation.titre} onFermer={fermerConfirmation}>')
    && feuille.includes('<Text style={s.phraseListe}>{confirmation.corps}</Text>')
    && feuille.includes('{!!confirmation.essai && <Text style={s.phraseListe}>{confirmation.essai}</Text>}')
    && iConf > 0 && iAnn > iConf, `${decl('ouvrirConfirmation')} | ${feuille.slice(0, 200)}`);
  /* (e) JAMAIS « Réessayer » sur un refus définitif : la zone n'a QUE ses
     cinq branches, en toutes lettres, et « Réessayer » ne vit que dans le
     refus de la SÉANCE (l'aperçu qui n'a pas pu se faire). */
  const zones = noeudsDe(sf, (n) => ts.isJsxExpression(n) && n.expression && ts.isConditionalExpression(n.expression)
    && imp(n.expression.condition) === 'enChaine');
  const ZONE = '{enChaine ? (<View style={s.zone} accessibilityLiveRegion="polite"> <View style={s.zoneEnfant}> <Text style={s.zonePhrase} '
    + 'numberOfLines={2}>{texteDeLEtape(etapeDeLaChaine)}</Text> </View> </View>) : boutonValider ? (<View style={s.zone}> <BtnMain '
    + 'label={TV.valider} onPress={ouvrirConfirmation} style={s.zoneBouton}/> </View>) : boutonRefaire ? (<View style={s.zone}> <BtnMain '
    + 'label={TV.refaireLApercu} onPress={() => { if (onRefaire) onRefaire(); }} style={s.zoneBouton}/> </View>) : phraseNonValide ? (<View '
    + 'style={s.zone}> <View style={s.zoneEnfant}> <Text style={s.zonePhrase} numberOfLines={2}>{TV.nonValide}</Text> </View> </View>) : '
    + 'decision.phrase ? (<View style={s.zone}> <View style={s.zoneEnfant}> <Text style={s.zonePhrase} numberOfLines={2}>{decision.phrase}'
    + '</Text> </View> </View>) : null}';
  const reessayer = noeudsDe(sf, (n) => ts.isPropertyAccessExpression(n) && imp(n) === 'BOUTONS.reessayer');
  const dansLeRefus = reessayer.every((n) => {
    for (let p = n.parent; p; p = p.parent) if (ts.isIfStatement(p) && imp(p.expression) === "etat.etape === 'refus'") return true;
    return false;
  });
  verifier('G.8 e la zone, ENTIÈRE (piste B) : l’étape de la chaîne, ou « Valider et numéroter », ou « Refaire l’aperçu », ou « n’a pas été '
    + 'validé », ou la phrase de la règle — jamais « Réessayer » : il ne vit que dans le refus de la SÉANCE (un refus définitif de la base '
    + 'n’a pas de bouton qui rejouerait la même réponse) ; i « Refaire l’aperçu » ne fait qu’appeler la saisie',
  zones.length === 1 && imp(zones[0]) === ZONE && reessayer.length === 1 && dansLeRefus
    && noeudsDe(sf, (n) => estAppelDe(n, 'onRefaire')).length === 1, zones.length ? imp(zones[0]).slice(0, 300) : 'zone introuvable');
  /* (f) le bouton n'existe que dans la présentation ENREGISTRÉE (Q4) :
     joué sur la vraie décision. */
  const etatF = {
    etape: 'pret', exemple: false, valide: false, faits: { exemple: false }, devis: { id: 'D', statut: 'brouillon' },
    validation: { empreinte: '0123456789abcdef0123456789abcdef', rendus: [{ instantane: VERSION_INSTANTANE, composition: VERSION_COMPOSITION, gabarit: VERSION_GABARIT }], statut: 'essai' },
    motifs: [], presentation: 'epure', presentationEnregistree: 'classique', presentationInconnue: false, logoEntier: 'aucun', crochets: 0,
    instantane: { jour: '2026-06-15', annee: 2026, devis: { validite_jours: 30 }, emetteur: { presentation_devis: 'classique' } },
  };
  const VD = await import('../src/lib/validation-devis.js');
  const ailleurs = VD.peutValider(etatF, 'ios');
  const enregistree = VD.peutValider({ ...etatF, presentation: 'classique' }, 'ios');
  verifier('G.8 f le bouton n’existe que dans la présentation ENREGISTRÉE (décision Q4) : « Épuré » montrée, « Classique » enregistrée → '
    + '« Pour valider, revenez à « Classique »… » ; « Classique » montrée → le bouton',
  ailleurs.visible === false && ailleurs.phrase === 'Pour valider, revenez à « Classique », la présentation de vos devis.'
    && enregistree.visible === true && enregistree.suite === 'valider', JSON.stringify([ailleurs, enregistree]));
  /* (g) PENDANT LA CHAÎNE, ni « Présentation » ni ses choix (N21). */
  const presentationCible = noeudsDe(sf, (n) => ts.isJsxExpression(n) && n.expression && ts.isBinaryExpression(n.expression)
    && /onChoisirPresentation/.test(imp(n.expression)) && /enChaine/.test(imp(n.expression)));
  verifier('G.8 g pendant la chaîne, la cible « Présentation » n’est PAS rendue (`!!nom && !!onChoisirPresentation && !enChaine`) et le '
    + 'choix déjà ouvert se replie au geste (N21)',
  presentationCible.length === 1 && imp(presentationCible[0].expression).startsWith('!!nom && !!onChoisirPresentation && !enChaine && (')
    && CONFIRMER.includes("setVue((v) => (v === 'presentation' ? null : v));"), presentationCible.map((x) => imp(x).slice(0, 80)).join(' | '));
  /* (h) LES TROIS MONTAGES : la carte transmet (G.6) ; la saisie branche
     les deux gestes et l'issue de SA lecture ; l'exemple d'Opus Dev n'a
     AUCUNE zone (ni geste, ni issue, ni plateforme). */
  const attrs = (fichier, balise) => {
    const a = arbreDe(fichier);
    return noeudsDe(a, (n) => (ts.isJsxSelfClosingElement(n) || ts.isJsxOpeningElement(n)) && n.tagName.getText(a) === balise)
      .map((el) => el.attributes.properties.map((p) => p.name.getText(a)).join(','));
  };
  const saisie = attrs('src/screens/SaisieDevisScreen.js', 'CarteApercu');
  const exemple = attrs('src/OpusApp.js', 'ApercuDevis');
  verifier('G.8 h les trois montages : la saisie monte la carte avec `onValider={validerLeDevis}`, `onRefaire={refaireLApercu}`, l’issue et '
    + 'l’étape ; l’exemple d’Opus Dev monte le corps SANS geste, sans issue ni plateforme (aucune zone) ; la carte transmet (G.6)',
  JSON.stringify(saisie) === JSON.stringify(['key,seance,onFermer,onChoisirPresentation,issue,etapeDeLaChaine,onValider,onRefaire'])
    && JSON.stringify(exemple) === JSON.stringify(['key,seance,onRevenir,onChoisirPresentation'])
    && /onValider=\{validerLeDevis\}/.test(lire('src/screens/SaisieDevisScreen.js'))
    && /onRefaire=\{refaireLApercu\}/.test(lire('src/screens/SaisieDevisScreen.js')), JSON.stringify({ saisie, exemple }));
});

section('H.2 bis (2c-3b-4b) « Détails de la fabrication » en DERNIÈRE ligne du dépliant ; la zone et son bouton (piste B)');
await sousGarde('H.2', async () => {
  const f = 'src/components/ApercuDevis.js';
  const sf = arbreDe(f);
  const imprimeur = ts.createPrinter({ removeComments: true });
  const imp = (n) => imprimeur.printNode(ts.EmitHint.Unspecified, n, sf).replace(/\s+/g, ' ').trim();
  const depliants = noeudsDe(sf, (n) => ts.isBinaryExpression(n) && imp(n.left) === "vue === 'ce_qu_il_montre'"
    && n.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken);
  const liste = depliants.length === 1 ? noeudsDe(depliants[0], (n) => ts.isJsxElement(n) && n.openingElement.tagName.getText(sf) === 'ScrollView')[0] : null;
  /* Les enfants RENDUS : ni les blancs, ni un commentaire JSX (une expression vide). */
  const enfants = liste ? liste.children.filter((c) => (ts.isJsxText(c) ? !!c.getText(sf).trim() : !(ts.isJsxExpression(c) && !c.expression))) : [];
  const dernier = enfants.length ? imp(enfants[enfants.length - 1]) : '';
  verifier('H.2 bis « Détails de la fabrication » est la DERNIÈRE ligne du dépliant « Ce que montre cet aperçu », en `__DEV__` seulement '
    + '(piste B, décision 7 : plus une rangée sous le document) — après la première ligne et les phrases',
  enfants.length === 3 && imp(enfants[0]) === '{!!premiereLigne && <Text style={s.phrasePremiere}>{premiereLigne}</Text>}'
    && dernier.startsWith('{__DEV__ && (<View style={s.dev}> <Pressable onPress={ouvrirDetails}')
    && noeudsDe(sf, (n) => ts.isJsxAttribute(n) && imp(n) === 'onPress={ouvrirDetails}').length === 1, dernier.slice(0, 160));
  const styles = noeudsDe(sf, (n) => ts.isPropertyAssignment(n) && ['zone', 'zoneBouton', 'zoneEnfant', 'zonePhrase'].includes(n.name.getText(sf))
    && ts.isObjectLiteralExpression(n.initializer)).map(imp);
  verifier('H.2 bis la zone, en toutes lettres (piste B) : un filet d’un point puis UN enfant de 44 points (`minHeight: TOUCHE`), le bouton '
    + 'flottant sans marge, la phrase sur deux lignes au plus',
  JSON.stringify(styles) === JSON.stringify([
    'zone: { borderTopWidth: 1, borderTopColor: C.line, paddingHorizontal: S.lg, backgroundColor: C.surface }',
    "zoneBouton: { alignSelf: 'stretch', marginTop: 0 }",
    "zoneEnfant: { minHeight: TOUCHE, justifyContent: 'center', alignItems: 'center', paddingVertical: S.xs }",
    "zonePhrase: { fontFamily: F.inter, fontSize: T.petit, color: C.ink, lineHeight: interligne(T.petit), textAlign: 'center', }",
  ]), JSON.stringify(styles));
});

section('H.6 b (2c-3b-4b, plan v2 §B.1) La forme ENTIÈRE de ce que l’état ajoute pour valider, jouée sur une séance');
await sousGarde('H.6', async () => {
  const EMPV = '0123456789abcdef0123456789abcdef';
  const AJOUTS = ['validation', 'motifs', 'instantane', 'devis', 'logoEntier', 'crochets'];
  const base = donneesDe(CAS_A[0]);
  const avecValidation = {
    ...base,
    validation: { empreinte: EMPV, rendus: [{ instantane: 3, composition: 5, gabarit: 6 }], autre: 'jamais recopié' },
    statut: 'essai',
    motifs: [{ cle: 'devis_client' }],
    faitsDeLaBase: { jour: '2026-06-15', annee: 2026, devis: { id: 'D-1', validite_jours: 30, objet: 'jamais recopié' },
      emetteur: { presentation_devis: 'classique', raison_sociale: 'jamais recopié' }, client: { nom: 'jamais recopié' } },
    devis: { statut: 'brouillon', objet: 'jamais recopié' },
  };
  const composerAvecCrochets = (d, m, o) => ({ ...composerEssai(d, m, o), crochets: 2, faits: { logoEntier: 'entier' } });
  const sans = creerSeanceEssai({ lire: () => ({ ok: true, donnees: base }), composer: composerAvecCrochets });
  await sans.seance.demarrer();
  const donneesLues = avecValidation;
  const avec = creerSeanceEssai({ lire: () => ({ ok: true, donnees: donneesLues }), composer: composerAvecCrochets });
  await avec.seance.demarrer();
  const eSans = sans.seance.lire();
  const eAvec = avec.seance.lire();
  const ajoutees = Object.keys(eAvec).filter((k) => !(k in eSans));
  const v = avec.seance.pourValider();
  verifier('H.6 b l’état prêt d’un vrai devis ajoute EXACTEMENT six clés (`validation`, `motifs`, `instantane`, `devis`, `logoEntier`, '
    + '`crochets`), et un aperçu sans validation n’en a AUCUNE — une clé en plus ou en moins rougit',
  eAvec.etape === 'pret' && eSans.etape === 'pret' && egal(ajoutees.sort(), [...AJOUTS].sort()) && AJOUTS.every((k) => !(k in eSans)),
  JSON.stringify(ajoutees));
  verifier('H.6 b leur forme ENTIÈRE : `validation` {empreinte, rendus, statut} (le statut de la base) ; `instantane` {jour, annee, '
    + 'devis {validite_jours}, emetteur {presentation_devis}} — rien d’autre de l’instantané ; `devis` {id, statut} ; gelée partout',
  egal(eAvec.validation, { empreinte: EMPV, rendus: [{ instantane: 3, composition: 5, gabarit: 6 }], statut: 'essai' })
    && egal(eAvec.instantane, { jour: '2026-06-15', annee: 2026, devis: { validite_jours: 30 }, emetteur: { presentation_devis: 'classique' } })
    && egal(eAvec.devis, { id: 'D-1', statut: 'brouillon' }) && egal(eAvec.motifs, [{ cle: 'devis_client' }])
    && eAvec.logoEntier === 'entier' && eAvec.crochets === 2
    && [eAvec.validation, eAvec.validation.rendus, eAvec.instantane, eAvec.instantane.devis, eAvec.instantane.emetteur, eAvec.devis, eAvec.motifs]
      .every(Object.isFrozen)
    /* une COPIE gelée, jamais la liste lue elle-même (banc de l'étape F) */
    && eAvec.validation.rendus !== avecValidation.validation.rendus && eAvec.motifs !== avecValidation.motifs
    && !JSON.stringify(eAvec).includes('jamais recopié'),
  JSON.stringify({ validation: eAvec.validation, instantane: eAvec.instantane, devis: eAvec.devis }));
  /* LE STATUT QUE LA BASE N'A PAS DIT (banc de l'étape F) : absent, ou qui
     n'est pas un texte → `null`, jamais un statut posé à sa place — sinon
     la règle 4 de `peutValider` (le statut d'Opus connu) passerait sur une
     lecture qui ne l'a pas rendu. */
  const statutsLus = [];
  for (const st of [undefined, null, 3, { valeur: 'essai' }]) {
    const d = { ...avecValidation };
    if (st === undefined) delete d.statut; else d.statut = st;
    /* La composition, elle, refuse une page sans statut connu (la marque
       d'essai en dépend) : on la compose ici avec « essai », pour juger la
       SEULE extraction de ce que la validation lit (`pourLaValidation`). */
    const x = creerSeanceEssai({ lire: () => ({ ok: true, donnees: d }),
      composer: (dd, m, o) => composerAvecCrochets({ ...dd, statut: 'essai' }, m, o) });
    await x.seance.demarrer();
    const ex = x.seance.lire();
    statutsLus.push(ex.etape === 'pret' && ex.validation ? ex.validation.statut : `pas prêt (${ex.etape})`);
    x.seance.arreter();
  }
  verifier('H.6 b le statut que la base n’a pas rendu (absent, `null`, un nombre, un objet) reste `null` dans `validation` — jamais un statut '
    + 'posé à sa place (la règle 4 de `peutValider` le refuse alors) ; la composition, elle, refuse déjà une page sans statut',
  statutsLus.length === 4 && statutsLus.every((x) => x === null), JSON.stringify(statutsLus));
  /* `pourValider()` : l'état de l'instant, gelé, et le JETON de sa lecture
     — l'objet des données gardées ; un successeur de la présentation a le
     MÊME ; une séance neuve en a un autre. */
  const succ = avec.seance.dansLaPresentation('compact');
  const neuve = creerSeanceEssai({ lire: () => ({ ok: true, donnees: { ...donneesLues } }), composer: composerAvecCrochets });
  await neuve.seance.demarrer();
  verifier('H.6 b `pourValider()` rend l’état de l’instant, gelé, et `jetonDeLecture` — l’objet des données LUES (une identité) ; un '
    + 'successeur de `dansLaPresentation` a le MÊME jeton, une séance neuve un autre (M-1)',
  Object.isFrozen(v) && v.jetonDeLecture === donneesLues && egal(Object.keys(v).filter((k) => k !== 'jetonDeLecture').sort(), Object.keys(eAvec).sort())
    && !!succ && succ.pourValider().jetonDeLecture === donneesLues && neuve.seance.pourValider().jetonDeLecture !== donneesLues
    && neuve.seance.pourValider().jetonDeLecture !== null, '');
  sans.seance.arreter(); avec.seance.arreter(); neuve.seance.arreter(); if (succ) succ.arreter();
});

section('H.5 Les Détails de la fabrication : rien du document');
await sousGarde('H.5', async () => {
  const temoin = cas('détails témoin', { client: { ...CLIENT_BRUT, nom: 'NOM-TÉMOIN', adresse: '99 rue TÉMOIN' } });
  const s = creerSeanceEssai({ cas: temoin });
  await s.seance.demarrer();
  const e = s.seance.lire();
  const html = composerEssai(donneesDe(temoin), MAINTENANT).html;
  const lignes = detailsDeFabrication({ etat: e, plateforme: { version: '26.1' }, afficheur: { vue: e.uri, refusees: ['about:blank'] },
    empreintes: { html: empreinteFnv1a(html) } });
  const texte = lignes.join('\n');
  verifier('H.5 la page contient bien « NOM-TÉMOIN » et « 99 rue TÉMOIN » — et les Détails, NI l’un NI l’autre', html.includes('NOM-TÉMOIN')
    && html.includes('99 rue TÉMOIN') && !texte.includes('TÉMOIN') && !texte.includes('NOM-'), texte);
  const attendues = ['Version d’iOS : 26.1', 'Étape : pret', 'Présentation : Épuré', 'Pages : expo-print 2 · pdf-lib 2', 'Polices d’Opus : oui',
    'Polices lues : Inter-Regular, Oswald-SemiBold ; 0 image', 'Métadonnées : Creator Essai · Producer verifier-apercu · Title Aperçu du devis',
    'Fichier brut encore là : non', `Adresse vue par l’afficheur : ${DOSSIER_APERCU}/id-1.pdf`, 'Adresses refusées : about:blank',
    `Empreintes : html ${empreinteFnv1a(html)}`];
  const manquent = attendues.filter((l) => !lignes.includes(l));
  verifier('H.5 les lignes des Détails, en toutes lettres', manquent.length === 0 && lignes.some((l) => /^Durées : enregistrement \d+ ms/.test(l))
    && lignes.some((l) => /^Poids : \d+ octets$/.test(l)), manquent.join(' | '));
  const image = detailsDeFabrication({ etat: { ...e, polices: { noms: [], standard: [], aucune: true, images: 2, inter: false, oswald: false } } });
  const refus = detailsDeFabrication({ etat: { etape: 'refus', origine: 'marque', detail: 'casse', durees: {} } });
  verifier('H.5 « Aucune police lue ; 2 images » ; un refus dit son étape et son erreur', image.includes('Aucune police lue ; 2 images')
    && image.includes('Polices d’Opus : non') && refus.includes('Étape : refus (marque)') && refus.includes('Erreur : casse')
    && !refus.some((l) => l.startsWith('Pages :')), JSON.stringify([image, refus]));
  /* M1 (cahier §6.2) : la présentation, par son NOM — jamais sa clé ; rien
     quand elle n'est pas connue. */
  const enClassique = detailsDeFabrication({ etat: { ...e, presentation: 'classique' } });
  const sansNom = [null, 'inconnue', undefined].map((p) => detailsDeFabrication({ etat: { ...e, presentation: p } }));
  verifier('H.5 « Présentation : Classique » en Classique ; aucune ligne « Présentation » sans nom connu ; la clé jamais écrite (S33)',
    enClassique.includes('Présentation : Classique') && enClassique.filter((l) => l.startsWith('Présentation')).length === 1
    && sansNom.every((ls) => !ls.some((l) => l.startsWith('Présentation'))) && !enClassique.join('\n').includes('classique'),
  JSON.stringify(enClassique.filter((l) => l.startsWith('Présentation'))));
  /* M2 (cahier §5.3) : le logo lu — son type, ses pixels, ses octets — ou
     la raison de son échec, et le TEMPS de sa lecture ; jamais son chemin
     ni ses octets ; rien sans logo. */
  const avecLogoLu = detailsDeFabrication({ etat: { ...e, logoLu: { type: 'image/png', largeur: 480, hauteur: 180, octets: 658 },
    durees: { ...e.durees, logo: 37 } } });
  const logoEchec = detailsDeFabrication({ etat: { ...e, logoLu: { echec: 'telechargement' } } });
  verifier('H.5 M2 : « Logo : image/png · 480 × 180 pixels · 658 octets », « Logo : non lu (telechargement) », la durée « lecture du logo » ; '
    + 'aucune ligne « Logo » sans logo',
  avecLogoLu.includes('Logo : image/png · 480 × 180 pixels · 658 octets') && avecLogoLu.some((l) => /^Durées : .*lecture du logo 37 ms/.test(l))
    && logoEchec.includes('Logo : non lu (telechargement)') && !lignes.some((l) => l.startsWith('Logo')),
  JSON.stringify([avecLogoLu.filter((l) => /Logo|Durées/.test(l)), logoEchec.filter((l) => /Logo/.test(l))]));
  /* 2c-3a, commit 3 (cahier §4.4) : la ligne « Base et téléphone » d'Opus
     Dev — identiques ; ou le NOMBRE de chemins qui diffèrent et les cinq
     premiers (jamais une valeur) ; ou la lecture qui a empêché de comparer ;
     rien sans contrôle (la démonstration, la version publiée, les
     exemples). Le contrôle passe par `controleDe` : une valeur glissée dans
     l'objet n'atteint jamais l'écran. RÉÉCRIT À L'ÉTAPE 0 DE 2c-3b (TEL-5),
     EN LE DISANT : ces lignes sont écrites par `lignesDeLaComparaison`
     (`empreintes-apercu.js`, chargé seulement en `__DEV__`), que l'écran
     passe à `detailsDeFabrication` par `comparaison` ; les mêmes cas, joués
     par le CHEMIN de l'écran (`lignesDeLaComparaison(etat.controle)`
     passé à `detailsDeFabrication`). Et `detailsDeFabrication` ne lit plus
     `etat.controle` : sans `comparaison`, aucune ligne, contrôle ou non. */
  const ligneBT = (controle) => {
    const etat = { ...e, ...(controle === undefined ? {} : { controle }) };
    return detailsDeFabrication({ etat, comparaison: lignesDeLaComparaison(etat.controle) })
      .filter((l) => l.startsWith('Base et téléphone'));
  };
  const sept = ['devis.objet', 'devis.lieu', 'lignes[0].prix_unitaire_centimes', 'lignes[3].designation', 'client.nom', 'emetteur.rcs_ville',
    'assurances[0].assureur'];
  const casBT = [
    [{ egal: true }, ['Base et téléphone : identiques']],
    [{ egal: false, chemins: ['devis.objet'] }, ['Base et téléphone : 1 chemin diffère — devis.objet']],
    [{ egal: false, chemins: sept.slice(0, 5) }, [`Base et téléphone : 5 chemins diffèrent — ${sept.slice(0, 5).join(', ')}`]],
    [{ egal: false, chemins: sept }, [`Base et téléphone : 7 chemins diffèrent — ${sept.slice(0, 5).join(', ')} et 2 autres`]],
    [{ echec: 'lecture du client' }, ['Base et téléphone : comparaison impossible (lecture du client)']],
    [undefined, []], [null, []], [{ egal: false, chemins: [] }, []],
    [{ egal: true, valeur: 'NOM-TÉMOIN' }, ['Base et téléphone : identiques']],
  ];
  const fautesBT = casBT.filter(([c, attendu]) => !egal(ligneBT(c), attendu)).map(([c]) => `${JSON.stringify(c)} → ${JSON.stringify(ligneBT(c))}`);
  const sansComparaison = casBT.filter(([c]) => detailsDeFabrication({ etat: { ...e, controle: c } })
    .some((l) => l.startsWith('Base et téléphone'))).map(([c]) => JSON.stringify(c));
  /* La place est celle d'avant (2c-3a) : juste avant « Durées ». */
  const avecBT = detailsDeFabrication({ etat: e, comparaison: lignesDeLaComparaison({ egal: true }) });
  const iBT = avecBT.indexOf('Base et téléphone : identiques');
  verifier('H.5 2c-3a : « Base et téléphone : identiques », « 1 chemin diffère — … », au plus cinq chemins puis « et N autres », '
    + '« comparaison impossible (<la lecture>) » ; aucune ligne sans contrôle ou mal formé ; jamais une valeur — écrites par '
    + '`lignesDeLaComparaison` et posées juste avant « Durées » ; sans `comparaison`, `detailsDeFabrication` n’en écrit aucune, même avec un '
    + 'contrôle (étape 0 de 2c-3b, TEL-5)',
  fautesBT.length === 0 && sansComparaison.length === 0 && !texte.includes('Base et téléphone')
    && iBT > 0 && avecBT.filter((l) => l.startsWith('Base et téléphone')).length === 1 && /^Durées : /.test(avecBT[iBT + 1] || ''),
  [...fautesBT, ...sansComparaison.map((c) => `sans comparaison, ${c} écrit une ligne`), `place ${iBT}`].join(' | '));
  /* Correction de l'épreuve (ECR-1), RÉÉCRITE À L'ÉTAPE 0 DE 2c-3b
     (TEL-5), EN LE DISANT : l'écran de REFUS montre la ligne « Base et
     téléphone » que rend `lignesDeLaComparaison(etat.controle)` (par
     `comparaisonDev`, H.2) — une seule, qui commence par
     `PREFIXE_BASE_ET_TELEPHONE`, pour un refus qui porte une comparaison
     (l'état d'une VRAIE séance refusée, H.1) ; aucune sans comparaison. */
  const etatRefuse = { etape: 'refus', origine: 'lecture', detail: 'version_base 4', durees: null,
    controle: controleDe({ egal: false, chemins: ['devis.objet', 'lignes[0].designation'] }) };
  const lignesDuRefus = lignesDeLaComparaison(etatRefuse.controle);
  const sansControleRefus = lignesDeLaComparaison(undefined);
  verifier('H.5 ECR-1 : PREFIXE_BASE_ET_TELEPHONE = « Base et téléphone » ; sur un refus qui porte une comparaison, '
    + '`lignesDeLaComparaison(etat.controle)` rend UNE ligne qui commence ainsi (« Base et téléphone : 2 chemins diffèrent — devis.objet, '
    + 'lignes[0].designation ») ; sans comparaison, aucune (étape 0 de 2c-3b, TEL-5)',
  PREFIXE_BASE_ET_TELEPHONE === 'Base et téléphone'
    && egal(lignesDuRefus, ['Base et téléphone : 2 chemins diffèrent — devis.objet, lignes[0].designation'])
    && lignesDuRefus.every((l) => l.startsWith(PREFIXE_BASE_ET_TELEPHONE)) && sansControleRefus.length === 0,
  JSON.stringify([lignesDuRefus, sansControleRefus]));
  /* Correction de l'épreuve (TEL-1, ECR-2) : le temps de l'appel à la base,
     à part, nommé « lecture de la base », entre « lecture » et « lecture du
     logo ». */
  const avecBase = detailsDeFabrication({ etat: { ...e, durees: { enregistrement: 4, lecture: 90, base: 31, logo: 12, composition: 7 } } });
  verifier('H.5 TEL-1 : « Durées : enregistrement 4 ms · lecture 90 ms · lecture de la base 31 ms · lecture du logo 12 ms · composition '
    + '7 ms » — le temps de la base nommé à part ; sans lui, aucune mention',
  avecBase.includes('Durées : enregistrement 4 ms · lecture 90 ms · lecture de la base 31 ms · lecture du logo 12 ms · composition 7 ms')
    && !lignes.some((l) => l.includes('lecture de la base')), JSON.stringify(avecBase.filter((l) => l.startsWith('Durées'))));
  verifier('H.5 la phrase des polices du téléphone existe (l’écran la montre quand l’issue est « telephone »)',
    typeof PHRASE_POLICES_DU_TELEPHONE === 'string' && PHRASE_POLICES_DU_TELEPHONE.length > 20, String(PHRASE_POLICES_DU_TELEPHONE));
});

/* ================================================================== */
/*  B.15 LES EMPREINTES (K8) — ce qui tient les numéros de version       */
/* ================================================================== */

/* POURQUOI. La page est composée AUSSI par des fonctions qui vivent hors des
   deux fichiers versionnés (`enteteImprimeDetaille`, `rangeesImprimees`,
   `centimesLisibles`…) : changer l'une d'elles change le devis imprimé
   SANS toucher `VERSION_COMPOSITION` ni `VERSION_GABARIT`. Une version que
   personne n'est obligé de monter ne prouve rien — et 2c-3 figera la version
   de chaque devis remis.

   CE QUI EST FIGÉ, pour chaque cas (les cas A, et les 237 de
   `cas-remise.json`) : l'empreinte SHA-256 de ses DONNÉES (les lignes
   brutes, `maintenant` fixé), de son instantané, de son document composé et
   de sa page HTML (avec les VRAIES polices) — ou de son refus. Et pour
   chacun des quatre PDF de données : l'empreinte du PDF, et celle de son
   tampon (SHA-256 et FNV-1a).

   LA RÈGLE (le procédé d'`essais-sql` et de `generer-cas-remise`) :
   - le fichier est ENGENDRÉ par `npm run verifier-apercu -- --figer`,
     jamais écrit à la main, jamais en CI ;
   - à données égales, une empreinte qui change SOUS LA MÊME VERSION est
     REFUSÉE, même par `--figer` : l'instantané sous `VERSION_INSTANTANE` (et
     les deux versions qu'il porte) ;
     le document sous `VERSION_COMPOSITION`, QUELLE QUE SOIT la version de
     l'instantané (resserré le 29/11/2026, 2c-2, CT1 : avant, monter
     l'instantané pardonnait tout document) ; la page sous
     `VERSION_COMPOSITION`, `VERSION_GABARIT` et les empreintes des
     polices ; un tampon sous
     la même clé — l'empreinte du code du tampon (`tampon-apercu.js`,
     `format-a4.js`) et la version de pdf-lib. Changer la page devient une
     décision visible : la version monte, le fichier se refige, son diff se
     relit ;
   - les DONNÉES d'un cas ancien ne changent pas (cahier 2c-2, §3.17) : un
     champ nouveau des données s'écrit seulement quand il n'est pas vide
     (`sansLesAjoutsVides`) ; et depuis l'étape 0 de M2, un cas ancien dont
     les données ont changé est REFUSÉ, même par `--figer` (avant, il était
     pardonné, et la preuve s'effaçait) — chaque valeur d'un ajout vide
     déclaré est `null` ou `[]`, exigé en dur ;
   - sans `--figer`, toute différence rougit, et dit laquelle. */
/* LES CLÉS DE `versions`, une LISTE FERMÉE (2c-3b, étape 0, cahier §2.1 ;
   CT-8, et CONTROLES-3 de M1 bis). Pourquoi : à partir de 2c-3b, un devis
   VALIDÉ ne se recompose que dans les versions figées sur lui. Une clé qu'on
   ajoute ou qu'on retire à l'objet `versions` sans le décider changerait ce
   que B.15 garde, sans qu'aucun « ✘ » ne le dise. B.15 refuse donc un objet
   `versions` qui a une clé hors de cette liste, ou à qui il en manque une, et
   un fichier figé (`apercu-empreintes.json`) dont les clés ne sont pas
   celles-là. Ajouter une clé se DÉCIDE : ici, avec sa raison, dans le même
   commit.
   2c-3b-2 (11/12/2026, cahier 2c-3b §4.6, CT-11) : `tampon_valide` entre, avec
   VERSION_GABARIT monté à 6 — l'empreinte du code du tampon d'un devis
   validé (`tampon-valide.js`) ET de ce qu'il importe ou reçoit
   (`tampon-apercu.js`, `format-a4.js`), et la version de pdf-lib : une
   virgule changée dans « Page 2 sur 4 », dans `tampon-apercu.js`, changerait
   le PDF d'un devis validé sans toucher `tampon-valide.js`. */
const CLES_DE_VERSION = Object.freeze(['instantane', 'composition', 'gabarit', 'polices', 'tampon', 'colonnes', 'gabarit_code',
  'tampon_valide']);

/* L'EMPREINTE DU CODE DU GABARIT (`gabarit_code`, 2c-3b, étape 0 ; le trou
   CONTROLES-3 de M1 bis, MESURÉ : changer les largeurs d'un vrai devis sous
   le même VERSION_GABARIT laissait B.15 vert, parce que la clé `colonnes`
   empreinte les DONNÉES de la règle, pas son CODE).

   Le SHA-256 de la SUITE DES JETONS de `src/lib/devis-html.js` ENTIER, lue
   par le lecteur de TypeScript : chaque jeton par son GENRE (nom, mot-clé,
   ponctuation, chaîne, nombre, expression régulière, gabarit, fin) et son
   TEXTE tel qu'il est écrit, la liste rangée en JSON (le séparateur fixe, et
   sans ambiguïté). JAMAIS le texte du fichier (critique CT-10) : une
   ré-indentation, une ligne vide, un commentaire ou des fins de ligne CRLF ne
   changent pas un jeton, donc pas la clé ; un caractère d'une chaîne (une
   couleur de `PALETTE_PAPIER`, un mot d'un gabarit HTML), si. Les nœuds de la
   JSDoc (les commentaires qui s'ouvrent par une barre et deux étoiles, que le
   lecteur range comme des enfants dans un fichier JS) sont sautés : ce sont
   des commentaires.

   Le genre est une liste à NOUS, pas le nom interne de TypeScript : une mise à
   jour de `typescript` peut renuméroter ou renommer ses genres, et ne doit pas
   demander de monter VERSION_GABARIT. Le texte d'une chaîne est gardé TEL
   QU'ÉCRIT (guillemets compris) : passer de '…' à "…" change la clé, ce qui
   est plus strict que nécessaire, jamais moins.

   Le fichier entier, et pas la seule liste des fonctions de la règle des
   colonnes : un remaniement d'une AUTRE fonction du gabarit peut changer une
   page aussi (la synthèse de 2c-3b). Et VERSION_GABARIT est écrit DANS ce
   fichier : le monter change aussi la clé, ce qui est permis (la règle ne
   regarde la clé que sous le même numéro).

   LA CONSÉQUENCE, dite dès maintenant (CT-10) : à partir de 2c-3b-2, toute
   retouche des jetons de `devis-html.js` monte VERSION_GABARIT, donc demande
   que la base accepte la nouvelle paire (`rendus_acceptes()`) AVANT le
   `git pull` : une livraison AVEC migration, d'une ligne. */
function genreDuJeton(k) {
  const K = ts.SyntaxKind;
  if (k === K.Identifier || k === K.PrivateIdentifier) return 'nom';
  if (k >= K.FirstKeyword && k <= K.LastKeyword) return 'mot-clé';
  if (k >= K.FirstPunctuation && k <= K.LastPunctuation) return 'ponctuation';
  if (k === K.StringLiteral) return 'chaîne';
  if (k === K.NumericLiteral || k === K.BigIntLiteral) return 'nombre';
  if (k === K.RegularExpressionLiteral) return 'expression régulière';
  if (k === K.NoSubstitutionTemplateLiteral || (k >= K.TemplateHead && k <= K.TemplateTail)) return 'gabarit';
  if (k === K.EndOfFileToken) return 'fin';
  /* Un jeton que cette liste ne connaît pas : son genre interne, pour ne
     jamais en confondre deux. Aucun aujourd'hui dans le gabarit. */
  return `autre ${K[k]}`;
}
function jetonsDuCode(texte, nom) {
  const sf = ts.createSourceFile(nom, texte, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  if (sf.parseDiagnostics.length) throw new Error(`${nom} ne se lit pas : ${sf.parseDiagnostics.length} erreur(s) de syntaxe`);
  const jetons = [];
  const parcourir = (n) => {
    if (n.kind >= ts.SyntaxKind.FirstJSDocNode && n.kind <= ts.SyntaxKind.LastJSDocNode) return;
    const enfants = n.getChildren(sf);
    if (enfants.length === 0) {
      /* Une liste vide n'est pas un jeton : c'est un nœud de l'arbre. */
      if (n.kind !== ts.SyntaxKind.SyntaxList) jetons.push([genreDuJeton(n.kind), n.getText(sf)]);
      return;
    }
    for (const e of enfants) parcourir(e);
  };
  parcourir(sf);
  return jetons;
}
const empreinteDuCode = (texte, nom) => sha256(JSON.stringify(jetonsDuCode(texte, nom)));
const FICHIER_DU_GABARIT = 'src/lib/devis-html.js';

/* LA TABLE DES CODES DU GABARIT, EN DUR (relecture de l'étape 0 de 2c-3b,
   CTL-1, MESURÉ). Pourquoi une table écrite ICI, et pas seulement le fichier
   figé : la règle « le code ne change pas sous le même numéro » comparait le
   code d'aujourd'hui à celui de `apercu-empreintes.json`, un fichier qu'on
   RÉGÉNÈRE. Un code changé sous VERSION_GABARIT 5 (une ligne de plus dans
   `echapper`, qui change la page d'une désignation que le corpus n'a pas)
   passait par trois chemins, chacun sans un seul « ✘ » et avec UNE ligne de
   JSON dans le diff : (a) `"gabarit":5` retouché en 4 dans le fichier, puis
   un `--figer` ; (b) VERSION_GABARIT monté à 6 + `--figer`, puis redescendu à
   5 + `--figer` ; (c) le fichier supprimé, puis un « premier --figer ». À
   partir de 2c-3b-2, c'est un devis VALIDÉ sous le gabarit 5 recomposé par
   un autre code.

   LA RÈGLE (B.15, sans `--figer` ET sous `--figer` AVANT d'écrire, fichier
   absent compris — elle ne lit jamais le fichier figé) :
   - CODES_DU_GABARIT[VERSION_GABARIT] existe, et vaut le code d'aujourd'hui
     (`gabarit_code`, la suite des jetons de `devis-html.js`) ;
   - VERSION_GABARIT est le PLUS GRAND numéro de la table : un numéro ne
     redescend jamais ;
   - chaque entrée est une empreinte SHA-256, et deux numéros n'ont jamais le
     même code (VERSION_GABARIT est écrit dans le gabarit : le monter change
     toujours le code).

   MONTER VERSION_GABARIT, c'est AJOUTER son entrée ici, dans le diff du
   contrôle (le refus de B.15 imprime le code calculé en entier, à recopier).
   UNE ENTRÉE EXISTANTE NE CHANGE JAMAIS — sauf une : si la FORMULE change
   (`jetonsDuCode`, `genreDuJeton`, une mise à jour de `typescript` qui
   changerait un genre ou un texte de jeton, la correction de CTL-2), toutes
   les entrées changeraient sans que le code ait bougé. Ce jour-là, et
   seulement celui-là : soit on monte VERSION_GABARIT (la nouvelle entrée,
   calculée par la nouvelle formule), soit on récrit les entrées dans le MÊME
   commit que la formule, avec la preuve, par l'ANCIENNE formule, que le code
   de `devis-html.js` n'a pas bougé (le procédé de `preuve-empreintes`).

   Le tampon (`tampon-apercu.js`, `format-a4.js`, `tampon-valide.js`) a le
   même trou : la table CODES_DU_TAMPON_VALIDE, juste après, le ferme depuis
   le banc final de 2c-3b-2 (CT-11). Et `REGLE_DES_COLONNES` vit dans `devis-html.js` : la
   table ferme du même coup le trou ancien de la clé `colonnes` (M1 bis). */
const CODES_DU_GABARIT = Object.freeze({
  /* 5 : le gabarit de `878aeb6` (M2, puis 2c-3a), inchangé depuis. */
  5: '40fefb0ffdbf6b4b089272780deccdcf55f72a331e8a5da0b42aad409aac06d9',
  /* 6 : 2c-3b-2 (11/12/2026, cahier 2c-3b §4.6) — le gabarit sait rendre la
     page d'un devis VALIDÉ (`devisHtmlValide`), la page de l'aperçu ne
     change pas d'un caractère. */
  6: 'a5266070f00fb4655d61d0a9e036a9cc93b28b9e8ed8a487fcf64db1b9cbe948',
});
/* Ce que la table refuse, pour les versions CALCULÉES (jamais celles du
   fichier figé). Rend la liste des refus (vide si tout tient). */
function ecartsALaTableDuGabarit(versions) {
  const refus = [];
  const cles = Object.keys(CODES_DU_GABARIT);
  const numeros = cles.map(Number);
  if (!cles.length) return ['la table CODES_DU_GABARIT est vide'];
  const pasDesNumeros = cles.filter((k, i) => !(Number.isInteger(numeros[i]) && numeros[i] > 0 && String(numeros[i]) === k));
  if (pasDesNumeros.length) refus.push(`la table CODES_DU_GABARIT a des clés qui ne sont pas des numéros : ${pasDesNumeros.join(', ')}`);
  const pasDesCodes = cles.filter((k) => !/^[0-9a-f]{64}$/.test(String(CODES_DU_GABARIT[k])));
  if (pasDesCodes.length) refus.push(`la table CODES_DU_GABARIT a des entrées qui ne sont pas des empreintes SHA-256 : ${pasDesCodes.join(', ')}`);
  const valeurs = cles.map((k) => CODES_DU_GABARIT[k]);
  if (new Set(valeurs).size !== valeurs.length) refus.push('deux numéros de la table CODES_DU_GABARIT ont le même code');
  const plusGrand = Math.max(...numeros);
  if (versions.gabarit !== plusGrand) {
    refus.push(`VERSION_GABARIT vaut ${versions.gabarit}, mais le plus grand numéro de la table CODES_DU_GABARIT est ${plusGrand} : `
      + 'un numéro ne redescend jamais, et monter VERSION_GABARIT, c’est ajouter son entrée à la table');
  }
  const attendu = CODES_DU_GABARIT[versions.gabarit];
  if (attendu === undefined) {
    refus.push(`la table CODES_DU_GABARIT n’a pas d’entrée pour VERSION_GABARIT ${versions.gabarit} : monter le numéro, c’est ajouter `
      + `son entrée, ${versions.gabarit}: '${versions.gabarit_code}'`);
  } else if (attendu !== versions.gabarit_code) {
    refus.push(`${PHRASE_DU_CODE_DU_GABARIT} — la table CODES_DU_GABARIT donne au gabarit ${versions.gabarit} le code `
      + `${attendu.slice(0, 12)}…, celui d’aujourd’hui est ${versions.gabarit_code} (à recopier dans la table SEULEMENT avec le `
      + 'numéro monté : une entrée existante ne change jamais)');
  }
  return refus;
}

/* LA TABLE DES CODES DU TAMPON D'UN DEVIS VALIDÉ, EN DUR (banc final de
   2c-3b-2, 11/12/2026 ; le trou de CTL-1, refait pour le tampon, MESURÉ).
   La règle « un tampon changé ⇒ VERSION_GABARIT monté » (B.15, plus bas)
   comparait `tampon_valide` à celui du fichier figé, qu'on RÉGÉNÈRE. Un
   tampon validé changé sous VERSION_GABARIT 6 — « Page k sur N » plafonné à
   9, un changement que ni le témoin (Tv, quatre pages) ni E.2 bis ne voient —
   passait par deux chemins, chacun sans un seul « ✘ » et avec UNE ligne de
   JSON dans le diff : (b) VERSION_GABARIT monté à 7 (son entrée dans
   CODES_DU_GABARIT) + `--figer`, puis redescendu à 6 (l'entrée retirée) +
   `--figer` ; (c) le fichier figé supprimé, puis un « premier --figer ». Un
   devis VALIDÉ sous le gabarit 6 aurait été refabriqué par un autre tampon.

   LA RÈGLE (B.15, sans `--figer` ET sous `--figer` AVANT d'écrire — elle ne
   lit jamais le fichier figé) : CODES_DU_TAMPON_VALIDE[VERSION_GABARIT]
   existe et vaut `tampon_valide` d'aujourd'hui (les jetons de
   `tampon-valide.js`, `tampon-apercu.js`, `format-a4.js` et la version de
   pdf-lib) ; chaque clé est un numéro de CODES_DU_GABARIT, d'au moins 6 (le
   tampon validé naît avec le gabarit 6), et VERSION_GABARIT est la plus
   grande. Deux numéros PEUVENT avoir le même code (le gabarit change sans le
   tampon). MONTER VERSION_GABARIT, c'est ajouter son entrée ici aussi (le
   refus imprime le code en entier) ; une entrée existante ne change jamais
   (la même exception que CODES_DU_GABARIT : une formule changée). */
const CODES_DU_TAMPON_VALIDE = Object.freeze({
  /* 6 : 2c-3b-2 (11/12/2026), le tampon d'un devis validé à sa naissance. */
  6: '0e3725649c44cd231a0a59c81e41e5713765dfa0e926eaef40cac9e758e91fcf',
});
function ecartsALaTableDuTamponValide(versions) {
  const refus = [];
  const cles = Object.keys(CODES_DU_TAMPON_VALIDE);
  if (!cles.length) return ['la table CODES_DU_TAMPON_VALIDE est vide'];
  const horsDuGabarit = cles.filter((k) => !/^[0-9]+$/.test(k) || Number(k) < 6 || !(k in CODES_DU_GABARIT));
  if (horsDuGabarit.length) refus.push(`la table CODES_DU_TAMPON_VALIDE a des clés qui ne sont pas des numéros du gabarit (6 ou plus) : ${horsDuGabarit.join(', ')}`);
  const pasDesCodes = cles.filter((k) => !/^[0-9a-f]{64}$/.test(String(CODES_DU_TAMPON_VALIDE[k])));
  if (pasDesCodes.length) refus.push(`la table CODES_DU_TAMPON_VALIDE a des entrées qui ne sont pas des empreintes SHA-256 : ${pasDesCodes.join(', ')}`);
  const plusGrand = Math.max(...cles.map(Number).filter(Number.isFinite));
  if (versions.gabarit !== plusGrand) {
    refus.push(`VERSION_GABARIT vaut ${versions.gabarit}, mais le plus grand numéro de la table CODES_DU_TAMPON_VALIDE est ${plusGrand} : `
      + 'un numéro ne redescend jamais, et monter VERSION_GABARIT, c’est ajouter son entrée ici aussi');
  }
  const attendu = CODES_DU_TAMPON_VALIDE[versions.gabarit];
  if (attendu === undefined) {
    refus.push(`la table CODES_DU_TAMPON_VALIDE n’a pas d’entrée pour VERSION_GABARIT ${versions.gabarit} : monter le numéro, c’est ajouter `
      + `son entrée (le même code si le tampon n’a pas changé), ${versions.gabarit}: '${versions.tampon_valide}'`);
  } else if (attendu !== versions.tampon_valide) {
    refus.push(`le code du tampon d’un devis validé a changé sous le même numéro : montez VERSION_GABARIT (un devis validé ne doit jamais `
      + `changer de page sous le même numéro) — la table CODES_DU_TAMPON_VALIDE donne au gabarit ${versions.gabarit} le code `
      + `${attendu.slice(0, 12)}…, celui d’aujourd’hui est ${versions.tampon_valide}`);
  }
  return refus;
}

/* L'AMORÇAGE (cahier §2.1, point 5 ; CT-10), et il ne vaut qu'UNE fois. Le
   fichier figé de `878aeb6` n'a pas `gabarit_code` : sans cette clause, la
   règle y verrait « absente ≠ <empreinte> » sous le même VERSION_GABARIT, et
   `--figer` refuserait d'écrire la clé. Il est donc accepté SI ET SEULEMENT
   SI : la clé manque au fichier, et c'est la SEULE qui manque ; toutes les
   autres versions, tous les cas et tous les tampons sont égaux ; ET le code
   du gabarit est EXACTEMENT celui de `878aeb6` (l'entrée 5 de
   CODES_DU_GABARIT, en dur). Ce dernier point la rend unique : retirer la
   clé du fichier après un changement du gabarit ne la rouvre pas. Sans
   `--figer`, un fichier sans la clé rougit (ses clés ne sont pas
   CLES_DE_VERSION). SUPPRIMER le fichier, en revanche, la rouvrait (CTL-1,
   chemin (c)) : c'est la table, qui ne lit jamais le fichier, qui ferme ce
   chemin depuis la relecture. */
function amorcageDuCodeDuGabarit(ancien, actuel) {
  const sansLeCode = CLES_DE_VERSION.filter((k) => k !== 'gabarit_code');
  return !('gabarit_code' in (ancien.versions || {}))
    && egal(Object.keys(ancien.versions || {}).sort(), [...sansLeCode].sort())
    && sansLeCode.every((k) => egal(ancien.versions[k], actuel.versions[k]))
    && actuel.versions.gabarit_code === CODES_DU_GABARIT[5]
    && egal(ancien.cas, actuel.cas) && egal(ancien.tampons, actuel.tampons);
}
const PHRASE_DU_CODE_DU_GABARIT = 'le code du gabarit a changé sous le même numéro : montez VERSION_GABARIT (un devis validé ne doit '
  + 'jamais changer de page sous le même numéro)';

const FICHIER_EMPREINTES = 'scripts/donnees/apercu-empreintes.json';
const EN_TETE_EMPREINTES = 'ENGENDRÉ par « npm run verifier-apercu -- --figer » : ne pas l’écrire à la main. '
  + 'Une empreinte qui change sous la même version est refusée (cahier 2c-1, §4.1, K8).';

async function empreintesActuelles() {
  const P = await chargerPolices();
  const pdfLibVersion = JSON.parse(lire('node_modules/@cantoo/pdf-lib/package.json')).version;
  const versions = {
    instantane: VERSION_INSTANTANE, composition: VERSION_COMPOSITION, gabarit: VERSION_GABARIT,
    polices: Object.fromEntries(CLES_POLICES.map((k) => [k, P.EMPREINTES_POLICES[k]])),
    /* Le code du tampon, fins de ligne ramenées à LF : un poste Windows
       (core.autocrlf) ne doit pas changer la clé. */
    tampon: sha256(`${lire('src/lib/tampon-apercu.js')}\n${lire('src/lib/format-a4.js')}\npdf-lib ${pdfLibVersion}`.replace(/\r\n/g, '\n')),
    /* LA RÈGLE DES COLONNES DE « CLASSIQUE » (M1 bis, critique K6) : ses
       paliers, ses avances, sa marge, sa fraction, « une ligne jusqu'à ».
       Changer une de ces données peut changer la page d'un devis que le
       corpus n'atteint pas : B.15 refuse qu'elle change sans que
       VERSION_GABARIT monte (un devis remis, en 2c-3, ne doit jamais changer
       de page sous le même numéro de gabarit). */
    colonnes: sha256(canon(REGLE_DES_COLONNES)),
    /* LE CODE DU GABARIT (2c-3b, étape 0, cahier §2.1) : la suite des JETONS
       de `devis-html.js`, jamais son texte (`empreinteDuCode`, plus haut). */
    gabarit_code: empreinteDuCode(lire(FICHIER_DU_GABARIT), 'devis-html.js'),
    /* LE TAMPON D'UN DEVIS VALIDÉ (2c-3b-2, cahier 2c-3b §4.6) : les JETONS
       (jamais le texte : sans commentaires ni blancs) de `tampon-valide.js`,
       de `tampon-apercu.js` et de `format-a4.js`, et la version de pdf-lib,
       rangés en JSON (le séparateur fixe). */
    tampon_valide: sha256(JSON.stringify({
      'tampon-valide.js': jetonsDuCode(lire('src/lib/tampon-valide.js'), 'tampon-valide.js'),
      'tampon-apercu.js': jetonsDuCode(lire('src/lib/tampon-apercu.js'), 'tampon-apercu.js'),
      'format-a4.js': jetonsDuCode(lire('src/lib/format-a4.js'), 'format-a4.js'),
      'pdf-lib': pdfLibVersion,
    })),
  };
  const empreinteDe = (donnees, r, logo) => {
    const e = { donnees: sha256(canon(donnees)) };
    if (!r.ok) return { ...e, refus: sha256(canon(r)) };
    const document = documentDuDevis(r.instantane, { logo });
    /* M1, étape 2 (cahier I4) : la page de chaque présentation. `html`
       reste la page composée SANS nommer de présentation (« Épuré », ce que
       l'aperçu fait par défaut) ; `htmlClassique` et `htmlCompact`
       s'ajoutent. */
    return {
      ...e, instantane: sha256(canon(r.instantane)), document: sha256(canon(document)),
      html: sha256(devisHtml(document, P.POLICES_DEVIS)),
      htmlClassique: sha256(devisHtml(document, P.POLICES_DEVIS, 'classique')),
      htmlCompact: sha256(devisHtml(document, P.POLICES_DEVIS, 'compact')),
    };
  };
  const cas = {};
  const doublons = [];
  const ranger = (nom, valeur) => { if (nom in cas) doublons.push(nom); cas[nom] = valeur; };
  /* Les cas A, puis les 237 de `cas-remise.json` : la liste écrite UNE fois
     (`lesCasDeB15`, section C.11 a), que la référence des pages lit aussi. */
  for (const c of lesCasDeB15()) ranger(c.nom, empreinteDe(c.donnees, c.r, c.logo));
  const tampons = {};
  for (const n of PDF_DE_DONNEES) {
    const octets = lirePdfDeDonnees(n);
    const essai = await tamponEssai(octets);
    const exemple = await tamponEssai(octets, { textes: MARQUES_EXEMPLE });
    tampons[n] = {
      source: sha256(octets), pages: essai.pages, essai: sha256(essai.octets), essaiFnv1a: empreinteFnv1a(essai.octets),
      exemple: sha256(exemple.octets), exempleFnv1a: empreinteFnv1a(exemple.octets),
    };
  }
  return { actuel: { versions, cas, tampons }, doublons };
}
/* LES DIFFÉRENCES, classées : celles qu'une version montée (ou des données
   changées, ou un PDF refait) autorise, et celles qu'aucun `--figer` ne
   couvre. */
function ecartsDesEmpreintes(ancien, actuel) {
  const permis = [];
  const interdits = [];
  const memes = (...cles) => cles.every((k) => egal(ancien.versions[k], actuel.versions[k]));
  /* Le message dit OÙ est chaque valeur (CTL-7 de la relecture de l'étape 0) :
     « version « gabarit » changée » se lisait comme un numéro monté dans le
     code, alors que c'était le fichier figé qu'on avait retouché. */
  const objet = (v) => typeof v === 'object' && v !== null;
  const dire = (v) => (v === undefined ? 'absente' : typeof v === 'string' && v.length > 16 ? `${v.slice(0, 12)}…` : JSON.stringify(v));
  for (const k of Object.keys(actuel.versions)) {
    const [a, b] = [ancien.versions[k], actuel.versions[k]];
    if (egal(a, b)) continue;
    permis.push(objet(a) || objet(b) ? `version « ${k} » : le fichier figé et le code diffèrent`
      : `version « ${k} » : ${dire(a)} dans le fichier figé, ${dire(b)} dans le code`);
  }
  /* La règle des colonnes ne change jamais sous le même gabarit (M1 bis,
     K6) — même quand aucune page du corpus ne bouge. */
  if (!memes('colonnes') && memes('gabarit')) {
    interdits.push(`la règle des colonnes de « Classique » (REGLE_DES_COLONNES) a changé sous VERSION_GABARIT ${actuel.versions.gabarit}`);
  }
  /* LE CODE DU GABARIT ne change jamais sous le même numéro (2c-3b, étape 0,
     cahier §2.1, point 3) — même quand aucune page du corpus ne bouge : un
     devis validé recomposé par un code changé aurait une autre page. Sauf
     l'amorçage, une seule fois (`amorcageDuCodeDuGabarit`). */
  if (!memes('gabarit_code') && memes('gabarit')) {
    if (amorcageDuCodeDuGabarit(ancien, actuel)) permis.push('amorçage : la clé « gabarit_code » entre dans le fichier (une seule fois)');
    else interdits.push(`${PHRASE_DU_CODE_DU_GABARIT} — VERSION_GABARIT ${actuel.versions.gabarit}`);
  }
  /* UN TAMPON CHANGÉ ⇒ VERSION_GABARIT MONTÉ (2c-3b-2, cahier 2c-3b §4.6) :
     `tampon` OU `tampon_valide` — un tampon changé refait un PDF différent
     sous les mêmes versions, et un devis validé ne doit jamais changer de
     page sous le même numéro. CONSÉQUENCE, voulue : depuis 2c-3b-2, même un
     commentaire changé dans `tampon-apercu.js` (la clé `tampon` empreinte
     son TEXTE) demande de monter VERSION_GABARIT — donc une migration d'une
     ligne de `rendus_acceptes()`. */
  if ((!memes('tampon') || !memes('tampon_valide')) && memes('gabarit')) {
    interdits.push(`le code d’un tampon (${['tampon', 'tampon_valide'].filter((k) => !memes(k)).join(', ')}) a changé sous VERSION_GABARIT `
      + `${actuel.versions.gabarit} : montez VERSION_GABARIT (un devis validé ne doit jamais changer de page sous le même numéro)`);
  }
  /* LES CLÉS DU FICHIER FIGÉ (CLES_DE_VERSION) : une clé hors de la liste
     fermée est toujours refusée ; une clé de la liste qui MANQUE au fichier
     n'entre qu'avec VERSION_GABARIT monté (une clé nouvelle arrive avec une
     version, comme `tampon_valide` en 2c-3b-2), ou par l'amorçage de
     `gabarit_code`. */
  const clesDuFichier = Object.keys(ancien.versions || {});
  const horsDeLaListe = clesDuFichier.filter((k) => !CLES_DE_VERSION.includes(k));
  if (horsDeLaListe.length) interdits.push(`le fichier figé a des clés de version hors de CLES_DE_VERSION : ${horsDeLaListe.join(', ')}`);
  const manquantes = CLES_DE_VERSION.filter((k) => !clesDuFichier.includes(k));
  const amorcage = manquantes.length === 1 && manquantes[0] === 'gabarit_code' && amorcageDuCodeDuGabarit(ancien, actuel);
  if (manquantes.length && memes('gabarit') && !amorcage) {
    interdits.push(`il manque au fichier figé des clés de CLES_DE_VERSION (${manquantes.join(', ')}) sous VERSION_GABARIT ${actuel.versions.gabarit}`);
  }
  const noms = [...new Set([...Object.keys(ancien.cas || {}), ...Object.keys(actuel.cas)])];
  for (const nom of noms) {
    const a = (ancien.cas || {})[nom];
    const b = actuel.cas[nom];
    if (!a) { permis.push(`nouveau cas : ${nom}`); continue; }
    if (!b) { permis.push(`cas retiré : ${nom}`); continue; }
    if (egal(a, b)) continue;
    /* DURCI à l'étape 0 de M2 (cahier M2 §7.1, §3.6) : les DONNÉES d'un cas
       ANCIEN ne changent pas — au-delà des ajouts vides déclarés, que
       `sansLesAjoutsVides` retire avant l'empreinte. Jusque-là, un tel cas
       était pardonné sous `--figer` (« données changées », signalé
       seulement) : un `logo_chemin` glissé dans un cas ancien serait passé,
       avec la preuve qu'aucune de ses pages n'avait changé. Un cas dont les
       données doivent changer est un cas NOUVEAU (un autre nom ; l'ancien
       retiré, et C.11 a le voit) — ou une décision écrite ici, dans le même
       commit (`cas-remise.json` régénéré, par exemple).
       La relecture du 05/12 (CTL-1) : MONTER UNE VERSION N'Y FAIT RIEN — la
       règle s'arrête ici, avant de regarder les versions. Une colonne vide
       apprise par `rowToDevis` (ou par `devisBrut`) s'écrit dans le
       registre des ajouts vides (`AJOUTS_VIDES_DES_CAS_REMISE`,
       `AJOUTS_VIDES_DU_DEVIS`) ; des données qui changent pour de bon font un
       cas NOUVEAU. Et jamais on ne supprime la référence des pages pour en
       sortir : c'est la preuve qu'aucune page ancienne n'a changé. */
    if (a.donnees !== b.donnees) {
      interdits.push(`${nom} : les DONNÉES d’un cas ancien ont changé (au-delà des ajouts vides déclarés) — monter une version n’y fait `
        + 'rien : une colonne vide apprise s’écrit au registre des ajouts vides (AJOUTS_VIDES_*), des données qui changent pour de bon font '
        + 'un cas nouveau ; ne supprimez jamais la référence des pages pour en sortir');
      continue;
    }
    const avant = interdits.length;
    /* L'instantané PORTE les versions de la composition et du gabarit
       (`versions`, §3.9) : il change aussi quand l'une d'elles monte. */
    if (a.instantane !== b.instantane && memes('instantane', 'composition', 'gabarit')) {
      interdits.push(`${nom} : l’instantané a changé sous VERSION_INSTANTANE ${actuel.versions.instantane}`);
    }
    /* RESSERRÉ le 29/11/2026 (2c-2, cahier §3.17, critique CT1) : un
       DOCUMENT (ou un refus) qui change exige `VERSION_COMPOSITION` montée,
       QUELLE QUE SOIT la version de l'instantané — l'instantané ne compose
       rien. Avant, monter `VERSION_INSTANTANE` suffisait à tout pardonner :
       2c-2 monte les trois versions, et B.15 n'aurait plus rien refusé. Une
       PAGE qui change exige la composition, le gabarit ou les polices
       montés, pour la même raison. */
    if ((a.document !== b.document || a.refus !== b.refus) && memes('composition')) {
      interdits.push(`${nom} : le document a changé sous VERSION_COMPOSITION ${actuel.versions.composition}`);
    }
    /* CHAQUE page, en boucle (M1, cahier I4) : toute clé qui commence par
       `html` (`html`, `htmlClassique`, `htmlCompact`, et celles qui
       viendront). Une page qui change exige la composition, le gabarit ou
       les polices montés ; une page qui APPARAÎT ou DISPARAÎT (une
       présentation de plus ou de moins), le gabarit monté. */
    const pages = [...new Set([...Object.keys(a), ...Object.keys(b)].filter((k) => k.startsWith('html')))];
    for (const k of pages) {
      if (!(k in a) || !(k in b)) {
        if (memes('gabarit')) interdits.push(`${nom} : la page « ${k} » ${k in b ? 'apparaît' : 'disparaît'} sous VERSION_GABARIT ${actuel.versions.gabarit}`);
      } else if (a[k] !== b[k] && memes('composition', 'gabarit', 'polices')) {
        interdits.push(`${nom} : la page « ${k} » a changé sous VERSION_COMPOSITION ${actuel.versions.composition}, VERSION_GABARIT `
          + `${actuel.versions.gabarit} et les mêmes polices`);
      }
    }
    if (interdits.length === avant) permis.push(`changé, sa version montée : ${nom}`);
  }
  const pdfs = [...new Set([...Object.keys(ancien.tampons || {}), ...Object.keys(actuel.tampons)])];
  for (const n of pdfs) {
    const a = (ancien.tampons || {})[n];
    const b = actuel.tampons[n];
    if (!a || !b) { permis.push(`PDF ${a ? 'retiré' : 'nouveau'} : ${n}`); continue; }
    if (egal(a, b)) continue;
    if (a.source !== b.source) { permis.push(`PDF refait : ${n}`); continue; }
    if (memes('tampon')) interdits.push(`${n} : le tampon a changé sous le même code et le même pdf-lib`);
    else permis.push(`tampon changé, son code changé : ${n}`);
  }
  return { permis, interdits: [...new Set(interdits)] };
}
/* Le fichier : un cas par ligne, pour que son diff se relise. */
function ecrireEmpreintes(o) {
  const bloc = (obj) => Object.keys(obj).map((k, i, t) => `    ${JSON.stringify(k)}: ${JSON.stringify(obj[k])}${i < t.length - 1 ? ',' : ''}`);
  return ['{', `  "_": ${JSON.stringify(EN_TETE_EMPREINTES)},`, `  "versions": ${JSON.stringify(o.versions)},`, '  "cas": {', ...bloc(o.cas),
    '  },', '  "tampons": {', ...bloc(o.tampons), '  }', '}', ''].join('\n');
}

/* LE TÉMOIN DES EMPREINTES (K9) : `src/data/pdf-temoin.js` est ENGENDRÉ par
   `--figer` depuis `scripts/donnees/apercu-chromium-1.pdf`, jamais écrit à
   la main ; sans `--figer`, il doit en être la copie exacte. */
const FICHIER_TEMOIN = 'src/data/pdf-temoin.js';
const texteDuTemoin = (octets) => [
  '/**',
  ' * LE PDF TÉMOIN DES EMPREINTES (K9) — ENGENDRÉ par « npm run verifier-apercu -- --figer » : ne pas l’écrire à la main.',
  ' *',
  ' * `scripts/donnees/apercu-chromium-1.pdf` (un PDF fait par la vraie chaîne, au navigateur, avec les vraies',
  ' * polices), en base64. Il ne sert qu’à Opus Dev : « Détails de la fabrication » y pose le tampon et en montre',
  ' * l’empreinte, que `verifier-apercu` imprime aussi — huit caractères égaux disent que Hermes tamponne comme',
  ' * `node`. Chargé au geste, en `__DEV__` seulement (`empreintesDuTelephone`, `devis-pdf.js`) : jamais au',
  ' * démarrage d’Opus. `verifier-apercu` (H.6) vérifie qu’il est la copie exacte du fichier de données.',
  ' */',
  `export const PDF_TEMOIN = '${Buffer.from(octets).toString('base64')}';`,
  '',
].join('\n');

section(`H.6 Le témoin des empreintes (K9) : ${FIGER ? 'ENGENDRÉ (--figer)' : `${FICHIER_TEMOIN} = scripts/donnees/apercu-chromium-1.pdf`} ; les huit caractères que l’iPhone doit rendre`);
await sousGarde('H.6', async () => {
  const octets = lirePdfDeDonnees('apercu-chromium-1.pdf');
  const attendu = texteDuTemoin(octets);
  if (FIGER && !process.env.CI) {
    if (!existsSync(FICHIER_TEMOIN) || lire(FICHIER_TEMOIN) !== attendu) writeFileSync(FICHIER_TEMOIN, attendu);
  }
  const present = existsSync(FICHIER_TEMOIN) ? lire(FICHIER_TEMOIN) : null;
  verifier(`H.6 ${FICHIER_TEMOIN} est la copie EXACTE (base64) de apercu-chromium-1.pdf (sinon : npm run verifier-apercu -- --figer)`,
    present === attendu, present === null ? 'absent' : 'différent');
  const T = await import(pathToFileURL(path.resolve(FICHIER_TEMOIN)).href);
  const decode = Buffer.from(T.PDF_TEMOIN, 'base64');
  verifier('H.6 décodé, le témoin rend les octets du fichier de données', decode.equals(Buffer.from(octets)), `${decode.length} / ${octets.length}`);
  verifier('H.6 les marques du témoin sont celles de l’essai (E) : « APERÇU », « Document d’essai — sans valeur », aucune « Exemple »',
    egal(MARQUES_DU_TEMOIN, MARQUES_ESSAI), JSON.stringify(MARQUES_DU_TEMOIN));

  const EX = await import(pathToFileURL(path.resolve('src/data/apercu-exemples.js')).href);
  const P = await chargerPolices();
  const e = await empreintesDeControle({ exemples: EX, temoin: T.PDF_TEMOIN, pdfLib: PDFLib, polices: P.POLICES_DEVIS });
  const encore = await empreintesDeControle({ exemples: EX, temoin: T.PDF_TEMOIN, pdfLib: PDFLib, polices: P.POLICES_DEVIS });
  const depuisLesOctets = empreinteFnv1a((await tamponEssai(octets)).octets);
  const huit = (v) => typeof v === 'string' && /^[0-9a-f]{8}$/.test(v);
  /* 2c-2 (cahier §7) : six empreintes — Eu (« tout urgent ») et En
     (« bâtiment neuf ») s'ajoutent, dans l'ordre de l'écran. M1, étape 2
     (cahier M1 §7.8) : Ec et Ek, avant le tampon — huit en tout. */
  /* M2 (étape 3) : El, avant le tampon — neuf en tout. */
  /* 2c-3b-2 (cahier 2c-3b §4.8) : Er (l'exemple « devis validé ») après El,
     Tv (le tampon validé du témoin) après le tampon — onze en tout. */
  verifier('H.6 les empreintes de contrôle : onze fois huit caractères (E1, E5, E60, Eu, En, Ec, Ek, El, Er, tampon, Tv), les mêmes deux '
    + 'fois ; le tampon du témoin (base64) = celui de ses octets (E)',
  egal(Object.keys(e), ['E1', 'E5', 'E60', 'Eu', 'En', 'Ec', 'Ek', 'El', 'Er', 'tampon', 'Tv'])
    && Object.values(e).every(huit) && egal(e, encore) && e.tampon === depuisLesOctets,
  JSON.stringify({ ...e, depuisLesOctets }));
  /* LA GARDE EN DUR (M1, étape 0, cahier M1 §7.1) : les codes calculés ici
     = ceux VUS sur l'iPhone. Jusque-là, H.6 les IMPRIMAIT seulement : un
     `--figer` après une version montée les laissait changer sans un « ✘ ». */
  const vues = Object.keys(EMPREINTES_VUES_SUR_L_IPHONE);
  /* Le message nomme CE QUI a changé (relecture M1) : il disait « la page
     d’Épuré » même quand seules Ec ou Ek (Classique, Compact) changeaient. */
  const ceQuiAChange = (cles) => {
    const noms = [...new Set(cles.map((k) => ({ Ec: 'la page de Classique (Ec)', Ek: 'la page de Compact (Ek)',
      El: 'les pages de l’exemple avec un logo (El)', Er: 'les pages de l’exemple « devis validé » (Er)', tampon: 'le tampon',
      Tv: 'le tampon d’un devis validé (Tv)' }[k] || 'la page d’Épuré')))];
    return noms.length ? `ce qui a changé dans les exemples : ${noms.join(', ')}` : 'ce qui a changé : l’ordre ou les clés des empreintes';
  };
  const ecartsIphone = vues.filter((k) => e[k] !== EMPREINTES_VUES_SUR_L_IPHONE[k])
    .map((k) => `${k} calculée ${e[k]}, vue ${EMPREINTES_VUES_SUR_L_IPHONE[k]}`);
  verifier(`H.6 les empreintes calculées = celles écrites en dur (EMPREINTES_VUES_SUR_L_IPHONE : `
    + `${vues.map((k) => `${k} ${EMPREINTES_VUES_SUR_L_IPHONE[k]}`).join(' · ')}), dans le même ordre — les six de `
    + `${EMPREINTES_VUES_LE_30_11.join(', ')} VUES sur l’iPhone le 30/11/2026 ; Ek calculée le 01/12/2026, Ec recalculée le 02/12/2026 (M1 bis), `
    + 'El calculée le 05/12/2026 (M2), Er et Tv le 11/12/2026 (2c-3b-2), pas encore vues',
  egal(Object.keys(e), vues) && ecartsIphone.length === 0
    && egal(vues.filter((k) => !['Ec', 'Ek', 'El', 'Er', 'Tv'].includes(k)), [...EMPREINTES_VUES_LE_30_11])
    && !['El', 'Er', 'Tv'].some((k) => EMPREINTES_VUES_LE_30_11.includes(k)) && EMPREINTES_VUES_SUR_L_IPHONE.Tv === EMPREINTE_TV_DU_TEMOIN,
  `${ceQuiAChange(vues.filter((k) => e[k] !== EMPREINTES_VUES_SUR_L_IPHONE[k]))} ; changer cette constante est une `
    + `DÉCISION, et l’iPhone doit les revoir — ${ecartsIphone.join(' | ') || `clés : ${Object.keys(e).join(', ')}`}`);
  const e1 = composerLApercu((await EX.exempleUneLigne(MAINTENANT_DES_EMPREINTES)).donnees, MAINTENANT_DES_EMPREINTES, P.POLICES_DEVIS);
  verifier('H.6 l’empreinte E1 est bien celle de la page de l’exemple « 1 ligne » composée à l’instant fixé (26/11/2026, 09:30 UTC)',
    e1.ok && empreinteFnv1a(e1.html) === e.E1 && MAINTENANT_DES_EMPREINTES === Date.UTC(2026, 10, 26, 9, 30), '');
  /* LA PROPRIÉTÉ (M1, cahier I9) : Ec et Ek ne prouvent quelque chose que
     si « Classique » et « Compact » sont VRAIMENT d'autres pages. Pour
     chaque exemple qui a une ligne : sa page Classique diffère de sa page
     Épuré, et porte les titres des colonnes et la colonne des quantités ;
     sa page Compact diffère de sa page Épuré. Sinon, deux empreintes
     « nouvelles » pourraient être figées sur une présentation qui ne fait
     rien. */
  const fautesI9 = [];
  let avecUneLigne = 0;
  for (const fonction of ['exempleUneLigne', 'exempleCinqPostes', 'exempleSoixanteLignes', 'exempleToutUrgent', 'exempleBatimentNeuf']) {
    const lu = await EX[fonction](MAINTENANT_DES_EMPREINTES);
    const page = (presentation) => composerLApercu(lu.donnees, MAINTENANT_DES_EMPREINTES, P.POLICES_DEVIS, { presentation });
    const [ep, cl, co] = ['epure', 'classique', 'compact'].map(page);
    if (!ep.ok || !cl.ok || !co.ok) { fautesI9.push(`${fonction} : refus`); continue; }
    if (!ep.document.decompte.some((b) => b.genre === 'ligne')) continue;
    avecUneLigne += 1;
    if (cl.html === ep.html) fautesI9.push(`${fonction} : Classique = Épuré`);
    if (!cl.html.includes('class="colonnes-entete"') || !cl.html.includes('class="col-quantite"')) fautesI9.push(`${fonction} : Classique sans colonnes`);
    if (co.html === ep.html) fautesI9.push(`${fonction} : Compact = Épuré`);
    if (cl.presentation !== 'classique' || co.presentation !== 'compact' || ep.presentation !== 'epure') fautesI9.push(`${fonction} : présentation rendue`);
  }
  verifier(`H.6 Ec et Ek prouvent quelque chose : pour les ${avecUneLigne} exemples qui ont une ligne, la page Classique diffère d’Épuré et `
    + 'porte les titres des colonnes et la colonne des quantités ; la page Compact diffère d’Épuré',
  fautesI9.length === 0 && avecUneLigne === 5, fautesI9.join(' | '));
  /* EL PROUVE QUELQUE CHOSE (M2) : dans chaque présentation, la page de
     l'exemple avec un logo porte UN `<img>` et diffère de celle de « 5
     postes » (les mêmes données, sans logo), et ces deux pages diffèrent
     d'une présentation à l'autre. Une El « nouvelle » figée sur une page
     sans logo ne prouverait rien. */
  const fautesEl = [];
  const avecLeLogo = await EX.exempleAvecUnLogo(MAINTENANT_DES_EMPREINTES);
  const sansLeLogo = await EX.exempleCinqPostes(MAINTENANT_DES_EMPREINTES);
  const vuesEl = new Set();
  for (const presentation of ['epure', 'classique', 'compact']) {
    const a = composerLApercu(avecLeLogo.donnees, MAINTENANT_DES_EMPREINTES, P.POLICES_DEVIS, { presentation });
    const b = composerLApercu(sansLeLogo.donnees, MAINTENANT_DES_EMPREINTES, P.POLICES_DEVIS, { presentation });
    if (!a.ok || !b.ok) { fautesEl.push(`${presentation} : refus`); continue; }
    if ((a.html.match(/<img\b/g) || []).length !== 1 || !a.document.logo) fautesEl.push(`${presentation} : pas de logo`);
    if ((b.html.match(/<img\b/g) || []).length !== 0) fautesEl.push(`${presentation} : un logo sur « 5 postes »`);
    if (a.html === b.html) fautesEl.push(`${presentation} : la même page que « 5 postes »`);
    vuesEl.add(a.html);
  }
  verifier('H.6 El prouve quelque chose : dans chaque présentation, la page de l’exemple avec un logo porte UN `<img>` et diffère de celle de '
    + '« 5 postes », et ses trois pages diffèrent entre elles', fautesEl.length === 0 && vuesEl.size === 3, fautesEl.join(' | '));
  /* Tv (2c-3b-2, cahier 2c-3b §4.8) : le témoin marqué par le tampon d'un
     devis VALIDÉ, écrit en dur (EMPREINTE_TV_DU_TEMOIN) — calculé ICI, sans
     `empreintesDeControle`, et égal à celui qu'elle rend (`e.Tv`, depuis
     l'exemple validé du commit 2 de 2c-3b-2). */
  const MARQUES_TV = Object.freeze({ apercu: null, essai: MARQUES_ESSAI.essai, exemple: null });
  const tvDe = async () => empreinteFnv1a((await tamponnerValide(PDFLib, decode, { textes: MARQUES_TV, numeroAffiche: 'DEV-2026-0001',
    a4: A4 })).octets);
  const tv = await tvDe();
  const tvEncore = await tvDe();
  verifier(`H.6 Tv : le témoin marqué par le tampon d’un devis VALIDÉ (« Document d’essai — sans valeur », DEV-2026-0001) = `
    + `EMPREINTE_TV_DU_TEMOIN (${EMPREINTE_TV_DU_TEMOIN}), écrite en dur, la même deux fois, et pas celle du tampon de l’aperçu — calculée le `
    + '11/12/2026, pas encore vue sur l’iPhone ; = celle que rend `empreintesDeControle` (e.Tv)',
  tv === EMPREINTE_TV_DU_TEMOIN && tv === tvEncore && tv !== e.tampon && huit(tv) && e.Tv === tv, `calculée ${tv}, rendue ${e.Tv}`);
  /* ER PROUVE QUELQUE CHOSE (2c-3b-2) : recalculée ICI, par la seconde porte
     (`composerLeDevisValide`, mode exemple) dans les trois présentations ;
     ses trois pages diffèrent entre elles, ne portent jamais « APERÇU » et
     portent le numéro écrit. Une Er « nouvelle » figée sur une page de
     l'aperçu ne prouverait rien. */
  const luV = await EX.exempleDevisValide(MAINTENANT_DES_EMPREINTES);
  const pagesV = ['epure', 'classique', 'compact'].map((presentation) => composerLeDevisValide(luV.donnees, P.POLICES_DEVIS,
    { mode: 'exemple', presentation }));
  const er = pagesV.every((c) => c.ok && c.valide === true && !c.html.includes('APERÇU') && c.html.includes('DEV-2026-0001'))
    ? empreinteFnv1a(pagesV.map((c) => empreinteFnv1a(c.html)).join('')) : 'refus';
  verifier('H.6 Er prouve quelque chose : recalculée par la seconde porte (mode exemple) dans les trois présentations = e.Er ; ses trois '
    + 'pages diffèrent entre elles, sans « APERÇU », avec DEV-2026-0001', er === e.Er && huit(er)
    && new Set(pagesV.map((c) => c.html)).size === 3, `recalculée ${er}, rendue ${e.Er}`);
  console.log(`  … ce que « Détails de la fabrication » doit afficher sur l’iPhone (K9) : E1 ${e.E1} · E5 ${e.E5} · E60 ${e.E60} `
    + `· Eu ${e.Eu} · En ${e.En} · Ec ${e.Ec} · Ek ${e.Ek} · El ${e.El} · Er ${e.Er} · tampon ${e.tampon} · Tv ${e.Tv}`);
});

section('I.1 La liste des fichiers de l’aperçu, DÉRIVÉE (K-m4) : la fermeture des imports, comparée à git et aux listes des contrôles');
await sousGarde('I.1', async () => {
  /* La fermeture : depuis l'écran, la carte et les deux enveloppes, chaque
     import et chaque `require` relatif, avec la variante `.web.js` d'un
     fichier quand elle existe (Metro la prend au navigateur). */
  const RACINES = ['src/components/ApercuDevis.js', 'src/components/CarteApercu.js', 'src/lib/devis-pdf.js', 'src/lib/devis-pdf.web.js'];
  const vus = new Set();
  const file = [...RACINES];
  while (file.length) {
    const x = file.shift();
    if (vus.has(x)) continue;
    vus.add(x);
    const a = arbreDe(x);
    const specs = [...importsStatiquesDe(a), ...requiresDe(a).map(premierArgument)].filter((m) => m.startsWith('.'));
    for (const m of specs) {
      const base = path.posix.normalize(path.posix.join(path.posix.dirname(x), m)).replace(/\.js$/, '');
      [`${base}.js`, `${base}.web.js`].filter((c) => existsSync(c) && !vus.has(c)).forEach((c) => file.push(c));
    }
  }
  const fermeture = [...vus].sort();
  const suivis = new Set(spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'src'], { encoding: 'utf8' })
    .stdout.split('\n').filter(Boolean));
  const horsDeGit = fermeture.filter((x) => !suivis.has(x));
  verifier(`I.1 les ${fermeture.length} fichiers de la fermeture sont tous connus de git (suivis, ou nouveaux et non ignorés)`,
    horsDeGit.length === 0 && fermeture.length > 20, horsDeGit.join(', '));

  /* Les listes écrites à la main par les autres contrôles : les mots de
     l'écran (`verifier-etats`, « registre » et « vérifié » en mot entier),
     le module du devis (`verifier-devis`). Lues dans leur texte. */
  const listeDe = (fichier, nom) => {
    const t = lire(fichier);
    const i = t.indexOf(`const ${nom} = [`);
    const j = i < 0 ? -1 : t.indexOf('];', i);
    return i < 0 || j < 0 ? null : [...sansCommentaires(t.slice(i, j)).matchAll(/'(src\/[^']+\.js)'/g)].map((m) => m[1]);
  };
  const MOTS = listeDe('scripts/verifier-etats.mjs', 'DEVIS');
  const MODULE = listeDe('scripts/verifier-devis.mjs', 'FICHIERS_DU_MODULE');
  /* LE SOCLE : ce que l'aperçu emprunte au reste d'Opus, relu par SES
     contrôles (le thème, les boutons, les textes communs, le calcul du
     devis, la démonstration), et les deux fichiers ENGENDRÉS (polices,
     témoin), relus par D et H.6. Un fichier qui n'est ni du socle, ni dans
     les listes, est un fichier NOUVEAU de l'aperçu que personne ne relit :
     il rougit. */
  const SOCLE = [
    'src/theme.js', 'src/components/ui.js', 'src/components/icons.js',
    'src/lib/centimes.js', 'src/lib/devis.js', 'src/lib/entreprise.js', 'src/lib/erreurs.js', 'src/lib/formats.js',
    'src/lib/identifiant.js', 'src/lib/meme-valeur.js', 'src/lib/metiers.js', 'src/lib/postes.js', 'src/lib/rapprochement.js',
    'src/lib/retour.js', 'src/lib/siret.js', 'src/lib/texte.js', 'src/lib/tva.js',
    'src/data/ape-metiers.js', 'src/data/catalogue-metiers.js', 'src/data/demo.js', 'src/data/devis-demo.js', 'src/data/emetteur-demo.js',
    'src/data/formes-juridiques.js', 'src/data/mediateurs.js', 'src/data/photos-demo.js', 'src/data/pieces-justificatives.js',
    'src/data/siret-demo.js',
    'src/data/polices-devis.js', 'src/data/pdf-temoin.js',
    /* M2 (étape 4, décision Q4) : ce qui sert AUSSI en vrai a quitté
       `demo.js` (qui ne part plus dans la version publiée), et `demo.js` le
       ré-exporte — la note d'un artisan (`notes-pro.js`, relue par
       `verifier-notes` et `verifier-demo`) et les dégradés d'une
       publication (`formats-publication.js`, relu par `verifier-conseil`). */
    'src/lib/notes-pro.js', 'src/lib/formats-publication.js',
    /* 2c-3b-4b (étape D, plan v2 §D.1), EN LE DÉCIDANT : la feuille de
       confirmation de « Valider et numéroter » est la feuille du bas d'Opus
       (`FeuilleBas.js`), relue par `verifier-feuilles`. */
    'src/components/FeuilleBas.js',
  ];
  const sansListe = fermeture.filter((x) => !SOCLE.includes(x) && !(MOTS || []).includes(x) && !(MODULE || []).includes(x));
  verifier('I.1 chaque fichier de l’aperçu est relu par une liste (`verifier-etats` DEVIS, `verifier-devis` FICHIERS_DU_MODULE) ou '
    + 'nommé au socle — un fichier nouveau qui n’y est pas rougit', !!MOTS && !!MODULE && sansListe.length === 0, sansListe.join(', '));
  const PROPRES = ['src/components/AfficheurPdf.js', 'src/components/AfficheurPdf.web.js', 'src/components/ApercuDevis.js',
    'src/components/CarteApercu.js', 'src/data/apercu-exemples.js', 'src/lib/composition-apercu.js', 'src/lib/devis-html.js',
    'src/lib/devis-pdf.js', 'src/lib/devis-pdf.web.js', 'src/lib/document-devis.js', 'src/lib/empreintes-apercu.js', 'src/lib/etapes-apercu.js',
    'src/lib/fabrication-apercu.js', 'src/lib/format-a4.js', 'src/lib/instantane-devis.js', 'src/lib/logo.js', 'src/lib/reglages-afficheur.js',
    'src/lib/tampon-apercu.js', 'src/lib/tampon-valide.js'];
  const absentsDesMots = PROPRES.filter((x) => !(MOTS || []).includes(x));
  verifier('I.1 les fichiers PROPRES de l’aperçu sont tous dans la liste des mots de `verifier-etats` (« registre », « vérifié »)',
    absentsDesMots.length === 0, absentsDesMots.join(', '));
  const absentsDuModule = ['src/components/ApercuDevis.js', 'src/components/CarteApercu.js'].filter((x) => !(MODULE || []).includes(x));
  verifier('I.1 la carte et l’écran de l’aperçu sont dans `FICHIERS_DU_MODULE` de `verifier-devis`', absentsDuModule.length === 0,
    absentsDuModule.join(', '));
  const propresHorsFermeture = PROPRES.filter((x) => !fermeture.includes(x));
  verifier('I.1 …et chacun est bien dans la fermeture (une liste qui garde un fichier parti ne relit rien)',
    propresHorsFermeture.length === 0, propresHorsFermeture.join(', '));
});

/* ================================================================== */
/*  J. LA PARITÉ DE L'INSTANTANÉ (2c-3a, commit 2, cahier §5.3)          */
/* ================================================================== */
/* La base fait AUTORITÉ (`instantane_du_devis`, section 49.10 de
   `schema.sql`) ; le téléphone garde un MIROIR (`faitsDuDevis`). Le fichier
   `supabase/cas-instantane.json` est ENGENDRÉ par la vraie fonction
   (`scripts/generer-cas-instantane.mjs`, rejoué à chaque `npm run
   essais-sql` par son entrée dans `PARITES`) : ici, sans base, le miroir est
   nourri des LECTURES de chaque cas et doit rendre EXACTEMENT ses faits, et
   les deux chemins de `composerLApercu` doivent rendre les mêmes pages.
   Chaque vérification porte sa CONTRE-ÉPREUVE : un cas fabriqué qui doit la
   faire rougir. */

/* Les identifiants que le GÉNÉRATEUR écrit en dur, recopiés ici pour juger
   la couverture (J.4) : un lieu et un sous-traitant de B, et les deux
   orphelins (ni A ni B ne les a). Les lectures du cas étant celles de A,
   elles ne les montrent jamais. */
const PARITE_LIEU_DE_B = '1c000000-0000-4000-8000-0000000000b1';
const PARITE_LIEU_ORPHELIN = '1c000000-0000-4000-8000-0000000000ff';
const PARITE_SOUS_TRAITANT_DE_B = '3c000000-0000-4000-8000-0000000000b1';
const PARITE_SOUS_TRAITANT_ORPHELIN = '3c000000-0000-4000-8000-0000000000ff';
/* LES DIX BORDS DU JOUR DE PARIS (cahier §5.2) — et le jour que chacun doit
   donner, écrit ici en toutes lettres. Le changement d'année est celui du
   31/12/2025 (écart au cahier, dit dans le générateur : un bord du
   31/12/2026 aurait fait refuser l'écriture autour du jour de l'an). */
const PARITE_BORDS = Object.freeze([
  ['2026-03-28T22:59:59Z', '2026-03-28'], ['2026-03-28T23:00:00Z', '2026-03-29'],
  ['2026-03-29T21:59:59Z', '2026-03-29'], ['2026-03-29T22:00:00Z', '2026-03-30'],
  ['2026-10-24T21:59:59Z', '2026-10-24'], ['2026-10-24T22:00:00Z', '2026-10-25'],
  ['2026-10-25T22:59:59Z', '2026-10-25'], ['2026-10-25T23:00:00Z', '2026-10-26'],
  ['2025-12-31T22:59:59Z', '2025-12-31'], ['2025-12-31T23:00:00Z', '2026-01-01'],
]);
/* LA LISTE FERMÉE DES SITUATIONS (cahier §5.2), par leur NOM exact — et ce
   que chacune doit montrer. Changer une situation se DÉCIDE : le
   générateur, le fichier et cette liste changent ensemble. */
const ids = (liste) => (Array.isArray(liste) ? liste.map((x) => x && x.id) : []);
const doublon = (liste) => Array.isArray(liste) && new Set(liste).size < liste.length;
const SITUATIONS_DE_LA_PARITE = Object.freeze([
  ['le devis complet : toutes les sources, deux lignes au même ordre, une option, une réduction, des arrhes, une retenue, '
    + 'de l’Unicode ; une déclaration de TVA sur l’honneur ; les lieux et les sous-traitants avec doublon, orphelin et autre entreprise',
  (c) => {
    const d = c.lectures.devis;
    const lieuxDeA = ids(c.lectures.lieux);
    const ordres = c.base.lignes.map((l) => l.ordre);
    return doublon(d.dechets_lieux) && d.dechets_lieux.includes(PARITE_LIEU_DE_B) && d.dechets_lieux.includes(PARITE_LIEU_ORPHELIN)
      && c.base.lieux.length === new Set(d.dechets_lieux.filter((x) => lieuxDeA.includes(x))).size
      && doublon(d.energie_sous_traitants) && d.energie_sous_traitants.includes(PARITE_SOUS_TRAITANT_DE_B)
      && d.energie_sous_traitants.includes(PARITE_SOUS_TRAITANT_ORPHELIN) && c.base.sous_traitants.length === 2
      && new Set(ordres).size < ordres.length && c.base.lignes.some((l) => l.type === 'option') && c.base.lignes.some((l) => l.type === 'reserve')
      && c.base.devis.ventilation.length === 3 && c.base.devis.remise_ht_centimes > 0 && c.base.devis.acompte_nature === 'arrhes'
      && c.base.devis.retenue_garantie_centiemes > 0 && c.base.preuve_tva && c.base.preuve_tva.source === 'declaration'
      && [...c.base.devis.objet].some((x) => x.codePointAt(0) > 0xFFFF) && c.base.devis.objet.includes(String.fromCodePoint(0x301))
      && c.base.devis.lieu_adresse.includes(String.fromCodePoint(0xA0)) && c.base.labels.length >= 3
      && c.base.emetteur.presentation_devis === null;
  }],
  ['la réponse « à quel titre » donnée pour un AUTRE client', (c) => c.lectures.devis.pour_qui !== null
    && c.lectures.devis.pour_qui_client !== c.lectures.devis.client_id && c.base.devis.pour_qui_valable === null],
  ['sans client', (c) => c.lectures.devis.client_id === null && c.base.client === null],
  ['déchets « Non », des lieux choisis', (c) => c.lectures.devis.dechets_concerne === false && c.lectures.devis.dechets_lieux.length > 0
    && c.base.lieux.length === 0],
  ['déchets sans réponse, des lieux choisis', (c) => c.lectures.devis.dechets_concerne === null && c.base.lieux.length > 0],
  ['énergie « Aucun de ces travaux »', (c) => egal(c.lectures.devis.energie_travaux, ['aucun']) && c.base.labels.length === 0],
  ['énergie sans réponse', (c) => c.lectures.devis.energie_travaux === null && c.base.labels.length === 0],
  ['un travail que seul un signe de B porte (le photovoltaïque)', (c) => egal(c.lectures.devis.energie_travaux, ['photovoltaique'])
    && !c.lectures.labels.some((g) => g.categories.includes('photovoltaique')) && c.base.labels.length === 0],
  ['sous-traitance « Non », des identifiants choisis', (c) => c.lectures.devis.energie_sous_traitance === false
    && c.lectures.devis.energie_sous_traitants.length > 0 && c.base.sous_traitants.length === 0],
  ['sous-traitance sans réponse, des identifiants choisis', (c) => c.lectures.devis.energie_sous_traitance === null
    && c.lectures.devis.energie_sous_traitants.length > 0 && c.base.sous_traitants.length === 0],
  ['un signe et une assurance au created_at VIDE (rangés en tête), et les égalités départagées par l’identifiant', (c) => {
    const vide = c.lectures.labels.find((g) => g.created_at === null);
    const egaux = c.lectures.assurances.filter((a, i, t) => a.created_at !== null && t.some((b, j) => j !== i && b.created_at === a.created_at));
    /* …et les deux assurances au même created_at LUES dans l'ordre
       DÉCROISSANT de leur identifiant, le contraire de la base et du miroir
       (correction de l'épreuve, CTL-3) : sans cela, une lecture du
       générateur « alignée » sur l'application rendrait la parité verte
       sans plus prouver que le miroir départage par l'identifiant. */
    return !!vide && c.base.labels[0].id === vide.id && c.base.assurances[0].created_at === null && egaux.length === 2
      && String(egaux[0].id) > String(egaux[1].id)
      && c.lectures.assurances[c.lectures.assurances.length - 1].created_at === null;
  }],
  ['sans lignes', (c) => c.lectures.lignes.length === 0 && c.base.lignes.length === 0 && c.base.devis.ventilation.length === 0],
  ['un taux tombé à zéro ligne (la ventilation le garde à 0)', (c) => c.lectures.devis_tva.some((t) => t.nb_lignes === 0)
    && c.base.devis.ventilation.every((v) => v.nb_lignes > 0) && c.base.devis.ventilation.length === c.lectures.devis_tva.length - 1],
  ['le devis d’un troisième artisan, sans « Mon entreprise », qui cite les lieux, signes et sous-traitants des autres', (c) => c.base.emetteur === null
    && c.base.tarifs === null && c.base.preuve_tva === null && c.base.assurances.length === 0 && c.base.lieux.length === 0
    && c.base.labels.length === 0 && c.base.sous_traitants.length === 0 && c.base.entreprise !== null
    && c.lectures.devis.dechets_lieux.length > 0 && c.lectures.devis.energie_sous_traitants.length > 0
    && c.lectures.devis.energie_travaux.length > 0 && c.lectures.devis.energie_sous_traitance === true],
  ['une entreprise retirée', (c) => c.lectures.entreprise === null && c.base.entreprise === null],
  ['une preuve de TVA reconnue par VIES', (c) => c.base.preuve_tva && c.base.preuve_tva.source === 'vies' && c.base.preuve_tva.reconnu_le !== null],
  ['aucune preuve de TVA', (c) => c.lectures.preuve_tva === null && c.base.preuve_tva === null],
  ['« Oui » au bâtiment neuf (la date du « Oui » posée par la base, puis fixée)', (c) => c.base.devis.chantier_neuf_conso === true
    && typeof c.base.devis.chantier_neuf_conso_le === 'string'],
  ['la franchise avec des lignes taxées (D13 : les faits sont rendus, l’aperçu refusé)', (c) => c.base.emetteur.regime_tva === 'franchise'
    && instantaneDeLaBase(c.base, { statut: 'essai', mode: 'apercu' }).raison === 'regime_contradictoire'],
  ['une présentation enregistrée (« Compact ») et un logo PNG', (c) => c.base.emetteur.presentation_devis === 'compact'
    && String(c.base.emetteur.logo_chemin).endsWith('.png')],
  ['une présentation enregistrée (« Classique ») et un logo JPEG illisible', (c) => c.base.emetteur.presentation_devis === 'classique'
    && String(c.base.emetteur.logo_chemin).endsWith('.jpg')],
  ['un client « entreprise » avec SIRET, pour son entreprise', (c) => c.base.client && c.base.client.type === 'entreprise'
    && /^[0-9]{14}$/.test(String(c.base.client.siret)) && c.base.devis.pour_qui_valable === 'professionnel'],
  ['la réponse « pour son entreprise »', (c) => c.base.devis.pour_qui_valable === 'professionnel'],
  ['la réponse « association, copropriété ou société civile »', (c) => c.base.devis.pour_qui_valable === 'non_professionnel'],
  ['la réponse « petite entreprise hors de son activité principale »', (c) => c.base.devis.pour_qui_valable === 'professionnel_hors_activite'],
  ['la réponse « à quel titre » vide', (c) => c.lectures.devis.pour_qui === null && c.base.devis.pour_qui_valable === null],
  ...PARITE_BORDS.map(([instant, jour]) => [
    `bord du jour de Paris : ${instant} (`,
    (c) => c.maintenant === Date.parse(instant) && c.base.jour === jour && c.base.annee === Number(jour.slice(0, 4))
      && c.base.entreprise && c.base.entreprise.verifie_le === jour,
    true,
  ]),
]);
/* LE JUGE DE LA COUVERTURE (J.4) : ce qui manque à un fichier — une
   situation absente, en trop, ou dont la propriété ne tient pas. Un bord se
   reconnaît au DÉBUT de son nom (la fin dit le bord en mots). */
function couvertureDeLaParite(lesCas) {
  const manques = [];
  const pris = new Set();
  for (const [nom, propriete, parDebut] of SITUATIONS_DE_LA_PARITE) {
    const trouves = lesCas.filter((c) => (parDebut ? String(c.nom).startsWith(nom) : c.nom === nom));
    if (trouves.length !== 1) { manques.push(`${trouves.length} cas pour « ${nom.slice(0, 70)} »`); continue; }
    pris.add(trouves[0]);
    let ok = false;
    try { ok = propriete(trouves[0]) === true; } catch (e) { ok = false; }
    if (!ok) manques.push(`« ${nom.slice(0, 70)} » ne montre plus ce qu’elle doit montrer`);
  }
  const enTrop = lesCas.filter((c) => !pris.has(c));
  if (enTrop.length) manques.push(`situations hors de la liste fermée : ${enTrop.map((c) => c.nom.slice(0, 50)).join(' ; ')}`);
  return manques;
}

section('J.1 La parité de l’instantané (2c-3a, cahier §5.3) : le miroir, nourri des lectures de chaque cas, rend EXACTEMENT les faits de la base');
await sousGarde('J.1', async () => {
  verifier('J.1 supabase/cas-instantane.json se lit, et porte des cas', LES_CAS_INSTANTANE.length > 0, ERREUR_CAS_INSTANTANE);
  const ecarts = [];
  for (const c of LES_CAS_INSTANTANE) {
    const r = faitsDuMiroir(c);
    if (!r.ok) { ecarts.push(`cas ${c.n} : ${r.leve || r.raison}`); continue; }
    if (canon(r.faits) !== canon(c.base)) ecarts.push(`cas ${c.n} (${String(c.nom).slice(0, 50)}) : ${cheminsQuiDifferent(r.faits, c.base).slice(0, 5).join(', ')}`);
  }
  verifier(`J.1 les ${LES_CAS_INSTANTANE.length} cas : faitsDuDevis (rowToDevis, ligneDepuisBase, totauxDepuisBase, clientDepuisBase, `
    + 'le maintenant du cas) = la sortie de la base, JSON aux clés triées', LES_CAS_INSTANTANE.length > 0 && ecarts.length === 0,
  ecarts.slice(0, 5).join(' | '));
  /* La contre-épreuve : une copie d'un cas dont UNE valeur de `base` est
     changée est vue différente — et à ce chemin-là. */
  const faux = JSON.parse(JSON.stringify(LES_CAS_INSTANTANE[0] || { lectures: {}, base: {} }));
  if (faux.base && faux.base.devis) faux.base.devis.objet = `${faux.base.devis.objet} (changé)`;
  const r0 = LES_CAS_INSTANTANE.length ? faitsDuMiroir(faux) : { ok: false };
  verifier('J.1 contre-épreuve : une copie dont UNE valeur de base est changée est vue différente, à ce chemin-là',
    r0.ok && canon(r0.faits) !== canon(faux.base) && egal(cheminsQuiDifferent(r0.faits, faux.base), ['devis.objet']),
    r0.ok ? JSON.stringify(cheminsQuiDifferent(r0.faits, faux.base)) : JSON.stringify(r0));
  /* LE REGISTRE JUMEAU (2c-3b-1) : `lectures.devis` est un `select *` — il
     porte les colonnes du schéma, les quatre de 49.4 octies comprises, et
     chacune des clés du registre y vaut sa valeur vide, dans chaque cas. */
  const nouvelles = Object.entries(AJOUTS_VIDES_DES_LECTURES_INSTANTANE);
  const horsRegistre = LES_CAS_INSTANTANE.flatMap((c) => nouvelles
    .filter(([k, v]) => !(c.lectures && c.lectures.devis && Object.prototype.hasOwnProperty.call(c.lectures.devis, k)
      && canon(c.lectures.devis[k]) === canon(v)))
    .map(([k]) => `cas ${c.n} : ${k} = ${JSON.stringify(c.lectures && c.lectures.devis ? c.lectures.devis[k] : undefined)}`));
  verifier(`J.1 les lectures du devis des ${LES_CAS_INSTANTANE.length} cas portent les ${nouvelles.length} colonnes de 49.4 octies `
    + '(annee, rang, numero, remis_le), chacune à sa valeur vide (AJOUTS_VIDES_DES_LECTURES_INSTANTANE) : la parité ne joue que '
    + 'des brouillons', LES_CAS_INSTANTANE.length > 0 && nouvelles.length === 4 && horsRegistre.length === 0,
  horsRegistre.slice(0, 5).join(' | '));
});

section('J.2 instantaneDeLaBase : le même instantané (ou le même refus) que le miroir ; la version dans les deux sens, la forme, le statut');
await sousGarde('J.2', async () => {
  const ecarts = [];
  let refus = 0;
  for (const c of LES_CAS_INSTANTANE) {
    const a = instantaneDeLaBase(c.base, { statut: 'essai', mode: 'apercu' });
    const b = instantaneDuDevis({ ...entreesDuMiroir(c), maintenant: c.maintenant, statut: 'essai', mode: 'apercu' });
    if (!a.ok) refus += 1;
    if (canon(a) !== canon(b)) ecarts.push(`cas ${c.n} : ${a.ok && b.ok ? cheminsQuiDifferent(a.instantane, b.instantane).slice(0, 4).join(', ') : `${a.raison} / ${b.raison}`}`);
  }
  verifier('J.2 pour chaque cas, instantaneDeLaBase(base) et instantaneDuDevis(les lectures) rendent le même résultat, refus compris '
    + '(D13 : la même phrase)', LES_CAS_INSTANTANE.length > 0 && ecarts.length === 0 && refus >= 1, `${ecarts.slice(0, 4).join(' | ')} — refus : ${refus}`);
  const c0 = LES_CAS_INSTANTANE[0];
  const base = c0 ? c0.base : {};
  const avec = (f) => { const x = JSON.parse(JSON.stringify(base)); f(x); return x; };
  const juge = (faits, statut = 'essai', mode = 'apercu') => {
    try { return instantaneDeLaBase(faits, { statut, mode }); } catch (e) { return { leve: String(e && e.message) }; }
  };
  const fabriques = [
    ['version 2 → base_en_retard (la migration n’est pas passée)', avec((x) => { x.version = 2; }), (r) => r.ok === false && r.raison === 'base_en_retard' && r.version === 2],
    ['version 4 → version_base (l’application est en retard)', avec((x) => { x.version = 4; }), (r) => r.ok === false && r.raison === 'version_base' && r.version === 4],
    ['version « 3 » en texte → forme_base', avec((x) => { x.version = '3'; }), (r) => r.ok === false && r.raison === 'forme_base'],
    ['version 3,5 → forme_base', avec((x) => { x.version = 3.5; }), (r) => r.ok === false && r.raison === 'forme_base'],
    ['`lignes` absent → forme_base', avec((x) => { delete x.lignes; }), (r) => r.ok === false && r.raison === 'forme_base'],
    ['une clé en trop → forme_base', avec((x) => { x.statut = 'essai'; }), (r) => r.ok === false && r.raison === 'forme_base'],
    ['`annee` en texte → forme_base', avec((x) => { x.annee = String(x.annee); }), (r) => r.ok === false && r.raison === 'forme_base'],
    ['`annee` d’une autre année que `jour` → forme_base', avec((x) => { x.annee += 1; }), (r) => r.ok === false && r.raison === 'forme_base'],
    ['`jour` sans tirets → forme_base', avec((x) => { x.jour = x.jour.split('-').join(''); }), (r) => r.ok === false && r.raison === 'forme_base'],
    ['`devis.ventilation` absente → forme_base', avec((x) => { delete x.devis.ventilation; }), (r) => r.ok === false && r.raison === 'forme_base'],
    /* Correction de l'épreuve (ECR-3) : un taux de la ventilation qui n'est
       pas un objet — la forme imbriquée le refuse avant d'y chercher ses
       clés (sinon `hasOwnProperty` sur `null` LÈVE). */
    ['un taux de la ventilation à null → forme_base', avec((x) => { x.devis.ventilation = [null]; }), (r) => r.ok === false && r.raison === 'forme_base'],
    ['`lieux` à null → forme_base', avec((x) => { x.lieux = null; }), (r) => r.ok === false && r.raison === 'forme_base'],
    ['`client` en liste → forme_base', avec((x) => { x.client = []; }), (r) => r.ok === false && r.raison === 'forme_base'],
    ['une ligne qui n’est pas un objet → forme_base', avec((x) => { x.lignes.push('ligne'); }), (r) => r.ok === false && r.raison === 'forme_base'],
    ['des faits à null → forme_base', null, (r) => r.ok === false && r.raison === 'forme_base'],
  ];
  for (const [quoi, faits, ok] of fabriques) {
    const r = juge(faits);
    verifier(`J.2 fabriqué : ${quoi}`, ok(r), JSON.stringify(r).slice(0, 200));
  }
  const micro = juge(base, 'micro');
  verifier('J.2 un statut « micro » est rendu tel quel (jamais remplacé par « essai »), et le mode « exemple » aussi',
    micro.ok && micro.instantane.statut === 'micro' && juge(base, 'essai', 'exemple').instantane.mode === 'exemple', JSON.stringify(micro).slice(0, 200));
  const versions = juge(base);
  verifier('J.2 les versions ajoutées sont VERSIONS_DU_RENDU, et rien d’autre n’est ajouté que statut, mode, versions',
    versions.ok && egal(versions.instantane.versions, { composition: VERSIONS_DU_RENDU.composition, gabarit: VERSIONS_DU_RENDU.gabarit })
      && Object.keys(versions.instantane).length === Object.keys(base).length + 3, JSON.stringify(versions).slice(0, 200));
  const leveStatut = juge(base, 'inconnu');
  const leveMode = juge(base, 'essai', 'remis');
  verifier('J.2 un statut ou un mode inconnus LÈVENT (des fautes de programmation)', typeof leveStatut.leve === 'string'
    && typeof leveMode.leve === 'string', JSON.stringify([leveStatut, leveMode]).slice(0, 200));
});

section('J.3 Les deux chemins de composerLApercu (faitsDeLaBase, ou les lectures du miroir) rendent les MÊMES résultats, dans les trois présentations et sans présentation demandée');
await sousGarde('J.3', async () => {
  const logoDuCas = (c) => {
    const chemin = c.base && c.base.emetteur ? c.base.emetteur.logo_chemin : null;
    if (!chemin) return null;
    return String(chemin).endsWith('.png') ? { chemin, base64: LOGOS.PNG_OPAQUE } : { chemin, echec: 'telechargement' };
  };
  const composer = (donnees, maintenant, presentation) => {
    try { return composerLApercu(donnees, maintenant, POLICES_ESSAI, presentation ? { presentation } : {}); } catch (e) { return { leve: String(e && e.message) }; }
  };
  const parLaBase = (c, presentation, base = c.base, maintenant = c.maintenant) => composer({
    faitsDeLaBase: base, statut: 'essai', mode: 'apercu', motifs: null, logo: logoDuCas(c),
  }, maintenant, presentation);
  const parLeMiroir = (c, presentation) => composer({
    ...entreesDuMiroir(c), statut: 'essai', mode: 'apercu', motifs: null, logo: logoDuCas(c),
  }, c.maintenant, presentation);
  const ecarts = [];
  const vus = { logo: 0, enregistree: 0, sansEnregistree: 0, echec: 0, refus: 0, leves: 0 };
  for (const c of LES_CAS_INSTANTANE) {
    for (const presentation of [null, ...PRESENTATIONS]) {
      const a = parLaBase(c, presentation);
      const b = parLeMiroir(c, presentation);
      if (a.leve || b.leve) vus.leves += 1;
      if (canon(a) !== canon(b)) ecarts.push(`cas ${c.n}, ${presentation || 'sans présentation demandée'}`);
      if (presentation === null && a.ok) {
        if (a.html.includes('<img')) vus.logo += 1;
        if (a.presentationEnregistree) vus.enregistree += 1; else vus.sansEnregistree += 1;
        if (a.faits.logo === 'illisible') vus.echec += 1;
      }
      if (presentation === null && a.ok === false) vus.refus += 1;
    }
  }
  verifier(`J.3 les ${LES_CAS_INSTANTANE.length} cas, composés par les deux chemins dans les trois présentations ET sans présentation demandée : `
    + 'les résultats ENTIERS sont égaux (html, document, places, faits, présentation)', LES_CAS_INSTANTANE.length > 0 && ecarts.length === 0
    && vus.leves === 0, `${ecarts.slice(0, 5).join(' | ')} — levés : ${vus.leves}`);
  verifier('J.3 parmi eux : une page avec un logo et une présentation enregistrée, une page sans présentation enregistrée, un logo illisible, '
    + 'et un refus (D13)', vus.logo >= 1 && vus.enregistree >= 1 && vus.sansEnregistree >= 1 && vus.echec >= 1 && vus.refus >= 1, JSON.stringify(vus));
  /* Les contre-épreuves : le chemin de la base LIT faitsDeLaBase (une valeur
     changée se voit dans la page), et ne lit pas `maintenant` (le jour vient
     de la base). */
  const c0 = LES_CAS_INSTANTANE[0];
  if (c0) {
    const change = JSON.parse(JSON.stringify(c0.base));
    change.devis.objet = 'Un objet que seule la contre-épreuve écrit';
    const a = parLaBase(c0, 'epure', change);
    const b = parLaBase(c0, 'epure');
    verifier('J.3 contre-épreuve : une valeur changée dans faitsDeLaBase change la page (le chemin de la base lit bien la base)',
      a.ok && b.ok && a.html.includes('Un objet que seule la contre-épreuve écrit') && a.html !== b.html, a.leve || '');
    const loin = parLaBase(c0, 'epure', c0.base, Date.UTC(2031, 0, 1));
    verifier('J.3 sur le chemin de la base, `maintenant` n’est pas lu : un autre instant rend la même page', loin.ok && canon(loin) === canon(b),
      loin.leve || '');
  }
});

section('J.4 La couverture de la parité : la liste FERMÉE des situations, chacune présente une fois et montrant ce qu’elle doit montrer');
await sousGarde('J.4', async () => {
  const manques = couvertureDeLaParite(LES_CAS_INSTANTANE);
  verifier(`J.4 les ${SITUATIONS_DE_LA_PARITE.length} situations (dont les ${PARITE_BORDS.length} bords du jour de Paris) : présentes une fois, `
    + 'leurs propriétés tiennent (un lieu de B et un orphelin écartés, le created_at vide en tête, chaque bord…), aucune en trop',
  manques.length === 0 && LES_CAS_INSTANTANE.length === SITUATIONS_DE_LA_PARITE.length, manques.slice(0, 5).join(' | '));
  const sans = LES_CAS_INSTANTANE.filter((c) => !String(c.nom).startsWith('sans client'));
  const deplace = JSON.parse(JSON.stringify(LES_CAS_INSTANTANE));
  const neuf = deplace.find((c) => String(c.nom).startsWith('« Oui » au bâtiment neuf'));
  if (neuf) neuf.base.devis.chantier_neuf_conso = false;
  verifier('J.4 contre-épreuve : un fichier sans une situation, ou dont une situation ne montre plus ce qu’elle doit, fait rougir le juge',
    couvertureDeLaParite(sans).some((m) => m.includes('sans client')) && couvertureDeLaParite(deplace).some((m) => m.includes('bâtiment neuf')),
    JSON.stringify([couvertureDeLaParite(sans), couvertureDeLaParite(deplace)]).slice(0, 300));
});

section('J.5 La version écrite dans la fonction de la base = VERSION_INSTANTANE');
await sousGarde('J.5', async () => {
  const versionDeLaFonction = (schema) => {
    const debut = schema.indexOf('create or replace function public.instantane_du_devis(');
    const fin = debut < 0 ? -1 : schema.indexOf('$$;', debut);
    if (debut < 0 || fin < 0 || schema.indexOf('create or replace function public.instantane_du_devis(', debut + 1) >= 0) return { erreur: 'la fonction introuvable, ou là deux fois' };
    const corps = schema.slice(debut, fin);
    const trouves = [...corps.matchAll(/'version'\s*,\s*([0-9]+)/g)].map((m) => Number(m[1]));
    return trouves.length === 1 ? { version: trouves[0] } : { erreur: `${trouves.length} « 'version', N » dans la fonction` };
  };
  const schema = lire('supabase/schema.sql');
  const v = versionDeLaFonction(schema);
  verifier(`J.5 la fonction instantane_du_devis écrit « 'version', ${VERSION_INSTANTANE} » une seule fois (VERSION_INSTANTANE)`,
    v.version === VERSION_INSTANTANE, JSON.stringify(v));
  const autre = schema.replace(`'version', ${VERSION_INSTANTANE}`, `'version', ${VERSION_INSTANTANE + 1}`);
  verifier('J.5 contre-épreuve : la fonction qui écrirait une autre version est vue', autre !== schema
    && versionDeLaFonction(autre).version === VERSION_INSTANTANE + 1, JSON.stringify(versionDeLaFonction(autre)));
});

section('J.6 Les chemins : ceux de la base sur le cas complet, plus les quatre du téléphone = les 148 de champs-instantane.json');
await sousGarde('J.6', async () => {
  const complet = LES_CAS_INSTANTANE.find((c) => String(c.nom).startsWith('le devis complet'));
  const r = complet ? instantaneDeLaBase(complet.base, { statut: 'essai', mode: 'apercu' }) : { ok: false };
  const deLaBase = complet ? [...cheminsDeLInstantane(complet.base)].sort() : [];
  const tous = r.ok ? [...cheminsDeLInstantane(r.instantane)].sort() : [];
  const DU_TELEPHONE = ['mode', 'statut', 'versions.composition', 'versions.gabarit'];
  const attendus = [...CHEMINS_DU_FICHIER].sort();
  verifier(`J.6 les chemins de la base (${deLaBase.length}) et du téléphone (4) = les ${attendus.length} chemins du fichier`,
    r.ok && egal(tous, attendus) && egal([...new Set([...deLaBase, ...DU_TELEPHONE])].sort(), attendus) && deLaBase.length === attendus.length - 4,
    JSON.stringify({ enTrop: tous.filter((x) => !attendus.includes(x)), manquants: attendus.filter((x) => !tous.includes(x)) }).slice(0, 400));
});

section('J.7 cheminsQuiDifferent : les feuilles, l’indice des listes, les clés en trop ou en moins, les longueurs, sauf');
await sousGarde('J.7', async () => {
  const cas = [
    ['deux objets égaux', { a: 1, l: [{ x: 'y' }] }, { a: 1, l: [{ x: 'y' }] }, {}, []],
    ['une valeur changée dans une liste : son chemin, avec l’indice', { lignes: [{ d: 'a' }, { d: 'b' }] }, { lignes: [{ d: 'a' }, { d: 'c' }] }, {},
      ['lignes[1].d']],
    ['une clé en trop, une clé en moins', { a: 1, b: 2 }, { a: 1, c: 3 }, {}, ['b', 'c']],
    ['une liste plus longue : le chemin de la liste', { l: [1, 2] }, { l: [1, 2, 3] }, {}, ['l']],
    ['un type différent (null et un objet)', { e: null }, { e: {} }, {}, ['e']],
    ['un nombre et une chaîne', { n: 1 }, { n: '1' }, {}, ['n']],
    ['deux racines différentes qui ne sont pas des objets', 1, 2, {}, ['(racine)']],
    ['trié par points de code', { b: 1, a: 1, Z: 1 }, { b: 2, a: 2, Z: 2 }, {}, ['Z', 'a', 'b']],
    ['sauf jour et annee', { jour: '2026-01-01', annee: 2026, v: 1 }, { jour: '2026-01-02', annee: 2027, v: 1 }, { sauf: ['jour', 'annee'] }, []],
    ['sauf un sous-arbre entier', { devis: { x: 1, y: [1] } }, { devis: { x: 2, y: [] }, autre: 1 }, { sauf: ['devis'] }, ['autre']],
    ['sauf une clé en trop', { a: 1 }, { a: 1, b: 2 }, { sauf: ['b'] }, []],
  ];
  for (const [quoi, a, b, options, attendu] of cas) {
    const vu = cheminsQuiDifferent(a, b, options);
    verifier(`J.7 ${quoi}`, egal(vu, attendu), JSON.stringify(vu));
  }
});

section('J.8 La forme IMBRIQUÉE des faits de la base (correction de l’épreuve, ECR-3) : chaque clé attendue retirée une à une → forme_base, jamais une page, jamais une exception');
await sousGarde('J.8', async () => {
  /* Pour chaque cas de `cas-instantane.json` qui compose, chaque clé que
     `COLONNES_DE_L_INSTANTANE` attend dans un objet IMBRIQUÉ — le devis
     (plus `ventilation` et `pour_qui_valable`), chaque taux de sa
     ventilation, chaque élément des listes, chaque objet présent — est
     retirée SEULE, et les faits passent par le chemin de la base de
     `composerLApercu` : chaque fois, `{ ok: false, raison: 'forme_base' }`.
     Avant la correction, une clé imbriquée absente composait une page
     fausse en silence (un total, un nom de client) ou faisait LEVER la
     composition (« Réessayer » sur le même échec). */
  const composerBase = (faits) => {
    try {
      return composerLApercu({ faitsDeLaBase: faits, statut: 'essai', mode: 'apercu', motifs: null, logo: null }, MAINTENANT, POLICES_ESSAI);
    } catch (e) { return { leve: String(e && e.message) }; }
  };
  const ATTENDUES = {
    devis: [...COLONNES_DE_L_INSTANTANE.devis, 'ventilation', 'pour_qui_valable'],
    ventilation: COLONNES_DE_L_INSTANTANE.ventilation,
    lignes: COLONNES_DE_L_INSTANTANE.lignes,
    assurances: COLONNES_DE_L_INSTANTANE.assurances,
    lieux: COLONNES_DE_L_INSTANTANE.lieux,
    labels: COLONNES_DE_L_INSTANTANE.labels,
    sous_traitants: COLONNES_DE_L_INSTANTANE.sous_traitants,
    entreprise: COLONNES_DE_L_INSTANTANE.entreprise,
    emetteur: COLONNES_DE_L_INSTANTANE.emetteur,
    tarifs: COLONNES_DE_L_INSTANTANE.tarifs,
    preuve_tva: COLONNES_DE_L_INSTANTANE.preuve_tva,
    client: COLONNES_DE_L_INSTANTANE.client,
  };
  /* Les objets imbriqués d'un cas : `[nom, chemin vers l'objet]`. */
  const objetsDe = (b) => {
    const o = [['devis', (x) => x.devis]];
    b.devis.ventilation.forEach((_, i) => o.push(['ventilation', (x) => x.devis.ventilation[i]]));
    for (const l of ['lignes', 'assurances', 'lieux', 'labels', 'sous_traitants']) b[l].forEach((_, i) => o.push([l, (x) => x[l][i]]));
    for (const k of ['entreprise', 'emetteur', 'tarifs', 'preuve_tva', 'client']) if (b[k]) o.push([k, (x) => x[k]]);
    return o;
  };
  const fautes = [];
  let retraits = 0;
  const vusParObjet = new Set();
  const casQuiComposent = LES_CAS_INSTANTANE.filter((c) => composerBase(c.base).ok === true);
  for (const c of casQuiComposent) {
    for (const [nom, vers] of objetsDe(c.base)) {
      for (const cle of ATTENDUES[nom]) {
        const x = JSON.parse(JSON.stringify(c.base));
        const o = vers(x);
        if (!o || !Object.prototype.hasOwnProperty.call(o, cle)) { fautes.push(`cas ${c.n} : ${nom}.${cle} absente du cas lui-même`); continue; }
        delete o[cle];
        retraits += 1;
        vusParObjet.add(nom);
        const r = composerBase(x);
        if (r.leve) fautes.push(`cas ${c.n}, ${nom} sans ${cle} : LÈVE (${r.leve.slice(0, 80)})`);
        else if (!(r.ok === false && r.raison === 'forme_base')) fautes.push(`cas ${c.n}, ${nom} sans ${cle} : ${r.ok ? 'une page' : r.raison}`);
      }
    }
  }
  verifier(`J.8 ${retraits} retraits d’une clé imbriquée, sur les ${casQuiComposent.length} cas qui composent : chacun rend forme_base `
    + '(jamais une page, jamais une exception), et chaque genre d’objet est éprouvé (le devis, la ventilation, les cinq listes, les cinq '
    + 'objets présents)', casQuiComposent.length >= 30 && retraits > 1000 && fautes.length === 0 && vusParObjet.size === Object.keys(ATTENDUES).length,
  `${fautes.slice(0, 5).join(' | ')} — éprouvés : ${[...vusParObjet].sort().join(', ')}`);
  /* LES CONTRE-ÉPREUVES. (1) Une clé EN TROP dans un objet imbriqué reste
     acceptée, et la page est la même (sinon chaque colonne ajoutée par la
     base forcerait la montée de la version) ; au premier niveau, elle reste
     refusée (J.2). (2) Une valeur d'un type que la composition ne sait pas
     lire, la forme intacte (un lieu de dépôt sans commune) : sur le chemin
     de la base, `forme_base` et le message dans le détail ; sur le chemin du
     miroir (les exemples, le corpus), l'exception reste ce qu'elle est. */
  const c1 = casQuiComposent.find((c) => c.base.lieux.length > 0 && c.base.client);
  if (c1) {
    const ref = composerBase(c1.base);
    const enTrop = JSON.parse(JSON.stringify(c1.base));
    enTrop.devis.colonne_future = 1;
    enTrop.lignes.forEach((l) => { l.colonne_future = 'x'; });
    enTrop.client.colonne_future = true;
    enTrop.lieux[0].colonne_future = null;
    const rTrop = composerBase(enTrop);
    verifier('J.8 contre-épreuve : des clés EN TROP dans le devis, les lignes, le client et un lieu sont acceptées, et la page est la même',
      rTrop.ok === true && rTrop.html === ref.html, JSON.stringify(rTrop).slice(0, 200));
    const sansCommune = JSON.parse(JSON.stringify(c1.base));
    sansCommune.lieux[0].ville = null;
    const rBase = composerBase(sansCommune);
    let rMiroir;
    try {
      const lectures = JSON.parse(JSON.stringify(c1));
      const lieu = lectures.lectures.lieux.find((l) => l.id === sansCommune.lieux[0].id);
      if (lieu) lieu.ville = null;
      rMiroir = composerLApercu({ ...entreesDuMiroir(lectures), statut: 'essai', mode: 'apercu', motifs: null, logo: null }, c1.maintenant, POLICES_ESSAI);
    } catch (e) { rMiroir = { leve: String(e && e.message) }; }
    verifier('J.8 contre-épreuve : un lieu sans commune (la forme intacte) fait lever la composition — sur le chemin de la base, '
      + '`{ ok: false, raison: forme_base, detail }` (le message de l’exception) ; sur le chemin du miroir, l’exception LÈVE toujours',
    rBase.ok === false && rBase.raison === 'forme_base' && typeof rBase.detail === 'string' && rBase.detail.startsWith('documentDuDevis : ')
      && typeof rMiroir.leve === 'string' && rMiroir.leve.startsWith('documentDuDevis : '),
    JSON.stringify([rBase, rMiroir]).slice(0, 300));
  } else verifier('J.8 un cas de la parité porte un lieu de dépôt et un client', false, '');
});

section('J.9 Le statut de l’éditeur vient désormais de la BASE (2c-3b-2, cahier 2c-3b §4.7) : un statut inconnu de cette version → forme_base, jamais une exception ni une page');
await sousGarde('J.9', async () => {
  /* Depuis 2c-3b-2, l'aperçu d'un devis prend le statut que rend
     `apercu_du_devis` (et non plus `STATUT` de `legal.js`) : il vient du
     RÉSEAU. Un statut que cette version ne connaît pas (une base plus
     récente, une réponse abîmée) est donc une FORME de la base qu'on ne sait
     pas lire — `{ ok: false, raison: 'forme_base' }`, comme une clé absente
     (J.8) —, jamais l'exception d'`instantaneDuDevis` (« Réessayer » sur un
     échec certain), jamais une page. Un statut CONNU compose, et le même
     statut par le chemin du miroir LÈVE toujours (une faute de programme). */
  const composerAvec = (statut, faits) => {
    try {
      return composerLApercu({ faitsDeLaBase: faits, statut, mode: 'apercu', motifs: null, logo: null }, MAINTENANT, POLICES_ESSAI);
    } catch (e) { return { leve: String(e && e.message) }; }
  };
  const c0 = LES_CAS_INSTANTANE.find((c) => composerAvec('essai', c.base).ok === true);
  const composer = (statut) => composerAvec(statut, c0.base);
  const inconnus = ['essais', null, undefined, '', 'ESSAI', 3].map((x) => [x, composer(x)]);
  const connus = STATUTS_EDITEUR.map((x) => [x, composer(x)]);
  let parLeMiroir;
  try {
    parLeMiroir = composerLApercu({ ...entreesDuMiroir(c0), statut: 'essais', mode: 'apercu', motifs: null, logo: null }, c0.maintenant, POLICES_ESSAI);
  } catch (e) { parLeMiroir = { leve: String(e && e.message) }; }
  verifier('J.9 un statut inconnu rendu par la base (« essais », null, absent, vide, en majuscules, un nombre) → `forme_base` avec son détail ; '
    + 'les quatre statuts connus composent ; le même statut inconnu par le chemin du miroir LÈVE',
  inconnus.every(([, r]) => r && r.ok === false && r.raison === 'forme_base' && typeof r.detail === 'string' && r.detail.includes('statut'))
    && connus.every(([, r]) => r && r.ok === true && typeof r.html === 'string')
    && typeof parLeMiroir.leve === 'string',
  JSON.stringify([inconnus, connus.map(([x, r]) => [x, r && r.ok]), parLeMiroir]).slice(0, 600));
});

/* ================================================================== */
/*  K. LA PAGE D'UN DEVIS VALIDÉ (2c-3b-2, cahier 2c-3b §4)             */
/* ================================================================== */

/* POURQUOI. À partir de 2c-3b, un devis VALIDÉ porte son numéro, sa date, et
   n'a plus la marque « APERÇU ». La règle du cahier (§1, règle 5 ; §4.2) :
   le chemin de l'aperçu reste INCAPABLE de produire une page sans
   « APERÇU » — la page validée passe par une SECONDE porte, avec ses listes
   fermées (`documentDuDevisValide`, `devisHtmlValide`, `tamponnerValide`,
   `fabriquerLeDevisValide`, `composerLeDevisValide`). Et « on valide ce
   qu'on a vu » : la page validée est l'aperçu, à CINQ remplacements près,
   écrits ICI en toutes lettres (K.1). */

/* Le cas K.1 « statut micro » (PT-7) : plus aucune marque visible, comme
   l'éditeur en société. Il n'entre QUE dans K.1 et la référence des pages
   validées — jamais dans le corpus de B.15 (CAS_A) : la référence des pages
   sans logo et `apercu-empreintes.json` gagneraient un cas, et 2c-3b-2 ne
   doit changer aucune page de l'aperçu. */
const NOM_DU_CAS_MICRO = 'statut « micro » (K.1, page validée seulement)';
const CAS_MICRO = cas(NOM_DU_CAS_MICRO, { statut: 'micro' });
/* LES CAS DE LA PAGE VALIDÉE, écrits UNE fois : ceux de B.15 qui ont une page
   (ses refus n'en ont pas), dans l'ordre de B.15, puis le cas « micro ». */
function lesCasValides() {
  const liste = lesCasDeB15().filter((c) => c.r.ok).map((c) => ({ nom: c.nom, i: c.r.instantane, logo: c.logo }));
  liste.push({ nom: NOM_DU_CAS_MICRO, i: instantaneDuDevis(CAS_MICRO.entrees).instantane, logo: null });
  return liste;
}
/* Le nombre de cas de B.15 qui ont une page, EN DUR (cahier §4.5, CT-7 :
   316 moins 13 refus). */
const CAS_DE_B15_AVEC_UNE_PAGE = 303;
/* Le rang des pages validées du contrôle : « 0001 ». */
const RANG_DU_CONTROLE = '0001';
const numeroDuControle = (i) => `DEV-${i.annee}-${RANG_DU_CONTROLE}`;
/* La date, écrite par une formule À NOUS (pas `dateFrancaise`) : le jour de
   l'instantané, « AAAA-MM-JJ » lu comme une chaîne. */
const dateDuControle = (jour) => { const [a, m, j] = String(jour).split('-'); return `${j}/${m}/${a}`; };

/* LES CINQ REMPLACEMENTS (cahier §4.5), EN TOUTES LETTRES. Un remplacement
   remplace CHAQUE occurrence, et compte. */
const R3TER_AVANT = '.marques { margin: 4mm 0 0 0; padding: 2pt 5pt; border: 0.75pt solid #1A1B19; font-weight: 700; '
  + 'break-inside: avoid; page-break-inside: avoid; }';
const REMPLACEMENTS_K1 = (i) => [
  ['R1', '<span class="rang"><span class="gabarit">0000</span><span class="points">····</span></span>', '<span class="rang">0001</span>'],
  ['R2', 'Date : le jour où ce devis sera remis', `Date : ${dateDuControle(i.jour)}`],
  ['R3', '<p class="marque">APERÇU — ce document n’est pas remis</p>', '<p class="marque marque-reservee" aria-hidden="true">&#8203;</p>'],
  ['R3bis', '<div class="marques">', '<div class="marques marques-reservees">'],
  ['R3ter', R3TER_AVANT, `${R3TER_AVANT}\n.marque-reservee { visibility: hidden; }\n.marques-reservees { visibility: hidden; }`],
  ['R4', '<title>Aperçu du devis</title>', `<title>Devis DEV-${i.annee}-0001</title>`],
  ['R5', `n° DEV-${i.annee}-····`, `n° DEV-${i.annee}-0001`],
];
/* COMBIEN DE FOIS CHAQUE REMPLACEMENT A LIEU, PAR CAS (CT-7) : 1 partout pour
   R1, R2, R3, R3 ter, R4, R5 ; R3 bis 0 partout, SAUF les cas où plus
   aucune marque n'est visible, nommés ici. Un remplacement qui ne trouve
   rien là où il est attendu est un ✘ (sinon K.1 passerait sur une page qui
   n'a plus ces morceaux). */
const REMPLACEMENTS_PAR_DEFAUT = Object.freeze({ R1: 1, R2: 1, R3: 1, R3bis: 0, R3ter: 1, R4: 1, R5: 1 });
const REMPLACEMENTS_PAR_CAS = Object.freeze({
  'éditeur en société (plus d’essai)': Object.freeze({ R3bis: 1 }),
  [NOM_DU_CAS_MICRO]: Object.freeze({ R3bis: 1 }),
});
const attenduDuCas = (nom) => ({ ...REMPLACEMENTS_PAR_DEFAUT, ...(REMPLACEMENTS_PAR_CAS[nom] || {}) });

/* L'aperçu d'un cas, une fois les remplacements faits — avec leurs comptes. */
function apercuRemplace(html, i, nom) {
  const attendu = attenduDuCas(nom);
  const vus = {};
  let h = html;
  for (const [cle, avant, apres] of REMPLACEMENTS_K1(i)) {
    const n = h.split(avant).length - 1;
    vus[cle] = attendu[cle] === 0 ? 0 : n;
    if (attendu[cle] !== 0) h = h.split(avant).join(apres);
  }
  return { html: h, vus, attendu, presentsR3bis: html.split('<div class="marques">').length - 1 };
}
/* La page validée d'un cas, et le document. */
const documentValideDu = (x) => documentDuDevisValide(x.i, { logo: x.logo }, { numero: numeroDuControle(x.i), rang: RANG_DU_CONTROLE });

section('K.1 La page validée = l’aperçu, à cinq remplacements près écrits en toutes lettres (cahier 2c-3b §4.5), comptés PAR CAS — dans les trois présentations');
await sousGarde('K.1', async () => {
  const liste = lesCasValides();
  const deB15 = liste.length - 1;
  verifier(`K.1 les cas : les ${CAS_DE_B15_AVEC_UNE_PAGE} de B.15 qui ont une page (316 moins 13 refus, en dur), plus le cas « statut micro »`,
    deB15 === CAS_DE_B15_AVEC_UNE_PAGE && liste[liste.length - 1].nom === NOM_DU_CAS_MICRO, `${deB15} cas de B.15`);
  const fautes = [];
  const comptesFaux = [];
  let pages = 0;
  const nomsAvecR3bis = new Set();
  for (const x of liste) {
    const dA = documentDuDevis(x.i, { logo: x.logo });
    let dV;
    try { dV = documentValideDu(x); } catch (e) { fautes.push(`${x.nom} : documentDuDevisValide LÈVE (${e.message})`); continue; }
    for (const p of PRESENTATIONS_DU_CONTROLE) {
      const a = devisHtml(dA, POLICES_ESSAI, p);
      let v;
      try { v = devisHtmlValide(dV, POLICES_ESSAI, p); } catch (e) { fautes.push(`${x.nom} (${p}) : devisHtmlValide LÈVE (${e.message})`); continue; }
      pages += 1;
      const r = apercuRemplace(a, x.i, x.nom);
      if (!egal(r.vus, r.attendu)) comptesFaux.push(`${x.nom} (${p}) : ${JSON.stringify(r.vus)} au lieu de ${JSON.stringify(r.attendu)}`);
      if (r.presentsR3bis !== 1) comptesFaux.push(`${x.nom} (${p}) : ${r.presentsR3bis} « div.marques » dans l’aperçu`);
      if (r.vus.R3bis) nomsAvecR3bis.add(x.nom);
      if (r.html !== v) fautes.push(`${x.nom} (${p}) : l’aperçu remplacé n’est pas la page validée`);
    }
  }
  verifier(`K.1 chaque remplacement a lieu le nombre de fois écrit PAR CAS (1 pour R1, R2, R3, R3 ter, R4, R5 ; R3 bis : 1 pour `
    + `${Object.keys(REMPLACEMENTS_PAR_CAS).length} cas sans marque visible, 0 ailleurs) — ${pages} pages`,
  comptesFaux.length === 0 && pages === 3 * liste.length, comptesFaux.slice(0, 4).join(' | '));
  verifier(`K.1 l’aperçu remplacé = la page validée, au caractère près, sur les ${pages} pages`, fautes.length === 0 && pages === 3 * liste.length,
    fautes.slice(0, 4).join(' | '));
  verifier('K.1 R3 bis a eu lieu EXACTEMENT pour les cas écrits (« éditeur en société » et « statut micro »), dans les trois présentations',
    egal([...nomsAvecR3bis].sort(), Object.keys(REMPLACEMENTS_PAR_CAS).sort()), JSON.stringify([...nomsAvecR3bis]));
  /* Les morceaux écrits ici = ceux du gabarit (une seule écriture de chaque
     côté, comparée). */
  verifier('K.1 la ligne réservée et les deux règles de la réserve du gabarit = celles écrites ici, en toutes lettres',
    LIGNE_RESERVEE === '<p class="marque marque-reservee" aria-hidden="true">&#8203;</p>'
    && egal([...REGLES_DE_LA_RESERVE], ['.marque-reservee { visibility: hidden; }', '.marques-reservees { visibility: hidden; }'])
    && titreDUnDevisValide('DEV-2026-0001') === 'Devis DEV-2026-0001', '');
});

section('C.6 bis Les marques d’une page VALIDÉE : la ligne réservée toujours, jamais « APERÇU », jamais une boîte vide');
await sousGarde('C.6 bis', async () => {
  const fautes = [];
  let jugees = 0;
  for (const x of lesCasValides()) {
    const dV = documentValideDu(x);
    for (const p of PRESENTATIONS_DU_CONTROLE) {
      const html = devisHtmlValide(dV, POLICES_ESSAI, p);
      const juge = jugerHtml(html, { valide: true });
      jugees += 1;
      if (juge.fautes.length) fautes.push(`${x.nom} (${p}) : ${juge.fautes[0]}`);
      if (html.includes('APERÇU') || html.includes('Aperçu du devis')) fautes.push(`${x.nom} (${p}) : « APERÇU » sur une page validée`);
      /* …ni les quatre points du numéro en attente, nulle part (relecture de
         2c-3b-2, PAGE-8) : une troisième place du numéro ajoutée un jour en
         « ···· » ne doit pas rester sur une page validée. */
      if (html.includes('····')) fautes.push(`${x.nom} (${p}) : « ···· » (le numéro en attente) sur une page validée`);
      const blocs = [];
      parcourir(juge.racine, (n) => { if (n.nom === 'div' && aLaClasse(n, 'marques')) blocs.push(n); });
      if (blocs.length !== 1) { fautes.push(`${x.nom} (${p}) : ${blocs.length} boîtes de marques`); continue; }
      const [b] = blocs;
      const visibles = ['Document d’essai — sans valeur', 'Exemple — données inventées']
        .filter((t, k) => (k === 0 ? x.i.statut === 'essai' : x.i.mode === 'exemple'));
      const enfants = b.enfants.filter((n) => n.nom);
      const premiere = enfants[0];
      const reservee = premiere && premiere.nom === 'p' && aLaClasse(premiere, 'marque') && aLaClasse(premiere, 'marque-reservee')
        && premiere.attributs.some(([a, v]) => a === 'aria-hidden' && v === 'true');
      if (!enfants.length) fautes.push(`${x.nom} (${p}) : une boîte de marques VIDE`);
      if (!reservee) fautes.push(`${x.nom} (${p}) : la ligne réservée n’est pas la première`);
      if (!egal(enfants.slice(1).map(texteDe), visibles)) fautes.push(`${x.nom} (${p}) : ${JSON.stringify(enfants.slice(1).map(texteDe))}`);
      if (aLaClasse(b, 'marques-reservees') !== (visibles.length === 0)) fautes.push(`${x.nom} (${p}) : la boîte réservée`);
      const titre = juge.elements.find((e) => e.nom === 'title');
      if (!titre || texteDe(titre) !== `Devis DEV-${x.i.annee}-0001`) fautes.push(`${x.nom} (${p}) : le titre`);
    }
  }
  verifier(`C.6 bis ${jugees} pages validées : la ligne réservée (invisible, aria-hidden) en premier, puis « Document d’essai — sans valeur » `
    + 'tant que le statut vaut essai, « Exemple » en mode exemple ; jamais « APERÇU » ni « ···· » ; la boîte ENTIÈRE réservée quand plus rien n’est '
    + 'visible ; jamais une boîte vide ; le titre « Devis DEV-AAAA-0001 » ; les mêmes listes positives que l’aperçu',
  fautes.length === 0 && jugees === 3 * lesCasValides().length, fautes.slice(0, 4).join(' | '));
});

section('C.7 bis Le numéro d’une page VALIDÉE, par sa STRUCTURE ; les deux chemins se refusent l’un l’autre');
await sousGarde('C.7 bis', async () => {
  const fautes = [];
  for (const x of lesCasValides()) {
    const dV = documentValideDu(x);
    if (dV.numero.enAttente !== false || dV.numero.rang !== '0001' || dV.numeroAffiche !== numeroDuControle(x.i)
      || dV.marques.apercu !== null || dV.enTete.date !== `Date : ${dateDuControle(x.i.jour)}`) fautes.push(`${x.nom} : le document`);
    const juge = jugerHtml(devisHtmlValide(dV, POLICES_ESSAI, 'epure'), { valide: true });
    const numeros = [];
    parcourir(juge.racine, (n) => { if (n.nom === 'p' && aLaClasse(n, 'numero')) numeros.push(n); });
    const [n] = numeros;
    const [texte, rang, ...reste] = n ? n.enfants : [];
    const forme = numeros.length === 1 && texte && texte.texte === `N° DEV-${x.i.annee}-` && rang && rang.nom === 'span'
      && aLaClasse(rang, 'rang') && !reste.length && rang.enfants.length === 1 && rang.enfants[0].texte === '0001';
    if (!forme) fautes.push(`${x.nom} : ${n ? JSON.stringify(texteDe(n)) : 'aucun numéro'}`);
  }
  verifier('C.7 bis « N° DEV-AAAA- », puis span.rang « 0001 », rien d’autre ; le document « remis » (enAttente faux, rang, date, aucune '
    + 'marque APERÇU)', fautes.length === 0, fautes.slice(0, 4).join(' | '));
  const x = lesCasValides()[0];
  const leveDoc = (valide, i = x.i) => { try { documentDuDevisValide(i, { logo: x.logo }, valide); return false; } catch { return true; } };
  verifier('C.7 bis documentDuDevisValide LÈVE : numéro en attente, sans année, d’une autre année, rang 0000, rang qui ne suit pas le numéro, '
    + 'rien', leveDoc({ numero: 'DEV-2026-····' }) && leveDoc({ numero: 'DEV-26-0001' }) && leveDoc({ numero: `DEV-${x.i.annee + 1}-0001` })
    && leveDoc({ numero: `DEV-${x.i.annee}-0000` }) && leveDoc({ numero: `DEV-${x.i.annee}-0001`, rang: '0002' }) && leveDoc(null)
    && leveDoc({ numero: `DEV-${x.i.annee}-001` }) && !leveDoc({ numero: `DEV-${x.i.annee}-12345` }), '');
  const dA = documentDuDevis(x.i, { logo: x.logo });
  const dV = documentValideDu(x);
  const leveHtml = (d, p = 'epure') => { try { devisHtmlValide(d, POLICES_ESSAI, p); return false; } catch { return true; } };
  verifier('C.7 bis devisHtmlValide LÈVE : un document en attente, un rang mal formé, la marque APERÇU, une présentation inconnue ou absente',
    leveHtml(dA) && leveHtml({ ...dV, numero: { ...dV.numero, rang: '01' } }) && leveHtml({ ...dV, numero: { ...dV.numero, enAttente: true } })
    && leveHtml({ ...dV, marques: { ...dV.marques, apercu: MARQUES.apercu } }) && leveHtml(dV, 'moderne') && leveHtml(dV, null)
    && (() => { try { devisHtmlValide(dV, POLICES_ESSAI); return false; } catch { return true; } })()
    && !leveHtml(dV), '');
  let leveApercu = false;
  try { devisHtml(dV, POLICES_ESSAI); } catch { leveApercu = true; }
  verifier('C.7 bis …et l’aperçu (devisHtml) LÈVE toujours sur un document validé : sa garde reste', leveApercu, '');
  /* Un rang à cinq chiffres ne se contente pas de « ne pas lever » : sa page
     le PORTE (relecture de 2c-3b-2, CTL-1) — « 12345 » dans la boîte du rang,
     dans le titre et dans le « Bon pour accord », jamais « 0001 ». */
  const d5 = documentDuDevisValide(x.i, { logo: x.logo }, { numero: `DEV-${x.i.annee}-12345` });
  const h5 = devisHtmlValide(d5, POLICES_ESSAI, 'epure');
  verifier('C.7 bis un rang à cinq chiffres : la page porte « 12345 » (le rang, le titre, le « Bon pour accord »), jamais « 0001 »',
    d5.numero.rang === '12345' && d5.numeroAffiche === `DEV-${x.i.annee}-12345` && h5.includes('<span class="rang">12345</span>')
    && h5.includes(`<title>Devis DEV-${x.i.annee}-12345</title>`) && h5.includes(`n° DEV-${x.i.annee}-12345`)
    && !h5.includes(`DEV-${x.i.annee}-0001`) && !h5.includes('<span class="rang">0001'),
  (h5.match(/<span class="rang">[^<]*<\/span>/) || ['aucun rang'])[0]);
  verifier('C.7 bis la forme du numéro validé, la même des deux côtés', FORME_DU_NUMERO_VALIDE_DOC.test('DEV-2026-0001')
    && FORME_DU_NUMERO_VALIDE_DOC.test('DEV-2026-10000') && !FORME_DU_NUMERO_VALIDE_DOC.test('DEV-2026-····')
    && !FORME_DU_NUMERO_VALIDE_DOC.test('DEV-2026-001') && String(FORME_DU_NUMERO_VALIDE_DOC) === String(FORME_DU_NUMERO_VALIDE)
    && String(FORME_DU_NUMERO_VALIDE) === String(/^DEV-[0-9]{4}-[0-9]{4,}$/), '');
});

section('E.2 bis Le tampon d’un devis validé : la tête sans « APERÇU », AUCUNE diagonale, son pied ; le contenu d’origine gardé ; le titre');
await sousGarde('E.2 bis', async () => {
  const MARQUES_VALIDE = Object.freeze({ apercu: null, essai: 'Document d’essai — sans valeur', exemple: null });
  const t = await tamponnerValide(PDFLib, TEMOIN, { textes: MARQUES_VALIDE, numeroAffiche: 'DEV-2026-0001', a4: A4 });
  const d = await PDFLib.PDFDocument.load(t.octets);
  const fautes = d.getPages().map((p, k) => {
    const c = contenuDeLaPage(d, p);
    const manque = [];
    if (!contientHex(c, 'Document d’essai — sans valeur')) manque.push('la tête');
    if (!contientHex(c, `Devis DEV-2026-0001 — Page ${k + 1} sur 2`)) manque.push('le pied');
    if (contientHex(c, 'APERÇU') || contientHex(c, 'APERÇU — ce document n’est pas remis')) manque.push('« APERÇU » écrit');
    if (/0\.8191\d*\s+0\.5735\d*\s+-0\.5735\d*\s+0\.8191\d*/.test(c)) manque.push('une rotation de 35°');
    if (/\bgs\b/.test(c)) manque.push('une opacité (gs)');
    if (!new RegExp(`^\\s*q\\b[\\s\\S]*\\(Contenu ${k + 1}\\)[\\s\\S]*\\bQ\\b[\\s\\S]*<${hexWinAnsi('Document d’essai — sans valeur')}>`, 'i').test(c)) {
      manque.push('le contenu d’origine dans q … Q, AVANT le tampon');
    }
    return manque.length ? `page ${k + 1} : ${manque.join(', ')}` : null;
  }).filter(Boolean);
  verifier('E.2 bis sur CHAQUE page : « Document d’essai — sans valeur », « Devis DEV-2026-0001 — Page k sur 2 », aucune diagonale, '
    + 'aucun « APERÇU » ; le contenu d’origine avant, dans q … Q', d.getPageCount() === 2 && fautes.length === 0, fautes.join(' | '));
  verifier('E.2 bis le titre du PDF : « Devis DEV-2026-0001 » (doc.setTitle, après le tampon)', d.getTitle() === 'Devis DEV-2026-0001'
    && titreDuPdfValide('DEV-2026-0001') === 'Devis DEV-2026-0001', String(d.getTitle()));
  /* PT-7 : SANS aucune marque (statut micro, éditeur en société) — ni ligne
     de tête, ni filet, ni Helvetica-Bold ; le pied seul ; aucune exception. */
  const sans = await tamponnerValide(PDFLib, TEMOIN, { textes: { apercu: null, essai: null, exemple: null }, numeroAffiche: 'DEV-2026-10000', a4: A4 });
  const ds = await PDFLib.PDFDocument.load(sans.octets);
  const fautesSans = ds.getPages().map((p, k) => {
    const c = contenuDeLaPage(ds, p);
    const m = [];
    if (/\bre\b/.test(c.split(`(Contenu ${k + 1})`).pop())) m.push('un rectangle (le filet)');
    if (contientHex(c, 'Document d’essai — sans valeur')) m.push('une tête');
    if (!contientHex(c, `Devis DEV-2026-10000 — Page ${k + 1} sur 2`)) m.push('le pied');
    return m.length ? `page ${k + 1} : ${m.join(', ')}` : null;
  }).filter(Boolean);
  /* Les polices posées par le tampon : les dictionnaires /Font du fichier. */
  const basesDesPolices = (doc) => doc.context.enumerateIndirectObjects().map(([, o]) => o)
    .filter((o) => o instanceof PDFLib.PDFDict && o.get(PDFLib.PDFName.of('Type')) === PDFLib.PDFName.of('Font'))
    .map((o) => String(o.get(PDFLib.PDFName.of('BaseFont'))));
  const polices = basesDesPolices(ds);
  const policesAvec = basesDesPolices(d);
  verifier('E.2 bis SANS aucune marque (PT-7) : aucune exception, ni filet ni ligne de tête, le pied seul (« DEV-2026-10000 », un rang à cinq '
    + 'chiffres) ; Helvetica-Bold n’est pas ajoutée (elle l’est, avec une marque)', fautesSans.length === 0 && ds.getPageCount() === 2
    && polices.includes('/Helvetica') && !polices.includes('/Helvetica-Bold') && policesAvec.includes('/Helvetica-Bold'),
  `${fautesSans.join(' | ')} ${JSON.stringify(polices)}`);
  /* La géométrie sans ligne : le pied à la MÊME place que celui de l'aperçu
     (la même formule), sans appeler geometrieDuTampon. */
  const mesures = { largeurTete: (s) => [...s].length * 5, montantTete: 7, largeurPied: (s) => [...s].length * 4, largeurDiagonale: 300,
    montantDiagonale: 52 };
  const boite = { x: 0, y: 0, largeur: 595.28, hauteur: 841.89 };
  const pied = 'Devis DEV-2026-0001 — Page 1 sur 2';
  const gA = geometrieDuTampon({ boite, mesures, lignes: ['Document d’essai — sans valeur'], pied, a4: A4 });
  const gV0 = geometrieDuTamponValide({ boite, mesures, lignes: [], pied, a4: A4 });
  const gV1 = geometrieDuTamponValide({ boite, mesures, lignes: ['Document d’essai — sans valeur'], pied, a4: A4 });
  verifier('E.2 bis la géométrie validée : sans ligne, filet nul, aucune ligne, le pied à la place de celui de l’aperçu ; avec une ligne, le '
    + 'filet et les lignes de l’aperçu, et JAMAIS de diagonale', gV0.filet === null && gV0.lignes.length === 0 && egal(gV0.pied, gA.pied)
    && egal(gV1.filet, gA.filet) && egal(gV1.lignes, gA.lignes) && egal(gV1.pied, gA.pied) && !('diagonale' in gV0) && !('diagonale' in gV1),
  JSON.stringify([gV0, gA.pied]));
});

section('E.2 ter Le pied d’un devis validé sur un document de DOUZE pages : « Page k sur 12 », k de 1 à 12, jamais plafonné (CTL-3)');
await sousGarde('E.2 ter', async () => {
  /* POURQUOI (relecture de 2c-3b-2, CTL-3, MESURÉ). Le témoin a deux pages,
     Tv en a quatre, E.2 bis deux : un pied plafonné à « Page 9 » dans le
     tampon validé, puis l'entrée 6 de CODES_DU_TAMPON_VALIDE récrite et un
     `--figer`, laissaient `verifier-apercu` et `npm run verifier` verts. Une
     table écrite dans le contrôle ne garde que ce qu'on n'y récrit pas ; ceci
     garde le COMPORTEMENT, sans aucune table : un vrai tamponnage de douze
     pages, et le pied de CHACUNE, lu dans le flux de la page. */
  const douze = await pdfTemoin({ pages: 12 });
  const t = await tamponnerValide(PDFLib, douze, { textes: { apercu: null, essai: 'Document d’essai — sans valeur', exemple: null },
    numeroAffiche: 'DEV-2026-12345', a4: A4 });
  const d = await PDFLib.PDFDocument.load(t.octets);
  const fautes = d.getPages().map((pg, k) => {
    const c = contenuDeLaPage(d, pg);
    const m = [];
    if (!contientHex(c, `Devis DEV-2026-12345 — Page ${k + 1} sur 12`)) m.push('le pied');
    if (!contientHex(c, 'Document d’essai — sans valeur')) m.push('la tête');
    if (!c.includes(`(Contenu ${k + 1})`)) m.push('le contenu d’origine');
    return m.length ? `page ${k + 1} : ${m.join(', ')}` : null;
  }).filter(Boolean);
  verifier('E.2 ter douze pages tamponnées : « Devis DEV-2026-12345 — Page k sur 12 » sur CHAQUE page (k = 1 à 12), la tête et le contenu '
    + 'd’origine gardés', d.getPageCount() === 12 && fautes.length === 0, fautes.join(' | '));
});

section('E.4 bis Les textes du tampon validé : une liste FERMÉE, sans « APERÇU », et le numéro ÉCRIT seulement');
await sousGarde('E.4 bis', async () => {
  const VALIDE = { apercu: null, essai: 'Document d’essai — sans valeur', exemple: null };
  const refus = [];
  for (const [nom, o] of [
    ['la marque « APERÇU »', { textes: { ...VALIDE, apercu: 'APERÇU — ce document n’est pas remis' } }],
    ['la marque « APERÇU » changée', { textes: { ...VALIDE, apercu: 'Aperçu' } }],
    ['un nom à la place de la marque d’essai', { textes: { ...VALIDE, essai: 'Mme TÉMOIN' } }],
    ['une clé de plus', { textes: { ...VALIDE, client: 'Mme TÉMOIN' } }],
    ['le numéro en attente', { numeroAffiche: 'DEV-2026-····' }],
    ['un rang à trois chiffres', { numeroAffiche: 'DEV-2026-001' }],
    ['une année à deux chiffres', { numeroAffiche: 'DEV-26-0001' }],
    ['rien comme numéro', { numeroAffiche: null }],
  ]) {
    const e = await levee(() => tamponnerValide(PDFLib, TEMOIN, { textes: VALIDE, numeroAffiche: 'DEV-2026-0001', a4: A4, ...o }));
    if (!e || e.code !== 'hors_liste') refus.push(`${nom} (${e ? e.code : 'passé'})`);
  }
  verifier('E.4 bis hors de la liste fermée — « APERÇU », un nom, une clé de plus, le numéro en attente ou mal formé : LÈVE « hors_liste »',
    refus.length === 0, refus.join(' | '));
  const vide = await levee(() => tamponnerValide(PDFLib, ZERO_PAGE, { textes: VALIDE, numeroAffiche: 'DEV-2026-0001', a4: A4 }));
  verifier('E.4 bis un PDF de zéro page : LÈVE « vide »', !!vide && vide.code === 'vide', vide && vide.code);
  verifier('E.4 bis marquesDeLaTeteValide, en littéraux (une liste VIDE quand plus rien n’est visible)',
    egal(marquesDeLaTeteValide(VALIDE), ['Document d’essai — sans valeur'])
    && egal(marquesDeLaTeteValide({ ...VALIDE, exemple: 'Exemple — données inventées' }), ['Document d’essai — sans valeur',
      'Exemple — données inventées'])
    && egal(marquesDeLaTeteValide({ apercu: null, essai: null, exemple: null }), [])
    && FORME_DU_NUMERO_VALIDE.test('DEV-2026-0001') && !FORME_DU_NUMERO_VALIDE.test('DEV-2026-····') && !FORME_DU_NUMERO.test('DEV-2026-0001'),
  '');
  /* Le tampon de l'aperçu ne bouge pas : il refuse toujours un numéro écrit
     et l'absence de « APERÇU ». */
  const a1 = await levee(() => tamponEssai(TEMOIN, { numeroAffiche: 'DEV-2026-0001' }));
  const a2 = await levee(() => tamponEssai(TEMOIN, { textes: VALIDE }));
  verifier('E.4 bis …et le tampon de l’aperçu refuse toujours un numéro écrit, et une page sans « APERÇU »',
    !!a1 && a1.code === 'hors_liste' && !!a2 && a2.code === 'hors_liste', `${a1 && a1.code} ${a2 && a2.code}`);
});

/* LES OUTILS SIMULÉS DE LA FABRICATION VALIDÉE : ceux de F, plus le dossier
   des devis validés et l'écriture du fichier voisin. */
const DOSSIER_VALIDES = 'file:///cache/devis-valides';
function creerOutilsValides(o = {}) {
  const f = creerOutils(o);
  f.outils.dossierValides = DOSSIER_VALIDES;
  f.outils.ecrireTexte = async (uri, texte) => {
    f.appels.push(['ecrireTexte', uri]);
    if (o.ecrireTexte) return o.ecrireTexte(uri, texte);
    if (!f.dossiers.has(uri.slice(0, uri.lastIndexOf('/')))) throw new Error('le dossier n’existe pas');
    f.fichiers.set(uri, texte);
    return undefined;
  };
  (o.retirerValides || []).forEach((k) => { delete f.outils[k]; });
  return f;
}
const VOISIN = Object.freeze({ devis_id: '11111111-2222-4333-8444-555555555555', empreinte: 'a'.repeat(32), versions: { composition: 5, gabarit: 6 } });
const fabriquerValideEssai = (fab, o = {}) => fab.fabriquerLeDevisValide({
  html: '<!doctype html>', textes: { apercu: null, essai: 'Document d’essai — sans valeur', exemple: null }, numeroAffiche: 'DEV-2026-0001',
  voisin: VOISIN, ...o,
});

section('F.8 La fabrication d’un devis validé : sous le MÊME verrou, SANS purge, dans devis-valides/ sous un nom neuf, avec son fichier voisin');
await sousGarde('F.8', async () => {
  const f = creerOutilsValides({ fichiers: [[`${DOSSIER_APERCU}/affiche.pdf`, TEMOIN], [`${DOSSIER_IMPRESSION}/vieux.pdf`, TEMOIN]] });
  const fab = creerFabrique(f.outils);
  const r = await fabriquerValideEssai(fab);
  const nom = `${DOSSIER_VALIDES}/${VOISIN.devis_id}-${MAINTENANT}`;
  verifier('F.8 réussi : le PDF dans devis-valides/<devis_id>-<n>.pdf, son voisin <devis_id>-<n>.json à côté, deux pages',
    r.ok === true && r.uri === `${nom}.pdf` && r.uriVoisin === `${nom}.json` && f.fichiers.has(r.uri) && f.fichiers.has(r.uriVoisin)
    && r.pages === 2 && r.octets === f.fichiers.get(r.uri).length, JSON.stringify({ ...r, polices: undefined }));
  verifier('F.8 AUCUNE purge : l’aperçu affiché (apercu-devis/affiche.pdf) et le vieux brut restent ; SEUL le brut lu est effacé',
    f.fichiers.has(`${DOSSIER_APERCU}/affiche.pdf`) && f.fichiers.has(`${DOSSIER_IMPRESSION}/vieux.pdf`)
    && !f.fichiers.has(`${DOSSIER_IMPRESSION}/brut-1.pdf`) && r.brutEncoreLa === false
    && !f.appels.some(([n]) => n === 'lister')
    && egal(f.appels.filter(([n]) => n === 'effacer').map(([, u]) => u), [`${DOSSIER_IMPRESSION}/brut-1.pdf`]),
  JSON.stringify(f.appels.filter(([n]) => n === 'effacer' || n === 'lister')));
  const voisin = JSON.parse(f.fichiers.get(r.uriVoisin));
  verifier('F.8 le fichier voisin : devis_id, l’empreinte du bloc, les versions, la taille du PDF — rien d’autre',
    egal(voisin, { devis_id: VOISIN.devis_id, empreinte: VOISIN.empreinte, versions: VOISIN.versions, octets: r.octets }), JSON.stringify(voisin));
  const relu = await PDFLib.PDFDocument.load(f.fichiers.get(r.uri));
  const c2 = contenuDeLaPage(relu, relu.getPage(1));
  verifier('F.8 le fichier rangé est marqué par le tampon VALIDÉ (« Devis DEV-2026-0001 — Page 2 sur 2 », aucun « APERÇU »), titré',
    contientHex(c2, 'Devis DEV-2026-0001 — Page 2 sur 2') && !contientHex(c2, 'APERÇU') && relu.getTitle() === 'Devis DEV-2026-0001', '');
  verifier('F.8 les durées, sans « purge »', egal(Object.keys(r.durees).sort(), ['ecriture', 'marque', 'miseEnPage', 'relecture', 'total']),
    JSON.stringify(r.durees));
  /* Un nom NEUF à chaque fabrication, même à la même heure (PT-4). */
  const r2 = await fabriquerValideEssai(fab);
  verifier('F.8 une seconde fabrication à la même heure : un AUTRE nom (le premier fichier reste), jamais le même fichier réécrit',
    r2.ok && r2.uri !== r.uri && r2.uri === `${DOSSIER_VALIDES}/${VOISIN.devis_id}-${MAINTENANT + 1}.pdf` && f.fichiers.has(r.uri), r2.uri);
  /* Le refus : sans dossier, sans voisin, un identifiant qui n'est pas un
     nom de fichier, sans `ecrireTexte`. */
  const refus = [];
  for (const [quoi, outils, o] of [
    ['sans dossier', creerOutilsValides({ retirerValides: ['dossierValides'] }), {}],
    ['sans écriture du voisin', creerOutilsValides({ retirerValides: ['ecrireTexte'] }), {}],
    ['sans voisin', creerOutilsValides(), { voisin: null }],
    ['un identifiant avec une barre', creerOutilsValides(), { voisin: { ...VOISIN, devis_id: '../apercu-devis/x' } }],
  ]) {
    const x = await fabriquerValideEssai(creerFabrique(outils.outils), o);
    if (x.ok || x.etape !== 'module' || x.phrase !== PHRASES_DU_DEVIS_VALIDE.module || outils.appels.some(([n]) => n === 'imprimer')) {
      refus.push(`${quoi} : ${JSON.stringify(x)}`);
    }
  }
  /* 2c-3b-4b (plan v2 §B.3, PAGE-4, EN LE DÉCIDANT) : sa phrase est celle
     du DEVIS VALIDÉ (`PHRASES_DU_DEVIS_VALIDE.module`, qui dit que le devis
     reste validé), plus celle de l'aperçu. */
  verifier('F.8 refusé AVANT toute impression : sans dossier, sans écriture du voisin, sans voisin, un identifiant qui sortirait du dossier '
    + '— avec la phrase du module d’un DEVIS VALIDÉ (2c-3b-4b, PAGE-4)',
    refus.length === 0, refus.join(' | '));
  /* …et les DEUX refus du module dans la chaîne (2c-3b-4b, PAGE-4) : des
     outils qui manquent, pdf-lib absent du paquet ou planté à son
     chargement. Le devis validé dit ses phrases à lui ; l'aperçu, avec les
     MÊMES faux outils, garde les siennes. */
  const modules = [];
  for (const [quoi, retire, pdfLib, valide, apercu] of [
    ['un outil absent', ['imprimer'], undefined, PHRASES_DU_DEVIS_VALIDE.module, PHRASES_DE_LA_FABRICATION.module],
    ['pdf-lib absent du paquet', [], { absent: true, erreur: new Error('Cannot find module \'@cantoo/pdf-lib\'') },
      PHRASES_DU_DEVIS_VALIDE.moduleAbsent, PHRASES_DE_LA_FABRICATION.moduleAbsent],
    ['pdf-lib planté à son chargement', [], { absent: true, erreur: new Error('SyntaxError: au chargement') },
      PHRASES_DU_DEVIS_VALIDE.module, PHRASES_DE_LA_FABRICATION.module],
  ]) {
    const ov = creerOutilsValides();
    const oa = creerOutils();
    for (const o of [ov, oa]) {
      retire.forEach((k) => { delete o.outils[k]; });
      if (pdfLib !== undefined) o.outils.pdfLib = pdfLib;
    }
    const rv = await fabriquerValideEssai(creerFabrique(ov.outils));
    const ra = await fabriquerEssai(creerFabrique(oa.outils));
    if (rv.ok || rv.etape !== 'module' || rv.phrase !== valide || ov.appels.some(([n]) => n === 'imprimer')) {
      modules.push(`${quoi} (devis validé) : ${JSON.stringify(rv)}`);
    }
    if (ra.ok || ra.etape !== 'module' || ra.phrase !== apercu) modules.push(`${quoi} (aperçu) : ${JSON.stringify(ra)}`);
  }
  verifier('F.8 le module d’un devis validé — un outil absent, pdf-lib absent du paquet ou planté : SES phrases (« Votre devis, lui, reste '
    + 'validé »), jamais « un aperçu » ; l’aperçu garde les siennes (2c-3b-4b, PAGE-4)', modules.length === 0, modules.join(' | '));
  /* L'écriture du voisin qui échoue : les DEUX fichiers effacés. */
  const fe = creerOutilsValides({ ecrireTexte: () => { throw new Error('disque plein'); } });
  const re = await fabriquerValideEssai(creerFabrique(fe.outils));
  verifier('F.8 le voisin qui ne s’écrit pas : refus « écriture » (sa phrase à lui), et AUCUN fichier laissé dans devis-valides/',
    !re.ok && re.etape === 'écriture' && re.phrase === PHRASES_DU_DEVIS_VALIDE.ecriture
    && ![...fe.fichiers.keys()].some((u) => u.startsWith(`${DOSSIER_VALIDES}/`)), JSON.stringify(re));
  /* …et quand l'écriture du voisin a COMMENCÉ — le fichier créé, puis
     l'erreur (relecture de 2c-3b-2, TEL-5, MESURÉ) : le faux d'au-dessus
     lève AVANT de créer le fichier, donc « aucun fichier laissé » y était
     vrai pour la mauvaise raison, et un effacement qui ne visait plus que
     le PDF passait. Ici, les DEUX effacés, le voisin commencé compris. */
  let fc = null;
  fc = creerOutilsValides({ ecrireTexte: (uri) => { fc.fichiers.set(uri, '{"devis_'); throw new Error('disque plein'); } });
  const rc = await fabriquerValideEssai(creerFabrique(fc.outils));
  const effaces = fc.appels.filter(([n]) => n === 'effacer').map(([, u]) => u);
  verifier('F.8 le voisin COMMENCÉ puis en échec (le fichier créé, puis l’erreur) : refus « écriture », le PDF ET le voisin effacés, rien '
    + 'laissé dans devis-valides/', !rc.ok && rc.etape === 'écriture' && effaces.some((u) => u.endsWith('.json') && u.startsWith(`${DOSSIER_VALIDES}/`))
    && effaces.some((u) => u.endsWith('.pdf') && u.startsWith(`${DOSSIER_VALIDES}/`))
    && ![...fc.fichiers.keys()].some((u) => u.startsWith(`${DOSSIER_VALIDES}/`)), JSON.stringify({ rc, effaces }));
  /* La marque qui lève : sa phrase à lui (pas « aperçu »). */
  const fm = creerOutilsValides();
  const rm = await fabriquerValideEssai(creerFabrique(fm.outils), { numeroAffiche: 'DEV-2026-····' });
  verifier('F.8 une marque refusée : « [marque sur chaque page] » avec la phrase du devis validé, le brut effacé',
    !rm.ok && rm.etape === 'marque' && rm.phrase === PHRASES_DU_DEVIS_VALIDE.marque && !fm.fichiers.has(`${DOSSIER_IMPRESSION}/brut-1.pdf`),
    JSON.stringify(rm));
  /* 2c-3b-4b (plan v2 §B.3, PAGE-4, EN LE DÉCIDANT) : deux phrases de plus,
     celles du module — textes du plan, à montrer au propriétaire. Aucune ne
     dit « aperçu ». */
  verifier('F.8 les phrases du devis validé, en toutes lettres (2c-3b-4b : le module, et le module absent du paquet) — aucune ne dit '
    + '« aperçu » ; les outils requis = ceux de l’aperçu, plus ecrireTexte',
    egal(PHRASES_DU_DEVIS_VALIDE, {
      marque: '[marque sur chaque page] Le document n’a pas pu être marqué sur chaque page : il n’est pas fabriqué.',
      ecriture: '[écriture] Le document n’a pas pu être enregistré sur le téléphone.',
      module: '[module] Cette version d’Opus ne sait pas encore fabriquer ce document : mettez Opus à jour. Votre devis, lui, reste validé.',
      moduleAbsent: '[module] Le module des PDF manque à ce paquet d’Opus : sur l’ordinateur, arrêtez le serveur (Ctrl+C), lancez « npm ci », '
        + 'puis « npx expo start -c ». Votre devis, lui, reste validé.',
    }) && Object.values(PHRASES_DU_DEVIS_VALIDE).every((t) => !/aperçu/i.test(t))
    && egal(OUTILS_REQUIS_VALIDE, [...OUTILS_REQUIS, 'ecrireTexte']), '');
  /* Un exemple d'Opus Dev (`provisoire`) : avec les aperçus, sans voisin. */
  const fp = creerOutilsValides({ retirerValides: ['dossierValides', 'ecrireTexte'] });
  const rp = await fabriquerValideEssai(creerFabrique(fp.outils), { voisin: null, provisoire: true });
  verifier('F.8 un exemple (provisoire) : le PDF validé va avec les aperçus (apercu-devis/), sans fichier voisin, sans purge',
    rp.ok && rp.uri === `${DOSSIER_APERCU}/id-1.pdf` && rp.uriVoisin === null && !fp.appels.some(([n]) => n === 'lister'), JSON.stringify(rp.uri));
  /* LE MÊME VERROU : un aperçu et un devis validé demandés coup sur coup —
     une mise en page à la fois. */
  const enAttente = [];
  const fv = creerOutilsValides({
    imprimer: (options, fichiers) => new Promise((resoudre) => {
      enAttente.push(() => { const uri = `${DOSSIER_IMPRESSION}/brut-${enAttente.length}.pdf`; fichiers.set(uri, TEMOIN); resoudre({ uri, numberOfPages: 2 }); });
    }),
  });
  const fabV = creerFabrique(fv.outils);
  const pA = fabriquerEssai(fabV);
  const pV = fabriquerValideEssai(fabV);
  await vider();
  const unSeul = fv.appels.filter(([n]) => n === 'imprimer').length === 1;
  enAttente[0]();
  await vider();
  const deuxiemeApres = fv.appels.filter(([n]) => n === 'imprimer').length === 2;
  enAttente[1]();
  const [ra, rv] = await Promise.all([pA, pV]);
  verifier('F.8 le MÊME verrou : un aperçu et un devis validé demandés coup sur coup, une mise en page à la fois ; les deux réussis',
    unSeul && deuxiemeApres && ra.ok && rv.ok && fv.fichiers.has(rv.uri), JSON.stringify([unSeul, deuxiemeApres, ra.ok, rv.ok]));
});

section('F.9 La purge de l’aperçu ne touche JAMAIS devis-valides/ (cahier 2c-3b §4.4)');
await sousGarde('F.9', async () => {
  const garde = [[`${DOSSIER_VALIDES}/d-1.pdf`, TEMOIN], [`${DOSSIER_VALIDES}/d-1.json`, '{}']];
  const f = creerOutilsValides({ fichiers: [...garde, [`${DOSSIER_APERCU}/a.pdf`, TEMOIN], [`${DOSSIER_IMPRESSION}/x.pdf`, TEMOIN]] });
  const fab = creerFabrique(f.outils);
  const n = fab.purger();
  const r = await fabriquerEssai(fab);
  verifier('F.9 purger() puis un aperçu entier : les fichiers de devis-valides/ restent ; ceux de l’aperçu et de l’impression partent',
    n === 2 && r.ok && garde.every(([u]) => f.fichiers.has(u)) && !f.fichiers.has(`${DOSSIER_APERCU}/a.pdf`)
    && !f.appels.some(([nom, u]) => nom === 'lister' && String(u).startsWith(DOSSIER_VALIDES)), JSON.stringify([...f.fichiers.keys()]));
  /* Le texte de `purger` ne nomme ni le dossier ni l'outil des devis validés. */
  const code = sansCommentaires(lire('src/lib/fabrication-apercu.js'));
  const i = code.indexOf('const purger = () => {');
  const corps = i < 0 ? '' : code.slice(i, code.indexOf('\n  };', i));
  verifier('F.9 le corps de purger() ne nomme ni « dossierValides » ni « devis-valides »', !!corps && !/dossierValides|devis-valides|Valides/.test(corps),
    corps.slice(0, 200));
});

/* LES FAITS D'UN BLOC FIGÉ, pour K.2 à K.4 : ceux que la base a rendus pour
   les cas de `cas-instantane.json` (la forme exacte du bloc figé). */
const CAS_INSTANTANE_K = JSON.parse(lire('supabase/cas-instantane.json')).cas;
const blocDe = (base, o = {}) => ({ devis_id: base.devis.id, instantane: base, statut_document: 'essai', composition: VERSION_COMPOSITION,
  gabarit: VERSION_GABARIT, ...o });
const devisDe = (base, numero = `DEV-${base.annee}-0001`) => ({ id: base.devis.id, numero });

section('K.2 Un bloc figé d’une AUTRE version n’est jamais composé : la phrase, mot pour mot — plus ancien ou plus récent, deux phrases');
await sousGarde('K.2', async () => {
  const P = await chargerPolices();
  const base = CAS_INSTANTANE_K[0].base;
  const PHRASE = 'Cette version d’Opus ne sait pas refaire ce document : il a été validé avec une autre version. Votre devis, lui, reste '
    + 'validé ; son numéro et ce qu’il contient sont gardés. Une version d’Opus qui sait refaire ce document n’existe plus sur ce téléphone : '
    + 'vous pouvez le garder tel quel, ou le supprimer.';
  /* UN BLOC PLUS RÉCENT (relecture de 2c-3b-2, PAGE-3, MESURÉ) : la même
     phrase que pour un bloc plus ancien lui disait que ce qui le refait
     « n’existe plus », et proposait de le SUPPRIMER — alors qu'une mise à
     jour d'Opus suffit, et qu'un devis validé supprimé laisse un trou dans
     la numérotation (Q2). Sa phrase à lui, sans « supprimer ». */
  const PHRASE_RECENTE = 'Ce devis a été validé avec une version d’Opus plus récente que celle de ce téléphone : mettez Opus à jour pour '
    + 'refaire ce document. Votre devis, lui, reste validé ; son numéro et ce qu’il contient sont gardés.';
  const refus = [];
  for (const [quoi, o, phrase] of [
    ['instantané 2', { instantane: { ...base, version: 2 } }, PHRASE],
    ['composition 4', { composition: 4 }, PHRASE],
    ['gabarit 5', { gabarit: 5 }, PHRASE],
    ['instantané 4', { instantane: { ...base, version: 4 } }, PHRASE_RECENTE],
    ['composition 6', { composition: 6 }, PHRASE_RECENTE],
    ['gabarit 7', { gabarit: 7 }, PHRASE_RECENTE],
    ['composition 4 et gabarit 7 (plus récent sur un point)', { composition: 4, gabarit: 7 }, PHRASE_RECENTE],
    /* Une version ABSENTE n'est ni plus ancienne ni plus récente : un bloc
       abîmé. La relecture voulait la refuser en `forme_base` ; la garde
       coûtait trop au paquet publié (la marge du .hbc iOS passait sous
       15 000 octets) — elle reçoit la phrase d'un bloc plus ancien, comme
       avant, et la garde attend (docs/A-FAIRE.md, après 2c-3b-2). */
    ['gabarit absent', { gabarit: null }, PHRASE],
  ]) {
    const r = composerLeDevisValide({ bloc: blocDe(base, o), devis: devisDe(base), logo: null }, P.POLICES_DEVIS);
    if (r.ok || r.raison !== 'versions' || r.phrase !== phrase || 'html' in r || 'document' in r
      || !egal(r.versions.application, { instantane: VERSION_INSTANTANE, composition: VERSION_COMPOSITION, gabarit: VERSION_GABARIT })) {
      refus.push(`${quoi} : ${JSON.stringify(r).slice(0, 120)}`);
    }
  }
  verifier('K.2 instantané 2, composition 4, gabarit 5 (plus anciens) ou absent : la phrase du cahier ; instantané 4, composition 6, gabarit 7 (plus '
    + 'récents, même sur un seul point) : « mettez Opus à jour », sans « supprimer » — refus « versions », mot pour mot, rien de composé, les '
    + 'versions du bloc et de l’application dites', refus.length === 0 && PHRASE_DES_VERSIONS === PHRASE
    && PHRASE_DES_VERSIONS_PLUS_RECENTES === PHRASE_RECENTE && !PHRASE_RECENTE.includes('supprimer'), refus.join(' | '));
  /* Un statut du bloc inconnu de cette version : un refus `forme_base`
     (PAGE-5, CTL-6), comme pour l'aperçu (J.9) — jamais une exception, qui
     ferait proposer « Réessayer » sur un échec certain. */
  const abimes = [];
  for (const [quoi, o] of [
    ['statut « association »', { statut_document: 'association' }], ['statut absent', { statut_document: null }],
    ['statut « ESSAI »', { statut_document: 'ESSAI' }], ['statut 42', { statut_document: 42 }],
  ]) {
    let r;
    try { r = composerLeDevisValide({ bloc: blocDe(base, o), devis: devisDe(base), logo: null }, P.POLICES_DEVIS); } catch (e) { r = { leve: e.message }; }
    if (!r || r.ok || r.raison !== 'forme_base' || 'html' in r || typeof r.detail !== 'string') abimes.push(`${quoi} : ${JSON.stringify(r).slice(0, 120)}`);
  }
  verifier('K.2 un statut du bloc inconnu (« association », absent, « ESSAI », 42) : refus « forme_base » avec son détail, rien de composé, '
    + 'aucune exception', abimes.length === 0, abimes.join(' | '));
  const ok = composerLeDevisValide({ bloc: blocDe(base), devis: devisDe(base), logo: null }, P.POLICES_DEVIS);
  verifier('K.2 contre-épreuve : dans les versions de l’application, la page validée se compose (sans « APERÇU », avec son numéro)',
    ok.ok && !ok.html.includes('APERÇU') && ok.html.includes('<span class="rang">0001</span>') && ok.numeroAffiche === `DEV-${base.annee}-0001`
    && ok.textes.apercu === null, JSON.stringify(ok).slice(0, 200));
  const autre = composerLeDevisValide({ bloc: { ...blocDe(base), devis_id: 'autre-devis' }, devis: devisDe(base), logo: null }, P.POLICES_DEVIS);
  verifier('K.2 un bloc qui n’est pas celui du devis : refus « forme_base », rien de composé', !autre.ok && autre.raison === 'forme_base'
    && !('html' in autre), JSON.stringify(autre));
  /* La présentation : lue dans le BLOC — vide → Épuré ; inconnue → refus. */
  const sous = (presentation) => composerLeDevisValide({ bloc: blocDe({ ...base, emetteur: { ...base.emetteur, presentation_devis: presentation } }),
    devis: devisDe(base), logo: null }, P.POLICES_DEVIS);
  const [vide, classique, inconnue] = [null, 'classique', 'moderne'].map(sous);
  verifier('K.2 la présentation du bloc : vide → « Épuré », « classique » → Classique ; inconnue → refus « presentation_inconnue », jamais devinée',
    vide.ok && vide.presentation === 'epure' && classique.ok && classique.presentation === 'classique' && !inconnue.ok
    && inconnue.raison === 'presentation_inconnue', JSON.stringify([vide.presentation, classique.presentation, inconnue]));
});

section('K.3 Un logo illisible REFUSE la page validée (jamais la page sans logo) : une phrase PAR CAUSE, mot pour mot');
await sousGarde('K.3', async () => {
  const P = await chargerPolices();
  const caseLogo = CAS_INSTANTANE_K.find((k) => k.base.emetteur && k.base.emetteur.logo_chemin);
  const base = caseLogo.base;
  const chemin = base.emetteur.logo_chemin;
  const PHRASES = {
    reseau: 'Votre logo n’a pas pu être lu : le document n’est pas rangé. Réessayez dans un moment ; votre devis, lui, reste validé.',
    introuvable: 'Votre logo n’existe plus dans votre espace privé : ce document ne peut plus être fabriqué avec lui. Votre devis, lui, reste '
      + 'validé ; vous pouvez le garder tel quel, ou le supprimer.',
    illisible: 'Votre logo ne peut plus être lu correctement : ce document ne peut plus être fabriqué avec lui. Votre devis, lui, reste validé ; '
      + 'vous pouvez le garder tel quel, ou le supprimer.',
  };
  const avec = (logo) => composerLeDevisValide({ bloc: blocDe(base), devis: devisDe(base), logo }, P.POLICES_DEVIS);
  const typeDuChemin = /\.png$/.test(chemin) ? 'png' : 'jpg';
  const LU = typeDuChemin === 'png' ? LOGOS.PNG_OPAQUE : LOGOS.JPEG;
  const tronque = Buffer.from(LU, 'base64');
  const unOctetDeMoins = tronque.subarray(0, tronque.length - 1).toString('base64');
  const fautes = [];
  for (const [quoi, logo, genre] of [
    ['adresse (réseau)', { chemin, echec: 'adresse' }, 'reseau'],
    ['téléchargement', { chemin, echec: 'telechargement' }, 'reseau'],
    ['délai', { chemin, echec: 'delai' }, 'reseau'],
    ['introuvable (404)', { chemin, echec: 'introuvable' }, 'introuvable'],
    ['trop gros', { chemin, echec: 'taille' }, 'illisible'],
    ['lecture', { chemin, echec: 'lecture' }, 'illisible'],
    ['tronqué d’un octet', { chemin, base64: unOctetDeMoins }, 'illisible'],
    ['pas une image', { chemin, base64: LOGOS.TEXTE }, 'illisible'],
    ['un PNG tronqué (en-tête seul)', { chemin, base64: LOGOS.PNG_TRONQUE }, 'illisible'],
  ]) {
    const r = avec(logo);
    if (r.ok || r.raison !== 'logo' || r.genre !== genre || r.phrase !== PHRASES[genre] || 'html' in r) fautes.push(`${quoi} : ${JSON.stringify(r).slice(0, 140)}`);
  }
  verifier('K.3 réseau, délai : « Réessayez dans un moment » ; introuvable : « n’existe plus » ; trop gros, illisible, TRONQUÉ d’un octet : '
    + '« ne peut plus être lu correctement » — refus « logo », rien de composé', fautes.length === 0 && egal(PHRASES_DU_LOGO_VALIDE, PHRASES),
  fautes.join(' | '));
  const lu = avec({ chemin, base64: LU });
  verifier('K.3 contre-épreuve : le logo lu, ENTIER — la page validée porte UN logo', lu.ok && (lu.html.match(/<img\b/g) || []).length === 1
    && !!lu.document.logo, JSON.stringify(lu).slice(0, 160));
  const leve = (logo, b = base) => { try { composerLeDevisValide({ bloc: blocDe(b), devis: devisDe(b), logo }, P.POLICES_DEVIS); return false; } catch { return true; } };
  const sansChemin = CAS_INSTANTANE_K.find((k) => k.base.emetteur && !k.base.emetteur.logo_chemin).base;
  let sansCle = false;
  try { composerLeDevisValide({ bloc: blocDe(base), devis: devisDe(base) }, P.POLICES_DEVIS); } catch { sansCle = true; }
  verifier('K.3 une faute de programmation LÈVE : la clé « logo » absente, null quand la fiche figée a un logo, un autre chemin, une cause '
    + 'inconnue (« demonstration », « sans_chemin »), un logo sans logo_chemin',
  sansCle && leve(null) && leve({ chemin: 'pro-1/logo-1764950400001.png', base64: LU }) && leve({ chemin, echec: 'demonstration' })
    && leve({ chemin, echec: 'sans_chemin' }) && leve({ chemin: 'x', base64: LU }, sansChemin), '');
  verifier('K.3 les causes, rangées sous leurs trois phrases, en toutes lettres', egal(CAUSES_DU_LOGO_VALIDE, {
    adresse: 'reseau', telechargement: 'reseau', delai: 'reseau', reseau: 'reseau', introuvable: 'introuvable',
    taille: 'illisible', lecture: 'illisible', tronque: 'illisible', illisible: 'illisible',
  }), '');
});

section('K.4 La date d’une page validée est celle de l’INSTANTANÉ figé, jamais celle du téléphone');
await sousGarde('K.4', async () => {
  const P = await chargerPolices();
  const base = CAS_INSTANTANE_K[0].base;
  const avecJour = (jour) => composerLeDevisValide({ bloc: blocDe({ ...base, jour, annee: Number(jour.slice(0, 4)) }),
    devis: devisDe({ ...base, annee: Number(jour.slice(0, 4)) }), logo: null }, P.POLICES_DEVIS);
  const a = avecJour('2025-03-07');
  const b = avecJour('2027-12-31');
  const dateDuTelephone = Date.now;
  let c = null;
  try {
    Date.now = () => Date.UTC(2031, 0, 1);
    c = avecJour('2025-03-07');
  } finally { Date.now = dateDuTelephone; }
  verifier('K.4 « Date : 07/03/2025 » et « Date : 31/12/2027 », lues dans l’instantané ; l’horloge du téléphone changée n’y fait rien',
    a.ok && b.ok && c.ok && a.html.includes('<p>Date : 07/03/2025</p>') && b.html.includes('<p>Date : 31/12/2027</p>') && a.html === c.html
    && a.html.includes('DEV-2025-0001') && b.html.includes('DEV-2027-0001'), '');
  /* …ET JAMAIS CELLE DE L'HORODATAGE DE LA REMISE (banc final de 2c-3b-2,
     S33 bis, MESURÉ) : aucun cas ne donnait à la composition un devis qui
     porte `remis_le` — les données des cas K n'ont que `id` et `numero` —,
     donc une page datée par `devis.remis_le` (coupé à dix caractères)
     passait K.1, K.4 et tout le contrôle au vert. Or `remis_le` est en UTC :
     un devis validé à 0 h 30 à Paris le 07/03/2025 porte
     « 2025-03-06T23:30:00+00:00 », et sa page dirait le 06/03, la veille du
     jour que la base a figé. Le devis du cas porte l'horodatage sous ses
     DEUX noms (la ligne de la base, `remis_le` ; et `remisLe`, celui de
     `rowToDevis`), le bloc aussi : la page doit être, au caractère près,
     celle du même devis sans horodatage. */
  const minuit = composerLeDevisValide({
    bloc: blocDe({ ...base, jour: '2025-03-07', annee: 2025 }, { remis_le: '2025-03-06T23:30:00+00:00', remisLe: '2025-03-06T23:30:00+00:00' }),
    devis: { ...devisDe({ ...base, annee: 2025 }), remis_le: '2025-03-06T23:30:00+00:00', remisLe: '2025-03-06T23:30:00+00:00' },
    logo: null,
  }, P.POLICES_DEVIS);
  verifier('K.4 un devis validé à 0 h 30 à Paris (son horodatage remis_le, en UTC, tombe la veille) : « Date : 07/03/2025 », le jour de '
    + 'l’instantané, et la même page que sans horodatage (S33 bis)',
  minuit.ok && minuit.html.includes('<p>Date : 07/03/2025</p>') && !minuit.html.includes('06/03/2025') && minuit.html === a.html,
  minuit.ok ? `${(minuit.html.match(/<p>Date : [^<]*<\/p>/) || ['aucune date'])[0]}` : JSON.stringify(minuit).slice(0, 200));
});

section('K.7 Les marques d’une page validée suivent le STATUT DU BLOC, par la porte de la composition, dans les deux modes (PAGE-1, CTL-2)');
await sousGarde('K.7', async () => {
  /* POURQUOI (relecture de 2c-3b-2, PAGE-1 et CTL-2, MESURÉ). Tous les
     blocs que les contrôles passaient à `composerLeDevisValide` étaient en
     statut « essai » ; K.1, C.6 bis et la référence validée composent par
     `documentDuDevisValide`, une autre porte. Le statut écrit en dur à
     « essai » dans `composerLeDevisValide` laissait donc `verifier-apercu`
     et `npm run verifier` verts : le jour où `statut_d_opus()` quittera
     « essai », chaque devis validé aurait imprimé « Document d’essai — sans
     valeur ». Ici, le MÊME bloc est composé sous les QUATRE statuts que la
     base permet (`devis_figes.statut_document`), en mode « apercu » (un vrai
     devis validé : aucune présentation passée, celle du bloc) ET en mode
     « exemple », et jugé par un oracle écrit en toutes lettres. */
  const P = await chargerPolices();
  const base = CAS_INSTANTANE_K[0].base;
  const ESSAI = 'Document d’essai — sans valeur';
  const EXEMPLE = 'Exemple — données inventées';
  const fautes = [];
  let composees = 0;
  for (const mode of ['apercu', 'exemple']) {
    for (const statut of ['essai', 'particulier', 'micro', 'societe']) {
      const quoi = `${mode}/${statut}`;
      const r = composerLeDevisValide({ bloc: blocDe(base, { statut_document: statut }), devis: devisDe(base), logo: null }, P.POLICES_DEVIS,
        { mode });
      if (!r.ok) { fautes.push(`${quoi} : refus ${JSON.stringify(r).slice(0, 120)}`); continue; }
      composees += 1;
      /* (b) L'ORACLE, en toutes lettres : la marque d'essai si et seulement
         si le statut vaut « essai » ; celle de l'exemple si et seulement si
         le mode vaut « exemple » ; jamais « APERÇU ». */
      const attendues = [statut === 'essai' ? ESSAI : null, mode === 'exemple' ? EXEMPLE : null].filter(Boolean);
      const textesAttendus = { apercu: null, essai: statut === 'essai' ? ESSAI : null, exemple: mode === 'exemple' ? EXEMPLE : null };
      if (!egal(r.textes, textesAttendus)) fautes.push(`${quoi} : les textes ${JSON.stringify(r.textes)}`);
      const visibles = [...r.html.matchAll(/<p class="marque">([^<]*)<\/p>/g)].map((m) => m[1]);
      if (!egal(visibles, attendues)) fautes.push(`${quoi} : les marques de la page ${JSON.stringify(visibles)}`);
      if ((statut === 'essai') !== r.html.includes(ESSAI)) fautes.push(`${quoi} : « ${ESSAI} » ${r.html.includes(ESSAI) ? 'présent' : 'absent'}`);
      const reservee = r.html.includes('<div class="marques marques-reservees">');
      if (reservee !== (attendues.length === 0)) fautes.push(`${quoi} : la boîte ${reservee ? 'réservée' : 'visible'}`);
      if (r.html.includes('APERÇU')) fautes.push(`${quoi} : « APERÇU »`);
      /* (c) Les textes passés au tampon (`textes`, que la séance lui donne)
         sont les marques du document, et ce que la tête du PDF écrira est ce
         que la page montre. */
      if (!egal(r.textes, r.document.marques)) fautes.push(`${quoi} : les textes du tampon ne sont pas les marques du document`);
      if (!egal(marquesDeLaTeteValide(r.textes), visibles)) fautes.push(`${quoi} : la tête du tampon ${JSON.stringify(marquesDeLaTeteValide(r.textes))}`);
      /* (a) La même page que la porte du bas, depuis l'instantané jugé avec
         CE statut et CE mode (la présentation : celle du bloc, « Épuré »). */
      const juge = instantaneDeLaBase(base, { statut, mode });
      const attendu = juge.ok ? devisHtmlValide(documentDuDevisValide(juge.instantane, { logo: null }, { numero: devisDe(base).numero }),
        P.POLICES_DEVIS, 'epure') : null;
      if (r.presentation !== 'epure' || r.html !== attendu) fautes.push(`${quoi} : la page n’est pas celle de la porte du bas`);
    }
  }
  verifier('K.7 le même bloc sous les quatre statuts de la base, en mode « apercu » et « exemple » : « Document d’essai — sans valeur » '
    + 'SI ET SEULEMENT SI « essai », « Exemple » si et seulement si « exemple », la boîte réservée quand plus rien n’est visible, les textes '
    + 'du tampon = les marques de la page, et la page = celle de la porte du bas', fautes.length === 0 && composees === 8,
  `${composees} composées ; ${fautes.slice(0, 4).join(' | ')}`);
});

section('K.8 Le numéro d’un devis validé : celui du DEVIS, passé par la porte de la composition — pas seulement « 0001 » (CTL-1)');
await sousGarde('K.8', async () => {
  /* POURQUOI (relecture de 2c-3b-2, CTL-1, MESURÉ). Toutes les pages de K,
     de G.7 et du témoin portaient « 0001 » : un `composerLeDevisValide` qui
     passait toujours « DEV-<année>-0001 », ou un document qui figeait le
     numéro et le rang à « 0001 », laissaient `verifier-apercu` et
     `npm run verifier` verts — seule `mesure-apercu`, lancée à la main, les
     voyait. Ici, deux autres numéros, dont un rang à cinq chiffres. On vise
     EXACTEMENT « DEV-AAAA-0001 » et la boîte du rang « 0001 » : « 0001 » tout
     court apparaît ailleurs (le SIRET de l'exemple finit par « 00014 »). */
  const P = await chargerPolices();
  const base = CAS_INSTANTANE_K[0].base;
  const fautes = [];
  for (const rang of ['0042', '12345']) {
    const numero = `DEV-${base.annee}-${rang}`;
    const r = composerLeDevisValide({ bloc: blocDe(base), devis: devisDe(base, numero), logo: null }, P.POLICES_DEVIS);
    if (!r.ok) { fautes.push(`${rang} : refus ${JSON.stringify(r).slice(0, 120)}`); continue; }
    const ok = r.numeroAffiche === numero && r.document.numero.rang === rang && r.document.numero.enAttente === false
      && r.html.includes(`<span class="rang">${rang}</span>`) && r.html.includes(`<title>Devis ${numero}</title>`)
      && r.html.includes(`Bon pour accord sur le devis n° ${numero}`)
      && !r.html.includes(`DEV-${base.annee}-0001`) && !r.html.includes('<span class="rang">0001') && !r.html.includes('····');
    if (!ok) fautes.push(`${rang} : ${(r.html.match(/<span class="rang">[^<]*<\/span>/) || ['aucun rang'])[0]}, ${r.numeroAffiche}`);
    /* Et le pied que le tampon écrira : « Devis <numéro> — Page k sur N »,
       le numéro que la composition rend. */
    const t = await tamponnerValide(PDFLib, TEMOIN, { textes: r.textes, numeroAffiche: r.numeroAffiche, a4: A4 });
    const d = await PDFLib.PDFDocument.load(t.octets);
    const pieds = d.getPages().map((pg, k) => contientHex(contenuDeLaPage(d, pg), `Devis ${numero} — Page ${k + 1} sur 2`));
    if (!pieds.every(Boolean) || d.getTitle() !== `Devis ${numero}`) fautes.push(`${rang} : le pied ou le titre du PDF (${d.getTitle()})`);
  }
  verifier('K.8 « DEV-AAAA-0042 » et « DEV-AAAA-12345 » par composerLeDevisValide : la boîte du rang, le titre, le « Bon pour accord », le '
    + 'pied et le titre du PDF portent CE numéro ; jamais « DEV-AAAA-0001 », ni la boîte « 0001 », ni « ···· »', fautes.length === 0,
  fautes.join(' | '));
});

section('K.5 Les versions que la base accepte (rendus_acceptes(), schema.sql) CONTIENNENT celles de l’application');
await sousGarde('K.5', async () => {
  const schema = lire('supabase/schema.sql');
  const definitions = schema.match(/create\s+or\s+replace\s+function\s+public\.rendus_acceptes\s*\(/gi) || [];
  const m = /create\s+or\s+replace\s+function\s+public\.rendus_acceptes\s*\(\s*\)[^$]*?\$\$\s*select\s+'(\[[^']*\])'::jsonb\s*\$\$/i
    .exec(schema);
  let accepte = null;
  try { accepte = m ? JSON.parse(m[1]) : null; } catch { accepte = null; }
  const triplet = { instantane: VERSION_INSTANTANE, composition: VERSIONS_DU_RENDU.composition, gabarit: VERSIONS_DU_RENDU.gabarit };
  verifier(`K.5 le littéral de rendus_acceptes() se lit (${m ? m[1] : 'introuvable'}), défini UNE fois, et contient ${JSON.stringify(triplet)} : `
    + 'une application dont la base refuserait les versions ne doit pas partir',
  definitions.length === 1 && Array.isArray(accepte) && accepte.some((x) => egal(x, triplet)), JSON.stringify([definitions.length, accepte]));
});

/* ================================================================== */
/*  K.1 bis LA RÉFÉRENCE DES PAGES VALIDÉES (cahier 2c-3b §4.5)          */
/* ================================================================== */

/* POURQUOI : K.1 prouve que la page validée est l'aperçu à cinq
   remplacements près — AUJOURD'HUI. Le jour où l'aperçu changera (une
   décision du propriétaire, une version montée), K.1 suivra ; la page d'un
   devis DÉJÀ validé, elle, ne doit pas bouger. Ce fichier la garde pour de
   bon, comme les deux autres références : le SHA-256 de chaque page
   validée (les mêmes cas que K.1, dans les trois présentations), et le
   SHA-256 du fichier, EMPREINTE_DES_PAGES_VALIDEES, écrit EN DUR en tête de
   ce contrôle. Il ne s'écrit que par `--figer-reference-validees` (jamais
   en CI), seulement si la constante vaut `null` DANS LE DIFF, et jamais
   par-dessus une page qui y est déjà et qui aurait changé. */
const FICHIER_REFERENCE_VALIDEES = 'scripts/donnees/apercu-pages-validees.json';
const EN_TETE_REFERENCE_VALIDEES = 'Les pages d’un devis VALIDÉ (2c-3b-2, cahier 2c-3b §4.1) : le numéro « DEV-AAAA-0001 », la date de '
  + 'l’instantané, la ligne réservée à la place de « APERÇU », la boîte réservée quand plus aucune marque n’est visible, le titre '
  + '« Devis DEV-AAAA-0001 » — les cas de B.15 qui ont une page, plus le cas « statut micro », dans les trois présentations. Figées le '
  + '11/12/2026 sans avoir été vues sur l’iPhone. Les changer est une décision du propriétaire. ENGENDRÉ par « npm run verifier-apercu -- '
  + '--figer-reference-validees », qui ne l’écrit que si EMPREINTE_DES_PAGES_VALIDEES vaut null dans scripts/verifier-apercu.mjs, où le '
  + 'SHA-256 de ce fichier est écrit en dur. Ni --figer, ni --figer-reference, ni rien d’autre ne le récrit.';

section(`K.1 bis La référence des pages validées : ${FIGER_REFERENCE_VALIDEES ? '--figer-reference-validees (écrite seulement si EMPREINTE_DES_PAGES_VALIDEES vaut null)'
  : `${FICHIER_REFERENCE_VALIDEES}, protégé par son SHA-256 écrit en dur`} — ce qu’aucun --figer ne régénère`);
await sousGarde('K.1 bis', async () => {
  const P = await chargerPolices();
  const pages = new Map();
  for (const x of lesCasValides()) {
    const dV = documentValideDu(x);
    pages.set(x.nom, Object.fromEntries(PRESENTATIONS_DU_CONTROLE.map((p) => [p, sha256(devisHtmlValide(dV, P.POLICES_DEVIS, p))])));
  }
  if (FIGER_REFERENCE_VALIDEES) {
    if (process.env.CI) {
      verifier('K.1 bis --figer-reference-validees ne tourne jamais en CI : la référence se refait sur un poste, par une décision', false, 'CI');
      return;
    }
    if (EMPREINTE_DES_PAGES_VALIDEES !== null) {
      verifier('K.1 bis --figer-reference-validees REFUSE tant que EMPREINTE_DES_PAGES_VALIDEES n’est pas null : refaire la référence est une '
        + 'DÉCISION du propriétaire — mettez la constante à null DANS LE DIFF de scripts/verifier-apercu.mjs, relancez, puis recopiez '
        + 'l’empreinte imprimée', false, `EMPREINTE_DES_PAGES_VALIDEES = '${EMPREINTE_DES_PAGES_VALIDEES}'`);
      return;
    }
    if (!egal(presentationsDuGabarit(), [...PRESENTATIONS_DU_CONTROLE])) {
      verifier('K.1 bis --figer-reference-validees REFUSE : le gabarit ne rend pas exactement epure, classique, compact — RIEN n’est écrit',
        false, presentationsDuGabarit().join(', '));
      return;
    }
    let ancien = null;
    if (existsSync(FICHIER_REFERENCE_VALIDEES)) {
      try { ancien = JSON.parse(lire(FICHIER_REFERENCE_VALIDEES)); } catch (er) {
        verifier('K.1 bis --figer-reference-validees : le fichier existant se lit (sinon RIEN n’est écrit : supprimez-le, dans le diff)', false, er.message);
        return;
      }
      if (!ancien || !ancien.cas || typeof ancien.cas !== 'object' || Array.isArray(ancien.cas)) {
        verifier('K.1 bis --figer-reference-validees : le fichier existant a la forme d’une référence (un objet « cas ») — sinon RIEN n’est '
          + 'écrit : supprimez-le, dans le diff', false, 'pas d’objet « cas »');
        return;
      }
    }
    const fautes = [];
    for (const [nom, anciennes] of Object.entries((ancien && ancien.cas) || {})) {
      if (!pages.has(nom)) { fautes.push(`${nom} : ce cas ne se compose plus`); continue; }
      for (const [p, v] of Object.entries(anciennes || {})) if (pages.get(nom)[p] !== v) fautes.push(`${nom} (${p}) : la page a changé`);
    }
    verifier('K.1 bis --figer-reference-validees : aucune page déjà dans le fichier n’a changé, aucun cas n’a disparu (sinon RIEN n’est écrit ; '
      + 'changer une page validée est une décision du propriétaire : supprimez le fichier dans le diff, puis relancez)', fautes.length === 0,
    fautes.slice(0, 6).join(' | '));
    if (fautes.length) return;
    const texte = ecrireReference(Object.fromEntries(pages), EN_TETE_REFERENCE_VALIDEES);
    writeFileSync(FICHIER_REFERENCE_VALIDEES, texte);
    console.log(`  ✎ ${FICHIER_REFERENCE_VALIDEES} écrit : ${pages.size} cas × ${PRESENTATIONS_DU_CONTROLE.length} présentations. Recopiez son `
      + `empreinte dans scripts/verifier-apercu.mjs : const EMPREINTE_DES_PAGES_VALIDEES = '${sha256(sansRetourChariot(texte))}';`);
  }
  const texte = existsSync(FICHIER_REFERENCE_VALIDEES) ? lire(FICHIER_REFERENCE_VALIDEES) : null;
  verifier(`K.1 bis ${FICHIER_REFERENCE_VALIDEES} existe (le refaire est une décision du propriétaire)`, texte !== null, 'absent');
  if (texte === null) return;
  const empreinte = sha256(sansRetourChariot(texte));
  verifier('K.1 bis son SHA-256 = EMPREINTE_DES_PAGES_VALIDEES, écrite en dur dans ce contrôle',
    typeof EMPREINTE_DES_PAGES_VALIDEES === 'string' && EMPREINTE_SHA256.test(EMPREINTE_DES_PAGES_VALIDEES) && empreinte === EMPREINTE_DES_PAGES_VALIDEES,
    EMPREINTE_DES_PAGES_VALIDEES === null ? `la constante vaut null : recopiez « ${empreinte} »`
      : `le fichier a ${empreinte}, la constante ${EMPREINTE_DES_PAGES_VALIDEES} — ces pages sont une décision du propriétaire`);
  let ref = null;
  try { ref = JSON.parse(texte); } catch (er) { verifier('K.1 bis le fichier se lit (JSON)', false, er.message); return; }
  const cas = ref && ref.cas && typeof ref.cas === 'object' && !Array.isArray(ref.cas) ? ref.cas : {};
  const noms = Object.keys(cas);
  verifier(`K.1 bis son en-tête dit la décision ; il porte EXACTEMENT les ${pages.size} cas de la page validée, dans leur ordre, chacun dans les `
    + 'trois présentations (epure, classique, compact) : un cas retiré ou ajouté rougit', ref._ === EN_TETE_REFERENCE_VALIDEES
    && egal(noms, [...pages.keys()]) && noms.every((n) => egal(Object.keys(cas[n] || {}), ['epure', 'classique', 'compact'])),
  `${noms.length} cas dans le fichier, ${pages.size} attendus`);
  const fautes = [];
  for (const nom of noms) {
    for (const [p, v] of Object.entries(cas[nom] || {})) if (!pages.has(nom) || pages.get(nom)[p] !== v) fautes.push(`${nom} (${p})`);
  }
  verifier(`K.1 bis les ${noms.length * 3} pages validées du fichier = celles d’aujourd’hui, au caractère près`, fautes.length === 0 && noms.length > 0,
    `${fautes.length} écart(s) : ${fautes.slice(0, 5).join(' | ')} — ces pages sont une décision du propriétaire, pas la réparation de ce contrôle`);
  verifier('K.1 bis le fichier est, au caractère près, ce que --figer-reference-validees écrit', sansRetourChariot(texte) === ecrireReference(cas,
    EN_TETE_REFERENCE_VALIDEES), 'le fichier n’est pas sous la forme qu’écrit --figer-reference-validees');
});

section(`B.15 Les empreintes (K8) : instantané, document, page, tampon — ${FIGER ? 'FIGÉES (--figer)' : 'comparées à scripts/donnees/apercu-empreintes.json'}`);
await sousGarde('B.15', async () => {
  const { actuel, doublons } = await empreintesActuelles();
  verifier('B.15 chaque cas a un nom à lui (sinon deux empreintes se recouvriraient)', doublons.length === 0, doublons.join(' | '));
  /* LA LISTE FERMÉE des clés de `versions` (2c-3b, étape 0, cahier §2.1,
     point 1) : l'objet calculé a EXACTEMENT ces clés — une de plus, une de
     moins, et ce que B.15 garde aurait changé sans être décidé. */
  const clesActuelles = Object.keys(actuel.versions);
  verifier(`B.15 l’objet « versions » a exactement les clés de CLES_DE_VERSION (${CLES_DE_VERSION.join(', ')}) : aucune de plus, `
    + 'aucune de moins — ajouter ou retirer une clé se décide, dans la liste fermée, avec sa raison',
  egal([...clesActuelles].sort(), [...CLES_DE_VERSION].sort()) && new Set(CLES_DE_VERSION).size === CLES_DE_VERSION.length,
  `hors de la liste : ${clesActuelles.filter((k) => !CLES_DE_VERSION.includes(k)).join(', ') || '—'} ; manquantes : `
    + `${CLES_DE_VERSION.filter((k) => !clesActuelles.includes(k)).join(', ') || '—'}`);
  /* `gabarit_code` est l'empreinte des JETONS de `devis-html.js`, jamais de
     son texte (cahier §2.1, point 2 ; CT-10 ; le sabotage S0-7) : éprouvé
     ici sur le VRAI fichier. Une ligne vide, un commentaire de bloc et de
     ligne, une ré-indentation, des fins de ligne CRLF et un mot changé dans
     un commentaire de JSDoc ne la changent pas ; la première couleur de
     `PALETTE_PAPIER` changée d'un chiffre, si ; et VERSION_GABARIT changé
     aussi (il est écrit dans ce fichier). */
  const texteDuGabarit = lire(FICHIER_DU_GABARIT);
  const codeDuGabarit = empreinteDuCode(texteDuGabarit, 'devis-html.js');
  const memeCode = (t) => empreinteDuCode(t, 'devis-html.js') === codeDuGabarit;
  const premiereCouleur = (texteDuGabarit.match(/PALETTE_PAPIER = Object\.freeze\(\{[^}]*?'(#[0-9A-Fa-f]{6})'/) || [])[1];
  const autreCouleur = premiereCouleur && `${premiereCouleur.slice(0, 6)}${premiereCouleur[6] === '0' ? '1' : '0'}`;
  const variantesSansEffet = {
    /* Posés juste avant `export const VERSION_GABARIT`, hors de tout
       commentaire : posé dans la JSDoc du haut, un « fin de commentaire »
       fermerait celle-ci, et le fichier ne se lirait plus. */
    'une ligne vide': texteDuGabarit.replace('export const VERSION_GABARIT', '\nexport const VERSION_GABARIT'),
    'un commentaire de ligne': texteDuGabarit.replace('export const VERSION_GABARIT', '// un commentaire ajouté\nexport const VERSION_GABARIT'),
    'un commentaire de bloc': texteDuGabarit.replace('export const VERSION_GABARIT',
      '/* un commentaire ajouté */ export const VERSION_GABARIT'),
    'une ré-indentation': texteDuGabarit.replace(/\n {2}(?=\S)/g, '\n    '),
    'des fins de ligne CRLF': texteDuGabarit.replace(/\r?\n/g, '\r\n'),
    'un mot d’une JSDoc': texteDuGabarit.replace('/**', '/** mot ajouté'),
  };
  const sansEffet = Object.entries(variantesSansEffet).filter(([, t]) => t !== texteDuGabarit && !memeCode(t)).map(([n]) => n);
  const nonAppliquees = Object.entries(variantesSansEffet).filter(([, t]) => t === texteDuGabarit).map(([n]) => n);
  const avecEffet = {
    'la première couleur de PALETTE_PAPIER': premiereCouleur ? texteDuGabarit.replace(`'${premiereCouleur}'`, `'${autreCouleur}'`) : texteDuGabarit,
    'VERSION_GABARIT': texteDuGabarit.replace(/export const VERSION_GABARIT = (\d+);/, (m, n) => `export const VERSION_GABARIT = ${Number(n) + 1};`),
  };
  const sansChangement = Object.entries(avecEffet).filter(([, t]) => t === texteDuGabarit || memeCode(t)).map(([n]) => n);
  verifier('B.15 « gabarit_code » est l’empreinte des JETONS de devis-html.js, pas de son texte : une ligne vide, un commentaire, une '
    + 'ré-indentation, des fins de ligne CRLF, un mot d’une JSDoc ne la changent pas ; une couleur de PALETTE_PAPIER ou VERSION_GABARIT, si ; '
    + 'et la clé de B.15 est bien celle-là',
  actuel.versions.gabarit_code === codeDuGabarit && sansEffet.length === 0 && nonAppliquees.length === 0 && sansChangement.length === 0
    && /^[0-9a-f]{64}$/.test(codeDuGabarit),
  `changent la clé à tort : ${sansEffet.join(', ') || '—'} ; non appliquées : ${nonAppliquees.join(', ') || '—'} ; `
    + `ne la changent pas : ${sansChangement.join(', ') || '—'} ; clé de B.15 ${String(actuel.versions.gabarit_code).slice(0, 12)}, `
    + `recalculée ${codeDuGabarit.slice(0, 12)}`);
  /* LA GARDE DES AJOUTS VIDES (étape 0 de M2, ECT-21 a) : chaque
     `AJOUTS_VIDES_*` déclaré dans ce fichier est au registre
     (`LES_AJOUTS_VIDES`), et chacune de ses valeurs est `null` ou `[]` —
     écrit EN DUR, jugé avant tout `--figer` : un « ajout vide » qui ne l'est
     pas ne s'écrit jamais. */
  const declares = [...new Set([...sansCommentaires(lire('scripts/verifier-apercu.mjs'))
    .matchAll(/\b(?:const|let|var)\s+(AJOUTS_VIDES_[A-Z0-9_]+)\b/g)].map((m) => m[1]))].sort();
  const auRegistre = Object.keys(LES_AJOUTS_VIDES).sort();
  const pasVides = Object.entries(LES_AJOUTS_VIDES).flatMap(([n, o]) => Object.entries(o)
    .filter(([, v]) => !(v === null || (Array.isArray(v) && v.length === 0))).map(([k, v]) => `${n}.${k} = ${JSON.stringify(v)}`));
  /* …et le registre ne se CONTOURNE pas (épreuve des corrections, 06/12) :
     un objet écrit en place — `sansLesClesVides(k.devis, { ...AJOUTS_VIDES_DES_CAS_REMISE,
     numero: 'DEV-2026-0001' })` — retirait une valeur NON vide sans passer
     par le registre, donc sans sa garde « null ou [] », et B.15 restait vert.
     Chaque appel passe une constante DU registre, nommée seule ; il y en a
     exactement trois (les entrées et le devis brut d'un cas A, le devis d'un
     cas de cas-remise.json). Et chaque `sansLesClesVides(` écrit compte,
     même un appel aux parenthèses imbriquées, que la lecture des arguments
     ne voit pas : il ne peut pas s'ajouter sans changer le compte. */
  const sourceDuRegistre = sansCommentaires(lire('scripts/verifier-apercu.mjs'));
  const appelsEcrits = (sourceDuRegistre.match(/\bsansLesClesVides\(/g) || []).length;
  const appelsDuRegistre = [...sourceDuRegistre
    .matchAll(/\bsansLesClesVides\(([^()]*)\)/g)].map((m) => m[1].split(',').slice(1).join(',').trim());
  const appelsHorsRegistre = appelsDuRegistre.filter((a) => !Object.keys(LES_AJOUTS_VIDES).includes(a));
  const gardeDesAjouts = egal(declares, auRegistre) && declares.length >= 2 && pasVides.length === 0
    && appelsEcrits === 3 && appelsDuRegistre.length === 3 && appelsHorsRegistre.length === 0;
  verifier(`B.15 les ajouts vides sont VIDES : chacun des ${declares.length} AJOUTS_VIDES_* déclarés est au registre (LES_AJOUTS_VIDES), `
    + 'et chacune de leurs valeurs est null ou [] — sinon une valeur déclarée « vide » rendrait des données changées « inchangées » ; '
    + 'et chaque appel de sansLesClesVides passe une constante du registre, jamais un objet écrit en place',
  gardeDesAjouts, `déclarés : ${declares.join(', ')} ; au registre : ${auRegistre.join(', ')} ; pas vides : ${pasVides.join(' | ') || '—'} ; appels de sansLesClesVides : ${appelsEcrits} écrits, ${appelsDuRegistre.length} lus, hors registre : ${appelsHorsRegistre.join(' | ') || '—'}`);
  /* LA TABLE DES CODES DU GABARIT (CTL-1 de la relecture de l'étape 0) :
     jugée sur les versions CALCULÉES, jamais sur le fichier figé, AVANT tout
     `--figer` — un fichier retouché, un numéro monté puis redescendu, ou un
     fichier supprimé n'y changent rien. */
  const refusDeLaTable = ecartsALaTableDuGabarit(actuel.versions);
  verifier(`B.15 le code du gabarit est celui que la table CODES_DU_GABARIT donne à VERSION_GABARIT ${actuel.versions.gabarit}, et ce `
    + 'numéro est le plus grand de la table (une page ne change jamais sous le même numéro, un numéro ne redescend jamais ; la table '
    + 'est écrite dans ce contrôle, pas dans le fichier figé qu’on régénère)',
  refusDeLaTable.length === 0, refusDeLaTable.join(' | '));
  /* …et son entrée 5 est celle de `878aeb6`, écrite en toutes lettres une
     seconde fois : une entrée existante ne change jamais (une garde de
     l'oubli : changer les deux se voit dans le diff du contrôle). */
  verifier('B.15 l’entrée 5 de CODES_DU_GABARIT est le code du gabarit de 878aeb6 (40fefb0ffdbf…) : une entrée existante ne change '
    + 'jamais', CODES_DU_GABARIT[5] === '40fefb0ffdbf6b4b089272780deccdcf55f72a331e8a5da0b42aad409aac06d9', String(CODES_DU_GABARIT[5]));
  /* …et les entrées 6 des DEUX tables (2c-3b-2), écrites une seconde fois
     (relecture de 2c-3b-2, CTL-3) : la même garde de l'oubli. Ce qui garde
     vraiment le tampon validé est son comportement (E.2 ter, douze pages) ;
     ceci rend visible, dans le diff, qu'on récrit une entrée existante. */
  verifier('B.15 les entrées 6 de CODES_DU_GABARIT (a5266070…) et de CODES_DU_TAMPON_VALIDE (0e372564…), le jour de leur naissance '
    + '(11/12/2026) : une entrée existante ne change jamais',
  CODES_DU_GABARIT[6] === 'a5266070f00fb4655d61d0a9e036a9cc93b28b9e8ed8a487fcf64db1b9cbe948'
    && CODES_DU_TAMPON_VALIDE[6] === '0e3725649c44cd231a0a59c81e41e5713765dfa0e926eaef40cac9e758e91fcf',
  `${String(CODES_DU_GABARIT[6])} ${String(CODES_DU_TAMPON_VALIDE[6])}`);
  /* LA TABLE DES CODES DU TAMPON VALIDÉ (banc final de 2c-3b-2) : jugée,
     comme celle du gabarit, sur les versions CALCULÉES, avant tout
     `--figer`. */
  const refusDuTamponValide = ecartsALaTableDuTamponValide(actuel.versions);
  verifier(`B.15 le code du tampon d’un devis validé est celui que la table CODES_DU_TAMPON_VALIDE donne à VERSION_GABARIT `
    + `${actuel.versions.gabarit}, et ce numéro est le plus grand de la table (un fichier figé supprimé, ou un numéro monté puis `
    + 'redescendu, n’y changent rien : la table est écrite dans ce contrôle)',
  refusDuTamponValide.length === 0, refusDuTamponValide.join(' | '));
  const nbCas = Object.keys(actuel.cas).length;
  const ancien = existsSync(FICHIER_EMPREINTES) ? JSON.parse(lire(FICHIER_EMPREINTES)) : null;
  if (FIGER) {
    if (process.env.CI) {
      verifier('B.15 --figer ne tourne jamais en CI : les empreintes se figent sur un poste, et leur diff se relit', false, 'CI');
      return;
    }
    if (!gardeDesAjouts) return;
    /* Une table refuse : rien n'est écrit, même un « premier --figer ». */
    if (refusDeLaTable.length || refusDuTamponValide.length) return;
    const { permis, interdits } = ancien ? ecartsDesEmpreintes(ancien, actuel) : { permis: ['premier --figer'], interdits: [] };
    verifier('B.15 --figer : aucune empreinte ne change sous la même version, et les données d’aucun cas ancien ne changent (une '
      + 'EMPREINTE qui change : montez VERSION_COMPOSITION, VERSION_GABARIT ou VERSION_INSTANTANE, et relisez pourquoi ; des DONNÉES qui '
      + 'changent : monter une version n’y fait rien — une colonne vide apprise s’écrit au registre des ajouts vides (AJOUTS_VIDES_*), '
      + 'des données qui changent pour de bon font un cas nouveau ; ne supprimez jamais la référence des pages pour en sortir)',
    interdits.length === 0, interdits.slice(0, 6).join(' | '));
    if (interdits.length) return;
    writeFileSync(FICHIER_EMPREINTES, ecrireEmpreintes(actuel));
    console.log(`  ✎ ${FICHIER_EMPREINTES} écrit : ${nbCas} cas, ${Object.keys(actuel.tampons).length} tampons — `
      + `${permis.length ? `${permis.length} différence(s) : ${permis.slice(0, 5).join(' ; ')}${permis.length > 5 ? ' ; …' : ''}` : 'rien n’a changé'}.`);
    return;
  }
  verifier(`B.15 ${FICHIER_EMPREINTES} existe (sinon : npm run verifier-apercu -- --figer)`, !!ancien, '');
  if (!ancien) return;
  verifier('B.15 son en-tête dit qu’il est engendré', ancien._ === EN_TETE_EMPREINTES, String(ancien._));
  /* Le fichier figé a EXACTEMENT les clés de CLES_DE_VERSION (cahier §2.1,
     point 1). Sans `--figer`, l'amorçage ne vaut pas : un fichier sans
     `gabarit_code` rougit ici, et c'est `--figer` qui l'y écrit, une fois. */
  const clesDuFichier = Object.keys(ancien.versions || {});
  verifier('B.15 le fichier figé a exactement les clés de CLES_DE_VERSION (sinon : une clé hors de la liste fermée, ou une clé '
    + 'qui n’a pas été figée — npm run verifier-apercu -- --figer, et relisez le diff)',
  egal([...clesDuFichier].sort(), [...CLES_DE_VERSION].sort()),
  `hors de la liste : ${clesDuFichier.filter((k) => !CLES_DE_VERSION.includes(k)).join(', ') || '—'} ; manquantes : `
    + `${CLES_DE_VERSION.filter((k) => !clesDuFichier.includes(k)).join(', ') || '—'}`);
  const { permis, interdits } = ecartsDesEmpreintes(ancien, actuel);
  verifier('B.15 aucune empreinte n’a changé sous la même version (instantané, document, page, tampon), et les données d’aucun cas '
    + 'ancien n’ont changé', interdits.length === 0,
    `${interdits.slice(0, 5).join(' | ')} — une EMPREINTE qui change : montez la version qui convient, puis --figer, et relisez le diff ; `
    + 'des DONNÉES qui changent : monter une version n’y fait rien — le registre des ajouts vides (AJOUTS_VIDES_*), ou un cas nouveau ; '
    + 'jamais la référence des pages supprimée');
  verifier(`B.15 les ${nbCas} cas et les ${Object.keys(actuel.tampons).length} tampons = le fichier, au caractère près`,
    egal(ancien.versions, actuel.versions) && egal(ancien.cas, actuel.cas) && egal(ancien.tampons, actuel.tampons),
    `${permis.slice(0, 5).join(' | ')} — si c’est voulu : npm run verifier-apercu -- --figer, et relisez le diff`);
  const t = actuel.tampons['apercu-chromium-1.pdf'];
  console.log(`  … le témoin K9 (apercu-chromium-1.pdf, marques d’essai) : FNV-1a ${t.essaiFnv1a} ; en exemple : ${t.exempleFnv1a}.`);
});

if (echecs) {
  console.error(`\n✘ ${echecs} vérification(s) en échec.\n`);
  process.exit(1);
}
console.log('\n✔ L’aperçu : l’instantané, la composition, le gabarit, les polices, le tampon, la fabrication, l’afficheur, la séance, '
  + 'les empreintes, la parité de l’instantané et la page d’un devis validé (A, B, C, D, E, F, G, H, I, J, K) tiennent leurs règles.\n');
