/**
 * Edge Function « compte » — fermer définitivement un compte.
 *
 * POURQUOI ELLE EXISTE
 * --------------------
 * Supprimer un compte d'authentification (`auth.users`) demande la CLÉ DE
 * SERVICE de Supabase. Cette clé donne tous les droits sur toute la base :
 * elle ne doit jamais se trouver dans l'application, où le code JavaScript
 * est lisible sur le téléphone. Même règle que pour la clé Anthropic.
 *
 * Le téléphone appelle donc cette fonction, et c'est elle — sur le serveur —
 * qui agit. Elle n'accepte qu'UNE chose : la suppression du compte de celui
 * qui appelle, identifié par son jeton. Jamais un identifiant passé dans la
 * requête : n'importe qui pourrait alors supprimer le compte de n'importe
 * qui.
 *
 * L'ORDRE COMPTE
 *   1. l'application appelle `preparer_suppression_compte()` (base de
 *      données) : ménage des données, anonymisation de ce qui concerne des
 *      tiers ;
 *   2. cette fonction supprime les FICHIERS du stockage — ils ne partent pas
 *      avec les lignes de la base, et un Kbis oublié dans un espace privé
 *      est exactement ce qu'on a promis d'effacer ;
 *   3. puis le compte d'authentification.
 *
 * DÉPLOIEMENT
 *   supabase functions deploy compte
 * Aucun secret à ajouter : SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont
 * fournis d'office à toute fonction Edge.
 */
import { createClient } from 'npm:@supabase/supabase-js@2.58.0';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });

/**
 * Les espaces de stockage où un compte peut avoir déposé des fichiers.
 *
 * `logos` (M2, section 54 de `schema.sql`) : l'espace PRIVÉ du logo de
 * l'entreprise. Aucune règle ne laisse son titulaire retirer un logo (le
 * fichier d'un logo retiré ou remplacé reste jusqu'ici) : c'est cette
 * fonction, avec la clé de service, qui le retire quand le compte part.
 * Elle est redéployée APRÈS la migration qui crée l'espace : avant, `list()`
 * sur un espace absent rendrait une erreur, désormais DITE (plus bas), à
 * chaque suppression de compte.
 *
 * `devis` (2c-3b, section 56) : l'espace PRIVÉ des documents des devis
 * validés, PLAT (`<pro_id>/<devis_id>.pdf`). Le compte qui part emporte ses
 * devis validés (la cascade de la base) ET leurs documents (ici).
 * Redéployée APRÈS la migration qui crée l'espace. Un artisan qui aurait
 * 1 000 devis validés rangés ou plus aurait un ménage incomplet, DIT
 * (`LIMITE_LISTE`, plus bas) : la pagination par `offset` est à faire avant
 * qu'un compte approche ce nombre.
 */
const ESPACES = ['avatars', 'bannieres', 'publications', 'documents', 'pieces-jointes', 'logos', 'devis'];

/**
 * Jusqu'où descendre dans les sous-dossiers.
 *
 * Six espaces sur sept sont PLATS : « <uid>/fichier.jpg » (`logos` compris,
 * depuis M2, et `devis`, depuis 2c-3b). Le septième, `pieces-jointes`, ne
 * l'est pas — une pièce jointe est rangée sous
 * « <uid>/<conversation>/fichier.pdf » (section 28 de `schema.sql`), parce
 * qu'il faut que DEUX personnes puissent la lire et que
 * la politique de sécurité doive retrouver la conversation.
 *
 * Et `list()` ne descend PAS tout seul : il rend les sous-dossiers comme
 * des entrées sans `id`. Sans cette récursion, les pièces jointes
 * resteraient en place après la fermeture d'un compte — un trou RGPD
 * invisible, puisque le compte, lui, disparaîtrait bien.
 *
 * Deux niveaux suffisent aujourd'hui ; la limite est là pour qu'une
 * arborescence inattendue ne fasse pas tourner la fonction sans fin.
 *
 * ET ELLE A DÉJÀ SERVI, LE 04/10/2026 — mal.
 * ------------------------------------------
 * Une extension lue dans une adresse `blob:` a rangé une pièce jointe sous
 * « <uid>/<conv>/devis.blob:http:/localhost:8097/<uuid> » : deux niveaux de
 * trop. La fonction a donc retourné la liste vide, répondu
 * `{"espace":"pieces-jointes","retires":0}` — et le fichier est resté
 * APRÈS la suppression du compte. Mesuré sur la vraie base.
 *
 * Le défaut est corrigé à sa source (`src/lib/types-fichiers.js`). Mais ce
 * jour-là, la limite a transformé un trou RGPD en réponse rassurante : elle
 * DIT désormais qu'elle s'est arrêtée (`tronque`), et l'appelant le reçoit.
 * Un ménage incomplet ne doit pas pouvoir ressembler à un ménage fait.
 */
const PROFONDEUR_MAX = 3;

/**
 * Combien d'entrées `list()` rend au plus, par dossier. Le stockage n'en
 * rend pas davantage d'un coup : un dossier qui en a AUTANT peut en avoir
 * plus, et la descente le DIT (`tronque`) au lieu de s'arrêter en silence
 * (M2, critique BS2). Une pagination par `offset` ferait mieux ; l'alarme
 * suffit pour des dossiers où un compte a quelques fichiers.
 */
const LIMITE_LISTE = 1000;

/**
 * Ce qu'une descente a trouvé, si elle est allée au bout, et l'erreur du
 * stockage si une liste a été REFUSÉE. Avant M2, une liste refusée rendait
 * « rien à retirer » : `{"retires":0}` sans erreur, alors que le dossier
 * n'avait même pas été lu — un ménage incomplet qui ressemblait à un ménage
 * fait (la leçon du 04/10/2026, ci-dessus, par une autre porte).
 */
type Descente = { chemins: string[]; tronque: boolean; erreur: string | null };

/** Les chemins de FICHIERS sous un dossier, en descendant les sous-dossiers. */
async function listerFichiers(
  admin: ReturnType<typeof createClient>,
  espace: string,
  prefixe: string,
  profondeur = 0,
): Promise<Descente> {
  if (profondeur >= PROFONDEUR_MAX) return { chemins: [], tronque: true, erreur: null };
  const { data, error } = await admin.storage.from(espace).list(prefixe, { limit: LIMITE_LISTE });
  if (error || !data) {
    return {
      chemins: [],
      tronque: true,
      erreur: `La liste de « ${prefixe} » a été refusée par le stockage : ${error?.message ?? 'aucune réponse'}.`,
    };
  }

  const chemins: string[] = [];
  let tronque = data.length >= LIMITE_LISTE;
  let erreur: string | null = null;
  for (const entree of data) {
    const complet = `${prefixe}/${entree.name}`;
    /* Un DOSSIER se reconnaît à l'absence d'identifiant : Supabase le
       fabrique à la volée à partir des noms de fichiers, il n'a pas de
       ligne à lui. */
    if (entree.id) { chemins.push(complet); continue; }
    const dessous = await listerFichiers(admin, espace, complet, profondeur + 1);
    chemins.push(...dessous.chemins);
    if (dessous.tronque) tronque = true;
    if (dessous.erreur && !erreur) erreur = dessous.erreur;
  }
  return { chemins, tronque, erreur };
}

/**
 * Vide le dossier d'un utilisateur dans un espace de stockage.
 *
 * La convention du projet : chaque fichier est rangé sous « <uid>/… ». Une
 * erreur ici n'interrompt pas la suppression du compte — mieux vaut un
 * fichier orphelin qu'un compte à moitié fermé — mais elle est renvoyée,
 * pour qu'on sache quoi nettoyer.
 */
async function viderEspace(admin: ReturnType<typeof createClient>, espace: string, uid: string) {
  const { chemins, tronque, erreur: erreurListe } = await listerFichiers(admin, espace, uid);

  /* LE DOSSIER N'A PAS ÉTÉ LU EN ENTIER : une liste refusée, une
     arborescence plus profonde que prévu, ou un dossier de 1 000 entrées ou
     plus. On le dit, même si on n'a rien trouvé à retirer. C'est exactement
     le cas qui, le 04/10/2026, ressemblait à un ménage fait. */
  const reste = erreurListe
    ? `${erreurListe} Des fichiers peuvent rester : à retirer à la main dans Supabase → Storage.`
    : tronque
      ? `Le dossier « ${uid} » n’a pas pu être lu en entier : des sous-dossiers dépassent ${PROFONDEUR_MAX} niveaux, `
        + `ou un dossier compte ${LIMITE_LISTE} entrées ou plus. Des fichiers peuvent rester : `
        + 'à retirer à la main dans Supabase → Storage.'
      : null;

  if (chemins.length === 0) return { espace, retires: 0, erreur: reste };

  const { error: erreurSuppression } = await admin.storage.from(espace).remove(chemins);
  return {
    espace,
    retires: erreurSuppression ? 0 : chemins.length,
    erreur: erreurSuppression?.message ?? reste,
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Méthode non autorisée' }, 405);

  const url = Deno.env.get('SUPABASE_URL');
  const cleService = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !cleService) {
    return json({
      error: 'La fonction n’est pas correctement configurée côté serveur.',
    }, 500);
  }

  /* L'identité vient du JETON, et de nulle part ailleurs. C'est tout ce qui
     empêche quelqu'un de supprimer le compte d'un autre. */
  const autorisation = req.headers.get('Authorization') ?? '';
  const jeton = autorisation.replace(/^Bearer\s+/i, '').trim();
  if (!jeton) return json({ error: 'Aucune session : reconnectez-vous.' }, 401);

  const admin = createClient(url, cleService, { auth: { persistSession: false } });

  const { data: { user }, error: erreurJeton } = await admin.auth.getUser(jeton);
  if (erreurJeton || !user) {
    return json({ error: 'Session expirée : reconnectez-vous avant de supprimer le compte.' }, 401);
  }

  let corps: { action?: string } = {};
  try { corps = await req.json(); } catch { corps = {}; }
  if (corps.action !== 'supprimer') return json({ error: 'Action inconnue.' }, 400);

  const fichiers = [];
  for (const espace of ESPACES) {
    const resultat = await viderEspace(admin, espace, user.id);
    /* Un espace en échec se lit AUSSI dans les journaux de la fonction
       (Supabase → Edge Functions → compte → Logs), pas seulement sur le
       téléphone de celui qui part — qui n'a plus de compte pour le redire.
       Ni nom ni adresse : l'identifiant du compte, l'espace et le motif. */
    if (resultat.erreur) console.error(`Ménage incomplet, espace « ${espace} » :`, resultat.erreur);
    fichiers.push(resultat);
  }

  const { error: erreurSuppression } = await admin.auth.admin.deleteUser(user.id);
  if (erreurSuppression) {
    console.error('Suppression du compte impossible :', erreurSuppression);
    return json({
      error: 'Vos données ont été supprimées, mais le compte de connexion n’a pas pu être fermé.',
      fichiers,
    }, 500);
  }

  return json({ supprime: true, fichiers });
});
