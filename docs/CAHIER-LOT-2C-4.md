> **Cahier de l'étape 2c-4 du module devis — donner le devis au client.**
>
> **Ce fichier est l'ENTRÉE du cahier, écrite le 27/12/2026**, à la fin de
> 2c-4. Il ne contient pas le cahier lui-même : il dit lequel a servi, ce qui
> a changé depuis, et où trouver le reste.
>
> **Le cahier qui a servi est `docs/travail-2c-4/6-cahier-v3.md`** (v3, du
> 22/12, écrit après les réponses du propriétaire aux sept questions de
> `docs/travail-2c-4/7-questions.md`). Il se lit seul. Une nuance : la sonde
> (2c-4a, de `b1f8bd0` à `f2f3849`) a été construite sur la v2, avant que la
> v3 soit commitée (`97c7f1c`) — quatre de leurs cinq messages citent « cahier 2c-4 v2 ».
> Ce n'est pas un écart : la v3 reprend mot pour mot les parties de la v2 qui
> la concernent (§3.1, §4.2, §4.8, §6.1, §6.11.1).
>
> **En cas de désaccord, la section « Donner le devis au client — étape
> 2c-4 » de CLAUDE.md et le code disent vrai.** Le tableau qui suit cet
> en-tête dit ce qui a bougé entre la v3 et ce qui est construit.
>
> **Le dossier `docs/travail-2c-4/` n'est PAS fondu ici** (décision du
> 27/12) : il reste l'archive de l'étape, tel quel. Il pèse environ 1 Mo, et
> son chemin est cité dans trois fichiers du code (`src/data/legal.js`,
> `src/lib/envoi-devis.js`, `scripts/verifier-legal.mjs`) et dans CLAUDE.md,
> `docs/A-FAIRE.md` et `docs/PLAN-DEVIS.md` : le fondre aurait cassé ces
> renvois. Son `LISEZ-MOI.md` disait qu'il « sera fondu … puis retiré »
> (une note du 27/12 le corrige), et la v3 (§3.4, point 3) voulait être
> archivée ici, « telle qu'elle a servi » : ni l'un ni l'autre ne vaut plus.
>
> **L'état au 27/12/2026** : 2c-4 est construite (22-23/12) ; la sonde
> (2c-4a) a été essayée sur l'iPhone du propriétaire le 22/12
> (`docs/travail-2c-4/8-essai-iphone-2c-4a.md`), puis retirée ;
> « Envoyer à votre client » (2c-4b) a été essayé sur la vraie base le 23/12
> (124 vérifications justes, 0 en échec :
> `docs/travail-2c-4/9-essai-vraie-base-2c-4b.md`) et sur l'iPhone le 27/12
> (dix « oui » : `docs/travail-2c-4/10-essai-iphone-2c-4b.md`, écrit en
> même temps que ce fichier). Aucune migration, aucun module natif, aucun
> paquet nouveau. Et toujours aucun vrai devis pour un vrai client avant la
> réponse d'un juriste à J-V1.

---

## Ce qui a changé depuis le cahier v3

Une ligne par écart entre ce que la v3 prévoyait et ce qui a été construit ou
décidé ensuite, dans l'ordre du cahier. Chaque ligne cite sa preuve : un
commit, ou un fichier de `docs/travail-2c-4/` (« construction/… » veut dire
`docs/travail-2c-4/construction/…`). Ce que la v3 laissait ouvert et qui a
été tranché comme elle le prévoyait est dans le tableau suivant, pas ici.

| où, dans la v3 | ce que la v3 prévoyait | ce qui est construit ou décidé | preuve |
|---|---|---|---|
| T23, §4.6 — la purge de `start()` | la purge de `devis-envois/` et `devis-ouverts/` au montage d'`OpusApp` et au début de `start()`, « appelée au démarrage avec une session ET à chaque connexion » (LU par la v3, `src/OpusApp.js:606-640`) | posée ainsi (`f2f3849`). Mais `start()` est aussi appelée par « Réessayer » de la bande hors ligne (sur tous les écrans), au passage en compte pro et par la vérification du type en arrière-plan (LU, DON-2 de la relecture de 2c-4a, « à reprendre pour 2c-4b ») : sur la fiche d'un devis validé, les fichiers d'un volet prêt ou fini, ou le document rouvert, peuvent être effacés sous l'écran (DÉDUIT, pas mesuré). PAS repris avant 2c-4b ; à reprendre avant une version publiée | `f2f3849` ; construction/2c-4a-relecture.md (DON-2) ; `docs/A-FAIRE.md`, « Après l'étape 2c-4a » (DON-2, note du 24/12) |
| §4.1.2, `issueDuPartage` | `{ genre: 'ferme' }`, sans l'identifiant de l'action | `ferme` porte aussi `activite`, comme `termine` (pour la ligne de résultat de la sonde, qui l'affichait ; le volet de 2c-4b ne le lit pas) | `b1f8bd0` ; construction/2c-4a-passation-1.md |
| §3.1, §4.8, §6.11.1 — la sonde et ses questions | la ligne « Paquet chargé : oui / non — % » ; les essais D et E sans attente ; l'essai F en trois téléchargements ; douze questions pour l'iPhone | après le banc et la relecture de 2c-4a : un repère de plus, `paquetAttrapeParMetro` (un paquet présent qui lève en se chargeant est attrapé par Metro, et le `try` ne le voit pas : CODE-1) ; une pause de 800 ms avant la feuille des essais D et E (TEL-1, DÉDUIT) ; l'essai F en TROIS appuis, le troisième pour mesurer l'arrière-plan (MES-1) ; d'où une treizième question, posée et répondue le 22/12 | `dd75eb3` ; construction/2c-4a-corrections.md, 2c-4a-passation-3.md ; 8-essai-iphone-2c-4a.md |
| §4.8, essai C (question 7) | le second fichier sous un nom ACCENTUÉ (« fichier inventé 2.png »), pour mesurer ce que les applications en font | MESURÉ sur l'iPhone : sous un nom accentué, la feuille ne s'ouvre pas (le nom relu dans le dossier ne correspond plus ; la cause la plus probable, la forme décomposée des accents, est DÉDUITE). L'essai C est rejoué sous deux noms en ASCII (« effacement 1 » et « effacement 2 ») ; aucun essai accentué n'est gardé | `287d68e`, `17380cf`, `10c386d` ; 8-essai-iphone-2c-4a.md |
| §4.2.2, et E23 | `paquetCharge()` appelé par la sonde ET au geste ; ni `erreurDuPaquet` ni `paquetAttrapeParMetro` | le geste n'appelle pas `paquetCharge` ; depuis le retrait de la sonde, `paquetCharge`, `erreurDuPaquet` et `paquetAttrapeParMetro` restent exportés sans appelant dans `src/` (LU : `src/lib/partage-devis.js:68-69`), et `telecharger` accepte encore une adresse `http://` (la sonde téléchargeait en `http://` ; l'envoi n'emploie que des adresses signées `https://`) — laissés, notés | `e412827` ; construction/2c-4b-passation-3.md (écart 4) |
| §4.2.2, §4.8 — le `try` autour du `require` | `moduleDePartage` : le `require('react-native-share')` dans un `try`, qui rend `null` s'il échoue ; la sonde montre « le message brut si le `require` lève » | le `try` n'attrape qu'un paquet ABSENT : un paquet présent qui lève en se chargeant, demandé après le démarrage, part à `ErrorUtils.reportFatalError`, et le `require` rend `undefined` sans lever (MESURÉ sous `node` avec le vrai polyfill de Metro : CODE-1). La sonde a reçu son repère (`paquetAttrapeParMetro`, plus haut) ; pour le vrai geste, PAS tranché : la fiche charge le paquet au premier appui sur « Ouvrir la feuille de partage », et dans une version publiée un rapport fatal fermerait Opus (DÉDUIT). Le paquet s'est chargé sur l'iPhone (la sonde, 22/12) ; à trancher avant une version publiée | construction/2c-4a-relecture.md (CODE-1), 2c-4a-corrections.md ; `docs/A-FAIRE.md`, « Après l'étape 2c-4a », (d) |
| §6.1, `verifier-imports` | l'enveloppe de `react-native-share` ouverte pour `partage-devis.js` seul | en plus, une liste FERMÉE des fichiers qui CHARGENT `partage-devis` (ou son jumeau), sous toutes les formes d'import (le trou C6 du banc de 2c-4a) : la sonde en 2c-4a, la fiche d'un devis validé seule depuis 2c-4b (`CHARGEURS_DU_PARTAGE`, `scripts/verifier-imports.mjs:357`) | `dd75eb3`, `823b03f`, `e412827` ; construction/2c-4a-corrections.md |
| §4.3, T20 — `objetIntrouvable` | exportée de `storage.js`, que `logoIntrouvable` appelle | elle vit dans `erreurs.js`, parce que le classement (pur) s'en sert et que `storage.js` charge React Native et Supabase ; `storage.js` l'importe, et sa copie locale `logoIntrouvable` est retirée | `2a5ba23`, `8349c47` ; construction/2c-4b-passation-2.md (écart 1) |
| §4.3 — la raison d'une signature, l'objet listé d'une pièce | écrites dans `api.js` | deux fonctions pures dans `envoi-devis.js`, `raisonDUneSignature` et `objetDUnePieceListee`, que `node` fait tourner (4b.15) ; `api.js` les importe, et ses corps sont figés par 4b.16 (`node` ne peut pas ouvrir `api.js`) | `8349c47` ; construction/2c-4b-passation-2.md (écart 7) |
| §4.3 — `relireLeBloc`, `relireLeDocument` | `relireLeBloc` « sous délai » ; `relireLeDocument` inchangé | `relireLeBloc` n'a pas de délai à lui : il passe par `unDevisValide`, dont chaque lecture en a déjà un ; `relireLeDocument` rend son erreur brute (`{ ok: false, erreur }`), et F.8 ter de `verifier-devis` change en le disant | `8349c47` ; construction/2c-4b-passation-2.md (écarts 6 et 8) |
| §4.5.3 — le tableau des textes | les textes du volet, mot pour mot | des textes de plus que le tableau (le message du commit dit « quatre ») : le nom des pièces dans une phrase (`pieceDecennale`, `piecesDecennales`, `pieceSigne`, `pieceSousTraitant`), les textes du message de §4.5.5, et `avancementSansTaille` (« Fichier % sur % ») — à montrer au propriétaire | `2a5ba23` ; construction/2c-4b-passation-2.md §3 |
| §4.5.3, §4.5.5 — le sous-traitant | trois modèles en « Le justificatif du label de % » (la ligne d'une manquante, la ligne de la liste, la pièce dans le message) | l'essai sur la vraie base a trouvé « de » devant une raison sociale qui commence par une voyelle, dans le MESSAGE que l'artisan envoie à son client. `deDevant` : « d’ » devant une voyelle (accentuée, « Œ » et « y » compris), « de » sinon (« h » compris) ; les trois modèles s'écrivent « le justificatif du label % », la place recevant la préposition et le nom ; 4b.9 bis le fait tourner sur douze noms. À montrer au propriétaire | `ac1e2f5` ; 9-essai-vraie-base-2c-4b.md |
| §4.5.5 — le nom de l'entreprise dans le message | « la première ligne d'`enteteImprimeDetaille`, comme `nomImprime` » | sa seule DÉNOMINATION (`nomDeLEntreprise`) : pour une société, la première ligne de l'en-tête porte aussi son capital, et le message ne doit porter aucun montant (garantie 21, tenue par 4b.14) | `2a5ba23` ; construction/2c-4b-passation-2.md (écart 4) |
| §4.5.1, §3.2 commit 5 | « `BtnOutline` gagne `disabled` » avec l'écran de 2c-4b | fait dès 2c-4a, pour les boutons de la sonde : rien à ajouter en 2c-4b | `7add9b5` ; construction/2c-4b-passation-3.md (écart 1) |
| §4.5.4 — les états d'exemple du volet | « une douzaine » d'états, plus six avec des alertes ; `volet-exemples.js` chargé par `__DEV__ ? require(…) : null` | 30 états (MESURÉ le 27/12 : `ETATS_DU_VOLET_EXEMPLE` en compte 30), sous un numéro inventé ; l'écran « Exemple : volet d’envoi » est chargé dans une branche `if (__DEV__)`, et ses textes lui sont passés en prop (`textesDuVoletDev()`), parce qu'un import en haut d'`empreintes-apercu.js` est refusé par H.4 ; les comptes sous garde de H.4 montent à 3 pour `OpusApp.js` et `DevisScreen.js`, en le disant | `823b03f` ; construction/2c-4b-passation-3.md (écart 2) |
| §4.7, E20 — la phrase des pièces de l'aperçu | le nombre annoncé égale les pièces de `piecesCiteesParLaPage` | égal pour les justificatifs de label ; pour la décennale, « au moins une » : avec deux attestations valables (T9), la page imprime UNE ligne et la phrase dit « L’attestation décennale », alors que la fiche prépare deux fichiers. Pas tranché : la passation le laissait à la relecture, qui a relevé ces deux attestations dans la liste du VOLET (ECRAN-4), pas dans cette phrase | `7fb7342` ; construction/2c-4b-passation-3.md (écart 3), 2c-4b-relecture-droit-ecran.md (ECRAN-4) |
| §6.2 — l'écran, lu dans l'arbre | la fiche et le volet gardés par une lecture de l'arbre (qui atteint `ouvrirLaFeuille`, chaque ordre a son exécutant, aucune lecture de « Mon entreprise »…) | le banc a posé quinze défauts dans la fiche ou le volet (4 graves, 11 moyens), et la relecture un seizième (C1) — l'alerte de la décennale jugée au jour de la validation, le volet sans ses alertes, la feuille ouverte sans le second appui, les assurances de « Mon entreprise » glissées dans le bloc… ; des quinze du banc, treize passaient les 60 contrôles, et deux (B128, B129) n'étaient refusés que par le cliquet du linter, une garde qui se consomme. Une vérification de plus, 4b.19, fige ENTIERS `executerUnOrdre`, `lancerLaPreparation`, `ouvrirDepuisLeBouton`, `evenement`, les quatre effets, les places qui nomment un geste de l'envoi, la liste des `api.<nom>`, les imports, et `VoletEnvoi.js` (styles compris). Toute retouche se décide en recopiant la forme ; 4b.19 dit que rien n'a bougé, pas que c'est juste | `a7216d9` ; construction/2c-4b-corrections.md, 2c-4b-banc.md, 2c-4b-relecture-code-controles.md |
| §6.6, `verifier-etats` | `estUnProblemeDeReseau` ne prend JAMAIS un rejet de téléchargement pour une coupure | MESURÉ : il prend la forme anglaise « The request timed out. » pour une coupure. Le contrôle tient la propriété qui compte : à l'étape « telechargement », `classerUnEchec` rend « telechargement » pour les six formes, et n'appelle pas `estUnProblemeDeReseau` à cette étape | `76f98ca` |
| §6.8, `mesure-devis` — les alertes | la première alerte visible sans défiler, sa BOÎTE au-dessus du pied | MESURÉ dans l'écran d'exemple (qui ajoute sa propre navigation) : la boîte d'une alerte longue finit sous le haut du pied (à 320 × 568, états 7 à 12 ; à 393 × 852, l'état 12). La mesure exige la PREMIÈRE ligne visible avant le pied, et note le reste ; le vrai volet n'est pas mesuré | `76f98ca` ; construction/2c-4b-passation-4.md |
| §6.8, §4.5.4 — l'oracle des exemples de « Mes devis » | rien | l'oracle de `mesure-devis` attendait sept exemples d'Opus Dev ; il y en a huit depuis « Exemple : volet d’envoi ». Oublié au commit de l'écran, trouvé par le passage complet, corrigé ; la règle, dite une troisième fois : un exemple ajouté à « Mes devis » change cet oracle dans le même commit | `5da8223` |
| §8.3 — les phrases permises | une liste « au moins » (dont « l’éditeur ne le transmet à personne » et « Opus ne sait pas à qui »), à figer à la construction | MESURÉE sur les vrais textes : 19 phrases, chacune avec sa raison ; ces deux-là n'y sont pas, parce que la règle ne les attrape pas (une phrase permise qui ne sert pas fait rougir le contrôle) | `76f98ca` |
| §8.2 — « Ce que les autres voient de vous » | « … ne sortent de ces espaces que quand vous les envoyez vous-même » | faux à la lettre (« Rouvrir le document » télécharge aussi ; l'administration lit l'espace des pièces). Écrit : « Votre client ne voit le document d’un devis validé et les pièces qu’il cite que quand vous les lui envoyez vous-même, depuis votre téléphone. » | `3af8a92` |
| §8.2 — « Cookies et traceurs » | « … juste avant que votre téléphone ouvre sa feuille de partage » | « avant que… » : la feuille ne s'ouvre qu'au second appui de l'artisan, qui peut attendre (garantie 5) | `3af8a92` |
| §7 — le banc prévu | S1 à S114, leurs deux formes quand le cahier en donne deux, et les NEUTRALISATIONS (le défaut ET la vérification qui le garde, retirés ensemble) | le banc de 2c-4b a joué 180 sabotages à lui (séries B et C, et une série de trois), qui couvrent chaque S du cahier sauf S47 et S75 (retirés par la v3), S31 et S70 (sans objet depuis le retrait de la sonde, joués sous une autre forme) ; sept sabotages doubles n'ont eu qu'une forme ; les neutralisations ne sont jouées ni pour 2c-4a ni pour 2c-4b | construction/2c-4b-banc.md (§5 et §6), 2c-4a-banc.md (« Ce qui n'a PAS été joué ») |
| §6.10 — l'essai sur la vraie base | 13 étapes, dans l'ordre | fait autrement, et dit : l'étape 8 sur un second devis (pour garder le PDF du premier) ; un visiteur reçoit du stockage 200 et une liste vide (le 401 est celui de l'API) ; les phrases du coût vues sur une COPIE « hors essai » du résultat (un bloc d'essai ne les dit pas, voulu) ; le rejet d'un téléchargement FABRIQUÉ depuis le vrai statut, sous la forme du code natif d'Expo (la forme exacte sur l'iPhone n'est pas mesurée). Les téléchargements par `curl` et le certificat de 8 Mo envoyé par le chemin du navigateur ne sont PAS des écarts : la v3 les demandait (étapes 3 et 1) ; le chemin du téléphone (`File.downloadFileAsync`, `envoiTelephone`) n'y est donc pas exercé | 9-essai-vraie-base-2c-4b.md (« Ce qui n'a PAS été fait, ou fait autrement ») |
| §6.11.2 — les questions de l'iPhone | treize questions, et un préalable : si l'attestation décennale a pris fin, répondre « Non » à la décennale sur le devis d'essai, ou ranger d'abord la nouvelle attestation | une version simplifiée des treize posée le 23/12 (réponse, le 24/12 : « Plus tard ») ; puis, le 27/12, DIX questions qui les adaptent — certaines fondues, une seule suppression à la fin pour ne consommer qu'un numéro, et « laisse « Oui » » à la décennale, valable ce jour-là — ce que le préalable conditionnel de la v3 permettait —, pour qu'elle parte avec le devis et soit éprouvée ; dix « oui » | 10-essai-iphone-2c-4b.md (« Dix questions, et non treize ») ; construction/2c-4b-questions-iphone.md |
| §4.11 — le poids | DÉDUIT : « quelques dizaines de Ko au total » sous une marge de 153 514 octets (le paquet du partage seul : +18 654, MESURÉ par la lecture « module ») | MESURÉ par GitHub sur `ac1e2f5` : le `.hbc` iOS publié à 8 201 642 octets, +127 423 depuis `3ed50ac`, 26 091 sous l'alarme de 8 227 733. La règle des 15 000 octets ne mord pas, mais la prochaine étape remesure d'abord | CLAUDE.md, section 2c-4, « Vérifié, et comment » ; `ac1e2f5` |

## Ce que la v3 laissait ouvert, et qui a été tranché comme elle le prévoyait

Pas des écarts : la v3 disait elle-même que la sonde, ou le propriétaire,
déciderait.

| où, dans la v3 | ce qu'elle laissait ouvert | ce qui a été tranché | preuve |
|---|---|---|---|
| T6 | exclure « Annoter » (`MarkupAsPDF`) si la sonde le voit dans la feuille | vu (« Annoter ») ; il entre dans `ACTIVITES_EXCLUES` | 8-essai-iphone-2c-4a.md ; `2a5ba23` |
| T10, §4.1.2 | « la sonde mesure un nom accentué, et la décision se prend sur sa réponse » | noms en ASCII strict : `estUnNomDeFichierPrepare` refuse tout caractère hors de l'ASCII imprimable (« Attestation decennale ») | 8-essai-iphone-2c-4a.md ; `2a5ba23` |
| §3.1, Q5 | retirer le message si une application perd un fichier quand il l'accompagne | Messages et WhatsApp gardent les fichiers avec un objet et un message : le message reste | 8-essai-iphone-2c-4a.md (question 6) |
| T13 | revoir la règle si un effacement fait partir un message sans pièce | elle tient pour Mail et Messages, avec de petits fichiers (une photo de plusieurs Mo et WhatsApp ne sont pas mesurés) | 8-essai-iphone-2c-4a.md (l'essai C rejoué) ; `10c386d` |
| T20, T21 | la forme exacte des erreurs d'un téléchargement ; ce que fait l'arrière-plan | la forme d'une coupure en mode avion, mesurée (un refus HTTP reste LU) ; en arrière-plan, le téléchargement s'arrête et ne reprend pas, ce qui confirme `refusArrierePlan`, déjà écrit par T21. Le délai par fichier de T21 reste à remesurer sur l'iPhone | 8-essai-iphone-2c-4a.md (questions 10 et 13) |
| §8.2 | les deux phrases des CGU, « toujours à approuver » | approuvées le 22/12, écrites mot pour mot | 7-questions.md ; `d3a64ff`, `3af8a92` |
| §8.4 | `VERSION = '2026-12-JJ'` | `'2026-12-22'`, avec son bloc d'historique | `3af8a92` |
| §3.1, E23 | la sonde retirée au plus tard avec 2c-4b | retirée le 22/12, avec 4a.10 et sa marque dans `lire-exports` ; 4a.11 refuse son retour ; la purge et l'effacement des fichiers préparés restent | `e412827` |

## Où trouver quoi

Le dossier `docs/travail-2c-4/` :

| fichier | ce qu'il contient | ce qu'il vaut |
|---|---|---|
| `LISEZ-MOI.md` | le guide du dossier (22/12, complété jusqu'au 27/12) | guide ; ses premières lignes (« sera fondu … puis retiré », la v2 « LE cahier ») datent du 22/12, et des notes plus bas les corrigent |
| `1-lecture-module.md` | la lecture « module » : `react-native-share` et `expo-file-system`, les fichiers sur le téléphone, avec ses mesures | source des cahiers |
| `2-lecture-code.md` | la lecture du code existant, des pièces à donner et des contrôles | source des cahiers |
| `3-lecture-droit.md` | la lecture « droit et textes » (articles lus dans la conversion git de LEGI, jamais sur Légifrance) | source des cahiers |
| `4-cahier-v1.md` | le cahier v1 (22/12) | remplacé par la v2, puis par la v3 |
| `5-critique-technique.md`, `5-critique-droit.md`, `5-critique-ecran.md`, `5-critique-controles.md` | les quatre critiques adverses de la v1 (85 constats, tous retenus dans la v2) | sources de la v2 |
| `6-cahier-v2.md` | le cahier v2 (22/12), qui construisait les sept réponses recommandées | remplacé par la v3 ; la sonde (2c-4a) a été construite sur lui, ce qui ne fait pas un écart : la v3 reprend ces parties mot pour mot (en-tête) |
| `6-cahier-v3.md` | **le cahier qui a servi** (22/12, Q3 = B et Q4 = B) ; il se lit seul | fait foi pour le plan, avec le tableau des écarts ci-dessus ; CLAUDE.md et le code l'emportent |
| `7-questions.md` | les sept questions, les réponses du propriétaire (22/12), et les deux phrases des CGU qu'il a approuvées | fait foi pour ses décisions, mot pour mot |
| `8-essai-iphone-2c-4a.md` | l'essai de la sonde sur l'iPhone (22/12) : ses réponses et ce qu'elles établissent | compte rendu ; fait foi pour ce que l'iPhone a mesuré |
| `9-essai-vraie-base-2c-4b.md` | l'essai de 2c-4b sur la vraie base (23/12) et son contrôle indépendant (« fidèle, avec réserves ») | compte rendu |
| `10-essai-iphone-2c-4b.md` | l'essai de 2c-4b sur l'iPhone (27/12, dix « oui »), écrit par un autre agent en même temps que ce fichier | compte rendu |

Le sous-dossier `docs/travail-2c-4/construction/` (recopié tel quel le
24/12, `a58967a`) :

| fichier | ce qu'il contient | ce qu'il vaut |
|---|---|---|
| `LISEZ-MOI.md` | le guide du sous-dossier | guide |
| `2c-4a-passation-1.md` | 2c-4a, étapes 1 à 3 (`b1f8bd0`, `5a03664`, `e229c8f`) : les formes à connaître, les pièges | compte rendu de construction |
| `2c-4a-passation-2.md` | 2c-4a, étapes 4 à 6 (`7add9b5`, `f2f3849`), et les douze questions de la sonde | compte rendu ; ses questions sont remplacées par celles de la passation 3 |
| `2c-4a-passation-3.md` | après les corrections (`dd75eb3`) : les questions mises à jour, dont la treizième | compte rendu |
| `2c-4a-banc.md` | le banc de 2c-4a, rapport complet (103 sabotages) | compte rendu du banc |
| `2c-4a-banc-entete.md`, `2c-4a-banc-tableau.md` | ses deux morceaux : l'en-tête (une version un peu antérieure du bilan) et le tableau, une ligne par sabotage | doublons partiels de `2c-4a-banc.md` |
| `2c-4a-relecture.md` | la relecture unique de 2c-4a (CODE-1, TEL-1, MES-1 et les mineurs) | compte rendu |
| `2c-4a-corrections.md` | ce que `dd75eb3` a corrigé, et l'épreuve des corrections | compte rendu |
| `2c-4b-passation-1.md` à `2c-4b-passation-4.md` | 2c-4b, commits 1 et 2, 3 et 4, 5 et 6 avec le retrait de la sonde, 7 et 8 : ce qui est construit, et les écarts au cahier, chacun dit | comptes rendus de construction |
| `2c-4b-banc.md` | le banc de 180 sabotages de 2c-4b, ses constats et leurs fermetures éprouvées | compte rendu du banc |
| `2c-4b-banc-tableau.md` | son tableau complet, une ligne par sabotage | doublon de la partie 8 de `2c-4b-banc.md` |
| `2c-4b-relecture-code-controles.md`, `2c-4b-relecture-droit-ecran.md` | la relecture unique de 2c-4b, sous ses angles | comptes rendus |
| `2c-4b-corrections.md` | 4b.19 (`a7216d9`) et son épreuve | compte rendu |
| `2c-4b-questions-iphone.md` | les treize questions de l'iPhone, telles qu'écrites le 22/12, avec ce qu'il fallait dire avant | remplacées par les dix du 27/12 (`10-essai-iphone-2c-4b.md`) ; une note en tête le dit |

Les chemins `/tmp/claude-0/…` que citent ces fichiers sont ceux du dossier de
travail de la session : les scripts, les journaux bruts et les clones des
bancs n'ont pas été recopiés, et ont pu disparaître avec la machine.

## Ce qui reste

La liste est dans `docs/A-FAIRE.md`, « Après l'étape 2c-4a — ce qui reste
(22/12/2026) » et « Après l'étape 2c-4b — ce qui reste (23/12/2026) » ; elle
n'est pas recopiée ici. Le récit de l'étape est dans `docs/PLAN-DEVIS.md`,
10.35, et dans la section 2c-4 de CLAUDE.md.

La suite : **2c-5**, ranger les devis remis, et la version 2 ; puis, dans un
lot à part, la signature du client dans Opus. Avant le premier VRAI devis :
l'écran qui fait ré-accepter les conditions d'utilisation (la `VERSION` a
encore changé), et la réponse d'un juriste à J-V1.
