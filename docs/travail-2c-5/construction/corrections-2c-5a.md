# 2c-5a — les corrections après le banc et la relecture (27/12/2026)

Écrit par le correcteur de 2c-5a. Il a lu le banc (`banc-2c-5a.md`) et les
quatre relectures (`relecture-droit-2c-5a.md`, `relecture-base-2c-5a.md`,
`relecture-ecran-2c-5a.md`, `relecture-code-2c-5a.md`), vérifié chaque
constat grave ou moyen avant d'y toucher, corrigé, puis éprouvé chaque
correction en la défaisant dans un clone. Les mineurs ne sont PAS corrigés
(la règle « Accélérer ») : ils sont dans `docs/A-FAIRE.md`, section
« Après l'étape 2c-5a — ce qui reste ».

**La migration de 2c-5a n'est toujours pas appliquée** (seul l'orchestrateur
la fera, avec l'accord du propriétaire). **Et elle ne change pas** :
`supabase/schema.sql` n'a pas bougé d'un octet dans ces corrections. Seuls
l'essai 57 (un cas de plus) et la parité de la démonstration (trois gestes
de plus) changent côté `supabase/`.

## En bref

| constat | source | gravité | ce qui est fait |
|---|---|---|---|
| E-1 / CODE-1 | écran, code | grave / moyen | « Aujourd’hui » après minuit : la fiche se relit quand le jour de Paris change, et un « Accepté » relit le rangement juste avant d'écrire |
| E-2 | écran | moyen | les phrases d'un refus et d'une confirmation défilent avec la page ; le pied fixe ne porte plus que les boutons |
| CODE-2 | code | moyen | quitter la fiche pendant « Enregistrement… » : rien n'est posé sur une autre fiche, la liste est relue, un échec se dit par un bandeau |
| CODE-3 | code | moyen | une case dont le nombre n'est pas connu ne dit ni « (0) » ni « Aucun… » |
| CTL-1 | code | moyen (préexistant) | F.13 de `verifier-devis` ne rougira plus le 02/01/2027 |
| DROIT-A1 | droit | moyen | trois phrases nouvelles pour un « Accepté » noté après la fin de validité |
| les 20 sabotages verts du banc | banc | 11 graves, 9 moyens | chacun a maintenant une vérification qui le refuse (2c-5a.p à 2c-5a.w, l'essai 57 cas 9 g, la parité) |

Base (BASE-R1 à R4) : **aucun constat grave ni moyen** ; quatre mineurs,
dans `docs/A-FAIRE.md`.

## Chaque constat grave ou moyen

### E-1 (grave) et CODE-1 (moyen) — « Aujourd’hui » choisi après minuit

**Vérifié avant d'y toucher** : vrai. Le « jour » de la fiche est celui de
la BASE (`rangement.jour`), lu à l'ouverture. Une fiche ouverte à 23 h 50
et notée à 0 h 05 écrivait « Aujourd’hui » = la veille ; la base l'accepte
(ce n'est pas le futur), et la fiche affichait une date fausse sans un mot.
Les deux relectures décrivent la même cause.

**Corrigé, en deux gardes** (`src/OpusApp.js`) :

1. **La fiche ouverte se relit quand le jour de Paris change** : un effet,
   tant qu'une fiche de devis validé est à l'écran, regarde le jour de
   Paris du téléphone (`jourAParis`) au retour au premier plan (`AppState`)
   et une fois par minute ; s'il a changé, il relit le rangement de la fiche
   (discrètement : la fiche reste affichée).
2. **Un « Accepté » relit le rangement JUSTE AVANT d'écrire**
   (`ecrireLaReponse`) ; si le jour de la base n'est plus celui de la fiche,
   rien n'est écrit, la fiche reprend le rangement relu, et la phrase
   `jourChange` le dit (« Le jour a changé depuis l’ouverture de cette
   fiche… Rien n’a été enregistré. »). Un refus et un retrait ne relisent
   rien : ils ne portent aucune date. Une relecture ratée ne bloque pas
   l'écriture (la base refuse de toute façon le futur, OP035).

Cela règle aussi DROIT-A2 (mineur, la même cause vue par le droit).

**Tenu par** : 2c-5a.m (les appels d'`ecrireLaReponse`, CHANGÉE EN LE
DISANT : `rangementDuDevis` est le premier appel), 2c-5a.n (le VRAI corps
d'`ecrireLaReponse`, pris dans l'arbre et exécuté avec de faux outils : jour
changé, même jour, relecture ratée, refus et retrait sans relecture), 2c-5a.o
(la forme exacte de l'effet du jour).

### E-2 (moyen) — en texte agrandi, les boutons sortent de l'écran

**Vérifié** : vrai, par lecture (le pied fixe portait la phrase d'erreur et
la phrase de confirmation au-dessus des boutons ; en texte agrandi, le pied
grandit et pousse les boutons hors de l'écran).

**Corrigé** (`src/components/ReponseDuDevis.js`) : la phrase d'un refus et
celle d'une confirmation sont posées À LA FIN de la zone qui défile ; la
zone défile jusqu'en bas une fois quand l'une d'elles apparaît
(`versLeBas`, `onContentSizeChange`) ; le pied fixe ne porte plus que les
boutons.

**Tenu par** : 2c-5a.r (trois vérifications E-2 : les phrases dans le
défilé, le pied sans `<Text>`, chaque `setMessage` et `setAttente` précédé
de `versLeBas.current = true`).

### CODE-2 (moyen) — quitter la fiche pendant « Enregistrement… »

**Vérifié** : vrai, par lecture. L'issue de l'écriture était posée sur
l'état de LA fiche à l'écran, quelle qu'elle soit ; ouverte sur un autre
devis entre-temps, celui-ci recevait la réponse du premier, et un échec se
perdait (aucune fiche pour le dire).

> **Précisé le 29/12/2026** (relu dans `git show af2efa4:src/OpusApp.js`) :
> « celui-ci recevait la réponse du premier » est inexact. La fiche ne montre
> une réponse que si elle porte SON identifiant : la fiche voisine perdait
> donc sa ligne et son bouton jusqu'à sa réouverture, et rien de faux ne
> s'affichait. `relecture-code-2c-5a.md` (CODE-2) le dit juste.

**Corrigé** (`src/OpusApp.js`) : chaque ouverture d'une fiche est comptée
(`ouvertureFiche`, posé en tête de `poserFicheDuDevis`) ; `ecrireLaReponse`
ne touche la fiche que si c'est la MÊME ouverture, toujours à l'écran.
Sinon : la case du retour est oubliée pour ce devis, « Mes devis » est relu
s'il a déjà été lu (une référence, `devisLusRef`), et un échec se dit par
le bandeau d'erreur. `chargerDevis` gagne un compteur de lecture : une
lecture plus ancienne qui revient après une plus récente ne l'écrase plus.
Cela règle aussi E-4 (mineur : le retour dans l'ancienne case).

**Tenu par** : 2c-5a.n (fiche quittée par l'écran ou par une autre
ouverture ; coupure ; liste jamais lue) et 2c-5a.o (les formes de
`poserFicheDuDevis`, de l'effet de `devisLusRef`, du compteur de
`chargerDevis`).

### CODE-3 (moyen) — « (0) » et « Aucun brouillon. » pendant la première lecture

**Vérifié** : vrai. Pendant la première lecture de « Mes devis », les
totaux de la base ne sont pas encore là : chaque case disait « (0) » et la
case choisie « Aucun brouillon. » sous une carte.

**Corrigé** : `nomDeLaCase` rend le nom seul quand les totaux sont absents,
`phraseDeLaCase` ne dit rien quand le nombre est inconnu
(`src/lib/reponse-devis.js`), et l'écran passe `null` au lieu de 0
(`src/screens/DevisScreen.js`). La vérification de la coupe par case de
`verifier-devis` (section 29) suit la forme nouvelle, CHANGÉE EN LE DISANT.

**Tenu par** : 2c-5a.p (trois bords CODE-3, avec une garde `sansLever` :
voir l'épreuve, C3b).

### CTL-1 (moyen, préexistant) — F.13 rougira le 02/01/2027

**Vérifié** : vrai. F.13 appelait `motifsDeRemise` sans `jour` : le jugement
de l'attestation de l'émetteur de démonstration (valable jusqu'au
01/01/2027) se faisait au jour RÉEL.

**Corrigé** : F.13 passe `jour: D.jourDuTelephone(maintenant)`, la même
horloge que la composition. **Éprouvé sous `faketime -f '+40d'`** dans un
clone : avec la correction, `verifier-devis` rend 0 ; sans elle, F.13
rougit (code 1).

### DROIT-A1 (moyen) — un « Accepté » tardif affirmé comme un contrat

**Vérifié** : vrai. Changer, retirer ou supprimer un « Accepté » noté après
la fin de validité disait « s’il l’a vraiment accepté, le contrat existe »
tout court, alors que l'acceptation tardive ne forme le contrat que si
l'artisan l'a acceptée à son tour (ce que la phrase `tardif` dit au moment
de noter).

**Corrigé** : trois textes nouveaux (`changerAccepteTardif`,
`retirerAccepteTardif`, `suppressionAccepteTardif`), choisis quand
`accord_tardif === true` (le vrai booléen de la base : une chaîne « oui »
ne compte pas). **La phrase des CGU de 2c-5a, approuvée mot pour mot le
27/12, n'est pas touchée.**

**Ces trois textes, et `jourChange`, sont écrits par le correcteur** :
aucun cahier ne les donne, personne ne les a approuvés. Ils sont à montrer
au propriétaire, puis au juriste (J-C15, `docs/A-FAIRE.md`).

**Tenu par** : 2c-5a.a (les quatre clés nouvelles, écrites en toutes lettres
dans `TEXTES_ECRITS`), 2c-5a.q (les variantes tardives, et « oui » au lieu
de `true` refusé), `verifier-legal` (`CLES_DE_LA_REPONSE` 53 → 57,
`TEXTES_2C5`, deux `PERMISES_2C5` nouvelles et leurs contre-épreuves).

## Les 20 sabotages que rien ne refusait (le banc)

Le banc avait trouvé 20 sabotages verts dans `npm run verifier` (11 graves,
9 moyens au sens du banc) et proposé une fermeture pour chacun. Elles sont
posées, dans la section 2c-5a de `verifier-devis` sauf mention :

- **2c-5a.p** — les bords des fonctions pures : S24a (rien de pré-choisi),
  D16 (le dernier jour valable n'est pas tardif), D17 (« Aujourd’hui » est
  le jour de la base), D21 (la carte d'un accepté dit son accord), D31 (la
  suppression d'un accepté ne dit pas « encore l’accepter »), D34 (la case
  d'une réponse écrite est à relire), D36b (29 comptés, 0 affichés), N-D19
  (`totauxAffiches` suit l'écran), N-D22 (la fiche d'un accepté ne dit pas
  sa fin), CODE-3 ;
- **2c-5a.q** — les variantes tardives (DROIT-A1) ;
- **2c-5a.r** — la colle de l'écran : D29, D30, D33, D35, D39b, D40, D41,
  D42, D43, D44, D45, et E-2 ;
- **2c-5a.s** — D8 et D9 : les contraintes `devis_suite_check` et
  `devis_suite_moyen_check` de `schema.sql` portent EXACTEMENT les réponses
  et les façons que l'écran propose ;
- **2c-5a.t** — F-57 : les six fonctions de la section 57 figées en toutes
  lettres (une décision visible dans le diff pour les changer) ;
- **2c-5a.u** — N-S23 et N-D47 : les trois écritures de `api.js` en toutes
  lettres (la seconde garde de `note_le`) ;
- **2c-5a.v** — N-D32 (la phrase de la suppression, une fois, sous
  `suppressionCorps`) et N-D28 (l'écran de suppression du compte) ;
- **2c-5a.w** — la seconde garde des jours du jumeau, lancée dans un enfant
  aux Antilles et à Kiritimati (`--bords-2c5a`, huit cas) ;
- **l'essai 57, cas 9 g** — les deux contraintes de la réponse en entier
  (oracle refigé par `--figer` : 145 → 147 valeurs jugées, 8 erreurs comme
  avant) ;
- **la parité de la démonstration** — N-S30 : trois gestes de plus dans
  `scripts/generer-cas-validation.mjs` (un devis noté accepté dont le
  fichier quitte le stockage revient « à ranger », sa réponse gardée),
  rejoués par la vraie fonction sur une grappe PostgreSQL 16 privée :
  `cas-validation.json` 112 → 115 cas, et l'oracle de la parité refigé par
  `--figer parite-cas-validation` (cas 112 → 115).

## L'épreuve des corrections

**54 sabotages**, joués dans trois clones sous `/dev/shm` (un `git clone`
du dépôt, les corrections appliquées, `node_modules` en lien), chacun posé,
`verifier-devis` (ou `verifier-legal`) lancé, puis défait :

- **54 refusés sur 54** : la journée de minuit (E1a à E1e : le jour changé
  ignoré, plus de relecture, plus de minuteur, le premier plan mal lu, la
  relecture aussi pour un refus), la sortie pendant l'écriture (C2a à C2g),
  CODE-3 (C3a à C3c), E-2 (E2a à E2c), DROIT-A1 (DA1 à DA4), les fermetures
  du banc (S24a, D16, D17, D21, D29, D30, D33, D34, D35, D36b, D39b, D40 à
  D45, D8, D9, S5, S45), neuf neutralisations d'une vérification en même
  temps que le défaut qu'elle garde (N-D19, N-D22, N-D28, N-D32, N-D47,
  N-S9, N-S23, N-S30, N-S30 bis), et deux textes du correcteur changés
  (VL, VL2, refusés par `verifier-legal`) ;
- **un trou, fermé** : **C3b** (la garde de `nomDeLaCase` retirée) était
  refusé par un PLANTAGE de `verifier-devis` (code 1 sans « ✘ » : la
  fonction levait sur un `totaux` vide), pas par sa vérification. Les trois
  bords CODE-3 de 2c-5a.p passent désormais par `sansLever` ; rejoué dans
  un clone : **refusé par 2c-5a.p**, avec son « ✘ » ;
- **CTL-1**, sous `faketime -f '+40d'` : 0 avec la correction, F.13 rouge
  sans elle.

Les clones (`/dev/shm/corr5a1` à `corr5a4`) et la grappe de la parité
(`/dev/shm/pgcorr57`, arrêtée par `pg_ctl`) sont effacés.

## La vérification d'ensemble

| | relevé |
|---|---|
| `npm run verifier` | 60 sur 60, code 0 (133,9 s) ; relancé avant le commit |
| `verifier-devis` | 925 vérifications vertes ; 2c-5a.a à 2c-5a.w |
| `verifier-legal` | 362 vérifications vertes |
| le linter | 32 alertes (le cliquet), 0 `no-undef` |
| `npm run essais-sql` | après les deux `--figer` : « Les 51 essais rendent ce qu’ils rendaient » |
| `verifier-atelier`, `verifier-juge-sql` | code 0 après le refigeage |
| les quatre exports, `TMPDIR` sous `/dev/shm`, `--clear` | un « Exported » chacun ; `lire-exports` code 0 |
| le poids (`.hbc` iOS publié) | **8 270 116 octets** (8 264 802 avant, +5 314), **57 617 sous l'alarme** de 8 327 733 |
| `mesure-devis`, au navigateur, en démonstration | section 2c-5a : 28 justes ; sections 4b, 2c-4b et 2c-5a : vertes ; sections 2c-3b-4a jouées seules : 35 justes (jouées derrière « Un particulier n’a pas « Mes devis » » sous `SEULEMENT=`, elles rougissent sur leur précondition : ce n'est pas un défaut) |

## Les écarts, dits

- **La fiche d'un devis validé n'est pas touchée** : `FicheDevisValide.js`
  n'a pas changé, ni 4b.19, ni 4b.17. Les corrections vivent dans
  `OpusApp.js`, `ReponseDuDevis.js`, `reponse-devis.js` et `DevisScreen.js`.
- **La page d'un devis validé ne change pas** : aucune version ne monte,
  B.15, les références et les onze empreintes sont identiques (vérifié par
  `npm run verifier`).
- **Deux vérifications existantes CHANGÉES EN LE DISANT** : 2c-5a.m (la liste
  des appels d'`ecrireLaReponse` gagne `rangementDuDevis`, en premier) et la
  coupe par case de la section 29 (`{ total: t ? nombre(choisie) : null, … }`).
- **Deux oracles refigés** : l'essai 57 (cas 9 g) et la parité de la
  démonstration (115 cas). Les diffs ont été relus avant le commit.

## Ce qui n'a PAS été vérifié

- **rien sur l'iPhone** : ni l'effet du jour (l'écouteur `AppState`, le
  minuteur) au passage réel de minuit, ni le bandeau de CODE-2, ni E-2 en
  texte agrandi (les questions 8, 9, 15 et 16 de `questions-iphone-2c-5a.md`
  les demandent) ;
- **l'effet du jour n'est tenu que par sa FORME** (2c-5a.o) : aucun contrôle
  ne le fait tourner ; `ecrireLaReponse`, elle, est exécutée (2c-5a.n) ;
- **le bandeau de CODE-2 n'a jamais été vu à l'écran**, ni au navigateur ;
- **E-2** n'a pas été mesuré en texte agrandi au navigateur ;
- **la migration** : pas appliquée, et pas reconstruite (elle ne change pas :
  `schema.sql` est intact) ;
- **le banc complet** n'a pas été rejoué en entier : seuls les 54 sabotages
  des corrections et des fermetures ;
- **les textes du correcteur** n'ont été lus ni par le propriétaire ni par un
  juriste.

## Passation

- Ordre de livraison inchangé : la migration 2c-5a (par l'orchestrateur,
  avec l'accord du propriétaire, Opus fermé), PUIS le `git pull`.
- À montrer au propriétaire : les quatre textes du correcteur
  (`docs/A-FAIRE.md`, (a)) ; la phrase CGU reste celle qu'il a approuvée.
- Les mineurs et ce qui reste ouvert : `docs/A-FAIRE.md`, « Après l'étape
  2c-5a — ce qui reste ».
- Les questions de l'iPhone, mises à jour : `questions-iphone-2c-5a.md`
  (questions 8, 9, 15 et 16).
