# Critique adverse du cahier v1 de 2c-4 — angle ÉCRAN, PARCOURS et ÉTATS

> Écrite le 22/12/2026 sur `52e4ee9`, sans rien changer au dépôt ni à la vraie
> base (aucune lecture de la vraie base n'a été nécessaire). Lus : le cahier
> v1 (`/tmp/claude-0/s/356276643999/scratchpad/2c-4/4-cahier-v1.md`), les trois
> lectures, et le code réel : `src/screens/FicheDevisValide.js`,
> `src/components/ApercuDevis.js`, `src/OpusApp.js`, `src/components/ui.js`,
> `src/lib/devis.js`, `src/lib/devis-pdf.js`, `src/lib/etapes-apercu.js`,
> `src/lib/api.js`, `src/screens/DevisScreen.js`, `scripts/mesure-devis.mjs`,
> `node_modules/react-native-share/ios/RNShare.mm`,
> `node_modules/expo-file-system/{ios/FileSystemDownload.swift,src/File.ts}`.
>
> Une mesure faite pour cette critique :
> `/tmp/claude-0/s/356276643999/scratchpad/2c-4/mesures-ecran/volet-pret.mjs`
> (sortie : `…/mesures-ecran/volet-pret.log`) — la hauteur du volet « pret »
> avec les vraies polices d'Opus, sous Chromium 1243 (INDICATIF : pas iOS).
>
> Étiquettes : **LU** (fichier:ligne ; « cahier l.N » = ligne du cahier v1),
> **MESURÉ** (commande et résultat), **DÉDUIT**. On ne rapporte pas ce qui est
> juste.

## Les parcours joués

Document rangé ; à ranger ; pièce manquante ; réseau coupé ; annulation de la
feuille ; second appui ; retour à la fiche ; déconnexion ; navigateur ;
Android ; démonstration ; VoiceOver ; texte agrandi ; écran de 320 points —
chacun contre le cahier (§3, §4.5, §5, §6.8, §6.11) et contre le code.

## Résumé

| id | gravité | en une ligne |
|---|---|---|
| E1 | moyen | Une préparation abandonnée (« ‹ Devis », flèche du haut, barre du bas) continue, garde le verrou du devis, et « Supprimer » dit « Un autre geste est en cours » sans geste visible |
| E2 | moyen | Les téléchargements n'ont ni délai, ni annulation, ni avancement : la roue peut tourner plusieurs minutes, et un passage en arrière-plan accuserait le réseau |
| E3 | moyen | Le verrou local de la fiche n'a pas de cycle dit : double appui sur « Ouvrir la feuille » possible, ou boutons morts après un abandon |
| E4 | moyen | « Rouvrir le document » en `BtnOutline` (T18) perd tout état désactivé : `BtnOutline` n'a pas de `disabled` ; `ui.js` n'est pas dans l'annexe |
| E5 | moyen | `documentAbsent` dit « touchez « Ranger le document » » là où ce bouton n'existe pas (le volet, et la fiche restée « rangé ») |
| E6 | moyen | Quatre refus définitifs d'un devis figé ne disent pas quoi faire ; « Réessayez » sans bouton, ou bouton sans « Réessayez » |
| E7 | moyen | L'effacement « en quittant le volet » vaut presque « à la résolution », et la sonde mesure deux autres règles |
| E8 | moyen | La sonde partage 658 + 39 553 octets : elle ne peut pas répondre aux questions qu'on lui confie (réduction d'image, Mail Drop, gros JPEG) |
| E9 | moyen | Le bouton du volet « pret » est 260 pt sous le pli à 320 × 568 (MESURÉ, indicatif), et le volet n'est mesuré nulle part avant l'iPhone |
| E10 | moyen | En essai (tous les devis d'aujourd'hui), le titre, la phrase d'essai et celle de l'accord se contredisent |
| E11 | moyen | La garantie 11 et la phrase de « Cookies et traceurs » sont fausses après un arrêt d'Opus par iOS : aucune purge au démarrage |
| E12 | mineur | `feuilleOuverte` affirme « est ouverte » quand elle ne l'est pas, et VoiceOver l'annonce par-dessus la feuille |
| E13 | mineur | Des fichiers disparus entre « pret » et l'appui font boucler « Rouvrir la feuille de partage » |
| E14 | mineur | Quatre issues de `preparerLEnvoi` n'ont aucune place dans le volet (`indisponible`, `module_absent`, `occupe`, `interrompu`) |
| E15 | mineur | Démonstration au navigateur : §4.9 et §6.8 se contredisent (`mesure-devis` tourne en démonstration) |
| E16 | mineur | En démonstration sur iPhone, « Rouvrir le document » reste un bouton qui échoue toujours en accusant le réseau |
| E17 | mineur | Après `termine`, aucun « Rouvrir la feuille » : « Copier » choisi par erreur oblige à tout retélécharger |
| E18 | mineur | « Ce qui partira : » promet ce qu'Opus ne sait pas, et « Il partira en entier » (suppression) dit l'inverse sur la même fiche |
| E19 | mineur | Une fiche « à ranger » ne dit pas que l'envoi attend le rangement ; le nouveau `listeVide` le tait aussi |
| E20 | mineur | Les phrases de l'aperçu « … partira avec le devis quand vous l'enverrez » deviennent une promesse de 2c-4, ni listée ni reliée |
| E21 | mineur | Une erreur ancienne (`echecDocument`, `echec`) réapparaît au retour du volet |
| E22 | mineur | `refusDecennaleFinie` envoie dans « Mon entreprise » sans porte ni chemin |
| E23 | mineur | La sonde : boutons sans état « en cours », double appui ; sa durée de vie n'est pas dite |
| E24 | mineur | La question 8 de l'essai de 2c-4b (« en mode avion, avant l'appui ») ne peut pas montrer le refus |

Aucun constat **grave** au sens d'« Accélérer » (perte de données, fait faux
affiché, sécurité, plan impossible) : E4, E5 et E15 rendent le plan incomplet
ou contradictoire, pas impossible ; E11 dit faux dans un texte proposé, à
corriger avant d'être écrit.

---

## E1 — moyen — Une préparation abandonnée continue, et garde le verrou du devis

**Constat.** Le cahier ne connaît qu'une sortie pendant `preparation` :
« ‹ Devis » du volet, qui « abandonne (un jeton ; le résultat arrivé ensuite
est ignoré ; le dossier est effacé) » (cahier l.596). Or l'écran en a trois de
plus, toutes actives : la flèche de la barre du haut (titre = le numéro du
devis), la barre du bas, et la déconnexion. Aucune n'ARRÊTE la chaîne : le
jeton fait seulement ignorer son résultat. La chaîne garde
`VERROU_DES_DEVIS` jusqu'à son `finally` (étape 9, cahier l.474). Revenu sur la
fiche (même par « ‹ Devis »), l'artisan touche « Supprimer ce devis » ou de
nouveau « Envoyer à votre client » : « Un autre geste est en cours sur ce
devis : attendez qu'il finisse. » — alors qu'aucun geste n'est visible, et
pour une durée sans borne (E2). Et le résultat ignoré laisse son dossier sur le
téléphone tant que la fiche reste montée (contraire à la garantie 11).

**Preuve.**
- LU `src/OpusApp.js:5018-5026` (`showBack` vrai pour `devisValide`) ;
  `:5079` (`if (screen === 'devisValide') { revenirDuDevis(); return; }` —
  aucune garde) ; `:5849-5853` (la barre du bas : `quitterSaisieDevis()` ne
  garde que la saisie, puis `setScreen`) ; `:4543` (« chaque changement
  d'écran démonte le bloc entier (`key={screen}`) »).
- LU `src/screens/FicheDevisValide.js:195-200` (verrou du devis pris par un
  autre → `gesteEnCours`) ; `src/lib/devis.js:9177`.
- LU cahier l.474 (le verrou rendu « TOUJOURS, dans un `finally` », c'est-à-dire
  à la fin de la chaîne), l.596 (l'abandon par jeton), l.612-613 (« démontée
  pendant la préparation (une déconnexion) »).
- LU `node_modules/expo-file-system/src/File.ts:321-346` : `downloadFileAsync`
  accepte un `signal` qui annule le téléchargement natif
  (`cancelDownloadAsync`) — le cahier ne s'en sert pas (§4.2, `telecharger`).

**Correction.** Une `AbortController` par séance d'envoi, passée à chaque
`File.downloadFileAsync(url, cible, { signal })` et aux lectures (comme le
`controle` de `relireLeDocumentSupabase`, LU `src/lib/api.js:4257-4271`) ;
l'abandon (« ‹ Devis »), le démontage de la fiche et le délai de E2
appellent `abort()`. La chaîne rend le verrou du devis dès l'abandon (elle
relit le signal après chaque `await`), efface le dossier QU'ELLE a créé, et
rend `{ genre: 'abandonne' }`. Le cahier liste les quatre sorties et la règle
de chacune. Contrôles : un scénario « abandon pendant le 2e téléchargement,
puis Supprimer » — le verrou est libre immédiatement, le dossier n'existe
plus, aucun appel après l'abandon.

## E2 — moyen — Les téléchargements n'ont ni délai, ni avancement

**Constat.** Le cahier borne la liste et l'adresse signée (10 s, §4.3) mais pas
`telecharger` (§4.2). `downloadFileAsync` passe par `URLSession.shared` (ou une
session `.default`), dont le délai par défaut n'est qu'un délai d'INACTIVITÉ
(DÉDUIT de la documentation d'Apple : 60 s sans octet, 7 jours au total). Le
cas réel est un JPEG de 8 132 170 octets (cahier l.243-244, MESURÉ par la
forme) : sur un réseau de chantier à 50 ko/s, environ 160 s de roue (DÉDUIT),
avec pour seul texte « Préparation du document et des pièces… » (cahier
l.637), sans nombre ni poids. L'artisan abandonne, réessaie, et tombe sur E1.
Et si Opus passe en arrière-plan pendant le téléchargement (l'artisan va
chercher l'adresse de son client dans Mail), une session `.default` est
suspendue : l'erreur au retour deviendrait `refusReseau` — « Pas de
connexion… Vérifiez votre réseau » — alors que le réseau allait bien (DÉDUIT,
non mesuré).

**Preuve.** LU `node_modules/expo-file-system/ios/FileSystemDownload.swift:50-55`
(`URLSession(configuration: .default …)`) et `:138-145`
(`URLSession.shared.downloadTask`), aucun `timeoutInterval` dans le fichier
(MESURÉ : `grep -rn "timeoutInterval\|waitsForConnectivity" node_modules/expo-file-system/ios/` → rien) ;
LU `File.ts:333-340` (`onProgress` existe) ; cahier l.528-531, l.663.

**Correction.** Un délai par fichier, calculé sur la taille relue (par
exemple 30 s + 1 s par 100 ko), qui déclenche l'`abort` de E1 et rend
`refusLent` (« Le téléchargement est trop lent ici : rien n'est parti.
Réessayez avec un meilleur réseau. ») ; `onProgress` pour afficher « Fichier
2 sur 4 — 3,1 Mo sur 8,3 Mo » (une seule ligne, mise à jour au plus toutes les
500 ms) ; un écouteur `AppState` dans la séance : une erreur arrivée après un
passage en arrière-plan dit « La préparation s'est interrompue pendant
qu'Opus était en arrière-plan : réessayez en restant sur Opus. », pas « Pas de
connexion ». Ajouter à la sonde une question : préparer, passer sur une autre
application 30 s, revenir — que s'affiche-t-il ?

## E3 — moyen — Le cycle du verrou local n'est pas dit

**Constat.** « Un seul geste à la fois : le verrou local de la fiche » (cahier
l.607-609), mais rien ne dit QUAND il est pris et rendu entre `preparation`,
`pret`, `feuille` et l'abandon. Les deux lectures possibles ont chacune un
défaut :
- s'il n'est pas pris à l'appui sur « Ouvrir la feuille de partage », deux
  appuis rapprochés partent tous les deux avant le rendu suivant (la leçon
  écrite dans la fiche) : deux `Share.open`, la seconde présentée sur la
  première feuille ou refusée par iOS ;
- s'il est tenu pendant la feuille, une promesse qui ne revient jamais (les
  quatre cas du natif, cahier l.528) le garde : après « ‹ Devis », « Supprimer
  ce devis » ne fait RIEN (`ouvrirFeuille` sort sans un mot si le verrou est
  pris), ni « Rouvrir », ni « Envoyer » — trois boutons morts jusqu'au
  prochain montage de la fiche. La garantie 13 (« une promesse qui ne revient
  pas ne bloque jamais Supprimer ») ne parle que du verrou du devis.

**Preuve.** LU `src/screens/FicheDevisValide.js:34-35` (« deux appuis
rapprochés partiraient tous les deux avant le rendu suivant »), `:114`,
`:179-183` (`ouvrirFeuille` : `if (verrou.current) return;`), `:245-247` ;
LU `RNShare.mm:264` (`RCTPresentedViewController()`) et `:403`
(`presentViewController`) ; cahier l.599, l.821-823.

**Correction.** Écrire le cycle : `verrou.current` pris SYNCHRONEMENT au début
de chaque gestionnaire (« Envoyer », « Ouvrir la feuille », « Rouvrir la
feuille »), rendu dès que l'étape est posée (`pret`, `feuille`, `refus`,
`fini`) — le bouton qui l'a pris n'est alors plus à l'écran ; une référence
à part, `feuilleEnCours`, interdit un second `ouvrirLaFeuille` tant que la
promesse n'a pas rendu ET que l'abandon n'a pas eu lieu ; l'abandon remet les
deux à faux. Contrôle lu dans l'arbre : chaque gestionnaire commence par le
test et la pose du verrou ; un scénario « promesse pendante, ‹ Devis, puis
Supprimer » ouvre la feuille de suppression.

## E4 — moyen — « Rouvrir le document » en `BtnOutline` perd tout état désactivé

**Constat.** T18 fait de « Rouvrir le document » un `BtnOutline` sous
« Envoyer à votre client ». Or `BtnOutline` n'accepte NI `disabled`, NI
`aria-disabled`, NI opacité : aujourd'hui « Rouvrir » est un `BtnMain`
`disabled={!!geste || occupe}`, seul retour visible pendant le téléchargement
(son libellé, lui, ne change jamais — contrairement à « Ranger », qui dit
« Rangement du document… »). Après T18 : pendant le téléchargement, le bouton
reste plein contraste, VoiceOver le dit actif, et un second appui ne fait
rien (le verrou local). Le cahier ne dit pas non plus si « Envoyer » est
désactivé pendant « Rouvrir ». Et `src/components/ui.js` n'est pas dans
l'annexe des fichiers touchés.

**Preuve.** LU `src/components/ui.js:502-524` (`BtnMain` : `disabled`,
`aria-disabled`, opacité 0,6) et `:527-538` (`BtnOutline({ label, onPress, on,
accessibilityLabel })`) ; MESURÉ `grep -rn "<BtnOutline[^>]*disabled" src` →
aucun résultat (85 usages de `BtnOutline`, aucun désactivé) ; LU
`FicheDevisValide.js:171` (libellé constant pour « Rouvrir »), `:173`
(« Rangement du document… »), `:404-411` ; cahier l.123, l.577, l.1340-1357.

**Correction.** Ajouter `disabled` à `BtnOutline` (opacité, `aria-disabled`,
`accessibilityState`), `ui.js` dans l'annexe, et le contrôle des cibles
(`verifier-acces`/`verifier-cibles`) qui le lit ; pendant tout geste du
document ou de l'envoi (`geste`, `occupe`, `envoi`), les DEUX boutons
désactivés ; « Rouvrir » dit « Téléchargement du document… » pendant son
téléchargement, comme « Ranger ».

## E5 — moyen — `documentAbsent` renvoie à un bouton absent

**Constat.** Le cahier réutilise `documentAbsent` (« … touchez « Ranger le
document » ») pour une 404 dans le volet (étape 7) et pour « Rouvrir » (T12).
Dans le volet, le refus n'a que « Revenir au devis » ; et la fiche, qui n'est
PAS relue, reste dans l'état `range` lu à l'ouverture : elle montre
« Envoyer à votre client » et « Rouvrir le document », jamais « Ranger le
document ». L'artisan cherche un bouton qui n'existe pas. (Le même défaut
existe déjà pour un écart de taille dans « Rouvrir ».)

**Preuve.** LU `src/lib/devis.js:9175` ; `FicheDevisValide.js:170-174` (« Ranger »
seulement si l'état est `a_ranger`) et `:255` ; `src/lib/devis.js:9652`
(objet absent → `a_ranger`, donc une relecture ferait apparaître le bon
bouton) ; cahier l.469-470, l.564-565, l.598, l.665.

**Correction.** Sur `absent` (et `different`), la fiche se RELIT
(`setRelire`) — dans le volet, au retour par « Revenir au devis » ; une phrase
qui ne nomme un bouton que s'il sera à l'écran (« Le document de ce devis
n'est plus dans votre espace privé : rien n'est parti. Revenez au devis :
Opus le relit. »). Contrôle : un scénario 404 → après le retour, la fiche
montre « Ranger le document ».

## E6 — moyen — Quatre refus définitifs ne disent pas quoi faire

**Constat.** `refusPieceAbsente` (« Sans elle, Opus n'ouvre pas la feuille de
partage. »), `refusPieceIncontrolable`, `refusPieceSansFichier` (« il ne peut
pas être envoyé tel quel ») et `refusBloc` (« Revenez au devis. ») n'ont que
« Revenir au devis » (cahier l.598) et aucune suite. Pour un devis VALIDÉ,
ces refus sont PERMANENTS : les pièces sont figées dans le bloc (T7), et un
fichier de `documents` ne se remplace ni ne se re-dépose sous le même nom
(lot S-a, CLAUDE.md « personne ne remplace un fichier »). L'artisan découvre,
au moment d'envoyer, un devis qu'il ne pourra jamais envoyer par Opus, sans
qu'on lui dise ce qu'il peut faire. Et les textes ne s'accordent pas avec les
boutons : `refusInattendu` dit « Réessayez. » sans bouton Réessayer ;
`erreurFeuille` dit « Réessayez. » sous un bouton nommé « Rouvrir la feuille
de partage » ; `refusDocumentDifferent` dit « Réessayez dans quelques
minutes » au-dessus d'un bouton qui réessaie tout de suite ;
`refusDecennaleFinie` dit « puis réessayez » sans bouton.

**Preuve.** LU cahier l.598, l.660, l.664, l.666-672 ; T7 l.112 ; T11 l.116.

**Correction.** Une règle tenue par `contenuDuVolet` et son contrôle : tout
texte qui dit « Réessayez » porte le bouton « Réessayer », et inversement ;
chaque refus dit sa SUITE. Pour les refus définitifs, la suite est une
décision du propriétaire à poser avec Q4 (par exemple « Ce devis ne pourra
pas être envoyé par Opus : supprimez-le et refaites-en un, ses pièces seront
relues. »). `refusDocumentDifferent` : « Réessayez. » (le bouton) ou pas de
bouton.

## E7 — moyen — L'effacement « en quittant le volet » n'est pas mesuré par la sonde

**Constat.** T13 refuse d'effacer « à la résolution de la promesse » parce
qu'une extension peut lire les fichiers APRÈS avoir rendu la main. Mais
l'étape `fini` n'offre que « Revenir au devis », qui efface : dans le
parcours normal, l'effacement a lieu une ou deux secondes après la
résolution — la règle que T13 écarte, à un appui près. Et la sonde ne mesure
ni l'une ni l'autre : A et B effacent « en quittant Mes devis » (des minutes
plus tard), C « dès la résolution ». Ce que 2c-4b construira n'aura été
éprouvé par personne.

**Preuve.** LU cahier l.118 (T13), l.600 (`fini` : « Revenir au devis »
efface), l.726-730 (les trois essais), l.292-296 (le moment de l'effacement
« se règle » après la sonde).

**Correction.** Choisir la règle avant la sonde, et la faire jouer telle
quelle par un essai : soit les fichiers restent jusqu'au démontage de la
fiche, au prochain envoi, à l'ouverture d'une autre fiche et à la purge du
démarrage (E11) — `fini` n'efface plus, et « Rouvrir la feuille » reste
possible (E17) — ; soit on garde « en quittant le volet », et l'essai C
efface sur un bouton « Revenir » touché juste après la résolution. Dans les
deux cas, la question 7 de §6.11.1 porte sur CETTE règle.

## E8 — moyen — La sonde ne peut pas répondre aux questions qu'on lui confie

**Constat.** Les fichiers des essais sont le PDF témoin (39 553 octets) et le
logo de démonstration (658 octets). Avec eux : Mail ne proposera pas de
réduire une image de 658 octets (la question 9 est sans objet), Mail Drop
(au-delà de 20 Mo) ne se déclenche pas, aucun JPEG n'est mêlé à un PDF, et
T13 n'est éprouvé que sur des fichiers que n'importe quelle extension lit en
un instant. Or le cahier renvoie à la sonde `avisImage`, `avisPoids`, T10 et
T13 (« à mesurer par la sonde »), et le cas réel pèse 8,5 Mo, dont un JPEG
(§9.2).

**Preuve.** MESURÉ
`node -e "…Buffer.from(LOGO_DEMO,'base64').length"` → `octets 658 debut 89504e47…`
(PNG) ; MESURÉ le base64 de `src/data/pdf-temoin.js` → `pdf octets 39553 %PDF-` ;
LU `src/data/apercu-exemples.js:213` ; cahier l.721-724, l.651-653, l.1071,
l.1271-1276.

**Correction.** Un essai D : le PDF témoin plus une photo que le propriétaire
choisit dans SA Photothèque (`expo-image-picker`, déjà dans Opus Dev ; une
photo à lui, jamais un document de client), envoyée telle quelle (JPEG ou
HEIC de plusieurs Mo) ; un essai E qui dépasse 20 Mo (plusieurs photos)
pour Mail Drop ; les questions 7 et 9 posées sur D et E.

## E9 — moyen — Le bouton du volet « pret » est sous le pli à 320 points

**Constat.** Le volet « pret » empile, AVANT ses boutons : titre, sous-titre,
corps, essai, accord, « Ce qui partira : », une ligne par fichier, puis les
avis. Mesuré avec les vraies polices et les tailles de `theme.js`, le bouton
« Ouvrir la feuille de partage » commence 260 pt sous le pli à 320 × 568 ;
avec le texte agrandi, plus bas encore (DÉDUIT). L'artisan lit trois
avertissements et ne voit pas quoi toucher. Et le cahier ne mesure le volet
nulle part (« il n'y existe pas » au navigateur) : ses cibles (« 44 points »)
et sa hauteur ne sont que LUES.

**Preuve.** MESURÉ `node /tmp/claude-0/s/356276643999/scratchpad/2c-4/mesures-ecran/volet-pret.mjs`
→ « 320×568 : zone du volet visible ≈ 366 pt ; « Ouvrir la feuille de partage »
commence à 582 pt ; contenu 698 pt ; sous le pli de 260 pt » ; « 393×852 : …
commence à 546 pt … sous le pli de 0 pt » (Chromium, indicatif ; barre du
haut 20 + 68 + 1, barre « ‹ Devis » 44, barre du bas 69 — CLAUDE.md « 69 px de
haut ») ; textes du cahier l.637-653 ; cahier l.1001-1002.

**Correction.** Les deux boutons dans un PIED fixe, hors du `ScrollView` (comme
le pied « Total » de la saisie), ou la liste et le bouton AVANT les avis ; et
un composant de présentation pur, `VoletEnvoi` (props = `contenuDuVolet(etat)`),
monté dans un écran d'Opus Dev comme `apercuExemple`, pour que `mesure-devis`
le mesure à 320 × 568 et 393 × 852 (bouton atteint sans défiler, cibles ≥ 44,
aucun débordement) — la règle de II.11 pour la rangée de l'aperçu.

## E10 — moyen — En essai, le volet se contredit

**Constat.** Le titre « Envoyer ce devis à votre client ? » est suivi de
`essai` (« Ne l'envoyez pas à un vrai client : pour essayer, envoyez-le à
vous-même. ») puis de `accord` (« … seulement si votre client a accepté…
Sinon, remettez-le-lui sur papier. »). Trois instructions contraires sur le
même écran ; et TOUS les devis validés d'aujourd'hui portent « essai » (le
statut est figé dans le bloc), donc c'est ce que verra chaque envoi.

**Preuve.** LU cahier l.597 (`essai` et `accord` dans `pret`), l.638, l.641-642 ;
`STATUT = 'essai'` (cahier l.56, LU `src/data/legal.js:798`).

**Correction.** Quand le BLOC dit `essai` : titre « Essayer l'envoi de ce
devis ? », et `accord` absent (ou « Quand Opus ne sera plus en essai : … »).
`contenuDuVolet` le tient, et son contrôle l'éprouve (bloc essai / non essai).

## E11 — moyen — Après un arrêt d'Opus par iOS, les fichiers restent

**Constat.** La garantie 11 (« Rien ne reste sur le téléphone au-delà de la
fiche ») et la phrase proposée pour « Cookies et traceurs » (« Opus les efface
quand vous quittez la fiche du devis, au prochain envoi, et au plus tard à
votre déconnexion ») supposent que le démontage s'exécute. Quand iOS met fin
à Opus en arrière-plan pendant `pret`, `feuille` ou `fini`, aucun démontage ne
tourne : le PDF (nom et adresse du client) et les pièces restent dans
`Paths.cache/devis-envois/` jusqu'au prochain envoi, à l'ouverture d'une
autre fiche validée, ou à la déconnexion — peut-être jamais. Le même trou
existe déjà pour `devis-ouverts/`.

**Preuve.** LU cahier l.814-817, l.1205-1210 ; MESURÉ
`grep -n "effacerLesDocumentsOuverts\|purgerLesDevisValides\|effacerLesDevisValides" src/*.js src/screens/*.js src/components/*.js App.js`
→ seulement la déconnexion (`src/OpusApp.js:3271`, `:3275`) et la fiche
(`FicheDevisValide.js:120`, `:272`, `:299`) : aucune purge au démarrage.

**Correction.** Purger `devis-envois/` (et `devis-ouverts/`) au montage
d'`OpusApp` ; écrire « … et au plus tard à la prochaine ouverture d'Opus » ;
un contrôle lu dans l'arbre (l'appel au montage, comme F.7 pour la
déconnexion).

## E12 — mineur — `feuilleOuverte` affirme ce qui n'est pas

**Constat.** « La feuille de partage est ouverte. Si elle ne s'affiche pas… » :
dans le seul cas où ce texte se lit (une présentation refusée), la première
phrase est fausse. Et sur l'iPhone, la feuille de partage n'occupe que le bas
de l'écran (DÉDUIT : feuille à mi-hauteur depuis iOS 15) : le haut du volet,
qui porte ce texte, reste visible derrière. `retour.annoncer` de cette
étape (cahier l.615) parlerait par-dessus l'annonce de la feuille elle-même.

**Preuve.** LU cahier l.599, l.615, l.656.

**Correction.** « Feuille de partage demandée. Si elle ne s'est pas affichée,
revenez au devis et réessayez. » ; pas d'`annoncer` pour l'étape `feuille`.

## E13 — mineur — « Rouvrir la feuille de partage » peut boucler

**Constat.** `ouvrirLaFeuille` « vérifie que chaque fichier EXISTE » et rend
`{ genre: 'erreur' }` sinon (cahier l.528) ; l'étape `fini` dit alors
`erreurFeuille` (« Réessayez. ») et propose « Rouvrir la feuille de partage »
— qui retrouvera les mêmes fichiers absents (iOS peut vider `Caches`,
CLAUDE.md 2c-3b « iOS peut vider le dossier `Caches` ») : une boucle.

**Preuve.** LU cahier l.528, l.600, l.660.

**Correction.** Une issue `fichiers_absents` distincte : le volet revient à
« Envoyer à votre client » (une préparation neuve), avec une phrase qui le
dit ; « Rouvrir la feuille » seulement si les fichiers sont là.

## E14 — mineur — Quatre issues sans place dans le volet

**Constat.** `preparerLEnvoi` rend `indisponible`, `module_absent`, `occupe`
et `interrompu`, mais la table des étapes du volet n'en connaît aucune.
`moduleAbsent` a un texte et aucun emplacement : la fiche montre un bouton
qui ne mène nulle part, contre sa propre règle. `interrompu` ne peut jamais
s'afficher (la génération ne change qu'au démontage, quand l'écran n'est plus
là) : un texte mort qu'un contrôle figera.

**Preuve.** LU cahier l.454-459, l.474-476, l.594-600, l.636, l.673 ;
`FicheDevisValide.js:165-166` (« jamais un bouton qui ne mènerait nulle
part »).

**Correction.** `partageDisponible()` au RENDU de la fiche (elle ne charge pas
le paquet) : faux → la phrase `moduleAbsent` à la place du bouton ; `occupe`
→ l'étape `refus` avec `gesteEnCours` et « Revenir au devis » ; `interrompu`
retiré de `TEXTES_DE_L_ENVOI` (l'issue reste, muette).

## E15 — mineur — Démonstration au navigateur : deux règles contraires

**Constat.** §4.9 : « en démonstration, la fiche montre la phrase
`demonstration` » ; §6.8 : `mesure-devis` voit, « au navigateur, la phrase
`surIphone` ». Or `mesure-devis` tourne EN DÉMONSTRATION : les deux ne peuvent
pas être vraies ensemble, et la table §4.5.1 ne dit pas laquelle l'emporte.

**Preuve.** LU cahier l.578, l.580, l.748-751, l.993-996 ;
`scripts/mesure-devis.mjs:15` (« sans .env : la démonstration ») et `:1221`.

**Correction.** Écrire l'ordre (navigateur ou Android → `surIphone` ; sinon
démonstration → `demonstration` ; sinon le bouton) et le tenir dans
`mesure-devis`.

## E16 — mineur — En démonstration sur iPhone, « Rouvrir » échoue toujours

**Constat.** Le cahier garde « Rouvrir le document » « comme aujourd'hui » en
démonstration. Or `adresseDuDocument` rend toujours `{ ok: false }` en
démonstration : le bouton échoue à chaque appui, en disant « vérifiez votre
réseau ».

**Preuve.** LU `src/lib/api.js:4289-4290` ; `FicheDevisValide.js:251-252` ;
`src/lib/devis.js:9174` ; cahier l.578.

**Correction.** En démonstration, une phrase à la place de « Rouvrir » aussi
(« En démonstration, le document ne s'ouvre pas. »), comme pour l'envoi.

## E17 — mineur — Après `termine`, pas de « Rouvrir la feuille »

**Constat.** `success: true` vient aussi de « Copier », « Imprimer », «
Enregistrer dans Fichiers » (cahier l.42-44). Un artisan qui touche « Copier »
par erreur doit tout retélécharger (préparation entière), alors que les
fichiers sont encore là.

**Preuve.** LU cahier l.600 (`rouvrirFeuille` « après `ferme` ou
`erreurFeuille` » seulement).

**Correction.** « Rouvrir la feuille de partage » dans toutes les issues
`fini` (avec E7 et E13).

## E18 — mineur — Le vocabulaire « partir »

**Constat.** « Ce qui partira : » promet ce qu'Opus ne sait pas (une
application peut perdre une pièce, §9.1 ; l'artisan peut en retirer une dans
Mail) ; et sur la même fiche, « Il partira en entier, avec son document »
(suppression) emploie « partir » pour « disparaître ». La suppression ne dit
pas non plus qu'une copie déjà envoyée reste chez le client.

**Preuve.** LU cahier l.643, l.1254-1258 ; `src/lib/devis.js:9104`.

**Correction.** « Fichiers préparés pour la feuille de partage : » ; dans
`suppressionCorps`, « Il sera supprimé en entier… » et « Ce que vous avez déjà
envoyé à votre client reste chez lui. » (à soumettre au propriétaire).

## E19 — mineur — « À ranger » ne dit pas que l'envoi attend

**Constat.** Une fiche `a_ranger` (ou un document de plus de 10 Mo, qui ne se
range jamais) n'a pas de bouton d'envoi, et rien ne dit pourquoi ; le nouveau
`listeVide` dit qu'un devis validé « s'envoie … depuis sa fiche », sans la
condition.

**Preuve.** LU `src/lib/devis.js:9091` (`ficheARanger`) ; cahier l.579, l.709.

**Correction.** `ficheARanger` + « Pour l'envoyer à votre client, rangez-le
d'abord. » ; `listeVide` « … depuis sa fiche, sur iPhone, une fois son
document rangé. ».

## E20 — mineur — Les phrases de l'aperçu deviennent une promesse de 2c-4

**Constat.** « Ce que montre cet aperçu » dit déjà, depuis 2c-2 : « L'attestation
décennale n'est pas encore jointe : elle partira avec le devis quand vous
l'enverrez. » (et trois variantes). Avec 2c-4 cette phrase cesse d'annoncer
« une prochaine version » : elle décrit le geste de 2c-4, qui peut refuser
(Q4), ajouter une autre attestation (Q5), et n'existe que sur iPhone. Le cahier
ne la cite ni en §4.7 ni en §8.1.

**Preuve.** LU `src/lib/etapes-apercu.js:410-419` ; cahier l.705-714, l.1168-1180.

**Correction.** La lister ; la relier par la parité (le nombre annoncé =
les fichiers de genre décennale, signe et sous-traitant de `piecesADonner`
sur le même bloc) ; la préciser : « … quand vous l'enverrez depuis la fiche du
devis validé, sur iPhone. ».

## E21 — mineur — Une erreur ancienne réapparaît au retour du volet

**Constat.** `echecDocument` (un échec ancien de « Rouvrir ») et `echec` (de
la suppression) restent dans l'état pendant le volet et réapparaissent sous
les boutons au retour, même après un envoi réussi.

**Preuve.** LU `FicheDevisValide.js:105`, `:112` ; seuls `rouvrir` (`:249`),
`ranger` (`:288`) et l'ouverture de la suppression (`:181`) les effacent ;
affichés `:413`, `:417` ; le cahier ne dit pas que l'envoi les efface.

**Correction.** Effacer `echecDocument` et `echec` à l'entrée du volet.

## E22 — mineur — `refusDecennaleFinie` sans porte

**Constat.** « … ajoutez la nouvelle, puis réessayez » : le volet n'offre que
« Revenir au devis », et la fiche ne peut recevoir aucune prop nouvelle (B.4
ter). L'artisan doit trouver seul « Profil → Mon entreprise → Assurances ».

**Preuve.** LU cahier l.582, l.670.

**Correction.** Dire le chemin dans le texte, ou ajouter une prop
`onMonEntreprise` (B.4 ter changé EN LE DISANT).

## E23 — mineur — La sonde : double appui, et durée de vie

**Constat.** Les trois boutons « Essai » sont des `BtnOutline` (pas de
`disabled`, E4), sans état « en cours » : un double appui ouvre deux feuilles
ou laisse une promesse pendante, et la ligne « Dernier partage » ne dit plus
de quel appui elle parle. Et rien ne dit quand la sonde est retirée, alors
qu'Opus Dev est la seule application Opus du propriétaire et que la zone
d'Opus Dev de « Mes devis » porte déjà sept exemples (CLAUDE.md, 2c-3b-2).

**Preuve.** LU cahier l.741-744 ; `src/screens/DevisScreen.js:229-238` ;
`ui.js:527-538`.

**Correction.** Un verrou et un libellé « Essai en cours… » ; la sonde retirée
dans le commit qui clôt son diagnostic (la règle du compteur d'images du
17/10, CLAUDE.md « Les saccades pendant l'ÉLAN du fil »).

## E24 — mineur — La question 8 de l'essai de 2c-4b ne peut pas réussir

**Constat.** « En mode avion, avant l'appui » : en mode avion, la fiche ne se
lit pas (« Lecture impossible »), le bouton n'existe pas, et `refusReseau` ne
peut pas s'afficher.

**Preuve.** LU cahier l.1089-1090 ; `FicheDevisValide.js:131-155` (la fiche
lit le devis à l'ouverture).

**Correction.** « Ouvrez la fiche, puis passez en mode avion, puis touchez
« Envoyer à votre client ». »
