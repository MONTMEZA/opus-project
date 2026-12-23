/**
 * DONNER LE DEVIS AU CLIENT — les décisions PURES de l'envoi (étape 2c-4).
 *
 * CE QUE FAIT L'ÉTAPE (cahier 2c-4 v3, §0)
 * ----------------------------------------
 * Depuis la fiche d'un devis validé dont le document est rangé, « Envoyer à
 * votre client » prépare sur le téléphone le PDF rangé et les pièces que la
 * page cite (« à joindre », « à annexer »), compare chacun à ce qui est
 * rangé, puis — à un SECOND appui — ouvre la FEUILLE DE PARTAGE de l'iPhone
 * avec tous ces fichiers d'un coup : c'est l'artisan qui choisit
 * l'application (Mail, Messages, AirDrop…) et le destinataire. Le devis part
 * de SON adresse ou de SON numéro, jamais d'Opus. Et Opus ne saura jamais
 * s'il est arrivé : iOS ne rend que « une activité s'est terminée, et
 * laquelle » (`react-native-share/ios/RNShare.mm`,
 * `completionWithItemsHandler`).
 *
 * LES RÉPONSES DU PROPRIÉTAIRE QUI DÉCIDENT ICI (22/12/2026)
 * -------------------------------------------------------
 *   - Q3 = B, « Il envoie sans elle » : une pièce citée qu'Opus ne trouve
 *     plus, qui n'a pas de fichier, ou dont le fichier est d'un type qu'il ne
 *     prépare pas, N'ARRÊTE RIEN — elle devient une MANQUANTE, nommée en tête
 *     du volet, avec sa raison, ce que son absence peut coûter et la suite
 *     (T29). Restent des REFUS : le PDF du devis lui-même, et une pièce
 *     TROUVÉE mais différente de ce qui est rangé ;
 *   - Q4 = B, « L'ancienne, avec une alerte » : une attestation décennale qui
 *     a pris fin part telle que le devis la cite, et le volet l'avertit
 *     (T30) — l'envoi ne lit JAMAIS « Mon entreprise » (T7) ;
 *   - Q5 = A : un objet et un court message, qui nomment les pièces
 *     PRÉPARÉES et jamais une manquante (T29, garantie 28) ;
 *   - Q1 = A : le bouton d'un devis d'essai n'existe que dans Opus Dev (la
 *     fiche le décide ; la chaîne le garde par `essaiPermis`).
 *
 * CE QUE LA SONDE A MESURÉ SUR L'IPHONE (22/12, `docs/travail-2c-4/
 * 8-essai-iphone-2c-4a.md`), ET CE QUI EN SORT ICI
 * ----------------------------------------------------------------------
 *   - « Annoter » est dans la feuille : `com.apple.UIKit.activity.MarkupAsPDF`
 *     est EXCLU (T6) ;
 *   - un nom ACCENTUÉ empêche la feuille de s'ouvrir (iOS rend les noms d'un
 *     dossier sous leur forme décomposée, et la comparaison des noms échoue) :
 *     les noms sont en ASCII imprimable SEULEMENT — `nomDuFichier` ne fabrique
 *     que cela, et `estUnNomDeFichierPrepare` refuse tout le reste (T10) ;
 *   - une image jointe arrive chez le client comme une PHOTO, sans son nom :
 *     c'est le message, qui nomme les pièces, qui la fait reconnaître ;
 *   - un téléchargement coupé rend `ERR_UNABLE_TO_DOWNLOAD` et un message
 *     TRADUIT par iOS : `classerUnEchec` ne le lit jamais comme « réseau » ni
 *     comme « absent » ; la chaîne relit alors la LISTE (T20) ;
 *   - en arrière-plan, un téléchargement s'arrête et finit en « La requête a
 *     expiré » plus d'une minute après : la fiche abandonne la préparation et
 *     le dit (T21, `voletApres`, événement « arrière-plan ») ;
 *   - le serveur de développement répond 200 à une adresse inconnue : seule la
 *     comparaison de la taille ET de l'empreinte de chaque fichier à ce qui est
 *     rangé garde de ce cas (T11).
 *
 * POURQUOI UN FICHIER À PART, QUE `node` FAIT TOURNER
 * ---------------------------------------------------
 * Ce qui DÉCIDE vit ici, et `node` le fait tourner (`verifier-devis`,
 * sections « 2c-4a » et « 2c-4b ») : la leçon de `cloudinary-adresses.js` —
 * un calcul rangé dans un fichier qui charge React Native ne peut plus être
 * ÉPROUVÉ. Il n'importe que des fichiers PURS (`document-devis.js`,
 * `devis.js`, `emetteur.js`, `types-fichiers.js`, `erreurs.js`), jamais
 * React, jamais le stockage. L'enveloppe du téléphone (`partage-devis.js`),
 * les fichiers préparés (`fichiers-envoi.js`) et l'écran ne font que
 * brancher le téléphone sur ces règles.
 *
 * CE QU'IL NE FAIT JAMAIS : lire un message d'erreur pour l'afficher (la
 * règle CTL-5 : `classerUnEchec` le lit pour CLASSER, et c'est la seule
 * lecture d'un message d'erreur de ce fichier) ; lire une horloge (le jour
 * est un OUTIL injecté) ; écrire en base (Q2 = A : rien n'est gardé) ;
 * fabriquer une adresse `https://` pour le client — le support durable est le
 * FICHIER, jamais un lien (docs/PLAN-DEVIS.md).
 */
import {
  piecesCiteesParLaPage, FORME_DU_NUMERO_VALIDE, DECENNALE_DANS_LA_PHRASE, nomImprimeDeLEntete,
} from './document-devis.js';
import { TEXTES_DE_LA_VALIDATION, AVIS_DU_DEVIS, remplirTexte } from './devis.js';
import { enteteImprimeDetaille } from './emetteur.js';
import { poidsLisible } from './types-fichiers.js';
import { estUnProblemeDeReseau, objetIntrouvable } from './erreurs.js';

/**
 * LES TEXTES DE L'ENVOI (cahier v3 §4.5.3, T17) — écrits UNE fois, mot pour
 * mot comme le cahier les donne ; à montrer au propriétaire. Un « % » marque
 * la place d'une valeur, posée par `remplirTexte` (un texte tapé n'y est
 * jamais un motif) ; `{assuranceDecennale}` est la place du nom de
 * l'assurance, remplie par la « porte des noms » (`remplirNoms`, depuis
 * `DECENNALE_DANS_LA_PHRASE`) — jamais ce nom écrit en dur (`verifier-pieces`).
 *
 * Les clés de la FICHE (le bouton, et ce qu'elle montre à sa place) sont
 * rendues par l'écran ; toutes les autres par `contenuDuVolet` ou
 * `messageDAccompagnement`. Aucune clé que rien ne rend (le « bouton §18 ») :
 * `verifier-devis` le tient.
 *
 * TROIS AJOUTS au tableau du cahier, faits à la construction (2c-4b, 22/12),
 * à montrer au propriétaire avec les autres :
 *   - les noms des pièces DANS une phrase (`pieceDecennale`, `pieceSigne`,
 *     `pieceSousTraitant`) : ce sont mot pour mot ceux que le cahier donne au
 *     message (§4.5.5), et le refus d'une pièce différente les reprend ;
 *     `piecesDecennales`, leur pluriel, quand deux attestations valables
 *     partent (T9) — sinon le message répéterait la même pièce ;
 *   - les textes du message lui-même (`objetMessage`… , §4.5.5) ;
 *   - `avancementSansTaille`, quand la taille attendue n'est pas connue :
 *     jamais « … sur  » avec un trou.
 * « Réessayez » dans un texte ⇔ le bouton « Réessayer » sous lui (T27).
 */
export const TEXTES_DE_L_ENVOI = Object.freeze({
  bouton: 'Envoyer à votre client',
  surIphone: 'Pour l’envoyer à votre client, ouvrez ce devis dans Opus sur votre iPhone.',
  demonstration: 'En démonstration, l’envoi d’un devis n’est pas possible.',
  documentEnDemonstration: 'En démonstration, le document d’un devis ne s’ouvre pas.',
  moduleAbsent: 'Cette version d’Opus ne sait pas encore préparer l’envoi d’un devis : mettez Opus à jour.',
  essaiAilleurs: 'Ce devis a été validé pendant l’essai d’Opus : son envoi n’est possible que dans Opus Dev, l’application d’essai.',
  rouvrirEnCours: 'Téléchargement du document…',
  preparation: 'Préparation du document et des pièces…',
  avancement: 'Fichier % sur % — % sur %',
  avancementSansTaille: 'Fichier % sur %',
  titre: 'Envoyer ce devis à votre client ?',
  titreEssai: 'Essayer l’envoi de ce devis ?',
  sousTitre: 'Devis % · %',
  sousTitreSansClient: 'Devis %',
  manquanteUne: 'Une pièce que cite ce devis n’a pas pu être préparée : elle ne sera pas dans la feuille de partage.',
  manquantesPlusieurs: '% pièces que cite ce devis n’ont pas pu être préparées : elles ne seront pas dans la feuille de partage.',
  manqueDecennale: 'L’attestation d’{assuranceDecennale} de l’entreprise : %',
  manqueSigne: 'Le justificatif du label « % » : %',
  manqueSousTraitant: 'Le justificatif du label % : %',
  raisonIntrouvable: 'introuvable dans votre espace privé.',
  raisonSansFichier: 'aucun fichier ne lui est rattaché dans ce devis.',
  raisonType: 'son fichier n’est ni un PDF ni une image qu’Opus sait préparer (JPEG, PNG, HEIC, WebP, GIF, TIFF).',
  coutDecennaleManquante: 'La loi demande de joindre l’attestation d’{assuranceDecennale} au devis, quel que soit le client.',
  coutLabelManquant: 'Pour un client qui commande à titre privé, la loi demande de lui fournir les justificatifs de label avant qu’il signe ; sans eux, le contrat peut être nul.',
  suiteManquantes: 'Vous pouvez ouvrir la feuille de partage quand même, puis ajouter vous-même au message ce qui manque, si vous l’avez. Pour qu’Opus le prépare, ajoutez-le dans « Mon entreprise », depuis votre profil, puis faites un nouveau devis.',
  avisDecennaleFinie: 'L’attestation d’{assuranceDecennale} que cite ce devis a pris fin le % : c’est elle qu’Opus a préparée avec le devis. Elle ne couvre en principe que les chantiers qui s’ouvrent jusqu’à cette date. Pour donner à votre client une attestation en cours, ajoutez la nouvelle dans « Mon entreprise », depuis votre profil, puis faites un nouveau devis ; vous pouvez aussi ouvrir la feuille de partage quand même.',
  avisDecennalesFinies: 'Les attestations d’{assuranceDecennale} que cite ce devis ont toutes pris fin, la dernière le % : ce sont elles qu’Opus a préparées avec le devis. Elles ne couvrent en principe que les chantiers qui s’ouvrent jusqu’à leur date de fin. Pour donner à votre client une attestation en cours, ajoutez la nouvelle dans « Mon entreprise », depuis votre profil, puis faites un nouveau devis ; vous pouvez aussi ouvrir la feuille de partage quand même.',
  avisDecennalesEnPartieFinies: 'Parmi les attestations d’{assuranceDecennale} que cite ce devis, au moins une a pris fin, et au moins une autre est encore en cours : Opus les a toutes préparées avec le devis.',
  corps: 'Opus ouvre la feuille de partage de votre iPhone : vous y choisissez l’application et le destinataire. Opus ne saura pas si le message est parti, ni s’il est arrivé.',
  essai: 'Ce devis a été validé pendant l’essai d’Opus : chaque page porte « Document d’essai — sans valeur ». Ne l’envoyez pas à un vrai client : pour essayer, envoyez-le à vous-même.',
  accord: 'Par prudence : autrement que sur papier — par e-mail, par message… —, seulement si votre client a accepté de le recevoir ainsi ; gardez le message où il vous l’a dit. Sinon, remettez-le-lui sur papier.',
  /* PAR RÉFÉRENCE (T25) : le texte de 2c-2, CCH L. 271-1 et L. 271-2 — aucun
     texte de droit nouveau. */
  neuf: AVIS_DU_DEVIS.avis_chantier_neuf,
  labelAvantSignature: 'Pour un client qui commande à titre privé, la loi demande que les justificatifs de label lui parviennent avant qu’il signe.',
  listeTitre: 'Fichiers préparés pour la feuille de partage :',
  ligneDevis: 'Le devis % (PDF, %)',
  ligneDecennale: 'L’attestation d’{assuranceDecennale} de l’entreprise (%, %)',
  ligneSigne: 'Le justificatif du label « % » (%, %)',
  ligneSousTraitant: 'Le justificatif du label % (%, %)',
  typePdf: 'PDF',
  typeImage: 'image %',
  avisImage: 'Si l’application propose de réduire la taille des images, choisissez « Taille réelle » : une attestation réduite peut devenir illisible.',
  avisFormatImage: '« % » est une image % : sur certains ordinateurs, votre client pourrait ne pas l’ouvrir.',
  avisPoids: 'Ces fichiers pèsent % : par e-mail, au-delà de 20 Mo, l’application peut les remplacer par un lien de téléchargement, que votre client ne garde pas. Préférez alors un autre moyen.',
  avisEmpreinte: 'Pour « % », Opus n’a pu comparer que la taille au fichier rangé.',
  ouvrir: 'Ouvrir la feuille de partage',
  ouvrirQuandMeme: 'Ouvrir la feuille de partage quand même',
  annuler: 'Annuler',
  feuilleDemandee: 'Opus a demandé à votre iPhone d’ouvrir la feuille de partage. Si elle n’apparaît pas, revenez au devis, puis touchez de nouveau « Envoyer à votre client ».',
  termine: 'Le partage s’est fait. Opus ne sait pas si le devis est arrivé chez votre client, et n’en garde aucune trace : gardez une copie de votre message.',
  ferme: 'Partage annulé.',
  rouvrirFeuille: 'Rouvrir la feuille de partage',
  erreurFeuille: 'Le partage n’a pas pu se faire : rouvrez la feuille de partage.',
  fichiersAbsents: 'Les fichiers préparés ne sont plus sur votre iPhone. Réessayez : Opus les préparera de nouveau.',
  revenir: 'Revenir au devis',
  reessayer: 'Réessayer',
  refusReseau: 'Pas de connexion : le document et ses pièces n’ont pas pu être préparés, rien n’est parti. Réessayez ; si cela recommence, vérifiez votre réseau.',
  refusTelechargement: 'Le document ou une pièce n’a pas pu être téléchargé : rien n’est parti. Réessayez ; si cela recommence, vérifiez votre réseau.',
  refusLent: 'Le téléchargement est trop lent : rien n’est parti. Réessayez quand votre connexion sera meilleure.',
  refusArrierePlan: 'La préparation s’est arrêtée quand Opus est passé en arrière-plan : rien n’est parti. Réessayez.',
  refusDocumentDifferent: 'Le document téléchargé n’est pas celui qui a été rangé pour ce devis : rien n’est parti. Réessayez.',
  documentAbsentEnvoi: 'Le document de ce devis n’est plus dans votre espace privé : rien n’est parti. Revenez au devis : Opus le relit, et vous pourrez le ranger de nouveau.',
  refusPieceDifferente: 'Une pièce téléchargée n’est pas identique à celle de votre espace privé : %. Rien n’est parti. Réessayez.',
  refusDevisDisparu: 'Ce devis n’existe plus, ou n’est plus à vous : rien n’est parti. Revenez à « Mes devis ».',
  refusBloc: 'La copie figée de ce devis n’a pas pu être lue : rien n’est parti. Réessayez.',
  refusBlocIllisible: 'La copie figée de ce devis n’est pas complète : rien n’est parti. Faites un nouveau devis.',
  refusInattendu: 'La préparation s’est interrompue : rien n’est parti. Réessayez.',
  /* Les noms des pièces dans une phrase (§4.5.5) : le message, et le refus
     d'une pièce différente. */
  pieceDecennale: 'l’attestation d’{assuranceDecennale} de l’entreprise',
  piecesDecennales: 'les attestations d’{assuranceDecennale} de l’entreprise',
  pieceSigne: 'le justificatif du label « % »',
  pieceSousTraitant: 'le justificatif du label %',
  /* Le message (Q5 = A, §4.5.5) : sans prix, sans délai, sans phrase de
     droit, sans adresse — l'artisan le change dans l'application choisie. */
  objetMessage: 'Devis % — %',
  objetMessageSansEntreprise: 'Devis %',
  messageEssai: 'Document d’essai, sans valeur : ce devis a été préparé pendant l’essai d’Opus.',
  messageBonjour: 'Bonjour,',
  messageSansPiece: 'Voici le devis n° % du %, au format PDF.',
  messageAvecPieces: 'Voici le devis n° % du %, au format PDF, avec %.',
});

/* LA PORTE DES NOMS : la place `{assuranceDecennale}` d'un modèle reçoit le
   nom de l'assurance tel que la page l'imprime (`DECENNALE_DANS_LA_PHRASE`),
   par une FONCTION de remplacement. Appliquée au MODÈLE avant
   `remplirTexte`, jamais à une valeur tapée (un intitulé qui contiendrait
   « {assuranceDecennale} » reste tel quel). */
function remplirNoms(modele) {
  return String(modele).replace(/[{]assuranceDecennale[}]/g, () => DECENNALE_DANS_LA_PHRASE);
}

/* Un texte de l'envoi, rempli : la porte des noms, puis les valeurs. */
const texte = (cle, ...valeurs) => remplirTexte(remplirNoms(TEXTES_DE_L_ENVOI[cle]), ...valeurs);

/* « de » ou « d’ » DEVANT LA RAISON SOCIALE D'UN SOUS-TRAITANT (essai de
   2c-4b sur la vraie base, 23/12) : les trois textes du sous-traitant
   (`manqueSousTraitant`, `ligneSousTraitant`, `pieceSousTraitant`) écrivaient
   « le justificatif du label de % », et une raison sociale qui commence par
   une voyelle donnait « du label de Isolations… » — dans le message que
   l'artisan envoie à son client. Le « % » de ces trois modèles reçoit donc
   la préposition ET le nom : « d’ » devant une voyelle (accentuée ou non, y
   compris le « y » : « d’Yves Bâtiment »), « de » sinon. Le « h » garde
   « de » : Opus ne sait pas s'il est muet ou aspiré. Un tiret (nom absent)
   garde « de ». */
const VOYELLE_EN_TETE = /^[aeiouyàâäæéèêëîïôöœùûüÿ]/iu;
export function deDevant(nom) {
  const n = String(nom == null ? '' : nom);
  return VOYELLE_EN_TETE.test(n) ? `d’${n}` : `de ${n}`;
}

/* Deux textes de la validation que le volet reprend tels quels : un geste en
   cours sur ce devis (le verrou), et rien d'autre. */
const TEXTES_DE_LA_FICHE_REPRIS = Object.freeze(['gesteEnCours']);

/**
 * LES ACTIONS QU'OPUS RETIRE DE LA FEUILLE (T6) — leurs identifiants
 * COMPLETS, parce que `react-native-share` les passe TELS QUELS à iOS
 * (`shareController.excludedActivityTypes = excludedActivityTypes`,
 * `RNShare.mm`) : un nom court (« saveToCameraRoll ») ne retirerait rien,
 * sans aucune erreur.
 *
 *   - « Enregistrer l'image » : elle ne donne rien au client, et demanderait
 *     l'autorisation « Enregistrer dans Photos » pour une pièce qui n'a rien
 *     à faire dans la Photothèque de l'artisan ;
 *   - « Attribuer à un contact » : rien à voir avec un devis ;
 *   - « Annoter » (`MarkupAsPDF`) : il ferait signer ou modifier une copie du
 *     devis validé hors d'Opus (m2). La sonde de 2c-4a l'a VU dans la feuille
 *     de l'iPhone du propriétaire (22/12, « Annoter ») : la condition que
 *     posait T6 pour l'exclure est remplie.
 *
 * Les identifiants sont DÉDUITS de la documentation d'Apple
 * (`UIActivityTypeSaveToCameraRoll`, `UIActivityTypeAssignToContact`,
 * `UIActivityTypeMarkupAsPDF`) ; l'essai de 2c-4b sur l'iPhone dira si
 * « Annoter » a bien quitté la feuille. « Imprimer », « Copier »,
 * « Enregistrer dans Fichiers » restent.
 */
export const ACTIVITES_EXCLUES = Object.freeze([
  'com.apple.UIKit.activity.SaveToCameraRoll',
  'com.apple.UIKit.activity.AssignToContact',
  'com.apple.UIKit.activity.MarkupAsPDF',
]);

/* Le dossier des fichiers préparés pour la feuille : `Paths.cache/devis-envois/
   <jeton>/`. Écrit une fois : `fichiers-envoi.js` le lit pour créer et
   effacer, et la garde ci-dessous pour refuser tout le reste. Un dossier
   À PART de `devis-valides/` (les pages à ranger, qui doivent survivre) et de
   `devis-ouverts/` (« Rouvrir le document ») : effacer les envois ne touche
   jamais à eux. */
export const DOSSIER_DES_ENVOIS = 'devis-envois';

/* Un jeton de dossier : un UUID version 4 en minuscules, la forme que rend
   `nouvelIdentifiant()` (`identifiant.js`) — jamais un nom choisi ailleurs. */
const FORME_D_UN_JETON = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

/* Un nom de fichier préparé : 200 caractères au plus. */
const LONGUEUR_MAXIMALE_D_UN_NOM = 200;

/**
 * UN NOM DE FICHIER PRÉPARÉ, ET RIEN D'AUTRE — jamais un chemin.
 *
 * Refusés : ce qui n'est pas une chaîne, le vide, plus de 200 caractères ;
 * « . » et « .. », et tout nom qui COMMENCE par un point (un fichier caché) ;
 * la barre oblique et la barre oblique inverse (un niveau de dossier de
 * plus, la leçon de `types-fichiers.js` : un niveau de plus échappe au
 * ménage) ; « % », « ? » et « # », qui changeraient le sens d'une adresse
 * `file://` ; tout caractère de contrôle ; et, depuis 2c-4b, TOUT caractère
 * hors de l'ASCII imprimable (de l'espace au tilde) — un accent compris.
 * MESURÉ sur l'iPhone le 22/12 (la sonde, question 7) : sous un nom
 * accentué, la feuille ne s'ouvre pas — iOS rend les noms d'un dossier sous
 * leur forme DÉCOMPOSÉE (le é écrit e + accent), et la comparaison des noms
 * (`urlsPourLaFeuille`) ne les retrouve plus. Un nom accentué n'est donc pas
 * un nom de fichier préparé : il n'ouvrirait jamais rien (T10). Les espaces
 * restent permises.
 *
 * Les caractères de contrôle se cherchent par leur CODE, sans aucune
 * séquence d'échappement dans ce fichier (l'outil d'édition de ces sessions
 * en a déjà changé en vrais caractères, CLAUDE.md, lot 1).
 */
export function estUnNomDeFichierPrepare(nom) {
  if (typeof nom !== 'string' || nom.length === 0 || nom.length > LONGUEUR_MAXIMALE_D_UN_NOM) return false;
  if (nom.startsWith('.')) return false;
  for (const caractere of nom) {
    const code = caractere.codePointAt(0);
    if (code < 32 || code > 126) return false;
    if ('/\\%?#'.includes(caractere)) return false;
  }
  return true;
}

/**
 * LE DOSSIER D'UN ENVOI, ET RIEN D'AUTRE : une adresse `file:///…/
 * devis-envois/<jeton>/` exactement — la barre finale facultative, le jeton
 * un UUID version 4 en minuscules, aucun segment vide, aucun « . » ni « .. »
 * (même écrit « %2e%2e »), ni « ? » ni « # ». Tout le reste rend `false` :
 * un dossier de `devis-valides/`, le dossier `devis-envois/` lui-même, un
 * sous-dossier d'un envoi, une adresse `https://`, un chemin sans `file://`.
 *
 * C'est la garde de la feuille (aucun fichier pris ailleurs que dans un
 * envoi préparé) ET celle de l'effacement (`effacerLeDossier` ne touche
 * qu'à un dossier de cette forme).
 */
export function estUnDossierDEnvoi(uri) {
  if (typeof uri !== 'string' || !uri.startsWith('file:///')) return false;
  if (uri.includes('?') || uri.includes('#')) return false;
  const chemin = uri.slice('file://'.length).replace(/\/$/, '');
  const segments = chemin.split('/');
  /* ['', 'var', …, 'devis-envois', '<jeton>'] : au moins un dossier avant. */
  if (segments.length < 4 || segments[0] !== '') return false;
  for (const segment of segments.slice(1)) {
    if (!segment) return false;
    let clair = null;
    try {
      clair = decodeURIComponent(segment);
    } catch (e) {
      return false;
    }
    if (clair === '.' || clair === '..' || clair.includes('/') || clair.includes('\\')) return false;
  }
  return segments[segments.length - 2] === DOSSIER_DES_ENVOIS
    && FORME_D_UN_JETON.test(segments[segments.length - 1]);
}

/**
 * LES ADRESSES DE LA FEUILLE (m3) — `attendus` : les noms des fichiers
 * préparés, dans l'ORDRE où la feuille doit les montrer ; `presents` : les
 * noms réellement trouvés dans le dossier AU MOMENT DE L'APPUI
 * (`nomsDans`, `fichiers-envoi.js`) ; `dossier` : le dossier de l'envoi.
 *
 * Rend les adresses `file://` RECONSTRUITES depuis le dossier connu et les
 * noms attendus — jamais une adresse reçue d'ailleurs —, ou `null` :
 *   - le dossier n'est pas celui d'un envoi (`estUnDossierDEnvoi`) ;
 *   - la liste attendue est vide, contient un nom qui n'en est pas un
 *     (`estUnNomDeFichierPrepare`), ou deux fois le même nom ;
 *   - un nom attendu manque au dossier, ou le dossier contient un nom qui
 *     n'est pas attendu (un fichier en trop, ou un nom changé).
 *
 * POURQUOI COMPARER AVANT : le module natif SAUTE EN SILENCE une adresse
 * qu'il ne sait pas convertir (`RNShare.mm` : `if (URL) { … }`), et la
 * feuille s'ouvrirait avec une pièce de moins. Opus compare donc les noms
 * ici, et l'enveloppe recompte les fichiers avant d'ouvrir.
 *
 * Chaque nom est écrit en `encodeURIComponent` (une espace devient « %20 ») :
 * l'adresse est alors bien formée telle quelle, et iOS en relit le nom exact.
 * (Un nom accentué n'arrive plus ici depuis 2c-4b : il n'est pas un nom de
 * fichier préparé.)
 */
export function urlsPourLaFeuille(attendus, presents, dossier) {
  if (!estUnDossierDEnvoi(dossier)) return null;
  if (!Array.isArray(attendus) || attendus.length === 0 || !Array.isArray(presents)) return null;
  if (!attendus.every(estUnNomDeFichierPrepare)) return null;
  if (new Set(attendus).size !== attendus.length) return null;
  if (!presents.every((nom) => typeof nom === 'string')) return null;
  const trouves = new Set(presents);
  if (trouves.size !== presents.length || trouves.size !== attendus.length) return null;
  if (!attendus.every((nom) => trouves.has(nom))) return null;
  const base = dossier.endsWith('/') ? dossier : `${dossier}/`;
  return attendus.map((nom) => `${base}${encodeURIComponent(nom)}`);
}

/* Une adresse acceptée dans `urls` : celle d'un fichier préparé, c'est-à-dire
   « <dossier d'un envoi>/<nom encodé> » — le chemin rendu par
   `urlsPourLaFeuille`. Rend le dossier, ou `null`. */
function dossierDUneAdresse(adresse) {
  if (typeof adresse !== 'string') return null;
  const i = adresse.lastIndexOf('/');
  if (i < 0) return null;
  const dossier = adresse.slice(0, i);
  if (!estUnDossierDEnvoi(dossier)) return null;
  let nom = null;
  try {
    nom = decodeURIComponent(adresse.slice(i + 1));
  } catch (e) {
    return null;
  }
  return estUnNomDeFichierPrepare(nom) ? dossier : null;
}

/* Un texte d'accompagnement : gardé seulement s'il dit quelque chose. */
const texteNonVide = (x) => typeof x === 'string' && x.trim() !== '';

/**
 * L'UNIQUE ARGUMENT DE `Share.open` (T5, CTL-4) — rend EXACTEMENT :
 *
 *   { urls, failOnCancel: false, excludedActivityTypes: ACTIVITES_EXCLUES }
 *
 * plus `subject` (l'objet) et `message` quand ils ne sont pas vides ; aucune
 * autre clé, quoi qu'on lui passe (une clé reçue en plus est IGNORÉE : elle
 * ne peut pas glisser `anchor`, `saveToFiles` ni `failOnCancel: true`).
 *
 *   - `failOnCancel: false`, TOUJOURS : il vaut `true` par défaut dans le
 *     paquet (`helpers/options.ts`), et fermer la feuille ferait alors LEVER
 *     « User did not share », en anglais (`index.tsx`) ;
 *   - jamais `anchor` : il passe par `self.bridge`, qu'une application de la
 *     nouvelle architecture n'a pas (plantage DÉDUIT, `RNShare.mm`) ;
 *   - jamais `saveToFiles` : il ouvre « Enregistrer dans Fichiers » au lieu
 *     de la feuille, et l'annulation REJETTE même avec `failOnCancel: false`.
 *
 * Rend `null` — et l'enveloppe n'ouvre alors RIEN — quand `urls` n'est pas
 * une liste non vide d'adresses de fichiers PRÉPARÉS d'un seul et même
 * envoi (chacune « file:///…/devis-envois/<jeton>/<nom> », sans doublon),
 * quand l'objet ou le message n'est ni absent ni une chaîne, ou quand on ne
 * lui passe pas d'objet du tout. `urls` et la liste des actions exclues sont
 * des COPIES : changer la liste reçue après coup ne change rien.
 */
export function optionsDuPartage(entree) {
  if (!entree || typeof entree !== 'object') return null;
  const { urls, objet, message } = entree;
  if (!Array.isArray(urls) || urls.length === 0) return null;
  const dossiers = urls.map(dossierDUneAdresse);
  if (dossiers.some((d) => d === null) || new Set(dossiers).size !== 1) return null;
  if (new Set(urls).size !== urls.length) return null;
  if (![objet, message].every((x) => x === undefined || x === null || typeof x === 'string')) return null;
  return {
    urls: [...urls],
    failOnCancel: false,
    excludedActivityTypes: [...ACTIVITES_EXCLUES],
    ...(texteNonVide(objet) ? { subject: objet } : {}),
    ...(texteNonVide(message) ? { message } : {}),
  };
}

/**
 * CE QUE REND LA FEUILLE, LU UNE FOIS — `issueDuPartage(r)` pour une
 * promesse tenue, `issueDuPartage(null, e)` pour une promesse rejetée :
 *
 *   - `{ genre: 'termine', activite }` — `r.success === true` : une action
 *     s'est TERMINÉE. Ce n'est PAS « envoyé » : « Copier » et « Enregistrer
 *     dans Fichiers » comptent aussi, et iOS ne dit ni le destinataire ni
 *     l'arrivée. Opus ne dira jamais « envoyé » ni « reçu » ;
 *   - `{ genre: 'ferme', activite }` — `r.success === false` (avec ou sans
 *     `dismissedAction`) : la feuille fermée sans rien choisir (`activite`
 *     vide), ou une application ouverte puis abandonnée (son identifiant) ;
 *   - `{ genre: 'erreur', erreur }` — une promesse rejetée (`erreur` : ce
 *     qu'elle a rejeté, brut), ou une valeur que le paquet ne rend jamais
 *     (rien, ou un `success` qui n'est pas un booléen ; `erreur` vaut alors
 *     `null`).
 *
 * `activite` est l'IDENTIFIANT iOS de l'action (`com.apple.UIKit.activity.
 * Mail`…), que le paquet range dans `r.message` (`RNShare.mm` :
 * `@"message": activityType`) — la SEULE lecture d'un `.message` de ce
 * fichier. Il ne s'affiche JAMAIS dans l'application : il servait à la
 * ligne de résultat de la sonde d'Opus Dev (2c-4a, retirée avec 2c-4b), qui
 * le recopiait pour distinguer un Mail abandonné d'une feuille fermée
 * (question 5 de l'essai).
 *
 * IL N'Y A PAS de branche « User did not share » (CTL-6) : ce rejet n'arrive
 * qu'avec `failOnCancel` vrai, et `optionsDuPartage` le tient faux. S'il
 * arrivait quand même, ce serait une ERREUR, pas une feuille fermée.
 */
export function issueDuPartage(r, erreur) {
  if (arguments.length > 1) return Object.freeze({ genre: 'erreur', erreur });
  if (!r || typeof r !== 'object' || typeof r.success !== 'boolean') {
    return Object.freeze({ genre: 'erreur', erreur: null });
  }
  const identifiant = r.message;
  const activite = typeof identifiant === 'string' ? identifiant : '';
  return Object.freeze({ genre: r.success ? 'termine' : 'ferme', activite });
}

/* ================================================================== */
/*  2c-4b — LES PIÈCES, LES NOMS, LES ÉCHECS, LE VOLET, LE MESSAGE      */
/* ================================================================== */

/* Une empreinte MD5, telle qu'un eTag du stockage la porte une fois ses
   guillemets retirés et mis en minuscules (MESURÉ par la forme le 22/12 :
   96 objets, tous de la forme `"<32 hexa>"`). */
const FORME_D_UN_MD5 = /^[0-9a-f]{32}$/;

/** L'empreinte d'un eTag : sans guillemets, en minuscules, si c'est un MD5 ;
 *  sinon `null` — un eTag à tiret (un envoi en plusieurs morceaux) n'est pas
 *  un MD5, et la comparaison se fait alors sur la taille seule, avec l'avis
 *  `avisEmpreinte` (T11). */
export function empreinteDeLEtag(etag) {
  if (typeof etag !== 'string') return null;
  const e = etag.trim().replace(/^"+|"+$/g, '').toLowerCase();
  return FORME_D_UN_MD5.test(e) ? e : null;
}

/* Une taille lisible : un entier sûr d'au moins 1 (un nombre, ou une chaîne
   de chiffres comme PostgREST rend parfois un `bigint`) ; sinon `null`. */
function octetsLisibles(x) {
  const n = typeof x === 'string' && /^[0-9]+$/.test(x) ? Number(x) : x;
  return Number.isSafeInteger(n) && n >= 1 ? n : null;
}

/* Un segment de chemin : une chaîne non vide, sans barre oblique, ni « . »
   ni « .. ». */
const estUnSegment = (x) => typeof x === 'string' && x !== '' && !x.includes('/') && x !== '.' && x !== '..';

/* « AAAA-MM-JJ » → « JJ/MM/AAAA » ; une date seule, sans horloge. */
function jourFrancais(jour) {
  const m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(String(jour || ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : null;
}

/* Le nom d'une pièce DANS une phrase (le message, le refus d'une pièce
   différente) : une attestation décennale, un justificatif de label de
   l'entreprise (son intitulé), celui d'un sous-traitant (sa raison
   sociale) — tels que le BLOC les nomme, jamais un chemin ni un SIRET. */
function nomDeLaPiece(f) {
  if (f.genre === 'decennale') return texte('pieceDecennale');
  if (f.genre === 'signe') return texte('pieceSigne', f.libelle || '—');
  return texte('pieceSousTraitant', deDevant(f.libelle || '—'));
}

/**
 * LES PIÈCES À DONNER (cahier v3 §4.1.2) — ce que l'envoi prépare, lu dans
 * le BLOC FIGÉ relu à chaque préparation, sans exception (T7 : jamais
 * « Mon entreprise »). `bloc` : la ligne de `devis_figes` augmentée des
 * colonnes du numéro (`relireLeBloc`, `api.js`) — `devis_id`, `pro_id`,
 * `numero`, `instantane`, `statut_document`, `document_chemin`,
 * `document_octets`, `document_etag`.
 *
 * Rend `{ ok: true, fichiers, sansFichier }`, ou `{ ok: false, raison:
 * 'illisible' }` :
 *   - `fichiers`, dans l'ORDRE de la page : le devis (au chemin
 *     `<pro_id>/<devis_id>.pdf`, le seul que la fiche reconnaît comme rangé,
 *     sa taille et son empreinte attendues lues dans le bloc), puis chaque
 *     attestation décennale (T9 : deux valables, les deux), chaque
 *     justificatif de label de l'entreprise, chaque justificatif de
 *     sous-traitant — tels que `piecesCiteesParLaPage` les rend, la MÊME
 *     décision que la page (T8) ;
 *   - `sansFichier` : un sous-traitant dont la page dit « son justificatif à
 *     annexer » sans qu'aucun fichier ne lui soit rattaché — une MANQUANTE
 *     (T29), jamais un fichier ;
 *   - chaque entrée porte `ordre`, sa place dans la page, qui range les
 *     fichiers et les manquantes ensemble.
 * ILLISIBLE : un bloc sans numéro valide (`FORME_DU_NUMERO_VALIDE`), sans le
 * chemin du document attendu, sans taille de document, sans jour lisible,
 * un instantané que `piecesCiteesParLaPage` refuse (elle LÈVE : attrapé ici),
 * ou un chemin de pièce hors du dossier de l'entreprise (`^<pro_id>/[^/]+$`,
 * un seul niveau — la contrainte des trois tables l'impose à l'écriture ;
 * CTL-1). Gelé.
 */
export function piecesADonner(bloc) {
  const illisible = Object.freeze({ ok: false, raison: 'illisible' });
  const b = bloc && typeof bloc === 'object' ? bloc : null;
  if (!b) return illisible;
  const entreprise = b.pro_id;
  if (!estUnSegment(entreprise) || !estUnSegment(b.devis_id)) return illisible;
  if (typeof b.numero !== 'string' || !FORME_DU_NUMERO_VALIDE.test(b.numero)) return illisible;
  const cheminDuDevis = `${entreprise}/${b.devis_id}.pdf`;
  if (b.document_chemin !== cheminDuDevis) return illisible;
  const octetsDuDevis = octetsLisibles(b.document_octets);
  if (octetsDuDevis === null) return illisible;
  const i = b.instantane;
  if (!i || typeof i !== 'object' || !jourFrancais(i.jour)) return illisible;
  let pieces;
  try {
    pieces = piecesCiteesParLaPage(i);
  } catch (e) {
    return illisible;
  }
  const prefixe = `${entreprise}/`;
  const dansLeDossier = (chemin) => typeof chemin === 'string' && chemin.startsWith(prefixe)
    && estUnSegment(chemin.slice(prefixe.length));

  let ordre = 0;
  const fichiers = [Object.freeze({
    genre: 'devis', espace: 'devis', chemin: cheminDuDevis, libelle: b.numero, ordre: ordre++,
    octetsAttendus: octetsDuDevis, empreinteAttendue: empreinteDeLEtag(b.document_etag),
  })];
  const sansFichier = [];
  for (const [rang, d] of pieces.decennale.entries()) {
    if (!dansLeDossier(d.chemin)) return illisible;
    fichiers.push(Object.freeze({ genre: 'decennale', espace: 'documents', chemin: d.chemin, libelle: null, ordre: ordre++, rang: rang + 1, fin: d.fin }));
  }
  for (const [rang, s] of pieces.signes.entries()) {
    if (!dansLeDossier(s.chemin)) return illisible;
    fichiers.push(Object.freeze({ genre: 'signe', espace: 'documents', chemin: s.chemin, libelle: s.intitule, ordre: ordre++, rang: rang + 1 }));
  }
  for (const [rang, s] of pieces.sousTraitants.entries()) {
    if (s.chemin === null) {
      sansFichier.push(Object.freeze({ genre: 'sous_traitant', libelle: s.raisonSociale, ordre: ordre++ }));
      continue;
    }
    if (!dansLeDossier(s.chemin)) return illisible;
    fichiers.push(Object.freeze({ genre: 'sous_traitant', espace: 'documents', chemin: s.chemin, libelle: s.raisonSociale, ordre: ordre++, rang: rang + 1 }));
  }
  return Object.freeze({ ok: true, fichiers: Object.freeze(fichiers), sansFichier: Object.freeze(sansFichier) });
}

/* LA LISTE FERMÉE DES TYPES TRANSMIS (T10) : le type relu par la liste du
   stockage, son extension (jamais celle du chemin quand le type est connu),
   son format pour le volet, et l'avis qu'il appelle. Q7 = A : une photo part
   telle qu'elle est rangée, avec le rappel `avisImage` ; un format moins
   courant, avec `avisFormatImage`. */
const TYPES_TRANSMIS = Object.freeze([
  Object.freeze({ type: 'application/pdf', extension: 'pdf', format: 'PDF', image: false, formatRare: false, extensions: Object.freeze(['pdf']) }),
  Object.freeze({ type: 'image/jpeg', extension: 'jpg', format: 'JPEG', image: true, formatRare: false, extensions: Object.freeze(['jpg', 'jpeg']) }),
  Object.freeze({ type: 'image/png', extension: 'png', format: 'PNG', image: true, formatRare: false, extensions: Object.freeze(['png']) }),
  Object.freeze({ type: 'image/heic', extension: 'heic', format: 'HEIC', image: true, formatRare: true, extensions: Object.freeze(['heic']) }),
  Object.freeze({ type: 'image/webp', extension: 'webp', format: 'WebP', image: true, formatRare: true, extensions: Object.freeze(['webp']) }),
  Object.freeze({ type: 'image/gif', extension: 'gif', format: 'GIF', image: true, formatRare: true, extensions: Object.freeze(['gif']) }),
  Object.freeze({ type: 'image/tiff', extension: 'tif', format: 'TIFF', image: true, formatRare: true, extensions: Object.freeze(['tif', 'tiff']) }),
]);

/**
 * LE TYPE D'UNE PIÈCE, DANS LA LISTE FERMÉE DE T10 — `type` : celui que la
 * liste du stockage a relu (ses paramètres retirés, « ; charset=… ») ;
 * `chemin` : le chemin rangé. Le type relu décide ; il manque, ou vaut
 * `application/octet-stream` : l'extension du chemin, contre la MÊME liste.
 * Rend `{ type, extension, format, image, formatRare, libelle }` (gelé), ou
 * `null` — hors liste (un SVG, un BMP…), sans type ni extension connus : la
 * pièce n'est ni signée, ni téléchargée, ni donnée ; elle devient une
 * manquante, raison `type` (T29). JAMAIS le `jpg` par défaut de
 * `typeDeFichier` (CTL-16) : un PDF rangé sans extension partirait
 * illisible.
 */
export function typeTransmis({ type, chemin } = {}) {
  const relu = typeof type === 'string' ? type.split(';')[0].trim().toLowerCase() : '';
  let t = null;
  if (relu && relu !== 'application/octet-stream') {
    t = TYPES_TRANSMIS.find((x) => x.type === relu) || null;
  } else {
    const nom = String(chemin || '').split('/').pop();
    const point = nom.lastIndexOf('.');
    const ext = point > 0 ? nom.slice(point + 1).toLowerCase() : '';
    t = ext ? TYPES_TRANSMIS.find((x) => x.extensions.includes(ext)) || null : null;
  }
  if (!t) return null;
  return Object.freeze({
    type: t.type, extension: t.extension, format: t.format, image: t.image, formatRare: t.formatRare,
    libelle: t.image ? texte('typeImage', t.format) : texte('typePdf'),
  });
}

/* Les extensions qu'un nom peut porter : celles des types transmis. */
const EXTENSIONS_DES_NOMS = Object.freeze(TYPES_TRANSMIS.map((t) => t.extension));

/**
 * LE NOM D'UN FICHIER PRÉPARÉ (T10) — en ASCII imprimable, jamais un chemin,
 * jamais un identifiant, jamais le nom du client ; il porte le numéro du
 * devis :
 *   - le devis : « Devis DEV-2026-0002.pdf » ; le BLOC dit `essai` :
 *     « Devis DEV-2026-0002 (essai).pdf » (garantie 16 : le bloc, jamais
 *     `STATUT` d'aujourd'hui) ;
 *   - une attestation décennale : « Devis DEV-2026-0002 - Attestation
 *     decennale.<ext> » ; plusieurs : « … decennale 1.<ext> », « … 2 » ;
 *   - un justificatif de label : « Devis DEV-2026-0002 - Justificatif label
 *     1.<ext> », dans l'ordre de la page ;
 *   - un sous-traitant : « … - Justificatif label sous-traitant 1.<ext> ».
 * « decennale » sans accent, exprès : un nom accentué n'ouvre pas la feuille
 * (MESURÉ le 22/12, la sonde). Rend le nom, ou `null` (un numéro qui n'a pas
 * la forme d'un numéro validé, un genre, un rang ou une extension
 * inconnus) — le nom rendu passe TOUJOURS `estUnNomDeFichierPrepare`, qui
 * refuse tout caractère hors de l'ASCII imprimable : la règle qui fabrique
 * les noms ne peut pas en rendre un autre.
 */
export function nomDuFichier({ numero, genre, rang, plusieurs, extension, essai } = {}) {
  if (typeof numero !== 'string' || !FORME_DU_NUMERO_VALIDE.test(numero)) return null;
  if (!EXTENSIONS_DES_NOMS.includes(extension)) return null;
  const rangLisible = Number.isSafeInteger(rang) && rang >= 1;
  let nom = null;
  if (genre === 'devis') {
    if (extension !== 'pdf') return null;
    nom = `Devis ${numero}${essai === true ? ' (essai)' : ''}.pdf`;
  } else if (genre === 'decennale') {
    if (plusieurs === true && !rangLisible) return null;
    nom = `Devis ${numero} - Attestation decennale${plusieurs === true ? ` ${rang}` : ''}.${extension}`;
  } else if (genre === 'signe') {
    if (!rangLisible) return null;
    nom = `Devis ${numero} - Justificatif label ${rang}.${extension}`;
  } else if (genre === 'sous_traitant') {
    if (!rangLisible) return null;
    nom = `Devis ${numero} - Justificatif label sous-traitant ${rang}.${extension}`;
  }
  return nom !== null && estUnNomDeFichierPrepare(nom) ? nom : null;
}

/**
 * LES NOMS DE TOUS LES FICHIERS D'UN ENVOI — `entrees` : `[{ genre,
 * extension }]`, le devis d'abord puis les pièces TROUVÉES, dans l'ordre de
 * la page. Le rang est la place d'une pièce parmi celles de SON genre ;
 * « plusieurs » attestations décennales sont numérotées. L'UNICITÉ se juge
 * sur la liste ENTIÈRE, sans tenir compte des majuscules (deux noms égaux
 * feraient rejeter Expo, `DestinationAlreadyExists`, CTL-15) : un nom en
 * double, ou un nom impossible, rend `{ ok: false }` — jamais un
 * téléchargement. Sinon `{ ok: true, noms }`.
 */
export function nomsDesFichiers({ numero, essai, entrees } = {}) {
  if (!Array.isArray(entrees) || entrees.length === 0) return Object.freeze({ ok: false });
  const decennales = entrees.filter((x) => x && x.genre === 'decennale').length;
  const compteurs = {};
  const noms = [];
  for (const x of entrees) {
    if (!x || typeof x !== 'object') return Object.freeze({ ok: false });
    compteurs[x.genre] = (compteurs[x.genre] || 0) + 1;
    const nom = nomDuFichier({ numero, genre: x.genre, rang: compteurs[x.genre], plusieurs: decennales > 1, extension: x.extension, essai });
    if (nom === null) return Object.freeze({ ok: false });
    noms.push(nom);
  }
  if (new Set(noms.map((n) => n.toLowerCase())).size !== noms.length) return Object.freeze({ ok: false });
  return Object.freeze({ ok: true, noms: Object.freeze(noms) });
}

/**
 * L'ALERTE D'UNE ATTESTATION DÉCENNALE QUI A PRIS FIN (Q4 = B, T30) —
 * `fichiers` : les fichiers PRÉPARÉS (jamais les pièces du bloc : une
 * attestation finie ET introuvable n'est qu'une manquante — dire qu'Opus l'a
 * préparée serait faux) ; `jour` : « AAAA-MM-JJ », le jour de Paris (un
 * OUTIL de la préparation). Une attestation a pris fin quand sa date de fin
 * FIGÉE est AVANT le jour (`fin < jour`) — une fin égale au jour n'est pas
 * passée, la règle du rang 11 et d'`etatDeLAttestation`.
 *
 *   aucune décennale préparée, ou aucune finie → `null` ;
 *   une seule, finie → `{ cle: 'avisDecennaleFinie', date: <sa fin>, quandMeme: true }` ;
 *   plusieurs, toutes finies → `{ cle: 'avisDecennalesFinies', date: <la plus tardive>, quandMeme: true }` ;
 *   plusieurs, certaines finies → `{ cle: 'avisDecennalesEnPartieFinies', date: null, quandMeme: false }`.
 *
 * L'alerte ne BLOQUE rien, et rien ne remplace l'attestation. Un jour
 * illisible : `null` (une horloge fausse ne bloque rien non plus). Ne lit que
 * ses deux arguments.
 */
export function alerteDecennale(fichiers, jour) {
  if (!Array.isArray(fichiers) || typeof jour !== 'string' || !jourFrancais(jour)) return null;
  const decennales = fichiers.filter((f) => f && f.genre === 'decennale' && typeof f.fin === 'string' && jourFrancais(f.fin));
  const finies = decennales.filter((f) => f.fin < jour);
  if (finies.length === 0) return null;
  if (decennales.length === 1) return Object.freeze({ cle: 'avisDecennaleFinie', date: finies[0].fin, quandMeme: true });
  if (finies.length === decennales.length) {
    const date = finies.map((f) => f.fin).sort().pop();
    return Object.freeze({ cle: 'avisDecennalesFinies', date, quandMeme: true });
  }
  return Object.freeze({ cle: 'avisDecennalesEnPartieFinies', date: null, quandMeme: false });
}

/* Les raisons d'un arrêt : l'abandon de la fiche (« ‹ Devis », le
   démontage), le délai d'un téléchargement, Opus passé en arrière-plan. */
const RAISONS_D_ARRET = Object.freeze(['abandon', 'delai', 'arriere_plan']);

/**
 * CLASSER UN ÉCHEC (T20, écrite une fois) — `e` : l'erreur BRUTE ; `etape` :
 * `liste`, `signature`, `relecture` (des appels `fetch` de supabase-js) ou
 * `telechargement` (`File.downloadFileAsync`) ; `raisonConnue` : la raison
 * d'un arrêt quand `telecharger` la connaît (le contrôleur de React Native ne
 * la transmet pas toujours). Les règles, DANS CET ORDRE :
 *
 *   liste, signature, relecture + `estUnProblemeDeReseau` → `reseau` (la forme
 *     `fetch failed:` d'Expo ; le délai d'Opus, `avecDelai`, compte aussi) ;
 *   signature + `objetIntrouvable` → `absent` ;
 *   un arrêt (`AbortError`, ou une raison connue) → `annule`, avec sa raison ;
 *   téléchargement + « already exists » / `ERR_DESTINATION_ALREADY_EXISTS` →
 *     `inattendu` (deux noms égaux : une faute d'Opus) ;
 *   téléchargement + « response has status 4xx » → `refuse` ;
 *   tout autre rejet d'un téléchargement → `telechargement` — son message est
 *     TRADUIT par iOS (MESURÉ sur l'iPhone le 22/12 : « Unable to download a
 *     file: La connexion Internet semble interrompue. »), illisible par
 *     règle : JAMAIS `reseau`, JAMAIS `absent` (G1, M1) ; la chaîne relit
 *     alors la LISTE ;
 *   tout le reste → `inattendu`.
 *
 * Elle LIT le message pour classer, et ne le rend jamais : c'est la seule
 * lecture d'un message d'erreur de ce fichier (CTL-5). Rend `{ classe,
 * raison? }`, gelé.
 */
export function classerUnEchec(e, etape, raisonConnue = null) {
  const message = String((e && e.message) || '').toLowerCase();
  const nom = e && typeof e.name === 'string' ? e.name : '';
  const code = e && typeof e.code === 'string' ? e.code : '';
  if (['liste', 'signature', 'relecture'].includes(etape) && estUnProblemeDeReseau(e)) return Object.freeze({ classe: 'reseau' });
  if (etape === 'signature' && objetIntrouvable(e)) return Object.freeze({ classe: 'absent' });
  if (nom === 'AbortError' || RAISONS_D_ARRET.includes(raisonConnue)) {
    let raison = 'abandon';
    if (RAISONS_D_ARRET.includes(raisonConnue)) raison = raisonConnue;
    else if (RAISONS_D_ARRET.includes(message)) raison = message;
    return Object.freeze({ classe: 'annule', raison });
  }
  if (etape === 'telechargement') {
    if (code === 'ERR_DESTINATION_ALREADY_EXISTS' || message.includes('already exists')) return Object.freeze({ classe: 'inattendu' });
    const statut = /response has status (4[0-9][0-9])/.exec(message);
    if (statut) return Object.freeze({ classe: 'refuse', statut: Number(statut[1]) });
    return Object.freeze({ classe: 'telechargement' });
  }
  return Object.freeze({ classe: 'inattendu' });
}

/**
 * LA RAISON D'UNE ADRESSE SIGNÉE REFUSÉE (T20) — `adresseDuDocument` et
 * `adresseDUnePiece` (`api.js`) la rendent avec leur échec : `absent` (le
 * stockage dit « ce fichier n'existe pas »), `reseau` (la forme réseau d'Expo,
 * ou le délai d'Opus), `autre` pour tout le reste — `classerUnEchec`, à
 * l'étape « signature ».
 */
export function raisonDUneSignature(e) {
  const c = classerUnEchec(e, 'signature').classe;
  return c === 'absent' || c === 'reseau' ? c : 'autre';
}

/**
 * L'OBJET D'UNE PIÈCE, LU DANS LA LISTE DE SON DOSSIER (`lireUnePiece`,
 * `api.js`, T20) — la règle d'`objetDuDocumentListe` (`devis.js`), avec le
 * TYPE en plus : seul l'objet dont le nom vaut EXACTEMENT `nom` compte (la
 * recherche du stockage est une sous-chaîne), et sa taille, son eTag et son
 * type se lisent dans `metadata` (`size`, `eTag`, `mimetype`). Rend `{ ok:
 * true, objet: { octets, etag, type } | null }`, ou `{ ok: false }` quand la
 * liste n'en est pas une.
 */
export function objetDUnePieceListee(liste, nom) {
  if (!Array.isArray(liste)) return { ok: false };
  const o = liste.find((x) => x && x.name === nom) || null;
  if (!o) return { ok: true, objet: null };
  const m = o.metadata && typeof o.metadata === 'object' ? o.metadata : {};
  return { ok: true, objet: { octets: m.size ?? null, etag: m.eTag ?? null, type: m.mimetype ?? null } };
}

/** LE DÉLAI D'UN TÉLÉCHARGEMENT (T21) : 30 s, plus une seconde par
 *  100 000 octets de la taille relue ; une taille inconnue : 30 s. (À
 *  remesurer sur l'iPhone.) */
export function delaiPour(octets) {
  const n = octetsLisibles(octets);
  return n === null ? 30000 : 30000 + Math.ceil(n / 100000) * 1000;
}

/* Un poids pour l'avancement : « 0 ko » au départ (`poidsLisible(0)` rend
   un texte vide). */
const poidsDeLAvancement = (x) => (Number.isFinite(x) && x > 0 ? poidsLisible(x) : '0 ko');

/** L'AVANCEMENT DE LA PRÉPARATION (T21) : « Fichier 2 sur 3 — 3,1 Mo sur
 *  7,8 Mo » ; la taille attendue inconnue : « Fichier 2 sur 3 ». */
export function avancementLisible(n, total, ecrits, attendus) {
  if (Number.isFinite(attendus) && attendus > 0) return texte('avancement', n, total, poidsDeLAvancement(ecrits), poidsLisible(attendus));
  return texte('avancementSansTaille', n, total);
}

/* Les fichiers des préparations au-delà de 20 Mo (`avisPoids`) : par
   e-mail, l'application peut les remplacer par un lien (Mail Drop). */
const SEUIL_DU_POIDS = 20971520;

/**
 * LES AVIS DES FICHIERS PRÉPARÉS — aucun ne bloque, aucun ne change le
 * bouton (T10, T11) : `avisImage` une fois s'il y a une image ;
 * `avisFormatImage` pour chaque image d'un format moins courant (son nom de
 * fichier, son format) ; `avisPoids` au-delà de 20 Mo ; `avisEmpreinte` pour
 * chaque fichier dont seule la taille a pu être comparée (son nom). Rend
 * `[{ cle, valeurs }]`, gelé.
 */
export function avisDesFichiers(fichiers, poidsTotal) {
  const f = Array.isArray(fichiers) ? fichiers : [];
  const avis = [];
  if (f.some((x) => x && x.image === true)) avis.push(Object.freeze({ cle: 'avisImage', valeurs: Object.freeze([]) }));
  for (const x of f) {
    if (x && x.image === true && x.formatRare === true) avis.push(Object.freeze({ cle: 'avisFormatImage', valeurs: Object.freeze([x.nom, x.format]) }));
  }
  if (Number.isFinite(poidsTotal) && poidsTotal > SEUIL_DU_POIDS) {
    avis.push(Object.freeze({ cle: 'avisPoids', valeurs: Object.freeze([poidsLisible(poidsTotal)]) }));
  }
  for (const x of f) {
    if (x && x.empreinteComparee === false) avis.push(Object.freeze({ cle: 'avisEmpreinte', valeurs: Object.freeze([x.nom]) }));
  }
  return Object.freeze(avis);
}

/**
 * LE NOM DE L'ENTREPRISE DANS LE MESSAGE (§4.5.5) — le nom que l'en-tête du
 * devis IMPRIME (la première ligne d'`enteteImprimeDetaille`, la règle de
 * `nomImprimeDeLEntete`, comme la page) : rien quand la page n'imprime pas de
 * nom (une ligne « à compléter »). Pour une société, cette ligne porte aussi
 * sa forme et son capital (« ESSAIS — SARL au capital de 1 000,00 € ») : le
 * message n'en garde que la DÉNOMINATION, par laquelle la ligne commence —
 * sans quoi un montant en euros entrerait dans un message qui ne doit en
 * porter aucun (garantie 21). Écart au cahier, qui disait « la première
 * ligne », fait à la construction (22/12) et dit dans la passation. Pour un
 * entrepreneur individuel, la ligne est son nom suivi de « EI », telle
 * quelle. Ne lève jamais.
 */
function nomDeLEntreprise(i) {
  let nom = null;
  try {
    nom = nomImprimeDeLEntete(enteteImprimeDetaille({
      entreprise: i.entreprise, emetteur: i.emetteur, assurances: i.assurances, tarifs: i.tarifs, preuveTva: i.preuve_tva,
    }));
  } catch (e) {
    return null;
  }
  if (typeof nom !== 'string' || !nom.trim()) return null;
  const denomination = i.entreprise && typeof i.entreprise.denomination === 'string' ? i.entreprise.denomination.trim() : '';
  return denomination && nom.startsWith(denomination) ? denomination : nom.trim();
}

/* Une liste dans une phrase : « a », « a et b », « a, b et c ». */
function enumeration(liste) {
  const l = liste.filter(Boolean);
  if (l.length <= 1) return l.join('');
  return `${l.slice(0, -1).join(', ')} et ${l[l.length - 1]}`;
}

/* Le saut de ligne du message, par son code : aucune séquence d'échappement
   dans ce fichier. */
const SAUT = String.fromCharCode(10);

/**
 * LE MESSAGE D'ACCOMPAGNEMENT (Q5 = A, §4.5.5) — `numero` ; `jour` :
 * « AAAA-MM-JJ », le jour de la validation (l'instantané) ; `entreprise` :
 * le nom que l'en-tête imprime (`nomImprimeDeLEntete`), ou `null` ;
 * `fichiers` : les fichiers PRÉPARÉS, et eux seuls — une manquante n'y est
 * JAMAIS nommée, et le message ne dit pas qu'elle manque (T29, garantie
 * 28) ; `essai` : le BLOC dit `essai`.
 *
 * Rend `{ objet, message }` : l'objet « Devis DEV-… — <entreprise> » (sans
 * nom : « Devis DEV-… ») ; le corps, des lignes séparées par une ligne vide —
 * la ligne d'essai en tête s'il y a lieu, « Bonjour, », la phrase du devis
 * et des pièces préparées en toutes lettres, puis le nom de l'entreprise.
 * Aucune phrase de droit, aucun prix, aucun délai, aucune adresse `http`
 * (garantie 21). L'artisan le change dans l'application qu'il choisit.
 */
export function messageDAccompagnement({ numero, jour, entreprise, fichiers, essai } = {}) {
  const nom = typeof entreprise === 'string' && entreprise.trim() ? entreprise.trim() : null;
  const objet = nom ? texte('objetMessage', numero, nom) : texte('objetMessageSansEntreprise', numero);
  const pieces = (Array.isArray(fichiers) ? fichiers : []).filter((f) => f && f.genre !== 'devis');
  const decennales = pieces.filter((f) => f.genre === 'decennale').length;
  const noms = [];
  if (decennales === 1) noms.push(texte('pieceDecennale'));
  if (decennales > 1) noms.push(texte('piecesDecennales'));
  for (const f of pieces) if (f.genre === 'signe' || f.genre === 'sous_traitant') noms.push(nomDeLaPiece(f));
  const date = jourFrancais(jour) || '';
  const lignes = [
    essai === true ? texte('messageEssai') : null,
    texte('messageBonjour'),
    noms.length ? texte('messageAvecPieces', numero, date, enumeration(noms)) : texte('messageSansPiece', numero, date),
    nom,
  ].filter(Boolean);
  return Object.freeze({ objet, message: lignes.join(`${SAUT}${SAUT}`) });
}

/* ================================================================== */
/*  LE VOLET « ENVOYER À VOTRE CLIENT » : SA MACHINE D'ÉTATS (T22), ET  */
/*  CE QU'IL AFFICHE (`contenuDuVolet`)                                 */
/* ================================================================== */

/* Les refus qu'un résultat de préparation peut nommer : ceux de l'envoi,
   et le geste en cours (repris de la validation). */
const estUnRefusConnu = (cle) => (typeof cle === 'string' && cle in TEXTES_DE_L_ENVOI) || TEXTES_DE_LA_FICHE_REPRIS.includes(cle);

/* La phrase d'un refus : le texte de sa clé ; le refus d'une pièce
   différente nomme CETTE pièce (`valeur`). Une clé inconnue :
   `refusInattendu` — jamais un texte venu d'ailleurs. */
function phraseDuRefus(refus) {
  const r = refus && typeof refus === 'object' ? refus : {};
  if (TEXTES_DE_LA_FICHE_REPRIS.includes(r.cle)) return TEXTES_DE_LA_VALIDATION[r.cle];
  if (r.cle === 'refusPieceDifferente') return texte('refusPieceDifferente', typeof r.valeur === 'string' ? r.valeur : '—');
  if (typeof r.cle === 'string' && r.cle in TEXTES_DE_L_ENVOI && /^(refus|documentAbsentEnvoi|fichiersAbsents|surIphone|demonstration|moduleAbsent|essaiAilleurs)/.test(r.cle)) {
    return texte(r.cle);
  }
  return texte('refusInattendu');
}

/* « Réessayez » dans un texte ⇔ le bouton « Réessayer » (T27), le mot
   exact, avec ou sans majuscule. */
const ditReessayez = (t) => t.includes('Réessayez') || t.includes('réessayez');

/* La ligne d'une manquante : la pièce, puis SA raison. */
const RAISONS_DES_MANQUANTES = Object.freeze({ introuvable: 'raisonIntrouvable', sans_fichier: 'raisonSansFichier', type: 'raisonType' });
function ligneDeManquante(m) {
  const raison = texte(RAISONS_DES_MANQUANTES[m.raison] || 'raisonIntrouvable');
  if (m.genre === 'decennale') return texte('manqueDecennale', raison);
  if (m.genre === 'signe') return texte('manqueSigne', m.libelle || '—', raison);
  return texte('manqueSousTraitant', deDevant(m.libelle || '—'), raison);
}

/* La ligne d'un fichier préparé, dans la liste du volet. */
function ligneDuFichier(f, numero) {
  const poids = poidsLisible(f.octets);
  if (f.genre === 'devis') return texte('ligneDevis', numero, poids);
  if (f.genre === 'decennale') return texte('ligneDecennale', f.libelleType, poids);
  if (f.genre === 'signe') return texte('ligneSigne', f.libelle || '—', f.libelleType, poids);
  return texte('ligneSousTraitant', deDevant(f.libelle || '—'), f.libelleType, poids);
}

/* Le texte d'un avis. */
const phraseDeLAvis = (a) => texte(a.cle, ...(Array.isArray(a.valeurs) ? a.valeurs : []));

/* Les alertes d'une préparation prête, DANS L'ORDRE de T31 : les
   manquantes (leur nombre, une ligne chacune, hors essai la phrase du coût
   de chaque genre présent, UNE fois, puis la suite), ensuite l'alerte de la
   décennale. */
function alertesDuPret(r) {
  const essai = !!(r.devis && r.devis.essai);
  const m = Array.isArray(r.manquantes) ? r.manquantes : [];
  const alertes = [];
  if (m.length === 1) alertes.push(texte('manquanteUne'));
  if (m.length > 1) alertes.push(texte('manquantesPlusieurs', m.length));
  for (const x of m) alertes.push(ligneDeManquante(x));
  if (m.length && !essai) {
    if (m.some((x) => x.genre === 'decennale')) alertes.push(texte('coutDecennaleManquante'));
    if (m.some((x) => x.genre === 'signe' || x.genre === 'sous_traitant')) alertes.push(texte('coutLabelManquant'));
  }
  if (m.length) alertes.push(texte('suiteManquantes'));
  const a = r.alerte;
  if (a && a.cle === 'avisDecennaleFinie') alertes.push(texte('avisDecennaleFinie', jourFrancais(a.date) || '—'));
  if (a && a.cle === 'avisDecennalesFinies') alertes.push(texte('avisDecennalesFinies', jourFrancais(a.date) || '—'));
  if (a && a.cle === 'avisDecennalesEnPartieFinies') alertes.push(texte('avisDecennalesEnPartieFinies'));
  return alertes;
}

/* Le bouton de la feuille dit ce que le volet signale (T31, garantie 30) :
   « … quand même » si et seulement si une pièce manque, ou si l'alerte de
   la décennale le demande (toutes les attestations préparées ont pris fin). */
const ouvrirQuandMeme = (r) => (Array.isArray(r.manquantes) && r.manquantes.length > 0) || !!(r.alerte && r.alerte.quandMeme === true);

/**
 * CE QUE LE VOLET AFFICHE (cahier v3 §4.1.2, §4.5.2) — `etat` : l'état de la
 * machine (`voletApres`). Rend, gelé :
 *   - `blocs` : `[{ genre, texte }]` DANS L'ORDRE où le volet les montre
 *     (`titre`, `sousTitre`, `alerte`, `phrase`, `avancement`, `listeTitre`,
 *     `ligne`, `avis`) — en `pret`, les ALERTES viennent juste après le
 *     sous-titre, avant le corps et la liste (T31) ;
 *   - `boutons` : ceux du PIED, `[{ cle, texte, evenement, principal }]` —
 *     l'événement à envoyer à `voletApres` quand on le touche ;
 *   - `annonce` : la phrase que VoiceOver dit en arrivant (en `pret`, la
 *     PREMIÈRE alerte s'il y en a une, sinon le titre ; aucune en `feuille`,
 *     E12) ;
 *   - `roue` : vrai pendant la préparation.
 * Chaque texte vient de `TEXTES_DE_L_ENVOI` (ou de `TEXTES_DE_LA_VALIDATION`
 * pour le geste en cours), rempli par `remplirTexte` avec des valeurs du
 * BLOC ou de la mesure — jamais d'une erreur (CTL-5). Le bloc dit `essai` :
 * `titreEssai` et `essai`, et ni `accord`, ni `neuf`, ni
 * `labelAvantSignature`, ni les phrases du coût (E10, garantie 17) ; sinon
 * `accord` toujours (T24), `neuf` pour un bâtiment neuf confirmé, et
 * `labelAvantSignature` quand la page porte un justificatif de label, qu'aucun
 * ne manque, et que le client ne commande pas « pour son entreprise » (T25).
 */
export function contenuDuVolet(etat) {
  const e = etat && typeof etat === 'object' ? etat : VOLET_AU_REPOS;
  const blocs = [];
  const boutons = [];
  let annonce = null;
  let roue = false;
  const ajouter = (genre, t) => blocs.push(Object.freeze({ genre, texte: t }));
  const bouton = (cle, evenement, principal) => boutons.push(Object.freeze({ cle, texte: texte(cle), evenement, principal }));

  if (e.etape === 'preparation') {
    roue = true;
    ajouter('phrase', texte('preparation'));
    const a = e.avancement;
    if (a && typeof a === 'object') ajouter('avancement', avancementLisible(a.n, a.total, a.ecrits, a.attendus));
    annonce = texte('preparation');
  } else if (e.etape === 'pret' && e.pret && typeof e.pret === 'object') {
    const r = e.pret;
    const d = r.devis && typeof r.devis === 'object' ? r.devis : {};
    const titre = texte(d.essai ? 'titreEssai' : 'titre');
    ajouter('titre', titre);
    ajouter('sousTitre', d.client ? texte('sousTitre', d.numero, d.client) : texte('sousTitreSansClient', d.numero));
    const alertes = alertesDuPret(r);
    alertes.forEach((a) => ajouter('alerte', a));
    ajouter('phrase', texte('corps'));
    const m = Array.isArray(r.manquantes) ? r.manquantes : [];
    if (d.essai) {
      ajouter('phrase', texte('essai'));
    } else {
      ajouter('phrase', texte('accord'));
      if (d.neuf === true) ajouter('phrase', texte('neuf'));
      const labelManque = m.some((x) => x.genre === 'signe' || x.genre === 'sous_traitant');
      if (d.labelsCites > 0 && !labelManque && d.pourQuiValable !== 'professionnel') ajouter('phrase', texte('labelAvantSignature'));
    }
    ajouter('listeTitre', texte('listeTitre'));
    for (const f of Array.isArray(r.fichiers) ? r.fichiers : []) ajouter('ligne', ligneDuFichier(f, d.numero));
    for (const a of Array.isArray(r.avis) ? r.avis : []) ajouter('avis', phraseDeLAvis(a));
    bouton(ouvrirQuandMeme(r) ? 'ouvrirQuandMeme' : 'ouvrir', 'ouvrir', true);
    bouton('annuler', 'retour', false);
    annonce = alertes.length ? alertes[0] : titre;
  } else if (e.etape === 'refus') {
    const phrase = phraseDuRefus(e.refus);
    ajouter('phrase', phrase);
    if (ditReessayez(phrase)) bouton('reessayer', 'reessayer', true);
    bouton('revenir', 'retour', false);
    annonce = phrase;
  } else if (e.etape === 'feuille') {
    ajouter('phrase', texte('feuilleDemandee'));
  } else if (e.etape === 'fini') {
    const issue = e.fini && e.fini.issue;
    let phrase = texte('erreurFeuille');
    if (issue === 'termine') phrase = texte('termine');
    if (issue === 'ferme') phrase = texte('ferme');
    ajouter('phrase', phrase);
    bouton('rouvrirFeuille', 'rouvrir', true);
    bouton('revenir', 'retour', false);
    annonce = phrase;
  }
  return Object.freeze({ etape: e.etape, blocs: Object.freeze(blocs), boutons: Object.freeze(boutons), annonce, roue });
}

/** LE VOLET AU REPOS : rien d'affiché, aucun verrou, aucune feuille. */
export const VOLET_AU_REPOS = Object.freeze({
  etape: 'repos', jeton: 0, verrouLocal: false, feuilleEnCours: false, avancement: null, pret: null, refus: null, fini: null,
});

const ETAPES_DU_VOLET = Object.freeze(['repos', 'preparation', 'pret', 'refus', 'feuille', 'fini']);

/**
 * LA MACHINE D'ÉTATS DU VOLET (T22) — `voletApres(etat, evenement)` rend
 * `{ etat, ordres }` : l'état suivant, et les ORDRES que la fiche exécute,
 * dans l'ordre, sans rien décider elle-même. Pure : elle ne lit ni horloge,
 * ni disque, ni réseau.
 *
 * LES ÉVÉNEMENTS :
 *   `{ type: 'envoyer', verrouLocalPris }` — l'appui sur « Envoyer à votre
 *     client » ; `verrouLocalPris` : un autre geste de la fiche tient son
 *     verrou (le bouton est alors désactivé : seul un double appui y arrive) ;
 *   `{ type: 'reessayer', verrouLocalPris }` — « Réessayer », après un refus ;
 *   `{ type: 'avancement', jeton, avancement }` — `{ n, total, ecrits, attendus }` ;
 *   `{ type: 'preparation_rendue', jeton, resultat }` — ce que rend
 *     `preparerLEnvoi` ;
 *   `{ type: 'ouvrir', generation }` / `{ type: 'rouvrir', generation }` —
 *     l'appui sur « Ouvrir la feuille de partage » (ou « … quand même »), ou
 *     sur « Rouvrir la feuille de partage » ; `generation` : la génération
 *     des fichiers (`generationDesFichiers`) LUE AU MOMENT DE L'APPUI — si une
 *     déconnexion l'a montée depuis la préparation, rien ne s'ouvre
 *     (garantie 12) ;
 *   `{ type: 'feuille_rendue', jeton, issue }` — ce que rend
 *     `ouvrirLaFeuille` ;
 *   `{ type: 'retour' }` — « ‹ Devis », « Annuler », « Revenir au devis » ;
 *   `{ type: 'arriere_plan' }` — Opus passe en arrière-plan (`AppState`) ;
 *   `{ type: 'demontage' }` — la fiche se démonte.
 *
 * LES ORDRES : `prendreVerrouLocal`, `rendreVerrouLocal` (le verrou de la
 * fiche, `verrou.current`) ; `effacerLesEchecs` (E21) ;
 * `lancerPreparation { jeton }` ; `abandonner` (le signal de la préparation
 * en cours : il arrête les téléchargements ET rend aussitôt le verrou du
 * devis, par l'écouteur que `preparerLEnvoi` pose sur lui — T4, garantie 13) ;
 * `effacerDossier { dossier }` ; `relireLaFiche` ; `prendreFeuille`,
 * `rendreFeuille` (`feuilleEnCours`) ; `ouvrirLaFeuille { jeton, argument }`
 * (`argument` : EXACTEMENT ce que reçoit `ouvrirLaFeuille`, `partage-devis.js`) ;
 * `annoncer { texte }` ; `vibrer { genre }` (`decision`, `avertissement`,
 * `echec`).
 *
 * CE QU'ELLE TIENT (`verifier-devis` la fait tourner sur TOUTES les suites
 * de deux à quatre événements) : jamais `feuille` sans un appui « Ouvrir »
 * ou « Rouvrir » juste avant ; jamais le verrou local tenu hors de la
 * préparation ; un résultat d'un AUTRE jeton ne change jamais l'état (une
 * préparation tardive qui a préparé un dossier le fait effacer) ; `fini` et
 * « ‹ Devis » depuis `pret` ou `fini` n'effacent rien (T13 : une extension
 * peut lire les fichiers après avoir rendu la main) ; le démontage
 * abandonne, rend tout, et efface les fichiers préparés.
 */
export function voletApres(etat, evenement) {
  const e = etat && typeof etat === 'object' && ETAPES_DU_VOLET.includes(etat.etape) ? etat : VOLET_AU_REPOS;
  const ev = evenement && typeof evenement === 'object' ? evenement : {};
  const resultat = (nouveau, ordres) => {
    const etatSuivant = nouveau === e ? e : Object.freeze({ ...e, ...nouveau });
    return Object.freeze({ etat: etatSuivant, ordres: Object.freeze(ordres.map((o) => Object.freeze(o))) });
  };
  const garder = () => resultat(e, []);
  const dire = (etatSuivant) => ({ type: 'annoncer', texte: contenuDuVolet(etatSuivant).annonce });

  const lancer = () => {
    if (ev.verrouLocalPris === true) return garder();
    const nouveau = {
      etape: 'preparation', jeton: e.jeton + 1, verrouLocal: true, feuilleEnCours: false,
      avancement: null, pret: null, refus: null, fini: null,
    };
    /* Les fichiers d'un envoi précédent, gardés au retour (T13) : effacés
       maintenant — la purge de la préparation le ferait aussi. */
    const ancien = e.pret && typeof e.pret.dossier === 'string' ? [{ type: 'effacerDossier', dossier: e.pret.dossier }] : [];
    return resultat(nouveau, [
      { type: 'prendreVerrouLocal' }, { type: 'effacerLesEchecs' }, ...ancien, { type: 'lancerPreparation', jeton: nouveau.jeton },
      dire({ ...e, ...nouveau }),
    ]);
  };

  const ouvrir = () => {
    const p = e.pret;
    if (!p || typeof p !== 'object' || e.feuilleEnCours) return garder();
    const jeton = e.jeton + 1;
    if (ev.generation === undefined || ev.generation !== p.generation) {
      const nouveau = { etape: 'refus', jeton, refus: Object.freeze({ cle: 'refusInattendu', valeur: null }), pret: null, fini: null };
      return resultat(nouveau, [
        ...(p.dossier ? [{ type: 'effacerDossier', dossier: p.dossier }] : []),
        dire({ ...e, ...nouveau }), { type: 'vibrer', genre: 'echec' },
      ]);
    }
    const argument = Object.freeze({
      dossier: p.dossier, attendus: Object.freeze((Array.isArray(p.fichiers) ? p.fichiers : []).map((f) => f.nom)),
      ...(p.accompagnement && typeof p.accompagnement === 'object' ? p.accompagnement : {}),
    });
    return resultat({ etape: 'feuille', jeton, feuilleEnCours: true, fini: null }, [
      { type: 'prendreFeuille' }, { type: 'vibrer', genre: 'decision' }, { type: 'ouvrirLaFeuille', jeton, argument },
    ]);
  };

  switch (ev.type) {
    case 'envoyer':
      return e.etape === 'repos' ? lancer() : garder();
    case 'reessayer':
      return e.etape === 'refus' ? lancer() : garder();
    case 'avancement': {
      if (e.etape !== 'preparation' || ev.jeton !== e.jeton) return garder();
      const a = ev.avancement && typeof ev.avancement === 'object' ? ev.avancement : null;
      return a ? resultat({ avancement: Object.freeze({ n: a.n, total: a.total, ecrits: a.ecrits, attendus: a.attendus }) }, []) : garder();
    }
    case 'preparation_rendue': {
      const r = ev.resultat && typeof ev.resultat === 'object' ? ev.resultat : {};
      if (e.etape !== 'preparation' || ev.jeton !== e.jeton) {
        return resultat(e, r.genre === 'pret' && typeof r.dossier === 'string' ? [{ type: 'effacerDossier', dossier: r.dossier }] : []);
      }
      if (r.genre === 'pret') {
        const nouveau = { etape: 'pret', verrouLocal: false, avancement: null, pret: r, refus: null };
        const alerte = alertesDuPret(r).length > 0;
        return resultat(nouveau, [
          { type: 'rendreVerrouLocal' }, dire({ ...e, ...nouveau }), ...(alerte ? [{ type: 'vibrer', genre: 'avertissement' }] : []),
        ]);
      }
      /* L'abandon, et l'issue « interrompu » (une déconnexion pendant la
         préparation : la fiche va se démonter), sont MUETS (E14). */
      if (r.genre === 'abandonne' || r.genre === 'interrompu') {
        return resultat({ etape: 'repos', verrouLocal: false, avancement: null }, [{ type: 'rendreVerrouLocal' }]);
      }
      const cle = estUnRefusConnu(r.cle) ? r.cle : 'refusInattendu';
      const nouveau = {
        etape: 'refus', verrouLocal: false, avancement: null, pret: null,
        refus: Object.freeze({ cle, valeur: typeof r.valeur === 'string' ? r.valeur : null }),
      };
      return resultat(nouveau, [
        { type: 'rendreVerrouLocal' }, dire({ ...e, ...nouveau }), { type: 'vibrer', genre: 'echec' },
        ...(r.relireLaFiche === true ? [{ type: 'relireLaFiche' }] : []),
      ]);
    }
    case 'ouvrir':
      return e.etape === 'pret' ? ouvrir() : garder();
    case 'rouvrir':
      return e.etape === 'fini' ? ouvrir() : garder();
    case 'feuille_rendue': {
      if (e.etape !== 'feuille' || ev.jeton !== e.jeton) return garder();
      const g = ev.issue && typeof ev.issue === 'object' ? ev.issue.genre : null;
      if (g === 'fichiers_absents') {
        const nouveau = { etape: 'refus', feuilleEnCours: false, refus: Object.freeze({ cle: 'fichiersAbsents', valeur: null }), pret: null };
        return resultat(nouveau, [
          { type: 'rendreFeuille' }, ...(e.pret && e.pret.dossier ? [{ type: 'effacerDossier', dossier: e.pret.dossier }] : []),
          dire({ ...e, ...nouveau }), { type: 'vibrer', genre: 'echec' },
        ]);
      }
      let issue = 'erreur';
      if (g === 'termine') issue = 'termine';
      if (g === 'ferme') issue = 'ferme';
      const nouveau = { etape: 'fini', feuilleEnCours: false, fini: Object.freeze({ issue }) };
      return resultat(nouveau, [
        { type: 'rendreFeuille' }, dire({ ...e, ...nouveau }), ...(issue === 'erreur' ? [{ type: 'vibrer', genre: 'echec' }] : []),
      ]);
    }
    case 'retour': {
      if (e.etape === 'preparation') {
        return resultat({ etape: 'repos', verrouLocal: false, avancement: null }, [
          { type: 'abandonner' }, ...(e.verrouLocal ? [{ type: 'rendreVerrouLocal' }] : []),
        ]);
      }
      if (e.etape === 'feuille') return resultat({ etape: 'repos', feuilleEnCours: false }, [{ type: 'rendreFeuille' }]);
      if (e.etape === 'pret' || e.etape === 'fini' || e.etape === 'refus') {
        return resultat({ etape: 'repos', refus: null, fini: null }, []);
      }
      return garder();
    }
    case 'arriere_plan': {
      if (e.etape !== 'preparation') return garder();
      const nouveau = { etape: 'refus', verrouLocal: false, avancement: null, refus: Object.freeze({ cle: 'refusArrierePlan', valeur: null }) };
      return resultat(nouveau, [
        { type: 'abandonner' }, ...(e.verrouLocal ? [{ type: 'rendreVerrouLocal' }] : []),
        dire({ ...e, ...nouveau }), { type: 'vibrer', genre: 'echec' },
      ]);
    }
    case 'demontage':
      return resultat({ ...VOLET_AU_REPOS, jeton: e.jeton + 1 }, [
        ...(e.etape === 'preparation' ? [{ type: 'abandonner' }] : []),
        ...(e.verrouLocal ? [{ type: 'rendreVerrouLocal' }] : []),
        ...(e.feuilleEnCours ? [{ type: 'rendreFeuille' }] : []),
        ...(e.pret && typeof e.pret.dossier === 'string' ? [{ type: 'effacerDossier', dossier: e.pret.dossier }] : []),
      ]);
    default:
      return garder();
  }
}

/* ================================================================== */
/*  LA CHAÎNE : PRÉPARER L'ENVOI (cahier v3 §4.1.2, `preparerLEnvoi`)   */
/* ================================================================== */

/**
 * LES OUTILS DE LA PRÉPARATION — une liste FERMÉE : un outil de plus est
 * refusé (`refusInattendu`), et AUCUN ne lit « Mon entreprise » (T7, Q4 =
 * B ; garantie 3). `verifier-devis` la compare à une liste écrite dans le
 * contrôle.
 */
export const OUTILS_DE_L_ENVOI = Object.freeze([
  'plateforme', 'demonstration', 'partageDansLApplication', 'essaiPermis', 'devisId', 'proId', 'relireLeBloc', 'verrou',
  'effacerLesEnvois', 'generation', 'jour', 'lireUnePiece', 'relireLeDocument', 'adresseDuDocument', 'adresseDUnePiece',
  'dossierDUnEnvoi', 'telecharger', 'tailleDe', 'empreinteDe', 'effacerLeDossier', 'signal', 'surAvancement',
]);

/* Ceux qui doivent être des fonctions. */
const OUTILS_FONCTIONS = Object.freeze([
  'partageDansLApplication', 'relireLeBloc', 'effacerLesEnvois', 'generation', 'jour', 'lireUnePiece', 'relireLeDocument',
  'adresseDuDocument', 'adresseDUnePiece', 'dossierDUnEnvoi', 'telecharger', 'tailleDe', 'empreinteDe', 'effacerLeDossier',
]);

/* Appeler un outil sans jamais lever : `{ valeur }` ou `{ leve }`. */
async function sansLever(f) {
  try {
    return { valeur: await f() };
  } catch (e) {
    return { leve: e };
  }
}

/* Un identifiant présent. */
const present = (x) => x !== undefined && x !== null && String(x) !== '';

/* Une issue de la chaîne, gelée. */
const issue = (genre, plus = {}) => Object.freeze({ genre, ...plus });

/* Le code d'une erreur de la base (OP027 : « ce devis n'existe pas, ou
   n'est pas le vôtre »). */
const codeDe = (x) => (x && typeof x === 'object' && typeof x.code === 'string' ? x.code : '');

/**
 * PRÉPARER L'ENVOI (cahier v3 §4.1.2) — la chaîne, sur le modèle de
 * `rangerDepuisLaFiche` : rien de React, tous ses outils injectés (la liste
 * FERMÉE `OUTILS_DE_L_ENVOI`). ELLE NE LÈVE JAMAIS. Après CHAQUE attente, si
 * `signal` est abandonné, elle efface ce qu'elle a créé et rend
 * `{ genre: 'abandonne' }` sans rien écrire d'autre. Dans l'ordre :
 *
 *   1. hors de l'iPhone, en démonstration : `indisponible` ; le module du
 *      partage absent : `module_absent` (des gardes : le bouton n'existe pas
 *      dans ces cas) ;
 *   2. le verrou du devis — pris : `occupe` (« Un autre geste est en
 *      cours ») ; il est rendu UNE fois (`rendreUneFois`), à la fin des
 *      téléchargements OU dès l'abandon du signal, le premier des deux
 *      (T4 : « ‹ Devis » le rend aussitôt) ;
 *   3. le BLOC relu (CTL-17 : jamais celui de la fiche) — réseau prouvé :
 *      `refusReseau` ; devis disparu (OP027) : `refusDevisDisparu` ; autre :
 *      `refusBloc` ;
 *   4. `piecesADonner` — illisible : `refusBlocIllisible` ; chaque pièce sans
 *      fichier devient une manquante ; le bloc dit `essai` hors d'Opus Dev :
 *      `essaiAilleurs` ;
 *   5. la purge des envois précédents, puis la génération lue ;
 *   7. chaque pièce relue dans la LISTE de son dossier — absente : une
 *      manquante (`introuvable`) ; d'un type hors liste : une manquante
 *      (`type`) ; ni l'une ni l'autre n'est signée ni téléchargée (T29) ;
 *   8. un dossier neuf, les noms (uniques, en ASCII) ;
 *   9. le PDF du devis, par une adresse signée NEUVE, avec son délai et
 *      l'avancement ; comparé à la taille ET à l'empreinte du bloc. Absent
 *      (la signature ou la LISTE le disent) : `documentAbsentEnvoi`, et la
 *      fiche se relit ; il reste un REFUS dans tous les cas — sans lui, il
 *      n'y a rien à envoyer ;
 *  10. chaque pièce trouvée, par SA propre adresse signée neuve ; absente à
 *      la signature, ou à la LISTE relue après un téléchargement échoué : une
 *      manquante ; trouvée mais différente (taille ou empreinte) :
 *      `refusPieceDifferente`, qui la nomme ;
 *  11. le verrou rendu ;
 *  12. la génération RELUE : changée (une déconnexion) → tout effacé,
 *      `interrompu` ;
 *  13. l'alerte de la décennale (sur les fichiers PRÉPARÉS), puis `pret`.
 *
 * Rend `{ genre: 'pret', dossier, fichiers, manquantes, alerte, poidsTotal,
 * avis, devis, accompagnement, generation }` — `fichiers` et `manquantes`
 * dans l'ordre de la page ; `devis` : `{ numero, essai, client, neuf,
 * pourQuiValable, labelsCites }`, lus dans le BLOC ; `accompagnement` : le
 * message (`messageDAccompagnement`). Ou `{ genre: 'refus', cle, valeur?,
 * relireLaFiche? }` (le dossier effacé), `indisponible`, `module_absent`,
 * `occupe` (avec leur `cle`), `abandonne`, `interrompu`.
 */
export async function preparerLEnvoi(outils = {}) {
  const o = outils && typeof outils === 'object' ? outils : {};
  const inconnus = Object.keys(o).filter((k) => !OUTILS_DE_L_ENVOI.includes(k));
  const absents = OUTILS_FONCTIONS.filter((k) => typeof o[k] !== 'function');
  if (!o.verrou || typeof o.verrou.prendre !== 'function' || typeof o.verrou.rendre !== 'function') absents.push('verrou');
  if (!present(o.devisId)) absents.push('devisId');
  if (!present(o.proId)) absents.push('proId');
  if (inconnus.length || absents.length) {
    return issue('refus', { cle: 'refusInattendu', detail: `outils : ${[...inconnus.map((k) => `${k} inconnu`), ...absents.map((k) => `${k} absent`)].join(', ')}` });
  }

  /* 1. LES GARDES. */
  if (o.plateforme !== 'ios') return issue('indisponible', { cle: 'surIphone' });
  if (o.demonstration === true) return issue('indisponible', { cle: 'demonstration' });
  const sonde = await sansLever(() => o.partageDansLApplication());
  if ('leve' in sonde || sonde.valeur !== true) return issue('module_absent', { cle: 'moduleAbsent' });

  /* 2. LE VERROU DU DEVIS, rendu une seule fois — à la fin, ou dès
     l'abandon (l'écouteur). */
  const { devisId } = o;
  if (!o.verrou.prendre(devisId)) return issue('occupe', { cle: 'gesteEnCours' });
  let rendu = false;
  const rendreUneFois = () => {
    if (rendu) return;
    rendu = true;
    try { o.verrou.rendre(devisId); } catch (e) { /* ne lève jamais */ }
  };
  const signal = o.signal && typeof o.signal === 'object' ? o.signal : null;
  const ecouter = typeof (signal && signal.addEventListener) === 'function';
  if (signal && signal.aborted) rendreUneFois();
  else if (ecouter) signal.addEventListener('abort', rendreUneFois);
  const ctx = { dossier: null };
  try {
    const r = await preparerSousLeVerrou(o, signal, ctx);
    rendreUneFois();
    if (r.genre !== 'suite') return r;
    /* 12. LA GÉNÉRATION RELUE. */
    const g1 = await sansLever(() => o.generation());
    if (signal && signal.aborted) return abandonner(o, ctx);
    if ('leve' in g1 || g1.valeur !== r.generation) {
      effacer(o, ctx);
      return issue('interrompu');
    }
    /* 13. L'ALERTE, PUIS PRÊT. */
    const j = await sansLever(() => o.jour());
    if (signal && signal.aborted) return abandonner(o, ctx);
    const alerte = 'leve' in j ? null : alerteDecennale(r.fichiers, j.valeur);
    const poidsTotal = r.fichiers.reduce((s, f) => s + f.octets, 0);
    return issue('pret', {
      dossier: ctx.dossier,
      fichiers: Object.freeze(r.fichiers),
      manquantes: Object.freeze([...r.manquantes].sort((a, b) => a.ordre - b.ordre).map((m) => Object.freeze({ genre: m.genre, libelle: m.libelle, raison: m.raison }))),
      alerte,
      poidsTotal,
      avis: avisDesFichiers(r.fichiers, poidsTotal),
      devis: r.devis,
      accompagnement: messageDAccompagnement({
        numero: r.devis.numero, jour: r.jour, entreprise: r.entreprise, fichiers: r.fichiers, essai: r.devis.essai,
      }),
      generation: r.generation,
    });
  } catch (e) {
    effacer(o, ctx);
    return issue('refus', { cle: 'refusInattendu' });
  } finally {
    rendreUneFois();
    if (ecouter) {
      try { signal.removeEventListener('abort', rendreUneFois); } catch (e) { /* rien */ }
    }
  }
}

/* Effacer le dossier de la préparation, s'il existe — sans jamais lever. */
function effacer(o, ctx) {
  if (!ctx.dossier) return;
  const d = ctx.dossier;
  ctx.dossier = null;
  try { o.effacerLeDossier(d); } catch (e) { /* ne lève jamais */ }
}

/* L'abandon : tout ce qui a été créé est effacé, rien d'autre. */
function abandonner(o, ctx) {
  effacer(o, ctx);
  return issue('abandonne');
}

/* La préparation, sous le verrou : les étapes 3 à 10. Rend une issue
   terminale (refus, abandon…), ou `{ genre: 'suite', … }` pour les étapes
   12 et 13. */
async function preparerSousLeVerrou(o, signal, ctx) {
  const abandonne = () => !!(signal && signal.aborted);
  const refus = (cle, plus = {}) => {
    effacer(o, ctx);
    return issue('refus', { cle, ...plus });
  };
  const estReseau = (err, etape) => classerUnEchec(err, etape).classe === 'reseau';
  const { devisId, proId } = o;

  /* 3. LE BLOC RELU. */
  const rb = await sansLever(() => o.relireLeBloc());
  if (abandonne()) return abandonner(o, ctx);
  if ('leve' in rb) return refus(estReseau(rb.leve, 'relecture') ? 'refusReseau' : (codeDe(rb.leve) === 'OP027' ? 'refusDevisDisparu' : 'refusBloc'));
  const lu = rb.valeur && typeof rb.valeur === 'object' ? rb.valeur : {};
  if (lu.ok !== true) {
    if (lu.absent === true || codeDe(lu.erreur) === 'OP027') return refus('refusDevisDisparu');
    return refus(lu.erreur && estReseau(lu.erreur, 'relecture') ? 'refusReseau' : 'refusBloc');
  }
  const bloc = lu.bloc && typeof lu.bloc === 'object' ? lu.bloc : null;
  if (!bloc || String(bloc.devis_id) !== String(devisId) || String(bloc.pro_id) !== String(proId)) return refus('refusBlocIllisible');

  /* 4. LES PIÈCES À DONNER. */
  const p = piecesADonner(bloc);
  if (!p.ok) return refus('refusBlocIllisible');
  const essai = bloc.statut_document === 'essai';
  if (essai && o.essaiPermis !== true) return refus('essaiAilleurs');
  const manquantes = p.sansFichier.map((m) => ({ genre: m.genre, libelle: m.libelle, raison: 'sans_fichier', ordre: m.ordre }));
  const i = bloc.instantane;
  const citees = piecesCiteesParLaPage(i);
  const entreprise = nomDeLEntreprise(i);
  const client = i.client && typeof i.client === 'object' && typeof i.client.nom === 'string' && i.client.nom.trim() ? i.client.nom.trim() : null;
  const devis = Object.freeze({
    numero: bloc.numero,
    essai,
    client,
    neuf: !!(i.devis && i.devis.chantier_neuf_conso === true),
    pourQuiValable: i.devis ? i.devis.pour_qui_valable ?? null : null,
    labelsCites: citees.signes.length + citees.sousTraitants.length,
  });

  /* 5. LA PURGE, PUIS LA GÉNÉRATION. */
  await sansLever(() => o.effacerLesEnvois());
  if (abandonne()) return abandonner(o, ctx);
  const g0 = await sansLever(() => o.generation());
  if (abandonne()) return abandonner(o, ctx);
  if ('leve' in g0) return refus('refusInattendu');

  /* 7. CHAQUE PIÈCE, RELUE DANS LA LISTE DE SON DOSSIER. */
  const [document, ...pieces] = p.fichiers;
  const trouvees = [];
  for (const f of pieces) {
    const l = await sansLever(() => o.lireUnePiece(f.chemin, { signal }));
    if (abandonne()) return abandonner(o, ctx);
    const v = 'leve' in l ? { ok: false, erreur: l.leve } : (l.valeur || { ok: false });
    if (v.ok !== true) return refus(estReseau(v.erreur, 'liste') ? 'refusReseau' : 'refusInattendu');
    const objet = v.objet && typeof v.objet === 'object' ? v.objet : null;
    if (!objet) {
      manquantes.push({ genre: f.genre, libelle: f.libelle, raison: 'introuvable', ordre: f.ordre });
      continue;
    }
    const t = typeTransmis({ type: objet.type, chemin: f.chemin });
    if (!t) {
      manquantes.push({ genre: f.genre, libelle: f.libelle, raison: 'type', ordre: f.ordre });
      continue;
    }
    const octets = octetsLisibles(objet.octets);
    if (octets === null) return refus('refusInattendu');
    trouvees.push({ ...f, octetsAttendus: octets, empreinteAttendue: empreinteDeLEtag(objet.etag), transmis: t });
  }

  /* 8. UN DOSSIER NEUF, LES NOMS. */
  const dd = await sansLever(() => o.dossierDUnEnvoi());
  /* Un dossier d'envoi créé est retenu AVANT de regarder l'abandon : un
     abandon arrivé pendant sa création doit l'effacer aussi. */
  if (!('leve' in dd) && typeof dd.valeur === 'string' && estUnDossierDEnvoi(dd.valeur)) ctx.dossier = dd.valeur;
  if (abandonne()) return abandonner(o, ctx);
  if (!ctx.dossier) return refus('refusInattendu');
  const noms = nomsDesFichiers({
    numero: bloc.numero, essai,
    entrees: [{ genre: 'devis', extension: 'pdf' }, ...trouvees.map((f) => ({ genre: f.genre, extension: f.transmis.extension }))],
  });
  if (!noms.ok) return refus('refusInattendu');

  /* L'avancement : le fichier en cours, et les octets cumulés. */
  const total = 1 + trouvees.length;
  const attendus = document.octetsAttendus + trouvees.reduce((s, f) => s + f.octetsAttendus, 0);
  let cumul = 0;
  const avancer = (n, ecrits) => {
    if (typeof o.surAvancement !== 'function') return;
    try { o.surAvancement(Object.freeze({ n, total, ecrits, attendus })); } catch (e) { /* ne lève jamais */ }
  };
  const telecharger = async (url, nom, octetsAttendus, n) => {
    avancer(n, cumul);
    const onProgress = (pr) => {
      const ecrits = pr && Number.isFinite(pr.bytesWritten) ? pr.bytesWritten : 0;
      avancer(n, cumul + ecrits);
    };
    return sansLever(() => o.telecharger(url, ctx.dossier, nom, { signal, delai: delaiPour(octetsAttendus), onProgress }));
  };
  /* L'échec d'un téléchargement, classé : `null` quand il faut relire la
     LISTE (un refus HTTP, ou un rejet au message traduit — T20). */
  const refusDUnTelechargement = (tl) => {
    const err = 'leve' in tl ? tl.leve : (tl.valeur && tl.valeur.erreur) || null;
    const raison = !('leve' in tl) && tl.valeur ? tl.valeur.raison : null;
    const c = classerUnEchec(err, 'telechargement', raison);
    if (c.classe === 'annule') {
      if (c.raison === 'delai') return refus('refusLent');
      if (c.raison === 'arriere_plan') return refus('refusArrierePlan');
      return refus('refusInattendu');
    }
    if (c.classe === 'inattendu') return refus('refusInattendu');
    return null;
  };
  const prepares = [];
  const comparer = async (uri, octetsAttendus, empreinteAttendue) => {
    const taille = await sansLever(() => o.tailleDe(uri));
    if ('leve' in taille || taille.valeur !== octetsAttendus) return { ok: false };
    if (empreinteAttendue === null) return { ok: true, empreinteComparee: false, octets: taille.valeur };
    const md5 = await sansLever(() => o.empreinteDe(uri));
    if ('leve' in md5 || md5.valeur !== empreinteAttendue) return { ok: false };
    return { ok: true, empreinteComparee: true, octets: taille.valeur };
  };

  /* 9. LE PDF DU DEVIS : un refus dans tous les cas d'échec. */
  const ad = await sansLever(() => o.adresseDuDocument(proId, devisId));
  if (abandonne()) return abandonner(o, ctx);
  const adv = 'leve' in ad ? { ok: false, raison: 'autre' } : (ad.valeur || { ok: false });
  if (adv.ok !== true || typeof adv.url !== 'string' || !adv.url) {
    if (adv.raison === 'absent') return refus('documentAbsentEnvoi', { relireLaFiche: true });
    if (adv.raison === 'reseau') return refus('refusReseau');
    return refus('refusInattendu');
  }
  const tl = await telecharger(adv.url, noms.noms[0], document.octetsAttendus, 1);
  if (abandonne()) return abandonner(o, ctx);
  if ('leve' in tl || !tl.valeur || tl.valeur.ok !== true || typeof tl.valeur.uri !== 'string') {
    const r = refusDUnTelechargement(tl);
    if (r) return r;
    const rl = await sansLever(() => o.relireLeDocument(proId, devisId));
    if (abandonne()) return abandonner(o, ctx);
    const rlv = 'leve' in rl ? { ok: false, erreur: rl.leve } : (rl.valeur || { ok: false });
    if (rlv.ok !== true) return refus(estReseau(rlv.erreur, 'liste') ? 'refusReseau' : 'refusInattendu');
    if (!rlv.objet) return refus('documentAbsentEnvoi', { relireLaFiche: true });
    return refus('refusTelechargement');
  }
  const cd = await comparer(tl.valeur.uri, document.octetsAttendus, document.empreinteAttendue);
  if (abandonne()) return abandonner(o, ctx);
  if (!cd.ok) return refus('refusDocumentDifferent');
  cumul += cd.octets;
  prepares.push(Object.freeze({
    genre: 'devis', nom: noms.noms[0], octets: cd.octets, type: 'application/pdf', format: 'PDF', image: false, formatRare: false,
    libelleType: texte('typePdf'), libelle: bloc.numero, empreinteComparee: cd.empreinteComparee, ordre: document.ordre,
  }));

  /* 10. CHAQUE PIÈCE TROUVÉE : une manquante si elle a disparu, un refus si
     elle est différente. */
  for (const [k, f] of trouvees.entries()) {
    const nom = noms.noms[k + 1];
    const as = await sansLever(() => o.adresseDUnePiece(f.chemin));
    if (abandonne()) return abandonner(o, ctx);
    const asv = 'leve' in as ? { ok: false, raison: 'autre' } : (as.valeur || { ok: false });
    if (asv.ok !== true || typeof asv.url !== 'string' || !asv.url) {
      if (asv.raison === 'absent') {
        manquantes.push({ genre: f.genre, libelle: f.libelle, raison: 'introuvable', ordre: f.ordre });
        continue;
      }
      return refus(asv.raison === 'reseau' ? 'refusReseau' : 'refusInattendu');
    }
    const tp = await telecharger(asv.url, nom, f.octetsAttendus, k + 2);
    if (abandonne()) return abandonner(o, ctx);
    if ('leve' in tp || !tp.valeur || tp.valeur.ok !== true || typeof tp.valeur.uri !== 'string') {
      const r = refusDUnTelechargement(tp);
      if (r) return r;
      const rl = await sansLever(() => o.lireUnePiece(f.chemin, { signal }));
      if (abandonne()) return abandonner(o, ctx);
      const rlv = 'leve' in rl ? { ok: false, erreur: rl.leve } : (rl.valeur || { ok: false });
      if (rlv.ok !== true) return refus(estReseau(rlv.erreur, 'liste') ? 'refusReseau' : 'refusInattendu');
      if (!rlv.objet) {
        manquantes.push({ genre: f.genre, libelle: f.libelle, raison: 'introuvable', ordre: f.ordre });
        continue;
      }
      return refus('refusTelechargement');
    }
    const cp = await comparer(tp.valeur.uri, f.octetsAttendus, f.empreinteAttendue);
    if (abandonne()) return abandonner(o, ctx);
    if (!cp.ok) return refus('refusPieceDifferente', { valeur: nomDeLaPiece(f) });
    cumul += cp.octets;
    prepares.push(Object.freeze({
      genre: f.genre, nom, octets: cp.octets, type: f.transmis.type, format: f.transmis.format, image: f.transmis.image,
      formatRare: f.transmis.formatRare, libelleType: f.transmis.libelle, libelle: f.libelle,
      empreinteComparee: cp.empreinteComparee, ordre: f.ordre, ...(f.genre === 'decennale' ? { fin: f.fin } : {}),
    }));
  }
  return {
    genre: 'suite', fichiers: prepares, manquantes, devis, generation: g0.valeur, jour: i.jour, entreprise,
  };
}
