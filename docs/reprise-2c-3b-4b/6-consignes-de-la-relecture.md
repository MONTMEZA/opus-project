# Reprise de 2c-3b-4b — les consignes de la relecture en quatre angles

Le script de la relecture lancée le 16/12, tel quel : ses quatre angles servent de nouveau après la reconstruction.

```js
export const meta = {
  name: 'relecture-2c-3b-4b',
  description: 'Relecture adverse unique de la livraison 2c-3b-4b (quatre angles), puis un contradicteur par angle',
  phases: [
    { title: 'Relecture', detail: 'quatre angles : code et écran, sécurité et base, droit et textes, contrôles' },
    { title: 'Contradiction', detail: 'un contradicteur par angle, qui essaie de réfuter chaque constat' },
  ],
}

const S = '/tmp/claude-0/-home-user-opus-project/a2127d61-1962-51f3-a8e4-0f0b428a2023/scratchpad/lot2c/2c-3b'
const R = S + '/relecture-4b'

const COMMUN = `Dépôt : /home/user/opus-project, branche claude/vibrant-heisenberg-gfibrv, HEAD 452c55d. L'arbre de travail porte la
livraison 2c-3b-4b NON commitée : 33 fichiers modifiés (\`git -C /home/user/opus-project diff HEAD\`) et un fichier neuf,
src/lib/validation-devis.js. 4b livre le bouton « Valider et numéroter », sa confirmation, la chaîne (attendreLaFile →
valider_devis → fabriquer le PDF → l'envoyer dans l'espace privé \`devis\` → ranger_le_document), « Rouvrir le document » et
« Ranger le document » dans la fiche d'un devis validé, la pastille « Validé », les textes légaux et leur VERSION. AUCUNE
migration : supabase/schema.sql ne change pas (sections 49, 55, 56 déjà sur la vraie base).

TU ES UN RELECTEUR ADVERSE. Tu ne modifies RIEN dans le dépôt : aucune écriture, aucun git add / commit / stash / checkout /
reset / clean / apply dans /home/user/opus-project. Pour essayer quelque chose, travaille dans une COPIE à toi :
  mkdir -p /dev/shm/rel4b-ANGLE && git clone -q /home/user/opus-project /dev/shm/rel4b-ANGLE/c && cd /dev/shm/rel4b-ANGLE/c &&
  git -C /home/user/opus-project diff HEAD | git apply && cp /home/user/opus-project/src/lib/validation-devis.js src/lib/ &&
  ln -s /home/user/opus-project/node_modules node_modules
puis vérifie par SHA-256 que les fichiers touchés égalent ceux du dépôt. TMPDIR=/dev/shm/rel4b-ANGLE/tmp (jamais un chemin
qui contient celui du dépôt). Le disque / n'a que 1,7 Go libres : rien de lourd ailleurs que /dev/shm. Pour remettre la
copie à zéro : \`git checkout -- . && git clean -fdq -e node_modules\` puis réappliquer le diff (ou committer LOCALEMENT
dans la copie une fois le diff appliqué, et remettre à zéro sur ce commit). N'arrête QUE les processus que tu as lancés,
par leur numéro ou leur groupe (jamais pkill -f). Un serveur Expo : \`CI=1 npx expo start --web -c --port PORT\` lancé
en arrière-plan dans ta copie, sans .env (démonstration). À la fin, retire ta copie par son chemin absolu.

Supabase : SEULEMENT le connecteur SupabaseLecture (charge ses outils par ToolSearch), en lecture, et seulement la FORME
(catalogue, droits, définitions, politiques, md5 de corps) — jamais le contenu d'une ligne de données, aucune écriture.

À lire : le cahier ${S}/cahier-v2.md (§6.1 à §6.7 pour 4b, §7.2 le banc, §10.5-10.6 les essais) ; le plan
${S}/livraison-4b/plan-v2.md ; les notes ${S}/livraison-4b/notes-A.md, notes-B.md, notes-C.md, notes-D.md, notes-Dbis.md,
notes-E.md, notes-F.md, notes-banc.md, notes-fin.md (ce qui est déjà su, ce qui n'est PAS vérifié : ne le redécouvre pas
comme un défaut neuf sans le dire). CLAUDE.md, section « Valider et numéroter un devis — étape 2c-3b », dit l'état des
livraisons 0 à 4a.

Décisions du propriétaire qui ne se rediscutent pas (signale seulement si le code ne les tient PAS) : le nom « Valider et
numéroter », l'état « Validé » (le nom interne reste remis) ; supprimer un devis validé : oui, avec confirmation, son numéro
jamais redonné ; la phrase des CGU maintenant, l'écran de ré-acceptation après ; la validation seulement dans la présentation
enregistrée ; la CGU « Vos devis » telle qu'approuvée le 15/12 ; la pastille « Validé » en noir ; le nom FIGÉ du client sur
la carte d'un devis validé ; l'application refuse une page qui porte encore un crochet (A1) ; les icônes par sous-chemin (pC) ;
la piste B (une rangée de 45 points sous le document, « Détails de la fabrication » dans le dépliant) ; les 200 places de
« Mes devis » : plus tard. Aucun vrai devis n'est validé pour un vrai client avant la réponse d'un juriste (J-V1).

GRAVITÉ (la règle « Accélérer ») : GRAVE = perd des données, affiche quelque chose de FAUX à l'artisan ou à son client, ou
touche à la sécurité ; MOYEN = un défaut réel mais borné (un cas plausible qui se passe mal sans rien perdre, un texte
inexact qui n'engage pas, un trou de contrôle qui laisse passer un défaut grave) ; MINEUR = cas rare d'affichage, commentaire,
confort, trou de contrôle sans enjeu. Pour CHAQUE constat : REPRODUIS-le quand il peut tourner (MESURÉ : la commande et sa
sortie), sinon dis LU (fichier:ligne) ou DÉDUIT. Un constat non reproductible n'est pas faux, mais il le dit. Ne remonte pas
un défaut déjà listé comme connu dans les notes, sauf s'il est plus grave qu'elles ne le disent. Propose pour chaque grave ou
moyen la correction la plus petite, et un sabotage qui prouverait qu'un contrôle la tient.

Écris ton rapport complet dans le fichier qu'on te donne, puis rends le résultat structuré. Langue : français.`

const SCHEMA_RELECTURE = {
  type: 'object',
  properties: {
    notes: { type: 'string' },
    resume: { type: 'string' },
    constats: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          gravite: { type: 'string', enum: ['grave', 'moyen', 'mineur'] },
          titre: { type: 'string' },
          fichiers: { type: 'string' },
          constat: { type: 'string' },
          preuve: { type: 'string', enum: ['MESURÉ', 'LU', 'DÉDUIT'] },
          reproduction: { type: 'string' },
          correction: { type: 'string' },
          sabotage: { type: 'string' },
          texte_a_montrer: { type: 'boolean' },
        },
        required: ['id', 'gravite', 'titre', 'fichiers', 'constat', 'preuve', 'reproduction', 'correction'],
      },
    },
  },
  required: ['notes', 'resume', 'constats'],
}

const SCHEMA_VERDICTS = {
  type: 'object',
  properties: {
    notes: { type: 'string' },
    verdicts: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          verdict: { type: 'string', enum: ['confirme', 'en_partie', 'refute'] },
          gravite_retenue: { type: 'string', enum: ['grave', 'moyen', 'mineur', 'aucune'] },
          raison: { type: 'string' },
          preuve: { type: 'string' },
          correction_retenue: { type: 'string' },
        },
        required: ['id', 'verdict', 'gravite_retenue', 'raison', 'preuve'],
      },
    },
  },
  required: ['notes', 'verdicts'],
}

const ANGLES = [
  {
    cle: 'code', port: 8141,
    texte: `ANGLE : LE CODE ET L'ÉCRAN. Lis en entier src/lib/validation-devis.js, et le diff de SaisieDevisScreen.js, ApercuDevis.js,
CarteApercu.js, OpusApp.js, FicheDevisValide.js, DevisScreen.js, devis-pdf.js (et .web.js), etapes-apercu.js,
fabrication-apercu.js, composition-apercu.js, devis.js. Cherche : un devis NUMÉROTÉ que l'artisan croit ne pas l'être, ou
l'inverse ; une chaîne qu'on peut quitter à mi-chemin (geste de retour, onglets, cloche, notification, déconnexion, mise en
arrière-plan, appui double sur le bouton ou sur la confirmation) ; une saisie restée ouverte sur un devis devenu validé (des
écritures qui partent ensuite, OP003 en rafale) ; un PDF envoyé qui n'est pas la page validée (mauvaises versions, mauvaise
présentation, logo, statut) ; un bouton affiché quand il ne devrait pas (base pas prête, triplet non accepté, présentation
non enregistrée, logo illisible ou incomplet, crochet sur la page, Android, liste non lue) ou absent sans dire pourquoi ;
« Ranger » et « Rouvrir » qui peuvent rendre un fichier d'un autre devis ou périmé (la génération des fichiers) ; la
pastille et le nom figé de « Mes devis » faux dans un cas ; la piste B (60 % à 320×568). Fais tourner les fonctions pures
sous node avec de faux outils quand c'est possible ; au navigateur, ta copie, port 8141 : \`PORT=8141 SEULEMENT='^2c-3b-4'
node scripts/mesure-devis.mjs\` (lis l'en-tête du script pour sa façon d'être lancé) et ce que tu veux essayer par
Playwright (chromium.launch() sans options, captures en deviceScaleFactor 1).`,
  },
  {
    cle: 'securite', port: 8142,
    texte: `ANGLE : LA SÉCURITÉ, LE STOCKAGE ET LE CONTRAT AVEC LA VRAIE BASE. Lis le diff de src/lib/api.js, src/lib/storage.js,
src/lib/devis-pdf.js, src/data/devis-demo.js, src/lib/devis.js (estDejaRange, etatDuDocumentLu, fichiersARetenir,
issueDeLaSuppression, relireLaSuppression, issueInconnue), et supabase/schema.sql sections 49, 55 (valider_devis,
apercu_du_devis, devis_figes et ses droits) et 56 (l'espace devis, ses trois règles, ranger_le_document,
mes_devis_en_liste). Vérifie par SupabaseLecture, par la FORME seulement : que chaque colonne, fonction et argument que
l'application nomme existe sur la vraie base avec les droits qu'elle suppose (authenticated) — en particulier la seconde
lecture de devis_figes par une flèche JSON (\`instantane->...\`) et ce que PostgREST en fait, la liste du stockage avec
\`search\`, les signatures de valider_devis et ranger_le_document, les codes OP027 à OP034. Cherche : un chemin d'envoi
construit depuis une donnée que le téléphone choisit au lieu de la base ; un envoi qui pourrait REMPLACER un fichier ; une
adresse signée qui sort d'Opus ; un refus mal traduit (un code anglais à l'écran, un « Réessayer » sur un refus définitif) ;
un état du document mal jugé (etag, taille, 409 dans un 400) qui ferait croire « rangé » à tort ; la suppression d'un devis
validé qui laisse un fichier orphelin ou dit « supprimé » à tort ; une donnée d'un autre compte qui pourrait s'afficher ;
une donnée personnelle ou un secret dans un journal ; les jumeaux de démonstration qui divergent de la base sur un point qui
compte. Lance \`npm run essais-sql\` dans ta copie si tu en as besoin (PostgreSQL 16 local).`,
  },
  {
    cle: 'droit', port: 8143,
    texte: `ANGLE : LE DROIT ET LES TEXTES. Lis le diff de src/data/legal.js, src/lib/devis.js (TEXTES_DE_LA_VALIDATION, AIDE_VALIDITE,
et tout texte affiché), src/lib/etapes-apercu.js (numeroEtDate), src/lib/emetteur.js, src/components/MonEntreprise.js,
src/lib/validation-devis.js (la confirmation), et la liste des textes nouveaux de ${S}/livraison-4b/notes-fin.md §4. Compare
la CGU « Vos devis » au texte approuvé le 15/12 (cahier §6.7 et la décision 1) MOT POUR MOT. Pour chaque phrase légale changée
(« Ce que nous collectons », « Combien de temps », « Pourquoi, et sur quelle base », « Les clients que vous enregistrez »,
CE_QUI_RESTE_D_UN_CLIENT, les sous-traitants, EXCLUSIONS_DE_L_EXPORT, CE_QUI_EST_GARDE, « Bloquer quelqu’un », « Une décision
automatique », « Cookies et traceurs ») : est-elle VRAIE de ce que la base et l'application font aujourd'hui (lis schema.sql
55-56, mes_donnees, la fonction Edge compte, l'écran) ? Promet-elle un geste qui n'existe pas, une durée qu'on ne tient pas,
un effacement qui ne se fait pas ? Pour les textes NON approuvés (notes-fin §4.1, 4.2) : vrais ? clairs pour un artisan
débutant ? mots interdits (« remis » à l'écran pour un devis validé, « envoyé », « engage », « vérifié », « certifié »,
« agréé », « garanti », « artisan » écrit par Opus) ? La confirmation dit-elle la vérité (date du jour de Paris, validité qui
court depuis la validation, numéro jamais redonné, document d'essai) ? VERSION : la date et le bloc d'historique. La
typographie française (apostrophes et guillemets typographiques, espaces insécables là où le projet les met) — sans signaler
les choix déjà tenus par les contrôles. Rends aussi, dans les notes, la LISTE COMPLÈTE des textes à montrer au propriétaire
avec, pour chacun, ce qu'il dit et où il s'affiche. Tu peux faire tourner les fonctions de texte sous node dans ta copie.`,
  },
  {
    cle: 'controles', port: 8144,
    texte: `ANGLE : LES CONTRÔLES. Lis le diff de scripts/verifier-devis.mjs, verifier-apercu.mjs, verifier-legal.mjs,
verifier-stockage.mjs, verifier-etats.mjs, verifier-imports.mjs, verifier-emetteur.mjs, verifier-tva.mjs, mesure-devis.mjs,
mesure-apercu.mjs, generer-cas-validation.mjs, et les notes du banc (${S}/livraison-4b/notes-banc.md : les 51 sabotages déjà
joués — ne les rejoue pas). Cherche les TROUS : des défauts PLAUSIBLES de 4b, autres que ceux du banc, qu'aucun contrôle de
\`npm run verifier\` ne refuse. Pose chacun dans ta copie, lance les 60 contrôles (\`npm run verifier\`, TMPDIR sous
/dev/shm ; ou les seuls contrôles visés puis, pour un trou présumé, les 60) et relève CE QUI rougit — un défaut se juge à la
vérification qui le refuse, jamais au code seul (la ligne « Relire » de verifier-devis rougit parfois à la charge : ne la
compte pas). Idées à essayer, sans t'y limiter : la confirmation datée par le téléphone sous une autre forme
(\`new Date()\`, \`Date.now()\`, \`jourAParis()\` sans argument) ; l'en-tête x-upsert ou un Content-Type posé autrement (un
objet d'en-têtes construit à part, un spread) ; le verrou lu mais ignoré (\`if (validationRef.current) {}\`) ; l'ordre de
la déconnexion par un alias ; une section de mesure-devis ou mesure-apercu sautée (\`return\` précoce, \`if (false)\`) ;
la garde pC contournée (\`require('@expo/vector-icons')\`, \`import * as\`, \`import()\`, un sous-chemin qui charge
l'index) ; VERSION à une date passée ou future ; une phrase légale changée en même temps que sa copie figée ; le générateur
de parité qui relit son propre fichier ; peutValider qui accepte un statut ou un triplet de plus ; rangerDepuisLaFiche qui
recompose au lieu de reprendre le fichier ; un bandeau vert pour un échec dans la fiche. Pour chaque trou : sa gravité est
celle du défaut qu'il laisse passer (moyen si ce défaut serait grave), et propose la vérification qui le fermerait.`,
  },
]

const resultats = await pipeline(
  ANGLES,
  (a) => agent(
    COMMUN.replace(/ANGLE/g, a.cle) + '\n\n' + a.texte +
      `\n\nTon rapport : ${R}/${a.cle}.md (crée le dossier ${R} s'il manque). Nomme tes constats ${a.cle.toUpperCase()}-1, -2, ...`,
    { label: 'relecture:' + a.cle, phase: 'Relecture', schema: SCHEMA_RELECTURE }
  ),
  (rel, a) => {
    if (!rel) return { angle: a.cle, relecture: null, contradiction: null }
    const aJuger = (rel.constats || []).filter(c => c.gravite !== 'mineur')
    if (!aJuger.length) return { angle: a.cle, relecture: rel, contradiction: { notes: '', verdicts: [] } }
    return agent(
      COMMUN.replace(/ANGLE/g, a.cle + '-contra') + `\n\nTU ES LE CONTRADICTEUR de l'angle « ${a.cle} ». Voici les constats graves et moyens de son relecteur
(le rapport entier : ${R}/${a.cle}.md) :\n${JSON.stringify(aJuger, null, 1)}\n\nPour CHACUN, essaie de le RÉFUTER : refais la
reproduction toi-même dans ta copie (ou relis le code cité), cherche ce qui le rendrait faux ou moins grave (déjà tenu ailleurs,
impossible en pratique, voulu par une décision, déjà connu dans les notes). Verdict : confirme, en_partie, refute ; la gravité
que tu retiens (grave, moyen, mineur, aucune) selon la règle « Accélérer » ; ta preuve (MESURÉ / LU / DÉDUIT et la commande).
Pour un constat confirmé, dis si la correction proposée est juste et la plus petite, sinon donne la tienne. Rapport :
${R}/${a.cle}-contradiction.md.`,
      { label: 'contra:' + a.cle, phase: 'Contradiction', schema: SCHEMA_VERDICTS }
    ).then(c => ({ angle: a.cle, relecture: rel, contradiction: c }), e => ({ angle: a.cle, relecture: rel, contradiction: null, erreur: String(e) }))
  }
)

return resultats

```
