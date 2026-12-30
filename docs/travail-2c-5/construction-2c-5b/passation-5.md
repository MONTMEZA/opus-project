# 2c-5b — passation 5 (étape 5 : L'ÉCRAN de « Faire une nouvelle version »)

Constructeur 5 sur 7, dans la nuit du 29 au 30/12/2026. Commits : `49276d3`
(le travail gardé en patch, retiré depuis), un avis npm réglé à part, puis
l'écran avec ses contrôles, sa mesure et cette passation. `schema.sql` et `src/lib/api.js`
n'ont pas bougé : la base et le réseau restent ceux des étapes 1 à 4.

En cas de désaccord avec le plan, le code et les contrôles disent vrai.

**NE PAS FAIRE `git pull` AVANT LA MIGRATION B.** Sans elle, le bouton
répondrait « La base d’Opus n’est pas encore prête pour les nouvelles versions :
rien n’a été préparé. » : rien ne se perd, mais il ne sert à rien.

## 1. Ce qui est fait

- **`src/components/VersionDuDevis.js`** (nouveau) : `LigneDeLaVersion` (une
  ligne dans la carte, sans appui) et `BoutonDeLaVersion` (« Faire une nouvelle
  version », « Ouvrir la nouvelle version », ou la phrase d'un devis noté
  accepté ; il tient seul sa confirmation, son attente, son échec). La feuille
  reste ouverte pendant l'appel, la croix, le voile et « Annuler » inertes.
- **`FicheDevisValide.js`** : la ligne sous la réponse, le bouton à DEUX
  places. Ni effet, ni état, ni `api.<nom>` de plus.
- **`OpusApp.js`** : `faireUneNouvelleVersion` (le verrou de l'ancien, un
  identifiant GARDÉ d'un essai à l'autre, un second appel sur une coupure),
  `oublierLaVersion`, la fiche avec une CLÉ, trois rappels.
- **`SaisieDevisScreen.js`** et **`EnteteDevis.js`** : le bloc « Nouvelle version
  du devis n° … », au-dessus de « Pour le remettre » ; la phrase de suppression.
- **`ReponseDuDevis.js`** : `accepteAvecVersion`. **`DevisScreen.js`** : la mention
  d'un brouillon. **`postes.js`** : `debut`. **`reponse-devis.js`** :
  `versionAOuvrir`, `versionEnPremier` (deux règles pures).

## 2. Les contrôles

Neufs, dans `verifier-devis` :

| | ce qu'il tient |
|---|---|
| **5b.h** | le VRAI corps de `faireUneNouvelleVersion`, pris dans l'arbre et joué sur 21 scénarios |
| **5b.h bis** | l'identifiant oublié à la suppression ; une version validée ouvre sa fiche |
| **5b.i** | `VersionDuDevis.js` ENTIER, imprimé sans commentaires |
| **5b.i bis** | les branchements de la saisie, de l'en-tête, de la réponse, de la fiche |
| **5b.i ter** | la mesure au navigateur : ses textes égaux à ceux de l'application, ses vérifications comptées, sa place |
| **5b.l** | la vraie chaîne de validation, refusée par OP036 `ancien_accepte`, puis qui passe |

Changés EN LE DISANT : `FICHIERS_DU_MODULE` ; ÉCRAN-14 (la mention, sur un
brouillon aussi) ; B.4 ter (la clé et trois rappels) ; D.7 (les deux places du
bouton) ; 4b.19 (la ligne d'import de la fiche) ; 5b.g (deux règles) ; TEXTES8
de `verifier-postes` (`debut`) ; la liste fermée des modules de
`VersionDuDevis.js` dans `verifier-imports`.

**Une retouche de `VersionDuDevis.js`, même d'un style, fait rougir 5b.i** :
elle se décide en recopiant la forme. Ajouter ou retirer une vérification dans
les trois sections « 2c-5b » de `mesure-devis` fait rougir 5b.i ter : ses comptes
sont écrits dans `verifier-devis`.

**Le banc** (des clones de `/dev/shm`, effacés) : 38 défauts de l'écran et de ses
règles, 38 refusés par la vérification visée ; six défauts de la mesure
elle-même (un texte copié changé, un `return` en tête, une vérification retirée,
une section renommée, un `catch` muet, une section déplacée), six refusés.

**La mesure au navigateur éprouvée de même**, sur un serveur à part : huit défauts
posés dans l'écran (la fiche sans clé, la croix active pendant l'appel, un
identifiant neuf à chaque essai, la fiche quittée qui ouvre quand même, ce qui n'a
pas été repris jamais lu, la mention d'un brouillon tue, la phrase sous « Accepté »
tue, la suppression sans son début) — les huit font rougir une mesure « 2c-5b ».

## 3. La mesure au navigateur

Trois sections « 2c-5b » dans `mesure-devis`, avant celle du vert, en
démonstration, en vrais événements tactiles :

1. la fiche, à 320 × 568 et 393 × 852 : la confirmation dans ses trois formes, un
   devis noté accepté, une version en brouillon, une version validée ; rien ne
   s'écrit avant « Préparer la nouvelle version » ;
2. la préparation : une coupure puis « Réessayer » avec le MÊME identifiant ;
   l'attente ; le brouillon et ses phrases, qui se taisent une à une ; une
   réponse perdue, reprise en une seule version ; un refus définitif, puis
   « Nouveau devis » ; la fiche quittée ;
3. la version VALIDÉE dans la séance où elle naît (« il manque devisId », 21/12) :
   refusée tant que l'ancien est noté accepté, puis numérotée, sans trou de
   numéro ; les deux fiches qui se nomment ; la suppression de l'une et de
   l'autre ; l'ancien supprimé sous son brouillon.

Les refus, la coupure et la réponse perdue sont SIMULÉS en remplaçant l'export
d'`api.js` dans la page (le script d'initialisation rend ce seul nom
remplaçable) ; la fiche quittée pendant l'appel, par un appui posé dans le DOM :
sous la feuille, la barre de retour ne se touche pas.

Les sections touchées par ce que l'écran a changé — « Mes devis », 2c-3b-4a,
2c-3b-4b, 2c-4b, 2c-5a, et celle du vert — ont été rejouées, sans un échec :
« Envoyer à votre client » (ses trente états d'exemple) et la réponse du client
marchent comme avant. **Le passage COMPLET de `mesure-devis` (environ 50 min)
n'a pas été joué** : l'étape 7 le demande.

**Un défaut de la mesure, trouvé en la rejouant à 1 h 30 (heure de Paris) et
corrigé** : la graine « finit dans deux jours » est validée « il y a 90 minutes » ;
la mesure lancée à 1 h 26 calculait son jour au LANCEMENT, la page rechargée à
1 h 33 disait — à raison — le lendemain. Sept vérifications rouges, l'écran
juste. Les sections « 2c-5b » lisent désormais l'instant dans la page
(`demonstrationNeuve5b`). Les sections plus anciennes gardent le défaut
(`JOUR_VALIDE_4A`, les numéros au 1er janvier) : à ne pas prendre pour une panne
d'Opus, la rejouer.

## 4. Les écarts au plan, et pourquoi

1. **Le bouton a deux places, choisies par la réponse NOTÉE, pas par la case.**
   La case attend la relecture : le bouton aurait changé de place sous le doigt
   juste après avoir noté « Modifications demandées ».
2. **La fiche quittée pendant l'appel n'ouvre rien** : un bandeau le dit
   (`versionPrete`, ou `plusRecente` si la version est déjà validée). C'est la
   règle de 2c-5a (CODE-2).
3. **`accepteAvecVersion` est en tête du bloc « Accepté »**, avant « quand » : on la
   lit avant de répondre.
4. **La lecture de ce qui n'a pas été repris ne retient pas l'ouverture du
   brouillon** : le bloc peut grandir un instant après (environ 0,2 s en
   démonstration). Ratée, il ne dit que de quel devis il vient.
5. **Sur une coupure, la fiche encore là**, « Mes devis » n'est pas relue tout de
   suite (elle l'est au retour) : hors ligne, son échec aurait couvert la phrase
   de la fiche.
6. **Après un refus définitif, « Faire une nouvelle version » se cache** jusqu'à ce
   que la place du bouton se remonte (la réponse, le document, un retour).
7. « Réessayer » et « Nouveau devis » sont écrits en clair, comme ailleurs dans le
   module ; l'identifiant est aussi oublié quand la version, brouillon ou
   validée, est supprimée.

Aucun texte du §3 n'a changé, et aucun ne m'a paru faux. **À regarder par le
propriétaire** : dans une phrase, « DEV-2026-0003 » peut se couper après un trait
d'union, et « « Conditions » » après son guillemet, à la fin d'une ligne d'un écran
de 320 points ; c'est déjà ainsi dans tout le module.

## 5. Ce que les étapes suivantes doivent savoir

- **Étape 6 (les textes légaux)** : rien n'a été touché dans `legal.js` ni dans
  « Mon entreprise ».
- **L'essai sur l'iPhone** : le bouton « Envoyer à votre client » ne s'affiche qu'à
  l'iPhone. Que la ligne de la version ne le pousse pas sous la barre d'onglets
  à 320 points est DÉDUIT (elle fait une ligne, 16 points), pas vu.
- **Quatre captures** pour l'orchestrateur, hors du dépôt : la confirmation, le
  brouillon, la fiche de l'ancien, « Mes devis »
  (`captures-2c-5b/` du dossier de travail).

## 6. Vérifié, et comment

| | relevé |
|---|---|
| `npm run verifier` | 60 sur 60, code 0 (177,4 s), sur l'arbre commité |
| le linter | 32, le cliquet ; aucune alerte `no-undef` |
| `mesure-devis`, les trois sections « 2c-5b » | aucune en échec, à 320 × 568 et 393 × 852 |
| `mesure-devis`, les sections touchées | aucune en échec (plus haut, §3) |
| le paquet iOS (`.hbc`, `--clear`) | 8 296 338 octets, **31 395 sous l'alarme** de 8 327 733 (l'écran coûte environ 10 Ko) |
| `npm run essais-sql` | pas rejoué : `supabase/` et les générateurs n'ont pas changé ; GitHub le joue |

**Un avis npm est arrivé pendant l'étape** (`ua-parser-js`, vers 1 h 45) et faisait
rougir chaque envoi : réglé à part, avec sa preuve, dans son propre commit
(`verifier-dependances`, `AU_NAVIGATEUR`). À reprendre dans CLAUDE.md avec la
documentation de fin.

## 7. Ce qui n'a PAS été vérifié

- **rien sur la vraie base ni sur l'iPhone** ; VoiceOver ; Hermes ;
- **« Envoyer à votre client »** avec la ligne de la version, sur un vrai écran ;
- une vraie coupure réseau (elle est simulée) ;
- les neutralisations (un défaut posé en même temps que sa vérification
  retirée) ;
- Android.
