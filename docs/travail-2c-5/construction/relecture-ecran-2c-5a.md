# Relecture unique de 2c-5a — angle ÉCRAN et PARCOURS (27/12/2026)

Relu sur `af2efa4` (la construction, `git log 9f5122d..HEAD` : f46e30d,
0f6a250, 8feb5a0, 6aa6651, 65ce3b4, 052b9d8, 1fdadea, 6394c49, 09a63c0,
af2efa4). Lu : `git diff 9f5122d..HEAD -- src`, les passations 1 à 4,
`notes-c4.md`, `questions-iphone-2c-5a.md`, le cahier v2 §5. Joué : chaque
parcours de l'artisan, contre le code ET au navigateur, en démonstration
(sans `.env`), sur mon propre serveur Expo (un `git clone` sous `/dev/shm`,
port 8231, `--clear`), par Playwright et de VRAIS événements tactiles
(`Input.dispatchTouchEvent`), à 320 × 568 et 393 × 852 (et 375 × 667 pour le
texte agrandi). Puis chaque constat CONTREDIT. Le serveur a été arrêté par
son groupe de processus, le clone effacé. **Aucune écriture sur la vraie
base, aucune modification du dépôt** (ce rapport n'est pas commité).

Les scripts et les captures sont dans
`/tmp/claude-0/s/356276643999/scratchpad/ecran/` (scripts `p1-grille.mjs`
à `p14-mentions.mjs`, `lib.mjs`, `agrandir.mjs`) et
`/tmp/claude-0/s/356276643999/scratchpad/ecran/captures/` — un dossier de
travail, qui peut disparaître.

## En bref

- **1 grave** : une fiche restée ouverte au-delà de minuit garde le « jour »
  de sa dernière lecture : « Aujourd’hui » écrit la date de la VEILLE, sans
  erreur, et l'écran affiche « Ce devis a été validé aujourd’hui » pour un
  devis validé la veille (E-1).
- **1 moyen** : les confirmations (accord tardif, changer, retirer) et les
  erreurs vivent dans un pied FIXE qui ne défile pas ; en texte agrandi, sur
  un petit iPhone, leurs boutons sortent de l'écran (E-2).
- **11 mineurs** (E-3 à E-13).
- **Ce qui tient** : les six cases, la case par défaut, le retour dans la
  bonne case et sur la bonne carte, l'accord tardif, « Hier » fermé, la
  bande, la suppression, la case coupée, les textes du cahier au caractère
  près ; l'envoi (2c-4b) et la validation (2c-3b-4b) passent toujours.

## Ce qui a été vérifié, et tient

| parcours | relevé |
|---|---|
| `mesure-devis`, sections `2c-3b-4a`, `2c-3b-4b`, `2c-4b`, `2c-5a` (dans mon clone, port 8231) | **105 ✔, 0 ✘, code 0** — la chaîne de validation jusqu'au bout, y compris un brouillon créé dans la séance (`DEV-2026-0005`), la fiche de 2c-4b et les 30 états du volet d'envoi |
| la grille à 393 × 852 | six onglets de 115 × 44, deux rangées (y 500 et 552), la barre du bas à 783 ; « En attente (3) » choisie par défaut ; compte « 5 brouillons · 37 validés, dont 2 documents à ranger » (captures `grille-393.png`) |
| la grille à 320 × 568 | onglets de 90,7 × 44 ; première carte « En attente » à y 666 (`grille-320.png`) — voir E-6 |
| noter « Accepté », « Une autre date » (24/12), « Par écrit », sur `DEV-2026-0001` | rien de pré-choisi ; « Enregistrer » sans choix → « Choisissez sa réponse. » (annoncé) ; calendrier : du 21 au 27/12 ouverts, le reste fermé ; fiche : « Validé le 21/12/2026 (valable 30 jours) » puis « Vous l’avez noté accepté le 27/12/2026 : accord du 24/12/2026, par écrit. » ; retour → « Acceptés (30) » choisie, la carte défilée à l'écran (y 253), pied « 2 devis de cette case ne sont pas affichés : les plus anciens. » (`mode-*.png`, `fiche-apres-393.png`, `retour-acceptes-393.png`) |
| changer accepté → refusé | confirmation `changerAccepte` au caractère près, « Le noter autrement » → « Vous l’avez noté refusé le 27/12/2026. » ; retour → « Refusés (2) » (`confirm-changer-393.png`) |
| « Modifications demandées », puis retirer | confirmation « … ira dans « En attente ». » ; puis « Aucune réponse notée » ; retour « En attente (3) », la carte défilée (`confirm-retirer-393.png`) |
| accord tardif (« Sans suite » `DEV-2025-0030`, « Aujourd’hui », « Sur papier ») | la phrase tardive au caractère près, « Le noter accepté » ; écrit « … sur papier, après la fin de validité (le 12/12/2025). » ; retour « Acceptés (30) », « Sans suite (0) » (`confirm-tardif-*.png`, `fiche-sanssuite-*.png`) |
| « Hier » fermé (`DEV-2026-0004`, validé le jour même) | la phrase `hierFerme`, seul le 27/12 ouvert au calendrier (`hier-ferme-*.png`) |
| la bande « à ranger » (`DEV-2026-0002`, `DEV-2025-0029`) | ligne `pasEncore`, aucun bouton « Noter » ; titre de la bande juste |
| la suppression | un devis accepté : `suppressionAccepte` sous le texte de 2c-3b-4a ; un devis en attente : `suppressionOffre` « jusqu’au 20/01/2027 » (`suppr-accepte-393.png`) |
| la case coupée | « Acceptés (29) » : 28 cartes et la phrase des non classés (vu par le constructeur 4 jusqu'à la 28e ; ma molette à (0, 0) n'atteignait pas le bas — sans conséquence) |
| les mentions à 320 | non tronquées (170 px) |
| la place de « Envoyer à votre client » à 320 × 568 (la phrase web qui le remplace) | y 444 sans réponse (424 avant 2c-5a : ECRAN-7), 460 après un accord tardif ; la barre du bas à 499 et la bande de démonstration de 25 px : sur la vraie base, sans la bande, le bouton tient |
| VoiceOver (arbre d'accessibilité, `ariaSnapshot`) | la grille est un `tablist` de six `tab` avec `[selected]` ; les cartes portent leur mention dans leur étiquette ; les choix du mode sont des `radio` — voir E-7 |
| console | aucune erreur, hors les avertissements de dépréciation de react-native-web |

## Les constats

### E-1 — GRAVE — une fiche ouverte au-delà de minuit écrit la date de la veille, et l'écran affiche faux

**Constat.** Le « jour » que le mode utilise vient de `rangement.jour`, lu
une fois : à l'ouverture de la fiche, après une écriture, après « Ranger le
document » (`lireLeRangementDeLaFiche`, `src/OpusApp.js` l. 4772, appelée
l. 4825, 4827, 4840, 4904). Rien ne le relit à l'ouverture du mode, ni au
retour d'arrière-plan (aucun `AppState` dans `OpusApp.js`), ni avant
d'écrire. Or `jourDeLAccord` rend `b.maximum` pour « Aujourd’hui »
(`src/lib/reponse-devis.js` l. 503-505), `hierPermis` calcule « Hier » depuis
lui (l. 493-498), `bornesDuCalendrier` en fait le maximum du calendrier
(l. 486-489), et `phraseDeLaSuppression` juge la validité avec lui
(l. 581-593). Fiche laissée ouverte le soir, téléphone verrouillé, client qui
appelle le lendemain matin :

- « Aujourd’hui » écrit l'accord de la VEILLE, et la base l'accepte (dans
  ses bornes) : **une date fausse rangée sans erreur** ;
- sur un devis validé la veille, le mode dit « Ce devis a été validé
  aujourd’hui : son accord ne peut pas dater d’hier. » — **faux** ;
- le jour réel ne peut pas être choisi du tout (le calendrier s'arrête à la
  veille) ;
- la phrase de suppression peut dire « jusqu’au … » d'une offre finie depuis
  minuit (ou l'inverse).

**Preuve.** `p9-minuit.mjs` et `p9b-minuit.mjs` : fiche ouverte le 27/12,
`page.clock.fastForward` de 25 h, sans recharger. Calendrier : maximum
toujours le 27/12 ; « Aujourd’hui » → la fiche affiche « Vous l’avez noté
accepté le 28/12/2026 : accord du 27/12/2026 ». Sur `DEV-2026-0004` (validé
le 27), le lendemain, le mode montre encore la phrase `hierFerme` et seul le
27/12 est ouvert (`captures/minuit.png`, `captures/minuit-0004.png`).

**Contradiction.** C'est rare : il faut franchir minuit fiche ouverte. Mais
sur l'iPhone, une application suspendue garde son état en mémoire toute une
nuit ; et c'est précisément le geste du cahier (le client rappelle, on note
« Aujourd’hui »). La ligne rendue par la base s'affiche ensuite (« accord du
27/12 »), donc l'artisan PEUT voir l'erreur et la corriger par « Changer la
réponse » — mais rien ne l'y invite, et avant d'écrire l'écran affiche une
phrase fausse. Ni perte, ni sécurité ; « affichage faux » et une donnée
fausse écrite en silence : **grave maintenu**.

**Correction.** Relire le rangement (`lireLeRangementDeLaFiche(id,
{ discret: true })`) à l'ouverture du mode, et le relire (ou comparer
`rangement.jour` au jour de Paris du téléphone) dans `ecrireLaReponse` avant
d'écrire : si le jour a changé, recalculer et redemander. En plus, relire au
retour d'arrière-plan (`AppState` → `active`) quand une fiche est ouverte.
Un essai de `mesure-devis` avec `page.clock` le tiendrait.

### E-2 — MOYEN — en texte agrandi, les boutons des confirmations et des erreurs sortent de l'écran

**Constat.** Les confirmations (accord tardif, changer, retirer) et le
message d'erreur avec « Réessayer » sont rendus dans le pied FIXE du mode
(`<View style={s.pied}>`, `src/components/ReponseDuDevis.js` l. 362 ; style
l. 410), sous un `ScrollView` en `flex: 1`. Le pied ne défile pas : quand la
phrase est longue et le texte agrandi, il pousse ses boutons sous la barre du
bas ou hors de l'écran, et rien ne permet de les atteindre. L'application ne
plafonne pas l'agrandissement (aucun `maxFontSizeMultiplier` ni
`allowFontScaling` dans `src/`).

**Preuve.** `p5-agrandi.mjs`, le texte agrandi SIMULÉ (tailles et
interlignes multipliés comme le fait iOS : xxxLarge 1,353, AX1 1,786, AX2
2,143, AX3 2,643), la confirmation de l'accord tardif :

| écran | facteur | boutons (y) | barre du bas | atteignables |
|---|---|---|---|---|
| 320 × 568 | 1,35 | 395 – 439 | 498 | oui |
| 320 × 568 | 1,786 | 594 – 708 | 498 | **non** (hors de l'écran) |
| 320 × 568 | 2 | 724 – 846 | 498 | **non** |
| 375 × 667 | 1,353 | dans l'écran | 592 | oui |
| 375 × 667 | 1,786 | « Le noter accepté » 529 – 581, « Annuler » 589 – 643 | 592 | « Annuler » sous la barre |
| 375 × 667 | 2,143 | hors de l'écran | 592 | **non** |
| 393 × 852 | 1,786 | dans l'écran | 766 | oui |
| 393 × 852 | 2,643 | 925 – 1 069 | 766 | **non** |

Capture `captures/agr-tardif-320-1.786.png` : la phrase remplit l'écran, les
boutons ne se voient pas.

**Contradiction.** C'est une simulation au navigateur, pas Dynamic Type sur
l'iPhone (la mise en page iOS peut différer de quelques points). Rien n'est
perdu : « ‹ Devis » reste en haut et ressort du mode sans rien écrire. Mais
l'artisan qui a agrandi son texte ne PEUT PAS confirmer un accord tardif ni
un changement, ni réessayer après une erreur, sur un iPhone SE ou un 8.
**Moyen maintenu** (pas grave : rien de faux, rien de perdu).

**Correction.** Mettre la phrase de confirmation (et le message d'erreur)
dans le `ScrollView`, et ne laisser dans le pied que les deux boutons ; ou
donner au pied un `maxHeight` et son propre défilement.

### E-3 — MINEUR — la grille déborde en texte agrandi

**Constat.** Une case de la grille a une hauteur FIXE (`height: TOUCHE`,
`src/screens/DevisScreen.js` l. 509) et un texte sur deux lignes
(l. 198). En AX1, le texte (57 px) dépasse la case de 44 : les rangées se
chevauchent, et le « (3) » blanc de la case choisie déborde sur le fond beige,
illisible.

**Preuve.** `p12-grille-agr.mjs`, `captures/grille-agr-1.786.png` ; à 1,35,
rien ne déborde (`captures/agr-grille-320-1.35.png`).

**Contradiction.** Seulement aux tailles d'accessibilité ; les onglets
restent touchables. Mineur.

**Correction.** `minHeight: TOUCHE` au lieu de `height`, et laisser la rangée
grandir.

### E-4 — MINEUR — quitter pendant l'écriture ramène dans l'ANCIENNE case

**Constat.** Pendant l'écriture, le retour du mode est désactivé
(`onPress={ecriture ? undefined : onRetour}`, `ReponseDuDevis.js` l. 290),
mais pas la barre de retour de l'application. La quitter pendant l'envoi
ramène à « Mes devis » sur la case d'avant, alors que le devis est parti
ailleurs.

**Preuve.** `p10-course.mjs` : « Enregistrer » (refusé), puis « Revenir en
arrière » de la barre du haut 30 ms après → « Mes devis » sur « En attente »,
le devis compté dans « Refusés (2) ».

**Contradiction.** Rien n'est perdu ni faux : les compteurs sont justes, le
devis est dans sa nouvelle case. Seul le retour automatique manque. Mineur.

**Correction.** Garder la barre de retour inerte pendant l'écriture (comme
la garde de la saisie pendant la validation), ou poser la case du retour à la
fin de l'écriture même si la fiche est partie.

### E-5 — MINEUR — « Aujourd’hui »/« Hier » : la question et la phrase fermée ne sont pas annoncées comme telles

**Constat.** Dans le mode, les choix sont des `radio` sans `radiogroup` ; les
questions (« Quand… », « De quelle façon ? ») sont du texte simple, pas des
titres ; « Hier » fermé est une vue simple (non accessible, `disabled` sans
rôle) avec sa phrase en texte ; le titre de la bande n'est pas un titre ; le
changement de case au retour n'est pas annoncé.

**Preuve.** `p13-a11y.mjs` (`ariaSnapshot`) : `radio` × n sans groupe,
`text: Quand…`, `text: Hier`, `text: <phrase hierFerme>`, titre de bande en
`text`.

**Contradiction.** VoiceOver lit tout dans l'ordre et les choix sont
actionnables ; c'est une lecture moins claire, pas un blocage. Non vérifié
sur l'iPhone. Mineur.

**Correction.** `accessibilityRole="radiogroup"` sur chaque groupe,
`accessibilityRole="header"` sur les questions et le titre de la bande,
« Hier » en `radio` désactivé avec la phrase en `accessibilityHint`, et une
annonce de la case au retour.

### E-6 — MINEUR — à 320 × 568, la bande pousse la grille sous la barre du bas

**Constat.** Avec deux cartes « à ranger » et la phrase `bandeSurIphone`, la
grille commence à y 558 (rangées 558 et 610), sous la barre du bas (499) :
au premier affichage, l'artisan ne voit pas les cases.

**Preuve.** `p1-grille.mjs`, `captures/grille-320.png` (premier « En
attente » à y 666, l'écart 3 noté par les constructeurs).

**Contradiction.** La liste défile, et la bande dit vrai (ce qui est à ranger
passe d'abord) ; sur la vraie base, la bande de démonstration (25 px) n'est
pas là, et la phrase `bandeSurIphone` ne s'affiche pas sur l'iPhone. Mineur,
mais c'est une décision d'écran (bande repliée au-delà d'une carte ?).

**Correction.** À montrer au propriétaire : replier la bande au-delà d'une
carte, ou mettre la grille au-dessus de la bande.

### E-7 — MINEUR — `dernierDevisRange` n'est jamais vidé

**Constat.** `dernierDevisRange` (`OpusApp.js` l. 4215) est posé à chaque
rangement (l. 4660) et jamais vidé ; `poserLaCaseDuRetour` le prend quand la
saisie n'a pas de devis (l. 4672). « Nouveau devis » quitté sans rien écrire
vise donc, au retour, le brouillon d'AVANT.

**Preuve.** Lu dans le code (`OpusApp.js` l. 4215, 4660, 4672) ; pas joué
au navigateur.

**Contradiction.** La case est juste (« Brouillons ») ; seul le défilement
vise une carte qui n'est pas celle qu'on vient de quitter. Mineur.

**Correction.** Vider `dernierDevisRange.current` à l'ouverture d'une saisie
neuve.

### E-8 — MINEUR — une lecture du rangement qui échoue cache « Noter » sans « Réessayer »

**Constat.** Quand le rangement ne se lit pas, la fiche affiche `nonLue` et
cache le bouton « Noter la réponse », sans proposer de relire ; il faut
quitter et rouvrir la fiche.

**Preuve.** Lu dans le code : `ReponseDuDevis.js` l. 100 (état
`illisible` → `TR.nonLue`, sans bouton), et `lireLeRangementDeLaFiche`
(`OpusApp.js` l. 4772), qui n'est rappelée qu'à l'ouverture, après une
écriture ou un rangement. Pas joué au navigateur (la route coupée).

**Contradiction.** Rien de faux, rien de perdu ; le geste revient en
rouvrant. Mineur.

**Correction.** Un « Réessayer » qui rappelle
`lireLeRangementDeLaFiche(id)`.

### E-9 — MINEUR — « notez-le » sur un devis où l'on ne peut pas noter

**Constat.** `ficheFinie` invite « … notez-le. » sur un devis « à ranger »
dont la validité est finie (`DEV-2025-0029`), alors qu'aucun bouton
« Noter » n'existe tant que le document n'est pas rangé ; et sur un devis
« à modifier » fini, l'invitation reste alors qu'une réponse est notée.

**Preuve.** `p6-bande.mjs` (`DEV-2025-0029` : `pasEncore` et `ficheFinie`
ensemble), `p8-amodifier.mjs` (`DEV-2025-0032`).

**Contradiction.** La ligne `pasEncore`, juste au-dessus, dit qu'il faut
ranger d'abord ; l'artisan comprend. Mineur.

**Correction.** Ne pas montrer `ficheFinie` quand la zone est `a_ranger`, ni
quand une suite est notée.

### E-10 — MINEUR — la confirmation `changerAccepte` quand on renote « Accepté »

**Constat.** Changer seulement la date ou la façon d'un « Accepté » demande
la confirmation `changerAccepte` (« Vous l’aviez noté accepté (accord du …).
Le noter autrement ? S’il l’a vraiment accepté, le contrat … »), qui parle de
défaire un accord alors qu'il reste accepté.

**Preuve.** Lu dans le code : `ReponseDuDevis.js` l. 236-243 — dès que la
réponse déjà notée est « Accepté », toute écriture passe par
`confirmationDuChangement`, quelle que soit la nouvelle suite. Joué au
navigateur seulement pour accepté → refusé (où la phrase est juste).

**Contradiction.** Rien de faux n'est ÉCRIT ; une phrase inexacte avant un
appui. Mineur (proche d'« affichage faux », mais sans conséquence).

**Correction.** Pas de confirmation (ou une phrase propre) quand la suite
reste « Accepté ».

### E-11 — MINEUR — après sa propre écriture partie dans un délai dépassé, « modifiée entre-temps »

**Constat.** Une écriture dont la réponse se perd mais qui est arrivée : le
renvoi conditionné sur `note_le` touche 0 ligne et l'écran dit « modifiée
entre-temps » (`issueDeLaReponse`, 0 ligne → `entreTemps`), alors que c'est
la sienne.

**Preuve.** Lu dans le code (`issueDeLaReponse`, `reponse-devis.js` :
0 ligne sur changer/retirer → `entreTemps` ; `ecrireLaReponse`, `OpusApp.js`,
qui relit alors le rangement). Pas joué (il faudrait une réponse perdue
après l'arrivée).

**Contradiction.** La fiche relit, la réponse affichée est juste ; seule la
phrase accuse « un autre appareil ». Mineur.

**Correction.** Comparer la ligne relue à ce qui a été envoyé, et dire
« enregistrée » quand elle est égale.

### E-12 — MINEUR — `questions-iphone-2c-5a.md` dit deux choses inexactes

**Constat.** Q14 parle du « texte rouge » : la phrase de la suppression de
compte est dans le paragraphe en encre (`dangerTexte`, couleur `C.ink`),
sous un titre rouge. Q3 dit « sans rien écrire » d'un geste qui n'écrit de
toute façon rien (aucun brouillon n'est créé).

**Preuve.** `ConfidentialiteScreen.js` (le paragraphe `dangerTexte`) ; le
texte de Q3 et Q14.

**Contradiction.** Le propriétaire trouvera quand même ; mais une question
qui décrit autre chose que l'écran fait douter. Mineur.

**Correction.** « Sous le titre rouge « C’est définitif » » ; reformuler Q3.

### E-13 — MINEUR — « Ma base de postes » passe au pied de la liste

**Constat.** La porte « Ma base de postes » (et les exemples d'Opus Dev) est
désormais au pied, après jusqu'à 28 cartes.

**Preuve.** `DevisScreen.js` (le pied de la `FlatList`) ; au navigateur, il
faut faire défiler toute la case.

**Contradiction.** Écart 1 des constructeurs, assumé ; la porte existe aussi
ailleurs (« Mon profil »). Mineur, à montrer.

**Correction.** Décision du propriétaire : la garder en tête, au-dessus de la
grille.

## Ce qui a été regardé et n'est PAS un constat

- un `git pull` avant la migration montrerait toutes les cases à (0) : couvert
  par l'ordre de livraison (la base d'abord) ;
- « Acceptés » est rangée par la date où la réponse a été NOTÉE, alors que la
  carte montre la date de l'accord : voulu par la base (section 57) ;
- la place d'« Envoyer à votre client » descend de 20 à 36 points à 320 ×
  568 : tient sur la vraie base (sans la bande de démonstration).

## Ce qui n'a PAS été vérifié

- rien sur l'iPhone : VoiceOver réel, Dynamic Type réel, le pouce sur les
  onglets de 90 points, le passage de minuit d'une application suspendue ;
- le texte agrandi est une simulation au navigateur ;
- la vraie base : aucune lecture n'a été nécessaire pour cet angle (rien n'y
  a été écrit) ;
- l'arrière-plan pendant une écriture.
