# La relecture unique de 2c-5b — l'écran, le parcours, le droit et les textes

Écrite dans la nuit du 29 au 30/12/2026, sur `19076da`
(`git diff 17792f7..19076da`). Rien n'est modifié dans le dépôt, hors ce
fichier. Gravité : **grave** = perte de données, affichage faux, sécurité, ou
Opus qui ne démarre plus ; **moyen** ; **mineur**. Chaque constat porte sa
preuve (MESURÉ ou LU) et sa contradiction : ce qui plaide contre lui, et
pourquoi il reste.

## 1. Le bilan

| gravité | nombre | lesquels |
|---|---|---|
| grave | **0** | — |
| moyen | **3** | ED-1, ED-2, ED-3 |
| mineur | **9** | ED-4 à ED-12 |

**Aucun texte ne retire l'ancienne offre, ni ne dit qu'elle l'est.** Les deux
phrases approuvées le 29/12 sont dans `legal.js` mot pour mot (MESURÉ, à la
machine). Les trois moyens ont la même forme : le geste est juste, et un texte
voisin, ou un état rare, ne dit pas encore qu'il existe.

**Rien ici n'empêche la migration B** : aucun constat ne touche la base. ED-1,
ED-2 et ED-3 sont des textes et un branchement d'écran, à faire avant le
`git pull` du propriétaire.

## 2. Comment

- un clone de `19076da` sous `/dev/shm`, mon serveur Expo (port 8233, en
  démonstration, sans `.env`), Chromium, de vrais événements tactiles, à
  320 × 568 et 393 × 852 ;
- les trois sections « 2c-5b » de `mesure-devis`, rejouées : code 0 ;
- les sections VOISINES rejouées : « Mes devis » et la fiche (2c-3b-4a, 2c-5a),
  la validation (2c-3b-4b), le volet d'envoi par ses exemples (2c-4b) : code 0,
  aucune en échec ;
- dix parcours à moi, dans une copie de `mesure-devis` restée dans le clone
  (jamais commitée) : le texte agrandi (× 1,35 et × 2), la lecture ratée, la
  réponse notée après coup, le client supprimé, l'ancien supprimé, la version
  déjà validée ailleurs, le double appui, « à ranger », refusé, validité finie,
  la validation d'une version, l'arrivée en deux temps du haut du brouillon ;
- `issueDeLaVersion`, `corpsDeLaVersion`, `boutonDeLaVersion` et
  `phrasesDeLaVersion` faites tourner sous `node` ;
- le droit : C. civ. 1113 à 1121, 1116, 1193, contre chaque phrase du §3 du
  plan.

## 3. Les constats

### ED-1 — moyen — la confirmation de « Valider et numéroter » dit que, ensuite, on ne pourra QUE supprimer

- **Ce qui se lit**, avant CHAQUE validation, celle d'une version comprise :
  « … Ensuite, il ne se modifiera plus : **vous pourrez seulement le
  supprimer**, et son numéro ne sera redonné à aucun autre devis de ce
  compte. » (`TEXTES_DE_LA_VALIDATION.confirmationCorps`, LU
  `src/lib/devis.js:9147` ; MESURÉ à l'écran, sur la feuille de validation
  d'une nouvelle version, à 393 × 852).
- **Pourquoi c'est un défaut de 2c-5b** : depuis cette étape, un devis validé
  se corrige — par une nouvelle version. L'artisan qui voit une faute après
  avoir validé a lu, l'instant d'avant, que sa seule issue était de supprimer.
  C'est exactement le geste que « Faire une nouvelle version » évite. Aucun
  document de 2c-5 ne relève cette phrase (MESURÉ : la chercher dans
  `docs/travail-2c-5/` ne rend rien).
- **Contredit** : le devis lui-même, c'est vrai, ne se modifie pas ; et depuis
  2c-4b on pouvait déjà l'envoyer, depuis 2c-5a en noter la réponse. La phrase
  était donc déjà courte. Mais « seulement » portait sur ce qu'on fait d'un
  devis FAUX, et c'est 2c-5b qui la rend inexacte. Pas grave : elle fait
  hésiter, elle ne fait rien perdre.
- **Correction** (à montrer au propriétaire, c'est un texte de lui montré) :
  « Ensuite, il ne se modifiera plus : pour le changer, vous ferez une nouvelle
  version, avec un autre numéro. Vous pourrez le supprimer, et son numéro ne
  sera redonné à aucun autre devis de ce compte. » Le texte est recopié dans
  `verifier-devis` et dans `mesure-devis` (`CORPS`, section 2c-3b-4b) : les
  trois ensemble.

### ED-2 — moyen — « il vous le dit en haut du brouillon » : pas quand la lecture échoue, et rien ne le montre

- **La promesse** : `versionCorps` finit par « si une réponse n'est pas
  reprise, il vous le dit en haut du brouillon ».
- **Ce qui se passe** : ces phrases viennent d'une lecture À PART
  (`api.rangementDuDevis`), dont l'échec est avalé : ni phrase, ni
  « Réessayer » (LU `src/screens/SaisieDevisScreen.js:1483-1487`,
  `() => {}`).
- **MESURÉ** : la gouttière de la démonstration (une ligne urgente, un paiement
  à la signature), la version préparée, cette seule lecture rejetée comme une
  coupure. Le brouillon s'ouvre avec « Nouvelle version du devis n°
  DEV-2026-0003 du 30/12/2026. » et RIEN d'autre : ni la signature, ni
  l'urgence, zéro « Réessayer », et « Pour le remettre : ce devis — aucun
  point ». L'artisan peut valider sans savoir. Rouvert, la lecture revenue, les
  deux phrases sont là.
- **Où ça arrive** : juste après une coupure — le parcours des questions 8 et 9
  de l'essai sur l'iPhone (le mode avion retiré « quelques secondes » avant).
- **Contredit** : le plan l'a écrit (§2, étape 5 : « Lecture ratée :
  `versionDe` seul, jamais « supprimé » ») — mais pour ne pas dire
  « supprimé » à tort, pas en relisant la promesse de la feuille. Et les trois
  réponses non reprises tombent du côté qui PROTÈGE le client (8e jour, pas
  d'urgence, pas de bâtiment neuf) : aucun risque de droit, un défaut
  d'information. C'est la règle du 05/10 : un travail qui n'a pas pu se faire
  ne doit jamais ressembler à un travail fait.
- **Correction** : sur un échec de cette lecture, une ligne de plus dans le
  bloc — par exemple « Opus n'a pas pu vérifier ce qui n'a pas été repris du
  devis n° …. » — et « Réessayer », qui ne relance qu'elle.

### ED-3 — moyen — l'ancien noté accepté APRÈS la validation de sa version : personne ne le dit, aux deux bouts

- **Le cas** : l'artisan envoie le devis, en fait une nouvelle version, la
  valide, l'envoie ; le client accepte… l'ancien, qui était encore valable. La
  base le permet, et c'est juste (C. civ. 1116 et 1118).
- **MESURÉ** (la paire de la démonstration, DEV-2025-0034 et 0035) :
  1. dans le mode de la réponse de l'ancien, « Accepté » : aucune phrase sur la
     version — `accepteAvecVersion` ne se dit que pour une version en
     BROUILLON (LU `reponse-devis.js:891-894`) ;
  2. l'ancien noté accepté, la fiche de la VERSION dit toujours seulement
     « Fait suite au n° DEV-2025-0034 du 28/12/2025. », et propose « Faire une
     nouvelle version » en premier, avant « Changer la réponse notée » ;
  3. la version se note « Accepté » à son tour sans un mot.
  Or la base REND ce fait à cette fiche : `ancien: { accepte: true, … }`
  (MESURÉ), et rien ne le lit hors du brouillon.
- **Pourquoi c'est moyen** : le garde-fou existe pour le cas sans danger (un
  brouillon, que la base refuse de valider) et manque pour le cas qui en a un :
  deux offres dehors, dont une est devenue un contrat. Si l'artisan envoie, ou
  laisse accepter, la seconde, il peut avoir deux contrats pour le même travail.
- **Contredit** : l'artisan vient de noter lui-même l'accord ; la carte de
  l'ancien dit « Une version plus récente existe. » et son numéro ; la version
  nomme l'ancien. Rien d'affiché n'est faux. Et le risque « deux offres en même
  temps » est écrit au cahier (§12.2) — mais comme tenu par la confirmation,
  qui se lit AVANT, pas au moment où l'une des deux est acceptée.
- **Correction** (deux textes, sans la base) : sur la fiche d'une version, tant
  que l'ancien est noté accepté : « Le devis n° …, auquel celui-ci fait suite,
  est noté accepté. » ; sous « Accepté », quand la version est validée : « Une
  version plus récente est validée (n° …) : si votre client l'a déjà, il peut
  encore l'accepter jusqu'au … » (la seconde date n'est pas rendue par la base
  aujourd'hui : s'arrêter à « il peut encore l'accepter tant qu'elle est
  valable »). À relire avec J-C5.

### ED-4 — mineur — le volet d'envoi renvoie encore à « un nouveau devis »

- LU `src/lib/envoi-devis.js:130-132` et `172` : une pièce qui manque
  (`suiteManquantes`), une attestation décennale finie (`avisDecennaleFinie`,
  `avisDecennalesFinies`) et une copie figée illisible (`refusBlocIllisible`)
  finissent par « … puis **faites un nouveau devis** ». Depuis 2c-5b, refaire
  soixante lignes n'est plus nécessaire : « Faire une nouvelle version » relit
  « Mon entreprise » du jour, donc la nouvelle attestation.
- **Contredit** : une version EST un nouveau devis, la phrase n'est pas fausse ;
  et pour un devis noté accepté, c'est bien un nouveau devis qu'il faut (la base
  refuse la version). Le cas de l'attestation est pourtant celui que le
  propriétaire vivra en janvier.
- **Correction** : « … puis faites une nouvelle version de ce devis » quand le
  devis n'est pas noté accepté ; sinon la phrase d'aujourd'hui.
  `refusBlocIllisible` peut rester : une version d'un bloc illisible n'est pas
  éprouvée.

### ED-5 — mineur — supprimer l'ANCIEN fait taire les phrases « non repris »

- MESURÉ : la version en brouillon dit la signature et l'urgence ; l'ancien
  supprimé depuis sa fiche, le brouillon rouvert ne dit plus que « Nouvelle
  version du devis n° DEV-2026-0003 du 30/12/2026 (supprimé d'Opus). » LU
  `reponse-devis.js:872-873` (`!supprime && …`) : la base relit l'ancien, qui
  n'existe plus. La confirmation de cette suppression ne le dit pas.
- **Contredit** : les réponses perdues protègent le client ; il faut supprimer
  l'ancien AVANT d'avoir répondu ; et garder ces faits demanderait des colonnes.
- **Correction** : à écrire dans `docs/A-FAIRE.md` ; au plus, « Vérifiez « Le
  chantier », « Conditions » et la réparation urgente. » sous
  `versionDeSupprime`.

### ED-6 — mineur — un client supprimé du carnet : la version naît sans client, le haut du brouillon ne le dit pas

- MESURÉ : la fiche de l'ancien dit « M. Rossi » (son nom FIGÉ) ; le client
  supprimé du carnet, la version s'ouvre sur « Pour qui ? — À choisir », le haut
  du brouillon ne parle que de la signature et de l'urgence, et la réponse « À
  quel titre ? » n'est plus montrée. La feuille annonçait « les mêmes lignes et
  les mêmes conditions ».
- **Contredit** : « À choisir » se lit tout de suite dessous, et « Pour le
  remettre » le compte (« ce devis — 1 point ») : on ne peut pas valider sans
  client. Le client n'est ni une ligne ni une condition.
- **Correction** : facultative — « Le client de ce devis n'est plus dans votre
  carnet : choisissez-le de nouveau. »

### ED-7 — mineur — le haut du brouillon arrive en deux temps : tout descend de 124 points, sans annonce

- MESURÉ, la lecture tenue puis lâchée : « Pour le remettre » passe de 269 à 393
  (320 × 568) et de 247 à 371 (393 × 852), **124 points** dans les deux cas, avec
  deux phrases ; il y en a quatre au plus. Un appui lancé à ce moment tombe sur
  autre chose. Et VoiceOver n'est pas prévenu : aucune annonce, et ce
  bloc d'`EnteteDevis` ne pose pas `accessibilityLiveRegion` (qui n'existe de
  toute façon que sur Android).
- **Contredit** : une fois, à l'ouverture, dans la première seconde ; la règle
  « Accélérer » range les sauts d'affichage dans `A-FAIRE`.
- **Correction** : attendre cette lecture (bornée, une seconde) avant de montrer
  le brouillon, ou annoncer la première phrase à son arrivée. À grouper avec
  ED-2.

### ED-8 — mineur — la version déjà validée ailleurs s'ouvre sous « Devis validé », sans son numéro

- MESURÉ (la réponse de la base simulée : `statut: 'remis'`) : la barre du haut
  dit « Devis validé » au lieu de « DEV-2025-0035 ». LU
  `VersionDuDevis.js:134` : `onOuvrir({ id, statut })`, alors que
  `versionAOuvrir` passe le numéro.
- **Contredit** : la carte, juste dessous, porte le numéro ; le cas demande deux
  téléphones.
- **Correction** : `refaire_devis` ne rend pas le numéro ; l'écran peut le
  prendre au rangement une fois lu. À laisser dans `A-FAIRE`.

### ED-9 — mineur — quarante secondes sans aucune sortie quand le réseau ne répond pas

- LU : la feuille reste inerte pendant l'appel (croix, voile, « Annuler »),
  `api.faireUneNouvelleVersion` attend 20 s (`DELAI_VALIDATION`), et un second
  appel part sur une coupure (`OpusApp.js`, `faireUneNouvelleVersion`) : 40 s au
  pire, sur « Préparation de la nouvelle version… ».
- **Contredit** : c'est la règle de « Valider et numéroter » ; hors ligne, les
  deux échecs sont immédiats ; laisser sortir ferait ouvrir un brouillon par
  surprise — et le code sait déjà quoi dire si la fiche est quittée.
- **Correction** : aucune maintenant ; à juger sur l'iPhone, sur un réseau de
  chantier.

### ED-10 — mineur, au juriste — « c'est un contrat » pour un accord arrivé APRÈS la fin de validité

- OP036 `accepte` : « si votre client l'a accepté, c'est un contrat, qui ne se
  change qu'avec son accord ». Un accord tardif n'est qu'une proposition du
  client (C. civ. 1117, 1118 al. 3) : c'est DROIT-A1 de 2c-5a, dont la
  confirmation dit « Le contrat ne se forme que si vous l'acceptez à votre
  tour ».
- **Contredit** : cette phrase ne se lit que si la réponse a été notée ailleurs
  entre-temps (sinon le bouton n'existe pas) ; elle est conditionnelle ; et
  2c-5a a demandé à l'artisan d'accepter à son tour avant de noter.
- **Correction** : à poser au juriste avec J-C15 ; rien à changer avant.

### ED-11 — mineur — deux conditions recopiées méritent un second regard, et rien ne le dit

- **Le prix du devis lui-même** : `cout_devis_centimes` est recopié (LU, section
  58 de `schema.sql`, et `CHAMPS_DEVIS` de la démonstration). Un devis payant
  refait redemande son prix, au même client, pour le même travail.
- **Un délai écrit avec des dates** (« du 12 au 20 janvier ») est recopié tel
  quel, même passé.
- **Contredit** : « les mêmes conditions » l'annonce, l'avis du devis payant se
  relit sous « À vérifier », et le délai est dans l'en-tête, sous les yeux.
- **Correction** : `A-FAIRE` ; la première au juriste (le client doit-il payer
  deux fois l'établissement du devis ?).

### ED-12 — mineur — des lignes qui commencent par « : », et des guillemets qui restent seuls

- MESURÉ à 320 points, texte agrandi de 35 % : « Ce devis-ci ne change pas / :
  si votre client l'a déjà… » ; et, à la taille ordinaire, « « / Conditions » »
  en haut du brouillon. Les espaces avant « : », « ; » et dans les guillemets
  sont ordinaires.
- **Contredit** : c'est vrai de presque tous les textes d'Opus (ECRAN-1 de M1) ;
  les étapes 5 et 7 l'ont vu.
- **Correction** : dans la passe typographique, pas ici.

## 4. Les textes contre chaque état

| l'état de l'ancien | ce qui se lit | vrai ? |
|---|---|---|
| à ranger, validité en cours | « Faire… » ; « si votre client l'a déjà, il peut encore l'accepter jusqu'au …, et vous restez tenu par lui » (MESURÉ) | oui : une condition (1116) ; « vous restez tenu » est la lecture qui protège |
| à ranger, validité finie | « il était valable jusqu'au 20/11/2025 » (MESURÉ) | oui |
| en attente, dernier jour compris | le corps « court », encore le jour même (MESURÉ sous `node`) | oui |
| sans suite (validité finie) | « il était valable jusqu'au … » (MESURÉ) | oui : 1117 |
| à modifier | la version juste après « Envoyer » ; le corps « court » tant que la validité court | oui : une demande de changement n'est pas une acceptation (1118 al. 3) ; que l'offre survive à une contre-proposition est au juriste, et « vous restez tenu » est la prudence |
| refusé | « Ce devis-ci ne change pas. », rien de promis (MESURÉ) | oui : l'effet d'un refus sur l'offre n'est pas dit |
| accepté, sans version | « Noté accepté : pour des travaux en plus, faites un nouveau devis. », aucun bouton (MESURÉ) | oui : 1193 |
| accepté, avec une version en brouillon | « Ouvrir la nouvelle version » ; le brouillon dit qu'elle ne se valide pas ; la base refuse (MESURÉ) | oui |
| accepté, avec une version validée | rien | **ED-3** |
| supprimé | « (supprimé d'Opus) », « (supprimé) » — seulement si la base l'a dit | oui ; **ED-5** |
| rangement pas lu | ni bouton, ni ligne, jamais « supprimé » (LU `leRangementDe`) | oui ; **ED-2** pour le brouillon |
| fin de validité illisible | « Ce devis-ci ne change pas. » (MESURÉ sous `node`) | oui |

**Le droit, phrase par phrase.** Aucune ne retire l'ancienne offre (1115 et
1116 : une offre à délai ne se retire pas librement une fois parvenue), aucune
ne dit « annule et remplace », « remplace », « n'est plus valable » pour une
offre en cours. « Pour des travaux en plus, faites un nouveau devis : il ne
remplace pas celui-ci » dit 1193 sans le citer. La CGU dit « tant qu'il est
valable, votre client, s'il l'a déjà, peut encore l'accepter » : la même règle.
Aucun texte ne promet que la page du nouveau devis nomme l'ancien (MESURÉ : sa
page ne le nomme pas). La ligne de la FICHE « Fait suite au n° … », elle,
pourrait le laisser croire à l'artisan : la question 12 de l'essai sur l'iPhone
le lui dit, à garder.

**Les deux phrases approuvées**, comparées à la machine à `8-reponses.md`,
espaces réduites : « « Faire une nouvelle version » prépare un nouveau
brouillon… peut encore l'accepter. » et « Une nouvelle version garde le numéro
et la date… même si vous le supprimez. » sont dans `legal.js`, entières.

## 5. Ce qui est juste, et qu'il ne faut pas défaire

- **deux appuis rapprochés** sur « Préparer la nouvelle version » : UN appel, un
  brouillon (MESURÉ, deux `touchStart` à 65 ms) ;
- **le texte agrandi** : à × 1,35 et × 2, la feuille défile, rien ne déborde en
  largeur, le titre tient sur deux lignes ; à 320 points les deux boutons
  passent sous le bord et s'atteignent en défilant (MESURÉ : 346 points de
  hauteur pour 426 de contenu à × 1,35, 316 pour 806 à × 2). À la taille
  ordinaire, ils se voient sans défiler, à 320 comme à 393 ;
- **VoiceOver** : chaque bouton a son rôle, son libellé et son état fermé
  pendant l'appel (`aria-disabled`) ; la feuille est `aria-modal` ; l'attente et
  l'échec s'annoncent ; la mention « Fait suite à … » est dans le libellé de la
  carte. La croix et le voile s'appellent tous les deux « Fermer » : c'est
  `FeuilleBas`, pas cette étape ;
- **aucun geste ne pousse « Envoyer à votre client »** : la version vient après
  lui, dans tous les états ;
- la confirmation se referme par « Annuler », la croix et le voile, et n'écrit
  rien ; une coupure garde le même identifiant ; une réponse perdue devient
  « Ouvrir la nouvelle version » ; la fiche quittée, rien ne s'ouvre (sections
  2c-5b rejouées) ;
- **les parcours voisins** — la réponse du client, la validation, la
  suppression, les cases de « Mes devis », les trente états du volet d'envoi —
  tiennent leurs mesures d'avant (sections rejouées) ;
- **la suppression** : celle de l'ancien dit que l'offre survit (« le supprimer
  d'Opus ne retire pas votre offre ») ; celle du brouillon dit que l'ancien ne
  change pas.

## 6. Ce que je n'ai pas vérifié

- rien sur l'iPhone : le toucher, VoiceOver, le vrai texte agrandi (ici simulé
  en multipliant les tailles), WebKit, CoreText ;
- « Envoyer à votre client » et son volet au-dessus de la version : ils
  n'existent pas au navigateur (LU seulement) ;
- le rangement illisible sur la FICHE (LU seulement) ;
- la vraie base : aucune lecture n'y était utile à cet angle.
