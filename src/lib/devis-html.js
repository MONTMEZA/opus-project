/**
 * LE GABARIT DE L'APERÇU — le document composé devenu une page HTML A4
 * (étape 2c-1, cahier §4.1, §4.3, §4.4, §4.6 ; étape 2c-2, cahier §3.0 : les
 * blocs de droit, les signatures, le formulaire au début d'une page).
 *
 * CE QUE CE FICHIER FAIT, ET RIEN D'AUTRE
 * ---------------------------------------
 * Il reçoit le document de `document-devis.js` (des CHAÎNES, déjà
 * composées) et les polices, et il rend une page HTML complète. Il ne
 * calcule rien, il n'écrit aucune phrase : il ÉCHAPPE chaque chaîne (`&`,
 * `<`, `>`, `"`, `'`) et range les blocs dans l'ordre du §4.3. Les seuls
 * textes qu'il pose lui-même sont le titre de la fenêtre (« Aperçu du
 * devis ») et les quatre chiffres invisibles qui tiennent la place du rang
 * du numéro (§4.6). `verifier-apercu` (C) le vérifie dans les deux sens :
 * chaque chaîne de la page du document se retrouve dans le HTML, et le HTML
 * n'a aucun autre texte.
 *
 * DEUX LISTES POSITIVES (K14). La page n'emploie que des éléments, des
 * attributs et des propriétés CSS d'une liste fermée, que le contrôle tient
 * (il lit le CSS par jetons). Ce qui est écarté, et pourquoi : `position:
 * fixed` (WebKit ne l'imprime qu'une fois), tout fond (WebKit ne les imprime
 * pas par défaut : les filets font le travail), les arrondis, les ombres,
 * `flex` et `grid` (leur découpage en pages est le moins sûr), les unités
 * d'écran (`px`, `vh`, `vw`). Aucun script, aucun lien, aucune image : une
 * page qui ne peut rien charger ni rien exécuter.
 *
 * LE PAPIER, PAS L'ÉCRAN. Les tailles sont écrites en points du papier ; iOS
 * imprime 1 px CSS à 0,8 pt (D30), un 9 pt du CSS sort donc en 9,6 pt. Les
 * marges ne sont pas ici : c'est l'option `margins` d'`expo-print` qui les
 * pose (`format-a4.js`, D6).
 *
 * LES POLICES (§4.9) : Inter 400 et 700, Oswald 600, en WOFF2 dans une adresse
 * `data:` — la PREMIÈRE et SEULE source de chaque `@font-face`. Oswald ne
 * reçoit QUE des libellés fixes (« DEVIS », les titres de section) : un nom
 * tapé (une zone, une pièce) est en Inter gras, qui a le latin étendu.
 *
 * LE NUMÉRO EN ATTENTE (§4.6) : « N° DEV-2026-···· », les quatre points à la
 * largeur de quatre chiffres tabulaires — le rang 2c-3 tiendra la même place.
 *
 * LES BLOCS DE DROIT (2c-2, §3.0). Le gabarit les range dans l'ORDRE FIXE des
 * blocs 11 à 19 (`INVARIANTS_DE_PAGE.ordreDesBlocs`), chaque ENVELOPPE dans
 * un `garde-ensemble` (le découpage en pages ne la coupe pas), chaque élément
 * par son GENRE (une liste fermée), jamais par son texte. Les SIGNATURES vont
 * dans l'enveloppe du dernier élément qui les précède (D10 : jamais seules,
 * jamais par `break-before: avoid`, partiel sous WebKit) ; le FORMULAIRE de
 * rétractation, et lui seul, porte `.page-a-part` (`break-before: page`) :
 * il commence une page, pour se détacher. Ce qu'aucun modèle de page ne
 * pourra changer est écrit dans `INVARIANTS_DE_PAGE`.
 *
 * TROIS PRÉSENTATIONS DU MÊME DOCUMENT (étape « modèles et logo », M1,
 * décision du propriétaire du 01/12/2026). La composition ne change pas
 * selon la présentation : c'est la FEUILLE et la forme d'une ligne qui
 * changent, ici seulement.
 *   - « Épuré » (par défaut) : la page d'avant M1, AU CARACTÈRE PRÈS — sa
 *     feuille est `REGLES_EPURE`, le tableau d'avant, sans un caractère
 *     changé ; `verifier-apercu` (C.11 a, H.6) le tient par des empreintes
 *     écrites en dur.
 *   - « Classique » : le détail et les options en tableau — Désignation,
 *     Quantité, Prix unitaire, TVA (au régime réel seulement), Total —, des
 *     traits, jamais de fond ; les titres des colonnes là où la composition
 *     les a posés (`intitules`), les titres de zone et de pièce centrés.
 *   - « Compact » : le détail et les options plus serrés ; le droit au point
 *     près.
 * Une présentation ne fait que REMPLACER des règles d'Épuré à leur place, ou
 * en AJOUTER à la fin (`REMPLACEMENTS`, `AJOUTS`) : jamais une couleur,
 * jamais une règle du droit, de l'en-tête ou des totaux. Ce qu'elle a le
 * droit d'écrire est une liste fermée tenue par `verifier-apercu` (C.11),
 * pas par ce fichier — elle n'a rien à faire dans le paquet du téléphone.
 *
 * L'ORANGE D'UN MARQUEUR VIENT DE LA COMPOSITION (TECH-4, M1). Un texte rendu
 * par `p()` se lit en orange parce que la composition l'a POSÉ comme
 * marqueur (`marqueursDeLaPage`), plus parce qu'il commence par « [ » : un
 * texte TAPÉ qui commencerait par « [ » s'imprimait en orange, comme si Opus
 * disait qu'il manque quelque chose. La liste passe par PARAMÈTRE, jamais
 * par une variable du module.
 *
 * CE FICHIER N'IMPORTE RIEN, et `node` le fait tourner.
 */

/** Le numéro du gabarit : `verifier-apercu` fige l'empreinte de chaque page
 *  SOUS ce numéro (§4.1). Une page qui change sans lui est refusée.
 *  3 depuis M1, étape 2 (01/12/2026) : les trois présentations, et l'orange
 *  des marqueurs tiré de la composition. */
export const VERSION_GABARIT = 3;

/** Les présentations que le gabarit sait rendre, dans l'ordre de l'écran ;
 *  « Épuré » par défaut — la page d'avant M1. Une présentation inconnue
 *  LÈVE : mieux vaut pas d'aperçu qu'un aperçu faux. */
export const PRESENTATIONS = Object.freeze(['epure', 'classique', 'compact']);
export const PRESENTATION_PAR_DEFAUT = 'epure';

/** Les couleurs du papier, celles de l'application (`theme.js`, comparées
 *  par le contrôle) : l'encre, le gris du texte secondaire, le filet,
 *  l'orange à LIRE (les crochets), l'orange de la bande (le dessin
 *  seulement). Une couleur ne porte jamais seule une information. */
export const PALETTE_PAPIER = Object.freeze({
  encre: '#1A1B19',
  gris: '#6A665C',
  filet: '#CFC9BB',
  orangeLire: '#B14212',
  orangeBande: '#E85C1F',
});

/** Les quatre chiffres invisibles du rang en attente : la largeur que le
 *  rang tiendra, jamais peinte (`visibility: hidden`). */
export const RANG_GABARIT = '0000';

/** Le titre de la fenêtre (et des métadonnées du PDF de WebKit). */
export const TITRE_DE_LA_FENETRE = 'Aperçu du devis';

/** Une police embarquée ne dépasse pas ce nombre de caractères de base64 :
 *  WebKit lance tôt le chargement d'une police `data:` de moins de 1 Mo
 *  (§4.9). */
export const LIMITE_POLICE = 1000000;

/** Les classes posées en Oswald : des libellés FIXES seulement (T16). */
export const CLASSES_EN_OSWALD = Object.freeze(['titre-devis', 'titre-section']);

/**
 * LES INVARIANTS DE PAGE (2c-2, §3.0 ; D1, D31, EC10) — ce que les TROIS
 * modèles de page à venir devront tous tenir, écrit ici en NOMBRES et en
 * noms. La feuille de style écrit ses valeurs À PART, ci-dessous : deux
 * écritures voulues, et c'est le contrôle qui les tient ensemble.
 * `verifier-apercu` (C.10, depuis l'étape « modèles et logo », M0) calcule,
 * sur chaque page rendue, la valeur que la feuille donne VRAIMENT à chaque
 * élément concerné (la règle qui l'emporte, l'héritage, les `em`) et la
 * compare à ces nombres, qu'il écrit aussi en toutes lettres ; il exige que
 * la page porte autant de zones, de cases et de points que le document.
 * (Jusqu'à M0, ce commentaire disait que C.9 les comparait à la feuille et
 * au PDF : c'était faux, seuls l'ordre et la page à part étaient lus. La page
 * imprimée, elle, ne se mesure que sur l'iPhone.) Et C.3 refuse toute marge,
 * tout remplissage, tout décalage NÉGATIF, et `position: absolute` hors des
 * points du rang en attente (`.points`) : rien ne sort du flux pour écrire
 * dans la marge, où le tampon pose sa tête et son pied.
 *   - le corps des blocs de droit et du formulaire, au moins 8,5 pt ;
 *   - une zone pour écrire une date ou un nom, au moins 8 mm de haut ; une
 *     zone de signature, au moins 20 mm ;
 *   - la case, 12 pt ; les points d'un modèle, au moins 60 mm de large ;
 *   - l'ordre des blocs 11 à 19 (la source de l'identité est le bloc 18) ;
 *   - le formulaire, et lui seul, commence une page (`page-a-part`) ;
 *   - les signatures, jamais seules dans une enveloppe.
 */
export const INVARIANTS_DE_PAGE = Object.freeze({
  corpsDesBlocsPt: 8.5,
  zoneMm: 8,
  zoneSignatureMm: 20,
  casePt: 12,
  pointillesMm: 60,
  ordreDesBlocs: Object.freeze(['dechets', 'energie', 'retractation', 'piecesRemplacees', 'certification', 'executionAnticipee',
    'signatures', 'source', 'formulaire']),
  classePageAPart: 'page-a-part',
  blocPageAPart: 'formulaire',
  signaturesSeules: false,
});

/** Échapper un texte pour le HTML : tout ce qui pourrait ouvrir une balise,
 *  un attribut ou une entité. */
export function echapper(texte) {
  return String(texte)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* LA BANDE DE CHANTIER (§4.3, bloc 1) : la signature d'Opus, en dessin —
   des parallélogrammes orange sur un fond d'encre. Un SVG et pas un fond CSS
   (que WebKit n'imprime pas). Sa géométrie est fixe. */
const BANDE = (() => {
  const largeur = 1125;
  const hauteur = 10;
  const motifs = [];
  for (let x = -10; x < largeur; x += 20) {
    motifs.push(`<polygon points="${x},${hauteur} ${x + 10},0 ${x + 20},0 ${x + 10},${hauteur}" fill="${PALETTE_PAPIER.orangeBande}"></polygon>`);
  }
  return `<svg class="bande" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largeur} ${hauteur}" width="100%" height="1.6mm" `
    + `preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="0" width="${largeur}" height="${hauteur}" `
    + `fill="${PALETTE_PAPIER.encre}"></rect>${motifs.join('')}</svg>`;
})();

/* LA FEUILLE DE STYLE — une seule, et aucun attribut `style=`. Les unités du
   papier (pt, mm, em, %) ; chaque `break-*` avec son jumeau `page-break-*`
   (WebKit lit encore les seconds). Les chiffres TABULAIRES (de même largeur,
   pour que les montants s'alignent) seulement dans les colonnes de montants
   et le rang du numéro : chez Inter, ce réglage élargit aussi le trait
   d'union, et « Rez-de-chaussée » s'écrivait « Rez - de - chaussée » (vu sur
   un PDF de Chromium, le 27/11).
   C'est la feuille d'« Épuré », SANS UN CARACTÈRE CHANGÉ depuis M1 (elle
   s'appelait `STYLE`, et c'était une chaîne : c'est désormais la LISTE de ses
   règles, une par élément, que les deux autres présentations remplacent à
   leur place). */
const P = PALETTE_PAPIER;
export const REGLES_EPURE = Object.freeze([
  '@page { size: 210mm 297mm; }',
  'html, body { margin: 0; padding: 0; }',
  `body { font-family: Inter, sans-serif; font-size: 9pt; line-height: 1.35; color: ${P.encre}; `
    + '-webkit-text-size-adjust: 100%; }',
  'p { margin: 0; orphans: 2; widows: 2; }',
  '.bande { display: block; width: 100%; margin: 0 0 4mm 0; }',
  '.entete { display: table; width: 100%; table-layout: fixed; }',
  '.emetteur { display: table-cell; vertical-align: top; padding: 0 6mm 0 0; overflow-wrap: anywhere; }',
  '.devis { display: table-cell; vertical-align: top; width: 74mm; text-align: right; }',
  '.nom { font-weight: 700; }',
  '.mention { font-size: 8.5pt; }',
  '.titre-devis { font-family: Oswald, sans-serif; font-weight: 600; font-size: 22pt; line-height: 1.1; letter-spacing: 0.02em; }',
  '.numero { font-weight: 700; white-space: nowrap; }',
  '.rang { position: relative; display: inline-block; font-variant-numeric: tabular-nums; }',
  '.gabarit { visibility: hidden; }',
  '.points { position: absolute; left: 0; right: 0; top: 0; text-align: center; }',
  `.marques { margin: 4mm 0 0 0; padding: 2pt 5pt; border: 0.75pt solid ${P.encre}; font-weight: 700; `
    + 'break-inside: avoid; page-break-inside: avoid; }',
  '.titre-section { font-family: Oswald, sans-serif; font-weight: 600; font-size: 11pt; margin: 5mm 0 1.5mm 0; '
    + 'break-after: avoid; page-break-after: avoid; }',
  '.chantier { margin: 3mm 0 0 0; overflow-wrap: anywhere; }',
  '.client { overflow-wrap: anywhere; }',
  `.titre-zone { display: table; width: 100%; table-layout: fixed; margin: 3mm 0 0 0; border-bottom: 0.75pt solid ${P.encre}; `
    + 'font-weight: 700; font-size: 10pt; break-after: avoid; page-break-after: avoid; }',
  `.titre-piece { display: table; width: 100%; table-layout: fixed; margin: 2mm 0 0 0; border-bottom: 0.5pt solid ${P.filet}; `
    + 'font-weight: 700; font-size: 10pt; break-after: avoid; page-break-after: avoid; }',
  '.titre-nom { display: table-cell; vertical-align: bottom; overflow-wrap: anywhere; padding: 1.5pt 0; }',
  '.titre-somme { display: table-cell; vertical-align: bottom; width: 46mm; text-align: right; font-weight: 400; '
    + 'font-size: 8.5pt; padding: 1.5pt 0 1.5pt 3mm; }',
  `.ligne { display: table; width: 100%; table-layout: fixed; border-bottom: 0.5pt solid ${P.filet}; `
    + 'break-inside: avoid; page-break-inside: avoid; }',
  '.ligne-texte { display: table-cell; vertical-align: top; overflow-wrap: anywhere; word-break: normal; hyphens: manual; '
    + 'padding: 2.5pt 0; }',
  '.ligne-montant { display: table-cell; vertical-align: top; width: 40mm; text-align: right; padding: 2.5pt 0 2.5pt 3mm; '
    + 'font-variant-numeric: tabular-nums; }',
  `.detail { font-size: 8.5pt; color: ${P.gris}; }`,
  `.marqueur { font-size: 8.5pt; color: ${P.orangeLire}; }`,
  `.reserve { padding: 2.5pt 0; border-bottom: 0.5pt solid ${P.filet}; overflow-wrap: anywhere; `
    + 'break-inside: avoid; page-break-inside: avoid; }',
  `.a-venir-decompte { margin: 2mm 0 0 0; font-size: 8.5pt; color: ${P.orangeLire}; }`,
  '.garde-ensemble { break-inside: avoid; page-break-inside: avoid; }',
  '.totaux { width: 100mm; margin: 4mm 0 0 auto; border-collapse: collapse; }',
  '.tva { width: 100mm; margin: 1.5mm 0 1.5mm auto; border-collapse: collapse; font-size: 8.5pt; }',
  `.tva th { font-weight: 400; color: ${P.gris}; text-align: right; padding: 1pt 0 1pt 3mm; }`,
  '.tva td { text-align: right; padding: 1pt 0 1pt 3mm; font-variant-numeric: tabular-nums; }',
  '.rangee-libelle { text-align: left; padding: 1.5pt 0; }',
  '.rangee-montant { text-align: right; white-space: nowrap; padding: 1.5pt 0 1.5pt 3mm; font-variant-numeric: tabular-nums; }',
  `.fort td { font-weight: 700; font-size: 11pt; border-top: 0.75pt solid ${P.encre}; padding: 2.5pt 0 2.5pt 0; }`,
  '.note { font-size: 8.5pt; text-align: right; margin: 1.5mm 0 0 0; }',
  `.bloc { margin: 5mm 0 0 0; padding: 2mm 0 0 0; border-top: 0.5pt solid ${P.filet}; font-size: 8.5pt; overflow-wrap: anywhere; }`,
  '.bloc p { margin: 0 0 1.5pt 0; }',
  `.source { margin: 4mm 0 0 0; font-size: 7pt; color: ${P.gris}; }`,
  /* LES BLOCS DE DROIT (2c-2) : le corps à 8,5 pt (INVARIANTS_DE_PAGE), un
     filet au-dessus de chaque bloc ; les intertitres officiels en Inter gras
     (jamais en Oswald) ; une rangée pour ce qui se lit d'un trait (une case
     et son texte, « OUI □ NON □ », « Je soussigné(e)… » et ses points). */
  `.droit { margin: 5mm 0 0 0; padding: 2mm 0 0 0; border-top: 0.5pt solid ${P.filet}; font-size: 8.5pt; overflow-wrap: anywhere; }`,
  '.droit p { margin: 0 0 1.5pt 0; }',
  '.intertitre { font-weight: 700; margin: 1.5mm 0 0.5mm 0; }',
  '.case { font-size: 12pt; line-height: 1; margin: 0 1.5mm; vertical-align: middle; }',
  '.pointilles { letter-spacing: 1.8mm; white-space: nowrap; }',
  /* Une ZONE : son libellé, puis la place pour écrire — de la hauteur en
     mm, et un filet en bas. Jamais coupée de son libellé. */
  '.zone-bloc { break-inside: avoid; page-break-inside: avoid; }',
  `.zone { padding: 8mm 0 0 0; border-bottom: 0.5pt solid ${P.encre}; }`,
  `.zone-signature { padding: 20mm 0 0 0; border-bottom: 0.5pt solid ${P.encre}; }`,
  /* LES SIGNATURES (bloc 17) : deux colonnes au même régime (Inter gras pour
     leurs titres), et le nombre des originaux dessous. */
  `.signatures { margin: 5mm 0 0 0; padding: 2mm 0 0 0; border-top: 0.5pt solid ${P.filet}; font-size: 8.5pt; }`,
  '.signatures-colonnes { display: table; width: 100%; table-layout: fixed; }',
  '.signature-colonne { display: table-cell; vertical-align: top; width: 50%; padding: 0 6mm 0 0; overflow-wrap: anywhere; }',
  '.signature-titre { font-weight: 700; margin: 0 0 1.5pt 0; }',
  '.signatures-pied { margin: 3mm 0 0 0; }',
  /* LE FORMULAIRE (bloc 19), au début d'une page — et lui seul. */
  '.page-a-part { break-before: page; page-break-before: always; }',
]);

/* LES DEUX AUTRES PRÉSENTATIONS (M1, cahier §3.2 à §4.3). Une règle
   REMPLACÉE l'est ENTIÈRE, à sa place, par son sélecteur ; une règle
   AJOUTÉE va en fin de feuille. Une règle par sélecteur, jamais un groupe
   (« a, b { … } ») : le contrôle (C.11) les compare une à une à celles
   d'Épuré. Aucune couleur n'y change, aucune n'y est ajoutée.

   « COMPACT » : le détail et les options serrés, rien d'autre. Les marges
   des titres (3 → 2 mm, 2 → 1 mm), leur taille (10 → 9 pt), les retraits
   verticaux (2,5 ou 1,5 pt → 1 pt) ; le détail gris sur la même ligne que
   la désignation quand la place le permet (les deux en ligne), à 2 mm
   d'elle — la désignation garde 9 pt et l'encre, le détail 8,5 pt et le
   gris : la taille ET la couleur les séparent. Les largeurs ne changent pas
   (mesuré : à 34 mm, chaque sous-total passait sur deux lignes).

   « CLASSIQUE » : le tableau. La quantité (26 mm : « 23,25 m linéaires »
   tient sur une ligne, mesuré), le prix à l'unité (33 mm), le taux de TVA au
   réel (14 mm : « sans TVA » tient), le total (33 mm) ; un trait à gauche de
   chaque colonne, jamais de fond. La désignation prend le reste. Les titres
   des colonnes ont EXACTEMENT la largeur de leur colonne (largeur, retraits
   et trait), pour que les traits se suivent d'une rangée à l'autre. Les
   titres de zone et de pièce sont centrés ; le sous-total garde ses 46 mm
   (à 33 mm, il passait sur deux lignes). */
const colonne = (largeur) => `display: table-cell; vertical-align: top; text-align: right; width: ${largeur}; `
  + `padding: 2.5pt 0 2.5pt 2mm; font-size: 8.5pt; font-variant-numeric: tabular-nums; border-left: 0.5pt solid ${P.filet};`;
const titreDeColonne = (largeur) => `display: table-cell; vertical-align: bottom; text-align: right; width: ${largeur}; `
  + `padding: 1pt 0 1pt 2mm; border-left: 0.5pt solid ${P.filet};`;
const REMPLACEMENTS = Object.freeze({
  epure: Object.freeze({}),
  classique: Object.freeze({
    '.titre-nom': '.titre-nom { display: table-cell; vertical-align: bottom; overflow-wrap: anywhere; padding: 1.5pt 0; text-align: center; }',
    '.ligne-texte': '.ligne-texte { display: table-cell; vertical-align: top; overflow-wrap: anywhere; word-break: normal; hyphens: manual; '
      + 'padding: 2.5pt 2mm 2.5pt 0; }',
    '.ligne-montant': '.ligne-montant { display: table-cell; vertical-align: top; width: 33mm; text-align: right; padding: 2.5pt 0 2.5pt 2mm; '
      + `font-variant-numeric: tabular-nums; font-size: 8.5pt; border-left: 0.5pt solid ${P.filet}; }`,
  }),
  compact: Object.freeze({
    '.titre-zone': `.titre-zone { display: table; width: 100%; table-layout: fixed; margin: 2mm 0 0 0; border-bottom: 0.75pt solid ${P.encre}; `
      + 'font-weight: 700; font-size: 9pt; break-after: avoid; page-break-after: avoid; }',
    '.titre-piece': `.titre-piece { display: table; width: 100%; table-layout: fixed; margin: 1mm 0 0 0; border-bottom: 0.5pt solid ${P.filet}; `
      + 'font-weight: 700; font-size: 9pt; break-after: avoid; page-break-after: avoid; }',
    '.titre-nom': '.titre-nom { display: table-cell; vertical-align: bottom; overflow-wrap: anywhere; padding: 1pt 0; }',
    '.titre-somme': '.titre-somme { display: table-cell; vertical-align: bottom; width: 46mm; text-align: right; font-weight: 400; '
      + 'font-size: 8.5pt; padding: 1pt 0 1pt 3mm; }',
    '.ligne-texte': '.ligne-texte { display: table-cell; vertical-align: top; overflow-wrap: anywhere; word-break: normal; hyphens: manual; '
      + 'padding: 1pt 0; }',
    '.ligne-montant': '.ligne-montant { display: table-cell; vertical-align: top; width: 40mm; text-align: right; padding: 1pt 0 1pt 3mm; '
      + 'font-variant-numeric: tabular-nums; }',
    '.detail': `.detail { display: inline; padding: 0 0 0 2mm; font-size: 8.5pt; color: ${P.gris}; }`,
    '.reserve': `.reserve { padding: 1pt 0; border-bottom: 0.5pt solid ${P.filet}; overflow-wrap: anywhere; `
      + 'break-inside: avoid; page-break-inside: avoid; }',
  }),
});
const AJOUTS = Object.freeze({
  epure: Object.freeze([]),
  classique: Object.freeze([
    `.col-quantite { ${colonne('26mm')} }`,
    `.col-prix { ${colonne('33mm')} }`,
    `.col-tva { ${colonne('14mm')} }`,
    `.colonnes-entete { display: table; width: 100%; table-layout: fixed; margin: 1mm 0 0 0; border-bottom: 0.75pt solid ${P.encre}; `
      + 'font-size: 8.5pt; font-weight: 700; break-after: avoid; page-break-after: avoid; }',
    '.entete-designation { display: table-cell; vertical-align: bottom; padding: 1pt 2mm 1pt 0; }',
    `.entete-quantite { ${titreDeColonne('26mm')} }`,
    `.entete-prix { ${titreDeColonne('33mm')} }`,
    `.entete-tva { ${titreDeColonne('14mm')} }`,
    `.entete-montant { ${titreDeColonne('33mm')} }`,
  ]),
  compact: Object.freeze(['.designation { display: inline; }']),
});

/* Le sélecteur d'une règle : ce qui précède « { ». */
const selecteurDe = (regle) => regle.slice(0, regle.indexOf(' {'));

/** LA FEUILLE D'UNE PRÉSENTATION : celle d'Épuré, chaque règle remplacée À SA
 *  PLACE, puis les règles ajoutées. Pour « Épuré », exactement
 *  `REGLES_EPURE.join('\n')` — la feuille d'avant M1 (C.11 le vérifie). */
export function feuilleDe(presentation) {
  if (!PRESENTATIONS.includes(presentation)) throw new Error(`devisHtml : une présentation inconnue (${String(presentation)})`);
  const remplacees = REMPLACEMENTS[presentation];
  return REGLES_EPURE.map((r) => remplacees[selecteurDe(r)] ?? r).concat(AJOUTS[presentation]).join('\n');
}
/* Les trois feuilles, calculées UNE fois, au chargement du module. */
const FEUILLES = Object.freeze(Object.fromEntries(PRESENTATIONS.map((p) => [p, feuilleDe(p)])));

/* Une police : une chaîne base64, rien d'autre (aucun guillemet, aucune
   parenthèse ne peut fermer l'adresse), sous la limite. */
function police(polices, cle) {
  const b = polices && polices[cle];
  if (typeof b !== 'string' || b.length === 0 || b.length > LIMITE_POLICE || !/^[A-Za-z0-9+/]+={0,2}$/.test(b)) {
    throw new Error(`devisHtml : la police « ${cle} » manque ou n’est pas une chaîne base64 sous ${LIMITE_POLICE} caractères`);
  }
  return b;
}
function policesEnCss(polices) {
  const face = (famille, graisse, cle) => `@font-face { font-family: ${famille}; font-weight: ${graisse}; font-style: normal; `
    + `font-display: swap; src: url(data:font/woff2;base64,${police(polices, cle)}); }`;
  return [face('Inter', 400, 'inter400'), face('Inter', 700, 'inter700'), face('Oswald', 600, 'oswald600')].join('\n');
}

/* Un paragraphe, une division : la classe est une constante de ce fichier,
   le texte est TOUJOURS échappé. Un texte que la COMPOSITION a posé comme
   marqueur (« [à compléter : …] », « [pour un particulier : …] ») se lit en
   orange : il est dans `marqueurs`, l'ensemble que `devisHtml` construit une
   fois par page depuis `marqueursDeLaPage` et passe ici par PARAMÈTRE (M1,
   TECH-4). Jamais parce qu'il commence par « [ » : un texte tapé qui
   commencerait par « [ » resterait à l'encre. Un texte tapé IDENTIQUE à un
   marqueur serait orange : absurde, sans danger. */
const chaine = (v, quoi) => {
  if (typeof v !== 'string') throw new Error(`devisHtml : ${quoi} n’est pas une chaîne`);
  return v;
};
const p = (classe, texte, marqueurs) => {
  const t = chaine(texte, 'un texte');
  const c = [classe, marqueurs.has(t) ? 'marqueur' : null].filter(Boolean).join(' ');
  return `<p${c ? ` class="${c}"` : ''}>${echapper(t)}</p>`;
};
const div = (classe, contenu) => `<div class="${classe}">${contenu}</div>`;

/* UNE CASE DE « CLASSIQUE » : vide quand la composition n'y met rien (une
   ligne incomplète, une ligne sans taux) — émise quand même, VIDE, pour que
   les traits restent continus. */
const caseDe = (classe, v) => div(classe, v == null ? '' : echapper(chaine(v, 'une case')));

/* LES TITRES DES COLONNES de « Classique », seulement devant une ligne qui
   les porte (`intitules`, posés par la composition) : leurs textes viennent
   du document, jamais d'ici. La colonne « TVA » n'existe qu'au réel. */
function rangeeDesIntitules(t, contexte) {
  const titreDe = (cle) => echapper(chaine(t[cle], 'un titre de colonne'));
  return div('colonnes-entete', [div('entete-designation', titreDe('designation')), div('entete-quantite', titreDe('quantite')),
    div('entete-prix', titreDe('prixUnitaire')), contexte.colonneTva ? div('entete-tva', titreDe('tva')) : '',
    div('entete-montant', titreDe('total'))].join(''));
}

/* UNE LIGNE CHIFFRÉE (D4) : la désignation, son détail, ses marqueurs, et
   son total à droite — un bloc qui se lit seul, et ne se coupe pas.
   `contexte` : `{ presentation, colonneTva }`, passé par paramètre (la liste
   des marqueurs n'y est pas : une ligne ne colore rien par son texte).
   « Épuré » et « Compact » : la ligne d'avant M1 — le détail sous la
   désignation. « Classique » : sous la désignation, seulement ses
   précisions (fourniture non comprise, réparation urgente) ; la quantité, le
   prix à l'unité et le taux dans leurs colonnes ; et, devant la ligne qui
   les porte, les titres des colonnes — dans le MÊME morceau qu'elle : le
   découpage en pages ne les sépare jamais (`grouper`). */
function ligne(l, contexte) {
  const classique = contexte.presentation === 'classique';
  let sous = l.detail;
  if (classique) {
    if (!l.cases || typeof l.cases !== 'object') throw new Error('devisHtml : une ligne sans ses cases');
    sous = l.cases.precisions;
  }
  const texte = [
    `<div class="designation">${echapper(chaine(l.designation, 'une désignation'))}</div>`,
    sous ? `<div class="detail">${echapper(sous)}</div>` : '',
    ...(l.marqueurs || []).map((m) => `<div class="marqueur">${echapper(chaine(m, 'un marqueur'))}</div>`),
  ].join('');
  const montant = div('ligne-montant', echapper(chaine(l.total, 'un total')));
  if (!classique) return div('ligne', `${div('ligne-texte', texte)}${montant}`);
  const c = l.cases;
  const cases = `${caseDe('col-quantite', c.quantite)}${caseDe('col-prix', c.prixUnitaire)}`
    + `${contexte.colonneTva ? caseDe('col-tva', c.tva) : ''}`;
  const tete = l.intitules ? rangeeDesIntitules(l.intitules, contexte) : '';
  return `${tete}${div('ligne', `${div('ligne-texte', texte)}${cases}${montant}`)}`;
}

/* UN TITRE DE ZONE OU DE PIÈCE, et son sous-total. */
function titre(b) {
  const somme = b.sousTotal ? div('titre-somme', echapper(b.sousTotal)) : div('titre-somme', '');
  return div(b.genre === 'zone' ? 'titre-zone' : 'titre-piece', `${div('titre-nom', echapper(chaine(b.titre, 'un titre')))}${somme}`);
}

/* LES RANGÉES DES TOTAUX : une table, une rangée par montant. */
const rangees = (liste) => (liste.length
  ? `<table class="totaux"><tbody>${liste.map((r) => `<tr${r.ton === 'fort' ? ' class="fort"' : ''}>`
    + `<td class="rangee-libelle">${echapper(chaine(r.libelle, 'un libellé'))}</td>`
    + `<td class="rangee-montant">${echapper(chaine(r.montant, 'un montant'))}</td></tr>`).join('')}</tbody></table>`
  : '');

/* LE TABLEAU DE TVA (D12) : une seule présentation des taux. */
function tableauDeTva(t) {
  if (!t) return '';
  const tete = `<thead><tr>${t.colonnes.map((c) => `<th>${echapper(chaine(c, 'une colonne'))}</th>`).join('')}</tr></thead>`;
  const corps = `<tbody>${t.lignes.map((r) => `<tr>${r.map((c) => `<td>${echapper(chaine(c, 'une case'))}</td>`).join('')}</tr>`)
    .join('')}</tbody>`;
  return `<table class="tva">${tete}${corps}</table>`;
}

/* LES TOTAUX (§4.3, bloc 8) : les rangées jusqu'au « Total HT », le tableau
   de TVA, puis la TVA, le total et ce qui suit ; les notes. */
function totaux(t, marqueurs) {
  const liste = t.rangees || [];
  let coupe = liste.findIndex((r) => r.cle === 'tva');
  if (coupe < 0 && t.tableau) coupe = liste.findIndex((r) => r.cle === 'total');
  if (coupe < 0) coupe = liste.length;
  return `${rangees(liste.slice(0, coupe))}${tableauDeTva(t.tableau)}${rangees(liste.slice(coupe))}`
    + `${(t.notes || []).map((n) => p('note', n, marqueurs)).join('')}`;
}

/**
 * LES MORCEAUX DU DÉTAIL, ET CE QUI NE DOIT PAS SE SÉPARER (D5). Un titre
 * reste avec la première ligne qui le suit (une zone, sa pièce et sa
 * première ligne ensemble) ; les totaux restent avec la dernière ligne (ou
 * option) qui les précède — d'où `garde-ensemble`, que le découpage en pages
 * ne coupe pas. En « Classique », les titres des colonnes et la ligne qui
 * les porte sont UN morceau (`ligne` les rend ensemble) : ils ne se
 * séparent jamais, et un titre qui les précède reste avec eux.
 */
function grouper(morceaux) {
  const sortie = [];
  let attente = [];
  const vider = () => {
    if (!attente.length) return;
    sortie.push({ html: div('garde-ensemble', attente.map((m) => m.html).join('')), ligne: attente.some((m) => m.ligne) });
    attente = [];
  };
  for (const m of morceaux) {
    if (m.titre) attente.push(m);
    else if (attente.length) {
      attente.push(m);
      if (m.ligne) vider();
    } else sortie.push(m);
  }
  vider();
  return sortie;
}

/* LES ÉLÉMENTS D'UN BLOC DE DROIT (2c-2, §3.0), rangés par leur GENRE — la
   liste fermée de `GENRES_DES_ELEMENTS` (`document-devis.js`, que ce fichier
   n'importe pas : un genre inconnu LÈVE). */
const EN_LIGNE = ['texte', 'case', 'pointilles'];
const morceauEnLigne = (x) => {
  const t = echapper(chaine(x.texte, 'un élément'));
  if (x.genre === 'case') return `<span class="case">${t}</span>`;
  if (x.genre === 'pointilles') return `<span class="pointilles">${t}</span>`;
  return `<span>${t}</span>`;
};
function elementSeul(x, marqueurs) {
  const t = chaine(x.texte, 'un élément');
  if (x.genre === 'texte') return p('', t, marqueurs);
  if (x.genre === 'intertitre') return p('intertitre', t, marqueurs);
  if (x.genre === 'zone' || x.genre === 'zone_signature') {
    return div('zone-bloc', `${p('zone-libelle', t, marqueurs)}${div(x.genre === 'zone' ? 'zone' : 'zone-signature', '')}`);
  }
  if (x.genre === 'case' || x.genre === 'pointilles') return `<p class="rangee">${morceauEnLigne(x)}</p>`;
  throw new Error(`devisHtml : un élément inconnu (${String(x.genre)})`);
}
/* UNE RANGÉE : deux éléments voisins se lisent d'un trait quand l'un est une
   case ou des points (« □ Je demande… », « OUI □ NON □ », « Je soussigné(e)
   …… certifie… ») — deux textes voisins restent deux paragraphes. */
function elementsHtml(elements, marqueurs) {
  const rangees = [];
  elements.forEach((x, k) => {
    const avant = elements[k - 1];
    const joint = avant && EN_LIGNE.includes(avant.genre) && EN_LIGNE.includes(x.genre)
      && !(avant.genre === 'texte' && x.genre === 'texte');
    if (joint) rangees[rangees.length - 1].push(x);
    else rangees.push([x]);
  });
  return rangees.map((r) => (r.length > 1 ? `<p class="rangee">${r.map(morceauEnLigne).join('')}</p>` : elementSeul(r[0], marqueurs)))
    .join('');
}
/* UN BLOC DE DROIT : son titre (Oswald) dans la PREMIÈRE enveloppe, chaque
   enveloppe dans un `garde-ensemble` ; `apres` (les signatures) dans la
   DERNIÈRE. */
function blocDeDroit(b, classe, marqueurs, apres = '') {
  if (!b) return '';
  if (!Array.isArray(b.enveloppes) || !b.enveloppes.length) throw new Error('devisHtml : un bloc de droit sans enveloppe');
  const enveloppes = b.enveloppes.map((e, k) => {
    const titre = k === 0 ? `<p class="titre-section">${echapper(chaine(b.titre, 'un titre'))}</p>` : '';
    const fin = k === b.enveloppes.length - 1 ? apres : '';
    return div('garde-ensemble', `${titre}${elementsHtml(e, marqueurs)}${fin}`);
  });
  return div(classe, enveloppes.join(''));
}
/* LES SIGNATURES (bloc 17) : deux colonnes, puis le nombre des originaux. */
function signaturesHtml(sg, marqueurs) {
  const colonnes = sg.colonnes.map((c) => div('signature-colonne',
    `<p class="signature-titre">${echapper(chaine(c.titre, 'un titre'))}</p>${c.elements.map((x) => elementSeul(x, marqueurs)).join('')}`))
    .join('');
  return div('signatures', `<p class="titre-section">${echapper(chaine(sg.titre, 'un titre'))}</p>`
    + `${div('signatures-colonnes', colonnes)}${p('signatures-pied', sg.pied, marqueurs)}`);
}

/**
 * LA PAGE — `document` : la sortie de `documentDuDevis` ; `polices` :
 * `{ inter400, inter700, oswald600 }`, trois chaînes base64 de WOFF2 ;
 * `presentation` : une clé de `PRESENTATIONS` (« Épuré » par défaut). Une
 * chaîne HTML complète, avec UNE `<style>`. Il LÈVE sur une présentation
 * inconnue, sur un document qui ne vient pas de la composition (un champ qui
 * n'est pas une chaîne, un numéro qui ne serait plus en attente, une liste
 * des marqueurs absente, une ligne sans ses cases en « Classique ») et sur
 * une police absente : mieux vaut pas d'aperçu qu'un aperçu faux.
 */
export function devisHtml(document, polices, presentation = PRESENTATION_PAR_DEFAUT) {
  if (!PRESENTATIONS.includes(presentation)) throw new Error(`devisHtml : une présentation inconnue (${String(presentation)})`);
  const d = document;
  if (!d || typeof d !== 'object' || !d.numero || !d.marques || !d.totaux) throw new Error('devisHtml : document absent');
  /* En 2c-1, aucun numéro n'est remis : la page ne sait écrire QUE la place
     du rang (2c-3 lui apprendra le rang). */
  if (d.numero.enAttente !== true || 'rang' in d.numero) throw new Error('devisHtml : un numéro remis ne passe pas par l’aperçu');
  const prefixe = chaine(d.numero.prefixe, 'le préfixe du numéro');
  const affiche = chaine(d.numeroAffiche, 'le numéro affiché');
  if (!affiche.startsWith(prefixe)) throw new Error('devisHtml : le numéro affiché ne suit pas son préfixe');
  const points = affiche.slice(prefixe.length);
  const css = `${policesEnCss(polices)}\n${FEUILLES[presentation]}`;
  /* LES MARQUEURS DE LA PAGE (TECH-4) : l'ensemble des textes que la
     composition a posés comme marqueurs, construit UNE fois ici et passé par
     paramètre à ce qui rend un paragraphe. */
  if (!Array.isArray(d.marqueursDeLaPage)) throw new Error('devisHtml : la liste des marqueurs de la page manque');
  const marqueurs = new Set(d.marqueursDeLaPage.map((t) => chaine(t, 'un marqueur de la page')));
  /* LA COLONNE « TVA » DE « CLASSIQUE » : au régime réel, et lui seul — ce
     que disent les titres des colonnes posés par la composition (`tva` :
     « TVA » au réel, `null` sinon). Des titres qui se contrediraient ne
     viennent pas de la composition. */
  const lignesDuDocument = [...d.decompte.filter((b) => b.genre === 'ligne'), ...(d.options ? d.options.lignes : [])];
  const titresTva = [...new Set(lignesDuDocument.filter((l) => l.intitules).map((l) => l.intitules.tva != null))];
  if (titresTva.length > 1) throw new Error('devisHtml : des titres de colonnes qui se contredisent sur la TVA');
  const contexte = { presentation, colonneTva: titresTva[0] === true };

  /* L'EN-TÊTE (bloc 2) : l'émetteur à gauche, le devis à droite. */
  const identite = d.emetteur.identite.map((t, k) => p(k === 0 ? 'nom' : 'mention', chaine(t, 'une ligne d’identité'), marqueurs)).join('');
  const numero = `<p class="numero">${echapper(`${chaine(d.numero.libelle, 'le libellé du numéro')} ${prefixe}`)}`
    + `<span class="rang"><span class="gabarit">${RANG_GABARIT}</span><span class="points">${echapper(points)}</span></span></p>`;
  const droite = [
    `<p class="titre-devis">${echapper(chaine(d.titre, 'le titre'))}</p>`,
    numero,
    p('', d.enTete.date, marqueurs),
    p('', d.enTete.validite, marqueurs),
    p('', d.enTete.cout, marqueurs),
  ].join('');
  const entete = div('entete', `${div('emetteur', identite)}${div('devis', droite)}`);

  /* LES MARQUES DANS LE FLUX (bloc 3) : en page 1, encadrées. */
  const marques = div('marques', ['apercu', 'essai', 'exemple'].filter((k) => d.marques[k] != null)
    .map((k) => p('marque', chaine(d.marques[k], 'une marque'), marqueurs)).join(''));

  /* LE CLIENT (bloc 4) et LE CHANTIER (bloc 5). */
  const client = div('garde-ensemble', `<p class="titre-section">${echapper(chaine(d.titres.client, 'un titre'))}</p>`
    + div('client', d.client.map((t, k) => p(k === 0 ? 'nom' : '', t, marqueurs)).join('')));
  const chantier = div('chantier', d.chantier.map((t) => p('', t, marqueurs)).join(''));

  /* LE DÉTAIL DES TRAVAUX (bloc 6) et LES OPTIONS (bloc 7). */
  const morceaux = [{ titre: true, html: `<p class="titre-section">${echapper(chaine(d.titres.decompte, 'un titre'))}</p>` }];
  for (const b of d.decompte) {
    if (b.genre === 'zone' || b.genre === 'piece') morceaux.push({ titre: true, html: titre(b) });
    else if (b.genre === 'ligne') morceaux.push({ ligne: true, html: ligne(b, contexte) });
    else if (b.genre === 'reserve') morceaux.push({ html: div('reserve', echapper(chaine(b.texte, 'une réserve'))) });
    else throw new Error(`devisHtml : un bloc inconnu (${String(b.genre)})`);
  }
  if (d.decompteVide) morceaux.push({ html: p('a-venir-decompte', d.decompteVide, marqueurs) });
  if (d.options) {
    morceaux.push({ titre: true, html: `<p class="titre-section">${echapper(chaine(d.options.titre, 'un titre'))}</p>` });
    for (const o of d.options.lignes) morceaux.push({ ligne: true, html: ligne(o, contexte) });
  }
  const groupes = grouper(morceaux);
  /* Les totaux, avec la dernière ligne qui les précède. */
  let derniere = -1;
  groupes.forEach((g, k) => { if (g.ligne) derniere = k; });
  const avant = derniere < 0 ? groupes : groupes.slice(0, derniere);
  const avecLesTotaux = derniere < 0 ? [] : groupes.slice(derniere);
  if (!d.signatures || !Array.isArray(d.signatures.colonnes)) throw new Error('devisHtml : un document sans signatures');
  const signatures = signaturesHtml(d.signatures, marqueurs);

  /* OÙ VONT LES SIGNATURES (2c-2, D10) : dans la dernière enveloppe de ce
     qui les précède — le dernier bloc de droit présent (la demande de
     commencer, la certification…), sinon le dernier paragraphe des
     informations ou des conditions, sinon les totaux. */
  const ordre = INVARIANTS_DE_PAGE.ordreDesBlocs;
  const BLOCS_AVANT_LES_SIGNATURES = ordre.slice(0, ordre.indexOf('signatures'));
  const dernierBloc = [...BLOCS_AVANT_LES_SIGNATURES].reverse().find((k) => d[k]) || null;
  let hote = 'totaux';
  if (dernierBloc) hote = dernierBloc;
  else if (d.informations && d.informations.length) hote = 'informations';
  else if (d.conditions && d.conditions.length) hote = 'conditions';
  const avecSignatures = (k) => (k === hote ? signatures : '');

  const blocTotaux = div('garde-ensemble', `${avecLesTotaux.map((g) => g.html).join('')}${totaux(d.totaux, marqueurs)}`
    + `${avecSignatures('totaux')}`);

  /* LES CONDITIONS (bloc 9) et LES INFORMATIONS (bloc 10) : un paragraphe par
     ligne ; les signatures, s'il le faut, avec le DERNIER. */
  const bloc = (liste, apres = '') => {
    if (!liste || !liste.length) return '';
    if (!apres) return div('bloc', liste.map((t) => p('', t, marqueurs)).join(''));
    return div('bloc', `${liste.slice(0, -1).map((t) => p('', t, marqueurs)).join('')}`
      + `${div('garde-ensemble', `${p('', liste[liste.length - 1], marqueurs)}${apres}`)}`);
  };
  /* LES BLOCS 11 À 19, dans l'ordre fixe d'`INVARIANTS_DE_PAGE` (§3.0) : la
     source de l'identité (bloc 18) après les signatures ; le formulaire de
     rétractation en dernier, au début d'une page. */
  const droit = (k) => blocDeDroit(d[k], 'droit', marqueurs, avecSignatures(k));
  const corps = [
    BANDE,
    entete,
    marques,
    client,
    chantier,
    ...avant.map((g) => g.html),
    blocTotaux,
    bloc(d.conditions, avecSignatures('conditions')),
    bloc(d.informations, avecSignatures('informations')),
    ...BLOCS_AVANT_LES_SIGNATURES.map(droit),
    d.emetteur.source ? p('source', d.emetteur.source, marqueurs) : '',
    blocDeDroit(d.formulaire, `droit ${INVARIANTS_DE_PAGE.classePageAPart}`, marqueurs),
  ].join('');

  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${echapper(TITRE_DE_LA_FENETRE)}</title>`
    + `<style>${css}</style></head><body>${corps}</body></html>`;
}
