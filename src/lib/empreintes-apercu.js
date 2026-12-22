/**
 * LES EMPREINTES DE CONTRÔLE D'OPUS DEV (K9, cahier 2c-1 §6.2) — de quoi
 * prouver, sur l'iPhone, que Hermes compose et tamponne comme `node` :
 * l'empreinte FNV-1a (huit caractères) de la page HTML des exemples
 * composés à un instant FIXÉ (le sixième, avec un logo, depuis M2 : El ; le
 * septième, un devis validé, depuis 2c-3b-2 : Er), et celle du tampon posé
 * sur le PDF témoin — celui de l'aperçu, et (Tv, 2c-3b-2) celui d'un devis
 * validé
 * (`scripts/donnees/apercu-chromium-1.pdf`, recopié dans `pdf-temoin.js`)
 * avec les marques d'essai. `verifier-apercu` (H.6) imprime les valeurs
 * attendues ; les Détails de la fabrication (`__DEV__`) montrent celles du
 * téléphone. Rien d'un vrai devis n'y entre (C-M13).
 *
 * POURQUOI UN FICHIER À PART (étape 0 bis de M2, 05/12/2026, TECHNIQUE-2) :
 * ce code vivait dans `composition-apercu.js`, que la saisie d'un devis
 * charge dès le démarrage — il partait donc dans la version PUBLIÉE, où il
 * ne sert jamais. Ici, il n'est chargé QUE par `empreintesDuTelephone`
 * (`devis-pdf.js`), par un `require` écrit DANS la branche
 * « if (__DEV__) { … } » : la règle de M0 (une sortie anticipée
 * « if (!__DEV__) return » ne retire RIEN du paquet publié ; un `require`
 * dans la branche, si). `verifier-apercu` (H.4) exige cette forme, et
 * `lire-exports` vérifie dans le paquet construit que les marques de ce
 * fichier ne sont pas dans le `.hbc` publié, et qu'elles sont dans le paquet
 * de développement. Le CODE est celui de `composition-apercu.js`, déplacé tel
 * quel : les huit empreintes ne bougent pas (H.6, en dur).
 *
 * LES MARQUES DE CE FICHIER (lire-exports) : les deux listes de paires
 * « empreinte:fonction » et « empreinte:présentation », écrites en UNE
 * chaîne chacune et découpées par `paires`. Ce sont des DONNÉES du calcul
 * (les mêmes tableaux qu'avant, élément pour élément), pas un nom ni un
 * commentaire : la construction publiée garderait ces chaînes si le fichier
 * y entrait, et leur absence prouve donc quelque chose.
 *
 * `exemples` : le module `apercu-exemples.js` ; `temoin` : le PDF témoin
 * (base64 ou octets : `pdf-lib` lit les deux) ; `pdfLib`, `polices` : les
 * modules chargés par l'enveloppe.
 *
 * LA COMPARAISON D'OPUS DEV, ARRIVÉE ICI À L'ÉTAPE 0 DE 2c-3b (cahier §2.3,
 * TEL-5) : `cheminsQuiDifferent` (qui vivait dans `instantane-devis.js`) et
 * les lignes « Base et téléphone » (`lignesDeLaComparaison`, qui vivaient
 * dans `detailsDeFabrication`, `etapes-apercu.js`). Elles ne servent qu'à
 * Opus Dev, et partaient dans la version PUBLIÉE (mesuré dans le `.hbc` par
 * la relecture de 2c-3a). Ce fichier est chargé seulement par des `require`
 * écrits DANS des branches « if (__DEV__) { … } » — `devis-pdf.js`, la
 * comparaison de la saisie (`SaisieDevisScreen.js`), l'écran de l'aperçu
 * (`ApercuDevis.js`) —, et il est déjà NOMMÉ par H.4 (`verifier-apercu`) et
 * par deux marques de `lire-exports` : un fichier NEUF importé en haut d'un
 * écran aurait passé H.4 au vert (critique CT-9, mesuré).
 *
 * CE FICHIER N'IMPORTE QUE DES FICHIERS PURS : `node` le fait tourner.
 */
import { composerLApercu, composerLeDevisValide } from './composition-apercu.js';
import { MARQUES, RANG_EN_ATTENTE } from './document-devis.js';
import { tamponner } from './tampon-apercu.js';
import { tamponnerValide } from './tampon-valide.js';
import * as A4 from './format-a4.js';
import { controleDe, nombreLocal, nomDeLaPresentation } from './etapes-apercu.js';
import { parPointsDeCode } from './instantane-devis.js';

export const MAINTENANT_DES_EMPREINTES = Date.UTC(2026, 10, 26, 9, 30);
export const MARQUES_DU_TEMOIN = Object.freeze({ apercu: MARQUES.apercu, essai: MARQUES.essai, exemple: null });
/* Tv (2c-3b-2, cahier 2c-3b §4.8) : le témoin marqué par le tampon d'un
   devis VALIDÉ — la marque d'essai seule, jamais « APERÇU », et un numéro
   ÉCRIT (`tamponnerValide` refuse les quatre points de l'aperçu). */
const MARQUES_DU_TEMOIN_VALIDE = Object.freeze({ apercu: null, essai: MARQUES.essai, exemple: null });
const NUMERO_DU_TEMOIN_VALIDE = 'DEV-2026-0001';

/* « E1:exempleUneLigne E5:… » → [['E1', 'exempleUneLigne'], ['E5', …], …]. */
const paires = (texte) => texte.split(' ').map((paire) => paire.split(':'));

export async function empreintesDeControle({ exemples, temoin, pdfLib, polices }) {
  const e = {};
  /* 2c-2 (cahier §7) : deux exemples de plus, Eu (« tout urgent ») et En
     (« bâtiment neuf ») — six empreintes en tout, dans l'ordre de l'écran. */
  const LISTE = paires('E1:exempleUneLigne E5:exempleCinqPostes E60:exempleSoixanteLignes Eu:exempleToutUrgent En:exempleBatimentNeuf');
  const lus = [];
  for (const [nom, fonction] of LISTE) {
    const lu = await exemples[fonction](MAINTENANT_DES_EMPREINTES);
    lus.push(lu);
    const c = lu && lu.ok ? composerLApercu(lu.donnees, MAINTENANT_DES_EMPREINTES, polices) : null;
    e[nom] = c && c.ok ? empreinteFnv1a(c.html) : 'refus';
  }
  /* M1, étape 2 (cahier §7.8) : Ec et Ek, les cinq exemples rendus en
     « Classique » (resp. « Compact ») — l'empreinte de la suite de leurs
     empreintes, mises bout à bout dans l'ordre E1, E5, E60, Eu, En. Un seul
     refus, et la valeur est « refus » : huit caractères qui ne disent rien
     ne prouveraient rien. */
  for (const [nom, presentation] of paires('Ec:classique Ek:compact')) {
    const suite = lus.map((lu) => {
      const c = lu && lu.ok ? composerLApercu(lu.donnees, MAINTENANT_DES_EMPREINTES, polices, { presentation }) : null;
      return c && c.ok ? empreinteFnv1a(c.html) : null;
    });
    e[nom] = suite.every(Boolean) ? empreinteFnv1a(suite.join('')) : 'refus';
  }
  /* M2 (cahier §3.6, §5.3, §5.5) : El, le sixième exemple (« avec un
     logo ») rendu dans les TROIS présentations, Épuré, Classique, Compact —
     l'empreinte de leurs trois empreintes mises bout à bout. Une page qui
     n'imprimerait pas le logo, ou un refus, rend « refus » : El ne prouve que
     ce qu'elle annonce, que le téléphone compose la page AVEC le logo comme
     `node`. Le logo de démonstration est un littéral figé : El ne dépend pas
     de la version de zlib. */
  const luLogo = typeof exemples.exempleAvecUnLogo === 'function' ? await exemples.exempleAvecUnLogo(MAINTENANT_DES_EMPREINTES) : null;
  const suiteLogo = ['epure', 'classique', 'compact'].map((presentation) => {
    const c = luLogo && luLogo.ok ? composerLApercu(luLogo.donnees, MAINTENANT_DES_EMPREINTES, polices, { presentation }) : null;
    return c && c.ok && c.document.logo ? empreinteFnv1a(c.html) : null;
  });
  e.El = suiteLogo.every(Boolean) ? empreinteFnv1a(suiteLogo.join('')) : 'refus';
  /* 2c-3b-2 (cahier 2c-3b §4.8) : Er, l'exemple « devis validé » — la page
     d'un devis VALIDÉ, composée par la SECONDE porte
     (`composerLeDevisValide`, en mode exemple) dans les trois présentations,
     Épuré, Classique, Compact : l'empreinte de leurs trois empreintes mises
     bout à bout, comme El. Une page qui ne serait pas validée, qui porterait
     « APERÇU », ou un refus, rendent « refus » : Er ne prouve que ce
     qu'elle annonce, que le téléphone compose la page d'un devis validé
     comme `node`. L'exemple est daté d'un instant fixe (le 10/12/2026) :
     Er ne dépend pas de `MAINTENANT_DES_EMPREINTES`. */
  const luValide = typeof exemples.exempleDevisValide === 'function' ? await exemples.exempleDevisValide(MAINTENANT_DES_EMPREINTES) : null;
  const suiteValide = ['epure', 'classique', 'compact'].map((presentation) => {
    const c = luValide && luValide.ok ? composerLeDevisValide(luValide.donnees, polices, { mode: 'exemple', presentation }) : null;
    return c && c.ok && c.valide === true && !c.html.includes(MARQUES.apercu) ? empreinteFnv1a(c.html) : null;
  });
  e.Er = suiteValide.every(Boolean) ? empreinteFnv1a(suiteValide.join('')) : 'refus';
  if (!pdfLib || pdfLib.absent || !temoin) e.tampon = 'pdf-lib absent';
  else {
    const t = await tamponner(pdfLib, temoin, { textes: MARQUES_DU_TEMOIN, numeroAffiche: `DEV-2026-${RANG_EN_ATTENTE}`, a4: A4 });
    e.tampon = empreinteFnv1a(t.octets);
  }
  /* …et Tv : le MÊME témoin, marqué par le tampon d'un devis validé
     (`tamponnerValide`) — égale sur l'iPhone, elle dira que Hermes tamponne
     un devis validé comme `node`. */
  if (!pdfLib || pdfLib.absent || !temoin) e.Tv = 'pdf-lib absent';
  else {
    const t = await tamponnerValide(pdfLib, temoin, { textes: MARQUES_DU_TEMOIN_VALIDE, numeroAffiche: NUMERO_DU_TEMOIN_VALIDE, a4: A4 });
    e.Tv = empreinteFnv1a(t.octets);
  }
  return e;
}

/**
 * LES CHEMINS OÙ DEUX OBJETS JSON DIFFÈRENT (2c-3a, cahier §4.3) — la liste
 * TRIÉE (par points de code) des chemins de FEUILLES, avec l'indice des
 * listes (`lignes[3].designation`) : une valeur ou un type différents, une
 * clé en trop ou en moins, une longueur de liste différente (le chemin de la
 * liste). `sauf` : des chemins exceptés, eux et tout ce qu'ils contiennent
 * (`jour`, `annee`). Deux racines différentes qui ne sont pas des objets :
 * `(racine)`. Elle sert la comparaison d'Opus Dev, qui ne dit jamais une
 * valeur : seulement OÙ la base et le téléphone ne s'accordent pas. Arrivée
 * ici de `instantane-devis.js` à l'étape 0 de 2c-3b (TEL-5), son code
 * inchangé : seule la saisie d'Opus Dev l'appelle, dans sa branche `__DEV__`.
 */
export function cheminsQuiDifferent(a, b, { sauf = [] } = {}) {
  const exceptes = new Set(Array.isArray(sauf) ? sauf : []);
  const trouves = [];
  const genre = (x) => {
    if (x === null) return 'null';
    if (Array.isArray(x)) return 'liste';
    return typeof x;
  };
  const parcourir = (x, y, chemin) => {
    if (chemin && exceptes.has(chemin)) return;
    const gx = genre(x);
    const gy = genre(y);
    if (gx !== gy) { trouves.push(chemin || '(racine)'); return; }
    if (gx === 'liste') {
      if (x.length !== y.length) { trouves.push(chemin || '(racine)'); return; }
      x.forEach((v, i) => parcourir(v, y[i], `${chemin}[${i}]`));
      return;
    }
    if (gx === 'object') {
      const cles = [...new Set([...Object.keys(x), ...Object.keys(y)])];
      cles.forEach((k) => {
        const ici = chemin ? `${chemin}.${k}` : k;
        const dansX = Object.prototype.hasOwnProperty.call(x, k);
        const dansY = Object.prototype.hasOwnProperty.call(y, k);
        if (dansX !== dansY) {
          if (!exceptes.has(ici)) trouves.push(ici);
          return;
        }
        parcourir(x[k], y[k], ici);
      });
      return;
    }
    if (!Object.is(x, y)) trouves.push(chemin || '(racine)');
  };
  parcourir(a, b, '');
  return [...new Set(trouves)].sort(parPointsDeCode);
}

/** Le début de la ligne de la comparaison d'Opus Dev, dans « Détails de la
 *  fabrication » ET sous un refus (relecture ECR-1 de 2c-3a). Arrivé ici de
 *  `etapes-apercu.js` à l'étape 0 de 2c-3b (TEL-5). */
export const PREFIXE_BASE_ET_TELEPHONE = 'Base et téléphone';

/**
 * LES LIGNES DE LA COMPARAISON DE LA BASE ET DU TÉLÉPHONE (2c-3a, cahier §6 ;
 * Opus Dev seulement) — ce que `detailsDeFabrication` disait elle-même
 * jusqu'à l'étape 0 de 2c-3b (TEL-5), mot pour mot : des CHEMINS (cinq au
 * plus), jamais une valeur ; le NOM de la lecture qui a échoué, jamais son
 * message ; rien quand la séance n'a pas de comparaison (un exemple, la
 * démonstration), ou une comparaison de forme inconnue (`controleDe`).
 * L'écran de l'aperçu les calcule ici (dans sa branche `__DEV__`) et les
 * donne à `detailsDeFabrication` (`comparaison`), et à l'écran d'un refus.
 */
export function lignesDeLaComparaison(controle) {
  const c = controleDe(controle);
  if (c && c.egal === true) return [`${PREFIXE_BASE_ET_TELEPHONE} : identiques`];
  if (c && c.egal === false) {
    const n = c.chemins.length;
    const reste = n > 5 ? ` et ${nombreLocal(n - 5, 'autre', 'autres')}` : '';
    return [`${PREFIXE_BASE_ET_TELEPHONE} : ${nombreLocal(n, 'chemin diffère', 'chemins diffèrent')} — ${c.chemins.slice(0, 5).join(', ')}${reste}`];
  }
  if (c && typeof c.echec === 'string') return [`${PREFIXE_BASE_ET_TELEPHONE} : comparaison impossible (${c.echec})`];
  return [];
}

/* ═══════════════════════════════════════════════════════════════════════
 * CE QUI NE SERT QU'À OPUS DEV DANS L'APERÇU (2c-3b-2, allègement du paquet
 * publié, 11/12/2026). Tout ce qui suit vivait dans des fichiers que la
 * version publiée charge (`etapes-apercu.js`, `devis-pdf.js`,
 * `DevisScreen.js`), et y partait sans jamais servir : les textes et les
 * sept boutons des exemples de « Mes devis », le titre de leur écran, les
 * « Détails de la fabrication » et l'empreinte FNV-1a, la ligne pour
 * VoiceOver de l'exemple « devis validé », et le `composer` et la fabrique
 * de cet exemple. Ce fichier n'est chargé que par des `require` écrits DANS
 * une branche « if (__DEV__) { … } » ou le `?` d'un ternaire
 * « __DEV__ ? … : … » — la seule forme que Metro retire du paquet publié
 * (M0) ; `verifier-apercu` (H.4) l'exige, et refuse qu'un de ces noms soit
 * défini ailleurs. Le CODE est déplacé tel quel : aucune page, aucune
 * empreinte ne bouge (H.6, en dur).
 * ═══════════════════════════════════════════════════════════════════════ */

/** LES TEXTES D'OPUS DEV (Annexe A.2 de 2c-1, et leurs suites) — jamais
 *  dans la page, jamais dans la version publiée. `verifier-apercu` (H.2) les
 *  compare à son oracle, mot pour mot, comme `TEXTES_DE_L_ECRAN`. */
export const TEXTES_D_OPUS_DEV = Object.freeze({
  /* Le bouton des « Détails de la fabrication » : « Revenir au document »
     quand la vue est ouverte (il vivait dans `TEXTES_DE_L_ECRAN`). */
  replier: 'Revenir au document',
  details: 'Détails de la fabrication',
  calculEmpreintes: 'Calcul des empreintes…',
  exemplesTitre: 'Pour les essais de l’aperçu (Opus Dev seulement)',
  exempleUneLigne: 'Exemple : 1 ligne',
  exempleCinqPostes: 'Exemple : 5 postes (9 lignes)',
  exempleSoixanteLignes: 'Exemple : 60 lignes',
  /* 2c-2 (cahier §7) : deux exemples de plus, fabriqués dans
     `apercu-exemples.js` (jamais en changeant la démonstration). */
  exempleToutUrgent: 'Exemple : tout urgent',
  exempleBatimentNeuf: 'Exemple : bâtiment neuf',
  titreExemple: 'Exemple d’aperçu',
  /* A11 : le sixième exemple d'Opus Dev. */
  exempleAvecUnLogo: 'Exemple : avec un logo',
  /* 2c-3b-2 (cahier 2c-3b §4.8) : le septième — la page d'un devis VALIDÉ
     (le bloc de « 5 postes », DEV-2026-0001, le 10/12/2026, des valeurs
     inventées). Sa phrase (`exempleValide`) reste dans
     `TEXTES_DE_L_ECRAN` : `phrasesDeLApercu` la lit. */
  exempleDevisValide: 'Exemple : devis validé',
  /* 2c-4b (cahier 2c-4 v3 §4.5.4, 22/12/2026) : L'EXEMPLE DU VOLET
     D'ENVOI — le bouton de « Mes devis » (au navigateur aussi), le titre de
     son écran, et ses deux boutons qui font défiler les états
     (`volet-exemples.js`, Opus Dev seulement). Le gabarit porte ses valeurs
     entre accolades, remplies par une fonction. */
  exempleVolet: 'Exemple : volet d’envoi',
  titreExempleVolet: 'Exemple du volet d’envoi',
  voletPrecedent: 'État précédent',
  voletSuivant: 'État suivant',
  voletPosition: 'État {n} sur {total} — étape « {etape} »',
  /* 2c-4a (cahier 2c-4 v2 §4.8, 22/12/2026) : LA SONDE DU PARTAGE
     (`essai-du-partage.js`, Opus Dev seulement, iPhone seulement), sous les
     exemples de « Mes devis ». Ses textes vivent ici, comme ceux des
     exemples, pour ne jamais partir dans la version publiée (H.2). Les
     gabarits portent leurs valeurs entre accolades ; la sonde les remplit
     par une fonction, jamais par une chaîne de remplacement (un message
     d'erreur brut peut contenir « $& »). Les fichiers sont INVENTÉS, et
     leurs noms aussi (T26 : jamais le numéro d'un vrai devis). */
  sondeTitre: 'Essais du partage (Opus Dev seulement) : des fichiers inventés, jamais un devis ni un client',
  partageOui: 'Partage dans l’application : oui',
  partageNon: 'Partage dans l’application : non — le module natif du partage est absent de cette application, ou il ne se lit pas. Si un avertissement jaune qui commence par « An error occurred while requiring » est apparu, recopiez-le : le module est là, mais il lève. Sinon, il faut reconstruire Opus Dev.',
  paquetOui: 'Paquet chargé : oui',
  paquetPasEssaye: 'Paquet chargé : non — pas essayé, puisque le module natif manque',
  paquetNon: 'Paquet chargé : non — {erreur}',
  paquetSansOpen: 'le paquet s’est chargé, mais sans sa fonction « open »',
  paquetAttrape: 'le paquet a levé en se chargeant, et Metro l’a attrapé : son message est sur l’écran rouge d’Opus Dev — recopiez-le',
  essaiA: 'Essai A : deux fichiers inventés',
  essaiB: 'Essai B : avec un objet et un message',
  essaiC: 'Essai C : envoyer, puis « ‹ » aussitôt',
  essaiD: 'Essai D : une de vos photos',
  essaiE: 'Essai E : plusieurs photos, plus de 20 Mo',
  essaiF: 'Essai F : des téléchargements, en trois appuis',
  enCours: 'Essai {lettre} en cours…',
  aideEnCours: 'Si cette ligne reste affichée alors que la feuille de partage est fermée, ou si la feuille ne s’est jamais ouverte, quittez « Mes devis » et revenez : l’essai sera libéré, et la ligne dira que la feuille n’avait pas rendu la main. Dites alors si la feuille s’était ouverte.',
  aideTelechargement: 'Téléchargements en cours : attendez la ligne du résultat.',
  aideLong: 'Allez maintenant à l’écran d’accueil de l’iPhone, restez-y 30 secondes, puis revenez dans Opus Dev : les téléchargements tournent en boucle jusqu’à votre retour (90 secondes au plus).',
  abandonne: 'Essai {lettre} : vous avez quitté « Mes devis » avant que la feuille de partage rende la main.',
  resultatTermine: 'Essai {lettre} : success true · activité {activite}',
  resultatFerme: 'Essai {lettre} : success false · activité {activite}',
  activiteVide: '(aucune activité rendue)',
  resultatErreur: 'Essai {lettre} : promesse rejetée — code {code} · message {message}',
  resultatErreurNulle: 'Essai {lettre} : erreur sans message — le paquet manque, ou il a rendu une valeur inattendue',
  resultatFichiersAbsents: 'Essai {lettre} : la feuille ne s’est pas ouverte — un fichier attendu manquait dans le dossier de l’envoi',
  resultatPreparation: 'Essai {lettre} : les fichiers inventés n’ont pas pu être préparés — {message}',
  resultatPhotosRefusees: 'Essai {lettre} : l’accès aux photos est refusé — autorisez-le pour Opus Dev dans les réglages de l’iPhone',
  resultatAucunePhoto: 'Essai {lettre} : aucune photo choisie, rien n’a été préparé',
  resultatLeve: 'Essai {lettre} : l’essai a levé une erreur — {message}',
  fichiersOui: 'Fichiers encore là : oui · poids envoyé : {poids} octets, en {nombre} fichier(s)',
  fichiersNon: 'Fichiers encore là : non · poids envoyé : {poids} octets, en {nombre} fichier(s)',
  moinsDeVingtMo: 'Moins de 20 Mo en tout ({poids} octets) : pour l’essai E, recommencez avec plus de photos.',
  apresC: 'Pour jouer la règle d’effacement : touchez maintenant « ‹ » en haut à gauche. Quitter « Mes devis » efface les fichiers, pas avant.',
  telechargementServi: 'Téléchargement 1, une image servie par votre ordinateur : {issue}',
  telechargementInconnu: 'Téléchargement 2, une adresse inconnue du même serveur : {issue}',
  telechargementAvion: 'Téléchargement 3, la même image en mode avion : {issue}',
  telechargeOk: 'téléchargé, {octets} octets',
  telechargeRefus: 'refusé — code {code} · message {message} · raison {raison}',
  adresseServie: 'Adresse de l’image : {adresse}',
  attendreAvion: 'Passez maintenant l’iPhone en mode avion, puis touchez de nouveau « Essai F » pour le troisième téléchargement.',
  attendreLong: 'Quittez le mode avion et attendez que le Wi-Fi revienne. Puis touchez une dernière fois « Essai F », et allez AUSSITÔT à l’écran d’accueil de l’iPhone : restez-y 30 secondes, puis revenez dans Opus Dev.',
  longTaches: 'Téléchargement 4, le paquet de développement d’Opus servi par votre ordinateur, en boucle : {nombre} téléchargement(s) en {duree} ms',
  longEtats: 'États d’Opus pendant ce temps : {etats}',
  etatA: '{etat} à +{a} ms',
  etatsVides: '(aucun changement)',
  longMesure: 'Celui qui était en cours quand Opus a quitté l’écran : commencé à +{debut} ms, fini à +{fin} ms — {issue}',
  longSansArrierePlan: 'Opus n’a pas quitté l’écran pendant ces téléchargements : la mesure n’est pas faite. Pour recommencer, refaites les trois appuis de l’essai F.',
  valeurAbsente: '(non fournie)',
  nomPdf: 'Essai du partage Opus - fichier invente 1.pdf',
  nomPng: 'Essai du partage Opus - fichier invente 2.png',
  /* L'essai C a ses deux noms à lui, en ASCII, distincts de ceux de A et B
     (22/12 : sous un nom accentué, la feuille ne s'ouvrait pas — le nom
     n'était pas retrouvé dans le dossier de l'envoi ; acquis, et noté dans
     `docs/travail-2c-4/8-essai-iphone-2c-4a.md`). */
  nomPdfEffacement: 'Essai du partage Opus - effacement 1.pdf',
  nomPngEffacement: 'Essai du partage Opus - effacement 2.png',
  nomPhoto: 'Essai du partage Opus - photo {n}.{ext}',
  nomTelechargement: 'Essai du partage Opus - telechargement {n}.jpg',
  nomTelechargementLong: 'Essai du partage Opus - telechargement long {n}.js',
  objetEssai: 'Essai du partage Opus : un objet inventé',
  messageEssai: 'Message inventé, envoyé par un essai d’Opus Dev : deux fichiers inventés, sans valeur.',
});

/* Les sept exemples (trois depuis 2c-1, deux de plus en 2c-2, le sixième,
   avec un logo, en M2, le septième, un devis validé, en 2c-3b-2), dans l'ordre
   de l'écran et du protocole : la fonction d'`apercu-exemples.js` que l'appui
   demande, et son nom à l'écran. « Mes devis » (`DevisScreen.js`) les lit
   dans sa branche Opus Dev ; ils vivaient dans ce fichier-là. */
export const EXEMPLES_APERCU = Object.freeze([
  Object.freeze({ fonction: 'exempleUneLigne', libelle: TEXTES_D_OPUS_DEV.exempleUneLigne }),
  Object.freeze({ fonction: 'exempleCinqPostes', libelle: TEXTES_D_OPUS_DEV.exempleCinqPostes }),
  Object.freeze({ fonction: 'exempleSoixanteLignes', libelle: TEXTES_D_OPUS_DEV.exempleSoixanteLignes }),
  Object.freeze({ fonction: 'exempleToutUrgent', libelle: TEXTES_D_OPUS_DEV.exempleToutUrgent }),
  Object.freeze({ fonction: 'exempleBatimentNeuf', libelle: TEXTES_D_OPUS_DEV.exempleBatimentNeuf }),
  Object.freeze({ fonction: 'exempleAvecUnLogo', libelle: TEXTES_D_OPUS_DEV.exempleAvecUnLogo }),
  /* 2c-3b-2 (cahier 2c-3b §4.8) : le septième, la page d'un devis VALIDÉ
     (inventé : DEV-2026-0001, le 10/12/2026) — aucun bouton « Valider et
     numéroter » sur un exemple. */
  Object.freeze({ fonction: 'exempleDevisValide', libelle: TEXTES_D_OPUS_DEV.exempleDevisValide }),
]);

/**
 * L'EXEMPLE « DEVIS VALIDÉ » D'OPUS DEV (2c-3b-2, cahier 2c-3b §4.8) — le
 * `composer` et la fabrique de sa séance, qui vivaient dans `devis-pdf.js`
 * (`composerPourLExempleValide`, `fabriqueDeLExempleValide`) et partaient
 * dans la version publiée. Le composer passe par la SECONDE porte
 * (`composerLeDevisValide`), en mode `exemple` (la marque « Exemple —
 * données inventées » sur chaque page), avec la présentation que la séance
 * demande (l'exemple s'essaie dans les trois) ; `polices` : les polices de
 * l'enveloppe (`policesDuDevis`). La fabrique est celle de l'application,
 * dont `fabriquer` passe par `fabriquerLeDevisValide` PROVISOIRE (le tampon
 * validé, sans « APERÇU » ; le fichier avec les aperçus, effacé quand on
 * ferme, sans fichier voisin) — au navigateur, la fabrique du navigateur
 * garde `surLeWeb`, et sa `fabriquerLeDevisValide` ne fabrique rien. Le
 * chemin de l'aperçu, lui, n'est pas touché : il ne peut toujours pas
 * produire une page sans « APERÇU ». Seul `ouvrirExemple` (`OpusApp.js`,
 * Opus Dev seulement) les appelle, pour cet exemple-là.
 */
export function composerDeLExempleValide(polices) {
  return (donnees, maintenant, options) => {
    const presentation = options && typeof options === 'object' ? options.presentation ?? null : null;
    return composerLeDevisValide(donnees, polices, { mode: 'exemple', presentation });
  };
}

export function fabriqueDeLExempleValide(f) {
  return { ...f, fabriquer: (o) => f.fabriquerLeDevisValide({ ...o, provisoire: true }) };
}

/** « Exemple de devis validé, 3 pages » — la ligne pour VoiceOver de
 *  l'exemple « devis validé » (cahier 2c-3b §4.8, DR-20). */
export const ligneAvantLExempleValide = (pages) => `Exemple de devis validé, ${nombreLocal(pages, 'page', 'pages')}`;

/**
 * UNE EMPREINTE FNV-1a DE 32 BITS (K9), en huit caractères hexadécimaux :
 * sur les UNITÉS UTF-16 d'une chaîne, ou sur les OCTETS d'un tableau. La même
 * fonction, en JavaScript pur, sous `node` et sous Hermes : si le téléphone
 * rend les mêmes huit caractères que le contrôle, il compose et tamponne
 * comme lui.
 */
export function empreinteFnv1a(valeur) {
  let h = 0x811c9dc5;
  if (typeof valeur === 'string') {
    for (let k = 0; k < valeur.length; k += 1) { h ^= valeur.charCodeAt(k); h = Math.imul(h, 0x01000193) >>> 0; }
  } else if (valeur && typeof valeur.length === 'number') {
    for (let k = 0; k < valeur.length; k += 1) { h ^= valeur[k] & 0xff; h = Math.imul(h, 0x01000193) >>> 0; }
  } else throw new Error('empreinteFnv1a : ni une chaîne, ni des octets');
  return (h >>> 0).toString(16).padStart(8, '0');
}

/**
 * LES DÉTAILS DE LA FABRICATION (D20, `__DEV__` seulement) — des lignes de
 * texte pour l'essai sur l'iPhone. Elle ne reçoit JAMAIS le document : ni nom,
 * ni adresse, ni désignation ne peuvent y passer (C-M13). `etat` : l'état de
 * la séance (`pret` ou `refus`) ; `plateforme` : `{ version }` ;
 * `afficheur` : `{ vue, refusees }` ; `empreintes` : `{ nom: huit caractères }` ;
 * `comparaison` (étape 0 de 2c-3b, TEL-5) : les lignes « Base et téléphone »
 * déjà écrites par `lignesDeLaComparaison` (`empreintes-apercu.js`, chargé
 * dans la branche `__DEV__` de l'écran) — des chaînes, posées telles quelles
 * à leur place ; jamais calculées ici, pour que leur code ne parte pas dans
 * la version publiée.
 */
export function detailsDeFabrication({ etat = null, plateforme = null, afficheur = null, empreintes = null, comparaison = null } = {}) {
  const e = etat || {};
  const lignes = [];
  const ms = (v) => (typeof v === 'number' && Number.isFinite(v) ? `${v} ms` : '—');
  lignes.push(`Version d’iOS : ${plateforme && plateforme.version != null ? String(plateforme.version) : 'inconnue'}`);
  lignes.push(`Étape : ${e.etape === 'refus' ? `refus (${String(e.origine)})` : String(e.etape || 'repos')}`);
  /* M1 (cahier §6.2) : la présentation, par son NOM — jamais sa clé. */
  const nom = nomDeLaPresentation(e.presentation);
  if (nom) lignes.push(`Présentation : ${nom}`);
  /* M2 (cahier §5.3) : le logo lu (type, pixels, octets) ou la raison de son
     échec — jamais ses octets, jamais son chemin. */
  const l = e.logoLu;
  if (l && typeof l === 'object') {
    lignes.push(typeof l.echec === 'string' ? `Logo : non lu (${l.echec})`
      : `Logo : ${String(l.type)} · ${String(l.largeur)} × ${String(l.hauteur)} pixels · ${String(l.octets)} octets`);
  }
  /* 2c-3a (cahier §6) : LA BASE ET LE TÉLÉPHONE — les lignes déjà écrites
     par `lignesDeLaComparaison` (`empreintes-apercu.js`, étape 0 de 2c-3b,
     TEL-5), à la même place qu'avant. */
  if (Array.isArray(comparaison)) comparaison.filter((l) => typeof l === 'string' && l).forEach((l) => lignes.push(l));
  const d = e.durees || {};
  /* `base` (2c-3a, relecture TEL-1) : l'appel à la base seul — `lecture`
     compte aussi le logo et, dans Opus Dev, la comparaison. */
  const NOMS = [['enregistrement', 'enregistrement'], ['lecture', 'lecture'], ['base', 'lecture de la base'], ['logo', 'lecture du logo'],
    ['composition', 'composition'], ['purge', 'purge'],
    ['miseEnPage', 'mise en page'], ['relecture', 'relecture du PDF'], ['marque', 'marque'], ['ecriture', 'écriture'],
    ['total', 'fabrication']];
  lignes.push(`Durées : ${NOMS.filter(([k]) => d[k] != null).map(([k, nom]) => `${nom} ${ms(d[k])}`).join(' · ') || '—'}`);
  if (e.etape === 'pret') {
    lignes.push(`Pages : expo-print ${String(e.pagesTelephone)} · pdf-lib ${String(e.pages)}`);
    const p = e.polices || {};
    lignes.push(`Polices d’Opus : ${p.inter && p.oswald ? 'oui' : 'non'}`);
    if (p.aucune) lignes.push(`Aucune police lue ; ${nombreLocal(p.images || 0, 'image', 'images')}`);
    else lignes.push(`Polices lues : ${[...(p.noms || []), ...(p.standard || [])].join(', ') || '—'} ; ${nombreLocal(p.images || 0, 'image', 'images')}`);
    lignes.push(`Poids : ${String(e.octets)} octets`);
    const m = e.metadonnees || {};
    lignes.push(`Métadonnées : Creator ${m.createur ?? '—'} · Producer ${m.producteur ?? '—'} · Title ${m.titre ?? '—'}`);
    lignes.push(`Fichier brut encore là : ${e.brutEncoreLa === true ? 'oui' : (e.brutEncoreLa === false ? 'non' : 'inconnu')}`);
  }
  if (afficheur) {
    lignes.push(`Adresse vue par l’afficheur : ${afficheur.vue ? String(afficheur.vue) : '—'}`);
    const r = Array.isArray(afficheur.refusees) ? afficheur.refusees : [];
    lignes.push(`Adresses refusées : ${r.length ? r.map(String).join(', ') : 'aucune'}`);
  }
  if (empreintes && typeof empreintes === 'object') {
    lignes.push(`Empreintes : ${Object.keys(empreintes).map((k) => `${k} ${String(empreintes[k])}`).join(' · ')}`);
  }
  if (e.etape === 'refus' && e.detail) lignes.push(`Erreur : ${String(e.detail)}`);
  return lignes;
}
