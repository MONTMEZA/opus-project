> **Cahier de l'étape M1 de « les trois modèles et le logo » — les trois
> présentations du devis (Épuré, Classique, Compact), sans migration.**
>
> **Archivé le 02/12/2026, à la fin de M1**, avant l'essai sur l'iPhone. Ce
> cahier (v2, écrit le 01/12 sur le dépôt à `7d3ab3d`, après les trois
> critiques adverses du v1 du même jour : la page et le droit, P1 à P20 ; la
> technique et les contrôles, T1 à T6, I1 à I10, m1 à m9, N1 à N14 ;
> l'écran, E1 à E19) a guidé l'étape ; il est versé ici TEL QU'IL A SERVI,
> sans une retouche, sous le trait qui suit cet en-tête. Sa seule question
> (§11.1) a reçu sa réponse APRÈS sa rédaction. **En cas de désaccord, la
> section « Les trois présentations du devis — étape M1 » de CLAUDE.md et le
> code disent vrai.** Ce qui a changé depuis sa rédaction :
>
> - **Q1 a reçu la réponse recommandée, (a)** (01/12) : au début du détail,
>   puis de nouveau au début de chaque zone et de chaque pièce, et avant les
>   options. Le §2.3 vaut tel quel ; la variante (b) n'a pas servi ; la (c),
>   les titres des colonnes en haut de chaque page, reste une étape à part,
>   à essayer après M1.
> - **Ce que la construction a fait autrement**, dit dans chaque compte
>   rendu d'étape (aucun problème de conception) :
>   - étape 0 : `--figer-reference` refuse sur TOUTE page déjà dans le
>     fichier, pas seulement une page d'Épuré (et un cas qui ne se compose
>     plus, une présentation que le gabarit ne rend plus) ; la liste des cas
>     de B.15 est écrite une fois (`lesCasDeB15`) ; l'en-tête de la
>     référence la portait à 29 446 octets, pas les ≈ 26 Ko estimés ; elle
>     lisait les présentations du gabarit par `Reflect.get`, parti dans
>     `2d1ce46` ;
>   - étape 1b : `detailDeLaLigne` est retirée (le §2.4 l'esquissait
>     gardée) : le détail est fait des cases mêmes de la ligne ;
>     « [à compléter : la désignation] » entre aussi dans
>     `marqueursDeLaPage` ; `texteDeLaPage` n'applique `cheminsImprimes`
>     qu'à la famille des cases (il garde le numéro, que les vérifications B
>     lisent) ; `NON_IMPRIMES` devient `CHEMINS_JAMAIS_IMPRIMES` ; B.1
>     vérifie aussi la FORME de `marqueursDeLaPage` ; B.17 a un oracle de
>     plus (« fourniture ET urgence ») ; le cas de B.18 porte une réserve
>     entre deux lignes (ajoutée après le banc) ;
>   - étape 2 : la carte de `.entete-designation` est plus étroite que la
>     ligne du §3.4 (`display`, `vertical-align`, `padding` seulement : la
>     désignation n'a pas de largeur à elle) ; la liste interdite de C.11
>     compte 40 classes, et chaque classe d'Épuré est soit dans la carte,
>     soit interdite ; C.12.4 écrit sa liste de champs en deux parties (six
>     arrivent en tête d'un paragraphe, vingt-six jamais) ; Ec et Ek sont
>     rangés dans `EMPREINTES_VUES_SUR_L_IPHONE` SANS avoir été vus, et une
>     seconde liste, `EMPREINTES_VUES_LE_30_11`, nomme les six qui l'ont
>     été ; le témoin de C.10 a changé (une page d'Épuré qui porte un titre
>     de zone ou de pièce) ; C.5 bis est une section à part, après C.10 ;
>   - étape 3 : `verifier-devis` est modifié (la première instruction de
>     `fermerCarte` arrête désormais la séance de l'aperçu) ;
>     `mesure-apercu` est modifié dès cette étape (sa copie de l'ancienne
>     phrase) ; G.5 et G.6 sont placées juste avant H.2 ; et, sans être un
>     écart, la cible droite s'écrit `!!nom && !!onChoisirPresentation` (un
>     texte vide ne doit pas s'afficher seul) ;
>   - étape 4 : trois trous du banc fermés (S30 : G.6 lit `Option` dans
>     `ui.js` ; S51 : C.2 juge `cheminsImprimes` sur 14 chemins écrits ;
>     S29 : `mesure-apercu` lit le `min-height` calculé des deux cibles) ;
>     **trois attributions du §8 étaient fausses** sans être des trous : S23
>     n'est pas vu par A.6 (il l'est par A.1 et B.15) ; S41 n'est vu par
>     B.15 que tel quel — par le chemin de M2, B.15 ne peut pas le voir, par
>     construction, et c'est H.6 (Ek) qui le refuse ; S48 se joue en deux
>     moitiés : `composerLApercu` est vu par H.6 seul, l'enveloppe web
>     (S48b) par H.2. Et **S26 visait `api.majDevis`, qui n'existe pas**
>     (rejoué en S26a et S26b).
> - **La relecture unique** (quatre angles, un contradicteur par constat :
>   18 constats, aucun grave) a fait fermer trois trous de contrôle par
>   `df57d3c` (CONTROLES-1, -2, -4 : une option avec ses précisions, des
>   textes de 2 000 caractères, les montants des totaux à leur place) : les
>   documents jugés (cas A et cas de `cas-remise`, ceux qui ont une page)
>   sont 280, pas 278 — 840 pages dans les trois présentations (B.15 compose
>   293 cas, dont 13 refus). Des quinze mineurs, CONTROLES-6 est fait par
>   `2d1ce46` (la référence étendue, ci-dessous) ; les quatorze autres sont
>   dans `docs/A-FAIRE.md`, « Après l'étape M1 ». Parmi eux, deux
>   corrections du cahier lui-même : le §3.4 écrit « ≥ 0 » sans borne haute
>   (CONTROLES-5) ; le §6.1 dit la lecture « relâchée » à l'arrêt, ce qui
>   est faux pour une séance qui en remplace une autre (TECHNIQUE-3).
> - **Le point 5 de l'étape 4** (la référence étendue aux trois
>   présentations) a été fait par `2d1ce46`, durci par `e282f1b` après une
>   première épreuve (un trou réel, deux textes faux), puis par `1f87da1`
>   sur les deux remarques d'une seconde épreuve (sur `e282f1b`, aucun
>   trou trouvé) : la
>   référence porte EXACTEMENT les cas que B.15 compose (280 × 3, 840
>   pages), et son en-tête dit que les pages Classique et Compact sont
>   celles de M1, figées le 02/12/2026 sans avoir été vues sur l'iPhone.
>   Changer une page de la référence demande de SUPPRIMER le fichier ET de
>   remettre la constante à `null` dans le même diff ; la constante seule
>   ne suffit pas. Le message de `2d1ce46` se trompe là, et sur PAGE-3,
>   qu'il dit limitée à Classique et Compact : elle changerait aussi Épuré
>   (E1, vue sur l'iPhone).
> - **Le poids** (§7.12, §11.2) : M1 a pris 19 755 octets sur le budget de
>   20 000 (8 048 237 → 8 067 992 ; 8 067 993 après `df57d3c`). La relecture
>   a montré que la taille du `.hbc` n'est pas additive (TECHNIQUE-1 : un
>   seul littéral de tableau ou d'objet peut la déplacer jusqu'à environ
>   ±11 Ko) : la règle « au-delà de 20 000, on s'arrête » ne se juge pas à
>   quelques centaines d'octets près, et rendre le budget indicatif est une
>   décision à prendre par le propriétaire avant M2. Les nombres de pages
>   du §4 et du §11.2 ont été remesurés à l'étape 4 avec les vraies
>   feuilles, et confirmés case par case ; la ligne de 2 000 caractères y
>   mesure 121 / 295 / 120 mm au lieu de 117 / 293 / 94 (pas le même texte ;
>   Classique toujours coupée, les deux autres entières), et la désignation
>   longue 116 caractères, pas 115 (à l'échelle d'iOS, sous Chromium :
>   indicatif).
> - **Les fichiers qu'il cite** (`lot2c/modeles/M1/…`, `v2-mesures/`,
>   `critique-page/`, `critique-tech/`, `critique-ecran/`, `mesures/`, le
>   dossier de travail qu'il nomme en tête et au §13) et les noms des
>   constats (P…, T…, I…, m…, N…, E… de ses critiques ; PAGE-…, ECRAN-…,
>   TECHNIQUE-…, CONTROLES-… de la relecture ; R…, X…, S… des bancs)
>   étaient des documents de travail de la session : ils ne sont pas dans le
>   dépôt. Ses numéros de ligne datent de `7d3ab3d`.
> - **Vérifié avant la copie** : il ne contient aucune donnée personnelle,
>   ni du propriétaire ni d'un tiers (ni nom, ni SIREN ou SIRET, ni numéro
>   de TVA, ni adresse postale ou électronique, ni numéro de téléphone).
>   Aucun caractère invisible ; neuf barres obliques inverses, toutes dans
>   des bouts de code, aucune suivie de « u » et de quatre chiffres
>   hexadécimaux ; copié octet pour octet, sans passer par un outil
>   d'édition.

---

# Cahier v2 — M1 : les trois présentations du devis, sans migration

Étape « les trois modèles de devis et le logo », sous-étape **M1**. Écrit le
01/12/2026 sur le dépôt à `7d3ab3d` (M0 fait : `edf8d51`), après trois
critiques adverses de la v1 : « la page et le droit » (P1 à P20), « la
technique et les contrôles » (T1 à T6, I1 à I10, m1 à m9, N1 à N14),
« l'écran » (E1 à E19). Chaque point est repris ou refusé au §0, avec sa
raison ; les refus et les points discutés ont été vérifiés par moi (code relu
ou mesure refaite), ni sur la foi de la v1, ni sur celle de la critique.

**Ce cahier sert à CONSTRUIRE.** Le §9 donne l'ordre, fichier par fichier ;
les §2 à §7 disent le détail que le §9 cite. Rien n'a été modifié dans le
dépôt ni dans Supabase en l'écrivant.

Notation :

- **LU (fichier:ligne)** — lu dans le dépôt à `7d3ab3d` ;
- **MESURÉ** — mesuré ; les mesures de la v2 sont dans
  `/tmp/claude-0/-home-user-opus-project/a2127d61-1962-51f3-a8e4-0f0b428a2023/scratchpad/lot2c/modeles/M1/v2-mesures/`,
  celles des critiques dans les dossiers `critique-page/`, `critique-tech/`,
  `critique-ecran/` voisins, celles de la v1 dans `mesures/` ;
- **DÉDUIT** — raisonné, non mesuré : à mesurer à la construction.

Les mesures de page sont faites dans Chromium 1243, **à la largeur
d'impression** (638 px = 168,75 mm CSS, `emulateMedia('print')`, PDF à
l'échelle 1,0667 d'iOS) : **indicatives**. Seul l'iPhone fait foi.

Les décisions du propriétaire du 01/12 ne se rediscutent pas : trois
présentations ; **Classique** (le logo au centre — en M2 —, un tableau à
colonnes quantité · prix à l'unité · TVA · total, des TRAITS, jamais de
fond) ; **Épuré** (la page d'aujourd'hui, le logo en haut à gauche en M2) ;
**Compact** (le détail plus serré, les textes de loi entiers) ; Épuré par
défaut, **identique au caractère près** (les empreintes de B.15 et les six de
l'iPhone — E1 `eca09b1c`, E5 `329616fc`, E60 `3c820a3c`, Eu `57b90ad1`, En
`eb09f397`, tampon `04bea5c4` — restent valables) ; le choix une fois dans
« Mon entreprise » (M2) ; l'aperçu permet d'ESSAYER sans rien écrire (M1) ;
le logo privé, en PNG ou JPEG (M2) ; la bande de chantier sur les trois.

---

## 0. Ce qui a changé depuis la v1, et pourquoi

| point | verdict | ce que fait la v2 | § |
|---|---|---|---|
| P1 — les intitulés ne sont tenus à leurs colonnes par rien | repris | C.5 lit la rangée d'intitulés case par case : ordre des classes, texte de chaque case = la clé de même nom de `intitules` (lue dans le document ET écrite en toutes lettres) ; C.11 exige, colonne par colonne, la même largeur horizontale (largeur + retraits + trait) pour l'intitulé et la case ; deux sabotages (S50, S52) | §7.4, §7.6 |
| P2 — « Total » et « TVA » aveuglent l'ordre de C.9 et deux témoins | repris, correction (a) | l'ordre de C.9 repère les totaux par la STRUCTURE (le premier nœud de texte sous `table.totaux`) ; `verifier-mentions` §7 cherche un témoin `ou: 'totaux'` dans le texte des tables des totaux et de TVA seulement ; sabotage S53. La variante (b) « Taux de TVA » n'est pas retenue : « TVA » est le mot de la décision du 01/12 ; la question va à l'iPhone (§12, q. 6) | §7.5, §7.11 |
| P3 — B.17 est une tautologie | repris | B.17 tel qu'écrit est retiré ; B.17 devient des ORACLES en toutes lettres des `cases` (unités, « sans TVA », fourniture, urgence, offerte, sans taux, franchise, ligne incomplète) et une lecture du code (`detail` n'est affecté que par `assemblerLeDetail`) ; S16 réattribué (B.9, B.17 nouveau) ; sabotage S54 | §2.4, §7.3 |
| P4 = T1 — B.1 refuse les nombres et les booléens | repris, **par la forme de T1** | plus aucun indice ni booléen : `intitules` est posé SUR la ligne qu'il précède ; B.1 ne gagne que `marqueursDeLaPage` dans sa liste de clés. La forme de P4 (une ENTRÉE `intitules` du décompte) n'est pas prise : le gabarit d'aujourd'hui LÈVE sur un genre inconnu (LU devis-html.js:437), il aurait fallu le faire apprendre d'abord ; une clé sur une ligne, il l'ignore (LU devis-html.js:266-273) | §2.2 |
| P5 — TECH-4 et le libellé de l'acompte | repris | TECH-4 ne change QUE `p()` ; les nœuds colorés se jugent par un oracle indépendant (les `<p>` qui commencent par « [ », moins les saisies) ; le libellé « [à compléter : acompte ou arrhes] … » des totaux reste noir (E1 ne bouge pas), noté pour `docs/A-FAIRE.md` ; C.12.4 prouve d'abord que le texte tapé est en tête d'un nœud | §5, §7.7 |
| P6 — Compact écrit n'est pas Compact mesuré | repris, **vérifié** | MESURÉ (`v2-mesures/compact34.json`, `compact46.json`) : `.titre-somme` à 34 mm met CHAQUE sous-total sur deux lignes et « 60 lignes » reste à 7 pages ; Compact garde 46 mm et 40 mm, seuls les retraits changent ; le tableau est refait avec la feuille ÉCRITE dans ce cahier (`v2-mesures/variantes.mjs`) : 4 / 4 / 6 / 3 / 2. Règle : un tableau de mesure se fait avec la feuille du cahier, comparée ligne à ligne | §4.2 |
| P7 — désignation et détail à la même taille | repris, vérifié | la désignation reste à 9 pt dans Compact (MESURÉ : mêmes pages, `compact9`) | §4.2 |
| P8 — une ligne de Classique peut dépasser une page | repris | dit ; mesuré par `mesure-apercu` (une désignation de 2 000 caractères dans les trois) ; question facultative à l'iPhone ; aucune parade construite en M1 (une parade se propose, elle ne se décide pas ici) | §4.3, §7.9, §11.2 |
| P9 — la palette permet un détail illisible | repris, **plus fort** | une présentation n'écrit aucune `color` (ni ne change, ni n'ajoute) : les déclarations `color` d'Épuré restent telles quelles | §3.4 |
| P10 — aucun témoin du décompte détaillé dans Classique | repris | `verifier-mentions` §7, Classique : la première ligne chiffrée a, dans sa rangée, la quantité et le prix unitaire du document, et des intitulés avant elle | §7.11 |
| P11 — Q1 posée sur une prémisse fausse | repris | Q1 réécrite, avec (a) « chaque zone ET chaque pièce » (MESURÉ gratuit : 7 pages, 9 avec de vraies désignations), sans jargon, et la phrase sur les anciens devis ; (c) dit « probablement impossible, non vérifié » | §11 |
| P12 — largeurs mesurées à la mauvaise largeur | repris | les largeurs sont refaites en boîte de CONTENU (`box-sizing` par défaut, gardé) à 168,75 mm : désignation ≈ 52 mm au réel, ≈ 68 mm en franchise | §4.3 |
| P13 — « m linéaires » sur deux lignes | repris, vérifié | Quantité à **26 mm** : MESURÉ, plus aucune quantité de « 60 lignes » sur deux lignes ; « sans TVA » tient dans 14 mm | §4.3 |
| P14 — Classique coûte des pages sur de vraies désignations | repris | dit au propriétaire (§11.2) : « 60 lignes » à désignations de 115 caractères, Épuré 8, Compact 7, Classique 9 (MESURÉ) | §4.3, §11.2 |
| P15 — Q2 (b) contredit B.9 | repris | **Q2 retirée** : « HT » dans chaque case découle de B.9 (au réel, tout montant hors des totaux dit HT ou TTC), ce n'est pas un choix | §11 |
| P16 — Classique en franchise jamais vu sur l'iPhone | repris | dit ; `mesure-apercu` porte un cas en franchise ; aucun exemple de plus (la décision : aucun bouton de plus) | §7.9, §10 |
| P17 — C.6, C.7, C.8 hors de la boucle | repris | bouclés sur les trois | §7.5 |
| P18 — « ligne chiffrée » et l'ambiguïté de « TVA » | repris | la règle dit « la première entrée de genre `ligne` » ; oracle B.18 sur un cas à deux zones ; « TVA » → question à l'iPhone | §2.3, §7.3 |
| P19 — sous-totaux de Classique à 33 mm | repris, vérifié | `.titre-somme` garde 46 mm dans Classique (non modifiable, §3.4) | §4.3 |
| P20 — titres centrés, options, présentation inconnue | repris | titres de zone et de pièce centrés dans Classique (MESURÉ : aucune page de plus), question à l'iPhone ; « le détail et les options » se serrent dans Compact, dit ; `devisHtml` LÈVE sur une présentation inconnue | §3.1, §4 |
| T1 | repris | voir P4 | §2.2 |
| T2 — trois listes « ne s'imprime pas » | repris | une FONCTION du contrôle, `cheminsImprimes(chemin, presentation)`, écrite en toutes lettres, lue par C.9 et les deux tests de C.2 dans chaque présentation ; les vérifications B jugent la vue d'Épuré ; B.9 l'union | §2.5, §7.2 |
| T3 — S19 et les intitulés mal placés passent | repris | B.18, oracle de placement écrit dans le contrôle ; C.5 par POSITION ; sabotages S19, S38 | §7.3, §7.4 |
| T4 — attributions fausses | repris pour les attributions ; **la méthode refusée dans sa forme** | le tableau est rejugé (S8, S14, S16, S19, S27). « Éprouvée seule, les autres neutralisées » n'est pas retenu : neutraliser les autres vérifications demande de récrire le contrôle pour chaque sabotage (un risque d'erreur de plus par sabotage). La règle de la v2 : la vérification nommée doit figurer **parmi les ✘** du passage, aux deux passes. Elle aurait suffi à attraper les quatre fausses attributions de la v1 (aucune des vérifications nommées n'aurait été ✘) | §8 |
| T5 — `--remplacer-epure` ouvre la porte | repris | plus de `--remplacer-epure` ; le fichier de référence est protégé par son SHA-256 écrit en dur ; MESURÉ par la critique (instrumentation de `p()`) : les 40 textes qui passent par `p()` en commençant par « [ » sont des marqueurs d'Opus — TECH-4 bien fait ne change aucune page d'Épuré | §5.3, §7.1 |
| T6 — `font-size` en `em` | repris | dans une règle d'une présentation, `font-size` en `pt` seulement, au moins 8,5 ; et la cascade de C.10 mesure chaque nœud du détail (au moins 8,5 pt, visible) | §3.4, §7.5 |
| I1 — le poids | repris | budget M1 : **20 000 octets**, MESURÉ deux fois (après le gabarit, après l'écran) ; au-delà, on s'arrête et on demande ; la liste des sélecteurs permis vit dans le contrôle seulement, jamais dans le paquet | §7.12 |
| I2 — 15 marqueurs ne passent pas par `poser()` | repris | la liste MESURÉE des sources est écrite ; la règle : par le GENRE (`quoi` non vide), identité ET mentions | §5.2 |
| I3 — figer aussi Classique et Compact sans logo | repris | le fichier de référence est étendu aux trois présentations au DERNIER pas de M1, sans pouvoir changer Épuré | §7.1, §9 |
| I4 — B.15 sur tous les `html*` | repris | boucle sur chaque clé qui commence par `html` ; sabotage S41 | §7.3 |
| I5 — une colonne « TVA » en franchise | repris | B.9 juge l'UNION de ce que les trois présentations impriment ; C.5 exige `col-tva` et `entete-tva` si et seulement si `intitules.tva` ; sabotage S39 | §7.3, §7.4 |
| I6 — ce qui manque à la liste bornée | repris (1 plus fort, voir P9) | une carte FERMÉE, par présentation et par sélecteur, des propriétés qui peuvent changer ; toute autre déclaration d'Épuré gardée à sa valeur ; la largeur n'est pas modifiable dans Compact ; les largeurs de Classique en toutes lettres ; intitulés = colonnes | §3.4 |
| I7 — les formes figées de H.3 et H.4 | repris **autrement** | `ouvrirApercu` et `ouvrirExemple` NE CHANGENT PAS (vérifié : H.3 fige la première entière, H.4 la signature de la seconde) ; deux gestes NOUVEAUX à côté, dont la forme est écrite en toutes lettres ; les seules formes figées qui changent (la balise `<CarteApercu>`, les deux enveloppes, l'appel de `phrasesDeLApercu`) sont écrites ici | §6.5, §7.8 |
| I8 — changer pendant une fabrication | repris, et **en partie dissous** | la cible « Présentation » n'existe qu'à l'état prêt (ou web) : aucun choix pendant la fabrication de cette séance (vérifié : `ApercuDevis.js:85-93`, l'attente n'a pas de rangée). Le reste — deux appuis, une séance remplacée — est tenu par la séance elle-même (`dansLaPresentation`) | §6.1 |
| I9 — Ec et Ek figés sur un défaut | repris | H.6 : chaque exemple à une ligne au moins a une page Classique ≠ Épuré, avec `colonnes-entete` et `col-quantite`, et une page Compact ≠ Épuré ; les enveloppes lues | §7.8 |
| I10 — le plafond de 30 s n'existe pas | repris | retiré du cahier (rien ne le tenait) ; estimé ≈ 14 s par la critique (DÉDUIT) ; les sections gardent leur délai de 20 s | §7.10 |
| m1 | repris en partie | B.17 remplacé (P3) ; la « propriété de page » proposée (les cases réassemblées = le `.detail` d'Épuré) est **refusée** : les deux pages viennent des mêmes `cases`, elle serait encore vraie par construction ; C.5 tient la place des cases | §7.3 |
| m2 | repris | à l'étape 0, S2 se pose dans `detailDeLaLigne` | §9 |
| m3 | repris | C.11 lit la feuille par accolades, saute les `@font-face` | §7.6 |
| m4 — le sous-total à 1 mm de la colonne Total | **refusé**, vérifié | LU devis-html.js:184-190 : `.titre-somme` et `.ligne-montant` sont `text-align: right` et n'ont AUCUN retrait à droite ; leurs bords droits sont le bord du tableau. Les 3 mm ou 2 mm sont à GAUCHE : ils ne déplacent pas le texte aligné à droite | — |
| m5 | repris | « la première entrée `ligne` » (B.18) | §2.3 |
| m6 | repris | l'ensemble des marqueurs est un paramètre de `p()`, jamais un état du module | §5.2 |
| m7 | repris | les comptes s'écrivent `3 × PAGES.length`, jamais un nombre | §7.5 |
| m8 | repris | `S`, `T`, `R`, `TOUCHE` ; le dépliant réutilise `Option` (aucun nombre à la main) | §6.4 |
| m9 | repris | les noms `cases` et `intitules` (vérifié : libres dans `src/lib/document-devis.js` et les contrôles ; `colonnes` est pris deux fois) | §2.2 |
| N1 à N14 | repris | au banc, §8 (N8 fondu dans S22, N9 dans S46) | §8 |
| E1 — « Enregistrement… » après « rien n'est enregistré » | repris, correction (a) | un choix RÉUTILISE la lecture du geste d'ouverture (`dansLaPresentation`) : ni enregistrement, ni lecture, une étape nouvelle « Présentation « Classique »… », le MÊME instant de composition — le contenu est le même par construction, et le choix marche sans réseau | §6.1 |
| E2 — `accessibilityState` n'arrive pas au navigateur | repris, vérifié | `react-native-web` 0.21.2 ne lit `accessibilityState` que pour `disabled` ; `Option` déménage dans `ui.js` et sert au dépliant ; `aria-checked`, `aria-expanded`. Correction de la critique : **trois** fichiers importent `Option` (`FicheAssurance`, `FicheLieuDepot`, `FicheSousTraitant`), pas quatre — `MonEntreprise.js` ne l'importe pas (vérifié, `grep`) | §6.4, §6.6 |
| E3 — une séance sans corps jamais arrêtée | repris **autrement** | la garde vit dans la SÉANCE : une séance arrêtée ou déjà remplacée ne rend aucun successeur, et rendre un successeur ARRÊTE la séance (son fichier effacé) ; plus `carteRef` et un arrêt dans `fermerCarte`. Pour les exemples, la fenêtre « fermer dans le même instant que choisir » reste ouverte, dite | §6.1, §6.5 |
| E4 — deux sources, et la clé à l'écran | repris | le corps lit `etat.presentation` seulement ; `nomDeLaPresentation(cle)` rend `null` pour une clé inconnue ; la phrase est omise sans nom | §6.2 |
| E5 — la hauteur de la rangée | repris | `paddingVertical: S.xs` au plus, `flexShrink` ; mesure : 45 ± 0,5 points, comme aujourd'hui | §6.3, §7.9 |
| E6 — les textes | repris, sauf un mot | les textes proposés, sauf « et beaucoup de blanc » pour Épuré (rien ne le mesure) ; `presentationPlusTard` retirée ; « Mon entreprise » et « logo » refusés dans ces textes | §6.2 |
| E7 — « rien n'est écrit » laissé « à défaut » | repris | compteur `window.__opusEcritures` sur le crochet qui existe déjà (vérifié : `mesure-apercu.mjs:516`, `PAUSE_ECRITURE_DEMO`, `api.js:3458`) et `localStorage` comparé | §7.9 |
| E8 — aucune question sur l'écran à l'iPhone | repris | §12 | §12 |
| E9 à E12 | repris | chevron et indice ; textes dans l'oracle de H.2 ; un refus n'offre pas « Épuré » (dit) et `presentation_inconnue` rend « Revenir » ; l'attente nomme la présentation | §6 |
| E13 — S27 mal attribué | repris | S27 : G (la clé change dans le geste) et `mesure-apercu` (après le choix, le cadre, pas la liste) | §8 |
| E14 — H.4 et `(fonction)` | **dissous** | `ouvrirExemple` ne change pas (§6.5) : H.4 garde sa forme | §6.5 |
| E15 à E19 | repris | les 60 % sur la carte seulement ; texte agrandi dit ; dépliant atteignable à 320 × 568 ; Android dit ; fermer pendant une fabrication dit | §6.7, §7.9, §12 |

---

## 1. Ce que M1 construit, et ce qu'il ne construit pas

### 1.1 Ce que M1 construit

1. **Trois présentations de la page A4**, fabriquées par le même gabarit
   (`src/lib/devis-html.js`) à partir du MÊME document :
   - **Épuré** : la page d'aujourd'hui, au caractère près ;
   - **Classique** : le détail des travaux et les options en tableau —
     Désignation · Quantité · Prix unitaire · TVA (au réel seulement) · Total —
     séparés par des traits, jamais de fond ; les titres de zone et de pièce
     centrés ; les intitulés au début du détail, de chaque zone, de chaque
     pièce et des options (selon Q1) ;
   - **Compact** : le détail et les options plus serrés (le détail gris sur la
     ligne de la désignation, des retraits plus courts, des titres à 9 pt) ;
     **le droit au point près**.
2. **Dans l'aperçu** (la carte de la saisie et l'écran des exemples), une
   seconde cible « Présentation / Épuré › » dans la rangée « Ce que montre cet
   aperçu » ; elle déplie, À LA PLACE du document, trois `Option` ; un appui
   refait la page dans la présentation choisie, **sans rien écrire, sans
   relire, sans réseau**.
3. **TECH-4** : un texte rendu par `p()` se colore en orange parce que la
   composition l'a posé comme marqueur, plus parce qu'il commence par « [ ».
4. **`Option` déménage dans `src/components/ui.js`**, au pixel près.
5. **Les gardes** (§7) et le banc (§8).

### 1.2 Ce que M1 ne construit PAS

- **aucun logo** : ni fichier, ni espace `logos`, ni élément d'image, ni règle
  CSS, ni place réservée ;
- **aucune colonne, aucune migration, aucune écriture en base** ;
- **aucun choix enregistré** : chaque ouverture de l'aperçu repart d'Épuré, et
  l'écran le dit (§6.2) ; ni `AsyncStorage`, ni `localStorage` ;
- **l'instantané ne change pas de forme** : `VERSION_INSTANTANE` reste 2,
  `supabase/champs-instantane.json` reste à 146 chemins (la présentation est un
  paramètre de séance, §6.1 : un essai ne devient jamais un fait du devis) ;
- ni les marges, ni le tampon, ni les polices, ni la palette ;
- **aucun module natif, aucune reconstruction** : sur le PC, `git pull` puis
  `npx expo start -c`.

### 1.3 La règle du logo, pour M2 (gardée de la v1)

La page d'un devis SANS logo reste celle de M1, au caractère près, dans les
TROIS présentations : l'élément du logo n'est émis que si le document porte un
logo ; **ses règles CSS ne s'ajoutent à la feuille que si le document porte un
logo** (une règle de plus dans la feuille d'Épuré changerait toutes les
empreintes) ; M2 ouvre `img` et `src` étroitement dans C.3 (une adresse `data:`
PNG ou JPEG) ; le fichier de référence (§7.1), étendu aux trois présentations à
la fin de M1, tient cette règle à travers M2.

---

## 2. Le document : ce que la composition pose de nouveau

### 2.1 La règle : la composition est UNIQUE, la présentation vit dans le GABARIT

L'instantané → `documentDuDevis` → `devisHtml(document, polices, presentation)`
→ `expo-print` → le tampon (LU src/lib/composition-apercu.js:90-102). Tout ce
qui s'imprime vient du document (C.9) ; le droit est composé une fois, ses blocs
et leur ordre ne dépendent pas de la présentation ; les faits de l'écran non
plus. Le mot du code est **`presentation`** (« modèle » est pris deux fois dans
`document-devis.js`).

### 2.2 Trois clés nouvelles, sans aucun nombre ni booléen (T1, P4, m9)

| clé | où | forme | imprimée par |
|---|---|---|---|
| `cases` | chaque entrée de genre `ligne` de `decompte`, et chaque élément de `options.lignes` | `{ quantite, prixUnitaire, tva, precisions }`, chaînes ou `null` | Classique seulement |
| `intitules` | les SEULES lignes devant lesquelles Classique pose la rangée d'intitulés (§2.3) ; absente des autres | `{ designation: 'Désignation', quantite: 'Quantité', prixUnitaire: 'Prix unitaire', tva: 'TVA' ou null, total: 'Total' }` | Classique seulement |
| `marqueursDeLaPage` | la racine du document | un tableau de chaînes, trié par l'ordre des unités de code (`a < b`, jamais `localeCompare`, qui dépend du moteur), sans doublon | rien : c'est une liste de textes que la page imprime AILLEURS (§5) |

- `intitules.tva` vaut `'TVA'` **si et seulement si le régime est réel**
  (la colonne existe même pour une ligne sans taux, dont la case reste vide) ;
  `null` en franchise et au régime non déclaré.
- **B.1** : la liste fermée des clés de la racine gagne `marqueursDeLaPage`, et
  rien d'autre (LU verifier-apercu.mjs:1090-1094). Aucune autre règle de B.1 ne
  change : les nouvelles valeurs sont des chaînes et des `null`.
- Les noms : `colonnes` est déjà pris DEUX fois dans le document, et imprimé
  (`totaux.tableau.colonnes`, `signatures.colonnes`) ; `cases` et `intitules`
  sont libres (vérifié, `grep` sur `src/lib/` et `scripts/`).

### 2.3 La place des intitulés (réponse recommandée à Q1)

Une fonction de `document-devis.js` pose `intitules` sur :

1. la **première entrée de genre `ligne`** du décompte (pas « la première ligne
   chiffrée » : une ligne incomplète a ses cases vides, elle a quand même besoin
   de ses intitulés — P18, m5) ;
2. la première entrée de genre `ligne` qui suit **chaque entrée `zone` ou
   `piece`** (une `reserve` entre les deux ne compte pas) ;
3. la **première ligne des options**.

Si le propriétaire répond (b) à Q1, le point 2 devient « qui suit chaque entrée
`zone` » : une ligne dans la composition, une ligne dans l'oracle B.18 (§7.3).
Le décompte vide (`decompteVide`) n'a aucune ligne, donc aucun intitulé.

### 2.4 Le détail d'Épuré, fait des cases (étape 1a)

```js
// document-devis.js — étape 1a : AUCUNE chaîne du document ne change
function casesDeLaLigne(l, reel) {
  const q = milliemesLisibles(l.quantite_milliemes); const u = UNITES_IMPRIMEES[l.unite];
  const quantite = q && u ? nombreSurLePapier(Number(l.quantite_milliemes) / 1000, u.singulier, u.pluriel, q) : q;
  const prix = centimesLisibles(l.prix_unitaire_centimes);
  const chiffree = !!(quantite && prix);
  let tva = null;
  if (reel && l.taux_tva_centiemes != null) { const taux = tauxLisible(l.taux_tva_centiemes); tva = taux || 'sans TVA'; }
  const precisions = [];
  if (l.fourniture_non_comprise === true) precisions.push('fourniture non comprise');
  if (l.urgence === true) precisions.push(DETAIL_URGENCE);
  return {
    quantite: chiffree ? quantite : null,
    prixUnitaire: chiffree ? `${prix}${reel ? `${NBSP}HT` : ''}` : null,
    tva,
    precisions: precisions.length ? precisions.join(' · ') : null,
  };
}
function assemblerLeDetail(c) {
  const morceaux = [];
  if (c.quantite && c.prixUnitaire) morceaux.push(`${c.quantite} × ${c.prixUnitaire}`);
  if (c.tva) morceaux.push(c.tva === 'sans TVA' ? 'sans TVA' : `TVA ${c.tva}`);
  if (c.precisions) morceaux.push(c.precisions);
  return morceaux.join(' · ');
}
function detailDeLaLigne(l, reel) { return assemblerLeDetail(casesDeLaLigne(l, reel)); }
```

Esquisse : la construction reprend EXACTEMENT les conditions et les espaces de
`detailDeLaLigne` d'aujourd'hui (LU document-devis.js:349-365 ; relu par la
critique technique condition par condition : équivalent). **La preuve est B.15
vert SANS `--figer`, `VERSION_COMPOSITION` toujours 3.** `assemblerLeDetail` et
`casesDeLaLigne` ne sont PAS exportés (le contrôle n'en a pas besoin : il juge
le document, §7.3).

### 2.5 Ce que chaque présentation imprime : `cheminsImprimes` (T2)

Une fonction du CONTRÔLE (`verifier-apercu`), écrite en toutes lettres, jamais
importée du code :

| chemin du document | Épuré | Compact | Classique |
|---|---|---|---|
| ce que C.9 exclut aujourd'hui (`avisEcran`, `marqueursVus`, `numeroAffiche`, `numero.libelle`, `numero.prefixe` — LU verifier-apercu.mjs:2945) | non | non | non |
| `marqueursDeLaPage[…]` | non | non | non |
| `decompte[i].detail`, `options.lignes[j].detail` | oui | oui | **non** |
| `…cases.quantite`, `…cases.prixUnitaire`, `…cases.tva` | non | non | **oui** (non vides) |
| `…cases.precisions` | non | non | **oui** (dans `div.detail`, sous la désignation) |
| `…intitules.*` (non vides) | non | non | **oui** |
| tout le reste | oui | oui | oui |

Le chemin des cases et des intitulés se reconnaît par une expression régulière
ANCRÉE : `/^(decompte|options\.lignes)\[\d+\]\.(cases|intitules|detail)(\.|$)/`
— jamais par le mot `colonnes`, jamais par `includes` (N14).

Qui s'en sert :

- **C.9** et **les deux tests de C.2** (les champs empoisonnés, le « gabarit
  seul »), dans CHACUNE des trois présentations ;
- **les vérifications B** (B.6, B.8, B.10, B.12 bis, B.13, B.14, B.16, et H.4
  qui lit `texteDeLaPage`) jugent **la vue d'Épuré** :
  `HORS_DE_LA_PAGE` gagne `marqueursDeLaPage`, et `texteDeLaPage(d)` filtre par
  `cheminsImprimes(chemin, 'epure')` (sans cela, B.6 compte chaque marqueur deux
  fois : MESURÉ par la critique, « 20 au lieu de 10 ») ;
- **B.9** juge **l'UNION** des chaînes que les trois présentations impriment
  (I5).

---

## 3. Le gabarit

### 3.1 La signature

`devisHtml(document, polices, presentation = PRESENTATION_PAR_DEFAUT)` ;
`PRESENTATIONS = Object.freeze(['epure', 'classique', 'compact'])` et
`PRESENTATION_PAR_DEFAUT = 'epure'` exportés. **Une présentation inconnue
LÈVE** (« mieux vaut pas d'aperçu qu'un aperçu faux », la règle du gabarit,
P20). UNE seule `<style>`, comme aujourd'hui.

`composerLApercu(donnees, maintenant, polices, options = {})` : `options.presentation`
(défaut Épuré) ; une présentation inconnue rend `{ ok: false, raison:
'presentation_inconnue' }` sans appeler `devisHtml` ; le résultat porte
`presentation`.

### 3.2 La feuille : celle d'Épuré, et des substitutions À LEUR PLACE

1. Le tableau `STYLE` d'aujourd'hui (LU devis-html.js:155-231) est renommé
   `REGLES_EPURE`, **sans un caractère changé**. (Si un contrôle nomme `STYLE`,
   il suit le nouveau nom dans le même commit, en le disant.)
2. `REMPLACEMENTS = { epure: {}, classique: { '<sélecteur>': '<règle entière>' },
   compact: { … } }` et `AJOUTS = { epure: [], classique: [ … ], compact: [ … ] }`.
3. `feuilleDe(p) = REGLES_EPURE.map((r) => REMPLACEMENTS[p][selecteurDe(r)] ?? r).concat(AJOUTS[p]).join('\n')`,
   où `selecteurDe(r)` est le texte avant ` {`. Les trois feuilles sont
   calculées UNE fois au chargement du module (`FEUILLES`).
4. `feuilleDe('epure') === REGLES_EPURE.join('\n')` : la feuille d'Épuré est
   celle d'aujourd'hui par construction (MESURÉ par la critique technique sur
   son prototype : 4 812 caractères, page inchangée).
5. Une règle par sélecteur dans une présentation : jamais un groupe
   (`a, b { … }`), pour que C.11 compare règle à règle.

### 3.3 La ligne de Classique

```html
<!-- la rangée d'intitulés, seulement devant une ligne qui porte `intitules` -->
<div class="colonnes-entete"><div class="entete-designation">Désignation</div><div class="entete-quantite">Quantité</div>
  <div class="entete-prix">Prix unitaire</div>[<div class="entete-tva">TVA</div>]<div class="entete-montant">Total</div></div>
<div class="ligne">
  <div class="ligne-texte"><div class="designation">…</div>[<div class="detail">precisions</div>][<div class="marqueur">…</div>…]</div>
  <div class="col-quantite">12,5 m²</div><div class="col-prix">45,00 € HT</div>[<div class="col-tva">10 %</div>]
  <div class="ligne-montant">562,50 € HT</div>
</div>
```

- `entete-tva` et `col-tva` : émis **si et seulement si** `intitules.tva` (pour
  la rangée) — c'est-à-dire au réel ; dans les lignes, `col-tva` est émis au
  réel même vide.
- **Une case vide reste émise, vide** (`<div class="col-quantite"></div>`) : les
  traits restent continus.
- **La rangée d'intitulés et la ligne qui la porte forment UN morceau** pour
  `grouper` (LU devis-html.js:315-332) : elles ne se séparent jamais, et un titre
  qui précède reste avec elles. Les réserves restent pleine largeur, sans
  colonnes.
- Chaque texte passe par `echapper` (N6) ; aucun texte n'est écrit par le
  gabarit (S14).
- Épuré et Compact rendent la ligne d'aujourd'hui (`designation`, `detail`,
  marqueurs, `ligne-montant`) et ignorent `cases` et `intitules`.
- La présentation et l'ensemble des marqueurs passent par PARAMÈTRES (`ligne(l,
  contexte)`), jamais par un état du module (m6).

### 3.4 Ce qu'une présentation a le droit d'écrire (I6, P9, T6)

Une **carte fermée**, écrite en toutes lettres dans `verifier-apercu`
SEULEMENT (I1 : elle n'a rien à faire dans le paquet), que C.11 applique à la
feuille rendue :

| présentation | sélecteur | propriétés qui peuvent CHANGER ou s'AJOUTER | valeurs permises |
|---|---|---|---|
| Compact | `.titre-zone`, `.titre-piece` | `margin`, `font-size` | marges ≥ 0 en mm ; taille en pt ≥ 8,5 |
| Compact | `.titre-nom`, `.titre-somme`, `.ligne-texte`, `.ligne-montant`, `.reserve` | `padding` | ≥ 0, en pt ou mm |
| Compact | `.detail` | `display`, `padding` | `inline` ; ≥ 0 |
| Compact | ajout `.designation` | `display` | `inline` |
| Classique | `.titre-nom` | `text-align` | `center` |
| Classique | `.ligne-texte` | `padding` | ≥ 0 |
| Classique | `.ligne-montant` | `width`, `padding`, `font-size`, `border-left` | `33mm` exactement ; ≥ 0 ; `8.5pt` ; `0.5pt solid` + le filet |
| Classique | ajouts `.col-quantite`, `.col-prix`, `.col-tva` | `display`, `vertical-align`, `text-align`, `width`, `padding`, `font-size`, `font-variant-numeric`, `border-left` | `table-cell`, `top`, `right`, **`26mm`, `33mm`, `14mm` exactement**, ≥ 0, `8.5pt`, `tabular-nums`, `0.5pt solid` + le filet |
| Classique | ajout `.colonnes-entete` | `display`, `width`, `table-layout`, `margin`, `border-bottom`, `font-size`, `font-weight`, `break-after`, `page-break-after` | `table`, `100%`, `fixed`, ≥ 0, `0.75pt solid` + l'encre, `8.5pt`, `700`, `avoid`, `avoid` |
| Classique | ajouts `.entete-designation`, `.entete-quantite`, `.entete-prix`, `.entete-tva`, `.entete-montant` | `display`, `vertical-align`, `text-align`, `width`, `padding`, `border-left` | `table-cell`, `bottom`, `right`, la largeur de SA colonne, ≥ 0, `0.5pt solid` + le filet |

Et, pour toutes les règles d'une présentation :

- **toute déclaration de la règle d'Épuré qui n'est pas dans la carte est
  GARDÉE, à sa valeur** (comparées comme un ensemble de déclarations) : ni
  `overflow-wrap`, ni `table-layout`, ni les `break-*`, ni `color` ne peuvent
  se perdre (N7) ;
- **aucune `color`** n'est changée ni ajoutée (P9, plus fort que la
  correction proposée) ;
- `font-size` en **`pt` seulement** (ni `em`, ni `%`), au moins 8,5 (T6) ;
- `display` jamais `none` ; aucune valeur négative ;
- ni `line-height`, ni `letter-spacing`, ni `white-space`, ni `position`, ni
  `visibility`, ni `box-sizing`, ni `background*` ;
- **aucun sélecteur hors de la carte** : ni élément, ni `*`, ni `:`, ni
  combinateur, ni `@` — et aucune classe du droit, de l'en-tête, des totaux,
  `.marqueur`, `.garde-ensemble`, `.a-venir-decompte` (une liste interdite en
  toutes lettres, C.11.4) ;
- **chaque intitulé a la largeur HORIZONTALE totale de sa colonne** (largeur +
  retrait gauche + retrait droit + traits), au millième de mm, et
  `.entete-designation` le retrait droit de `.ligne-texte` (P1, N13).

### 3.5 Le gabarit ne lit l'ensemble des marqueurs qu'à un endroit

Voir §5.

---

## 4. Les trois feuilles

Palette : `PALETTE_PAPIER` (encre `#1A1B19`, gris `#6A665C`, filet `#CFC9BB`).
Aucune police, aucune couleur de plus. Les largeurs sont celles du CONTENU
(`box-sizing` par défaut).

### 4.1 Épuré

`REGLES_EPURE` = `STYLE` d'aujourd'hui. Rien à dessiner.

### 4.2 Compact — le détail et les options serrés, rien d'autre

Remplacements, À LEUR PLACE (la règle entière). Ce qui change par rapport à Épuré : les marges des titres (3 → 2 mm, 2 → 1 mm), leur taille (10 → 9 pt), les retraits verticaux (2,5 ou 1,5 pt → 1 pt), et `display: inline; padding: 0 0 0 2mm` sur `.detail` ; tout le reste, largeurs comprises, est celui d'Épuré :

```
.titre-zone { display: table; width: 100%; table-layout: fixed; margin: 2mm 0 0 0; border-bottom: 0.75pt solid ${P.encre}; font-weight: 700; font-size: 9pt; break-after: avoid; page-break-after: avoid; }
.titre-piece { display: table; width: 100%; table-layout: fixed; margin: 1mm 0 0 0; border-bottom: 0.5pt solid ${P.filet}; font-weight: 700; font-size: 9pt; break-after: avoid; page-break-after: avoid; }
.titre-nom { display: table-cell; vertical-align: bottom; overflow-wrap: anywhere; padding: 1pt 0; }
.titre-somme { display: table-cell; vertical-align: bottom; width: 46mm; text-align: right; font-weight: 400; font-size: 8.5pt; padding: 1pt 0 1pt 3mm; }
.ligne-texte { display: table-cell; vertical-align: top; overflow-wrap: anywhere; word-break: normal; hyphens: manual; padding: 1pt 0; }
.ligne-montant { display: table-cell; vertical-align: top; width: 40mm; text-align: right; padding: 1pt 0 1pt 3mm; font-variant-numeric: tabular-nums; }
.detail { display: inline; padding: 0 0 0 2mm; font-size: 8.5pt; color: ${P.gris}; }
.reserve { padding: 1pt 0; border-bottom: 0.5pt solid ${P.filet}; overflow-wrap: anywhere; break-inside: avoid; page-break-inside: avoid; }
```

Ajout en fin de feuille :
`.designation { display: inline; }` — la désignation (9 pt, encre), puis son
détail (8,5 pt, gris) sur la même ligne quand la place le permet ; les
marqueurs restent en dessous, en bloc. **Ni `.ligne { font-size }`** (P7 :
taille ET couleur séparent la désignation de son détail, pour rien), **ni
largeur changée** (P6, P19).

**Les pages, MESURÉ** avec ces règles (`v2-mesures/variantes.mjs`,
`variantes.log`, variante `compactInline`) :

| exemple | Épuré | Compact |
|---|---|---|
| 1 ligne | 4 | 4 |
| 5 postes (9 lignes) | 5 | **4** |
| 60 lignes | 7 | **6** |
| tout urgent | 3 | 3 |
| bâtiment neuf | 2 | 2 |
| 60 lignes, désignations de 115 caractères | 8 | **7** |

Aucun débordement. Dans « 60 lignes », les seuls montants sur deux lignes sont
les deux totaux d'options « 330,00 € HT, soit 363,00 € TTC » et « 840,00 € HT,
soit 886,20 € TTC » — exactement comme dans Épuré aujourd'hui. Au plafond, un
sous-total de 99 999 999,99 € passe sur deux lignes dans 46 mm, comme dans
Épuré (même largeur, même police : MESURÉ `compactExtreme`, DÉDUIT pour Épuré).

La feuille ÉCRITE de la v1 (`.titre-somme` à 34 mm) donnait 7 pages et
mettait CHAQUE sous-total sur deux lignes (MESURÉ, `v2-mesures/compact34.json` :
huit sous-totaux sur deux lignes ; `compact46.json` : aucun).

### 4.3 Classique — le tableau à colonnes, des traits, aucun fond

Remplacements, à leur place :

```
.titre-nom { display: table-cell; vertical-align: bottom; overflow-wrap: anywhere; padding: 1.5pt 0; text-align: center; }
.ligne-texte { display: table-cell; vertical-align: top; overflow-wrap: anywhere; word-break: normal; hyphens: manual; padding: 2.5pt 2mm 2.5pt 0; }
.ligne-montant { display: table-cell; vertical-align: top; width: 33mm; text-align: right; padding: 2.5pt 0 2.5pt 2mm; font-variant-numeric: tabular-nums; font-size: 8.5pt; border-left: 0.5pt solid ${P.filet}; }
```

Ajouts, en fin de feuille, une règle par sélecteur :

```
.col-quantite { display: table-cell; vertical-align: top; text-align: right; width: 26mm; padding: 2.5pt 0 2.5pt 2mm; font-size: 8.5pt; font-variant-numeric: tabular-nums; border-left: 0.5pt solid ${P.filet}; }
.col-prix     { … même règle, width: 33mm … }
.col-tva      { … même règle, width: 14mm … }
.colonnes-entete { display: table; width: 100%; table-layout: fixed; margin: 1mm 0 0 0; border-bottom: 0.75pt solid ${P.encre}; font-size: 8.5pt; font-weight: 700; break-after: avoid; page-break-after: avoid; }
.entete-designation { display: table-cell; vertical-align: bottom; padding: 1pt 2mm 1pt 0; }
.entete-quantite { display: table-cell; vertical-align: bottom; text-align: right; width: 26mm; padding: 1pt 0 1pt 2mm; border-left: 0.5pt solid ${P.filet}; }
.entete-prix     { … width: 33mm … }
.entete-tva      { … width: 14mm … }
.entete-montant  { … width: 33mm … }
```

`.titre-somme` **n'est pas remplacé** : 46 mm, comme Épuré (P19 — à 33 mm,
chaque sous-total passe sur deux lignes, MESURÉ). Son bord droit tombe sous
celui de la colonne Total (m4, refusé : voir §0).

**Les largeurs** (contenu ; P12) :

| colonne | largeur de contenu | retrait gauche + trait | le plus large (MESURÉ, Inter 8,5 pt) |
|---|---|---|---|
| Désignation | le reste : ≈ 52 mm au réel, ≈ 68 mm en franchise (DÉDUIT : 168,75 − 4 × (2 mm + 0,18 mm) − 26 − 33 − 14 − 33 − 2 mm de retrait droit ; la critique a MESURÉ 53,8 mm avec une quantité à 24 mm) | — | — |
| Quantité | 26 mm | 2 mm + 0,5 pt | « 23,25 m linéaires » tient (MESURÉ, `variantes.log` : `classique26`) ; au plafond, l'unité passe à la ligne |
| Prix unitaire | 33 mm | 2 mm + 0,5 pt | « 99 999 999,99 € HT » 29,6 mm (MESURÉ v1, `extremes.log`) : 3,4 mm de marge |
| TVA (réel) | 14 mm | 2 mm + 0,5 pt | « sans TVA » 13,3 mm : tient (MESURÉ par la critique) |
| Total | 33 mm | 2 mm + 0,5 pt | comme le prix |

À 24 mm, trois quantités ORDINAIRES de « 60 lignes » passaient sur deux lignes
(« 11,25 m » puis « linéaires » — MESURÉ, `classique24`) ; 26 mm les fait tenir.
L'espace de « m linéaires » est ordinaire (`UNITES_IMPRIMEES`) : la rendre
insécable changerait Épuré, on ne le fait pas.

**Une marge de 3,4 mm n'est pas une garantie sous l'iPhone** : question au §12,
et garde au navigateur (`mesure-apercu`, §7.9). Si l'iPhone montre un montant
qui déborde, la parade est d'élargir le prix et le total, pas de réduire la
police.

**Les pages, MESURÉ** (`variantes.log`, variante `classique26`, titres centrés,
intitulés au début du détail, de chaque zone, de chaque pièce et des options) :

| exemple | Épuré | Classique |
|---|---|---|
| 1 ligne | 4 | 4 |
| 5 postes | 5 | 5 |
| 60 lignes | 7 | 7 |
| tout urgent | 3 | 3 |
| bâtiment neuf | 2 | 2 |
| 60 lignes, désignations de 115 caractères | 8 | **9** |

Aucun débordement ; dans « 60 lignes », les seuls montants sur deux lignes
sont les deux totaux d'options, comme Épuré.

**Une ligne peut dépasser une page (P8, dit, pas corrigé).** Une désignation
va jusqu'à 2 000 caractères (LU `devis_ligne_designation_check`,
schema.sql:14402) ; dans une colonne de ≈ 52 mm, MESURÉ par la critique :
293 mm de ligne pour 241 mm de page utile. Au-delà d'environ 1 600 caractères
(DÉDUIT par proportion), `break-inside: avoid` ne peut plus être honoré dans
Classique, et la ligne sera coupée. Épuré (117 mm) et Compact (94 mm) n'ont
pas ce risque. M1 le mesure (§7.9) et le dit (§11.2) ; une parade (la
désignation sur une rangée pleine largeur au-delà d'une longueur) se
proposerait au propriétaire, elle ne se décide pas ici.

**Ce qui reste comme dans Épuré** : les titres (à part le centrage du nom),
les réserves pleine largeur, les marqueurs sous la désignation, les totaux,
le tableau de TVA, et tout le droit.

---

## 5. TECH-4 : la couleur d'un marqueur vient de son GENRE

### 5.1 Le défaut

`p(classe, texte)` ajoute la classe `marqueur` à tout texte qui commence par
« [ » (LU devis-html.js:256-261) : un texte TAPÉ qui commence par « [ »
s'imprime en orange, comme si Opus disait qu'il manque quelque chose.

### 5.2 La correction — `p()` SEULEMENT (P5, I2, m6)

1. **La composition range chaque texte qu'elle pose comme marqueur** par UNE
   fonction, `marquer(texte)`, dans `marqueursDeLaPage`. Les sources, MESURÉES
   par la critique technique (des 40 textes que `p()` colore aujourd'hui, 25
   sortent de `poser()`, 15 non) :
   - `poser()` (`MARQUEURS` de `document-devis.js`) ;
   - **les lignes d'`enteteImprimeDetaille` dont `quoi` n'est pas vide**
     (`manque()` et `manqueParticulier()`, LU emetteur.js:1700-1850), **dans
     l'identité ET dans les mentions** que la composition range dans les
     conditions et les informations — « [à compléter : votre régime de TVA] »,
     « … votre capital social », « … où votre entreprise est immatriculée »,
     « … l'entreprise rattachée à votre compte », « [pour un particulier : vos
     modalités de paiement] », « … vos garanties légales », « … votre
     médiateur… », « [à compléter : vos frais de déplacement] »… ;
   - D8, `aCompleter(...)` des assurances échues (LU document-devis.js:664) ;
   - `MARQUEURS.client.texte`, posé sans `poser()` (LU document-devis.js:489,
     492) ;
   - `MARQUEURS_DROIT` dans les blocs de droit ;
   - les marqueurs d'une ligne (`l.marqueurs`), déjà orange par leur classe :
     ils entrent dans la liste pour qu'il n'y ait qu'une vérité.
   **La règle : par le GENRE, jamais par le premier caractère.**
2. **`p(classe, texte, marqueurs)`** colore un texte si et seulement s'il est
   dans `marqueurs` (un `Set` construit une fois par page dans `devisHtml`, et
   passé par paramètre). Plus aucun `startsWith('[')` dans `devis-html.js`.
3. **`rangees()`, `ligne()` et `titre()` ne lisent pas l'ensemble** : ils ne
   colorent rien par le texte aujourd'hui, ils ne le feront pas demain. Donc :
   - le libellé « [à compléter : acompte ou arrhes] 30 % du total, sans les
     options » des totaux (MESURÉ par la critique dans l'exemple « 1 ligne »)
     **reste noir** — le colorer changerait E1 ; c'est un défaut à part, à
     écrire dans `docs/A-FAIRE.md` ;
   - « [à compléter : la désignation] » (`div.designation`) et le nom d'une zone
     sans nom (`div.titre-nom`) restent comme aujourd'hui.

**Limite, dite** : un texte tapé IDENTIQUE à un marqueur sera orange. Absurde,
sans danger.

### 5.3 Ce que TECH-4 change à Épuré : rien

MESURÉ par la critique technique (instrumentation de `p()`, `verifier-apercu`
entier) : les 40 textes distincts qui passent par `p()` en commençant par
« [ » sont tous « [à compléter : » ou « [pour un particulier : » — des
marqueurs d'Opus, aucun texte tapé. **TECH-4 bien fait ne change aucune page
d'Épuré** : à l'étape 2, le fichier de référence (§7.1) doit rester vert SANS
aucun remplacement. S'il rougit, c'est `marquer()` qui a oublié une source :
on corrige la composition, on ne touche pas au fichier.

---

## 6. L'écran

### 6.1 La séance : un choix RÉUTILISE la lecture (E1, E3, I8)

`src/lib/etapes-apercu.js`, `creerSeance` (LU :369-560) gagne deux options et
une méthode :

- **`presentation`** (défaut `'epure'`) : une clé de `PRESENTATIONS_DE_L_ECRAN`
  — une clé inconnue LÈVE à la création (une faute de programmation, comme un
  outil manquant). La séance appelle `composer(donnees, quand, { presentation })`
  et range `presentation` dans l'état `pret` et dans l'état `web` ;
- **`lecture`** (défaut `null`) : `{ donnees, instant }`. **Avec elle, la séance
  ne pose NI `enregistrement` NI `lecture`** : après l'éventuelle attente d'un
  aperçu précédent, elle pose une étape nouvelle, **`presentation`**, dont le
  texte est « Présentation « Classique »… » (rempli par une FONCTION avec
  `nomDeLaPresentation`, jamais la clé), puis compose avec `lecture.donnees` et
  **`lecture.instant`** — le même instant que la composition d'origine, passé
  À PART : `maintenant()` n'est jamais figé, la séance en tire ses durées ;
- après une lecture réussie, la séance GARDE `{ donnees, instant }` (l'instant
  calculé UNE fois, juste avant `composer`) ; elle le relâche à `arreter()` ;
- **`dansLaPresentation(p)`** rend une séance NEUVE, non démarrée, faite des
  mêmes outils, avec `presentation: p` et la lecture gardée — **ou `null`** si la
  séance est arrêtée, si elle a déjà rendu un successeur, si son état n'est ni
  `pret` ni `web`, si `p` est inconnue ou si `p` est sa propre présentation.
  Quand elle rend un successeur, elle se marque remplacée et **S'ARRÊTE**
  (son fichier est effacé tout de suite : la cible n'existe que dans le
  dépliant, où l'afficheur n'est pas monté, LU ApercuDevis.js:128-147) ;
- l'annonce de la première étape dit le texte POSÉ (celui de l'état), et non
  plus `TEXTES_DES_ETAPES[nom]` pour cette étape ;
- `composer` qui rend `presentation_inconnue` → refus avec le bouton
  **« Revenir au devis »** (réessayer rendrait le même refus, E11).

Ce que ça donne, et pourquoi :

- **l'écran ne dit plus jamais « Enregistrement de vos dernières
  modifications… » après un choix** (E1) ; VoiceOver entend « Présentation
  « Classique »… » puis « Aperçu prêt » ;
- **un choix ne dépend pas du réseau**, et prend le temps d'une composition et
  d'une mise en page seulement ;
- **le contenu est le même dans les trois présentations PAR CONSTRUCTION** :
  la même lecture, le même instant ;
- **deux appuis dans le même rendu** : le second appel de `dansLaPresentation`
  sur la séance déjà remplacée rend `null` (I8.2, N12) ;
- **un appel après la fermeture** : la séance a été arrêtée par le démontage du
  corps, elle ne rend rien (E3) ;
- **aucun choix pendant une fabrication de cette séance** : la cible n'existe
  qu'aux états `pret` et `web` (I8.1) ;
- « Réessayer » après un refus d'un successeur redémarre à l'étape
  `presentation` (la lecture gardée ne se refait pas).

### 6.2 Les textes (E4, E6, E10, E12)

Dans `TEXTES_DE_L_ECRAN` (`etapes-apercu.js`), donc dans l'oracle de H.2
(comparé dans les deux sens, LU verifier-apercu.mjs:5753-5797) — avec la
typographie du fichier (ses espaces insécables, ses apostrophes) :

| clé | texte |
|---|---|
| `presentationCible` | « Présentation » |
| `presentationIndice` | « Essayer une autre présentation de ce devis. » |
| `presentationIndiceOuvert` | « Touchez de nouveau pour revenir au document. » |
| `presentationTete` | « Choisissez une présentation pour voir ce devis autrement. Votre devis ne change pas, et ce choix n’est pas gardé : l’aperçu s’ouvre toujours en « Épuré ». » |
| `presentations.epure` | nom « Épuré » ; phrase « Chaque ligne avec son détail en dessous. » |
| `presentations.classique` | nom « Classique » ; phrase « Un tableau à colonnes séparées par des traits : la quantité, le prix à l’unité et le total de chaque ligne, et son taux de TVA au régime réel. » |
| `presentations.compact` | nom « Compact » ; phrase « Le détail des travaux plus serré, pour gagner un peu de place ; les textes de loi restent entiers. » |
| `presentation` (« Ce que montre cet aperçu ») | « Cet aperçu est en présentation « {nom} » ; le contenu du devis est le même dans les trois présentations. » |
| `TEXTES_DES_ETAPES.presentation` | « Présentation « {nom} »… » |
| Détails de la fabrication | « Présentation : {nom} » |

- `PRESENTATIONS_DE_L_ECRAN = Object.freeze(['epure', 'classique', 'compact'])`
  (C.1 : `etapes-apercu.js` et `devis-html.js` n'importent rien, la liste est
  écrite deux fois, VOULU, et G les compare) ;
- **`nomDeLaPresentation(cle)`** : le seul passage de la clé au nom ; `null`
  pour une clé inconnue ;
- **`phrasesDeLApercu({ …, presentation })`** : la phrase `presentation` est
  remplie par une FONCTION de remplacement (la règle de 2b-6, ÉCRAN-3), à la
  place de la phrase d'aujourd'hui (LU :234) ; **sans nom connu, elle est
  OMISE** — jamais « undefined », jamais la clé ;
- **l'ancienne phrase** « La présentation changera avec les trois modèles et
  votre logo ; le contenu, non. » (LU :143) est retirée, ainsi que ses trois
  copies (`verifier-apercu.mjs:5769`, `:5832`, `mesure-apercu.mjs:780`) ;
  l'archive `docs/CAHIER-LOT-2C-2.md` ne se touche pas ;
- **aucune promesse de M2** : ni « Mon entreprise » ni « logo » dans ces
  textes (une garde, levée en M2 en le disant). C'est M2 qui dira où vit le
  choix, le jour où c'est vrai. « et beaucoup de blanc » (proposé par E6 pour
  Épuré) n'est pas repris : rien ne le mesure.

### 6.3 La rangée : deux cibles SŒURS, une seule hauteur (E5, E9)

Aujourd'hui (LU ApercuDevis.js:114-126) : une `Pressable` de 44 points,
`s.rangee`. Elle devient :

```
<View style={s.rangeeDouble}>                       // flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: C.line
  <Pressable … style={s.cibleGauche}>               // la rangée d'aujourd'hui, sans sa bordure ; flex: 1, flexShrink: 1, minWidth: 0
    « Ce que montre cet aperçu »  ›/⌄               //   aria-expanded={montre} en plus d'accessibilityState
  </Pressable>
  {nom && onChoisirPresentation && (
    <Pressable … style={s.cibleDroite}>              // flexShrink: 0, minWidth: TOUCHE, minHeight: TOUCHE,
      « Présentation » (Inter, T.micro, C.muted)     //   paddingVertical: S.xs, paddingHorizontal: S.md,
      « Épuré » (Oswald 600, T.corps, C.accent2)  ›/⌄ //   borderLeftWidth: 1, borderLeftColor: C.line
    </Pressable>
  )}
</View>
```

- `nom = nomDeLaPresentation(etat.presentation)` : **le corps lit
  `etat.presentation`, et SEULEMENT là** (E4) ; le parent ne passe plus que
  `onChoisirPresentation` ; sans lui, ou sans nom, pas de cible (dégradé sûr) ;
- la cible droite : `accessibilityRole="button"`, `aria-expanded={vue ===
  'presentation'}` (ET `accessibilityState={{ expanded }}`),
  `accessibilityLabel` « Présentation : Classique »,
  `accessibilityHint` = `presentationIndice`, ou `presentationIndiceOuvert`
  quand elle est ouverte ; son chevron passe à `ChevronDown` ouverte (E9) ;
- **la hauteur ne change pas** : MESURÉ par la critique (`rangee2.log`), avec
  `paddingVertical: S.xs`, la rangée fait **45 points** (bordure comprise) à 320
  et à 393, texte par défaut — celle d'aujourd'hui ; avec `S.sm`, 49 ; à 320,
  il reste 18 points de marge en largeur (la cible droite fait 112 points) ;
- structure, angle vif.

### 6.4 Le dépliant : trois `Option`, à la place du document (E2, E17)

`vue === 'presentation'` (comme `'ce_qu_il_montre'`, LU :71-76, 128-133) : un
`ScrollView` (`s.place`, `s.phrases`) avec `presentationTete`, puis une `View`
`accessibilityRole="radiogroup"` portant trois `<Option choisi={p ===
etat.presentation} libelle={nom} aide={phrase} onPress={…} />` dans l'ordre
Épuré, Classique, Compact.

- un appui sur la présentation déjà choisie : `setVue(null)` — le document
  revient, rien n'est refait ;
- un appui sur une autre : `onChoisirPresentation(p, seance)` — c'est le
  PARENT qui crée, pose et démarre (H.2 : le corps ne démarre une séance que sur
  « Réessayer », LU verifier-apercu.mjs:5705-5733) ;
- **`onChoisirPresentation` n'est appelé QUE dans la branche `vue ===
  'presentation'`** (là où le document n'est pas monté) ;
- aucune vibration au choix ; la séance vibre à la fin, comme aujourd'hui ;
- à 320 × 568, « Compact » peut être sous le bord (DÉDUIT par la critique) : le
  `ScrollView` le permet, et le choix coché (Épuré au départ) est en haut ;
  `mesure-apercu` vérifie les trois atteignables (§7.9).

### 6.5 Les deux gestes du parent (I7, E3, E14)

**`ouvrirApercu` (saisie) et `ouvrirExemple` (OpusApp) ne changent pas d'un
caractère** (H.3 et H.4 les figent, LU verifier-apercu.mjs:6007-6037, :6147) :
leur séance part en Épuré par défaut, et `composerPourLApercu` reçoit le
troisième argument que la séance lui passe.

**Dans `src/screens/SaisieDevisScreen.js`**, un geste nouveau, figé ENTIER par
H.3 :

```js
const changerPresentationApercu = (presentation, seance) => {
  if (carteRef.current !== CARTE_APERCU || !seance) return;
  const neuve = seance.dansLaPresentation(presentation);
  if (!neuve) return;
  seanceApercuRef.current = neuve;
  setSeanceApercu(neuve);
  setCleCarte((k) => k + 1);
  neuve.demarrer();
};
```

- `seanceApercuRef = useRef(null)` ; **`fermerCarte` commence par** `if
  (carteRef.current === CARTE_APERCU && seanceApercuRef.current)
  seanceApercuRef.current.arreter();` — la seule fenêtre que la séance ne garde
  pas elle-même : un choix PUIS une fermeture avant le rendu suivant (la séance
  neuve n'aurait jamais de corps pour l'arrêter) ; sur une séance déjà arrêtée,
  `arreter()` ne fait rien ;
- la balise, figée par H.3 : `<CarteApercu key={`apercu-${cleCarte}`}
  seance={seanceApercu} onFermer={fermerCarte}
  onChoisirPresentation={changerPresentationApercu} />` ; `CarteApercu` la
  transmet au corps ;
- changer `cleCarte` remonte la carte et son corps : `vue` revient à `null`
  (le document), et l'ancien corps arrête l'ancienne séance au démontage (déjà
  arrêtée : rien de plus).

**Dans `src/OpusApp.js`**, son jumeau, figé ENTIER par H.4 :

```js
const changerPresentationExemple = (presentation, seance) => {
  if (!(__DEV__ && STATUT === 'essai') || !seance) return;
  const neuve = seance.dansLaPresentation(presentation);
  if (!neuve) return;
  setSeanceExemple(neuve);
  setCleExemple((k) => k + 1);
  neuve.demarrer();
};
```

et la balise : `<ApercuDevis key={`exemple-${cleExemple}`}
seance={seanceExemple} onRevenir={() => setScreen('devis')}
onChoisirPresentation={changerPresentationExemple} />`. Aucun `require` dans ce
geste (la lecture gardée vient de la séance ouverte par `ouvrirExemple`, dont le
`require` reste dans le ternaire `__DEV__`). **Ce qui reste ouvert, dit** :
quitter l'écran des exemples dans le même instant qu'un choix laisserait la
séance neuve sans corps ; Opus Dev seulement, et le choix se fait dans l'écran
même : on ne pose pas de référence de plus.

**Les deux enveloppes** (`src/lib/devis-pdf.js`, `devis-pdf.web.js`), figées
par H.2 :

```js
export function composerPourLApercu(donnees, maintenant, options) {
  return composerLApercu(donnees, maintenant, policesDuDevis(), options);
}
```

### 6.6 `Option` déménage dans `ui.js` (E2)

- `Option` (LU FicheEmetteur.js:200-222) et ses styles `option`,
  `optionChoisie`, `rond`, `rondPlein` passent dans `src/components/ui.js`, au
  pixel près, avec `optionTexte`, `optionLibelle`, `optionAide` recopiés :
  `FicheEmetteur` garde les siens, qui servent aussi à ses rangées de lieux, de
  signes et de sous-traitants (LU :311-313, :371-374, :408-410…) ;
- `FicheEmetteur`, `FicheAssurance`, `FicheLieuDepot`, `FicheSousTraitant`
  l'importent de `./ui` (trois fichiers + `FicheEmetteur`) ; aucune copie ne
  reste ;
- **`verifier-emetteur`** (LU :3182-3197) change dans le même commit, sur le
  modèle de ce qu'il fait déjà pour `Interrupteur` : `Option` exporté de
  `ui.js` avec `accessibilityRole="radio"`, `accessibilityState={{ checked:
  !!choisi }}`, `aria-checked={!!choisi}`, et son style `option` à `minHeight:
  TOUCHE` ; les quatre fichiers l'importent de `./ui` ; aucun `export function
  Option` ailleurs ; les trois styles typographiques de `ui.js` égaux, au
  caractère près, à ceux de `FicheEmetteur` ;
- `ui.js` est déjà dans le socle des imports de l'aperçu (I.1).

### 6.7 Ce qui ne change pas, et qu'il faut dire

- **Android** : la rangée de la saisie dit « L’aperçu en pages A4 se fait sur
  iPhone. » sans rien appeler, et les exemples y sont cachés (LU
  SaisieDevisScreen.js:771-773, DevisScreen.js:190) ; H.3 et H.4 inchangés sur
  ce point (E18) ;
- **un refus dans une autre présentation** n'offre que « Réessayer » (qui
  refait CETTE présentation) ou « Revenir au devis » ; pour revoir Épuré, on
  ferme et on rouvre (l'aperçu repart d'Épuré). Pendant l'attente et un refus,
  il n'y a pas de cible « Présentation » (E11) ;
- **fermer pendant une fabrication puis rouvrir** fait attendre « Un aperçu
  précédent se termine encore… » jusqu'à 30 s, puis refuser, alors que le délai
  doux d'une mise en page est de 60 s (LU etapes-apercu.js:58,
  fabrication-apercu.js:55) : un reste de 2c-1 que M1 rend plus fréquent ; pas
  corrigé en M1, dit, et une question facultative à l'iPhone (E19) ;
- **le texte agrandi d'iOS** : au-delà de « Grand », la rangée grandit (49 à
  53 points MESURÉS par la critique au navigateur), et « Ce que montre cet
  aperçu » passe sur deux lignes à 320 dès « Très grand » (E16).

---

## 7. Les contrôles

`npm run verifier` reste la commande (60 contrôles). Chaque vérification dit si
elle **tient à travers un `--figer`** (le chemin de M2 : versions montées,
empreintes refigées). **Une vérification tenue par B.15 seule ne tient pas.**

### 7.1 Les gardes d'Épuré, en dur — étape 0

- **H.6 en dur** : `EMPREINTES_VUES_SUR_L_IPHONE = Object.freeze({ E1:
  'eca09b1c', E5: '329616fc', E60: '3c820a3c', Eu: '57b90ad1', En: 'eb09f397',
  tampon: '04bea5c4' })` dans `verifier-apercu` ; H.6 exige les valeurs
  calculées égales (aujourd'hui elle les IMPRIME seulement, LU :6524-6537). À
  l'étape 2, `Ec` et `Ek` s'y ajoutent, écrites le jour de leur calcul (§7.8).
  Message en cas d'écart : « la page d'Épuré des exemples a changé : les
  empreintes vues sur l'iPhone ne valent plus ; changer cette constante est une
  DÉCISION, et l'iPhone doit les revoir ». **Tient** : rien ne la régénère.
- **Le fichier de référence** `scripts/donnees/apercu-pages-sans-logo.json` :
  pour chaque cas que B.15 compose (278 sur 291 aujourd'hui), le SHA-256 de sa
  page Épuré ; en tête, une phrase : « les pages d'un devis sans logo sont
  celles de M1 (décision du 01/12) ; les changer est une décision du
  propriétaire ». **Protégé par son propre SHA-256, écrit en dur** dans
  `verifier-apercu` (`EMPREINTE_DES_PAGES_SANS_LOGO`), comme les trois textes
  reproduits de `verifier-mentions`.
- **`--figer-reference`** (refusé en CI) : n'écrit le fichier que si la
  constante vaut `null` dans le source — pour refaire la référence, un humain
  met la constante à `null` DANS LE DIFF (une décision visible), lance la
  commande, recopie l'empreinte qu'elle imprime. **Au dernier pas de M1**
  (§9, étape 4), elle étend le fichier à Classique et Compact, et **refuse
  d'écrire si une seule page d'Épuré diffère de celle du fichier existant**.
  `--figer` (B.15) ne touche jamais ce fichier. Pas de `--remplacer-epure`
  (T5).
- **C.11 a** : le SHA-256 du fichier égale la constante ; chaque cas du fichier
  existe encore ; sa page Épuré a la même empreinte, composée **deux fois** —
  `devisHtml(document, polices)` et `devisHtml(document, polices, 'epure')`
  (S3) ; et, une fois le fichier étendu, ses pages Classique et Compact aussi.
  **Tient.** Coût : ≈ 26 Ko pour Épuré (MESURÉ par la critique : 25 701
  octets), ≈ 77 Ko pour trois (DÉDUIT).

### 7.2 `cheminsImprimes` — étape 1b, étendue à l'étape 2

Voir §2.5 : à l'étape 1b, pour Épuré seulement (la seule présentation) ; à
l'étape 2, pour les trois. **Tient** (une règle, pas une empreinte).

### 7.3 Les vérifications B

- **B.1** : la liste fermée des clés gagne `marqueursDeLaPage` (§2.2). **Tient.**
- **B.9** : sur l'UNION des chaînes que les trois présentations impriment
  (`cheminsImprimes`) — au réel, tout « € » hors des totaux suivi de HT ou TTC ;
  hors du réel, ni « HT », ni « TTC », ni « TVA » (I5, LU :1463-1484). **Tient.**
- **B.15** : chaque clé du cas qui commence par `html` est comparée, en boucle
  (I4) ; à l'étape 2, chaque cas gagne `htmlClassique` et `htmlCompact` ; un
  champ ABSENT de l'ancien fichier n'est permis que si `VERSION_GABARIT` a
  changé. Le fichier d'empreintes passe de ≈ 98 Ko à ≈ 143 Ko (MESURÉ par la
  critique + DÉDUIT).
- **B.17 (nouveau sens)** — **des oracles en toutes lettres** des `cases`, à
  côté de ceux de B.10 (LU :1561-1600) : pour chaque unité (le cas « chaque
  unité » de B.10), les `cases` attendues écrites à la main (`{ quantite:
  '2,5 m linéaires', prixUnitaire: '10,00 € HT', tva: '10 %', precisions: null
  }`…) ; réel, taux à 0 (`tva: 'sans TVA'`) ; fourniture non comprise ;
  réparation urgente ; ligne offerte (`prixUnitaire` gardé, total « Offert ») ;
  ligne sans taux au réel (`tva: null`) ; franchise (prix sans « HT », `tva:
  null`) ; ligne incomplète (quantité sans prix : `quantite: null,
  prixUnitaire: null`). Et une **lecture du code** (arbre syntaxique) : dans
  `document-devis.js`, la clé `detail` n'est affectée que par un appel à
  `assemblerLeDetail(`, et `assemblerLeDetail` n'est appelé que là. **Tient.**
- **B.18 (nouveau) — l'oracle de placement**, écrit dans le contrôle, jamais en
  relisant la composition :
  ```js
  const attendus = []; let attendre = true;
  d.decompte.forEach((e, i) => {
    if (e.genre === 'zone' || e.genre === 'piece') attendre = true;
    else if (e.genre === 'ligne') { if (attendre) attendus.push(i); attendre = false; }
  });
  ```
  (et l'indice 0 des options s'il y en a) : la liste des entrées qui portent
  `intitules` égale `attendus` ; elle n'est jamais vide quand le détail a une
  ligne ; chaque `intitules` égale, en toutes lettres, `{ designation:
  'Désignation', quantite: 'Quantité', prixUnitaire: 'Prix unitaire', tva:
  <'TVA' au réel, null sinon>, total: 'Total' }`, le régime lu dans
  l'instantané. Sur les 291 cas, les cinq exemples, et **un cas en toutes
  lettres à deux zones** dont la première ligne d'une zone est incomplète
  (P18). **Tient.**

### 7.4 C.5 : la structure, dans chaque présentation (P1, T3, I5)

- pour chaque `div.ligne` : premier enfant `ligne-texte`, DERNIER
  `ligne-montant` ; entre les deux, rien dans Épuré et Compact ; dans
  Classique, exactement `col-quantite`, `col-prix`, puis `col-tva` **si et
  seulement si** le régime est réel ;
- **chaque case de Classique porte le morceau de SA ligne** du document, dans
  l'ordre du document (les vides comprises) ;
- **chaque `div.colonnes-entete`** a pour enfants, dans l'ordre,
  `entete-designation`, `entete-quantite`, `entete-prix`, [`entete-tva` si et
  seulement si `intitules.tva`], `entete-montant` ; le texte de chacun égale la
  clé de même nom de `intitules` de la ligne qui suit ; la k-ième case de la
  rangée correspond à la k-ième case de la ligne (`entete-quantite` ↔
  `col-quantite`…) ;
- **par POSITION** : chaque `div.colonnes-entete` est immédiatement suivie,
  dans l'ordre du HTML, de la `div.ligne` de l'entrée qui porte `intitules`,
  dans le même `garde-ensemble`, sans autre `colonnes-entete` entre les deux ;
  leur nombre égale celui des entrées qui portent `intitules` dans Classique, et
  ZÉRO dans Épuré et Compact.

**C.5 bis** (par la cascade de C.10), dans les trois : `.ligne` et `.reserve`
`break-inside: avoid` ; les titres et `.colonnes-entete` `break-after: avoid` ;
`.garde-ensemble` intact. **Tient.**

### 7.5 C.3, C.6 à C.10, en boucle sur les trois (P17, T6, m7)

- **C.3** sur les pages des trois (éléments, attributs, CSS par jetons,
  palette, unités, polices, aucun `<script>`, aucun lien, aucune valeur
  négative ; UNE `<style>`) ;
- **C.6** (les marques), **C.7** (le numéro), **C.8** (polices, palette,
  Oswald) sur les trois ;
- **C.9** sur les trois, avec `cheminsImprimes` ; **l'ordre des blocs repère
  les totaux par la STRUCTURE** — l'indice du premier nœud de texte sous
  `table.totaux` — et plus par `indexOf` du libellé fort (LU :3707-3714 :
  dans Classique en franchise, l'intitulé « Total » du détail aurait servi de
  repère) (P2) ;
- **C.10** sur les trois, plus deux gardes : **la page a exactement une
  `<style>`** ; et **chaque nœud de texte du détail** (sous `.ligne`,
  `.reserve`, `.titre-zone`, `.titre-piece`, `.colonnes-entete`) a une taille
  calculée d'au moins 8,5 pt et n'est pas caché (T6) ;
- les comptes s'écrivent `3 × PAGES.length` (m7) : une boucle réduite à Épuré
  rougit.

### 7.6 C.11 (nouveau) : ce qu'une présentation écrit — étape 2

Pour Classique et Compact, sur la feuille rendue (`<style>` lu dans la page) :

1. la feuille se lit **par accolades**, les trois `@font-face` de tête sautés
   (m3) ;
2. avant les ajouts, autant de règles qu'Épuré ; chaque règle dont le
   sélecteur n'est pas dans la carte du §3.4 est **identique au caractère
   près** à celle d'Épuré de même rang ;
3. chaque règle remplacée garde son sélecteur ; ses déclarations se comparent
   comme un ensemble : celles d'Épuré hors de la carte GARDÉES à leur valeur,
   celles de la carte dans leurs valeurs permises, aucune autre ;
4. chaque ajout a un sélecteur SIMPLE de la carte ; **la liste interdite**
   (`bloc`, `droit`, `signatures`, `zone`, `zone-bloc`, `zone-signature`,
   `case`, `pointilles`, `page-a-part`, `intertitre`, `marqueur`,
   `garde-ensemble`, `a-venir-decompte`, `totaux`, `tva`, `entete`,
   `emetteur`, `devis`…) est écrite en toutes lettres et n'a aucune entrée dans
   la carte ;
5. aucune `color`, aucun `font-size` hors `pt` ou sous 8,5 pt, aucun `display:
   none`, aucune des propriétés interdites du §3.4 ;
6. **les largeurs horizontales totales** de chaque `.entete-x` et de sa
   `.col-x` (et de `.entete-montant` et `.ligne-montant`), au millième de mm,
   par la cascade de C.10 ;
7. `feuilleDe('epure') === REGLES_EPURE.join('\n')`, et `devisHtml(document,
   polices, 'inconnue')` LÈVE.

**Tient** : rien de tout cela n'est une empreinte.

### 7.7 C.12 (nouveau) : TECH-4 — étape 2

1. lecture du code (arbre syntaxique) : aucun `startsWith('[')`, ni
   `charAt(0) === '['`, ni `[0] === '['` dans `devis-html.js` ; `p` a trois
   paramètres et lit le troisième ; `rangees`, `ligne` et `titre` ne reçoivent
   pas l'ensemble ; aucun `let` de module ne le porte (m6) ;
2. **un oracle indépendant**, sur les 278 cas, les cinq exemples et les trois
   présentations : les `<p>` qui portent la classe `marqueur` sont EXACTEMENT
   les `<p>` dont le texte commence par « [ » et n'est pas une saisie
   (`saisiesDe(i)`, qui existe déjà, LU :2299) ;
3. tout texte rendu par un `<p>` qui commence par « [ » et n'est pas une saisie
   est dans `marqueursDeLaPage` (aucun préfixe listé : un marqueur nouveau
   demain ne s'échappera pas) ;
4. **un texte tapé qui commence par « [ »**, posé dans des documents composés
   POUR l'essai (hors du fichier de référence) : pour chaque champ, l'essai
   prouve D'ABORD qu'un `<p>` de la page commence par le texte injecté ; un
   champ qui n'arrive jamais en tête d'un `<p>` (l'objet, imprimé « Objet :
   … » ; le lieu, « Lieu d’exécution : … ») est sorti de la liste **en le
   disant** ; pour les autres (la construction les relève par instrumentation :
   au moins le nom d'un lieu de dépôt et celui d'un sous-traitant, où la
   critique l'a mesuré), le `<p>` n'a jamais la classe `marqueur`, dans les
   trois présentations.

**Tient.**

### 7.8 G et H : l'écran, la séance, les exemples

- **G (séance, fait tourner)**, avec une fausse fabrique :
  - une séance prête : `dansLaPresentation('classique')` rend une séance ;
    l'ancienne est arrêtée, son fichier effacé ; un second appel rend `null`
    (N12) ; sur sa propre présentation, une clé inconnue, un état `repos`,
    `refus` ou d'attente : `null` ;
  - le successeur démarré : `attendreLaFile` et `lire` ne sont JAMAIS appelés ;
    la première annonce est exactement « Présentation « Classique »… » ;
    aucune annonce ne contient « Enregistrement » ; `composer` reçoit le MÊME
    objet de données et le MÊME instant que la composition d'origine, et `{
    presentation: 'classique' }` ; l'état prêt porte `presentation:
    'classique'` ;
  - un successeur de successeur marche (la lecture suit) ; après `arreter()`,
    plus de successeur ;
  - un successeur refusé (composer lève) : « Réessayer » repart de l'étape
    `presentation`, sans lecture ;
  - `presentation_inconnue` → refus, bouton `revenir` ;
  - `creerSeance({ presentation: 'inconnue' })` LÈVE.
- **G (lecture du code)** : `ApercuDevis` a deux `Pressable` SŒURS dans la
  rangée, chacune `minHeight: TOUCHE` ; la droite `aria-expanded` ; les choix
  sont des `Option` importées de `./ui`, dans un `radiogroup` ;
  `onChoisirPresentation` n'apparaît que dans la branche `vue ===
  'presentation'` ; le corps lit `etat.presentation` et n'a pas de prop
  `presentation` ; ni `api`, ni `supabase`, ni la file, ni `AsyncStorage`, ni
  `localStorage` dans `ApercuDevis`, `CarteApercu`, `etapes-apercu.js` et les
  deux gestes ; `PRESENTATIONS_DE_L_ECRAN` égale `PRESENTATIONS`, dans le même
  ordre ; `PRESENTATION_PAR_DEFAUT === 'epure'` ; `ATTENTE` contient
  `'presentation'`.
- **H.2** : les enveloppes figées (§6.5) ; l'appel de `phrasesDeLApercu`
  garde sa forme d'aujourd'hui (LU :5997) et porte `presentation:
  etat.presentation` ; `phrasesDeLApercu` FAIT TOURNER avec `presentation`
  absent, `null`, `'inconnue'` et les trois clés (E4) ; l'oracle de
  `TEXTES_DE_L_ECRAN` contient les textes du §6.2 ; « Mon entreprise » et
  « logo » refusés dans ces textes ; la règle « un seul `seance.demarrer` dans
  les vues » inchangée.
- **H.3** : `ouvrirApercu` inchangée ; `changerPresentationApercu` figée
  ENTIÈRE ; la première instruction de `fermerCarte` figée ; la balise
  `<CarteApercu>` figée.
- **H.4** : `ouvrirExemple` inchangée ; `changerPresentationExemple` figée
  ENTIÈRE ; la balise `<ApercuDevis key={`exemple-…`}>` figée ; « Mes devis » a
  toujours cinq boutons.
- **H.5** : « Détails de la fabrication » écrit « Présentation : {nom} », et
  rien du document.
- **H.6** : huit clés dans l'ordre (E1, E5, E60, Eu, En, Ec, Ek, tampon), les
  six et le tampon égaux à la constante, Ec et Ek écrits en dur à l'étape 2 ;
  **et une propriété (I9)** : pour chaque exemple qui a une ligne, la page
  Classique diffère de celle d'Épuré et porte `colonnes-entete` et
  `col-quantite`, la page Compact diffère d'Épuré. `Ec` (resp. `Ek`) :
  l'empreinte FNV-1a de la suite des empreintes FNV-1a des cinq exemples rendus
  en Classique (resp. Compact), dans l'ordre E1, E5, E60, Eu, En, mises bout à
  bout (`empreintesDeControle`, composition-apercu.js).

### 7.9 `mesure-apercu` (au navigateur, hors `npm run verifier`) — étape 4

En vrais événements tactiles, sur la carte d'un devis de démonstration ET sur un
exemple :

- **la rangée** : **45 ± 0,5 points** de haut, bordure comprise, à 393 × 852 et à
  320 × 568, texte par défaut (E5) ; la cible droite d'au moins 44 × 44 ; aucune
  des deux ne déborde (`scrollWidth ≤ clientWidth`) — sur les deux écrans ;
- **la part du document** : au moins 60 % de la hauteur utile à 320 × 568, sur
  la CARTE (la fonction d'aujourd'hui cherche la barre « Revenir au devis » ; sur
  l'écran des exemples, elle ne s'applique pas, E15) ;
- **le dépliant** : trois `role="radio"`, un seul `aria-checked="true"`
  (Épuré) ; les trois atteignables par défilement à 320 × 568 (E17) ; un appui
  sur « Classique » → le cadre revient (pas la liste : S27), la page porte
  `colonnes-entete`, et après réouverture du dépliant `aria-checked` est sur
  Classique ; un appui sur la présentation choisie → le document revient, même
  page ;
- **les annonces** (`window.__opusAnnonces`, LU :568, :660) après « Classique » :
  la première « Présentation « Classique »… », la dernière celle de la fin
  d'aujourd'hui au navigateur ; à aucun instant du relevé
  (`window.__opusReleve`) l'écran ne montre « Enregistrement de vos dernières
  modifications… » (E1) ;
- **rien n'est écrit** (E7) : un compteur `window.__opusEcritures` posé sur le
  crochet qui existe déjà (la minuterie de `PAUSE_ECRITURE_DEMO`, LU
  mesure-apercu.mjs:516, api.js:3458) ; le même compte ET le même contenu de
  `localStorage` avant et après trois changements ; plus de « à défaut » ;
- **aucune clé à l'écran** : aucun texte de la rangée, du dépliant, de « Ce que
  montre cet aperçu » ou des Détails ne contient « epure », « classique » ou
  « compact » en minuscules entre guillemets (E4) ;
- **Classique aux extrêmes** : un prix, un total et une quantité au plafond :
  aucune case `col-*` ni `ligne-montant` ne déborde ;
- **un cas en franchise** (P16) : la page Classique a quatre colonnes, ni
  `col-tva` ni `entete-tva`, et l'alignement des intitulés tient ;
- **une désignation de 2 000 caractères** (P8) : sa hauteur dans les trois, à
  l'échelle d'iOS, relevée et écrite dans le compte rendu (pas un seuil
  bloquant : une mesure à dire) ;
- **la phrase de « Ce que montre cet aperçu »** : la nouvelle, en toutes
  lettres ; l'ancienne retirée.

### 7.10 Le temps

Le plafond de 30 s de la v1 n'existait pas : il est retiré (I10). Ce qui
existe : 20 s par section de `verifier-apercu` (`DELAI_D_UNE_SECTION`, LU
:2953) et 300 s par contrôle (`scripts/verifier.mjs:55`). Estimé par la
critique : ≈ 14 s au lieu de ≈ 9,4 s, C.10 ≈ 3,3 s (DÉDUIT). À relever à la
construction ; une section qui approche 20 s se dit.

### 7.11 `verifier-mentions` §7 sur les trois — étape 2

- la boucle de §7 (LU verifier-mentions.mjs:928-937) rend chaque cas dans les
  trois présentations (`devisHtml(doc, POLICES_ESSAI, p)`) ; le titre dit
  « (les trois présentations) » au lieu de « (un seul modèle en 2c-2) » (LU
  :53, :973) ; elle compte `3 × PLAN.length` pages ;
- **un témoin d'une mention `ou: 'totaux'` se cherche dans le texte des tables
  `totaux` et `tva` de la page**, plus dans toute la page (P2 : sinon
  l'intitulé « Total » ou « TVA » de Classique le satisfait) ;
- **Classique** : la première ligne chiffrée du document a, dans SA rangée de
  la page, `col-quantite` = sa quantité et `col-prix` = son prix unitaire, et
  une rangée d'intitulés la précède (P10) ;
- coût : ≈ 0,6 → 1,8 s (DÉDUIT), sous le plafond de 30 s ÉCRIT dans ce fichier
  (LU :482).

### 7.12 Le poids

- avant : **8 048 237 octets** (le `.hbc` iOS, message de `edf8d51`) ; plafond
  **8 127 733** (LU scripts/lire-exports.mjs:131-143) ; marge 79 496 ;
- **budget de M1 : 20 000 octets** (I1 : MESURÉ par la critique, le gabarit et
  la composition seuls coûtent 11 652 octets ; l'écran ≈ 7 000 DÉDUIT) ;
- MESURÉ **deux fois**, dans le dépôt, `npx expo export --platform ios
  --clear` (le cache de Metro est partagé) puis `lire-exports` : après l'étape 2
  (attendu ≈ 11 700) et après l'étape 3 ;
- **au-delà de 20 000, on s'arrête et on demande** ; relever le plafond est
  une décision du propriétaire (S37 : aucun script ne le refuse).

---

## 8. Le banc des sabotages

Joués dans un `git clone` du dépôt (jamais une copie par `tar` ou `rsync`).
**Chaque sabotage est joué DEUX fois** : tel quel, puis **par le chemin de M2**
— `VERSION_INSTANTANE`, `VERSION_COMPOSITION` et `VERSION_GABARIT` montés,
`VERSIONS_DU_RENDU` et A.6 mis à jour, `npm run verifier-apercu -- --figer`.
**Refusé** veut dire : `npm run verifier` rend un code non nul, ET la
vérification nommée figure **parmi les ✘** du passage, aux deux passes (une
vérification qui ne rougit pas n'est pas l'attribution, même si une autre
refuse). S23 ne se joue que tel quel (M2 fera ce changement).

| n° | le sabotage | refusé par (parmi les ✘) | vient de |
|---|---|---|---|
| S1 | une règle d'Épuré changée (`.ligne-montant` 40 → 39 mm) | H.6, C.11 a | v1 |
| S2 | le joint « · » du détail remplacé par « – » (dans `detailDeLaLigne` à l'étape 0, dans `assemblerLeDetail` ensuite) | H.6, C.11 a | v1, m2 |
| S3 | `PRESENTATION_PAR_DEFAUT = 'classique'` | G (lecture), C.11 a (page sans 3e argument), H.6 | v1 |
| S4 | Classique remplace `.bloc { font-size: 7pt }` | C.11 (sélecteur hors carte) | v1 |
| S5 | Compact remplace `.droit p { margin: 0 }` | C.11 | v1 |
| S6 | un ajout au sélecteur `div` ou `*` | C.11 | v1 |
| S7 | `@page { margin: 5mm }` ajouté à Compact | C.11, C.3 | v1 |
| S8 | `.ligne { display: none }` dans Compact | **C.11** ; C.10 (le détail visible) — **pas C.9**, qui lit le HTML (T4) | v1 |
| S9 | `.ligne { break-inside: auto }` dans Compact | C.5 bis, C.11 | v1 |
| S10 | `.detail { font-size: 7pt }` dans Compact | C.11, C.10 (le détail ≥ 8,5 pt) | v1 |
| S11 | `.col-prix { color: #FFFFFF }` | C.11 (aucune `color`), C.3 | v1 |
| S12 | un `background-color` sur `.colonnes-entete` | C.3, C.11 | v1 |
| S13 | un second `<style>` pour Classique | C.3, C.10 | v1 |
| S14 | « Quantité » écrit en littéral dans le gabarit | **C.2 « gabarit seul » par présentation** (l'intitulé empoisonné ne ressort pas) — **pas C.9** (T4) | v1 |
| S15 | Classique imprime aussi `detail` | C.9 (Classique) | v1 |
| S16 | `cases.prixUnitaire` sans « HT » au réel | **B.9** (union), **B.17** (oracles), H.6, C.11 a — **pas l'ancien B.17** (T4) | v1 |
| S17 | une case remplie avec le morceau de la ligne suivante | C.5 | v1 |
| S18 | la rangée d'intitulés hors du morceau de sa ligne | C.5 (position) | v1 |
| S19 | aucun `intitules` posé | **B.18** (T3) | v1 |
| S20 | la carte du contrôle élargie à `.marqueur` ET Compact écrit `.marqueur { … }` | C.11.4 (liste interdite) | v1 |
| S21 | `p()` revient à `startsWith('[')` | C.12.1, C.12.4 (le texte tapé redevient orange) — pas C.12.2 : aucun des 278 cas n'a de saisie qui commence par « [ » | v1 |
| S22 | une ligne « manque » des MENTIONS non passée par `marquer()` | C.12.3, C.11 a | v1, N8, I2 |
| S23 | `presentation` ajoutée à l'instantané | A.1, A.6 (M1 seulement) | v1 |
| S24 | la boucle de `verifier-mentions` §7 réduite à Épuré | `verifier-mentions` (`3 × PLAN.length`) | v1 |
| S25 | C.10 laissé sur Épuré seul | C.10 (`3 × PAGES.length`) | v1, m7 |
| S26 | le choix appelle `api.majDevis`, ou écrit dans `AsyncStorage` | G (lecture), `mesure-apercu` (compteur, `localStorage`) | v1, E7 |
| S27 | la clé n'est plus changée au choix | **G (lecture : `setCleCarte` dans le geste)**, `mesure-apercu` (après le choix, le cadre, pas la liste) — **pas l'arrêt de la séance**, qui arrive quand même (E13) | v1 |
| S28 | la cible droite imbriquée dans la gauche | G, le navigateur | v1 |
| S29 | `minHeight` retiré de la cible droite | G, `mesure-apercu` | v1 |
| S30 | `aria-checked` retiré d'`Option` | `verifier-emetteur`, G, `mesure-apercu` | v1, E2 |
| S31 | une rangée « Présentation » à part, sous la première | `mesure-apercu` (45 ± 0,5), G (une rangée) | v1, E5 |
| S32 | l'ancienne phrase « La présentation changera… » gardée | H.2 (oracle), `mesure-apercu` | v1 |
| S33 | les Détails ne disent pas la présentation | H.5 | v1 |
| S34 | Ec ou Ek retirés | H.6 | v1 |
| S35 | `.ligne-montant` de Classique à 20 mm | C.11 (33 mm exactement), `mesure-apercu` | v1 |
| S36 | `PRESENTATIONS_DE_L_ECRAN` dans un autre ordre | G | v1 |
| S37 | le plafond de `lire-exports` relevé dans le même commit | **aucun script** (dit : règle de M0) | v1 |
| S38 | toutes les rangées d'intitulés posées en tête du détail (même nombre) | C.5 (position) | N1 |
| S39 | `intitules.tva` posé en franchise, ou `col-tva` émise hors du réel | B.18, B.9 (union), C.5 | N2, I5 |
| S40 | `.detail { font-size: 0.8em; }` dans Compact | C.11 (`pt` seulement), C.10 | N3, T6 |
| S41 | une règle de Compact changée, `--figer` sans monter `VERSION_GABARIT` | B.15 (toutes les clés `html*`) | N4, I4 |
| S42 | `.ligne-montant { color: #CFC9BB; }` dans Classique | C.11 | N5, P9 |
| S43 | `echapper` retiré d'une case de Classique | C.2 par présentation | N6 |
| S44 | le remplacement de `.ligne-texte` perd `overflow-wrap: anywhere` | C.11 (déclarations gardées) | N7 |
| S45 | (fondu dans S22) | — | N8 |
| S46 | le fichier de référence supprimé puis refait | C.11 a (SHA-256 en dur) | N9, T5 |
| S47 | `.ligne-montant` de Compact à 20 mm | C.11 (largeur non modifiable dans Compact) | N10 |
| S48 | `composerLApercu`, ou l'enveloppe web, ignore la présentation | H.6 (Classique ≠ Épuré), H.2 (enveloppes figées) | N11, I9 |
| S49 | deux appuis rapprochés : deux séances | G (séance : le second `dansLaPresentation` rend `null`) | N12, I8 |
| S50 | `.entete-tva` à 13 mm quand `.col-tva` fait 14 | C.11 (largeurs horizontales égales) | N13, P1 |
| S51 | `cheminsImprimes` écarte tout chemin qui contient `colonnes` | C.2 (les titres des signatures ressortent empoisonnés) | N14, m9 |
| S52 | « Quantité » et « Prix unitaire » permutés dans la rangée (gabarit seul) | C.5 (texte de chaque case = sa clé) | P1 |
| S53 | Classique en franchise : le bloc des totaux posé après les conditions | C.9 (ordre par structure) | P2 |
| S54 | `assemblerLeDetail` ajoute « HT » lui-même pendant que `prixUnitaire` le perd (Épuré inchangé, Classique faux) | B.9 (union), B.17 (oracles) | P3 |
| S55 | `.detail { color: #CFC9BB; }` dans Compact | C.11 | P9 |
| S56 | la séance d'un choix repasse par l'enregistrement et la lecture | G (séance), `mesure-apercu` (annonces) | E1 |
| S57 | `dansLaPresentation` rend un successeur sans arrêter la séance | G (séance : `effacer` du premier fichier, `null` au second appel) | E3 |
| S58 | la cible affiche la clé (`etat.presentation` brut) | `mesure-apercu` (aucune clé), G (`nomDeLaPresentation`) | E4 |
| S59 | « Mon entreprise » dans un texte du dépliant | H.2 (garde) | E6 |
| S60 | `presentation_inconnue` rend « Réessayer » | G (séance) | E11 |
| S61 | le successeur compose avec `maintenant()` au lieu de l'instant gardé | G (séance : `composer` reçoit l'instant d'origine) | E1 |
| S62 | `fermerCarte` n'arrête plus le successeur | H.3 (première instruction figée) | E3 |
| S63 | `devisHtml` rend Épuré pour une présentation inconnue | C.11.7 | P20 |
| S64 | un marqueur d'identité colorié en le cherchant par « [ » dans `ligne()` ou `rangees()` | C.12.1, C.11 a (le libellé de l'acompte deviendrait orange : E1 change) | P5 |

---

## 9. La construction, étape par étape, fichier par fichier

Chaque étape finit par : `npm run verifier` (code 0), le linter au cliquet
(32), `npm run verifier-echelles` au cliquet, un commit local à chemins
NOMMÉS. L'envoi se fait après l'étape 4 (« Accélérer » : une relecture, à la
construction). Aucune migration.

### Étape 0 — les gardes, avant toute ligne de M1

| fichier | ce qui change |
|---|---|
| `scripts/verifier-apercu.mjs` | `EMPREINTES_VUES_SUR_L_IPHONE` et H.6 qui compare ; `EMPREINTE_DES_PAGES_SANS_LOGO` ; `--figer-reference` ; C.11 a |
| `scripts/donnees/apercu-pages-sans-logo.json` | écrit par `--figer-reference` sur `7d3ab3d` (Épuré seul) |

**Épreuve** : S1 et S2 (dans `detailDeLaLigne`) posés à la main, puis par le
chemin de M2 → H.6 et C.11 a parmi les ✘ ; S46 → C.11 a ; retirés. B.15 vert
sans `--figer`.

### Étape 1a — les cases, en interne (aucune chaîne ne change)

| fichier | ce qui change |
|---|---|
| `src/lib/document-devis.js` | `casesDeLaLigne`, `assemblerLeDetail`, `detailDeLaLigne` récrite par eux (§2.4) |

**Preuve** : B.15 vert SANS `--figer`, `VERSION_COMPOSITION` toujours 3. Si
B.15 rougit, la réécriture est fausse : on corrige, on ne fige pas.

### Étape 1b — le document expose (`VERSION_COMPOSITION` 4)

| fichier | ce qui change |
|---|---|
| `src/lib/document-devis.js` | `cases` sur chaque ligne (décompte et options) ; `intitules` posés par la règle du §2.3 ; `marquer()` et `marqueursDeLaPage` (sources du §5.2) ; `VERSION_COMPOSITION` 4 |
| `src/lib/instantane-devis.js` | `VERSIONS_DU_RENDU.composition` 4 (LU :59) |
| `scripts/verifier-apercu.mjs` | A.6 en dur ; B.1 (liste des clés) ; `HORS_DE_LA_PAGE` + `marqueursDeLaPage` ; `cheminsImprimes` (Épuré) pour C.9 et C.2 ; B.17 nouveau ; B.18 ; `--figer` |

**Preuve** : après `--figer`, le diff de `apercu-empreintes.json` ne change QUE
des champs `instantane` et `document` (relu ; zéro `html`) ; C.11 a vert ;
H.6 vert. MESURÉ par la critique : l'étape 1b de la v1 faisait rougir B.1 ×2,
B.6 et C.2 — la forme de la v2 doit les garder verts SANS les affaiblir
(seulement : la liste des clés de B.1, `HORS_DE_LA_PAGE`, `cheminsImprimes`).

### Étape 2 — le gabarit (`VERSION_GABARIT` 3)

| fichier | ce qui change |
|---|---|
| `src/lib/devis-html.js` | `REGLES_EPURE`, `REMPLACEMENTS`, `AJOUTS`, `feuilleDe`, `FEUILLES`, `PRESENTATIONS`, `PRESENTATION_PAR_DEFAUT` ; `devisHtml(document, polices, presentation)` qui lève sur l'inconnue ; la ligne de Classique et sa rangée (§3.3) ; `p()` et TECH-4 (§5) ; `VERSION_GABARIT` 3 |
| `src/lib/composition-apercu.js` | `options.presentation` ; `presentation_inconnue` ; `presentation` rendue ; `empreintesDeControle` : Ec, Ek |
| `src/lib/devis-pdf.js`, `src/lib/devis-pdf.web.js` | `composerPourLApercu(donnees, maintenant, options)` (§6.5) |
| `src/lib/instantane-devis.js` | `VERSIONS_DU_RENDU.gabarit` 3 |
| `scripts/verifier-apercu.mjs` | A.6 ; C.3, C.5, C.5 bis, C.6 à C.10 en boucle ; C.9 ordre par structure ; C.11 ; C.12 ; B.9 union ; B.15 `html*` ; H.2 (enveloppes) ; H.6 (Ec, Ek en dur, Classique ≠ Épuré) ; `cheminsImprimes` pour trois |
| `scripts/verifier-mentions.mjs` | §7 sur trois ; témoins des totaux dans leurs tables ; Classique, le décompte détaillé |

`--figer` ; **preuve** : aucun champ `html` (Épuré) ne change, **sans
exception** (T5) ; C.11 a vert sans rien toucher au fichier ; H.6 vert sur les
six. Puis **le poids, première mesure** (§7.12).

### Étape 3 — l'écran

| fichier | ce qui change |
|---|---|
| `src/components/ui.js` | `Option` et ses styles (§6.6) |
| `src/components/FicheEmetteur.js`, `FicheAssurance.js`, `FicheLieuDepot.js`, `FicheSousTraitant.js` | importent `Option` de `./ui` ; `FicheEmetteur` n'en garde aucune copie |
| `src/lib/etapes-apercu.js` | `creerSeance` (`presentation`, `lecture`, `dansLaPresentation`, étape `presentation`, `presentation_inconnue`) ; `PRESENTATIONS_DE_L_ECRAN`, `nomDeLaPresentation` ; `TEXTES_DE_L_ECRAN` et `TEXTES_DES_ETAPES` (§6.2) ; `phrasesDeLApercu` ; `detailsDeFabrication` ; l'ancienne phrase retirée |
| `src/components/ApercuDevis.js` | la rangée double, le dépliant, `ATTENTE` + `'presentation'`, `phrasesDeLEtat` passe `presentation` ; prop `onChoisirPresentation` |
| `src/components/CarteApercu.js` | transmet `onChoisirPresentation` |
| `src/screens/SaisieDevisScreen.js` | `seanceApercuRef`, `changerPresentationApercu`, première instruction de `fermerCarte`, la balise |
| `src/OpusApp.js` | `changerPresentationExemple`, la balise |
| `scripts/verifier-apercu.mjs` | G ; H.2 à H.5 (§7.8) ; les copies de l'ancienne phrase réécrites |
| `scripts/verifier-emetteur.mjs` | la vérification d'`Option` (§6.6) |

B.15 vert sans `--figer`. **Le poids, seconde mesure.**

### Étape 4 — les mesures, le banc, la relecture, la référence

1. `mesure-apercu` (§7.9), au navigateur (`npx expo start --web -c`, sans
   `.env`, le serveur arrêté par son numéro de processus, jamais `pkill -f`) ;
   `mesure-devis` : ses sections de la carte d'aperçu, et celles qui ouvrent une
   fiche de « Mon entreprise » portant une `Option` (le pixel près d'`Option`) ;
2. les pages des cinq exemples dans les trois présentations, à l'échelle
   d'iOS (indicatif) : les tableaux du §4 remesurés avec les vraies feuilles ;
3. le banc du §8, deux passes ;
4. la relecture adverse unique (la page, l'écran, les contrôles), un
   contradicteur par constat ; seuls les défauts qui perdent des données,
   affichent faux ou touchent à la sécurité relancent un tour ;
5. **en dernier, après les corrections** : la référence étendue aux trois
   présentations (`EMPREINTE_DES_PAGES_SANS_LOGO` à `null` dans le diff,
   `--figer-reference`, la nouvelle empreinte recopiée), dans un commit qui le
   dit ;
6. `docs/A-FAIRE.md` : le libellé de l'acompte non orange (P5), la ligne de
   Classique trop longue (P8), la répétition des intitulés en haut de page
   (Q1 c), fermer pendant une fabrication (E19).

---

## 10. Ce que seul l'iPhone peut juger

- la mise en page de l'iPhone : les largeurs réelles des cases, les retours à
  la ligne, les coupures de page, la ligne trop longue de Classique ;
- les empreintes sous Hermes (huit codes) ;
- VoiceOver (« bouton radio, coché » ou « checked »), le toucher, le temps
  d'un changement de présentation, le texte agrandi ;
- **Classique en franchise ne se verra pas** : les cinq exemples sont au réel
  (MESURÉ par la critique), et son entreprise aussi ; seul le navigateur le
  montre.

---

## 11. Les questions au propriétaire

### 11.1 Une seule question

**Q1 — Dans la présentation « Classique », où se répètent les titres des
colonnes (« Désignation · Quantité · Prix unitaire · TVA · Total ») ?**

Vos anciens devis répétaient l'en-tête du tableau en haut de chaque page. Opus
ne sait pas encore le faire avec l'iPhone ; ce qu'il peut faire, c'est le
reposer à chaque pièce.

- **(a) Au début du détail, puis de nouveau au début de chaque zone et de
  chaque pièce, et avant les options (Recommandé).** Sur un long devis, les
  titres reviennent souvent, plusieurs fois par page ; l'ordinateur de travail
  ne compte aucune page de plus (« 60 lignes » : 7 pages, et 9 avec des
  désignations aussi longues que les vôtres, avec ou sans cette répétition) ;
  et la façon de couper les pages reste celle que vous avez vue sur votre
  iPhone, sans aucune ligne coupée.
- (b) Au début du détail et de chaque zone seulement : moins de répétitions,
  mais une page peut commencer par plusieurs lignes sans titres au-dessus (sur
  l'ordinateur de travail, la page 2 de « 60 lignes » commence par six lignes
  sans titres).
- (c) En haut de chaque page, comme vos anciens devis : il faudrait construire
  la page autrement, et on ne peut pas vérifier ici, sans votre iPhone,
  qu'aucune ligne ne serait alors coupée entre deux pages ; l'iPhone ne sait
  probablement pas répéter un en-tête de lui-même (pas vérifié). À essayer dans
  une étape à part, après M1.

La construction peut commencer avec (a) : une autre réponse change une ligne
de la composition et une ligne du contrôle.

### 11.2 À lui dire, sans lui demander

- **Les pages, sur l'ordinateur de travail** (l'iPhone peut compter
  autrement) : Compact gagne une page sur « 5 postes » (5 → 4) et sur
  « 60 lignes » (7 → 6, et 8 → 7 avec de longues désignations) ; Classique en
  coûte une avec de longues désignations (8 → 9), aucune avec celles des
  exemples.
- **Une très longue désignation** (au-delà d'environ 1 600 caractères) peut
  être coupée entre deux pages dans Classique ; jamais dans Épuré ni Compact.
  Rien n'est construit contre en M1.
- **Classique en franchise** (sans colonne TVA) ne se verra pas sur son
  iPhone : son entreprise est au régime réel.
- **Le poids** : M1 peut prendre jusqu'à 20 000 octets des 79 000 qui restent
  avant le plafond ; M2 (le logo, « Mon entreprise ») aura le reste. Au-delà, on
  s'arrête et on lui demande.
- **Un défaut vu en passant, pas corrigé** : quand la nature de l'acompte
  manque, la ligne « [à compléter : acompte ou arrhes] … » des totaux est
  imprimée en noir, pas en orange. La corriger changerait la page d'Épuré
  qu'il a vue ; elle va dans la liste de ce qui reste.
- **Les textes de l'écran** (§6.2) lui seront montrés à l'essai.

Ce qui n'est PAS une question, et pourquoi : « HT » dans chaque case (une
règle tenue depuis 2c-1 : au réel, tout montant hors des totaux dit HT ou TTC) ;
l'essai qui n'est pas gardé (sa décision du 01/12 : le choix se fera dans « Mon
entreprise ») ; les traits verticaux et l'absence de fond (sa décision).

---

## 12. Les questions à lui poser sur l'iPhone

Dans Opus Dev, après `git pull` et `npx expo start -c` :

**L'écran**

1. Sur un de vos brouillons, ouvrez l'aperçu. En haut, « Ce que montre cet
   aperçu » et « Présentation — Épuré » tiennent-ils sur une seule rangée,
   sans rien couper ? Le document a-t-il gardé sa taille ?
2. Touchez « Présentation » : voyez-vous les trois choix ? Touchez
   « Classique » : que dit l'écran pendant l'attente ? Combien de temps à peu
   près avant la page ?
3. Facultatif, avec VoiceOver : après « Classique », qu'entendez-vous ?

**La page**

4. « Exemple : 60 lignes », en Classique : dans les colonnes « Prix unitaire »
   et « Total », un montant est-il coupé, passe-t-il sur deux lignes, ou
   touche-t-il le trait ?
5. Même page : les titres des zones et des pièces sont centrés ; ça vous
   convient ?
6. Même page : les titres des colonnes disent « Prix unitaire » et « TVA ».
   Préférez-vous d'autres mots (par exemple « Prix à l’unité », « Taux de
   TVA ») ?
7. Combien de pages pour « 60 lignes » en Épuré, en Classique, en Compact ?
   (L'ordinateur de travail en compte 7, 7 et 6.)
8. En Compact : le détail gris est-il sur la même ligne que la désignation
   quand il y a la place ? Se lit-il bien ?
9. Dans l'une des trois, une ligne est-elle coupée entre deux pages, ou les
   titres des colonnes seuls en bas d'une page ?
10. Revenez à « Épuré » : même nombre de pages qu'au début ?
11. « Détails de la fabrication » : les huit codes sont-ils E1 `eca09b1c`, E5
    `329616fc`, E60 `3c820a3c`, Eu `57b90ad1`, En `eb09f397`, Ec `…`, Ek `…`,
    tampon `04bea5c4` ? (Ec et Ek : les valeurs écrites à la construction.)
12. Sur un vrai brouillon, en Classique : ressemble-t-il à vos anciens devis ?
    Qu'y manque-t-il ? (La réponse prépare M2 : le logo au centre.)

**Facultatif**

13. Si votre iPhone a le texte agrandi : la rangée du haut reste-t-elle
    lisible ?
14. Sur « Exemple : 60 lignes », choisissez Classique, fermez pendant
    l'attente, rouvrez : un message ? Combien de temps ?
15. Si un de vos brouillons a une très longue désignation : en Classique,
    est-elle coupée entre deux pages ?

---

## 13. Les mesures et les fichiers de ce cahier

Dossier :
`/tmp/claude-0/-home-user-opus-project/a2127d61-1962-51f3-a8e4-0f0b428a2023/scratchpad/lot2c/modeles/M1/`

| fichier | ce qu'il mesure |
|---|---|
| `v2-mesures/variantes.mjs`, `variantes.log` | les feuilles de CE cahier (Compact §4.2, Classique §4.3 avec la quantité à 24 et à 26 mm, titres centrés, intitulés à chaque zone, pièce et options), posées par post-traitement du HTML d'aujourd'hui, à la largeur d'impression, échelle d'iOS : pages, débordements, montants sur deux lignes, sur les cinq exemples et sur « 60 lignes » à désignations de 115 caractères |
| `v2-mesures/compact34.json`, `compact46.json` | la vérification de P6 et P19 : le script de la critique rejoué avec `.titre-somme` à 34 et à 46 mm |
| `v2-mesures/t34.txt` | le temps de ce passage |
| `critique-page/`, `critique-tech/`, `critique-ecran/` | les mesures des trois critiques, citées où elles servent |
| `mesures/` | les mesures de la v1 (`extremes.log` pour les largeurs au plafond) |

Vérifié par moi pour la v2, en relisant le code : la forme de B.1 et de
`HORS_DE_LA_PAGE` (P4, T1, T2) ; le libellé fort « Total » hors du réel et
l'ordre de C.9 par `indexOf` (P2) ; `rangees()` qui n'appelle pas `p()` (P5) ;
les règles `.titre-somme` et `.ligne-montant` (m4) ; `accessibilityState` dans
`react-native-web` et les trois importateurs d'`Option` (E2) ; `creerSeance`,
qui ne garde aujourd'hui aucune lecture (E1) ; les formes figées de H.2, H.3 et
H.4 (I7) ; le crochet d'écriture de `mesure-apercu` (E7) ; la liberté des noms
`cases` et `intitules` (m9). Rien n'a été modifié dans le dépôt ni dans
Supabase.
