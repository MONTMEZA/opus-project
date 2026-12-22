/**
 * LA SÉANCE D'UN APERÇU — la suite des étapes que l'écran montre, du geste
 * au document (étape 2c-1, cahier §5.3, §6.2, §6.3).
 *
 * CE QUE CE FICHIER FAIT
 * ----------------------
 * Une séance naît d'un GESTE (« Aperçu du devis », ou un exemple), jamais
 * d'un effet au montage : c'est le geste qui la crée et la démarre (K2).
 * Elle enchaîne, chacune annoncée à l'écran par son état :
 *   (attendre un aperçu précédent) → enregistrement → lecture → composition
 *   → mise en page → marque → prêt
 * — ou, pour une séance née d'un CHOIX de présentation (M1, cahier §6.1) :
 *   (attendre) → présentation → composition → mise en page → marque → prêt,
 * sans rien enregistrer ni relire : elle reprend la lecture de la séance
 * qu'elle remplace (`dansLaPresentation`).
 * et s'arrête sur un REFUS qui dit quoi, avec UN bouton : « Réessayer » quand
 * réessayer peut réussir, « Revenir au devis » quand réessayer tout de suite
 * rendrait la même réponse (§6.3 : relancer un refus d'enregistrement
 * relancerait le même échec ; une base en retard, un droit refusé, une forme
 * illisible aussi).
 *
 * L'ARRÊT (E-M4). `arreter()` — appelé au démontage du corps de la carte,
 * quel que soit le chemin de sortie (la flèche, la barre du bas, un autre
 * écran, la saisie démontée) — pose un drapeau lu AVANT CHAQUE ÉTAPE : la
 * chaîne s'arrête là où elle en est ; un fichier arrivé après l'arrêt est
 * effacé à son arrivée ; un fichier déjà rangé est effacé. Un seul mécanisme
 * pour toutes les sorties.
 *
 * LES DURÉES ET LES MINUTEURS VIVENT ICI (`maintenant` et `attendre` sont
 * passés), jamais dans un rendu React : un `Date.now()` dans le corps d'un
 * composant fait monter le cliquet du linter. Le cahier ne donnait pas
 * `attendre` à la séance ; sans lui, elle ne tiendrait ni les 30 s d'attente
 * d'un aperçu précédent, ni les 5 s après lesquelles elle prévient qu'un long
 * devis peut prendre une minute.
 *
 * LES ANNONCES (VoiceOver) : au début, à la fin (« Aperçu prêt, 3 pages ») et
 * à l'échec seulement — des annonces rapprochées se coupent l'une l'autre. LE
 * DOIGT : une vibration de réussite quand l'aperçu est prêt, d'échec au
 * refus, rien aux étapes (une attente de 10 à 60 s est le moment où l'on
 * regarde ailleurs).
 *
 * LA PRÉSENTATION ENREGISTRÉE ET LE LOGO (M2, cahier §4.4, §5.3, §6.3). Une
 * séance née du geste ne demande AUCUNE présentation (`presentation: null`) :
 * la composition prend celle de « Mon entreprise » (`presentation_devis`),
 * « Épuré » quand rien n'est enregistré, « Épuré » aussi quand la valeur
 * n'est pas connue de cette version — et elle DIT laquelle elle a montrée.
 * L'état prêt porte la présentation MONTRÉE (celle que la composition rend),
 * l'enregistrée et le drapeau « inconnue » ; un choix compare à la MONTRÉE.
 * Le logo est lu une fois par la saisie, au geste, et gardé avec la lecture :
 * changer de présentation ne le relit jamais. Un logo illisible ne refuse
 * pas l'aperçu : la page est celle d'un devis sans logo, l'écran le DIT
 * (A9), et l'annonce aussi (« …, sans votre logo »).
 *
 * La forme rendue est celle que `useSyncExternalStore` lit : `abonner(rappel)`
 * et `lire()`, qui rend le MÊME objet tant que l'état ne change pas.
 *
 * CE QUE LA VALIDATION LIRA (2c-3b-4b, plan v2 §B.1). Pour un VRAI devis —
 * la lecture de la saisie porte `validation`, jamais celle d'un exemple —,
 * l'état prêt (et `web`) porte aussi ce que `peutValider`, la feuille de
 * confirmation et la chaîne liront (`validation-devis.js`) : l'empreinte, les
 * rendus et le statut que la base a rendus, la liste « Pour le remettre »,
 * les quatre faits de l'instantané qui datent la confirmation, le devis, le
 * logo jugé et le nombre de mentions à compléter de la page. Et
 * `pourValider()` rend l'état de l'instant AVEC le jeton de sa lecture : un
 * successeur de `dansLaPresentation` a le même, une séance neuve un autre
 * (c'est lui qui tient l'issue d'un refus à travers un changement de
 * présentation, M-1). Rien n'est relu, rien n'est écrit.
 *
 * CE FICHIER N'IMPORTE RIEN : `node` le fait tourner avec des faux
 * (`verifier-apercu`, H).
 */

/** Ce que l'écran écrit à chaque étape (A.2). */
export const TEXTES_DES_ETAPES = Object.freeze({
  attente_precedent: 'Un aperçu précédent se termine encore…',
  enregistrement: 'Enregistrement de vos dernières modifications…',
  lecture: 'Lecture du devis…',
  mise_en_page: 'Mise en page…',
  marque: 'Marque « APERÇU » sur chaque page…',
  /* M1 (cahier §6.2) : l'étape d'une séance née d'un choix. « {nom} » est
     rempli par une FONCTION (`texteDeLEtape`), avec le NOM de la
     présentation — jamais sa clé. */
  presentation: 'Présentation « {nom} »…',
  /* 2c-3b-2 (cahier 2c-3b §4.8, DR-20) : l'étape de la marque d'une page
     VALIDÉE — celle de l'exemple « devis validé » d'Opus Dev, aujourd'hui.
     « Marque « APERÇU » sur chaque page… » y serait faux : le tampon validé
     ne pose pas « APERÇU », il pose le numéro du devis dans le pied de
     chaque page. Texte d'Opus, à montrer au propriétaire. */
  marque_valide: 'Numéro du devis sur chaque page…',
});

/**
 * LES TROIS PRÉSENTATIONS QUE L'ÉCRAN SAIT CHOISIR (M1, cahier §6.2) — les
 * clés du gabarit (`PRESENTATIONS`, `devis-html.js`), écrites une SECONDE
 * fois ici, VOULU : ce fichier n'importe rien (C.1), et `verifier-apercu`
 * compare les deux listes, dans le même ordre. Épuré d'abord : c'est la
 * présentation par défaut, celle où l'aperçu s'ouvre toujours.
 */
export const PRESENTATIONS_DE_L_ECRAN = Object.freeze(['epure', 'classique', 'compact']);

/** La phrase qui s'ajoute à « Mise en page… » passé 5 s (E-M8). */
export const PHRASE_LONG_DEVIS = 'Sur un long devis, cela peut prendre jusqu’à une minute.';
export const DELAI_PHRASE_LONGUE = 5000;

/** Combien de temps attendre un aperçu précédent qui se termine. */
export const DELAI_PRECEDENT = 30000;

/** Les deux boutons d'un refus (§6.3). */
export const BOUTONS = Object.freeze({ reessayer: 'Réessayer', revenir: 'Revenir au devis' });

/** Les phrases des refus que la séance compose elle-même (§6.3, §5.5). Les
 *  autres viennent de la fabrication (`PHRASES_DE_LA_FABRICATION`), des
 *  lectures (la saisie les nomme) ou de `coherenceRegime`. */
export const PHRASES_DE_LA_SEANCE = Object.freeze({
  precedent: 'Un aperçu précédent se termine encore : réessayez dans quelques secondes.',
  devisAbsent: '[lecture du devis] Ce devis n’existe plus, ou n’est plus à vous.',
  prefixeRegime: '[régime de TVA] ',
  prefixeEnregistrement: '[enregistrement] Il n’y a pas d’aperçu : ',
  enteteEnAttente: 'l’en-tête du devis n’est pas encore en base.',
  affichage: '[affichage] Le document n’a pas pu s’afficher.',
  inattendue: ' Une erreur inattendue a arrêté l’aperçu.',
  /* Les trois phrases d'une liste de « Mon entreprise » non lue (2c-2,
     `lieuxNonLus`, `signesNonLus`, `sousTraitantsNonLus`) sont RETIRÉES à
     l'étape 0 de 2c-3b (ECR-8) : leur refus, `liste_non_lue`, ne pouvait
     plus arriver — la base rend toujours ses listes, la démonstration passe
     `[]`, les exemples les leurs (`instantane-devis.js`). */
  /* 2c-3a (cahier §6) : L'INSTANTANÉ VIENT DE LA BASE (`instantane_du_devis`).
     Trois refus quand l'application et la base ne sont pas à la même
     version — jamais la faute du devis, d'où le subjonctif (DR-11) et
     « Revenir au devis » : relire tout de suite rendrait la même réponse.
       - `baseEnRetard` : la fonction n'existe pas encore (la migration n'est
         pas passée), ou elle rend une forme PLUS ANCIENNE que celle que
         cette application compose (`base_en_retard`) ;
       - `versionBase` : une forme PLUS RÉCENTE (`version_base`) — c'est
         l'application qui est en retard ; « mettez Opus à jour », comme
         OP016, sans délai ni lien ;
       - `formeBase` : une forme inattendue (`forme_base`). */
  baseEnRetard: '[lecture du devis] La base d’Opus n’est pas encore à jour pour l’aperçu des devis : '
    + 'ce n’est pas que ce devis ait un problème.',
  versionBase: '[lecture du devis] La base d’Opus est plus récente que cette version de l’application : '
    + 'mettez Opus à jour pour voir l’aperçu.',
  formeBase: '[lecture du devis] La base d’Opus a répondu sous une forme que cette version de l’application ne sait pas lire : '
    + 'ce n’est pas que ce devis ait un problème.',
  /* 2c-3a (relecture TEL-2, ECR-6) : la base refuse d'exécuter la fonction
     de l'instantané (42501 « permission denied for function »). Le plus
     souvent, c'est la SESSION qui s'est perdue : le téléphone retombe sur
     la clé publiable, et la fonction n'est pas permise sans compte. La
     phrase parle d'abord de la session, avec « Revenir au devis » ; le code
     et le message restent dans le détail (Opus Dev). La phrase générique
     d'`erreurs.js` (« Il manque un `grant execute` … ») ne change pas : elle
     sert d'autres écrans. */
  sessionPerdue: '[lecture du devis] Votre session a peut-être expiré : fermez Opus, rouvrez-le et reconnectez-vous, '
    + 'puis réessayez.',
});

/* La phrase de chaque refus de l'instantané de la BASE (2c-3a, cahier §4.5)
   — les raisons que rend `instantaneDeLaBase` (`instantane-devis.js` : ce
   fichier n'importe rien, `verifier-apercu` compare les deux listes). */
const PHRASE_DE_LA_BASE = Object.freeze({
  base_en_retard: PHRASES_DE_LA_SEANCE.baseEnRetard,
  version_base: PHRASES_DE_LA_SEANCE.versionBase,
  forme_base: PHRASES_DE_LA_SEANCE.formeBase,
});
export const RAISONS_DE_LA_BASE = Object.freeze(Object.keys(PHRASE_DE_LA_BASE));

/* `PREFIXE_BASE_ET_TELEPHONE` et les lignes de la comparaison d'Opus Dev
   vivent dans `empreintes-apercu.js` depuis l'étape 0 de 2c-3b (TEL-5) :
   elles ne servent qu'à Opus Dev, et partaient dans la version publiée.
   `controleDe`, lui, reste ici : la séance garde la comparaison sous sa
   forme fermée, et une version publiée n'en reçoit jamais (`null`). */

/**
 * LA COMPARAISON DE LA BASE ET DU TÉLÉPHONE (2c-3a, cahier §4.1, §6 ; Opus
 * Dev seulement) — ce que la saisie rend dans `controle`, gardé sous sa
 * forme FERMÉE : `{ egal: true }`, `{ egal: false, chemins }` (au moins un
 * chemin, des chaînes seulement : des noms de clés et des indices, jamais
 * une valeur) ou `{ echec }` (le NOM de la lecture qui a échoué, jamais son
 * message). Toute autre forme est oubliée (`null`) : la ligne de « Détails
 * de la fabrication » se tait plutôt que de dire n'importe quoi.
 */
export function controleDe(c) {
  if (!c || typeof c !== 'object' || Array.isArray(c)) return null;
  if (c.egal === true) return Object.freeze({ egal: true });
  if (c.egal === false && Array.isArray(c.chemins) && c.chemins.length > 0 && c.chemins.every((x) => typeof x === 'string')) {
    return Object.freeze({ egal: false, chemins: Object.freeze([...c.chemins]) });
  }
  if (typeof c.echec === 'string' && c.echec) return Object.freeze({ echec: c.echec });
  return null;
}

/** Ce que VoiceOver entend à la fin. */
export const ANNONCE_WEB = 'Aperçu prêt.';

/** La phrase posée AU-DESSUS du document quand les polices d'Opus n'ont pas
 *  servi (§4.9, l'issue `telephone` d'`issueDesPolices`) — l'écran
 *  seulement, jamais la page. */
export const PHRASE_POLICES_DU_TELEPHONE = 'Les polices d’Opus n’ont pas servi : ce rendu utilise celles du téléphone, '
  + 'et la mise en page peut différer.';

/* Le nombre et son mot — la règle de `nombreDe` (`formats.js`) : le
   singulier en dessous de deux. Écrite ici une seconde fois (ce fichier
   n'importe rien) ; `verifier-apercu` compare les deux. */
export function nombreLocal(n, singulier, pluriel) {
  const v = Number(n);
  return `${String(n)} ${Number.isFinite(v) && Math.abs(v) >= 2 ? pluriel : singulier}`;
}

/** « Aperçu prêt, 3 pages » — et, quand le logo de « Mon entreprise » n'a
 *  pas pu être lu (M2, A9 bis, ECT-9), « Aperçu prêt, 3 pages, sans votre
 *  logo » : VoiceOver doit l'entendre, la phrase A9 ne s'annonce pas seule. */
export const annoncePrete = (pages, sansLogo = false) => `Aperçu prêt, ${nombreLocal(pages, 'page', 'pages')}`
  + `${sansLogo === true ? ', sans votre logo' : ''}`;

/**
 * LES TEXTES DE L'ÉCRAN DE L'APERÇU (Annexe A.2) — jamais dans la page. Écrits
 * UNE fois, ici, pour que la rangée, la carte, le corps, le cadre web et
 * l'écran des exemples disent la même chose, et que `verifier-apercu` (H.2)
 * les compare à ses oracles écrits en toutes lettres.
 */
/* Le tronc commun des têtes A1 à A3 (M2, cahier §6.3) : écrit une fois, les
   fins diffèrent. */
const TRONC_DE_LA_TETE = 'Choisissez une présentation pour voir ce devis autrement. Votre devis ne change pas, et ce choix '
  + 'n’est pas gardé : ';

export const TEXTES_DE_L_ECRAN = Object.freeze({
  rangee: 'Aperçu du devis (page A4)',
  rangeeVoix: 'Voir l’aperçu du devis, en pages A4, sans numéro. Opus ne l’envoie nulle part.',
  pasEnBase: 'L’aperçu sera possible dès que ce devis aura une ligne ou un objet.',
  /* Le brouillon A un objet ou une ligne, mais il n'est pas encore en base
     (l'envoi continue, ou il a échoué) : la phrase d'au-dessus lui dirait
     qu'il lui manque ce qu'il vient d'écrire. La même place, 44 points. */
  pasEncoreEnregistre: 'L’aperçu sera possible dès que ce devis sera enregistré.',
  android: 'L’aperçu en pages A4 se fait sur iPhone.',
  titre: 'Aperçu du devis',
  retour: '‹ Devis',
  retourVoix: 'Revenir au devis',
  depliant: 'Ce que montre cet aperçu',
  /* `replier` (« Revenir au document ») ne sert qu'au bouton des « Détails
     de la fabrication », qui n'existe qu'en Opus Dev : il a rejoint
     `TEXTES_D_OPUS_DEV` (`empreintes-apercu.js`) — 2c-3b-2, allègement
     (pistes A et B réunies). */
  /* « CE QUE MONTRE CET APERÇU », UN FAIT PAR PHRASE (2c-2, cahier §6.1, EC4,
     D35) : `pasComplet` (« ce qui viendra est marqué dans la page
     « [prochaine version d’Opus : …] » ») a disparu avec les places de
     2c-1 — la page n'en porte plus aucune (réponse Q2 du propriétaire, le
     29/11 : le bâtiment neuf n'a pas de place non plus). Chaque phrase n'est
     dite que dans SON état (`phrasesDeLApercu`).
     2c-3b-4b (plan v2 de la reprise, §E.3, mineur 4) : le numéro et la date
     se posent à la VALIDATION, et la date imprimée est celle de ce jour-là,
     pas celle de l'envoi (2c-4). */
  numeroEtDate: 'Le numéro et la date du devis se poseront quand vous le validerez avec « Valider et numéroter » : '
    + 'ce sera la date du jour de la validation, pas celle du jour où vous l’enverrez.',
  /* M1 (cahier §6.2) : la phrase de 2c-2 (« La présentation changera avec
     les trois modèles et votre logo ; le contenu, non. ») est retirée — les
     trois présentations existent. Celle-ci dit laquelle on regarde ;
     « {nom} » est rempli par une fonction (`phrasesDeLApercu`), et la
     phrase est OMISE quand le nom n'est pas connu. Depuis M2, elle ne se dit
     plus que d'un EXEMPLE (cahier §6.3) : un devis dit A5 à A7 bis. */
  presentation: 'Cet aperçu est en présentation « {nom} » ; le contenu du devis est le même dans les trois présentations.',
  neuf: 'Ce devis porte sur un bâtiment neuf ou une transformation importante (« Le chantier ») : ces chantiers '
    + 'sortent des règles du code de la consommation sur les contrats signés hors de vos locaux ou à distance '
    + '(art. L.\u00a0221-2), donc la page ne porte ni le droit de rétractation et son formulaire, ni '
    + 'la demande de commencer avant la fin du délai, ni les sept jours avant tout paiement. Ce que le code de la '
    + 'construction peut demander est dit sous « À vérifier », dans « Pour le remettre ».',
  exemple: 'Cet exemple est inventé : il ne se remet jamais.',
  fichier: 'Opus ne l’envoie nulle part ; il est effacé quand vous fermez cet aperçu '
    + '(après une fermeture forcée d’Opus, le prochain aperçu l’efface).',
  rienNeManque: 'Rien ne manque de ce qu’Opus vérifie aujourd’hui.',
  web: 'Au navigateur : ni pages, ni marque sur chaque page, ni numéros de page.',
  bandeWeb: 'APERÇU — ce document n’est pas remis',
  /* 2c-3b-4b (plan v2 §D.4, PAGE-7) : la bande de la page d'un devis
     VALIDÉ au navigateur (l'exemple validé, ou un devis validé ouvert là) —
     jamais « APERÇU », jamais « pas remis ». */
  bandeWebValide: 'Page du devis, sans ses pages A4 ni leurs marques : le document se fabrique sur iPhone.',
  /* LES TEXTES QUI NE SERVENT QU'À OPUS DEV (« Détails de la fabrication »,
     la ligne et les sept boutons des exemples de « Mes devis », le titre de
     l'écran des exemples) ont déménagé dans `TEXTES_D_OPUS_DEV`
     (`empreintes-apercu.js`, chargé seulement dans des branches
     « if (__DEV__) » ou des ternaires « __DEV__ ? ») — 2c-3b-2, allègement du
     paquet publié : ils y partaient, et n'y servaient jamais. Restent ici
     ceux que lisent les fonctions de CE fichier (`exemple`, `exempleValide`,
     `teteExemple`, `presentation`) : il n'importe rien et `node` le fait
     tourner, il ne peut pas nommer `__DEV__`. */
  /* LE CHOIX DE LA PRÉSENTATION (M1, cahier §6.2, §6.3, §6.4) : la cible de
     la rangée, son indice pour VoiceOver (fermée, puis ouverte), et chaque
     présentation, son NOM et sa phrase.
     LA TÊTE DU DÉPLIANT (M2, cahier §6.3, A1 à A4) n'est plus UNE phrase :
     M2 dit où vit le choix (« Mon entreprise »), le jour où c'est vrai. La
     règle qui choisit la tête est `teteDuChoix` ; « l’aperçu s’ouvre
     toujours en « Épuré » » n'est plus vrai d'un devis (S43). */
  presentationCible: 'Présentation',
  presentationIndice: 'Essayer une autre présentation de ce devis.',
  presentationIndiceOuvert: 'Touchez de nouveau pour revenir au document.',
  /* A1 : une présentation enregistrée ; « {nom} » rempli par une fonction. */
  teteEnregistree: `${TRONC_DE_LA_TETE}l’aperçu s’ouvre toujours dans la présentation de vos devis, « {nom} », choisie dans `
    + '« Mon entreprise ».',
  /* A2 : rien d'enregistré. */
  teteParDefaut: `${TRONC_DE_LA_TETE}l’aperçu s’ouvre toujours en « Épuré », tant que vous n’en choisissez pas une autre dans `
    + '« Mon entreprise ».',
  /* A3 : une valeur enregistrée que cette version ne connaît pas. */
  teteInconnue: `${TRONC_DE_LA_TETE}l’aperçu s’ouvre en « Épuré », car votre présentation enregistrée n’est pas connue de `
    + 'cette version d’Opus. Mettez Opus à jour.',
  /* A4 : les exemples d'Opus Dev, qui ne lisent pas « Mon entreprise ». */
  teteExemple: 'Choisissez une présentation pour voir cet exemple autrement. Rien n’est gardé : un exemple s’ouvre toujours '
    + 'en « Épuré ».',
  /* « CE QUE MONTRE CET APERÇU », LA PRÉSENTATION (M2, A5 à A7 bis) : celle de
     M1 (`presentation`, plus haut) ne se dit plus que d'un EXEMPLE. La règle
     est `phraseDeLaPresentation`. */
  presentationEnregistree: 'Cet aperçu est dans la présentation de vos devis, « {nom} » ; le contenu du devis est le même dans '
    + 'les trois présentations.',
  presentationParDefaut: 'Cet aperçu est en « Épuré », la présentation par défaut ; le contenu du devis est le même dans les '
    + 'trois présentations.',
  presentationEssai: 'Cet aperçu essaie « {nom} » ; vos devis restent en « {enregistree} ». Le contenu du devis est le même dans '
    + 'les trois présentations.',
  presentationEssaiInconnue: 'Cet aperçu essaie « {nom} » ; vos devis restent dans la présentation choisie dans « Mon entreprise ». '
    + 'Le contenu du devis est le même dans les trois présentations.',
  /* A9 (M2, ECT-9) : le logo de « Mon entreprise » n'a pas pu être lu — dans
     « Ce que montre cet aperçu » ET au-dessus du document, sur l'iPhone ET
     au navigateur. Jamais une phrase « le logo n'a pas pu s'imprimer »
     (§3.7) : l'aperçu ne juge pas l'image imprimée. */
  logoIllisible: 'Votre logo n’a pas pu être lu : cet aperçu est fait sans lui. Fermez cet aperçu et rouvrez-le ; s’il manque '
    + 'encore, renvoyez-le dans « Mon entreprise ».',
  /* 2c-3b-2 (cahier 2c-3b §4.8) : la phrase du septième exemple — la page
     d'un devis VALIDÉ (le bloc de « 5 postes », DEV-2026-0001, le
     10/12/2026, des valeurs inventées) —, mot pour mot : « il ne se remet
     jamais » (`exemple`) ne dit pas ce qu'il montre. Son NOM (le bouton),
     comme celui du sixième, est dans `TEXTES_D_OPUS_DEV`. */
  exempleValide: 'Cet exemple est inventé : il montre la page d’un devis validé, avec un numéro et une date qui ne sont pas réels.',
  presentations: Object.freeze({
    epure: Object.freeze({ nom: 'Épuré', phrase: 'Chaque ligne avec son détail en dessous.' }),
    classique: Object.freeze({
      nom: 'Classique',
      phrase: 'Un tableau à colonnes séparées par des traits : la quantité, le prix à l’unité et le total de chaque ligne, '
        + 'et son taux de TVA au régime réel.',
    }),
    compact: Object.freeze({
      nom: 'Compact',
      phrase: 'Le détail des travaux plus serré, pour gagner un peu de place ; les textes de loi restent entiers.',
    }),
  }),
});

/**
 * LE NOM D'UNE PRÉSENTATION, à l'écran (M1, cahier §6.2, E4) — le SEUL
 * passage de la clé au nom. `null` pour une clé inconnue : l'écran omet
 * alors ce qu'il ne sait pas nommer, et n'écrit jamais la clé.
 */
export function nomDeLaPresentation(cle) {
  return PRESENTATIONS_DE_L_ECRAN.includes(cle) ? TEXTES_DE_L_ECRAN.presentations[cle].nom : null;
}

/* « {nom} » rempli par une FONCTION de remplacement (la règle de 2b-6,
   ÉCRAN-3) : un nom n'est jamais lu comme un motif de `replace`. */
const avecLeNom = (gabarit, nom) => gabarit.replace('{nom}', () => nom);

/* La présentation enregistrée, relue dans une forme fermée : une clé connue,
   ou `null` (rien d'enregistré, ou une valeur que cette version ne connaît
   pas — c'est alors `inconnue` qui le dit). */
const enregistreeConnue = (cle) => (PRESENTATIONS_DE_L_ECRAN.includes(cle) ? cle : null);

/**
 * LA TÊTE DU DÉPLIANT DE LA PRÉSENTATION (M2, cahier §5.3, §6.3) — A4 pour un
 * exemple (il ne lit pas « Mon entreprise ») ; A1 quand une présentation est
 * enregistrée (son NOM) ; A3 quand la valeur enregistrée n'est pas connue de
 * cette version ; A2 sinon. Aucune ne dit qu'un essai s'enregistre.
 */
export function teteDuChoix({ enregistree = null, inconnue = false, exemple = false } = {}) {
  const T = TEXTES_DE_L_ECRAN;
  if (exemple === true) return T.teteExemple;
  const cle = enregistreeConnue(enregistree);
  if (cle) return avecLeNom(T.teteEnregistree, nomDeLaPresentation(cle));
  return inconnue === true ? T.teteInconnue : T.teteParDefaut;
}

/**
 * LA PHRASE DE LA PRÉSENTATION REGARDÉE, dans « Ce que montre cet aperçu »
 * (M2, cahier §6.3) — `null` quand le nom de la présentation montrée n'est
 * pas connu (jamais « undefined », jamais la clé) :
 *   - un exemple : la phrase de M1 ;
 *   - la présentation d'ouverture (l'enregistrée, ou « Épuré » sans elle) :
 *     A5 quand une présentation est enregistrée, A6 sinon — A6 aussi quand
 *     la valeur enregistrée est inconnue et que l'aperçu s'est ouvert en
 *     « Épuré » : « Épuré » est bien la présentation par défaut, et la tête
 *     du dépliant (A3) dit pourquoi ;
 *   - un ESSAI : A7, « vos devis restent en « {enregistree} » » (« Épuré »
 *     quand rien n'est enregistré) ; A7 bis quand la valeur enregistrée est
 *     inconnue — on ne nomme pas ce qu'on ne connaît pas.
 */
export function phraseDeLaPresentation({
  presentation = null, enregistree = null, inconnue = false, exemple = false,
} = {}) {
  const T = TEXTES_DE_L_ECRAN;
  const nom = nomDeLaPresentation(presentation);
  if (!nom) return null;
  if (exemple === true) return avecLeNom(T.presentation, nom);
  const cle = enregistreeConnue(enregistree);
  const ouverture = cle || 'epure';
  if (presentation === ouverture) return cle ? avecLeNom(T.presentationEnregistree, nom) : T.presentationParDefaut;
  if (!cle && inconnue === true) return avecLeNom(T.presentationEssaiInconnue, nom);
  return avecLeNom(T.presentationEssai, nom).replace('{enregistree}', () => nomDeLaPresentation(ouverture));
}

/**
 * LES PIÈCES QUE LA PAGE DIT « À JOINDRE » OU « À ANNEXER » (2c-2, cahier
 * §6.1, DR8) — la phrase qui le dit à l'écran, selon ce que la page porte
 * (`faits.decennale`, `faits.justificatifs`), ou `null` quand elle ne porte
 * rien de tel. Trois états, pour qu'elle ne nomme jamais une attestation que
 * la page ne demande pas.
 */
export function phraseDesPiecesAJoindre(decennale, justificatifs) {
  const n = Number.isInteger(justificatifs) && justificatifs > 0 ? justificatifs : 0;
  const pieces = n >= 2 ? 'les justificatifs de label' : 'le justificatif de label';
  if (decennale === true && n) {
    return `L’attestation décennale et ${pieces} ne sont pas encore joints : sur iPhone, la fiche du devis validé les préparera avec lui pour l’envoi.`;
  }
  if (decennale === true) return 'L’attestation décennale n’est pas encore jointe : sur iPhone, la fiche du devis validé la préparera avec lui pour l’envoi.';
  if (n >= 2) return 'Les justificatifs de label ne sont pas encore joints : sur iPhone, la fiche du devis validé les préparera avec lui pour l’envoi.';
  if (n === 1) return 'Le justificatif de label n’est pas encore joint : sur iPhone, la fiche du devis validé le préparera avec lui pour l’envoi.';
  return null;
}

/**
 * LES FAITS DE LA PAGE, tels que l'écran les reçoit (2c-2, cahier §6.1) :
 * calculés UNE fois sur le document par la composition
 * (`faitsDeLApercu`, `composition-apercu.js`), et relus ici dans une forme
 * fermée — `null` s'ils manquent (une composition qui ne les donne pas :
 * l'écran ne dit alors que ce qui vaut toujours).
 */
const LOGO_DE_LA_PAGE = Object.freeze(['present', 'absent', 'illisible']);
/* 2c-3b-4b (plan v2 §B.1) : ce que `etatDuLogoLu` (`composition-apercu.js`)
   peut rendre — la liste est RECOPIÉE ici, ce fichier n'important rien. */
const LOGO_ENTIER_DE_LA_PAGE = Object.freeze(['aucun', 'entier', 'non_lu', 'tronque', 'illisible', 'introuvable']);
export function faitsDeLaPage(f) {
  if (!f || typeof f !== 'object') return null;
  const n = Number(f.justificatifs);
  return Object.freeze({
    exemple: f.exemple === true,
    decennale: f.decennale === true,
    justificatifs: Number.isInteger(n) && n > 0 ? n : 0,
    neuf: f.neuf === true,
    /* M2 (ECT-8, S103) : le logo — `'present'`, `'absent'`, `'illisible'`,
       ou `null` quand la composition ne le dit pas. Sans lui, A9 ne se
       dirait jamais : les faits rangés dans l'état passent par ici. */
    logo: LOGO_DE_LA_PAGE.includes(f.logo) ? f.logo : null,
    /* 2c-3b-4b (plan v2 §B.1) : le logo JUGÉ (`etatDuLogoLu`), que la règle
       8 de `peutValider` lit — `null` quand la composition ne le dit pas
       (la règle le traite alors comme une lecture ratée : prudence). */
    logoEntier: LOGO_ENTIER_DE_LA_PAGE.includes(f.logoEntier) ? f.logoEntier : null,
  });
}

/* CE QUE LA VALIDATION LIRA (2c-3b-4b, plan v2 §B.1) — pour un VRAI devis
   seulement : la lecture de la saisie porte `validation` (l'empreinte et
   les rendus qu'`apercu_du_devis` a rendus, avec le statut à côté). Un
   exemple n'en porte pas : l'état n'a alors AUCUNE de ces clés (`{}`).
   Ce qui est gardé, sous une forme fermée et gelée :
     - `validation` : `{ empreinte, rendus, statut }` — `rendus` un tableau
       ou `null`, jamais transformé (la règle 2 juge sa forme) ;
     - `motifs` : la liste « Pour le remettre » lue, ou `null` ;
     - `instantane` : `{ jour, annee, devis: { validite_jours },
       emetteur: { presentation_devis } }` — ce qui date la confirmation,
       rien d'autre (les faits de la base, que la composition vient
       d'accepter) ;
     - `devis` : `{ id, statut }` — l'identifiant de l'instantané, et le
       statut que la lecture dit (`donnees.devis.statut`), `null` sinon ;
     - `logoEntier` : recopié des faits fermés ;
     - `crochets` : le NOMBRE que la composition a compté
       (`compterLesCrochets`), `null` s'il manque (la règle 9 refuse alors,
       par prudence). Jamais le HTML : il porte le logo en base64. */
const objetOuVide = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const ouNull = (x) => (x === undefined ? null : x);
function pourLaValidation(donnees, c, faits) {
  const d = objetOuVide(donnees);
  const v = d.validation;
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  const base = objetOuVide(d.faitsDeLaBase);
  const devisDeLaBase = objetOuVide(base.devis);
  const emetteur = objetOuVide(base.emetteur);
  const devisLu = objetOuVide(d.devis);
  return {
    validation: Object.freeze({
      empreinte: typeof v.empreinte === 'string' ? v.empreinte : null,
      rendus: Array.isArray(v.rendus) ? Object.freeze([...v.rendus]) : null,
      statut: typeof d.statut === 'string' ? d.statut : null,
    }),
    motifs: Array.isArray(d.motifs) ? Object.freeze([...d.motifs]) : null,
    instantane: Object.freeze({
      jour: ouNull(base.jour),
      annee: ouNull(base.annee),
      devis: Object.freeze({ validite_jours: ouNull(devisDeLaBase.validite_jours) }),
      emetteur: Object.freeze({ presentation_devis: ouNull(emetteur.presentation_devis) }),
    }),
    devis: Object.freeze({ id: ouNull(devisDeLaBase.id), statut: typeof devisLu.statut === 'string' ? devisLu.statut : null }),
    logoEntier: faits ? faits.logoEntier : null,
    crochets: c && Number.isInteger(c.crochets) && c.crochets >= 0 ? c.crochets : null,
  };
}

/** Le logo de « Mon entreprise » n'a pas pu être lu (ou n'est pas
 *  imprimable) : la page est celle d'un devis sans logo, et l'écran le dit
 *  (A9), au-dessus du document comme dans la liste. */
export const logoIllisible = (faits) => !!faits && typeof faits === 'object' && faits.logo === 'illisible';

/**
 * « CE QUE MONTRE CET APERÇU » (2c-2, cahier §6.1) — les phrases, dans leur
 * ordre, chacune dite seulement dans SON état :
 *   1. ce qu'il manque (`phraseDeCeQuiManque`, sur la liste LUE) ;
 *   2. le numéro et la date — un VRAI devis, jamais un exemple ;
 *   3. les pièces « à joindre » — un vrai devis dont la page en porte ;
 *   4. la présentation REGARDÉE (M1 ; M2 : `phraseDeLaPresentation`, qui
 *      distingue l'enregistrée, la présentation par défaut et un essai) —
 *      quand son nom est connu, sinon omise (jamais « undefined », jamais
 *      la clé) ; puis, quand le logo n'a pas pu être lu, A9 (M2, ECT-9) ;
 *   5. le bâtiment neuf — la page ne porte pas les blocs de rétractation
 *      PARCE QUE le devis est « Oui » au neuf (`faits.neuf`), et l'avis est
 *      sous « À vérifier » ;
 *   6. l'exemple — un exemple ;
 *   7. les avis de l'écran (`avisEcran`, inchangés, D20) ;
 *   8. les polices du téléphone, quand elles ont servi ;
 *   9. le fichier effacé — l'iPhone seulement (`pret`).
 * Des faits absents (`null`) taisent 2, 3, 5 et 6 : on ne dit pas d'un devis
 * ce qu'on n'a pas lu de sa page.
 */
export function phrasesDeLApercu({
  places = null, faits = null, avisEcran = [], pret = false, policesDuTelephone = false, presentation = null,
  presentationEnregistree = null, presentationInconnue = false, valide = false,
} = {}) {
  const p = [];
  const manque = phraseDeCeQuiManque(places);
  if (manque) p.push(manque);
  const f = faitsDeLaPage(faits);
  if (f && !f.exemple) {
    p.push(TEXTES_DE_L_ECRAN.numeroEtDate);
    const pieces = phraseDesPiecesAJoindre(f.decennale, f.justificatifs);
    if (pieces) p.push(pieces);
  }
  const laPresentation = phraseDeLaPresentation({
    presentation, enregistree: presentationEnregistree, inconnue: presentationInconnue, exemple: !!(f && f.exemple),
  });
  if (laPresentation) p.push(laPresentation);
  if (logoIllisible(f)) p.push(TEXTES_DE_L_ECRAN.logoIllisible);
  if (f && f.neuf) p.push(TEXTES_DE_L_ECRAN.neuf);
  /* 2c-3b-2 (cahier 2c-3b §4.8) : l'exemple « devis validé » dit SA phrase
     (`valide`, la page d'un devis validé). */
  if (f && f.exemple) p.push(valide === true ? TEXTES_DE_L_ECRAN.exempleValide : TEXTES_DE_L_ECRAN.exemple);
  (Array.isArray(avisEcran) ? avisEcran : []).forEach((a) => {
    const t = a && typeof a === 'object' ? a.texte : a;
    if (typeof t === 'string' && t) p.push(t);
  });
  if (pret && policesDuTelephone) p.push(PHRASE_POLICES_DU_TELEPHONE);
  if (pret) p.push(TEXTES_DE_L_ECRAN.fichier);
  return p;
}

/** « 3 pages · « APERÇU » sur chaque page » — le résumé du document prêt
 *  (iPhone seulement : au navigateur, il n'y a ni pages ni marque). */
export const resumeDuDocument = (pages) => `${nombreLocal(pages, 'page', 'pages')} · « APERÇU » sur chaque page`;

/** « Aperçu du devis, 3 pages » — la ligne de TEXTE posée avant le document,
 *  pour VoiceOver (aucune étiquette sur la `WebView`, E-m5). */
export const ligneAvantLeDocument = (pages) => `Aperçu du devis, ${nombreLocal(pages, 'page', 'pages')}`;

/**
 * LES MARQUES QU'UNE PAGE PORTE RÉELLEMENT (2c-3b-2, cahier 2c-3b §4.8) —
 * les textes du tampon (`document.marques` : `apercu`, `essai`, `exemple`),
 * dans leur ordre, sans ceux qui valent `null`. C'est ce que le tampon écrit
 * en tête de chaque page : le résumé d'une page validée les LIT, il ne les
 * écrit pas.
 */
export function marquesDeLaPage(marques) {
  const m = marques && typeof marques === 'object' ? marques : {};
  return ['apercu', 'essai', 'exemple'].map((k) => m[k]).filter((t) => typeof t === 'string' && t !== '');
}

/** LE RÉSUMÉ D'UNE PAGE VALIDÉE (2c-3b-2, cahier 2c-3b §4.8) : « 3 pages ·
 *  « Document d’essai — sans valeur » et « Exemple — données inventées »
 *  sur chaque page » — les marques que la page porte (`marquesDeLaPage`),
 *  jamais « APERÇU » ; sans marque, le nombre de pages seul. */
export function resumeDuDocumentValide(pages, marques) {
  const m = Array.isArray(marques) ? marques.filter((t) => typeof t === 'string' && t !== '') : [];
  const n = nombreLocal(pages, 'page', 'pages');
  return m.length ? `${n} · ${enListe(m.map((t) => `« ${t} »`))} sur chaque page` : n;
}

/* « Exemple de devis validé, 3 pages » — la ligne pour VoiceOver de
   l'exemple « devis validé » (`ligneAvantLExempleValide`) a déménagé dans
   `empreintes-apercu.js` (2c-3b-2, allègement) : elle ne sert qu'à Opus Dev. */

/**
 * CE QU'IL MANQUE, DIT PAR L'ÉCRAN (A.2, C-G1 ; 2c-2, cahier §6.1) — depuis
 * `places` (`{ page, horsPage, pasEncore }`, `compterLesPlaces` sur la liste
 * « Pour le remettre » LUE) :
 *   - `null` (la liste n'a pas pu être lue) : RIEN — on ne compte pas ce
 *     qu'on n'a pas lu ;
 *   - rien à compter : « Rien ne manque de ce qu’Opus vérifie aujourd’hui. » ;
 *   - sinon, un morceau par place qui compte quelque chose, dans cet ordre :
 *     ce qui se voit dans la page entre crochets ; ce qui se règle dans Opus
 *     et ne s'imprime pas ; ce qui n'a pas encore de place dans la page — et
 *     le renvoi à la liste, GARDÉ dès que l'un des deux derniers compte
 *     (EC15). `horsPage` absent vaut zéro.
 */
export function phraseDeCeQuiManque(places) {
  if (!places || typeof places !== 'object') return null;
  const page = Number(places.page) || 0;
  const horsPage = Number(places.horsPage) || 0;
  const pasEncore = Number(places.pasEncore) || 0;
  if (!page && !horsPage && !pasEncore) return TEXTES_DE_L_ECRAN.rienNeManque;
  /* Le premier morceau dit « point(s) » ; les suivants, le nombre seul. */
  const morceaux = [];
  const nombre = (n) => (morceaux.length ? String(n) : nombreLocal(n, 'point', 'points'));
  if (page) morceaux.push(`${nombre(page)} ${page >= 2 ? 'se voient' : 'se voit'} dans la page, entre crochets`);
  if (horsPage) {
    morceaux.push(`${nombre(horsPage)} ${horsPage >= 2 ? 'se règlent dans Opus et ne s’impriment pas'
      : 'se règle dans Opus et ne s’imprime pas'}`);
  }
  if (pasEncore) morceaux.push(`${nombre(pasEncore)} ${pasEncore >= 2 ? 'n’ont' : 'n’a'} pas encore de place dans la page`);
  const renvoi = horsPage + pasEncore;
  if (!renvoi) return `${morceaux.join(' ; ')}.`;
  return `${morceaux.join(' ; ')} : la liste « Pour le remettre » ${renvoi >= 2 ? 'les' : 'le'} dit.`;
}

/* Un nom de ligne dans une phrase : rogné, et coupé à soixante caractères
   — une désignation peut être longue, la phrase doit rester lisible. */
const NOM_COURT = 60;
function nomCourt(s) {
  const t = typeof s === 'string' ? s.trim() : '';
  if (!t) return null;
  return t.length > NOM_COURT ? `${t.slice(0, NOM_COURT - 1).trimEnd()}…` : t;
}
/* « A », « A et B », « A, B et C ». */
const enListe = (mots) => (mots.length <= 1 ? mots.join('') : `${mots.slice(0, -1).join(', ')} et ${mots[mots.length - 1]}`);
const chainesDe = (x) => (Array.isArray(x) ? x.filter((s) => typeof s === 'string' && s.trim()).map((s) => s.trim()) : []);
const majuscule = (s) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

/* CE QUE L'ÉCRAN A REFUSÉ DANS L'EN-TÊTE, nommé (relecture « écran » du
   27/11) : le champ, et l'endroit où il vit — « Conditions », « Déchets »,
   « Énergie (label RGE) », « Le chantier », ou le haut du devis. Le refus
   disait « l’en-tête du devis n’est pas encore en base » d'un devis qui y
   était, puis envoyait chercher dans l'en-tête un champ qui vivait dans
   « Conditions ». Sans nom (une saisie qui ne les donne pas), une phrase
   générale, jamais fausse. */
function phraseDesRefus(noms, ou) {
  if (!noms.length) return 'ce que vous avez écrit n’est pas enregistré : corrigez-le dans le devis.';
  const lieux = ou.length ? ` ${enListe(ou)}` : ' dans le devis';
  return `ce que vous avez écrit dans ${enListe(noms.map((n) => `« ${n} »`))} n’est pas enregistré. Corrigez-le${lieux}.`;
}

/* LES LIGNES INCOMPLÈTES, nommées par la PREMIÈRE (§6.3 : « une ligne
   incomplète NOMMÉE ») — sur soixante lignes, il faut savoir laquelle. */
function phraseDesIncompletes(n, nom) {
  if (n >= 2) return nom ? `${n} lignes ne sont pas complètes, la première : « ${nom} ».` : `${n} lignes ne sont pas complètes.`;
  return nom ? `La ligne « ${nom} » n’est pas complète.` : 'Une ligne n’est pas complète.';
}

/**
 * LA PHRASE D'UN REFUS D'ENREGISTREMENT — depuis le bilan de la saisie
 * (`bilan()` : `{ ok, incompletes, incompletesNoms, enCours, enEchec,
 * devisEnEchec, enteteRefuse, refusNommes, refusOu, texte }`).
 * « [enregistrement] Il n’y a pas d’aperçu : 2 lignes ne sont pas encore en
 * base. », puis ce qui manque, par cas : les lignes incomplètes (la
 * première nommée), la phrase de la garde (`bilanDeLaGarde` : les lignes
 * refusées, celles dont l'envoi continue, l'en-tête), et ce que l'écran a
 * refusé — dit MÊME quand des lignes manquent aussi. Quand seul un champ
 * refusé bloque, c'est lui que la phrase dit d'abord : le devis est en base,
 * « l’en-tête n’est pas encore en base » serait faux. Jamais « l'aperçu ne
 * montre que ce qui est enregistré » : il n'y a PAS d'aperçu.
 */
export function phraseDeLEnregistrement(bilan) {
  const b = bilan && typeof bilan === 'object' ? bilan : {};
  const incompletes = Array.isArray(b.incompletes) ? b.incompletes.length : 0;
  const lignes = incompletes + (Number(b.enCours) || 0) + (Number(b.enEchec) || 0);
  const refus = Array.isArray(b.enteteRefuse) && b.enteteRefuse.length
    ? phraseDesRefus(chainesDe(b.refusNommes), chainesDe(b.refusOu)) : null;
  const P = PHRASES_DE_LA_SEANCE;
  let quoi = P.enteteEnAttente;
  if (lignes > 0) quoi = `${nombreLocal(lignes, 'ligne', 'lignes')} ${lignes >= 2 ? 'ne sont' : 'n’est'} pas encore en base.`;
  else if (refus && b.devisEnEchec !== true) quoi = refus;
  const suite = [];
  if (incompletes) suite.push(phraseDesIncompletes(incompletes, nomCourt(Array.isArray(b.incompletesNoms) ? b.incompletesNoms[0] : null)));
  if (typeof b.texte === 'string' && b.texte.trim()) suite.push(b.texte.trim());
  if (refus && quoi !== refus) suite.push(majuscule(refus));
  return [`${P.prefixeEnregistrement}${quoi}`, ...suite].join(' ');
}

/* Une erreur de programmation à une étape : le nom de l'étape, une phrase,
   et le message d'origine pour les Détails — jamais un écran blanc. */
const inattendue = (etape) => `[${etape}]${PHRASES_DE_LA_SEANCE.inattendue}`;
const message = (e) => (e && e.message ? String(e.message) : String(e));

/**
 * LA SÉANCE — ses outils, tous passés :
 *   - `attendreLaFile()` → le bilan de la saisie (`{ ok, … }`) : attendre que
 *     ses écritures soient parties, SANS fermer de carte (E-G1) ;
 *   - `lire()` → `{ ok: true, donnees, durees? }` ou `{ ok: false, phrase,
 *     bouton?, detail? }` (la saisie nomme sa lecture : « [lecture du
 *     devis] … ») ; `durees.logo` (M2) : le temps de la lecture du logo, et
 *     `durees.base` (2c-3a, relecture TEL-1) : celui de l'appel à la base,
 *     pour « Détails de la fabrication » ; `controle` (2c-3a, Opus Dev) : la
 *     comparaison de la base et du téléphone (`controleDe`), recopiée dans
 *     l'état — pour « Détails de la fabrication » et la ligne de diagnostic
 *     d'un refus (ECR-1) seulement, elle ne refuse jamais rien ;
 *   - `composer(donnees, instant, { presentation })` → `{ ok: true, html,
 *     document, places?, faits?, presentation?, presentationEnregistree?,
 *     presentationInconnue?, crochets? }` ou `{ ok: false, raison: 'devis_absent' |
 *     'regime_contradictoire' | 'presentation_inconnue' |
 *     'base_en_retard' | 'version_base' | 'forme_base', phrase?,
 *     version? }` (`liste_non_lue` retiré à l'étape 0 de 2c-3b, ECR-8 : une
 *     raison inconnue est une erreur inattendue) ;
 *   - `fabrique` : `creerFabrique()` (ou celle du web, `surLeWeb: true`) ;
 *   - `maintenant()`, `attendre(ms)` ; `annoncer(texte)`, `vibrer(nom)` ;
 *   - (M1, cahier §6.1 ; M2, cahier §4.4) `presentation` : une clé de
 *     `PRESENTATIONS_DE_L_ECRAN`, ou `null` (par défaut) — « celle de « Mon
 *     entreprise » » : la composition la résout (`composerLApercu`) et DIT
 *     laquelle elle a montrée. L'état prêt (et `web`) range la présentation
 *     MONTRÉE (`presentation`), l'enregistrée (`presentationEnregistree`) et
 *     `presentationInconnue` ;
 *   - (M1) `lecture` : `{ donnees, instant }`, la lecture d'une séance
 *     précédente. AVEC elle, la séance n'enregistre RIEN et ne relit RIEN :
 *     une étape « Présentation « … »… », puis la composition avec ces
 *     données et CET instant — le contenu est le même dans les trois
 *     présentations par construction, et le choix marche sans réseau. La
 *     lecture porte aussi le LOGO lu (M2) : un successeur ne le relit jamais.
 *   → { demarrer, arreter, abonner, lire, pourValider, echecAffichage, dansLaPresentation }
 * Un outil manquant, ou une présentation inconnue (non nulle), LÈVE à la
 * création : c'est une faute de programmation.
 */
export function creerSeance({
  attendreLaFile, lire: lireLesDonnees, composer, fabrique, maintenant, attendre, annoncer = null, vibrer = null,
  presentation = null, lecture = null,
} = {}) {
  const fonctions = { attendreLaFile, lire: lireLesDonnees, composer, maintenant, attendre };
  const absents = Object.keys(fonctions).filter((k) => typeof fonctions[k] !== 'function');
  if (!fabrique || typeof fabrique.fabriquer !== 'function' || typeof fabrique.effacer !== 'function') absents.push('fabrique');
  if (absents.length) throw new Error(`creerSeance : il manque ${absents.join(', ')}`);
  if (presentation !== null && !PRESENTATIONS_DE_L_ECRAN.includes(presentation)) {
    throw new Error(`creerSeance : présentation inconnue (${String(presentation)})`);
  }
  /* Née d'un choix : décidé UNE fois, à la création — `arreter()` relâche
     ensuite la lecture (TECHNIQUE-3), sans changer ce que la séance est. */
  const neeDUnChoix = !!lecture;

  let etat = Object.freeze({ etape: 'repos' });
  const abonnes = new Set();
  let arrete = false;
  let tour = 0;
  let courante = null;
  let fichier = null;
  /* LA LECTURE GARDÉE (M1) : `{ donnees, instant }` — celle reçue à la
     création, ou celle que cette séance a faite. Relâchée à l'arrêt, ET
     celle reçue à la création (TECHNIQUE-3 de M1 : un successeur arrêté la
     gardait ; elle porte désormais les octets du logo, jusqu'à 2,8 Mo de
     base64). Et `remplacee` : cette séance a déjà rendu un successeur (deux
     appuis dans le même rendu n'en font qu'un). */
  let gardee = lecture ? { donnees: lecture.donnees, instant: lecture.instant, controle: controleDe(lecture.controle) } : null;
  let remplacee = false;

  const vivant = (n) => !arrete && n === tour;
  const poser = (n, nouveau) => {
    if (!vivant(n)) return false;
    etat = Object.freeze(nouveau);
    abonnes.forEach((f) => { try { f(); } catch { /* un abonné ne casse pas la séance */ } });
    return true;
  };
  const instant = () => { const v = maintenant(); return typeof v === 'number' ? v : Number(v); };
  const dire = (texte) => { if (typeof annoncer === 'function') { try { annoncer(texte); } catch { /* rien */ } } };
  const sentir = (nom) => { if (typeof vibrer === 'function') { try { vibrer(nom); } catch { /* rien */ } } };
  const effacer = (uri) => { try { fabrique.effacer(uri); } catch { /* ne lève jamais */ } };

  const refuser = (n, { phrase, bouton = 'reessayer', origine, detail = null, durees = null, controle = null }) => {
    if (poser(n, {
      etape: 'refus', phrase, bouton: bouton === 'revenir' ? 'revenir' : 'reessayer', origine, detail: detail == null ? null : String(detail), durees,
      /* 2c-3a : la comparaison d'Opus Dev, quand la lecture l'a faite —
         c'est sur un refus de la base qu'elle dit le plus (les CHEMINS qui
         diffèrent). L'écran de refus la montre, en `__DEV__`, sous le
         détail (relecture ECR-1). Absente, la clé n'existe pas. */
      ...(controle ? { controle } : {}),
    })) {
      dire(phrase);
      sentir('echec');
    }
  };

  async function derouler(n) {
    const durees = {};
    let annonceFaite = false;
    const etape = (nom, plus = {}) => {
      /* L'annonce dit le texte POSÉ (M1) : celui de l'étape « présentation »
         porte le nom de la présentation. */
      const texte = nom === 'presentation'
        ? avecLeNom(TEXTES_DES_ETAPES.presentation, nomDeLaPresentation(presentation)) : TEXTES_DES_ETAPES[nom];
      const ok = poser(n, { etape: nom, texte, ...plus });
      if (ok && !annonceFaite) { annonceFaite = true; dire(texte); }
      return ok;
    };

    /* UN APERÇU PRÉCÉDENT SE TERMINE ENCORE : on l'attend, 30 s au plus. */
    const precedent = typeof fabrique.enCours === 'function' ? fabrique.enCours() : null;
    if (precedent && typeof precedent.then === 'function') {
      etape('attente_precedent');
      const TROP = {};
      const issue = await Promise.race([precedent.then(() => null, () => null), attendre(DELAI_PRECEDENT).then(() => TROP)]);
      if (!vivant(n)) return;
      if (issue === TROP) { refuser(n, { phrase: PHRASES_DE_LA_SEANCE.precedent, origine: 'attente_precedent' }); return; }
    }

    /* UNE SÉANCE NÉE D'UN CHOIX (M1) : ni enregistrement, ni lecture — la
       lecture de la séance remplacée, et son instant. */
    let donnees;
    let quand;
    /* 2c-3a (Opus Dev) : la comparaison de la base et du téléphone faite
       par la lecture — gardée avec elle, comme le logo : un successeur la
       montre aussi, sans rien relire. */
    let controle = null;
    if (neeDUnChoix) {
      if (!etape('presentation') || !gardee) return;
      ({ donnees, instant: quand, controle } = gardee);
    } else {
      /* L'ENREGISTREMENT : ce qui n'est pas en base n'a pas d'aperçu. */
      if (!etape('enregistrement')) return;
      const t0 = instant();
      let bilan;
      try { bilan = await attendreLaFile(); } catch (e) {
        refuser(n, { phrase: inattendue('enregistrement'), origine: 'enregistrement', detail: message(e) });
        return;
      }
      if (!vivant(n)) return;
      durees.enregistrement = instant() - t0;
      if (!bilan || bilan.ok !== true) {
        refuser(n, { phrase: phraseDeLEnregistrement(bilan), bouton: 'revenir', origine: 'enregistrement' });
        return;
      }

      /* LA LECTURE, au moment du geste. */
      if (!etape('lecture')) return;
      const t1 = instant();
      let lu;
      try { lu = await lireLesDonnees(); } catch (e) {
        refuser(n, { phrase: inattendue('lecture'), origine: 'lecture', detail: message(e) });
        return;
      }
      if (!vivant(n)) return;
      durees.lecture = instant() - t1;
      /* M2 : le temps de la lecture du logo, mesuré par la saisie ; et
         (2c-3a, relecture TEL-1) celui de l'appel à la base — `lecture`
         compte aussi le logo et, dans Opus Dev, la comparaison : sans
         `base`, la question « l'aperçu s'ouvre-t-il aussi vite qu'avant ? »
         mesurerait la comparaison, pas le chemin de la base. */
      if (lu && lu.durees && typeof lu.durees.base === 'number' && Number.isFinite(lu.durees.base)) durees.base = lu.durees.base;
      if (lu && lu.durees && typeof lu.durees.logo === 'number' && Number.isFinite(lu.durees.logo)) durees.logo = lu.durees.logo;
      /* 2c-3a : la comparaison d'Opus Dev, sous sa forme fermée. */
      controle = lu ? controleDe(lu.controle) : null;
      if (!lu || lu.ok !== true) {
        refuser(n, {
          phrase: lu && typeof lu.phrase === 'string' && lu.phrase ? lu.phrase : inattendue('lecture'),
          bouton: lu && lu.bouton === 'revenir' ? 'revenir' : 'reessayer',
          origine: 'lecture',
          detail: lu ? lu.detail : null,
        });
        return;
      }
      /* L'instant de la composition, calculé UNE fois, et gardé avec les
         données : un successeur composera au même instant. */
      donnees = lu.donnees;
      quand = maintenant();
      gardee = { donnees, instant: quand, controle };
    }

    /* LA COMPOSITION : l'instantané, le document, la page. */
    const t2 = instant();
    let c;
    try { c = await composer(donnees, quand, { presentation }); } catch (e) {
      refuser(n, { phrase: inattendue('composition'), origine: 'composition', detail: message(e) });
      return;
    }
    if (!vivant(n)) return;
    durees.composition = instant() - t2;
    if (!c || c.ok !== true) {
      if (c && c.raison === 'devis_absent') {
        refuser(n, { phrase: PHRASES_DE_LA_SEANCE.devisAbsent, bouton: 'revenir', origine: 'lecture', controle });
      } else if (c && c.raison === 'regime_contradictoire' && typeof c.phrase === 'string') {
        refuser(n, { phrase: `${PHRASES_DE_LA_SEANCE.prefixeRegime}${c.phrase}`, bouton: 'revenir', origine: 'composition', controle });
      } else if (c && typeof c.raison === 'string' && Object.prototype.hasOwnProperty.call(PHRASE_DE_LA_BASE, c.raison)) {
        /* 2c-3a (cahier §4.5) : l'application et la base ne sont pas à la
           même version — sa phrase, « Revenir au devis », et la version que
           la base a rendue dans les Détails ; ou (relecture ECR-3) le
           message de l'exception que la composition a levée sur les faits
           de la base. */
        let detailDeLaBase = c.raison;
        if (Number.isInteger(c.version)) detailDeLaBase = `${c.raison} ${c.version}`;
        else if (typeof c.detail === 'string' && c.detail) detailDeLaBase = `${c.raison} ${c.detail}`;
        refuser(n, {
          phrase: PHRASE_DE_LA_BASE[c.raison], bouton: 'revenir', origine: 'lecture', detail: detailDeLaBase, controle,
        });
      } else if (c && c.raison === 'presentation_inconnue') {
        /* M1 (E11) : réessayer rendrait le même refus. */
        refuser(n, { phrase: inattendue('composition'), bouton: 'revenir', origine: 'composition', detail: c.raison, controle });
      } else refuser(n, { phrase: inattendue('composition'), origine: 'composition', detail: c ? c.raison : null, controle });
      return;
    }
    const doc = c.document || {};
    /* 2c-2 (cahier §6.1) : les FAITS de la page, calculés une fois par la
       composition, passent à l'écran sous leur forme fermée — `logo`
       compris (M2, ECT-8).
       M2 (cahier §4.4) : la présentation MONTRÉE est celle que la
       composition DIT avoir rendue ; à défaut (une composition qui ne le dit
       pas), la demandée, puis « Épuré ». L'enregistrée et le drapeau
       « inconnue » viennent de la même composition : un successeur, qui
       compose sur la même lecture, garde les mêmes. `logoLu` : pour
       « Détails de la fabrication » seulement (jamais les octets). */
    const faits = faitsDeLaPage(c.faits);
    const montree = PRESENTATIONS_DE_L_ECRAN.includes(c.presentation) ? c.presentation : (presentation || 'epure');
    const apercu = {
      avisEcran: Array.isArray(doc.avisEcran) ? doc.avisEcran : [], places: c.places || null, faits,
      presentation: montree,
      presentationEnregistree: enregistreeConnue(c.presentationEnregistree),
      presentationInconnue: c.presentationInconnue === true,
      logoLu: c.faits && c.faits.logoLu && typeof c.faits.logoLu === 'object' ? c.faits.logoLu : null,
      /* 2c-3a (Opus Dev) : la comparaison de la base et du téléphone, pour
         « Détails de la fabrication » seulement. Absente, la clé n'existe
         pas : un exemple, la démonstration et la version publiée n'en ont
         aucune. */
      ...(controle ? { controle } : {}),
      /* 2c-3b-2 (cahier 2c-3b §4.8) : une page VALIDÉE (l'exemple « devis
         validé » d'Opus Dev) — ce que l'écran en dit (le résumé, la ligne
         pour VoiceOver, la phrase de l'exemple) LIT les marques qu'elle
         porte. Absentes, les clés n'existent pas : l'état d'un aperçu ne
         change pas. */
      ...(c.valide === true ? { valide: true, marques: marquesDeLaPage(doc.marques) } : {}),
      /* 2c-3b-4b (plan v2 §B.1) : ce que la validation lira — un VRAI devis
         seulement (`pourLaValidation`) ; un exemple n'en a aucune clé. */
      ...pourLaValidation(donnees, c, faits),
    };

    /* AU NAVIGATEUR : la page dans le cadre web, sans mise en page ni marque
       (au web, `printToFileAsync` EST `window.print()`). */
    if (fabrique.surLeWeb === true) {
      if (poser(n, { etape: 'web', html: c.html, ...apercu, durees })) { dire(ANNONCE_WEB); sentir('reussite'); }
      return;
    }

    /* LA MISE EN PAGE, puis LA MARQUE (la fabrique prévient). */
    if (!etape('mise_en_page', { long: false })) return;
    attendre(DELAI_PHRASE_LONGUE).then(() => {
      if (vivant(n) && etat.etape === 'mise_en_page') poser(n, { ...etat, long: true, phraseLongue: PHRASE_LONG_DEVIS });
    }, () => {});
    const t3 = instant();
    const r = await fabrique.fabriquer({
      html: c.html,
      textes: doc.marques,
      numeroAffiche: doc.numeroAffiche,
      /* 2c-3b-2 : une page VALIDÉE (l'exemple d'Opus Dev) dit SON étape de
         marque — jamais « Marque « APERÇU » sur chaque page… ». */
      surEtape: (nom) => { if (nom === 'marque') etape(c.valide === true ? 'marque_valide' : 'marque'); },
      doitContinuer: () => vivant(n),
    });
    if (!vivant(n)) { if (r && r.ok) effacer(r.uri); return; }
    durees.fabrication = instant() - t3;
    if (!r || r.ok !== true) {
      if (r && r.etape === 'arret') return;
      if (r && r.etape === 'web') {
        if (poser(n, { etape: 'web', html: c.html, ...apercu, durees })) { dire(ANNONCE_WEB); sentir('reussite'); }
        return;
      }
      refuser(n, {
        phrase: r && typeof r.phrase === 'string' && r.phrase ? r.phrase : inattendue('fabrication'),
        /* Un module qui manque ne revient pas d'un essai à l'autre : le
           paquet chargé ne change pas. « Réessayer » seulement quand
           réessayer peut réussir (§6.3, relecture « technique » du 27/11). */
        bouton: r && r.etape === 'module' ? 'revenir' : 'reessayer',
        origine: r ? r.etape : 'fabrication', detail: r ? r.detail : null, durees: { ...durees, ...(r && r.durees) },
      });
      return;
    }

    /* PRÊT. Le fichier est tenu : il sera effacé à l'arrêt. */
    fichier = r.uri;
    poser(n, {
      etape: 'pret', uri: r.uri, pages: r.pages, pagesTelephone: r.pagesTelephone, polices: r.polices, metadonnees: r.metadonnees,
      octets: r.octets, brutEncoreLa: r.brutEncoreLa, durees: { ...durees, ...r.durees }, ...apercu,
    });
    dire(annoncePrete(r.pages, logoIllisible(faits)));
    sentir('reussite');
  }

  /** Démarrer (ou redémarrer après un refus) ; rend la promesse de la suite.
   *  Deux appels pendant qu'elle tourne n'en font qu'une. */
  function demarrer() {
    if (arrete) return Promise.resolve();
    if (courante) return courante;
    if (fichier) { effacer(fichier); fichier = null; }
    tour += 1;
    const n = tour;
    courante = derouler(n)
      .catch((e) => refuser(n, { phrase: inattendue('aperçu'), origine: 'aperçu', detail: message(e) }))
      .finally(() => { if (tour === n) courante = null; });
    return courante;
  }

  /** Arrêter : plus aucune étape, plus aucun état ; le fichier tenu est
   *  effacé, et celui qui arriverait après l'est à son arrivée. */
  function arreter() {
    if (arrete) return;
    arrete = true;
    gardee = null;
    lecture = null;
    if (fichier) { effacer(fichier); fichier = null; }
  }

  /** UNE AUTRE PRÉSENTATION (M1, cahier §6.1) : une séance NEUVE, non
   *  démarrée, faite des mêmes outils, avec la lecture gardée — ou `null` si
   *  cette séance est arrêtée, a déjà rendu un successeur, n'est ni prête ni
   *  au navigateur, ou si `p` est inconnue ou celle qu'elle MONTRE (M2 : la
   *  présentation de l'état, jamais la demandée — une séance née du geste
   *  n'en demande aucune, S45). En rendant un successeur, elle S'ARRÊTE :
   *  son fichier est effacé tout de suite (le choix se fait dans le dépliant,
   *  où l'afficheur n'est pas monté). Rien n'est écrit, rien n'est relu, le
   *  logo non plus (S44, S47). */
  function dansLaPresentation(p) {
    if (arrete || remplacee || !gardee || (etat.etape !== 'pret' && etat.etape !== 'web')
      || !PRESENTATIONS_DE_L_ECRAN.includes(p) || p === etat.presentation) return null;
    remplacee = true;
    const neuve = creerSeance({
      attendreLaFile, lire: lireLesDonnees, composer, fabrique, maintenant, attendre, annoncer, vibrer, presentation: p, lecture: gardee,
    });
    arreter();
    return neuve;
  }

  /** L'afficheur n'a rien montré (10 s sans fin de chargement, §5.5) : le
   *  fichier est effacé, et l'écran propose de réessayer. */
  function echecAffichage(detail = null) {
    if (arrete || etat.etape !== 'pret') return;
    if (fichier) { effacer(fichier); fichier = null; }
    refuser(tour, { phrase: PHRASES_DE_LA_SEANCE.affichage, origine: 'affichage', detail });
  }

  /** POUR LA VALIDATION (2c-3b-4b, plan v2 §B.1) : l'état de l'INSTANT,
   *  gelé, et `jetonDeLecture` — l'objet des données gardées, une IDENTITÉ
   *  qu'on compare, jamais qu'on montre. Un successeur de
   *  `dansLaPresentation` reprend la MÊME lecture, donc le même jeton ; une
   *  séance neuve (une ouverture, « Refaire l’aperçu ») lit de nouveau, et en
   *  a un autre. `null` avant la lecture et après l'arrêt. */
  function pourValider() {
    return Object.freeze({ ...etat, jetonDeLecture: gardee ? gardee.donnees : null });
  }

  return {
    demarrer,
    arreter,
    abonner: (rappel) => { abonnes.add(rappel); return () => abonnes.delete(rappel); },
    lire: () => etat,
    pourValider,
    echecAffichage,
    dansLaPresentation,
  };
}

/* L'EMPREINTE FNV-1a (`empreinteFnv1a`) ET LES DÉTAILS DE LA FABRICATION
   (`detailsDeFabrication`) ont déménagé dans `empreintes-apercu.js` (2c-3b-2,
   allègement du paquet publié) : ils ne servent qu'à Opus Dev, et partaient
   dans la version publiée. Leur code est inchangé. */
