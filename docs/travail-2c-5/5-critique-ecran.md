# Critique adverse du cahier v1 de 2c-5 — angle ÉCRAN et EXPÉRIENCE DE L'ARTISAN

> Écrite le 27/12/2026 sur `5d44ce4`, sans rien changer au dépôt (`git status`
> vide à la fin) ni à la vraie base (aucune lecture de la vraie base n'a été
> nécessaire : rien de ce qui suit ne dépend de son contenu).
>
> **Lus** : le cahier v1 (`docs/travail-2c-5/4-cahier-v1.md`, cité « cahier
> l.N »), les trois lectures, CLAUDE.md (sections nommées), la critique écran
> de 2c-4 (modèle de forme), et le code : `src/screens/DevisScreen.js`,
> `src/screens/FicheDevisValide.js`, `src/components/VoletEnvoi.js` (survolé),
> `src/OpusApp.js` (les portes des devis, le montage des écrans),
> `src/lib/devis.js` (textes, `ficheDuDevisValide`, `libelleCarteDevisValide`,
> `rangerDansMesDevis`), `src/components/Calendrier.js`,
> `src/components/FeuilleBas.js`, `src/components/FiltresPlace.js`
> (`PastilleBascule`), `src/screens/DemandesRecuesScreen.js` (les pastilles
> de « Pour moi »), `src/components/ui.js` (`Option`),
> `src/screens/ProfilOwnScreen.js`, `src/data/devis-demo.js`,
> `scripts/verifier-devis.mjs` (4b.19), `scripts/mesure-devis.mjs`.
>
> **Mesuré** — au navigateur, Chromium 1243, en démonstration (aucun `.env`),
> servi par le serveur Expo de développement (donc `__DEV__` vrai, comme Opus
> Dev), avec les VRAIES polices d'Opus chargées par l'application
> (`Oswald_500Medium`, `Inter_400Regular`). **INDICATIF : ce n'est pas iOS.**
> Trois scripts et leurs sorties, chacun rejoué deux fois avec les mêmes
> nombres, dans `/tmp/claude-0/s/356276643999/scratchpad/2c-5-ecran/` :
> `mesure.mjs` → `mesure.log` (« Mes devis » à 393 × 852 et 320 × 568, les
> largeurs des pastilles et des mentions, le nombre de lignes des textes
> proposés) ; `mesure2.mjs` → `mesure2.log` (des variantes plus courtes) ;
> `mesure3.mjs` → `mesure3.log` (la fiche d'un devis au document rangé, à
> 320 × 568) ; et trois captures (`mes-devis-393.png`, `mes-devis-320.png`,
> `fiche-rangee-320.png`). Le serveur (groupe de processus 4253) a été lancé
> par moi et arrêté par ce numéro.
>
> Étiquettes : **LU** (fichier:ligne), **MESURÉ** (script et sortie nommés),
> **DÉDUIT** (raisonnement, non éprouvé). On ne rapporte pas ce qui est juste,
> sauf dans la dernière partie.

## Les parcours joués

Un maçon débutant, sur un iPhone, souvent sur un chantier : ouvrir « Mes
devis » ; trouver un devis accepté ; ouvrir un devis puis revenir ; écrire un
nouveau devis puis revenir ; noter « accepté » (aujourd'hui, une autre date,
trop tard), changer, retirer ; supprimer un devis noté accepté ; « Refaire » ;
une liste de plus de 200 devis ; un devis « à ranger » ; la démonstration ;
VoiceOver ; un écran de 320 points et celui du propriétaire (393). Chacun
contre le cahier (§5, §6.1, §10) et contre le code.

## Résumé

| id | gravité | en une ligne |
|---|---|---|
| ECRAN-1 | **grave** | Les six cases ne tiennent pas sur une rangée : à 320 ET à 393 points, seules les trois premières se voient (MESURÉ) |
| ECRAN-2 | **grave** | La case choisie se perd à chaque devis ouvert, et « Nouveau devis » ramène là où le brouillon qu'on vient d'écrire n'est pas |
| ECRAN-3 | **grave** | Une case peut dire « Aucun devis noté refusé. » sous la pastille « Refusés (12) », et le pied proposé est faux |
| ECRAN-4 | **grave** | « Retirer la réponse » promet « En attente » ; le devis va dans « Sans suite » quand sa validité est passée ou qu'il est remplacé |
| ECRAN-5 | **grave** | La suppression d'un devis noté accepté dirait aussi « votre client peut encore l'accepter » |
| ECRAN-6 | moyen | La fiche ne sait pas se relire après une note posée par `OpusApp` (son effet de lecture est figé par 4b.19) |
| ECRAN-7 | moyen | Le bloc de la réponse, au-dessus des boutons, pousse « Envoyer à votre client » sous la barre d'onglets à 320 × 568 ; bouton ou rangée, le cahier hésite |
| ECRAN-8 | moyen | La feuille de la réponse ne tient pas dans une `FeuilleBas`, et le calendrier n'a pas de borne haute |
| ECRAN-9 | moyen | Les mentions des cartes sont coupées à une ligne, et la date part la première (MESURÉ) |
| ECRAN-10 | moyen | VoiceOver n'entendrait ni la case ni la mention d'une carte |
| ECRAN-11 | moyen | « 1 document à ranger » ne mène nulle part, et dit faux pour un devis à ranger dont la validité est passée |
| ECRAN-12 | moyen | En 2c-5a seule, le refus `caduc` renvoie l'artisan retaper tout son devis ; sa phrase fait 7 lignes |
| ECRAN-13 | moyen | « Refaire » : ni attente, ni reprise après une coupure, et deux portes vers le même brouillon |
| ECRAN-14 | moyen | T22 vide « Pour les droits de votre client » sans le dire à l'artisan |
| ECRAN-15 | moyen | La fiche dirait la validité deux fois, et le cahier renverse une règle écrite de 2c-3b-4a sans le dire |
| ECRAN-16 | moyen | Dans Opus Dev, la grille tomberait sous huit boutons d'exemples (la première carte est déjà à y = 666) |
| ECRAN-17 | moyen | « Envoyer à votre client, puis Enregistrer dans Fichiers » : un chemin jamais relevé, et absent là où on en aurait besoin |
| ECRAN-18 | moyen | La ligne de validité s'afficherait aussi sur un devis noté accepté (« Validité dépassée » sur un contrat) |
| ECRAN-19 | mineur | « Accepter » a déjà un sens dans « Pour moi » (l'artisan accepte une demande) |
| ECRAN-20 | mineur | Des tournures à simplifier : « d’après vous », « Noté accepté », « Rien de noté », « Il … » |
| ECRAN-21 | mineur | « Hier » fermé sans phrase quand le devis est d'aujourd'hui ; « noté accepté le % » ne dit pas quelle date |
| ECRAN-22 | mineur | Une case vide ne dit pas où est le reste, et six « (0) » accueillent l'artisan qui n'a aucun devis |
| ECRAN-23 | mineur | « Refaire » disparaît sans phrase sur un devis accepté, et sans raison sur un devis « à ranger » |
| ECRAN-24 | mineur | Sur un devis « à modifier », l'action suivante (« Refaire ») n'est pas le bouton mis en avant |
| ECRAN-25 | mineur | L'ordre de « En attente » met en bas le devis qu'on vient de valider |
| ECRAN-26 | mineur | La démonstration ne fait pas vivre tous les gestes (« Hier » fermé, un « à ranger » expiré, la coupe à 200) |
| ECRAN-27 | mineur | La porte du profil dit encore à VoiceOver « Mes devis : les brouillons de chiffrage » |
| ECRAN-28 | mineur | Les questions de l'iPhone ne vérifient pas ce qui risque le plus |

**5 graves, 13 moyens, 10 mineurs.** Les cinq graves sont au sens
d'« Accélérer » : ECRAN-3, -4 et -5 font afficher un fait faux ; ECRAN-1 et
-2 sont des décisions du cahier qui ne tiennent pas (« elles restent toutes
affichées », « le choix est gardé le temps de l'écran »).

---

## ECRAN-1 — grave — Les six cases ne tiennent pas sur une rangée

**Le cahier** (§5.2, l.929-936) : « Une rangée de pastilles […] « Brouillons
(3) · En attente (2) · À modifier (1) · Acceptés (4) · Refusés (1) · Sans
suite (2) ». Elles restent toutes affichées, même à 0 (la rangée ne saute
pas) ; la rangée défile de côté sur un petit écran (à juger au doigt sur
l'iPhone, comme celle de la Place des pros). »

**Ce qui ne va pas.** Elles ne sont pas « toutes affichées », et pas
seulement sur un petit écran : sur TOUT iPhone, trois cases sur six sont
hors de l'écran au premier regard — précisément « Acceptés », « Refusés » et
« Sans suite », celles où partent les devis qu'on vient de classer. Le
débutant note « accepté », le devis quitte « En attente »… vers une case qu'il
ne voit pas : un travail fait qui ressemble à un travail perdu. C'est la leçon
de la Place des pros : « Un filtre qu'on ne voit pas est un filtre qu'on
oublie d'enlever » (CLAUDE.md l.3074) — ici, une case qu'on ne voit pas est
une case qu'on ne sait pas exister. Et une rangée qui passe à la ligne
(`flexWrap`) sauterait chaque fois qu'un nombre gagne un chiffre.

**Preuve** (MESURÉ, `mesure.log`, boîte de `PastilleBascule` :
`FiltresPlace.js:378-383`, Oswald 500 à 12 points, 12 de marge de chaque
côté, bordure de 1, 8 entre deux) : largeurs 89,3 · 89,5 · 88,6 · 84,3 ·
77,0 · 89,6 ; cumul 89 · 187 · 283 · 376 · 461 · 558. La place vaut la
fenêtre moins deux gouttières de 16 : **288 à 320 points, 361 à 393** (l'iPhone
16 du propriétaire). Entières : **3 à 320, 3 à 393** (la 4e finit à 376).
Avec des nombres à deux chiffres (cumul 94 · 197 · 295 · …) : **2 à 320**. Le
précédent qui marche, « Pour moi » : trois pastilles, cumul 81 · 169 · 267,
tient à 288 (même script).

**Proposition.** Une **grille de deux rangées de trois cases de même largeur**
— « Brouillons · En attente · À modifier » / « Acceptés · Refusés · Sans
suite » — : (288 − 2 × 8) / 3 = 90,7 points par case à 320. Le nom et le
nombre tiennent : le texte seul « En attente (124) » fait 77,3 points,
« Sans suite (131) » 77,3, « Refusés (17) » 61,0 (MESURÉ, `mesure2.log`) ; avec
une marge intérieure de 6 au plus, ou le nombre sur une seconde ligne, même
trois chiffres tiennent. Hauteur réservée 2 × 44 + 8 = 96 points : la grille
ne saute jamais. Poser Q1 avec cette mesure : les réponses A (6 cases) et B
(5) demandent la grille ; C (3 cases) tient sur une rangée. `mesure-devis`
vérifie que les six cases sont visibles, entières, à 320 et à 393.

---

## ECRAN-2 — grave — La case choisie se perd à chaque devis ouvert, et « Nouveau devis » ramène là où le brouillon n'est pas

**Le cahier** (§5.2, l.935-936) : « Le choix n'est gardé que le temps de
l'écran. » ; (§5.1, l.922-923) `zoneParDefaut(totaux)` : « « En attente » si
elle n'est pas vide, sinon la première case non vide, sinon « Brouillons » ».

**Ce qui ne va pas.** « Le temps de l'écran », c'est jusqu'au premier devis
ouvert. Chaque changement d'écran démonte le bloc entier (`key={screen}`,
`OpusApp.js:5259`, et le commentaire l.4621) ; la fiche est un écran à part
(`setScreen('devisValide')`, l.4686 ; rendue l.5754), la saisie aussi ; on
revient par `revenirDuDevis` (l.4604), qui pose `setScreen('devis')` :
`DevisScreen` renaît, et la case revient à `zoneParDefaut`. Trois parcours :

1. dans « Acceptés », il ouvre un devis, revient : il est dans « En attente » ;
2. **« Nouveau devis », il écrit son brouillon, revient : « En attente » est
   choisie, et le brouillon qu'il vient d'écrire n'est PAS à l'écran** (il est
   dans « Brouillons »). Un débutant croit qu'il n'est pas enregistré ;
3. il supprime un devis depuis sa fiche : même retour.

C'est exactement le défaut resté ouvert depuis le lot 1 : « la pastille qui
revient à « À traiter » au retour d'un devis ouvert depuis « Pour moi » »
(CLAUDE.md l.8952) — reproduit ici sur l'écran où l'on revient le plus.

**Preuve.** LU (les lignes ci-dessus) ; le parcours 2 est DÉDUIT du code
(`DevisScreen` n'existe pas encore avec des cases).

**Proposition.** La case choisie vit dans `OpusApp` (comme `decouvrirTab`),
passée en propriété. Au retour d'un devis, on choisit **la case où ce devis
se trouve maintenant** (`OpusApp` connaît l'identifiant qu'il a ouvert ; la
case vient du `rangement` relu) — un brouillon neuf ramène donc dans
« Brouillons », un devis qu'on vient de noter accepté dans « Acceptés » ;
sinon la case gardée ; `zoneParDefaut` à la première ouverture seulement.
`mesure-devis` : ouvrir un devis depuis « Acceptés » puis revenir ; « Nouveau
devis » puis revenir — le brouillon est à l'écran.

---

## ECRAN-3 — grave — Une case vide qui contredit son nombre, et un pied faux

**Le cahier** : T16 (l.164) — l'ordre de la base : « à ranger, brouillons, en
attente […], à modifier, acceptés, refusés, sans suite ; 201 lignes au plus ;
le total de chaque case compté AVANT la coupe » ; §5.2 (l.957-963) — les
textes d'une case vide (« Aucun devis noté refusé. »…) et le pied : « Seuls
les 200 devis les plus utiles sont affichés : les plus anciens des cases
« Acceptés », « Refusés » et « Sans suite » ne le sont pas. »

**Ce qui ne va pas.** La coupe suit l'ordre de T16, où les **brouillons
passent avant** « En attente ». Dès que 200 devis précèdent une case dans cet
ordre, elle est vide à l'écran **et** sa pastille garde son vrai nombre :
« Refusés (12) » au-dessus de « Aucun devis noté refusé. » — un fait faux, et
un débutant qui croit avoir perdu douze devis. 200 devis, c'est un an d'un
artisan qui en fait quatre par semaine (DÉDUIT : 150 acceptés + 40 en
attente + 10 brouillons suffisent à vider « Refusés » et « Sans suite »). Et
avec 200 brouillons (des brouillons abandonnés), c'est « En attente » qui se
vide, et le pied (« les plus anciens des cases Acceptés, Refusés et Sans
suite ») devient faux. « Les plus utiles » est en plus un jugement qu'Opus ne
peut pas tenir.

**Preuve.** LU (cahier T16 et §5.2) ; DÉDUIT pour le parcours.

**Proposition.** Une case ne dit **jamais** « Aucun devis … » quand son
`total_zone` est plus grand que zéro ; elle dit, par case, ce qui manque :
« 12 devis de cette case ne sont pas affichés : les plus anciens. » (calculé
par `total_zone` moins les cartes reçues). Mieux : reposer dès maintenant la
décision du 15/12 — une lecture par case (le cahier y pense, §13
l.1639-1640). L'essai SQL et `mesure-devis` jouent une liste coupée.

---

## ECRAN-4 — grave — « Retirer la réponse » promet « En attente »

**Le cahier** (§5.4 l.1015-1016 ; §5.6 l.1065) : « Retirer la réponse notée ?
Ce devis reviendra dans « En attente ». »

**Ce qui ne va pas.** Par la règle de la case du cahier lui-même (§4.5,
l.701-709) : sans réponse et validité dépassée → `sans_suite` (ligne 6) ; en
2c-5b, remplacé par une version validée → `sans_suite` (ligne 4). L'artisan
retire la réponse d'un devis du mois dernier, cherche dans « En attente »,
et ne trouve rien.

**Preuve.** LU (les deux passages du cahier, qui se contredisent).

**Proposition.** La phrase nomme la case que donnerait `zoneDe(devis, null,
remplaceePar, jour)` : « … Ce devis ira dans « Sans suite » : sa validité est
dépassée. » ; `verifier-devis` la fait tourner sur les trois cas (en cours,
dépassée, remplacé).

---

## ECRAN-5 — grave — « Votre client peut encore l'accepter », sur un devis noté accepté

**Le cahier** : T32 (l.180) — « la confirmation dit en plus, tant que la
validité court, que l'offre n'est PAS retirée » ; `suppressionValide`
(l.1069) : « Le supprimer d’Opus ne retire pas votre offre : jusqu’au %, votre
client peut encore l’accepter. » ; `suppressionAccepte` (l.1070, si Q4 = A).

**Ce qui ne va pas.** Lu à la lettre, un devis noté accepté dont la validité
court porte les DEUX : « … votre client peut encore l'accepter. » et « Vous
l’avez noté accepté : c’est un contrat… ». La première est fausse pour lui.
Pour un devis « refusé », elle dépend de J-C11 (« un client qui a refusé
peut-il encore accepter ? », `3-lecture-droit.md:607`). Et la feuille
s'allonge : le corps actuel fait 6 lignes à 288 points, `suppressionValide`
3, `suppressionAccepte` 5 (MESURÉ, `mesure.log`) — jusqu'à 14 lignes dans une
feuille du bas, plus le titre et deux boutons.

**Proposition.** Une phrase par cas, jamais deux : sans réponse ou « à
modifier », validité en cours → `suppressionValide` ; « accepté » →
`suppressionAccepte` seule ; « refusé » → rien tant que J-C11 n'a pas de
réponse ; validité dépassée → rien. `verifier-devis` fait tourner le choix
de la phrase.

---

## ECRAN-6 — moyen — La fiche ne sait pas se relire après une note posée par `OpusApp`

**Le cahier** : T20 (l.168) et §5.7 (l.1080-1082) — les gestes passent par
des rappels d'`OpusApp`, « chacun prend le verrou du devis, écrit, puis relit
la fiche et « Mes devis » » ; « aucun effet de plus ».

**Ce qui manque.** La fiche se lit elle-même, dans un effet qui dépend de
`[id, relire]` (`FicheDevisValide.js:214-244`) ; `relire` est un état
INTERNE, qu'`OpusApp` ne peut pas toucher, et changer l'objet
`devisValideOuvert` ne relance rien (l'identifiant ne change pas). Or 4b.19 (b)
fige ses effets « en nombre et en forme » (`verifier-devis.mjs:24592-24593`).
Restent trois voies, que le cahier ne choisit pas :

- une clé sur `<FicheDevisValide>` dans `OpusApp` : toute la fiche redevient
  « Lecture du devis… », le défilement revient en haut, VoiceOver repart du
  début, le document est relu une fois de plus — un écran qui clignote à
  chaque note ;
- une dépendance de plus à l'effet : une recopie de 4b.19 (b), que le cahier
  dit éviter ;
- **la réponse affichée vient de la ligne RENDUE par l'écriture**
  (`.select().single()`, comme M2 pour `emetteur` : « Un upsert partiel doit
  rendre la ligne ENTIÈRE », CLAUDE.md, M2), tenue par `ReponseDuDevis` ;
  `OpusApp` ne relit que « Mes devis ».

Et deux trous voisins : la feuille doit refuser de se fermer (voile, croix)
pendant l'écriture, comme celle de la suppression (`fermerFeuille`,
`FicheDevisValide.js:300-303`) — fermée en route, un échec n'a plus où se
dire ; et la réussite n'a ni vibration (`retour.reussite`) ni annonce à
VoiceOver (« Réponse notée : accepté »).

**Proposition.** La troisième voie, écrite dans le cahier ; la règle de
fermeture ; la vibration et l'annonce.

---

## ECRAN-7 — moyen — Le bloc de la réponse pousse « Envoyer à votre client » sous la barre d'onglets ; bouton ou rangée ?

**Le cahier** : §5.3 (l.967-989) — le bloc `ReponseDuDevis` « sous le numéro,
la date, le client, l'objet et le total », puis les boutons ; une « rangée
appuyable » « Réponse de votre client — Rien de noté ». Mais §3.2 (l.407-408)
parle de « « Noter la réponse de votre client » ».

**Ce qui ne va pas.** À 320 × 568, la place de « Envoyer à votre client » est
déjà basse : sur la fiche d'un devis au document rangé, la première phrase du
document (là où l'iPhone pose le bouton) est à **y = 424**, la barre
d'onglets commence à **y = 499** (MESURÉ, `mesure3.log`, branche du
navigateur). Le bloc ajouté — la ligne de validité (≈ 18), la rangée (44 à
60), deux intervalles de 12 — repousse le bouton d'environ 100 points : **sous
la barre d'onglets**, invisible sans défiler, sur les plus petits iPhone
(DÉDUIT de Chromium). Le geste du jour (envoyer le devis qu'on vient de
valider) passe derrière un geste de plus tard (noter la réponse). Et « Rien de
noté », seul, n'invite pas un débutant à appuyer.

**Proposition.** La validité et la réponse notée sont de l'INFORMATION : deux
lignes dans la carte (la structure, angle vif, sans appui). Puis, dans
l'ordre du travail : « Envoyer à votre client » (plein), « Rouvrir le
document » (bordé), **« Noter la réponse de votre client »** (bordé ;
« Changer la réponse notée » une fois notée), « Refaire », « Supprimer ».
Une porte, nommée par son geste. `mesure-devis` mesure la place du bouton
plein à 320 × 568.

---

## ECRAN-8 — moyen — La feuille de la réponse ne tient pas dans une `FeuilleBas`, et le calendrier n'a pas de borne haute

**Le cahier** : §5.4 (l.991-1012) — une `FeuilleBas`, trois choix, « Une
autre date » (« le `Calendrier` existant, borné par `bornesDeLAccord` : les
jours hors bornes sont fermés »), trois façons, l'aide, « Enregistrer » ;
§3.6 (l.542-545) — « les dates `Calendrier`, qui existent tous ».

**Ce qui ne va pas.**

1. **La hauteur.** La grille réserve six semaines : `minHeight` = 6 × (44 + 4)
   = 288 points (`Calendrier.js:150`), plus l'en-tête du mois (44) et les
   initiales des jours — environ 350. Avec trois choix (≥ 3 × 44), les
   pastilles de la date (44), trois façons (≥ 3 × 44), l'aide (4 lignes à 288
   points, MESURÉ) et « Enregistrer » : plus de 900 points. Une `FeuilleBas`
   s'arrête à 80 % (`FeuilleBas.js:66`) : 454 points à 568, 681 à 852.
   « Enregistrer » est tout en bas d'un contenu qui défile, loin sous le pli.
2. **La borne haute n'existe pas.** La grille ne connaît que `minimum`
   (`Calendrier.js:72-73`, `:155`). `bornesDeLAccord` demande aussi un
   maximum (le plus petit d'aujourd'hui et du dernier jour de validité) : une
   propriété à ajouter, avec le style grisé et `accessibilityState.disabled`
   — en promettant que les autres écrans ne changent pas d'un pixel (le
   précédent : `annees`, 2b-6, `Calendrier.js:61-71`).
3. **Le mois d'ouverture.** La grille s'ouvre sur le mois de `debut`, sinon
   d'aujourd'hui (`Calendrier.js:75`) : pour un devis expiré, tous les jours
   du mois affiché sont fermés, et l'artisan doit reculer.
4. **Jamais `FeuilleDates`** (une `FeuilleBas`) ouverte depuis une
   `FeuilleBas` : deux `Modal` empilées laissent sur iPhone un voile
   invisible qui avale les touches (CLAUDE.md l.3091 ; le rappel est écrit
   dans `FicheAssurance.js:256-258`). Le cahier ne dit pas laquelle des deux.

**Proposition.** Un mode **plein écran qui remplace le contenu de la fiche**,
comme le volet de l'envoi (`FicheDevisValide.js:633-640`), avec « ‹ Devis » en
haut et « Enregistrer » dans un pied FIXE ; la grille EN LIGNE ; un
`maximum` ajouté au calendrier ; l'ouverture sur le mois de la borne haute.

---

## ECRAN-9 — moyen — Les mentions des cartes sont coupées, et la date part la première

**Le cahier** : §5.2 (l.941-951), le tableau des mentions.

**Ce qui ne va pas.** Une ligne d'information d'une carte s'écrit sur UNE
ligne (`numberOfLines={1}`, `DevisScreen.js:130-138`). La colonne des textes
d'une carte validée mesure **173 points à 320, 246 à 393** (MESURÉ,
`mesure.log`). Largeurs des mentions proposées, en Inter 11 (MESURÉ) :
« Plus que 3 jours de validité (jusqu’au 09/01/2027) » 257,2 ; « Validité
dépassée (valable jusqu’au 09/01/2027) » 248,8 ; « Modifications demandées
(noté le 12/01/2027) » 240,8 ; « Noté accepté — accord du 05/01/2027 » 201,7 ;
« Nouvelle version de DEV-2026-0003 » 192,2. Toutes coupées à 320 ; les deux
premières aussi à 393. La coupe mange la fin : la DATE, qui est l'information.
Tiennent : « Valable jusqu’au 09/01/2027 » (147,0), « Noté refusé le
12/01/2027 » (133,4), « Remplacé par DEV-2027-0001 » (157,8).

**Proposition.** Des mentions de 170 points au plus, la date complète sur la
fiche (MESURÉ, `mesure2.log`) : « Valable encore 3 jours » 115,8 ; « Dernier
jour de validité » 117,7 ; « Validité finie le 09/01/2027 » 138,2 ;
« Modifications demandées » 134,3 ; « Accord du 05/01/2027 » 116,3 ;
« Refusé (noté le 12/01/2027) » 142,6 ; « Version 2 de DEV-2026-0003 » 154,4.
`mesure-devis` vérifie, à 320, qu'aucune mention n'est coupée.

---

## ECRAN-10 — moyen — VoiceOver n'entendrait ni la case ni la mention

**Le cahier** : rien sur l'étiquette parlée des cartes ; §7.3 ne demande que
44 points à `verifier-cibles`.

**Ce qui ne va pas.** Sur iOS, l'étiquette d'une carte REMPLACE celles de ses
enfants (`DevisScreen.js:104-108`) ; `libelleCarteDevisValide`
(`devis.js:9273-9281`) dit le numéro, l'objet, le client, le total et
« document à ranger » — pas « plus que 3 jours », ni « noté accepté ». Un
artisan qui se sert de VoiceOver ne saurait pas lesquels relancer. Et la
sélection des cases : `PastilleBascule` passe `accessibilityState.selected`
(`FiltresPlace.js:81-91`), que `react-native-web` n'émet pas en `aria-*` (la
leçon d'`Option`, `ui.js:882-887`) — `mesure-devis` ne verrait pas quelle case
est choisie.

**Proposition.** La mention entre dans `libelleCarteDevisValide` ;
`aria-selected` sur les cases (ou `Option` en `radio`) ; la ligne ou le bouton
de la réponse dit l'état ET le geste (« Réponse de votre client : rien de
noté. Noter sa réponse »).

---

## ECRAN-11 — moyen — « 1 document à ranger » ne mène nulle part, et dit faux

**Le cahier** : §5.2 (l.937-940) — « Au-dessus, une ligne d'alerte quand un
document reste à ranger : « 1 document à ranger » (la carte est en tête de
« En attente »…) ».

**Ce qui ne va pas.** Un devis « à ranger » ne reçoit jamais de réponse (T4,
l.152) : par la règle de la case, une fois sa validité passée il va dans
« Sans suite » (ligne 6), pas « en tête de En attente », et « Sans suite » se
trie par date. Quand une autre case est choisie, la ligne ne dit pas OÙ : « Un
voyant qui promet doit dire OÙ » (CLAUDE.md l.4042). Au navigateur, le
document ne se range jamais (« Le document de ce devis se fabrique et se range
sur iPhone. », `TEXTES_DE_LA_VALIDATION.rangerSurIphone`) : l'alerte y reste
pour toujours.

**Proposition.** « À ranger » est un GESTE à faire, pas une case : ses cartes
s'épinglent au-dessus de la grille, quelle que soit la case choisie (avec leur
pastille « Document à ranger »), ou la ligne devient un bouton qui ouvre le
devis (s'il n'y en a qu'un) ou choisit sa case ; au navigateur, elle dit « se
range sur iPhone ».

---

## ECRAN-12 — moyen — Avant « Refaire », le refus `caduc` renvoie retaper tout le devis

**Le cahier** : Q3 (l.278-292) recommande le refus ; §4.10 (l.847) : « en
2c-5a, avant « Refaire » : « … faites un nouveau devis. » » ; le découpage
(§0, l.90-95) livre 2c-5a sans « Refaire ».

**Ce qui ne va pas.** « Nouveau devis » part VIDE : un brouillon neuf naît
sans aucune ligne (`2-lecture-code.md:243-246`). L'artisan dont le client a
répondu trois jours trop tard doit retaper chaque ligne, chaque prix, chaque
condition : il ne le fera pas, il écrira « accepté » à une fausse date. Et la
phrase de refus fait **7 lignes à 288 points**, 5 à 361 (MESURÉ, `mesure.log`),
posée sous les choix de la feuille.

**Proposition.** Ne faire mordre `caduc` qu'avec « Refaire » (livrer les deux
ensemble, ou `caduc` en 2c-5b), et poser un bouton « Préparer une nouvelle
version » à côté du refus. Phrase plus courte : « Ce devis n’était plus
valable le 15/01/2027 (il l’était jusqu’au 09/01/2027). Pour garder ce prix,
préparez une nouvelle version. »

---

## ECRAN-13 — moyen — « Refaire » : l'attente, la reprise, et deux portes vers le même brouillon

**Le cahier** : §5.5 (l.1024-1039) ; T21 (l.169) — l'identifiant choisi par
le téléphone, « un second appui rend 23505 ».

**Ce qui manque.**

1. aucun état d'attente entre « Préparer la nouvelle version » et la saisie
   (`refaire_devis`, jusqu'à une demi-seconde pour 500 lignes, plus le réseau,
   `2-lecture-code.md` §3.5) : un second appui part ;
2. après une réponse perdue, « Réessayer » doit renvoyer le MÊME identifiant
   (la base n'est idempotente que pour lui) ; un identifiant neuf rend 23505
   (l'index unique), et l'écran doit alors OUVRIR la version qui existe, pas
   afficher une erreur — le cahier ne le dit pas à l'écran ;
3. « Un brouillon de nouvelle version existe déjà : « Refaire » l'ouvre »
   (l.1037) : un bouton nommé « Refaire » qui ouvre sans confirmation, en
   doublon de la rangée « Nouvelle version en préparation — l’ouvrir » (§5.3,
   l.981) ;
4. la confirmation fait 7 lignes à 288 points (MESURÉ).

**Proposition.** « Préparation de la nouvelle version… » dans la feuille,
qui ne se ferme pas pendant ce temps ; l'identifiant gardé jusqu'à la
réussite ; 23505 → relire par `remplace_id` et ouvrir ; quand une version
existe, plus de bouton « Refaire », la seule porte est « Ouvrir la nouvelle
version » ; le bouton s'appelle « Faire une nouvelle version » (le mot du
propriétaire le 09/11), pas « Refaire (nouvelle version) ».

---

## ECRAN-14 — moyen — T22 vide « Pour les droits de votre client » sans le dire

**Le cahier** : T22 (l.170) et §5.5 (l.1035-1036) — « La question « Pour les
droits de votre client » y est vide (T22) : si c'est un bâtiment neuf,
l'artisan répond de nouveau. »

**Ce qui ne va pas.** Rien ne le lui dit. Il avait répondu « Oui » sur la
première version ; la nouvelle a perdu la réponse en silence, et rien dans la
saisie ne le signale. Une copie qui n'a pas été faite ressemble à une copie
faite.

**Proposition.** Quand l'ancienne version portait « Oui », la ligne de tête
de la nouvelle le dit : « La réponse « bâtiment neuf » n’a pas été recopiée :
répondez de nouveau dans « Le chantier ». » — et se tait une fois la question
répondue.

---

## ECRAN-15 — moyen — La validité dite deux fois, et une règle renversée sans le dire

**Le cahier** : §5.3 (l.970-971) — « Valable jusqu’au 09/01/2027 inclus ».

**Ce qui ne va pas.** La fiche dit déjà « Validé le 21/12/2026 · valable 30
jours à compter de cette date » (MESURÉ, `mesure3.log` ; composé par
`ficheDuDevisValide`, `devis.js:9433`). La ligne nouvelle la répète
autrement, deux lignes plus bas. Et la règle de 2c-3b-4a était écrite :
« « valable N jours à compter de cette date » : `validite_jours` du bloc,
jamais une date de fin calculée (la règle de calcul est au juriste) »
(`devis.js:9078-9081`). T7 la renverse (J-C2 est toujours ouverte) sans
nommer ce renversement ; « inclus » est une promesse que J-C2 peut changer.

**Proposition.** Une seule ligne : « Validé le 21/12/2026 — valable jusqu’au
20/01/2027 (30 jours) » ; et le cahier dit qu'il change la règle de 2c-3b-4a,
pour que le propriétaire le voie. « inclus » : à la critique du droit.

---

## ECRAN-16 — moyen — Dans Opus Dev, la grille tomberait sous huit boutons d'exemples

**Le cahier** : §5.2 ne dit pas où se pose la grille ; §10.1 Q1 (l.1491-1493)
demande au propriétaire « vois-tu la rangée … ? ».

**Ce qui ne va pas.** Le propriétaire n'essaie que dans Opus Dev (CLAUDE.md,
« Expo Go ne peut plus ouvrir Opus »). Là, l'en-tête de « Mes devis » porte la
ligne du compte, « Ma base de postes », un titre et huit boutons d'exemples :
**la première carte est à y = 666, à 393 × 852 comme à 320 × 568** (MESURÉ,
`mesure.log`). Une grille posée après les exemples commencerait vers y = 610
sur son iPhone, et sous l'écran à 320 (DÉDUIT) ; 2c-5c y ajoute un neuvième
exemple.

**Proposition.** La grille juste sous la ligne du titre et de « Nouveau
devis », avant « Ma base de postes » ; les exemples d'Opus Dev en pied de
liste.

---

## ECRAN-17 — moyen — « Envoyer à votre client, puis Enregistrer dans Fichiers »

**Le cahier** : Q4 A (l.298-300) et `suppressionAccepte` (l.1070) — « Gardez-en
d’abord une copie : « Envoyer à votre client », puis « Enregistrer dans
Fichiers ». »

**Ce qui ne va pas.**

1. **Jamais relevé.** Aucun essai de 2c-4 ne nomme cette action dans la
   feuille de partage (recherche dans `docs/travail-2c-4/` : absente) ; elle
   n'est pas dans les exclusions, donc probablement là — NON MESURÉ ;
2. **absent là où on en a besoin** : pas de bouton d'envoi au navigateur ni
   sur Android (`FicheDevisValide.js:282`), en démonstration (l.283), ni pour
   un bloc d'essai hors d'Opus Dev (l.285, `essaiAilleurs`) — c'est-à-dire
   pour tous les devis d'aujourd'hui, hors d'Opus Dev ;
3. **le mauvais cadre** : le volet dirait ensuite « Le partage s’est fait.
   Opus ne sait pas si le devis est arrivé chez votre client » pour une copie
   qu'on garde pour soi.

**Proposition.** Une question de l'iPhone d'abord (l'action est-elle dans la
feuille ?) ; un texte qui ne dépend pas d'elle : « Gardez-en d’abord une
copie (le document, et ce que votre client vous a signé ou écrit). »

---

## ECRAN-18 — moyen — La ligne de validité sur un devis noté accepté

**Le cahier** : §5.3 (l.970-971) — la ligne de validité, sans condition.

**Ce qui ne va pas.** Un devis noté accepté le 05/01, rouvert le 20/01 :
« Validité dépassée : il était valable jusqu’au 09/01/2027. » Le débutant lit
« mon contrat n'est plus valable ». Même gêne sur un devis refusé.

**Proposition.** La ligne de validité ne s'affiche que sans réponse ou sur
« à modifier » ; sur un devis accepté, rien (`caduc` garantit déjà que
l'accord est arrivé à temps).

---

## ECRAN-19 — mineur — « Accepter » a déjà un sens dans « Pour moi »

LU : le bouton « Accepter » de « Pour moi » (`DemandesRecuesScreen.js:474`) —
l'artisan accepte une DEMANDE — et la notification « a accepté votre
demande » (`OpusApp.js:5398`). Dans « Mes devis », « Acceptés » voudra dire :
le client a accepté le DEVIS. Le cahier traite la collision de « ranger »
(§1.3) mais pas celle-ci. **Proposition** : la feuille dit « Votre client
accepte ce devis » ; la ligne d'une demande dans « Pour moi » ne dit jamais
« accepté » d'un devis ; la question au propriétaire si le mot de la case
doit changer.

## ECRAN-20 — mineur — Des tournures à simplifier

`noteAccepte` (l.1053) : « Noté accepté le %. Accord de votre client : le %,
%, d’après vous. » — 3 lignes à 288 (MESURÉ) ; « d’après vous » sonne comme un
doute d'Opus envers l'artisan. **Proposition** : « Vous l’avez noté accepté le
12/01/2027 : accord du 05/01/2027, par message. » (474 points, deux lignes à
288, MESURÉ, `mesure2.log`) ; « Aucune réponse notée » plutôt que « Rien de
noté » ; des choix qui reprennent les cases (« Accepté », « Refusé »,
« Modifications demandées ») ; « Par écrit (e-mail, SMS…) » plutôt que « Par
écrit, par message » — le propriétaire dit que l'accord arrive « par e-mail »
(cahier l.120). À relire contre la règle de vocabulaire du §6.3.

## ECRAN-21 — mineur — « Hier » fermé sans phrase ; une date sans nom

« Hier » est fermé quand le devis a été validé aujourd'hui, mais `horsDelai`
(l.1062) ne couvre que le cas du devis expiré. **Proposition** : « Ce devis
a été validé aujourd’hui : l’accord ne peut pas dater d’hier. ». Et
`changerAccepte` (l.1064), « Vous l’aviez noté accepté le % », ne dit pas si
la date est celle de la note ou celle de l'accord : écrire « accepté (accord
du %) ».

## ECRAN-22 — mineur — Une case vide ne dit pas où est le reste ; six « (0) » pour un débutant

Les textes du §5.2 (l.957-959) disent ce qu'est la case, pas où sont les
autres devis. Le précédent de « Pour moi » : « UNE VUE VIDE DIT LAQUELLE, ET
OÙ EST LE RESTE » (`DemandesRecuesScreen.js:323-334`). **Proposition** :
« Aucun devis en attente : un devis validé arrive ici tant que vous n’avez
pas noté la réponse de votre client. » ; et quand l'artisan n'a AUCUN devis,
pas de grille : l'écran vide d'aujourd'hui, « Aucun devis pour le moment » et
« Nouveau devis » (`DevisScreen.js:191-199`).

## ECRAN-23 — mineur — « Refaire » disparaît sans phrase

§5.3 (l.988-989) : absent sur un devis noté accepté et sur un devis « à
ranger ». Sur un devis accepté, l'artisan ne sait pas pourquoi : la fiche
pose déjà une PHRASE à la place d'un bouton qui ne mènerait nulle part
(`FicheDevisValide.js:252-296`) — même chose ici : « Noté accepté : pour des
travaux en plus ou différents, faites un nouveau devis. ». Sur un devis « à
ranger », aucune raison n'est donnée (les gardes de `refaire_devis` ne
demandent pas le document) : le permettre, ou dire pourquoi.

## ECRAN-24 — mineur — Sur « à modifier », l'action suivante n'est pas celle qu'on met en avant

§5.3 (l.986-989) : « Envoyer à votre client » reste le seul bouton plein. Sur
un devis dont le client demande des modifications, renvoyer le même devis ne
sert à rien ; « Faire une nouvelle version » devrait être le bouton plein
(2c-5b).

## ECRAN-25 — mineur — Le devis qu'on vient de valider tombe en bas de « En attente »

T16 (l.164) trie « En attente » par fin de validité la plus proche. Un devis
validé aujourd'hui pour 90 jours y est le dernier : après la chaîne « Valider
et numéroter », puis le retour, l'artisan le cherche en bas. Se règle avec
ECRAN-2 (revenir sur la case du devis, et le faire défiler jusqu'à lui).

## ECRAN-26 — mineur — La démonstration ne fait pas vivre tous les gestes

§5.8 (l.1092-1100). Il manque : un devis au document rangé validé
AUJOURD'HUI (pour voir « Hier » fermé et la borne basse) ; un devis « à
ranger » expiré (ECRAN-11) ; une liste coupée (ECRAN-3), au moins par un jeu
de `mesure-devis` ; en 2c-5b, un brouillon de nouvelle version et un devis
remplacé. (Juste : les devis validés de démonstration existants ont des dates
CALCULÉES, `devis-demo.js:711-736` — ils ne vieilliront pas.)

## ECRAN-27 — mineur — « Mes devis : les brouillons de chiffrage »

L'étiquette parlée de la porte du profil (`ProfilOwnScreen.js:370`) dit
encore « les brouillons de chiffrage » ; c'est faux depuis 2c-3b, et plus
encore avec des devis acceptés et refusés. La changer casse les sélecteurs
de `mesure-devis` (`mesure-devis.mjs:905` et d'autres) : à décider, et à
recopier dans le même commit.

## ECRAN-28 — mineur — Les questions de l'iPhone ne vérifient pas ce qui risque le plus

§10.1 (l.1489-1515). À ajouter : les six cases se voient-elles sans défiler
sur ton iPhone ? ; ouvre un devis depuis « Acceptés » et reviens : es-tu
toujours dans « Acceptés » ? ; « Nouveau devis », puis reviens : vois-tu ton
brouillon ? ; « Enregistrer » se trouve-t-il sans chercher ? ; VoiceOver sur
une carte de « En attente » dit-il « plus que N jours » ? La question 1
(« Défile-t-elle de côté ») tombe avec la grille.

---

## Ce que j'ai vérifié et trouvé juste

- **Garder les valeurs de `statut` et d'`etat`** (T1, T14) protège l'ancienne
  application : une carte d'un état inconnu s'affiche en brouillon
  (`DevisScreen.js:98`), et `ouvrirUnDevis` n'ouvre que `brouillon` et `remis`
  (`OpusApp.js:4663-4670`). Ajouter une CLÉ est la bonne forme.
- **Passer les gestes par des rappels d'`OpusApp`** (T20) laisse intacts les
  `api.<nom>` et la colle de l'envoi que fige 4b.19 (c) et (d) — sauf la
  relecture de la fiche (ECRAN-6).
- **Aucune couleur nouvelle**, et la case se lit dans son nom : conforme à la
  règle « la couleur ne porte jamais l'information seule » et à la décision
  du 15/12 (« Validé » en noir). La case choisie en orange avec l'encre
  `C.surAccent` (`FiltresPlace.js:384-388`) : lisible (4,92 : 1, CLAUDE.md).
- **Les cases font 44 points** par leur boîte (`minHeight: TOUCHE`,
  `FiltresPlace.js:378-383`), jamais par un `hitSlop`.
- **La feuille de la réponse n'a aucun champ à taper** : aucun clavier ne peut
  l'enfermer (la leçon du 04/10).
- **« Rien de choisi d'avance »**, et « Enregistrer » qui n'écrit rien tant
  qu'un choix manque, avec une ligne qui dit lequel : les leçons de 2b-4 et de
  M2 (une proposition ne s'écrit qu'après un appui).
- **Les choix en boutons radio** existent déjà, avec leur rôle et
  `aria-checked` (`Option`, `ui.js:876-898`).
- **La confirmation avant de changer un « accepté »**, et la réponse
  réversible (T3) : un geste qui a son inverse.
- **OP035 et OP036 sans « Réessayer »** : conforme aux refus définitifs
  (`estUnRefusDefinitif`).
- **Les dates de la démonstration calculées** depuis aujourd'hui (§5.8), comme
  les devis validés de démonstration d'aujourd'hui.
- **« À relancer » n'est pas un geste** (T18) : aucune notification au
  client, et la case triée par fin de validité donne la liste sans rien
  inventer.

**Ce que cette critique n'a pas pu vérifier** : rien sur l'iPhone (Yoga,
CoreText, le pouce, VoiceOver réel) ; les hauteurs et largeurs viennent de
Chromium, à l'échelle du navigateur ; aucun écran de 2c-5 n'existe, donc les
parcours sur des cases (ECRAN-2, -4, -25) sont DÉDUITS du code qui les
porterait.
