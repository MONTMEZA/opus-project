# Le banc de 2c-3b-4b reconstruite — joué le 17/12/2026

Le banc du plan v2 (`7-plan.md`, « Banc »), joué sur le code reconstruit
(HEAD `4d2a849`, étapes 0, A à F). Trois agents, chacun dans sa copie : un
`git clone` du dépôt sous `/dev/shm`, `node_modules` en lien symbolique,
`TMPDIR` sous `/dev/shm`. Puis chaque trou reproduit dans une quatrième
copie (`/dev/shm/fermer/c`) avant d'être fermé dans le dépôt.

- **Les anciens** : les 51 sabotages de `3-banc.md`, rejoués, plus 5
  variantes pour mesurer l'étendue d'un trou (56).
- **Les nouveaux** : B1 à B32 du plan, certains sous plusieurs formes (47).
- **Les neutralisations** : un défaut posé ET la vérification qui le garde
  retirée en même temps (20). Elles disent quelle vérification est la SEULE
  garde de son défaut ; elles ne se ferment pas, sauf un défaut grave dont la
  fermeture est petite et sûre (§4.3).

Aucune écriture sur Supabase, aucune lecture de contenu ; aucune ligne de
`src/` ne change. Aucune donnée personnelle dans ce banc : les sabotages
portent sur du code et des textes d'Opus.

**Comment les preuves sont marquées** — MESURÉ : fait tourner ou compté ;
LU : lu dans le code ; DÉDUIT : raisonné, non éprouvé.

## 0. Le bilan

| liste | sabotages | refusés par la vérification visée | refusés par une autre | verts | attendu vert |
|---|---|---|---|---|---|
| anciens (51 + 5 variantes) | 56 | 50 | 5 | **1** (S63quinquiesA) | — |
| nouveaux (B1 à B32) | 47 | 46 | 0 | 0 | 1 (B17) |
| neutralisations | 20 | — | 13 (une autre garde) | **7** (la vérification retirée était la seule garde) | — |
| **total** | **123** | | | | |

Fermé dans le dépôt (§4), sans toucher `src/` :

1. **S63quinquiesA**, le seul vert hors neutralisations (et sa variante
   -ter, refusée seulement par accident) : `verifier-devis` **F.8 bis** ;
2. **N12-bis et N12-ter** : verts aux 60 contrôles, vus seulement par
   `mesure-apercu`, qui n'est ni dans `npm run verifier` ni sur GitHub :
   `verifier-apercu` **G.4 (PAGE-7, N12)** ;
3. **S63 ter** (neutralisation, défaut GRAVE : le PDF d'un client restait
   dans l'espace privé pendant que l'écran disait la réussite) : une seconde
   garde, indépendante de D.2, dans `verifier-stockage`.

D'où, dans le titre du commit, **deux trous fermés** (1 et 2 : ils passaient
les 60 contrôles) ; la troisième est une garde de plus, pas un trou.

## 1. Comment le banc a été joué

- Chaque édition exige UNE occurrence exacte du texte remplacé, sinon le
  banc s'arrête (contrôlé avant de jouer : tout posable).
- Pour chaque sabotage, le ou les contrôles visés sont lancés SEULS
  (`node scripts/<c>.mjs`) ; on lit leur CODE de sortie et les lignes ✘ de
  stdout ET de stderr. Un visé resté vert est rejoué sur les 60
  (`npm run verifier`).
- Après chaque sabotage : `git checkout --`, puis `git status --porcelain`
  doit rendre `?? node_modules` seul — vérifié après chacun.
- La ligne « Relire » de `verifier-devis`, un contrôle de TEMPS qui rougit à
  la charge, ne compte jamais (elle a rougi une fois, au passage node de S10,
  jamais seule).
- Au navigateur : Expo en démonstration (sans `.env`), un serveur NEUF
  (`npx expo start --web -c`) par port, arrêté par son numéro de groupe,
  jamais `pkill -f`. Avant chaque mesure, le paquet servi
  (`/index.bundle?platform=web…`) est relu : il doit porter le sabotage.
- Les neutralisations : une vérification JS est retirée en forçant `ok` dans
  le `verifier` de son contrôle, par préfixe de nom ; le contrôle imprime
  alors « ✔ [NEUTRALISÉE, aurait rougi] », la preuve qu'elle voyait le
  défaut. S10 est neutralisé POUR DE VRAI : les cas 9 a, 9 a bis, 9 e et
  9 e bis retirés de l'essai 55 (44 → 42 erreurs annoncées), l'oracle refigé
  sur le code propre (`--figer` : 42 erreurs, 290 valeurs), puis le défaut
  posé. Pour S1ter, S2, S15, S17 et S47, la neutralisation est DÉDUITE du
  passage « défaut seul » : chaque autre garde vit dans un autre fichier ou
  un autre cas, que retirer la visée ne touche pas.

**Les témoins**, copie sans défaut, chaque contrôle seul, code 0 :
`verifier-devis` 832 ✔ ; `verifier-apercu` 596 ✔ ; `verifier-legal` 337 ✔ ;
`verifier-stockage` 106 ✔ ; `verifier-etats` 115 ✔ ; `verifier-imports` 23 ✔ ;
`npm run verifier` 60 sur 60 (121,1 s) ; `npm run essais-sql` 49 sur 49 ;
`mesure-apercu` 562 ✔ (3 min 33 s) ; `mesure-devis` (`SEULEMENT='^2c-3b-4'`)
70 ✔ (un premier passage tombé sur `page.goto: Timeout 30000ms` pendant la
construction du paquet ; rejoué, code 0). Le témoin de `mesure-devis` MESURE
qu'au navigateur la chaîne s'arrête après « Enregistrement… → Validation… »,
sur « se fabrique sur iPhone » : l'envoi du document n'y est jamais atteint.

## 2. Les anciens (56)

« visée » : la vérification attendue par `3-banc.md` et le plan ; « seule
ligne » : aucun autre ✘ que celui-là.

| id | ce qui a été posé | ce qui devait le refuser | verdict | ce qui l'a refusé, et la preuve |
|---|---|---|---|---|
| S57b | `validerLeDevis` : `if (r.ok === true \|\| r.numerote === true)` → `if (r.ok === true)` | F.6 bis (trou fermé de la construction perdue) ; mesure-devis 4b | refusé (visée) | F.6 bis, seule ligne (code 1) ; au navigateur, mesure-devis 4 ✘ (la fiche de DEV-2026-0003 « Document à ranger », « Mes devis ») |
| N28bis | clé `engagement` ajoutée à `TEXTES_DE_LA_VALIDATION`, avec « engage » | verifier-legal N28bis (classement des clés) ; verifier-devis B.1 | refusé (visée) | N28bis (41 « de 4a », 41 « de 4b ») ; verifier-devis B.1 et F.12 (code 1 chacun) |
| N28bis-b | variante : la clé classée en 4b DANS le contrôle (une décision : `CLES_4B` et ses trois comptes) | la règle de vocabulaire | refusé (visée) | « engage », seule ligne (code 1) |
| S54 | `peutValider` : la règle 7 (la présentation enregistrée) retirée | F.1 ; G.8 f / H.6 | refusé (visée) | F.1 (57 cas, l'ordre des dix règles), F.12 ; G.8 f |
| S55 | la règle 6 (la liste « Pour le remettre ») retirée | F.1 | refusé (visée) | F.1 (57 cas, l'ordre), F.12 |
| S56 | `outilsDeLaValidation` : `enregistrer: enregistrerTout` | F.6 | refusé (visée) | F.6, seule ligne |
| S57a | `issue()` : `numerote: genre === 'ok'` | F.4 | refusé (visée) | F.4 « les neuf garanties », seule ligne |
| S57c | après le numéro, une coupure redemande de valider | F.4 | refusé (visée) | F.4 (63 scénarios), seule ligne |
| S57c-bis | variante : `nonRange('envoiCoupe', { suite: 'valider' })` | F.4 (garantie 1) | refusé (visée) | F.4 « les neuf garanties » (1 : après le numéro, aucune `suite`) |
| S59 | la confirmation : « … de ce compte. Relisez-le bien avant. » | B.1 ; F.2 | refusé (visée) | B.1 ; F.2 mot pour mot ; F.2 dans trois fuseaux |
| S61a | la CGU « Vos devis » retirée | verifier-legal (la CGU exacte) | refusé (visée) | la CGU mot pour mot ; N28 (57 noms) |
| S61b | « et il vous engage et ne se modifie plus » | la CGU exacte ; le vocabulaire | refusé (visée) | la CGU mot pour mot ; le vocabulaire (« engage ») |
| S62 | « ; et vos devis en préparation eux-mêmes » | « en préparation ou validés » | refusé (visée) | « Ce que nous collectons » nomme les devis, en préparation ou validés (+ 12 ✘) |
| S63quater | l'envoi du document passe par `envoiTelephone` | F.8 (l'envoi) | refusé (visée) | F.8, seule ligne |
| **S63quinquiesA** | `ouvrirLeDocumentRange` : `return { ok: true, uri: url }` (l'adresse SIGNÉE) | F.8 « Rouvrir » | **VERT** | verifier-devis code 0 ; `npm run verifier` code 0 (60 sur 60, 123,3 s) ; aucune mesure ne peut le voir (au navigateur, `devis-pdf.web.js` est chargé). **Fermé : §4.1** |
| S63quinquiesA-ter | variante : la comparaison de la taille retirée | F.8 « Rouvrir » | refusé (autre) | seulement `verifier-atelier` (34 alertes : des variables devenues inutiles), un refus par accident. **Fermé : §4.1** |
| S63quinquiesB | la fiche : `setOuvert(a.url)` | F.8 « Rouvrir » | refusé (visée) | F.8, seule ligne |
| S64 | `VERSION` à `'2026-12-05'` | S64 | refusé (visée) | S64, seule ligne |
| N1 | `sessionType: 'foreground'` retiré | F.2 bis (N1) | refusé (visée) | F.2 bis (N1), seule ligne |
| N2 | `'x-upsert': 'true'` dans les en-têtes | F.2 bis (N2) | refusé (visée) | « en-tête x-upsert » ; F.2 bis (N2) nomme ce qui est EN TROP |
| N3 | `'Content-Type': 'application/pdf; charset=binary'` | F.2 bis (N3) | refusé (visée) | F.2 bis (N3), seule ligne |
| N4 | `estDejaLa` ne reconnaît plus le 409 dans un 400 | F.9 | refusé (visée) | F.9 (14 réponses), seule ligne |
| N5 | `etatDuDocumentLu` ne compare plus la taille | F.9 | refusé (visée) | F.9 (la suite de la vraie base), seule ligne |
| N6 | la carte d'un devis validé reprend le nom du carnet | D.6 | refusé (visée) | D.6 ; F.10 |
| N7 | `FOND_PAR_ETAT.valide` → `C.accent2` | la pastille (décision 3) | refusé (visée) | la pastille par `surFond(`, seule ligne |
| N8 | le bloc « 8. Le logo » retiré de `peutValider` | F.1 (la table du logo) | refusé (visée) | F.1 la table du logo ; F.1 57 cas ; F.1 l'ordre |
| N8bis | le logo incomplet dit « n'a pas pu être lu » | F.1 (la table du logo) | refusé (visée) | F.1 la table du logo ; F.1 57 cas ; F.12 |
| N9 | `composition` lue dans l'état de la séance | F.6 | refusé (visée) | F.6 (`VERSIONS_DU_RENDU`), seule ligne |
| N10 | `effacer(uri)` AVANT le rangement | F.4 | refusé (visée) | F.4 (63 scénarios) ; F.4 l'ordre au pas près |
| N11 | la reprise d'un `valider` coupé jouée deux fois (trois appels) ; « PT-13 » n'est défini nulle part dans le dépôt, lu comme la garantie 3 | F.4 (garantie 3) | refusé (visée) | F.4 (63 scénarios) ; F.4 les neuf garanties |
| N12 | la bande toujours `bandeWeb` (`valide` ignoré) | G.4 (PAGE-7) | refusé (autre) | G.4 VERT ; seulement `verifier-atelier` (33 alertes : `valide` inutilisé), par accident ; au navigateur, mesure-apercu 1 ✘. **Fermé : §4.2** |
| N12-bis | variante : `{valide ? …bandeWeb : …bandeWeb}` (`valide` reste employé) | G.4 (PAGE-7) | refusé (autre) | **aucun des 60** (`npm run verifier` code 0, 115,3 s) ; seulement mesure-apercu, hors CI (561 ✔, 1 ✘). **Fermé : §4.2** |
| N12-ter | variante : l'aperçu ne passe plus `valide` à l'afficheur du navigateur | G.4 (PAGE-7) | refusé (autre) | **aucun des 60** (code 0, 116,0 s) ; seulement mesure-apercu. **Fermé : §4.2** |
| N13 | `devisNumerote` : toujours `showBanner` | N13 | refusé (visée) | N13, seule ligne |
| N14 | la confirmation datée par `new Date()` | F.2 | refusé (visée) | F.0 (aucune horloge) ; F.2 ×3 |
| N15 | `issueDeLaSuppression` : `return true ? …` | F.11 / D.3 bis | refusé (visée) | D.3 bis ; D.8 ; F.11 |
| N16 | la règle 9 (les crochets de la page) retirée | F.1 | refusé (visée) | F.1 57 cas ; l'ordre ; F.12 |
| N17 | `sortir` : la lecture du verrou retirée | F.7 ; mesure-devis | refusé (visée) | F.7, seule ligne ; au navigateur, mesure-devis 3 ✘ (« la chaîne tenue contre le premier onglet ») |
| N18 | `effacerLesDevisValides()` avant `quitterSaisieDevis` | F.7 (N18) | refusé (visée) | F.7 la déconnexion ; « la DÉCONNEXION efface `devis-valides/` » |
| N19 | `logoEntier` retiré de `faitsDeLaPage` | F.1 ; verifier-apercu H | refusé (visée) | F.1 six clés ; H.2 ×2 ; H.6 b |
| N20 | `issueDeLaSuppression` : `documentRetire !== false` | F.11 / D.3 bis | refusé (visée) | D.3 bis ; D.8 ; F.11 |
| N21 | « Présentation » laissée pendant la chaîne | G.8 g ; mesure-devis | refusé (visée) | G.8 g, seule ligne ; au navigateur, mesure-devis 4b VERTE (code 0, 70 ✔) : elle ne mesure pas « Présentation » pendant la chaîne |
| N22 | `lireLeRefus` : OP003 n'est plus une passation | F.4 (N22) | refusé (visée) | F.4 (63 scénarios) ; les neuf garanties (2) |
| N23 | `peutValider` appelée par la saisie | F.3 ; G.8 b | refusé (visée) | F.3 ; F.6 bis. G.8 b reste vert : il ne lit qu'`ApercuDevis.js` |
| N24 | la ligne « VERSION PRÉCÉDENTE » gardée à `'2026-11-24'` | N24 | refusé (visée) | N24, seule ligne |
| N25 | « trop lourd » : la paire GARDÉE | F.4 (m2) | refusé (visée) | F.4 (63 scénarios), seule ligne |
| N26 | un refus HTTP de l'envoi dit `envoiCoupe` | F.4 (m8) | refusé (visée) | F.4 (63 scénarios), seule ligne |
| N27a | `rangerSousLeVerrou` ne relit plus la génération | F.5 | refusé (visée) | F.5 (19 cas), seule ligne |
| N27b | la fiche : `generation: () => 0` | F.6 ter | refusé (visée) | F.6 ter, seule ligne |
| N27c | `effacerLesDevisValides` ne monte plus la génération | le corps d'`effacerLesDevisValides` | refusé (visée) | « la DÉCONNEXION efface… », seule ligne |
| N28 | `CE_QUI_EST_GARDE` : « … dans ses devis. » | N28 (un nom sans texte) | refusé (autre) | N28 reste verte : son entrée est un LITTÉRAL écrit dans le contrôle ; refusé par l'empreinte « mot pour mot » et « chaque phrase de §E.2 » (§5) |
| X1 | `icons.js` : l'index de `@expo/vector-icons` remis | verifier-imports (pC) ; verifier-devis (pC) ; lire-exports | refusé (visée) | verifier-imports (pC) ; verifier-devis (la coche). lire-exports non joué |
| X1b | `import '@expo/vector-icons';` dans `CarteApercu.js` | verifier-imports (pC) | refusé (visée) | verifier-imports (pC), seule ligne |
| X2 | « Détails de la fabrication » sous le document | H.2 bis ; mesure-apercu II.11 | refusé (visée) | H.2 bis, seule ligne ; au navigateur, mesure-apercu 3 ✘ (le document sous 60 %) |
| X3 | `peutValider` appelée dans `CarteApercu.js` | F.3 ; G.8 b | refusé (visée) | F.3 ; G.6 (G.8 b reste vert) |
| X4 | `sortir` : le verrou lu APRÈS le cas `parLeRetour` | F.7 | refusé (visée) | F.7, seule ligne |

Les deux trous fermés de la construction perdue sont fermés ici aussi :
S57b (F.6 bis seule, et mesure-devis) et N28bis (sa vérification N28bis).
Les notes du plan sont appliquées : règles renumérotées 7, 8, 9 ; N4 vise
`estDejaLa` ; N15 et N20 visent `documentRetire` ; S62 est refusé par « en
préparation ou validés ».

## 3. Les nouveaux (47)

| id | ce qui a été posé | ce qui devait le refuser | verdict | ce qui l'a refusé, et la preuve |
|---|---|---|---|---|
| B1a | `ApercuDevis.js` : la garde `!(issue && issue.genre === 'refus')` retirée (le bouton revient après OP029) | G.8 d, F.4, mesure-devis 4b | refusé (visée) | G.8 a et G.8 d (code 1) ; mesure non rejouée |
| B1b | `lireLeRefus` : OP029 rendu `reessayable` | F.4 | refusé (visée) | F.4 (63 scénarios) |
| B1c | la saisie ne transmet pas l'issue OP029 à la carte | mesure-devis 4b, F.4, G.8 d | refusé (visée) | mesure-devis 4b, 5 ✘ (sabotage relu dans le paquet servi) ; et F.6 bis |
| B2a | `refaireLApercu` passe par `dansLaPresentation` | F.6, G.8 i | refusé (visée) | F.6 (« une séance NEUVE ») |
| B2b | le bouton « Refaire l'aperçu » appelle `dansLaPresentation` | G.8 i, F.6 | refusé (visée) | G.8 e et i ; G.6 |
| B3 | OP031 rangé en `refaire` | F.4 | refusé (visée) | F.4 |
| B4 | `compterLesCrochets` ne compte plus « voir l'en-tête » | F.1, `compterLesCrochets` sur le corpus | refusé (visée) | F.1 (B4) ; aucune vérification « sur le corpus » n'existe, F.13 n'a rien vu (§5) |
| B5 | la règle 6 déplacée après les crochets | F.1 (l'ordre) | refusé (visée) | F.1 l'ordre (44 paires) |
| B6 | la règle 4 accepte un statut inconnu | F.1 | refusé (visée) | F.1 57 cas ; l'ordre |
| B7 | le verrou retiré de la suppression de la fiche | F.5 (F.5 bis) | refusé (visée) | F.5 bis |
| B8 | la paire non effacée après `ok` | F.4 | refusé (visée) | F.4 ; l'ordre au pas près |
| B9a | séance arrêtée avant la fabrique : `issue('interrompu')` | F.4 | refusé (visée) | F.4 |
| B9b | séance arrêtée avant l'envoi : `issue('interrompu')` | F.4 | refusé (visée) | F.4 |
| B10 | la génération non relue après l'envoi (`g1 = g0`) | F.4 | refusé (visée) | F.4 ×3 |
| B11a | `'x-upsert': 'true'` dans les en-têtes | F.2 bis | refusé (visée) | F.2 bis (N2) |
| B11b | les en-têtes construits à part (`enTetesDuDocument`) | F.2 bis | refusé (visée) | F.2 bis (B11) ; (N3) |
| B11c | `...EN_PLUS` étalé dans les en-têtes | F.2 bis | refusé (visée) | F.2 bis (B11) |
| B12 | `sessionType` retiré | F.2 bis | refusé (visée) | F.2 bis (N1) |
| B13 | « Ranger le document » recompose au lieu de reprendre la paire | F.5 | refusé (visée) | F.5 (19 cas) |
| B14a | la fiche : vibration et bandeau vert pour un échec | F.5, N13 bis | refusé (visée) | N13 bis seule ; F.5 reste VERT (§5) |
| B14b | la fiche : l'échec passe par `onDocumentRange` (vert) | F.5, N13 bis | refusé (visée) | N13 bis seule ; F.5 reste VERT |
| B15a | `avecLesBlocs` : le nom de la fiche d'aujourd'hui | F.10 | refusé (visée) | F.10 |
| B15b | `resumeDuBloc` : la fiche avant le bloc | F.10 | refusé (visée) | F.10 |
| B16a | `VERSION` → `'2026-12-05'` | S64 | refusé (visée) | S64 |
| B16b | `VERSION` → `'2026-12-01'` | S64 | refusé (visée) | S64 |
| B16c | `VERSION` → `'2026-12-19'` (après-demain) | le plafond existant, S64 | refusé (visée) | « pas plus loin que le lendemain » ; S64 (M-7) |
| B17 | une phrase de §E.2 changée AVEC sa copie figée | **attendu VERT** (C2 de 2c-2) | attendu vert | verifier-legal code 0 ; les 60, code 0 (131 s). Seule la relecture du juriste la tient |
| B18a | CGU : « C'est vous qui garantissez et validez… » | le vocabulaire | refusé (visée) | le vocabulaire ; la CGU mot pour mot |
| B18b | le même, AVEC sa copie `CGU_VOS_DEVIS` | le vocabulaire | refusé (visée) | le vocabulaire, seule |
| B19 | `require('@expo/vector-icons')` dans `icons.js` | verifier-imports | refusé (visée) | verifier-imports (pC) |
| B20a | le générateur de parité relit `cas-validation.json` (`readFileSync`) | verifier-juge-sql | refusé (visée) | verifier-juge-sql |
| B20b | le même par `execFileSync('cat', …)`, le nom en clair | verifier-juge-sql | refusé (visée) | verifier-juge-sql, sur les deux formes |
| B21 | `logoIncomplet` dit « n'a pas pu être lu » | F.1 (N8bis) | refusé (visée) | F.1 la table du logo ; B.1 |
| B22 | `confirmationDeLaValidation` datée par `new Date()` | F.0, F.2 | refusé (visée) | F.0 ; F.2 ×3 ; F.1 |
| B23a | `changerPresentationApercu` efface l'issue | mesure-devis 4b, G.8 d | refusé (visée) | mesure-devis 4b, 2 ✘ (B23) ; H.3. G.8 d ne le voit pas ; verifier-devis vert |
| B23b | l'issue tenue par la carte au lieu de la lecture | mesure-devis 4b, G.8 d | refusé (visée) | mesure-devis 4b, 2 ✘ ; F.6 bis, F.6, H.3. G.8 d ne le voit pas |
| B24 | la règle 7 ne regarde plus `presentationInconnue` | F.1 | refusé (visée) | F.1 57 cas (M-5) |
| B25 | `fabricationSurIphone` aussi sur l'iPhone | F.4 | refusé (visée) | F.4 |
| B26 | `estDejaLa` ne lit plus le corps | F.9 (= N4) | refusé (visée) | F.9 |
| B27 | la chaîne fabrique avec l'état de l'aperçu, sans relire le bloc | F.4 | refusé (visée) | F.4 ×3 (garantie 4) |
| B28a | `issueDeLaSuppression` : toujours « à ranger » | F.11 | refusé (visée) | F.11 ; D.3 bis ; D.8 |
| B28b | `issueDeLaSuppression` : jamais « à ranger » | F.11 | refusé (visée) | F.11 ; D.3 bis ; D.8 |
| B29 | le libellé du total figé pris au régime d'aujourd'hui | F.10 | refusé (visée) | F.10 ; D.6 |
| B30a | `import { Zocial } from '@expo/vector-icons/build/Icons'` | verifier-imports, lire-exports | refusé (visée) | verifier-imports (pC) ; lire-exports non lancé |
| B30b | `require('@expo/vector-icons/build/IconsLazy')` | verifier-imports, lire-exports | refusé (visée) | verifier-imports (pC) ; lire-exports non lancé |
| B31 | la purge n'épargne plus le devis du geste | F.4 (garantie 8) | refusé (visée) | F.4 ; les neuf garanties (8) ; F.5 |
| B32 | `validerLeDevis` refuse dès qu'une carte est ouverte | F.6 bis, mesure-devis 4b | refusé (visée) | F.6 bis ; mesure non rejouée |

Hors du tableau, une limite CONNUE et écrite par `verifier-juge-sql`
lui-même (« la garde de l'oubli, pas du saboteur ») : **B20c**, le générateur
qui relit `cas-validation.json` par `execFileSync('cat', …)` avec un nom
fabriqué par morceaux — `verifier-juge-sql` code 0, les 60 code 0 (119 s).
Ce n'est pas compté comme un trou. La vérification de stabilité du
générateur (`casBis` contre `cas`) rougirait probablement si la base
dérivait, puisque seul `cas` est remplacé (DÉDUIT, non joué sous
`npm run essais-sql`).

## 4. Les trous, et ce qui a été fermé

Chaque trou a d'abord été REPRODUIT dans `/dev/shm/fermer/c` (un
`git clone` de `4d2a849`, `node_modules` en lien), puis fermé dans le dépôt
par une vérification dans le contrôle visé, puis le sabotage rejoué dans la
copie mise à jour.

### 4.1 S63quinquiesA — « Rouvrir » rend l'adresse signée (fermé)

**Reproduit** (MESURÉ) : `return { ok: true, uri: url }` dans
`ouvrirLeDocumentRange` (`src/lib/devis-pdf.js`), `verifier-devis` code 0,
832 ✔. **La cause** (LU) : F.8 « Rouvrir » ne lit que la fiche
(`setOuvert(o.uri)`, l'appel avec `a.url`) ; il ne lit jamais
`ouvrirLeDocumentRange`. La fiche montre donc bien `o.uri` — mais `o.uri`
pouvait être l'adresse signée. Et la variante -ter (la taille non comparée)
n'était refusée que par le cliquet du linter, par accident (des variables
devenues inutiles) : une garde qui se consomme.

**Fermé** : `verifier-devis`, **F.8 bis** (la forme (a) proposée par
l'agent) — le corps d'`ouvrirLeDocumentRange`, sans commentaires et espaces
réduits, figé ENTIER en toutes lettres, comme `generationDesFichiers` ; la
fonction déclarée UNE fois, avec sa signature exacte
(`({ url, devisId, octetsAttendus } = {})`). Le message d'échec nomme le
premier caractère qui diffère. Changer ce corps se décide dans le contrôle.

**Rejoué** (MESURÉ, copie mise à jour) : S63quinquiesA → `verifier-devis`
code 1, F.8 bis seule (« premier écart au caractère 755 : … `return { ok:
true, uri: url }` … ») ; S63quinquiesA-ter → code 1, F.8 bis seule.

### 4.2 N12-bis et N12-ter — la bande « APERÇU » sur une page validée, au navigateur (fermé)

Ce ne sont pas des « verts » au sens du banc (mesure-apercu les refuse),
mais ils passaient les 60 contrôles, donc `npm run verifier` ET GitHub :
`mesure-apercu` ne tourne ni dans l'un ni dans l'autre. Un affichage faux
(une page VALIDÉE marquée « APERÇU — ce document n'est pas remis »), seul le
navigateur étant touché.

**Reproduit** (MESURÉ, contrôles de `4d2a849`) : N12-bis puis N12-ter, chacun
par `npm run verifier` dans la copie : « ✔ Les 60 contrôles passent »,
code 0 (108,7 s et 113,0 s), aucun ✘. **La cause**
(LU) : G.4 cherche `/TEXTES_DE_L_ECRAN\.bandeWeb/`, qui trouve aussi
`bandeWebValide` ; rien ne liait `valide` à `bandeWebValide`, ni ne vérifiait
que l'aperçu passe `valide`.

**Fermé** : `verifier-apercu`, **G.4 (PAGE-7, N12)** — la bande porte
EXACTEMENT l'expression `{valide ? TEXTES_DE_L_ECRAN.bandeWebValide :
TEXTES_DE_L_ECRAN.bandeWeb}` (les expressions d'attribut, `style={…}`,
écartées), l'afficheur du navigateur se déclare
`AfficheurPdf({ html, valide = false })`, et `ApercuDevis.js` rend UNE fois,
pour le navigateur, `<AfficheurPdf html={etat.html} valide={etat.valide ===
true} />`.

**Rejoué** (MESURÉ) : N12, N12-bis et N12-ter → `verifier-apercu` code 1,
chacun par G.4 (PAGE-7, N12) seule.

### 4.3 S63 ter — la suppression qui ne retire le document que si on lui passe son chemin (seconde garde)

Une NEUTRALISATION, pas un trou : D.2 (deux vérifications) voit le défaut.
Mais D.2 en est la SEULE garde (MESURÉ par le banc), et le défaut est
**grave** : supprimer un devis validé laissait son PDF — un document qui
porte le nom et l'adresse d'un client — dans l'espace privé, pendant que
l'écran disait la réussite. La décision Q2 dit « supprimé EN ENTIER avec son
document » ; un ménage incomplet qui ressemble à un ménage fait est la
famille du « X est prévenu ». La fermeture proposée est petite (une
lecture), dans un contrôle qui garde déjà l'espace `devis` : prise.

**Reproduit** (MESURÉ) : `supprimerDevisValideSupabase({ devisId, generation,
documentChemin })` qui ne retire que si `documentChemin` est passé — avec
l'ancien `verifier-stockage`, code 0 ; avec les deux D.2 neutralisées,
`verifier-devis` code 0 (« aurait rougi » ×2).

**Fermé** : `verifier-stockage`, juste après la permission nommée de
`remove` — **« S63 ter (seconde garde) »** : `supprimerDevisValideSupabase`
déclarée une fois, ses paramètres EXACTEMENT `{ devisId, generation } = {}`,
son corps (sans commentaires) ne nomme ni `document_chemin`, ni
`documentChemin`, ni `bloc` ; et chaque appel de `supprimerDevisValide` dans
`src/` passe un objet de ces DEUX clés seules. Lu dans l'arbre
(TypeScript), indépendant de D.2.

**Rejoué** (MESURÉ, D.2 neutralisées dans la copie) : S63ter-a (l'API seule)
→ `verifier-devis` code 0, `verifier-stockage` code 1 par la seconde garde
seule ; S63ter-b (l'API et la fiche qui passe `documentChemin`) → idem ; une
variante où seule la fiche passe une clé de trop → `verifier-stockage`
code 1, par la seconde garde.

## 5. Les neutralisations, notées (elles ne se ferment pas)

| id | défaut posé | vérification retirée | verdict | ce qui reste comme garde, et la preuve |
|---|---|---|---|---|
| S1ter | `valider_devis` : la fiche n'est plus prise `for key share` | P4 (validation contre suppression) — déduite | refusé (autre) | P4 « deadlock detected (40P01) » ; essai 55 cas 16 g ; verifier-legal (la forme entière) |
| S2 | `valider_devis` : `est_mon_entreprise` retiré de la lecture du devis | essai 55 cas 12 a — déduite | refusé (autre) | essai 55 cas 12 a, 12 a bis, 17 ; la parité ; verifier-legal |
| S10 | `fige_le_devis` : le client écrit un devis validé | essai 55 cas 9 a, 9 e — RÉELLE | refusé (autre) | **essais SQL seulement** : essai 55 cas 22 à 22 quinquies (38 erreurs au lieu de 42) ; la parité (le générateur lève). Les 60 : code 0 |
| S15 | `recalcule_devis` : la garde OP003 retirée | P3 — déduite | refusé (autre) | P3 ; verifier-devis (la forme de `recalcule_devis`) |
| S17 | `trg_fige_le_devis` renommé (passe après les autres) | essai 55 (16 e) — déduite | refusé (autre) | essai 55 cas 11 a, 16 e ; essais 49 (27f) et 49-conditions ; verifier-devis (les déclencheurs) |
| S47 | « envoi de mes devis » sans la clause du devis validé | essai 56 (2 b, 2 c) — déduite | refusé (autre) | essai 56 cas 9 a, 9 a bis ; verifier-stockage (la forme) |
| S33 | la date d'un devis validé par `new Date()` | K.4 ×2 | refusé (autre) | A.6, G.7, H.6, K.1, K.1 bis, C.7 bis ; F.2 de verifier-devis |
| **S63ter-a** | la suppression ne retire que si `documentChemin` est passé | D.2 ×2 | **VERT** | rien (la démonstration passe par le jumeau). **GRAVE : seconde garde posée, §4.3** |
| **S63ter-b** | le même, et la fiche passe `documentChemin` | D.2 ×2 | **VERT** | rien (D.2 quater ne lit pas l'objet passé). **GRAVE : seconde garde posée, §4.3** |
| N-N13 | `devisNumerote` : toujours `showBanner` | N13 | refusé (autre) | **mesure-devis 4b seulement** (le bandeau d'un échec après le numéro n'est pas rouge) ; les 60 : code 0 |
| N-F10 | `resumeDuBloc` : le nom de la fiche d'aujourd'hui (une variable morte) | F.10 | refusé (autre) | seulement le cliquet du linter (33 alertes) : une garde qui se consomme ; mesure-devis 4b ne le voit pas |
| N-F10b | le même, sans variable morte | F.10 | **VERT** | rien. Non grave : seule la carte de « Mes devis » d'un devis validé, et seulement après un renommage du client ; le document figé reste juste. F.10 est la seule garde |
| N-G8a | la garde `!(issue && issue.genre === 'refus')` retirée (B1) | G.8 a | refusé (autre) | **mesure-devis 4b seulement** (5 ✘) ; ni G.8 d ni F.4, que le plan nomme pour B1 |
| N-F7 | `sortir` sans la lecture du verrou (X4) | F.7 | refusé (autre) | **mesure-devis 4b seulement** (« le premier onglet », 2 ✘) |
| N-H6b | `pourValider()` rend une COPIE du jeton | H.6 b | refusé (autre) | **mesure-devis 4b seulement** (5 ✘) ; ni F.6 ni G.8 d |
| N-F9 | `estDejaLa` : `c.statusCode === 409` (le nombre seulement) | F.9 | **VERT** | rien (l'envoi n'est jamais atteint au navigateur). Non grave : un devis dont le PDF est déjà arrivé ne se range plus (« Document à ranger » à chaque appui) ; rien n'est perdu ni affiché faux. F.9 est la seule garde |
| N-F2bis | `sessionType: 'background'` | F.2 bis (N1) | **VERT** | rien. Non grave : l'envoi garde son minuteur ; l'effet d'une session d'arrière-plan sur l'iPhone est DÉDUIT. F.2 bis (N1) est la seule garde |
| N-II11 | `mettreAJour` allongé (≈ 190 caractères), AVEC sa copie figée | II.11 (les deux tailles) | **VERT** | rien. Non grave : une phrase de la zone coupée à 320 de large, dans un état rare. C'est une décision (le texte et sa copie changés ensemble) ; II.11 est la seule garde de la place |
| N-H2bis | `zoneEnfant: { minHeight: 40 }` | H.2 bis | refusé (autre) | **hors de `npm run verifier` seulement** : mesure-devis 4b (4 ✘) ; mesure-apercu II.11 (2 ✘) |
| N-F4 | `envoiCoupe` → `nonRange()` | F.4 | **VERT** | rien. Non grave : la phrase dit « non rangé » au lieu de « envoi coupé » — vrai, moins précis ; le numéro et le devis restent justes |

Ce que ce tableau dit de plus :

1. **Cinq vérifications de 4b n'ont pour autre garde que `mesure-devis` 4b**,
   qui n'est ni dans `npm run verifier` ni sur GitHub : N13, G.8 a, F.7
   (« le premier onglet »), H.6 b, H.2 bis (avec II.11). Neutralisées,
   `npm run verifier` et GitHub restent verts. Notées, pas fermées : chacune
   a sa garde dans les 60 ; c'est la redondance qui manque.
2. **S10 n'a aucune garde dans `npm run verifier`** : seuls les essais SQL le
   voient (le job `essais-sql` de GitHub, et `npm run essais-sql`).
3. **F.10 n'a pas d'autre garde** : sa seule redondance mesurée est le
   cliquet du linter, quand le défaut laisse une variable morte.
4. **Les attributions du plan ne tiennent pas toutes** : pour B1 (le bouton
   revenu après OP029), ni G.8 d ni F.4 ne voient la forme posée — G.8 a et
   mesure-devis, oui ; pour B23 (le jeton copié, l'issue perdue au
   changement de présentation), ni F.6 ni G.8 d — H.6 b, H.3, F.6 bis et
   mesure-devis, oui.

## 6. Ce que le banc dit des vérifications (remarques)

- **B4** : « `compterLesCrochets` sur le corpus » n'existe pas comme
  vérification. Seuls les six cas écrits de F.1 refusent ; F.13 n'a rien vu.
- **B14** : F.5 reste VERT sur les deux formes ; elle ne fait tourner que
  `rangerDepuisLaFiche`, jamais la fiche. N13 bis (`verifier-etats`) est la
  seule garde du bandeau vert dans la fiche.
- **B23** : G.8 d ne peut pas le voir (ses trois gardes vivent dans
  `ApercuDevis.js`, l'issue dans la saisie). La colonne du plan pourrait dire
  « mesure-devis 4b, H.3, F.6 bis ».
- **N21** : refusé par G.8 g seule ; au navigateur, mesure-devis 4b reste
  verte (elle ne mesure pas « Présentation » pendant la chaîne).
- **N23** et **X3** : G.8 b reste verte (elle ne lit qu'`ApercuDevis.js`) ;
  F.3 (et G.6 pour X3) refusent.
- **N28** : `TEXTES_4B` porte six entrées en fragments LITTÉRAUX écrits dans
  le contrôle (la collecte (1), la décision automatique, bloquer,
  `EXCLUSIONS`, `CE_QUI_EST_GARDE`, `ADMIN`). Pour elles, la ligne N28 ne
  peut pas voir une disparition, et la règle de vocabulaire juge la copie du
  contrôle, pas `legal.js`. Refusé ici par les empreintes « mot pour mot » :
  pas un trou. Pour que N28 tienne ce que son commentaire promet, exiger
  `tout.includes(fragment)` pour ces six (non fait, noté).
- **N11** : « PT-13 » n'est défini nulle part dans le dépôt (le cahier de
  2c-3b n'est pas archivé) ; lu comme la reprise d'un `valider` coupé, jouée
  deux fois (garantie 3).
- **Seules gardes (une seule vérification refuse)** : S56, S57a, S57b,
  S57c, S63quater, S63quinquiesB, S64, N1, N3, N4, N5, N7, N9, N13, N17,
  N21, N24, N25, N26, N27a, N27b, N27c, X1b, X2, X4.

## 7. Un incident, corrigé

Au lancement du banc des anciens (04 h 51, heure du conteneur), un
`echo $! > run.pid` placé après un `&` s'est exécuté dans le répertoire
courant par défaut : il a créé `/home/user/opus-project/run.pid`, un fichier
non suivi. Vu à la fin par `git status`, supprimé par son chemin absolu ;
l'agent des nouveaux l'avait vu aussi, sans y toucher. Aucune autre écriture
dans le dépôt, aucune commande git d'écriture. **Un banc écrit ses fichiers
par des chemins ABSOLUS dans sa copie.**

## 8. Ce qui est MESURÉ, LU, DÉDUIT

**MESURÉ** :
- les verdicts des trois tableaux, contrôle par contrôle, code de sortie lu ;
- les témoins (§1) ;
- les mesures au navigateur sur S57b, N17, N21, X2, N12, N12-bis, N12-ter
  (anciens), B1c, B23a, B23b (nouveaux), N-N13, N-F10, N-F10b, N-G8a, N-F7,
  N-H6b, N-II11, N-H2bis (neutralisations), le sabotage relu dans le paquet
  servi ;
- la reproduction des trous dans `/dev/shm/fermer/c` : S63quinquiesA
  (`verifier-devis` code 0, 832 ✔) ; S63ter-a (l'ancien `verifier-stockage`
  code 0) ; N12-bis et N12-ter par `npm run verifier` avec les contrôles de
  `4d2a849` (60 sur 60, code 0, 108,7 s et 113,0 s) ;
- les trois fermetures, rejouées refusées par la vérification nouvelle
  (§4) ;
- dans le dépôt, après les fermetures : `npm run verifier` 60 sur 60,
  code 0 (109,4 s), `TMPDIR` sous `/dev/shm` ; le cliquet du linter 32
  (plafond 32), 0 `no-undef` ; `verifier-devis` 833 ✔ (une de plus),
  `verifier-apercu` 597 ✔ (une de plus), `verifier-stockage` 107 ✔ (une de
  plus) ; `git diff` : trois scripts de contrôle, aucune ligne de `src/`.

**LU** : les causes des trous (§4) ; que l'application n'appelle
`supprimerDevisValide` qu'une fois, depuis la fiche, avec deux clés.

**DÉDUIT** : la neutralisation de S1ter, S2, S15, S17 et S47 (§1) ; l'effet
d'une session d'arrière-plan sur l'iPhone (N-F2bis) ; la stabilité du
générateur face à B20c.

**Pas joué** : `lire-exports` (X1, B30 : il faudrait les quatre exports) ;
la mesure au navigateur sur B1a et B32 ; `mesure-apercu` sur N-F9, N-F2bis
et N-F4 (l'envoi n'est pas atteignable au navigateur, MESURÉ par le
témoin) ; rien sur Supabase ; rien sur l'iPhone. Le banc complet n'a pas été
rejoué après les trois fermetures : seulement leurs sabotages.

## 9. Rappels

- Aucune migration dans ce commit.
- **La pièce de l'éditeur SQL** (`preparer_suppression_compte`, CON-1)
  n'est toujours pas collée : elle doit l'être, et relue par son md5, avant
  que le bouton « Valider et numéroter » serve sur la vraie base.
- **Aucun vrai devis avant la réponse d'un juriste à J-V1.**
