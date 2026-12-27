# 2c-5a — notes du constructeur 4 (textes légaux, graines, contrôles, vérification d'ensemble)

Écrites au fil du travail, le 27/12/2026 (heure de Paris), pour que la
machine puisse être perdue sans rien perdre. La passation finale :
`passation-4.md`.

## Étape 1 — les textes légaux (cahier v2 §6, §7.2)

### `src/data/legal.js`

- `VERSION = '2026-12-27'` (le jour du commit, à Paris), son bloc
  d'historique « LA RÉPONSE DU CLIENT (étape 2c-5a », puis « VERSION
  PRÉCÉDENTE : '2026-12-22' ».
- CGU « Vos devis » : la phrase APPROUVÉE le 27/12, mot pour mot (relue à la
  machine contre la citation de `8-reponses.md`), juste après « page, et le
  garde. » et juste AVANT la phrase du 22/12, qui reste la dernière.
- « Ce que nous collectons » : à la fin de la phrase des devis, avant son
  point, le fragment du cahier §6.1 (« et, si vous la notez, la réponse de
  votre client à un devis validé (accepté, refusé, ou des modifications
  demandées), le jour où vous avez eu son accord et de quelle façon, et la
  date à laquelle Opus a enregistré votre note »).
- « Pourquoi, et sur quelle base » : après la phrase de 2c-4, « Noter la
  réponse de votre client à un devis validé, et garder cette note :
  exécution du contrat. »
- « Ce que nous ne collectons pas » : à la fin, « Opus ne recueille pas la
  signature de votre client : quand vous notez qu’il a accepté un devis,
  c’est votre déclaration. »
- « Combien de temps » : après la phrase du compteur, « Une réponse que vous
  notez suit son devis. » (aucune durée).
- « Les clients que vous enregistrez », branche du CONTRAT (DROIT-17) : « …,
  les devis qu’il prépare, la réponse de ses clients qu’il y note et, … ».
  La branche affichée ne change pas.
- L'écran de suppression du compte (`ConfidentialiteScreen.js`) : sous
  `CE_QUI_EST_GARDE`, `TEXTES_DE_LA_REPONSE.suppressionCompte`, pour un
  artisan seulement (prop `artisan`, passée par `OpusApp` :
  `artisan={canPublish}`).

Chaque phrase a été relue contre le code (le commentaire de chaque section
le dit). Aucune n'a été inventée : ce sont celles du cahier §6.1 et §6.2.

### `scripts/verifier-legal.mjs` — changé EN LE DISANT

- l'inventaire de la base de postes : le début de la branche du contrat ;
- les empreintes de « Combien de temps », « Ce que nous collectons » (TEXTES
  de M2) et de « Ce que nous ne collectons pas », « Pourquoi, et sur quelle
  base » (`EMPREINTES_2C4`) ;
- `PHRASE_DEVIS` (section 2b-6) et sa fin ; `PHRASES_E2` « collecte (2) »
  (section 2c-3b-4b) ;
- `CGU_VOS_DEVIS` (section 2c-3b-4b) ;
- N24 (2c-4) : le bloc de 2c-4 suit désormais « VERSION PRÉCÉDENTE :
  '2026-12-22' » (sa date écrite en dur) ;
- `PHRASES_2C4` : le fragment qui précède la phrase de 2c-4 devient « Opus ne
  garde aucun devis au-delà de votre compte. ».

Une section nouvelle, « Étape 2c-5a » : S64 et N24 (2c-5a) ; la phrase de la
CGU égale à la citation de `8-reponses.md` ; `PHRASES_2C5` (six phrases, une
fois, juste après leur fragment ET juste avant ce qui les suit) ; la phrase
du 22/12 finit toujours la CGU, celle de 2c-5a est l'avant-dernière ; les
colonnes de `devis_suites`, lues dans le schéma, nommées dans la phrase des
devis ; la réponse avant « Aucun écran d’Opus ne les montre » ; l'écran de
suppression ; et la règle de vocabulaire de 2c-5 : `CLES_DE_LA_REPONSE` (53
clés, en toutes lettres), `TEXTES_2C5` (82 + 4 + 6 = 92 textes),
`RACINES_2C5`, `PERMISES_2C5` (12 phrases, toutes MESURÉES comme servant),
44 contre-épreuves refusées, 6 acceptées.

**Écart au cahier, dit** : la règle attrape aussi « il/client (l’)a accepté »
et « le contrat existe » (dits comme un fait), et une durée « plusieurs » /
« quelques » dans tout texte de 2c-5. C'est ce qui fait servir trois phrases
permises que le cahier croyait n'être attrapées par aucune règle (« S’il l’a
vraiment accepté, le contrat existe », « conserver plusieurs années ») ;
« Annuler » sert, puisque le bouton entre dans `TEXTES_2C5`. « Le jour où
vous avez eu son accord » n'est attrapé par rien : il n'est pas dans
`PERMISES_2C5`. « Refusé » dit d'un silence (C. civ. 1120) n'est tenu par
aucune expression : à la relecture humaine.

### Le banc (clone `/dev/shm/c4`, effacé ensuite)

19 sabotages, les 19 refusés par la vérification visée (deux d'abord mal
posés — le texte remplacé était dans un COMMENTAIRE de `legal.js` — puis
reposés sur la ligne du texte, et refusés) :

| | sabotage | refusé par |
|---|---|---|
| L1 | un mot de la phrase 2c-5a changé dans `legal.js` | `CGU_VOS_DEVIS`, `PHRASES_2C5`, l'avant-dernière |
| L2 | la phrase 2c-5a mise après celle du 22/12 | `CGU_VOS_DEVIS`, `PHRASES_2C4`, la phrase du 22/12 finit |
| L3 | la citation de `8-reponses.md` changée | la phrase égale à la citation |
| L4 | « et de quelle façon » retiré | empreinte, `PHRASE_DEVIS`, `PHRASES_E2`, les colonnes de `devis_suites` |
| L5 | une colonne de plus dans `devis_suites` | les colonnes de `devis_suites` |
| L6 | la phrase de « Pourquoi » retirée | `PHRASES_2C5`, empreinte |
| L7 | la phrase de « Combien de temps » déplacée | `PHRASES_2C5`, empreinte |
| L8 | la branche du contrat remise comme avant | `PHRASES_2C5`, l'inventaire |
| L9 | `suppressionCompte` pour tout le monde | l'écran de suppression |
| L10 | `OpusApp` ne passe pas `artisan` | l'écran de suppression |
| L11 | « horodatée » dans un texte ET sa copie de `verifier-devis` | la règle de 2c-5 (et `verifier-devis` 2c-5a.a bis) |
| L12 | une clé nouvelle dans `TEXTES_DE_LA_REPONSE` | `CLES_DE_LA_REPONSE` |
| L13 | `bandeSurIphone` : « rangez ces devis » | la règle de 2c-5 |
| L14 | une phrase permise fantôme | la règle (« chaque phrase permise sert ») |
| L15 | `VERSION` ramenée au 22/12 | S64 (2c-5a), N24 (2c-5a) |
| L16 | le bloc d'historique sans « LA DURÉE » | N24 (2c-5a) |
| L17 | « votre client a accepté » (texte et copie) | la règle de 2c-5 |
| L18 | la racine « a accepté » désactivée | la règle (une phrase permise ne sert plus), les contre-épreuves |
| L19 | la phrase 2c-5a déplacée avant « Vous pouvez le supprimer » | `CGU_VOS_DEVIS`, `PHRASES_2C5`, l'avant-dernière |

Pas joué : les neutralisations (une vérification retirée avec le défaut
qu'elle garde).

## Étape 2 — les graines de la démonstration (§5.8) et les contrôles restants (§7.4, §7.6)

### Les graines (`src/data/devis-demo.js`, `fabriquerDevisValidesDemo`)

37 graines validées au lieu de 2, toutes aux dates CALCULÉES depuis
`maintenant` (aucune date écrite dans la fonction : e bis le refuse) :

| graine | validée il y a | validité | document | réponse | case | numéro |
|---|---|---|---|---|---|---|
| ballon d'eau chaude (V, inchangée) | 6 j | 30 j | rangé | — | En attente | DEV-<an>-0001 |
| enduit de façade (R, inchangée) | 2 h | 30 j | pas rangé | — | bande | DEV-<an>-0002 |
| gouttière (`finProche`) | 1 h 30 | 2 j | rangé | — | En attente (fin dans 2 j) | DEV-<an>-0003 |
| robinet (`duJour`) | 1 h | 30 j | rangé | — | En attente (rangé du jour) | DEV-<an>-0004 |
| carrelage (`accepte`) | 367 j | 365 j | rangé | accepté, accord il y a 3 j, par écrit, pas tardif | Acceptés | DEV-<an-1>-0033 |
| escalier (`aModifier`) | 380 j | 30 j | rangé | à modifier | À modifier | -0032 |
| garage (`refuse`) | 390 j | 30 j | rangé | refusé | Refusés | -0031 |
| mur de clôture (`sansSuite`) | 410 j | 30 j | rangé | — | Sans suite | -0030 |
| porte de cave (`aRangerFini`) | 420 j | 15 j | pas rangé | — | bande | -0029 |
| 28 acceptés (`DEVIS_DEMO_ACCEPTES`) | 430 à 457 j | 30 j | rangé | accepté, accord 1 à 9 j après | Acceptés (29 : COUPÉE) | -0001 à -0028 |

ÉCART AU CAHIER, dit : le cahier ne fixe ni les numéros ni les années. Les
graines qui demandent une date ancienne sont validées L'AN DERNIER (plus de
366 jours : toujours avant le 1er janvier de l'année en cours) pour ne
déplacer AUCUN numéro de l'année en cours (DEV-<an>-0001 et 0002 restent
ceux de 4a) ; les deux graines « du jour » sont validées APRÈS la graine
« à ranger » (0003, 0004) — la validation suivante de la démonstration prend
donc **DEV-<an>-0005** (et non plus 0003) : `mesure-devis` (4b, et le
brouillon de la séance) et `verifier-devis` e changés EN LE DISANT. Les
réponses des graines sont posées par la base de démonstration avec les
gardes du déclencheur (rangé, bornes de l'accord, note après la
validation) : une graine impossible ARRÊTE le chargement (e le dit en
« ✘ »).

### Un défaut trouvé par la case coupée, corrigé

`compteDesDevis` comptait les CARTES reçues : avec « Acceptés » coupée (28
de 29), « Mes devis » disait « 36 validés » quand la base en comptait 37.
Il prend désormais les nombres de la base (`totaux`, ceux des cases) quand
l'écran les a (`DevisScreen` : `compteDesDevis(devis, totaux)`). Une case
« Brouillons » de plus de 28 brouillons avait le même défaut.

### Les contrôles

- `verifier-devis` : e (41 cartes dans l'ordre des sept cases, les totaux,
  les numéros des deux années, la case coupée, l'accord pas tardif, le rang
  5), e bis (37 graines, dates relatives, réponses sur des graines rangées),
  D.4 (l'ordre des CASES ; `trierCommeLaBase` jugé sur les seuls
  brouillons, son seul usage), F.13 (les graines sautées par identifiant),
  B.2 ter (le compte avec les totaux), l'écran (`compteDesDevis(devis,
  totaux)`) — tous EN LE DISANT.
- `mesure-devis` : 4a (cinq cartes validées sur les deux vues, la bande à
  deux, « En attente » à trois dans l'ordre de leur fin, « 37 validés, dont
  2 documents à ranger », puis 36 après la suppression), 4b (DEV-…-0005),
  2c-5a (la case COUPÉE : « Acceptés (29) », la 28e carte au bout, jamais
  la 29e, la phrase ; la case vide obtenue en RETIRANT la réponse de la
  graine refusée — la confirmation dit « Sans suite : sa validité est
  finie » —, puis notée refusée de nouveau ; le retour dans « Acceptés
  (30) »).
- `verifier-etats` : OP035 (les quatre phrases en toutes lettres, levées par
  la base, refus définitifs, `messageClair` les rend telles quelles).
- `verifier-imports` : `reponse-devis.js` n'importe que `formats.js` et
  `erreurs.js` (et `node` l'ouvre) ; `ReponseDuDevis.js` ne charge que huit
  modules, écrits dans le contrôle.
- `verifier-demo` : les graines visent le carnet de démonstration, sans
  téléphone, e-mail ni nom à elles.
- `verifier-cibles` : une case de la grille fait 44 points par sa boîte ;
  la barre de retour et « Hier » fermé du mode aussi ; ses choix sont des
  `Option`.
- `lire-exports` : « Qu’a répondu votre client ? » cherché en UTF-16 dans le
  `.hbc` iOS publié ; deux marques de plus de `devis-demo.js` (l'identifiant
  de la graine « à ranger » finie, une désignation d'un des 28 acceptés),
  absentes des `.hbc` publiés. Une première marque, prise dans un gabarit
  `${…}`, n'était pas une chaîne pour la lecture des marques (MESURÉ : le
  contrôle a rougi) ; remplacée.

### Le banc (clone `/dev/shm/c4g`)

18 sabotages, 18 refusés :

| | sabotage | refusé par |
|---|---|---|
| G1 | l'accepté avec 360 jours de validité (accord tardif) | e |
| G2 | 27 acceptés de plus (la case n'est plus coupée) | e, e bis |
| G3 | une date écrite dans la fonction | e bis |
| G4 | une réponse sur une graine pas rangée | e (« la base se crée » — d'abord un ARRÊT du contrôle, corrigé : la création est attrapée) |
| G5 | `compteDesDevis` qui ignore les totaux | B.2 ter |
| G6 | l'écran qui n'envoie pas les totaux | la vérification de l'écran (« le compte… ») |
| G7 | la fin proche validée avant R (les numéros glissent) | e |
| G8 | « Acceptés » dans l'ordre croissant | e, et la parité |
| G9 | F.13 qui saute par deux noms | F.13 |
| G10 | un accord avant le jour du devis | e (même correction que G4) |
| E1 | une phrase d'OP035 changée | verifier-etats |
| E2 | OP035 pas définitif | verifier-etats |
| I1 | `expo-haptics` dans le mode | verifier-imports |
| I2 | `reponse-devis.js` qui importe `devis.js` | verifier-imports |
| D1 | une graine avec un téléphone | verifier-demo (deux vérifications) |
| C1 | une case de 40 points | verifier-cibles |
| C2 | `hitSlop` dans le mode | verifier-cibles (deux vérifications) |
| L1 | une marque recopiée dans un fichier publié | lire-exports (la marque hors de son fichier) |

(L2, « le titre retiré de la liste de lire-exports », ne s'éprouve que sur de
vrais paquets : vu par la vérification d'ensemble, qui compte les textes.)

### Au navigateur (démonstration, Chromium, serveur `--port 8197`)

`SEULEMENT='^2c-3b-4|^2c-5a'` : **101 justes, 0 en échec** (4a, 4b, 2c-5a).
Un premier passage sans les sections 4b avait rougi sur 2c-5a : la
suppression de 4a retire DEV-…-0001, et seule la page rechargée de 4b le
rend — un artefact du choix des sections, pas du code.
