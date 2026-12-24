# Passation 4 — 2c-4b, après les commits 7 et 8 et la vérification d'ensemble (constructeur 4 → la suite)

Écrite le 22/12/2026. Branche `claude/vibrant-heisenberg-gfibrv`. Les huit
commits de 2c-4b sont faits, plus une correction de mesure ; tout est
ENVOYÉ (le dernier commit, `5da8223`, est sur `origin`).

| commit | ce qu'il fait |
|---|---|
| `3af8a92` (7/8) | les textes légaux de §8 : les deux phrases des CGU approuvées le 22/12, MOT POUR MOT ; les autres phrases de §8.2 ; `VERSION = '2026-12-22'` et son bloc d'historique ; les copies figées de `verifier-legal` changées EN LE DISANT, et une section « Étape 2c-4b » |
| `76f98ca` (8/8) | les contrôles restants : `TEXTES_2C4` et la règle de vocabulaire de §8.3 (verifier-legal), les rejets d'un téléchargement (verifier-etats), H.2 élargi (verifier-apercu), 4b.18 (verifier-devis), la section « fiche et volet au navigateur » de `mesure-devis` |
| `5da8223` | l'oracle des exemples de `mesure-devis` passé de sept à HUIT (« Exemple : volet d’envoi », oublié au commit 5 ; trouvé par le passage complet) |

Aucune migration, aucun changement de `schema.sql`, aucun paquet nouveau,
aucun module natif, aucune lecture ni écriture sur la vraie base. Aucune
page de devis n'a bougé : aucune version (instantané, composition,
gabarit) n'a monté, B.15 et les références sont inchangés.

**Il reste à faire, PAS par moi** : la relecture unique de 2c-4b (une seule,
« Accélérer ») ; l'essai sur la vraie base (§6.10 du cahier v3 — avec
l'accord du propriétaire, Opus fermé sur les deux iPhone, comptes
jetables, SIRET fictifs) ; les questions de l'iPhone
(`questions-iphone.md`, à côté de cette note) ; puis la documentation de fin
(CLAUDE.md, `docs/A-FAIRE.md`, `docs/PLAN-DEVIS.md`, l'archivage du
cahier).

## 1. Ce que l'utilisateur a dit, et ce qui en est fait

Relayé : « dans les deux cas il y a un fichier pdf qui est ecris effacement
1 est une photo ». Déjà tenu par les commits 3 et suivants (noms de fichier
en ASCII seulement, message d'accompagnement qui NOMME les pièces). La
question 5 de `questions-iphone.md` le fait revérifier (les noms, sur
l'iPhone et sur le PC), et le « Ce qu'il faut lui dire AVANT » (point 5)
lui dit les noms qu'il doit voir.

## 2. Le commit 7 — les textes légaux (`src/data/legal.js`)

- Les deux phrases approuvées, relues à la machine contre
  `docs/travail-2c-4/7-questions.md` : égales au caractère près.
  - fin de « Vos devis » : « Avec « Envoyer à votre client », c’est vous qui
    transmettez, sous votre responsabilité, le document d’un devis validé et
    ses pièces, par l’application de votre téléphone que vous choisissez — y
    compris quand Opus vous signale qu’une pièce manque ou qu’une attestation
    a pris fin ; Opus ne l’envoie pas lui-même, ne sait pas s’il est arrivé,
    et n’en garde aucune trace. »
  - dans « Bloquer quelqu’un », après « … le lit toujours. » : « Envoyer un
    devis déjà validé passe par les applications de votre téléphone, hors
    d’Opus : le blocage ne l’arrête pas. »
- Les autres phrases de §8.2 : `CE_QUI_RESTE_D_UN_CLIENT`, les deux formes
  de `SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE`, « Ce que les autres voient de
  vous », « Ce que nous ne collectons pas », « Vos documents
  professionnels », « Pourquoi, et sur quelle base », les deux branches de
  « Les clients que vous enregistrez », « À qui vos données sont
  transmises » (APRÈS les clauses contractuelles types), « Cookies et
  traceurs ». « Ce que nous collectons » ne change pas (Q2 = A).
- `VERSION = '2026-12-22'`, le bloc « 22/12/2026 — ENVOYER UN DEVIS À SON
  CLIENT (étape 2c-4 ; AUCUNE migration, … », puis « VERSION PRÉCÉDENTE :
  '2026-12-17' ». **Aucun écran ne fait encore ré-accepter les conditions**
  (Q3 du 10/12 : une petite étape à part, avant le premier vrai devis).

**Deux écarts au cahier** (il en disait plus que le code), dits dans le
message du commit et dans les commentaires de `legal.js` :
- « Ce que les autres voient de vous » : « ne sortent de ces espaces que
  quand vous les envoyez vous-même » était faux (« Rouvrir le document »
  télécharge aussi ; l'administration lit `documents`). Devenu : « Votre
  client ne voit le document d’un devis validé et les pièces qu’il cite que
  quand vous les lui envoyez vous-même, depuis votre téléphone. »
- « Cookies et traceurs » : « juste avant que votre téléphone ouvre sa
  feuille de partage » → « avant que… » (la feuille ne s'ouvre qu'au second
  appui, qui peut attendre — garantie 5).

**Les phrases de §8.2 n'ont PAS été montrées au propriétaire une par une**
(seules les deux des CGU l'ont été, le 22/12). À lui montrer avec la
relecture ; aucun juriste ne les a lues.

## 3. Le commit 8 — les contrôles

- **verifier-legal** : `CLES_DE_L_ENVOI` (76 clés en toutes lettres) ;
  `TEXTES_2C4` (98 textes : 76 de `TEXTES_DE_L_ENVOI`, 4 de
  `TEXTES_DE_LA_VALIDATION` — `listeVide`, `ficheFige`, `ficheARanger`,
  `suppressionCorps` —, 5 formes de `phraseDesPiecesAJoindre`, 13 phrases de
  §8.2) ; la règle de §8.3 (racines ; « Opus » + un verbe d'envoi) ;
  `PERMISES_2C4` (19 phrases, chacune avec sa raison ; les quatre dernières
  limitées à la branche du CONTRAT ou à la forme contrat) et le refus d'une
  phrase permise qui ne sert plus ; 814 sorties composées (30 états du
  volet × tel quel / valeurs tapées remplacées par le jeton `⟦tapé⟧` ; 198
  messages, sans « http ») ; 26 contre-épreuves refusées et 4 permises.
- **verifier-etats** : les six rejets d'un téléchargement → « telechargement »,
  un refus HTTP → « refuse » + statut, `estUnProblemeDeReseau` une fois
  sous la garde des trois étapes.
- **verifier-apercu H.2** : `envoi-devis` et `fichiers-envoi` refusés dans
  l'écran, la carte, la séance et les afficheurs de l'aperçu.
- **verifier-devis 4b.18** : les copies de `mesure-devis` égales à
  `TEXTES_DE_L_ENVOI` (sept clés) ; la section tourne (titre une fois, 3
  `verifier(`, le `catch` qui relance, les décisives, 10 `return` et 22
  `if` comptés — **toucher la section demande de remettre ces comptes,
  EN LE DÉCIDANT**).
- **mesure-devis** : la section « 2c-4b : la fiche d’un devis validé au
  navigateur, et le volet … », placée APRÈS la section F.14 et AVANT la
  section du vert (la règle « s. » de verifier-devis exige que le vert
  soit la dernière avant M2).
- **lire-exports** : la marque du paquet du partage PRÉSENTE dans les `.hbc`
  publiés et sa contre-épreuve (absente au navigateur) : faites au commit 5,
  rien à ajouter.
- **N28bis** : commentaire mis à jour ; `CLES_4A` (41) et `CLES_4B` (42)
  inchangées.

**Écarts au cahier** (dans le message du commit) :
- §6.4 : `estUnProblemeDeReseau` PREND la forme anglaise « The request timed
  out. » pour une coupure (mesuré). Le contrôle tient la propriété qui
  compte (`classerUnEchec` à « telechargement » rend « telechargement »,
  n'appelle pas `estUnProblemeDeReseau` à cette étape), pas la phrase
  littérale du cahier.
- §8.3 : la liste permise est MESURÉE ; « l’éditeur ne le transmet à
  personne » et « Opus ne sait pas à qui » ne sont pas attrapées, donc pas
  listées (une phrase permise qui ne sert pas fait rougir).
- §6.8 : dans l'écran d'EXEMPLE (qui porte sa propre navigation), la boîte
  d'une alerte longue finit sous le haut du pied — à 320 × 568, états 7 à 12
  (jusqu'à 446 points pour l'état 12), à 393 × 852 l'état 12 (36 points).
  La mesure exige la PREMIÈRE ligne visible avant le pied et NOTE le reste.
  La question 12 de l'iPhone le fait juger. Sur le volet RÉEL (sans la
  navigation de l'exemple), pas mesuré.

## 4. Les mesures

| | commit 7 | commit 8 | vérification d'ensemble |
|---|---|---|---|
| `npm run verifier` | 60/60, code 0 (160,7 s) | 60/60, code 0 (168,7 s) | 60/60, code 0 (182,7 s, sur `5da8223`) ; GitHub vert sur `3af8a92` et `76f98ca` (les deux jobs) |
| cliquet du linter | 32 | 32 | 32 |
| banc des sabotages (clone `/dev/shm`) | 11/11 refusés (visée) | 20/20 refusés (visée) : `banc-c8/banc-c8.py`, `banc-c8.log`, `banc-c8b.log` | — |
| les quatre exports + `lire-exports` | — | — | code 0 ; 1 « Exported », 0 « Import stack » chacun |
| `.hbc` iOS publié (TMPDIR `/dev/shm/tmp-c4`, `--clear`, vrai `node_modules`) | — | — | **8 199 716 octets, marge 28 017** sous 8 227 733 ; GitHub, sur `76f98ca` : 8 199 706, marge 28 027 (33 464 après le retrait de la sonde : les textes légaux du commit 7 coûtent ~5,4 Ko) |
| `npm run essais-sql` | — | — | 49 sur 49, code 0 |
| `mesure-devis`, section 2c-4b seule | — | code 0 | — |
| `mesure-devis`, passage COMPLET | — | — | 1 345 justes, 1 en échec (l'oracle des exemples, corrigé par `5da8223`, la section rejouée : verte) ; la section nouvelle verte dans le passage complet |

La règle « sous 15 000 octets de marge, prévenir AVANT » ne mord pas
(28 017). Mais la marge baisse : la prochaine étape doit la remesurer.

## 5. Ce qui n'a PAS été vérifié

- rien sur l'iPhone (les questions sont prêtes, pas posées) ; rien sur la
  vraie base (l'essai §6.10 reste à faire, avec l'accord du propriétaire) ;
- VoiceOver ; le volet RÉEL au navigateur (il ne s'ouvre que sur l'iPhone :
  seuls ses 30 états d'exemple sont mesurés) ;
- les phrases de §8.2 n'ont été lues ni par le propriétaire (sauf les deux
  des CGU) ni par un juriste ;
- le banc complet des commits 1 à 6 n'a pas été rejoué après les commits 7
  et 8 (seulement leurs propres sabotages) ;
- les neutralisations (un défaut posé ET la vérification qui le garde
  retirée) n'ont pas été jouées pour le commit 8.

## 6. La fin de la vérification d'ensemble

- `mesure-devis`, passage complet (serveur neuf `npx expo start --web -c
  --port 8199`, en démonstration, environ 52 minutes) : **1 345 justes, 1 en
  échec** — l'oracle « …et les sept exemples d’Opus Dev n’y comptent pas » :
  il y en a HUIT depuis le commit 5 (« Exemple : volet d’envoi »). C'est la
  TROISIÈME fois que cet oracle est oublié (M2, 2c-3b-2, et ici) : un
  constructeur qui ajoute un exemple ne joue que ses sections par
  `SEULEMENT=`. Corrigé par `5da8223` (huit, et le nom du nouveau) ; la
  section rejouée seule : verte. **La leçon, pour la documentation de fin** :
  un exemple ajouté à « Mes devis » change cet oracle dans le même commit —
  ou bien `verifier-devis` devrait le tenir (il ne le tient pas
  aujourd'hui : à proposer à la relecture).
- La section nouvelle (la fiche et le volet) est verte dans le passage
  complet, après la suppression de DEV-2026-0001 par la section 4a et le
  rechargement de la démonstration par la section 4b.
- Le serveur Expo que j'ai lancé est arrêté (par son groupe de processus).
- GitHub : vert sur `3af8a92`, `76f98ca` et `5da8223` (les deux jobs, `verifier` et `essais-sql`).

## 7. Les outils et journaux (dans ce dossier)

- `msg-c8-legal.txt` (commit 7), `msg-c8.txt` (commit 8) ;
- `verifier-c7.log`, `verifier-c7b.log`, `verifier-c8.log`, `lint-c8.log`,
  `c8-*.log` ;
- `banc-c8/` (le banc du commit 8 et ses journaux) ; le clone
  `/dev/shm/banc-c8` (à retirer quand on n'en a plus besoin) ;
- `exports-c4.sh` (les quatre exports et `lire-exports`, TMPDIR
  `/dev/shm/tmp-c4`) ; les paquets dans `/dev/shm/exports-c4` ;
- `essais-sql-c8.log` ; `mesure-2c4b-1.log`, `mesure-2c4b-2.log` (la section
  seule), `mesure-complet-c8.log` (le passage complet) ;
- `outils/compte-section.mjs` (les comptes de 4b.18) ;
- `questions-iphone.md` (les 13 questions de §6.11.2, adaptées à ce qui est
  construit, avec ce qu'il faut dire AVANT : le numéro `DEV-2026-0002` qui
  sera pris pour toujours, l'attestation décennale qui a peut-être pris fin,
  les noms de fichier attendus).
