/**
 * LES FICHIERS PRÉPARÉS POUR LA FEUILLE DE PARTAGE (étape 2c-4, cahier v2
 * §4.2.1) — le seul fichier qui écrit, lit et efface dans
 * `Paths.cache/devis-envois/`.
 *
 * POURQUOI À PART DE L'ENVELOPPE DU PARTAGE
 * -----------------------------------------
 * `OpusApp` doit pouvoir EFFACER ces fichiers dès 2c-4a — au démarrage, à
 * chaque connexion, à la déconnexion : ils peuvent porter le nom et
 * l'adresse d'un client — SANS faire entrer `react-native-share` dans le
 * paquet publié. Un `require` écrit dans une fonction suffit à ce que Metro
 * range le paquet dès que son fichier est atteint (DÉDUIT de la règle M0).
 * D'où : les FICHIERS ici, qui n'importent que `expo-file-system` et des
 * fichiers purs ; la FEUILLE dans `partage-devis.js`, l'enveloppe.
 *
 * LA RÈGLE DES DOSSIERS
 * ---------------------
 * Chaque préparation a SON dossier, `Paths.cache/devis-envois/<jeton>/`, le
 * jeton un UUID neuf (`nouvelIdentifiant`) : deux préparations ne mélangent
 * jamais leurs fichiers, et en effacer une n'efface pas l'autre. Rien n'est
 * écrit, lu en liste ni effacé hors de cette forme exacte : la garde est
 * `estUnDossierDEnvoi` (`envoi-devis.js`, écrite une fois, que `node` fait
 * tourner), plus, ici, l'appartenance au cache de CETTE application.
 * `Library/Caches` n'apparaît pas dans l'app Fichiers, et iOS peut le vider
 * lui-même.
 *
 * QUAND ILS S'EFFACENT (T13, T23) : au démontage de la fiche, à la
 * préparation suivante, à l'ouverture d'une autre fiche, à la purge du
 * démarrage et de chaque connexion, et à la déconnexion — JAMAIS à la
 * résolution de la feuille : une extension tierce (une messagerie) peut lire
 * les fichiers APRÈS avoir rendu la main, et un effacement trop tôt ferait
 * partir un message sans pièce. La sonde de 2c-4a joue cette règle (essai C).
 *
 * TOUT ICI NE LÈVE JAMAIS : un fichier qui ne s'efface pas, un dossier qui
 * n'existe pas, un téléchargement qui échoue rendent une valeur, et c'est la
 * chaîne qui dit quoi faire. `telecharger` rend l'erreur BRUTE, sans jamais
 * lire son message : c'est la chaîne qui la classe (`classerUnEchec`, 2c-4b),
 * et rien ne l'affiche telle quelle (CTL-5).
 *
 * SUR LE NAVIGATEUR, c'est `fichiers-envoi.web.js` qui est pris (les mêmes
 * noms, qui ne font rien) : les importeurs écrivent `'../lib/fichiers-envoi'`
 * SANS extension — avec `.js`, Metro prendrait ce fichier-ci partout
 * (`verifier-imports`).
 */
import { File, Directory, Paths } from 'expo-file-system';
import { nouvelIdentifiant } from './identifiant.js';
import { DOSSIER_DES_ENVOIS, estUnDossierDEnvoi, estUnNomDeFichierPrepare } from './envoi-devis.js';

/* L'avancement d'un téléchargement : un appel toutes les 500 ms au plus
   (T21) — l'écran se redessine à chaque appel. */
const INTERVALLE_D_AVANCEMENT = 500;

/* Le dossier qui contient tous les envois de cette application. */
const dossierDesEnvois = () => new Directory(Paths.cache, DOSSIER_DES_ENVOIS);

/* Un dossier d'envoi DE CETTE APPLICATION : la forme exacte
   (`estUnDossierDEnvoi`) ET sous son propre cache — jamais un dossier
   `devis-envois` posé ailleurs (Documents, un autre conteneur). */
function dansLesEnvois(uri) {
  if (!estUnDossierDEnvoi(uri)) return false;
  try {
    return uri.startsWith(dossierDesEnvois().uri);
  } catch (e) {
    return false;
  }
}

/* Effacer un fichier, sans jamais lever : `delete()` lève s'il n'existe pas. */
function effacerFichier(f) {
  try {
    if (f && f.exists) f.delete();
  } catch (e) { /* rien */ }
}

/* L'erreur d'un téléchargement ARRÊTÉ : nommée `AbortError`, comme celle
   d'Expo, et portant sa raison (`delai`, `abandon`, ou celle qu'a donnée la
   chaîne : `arriere_plan`…) — la raison est aussi rendue à part, `raison`,
   parce que l'`AbortController` de React Native ne transmet pas toujours la
   sienne (`signal.reason` peut manquer). */
function erreurDArret(raison) {
  const e = new Error(raison);
  e.name = 'AbortError';
  return e;
}

/**
 * UN DOSSIER NEUF POUR UNE PRÉPARATION : `Paths.cache/devis-envois/<jeton>/`,
 * créé avec ses parents. Rend son adresse, ou `null` — un appareil qui ne
 * sait pas fabriquer d'identifiant (`nouvelIdentifiant` rend `null`), ou un
 * dossier qui ne se crée pas : jamais un nom bricolé. Ne lève jamais.
 */
export function dossierDUnEnvoi() {
  const jeton = nouvelIdentifiant();
  if (!jeton) return null;
  try {
    const dossier = new Directory(Paths.cache, DOSSIER_DES_ENVOIS, jeton);
    if (!dansLesEnvois(dossier.uri)) return null;
    dossier.create({ intermediates: true, idempotent: true });
    return dossier.uri;
  } catch (e) {
    return null;
  }
}

/**
 * TÉLÉCHARGER UN FICHIER DANS UN DOSSIER D'ENVOI (T21) — `url` : une adresse
 * `https://` (l'adresse signée NEUVE d'une pièce, demandée par la chaîne au
 * moment du geste) ou `http://` (la sonde d'Opus Dev, retirée avec 2c-4b,
 * s'en servait : un fichier servi par l'ordinateur) ; `dossier` : un dossier rendu par `dossierDUnEnvoi` ; `nom` :
 * un nom de fichier préparé (`estUnNomDeFichierPrepare`), jamais un chemin.
 *
 *   - `signal` (facultatif) : l'abandon de la chaîne (« ‹ Devis », Opus en
 *     arrière-plan). Il ARRÊTE le transfert : Expo l'annule côté natif
 *     (`cancelDownloadAsync`) — sans lui, `URLSession.shared` irait au bout ;
 *   - `delai` (facultatif, en millisecondes) : au-delà, le transfert est
 *     arrêté, raison `delai` ;
 *   - `onProgress` (facultatif) : l'avancement brut d'Expo
 *     (`{ bytesWritten, totalBytes }`), un appel toutes les 500 ms au plus,
 *     le dernier (le fichier complet) toujours. Un `onProgress` qui lève ne
 *     casse rien.
 *
 * Rend `{ ok: true, uri, octets }` (la taille du fichier écrit) ou
 * `{ ok: false, erreur, raison }` — `erreur` brute (jamais lue ici),
 * `raison` : `delai`, `abandon` (ou la raison, en texte, du signal de la
 * chaîne) pour un transfert arrêté, `null` sinon. Le fichier cible est
 * EFFACÉ sur tout échec — et aussi quand un arrêt arrive juste après la fin
 * du transfert : après un abandon, rien n'est créé. Jamais d'écrasement
 * (`idempotent: false` : un fichier déjà là fait échouer). Ne lève jamais.
 */
export async function telecharger(url, dossier, nom, { signal, delai, onProgress } = {}) {
  if (typeof url !== 'string' || !/^https?:\/\/[^\s]+$/.test(url) || !dansLesEnvois(dossier) || !estUnNomDeFichierPrepare(nom)) {
    return { ok: false, erreur: new Error('telecharger : adresse, dossier ou nom refusé'), raison: null };
  }
  const local = new AbortController();
  let raison = null;
  const arreter = (r) => {
    if (raison) return;
    raison = r;
    try { local.abort(r); } catch (e) { /* rien */ }
  };
  const surAbandon = () => arreter(signal && typeof signal.reason === 'string' && signal.reason ? signal.reason : 'abandon');
  let minuteur = null;
  let cible = null;
  let dernier = null;
  const avancement = typeof onProgress === 'function' ? (p) => {
    const maintenant = Date.now();
    const complet = !!p && p.totalBytes > 0 && p.bytesWritten === p.totalBytes;
    if (!complet && dernier !== null && maintenant - dernier < INTERVALLE_D_AVANCEMENT) return;
    dernier = maintenant;
    try { onProgress(p); } catch (e) { /* rien */ }
  } : undefined;
  try {
    if (signal) {
      if (signal.aborted) surAbandon();
      else signal.addEventListener('abort', surAbandon);
    }
    if (raison) return { ok: false, erreur: erreurDArret(raison), raison };
    cible = new File(dossier, nom);
    if (Number.isFinite(delai) && delai > 0) minuteur = setTimeout(() => arreter('delai'), delai);
    const f = await File.downloadFileAsync(url, cible, {
      signal: local.signal, onProgress: avancement, idempotent: false,
    });
    if (raison) {
      effacerFichier(f || cible);
      return { ok: false, erreur: erreurDArret(raison), raison };
    }
    const uri = f && typeof f.uri === 'string' ? f.uri : cible.uri;
    const octets = f && typeof f.size === 'number' ? f.size : null;
    return { ok: true, uri, octets };
  } catch (e) {
    effacerFichier(cible);
    if (raison) return { ok: false, erreur: e && e.name === 'AbortError' ? e : erreurDArret(raison), raison };
    return { ok: false, erreur: e, raison: null };
  } finally {
    if (minuteur !== null) clearTimeout(minuteur);
    if (signal) {
      try { signal.removeEventListener('abort', surAbandon); } catch (e) { /* rien */ }
    }
  }
}

/** La taille d'un fichier, en octets, ou `null` (absent, illisible). */
export function tailleDe(uri) {
  try {
    const f = new File(uri);
    return f.exists && typeof f.size === 'number' ? f.size : null;
  } catch (e) {
    return null;
  }
}

/**
 * L'EMPREINTE MD5 d'un fichier, en hexadécimal MINUSCULE (la forme d'un
 * eTag du stockage une fois ses guillemets retirés, T11), ou `null` :
 * absent, illisible, ou une valeur qui n'a pas la forme d'un MD5.
 * `File.md5` est synchrone (`expo-file-system`, `NativeFileSystem.types.ts`).
 */
export function empreinteDe(uri) {
  try {
    const f = new File(uri);
    const m = f.exists ? f.md5 : null;
    if (typeof m !== 'string') return null;
    const minuscule = m.toLowerCase();
    return /^[0-9a-f]{32}$/.test(minuscule) ? minuscule : null;
  } catch (e) {
    return null;
  }
}

/**
 * LES NOMS DES FICHIERS d'un dossier d'envoi (pas ses sous-dossiers), relus
 * AU MOMENT DE L'APPUI : c'est ce que `urlsPourLaFeuille` compare aux noms
 * attendus. Un dossier refusé, absent ou illisible : `[]` — la feuille ne
 * s'ouvre alors pas (« fichiers absents »). Ne lève jamais.
 */
export function nomsDans(dossier) {
  if (!dansLesEnvois(dossier)) return [];
  try {
    return new Directory(dossier).list().filter((x) => x instanceof File).map((x) => x.name);
  } catch (e) {
    return [];
  }
}

/**
 * EFFACER TOUS LES ENVOIS — tout le contenu de `Paths.cache/devis-envois/` :
 * au démarrage, à chaque connexion, à la déconnexion, à la sortie de « Mes
 * devis », au démontage de la fiche d'un devis validé, à la préparation
 * suivante. Ne touche JAMAIS à
 * `devis-valides/` (les pages à ranger, qui doivent survivre) ni à
 * `devis-ouverts/`. Ne monte AUCUN compteur. Ne lève jamais ; rend le nombre
 * d'entrées trouvées.
 */
export function effacerLesEnvois() {
  let n = 0;
  try {
    const d = dossierDesEnvois();
    if (!d.exists) return 0;
    const entrees = d.list();
    n = entrees.length;
    for (const x of entrees) {
      try { x.delete(); } catch (e) { /* rien */ }
    }
  } catch (e) { /* rien */ }
  return n;
}

/**
 * EFFACER UN SEUL ENVOI — son dossier entier, SEULEMENT s'il a la forme
 * exacte `Paths.cache/devis-envois/<jeton>/` de cette application (aucun
 * « .. », aucun autre niveau, rien d'autre). Sinon rien. Ne lève jamais ;
 * rend 1 si un dossier a été effacé, sinon 0.
 */
export function effacerLeDossier(uri) {
  if (!dansLesEnvois(uri)) return 0;
  try {
    const d = new Directory(uri);
    if (!d.exists) return 0;
    d.delete();
    return 1;
  } catch (e) {
    return 0;
  }
}
