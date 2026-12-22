# 2c-4 — Critique adverse du cahier v1 : CONTRÔLES, SÉCURITÉ, DONNÉES

Écrite le 22/12/2026 sur `52e4ee9`, contre
`/tmp/claude-0/s/356276643999/scratchpad/2c-4/4-cahier-v1.md` (cité « cahier
§x » ou « cahier l.N ») et les trois lectures du même dossier. Rien n'a été
écrit dans le dépôt. Les mesures ont tourné dans un clone
(`/dev/shm/crit2c4/opus`, `node_modules` en lien vers celui du dépôt, effacé
ensuite) ; leurs scripts et leurs journaux sont dans
`/tmp/claude-0/s/356276643999/scratchpad/2c-4/mesures-critique-controles/`.
Une lecture de la vraie base, par `SupabaseLecture`, par la FORME seulement
(comptes, tailles, forme des eTags ; aucun nom, aucun contenu).

Étiquettes : **LU** (fichier:ligne), **MESURÉ** (commande et résultat),
**DÉDUIT**. Gravité : **grave** (perte de données, affichage faux, sécurité,
plan impossible), **moyen**, **mineur**. Ce qui est juste n'est pas rapporté.

---

## En bref

21 constats : **2 graves**, **12 moyens**, **7 mineurs**.

Les deux graves :

1. **CTL-1** — la parité proposée pour la règle des pièces (cahier §6.2)
   compare la règle à elle-même une fois `piecesCiteesParLaPage` extraite
   (T8), et elle est AVEUGLE aux chemins : MESURÉ, sur les 36 cas de
   `cas-instantane.json`, trois sabotages qui envoient le MAUVAIS fichier (le
   certificat d'un signe remplacé par l'attestation décennale, la décennale par
   une RC pro, le justificatif d'un sous-traitant par le certificat de
   l'entreprise) passent les deux formes de parité proposées dans 29, 35 et 27
   cas sur 36. L'écran dirait « Le justificatif du label « X » » sur un autre
   fichier.
2. **CTL-2** — « absent » contre « réseau » (T12, et l'étape 7 de
   `preparerLEnvoi`) est détecté à un endroit où il ne peut pas arriver : le
   stockage dit « absent » à la SIGNATURE (HTTP 400, `statusCode: '404'` dans
   le corps), jamais par une 404 au téléchargement. Tel qu'écrit, un document
   ou une pièce absent s'afficherait « Pas de connexion » — exactement
   SECURITE-3, que T12 dit fermer.

Le reste porte surtout sur des garanties de l'ÉCRAN et de l'ENVELOPPE que le
cahier attribue à des « scénarios » ou à des lectures de texte qui ne peuvent
pas les voir (CTL-3 à CTL-9), sur le téléchargement sans délai (CTL-10), sur
deux étapes de l'essai sur la vraie base (CTL-11, CTL-12), et sur la
migration conditionnelle (CTL-13). Le banc de sabotages laisse sans
sabotage huit des vingt-trois garanties en tout ou en partie (CTL-14).

---

## Les constats

### CTL-1 — grave — La parité des pièces se compare à elle-même, et ne voit aucun chemin

**Constat.** Le cahier extrait la règle des pièces en une fonction,
`piecesCiteesParLaPage(instantane)`, que la composition ET l'envoi appellent
(T8, cahier l.113 ; §4.1.1). Puis il prouve cette règle par une parité
(§6.2, l.877-890) : composer le document « par la VRAIE composition » et
exiger « une ligne de décennale ⇔ `decennale.length ≥ 1` ; pour chaque signe
retenu, une phrase qui porte son intitulé, dans le même ordre ; […] et
l'égalité avec `faitsDeLApercu` ». Trois défauts :

- **après l'extraction, la page est FABRIQUÉE par la fonction qu'on éprouve** :
  un défaut de `piecesCiteesParLaPage` qui retire un signe retire aussi sa
  phrase de la page, et la parité reste verte. `faitsDeLApercu` compte des
  phrases du même document (LU `src/lib/composition-apercu.js:107-121`) : il
  en dérive aussi. Seuls B.15 et les références des pages, figés EN DUR,
  restent indépendants — et seulement sur LEUR corpus (CLAUDE.md, « Un
  document se fige dans SES versions » : « n'est vu que par B.15 et les
  références, sur LEUR corpus »). Les variantes adverses du cahier (deux
  décennales, RC pro, deux signes pour un même travail…) n'y sont pas ;
- **la page n'imprime aucun chemin** : elle imprime l'intitulé, l'organisme, la
  date d'un signe (LU `src/lib/document-devis.js:962-966`), et une seule
  ligne pour la décennale (`:830`). Le chemin, c'est-à-dire le FICHIER qui
  part chez le client, n'est éprouvé par aucune vérification proposée ;
- le prototype de la lecture « code » (le futur oracle) partage les mêmes
  primitives (`etatDeLAttestation`, `etatsDesTravaux`, LU
  `lecture-code/proto-pieces-lib.mjs:17-40`) et ne compare que des NOMBRES
  (`proto-variantes.mjs`, `compter`).

**Preuve.** MESURÉ :
`node /tmp/claude-0/s/356276643999/scratchpad/2c-4/mesures-critique-controles/m2-parite-aveugle.mjs`
(prototype de la lecture « code », recopié sur le clone ; trois sabotages qui
ne changent QUE le chemin) :

```
36 cas composés (cas-instantane.json)
juste : chemins faux dans 0 cas ; vus par les nombres : 0 ; par les intitulés : 0
chemin du signe = celui de la décennale : chemins faux dans 29 cas ; vus par les nombres : 0 ; par les intitulés : 0
décennale : chemin d’une assurance NON décennale (RC pro) : chemins faux dans 35 cas ; vus par les nombres : 0 ; par les intitulés : 0
sous-traitant : chemin du signe de l’entreprise : chemins faux dans 27 cas ; vus par les nombres : 0 ; par les intitulés : 0
```

(journal `m2-parite-aveugle.log`). Le corpus contient donc des RC pro à
chemin écrit dans 35 cas sur 36 : la faute « RC pro envoyée comme
décennale » est à portée de tout `filter` oublié sur `nature`. Le banc du
cahier (§7) n'a aucun sabotage de chemin (S1 à S6 changent la PRÉSENCE ou
l'ORDRE, jamais le fichier).

**Correction.**

1. **Figer AVANT l'extraction** (un commit à part, qui ne change aucun code de
   `src/`) : ajouter au corpus de B.15 (`CAS_A`) les variantes adverses
   (deux décennales valables ; une décennale échue à côté d'une valable ; une
   RC pro valable à chemin écrit et aucune décennale ; deux signes qui
   couvrent le même travail à la même date ; un signe qui couvre deux
   travaux ; un sous-traitant valable sans justificatif ; un sous-traitant
   dont le label couvre un travail sur deux), puis `--figer-reference`
   (constante à `null` dans le diff, la procédure de CLAUDE.md M1). Le commit
   de l'extraction doit laisser ces pages identiques au caractère près ;
2. **un oracle des CHEMINS écrit dans le contrôle**, indépendant de la
   fonction : pour chaque cas (les 36, les variantes, les blocs de
   démonstration), la liste ATTENDUE `[genre, chemin]` est calculée par des
   règles écrites en toutes lettres dans `verifier-devis` (nature
   `'decennale'`, chemin écrit, fin ≥ `i.jour` ; pour les signes, la
   relation « travail coché → chemin du premier signe qui le couvre seul à la
   même date ») et comparée à `piecesCiteesParLaPage(...)` ET à
   `piecesADonner(...)`, chemin par chemin ;
3. **une garde du chemin dans `piecesADonner`** : tout chemin de pièce doit
   avoir la forme `^<bloc.pro_id>/[^/]+$` (celle des trois contraintes, LU
   `supabase/schema.sql:11311-11312, 11655-11656, 11833-11834`), sinon la
   pièce va dans `manquent` ;
4. **trois sabotages de plus** au banc : « chemin du signe = celui de la
   décennale », « RC pro donnée comme décennale », « justificatif du
   sous-traitant = certificat de l'entreprise », chacun refusé par
   l'oracle des chemins ; et leur NEUTRALISATION (le défaut et l'oracle
   retirés ensemble) jouée, pour savoir ce qui n'a qu'une garde.

### CTL-2 — grave — « Absent » se dit à la signature, pas au téléchargement : le cahier le cherche là où il n'arrive pas

**Constat.** T12 (cahier l.117) et §4.4 (l.560-567) : « une 404 rend `raison:
'absent'` (la fiche dit alors `documentAbsent`) », dans
`ouvrirLeDocumentRange` ; l'étape 7 de `preparerLEnvoi` (l.467-470) :
« `adresseDuDocument` → `telecharger` → […] 404 : `refus`
(`documentAbsent`) » ; et `telecharger` rend `absent` sur une 404, `reseau`
sinon (§4.2, l.531). Or :

- le stockage refuse de SIGNER un objet qu'il ne trouve pas, et il le dit
  par HTTP **400** avec `statusCode: '404'` dans le corps — MESURÉ sur la
  vraie base, consigné dans CLAUDE.md (M2, l.16536 : « adresse signée : …
  · **400** 404 ×2 » ; 2c-3b-4b, l.18653 : « signature 404 ») ; le code le
  sait déjà : `logoIntrouvable` (LU `src/lib/storage.js:321-326`) et
  `documentDuDevisEncoreLa` (LU `src/lib/api.js:4095` :
  `String(e.statusCode) === '404' || e.status === 404`). storage-js range les
  deux nombres à part (LU
  `node_modules/@supabase/storage-js/dist/index.cjs:104-111` : `status` =
  HTTP, `statusCode` = corps) ;
- `adresseDuDocument` rend `{ ok: false }` pour TOUTE erreur (LU
  `src/lib/api.js:4289-4299`), et le cahier la garde « inchangée » (§4.3) ;
  `adresseDUnePiece` aussi (§4.3, l.549) : le signal « absent » est perdu à
  la signature ;
- un téléchargement non 2xx fait rejeter Expo par « response has status
  400 » (LU `node_modules/expo-file-system/ios/FileSystemDownload.swift:139-141`),
  jamais 404 pour un objet absent du stockage (le stockage répond 400 :
  MESURÉ, CLAUDE.md l.18001, « télécharger … 400 »).

Conséquence (DÉDUIT de ces trois lectures) : un document ou une pièce absent
donne `refusReseau`, « Pas de connexion : … Vérifiez votre réseau » — un
affichage faux, et SECURITE-3 (`docs/A-FAIRE.md`, « Après l'étape 2c-3b-4b »,
(b)), que T12 prétend fermer, reste ouvert. Les faux outils de §6.2 (« une 404
sur le document ») éprouveraient une forme que le vrai stockage ne rend pas.

**Preuve.** LU ci-dessus ; MESURÉ (vraie base, 07/12 et 17/12) dans CLAUDE.md
l.16536, l.18001, l.18653.

**Correction.**

1. Une seule fonction exportée de `src/lib/storage.js`, `objetIntrouvable(e)`
   (la règle de `logoIntrouvable`, qui ne la recopie pas) ;
   `adresseDuDocument` et `adresseDUnePiece` rendent `{ ok: false, raison:
   'absent' }` quand elle est vraie, `{ ok: false, raison: 'reseau' }` sinon ;
2. `telecharger` (et `ouvrirLeDocumentRange`) : un rejet dont le message porte
   `response has status 4xx` → `raison: 'refuse'` (jamais `reseau`) ; seul un
   rejet sans statut HTTP est `reseau` ; et **jamais `e.message` à l'écran** ;
3. `verifier-devis` fait tourner ces classements sur les FORMES EXACTES :
   `new StorageApiError('Object not found', 400, '404')`, `…'Bucket not
   found', 400, '404'` (pas un fichier absent), `Error('response has status
   400')`, `Error('La connexion Internet semble interrompue.')`, `Error('fetch
   failed: …')` ;
4. l'essai sur la vraie base (§6.10) ajoute : A retire le document rangé de
   `devis` (`DELETE /storage/v1/object/devis/…`, permis par la règle de
   suppression de cet espace), puis demande une adresse signée → relever
   `status` et `statusCode` ; et une adresse signée valable PUIS l'objet
   retiré → relever le statut du téléchargement. Ce sont ces deux formes que
   les faux outils doivent rendre.

### CTL-3 — moyen — Le verrou LOCAL de la fiche, tenu pendant la feuille, bloque « Supprimer » en silence

**Constat.** T4 (l.109) refuse de tenir `VERROU_DES_DEVIS` pendant la feuille,
parce que « la promesse peut ne jamais rendre la main » et bloquerait
« Supprimer ». Mais §4.5.2 (l.607-609) confie « un seul geste à la fois » au
**verrou local** de la fiche, et la garantie 13 (l.821-823) ne parle que du
verrou du devis. Or toutes les actions de la fiche sortent en silence quand ce
verrou est pris : `supprimer` (`if (verrou.current || …) return;`, LU
`src/screens/FicheDevisValide.js:191`), l'ouverture et la fermeture de la
confirmation (`:179-188`), `rouvrir` (`:246`), `ranger` (`:285`) ; et le
modèle existant le relâche dans un `finally` APRÈS l'`await` (LU `:246-266`). Recopié pour
`ouvrirLaFeuille`, une promesse qui ne revient pas laisse le verrou pris : après
« ‹ Devis » (que le volet garde actif, l.599), « Supprimer ce devis »,
« Rouvrir » et « Envoyer » ne font plus rien, sans un mot, jusqu'au
démontage de la fiche (DÉDUIT de ces lignes). C'est le défaut que T4 voulait
éviter, par une autre porte ; et « un appui qui ne fait rien » est la panne
que le projet traque.

**Preuve.** LU `src/screens/FicheDevisValide.js:114, 179-191, 246-266` ;
cahier l.109, l.599, l.607-609, l.821-823.

**Correction.** Écrire la règle : le verrou local est relâché AVANT
l'`await ouvrirLaFeuille(...)` (la feuille ne protège rien que la feuille
elle-même ne couvre déjà à l'écran), et « ‹ Devis » en `preparation` relâche
aussi le verrou local (le verrou du devis reste à la préparation, qui finit
d'elle-même). La tenir par la machine d'états pure de CTL-9 (l'état `feuille`
n'a aucun verrou), et par une lecture de l'arbre : dans le gestionnaire qui
appelle `ouvrirLaFeuille`, aucun `verrou.current = true` ne précède l'appel
sans un `verrou.current = false` entre les deux. Sabotage : « le verrou local
tenu pendant la feuille, la promesse pendante » → refusé.

### CTL-4 — moyen — Le contrat de l'enveloppe n'est éprouvé que par du texte

**Constat.** `partage-devis.js` importe `react-native` et `expo-file-system`
(§4.2) : `node` ne peut pas l'ouvrir. Tout ce qu'il promet — `failOnCancel:
false`, « aucune autre option », les deux identifiants exclus, refuser une
liste vide ou une adresse qui n'est pas `file://`, vérifier que chaque fichier
existe, `effacerLeDossier` « SEULEMENT sous `devis-envois/` », ne jamais lever
— n'est tenu que par des lectures de texte (S21 à S24 « options en toutes
lettres », §7 l.1126-1129). Une lecture de texte ne voit qu'une forme : une
propagation après l'option (`{ urls, failOnCancel: false, ...extra }`), une
constante `ACTIVITES_EXCLUES` redéfinie, `failOnCancel: !true`, un `return`
glissé avant la vérification d'existence passent (la famille « une syntaxe au
lieu d'une propriété », CLAUDE.md, 2c-E). Le contrôle F.2 de l'aperçu, son
modèle annoncé (§6.1), exige seulement que la sonde PRÉCÈDE le `require`
(LU `scripts/verifier-apercu.mjs:8527-8531`) : une sonde appelée et IGNORÉE
le satisfait. Et `effacerLeDossier`, s'il teste un préfixe, laisse passer
`…/devis-envois/x/../../devis-valides/` (DÉDUIT : rien dans le cahier ne
refuse `..`).

**Preuve.** LU cahier §4.2 (l.498-542), §6.1 (l.865-869), §7 (l.1126-1129) ;
LU `scripts/verifier-apercu.mjs:8527-8531`. Le projet sait faire autrement :
F.6 quinquies et sexies EXÉCUTENT le vrai corps de fonctions de la saisie,
pris dans l'arbre (CLAUDE.md l.18550, l.18630).

**Correction.**

1. Les options deviennent une fonction PURE de `envoi-devis.js`,
   `optionsDuPartage({ urls, objet, message })`, comparée par égalité
   PROFONDE à l'objet attendu (clés exactes, `excludedActivityTypes` égal aux
   deux identifiants) ; dans l'enveloppe, une lecture de l'arbre exige
   `Share.open(optionsDuPartage(…))`, UN argument, sans propagation, et UN
   seul appel à `open` ;
2. `verifier-devis` EXÉCUTE, avec de faux `Platform`, `TurboModuleRegistry`,
   `require`, `File`, `Directory` et `Share`, les corps de `moduleDePartage`,
   `ouvrirLaFeuille`, `telecharger` et `effacerLeDossier` pris dans l'arbre
   (le procédé de F.6 sexies) : Android → `null` et aucun `require` ; sonde
   vide → `null` et aucun `require` ; `require` qui lève → `null` ; liste
   vide, `https://`, fichier absent → aucun `open` ; `open` qui rejette →
   `{ genre: 'erreur' }` sans lever ; `effacerLeDossier` sur un chemin hors
   de `devis-envois/`, ou qui contient `..`, → rien d'effacé ;
3. les sabotages S21 à S24 rejoués SOUS DEUX FORMES chacun (l'écriture
   directe, et une propagation / une constante redéfinie), plus « sonde
   ignorée » et « `..` dans le dossier ».

### CTL-5 — moyen — S25 est attribué à un contrôle qui ne voit pas le volet

**Constat.** S25 « `e.message` affiché dans le volet » → `verifier-etats`
(cahier l.1130), et §6.6 compte sur « le relevé des afficheurs ». Ce relevé
ne voit que des appels à `showErreur`, `showBanner`, `setErreur…`,
`onErreur`, `setAiError`, `setAiMatchError` (LU
`scripts/verifier-etats.mjs:110`). Le volet porterait son état par `setEnvoi`
(§4.5.2, « un état local `envoi` ») et la fiche a déjà `setEchecDocument` :
aucun des deux n'est vu. Un texte anglais rendu par un fichier pur
(`return { genre: 'erreur', detail: e.message }`) non plus, ni l'identifiant
d'activité iOS (`r.message`, « com.apple.UIKit.activity.Mail ») affiché.

**Preuve.** MESURÉ :
`node …/mesures-critique-controles/m1-afficheurs.mjs` (l'expression copiée
telle quelle) :

```
PAS VU  setEnvoi({ etape: 'refus', phrase: e.message })
PAS VU  setEchecDocument(e.message)
VU      setErreurEnvoi(e.message) (forme attendue)
PAS VU  issue renvoyée par un fichier pur : return { genre: 'erreur', detail: e.message }
PAS VU  message de l'activité iOS : setEnvoi({ etape: 'fini', phrase: r.message })
```

**Correction.** Tenir la garantie 9 par ce qu'elle dit, pas par un nom de
fonction : (a) `contenuDuVolet` est FAIT TOURNER sur chaque étape et chaque
issue, et chaque chaîne qu'il rend doit être une valeur de
`TEXTES_DE_L_ENVOI` (ou de `TEXTES_DE_LA_VALIDATION`) remplie par
`remplirTexte` avec des valeurs du bloc — jamais un fragment d'erreur ni un
identifiant d'activité ; (b) une lecture de l'arbre : dans
`FicheDevisValide.js`, `envoi-devis.js` et `partage-devis.js`, aucune lecture
de `.message` d'une erreur attrapée ou d'un résultat de partage, sauf la
comparaison unique d'`issueDuPartage` ; le volet ne rend que des champs de
`contenuDuVolet(envoi)` (aucun littéral de texte dans son JSX). S25 passe à
`verifier-devis`, avec une seconde forme (`r.message`).

### CTL-6 — moyen — La marque « User did not share » contredit `issueDuPartage`

**Constat.** §6.7 (l.979-982) prend comme preuve que le paquet est dans le
`.hbc` iOS la chaîne `User did not share`, « contre-épreuve : aucun fichier de
`src/` ne l'écrit ». Mais `issueDuPartage`, dans `src/lib/envoi-devis.js`,
reconnaît justement `Error('User did not share')` (l.443-447). Les deux ne
peuvent pas tenir ensemble : la contre-épreuve (le modèle de
`lire-exports.mjs:458-462`, qui balaie `src/`) rougit ; ou, si on la retire,
la marque est présente par le code d'Opus même sans le paquet, et ne prouve
plus rien (la leçon de `PDFDocument`, LU `scripts/lire-exports.mjs:448-453`).

**Preuve.** LU cahier l.443-447 et l.979-982 ; LU
`scripts/lire-exports.mjs:448-462`.

**Correction.** Prendre une autre chaîne du code du paquet, qu'Opus n'a aucune
raison d'écrire : `To share to Instagram Stories you need to provide appId`
ou `Write Permission not available` (LU
`node_modules/react-native-share/src/index.tsx:74` et le relevé de
`lib/module` : ces deux chaînes existent), à MESURER présente dans le `.hbc`
iOS de la variante A ; garder la contre-épreuve sur `src/`. Ou retirer la
branche défensive d'`issueDuPartage` (elle ne sert que si `failOnCancel`
changeait de sens, ce que CTL-4 tient déjà).

### CTL-7 — moyen — « Signée NEUVE, 60 s, jamais authentifiée » : la durée et le chemin direct ne sont gardés par rien

**Constat.** La garantie 2 (l.786-788) dit 60 s. Rien ne la tient :

- `verifier-stockage` permet `createSignedUrl` partout, sans regarder la
  durée (LU `scripts/verifier-stockage.mjs:105`) ;
- `adresseTemporaire` vaut **3 600 s par défaut** (LU `src/lib/storage.js:238`)
  et `urlDocumentSupabase` existe déjà à 300 s (LU `src/lib/api.js:6316-6327`) :
  `adresseDUnePiece` écrite `adresseTemporaire(chemin)` ou par
  `urlDocumentSupabase` passerait ; les faux outils de §6.2 ne voient pas une
  durée ;
- la seule durée figée aujourd'hui est celle de `documentDuDevisEncoreLa`
  (LU `scripts/verifier-devis.mjs:19345`), pas celle d'`adresseDuDocument` ;
- S18 (« un téléchargement authentifié ») est attribué à la liste des
  méthodes de `verifier-stockage`, qui ne voit que `storage.download()`. Un
  `File.downloadFileAsync(\`${SUPABASE_URL}/storage/v1/object/authenticated/documents/…\`,
  cible, { headers: { Authorization } })` — exactement le chemin que le
  réseau de diffusion a servi de son cache le 14/12 — n'est pas vu : la règle
  du chemin direct (« B bis ») ne lit QUE `src/lib/storage.js` (LU
  `scripts/verifier-stockage.mjs:695-699`).

**Preuve.** LU ci-dessus ; cahier l.786-788, l.1123.

**Correction.** (a) Figer la forme exacte des deux fonctions :
`avecDelai(adresseTemporaire(cheminDuDocument(proId, devisId), 60, 'devis'), …)`
et `avecDelai(adresseTemporaire(chemin, 60, 'documents'), …)`, une seule fois
chacune ; (b) dans `preparerLEnvoi`, les faux outils rendent une adresse
UNIQUE par appel, et l'épreuve exige que `telecharger` reçoive EXACTEMENT
l'adresse que la signature vient de rendre (ni une autre, ni une adresse
composée) ; (c) étendre « B bis » à tout `src/` : `/storage/v1/object`
n'apparaît qu'à ses deux places de `storage.js` ; `object/authenticated` et un
en-tête `Authorization` dans des options de `downloadFileAsync` sont refusés
partout ; (d) deux sabotages : « adresse d'une heure » et « téléchargement
`object/authenticated` avec l'en-tête ».

### CTL-8 — moyen — La garde `'RNShare'` ne voit qu'une écriture

**Constat.** §6.1 (l.870-873) : la chaîne `'RNShare'` « (et
`TurboModuleRegistry.get` sur elle) » n'apparaît que dans `partage-devis.js`.
Elle ne voit ni `NativeModules.RNShare`, ni `TurboModuleRegistry.get('RN' +
'Share')`, ni `global.__turboModuleProxy(…)` ; le cahier n'en donne aucune
contre-épreuve. Or aujourd'hui, AUCUN fichier de `src/`, `App.js` ou
`index.js` n'emploie `NativeModules` ni `TurboModuleRegistry` : la garde
peut viser les IDENTIFIANTS, ce qui couvre toutes ces formes d'un coup.

Deux trous voisins : (a) le jumeau `.web.js` doit exporter les mêmes noms
(`OpusApp` appellera `effacerLesEnvois` au navigateur) ; rien ne compare les
deux listes d'exports ; (b) `avecExtension` de `verifier-imports` ne connaît
que `devis-pdf|AfficheurPdf` (LU `scripts/verifier-imports.mjs:510`) : S29 ne
sera refusé que si l'expression est étendue, ce que le cahier dit sans le
nommer comme changement.

**Preuve.** MESURÉ : `grep -rn "NativeModules\|TurboModuleRegistry\|requireOptionalNativeModule\|requireNativeModule" src App.js index.js`
→ seulement `requireOptionalNativeModule` dans `AfficheurPdf.js:37,49` et
`devis-pdf.js:71,141`. LU cahier l.870-873 ; `verifier-imports.mjs:510`.

**Correction.** Dans `verifier-imports`, par l'arbre : les identifiants
`TurboModuleRegistry`, `NativeModules`, `__turboModuleProxy` et les appels
`requireNativeModule`/`requireOptionalNativeModule` ne sont permis que dans
une liste fermée de fichiers (`partage-devis.js`, `devis-pdf.js`,
`AfficheurPdf.js`), et tout littéral de chaîne `RNShare` hors de
`partage-devis.js` est refusé (guillemets simples, doubles, gabarit) ; les
exports de `partage-devis.js` et `partage-devis.web.js` sont égaux ;
`avecExtension` gagne `partage-devis`. Contre-épreuves écrites dans le
contrôle : `NativeModules.RNShare.open`, `get("RNShare")`, `` get(`RNShare`) ``.

### CTL-9 — moyen — Les garanties de l'écran n'ont aucune garde exécutable

**Constat.** Cinq garanties vivent dans la fiche (React), pas dans
`preparerLEnvoi`, et le cahier les attribue pourtant à des « scénarios » de
`verifier-devis` :

| garantie | ce qui la tient selon le cahier | pourquoi ça ne peut pas |
|---|---|---|
| 14 — un résultat tardif ne change rien (le jeton) | S52, « scénario du jeton » (l.1157) | le jeton est un état de la fiche ; `contenuDuVolet(etat)` est un affichage, pas une transition (l.432-435) |
| 12 — la génération relue AVANT d'ouvrir la feuille | — | `preparerLEnvoi` ne la relit qu'avant `pret` (étape 10, l.475-476) ; le second appui est dans l'écran |
| 13 — le verrou jamais tenu pendant la feuille | S35, « scénario promesse pendante » (l.1140) | `preparerLEnvoi` n'ouvre pas la feuille ; c'est l'écran (et CTL-3) |
| 5 — rien ne part sans deux appuis | S20, « aucun `useEffect` ne les nomme » (l.919-921) | un appel INDIRECT (`useEffect(() => { if (pret) ouvrir(); })`, ou `ouvrirLaFeuille` appelée à la fin de la préparation, dans le MÊME appui) n'est pas vu |
| 11 — effacé en quittant le volet, à l'ouverture d'une fiche | S33, « lu dans l'arbre » | une présence d'appel ne dit pas qu'il est atteint (CLAUDE.md, lot vues : « il cherchait la PRÉSENCE du texte, pas s'il était atteignable ») |

**Preuve.** LU cahier l.432-435, l.474-476, l.599-613, l.821-825, l.919-924,
l.1137-1157.

**Correction.** Une machine d'états PURE dans `envoi-devis.js`,
`voletApres(etat, evenement)` (événements : appui « Envoyer », préparation
rendue, appui « Ouvrir », feuille rendue, « ‹ Devis », démontage), qui porte
le jeton, dit quoi effacer (y compris le dossier d'un résultat arrivé après
l'abandon), quand relâcher le verrou local, et quand relire la génération ;
la fiche ne fait que l'appeler et exécuter ses ordres. `verifier-devis` la
fait tourner sur toutes les séquences de deux à quatre événements. Et pour
la garantie 5, une lecture TRANSITIVE de l'arbre : l'ensemble des fonctions
de la fiche qui atteignent `ouvrirLaFeuille` (directement ou par une autre
fonction locale) n'est référencé que comme valeur de l'`onPress` des boutons
`ouvrir` / `rouvrirFeuille` du volet, jamais depuis un `useEffect`,
`setTimeout`, `InteractionManager` ou le gestionnaire du bouton « Envoyer ».
Sabotages : « ouverture à la fin de la préparation », « appel par une
fonction intermédiaire dans un `useEffect` », « génération non relue au
second appui ».

### CTL-10 — moyen — Un téléchargement sans délai tient le verrou du devis aussi longtemps qu'iOS le veut

**Constat.** Les listes et les signatures ont 10 s (`avecDelai`, §4.3), mais
`telecharger` n'a aucun délai (§4.2, l.531 ; étapes 7 et 8, l.467-473). Sans
`signal`, Expo passe par `URLSession.shared` (LU
`node_modules/expo-file-system/ios/FileSystemDownload.swift:133`), dont la
limite par défaut est de 60 s sans octet reçu et de sept jours au total
(DÉDUIT de la documentation d'Apple). Une photo de 8 Mo qui arrive au compte-
gouttes sur un réseau de chantier tient donc `VERROU_DES_DEVIS` (pris à
l'étape 3, rendu au `finally` de l'étape 9) : « Supprimer ce devis » dit
« Un autre geste est en cours sur ce devis » (LU
`src/screens/FicheDevisValide.js:195-200`) pendant tout ce temps, même après
« ‹ Devis ». Le cahier sait que l'annulation existe : `signal` (un
`AbortController`) est accepté (LU `node_modules/expo-file-system/src/File.ts:316-331`,
cité par la lecture « module » §2.2).

**Preuve.** LU ci-dessus ; cahier l.462-476, l.531, l.821-823.

**Correction.** Un délai par téléchargement (par exemple 90 s, à mesurer sur
l'iPhone) avec un `AbortController` passé en `signal`, qui ARRÊTE le
téléchargement (pas un `avecDelai` qui laisserait le transfert continuer et
écrire après l'effacement) ; « ‹ Devis » en `preparation` abandonne aussi les
téléchargements en cours. Scénario de faux outils : « un téléchargement qui ne
revient pas » → refus au délai, verrou du devis rendu, dossier effacé, aucun
fichier écrit après.

### CTL-11 — moyen — L'étape 10 de l'essai sur la vraie base ne peut pas se jouer

**Constat.** §6.10, étape 10 (l.1039-1042) : « une décennale du devis passée
à une date d'hier (éditeur SQL, sur la fiche jetable de A), une décennale en
cours ajoutée : la préparation […] l'ajoute ». Or la décennale « du devis »
est dans le BLOC figé (`devis_figes.instantane`) : modifier
`emetteur_assurances` après la validation ne la touche pas, et récrire le bloc
est refusé (OP003, `fige_le_bloc`, CLAUDE.md « 2c-3b-1 »). `decennaleFinie`
compare les pièces du BLOC au jour du TÉLÉPHONE (§4.1.2, l.404-409) : il
restera faux, la préparation n'ajoutera rien, et l'étape échouera — ou, mal
lue, « passera » sans avoir rien éprouvé. Et elle suppose une écriture sur la
vraie base par l'éditeur SQL, qui demande la validation du propriétaire
(règle « Les permissions Supabase »).

**Preuve.** LU cahier l.404-409, l.1039-1042 ; CLAUDE.md, « Valider et
numéroter un devis — étape 2c-3b » (le figeage).

**Correction.** Faire du jour un OUTIL injecté de `preparerLEnvoi`
(`jour()`, qui vaut `jourAParis()` dans l'application) ; sur la vraie base,
valider le devis de A avec une décennale qui finit LE JOUR MÊME (permis : fin
≥ jour), puis jouer la préparation sous `node` avec des faux outils branchés
sur les vraies réponses et `jour()` = le lendemain. Aucune écriture par
l'éditeur SQL.

### CTL-12 — moyen — « eTag = MD5 » n'est mesuré que pour de petits fichiers envoyés par `curl`

**Constat.** Toute la preuve des pièces repose sur « l'eTag relu par la liste
est le MD5 du contenu » (T11, garantie 1). C'est MESURÉ pour des PDF envoyés
par `curl` (14/12 et 17/12). Ce n'est mesuré ni pour une pièce envoyée par le
chemin de l'APPLICATION (sur l'iPhone, un POST binaire d'expo-file-system en
session d'arrière-plan, LU `src/lib/storage.js:193-197`), ni au-delà d'environ
10 Mo, alors que `documents` accepte 20 Mo. Si l'hébergeur découpe un gros
envoi en plusieurs morceaux, l'eTag n'est plus un MD5 : chaque devis qui cite
une telle pièce serait refusé pour toujours (`refusPieceIncontrolable`, Q4 =
A ; la pièce d'un devis validé ne change plus). L'essai §6.10 n'envoie ses
pièces que par `curl` (étape 1 et la phrase d'en-tête).

**Preuve.** MESURÉ par la forme, `SupabaseLecture`, le 22/12 (requête sur
`storage.objects` groupée par espace) : 96 objets, **aucun eTag à tiret**,
tous de la forme d'un MD5 ; les plus gros : 9 781 980 octets (`publications`),
8 132 170 (`documents`). Rien au-delà de 10 Mo.

**Correction.** Ajouter à §6.10 : une pièce envoyée au navigateur par le
chemin de l'application (`envoyerFichier`, par le relais), et deux pièces de
9 Mo et de 20 Mo (la limite de l'espace), puis pour chacune `md5sum` du
fichier téléchargé = l'eTag relu, journalisés des deux côtés. Et une question
à l'essai sur l'iPhone (§6.11.2) : l'envoi d'un devis qui cite la vraie pièce
de 8 132 170 octets du propriétaire passe-t-il la comparaison ?

### CTL-13 — moyen (seulement si Q2 ou Q3 = B) — La migration de §3.3 oublie quatre contrôles et deux bornes

**Constat.** Le chemin « avec migration » (l.298-312) liste la table, la RLS,
`mes_donnees()`, un essai SQL et `legal.js`, mais pas :

- **`verifier-remontee`** : toute table qui a un `created_at` doit être posée
  par `pose_la_date()` ou exclue avec sa raison (LU
  `scripts/verifier-remontee.mjs:740-747`) ; une colonne nommée `envoye_le`
  ou `accord_le`, « posée par la base », échapperait à la liste (le contrôle
  ne lit que `created_at`) et naîtrait sans garde ;
- **« Ce que les autres voient de vous »** (`verifier-legal`) : chaque table de
  `public` doit avoir sa RLS et chaque règle de lecture être classée (LU
  `scripts/verifier-legal.mjs:2755-2790`) ;
- **l'essai `suppression-compte`** (la cascade depuis `devis`, à éprouver) ;
- **le `with check`** doit exiger un devis REMIS de MES entreprises, pas
  seulement la clé composée (la leçon OP013 : une clé étrangère ne regarde pas
  la RLS) ;
- **une borne** : une politique d'insertion sans plafond laisse un client
  modifié écrire des milliers de lignes, que l'export RGPD relit (la leçon de
  M1d : « l'export : borné en nombre, puis en taille ») ;
- **« `activite` dans une liste fermée »** : les identifiants des extensions
  tierces (`net.whatsapp.WhatsApp.ShareExtension`…) sont ouverts ; une liste
  fermée refuserait WhatsApp, une liste ouverte doit au moins être bornée en
  longueur.

**Preuve.** LU cahier l.298-312 ; LU les deux contrôles cités.

**Correction.** Si Q2 ou Q3 = B : nommer la colonne `created_at` (posée par
`pose_la_date()`, dans `POSEES` de `verifier-remontee`) ; classer la table
dans `verifier-legal` ; élargir l'essai `suppression-compte` ; un `with check`
qui lit `devis.statut = 'remis'` et `pro_id in (select mes_entreprises())` ;
un plafond par devis (le modèle d'OP017) ; `activite` bornée (longueur,
caractères) plutôt que fermée ; `mes_donnees()` bornée pour cette clé.

### CTL-14 — moyen — Le banc ne couvre pas chaque garantie du §5

**Constat.** Le banc (§7, S1 à S54) est riche, mais plusieurs garanties n'ont
aucun sabotage, ou un sabotage confié à un contrôle qui ne peut pas le voir
(CTL-5, CTL-7, CTL-9). Relevé garantie par garantie (LU cahier §5 et §7) :

| garantie | sabotage qui manque (à ajouter) | qui le refuse |
|---|---|---|
| 1 comparé | « pièce comparée à l'eTag d'une AUTRE pièce » | faux outils, eTags distincts par pièce |
| 2 signée, 60 s | « adresse d'une heure » ; « `object/authenticated` + en-tête » ; « adresse d'avant passée au téléchargement » | CTL-7 |
| 3 pièce non citée | « chemin d'un autre genre » (×3, CTL-1) ; « Q5 : attestation en cours ajoutée alors que celle du devis est valable » ; « Q5 : une RC pro ou une décennale échue prise comme “en cours” » ; « un chemin demandé hors de la liste » (les faux outils relèvent chaque chemin signé ou listé, ⊆ pièces + Q5) | oracle des chemins ; faux outils |
| 4 rien ne manque en silence | « le refus nomme une AUTRE pièce que celle qui manque » (affichage faux) | `contenuDuVolet` mot pour mot, par cas |
| 5 deux appuis | « ouverture à la fin de la préparation » ; « appel indirect » | CTL-9 |
| 6 jamais un lien | « l'écran passe l'adresse signée à `ouvrirLaFeuille` sans `urlsPourLaFeuille` » ; « le message prérempli porte une adresse `https` » | CTL-4 (exécution de l'enveloppe) ; `messageDAccompagnement` sans `http` |
| 7 options | S21-S23 sous une seconde forme (propagation, constante redéfinie) | CTL-4 |
| 8 module au geste | « sonde ignorée » ; `NativeModules.RNShare` ; `get("RNShare")` | CTL-4, CTL-8 |
| 9 aucun anglais | « `r.message` (identifiant d'activité) affiché » ; S25 réattribué | CTL-5 |
| 11 rien ne reste | « un refus n'efface pas » ; « l'ouverture d'une fiche n'efface pas » ; « ‹ Devis n'efface pas » ; « `effacerLeDossier` avec `..` » | faux outils ; CTL-9 ; CTL-4 |
| 12 génération | « non relue au second appui » | CTL-9 |
| 13 verrou | « verrou LOCAL tenu pendant la feuille » ; « téléchargement sans délai » | CTL-3, CTL-10 |
| 14 jeton | S52 réattribué à la machine d'états | CTL-9 |
| 17 accord | « phrase présente pour un bâtiment neuf confirmé » ; « absente pour une réponse VIDE » ; « absente pour “pour son entreprise” NON valable (témoin ≠ client) » | `contenuDuVolet` |
| 18 noms | « deux attestations en cours au même nom » (CTL-15) ; « le nom porte le nom du client » | `nomDuFichier` |
| 20 aucune donnée collectée | « l'envoi écrit en base » (un `insert`/`rpc`/`update` dans le chemin de l'envoi) — aucun sabotage, aucune vérification | lecture de l'arbre : `envoi-devis.js`, `partage-devis.js` et les gestionnaires du volet n'appellent que les lectures listées d'`api.js` |
| 21 message | « un délai chiffré ou une phrase de droit dans le message » (S49 ne voit que « € ») | `messageDAccompagnement` mot pour mot |
| 23 « Rouvrir » | « absent pris pour réseau » | CTL-2 |

Et la liste des neutralisations (l.1161-1162 : S12, S15, S20, S24, S35, S44)
doit gagner S52 et les trois sabotages de chemin de CTL-1 : ce sont ceux dont
la garde unique est la plus probable.

**Preuve.** LU cahier §5 (l.777-847) et §7 (l.1097-1162) ; les constats
CTL-1 à CTL-10.

**Correction.** Ajouter ces sabotages au banc, avec le contrôle qui les
refuse ; jouer chaque nouveau sabotage AUSSI sous sa forme indirecte.

### CTL-15 — mineur — Deux attestations « en cours » prendraient le même nom, et l'échec dirait « Pas de connexion »

**Constat.** `nomDuFichier` numérote les décennales du devis, mais donne un
nom UNIQUE à « décennale en cours » (§4.1.2, l.416-420) ;
`attestationsEnCours` peut en rendre plusieurs (deux contrats valables,
l.404-407). Le second téléchargement vers le même nom fait rejeter Expo par
`DestinationAlreadyExists` (LU
`node_modules/expo-file-system/ios/FileSystemDownload.swift:155-160`), que
`telecharger` classe `reseau` (l.531) : « Pas de connexion » — faux.

**Preuve.** LU ci-dessus.

**Correction.** Numéroter aussi les attestations en cours (« … en cours 1 »,
« … 2 ») ; dans `nomDuFichier`, l'unicité se vérifie sur la liste ENTIÈRE ;
un rejet `DestinationAlreadyExists` est classé `inattendu`, jamais `reseau` ;
cas « deux en cours » dans les faux outils.

### CTL-16 — mineur — Une pièce sans extension et d'un type inconnu deviendrait un « .jpg »

**Constat.** T10 : l'extension vient du type relu, « à défaut de l'extension
du chemin rangé (`typeDeFichier`) » (l.422-425). Or `typeDeFichier` rend
`jpg` par défaut quand ni le nom ni le type ne disent rien (LU
`src/lib/types-fichiers.js:94-110`) : un PDF rangé sans extension et relu
`application/octet-stream` partirait en « .jpg », illisible, sous la ligne
« image JPEG ». Et `documents` n'a aucune liste de types (LU lecture « code »
§2.4) ; « Fichiers » laisse entrer `image/*`, donc aussi `image/svg+xml`
(LU `src/lib/media.js:272-281`) : le volet n'a pas de libellé pour un type
qui n'est ni PDF ni image connue (`typePdf` / `typeImage`, l.649).

**Preuve.** LU ci-dessus.

**Correction.** Une liste FERMÉE des types que l'envoi transmet (PDF, JPEG,
PNG, HEIC, WebP ; GIF et TIFF avec l'avis) ; hors liste, ou sans type ni
extension connus : `refusPieceIncontrolable` ; jamais le `jpg` par défaut de
`typeDeFichier`. Cas « chemin sans extension, type inconnu » et « SVG » dans
`verifier-devis`.

### CTL-17 — mineur — Le bloc de la fiche peut être plus ancien que le document rangé

**Constat.** `preparerLEnvoi` compare le PDF à `bloc.document_etag` du bloc lu
à l'OUVERTURE de la fiche (§4.1.2 ; LU `src/screens/FicheDevisValide.js:131-147`).
Or un second rangement récrit les colonnes du document du bloc (MESURÉ le
14/12, CLAUDE.md « 2c-3b-3 » : « un second rangement de D4 → le bloc est
RÉCRIT »). Rangé de nouveau sur un autre téléphone, le devis donnerait
`refusDocumentDifferent` (« n'est pas celui qui a été rangé »), puis le même
refus à chaque « Réessayer », jusqu'à la réouverture de la fiche.

**Preuve.** LU ci-dessus.

**Correction.** Relire le bloc (`unDevisValide`) au début de chaque
préparation, sous délai ; un devis devenu absent dit OP027 (et non
« Pas de connexion »).

### CTL-18 — mineur — Une session perdue sans déconnexion laisse les fichiers d'envoi au compte suivant

**Constat.** Les fichiers d'envoi sont effacés « au plus tard à votre
déconnexion » (la phrase proposée, l.1206-1210). Mais une session qui
disparaît sans passer par `deconnexion()` (jeton de rafraîchissement retiré)
ramène simplement à l'écran d'accueil, sans rien effacer (LU
`src/OpusApp.js:757-767`) ; le compte suivant se connecte, et
`devis-envois/` (nom et adresse d'un client) reste. C'est déjà vrai de
`devis-valides/` et `devis-ouverts/` ; 2c-4 en ajoute un troisième.

**Preuve.** LU `src/OpusApp.js:757-767`, `:3246-3279` (seul chemin qui efface).

**Correction.** Effacer `devis-envois/` au démarrage à froid (aucun envoi ne
peut être en cours) et à chaque connexion ; le dire dans la phrase des
traceurs.

### CTL-19 — mineur — La raison de T14 est en partie fausse

**Constat.** T14 (l.119) écarte SEC-4 parce qu'« un devis lié à un client qui
a bloqué l'artisan a déjà été refusé à la validation (OP031) ». Or OP031 se
contourne en détachant la demande du brouillon (LU `docs/A-FAIRE.md:8042-8046`,
SEC-4), et un blocage posé APRÈS la validation n'est vu par personne. La
conclusion (« Opus ne peut pas empêcher un e-mail ») tient ; la raison, non.

**Preuve.** LU cahier l.119 ; `docs/A-FAIRE.md:8042-8046`.

**Correction.** Récrire la raison de T14 : « l'envoi passe hors d'Opus ; un
blocage, avant comme après la validation, ne peut pas couper le téléphone de
l'artisan », et laisser SEC-4 ouvert dans A-FAIRE avec cette phrase.

### CTL-20 — mineur — La règle de vocabulaire de 2c-4 ne voit pas toutes les formes, ni les textes composés

**Constat.** La règle proposée (§8.3 ; MESURÉE par
`mesures-droit/eprouver.mjs:20-24`) refuse « Opus envoie / enverra / a envoyé
/ transmet », mais pas « Opus a transmis », « transmettra », « expédié »,
« est parvenu », « votre client recevra » ; ses contre-épreuves (dix,
`eprouver.mjs:38-41`) n'en contiennent aucune. Et §6.5 l'applique à une liste
FERMÉE de TEXTES (l.960-962) : un texte composé par `contenuDuVolet` ou
`messageDAccompagnement` (des morceaux remplis à l'exécution) n'est jugé que
par ses modèles.

**Preuve.** LU `…/mesures-droit/eprouver.mjs:20-24, 38-41` ; cahier l.960-962.

**Correction.** Élargir la règle (`transmis`, `transmettra`, `expédi\p{L}*`,
`parvenue?s?`, `recevra`) avec une contre-épreuve chacune ; l'appliquer aux
SORTIES de `contenuDuVolet` et de `messageDAccompagnement` sur tous les cas de
§6.2 (y compris avec un intitulé et une raison sociale tapés qui contiennent
« envoyé »), pas seulement aux modèles ; et refuser `http` dans le message.

### CTL-21 — mineur — 2c-4a : rien n'éprouve l'effacement des fichiers de la sonde

**Constat.** Les essais A et B de la sonde écrivent dans `devis-envois/` et
sont effacés « en quittant « Mes devis » » (l.728-729) ; en 2c-4a, la
déconnexion n'efface pas encore `devis-envois/` (elle n'arrive qu'en 2c-4b,
§4.6). Aucun contrôle ni aucun sabotage ne tient cet effacement. Les fichiers
sont inventés (aucun risque pour un client), mais c'est le seul endroit où
l'effacement à la sortie d'un écran et son moment seront MESURÉS sur
l'iPhone (essai C) avant 2c-4b.

**Preuve.** LU cahier l.716-744, l.698-703.

**Correction.** En 2c-4a, brancher déjà `effacerLesEnvois()` sur la sortie de
« Mes devis » et sur la déconnexion (le même appel qu'en 2c-4b), lu dans
l'arbre ; et une question de plus à §6.11.1 : après « Essai A », quitter
« Mes devis » puis rouvrir « Essai A » : la ligne « fichiers encore là » dit
« non » avant le nouvel essai.

---

## Annexe — les mesures de cette critique

Dans `/tmp/claude-0/s/356276643999/scratchpad/2c-4/mesures-critique-controles/` :

- `m1-afficheurs.mjs`, `m1-afficheurs.log` — l'expression AFFICHEURS de
  `verifier-etats` face aux formes du volet (CTL-5) ;
- `m2-parite-aveugle.mjs`, `m2-parite-aveugle.log`, `proto-lib-clone.mjs` —
  le prototype de la lecture « code », trois sabotages de chemin, deux formes
  de parité (CTL-1).

Ils lisent le clone `/dev/shm/crit2c4/opus` (effacé après la mesure) : pour
les rejouer, `git clone /home/user/opus-project /dev/shm/crit2c4/opus` puis le
lien `node_modules`. La lecture de la vraie base (CTL-12) est la requête de
forme sur `storage.objects` (comptes, tailles, forme des eTags), par
`SupabaseLecture`, le 22/12.
