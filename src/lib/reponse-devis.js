/**
 * LA RÉPONSE DU CLIENT À UN DEVIS VALIDÉ, ET « MES DEVIS » EN CASES —
 * les TEXTES et les petites MISES EN FORME (lot 2c, étape 2c-5a ; cahier
 * `docs/travail-2c-5/6-cahier-v2.md`, §5.1 et §5.6 ; T19).
 *
 * POURQUOI CE FICHIER EXISTE, ET CE QU'IL NE PORTE PAS
 * ----------------------------------------------------
 * Il part dans le paquet PUBLIÉ : il ne porte donc QUE ce que l'écran
 * affiche — les textes, et des mises en forme qui LISENT ce que la base a
 * rendu (l'objet « rangement » de `rangement_de`, section 57.1 : la case,
 * le jour de Paris que la base a utilisé, celui du devis, la fin de
 * validité, la case sans réponse, la réponse notée). La RÈGLE de la case
 * (`zoneDe`), la fin de validité (`finDeValidite`) et les bornes d'un
 * accord (`bornesDeLAccord`) n'y sont PAS : la base les tient, et leur
 * miroir vit dans `src/data/devis-demo.js`, chargé sous `__DEV__`, absent
 * du paquet publié (BASE-18). Une règle écrite au téléphone pour l'écran
 * aurait fini par contredire la base.
 *
 * Il n'importe que `formats.js` et `erreurs.js`, qui n'importent rien :
 * `verifier-devis` (section « 2c-5a ») le FAIT TOURNER sous `node`, dans
 * trois fuseaux, et refuse tout autre import (2c-5a.g).
 *
 * LES DATES SE LISENT PAR CHAÎNES. Une colonne `date` (« 2027-01-09 ») est
 * déjà un jour : jamais `new Date('2027-01-09')`, qui tombe à minuit UTC et
 * recule d'un jour aux Antilles (la leçon de la Place des pros, 20/10). Un
 * horodatage (`note_le`) se lit au jour de PARIS (`jourAParis`), comme la
 * base juge — jamais à l'heure du téléphone.
 *
 * `note_le` VOYAGE COMME UNE CHAÎNE (T12, CONTROLES-5) : elle conditionne
 * une écriture tardive (`.eq('note_le', …)`), et la base la compare à la
 * microseconde. `new Date()` perd les microsecondes (MESURÉ par la critique
 * des contrôles) : une note relue puis reformatée ferait dire « modifiée
 * entre-temps » à une réponse que personne n'a touchée. `rowToReponse` la
 * garde TELLE QUE REÇUE, et aucune fonction de ce fichier ne la reformate
 * (seule la DATE affichée « noté le … » en est tirée, au jour de Paris).
 *
 * LES TEXTES (`TEXTES_DE_LA_REPONSE`) sont ceux du cahier (§5.6), mot pour
 * mot, apostrophes typographiques ; le « % » est la place qu'une mise en
 * forme remplit (une date, un nombre), comme dans `TEXTES_DE_LA_VALIDATION`.
 * Trois textes sont écrits par le constructeur 2 de 2c-5a (27/12), faute de
 * la forme au singulier ou au pluriel dans le cahier (`partielUn`,
 * `partielUnAttente`, `bandePlusieurs`) — ils sont marqués, et à montrer au
 * propriétaire.
 *
 * ET LA NOUVELLE VERSION D'UN DEVIS (2c-5b, « Faire une nouvelle version »)
 * ---------------------------------------------------------------------
 * Ses textes et ses mises en forme vivent ici aussi (le plan :
 * `docs/travail-2c-5/construction-2c-5b/PLAN-2C-5B.md`, §3) : le bouton, le
 * corps de la confirmation, la ligne de la fiche, les phrases en haut du
 * brouillon, l'issue de l'appel, les mentions des cartes. La même règle :
 * elles LISENT ce que la base a rendu — `version_plus_recente`,
 * `fait_suite_a` et `ancien` dans le rangement (57.5, 58) —, et n'inventent
 * rien quand il n'a pas pu être lu (ni bouton, ni « supprimé »). Aucun de
 * ces textes ne dit que la PAGE du devis nomme l'ancien : elle ne le fera
 * qu'en 2c-5c.
 */
import { jourAParis, joursEntre, nombreDe } from './formats.js';
/* `erreurs.js` n'importe rien : le refus définitif (OP035, OP036), la
   coupure et la phrase d'une erreur se lisent ici. */
import { estUnRefusDefinitif, estUneCoupure, messageClair } from './erreurs.js';

/* ================================================================== */
/*  LES CASES                                                           */
/* ================================================================== */

/** Les six cases de la grille, dans l'ORDRE de la grille (deux rangées de
 *  trois, T36) : Brouillons · En attente · À modifier / Acceptés · Refusés ·
 *  Sans suite. La bande « à ranger » n'est pas une case : elle se pose
 *  au-dessus de la grille, quelle que soit la case choisie (T38). */
export const ZONES = Object.freeze(['brouillon', 'en_attente', 'a_modifier', 'accepte', 'refuse', 'sans_suite']);

/** La bande des documents à ranger (T38, BASE-11), hors des six cases. */
export const BANDE = 'a_ranger';

/** Les SEPT valeurs que la base rend dans `rangement.zone` et dans
 *  `totaux`, dans l'ORDRE de la liste (57.6) : la bande, puis les six cases
 *  dans l'ordre où la base les range (brouillons, en attente, à modifier,
 *  acceptés, refusés, sans suite). */
export const CASES_DE_LA_LISTE = Object.freeze(['a_ranger', 'brouillon', 'en_attente', 'a_modifier', 'accepte', 'refuse', 'sans_suite']);

/** Les trois réponses qu'on note (`devis_suites.suite`, `devis_suite_check`). */
export const SUITES = Object.freeze(['accepte', 'refuse', 'a_modifier']);

/** Les quatre façons d'un accord (`devis_suites.accord_moyen`,
 *  `devis_suite_moyen_check`), dans l'ordre des choix de l'écran. */
export const FACONS = Object.freeze(['message', 'papier', 'oral', 'autre']);

/** Le nombre de cartes qu'une case montre au plus (57.6 : 7 × 28 = 196). */
export const CARTES_PAR_CASE = 28;

/* ================================================================== */
/*  LES TEXTES, MOT POUR MOT (cahier §5.6) — à montrer au propriétaire   */
/* ================================================================== */

export const TEXTES_DE_LA_REPONSE = Object.freeze({
  zones: Object.freeze({
    brouillon: 'Brouillons',
    en_attente: 'En attente',
    a_modifier: 'À modifier',
    accepte: 'Acceptés',
    refuse: 'Refusés',
    sans_suite: 'Sans suite',
  }),
  aucune: 'Aucune réponse notée',
  pasEncore: 'Vous pourrez noter sa réponse quand le document de ce devis sera rangé.',
  noteAccepte: 'Vous l’avez noté accepté le % : accord du %, %.',
  noteAccepteTardif: 'Vous l’avez noté accepté le % : accord du %, %, après la fin de validité (le %).',
  noteRefuse: 'Vous l’avez noté refusé le %.',
  noteAModifier: 'Modifications demandées : noté le %.',
  /* La façon d'un accord, DANS la phrase de la note (« … accord du …, par
     écrit. ») : le cahier l'écrit « par écrit », « sur papier », « de vive
     voix », « d’une autre façon ». */
  faconDansLaPhrase: Object.freeze({
    message: 'par écrit',
    papier: 'sur papier',
    oral: 'de vive voix',
    autre: 'd’une autre façon',
  }),
  noter: 'Noter la réponse de votre client',
  changer: 'Changer la réponse notée',
  titre: 'Qu’a répondu votre client ?',
  choix: Object.freeze({
    accepte: 'Accepté',
    refuse: 'Refusé',
    a_modifier: 'Modifications demandées',
  }),
  quand: 'Quand avez-vous eu son accord ?',
  quandChoix: Object.freeze({
    aujourdhui: 'Aujourd’hui',
    hier: 'Hier',
    autre: 'Une autre date',
  }),
  facon: 'De quelle façon ?',
  faconChoix: Object.freeze({
    message: 'Par écrit (e-mail, SMS…)',
    papier: 'Sur papier, signé',
    oral: 'De vive voix',
    autre: 'D’une autre façon',
  }),
  oral: 'De vive voix : pour un particulier, la loi demande souvent un contrat écrit, signé par lui ou qu’il accepte '
    + 'd’avoir par message. Demandez-lui de vous confirmer son accord par écrit.',
  aide: 'Cette note est la vôtre : elle sert à classer vos devis. Elle ne prouve pas l’accord de votre client : ce qui '
    + 'peut le prouver, c’est d’abord ce qu’il vous a lui-même signé ou écrit. Gardez-le.',
  hierFerme: 'Ce devis a été validé aujourd’hui : son accord ne peut pas dater d’hier.',
  tardif: 'Ce devis n’était plus valable le % (il l’était jusqu’au %) : la réponse de votre client peut valoir une '
    + 'nouvelle proposition de sa part, aux conditions de ce devis. Le contrat ne se forme que si vous l’acceptez à '
    + 'votre tour : dites-le-lui par écrit. Le noter accepté ?',
  manque: Object.freeze({
    reponse: 'Choisissez sa réponse.',
    quand: 'Choisissez quand vous avez eu son accord.',
    facon: 'Choisissez de quelle façon.',
  }),
  changerAccepte: 'Vous l’aviez noté accepté (accord du %). Le noter autrement ? S’il l’a vraiment accepté, le contrat '
    + 'existe : changer la note ne le défait pas.',
  retirer: 'Retirer la réponse notée ? Ce devis ira dans « En attente ».',
  retirerSansSuite: 'Retirer la réponse notée ? Ce devis ira dans « Sans suite » : sa validité est finie.',
  retirerAccepte: 'Retirer la réponse notée ? S’il l’a vraiment accepté, le contrat existe : retirer la note ne le '
    + 'défait pas.',
  /* « Retirer la réponse notée ? », SANS destination : pour un devis dont le
     document est à ranger (sa case sans réponse est la bande). Un des treize
     textes écrits après le premier passage du cahier (§5.6). */
  retirerSansDestination: 'Retirer la réponse notée ?',
  entreTemps: 'Cette réponse a été modifiée entre-temps : la voici.',
  suppressionOffre: 'Si votre client l’a déjà, le supprimer d’Opus ne retire pas votre offre : jusqu’au %, il peut '
    + 'encore l’accepter.',
  suppressionAccepte: 'Vous l’avez noté accepté : si votre client l’a accepté, c’est un contrat, que la loi peut vous '
    + 'obliger à conserver plusieurs années, avec ce que votre client vous a signé ou écrit. Gardez-en d’abord une copie '
    + 'hors d’Opus.',
  suppressionCompte: 'Vos devis partent avec votre compte, ceux que vous avez notés acceptés aussi : gardez d’abord, '
    + 'hors d’Opus, une copie de ceux que vous devez conserver, avec ce que vos clients vous ont signé ou écrit.',
  vides: Object.freeze({
    brouillon: 'Aucun brouillon.',
    en_attente: 'Aucun devis en attente : un devis validé vient ici tant que vous n’avez pas noté la réponse de votre '
      + 'client.',
    a_modifier: 'Aucun devis à modifier. Quand votre client demande des modifications, notez-le sur la fiche du devis.',
    accepte: 'Aucun devis noté accepté.',
    refuse: 'Aucun devis noté refusé.',
    sans_suite: 'Aucun devis sans suite. Un devis vient ici quand sa validité est finie sans réponse notée.',
  }),
  partiels: '% devis de cette case ne sont pas affichés : les plus anciens.',
  partielsAttente: '% devis de cette case ne sont pas affichés : ceux dont la validité finit le plus tard.',
  /* LE SINGULIER, écrit par le constructeur (le cahier ne donne que le
     pluriel, « 12 devis … ne sont pas affichés ») : une case de 29 devis
     n'en cache qu'UN. À montrer au propriétaire. */
  partielUn: '1 devis de cette case n’est pas affiché : le plus ancien.',
  partielUnAttente: '1 devis de cette case n’est pas affiché : celui dont la validité finit le plus tard.',
  bande: '% document à ranger',
  /* LE PLURIEL de la bande, écrit par le constructeur (le cahier ne donne
     que « 1 document à ranger »). À montrer au propriétaire. */
  bandePlusieurs: '% documents à ranger',
  bandeSurIphone: 'Sur iPhone, ouvrez ces devis pour ranger leur document.',
  mentions: Object.freeze({
    valableJusquau: 'Valable jusqu’au %',
    valableEncore: 'Valable encore % jours',
    valableDemain: 'Valable jusqu’à demain',
    dernierJour: 'Dernier jour de validité',
    aModifier: 'Modifications demandées',
    accord: 'Accord du %',
    refuse: 'Refusé (noté le %)',
    finie: 'Validité finie le %',
    /* 2c-5b : une version (brouillon), et un devis validé qui en a une.
       « … en préparation » ferait 169,4 points sur les 170 de la carte à 320
       points (mesuré par la préparation 2) : « en cours ». */
    faitSuiteA: 'Fait suite à %',
    plusRecente: 'Une version plus récente existe',
    enCours: 'Nouvelle version en cours',
  }),
  ficheValableJusquau: 'Validé le % · valable jusqu’au % (%)',
  ficheFinie: 'Validité finie le %. Si votre client vous avait donné son accord avant, notez-le.',
  /* La ligne de validité d'un devis NOTÉ accepté ou refusé (ECRAN-18 : la
     date de fin n'y a plus de sens) : « Validé le … (valable 30 jours) ».
     Un des treize textes écrits après le premier passage du cahier. */
  ficheValableNote: 'Validé le % (valable %)',
  /* L'ÉCRAN (constructeur 3 de 2c-5a, 27/12). Quatre textes que le cahier
     NOMME sans les écrire dans §5.6 : le bouton du pied du mode
     (« Enregistrer », §5.4), son attente (« Enregistrement… », §5.4), le
     bouton du retrait (« Retirer la réponse notée », §10.1, question 8) et
     le bouton d'une confirmation (« Annuler », permis en toutes lettres par
     §6.3). */
  enregistrer: 'Enregistrer',
  enregistrement: 'Enregistrement…',
  retirerLaReponse: 'Retirer la réponse notée',
  annuler: 'Annuler',
  /* …et SEPT textes ÉCRITS PAR LE CONSTRUCTEUR 3, faute de leur forme dans
     le cahier — à montrer au propriétaire :
       - les boutons qui CONFIRMENT après `tardif`, `changerAccepte` et la
         confirmation d'un retrait (ces phrases finissent par une question) ;
       - la ligne de la fiche quand le rangement n'a pas pu être lu (cahier
         §4.5 : « la fiche dit qu'elle n'a pas pu le lire » — sans phrase) ;
       - ce que dit « Mes devis » quand le devis qu'on vient de quitter est
         dans une case COUPÉE (T35 : « l'écran le dit au lieu de défiler
         vers rien (la forme se décide à la construction) ») ;
       - les devis dont la base a rendu une case que cette version ne
         connaît pas (`rangementLu` rend `null` : jamais une case
         inventée), au singulier et au pluriel. */
  confirmerTardif: 'Le noter accepté',
  confirmerChangement: 'Le noter autrement',
  confirmerRetrait: 'Retirer la réponse',
  nonLue: 'La réponse notée de ce devis n’a pas pu être lue.',
  cibleCachee: 'Le devis que vous venez de quitter est dans cette case, parmi ceux qui ne sont pas affichés.',
  nonClasse: '1 devis n’a pas pu être classé dans une case : le voici.',
  nonClasses: '% devis n’ont pas pu être classés dans une case : les voici.',
  /* …et QUATRE textes ÉCRITS PAR LE CORRECTEUR de 2c-5a (27/12, après la
     relecture), à montrer au propriétaire — et les trois premiers au
     juriste, avec J-C15 :
       - un accord noté APRÈS la fin de validité (Q3 = A) : le contrat ne se
         forme que si l'artisan a accepté à son tour (C. civ. 1117, 1118
         al. 3, 1113, 1121 ; la phrase `tardif`, montrée avant de noter, le
         dit). Les trois confirmations qui disaient « s'il l'a vraiment
         accepté, le contrat existe » le disent aussi, quand la BASE a rendu
         `accord_tardif` (relecture DROIT-A1) ;
       - le jour a changé (minuit à Paris) depuis la lecture de la fiche :
         « Aujourd’hui » et « Hier » ne sont plus les mêmes jours, rien n'est
         écrit, et l'artisan vérifie avant d'enregistrer de nouveau
         (relectures E-1 et CODE-1). */
  changerAccepteTardif: 'Vous l’aviez noté accepté (accord du %), après la fin de validité. Le noter autrement ? S’il l’a '
    + 'vraiment accepté et que vous avez accepté sa réponse à votre tour, le contrat existe : changer la note ne le défait pas.',
  retirerAccepteTardif: 'Retirer la réponse notée ? S’il l’a vraiment accepté et que vous avez accepté sa réponse à votre tour, le '
    + 'contrat existe : retirer la note ne le défait pas.',
  suppressionAccepteTardif: 'Vous l’avez noté accepté après la fin de validité : si vous avez accepté sa réponse à votre tour, c’est '
    + 'un contrat, que la loi peut vous obliger à conserver plusieurs années, avec ce que votre client vous a signé ou écrit. '
    + 'Gardez-en d’abord une copie hors d’Opus.',
  jourChange: 'Le jour a changé depuis l’ouverture de cette fiche : « Aujourd’hui » et « Hier » ne sont plus les mêmes jours. '
    + 'Vérifiez quand vous avez eu son accord, puis touchez de nouveau « Enregistrer ». Rien n’a été enregistré.',
  /* ----------------------------------------------------------------------
     LA NOUVELLE VERSION D'UN DEVIS (2c-5b) — le plan, §3.1, MOT POUR MOT ; à
     montrer au propriétaire. Les six refus de la base (OP036) vivent dans
     `erreurs.js` (`REFUS_NOUVELLE_VERSION`).
     ---------------------------------------------------------------------- */
  /* Le bouton de la fiche. */
  faireVersion: 'Faire une nouvelle version',
  ouvrirVersion: 'Ouvrir la nouvelle version',
  pasDeVersion: 'Noté accepté : pour des travaux en plus, faites un nouveau devis.',
  /* La confirmation : le corps, toujours, puis UNE des trois suites. */
  versionTitre: 'Faire une nouvelle version de ce devis ?',
  versionCorps: 'Opus prépare un brouillon avec les mêmes lignes et les mêmes conditions ; si une réponse n’est pas '
    + 'reprise, il vous le dit en haut du brouillon. Vous le modifiez, puis vous le validez : il aura un nouveau numéro, '
    + 'et la date de ce jour-là.',
  versionCorpsCourt: 'Ce devis-ci ne change pas : si votre client l’a déjà, il peut encore l’accepter jusqu’au %, et '
    + 'vous restez tenu par lui.',
  versionCorpsFini: 'Ce devis-ci ne change pas ; il était valable jusqu’au %.',
  versionCorpsSimple: 'Ce devis-ci ne change pas.',
  versionOui: 'Préparer la nouvelle version',
  versionAttente: 'Préparation de la nouvelle version…',
  /* L'issue. */
  versionCoupure: 'Opus ne sait pas si la nouvelle version a été préparée : vérifiez votre réseau, puis réessayez. '
    + 'Elle ne sera pas préparée deux fois.',
  versionPrete: 'La nouvelle version est prête : elle est dans vos brouillons.',
  versionBasePasPrete: 'La base d’Opus n’est pas encore prête pour les nouvelles versions : rien n’a été préparé.',
  versionIdentifiant: 'Cet appareil ne sait pas préparer une nouvelle version : mettez Opus à jour. Rien n’a été '
    + 'préparé.',
  /* La fiche : UNE ligne, sans appui ; le numéro va au-dessus du bouton. */
  plusRecente: 'Une version plus récente existe.',
  enCours: 'Nouvelle version en cours.',
  numeroDeLaVersion: '%, validée le %.',
  faitSuiteAu: 'Fait suite au n° % du %.',
  faitSuiteSupprime: 'Fait suite au n° % (supprimé).',
  /* En haut du brouillon d'une version. */
  versionDe: 'Nouvelle version du devis n° % du %.',
  versionDeSupprime: 'Nouvelle version du devis n° % du % (supprimé d’Opus).',
  versionBloquee: 'Le devis n° % est noté accepté : tant qu’il l’est, cette nouvelle version ne se valide pas.',
  neufNonRecopie: 'Votre réponse à « Pour les droits de votre client » n’a pas été recopiée : répondez de nouveau dans '
    + '« Le chantier ».',
  signatureRetiree: 'Le paiement « À la signature » n’a pas été repris : choisissez-le de nouveau dans « Conditions », '
    + 's’il est permis.',
  urgencesRetirees: 'La marque « réparation urgente » de % lignes n’a pas été reprise : marquez-les de nouveau si '
    + 'l’urgence demeure.',
  urgenceRetiree: 'La marque « réparation urgente » d’une ligne n’a pas été reprise : marquez-la de nouveau si '
    + 'l’urgence demeure.',
  /* Noter « Accepté » un devis dont une version est en brouillon ;
     supprimer un brouillon qui est une version — la seconde phrase tombe
     quand l'ancien n'existe plus (`suppressionVersionSeule`). */
  accepteAvecVersion: 'Une nouvelle version est en préparation : tant que ce devis est noté accepté, elle ne se valide '
    + 'pas.',
  suppressionVersion: 'Définitif : ce brouillon et toutes ses lignes partent. Le devis n° % ne change pas.',
  suppressionVersionSeule: 'Définitif : ce brouillon et toutes ses lignes partent.',
  /* …et TROIS textes ÉCRITS PAR LE CORRECTEUR de 2c-5b (30/12, après la
     relecture), à montrer au propriétaire — les deux derniers au juriste
     aussi, avec J-C5 :
       - la lecture de ce qui n'a pas été repris a échoué : la confirmation
         promet « il vous le dit en haut du brouillon » (relectures ED-2 et
         CODE-1) — un « Réessayer » suit, qui ne relance qu'elle ;
       - l'ancien devis noté accepté APRÈS la validation de sa version :
         deux offres sont dehors, dont une est devenue un contrat. La fiche de la
         version le dit, et le mode de la réponse aussi, des deux côtés
         (relecture ED-3). */
  versionNonVerifiee: 'Opus n’a pas pu vérifier si toutes les réponses du devis n° % ont été reprises.',
  ancienAccepte: 'Le devis n° %, auquel celui-ci fait suite, est noté accepté.',
  accepteAvecVersionValidee: 'Une version plus récente est validée (n° %) : si votre client l’a déjà, il peut encore '
    + 'l’accepter tant qu’elle est valable.',
});

/* Pose les valeurs aux places « % », dans l'ordre. Un texte tapé n'y est
   jamais un motif : on coupe, on recolle (la forme de `remplirTexte`,
   `devis.js`, recopiée ici pour que ce fichier n'importe pas `devis.js`,
   qui charge d'autres fichiers). */
function remplir(modele, ...valeurs) {
  const morceaux = String(modele).split('%');
  return morceaux.reduce((s, m, i) => s + (i > 0 ? String(valeurs[i - 1] ?? '') : '') + m, '');
}

/* ================================================================== */
/*  LES DATES — par chaînes                                             */
/* ================================================================== */

/* Une date « AAAA-MM-JJ » qui existe au calendrier, ou `null`. */
function jourLisible(x) {
  if (typeof x !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(x.trim());
  if (!m) return null;
  const [a, mo, j] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(Date.UTC(a, mo - 1, j));
  return d.getUTCFullYear() === a && d.getUTCMonth() === mo - 1 && d.getUTCDate() === j ? x.trim() : null;
}

/** « 2027-01-09 » → « 09/01/2027 », par chaînes ; `null` si ce n'est pas un
 *  jour du calendrier. */
export function dateCourte(aaaammjj) {
  const j = jourLisible(aaaammjj);
  return j ? `${j.slice(8, 10)}/${j.slice(5, 7)}/${j.slice(0, 4)}` : null;
}

/** Le jour décalé de `n` jours (« 2027-01-09 », −1 → « 2027-01-08 ») — par
 *  `Date.UTC` sur les trois nombres : aucune heure, aucun fuseau. */
export function jourDecale(aaaammjj, n) {
  const j = jourLisible(aaaammjj);
  if (!j || !Number.isInteger(n)) return null;
  const d = new Date(Date.UTC(Number(j.slice(0, 4)), Number(j.slice(5, 7)) - 1, Number(j.slice(8, 10)) + n));
  const deux = (v) => String(v).padStart(2, '0');
  return `${String(d.getUTCFullYear()).padStart(4, '0')}-${deux(d.getUTCMonth() + 1)}-${deux(d.getUTCDate())}`;
}

/** Le jour d'une NOTE (« noté le … ») : `note_le`, un horodatage, au jour
 *  de Paris — comme la base juge. La chaîne n'est PAS modifiée. */
export function jourDeLaNote(noteLe) {
  return dateCourte(jourAParis(noteLe));
}

export { joursEntre };

/* ================================================================== */
/*  CE QUE LA BASE A RENDU — lu, jamais recalculé                        */
/* ================================================================== */

/**
 * LA RÉPONSE, LUE DANS UNE LIGNE DE `devis_suites` (une écriture rendue par
 * `.select()`), ou dans `rangement.suite` — aux NOMS DE LA BASE, comme
 * `rangement` : `{ suite, accord_le, accord_moyen, note_le }`. `null` pour
 * une ligne illisible (une réponse inconnue, aucune `note_le`).
 *
 * `note_le` est rendue TELLE QUE REÇUE (T12) : la même chaîne repart dans
 * le filtre d'une écriture conditionnée. Une date d'accord hors
 * « accepté » est rendue vide (la base la vide aussi).
 */
export function rowToReponse(row) {
  if (!row || typeof row !== 'object') return null;
  if (!SUITES.includes(row.suite)) return null;
  if (typeof row.note_le !== 'string' || row.note_le === '') return null;
  const accepte = row.suite === 'accepte';
  return {
    suite: row.suite,
    accord_le: accepte && typeof row.accord_le === 'string' ? row.accord_le : null,
    accord_moyen: accepte && FACONS.includes(row.accord_moyen) ? row.accord_moyen : null,
    note_le: row.note_le,
  };
}

/**
 * L'ISSUE D'UNE ÉCRITURE DE LA RÉPONSE (`api.noterLaReponse`,
 * `changerLaReponse`, `retirerLaReponse`), lue dans ce que PostgREST a rendu
 * — `{ data, error }`, ou `{ error }` pour une exception (une coupure, le
 * délai) :
 *   - `{ ok: true, reponse }` : la ligne RENDUE par l'écriture (T20 :
 *     l'écran affiche ce que la base a rangé, jamais ce qu'il a envoyé) ;
 *     `{ ok: true }` pour un retrait ;
 *   - `{ ok: false, entreTemps: true }` : une écriture CONDITIONNÉE sur
 *     `note_le` n'a trouvé aucune ligne — la réponse a été changée ou
 *     retirée entre-temps (T12) : l'écran le dit et relit ;
 *   - `{ ok: false, existeDeja: true, erreur }` : une création alors qu'une
 *     réponse existe déjà (23505) : l'écran relit ;
 *   - `{ ok: false, erreur, definitif }` : un refus (OP035 est définitif :
 *     jamais « Réessayer »), ou une coupure (pas définitive).
 * Une ligne illisible n'est jamais un succès : `{ ok: false, erreur: null }`.
 */
export function issueDeLaReponse(geste, { data = null, error = null } = {}) {
  if (error) {
    if (geste === 'noter' && String(error.code || '') === '23505') return { ok: false, existeDeja: true, erreur: error };
    return { ok: false, erreur: error, definitif: estUnRefusDefinitif(error) };
  }
  const lignes = Array.isArray(data) ? data : [];
  if (lignes.length === 0) return geste === 'noter' ? { ok: false, erreur: null } : { ok: false, entreTemps: true };
  if (geste === 'retirer') return { ok: true };
  const reponse = rowToReponse(lignes[0]);
  return reponse ? { ok: true, reponse } : { ok: false, erreur: null };
}

/** L'objet « rangement » rendu par la base (`rangement_de`, 57.1), ou
 *  `null` s'il ne se lit pas (aucune case connue). Rien n'est recalculé :
 *  une case que cette version ne connaît pas fait rendre `null` — l'écran
 *  dit alors qu'il n'a pas pu lire, jamais une case inventée. */
export function rangementLu(r) {
  if (!r || typeof r !== 'object' || Array.isArray(r)) return null;
  if (!CASES_DE_LA_LISTE.includes(r.zone)) return null;
  return r;
}

/** Les nombres des SEPT cases, comptés par la base AVANT la coupe (57.6,
 *  BASE-1) — le même objet dans chaque ligne de la liste. Une liste vide
 *  n'a pas de ligne : toutes les cases valent 0. Un nombre illisible vaut
 *  0 (jamais un nombre inventé au-dessus de ce que la base a compté). */
export function totauxDeLaListe(lignes) {
  const premiere = (Array.isArray(lignes) ? lignes : []).find((x) => x && x.totaux && typeof x.totaux === 'object');
  const t = premiere ? premiere.totaux : {};
  return Object.fromEntries(CASES_DE_LA_LISTE.map((c) => {
    const n = Number(t[c]);
    return [c, Number.isSafeInteger(n) && n >= 0 ? n : 0];
  }));
}

/** La case montrée à la PREMIÈRE ouverture de « Mes devis » (T35) : « En
 *  attente » si elle n'est pas vide, sinon la première case non vide dans
 *  l'ordre de la grille, sinon « Brouillons ». Au retour d'un devis, l'écran
 *  choisit la case de CE devis, pas celle-ci. */
export function zoneParDefaut(totaux) {
  const t = totaux && typeof totaux === 'object' ? totaux : {};
  const n = (c) => {
    const v = Number(t[c]);
    return Number.isSafeInteger(v) && v > 0 ? v : 0;
  };
  if (n('en_attente') > 0) return 'en_attente';
  return ZONES.find((c) => n(c) > 0) || 'brouillon';
}

/* ================================================================== */
/*  LES MISES EN FORME — elles LISENT la case, la fin et le jour         */
/* ================================================================== */

/** La façon d'un accord, dans la phrase de la note (« par écrit »…). */
function faconDansLaPhrase(moyen) {
  return TEXTES_DE_LA_REPONSE.faconDansLaPhrase[moyen] || null;
}

/* 2c-5b — LES DEUX LIENS QUE LA BASE A RENDUS (`version_plus_recente` et
   `fait_suite_a`, 57.5 et 57.6). Un objet sans identifiant lisible ne vaut
   rien : l'écran ne saurait pas quoi ouvrir. */
const texteLisible = (x) => (typeof x === 'string' && x.trim() !== '' ? x : null);
function versionPlusRecente(r) {
  const v = r && r.version_plus_recente;
  return v && typeof v === 'object' && !Array.isArray(v) && texteLisible(v.id) ? v : null;
}
function ancienDevis(r) {
  const a = r && r.fait_suite_a;
  return a && typeof a === 'object' && !Array.isArray(a) && texteLisible(a.id) ? a : null;
}

/**
 * LA MENTION D'UNE CARTE de « Mes devis » (cahier §5.2, ECRAN-9), lue dans
 * le rangement que la base a rendu ; `null` quand la case n'en porte pas
 * (la bande, un brouillon ordinaire, un rangement illisible). « Validité
 * finie » ne s'affiche JAMAIS sur un devis noté accepté ou refusé
 * (ECRAN-18).
 *
 * 2c-5b — UNE NOUVELLE VERSION EXISTE (préparation 2, §8.1) : VALIDÉE, elle
 * passe avant la validité et avant « Modifications demandées » (« En
 * attente », « À modifier », « Sans suite ») ; encore en BROUILLON, elle ne
 * se dit que dans « À modifier » — en attente, la validité décide encore.
 * « Acceptés » et « Refusés » ne changent pas : la réponse prime. Et un
 * BROUILLON qui est une version dit de quel devis (« Fait suite à … »).
 */
export function mentionDeLaCarte(rangement) {
  const r = rangementLu(rangement);
  if (!r) return null;
  const M = TEXTES_DE_LA_REPONSE.mentions;
  const s = r.suite && typeof r.suite === 'object' ? r.suite : null;
  if (r.zone === 'brouillon') {
    const a = ancienDevis(r);
    const numero = a ? texteLisible(a.numero) : null;
    return numero ? remplir(M.faitSuiteA, numero) : null;
  }
  const v = versionPlusRecente(r);
  if (v && v.statut === 'remis' && ['en_attente', 'a_modifier', 'sans_suite'].includes(r.zone)) return M.plusRecente;
  if (r.zone === 'en_attente') {
    const k = joursEntre(r.jour, r.fin_validite);
    if (k === null || k < 0) return null;
    if (k === 0) return M.dernierJour;
    if (k === 1) return M.valableDemain;
    if (k <= 7) return remplir(M.valableEncore, k);
    return remplir(M.valableJusquau, dateCourte(r.fin_validite));
  }
  if (r.zone === 'a_modifier') return v ? M.enCours : M.aModifier;
  if (r.zone === 'accepte') {
    const d = s ? dateCourte(s.accord_le) : null;
    return d ? remplir(M.accord, d) : null;
  }
  if (r.zone === 'refuse') {
    const d = s ? jourDeLaNote(s.note_le) : null;
    return d ? remplir(M.refuse, d) : null;
  }
  if (r.zone === 'sans_suite') {
    const d = dateCourte(r.fin_validite);
    return d ? remplir(M.finie, d) : null;
  }
  return null;
}

/**
 * LA LIGNE DE VALIDITÉ de la fiche (cahier §5.3, T7, DROIT-18, ECRAN-18) :
 *   - noté accepté ou refusé : « Validé le … (valable 30 jours) » ;
 *   - la validité finie (sans réponse, ou « à modifier ») : « Validité finie
 *     le …. Si votre client vous avait donné son accord avant, notez-le. » ;
 *   - sinon : « Validé le … · valable jusqu’au … (30 jours) ».
 * `validiteJours` : celle du devis (le bloc). `null` si le rangement ne se
 * lit pas, ou si une date manque.
 */
export function ligneDeValidite(rangement, validiteJours) {
  const r = rangementLu(rangement);
  if (!r || r.zone === 'brouillon') return null;
  const T = TEXTES_DE_LA_REPONSE;
  const valide = dateCourte(r.jour_du_devis);
  const jours = Number.isInteger(validiteJours) && validiteJours > 0 ? nombreDe(validiteJours, 'jour', 'jours') : null;
  const s = r.suite && typeof r.suite === 'object' ? r.suite : null;
  if (s && (s.suite === 'accepte' || s.suite === 'refuse')) {
    return valide && jours ? remplir(T.ficheValableNote, valide, jours) : null;
  }
  const fin = jourLisible(r.fin_validite);
  const jour = jourLisible(r.jour);
  if (fin && jour && fin < jour) return remplir(T.ficheFinie, dateCourte(fin));
  return valide && fin && jours ? remplir(T.ficheValableJusquau, valide, dateCourte(fin), jours) : null;
}

/**
 * LA LIGNE DE LA RÉPONSE NOTÉE, sur la fiche (cahier §5.3) : « Aucune réponse
 * notée », la note (accepté — tardif ou non —, refusé, à modifier), ou, pour
 * un devis dont le document n'a JAMAIS été rangé (`jamaisRange` : le bloc
 * n'a pas de `document_chemin`), « Vous pourrez noter sa réponse quand le
 * document de ce devis sera rangé. » — la base refuserait la note (OP035
 * `non_range`).
 */
export function ligneDeLaReponse(rangement, { jamaisRange = false } = {}) {
  const T = TEXTES_DE_LA_REPONSE;
  const r = rangementLu(rangement);
  const s = r && r.suite && typeof r.suite === 'object' ? r.suite : null;
  if (!s) return jamaisRange ? T.pasEncore : T.aucune;
  const note = jourDeLaNote(s.note_le);
  if (s.suite === 'accepte') {
    const accord = dateCourte(s.accord_le);
    const facon = faconDansLaPhrase(s.accord_moyen);
    if (!note || !accord || !facon) return null;
    if (s.accord_tardif === true) return remplir(T.noteAccepteTardif, note, accord, facon, dateCourte(r.fin_validite));
    return remplir(T.noteAccepte, note, accord, facon);
  }
  if (s.suite === 'refuse') return note ? remplir(T.noteRefuse, note) : null;
  if (s.suite === 'a_modifier') return note ? remplir(T.noteAModifier, note) : null;
  return null;
}

/** Le bouton de la fiche : « Noter la réponse de votre client » ou
 *  « Changer la réponse notée » ; `null` tant que le document n'a JAMAIS été
 *  rangé (le bouton est absent, cahier §5.3). */
export function boutonDeLaReponse(rangement, { jamaisRange = false } = {}) {
  if (jamaisRange) return null;
  const r = rangementLu(rangement);
  if (!r) return null;
  return r.suite && typeof r.suite === 'object' ? TEXTES_DE_LA_REPONSE.changer : TEXTES_DE_LA_REPONSE.noter;
}

/* ================================================================== */
/*  LE MODE « QU’A RÉPONDU VOTRE CLIENT ? » (cahier §5.4)                */
/* ================================================================== */

/** L'état de départ du mode : RIEN de choisi d'avance (ni la réponse, ni le
 *  jour, ni la façon), même quand une réponse est déjà notée. */
export function etatInitialDeLaReponse() {
  return { suite: null, quand: null, autreDate: null, accordMoyen: null };
}

/** Les bornes du calendrier de « Une autre date » : deux dates que la base a
 *  rendues — le jour du devis et le jour de Paris de la lecture. Aucune
 *  règle recalculée. */
export function bornesDuCalendrier(rangement) {
  const r = rangementLu(rangement);
  return { minimum: r ? jourLisible(r.jour_du_devis) : null, maximum: r ? jourLisible(r.jour) : null };
}

/** « Hier » est-il permis ? Non quand le devis a été validé AUJOURD'HUI
 *  (son accord ne peut pas dater d'hier, `hierFerme`). */
export function hierPermis(rangement) {
  const b = bornesDuCalendrier(rangement);
  if (!b.minimum || !b.maximum) return false;
  const hier = jourDecale(b.maximum, -1);
  return !!hier && hier >= b.minimum;
}

/** Le jour de l'accord que porte le choix « Quand ? » : aujourd'hui (le
 *  jour de la base), hier, ou la date choisie au calendrier ; `null` si rien
 *  n'est choisi ou si la date ne se lit pas. */
export function jourDeLAccord(rangement, { quand = null, autreDate = null } = {}) {
  const b = bornesDuCalendrier(rangement);
  if (quand === 'aujourdhui') return b.maximum;
  if (quand === 'hier') return b.maximum ? jourDecale(b.maximum, -1) : null;
  if (quand === 'autre') return jourLisible(autreDate);
  return null;
}

/** Ce qu'il manque pour enregistrer (la PREMIÈRE phrase de `manque`), ou
 *  `null` : la réponse, puis — pour « Accepté » — le jour, puis la façon.
 *  « Enregistrer » n'écrit rien tant qu'un choix manque. */
export function manqueDeLaReponse(rangement, etat) {
  const e = etat || {};
  const T = TEXTES_DE_LA_REPONSE.manque;
  if (!SUITES.includes(e.suite)) return T.reponse;
  if (e.suite !== 'accepte') return null;
  if (!jourDeLAccord(rangement, e)) return T.quand;
  if (!FACONS.includes(e.accordMoyen)) return T.facon;
  return null;
}

/** L'accord choisi est-il TARDIF — après la fin de validité que la base a
 *  rendue (Q3 = A : la base NOTE un accord tardif, l'écran explique AVANT) ?
 *  Une comparaison de deux dates « AAAA-MM-JJ », la même que celle de la
 *  base (`accord_le > fin`, 57.1). */
export function accordTardif(rangement, accordLe) {
  const r = rangementLu(rangement);
  const fin = r ? jourLisible(r.fin_validite) : null;
  const a = jourLisible(accordLe);
  return !!(fin && a && a > fin);
}

/** La confirmation `tardif`, remplie (le jour de l'accord, la fin de
 *  validité), ou `null` quand l'accord n'est pas tardif. */
export function phraseTardif(rangement, accordLe) {
  if (!accordTardif(rangement, accordLe)) return null;
  return remplir(TEXTES_DE_LA_REPONSE.tardif, dateCourte(accordLe), dateCourte(rangement.fin_validite));
}

/** La confirmation avant de CHANGER une réponse notée « accepté »
 *  (`changerAccepte`, avec le jour de l'accord) ; `null` sinon — changer un
 *  refus ou une demande de modifications ne demande rien. Un accord noté
 *  APRÈS la fin de validité (`accord_tardif`, rendu par la BASE, jamais
 *  recalculé ici) : `changerAccepteTardif` — le contrat n'existe que si
 *  l'artisan a accepté à son tour (relecture DROIT-A1). */
export function confirmationDuChangement(rangement) {
  const r = rangementLu(rangement);
  const s = r && r.suite && typeof r.suite === 'object' ? r.suite : null;
  if (!s || s.suite !== 'accepte') return null;
  const accord = dateCourte(s.accord_le);
  if (!accord) return null;
  return remplir(s.accord_tardif === true ? TEXTES_DE_LA_REPONSE.changerAccepteTardif : TEXTES_DE_LA_REPONSE.changerAccepte, accord);
}

/**
 * LA CONFIRMATION DE « RETIRER LA RÉPONSE NOTÉE » (ECRAN-4, DROIT-13) : une
 * phrase par cas, jamais deux —
 *   - noté accepté : `retirerAccepte` (le contrat ne se défait pas) ; un
 *     accord noté après la fin de validité (`accord_tardif`, de la base) :
 *     `retirerAccepteTardif` (relecture DROIT-A1) ;
 *   - sinon, la case RÉELLE où ira le devis, lue dans `zone_sans_reponse` :
 *     « Sans suite » (`retirerSansSuite`), « En attente » (`retirer`), ou,
 *     pour un devis dont le document est à ranger, sans destination.
 * `null` si rien n'est noté, ou si le rangement ne se lit pas.
 */
export function confirmationDuRetrait(rangement) {
  const r = rangementLu(rangement);
  const s = r && r.suite && typeof r.suite === 'object' ? r.suite : null;
  if (!s) return null;
  const T = TEXTES_DE_LA_REPONSE;
  if (s.suite === 'accepte') return s.accord_tardif === true ? T.retirerAccepteTardif : T.retirerAccepte;
  if (r.zone_sans_reponse === 'sans_suite') return T.retirerSansSuite;
  if (r.zone_sans_reponse === 'en_attente') return T.retirer;
  return T.retirerSansDestination;
}

/**
 * CE QUE DIT LA CONFIRMATION DE SUPPRESSION d'un devis validé, en plus de
 * celle de 2c-3b-4a (T32, Q4 = A) — UNE phrase, jamais deux :
 *   - noté accepté : `suppressionAccepte` ; un accord noté après la fin de
 *     validité (`accord_tardif`, de la base) : `suppressionAccepteTardif`
 *     (relecture DROIT-A1) ;
 *   - noté refusé : rien (l'offre a été refusée) ;
 *   - sinon, tant que la validité court : `suppressionOffre` (« jusqu’au … ») ;
 *   - la validité finie : rien.
 */
export function phraseDeLaSuppression(rangement) {
  const r = rangementLu(rangement);
  if (!r || r.zone === 'brouillon') return null;
  const s = r.suite && typeof r.suite === 'object' ? r.suite : null;
  if (s && s.suite === 'accepte') {
    return s.accord_tardif === true ? TEXTES_DE_LA_REPONSE.suppressionAccepteTardif : TEXTES_DE_LA_REPONSE.suppressionAccepte;
  }
  if (s && s.suite === 'refuse') return null;
  const fin = jourLisible(r.fin_validite);
  const jour = jourLisible(r.jour);
  if (!fin || !jour || fin < jour) return null;
  return remplir(TEXTES_DE_LA_REPONSE.suppressionOffre, dateCourte(fin));
}

/**
 * LA RÉPONSE RENDUE PAR UNE ÉCRITURE, POSÉE DANS LE RANGEMENT DE LA FICHE
 * (T20 : la fiche affiche la ligne RENDUE, jamais ce qu'elle a envoyé) :
 * `suite` est remplacé (ou retiré, `reponse` vide), et `accord_tardif`
 * recalculé par la MÊME comparaison de dates que la base. La CASE
 * (`zone`) n'est PAS recalculée — sa règle n'est pas au téléphone
 * (BASE-18) : elle reste celle de la dernière lecture, et `zone_a_relire`
 * dit qu'elle n'est plus sûre jusqu'à la prochaine (« Mes devis » est relu
 * au retour d'un devis). La fiche n'affiche pas la case ; `zone_sans_reponse`,
 * qui ne dépend pas de la réponse, reste juste.
 */
export function reponseDansLeRangement(rangement, reponse) {
  const r = rangementLu(rangement);
  if (!r) return null;
  const lue = reponse ? rowToReponse(reponse) : null;
  return {
    ...r,
    zone_a_relire: true,
    suite: lue ? { ...lue, accord_tardif: lue.suite === 'accepte' && accordTardif(r, lue.accord_le) } : null,
  };
}

/* ================================================================== */
/*  LA NOUVELLE VERSION D'UN DEVIS (2c-5b)                              */
/* ================================================================== */

/**
 * CE QUE LA FICHE PROPOSE, dans cet ordre — la première règle qui vaut :
 *   - `null` : le rangement n'est pas lu, ou c'est un brouillon — jamais
 *     « Faire une nouvelle version » sur un état qu'on ne connaît pas ;
 *   - `'ouvrir'` : une version existe, en brouillon ou validée — MÊME si
 *     l'ancien est noté accepté : c'est elle qu'OP036 (`ancien_accepte`)
 *     demande de supprimer, l'artisan doit pouvoir la retrouver ;
 *   - `'pasDeVersion'` : noté accepté, aucune version (la base refuserait :
 *     OP036 `accepte`) — une phrase, aucun bouton ;
 *   - `'faire'` : tout le reste, « à ranger » compris.
 */
export function boutonDeLaVersion(rangement) {
  const r = rangementLu(rangement);
  if (!r || r.zone === 'brouillon') return null;
  if (versionPlusRecente(r)) return 'ouvrir';
  if (r.suite && typeof r.suite === 'object' && r.suite.suite === 'accepte') return 'pasDeVersion';
  return 'faire';
}

/**
 * LE CORPS DE LA CONFIRMATION : `versionCorps`, puis UNE phrase sur ce
 * devis-ci (la règle de `phraseDeLaSuppression`) :
 *   - noté refusé, ou une fin de validité qui ne se lit pas : rien de promis
 *     (`versionCorpsSimple`) ;
 *   - la validité finie : « … il était valable jusqu’au … » ;
 *   - sinon, elle court encore — le dernier jour compris — : le client peut
 *     encore l'accepter.
 * « Court encore » se juge avec le jour que la BASE a rendu, jamais avec
 * l'horloge du téléphone. `null` quand la fiche ne propose pas de faire une
 * version.
 */
export function corpsDeLaVersion(rangement) {
  if (boutonDeLaVersion(rangement) !== 'faire') return null;
  const T = TEXTES_DE_LA_REPONSE;
  const r = rangementLu(rangement);
  const refuse = !!r.suite && typeof r.suite === 'object' && r.suite.suite === 'refuse';
  const fin = jourLisible(r.fin_validite);
  const jour = jourLisible(r.jour);
  let suite = T.versionCorpsSimple;
  if (!refuse && fin && jour) suite = remplir(fin < jour ? T.versionCorpsFini : T.versionCorpsCourt, dateCourte(fin));
  return `${T.versionCorps} ${suite}`;
}

/* « Le devis n° …, auquel celui-ci fait suite, est noté accepté. » : seulement
   si la base l'a dit d'un ancien qui existe encore (57.5, la clé `ancien`,
   rendue avec le rangement de la version). `null` sinon. */
function phraseDeLAncienAccepte(r) {
  const a = ancienDevis(r);
  const numero = a && a.existe !== false ? texteLisible(a.numero) : null;
  const avant = numero && r.ancien && typeof r.ancien === 'object' ? r.ancien : null;
  return avant && avant.accepte === true ? remplir(TEXTES_DE_LA_REPONSE.ancienAccepte, numero) : null;
}

/**
 * LA LIGNE COURTE de la carte de la fiche, sans appui — UNE seule phrase (deux
 * lignes pousseraient « Envoyer à votre client » sous la barre à 320 points) :
 *   - D'ABORD l'ancien devis noté ACCEPTÉ (relecture ED-3) : deux offres pour
 *     le même travail, dont une est un contrat — à lire AVANT d'envoyer
 *     celle-ci ; elle nomme l'ancien, et passe devant ce qui vient après
 *     (le bouton « Ouvrir la nouvelle version » le dit déjà) ;
 *   - puis ce qui vient APRÈS ce devis (« Une version plus récente existe. »,
 *     « Nouvelle version en cours. ») ;
 *   - sinon ce dont il est la suite (« Fait suite au n° … du …. », ou
 *     « … (supprimé). » si et seulement si la base a rendu `existe: false`).
 * `null` sinon.
 */
export function ligneDeLaVersion(rangement) {
  const r = rangementLu(rangement);
  if (!r || r.zone === 'brouillon') return null;
  const T = TEXTES_DE_LA_REPONSE;
  const accepte = phraseDeLAncienAccepte(r);
  if (accepte) return accepte;
  const v = versionPlusRecente(r);
  if (v) return v.statut === 'remis' ? T.plusRecente : T.enCours;
  const a = ancienDevis(r);
  const numero = a ? texteLisible(a.numero) : null;
  if (!numero) return null;
  if (a.existe === false) return remplir(T.faitSuiteSupprime, numero);
  const jour = dateCourte(a.jour);
  return jour ? remplir(T.faitSuiteAu, numero, jour) : null;
}

/** LA VERSION QU'OUVRE « Ouvrir la nouvelle version » : ce que la porte unique
 *  d'`OpusApp` demande — l'identifiant et le STATUT rendus par la base (une
 *  version déjà validée ouvre sa fiche, jamais la saisie), et son numéro (la
 *  barre de retour le dit). `null` sans version. */
export function versionAOuvrir(rangement) {
  const v = versionPlusRecente(rangementLu(rangement));
  return v ? { id: v.id, statut: v.statut, numero: texteLisible(v.numero) } : null;
}

/** Où va le bouton de la version sur la fiche : juste après « Envoyer à votre
 *  client » quand la réponse NOTÉE est « Modifications demandées » (c'est
 *  alors le geste attendu), sinon après la réponse. La réponse notée, pas la
 *  case : la case attend la relecture, et le bouton changerait de place sous
 *  le doigt après avoir noté. */
export function versionEnPremier(rangement) {
  const r = rangementLu(rangement);
  return !!(r && r.suite && typeof r.suite === 'object' && r.suite.suite === 'a_modifier');
}

/** « DEV-…, validée le …. », au-dessus du bouton « Ouvrir la nouvelle
 *  version », pour une version VALIDÉE ; `null` sinon (un brouillon n'a pas
 *  de numéro). */
export function numeroDeLaVersion(rangement) {
  const v = versionPlusRecente(rangementLu(rangement));
  if (!v || v.statut !== 'remis') return null;
  const numero = texteLisible(v.numero);
  const jour = dateCourte(v.jour);
  return numero && jour ? remplir(TEXTES_DE_LA_REPONSE.numeroDeLaVersion, numero, jour) : null;
}

/**
 * CE QUE DIT LE HAUT DU BROUILLON D'UNE VERSION, dans l'ordre d'affichage :
 * `[{ cle, phrase }]`, vide pour un devis qui n'est pas une version (ou qui
 * n'est plus un brouillon).
 *   - `versionDe`, toujours : le numéro et le jour COPIÉS dans le devis par
 *     la base (ils survivent à l'ancien) ; `versionDeSupprime` si et
 *     seulement si la base a rendu `existe: false` — une lecture ratée ne
 *     dit jamais « supprimé » ;
 *   - puis ce que l'ancien avait et que la version n'a pas (`ancien`, 57.5),
 *     relu à chaque ouverture, chaque phrase SE TAISANT dès que l'artisan a
 *     répondu : « Non » est une réponse, seule la réponse VIDE compte ; et
 *     l'urgence, dès qu'une ligne est marquée urgente ;
 *   - `versionBloquee` tant que l'ancien est noté accepté : la base
 *     refusera la validation (OP036).
 * Sans le rangement : la première seule, tant qu'il se lit ; et
 * `versionNonVerifiee` quand sa lecture a ÉCHOUÉ (`illisible`,
 * `lectureDeLaVersion`) — la confirmation a promis de dire ce qui n'est pas
 * repris, un silence passerait pour « tout est repris » (relectures ED-2 et
 * CODE-1).
 */
export function phrasesDeLaVersion({ devis = null, lignes = null, rangement = null, illisible = false } = {}) {
  const T = TEXTES_DE_LA_REPONSE;
  const numero = devis && devis.remplaceId ? texteLisible(devis.remplaceNumero) : null;
  const jour = numero ? dateCourte(devis.remplaceJour) : null;
  if (!numero || !jour || (devis.statut && devis.statut !== 'brouillon')) return [];
  const r = rangementLu(rangement);
  const a = ancienDevis(r);
  const supprime = !!a && a.existe === false;
  const phrases = [supprime
    ? { cle: 'versionDeSupprime', phrase: remplir(T.versionDeSupprime, numero, jour) }
    : { cle: 'versionDe', phrase: remplir(T.versionDe, numero, jour) }];
  if (illisible) return [...phrases, { cle: 'versionNonVerifiee', phrase: remplir(T.versionNonVerifiee, numero) }];
  const avant = !supprime && r && r.ancien && typeof r.ancien === 'object' ? r.ancien : null;
  if (!avant) return phrases;
  const vide = (x) => x === null || x === undefined;
  if (avant.accepte === true) phrases.push({ cle: 'versionBloquee', phrase: remplir(T.versionBloquee, numero) });
  if (avant.neuf === true && vide(devis.chantierNeufConso)) phrases.push({ cle: 'neufNonRecopie', phrase: T.neufNonRecopie });
  if (avant.signature === true && vide(devis.acompteALaSignature)) {
    phrases.push({ cle: 'signatureRetiree', phrase: T.signatureRetiree });
  }
  const urgences = Number(avant.urgences);
  if (Number.isSafeInteger(urgences) && urgences > 0 && Array.isArray(lignes) && !lignes.some((l) => l && l.urgence === true)) {
    phrases.push(urgences === 1
      ? { cle: 'urgenceRetiree', phrase: T.urgenceRetiree }
      : { cle: 'urgencesRetirees', phrase: remplir(T.urgencesRetirees, urgences) });
  }
  return phrases;
}

/**
 * CE QUE LA SAISIE GARDE de `api.rangementDuDevis(id)` pour un brouillon qui
 * est une version : `{ etat: 'lue', rangement }` quand la base a dit ce que
 * l'ancien avait — ou qu'il n'existe plus —, `{ etat: 'illisible',
 * rangement: null }` pour tout le reste (un échec, une exception — `null` —,
 * une réponse d'une autre forme, ou sans la clé `ancien`) : on n'a RIEN
 * vérifié, et l'écran le dit au lieu de se taire.
 */
export function lectureDeLaVersion(x) {
  const r = x && x.ok === true ? rangementLu(x.rangement) : null;
  const a = r ? ancienDevis(r) : null;
  const dit = !!a && (a.existe === false || (!!r.ancien && typeof r.ancien === 'object'));
  return dit ? { etat: 'lue', rangement: r } : { etat: 'illisible', rangement: null };
}

/** Sous « Accepté », dans le mode de la réponse, quand un AUTRE devis du même
 *  travail est en jeu : l'ancien, déjà noté accepté (`ancienAccepte`) ; puis
 *  la version de CE devis — en BROUILLON, elle ne se validera pas tant qu'il
 *  est noté accepté ; déjà VALIDÉE, son offre est dehors aussi, et le client
 *  peut l'accepter à son tour (relecture ED-3). Les deux, s'il le faut.
 *  `null` sinon. */
export function avertissementAccepteAvecVersion(rangement) {
  const T = TEXTES_DE_LA_REPONSE;
  const r = rangementLu(rangement);
  const v = versionPlusRecente(r);
  const numero = v && v.statut === 'remis' ? texteLisible(v.numero) : null;
  let version = null;
  if (v && v.statut === 'brouillon') version = T.accepteAvecVersion;
  else if (numero) version = remplir(T.accepteAvecVersionValidee, numero);
  return [r ? phraseDeLAncienAccepte(r) : null, version].filter(Boolean).join(' ') || null;
}

/** Le DÉBUT de la confirmation « Supprimer ce brouillon » quand il est une
 *  version (« Rien n’avait été envoyé au client » tromperait qui a envoyé
 *  l'ancien) ; `null` pour un brouillon ordinaire : sa phrase d'aujourd'hui.
 *  « Le devis n° … ne change pas. » tombe quand la base a dit que l'ancien
 *  n'existe plus. */
export function debutDeLaSuppressionDUneVersion({ devis = null, rangement = null } = {}) {
  const numero = devis && devis.remplaceId ? texteLisible(devis.remplaceNumero) : null;
  if (!numero) return null;
  const a = ancienDevis(rangementLu(rangement));
  const T = TEXTES_DE_LA_REPONSE;
  return a && a.existe === false ? T.suppressionVersionSeule : remplir(T.suppressionVersion, numero);
}

/* Les refus d'OP036 après lesquels un NOUVEAU devis est la bonne suite (la
   phrase de la base le dit) : l'écran pose « Nouveau devis » à côté. */
const REFUS_VERS_UN_NOUVEAU_DEVIS = Object.freeze(['lien_autre', 'demande_pleine', 'accepte']);

/**
 * L'ISSUE DE « FAIRE UNE NOUVELLE VERSION » (`api.faireUneNouvelleVersion`),
 * lue dans ce que PostgREST a rendu — `{ data, error }`, ou `{ error }` pour
 * une exception :
 *   - `{ ok: true, id, statut, existante }` : la version, neuve ou déjà là.
 *     `statut` vient de la BASE : une version existante peut être déjà
 *     validée (`remis`), sa fiche s'ouvre alors, pas la saisie ;
 *   - `{ ok: false, definitif: true, code, detail, phrase, nouveauDevis }` :
 *     OP036 ou OP027 — la phrase de la base ; `nouveauDevis` quand c'est la
 *     suite que la phrase propose ;
 *   - `{ ok: false, definitif: true, basePasPrete: true, phrase }` : la base
 *     n'a pas la fonction (PGRST202, 42883) ;
 *   - `{ ok: false, coupure: true, phrase }` : le réseau, le délai, ou une
 *     réponse qui ne se lit pas — on ne SAIT PAS si elle a été préparée,
 *     jamais « rien n’a été préparé ». Un second appel avec le MÊME
 *     identifiant est sans danger ;
 *   - `{ ok: false, identifiantPris: true, phrase }` : 23505, l'identifiant
 *     proposé est celui d'un AUTRE devis (une version née entre-temps, la
 *     base la rend elle-même) — le prochain essai en prend un neuf ;
 *   - `{ ok: false, definitif: false, phrase }` : le reste, réessayable.
 * `erreur` est l'erreur brute, quand il y en a une.
 */
export function issueDeLaVersion({ data = null, error = null } = {}) {
  const T = TEXTES_DE_LA_REPONSE;
  if (error) {
    const code = String(error.code || '');
    if (code === 'PGRST202' || code === '42883') {
      return { ok: false, definitif: true, basePasPrete: true, code, erreur: error, phrase: T.versionBasePasPrete };
    }
    if (estUneCoupure(error)) return { ok: false, coupure: true, erreur: error, phrase: T.versionCoupure };
    if (code === '23505') return { ok: false, identifiantPris: true, code, erreur: error, phrase: T.versionCoupure };
    if (estUnRefusDefinitif(error)) {
      const detail = code === 'OP036' ? texteLisible(error.details) : null;
      return {
        ok: false, definitif: true, code, detail, erreur: error, phrase: messageClair(error, ''),
        nouveauDevis: REFUS_VERS_UN_NOUVEAU_DEVIS.includes(detail),
      };
    }
    return { ok: false, definitif: false, code, erreur: error, phrase: messageClair(error, 'La nouvelle version') };
  }
  const id = data && typeof data === 'object' && !Array.isArray(data) ? texteLisible(data.id) : null;
  if (!id) return { ok: false, coupure: true, phrase: T.versionCoupure };
  return { ok: true, id, statut: data.statut === 'remis' ? 'remis' : 'brouillon', existante: data.existante === true };
}

/* ================================================================== */
/*  « MES DEVIS » — les phrases d'une case                              */
/* ================================================================== */

/** Le nom d'une case, avec son nombre : « En attente (2) ». SANS nombre
 *  quand les nombres ne sont pas connus (`totaux` absent : la liste n'a
 *  jamais été lue, ou la base ne les compte pas) — « Brouillons (0) » au
 *  dessus d'une carte de brouillon serait faux (relecture CODE-3). */
export function nomDeLaCase(zone, totaux) {
  const nom = TEXTES_DE_LA_REPONSE.zones[zone];
  if (!nom) return null;
  if (!totaux || typeof totaux !== 'object') return nom;
  const n = Number(totaux[zone]);
  return `${nom} (${Number.isSafeInteger(n) && n >= 0 ? n : 0})`;
}

/**
 * CE QUE DIT UNE CASE SOUS SES CARTES (T17) : vide → où arrive un devis
 * (`vides`) ; coupée → combien ne sont pas affichés (`partiels`, et pour
 * « En attente » `partielsAttente`) ; sinon `null`. Une case ne dit JAMAIS
 * « Aucun devis … » quand son total est positif : `affichees` (les cartes
 * reçues) et `total` (compté par la base avant la coupe) ne se confondent
 * pas. `total: null` — le nombre n'est pas connu (la liste n'a jamais été
 * lue) : la case ne dit RIEN, ni « Aucun… » ni « … ne sont pas affichés »
 * (relecture CODE-3).
 */
export function phraseDeLaCase(zone, { total = 0, affichees = 0 } = {}) {
  const T = TEXTES_DE_LA_REPONSE;
  if (!ZONES.includes(zone)) return null;
  if (total === null) return null;
  const t = Number.isSafeInteger(total) && total > 0 ? total : 0;
  const a = Number.isSafeInteger(affichees) && affichees > 0 ? affichees : 0;
  if (t === 0) return T.vides[zone];
  const caches = t - a;
  if (caches <= 0) return null;
  if (zone === 'en_attente') return caches === 1 ? T.partielUnAttente : remplir(T.partielsAttente, caches);
  return caches === 1 ? T.partielUn : remplir(T.partiels, caches);
}

/**
 * LA CASE D'UNE CARTE de « Mes devis » : celle que la BASE a rendue
 * (`rangement.zone`, lue par `rangementLu`) — jamais recalculée. Une seule
 * exception, et elle n'invente rien : un brouillon que la saisie vient de
 * poser dans la liste (`rangerDansMesDevis`, T40) n'a pas encore été relu,
 * donc pas de rangement ; c'est un brouillon (`statut`), et la règle de la
 * base le met dans « Brouillons » quoi qu'il arrive (sa ligne 1). `null`
 * pour un devis VALIDÉ dont la case ne se lit pas : l'écran le dit
 * (`nonClasse`), jamais une case devinée.
 */
export function caseDeLaCarte(devis) {
  const r = rangementLu(devis && devis.rangement);
  if (r) return r.zone;
  return devis && devis.statut === 'brouillon' ? 'brouillon' : null;
}

/** Le nombre de cartes de CHAQUE case (les sept, la bande comprise) dans une
 *  liste — et `null` à part, pour les cartes qui ne se classent pas. */
export function comptesDesCartes(liste) {
  const c = Object.fromEntries([...CASES_DE_LA_LISTE.map((k) => [k, 0]), ['null', 0]]);
  for (const d of Array.isArray(liste) ? liste : []) {
    const k = caseDeLaCarte(d);
    c[k === null ? 'null' : k] += 1;
  }
  return c;
}

/**
 * LES NOMBRES MONTRÉS SUR LES CASES (T40) : ceux que la base a comptés AVANT
 * la coupe (`totauxLus`), ajustés de ce que l'écran a changé depuis la
 * lecture — un brouillon posé par la saisie (+1 dans « Brouillons »), un
 * devis supprimé (−1 dans sa case). Ils se DÉDUISENT des cartes : le nombre
 * de cartes de chaque case maintenant, moins celui de la lecture
 * (`comptesLus`, `comptesDesCartes` de la liste lue). Écrits ainsi, deux
 * écritures rapprochées du même brouillon ne le comptent jamais deux fois
 * (un compteur « +1 » le ferait). Jamais sous 0. La liste est RELUE au
 * retour d'un devis : ces nombres ne vivent que jusque-là.
 */
export function totauxAffiches(totauxLus, comptesLus, liste) {
  const t = totauxLus && typeof totauxLus === 'object' ? totauxLus : {};
  const avant = comptesLus && typeof comptesLus === 'object' ? comptesLus : {};
  const maintenant = comptesDesCartes(liste);
  return Object.fromEntries(CASES_DE_LA_LISTE.map((c) => {
    const lu = Number(t[c]);
    const base = Number.isSafeInteger(lu) && lu >= 0 ? lu : 0;
    const a = Number.isSafeInteger(avant[c]) ? avant[c] : maintenant[c];
    return [c, Math.max(0, base + maintenant[c] - a)];
  }));
}

/**
 * LA CASE OÙ REVENIR après la fiche d'un devis (T35) : celle du rangement
 * que la fiche a LU — jamais celle d'un rangement qu'une écriture vient de
 * changer sans relecture (`zone_a_relire` : la case dépend de la base, pas
 * de l'écran). La bande (`a_ranger`) n'est pas une case : on reste dans la
 * case choisie, la carte est au-dessus de la grille. `null` : on ne sait pas
 * (la liste relue le dira).
 */
export function caseDuRetour(rangement) {
  const r = rangementLu(rangement);
  if (!r || r.zone_a_relire === true) return null;
  return ZONES.includes(r.zone) ? r.zone : null;
}

/** La phrase des cartes qui ne se classent pas (`nonClasse`, `nonClasses`),
 *  ou `null` quand il n'y en a aucune. */
export function phraseDesNonClasses(n) {
  const v = Number(n);
  if (!Number.isSafeInteger(v) || v <= 0) return null;
  return v === 1 ? TEXTES_DE_LA_REPONSE.nonClasse : remplir(TEXTES_DE_LA_REPONSE.nonClasses, v);
}

/** Le titre de la bande des documents à ranger : « 1 document à ranger »,
 *  « 3 documents à ranger » ; `null` quand il n'y en a aucun. */
export function titreDeLaBande(n) {
  const v = Number(n);
  if (!Number.isSafeInteger(v) || v <= 0) return null;
  return v === 1 ? remplir(TEXTES_DE_LA_REPONSE.bande, 1) : remplir(TEXTES_DE_LA_REPONSE.bandePlusieurs, v);
}
