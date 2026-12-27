# 2c-5a — relecture unique, angle CODE et CONTRÔLES

Relu : `git diff 9f5122d..HEAD` (HEAD = `af2efa4`, dix commits « NE PAS FAIRE
git pull AVANT LA MIGRATION 2c-5a »), les passations 1 à 4, les notes du
constructeur 4, et le cahier v2 §7. Le dépôt n'a pas été modifié (ce fichier
n'est pas commité). Toutes les épreuves ont tourné dans des `git clone` sous
`/dev/shm` (`relecture-code` à `af2efa4`, `relecture-code-avant` à
`9f5122d`), avec un lien vers `node_modules`, effacés à la fin. Aucune
écriture sur la vraie base ; aucune lecture n'y a été nécessaire.

Outil ajouté AU CONTENEUR (pas au dépôt) : `libfaketime` 0.9.10, absent au
départ (`apt-get update && apt-get install -y faketime`). Il traverse
`runuser` : `faketime -f '+40d' runuser -u postgres -- date -u` rend le
5 février 2027 (MESURÉ) ; la grappe PostgreSQL des essais voit donc la date
décalée.

Notation : LU `fichier:ligne` (lu dans le code, à `af2efa4`) ; MESURÉ
(commande et résultat). Gravité : grave = perte de données, affichage faux,
sécurité, ou Opus qui ne démarre plus ; moyen ; mineur.

## En bref

- **Aucun constat grave** au sens de la règle. Un constat est à la limite
  (CODE-3 : un affichage faux TRANSITOIRE, pendant la première lecture de
  « Mes devis ») : je le classe moyen, avec la raison ; l'orchestrateur peut
  le relever.
- **Quatre moyens** : CODE-1 (« Aujourd’hui » après minuit enregistre la
  veille), CODE-2 (quitter la fiche pendant « Enregistrement… », dont une
  fiche VOISINE qui perd sa ligne et son bouton), CODE-3 (les cases à « (0) »
  et « Aucun brouillon. » sous une carte pendant la première lecture), CTL-1
  (F.13 de `verifier-devis` rougira à partir du 02/01/2027 — PRÉ-EXISTANT,
  correction mesurée).
- **Mineurs** : neuf (CODE-4 à CODE-8, CTL-2 à CTL-5).
- **Écartés après contradiction** : neuf pistes (démarrage, poids, le « + »
  du fuseau dans `note_le`, écriture tardive, promesses, double appui, dates
  rangées dans les fichiers commités, `VERSION`, deux rouges de bruit).

## Ce qui a été mesuré

| mesure | résultat |
|---|---|
| `npm run verifier`, clone à `af2efa4` | « ✔ Les 60 contrôles passent, en 148.7 s », code 0 |
| `faketime -f '+1d' npm run verifier` | 60 sur 60, code 0 |
| `faketime -f '+40d' npm run verifier` | ✘ 2 sur 60 : `verifier-adresse` « N'A PAS PU SE LANCER » (le réseau : 0 suggestion ; vert à +1 j, puis rejoué), et **`verifier-devis` F.13** (CTL-1) |
| F.13 seule, jour par jour | verte à +1, +2, +3, +5 j ; **rouge à +6 j** (samedi 02/01/2027, 21 h 35 à Paris), +7, +8 … +40 j |
| la même chose sur `9f5122d` (avant 2c-5a), +40 j | F.13 rouge, code 1 : **pré-existant** |
| `faketime -f '+40d' npm run essais-sql` | « ✔ Les 51 essais rendent ce qu’ils rendaient », code 0 (parité 112 cas) |
| `faketime -f '+1d' npm run essais-sql` | idem, code 0 |
| dates absolues dans les oracles de 2c-5a | aucune (`essais-attendus/essais-section-57.txt`, `cas-validation.json`, cherché par motif) |
| poids : `TMPDIR=/dev/shm/rc-tmp npx expo export --platform ios --clear` dans le clone | `.hbc` 8 265 367 octets, 1 « Exported », 0 « Import stack » ; **62 366 sous l'alarme** de 8 327 733 (le constructeur 4 : 8 264 802, 62 931 ; le lien `node_modules` du clone déplace la taille d'environ un kilo-octet, CLAUDE.md, TECHNIQUE-1) |
| marques du paquet publié | « Qu’a répondu votre client ? » présente (UTF-16) ; les graines de la démonstration et `zoneDe` / `rangementDe` / `microsDeLaNote` absentes |
| linter sur les fichiers changés | 2 erreurs, 2 avertissements, tous antérieurs (`chargerDemandesRecues` lu avant sa déclaration) ; aucun `no-undef` |
| sabotage S1 (CTL-2), clone | `npm run verifier` : 60 sur 60, code 0 |
| correctif de F.13 essayé dans le clone (CTL-1) | `faketime -f '+40d' node scripts/verifier-devis.mjs` : code 0 ; sans lui, code 1 (F.13 ✘) |

Non rejoué par moi : `mesure-devis` au navigateur (le constructeur 4 l'a
joué complet : 1 367 justes) ; l'export Android ; GitHub.

## Constats

### CODE-1 — « Aujourd’hui », choisi après minuit, enregistre la VEILLE (moyen)

**Constat.** Le jour de « Aujourd’hui » est le jour de la base au moment où
la fiche a LU son rangement, pas le jour de l'écriture. Une fiche (ou le
mode) ouverte de part et d'autre de minuit à Paris note l'accord au jour
d'avant, sans qu'aucune date ne s'affiche.

**Preuve (LU).**
- `src/lib/reponse-devis.js:503-509` : `jourDeLAccord` rend `b.maximum`
  pour `'aujourdhui'` ; `:486-489` : `maximum = r.jour`, le jour rendu par
  `rangement_du_devis` à la dernière lecture.
- `src/lib/reponse-devis.js:117` : le bouton dit « Aujourd’hui », sans date.
- `src/screens/FicheDevisValide.js:635-639` : `ouvrirLaReponse` ne relit
  rien ; `:220-227` : le seul écouteur `AppState` sert le volet d'envoi
  (`arriere_plan`), aucune relecture au retour au premier plan.
- `supabase/schema.sql:20702, 20725-20732` : le déclencheur refuse « avant
  le devis » et « futur », jamais « hier » : la veille passe.

**Conséquence.** Si la fin de validité tombait la veille, un accord donné
« aujourd’hui » (donc tardif) est noté dans les temps : `accord_tardif`
faux, et la ligne de la fiche dit un autre jour que celui de l'accord.

**Contradiction.** C'est rare : il faut que la fiche reste ouverte au
passage de minuit (téléphone en veille sur la fiche) — chaque ouverture de la
fiche relit le rangement (`OpusApp.js:4839-4840`), et chaque écriture aussi.
Le calendrier a le même maximum (la veille), donc l'artisan ne peut même pas
choisir le bon jour. L'artisan voit la date après coup (« Vous l’avez noté
accepté le … ») et peut changer la réponse. Mais rien ne l'avertit, et c'est
une date qui s'imprime dans une réponse notée.

**Verdict : moyen.** Correction proposée : à l'ouverture du mode, relire le
rangement (ou comparer `jourAParis()` à `r.jour` et relire s'ils diffèrent)
avant de permettre « Enregistrer ».

### CODE-2 — Quitter la fiche pendant « Enregistrement… » (moyen)

**Constat.** Pendant l'écriture, le « ‹ Devis » du mode est désactivé
(`src/components/ReponseDuDevis.js:291`), mais la barre de retour
d'`OpusApp` reste active et appelle `revenirDuDevis()` sans garde
(`src/OpusApp.js:5322-5324`), avec un commentaire devenu faux depuis 2c-5a :
« aucune garde : rien ne s'y écrit ». (La barre du bas aussi reste là.)
L'écriture continue sans écran. Trois effets :

1. **un échec n'est dit nulle part** : le mode est démonté, sa phrase et son
   « Réessayer » avec lui (`ReponseDuDevis.js:208-215`) ;
2. **la case du retour est celle d'AVANT l'écriture** :
   `poserLaCaseDuRetour` lit `reponseFicheRef` (`OpusApp.js:4677-4686`),
   pas encore marqué `zone_a_relire` ; `revenirDuDevis` lance une lecture de
   la liste (`:4699`) qui peut partir avant la fin de l'écriture ; le succès
   en lance une seconde (`:4824`) ; `chargerDevis` n'a aucun compteur de
   génération (`:4406-4440`, pré-existant) : si la première revient après la
   seconde, la carte garde sa mention et sa case d'avant, jusqu'à la
   prochaine lecture ;
3. **une fiche VOISINE perd sa réponse** : si l'artisan ouvre la fiche d'un
   AUTRE devis avant la fin de l'écriture, le succès incrémente
   `generationReponse` (`:4821`, ce qui jette la relecture de la nouvelle
   fiche), puis relit le rangement de l'ANCIEN devis (`:4825`) ;
   `lireLeRangementDeLaFiche` pose alors `reponseFiche = { id: ancien, … }`
   sans regarder quelle fiche est ouverte (`:4779-4785`). La fiche ouverte
   reçoit `reponseDuClient = null` (`:5934`) : plus de ligne de réponse,
   plus de bouton « Noter / Changer » (`ReponseDuDevis.js:110-117`), plus de
   phrase Q4 dans la confirmation de suppression — un état « en lecture »
   qui ne finit jamais, jusqu'à la réouverture. Même chose sur
   `entreTemps` / `existeDeja` (`:4826-4828`).

**Contradiction.** Il faut toucher la barre de l'application pendant au plus
8 s (`DELAI_ECRITURE`, `src/lib/file-ecriture.js:216`), puis, pour l'effet 3,
ouvrir une autre fiche dans la même fenêtre. Rien n'est perdu en base, la
fiche voisine se répare en la rouvrant, et la case du retour se corrige à la
prochaine lecture. Mais un réseau de chantier lent est exactement le cas où
l'artisan s'impatiente et touche « retour ».

**Verdict : moyen.** Correction proposée : n'appliquer une lecture du
rangement que si la fiche ouverte est encore ce devis (une référence de
`devisValideOuvert`), et ne pas incrémenter la génération dans
`ecrireLaReponse` quand l'écran a changé ; ou fermer la sortie pendant
l'écriture, comme la saisie ; et corriger le commentaire de `:5322-5323`.

### CODE-3 — « (0) » sur chaque case et « Aucun brouillon. » sous une carte, pendant la première lecture (moyen, à la limite du grave)

**Constat.** Tant que « Mes devis » n'a jamais été lu, `totaux` vaut `null`
(`src/OpusApp.js:5902`), donc chaque case vaut 0 (`DevisScreen.js:228-229`,
`:373`). L'écran d'attente ne s'affiche que si la liste est VIDE (`:250`).
Or la saisie pousse son brouillon dans une liste jamais lue
(`rangerDansMesDevis`, `src/lib/devis.js:9620-9628`). Pendant la première
lecture, l'écran montre la carte du brouillon, « Brouillons (0) », « En
attente (0) »… et, sous la carte, « Aucun brouillon. »
(`DevisScreen.js:334`, `:402` ; `reponse-devis.js:640` : un total nul rend
la phrase des cases vides, quel que soit `affichees`).

**Preuve.** LU ci-dessus ; MESURÉ (node, `reponse-devis.js` du clone) :
`nomDeLaCase('brouillon', {})` → « Brouillons (0) » ;
`phraseDeLaCase('brouillon', { total: 0, affichees: 1 })` → « Aucun
brouillon. ». Chemin : « Pour moi » → « Faire un devis » → une ligne écrite
→ retour (origine `decouvrir`, la liste n'est pas lue) → profil → « Mes
devis » (`ouvrirMesDevis`, `OpusApp.js:4521-4524`) : la lecture part, la
carte est déjà là. Avant 2c-5a, la même carte s'affichait sans compte.

**Contradiction.** C'est transitoire : le temps de la lecture (sous la
seconde en démonstration ; plus sur un réseau de chantier), puis tout est
juste ; une lecture ratée passe bien à « Lecture impossible ». Aucune
décision ne se prend sur cet écran pendant ce temps. Sur une base NON
migrée (`totaux` absent), l'état serait permanent : c'est l'ordre de
livraison (la migration avant le `git pull`) qui l'évite. Mais la page se
contredit elle-même, ce que la règle du projet interdit (« un travail qui
n'a pas pu se faire ne doit jamais ressembler à un travail fait »).

**Verdict : moyen** (affichage faux transitoire). Correction proposée :
tant que `totaux` est nul, ne pas écrire les nombres des cases ni la phrase
de la case (ou garder l'écran d'attente quand la liste n'a jamais été lue et
qu'elle se lit).

### CTL-1 — F.13 de `verifier-devis` rougira à partir du 02/01/2027 (moyen, pré-existant)

**Constat.** F.13 « fige l'horloge » (`scripts/verifier-devis.mjs:21763-21764`,
« le contrôle rend la même chose tous les jours ») mais appelle
`D.motifsDeRemise(...)` SANS `jour` (`:21786-21787`) : la règle de
l'attestation juge alors au jour du téléphone (`src/lib/devis.js:5150`,
`jour = jourDuTelephone()`), tandis que l'émetteur de démonstration est
fabriqué au 15/06/2026 (`:21766`), décennale valable jusqu'au 01/01/2027.

**Preuve (MESURÉ).** Sous `faketime`, F.13 est verte jusqu'à +5 j, rouge dès
+6 j (02/01/2027) ; à +6 j le devis « muret » gagne `devis_decennale`, il ne
reste aucun devis sans point, la vérification « il en existe au moins un »
tombe. Le même échec sur `9f5122d` : pré-existant (2c-3b-4b). Le
constructeur 4 a retouché F.13 « en le disant » (`GRAINES_F13`, `:21778`)
sans voir l'horloge.

**Correction, mesurée dans le clone.** Passer
`jour: D.jourDuTelephone(maintenant)` à `motifsDeRemise` dans F.13 :
`faketime -f '+40d' node scripts/verifier-devis.mjs` rend 0 (et 1 sans).

**Conséquence.** Le job `verifier` de GitHub rougira à chaque envoi à partir
du 02/01/2027 : un e-mail « Run failed » au propriétaire, sans défaut d'Opus.

**Contradiction.** Ce n'est pas 2c-5a, et l'application n'est pas touchée
(l'émetteur de démonstration de l'application se date par `new Date()`,
`src/lib/api.js:2199`). Mais la question de la relecture le vise mot pour
mot, et l'échéance est dans six jours.

**Verdict : moyen.** À corriger avant le 02/01/2027, en une ligne.

### CODE-4 — « Réessayer » après une écriture partie sans réponse (mineur)

Après un délai de 8 s, l'écriture peut avoir abouti ; la fiche ne relit rien
sur un échec générique (`OpusApp.js:4826-4828`). La seconde écriture part
sur l'ancienne note : création → 23505 → `existeDeja` ; changement ou
retrait → 0 ligne → `entreTemps` (`reponse-devis.js:321, 325`) ; l'écran dit
alors « Cette réponse a été modifiée entre-temps : la voici. »
(`reponse-devis.js:151` ; `ReponseDuDevis.js:196-206`) — pour la propre
écriture de l'artisan ; après un retrait, « la voici » ne montre rien.
Contradiction : la base garde la bonne donnée, rien de faux ne s'enregistre,
aucune écriture tardive ne gagne (création unique, `note_le` conditionnée).
**Mineur** (un texte).

### CODE-5 — Une case et une cible posées pour « Mes devis » depuis ailleurs ; une cible périmée (mineur)

`poserLaCaseDuRetour` tourne pour TOUTE origine (`OpusApp.js:4691`), même un
retour vers « Pour moi » ou le carnet : il fixe la case « Brouillons » et une
cible qui attendent la prochaine ouverture de « Mes devis » (`:4670-4674`) —
alors que T35 veut, à la première ouverture, la case par défaut. Et
`dernierDevisRange` n'est jamais remis à zéro (`:4215`, `:4660`) : un
« Nouveau devis » quitté sans rien écrire fait défiler vers un ANCIEN
brouillon de la séance. Aucune donnée fausse. **Mineur.**

### CODE-6 — Un état posé dans une fonction de mise à jour (mineur)

`chargerDevis` appelle `setZoneMesDevis(z)` à l'intérieur de la fonction
passée à `setCibleMesDevis` (`OpusApp.js:4422-4428`). React veut ces
fonctions pures (StrictMode les rejoue). Aucun plantage, aucune erreur de
console relevée par la mesure complète du constructeur 4. **Mineur.**

### CODE-7 — La liste n'est pas relue en rouvrant « Mes devis », alors que sa case dépend du jour (mineur, pré-existant aggravé)

`ouvrirMesDevis` ne relit qu'une liste « vide » ou « en échec »
(`OpusApp.js:4523`, depuis 4a). Depuis 2c-5a, la case d'un devis dépend du
JOUR (`rangement_de`, la fin de validité) : une liste lue la veille garde
« En attente » pour un devis passé « Sans suite » à minuit, jusqu'au retour
d'un devis (qui relit). **Mineur.**

### CODE-8 — La phrase Q4 de la suppression se tait quand le rangement n'a pas pu se lire (mineur)

`PhraseDeLaSuppression` ne dit rien sans rangement lu
(`reponse-devis.js:581-583` ; `FicheDevisValide.js:821`) : la confirmation
garde son corps de 2c-3b-4a, sans l'avertissement d'un devis accepté ou
d'une offre encore valable. Rien ne dit que l'avertissement manque.
**Mineur.**

### CTL-2 — Un succès qui ne relit plus rien passe les 60 contrôles (mineur)

MESURÉ : dans le clone, les deux lignes `OpusApp.js:4824-4825` (relire
« Mes devis » et le rangement après un succès) retirées : `npm run verifier`
rend « ✔ Les 60 contrôles passent », code 0. `2c-5a.m`
(`scripts/verifier-devis.mjs:25763-25778`) ne juge que l'ordre des appels
jusqu'à `return issue;`. Effet réel du sabotage : ouverte depuis « Ses
devis » ou « Pour moi », la fiche ne fait plus relire la liste, et « Mes
devis » (qui ne se relit pas en rouvrant, CODE-7) garde la mention d'avant.
Contradiction : `mesure-devis` (hors `npm run verifier`) passe par « Mes
devis », qui relit au retour — il ne le verrait probablement pas (non joué).
**Mineur.**

### CTL-3 — Le défilement vers la carte : pas de recalage, et rien ne le mesure (mineur)

`src/screens/DevisScreen.js:241-249` : `scrollToIndex`, puis
`onCibleVue()` efface la cible aussitôt ; `:457-460` :
`onScrollToIndexFailed` approche par `averageItemLength × index`, sans la
hauteur de l'en-tête (grille, bande), et ne recale jamais — le commentaire
« on approche, puis on recale » (`:455`) est faux. Sur l'iPhone, une cible
au-delà des 8 cartes montées (`:452`) peut tomber hors de l'écran ; « En
attente » se trie par fin croissante (`schema.sql:20874`), donc le devis
quitté peut être au rang 9 à 28. Aucun contrôle n'appelle ce chemin (cherché
dans `verifier-devis` et `mesure-devis`), et le navigateur ne peut pas le
montrer : `react-native-web` ne virtualise pas comme iOS (CLAUDE.md,
notifications du 07/10). Seule la position change ; la case est juste.
**Mineur.**

### CTL-4 — Deux fenêtres de minuit (mineur)

`scripts/generer-cas-validation.mjs:798` lève « la suite a traversé minuit à
Paris : relancez le script » ; l'essai 57 (deux transactions, noté par le
constructeur 1) a la même fenêtre. Un passage de la parité ou de l'essai à
cheval sur minuit à Paris rougit, quelques secondes par jour. **Mineur.**

### CTL-5 — Ce que les contrôles de 2c-5a ne voient pas (information)

`2c-5a.j`, `k`, `l`, `m` lisent des FORMES (expressions régulières sur le
texte d'`OpusApp`, de `DevisScreen`, de la fiche) ; aucun ne fait tourner
le câblage. Les comportements de CODE-2, CODE-5 et CTL-2 ne sont exercés par
aucun contrôle. Les neutralisations (un défaut posé ET la vérification qui
le garde retirée) n'ont été jouées par aucun constructeur ; le banc de 2c-5a
s'en charge. La marque L2 de `lire-exports` ne se juge que sur de vrais
paquets (job GitHub).

## Pistes écartées après contradiction

- **Opus qui ne démarre plus** : rien trouvé. Aucun effet au chargement des
  fichiers nouveaux (`reponse-devis.js` n'importe que `formats.js` et
  `erreurs.js`), les graines sous `__DEV__`, 60 sur 60, l'export iOS sans
  « Import stack », et la mesure complète du constructeur 4 au navigateur.
  Les composants de la fiche acceptent `reponse = null`
  (`ReponseDuDevis.js:68-70`).
- **Le poids** : 62 366 octets sous l'alarme (à un kilo-octet près, clone) :
  loin des 15 000.
- **Le « + » du fuseau dans `note_le`** (`.eq('note_le', noteLe)`,
  `api.js:4128, 4153`) : postgrest-js passe par `url.searchParams.append`
  (`@supabase/postgrest-js/dist/index.cjs:1541-1542`), et le `URL` d'Expo sur
  le téléphone (`whatwg-url-minimum`, `expo/src/winter/url.ts`) l'encode
  `%2B` — MESURÉ : `…note_le=eq.2026-12-27T20%3A42%3A18.123456%2B00%3A00`.
- **Une écriture tardive qui gagne** : la création est unique (23505), le
  changement et le retrait sont conditionnés par la note relue ;
  `2c-5a.e` tient la chaîne exacte (`update, eq, eq, select`,
  `verifier-devis.mjs:25515`) ; la procédure `reponse-tardive` le joue à
  deux sessions (vert à +1 et +40 j).
- **Une promesse qui ne rend jamais la main** : toutes les lectures et
  écritures de la réponse sont bornées (`avecDelai`, 8 s ; `lectureDevis`) ;
  `lireLeRangementDeLaFiche` traite le rejet ; les verrous se rendent dans un
  `finally` (`OpusApp.js:4817-4819`, `FicheDevisValide.js:653-655`).
- **Deux appuis** : `enCours` (`ReponseDuDevis.js:173`), le verrou de la
  fiche et `VERROU_DES_DEVIS` arrêtent le second.
- **Une date du jour rangée dans un fichier commité** : aucune date absolue
  dans les oracles de 2c-5a ; `essais-sql` vert à +1 et +40 j (la grappe
  voit la date décalée).
- **`VERSION = '2026-12-27'`** : `verifier-legal` (S64) n'exige que
  `VERSION <= demain`, vert à +40 j.
- **Deux rouges de bruit** : `verifier-adresse` à +40 j (le réseau ; vert
  rejoué) ; la ligne « Relire » de `verifier-devis`, rouge une fois sous
  `faketime` sans le correctif de F.13 (une mesure de vraies millisecondes,
  connue pour rougir sous charge — CLAUDE.md, 2c-3b-4b).

## Ménage

Clones `/dev/shm/relecture-code`, `/dev/shm/relecture-code-avant`, dossiers
`/dev/shm/rc-export-ios` et `/dev/shm/rc-tmp` : effacés à la fin de la
relecture. `libfaketime` reste installé dans le conteneur.
