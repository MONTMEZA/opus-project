/**
 * DONNER LE DEVIS AU CLIENT — les décisions PURES de l'envoi (étape 2c-4).
 *
 * CE QUE FERA L'ÉTAPE (cahier 2c-4 v2, §0)
 * ----------------------------------------
 * Depuis la fiche d'un devis validé, Opus préparera le PDF rangé et les
 * pièces qu'il cite, puis ouvrira la FEUILLE DE PARTAGE de l'iPhone avec
 * tous ces fichiers d'un coup : c'est l'artisan qui choisit l'application
 * (Mail, Messages, AirDrop…) et le destinataire. Le devis part de SON
 * adresse ou de SON numéro, jamais d'Opus. Et Opus ne saura jamais s'il est
 * arrivé : iOS ne rend que « une activité s'est terminée, et laquelle »
 * (`react-native-share/ios/RNShare.mm`, `completionWithItemsHandler`).
 *
 * POURQUOI UN FICHIER À PART, QUI N'IMPORTE RIEN
 * ----------------------------------------------
 * Ce qui DÉCIDE vit ici, et `node` le fait tourner (`verifier-devis`,
 * section « 2c-4a ») : la leçon de `cloudinary-adresses.js` — un calcul
 * rangé dans un fichier qui charge React Native ne peut plus être ÉPROUVÉ.
 * L'enveloppe du téléphone (`partage-devis.js`) et les fichiers préparés
 * (`fichiers-envoi.js`) ne font que brancher le téléphone sur ces règles.
 *
 * EN 2c-4a (la sonde, Opus Dev seulement, cahier §3.1), ce fichier ne porte
 * que ce dont l'enveloppe a besoin :
 *   - `ACTIVITES_EXCLUES` — les actions de la feuille qu'Opus retire ;
 *   - `optionsDuPartage` — l'UNIQUE argument de `Share.open`, fabriqué ici
 *     et nulle part ailleurs (T5) ;
 *   - `issueDuPartage` — ce que rend la feuille, lu une fois ;
 *   - `urlsPourLaFeuille` — les adresses des fichiers, RECONSTRUITES depuis
 *     le dossier de l'envoi (m3), seule source des `urls` ;
 *   - et deux gardes qu'elles partagent avec `fichiers-envoi.js` :
 *     `estUnDossierDEnvoi` et `estUnNomDeFichierPrepare` (une règle ne
 *     s'écrit qu'à UN endroit).
 * 2c-4b le complète (les pièces que cite la page, les noms des fichiers, la
 * machine d'états du volet, les textes).
 *
 * CE QU'IL NE FAIT JAMAIS : lire un message d'erreur pour l'afficher (la
 * règle CTL-5 : une erreur ne passe jamais à l'écran telle quelle) ; lire
 * une horloge ; fabriquer une adresse `https://` pour le client — le support
 * durable est le FICHIER, jamais un lien (docs/PLAN-DEVIS.md).
 */

/* Le dossier des fichiers préparés pour la feuille : `Paths.cache/devis-envois/
   <jeton>/`. Écrit une fois : `fichiers-envoi.js` le lit pour créer et
   effacer, et la garde ci-dessous pour refuser tout le reste. Un dossier
   À PART de `devis-valides/` (les pages à ranger, qui doivent survivre) et de
   `devis-ouverts/` (« Rouvrir le document ») : effacer les envois ne touche
   jamais à eux. */
export const DOSSIER_DES_ENVOIS = 'devis-envois';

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
 *   - « Attribuer à un contact » : rien à voir avec un devis.
 *
 * « Annoter » (`com.apple.UIKit.activity.MarkupAsPDF`) N'Y EST PAS ENCORE,
 * exprès : la sonde de 2c-4a doit pouvoir le VOIR dans la feuille (la
 * question 2 de l'essai sur l'iPhone). S'il y est, son identifiant entre ici
 * en 2c-4b — il ferait signer ou modifier une copie du devis validé hors
 * d'Opus (m2). Les identifiants sont DÉDUITS de la documentation d'Apple
 * (`UIActivityTypeSaveToCameraRoll`, `UIActivityTypeAssignToContact`) : la
 * sonde les mesure (les actions vues dans la feuille).
 *
 * « Imprimer », « Copier », « Enregistrer dans Fichiers » restent.
 */
export const ACTIVITES_EXCLUES = Object.freeze([
  'com.apple.UIKit.activity.SaveToCameraRoll',
  'com.apple.UIKit.activity.AssignToContact',
]);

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
 * `file://` ; et tout caractère de contrôle. Les accents et les espaces sont
 * permis : la sonde mesure ce que les applications font d'un nom accentué
 * (cahier T10).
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
    if (code < 32 || code === 127) return false;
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
 * Chaque nom est écrit en `encodeURIComponent` (une espace devient « %20 »,
 * un accent ses octets UTF-8) : l'adresse est alors bien formée telle quelle,
 * et iOS en relit le nom exact.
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
 * fichier. Il ne s'affiche JAMAIS dans l'application : il ne sert qu'à la
 * ligne de résultat de la sonde d'Opus Dev (2c-4a), qui le recopie pour
 * distinguer un Mail abandonné d'une feuille fermée (question 5 de l'essai).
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
