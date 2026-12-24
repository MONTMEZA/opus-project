# 2c-4b — relecture unique, angles CODE, SÉCURITÉ et CONTRÔLES

Le 23/12/2026, vers 0 h 50 (heure de Paris), sur `5da8223`
(`git log d3a64ff..HEAD` : dix commits). Le dépôt n'a PAS été modifié : les
sabotages ont été joués dans un clone, `/dev/shm/relecture-cc` (lien
`node_modules`), retiré à la fin. Les journaux et les sabotages sont dans
`/tmp/claude-0/s/356276643999/scratchpad/2c-4/construction-2c-4b/relecture/`.

Lu : `git diff d3a64ff..HEAD` (34 fichiers), les quatre passations, le cahier
v3 (§0, §4, §5), `7-questions.md`, `8-essai-iphone-2c-4a.md`.

## Ce qui a été vérifié, et qui tient (aucun constat)

| angle | ce qui a été cherché | preuve |
|---|---|---|
| démarrage | un cycle d'imports, un module natif chargé à l'import | MESURÉ : la fermeture transitive des imports d'`envoi-devis.js` (23 fichiers) ne contient ni `api.js` ni React ; `react-native-share` n'est chargé que par un `require` dans un `try`, dans une fonction (`partage-devis.js:107`), après `requireOptionalNativeModule` (`partage-devis.js:85-92`), qui passe par `TurboModuleRegistry.get` sans lever (LU `expo-modules-core/src/requireNativeModule.ts`) ; pas de `StrictMode` (MESURÉ, grep). GitHub vert sur `5da8223` (MESURÉ, `gh api …/check-runs` : `verifier` et `essais-sql` success). |
| fichier d'un autre compte | un chemin pris hors du bloc figé, ou d'un autre dossier | LU `envoi-devis.js:526-570` : le bloc est RELU (`relireLeBloc`), son `devis_id` et son `pro_id` comparés aux outils (l. 1460), le document au chemin exact `<pro_id>/<devis_id>.pdf`, chaque pièce sous `^<pro_id>/[^/]+$` ; sabotage C4 (la garde de la décennale retirée) refusé par 4b.3 bis (MESURÉ). |
| adresses signées | une durée trop longue, une adresse gardée | LU `api.js:4298` et `4318` : 60 s, une neuve à chaque appel ; la liste fermée des quatre appels d'`adresseTemporaire` (`verifier-stockage`) ; le logo, 3600 s, date de M2 (pas de 2c-4b). |
| verrous | le verrou du devis tenu après un abandon | LU `envoi-devis.js:1374-1383` (l'écouteur de l'abandon) ; sabotage C1 (l'écouteur retiré) refusé par 4b.10 b (MESURÉ). La machine (4b.12, 346 176 suites) tient le verrou local et la feuille. |
| courses | deux appuis rapprochés | LU `FicheDevisValide.js:555-575` : `envoiRef` change de façon SYNCHRONE avant tout rendu ; un second « Envoyer », « Ouvrir », « Réessayer » trouve l'état déjà changé (`garder`). |
| promesses | une attente qui bloque l'écran | toute lecture a un délai (10 s), tout téléchargement un délai (`delaiPour`) et le signal ; la feuille qui ne rend jamais la main laisse « ‹ Devis » libérer tout (LU `voletApres`, cas `retour` depuis `feuille`). |
| fichiers | un fichier préparé laissé hors des cas voulus | les sabotages C6, C12, C13 (`telecharger` qui ignore le signal, `effacerLeDossier` qui n'efface rien, un dossier hors du cache) refusés par 4a.7 et 4a.8 (MESURÉ). |
| l'extraction (T8) | un document changé par `piecesCiteesParLaPage` | MESURÉ (node, les trois fichiers à `d3a64ff` et à `HEAD`) : `apercu-pages-sans-logo.json` 294 → 308, `apercu-pages-validees.json` 304 → 318, `apercu-empreintes.json` 316 → 330 entrées, **0 entrée changée, 0 absente** ; le commit de l'extraction (`cfcba2b`) ne touche aucun fichier de `scripts/donnees/` ; aucun changement dans `instantane-devis.js`, `devis-html.js`, `composition-apercu.js`. LU : la sous-traitance était déjà DANS `if (coches.length)` avant l'extraction (`git show d3a64ff:src/lib/document-devis.js`, l. 947-1022) : la fonction extraite a la même portée. |
| poids | la marge sous l'alarme | MESURÉ (journal GitHub de `5da8223`) : `.hbc` iOS 8 199 705 octets, plafond 8 227 733, **marge 28 028**, au-dessus de la règle des 15 000 ; elle était de 153 514 sur `3ed50ac` (le paquet du partage entre dans la version publiée, voulu). À remesurer à la prochaine étape. |
| contrôles de la chaîne pure | une forme figée là où il faut un comportement | les huit sabotages de `sab3.json` (la chaîne, les noms, « Annoter », les fichiers) sont refusés par des vérifications qui FONT TOURNER le code (4a.1, 4a.2, 4a.4, 4a.7, 4a.8, 4b.3 bis, 4b.10 b) — MESURÉ. |

## Les constats, chacun contredit, et seulement ceux qui tiennent

### C1 — moyen (contrôles) : ce que la FICHE exécute n'est gardé que par sa forme, et sept retouches passent `npm run verifier`

**Constat.** 4b.17 fige les NOMS des cas d'`executerUnOrdre`
(`verifier-devis.mjs:24391-24394`) et la valeur de SEPT outils de
`preparerLEnvoi` (l. 24410) ; ni le CORPS des cas, ni les autres outils
(`jour`, `effacerLeDossier`, `effacerLesEnvois`, `relireLeBloc`…) ne sont
tenus. Or les garanties 11 (rien ne reste), 13 (les verrous), 25 (l'abandon
arrête tout), 29 (l'alerte de la décennale) et CTL-17 (le bloc relu) passent
par cette colle (`FicheDevisValide.js:499-512`, `531-545`), et elle ne peut
tourner ni sous `node` ni au navigateur (le vrai volet ne s'y ouvre pas).

**Preuve — MESURÉ dans le clone.** Six retouches posées ENSEMBLE, sans aucune
alerte de linter de plus (`npx eslint` sur le fichier : vide) :
`npm run verifier` → « ✔ Les 60 contrôles passent », code 0 (journal
`combo2-verifier.log`) :

| | la retouche | ce qu'elle ferait sur l'iPhone |
|---|---|---|
| R1 | `case 'effacerDossier':` vidé | les fichiers préparés (nom et adresse du client) restent au démontage de la fiche |
| R2 | `case 'rendreVerrouLocal':` vidé | après la première préparation, le verrou local reste tenu : « Envoyer », « Rouvrir » et « Supprimer ce devis » ne font plus rien jusqu'à la sortie de la fiche |
| R3 | `case 'abandonner':` sans `abort()` | « ‹ Devis » et l'arrière-plan n'arrêtent plus les téléchargements ; le verrou du devis reste tenu jusqu'à leur fin |
| R4 | `jour: () => jourAParis(new Date(0))` | l'alerte d'une décennale finie (Q4 = B) ne sort jamais |
| R5 | l'outil `effacerLeDossier` muet | un refus n'efface plus ce qu'il a préparé |
| R6 | l'outil `effacerLesEnvois` muet | la purge de la préparation ne fait plus rien |

Et R12 seule, `relireLeBloc` remplacé par le bloc gardé par la fiche (CTL-17) :
`npm run verifier` code 0, « ✔ Les 60 contrôles passent » (`combo3-verifier.log`).
Contre-épreuve : la même méthode sur « Rouvrir » (R9, R11) est refusée par
F.8, qui fige le bloc `try` de `rouvrir` en entier (MESURÉ, `sab4-res.json`).

**Contradiction.** Ce ne sont pas des défauts présents : le code d'aujourd'hui
fait ce qu'il faut (LU). Mais la propriété n'est tenue par rien qui la VOIE :
F.8 quater vérifie que le démontage ENVOIE `demontage`, pas que la fiche
EXÉCUTE ses ordres ; `mesure-devis` ne voit pas le vrai volet et n'est pas
dans `npm run verifier`. Figer les corps et les outils restants coûte ce que
F.8 quater fait déjà pour la « colle » de `devis-pdf.js`. Le constat tient,
au rang moyen.

**Correction.** Figer ENTIERS, dans 4b.17, le corps d'`executerUnOrdre`
(cas par cas) et la valeur de CHACUN des 22 outils de `preparerLEnvoi` (la
liste fermée `OUTILS_DE_L_ENVOI`), comme F.8 quater ; éprouver avec R1 à R6
et R12.

### C2 — mineur (code, affichage) : après « Ce devis n'existe plus », « Revenir au devis » montre le devis comme s'il existait

**Preuve — MESURÉ sous node** (`relecture/disparu.mjs`) : `preparerLEnvoi`
avec un bloc relu « absent » rend `{"genre":"refus","cle":"refusDevisDisparu"}`
SANS `relireLaFiche` ; la machine donne les ordres `rendreVerrouLocal`,
`annoncer`, `vibrer` ; le volet dit « Ce devis n’existe plus, ou n’est plus à
vous : rien n’est parti. Revenez à « Mes devis ». » et son seul bouton est
« Revenir au devis » → `retour`. LU `envoi-devis.js:1452`, `1455` (aucun
`relireLaFiche`, contre l. 1568 et 1581) : la fiche revient sur sa lecture
d'AVANT — le devis supprimé, « Validé », avec « Envoyer à votre client ».

**Contradiction.** Il faut que le devis soit supprimé ailleurs pendant que la
fiche est ouverte ; le geste suivant (« Rouvrir », « Envoyer ») relit et le dit.
Rare, sans perte : mineur.

**Correction.** `refus('refusDevisDisparu', { relireLaFiche: true })` aux deux
endroits (la fiche relue montre alors la phrase d'OP027), ou un bouton qui
mène à « Mes devis ».

### C3 — mineur (code, affichage) : « Rouvrir » reprend un refus d'ENVOI, et son « Réessayer » relit un bloc périmé

**Preuve — LU.** `FicheDevisValide.js:387` : sur `different`,
`TE.refusDocumentDifferent` — « Le document téléchargé n’est pas celui qui a
été rangé pour ce devis : rien n’est parti. Réessayez. » ; « rien n’est
parti » n'a pas de sens hors d'un envoi. Et l. 384 : l'empreinte attendue vient
de `lu.bloc`, la lecture de l'OUVERTURE ; « Réessayer » rappelle `rouvrir` sur
le même `lu` (aucun `setRelire` sur `different`) : si le bloc a été récrit
ailleurs (un second rangement, SEC-4 de 2c-3b-3), le refus revient à chaque
appui jusqu'à la sortie de la fiche — l'envoi, lui, relit le bloc (CTL-17).

**Contradiction.** C'est ce que prescrit le cahier (§4.4) ; « Réessayer » sert
le cas du cache du réseau de diffusion (MESURÉ le 14/12) ; le second rangement
depuis un autre appareil est rare. Mineur, un texte à montrer au propriétaire.

### C4 — mineur (code) : `feuilleRef` est écrite et jamais lue

**Preuve — MESURÉ (grep).** `FicheDevisValide.js:173`, `544`, `545` : trois
occurrences, aucune lecture. La machine tient déjà `feuilleEnCours`. Code
mort, sans effet.

### C5 — mineur (sécurité, défense en profondeur) : `telecharger` accepte encore `http://`

**Preuve — LU.** `fichiers-envoi.js:131` : `/^https?:\/\/[^\s]+$/` ; le seul
utilisateur de `http://` était la sonde, retirée (`e412827`).

**Contradiction.** La chaîne ne passe que l'adresse que la signature vient de
rendre (garantie 2, 4b.10), en `https://` ; aucun chemin exploitable. Une garde
plus large que nécessaire : mineur (passation 3, écart 4, laissé à trancher).

### C6 — mineur (code, poids) : trois exports de diagnostic sans appelant restent dans la version publiée

**Preuve — MESURÉ (grep sur `src/`).** `paquetCharge`, `erreurDuPaquet`,
`paquetAttrapeParMetro` (`partage-devis.js:119`, `126`, `133`) : aucun appelant
hors de `partage-devis.js` ; seul `verifier-devis` (4a.9) les fait tourner.
Quelques centaines d'octets au plus ; sans effet.

### C7 — mineur (code) : la liste d'une pièce n'est pas arrêtée quand le délai d'Opus expire

**Preuve — LU.** `api.js:4343` : `lireUnePieceSupabase` passe le SEUL signal
de la préparation ; quand `avecDelai` (10 s) rejette, la requête continue.
`relireLeDocumentSupabase` (l. 4260-4266) l'arrête par son propre contrôleur.

**Contradiction.** Le résultat tardif est ignoré, la chaîne a déjà refusé ;
une ressource, rien d'affiché ni d'écrit. Mineur (passation 2, écart 9).

## Contredits et écartés

- « Deux décennales valables : la page imprime UNE ligne, l'envoi prépare DEUX
  fichiers » (passation 3, écart 3) : c'est T9 du cahier ; la phrase de la page
  dit « l'attestation », le message dit « les attestations » sur les fichiers
  préparés. Pas un défaut.
- « `lancerLaPreparation` sort sans rien rendre si `lu` est nul » (l. 485) :
  la machine resterait en préparation ; MAIS aucun chemin n'y mène (le seul
  `setRelire` pendant le volet suit `documentAbsentEnvoi`, sans « Réessayer »),
  et « ‹ Devis » rend tout. Écarté.
- « Le démontage efface les fichiers pendant que la feuille les lit » : c'est
  T13, mesuré sur l'iPhone pour Mail et Messages (petits fichiers) ; écarté.

## Ce qui n'a PAS été vérifié

Rien sur l'iPhone, rien sur la vraie base ; `File.md5` synchrone sur un gros
fichier (le fil JavaScript) ; le banc complet de la construction n'a pas été
rejoué ici (seulement 24 sabotages : `sab1` à `sab4`) ; les textes de §8.2 ne
sont pas l'angle de cette relecture.
