/**
 * LES QUATRE ÉTATS QU'ON OUBLIE : vide, en cours, cassé, et SANS RÉSEAU.
 *
 * CE QUE L'AUDIT DU 01/10/2026 A TROUVÉ
 * ------------------------------------
 * L'application savait très bien dire « ça a marché ». Elle ne savait pas
 * dire le reste :
 *
 *   - **elle mentait en mode démonstration.** Sans fichier `.env`,
 *     `api.js` remplace chaque écriture par rien — et l'écran répondait
 *     « Votre publication est en ligne ». `api.mode` valait `'demo'`
 *     depuis le début et n'était LU nulle part. C'est la panne qui a
 *     laissé passer le format `montage` refusé par la base pendant
 *     plusieurs jours ;
 *   - **un échec s'affichait en vert, avec une coche** — trois appels à
 *     `showBanner` sans le drapeau d'erreur ;
 *   - **les messages d'erreur sortaient en anglais**, tels que Supabase les
 *     écrit. La traduction existait, enfermée dans `AuthScreen.js` ;
 *   - **sans réseau, l'application renvoyait à « Choisissez votre
 *     profil »** : un artisan déjà connecté se retrouvait devant l'écran
 *     d'accueil comme s'il n'avait pas de compte ;
 *   - **un message qui n'était pas parti ressemblait à un message envoyé** ;
 *   - **la fiche d'un artisan annonçait « Aucun avis »** pendant qu'elle
 *     chargeait — sur un artisan qui en a trente ;
 *   - **tirer vers le bas ne faisait rien**, sauf sur le fil.
 *
 * Aucun de ces défauts ne faisait planter quoi que ce soit. C'est bien le
 * problème : ils se voient à l'usage, jamais dans un journal d'erreurs.
 *
 *   npm run verifier-etats
 */
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

let echecs = 0;
const verifier = (nom, ok, detail = '') => {
  if (ok) { console.log(`  ✔ ${nom}`); return; }
  echecs += 1;
  console.error(`  ✘ ${nom}${detail ? `\n      ${detail}` : ''}`);
};

const fichiers = execFileSync('git',
  /* `--others` : un fichier NEUF, pas encore ajouté à git, échappait à
     tous les contrôles — constaté le 02/10/2026 avec `Ouverture.js`,
     qui est passé vert sans jamais avoir été lu. */
  ['ls-files', '--cached', '--others', '--exclude-standard', 'src'], { encoding: 'utf8' })
  .split('\n').filter((f) => f.endsWith('.js'));
const lire = (f) => readFileSync(f, 'utf8');
/* Un contrôle qui lit du code retire d'abord les commentaires : sinon il
   accuse la documentation qui EXPLIQUE le défaut (CLAUDE.md, lot 8). */
const sansCommentaires = (c) => c.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{\s*\}/g, '')
  .replace(/^\s*\/\/.*$/gm, '');
const app = lire('src/OpusApp.js');
const ui = lire('src/components/ui.js');

console.log('\nLe mode démonstration ne peut plus se faire passer pour la réalité');
{
  verifier('une bande permanente le dit', /export function BandeDemo/.test(ui));
  verifier('…et elle est posée dans l’application',
    /<BandeDemo visible=\{api\.mode === 'demo'\}/.test(app),
    'src/OpusApp.js — `api.mode` était calculé puis jamais lu');
  verifier('le message de publication dit la vérité selon le mode',
    /api\.mode === 'demo' \? \{[\s\S]{0,400}rien n’est enregistré/.test(app),
    '« Votre publication est en ligne » était FAUX sans .env');
}

console.log('\nUn échec ne s’affiche plus comme une réussite');
{
  /* `showBanner` sans second argument sort en VERT, avec une coche. Un
     message qui annonce un échec ne doit jamais passer par là. */
  const suspects = [...app.matchAll(/showBanner\(([^;]*?)\);/gs)]
    .map((m) => m[1])
    .filter((arg) => /non enregistr|impossible|échou|echou|erreur|pas pu/i.test(arg));
  verifier('aucun échec annoncé par `showBanner`',
    suspects.length === 0,
    suspects.map((x) => x.replace(/\s+/g, ' ').slice(0, 90)).join('\n      '));
}

console.log('\nLes erreurs sont en français, et disent quoi faire');
{
  verifier('`src/lib/erreurs.js` existe', fichiers.includes('src/lib/erreurs.js'));
  const err = lire('src/lib/erreurs.js');
  verifier('le cas du RÉSEAU est traité', /estUnProblemeDeReseau/.test(err)
    && /pas de connexion/i.test(err));
  verifier('le cas de la SESSION EXPIRÉE est traité', /estUneSessionExpiree/.test(err));
  verifier('une contrainte refusée renvoie à `schema.sql`',
    /violates check constraint/.test(err) && /schema\.sql/.test(err),
    'c’est la panne du format « montage » : la base refuse, personne ne sait pourquoi');
  verifier('le motif technique n’est jamais jeté quand on ne sait pas traduire',
    /return brut \? /.test(err));

  /* On cherche ce qui part À L'ÉCRAN, pas tout usage de `e.message`.
     `storage.js` s'en sert pour NOMMER l'étape qui a lâché
     (« [envoi vers Supabase] … ») — c'est l'inverse d'un message brut :
     ça enrichit la cause, et c'est `messageClair` qui l'affiche ensuite. */
  /* CE CONTRÔLE ÉTAIT AVEUGLE jusqu'au 09/12/2026. Il n'acceptait que deux
     écritures exactes (« ${e.message || e} », « (e && e.message) || ») et
     ne trouvait AUCUN fichier — pendant que `setErreurPublication(e.message
     || String(e))` montrait sur l'iPhone « Error: fetch failed: … » sous
     « La publication n'est pas partie ». Il relève désormais TOUT appel
     d'un afficheur d'erreur qui lit `e.message` (ou `err.`, `error.`) sans
     passer par `messageClair` ; chacun doit être dans une liste FERMÉE,
     avec sa raison et son NOMBRE exact. Un afficheur nouveau, ou un de
     plus dans un fichier déjà permis, fait rougir : on le traduit, ou on
     décide de le permettre, ici. */
  /* Relecture du 09/12 (CTL-1, CTL-2) : `String(e)`, `${e}` et `'…' + e`
     montrent la MÊME chose que `e.message` (« Error: fetch failed: … »),
     et un appel qui nomme `messageClair` n'est pas sûr pour autant
     (`messageClair(e) && e.message`, un ternaire) : aucune exclusion. */
  const AFFICHEURS = /\b(?:showErreur|showBanner|setErreur\w*|onErreur|setAiError|setAiMatchError)\([^;]{0,160}?(?:\b(?:e|err|error)\.message|String\(\s*(?:e|err|error)\s*\)|\$\{\s*(?:e|err|error)\s*\}|\+\s*(?:e|err|error)\b)/gs;
  const SELECTEUR = 'un sélecteur LOCAL (Photothèque, appareil photo, Fichiers) : ni réseau ni Supabase ; une photo iCloud hors ligne n’a pas été essayée';
  const ASSISTANT = 'une `ErreurAssistant`, déjà traduite par `messageDeFonctionEdge` (`ai.js`) ; une réponse coupée PENDANT sa lecture y reste brute (connu, docs/A-FAIRE.md)';
  const PERMIS = [
    ['src/components/FicheAssurance.js', "message: e.message", 1, SELECTEUR],
    ['src/components/FicheLabel.js', "message: e.message", 1, SELECTEUR],
    ['src/components/FicheSousTraitant.js', "message: e.message", 1, SELECTEUR],
    ['src/screens/PlaceProScreen.js', 'onErreur(e.message', 1, SELECTEUR],
    ['src/screens/DemandesScreen.js', 'onErreur(e.message', 1, SELECTEUR],
    ['src/screens/CreerScreen.js', 'onErreur(e.message', 1, `${SELECTEUR} (« proteger » n’enveloppe que les cinq sélecteurs de l’écran Publier)`],
    ['src/screens/ProfilEditScreen.js', 'onErreur(e.message', 4, SELECTEUR],
    ['src/screens/SosScreen.js', 'setErreurAdresse(e.message', 1, 'la phrase française du filet d’`OpusApp` (`e.champ === \'adresse\'`), rendue telle quelle'],
    ['src/screens/ProfilProScreen.js', 'setAiError(e && e.message', 1, ASSISTANT],
    ['src/OpusApp.js', 'setAiMatchError(e && e.message', 1, ASSISTANT],
  ];
  const trouves = [];
  fichiers.filter((f) => f !== 'src/lib/erreurs.js').forEach((f) => {
    const c = sansCommentaires(lire(f));
    for (const m of c.matchAll(AFFICHEURS)) trouves.push([f, m[0]]);
  });
  const nonPermis = trouves.filter(([f, t]) => !PERMIS.some(([pf, extrait]) => pf === f && t.includes(extrait)));
  verifier('plus aucun message d’erreur brut montré à l’utilisateur (hors de la liste fermée, chacun avec sa raison)',
    nonPermis.length === 0,
    `${nonPermis.map(([f, t]) => `${f} : ${t.replace(/\s+/g, ' ').slice(0, 90)}`).join(' | ')}\n      → passe par messageClair()`);
  const comptes = PERMIS.map(([pf, extrait, n]) => [pf, extrait, n,
    trouves.filter(([f, t]) => f === pf && t.includes(extrait)).length]);
  const fauxComptes = comptes.filter(([, , n, vu]) => n !== vu);
  verifier('…et chaque afficheur permis l’est pour son NOMBRE exact (un de plus ou un disparu fait rougir)',
    fauxComptes.length === 0,
    fauxComptes.map(([pf, extrait, n, vu]) => `${pf} « ${extrait} » : ${vu} au lieu de ${n}`).join(' | '));
  verifier('…et la publication qui échoue passe par messageClair (le défaut du 09/12)',
    /setErreurPublication\(messageClair\(e,/.test(sansCommentaires(app)));
  verifier('…et l’échec du chargement au DÉMARRAGE ne promet pas que « ce qui est déjà affiché reste lisible » (rien ne l’est)',
    /showErreur\(messageClair\(e, 'Chargement impossible', \{ rienAffiche: true \}\)\)/.test(sansCommentaires(app)));
}

console.log('\nSans réseau, l’application s’ouvre quand même');
{
  const api = lire('src/lib/api.js');
  verifier('le type de compte se lit dans les métadonnées, sans réseau',
    /user_metadata/.test(api) && /export async function sessionLocale/.test(api),
    'la requête qui cherchait le type de compte a besoin du réseau');
  verifier('on entre AVANT de charger',
    app.indexOf("setScreen('home');") < app.indexOf('api.loadAll()')
    && app.indexOf("await api.ensureSession(type);") < app.indexOf("setScreen('home');"),
    'sinon un échec de chargement renvoie à « Choisissez votre profil »');
  /* UNE REQUÊTE QUI NE REVIENT JAMAIS N'ATTEINT JAMAIS LE `catch`.
     Sans délai, l'application restait figée sur son squelette de démarrage
     pour toujours : l'écran avait l'air vivant, et on finissait par fermer
     l'application. Mesuré en coupant la liaison le 01/10/2026. */
  /* Le délai est désormais DANS `avecReprise`, qui l'applique aux deux
     essais. On vérifie donc les deux bouts : que le démarrage y passe, et
     qu'`avecReprise` s'appuie bien sur `avecDelai` — sinon la reprise
     aurait réintroduit l'attente infinie par la porte de derrière. */
  verifier('le démarrage porte un délai',
    /avecReprise\(\(\) => api\.loadAll\(\)/.test(app)
    && /avecDelai\(faire\(\), 12000, quoi\)/.test(lire('src/lib/erreurs.js')),
    'src/OpusApp.js — sinon une base muette fige l’application');
  verifier('la session se lit d’abord SANS réseau',
    /await api\.sessionLocale\(\)/.test(app) && /export async function sessionLocale/.test(lire('src/lib/api.js')),
    'le type de compte est dans les métadonnées, déjà sur le téléphone');
  verifier('et `setDemarrage(false)` est dans un `finally`',
    /finally \{[\s\S]{0,400}setDemarrage\(false\)/.test(app));

  verifier('une bande « pas de connexion » avec un bouton Réessayer',
    /export function BandeHorsLigne/.test(ui) && /onReessayer/.test(ui));
  verifier('…et elle est posée dans l’application',
    /<BandeHorsLigne/.test(app) && /raison=\{echecChargement\}/.test(app));
}

console.log('\nUn message qui n’est pas parti se voit, et se renvoie');
{
  verifier('chaque message porte son état',
    /etat: 'envoi'/.test(app) && /majEtat\('envoye'\)/.test(app) && /majEtat\('echec'\)/.test(app));
  verifier('on peut le renvoyer sans le retaper',
    /const renvoyerMessage/.test(app));
  const conv = lire('src/screens/ConversationScreen.js');
  verifier('la bulle le montre',
    /m\.etat === 'envoi'/.test(conv) && /m\.etat === 'echec'/.test(conv));
  verifier('et elle reste lisible en échec',
    /bubbleEchec/.test(conv),
    'griser au point de ne plus pouvoir relire serait pire');
}

console.log('\nOn ne dit pas « il n’y a rien » pendant qu’on cherche');
{
  const fiche = lire('src/screens/ProfilProScreen.js');
  verifier('la fiche d’un artisan attend d’être complète pour dire « aucun avis »',
    /\{charge && reviews\.length === 0/.test(fiche));
  verifier('…et montre la forme de ce qui arrive',
    /SqueletteAvis/.test(fiche) && /SquelettePortfolio/.test(fiche));
  verifier('le drapeau vient de l’application',
    /charge=\{!!pros\[viewedProId\]\.portfolioCharge\}/.test(app));
}

console.log('\nTirer vers le bas marche partout');
{
  const ecrans = [
    'src/screens/HomeScreen.js',
    'src/screens/NotificationsScreen.js',
    'src/screens/MessagesScreen.js',
    'src/screens/DemandesScreen.js',
    'src/screens/PlaceProScreen.js',
  ];
  ecrans.forEach((f) => {
    verifier(`${f.split('/').pop()} se rafraîchit`, /RefreshControl/.test(lire(f)));
  });
  verifier('un rafraîchissement réussi éteint la bande « pas de connexion »',
    /const rafraichirEcran[\s\S]{0,900}setEchecChargement\(null\)/.test(app));
}

console.log('\nLe bandeau d’erreur reste lisible');
{
  /* LE PIÈGE : un composant animé de Reanimated ignore SILENCIEUSEMENT un
     style en forme de fonction. Le bandeau s'est retrouvé sans aucun style
     — texte blanc sur fond beige — et c'est le seul canal par lequel
     l'application parle. Trouvé en coupant le réseau, pas en lisant. */
  verifier('aucun style en forme de fonction sur un composant animé',
    !/<Animated\.\w+[^>]*style=\{\(\{ pressed \}\)/s.test(ui)
    && !/<BandeauAnime[^>]*style=\{\(\{ pressed \}\)/s.test(ui),
    'src/components/ui.js — Reanimated ignore `style={({pressed}) => …}` sans rien dire');
  verifier('le bandeau garde son fond', /style=\{s\.bannerPort\}/.test(ui)
    && /\[s\.banner, erreur && s\.bannerErreur/.test(ui));
}

console.log('\nUne photo qui ne charge pas ne laisse plus un trou');
{
  const media = lire('src/components/Media.js');
  verifier('il y a une matière sous la photo', /backgroundColor: C\.line \}, style\]/.test(media));
  verifier('et la vue n’est pas réutilisée pour la voisine', /recyclingKey=\{media\}/.test(media));
}

console.log('\nUn serveur qui se réveille n’est pas un serveur en panne');
{
  /* Constaté le 02/10/2026 sur la vraie base : la couche API de Supabase a
     redémarré pendant que le propriétaire essayait l'application. Aucune
     requête refusée, personne au bout du fil — et « Le chargement a
     échoué ». Rouvrir l'application a suffi ; or rouvrir, côté réseau,
     c'est exactement redemander. On le fait donc tout seul, UNE fois.
     Ce contrôle ne lit pas le code : il FAIT TOURNER la fonction. */
  const { avecReprise } = await import('../src/lib/erreurs.js');
  const app = lire('src/OpusApp.js');

  verifier('le démarrage passe par `avecReprise`',
    /const data = await avecReprise\(\(\) => api\.loadAll\(\)/.test(app),
    'src/OpusApp.js — sinon un redémarrage du serveur ressemble à une panne');

  let n = 0;
  const r = await avecReprise(() => {
    n += 1;
    return n === 1 ? Promise.reject(new Error('Failed to fetch')) : Promise.resolve('le fil');
  }, { pause: 60 });
  verifier('un échec réseau se retente, et le second essai passe',
    r === 'le fil' && n === 2, `${n} essai(s), « ${r} »`);

  let m = 0;
  let leve = false;
  try {
    await avecReprise(() => { m += 1; return Promise.reject(new Error('Network request failed')); },
      { pause: 20 });
  } catch (e) { leve = true; }
  verifier('…mais une seule fois : au second échec on le DIT',
    m === 2 && leve, `${m} essai(s)`,);

  for (const [quoi, faire] of [
    ['un droit refusé', () => Promise.reject(new Error('permission denied for table users'))],
    ['une contrainte refusée', () => {
      const e = new Error('new row violates check constraint');
      e.code = '23514';
      return Promise.reject(e);
    }],
  ]) {
    let k = 0;
    try { await avecReprise(() => { k += 1; return faire(); }, { pause: 20 }); } catch (e) { /* attendu */ }
    verifier(`${quoi} ne se retente pas`, k === 1,
      'la base a RÉPONDU — insister n’ajoute que de l’attente à une mauvaise nouvelle');
  }

  let p = 0;
  const t = Date.now();
  await avecReprise(() => { p += 1; return Promise.resolve(1); }, { pause: 3000 });
  verifier('quand tout va bien : un seul appel, aucune attente ajoutée',
    p === 1 && Date.now() - t < 200);
}

/* ==================================================================
   LA CONSULTATION D'UN SIRET — 15/10/2026 (section 45)

   Le moment précis où il ne faut SURTOUT PAS accuser le numéro : un
   artisan dans une cave qui lit « numéro introuvable » recommence dix
   fois un numéro juste. Mesuré par la relecture du plan en faisant tourner
   `messageClair` sur les VRAIES erreurs de `functions-js` : l'écran
   affichait « Failed to send a request to the Edge Function ».

   Ce bloc FAIT TOURNER le code — `erreurs.js`, `siret-demo.js`,
   `entreprise.js` n'importent ni React ni React Native — sur les classes
   d'erreur RÉELLES du paquet installé, pas sur des imitations.
   ================================================================== */
console.log('\nUne consultation qui n’aboutit pas n’accuse jamais le numéro');
{
  const { createRequire } = await import('node:module');
  const exiger = createRequire(import.meta.url);
  const {
    FunctionsFetchError, FunctionsHttpError, FunctionsRelayError,
  } = exiger('@supabase/functions-js');
  const { messageClair, issueDeVerification } = await import('../src/lib/erreurs.js');

  const sansReseau = new FunctionsFetchError(new TypeError('Network request failed'));
  const interrompue = new FunctionsFetchError(Object.assign(new Error('aborted'), { name: 'AbortError' }));
  const panne = new FunctionsHttpError({ status: 500 });
  const relais = new FunctionsRelayError({ status: 502 });

  verifier('pas de réseau → « reseau »', issueDeVerification(sansReseau, 300).issue === 'reseau');
  verifier('délai dépassé (AbortError) → « lent »', issueDeVerification(interrompue, 300).issue === 'lent',
    'invoke() interrompt lui-même au bout de `timeout` et le rend en FunctionsFetchError');
  verifier('…et même sans son nom, au bout de quinze secondes → « lent »',
    issueDeVerification(new FunctionsFetchError({}), 15000, 15000).issue === 'lent');
  verifier('une réponse non-2xx → « service_indisponible »',
    issueDeVerification(panne, 200).issue === 'service_indisponible');
  verifier('…et le relais aussi', issueDeVerification(relais, 200).issue === 'service_indisponible');

  const anglais = /Edge Function|non-2xx|Relay Error|Failed to send/;
  verifier('messageClair ne rend jamais l’anglais de functions-js',
    [sansReseau, panne, relais].every((e) => !anglais.test(messageClair(e, 'Vérification'))),
    [sansReseau, panne, relais].map((e) => messageClair(e, 'Vérification')).join(' | '));
  /* Insensible à la casse depuis le 18/10/2026 : appelée SANS sujet, la
     phrase prend désormais sa majuscule (« Pas de connexion. »), au lieu
     d'ouvrir une phrase par une minuscule. Ce qui est vérifié ici, c'est
     qu'on parle de RÉSEAU, pas la casse de la première lettre. */
  verifier('…et une fonction injoignable est reconnue comme une perte de réseau',
    /pas de connexion/i.test(messageClair(sansReseau)));

  /* LE CORPS D'UNE RÉPONSE NON-2xx — 18/10/2026. `invoke()` ne le lit pas :
     la fonction `ai` disait « L'assistant n'est accessible qu'une fois
     connecté », l'écran affichait « Edge Function returned a non-2xx status
     code ». On le fait tourner sur de VRAIES réponses HTTP (`Response`,
     celle de Node), enveloppées par les vraies classes du paquet. */
  const { messageDeFonctionEdge } = await import('../src/lib/erreurs.js');
  const reponse = (statut, corps) => new FunctionsHttpError(new Response(corps, { status: statut }));
  const phraseServeur = "L'assistant n'est accessible qu'une fois connecté. Reconnectez-vous.";
  const lus = {
    francais: await messageDeFonctionEdge(reponse(401, JSON.stringify({ error: phraseServeur }))),
    limite: await messageDeFonctionEdge(reponse(429, JSON.stringify({ error: 'Vous avez atteint la limite' }))),
    /* Le corps EXACT relevé le 18/10 sur la vraie passerelle, avec un jeton
       invalide : elle refuse avant que la fonction ne tourne. */
    passerelle: await messageDeFonctionEdge(reponse(401,
      JSON.stringify({ code: 'UNAUTHORIZED_LEGACY_JWT', message: 'Invalid JWT' }))),
    pasDuJson: await messageDeFonctionEdge(reponse(500, '<html>Internal Server Error</html>')),
    reseau: await messageDeFonctionEdge(sansReseau),
  };
  verifier('la phrase du serveur arrive à l’écran, même en 401',
    lus.francais === phraseServeur, lus.francais);
  verifier('…et en 429', lus.limite === 'Vous avez atteint la limite', lus.limite);
  verifier('un 401 de la passerelle (jeton expiré, en anglais) → la session',
    /session a expiré/.test(lus.passerelle) && !/Invalid JWT/.test(lus.passerelle), lus.passerelle);
  verifier('un corps illisible → une panne d’Opus, en français',
    /service d’Opus/.test(lus.pasDuJson) && !anglais.test(lus.pasDuJson), lus.pasDuJson);
  verifier('…et sans réseau → « pas de connexion »', /pas de connexion/i.test(lus.reseau), lus.reseau);
  verifier('aucune des cinq ne rend l’anglais de functions-js',
    Object.values(lus).every((m) => !anglais.test(m) && !/Invalid JWT|Internal Server/.test(m)));

  /* Et une erreur de l'assistant, déjà traduite, ne repasse pas par les
     règles du réseau : « timeout » dans une phrase du serveur ne dit pas
     que le téléphone est hors ligne. */
  const dejaTraduite = Object.assign(new Error('Le service a dépassé son délai (timeout). Réessayez.'),
    { name: 'ErreurAssistant' });
  verifier('messageClair rend telle quelle une erreur de l’assistant',
    messageClair(dejaTraduite, "L'agent n'a pas pu écrire ce récit") === dejaTraduite.message,
    messageClair(dejaTraduite, "L'agent n'a pas pu écrire ce récit"));

  const gotrue = messageClair(new Error('Database error saving new user'));
  verifier('« Database error saving new user » dit quoi faire, en français',
    /n’a pas été créé/.test(gotrue) && /« Vérifier »/.test(gotrue), gotrue);

  const codes = ['OP004', 'OP005', 'OP006', 'OP007', 'OP008', 'OP009', 'OP010'];
  verifier('les refus de la base (OP004 à OP010) sont rendus TELS QUELS',
    codes.every((c) => messageClair(Object.assign(new Error(`Texte ${c} — permission`), { code: c }), 'X')
      === `Texte ${c} — permission`),
    'la base écrit déjà la phrase, en français, avec le geste à faire ; la '
    + 'reformuler ici serait écrire la même règle deux fois');

  const deja = messageClair(new Error('User already registered'));
  verifier('« already registered » n’enferme pas dans « connectez-vous »',
    /Se connecter/.test(deja) && /professionnel/.test(deja), deja);

  /* 57014 — LA BASE A ARRÊTÉ L'OPÉRATION (relecture sécurité du lot 1 du
     devis, 21/10/2026) : son message contient « timeout », et l'écran
     disait « pas de connexion » à quelqu'un dont le réseau allait bien. On
     FAIT TOURNER la traduction sur l'erreur telle que PostgREST la rend, et
     sur le délai du TÉLÉPHONE, qui doit, lui, rester une affaire de réseau. */
  const { estUnProblemeDeReseau } = await import('../src/lib/erreurs.js');
  const arretee = Object.assign(new Error('canceling statement due to statement timeout'), { code: '57014' });
  const parLaBase = messageClair(arretee, 'La suppression de votre compte');
  verifier('57014 (la base a arrêté l’opération) n’est PAS un problème de réseau, et le dit en français',
    !estUnProblemeDeReseau(arretee) && !/connexion\. Vérifiez votre réseau/.test(parLaBase)
      && /n’est pas votre connexion/.test(parLaBase) && /rien n’a été enregistré/.test(parLaBase), parLaBase);
  const delaiTelephone = Object.assign(new Error('La base ne répond pas (plus de 12 secondes).'), { name: 'AbortError' });
  verifier('…et le délai du TÉLÉPHONE (`avecDelai`) reste un problème de réseau',
    estUnProblemeDeReseau(delaiTelephone) && /pas de connexion/.test(messageClair(delaiTelephone, 'X')));
}

console.log('\nLa démonstration fait vivre CHAQUE issue, sans un vrai SIRET');
{
  const {
    SIRETS_DEMO, reponseDemo, IDENTITE_DEMO_DU_PRO,
  } = await import('../src/data/siret-demo.js');
  const { cleSiretValide, ISSUES } = await import('../src/lib/siret.js');

  verifier('chaque numéro d’essai passe la clé de contrôle',
    SIRETS_DEMO.every((l) => cleSiretValide(l.siret)),
    'sinon l’écran le refuserait avant même de « demander », et l’issue ne se verrait pas');
  verifier('…et ils sont tous différents',
    new Set(SIRETS_DEMO.map((l) => l.siret)).size === SIRETS_DEMO.length);
  verifier('…et ce sont des numéros FICTIFS (cinq zéros en tête)',
    SIRETS_DEMO.every((l) => l.siret.startsWith('00000')),
    'un vrai SIRET affiché en exemple dans une application, c’est l’usurpation que ce lot ferme');

  /* Distincts de ceux des essais SQL : un numéro partagé ferait croire que
     l'un éprouve l'autre. On les relit dans les fichiers, on ne les recopie
     pas ici. */
  const essais = new Set(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'supabase'],
    { encoding: 'utf8' }).split('\n').filter((f) => /essais-.*\.sql$/.test(f))
    .flatMap((f) => lire(f).match(/\b\d{14}\b/g) || []));
  const partages = SIRETS_DEMO.filter((l) => essais.has(l.siret)).map((l) => l.siret);
  verifier(`…et aucun n’est un SIRET des essais SQL (${essais.size} relevés)`,
    essais.size > 10 && partages.length === 0, partages.join(', '));

  /* 2b-6 (cahier T26, CTL-4) : LE SIRET DU SOUS-TRAITANT DE DÉMONSTRATION
     (`emetteur-demo.js`) suit la même règle que ceux de `siret-demo.js` :
     sa clé passe (sinon le formulaire le refuserait), il est FICTIF (cinq
     zéros en tête — cherché absent de l'annuaire Sirene le 24/11/2026), et
     il ne se confond ni avec un numéro de `SIRETS_DEMO` ni avec un SIRET
     des essais SQL : deux usages d'un même numéro feraient croire que l'un
     éprouve l'autre. */
  const { SIRET_SOUS_TRAITANT_DEMO } = await import('../src/data/emetteur-demo.js');
  verifier('…et le SIRET du sous-traitant de démonstration (2b-6) : sa clé passe, cinq zéros en tête, distinct de `SIRETS_DEMO` et des '
    + 'essais SQL',
  typeof SIRET_SOUS_TRAITANT_DEMO === 'string' && /^\d{14}$/.test(SIRET_SOUS_TRAITANT_DEMO)
    && cleSiretValide(SIRET_SOUS_TRAITANT_DEMO) && SIRET_SOUS_TRAITANT_DEMO.startsWith('00000')
    && !SIRETS_DEMO.some((l) => l.siret === SIRET_SOUS_TRAITANT_DEMO) && !essais.has(SIRET_SOUS_TRAITANT_DEMO),
  String(SIRET_SOUS_TRAITANT_DEMO));

  const attendues = ISSUES.filter((i) => i !== 'mal_forme');
  const couvertes = new Set(SIRETS_DEMO.map((l) => l.issue));
  verifier('toutes les issues ont leur numéro (sauf « mal_forme », que la clé suffit à produire)',
    attendues.every((i) => couvertes.has(i)),
    `manquent : ${attendues.filter((i) => !couvertes.has(i)).join(', ')}`);

  const pris = [IDENTITE_DEMO_DU_PRO.siren];
  verifier('chaque numéro rend SON issue',
    SIRETS_DEMO.every((l) => reponseDemo(l.siret, pris).issue === l.issue),
    SIRETS_DEMO.filter((l) => reponseDemo(l.siret, pris).issue !== l.issue)
      .map((l) => `${l.siret} → ${reponseDemo(l.siret, pris).issue}`).join(', '));
  const ferme = SIRETS_DEMO.find((l) => l.issue === 'etablissement_ferme');
  verifier('« Utiliser ce numéro » mène à une entreprise trouvée',
    reponseDemo(reponseDemo(ferme.siret, pris).siret_ouvert, pris).issue === 'ok');
  verifier('une clé fausse rend « mal_forme », un numéro inconnu « introuvable »',
    reponseDemo('00000400200011').issue === 'mal_forme'
    && reponseDemo('00000504100017').issue === 'introuvable');
  const ok = SIRETS_DEMO.find((l) => l.issue === 'ok');
  verifier('FIDÈLE à la fonction Edge : une entreprise rattachée à un AUTRE rend « deja_utilise »',
    reponseDemo(ok.siret, [ok.siret.slice(0, 9)]).issue === 'deja_utilise',
    'une démonstration plus aimable que le serveur masquerait ce que l’artisan '
    + 'rencontrera pour de vrai');
  /* …et, depuis le 15/10, la fonction Edge reconnaît la fiche de
     l'APPELANT : sa propre entreprise ne lui répond plus « déjà utilisé »
     — sans quoi « Mon entreprise → Mettre à jour » n'avait aucun chemin de
     réussite (relecture adverse). Les numéros marqués `aMoi` le montrent. */
  const aMoi = SIRETS_DEMO.filter((l) => l.aMoi);
  verifier('…et pour SA propre entreprise, ses numéros rendent ce que le répertoire dirait',
    aMoi.length >= 2 && aMoi.every((l) => reponseDemo(l.siret, []).issue === l.aMoi)
    && aMoi.every((l) => reponseDemo(l.siret, [l.siret.slice(0, 9)]).issue === 'deja_utilise')
    && aMoi.every((l) => !('adresse' in (reponseDemo(l.siret, []).identite || {}))),
    'un nouvel établissement de sa propre entreprise : « ok » pour lui, « déjà utilisé » '
    + 'pour tout autre — et jamais l’adresse, que la fonction Edge ne rend pas');
}

/* LE MOT « VÉRIFIÉ », ENFIN VU — corrigé avec « Mon entreprise » (lot 0a
   du devis, 18/10/2026).

   Le motif d'avant, `/v[ée]rifi[ée]e?s?\b/i`, NE VOYAIT PAS « vérifié » :
   `\b` est une limite de mot au sens ASCII, et « é » n'y est pas une
   lettre. Mesuré : `/v[ée]rifi[ée]e?s?\b/i.test('le badge « vérifié »')`
   rend `false`. Ce contrôle passait donc au vert depuis le 15/10 sur le
   mot même qu'il devait interdire — la onzième fois dans ce projet qu'un
   contrôle rend le bon résultat pour la mauvaise raison.

   Le motif juste borne le mot par « ce qui n'est ni une lettre ni un
   souligné » (`(?![\p{L}_])`, avec le drapeau `u`) : « Vérifier », nom
   d'un bouton, et « vérification » restent permis ; `verifie_le`, nom de
   colonne, aussi. UNE SEULE exception, écrite : « badge « vérifié » », le
   NOM du badge, qu'emploie `IdentiteEntreprise.js` pour dire qu'une fiche
   badgée n'a pas de porte. */
const VERIFIE = /v[ée]rifi[ée]e?s?(?![\p{L}_])/iu;
const sansNomDuBadge = (t) => String(t).replace(/badge « vérifié »/g, '')
  /* …et, depuis l'étape 2c-1 (27/11/2026), UNE phrase où « vérifie » est le
     VERBE, au présent, et dit une limite d'Opus, pas un statut : « Rien ne
     manque de ce qu’Opus vérifie aujourd’hui. » — la phrase de la liste
     « Pour le remettre » (`RIEN_NE_MANQUE_POUR_CE_DEVIS`), que l'aperçu
     redit (`TEXTES_DE_L_ECRAN.rienNeManque`). Retirée MOT POUR MOT : tout
     autre « vérifie » reste vu. */
  .replace(/ce qu’Opus vérifie aujourd’hui/g, '');

console.log('\nCe que l’écran dit d’une entreprise : jamais « vérifiée », jamais « registre »');
{
  const ent = await import('../src/lib/entreprise.js');
  const { reponseDemo, SIRETS_DEMO } = await import('../src/data/siret-demo.js');
  const identites = SIRETS_DEMO.filter((l) => l.issue === 'ok')
    .map((l) => reponseDemo(l.siret).identite);
  const phrases = identites.flatMap((id) => [
    ent.nomDeLEntreprise(id) || ent.titreSansNom(id), ent.ligneForme(id), ent.ligneEtablissement(id),
    ent.ligneSiret(id), ent.texteSource(id), ent.resumeEntreprise({ ...id, verifie_le: '2026-10-15' }),
    ent.propositionMetiers(id).phrase || '',
  ]).concat([ent.AIDE_NOM_EI, ent.AIDE_VILLE, ent.resumeEntreprise(null),
    ent.resumeEntreprise({ source: 'administration', verifie_le: '2026-10-15' })]);
  /* « vérifié(e) » est le mot du BADGE ; « Vérifier », le nom d'un bouton,
     reste permis. Le motif vise le statut, pas le verbe. */
  const interdites = phrases.filter((t) => VERIFIE.test(sansNomDuBadge(t)) || /registre/i.test(t));
  verifier('aucune phrase ne dit « vérifié(e) » ni « registre »',
    phrases.length > 15 && interdites.length === 0, interdites.join(' | '));
  /* Ni « certifié », « agréé » ou « validé par l'État » — sauf dans la
     phrase qui le NIE (« ni un agrément ni une validation par l’État »),
     qu'on retire avant de chercher (relecture adverse du 15/10). */
  const cautions = phrases.map((t) => t.replace(/ni un agrément ni une validation par l’État/g, ''))
    .filter((t) => /certifi|agré[ée]|agrément|validée? par l.(État|INSEE)|validation par l.(État|INSEE)/i.test(t));
  verifier('…ni « certifié », « agréé », « validé par l’État » — hors la phrase qui le nie',
    cautions.length === 0, cautions.join(' | '));
  verifier('la source cite www.insee.fr ET la date de mise à jour',
    identites.every((id) => /www\.insee\.fr/.test(ent.texteSource(id))
      && /\d{2}\/\d{2}\/\d{4}/.test(ent.texteSource(id))),
    'la Licence Ouverte de l’INSEE exige les deux');
  /* …et quand le répertoire n'en publie PAS (`date_mise_a_jour_insee` est
     facultative) : la phrase le dit, au lieu d'un trou. Toutes les identités
     de démonstration avaient une date : sans ce cas fabriqué, rien ne
     l'éprouvait (relecture adverse du 15/10). */
  const sansDate = ent.texteSource({ ...identites[0], maj_insee: null });
  verifier('…et dit « date de mise à jour non publiée » quand le répertoire n’en donne pas',
    /date de mise à jour non publiée/.test(sansDate) && !/null|undefined/.test(sansDate), sansDate);
  verifier('…et dit que ce n’est ni un agrément ni une validation par l’État',
    /ni un agrément ni une validation par l’État/.test(ent.texteSource(identites[0])));
  verifier('un entrepreneur sans nom commercial ne reçoit AUCUN nom prérempli',
    identites.some((id) => id.est_ei && !id.nom_commercial)
    && identites.filter((id) => id.est_ei && !id.nom_commercial)
      .every((id) => ent.entreprisePreremplie(id) === '')
    /* …et MÊME si une dénomination arrivait pour un EI : c'est alors son nom
       civil, et le champ « entreprise » s'affiche sur sa fiche publique. Les
       identités de démonstration n'en portent pas — sans ce cas fabriqué, la
       règle ne serait éprouvée par rien (sabotage du 15/10, passé au vert). */
    && ent.entreprisePreremplie({ est_ei: true, denomination: 'DUPONT JEAN', nom_commercial: null }) === ''
    && ent.entreprisePreremplie({ est_ei: true, denomination: 'DUPONT JEAN', nom_commercial: 'Toits du Sud' })
      === 'Toits du Sud',
    'le répertoire ne connaît alors que son nom civil, et le champ « entreprise » est public');
  verifier('pas de métier inventé quand le code d’activité ne propose rien',
    identites.some((id) => ent.propositionMetiers(id).metiers.length === 0)
    && identites.filter((id) => ent.propositionMetiers(id).metiers.length === 0)
      .every((id) => ent.propositionMetiers(id).phrase === null));
  /* `verifie_le` est un horodatage : depuis le 20/10, `dateFrancaise` le lit
     à l'heure du téléphone. Le contrôle fixe donc son fuseau, sinon il
     rougirait selon la machine qui le lance, sans qu'aucun code ait changé. */
  const tzAvant = process.env.TZ;
  let resumeDate;
  try {
    process.env.TZ = 'Europe/Paris';
    resumeDate = ent.resumeEntreprise({ source: 'registre', verifie_le: '2026-10-15T10:00:00Z' });
  } finally {
    if (tzAvant === undefined) delete process.env.TZ; else process.env.TZ = tzAvant;
  }
  verifier('une ligne sans date n’existe pas : la date est toujours écrite',
    /\(vu le 15\/10\/2026\)/.test(resumeDate));

  /* Les fichiers d'écran du niveau « répertoire ». Les textes de la porte
     de secours (« Opus va vérifier votre entreprise… ») parlent d'un
     HUMAIN, et vivent ailleurs, exprès.

     `FeuilleEntreprise.js` a disparu avec le lot 0a du devis : son contenu
     vit dans `IdentiteEntreprise.js`, un bloc de « Mon entreprise ». La
     cible change, la règle non — un contrôle qui garderait l'ancien nom
     planterait, et un contrôle qui plante ne vérifie rien. */
  /* `SaisieTva.js` et `tva.js` (20/10/2026) : VIES n'est pas un registre
     non plus, et ce qu'il reconnaît ne fait pas un artisan « vérifié ». */
  const ecrans = ['src/components/SaisieSiret.js', 'src/components/IdentiteEntreprise.js',
    'src/components/CarteDemandePro.js', 'src/lib/entreprise.js', 'src/components/SaisieTva.js',
    'src/lib/tva.js'];
  const fautifs = ecrans.filter((f) => {
    const c = sansCommentaires(lire(f));
    return VERIFIE.test(sansNomDuBadge(c)) || /registre/i.test(c);
  });
  verifier('…ni dans les écrans qui parlent du répertoire', fautifs.length === 0, fautifs.join(', '));

  /* LES ÉCRANS DU DEVIS, eux, ont le droit d'écrire « registre » — mais
     seulement dans ses deux noms complets, « registre du commerce et des
     sociétés » et « registre national des entreprises », qui sont la loi.
     Jamais « registre Sirene », jamais « registre de l'INSEE » : le
     répertoire n'est pas un registre. On lit les TEXTES (chaînes et texte
     JSX, recollées quand elles sont coupées par un `+`) : `registre` est
     aussi un nom de colonne, et l'accuser serait accuser du code juste. */
  const textesDe = (code) => {
    const recolle = code.replace(/(['`])\s*\+\s*(['`])/g, '');
    const chaines = [
      ...recolle.matchAll(/'((?:[^'\\\n]|\\.)*)'/g),
      ...recolle.matchAll(/"((?:[^"\\\n]|\\.)*)"/g),
      ...recolle.matchAll(/`([^`]*)`/g),
      /* Le texte JSX : entre la fin d'une balise et la suivante — mais pas
         le `>` d'une flèche `=>`, qui a d'abord fait accuser `REGISTRES`,
         un nom de constante. */
      ...recolle.matchAll(/(?<![=\-])>([^<>{}=;]+)</g),
    ].map((m) => m[1]);
    /* Un texte HUMAIN a une espace ; `'registre'` seul est une valeur. */
    return chaines.filter((t) => /\s/.test(t.trim()));
  };
  /* …et `declaration-tva.js` (2b-2) : les textes de la déclaration sur
     l'honneur du n° de TVA, sortis de `SaisieTva.js` parce que « pendant
     l'envoi : Enregistrement de votre déclaration… » contient les lettres
     de « registre » — la règle crue de `SaisieTva.js` l'aurait accusé. Ici,
     la règle du MOT ENTIER, et jamais « vérifié ». */
  /* …et `FicheLieuDepot.js` (étape 2b-5) : le formulaire d'un lieu de
     dépôt des déchets. « Registre » en MOT ENTIER seulement — « registre
     des déchets » existe en droit (C. env., R. 541-43), et un artisan
     pourrait croire qu'Opus le tient pour lui ; et jamais « vérifié » : Opus
     ne sait pas si l'installation est autorisée à prendre les déchets. */
  /* …et `DechetsDevis.js` (étape 2b-5) : la carte « Déchets du chantier » d'un
     devis — la même règle, pour la même raison. Ses mots viennent de
     `devis.js` (`LES_DECHETS`) : la négation « Opus ne peut pas le
     vérifier » vit LÀ, jamais recopiée dans la carte — recopiée ici, elle
     serait refusée, et c'est voulu. */
  /* …et, depuis l'étape 2b-6 (24/11/2026), `travaux-energie.js` : les
     libellés, exemples et aides des dix-neuf travaux d'énergie, montrés
     dans la carte « Énergie et label RGE » et dans « Mon entreprise », et
     que le lot 2c imprimera « pour les catégories de travaux concernés ».
     Jamais « vérifié » (Opus ne vérifie pas qu'un signe de qualité couvre
     un travail), « registre » en mot entier seulement. Les trois écrans
     nouveaux de 2b-6 — `FicheLabel.js`, `FicheSousTraitant.js` et
     `EnergieDevis.js` (cahier 2b-6 §2.8 bis) — entrent ici le jour où ils
     EXISTENT : `lire` ne tolère pas un fichier absent, et un contrôle qui
     plante ne vérifie rien. Les trois EXISTENT depuis le 24/11 : ils y
     sont. La carte `EnergieDevis.js` prend ses mots dans `devis.js`
     (`LE_LABEL`), comme `DechetsDevis.js` les siens. Leurs textes vivent dans
     `emetteur.js` (`TEXTES_SIGNES_DE_QUALITE`, `TEXTES_SOUS_TRAITANTS`),
     déjà relu ; les formulaires eux-mêmes ne doivent pas en écrire un
     autre qui dirait « vérifié ». */
  const DEVIS = ['src/components/FicheEmetteur.js', 'src/components/PretAEmettre.js',
    'src/components/ApercuEntete.js', 'src/lib/emetteur.js', 'src/lib/declaration-tva.js',
    'src/components/FicheLieuDepot.js', 'src/components/DechetsDevis.js',
    'src/data/travaux-energie.js', 'src/components/FicheLabel.js', 'src/components/FicheSousTraitant.js',
    'src/components/EnergieDevis.js',
    /* …et, depuis l'étape 2c-1 (27/11/2026), la chaîne de l'aperçu d'un
       devis : l'instantané, la composition (les phrases de la page), le
       gabarit HTML, le format A4, le tampon (les marques posées sur chaque
       page), la fabrication et la séance (les phrases d'échec et des
       étapes), les réglages de l'afficheur. « [enregistrement] » et
       « Enregistrement de vos dernières modifications… » contiennent les
       lettres de « registre » : c'est pour cela que la règle est ici en MOT
       ENTIER (cahier 2c-1 §8.2). */
    'src/lib/instantane-devis.js', 'src/lib/document-devis.js', 'src/lib/devis-html.js', 'src/lib/format-a4.js',
    'src/lib/tampon-apercu.js', 'src/lib/fabrication-apercu.js', 'src/lib/etapes-apercu.js', 'src/lib/reglages-afficheur.js',
    /* …et, depuis 2c-3b-2 (11/12/2026), le tampon de la page d'un devis
       validé (son titre « Devis DEV-… », ses marques d'essai). */
    'src/lib/tampon-valide.js',
    /* …et, depuis l'étape 4 de 2c-1, ce qui la montre : la composition
       partagée, les deux enveloppes de l'impression, l'écran, la carte, les
       deux afficheurs et les exemples (Opus Dev). La liste est comparée à
       la fermeture des imports de l'aperçu par `verifier-apercu` (I.1,
       K-m4) : un fichier nouveau qui n'y serait pas rougit là-bas. */
    'src/lib/composition-apercu.js', 'src/lib/devis-pdf.js', 'src/lib/devis-pdf.web.js', 'src/components/ApercuDevis.js',
    'src/components/CarteApercu.js', 'src/components/AfficheurPdf.js', 'src/components/AfficheurPdf.web.js',
    'src/data/apercu-exemples.js',
    /* …et, depuis l'étape 0 bis de M2 (05/12/2026, TECHNIQUE-2), le calcul
       des empreintes d'Opus Dev, sorti de `composition-apercu.js`. */
    'src/lib/empreintes-apercu.js',
    /* …et, depuis l'étape 2a de M2 (05/12/2026), le logo pur (`logo.js`) :
       la signature d'un fichier, son en-tête, ses faits — et ses refus,
       que l'étape 4 montrera à l'artisan. */
    'src/lib/logo.js',
    /* …et, depuis l'étape 2c-2 (30/11/2026, cahier §8.1, DÉCIDÉ), les
       textes de droit que la page IMPRIME (`mentions-devis.js`). Les textes
       officiels qu'il reproduit disent « certifie » (les modèles de
       l'administration) mais jamais « vérifié » ni « registre » en mot
       entier : rien n'y est excepté. */
    'src/data/mentions-devis.js'];
  const fautifsDevis = [];
  DEVIS.forEach((f) => {
    const c = sansCommentaires(lire(f));
    if (VERIFIE.test(sansNomDuBadge(c))) fautifsDevis.push(`${f} : « vérifié »`);
    textesDe(c).forEach((t) => {
      /* « registre » en MOT ENTIER : « quand vous enregistrerez » contient
         les lettres r-e-g-i-s-t-r-e, et la phrase du lot T (19/10/2026)
         s'est fait accuser pour un verbe. Une frontière posée à la main —
         `\b` ne voit pas une lettre accentuée. */
      if (/(^|[^\p{L}])registres?(?![\p{L}])(?! du commerce et des sociétés| national des entreprises)/iu.test(t)) {
        fautifsDevis.push(`${f} : « ${t.slice(0, 70)} »`);
      }
    });
  });
  verifier('…ni dans les écrans du devis : « registre » seulement pour le RCS et le RNE',
    fautifsDevis.length === 0, fautifsDevis.join(' | '));

  /* Le motif lui-même, éprouvé : s'il redevenait aveugle à l'accent, tout
     ce qui précède passerait au vert sans rien voir. */
  verifier('le motif voit « vérifié », « vérifiée », « VÉRIFIÉS » — et laisse « Vérifier », « vérification », `verifie_le`',
    ['le badge « vérifié » est', 'Entreprise vérifié', 'entreprise vérifiée', 'SIRET VÉRIFIÉS']
      .every((t) => VERIFIE.test(t))
    && ['Touchez « Vérifier »', 'une vérification à la main', 'r.verifie_le']
      .every((t) => !VERIFIE.test(t))
    && !VERIFIE.test(sansNomDuBadge('porte le badge « vérifié », accordé'))
    && !VERIFIE.test(sansNomDuBadge('Rien ne manque de ce qu’Opus vérifie aujourd’hui.'))
    && VERIFIE.test(sansNomDuBadge('Opus vérifie votre entreprise')));
}

console.log('\nLe champ SIRET ne coupe rien, et la porte de secours ne démarre pas en pro');
{
  const saisie = sansCommentaires(lire('src/components/SaisieSiret.js'));
  const champ = (saisie.match(/<Field[\s\S]*?\/>/) || [''])[0];
  verifier('le champ n’a NI `maxLength` NI `returnKeyType`',
    !!champ && !/maxLength/.test(champ) && !/returnKeyType/.test(champ),
    'un SIRET collé avec ses espaces fait 17 caractères : `maxLength={14}` le coupait. '
    + 'Et le pavé numérique de l’iPhone n’a pas de touche retour à annoncer');
  verifier('…c’est le pavé numérique',
    /keyboardType="number-pad"/.test(champ));
  verifier('au 14e chiffre, la consultation part et le clavier se range',
    /a\.etat === 'pret' && dernierAuto\.current !== a\.siret/.test(saisie)
    && /Keyboard\.dismiss\(\)/.test(saisie));
  verifier('le résultat est dit à VoiceOver',
    /retour\.annoncer\(/.test(saisie));

  const api = lire('src/lib/api.js');
  verifier('l’appel porte un délai de 15 s',
    /DELAI_VERIFICATION_SIRET_MS = 15000/.test(api)
    && /timeout: DELAI_VERIFICATION_SIRET_MS/.test(api));
  verifier('…et la démonstration est une fonction NOMMÉE, choisie à la fin',
    /export const verifierSiret = hasSupabase \? verifierSiretSupabase : verifierSiretDemo;/.test(api)
    && !/=\s*!?hasSupabase\s*\?\s*async\s*\([^)]*=/.test(api),
    'la forme `!hasSupabase ? async (o = {}) => { … } : …` fait échouer Metro sans '
    + 'dire ni la ligne ni la cause (CLAUDE.md)');

  const hs = app.slice(app.indexOf('const handleSignUp'), app.indexOf('const handleSignIn'));
  verifier('l’inscription démarre avec le type EFFECTIF, jamais `typeChoisi`',
    /await start\(inscription === 'pro' \? 'pro' : 'particulier'\)/.test(hs)
    && !/start\(typeChoisi\)/.test(hs) && !/userType: typeChoisi/.test(hs),
    'la porte de secours part du bouton « professionnel » et crée un compte '
    + 'PARTICULIER : y démarrer en pro affichait « Ce compte est un compte '
    + 'particulier » en rouge au premier écran');
  verifier('…et le SIRET est revérifié JUSTE AVANT la création du compte',
    hs.indexOf('api.verifierSiret(siret)') > 0
    && hs.indexOf('api.verifierSiret(siret)') < hs.indexOf('api.signUp('),
    'la réponse sort du cache : elle transforme le « Database error saving new '
    + 'user » de GoTrue en une issue précise');

  /* LIRE LES CONDITIONS NE DOIT RIEN COÛTER. Mesuré au navigateur le
     15/10/2026 : un `return` anticipé démontait l'écran d'inscription
     pendant la lecture, et au retour le SIRET vérifié, le nom, la ville et
     l'e-mail étaient perdus — alors que le commentaire juste au-dessus
     affirmait le contraire. */
  const avantConnexion = app.slice(app.indexOf('if (!userType) {'), app.indexOf('<AuthScreen'));
  verifier('un texte légal lu depuis l’inscription se pose PAR-DESSUS, sans la démonter',
    avantConnexion.length > 0 && !/if \(legalAvantConnexion\)\s*\{[\s\S]*?return/.test(avantConnexion)
    && /!!legalAvantConnexion && \(\s*<View style=\{s\.legalPleinEcran\}[^>]*>/.test(app),
    'au retour des conditions, tout était à refaire — consultation du répertoire comprise');
}

/* UNE DEMANDE NE SE PERD PAS EN SILENCE — trouvé en vérifiant la jonction
   des trois morceaux du lot SIRET, le 15/10/2026. La base borne le nom
   d'entreprise d'une demande à 120 caractères ; le champ de l'écran
   n'avait aucune limite. À l'inscription par la porte de secours, le
   déclencheur avale exprès le refus (une métadonnée ne coûte jamais un
   compte) : le compte naissait, la demande disparaissait. Prouvé sur
   PostgreSQL 16 : 121 caractères → 1 compte, 0 demande.

   Ce contrôle compare le NOMBRE des deux côtés, puis vérifie que chaque
   chemin qui écrit une demande le respecte — il vise les blocs qui
   écrivent, pas une place dans le fichier. */
console.log('\nUne demande de compte pro ne se perd pas pour un nom trop long');
{
  const schema = lire('supabase/schema.sql').replace(/--[^\n]*/g, '');
  const enBase = (schema.match(/constraint demande_pro_entreprise_check\s+check \(entreprise is null or char_length\(entreprise\) <= (\d+)\)/) || [])[1];
  const ent = sansCommentaires(lire('src/lib/entreprise.js'));
  const aLEcran = (ent.match(/export const NOM_ENTREPRISE_MAX = (\d+);/) || [])[1];
  verifier('la limite de l’écran est CELLE de la base (`demande_pro_entreprise_check`)',
    !!enBase && !!aLEcran && enBase === aLEcran,
    `base : ${enBase || 'introuvable'}, écran : ${aLEcran || 'introuvable'}`);

  for (const f of ['src/screens/AuthScreen.js', 'src/screens/PasserProScreen.js']) {
    const code = sansCommentaires(lire(f));
    const champs = code.match(/<Field[^>]*?value=\{entreprise\}[\s\S]*?\/>/g) || [];
    verifier(`${f.split('/').pop()} : le champ « Nom de l’entreprise » s’arrête à cette limite`,
      champs.length > 0 && champs.every((c) => /maxLength=\{NOM_ENTREPRISE_MAX\}/.test(c)),
      champs.length ? 'un champ sans `maxLength={NOM_ENTREPRISE_MAX}`' : 'champ introuvable');
  }

  const api = sansCommentaires(lire('src/lib/api.js'));
  const coupe = /entreprise:\s*\([^)]*\)\.trim\(\)\.slice\(0, NOM_ENTREPRISE_MAX\)/;
  const bloc = (debut, fin) => {
    const i = api.indexOf(debut);
    return i < 0 ? '' : api.slice(i, api.indexOf(fin, i));
  };
  const metas = bloc('metadonnees.demande_pro = {', '};');
  verifier('…et `signUp` coupe au même nombre ce qui part dans les métadonnées',
    !!metas && coupe.test(metas), 'le déclencheur avalerait le refus, et la demande avec');
  /* Jusqu'à son `return`, et plus jusqu'au `.select(…)` qui la suivait :
     depuis les droits de colonne du 15/10, l'insertion ne relit plus la
     ligne — et chercher le `.select` aurait fait déborder le bloc sur la
     fonction voisine, où le test aurait passé par hasard. */
  const insertion = bloc('async function demanderCompteProSupabase', 'return maDemandePro();');
  verifier('…comme la demande déposée depuis le profil',
    !!insertion && coupe.test(insertion));
  const demos = (api.match(/demandeProDemo = \{[\s\S]*?\};/g) || []).filter((b) => /entreprise:/.test(b));
  verifier('…et la démonstration, qui doit dire la même chose que la base',
    demos.length >= 2 && demos.every((b) => coupe.test(b)),
    `${demos.length} bloc(s) de démonstration qui écrivent une entreprise`);

  /* UNE DEMANDE DÉJÀ OUVERTE — l'index `idx_demandes_pro_une_ouverte`.
     Relecture adverse du 15/10, mesuré : la base disait « cela existe
     déjà », la démonstration disait mieux, et l'écran « Revérifier mon
     SIRET » poussait à envoyer une seconde demande vouée à l'échec. La
     phrase vient de `messageClair`, des deux côtés : on la FAIT TOURNER sur
     l'erreur exacte de PostgreSQL, et la démonstration lève cette erreur-là. */
  const doublon = Object.assign(new Error('duplicate key value violates unique constraint '
    + '"idx_demandes_pro_une_ouverte"'), { code: '23505' });
  const { messageClair: traduire } = await import('../src/lib/erreurs.js');
  const phrase = traduire(doublon, 'La demande n’est pas partie');
  verifier('une seconde demande ouverte se dit en clair, et dit quoi faire',
    /déjà une demande de compte professionnel en attente/.test(phrase)
    && /profil/.test(phrase) && !/cela existe déjà/.test(phrase), phrase);
  verifier('…et la démonstration lève l’erreur EXACTE de la base, pas une phrase à elle',
    /refusDeLaBase\('23505', 'duplicate key value violates unique constraint '\s*\+\s*'"idx_demandes_pro_une_ouverte"'\)/
      .test(api));
}

console.log('\nUne panne du SERVICE se dit en français, et n’accuse ni l’artisan ni son réseau');
{
  /* LES FORMES RENDUES PENDANT UNE PANNE — PostgREST, PostgreSQL, la
     passerelle de Supabase. Relevées par la relecture « données » des étapes
     4 à 7 du devis en faisant tourner `messageClair` : toutes sortaient en
     anglais sur chaque rangée d'un devis, dont la panne du 02/10 (la couche
     API qui redémarre) ; et `PGRST003` passait pour une coupure du
     téléphone. On FAIT TOURNER la fonction sur chacune. */
  const { messageClair: traduire, estUnePanneDuService } = await import('../src/lib/erreurs.js');
  const SERVICE = /service d’Opus n’a pas répondu correctement/;
  const formes = [
    ['passerelle 502 (Kong)', { message: 'An invalid response was received from the upstream server' }, SERVICE],
    ['passerelle 503 (Envoy)', { message: 'upstream connect error or disconnect/reset before headers. reset reason: connection failure' }, SERVICE],
    ['Cloudflare 520 (HTML)', { message: '<!DOCTYPE html><html><head><title>Error 520</title></head></html>' }, SERVICE],
    ['429', { message: 'Too Many Requests' }, SERVICE],
    ['PGRST000', { code: 'PGRST000', message: 'Could not connect with the database due to an incorrect db-uri or due to the database being unavailable' }, SERVICE],
    ['PGRST001', { code: 'PGRST001', message: 'Database client error. Retrying the connection.' }, SERVICE],
    ['PGRST002', { code: 'PGRST002', message: 'Could not query the database for the schema cache. Retrying.' }, SERVICE],
    ['PGRST003 (« timed out »)', { code: 'PGRST003', message: 'Timed out acquiring connection from connection pool.' }, SERVICE],
    ['08006', { code: '08006', message: 'connection to server was lost' }, SERVICE],
    ['53300', { code: '53300', message: 'sorry, too many clients already' }, SERVICE],
    ['57P01', { code: '57P01', message: 'terminating connection due to administrator command' }, SERVICE],
    ['40001', { code: '40001', message: 'could not serialize access due to concurrent update' }, SERVICE],
    ['55P03', { code: '55P03', message: 'could not obtain lock on row in relation "devis"' }, SERVICE],
    ['abandon postgrest', { code: '', message: 'AbortError: Aborted' }, /pas de connexion/],
    ['PGRST303', { code: 'PGRST303', message: 'JWT issued at future' }, /session a expiré/],
    ['22P02', { code: '22P02', message: 'invalid input syntax for type uuid: "null"' }, /défaut d’Opus, pas le vôtre/],
    ['PGRST102', { code: 'PGRST102', message: 'Empty or invalid json' }, /défaut d’Opus, pas le vôtre/],
  ];
  const ANGLAIS = /\b(the|could|error|failed|invalid|upstream|connection|database|retrying|too many|lock|serialize|aborted|jwt)\b|<!doctype|<html/i;
  const fautes = formes.map(([nom, e, attendu]) => [nom, traduire(e, 'Cette ligne'), attendu])
    .filter(([, m, attendu]) => !attendu.test(m) || ANGLAIS.test(m))
    .map(([nom, m]) => `${nom} → ${m}`);
  verifier(`${formes.length} formes de panne → une phrase FRANÇAISE, et la bonne (service, réseau, session, défaut d’Opus)`,
    fautes.length === 0, fautes.join(' | '));
  verifier('…et une vraie coupure du téléphone reste « pas de connexion », jamais « le service »',
    /pas de connexion/.test(traduire({ message: 'TypeError: Network request failed' }, 'x'))
    && !estUnePanneDuService({ message: 'TypeError: Network request failed' })
    && !estUnePanneDuService({ code: '23514', message: 'new row violates check constraint "devis_ligne_offert_check"' }));
  verifier('…et quand RIEN n’est affiché, la phrase du réseau ne promet pas que « ce qui est affiché reste lisible »',
    !/reste lisible/.test(traduire({ message: 'Failed to fetch' }, 'Ce devis', { rienAffiche: true }))
    && /reste lisible/.test(traduire({ message: 'Failed to fetch' }, 'Ce devis')));
}

console.log('\nSur le TÉLÉPHONE, une coupure se dit en français (le fetch d’Expo, 09/12/2026)');
{
  /* LE DÉFAUT DU 09/12/2026, vu sur l'iPhone du propriétaire en mode avion,
     dans l'aperçu d'un devis : « [lecture du devis] Error: fetch failed:
     UnexpectedException: La connexion Internet semble interrompue. (at
     ExpoModulesCore/Promise.swift:56) ». Expo 57 remplace le `fetch`
     global du téléphone par le sien, dont TOUTES les erreurs commencent
     par « fetch failed: » suivi du message natif, dans la langue du
     téléphone. Aucun contrôle ne connaissait cette forme : les essais se
     font au navigateur, qui dit « Failed to fetch ». Les formes ci-dessous
     sont celles que rendent les VRAIES bibliothèques Supabase du dépôt
     (2.116.0) quand le fetch d'Expo rejette — relevées le 09/12 sous node,
     la première au caractère près de la capture de l'iPhone. */
  const {
    messageClair: traduire, estUnProblemeDeReseau, estUnePanneDuService, estDefinitif,
  } = await import('../src/lib/erreurs.js');
  const natifs = [
    'UnexpectedException: La connexion Internet semble interrompue. (at ExpoModulesCore/Promise.swift:56)',
    'UnexpectedException: The Internet connection appears to be offline. (at ExpoModulesCore/Promise.swift:56)',
    'UnexpectedException: La requête a expiré. (at ExpoModulesCore/Promise.swift:56)',
    'UnexpectedException: La connexion réseau a été perdue. (at ExpoModulesCore/Promise.swift:56)',
    'UnexpectedException: Un serveur avec le nom d’hôte indiqué est introuvable. (at ExpoModulesCore/Promise.swift:56)',
    'FetchRequestCanceledException: Fetch request has been canceled (at Expo/NativeResponse.swift:63)',
    'The operation was aborted.',
    'java.net.UnknownHostException: Unable to resolve host "lqzqdoiiqgqapqldrewg.supabase.co": No address associated with hostname',
  ];
  const formesExpo = natifs.flatMap((n) => [
    [`postgrest « ${n.slice(0, 40)}… »`, { message: `Error: fetch failed: ${n}`, details: 'pile', hint: '', code: '' }],
    [`storage-js « ${n.slice(0, 40)}… »`, Object.assign(new Error(`fetch failed: ${n}`), { name: 'StorageUnknownError' })],
    [`auth-js « ${n.slice(0, 40)}… »`, Object.assign(new Error(`fetch failed: ${n}`), { name: 'AuthRetryableFetchError', status: 0 })],
    [`fetch nu « ${n.slice(0, 40)}… »`, new Error(`fetch failed: ${n}`)],
  ]);
  /* Ce qui trahit un message natif ou anglais : le détecteur ANGLAIS du
     bloc précédent ne voit pas « UnexpectedException: La connexion… ». */
  const FUITE = /exception\b|\.swift|\(at |fetch failed|java\.|\b(the|could|error|failed|invalid|aborted)\b/i;
  const fautes = formesExpo
    .map(([nom, e]) => [nom, estUnProblemeDeReseau(e), traduire(e, 'Cette ligne'), traduire(e, '', { rienAffiche: true })])
    .filter(([, reseau, avecSujet, rien]) => !reseau || !/pas de connexion/.test(avecSujet) || FUITE.test(avecSujet)
      || rien !== 'Pas de connexion. Vérifiez votre réseau, puis réessayez.')
    .map(([nom, , avecSujet]) => `${nom} → ${avecSujet}`);
  verifier(`${formesExpo.length} formes du fetch d’Expo (iPhone et Android, par postgrest, storage, auth, et nues) → « pas de connexion », en français`,
    fautes.length === 0, fautes.join(' | '));
  const capture = { message: `Error: fetch failed: ${natifs[0]}`, details: 'pile', hint: '', code: '' };
  verifier('…la forme EXACTE de la capture du 09/12 donne, dans l’aperçu, « [lecture du devis] Pas de connexion. Vérifiez votre réseau, puis réessayez. »',
    `[lecture du devis] ${traduire(capture, '', { rienAffiche: true })}`
      === '[lecture du devis] Pas de connexion. Vérifiez votre réseau, puis réessayez.');
  verifier('…et elle n’est ni définitive (l’artisan peut réessayer), ni une panne du service d’Opus',
    formesExpo.every(([, e]) => !estDefinitif(e) && !estUnePanneDuService(e)));
  /* LES CONTRE-CAS : ce que la règle ne doit PAS prendre pour une coupure. */
  verifier('…mais un serveur qui a RÉPONDU « fetch failed » (sans deux-points : undici, côté serveur) n’est pas le réseau du téléphone',
    !estUnProblemeDeReseau({ name: 'StorageApiError', message: 'fetch failed', status: 500 }));
  verifier('…ni une requête arrêtée par la BASE (57014), même si son message contenait « fetch failed: »',
    !estUnProblemeDeReseau({ code: '57014', message: 'canceling statement due to statement timeout (fetch failed: x)' }));
  /* LA GARDE DE FORME : une mise à jour d'Expo qui changerait le préfixe,
     ou qui rendrait le fetch de React Native, fait rougir ICI — avant que
     l'iPhone ne recommence à afficher de l'anglais. Lu dans `node_modules`
     (ce contrôle demande `npm ci`, comme `verifier-echelles`). */
  let fetchErreurs = '';
  let runtime = '';
  try {
    fetchErreurs = readFileSync('node_modules/expo/src/winter/fetch/FetchErrors.ts', 'utf8');
    runtime = readFileSync('node_modules/expo/src/winter/runtime.native.ts', 'utf8');
  } catch (x) { /* rougit juste en dessous */ }
  verifier('…et le fetch d’Expo écrit toujours « fetch failed: » devant le message natif, sans poser de nom (node_modules/expo)',
    fetchErreurs.includes('super(`fetch failed: ${message}`)') && !/this\.name\s*=/.test(fetchErreurs),
    'la forme des erreurs réseau du téléphone a changé : relevez-la sur l’iPhone, puis adaptez estUnProblemeDeReseau() (src/lib/erreurs.js)');
  /* La bande du démarrage hors ligne disait « Ce qui est affiché date de
     votre dernière visite » : FAUX, Opus ne garde rien d'une ouverture à
     l'autre. Jamais vue sur l'iPhone tant que la coupure n'y était pas
     reconnue ; elle devient le cas normal avec la ligne « fetch failed: ». */
  const bande = sansCommentaires(ui).match(/export function BandeHorsLigne[\s\S]*?\n}\n/);
  verifier('…et la bande « Pas de connexion » ne promet plus « votre dernière visite » (Opus ne garde rien d’une ouverture à l’autre)',
    !!bande && !/dernière visite/.test(bande[0]) && /Pas de connexion\./.test(bande[0]));
  verifier('…et c’est bien lui que le téléphone utilise (runtime.native.ts installe « fetch »)',
    /install\('fetch'/.test(runtime) && /EXPO_PUBLIC_USE_RN_FETCH/.test(runtime),
    'Expo n’installe plus son fetch : les erreurs réseau du téléphone ont peut-être repris une autre forme');
}

/* 2c-3b-4b, ÉTAPE F (plan v2 de la reprise, §F.3) — N13, N13 bis : après
   le numéro, un échec se dit en ROUGE, jamais en vert ; et la fiche d'un
   devis validé non plus. Lu dans l'ARBRE, sans les commentaires. */
{
  const ts = (await import('typescript')).default;
  const imprimeur = ts.createPrinter({ removeComments: true });
  const arbre = (f) => ts.createSourceFile(f, lire(f), ts.ScriptTarget.Latest, true, ts.ScriptKind.JSX);
  const imp = (n, sf) => imprimeur.printNode(ts.EmitHint.Unspecified, n, sf).replace(/\s+/g, ' ').trim();
  const fonction = (sf, nom) => {
    let t = null;
    const v = (n) => {
      if (t) return;
      if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.name.text === nom && n.initializer) {
        let i = n.initializer;
        if (ts.isCallExpression(i) && i.arguments.length && /useCallback/.test(i.expression.getText(sf))) [i] = i.arguments;
        if (ts.isArrowFunction(i) || ts.isFunctionExpression(i)) { t = i; return; }
      }
      ts.forEachChild(n, v);
    };
    v(sf);
    return t;
  };
  const APP = arbre('src/OpusApp.js');
  const numerote = fonction(APP, 'devisNumerote');
  const NUMEROTE = [
    'const ok = !!r && r.ok === true;',
    'if (r && r.phrase) { if (ok) showBanner(r.phrase); else showErreur(r.phrase); }',
    'const d = r && r.devis ? r.devis : null;',
    'if (!d || !d.id) { revenirDuDevis(); return; }',
    "if (devisLus && devisEtat !== 'chargement') chargerDevis();",
    "poserFicheDuDevis({ ...d, etat: ok ? 'valide' : 'a_ranger' }, origineDevis);",
  ];
  const lu = numerote && ts.isBlock(numerote.body) ? numerote.body.statements.map((x) => imp(x, APP)) : [];
  const props = [];
  const vp = (n) => {
    if ((ts.isJsxSelfClosingElement(n) || ts.isJsxOpeningElement(n)) && n.tagName.getText(APP) === 'SaisieDevisScreen') {
      for (const a of n.attributes.properties) if (ts.isJsxAttribute(a) && ['onDevisNumerote', 'onErreur'].includes(a.name.getText(APP))) props.push(imp(a, APP));
    }
    ts.forEachChild(n, vp);
  };
  vp(APP);
  const ui = sansCommentaires(lire('src/components/ui.js'));
  verifier('N13 `devisNumerote` (OpusApp), figé ENTIER : un numéro obtenu se dit en VERT seulement quand le document est rangé (`r.ok`), '
    + 'en ROUGE sinon (`showErreur`, le fond `C.bad`) — puis la fiche du devis, « validé » ou « à ranger » ; la saisie le reçoit tel quel',
  JSON.stringify(lu) === JSON.stringify(NUMEROTE)
    && JSON.stringify(props.sort()) === JSON.stringify(['onDevisNumerote={devisNumerote}', 'onErreur={showErreur}'])
    && /const showErreur = \(msg\) => showBanner\(msg, true\);/.test(sansCommentaires(app))
    && /bannerErreur:\s*\{[^}]*backgroundColor:\s*C\.bad/.test(ui),
  `${JSON.stringify(lu)} ; ${JSON.stringify(props)}`);
  /* N13 bis — LA FICHE : la vibration de réussite et le bandeau vert
     (`onDocumentRange`, puis `showBanner` dans `documentRange`) SEULEMENT
     dans la branche `issue.ok === true` ; un échec passe par
     `direEchecDocument`, rendu en `s.erreur` (`C.bad`). */
  const FICHE = arbre('src/screens/FicheDevisValide.js');
  const ranger = fonction(FICHE, 'ranger');
  const succes = [];
  const vs = (n) => {
    if (ts.isCallExpression(n)) {
      const t = imp(n.expression, FICHE);
      if (t === 'retour.reussite' || t === 'onDocumentRange') {
        let dansOk = false;
        for (let p = n.parent; p && p !== ranger; p = p.parent) {
          if (ts.isIfStatement(p) && imp(p.expression, FICHE) === 'issue && issue.ok === true') dansOk = true;
        }
        succes.push(`${t}:${dansOk}`);
      }
    }
    ts.forEachChild(n, vs);
  };
  if (ranger) vs(ranger);
  const appelsEchec = ranger ? ranger.body.statements.map((x) => imp(x, FICHE)).filter((x) => x.startsWith('direEchecDocument(')) : [];
  const range = fonction(APP, 'documentRange');
  const fiche = sansCommentaires(lire('src/screens/FicheDevisValide.js'));
  verifier('N13 bis jamais de VERT pour un échec, dans la fiche non plus (B14) : `retour.reussite()` et `onDocumentRange` (le bandeau vert) '
    + 'seulement dans la branche `issue.ok === true` de « Ranger le document » ; un échec par `direEchecDocument`, rendu en rouge (`s.erreur`, '
    + '`C.bad`) ; et `documentRange` n’a qu’un bandeau, celui de la réussite',
  JSON.stringify(succes.sort()) === JSON.stringify(['onDocumentRange:true', 'retour.reussite:true']) && appelsEchec.length === 1
    && /\{!!echecDocument && <Text style=\{s\.erreur\}>\{echecDocument\}<\/Text>\}/.test(fiche)
    && /erreur:\s*\{[^}]*color:\s*C\.bad/.test(fiche)
    /* 2c-5a (constructeur 3, T20), CHANGÉ EN LE DISANT : `documentRange`
       relit AUSSI le rangement de la fiche (rangé, le devis quitte la
       bande et sa réponse peut se noter) — une lecture, pas un bandeau. */
    && !!range && JSON.stringify(range.body.statements.map((x) => imp(x, APP)))
      === JSON.stringify(['if (phrase) showBanner(phrase);', "if (devisLus && devisEtat !== 'chargement') chargerDevis();",
        'lireLeRangementDeLaFiche(id, { discret: true });']),
  `${JSON.stringify(succes)} ; ${appelsEchec.length} échec(s)`);
}

/* 2c-4b, COMMIT 8 (cahier 2c-4 v3 §6.6, T20) — LES REJETS D'UN
   TÉLÉCHARGEMENT (`downloadFileAsync` d'`expo-file-system`, qui prépare les
   fichiers de « Envoyer à votre client »). Leur message est TRADUIT par iOS :
   relevé sur l'iPhone du propriétaire le 22/12 (la sonde de 2c-4a),
   « UnableToDownloadException: Unable to download a file: La connexion
   Internet semble interrompue. (at ExpoFileSystem/FileSystemDownload.swift:
   296) » en mode avion, et « … La requête a expiré. … » en arrière-plan, tous
   deux sous le code ERR_UNABLE_TO_DOWNLOAD. La règle de T20 vit dans
   `classerUnEchec` (`envoi-devis.js`), PAS dans `erreurs.js` : à l'étape du
   téléchargement, un rejet n'est jamais pris pour du réseau ni pour un
   fichier absent par son TEXTE — la chaîne relit la LISTE.
   ÉCART AU CAHIER, dit dans le commit : le cahier voulait vérifier ici
   qu'`estUnProblemeDeReseau` ne prend AUCUN de ces rejets pour du réseau.
   C'est faux pour la forme ANGLAISE du délai (« The request timed out. »,
   reconnue comme coupure depuis le 09/12, à raison, pour les lectures) —
   MESURÉ. Ce qui tient T20, et que ce contrôle vérifie : `classerUnEchec`
   n'appelle `estUnProblemeDeReseau` qu'aux étapes de liste, de signature et
   de relecture, JAMAIS au téléchargement, quoi qu'il en dise ; et le volet
   n'affiche jamais le message (CTL-5, `verifier-devis`). */
console.log('\nLes rejets d’un téléchargement de l’envoi (2c-4b, T20) : jamais « réseau » ni « absent » par leur texte');
{
  const { classerUnEchec } = await import('../src/lib/envoi-devis.js');
  const { estUnProblemeDeReseau } = await import('../src/lib/erreurs.js');
  const rejet = (fin) => Object.assign(new Error(`UnableToDownloadException: Unable to download a file: ${fin} (at ExpoFileSystem/FileSystemDownload.swift:296)`),
    { code: 'ERR_UNABLE_TO_DOWNLOAD' });
  const FORMES = [
    ['mode avion, en français (MESURÉ le 22/12)', rejet('La connexion Internet semble interrompue.')],
    ['arrière-plan, en français (MESURÉ le 22/12)', rejet('La requête a expiré.')],
    ['mode avion, en anglais', rejet('The Internet connection appears to be offline.')],
    ['délai, en anglais', rejet('The request timed out.')],
    ['connexion perdue, en français', rejet('La connexion réseau a été perdue.')],
    ['un statut 500', rejet('response has status 500')],
  ];
  const fautes = FORMES.map(([nom, e]) => [nom, classerUnEchec(e, 'telechargement')])
    .filter(([, c]) => !c || c.classe !== 'telechargement').map(([nom, c]) => `${nom} → ${c && c.classe}`);
  verifier(`${FORMES.length} rejets d’un téléchargement (dont les deux formes RELEVÉES sur l’iPhone) → « telechargement », jamais « reseau » ni `
    + '« absent » : la chaîne relit alors la liste (T20)', fautes.length === 0, fautes.join(' | '));
  /* La forme anglaise du délai EST une coupure pour `estUnProblemeDeReseau`
     (lectures, signatures) ; au téléchargement, elle reste illisible par
     règle. Les deux à la fois, sinon le contrôle ne prouverait rien. */
  verifier('…même la forme anglaise du délai, qu’`estUnProblemeDeReseau` prend pour une coupure (lectures, signatures), reste « telechargement » '
    + 'au téléchargement — la même erreur, à l’étape de la signature, est « reseau »',
  estUnProblemeDeReseau(FORMES[3][1]) && classerUnEchec(FORMES[3][1], 'telechargement').classe === 'telechargement'
    && classerUnEchec(FORMES[3][1], 'signature').classe === 'reseau');
  verifier('…un refus HTTP du téléchargement (« response has status 403 ») → « refuse », avec son statut',
    (() => { const c = classerUnEchec(rejet('response has status 403'), 'telechargement'); return c.classe === 'refuse' && c.statut === 403; })());
  /* Et le corps de `classerUnEchec` : `estUnProblemeDeReseau` n'y est lu
     qu'une fois, gardé par les trois étapes de lecture. */
  const source = sansCommentaires(lire('src/lib/envoi-devis.js'));
  const corps = (source.match(/export function classerUnEchec\([^)]*\) \{[\s\S]*?\n\}\n/) || [''])[0];
  const appels = corps.match(/estUnProblemeDeReseau\(/g) || [];
  verifier('…et dans `classerUnEchec`, `estUnProblemeDeReseau` n’est appelé qu’UNE fois, sous la garde des étapes « liste », « signature », '
    + '« relecture »',
  appels.length === 1 && /if \(\['liste', 'signature', 'relecture'\]\.includes\(etape\) && estUnProblemeDeReseau\(e\)\)/.test(corps),
  `${appels.length} appel(s)`);
}

/* 2c-5a (constructeur 4, cahier 2c-5 v2 §7.4) : LES REFUS D'UNE RÉPONSE
   NOTÉE, OP035. La base écrit sa phrase (section 57.4 de `schema.sql`) ;
   l'application la rend TELLE QUELLE (`messageClair`), et chacune est un
   refus DÉFINITIF : jamais « Réessayer », qui rendrait la même réponse. Les
   quatre phrases sont écrites ICI en toutes lettres (une vérification qui
   importerait le texte qu'elle juge ne verrait rien changer) ; la même
   phrase, découpée de la même façon, doit être dans `schema.sql` (la base
   la lève), et `REFUS_REPONSE` (`erreurs.js`) en est la copie. Et aucun
   message brut : `ReponseDuDevis.js` et la fiche passent par `messageClair`
   (la liste fermée des afficheurs, plus haut, le tient pour tout `src/`). */
console.log('\nLes refus d’une réponse notée (OP035, 2c-5a)');
{
  const { REFUS_REPONSE, messageClair, estUnRefusDefinitif, estUnProblemeDeReseau } = await import('../src/lib/erreurs.js');
  const OP035 = {
    OP035_non_valide: 'On ne note la réponse que d’un devis validé. Rien n’a été enregistré.',
    OP035_non_range: 'Le document de ce devis n’est pas encore rangé : rangez-le d’abord, puis notez la réponse de votre client. Rien n’a été enregistré.',
    OP035_avant: 'Cette date est avant celle du devis (le %) : choisissez une autre date. Rien n’a été enregistré.',
    OP035_futur: 'Cette date est après aujourd’hui : choisissez une autre date. Rien n’a été enregistré.',
  };
  const ecarts = Object.entries(OP035).filter(([k, t]) => REFUS_REPONSE[k] !== t).map(([k]) => k);
  verifier('les quatre phrases d’OP035 de `REFUS_REPONSE`, mot pour mot (non validé, document pas rangé, avant le jour du devis, après '
    + 'aujourd’hui) — et rien d’autre dans `REFUS_REPONSE`',
  ecarts.length === 0 && JSON.stringify(Object.keys(REFUS_REPONSE).sort()) === JSON.stringify(Object.keys(OP035).sort()), ecarts.join(', '));
  const schema = lire('supabase/schema.sql');
  const debut = (t) => t.split(' (le %)')[0].split(' : ')[0];
  const absentes = Object.entries(OP035).filter(([, t]) => !schema.includes(debut(t))).map(([k]) => k);
  verifier('…et chacune est levée par la base (son début est dans `schema.sql`, section 57.4)', absentes.length === 0, absentes.join(', '));
  const refus = (detail, texte) => Object.assign(new Error(texte), { code: 'OP035', details: detail });
  const rendues = Object.entries(OP035).map(([k, t]) => {
    const texte = t.replace('%', '12/12/2026');
    const e = refus(k.slice(6), texte);
    return { k, definitif: estUnRefusDefinitif(e), clair: messageClair(e), texte, reseau: estUnProblemeDeReseau(e) };
  });
  const fautes = rendues.filter((r) => !r.definitif || r.reseau || !String(r.clair).includes(r.texte)).map((r) => `${r.k} : ${r.clair}`);
  verifier('…chaque refus OP035 est DÉFINITIF (jamais « Réessayer »), n’est pas pris pour une coupure, et `messageClair` rend la '
    + 'phrase de la base telle quelle', fautes.length === 0, fautes.slice(0, 2).join(' | '));
  const coupure = Object.assign(new TypeError('Failed to fetch'), {});
  verifier('…et la contre-épreuve : une coupure n’est PAS un refus définitif', !estUnRefusDefinitif(coupure) && estUnProblemeDeReseau(coupure));
}

/* 2c-5b (plan, étape 7) : LES REFUS D'UNE NOUVELLE VERSION, OP036. La même
   règle que pour OP035, juste au-dessus : la base écrit sa phrase (section 58
   de `schema.sql`, trois levées dans le déclencheur, trois dans
   `refaire_devis`), l'application la rend TELLE QUELLE, et aucun de ces refus
   ne propose « Réessayer » : le même appel rendrait la même réponse. Avant
   2c-5b, OP036 était rangé parmi les codes qu'on réessaie (rien ne le
   levait) : le laisser là aurait fait toucher « Réessayer » sans fin à
   quelqu'un dont le devis est noté accepté.
   Les six phrases sont écrites ICI en toutes lettres. Et l'issue que l'écran
   lit (`issueDeLaVersion`, `reponse-devis.js`) est FAITE TOURNER : c'est elle,
   pas `estUnRefusDefinitif`, qui choisit le bouton. (`verifier-devis`, 5b.f et
   5b.j, tient l'octet pour octet et chaque autre issue ; ce bloc-ci répond à
   une seule question : que lit quelqu'un à qui la base dit non ?) */
console.log('\nLes refus d’une nouvelle version (OP036, 2c-5b)');
{
  const { REFUS_NOUVELLE_VERSION, messageClair, estUnRefusDefinitif, estUnProblemeDeReseau } = await import('../src/lib/erreurs.js');
  const { issueDeLaVersion } = await import('../src/lib/reponse-devis.js');
  const OP036 = {
    OP036_non_valide: 'On ne fait une nouvelle version que d’un devis validé. Rien n’a été préparé.',
    OP036_accepte: 'Vous avez noté ce devis accepté : si votre client l’a accepté, c’est un contrat, qui ne se change qu’avec son accord. '
      + 'Pour des travaux en plus, faites un nouveau devis : il ne remplace pas celui-ci. Rien n’a été préparé.',
    OP036_ancien_accepte: 'Le devis n° %, auquel celui-ci fait suite, est noté accepté : cette nouvelle version ne se valide pas. '
      + 'Supprimez ce brouillon, ou retirez d’abord la réponse notée sur le devis n° %. Rien n’a été validé.',
    OP036_lien_autre: 'Une fiche ou une demande liée à ce devis n’est plus à vous : faites plutôt un nouveau devis. Rien n’a été préparé.',
    OP036_demande_pleine: 'La demande ou l’urgence liée à ce devis a déjà vingt devis : la nouvelle version ne peut pas y être liée. '
      + 'Faites plutôt un nouveau devis. Rien n’a été préparé.',
    OP036_blocage: 'Ce devis est rattaché à une demande ou à une urgence à laquelle vous ne pouvez plus répondre : la nouvelle version '
      + 'ne peut pas y être rattachée. Rien n’a été préparé.',
  };
  const cles = Object.keys(OP036);
  const ecarts = cles.filter((k) => REFUS_NOUVELLE_VERSION[k] !== OP036[k]);
  verifier('les six phrases d’OP036 de `REFUS_NOUVELLE_VERSION`, mot pour mot (devis pas validé, noté accepté, l’ancien noté accepté, lien '
    + 'd’un autre, demande pleine, blocage) — et rien d’autre dans `REFUS_NOUVELLE_VERSION`',
  ecarts.length === 0 && JSON.stringify(Object.keys(REFUS_NOUVELLE_VERSION).sort()) === JSON.stringify([...cles].sort()), ecarts.join(', '));

  /* Dans le SQL, sans ses commentaires : une phrase restée dans un
     commentaire ne serait levée par personne. La phrase ENTIÈRE, suivie de
     SON détail avant l'ordre suivant : deux phrases permutées se voient. */
  const sql = lire('supabase/schema.sql').replace(/^[ \t]*--.*$/gm, '');
  const absentes = cles.filter((k) => {
    const i = sql.indexOf(`raise exception '${OP036[k]}'`);
    const suite = i < 0 ? '' : sql.slice(i, sql.indexOf(';', i));
    return !suite.includes(`errcode = 'OP036'`) || !suite.includes(`detail = '${k.slice(6)}'`);
  });
  const levees = (sql.match(/errcode = 'OP036'/g) || []).length;
  verifier('…et chacune est levée par la base, entière et sous SON détail (section 58) ; la base lève OP036 six fois, pas une de plus',
    absentes.length === 0 && levees === 6, `${absentes.join(', ')} · ${levees} levée(s)`);

  const rendues = cles.map((k) => {
    const texte = OP036[k].split('%').join('DEV-2099-0001');
    const e = Object.assign(new Error(texte), { code: 'OP036', details: k.slice(6) });
    const issue = issueDeLaVersion({ data: null, error: e });
    return { k, texte, definitif: estUnRefusDefinitif(e), reseau: estUnProblemeDeReseau(e), clair: messageClair(e, ''), issue };
  });
  const fautes = rendues.filter((r) => !r.definitif || r.reseau || r.clair !== r.texte).map((r) => `${r.k} : ${r.clair}`);
  verifier('…chaque refus OP036 est DÉFINITIF (jamais « Réessayer »), n’est pas pris pour une coupure, et `messageClair` rend la phrase de '
    + 'la base telle quelle', fautes.length === 0, fautes.slice(0, 2).join(' | '));
  const issues = rendues.filter(({ issue: i, texte }) => i.ok !== false || i.definitif !== true || i.coupure === true
    || i.identifiantPris === true || i.phrase !== texte).map((r) => `${r.k} : ${JSON.stringify({ ...r.issue, erreur: undefined })}`);
  verifier('…et l’issue que lit l’écran (`issueDeLaVersion`) la dit définitive, avec la même phrase : ni « Réessayer », ni « Opus ne sait '
    + 'pas si… », pour un devis que la base refuse', issues.length === 0, issues.slice(0, 2).join(' | '));
  const coupure = issueDeLaVersion({ data: null, error: new TypeError('Failed to fetch') });
  verifier('…et la contre-épreuve : une coupure, elle, n’est PAS définitive, et ne dit jamais « Rien n’a été préparé » (personne ne le sait)',
    coupure.ok === false && coupure.coupure === true && coupure.definitif !== true && !/Rien n’a été préparé/i.test(coupure.phrase),
    JSON.stringify({ ...coupure, erreur: undefined }));
}

console.log('');
if (echecs) {
  console.error(`✘ ${echecs} vérification(s) en échec.\n`);
  process.exit(1);
}
console.log('✔ L’application sait dire ce qui ne va pas. Ce qu’elle dit sur un '
  + 'iPhone sans réseau, seul le téléphone le confirmera.\n');
