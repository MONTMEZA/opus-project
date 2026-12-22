/**
 * L'ENVELOPPE DU PARTAGE — le SEUL fichier d'Opus qui charge
 * `react-native-share` (étape 2c-4, cahier v2 §4.2.2, T1).
 *
 * POURQUOI UNE ENVELOPPE
 * ----------------------
 * `react-native-share` 12.3.1 est dans Opus Dev depuis la reconstruction du
 * 26/11 (2c-0), et n'a JAMAIS tourné. Son fichier charge son code natif DÈS
 * L'IMPORT (`codegenSpec/NativeRNShare.ts` :
 * `TurboModuleRegistry.getEnforcing('RNShare')`, qui LÈVE sans lui) :
 * importé par une version d'Opus que le téléphone ne contient pas encore, il
 * ferait planter Opus au démarrage. D'où la règle des enveloppes
 * (`verifier-imports`) : ce paquet ne se charge QUE dans ce fichier, et
 * seulement AU MOMENT DE S'EN SERVIR, APRÈS avoir demandé si son code natif
 * est là — la même forme que `devis-pdf.js` (`ExpoPrint`) et
 * `AfficheurPdf.js` (`RNCWebViewModule`).
 *
 *   1. LA SONDE (`partageDansLApplication`) : `requireOptionalNativeModule
 *      ('RNShare')` essaie le module Expo, puis se replie sur
 *      `TurboModuleRegistry.get` (`expo-modules-core`,
 *      `requireNativeModule.ts`) et rend `null` sans lever. Elle ne charge
 *      PAS le paquet : on peut l'appeler au rendu d'un écran. Hors de
 *      l'iPhone, elle rend `false` avant tout (`react-native-web` n'a pas de
 *      `TurboModuleRegistry`, et Opus Android n'est pas construit) ;
 *   2. LE PAQUET (`moduleDePartage`), chargé au premier geste, gardé
 *      ensuite : son `require` est la PREMIÈRE instruction du bloc d'un
 *      `try` — Metro en fait une dépendance FACULTATIVE (`isOptionalDependency`,
 *      `metro/src/ModuleGraph/worker/collectDependencies.js`) : paquet absent
 *      du PC (un `npm ci` oublié), Opus s'ouvre quand même, et c'est le
 *      partage seul qui ne marche pas. `verifier-imports` exige cette forme.
 *
 *      CE `try` N'ATTRAPE QUE L'ABSENCE (relecture CODE-1, 22/12/2026,
 *      MESURÉ avec le vrai polyfill de Metro du dépôt). Un paquet PRÉSENT
 *      dont le chargement LÈVE (ses constantes natives illisibles…) n'arrive
 *      pas ici : demandé au RENDU d'un écran, hors de tout chargement de
 *      module, le `require` passe par `guardedLoadModule`
 *      (`metro-runtime/src/polyfills/require.js`), qui envoie l'erreur à
 *      `ErrorUtils.reportFatalError` — l'écran rouge d'Opus Dev, et, dans
 *      une version publiée, la fermeture d'Opus (DÉDUIT) — puis RENVOIE
 *      `undefined` sans lever. Ce cas a son repère à lui
 *      (`paquetAttrapeParMetro`) : jamais « le paquet s'est chargé ».
 *
 * TROIS ISSUES À NE JAMAIS CONFONDRE (la sonde de 2c-4a, M7) : « le module
 * natif est absent ou illisible » (la sonde dit non : il faut, le plus
 * souvent, une reconstruction — mais `requireOptionalNativeModule` rend
 * aussi `null` quand les constantes du module lèvent, avec un avertissement
 * jaune, LU dans `expo-modules-core/src/requireNativeModule.ts`) ; « le
 * paquet JavaScript a levé, et Metro l'a attrapé » (la sonde dit oui,
 * `paquetCharge()` dit non, `paquetAttrapeParMetro()` dit oui : le message
 * est sur l'écran rouge) ; « le paquet a levé jusqu'ici » ou « il s'est
 * chargé sans sa fonction `open` » (`erreurDuPaquet()` rend l'erreur brute,
 * qu'Opus Dev seul affiche, ou `null`).
 *
 * LA FEUILLE (`ouvrirLaFeuille`) : les noms des fichiers relus dans le
 * dossier AU MOMENT DE L'APPUI, comparés aux noms attendus
 * (`urlsPourLaFeuille`) ; chaque fichier vérifié présent ; puis UN SEUL appel
 * à `Share.open`, avec UN SEUL argument, celui que fabrique
 * `optionsDuPartage` (`envoi-devis.js`) — jamais complété ni propagé ici
 * (T5 : `failOnCancel` faux, ni `anchor` ni `saveToFiles`). Elle ne lève
 * jamais. ET ELLE PEUT NE JAMAIS RENDRE LA MAIN : le module natif sort sans
 * répondre dans quatre cas (une extension d'application, rien à partager…,
 * `RNShare.mm`), et une présentation refusée par iOS aussi — l'écran qui
 * l'appelle ne doit donc rien attendre d'elle pour se libérer (T4, T22).
 *
 * EN 2c-4a, seule la sonde d'Opus Dev l'appelait ; elle est retirée avec
 * 2c-4b, où le vrai geste — « Envoyer à votre client », sur la fiche d'un
 * devis validé — est son SEUL appelant (`FicheDevisValide.js`, par le
 * second appui du volet). `paquetCharge`, `erreurDuPaquet` et
 * `paquetAttrapeParMetro` n'ont plus d'appelant depuis : ils restent le
 * diagnostic de l'enveloppe (4a.9 de `verifier-devis` les fait tourner).
 *
 * SUR LE NAVIGATEUR, c'est `partage-devis.web.js` qui est pris (les mêmes
 * noms, qui ne partagent rien) : les importeurs écrivent
 * `'../lib/partage-devis'` SANS extension (`verifier-imports`).
 */
import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';
import { File } from 'expo-file-system';
import { optionsDuPartage, issueDuPartage, urlsPourLaFeuille } from './envoi-devis.js';
import { nomsDans } from './fichiers-envoi';

/**
 * LA SONDE (T1) : le module natif du partage est-il dans CETTE application ?
 * Ne charge pas le paquet ; ne lève jamais ; `false` hors de l'iPhone.
 */
export function partageDansLApplication() {
  if (Platform.OS !== 'ios') return false;
  try {
    return requireOptionalNativeModule('RNShare') != null;
  } catch (e) {
    return false;
  }
}

/* Le paquet : `undefined` tant qu'on ne l'a pas demandé, `null` s'il n'a pas
   pu se charger, sinon son objet par défaut (celui qui porte `open`). */
let paquet;
/* L'erreur levée par son chargement, BRUTE — jamais lue ici. */
let erreurDuChargement = null;
/* Vrai quand le `require` a rendu `undefined` SANS lever : Metro a attrapé
   ce que le chargement du paquet a levé (CODE-1, plus haut). */
let chargementAttrape = false;

function moduleDePartage() {
  if (paquet !== undefined) return paquet;
  if (!partageDansLApplication()) return null;
  try {
    const charge = require('react-native-share');
    chargementAttrape = charge === undefined;
    paquet = charge && charge.default && typeof charge.default.open === 'function' ? charge.default : null;
  } catch (e) {
    erreurDuChargement = e;
    paquet = null;
  }
  return paquet;
}

/** Le paquet du partage s'est-il chargé ? (La seconde ligne de la sonde.) */
export function paquetCharge() {
  return moduleDePartage() !== null;
}

/** L'erreur levée par le chargement du paquet, brute, ou `null` — un
 *  diagnostic (la sonde d'Opus Dev, retirée avec 2c-4b, en montrait le
 *  texte) ; jamais affichée par un écran publié. */
export function erreurDuPaquet() {
  moduleDePartage();
  return erreurDuChargement;
}

/** Le chargement du paquet a-t-il levé SOUS LA GARDE DE METRO (le `require`
 *  a rendu `undefined`, l'erreur est partie à l'écran rouge) ? (CODE-1.) */
export function paquetAttrapeParMetro() {
  moduleDePartage();
  return chargementAttrape;
}

/**
 * OUVRIR LA FEUILLE DE PARTAGE avec les fichiers préparés d'un envoi.
 *   - `dossier` : le dossier de l'envoi (`dossierDUnEnvoi`) ;
 *   - `attendus` : les noms des fichiers, dans l'ordre de la feuille ;
 *   - `objet`, `message` (facultatifs) : un objet et un texte
 *     d'accompagnement, que l'utilisateur peut changer dans l'application
 *     qu'il choisit.
 *
 * Rend l'issue de `issueDuPartage` (`termine`, `ferme`, `erreur`), ou
 * `{ genre: 'fichiers_absents' }` SANS rien ouvrir quand un fichier attendu
 * manque au dossier, qu'un fichier en trop s'y trouve, ou que le dossier
 * n'est pas celui d'un envoi. Un paquet qui ne se charge pas, ou des options
 * refusées : `erreur`, sans rien ouvrir. Ne lève jamais.
 */
export async function ouvrirLaFeuille({ dossier, attendus, objet, message } = {}) {
  try {
    const urls = urlsPourLaFeuille(attendus, nomsDans(dossier), dossier);
    if (!urls || !urls.every((u) => new File(u).exists)) return Object.freeze({ genre: 'fichiers_absents' });
    const Share = moduleDePartage();
    if (!Share) return issueDuPartage(null, erreurDuChargement);
    const options = optionsDuPartage({ urls, objet, message });
    if (!options) return issueDuPartage(null, null);
    return issueDuPartage(await Share.open(options));
  } catch (e) {
    return issueDuPartage(null, e);
  }
}
