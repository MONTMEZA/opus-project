# Préparation de 2c-5b, angle 2 : l'écran, l'API, la démonstration

29/12/2026. Relecture du cahier `docs/travail-2c-5/6-cahier-v2.md` (§5.2 à
§5.9, §10.2, et ce qu'ils supposent dans §4.6 et §4.10) contre le code
d'aujourd'hui (`796715f`, dont `src/`, `scripts/` et `supabase/` sont ceux de
la migration A). **Rien n'est construit** : aucun fichier de `src/`,
`scripts/` ou `supabase/` n'a changé.

Chaque affirmation porte sa source : **LU** (fichier:ligne d'aujourd'hui),
**MESURÉ** (commande et résultat) ou **DÉDUIT**. « le cahier » veut dire la v2.

---

## 0. En bref : ce que le constructeur doit changer au cahier

Par ordre de gravité. Le détail est aux paragraphes cités.

| n° | ce que le cahier prévoit | ce que le code dit | ce qu'il faut faire | § |
|---|---|---|---|---|
| E1 | après une coupure, le second appel rend « la version existante » (`existante: true`) | la base ne rend les trois « non repris » qu'au PREMIER appel : la réponse perdue, l'artisan ne les verra jamais | les rendre aussi pour une version existante, et les relire par le rangement | 4, 5 |
| E2 | `urgencesRetirees` : « 2 lignes « réparation urgente » ne sont pas reprises » | les lignes SONT recopiées ; seule leur marque ne l'est pas : la phrase dit une perte qui n'a pas lieu | la récrire (texte proposé) | 7 |
| E3 | `versionCorps` : « … il peut encore l’accepter jusqu’au 09/01/2027… » pour tout devis | faux sur un devis dont la validité est finie, et sans objet sur un devis noté refusé | trois formes, par la règle de `phraseDeLaSuppression` | 7 |
| E4 | la fin [Q5 = A] « La page de la nouvelle version dira qu’elle fait suite à celui-ci. » | la page ne le dira qu'en 2c-5c | elle n'entre PAS en 2c-5b ; elle naît avec 2c-5c | 7 |
| E5 | « ouvrir la nouvelle version » depuis la fiche de l'ancienne | la fiche n'a pas de `key` : d'une fiche à l'autre, son état local reste (échec, « à ranger » forcé, mode de la réponse) | une clé par ouverture | 6 |
| E6 | `ouvrirUnDevis({ id, statut: 'brouillon' })` ouvre la version | une version existante peut être déjà VALIDÉE (la saisie la renvoie alors à sa fiche, par un détour) ; et `ouvrirDevis` ne garde que l'identifiant | la base rend aussi le `statut` ; les « non repris » passent par le rangement, pas par la porte | 4 |
| E7 | la ligne « version » de la carte, appuyable, 44 points | elle contredit ECRAN-7 et T34 (une seule porte), et pousse « Envoyer » SOUS la barre à 320 × 568 (MESURÉ : 500, la barre à 499) | une ligne COURTE, sans appui ; le bouton est la seule porte | 2 |
| E8 | `acompte_a_la_signature` recopié VIDE | `false` (« Dès le 8e jour », choisi) devient vide : pour un client « pour son entreprise », la page change sans un mot | ne remettre à vide que `true` | 5 |
| E9 | OP036 `ancien_accepte` à la validation | aujourd'hui OP036 serait « à réessayer » dans la chaîne de validation | l'ajouter aux refus définitifs, et aux deux listes des contrôles qui l'excluent EXPRÈS | 8 |
| E10 | T25 : « l'écran le dit » quand l'ancien est noté accepté | aucun texte ne le dit avant la validation | une ligne dans la saisie de la version, et une phrase au moment de noter | 7 |

**Recoupé avec les deux autres préparations** (`preparation-1-base.md`,
`preparation-3-controles.md`, écrites en même temps, sans se lire) : la base
arrive seule à E6 et E8 (`nullif(x, true)`, le `statut` rendu), et prouve E10
(`fait_suite_a.accepte`). Sur E1, elle rend les trois « non repris » à CHAQUE appel
de `refaire_devis` : la coupure est réparée. **Une différence reste à trancher à la
construction** : rendus par ce seul appel, ils sont perdus dès qu'on rouvre le
brouillon depuis « Mes devis » ; je propose de les mettre AUSSI dans
`fait_suite_a` (§5). Et leur test doit être « vide », pas « pas vrai » : un artisan
qui répond « Non » a répondu, la phrase doit se taire. Les vérifications côté base
qui rougissent sont dans la préparation 3 ; le §11 ne redit que l'écran.

---

## 1. Ce que 2c-5a a déjà posé pour 2c-5b

- **La base** attend les deux liens : `zone_de` prend `p_plus_recente`,
  `rangement_de` prend `p_plus_recente jsonb` et `p_fait_suite_a jsonb` et
  rend `version_plus_recente` et `fait_suite_a` (LU `supabase/schema.sql`
  20490-20563). `rangement_du_devis` et `mes_devis_en_liste` passent `null`
  partout : ce sont ces DEUX fonctions que 2c-5b recrée, à signature égale.
- **Le jumeau** aussi : `rangementDe` accepte `plusRecente` et `faitSuiteA`
  (LU `src/data/devis-demo.js` 1140), mais `rangementDuDevisDe` (1497) ne les
  passe pas.
- **`reponseDansLeRangement`** garde les autres clés du rangement quand une
  réponse vient d'être écrite (LU `src/lib/reponse-devis.js`) : une version
  connue ne s'efface pas en notant « Refusé ». Rien à changer.
- **Aucun texte de 2c-5b** n'est dans `TEXTES_DE_LA_REPONSE` (LU, l'en-tête du
  fichier, l. 40) ; `OP036` n'est nulle part dans `src/`, sauf un commentaire
  (`src/lib/erreurs.js` 647).

---

## 2. Le bouton, sa place, et la ligne de la carte

### 2.1 La règle (une fonction pure, `boutonDeLaVersion(rangement)`)

À écrire dans `src/lib/reponse-devis.js`, à côté de `boutonDeLaReponse`, et à
faire tourner par `verifier-devis`. Dans cet ordre, la première qui vaut :

| état lu dans le rangement | ce que montre la fiche |
|---|---|
| le rangement n'est pas lu (`lecture`, `illisible`) ou c'est un brouillon | rien : jamais « Faire… » sur un état qu'on ne connaît pas |
| `version_plus_recente` existe (brouillon ou validée), **même noté accepté** | « Ouvrir la nouvelle version » |
| noté accepté, aucune version | la phrase `pasDeVersion`, aucun bouton |
| tout le reste : en attente, à modifier, refusé, sans suite, **à ranger** | « Faire une nouvelle version » |

Le cahier ne dit rien du deuxième cas quand l'ancien est ACCEPTÉ (T25 permet de
noter « Accepté » un devis qui a déjà une version). Sans cette ligne, l'artisan
ne retrouverait plus le brouillon à supprimer que par « Mes devis », alors que
c'est ce que lui demande OP036 `ancien_accepte`.

### 2.2 L'ordre, mesuré

MESURÉ dans une copie du dépôt (effacée depuis), en démonstration, sous
Chromium, la fiche forcée dans sa forme de l'iPhone (« Envoyer » plein, « Rouvrir »
bordé). Haut et bas de « Envoyer à votre client », en points. La démonstration a
une bande de 25 points que la vraie base n'a pas : **sur la vraie base, retirer
25**. La barre du bas commence à 499 (320 × 568) et à 783 (393 × 852).

| ce qu'on ajoute | 320 × 568 | sur la vraie base | 393 × 852 |
|---|---|---|---|
| rien (aujourd'hui) | 452-496 | 427-471, visible | 400-444 |
| le bouton « Faire… » après « Noter la réponse… » | 452-496 | 427-471, visible | 400-444 |
| le bouton « Faire… » juste sous « Envoyer » | 452-496 | 427-471, visible | 400-444 |
| une ligne COURTE dans la carte (une ligne à 320) | 472-516 | 447-491, **visible** | 420-464 |
| la ligne du cahier (« … existe : DEV-2027-0001, validée le … ») | 488-532 | 463-507, **coupé de 8** | 436-480 |
| la ligne appuyable de 44 points du cahier | 500-544 | 475-519, **coupé de 20** | 448-492 |

Ce qui en sort :

1. **les boutons ne poussent jamais « Envoyer »** : ils sont tous dessous.
   L'ordre du cahier se construit tel quel : « Envoyer » (plein), « Rouvrir »,
   « Noter » ou « Changer », la version, « Supprimer » ; et, sur un devis « à
   modifier », la version juste après « Envoyer » ;
2. **c'est la ligne de la CARTE qui pousse**. Elle doit tenir sur UNE ligne à
   320 points : 262 points de large (MESURÉ), corps 11. Largeurs mesurées :

   | texte | largeur | tient ? |
   |---|---|---|
   | « Nouvelle version en préparation. » | 169 | oui |
   | « Une version plus récente existe. » | 167 | oui |
   | « Une version plus récente existe : DEV-2027-0001. » | 259 | de justesse ; non avec un rang à cinq chiffres (264) |
   | « Fait suite au n° DEV-2026-0003 du 12/12/2026. » | 246 | oui (251 à cinq chiffres) |
   | « Nouvelle version du devis n° DEV-2026-0003 du 12/12/2026. » | 317 | non |

3. **la ligne n'est pas appuyable.** ECRAN-7 l'interdit déjà pour les deux
   autres lignes, T34 veut une seule porte, et la mesure le confirme. « — l’ouvrir »
   part des deux textes ; le numéro et la date de la version vont près du
   bouton, tout en bas (une ligne `meta` au-dessus : « DEV-2027-0001, validée le
   15/01/2027. »), où ils ne poussent rien.

Seul Chromium a mesuré. Le toucher, CoreText et le texte agrandi restent à
l'iPhone.

### 2.3 Où ça se branche

- **Un composant neuf, `src/components/VersionDuDevis.js`**, et pas
  `ReponseDuDevis.js` comme le dit l'annexe du cahier : la vérification 2c-5a.k
  refuse les mots `FeuilleBas`, `<Modal` et tout `useEffect` dans
  `ReponseDuDevis.js` (LU `scripts/verifier-devis.mjs` 25768), et la
  confirmation est une `FeuilleBas`. Il exporte `LigneDeLaVersion` (la carte) et
  `BoutonDeLaVersion` (le bouton, sa feuille, son attente, son échec, son
  « Nouveau devis »). Il tient SON état : la fiche n'en gagne aucun.
- **`FicheDevisValide.js`** : un import de plus (4b.19 le refuse tant que sa
  liste n'est pas recopiée), deux lignes de JSX, deux props
  (`onFaireUneVersion`, `onOuvrirLaVersion`) et `onNouveauDevis`. **Aucun effet,
  aucun `api.<nom>`** (T20). `disabled={occupee}` : pas de version pendant une
  préparation d'envoi, un rangement ou « Rouvrir ».
- **D.7 bis** : les expressions JSX de la fiche ne lisent qu'une liste fermée de
  noms ; les props d'un composant (des attributs) n'y sont pas jugées (LU
  19654-19700), donc rien à élargir si tout passe en attributs.

---

## 3. La confirmation et l'attente

- **La feuille** (`FeuilleBas`) : `versionTitre`, le corps (§7), « Préparer la
  nouvelle version », « Annuler ». Une `Modal` couvre tout l'écran : la feuille
  de la suppression ne peut pas s'ouvrir en même temps (T37 tenu par
  construction).
- **La garder ouverte pendant l'appel**, comme la suppression : le bouton dit
  « Préparation de la nouvelle version… », la croix et le voile ne ferment pas
  (LU `fermerFeuille`, `FicheDevisValide.js` 319).
  C'est ce qui ferme, sur ce geste, le défaut CODE-2 de 2c-5a (la barre de
  retour d'`OpusApp` reste active pendant une écriture) : sous une `Modal`, on ne
  peut pas toucher la barre. La suppression a déjà cette forme, et elle a été
  essayée deux fois sur l'iPhone (21/12, 27/12).
- **Fermer la feuille AVANT d'ouvrir la saisie** : l'issue arrive, la feuille se
  ferme, puis `onOuvrirLaVersion` est appelé. Deux rappels, pas un : celui qui
  FAIT rend l'issue, celui qui OUVRE sert aussi à « Ouvrir la nouvelle version ».
- **Une seconde garde quand même**, dans `OpusApp` : comme `ecrireLaReponse`
  (LU 4831-4906), retenir `ouvertureFiche.current` et relire
  `ecranRef.current === 'devisValide'`. Si la fiche n'est plus là (la session
  qui expire, une navigation posée par ailleurs), on n'ouvre RIEN : un bandeau
  dit que la version est dans les brouillons, et « Mes devis » est relu.
- **Un geste à la fois** : `VERROU_DES_DEVIS.prendre(<l'ancien>)`, rendu dans un
  `finally`. Pris : `TEXTES_DE_LA_VALIDATION.gesteEnCours`.

---

## 4. L'appel, la reprise, l'ouverture

### 4.1 `src/lib/api.js`

`faireUneNouvelleVersion(devisId, nouveauId)`, sur le modèle de
`validerDevisSupabase` (LU 4300) : `supabase.rpc('refaire_devis', { p_devis,
p_nouveau })`, signal d'annulation, `DELAI_VALIDATION` (20 s : la critique du
cahier mesure 0,79 s pour 500 lignes, mais le mandataire et le réseau d'un
chantier s'ajoutent), jamais d'exception. Son issue sort d'une fonction pure,
`issueDeLaVersion({ data, error })`, faite tourner par le contrôle :

| réponse | issue |
|---|---|
| un objet avec un `id` lisible | `{ ok: true, id, statut, existante }` |
| OP036 | `{ ok: false, definitif: true, phrase, detail, nouveauDevis }` |
| OP027 | `{ ok: false, definitif: true, phrase }` |
| `PGRST202`, 42883 sur `refaire_devis` | la base n'est pas à jour (une phrase, pas de l'anglais) |
| une coupure (`estUneCoupure`), un délai, une réponse sans `id` | `{ ok: false, coupure: true }` : **on ne sait pas** |
| le reste | `messageClair`, « Réessayer » |

`nouveauDevis` (T26, « Nouveau devis » à côté) : vrai pour `lien_autre`,
`demande_pleine` et `accepte` ; faux pour `blocage` (la phrase ne propose rien) et
`non_valide`. Le bouton appelle la porte de « Mes devis » : `ouvrirDevis({
valeurs: { source: 'manuelle' } }, origineDevis)` (LU `src/OpusApp.js` 5996).

### 4.2 L'identifiant

- **Où** : une référence dans `OpusApp` (`Map` : l'ancien → l'identifiant
  choisi), pas dans la fiche, qui se démonte. **Jusqu'à quand** : la réussite, ou
  un refus définitif. Elle meurt à la déconnexion (la clé d'`App.js`) et à la
  fermeture d'Opus.
- **La perdre est sans danger** : la base rend la version existante quel que soit
  `p_nouveau` (cahier §4.6, point 1). Elle ne sert qu'à une requête en retard :
  avec le même identifiant, la seconde insertion bute sur la clé primaire et la
  base relit.
- **À oublier aussi quand le brouillon de cet identifiant est supprimé**
  (`devisSupprime`, LU 4743) : sinon une version refaite porterait l'identifiant
  d'un devis qu'on vient d'effacer.
- `nouvelIdentifiant()` peut rendre `null` ; `IDENTIFIANT_IMPOSSIBLE` parle d'« un
  identifiant pour cette ligne » (LU `src/lib/identifiant.js`) : faux ici. Une
  phrase à elle.

### 4.3 Après une coupure

1. un second appel, tout de suite, avec le MÊME identifiant (la règle de
   `validerEtRanger`, LU `src/lib/validation-devis.js` 598-609) ;
2. toujours rien : la phrase dit qu'Opus **ne sait pas** (jamais « rien n'a été
   préparé »), « Réessayer » est permis ; et la fiche relit son rangement
   (`lireLeRangementDeLaFiche`) : si la version est là, le bouton devient de
   lui-même « Ouvrir la nouvelle version ».

**E1, le défaut du cahier.** Il fait rendre `existante: true` SANS les trois « non
repris ». Or c'est exactement ce que reçoit un artisan dont la première réponse
s'est perdue : il ouvre sa version sans savoir que l'urgence, le bâtiment neuf ou
« À la signature » n'ont pas été repris. **À faire** : ne pas les lire dans la
réponse de `refaire_devis` du tout, mais dans le RANGEMENT de la version (§5) :
une seule source, relue à chaque ouverture.

### 4.4 L'ouverture, et « il manque devisId »

- `ouvrirUnDevis({ id, statut }, origineDevis)` (LU 4773) : la porte unique.
  B.4 exige que `ouvrirDevis({ id` ne soit appelée que là : ne pas ouvrir la
  saisie directement. Garder `origineDevis` : la fiche ouverte depuis « Ses
  devis » d'un client y ramène.
- **`statut` doit venir de la base.** Une version EXISTANTE peut être déjà
  validée. Ouverte comme « brouillon », elle n'est pas perdue — la saisie relit
  le devis et passe la main à sa fiche (LU `src/screens/SaisieDevisScreen.js`
  1439-1446) —, mais par un écran de chargement et une passation inutiles.
- **Le défaut du 21/12 ne revient pas** (DÉDUIT de LU 879-886 et 1410-1425) : il
  venait d'un brouillon NÉ dans la séance, dont l'état n'avait pas d'`id`. Une
  version est ouverte avec `ouverture.devisId`, relue par `api.unDevis`, et son
  état porte l'`id`. La chaîne reçoit de toute façon `devisIdInitial`. **À
  éprouver quand même** : une section de `mesure-devis` fait une version, change
  une ligne, et la VALIDE dans la même séance.
- **Le retour** : `poserLaCaseDuRetour` (LU 4688) ouvre « Brouillons » et défile
  jusqu'à la version. Rien à changer.

---

## 5. La saisie d'une version : l'en-tête et ce qui n'est pas repris

**Le problème.** Le cahier (§5.5) affiche les phrases « selon ce que la base a
rendu ». La base ne le rend qu'à la création. Donc, tel qu'écrit : perdues après
une coupure (E1), après « ‹ Mes devis » puis retour, après un redémarrage, et
jamais vues sur un second appareil. Et la porte ne les transmet pas : `ouvrirDevis`
ne garde que `{ devisId }` (LU 4660).

**Ce que je propose** : la base les calcule, à chaque lecture. L'ancien est FIGÉ :
son « Oui » au bâtiment neuf, son « À la signature » et ses lignes urgentes ne
bougeront plus. `rangement_du_devis` et `mes_devis_en_liste` sont recréées de
toute façon ; leur `fait_suite_a` devient :

```
{ id, numero, jour, existe,
  accepte,                                   -- l'ancien est noté accepté (E10)
  non_repris: { neuf, urgences, signature }  -- vrai/faux, un nombre, vrai/faux
}
```

`accepte` et `non_repris` valent `null` quand l'ancien n'existe plus. L'essai 57
exige que la liste et la fiche rendent le MÊME rangement (LU
`supabase/essais-section-57.sql` 733 et 759) : les deux fonctions portent donc la
même expression. Le coût ne pèse que sur les devis qui SONT une version (DÉDUIT ;
à mesurer par l'angle « base »).

**La saisie** : `rowToDevis` (LU `src/lib/devis.js` 1984) gagne `remplaceId`,
`remplaceNumero`, `remplaceJour`, hors de `CHAMPS_DEVIS` (l'application ne les
envoie jamais). Après `api.unDevis`, si `remplaceId` n'est pas vide, elle appelle
`api.rangementDuDevis(id)`, qui existe déjà et accepte un brouillon. Cette lecture
ne retient RIEN : ratée, la saisie dit `versionDe` seul, ni « supprimé », ni phrase.

**Une fonction pure**, `phrasesDeLaVersion({ devis, lignes, faitSuiteA })`, rend les
lignes à montrer. Chacune se TAIT dès que l'artisan a répondu, sinon elle devient
fausse :

| phrase | se tait quand |
|---|---|
| `versionDe` ou `versionDeSupprime` | jamais |
| `versionBloquee` (nouvelle, §7) | l'ancien n'est plus noté accepté |
| `neufNonRecopie` | `chantierNeufConso` n'est plus vide |
| `signatureRetiree` | `acompteALaSignature` n'est plus vide |
| `urgencesRetirees` | une ligne est marquée urgente |

**Où** : un bloc de `EnteteDevis`, sous le bandeau et AU-DESSUS de `ligneRemise`
(LU `SaisieDevisScreen.js` 3143-3161), absent sur un brouillon ordinaire : les
sections de `mesure-devis` qui jugent la place de « Pour le remettre » ne bougent
pas. Quand une phrase disparaît, c'est toujours carte ouverte (« Le chantier »,
« Conditions », une ligne) : rien ne bouge sous le doigt.

**E8 : `false` n'est pas vide.** Le cahier remet `acompte_a_la_signature` à VIDE
dans tous les cas. Or la page distingue les deux pour un client « pour son
entreprise » : `false` (« Dès le 8e jour », choisi) imprime « … au plus tôt le
huitième jour… », vide n'imprime rien (LU `src/lib/document-devis.js` 954-963,
décision DROIT-6 du 30/11). La version perdrait une clause choisie, sans un mot,
puisque `signature_retiree` ne dit que « À la signature ». **À faire** : `case when
acompte_a_la_signature then null else acompte_a_la_signature end`, et la même forme
pour `chantier_neuf_conso` (un « Non » recopié reste un « Non » : aucun droit du
client n'est touché). C'est à l'angle « base » de l'écrire.

---

## 6. D'une fiche à l'autre, et les deux suppressions

- **E5, la clé de la fiche.** `<FicheDevisValide … />` est rendue sans `key` (LU
  `src/OpusApp.js` 6015). En 2c-5a, on ne passait jamais d'une fiche à une autre :
  il fallait revenir à « Mes devis ». « Ouvrir la nouvelle version », quand elle
  est validée, le fait. React garde alors le composant, et avec lui l'état de
  l'ANCIEN devis : `aRangerForce` (la fiche neuve dirait « à ranger »), `echec`,
  `echecDocument`, `avisReponse`, `modeReponse`, `envoi`. **À faire** :
  `key={`fiche-${…}`}` sur l'identifiant (ou un compteur d'ouverture en état :
  `ouvertureFiche` est une référence, elle ne se lit pas au rendu). Le démontage
  joue alors les effets de sortie (abandon d'une préparation, effacement des
  documents ouverts), comme il se doit.
- **Supprimer la VERSION** (brouillon ou validée) : l'ancien reprend « Faire une
  nouvelle version » à la prochaine lecture. Mais la confirmation d'un brouillon
  dit « Définitif : le brouillon et toutes ses lignes partent. **Rien n’avait été
  envoyé au client.** » (LU `phraseSuppressionDuBrouillon`). Pour une version,
  c'est ambigu, donc faux pour qui a envoyé l'ANCIEN. Une variante (§7).
- **Supprimer l'ANCIEN** : `suppressionOffre` reste vraie (son offre court
  toujours). La version garde le numéro et la date, et dit « (supprimé d’Opus) »
  seulement quand la base a rendu `existe: false`.
- **« Faire un devis » de « Pour moi »** : `devisDeLaDemande` compte les versions
  comme des devis de la même demande (le lien est recopié). Rien de faux, rien à
  faire.

---

## 7. Les textes, un par un, contre chaque état

`src/lib/reponse-devis.js`, objet `TEXTES_DE_LA_REPONSE`. « Juste » veut dire :
relu contre brouillon, à ranger, en attente, à modifier, accepté (dans les temps
ou après), refusé, sans suite, ancien supprimé, version en brouillon, version
validée. **Les propositions sont de cette préparation : à montrer au
propriétaire.** Elles et les six phrases d'OP036 du cahier ont été passées par la
règle de vocabulaire de `verifier-legal` (`passagesRefuses`, prise telle quelle
dans le fichier) : 26 textes, aucun passage refusé ; un témoin fautif (« Le
contrat est conclu. ») l'est (MESURÉ).

| clé | jugement | proposition |
|---|---|---|
| `faireVersion`, `ouvrirVersion`, `versionTitre`, `versionOui`, `versionAttente` | justes | — |
| `versionCorps` | **faux dans trois états** (E3) : validité finie (« jusqu’au » une date passée) ; refusé (ne rien promettre, comme `phraseDeLaSuppression`) ; « les mêmes conditions » quand une réponse n'est pas reprise | voir ci-dessous |
| la fin de `versionCorps` [Q5 = A] | **à ne pas écrire en 2c-5b** (E4) : la page ne dit rien avant 2c-5c | avec 2c-5c |
| `versionDe` | juste dans la saisie ; trop long pour la carte d'une fiche (317 points pour 262) | fiche : « Fait suite au n° DEV-2026-0003 du 12/12/2026. » |
| `versionDeSupprime` | juste, si et seulement si la base a rendu `existe: false` | jamais sur une lecture ratée |
| `neufNonRecopie` | juste ; « répondez de nouveau » se lit comme une obligation | « … répondez de nouveau dans « Le chantier » si c’en est toujours un. » (à voir avec lui) |
| `urgencesRetirees` | **faux** (E2) : « 2 lignes … ne sont pas reprises » dit que deux lignes ont disparu | « La marque « réparation urgente » de 2 lignes n’a pas été reprise : marquez-les de nouveau si l’urgence demeure. » ; au singulier : « La marque « réparation urgente » d’une ligne n’a pas été reprise : marquez-la de nouveau si l’urgence demeure. » |
| `signatureRetiree` | juste ; ne dit pas où | « … choisissez-le de nouveau dans « Conditions », s’il est permis. » |
| `plusRecente`, `enPreparation` | justes, mais « — l’ouvrir » promet un appui que la ligne n'aura pas (E7) | « Une version plus récente existe. » ; « Nouvelle version en préparation. » ; près du bouton : « DEV-2027-0001, validée le 15/01/2027. » |
| `faitSuite` | **aucun écran ne l'emploie** : c'est la phrase de la page de 2c-5c | ne pas l'ajouter en 2c-5b (une clé que rien ne rend) |
| `pasDeVersion` | juste | — |
| `mentions` : « Fait suite à DEV-2026-0003 » | juste ; 149 points sur 170 (MESURÉ), 153 à cinq chiffres | — |
| `mentions` : « Une version plus récente existe » | juste ; **167 sur 170** | tient de justesse |
| `mentions` : « Nouvelle version en préparation » | juste ; **169,4 sur 170** : au moindre écart de l'iPhone, « … en prépara… » | « Nouvelle version en cours » (138) |
| `suppressionOffre`, `suppressionAccepte` | inchangées, justes avec une version | — |
| `OP036_ancien_accepte` | juste ; le numéro y vient deux fois : la base remplit deux `%` | la copie d'`erreurs.js` en porte deux aussi |
| `OP036_blocage` | nomme un blocage, ce qu'OP020 et OP031 évitent EXPRÈS (préparation 1, B8) | celle de la préparation 1 : « Ce devis est rattaché à une demande ou à une urgence à laquelle vous ne pouvez plus répondre : la nouvelle version ne peut pas y être rattachée. Rien n’a été préparé. » |
| `OP036_demande_pleine` | dit « La demande », vrai aussi d'une urgence | « La demande ou l’urgence liée… » (préparation 1, §5) |
| `non_valide`, `accepte`, `lien_autre` | justes | — |
| la CGU approuvée le 29/12 | juste en 2c-5b : elle ne parle pas de la page | — |
| la collecte (§6.1 : « … le numéro et la date du devis auquel elle fait suite ») | juste | — |

**`versionCorps`, en trois formes** (`corpsDeLaVersion(rangement)`, sur la règle de
`phraseDeLaSuppression`, LU `src/lib/reponse-devis.js` 612-623) :

- le début, toujours : « Opus prépare un brouillon avec les mêmes lignes et les
  mêmes conditions ; si une réponse n’est pas reprise, il vous le dit en haut du
  brouillon. Vous le modifiez, puis vous le validez : il aura un nouveau numéro, et
  la date de ce jour-là. » ;
- la validité court, pas refusé : « Ce devis-ci ne change pas : si votre client
  l’a déjà, il peut encore l’accepter jusqu’au 09/01/2027, et vous restez tenu par
  lui. » (le texte du cahier) ;
- la validité finie : « Ce devis-ci ne change pas : sa validité est finie depuis le
  09/01/2027. » ;
- noté refusé, ou la fin illisible : « Ce devis-ci ne change pas. ».

**Les textes qui manquent au cahier** :

| clé | quand | proposition |
|---|---|---|
| `versionCoupure` | deux coupures de suite | « Opus ne sait pas si la nouvelle version a été préparée : vérifiez votre réseau, puis réessayez. Elle ne sera pas préparée deux fois. » |
| `versionPrete` | la fiche a été quittée pendant l'appel | « La nouvelle version est prête : elle est dans vos brouillons. » |
| `versionBasePasPrete` | PGRST202 | « La base d’Opus n’est pas encore prête pour les nouvelles versions : rien n’a été préparé. » |
| `versionIdentifiant` | aucun identifiant fabricable | « Cet appareil ne sait pas préparer une nouvelle version : mettez Opus à jour. Rien n’a été préparé. » |
| `versionBloquee` | saisie d'une version dont l'ancien est noté accepté (T25) | « Le devis n° DEV-2026-0003 est noté accepté : tant qu’il l’est, cette nouvelle version ne se valide pas. » |
| `accepteAvecVersion` | mode de la réponse, « Accepté », un brouillon de version existe | « Une nouvelle version est en préparation : tant que ce devis est noté accepté, elle ne se valide pas. » |
| `suppressionVersion` | supprimer un brouillon qui est une version | « Définitif : ce brouillon et toutes ses lignes partent. Le devis n° DEV-2026-0003 ne change pas. » (« … partent. » seul si l'ancien n'existe plus) |

---

## 8. « Mes devis », et OP036 dans la validation

### 8.1 Les mentions

Le tableau du §5.2 laisse des cases vides. Une règle complète, dans
`mentionDeLaCarte` (LU `src/lib/reponse-devis.js` 412) :

| case | aucune version | version en brouillon | version validée |
|---|---|---|---|
| En attente | la validité | la validité (elle décide encore) | « Une version plus récente existe » |
| À modifier | « Modifications demandées » | « Nouvelle version en cours » | « Une version plus récente existe » |
| Acceptés, Refusés | comme aujourd'hui | comme aujourd'hui | comme aujourd'hui (la réponse prime) |
| Sans suite | « Validité finie le … » | la même | « Une version plus récente existe » |
| la bande | rien | rien | rien |
| Brouillons | rien ; pour une version : « Fait suite à DEV-… » | | |

Un brouillon ne porte aucune mention aujourd'hui : `DevisScreen.js` 335 ne la
calcule que pour un devis validé, et `libelleCarteDevis` (`devis.js`) n'a pas de
`mention`, contrairement à `libelleCarteDevisValide`. Il faut les deux, sinon
VoiceOver ne la dira pas (ECRAN-10). Et un brouillon que `rangerDansMesDevis`
vient de poser n'a pas encore de rangement relu : sa mention attend la relecture.

### 8.2 OP036 `ancien_accepte`

Il sort de `valider_devis`, donc dans la chaîne de validation. Aujourd'hui, un
code inconnu y est « à réessayer » (LU `src/lib/validation-devis.js` 426-443) :
« Réessayer » rendrait le même refus sans fin. Ajouter OP036 à
`estUnRefusDefinitif` (LU `src/lib/erreurs.js` 677) le range dans `refus`, suite
`revenir` : la phrase de la base, « Revenir au devis », où se trouve « Supprimer ce
brouillon » que la phrase demande. La copie des phrases : un objet à elles,
`REFUS_NOUVELLE_VERSION` (`REFUS_REPONSE` est comparé clé par clé aux quatre
phrases d'OP035).

---

## 9. La démonstration

- **Le jumeau `refaire(proId, devisId, nouveauId)`** dans `devis-demo.js`, dans
  l'ordre de la base : version existante d'abord ; OP027 ; `non_valide` ;
  `accepte` ; puis les liens (`verifierLiens`, `verifierPlafond`) traduits en
  `lien_autre`, `demande_pleine`, `blocage` ; lignes renumérotées par 1 000 dans
  l'ordre (`ordre`, `id`) ; générations croissantes ; et rien n'est gardé si un
  pas refuse.
- **`valider`** : `ancien_accepte` juste AVANT `prendreUnRang` (LU 1386) : la base
  annule la transaction, donc un refus ne consomme aucun numéro. Le jumeau doit
  faire pareil.
- **`supprimerDevis`** : rien à faire, la version garde ses copies.
- **La parité** (`generer-cas-validation.mjs`) : les gestes de §7.5 du cahier,
  plus « refaire deux fois », « refaire, noter l'ancien accepté, valider »,
  « l'ancien supprimé », et l'objet `fait_suite_a` de §5.
- **Les graines.** Deux états à montrer : une version en brouillon, et un ancien
  dont la version est validée. Pour bouger le moins d'oracles :
  - la version en BROUILLON fait suite à la graine « à modifier » qui existe
    (`DEV-<an dernier>-0032`), et naît dans `fabriquerDevisValidesDemo`, avec
    les validés dont elle dépend : le jeu « drapeau éteint » de `verifier-devis`
    garde ses cinq brouillons ;
  - la paire validée porte des numéros de L'AN DERNIER (0034, 0035) : la
    prochaine validation garde le rang 5, que `verifier-devis` (18506) et
    `mesure-devis` (12101) attendent. Mais leur validité est finie : l'ancien,
    même « à modifier », va dans « Sans suite » dès que sa version est validée (la
    règle de `zone_de`), et sa version aussi si rien n'est noté. **« Sans suite
    (2) », écrit dans la section 2c-5a de `mesure-devis`, change donc** ; noter la
    version « à modifier » n'en fait bouger qu'un.

---

## 10. Le navigateur et Android

- « Faire une nouvelle version » est une fonction de la base : elle marche
  partout (DÉDUIT), au contraire de « Noter la réponse », qui attend un document
  rangé.
- Au navigateur, la version se valide, puis s'arrête à « Son document se fabrique
  sur iPhone » (inchangé). Sur Android, l'aperçu ne s'ouvre pas (inchangé) : la
  version reste un brouillon qu'on modifie.
- L'essai de `mesure-devis` au navigateur couvre donc tout le geste, sauf la place
  de « Envoyer », qui n'existe que sur l'iPhone.

---

## 11. Les contrôles qui rougiront, et ce qu'il faut y décider

`scripts/verifier-devis.mjs` (lignes d'aujourd'hui) :

| vérification | ligne | ce qui change |
|---|---|---|
| liste des fichiers du module | 1324 | `VersionDuDevis.js` y entre |
| `DROITS_DE_COLONNE`, 12 bis, 12 ter, les grants | 3422, 3657, 3829, 4773, 5068 | côté base (`remplace_*`, `refaire_devis`) |
| `FERMEE` (qui nomme les tables du devis) | 5182 | `refaire_devis`, `tient_la_version_du_devis` |
| E-28 | 6875 | VERT si l'on passe par `ouvrirUnDevis` |
| refus définitifs | 10651-10652 | **OP036 passe d'une liste à l'autre** : `pasDefinitifs2c3b` l'exclut EXPRÈS aujourd'hui |
| la forme de `mes_devis_en_liste` | la forme recopiée de 2c-5a | recopiée |
| les graines : « 37 », « 41 cartes », « 0001 à 0033 », le rang 5 | 18449-18545 | les nombres ; le rang 5 ne bouge pas si la paire est de l'an dernier (§9) |
| B.4 ter (les props de la fiche) | 18912 | les props nouvelles, et la `key` |
| D.7 (l'ordre des boutons) | 19640 | la version entre « Noter » et l'échec de la suppression ; et sa place « à modifier » |
| 4b.19 (les imports de la fiche) | 25266, la liste vers 25200 | un import ; les quatre effets, les `api.<nom>` et le volet ne bougent PAS |
| 4b.17 | 24889 | VERT : l'ordre E15 ne change pas |
| 2c-5a.a (les textes mot pour mot) | 25419 | chaque clé nouvelle |
| 2c-5a.c | 25459-25463 | exige `estUnRefusDefinitif('OP036') === false` : à retourner |
| 2c-5a.i, .p (les mentions) | 25732, 26046 | des cas de plus |
| 2c-5a.t (les six fonctions SQL figées) | 26166 | `rangement_du_devis` seule, si `zone_de` et `rangement_de` gardent leur forme |

Ne doivent PAS bouger : 2c-5a.k, .l, .m, .n, .o, .u, .v. Si l'une rougit, la
construction a touché la réponse notée.

Ailleurs : `verifier-legal` (`CLES_DE_LA_REPONSE` : 57 clés écrites en dur, 5461 ;
`TEXTES_2C5` : 86 + 4 + 6, 5480 ; `PERMISES_2C5` 5538 ; `PHRASES_2C4` 4966, dont le
fragment d'adjacence devient la fin de la phrase de 2c-5b ; `CGU_VOS_DEVIS` 4640 ;
la `VERSION`) ; `verifier-etats` (1117-1138 : OP036 veut son bloc) ; `verifier-demo`
(471 : les graines nouvelles, un objet sans numéro) ; `verifier-atelier` (`FIGES`,
côté base) ; `lire-exports` (une marque des textes de 2c-5b dans le `.hbc` publié,
et l'identifiant d'une graine neuve absent).

**Une forme de plus, à écrire** : le corps de `faireUneNouvelleVersion` exécuté,
comme 2c-5a.n exécute celui d'`ecrireLaReponse` (25948) : la fiche quittée, la
double coupure, le même identifiant envoyé deux fois, l'identifiant oublié après
la réussite, le verrou rendu dans tous les cas.

### `scripts/mesure-devis.mjs`

| section | ligne | ce qui bouge |
|---|---|---|
| « Mon profil » → « Mes devis » | 1275 (1297, 1317) | « cinq cartes de brouillon » devient six |
| 2c-3b-4a, la liste | 11398-11414, 11486 | `VALIDES_4A` (« 37 validés »), les cartes de « En attente » si une graine y entre |
| 2c-3b-4a, la fiche, « Ses devis », la suppression | 11583, 11646, 11678 | les textes attendus de la fiche ; les nombres |
| 2c-3b-4b, un brouillon créé dans la séance | 12093 (12101) | rien si le rang 5 est gardé |
| 2c-5a | 12407 | « Sans suite (2) » (§9) ; « Acceptés (29) », « Refusés (1) » ne bougent pas si aucune graine n'y entre |
| les exemples, le volet | 1317, 12233 | rien (aucun exemple nouveau en 2c-5b) |

Les sections « le compte des brouillons avant et après » (2b-3 à 2b-6) comparent
avant et après : elles suivent.

**Une section neuve, « 2c-5b »**, à 320 × 568 et 393 × 852 : la confirmation dans
ses trois formes ; la version faite, l'en-tête, chaque phrase, et celle qui se tait
quand on répond ; le même ordre de lignes ; la version VALIDÉE dans la même séance ;
l'ancien qui dit « Ouvrir la nouvelle version » ; d'une fiche à l'autre, aucun reste
de l'ancienne (E5) ; `pasDeVersion` ; une coupure posée par une route, puis la
reprise ; les mentions, avec `scrollWidth ≤ clientWidth`.

---

## 12. L'ordre de livraison, et ce qui n'est pas vérifié

- **La migration B avant le `git pull`** (déjà dit au propriétaire). Sans elle, la
  fiche montrerait « Faire une nouvelle version » et l'appel rendrait PGRST202 :
  d'où `versionBasePasPrete`.
- **Entre 2c-5b et 2c-5c**, une version validée est figée SANS « Fait suite à… »
  sur sa page, pour toujours. Tout est en essai : sans danger, à lui dire en une
  phrase.
- **Pas vérifié** : rien sur l'iPhone ; aucune place mesurée ailleurs que sous
  Chromium, dans une copie ; la saisie avec son bloc nouveau n'a pas été posée ; le
  coût de `fait_suite_a` élargi n'est pas mesuré ; la vraie base n'a pas été
  lue. `npm run verifier` n'a pas été lancé : rien n'a changé dans le code.

---

## 13. À décider par le propriétaire

1. **Les textes changés ou ajoutés** du §7, à lui montrer mot pour mot : le corps
   de la confirmation en trois formes, la marque « réparation urgente », et les
   sept phrases qui manquaient.
2. **« Nouvelle version en cours »** au lieu de « … en préparation » sur la carte
   d'un devis « à modifier » (la première tient à l'écran, la seconde à un
   demi-point).
3. **La ligne de la version sur la fiche, courte et sans appui**, le bouton du bas
   étant la seule porte : c'est la règle déjà prise pour les deux autres lignes.

Aucune de ces trois n'empêche de commencer la construction.
