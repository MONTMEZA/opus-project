/**
 * LA FILE D'ÉCRITURE D'UN DEVIS — une requête à la fois, et rien en double.
 *
 * POURQUOI ELLE EXISTE (lot 1 du module devis, 21/10/2026)
 * --------------------------------------------------------
 * Une ligne de devis s'enregistre quand on la quitte, quand on touche une
 * pastille, quand on ferme sa carte. Envoyées telles quelles, ces écritures
 * se croiseraient :
 *   - deux enregistrements rapprochés d'une ligne neuve partiraient avant
 *     la première réponse : deux insertions, deux lignes ;
 *   - les réponses reviennent dans le DÉSORDRE : un total plus ancien
 *     s'afficherait par-dessus le bon ;
 *   - une requête qui ne revient jamais n'atteint jamais le `catch`
 *     (l'incident du 01/10/2026) : la ligne aurait l'air enregistrée.
 *
 * CE QU'ELLE GARANTIT
 * -------------------
 *   1. UNE requête en vol à la fois, dans l'ordre d'arrivée — la création
 *      du devis passe toujours avant ses lignes ;
 *   2. deux écritures en attente pour la même ligne FUSIONNENT : la file ne
 *      garde que la valeur VOULUE de chaque ligne, et ne calcule ce qu'elle
 *      envoie qu'au moment de l'envoyer. Une insertion pas encore partie
 *      absorbe donc les modifications qui la suivent ;
 *   3. une ligne s'INSÈRE une fois, entière, puis ne se MODIFIE que par ce
 *      qui a changé. JAMAIS d'« upsert » : PostgreSQL juge la ligne
 *      PROPOSÉE avant de la fusionner, et un upsert partiel est refusé avec
 *      le mauvais message (le piège du lot T) ;
 *   4. chaque requête porte un DÉLAI (`avecDelai`, 8 s), et un délai dépassé
 *      ANNULE la requête (`signal`, que `ecrire` passe à `.abortSignal()`) :
 *      sans l'annulation, une écriture « perdue » pouvait arriver au serveur
 *      APRÈS la suivante et l'écraser (une modification), ou recréer une
 *      ligne que l'artisan venait de retirer (une insertion) — mesuré par la
 *      relecture des étapes 0-2 du 21/10/2026 ;
 *   5. une écriture renvoyée est la MÊME écriture : l'identifiant est choisi
 *      par le téléphone (`identifiant.js`). Une insertion qui rend 23505
 *      (la clé existe déjà) est RELUE : si la base la rend, c'est qu'elle
 *      était déjà faite — jamais un doublon, jamais un message ;
 *   6. une écriture dont on ignore l'issue (délai dépassé, réseau coupé)
 *      n'est jamais tenue pour faite NI pour refusée :
 *        - une insertion reste une INSERTION à renvoyer, jamais une
 *          modification (modifier une ligne absente ne fait rien, sans
 *          erreur) ; et retirer la ligne envoie une suppression ;
 *        - les colonnes d'une modification deviennent INCONNUES : elles
 *          repartent à la prochaine écriture, même si l'artisan revient à
 *          l'ancienne valeur (sinon la file croirait la base à 45 € quand elle
 *          est peut-être à 50 €) ;
 *   7. quand la file devient INACTIVE après une écriture confirmée (ou dont
 *      l'issue est inconnue), les totaux sont RELUS — quelle que soit l'issue
 *      de la dernière opération : une ligne refusée après une ligne
 *      enregistrée ne doit pas laisser à l'écran un total qui ignore la
 *      première. Un compteur de génération jette une relecture partie avant
 *      une autre écriture : une réponse en retard n'affiche jamais un total
 *      périmé. ET UNE RELECTURE JETÉE NE FAIT PAS OUBLIER QU'IL FAUT RELIRE
 *      (relecture du vert, VERT-3, 25/11/2026) : `aRelire` ne retombe qu'au
 *      moment où l'événement `totaux` (ou `totaux_illisibles`) part sous la
 *      génération COURANTE. Avant, il retombait au DÉPART de la relecture :
 *      une ligne partie pendant cette relecture la faisait jeter, et si cette
 *      ligne était REFUSÉE, plus rien ne relisait — la liste « Pour le
 *      remettre » gardait celle d'avant l'écriture confirmée, et pouvait
 *      passer au vert sur une base qui comptait un point. Désormais le
 *      prochain repos de la file relit. Une seule relecture à la fois sous
 *      une même génération (`generationRelue`) : un passage « à vide » de la
 *      file pendant qu'elle est en vol (une carte fermée sans rien changer)
 *      n'en lance pas une seconde. Mais une écriture CONFIRMÉE pendant
 *      ce vol remet ce compteur à vide : la relecture en vol a pu lire la
 *      base avant elle, une seconde part, et seule la relecture la plus
 *      récente peut parler (vérification du vert, 26/11/2026).
 *      `relectureAVenir()` le dit à l'écran ;
 *   8. l'état de chaque ligne est public : `locale` (jamais partie :
 *      incomplète, ou refusée avant l'envoi), `en_cours`, `enregistree`,
 *      `echec` — et `null` pour ce que la file ne connaît plus (retiré, ou le
 *      devis supprimé ; l'événement `supprimee` le dit). `enAttente()` compte
 *      les lignes qui ne sont pas enregistrées, UNE SUPPRESSION PAS ENCORE
 *      FAITE COMPRISE : une ligne retirée à l'écran mais toujours en base
 *      n'a pas l'air d'un travail fait ;
 *   9. un interblocage (40P01) se retente UNE fois : la transaction a été
 *      annulée en entier, la retenter ne double rien. Au second, `echec` ;
 *  10. supprimer le brouillon ne perd RIEN quand la suppression échoue : la
 *      file se met en pause (plus rien ne PART, ce qui attend reste), la
 *      requête en vol finit, la suppression part ; si elle échoue, le devis
 *      reprend son état et la file repart. Une fois supprimé, plus rien ne
 *      s'y écrit.
 *
 * LA REQUÊTE TARDIVE, ET CE QUI LA FERME (section 49.5 bis de `schema.sql`,
 * 21/10/2026). L'annulation n'arrête que ce que le serveur n'a pas encore
 * reçu. Une requête déjà reçue, mais dont la réponse se perd, s'exécute
 * quand même — et si elle passe APRÈS la suivante, une ancienne valeur
 * gagne, une ligne retirée revient, une ligne remise repart. Un ordre de
 * passage ne se répare que là où les requêtes passent : dans la BASE. La
 * file y met ce qu'il faut :
 *  11. chaque écriture porte un NUMÉRO (`generation`) qui ne fait que
 *      monter — le plus grand entre le précédent + 1, l'horloge du devis lue
 *      à l'ouverture (`horloge`) + 1, et l'heure du téléphone en
 *      millisecondes, pour qu'une application relancée reparte au-dessus de
 *      tout ce qu'elle avait pu envoyer. La base REFUSE (OP015) une écriture
 *      dont le numéro ne dépasse pas l'horloge du devis : la tardive, plus
 *      ancienne, ne passe plus. Le numéro voyage À CÔTÉ des valeurs
 *      (`op.generation`), jamais parmi elles : ce n'est pas une donnée de
 *      l'écran, et `ecrire` le pose sur la ligne envoyée ;
 *  12. une SUPPRESSION ne porte pas de valeur : elle porte une CONDITION
 *      (`op.generationMax` — `ecrire` filtre `generation < N`). Arrivée
 *      après que la ligne a été retouchée, ou le devis, elle ne supprime
 *      rien ;
 *  13. une ligne dont une INSERTION est partie sans réponse (délai, réseau)
 *      n'existe peut-être pas encore quand on la retire : sa suppression ne
 *      trouverait rien, puis l'insertion arriverait. La file fait d'abord
 *      MONTER l'horloge du devis (`lever` : une modification du devis sans
 *      valeur, avec un numéro), puis supprime : l'insertion en retard, plus
 *      ancienne que l'horloge, est refusée quand elle arrive ;
 *  14. un refus OP015 de l'écriture EN COURS veut dire qu'un autre appareil
 *      a écrit avec un numéro plus grand : la file RELIT l'horloge, la ligne
 *      passe en échec, et « Réessayer » repart au-dessus — écraser ce que
 *      l'autre vient d'enregistrer est un choix de l'artisan, pas de la file ;
 *  15. un refus OP016 — numéro absent, nul, négatif, ou au-delà de
 *      `NUMERO_MAX` — n'est PAS un autre appareil : c'est cette version de
 *      l'application qui écrit mal. La ligne passe en échec, et la file NE
 *      relit PAS l'horloge (la relire ne réparerait rien).
 *
 * CE QU'UN REFUS MET À PART (relecture finale du lot 2a, ÉCRAN-F1 et TC-4,
 * 04/11/2026). L'en-tête est UNE écriture, qui porte tout ce qui n'est pas
 * en base. Un refus définitif d'une partie le faisait retomber sur TOUT ce
 * qui suivait : la réduction retirée, refusée par le plafond, repartait avec
 * l'objet tapé ensuite — refusés ensemble, et l'écran ne parlait que de la
 * réduction (reproduit par la vraie file et la base de démonstration).
 *  16. `aPart(erreur)` (passé par `api.js` : ce fichier n'importe que
 *      `meme-valeur.js`, qui n'importe rien) dit
 *      les colonnes que vise un refus de l'en-tête — `devis_plafond_check`
 *      ne peut venir que de la réduction. Ces colonnes sont TENUES à part,
 *      avec la valeur refusée : ce qui ne les touche pas part SEUL, tout de
 *      suite (la contrainte ne juge que les totaux), et la ligne d'état reste
 *      « en échec » sur le refus tenu — re-posée SANS signal neuf (`retenu`
 *      dans l'événement : l'écran ne vibre pas pour un objet enregistré) ;
 *  17. ce qui est tenu repart quand l'artisan le CHANGE (une autre valeur),
 *      s'en va quand il le REMET comme en base, et part sur demande expresse
 *      seulement : `reessayer(cle, { retenues: true })`, que fait le renvoi
 *      du plafond (`rejouerLesRefusDuPlafond`, devis.js). Un « Réessayer »
 *      ordinaire renvoie le reste, jamais le refus tenu.
 *
 * CE QUE L'ÉCRAN DOIT SAVOIR D'UN RENVOI (relecture 6 de 2b-1, 07/11/2026).
 *  18. une écriture RENVOYÉE APRÈS UN ÉCHEC — `reessayer()`, que ce soit un
 *      « Réessayer » de l'artisan (une ligne, l'en-tête, un retrait) ou le
 *      renvoi automatique du plafond — porte une marque (`renvoi`) tant
 *      qu'elle est EN ROUTE ; `renvoisEnRoute()` rend leurs clés. La marque
 *      tombe dès que l'entrée quitte « en cours » (enregistrée, locale, de
 *      nouveau en échec) ou disparaît. Pourquoi : l'état seul ne dit pas
 *      d'où vient un « en cours », et la ligne « Pour le remettre » doit
 *      garder sa grande place pendant un renvoi — la phrase « pas compté »
 *      s'y tait, puisque plus rien n'est en échec (devis.js,
 *      `garderLaPlace`). Un renvoi fait quand le devis n'est PAS en base ne
 *      porte pas la marque : rien n'y est réservé, et rien ne doit l'être à
 *      son entrée en base. Ce qu'on a voulu PENDANT le vol d'un renvoi (une
 *      correction, un retrait, la même écriture remise) repart sans que
 *      l'entrée quitte « en cours » : la marque le suit, et la place ne se
 *      rend qu'à sa fin — un aller-retour plus tard, mais sans rebond si
 *      cette écriture échoue (relecture 7, RELIRE6-3 : c'est voulu). Et si
 *      c'est le RENVOI qui échoue, ce qui a été voulu pendant son vol repart
 *      AVEC la marque (« Poste suivant » enregistre la carte, puis
 *      `ouvrirCarte` l'enregistre encore, pendant le vol de la première).
 *      SONT AUSSI DES RENVOIS, et portent la marque (relecture 7 de 2b-1,
 *      08/11/2026, RELIRE6-1 et RELIRE6-2 — la place faisait 110 → 74 → 110
 *      points à 393, mesuré) :
 *        - une écriture d'une entrée EN ÉCHEC qui ne change RIEN à ce qui est
 *          voulu (`ligne()`, `modifierLigne()`, `devis()`) : la carte d'une
 *          ligne en échec fermée sans rien toucher renvoie la même écriture,
 *          c'est « Réessayer » par une autre porte ;
 *        - retirer DE NOUVEAU une ligne dont la suppression a échoué ;
 *        - le reste d'un refus partiel de l'en-tête (16), remis en fin de
 *          file, et toute écriture de l'en-tête EN ÉCHEC pendant qu'un refus
 *          est TENU et le restera : la réduction refusée reste hors du
 *          compte quoi qu'il arrive à l'écriture.
 *      Une écriture d'une entrée EN ÉCHEC qui CHANGE quelque chose (l'artisan
 *      corrige la ligne ou l'en-tête à la main, retire une ligne qui ne
 *      l'était pas, change la réduction refusée) n'en porte pas : c'est un
 *      nouveau geste, et la marque posée sur le reste d'un refus partiel en
 *      attente tombe avec lui (`marquerSiRenvoi`).
 * Ce qui reste, et la base le dit aussi :
 *   - la CRÉATION d'un brouillon arrivée après sa suppression le fait
 *     réapparaître (rien au-dessus d'un devis ne porte d'horloge) — VIDE le
 *     plus souvent, mais pas toujours : une ligne partie sans réponse qui
 *     arrive APRÈS cette création en retard y entre (relecture de l'étape
 *     3). Il se voit dans « Mes devis » et se supprime ;
 *   - l'HEURE DU TÉLÉPHONE qui RECULE entre deux sessions (réglage à la
 *     main, correction par le réseau) : une requête de la session d'avant,
 *     encore en route, peut porter un numéro plus grand que ceux de la
 *     nouvelle, et passer après elle. Fenêtre de quelques secondes.
 *
 * CE FICHIER N'IMPORTE QU'UN FICHIER, QUI N'IMPORTE RIEN : `meme-valeur.js`
 * (étape 2b-5, décision T4). Il reçoit tout le reste de ce qu'il appelle :
 * les écritures (`ecrire`), les relectures (`relireUn`, `relireTotaux`), le
 * délai (`avecDelai`, celui de `erreurs.js`) et le générateur
 * d'identifiants. C'est ce qui permet à `verifier-devis` de le faire
 * tourner sous `node`, avec de fausses écritures, des délais dépassés et des
 * réponses dans le désordre — ce qu'aucun navigateur ne reproduit à la
 * demande. `memeValeur` y entre parce que l'en-tête porte depuis 2b-5 trois
 * LISTES (les déchets triés, ce qui reste sur le chantier, les lieux de
 * dépôt), et depuis 2b-6 trois de plus (les travaux d'énergie cochés, ceux
 * déclarés sans label RGE, les sous-traitants choisis) : deux listes égales
 * ne sont jamais `Object.is`
 * l'une à l'autre, et la file aurait renvoyé une liste revenue à sa valeur
 * enregistrée. La règle
 * vit dans un fichier à elle pour n'être écrite qu'UNE fois : `devis.js` et
 * la saisie l'importent aussi.
 *
 * LES VALEURS sont celles de l'application (camelCase) ; `ecrire` les
 * traduit pour la base. Le devis porte la clé `'devis'`, chaque ligne son
 * `id`, et une ligne nomme son devis par `devisId`.
 *
 * LA LIMITE, DITE : une application tuée perd ce qui était encore dans la
 * file. Ce n'est pas un mode hors ligne ; la parade est l'enregistrement
 * ligne par ligne, et une file qui DIT ce qui n'est pas parti.
 */
import { memeValeur } from './meme-valeur.js';

/** Le délai de chaque requête : 8 secondes, la borne que la vraie base
 *  impose elle-même à une requête (`statement_timeout`). */
export const DELAI_ECRITURE = 8000;

/** LE PLUS GRAND NUMÉRO D'ÉCRITURE (section 49.5 bis, point 7) : 2^53 − 1.
 *  La base refuse au-delà (OP016) — c'est la même borne, et `verifier-devis`
 *  les compare. Pourquoi celle-là : un nombre JavaScript n'est exact que
 *  jusque-là ; une horloge plus grande, la file ne saurait plus la dépasser
 *  d'une unité. */
export const NUMERO_MAX = 9007199254740991;

/** Les quatre états d'une ligne, tels que l'écran les affiche. Ce que la file
 *  ne connaît plus (une ligne retirée, le devis supprimé) n'a pas d'état :
 *  `etatDe()` rend `null`, et l'événement `{ type: 'supprimee' }` le dit. */
export const ETATS = Object.freeze(['locale', 'en_cours', 'enregistree', 'echec']);

const DEVIS = 'devis';

/* La valeur d'une colonne dont on ne sait pas ce que la base a gardé (une
   modification partie, sans réponse). Elle n'est égale à rien : la colonne
   repart à la prochaine écriture, quelle que soit la valeur voulue. */
const INCONNU = Symbol('valeur inconnue en base');

/* Une erreur de clé primaire déjà prise : 23505 sur `…_pkey`. Les lignes
   n'ont aucune autre contrainte d'unicité, et un index unique sur (pro,
   client) est interdit (D4). Le DEVIS, lui, porte depuis le lot P un SECOND
   index unique, `idx_devis_id_pro` sur `(id, pro_id)` (section 50.1) : il
   ne refuse rien de plus — `id` est déjà unique —, il sert de point
   d'attache au lien d'un poste vers son devis d'origine. Un identifiant de
   devis renvoyé, le sien comme celui d'un autre, rend TOUJOURS `devis_pkey`,
   jamais lui : PostgreSQL vérifie les index dans l'ordre de leur création,
   et la clé primaire est le plus ancien, sur une base neuve comme après la
   migration (essai 50, cas 15). D'où ce test sur le seul suffixe `_pkey`,
   qui reste juste. */
function estUneCleDejaPrise(e) {
  if (!e || e.code !== '23505') return false;
  const texte = `${e.message || ''} ${e.details || ''}`;
  const nom = (texte.match(/"([a-z0-9_]+)"/i) || [])[1];
  return !nom || /_pkey$/.test(nom);
}

const estUnInterblocage = (e) => Boolean(e && e.code === '40P01');

/* OP015 : la base a refusé une écriture plus ancienne que l'horloge du
   devis (section 49.5 bis). Pour l'écriture EN COURS, cela veut dire qu'un
   autre appareil a écrit avec un numéro plus grand. */
const estDepassee = (e) => Boolean(e && e.code === 'OP015');

/* Une horloge que la file sait dépasser : un entier, de 0 à NUMERO_MAX. Au-
   delà — ce que la base n'accepte plus (OP016) —, la file repart de l'heure
   du téléphone, et la base dira le reste. */
const horlogeLisible = (h) => Number.isSafeInteger(h) && h >= 0 && h <= NUMERO_MAX;

/* Les valeurs d'une ligne SANS le numéro qu'une relecture a pu y laisser. */
const sansNumero = (v) => {
  const { generation, ...reste } = v || {};
  return reste;
};

/* Ce qui a changé entre ce qu'on veut et ce que la base a confirmé. Une
   valeur `undefined` ne dit rien (elle n'est pas « vider ») ; une colonne
   que la base n'a pas rendue vaut `null` ; l'identifiant ne se modifie
   jamais ; et le NUMÉRO d'écriture (`generation`) n'est pas une valeur de
   l'écran : il voyage à côté (49.5 bis). Une ligne relue en base le porte —
   le comparer ferait renvoyer un ANCIEN numéro, que la base refuserait.
   LA COMPARAISON EST CELLE DE `memeValeur` (2b-5, T4) : une liste revenue à
   sa valeur enregistrée, par un tableau NEUF, n'a pas changé. Avec
   `Object.is`, elle repartait à chaque fois (CTL-3, mesuré). */
function changements(voulu, confirme, paires = []) {
  const diff = {};
  Object.keys(voulu).forEach((c) => {
    if (c === 'id' || c === 'generation' || voulu[c] === undefined) return;
    const avant = confirme && confirme[c] !== undefined ? confirme[c] : null;
    if (!memeValeur(voulu[c], avant)) diff[c] = voulu[c];
  });
  /* UNE PAIRE PART ENTIÈRE (lot 2a) : la réduction en pourcentage OU en
     montant, l'acompte et sa nature. Dès qu'une colonne d'une paire change,
     TOUTES ses colonnes partent, avec ce que l'écran veut. Sans cela, après
     une écriture partie sans réponse (« on ne sait pas si elle est
     passée »), la file croit la base vide là où elle porte déjà l'autre
     forme : elle n'enverrait que le montant, et la base le refuserait
     (`devis_remise_une_forme_check` : les deux formes à la fois). */
  paires.forEach((p) => {
    if (p.some((c) => Object.prototype.hasOwnProperty.call(diff, c))) {
      p.forEach((c) => { if (voulu[c] !== undefined) diff[c] = voulu[c]; });
    }
  });
  return diff;
}

/* Une erreur SANS code de la base — un délai dépassé, un réseau coupé —
   ne dit pas si l'écriture est passée. Une erreur avec un code (23514, une
   règle d'accès…) dit qu'elle a été refusée. */
const issueInconnue = (e) => !(e && e.code) || (e && e.name === 'AbortError');

/**
 * Une file pour UN devis.
 *
 * @param {object} o
 * @param {string} o.devisId          l'identifiant du devis (choisi par le téléphone)
 * @param {object} [o.devis]          les valeurs du devis connues à l'ouverture
 * @param {boolean} [o.devisEnBase]   le devis existe-t-il déjà en base ?
 * @param {object[]} [o.lignesEnBase] les lignes déjà en base (valeurs complètes)
 * @param {Function} o.ecrire         ({ quoi, action, id, valeurs, signal }) → Promise ;
 *                                    quoi : 'devis' | 'ligne' ; action : 'inserer' | 'modifier' | 'supprimer'.
 *                                    LE CONTRAT, que `api.js` doit tenir (vérifié au lot 4, D-27) :
 *                                      - passer `signal` à la requête (`.abortSignal(signal)` de
 *                                        supabase-js) : c'est lui qui annule une requête hors délai ;
 *                                      - rejeter avec l'erreur de PostgREST TELLE QUELLE — son `code`
 *                                        (23505, 40P01, 23514…) et le nom de la contrainte dans
 *                                        `message` ou `details`. Une erreur déjà traduite par
 *                                        `messageClair()` perd son code : un 23505 ne serait plus
 *                                        reconnu (un doublon affiché), ni un 40P01 (aucune reprise).
 *                                        La phrase de l'écran se fait APRÈS, depuis `erreurDe()`.
 * @param {Function} o.relireUn       ({ quoi, id }) → Promise de la ligne, ou de `null` si elle n'est pas à moi
 * @param {Function} [o.relireTotaux] (devisId) → Promise des totaux et de la ventilation
 * @param {Function} o.avecDelai      (promesse, ms, quoi) → Promise : celui de `erreurs.js`
 * @param {Function} [o.nouvelIdentifiant] pour le cas, en pratique jamais vu, d'un identifiant pris ailleurs
 * @param {number} [o.delaiMs]
 * @param {number} [o.horloge]        l'horloge du devis lue à l'ouverture (`devis.generation`) ; 0 pour un devis neuf
 * @param {Function} [o.horlogeTelephone] l'heure du téléphone en millisecondes (`Date.now` ; remplaçable pour les contrôles)
 *
 * LE CONTRAT DU NUMÉRO, que `api.js` doit tenir (vérifié au lot 4, D-27) :
 *   - `inserer` et `modifier` portent `op.generation` : `ecrire` l'envoie
 *     dans la colonne `generation`, AVEC les valeurs ; une modification du
 *     devis dont `op.valeurs` est vide (`op.lever`) n'envoie que lui ;
 *   - `supprimer` porte `op.generationMax` : `ecrire` ajoute le filtre
 *     `.lt('generation', op.generationMax)` ;
 *   - `relireUn({ quoi: 'devis' })` rend la colonne `generation` : c'est par
 *     elle que la file reprend l'horloge après un refus OP015 ;
 *   - UN ORDRE = UNE LIGNE : jamais deux lignes écrites par la même requête
 *     au même numéro (un PATCH filtré par `devis_id`, une renumérotation d'un
 *     coup, un « dupliquer » en une fois) — la base refuse la seconde
 *     (OP015). Une écriture en lot devra porter un numéro distinct par
 *     ligne, croissant dans l'ordre d'écriture ;
 *   - UNE LIGNE SE MODIFIE PAR `update`, JAMAIS PAR `upsert` : un
 *     `insert … on conflict do update` arrivé en retard après une
 *     suppression RECRÉERAIT la ligne (la file ne lève l'horloge que pour
 *     une INSERTION d'issue inconnue) ;
 *   - une ligne ne CHANGE PAS DE DEVIS par cette file. Si un écran le fait un
 *     jour, la base juge le déplacement sur les deux horloges (49.5 bis,
 *     point 6) : la file devra lire les deux.
 */
export function creerFileEcriture({
  devisId,
  devis = {},
  devisEnBase = false,
  lignesEnBase = [],
  ecrire,
  relireUn,
  relireTotaux = null,
  avecDelai,
  nouvelIdentifiant = null,
  delaiMs = DELAI_ECRITURE,
  horloge = 0,
  horlogeTelephone = () => Date.now(),
  paires = [],
  aPart = null,
} = {}) {
  /* Sans délai, une requête qui ne revient jamais laisserait la ligne « en
     cours » pour toujours : la file refuse de naître sans lui. */
  if (typeof avecDelai !== 'function') {
    throw new Error('La file d’écriture d’un devis exige `avecDelai` : sans délai, une requête qui ne revient '
      + 'jamais n’atteint jamais le `catch`.');
  }
  if (typeof ecrire !== 'function' || typeof relireUn !== 'function') {
    throw new Error('La file d’écriture d’un devis exige `ecrire` et `relireUn`.');
  }
  if (!devisId) throw new Error('La file d’écriture d’un devis exige l’identifiant du devis.');
  /* Les PAIRES du devis (`PAIRES_DEVIS`, passées par `api.js` : ce fichier
     n'importe pas `devis.js`) — une liste de listes de noms de champs. */
  const pairesDuDevis = Array.isArray(paires)
    ? paires.filter((p) => Array.isArray(p) && p.length > 1 && p.every((c) => typeof c === 'string')) : [];
  /* Les colonnes qu'un refus de l'en-tête met à part (16), parmi celles que
     l'écriture refusée portait. Sans `aPart`, ou s'il ne nomme rien de ce
     qui est parti, rien n'est tenu : la file fait comme avant. */
  const colonnesAPart = (erreur, valeurs) => {
    if (typeof aPart !== 'function') return [];
    let brut = null;
    try { brut = aPart(erreur); } catch (x) { brut = null; }
    return Array.isArray(brut)
      ? brut.filter((c) => typeof c === 'string' && Object.prototype.hasOwnProperty.call(valeurs || {}, c)) : [];
  };

  /* Une entrée par objet : le devis (clé 'devis') et chaque ligne (son id).
       voulu    : les valeurs COMPLÈTES que l'écran veut voir en base ;
       confirme : ce que la base a confirmé (null : jamais inséré, ou on ne
                  sait pas si l'insertion est passée) ;
       retire   : l'écran a demandé la suppression ;
       etat, erreur, essais. */
  const entrees = new Map();
  entrees.set(DEVIS, {
    cle: DEVIS,
    voulu: { ...devis, id: devisId },
    confirme: devisEnBase ? { ...devis, id: devisId } : null,
    retire: false,
    etat: devisEnBase ? 'enregistree' : 'locale',
    erreur: null,
  });
  (lignesEnBase || []).forEach((l) => {
    entrees.set(l.id, { cle: l.id, voulu: { ...l }, confirme: { ...l }, retire: false, etat: 'enregistree', erreur: null });
  });

  /* `attente` : les clés à écrire, dans l'ordre d'arrivée, chacune une
     fois. `enVol` : la clé dont la requête est partie. `generation` monte à
     chaque requête d'écriture qui part. `enRelecture` : les relectures de
     totaux en cours. `generationRelue` : la génération sous laquelle la
     DERNIÈRE relecture est partie. `aRelire` : une écriture a été confirmée
     (ou son issue est inconnue) et aucun événement `totaux` (ni
     `totaux_illisibles`) n'est encore parti sous la génération courante —
     les totaux affichés, et la liste « Pour le remettre », ne la comptent
     peut-être pas (7). `enPause` : la suppression du devis est en
     cours, rien ne part. `supprime` : le devis n'existe plus.
     `fermetures` : les promesses de `attendre()` ; `finsDeVol` : celles de
     la suppression, qui attend la fin de la requête en vol. */
  const attente = [];
  let enVol = null;
  let generation = 0;
  /* L'HORLOGE (49.5 bis) : le dernier numéro envoyé, et le plancher que la
     base impose — l'horloge du devis lue à l'ouverture, relue après un refus
     OP015. */
  let dernierNumero = 0;
  let plancher = horlogeLisible(Number(horloge)) ? Number(horloge) : 0;
  const prochainNumero = () => {
    const t = Math.floor(Number(horlogeTelephone()));
    dernierNumero = Math.max(dernierNumero + 1, plancher + 1, Number.isSafeInteger(t) ? t : 0);
    return dernierNumero;
  };
  let enRelecture = 0;
  let generationRelue = null;
  let aRelire = false;
  /* Le numéro de la DERNIÈRE relecture lancée : seule elle peut parler. */
  let derniereRelecture = 0;
  let enPause = false;
  let supprime = false;
  let suppression = null;
  const abonnes = new Set();
  const fermetures = [];
  const finsDeVol = [];

  const prevenir = (evenement) => abonnes.forEach((f) => {
    try { f(evenement); } catch (e) { /* un écran qui casse n'arrête pas la file */ }
  });
  /* `retenu` : l'échec re-posé est celui, déjà dit, d'un refus TENU à part
     (16) — rien de neuf n'a échoué, l'écran ne le signale pas une seconde
     fois. */
  const poser = (e, etat, erreur = null, { retenu = false } = {}) => {
    e.etat = etat;
    e.erreur = erreur;
    /* Un renvoi n'est plus « en route » dès qu'il quitte « en cours » (18) :
       la marque tombe AVANT l'événement, que l'écran lit aussitôt. */
    if (etat !== 'en_cours') e.renvoi = false;
    prevenir(retenu ? { type: 'etat', cle: e.cle, etat, erreur, retenu: true } : { type: 'etat', cle: e.cle, etat, erreur });
  };
  /* UN GESTE DE L'ARTISAN sur cette clé (N1) : compté, jamais remis à
     zéro — `gestesDe`. */
  const unGeste = (e) => { e.gestes = (Number.isInteger(e.gestes) ? e.gestes : 0) + 1; };
  /* LA MARQUE DU RENVOI ne se pose que sur un devis EN BASE (18). */
  const devisEnBaseIci = () => !supprime && Boolean(entrees.get(DEVIS).confirme);
  /* Ce qu'un refus TIENT à part (16) le restera-t-il après cette écriture ?
     Oui tant que l'écran veut encore la valeur refusée — la même règle que
     `operation` (`meme`). */
  const tenueGardee = (e) => Boolean(e.tenue) && e.tenue.colonnes.every((c) => Object.is(
    e.voulu[c] === undefined ? null : e.voulu[c], e.tenue.valeurs[c] === undefined ? null : e.tenue.valeurs[c],
  ));
  /* UNE ÉCRITURE D'UNE ENTRÉE EN ÉCHEC QUI NE CHANGE RIEN EST UN RENVOI (18,
     relecture 7 de 2b-1, 08/11/2026) : la carte d'une ligne en échec fermée
     sans rien toucher renvoie la MÊME écriture — c'est « Réessayer » par une
     autre porte. Sans la marque, la place se rendait au départ puis se
     réservait au nouvel échec (110 → 74 → 110 points à 393, mesuré). Une
     écriture qui CHANGE quelque chose est un nouveau geste : pas de marque —
     et une marque posée sur l'entrée en échec (le reste d'un refus partiel,
     16) tombe, pour que le saut nommé « le champ corrigé part » ait lieu.
     `avant` : ce qui était voulu avant le geste. `garde` : quelque chose
     restera hors du compte quoi qu'il arrive (un refus tenu, 16). */
  const marquerSiRenvoi = (e, enEchec, avant, garde = false) => {
    if (!enEchec) return;
    const rienNeChange = Object.keys(changements(e.voulu, avant)).length === 0;
    e.renvoi = (rienNeChange || garde) && devisEnBaseIci();
  };
  const estVide = () => attente.length === 0 && enVol === null && enRelecture === 0;
  const verifierFermetures = () => {
    if (!estVide()) return;
    fermetures.splice(0).forEach((f) => f(true));
  };
  /* La requête en vol est finie : ceux qui l'attendaient (la suppression du
     devis) repartent. */
  const liberer = () => {
    enVol = null;
    finsDeVol.splice(0).forEach((f) => f());
  };
  /* Un brouillon supprimé ne reçoit plus rien : écrire dedans recréerait un
     devis que l'artisan vient d'effacer — ou le supprimerait une seconde
     fois. L'écran qui appelle encore la file après la suppression a un
     défaut, et il doit le voir. */
  const refuserSiSupprime = () => {
    if (supprime) throw new Error('Ce brouillon a été supprimé : plus rien ne s’y enregistre.');
  };

  /* Mettre une clé dans la file, une seule fois. Une ligne dont le devis
     n'est pas encore en base fait passer le devis DEVANT elle. */
  function enfiler(cle) {
    if (cle !== DEVIS) {
      const d = entrees.get(DEVIS);
      if (!d.confirme && enVol !== DEVIS && !attente.includes(DEVIS)) {
        attente.push(DEVIS);
        if (d.etat !== 'en_cours') poser(d, 'en_cours');
      }
    }
    if (!attente.includes(cle)) attente.push(cle);
    /* Une ligne qui attend dans la file n'est PAS enregistrée : elle le dit
       dès maintenant (« enregistrement… »), et le pied la compte. */
    const e = entrees.get(cle);
    if (e) e.attendDevis = false;
    if (e && e.etat !== 'en_cours') poser(e, 'en_cours');
    pomper();
  }

  /* L'opération à envoyer pour une clé, calculée AU DERNIER MOMENT : c'est
     ce qui fusionne les écritures en attente. `null` : rien à envoyer. */
  function operation(e) {
    const quoi = e.cle === DEVIS ? 'devis' : 'ligne';
    if (e.retire) {
      /* Une ligne jamais insérée (et dont aucune insertion n'est restée en
         suspens) n'a rien à supprimer en base. */
      if (!e.confirme && !e.peutEtreInseree) return null;
      /* Une insertion partie SANS RÉPONSE peut arriver après la
         suppression : l'horloge du devis monte d'abord (13). */
      return { quoi, action: 'supprimer', id: e.voulu.id, lever: quoi === 'ligne' && Boolean(e.insertionSansReponse) };
    }
    if (!e.confirme) return { quoi, action: 'inserer', id: e.voulu.id, valeurs: sansNumero(e.voulu) };
    const diff = changements(e.voulu, e.confirme, quoi === 'devis' ? pairesDuDevis : []);
    /* CE QU'UN REFUS A MIS À PART (16, 17) ne repart pas avec le reste. Il
       cesse d'être tenu quand l'écran ne le demande plus (remis comme en
       base) ou demande AUTRE CHOSE (une nouvelle valeur : un nouvel essai). */
    if (e.tenue) {
      const t = e.tenue;
      const encore = t.colonnes.some((c) => Object.prototype.hasOwnProperty.call(diff, c));
      const meme = t.colonnes.every((c) => Object.is(e.voulu[c] === undefined ? null : e.voulu[c],
        t.valeurs[c] === undefined ? null : t.valeurs[c]));
      if (!encore || !meme) e.tenue = null;
      else t.colonnes.forEach((c) => { delete diff[c]; });
    }
    if (!Object.keys(diff).length) return null;
    return { quoi, action: 'modifier', id: e.voulu.id, valeurs: diff };
  }

  const delai = (promesse) => avecDelai(promesse, delaiMs, 'L’enregistrement du devis');

  /* UN envoi : la requête porte un signal d'annulation, et un délai dépassé
     (ou toute autre issue sans réponse) l'ANNULE. Ce que le serveur n'a pas
     encore reçu ne partira donc jamais plus tard, par-dessus l'écriture
     suivante. Annuler une requête déjà finie ne fait rien. */
  function unEnvoi(op) {
    const controle = typeof AbortController === 'function' ? new AbortController() : null;
    const requete = controle ? { ...op, signal: controle.signal } : { ...op };
    return delai(Promise.resolve().then(() => ecrire(requete))).catch((e) => {
      if (controle) {
        try { controle.abort(); } catch (x) { /* rien à annuler */ }
      }
      throw e;
    });
  }

  async function envoyer(op) {
    generation += 1;
    try {
      return await unEnvoi(op);
    } catch (e) {
      if (!estUnInterblocage(e)) throw e;
      /* Deux enregistrements de ce devis se sont croisés : la transaction a
         été annulée EN ENTIER, la retenter ne double rien. Une fois. */
      generation += 1;
      return unEnvoi(op);
    }
  }

  /* Une insertion qui rend « clé déjà prise » : déjà faite par nous, ou un
     identifiant pris ailleurs. On RELIT par l'identifiant. */
  async function dejaFaite(e, op) {
    const ligne = await delai(Promise.resolve().then(() => relireUn({ quoi: op.quoi, id: op.id })));
    if (ligne) {
      /* Ce que la base a VRAIMENT : peut-être une version plus ancienne,
         insérée par une requête qu'on croyait perdue. La différence avec ce
         qu'on veut repartira en modification. */
      e.confirme = { ...ligne };
      e.peutEtreInseree = false;
      return true;
    }
    /* Pris par quelqu'un d'autre — en pratique jamais. Un nouvel
       identifiant, et l'écran le sait (sa clé de rangée change). */
    const nouveau = typeof nouvelIdentifiant === 'function' ? nouvelIdentifiant() : null;
    if (!nouveau) return false;
    const ancien = e.voulu.id;
    if (e.cle === DEVIS) {
      e.voulu.id = nouveau;
      entrees.forEach((x) => { if (x.cle !== DEVIS && x.voulu.devisId === ancien) x.voulu.devisId = nouveau; });
    } else {
      entrees.delete(ancien);
      e.cle = nouveau;
      e.voulu.id = nouveau;
      entrees.set(nouveau, e);
    }
    prevenir({ type: 'renomme', ancien, nouveau, quoi: op.quoi });
    /* À renvoyer, sous le nouvel identifiant. */
    return null;
  }

  async function pomper() {
    if (enVol !== null) return;
    /* La suppression du devis est en cours (rien ne part ; ce qui attend
       reste), ou elle est faite (plus rien ne partira). */
    if (enPause || supprime) { verifierFermetures(); return; }
    if (!attente.length) {
      /* LA FILE DEVIENT INACTIVE : si une écriture a été confirmée depuis la
         dernière relecture, les totaux se relisent MAINTENANT — même si la
         dernière opération a échoué, ou n'avait rien à envoyer. `aRelire`
         reste vrai jusqu'à l'événement (7, VERT-3) : une relecture déjà en
         vol sous CETTE génération suffit, on n'en lance pas une seconde ;
         une relecture partie sous une génération plus ancienne sera jetée,
         on en lance une maintenant. */
      if (aRelire && !(enRelecture > 0 && generationRelue === generation)) relire();
      verifierFermetures();
      return;
    }
    const cle = attente.shift();
    const e = entrees.get(cle);
    if (!e) { pomper(); return; }

    /* Le devis d'abord : une ligne dont le devis n'a pas pu être créé ne
       part pas — elle échouerait sur une clé étrangère, avec une phrase qui
       ne dirait pas pourquoi. Elle repartira TOUTE SEULE quand le devis sera
       créé (`attendDevis`), ou par « Réessayer ». */
    if (cle !== DEVIS) {
      const d = entrees.get(DEVIS);
      if (!d.confirme && d.etat === 'echec') {
        poser(e, 'echec', d.erreur);
        e.attendDevis = true;
        pomper();
        return;
      }
    }

    const op = operation(e);
    if (!op) {
      if (e.retire) {
        entrees.delete(cle);
        prevenir({ type: 'supprimee', cle });
      } else if (e.tenue) {
        /* Tout le reste est parti : il ne reste que le refus tenu. La ligne
           d'état le redit, sans signal neuf (16). */
        poser(e, 'echec', e.tenue.erreur, { retenu: true });
      } else {
        poser(e, e.locale ? 'locale' : 'enregistree');
      }
      pomper();
      return;
    }

    enVol = cle;
    poser(e, 'en_cours');
    /* LE NUMÉRO, au dernier moment (11, 12) : une écriture porte le sien,
       une suppression la condition qui l'empêche de passer après une
       écriture plus récente. */
    if (op.action === 'supprimer') {
      if (op.lever) op.leverA = prochainNumero();
      op.generationMax = prochainNumero();
    } else {
      op.generation = prochainNumero();
    }
    let fini = false;
    let dejaEnBase = false;
    /* La marque du renvoi au départ (18) : voir après le vol. */
    const etaitRenvoi = e.renvoi === true;
    try {
      if (op.lever) {
        await envoyer({ quoi: 'devis', action: 'modifier', id: entrees.get(DEVIS).voulu.id, valeurs: {}, generation: op.leverA, lever: true });
      }
      await envoyer(op);
      fini = true;
    } catch (err) {
      if (op.action === 'inserer' && estUneCleDejaPrise(err)) {
        try {
          const r = await dejaFaite(e, op);
          if (r === true) { fini = true; dejaEnBase = true; }
          else if (r === null) { liberer(); attente.unshift(e.cle); pomper(); return; }
          else poser(e, 'echec', err);
        } catch (err2) {
          /* La relecture n'a pas répondu. Mais un 23505 PROUVE qu'une ligne
             porte cet identifiant : retirer la ligne doit envoyer une
             suppression, jamais l'oublier en local (la ligne resterait en
             base, comptée dans les totaux, absente de l'écran). */
          e.peutEtreInseree = true;
          aRelireDesormais();
          poser(e, 'echec', err2);
        }
      } else {
        /* Un autre appareil a écrit avec un numéro plus grand : on reprend
           l'horloge de la base, et « Réessayer » repartira au-dessus (14). */
        if (estDepassee(err)) await relireHorloge();
        if (issueInconnue(err)) {
          /* Le délai dépassé, le réseau coupé : l'écriture a PU passer. Les
             totaux se reliront ; une insertion reste à renvoyer comme une
             INSERTION (le 23505 dira si elle était faite), et une suppression
             de ce qui a peut-être été inséré reste à faire — APRÈS avoir
             levé l'horloge, car elle peut encore arriver (13) ; les colonnes
             d'une modification deviennent INCONNUES — elles repartiront. */
          aRelireDesormais();
          if (op.action === 'inserer') { e.peutEtreInseree = true; e.insertionSansReponse = true; }
          if (op.action === 'modifier') {
            const c = { ...(e.confirme || {}) };
            Object.keys(op.valeurs).forEach((k) => { c[k] = INCONNU; });
            e.confirme = c;
          }
        }
        /* UN REFUS QUI VISE UNE PARTIE DE L'EN-TÊTE (16) : cette partie est
           TENUE, avec la valeur refusée ; le reste de l'écriture — l'objet
           tapé pendant que la réduction attendait — repart AUSSITÔT, seul. */
        const aPartIci = op.quoi === 'devis' && op.action === 'modifier' && !issueInconnue(err)
          ? colonnesAPart(err, op.valeurs) : [];
        if (aPartIci.length) {
          e.tenue = {
            colonnes: aPartIci, erreur: err, valeurs: Object.fromEntries(aPartIci.map((c) => [c, op.valeurs[c]])),
          };
        }
        poser(e, 'echec', err);
        /* UNE FOIS par refus, jamais en boucle : si l'envoi « sans la
           réduction » était encore refusé avec elle, un second départ
           repartirait pareil — à l'infini, sans un geste de l'artisan. Le
           droit à ce départ revient à chaque nouveau geste (`devis`,
           `reessayer`) et à chaque écriture qui passe. */
        if (aPartIci.length && !e.dejaReparti && Object.keys(op.valeurs).some((c) => !aPartIci.includes(c))
          && !attente.includes(e.cle)) {
          e.dejaReparti = true;
          attente.push(e.cle);
          /* LE RESTE PART AVEC LA MARQUE (18, relecture 7, RELIRE6-2) : la
             réduction tenue reste hors du compte quoi qu'il arrive à ce
             reste. Sans la marque, une écriture qui attendait derrière
             l'en-tête rendait son échec seul, puis le départ du reste
             rendait la place, et son retour la réservait de nouveau. Remis
             EN FIN de file : la ligne qui attendait passe d'abord. */
          e.renvoi = devisEnBaseIci();
        }
      }
    }
    liberer();
    /* CE QUI A ÉTÉ VOULU PENDANT LE VOL D'UN RENVOI QUI ÉCHOUE repart AVEC la
       marque (18, relecture 7 de 2b-1) : la même écriture remise pendant le
       vol — « Poste suivant » enregistre la carte, puis `ouvrirCarte`
       l'enregistre ENCORE, la première partie — ou une correction. Sans la
       marque, l'échec du renvoi la rendait « en cours » ordinaire dans la
       même tâche : la place se rendait, puis se réservait au nouvel échec
       (110 → 74 → 110 à 393, mesuré au navigateur). Comme pendant un renvoi
       qui réussit, la marque suit l'entrée jusqu'à ce qu'elle quitte « en
       cours » pour de bon — aucun rebond. */
    if (!fini && etaitRenvoi && e.etat === 'echec' && attente.includes(e.cle)) e.renvoi = devisEnBaseIci();

    if (fini) {
      aRelireDesormais();
      e.dejaReparti = false;
      if (op.action === 'supprimer') {
        if (e.retire) {
          entrees.delete(e.cle);
          prevenir({ type: 'supprimee', cle: e.cle });
        } else {
          /* L'écran a REMIS la ligne pendant que sa suppression partait : elle
             n'est plus en base, elle repart en insertion — sinon elle
             disparaîtrait de la base ET de la file, sans un mot. */
          e.confirme = null;
          e.peutEtreInseree = false;
          /* L'horloge a été levée avant cette suppression s'il le fallait :
             une insertion encore en route est désormais refusée. */
          e.insertionSansReponse = false;
          if (!attente.includes(e.cle)) attente.push(e.cle);
        }
      } else {
        if (!dejaEnBase) e.confirme = { ...(e.confirme || {}), ...op.valeurs };
        e.peutEtreInseree = false;
        /* Ce qui a été voulu PENDANT le vol repart : l'écran qui écrit
           entre-temps remet la clé dans la file (`enfiler`). Et ce que la
           base avait de différent, après un 23505, repart en modification.
           SAUF pour une ligne devenue « locale » pendant le vol : ce que
           l'écran montre n'est pas recevable, rien de plus ne part. */
        const reste = !e.locale && (e.retire || Object.keys(changements(e.voulu, e.confirme)).length > 0);
        if (reste && !attente.includes(e.cle)) attente.push(e.cle);
        if (e.locale) poser(e, 'locale');
        else if (!reste) poser(e, 'enregistree');
        /* Le devis existe enfin : les lignes qui l'attendaient repartent. */
        if (e.cle === DEVIS) {
          entrees.forEach((x, c) => {
            if (c !== DEVIS && x.attendDevis && x.etat === 'echec' && !attente.includes(c)) {
              x.attendDevis = false;
              attente.push(c);
              poser(x, 'en_cours');
            }
          });
        }
      }
    }
    pomper();
  }

  /* UNE ÉCRITURE VIENT D'ÊTRE CONFIRMÉE (ou son issue est inconnue) : les
     totaux sont à relire. Une relecture déjà en vol a pu LIRE la base
     AVANT cette écriture — « Relire » touché pendant le vol : elle porte
     déjà la génération courante, que `envoyer` a fait monter au départ.
     Elle ne compte donc plus pour la garde du repos (`generationRelue`
     remis à vide), qui en lancera une seconde ; et la première, si elle
     répond après, se tait (`derniereRelecture`, dans `relire`). Trouvé par
     la vérification du vert, le 26/11/2026 : les totaux du pied restaient
     ceux d'AVANT l'écriture, jusqu'au geste suivant. */
  function aRelireDesormais() {
    aRelire = true;
    generationRelue = null;
  }

  /* Les totaux, relus quand la file devient inactive. Une relecture partie
     avant une autre écriture est jetée : elle montrerait un total périmé
     comme « le total de la base ». `aRelire` ne retombe QUE quand
     l'événement part sous la génération courante (7, VERT-3) — juste AVANT
     lui, pour que l'écran, qui recopie `relectureAVenir()` en traitant cet
     événement, le lise déjà faux. Une relecture jetée le laisse vrai : le
     prochain repos de la file relit. */
  function relire() {
    if (typeof relireTotaux !== 'function' || supprime) return;
    const g = generation;
    derniereRelecture += 1;
    const n = derniereRelecture;
    const id = entrees.get(DEVIS).voulu.id;
    enRelecture += 1;
    generationRelue = g;
    /* Jetée si une écriture est partie depuis (la génération), OU si une
       relecture plus RÉCENTE a été lancée : celle-ci a peut-être lu la base
       avant une écriture que la plus récente compte, et répondre après elle
       remettrait à l'écran un total périmé. La plus récente parle toujours :
       rien ne reste sans réponse. */
    delai(Promise.resolve().then(() => relireTotaux(id)))
      .then((totaux) => {
        if (g !== generation || n !== derniereRelecture) return;
        aRelire = false;
        prevenir({ type: 'totaux', totaux });
      })
      .catch((err) => {
        if (g !== generation || n !== derniereRelecture) return;
        aRelire = false;
        prevenir({ type: 'totaux_illisibles', erreur: err });
      })
      .finally(() => { enRelecture -= 1; verifierFermetures(); });
  }

  /* L'horloge du devis, relue après un refus OP015. Si la relecture échoue,
     le plancher reste : la prochaine écriture repart de l'heure du
     téléphone, et un nouveau refus relira encore. */
  async function relireHorloge() {
    try {
      const d = await delai(Promise.resolve().then(() => relireUn({ quoi: 'devis', id: entrees.get(DEVIS).voulu.id })));
      const h = d ? Number(d.generation) : NaN;
      if (horlogeLisible(h) && h > plancher) plancher = h;
    } catch (x) { /* la relecture n'a pas répondu : la prochaine écriture le dira */ }
  }

  function attendre(ms = DELAI_ECRITURE) {
    if (estVide()) return Promise.resolve(true);
    return new Promise((resoudre) => {
      const minuteur = setTimeout(() => {
        const i = fermetures.indexOf(fin);
        if (i >= 0) fermetures.splice(i, 1);
        resoudre(false);
      }, ms);
      function fin(v) { clearTimeout(minuteur); resoudre(v); }
      fermetures.push(fin);
    });
  }

  /* La fin de la requête en vol, ou `false` au bout de `ms`. */
  function attendreLeVol(ms) {
    if (enVol === null) return Promise.resolve(true);
    return new Promise((resoudre) => {
      const minuteur = setTimeout(() => {
        const i = finsDeVol.indexOf(fin);
        if (i >= 0) finsDeVol.splice(i, 1);
        resoudre(false);
      }, ms);
      function fin() { clearTimeout(minuteur); resoudre(true); }
      finsDeVol.push(fin);
    });
  }

  /* Le devis n'existe plus : la file oublie tout, et le dit. */
  function oublier() {
    supprime = true;
    attente.splice(0);
    [...entrees.keys()].forEach((c) => { if (c !== DEVIS) entrees.delete(c); });
    const d = entrees.get(DEVIS);
    d.retire = true;
    prevenir({ type: 'supprimee', cle: DEVIS });
  }

  /* ------------------------------------------------------------------ */
  /*  CE QUE L'ÉCRAN APPELLE                                              */
  /* ------------------------------------------------------------------ */

  return {
    /** Les valeurs du devis (en-tête) : fusionnées dans ce qu'on veut, puis envoyées. */
    devis(valeurs) {
      refuserSiSupprime();
      const e = entrees.get(DEVIS);
      const avant = e.voulu;
      const enEchec = e.etat === 'echec';
      e.voulu = { ...e.voulu, ...valeurs, id: e.voulu.id };
      e.dejaReparti = false;
      unGeste(e);
      /* Rien de changé, ou un refus TENU qui le restera (l'objet changé
         pendant que la réduction refusée attend) : un renvoi (18). */
      marquerSiRenvoi(e, enEchec, avant, tenueGardee(e));
      enfiler(DEVIS);
    },

    /** Une ligne COMPLÈTE, déjà passée par `validerLigne()` : insérée si elle
     *  est neuve, sinon modifiée par ce qui a changé. */
    ligne(valeurs) {
      refuserSiSupprime();
      if (!valeurs || !valeurs.id) throw new Error('Une ligne de devis s’enregistre avec son identifiant.');
      const ancienne = entrees.get(valeurs.id);
      const devisIdCourant = entrees.get(DEVIS).voulu.id;
      if (ancienne) {
        const avant = ancienne.voulu;
        const enEchec = ancienne.etat === 'echec' && !ancienne.retire && !ancienne.locale;
        ancienne.voulu = { ...ancienne.voulu, ...valeurs, devisId: devisIdCourant };
        ancienne.retire = false;
        ancienne.locale = false;
        unGeste(ancienne);
        marquerSiRenvoi(ancienne, enEchec, avant);
      } else {
        entrees.set(valeurs.id, {
          cle: valeurs.id, voulu: { ...valeurs, devisId: devisIdCourant }, confirme: null,
          retire: false, etat: 'locale', erreur: null, gestes: 1,
        });
      }
      enfiler(valeurs.id);
    },

    /** Quelques champs d'une ligne déjà connue : fusionnés dans ce qu'on veut. */
    modifierLigne(id, changementsVoulus) {
      refuserSiSupprime();
      const e = entrees.get(id);
      if (!e) throw new Error('Cette ligne n’est pas connue de la file : envoyez-la entière.');
      const avant = e.voulu;
      const enEchec = e.etat === 'echec' && !e.retire && !e.locale;
      e.voulu = { ...e.voulu, ...changementsVoulus, id };
      e.retire = false;
      e.locale = false;
      unGeste(e);
      marquerSiRenvoi(e, enEchec, avant);
      enfiler(id);
    },

    /** Retirer une ligne. Jamais insérée : elle disparaît sans requête. */
    retirerLigne(id) {
      refuserSiSupprime();
      const e = entrees.get(id);
      if (!e) return;
      /* Retirer DE NOUVEAU une ligne dont la suppression a échoué ne change
         rien : un renvoi (18). Retirer une ligne en échec qui ne l'était pas
         est un nouveau geste. */
      const enEchec = e.etat === 'echec' && !e.locale;
      const dejaRetiree = Boolean(e.retire);
      e.retire = true;
      /* Retirer n'est pas « locale » : l'artisan veut qu'elle parte. */
      e.locale = false;
      unGeste(e);
      if (enEchec) e.renvoi = dejaRetiree && devisEnBaseIci();
      if (!e.confirme && !e.peutEtreInseree && enVol !== id) {
        /* Jamais en base : rien à supprimer, et surtout pas de devis à
           créer pour l'occasion. */
        const i = attente.indexOf(id);
        if (i >= 0) attente.splice(i, 1);
        entrees.delete(id);
        prevenir({ type: 'supprimee', cle: id });
        verifierFermetures();
        return;
      }
      enfiler(id);
    },

    /** L'écran n'a PAS envoyé cette ligne (incomplète, ou refusée par
     *  `validerLigne()`) : elle est `locale`, et ce qui l'attendait encore
     *  dans la file en sort — y compris une valeur voulue pendant une
     *  requête en vol, qui ne repartira pas à la fin du vol. La version déjà
     *  en base, s'il y en a une, reste. */
    marquerLocale(id, valeurs = null) {
      refuserSiSupprime();
      let e = entrees.get(id);
      if (!e) {
        e = { cle: id, voulu: { ...(valeurs || {}), id }, confirme: null, retire: false, etat: 'locale', erreur: null };
        entrees.set(id, e);
      }
      unGeste(e);
      const i = attente.indexOf(id);
      if (i >= 0) attente.splice(i, 1);
      /* Si une écriture plus ancienne est en vol, elle finit — mais la ligne
         reste « locale » : ce que l'écran montre n'est pas en base. */
      e.locale = true;
      poser(e, 'locale');
      verifierFermetures();
    },

    /** « Réessayer » : une ligne en échec, ou tout ce qui a échoué (le devis
     *  d'abord). Ce qu'un refus a mis À PART ne repart qu'avec
     *  `{ retenues: true }` (17) : le renvoi du plafond, quand le devis
     *  voulu tiendrait — jamais un « Réessayer » qui renverrait, refusée
     *  pareil, la valeur que la base vient de refuser.
     *
     *  `automatique` : ce renvoi n'est PAS un geste de l'artisan (le renvoi
     *  du plafond, `rejouerLesRefusDuPlafond`) — il ne compte pas dans
     *  `gestesDe`. Tout autre « Réessayer » en est un. */
    reessayer(id = null, { retenues = false, automatique = false } = {}) {
      refuserSiSupprime();
      const cles = id ? [id] : [...entrees.values()].filter((e) => e.etat === 'echec').map((e) => e.cle);
      cles.sort((a, b) => (a === DEVIS ? -1 : b === DEVIS ? 1 : 0)).forEach((c) => {
        const e = entrees.get(c);
        if (e && e.etat === 'echec') {
          if (retenues === true) e.tenue = null;
          e.dejaReparti = false;
          if (automatique !== true) unGeste(e);
          /* LA MARQUE DU RENVOI (18), posée AVANT `enfiler` : l'événement
             « en cours » qu'il annonce la porte déjà. Seulement si le devis
             est en base. */
          e.renvoi = !supprime && Boolean(entrees.get(DEVIS).confirme);
          enfiler(c);
        }
      });
    },

    /** Supprimer le brouillon, et ses lignes avec lui (la cascade de la base).
     *
     *  RIEN NE SE PERD SI ELLE ÉCHOUE : la file se met en PAUSE — plus rien ne
     *  part, ce qui attend reste dans la file —, la requête en vol finit (elle
     *  porte un délai : trois au plus, l'envoi, sa reprise après un
     *  interblocage, la relecture d'un 23505), puis la suppression part. Si
     *  elle est refusée, ou si l'on ne sait pas — et qu'une relecture trouve
     *  encore le devis —, il reprend son état, la file repart, et l'erreur
     *  remonte à l'écran. Si elle passe, la file oublie tout : plus rien ne
     *  s'écrit dans ce brouillon. Jamais deux suppressions à la fois. */
    supprimerDevis() {
      if (supprime) return Promise.resolve(true);
      if (suppression) return suppression;
      const d = entrees.get(DEVIS);
      /* L'état à rendre au devis si la suppression échoue : celui d'APRÈS la
         requête en vol — elle a pu être sa propre création. */
      let avant = null;
      enPause = true;
      suppression = (async () => {
        try {
          if (!(await attendreLeVol(delaiMs * 4))) {
            throw new Error('Un enregistrement de ce devis est encore en cours : réessayez dans un instant.');
          }
          avant = { etat: d.etat, erreur: d.erreur };
          if (!d.confirme && !d.peutEtreInseree) {
            /* Jamais en base : rien à supprimer. */
            oublier();
            return true;
          }
          enVol = DEVIS;
          poser(d, 'en_cours');
          try {
            /* `brouillonSeulement` (relecture CODE-1, 2c-3b-4a) : la file ne
               supprime qu'un BROUILLON. Un devis validé entre-temps sur un
               autre appareil n'est jamais emporté par ce geste-ci — la base
               ne supprime alors rien, et l'écran passe à sa fiche (OP003).
               Seule la fiche d'un devis validé, avec sa confirmation,
               supprime un devis validé. */
            await envoyer({
              quoi: 'devis', action: 'supprimer', id: d.voulu.id, generationMax: prochainNumero(), brouillonSeulement: true,
            });
          } catch (err) {
            /* Un autre appareil a écrit dans ce devis avec un numéro plus
               grand (OP015) : on reprend son horloge, comme pour une ligne
               (14) — sans elle, « Supprimer » échouait de nouveau tant
               qu'on n'avait pas rouvert le devis (relecture « données »
               des étapes 4 à 7, mineur 1). */
            if (estDepassee(err)) await relireHorloge();
            if (!issueInconnue(err)) throw err;
            /* Le délai dépassé : la suppression a PU passer. On relit. */
            let encore = null;
            try {
              encore = await delai(Promise.resolve().then(() => relireUn({ quoi: 'devis', id: d.voulu.id })));
            } catch (e2) {
              throw err;
            }
            if (encore) throw err;
          }
          oublier();
          return true;
        } catch (err) {
          if (enVol === DEVIS) liberer();
          if (avant) poser(d, avant.etat, avant.erreur);
          throw err;
        } finally {
          if (enVol === DEVIS) liberer();
          enPause = false;
          suppression = null;
          if (supprime) verifierFermetures();
          else pomper();
        }
      })();
      return suppression;
    },

    /** L'état d'une ligne (ou du devis, clé `'devis'`) ; `null` si la file
     *  ne la connaît plus (retirée, ou le devis supprimé). */
    /** Combien de fois l'ARTISAN a écrit sur cette clé (relecture finale
     *  du lot 2a, N1) : `devis`, `ligne`, `modifierLigne`, `retirerLigne`,
     *  `marquerLocale` et un « Réessayer » qui n'est pas automatique. Un
     *  renvoi automatique qui finit après un geste n'est plus le sien :
     *  l'écran compare ce nombre à celui du départ
     *  (`creerRenvoisAutomatiques`, devis.js), et l'échec du geste se
     *  signale. Une clé inconnue : 0. */
    gestesDe(id) {
      const e = entrees.get(id);
      return e && Number.isInteger(e.gestes) ? e.gestes : 0;
    },

    etatDe(id) {
      if (supprime) return null;
      const e = entrees.get(id);
      return e ? e.etat : null;
    },
    /** L'erreur d'une ligne en échec, pour la phrase de l'écran. */
    erreurDe(id) {
      const e = entrees.get(id);
      return e ? e.erreur : null;
    },
    /** La ligne a-t-elle été retirée à l'écran, sans que sa suppression soit
     *  encore faite ? L'écran dit alors « suppression non enregistrée ». */
    retiree(id) {
      const e = entrees.get(id);
      return Boolean(e && e.retire && id !== DEVIS);
    },
    /** L'identifiant courant du devis (il ne change qu'après un 23505 pris ailleurs). */
    devisId() {
      return entrees.get(DEVIS).voulu.id;
    },
    /** Le devis existe-t-il en base ? */
    devisEnBase() {
      return !supprime && Boolean(entrees.get(DEVIS).confirme);
    },
    /** `{ [id]: état }` pour chaque ligne connue. */
    etats() {
      const r = {};
      entrees.forEach((e, c) => { if (c !== DEVIS) r[c] = e.etat; });
      return r;
    },
    /** Combien de LIGNES ne sont pas enregistrées — ce que disent le pied et
     *  la garde de sortie. Une ligne retirée dont la suppression n'est pas
     *  faite (en cours, ou refusée) en est : elle est encore en base. */
    enAttente() {
      let n = 0;
      entrees.forEach((e, c) => { if (c !== DEVIS && (e.locale || e.etat !== 'enregistree')) n += 1; });
      return n;
    },
    /** Les clés dont une écriture RENVOYÉE APRÈS UN ÉCHEC (`reessayer()`,
     *  devis en base) est encore en route (18) — ce que l'écran recopie dans
     *  son état d'attente après chaque événement. */
    renvoisEnRoute() {
      if (supprime) return [];
      const r = [];
      entrees.forEach((e, c) => { if (e.renvoi && e.etat === 'en_cours') r.push(c); });
      return r;
    },
    /** Une relecture des totaux — et donc de la liste « Pour le remettre »,
     *  que l'écran relit à l'événement `totaux` ou `totaux_illisibles` —
     *  est-elle ENCORE À VENIR après une écriture confirmée (ou d'issue
     *  inconnue) ? (relecture du vert, VERT-1, 25/11/2026) C'est `aRelire`,
     *  qui ne retombe qu'au départ de cet événement (7). Tant que c'est
     *  vrai, la liste affichée date peut-être d'avant cette écriture :
     *  l'écran la tient « en route », jamais pour sûre — il le recopie
     *  dans son état d'attente après chaque événement, comme
     *  `renvoisEnRoute()`. Faux quand rien ne relira : le devis supprimé, ou
     *  aucune relecture possible (`relireTotaux` absent). */
    relectureAVenir() {
      return aRelire && !supprime && typeof relireTotaux === 'function';
    },
    /** Plus rien en vol ni en attente ? */
    vide: estVide,
    /** Relire les totaux PAR LA FILE (le bouton « Relire » de l'écran) : une
     *  relecture partie avant une écriture est jetée par la génération, comme
     *  les autres — appelée à côté de la file, sa réponse écrasait l'événement
     *  `totaux` plus récent (relecture « données » des étapes 4 à 7, I3). */
    relireLesTotaux() {
      relire();
    },
    /** Ce que la file VEUT pour chaque objet, avec son état — pour un écran
     *  qui ROUVRE un devis dont la file n'a pas fini : il se construit sur ce
     *  qui est voulu, pas sur une photo de la base prise pendant que la file
     *  écrit encore (relecture « données », I2). Des copies. */
    entreesVoulues() {
      const r = [];
      entrees.forEach((e, c) => {
        /* …et ce que la BASE a confirmé (relecture finale, ÉCRAN-F1 et F2) :
           la prédiction du plafond compte la version en base d'une ligne qui
           ne repartira pas, et « Mes devis » ne montre que ce qui est en
           base. Une colonne partie sans réponse n'a pas de valeur connue :
           elle est nommée dans `inconnues`, absente de `confirme`. */
        const inconnues = e.confirme ? Object.keys(e.confirme).filter((k) => e.confirme[k] === INCONNU) : [];
        const confirme = e.confirme
          ? Object.fromEntries(Object.entries(e.confirme).filter(([, v]) => v !== INCONNU)) : null;
        r.push({
          cle: c, voulu: { ...e.voulu }, etat: e.etat, retire: Boolean(e.retire), locale: Boolean(e.locale),
          confirme, inconnues, peutEtreInseree: Boolean(e.peutEtreInseree), tenue: e.tenue ? [...e.tenue.colonnes] : null,
        });
      });
      return r;
    },
    /** Le refus qu'une clé tient À PART (16), ou `null` : l'écran le nomme
     *  encore quand une AUTRE écriture de l'en-tête a échoué depuis. */
    retenueDe(id) {
      const e = entrees.get(id);
      return e && e.tenue ? e.tenue.erreur : null;
    },
    /** Une promesse qui se résout à `true` quand la file est vide, ou à
     *  `false` au bout de `ms` — la garde de sortie attend 8 s au plus. */
    attendre,
    /** Écouter : `{ type: 'etat' | 'totaux' | 'totaux_illisibles' | 'renomme' | 'supprimee', … }`. */
    abonner(f) {
      abonnes.add(f);
      return () => abonnes.delete(f);
    },
    /** Le compteur de génération des relectures (pour les contrôles). */
    generation() {
      return generation;
    },
    /** L'horloge de la file : le dernier numéro envoyé, et le plancher que
     *  la base impose (pour les contrôles). */
    horloge() {
      return { dernier: dernierNumero, plancher };
    },
  };
}
