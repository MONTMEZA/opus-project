# 2c-5b — les corrections, après le banc et la relecture (30/12/2026)

Point de départ `76bb6fa`. **Aucun constat grave.** Les dix moyens sont vrais et
corrigés ; les mineurs sont dans `docs/A-FAIRE.md`, « Après l'étape 2c-5b — ce
qui reste » (BASE-1, qui change la migration, en tête). Rien n'a touché la vraie
base ; `schema.sql` n'a pas changé d'un octet ; la page d'un devis non plus.

## 1. Constat par constat

| | vrai ? | la correction |
|---|---|---|
| **BE-1, BE-6** | oui | 5b.m 3 et 5b.m 4 : le bloc du haut du brouillon et la mention d'une carte, figés entiers, styles compris |
| **BE-2** | oui | 5b.m 5 : la phrase se lit sous « Accepté », en tête, et nulle part ailleurs |
| **BE-3** | oui | 5b.m 1 : `poserFicheDuDevis` figée entière |
| **BE-4** | oui | 5b.m 2, **élargie** : le rappel redéclaré OU remplacé (`onFaireUneVersion = null;` passait la fermeture du banc : vert, trouvé par mon épreuve) |
| **BE-5** | oui | 5b.m 6 : qui a le droit d'appeler le geste |
| **BASE-2** | oui | `daterLesLignesRecopiees` (`src/lib/devis.js`), plus bas |
| **ED-1** | oui | la fin de la confirmation « Valider et numéroter » |
| **ED-2 = CODE-1** | oui | la lecture ratée se dit, et se relance |
| **ED-3** | oui | les deux offres dites à trois endroits |

Avec eux, les fermetures des mineurs BE-7 à BE-10 (déjà écrites par le banc) :
5b.m 7 à 11, et le bloc « nouvelle version » de `verifier-legal`. Aucun constat
ne touche une phrase approuvée de la CGU : `legal.js` n'a pas changé.

### BASE-2 — la mémoire des prix

La règle est « le dernier prix que l'artisan a ÉCRIT », et recopier n'est pas
écrire. Une ligne d'une version, jamais retouchée (sa date tombe dans les dix
secondes de la création de son devis, deux dates posées par la BASE), reprend la
date de la ligne dont elle vient : la même phrase au même prix dans l'ancien
devis, et ainsi de suite si l'ancien est lui-même une version. L'ancien n'est
plus lisible : le DÉBUT du jour où il a été validé. La même phrase, à un AUTRE
prix, même changée dans les secondes de la copie : c'est l'artisan, elle garde sa
date.

`schema.sql` ne change pas : la lecture demande trois colonnes de plus du devis
(`created_at`, `remplace_id`, `remplace_jour`) ; les deux dernières viennent de
la migration B, qui passe de toute façon avant le `git pull`.

**MESURÉ** avec la VRAIE `refaire_devis`, sur un PostgreSQL 16 privé (le décor de
l'essai 58, puis la même phrase à 1 200 € dans un devis plus récent ; la ligne
recopiée est datée 5 ms après son devis) :

| | l'appui recopie | les prix montrés |
|---|---|---|
| sans la règle | 1 000 € | 1 000, 1 200 |
| avec | **1 200 €** | 1 200, 1 000 |
| avec, l'ancien devis absent de la lecture | **1 200 €** | 1 200, 1 000 |

### ED-2 = CODE-1 — ce qui n'a pas été repris, illisible

`lectureDeLaVersion` (`reponse-devis.js`) juge la réponse : lue, ou illisible —
un échec, une exception, et une réponse SANS la clé `ancien`. Illisible, le haut
du brouillon dit « Opus n’a pas pu vérifier si toutes les réponses du devis n° …
ont été reprises. », avec « Réessayer », qui ne relance qu'elle ; la phrase reste
et le bouton attend pendant la relecture ; une réponse périmée, ou arrivée après
qu'on a quitté l'écran, ne change rien ; VoiceOver entend l'échec et l'issue de
la relecture. L'ouverture du brouillon n'attend toujours pas cette lecture.

**Le texte n'est pas celui des relectures** (elles en proposaient deux
formes) : celui-ci nomme l'ancien devis et ne laisse pas croire qu'il manque
forcément quelque chose.

### ED-3 — deux offres dehors, dont une acceptée

« Accord noté après » est un état permis : la base ne le refuse pas, l'écran le
DIT.

1. **La fiche de la version** : « Le devis n° …, auquel celui-ci fait suite, est
   noté accepté. », à la place de « Fait suite au n° … du … », devant « Une
   version plus récente existe. » ;
2. **son mode « Accepté »** : la même phrase, avant de dire quand ;
3. **le mode « Accepté » de l'ANCIEN** : « Une version plus récente est validée
   (n° …) : si votre client l’a déjà, il peut encore l’accepter tant qu’elle est
   valable. »

Rien ne bloque « Envoyer à votre client » : ce serait une décision.

### ED-1 — la confirmation de la validation

« … Ensuite, il ne se modifiera plus : pour le changer, vous ferez une nouvelle
version, avec un autre numéro. Vous pourrez le supprimer, et son numéro ne sera
redonné à aucun autre devis de ce compte. »

## 2. Les contrôles changés

- **Neufs** : 5b.m 1 à 11 (le banc) ; **5b.n**, le vrai corps de `lireLaVersion`
  exécuté — sept scénarios ; c'est le trou S6 du banc — ; **5b.o**, la mémoire
  des prix — la règle, les lignes telles que la base les rend, le jumeau de la
  démonstration, les deux branchements — ; le bloc « nouvelle version » de
  `verifier-legal` ; une quatrième section « 2c-5b » de `mesure-devis`.
- **Listes fermées et formes changées, exprès** : `TEXTES_DE_LA_REPONSE` 86 → 89
  clés et 118 → 121 textes jugés ; `ligneDepuisBase` (A.5 de
  `verifier-apercu`) ; les deux copies de la confirmation ; 5b.a, 5b.g, 5b.g bis,
  5b.i bis, 5b.i ter.
- **À changer en 2c-5c, en le disant** : le bloc « nouvelle version » de
  `verifier-legal` refuse toute phrase qui dit que la page nomme l'ancien.

## 3. L'épreuve

Trois clones sous /dev/shm, effacés ensuite. **50 défauts posés, un par un ; les
50 sont refusés, chacun par la vérification qui le vise.** Deux étaient verts au
premier passage, fermés avant de finir : `onFaireUneVersion = null;` (5b.m 2
élargie), et le lien de version perdu entre la base et l'écran
(`ligneDepuisBase`, que `verifier-apercu` seul tenait ; 5b.o passe désormais par
elle).

| | les défauts | refusés par |
|---|---|---|
| le banc de l'écran (14) | N3, N4, X12, X6, D2, R2b, O9, X1, F5 (deux formes), X3, K1, C4, et la promesse dans « Réclamation » | 5b.m 1 à 8 et 11 ; `verifier-legal` |
| ED-1 (1) | l'ancienne fin | B.1, F.2 (dans trois fuseaux) |
| ED-2 (12) | la phrase retirée, un échec pris pour « lu », la saisie muette, l'exception, la réponse périmée, l'écran quitté, VoiceOver muet, le bouton absent, ouvert, qui relit autrement… | 5b.g, 5b.i bis, 5b.n |
| ED-3 (7) | les trois endroits tus un à un, l'ancien supprimé dit accepté, l'ordre des lignes, deux textes | 5b.g, 5b.a, 5b.i ter |
| BASE-2 (13) | sans la règle, sans ses colonnes, l'écart trop large ou trop court, sans remontée, l'autre prix ignoré, le jour illisible, la boucle… | 5b.o |
| la mesure elle-même (2), le second appel avec un autre identifiant (1) | un `return` en tête, un texte retouché ; E12b | 5b.i ter ; 5b.h et 5b.m 9 |

