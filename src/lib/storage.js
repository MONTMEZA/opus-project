/**
 * Envoi de fichiers vers Supabase Storage.
 *
 * Plusieurs espaces, avec des règles différentes (voir schema.sql) :
 *   avatars, bannieres, publications -> publics
 *   documents                        -> privés (Kbis, assurance)
 *   pieces-jointes                   -> privés (messagerie)
 *   logos                            -> privé (le logo de « Mon entreprise »,
 *                                       qui ne s'imprime que sur les devis : M2)
 *
 * Chaque fichier est rangé dans un dossier portant l'identifiant de son
 * propriétaire : <uid>/<nom>. C'est ce qui permet à la base de savoir à qui
 * il appartient, et d'interdire à quiconque d'écraser les fichiers d'un autre.
 *
 * DEUX CHEMINS D'ENVOI, et la différence compte
 * ---------------------------------------------
 * Une photo pèse 2 Mo : la charger en mémoire ne pose aucun problème. Une
 * vidéo de 30 secondes en pèse 60 : la charger entièrement dans un tableau
 * d'octets fait ramer le téléphone, et peut simplement échouer sans rien
 * dire. C'est ce qui faisait échouer la publication d'un clip.
 *
 * Sur téléphone, les fichiers partent donc en flux continu
 * (`File.upload`, qui lit le fichier morceau par morceau et rend la
 * progression). Sur le web, où cette API n'existe pas, on garde la lecture
 * en mémoire — les fichiers y sont choisis depuis un ordinateur, et la
 * mémoire y est moins comptée.
 */
/* POURQUOI CES IMPORTS SONT EN HAUT, ET PLUS `await import(...)`
   --------------------------------------------------------------
   Un `await import()` n'est pas un import : sur téléphone, c'est Metro qui
   DÉCOUPE le paquet et va chercher le morceau manquant auprès du serveur
   de développement, au moment où la ligne s'exécute. Si la liaison a été
   perdue entre-temps — veille du téléphone, Wi-Fi qui bouge, serveur
   redémarré —, l'envoi échoue sur une erreur venue des entrailles d'Expo,
   qui ne parle ni du fichier ni du réseau.

   C'est très probablement ce qu'a vu le propriétaire le 01/10/2026 :
   « envoi de la photo de profil impossible : cannot read property
   'reload' of undefined ». `reload` n'existe nulle part dans ce projet ;
   il vient du mécanisme de découpage d'Expo.

   Et ça explique l'épisode du 29/09, resté sans explication : la photo de
   profil qui refusait de s'enregistrer, puis qui a remarché après un
   `npm start -- --clear` — sans qu'aucune correction n'ait touché à
   l'envoi. Un paquet redécoupé proprement, et le morceau redevient
   joignable.

   Ces modules sont des dépendances DIRECTES du projet : ils sont dans le
   paquet de toute façon. Les charger en haut ne coûte rien et retire
   entièrement ce mécanisme du chemin d'un envoi. */
import { Platform } from 'react-native';
import { File, UploadType } from 'expo-file-system';
import { supabase, hasSupabase, SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase';
import { TAILLE_MAX_MO } from './media';

/* LE CALCUL DE L'EXTENSION VIT DANS SON PROPRE FICHIER, qui n'importe
   rien — c'est ce qui permet au contrôle de le FAIRE TOURNER. Il était
   ici, et il lisait l'extension dans l'ADRESSE du fichier : une adresse
   `blob:` n'en contient aucune, et l'extension devenait l'adresse
   entière. Toute l'histoire est dans `types-fichiers.js`. */
import { typeDeFichier } from './types-fichiers';
import { LIMITE_DU_LOGO_OCTETS } from './logo';
/* 2c-3b-4b (plan v2 §C.2) : le document d'un devis validé. Trois fichiers
   purs, sans cycle avec celui-ci : le chemin du document (`devis.js`, la
   SEULE écriture de `<entreprise>/<devis>.pdf`) et la lecture d'un « déjà
   là » du stockage (`estDejaLa`, dans `devis.js` pour que `node` la FASSE
   TOURNER : ce fichier-ci charge React Native), la limite de l'espace
   `devis` (`validation-devis.js`, la même que celle de la chaîne), et la
   phrase française d'un refus (`erreurs.js`, qui n'importe rien). */
import { cheminDuDocument, estDejaLa } from './devis';
import { TAILLE_MAX_DU_DOCUMENT } from './validation-devis';
import { messageClair } from './erreurs';

function tropLourd(octets) {
  const mo = octets / (1024 * 1024);
  return new Error(
    `Fichier trop lourd : ${mo.toFixed(0)} Mo, pour ${TAILLE_MAX_MO} Mo maximum. `
    + 'Filmez une séquence plus courte, ou choisissez une vidéo plus légère.',
  );
}

/**
 * Envoie un fichier et renvoie son adresse.
 * Pour un espace public, c'est une URL affichable directement.
 * Pour les documents (privés), c'est le chemin interne : il faudra demander
 * une adresse temporaire à Supabase pour les consulter.
 *
 * `onProgress` reçoit un nombre entre 0 et 1 (téléphone uniquement).
 */
/** Les espaces qui ne rendent jamais d'adresse publique. */
export const ESPACES_PRIVES = ['documents', 'pieces-jointes', 'logos', 'devis'];

export async function envoyerFichier({
  uri, bucket, nom, userId, onProgress, nomOrigine = null, typeMime = null,
  onTaille = null,
}) {
  if (!hasSupabase) return uri;           // mode démo : on garde l'adresse locale
  if (!uri || !userId) return null;

  /* LE NOM D'ORIGINE PASSE AVANT L'ADRESSE, et c'est tout le correctif du
     04/10/2026 : `devis.pdf` dit ce qu'il est, `blob:http://localhost:8097/…`
     ne dit rien. L'appelant qui connaît le nom choisi par l'utilisateur le
     donne ; les autres (avatar, bannière, publication) ne passent rien et
     retrouvent exactement l'ancien comportement. */
  const { ext, type } = typeDeFichier(nomOrigine || uri, typeMime);
  const chemin = `${userId}/${nom}-${Date.now()}.${ext}`;

  /* `onTaille` REND LE POIDS RÉEL DU FICHIER ENVOYÉ, et il est déjà
     calculé des deux côtés pour le contrôle de taille : c'est gratuit.
     Sans lui, l'appelant doit le redemander — et `poidsDe()` ne répond
     rien au navigateur, où `expo-file-system` n'a pas de fichiers. Mesuré
     le 04/10/2026 : une photo réduite à 1,3 Mo était rangée en base comme
     pesant 5,9 Mo, et la bulle l'affichait. Un chiffre faux, pour
     toujours. */
  if (Platform.OS === 'web') {
    await envoiWeb({ uri, bucket, chemin, type, onTaille });
  } else {
    await envoiTelephone({ uri, bucket, chemin, type, onProgress, onTaille });
  }

  /* LES ESPACES PRIVÉS rendent le CHEMIN, pas une adresse : il n'y a pas
     d'adresse publique à publier, et en fabriquer une donnerait un lien
     mort. L'écran demande une adresse signée au moment de l'ouverture.
     `pieces-jointes` s'est ajouté le 04/10/2026 (section 28) — l'oublier
     ici aurait rangé une URL inutilisable dans chaque message. */
  if (ESPACES_PRIVES.includes(bucket)) return chemin;
  const { data } = supabase.storage.from(bucket).getPublicUrl(chemin);
  return data.publicUrl;
}

/** Web : lecture en mémoire, puis envoi par le client Supabase. */
async function envoiWeb({ uri, bucket, chemin, type, onTaille }) {
  const reponse = await fetch(uri);
  const octets = new Uint8Array(await reponse.arrayBuffer());
  if (octets.length > TAILLE_MAX_MO * 1024 * 1024) throw tropLourd(octets.length);
  if (onTaille) onTaille(octets.length);

  /* `upsert: false`, ET C'EST UNE RÈGLE DE LA BASE (lot S-a, 25/10/2026) :
     depuis ce jour, plus personne ne remplace un fichier rangé — ni une
     pièce jointe envoyée à quelqu'un, ni un Kbis déjà validé. Le chemin
     porte l'heure à la milliseconde, donc un envoi normal ne tombe jamais
     sur un fichier existant ; s'il y tombait, Supabase répond 409 et
     `messageClair()` le dit en français. */
  const { error } = await supabase.storage.from(bucket).upload(chemin, octets, {
    contentType: type,
    upsert: false,
  });
  if (error) throw error;
}

/**
 * Téléphone : envoi en flux continu vers l'API REST de Storage.
 *
 * On n'utilise pas le client Supabase ici : il attend les octets en mémoire,
 * ce qu'on cherche précisément à éviter. On parle donc directement à
 * l'endpoint, avec le jeton de la session en cours.
 */
async function envoiTelephone({ uri, bucket, chemin, type, onProgress, onTaille }) {
  /* CHAQUE ÉTAPE PORTE SON NOM
     --------------------------
     Un envoi qui échoue depuis un téléphone ne se reproduit pas dans le
     conteneur où je travaille : la seule chose dont je dispose, c'est le
     message que voit le propriétaire. Quand il disait seulement « envoi
     impossible », il fallait deviner laquelle des quatre étapes avait
     lâché — et deux fois, on a deviné faux.

     Les étapes ne coûtent rien et transforment un message inutile en
     indication. `etape()` enveloppe l'erreur sans la perdre : la cause
     d'origine reste écrite à la fin. */
  const etape = async (nom, action) => {
    try {
      return await action();
    } catch (e) {
      const cause = (e && e.message) || String(e);
      /* Déjà nommée par un appel plus profond : on ne rempile pas. */
      if (cause.startsWith('[')) throw e;
      throw new Error(`[${nom}] ${cause}`);
    }
  };

  const fichier = await etape('lecture du fichier', async () => new File(uri));

  const taille = await etape('taille du fichier', async () => fichier.size || 0);
  if (taille > TAILLE_MAX_MO * 1024 * 1024) throw tropLourd(taille);
  if (onTaille && taille) onTaille(taille);

  const session = await etape('session', async () => {
    const { data } = await supabase.auth.getSession();
    return data.session;
  });
  if (!session) throw new Error('Session expirée. Reconnectez-vous et réessayez.');

  const url = `${SUPABASE_URL}/storage/v1/object/${bucket}/${encodeURI(chemin)}`;
  const resultat = await etape('envoi vers Supabase', async () => fichier.upload(url, {
    httpMethod: 'POST',
    uploadType: UploadType.BINARY_CONTENT,
    mimeType: type,
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      apikey: SUPABASE_ANON_KEY,
      // Le Content-Type est posé ICI, explicitement, et pas seulement par
      // l'option mimeType ci-dessus : vérifié sur la vraie base, Supabase
      // enregistrait sinon « application/octet-stream ». Une vidéo servie
      // sous ce type n'est plus reconnue comme une vidéo par le lecteur :
      // elle se télécharge en entier avant de démarrer, au lieu de se lire
      // au fil de l'eau. C'est ce qui la rendait si lente à apparaître.
      'Content-Type': type,
      // PAS d'en-tête `x-upsert` : la base ne laisse plus remplacer un
      // fichier rangé (lot S-a). Sans lui, Supabase crée, ou répond 409.
      'cache-control': 'max-age=3600',
    },
    onProgress: onProgress
      ? ({ bytesSent, totalBytes }) => {
          if (totalBytes > 0) onProgress(bytesSent / totalBytes);
        }
      : undefined,
  }));

  if (resultat.status >= 400) {
    /* Le corps de la réponse porte le vrai motif : limite de taille du
       projet, espace saturé, règle refusée. L'afficher évite de chercher. */
    let motif = `Erreur ${resultat.status}`;
    try {
      const json = JSON.parse(resultat.body);
      motif = json.message || json.error || motif;
    } catch (e) { /* réponse non JSON : on garde le code */ }
    throw new Error(`Envoi refusé par Supabase : ${motif}`);
  }
}

/**
 * Adresse temporaire pour consulter un fichier privé (1 heure par défaut).
 * Utilisée pour que l'artisan puisse relire le justificatif qu'il a envoyé —
 * et, depuis M2, son logo (`espace` = `'logos'`). L'espace est NOMMÉ par
 * l'appelant, parmi les espaces privés : une adresse signée dans le mauvais
 * espace rendrait « Object not found », jamais le fichier d'un autre.
 */
export async function adresseTemporaire(chemin, secondes = 3600, espace = 'documents') {
  if (!hasSupabase || !chemin) return null;
  if (!ESPACES_PRIVES.includes(espace)) throw new Error(`adresseTemporaire : espace non privé (${String(espace)})`);
  const { data, error } = await supabase.storage
    .from(espace).createSignedUrl(chemin, secondes);
  if (error) throw error;
  return data.signedUrl;
}

/**
 * LIRE LES OCTETS DU LOGO, au moment de l'aperçu (M2, cahier §4.1) — un seul
 * chemin pour l'iPhone et le navigateur, AUCUN fichier dans le cache :
 *   1. une adresse signée de 60 s dans l'espace privé `logos` (elle ne quitte
 *      jamais l'application) ; en démonstration, l'adresse LOCALE gardée à
 *      côté du chemin (`adresse`, cahier §5.4) ;
 *   2. `fetch` puis `blob()` ; un statut hors 2xx → `echec: 'telechargement'` ;
 *   3. LA TAILLE AVANT TOUT ENCODAGE (BS6) : au-delà de la limite de l'espace
 *      (`LIMITE_DU_LOGO_OCTETS`, 2 Mio) → `echec: 'taille'`, sans rien
 *      encoder — un fichier plus lourd entré par un client modifié ne fait
 *      pas encoder 3 Mo sous Hermes ;
 *   4. `FileReader.readAsDataURL` (natif dans React Native 0.86), puis la
 *      partie après la première virgule.
 * Rend `{ chemin, base64 }`, ou `{ chemin, echec }` — JAMAIS une erreur :
 * un logo qui n'a pas pu être lu ne refuse pas l'aperçu (la page est celle
 * d'un devis sans logo, l'écran le dit, A9). Le TYPE se décide ensuite par
 * les octets (`faitsDuLogo`), jamais par l'extension du chemin.
 */
export async function lireLeLogo(chemin, { adresse = null } = {}) {
  if (typeof chemin !== 'string' || !chemin) return { chemin: chemin ?? null, echec: 'sans_chemin' };
  let url = typeof adresse === 'string' && adresse ? adresse : null;
  if (!url) {
    if (!hasSupabase) return { chemin, echec: 'demonstration' };
    try {
      const { data, error } = await supabase.storage.from('logos').createSignedUrl(chemin, 60);
      /* UN FICHIER ABSENT N'EST PAS UNE PANNE DU RÉSEAU (2c-3b-4b, plan v2
         §C.2, PAGE-10) : le stockage répond « Object not found » (un 404 dans
         le corps, `statusCode`), et « refaites l’aperçu » échouerait toujours.
         `introuvable` renvoie à « Mon entreprise » (`logoAChoisir`) ; les
         autres échecs de l'adresse restent `adresse` (le réseau). Rien ne
         change pour l'aperçu : un logo qui n'a pas pu être lu ne le refuse
         jamais (A9). */
      if (error && logoIntrouvable(error)) return { chemin, echec: 'introuvable' };
      if (error || !data || !data.signedUrl) return { chemin, echec: 'adresse' };
      url = data.signedUrl;
    } catch (e) {
      return { chemin, echec: logoIntrouvable(e) ? 'introuvable' : 'adresse' };
    }
  }
  let blob;
  try {
    const reponse = await fetch(url);
    if (!reponse.ok) return { chemin, echec: 'telechargement' };
    blob = await reponse.blob();
  } catch (e) {
    return { chemin, echec: 'telechargement' };
  }
  /* La taille, D'ABORD : rien n'est encodé au-delà de la limite (BS6). */
  const taille = blob && typeof blob.size === 'number' ? blob.size : -1;
  if (!(taille > 0) || taille > LIMITE_DU_LOGO_OCTETS) return { chemin, echec: 'taille' };
  try {
    const enDataUrl = await lireEnDataUrl(blob);
    const virgule = enDataUrl.indexOf(',');
    if (virgule < 0) return { chemin, echec: 'lecture' };
    return { chemin, base64: enDataUrl.slice(virgule + 1) };
  } catch (e) {
    return { chemin, echec: 'lecture' };
  }
}

/* `FileReader.readAsDataURL`, en promesse. */
function lireEnDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const lecteur = new FileReader();
    lecteur.onload = () => resolve(typeof lecteur.result === 'string' ? lecteur.result : '');
    lecteur.onerror = () => reject(lecteur.error || new Error('lecture du logo'));
    lecteur.readAsDataURL(blob);
  });
}

/* Une erreur de l'adresse signée qui dit « ce fichier n'existe pas » : un
   404 rendu par le stockage (dans le corps, `statusCode`, ou en statut), ou
   son message, « Object not found ». Jamais « Bucket not found » (un espace
   absent n'est pas un fichier absent). */
function logoIntrouvable(e) {
  if (!e || typeof e !== 'object') return false;
  const message = String(e.message || '').toLowerCase();
  if (message.includes('bucket not found')) return false;
  return String(e.statusCode) === '404' || e.status === 404 || message.includes('object not found');
}

/* Le délai de l'envoi du document : une minute (plan v2 §C.2). Au-delà,
   l'envoi est ARRÊTÉ (`AbortController`), et l'écran dit qu'il s'est coupé :
   « Ranger le document » le renverra. */
const DELAI_ENVOI_DU_DOCUMENT = 60000;

/**
 * ENVOYER LE DOCUMENT D'UN DEVIS VALIDÉ DANS L'ESPACE PRIVÉ `devis`
 * (2c-3b-4b, plan v2 §C.2) — au chemin EXACT `<entreprise>/<devis>.pdf`
 * (`cheminDuDocument`), le seul que la règle d'envoi de l'espace accepte, et
 * le seul que `ranger_le_document` relit.
 *
 * JAMAIS par `envoyerFichier` ni `envoiTelephone` : leur nom
 * (`<uid>/<nom>-<heure>.<ext>`) serait refusé par la règle de l'espace, et
 * leur session d'ARRIÈRE-PLAN (le réglage par défaut d'`expo-file-system`
 * 57) ne rend pas la main hors ligne (S63 quater). Ici :
 *   - la taille est jugée AVANT l'envoi : au-delà de 10 485 760 octets (la
 *     limite de l'espace), rien ne part (`tropLourd`) ;
 *   - un POST — créer, jamais remplacer —, SANS en-tête `x-upsert` (le même
 *     nom une seconde fois est REFUSÉ, jamais écrasé : STO-2), avec un
 *     `Content-Type` EXACTEMENT `application/pdf` (STO-3 : un
 *     « application/pdf; charset=binary » serait accepté par l'espace et
 *     refusé par `ranger_le_document`), et `cache-control: no-cache` ;
 *   - au téléphone, une session de PREMIER PLAN, arrêtée au bout d'une
 *     minute.
 *
 * Rend :
 *   - `{ ok: true }` : le fichier est envoyé ;
 *   - `{ ok: true, dejaLa: true }` : le stockage dit qu'il est DÉJÀ là
 *     (`estDejaLa`) — un envoi précédent dont la réponse s'est perdue ;
 *     `ranger_le_document` relira l'objet et l'enregistrera (G-2) ;
 *   - `{ ok: false, tropLourd: true, raison: 'trop_lourd' }` ;
 *   - `{ ok: false, refus: true, phrase }` : le stockage a REFUSÉ (403, 413,
 *     415…) — la phrase de `messageClair`, ou « Erreur <statut> » quand le
 *     corps est illisible ; renvoyer le même fichier rendrait le même refus ;
 *   - `{ ok: false, coupure: true }` : le réseau, ou le délai d'une minute ;
 *   - `{ ok: false, refus: true, phrase: 'Session expirée…' }` sans session.
 * Ne lève jamais.
 */
export async function envoyerLeDocumentDuDevis({ uri, proId, devisId, octets } = {}) {
  if (!hasSupabase || Platform.OS === 'web') {
    /* Au navigateur, aucun document n'est fabriqué (il se fabrique et se
       range sur l'iPhone) ; en démonstration, il n'y a pas d'espace. */
    return { ok: false, refus: true, phrase: null };
  }
  if (Number.isFinite(octets) && octets > TAILLE_MAX_DU_DOCUMENT) return { ok: false, tropLourd: true, raison: 'trop_lourd' };
  if (typeof uri !== 'string' || !uri || proId == null || proId === '' || typeof devisId !== 'string' || !devisId) {
    return { ok: false, refus: true, phrase: null };
  }
  let fichier;
  try {
    fichier = new File(uri);
    const taille = fichier.size || 0;
    if (taille > TAILLE_MAX_DU_DOCUMENT) return { ok: false, tropLourd: true, raison: 'trop_lourd' };
  } catch (e) {
    return { ok: false, refus: true, phrase: messageClair(e) };
  }
  let session = null;
  try {
    const { data } = await supabase.auth.getSession();
    session = data ? data.session : null;
  } catch (e) {
    return { ok: false, coupure: true };
  }
  if (!session) return { ok: false, refus: true, phrase: 'Session expirée. Reconnectez-vous et réessayez.' };

  const url = `${SUPABASE_URL}/storage/v1/object/devis/${encodeURI(cheminDuDocument(proId, devisId))}`;
  const controle = typeof AbortController === 'function' ? new AbortController() : null;
  const minuteur = controle ? setTimeout(() => { try { controle.abort(); } catch (e) { /* rien */ } }, DELAI_ENVOI_DU_DOCUMENT) : null;
  let resultat;
  try {
    resultat = await fichier.upload(url, {
      httpMethod: 'POST',
      uploadType: UploadType.BINARY_CONTENT,
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        apikey: SUPABASE_ANON_KEY,
        'Content-Type': 'application/pdf',
        'cache-control': 'no-cache',
      },
      sessionType: 'foreground',
      signal: controle ? controle.signal : undefined,
    });
  } catch (e) {
    return { ok: false, coupure: true };
  } finally {
    if (minuteur) clearTimeout(minuteur);
  }
  const statut = resultat && Number(resultat.status);
  if (Number.isFinite(statut) && statut >= 200 && statut < 300) return { ok: true };
  const corps = resultat ? resultat.body : null;
  if (estDejaLa(statut, corps)) return { ok: true, dejaLa: true };
  return { ok: false, refus: true, phrase: messageClair(erreurDuStockage(statut, corps)) };
}

/* Le refus du stockage, en erreur lisible par `messageClair` : son message
   (`message`, sinon `error`) et son code (`statusCode` du corps, sinon le
   statut HTTP) — ou « Erreur <statut> » quand le corps ne se lit pas. */
function erreurDuStockage(statut, corps) {
  let c = corps;
  if (typeof c === 'string') {
    try {
      c = JSON.parse(c);
    } catch (e) {
      c = null;
    }
  }
  const lu = c && typeof c === 'object' && !Array.isArray(c) ? c : null;
  const message = lu && (typeof lu.message === 'string' && lu.message.trim() ? lu.message
    : (typeof lu.error === 'string' && lu.error.trim() ? lu.error : null));
  if (!message) return Object.assign(new Error(`Erreur ${statut}`), { statusCode: String(statut) });
  return Object.assign(new Error(message), {
    statusCode: lu.statusCode !== undefined && lu.statusCode !== null ? String(lu.statusCode) : String(statut),
  });
}

/** Vrai si l'adresse pointe encore vers un fichier local, pas encore envoyé. */
export function estFichierLocal(uri) {
  return !!uri && !uri.startsWith('http');
}
