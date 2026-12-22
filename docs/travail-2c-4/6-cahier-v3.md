# Cahier de l'étape 2c-4 — donner le devis au client (v3)

> **Cahier v3, écrit le 22/12/2026** sur `78a9cf1` (branche
> `claude/vibrant-heisenberg-gfibrv`), après les réponses du propriétaire aux
> sept questions (la fin de `docs/travail-2c-4/7-questions.md`). Il REMPLACE
> le cahier v2 (`docs/travail-2c-4/6-cahier-v2.md`) et se lit seul. La v2
> construisait les sept réponses RECOMMANDÉES ; le propriétaire en a choisi
> cinq, et deux autres : **Q3 = B** (« Il envoie sans elle ») et **Q4 = B**
> (« L'ancienne, avec une alerte »). La v3 construit SES réponses. Le tableau
> « Ce qui a changé depuis la v2 », juste après cet en-tête, dit tout ce qui
> bouge ; le reste est la v2, inchangée.
>
> **Q3 et Q4 ne touchent PAS 2c-4a (la sonde)** : §3.1, §4.2, §4.8, §6.1 et
> §6.11.1 sont ceux de la v2, mot pour mot.
>
> La v2 avait corrigé la v1 par quatre critiques adverses du même jour, et
> s'appuyait sur trois lectures ; tous ces fichiers sont désormais dans le
> dépôt, dans `docs/travail-2c-4/` :
>
> - « technique » : `5-critique-technique.md` — 1 grave, 7 moyens, 5 mineurs ;
> - « droit et textes » : `5-critique-droit.md` — 1 grave, 13 moyens,
>   13 mineurs ;
> - « écran, parcours, états » : `5-critique-ecran.md` — 11 moyens,
>   13 mineurs ;
> - « contrôles, sécurité, données » : `5-critique-controles.md` — 2 graves,
>   12 moyens, 7 mineurs ;
> - les lectures « module », « code » et « droit » : `1-lecture-module.md`,
>   `2-lecture-code.md`, `3-lecture-droit.md` ;
> - la v1 : `4-cahier-v1.md`.
>
> Les chemins `/tmp/claude-0/…` que ces fichiers citent (`…/2c-4/critique-technique/`,
> `…/mesures-critique-controles/`, `…/critique-droit/`, `…/mesures-ecran/`)
> sont ceux du dossier de travail de la session : les scripts et les journaux
> de mesure n'ont pas été recopiés dans le dépôt (`docs/travail-2c-4/LISEZ-MOI.md`).
> La v2 avait REJOUÉ trois de ces mesures dans un `git clone` neuf de
> `52e4ee9` (`m1-rejets-download.mjs`, `m2-parite-aveugle.mjs`,
> `eprouver-cahier.mjs`, conformes à leurs journaux), et lu la vraie base par
> `SupabaseLecture`, par la FORME seulement : 96 objets dans cinq espaces,
> aucun eTag à tiret (tous de la forme `"<32 hexa>"`), le plus gros de
> `documents` 8 132 170 octets (limite de l'espace 20 971 520), le plus gros
> de tous 9 781 980 (`publications`), aucun objet dans `devis`.
>
> **Ce que la v3 a revérifié dans le code**, sur `78a9cf1` (dont le code est
> celui de `52e4ee9` : `git diff 52e4ee9 78a9cf1` ne touche que
> `docs/travail-2c-4/`) : chaque ligne citée par ses parties nouvelles, et
> sept faits qui décident de Q3 et Q4 :
>
> 1. la date de fin de chaque assurance est FIGÉE dans le bloc
>    (`assurances[].valide_jusquau`, LU `supabase/champs-instantane.json` ;
>    la base la met dans l'instantané, LU `supabase/schema.sql:16915-16920`) ;
> 2. une décennale est « valable » quand sa fin est AU MOINS le jour (LU
>    `src/lib/devis.js:5095-5106`, la comparaison à `:5101`) ;
> 3. `valider_devis` refuse un devis dont un fichier cité manque au stockage
>    (OP032, LU `supabase/schema.sql:20060-20087`) — mais il ne juge d'une
>    pièce que son existence et sa taille, jamais son type ;
> 4. personne ne retire un fichier de l'espace `documents` : la règle de
>    suppression ne vaut que pour `avatars`, `bannieres` et `publications`
>    (LU `supabase/schema.sql:1606-1615`) ;
> 5. l'espace `documents` n'a aucune liste de types (LU
>    `supabase/schema.sql:1502-1507`) ;
> 6. « Mon entreprise » joint une pièce depuis Fichiers par
>    `choisirPieceJointe` → `choisirDocument`, qui accepte `image/*` (LU
>    `src/components/FicheAssurance.js:158`, `src/components/FicheLabel.js:179`,
>    `src/components/FicheSousTraitant.js:196` ; `src/lib/media.js:272-274`,
>    `:339`) ;
> 7. `retour.avertissement()` existe, pour « une donnée manquante » (LU
>    `src/lib/retour.js:98-105`), et `jourAParis` aussi (LU
>    `src/lib/formats.js:506`).
>
> Aucune lecture de la vraie base pour la v3 : ces sept faits se lisent dans
> le dépôt. Le dépôt n'a pas été modifié, hors ce fichier et une ligne de
> `docs/travail-2c-4/LISEZ-MOI.md` ; aucun code de 2c-4 n'est écrit par ce
> cahier (un autre agent construit 2c-4a dans le dépôt, sur ce même plan).
>
> Étiquettes : **LU** (fichier:ligne), **MESURÉ** (commande, script ou relevé
> nommé), **DÉDUIT** (raisonnement, à vérifier quand c'est dit). Règle de
> méthode : **« Accélérer »** (décision du 08/11/2026) — une seule relecture
> adverse de l'étape construite ; seul un défaut qui perd des données, affiche
> un fait faux ou touche à la sécurité relance un tour.

---

## Ce qui a changé depuis la v2

Deux réponses du propriétaire diffèrent des recommandées (§2). Ce tableau
suit l'ordre du cahier ; chaque ligne renvoie à la partie qui le construit.

| où | v2 (les réponses recommandées) | v3 (les réponses du propriétaire) |
|---|---|---|
| §1.1, §2 | sept questions posées ; le cahier construisait les réponses recommandées | les sept réponses du 22/12, mot pour mot : cinq recommandées (Q1, Q2, Q5, Q6, Q7), et **Q3 = B**, **Q4 = B** |
| §0 | une pièce introuvable, ou une attestation finie sans renouvellement, arrêtait l'envoi | une pièce introuvable n'arrête rien : elle est nommée dans le volet ; une attestation finie part, avec une alerte ; le PDF du devis et une pièce trouvée mais fausse restent des refus |
| T7 | les pièces du bloc, SAUF l'attestation renouvelée lue dans « Mon entreprise » (même assureur, même contrat) | les pièces du bloc, SANS exception ; l'envoi ne lit pas « Mon entreprise » |
| T10 | hors de la liste fermée des types : le refus `refusPieceIncontrolable` | hors liste : une MANQUANTE (raison « type »), ni signée ni téléchargée — un avertissement comme une absence ; la raison est écrite en T10 (la logique de Q3 = B ; un refus bloquerait le devis pour toujours ; le cas est réel, par Fichiers) |
| T11 | chaque pièce comparée à l'objet relu par la liste | chaque pièce TROUVÉE ; une pièce introuvable n'est pas comparée, elle est dite ; une pièce trouvée mais fausse reste un refus |
| T20 | « absent » → un refus, pour le PDF comme pour une pièce | « absent » → un refus pour le PDF (`documentAbsentEnvoi`), une manquante pour une pièce |
| T25 | `labelAvantSignature` dès que la page porte un justificatif de label | seulement si aucun justificatif de label ne manque ; sinon `coutLabelManquant` dit la même loi |
| T27 | la suite d'un refus d'une pièce : « faites un nouveau devis » (Q3 = A) | plus aucun refus pour une pièce introuvable ; les refus définitifs qui restent sont nommés ; aucune alerte ne dit « Réessayez » |
| T29 (nouveau) | — | Q3 = B : les manquantes (introuvable, sans fichier, type), nommées dans le volet avec leur raison, le coût de leur genre et la suite ; le message ne les nomme jamais ; quand cela arrive (rarement) |
| T30 (nouveau) | — | Q4 = B : l'alerte d'une attestation décennale finie (sa fin figée AVANT le jour de Paris), calculée sur les fichiers préparés ; elle ne bloque rien |
| T31 (nouveau) | — | les alertes EN TÊTE du volet ; le bouton « Ouvrir la feuille de partage quand même » ; VoiceOver annonce la première alerte ; `retour.avertissement()` |
| §1.3 | — | quatre points de plus à dire au propriétaire, dont la fin probable de son attestation décennale (entre le 13/12/2026 et le 11/01/2027) |
| §3.3, §3.4 | la migration, si Q2 recevait une autre réponse | elle ne se fait pas (Q2 = A) ; gardée pour mémoire |
| §4.1.1 | `decennale: [{ chemin, fin, assureur, contrat }]` | `decennale: [{ chemin, fin }]` — `assureur` et `contrat` ne servaient qu'au renouvellement |
| §4.1.2 | `renouvellements`, `decennaleFinie`, l'outil `assurancesDuJour`, `manquent` (un refus) | `alerteDecennale(fichiers, jour)` ; `sansFichier` (des manquantes) ; `preparerLEnvoi` : étapes 4, 6, 7, 8, 9, 10 et 13 réécrites, sa liste d'outils FERMÉE, sans lecture de « Mon entreprise » ; `nomDuFichier` sans « decennale en cours » ; `urlsPourLaFeuille`, `contenuDuVolet`, `voletApres` et `messageDAccompagnement` |
| §4.3 | la lecture des assurances du jour (`monEmetteur`) | retirée |
| §4.5.2 | `pret` : le corps, la liste, les avis ; « Ouvrir la feuille de partage » | les alertes d'abord ; « … quand même » quand une alerte le demande ; l'annonce et la vibration |
| §4.5.3 | sept textes de refus ou de renouvellement | retirés (`refusPieceAbsente`, `refusPieceIncontrolable`, `refusPieceSansFichier`, `refusDecennaleFinie`, `refusDecennaleChangee`, `avisDecennaleRenouvelee`, `ligneDecennaleRenouvelee`) ; **quinze textes nouveaux**, mot pour mot, marqués « v3 », à montrer au propriétaire |
| §4.5.4 | une douzaine d'états d'exemple | et six états `pret` de plus, avec des alertes |
| §4.5.5 | le message nomme les pièces du devis, l'attestation renouvelée comprise | il ne nomme que les fichiers PRÉPARÉS |
| §5 | garanties 3 (avec l'exception du renouvellement) et 4 (une pièce qui manque arrête l'envoi) | garanties 1, 3, 4, 6 et 17 réécrites ; 28 à 31 nouvelles |
| §6.2, §6.5, §6.8 | les contrôles des réponses recommandées | les contrôles des manquantes, de l'alerte, du bouton, de l'ordre ; et une règle de plus : aucune clé de `TEXTES_DE_L_ENVOI` que rien ne rend |
| §6.10 | l'essai : un SVG refusé ; Q4 = A sous `node` (le lendemain) | un SVG manquant ; Q3 = B par un chemin INVENTÉ (des lectures seulement) ; Q4 = B sous `node` (le lendemain : l'alerte, et aucune lecture de « Mon entreprise ») |
| §6.11.2 | onze questions | treize, et un préalable sur l'attestation décennale de son entreprise |
| §7 | S1 à S99 | S47 et S75 retirés ; S2, S5, S15, S16, S48, S58, S59, S66, S99 réécrits ; S100 à S114 nouveaux ; six neutralisations de plus |
| §8 | la CGU « Vos devis » ; « son justificatif l’accompagne » ; « Ceux qu’un devis validé cite l’accompagnent » | la CGU dit aussi « y compris quand Opus vous signale qu’une pièce manque ou qu’une attestation a pris fin » ; « Opus prépare son justificatif pour l’accompagner » ; « Opus prépare ceux qu’un devis validé cite, pour qu’ils l’accompagnent » — toujours à approuver ; trois contre-épreuves de vocabulaire de plus |
| §9, §10 | — | les risques de Q3 = B et de Q4 = B ; deux questions au juriste (J-E3, déjà posée ; J-E11, nouvelle) ; ce que la v3 ne fait pas |

---

## Ce qui avait changé de la v1 à la v2 (gardé pour l'histoire)

> Les lignes qui portent « **v3 :** » ont été dépassées par les réponses du
> propriétaire du 22/12 (Q3 = B, Q4 = B) ; le reste vaut tel quel.

85 constats : **85 retenus** (dont 4 en partie ou adaptés — DROIT-M6, E14, CTL-8, CTL-10 —, dits comme tels), **0 réfuté**.
Les identifiants sont ceux des critiques (G1, M1…, m1… : technique ;
DROIT-… : droit ; E… : écran ; CTL-… : contrôles). Plusieurs critiques ont
trouvé le même défaut par des chemins différents : la colonne « recoupe » le
dit, et la correction est UNE.

### Les quatre graves

| constat | décision | ce qui change |
|---|---|---|
| G1 (= CTL-2, et la racine de E5, DROIT-M12) — « absent » cherché par une 404 au téléchargement, que le stockage ne rend jamais | **retenu** (revérifié : LU `src/lib/storage.js:272-278`, `:321-327` ; `src/lib/api.js:4088-4098`, `:4285-4299` ; `node_modules/expo-file-system/ios/FileSystemDownload.swift:138-145` ; `ios/FileSystemExceptions.swift:10-13` ; MESURÉ le 17/12, LU `docs/CAHIER-LOT-2C-3B.md:4243` ; rejoué `m1-rejets-download.mjs`) | T20 : « absent » se décide par la LISTE (ou par `objetIntrouvable` sur l'erreur d'une signature), jamais par l'échec d'un téléchargement ; `objetIntrouvable` sort de `storage.js` (la règle de `logoIntrouvable`, écrite une fois) ; `adresseDuDocument` et `adresseDUnePiece` rendent `{ ok: false, raison: 'absent' \| 'reseau' \| 'autre' }` ; `telecharger` ne rend plus jamais `'absent'` ; §4.1.2 (`classerUnEchec`), §4.3, §4.4, §6.2, §6.10 (le cas mesuré sur la vraie base) |
| CTL-1 — la parité des pièces se compare à elle-même après l'extraction, et ne voit aucun chemin | **retenu** (rejoué `m2-parite-aveugle.mjs` : 29, 35 et 27 cas sur 36 où le MAUVAIS fichier partirait sans que rien ne rougisse) | T8 : un commit à part, AVANT l'extraction, fige les pages de variantes adverses ajoutées au corpus de B.15 ; un ORACLE DES CHEMINS écrit en toutes lettres dans `verifier-devis` ; une garde de forme sur chaque chemin de pièce ; trois sabotages de chemin et leurs neutralisations (§4.1.1, §6.2, §7) |
| DROIT-G1 (= E12) — `feuilleOuverte` affirme « est ouverte » dans le seul cas où elle se lit, quand elle ne l'est pas | **retenu** | le texte devient `feuilleDemandee` : « Opus a demandé à votre iPhone d’ouvrir la feuille de partage. Si elle n’apparaît pas, revenez au devis, puis touchez de nouveau « Envoyer à votre client ». » ; aucune annonce VoiceOver pour cette étape (§4.5.3) |

### Technique

| constat | décision | ce qui change |
|---|---|---|
| M1 — `refusReseau` pour tout rejet de `downloadFileAsync` ; la règle réseau ne reconnaît pas ces rejets | **retenu** (rejoué : une coupure et un délai sur un iPhone en français rendent `reseau: false`, et `messageClair` recopie l'anglais) | T20 : « Pas de connexion » seulement sur une PREUVE (une étape `fetch` — liste, signature, relecture — dont l'erreur passe `estUnProblemeDeReseau`) ; un rejet de téléchargement seul rend `refusTelechargement`, sans cause ; `verifier-etats` joue les formes Swift (§6.6) |
| M2 (= E1, E2, CTL-10) — aucun signal ni délai sur les téléchargements ; un abandon n'arrête rien | **retenu** (LU `node_modules/expo-file-system/src/File.ts:315-370` : `signal` → `cancelDownloadAsync`, `onProgress` ; sans eux, `URLSession.shared`) | T21 : un `AbortController` par séance, passé à chaque téléchargement et à chaque lecture ; un outil `annule()` relu après chaque `await` ; un délai par fichier proportionné à sa taille ; l'avancement ; l'abandon rend le verrou du devis AUSSITÔT, une seule fois (§4.1.2, §4.2) |
| M3 (= E3, CTL-3) — la portée du verrou local pendant la feuille n'est pas écrite | **retenu** (LU `src/screens/FicheDevisValide.js:114`, `:179-191`, `:244-266`) | T4 réécrit : le verrou local n'est jamais tenu pendant `pret`, `feuille`, `fini` ; une référence `feuilleEnCours` interdit deux feuilles ; tenu par la machine d'états de T22 (§4.5.2) |
| M4 — `rangerDepuisLaFiche` lève, et la fiche l'appelle sans `catch` (le défaut « il manque devisId ») | **retenu** (LU `src/lib/validation-devis.js:765-770` ; `src/screens/FicheDevisValide.js:290-312`) | garantie 26 : tout appel d'une chaîne par la fiche est dans un `try` qui a un `catch` ; F.6 sexies bis étendu à `FicheDevisValide.js` (`preparerLEnvoi`, `ouvrirLaFeuille`, et le défaut EXISTANT de `rangerDepuisLaFiche`, corrigé dans le même lot) (§6.2) |
| M5 (= CTL-12) — un eTag non MD5 bloquerait un devis pour toujours ; le PDF n'a pas de phrase ; eTag = MD5 pas mesuré au-delà de ~10 Mo | **retenu, et tranché** (MESURÉ par la forme le 22/12 : 0 eTag à tiret sur 96) | T11 : eTag non MD5 → taille seule et un AVIS (`avisEmpreinte`), jamais un refus définitif, la même règle pour le PDF, l'envoi et « Rouvrir » ; l'essai sur la vraie base envoie des pièces de 8 Mo (par le chemin de l'application), 10 485 760 octets et 19,9 Mo, et un PDF de 9,9 Mo (§6.10) ; une question d'essai sur la vraie pièce de 8 Mo (§6.11.2) |
| M6 (= E11, DROIT-m10, CTL-18) — les fichiers survivent à une fermeture d'Opus par iOS ; aucune purge au démarrage | **retenu** (LU `src/OpusApp.js:3246-3279` : la purge n'est que dans `deconnexion` ; `:606-640` : `start()` sert au démarrage ET à chaque connexion) | T13 : purge de `devis-envois/` et `devis-ouverts/` au montage d'`OpusApp` et dans `start()` ; la phrase des traceurs dit « au plus tard à la prochaine ouverture d’Opus ou à votre déconnexion » ; la garantie 11 dit la même chose (§4.6, §5, §8.2) |
| M7 (= E8) — la sonde est minuscule, ne télécharge rien, et confond deux pannes | **retenu** (MESURÉ `m3-fichiers-sonde.log` : 658 et 39 553 octets) | §4.8 : deux lignes (« dans l'application » / « paquet chargé ») ; Essai D (une photo de VOTRE Photothèque, plusieurs Mo), Essai E (plus de 20 Mo), Essai F (un téléchargement depuis l'ordinateur, puis une adresse inconnue et le mode avion, codes bruts affichés) ; l'essai B joué aussi par AirDrop, Fichiers, Imprimer, Copier |
| m1 — `File.write` sait écrire du base64 | **retenu** (LU `src/internal/NativeFileSystem.types.ts:208` ; `src/File.types.ts:38-49` ; `ios/FileSystemModule.swift:177-190`) | §4.8 : `new File(dossier, nom).write(base64, { encoding: 'base64' })`, étiqueté LU |
| m2 — « Annoter » reste dans la feuille | **retenu** (LU `node_modules/react-native-share/src/types.ts:137`) | T6 : la sonde relève les actions ; si « Annoter » (ou « Balisage ») y est, son identifiant complet entre dans `ACTIVITES_EXCLUES`, à remesurer ; dit au propriétaire |
| m3 — le natif saute en silence une adresse non convertie | **retenu** (LU `node_modules/react-native-share/ios/RNShare.mm:208-212`) | `urlsPourLaFeuille` compare les NOMS et reconstruit les adresses depuis le dossier connu ; `ouvrirLaFeuille` refuse si leur nombre diffère des fichiers attendus (§4.1.2, §4.2) |
| m4 — le natif peut fermer une `Modal` présentée pendant la feuille | **retenu** (LU `RNShare.mm:369-377` ; `src/OpusApp.js:3934-3944`) | T2 : la fenêtre qui propose de nommer l'agent ne s'ouvre jamais sur la fiche d'un devis validé (`screen !== 'devisValide'` ajouté à sa condition) (§4.6) |
| m5 — deux adresses signées de la même seconde peuvent être identiques | **retenu** (DÉDUIT ; MESURÉ par la forme : `cache-control: max-age=3600` sur les pièces) | garantie 2 : « demandée au moment du geste, jamais gardée », sans promettre une adresse différente à la seconde ; la vraie garde reste la comparaison (garantie 1) ; l'essai espace ses deux demandes de 2 s (§6.10) |

### Droit et textes

| constat | décision | ce qui change |
|---|---|---|
| DROIT-M1 — quatre textes font d'Opus celui qui envoie | **retenu** | `surIphone`, `listeVide`, `demonstration`, `moduleAbsent` réécrits (§4.5.3, §4.7) |
| DROIT-M2 — `refusPieceSansFichier` dit « envoyé » ; le « MESURÉ 42 textes » parlait d'autres textes | **retenu** (rejoué `eprouver-cahier.mjs`) | texte réécrit ; la mesure du vocabulaire se refait sur la liste fermée `TEXTES_2C4` de cette v2, à la construction (§8.3) — **v3 : ce refus n'existe plus (Q3 = B) : une pièce sans fichier est une manquante, dite dans le volet (T29)** |
| DROIT-M3 (= CTL-20) — la règle de vocabulaire laisse passer 8 affirmations fausses sur 10 | **retenu** (rejoué : 8 passent) | §8.3 : une règle par RACINES et phrases PERMISES écrites en toutes lettres, élargie aux formes de CTL-20, appliquée aussi aux SORTIES de `contenuDuVolet` et de `messageDAccompagnement` |
| DROIT-M4 — `verifier-pieces` refuse « assurance décennale » écrit en dur | **retenu** (LU `scripts/verifier-pieces.mjs:136-163` ; `src/data/mentions-devis.js:248-256` ; `src/lib/document-devis.js:241`) | les textes de la décennale portent la place `{assuranceDecennale}`, remplie par la porte des noms (comme `LIGNE_DECENNALE`) ; `verifier-pieces` au §6 ; sabotage S87 |
| DROIT-M5 — « Opus est en essai » deviendra faux | **retenu** (LU `src/lib/devis.js:9090`, confirmation à `:9124`) | texte `essai` : « Ce devis a été validé pendant l’essai d’Opus : … » |
| DROIT-M6 — la raison de Q1 = A est fausse face à C ; le frère n'est pas situé | **retenu en partie** | Q1 réécrite : aujourd'hui « partout » et « Opus Dev seulement » reviennent au même ; la recommandée devient « le bouton d'un devis d'ESSAI seulement dans Opus Dev » (T28). La question du frère n'est PAS posée : avec cette réponse, aucune autre application qu'Opus Dev ne montre le bouton pour un devis d'essai, et le profil d'Opus Dev ne porte que l'iPhone du propriétaire (LU CLAUDE.md, « La reconstruction de l'application — étape 2c-0 ») ; elle se posera si Q1 reçoit une autre réponse |
| DROIT-M7 — « infraction (L. 243-2) » sans source | **retenu** (LU `…/2c-4/sources/assur/…/article_l243-3.md` : L. 243-3 punit L. 241-1 à L. 242-1, pas L. 243-2) | la raison de la question « pièce manquante » est réécrite ; « infraction » n'apparaît dans aucun texte (§2, 7-questions.md) |
| DROIT-M8 — l'attestation « en cours » peut être d'un autre assureur que celui de la page | **retenu** (LU `src/lib/emetteur.js:1843-1847`) | T7 et Q4 : l'attestation en cours n'est ajoutée que si son assureur ET son numéro de contrat égalent ceux d'une décennale du bloc (un renouvellement) ; sinon `refusDecennaleChangee` « Faites un nouveau devis » ; « il vaut mieux » au lieu de « doit » (§4.1.2, §4.5.3) — **v3 : dépassé (Q4 = B) : Opus ne lit plus « Mon entreprise » à l'envoi ; l'attestation du bloc part, avec une alerte si elle a pris fin (T7, T30)** |
| DROIT-M9 — la phrase « À qui vos données… » tomberait sous les clauses contractuelles types | **retenu** (LU `src/data/legal.js:2579-2582`) | placée APRÈS « … de la Commission européenne. », finie par « — ce n’est pas un prestataire d’Opus » ; §E.2 vérifie l'ordre (§8.2) |
| DROIT-M10 (+ E18) — les copies envoyées échappent à trois promesses opposables | **retenu** (LU `src/data/legal.js:1820-1828`, `:2507-2516`, `:2536-2537` ; `src/lib/devis.js:9103`) | un paragraphe à part dans « Les clients que vous enregistrez » ; la réserve à la fin de `CE_QUI_RESTE_D_UN_CLIENT` ET de `SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE` (ajout de la v2 : la même promesse « seule la suppression … les efface » y est, LU `:1853-1866`) ; `suppressionCorps` réécrit (§4.7, §8.2) |
| DROIT-M11 — la charge de la preuve (L. 221-7) n'est dite nulle part | **retenu** | `termine` et la phrase de la CGU disent de garder une copie / « n’en garde aucune trace » ; `accord` « gardez le message où il vous l’a dit » (§4.5.3, §8.2) |
| DROIT-M12 (= E5) — `documentAbsent` renvoie à un bouton absent | **retenu** (LU `FicheDevisValide.js:122-170`, `:244-262`) | sur une raison `absent`, la machine d'états ordonne une RELECTURE de la fiche, qui montre alors « Ranger le document » ; texte `documentAbsentEnvoi` qui ne nomme aucun bouton absent ; le défaut existant de « Rouvrir » (taille différente → `documentAbsent`) corrigé de même (§4.4, §4.5) |
| DROIT-M13 (= CTL-11) — l'étape 10 de l'essai sur la vraie base est impossible (bloc figé) | **retenu** (LU `supabase/schema.sql:19684-19688`, OP003) | §6.10 : le jour devient un OUTIL de la préparation ; validation avec une décennale qui finit le jour même, préparation rejouée sous `node` avec le jour du lendemain ; aucune écriture par l'éditeur SQL |
| DROIT-m1 — `accord` dit plus que la loi ; L. 221-9 n'a rien à faire là ; trancher 1126 | **retenu, et tranché** | texte « Par prudence : … » ; L. 221-9 retiré des sources ; **C. civ. 1126 vaut pour tous les clients : la phrase s'affiche pour TOUT bloc qui n'est pas d'essai**, « pour son entreprise » et neuf compris (une règle de prudence d'Opus, dite comme telle) (§4.5.3, garantie 18) |
| DROIT-m2 — `termine` : « Copier » et « Imprimer » ne sont pas des applications | **retenu** | « Le partage s’est fait. … » |
| DROIT-m3 — « Opus ne voit ni le destinataire ni le message » est inexact | **retenu** | phrase réécrite (§8.2) |
| DROIT-m4 — un devis nomme aussi un sous-traitant sans label | **retenu** | « … un devis qui dit que cette entreprise détient un label … » (§8.2) |
| DROIT-m5 — l'adresse du client est facultative | **retenu** | « porte le nom de votre client, et son adresse si sa fiche en a une » |
| DROIT-m6 — deux sections manquent au §8.1 | **retenu** (LU `legal.js:2190`, `:2279-2307`) | « Vos documents professionnels » et « Ce que les autres voient de vous » gagnent une phrase, APRÈS leurs fragments figés (§8.1, §8.2) |
| DROIT-m7 — rien pour un bâtiment neuf, plus exigeant (L. 271-1) | **retenu** | une ligne `neuf` dans le volet, qui REPREND le texte déjà relu de l'avis du neuf de 2c-2 (aucun texte de droit nouveau), hors essai (§4.5.3) |
| DROIT-m8 — les données des essais (un vrai numéro, une fausse attestation, le SIRET) | **retenu** | sonde : « Essai du partage Opus - fichier invente 1.pdf »… ; §6.10 : SIRET fictifs cherchés absents de Sirene, pièces inventées ; §6.11.2 : le numéro qui sera pris |
| DROIT-m9 — `refusPieceAbsente` emboîte les guillemets et ne dit pas quoi faire | **retenu** | texte réécrit, sa suite dite (Q3) — **v3 : ce refus n'existe plus (Q3 = B) ; la pièce introuvable est nommée dans le volet, avec ce que son absence peut coûter (T29)** |
| DROIT-m10 (= M6) | **retenu** | voir M6 |
| DROIT-m11 — le « à vérifier » du §6.5 a sa réponse ; la CGU entière est jugée par la règle de 4b | **retenu** (LU `scripts/verifier-legal.mjs:4654-4700`) | §6.5 écrit la réponse ; §8.2 : la phrase de la CGU ne porte aucun mot interdit par 4b (ni « envoi », ni « envoyé ») ; ajout de la v2 : les autres fragments de §E.2 sont des CHAÎNES figées, une phrase posée après eux n'est jugée que par la règle de 2c-4 |
| DROIT-m12 — L. 224-114 II : le justificatif avant la signature | **retenu** | ligne `labelAvantSignature` hors essai quand la page porte un label, à relire par le juriste |
| DROIT-m13 — le blocage et « Envoyer à votre client » | **retenu, et tranché** | T14 : le bouton reste (l'envoi passe par les applications de l'artisan, hors d'Opus) ; une phrase ajoutée à la CGU « Bloquer quelqu’un », APRÈS son fragment figé, à approuver avec la phrase de « Vos devis » (§8.2) |

### Écran, parcours, états

| constat | décision | ce qui change |
|---|---|---|
| E1 (= M2) — une préparation abandonnée continue, garde le verrou du devis | **retenu** (LU `FicheDevisValide.js:195-200` : « Supprimer » dit `gesteEnCours` tant que le verrou est pris) | T21 : « ‹ Devis » ABANDONNE (le signal), rend le verrou du devis tout de suite (`rendreUneFois`), et la chaîne ne crée plus rien après l'abandon |
| E2 (= M2) — ni délai ni avancement | **retenu** | T21 : un délai par fichier (30 s + 1 s par 100 ko), `onProgress` montré (« Fichier 2 sur 3 — 3,1 Mo sur 7,8 Mo »), un drapeau quand Opus passe en arrière-plan (`refusArrierePlan`) |
| E3 (= M3) — le cycle du verrou local n'est pas dit | **retenu** | T4, T22 |
| E4 — « Rouvrir » en `BtnOutline` perd tout état désactivé | **retenu** (LU `src/components/ui.js:502-538`) | `BtnOutline` gagne `disabled` (opacité, `aria-disabled`, `accessibilityState`) ; `ui.js` dans l'annexe ; les deux boutons du document désactivés pendant tout geste ; « Rouvrir » dit « Téléchargement du document… » pendant le sien (§4.5.1) |
| E5 (= DROIT-M12) | **retenu** | voir DROIT-M12 |
| E6 — quatre refus définitifs ne disent pas quoi faire ; « Réessayez » sans bouton | **retenu** | une règle : un texte dit « Réessayez » ⇔ le bouton « Réessayer » est là (tenue par `contenuDuVolet` et son contrôle) ; chaque refus définitif dit sa suite (« Faites un nouveau devis… », « Ajoutez-la de nouveau dans « Mon entreprise »… ») ; `refusDocumentDifferent` « Réessayez. » sous « Réessayer » (§4.5.3) — **v3 : la règle tient ; les refus des pièces introuvables sont devenus des alertes (T29), qui ne disent jamais « Réessayez »** |
| E7 — l'effacement « en quittant le volet » n'est pas celui que la sonde mesure | **retenu** | T13 choisit la règle AVANT la sonde : les fichiers restent jusqu'au démontage de la fiche, à la préparation suivante, à l'ouverture d'une autre fiche, à la purge du démarrage et à la déconnexion ; `fini` n'efface plus ; l'essai C de la sonde joue CETTE règle (§3.1, §4.8) |
| E8 (= M7) | **retenu** | voir M7 |
| E9 — le bouton « pret » 260 pt sous le pli à 320 × 568 | **retenu** (MESURÉ `mesures-ecran/volet-pret.log`) | les boutons dans un PIED fixe, hors du `ScrollView` ; un composant de présentation pur, `VoletEnvoi`, monté dans un écran d'Opus Dev pour que `mesure-devis` le mesure à 320 × 568 et 393 × 852 (§4.5.2, §6.8) |
| E10 — en essai, le volet se contredit | **retenu** | quand le BLOC dit `essai` : titre `titreEssai` « Essayer l’envoi de ce devis ? », et pas de phrase de l'accord (§4.5.3, garantie 17) |
| E11 (= M6) | **retenu** | voir M6 |
| E12 (= DROIT-G1) | **retenu** | voir DROIT-G1 |
| E13 — « Rouvrir la feuille » peut boucler sur des fichiers absents | **retenu** | une issue `fichiers_absents` : le volet le dit (`fichiersAbsents`) et propose « Réessayer », c'est-à-dire une préparation NEUVE ; « Rouvrir la feuille » seulement si les fichiers sont là (§4.2, §4.5) |
| E14 — quatre issues sans place dans le volet | **retenu en partie** | une fonction `partageDansLApplication()` (la SONDE seule, elle ne charge pas le paquet) est lue au rendu : fausse → la phrase `moduleAbsent` à la place du bouton ; `occupe` → l'étape `refus` avec `gesteEnCours` ; `interrompu` retiré des textes (l'issue reste, muette) ; `indisponible` ne peut pas s'afficher (le bouton n'existe pas alors). La nuance : `partageDisponible()` de la v1 chargeait le paquet ; le rendu n'appelle que la sonde (§4.2) |
| E15 — démonstration au navigateur : deux règles contraires | **retenu** | l'ordre écrit : navigateur ou Android → `surIphone` ; sinon démonstration → `demonstration` ; sinon le bouton ; tenu par `mesure-devis` (§4.5.1) |
| E16 — en démonstration sur iPhone, « Rouvrir » échoue toujours | **retenu** (LU `api.js:4289-4290`) | en démonstration, la phrase `documentEnDemonstration` à la place de « Rouvrir » aussi (§4.5.1) |
| E17 — après `termine`, pas de « Rouvrir la feuille » | **retenu** | « Rouvrir la feuille de partage » dans toutes les issues `fini` tant que les fichiers sont là (avec E7 et E13) |
| E18 — « Ce qui partira » ; « Il partira en entier » | **retenu** | `listeTitre` « Fichiers préparés pour la feuille de partage : » ; `suppressionCorps` réécrit (« Il sera supprimé d’Opus… S’il est déjà parti chez votre client, sa copie y reste. »), à montrer au propriétaire |
| E19 — « à ranger » ne dit pas que l'envoi attend | **retenu** | `ficheARanger` + « Pour l’envoyer à votre client, rangez-le d’abord. » ; `listeVide` dit la condition (§4.7) |
| E20 — les phrases de l'aperçu deviennent une promesse de 2c-4 | **retenu** (LU `src/lib/etapes-apercu.js:410-419`) | les quatre phrases nomment la fiche et l'iPhone ; une vérification compare le nombre annoncé à `piecesCiteesParLaPage` sur le même instantané (§4.7, §6.2) |
| E21 — une erreur ancienne réapparaît au retour du volet | **retenu** (LU `FicheDevisValide.js:105`, `:112`, `:413-417`) | `echecDocument` et `echec` effacés à l'entrée du volet (ordre de la machine d'états) |
| E22 — `refusDecennaleFinie` sans porte | **retenu** | le texte dit le chemin (« dans « Mon entreprise », depuis votre profil ») ; aucune prop nouvelle (B.4 ter inchangé) — **v3 : `refusDecennaleFinie` n'existe plus (Q4 = B) ; l'alerte `avisDecennaleFinie` garde le chemin dit (T30)** |
| E23 — la sonde : double appui, durée de vie | **retenu** | un verrou et « Essai en cours… » ; la sonde retirée dans le commit qui clôt son diagnostic, sauf décision écrite (§3.1) |
| E24 — la question « mode avion avant l'appui » ne peut pas réussir | **retenu** | « Ouvrez la fiche, passez en mode avion, puis touchez « Envoyer à votre client » » (§6.11.2) |

### Contrôles, sécurité, données

| constat | décision | ce qui change |
|---|---|---|
| CTL-1 | **retenu** | voir les graves |
| CTL-2 (= G1) | **retenu** | voir les graves |
| CTL-3 (= M3) — le verrou LOCAL tenu pendant la feuille bloque « Supprimer » en silence | **retenu** (LU `FicheDevisValide.js:191`, `:246-266`) | T4 ; la machine d'états (T22) ; une lecture de l'arbre (aucun `verrou.current = true` qui précède `ouvrirLaFeuille` sans être relâché) ; sabotage S60 |
| CTL-4 — le contrat de l'enveloppe n'est éprouvé que par du texte | **retenu** | `optionsDuPartage` pure, comparée par égalité profonde ; `Share.open(optionsDuPartage(…))`, un argument ; `verifier-devis` EXÉCUTE les corps de l'enveloppe pris dans l'arbre avec de faux modules ; `..` refusé ; sabotages en deux formes (§4.1.2, §4.2, §6.2) |
| CTL-5 — S25 attribué à un contrôle qui ne voit pas le volet | **retenu** (rejoué la lecture de `scripts/verifier-etats.mjs:110`) | chaque chaîne rendue par `contenuDuVolet` est une valeur de `TEXTES_DE_L_ENVOI` (ou `TEXTES_DE_LA_VALIDATION`) remplie par `remplirTexte` ; aucune lecture de `.message` dans les trois fichiers, sauf celle de `classerUnEchec` (qui ne l'affiche pas) ; le volet ne rend que des champs de `contenuDuVolet` ; S25 passe à `verifier-devis`, en deux formes |
| CTL-6 — la marque « User did not share » contredit `issueDuPartage` | **retenu** | la marque devient `To share to Instagram Stories you need to provide appId` (LU `node_modules/react-native-share/src/index.tsx:74`), à MESURER dans le `.hbc` ; la branche défensive « User did not share » est RETIRÉE d'`issueDuPartage` (`failOnCancel: false` est tenu par l'égalité profonde) |
| CTL-7 — 60 s et le chemin direct gardés par rien | **retenu** (LU `src/lib/storage.js:238`, `src/lib/api.js:6316-6327`, `scripts/verifier-stockage.mjs:695-699`) | formes exactes figées ; faux outils à adresse unique par appel ; « B bis » étendu à tout `src/` ; deux sabotages (§6.2, §6.3) |
| CTL-8 — la garde `'RNShare'` ne voit qu'une écriture | **retenu, adapté** (MESURÉ `grep` : seul `requireOptionalNativeModule` dans `AfficheurPdf.js` et `devis-pdf.js`) | la sonde est `requireOptionalNativeModule('RNShare')` (le même idiome que les deux enveloppes existantes ; LU `node_modules/expo-modules-core/src/requireNativeModule.ts:32-47`), donc aucun `TurboModuleRegistry` dans `src/` ; `verifier-imports` refuse les identifiants `TurboModuleRegistry`, `NativeModules`, `__turboModuleProxy` partout, `requireNativeModule`/`requireOptionalNativeModule` hors de trois fichiers, et tout littéral `RNShare` hors de `partage-devis.js` ; exports du jumeau égaux ; `avecExtension` gagne `partage-devis` (§6.1) |
| CTL-9 — les garanties de l'écran sans garde exécutable | **retenu** | T22 : la machine d'états pure `voletApres(etat, evenement)`, faite tourner sur toutes les suites de 2 à 4 événements ; une lecture TRANSITIVE de l'arbre pour la garantie 5 ; trois sabotages (§4.1.2, §6.2, §7) |
| CTL-10 (= M2) | **retenu, adapté** | le délai n'est pas « 90 s » fixe : 30 s plus 1 s par 100 ko de la taille relue, par fichier, à remesurer sur l'iPhone (T21) |
| CTL-11 (= DROIT-M13) | **retenu** | voir DROIT-M13 |
| CTL-12 (= M5) | **retenu** | voir M5 |
| CTL-13 — la migration conditionnelle oublie quatre contrôles et deux bornes | **retenu** | §3.3 complété (seulement si Q2 reçoit une autre réponse que la recommandée) |
| CTL-14 — le banc ne couvre pas chaque garantie | **retenu** | §7 : chaque garantie a au moins un sabotage, sous deux formes quand c'est possible ; neutralisations élargies (S52, S55, S56, S57) |
| CTL-15 — deux attestations « en cours » au même nom ; l'échec dirait « Pas de connexion » | **retenu** (LU `node_modules/expo-file-system/ios/FileSystemDownload.swift:155-160`) | numérotées ; unicité sur la liste entière ; `DestinationAlreadyExists` → `refusInattendu`, jamais réseau (§4.1.2) — **v3 : plus d'attestation « en cours » (Q4 = B) ; l'unicité sur la liste entière et `DestinationAlreadyExists` tiennent** |
| CTL-16 — une pièce sans extension et d'un type inconnu deviendrait « .jpg » | **retenu** (LU `src/lib/types-fichiers.js:94-110`) | T10 : une liste FERMÉE des types transmis (PDF, JPEG, PNG, HEIC, WebP ; GIF et TIFF avec l'avis) ; hors liste → `refusPieceIncontrolable` ; jamais le `jpg` par défaut — **v3 : hors liste, la pièce n'est ni signée ni téléchargée : c'est une manquante, raison « type » (T10, T29)** |
| CTL-17 — le bloc de la fiche peut être plus ancien que le document rangé | **retenu** | le bloc est relu (`unDevisValide`) au début de chaque préparation, sous délai ; OP027 / absent → `refusBloc` qui le dit (étape 4 de `preparerLEnvoi`) |
| CTL-18 (= M6) | **retenu** | voir M6 ; et la purge vaut aussi pour `devis-ouverts/` (le même défaut, déjà là) |
| CTL-19 — la raison de T14 est en partie fausse | **retenu** (LU `docs/A-FAIRE.md:8042-8046`) | T14 réécrit : « l'envoi passe hors d'Opus ; un blocage, avant comme après la validation, ne peut pas couper le téléphone de l'artisan » ; SEC-4 reste ouvert ; la phrase de la CGU « Bloquer quelqu’un » le dit (DROIT-m13) |
| CTL-20 (= DROIT-M3) | **retenu** | voir DROIT-M3 ; et `http` refusé dans le message |
| CTL-21 — rien n'éprouve l'effacement des fichiers de la sonde | **retenu** | en 2c-4a déjà, `effacerLesEnvois()` à la sortie de « Mes devis », dans `deconnexion`, et au démarrage ; lu dans l'arbre ; une question de plus à la sonde (§3.1, §6.11.1) |

### Ce qui reste tranché comme en v1, et ce qui est tranché de neuf

- **Gardé** : T1 (la variante A, `require` au geste), T2 (aucune `Modal`), T3
  (la préparation, puis la feuille), T5 (`failOnCancel: false`, ni `anchor`,
  ni `saveToFiles`), T6 (deux activités exclues, peut-être trois), T7 (les
  pièces du BLOC), T8 (la règle écrite une fois), T9 (deux décennales
  valables : les deux), T12 (« Rouvrir » à la même preuve), T15, T16, T17,
  T18 (à montrer au propriétaire), T19.
- **Réécrit** : T4 (verrous), T10 (noms et types), T11 (comparaison), T13
  (effacement), T14 (blocage).
- **Nouveaux** : T20 (« absent » et « réseau »), T21 (abandon, délai,
  avancement), T22 (la machine d'états), T23 (la purge au démarrage et à la
  connexion), T24 (l'accord pour tout bloc non d'essai), T25 (la ligne du
  bâtiment neuf et celle du label avant la signature), T26 (les noms
  inventés des essais), T27 (les refus disent leur suite), T28 (le bouton
  d'un devis d'essai dans Opus Dev seulement, Q1).
- **v3** : T7, T10, T11, T20, T25, T27 réécrits ; T29, T30, T31 nouveaux
  (« Ce qui a changé depuis la v2 », en tête).
- **Les questions** : sept au lieu de huit — Q2 (une trace) et Q3 (l'accord)
  de la v1 sont fusionnées en une seule question (« Opus garde-t-il une
  trace ? »), parce que leurs réponses B demandent la même migration
  (§2).

---

## 0. En une page

**Ce que l'artisan pourra faire.** Sur son iPhone, depuis la fiche d'un devis
validé dont le document est RANGÉ, il touchera **« Envoyer à votre client »**.
Opus relit la copie figée du devis, puis télécharge sur le téléphone, sous des
noms lisibles, le PDF rangé et les pièces que la page dit « à joindre » ou « à
annexer » (l'attestation décennale, le justificatif du label de l'entreprise,
ceux des sous-traitants), en montrant l'avancement ; il compare chaque fichier
à ce qui est rangé, puis montre la liste des fichiers préparés. **Une pièce
que la page cite et qu'Opus ne trouve plus** (ou dont le fichier est d'un type
qu'il ne prépare pas) **n'arrête rien** (Q3 = B, « Il envoie sans elle ») :
Opus prépare le PDF et les autres pièces, et le volet NOMME, en tête, la pièce
qui manque, ce que son absence peut coûter et ce que l'artisan peut faire ; le
message proposé ne la nomme pas. **Une attestation décennale qui a pris fin**
part telle que le devis la cite, et le volet l'avertit avant la feuille
(Q4 = B, « L'ancienne, avec une alerte ») ; Opus ne relit pas « Mon
entreprise » à l'envoi. Restent des refus : le PDF du devis lui-même, et une
pièce trouvée mais différente de ce qui est rangé. Un second appui,
**« Ouvrir la feuille de partage »** (« … quand même » quand le volet signale
quelque chose ; dans un pied fixe, toujours à l'écran), ouvre la feuille de
partage d'iOS avec tous ces fichiers d'un coup : l'artisan choisit
l'application (Mail, Messages, AirDrop…) et le destinataire. Le devis part de
SON adresse ou de SON numéro, jamais d'Opus. « ‹ Devis » arrête tout, à tout
moment, et rend la main tout de suite.

**Ce qu'Opus ne saura jamais.** iOS ne rend que « une activité s'est
terminée, et laquelle » (LU `node_modules/react-native-share/ios/RNShare.mm:383-387`) :
ni le destinataire, ni l'arrivée, ni même l'envoi (« Copier » et
« Enregistrer dans Fichiers » comptent aussi). Opus ne dira donc jamais
« envoyé » ni « reçu » ; il dit « Le partage s’est fait » et rappelle de garder
une copie du message. « Validé » (le nom interne `remis`) continue de vouloir
dire « PDF produit et rangé » (LU `docs/PLAN-DEVIS.md` §10.4).

**Ce qui ne change pas.** La page d'un devis validé est figée : elle garde
« à joindre » / « à annexer » ; aucune version de la composition ni du gabarit
ne monte ; aucune empreinte de « Détails de la fabrication » ne bouge. Avec
la réponse du propriétaire à Q2 (« Rien n'est gardé »), **aucune migration** : `supabase/schema.sql` ne
change pas, ni aucun module natif, ni aucun paquet (`react-native-share`
12.3.1 est dans `package.json` et dans Opus Dev depuis le 26/11, LU
CLAUDE.md « La reconstruction de l'application — étape 2c-0 »). Au navigateur
et sur Android, aucun bouton : une phrase « sur iPhone ».

**Ce qui reste en essai.** `STATUT` vaut `'essai'` (LU `src/data/legal.js:798`),
et chaque devis validé pendant l'essai porte « Document d’essai — sans valeur »
pour toujours (le statut est figé dans son bloc). Avec la réponse du
propriétaire à Q1 (« Seulement Opus Dev »), **le bouton d'un devis d'essai n'existe que dans Opus Dev** (la seule
application Opus du propriétaire aujourd'hui) : le titre du volet y devient
« Essayer l’envoi de ce devis ? », avec « Ne l’envoyez pas à un vrai client :
pour essayer, envoyez-le à vous-même. ». **Aucun vrai devis ne part chez un
vrai client** avant la réponse d'un juriste à J-V1 et l'écran de
ré-acceptation des conditions d'utilisation (décision Q3 du 10/12).

**Le premier risque**, entier : `react-native-share` a compilé le 26/11 et
n'a **jamais tourné** (LU `docs/A-FAIRE.md:5339-5342`). D'où le découpage :
une **sonde** dans Opus Dev (**2c-4a**, des fichiers INVENTÉS aux noms
inventés, aucune donnée réelle) AVANT le vrai geste (**2c-4b**). La sonde
mesure aussi ce que la v1 confiait à des suppositions : de vrais fichiers de
plusieurs Mo, plus de 20 Mo, et les erreurs exactes d'un téléchargement sur
l'iPhone.

**Les trois défauts graves de la v1, et leur réparation.** (1) La v1
cherchait « le fichier n'est plus là » dans une 404 du téléchargement, que le
stockage ne rend jamais (il rend 400 avec « 404 » dans le corps, et l'adresse
signée échoue AVANT) : « absent » se décide désormais par la LISTE, et « pas
de connexion » seulement sur une preuve (T20). (2) La preuve que l'envoi
donne les bonnes pièces se comparait à elle-même après l'extraction de la
règle : un commit À PART, AVANT l'extraction, fige des variantes adverses, et
un oracle des chemins écrit en toutes lettres les juge (T8). (3) La phrase de
la feuille affirmait « est ouverte » dans le seul cas où elle ne l'est pas :
elle dit « Opus a demandé… » (§4.5.3).

---

## 1. Les décisions déjà prises, et leur source

### 1.1 Celles du propriétaire (elles font foi)

| date | décision | ce qu'elle impose à 2c-4 | source |
|---|---|---|---|
| 25/11 | « Oui, que des essais » | `STATUT` reste `'essai'` pendant tout 2c ; chaque PDF porte « Document d’essai — sans valeur » ; aucun ne part chez un vrai client | LU `docs/PLAN-DEVIS.md:4328` (10.25) |
| 25/11 | **« Plusieurs fichiers, un seul envoi »** | une seule feuille de partage iOS avec le PDF du devis ET les pièces ; le devis part de l'adresse ou du numéro de l'ARTISAN, jamais d'Opus | LU `docs/PLAN-DEVIS.md:4330` (10.25) |
| 26/11 | la reconstruction (2c-0) | `react-native-share` 12.3.1 est DANS Opus Dev ; son enveloppe de `verifier-imports` « s'ouvre avec 2c-4 » | LU `docs/PLAN-DEVIS.md` 10.27 ; `scripts/verifier-imports.mjs:296-304` |
| 26/11 | aucune boîte Opus en 2c-4 | l'idée d'une adresse Opus par artisan est notée, pas construite | LU `docs/A-FAIRE.md:6745-6752` |
| 10/12 | Q1 : **« Valider et numéroter (Recommandé) »** | « plus tard, l'envoi s'appellera « Envoyer à votre client » » | LU CLAUDE.md, « Valider et numéroter un devis — étape 2c-3b » |
| 10/12 | Q2 : supprimer un devis validé, « Oui, avec confirmation » | un devis validé (parti chez le client ou non) se supprime toujours ; rien de 2c-4 ne l'empêche | idem |
| 10/12 | Q3 : « Phrase maintenant, écran après » | l'écran de ré-acceptation des CGU vient dans une petite étape à part, avant le premier vrai devis — pas dans 2c-4 | idem |
| 16/12 | la CGU « Vos devis », « Oui pafais on le garde » | toute phrase ajoutée à cette CGU se fait APPROUVER mot pour mot avant son commit | LU CLAUDE.md, « 2c-3b-4b » |
| 08/11 | « Accélérer » | une relecture pour l'étape | CLAUDE.md, « 2b-1 » |
| 22/12 | les sept réponses : Q1 « Seulement Opus Dev », Q2 « Rien n'est gardé », **Q3 « Il envoie sans elle »**, **Q4 « L'ancienne, avec une alerte »**, Q5 « Oui, un message simple », Q6 « Plus tard », Q7 « Telle quelle » | Q1, Q2, Q5, Q6, Q7 comme recommandé ; Q3 et Q4 autrement : T7, T10, T11, T20, T25, T27 réécrits, T29, T30, T31 nouveaux ; aucune migration | LU `docs/travail-2c-4/7-questions.md`, « Les réponses du propriétaire (22/12/2026) » |

Et trois règles de projet, mot pour mot :

- **ouvrir un document, et le transmettre au client, par une adresse de
  LECTURE signée NEUVE**, et ne jamais prendre un fichier relu pour le fichier
  rangé sans comparer son empreinte à l'eTag (le réseau de diffusion a servi
  l'ANCIEN fichier à cinq téléchargements authentifiés sur sept, MESURÉ le
  14/12) — LU `docs/A-FAIRE.md:8706-8718` ;
- **le support durable est le fichier, jamais l'adresse signée** : 2c-4
  n'envoie jamais un lien au client — LU `docs/PLAN-DEVIS.md:2926` ;
- **une forme de réponse se MESURE, elle ne se suppose pas** (le « déjà là »
  du stockage est un HTTP 400 portant « 409 » ; un objet absent, un HTTP 400
  portant « 404 ») — LU CLAUDE.md, « 2c-3b-4b — Ce qu'il ne faut pas
  redécouvrir ».

### 1.2 Ce que ce cahier tranche, sans question (avec sa raison)

| n° | décision | raison |
|---|---|---|
| T1 | **Variante A** : `require('react-native-share')` au moment du geste, après la sonde `requireOptionalNativeModule('RNShare')`, dans UN fichier (`src/lib/partage-devis.js`) et son jumeau `.web.js` | l'API documentée du paquet ; +18 654 octets de `.hbc` iOS (MESURÉ par la lecture « module », clone), sous une marge de 153 514 (GitHub, `3ed50ac`). La sonde : `requireOptionalNativeModule` essaie le module Expo puis REPLIE sur `TurboModuleRegistry.get(name)` (LU `node_modules/expo-modules-core/src/requireNativeModule.ts:32-47`) et rend `null` sans lever — le même idiome que `devis-pdf.js` et `AfficheurPdf.js` (MESURÉ `grep` : les deux seuls fichiers de `src/` qui l'emploient), donc aucun `TurboModuleRegistry` à écrire dans `src/` (CTL-8). À MESURER par la sonde : qu'elle rend bien le module `RNShare` dans Opus Dev (la ligne « dans l'application », §4.8) |
| T2 | **Aucune `Modal` sur le chemin de la feuille** : l'envoi se fait dans un **volet** qui REMPLACE le contenu de la fiche (comme le document rouvert, LU `FicheDevisValide.js:325-341`) ; et **la fenêtre qui propose de nommer l'agent ne s'ouvre jamais sur la fiche d'un devis validé** (`screen !== 'devisValide'` ajouté à `proposerLeNomAgent`, LU `src/OpusApp.js:3934-3944`) | la feuille iOS se présente sur `RCTPresentedViewController()` (LU `RNShare.mm:264`, `:403`) : présentée pendant qu'une `Modal` se ferme, elle ne s'affiche pas (DÉDUIT) ; et après le partage, le natif ferme le contrôleur qui présentait s'il n'est plus là (LU `RNShare.mm:369-377`) : une `Modal` ouverte pendant la feuille pourrait être fermée par lui (m4) |
| T3 | **La préparation d'abord, la feuille ensuite** | les refus arrivent AVANT la feuille ; la feuille s'ouvre sur des fichiers prêts et mesurés |
| T4 | **Deux verrous, et leur portée écrite.** Le verrou du devis (`VERROU_DES_DEVIS`, LU `src/lib/validation-devis.js:280-295`) : pris à l'appui sur « Envoyer », rendu par `rendreUneFois` — à la fin de la préparation (quelle que soit l'issue) OU dès « ‹ Devis » / le démontage, le premier des deux, une seule fois. Le verrou LOCAL de la fiche (LU `FicheDevisValide.js:114`) : pris en synchrone à l'appui sur « Envoyer », rendu quand la préparation rend la main ou à « ‹ Devis » ; **jamais tenu pendant `pret`, `feuille` ni `fini`**. Une référence à part, `feuilleEnCours`, prise en premier dans « Ouvrir / Rouvrir la feuille », rendue par l'issue, « ‹ Devis » ou le démontage : elle interdit deux feuilles, et rien d'autre | la promesse de la feuille peut ne jamais rendre la main (quatre cas, LU `RNShare.mm:194-197, 259-262, 271-274` et une présentation refusée) : tenu pendant la feuille, un verrou bloquerait « Supprimer », « Rouvrir » et « Envoyer » EN SILENCE (LU `FicheDevisValide.js:179-191`, `:246` : `if (verrou.current …) return;`) jusqu'au démontage (M3, E3, CTL-3). Tenu par la machine d'états (T22) |
| T5 | **`failOnCancel: false` toujours**, jamais `anchor`, jamais `saveToFiles`, jamais le greffon du paquet dans `app.json` ; les options sont une fonction PURE, `optionsDuPartage`, passée telle quelle | `failOnCancel` vaut `true` par défaut et LÈVE « User did not share », en anglais (LU `src/helpers/options.ts:18`, `src/index.tsx:55-58`) ; `anchor` appelle `self.bridge` (LU `RNShare.mm:63-72`, plantage DÉDUIT) ; `saveToFiles` rejette à l'annulation (LU `:266-288`) ; le greffon ne se charge même pas (MESURÉ par la lecture « module ») |
| T6 | **Les activités exclues, identifiants COMPLETS** : `com.apple.UIKit.activity.SaveToCameraRoll`, `com.apple.UIKit.activity.AssignToContact` ; et `com.apple.UIKit.activity.MarkupAsPDF` (« Annoter » / « Balisage ») si la sonde le montre dans la feuille | les deux premières ne donnent rien au client (la première demanderait « Enregistrer dans Photos ») ; « Annoter » ferait signer ou modifier une copie du devis validé hors d'Opus (m2). `excludedActivityTypes` est passé tel quel à iOS (LU `RNShare.mm:363-366`). Les identifiants sont DÉDUITS de la documentation d'Apple et du type du paquet (LU `src/types.ts:137` pour `markupAsPDF`) : à mesurer par la sonde (la liste des actions vues) ; « Imprimer », « Copier », « Enregistrer dans Fichiers » restent |
| T7 | **Les pièces viennent du BLOC FIGÉ, relu à chaque préparation, sans exception** (Q4 = B, « L'ancienne, avec une alerte ») : l'envoi ne lit PAS « Mon entreprise » — ni pour une attestation renouvelée, ni pour rien d'autre ; une attestation décennale qui a pris fin part telle que le bloc la cite, avec l'alerte de T30 | la page est figée et cite les pièces du jour de la validation (LU `supabase/schema.sql:16917-16965`) ; elle nomme l'assureur et le contrat (LU `src/lib/emetteur.js:1843-1847`) : une autre attestation contredirait la page (DROIT-M8) ; et un second rangement récrit le bloc (MESURÉ le 14/12, CTL-17). Le propriétaire a choisi de ne pas ajouter l'attestation renouvelée (22/12) : `renouvellements`, `decennaleFinie`, l'outil `assurancesDuJour`, `refusDecennaleChangee`, `refusDecennaleFinie`, `avisDecennaleRenouvelee`, `ligneDecennaleRenouvelee` et le nom « decennale en cours » de la v2 disparaissent |
| T8 | **La règle « quelles pièces la page cite » écrite UNE fois** (`piecesCiteesParLaPage`, extraite de la composition), **éprouvée AVANT l'extraction** par un commit à part qui ajoute au corpus de B.15 des variantes adverses aux chemins distincts, et **jugée par un oracle des chemins** écrit en toutes lettres | la règle du « signe retenu » vit en ligne dans `composerLeDocument` (LU `src/lib/document-devis.js:944-972`) ; une parité entre la composition et l'envoi, après l'extraction, compare la fonction à elle-même (MESURÉ, rejoué `m2-parite-aveugle.mjs` : trois défauts de chemin donnent le mauvais fichier dans 29, 35 et 27 cas sur 36, vus 0 fois) ; et ni B.15 ni les références ne voient un chemin, qui ne s'imprime pas. Si l'extraction changeait un document, on renoncerait à l'extraire (un document changé monterait `VERSION_COMPOSITION` et demanderait une migration de `rendus_acceptes()`) |
| T9 | **Deux décennales valables le jour de la validation : les deux partent** | la page imprime une ligne sans dire laquelle (LU `src/lib/devis.js:5095-5106`, `document-devis.js:828-831`) |
| T10 | **Noms et types.** Noms en ASCII, avec le numéro du devis (§4.1.2), numérotés quand il y en a plusieurs du même genre, uniques sur la liste ENTIÈRE. L'extension vient d'une **liste FERMÉE des types transmis** — PDF, JPEG, PNG, HEIC, WebP ; GIF et TIFF avec l'avis de format — lue dans le type relu par la liste ; **hors liste, ou sans type ni extension connus : la pièce n'est ni signée, ni téléchargée, ni donnée ; elle devient une manquante, raison `'type'`, que le volet nomme (T29)** — un avertissement comme une absence, décidé par la v3 (la raison, à droite) ; **jamais** le `jpg` par défaut de `typeDeFichier` | le nom reçu est celui du fichier sur le disque (LU `RNShare.mm:250-252`) ; `typeDeFichier` rend `jpg` faute de mieux (LU `src/lib/types-fichiers.js:94-110`) : un PDF rangé sans extension partirait illisible (CTL-16) ; deux noms égaux font rejeter Expo (`DestinationAlreadyExists`, LU `FileSystemDownload.swift:155-160`, CTL-15). La sonde mesure un nom accentué. **Pourquoi un avertissement et pas un refus (v3)** : (1) c'est la logique de la réponse du propriétaire à Q3 — le devis part plutôt que d'être bloqué —, et les pièces d'un devis validé ne changent plus : un refus le bloquerait POUR TOUJOURS, la raison qui écartait aussi la réponse C de Q7 ; (2) le cas est RÉEL, pas celui d'un seul client modifié : « Mon entreprise » joint une pièce depuis Fichiers par `choisirPieceJointe` → `choisirDocument`, qui accepte `image/*` (LU `src/components/FicheAssurance.js:158`, `FicheLabel.js:179`, `FicheSousTraitant.js:196` ; `src/lib/media.js:272-274`, `:339`), l'espace `documents` n'a aucune liste de types (LU `supabase/schema.sql:1502-1507`), et `valider_devis` ne juge d'une pièce que son existence et sa taille (OP032, LU `schema.sql:20060-20087`) : un BMP ou un SVG venu de Fichiers passe tout ; (3) Opus ne donne pas au client un fichier qu'il ne sait pas nommer, et un SVG peut porter du contenu actif : la pièce n'est même pas téléchargée (DÉDUIT). L'artisan, averti, peut joindre lui-même une copie lisible au message. Ce n'est pas une pièce FAUSSE (le refus de T11) : c'est le bon fichier, qu'Opus ne prépare pas |
| T11 | **La comparaison.** Le PDF : taille ET MD5 = `bloc.document_octets` et `bloc.document_etag` ; chaque pièce TROUVÉE : taille ET MD5 = l'objet relu par la LISTE de son dossier ; une pièce que la liste ne trouve pas n'est ni téléchargée ni comparée, elle devient une manquante (T29) ; **une pièce trouvée mais différente** (taille ou MD5), ou dont le téléchargement échoue alors que la liste la trouve, **reste un refus** (Q3 = B ne le change pas : ce n'est pas une pièce absente, c'est un fichier faux ou incomplet). **Un eTag qui n'a pas la forme d'un MD5** : la taille seule, et un AVIS (`avisEmpreinte`) — jamais un refus définitif — pour le PDF, pour les pièces et pour « Rouvrir » | MESURÉ par la forme le 22/12 : 96 objets, aucun eTag à tiret, le plus gros de `documents` 8 132 170 octets. Un refus définitif bloquerait pour toujours un devis dont la pièce ne change plus (M5) ; la taille garde contre la coupure, le MD5 contre le cache (le défaut du 14/12) — sans MD5, seul le cache d'un fichier de MÊME taille passerait, et l'avis le dit. L'eTag = MD5 au-delà de 10 Mo et pour une pièce envoyée par l'application : à mesurer sur la vraie base (§6.10) |
| T12 | **« Rouvrir le document » passe à la même preuve** (taille ET MD5, ou la taille et l'avis), et distingue « absent » de « réseau » par la même règle (T20) | aujourd'hui il ne compare que la taille et prend un écart de taille pour un document absent (LU `src/lib/devis-pdf.js:385-391`, `FicheDevisValide.js:255`) |
| T13 | **L'effacement des fichiers préparés** (dans `Paths.cache/devis-envois/<jeton>/`) : au démontage de la fiche, à la préparation suivante, à l'ouverture de toute fiche d'un devis validé, à la purge du démarrage et de chaque connexion (T23), et à la déconnexion ; **un refus efface ce qu'il a préparé** ; `fini` n'efface pas (« Rouvrir la feuille » reste possible) | une extension tierce peut lire les fichiers APRÈS avoir rendu la main (DÉDUIT, lecture « droit » §2.5) : effacer à la résolution, ou au premier « Revenir », ferait partir un message sans pièce (E7). La règle est choisie AVANT la sonde, et l'essai C la joue telle quelle |
| T14 | **Le blocage : le bouton reste**, et la CGU « Bloquer quelqu’un » le dit | l'envoi passe hors d'Opus ; un blocage, avant comme après la validation, ne peut pas couper le téléphone de l'artisan (OP031 se contourne en détachant la demande, LU `docs/A-FAIRE.md:8042-8046`, CTL-19) ; SEC-4 reste ouvert dans `docs/A-FAIRE.md` |
| T15 | **L'envoi ne recompose pas la page pour compter les crochets** | recomposer demanderait les polices, le logo et SES versions ; seul un client modifié valide une page à crochets (la règle 9 de `peutValider`) ; reste ouvert côté base (§10) |
| T16 | **Aucune graine de démonstration nouvelle** | les deux devis validés de démonstration n'ont aucune pièce (LU `src/data/devis-demo.js:729-732`) et la démonstration n'a ni espace `documents` ni adresse signée (LU `src/lib/api.js:4289-4290`) ; une graine changerait la parité `cas-validation.json`. Le volet se mesure au navigateur par des ÉTATS d'exemple (Opus Dev seulement, §4.5.4) |
| T17 | **Les textes de l'envoi vivent dans un objet à eux**, `TEXTES_DE_L_ENVOI` (`src/lib/envoi-devis.js`) ; seules `listeVide`, `ficheFige`, `ficheARanger` et `suppressionCorps` changent dans `TEXTES_DE_LA_VALIDATION` (le nombre de clés reste 83) | une clé nouvelle ferait rougir N28bis (LU `scripts/verifier-legal.mjs:4654-4680`) |
| T18 | **« Envoyer à votre client » devient le bouton principal, « Rouvrir le document » passe en bouton bordé** (qui gagne `disabled`, E4) | un seul bouton plein par écran ; à montrer au propriétaire |
| T19 | **Aucune trace du message ni du destinataire, jamais** | Opus ne les voit pas (LU `RNShare.mm:369-387`) |
| T20 | **« Absent » se décide par la liste, « pas de connexion » seulement sur une preuve.** `objetIntrouvable(e)` est exporté une fois de `storage.js` (la règle de `logoIntrouvable` : `statusCode` « 404 » dans le corps, ou `status` 404, ou « object not found », jamais « bucket not found », LU `src/lib/storage.js:321-327`) ; une signature refusée ainsi rend `raison: 'absent'` ; un téléchargement échoué n'est JAMAIS classé « absent » ni « réseau » à lui seul : la préparation relit alors la LISTE (le dossier du devis, ou celui de la pièce) — objet absent → pour le PDF du devis, le refus `documentAbsentEnvoi` ; pour une PIÈCE, une manquante (T29, Q3 = B) ; présent → `refusTelechargement`, pour l'un comme pour l'autre ; la liste échoue sous la forme réseau d'Expo → `refusReseau` | le stockage rend un HTTP 400 portant `"statusCode":"404"` (MESURÉ le 17/12, LU `docs/CAHIER-LOT-2C-3B.md:4243`) et `createSignedUrl` échoue AVANT tout téléchargement (LU `api.js:4088-4098`, `:4289-4299`) ; un rejet de `downloadFileAsync` est `ERR_UNABLE_TO_DOWNLOAD` pour l'HTTP comme pour le réseau, au message traduit par iOS (LU `FileSystemDownload.swift:138-145`, `FileSystemExceptions.swift:10-13`) : sur un iPhone en français, « estUnProblemeDeReseau » rend `false` (MESURÉ, rejoué `m1-rejets-download.mjs`). Les rejets de téléchargement n'entrent PAS dans `estUnProblemeDeReseau` : leur texte change avec la langue |
| T21 | **Abandon, délai, avancement.** Un `AbortController` par préparation, passé en `signal` à chaque téléchargement (qui ARRÊTE le transfert, LU `File.ts:315-370` : `cancelDownloadAsync`) et à chaque lecture ; un délai PAR FICHIER de 30 s plus 1 s par 100 000 octets de la taille relue (à remesurer sur l'iPhone) ; `onProgress` affiché (« Fichier 2 sur 3 — 3,1 Mo sur 7,8 Mo », mis à jour au plus toutes les 500 ms) ; si Opus passe en arrière-plan pendant la préparation (`AppState`), elle s'arrête et le dit (`refusArrierePlan`) | sans `signal` ni `onProgress`, Expo passe par `URLSession.shared` (LU `FileSystemDownload.swift:133`), sans autre limite que 60 s sans octet reçu (DÉDUIT de la documentation d'Apple) : une photo de 8 Mo au compte-gouttes tiendrait le verrou du devis, et « ‹ Devis » laisserait le transfert écrire APRÈS l'effacement (M2, E1, E2, CTL-10). En arrière-plan, la session de premier plan peut être suspendue (DÉDUIT) : plutôt dire « recommencez » que de tenir le verrou |
| T22 | **Une machine d'états pure, `voletApres(etat, evenement)`**, dans `envoi-devis.js` : les événements (appui « Envoyer », avancement, préparation rendue, appui « Ouvrir » ou « Rouvrir la feuille », feuille rendue, « ‹ Devis », démontage, arrière-plan) donnent l'état suivant ET des ORDRES (abandonner, effacer tel dossier, rendre le verrou local, relire la génération, relire la fiche, annoncer telle phrase) ; la fiche ne fait que l'appeler et exécuter les ordres | cinq garanties vivent dans l'écran (le jeton, la génération relue avant d'ouvrir, le verrou, les deux appuis, l'effacement) : elles n'étaient tenues que par la PRÉSENCE de texte (CTL-9). Faite tourner par `verifier-devis` sur toutes les suites de 2 à 4 événements |
| T23 | **La purge au démarrage et à chaque connexion** : `devis-envois/` ET `devis-ouverts/` effacés au montage d'`OpusApp` et dans `start()` (appelée au démarrage avec une session ET à chaque connexion, LU `src/OpusApp.js:606-640`) — jamais `devis-valides/` (le fichier d'un devis « à ranger » doit survivre) | une fermeture d'Opus par iOS, ou une session perdue sans déconnexion, laissait le nom et l'adresse d'un client au compte suivant (LU `OpusApp.js:757-767`, `:3246-3279`, M6, CTL-18) ; `devis-ouverts/` avait déjà le défaut |
| T24 | **La phrase de l'accord du client** (« Par prudence : … ») **s'affiche pour TOUT bloc qui n'est pas d'essai** — « pour son entreprise » et bâtiment neuf compris | C. civ. 1126 (un écrit transmis par courrier électronique suppose que le destinataire a accepté ce moyen) vaut pour tous les contrats ; L. 221-8 ne vaut que pour un consommateur hors établissement : une règle de prudence d'Opus, dite comme telle (« Par prudence ») ; L. 221-9 n'a rien à faire là (DROIT-m1). En essai, absente (E10) |
| T25 | **Deux lignes de plus, hors essai, dans le volet `pret`** : `neuf` (bâtiment neuf confirmé dans le bloc) reprend PAR RÉFÉRENCE le texte déjà écrit en 2c-2, `AVIS_DU_DEVIS.avis_chantier_neuf` (LU `src/lib/devis.js:5612-5616`) — aucun texte de droit nouveau ; `labelAvantSignature` (la page porte au moins un justificatif de label, AUCUN ne manque, et la réponse valable n'est pas « pour son entreprise » — quand un justificatif manque, la phrase du coût `coutLabelManquant` de T29 dit la même loi, et la remplace) | CCH L. 271-1 et L. 271-2 sont plus exigeants que le code de la consommation (DROIT-m7) ; L. 224-114 II demande les justificatifs AVANT la signature (DROIT-m12). Les deux à relire par le juriste |
| T26 | **Les essais n'emploient que des données inventées** : la sonde nomme ses fichiers « Essai du partage Opus - fichier invente 1.pdf », « … fichier inventé 2 … » (jamais « DEV-2026-0001 », le numéro réel pris le 21/12) ; l'essai sur la vraie base emploie des SIRET fictifs cherchés absents du répertoire Sirene et des pièces inventées | DROIT-m8 ; `DEV-2026-0001` est un vrai rang du compte du propriétaire (LU CLAUDE.md « ESSAYÉ SUR L'IPHONE le 21/12/2026 ») |
| T27 | **Chaque refus dit sa suite**, et « Réessayez » dans un texte ⇔ le bouton « Réessayer » sous lui | quatre refus définitifs ne disaient rien, quatre textes disaient « Réessayez » sans bouton (E6) ; un devis validé ne change plus ses pièces : la suite d'un refus définitif est « Faites un nouveau devis » ou « Revenez… ». Depuis la v3, aucune pièce introuvable n'est un refus (T29) : les refus définitifs qui restent sont `refusBlocIllisible` (« Faites un nouveau devis »), `refusDevisDisparu` (« Revenez à « Mes devis » ») et `documentAbsentEnvoi` (« Revenez au devis… ») ; et **aucune alerte ne dit « Réessayez »** : une alerte laisse ouvrir la feuille, elle ne propose pas de recommencer (T31) |
| T28 | **Le bouton d'un devis d'ESSAI n'existe que dans Opus Dev** (`__DEV__`) ; ailleurs, la phrase `essaiAilleurs` ; pour un bloc qui n'est pas d'essai, le bouton partout sur iPhone (Q1 = A) | aujourd'hui Opus Dev est la seule application Opus du propriétaire (LU CLAUDE.md, 2c-0) : « Opus Dev seulement » et « partout » y reviennent au même ; la différence arrivera avec une « preview » et avec l'iPhone du frère, qui ne doivent pas envoyer un devis d'essai (DROIT-M6). `__DEV__` est vrai dans Opus Dev servi par `npx expo start` (DÉDUIT de la règle M0) ; l'identifiant de l'application (`expo-application`) n'est pas pris : son enveloppe est vide et réservée au lot de la connexion (LU `scripts/verifier-imports.mjs:296-304`) |
| T29 | **Une pièce citée que l'envoi ne peut pas donner n'arrête rien** (Q3 = B, « Il envoie sans elle »). Trois cas en font une **manquante** `{ genre, libelle, raison }` : INTROUVABLE (`'introuvable'` : la liste de son dossier ne la trouve pas, ou sa signature est refusée comme absente, ou son téléchargement échoue puis la liste ne la trouve plus) ; SANS FICHIER (`'sans_fichier'` : la page la dit « à annexer », le bloc ne porte aucun chemin) ; d'un TYPE hors de la liste de T10 (`'type'`). Opus prépare le PDF et les autres pièces ; le volet nomme CHAQUE manquante, en tête (T31), dit sa raison, ce que son absence peut coûter (une phrase par genre) et la suite ; l'artisan peut ouvrir la feuille « quand même » ; **le message d'accompagnement ne nomme que les fichiers préparés, jamais une manquante**. **Restent des refus** : le PDF du devis lui-même (absent, coupé, d'une autre taille ou d'une autre empreinte — il n'y a rien à envoyer sans lui) ; une pièce TROUVÉE mais fausse (taille ou MD5 différents, ou téléchargement échoué alors que la liste la trouve : ce n'est pas une pièce absente, c'est un fichier faux ou coupé) | la réponse du propriétaire (22/12). Les phrases du coût ne disent pas plus que la loi : pour l'attestation décennale, C. assur. L. 243-2 al. 2 (« jointes aux devis et factures », LU `docs/travail-2c-4/3-lecture-droit.md:101`), sans aucune sanction dite (L. 243-3 ne punit pas L. 243-2, DROIT-M7) ; pour un justificatif de label, C. conso. L. 224-114 II, L. 224-115 et L. 242-51 II (la nullité d'un contrat conclu avec un consommateur, « le cas échéant », LU `3-lecture-droit.md:104-105` et `5-critique-droit.md`, DROIT-M7), dits « pour un client qui commande à titre privé » ; les deux au juriste (J-E11, §9.3). **Quand cela arrive — rarement (DÉDUIT)** : `valider_devis` refuse un devis dont un fichier cité manque au stockage (OP032, LU `supabase/schema.sql:20060-20087`), et personne ne retire un fichier de `documents` (LU `schema.sql:1606-1615`) ; une pièce ne devient donc introuvable qu'après une suppression par la clé de service ou par l'administration, ou un incident du stockage ; une pièce sans fichier, que par un défaut ou un client modifié (le rang 14 refuse la validation d'un devis dont un sous-traitant au label n'a pas de justificatif) ; **le cas RÉEL est le type** (T10). Une pièce qui disparaît ENTRE la liste et son téléchargement devient manquante après avoir reçu son nom (§4.1.2, `nomDuFichier`) |
| T30 | **Une attestation décennale qui a pris fin part, avec une alerte** (Q4 = B). Pour chaque attestation décennale PRÉPARÉE (trouvée, téléchargée, comparée), sa date de fin FIGÉE dans le bloc (`assurances[].valide_jusquau`, la `fin` de `piecesCiteesParLaPage`) est comparée au jour de Paris ; passée (`fin < jour`), le volet l'AVERTIT avant la feuille, mot pour mot (`alerteDecennale`, §4.1.2 ; les textes, §4.5.3), et dit quoi faire : ajouter la nouvelle attestation dans « Mon entreprise » et faire un nouveau devis, ou ouvrir la feuille quand même. **L'alerte ne bloque rien**, et rien ne remplace l'attestation. Une fin égale au jour n'est pas passée | la réponse du propriétaire (22/12) ; « au moins le jour » est la règle du rang 11 et d'`etatDeLAttestation` (LU `src/lib/devis.js:5095-5106`, la comparaison à `:5101`) ; le jour : `jour()`, l'outil injecté, qui vaut `jourAParis(new Date())` dans l'application (LU `src/lib/formats.js:506`) — l'horloge du TÉLÉPHONE ramenée à l'heure de Paris : un téléphone à l'heure fausse avertit à tort, ou se tait, sans rien bloquer (DÉDUIT). La phrase « ne couvre en principe que… » reprend celle de 2b-4, déjà écrite et laissée au juriste (J18, LU `src/lib/devis.js:5556-5561`) ; A. 243-3 (LU `3-lecture-droit.md:102`) ; au juriste aussi, J-E3. Calculée sur les fichiers PRÉPARÉS, jamais sur les pièces du bloc : une attestation finie ET introuvable n'est qu'une manquante (dire qu'Opus l'a préparée serait faux) |
| T31 | **Ce que le volet signale se lit d'abord, et le bouton le dit.** Dans l'étape `pret`, les alertes de T29 et de T30 viennent EN TÊTE du défilement, juste sous le titre, avant le corps et la liste ; le bouton du pied devient **« Ouvrir la feuille de partage quand même »** dès qu'une pièce manque ou que toutes les attestations décennales préparées ont pris fin, et reste « Ouvrir la feuille de partage » sinon ; l'annonce de VoiceOver dit la première alerte ; la vibration est `retour.avertissement()` | à 320 × 568, ce qui vient après la liste tombe sous le pli (E9 l'a MESURÉ pour le bouton de la v1, `mesures-ecran/volet-pret.log`) : posée après la liste, une alerte n'aurait pas été lue avant d'ouvrir la feuille ; le pied, toujours à l'écran, porte alors le signal lui-même. `avertissement()` existe, et vaut « l'action est partie, mais quelque chose mérite un regard : une donnée manquante » (LU `src/lib/retour.js:98-105`) |

### 1.3 À dire au propriétaire, pas à lui demander

- **le numéro pris le 21/12** : son compte a déjà donné `DEV-2026-0001` ; le
  devis d'essai de 2c-4b prendra `DEV-2026-0002` s'il est validé en 2026,
  `DEV-2027-0001` à partir du 1er janvier (LU CLAUDE.md, « ESSAYÉ SUR
  L'IPHONE le 21/12/2026 ») ;
- **« Rouvrir le document » change d'allure** (bordé, sous « Envoyer à votre
  client ») et gagne une preuve (T12) ;
- **rien ne dit sur la fiche qu'un devis a déjà été envoyé** (Q2 = A) : c'est
  voulu, Opus ne le sait pas ;
- **la promesse de 2c-2 sur « jointe » / « annexé » ne peut pas être tenue sur
  la page** : écrire « jointe » demanderait de recomposer la page après
  l'envoi. La jonction passe par le même envoi, le numéro dans le nom des
  fichiers, la liste du volet et le message (Q5 = A). C'est C10 et J-E4, au
  juriste ;
- **son frère** : avec Q1 = A, aucune application autre qu'Opus Dev ne montre
  le bouton pour un devis d'essai, et le profil d'Opus Dev ne porte que
  l'iPhone du propriétaire (LU CLAUDE.md, 2c-0) ; le frère ne peut donc pas
  envoyer un devis d'essai. Si Q1 reçoit une autre réponse, la question de
  son application se pose (DROIT-M6) ;
- **Q3 = B : un devis peut partir sans une pièce que sa page annonce** « à
  joindre » ou « à annexer ». Le volet le dit à l'artisan avant la feuille,
  nomme la pièce, ce que son absence peut coûter et ce qu'il peut faire ; le
  client, lui, lit sur la page une pièce qu'il ne trouve pas dans le message.
  C'est rare (T29) ; au juriste (J-E11, §9.3) ;
- **Q4 = B : une attestation décennale finie part telle quelle**, avec
  l'alerte de T30 ; Opus ne relit pas « Mon entreprise » à l'envoi. Au
  juriste (J-E3) ;
- **son attestation décennale** : au relevé du 12/11, elle finissait dans 31 à
  60 jours, soit entre le 13/12/2026 et le 11/01/2027 (LU CLAUDE.md, « Le prix
  du devis lui-même… — étape 2b-4 », « Ce que le propriétaire verra » ; la
  date n'a pas été relue depuis). Si elle a pris fin, un devis « Oui » à la
  décennale ne se valide plus (le rang 11, `devis_attestation`) : l'essai de
  2c-4b sur l'iPhone le dit avant de commencer (§6.11.2). L'alerte de T30 ne
  se voit sur son téléphone que dans les états d'exemple d'Opus Dev (§4.5.4),
  sauf s'il envoie un devis après la fin de l'attestation que ce devis cite ;
- **les textes nouveaux des alertes** (§4.5.3, marqués « v3 ») sont écrits
  par Claude : à lui montrer, avec les autres textes du volet.

---

## 2. Les réponses du propriétaire (22/12/2026)

Sept questions, posées dans `docs/travail-2c-4/7-questions.md` ; ses réponses,
mot pour mot, sont à la fin de ce fichier (« Les réponses du propriétaire
(22/12/2026) »). Chacune change le travail ; le reste est tranché au §1.2.
**Ce cahier construit SES réponses.**

| v2 | la question (ses mots) | sa réponse, mot pour mot | recommandée ? | ce qu'elle construit |
|---|---|---|---|---|
| Q1 | Pendant l'essai, où pourra-t-on envoyer un devis d'essai à soi-même ? | « Seulement Opus Dev (Recommandé) » | oui | T28 : le bouton d'un devis d'essai n'existe que dans Opus Dev ; la question du frère ne se pose pas (§1.3) |
| Q2 | Opus doit-il garder une trace de vos envois ou de l'accord de votre client ? | « Rien n'est gardé (Recommandé) » | oui | aucune migration (§3.3 ne se construit pas) ; aucune donnée nouvelle (garantie 20) |
| Q3 | Si une pièce citée par le devis n'est plus dans Opus, que fait Opus ? | **« Il envoie sans elle »** | **non** (la recommandée : « Il bloque l'envoi ») | T29 et T31 : la pièce manquante est nommée dans le volet, en tête, avec sa raison, ce que son absence peut coûter et la suite ; l'artisan ouvre la feuille « quand même » s'il le veut ; le message ne la nomme pas ; le PDF du devis et une pièce trouvée mais fausse restent des refus ; T10 : un type hors liste est traité comme une absence |
| Q4 | Si l'attestation décennale du devis a expiré quand vous l'envoyez, que fait Opus ? | **« L'ancienne, avec une alerte »** | **non** (la recommandée : « Il ajoute la nouvelle ») | T7 : aucune lecture de « Mon entreprise » à l'envoi ; T30 : l'attestation du bloc part, avec une alerte avant la feuille, qui dit quoi faire ; T31 |
| Q5 | Opus doit-il proposer un court message avec les fichiers ? | « Oui, un message simple (Recommandé) » | oui | §4.5.5 ; si la sonde montre qu'une application perd un fichier à cause du message, le message est retiré pour cette application, et c'est dit |
| Q6 | Le formulaire de rétractation doit-il partir aussi en fichier à part ? | « Plus tard (Recommandé) » | oui | le formulaire reste dans le devis, seul sur sa dernière page (§10) |
| Q7 | Si une pièce est une photo et pas un PDF, que fait Opus ? | « Telle quelle (Recommandé) » | oui | la photo part telle qu'elle est rangée, avec le rappel `avisImage` (T10) |

**Ce que la v2 recommandait pour Q3 et Q4, et ce que la v3 en garde.** La v2
recommandait de bloquer, pour que le client ne reçoive jamais un devis
incomplet, et d'ajouter une attestation renouvelée. Le propriétaire a préféré
que le devis parte : un devis validé ne change plus ses pièces, et un refus y
est définitif (« faites un nouveau devis »). La v3 tient sa réponse en disant
TOUT à l'artisan avant la feuille (T31) — quelle pièce, pourquoi, ce que cela
peut coûter, quoi faire —, sans rien affirmer au client (le message ne nomme
pas une pièce absente). Ce qui n'est pas une absence reste un refus : un PDF
du devis introuvable ou coupé, une pièce trouvée mais différente de ce qui est
rangé. La question de droit reste au juriste (J-E3, J-E11, §9.3).

**Pourquoi Q2 et Q3 de la v1 avaient été fusionnées** : leurs réponses B
demandaient la même migration et la même table ; posées à part, elles
auraient laissé croire à deux chantiers. **Pourquoi la question du frère n'a
pas été posée** : avec Q1 = A, elle ne change rien (§1.3).

**Avant le commit des textes** (pas une décision de produit, mais des textes
qui l'engagent, comme le 16/12) : la phrase ajoutée à la CGU « Vos devis »
(que la v3 complète pour Q3 et Q4, §8.2) et celle ajoutée à la CGU « Bloquer
quelqu’un », mot pour mot, à approuver telles quelles.

---

## 3. Le découpage

### 3.1 2c-4a — la sonde (Opus Dev seulement, aucune donnée réelle)

> **Inchangé depuis la v2.** Q3 et Q4 ne touchent pas la sonde : elle ne
> prépare aucune pièce d'un devis (ses fichiers sont inventés, T26), ne lit
> aucun bloc et ne dit rien d'une attestation.

**But.** Mesurer sur l'iPhone, avant de construire l'écran, ce que rien ne
mesure ici :

- que `RNShare` est DANS Opus Dev, et que le paquet se charge (deux lignes
  distinctes : on ne confond plus « le module natif manque » et « le paquet
  JavaScript lève », M7) ;
- que la feuille s'ouvre avec plusieurs fichiers ; quelles actions elle
  propose (« Annoter » ?) ; ce que rend `success` pour chaque activité ;
- les noms reçus par Mail, Messages, AirDrop, WhatsApp, Fichiers ; un nom
  accentué ;
- l'effet d'un objet et d'un message ;
- **la règle d'effacement de T13**, jouée telle quelle (essai C) ;
- la réduction d'image proposée par Mail et le passage par un lien au-delà de
  20 Mo, sur de VRAIES photos de plusieurs Mo (essais D et E) ;
- **les erreurs exactes d'un téléchargement** sur l'iPhone (essai F) : un
  fichier servi par l'ordinateur, une adresse inconnue, le mode avion — les
  codes et messages bruts affichés, pour que la classification de T20 soit
  écrite sur des formes MESURÉES ;
- le poids reçu face au poids envoyé ; ce qui se passe si Opus passe en
  arrière-plan pendant un téléchargement.

**Ce qu'elle livre** (§4.2, §4.8) :

- l'enveloppe `src/lib/partage-devis.js` et son jumeau `.web.js` (la sonde,
  le chargement du paquet, `ouvrirLaFeuille`, §4.2.2), et sa place dans
  `verifier-imports` (l'enveloppe ouverte pour ce seul fichier ; les gardes de
  CTL-8) ;
- `src/lib/fichiers-envoi.js` et son jumeau (les fichiers préparés,
  `telecharger` dans sa forme finale, les effacements, §4.2.1) ;
- `src/lib/envoi-devis.js` réduit à `optionsDuPartage`, `ACTIVITES_EXCLUES`,
  `issueDuPartage` et `urlsPourLaFeuille` (purs, utiles à la sonde ; 2c-4b le
  complète) ;
- `src/lib/essai-du-partage.js`, Opus Dev seulement, chargé par
  `__DEV__ ? require('../lib/essai-du-partage') : null` (la forme que Metro
  retire du paquet publié, M0) ;
- dans « Mes devis » d'Opus Dev, sous les exemples : deux lignes d'état, six
  essais, une ligne de résultat ;
- **`effacerLesEnvois()` déjà branché** sur la sortie de « Mes devis », sur
  `deconnexion` et sur la purge du démarrage et de la connexion (T23) — la
  MÊME place qu'en 2c-4b, lue dans l'arbre (CTL-21).

**Ce qu'elle ne livre pas** : aucun bouton sur la fiche, aucun texte légal,
aucune `VERSION`, rien de la sonde dans le paquet publié. Le paquet
`react-native-share` n'entre pas encore dans le `.hbc` publié (seul un fichier
d'Opus Dev atteint l'enveloppe).

**Aucune migration, aucun paquet nouveau** : `git pull`, puis
`npx expo start -c`.

**Sa durée de vie** : la sonde est RETIRÉE dans le commit qui clôt son
diagnostic (la règle du compteur d'images du 17/10, CLAUDE.md « Les saccades
pendant l'ÉLAN du fil »), au plus tard avec 2c-4b, sauf décision écrite du
propriétaire de la garder (E23).

**Si la sonde dit « pas dans l'application »**, ou si la feuille ne s'ouvre
pas : 2c-4b s'arrête ; un cahier du plan B (§3.5) est écrit. **Si elle montre
qu'une application perd un fichier** quand un message l'accompagne : le
message est retiré pour tous (Q5), et c'est dit au propriétaire. **Si elle
montre qu'un effacement fait partir un message sans pièce** même avec la
règle de T13 : 2c-4b s'arrête sur ce point, et la règle est revue avec lui.

### 3.2 2c-4b — le geste

Une suite de commits, chacun envoyé aussitôt (la leçon du 16/12), dans cet
ORDRE (le premier est la condition des autres, CTL-1) :

1. **le corpus d'abord** : les variantes adverses (§6.2) entrent dans le
   corpus de B.15 (`CAS_A` de `verifier-apercu`) avec des chemins de pièces
   DISTINCTS ; `--figer` de B.15 n'AJOUTE que des cas (il refuse tout document
   changé) ; la référence des pages par la procédure en trois gestes (le
   fichier, la constante à `null`, `--figer-reference` et l'empreinte
   recopiée ; LU CLAUDE.md, « Les trois présentations du devis — étape M1 »),
   et celle des pages validées si K.1 bis compose le même corpus (à lire en
   construisant) ; et l'oracle des chemins, écrit en toutes lettres dans
   `verifier-devis`, juge la composition D'AVANT l'extraction. **Aucun
   document existant ne change** ; ce commit ne touche pas `src/` ;
2. **l'extraction** de `piecesCiteesParLaPage` (T8) : B.15, les deux
   références et H.6 identiques, aucun `--figer` ; l'oracle des chemins reste
   vert ;
3. **le pur** : `envoi-devis.js` complet (dont `voletApres`, `classerUnEchec`,
   `optionsDuPartage`, `alerteDecennale` et les manquantes de T29),
   `poidsLisible` déménagée ;
4. **le stockage et l'API** : `objetIntrouvable`, `adresseDUnePiece`,
   `lireUnePiece`, `adresseDuDocument` qui dit sa raison, `relireLeBloc` ;
5. **l'écran** : `FicheDevisValide.js`, `VoletEnvoi`, `BtnOutline` qui gagne
   `disabled`, `OpusApp` (purge, `proposerLeNomAgent`), les états d'exemple du
   volet (Opus Dev) ;
6. **les textes de l'application** : `devis.js` (quatre textes),
   `etapes-apercu.js` (les phrases de l'aperçu, E20) ;
7. **les textes légaux** (§8), APRÈS l'approbation des deux phrases des CGU,
   et la `VERSION` ;
8. **les contrôles** restants ; puis la relecture unique ; l'essai sur la
   vraie base (§6.10) ; le propriétaire : `git pull`, `npx expo start -c`, et
   les questions de §6.11.2.

Les parties pures (1 à 4) peuvent commencer dès 2c-4a envoyée. Ce qui dépend
de la sonde se règle avant le commit de l'écran : les identifiants exclus
(T6), le message (Q5), les noms accentués ou non (T10), le délai par fichier
(T21), la forme exacte des erreurs (T20).

### 3.3 La migration — elle ne se fait PAS (Q2 = A, 22/12)

Le propriétaire a répondu « Rien n'est gardé (Recommandé) » : rien de ce
paragraphe ne se construit. Il reste écrit pour le jour où la question
reviendrait.

Si le propriétaire veut une trace (la date et l'application) ou une case
d'accord : une table `devis_envois` (`devis_id`, `pro_id`, **`created_at`
posée par la base** et rangée dans `POSEES` de `verifier-remontee` — jamais
une colonne `envoye_le` que ce contrôle ne lirait pas, LU
`scripts/verifier-remontee.mjs:740-747` ; `activite` en texte BORNÉ en
longueur et en caractères, pas une liste fermée qui refuserait WhatsApp ; ou
`accord_le`) ; clé composée vers `devis` en `on delete cascade` ; RLS par
`mes_entreprises()` ; `revoke all … from anon` ; ni `truncate` ni
`references` ni `trigger` pour `authenticated` ; une politique d'insertion
seule, dont le `with check` exige un devis **`statut = 'remis'` de MES
entreprises** (une clé étrangère ne regarde pas la RLS : la leçon d'OP013) ;
un **plafond** par devis (le modèle d'OP017) ; sa clé dans `mes_donnees()`,
BORNÉE comme les autres parties remplies d'ailleurs (M1d) ; la table classée
dans « Ce que les autres voient de vous » (`verifier-legal`, LU
`scripts/verifier-legal.mjs:2755-2790`) ; l'essai `suppression-compte` élargi
(la cascade depuis `devis`) ; un essai SQL de plus dans la liste fermée de
`jouer-essais-sql.mjs`, et `FIGES` de `verifier-atelier` à 38 essais ; « Ce
que nous collectons », « Combien de temps » et la base légale dans
`legal.js`. Construite depuis `schema.sql`, simulée sur une imitation,
gardée par son md5, aucun ordre qui commence par `drop` ou `delete`,
**appliquée AVANT le `git pull` de 2c-4b**, Opus fermé sur les deux iPhone.
**Avec la réponse du 22/12, rien de tout cela.**

### 3.4 L'ordre de livraison, et les commits

1. **2c-4a** : un commit par étape finie, envoyé aussitôt ; aucun « NE PAS
   FAIRE git pull » (aucune migration). Le propriétaire : `git pull`,
   `npx expo start -c`, puis les questions de §6.11.1.
2. **2c-4b** : (aucune migration : Q2 = A) ; les commits de
   §3.2 ; la relecture unique sur l'ensemble ; l'essai sur la vraie base ;
   puis le propriétaire : `git pull`, `npx expo start -c`, et §6.11.2.
3. Le cahier v3 est archivé dans `docs/CAHIER-LOT-2C-4.md` à la fin de
   l'étape, tel qu'il a servi, avec en tête ce qui a changé depuis.

### 3.5 Le plan B, si `react-native-share` ne marche pas

Un petit module Expo local (`modules/`, du Swift qui ouvre un
`UIActivityViewController` avec des `NSURL` de fichiers), installé, puis
**une reconstruction d'Opus Dev** par le propriétaire (`eas build --profile
development`, depuis son PC, `eas-cli` mis à jour et relu avant), puis
seulement le code qui l'appelle (la règle des enveloppes). `expo-sharing`
n'est pas une issue (non installé, une seule adresse, DÉDUIT) ; le `Share` de
React Native non plus (une seule `url`, LU
`react-native/Libraries/Share/Share.js:124-160`). Un cahier à part, non
construit ici.

---

## 4. Ce qui se construit, fichier par fichier

### 4.1 Les fonctions PURES (des fichiers que `node` fait tourner)

#### 4.1.1 `src/lib/document-devis.js` — `piecesCiteesParLaPage(instantane)`

Extraite de `composerLeDocument` (T8), appelée par lui pour poser la ligne de
la décennale, les phrases des signes et celles des sous-traitants — **sans
changer un caractère d'aucun document** — et APRÈS le commit du corpus
(§3.2, étape 1).

```
piecesCiteesParLaPage(instantane) → Object.freeze({
  decennale: [                       // vide si la page ne pose pas LIGNE_DECENNALE
    { chemin, fin: 'AAAA-MM-JJ' },   // chaque décennale « valable » au jour
  ],                                 // de l'instantané (nature 'decennale', chemin écrit, fin ≥ i.jour),
                                     // dans l'ordre de l'instantané ; seulement si
                                     // engage_decennale !== false ET etatDeLAttestation === 'valable'
  signes: [                          // les signes RETENUS (la règle de document-devis.js:944-962),
    { id, intitule, organisme, chemin, fin, travaux: [clés] },   // dans l'ordre où la page les imprime
  ],                                 // seulement si droits.energie
  sousTraitants: [                   // ceux dont la page dit « son justificatif à annexer »
    { id, raisonSociale, siret, chemin /* ou null */, fin, travaux: [clés] },
  ],                                 // label_detient === true, valable pour ≥ 1 travail coché
})
```

`fin` est `valide_jusquau` de l'assurance figée (LU
`supabase/champs-instantane.json` ; la base la met dans l'instantané, LU
`supabase/schema.sql:16915-16920`) : l'alerte de T30 la compare au jour. La
v2 rendait aussi `assureur` et `contrat`, pour la règle du renouvellement :
Q4 = B la retire, et eux avec elle (un champ que personne ne lit est le
« bouton §18 »). Le jour est celui de l'INSTANTANÉ, jamais du
téléphone ; elle ne lit QUE l'instantané ; elle rend `Object.freeze`. La
preuve qu'elle ne change rien : B.15, les deux références des pages, H.6 —
identiques, sans `--figer` — ET l'oracle des chemins (§6.2), qui la jugeait
déjà AVANT, sur la composition d'avant (par les phrases et la ligne qu'elle
posait, rattachées aux chemins DISTINCTS des variantes).

#### 4.1.2 `src/lib/envoi-devis.js` (nouveau ; n'importe que des fichiers purs : `document-devis.js`, `devis.js`, `emetteur.js`, `types-fichiers.js`, `formats.js`, `erreurs.js`)

En 2c-4a, il naît avec `optionsDuPartage`, `ACTIVITES_EXCLUES`,
`issueDuPartage` et `urlsPourLaFeuille` seulement (l'enveloppe les importe) ;
2c-4b le complète.

**`TEXTES_DE_L_ENVOI`** — l'objet gelé des textes (§4.5.3), sa liste fermée.

**`piecesADonner(bloc)`** :

```
piecesADonner(bloc) →
  { ok: true,
    fichiers: [                                   // dans l'ORDRE de la page
      { genre: 'devis', espace: 'devis', chemin: '<pro>/<devis>.pdf', libelle,
        octetsAttendus: bloc.document_octets,
        empreinteAttendue: <bloc.document_etag sans guillemets, en minuscules, ou null> },
      { genre: 'decennale', espace: 'documents', chemin, libelle, rang, fin },  // 0, 1 ou plus (T9)
      { genre: 'signe', espace: 'documents', chemin, libelle, rang },
      { genre: 'sous_traitant', espace: 'documents', chemin, libelle, rang },
    ],
    sansFichier: [ { genre: 'sous_traitant', libelle } ],   // la page cite une pièce sans chemin : une manquante (T29)
  }
| { ok: false, raison: 'illisible' }   // bloc sans numéro valide, sans chemin de document,
                                       // ou un chemin hors du dossier de l'entreprise
```

- le chemin du devis est `<bloc.pro_id>/<bloc.devis_id>.pdf`, le seul que la
  fiche reconnaît comme rangé (LU `src/lib/devis.js:9646-9658`) ;
- **la garde des chemins (CTL-1)** : chaque chemin de pièce doit avoir la
  forme `^<bloc.pro_id>/[^/]+$` (un seul niveau, dans le dossier de
  l'entreprise — la contrainte des trois tables l'impose à l'écriture, LU
  `schema.sql:11310-11312`, `:11654-11656`, `:11832-11834`) ; sinon
  `{ ok: false, raison: 'illisible' }` ;
- `empreinteAttendue` vaut `null` si l'eTag n'a pas la forme d'un MD5
  (`/^[0-9a-f]{32}$/` une fois les guillemets retirés) ;
- les libellés sont les phrases DU VOLET (« l’attestation d’assurance
  décennale de l’entreprise »…), où le nom de l'assurance passe par la place
  `{assuranceDecennale}`, remplie par la porte des noms comme `LIGNE_DECENNALE`
  (LU `src/lib/document-devis.js:241`, `src/data/mentions-devis.js:248-256`) —
  `verifier-pieces` refuse ce nom écrit en dur dans une chaîne de `src/`
  (LU `scripts/verifier-pieces.mjs:136-163`, DROIT-M4).

**`alerteDecennale(fichiers, jour)`** (Q4 = B, T30) — `fichiers` : les
fichiers PRÉPARÉS de `preparerLEnvoi` (jamais les pièces du bloc : une
attestation finie ET introuvable n'est qu'une manquante) ; `jour` :
« AAAA-MM-JJ ». Parmi les fichiers `genre: 'decennale'`, ceux dont la `fin`
est AVANT le jour (`fin < jour` ; une fin égale au jour n'est pas passée — la
règle du rang 11 et d'`etatDeLAttestation`, LU `src/lib/devis.js:5101`) :

| les décennales préparées | rend |
|---|---|
| aucune, ou aucune finie | `null` |
| une seule, finie | `{ cle: 'avisDecennaleFinie', date: <sa fin>, quandMeme: true }` |
| plusieurs, toutes finies | `{ cle: 'avisDecennalesFinies', date: <la plus tardive>, quandMeme: true }` |
| plusieurs, certaines finies | `{ cle: 'avisDecennalesEnPartieFinies', date: null, quandMeme: false }` — une attestation en cours part aussi |

Elle rend `Object.freeze(…)` ou `null`, et ne lit QUE ses deux arguments. Le
jour est un OUTIL de la préparation (`jour()`, qui vaut `jourAParis(new
Date())` dans l'application, LU `src/lib/formats.js:506` : l'horloge du
téléphone, ramenée à l'heure de Paris) ; l'essai sur la vraie base le fixe
(DROIT-M13). La v2 avait ici `renouvellements(pieces, assurances, jour)` et
`decennaleFinie(pieces, jour)` (Q4 = A) : **retirées**, avec l'outil
`assurancesDuJour`.

**`typeTransmis({ type, chemin })`** — la liste FERMÉE de T10 :

| type relu | extension | libellé du volet | avis |
|---|---|---|---|
| `application/pdf` | `pdf` | PDF | — |
| `image/jpeg` | `jpg` | image JPEG | `avisImage` |
| `image/png` | `png` | image PNG | `avisImage` |
| `image/heic` | `heic` | image HEIC | `avisImage`, `avisFormatImage` |
| `image/webp` | `webp` | image WebP | `avisImage`, `avisFormatImage` |
| `image/gif`, `image/tiff` | `gif`, `tif` | image GIF, image TIFF | `avisImage`, `avisFormatImage` |
| autre (`image/svg+xml`, `image/bmp`, `application/octet-stream`…) ou vide | — | — | rend `null` → une manquante, raison `'type'` : ni signée, ni téléchargée (T10, T29) |

Le type relu manque, ou vaut `application/octet-stream` : on lit l'extension
du chemin rangé contre la MÊME liste (`.pdf`, `.jpg`, `.jpeg`, `.png`,
`.heic`, `.webp`, `.gif`, `.tif`, `.tiff`) ; rien ne correspond : `null`.
Jamais `typeDeFichier`, qui rend `jpg` faute de mieux (CTL-16).

**`nomDuFichier({ numero, genre, rang, plusieurs, extension, essai })`** —
en ASCII, jamais un chemin, jamais un identifiant, jamais le nom du client :

| genre | nom |
|---|---|
| devis | `Devis DEV-2026-0002.pdf` ; le BLOC dit `essai` : `Devis DEV-2026-0002 (essai).pdf` |
| décennale | `Devis DEV-2026-0002 - Attestation decennale.<ext>` ; plusieurs : `… decennale 1.<ext>`, `… 2.<ext>` |
| signe | `Devis DEV-2026-0002 - Justificatif label 1.<ext>`, dans l'ordre de la page |
| sous-traitant | `Devis DEV-2026-0002 - Justificatif label sous-traitant 1.<ext>` |

L'unicité se vérifie sur la liste ENTIÈRE des noms (deux noms égaux :
`{ ok: false }`, jamais un téléchargement). Le numéro a la forme
`FORME_DU_NUMERO_VALIDE` (LU `document-devis.js:552`), sinon `illisible`.
(« decennale » sans accent : l'ASCII, T10 ; la sonde mesure un nom accentué,
et la décision se prend sur sa réponse.)

Les noms sont donnés à l'étape 8 de `preparerLEnvoi`, au devis et aux seules
pièces que la liste a TROUVÉES (et d'un type transmis) : une manquante n'a
pas de nom (T29). Une pièce qui disparaît ENTRE la liste et son
téléchargement — une course de quelques secondes, qui demande qu'un AUTRE
que l'artisan la retire (T29) — devient manquante après avoir reçu son nom :
la numérotation garde alors un trou (« … label 2 » sans « … label 1 »).
DÉDUIT, et sans danger : le volet et le message nomment les fichiers
réellement préparés.

**`urlsPourLaFeuille(attendus, presents, dossier)`** — `attendus` : les noms
des fichiers préparés ; `presents` : les noms réellement trouvés dans le
dossier au moment de l'appui. Rend les adresses `file://` RECONSTRUITES depuis
`dossier` et les noms attendus, ou `null` si un nom manque, si un nom présent
n'est pas attendu, si la liste est vide, ou si `dossier` n'est pas sous
`devis-envois/` (m3 : le natif saute en silence une adresse qu'il ne sait pas
convertir, LU `RNShare.mm:208-212` — Opus compare donc les noms AVANT, et
l'enveloppe recompte après conversion). C'est la seule source de `urls`.
`attendus` ne porte que les fichiers PRÉPARÉS : jamais le nom d'une
manquante (T29) — sinon la feuille ne s'ouvrirait jamais
(`fichiers_absents`).

**`optionsDuPartage({ urls, objet, message })`** — rend EXACTEMENT
`{ urls, failOnCancel: false, excludedActivityTypes: ACTIVITES_EXCLUES }`,
plus `subject` et `message` quand ils ne sont pas vides ; aucune autre clé.
**`ACTIVITES_EXCLUES`** — `Object.freeze` des identifiants de T6.

**`issueDuPartage(r, erreur)`** — `{ genre: 'termine', activite }` |
`{ genre: 'ferme' }` | `{ genre: 'erreur' }`. `r.success === true` →
`termine` ; `r.success === false` (avec ou sans `dismissedAction`) → `ferme` ;
une erreur → `erreur`. **Plus de branche « User did not share »** (CTL-6) :
`failOnCancel: false` est tenu par l'égalité profonde d'`optionsDuPartage`.
`activite` n'est JAMAIS affichée (c'est un identifiant iOS) : elle ne sert
qu'aux réponses de la sonde.

**`classerUnEchec(e, etape)`** — la règle de T20, écrite une fois :

| étape | l'erreur | classe |
|---|---|---|
| `liste`, `signature`, `relecture` (des appels `fetch` de supabase-js) | `estUnProblemeDeReseau(e)` (LU `src/lib/erreurs.js:852-866` : la forme `fetch failed:` d'Expo) | `reseau` |
| `signature` | `objetIntrouvable(e)` | `absent` |
| toute étape | `e.name === 'AbortError'` | `annule`, avec sa raison (`abandon`, `delai`, `arriere_plan`) |
| `telechargement` | le message contient « already exists » ou le code de `DestinationAlreadyExists` (à MESURER par la sonde) | `inattendu` |
| `telechargement` | `/response has status (4\d\d)/` (LU `FileSystemDownload.swift:139-141`) | `refuse` |
| `telechargement` | tout autre rejet (le message traduit par iOS, illisible par règle) | `telechargement` |
| toute autre | — | `inattendu` |

Elle LIT `e.message` (pour classer) et ne le rend jamais : c'est la seule
lecture de `.message` permise dans les trois fichiers de l'envoi (CTL-5).

**`delaiPour(octets)`** — `30 000 + Math.ceil(octets / 100 000) × 1 000`
millisecondes ; `octets` inconnu : 30 000 (T21). **`avancementLisible(n, total,
ecrits, attendus)`** — « Fichier % sur % — % sur % » par `poidsLisible`.

**`contenuDuVolet(etat)`** — ce que le volet affiche pour chaque étape
(`preparation`, `pret`, `refus`, `feuille`, `fini`) : titre, sous-titre,
phrases, lignes de la liste, avis, boutons du pied — tous tirés de
`TEXTES_DE_L_ENVOI` (ou de `TEXTES_DE_LA_VALIDATION`), remplis par
`remplirTexte` avec des valeurs du BLOC ou de la mesure, jamais d'une erreur.
Règles qu'elle tient : le bloc dit `essai` → `titreEssai`, `essai`, et ni
`accord`, ni `neuf`, ni `labelAvantSignature`, ni les deux phrases du coût
de T29 (v3 : comme `accord`, ce sont des phrases de droit, E10) ; sinon `titre`, `accord`
toujours (T24), `neuf` si `chantier_neuf_conso` est vrai dans le bloc,
`labelAvantSignature` si la page porte un justificatif de label, qu'aucun ne
manque, et que la réponse valable n'est pas « pour son entreprise » (T25) ; **un texte qui dit
« Réessayez » porte le bouton `reessayer`, et inversement** (T27) ;
« Rouvrir la feuille de partage » dans toute issue `fini` dont les fichiers
sont là (E17).

**v3 (T29, T30, T31)** — en `pret`, les ALERTES viennent EN TÊTE, juste
après `titre` (ou `titreEssai`) et `sousTitre`, avant `corps` : d'abord les
manquantes (`manquanteUne` ou `manquantesPlusieurs` ; une ligne par
manquante, `manqueDecennale`, `manqueSigne` ou `manqueSousTraitant`, suivie
de SA raison, `raisonIntrouvable`, `raisonSansFichier` ou `raisonType` ;
hors essai, la phrase du coût de chaque genre présent, UNE fois —
`coutDecennaleManquante` si une attestation manque, `coutLabelManquant` si
un justificatif de signe ou de sous-traitant manque — ; puis
`suiteManquantes`), ensuite l'alerte d'`alerteDecennale` (sa clé, sa
date). Le bouton du pied est `ouvrirQuandMeme` si une manquante existe ou
si `alerte.quandMeme`, et `ouvrir` sinon. La phrase ANNONCÉE (`annonce`)
est la première alerte s'il y en a une, sinon `titre` ou `titreEssai`.
Aucune alerte ne dit « Réessayez ». Et **chaque clé de
`TEXTES_DE_L_ENVOI` est rendue par au moins un cas** des contrôles (§6.2) :
une clé que rien ne rend est le « bouton §18 ».

**`messageDAccompagnement({ numero, jour, entreprise, fichiers, essai })`**
(Q5 = A) — `{ objet, message }`, §4.5.5. `fichiers` : les fichiers PRÉPARÉS
seulement ; il ne reçoit JAMAIS les manquantes (T29, garantie 28).

**`voletApres(etat, evenement)`** — la machine d'états de T22 :

| état | événement | état suivant | ordres |
|---|---|---|---|
| repos | appui « Envoyer » (verrou local libre) | `preparation` (nouveau jeton) | prendre le verrou local ; effacer `echec` et `echecDocument` (E21) ; lancer la préparation |
| repos | appui « Envoyer » (verrou local pris) | repos | aucun (le bouton est désactivé : ce cas ne vient que d'un double appui) |
| `preparation` | avancement (même jeton) | `preparation` | afficher l'avancement |
| `preparation` | préparation rendue (même jeton) | `pret` / `refus` | rendre le verrou local ; `retour.annoncer` (la phrase `annonce` de `contenuDuVolet` : en `pret`, la première alerte s'il y en a une, sinon le titre ; en `refus`, la phrase du refus) ; `retour.avertissement()` si `pret` porte une alerte (T31), `retour.echec()` sur un refus ; sur `absent` (le PDF du devis) : relire la fiche |
| `preparation` | préparation rendue (autre jeton) | inchangé | effacer SON dossier s'il en a un |
| `preparation` | « ‹ Devis » | repos | abandonner (le signal) ; rendre le verrou local ; rendre le verrou du devis (une fois) ; effacer le dossier en cours |
| `preparation` | arrière-plan | `refus` (`refusArrierePlan`) | abandonner ; rendre les deux verrous ; effacer |
| `pret` | appui « Ouvrir » (`feuilleEnCours` libre) | `feuille` | prendre `feuilleEnCours` ; relire la génération : changée → `refus` (`refusInattendu`) et effacer ; sinon ouvrir la feuille ; `retour.decision()` |
| `pret` / `fini` | « ‹ Devis » | repos | rien d'effacé (les fichiers restent, T13) |
| `feuille` | feuille rendue (même jeton) | `fini` | rendre `feuilleEnCours` |
| `feuille` | feuille rendue (autre jeton) | inchangé | aucun |
| `feuille` | « ‹ Devis » | repos | rendre `feuilleEnCours` (la promesse pendante n'est plus attendue) |
| `fini` | appui « Rouvrir la feuille » | `feuille` | comme « Ouvrir » ; fichiers absents → `refus` (`fichiersAbsents`) |
| `refus` | appui « Réessayer » | `preparation` (nouveau jeton) | comme « Envoyer » |
| `refus` | « ‹ Devis » | repos | aucun |
| tout état | démontage | — | abandonner ; rendre les deux verrous et `feuilleEnCours` ; effacer les fichiers préparés |

`verifier-devis` la fait tourner sur TOUTES les suites de deux à quatre
événements (§6.2), et exige notamment : jamais `feuille` sans un appui
« Ouvrir » ou « Rouvrir » juste avant ; jamais le verrou local tenu en `pret`,
`feuille` ou `fini` ; un résultat d'un autre jeton ne change jamais l'état.

**`preparerLEnvoi(outils)`** — la chaîne, sur le modèle de
`rangerDepuisLaFiche` (LU `src/lib/validation-devis.js:765-842`) : rien de
React, tous ses outils injectés (`plateforme`, `demonstration`,
`partageDansLApplication`, `essaiPermis`, `devisId`, `proId`, `relireLeBloc`,
`verrou`, `effacerLesEnvois`, `generation`, `jour`,
`lireUnePiece`, `relireLeDocument`, `adresseDuDocument`, `adresseDUnePiece`,
`dossierDUnEnvoi`, `telecharger`, `tailleDe`, `empreinteDe`,
`effacerLeDossier`, `signal`, `surAvancement`) — une liste FERMÉE, où aucun
outil ne lit « Mon entreprise » (T7 ; la v2 y avait `assurancesDuJour`).
**Elle ne lève jamais** : tout
est dans un `try` / `catch` / `finally`. Après CHAQUE `await`, si `signal`
est abandonné, elle efface ce qu'elle a créé et rend `{ genre: 'abandonne' }`
sans rien écrire d'autre. Dans l'ordre :

1. `plateforme !== 'ios'` ou démonstration → `{ genre: 'indisponible' }` ;
   `partageDansLApplication()` faux → `{ genre: 'module_absent' }` (rien
   n'est appelé : le bouton n'existe pas dans ces deux cas, ce sont des
   gardes) ;
2. `verrou.prendre(devisId)` — sinon `{ genre: 'occupe' }` (`gesteEnCours`) ;
   un `rendreUneFois` est créé, partagé avec l'abandon (T4) ;
3. `relireLeBloc()` (le bloc et les quatre colonnes du numéro, sous délai,
   CTL-17) → réseau prouvé : `refusReseau` ; OP027 ou devis absent :
   `refusDevisDisparu` ; autre : `refusBloc` (« Réessayer ») ;
4. `piecesADonner(bloc)` → `illisible` : `refusBlocIllisible` ; chaque entrée
   de `sansFichier` devient une manquante, raison `'sans_fichier'` (T29 ; la
   v2 en faisait le refus `refusPieceSansFichier`) ; le bloc dit `essai` et
   `essaiPermis` est faux : `essaiAilleurs` (une garde) ;
5. `effacerLesEnvois()` (la purge), puis `generation()` lu
   (`generationDesFichiers`, le compteur que la déconnexion monte depuis 4b,
   LU `src/lib/devis-pdf.js:196-262` ; la purge ne le monte pas) ;
6. (la v2 relisait ici « Mon entreprise » pour une attestation renouvelée,
   Q4 = A : **retiré** — Q4 = B, aucune lecture ; l'alerte de T30 se calcule
   à l'étape 13, sur les fichiers préparés) ;
7. pour chaque pièce de `documents` : `lireUnePiece(chemin)` → échec : réseau
   prouvé `refusReseau`, sinon `refusInattendu` ; objet absent : une
   manquante, raison `'introuvable'` ; `typeTransmis` nul : une manquante,
   raison `'type'` — ni l'une ni l'autre n'est signée ni téléchargée (T29,
   T10) ; pour les autres, on garde `octets`, `etag` (MD5 ou `null`), `type` ;
8. `dossierDUnEnvoi()` ; les noms (`nomDuFichier`) du devis et des pièces
   TROUVÉES — une manquante n'a pas de nom —, uniques sinon `refusInattendu` ;
9. le devis : `adresseDuDocument` → `{ ok: false, raison: 'absent' }` :
   `documentAbsentEnvoi`, et l'ordre de relire la fiche ; `'reseau'` :
   `refusReseau` ; autre : `refusInattendu`. Puis `telecharger(url, dossier,
   nom, { signal, delai: delaiPour(bloc.document_octets), onProgress })` →
   un échec classé `annule` (délai) : `refusLent` ; `annule` (arrière-plan) :
   `refusArrierePlan` ; `inattendu` : `refusInattendu` ; tout autre (`refuse`,
   `telechargement`) : **la LISTE du dossier du devis est relue**
   (`relireLeDocument`, LU `api.js:4252-4270`) → objet absent :
   `documentAbsentEnvoi` (et relire la fiche) ; présent :
   `refusTelechargement` ; la liste échoue, réseau prouvé : `refusReseau`.
   Téléchargé : `tailleDe` ≠ `document_octets` → `refusDocumentDifferent` ;
   `empreinteAttendue` nulle → l'avis `avisEmpreinte` ; sinon `empreinteDe`
   ≠ → `refusDocumentDifferent`. **Le PDF reste un refus dans tous ces cas**
   (T29) : sans lui, il n'y a rien à envoyer ;
10. chaque pièce TROUVÉE, dans l'ordre de la page : `adresseDUnePiece` →
    `absent` : une manquante, raison `'introuvable'`, et rien n'est
    téléchargé ; `'reseau'` : `refusReseau` ; autre : `refusInattendu`. Puis
    le téléchargement, par sa propre adresse signée NEUVE et son délai :
    `annule` (délai) → `refusLent`, (arrière-plan) → `refusArrierePlan` ;
    `inattendu` → `refusInattendu` ; tout autre échec → la LISTE de son
    dossier est relue (`lireUnePiece`) : absente → une manquante, raison
    `'introuvable'` (`telecharger` a déjà effacé sa cible) ; présente →
    `refusTelechargement` ; la liste échoue, réseau prouvé → `refusReseau`,
    sinon `refusInattendu`. Téléchargée : comparée à l'objet relu à
    l'étape 7 — taille ou MD5 différents → `refusPieceDifferente` (**un
    refus** : une pièce trouvée mais fausse n'est pas une pièce absente,
    Q3 = B ne le change pas) ; MD5 inconnu → l'avis `avisEmpreinte` ;
11. `finally` : `rendreUneFois()` ;
12. `generation()` relu : changé → `effacerLeDossier(dossier)` et `{ genre:
    'interrompu' }` (muet : la fiche est démontée) ;
13. `alerteDecennale(fichiers, jour())` (T30) ; puis `{ genre: 'pret',
    dossier, fichiers: [{ …, nom, octets, type }], manquantes: [{ genre,
    libelle, raison }], alerte, poidsTotal, avis }` — `fichiers` et
    `manquantes` dans l'ORDRE de la page ; `alerte` est la sortie
    d'`alerteDecennale` (ou `null`).

Tout refus efface le dossier ; une manquante n'efface rien (elle n'a jamais
eu de fichier dans le dossier, ou `telecharger` a effacé le sien). Les
**avis** (aucun ne bloque, aucun ne change le bouton) : `avisImage`,
`avisFormatImage` (T10), `avisPoids` (le total des fichiers PRÉPARÉS dépasse
20 971 520 octets), `avisEmpreinte` (T11). Les **alertes** (aucune ne bloque
non plus, mais elles viennent en tête et peuvent changer le bouton, T31) :
les manquantes (T29) et l'alerte de la décennale (T30). La v2 avait aussi
`avisDecennaleRenouvelee` : retiré (Q4 = B).

**Les manquantes d'une même préparation**, dans l'ordre de la page, gardent
chacune son genre, son libellé (tiré du BLOC : l'intitulé du signe, la
raison sociale du sous-traitant, jamais un chemin ni un SIRET) et sa raison.
Une préparation où TOUTES les pièces manquent est un `pret` comme un autre :
le PDF seul, et les alertes.

#### 4.1.3 `src/lib/types-fichiers.js` — `poidsLisible`

Déménagée de `src/screens/ConversationScreen.js:22-26`, au caractère près ;
`ConversationScreen` l'importe de là.

### 4.2 Les deux fichiers qui touchent le téléphone

**Pourquoi deux** : `OpusApp` doit pouvoir effacer les fichiers préparés dès
2c-4a (purge, déconnexion) SANS faire entrer `react-native-share` dans le
paquet publié — un `require` dans une fonction suffit à ce que Metro range le
paquet dès que le fichier est atteint (DÉDUIT de la règle M0 et de la mesure
de la lecture « module »). D'où : les FICHIERS dans un fichier, la FEUILLE dans
l'enveloppe.

#### 4.2.1 `src/lib/fichiers-envoi.js` (et `.web.js`) — les fichiers préparés

N'importe que `expo-file-system` et des fichiers purs. Exports :

| fonction | contrat |
|---|---|
| `dossierDUnEnvoi()` | `Paths.cache/devis-envois/<nouvelIdentifiant()>/`, créé `{ intermediates: true, idempotent: true }` ; rend son `uri` |
| `telecharger(url, dossier, nom, { signal, delai, onProgress })` | un `AbortController` local, abandonné au délai (raison `delai`) ou quand `signal` l'est (sa raison), passé à `File.downloadFileAsync(url, new File(dossier, nom), { signal, onProgress })` (LU `File.ts:315-370`) ; `onProgress` limité à un appel toutes les 500 ms ; rend `{ ok: true, uri, octets }` (la taille du `File` rendu) ou `{ ok: false, erreur }` (l'erreur brute, que la chaîne classe par `classerUnEchec`) ; efface sa cible en cas d'échec ; ne lève jamais |
| `tailleDe(uri)`, `empreinteDe(uri)` | `new File(uri).size` ; `new File(uri).md5` (synchrone, hexa minuscule, LU `NativeFileSystem.types.ts:300-302`), ou `null` |
| `nomsDans(dossier)` | les noms des fichiers du dossier (pour `urlsPourLaFeuille`) |
| `effacerLesEnvois()` | tout `Paths.cache/devis-envois/` ; ne lève jamais ; rend le nombre d'entrées ; ne monte AUCUN compteur |
| `effacerLeDossier(uri)` | un seul dossier, SEULEMENT si son chemin est `…/devis-envois/<un identifiant>/` exactement (aucun `..`, aucun autre niveau) ; sinon rien |

Le jumeau `.web.js` : les mêmes noms ; `dossierDUnEnvoi` et `telecharger`
rendent `{ ok: false }` ; les effacements rendent 0. Les importeurs écrivent
`'../lib/fichiers-envoi'` sans extension.

#### 4.2.2 `src/lib/partage-devis.js` (et `.web.js`) — l'enveloppe

Le SEUL fichier qui charge `react-native-share` :

```js
import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';
import { File } from 'expo-file-system';
import { optionsDuPartage, issueDuPartage, urlsPourLaFeuille } from './envoi-devis.js';
import { nomsDans } from './fichiers-envoi';

/* LA SONDE (T1) : le module natif est-il dans cette application ?
   Ne charge pas le paquet. */
export function partageDansLApplication() {
  if (Platform.OS !== 'ios') return false;
  return requireOptionalNativeModule('RNShare') !== null;
}

let cache;
function moduleDePartage() {
  if (cache !== undefined) return cache;
  cache = null;
  if (!partageDansLApplication()) return null;
  try {
    cache = require('react-native-share').default || null;   // la 1re instruction du try
  } catch (e) {
    cache = null;
  }
  return cache;
}
```

| fonction | contrat |
|---|---|
| `partageDansLApplication()` | la sonde ; lue au RENDU de la fiche (elle ne charge pas le paquet, E14) |
| `paquetCharge()` | `moduleDePartage() !== null` ; appelé par la sonde de 2c-4a (sa seconde ligne) et au geste |
| `ouvrirLaFeuille({ dossier, attendus, objet, message })` | relit `nomsDans(dossier)` ; `urlsPourLaFeuille` → `null` : `{ genre: 'fichiers_absents' }` sans rien appeler ; vérifie que chaque `File` existe ; paquet absent : `{ genre: 'erreur' }` ; appelle **`Share.open(optionsDuPartage({ urls, objet, message }))`** — UN argument, aucune propagation, UN seul appel à `open` dans le fichier ; rend `issueDuPartage(r)` ou `issueDuPartage(null, e)` ; ne lève jamais ; **peut ne jamais rendre la main** (quatre cas du natif) : la machine d'états ne compte pas dessus |

Le jumeau `partage-devis.web.js` : les mêmes noms, aucun `require` du paquet,
`partageDansLApplication()` et `paquetCharge()` faux, `ouvrirLaFeuille` rend
`{ genre: 'erreur' }`. Ses exports égalent ceux de `partage-devis.js`
(`verifier-imports` les compare, CTL-8). Importé SANS extension (K12).

### 4.3 `src/lib/storage.js` et `src/lib/api.js`

| fonction | contrat |
|---|---|
| `objetIntrouvable(e)` (`storage.js`, exportée) | la règle de `logoIntrouvable` (LU `src/lib/storage.js:321-327`), écrite une fois ; `logoIntrouvable` l'appelle |
| `lireUnePiece(chemin)` | `storage.from('documents').list(dossier, { search: nom, limit: 10 })`, le dossier et le nom tirés du chemin, l'objet retenu par ÉGALITÉ de nom, 10 s (`avecDelai`, et le `signal`) ; rend `{ ok: true, objet: { octets, etag, type } \| null }` ou `{ ok: false, erreur }`. Démonstration : `{ ok: false }` |
| `adresseDUnePiece(chemin)` | `avecDelai(adresseTemporaire(chemin, 60, 'documents'), …)` — la forme EXACTE, figée (CTL-7) ; `{ ok: true, url }` ou `{ ok: false, raison: 'absent' \| 'reseau' \| 'autre' }` par `classerUnEchec(e, 'signature')` |
| `adresseDuDocument(proId, devisId)` | sa forme inchangée (`adresseTemporaire(cheminDuDocument(…), 60, 'devis')`), mais elle rend désormais `{ ok: false, raison }` au lieu de `{ ok: false }` pour toute erreur (LU `api.js:4289-4299`) ; « Rouvrir » et l'envoi lisent la raison |
| `relireLeBloc(devisId)` | la lecture existante de la fiche (`unDevisValide`, le bloc et les quatre colonnes), sous délai |
| (v2 : les assurances du jour, Q4 = A) | **retiré** (Q4 = B) : le chemin de l'envoi n'appelle pas `monEmetteur` (LU `api.js:2243-2332`), et un contrôle le tient (§6.2) |

`list` sur `documents` devient une SECONDE permission nommée dans
`verifier-stockage` (`lireUnePieceSupabase`, une seule fois dans `src/`). La
lecture passe la RLS « lecture de mes documents » (son dossier seulement, LU
`schema.sql:1553-1615`).

### 4.4 `src/lib/devis-pdf.js` — « Rouvrir le document » (T12)

`ouvrirLeDocumentRange({ url, devisId, octetsAttendus, empreinteAttendue,
signal })` : un délai (`delaiPour`) et l'abandon au démontage ; la taille ET
le MD5 comparés (MD5 absent : la taille et l'avis) ; un écart rend
`raison: 'different'` ; un téléchargement échoué rend `raison:
'telechargement'` avec l'erreur brute. **La fiche** : sur `adresseDuDocument`
→ `absent`, ou sur un téléchargement échoué dont la LISTE dit l'objet absent,
elle se RELIT (`setRelire`), ce qui fait apparaître « Ranger le document »
(LU `src/lib/devis.js:9652` : objet absent → `a_ranger`), et affiche
`documentAbsent` (existante, LU `src/lib/devis.js:9175` : « … touchez
« Ranger le document ». ») — désormais vraie, puisque la relecture montre ce
bouton ; aucune clé nouvelle dans `TEXTES_DE_LA_VALIDATION` ; sur
`different` : `refusDocumentDifferent` et « Réessayer » ; sur réseau prouvé :
`telechargementImpossible` (existante). Le bloc `try` de `rouvrir`, figé par
F.8 (LU `scripts/verifier-devis.mjs:20671-20760`), change EN LE DISANT.

### 4.5 L'écran : `src/screens/FicheDevisValide.js`, `src/components/VoletEnvoi.js`, `src/components/ui.js`

#### 4.5.1 Le bouton, sur la fiche

Dans la branche du document `range` (LU `FicheDevisValide.js:165-177`), dans
cet ORDRE de décision (E15), lu au rendu :

| condition (la première qui vaut) | ce que la fiche montre |
|---|---|
| navigateur ou Android | la phrase `ouvrirSurIphone` (existante), puis `surIphone` ; AUCUN bouton |
| démonstration | `documentEnDemonstration` à la place de « Rouvrir » (E16), `demonstration` à la place de l'envoi |
| `partageDansLApplication()` faux | « Rouvrir le document », et `moduleAbsent` à la place de l'envoi (E14) |
| le bloc dit `essai` et ce n'est pas Opus Dev (`!__DEV__`) | « Rouvrir le document », et `essaiAilleurs` à la place de l'envoi (T28) |
| sinon | `BtnMain` **« Envoyer à votre client »**, puis `BtnOutline` « Rouvrir le document » (T18) |

Et dans la branche `a_ranger` : `ficheARanger` gagne sa phrase « Pour
l’envoyer à votre client, rangez-le d’abord. » (E19).

**`BtnOutline` gagne `disabled`** (opacité 0,6, `aria-disabled`,
`accessibilityState={{ disabled }}`, comme `BtnMain`, LU `ui.js:502-524`) ;
le contrôle des cibles le lit. Pendant TOUT geste de la fiche (`geste`,
`occupe`, la préparation de l'envoi), les deux boutons du document sont
désactivés, et « Rouvrir le document » dit « Téléchargement du document… »
pendant son téléchargement (E4) — un texte de `TEXTES_DE_L_ENVOI`
(`rouvrirEnCours`).

La fiche ne reçoit AUCUNE prop nouvelle (B.4 ter fige les cinq, LU
`scripts/verifier-devis.mjs:18517`).

#### 4.5.2 Le volet « Envoyer à votre client »

Un état local `envoi`, piloté UNIQUEMENT par `voletApres` (T22) ; quand il
n'est pas au repos, la fiche rend `VoletEnvoi` À LA PLACE de son contenu :

- en haut, la barre « ‹ Devis » existante (44 points, LU
  `FicheDevisValide.js:484`), **toujours active** ;
- au milieu, un `ScrollView` (gouttière dans `contentContainerStyle`) qui
  porte les phrases et la liste ;
- **en bas, un PIED fixe, hors du `ScrollView`**, qui porte les boutons de
  l'étape (E9) : le bouton d'action est toujours atteint sans défiler.

`VoletEnvoi` est un composant de PRÉSENTATION pur : ses props sont
`contenuDuVolet(envoi)` et les gestionnaires ; il ne compose aucun texte et
ne contient aucun littéral de texte dans son JSX (CTL-5).

| étape | ce que dit le volet | pied | « ‹ Devis » |
|---|---|---|---|
| `preparation` | `preparation`, une roue (`accessibilityState={{ busy: true }}`), l'avancement | aucun bouton | abandonne (T21) |
| `pret` | `titre` ou `titreEssai`, `sousTitre`, **puis, s'il y en a, les ALERTES en tête** (les manquantes, leur coût hors essai et leur suite ; l'alerte de la décennale — T29, T30, T31), puis `corps`, `essai` / `accord` / `neuf` / `labelAvantSignature` (§4.1.2), `listeTitre`, une ligne par fichier préparé, les avis | `BtnMain` `ouvrir`, ou **`ouvrirQuandMeme`** quand une alerte le demande (T31) ; `BtnOutline` `annuler` | revient (rien d'effacé, T13) |
| `refus` | la phrase du refus | `reessayer` si la phrase dit « Réessayez » ; `revenir` | revient |
| `feuille` | `feuilleDemandee` (lisible seulement si la feuille ne s'est pas présentée) | aucun bouton | revient (la promesse n'est plus attendue) |
| `fini` | `termine`, `ferme` ou `erreurFeuille` | `rouvrirFeuille` (fichiers là) ; `revenir` | revient |

Règles :

- **rien ne part sans deux appuis** : la préparation part de l'appui sur
  « Envoyer à votre client » (ou « Réessayer »), `ouvrirLaFeuille` de l'appui
  sur « Ouvrir » ou « Rouvrir la feuille », et de NULLE PART ailleurs —
  vérifié par une lecture TRANSITIVE de l'arbre (§6.2) ;
- **les verrous** : ceux de T4, ordonnés par la machine d'états ;
- **un résultat qui arrive après « ‹ Devis » ou après le démontage** ne change
  rien (le jeton) ; s'il porte un dossier, il est effacé ;
- **`AppState`** : passer en arrière-plan pendant la `preparation` envoie
  l'événement « arrière-plan » (T21) ; pendant `feuille`, rien (c'est la
  feuille qui couvre l'écran) ;
- les textes passent TOUS par `contenuDuVolet` ; aucun `e.message` ;
- VoiceOver : chaque changement d'étape s'annonce par `retour.annoncer`
  (la phrase principale), **sauf l'étape `feuille`** (la feuille s'annonce
  elle-même, E12) ; en `pret`, la phrase principale est la PREMIÈRE alerte
  quand il y en a une (T31) ; les boutons ont leur nom ; la liste est du texte, une
  ligne par fichier ;
- cibles : `BtnMain` et `BtnOutline` à `minHeight: TOUCHE` (LU
  `src/components/ui.js:1037-1047`) ;
- la vibration : `retour.decision()` à l'appui sur « Ouvrir la feuille de
  partage » (ou « … quand même ») ; `retour.echec()` sur un refus ;
  `retour.avertissement()` quand `pret` arrive avec une alerte (T31 ;
  « une donnée manquante », LU `src/lib/retour.js:98-105`) ; rien sur
  `termine`.

**Tout appel d'une chaîne par la fiche est dans le bloc `try` d'une
instruction qui a un `catch`** (M4) : `preparerLEnvoi`, `ouvrirLaFeuille`,
et — défaut EXISTANT, corrigé dans ce lot — `rangerDepuisLaFiche` (LU
`FicheDevisValide.js:290-312` : un `try … finally` sans `catch`, alors que
`rangerDepuisLaFiche` lève quand il lui manque un outil, LU
`src/lib/validation-devis.js:765-770` — la forme exacte du défaut
« il manque devisId » du 21/12).

#### 4.5.3 Les textes, mot pour mot

`%` = une place remplie par `remplirTexte` (LU `src/lib/devis.js:9192-9195`) ;
`{assuranceDecennale}` = la place remplie par la porte des noms de pièces
(DROIT-M4). Écrits par Claude, **à montrer au propriétaire**. Chacun affirme
ce que dit sa source, et passe la règle de vocabulaire de 2c-4 (§8.3).

| clé | texte | d'où vient ce qu'il affirme |
|---|---|---|
| `bouton` | Envoyer à votre client | Q1 du 10/12 |
| `surIphone` | Pour l’envoyer à votre client, ouvrez ce devis dans Opus sur votre iPhone. | la feuille multi-fichiers n'existe que là (§4.10) ; c'est l'artisan qui envoie (DROIT-M1) |
| `demonstration` | En démonstration, l’envoi d’un devis n’est pas possible. | `adresseDuDocument` en démonstration (LU `api.js:4289-4290`) |
| `documentEnDemonstration` | En démonstration, le document d’un devis ne s’ouvre pas. | idem (E16) |
| `moduleAbsent` | Cette version d’Opus ne sait pas encore préparer l’envoi d’un devis : mettez Opus à jour. | la sonde rend `null` |
| `essaiAilleurs` | Ce devis a été validé pendant l’essai d’Opus : son envoi n’est possible que dans Opus Dev, l’application d’essai. | T28 (Q1 = A) |
| `rouvrirEnCours` | Téléchargement du document… | E4 |
| `preparation` | Préparation du document et des pièces… | — |
| `avancement` | Fichier % sur % — % sur % | `onProgress` (T21) |
| `titre` | Envoyer ce devis à votre client ? | — |
| `titreEssai` | Essayer l’envoi de ce devis ? | E10 |
| `sousTitre` / `sousTitreSansClient` | Devis % · % / Devis % | le numéro, puis le client tel que le BLOC le nomme |
| `manquanteUne` | Une pièce que cite ce devis n’a pas pu être préparée : elle ne sera pas dans la feuille de partage. | v3, T29 (Q3 = B) ; la première alerte, en tête du volet (T31) |
| `manquantesPlusieurs` | % pièces que cite ce devis n’ont pas pu être préparées : elles ne seront pas dans la feuille de partage. | v3, T29 ; `%` = leur nombre, en chiffres |
| `manqueDecennale` | L’attestation d’{assuranceDecennale} de l’entreprise : % | v3 ; une ligne par manquante : la pièce, puis sa raison |
| `manqueSigne` | Le justificatif du label « % » : % | v3 ; l'intitulé du signe tel que le BLOC le nomme, puis la raison |
| `manqueSousTraitant` | Le justificatif du label de % : % | v3 ; la raison sociale telle que le BLOC la nomme, puis la raison |
| `raisonIntrouvable` | introuvable dans votre espace privé. | v3 ; la LISTE ne la trouve pas, ou la signature la dit absente (T20) |
| `raisonSansFichier` | aucun fichier ne lui est rattaché dans ce devis. | v3 ; `sansFichier` de `piecesADonner` |
| `raisonType` | son fichier n’est ni un PDF ni une image qu’Opus sait préparer (JPEG, PNG, HEIC, WebP, GIF, TIFF). | v3 ; T10 — le type relu n'est pas affiché : c'est un identifiant technique (garantie 9) |
| `coutDecennaleManquante` | La loi demande de joindre l’attestation d’{assuranceDecennale} au devis, quel que soit le client. | v3 ; C. assur. L. 243-2 al. 2 (« jointes aux devis et factures », LU `docs/travail-2c-4/3-lecture-droit.md:101`) ; « quel que soit le client » : LU CLAUDE.md, « La réparation urgente, la décennale… » ; **aucune sanction n'est dite** : L. 243-3 ne punit pas L. 243-2 (DROIT-M7) ; hors essai, une fois, si au moins une attestation manque ; au juriste (J-E11) |
| `coutLabelManquant` | Pour un client qui commande à titre privé, la loi demande de lui fournir les justificatifs de label avant qu’il signe ; sans eux, le contrat peut être nul. | v3 ; C. conso. L. 224-114 II, L. 224-115, L. 242-51 II (la nullité d'un contrat conclu avec un consommateur, LU `3-lecture-droit.md:104-105`, DROIT-M7) ; « peut » : L. 224-114 II ne vaut que « le cas échéant » ; hors essai, une fois, si au moins un justificatif de signe ou de sous-traitant manque ; elle remplace `labelAvantSignature` (T25) ; au juriste (J-E11) |
| `suiteManquantes` | Vous pouvez ouvrir la feuille de partage quand même, puis ajouter vous-même au message ce qui manque, si vous l’avez. Pour qu’Opus le prépare, ajoutez-le dans « Mon entreprise », depuis votre profil, puis faites un nouveau devis. | v3 ; la suite (T27) ; un devis validé ne change plus ses pièces ; « ajouter … au message » : Mail et Messages le permettent (DÉDUIT ; une question de l'essai, §6.11.2) |
| `avisDecennaleFinie` | L’attestation d’{assuranceDecennale} que cite ce devis a pris fin le % : c’est elle qu’Opus a préparée avec le devis. Elle ne couvre en principe que les chantiers qui s’ouvrent jusqu’à cette date. Pour donner à votre client une attestation en cours, ajoutez la nouvelle dans « Mon entreprise », depuis votre profil, puis faites un nouveau devis ; vous pouvez aussi ouvrir la feuille de partage quand même. | v3, T30 (Q4 = B) ; la date FIGÉE ; A. 243-3 (LU `3-lecture-droit.md:102`), par la phrase de 2b-4 déjà écrite (LU `src/lib/devis.js:5556-5561`, J18) ; la suite que demande la réponse du propriétaire ; au juriste (J-E3) |
| `avisDecennalesFinies` | Les attestations d’{assuranceDecennale} que cite ce devis ont toutes pris fin, la dernière le % : ce sont elles qu’Opus a préparées avec le devis. Elles ne couvrent en principe que les chantiers qui s’ouvrent jusqu’à leur date de fin. Pour donner à votre client une attestation en cours, ajoutez la nouvelle dans « Mon entreprise », depuis votre profil, puis faites un nouveau devis ; vous pouvez aussi ouvrir la feuille de partage quand même. | v3, T30, T9 (deux décennales valables le jour de la validation) |
| `avisDecennalesEnPartieFinies` | Parmi les attestations d’{assuranceDecennale} que cite ce devis, au moins une a pris fin, et au moins une autre est encore en cours : Opus les a toutes préparées avec le devis. | v3, T30, T9 ; sans « quand même » : une attestation en cours part aussi |
| `corps` | Opus ouvre la feuille de partage de votre iPhone : vous y choisissez l’application et le destinataire. Opus ne saura pas si le message est parti, ni s’il est arrivé. | LU `RNShare.mm:369-387` |
| `essai` | Ce devis a été validé pendant l’essai d’Opus : chaque page porte « Document d’essai — sans valeur ». Ne l’envoyez pas à un vrai client : pour essayer, envoyez-le à vous-même. | `bloc.statut_document` (LU `devis.js:9440`) ; reste vrai après l'essai (DROIT-M5) |
| `accord` | Par prudence : autrement que sur papier — par e-mail, par message… —, seulement si votre client a accepté de le recevoir ainsi ; gardez le message où il vous l’a dit. Sinon, remettez-le-lui sur papier. | C. civ. 1126 ; L. 221-8 (consommateur, hors établissement) ; une règle de prudence d'Opus (T24, DROIT-m1) ; la preuve (L. 221-7, DROIT-M11) |
| `neuf` | (par référence) `AVIS_DU_DEVIS.avis_chantier_neuf` | le texte de 2c-2, CCH L. 271-1 et L. 271-2 (T25) |
| `labelAvantSignature` | Pour un client qui commande à titre privé, la loi demande que les justificatifs de label lui parviennent avant qu’il signe. | C. conso., L. 224-114 II (T25), au juriste ; depuis la v3, seulement quand aucun justificatif de label ne manque (sinon `coutLabelManquant`, T25) |
| `listeTitre` | Fichiers préparés pour la feuille de partage : | la liste MESURÉE (E18) |
| `ligneDevis` | Le devis % (PDF, %) | le numéro, le poids |
| `ligneDecennale` | L’attestation d’{assuranceDecennale} de l’entreprise (%, %) | le type, le poids |
| `ligneSigne` | Le justificatif du label « % » (%, %) | l'intitulé, le type, le poids |
| `ligneSousTraitant` | Le justificatif du label de % (%, %) | la raison sociale, le type, le poids |
| `typePdf` / `typeImage` | PDF / image % | `typeTransmis` (T10) |
| `avisImage` | Si l’application propose de réduire la taille des images, choisissez « Taille réelle » : une attestation réduite peut devenir illisible. | DÉDUIT (Mail), mesuré par la sonde (essai D) |
| `avisFormatImage` | « % » est une image % : sur certains ordinateurs, votre client pourrait ne pas l’ouvrir. | DÉDUIT ; Q7 = A |
| `avisPoids` | Ces fichiers pèsent % : par e-mail, au-delà de 20 Mo, l’application peut les remplacer par un lien de téléchargement, que votre client ne garde pas. Préférez alors un autre moyen. | DÉDUIT (Mail Drop), mesuré par la sonde (essai E) |
| `avisEmpreinte` | Pour « % », Opus n’a pu comparer que la taille au fichier rangé. | T11 |
| `ouvrir` | Ouvrir la feuille de partage | — |
| `ouvrirQuandMeme` | Ouvrir la feuille de partage quand même | v3, T31 : à la place d'`ouvrir` quand une manquante existe ou que toutes les décennales préparées ont pris fin |
| `annuler` | Annuler | — |
| `feuilleDemandee` | Opus a demandé à votre iPhone d’ouvrir la feuille de partage. Si elle n’apparaît pas, revenez au devis, puis touchez de nouveau « Envoyer à votre client ». | les cas où la promesse ne rend jamais la main (DROIT-G1, E12) ; aucun « Réessayez » : ce texte n'a pas de bouton « Réessayer » (T27) |
| `termine` | Le partage s’est fait. Opus ne sait pas si le devis est arrivé chez votre client, et n’en garde aucune trace : gardez une copie de votre message. | `success: true` ≠ remise (LU `RNShare.mm:383`) ; DROIT-m2, DROIT-M11 |
| `ferme` | Partage annulé. | `success: false` |
| `rouvrirFeuille` | Rouvrir la feuille de partage | les fichiers sont encore là |
| `erreurFeuille` | Le partage n’a pas pu se faire : rouvrez la feuille de partage. | le rejet natif, jamais son texte ; le bouton s'appelle ainsi (E6) |
| `fichiersAbsents` | Les fichiers préparés ne sont plus sur votre iPhone. Réessayez : Opus les préparera de nouveau. | E13 ; « Réessayer » = une préparation neuve |
| `revenir` | Revenir au devis | — |
| `reessayer` | Réessayer | — |
| `refusReseau` | Pas de connexion : le document et ses pièces n’ont pas pu être préparés, rien n’est parti. Réessayez ; si cela recommence, vérifiez votre réseau. | une étape `fetch` dont l'erreur passe `estUnProblemeDeReseau` (T20) |
| `refusTelechargement` | Le document ou une pièce n’a pas pu être téléchargé : rien n’est parti. Réessayez ; si cela recommence, vérifiez votre réseau. | un rejet de `downloadFileAsync`, l'objet présent (T20) — sans cause, puisque le message natif ne se lit pas |
| `refusLent` | Le téléchargement est trop lent : rien n’est parti. Réessayez quand votre connexion sera meilleure. | le délai par fichier (T21) — « Réessayez » : le bouton est là |
| `refusArrierePlan` | La préparation s’est arrêtée quand Opus est passé en arrière-plan : rien n’est parti. Réessayez. | T21 |
| `refusDocumentDifferent` | Le document téléchargé n’est pas celui qui a été rangé pour ce devis : rien n’est parti. Réessayez. | le cache du réseau de diffusion (MESURÉ le 14/12) ; E6 |
| `documentAbsentEnvoi` | Le document de ce devis n’est plus dans votre espace privé : rien n’est parti. Revenez au devis : Opus le relit, et vous pourrez le ranger de nouveau. | la LISTE (T20) ; la fiche relue montre « Ranger le document » (DROIT-M12) |
| `refusPieceDifferente` | Une pièce téléchargée n’est pas identique à celle de votre espace privé : %. Rien n’est parti. Réessayez. | taille ou MD5 ≠ l'objet relu |
| `refusDevisDisparu` | Ce devis n’existe plus, ou n’est plus à vous : rien n’est parti. Revenez à « Mes devis ». | OP027 à la relecture du bloc (CTL-17) |
| `refusBloc` | La copie figée de ce devis n’a pas pu être lue : rien n’est parti. Réessayez. | la relecture du bloc a échoué, sans preuve réseau |
| `refusBlocIllisible` | La copie figée de ce devis n’est pas complète : rien n’est parti. Faites un nouveau devis. | `piecesADonner` → `illisible` (seul un client modifié ou un défaut y arrive) |
| `refusInattendu` | La préparation s’est interrompue : rien n’est parti. Réessayez. | une exception, un nom en double, une génération changée avant la feuille |
| `gesteEnCours` | (existante) Un autre geste est en cours sur ce devis : attendez qu’il finisse. | LU `devis.js:9177` |

« rien n’est parti » est vrai dans chaque refus : la feuille ne s'est pas
ouverte. La clé `interrompu` de la v1 est retirée (E14), et les sept clés
que Q3 = B et Q4 = B retirent aussi (« Ce qui a changé depuis la v2 »).
**Aucune alerte ne dit « Réessayez »** : une alerte laisse ouvrir la
feuille, elle ne propose pas de recommencer (T27, T31). Les quinze textes
marqués « v3 » ont été relus contre la règle de vocabulaire de §8.3 à
l'écriture du cahier (aucune racine attrapée, aucun mot de la règle de 4b
— DÉDUIT jusqu'à la mesure de la construction).

**Le mot exact.** La règle de T27 compare « Réessayez » et « réessayez » :
un texte qui porte l'un ou l'autre a le bouton « Réessayer », et un texte qui
a ce bouton porte l'un ou l'autre — sans exception.

#### 4.5.4 Les états d'exemple du volet (Opus Dev seulement)

`src/data/volet-exemples.js`, chargé sous `__DEV__ ? require(…) : null` : une
douzaine d'états (`preparation` avec avancement ; `pret` d'essai et non
d'essai, avec et sans avis, avec quatre pièces ; chaque `refus` ; `feuille` ;
chaque `fini` ; et, depuis la v3, six états `pret` avec des alertes, d'essai
et non d'essai : une attestation introuvable ; deux manquantes de raisons
différentes — un justificatif de label introuvable et un fichier d'un type
hors liste ; un justificatif de sous-traitant sans fichier ; une
attestation finie ; deux attestations dont une finie ; une manquante ET une
attestation finie), passés par `contenuDuVolet`. Dans la zone d'Opus Dev de « Mes
devis », un bouton « Exemple : volet d'envoi » ouvre un écran (comme
`apercuExemple`) qui les fait défiler. Il sert à `mesure-devis` (§6.8), au
navigateur, à 320 × 568 et 393 × 852. Il ne télécharge rien et n'ouvre
aucune feuille.

#### 4.5.5 Le message (Q5 = A)

- objet : `Devis % — %` (le numéro ; le nom imprimé de l'entreprise) ; sans
  nom : `Devis %` ;
- corps, lignes séparées par une ligne vide :
  - le BLOC dit `essai`, en tête : `Document d’essai, sans valeur : ce devis a été préparé pendant l’essai d’Opus.`
  - `Bonjour,`
  - `Voici le devis n° % du %, au format PDF.` (sans pièce) ou `Voici le devis n° % du %, au format PDF, avec %.`
    — le numéro, le jour de la validation (l'instantané), puis les pièces en
    toutes lettres : `l’attestation d’{assuranceDecennale} de l’entreprise`,
    `le justificatif du label « % »`, `le justificatif du label de %`,
    séparées par `, ` et ` et ` — **seulement les fichiers PRÉPARÉS** : une
    manquante n'y est jamais nommée (T29, garantie 28), et le message ne dit
    pas qu'elle manque ; sans aucune pièce préparée, la phrase « sans
    pièce » ; une attestation finie, préparée, y est nommée comme les
    autres ;
  - le nom imprimé de l'entreprise (absent : rien) ;
- **aucune phrase de droit, aucun prix, aucun délai, aucune adresse
  `http`** ; l'artisan le modifie dans l'application choisie. L'entreprise
  est la première ligne d'`enteteImprimeDetaille`, comme `nomImprime` (LU
  `document-devis.js:661-676`).

### 4.6 `src/OpusApp.js`

- **2c-4a** : `effacerLesEnvois()` (de `fichiers-envoi`) dans `deconnexion`,
  juste après `effacerLesDocumentsOuverts()` (LU `OpusApp.js:3246-3279`) ; F.7
  (N18) fige cet ordre, changé EN LE DISANT ; la purge de T23
  (`effacerLesEnvois()` et `effacerLesDocumentsOuverts()`) au montage
  d'`OpusApp` et au début de `start()` (LU `OpusApp.js:606-640`) ;
  `effacerLesEnvois()` à la sortie de « Mes devis » ;
- **2c-4b** : `proposerLeNomAgent` gagne `screen !== 'devisValide'` (T2, LU
  `OpusApp.js:3934-3944`). Rien d'autre.

### 4.7 Les textes de l'application qui changent

| où | aujourd'hui (LU) | 2c-4 |
|---|---|---|
| `listeVide` (`devis.js:9065`) | Vos devis restent ici, en brouillon ou validés. Rien ne part chez un client : l’envoi viendra dans une prochaine version d’Opus. | Vos devis restent ici, en brouillon ou validés. Sur iPhone, la fiche d’un devis validé, une fois son document rangé, vous permet de l’envoyer à votre client par l’application de votre choix. |
| `ficheFige` (`devis.js:9089`) | Ce devis est validé : il ne se modifie plus. Rien n’a été envoyé à votre client. | Ce devis est validé : il ne se modifie plus. Opus ne garde aucune trace de ce que vous envoyez à votre client. |
| `ficheARanger` (`devis.js:9091`) | Son document n’est pas encore rangé dans votre espace privé. | Son document n’est pas encore rangé dans votre espace privé. Pour l’envoyer à votre client, rangez-le d’abord. (E19) |
| `suppressionCorps` (`devis.js:9103`) | Il partira en entier, avec son document. Vous ne pourrez plus prouver ce que vous aviez validé. Son numéro (%) ne sera redonné à aucun autre devis de ce compte. | Il sera supprimé d’Opus en entier, avec son document. Vous ne pourrez plus prouver ce que vous aviez validé. S’il est déjà parti chez votre client, sa copie y reste. Son numéro (%) ne sera redonné à aucun autre devis de ce compte. (E18, DROIT-M10) |
| `phraseDesPiecesAJoindre` (`etapes-apercu.js:410-419`), quatre phrases | « … ne sont pas encore joints : ils partiront avec le devis quand vous l’enverrez. » | « … ne sont pas encore joints : sur iPhone, la fiche du devis validé les préparera avec lui pour l’envoi. » (et les trois variantes, accordées) — le nombre annoncé égale les pièces de `piecesCiteesParLaPage` sur le même instantané (E20) |

Les copies en toutes lettres changent avec eux (`verifier-devis.mjs:18241`,
`:18263` ; `mesure-devis.mjs:11389` `FIGE_4A` ; les copies de
`phraseDesPiecesAJoindre` dans `verifier-apercu`), EN LE DISANT. Les quatre
clés de `devis.js` sont classées dans `CLES_4A` de `verifier-legal` (LU
`scripts/verifier-legal.mjs:4654-4660`), qui les CLASSE sans les juger par la
règle de vocabulaire de 4b (seules `CLES_4B` et les fragments nommés entrent
dans `TEXTES_4B`, LU `:4682-4683`) : elles entrent dans `TEXTES_2C4` et sont
jugées par la règle de 2c-4 (§8.3). Le nombre de clés de N28bis reste 83.

### 4.8 La sonde (2c-4a) : `src/lib/essai-du-partage.js` et « Mes devis »

**`essai-du-partage.js`** (Opus Dev seulement ; chargé par
`__DEV__ ? require('../lib/essai-du-partage') : null`) :

- deux lignes d'état : « Partage dans l'application : oui / non »
  (`partageDansLApplication()`) et « Paquet chargé : oui / non — % » (le
  message brut si le `require` lève, Opus Dev seulement) ;
- **six essais**, sous un verrou, chacun avec « Essai en cours… » (E23) ; les
  fichiers sont INVENTÉS et écrits par `new File(dossier, nom).write(base64,
  { encoding: 'base64' })` (LU `src/File.types.ts:38-49`,
  `ios/FileSystemModule.swift:177-190`, m1), dans `devis-envois/<jeton>/` :

  | essai | fichiers | objet et message | effacement |
  |---|---|---|---|
  | A | « Essai du partage Opus - fichier invente 1.pdf » (le PDF témoin, 39 553 octets) et « … fichier invente 2.png » (le logo de démonstration, 658 octets) | aucun | la règle de T13 |
  | B | les mêmes | un objet et un message d'essai | la règle de T13 |
  | C | les mêmes, le second nommé « Essai du partage Opus - fichier inventé 2.png » (accentué) | aucun | **la règle de T13, jouée telle quelle** : rien n'est effacé à la résolution ; on revient avec « Revenir » touché JUSTE après |
  | D | le PDF témoin et UNE photo que le propriétaire choisit dans SA Photothèque (`expo-image-picker`, déjà dans Opus Dev ; une photo à lui, jamais un document de client), copiée telle quelle (JPEG ou HEIC, plusieurs Mo) | aucun | T13 |
  | E | plusieurs photos de sa Photothèque, plus de 20 Mo en tout | aucun | T13 |
  | F | trois téléchargements par `telecharger` (la fonction de 2c-4b) : un fichier servi par l'ordinateur (une image de `assets/demo/` servie par Metro), une adresse inconnue du même serveur, puis le même téléchargement en mode avion | aucune feuille | T13 |

- la ligne de résultat recopie, en brut : `success`, `activite`, « fichiers
  encore là : oui / non » (relu au moment de l'affichage), le poids envoyé ;
  pour F, le code et le message bruts de chaque rejet (Opus Dev seulement) ;
- ses textes entrent dans `TEXTES_D_OPUS_DEV`, que H.2 refuse dans un fichier
  publié.

**Dans « Mes devis »** (`DevisScreen.js`, la zone des exemples, sous
`__DEV__ && STATUT === 'essai' && Platform.OS === 'ios'` pour la sonde) : les
deux lignes, six `BtnOutline` (désactivés pendant un essai) et la ligne du
résultat. Au navigateur et sur Android : rien de la sonde (le bouton
« Exemple : volet d'envoi » de §4.5.4, lui, est aussi au navigateur).

### 4.9 La démonstration

Rien de nouveau (T16) : en démonstration, la fiche montre `demonstration` et
`documentEnDemonstration`. La règle des pièces se tient sous `node` sur les
blocs de démonstration, les 36 cas de `supabase/cas-instantane.json` et les
variantes adverses (§6.2).

### 4.10 Le navigateur et Android

- **Navigateur** : les jumeaux `.web.js` ; la fiche montre `surIphone` ; aucun
  bouton (`mesure-devis` le tient). `react-native-web` n'a pas de
  `TurboModuleRegistry` (MESURÉ par la lecture « module ») : la sonde rend
  `false` par `Platform.OS` avant tout.
- **Android** : la même phrase ; la sonde exige `Platform.OS === 'ios'`. Opus
  Android n'est pas construit.

### 4.11 Le poids

MESURÉ par la lecture « module », dans un clone (exports iOS) : +18 654
octets de `.hbc` pour le paquet chargé au geste. Le code d'Opus de 2c-4b en
ajoutera ; DÉDUIT : quelques dizaines de Ko au total, sous une marge de
153 514 (GitHub, `3ed50ac`). La taille n'est pas additive (TECHNIQUE-1) : elle
se mesure à la fin, à conditions égales (`TMPDIR` sous `/dev/shm`, vrai
`node_modules`, `--clear`). Sous 15 000 octets de marge, on prévient le
propriétaire AVANT de continuer (décision du 02/12). En 2c-4a, le paquet
publié gagne `fichiers-envoi.js` (quelques centaines d'octets, DÉDUIT) et pas
`react-native-share`. Les réponses B à Q3 et Q4 retirent un chemin (la relecture de
« Mon entreprise ») et ajoutent des textes : sans effet attendu sur cette
estimation (DÉDUIT).

---

## 5. Les garanties

Chacune est une propriété que le code tient et qu'un contrôle refuse de voir
cassée (§6), éprouvée par au moins un sabotage (§7, colonne « garantie »).

1. **Aucun fichier relu n'est donné sans être comparé** : le PDF, taille ET
   MD5 = `bloc.document_octets` et `bloc.document_etag` (sans guillemets, en
   minuscules) ; chaque pièce TROUVÉE, taille ET MD5 = l'objet relu par la
   liste de SON dossier — jamais l'eTag d'une autre pièce ; une pièce
   introuvable n'est ni téléchargée ni donnée (T29). Un eTag qui n'est pas un
   MD5 : la taille, et l'avis `avisEmpreinte`.
2. **Chaque téléchargement passe par une adresse de LECTURE signée de 60 s,
   demandée au moment du geste, jamais gardée**, jamais un téléchargement
   authentifié ; `telecharger` reçoit EXACTEMENT l'adresse que la signature
   vient de rendre.
3. **Aucune pièce que la page ne cite pas, sans exception** : la liste vient
   de `piecesCiteesParLaPage(bloc.instantane)` ; l'envoi ne lit pas « Mon
   entreprise » (Q4 = B, T7) : aucun outil de `preparerLEnvoi` ne la lit, et
   le chemin de l'envoi n'appelle pas `monEmetteur`.
4. **Aucune pièce citée ne manque en silence** (Q3 = B) : introuvable, sans
   fichier, ou d'un type qu'Opus ne prépare pas, elle devient une manquante
   que le volet NOMME, en tête, avec sa raison, la phrase du coût de son genre
   (hors essai) et la suite — l'artisan ouvre alors la feuille « quand même »
   s'il le veut ; trouvée mais différente de ce qui est rangé (taille ou
   MD5), ou au téléchargement échoué alors que la liste la trouve, elle
   arrête l'envoi, et le refus nomme CETTE pièce. Le PDF du devis, lui, ne
   manque jamais en silence ni sans refus : son absence est un refus.
5. **Rien ne part sans deux appuis** : « Envoyer à votre client », puis
   « Ouvrir la feuille de partage » ; aucune fonction qui atteint
   `ouvrirLaFeuille` n'est appelée ailleurs que par ces deux boutons (et
   « Rouvrir la feuille »).
6. **Jamais un lien** : les adresses passées à la feuille sont des `file://`
   reconstruites depuis le dossier de CET envoi et les noms préparés ; leur
   nombre égale celui des fichiers préparés — jamais une manquante.
7. **Les options sont exactement `optionsDuPartage(…)`** : `failOnCancel:
   false`, les identifiants exclus de T6, `subject` et `message` s'il y a
   lieu, rien d'autre.
8. **Le module ne se charge qu'au geste, dans son enveloppe** : un seul
   `require('react-native-share')`, première instruction d'un `try`, après
   `Platform.OS === 'ios'` et la sonde ; aucun `TurboModuleRegistry`,
   `NativeModules`, `__turboModuleProxy` dans `src/` ; le littéral `RNShare`
   seulement dans `partage-devis.js` ; le paquet web ne le contient pas.
9. **Aucun texte anglais, aucun message d'erreur, aucun identifiant iOS à
   l'écran** : toute phrase vient de `TEXTES_DE_L_ENVOI` ou de
   `TEXTES_DE_LA_VALIDATION`.
10. **Opus ne dit jamais qu'il a envoyé, ni que le client a reçu** (la règle
    de §8.3, sur les modèles ET sur les textes composés).
11. **Rien ne reste sur le téléphone au-delà de la fiche** : les fichiers
    préparés sont effacés au démontage de la fiche, à la préparation
    suivante, à l'ouverture d'une autre fiche, à la purge du démarrage et de
    chaque connexion, et à la déconnexion ; un refus efface ce qu'il a
    préparé ; `devis-ouverts/` suit la même purge.
12. **Une déconnexion pendant l'envoi n'ouvre rien** : la génération est
    relue avant de rendre `pret` ET avant d'ouvrir la feuille.
13. **Les verrous de T4** : le verrou du devis rendu une seule fois, au plus
    tard à la fin de la préparation, AUSSITÔT sur « ‹ Devis » ; le verrou
    local jamais tenu en `pret`, `feuille`, `fini`.
14. **Un résultat tardif ne change rien** : le jeton de la séance.
15. **Le bouton n'existe que sur l'iPhone, sur la vraie base, pour un document
    `range`, quand le module est dans l'application, et — pour un bloc
    d'essai — dans Opus Dev seulement.**
16. **L'avertissement d'essai suit le BLOC** (`statut_document === 'essai'`),
    jamais `STATUT` d'aujourd'hui ; « (essai) » dans le nom aussi.
17. **La phrase de l'accord s'affiche pour tout bloc qui n'est pas d'essai, et
    jamais pour un bloc d'essai** ; de même, `neuf`, `labelAvantSignature`
    et les deux phrases du coût de T29 n'apparaissent jamais pour un bloc
    d'essai.
18. **Les noms des fichiers ne portent ni chemin, ni identifiant, ni nom du
    client** ; ils portent le numéro ; ASCII ; uniques sur la liste entière.
19. **La page ne change pas** : aucune version montée ; B.15, les deux
    références des pages et les onze empreintes identiques.
20. **Aucune donnée nouvelle collectée** (Q2 = A) : le chemin de l'envoi
    n'appelle aucun `insert`, `update`, `upsert`, `rpc` ni `delete` ; ni le
    destinataire, ni le message, ni l'activité ne quittent le téléphone.
21. **Le message ne contient ni phrase de droit, ni montant, ni délai, ni
    adresse `http`** (Q5 = A).
22. **La sonde n'entre pas dans le paquet publié**, et en 2c-4a
    `react-native-share` non plus.
23. **« Rouvrir le document » tient la même preuve que l'envoi**, et « absent »
    s'y décide par la liste.
24. **« Pas de connexion » seulement sur une preuve**, « absent » seulement
    par la liste ou par `objetIntrouvable` (T20).
25. **Un abandon arrête tout** : les téléchargements reçoivent le signal ;
    après l'abandon, la chaîne n'écrit plus rien ; chaque téléchargement a un
    délai.
26. **Tout appel d'une chaîne par la fiche est dans le `try` d'une
    instruction qui a un `catch`.**
27. **« Réessayez » dans un texte ⇔ le bouton « Réessayer »**, et chaque refus
    dit sa suite.
28. **Le message ne nomme jamais une pièce manquante** :
    `messageDAccompagnement` ne reçoit que les fichiers PRÉPARÉS (T29).
29. **Une attestation décennale finie part, et le volet le dit avant la
    feuille** (Q4 = B, T30) : la fin FIGÉE dans le bloc, comparée au jour
    de Paris (`fin < jour`, jamais `fin ≤ jour`), sur les fichiers
    PRÉPARÉS ; l'alerte ne bloque rien, et rien ne remplace l'attestation.
30. **Le bouton dit ce que le volet signale** : « Ouvrir la feuille de
    partage quand même » si et seulement si une manquante existe, ou que
    toutes les décennales préparées ont pris fin (T31).
31. **Ce que le volet signale se lit d'abord** : les alertes viennent avant
    le corps et la liste ; à 320 × 568, la première est visible sans
    défiler ; l'annonce de VoiceOver la dit (T31).

---

## 6. Les contrôles

`npm run verifier` reste à **60 contrôles** (aucun script nouveau : les règles
entrent dans les contrôles existants). `npm run essais-sql` reste à 49
entrées (Q2 = A : aucun SQL).

### 6.1 `scripts/verifier-imports.mjs`

- `ENVELOPPES['react-native-share']` = `['src/lib/partage-devis.js']` (LU
  `:296-304`), décidé dans le commit de 2c-4a ;
- `react-native-share` dans `interditsAuDemarrage` (LU `:506-526`) ;
  `essai-du-partage.js` et `volet-exemples.js` dans les fichiers interdits au
  démarrage, à côté d'`empreintes-apercu.js` ;
- `avecExtension` (LU `:510`) gagne `partage-devis|fichiers-envoi` : ils
  s'importent SANS extension (CTL-8) ;
- **la forme de l'enveloppe** (le modèle de F.2 de `verifier-apercu`, LU
  `scripts/verifier-apercu.mjs:8522-8533`) : un seul
  `require('react-native-share')`, première instruction du bloc d'un `try`,
  dans `moduleDePartage`, dont la première instruction utile est le retour
  sur `!partageDansLApplication()` ; la sonde lit
  `requireOptionalNativeModule('RNShare')` et compare à `null` — une sonde
  appelée et IGNORÉE est refusée (CTL-4) ; le jumeau ne nomme pas le paquet ;
- **par l'arbre** (CTL-8) : les identifiants `TurboModuleRegistry`,
  `NativeModules`, `__turboModuleProxy` refusés dans tout `src/`, `App.js`,
  `index.js` ; les appels `requireNativeModule` et
  `requireOptionalNativeModule` permis seulement dans `partage-devis.js`,
  `devis-pdf.js`, `AfficheurPdf.js` ; tout littéral de chaîne `RNShare`
  (simples, doubles, gabarit) refusé hors de `partage-devis.js` ;
  contre-épreuves écrites dans le contrôle : `NativeModules.RNShare.open`,
  `get("RNShare")`, `` get(`RNShare`) `` ;
- les exports de `partage-devis.js` et `.web.js` égaux ; de même pour
  `fichiers-envoi.js`.

### 6.2 `scripts/verifier-devis.mjs` — une section « 2c-4 »

- **l'oracle des chemins** (CTL-1), écrit en toutes lettres : pour chaque
  variante adverse — deux décennales valables ; une décennale échue ;
  `engage_decennale` faux ; un sous-traitant valable sans justificatif ; des
  labels de sous-traitants échus ; un signe sans certificat ; « pour son
  entreprise » ; sous-traitance « Non » ; un photovoltaïque seul ; un signe
  qui couvre deux travaux ; deux signes pour le même travail ; un
  sous-traitant au label pas dit ; une décennale et un signe et deux
  sous-traitants à la fois — la liste attendue des couples `(genre, chemin)`,
  dans l'ordre, chaque chemin DISTINCT ; comparée à `piecesCiteesParLaPage`
  ET à `piecesADonner`. Avant l'extraction (§3.2, étape 1), la même liste est
  jugée sur la composition d'avant, par les phrases qu'elle pose (chaque
  phrase de signe porte l'intitulé du signe dont c'est le chemin) ;
- **la garde des chemins** : un chemin hors du dossier de l'entreprise, à
  deux niveaux, ou vide → `illisible` ;
- **la parité** (gardée en plus) : sur les 36 cas de `cas-instantane.json`,
  les blocs de démonstration et les variantes, la ligne de la décennale ⇔
  `decennale.length ≥ 1`, et l'égalité avec `faitsDeLApercu` ; et le nombre
  annoncé par `phraseDesPiecesAJoindre` égale les pièces citées (E20) ;
- `piecesADonner` (un sous-traitant valable sans justificatif → `sansFichier`),
  `alerteDecennale` (aux bords : une fin égale au jour → `null` ; la veille →
  l'alerte ; une, plusieurs toutes finies — la date la plus tardive —,
  plusieurs en partie ; aucune décennale ; un fichier d'un autre genre
  jamais compté ; `quandMeme` pour les deux premières clés seulement ; le
  jour reçu en argument, jamais lu ailleurs), `typeTransmis` (la table de
  T10 mot pour mot ; un chemin sans extension et un type inconnu → `null` ;
  un SVG et un BMP → `null`), `nomDuFichier` (chaque nom mot pour mot ;
  ASCII ; unicité sur la liste entière ; « (essai) »
  seulement si le BLOC dit `essai`, éprouvé avec `STATUT` à `'essai'` et un
  bloc non essai, et l'inverse), `urlsPourLaFeuille` (un nom manquant, un nom
  en trop, un dossier hors de `devis-envois/`, une liste vide ; le nom d'une
  manquante jamais dans `attendus`) ;
- **`optionsDuPartage` par égalité PROFONDE** à l'objet attendu (clés exactes,
  `excludedActivityTypes` égal aux identifiants de T6) ;
- **l'enveloppe EXÉCUTÉE** (CTL-4, le procédé de F.6 sexies) : les corps de
  `partageDansLApplication`, `moduleDePartage`, `ouvrirLaFeuille`
  (`partage-devis.js`), `telecharger` et `effacerLeDossier`
  (`fichiers-envoi.js`), pris dans l'arbre, tournent avec de faux `Platform`,
  `requireOptionalNativeModule`, `require`, `File`, `Directory` et `Share` :
  Android → `false` et aucun `require` ; sonde nulle → aucun `require` ;
  `require` qui lève → `null` ; noms absents → `fichiers_absents`, aucun
  `open` ; `open` appelé UNE fois, avec UN argument égal à
  `optionsDuPartage(…)` ; `open` qui rejette → `{ genre: 'erreur' }` sans
  lever ; `effacerLeDossier` sur un chemin hors de `devis-envois/`, à deux
  niveaux, ou avec `..` → rien d'effacé ; `telecharger` reçoit le signal,
  abandonne au délai (une horloge virtuelle), et efface sa cible ;
- `issueDuPartage` : les formes rendues par le natif (MESURÉES par la lecture
  « module », `simulacre.cjs`), un rejet ;
- **`classerUnEchec`** sur des erreurs FIGÉES : les formes `fetch failed:`
  d'Expo (celles de `verifier-etats`), les rejets Swift de
  `downloadFileAsync` (« Unable to download a file: response has status
  400 », un message traduit en français, « The request timed out. »), un
  `AbortError` de chaque raison, `DestinationAlreadyExists`, les formes du
  stockage pour un objet absent (`statusCode` « 404 » dans le corps, status
  HTTP 400) — chacune à sa classe ; **un rejet de téléchargement n'est jamais
  `reseau` ni `absent`** (G1, M1) ;
- `messageDAccompagnement` : mot pour mot, avec et sans pièce, en essai ou
  non ; aucun « € », aucun chiffre suivi de « jour », aucun `http`, aucune
  référence d'article ; et, sur chaque cas de `preparerLEnvoi` qui a des
  manquantes, le libellé d'AUCUNE (des intitulés et des raisons sociales
  distincts par cas ; garantie 28) ;
- **`contenuDuVolet`** sur CHAQUE étape et CHAQUE issue : chaque chaîne rendue
  est une valeur de `TEXTES_DE_L_ENVOI` ou de `TEXTES_DE_LA_VALIDATION`
  remplie par `remplirTexte` avec des valeurs du bloc (CTL-5) ; l'essai et
  l'accord selon le bloc (bloc essai / non essai × les cinq réponses « à quel
  titre », dont la réponse vide et une réponse non valable) ; `neuf` et
  `labelAvantSignature` ; la règle « Réessayez » ⇔ bouton (T27) ; « Rouvrir la
  feuille » dans chaque issue `fini` à fichiers présents ; chaque refus
  définitif dit sa suite ; le refus d'une pièce DIFFÉRENTE nomme CETTE pièce
  (des libellés distincts par cas) ; **et, pour la v3** : les alertes EN
  TÊTE, dans l'ordre de T31 (les manquantes, leur coût hors essai, leur
  suite, puis l'alerte de la décennale), avant `corps` ; une ligne par
  manquante, qui nomme CETTE pièce et dit SA raison (libellés et raisons
  distincts par cas) ; la phrase du coût de chaque genre présent, une fois,
  et d'aucun genre absent, jamais pour un bloc d'essai ;
  `suiteManquantes` dès qu'une manquante existe ; l'alerte de la décennale
  et sa date ; `ouvrirQuandMeme` si et seulement si une manquante existe
  ou `alerte.quandMeme` ; `labelAvantSignature` jamais avec
  `coutLabelManquant` ; la phrase annoncée (la première alerte, sinon le
  titre) ; aucune alerte ne dit « Réessayez » ; **chaque clé de
  `TEXTES_DE_L_ENVOI` est rendue par au moins un cas** (une clé que rien ne
  rend rougit : les sept clés que la v3 retire ne peuvent pas rester,
  mortes, dans l'objet) ;
- **`voletApres`** sur toutes les suites de 2 à 4 événements (T22) : les
  invariants de T22 et les ordres attendus ;
- **`preparerLEnvoi` avec de faux outils** (comme F.4 de 4b) : tout va bien ;
  module absent ; démonstration ; navigateur ; essai hors Opus Dev ; bloc
  disparu (OP027) ; bloc illisible ; bloc relu plus récent que celui de la
  fiche (CTL-17) ; verrou déjà pris ; **une pièce sans fichier, une pièce
  absente de la liste, une pièce d'un type non transmis** (chacune une
  manquante, un `pret`, et aucune signature ni aucun téléchargement pour
  elle) ; **toutes les pièces manquantes** (le PDF seul) ; un eTag à tiret
  (l'avis) ; le PDF de même
  taille mais d'un autre MD5 ; une pièce d'un autre MD5 ; une signature qui
  rend `absent` (pour le PDF : `documentAbsentEnvoi` ; pour une pièce : une
  manquante) ; un téléchargement qui échoue, objet absent / présent / liste
  injoignable (pour le PDF : `documentAbsentEnvoi` / `refusTelechargement`
  / `refusReseau` ; pour une pièce : une manquante / `refusTelechargement`
  / `refusReseau`) ; une coupure réseau à chaque étape `fetch` ; un téléchargement
  qui ne revient pas (le délai) ; un abandon à chaque étape ; l'arrière-plan ;
  une déconnexion (génération changée) ; une exception d'un outil ; **Q4 =
  B** : une décennale finie (le `pret`, son alerte, et AUCUN appel d'un outil
  qui lirait « Mon entreprise » : la liste des outils est FERMÉE, comparée à
  une liste écrite dans le contrôle), deux décennales dont une finie, deux
  finies, une fin égale au jour (aucune alerte), une décennale finie ET
  introuvable (une manquante seulement, aucune alerte) — et à chaque
  issue : le verrou rendu une seule fois (un compteur), le dossier effacé sur
  un refus, aucune écriture après un abandon, aucune feuille ouverte ; **les
  faux outils rendent une adresse UNIQUE par appel**, et `telecharger` doit
  recevoir celle que la signature vient de rendre (CTL-7) ; les faux outils
  relèvent chaque chemin signé ou listé, qui doit appartenir à la liste des
  pièces (sans exception) ;
- **l'écran, lu dans l'arbre** (le modèle de F.6, F.8) : l'ensemble des
  fonctions de la fiche qui atteignent `ouvrirLaFeuille` (directement ou par
  une autre fonction locale, une lecture TRANSITIVE) n'est référencé que comme
  valeur de l'`onPress` des boutons `ouvrir` / `rouvrirFeuille`, jamais depuis
  un `useEffect`, un `setTimeout`, `InteractionManager` ni le gestionnaire
  d'« Envoyer » (CTL-9) ; aucun `verrou.current = true` ne précède
  `ouvrirLaFeuille` sans être relâché (CTL-3) ; le bouton n'est rendu que
  dans la branche décrite en §4.5.1 ; le volet remplace la fiche (aucune
  `FeuilleBas` ni `Modal` sur ce chemin) ; les ordres de `voletApres` sont
  tous exécutés (chaque genre d'ordre a son exécutant) ; aucune lecture de
  `.message` hors de `classerUnEchec` ; le chemin de l'envoi n'appelle aucune
  écriture d'`api.js` (garantie 20), ni `monEmetteur`, ni aucune lecture
  d'`emetteur_assurances` (garantie 3, Q4 = B) ;
- **F.6 sexies bis étendu à `FicheDevisValide.js`** (M4) : `preparerLEnvoi`,
  `ouvrirLaFeuille` et `rangerDepuisLaFiche` dans le `try` d'une instruction
  qui a un `catch` ;
- **F.7 (N18)** : l'ordre de la déconnexion, `effacerLesEnvois()` compris —
  changé EN LE DISANT ; et la purge de T23 au montage et dans `start()` ;
- **F.8** : le bloc `try` de `rouvrir`, avec la comparaison MD5 et la règle
  « absent » de T20 — changé EN LE DISANT ; « même taille, autre contenu »
  refusé ; « absent » pris pour réseau refusé ;
- **B.1 / les copies** : `listeVide`, `ficheFige`, `ficheARanger`,
  `suppressionCorps` nouvelles, en toutes lettres ;
- **B.4 ter** : les cinq props de `<FicheDevisValide>`, inchangées.

### 6.3 `scripts/verifier-stockage.mjs`

- `LIST_PERMIS` devient deux permissions nommées et étroites :
  `relireLeDocumentSupabase` sur `'devis'` (inchangée) et
  `lireUnePieceSupabase` sur `'documents'` — chacune une seule fois ;
- **les formes exactes** des deux signatures (CTL-7) :
  `avecDelai(adresseTemporaire(cheminDuDocument(proId, devisId), 60, 'devis'), …)`
  et `avecDelai(adresseTemporaire(chemin, 60, 'documents'), …)`, une seule
  fois chacune ;
- **« B bis » étendu à tout `src/`** (LU `:690-702`) : `/storage/v1/object`
  n'apparaît qu'à ses deux places de `storage.js` (LU `:193`, `:393`) ;
  `object/authenticated` refusé partout ; un en-tête `Authorization` dans les
  options d'un `downloadFileAsync` refusé partout ;
- `remove` et `download` restent interdits ; la fonction `compte` ne change
  pas (aucun espace créé).

### 6.4 `scripts/verifier-apercu.mjs`

- **B.15, les deux références des pages, H.6** : le commit du corpus (§3.2,
  étape 1) AJOUTE des cas sans changer un document ; l'extraction ne change
  rien, aucun `--figer` ;
- **H.2** : sa liste d'imports refusés gagne `envoi-devis`, `partage-devis`,
  `fichiers-envoi` (ni l'aperçu, ni la carte, ni la séance, ni les
  afficheurs n'envoient) ; il refuse les textes de la sonde et des états
  d'exemple (`TEXTES_D_OPUS_DEV`) dans un fichier publié ;
- les copies de `phraseDesPiecesAJoindre`, changées EN LE DISANT.

### 6.5 `scripts/verifier-legal.mjs`

- **la CGU « Vos devis »**, mot pour mot, avec la phrase ajoutée (§8.2), et
  **la CGU « Bloquer quelqu’un »** avec la sienne — changées EN LE DISANT,
  après l'accord du propriétaire ; la phrase de « Vos devis » ne porte aucun
  mot interdit par 4b (ni « envoi », ni « envoyé », ni « remis » : toute la
  CGU est dans `TEXTES_4B`, LU `:4682-4720`) ;
- **N24 réécrit** : le bloc d'historique qui suit `VERSION` commence par
  « /* JJ/12/2026 — ENVOYER UN DEVIS À SON CLIENT (étape 2c-4) » et nomme ses
  faits ; il est suivi de « VERSION PRÉCÉDENTE : '2026-12-17' » ; S64 :
  `VERSION` > `'2026-12-17'`, jamais après demain ;
- **la liste FERMÉE `TEXTES_2C4`** : toutes les clés de `TEXTES_DE_L_ENVOI`,
  `listeVide`, `ficheFige`, `ficheARanger`, `suppressionCorps`, les quatre
  phrases de `phraseDesPiecesAJoindre`, les modèles du message, et les
  phrases de §8.2 ; **la règle de vocabulaire de 2c-4** (§8.3) y est
  appliquée, ET sur les SORTIES de `contenuDuVolet` et de
  `messageDAccompagnement` pour tous les cas de §6.2, les valeurs tapées
  (intitulés, raisons sociales, noms d'entreprise — dont certaines contenant
  « envoyé ») remplacées par un jeton neutre avant le jugement ; les alertes
  de la v3 (T29, T30) en font partie, et leurs sorties composées aussi (une
  manquante dont l'intitulé tapé contient « envoyé » comprise) ;
- **§E.2** : les phrases ajoutées en toutes lettres, À LEUR PLACE — et
  l'ordre vérifié : la phrase de « À qui… » vient APRÈS « … de la Commission
  européenne. » (DROIT-M9) ; une phrase ajoutée APRÈS un fragment figé n'est
  jugée que par la règle de 2c-4, ce que le contrôle dit (DROIT-m11) ;
- N28bis : inchangé (83 clés).

### 6.6 `scripts/verifier-etats.mjs`

Le relevé des afficheurs (la liste FERMÉE de 13 lignes) : aucune ligne
nouvelle. `verifier-etats` joue aussi les rejets de `downloadFileAsync`
(anglais et français) et vérifie que `estUnProblemeDeReseau` ne les prend
PAS pour du réseau : la règle de T20 vit dans `classerUnEchec`, pas dans
`erreurs.js` (LU `src/lib/erreurs.js:852-866`). La tenue de la garantie 9
passe par `contenuDuVolet` (§6.2), pas par ce relevé (CTL-5).

### 6.7 `scripts/lire-exports.mjs` (le job `verifier` de GitHub)

- **la marque** du paquet : `To share to Instagram Stories you need to
  provide appId` (LU `node_modules/react-native-share/src/index.tsx:74` ;
  à MESURER présente dans le `.hbc` iOS de la variante A) ; contre-épreuve :
  aucun fichier de `src/` ne l'écrit (CTL-6). En 2c-4a : **absente** du
  `.hbc` iOS publié ; en 2c-4b : **présente** (la condition s'inverse, EN LE
  DISANT) ; toujours absente du paquet web ;
- une marque de `essai-du-partage.js` et une de `volet-exemples.js` (des
  chaînes de leur code) absentes des `.hbc` publiés, présentes dans le paquet
  de développement ;
- le plafond `PLAFOND_HBC_IOS = 8227733` (LU `:163`), inchangé.

### 6.8 `scripts/mesure-devis.mjs` (au navigateur, hors `npm run verifier`)

- la fiche d'un devis validé rangé, au navigateur : `surIphone`, AUCUN bouton
  « Envoyer à votre client » (`BOUTONS_HORS_DE_LA_FICHE`, LU `:11407`) ;
  `ENVOI_PAS_ENCORE` (LU `:11408`) change de sens, EN LE DISANT ; l'ordre de
  décision de §4.5.1 (navigateur avant démonstration) ;
- **le volet, par ses états d'exemple** (§4.5.4) : à 320 × 568 et 393 × 852,
  le bouton du pied atteint SANS défiler, chaque cible ≥ 44 points, aucun
  débordement, la liste et les avis défilent dans le `ScrollView` (E9) ;
- **les états d'exemple avec alertes** (v3, T31) : à 320 × 568 et
  393 × 852, la PREMIÈRE alerte visible sans défiler (sa boîte au-dessus du
  pied), avant le corps et la liste ; le bouton « Ouvrir la feuille de
  partage quand même » entier dans le pied, sur deux lignes au plus,
  44 points au moins ; « … quand même » absent de tout état sans alerte ;
- `FIGE_4A` = le nouveau `ficheFige` ; « Mes devis » vide : le nouveau
  `listeVide` ;
- la hauteur et les cibles de la fiche, inchangées.

### 6.9 `scripts/verifier-pieces.mjs`

Inchangé ; il entre au §6 parce qu'il JUGE l'envoi (DROIT-M4) : aucun texte
de `src/lib/envoi-devis.js` n'écrit « assurance décennale » en dur.

### 6.10 L'essai sur la vraie base (2c-4b, après les contrôles)

Avec l'accord du propriétaire, Opus fermé par prudence, par le chemin de
l'application (`curl`, la clé publiable et le jeton de chaque compte ; et le
navigateur par `page.route`), trois comptes jetables `…@exemple-opus.test` à
Brest : un artisan A (régime réel), un artisan B, un particulier P ; les deux
preuves SIRET d'essai déjà en base (SIRET fictifs, cherchés absents du
répertoire Sirene avant l'essai), réécrites pour eux ; des pièces INVENTÉES
(T26) ; `enregistrer_vues` neutralisé ; aucun jeton journalisé. Chaque
comparaison garde ses DEUX côtés (empreintes), jamais un booléen seul.

1. A range une décennale en PDF **qui finit le jour même** (permis : fin ≥
   jour), un signe de qualité dont le certificat est une image JPEG de
   **8 Mo, envoyée au navigateur par le chemin de l'application**
   (`envoyerFichier`, par le relais), un sous-traitant avec justificatif en
   PDF ; puis valide un devis (énergie, sous-traitance « Oui », décennale
   « Oui ») et range son document ;
2. **`piecesADonner` sur le VRAI bloc** relu par l'API (sortie passée à
   `node`) : les trois pièces, leurs chemins ;
3. pour chaque pièce : la liste de son dossier (taille, type, eTag de forme
   MD5) ; une adresse signée de 60 s ; le fichier téléchargé par `curl` ;
   `md5sum` = l'eTag relu, la taille aussi — **la pièce de 8 Mo envoyée par
   l'application comprise** (CTL-12) ;
4. deux pièces de plus envoyées par `curl` : **10 485 760 octets et
   19,9 Mo** (sous la limite de 20 Mo de l'espace), puis un PDF de 9,9 Mo dans
   `devis` comme document : forme de l'eTag et `md5sum` journalisés ;
5. le PDF du devis : adresse signée neuve, `md5sum` = `document_etag` du bloc ;
6. **deux adresses signées pour le même fichier, à 2 s d'écart** ; les
   journaux de la base (`edge_logs`) : aucun `cf_cache_status = HIT` pour
   elles ;
7. une adresse signée relue après 70 s : refusée ;
8. **le cas de G1, mesuré** : une adresse signée obtenue, puis le document du
   devis RETIRÉ de l'espace `devis` par `curl` avec le jeton de A (la règle
   « suppression de mes devis » le permet à son titulaire, section 56 de
   `schema.sql`), le devis restant en base : le téléchargement de l'adresse
   d'avant → son statut HTTP et son corps journalisés ; une NOUVELLE
   signature → son `status` et son `statusCode` journalisés ; `classerUnEchec`
   et `objetIntrouvable` jugent ces deux réponses (attendu : la signature
   `absent`, le téléchargement `refuse`) ;
9. B : la liste du dossier de A rend `[]` ; `createSignedUrl` sur un chemin
   de A refusé ; P : idem ; un visiteur : 401 ;
10. **deux manquantes, par les vraies réponses, sans rien retirer**
    (personne ne retire un fichier de `documents`, LU
    `supabase/schema.sql:1610-1615`) : (a) une pièce déclarée
    `image/svg+xml`, rangée par `curl` dans le dossier de A sous un chemin
    inventé (aucune pièce du devis) : la liste rend son type, et
    `typeTransmis` → `null` ; (b) un chemin INVENTÉ du dossier de A
    (`<A>/introuvable-<horodatage>.pdf`) : la liste ne le trouve pas, et la
    signature rend un HTTP 400 portant `"statusCode":"404"`, que
    `objetIntrouvable` reconnaît (les deux réponses journalisées) ; puis la
    préparation jouée sous `node` avec le VRAI bloc et des faux outils
    branchés sur les vraies réponses — le chemin du justificatif du
    sous-traitant redirigé vers le SVG, celui de l'attestation décennale
    vers le chemin inventé : `pret` ; deux manquantes, raisons `'type'` et
    `'introuvable'`, et AUCUNE signature ni AUCUN téléchargement pour la
    première ; le justificatif du signe et le PDF préparés et comparés ;
    `coutDecennaleManquante`, `coutLabelManquant`, `suiteManquantes`, le
    bouton `ouvrirQuandMeme` ; un message qui ne nomme ni l'attestation ni
    le justificatif du sous-traitant ;
11. au navigateur, A sur la fiche de son devis : `surIphone`, aucun bouton ;
12. **Q4 = B, sans écrire par l'éditeur SQL** (DROIT-M13) : la préparation
    jouée sous `node` avec les vraies réponses et `jour()` = le LENDEMAIN :
    `pret` ; l'attestation de l'étape 1 préparée, téléchargée et comparée
    comme les autres ; l'alerte `avisDecennaleFinie`, avec la date de
    l'étape 1 ; le bouton `ouvrirQuandMeme` ; et AUCUNE requête vers
    `emetteur` ni `emetteur_assurances` pendant la préparation (les faux
    outils relèvent chaque appel, et le relais chaque requête) ; puis
    `jour()` = le jour même : aucune alerte, le bouton `ouvrir` ;
13. le ménage par le chemin de l'application (`preparer_suppression_compte`,
    puis `/functions/v1/compte`) ; relevé de fin par la FORME identique au
    départ ; les journaux de la fonction `compte` sans « Ménage incomplet ».

Le journal est contrôlé par un second agent.

### 6.11 Les questions de l'essai sur l'iPhone

#### 6.11.1 Après 2c-4a (la sonde), dans Opus Dev

1. « Mes devis » : « Partage dans l'application : oui » et « Paquet chargé :
   oui » ?
2. « Essai A » : la feuille de partage s'ouvre-t-elle ? Quelles actions
   propose-t-elle (recopiez la liste, en bas aussi) ? « Enregistrer
   l’image », « Attribuer à un contact » sont-ils absents ? « Imprimer » et
   « Annoter » (ou « Balisage ») sont-ils là ?
3. Toujours « Essai A », par Mail à VOTRE adresse : les deux fichiers
   arrivent-ils ? Sous quels noms, sur votre PC et sur l'iPhone ?
4. Par Messages à vous-même, puis par WhatsApp (si vous l'avez), puis par
   AirDrop, « Enregistrer dans Fichiers », « Imprimer » et « Copier » :
   recopiez la ligne du résultat après chacun.
5. La ligne du résultat après : un Mail ouvert puis annulé ; la feuille fermée
   sans rien choisir.
6. « Essai B » (avec un objet et un message) : Mail montre-t-il l'objet et le
   message ? Par Messages et par WhatsApp, les deux fichiers sont-ils toujours
   là, ou seulement le texte ?
7. « Essai C » : touchez « Revenir » JUSTE après avoir envoyé par Mail,
   Messages puis WhatsApp : un envoi arrive-t-il SANS pièce ? Le nom accentué
   (« inventé ») arrive-t-il intact sur votre PC ?
8. « Essai D » (une de vos photos) : Mail propose-t-il de réduire l'image ?
   Le poids reçu égale-t-il le poids affiché ?
9. « Essai E » (plus de 20 Mo) : Mail propose-t-il « Mail Drop » ou un lien ?
10. « Essai F » : recopiez les trois lignes (un fichier servi par votre PC ;
    une adresse inconnue ; en mode avion).
11. Pendant un « Essai D », passez sur l'écran d'accueil de l'iPhone 30
    secondes, puis revenez : que dit la ligne ?
12. Quittez « Mes devis », rouvrez-le, puis « Essai A » : la ligne dit-elle
    « fichiers encore là : non » AVANT le nouvel essai (CTL-21) ?

#### 6.11.2 Après 2c-4b, sur un brouillon d'essai créé exprès, validé, puis envoyé à vous-même

**Avant l'essai, à lui dire** : l'attestation décennale de son entreprise
finissait, au relevé du 12/11, entre le 13/12/2026 et le 11/01/2027
(§1.3). Si elle a pris fin, la validation d'un devis qui répond « Oui » à
« Ces travaux peuvent-ils engager votre garantie décennale ? » est refusée
(rang 11) : sur ce devis d'essai, qu'il réponde « Non », ou qu'il range
d'abord la nouvelle attestation dans « Mon entreprise ». Si on la relève
avant, c'est par la FORME seulement (finie ou non), sans recopier sa date.

1. Sur la fiche du devis validé : « Envoyer à votre client » en premier, puis
   « Rouvrir le document » ?
2. Après l'appui : « Préparation du document et des pièces… », l'avancement,
   puis la liste des fichiers préparés ? Le bouton « Ouvrir la feuille de
   partage » est-il visible sans faire défiler ?
3. Le titre « Essayer l’envoi de ce devis ? » et la phrase de l'essai ?
4. « Ouvrir la feuille de partage » : la feuille s'ouvre-t-elle avec tous les
   fichiers ?
5. Par Mail à vous-même : tout arrive-t-il, sous les bons noms, avec l'objet
   et le message ?
6. Après l'envoi : « Le partage s’est fait… », et « Rouvrir la feuille de
   partage » ?
7. Pendant la préparation, touchez « ‹ Devis » : la fiche revient-elle tout de
   suite, et « Supprimer ce devis » marche-t-il juste après ?
8. **Ouvrez la fiche, passez en mode avion, puis touchez « Envoyer à votre
   client »** : la phrase est-elle en français (E24) ?
9. « Rouvrir le document » marche-t-il toujours ?
10. Sur ce devis d'essai, avant de le valider, cochez dans « Énergie » un
    travail que couvre votre signe de qualité : à l'envoi, la préparation
    passe-t-elle la comparaison de votre certificat de 8 Mo (M5) ?
11. Supprimez ensuite le devis d'essai depuis sa fiche : la suppression
    marche-t-elle comme avant ?
12. Dans « Mes devis » d'Opus Dev, « Exemple : volet d'envoi » : sur l'état
    « une pièce manque », la phrase de la pièce qui manque est-elle en
    haut, lisible sans faire défiler ? Le bouton dit-il « Ouvrir la feuille
    de partage quand même », en entier ? Et sur l'état « attestation
    finie » ?
13. Au moment d'envoyer par Mail (question 5) : pouvez-vous ajouter
    vous-même un fichier au message, depuis la fenêtre de Mail ? (la
    phrase `suiteManquantes` le conseille, sans que cela ait été vu sur
    l'iPhone)

---

## 7. Le banc de sabotages prévu

Chaque sabotage est posé dans un `git clone` (sous `…/2c-4/` ou `/dev/shm`,
jamais dans le dépôt, jamais `pkill -f` : on arrête ce qu'on a lancé par son
numéro), puis rejoué ; il doit être refusé par la vérification visée. **Un
sabotage qui a deux écritures possibles est joué sous les DEUX** (l'écriture
directe, et une forme indirecte : une propagation, une constante redéfinie,
une fonction intermédiaire — CTL-14). Puis les NEUTRALISATIONS (le défaut ET
la vérification qui le garde, retirés ensemble) disent ce qui n'a qu'une
garde.

### 7.1 Ceux de la v1, tels qu'ils restent ou changent

| n° | défaut posé | garantie | qui doit le refuser |
|---|---|---|---|
| S1 | `piecesCiteesParLaPage` oublie la décennale quand `engage_decennale` est vide | 3 | oracle des chemins ; parité |
| S2 | l'envoi prend les assurances de « Mon entreprise » au lieu du bloc | 3 | oracle (variante « Mon entreprise » différente du bloc) ; la liste fermée des outils ; lecture de l'arbre (aucun `monEmetteur` sur le chemin de l'envoi) |
| S3 | une décennale échue au jour de l'instantané est donnée | 3 | oracle |
| S4 | un signe sans certificat est donné | 3 | oracle |
| S5 | un sous-traitant sans justificatif sauté en silence (hors `sansFichier` : ni fichier, ni manquante) | 4 | oracle ; `piecesADonner` ; `contenuDuVolet` (la ligne de la manquante) |
| S6 | l'ordre des pièces inversé | 3 | oracle (ordre écrit) |
| S7 | l'extraction change une phrase de la page | 19 | B.15 et les références |
| S8 | `nomDuFichier` garde le chemin rangé | 18 | `nomDuFichier` mot pour mot |
| S9 | l'extension tirée par `split('.')` du chemin | 18 | `typeTransmis` (chemin sans extension, type relu prioritaire) |
| S10 | « (essai) » d'après `STATUT` au lieu du bloc | 16 | `nomDuFichier` (bloc non essai, `STATUT` essai, et l'inverse) |
| S11 | deux décennales au même nom | 18 | unicité sur la liste entière |
| S12 | le PDF comparé à la taille seule alors que son MD5 est connu | 1 | faux outils (« même taille, autre MD5 ») |
| S13 | l'eTag comparé avec ses guillemets, ou sans minuscules | 1 | `piecesADonner` (eTag `"ABC…"`) |
| S14 | un eTag à tiret comparé comme un MD5 (refus à tort), ou refusé définitivement | 1, 27 | faux outils (l'avis attendu) |
| S15 | une pièce absente de la liste : (forme 1) sautée en silence — ni fichier, ni manquante ; (forme 2) elle arrête l'envoi, un refus au lieu de la manquante (le comportement de la v2) | 4 | faux outils ; `contenuDuVolet` |
| S16 | une pièce trouvée mais différente : (forme 1) acceptée ; (forme 2) rangée parmi les manquantes au lieu d'un refus | 1, 4 | faux outils |
| S17 | l'adresse signée gardée d'une préparation à l'autre | 2 | faux outils (adresse unique par appel) |
| S18 | un téléchargement authentifié : `download()` ; et (forme 2) `downloadFileAsync` sur `…/object/authenticated/…` avec un en-tête `Authorization` | 2 | `verifier-stockage` (méthodes ; « B bis » étendu) |
| S19 | `list` sur `documents` dans une autre fonction, ou sur un autre espace | 2 | `verifier-stockage` (`LIST_PERMIS`) |
| S20 | `ouvrirLaFeuille` appelée dans un `useEffect` ; et (forme 2) par une fonction intermédiaire appelée d'un `useEffect` | 5 | lecture transitive de l'arbre |
| S21 | `failOnCancel` retiré ; et (forme 2) `{ ...optionsDuPartage(…), failOnCancel: true }` | 7 | égalité profonde ; enveloppe exécutée |
| S22 | `anchor` ou `saveToFiles` passé ; et (forme 2) par une propagation | 7 | idem |
| S23 | `excludedActivityTypes` en noms courts ; et (forme 2) `ACTIVITES_EXCLUES` redéfinie dans l'enveloppe | 7 | idem |
| S24 | une adresse `https://` dans `urls` ; et (forme 2) l'adresse signée passée directement à `ouvrirLaFeuille` | 6 | `urlsPourLaFeuille` ; enveloppe exécutée |
| S25 | `e.message` affiché dans le volet ; et (forme 2) `r.message` (l'activité) | 9 | `contenuDuVolet` (valeurs de `TEXTES_DE_L_ENVOI`) ; lecture de `.message` |
| S26 | `import Share from 'react-native-share'` en haut de `partage-devis.js` | 8 | `verifier-imports` (forme, démarrage) |
| S27 | le `require` avant la sonde, ou hors du `try` | 8 | `verifier-imports` (forme) |
| S28 | `TurboModuleRegistry.get('RNShare').open(…)` depuis la fiche ; (forme 2) `NativeModules.RNShare` ; (forme 3) `` get(`RNShare`) `` | 8 | `verifier-imports` (identifiants, littéral) |
| S29 | `partage-devis` ou `fichiers-envoi` importé avec `.js` | 8 | `verifier-imports` (`avecExtension`) |
| S30 | le jumeau web qui `require` le paquet | 8 | `lire-exports` (marque absente du paquet web) ; exports égaux |
| S31 | `essai-du-partage.js` importé en haut de `DevisScreen.js` | 22 | `verifier-imports` ; `lire-exports` |
| S32 | la déconnexion n'efface pas les envois | 11 | F.7 |
| S33 | le démontage de la fiche n'efface pas | 11 | `voletApres` (ordre) ; lecture de l'arbre (exécutant) |
| S34 | la génération pas relue avant `pret` | 12 | faux outils |
| S35 | le verrou du devis gardé jusqu'à la fin de la feuille | 13 | `voletApres` ; faux outils |
| S36 | le verrou du devis pas pris pendant la préparation | 13 | faux outils (suppression concurrente) |
| S37 | le verrou pas rendu sur un refus | 13 | faux outils (compteur) |
| S38 | le bouton rendu pour un document `a_ranger` | 15 | lecture de l'arbre |
| S39 | le bouton rendu au navigateur | 15 | `mesure-devis` ; lecture de l'arbre |
| S40 | le bouton rendu en démonstration | 15 | lecture de l'arbre ; `mesure-devis` |
| S41 | l'accord absent pour un bloc non d'essai « pour son entreprise » | 17 | `contenuDuVolet` |
| S42 | l'avertissement d'essai d'après `STATUT` | 16 | `contenuDuVolet` |
| S43 | `ficheFige` garde « Rien n’a été envoyé à votre client. » | — | copies ; `mesure-devis` (`FIGE_4A`) |
| S44 | un texte dit « Devis envoyé », « bien reçu », « ci-joint » ; et (forme 2) dans un texte COMPOSÉ (un intitulé tapé « Envoyé ») | 10 | règle de 2c-4 (modèles et sorties) |
| S45 | la CGU changée sans sa copie, ou l'inverse | — | `verifier-legal` (mot pour mot) |
| S46 | `VERSION` montée sans bloc d'historique | — | N24 |
| S47 | **retiré** (Q4 = B : aucune attestation renouvelée) | — | — |
| S48 | toutes les décennales préparées ont pris fin, et le volet se tait : (forme 1) aucune alerte ; (forme 2) l'alerte, mais le bouton reste « Ouvrir la feuille de partage » | 29, 30 | faux outils ; `contenuDuVolet` |
| S49 | le message porte le total TTC | 21 | `messageDAccompagnement` |
| S50 | un fichier écrit hors de `devis-envois/<jeton>/` | 6 | `urlsPourLaFeuille` ; enveloppe exécutée |
| S51 | « Rouvrir » sans MD5 | 23 | F.8 |
| S52 | un résultat de feuille arrivé après « ‹ Devis » change l'écran | 14 | `voletApres` |
| S53 | l'envoi ouvert dans une `FeuilleBas` | — | lecture de l'arbre |
| S54 | `envoi-devis` importé par l'aperçu | — | H.2 |

### 7.2 Ceux de la v2 (CTL-14 et les autres critiques)

| n° | défaut posé | garantie | qui doit le refuser |
|---|---|---|---|
| S55 | la décennale prend le chemin du premier signe | 3 | oracle des chemins |
| S56 | tous les signes prennent le chemin du premier | 3 | oracle |
| S57 | le chemin d'un sous-traitant échangé avec celui d'un signe | 3 | oracle |
| S58 | une attestation « en cours » lue dans « Mon entreprise » ajoutée aux pièces (la règle de la v2, Q4 = A, remise) : (forme 1) un outil `assurancesDuJour` ajouté à `preparerLEnvoi` ; (forme 2) un appel de `monEmetteur` dans le gestionnaire de la fiche | 3 | la liste fermée des outils ; lecture transitive de l'arbre ; faux outils |
| S59 | une attestation finie arrête l'envoi (un refus au lieu de l'alerte, le comportement de la v2) | 29 | faux outils |
| S60 | le verrou LOCAL tenu pendant la feuille, la promesse pendante | 13 | `voletApres` ; lecture de l'arbre |
| S61 | la feuille ouverte à la fin de la préparation, dans le MÊME appui | 5 | `voletApres` ; lecture transitive |
| S62 | la génération non relue au second appui | 12 | `voletApres` (ordre) |
| S63 | `adresseTemporaire(chemin)` (une heure) dans `adresseDUnePiece` | 2 | `verifier-stockage` (forme figée) |
| S64 | l'adresse d'AVANT passée au téléchargement | 2 | faux outils (adresse unique) |
| S65 | une pièce comparée à l'eTag d'une AUTRE pièce | 1 | faux outils (eTags distincts) |
| S66 | le volet nomme une autre pièce que celle qui manque, ou une autre raison que la sienne | 4 | `contenuDuVolet` (libellés et raisons distincts par cas) |
| S67 | le message porte une adresse `https` | 21 | `messageDAccompagnement` |
| S68 | une sonde appelée et IGNORÉE | 8 | `verifier-imports` (forme) ; enveloppe exécutée |
| S69 | un refus n'efface pas le dossier | 11 | faux outils |
| S70 | l'ouverture d'une fiche n'efface pas | 11 | lecture de l'arbre |
| S71 | « ‹ Devis » en préparation n'abandonne pas les téléchargements (pas de signal) | 25 | faux outils ; enveloppe exécutée |
| S72 | `effacerLeDossier` sur un chemin avec `..` | 11 | enveloppe exécutée |
| S73 | un téléchargement sans délai | 25 | enveloppe exécutée (horloge virtuelle) |
| S74 | l'accord présent pour un bloc d'essai, ou absent pour une réponse VIDE hors essai | 17 | `contenuDuVolet` |
| S75 | **retiré** (Q4 = B) | — | — |
| S76 | le nom porte le nom du client | 18 | `nomDuFichier` |
| S77 | le chemin de l'envoi écrit en base (un `rpc`, un `update`, un `insert`) | 20 | lecture de l'arbre |
| S78 | un délai chiffré ou une phrase de droit dans le message | 21 | `messageDAccompagnement` |
| S79 | « Rouvrir » prend un objet absent pour une panne de réseau | 23, 24 | F.8 |
| S80 | `telecharger` classe un rejet « status 400 » en `absent` | 24 | `classerUnEchec` (G1) |
| S81 | un rejet de téléchargement traduit en français classé `reseau` | 24 | `classerUnEchec` (M1) |
| S82 | `DestinationAlreadyExists` classé `reseau` | 24 | `classerUnEchec` (CTL-15) |
| S83 | un type inconnu devient `jpg` | 18 | `typeTransmis` (CTL-16) |
| S84 | le bloc de la fiche pas relu à la préparation | 1 | faux outils (bloc relu plus récent, CTL-17) |
| S85 | `rangerDepuisLaFiche` appelé dans un `try … finally` sans `catch` | 26 | F.6 sexies bis |
| S86 | « Réessayez » dans un texte sans le bouton, ou le bouton sans « Réessayez » | 27 | `contenuDuVolet` |
| S87 | « assurance décennale » écrit en dur dans un texte de l'envoi | — | `verifier-pieces` (DROIT-M4) |
| S88 | la marque « User did not share » remise dans `issueDuPartage` | 9 | `lire-exports` (contre-épreuve sur `src/`) |
| S89 | `fini` efface les fichiers | 11 | `voletApres` (T13) |
| S90 | la purge du démarrage absente ; et (forme 2) elle efface aussi `devis-valides/` | 11 | F.7 étendu |
| S91 | « ‹ Devis » en préparation ne rend le verrou du devis qu'à la fin | 13 | faux outils (le verrou libre AVANT la fin du téléchargement) |
| S92 | le verrou du devis rendu deux fois (une préparation abandonnée libère celui de la suivante) | 13 | faux outils (deux préparations entrelacées) |
| S93 | après un abandon, la chaîne crée encore un dossier | 25 | faux outils |
| S94 | une phrase de l'aperçu annonce un autre nombre de pièces que la page | — | parité (E20) |
| S95 | `proposerLeNomAgent` sans la garde `devisValide` | — | lecture de l'arbre (T2) |
| S96 | `BtnOutline` ignore `disabled` ; « Rouvrir » actif pendant la préparation | 13 | `verifier-cibles` ; lecture de l'arbre |
| S97 | les boutons du volet dans le `ScrollView` au lieu du pied | — | `mesure-devis` (§6.8) |
| S98 | l'enveloppe ne recompte pas les adresses converties | 6 | enveloppe exécutée |
| S99 | la phrase `labelAvantSignature` ou `neuf` affichée pour un bloc d'essai ; (forme 2, v3) `coutLabelManquant` ou `coutDecennaleManquante` pour un bloc d'essai | 17 | `contenuDuVolet` |

### 7.3 Ceux de la v3 (Q3 = B, Q4 = B)

| n° | défaut posé | garantie | qui doit le refuser |
|---|---|---|---|
| S100 | le message nomme une pièce manquante : (forme 1) il reçoit les pièces du BLOC au lieu des fichiers préparés ; (forme 2) la manquante passée dans `fichiers` avec un drapeau | 28 | `messageDAccompagnement` (cas à manquantes) ; faux outils |
| S101 | le bouton reste « Ouvrir la feuille de partage » alors qu'une pièce manque ; (forme 2) alors que la seule décennale préparée a pris fin | 30 | `contenuDuVolet` |
| S102 | « … quand même » sans alerte ; (forme 2) pour des décennales en partie finies | 30 | `contenuDuVolet` |
| S103 | les alertes après la liste (dans le défilement) ; (forme 2) rangées parmi les avis | 31 | `contenuDuVolet` (l'ordre) ; `mesure-devis` (visible sans défiler) |
| S104 | l'alerte au bord : (forme 1) une fin égale au jour jugée finie ; (forme 2) la veille jugée en cours | 29 | `alerteDecennale` (les bords) |
| S105 | l'alerte calculée sur les pièces du BLOC : une attestation finie ET introuvable dit « qu’Opus a préparée » | 29 | faux outils (finie et introuvable) |
| S106 | la phrase du coût de la décennale pour un justificatif de label manquant, ou l'inverse ; (forme 2) les deux, toujours | 4 | `contenuDuVolet` |
| S107 | `labelAvantSignature` ET `coutLabelManquant` ensemble | 4, 17 | `contenuDuVolet` |
| S108 | une pièce d'un type hors liste téléchargée quand même ; (forme 2) donnée avec l'extension de son chemin | 4, 18 | faux outils (aucune signature, aucun téléchargement pour elle) ; `typeTransmis` |
| S109 | un téléchargement échoué, l'objet PRÉSENT à la relecture, classé manquant au lieu de `refusTelechargement` | 1, 4 | faux outils |
| S110 | pour une pièce, l'absence vue à la SIGNATURE (ou à la relecture après un échec) arrête l'envoi | 4 | faux outils |
| S111 | `urlsPourLaFeuille` reçoit le nom d'une manquante | 6 | faux outils ; `urlsPourLaFeuille` |
| S112 | une clé que la v3 retire (`refusPieceAbsente`…) laissée dans `TEXTES_DE_L_ENVOI` | 9 | `contenuDuVolet` (aucune clé que rien ne rend) |
| S113 | `preparerLEnvoi` relit « Mon entreprise » « pour information », sans rien ajouter (un appel de `monEmetteur`) | 3 | la liste fermée des outils ; lecture transitive de l'arbre |
| S114 | le PDF du devis introuvable rangé parmi les manquantes (un `pret` sans le devis) | 4 | faux outils |

Les NEUTRALISATIONS à jouer en plus : S12, S15, S20, S24, S35, S44, S52,
S55, S56, S57, S60, S80, et, depuis la v3, S48, S100, S101, S105, S108,
S114 — celles qui restent vertes vont dans `docs/A-FAIRE.md`, avec leur
raison.

---

## 8. Les textes légaux à changer, et la `VERSION`

### 8.1 Ce qui devient faux ou incomplet (LU)

| où | aujourd'hui | avec 2c-4 |
|---|---|---|
| CGU « Vos devis » (`legal.js:1655`, approuvée le 16/12) | rien sur l'envoi | qui envoie, ce qu'Opus ne sait pas, ce qu'il ne garde pas ; et, depuis la v3, que c'est encore l'artisan qui transmet quand Opus lui signale une pièce manquante ou une attestation finie (Q3 = B, Q4 = B) |
| CGU « Bloquer quelqu’un » (`legal.js:1729-1745`) | « un devis déjà validé reste tel quel » | le blocage n'arrête pas un envoi par les applications du téléphone (T14) |
| « Les clients que vous enregistrez » (`legal.js:2450-2537`), ses deux branches | « aucun écran d’Opus ne les montre à quelqu’un d’autre… » ; « … ne les transmet à personne » | vrais à la lettre, trompeurs : le document part chez le client avec son nom, et la copie y reste (DROIT-M10) |
| `CE_QUI_RESTE_D_UN_CLIENT` (`legal.js:1820-1828`) | « … seule la suppression du devis, ou du compte, les efface. » | faux pour une copie déjà partie chez le client (DROIT-M10) |
| `SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE` et sa forme du contrat (`legal.js:1853-1866`) | le justificatif reste dans l'espace privé ; « seule la suppression … les efface » | Opus le prépare pour accompagner le devis quand la page dit que l'entreprise détient un label — introuvable, Opus le dit à l'artisan (Q3 = B), d'où « prépare » et non « l'accompagne » (v3) ; la copie reste chez le client (DROIT-m4, et la v2 : même promesse que la précédente) |
| « À qui vos données sont transmises » (`legal.js:2540-2582`) | Supabase, Cloudinary, l'État, VIES, Anthropic, puis les clauses contractuelles types | l'envoi passe par l'application choisie par l'artisan — une phrase APRÈS celle des clauses (DROIT-M9) |
| « Cookies et traceurs » (`legal.js:2735-2761`) | l'aperçu, le document fabriqué, le document rouvert | les fichiers préparés pour l'envoi, et la purge à la prochaine ouverture (M6) |
| « Pourquoi, et sur quelle base » (`legal.js:2310`) | — | le téléchargement pour l'envoi |
| « Ce que nous ne collectons pas » (`legal.js:2269-2277`) | — | ce qu'Opus ne sait pas de l'envoi (DROIT-m3) |
| « Vos documents professionnels » (`legal.js:2279-2307`) | « … servent à accompagner vos devis » | Opus prépare ceux qu'un devis cite pour l'accompagner quand l'artisan l'envoie (DROIT-m6 ; v3 : « prépare », et non « l'accompagnent » toujours, Q3 = B) |
| « Ce que les autres voient de vous » (`legal.js:2190`) | les documents des devis validés dans des espaces privés | ils n'en sortent que par l'envoi de l'artisan (DROIT-m6) |
| « Ce que nous collectons » (`legal.js:1885`) | — | **inchangé** (Q2 = A) |

### 8.2 Les phrases, mot pour mot

Les deux premières sont à **approuver par le propriétaire** avant leur commit
(§2). Chaque phrase est placée APRÈS le fragment figé de sa section (les
fragments de §E.2 sont des chaînes figées, LU
`scripts/verifier-legal.mjs:4560-4600`) ; aucune ne cite un article ;
`mentions-sources.json` ne change pas.

- **CGU « Vos devis », à la fin** : « Avec « Envoyer à votre client », c’est
  vous qui transmettez, sous votre responsabilité, le document d’un devis
  validé et ses pièces, par l’application de votre téléphone que vous
  choisissez — y compris quand Opus vous signale qu’une pièce manque ou
  qu’une attestation a pris fin ; Opus ne l’envoie pas lui-même, ne sait pas
  s’il est arrivé, et n’en garde aucune trace. » — la v3 y ajoute « — y
  compris quand Opus vous signale qu’une pièce manque ou qu’une attestation a
  pris fin » (Q3 = B, Q4 = B : c'est l'artisan, averti, qui décide). Aucun mot
  interdit par la règle de 4b, qui juge toute cette CGU (ni « envoi », ni
  « envoyé », ni « remis » : « Envoyer » et « l’envoie » ne sont pas ces mots,
  LU les expressions de `scripts/verifier-legal.mjs:4726-4740`) ; « signale »
  et « manque » non plus.
- **CGU « Bloquer quelqu’un », après « … et l’artisan qu’il concerne le lit
  toujours. »** : « Envoyer un devis déjà validé passe par les applications
  de votre téléphone, hors d’Opus : le blocage ne l’arrête pas. »
- **« À qui vos données sont transmises », APRÈS « … contractuelles types de
  la Commission européenne. »** : « Quand vous envoyez un devis à votre
  client, Opus ne le transmet à personne : votre téléphone ouvre sa feuille
  de partage, et c’est l’application que vous choisissez qui l’achemine,
  selon ses propres conditions — ce n’est pas un prestataire d’Opus. »
- **« Les clients que vous enregistrez », branche affichée, après « … ils
  partent entièrement avec votre compte. »** : « Le document d’un devis
  validé porte le nom de votre client, et son adresse si sa fiche en a une.
  Quand vous le lui transmettez, c’est vous qui le faites, par l’application
  de votre téléphone que vous choisissez : Opus ne le transmet à personne, et
  ce que vous lui avez transmis reste chez lui, même si vous supprimez
  ensuite le devis ou votre compte. »
- **sa branche du contrat** (3e personne ; « l’artisan », l'exception déjà
  nommée) : « Le document d’un devis validé porte le nom du client, et son
  adresse si sa fiche en a une ; c’est l’artisan qui le lui transmet, par
  l’application de son téléphone qu’il choisit : l’éditeur ne le transmet à
  personne, et ce que l’artisan lui a transmis reste chez lui, même si le
  devis ou le compte de l’artisan est supprimé ensuite. »
- **`CE_QUI_RESTE_D_UN_CLIENT`, à la fin** : « Ce que vous avez déjà transmis
  à votre client reste chez lui : supprimer le devis dans Opus ne l’efface
  pas chez lui. »
- **`SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE`, à la fin** : « Quand vous
  envoyez à votre client un devis qui dit que cette entreprise détient un
  label, Opus prépare son justificatif pour l’accompagner ; une fois chez
  votre client, supprimer ce devis dans Opus ne l’efface pas chez lui. » — et
  **sa forme du contrat** : « Quand l’artisan envoie à son client un devis
  qui dit que cette entreprise détient un label, l’éditeur prépare son
  justificatif pour l’accompagner ; une fois chez le client, supprimer ce
  devis ne l’efface pas chez lui. » (la v2 disait « son justificatif
  l’accompagne » : avec Q3 = B, un justificatif introuvable ne l'accompagne
  pas, et la phrase aurait été fausse ce jour-là ; ces deux constantes,
  depuis « Un devis validé », sont jugées par la règle de 4b, LU
  `scripts/verifier-legal.mjs:4685-4694` : aucune de ces phrases n'y porte un
  mot interdit — « envoyez », « envoie » ne sont pas « envoyé » ni « envoi »)
- **« Cookies et traceurs », après « … puis effacé quand vous le fermez, et à
  votre déconnexion. »** : « Le document d’un devis et ses pièces, quand vous
  les préparez pour votre client, y sont téléchargés juste avant que votre
  téléphone ouvre sa feuille de partage : Opus les efface quand vous quittez
  la fiche du devis, quand vous en préparez de nouveaux, et au plus tard à la
  prochaine ouverture d’Opus ou à votre déconnexion. L’application que vous
  choisissez pour l’envoyer en garde sa propre copie, selon ses règles. »
  (sans le NOM « envoi ») ; et la phrase du document rouvert gagne « , et au
  plus tard à la prochaine ouverture d’Opus » (T23, `devis-ouverts/`) ;
- **« Pourquoi, et sur quelle base »** : « Télécharger sur votre téléphone le
  document d’un devis validé et ses pièces, pour que vous les transmettiez à
  votre client : exécution du contrat. »
- **« Ce que nous ne collectons pas »** : « Quand vous envoyez un devis, Opus
  ne sait pas à qui, ne voit pas le message tel que vous l’envoyez, et ne
  garde pas l’application choisie. » (DROIT-m3 : Opus RÉDIGE le message
  proposé et reçoit l'activité, qu'il ne garde pas)
- **« Vos documents professionnels », à la fin** : « Opus prépare ceux qu’un
  devis validé cite, pour qu’ils l’accompagnent quand vous l’envoyez à votre
  client. » (v3 : la v2 disait « Ceux qu’un devis validé cite
  l’accompagnent… », faux pour une pièce introuvable, Q3 = B)
- **« Ce que les autres voient de vous », à la fin** : « Le document d’un
  devis validé et les pièces qu’il cite ne sortent de ces espaces que quand
  vous les envoyez vous-même à votre client. »

### 8.3 La règle de vocabulaire de 2c-4

**Elle s'applique** à la liste fermée `TEXTES_2C4` (§6.5) ET aux sorties de
`contenuDuVolet` et de `messageDAccompagnement` sur tous les cas de §6.2, les
valeurs tapées remplacées par un jeton neutre. **Elle reprend** la règle de 4b
(LU `scripts/verifier-legal.mjs:4726-4740`) **sauf** le nom « envoi » (le
geste existe, c'est l'artisan qui le fait), avec la même frontière de mot
(`(?<![\p{L}_])`, jamais `\b`) et l'exception « vérifiez votre réseau »
(minuscules). **Elle ajoute, par RACINES** (DROIT-M3, CTL-20) :

| racine | attrape |
|---|---|
| `arriv` | « est arrivé », « arrivera » |
| `reçu`, `recevr`, `réception` | « a reçu », « recevra », « accusé de réception » |
| `transmis`, `transmettr` | « a transmis », « transmettra » |
| `expédi` | « expédié », « expédition » |
| `parvenu` | « est parvenu(e)(s) » |
| `parti(e)(s)` | « est parti », « partie » |
| `réussi` | « envoi réussi » |
| `joint(e)(s)`, `ci-joint`, `annexé(e)(s)`, `livré(e)(s)`, `délivré(e)(s)` | — |
| `s’envoie` | « il s’envoie » (qui efface l'artisan) |
| « Opus » suivi, à 20 caractères au plus, de `envoie`, `enverra`, `envoyer`, `a envoyé`, `transmet`, `a transmis`, `transmettra`, `achemine` | « Opus envoie le devis » |

**Chaque passage attrapé doit être une phrase PERMISE**, écrite en toutes
lettres dans le contrôle avec sa raison (une négation, une condition, un
geste de l'artisan) : au moins « Opus ne saura pas si le message est parti,
ni s’il est arrivé », « Opus ne sait pas si le devis est arrivé chez votre
client », « S’il est déjà parti chez votre client », « rien n’est parti »
(dans chaque refus), « ne sait pas s’il est arrivé », « Opus ne l’envoie pas
lui-même », « Opus ne le transmet à personne » (deux fois), « l’éditeur ne le
transmet à personne », « ce que vous lui avez transmis », « ce que l’artisan
lui a transmis », « Ce que vous avez déjà transmis à votre client »,
« Opus ne sait pas à qui » — la liste exacte se fige à la construction,
**mesurée** alors sur `TEXTES_2C4` (DROIT-M2 : la mesure de la v1 portait sur
d'autres textes). « joindre » (l'infinitif) reste permis. **Contre-épreuves
écrites dans le contrôle** : les dix de la lecture « droit » et les huit de
la critique qui passaient (rejouées par `eprouver-cahier.mjs` : 8 sur 10
passaient l'ancienne règle), plus « Opus a transmis », « transmettra »,
« expédié », « est parvenu », « votre client recevra », « Devis envoyé » dans
un texte COMPOSÉ — chacune doit être refusée. Et le message refuse `http`.
**La v3 ajoute trois contre-épreuves** — « la pièce manquante est partie »,
« votre client recevra l’attestation finie », « elle est jointe quand
même » — et ses textes nouveaux (les alertes, §4.5.3 ; la clause de la CGU
et les deux phrases de §8.2) ne portent aucune racine attrapée ni aucun mot
de la règle de 4b (relu à l'écriture de la v3 ; DÉDUIT jusqu'à la mesure de
la construction). « joindre » y est à l'infinitif (« La loi demande de
joindre… »), ce que la règle permet.

### 8.4 La `VERSION`

`VERSION = '2026-12-JJ'` — la date du commit des textes, jamais plus loin que
le lendemain, jamais la même qu'un texte précédent (LU `legal.js:97-103`),
suivie d'un bloc d'historique « /* JJ/12/2026 — ENVOYER UN DEVIS À SON
CLIENT (étape 2c-4) » qui nomme ses faits (le geste de l'artisan ; ce qu'Opus
ne voit pas et ne garde pas ; les fichiers préparés et leur effacement ; le
justificatif d'un sous-traitant qui part ; la copie qui reste chez le client ;
le blocage qui n'arrête pas l'envoi ; ce qu'Opus fait d'une pièce
introuvable et d'une attestation finie — il le dit à l'artisan, qui
décide ; « RIEN D'AUTRE : aucune donnée
collectée » ; « LA MÊME LIMITE » : aucun écran ne fait ré-accepter les
conditions, Q3 du 10/12), puis « /* VERSION PRÉCÉDENTE : '2026-12-17'. */ ».

---

## 9. Les risques, et ce qui ne se vérifie pas ici

### 9.1 Ce qui pourrait arrêter l'étape

- **`RNShare` absent d'Opus Dev**, ou la feuille qui ne s'ouvre pas : la sonde
  le dit (deux lignes distinctes) ; plan B (§3.5), une reconstruction. NON
  MESURÉ : « il a compilé, il n'a jamais tourné ».
- **Une application qui perd une pièce** quand des fichiers de types mêlés
  (PDF et JPEG) partent ensemble, ou quand un message les accompagne : la
  sonde le mesure (essais A, B, D) ; on le dira à l'artisan s'il le faut, et
  le message tombe (Q5).
- **Un effacement qui fait partir un message sans pièce**, même avec la règle
  de T13 : l'essai C le dit ; on revoit la règle avec le propriétaire.

### 9.2 Ce qui pourrait tromper sans rien casser

- **La promesse qui ne revient jamais** (quatre cas lus dans le natif) : le
  volet reste en `feuille` ; « ‹ Devis » reste actif, et aucun verrou n'est
  tenu (T4). Tenu par la machine d'états, jamais vu.
- **Une présentation refusée par iOS** pour une autre raison qu'une `Modal`
  (une alerte du système) : même parade ; `feuilleDemandee` le dit.
- **Le délai par fichier** (T21) est une estimation : trop court sur un réseau
  de chantier, il fera dire `refusLent` à tort ; trop long, il retiendra
  l'artisan. À remesurer sur l'iPhone, et à régler une fois.
- **L'arrière-plan** : arrêter la préparation quand Opus passe en
  arrière-plan est prudent (DÉDUIT) ; si la sonde montre qu'un téléchargement
  de premier plan survit 30 s en arrière-plan, la règle peut s'assouplir.
- **Mail Drop** au-delà de 20 Mo, et la réduction d'image de Mail (DÉDUIT ;
  les avis le disent ; la sonde le mesure, essais D et E). Le cas réel pèse
  environ 8,5 Mo (MESURÉ par la forme : 76 514 + 8 132 170 octets, plus le PDF
  du devis).
- **Un HEIC chez un client sous Windows** (DÉDUIT) : aucun aujourd'hui (6 PDF
  et 2 JPEG dans `documents`, MESURÉ par la lecture « droit »), mais Fichiers
  et la Photothèque en laissent entrer (LU `src/lib/media.js:272-281`,
  `:348-361`).
- **Une pièce remplacée par un client modifié** (une adresse d'envoi signée
  `x-upsert`, STO-2, MESURÉ sur `devis` le 14/12, DÉDUIT sur `documents`) : la
  comparaison prouve « objet ACTUEL », pas « objet du jour de la
  validation ». Seule l'option D de la lecture « code » (figer les empreintes
  des pièces à la validation) le fermerait ; hors de 2c-4 (§10).
- **La date de fin de l'attestation** (T30) se juge au jour de Paris de
  l'horloge du TÉLÉPHONE (la famille « deux jours, deux horloges » de
  2b-3) : un téléphone à l'heure fausse avertit à tort, ou se tait, et ne
  bloque rien (DÉDUIT).
- **Un devis qui part sans une pièce que sa page annonce** (Q3 = B) : le
  client lit « à joindre » ou « à annexer » et ne trouve pas la pièce ; le
  message ne la nomme pas et ne dit pas qu'elle manque — c'est l'artisan,
  averti en tête du volet, qui choisit. Rare : OP032 à la validation, et
  personne ne retire un fichier de `documents` (T29). Au juriste (J-E11).
- **Une attestation finie qui part** (Q4 = B) : elle ne couvre en principe
  que les chantiers ouverts jusqu'à sa date (A. 243-3) ; l'alerte le dit à
  l'artisan, jamais au client. Au juriste (J-E3, J18).
- **Le type hors liste** (T10) est le seul cas RÉEL de T29 aujourd'hui (une
  image de Fichiers qui n'est ni JPEG, ni PNG, ni HEIC, ni WebP, ni GIF, ni
  TIFF) ; la vraie base n'en a aucun : 6 PDF et 2 JPEG dans `documents`
  (MESURÉ par la lecture « droit », par la forme).
- **Un eTag non MD5 sur un gros fichier** : la taille seule et l'avis (T11) ;
  l'essai sur la vraie base mesure 10 et 20 Mo avant.
- **Les métadonnées du PDF validé** (Creator, Producer, écrites par iOS, que
  le tampon garde, LU `src/lib/tampon-valide.js:135-142`) partiront chez le
  client : elles peuvent nommer « Opus Dev » et la version d'iOS ; aucune
  donnée du client (DÉDUIT). À relever sur un vrai document validé, puis
  décider (K-m9 de 2c-1).
- **`__DEV__` pour reconnaître Opus Dev** (T28) : vrai quand Opus Dev est servi
  par `npx expo start` ; un Opus Dev servi avec `--no-dev` le verrait faux et
  ne montrerait pas le bouton d'un devis d'essai (DÉDUIT, sans danger).

### 9.3 Ce qui ne se vérifie PAS ici (dit comme tel)

- la feuille de partage elle-même, son contenu, son ordre, VoiceOver sur
  elle ;
- le nom reçu chez le client, par chaque application ;
- ce que rend `success` pour chaque activité ;
- le temps d'un téléchargement et d'un MD5 de 10 Mo sur l'iPhone (DÉDUIT :
  quelques dizaines de millisecondes pour le MD5) ;
- les erreurs exactes de `File.downloadFileAsync` sous iOS : LUES dans le
  Swift, à MESURER par l'essai F de la sonde avant d'écrire `classerUnEchec`
  pour de bon ;
- l'iPad (la bulle centrée, LU `RNShare.mm:394-401`) ; Android ;
- la lecture qu'un juriste ferait de chaque phrase (§8, `accord`, `neuf`,
  `labelAvantSignature`, les alertes de T29 et de T30, les J-E).

**Les deux questions au juriste que les réponses du 22/12 rendent
pressantes**, à joindre à la liste J-E de la lecture « droit »
(`docs/travail-2c-4/3-lecture-droit.md:555-588`) :

- **J-E3** (déjà posée) — l'attestation citée par un devis validé a pris
  fin entre la validation et l'envoi : laquelle joindre (A. 243-3) ? Le
  propriétaire a choisi l'ancienne, avec une alerte à l'artisan (Q4 = B) :
  est-ce assez ?
- **J-E11** (nouvelle) — un devis validé dont la page dit « à joindre » ou
  « à annexer » une pièce part sans elle, parce qu'Opus ne l'a pas trouvée
  ou ne sait pas préparer son fichier (Q3 = B) : quelle conséquence, pour
  l'attestation décennale (C. assur. L. 243-2) et pour un justificatif de
  label (C. conso. L. 224-114 II, L. 224-115, L. 242-51 II) ? L'artisan qui
  la joint lui-même au message, ou plus tard, s'acquitte-t-il de
  l'obligation ? Le message proposé doit-il dire qu'elle manque ?

---

## 10. Ce qui n'est pas fait dans 2c-4, et pourquoi

| ce qui n'est pas fait | pourquoi |
|---|---|
| le formulaire de rétractation en fichier à part (Q6 = A) | Opus ne sait pas encore prouver quelle page du PDF est le formulaire ; J-V3, J-E10 au juriste ; la promesse de 2c-2 (DR8, DR10) devient « plus tard », dite dans CLAUDE.md et A-FAIRE |
| « jointe » / « annexé » sur la page | la page est figée à la validation (§1.3) ; C10, J-E4 au juriste |
| une trace des envois, ou l'accord du client recueilli et daté (Q2 = A) | Opus ne sait pas si l'envoi a eu lieu ; une case cochée par l'artisan ne prouve pas l'accord du client (J-E2) |
| l'exemplaire daté « signé par les parties » (L. 221-9) | il vient APRÈS la signature : le lot de la signature (J-V6) |
| la signature du client dans Opus | un lot à part, après 2c-5 |
| une boîte e-mail Opus | décidé : la feuille de partage d'abord (`docs/A-FAIRE.md:6745-6752`) |
| la conversion des images en PDF (Q7 = A) | un module à écrire et à éprouver ; une pièce d'un devis validé ne change de toute façon plus |
| un refus quand une pièce citée est introuvable, sans fichier ou d'un type non transmis | la réponse du propriétaire à Q3 (« Il envoie sans elle », 22/12) : l'artisan est averti en tête du volet (T29, T31) |
| la relecture de « Mon entreprise » à l'envoi, pour ajouter une attestation renouvelée | la réponse du propriétaire à Q4 (« L'ancienne, avec une alerte », 22/12) : l'alerte de T30 |
| dire au client, dans le message, qu'une pièce manque | le message ne nomme que les fichiers préparés (T29) ; le dire au client est une décision à part, avec le juriste (J-E11) |
| figer les empreintes des pièces à la validation (option D) | elle change `valider_devis`, sa forme figée, l'essai 55 et les procédures |
| CONTRE-SEC-1 côté base, et un recomptage des crochets à l'envoi (T15) | une migration ; seul un client modifié y arrive |
| SEC-3, la phrase d'OP029 | deux migrations ; ne mordent pas aujourd'hui |
| SEC-4 du blocage (T14) | l'envoi passe hors d'Opus ; reste ouvert dans A-FAIRE avec la phrase de CTL-19 |
| l'écran de ré-acceptation des CGU | décision Q3 du 10/12 |
| la réponse à J-V1, et les drapeaux `MENTIONS_RELUES_*` | au juriste ; condition du premier VRAI envoi |
| un envoi depuis le navigateur ou Android | la feuille multi-fichiers n'existe que sur l'iPhone ; Opus Android n'est pas construit |
| un lien envoyé au client | jamais (PLAN-DEVIS.md:2926) |
| un état « envoyé » dans « Mes devis » | Opus ne le sait pas (Q2) |
| ranger les devis remis, et la version 2 | 2c-5 |
| les métadonnées Creator / Producer (K-m9) | à relever, puis décider (§9.2) |

---

## Annexe — les fichiers que 2c-4 touche

| fichier | livraison | ce qui change |
|---|---|---|
| `src/lib/partage-devis.js`, `src/lib/partage-devis.web.js` | 2c-4a | nouveaux : l'enveloppe et son jumeau |
| `src/lib/fichiers-envoi.js`, `src/lib/fichiers-envoi.web.js` | 2c-4a | nouveaux : les fichiers préparés |
| `src/lib/envoi-devis.js` | 2c-4a (réduit), 2c-4b (complet) | nouveau, pur ; en 2c-4b, avec `alerteDecennale` et les manquantes (v3) |
| `src/lib/essai-du-partage.js` | 2c-4a | nouveau, Opus Dev seulement ; retiré à la clôture du diagnostic |
| `src/screens/DevisScreen.js` | 2c-4a, 2c-4b | la zone d'Opus Dev : la sonde ; puis « Exemple : volet d'envoi » ; `effacerLesEnvois` à la sortie |
| `src/lib/empreintes-apercu.js` | 2c-4a, 2c-4b | `TEXTES_D_OPUS_DEV` gagne les textes de la sonde et des états d'exemple |
| `src/OpusApp.js` | 2c-4a, 2c-4b | la purge (montage, `start()`), la déconnexion ; la garde de `proposerLeNomAgent` |
| `scripts/verifier-imports.mjs`, `scripts/verifier-apercu.mjs`, `scripts/lire-exports.mjs`, `scripts/verifier-devis.mjs` (F.7) | 2c-4a | l'enveloppe, les gardes, les marques, la purge |
| `scripts/verifier-apercu.mjs` (`CAS_A`), `scripts/donnees/apercu-empreintes.json`, `scripts/donnees/apercu-pages-sans-logo.json` (et la référence validée si K.1 bis compose le même corpus), `scripts/verifier-devis.mjs` (l'oracle des chemins) | 2c-4b, étape 1 | le corpus adverse et l'oracle, AVANT l'extraction |
| `src/lib/document-devis.js` | 2c-4b | `piecesCiteesParLaPage`, appelée par la composition (aucun document changé) |
| `src/lib/types-fichiers.js`, `src/screens/ConversationScreen.js` | 2c-4b | `poidsLisible` déménagée |
| `src/lib/storage.js` | 2c-4b | `objetIntrouvable` exportée |
| `src/lib/api.js` | 2c-4b | `lireUnePiece`, `adresseDUnePiece`, `adresseDuDocument` qui dit sa raison, `relireLeBloc` |
| `src/lib/devis-pdf.js` | 2c-4b | « Rouvrir » : MD5, délai, signal, raison |
| `src/screens/FicheDevisValide.js` | 2c-4b | le bouton, le volet, la machine d'états, le `catch` de « Ranger » |
| `src/components/VoletEnvoi.js` | 2c-4b | nouveau, présentation pure |
| `src/components/ui.js` | 2c-4b | `BtnOutline` gagne `disabled` |
| `src/data/volet-exemples.js` | 2c-4b | nouveau, Opus Dev seulement |
| `src/lib/devis.js` | 2c-4b | `listeVide`, `ficheFige`, `ficheARanger`, `suppressionCorps` |
| `src/lib/etapes-apercu.js` | 2c-4b | les quatre phrases de `phraseDesPiecesAJoindre` |
| `src/data/legal.js` | 2c-4b | §8, `VERSION`, historique |
| `scripts/verifier-devis.mjs`, `-stockage`, `-legal`, `-etats`, `-apercu`, `-cibles`, `scripts/mesure-devis.mjs` | 2c-4b | §6 |
| `supabase/schema.sql` | — | **inchangé** (sauf Q2 = B ou C, §3.3) |
