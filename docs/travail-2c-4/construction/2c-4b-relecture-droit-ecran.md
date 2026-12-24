# Relecture unique de 2c-4b — angles DROIT et TEXTES, ÉCRAN et PARCOURS

Relu sur `5da8223` (le diff `d3a64ff..HEAD`), en lecture seule : **le dépôt n'a
pas été modifié** (`git status` vide à la fin, aucun `.env`). Le serveur Expo
que j'ai lancé pour mesurer (groupe 8594, port 8231) est arrêté.

## Verdict

**Aucun constat grave. Aucun moyen.** Sept constats mineurs, chacun avec sa
preuve et sa contradiction (plus bas). Les deux phrases approuvées par le
propriétaire sont dans `legal.js` **mot pour mot**, et les avertissements de
Q3 = B et de Q4 = B disent la vérité sans dire plus que la loi, à une nuance
près (DROIT-1).

## Ce qui a été vérifié, et comment

| | méthode | résultat |
|---|---|---|
| les textes du volet contre le cahier v3 §4.5.3 | script (`cmp-textes.mjs`) qui compare `TEXTES_DE_L_ENVOI` au cahier, clé par clé | identiques ; seules `neuf` (par référence à `AVIS_DU_DEVIS.avis_chantier_neuf`, T25) et `gesteEnCours` (repris de la validation) diffèrent, comme décidé ; les ajouts (`avancementSansTaille`, les noms des pièces, l'objet et le message) correspondent au §4.5.5 |
| les deux phrases approuvées (« Bloquer quelqu’un », « Vos devis ») | script (`cgu.mjs`), égalité stricte sur la chaîne | présentes mot pour mot, aucune espace insécable glissée, à leur place (après « … le lit toujours. » ; à la fin de « Vos devis ») |
| les phrases du §8.2 dans `legal.js` | script (`p82.mjs`) | toutes présentes, sauf les deux écarts déclarés par la construction (« Ce que les autres voient de vous » récrite ; « juste avant » → « avant » dans « Cookies ») et la branche du contrat de sous-traitance (présente dans la source, non rendue tant que `contratSousTraitance` est faux) |
| `VERSION = '2026-12-22'` | date du commit `3af8a92` | 22/12 à 23 h 11, heure de Paris : juste |
| les 30 états de l'exemple du volet | `dump-volet.mjs` : `contenuDuVolet` et `messageDAccompagnement` sur chaque état | textes, pied, annonces, objet et message conformes ; le message ne nomme jamais une pièce manquante (Q3 = B) ; la ligne d'essai en tête du message d'un devis d'essai |
| la vérité des phrases contre le code | lecture | « n’en garde aucune trace » : aucune écriture en base, `activite` jamais rangée ni journalisée (grep) ; l'effacement de « Cookies et traceurs » est celui de T13 (démontage, préparation suivante, purge au démarrage et à la connexion, déconnexion ; jamais à la résolution de la feuille ; « ‹ Devis » depuis `pret` ou `fini` n'efface rien) ; Q4 = B : `OUTILS_DE_L_ENVOI` ne lit jamais « Mon entreprise » |
| les sources de droit | `mentions-sources.json` (L. 224-114, L. 224-115, L. 243-2) et `3-lecture-droit.md` (L. 242-51 II) | « sans eux, le contrat peut être nul » (`coutLabelManquant`) est porté par L. 242-51 II, et la phrase est bornée à « un client qui commande à titre privé » ; « quel que soit le client » (`coutDecennaleManquante`) est juste pour L. 243-2, voir DROIT-1 |
| au navigateur, en démonstration | Playwright (`nav.mjs`), 320 × 568 et 393 × 852 | la fiche « à ranger » (DEV-2026-0002) et « rangée » (DEV-2026-0001) : les textes dans l'ordre, aucun bouton d'envoi au navigateur, aucun défilement horizontal, 0 erreur de page ni de console. L'exemple du volet : à 320 × 568, le pied (« Ouvrir la feuille de partage quand même » sur une ligne, 44 points ; « Annuler » 44 points) reste fixe, le contenu défile au-dessus ; l'alerte longue de la décennale finie passe sous le pied et se lit en faisant défiler (l'écran d'exemple ajoute une bande de navigation de 95 points que le vrai volet n'a pas) |

## Les parcours, joués contre le code

| parcours | ce que fait le code | jugement |
|---|---|---|
| document rangé | `contenuDuVolet` → « Envoyer à votre client » et « Rouvrir » | juste |
| à ranger | « Pour l’envoyer à votre client, rangez-le d’abord. » + « Ranger le document » | juste |
| pièce introuvable (Q3 = B) | `pret` avec alerte nommée en tête, raison, coût, suite, bouton « … quand même » ; le message ne la nomme pas | juste ; voir DROIT-1 pour la phrase du coût |
| attestation expirée (Q4 = B) | l'ancienne part, alerte `avisDecennaleFinie`, annoncée et vibration « avertissement » | juste ; voir ECRAN-4 pour deux attestations |
| réseau coupé | `classerUnEchec` → `refusReseau` / `refusTelechargement`, « Réessayer » | juste, en français |
| arrière-plan | pendant `preparation` seulement → `refusArrierePlan` ; pendant `feuille`, rien (l'application qui reçoit lit encore les fichiers) | juste |
| annulation de la feuille | `issueDuPartage` : `false` → « Partage annulé. », bouton « Rouvrir la feuille de partage » | juste ; ce que rend Mail pour « Enregistrer le brouillon » n'est pas mesuré |
| second appui | `verrou.current` + la machine (`envoyer` hors `repos` → `garder`) + `VERROU_DES_DEVIS` | aucun double envoi |
| retour | pendant la préparation : `abandonner` et le verrou rendu ; depuis `pret`/`fini`/`refus` : rien d'effacé, le dossier gardé dans l'état jusqu'au démontage | juste (T13) |
| déconnexion | issue `interrompu`, muette ; la fiche se démonte et efface | juste |
| navigateur | « Le document de ce devis s’ouvre sur iPhone. » + « Pour l’envoyer à votre client, ouvrez ce devis dans Opus sur votre iPhone. » ; aucun bouton | mesuré |
| Android | la même branche (`!surIphone`) | lu |
| démonstration | navigateur : la branche navigateur (mesuré) ; iPhone : « En démonstration, l’envoi d’un devis n’est pas possible. » | lu |
| VoiceOver | voir ECRAN-5 | lu |
| 320 points | mesuré, ci-dessus | tient |

## Les constats

### DROIT-1 (mineur) — « La loi demande » aussi quand Opus ne compte la décennale que par prudence

**Constat.** `coutDecennaleManquante` dit « La loi demande de joindre
l’attestation d’assurance décennale au devis, quel que soit le client. » dès
que la décennale citée par la page manque. Or la page cite la décennale quand
`engage_decennale !== false` (`piecesDeLaComposition`), c'est-à-dire AUSSI
quand l'artisan n'a pas répondu à « Ces travaux peuvent-ils engager votre
garantie décennale ? » (le vide vaut « Oui », par prudence). L. 243-2 al. 2 ne
vise que les personnes soumises à L. 241-1, pour des travaux qui engagent
cette garantie. Opus distingue ailleurs ces deux natures (le rang 11 : 
`devis_attestation` « La loi » quand « Oui », `devis_decennale` « Par
prudence » quand vide) ; le volet ne la distingue pas.

**Preuve.** `src/lib/envoi-devis.js`, `coutDecennaleManquante` ;
`src/lib/document-devis.js`, `piecesDeLaComposition` (décennale si
`engage_decennale !== false`) ; `mentions-sources.json`, `assur_L243_2` (« Les
personnes soumises aux obligations prévues par les articles L. 241-1 à
L. 242-1 … attestations d’assurance, jointes aux devis »).

**Contradiction.** Le texte est celui du cahier v3, et le vide vaut « Oui » par
le choix de l'artisan (la pastille « Oui (par défaut) ») ; après une
validation, une décennale citée a un fichier (OP032), donc l'alerte est rare.
Elle tient quand même : sur l'écran, c'est une phrase de droit qui dit plus
que la loi dans un des deux cas où elle s'affiche.

**Correction.** Quand `engage_decennale` est vide : « Par prudence, Opus
demande de joindre l’attestation… » ; garder « La loi demande… » quand c'est
« Oui ». Ou faire porter au bloc figé la réponse, et choisir la phrase par
elle.

### DROIT-2 (mineur) — des promesses d'envoi sans condition, fausses pour un devis d'essai hors d'Opus Dev

**Constat.** `listeVide` (« Sur iPhone, la fiche d’un devis validé, une fois
son document rangé, vous permet de l’envoyer à votre client… »),
`ficheARanger` (« Pour l’envoyer à votre client, rangez-le d’abord. ») et les
quatre `phraseDesPiecesAJoindre` (« sur iPhone, la fiche du devis validé les
préparera avec lui pour l’envoi ») promettent l'envoi sans condition. Or,
tant que `STATUT` vaut `'essai'`, tout devis validé est un devis d'essai, et
hors d'Opus Dev la fiche dit `essaiAilleurs` (« … son envoi n’est possible que
dans Opus Dev »). Une « preview » construite pendant l'essai porterait les
deux textes contradictoires.

**Preuve.** `git diff d3a64ff..HEAD -- src/lib/devis.js src/lib/etapes-apercu.js`
(les quatre phrases ajoutées) ; `src/lib/envoi-devis.js:1465`,
`if (essai && o.essaiPermis !== true) return refus('essaiAilleurs')`, et la
branche `fiche.essai && !__DEV__` de `FicheDevisValide.js`.

**Contradiction.** Aucune preview n'existe, et Q1 = A a voulu cet effet. Le
défaut ne se voit donc pas aujourd'hui. Il tient comme dette : les phrases
sont dans le paquet publié.

**Correction.** Avant une preview pendant l'essai : conditionner ces phrases
(ou ajouter « pendant l’essai d’Opus, seulement dans Opus Dev »), ou en
faire une ligne de `docs/A-FAIRE.md`.

### ECRAN-1 (mineur) — « Revenez à « Mes devis » », et le seul bouton ramène à la fiche d'un devis qui n'existe plus

**Constat.** `refusDevisDisparu` dit « Ce devis n’existe plus, ou n’est plus à
vous : rien n’est parti. Revenez à « Mes devis ». » Le pied ne propose que
« Revenir au devis », qui ramène à la fiche, et la fiche ne se relit pas
(aucun `relireLaFiche`) : elle montre toujours le devis validé et son
« Envoyer à votre client », qui refusera de nouveau.

**Preuve.** `src/lib/envoi-devis.js:1452` et `:1455`,
`return refus('refusDevisDisparu')` sans `{ relireLaFiche: true }` (seul
`documentAbsentEnvoi` l'a, `:1568`, `:1581`) ; l'état 22 de l'exemple : pied
« Revenir au devis » seulement.

**Contradiction.** C'est rare (un devis supprimé depuis un autre appareil,
OP027), rien n'est perdu ni parti, et la phrase dit où aller. Le décalage
entre la phrase et le bouton tient, et la fiche reste fausse jusqu'à ce qu'on
la quitte.

**Correction.** Ajouter `{ relireLaFiche: true }` aux deux
`refus('refusDevisDisparu')` (la fiche relue dira le refus OP027), ou un
bouton « Revenir à « Mes devis » ».

### ECRAN-2 (mineur) — un échec d'AFFICHAGE se dit comme un échec de téléchargement, avec « réessayez » sans bouton

**Constat.** Quand l'afficheur échoue (`onEchec`), `echecDeLAffichage` dit
`TX.telechargementImpossible` (« Le document n’a pas pu être téléchargé :
vérifiez votre réseau, puis réessayez. »), sans le second argument : aucun
bouton « Réessayer » ne vient (T27 : « Réessayez » ⇔ « Réessayer »). Or le
fichier est LOCAL et vérifié (taille et MD5) avant d'être montré : ce n'est ni
un téléchargement ni le réseau.

**Preuve.** `src/screens/FicheDevisValide.js:418-421` ;
`direEchecDocument(phrase, depuisRouvrir = false)`, `:352-358` ; les autres
appels de « Rouvrir » passent `true` (`:379`, `:387`, `:390`, `:404`).

**Contradiction.** La phrase date de 2c-3b-4b (déjà sur un fichier local), et
« Rouvrir le document » reste sous la main. Mais 2c-4b a posé la règle T27 et
le mécanisme `depuisRouvrir` sans y faire passer ce chemin.

**Correction.** Une phrase à lui (« Le document n’a pas pu s’afficher :
réessayez. ») et `direEchecDocument(…, true)`.

### ECRAN-3 (mineur) — deux images arrivent comme deux photos sans nom ; un avis nomme un fichier que personne ne voit

**Constat.** La sonde l'a mesuré : une image jointe arrive comme une PHOTO,
sans son nom. Quand un devis porte deux justificatifs en image (exemple 3 :
un JPEG et un HEIC), le client reçoit deux photos que le message nomme sans
qu'il puisse savoir laquelle est laquelle. La passation 2 dit « Le volet le
dit dans ses avis (`avisDesFichiers`, `images`) » : aucun avis ne le dit
(seul le commentaire de tête de `envoi-devis.js`, l. 42). Et
`avisFormatImage` nomme le fichier technique (« « Devis DEV-2026-0742 -
Justificatif label sous-traitant 1.heic » est une image HEIC… »), que la
liste du volet ne montre pas, que le client ne verra pas, et qui dit
« sous-traitant 1 » au lieu du nom ; `avisImage` dit « une attestation
réduite » alors que ces images sont des justificatifs de label.

**Preuve.** `dump-volet.mjs`, états 3 et 4 (les deux lignes d'image, les deux
avis) ; `grep` dans `envoi-devis.js` : rien d'autre que la l. 42 ne parle de
nom perdu ; `passation-2.md`, l. 25-28 ; `8-essai-iphone-2c-4a.md`.

**Contradiction.** iOS ne permet pas de garder le nom ; c'est rare (deux
images dans un même devis). Tient comme manque d'information, et la
passation dit plus que le code.

**Correction.** Un avis quand au moins deux pièces sont des images : « Les
images arrivent comme des photos, sans leur nom : dites dans le message
laquelle est laquelle. » ; nommer la pièce dans `avisFormatImage` par son nom
de pièce (comme la liste), et dire « un justificatif réduit » ou « une pièce
réduite ».

### ECRAN-4 (mineur) — deux attestations décennales : deux lignes identiques, et l'alerte ne dit pas laquelle a pris fin

**Constat.** Quand la page cite deux attestations (T9), la liste du volet
porte deux lignes qui ne se distinguent que par leur poids, et
`avisDecennalesEnPartieFinies` dit « au moins une a pris fin » sans dire
laquelle. L'artisan ne peut pas savoir laquelle retirer du message.

**Preuve.** `dump-volet.mjs`, état 11 : « L’attestation d’assurance décennale
de l’entreprise (PDF, 389 ko) » et « … (PDF, 403 ko) », et l'alerte
`avisDecennalesEnPartieFinies`.

**Contradiction.** Q4 = B veut que les deux partent, et l'alerte le dit ; le
cas est rare. Tient comme confort de lecture.

**Correction.** « (PDF, 389 ko, valable jusqu’au 30/09/2026) » dans la ligne
d'une décennale.

### ECRAN-5 (mineur) — VoiceOver : le titre du volet n'est pas un titre, la roue n'a pas de nom

**Constat.** Le titre (« Envoyer ce devis à votre client ? ») n'a pas
`accessibilityRole="header"`, alors que le projet le pose 43 fois (dont
`ApercuDevis.js`, le voisin du volet) ; la roue (`ActivityIndicator`) porte
`busy` sans nom (le projet n'en nomme aucune : 0 sur 37).

**Preuve.** `src/components/VoletEnvoi.js:82` et le rendu du titre par
`STYLE_DU_GENRE` ; `grep -rn 'accessibilityRole="header"' src | wc -l` → 43.

**Contradiction.** L'annonce de chaque étape (`retour.annoncer`) dit déjà où
l'on en est ; rien n'est faux. Tient comme écart à la convention.

**Correction.** `accessibilityRole="header"` sur le titre.

## Ce qui n'a PAS été vérifié

- rien sur l'iPhone : la feuille, VoiceOver réel, le texte agrandi, la sortie
  d'« Annoter » de la feuille, les grandes pièces et WhatsApp pour T13 ;
- ce que rend `react-native-share` quand Mail « Enregistre le brouillon » :
  « Partage annulé. » ou « Le partage s’est fait. » (pas mesuré) ;
- le vrai volet à 320 points : mesuré seulement par l'écran d'exemple (une
  bande de 95 points de plus) ;
- `npm run verifier` n'a pas été relancé (la construction l'a rendu vert,
  60 sur 60, sur `5da8223`) ;
- la lecture qu'un juriste ferait de `coutLabelManquant`, de
  `avisDecennaleFinie` (« en principe … qui s’ouvrent jusqu’à cette date ») et
  de `labelAvantSignature`.

## Outils (hors du dépôt)

`/tmp/claude-0/s/356276643999/scratchpad/2c-4/relecture-de/` : `cmp-textes.mjs`,
`cgu.mjs`, `p82.mjs`, `dump-volet.mjs`, `nav.mjs`, les captures dans
`captures/`.
