# 2c-5b — LE BANC DE SABOTAGES, moitié ÉCRAN, TEXTES LÉGAUX et CONTRÔLES

Joué dans la nuit du 29 au 30/12/2026, sur `19076da` (`git log 17792f7..19076da`),
dans des `git clone` sous `/dev/shm`, effacés ensuite. Rien n'est modifié dans
le dépôt, sauf ce fichier. Aucune lecture ni écriture sur la vraie base.

## 1. Le bilan

**L'écran, les textes et les listes de 2c-5b sont justes : tout ce qui suit est
un trou de CONTRÔLE**, pas un défaut d'Opus. Aucun grave, et rien n'empêche la
migration B ni le `git pull`.

- **103 défauts remis un par un : 88 refusés, chacun par une vérification qui
  parle de LUI ; 15 verts** pour `npm run verifier`. Sept de ces quinze sont
  attrapés par `mesure-devis` (au navigateur, donc ni dans `npm run verifier` ni
  sur GitHub), huit par rien.
- **Une promesse fausse glissée dans chacune des 36 sections légales : 19
  refusées, 17 vertes.**
- **31 fois un défaut ET sa vérification retirée** : 4 ont une seconde garde
  dans `npm run verifier`, 27 non — six de ces 27 ne sont vus par rien d'autre.
- **Les vérifications qui ferment ces trous sont écrites et éprouvées** (§5,
  139 lignes à coller) : vertes sur l'arbre juste, `npm run verifier` rend ses
  60 contrôles et le linter ne bouge pas ; chaque vert y devient rouge, par la
  vérification prévue.

| id | gravité | en une phrase |
|---|---|---|
| BE-1 | moyen | un texte de 2c-5b écrit en blanc sur blanc passe TOUT, mesure au navigateur comprise |
| BE-2 | moyen | la phrase « Une nouvelle version est en préparation… » peut passer sous « Refusé » : seule sa présence est comptée |
| BE-3 | moyen | la fiche d'une version peut s'ouvrir muette (ni ligne, ni bouton, ni réponse) sans qu'un contrôle de GitHub rougisse |
| BE-4 | moyen | le bouton « Faire une nouvelle version » peut être là et ne rien faire |
| BE-5 | moyen | une version peut se préparer toute seule, sans aucun appui |
| BE-6 | moyen | le haut du brouillon, ou la mention de sa carte, peut disparaître en gardant son texte dans le code |
| BE-7 | mineur | une phrase légale qui promet la page passe dans 17 sections sur 36 |
| BE-8 | mineur | le geste, la feuille et la saisie n'ont qu'UNE garde chacun ; six défauts ne se verraient nulle part ailleurs |
| BE-9 | mineur | les deux marques de `lire-exports` nées avec 2c-5b peuvent partir en silence |
| BE-10 | mineur | la phrase de `devis_remplace_check`, et une réponse sans `statut`, ne sont lues par rien |
| BE-11 | mineur | un texte changé AVEC toutes ses copies passe : une limite, pas un oubli |

## 2. La méthode

1. Chaque défaut est un remplacement de texte dont la POSE est vérifiée (le
   nombre d'endroits touchés est attendu) : un défaut mal posé n'éprouve rien.
2. D'abord les dix contrôles qui lisent ces fichiers (`devis`, `legal`,
   `postes`, `imports`, `etats`, `echelles`, `cibles`, `retour`, `feuilles`,
   `acces`), et l'on juge QUELLE vérification rougit, pas le code de sortie.
3. Puis chaque VERT rejoué dans `npm run verifier` ENTIER (60 contrôles, linter
   compris), et au navigateur : deux serveurs Expo à moi, en démonstration, le
   paquet servi relu avant chaque mesure (il doit avoir CHANGÉ), les trois
   sections « 2c-5b » de `mesure-devis`. Référence sans défaut : 92 justes,
   0 en échec.
4. Chaque constat est contredit avant d'être gardé (§3).

Deux rouges ne comptent pas, et c'est dit pour qu'on ne s'y trompe pas :
**« « Relire » touché pendant… »** (`verifier-devis`) mesure de vraies
millisecondes et rougit quand la machine est chargée — deux fois sur vingt
passages complets, sur des défauts sans rapport ; et le cliquet du linter a
refusé X1 par accident (33 alertes au lieu de 32) : le même effet écrit sans
liste de dépendances laisse 32 alertes, et tout passe (MESURÉ).

## 3. Les constats

### BE-1 — moyen — Rien ne vérifie qu'un texte de 2c-5b se VOIT

- **MESURÉ.** N3 : `versionTexte` en `C.surface` sur un fond `C.surface` (« Le
  paiement « À la signature » n'a pas été repris… », en blanc sur blanc). X6 : la mention d'une
  carte (« Fait suite à … ») à `opacity: 0`. Les 60 contrôles passent, et
  `mesure-devis` aussi (21 justes, 0 en échec, deux fois) : elle lit le TEXTE.
- **Pourquoi ça compte** : c'est la phrase que la confirmation promet (« il vous
  le dit en haut du brouillon »).
- **Contredit** : le code d'aujourd'hui est juste (`C.ink`, 17,29 : 1) ; une
  couleur ne change pas toute seule ; une capture le montrerait. Mais personne
  ne regarde ces captures à chaque commit, et la feuille de confirmation, elle,
  a ses styles figés (5b.i).
- **Fermeture** : 5b.m 3 et 5b.m 4 — les styles écrits en toutes lettres.
  Éprouvé : N3 → 5b.m 3, X6 → 5b.m 4.

### BE-2 — moyen — « tant que ce devis est noté accepté » peut se lire sous « Refusé »

- **MESURÉ.** R2b : la ligne exacte, déplacée du bloc « Accepté » au bloc
  « Refusé ». 60 contrôles verts : 5b.i bis en compte UNE, sans regarder où. Au
  navigateur, la section 3 le voit (elle la cherche sous « Accepté »).
- **Contredit** : R1 (la phrase retirée) et R2 (une autre forme) sont refusés ;
  seul un déplacement passe. Il suffit d'une réorganisation du formulaire.
- **Fermeture** : 5b.m 5 — sa garde lue dans l'arbre (`choix.suite ===
  'accepte'`), et sa place, en tête. Éprouvé.

### BE-3 — moyen — La fiche d'une version, muette

- **MESURÉ.** O9 : `poserFicheDuDevis` ne relit plus le rangement. Une fiche
  ouverte depuis « Mes devis » en porte un ; celle d'une version ouverte depuis
  l'ancien, non : ni « Fait suite au n° … », ni bouton, ni réponse notée, pour
  toujours. 60 contrôles verts ; la section 3 de `mesure-devis` le voit.
- **Contredit** : la fonction a l'air couverte (B.4, D.1, 4b.19 en citent des
  morceaux) — aucun ne tient cet appel.
- **Fermeture** : 5b.m 1 — `poserFicheDuDevis` entière. Éprouvé.

### BE-4 — moyen — Un bouton qui ne fait rien

- **MESURÉ.** F5 : `const onFaireUneVersion = null;` en tête de la fiche. Le
  bouton s'affiche, la confirmation s'ouvre, et « Préparer la nouvelle version »
  échoue à chaque fois sans avoir appelé la base. 60 contrôles verts, linter compris ; `mesure-devis` le voit.
- **Contredit** : écrit ainsi, personne ne le ferait exprès ; un rappel renommé
  d'un côté seulement pendant un remaniement donne le même écran, et `react/
  prop-types` n'est pas là pour le dire.
- **Fermeture** : 5b.m 2 — les dix paramètres de la fiche, et aucun redéclaré.
  Éprouvé.

### BE-5 — moyen — Une version sans appui

- **MESURÉ.** X1 : un effet d'`OpusApp` appelle `faireUneNouvelleVersion` dès
  que la fiche s'ouvre. 5b.h fait tourner le geste, 5b.i fige la feuille : rien
  ne dit QUI peut appeler le geste. Refusé par le seul cliquet du linter, par
  accident (§2) ; `mesure-devis` le voit.
- **Contredit** : la base ne fait qu'une version par devis, donc un brouillon
  de trop, jamais dix ; et il se supprime. Mais la confirmation, qui est la
  seule à dire « l'ancien reste valable, et vous restez tenu par lui », serait
  sautée.
- **Fermeture** : 5b.m 6 — le geste n'est nommé qu'à trois endroits. Éprouvé.

### BE-6 — moyen — Le bloc ou la mention disparaît, son texte reste

- **MESURÉ.** N4 (le bloc en `display: 'none'`), X12 (le bloc seulement si le
  devis vient d'une demande de client), D2 (la mention sur les seuls devis
  validés : VoiceOver la dit, l'œil ne la voit pas). Trois fois 60 contrôles
  verts ; `mesure-devis` les voit tous les trois.
- **Contredit** : `mesure-devis` suffirait si elle tournait à chaque envoi. Elle
  ne tourne ni dans `npm run verifier` ni sur GitHub.
- **Fermeture** : 5b.m 3 et 5b.m 4 (les mêmes que BE-1). Éprouvé : N4 et X12 →
  5b.m 3, D2 → 5b.m 4.

### BE-7 — mineur — Une promesse sur la page, dans 17 sections légales

- **MESURÉ.** « Chaque nouvelle version d'un devis nomme sur sa page le devis
  qu'elle remplace. » (faux jusqu'à 2c-5c) ajoutée à CHACUNE des 36 sections.
  18 sont refusées par `verifier-legal` (leur texte entier est figé),
  « L'ordre du fil » par `verifier-remontee`. **17 passent** : Mentions légales
  — Éditeur, Hébergement, Propriété intellectuelle, Sources, Signaler un
  contenu ; Conditions — Ce qu'est Opus, Le badge vérifié, Ce que vous publiez,
  Ce qui est interdit, Modération, Fermer son compte, Responsabilité, Droit
  applicable ; Confidentialité — Qui traite vos données, Où vos données sont
  hébergées, Vos droits, Réclamation. La vérification d'aujourd'hui cherche
  « fait suite », pas « remplace » ni « nouvelle version ».
- **Contredit** : le trou est plus ancien que 2c-5b (la passation 6 le dit) ;
  personne n'écrit cette phrase dans « Réclamation ». Il reste « Ce qui est
  interdit » et « Fermer son compte », où parler d'un devis est naturel.
- **Fermeture** : huit lignes dans `verifier-legal`. Éprouvé : 36 sections sur
  36 refusées. 2c-5c changera ce compte, en le disant.

### BE-8 — mineur — Une seule garde devant le geste et la feuille

- **MESURÉ** (§4.2). 5b.h, 5b.i et 5b.i bis retirées une à une, leurs défauts
  passent. Au navigateur, la plupart se voient ; **six ne se voient nulle
  part**, dans aucune des trois sections où ils auraient pu : V5 (un rangement pas encore lu pris pour lu : le bouton pendant la
  lecture), E13 (l'identifiant gardé après la réussite), O4 (« La nouvelle
  version est prête » d'une version déjà validée), O7 (le geste sans le verrou
  du devis), S6 (une lecture ratée posée comme un rangement vide), E09
  (« n'a pas été repris » reste affiché après que l'artisan a répondu « Non »).
- **Contredit** : il faut toucher la vérification ET le code dans le même
  commit ; et 5b.i est une forme figée entière, la plus dure à contourner.
- **Fermeture** : 5b.m 9 (le geste figé entier, à côté de 5b.h qui l'exécute) et
  5b.m 10 (la feuille EXÉCUTÉE et ses sept boutons, à côté de 5b.i qui la fige).
  Éprouvé : les quatorze neutralisations de 5b.h et 5b.i refusées. E09 garde une
  seule vérification, mais elle EXÉCUTE la règle (5b.g) : assez. **S6 reste** :
  la correction de CODE-1 / ED-2 (les deux relectures) réécrira cette lecture,
  et c'est à ce moment-là qu'il faut la faire TOURNER.

### BE-9 — mineur — Les marques de `lire-exports`

- **MESURÉ.** C4 (le bouton « Préparer la nouvelle version » n'est plus cherché
  dans le paquet publié) et C5 (la graine de la paire validée n'est plus une
  marque de développement) : 60 contrôles verts. LU : la moitié « source » de
  `lire-exports`, que `verifier-atelier` lance, compte ses lignes, pas ses
  marques.
- **Contredit** : retirer une marque se voit dans le diff, et les autres marques
  de la démonstration restent.
- **Fermeture** : 5b.m 7. Éprouvé.

### BE-10 — mineur — Deux chemins que rien ne lit

- **MESURÉ.** X3 : la phrase de `devis_remplace_check` changée en « choisissez
  un autre client » ; les contrôles exigent qu'elle existe, pas ce qu'elle dit.
  K1 : une réponse de la base sans `statut` prise pour un devis validé.
- **Contredit** : la contrainte ne peut être violée que par un client modifié ;
  et `refaire_devis` rend toujours le statut (l'essai 58 le tient, défaut B14
  refusé). K1 est presque une mutation équivalente.
- **Fermeture** : 5b.m 8 et 5b.m 11. Éprouvé.

### BE-11 — mineur — Un texte changé avec toutes ses copies

- **MESURÉ.** L1b : « peut encore l'accepter » devenu « doit encore l'accepter »
  dans la condition approuvée, dans les deux copies de `verifier-legal` et dans
  la réponse citée de `8-reponses.md`. C9 : « et vous restez tenu par lui »
  retiré de la confirmation, de `verifier-devis` et de `mesure-devis`. Les
  60 contrôles passent.
- **Contredit** : c'est la limite connue C2 (2c-2, 2c-3b-4b), et elle ne se
  ferme pas à la machine : quatre fichiers changés ensemble SONT une décision.
  La seconde phrase est celle qui porte le droit (C. civ. 1116) : elle n'a pas
  encore été montrée au propriétaire, et rien ne la rattache à une réponse de
  lui. **Fermeture** : la lui montrer, et ranger sa réponse dans
  `8-reponses.md`, comme les deux phrases légales — le changement demandera
  alors un fichier de plus, et un mensonge de plus.

## 4. Tous les défauts

### 4.1 Les 103

« refusé » : par `npm run verifier` (la vérification, avec son contrôle : `devis`,
`legal`, `postes`). E = la préparation 3, §6.2 ; les autres lettres viennent du diff.

| id | le défaut remis | `npm run verifier` | la vérification qui refuse |
|---|---|---|---|
| E01 | « Faire… » sur un devis noté accepté | refusé | devis 5b.g |
| E02 | « Faire… » quand une version existe | refusé | devis 5b.g |
| E03 | un bouton pendant la lecture | refusé | devis 5b.g |
| E04 | « Ouvrir » caché sur un ancien ACCEPTÉ | refusé | devis 5b.g |
| E05 | la confirmation : « il peut encore l’accepter » sur une validité finie | refusé | devis 5b.g ; devis 5b.g ter |
| E05b | la confirmation : le dernier jour dit « il était valable » | refusé | devis 5b.g ; devis 5b.g ter |
| E06 | la confirmation : la promesse sur un devis REFUSÉ | refusé | devis 5b.g |
| E07 | la confirmation jugée à l’horloge du téléphone | refusé | devis 5b.g ; devis 5b.g ter |
| E08 | « 1 lignes » | refusé | devis 5b.g |
| E09 | la phrase reste après « Non » | refusé | devis 5b.g |
| E10 | « (supprimé d’Opus) » sur une lecture ratée | refusé | devis 5b.g ; devis 5b.g ter |
| E11 | la confirmation sautée | refusé | devis 5b.i |
| E12 | un identifiant neuf à chaque essai | refusé | devis 5b.h |
| E12b | un SECOND identifiant après une coupure (second appel) | refusé | devis 5b.h |
| E12c | l’identifiant pas rangé avant l’appel | refusé | devis 5b.h |
| E13 | l’identifiant gardé après la réussite | refusé | devis 5b.h |
| E14 | le verrou jamais rendu | refusé | devis 5b.h |
| E14b | le verrou rendu seulement après une réussite | refusé | devis 5b.h |
| E15 | la fiche quittée : la version s’ouvre quand même | refusé | devis 5b.h |
| E15b | une AUTRE fiche ouverte entre-temps prise pour la même | refusé | devis 5b.h |
| E16 | la version ouverte toujours dans la saisie | refusé | devis B.4 ; devis B.4 ter ; devis D.1 |
| E16b | la version ouverte comme un brouillon NEUF | refusé | devis B.4 ter |
| E16c | la porte unique ouvre la saisie d’un devis VALIDÉ | refusé | devis B.4 ; devis D.1 ; devis 5b.h bis |
| E17 | « Mes devis » pas relu après une version faite | refusé | devis 5b.h |
| E18 | une coupure dite « rien n’a été préparé » | refusé | devis 5b.f ; devis 5b.f bis |
| E19 | OP036 redevenu « à réessayer » | refusé | devis « …et les refus de 2c-3b sont DÉFINITIFS dès l’é… » ; devis 5b.j ; devis 5b.f |
| E20 | OP036 à la validation rangé « à réessayer » (dans la chaîne) | refusé | devis 5b.l |
| E21 | la fiche sans clé | refusé | devis B.4 ter |
| E22 | un appel d’api posé dans la fiche | refusé | devis D.7 ; devis 4b.19 |
| E23 | « Envoyer » sous le bouton de la version | refusé | devis D.7 |
| E24 | la mention absente de l’étiquette parlée d’un brouillon | refusé | devis ÉCRAN-14 |
| E26 | un mot changé dans la phrase de la CGU (« valable » → « valide ») | refusé | legal « la CGU « Vos devis », MOT POUR MOT (approuvée… » ; legal « chaque phrase de 2c-5b (3), en toutes lettres,… » |
| E26b | la phrase de la CGU APRÈS celle d’« Envoyer à votre client » | refusé | legal « la CGU « Vos devis », MOT POUR MOT (approuvée… » ; legal « chaque phrase de §8.2 (13), en toutes lettres,… » ; legal « chaque phrase de §6.1 et §6.2 (6), en toutes l… » |
| E26c | la phrase de la CGU retirée | refusé | legal « la CGU « Vos devis », MOT POUR MOT (approuvée… » ; legal « chaque phrase de §8.2 (13), en toutes lettres,… » ; legal « chaque phrase de §6.1 et §6.2 (6), en toutes l… » |
| E27 | la VERSION des conditions inchangée (2026-12-27) | refusé | legal S64 (2c-5b) ; legal N24 (2c-5b) |
| E27b | la VERSION et la date de son bloc remises ENSEMBLE à celles de 2c-5a | refusé | legal S64 (2c-5b) |
| E27c | la VERSION dans deux ans (et son bloc) | refusé | legal « VERSION n’est pas plus loin que le lendemain (… » ; legal S64 ; legal S64 (2c-4) |
| E28 | la collecte sans « le numéro et la date du devis » | refusé | legal « « CONFIDENTIALITE:Ce que nous collectons » : m… » ; legal « « Ce que nous collectons » nomme chaque colonn… » ; legal « « Ce que nous collectons (devis) » porte, mot… » |
| E28b | la phrase de « Combien de temps » retirée | refusé | legal « « CONFIDENTIALITE:Combien de temps » : mot pou… » ; legal « chaque phrase de §6.1 et §6.2 (6), en toutes l… » ; legal « chaque phrase de 2c-5b (3), en toutes lettres,… » |
| O1 | supprimer la version VALIDÉE n’oublie pas son identifiant | refusé | devis 5b.h bis |
| O2 | oublierLaVersion compare l’ANCIEN au lieu du neuf | refusé | devis 5b.h bis |
| O3 | « Nouveau devis » rouvre la fiche de l’ancien client (valeurs perdues) | refusé | devis B.4 ter ; devis D.1 |
| O4 | « La nouvelle version est prête » dit d’une version déjà VALIDÉE | refusé | devis 5b.h |
| O5 | un échec sur la fiche ne relit pas son rangement | refusé | devis 5b.h |
| O6 | l’échec d’une fiche quittée se tait | refusé | devis 5b.h |
| O7 | le geste sans le verrou du devis | refusé | devis 5b.h |
| O8 | la fiche reçoit une fonction qui ne rend rien (geste débranché) | refusé | devis B.4 ter |
| O9 | la fiche d’une version ouvre SANS relire son rangement | **VERT** | — (voir §3) |
| V1 | « Réessayer » après un refus définitif | refusé | devis 5b.i |
| V2 | la croix active pendant l’appel | refusé | devis 5b.i |
| V3 | le verrou du composant jamais rendu | refusé | devis 5b.i |
| V4 | la quittée ignorée par le composant | refusé | devis 5b.i |
| V5 | un rangement pas lu pris pour lu (bouton pendant la lecture) | refusé | devis 5b.i |
| V6 | la feuille se ferme après l’ouverture | refusé | devis 5b.i |
| V7 | un style : l’échec en gris (C.muted) | refusé | devis 5b.i |
| F1 | les deux places du bouton de la même façon (aucune en premier) | refusé | devis D.7 |
| F2 | le bouton (2e place) actif pendant un autre geste | refusé | devis D.7 |
| F2b | le bouton (1re place) actif pendant un autre geste | refusé | devis D.7 |
| F3 | la ligne de la version absente de la carte | refusé | devis 5b.i bis |
| F4 | les valeurs par défaut : `onFaireUneVersion` jamais transmis au 2e bouton | refusé | devis D.7 |
| F5 | le rappel masqué dans la fiche (`const onFaireUneVersion = null`) : le bouton est là, l’appui ne fait rien | **VERT** | — (voir §3) |
| S1 | le rangement de la version jamais lu | refusé | devis 5b.i bis |
| S2 | le rangement de l’ANCIEN lu au lieu du sien | refusé | devis 5b.i bis |
| S3 | l’en-tête ne reçoit pas le rangement | refusé | devis 5b.i bis |
| S4 | les phrases sur des lignes vides (l’urgence ne se tait jamais) | refusé | devis 5b.i bis |
| S5 | la suppression sans son début | refusé | devis 5b.i bis ; postes « « Supprimer ce brouillon » dit ce qui RESTE (T… » |
| S6 | une lecture ratée posée comme un rangement vide | refusé | devis 5b.i bis |
| S7 | les phrases calculées une fois pour toutes (le `devis` de l’ouverture) | refusé | devis 5b.i bis |
| N1 | le bloc de la version SOUS « Pour le remettre » | refusé | devis 5b.i bis |
| N2 | seule la première phrase affichée | refusé | devis 5b.i bis |
| N3 | les phrases BLANCHES sur le fond blanc | **VERT** | — (voir §3) |
| N4 | le bloc caché (display none / hauteur 0) | **VERT** | — (voir §3) |
| R1 | `accepteAvecVersion` jamais affiché | refusé | devis 5b.i bis |
| R2 | `accepteAvecVersion` sous « Refusé » | refusé | devis 5b.i bis |
| R2b | `accepteAvecVersion` sous « Refusé » (la forme exacte, déplacée) | **VERT** | — (voir §3) |
| D1 | la mention d’un brouillon tue | refusé | devis ÉCRAN-14 |
| D2 | la mention visible des seuls devis validés (dite à VoiceOver, pas écrite) | **VERT** | — (voir §3) |
| L1b | L1 bien posé : « peut encore » → « doit encore » dans la CGU, dans CHAQUE copie du contrôle et dans la réponse | **VERT** | — (voir §3) |
| L2 | une AUTRE condition promet la page (« chaque nouvelle version nomme sur sa page le devis qu’elle remplace ») | refusé | legal « la section « Votre logo » des conditions a EXA… » |
| L3 | l’historique de 2c-5a effacé sous le nouveau bloc | refusé | legal N24 (2c-5a) ; legal N24 (2c-5b) |
| L4 | la réponse du propriétaire changée en « Plus tard » dans 8-reponses.md | refusé | legal « les deux phrases de 2c-5b (« Vos devis », « Co… » |
| L5 | le bouton renommé à l’écran ET dans les contrôles de verifier-devis (« Préparer une version »), la CGU non | refusé | legal « les trois boutons que cite la CGU « Vos devis… » |
| C1 | une septième phrase dans REFUS_NOUVELLE_VERSION | refusé | devis 5b.j |
| C2 | `VersionDuDevis.js` retiré de FICHIERS_DU_MODULE | refusé | devis « la liste des fichiers du module (FICHIERS_DU_M… » |
| C3 | `VersionDuDevis.js` charge `api.js` | refusé | devis 5b.i |
| C4 | la marque « Préparer la nouvelle version » retirée de lire-exports | **VERT** | — (voir §3) |
| C5 | la marque de la graine (porte coulissante) retirée de lire-exports | **VERT** | — (voir §3) |
| C6 | une clé de texte de plus, non classée | refusé | devis 2c-5a.a et 5b.a |
| C7 | un `return` en tête d’une section « 2c-5b » de mesure-devis | refusé | devis 5b.i ter |
| C8 | « fait suite à » promis par l’écran (versionCorps dit que la page le dira) | refusé | devis 2c-5a.a et 5b.a ; devis 5b.g ; devis 5b.g bis |
| C8b | la page promise par la confirmation, et 5b.a, 5b.g et la mesure mis d’accord | refusé | devis 5b.g bis |
| C9 | la confirmation sans « et vous restez tenu par lui », contrôles et mesure mis d’accord | **VERT** | — (voir §3) |
| A1 | l’écran branché sur la DÉMONSTRATION, même sur la vraie base | refusé | devis 5b.f bis |
| A2 | les deux arguments de refaire_devis permutés | refusé | devis 5b.f bis |
| A3 | `rowToDevis` oublie `remplaceId` (la saisie ne sait plus que c’est une version) | refusé | devis « rowToDevis (devis.js), FAIT TOURNER sur une li… » ; devis « unDevisSupabase : * — rowToDevis lit CHACUNE d… » ; devis « …et ils COUVRENT la règle : chaque motif du de… » |
| A4 | le jour de l’ancien lu dans la mauvaise colonne | refusé | devis « rowToDevis (devis.js), FAIT TOURNER sur une li… » ; devis « unDevisSupabase : * — rowToDevis lit CHACUNE d… » |
| P1 | `debut` ignoré par la phrase de suppression | refusé | postes « « Supprimer ce brouillon » dit ce qui RESTE (T… » |
| K1 | le statut absent d’une réponse pris pour « remis » | **VERT** | — (voir §3) |
| X1 | un effet d’OpusApp prépare la version dès que la fiche s’ouvre | **VERT** | — (voir §3) |
| X3 | la phrase de `devis_remplace_check` accuse la fiche client | **VERT** | — (voir §3) |
| X4 | la lecture d’un devis n’a plus les trois colonnes (liste nommée sans remplace_*) | refusé | devis « unDevisSupabase : * — rowToDevis lit CHACUNE d… » |
| X6 | la mention d’une carte BLANCHE sur blanc | **VERT** | — (voir §3) |
| X12 | le bloc de la version seulement quand le devis a un client | **VERT** | — (voir §3) |

**Quatre défauts sont refusés par une autre vérification que celle que
la préparation 3 annonçait**, et c'est aussi bien : E16 par B.4, B.4 ter et D.1
(la porte unique, et non 5b.h) ; E21 par B.4 ter (et non 5b.i) ; E23 par D.7 (et
non 4b.17) ; E24 par ÉCRAN-14 (et non 5b.g).

Les quinze verts, au navigateur : O9, F5, N4, D2, X1, X12 et R2b **refusés** ; N3 et
X6 **verts** ; C4, C5, C9, K1, X3 et L1b n'y ont rien à montrer.

### 4.2 Le défaut ET sa vérification retirée

| id | le défaut, sa vérification retirée | `npm run verifier` | au navigateur (`mesure-devis`, « 2c-5b ») |
|---|---|---|---|
| N-V2 | la croix active pendant l’appel — ET 5b.i neutralisée | vert | refusé (passation 5) |
| N-E11 | la confirmation sautée — ET 5b.i neutralisée | vert | refusé |
| N-V1 | « Réessayer » après un refus définitif — ET 5b.i neutralisée | vert | refusé |
| N-V3 | le verrou du composant jamais rendu — ET 5b.i neutralisée | vert | refusé |
| N-V5 | un rangement pas lu pris pour lu (bouton pendant la lecture) — ET 5b.i neutralisée | vert | **vert** |
| N-V4 | la quittée ignorée par le composant — ET 5b.i neutralisée | vert | refusé (passation 5) |
| N-V6 | la feuille se ferme après l’ouverture — ET 5b.i neutralisée | vert | refusé |
| N-E13 | l’identifiant gardé après la réussite — ET 5b.h neutralisée | vert | **vert** |
| N-E12b | un SECOND identifiant après une coupure (second appel) — ET 5b.h neutralisée | vert | refusé |
| N-E14 | le verrou jamais rendu — ET 5b.h neutralisée | vert | refusé |
| N-E15 | la fiche quittée : la version s’ouvre quand même — ET 5b.h neutralisée | vert | refusé (passation 5) |
| N-E17 | « Mes devis » pas relu après une version faite — ET 5b.h neutralisée | vert | refusé |
| N-O4 | « La nouvelle version est prête » dit d’une version déjà VALIDÉE — ET 5b.h neutralisée | vert | **vert** |
| N-O7 | le geste sans le verrou du devis — ET 5b.h neutralisée | vert | **vert** |
| N-S1 | le rangement de la version jamais lu — ET 5b.i bis neutralisée | vert | refusé (passation 5) |
| N-S2 | le rangement de l’ANCIEN lu au lieu du sien — ET 5b.i bis neutralisée | vert | refusé |
| N-S6 | une lecture ratée posée comme un rangement vide — ET 5b.i bis neutralisée | vert | **vert** |
| N-F3 | la ligne de la version absente de la carte — ET 5b.i bis neutralisée | vert | refusé |
| N-N1 | le bloc de la version SOUS « Pour le remettre » — ET 5b.i bis neutralisée | vert | refusé |
| N-E21 | la fiche sans clé — ET B.4 ter neutralisée | vert | refusé (passation 5) |
| N-R1 | `accepteAvecVersion` jamais affiché — ET 5b.i bis neutralisée | vert | refusé (passation 5) |
| N-E16 | la version ouverte toujours dans la saisie — ET B.4 ter neutralisée | refusé : devis B.4 ; devis D.1 | — |
| N-O8 | la fiche reçoit une fonction qui ne rend rien (geste débranché) — ET B.4 ter neutralisée | vert | refusé |
| N-E16b | la version ouverte comme un brouillon NEUF — ET B.4 ter neutralisée | vert | refusé |
| N-E20 | OP036 à la validation rangé « à réessayer » (dans la chaîne) — ET 5b.l neutralisée | vert | refusé |
| N-E05b | la confirmation : le dernier jour dit « il était valable » — ET 5b.g neutralisée | refusé : devis 5b.g ter | — |
| N-E05 | la confirmation : « il peut encore l’accepter » sur une validité finie — ET 5b.g neutralisée | refusé : devis 5b.g ter | — |
| N-E10 | « (supprimé d’Opus) » sur une lecture ratée — ET 5b.g neutralisée | refusé : devis 5b.g ter | — |
| N-E06 | la confirmation : la promesse sur un devis REFUSÉ — ET 5b.g neutralisée | vert | refusé |
| N-E04 | « Ouvrir » caché sur un ancien ACCEPTÉ — ET 5b.g neutralisée | vert | refusé |
| N-E09 | la phrase reste après « Non » — ET 5b.g neutralisée | vert | **vert** |

## 5. Les vérifications à coller

**Où** : le premier bloc dans `scripts/verifier-devis.mjs`, juste après la
vérification 5b.l (avant l'accolade qui ferme la section « côté application ») ;
le second dans `scripts/verifier-legal.mjs`, juste avant « LA RÈGLE DE
VOCABULAIRE DE 2c-5, sur les trois phrases ».

**Éprouvé** : collés dans un clone, `npm run verifier` rend « Les 60 contrôles
passent » ; puis chaque vert (et les quatorze neutralisations de 5b.h et 5b.i)
reposé par-dessus, un par un :

| la vérification | ce qu’elle refuse |
|---|---|
| 5b.m 1 | O9 |
| 5b.m 2 | F5 |
| 5b.m 3 | N3, N4, X12 |
| 5b.m 4 | D2, X6 |
| 5b.m 5 | R2b |
| 5b.m 6 | X1 |
| 5b.m 7 | C4, C5 |
| 5b.m 8 | X3 |
| 5b.m 9 | N-E12b, N-E13, N-E14, N-E15, N-E17, N-O4, N-O7 |
| 5b.m 10 | N-E11, N-V1, N-V2, N-V3, N-V4, N-V5, N-V6 |
| 5b.m 11 | K1 |
| « nouvelle version » (`verifier-legal`) | la promesse, dans les 17 sections où elle passait |

Aucun vert ne reste, hors BE-11 (L1b, C9).

~~~~js
/* scripts/verifier-devis.mjs */

  /* m. CE QUE LE BANC DE L'ÉCRAN A TROUVÉ AU VERT (30/12/2026,
        `banc-ecran.md`) : neuf défauts posés un par un, que rien de
        `npm run verifier` ne voyait. Une vérification par trou. */
  {
    const arbreM = (f) => ts.createSourceFile(f, lire(f), ts.ScriptTarget.Latest, true, ts.ScriptKind.JSX);
    const imprM = (n, sf) => net5b(impr5b.printNode(ts.EmitHint.Unspecified, n, sf));
    const tousM = (sf, pred) => { const v = []; (function c(n) { if (pred(n)) v.push(n); ts.forEachChild(n, c); }(sf)); return v; };
    const FICm = arbreM('src/screens/FicheDevisValide.js'); const ENTm = arbreM('src/components/EnteteDevis.js');
    const LISm = arbreM('src/screens/DevisScreen.js'); const REPm = arbreM('src/components/ReponseDuDevis.js');
    const styleM = (sf, nom) => tousM(sf, (n) => ts.isPropertyAssignment(n) && ts.isObjectLiteralExpression(n.initializer) && n.name.getText(sf) === nom
      && ts.isCallExpression(n.parent.parent) && /StyleSheet\.create/.test(n.parent.parent.expression.getText(sf))).map((n) => imprM(n.initializer, sf));

    const ATT_M1 = "(devis, depuis) => { ouvertureFiche.current += 1; setOrigineDevis(depuis); setTitreCarteDevis(null); generationReponse.current += 1; "
      + "setReponseFiche(devis && devis.rangement && typeof devis.rangement === 'object' ? { id: devis.id, etat: 'lu', rangement: devis.rangement } : { id: devis.id, etat: "
      + "'lecture', rangement: null }); lireLeRangementDeLaFiche(devis.id, { discret: !!(devis && devis.rangement) }); setDevisValideOuvert({ id: devis.id, numero: "
      + "devis.numero ?? null, objet: devis.objet ?? null, remisLe: devis.remisLe ?? null, etatLu: devis.etat === 'valide' || devis.etat === 'a_ranger' ? devis.etat : null, }); "
      + "setScreen('devisValide'); }";
    verifier('5b.m 1 `poserFicheDuDevis` ENTIÈRE : toute fiche posée relit SON rangement (une version ouverte depuis l’ancien n’en porte pas)',
      net5b(corps5b(sf5b, 'poserFicheDuDevis')) === ATT_M1, net5b(corps5b(sf5b, 'poserFicheDuDevis')).slice(0, 200));

    const [ficheM] = tousM(FICm, (n) => ts.isFunctionDeclaration(n) && n.name && n.name.text === 'FicheDevisValide');
    const PROPS_M = ['devis', 'onSupprime', 'onRevenir', 'aRanger', 'onDocumentRange', 'reponseDuClient', 'onEcrireLaReponse', 'onFaireUneVersion',
      'onOuvrirLaVersion', 'onNouveauDevis'];
    const recusM = ficheM && ficheM.parameters.length === 1 && ts.isObjectBindingPattern(ficheM.parameters[0].name)
      ? ficheM.parameters[0].name.elements.map((e) => e.getText(FICm)) : [];
    const reditsM = ficheM ? tousM(ficheM.body, (n) => (ts.isVariableDeclaration(n) || ts.isParameter(n) || ts.isBindingElement(n) || ts.isFunctionDeclaration(n))
      && n.name && ts.isIdentifier(n.name) && PROPS_M.includes(n.name.text)).map((n) => n.name.text) : ['?'];
    verifier('5b.m 2 la fiche reçoit ses dix paramètres, écrits ici, et n’en redéclare aucun (un rappel masqué laisse un bouton qui ne fait rien)',
      json(recusM.map((x) => x.split(' ')[0])) === json(PROPS_M) && recusM.every((x) => !x.includes(':')) && reditsM.length === 0, json({ recusM, reditsM }));

    const blocM = tousM(ENTm, (n) => ts.isJsxExpression(n) && n.expression && ts.isBinaryExpression(n.expression) && imprM(n.expression.left, ENTm) === 'version.length > 0');
    const remiseM = tousM(ENTm, (n) => ts.isJsxExpression(n) && n.expression && ts.isIdentifier(n.expression) && n.expression.text === 'ligneRemise');
    const STYLES_M = {
      version: '{ backgroundColor: C.surface, borderLeftWidth: 3, borderLeftColor: C.accentTexte, padding: S.md, gap: S.sm, marginBottom: S.md, }',
      versionDe: '{ fontFamily: F.inter6, fontSize: T.corps, color: C.ink, lineHeight: interligne(T.corps) }',
      versionTexte: '{ fontFamily: F.inter, fontSize: T.corps, color: C.ink, lineHeight: interligne(T.corps) }',
    };
    const stylesM = Object.keys(STYLES_M).filter((k) => json(styleM(ENTm, k)) !== json([STYLES_M[k]]));
    verifier('5b.m 3 le bloc « Nouvelle version du devis n° … » : frère de « Pour le remettre » (aucune condition de plus que ses phrases), et ses trois '
      + 'styles, écrits ici (de l’encre sur du blanc)',
    blocM.length === 1 && remiseM.length === 1 && blocM[0].parent === remiseM[0].parent && stylesM.length === 0, json({ blocs: blocM.length, stylesM }));

    const mentionM = tousM(LISm, (n) => ts.isJsxExpression(n) && n.expression && imprM(n.expression, LISm) === '!!mention && <Text style={s.mention} numberOfLines={1}>{mention}</Text>');
    verifier('5b.m 4 la mention d’une carte s’ÉCRIT, brouillon ou validé (`!!mention` seul), parmi les textes de la carte, dans son style écrit ici',
      mentionM.length === 1 && ts.isJsxElement(mentionM[0].parent) && imprM(mentionM[0].parent.openingElement, LISm) === '<View style={s.textes}>'
        && json(styleM(LISm, 'mention')) === json(['{ fontFamily: F.inter6, fontSize: T.petit, color: C.ink, lineHeight: interligne(T.petit), maxWidth: 170, marginTop: S.xs, }']),
      json([mentionM.length, styleM(LISm, 'mention')]));

    const bloqueeM = tousM(REPm, (n) => ts.isJsxExpression(n) && n.expression && imprM(n.expression, REPm) === '!!versionBloquee && <Text style={s.phrase}>{versionBloquee}</Text>');
    let gardeM = bloqueeM.length === 1 ? bloqueeM[0].parent : null;
    while (gardeM && !(ts.isBinaryExpression(gardeM) && gardeM.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken)) gardeM = gardeM.parent;
    verifier('5b.m 5 « Une nouvelle version est en préparation : tant que ce devis est noté accepté… » : sous « Accepté » seulement, en tête de son bloc',
      !!gardeM && imprM(gardeM.left, REPm) === "choix.suite === 'accepte'" && ts.isJsxElement(bloqueeM[0].parent)
        && bloqueeM[0].parent.children.filter((c) => !ts.isJsxText(c) || c.text.trim())[0] === bloqueeM[0], gardeM ? imprM(gardeM.left, REPm) : `${bloqueeM.length} fois`);

    const refsM = tousM(sf5b, (n) => ts.isIdentifier(n) && n.text === 'faireUneNouvelleVersion' && !(ts.isVariableDeclaration(n.parent) && n.parent.name === n))
      .map((n) => (ts.isPropertyAccessExpression(n.parent) ? imprM(n.parent, sf5b)
        : (ts.isJsxExpression(n.parent) && ts.isJsxAttribute(n.parent.parent) ? `${n.parent.parent.name.getText(sf5b)}={…}` : ts.SyntaxKind[n.parent.kind]))).sort();
    verifier('5b.m 6 `faireUneNouvelleVersion` n’est nommée dans OpusApp que par le rappel de la fiche et par ses deux appels à la base : aucun effet, '
      + 'aucune autre porte ne prépare une version', json(refsM) === json(['api.faireUneNouvelleVersion', 'api.faireUneNouvelleVersion', 'onFaireUneVersion={…}']), json(refsM));

    const LEXm = lire('scripts/lire-exports.mjs').replace(/\/\*[\s\S]*?\*\//g, '');
    const listeM = (nom) => (LEXm.match(new RegExp(`${nom} = [\\s\\S]*?\\n\\]`)) || [''])[0];
    verifier('5b.m 7 `lire-exports` cherche le bouton « Préparer la nouvelle version » dans le paquet publié, et la graine de la paire validée comme marque de développement',
      listeM('ORACLES_UTF16').includes(`'${T5.versionOui}'`) && listeM('MARQUES_DE_DEVELOPPEMENT').includes("marque: 'Porte coulissante en applique, fournie et posée'"), 'une marque manque');

    const contrainteM = ERR.messageClair({ code: '23514', message: 'new row for relation "devis" violates check constraint "devis_remplace_check"' }, '');
    verifier('5b.m 8 la phrase de `devis_remplace_check`, en toutes lettres', /un devis n’est pas sa propre nouvelle version\./i.test(contrainteM), contrainteM);

    /* …ET LES SECONDES GARDES : sans elles, 5b.h et 5b.i étaient chacune la
       SEULE vérification de `npm run verifier` devant treize défauts. */
    const ATT_M9 = "async (devisId) => { const ancien = String(devisId); if (!VERROU_DES_DEVIS.prendre(ancien)) return { ok: false, phrase: TEXTES_DE_LA_VALIDATION.gesteEnCours, definitif: false }; "
      + "const ouverture = ouvertureFiche.current; const nouveau = versionsEnRoute.current.get(ancien) || nouvelIdentifiant(); let issue; try { if (!nouveau) issue = { ok: false, definitif: true, phrase: "
      + "TEXTES_DE_LA_REPONSE.versionIdentifiant }; else { versionsEnRoute.current.set(ancien, nouveau); issue = await api.faireUneNouvelleVersion(ancien, nouveau); if (issue && issue.coupure) issue = await "
      + "api.faireUneNouvelleVersion(ancien, nouveau); } } catch (e) { issue = null; } finally { VERROU_DES_DEVIS.rendre(ancien); } if (!issue) issue = { ok: false, coupure: true, phrase: "
      + "TEXTES_DE_LA_REPONSE.versionCoupure }; const faite = issue.ok === true; if (faite || issue.definitif || issue.identifiantPris) versionsEnRoute.current.delete(ancien); const memeFiche = "
      + "ecranRef.current === 'devisValide' && ouvertureFiche.current === ouverture; if (devisLusRef.current && (faite || (issue.coupure && !memeFiche))) chargerDevis(); if (memeFiche) { if (!faite) "
      + "lireLeRangementDeLaFiche(ancien, { discret: true }); return issue; } if (!faite) showErreur(issue.phrase); else showBanner(issue.statut === 'remis' ? TEXTES_DE_LA_REPONSE.plusRecente : "
      + "TEXTES_DE_LA_REPONSE.versionPrete); return { ...issue, quittee: true }; }";
    verifier('5b.m 9 (seconde garde de 5b.h) `faireUneNouvelleVersion` (OpusApp), figée ENTIÈRE', net5b(corps5b(sf5b, 'faireUneNouvelleVersion')) === ATT_M9,
      net5b(corps5b(sf5b, 'faireUneNouvelleVersion')).slice(0, 200));
    const VERm = arbreM('src/components/VersionDuDevis.js');
    const ATT = { zone: 'en_attente', jour: '2031-01-18', fin_validite: '2031-02-09', suite: null, version_plus_recente: null, fait_suite_a: null };
    const fautesG = [];
    const banc = ({ rangement = ATT, rendre = async () => ({ ok: true, id: 'n1', statut: 'brouillon' }) } = {}) => {
      const t = []; const enCours = { current: false };
      const poser = (nom) => (x) => t.push([nom, typeof x === 'function' ? x(null) : x]);
      const retour = { decision: () => {}, annoncer: () => {}, reussite: () => {}, echec: () => {} };
      const noms = ['rangement', 'reponse', 'corpsDeLaVersion', 'setEchec', 'setFeuille', 'setOccupe', 'enCours', 'retour', 'TR', 'onFaire', 'onOuvrir', 'issueDeLaVersion'];
      const valeurs = [rangement, { id: 'D1', etat: 'lu', rangement }, REPONSE.corpsDeLaVersion, poser('echec'), poser('feuille'), poser('occupe'), enCours, retour, T5,
        async (id) => { t.push(['faire', id]); return rendre(); }, (v) => t.push(['ouvrir', v]), REPONSE.issueDeLaVersion];
      const f = (nom) => new Function(...noms, `return (${net5b(corps5b(VERm, nom))});`)(...valeurs);
      return { t, enCours, demander: f('demander'), fermer: f('fermer'), preparer: f('preparer') };
    };
    const dit = (quoi, vrai, x) => { if (!vrai) fautesG.push(`${quoi} : ${json(x)}`); };
    try {
      const a = banc(); a.demander(); dit('« Faire » ouvre la confirmation, sans appel', a.t.some(([n, v]) => n === 'feuille' && typeof v === 'string' && v.includes('09/02/2031')) && !a.t.some(([n]) => n === 'faire'), a.t);
      const b = banc(); b.enCours.current = true; b.fermer(); dit('la croix inerte pendant l’appel', b.t.length === 0, b.t); b.enCours.current = false; b.fermer(); dit('la croix ferme', json(b.t) === json([['feuille', null]]), b.t);
      const c = banc(); await Promise.all([c.preparer(), c.preparer()]);
      dit('deux appuis, UN appel ; la version s’ouvre après la feuille fermée, avec son statut ; le verrou rendu', c.t.filter(([n]) => n === 'faire').length === 1 && json(c.t.at(-1)) === json(['ouvrir', { id: 'n1', statut: 'brouillon' }])
        && c.t.findLastIndex(([n, v]) => n === 'feuille' && v === null) < c.t.length - 1 && c.t.some(([n, v]) => n === 'feuille' && v === null) && c.enCours.current === false, c.t);
      const q = banc({ rendre: async () => ({ ok: true, id: 'n1', statut: 'brouillon', quittee: true }) }); await q.preparer(); dit('la fiche quittée : rien ne s’ouvre', !q.t.some(([n]) => n === 'ouvrir') && q.enCours.current === false, q.t);
      const r = banc({ rendre: async () => ({ ok: false, definitif: true, phrase: 'NON', nouveauDevis: true }) }); await r.preparer(); dit('un refus se dit, définitif', json(r.t.at(-1)) === json(['echec', { phrase: 'NON', definitif: true, nouveauDevis: true }]) && r.enCours.current === false, r.t);
      const l = banc({ rendre: async () => { throw new TypeError('Failed to fetch'); } }); await l.preparer(); const e = l.t.at(-1); dit('une exception se dit comme une coupure, à réessayer', e[0] === 'echec' && e[1].phrase === T5.versionCoupure && e[1].definitif === false && l.enCours.current === false, l.t);
    } catch (e) { fautesG.push(`lève : ${e.message}`); }
    /* les branchements : chaque bouton, sa condition, son geste */
    const boutons = tousM(VERm, (n) => ts.isJsxSelfClosingElement(n) || ts.isJsxOpeningElement(n)).map((n) => {
      const at = Object.fromEntries(n.attributes.properties.filter(ts.isJsxAttribute).map((x) => [x.name.getText(VERm), x.initializer ? (ts.isJsxExpression(x.initializer) ? imprM(x.initializer.expression, VERm) : x.initializer.text) : true]));
      let p = n.parent; while (p && !ts.isJsxExpression(p)) p = p.parent;
      const g = p && ts.isBinaryExpression(p.expression) ? imprM(p.expression.left, VERm) : '';
      return at.onPress || at.onFermer ? [at.label || at.titre, at.onPress || at.onFermer, at.disabled || '', g] : null;
    }).filter(Boolean);
    const ATTENDUS = [
      ['Nouveau devis', 'onNouveauDevis', 'disabled', '!!dit && dit.nouveauDevis'],
      ['Réessayer', 'preparer', 'disabled', "!!dit && !dit.definitif && quoi === 'faire'"],
      ['TR.faireVersion', 'demander', 'disabled', "!dit && quoi === 'faire'"],
      ['TR.ouvrirVersion', '() => onOuvrir(version)', 'disabled', '!!version'],
      ['TR.versionTitre', 'fermer', '', '!!feuille'],
      ['occupe ? TR.versionAttente : TR.versionOui', 'preparer', 'occupe', '!!feuille'],
      ['TR.annuler', 'fermer', 'occupe', '!!feuille'],
    ];
    if (json(boutons) !== json(ATTENDUS)) fautesG.push(`les boutons : ${json(boutons.find((x, i) => json(x) !== json(ATTENDUS[i])) || boutons.length)}`);
    const lu = (() => { const f = tousM(VERm, (n) => ts.isFunctionDeclaration(n) && n.name && n.name.text === 'leRangementDe'); return f.length === 1 ? new Function('rangementLu', `${imprM(f[0], VERm)}; return leRangementDe;`)(REPONSE.rangementLu) : () => '?'; })();
    if (lu(null) !== null || lu({ etat: 'lecture', rangement: null }) !== null || lu({ etat: 'illisible', rangement: ATT }) !== null || !lu({ etat: 'lu', rangement: ATT })) fautesG.push('un rangement pas lu est pris pour lu');
    verifier('5b.m 10 (seconde garde de 5b.i) `VersionDuDevis.js`, ses trois gestes EXÉCUTÉS et ses sept boutons branchés : la confirmation avant tout appel, un '
      + 'seul appel pour deux appuis, la croix inerte, rien ne s’ouvre si la fiche est quittée, « Réessayer » jamais après un refus définitif, le verrou rendu à '
      + 'chaque issue', fautesG.length === 0, fautesG.slice(0, 3).join(' | '));
    verifier('5b.m 11 une réponse de `refaire_devis` sans `statut` : un brouillon (la saisie le relit), jamais une fiche validée',
      (() => { const i = REPONSE.issueDeLaVersion({ data: { id: 'n1', existante: false } }); return i.ok === true && i.statut === 'brouillon'; })());
  }
~~~~

~~~~js
/* scripts/verifier-legal.mjs */

  /* « NOUVELLE VERSION » NE SE LIT QU'À TROIS ENDROITS (banc de l'écran,
     30/12/2026) : une promesse écrite avec d'autres mots que « fait suite »
     passait au vert dans dix-sept sections, dont « Ce qui est interdit » et
     « Fermer son compte ». Une quatrième phrase se décide ici. */
  const ouVersion = tousTextes.flatMap(([titre, t]) => [...t.matchAll(/nouvelles?\s+versions?/giu)].map(() => titre));
  verifier('« nouvelle version » ne se lit que dans « Vos devis », « Ce que nous collectons » et « Combien de temps » (leurs trois phrases)',
    ouVersion.slice().sort().join(' · ') === ['Ce que nous collectons', 'Combien de temps', 'Vos devis'].join(' · '), ouVersion.join(' · ') || 'nulle part');
~~~~

## 6. Ce qui n'a PAS été vérifié

- **l'iPhone** : rien ; Chromium n'est ni iOS ni VoiceOver ;
- la vraie base : rien n'y a été lu ni écrit ; la moitié BASE du banc est dans
  `banc-base.md` (E25, le rang consommé par le jumeau, y est) ;
- `lire-exports` lui-même : C4 et C5 sont jugés sur `npm run verifier` ; les
  quatre exports n'ont pas été refaits ;
- les autres sections de `mesure-devis` (seules les trois « 2c-5b » ont été
  jouées), et `mesure-apercu` ;
- des trente et une neutralisations, quatre ont été jouées dans `npm run
  verifier` entier (N-V3, N-V4, N-E14, N-E15 : vertes) ; les autres, contre les
  dix contrôles qui lisent ces fichiers ;
- les vérifications du §5, si l'on corrige CODE-1, CODE-4 ou ED-2 avant de les
  coller : `faireUneNouvelleVersion` (5b.m 9) et le bloc de l'en-tête (5b.m 3)
  changeront, et leurs formes se recopieront alors dans le même commit.
