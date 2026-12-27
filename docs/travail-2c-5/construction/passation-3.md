# 2c-5a — passation du constructeur 3 (l'écran)

Écrite le 27/12/2026 par le constructeur 3 sur 4 de 2c-5a, pour le suivant.
Le cahier qui fait foi : `docs/travail-2c-5/6-cahier-v2.md` (§3.6 point 4,
§5.2 à §5.5 sans « Faire une nouvelle version », §5.7, §5.9) ; les réponses
du propriétaire : `docs/travail-2c-5/8-reponses.md`. La base :
`passation-1.md` ; le téléphone et son jumeau : `passation-2.md`.

**La migration n'est PAS appliquée. Aucune écriture sur la vraie base.** Les
titres des commits commencent par « NE PAS FAIRE git pull AVANT LA MIGRATION
2c-5a — ». Cet écran appelle `rangement_du_devis` et les trois écritures de
la réponse, et lit `rangement` et `totaux` dans la liste : sur la vraie base
d'aujourd'hui, la fiche ne lirait pas sa réponse (`rangementDuDevis` rend
`baseEnRetard`, la fiche dit « La réponse notée de ce devis n’a pas pu être
lue. ») et « Mes devis » perdrait ses cases.

## Ce qui est fait

Commit `052b9d8` (l'écran ; son message liste aussi les contrôles changés
EN LE DISANT), puis le commit de cette note.

### « Mes devis » — `src/screens/DevisScreen.js`

- La GRILLE : deux rangées de trois cases (`RANGEES_DE_LA_GRILLE`, tirée de
  `ZONES`), chacune un bouton d'onglet de 44 points (`height: TOUCHE`), de
  même largeur, `accessibilityRole="tab"`, `accessibilityState.selected` et
  `aria-selected` ; le nom et le nombre par `nomDeLaCase(z, totaux)`.
- Une carte va dans la case que la BASE a rendue (`caseDeLaCarte`) ; aucun
  tri ; une carte qu'on ne sait pas classer est montrée sous une phrase
  (`phraseDesNonClasses`), jamais rangée dans une case devinée.
- La BANDE (T38) : les cartes « à ranger » au-dessus de la grille, sous
  `titreDeLaBande` ; hors iOS, `bandeSurIphone`.
- Une case VIDE : `phraseDeLaCase` sous la grille ; une case COUPÉE : la
  même fonction, en pied (T17). `piedTronque` n'est plus affiché (la clé
  reste dans `TEXTES_DE_LA_VALIDATION`, d'autres contrôles la lisent).
- Aucune grille ni bande quand la base ne compte AUCUN devis (ECRAN-22) :
  jugé sur `totaux`, pas sur les cartes.
- La mention de la carte d'un devis validé (`mentionDeLaCarte`), 170 points
  au plus, et dans `libelleCarteDevisValide(…, mention)` (ECRAN-9/10).
- Les exemples d'Opus Dev en PIED (ECRAN-16). **« Ma base de postes » aussi
  (écart, plus bas).**
- Le devis qu'on vient de quitter (`cible`) : la liste défile jusqu'à lui
  (`scrollToIndex`, `onScrollToIndexFailed`) ; s'il est parmi les cartes
  coupées, la phrase `cibleCachee`.

### La case choisie, et le retour — `src/OpusApp.js`

- `zoneMesDevis` (T35) : au premier chargement `zoneParDefaut(totaux)` ;
  `poserLaCaseDuRetour()` en tête de `revenirDuDevis` : depuis la saisie,
  « Brouillons » ; depuis la fiche, `caseDuRetour(rangement relu)` (jamais
  une écriture pas encore relue, jamais la bande). Les nombres montrés :
  `totauxAffiches(devisTotauxLus, devisComptesLus, devis)`.
- `reponseFiche` : le rangement de la fiche ouverte (posé depuis la carte,
  puis relu par `lireLeRangementDeLaFiche`, avec un compteur de génération
  qui jette une réponse arrivée trop tard) ; `documentRange` le relit aussi
  (N13 bis).
- `ecrireLaReponse(devisId, saisie)` : la SEULE écriture (T20) ; rien sans
  un rangement lu pour CE devis ; `VERROU_DES_DEVIS` pris avant la base,
  rendu dans un `finally` ; `noterLaReponse` / `changerLaReponse` /
  `retirerLaReponse` ; la ligne écrite rendue à la fiche ; puis « Mes
  devis » et le rangement relus.
- `rangerDansMesDevis` (`devis.js`, T40) ne range plus que les brouillons.

### La fiche — `src/screens/FicheDevisValide.js`, `src/components/ReponseDuDevis.js`

- UN import, `ReponseDuDevis` (cinq composants) ; aucun effet, aucun
  `api.<nom>` nouveau ; deux props : `reponseDuClient` (seulement pour CE
  devis : B.4 ter) et `onEcrireLaReponse`.
- La ligne de VALIDITÉ à la place de la date (`LigneDeValidite`, repli sur
  la date d'avant) ; la ligne de la RÉPONSE sous le total.
- « Noter la réponse de votre client » / « Changer la réponse notée »
  (bordé) après Envoyer et Rouvrir, avant Supprimer ; absent quand
  `jamaisRange` (`!(lu.bloc && lu.bloc.document_chemin)`).
- `PhraseDeLaSuppression` juste sous le corps de 2c-3b-4a (Q4 = A).
- Le mode plein écran (`ModeDeLaReponse`) remplace le contenu de la fiche,
  APRÈS le volet de l'envoi ; il ne s'ouvre pas pendant un autre geste
  (`verrou.current || occupee`). Rien de pré-choisi ; le calendrier en
  ligne borné par `bornesDuCalendrier` ; « Hier » par `hierPermis` ; les
  trois confirmations (changement d'un accord, accord tardif, retrait —
  qui nomme la case réelle, ECRAN-4) ; `manqueDeLaReponse` avant toute
  écriture.
- `Calendrier` : la prop `maximum` (ECRAN-8).

### « Mon profil » — `src/screens/ProfilOwnScreen.js`

- « Mes devis » tout court (ECRAN-27) ; `mesure-devis` et `mesure-apercu`
  choisissent la case « Brouillons » après l'ouverture.

## Les textes

Onze clés de plus dans `TEXTES_DE_LA_REPONSE`, recopiées mot pour mot dans
`verifier-devis` (2c-5a.a) :

- nommés par le cahier sans être écrits dans §5.6 : `enregistrer`
  (« Enregistrer »), `enregistrement` (« Enregistrement… »),
  `retirerLaReponse` (« Retirer la réponse notée »), `annuler` (« Annuler ») ;
- **ÉCRITS PAR LE CONSTRUCTEUR 3, à montrer au propriétaire** :
  `confirmerTardif` (« Le noter accepté »), `confirmerChangement` (« Le
  noter autrement »), `confirmerRetrait` (« Retirer la réponse »), `nonLue`
  (« La réponse notée de ce devis n’a pas pu être lue. »), `cibleCachee`
  (« Le devis que vous venez de quitter est dans cette case, parmi ceux qui
  ne sont pas affichés. »), `nonClasse` / `nonClasses` (« 1 devis n’a pas pu
  être classé dans une case : le voici. » / « % devis n’ont pas pu être
  classés dans une case : les voici. »).

## Écarts au cahier

1. **« Ma base de postes » descend au pied de « Mes devis »** : §5.2 veut
   l'en-tête réduit au titre, « Nouveau devis », puis la grille ; laissée
   en tête, la porte poussait, à 320 × 568, la seconde rangée de cases sous
   la barre d'onglets (MESURÉ). La porte de « Mon profil » reste.
   `verifier-postes` tient toujours la porte (une seule, sous `onMaBase`).
2. **La ligne de validité REMPLACE la ligne de la date** de la fiche (le
   cahier : « sous le numéro … la ligne de validité ») ; sans rangement lu,
   la date d'avant revient (`dateDeRepli`).
3. **Avec plusieurs documents à ranger**, la bande (des CARTES, T38) pousse
   la grille sous la barre d'onglets à 320 × 568. Voulu par le cahier ;
   `mesure-devis` le DIT (une ligne « la grille sous la bande ») au lieu de
   le refuser. À trancher en relecture : une bande repliée au-delà d'une
   carte ?

## Les contrôles

- `verifier-devis` : 2c-5a.i (les fonctions de l'écran FAITES TOURNER),
  .j (la grille, la case dans OpusApp, aucun tri), .k (le mode : rien de
  pré-choisi, calendrier borné, aucune feuille, aucun `api`), .l (la
  fiche), .m (l'écriture sous verrou) ; et les recopies EN LE DISANT :
  4b.19 (imports), D.7 (ordre), B.4 ter, D.4 bis (r1, r3, r6, r7), section
  29 (le pied par case), ÉCRAN-14, 2c-5a.a, FICHIERS_DU_MODULE.
- `verifier-etats` N13 bis.
- `mesure-devis` : la section 2c-5a (AVANT celle du vert, que la
  vérification s. veut la dernière avant M2) ; les sections 2c-3b-4a,
  2c-3b-4b et 2c-4b passent par les cases ; `ouvrirLaFicheDepuisMesDevis`
  cherche la case d'un devis validé.
- `mesure-apercu` : II.2 et la section des exemples touchent « Brouillons ».

### Le banc (clone `/dev/shm`, effacé)

28 sabotages : 27 refusés par la vérification visée ; **S11** (ranger un
devis VALIDÉ reclasse aussi les brouillons) reste vert — mutation
équivalente : les brouillons de la liste lue sont déjà dans l'ordre de la
base ; **S11 bis** (tout retrier, l'ancienne règle) est refusé par D.4 bis.
Les autres : `caseDuRetour`, `caseDeLaCarte`, `totauxAffiches`, un tri
glissé dans la grille, le mode qui pré-choisit, le calendrier sans
`maximum` (mode et composant), la phrase de suppression déplacée, le mode
avant le volet, le bouton sans `jamaisRange`, la mention retirée de
l'étiquette, le pied tronqué revenu, `documentRange` sans relecture,
`onEcrireLaReponse` non passé, la case figée dans l'écran, `ouvrirLaReponse`
sans verrou, « Hier » toujours ouvert, l'écriture sans `manque`, un texte
changé, le bouton avant Envoyer, la réponse d'un autre devis passée à la
fiche, et cinq sur `ecrireLaReponse` (sans verrou, verrou non rendu, sans
rangement lu, une quatrième écriture, la ligne non rendue).

## Ce qui est VÉRIFIÉ

- `npm run verifier` : 60 sur 60, code 0 ; aucune alerte no-undef, le
  cliquet tient.
- Au navigateur, en DÉMONSTRATION (sans `.env`), Chromium de
  `/opt/pw-browsers` : la section 2c-5a de `mesure-devis` (les six cases à
  320 × 568 et 393 × 852, la bande, la case vide, la mention, la fiche, le
  mode sans rien de pré-choisi, « Enregistrer » sans choix, le calendrier
  borné, « accepté aujourd’hui, par écrit », la suppression qui prévient du
  contrat, le RETOUR dans « Acceptés (1) », les deux confirmations du
  retrait) ; puis les sections du vert et de M2 derrière elle ; puis
  2c-3b-4a, 2c-3b-4b, 2c-4b et 2c-5a ensemble : **100 justes, 0 en échec**.
  Dans ce dernier passage, les sections de 2c-3b-4b ont validé un devis de
  plus : la bande porte deux cartes, et à 320 × 568 le haut de la grille
  tombe à 558 points, sous la barre d'onglets (à 499) — l'écart 3.

## Ce qui n'est PAS vérifié

- **rien sur l'iPhone** : le bouton « Envoyer à votre client » n'existe
  qu'en iOS, donc l'ordre complet Envoyer → Rouvrir → Noter et la hauteur
  de la fiche à 320 × 568 (ECRAN-7) ne sont LUS que dans le code ;
  VoiceOver (les onglets, `selected`, les annonces du mode) ; le défilement
  vers la carte (`scrollToIndex`) sous la virtualisation d'iOS ;
- **le passage COMPLET de `mesure-devis`** (seules les sections listées) et
  `mesure-apercu` (seulement relu) ;
- **rien sur la vraie base** (la migration n'est pas appliquée) ;
- **les neutralisations** des vérifications nouvelles.

## Ce qui reste pour le constructeur 4

- `legal.js` (la phrase des CGU approuvée, « Ce que nous collectons », la
  `VERSION`) ;
- les graines de la démonstration (§5.8 : les trois réponses, la validité
  finie, une case coupée…) — l'écran les affichera tel quel ; quand une
  graine change, l'oracle des exemples et les attentes des sections
  2c-3b-4a et 2c-5a de `mesure-devis` (une seule carte « En attente », les
  cases à 0) changent dans le même commit ;
- le passage complet de `mesure-devis` après les graines ;
- la question de la bande à plusieurs cartes à 320 × 568 (écart 3).

## Le poids

Le `.hbc` iOS publié (`npx expo export --platform ios --clear`, `TMPDIR`
sous `/dev/shm`, sortie hors du dépôt) : **8 262 489 octets**, 65 244 sous
l'alarme de 8 327 733 ; +27 602 depuis le constructeur 2 (le cahier
attendait 28 000 à 45 000 pour l'écran de 2c-5a). Un « Exported », aucune
« Import stack ». `ReponseDuDevis.js` entre dans le paquet publié ; le
jumeau, non (`__DEV__`).
