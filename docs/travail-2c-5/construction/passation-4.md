# 2c-5a — passation du constructeur 4 (textes légaux, graines, contrôles restants, vérification d'ensemble)

Écrite le 27/12/2026 (heure de Paris). Les notes du travail, au fil :
`notes-c4.md` ; les questions de l'essai sur l'iPhone :
`questions-iphone-2c-5a.md`.

**La migration de 2c-5a n'est PAS appliquée** : c'est à l'orchestrateur, et
elle passe AVANT tout `git pull` du propriétaire. Aucune écriture sur la
vraie base n'a été faite par ce constructeur.

## Les commits

| commit | ce qu'il porte |
|---|---|
| `6394c49` | les textes légaux (§6) et `verifier-legal` (la phrase, la règle de vocabulaire de 2c-5, la phrase de 2c-4 toujours la dernière) |
| `09a63c0` | les graines de la démonstration (§5.8), le défaut du compte corrigé, les contrôles restants (§7.4, §7.6, §7.7), les questions de l'iPhone |
| (celui-ci) | cette passation, la question 4 de l'iPhone retouchée (la validité n'est pas toujours de 30 jours) |

Chaque titre commence par « NE PAS FAIRE git pull AVANT LA MIGRATION
2c-5a — ».

## Ce qui est fait

### 1. Les textes légaux (`src/data/legal.js`, cahier §6)

- `VERSION = '2026-12-27'` (le jour du commit, à Paris ; l'ancienne était
  '2026-12-22'), avec son bloc d'historique.
- La CGU « Vos devis » : la phrase APPROUVÉE le 27/12, mot pour mot (relue à
  la machine contre la citation de `8-reponses.md`), juste AVANT la phrase du
  22/12 (« Avec « Envoyer à votre client »… »), qui reste la dernière.
- Les autres phrases de §6.1, chacune relue contre le code : « Ce que nous
  collectons » (la réponse, le jour de l'accord, la façon, la date de la
  note — les quatre colonnes de `devis_suites`) ; « Pourquoi, et sur quelle
  base » (exécution du contrat) ; « Ce que nous ne collectons pas » (Opus ne
  recueille pas la signature) ; « Combien de temps » (« Une réponse que vous
  notez suit son devis. », aucune durée) ; la branche du CONTRAT de « Les
  clients que vous enregistrez » ; et, sur l'écran de suppression du compte
  d'un artisan, `TEXTES_DE_LA_REPONSE.suppressionCompte`.
- `verifier-legal` : une section « Étape 2c-5a » (S64, N24, la phrase égale
  à la citation, six phrases à leur place, la phrase du 22/12 dernière et
  celle de 2c-5a avant-dernière, les colonnes de `devis_suites` nommées,
  l'écran de suppression), et **la règle de vocabulaire de 2c-5** :
  `CLES_DE_LA_REPONSE` (53 clés en toutes lettres), `TEXTES_2C5` (92 textes),
  `RACINES_2C5`, `PERMISES_2C5` — **12 phrases permises, écrites en toutes
  lettres, et chacune MESURÉE comme servant** (une phrase permise qu'aucune
  racine n'attrape fait rougir : aucune « fantôme ») —, 44 contre-épreuves
  refusées, 6 acceptées. Les empreintes plus anciennes qui changent avec ces
  textes : changées EN LE DISANT (liste dans `notes-c4.md`).

### 2. Les graines de la démonstration (`src/data/devis-demo.js`, cahier §5.8)

37 devis validés au lieu de 2, aux dates CALCULÉES depuis aujourd'hui
(aucune date écrite : `verifier-devis` e bis le refuse) :

- inchangées : V (6 jours, rangé, En attente, DEV-<an>-0001) et R (2 heures,
  pas rangé, la bande, DEV-<an>-0002) ;
- validées aujourd'hui, APRÈS R : la gouttière (validité 2 jours :
  En attente, fin proche, DEV-<an>-0003) et le robinet (rangé du jour,
  DEV-<an>-0004) ;
- validées L'AN DERNIER (plus de 366 jours) : un noté **accepté** (accord il
  y a trois jours, par écrit, PAS tardif), un **à modifier**, un
  **refusé**, un **sans suite**, un **« à ranger » à la validité finie**
  (la bande en porte donc DEUX), et **28 acceptés** de plus : « Acceptés »
  compte **29** et en montre 28, la case est **COUPÉE** (« 1 devis de cette
  case n’est pas affiché : le plus ancien. »).
- Les réponses des graines passent les gardes du déclencheur (rangé, bornes
  de l'accord, note après la validation) ; une graine impossible ARRÊTE le
  chargement de la démonstration (et `verifier-devis` e le dit en « ✘ »).
- Les graines visent le carnet de démonstration, sans téléphone, e-mail ni
  nom à elles (`verifier-demo`).

### 3. Un défaut que la case coupée a montré, corrigé

`compteDesDevis` comptait les CARTES reçues : avec « Acceptés » coupée,
« Mes devis » disait « 36 validés » quand la base en comptait 37. Il prend
désormais les nombres de la base (`totaux`) quand l'écran les a
(`DevisScreen.js` : `compteDesDevis(devis, totaux)`). Une case
« Brouillons » de plus de 28 brouillons avait le même défaut, sur la vraie
base comme en démonstration.

### 4. Les contrôles restants (§7.3, §7.4, §7.6, §7.7)

- `verifier-devis`, changés EN LE DISANT : e et e bis (les graines), D.4
  (l'ordre des CASES ; `trierCommeLaBase` jugé sur les seuls brouillons, son
  seul usage), F.13 (les graines sautées par identifiant), B.2 ter (le
  compte avec les totaux), la vérification de l'écran du compte.
- `verifier-etats` : OP035 (les quatre phrases en toutes lettres, présentes
  dans `schema.sql`, refus définitifs, rendues telles quelles par
  `messageClair` ; une coupure n'est pas définitive).
- `verifier-imports` : `reponse-devis.js` n'importe que `erreurs.js` et
  `formats.js` (et `node` l'ouvre) ; `ReponseDuDevis.js` ne charge que huit
  modules, écrits dans le contrôle.
- `verifier-demo` : les graines (ci-dessus).
- `verifier-cibles` : une case de la grille fait 44 points par sa boîte, sans
  `hitSlop` ; la barre de retour et « Hier » fermé du mode aussi ; ses choix
  sont des `Option`.
- `lire-exports` : « Qu’a répondu votre client ? » cherché en UTF-16 dans le
  `.hbc` iOS publié (les « 7 textes » au lieu de 6) ; deux marques de plus
  de `devis-demo.js` (l'identifiant de la graine « à ranger » finie, une
  désignation des 28 acceptés), absentes des paquets publiés.
- `mesure-devis` (au navigateur, hors `npm run verifier`), changé EN LE
  DISANT : 4a (cinq cartes validées, la bande à deux, « En attente » à trois
  dans l'ordre de leur fin, « 37 validés, dont 2 documents à ranger », puis
  36 après la suppression), 4b (DEV-…-0005), 2c-5a (la case COUPÉE : la 28e
  carte au bout du défilement, jamais la 29e, et la phrase ; la case VIDE
  obtenue en RETIRANT la réponse de la graine refusée, puis notée refusée de
  nouveau ; le retour dans « Acceptés (30) »). Aucune section n'est ajoutée :
  celle du vert reste la dernière avant M2 (vérification s.).

### 5. Les questions de l'essai sur l'iPhone

`questions-iphone-2c-5a.md` : quatorze questions en français simple, sur un
brouillon d'ESSAI créé exprès ; les rappels (la migration d'abord ;
DEV-2026-0003 pris pour toujours, ou DEV-2027-0001 à partir du 1er
janvier ; l'attestation décennale du propriétaire valable au 01/01/2027,
plus au 26/01/2027, et peut-être plus dès le 02/01/2027 ; le rangement sur
l'iPhone avant la note).

## Écarts au cahier

1. **La règle de vocabulaire attrape un peu plus que le cahier** (« il/client
   (l’)a accepté » et « le contrat existe » dits comme un fait, et une durée
   « plusieurs » / « quelques » dans tout texte de 2c-5) : c'est ce qui fait
   servir trois phrases permises que le cahier croyait n'être attrapées par
   rien. « Refusé » dit d'un silence (C. civ. 1120) n'est tenu par aucune
   expression : à la relecture humaine.
2. **Les numéros des graines** : le cahier ne les fixe pas. Pour ne déplacer
   aucun numéro de l'année en cours (0001 et 0002 restent ceux de 4a), les
   graines anciennes sont validées l'an dernier, et les deux du jour après
   R : **la validation suivante de la démonstration prend DEV-<an>-0005**
   (et non plus 0003).
3. **La case vide de `mesure-devis`** : toutes les cases ont désormais une
   graine ; la case vide s'obtient en retirant la réponse de la graine
   refusée (elle part dans « Sans suite », sa validité étant finie), puis en
   la notant refusée de nouveau.
4. **La marque de `lire-exports`** : une première marque, prise dans un
   gabarit `${…}`, n'était pas une CHAÎNE pour la lecture des marques
   (MESURÉ : le contrôle a rougi) ; remplacée par « Joint silicone de la
   douche ».

## Ce qui est VÉRIFIÉ

Sur `09a63c0` (le dernier commit de code ; ce commit-ci ne touche que la
documentation) :

- `npm run verifier` : **60 sur 60, code 0** (135,6 s) ;
- le linter : **32 alertes** (le cliquet), **aucune `no-undef`** ;
- les quatre exports comme le job GitHub (iOS `--clear`, Android, web avec
  `--source-maps`, iOS `--dev`) : un « Exported » et aucune « Import stack »
  chacun ; `node scripts/lire-exports.mjs` : **code 0**, 68 ✔, « les 7
  textes … y sont, en UTF-16 », les deux marques nouvelles absentes des
  paquets publiés ;
- **le poids** du `.hbc` iOS publié (`TMPDIR` sous `/dev/shm`, `--clear`, le
  vrai `node_modules`, sortie hors du dépôt) : **8 264 802 octets**,
  **62 931 sous l'alarme de 8 327 733** (le constructeur 3 : 8 262 489) ;
- `npm run essais-sql -- --comme-github` : **« Les 51 essais rendent ce
  qu’ils rendaient »**, code 0 (`supabase/` n'a pas changé depuis le
  constructeur 2) ;
- `mesure-devis`, **passage COMPLET**, au navigateur, en démonstration :
  **1 367 justes, 0 en échec**, code 0 (environ 50 minutes, de 19 h 13 à
  20 h 03, serveur `npx expo start --web -c` neuf, paquet servi relu avant :
  il portait les graines). Dans la section 2c-5a, la bande portait TROIS
  cartes (les deux graines « à ranger » et le devis validé par 4b) : à
  320 × 568, le haut de la grille tombe à 717 points, sous la barre
  d'onglets (499) ; à 393 × 852, à 639 points, au-dessus d'elle (783) —
  l'écart 3, DIT par la mesure ;
- les deux bancs (clones `/dev/shm`, effacés) : étape 1, 19 sabotages, 19
  refusés ; étape 2, 18 sabotages, 18 refusés (tableaux dans `notes-c4.md`).

## Ce qui n'est PAS vérifié

- **rien sur l'iPhone** (les questions sont prêtes) ; **rien sur la vraie
  base** (la migration n'est pas appliquée) ;
- **les neutralisations** (une vérification retirée avec le défaut qu'elle
  garde), pour les vérifications nouvelles des deux étapes ;
- le sabotage L2 (un texte retiré de la liste UTF-16 de `lire-exports`) n'a
  pas été joué sur de vrais paquets : seulement constaté que le texte nouveau
  y est compté (« 7 textes ») ;
- WebKit, VoiceOver, le défilement natif d'iOS jusqu'à la 28e carte d'une
  case coupée ;
- GitHub : pas relevé au moment d'écrire (les commits sont poussés).

## À trancher en relecture

1. **La bande à plusieurs cartes** (l'écart 3 du constructeur 3) : avec les
   graines, la bande de la DÉMONSTRATION porte toujours deux cartes (trois
   dans le passage complet, après 4b) ; à 320 × 568, elle pousse la grille
   sous la barre d'onglets (717 points contre 499, MESURÉ).
   `mesure-devis` le DIT, ne le refuse pas. Une bande repliée au-delà d'une
   carte ?
2. **« Ma base de postes » au pied de « Mes devis »** (l'écart 1 du
   constructeur 3).
3. **Les sept textes écrits par le constructeur 3**, à montrer au
   propriétaire : `confirmerTardif` (« Le noter accepté »),
   `confirmerChangement` (« Le noter autrement »), `confirmerRetrait`
   (« Retirer la réponse »), `nonLue` (« La réponse notée de ce devis n’a
   pas pu être lue. »), `cibleCachee` (« Le devis que vous venez de quitter
   est dans cette case, parmi ceux qui ne sont pas affichés. »), `nonClasse`
   et `nonClasses` (« 1 devis n’a pas pu être classé dans une case : le
   voici. » / « % devis n’ont pas pu être classés dans une case : les
   voici. »).

Ce constructeur n'a écrit AUCUN texte affiché nouveau : les phrases de
`legal.js` sont celles du cahier §6.1 et §6.2 ; les objets des graines
(« Joint silicone de la douche »…) sont des données inventées de la
démonstration, qui ne partent jamais dans le paquet publié.

## Pour l'orchestrateur

1. Appliquer la migration de 2c-5a (sa forme gardée, construite depuis
   `schema.sql`), Opus fermé ; relever avant et après par la FORME.
2. Puis seulement, le `git pull` du propriétaire, `npx expo start -c` ;
   aucune reconstruction d'Opus Dev.
3. Puis l'essai sur l'iPhone : `questions-iphone-2c-5a.md`.
