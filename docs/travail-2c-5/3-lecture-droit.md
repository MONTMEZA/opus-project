# 2c-5 — Ranger les devis remis, et la version 2 : lecture « droit et textes d'Opus »

Lecture faite le 27/12/2026 sur `5a7847f` (branche de travail), sans rien
modifier dans le dépôt sauf ce fichier. Étiquettes : **LU** (fichier:ligne ou
source datée), **MESURÉ** (avec la commande), **DÉDUIT** (raisonnement, non
vérifié, à faire relire).

**D'où viennent les textes de loi.** Légifrance refuse le conteneur
(MESURÉ le 27/12 à 12 h 03 UTC :
`curl -s -o /dev/null -w "%{http_code}" https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000036829821`
→ `403`). Comme pour 2c-4 (`docs/travail-2c-4/3-lecture-droit.md`, en-tête),
les articles sont lus dans la conversion git de LEGI par le projet
Tricoteuses (`git.tricoteuses.fr/codes/…`), dont l'avertissement dit qu'elle
« peut contenir des erreurs » : **jamais comparés à Légifrance**. Les clones
sont dans `/tmp/claude-0/s/356276643999/scratchpad/2c-5/sources/` et
`…/2c-4/sources/` (hors du dépôt) :

| code | commit Tricoteuses | date du commit |
|---|---|---|
| code civil | `1c181d6` (clone neuf du 27/12) ; les articles 1113, 1115-1118, 1120, 1121, 1363, 1366, 1367 et 2224 y sont **identiques** au clone `017e762` du 29/07/2026 utilisé par 2c-4 (MESURÉ : `diff -q` sans sortie) | 25/12/2026 |
| code de la consommation | `d27cc8e` | 19/12/2026 |
| code de commerce | `dbf58a9` (clone neuf du 27/12) | 19/12/2026 |

Les autres sources, chacune avec sa nature :

| source | lu où, le 27/12/2026 | nature |
|---|---|---|
| RGPD art. 5, 6, 17, 18, 28 | version française publiée par la CNIL, `https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre2` (puis `chapitre3`, `chapitre4`) — `curl` 200 | LU |
| CNIL, « Exemple d’information de prospects (prospection commerciale par voie postale) », daté du **07 février 2022** | `https://www.cnil.fr/fr/exemple-dinformation-de-prospects-prospection-commerciale-par-voie-postale` — `curl` 200 | LU |
| CNIL, référentiel « gestion des activités commerciales » (PDF créé le 18/03/2022) | `https://www.cnil.fr/sites/cnil/files/atoms/files/referentiel_traitements-donnees-caractere-personnel_gestion-activites-commerciales.pdf` — `curl` 200, 295 501 octets | LU |
| CNIL, « Guide pratique : les durées de conservation » (PDF de juillet 2020) et la page « Les durées de conservation des données » | `…/guide_durees_de_conservation.pdf` (781 800 octets) ; `https://www.cnil.fr/fr/les-durees-de-conservation-des-donnees` | LU — **aucun des deux ne parle des devis** (MESURÉ : `grep -i devis` vide) |
| arrêté du 17/03/2015 (services à la personne), conservation du devis | **NON LU dans le texte** : seulement la fiche de l'Institut national de la consommation `https://www.inc-conso.fr/node/8396` | source secondaire |
| décret n° 80-533 du 15/07/1980 (le seuil de 1 500 € de l'art. 1359) | **NON LU dans le texte** : seulement des résultats de recherche (gdroit.fr, kohenavocats.fr) | source secondaire |
| LPF L. 102 B, CGI 278-0 bis A et 279-0 bis, eIDAS art. 25, CPC 287 | non relus ici : cités par `docs/PLAN-DEVIS.md` 10.3 (l.2858, l.2979-2983) et 10.4 (l.3066-3072), qui les a lus dans LEGI et le BOFiP | LU dans le dépôt |
| code des postes et des communications électroniques, L. 103 (« coffre-fort numérique ») | **NON LU dans le texte** : seulement des résultats de recherche (cyber.gouv.fr, marche-public.fr) | source secondaire |

**La vraie base n'a pas été lue** pour cette lecture : les relevés cités sont
ceux de `docs/PLAN-DEVIS.md` 10.35 (le 27/12 : 0 devis validé, 0 bloc figé ;
les trois brouillons du propriétaire).

---

## 0. En bref

1. **Le contrat naît quand l'acceptation PARVIENT à l'artisan** (C. civ.
   1121, LU). Opus ne voit jamais cette acceptation : elle arrive par
   courriel, par papier ou de vive voix. **Opus ne peut donc enregistrer
   qu'une DÉCLARATION de l'artisan.** Cette note ne prouve rien contre le
   client — « Nul ne peut se constituer de titre à soi-même » (1363, LU) ;
   ce qui prouve, c'est ce que le client a lui-même signé ou écrit, et sa
   valeur se juge par 1366, 1367 et 1379 (LU), pas par Opus.
2. **Deux dates, et elles ne disent pas la même chose** (DÉDUIT de 1121) :
   la date que la BASE pose (le moment où l'artisan l'a noté — un fait
   d'Opus) et la date que l'ARTISAN déclare (le jour où l'accord lui est
   parvenu — celle qui forme le contrat, et qui fait courir la rétractation
   et les sept jours sans paiement, L. 221-18 et L. 221-10, LU). La seconde
   se borne : pas avant la validation, pas dans le futur, pas après la fin
   de validité.
3. **Aucune acceptation tacite** (1120, LU) **ni partielle** (1118 al. 3,
   LU). Mais attention aux **options** : choisir une option que le devis
   propose reste, très probablement, « dans les termes de l'offre » (DÉDUIT,
   au juriste) — or le « Bon pour accord sur le devis n° … d’un montant de
   … » imprimé porte le total SANS les options (LU
   `src/data/mentions-devis.js:268`, `:262-266`).
4. **La caducité est automatique** (1117, LU) : « l'offre est caduque à
   l'expiration du délai fixé par son auteur ». Tout devis validé a une
   validité (le motif `devis_validite` bloque la validation, LU
   `src/lib/devis.js:5179` ; bornée de 1 à 365 jours, LU
   `supabase/schema.sql:14398-14399`) et la page dit « Validité de l’offre :
   N jours à compter de la date du devis » (LU
   `src/lib/document-devis.js:795`). « Validité dépassée » se **calcule** ; ce
   n'est pas un état qu'un geste pose. Une acceptation parvenue après : pas
   de contrat sur ce devis. Recommandé : la base refuse (OP035), et propose
   « Refaire ».
5. **Supprimer un devis validé dans Opus ne retire PAS l'offre** (DÉDUIT de
   1116, LU) : le client a le PDF, et jusqu'à la fin de la validité il peut
   l'accepter. La confirmation actuelle de la suppression ne le dit pas (LU
   `src/lib/devis.js:9103`).
6. **Conservation** : jamais accepté → **un an** (décision du propriétaire du
   17/10, LU `docs/PLAN-DEVIS.md:3416`), compatible avec le RGPD (art. 5.1.e,
   LU) et avec l'exemple de la CNIL du 07/02/2022 (« un (1) an s'il n'est pas
   donné suite à l'émission du devis », LU). Le **point de départ** n'est pas
   décidé. Et un **danger** : un devis réellement accepté que l'artisan n'a
   pas noté serait effacé — il faut prévenir avant. Accepté → c'est un
   contrat : **dix ans** pour l'artisan quand L. 213-1 et D. 213-2 s'appliquent
   (LU), peut-être L. 123-22 ; ces obligations pèsent sur **l'artisan, pas sur
   Opus**, qui ne doit jamais promettre de garder dix ans.
7. **Opus est sous-traitant** (RGPD art. 28, LU ; `legal.js` le dit déjà,
   l.2636-2641) : la durée d'un an est une décision sur un traitement dont
   l'artisan est responsable. Elle doit donc être **une règle écrite du
   service**, acceptée dans les conditions d'utilisation (une « instruction
   documentée », 28.3.a, LU), et l'artisan doit pouvoir télécharger avant.
8. **« Refaire » crée une nouvelle offre** (1114, LU). Elle ne rend pas
   l'ancienne caduque d'elle-même (1117 ne cite pas ce cas, LU). Si elle la
   REMPLACE avant la fin de sa validité, c'est une rétractation : elle
   « empêche la conclusion du contrat » et peut engager l'artisan (1116
   al. 2 et 3, LU). **Après acceptation, ce n'est plus un remplacement : c'est
   une modification du contrat, qui demande l'accord des deux** (1193, LU).
9. **Les mots qu'Opus n'écrit jamais** pour une acceptation : « signé
   électroniquement », « signature électronique », « horodaté », « certifié »,
   « preuve » (dit comme une affirmation), « valeur juridique », « valeur
   probante », « opposable », « coffre-fort numérique », « archivage à valeur
   probante » — et « votre client a accepté » dit par Opus comme un fait (§2.5).
10. **`legal.js` change à sept endroits** (§5) ; la CGU « Vos devis » est
    comparée mot pour mot et demande l'accord du propriétaire ; `VERSION`
    monte ; et le contrôle « aucune durée de conservation d’un devis n’est
    promise » (`scripts/verifier-legal.mjs:1539-1547`) devra être réécrit EN
    LE DISANT le jour où la purge existe — pas avant.

---

## 1. Ce que la loi dit, article par article

### 1.1 Former un contrat : l'offre, l'acceptation, la caducité (code civil)

Tous LU (Tricoteuses, code civil, `1c181d6` du 25/12/2026), le 27/12/2026.

| article (identifiant LEGI) | ce qu'il dit | ce que ça demande à 2c-5 (DÉDUIT sauf mention) |
|---|---|---|
| **1113** (LEGIARTI000032040896, vigueur 01/10/2016) | « Le contrat est formé par la rencontre d'une offre et d'une acceptation par lesquelles les parties manifestent leur volonté de s'engager. Cette volonté peut résulter d'une déclaration ou d'un comportement non équivoque de son auteur. » | deux actes, deux auteurs : l'offre (le devis validé, figé) et l'acceptation (un acte du CLIENT). Les ranger séparément suit le droit — et D5 du plan (« un rattachement posé après la remise ne vit pas dans la ligne `devis` », LU `docs/PLAN-DEVIS.md:3555`) |
| **1114** (…891) | « L'offre … comprend les éléments essentiels du contrat envisagé et exprime la volonté de son auteur d'être lié en cas d'acceptation. A défaut, il y a seulement invitation à entrer en négociation. » | un devis validé, chiffré, avec ses lignes et son total, est une offre ; une v2 est une AUTRE offre (§6) |
| **1115** (…886) | « Elle peut être librement rétractée tant qu'elle n'est pas parvenue à son destinataire. » | Opus ne sait pas si le devis est parvenu (2c-4, décision Q2 du 22/12 : « Rien n'est gardé », LU `docs/PLAN-DEVIS.md:5349-5355`) : il ne peut pas dire si un retrait est libre |
| **1116** (…881) | « Elle ne peut être rétractée avant l'expiration du délai fixé par son auteur ou, à défaut, l'issue d'un délai raisonnable. La rétractation de l'offre en violation de cette interdiction empêche la conclusion du contrat. Elle engage la responsabilité extracontractuelle de son auteur dans les conditions du droit commun sans l'obliger à compenser la perte des avantages attendus du contrat. » | **supprimer un devis dans Opus n'est pas une rétractation** (le client n'en sait rien) ; **une v2 qui « remplace » la v1 avant sa fin peut en être une** (§3.4, §6) |
| **1117** (LEGIARTI000036829821, vigueur 01/10/2018) | « L'offre est caduque à l'expiration du délai fixé par son auteur ou, à défaut, à l'issue d'un délai raisonnable. Elle l'est également en cas d'incapacité ou de décès de son auteur, ou de décès de son destinataire. » | la caducité ne demande aucun geste : « Validité dépassée » se calcule depuis la date du devis et `validite_jours` (§3). Le cas « à défaut » (pas de délai) n'existe pas dans Opus : la validité est obligatoire pour valider. Le décès ou l'incapacité, Opus ne peut pas le savoir |
| **1118** (…871) | « L'acceptation est la manifestation de volonté de son auteur d'être lié dans les termes de l'offre. Tant que l'acceptation n'est pas parvenue à l'offrant, elle peut être librement rétractée, pourvu que la rétractation parvienne à l'offrant avant l'acceptation. L'acceptation non conforme à l'offre est dépourvue d'effet, sauf à constituer une offre nouvelle. » | « accepté sauf la ligne 4 » n'est pas une acceptation : c'est une contre-proposition, que l'artisan peut traiter par « Refaire ». Aucun champ du devis ne se modifie au moment de noter l'acceptation (déjà dit au plan, LU `docs/PLAN-DEVIS.md:2263-2266`) |
| **1119** (…866) | les conditions générales n'ont effet que si elles ont été portées à la connaissance de l'autre et acceptées | les conditions de l'artisan doivent être DANS la page du devis (elles y sont : la page porte les conditions, 2c-1/2c-2) ; rien de nouveau pour 2c-5 |
| **1120** (…861) | « Le silence ne vaut pas acceptation, à moins qu'il n'en résulte autrement de la loi, des usages, des relations d'affaires ou de circonstances particulières. » | **jamais de passage automatique à « accepté »** ; un devis sans réponse finit « validité dépassée », jamais « accepté » ni « refusé » |
| **1121** (…856) | « Le contrat est conclu dès que l'acceptation parvient à l'offrant. Il est réputé l'être au lieu où l'acceptation est parvenue. » | **la date utile est celle où l'accord est parvenu à l'artisan**, pas celle où le client a signé ni celle où l'artisan l'a noté |
| **1122** (…851) | définit le délai de réflexion et le délai de rétractation, que « la loi ou le contrat peuvent prévoir » | le délai de rétractation de L. 221-18 en est un (§1.4) |
| **1193** (LEGIARTI000032041314) | « Les contrats ne peuvent être modifiés ou révoqués que du consentement mutuel des parties, ou pour les causes que la loi autorise. » | un devis noté accepté ne se « remplace » pas par une v2 : changer ses termes demande un nouvel accord du client (§6.3) |

**Le refus** n'est dans aucun article : le code ne dit pas qu'un refus met
fin à l'offre (1117 ne cite que l'expiration, l'incapacité et le décès — LU).
Ce que la doctrine en dit n'a pas été lu ici. Au juriste (J-C11).

### 1.2 Les contrats par voie électronique (code civil)

| article | ce qu'il dit (LU) | pour 2c-5 (DÉDUIT) |
|---|---|---|
| **1125** (LEGIARTI000032040830) | « La voie électronique peut être utilisée pour mettre à disposition des stipulations contractuelles ou des informations sur des biens ou services. » | — |
| **1126** (…921) | les informations « demandées en vue de la conclusion d'un contrat » peuvent être transmises par courrier électronique « si leur destinataire a accepté l'usage de ce moyen » | déjà traité par 2c-4 |
| **1127-1** (LEGIARTI000032007504) | « Quiconque propose à titre professionnel, par voie électronique, la fourniture de biens ou la prestation de services, met à disposition les stipulations contractuelles applicables d'une manière qui permette leur conservation et leur reproduction. **L'auteur d'une offre reste engagé par elle tant qu'elle est accessible par voie électronique de son fait.** » + les mentions 1° à 5° | un PDF envoyé par courriel n'est probablement pas « accessible de son fait » (il est dans la boîte du client) ; mais **le jour où Opus montrerait un devis au client par une page en ligne, l'offre resterait engageante tant que la page est ouverte** — même après la date de validité ? Au juriste (J-C13). Rien pour 2c-5, qui ne crée aucune page |
| **1127-2** (…506) | « Le contrat n'est valablement conclu que si le destinataire de l'offre a eu la possibilité de vérifier le détail de sa commande et son prix total et de corriger d'éventuelles erreurs avant de confirmer… L'auteur de l'offre doit accuser réception sans délai injustifié… » | **ne s'applique que si l'acceptation se fait PAR Opus** (un bouton chez le client) : c'est le lot de la signature, pas 2c-5 |
| **1127-3** (…508) | exception aux 1° à 5° de 1127-1 et aux deux premiers alinéas de 1127-2 « pour les contrats … conclus exclusivement par échange de courriers électroniques » | le parcours ordinaire de l'artisan (devis par courriel, accord renvoyé par courriel : réponse du propriétaire du 17/10, LU `docs/PLAN-DEVIS.md:3420-3425`) entre dans cette exception |
| **1127-4** (LEGIARTI000033220042) | « la remise d'un écrit électronique est effective lorsque le destinataire, après avoir pu en prendre connaissance, en a accusé réception » | l'accusé de réception du client est utile à l'artisan ; Opus ne le voit pas |
| **1174** (LEGIARTI000032041178) | l'écrit exigé pour la validité peut être électronique « dans les conditions prévues aux articles 1366 et 1367 » ; une mention écrite de la main « peut [être apposée] sous forme électronique si les conditions de cette apposition sont de nature à garantir qu'elle ne peut être effectuée que par lui-même » | une mention tapée par l'artisan dans Opus n'est PAS la mention du client (le plan le disait pour « Lu et approuvé », LU `docs/PLAN-DEVIS.md:2867`) |
| **1176, 1177** | le formulaire détachable « par un procédé électronique qui permet d'accéder au formulaire et de le renvoyer par la même voie » ; plusieurs exemplaires : « si l'écrit peut être imprimé par le destinataire » | déjà traité par 2c-2 et 2c-4 |

### 1.3 La preuve (code civil, code de commerce)

| article | ce qu'il dit (LU) | pour 2c-5 (DÉDUIT sauf mention) |
|---|---|---|
| **1358** (LEGIARTI000032042316) | « Hors les cas où la loi en dispose autrement, la preuve peut être apportée par tout moyen. » | — |
| **1359** (…311) | un acte juridique « portant sur une somme ou une valeur excédant un montant fixé par décret doit être prouvé par écrit sous signature privée ou authentique » ; on ne prouve contre un écrit que par un autre écrit | le seuil : **1 500 €** selon des sources secondaires (décret n° 80-533, art. 1er, modifié par le décret n° 2004-836 — **NON LU dans le texte**). Presque tous les devis de chantier le dépassent : **l'artisan qui veut prouver le contrat contre un client non commerçant a besoin d'un écrit du client** |
| **1360** (…306) | exception en cas d'impossibilité, d'usage, ou de perte par force majeure | — |
| **1361, 1362** (…301, …296) | l'écrit peut être suppléé par « un commencement de preuve par écrit corroboré par un autre moyen de preuve » ; c'est « tout écrit qui, émanant de celui qui conteste un acte … rend vraisemblable ce qui est allégué » | un courriel du client (« je valide votre devis ») est au moins cela, probablement (DÉDUIT ; au juriste, J-C1) |
| **1363** (LEGIARTI000032042476) | **« Nul ne peut se constituer de titre à soi-même. »** | **la note « accepté » que l'artisan pose dans Opus ne prouve rien en sa faveur**. C'est le point qui gouverne tous les textes de 2c-5 |
| **1364, 1365** | la preuve se préconstitue par un écrit authentique ou sous signature privée ; « l'écrit consiste en une suite de lettres … quel que soit leur support » | — |
| **1366** (LEGIARTI000032042461) | « L'écrit électronique a la même force probante que l'écrit sur support papier, **sous réserve que puisse être dûment identifiée la personne dont il émane et qu'il soit établi et conservé dans des conditions de nature à en garantir l'intégrité**. » | deux conditions, cumulées. Opus ne remplit **pas la première** pour le client (il n'a pas de compte, D1, LU `docs/PLAN-DEVIS.md:3551`) ; la seconde, en partie seulement (§2.3) |
| **1367** (…456) | la signature « identifie son auteur » et « manifeste son consentement » ; électronique, elle « consiste en l'usage d'un procédé fiable d'identification garantissant son lien avec l'acte » ; la fiabilité n'est présumée que dans les conditions d'un décret | la présomption ne vaut que pour la signature **qualifiée** (eIDAS art. 25 §2 et le décret, cités par `docs/PLAN-DEVIS.md:3068-3070` — non relus ici). Opus ne fait aucune signature |
| **1368** (…451) | le juge règle les conflits de preuve par écrit « en déterminant par tout moyen le titre le plus vraisemblable » | — |
| **1372, 1373** | l'acte sous signature privée reconnu fait foi ; la partie peut « désavouer son écriture ou sa signature » | une signature scannée peut être désavouée ; c'est alors à l'artisan de prouver (CPC 287, cité par `docs/PLAN-DEVIS.md:3070`) |
| **1375** (…416) | un contrat synallagmatique sous signature privée « ne fait preuve que s'il a été fait en autant d'originaux qu'il y a de parties » ; en électronique, satisfait si l'acte suit 1366 et 1367 et que chaque partie dispose d'un exemplaire sur support durable | « Fait en ……… exemplaires originaux » est déjà sur la page (J-V7, au juriste, LU `docs/A-FAIRE.md:5939-5941`) |
| **1376** (…411) | l'engagement d'une seule partie de payer une somme : signature + mention de la somme « écrite par lui-même » | le plan a noté qu'aucun texte n'impose « bon pour accord » (LU `docs/PLAN-DEVIS.md:2867`) |
| **1379** (LEGIARTI000032042394) | « La copie fiable a la même force probante que l'original. La fiabilité est laissée à l'appréciation du juge. … Est présumée fiable … toute copie résultant d'une reproduction à l'identique … et dont l'intégrité est garantie dans le temps par un procédé conforme à des conditions fixées par décret en Conseil d'État. Si l'original subsiste, sa présentation peut toujours être exigée. » | **la copie d'un devis signé que l'artisan joindrait dans Opus** est une copie : sa fiabilité est appréciée par le juge ; Opus ne prétend à aucun procédé présumé fiable (le décret n'a pas été lu) — et l'original reste chez l'artisan |
| **C. com. L. 110-3** (LEGIARTI000006219127) | « A l'égard des commerçants, les actes de commerce peuvent se prouver par tous moyens à moins qu'il n'en soit autrement disposé par la loi. » | un client « pour son entreprise » commerçant : preuve libre CONTRE lui ; un particulier : 1359 vaut |

### 1.4 Ce que le code de la consommation ajoute à l'acceptation

Tous LU (Tricoteuses, consommation, `d27cc8e` du 19/12/2026).

| article | ce qu'il dit | pour 2c-5 (DÉDUIT sauf mention) |
|---|---|---|
| **L. 111-1** (LEGIARTI000044142438) | « Avant que le consommateur ne soit lié par un contrat à titre onéreux », les informations 1° à 6° | déjà sur la page (lots 0 à 2c-2) |
| **arrêté du 24/01/2017, art. 4 I** (LU `scripts/donnees/mentions-sources.json`, clé `arrete_2017_art4`) | parmi les mentions du devis détaillé : « la durée de validité de l'offre » | la validité est une mention du devis, donc le point de départ de la caducité est écrit par l'artisan lui-même |
| **L. 221-1 II** (LEGIARTI000044563164) | le contrat « ayant pour objet à la fois le transfert de propriété d'un bien et la fourniture d'une prestation de services … est assimilé à un contrat de vente » | c'est J-V1 (LU `docs/A-FAIRE.md:5926-5928`) : il décide d'où court le délai de rétractation après l'acceptation (L. 221-18 1° ou 2°) |
| **L. 221-2 12°** (…156) | exclut la construction d'immeubles neufs et la transformation importante | pour ces devis, pas de rétractation ni de sept jours après l'acceptation (déjà construit en 2b-2/2c-2) |
| **L. 221-9** (…126) | l'exemplaire « daté du contrat conclu hors établissement, sur papier signé par les parties ou, avec l'accord du consommateur, sur un autre support durable » | vient APRÈS l'acceptation ; Opus ne le fabrique pas (J-V6, LU `docs/A-FAIRE.md:5939`) |
| **L. 221-10** (LEGIARTI000032226864) | « Le professionnel ne peut recevoir aucun paiement … avant l'expiration d'un délai de sept jours à compter de la conclusion du contrat hors établissement. » | **la date de conclusion, c'est la date d'acceptation** (1121) : la noter juste a un effet sur ce que l'artisan peut encaisser — et une date fausse, affichée, pourrait l'y pousser (§2.6) |
| **L. 221-18** (LEGIARTI000032226842) | quatorze jours, à compter « 1° De la conclusion du contrat, pour les contrats de prestation de services » ou « 2° De la réception du bien » pour une vente | même remarque ; et 1° ou 2° dépend de J-V1 |
| **L. 221-19** (…840) | le jour de la conclusion n'est pas compté ; un délai qui expire un samedi, un dimanche ou un jour férié est prorogé | c'est la règle de la RÉTRACTATION ; elle ne dit rien de la validité d'une offre (§3.1) |
| **L. 221-20** (LEGIARTI000044563199) | sans l'information sur la rétractation, le délai est prolongé de douze mois | — |
| **L. 221-21** (LEGIARTI000053310520) | le consommateur se rétracte par le formulaire « ou de toute autre déclaration, dénuée d'ambiguïté » | un client peut se rétracter APRÈS avoir accepté : un état « rétracté » existe dans la vie d'un devis (§4, J-C12, P7) |
| **L. 221-27** (LEGIARTI000032226822) | « L'exercice du droit de rétractation met fin à l'obligation des parties … d'exécuter le contrat » | — |
| **L. 242-1** (LEGIARTI000044563268) | L. 221-9 et L. 221-10 sont « prévues à peine de nullité du contrat conclu hors établissement » | — |
| **L. 214-1, L. 214-3** | les sommes versées d'avance sont des arrhes, sauf stipulation contraire ; pas pour « les commandes spéciales sur devis » | déjà traité (2a, `acompte_nature`) |
| **R. 212-1 12°, R. 212-2 9°** (LEGIARTI000032807196, …198) | interdites ou présumées abusives : les clauses qui imposent au consommateur la charge de la preuve, ou qui « limite[nt] indûment les moyens de preuve » du consommateur | aucun texte d'Opus imprimé sur le devis ne doit dire que « la note d'Opus fait foi » contre le client |
| **L. 213-1, D. 213-1, D. 213-2** — voir §1.5 | | |

### 1.5 Les durées : prescription et conservation

| texte | ce qu'il dit (LU) | qui est tenu |
|---|---|---|
| **C. conso. L. 213-1** (LEGIARTI000032226994) | « Lorsque le contrat est conclu par voie électronique et qu'il porte sur une somme égale ou supérieure à un montant fixé par décret, le contractant professionnel assure la conservation de l'écrit qui le constate pendant un délai déterminé par ce même décret et en garantit à tout moment l'accès à son cocontractant si celui-ci en fait la demande. » | **l'artisan** (« le contractant professionnel ») |
| **D. 213-1** (LEGIARTI000032807208) | « Le montant mentionné à l'article L. 213-1 est fixé à 120 euros. » | |
| **D. 213-2** (LEGIARTI000032807210) | « dix ans à compter de la conclusion du contrat lorsque la livraison du bien ou l'exécution de la prestation est immédiate. Dans le cas contraire, le délai court à compter de la conclusion du contrat jusqu'à la date de livraison du bien ou de l'exécution de la prestation et pendant une durée de dix ans à compter de celle-ci. » | |
| **C. com. L. 123-22** (LEGIARTI000006219327) | « Les documents comptables et les pièces justificatives sont conservés pendant dix ans. » | les commerçants (chapitre « des obligations comptables des commerçants ») — une société commerciale l'est par sa forme ; pour un artisan en entreprise individuelle, c'est « Incertain » au plan (LU `docs/PLAN-DEVIS.md:3019`) ; **un devis accepté est-il une « pièce justificative » ?** Au juriste (J-C9) |
| **C. com. L. 123-28** (LEGIARTI000019289307) | un micro-entrepreneur (art. 50-0 CGI) peut ne pas établir de comptes annuels ; il tient un livre des recettes | |
| **LPF L. 102 B** | six ans sous forme électronique (cité par `docs/PLAN-DEVIS.md:2853`, non relu ici) | l'artisan |
| **CGI 278-0 bis A IV, 279-0 bis 3** | la certification de TVA à taux réduit se garde « à l'appui de la comptabilité » (cité par `docs/PLAN-DEVIS.md:2982`, non relu ici) | l'artisan — **la certification SIGNÉE par le client**, pas le PDF d'Opus |
| **C. civ. 2224** (LEGIARTI000019017112) | « Les actions personnelles ou mobilières se prescrivent par cinq ans à compter du jour où le titulaire d'un droit a connu ou aurait dû connaître les faits lui permettant de l'exercer. » | (une prescription n'est pas une obligation de garder : c'est le temps pendant lequel un litige est possible) |
| **C. civ. 2232** (LEGIARTI000033033506) | le report ou l'interruption ne portent pas la prescription « au-delà de vingt ans à compter du jour de la naissance du droit » | |
| **C. conso. L. 218-2** (LEGIARTI000032226897) | « L'action des professionnels, pour les biens ou les services qu'ils fournissent aux consommateurs, se prescrit par deux ans. » | l'artisan qui réclame son paiement à un particulier |
| **C. com. L. 110-4 I** (LEGIARTI000027725867) | « Les obligations nées à l'occasion de leur commerce entre commerçants ou entre commerçants et non-commerçants se prescrivent par cinq ans » | (le II, « ouvrages faits, un an après la réception », vise les navires : il ne concerne pas un chantier) |
| **C. civ. 1792-4-1, 1792-4-3** (LEGIARTI000019017055, …132) | le constructeur est déchargé de la décennale « après dix ans à compter de la réception des travaux » ; les autres actions contre les constructeurs se prescrivent par dix ans à compter de la réception | l'intérêt de l'artisan à garder son devis, pas une obligation (le plan le disait, LU `docs/PLAN-DEVIS.md:2982`) |
| **C. civ. 1792-6** (LEGIARTI000006443552) | la garantie de parfait achèvement, un an à compter de la réception | |
| **arrêté du 17/03/2015** (services à la personne) | « Le nouvel arrêté impose au prestataire de conserver un exemplaire du devis pendant une durée minimum d'un an. » — phrase de l'**INC**, pas du texte (l'article, 6 ou 7, n'est pas établi) | l'artisan qui fait de petits travaux de bricolage ou de jardinage chez un particulier |

### 1.6 Le RGPD et la CNIL

| source | ce qu'elle dit (LU) | pour 2c-5 (DÉDUIT) |
|---|---|---|
| **RGPD 5.1.c** | les données sont « adéquates, pertinentes et limitées à ce qui est nécessaire au regard des finalités » (minimisation) | noter un refus sans motif écrit ; noter la façon dont l'accord est arrivé, pas plus |
| **RGPD 5.1.e** | conservées « pendant une durée n'excédant pas celle nécessaire au regard des finalités » (limitation de la conservation) | c'est ce que tient la purge d'un an |
| **RGPD 17.1.a, 17.3.b, 17.3.e** | droit à l'effacement quand les données « ne sont plus nécessaires » ; il ne s'applique pas quand le traitement est nécessaire « pour respecter une obligation légale », ou « à la constatation, à l'exercice ou à la défense de droits en justice » | un client qui demande l'effacement à l'artisan : un devis accepté peut rester (L. 213-1, défense en justice) ; un devis jamais accepté, non |
| **RGPD 18.1.c** | limitation quand le responsable « n'a plus besoin des données … mais celles-ci sont encore nécessaires à la personne concernée pour la constatation … de droits en justice » | — |
| **RGPD 28.3.a** | le sous-traitant « ne traite les données à caractère personnel que sur instruction documentée du responsable du traitement » | **la purge d'un an est un traitement d'Opus pour l'artisan : elle doit être une instruction documentée**, donc écrite dans les conditions (et, demain, dans le contrat de sous-traitance que `legal.js` dit « pas encore publié », l.2642-2645) |
| **RGPD 28.3.g** | le sous-traitant, « selon le choix du responsable du traitement, supprime toutes les données … ou les renvoie au responsable du traitement au terme de la prestation … à moins que le droit de l'Union ou le droit de l'État membre n'exige la conservation » | à la suppression du compte : proposer de **télécharger** (renvoyer), puis effacer — c'était déjà dans le plan (LU `docs/PLAN-DEVIS.md:2994`) ; aucune loi n'exige qu'**Opus** conserve |
| **RGPD 28.10** (LU, chapitre 4, l.174 de l'extraction) | un sous-traitant qui « détermine les finalités et les moyens du traitement … est considéré comme un responsable du traitement » | si Opus imposait une durée sans que l'artisan l'ait acceptée, il deviendrait responsable de ce choix |
| **CNIL, exemple du 07/02/2022** (une SARL de serrurerie fictive, devis demandés en ligne) | « Données nécessaires à l'émission des devis : un (1) an s'il n'est pas donné suite à l'émission du devis ; si le devis donne lieu à une commande, les données sont reversées dans le fichier clients de notre société. » Base légale : « exécution de mesures précontractuelles (Cf. article 6.1.b …) » | la décision du propriétaire est exactement cet exemple. La CNIL compte l'année **depuis l'émission** ; c'est un exemple, « qu'il vous appartient d'adapter » (dit la même page) |
| **CNIL, référentiel « gestion des activités commerciales »** (mars 2022), §7 | « Les données nécessaires à l'exécution des contrats sont conservées pendant la durée de la relation contractuelle. Au terme du contrat, elles doivent être conservées en archivage intermédiaire et pour un délai raisonnable, si le responsable du traitement en a l'obligation légale … ou s'il souhaite se constituer une preuve en cas de contentieux, et dans la limite du délai de prescription applicable. » ; et « Un organisme peut faire le choix de s'écarter du référentiel » | un devis accepté se garde au moins le temps de la relation, puis en archive ; ces choix sont ceux de l'artisan |
| **CNIL, page « Les durées de conservation »** | l'archivage intermédiaire demande une séparation « physique » ou « logique » d'avec la base active | pour un artisan seul dans son compte, la séparation a peu de sens ; elle en aurait si Opus ouvrait un jour des accès à plusieurs personnes d'une entreprise (décision du 04/10 : un compte = une entreprise, LU CLAUDE.md) |

---

## 2. Ce qu'Opus peut enregistrer, et ce que cela vaut

### 2.1 Ce qu'Opus sait, et ce qu'il ne sait pas

| fait | Opus le sait-il ? | source |
|---|---|---|
| le devis validé, son numéro, sa date, sa copie figée, son document | **oui** — la base les pose | LU CLAUDE.md, « Valider et numéroter un devis — étape 2c-3b » |
| qu'il est parti chez le client, quand, par quel moyen | **non** — décision Q2 du 22/12, « Rien n'est gardé » | LU `docs/PLAN-DEVIS.md:5352-5355`, `src/data/legal.js:1741-1745` |
| que le client l'a reçu | non | idem |
| que le client l'a accepté, quand l'accord est parvenu, par quel moyen | **non** — sauf si l'artisan le dit | DÉDUIT |
| que l'accord est conforme (pas de « sauf la ligne 4 ») | non | DÉDUIT |
| qui a signé chez le client | non | DÉDUIT |

> **Tout ce que 2c-5 enregistre sur l'acceptation et le refus est une
> déclaration de l'artisan.** Les écrans et les textes doivent le dire, et
> ne jamais présenter cette note comme un fait établi par Opus (la règle de
> 2c-4 : « Opus n'affirme jamais de lui-même » ce qu'il ne sait pas, LU
> `scripts/verifier-legal.mjs:4968-4974`).

**Une décision voisine, à ne pas confondre** : le 22/12, à la question « Opus
doit-il garder une trace de vos envois ou de l'accord de votre client ? », le
propriétaire a répondu « Rien n'est gardé (Recommandé) » (LU
`docs/travail-2c-4/7-questions.md:32-41`). L'« accord » de cette question est
celui que L. 221-8 demande pour **recevoir le devis par un support durable**
(une réponse écartée disait : « Une case « client d'accord » … la case ne
prouve pas que votre client a dit oui »), **pas l'acceptation du devis**.
La décision ne couvre donc pas 2c-5 ; mais sa raison vaut ici à
l'identique : une note posée par l'artisan ne prouve pas que le client a dit
oui. Il faut le lui dire en posant la question P0 (§7) — noter « accepté »
sert à RANGER ses devis et à les soustraire à la purge, pas à prouver
(DÉDUIT).

### 2.2 Ce qu'Opus peut honnêtement enregistrer (recommandé, DÉDUIT)

| donnée | qui la pose | pourquoi elle sert | borne tenue par la BASE |
|---|---|---|---|
| **accepté** ou **refusé** (ou rien) | l'artisan, par un geste | classer ses devis ; « À relancer » (plan, LU `docs/PLAN-DEVIS.md:2276-2279`) ; la purge d'un an ne touche pas un devis noté accepté | seulement sur un devis **validé ET dont le document est rangé** : « sans fichier qui existe, « le client a accepté ce devis » ne désigne rien » (LU `docs/PLAN-DEVIS.md:2300-2302`) ; jamais sur un brouillon (il n'est pas une offre : Opus ne le donne à personne) |
| **la date où l'accord (ou le refus) est parvenu** | l'artisan, tapée ou choisie | c'est la date du contrat (1121) | pas avant le jour de Paris de `remis_le` ; pas après le jour de Paris de l'instant de l'écriture ; pour un accord, **pas après le dernier jour de validité** (§3). Le piège `IMMUTABLE` d'une contrainte `check` avec `current_date` est déjà noté (LU `docs/PLAN-DEVIS.md:1538-1545`) : la borne du jour va dans un déclencheur |
| **comment** : message (courriel, SMS), papier, sur place, autre | l'artisan | savoir où est la preuve ; « sur place » rappelle L. 221-9 (l'exemplaire papier signé) | liste fermée |
| **la date où l'artisan l'a noté** | **la base** (`clock_timestamp()`) | « un fait qui engage est daté par la base » ; montre quand la note a été prise | aucune écriture par le client |
| **la copie de l'accord du client** (le devis signé scanné, le message du client en PDF) — facultative | l'artisan, envoyée dans un espace privé (D8 : jamais `documents`, LU `docs/PLAN-DEVIS.md:3558`) | c'est **la vraie preuve**, et la garder avec le devis évite de la perdre ; le plan le voulait (LU `docs/PLAN-DEVIS.md:3428-3432`) | type et taille fermés ; même cycle de vie que le devis (purge, export, suppression du compte) |
| **rétracté le** (P7) | l'artisan | un client qui se rétracte (L. 221-21) | après une acceptation seulement |

**Ce qu'il ne faut PAS collecter** (RGPD 5.1.c, DÉDUIT) : le motif d'un refus
écrit en clair (il nommerait souvent le client ou un concurrent), une
adresse IP, une position, la signature du client recopiée dans un champ.

### 2.3 Ce que cette note prouve — et ne prouve pas

| condition de 1366 (LU) | ce qu'Opus tient | DÉDUIT |
|---|---|---|
| **« que puisse être dûment identifiée la personne dont il émane »** — l'acceptation émane du CLIENT | rien : le client n'a pas de compte (D1), et la note est posée par l'artisan | **non remplie**, par construction |
| **« qu'il soit établi et conservé dans des conditions de nature à en garantir l'intégrité »** | la copie figée de l'offre (`devis_figes.instantane`, son empreinte md5) et le document rangé (`document_etag`, le MD5 du fichier, mesuré en 2c-3b-3 ; LU `supabase/schema.sql:19629-19649`) | **en partie, et pour l'OFFRE seulement** : l'empreinte est calculée et gardée par la même partie, sans tiers ; un MD5 n'est pas une garantie forte contre une falsification voulue. Opus peut dire « le document tel qu'il a été validé », jamais qu'il en « garantit » l'intégrité (le mot « garanti » est déjà interdit par la règle de 4b, LU `scripts/verifier-legal.mjs:4782`) |

Et surtout 1363 : la note de l'artisan, même parfaitement conservée, est un
titre qu'il se donne à lui-même. Elle peut lui servir de **mémoire**, pas de
**preuve**. Ce qui prouve :

- un devis signé à la main par le client (papier, ou scanné et renvoyé) :
  un écrit sous signature privée (1372), que le client peut désavouer (1373) ;
  scanné, c'est une copie (1379) ;
- un courriel du client qui accepte : un écrit électronique (1366), dont
  l'identification de l'auteur s'apprécie (l'adresse de messagerie) ; au moins
  un commencement de preuve par écrit (1362) — DÉDUIT, au juriste (J-C1) ;
- une signature électronique qualifiée, avec présomption (1367) — Opus n'en
  fait pas, et le lot de la signature n'en fera pas avant le portefeuille
  européen (LU `docs/PLAN-DEVIS.md:3072`).

### 2.4 La copie de l'accord du client

Recommandé (DÉDUIT) : la proposer, **facultative**, au moment de noter
« accepté ». Ce qu'elle change :

- **pour l'artisan** : la preuve est rangée avec le devis ; la certification
  de TVA à taux réduit **signée par le client** (que l'artisan doit garder à
  l'appui de sa comptabilité, LU `docs/PLAN-DEVIS.md:2982`) est sur ce
  document, pas sur le PDF d'Opus ;
- **pour le RGPD** : c'est une donnée du client (sa signature manuscrite
  scannée), traitée par Opus pour l'artisan ; même responsable, même
  sous-traitant ; elle entre dans « Ce que nous collectons », l'export et la
  suppression du compte (la fonction `compte` vide les espaces privés, LU
  CLAUDE.md « Le document rangé ») ;
- **pour L. 213-1** : si l'artisan garde l'écrit du contrat dans Opus, Opus ne
  peut pas lui promettre dix ans (le compte peut partir) ni donner accès au
  client (D6 : le particulier ne lit jamais la ligne `devis`, LU
  `docs/PLAN-DEVIS.md:3556`). Les conditions doivent le dire (§5).

### 2.5 Les mots à ne jamais écrire, et ceux qui sont justes

**À ne jamais écrire** dans un texte de 2c-5 (DÉDUIT des articles cités) :

| mot ou tournure | pourquoi |
|---|---|
| « signé électroniquement », « signature électronique », « e-signature », « signé dans Opus » | Opus ne recueille aucune signature ; ce serait faire croire à 1367 (déjà la règle du plan, LU `docs/PLAN-DEVIS.md:2270-2273`) |
| « horodaté », « horodatage » | le mot a un sens en droit de la confiance numérique (eIDAS) ; la base date une NOTE, elle n'horodate pas un accord. Écrire « date enregistrée par Opus » |
| « preuve », « prouve » dans une affirmation (« Opus garde la preuve de l'acceptation ») | 1363 ; permis seulement dans une négation (« cette note ne prouve rien à l'égard de votre client ») |
| « valeur juridique », « valeur légale », « valeur probante », « opposable », « fait foi » | ce n'est pas à Opus de le dire ; R. 212-1 12° et R. 212-2 9° interdisent de limiter la preuve du consommateur |
| « certifié », « authentifié », « authentique » | 1369 (l'acte authentique) ; « certifi » déjà interdit par la règle de 4b |
| « coffre-fort numérique », « archivage à valeur probante », « archivé pour dix ans » | « coffre-fort numérique » est défini par le code des postes et des communications électroniques, L. 103 (source secondaire, texte NON LU) ; Opus ne promet aucune durée au-delà du compte (§4) |
| « votre client a accepté ce devis », « accepté par le client » dit par Opus comme un fait | Opus ne le sait pas (§2.1) |
| « contrat signé » | seulement si le client a réellement signé, et Opus ne le sait pas |
| « expiré » pour un refus, « refusé » pour un silence | 1120 : le silence n'est ni acceptation ni refus |

**Ce qui est juste** (DÉDUIT) : « Vous l’avez noté accepté le 12/01/2027 » ;
« Accord de votre client : le 11/01/2027, d’après vous, par message » ;
« Noté refusé » ; « Validité dépassée le 09/01/2027 » ; « Une version plus
récente existe : DEV-2027-0004 ». Le mot « accepté » reste le bon libellé
d'une pastille, parce que c'est le classement de l'artisan — à condition que
la fiche dise d'où il vient.

> **Une règle de vocabulaire de 2c-5**, sur le modèle de celles de 4b et
> 2c-4 (LU `scripts/verifier-legal.mjs:4775-4790`, `:5022-5042`) : une liste
> FERMÉE des textes de 2c-5, les racines interdites ci-dessus, et des phrases
> permises en toutes lettres (les négations). **Attention à l'existant** : la
> règle de 2c-4 interdit déjà « reçu », « réception », « parvenu », « arriv… »
> dans sa liste fermée (LU `:5026-5028`). Une phrase de 2c-5 qui demande à
> l'artisan « Quand avez-vous reçu son accord ? » est juste (c'est son geste),
> mais elle rougirait si elle entrait dans `TEXTES_2C4` : les textes de 2c-5
> ont leur propre liste, et la question à l'artisan y est une phrase permise.

### 2.6 Après l'acceptation : ne pas afficher de date de fin de rétractation

Le plan prévoyait `src/lib/devis-delais.js` (« J+14, J+7, caducité », LU
`docs/PLAN-DEVIS.md:2256-2257`) et « les deux délais affichés dès qu'une
signature est enregistrée » (`:2280-2281`). **Déconseillé dans 2c-5**
(DÉDUIT) :

- le point de départ dépend de **J-V1** (service : la conclusion ; vente : la
  réception du bien, L. 221-18 1° et 2°, LU) ;
- il dépend de **N2** (hors établissement, à distance, ou ni l'un ni
  l'autre — toujours ouvert, LU `docs/A-FAIRE.md:5967`) : dans le parcours
  ordinaire du propriétaire, il n'y aurait peut-être aucun délai (LU
  `docs/PLAN-DEVIS.md:3427-3436`) ;
- une date FAUSSE affichée pourrait pousser l'artisan à commencer ou à
  encaisser trop tôt (L. 221-10, nullité par L. 242-1, LU) ;
- la date d'accord est une déclaration (§2.1) : un calcul dessus en hérite.

La caducité de l'OFFRE (§3), elle, se calcule sans ces incertitudes : sa
règle est celle que l'artisan a imprimée.

---

## 3. La caducité

### 3.1 Calculer la fin de validité

- La page imprime « Validité de l’offre : N jours à compter de la date du
  devis » (LU `src/lib/document-devis.js:795`) ; la date du devis est le jour
  de Paris de la validation (LU CLAUDE.md, 2c-3b-2 : « Date : 10/12/2026 — le
  jour de Paris de la validation, posé par la base ») ; N va de 1 à 365 (LU
  `supabase/schema.sql:14399`).
- **Comment compter N jours « à compter de » : le code civil ne le dit pas
  pour une offre** (1116 et 1117 renvoient au « délai fixé par son auteur »,
  LU). La règle de L. 221-19 (le jour du départ n'est pas compté ;
  prorogation au jour ouvrable) est celle de la RÉTRACTATION, pas de l'offre
  (LU).
- **Recommandé** (DÉDUIT, au juriste J-C2) : dernier jour de validité =
  **date du devis + N jours**, ce jour compris, jusqu'à minuit à Paris —
  c'est-à-dire le jour de départ non compté (devis du 10/12/2026, 30 jours →
  valable jusqu'au **09/01/2027** inclus ; le 10/12 + 30 jours tombe le
  09/01). Pas de prorogation au jour ouvrable : la loi n'en prévoit pas pour
  l'offre, et l'ajouter changerait le sens de ce que l'artisan a écrit.
- **Se tromper d'un jour dans le sens large** (montrer valable un jour de
  trop) laisse noter une acceptation un jour après la fin réelle ; l'artisan
  aurait de toute façon pu accepter l'offre tardive du client (§3.2). **Se
  tromper dans le sens étroit** ferait refuser par la base une acceptation
  valable, et pousser à « Refaire » un contrat déjà formé. D'où : **en cas de
  doute, la borne la plus tardive** (DÉDUIT).
- Les dates se comparent en chaînes « AAAA-MM-JJ », jamais par `new Date()`
  (la leçon de la Place des pros, LU CLAUDE.md « Les dates se comparent
  comme des CHAÎNES » ; déjà au plan, LU `docs/PLAN-DEVIS.md:2287-2291`).
  « Un devis qui expire aujourd'hui n'est pas encore expiré » (`:2291`).
- **Pour plus tard** (DÉDUIT, au propriétaire) : imprimer la date de fin
  (« Valable jusqu’au 09/01/2027 ») supprimerait l'ambiguïté du calcul pour le
  client aussi. C'est un changement de PAGE : `VERSION_COMPOSITION` monte, et
  une migration de `rendus_acceptes()` part avant le `git pull` (les deux
  règles de livraison, LU CLAUDE.md « Deux règles de livraison »).

### 3.2 Une acceptation déclarée après la fin de validité

**Ce que dit la loi** (LU) : l'offre est caduque (1117) ; le contrat ne se
forme que quand l'acceptation parvient (1121) — donc une acceptation
**parvenue** après la fin ne forme pas de contrat sur ce devis. Deux cas
très différents, que seule la date DÉCLARÉE distingue :

| cas | exemple | ce qu'Opus fait (recommandé, DÉDUIT) |
|---|---|---|
| l'accord est parvenu **avant** la fin, l'artisan le note **après** | accord par courriel le 05/01, noté le 20/01, fin le 09/01 | **accepté** : la date déclarée (05/01) est dans la validité ; la date de la note (20/01) est posée par la base, à part |
| l'accord est parvenu **après** la fin | courriel du client le 15/01, fin le 09/01 | **la base refuse** (code libre : **OP035**, LU dans la consigne de l'étape) avec une phrase qui dit pourquoi et quoi faire : « Ce devis n’était plus valable le 15/01/2027 (validité jusqu’au 09/01/2027) : votre client ne peut plus l’accepter tel quel. Si vous êtes d’accord pour faire ces travaux à ce prix, faites un nouveau devis avec « Refaire » : il sera daté d’aujourd’hui. » |

**L'autre voie, à poser au propriétaire (P3)** : la doctrine analyse
généralement une acceptation tardive comme une **offre nouvelle du client**,
que l'artisan peut accepter (non lu ici ; l'analogie avec 1118 al. 3 est
DÉDUITE). Opus pourrait donc permettre « accepté après la fin de validité :
vous avez décidé de maintenir ce devis ». Mais alors **la date du contrat est
celle où l'artisan donne SON accord au client** (1121, lu dans l'autre sens),
qu'Opus ne connaît pas davantage, et c'est elle qui fait courir la
rétractation. « Refaire » est plus simple, et laisse une page datée et une
nouvelle validité. Au juriste (J-C3).

### 3.3 « Validité dépassée », « refusé », « accepté » : trois choses

| état | qui le décide | ce que la base garde | DÉDUIT |
|---|---|---|---|
| **validité dépassée** | le temps (1117) | rien de plus : il se **calcule** à la lecture depuis la date et N | ne pas le ranger comme une valeur de `statut` posée par un travail planifié (`pg_cron` n'est pas installé, LU `docs/PLAN-DEVIS.md:2996`) : un calcul ne peut pas être en retard |
| **refusé** | l'artisan, qui le note | la note, sa date déclarée, la date de la note | réversible par l'artisan (c'est son classement) — mais un client qui a refusé peut-il encore accepter avant la fin ? Non écrit dans le code (§1.1), au juriste (J-C11) |
| **accepté** | l'artisan, qui le note | la note, la date déclarée, comment, la date de la note, la copie facultative | défaire « accepté » : c'est revenir sur la déclaration d'un CONTRAT ; possible (une erreur de doigt), mais à dire : « Vous l’aviez noté accepté le … » |
| **rétracté** (P7) | l'artisan, qui le note | idem | après « accepté » seulement |
| **une version plus récente existe** | Opus, qui le voit (la v2 existe) | le lien est posé sur la v2, jamais sur la v1 (D5 ; la v1 est figée, OP003) | ne dit RIEN de l'effet juridique sur la v1 (§6) |

**La purge d'un an ne regarde qu'une chose** : l'absence de la note
« accepté ». Validité dépassée, refusé, remplacé : même règle (§4).

### 3.4 Supprimer ou « remplacer » avant la fin de validité

- **Supprimer dans Opus** (décision Q2 du 10/12, LU CLAUDE.md, « Les décisions
  du propriétaire ») ne touche pas le PDF que le client a : **l'offre reste
  ouverte jusqu'à sa fin** (1116 : elle ne peut pas être rétractée avant ; et
  Opus ne prévient pas le client). Si le client l'accepte, le contrat se
  forme — sur un devis qu'Opus n'a plus. La confirmation actuelle dit « S’il
  est déjà parti chez votre client, sa copie y reste. » (LU
  `src/lib/devis.js:9103`) : elle ne dit pas que la copie **reste acceptable**.
  Phrase proposée en §5.
- **« Refaire » qui remplace** : voir §6.

---

## 4. La conservation

### 4.1 Le tableau

| devis | durée dans Opus (recommandé) | fondement | qui est tenu de quoi |
|---|---|---|---|
| **brouillon** (jamais validé) | tant que l'artisan ne le supprime pas ; part avec le compte (inchangé) — **ou une règle d'inactivité, à décider (P2)** | ce n'est pas une offre ; la décision du 17/10 vise « un devis que le client n'a jamais accepté » (LU `docs/PLAN-DEVIS.md:2598`, `:3416`) | RGPD 5.1.e : un brouillon oublié avec le nom et l'adresse d'un client, gardé sans fin, se discute (DÉDUIT). Le référentiel CNIL juge « proportionné » deux ans pour un compte en ligne inactif (LU, §7) |
| **validé, jamais noté accepté** (validité dépassée, refusé, ou sans rien) | **un an**, puis effacé — avec sa copie figée, ses lignes, son document ; **départ à décider (P1)** : recommandé, **la fin de sa validité** | décision du 17/10 ; RGPD 5.1.e ; exemple CNIL du 07/02/2022 (un an, compté depuis l'émission) ; services à la personne : au moins un an (INC) — les deux départs le tiennent | Opus applique la règle **pour** l'artisan (28.3.a) : elle doit être écrite dans les conditions. **La copie déjà chez le client y reste.** Le compteur ne recule pas : le numéro n'est jamais redonné (LU `src/data/legal.js:1738`) |
| **remplacé par une v2** | comme ci-dessus (il n'a pas été accepté) | idem | la page de la v2 cite son numéro (§6) : la citation reste, le document part — le client a le sien |
| **noté accepté** | tant que l'artisan ne le supprime pas et que son compte existe ; **jamais purgé par Opus** | c'est un contrat ; RGPD 17.3.b et e | **l'artisan** : dix ans à compter de la conclusion (ou de l'exécution si elle est différée) quand le contrat est conclu par voie électronique, d'au moins 120 €, avec un consommateur (L. 213-1, D. 213-1, D. 213-2, LU) ; peut-être L. 123-22 (J-C9) ; la certification de TVA signée (CGI, cité par le plan). **Opus ne promet aucune de ces durées** (la règle du plan, LU `docs/PLAN-DEVIS.md:2994` : « La politique de confidentialité ne promettra jamais qu'Opus garde des devis dix ans ») |
| **noté accepté puis rétracté** | comme « accepté » (recommandé, DÉDUIT) | le contrat a été conclu (L. 221-27 « met fin à l'obligation », LU) ; L. 213-1 parle d'un contrat « conclu » | au juriste (J-C12) |

### 4.2 Le danger de la purge : un devis accepté qui n'a pas été noté

Le propriétaire l'a dit : « Très souvent le client qui accepte le retourne
signé par e-mail » (LU `docs/PLAN-DEVIS.md:3423-3424`). Un artisan qui
oublie de noter « accepté » verrait **un contrat effacé d'Opus** un an après.
C'est une perte de données au sens de la méthode « Accélérer ». Parades
(DÉDUIT, à décider — P10) :

1. compter l'année depuis la **fin de validité**, pas depuis la date du
   devis (un devis à 90 jours garde ses trois mois en plus) ;
2. **prévenir avant** : une notification un mois avant l'effacement, qui
   nomme le devis et dit « s’il a été accepté, notez-le » ;
3. dire, sur la fiche d'un devis à la validité dépassée, la date à laquelle
   il sera effacé.

### 4.3 La suppression d'un devis validé (décision Q2 du 10/12)

La décision est « Oui, avec confirmation » pour un devis validé (LU
CLAUDE.md, tableau « Les décisions du propriétaire » de 2c-3b). Elle a été
prise **avant** que l'acceptation existe. Pour un devis **noté accepté**, le
plan d'octobre disait l'inverse : « pendant la vie du compte, un devis que la
loi oblige à garder … ne se supprime pas : il part en archive » (LU
`docs/PLAN-DEVIS.md:2989-2991`). Les deux se contredisent ; **à trancher par
le propriétaire (P5)**. Ce que dit le droit (DÉDUIT) :

- l'obligation de garder pèse sur l'artisan (L. 213-1 : « le contractant
  professionnel ») ; supprimer est son instruction (28.3.a) ; Opus n'est pas
  fautif d'exécuter le choix du responsable ;
- un client qui demanderait l'effacement à l'artisan se verrait opposer
  17.3.b ou e (LU) ; ce n'est pas Opus qui répond, c'est l'artisan ;
- **recommandé** : permettre, avec une confirmation plus forte qui dit le
  risque et propose d'abord de **télécharger le document** (et la copie de
  l'accord). L'empêcher ferait d'Opus le gardien d'une obligation qu'il ne
  peut pas tenir jusqu'au bout (le compte peut partir).

### 4.4 La suppression du compte de l'artisan

Tout part avec le compte (cascade, LU CLAUDE.md « La quatrième porte de
`for all` »). Avec des devis notés acceptés, c'est la perte de contrats que
l'artisan doit peut-être garder dix ans. RGPD 28.3.g (LU) : « selon le choix
du responsable … supprime … ou les renvoie ». **Recommandé** (déjà au plan,
LU `docs/PLAN-DEVIS.md:2994`) : l'écran de suppression du compte propose de
télécharger les devis notés acceptés (documents et copies) avant d'effacer,
et le dit dans `CE_QUI_EST_GARDE` ou à côté (§5). L'export JSON actuel ne
rend pas les fichiers eux-mêmes (LU `src/data/legal.js:1231-1236`).

### 4.5 Le mécanisme, et ce qu'il impose aux textes

- **Aucun mécanisme de purge n'existe** : `pg_cron` et `pg_net` ne sont pas
  installés, et un PDF du stockage ne s'efface que par l'API du stockage (LU
  `docs/PLAN-DEVIS.md:2996`). Le choix du mécanisme est technique, pas
  juridique.
- **Tant que la purge n'existe pas, aucun texte ne doit promettre « un an »** :
  c'est exactement ce que tient aujourd'hui `verifier-legal` (« aucune durée
  de conservation d’un devis n’est promise », LU
  `scripts/verifier-legal.mjs:1539-1547`, avec la raison « promettre une
  durée qu’aucun code ne tient serait faux »). La même faute a déjà été faite
  et corrigée pour les signalements (« conservés un an » était faux, LU
  `scripts/verifier-legal.mjs:1986-1991`).
- **Le jour où la purge existe**, ce contrôle se réécrit EN LE DISANT : la
  seule durée permise près de « devis » est celle que la purge tient, et le
  contrôle la compare au code de la purge (la même valeur, au même endroit).
- **Le changement s'applique aussi aux devis déjà là.** Les conditions
  n'ont aucun écran de ré-acceptation, et le préavis de quinze jours du
  règlement 2019/1150 s'appliquerait (LU `src/data/legal.js:81-86`). Sans
  effet tant que `STATUT` vaut `'essai'`, et la vraie base n'a aucun devis
  validé (LU `docs/PLAN-DEVIS.md:5476-5478`) ; mais **le premier effacement
  réel ne doit pas précéder** l'information des artisans concernés (DÉDUIT).

---

## 5. Ce que `legal.js` devra dire, phrase par phrase

Typographie du projet : apostrophe ’, « » avec espaces ordinaires. Chaque
phrase proposée évite les mots de la règle de 4b (« remis », « envoyé »,
« engage », « vérifi », « certifi », « agréé », « garanti », « artisan »,
« envoi », LU `scripts/verifier-legal.mjs:4775-4789`), qui juge la CGU
« Vos devis » entière, et les racines de 2c-4 (« reçu », « parvenu »…),
au cas où une phrase entrerait dans `TEXTES_2C4`. **Rien n'est mesuré** :
ces phrases n'ont pas été passées dans les contrôles (DÉDUIT seulement).

### 5.1 Les changements

| où (LU) | aujourd'hui | avec 2c-5 | phrase proposée |
|---|---|---|---|
| **CGU « Vos devis »** (`src/data/legal.js:1733-1745`), comparée mot pour mot (`scripts/verifier-legal.mjs:4578`, `:4587`) | rien sur l'acceptation, le refus, la purge | **incomplet** ; un ajout demande l'accord du propriétaire (comme le 16/12 et le 22/12) | à la fin : « Vous pouvez noter qu’un devis validé a été accepté ou refusé par votre client, et la date à laquelle vous avez eu sa réponse. Cette note est la vôtre : Opus ne la contrôle pas, et elle ne prouve rien à l’égard de votre client ; ce qui le prouve, c’est ce qu’il vous a lui-même signé ou écrit, que vous devez garder. Un devis accepté est un contrat, que la loi peut vous obliger à conserver jusqu’à dix ans : Opus le garde tant que vous ne le supprimez pas et que votre compte existe, pas au-delà ; téléchargez son document. Un devis validé que vous n’avez pas noté accepté est effacé d’Opus, avec son document, un an après la fin de sa validité. » |
| **« Combien de temps »** (`src/data/legal.js:2810-2813`) | « Si vous êtes artisan, vos devis, en préparation ou validés, sont conservés tant que vous ne les supprimez pas, et partent avec votre compte ; un devis validé garde avec lui sa copie figée et son document. » | **faux** dès que la purge existe | « Si vous êtes artisan, vos devis en préparation, et vos devis validés que vous avez notés acceptés, sont conservés tant que vous ne les supprimez pas, et partent avec votre compte ; un devis validé que vous n’avez pas noté accepté est effacé, avec sa copie figée et son document, un an après la fin de sa validité, et Opus vous prévient avant. Une note « accepté » ou « refusé », sa date et la copie de l’accord de votre client que vous joignez suivent leur devis. » — le contrôle `scripts/verifier-legal.mjs:1534-1537` (qui exige l'ancienne phrase) se réécrit EN LE DISANT |
| **« Ce que nous collectons »** (`src/data/legal.js:2236-2237`, après « pour un devis validé, son numéro et sa date de validation ») | — | **incomplet** : donnée nouvelle collectée | « … et, si vous le notez, s’il a été accepté ou refusé, la date à laquelle vous avez eu la réponse de votre client et de quelle façon (message, papier, sur place), la copie de son accord si vous la joignez, et le devis qu’un nouveau devis remplace ; Opus enregistre aussi la date à laquelle vous avez pris cette note. » — les contrôles qui classent chaque colonne de la section 49 (« LA COLLECTE NOMME LES DEVIS, colonne par colonne », LU `scripts/verifier-legal.mjs:1549-1550`, `:3225-3234`) gagnent les colonnes nouvelles |
| **« Pourquoi, et sur quelle base »** (`src/data/legal.js:2477-2482`) | « Valider et numéroter vos devis … : exécution du contrat … » | **incomplet** | « Noter qu’un devis est accepté ou refusé, et garder cette note et la copie de l’accord que vous joignez : exécution du contrat. Garder un devis validé que vous n’avez pas noté accepté jusqu’à un an après la fin de sa validité, puis l’effacer : exécution du contrat — c’est la règle des conditions d’utilisation, qui limite sa conservation à ce qui est nécessaire. » |
| **`CE_QUI_RESTE_D_UN_CLIENT`** (`src/data/legal.js:1916-1925`) | « … dans son document aussi : seule la suppression du devis, ou du compte, les efface. » | **faux** dès que la purge existe | « … dans son document aussi : seule la suppression du devis ou du compte les efface — ou, pour un devis que vous n’avez pas noté accepté, son effacement un an après la fin de sa validité. » — ce fragment est figé par les contrôles de 4b (`PHRASES_E2`, et `TEXTES_4B`, LU `scripts/verifier-legal.mjs:4742`) : à réécrire EN LE DISANT |
| **« Les clients que vous enregistrez »**, branche affichée (`src/data/legal.js:2652-2653`) et branche du contrat | « … vous pouvez les exporter et les supprimer à tout moment ; et ils partent entièrement avec votre compte. » | **incomplet** : la purge est un traitement d'Opus pour l'artisan (28.3.a) | « … vous pouvez les exporter et les supprimer à tout moment ; un devis validé que vous n’avez pas noté accepté est effacé un an après la fin de sa validité ; et ils partent entièrement avec votre compte. » ; branche du contrat (troisième personne) : « … l’éditeur efface, pour l’artisan, un devis validé qu’il n’a pas noté accepté un an après la fin de sa validité. » |
| **confirmation de suppression** (`src/lib/devis.js:9103`, pas `legal.js`, mais un texte qui engage) | « … S’il est déjà parti chez votre client, sa copie y reste. … » | **incomplet** (§3.4, §4.3) | ajouter, tant que la validité court : « Le supprimer d’Opus ne retire pas votre offre : jusqu’au 09/01/2027, votre client peut encore l’accepter. » ; pour un devis noté accepté : « Vous l’avez noté accepté : c’est un contrat, que la loi peut vous obliger à conserver jusqu’à dix ans. Téléchargez son document avant. » — attention, « parti » est une racine de 2c-4 et cette clé est dans `TEXTES_2C4` (LU `scripts/verifier-legal.mjs:5009`) : la phrase existante est permise (« S’il est déjà parti chez votre client »), les ajouts n'en ont pas besoin |
| **écran de suppression du compte** (`CE_QUI_EST_GARDE`, `src/data/legal.js:1202-1209`, ou à côté) | rien sur les devis de l'artisan | **incomplet** (§4.4) | « Vos devis partent avec votre compte, ceux que vous avez notés acceptés aussi : téléchargez d’abord ceux que vous devez conserver. » |
| **« Ce que nous ne collectons pas »** (`src/data/legal.js:2389`) | — | facultatif, vrai | « Opus ne recueille pas la signature de votre client : quand vous notez qu’un devis est accepté, c’est votre déclaration. » |
| **`VERSION`** (`src/data/legal.js:32`) et le bloc d'historique | `'2026-12-22'` | monte à la date du commit des textes, jamais plus loin que le lendemain, jamais la même qu'un texte précédent (la règle, LU `src/data/legal.js:87-91`) | un bloc « RANGER LES DEVIS REMIS (étape 2c-5) … » qui dit ce qui change DE FOND : une donnée collectée de plus, une durée de conservation pour la première fois, et « LA MÊME LIMITE » (ré-acceptation, préavis) |
| **historique du 22/10** (`src/data/legal.js:736-738`) : « aucune durée de conservation d'un devis (la purge à un an est une décision du 17/10, son MÉCANISME est au lot 4 …) » | | reste vrai comme HISTOIRE | ne pas le toucher |

Ce qui **ne change pas** (LU) : « Vous pouvez le supprimer ; son numéro n’est
redonné à aucun autre devis de ce compte » (CGU « Vos devis ») reste vrai —
la purge ne redonne pas le numéro ; « Votre logo » (« aussi longtemps que ces
devis sont conservés », `src/data/legal.js:1690`) reste vrai ; la phrase de
2c-4 « Opus ne l’envoie pas lui-même, ne sait pas s’il est arrivé, et n’en
garde aucune trace » reste vraie (noter un accord n'est pas une trace de
l'envoi).

### 5.2 Ce qui est au juriste (à joindre à « Au juriste », `docs/A-FAIRE.md`)

Les questions J-C (pour « cycle de vie ») — rien ne bloque un devis d'essai ;
tout est à relire avant un vrai devis, comme J-V1 :

- [ ] **J-C1** — Que vaut, contre un client particulier, la note « accepté »
  que l'artisan pose dans Opus (C. civ. 1363) ? Et la copie qu'il y joint
  (1379 ; le décret sur la copie fiable n'a pas été lu) ? Un courriel du client
  « je valide » est-il un écrit (1366) ou un commencement de preuve (1362) ?
- [ ] **J-C2** — « N jours à compter de la date du devis » : le jour du devis
  compte-t-il ? Une fin un dimanche est-elle prorogée ? (Recommandé : date +
  N, sans prorogation, §3.1.)
- [ ] **J-C3** — Un accord parvenu après la fin de validité : une offre
  nouvelle du client ? Opus doit-il permettre de le noter « accepté hors
  délai » plutôt que d'imposer « Refaire » ? Quelle date de conclusion ?
- [ ] **J-C4** — Une acceptation qui choisit des options proposées par le
  devis est-elle « dans les termes de l'offre » (1118) ? Le « Bon pour accord
  … d’un montant de … » imprimé porte le total sans les options : faut-il
  autre chose pour un devis à options ?
- [ ] **J-C5** — Une v2 qui « remplace » la v1 avant la fin de sa validité
  est-elle une rétractation fautive (1116 al. 3) ? Que doit dire la page de la
  v2 — « remplace », « fait suite à », « ne peut plus être accepté » ?
- [ ] **J-C6** — Un devis accepté qu'on veut changer : un avenant (1193).
  Quelle forme ? Un « devis complémentaire » qui ne remplace rien suffit-il ?
- [ ] **J-C7** — Opus, sous-traitant, peut-il imposer par ses conditions
  l'effacement à un an des devis jamais acceptés (28.3.a, 28.10) ? Quel point
  de départ ? Pour les services à la personne, « au moins un an » (arrêté du
  17/03/2015, lu par une fiche de l'INC) : le départ compte-t-il depuis
  l'émission ?
- [ ] **J-C8** — L. 213-1 : un contrat dont le client renvoie par courriel un
  devis signé à la main est-il « conclu par voie électronique » ? « L'écrit
  qui le constate » est-il la copie du client, le PDF d'Opus, ou les deux ?
- [ ] **J-C9** — L. 123-22 et LPF L. 102 B : un devis accepté est-il une
  « pièce justificative » pour un artisan en société ? en entreprise
  individuelle ? au micro (L. 123-28) ?
- [ ] **J-C10** — Opus doit-il empêcher la suppression d'un devis noté
  accepté, ou seulement avertir ? (Le propriétaire tranche aussi, P5.)
- [ ] **J-C11** — Un refus met-il fin à l'offre (le code ne le dit pas) ? Un
  client qui a refusé peut-il encore accepter avant la fin de validité ?
- [ ] **J-C12** — Un contrat accepté puis rétracté (L. 221-21, L. 221-27) :
  L. 213-1 s'applique-t-il encore (« conclu ») ? Combien de temps le garder ?
- [ ] **J-C13** — C. civ. 1127-1 al. 2 : si Opus montrait un jour un devis au
  client par une page en ligne, l'offre resterait-elle engageante tant que la
  page est ouverte, même après sa date de validité ?
- [ ] **J-C14** — Après une acceptation, Opus peut-il afficher la fin du délai
  de rétractation et des sept jours sans paiement ? (Dépend de J-V1 et de N2 ;
  déconseillé en 2c-5, §2.6.)

---

## 6. « Refaire » : la version 2

### 6.1 Ce que c'est en droit

- **Une nouvelle offre** (1114, LU) : un autre document, une autre date, un
  autre numéro (le compteur ne redonne jamais un numéro, LU
  `src/data/legal.js:1738`), une nouvelle validité, et **toutes les mentions
  de nouveau** — le formulaire de rétractation, l'information, les pièces à
  joindre (2c-2) : la page de la v2 est une page entière, pas un rectificatif
  (DÉDUIT).
- **Elle ne rend pas la v1 caduque d'elle-même** : 1117 ne cite que
  l'expiration, l'incapacité et le décès (LU). Deux offres peuvent coexister :
  si la v2 ne dit rien de la v1, le client peut accepter **l'une ou
  l'autre** tant qu'elles sont valables — y compris la v1, moins chère
  (DÉDUIT).
- **Si la v2 dit qu'elle REMPLACE la v1**, c'est une rétractation de la v1 —
  effective quand elle parvient au client. Avant la fin de validité de la v1,
  1116 (LU) : elle « empêche la conclusion du contrat » (le client ne peut
  plus accepter la v1) mais « engage la responsabilité extracontractuelle de
  son auteur », sans l'obliger à compenser la perte des avantages attendus du
  contrat. Dans le cas ordinaire, la v2 répond à une **demande du client**
  (« pouvez-vous enlever la ligne 4 ? ») : sa demande était déjà une
  contre-proposition, qui ne vaut pas acceptation de la v1 (1118 al. 3, LU) ;
  le risque de faute est alors faible (DÉDUIT ; au juriste, J-C5).
- **Le plan l'a écrit honnêtement** : « c'est une bonne conception, pas une
  obligation légale. Aucun texte ne l'impose » (LU
  `docs/PLAN-DEVIS.md:1046-1050`).

### 6.2 Ce que la page de la v2 doit dire (recommandé, DÉDUIT)

- une ligne sous le numéro, ou dans l'objet : **« Ce devis remplace le devis
  n° DEV-2026-0003 du 12/12/2026. »** — le numéro et la date de la v1, tels
  qu'ils sont imprimés sur la v1, pour que le client sache lequel ne vaut plus
  (c'est la phrase qui répond à « mais vous m'aviez dit 4 000 € », LU
  `docs/PLAN-DEVIS.md:1042-1045`) ;
- **pas** « annule » (on n'annule pas une offre qui n'est pas un contrat),
  **pas** « version 2 » seul (un client lit deux numéros et ne sait pas
  lequel signer), et « ne peut plus être accepté » seulement si le juriste le
  dit (J-C5) ;
- **conséquence technique, à savoir** : c'est un changement de la page
  (`VERSION_COMPOSITION` monte, migration de `rendus_acceptes()` avant le
  `git pull`) et un fait nouveau dans l'instantané (le numéro et la date de
  la v1, donc `champs-instantane.json` et `VERSION_INSTANTANE`) — LU CLAUDE.md,
  « Deux règles de livraison » ;
- **le lien est posé sur la v2**, jamais sur la v1, qui est figée (OP003 ; D5,
  LU `docs/PLAN-DEVIS.md:3555`) ; « Refaire » recopie les liens d'origine (D10,
  LU `docs/PLAN-DEVIS.md:3560`) ;
- sur la fiche de la v1, Opus dit ce qu'il sait : « Une version plus récente
  existe : DEV-2027-0004 » — pas « remplacé » tant que la v2 n'est pas validée
  et rangée (un brouillon de v2 n'est pas une offre ; DÉDUIT).

### 6.3 « Refaire » sur un devis noté accepté

- Ce n'est plus une offre qui en remplace une autre : **le contrat existe**,
  et il « ne [peut] être modifié … que du consentement mutuel » (1193, LU).
- Recommandé (DÉDUIT, au propriétaire P9 et au juriste J-C6) : sur un devis
  noté accepté, « Refaire » n'existe pas sous ce nom ; un geste distinct,
  « Nouveau devis pour ce chantier » (des travaux en plus, ou une
  modification), dont la page **ne dit pas** qu'elle remplace le devis accepté
  — elle dit « fait suite au devis n° … du …, accepté » — et le devis accepté
  reste « accepté » tant que l'artisan ne dit rien d'autre.
- Un devis noté refusé ou à la validité dépassée : « Refaire » sans réserve ;
  la v1 garde sa note.

### 6.4 Et le droit de rétractation de la v2

Une v2 acceptée est un contrat de plus, conclu à sa propre date : ses délais
(rétractation, sept jours) courent de cette date (L. 221-18, L. 221-10, LU).
Le formulaire de la v2 est le sien. Rien n'est hérité de la v1 (DÉDUIT).

---

## 7. Les questions au propriétaire (à poser, avec une recommandation)

| n° | question | recommandé (DÉDUIT) |
|---|---|---|
| **P0** | Noter vous-même « accepté » ou « refusé » sur un devis validé — sachant que, comme la case « client d'accord » écartée le 22/12, cette note ne prouve rien à l'égard du client : elle sert à ranger vos devis, à savoir lesquels relancer, et à empêcher qu'un devis accepté soit effacé au bout d'un an | **oui** : sans elle, la purge d'un an ne peut pas distinguer un contrat d'une offre restée sans suite (§4.2) |
| **P1** | L'année avant l'effacement d'un devis jamais accepté court depuis… | **la fin de sa validité** (plutôt que la date du devis, comme l'exemple de la CNIL) : plus de temps pour un accord oublié |
| **P2** | Un brouillon qu'on ne touche plus pendant longtemps : effacé lui aussi ? | à décider ; s'il l'est, après une durée longue (la CNIL juge deux ans proportionnés pour un compte inactif) et après un avertissement |
| **P3** | Un accord arrivé après la fin de validité | **la base refuse, et propose « Refaire »** (§3.2) ; l'autre voie : « accepté hors délai » |
| **P4** | Joindre la copie de l'accord du client (devis signé, message en PDF) | **oui, facultatif** (§2.4) |
| **P5** | Supprimer un devis noté accepté | **permis, avec une confirmation plus forte et le téléchargement proposé** (§4.3) ; l'autre voie : interdit tant que le compte existe |
| **P6** | Noter le motif d'un refus | **non** (minimisation) |
| **P7** | Noter « votre client s'est rétracté le … » | oui, après « accepté » seulement |
| **P8** | Noter, à l'acceptation, les options que le client a choisies | à décider après J-C4 ; sans cela, le montant du contrat n'est pas connu d'Opus |
| **P9** | Sur un devis accepté, un geste « Nouveau devis pour ce chantier » qui ne remplace rien | oui (§6.3) |
| **P10** | Prévenir un mois avant l'effacement d'un devis jamais noté accepté | **oui** (§4.2) — c'est ce qui évite d'effacer un contrat oublié |
| **P11** | Les phrases de la CGU « Vos devis » (§5.1), mot pour mot | à lui montrer, comme le 16/12 et le 22/12 |

---

## 8. Ce qui n'a PAS été lu ou vérifié

- **Légifrance** : aucun texte comparé (403) ; tout vient de Tricoteuses, qui
  avertit d'erreurs possibles ;
- **le texte de l'arrêté du 17/03/2015**, du décret n° 80-533 (le seuil de
  1 500 €), du décret sur la copie fiable (1379), du décret sur la signature
  électronique (1367), de L. 103 du code des postes et des communications
  électroniques : seulement des sources secondaires, ou rien ;
- **LPF L. 102 B, CGI 278-0 bis A et 279-0 bis, eIDAS art. 25, CPC 287** :
  repris du plan (10.3, 10.4), pas relus ;
- **la doctrine** sur le refus d'une offre et sur l'acceptation tardive : non
  lue ; les deux sont dits DÉDUITS et partent au juriste ;
- **la jurisprudence** : aucun arrêt lu (ni sur la valeur d'un courriel
  comme acceptation, ni sur les devis non signés) ;
- **la vraie base** : non lue pour cette lecture ;
- **les phrases proposées** (§5) : passées dans aucun contrôle ; elles sont à
  écrire dans `legal.js`, puis à éprouver par `npm run verifier-legal`, qui
  rougira à quatre endroits au moins (la CGU mot pour mot, « Combien de
  temps », `CE_QUI_RESTE_D_UN_CLIENT`, « aucune durée de conservation ») —
  chacun à réécrire EN LE DISANT ;
- **aucun texte nouveau n'a été lu par le propriétaire ni par un juriste.**
