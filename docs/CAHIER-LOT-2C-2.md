> **Cahier de l'étape 2c-2 du module devis — les blocs de droit du document.**
>
> **Archivé le 30/11/2026, à la fin de l'étape 2c-2**, avant l'essai sur
> l'iPhone. Ce cahier (v2, écrit le 29/11 au soir : le v1 du même jour revu
> après ses quatre critiques adverses, 79 constats) a guidé l'étape ; il est
> versé ici TEL QU'IL A SERVI, sans une retouche, sous le trait qui suit cet
> en-tête. Ses six questions (§11) ont reçu leur réponse APRÈS sa rédaction.
> **En cas de désaccord, la section « Les blocs de droit du devis dans
> l'aperçu — étape 2c-2 » de CLAUDE.md et le code disent vrai.** Ce qui a
> changé depuis sa rédaction :
>
> - **Q2 a reçu la réponse C, pas la recommandation A** : « Le remettre
>   quand même » (29/11 au soir). Donc ni rang 15, ni `devis_chantier_neuf`,
>   ni `rang10Sort`, ni `placeNeuf`, ni place « [prochaine version d’Opus :
>   …] » du bâtiment neuf, et **aucune migration** : `supabase/schema.sql`,
>   `motifs_refus_remise`, `cas-remise.json`, `generer-cas-remise.mjs`,
>   l'essai 49-remise et son oracle n'ont pas bougé ; `CONTRAT_B2` garde
>   22 clés sur 14 rangs ; le rang 10 reste sur le neuf (R1 du 13/11). Ne
>   valent plus : les points 1, 10 et 12 du §0 ; les n° 6 (`rang10Sort`), 9
>   et 14 du §1.1 ; au §1.3, les fichiers de `supabase/` qu'il cite, sauf
>   `champs-instantane.json`, et `generer-cas-remise.mjs` ; les points 3, 4
>   et 10 du §1.4 (ni base, ni migration, ni avertissement « NE PAS FAIRE
>   `git pull` ») ; D2, D18 (37 clés `page` et 43 en tout, non 38 et 44),
>   D19 et D28 du §2.2 ; le `placeNeuf` du §3.0 ; le §3.14 ; la clé
>   nouvelle du §4.1, les §4.2, §4.5 et §4.6 ; l'exception `PREFIXE_A_VENIR`
>   du §5.6, retirée avec les places ; le rang 15 du §6.3 ; S40 à S44 ter
>   du §8.2, sans objet (S42 : le rang 10 DOIT sortir sur un neuf) ;
>   l'annexe A.3 ; la place de la question 4 du §9 ; et, ailleurs, ce qui
>   nomme le rang 15, `devis_chantier_neuf`, `rang10Sort` ou `placeNeuf`
>   (la phrase du point 13 du §0 sur `verifier-devis` et le rang 15, la
>   « clé nouvelle » du point 11 du §0 et du n° 8 du §1.1, le §3.6, le
>   §5.3, le §8.1, l'annexe A.1). **Sur un devis « Oui » au neuf, la page
>   ne porte** ni l'avis de rétractation, ni le formulaire, ni la demande
>   de commencer, ni les sept jours, ni la phrase de
>   l'urgence ; les pièces remplacées restent ; aucun bloc ni marqueur à leur
>   place. **À la place, un avis non bloquant** sous « À vérifier »,
>   `avis_chantier_neuf`, quelle que soit la réponse « à quel titre ». Son
>   texte, relu contre CCH L. 271-1 et L. 271-2, n'est pas mot pour mot celui
>   que proposait le dossier des décisions (« la première présentation du
>   contrat par lettre recommandée », « tout engagement de payer », « lui
>   indique comment exercer ce droit », « ne recevez rien, pas même un chèque
>   à encaisser plus tard »). Et « Ce que montre cet aperçu » dit pourquoi
>   ces blocs manquent.
> - **Les cinq autres questions ont reçu la recommandation** : Q1 « La
>   phrase de la loi (Recommandé) », Q3 « Une phrase générale
>   (Recommandé) », Q4 « Sur tous ces devis (Recommandé) », Q5
>   « « Compris dans les prix » (Recommandé) », Q6 « Le numéro et le total
>   (Recommandé) » (la B du cahier).
> - **Ce que la construction a tranché autrement** :
>   - `MENTIONS_OBLIGATOIRES` compte **39 entrées, pas 38** (§5.3, annexe
>     B) : l'entrée 21 (R. 111-1) est coupée en deux, parce que la page
>     imprime les modalités de paiement et d'exécution dans les conditions et
>     le traitement des réclamations dans les informations. L'entrée 38,
>     `information_construction_neuve`, désormais la 39e, est GARDÉE sans
>     s'imprimer (`ou: 'aucun'`, `quand: 'neuf'`, `bloque: []`,
>     « prudence » pour les cinq réponses), pour que l'avis du neuf ait sa
>     ligne ;
>   - le plan de `verifier-mentions` compte **946 cas** à la construction
>     (35 par paires, 900 du produit des axes, 11 nommés), **947** à
>     `f6414fe` (33, 900, 14 : trois cas nommés de plus pour DROIT-6 et
>     DROIT-3, et un niveau « vide » de plus sur l'axe de l'acompte) — le
>     §5.4 disait « quelques centaines » : le taux de la ligne et la TVA du
>     neuf sont entrés dans le produit des axes ; moins d'une seconde ;
>   - **la composition est en version 3**, pas 2 (§3.17) : les empreintes
>     de la version 2 sont parties avec `252dbcb`, puis la relecture a
>     changé quatre documents (cas-remise 94, 97, 98, 99), et DROIT-6 et
>     DROIT-3 trois de plus, sous la même version 3, jamais envoyée avant
>     `f6414fe`. L'instantané et le gabarit sont en version 2 ;
>   - **six empreintes, pas quatre** (§6.1, question 7 du §9) : E1, E5,
>     E60, Eu, En et le tampon ;
>   - **quatre avis sous « À vérifier », pas trois** (n° 11 du §1.1, §6.4) :
>     celui du bâtiment neuf s'ajoute ;
>   - dans « Ce que montre cet aperçu » (§6.1), les faits sont `{ exemple,
>     decennale, justificatifs, neuf }`, pas `{ exemple, aJoindre,
>     placeNeuf }`, et la phrase des fichiers a quatre formes, selon ce que
>     la page demande ;
>   - « Exemple : 60 lignes » (§7) a ses propres copies des listes de « Mon
>     entreprise », avec un second signe et un sous-traitant labellisé : la
>     démonstration ne les a pas, et elle ne change pas ;
>   - `mots-interdits.mjs` a **15 règles** (`marque_instruction`, pour
>     « (5) ») ; le gabarit, un sixième genre, `zone_signature` (20 mm) ;
>     `verifier-imports`, une règle de plus (rien de `src/` ne charge un
>     fichier hors de `src/`, `assets/`, `package.json` et `app.json`) ;
>     E.1 : quatre pages pour une ligne, sept pour soixante (Chromium) ;
>     C.2 : le seuil passe de 35 à 48 ; B.12 juge par un oracle écrit dans
>     le contrôle, plus en relisant `droitsDuClient` ;
>   - des fichiers que le §1.3 ne nomme pas : `src/screens/DevisScreen.js`
>     (les cinq boutons), `src/components/DechetsDevis.js`,
>     `src/lib/composition-apercu.js`, `scripts/verifier-postes.mjs`,
>     `scripts/verifier-tva.mjs`, puis, avec la relecture,
>     `src/components/CarteLigne.js` et `src/components/ConditionsDevis.js`.
> - **Ce que la relecture et sa suite ont changé (30/11)** :
>   - **DROIT-1** (avec DROIT-2 et ECRAN-1, une seule cause) : l'exception
>     des réparations urgentes ne vaut que pour « à titre privé » et « non
>     professionnel » (`REPONSES_EXCEPTION_URGENCE`, `devis.js`, lue aussi
>     par le rang 10). Le `phraseUrgence` du §3.0 (`protege && !neuf &&
>     urgentes`), et l'`avis` et les `septJours` retirés à un devis tout
>     urgent, ne valent plus pour une petite entreprise hors de son activité
>     ni pour une réponse vide : leur page porte l'avis, la demande de
>     commencer et les sept jours. L'entrée 26 de l'annexe B (la 27e
>     aujourd'hui) n'a plus que C et N ;
>   - **DROIT-4** : la phrase du neuf de « Ce que montre cet aperçu » dit que
>     ces chantiers « sortent des règles du code de la consommation sur les
>     contrats signés hors de vos locaux ou à distance (art. L. 221-2) », et
>     non qu'ils sortent du code de la consommation ;
>   - **DROIT-6** (décision du 30/11, « Ne rien imprimer (Recommandé) ») :
>     la dernière ligne du tableau du §3.6 ne vaut plus pour un client
>     « pour son entreprise » dont « Quand le client paie » n'a jamais été
>     touché : rien ne s'imprime de l'échéance ; pour ce client, la pastille
>     dit « Dès le 8e jour », sans « (par défaut) » ;
>   - **DROIT-3** (décision du 30/11, « Oui, ce texte (Recommandé) ») : sur
>     un devis « Oui » au neuf avec un acompte « À la signature », le
>     marqueur du §3.6 devient « [à compléter : quand se paie la somme
>     demandée d’avance — voyez « Conditions »] », même clé ;
>     `MARQUEURS_DROIT` a douze entrées ;
>   - **TECH-1** (et ECRAN-5) : les faits de la page se reconnaissent à ce
>     qu'elle porte (`LIGNE_DECENNALE`, par égalité ; les éléments du bloc
>     d'énergie qui finissent comme un modèle d'Opus), plus en cherchant
>     « à joindre à ce devis » dans tout le texte, où un texte tapé trompait
>     l'écran ;
>   - **ECRAN-2** : sur un devis « Oui » à « Pour la TVA », la carte d'une
>     ligne à 10 % ou 5,5 % montre la phrase du point du rang 3, pas
>     `AIDE_TAUX_REDUIT` (§6.2), qui y promettait une certification que la
>     page n'imprime pas ;
>   - **CTL-1** : des oracles écrits en toutes lettres tiennent le contenu
>     des blocs, l'échéance document par document et l'ordre des déchets
>     (`verifier-apercu`, B.12, sur 278 documents) ; avant, seules les
>     empreintes (B.15, 291 cas) ;
>   - **E7 et C8**, deux trous trouvés par l'épreuve de la suite, et
>     fermés : la prop `tauxReduitNeuf` est lue dans la balise
>     `<CarteLigne>` (posée deux fois, ou par un étalement, elle est
>     refusée) ; deux sortes de déchets rangées à l'envers du catalogue
>     s'impriment dans l'ordre du catalogue.
> - **Le paquet iOS est passé de 92 % du seuil** (§1.3, avant l'étape)
>   **à 99,2 %** : un `.hbc` de 8 115 103 octets ; le pourcentage est DÉDUIT
>   d'une base de 2c-1 que personne n'a remesurée.
> - **Les fichiers qu'il cite** (`lot2c/…`, `…/comprendre-*.md`,
>   `…/critique-*.md`, `…/v2-*.mjs`, `…/textes/`, le dossier de travail qu'il
>   nomme en tête) et les noms des constats (DR…, BA…, EC…, CT… de ses
>   critiques ; DROIT-…, TECH-…, ECRAN-…, CTL-… de la relecture ; E7 et C8
>   de l'épreuve) étaient des documents de travail de la session : ils ne
>   sont pas dans le dépôt. Ses numéros de ligne datent de `31f7554`. Le
>   geste du §11.7 reste à faire.
> - **Vérifié avant la copie** : il ne contient aucune donnée personnelle,
>   ni du propriétaire ni d'un tiers (ni nom, ni SIREN ou SIRET, ni numéro
>   de TVA, ni adresse postale ou électronique, ni numéro de téléphone) ;
>   les brouillons du propriétaire n'y sont décrits que par leur forme ; ses
>   nombres longs sont des identifiants publics d'articles de Légifrance
>   (LEGIARTI…, JORFTEXT…). Aucun caractère invisible ; treize barres
>   obliques inverses — onze dans des bouts de code, deux qui échappent un
>   « | » dans un tableau —, aucune suivie de « u » et de quatre chiffres
>   hexadécimaux ; copié octet pour octet, sans passer par un outil
>   d'édition.

---

# Cahier de l'étape 2c-2 — les blocs de droit du document (v2)

Écrit le 29/11/2026 au soir, à partir du v1 (`…/cahier-2c-2-v1.md`) et des
quatre critiques adverses du v1, lues en entier, chaque constat vérifié de
nouveau ici avant d'être retenu ou écarté. Tout est dans
`/tmp/claude-0/-home-user-opus-project/a2127d61-1962-51f3-a8e4-0f0b428a2023/scratchpad/lot2c/`
(noté `lot2c/` ; `…/` = `lot2c/2c-2/`).

| document | ce qu'il établit |
|---|---|
| `…/comprendre-code.md`, `…/comprendre-droit.md`, `…/comprendre-documents.md`, `…/comprendre-base.md` | les quatre relevés du 29/11 (le code à HEAD, le droit en vigueur, les décisions, la forme de la vraie base) |
| `…/cahier-2c-2-v1.md` | le v1 |
| `…/critique-droit.md` (24 constats), `…/critique-base.md` (16), `…/critique-ecran.md` (20), `…/critique-controles.md` (19) | les quatre critiques du v1, avec leurs mesures (`…/critique-*/`) |
| `…/v2-det.mjs`, `…/v2-mesures.mjs`, `…/v2-longueurs.mjs` | **les mesures de ce v2** : le détecteur « à la signature » rejoué, la couverture d'Inter et la longueur exacte des phrases nouvelles |

**Statut : v2, après la critique. Rien n'est construit.** Le dépôt n'a pas été
touché (`/home/user/opus-project`, HEAD **`31f7554`** — et non `55bdbcc` comme
le disait le v1 : `git diff --stat 55bdbcc 31f7554 -- src supabase scripts`
ne rend que 8 lignes de commentaire dans `scripts/verifier-echelles.mjs`,
MESURÉ, donc rien de ce que ce cahier cite n'a bougé). Aucune écriture dans
la vraie base ; des lectures de FORME seulement, par le connecteur de lecture (annexe
C). Après la construction : UNE relecture (« Accélérer », 08/11). Chaque
affirmation porte sa nature : **MESURÉ** (une commande, son résultat), **LU**
(code, texte ou document, avec sa place), **DÉDUIT**, **NON VÉRIFIÉ**.

Les constats des critiques sont numérotés ici **DR1-DR24** (droit), **BA1-BA16**
(base), **EC1-EC20** (écran), **CT1-CT19** (contrôles), dans l'ordre où la
critique les a donnés ; le §12 dit, pour chacun, ce qu'il en est fait.

---

## 0. En bref

**2c-2 écrit sur la page de l'aperçu ce que le devis doit encore DIRE avant
la première remise** — la remise (2c-3) figera le texte et sa version, et un
exemplaire non conforme se paie cher (L. 242-5 : deux ans et 150 000 € ;
L. 242-6 : 150 000 € pour l'absence du formulaire ou un formulaire non
conforme, LU). Elle remplit les neuf places « [prochaine version d’Opus : …] »
de 2c-1. **Rien n'est numéroté, remis, envoyé ni signé** ; tout reste en ESSAI
(`STATUT = 'essai'`, « Document d’essai — sans valeur » sur chaque page) ; les
trois modèles et le logo viennent JUSTE APRÈS (décision du 29/11). **Un seul
contenu, trois habillages** : tout ce que 2c-2 ajoute vit dans le DOCUMENT ;
le gabarit ne décide que de la mise en page, et des **invariants de page**
écrits ici (§3.0) disent ce qu'aucun modèle ne pourra changer.

La chaîne de 2c-1 ne change pas de forme ; elle apprend des faits et des
phrases :

```
le GESTE « Aperçu du devis (page A4) »
  ├─ lectures : unDevis · monEmetteur (+ lieux, signes de qualité, sous-traitants, texte de la déclaration de TVA) · monEntreprise · ficheDuCarnet · motifsRefusRemise
  ├─ instantane-devis.js   VERSION 1 → 2   14 colonnes du devis, 3 listes FILTRÉES par le devis, 1 colonne de preuves_tva : 146 chemins
  ├─ document-devis.js     VERSION 1 → 2   les blocs de droit, par les RÈGLES QUI EXISTENT (devis.js, emetteur.js), découpés en enveloppes
  │     └─ mentions-devis.js (NOUVEAU, n'importe rien) : les seuls textes IMPRIMÉS
  ├─ devis-html.js         VERSION 1 → 2   des genres et des classes de plus, aucun texte ; les signatures collées à ce qui les précède
  └─ (fabrication, tampon, afficheur : inchangés)
  hors de src/ : scripts/donnees/ — les sources, la liste des mentions, la grille « qui », les mots interdits
```

**Les quatorze points qui comptent** (le détail aux §2.2, §3 et §12) :

1. **Les neuf places disparaissent, une seule reste** : celle d'un devis « Oui »
   au bâtiment neuf (§3.14, Q2). Les phrases de l'écran « Ce que montre cet
   aperçu » sont réécrites **une par fait et par état**, pour rester vraies
   (§6.1).
2. **La page gagne ses blocs de droit**, chacun seulement là où il s'applique,
   dans un ORDRE FIXE pour les trois modèles : paiement (sept jours), retenue,
   attestation décennale, déchets, label RGE et sous-traitants, rétractation
   (avec la réparation urgente), pièces remplacées, certification du taux
   réduit, demande de commencer, **signatures (jamais seules sur leur page)**,
   et le **formulaire de rétractation, au début d'une page à lui** (§3).
3. **Trois textes officiels reproduits mot pour mot** (le formulaire, l'avis
   type, les pièces remplacées) et **les deux modèles de certification** de
   l'administration. **Seuls les guillemets et l'apostrophe** passent à la
   typographie d'Opus ; **aucune espace n'est touchée** — la page de 2c-1 et
   les sources mettent une espace ordinaire avant « : » (MESURÉ, §5.1) : le v1
   en faisait des insécables, et la page aurait mêlé deux typographies (CT9).
4. **L'avis de rétractation imprime UN seul départ du délai, celui d'un
   service (« de la conclusion du contrat »), dit provisoire** — et la question
   « une fourniture et pose est-elle une vente ? » devient la **question n° 2 du
   juriste, avant 2c-3**. Le v1 disait au propriétaire « ce n'est plus une
   question » alors que son propre §3.1 la disait NON VÉRIFIÉE (DR1, retenu).
5. **Le paiement : « Aucun paiement ni aucune contrepartie … ne sera reçu avant
   l’expiration d’un délai de sept jours à compter de la conclusion du
   contrat »**, sur chaque devis à un client protégé — **sans citer la loi** :
   pour une association, une copropriété, une réponse vide ou un parcours par
   e-mail, c'est une règle d'Opus, pas « conformément à l'article L. 221-10 »
   (DR2, retenu ; Q1).
6. **La phrase de l'urgence dit la RÈGLE, elle ne fait plus constater les faits
   au client** (« que vous avez expressément sollicités », « à votre domicile »
   faisaient peser sur lui la preuve, R. 212-1 12°) ; **un devis tout urgent
   porte quand même le formulaire** (L. 221-9 al. 4 le veut sans condition,
   L. 242-6 punit son absence) (DR3, DR4).
7. **« Jointe à ce devis » ne s'imprime pas avant que le fichier parte vraiment
   avec lui** : en 2c-2 et 2c-3, la page dit « à joindre » ; 2c-4, qui joint les
   fichiers, n'écrira « jointe » ou « annexé » que pour un fichier qui existe et
   part (DR8). **Aucun vrai devis ne se remet entre 2c-3 et 2c-4.**
8. **Le bloc RGE dit, pour CHAQUE travail coché et CHAQUE sous-traitant,
   « détient » ou « ne détient pas »**, regroupé par signe pour rester court ;
   un label expiré dit « ne détient pas » (DR6, EC7).
9. **Ce que le téléphone n'a pas lu ne s'imprime pas** ; les listes de
   l'instantané ne gardent **que les lignes que le devis CHOISIT** (les lieux
   choisis, les sous-traitants choisis, les signes qui couvrent un travail
   coché), jamais tout « Mon entreprise » (BA7).
10. **La liste « Pour le remettre » gagne UN point, et un seul** : le rang 15,
    bâtiment neuf (Q2), écrit en COUPLE avec le rang 10 (qui se tait sur le
    neuf parce que le rang 15 sort). **Le motif de l'entreprise « modalités à
    la signature » est ABANDONNÉ** : le détecteur se trompe sur des phrases
    justes et niées — « Aucun paiement à la signature », « Rien n’est dû à la
    commande » (MESURÉ ce soir : `true` pour les quatre phrases de la
    critique) ; bloquant, il aurait arrêté TOUS les devis à un particulier.
    L'avis de l'écran reste seul (BA1).
11. **Dix points passent de « pas encore » à « dans la page »** (plus la clé
    nouvelle) ; `devis_taux_reduit_neuf` y passe AVEC le fait qui le décide
    (`chantier_neuf_tva` entre dans l'instantané), et sur un tel devis la
    certification du taux réduit ne s'imprime pas (BA2). La profession
    réglementée garde une place « pas encore » (DR18).
12. **La migration est petite** : une fonction remplacée (même signature),
    rien d'autre ; aucune si la réponse à Q2 est C (§4.6).
13. **Les contrôles** : `verifier-mentions` (le 60e) compare chaque texte
    imprimé à sa source, dont le **SHA-256 est écrit EN DUR** dans le contrôle ;
    **B.15 est resserré** (le v1 l'aurait rendu aveugle en montant les trois
    versions ensemble, CT1) et la construction se fait **en deux temps** ;
    les deux vérifications de `verifier-devis` qui disent aujourd'hui l'inverse
    du rang 15 changent en le disant (CT2) ; une seule liste de mots interdits,
    une seule grille « qui », hors de `src/` (§5, §8).
14. **Le mot « artisan » n'apparaît dans aucun texte nouveau** (MESURÉ sur
    l'annexe A) ; ni « signé électroniquement », ni clause de juridiction, ni
    « TVA 0 % » (§3.15).

**Ce que le devis à un particulier va coûter en pages** (MESURÉ par la
critique « écran » sous Chromium, à l'échelle d'iOS, et relu ici dans ses
PDF) : **une ligne : environ quatre pages** (dont le formulaire seul), cinq
postes : cinq pages, soixante lignes : sept pages ; un client « pour son
entreprise » reste à deux. Le modèle « Compact » ne pourra réduire que le
DÉTAIL des travaux, jamais les blocs de droit (EC5).

**Six questions au propriétaire** (§11), chacune avec sa recommandation — si
une réponse tarde, on construit selon elle : Q1 quand le client paie, Q2 le
bâtiment neuf, Q3 la phrase des aides quand le label manque, Q4 les pièces
remplacées, Q5 le coût des déchets, Q6 ce que signe le client. **Et un geste**,
avant un VRAI devis (pas avant la construction) : copier-coller depuis
Légifrance et le BOFiP les cinq textes officiels (§11.7).

**Ce qui ne se voit que sur l'iPhone** (§9) : que WebKit pose bien le
formulaire au début de sa page et ne laisse jamais les signatures seules,
qu'aucun bloc à signer n'est coupé, le nombre de pages, la lisibilité en
niveaux de gris, les nouvelles empreintes. **Un PDF de Chromium prouve la
chaîne, pas le document.**

---

## 1. Ce que fait 2c-2, et ce qu'elle ne fait pas

### 1.1 Ce qu'elle fait

| # | quoi | où |
|---|---|---|
| 1 | **les textes IMPRIMÉS, et rien d'autre** : `REPRODUITS` (les officiels, déjà normalisés), `OPUS` (les rédactions d'Opus), `MARQUEURS_DROIT`, `TYPES_INSTALLATION_IMPRIMES`, `MENTION_FRANCHISE`, `commeImprime`, `PAIRES` | `src/data/mentions-devis.js` (nouveau, **n'importe rien**) |
| 2 | **ce qui ne s'imprime pas reste hors du paquet** : les sources (avec leur texte), `MENTIONS_OBLIGATOIRES` (avec leurs citations), la grille « qui », la liste des mots interdits (EC17, CT3, CT6, CT7) | `scripts/donnees/mentions-sources.json`, `scripts/donnees/mentions-obligatoires.mjs`, `scripts/donnees/grille-2c-2.json`, `scripts/donnees/mots-interdits.mjs` (nouveaux) ; le script qui tire les sources de LEGI : `scripts/extraire-mentions-sources.mjs` (nouveau, joué à la main, pas en CI, CT12) |
| 3 | **l'instantané apprend** 14 colonnes du devis (dont `chantier_neuf_tva`), trois listes **filtrées par le devis** et `preuves_tva.declaration_texte` : 146 chemins | `src/lib/instantane-devis.js` ; `supabase/champs-instantane.json` |
| 4 | **les lectures** passent les trois listes à l'aperçu, et lisent `declaration_texte` | `src/screens/SaisieDevisScreen.js` (`lireLApercu`) ; `src/lib/api.js` (`monEmetteurSupabase`) ; `src/data/apercu-exemples.js` |
| 5 | **la composition** pose les blocs de droit par les règles qui existent, sans les réécrire, et les découpe en ENVELOPPES (§3.0) | `src/lib/document-devis.js` |
| 6 | **des règles pures, écrites une fois** : `droitsDuClient` (quels blocs pour quel client), `lieuxDuDevis`, `sousTraitantsDuDevis`, `signesDuDevis` (ce qu'un devis CHOISIT), `rang10Sort` (le couple rang 10 / rang 15), `listesNecessaires` (quelles listes le devis doit avoir lues) | `src/lib/devis.js` |
| 7 | **le gabarit** rend les blocs dans un ordre fixe, avec des genres et des classes d'une liste fermée, colle les signatures à ce qui les précède, met le formulaire au début d'une page ; il n'écrit toujours AUCUN texte | `src/lib/devis-html.js` |
| 8 | **les places des points** : dix clés passent « dans la page », une clé nouvelle ; `pas_encore` ne garde que la profession réglementée ; une place `hors_page` pour ce qui ne s'imprime jamais | `src/lib/devis.js` (`PLACES_DES_MOTIFS`, `compterLesPlaces`) ; `src/lib/etapes-apercu.js` |
| 9 | **le rang 15** de « Pour le remettre », son miroir, sa parité, ses essais (selon Q2) | `supabase/schema.sql` (49.9) ; `src/lib/devis.js` ; `scripts/generer-cas-remise.mjs`, `supabase/cas-remise.json` ; `supabase/essais-section-49-remise.sql` et son oracle |
| 10 | **les aides de l'écran qui promettent l'impression** passent au présent et disent ce que dit la page | `src/lib/devis.js`, `src/lib/emetteur.js` (§6.2) |
| 11 | **trois avis de plus sous « À vérifier »** : le photovoltaïque à 5,5 % (D26), le devis MIXTE (« faites deux devis »), la réparation urgente hors du domicile d'un consommateur | `src/lib/devis.js` (`avisDuDevis`) |
| 12 | **le drapeau de relecture** des mentions, à trois constantes, son empreinte sur les OCTETS, sa règle pure | `src/data/legal.js` ; `scripts/verifier-legal.mjs` |
| 13 | **un contrôle nouveau, et les contrôles qui changent** (§8) | `scripts/verifier-mentions.mjs` (le 60e) ; `verifier-apercu`, `verifier-devis`, `verifier-emetteur`, `verifier-etats`, `verifier-legal`, `verifier-imports`, `verifier-atelier` ; les mesures au navigateur `mesure-apercu`, `mesure-devis` |
| 14 | **la migration** (une fonction) | construite depuis `schema.sql`, hors du dépôt ; appliquée par le connecteur, avec l'accord du propriétaire |
| 15 | **cinq exemples d'Opus Dev**, FABRIQUÉS dans `apercu-exemples.js` (jamais en changeant la démonstration) | `src/data/apercu-exemples.js` ; `src/lib/etapes-apercu.js` (leurs noms) |

### 1.2 Ce qu'elle ne fait pas

- **Ni numéro, ni remise, ni figeage, ni archive** : 2c-3a et 2c-3b. La date du
  devis reste « le jour où ce devis sera remis » (2c-1).
- **Ni les trois modèles, ni le logo** : l'étape qui suit (décision du 29/11).
  2c-2 écrit seulement les invariants qu'ils devront tenir (§3.0, EC10).
- **Ni l'envoi, ni la jonction des fichiers** (attestation, certificats,
  justificatifs, et le formulaire en fichier à part) : 2c-4. **La page dit
  « à joindre », jamais « joint »** (DR8).
- **Ni la signature dans Opus** : un lot APRÈS 2c (09/11). 2c-2 imprime des
  PLACES pour signer, rien de plus.
- **Aucun vrai devis** : tout reste en essai. Et rien ne change à cela entre
  2c-3 et 2c-4 (DR8) : `STATUT` ne quitte `'essai'` qu'après 2c-4, le juriste
  et le drapeau de relecture (§5.5).
- **Aucun motif « modalités à la signature »** (BA1) et **aucun motif « délai
  ou lieu sans lettre ni chiffre »** : leurs détecteurs ne savent pas lire, et
  le second diverge entre la vraie base (ICU) et les essais (libc), MESURÉ.
- **Pas de motif pour J-D3** (le 10 % face à un donneur d'ordre) : au juriste.
- **Pas la phrase des CGU sur les déclarations de l'artisan**, ni la
  ré-acceptation des CGU : **reportées EXPLICITEMENT à 2c-3**, la première
  étape où un texte part chez quelqu'un (DR15). `legal.js` ne change, en 2c-2,
  que le drapeau de relecture.
- **Pas de page blanche avant le formulaire** pour l'impression recto verso :
  elle demande deux mises en page (§3.4, EC9) ; décidée en 2c-3 sur mesure, et
  2c-4 enverra AUSSI le formulaire en fichier à part.
- **Aucune clause de droit applicable ni de juridiction** (`emetteur` n'en a
  aucune colonne, MESURÉ par l'agent « documents ») ; un contrôle le tient.
- **Le TTC d'une option qui ne tombe pas juste au centime** : avant 2c-3.

### 1.3 Les fichiers

Nouveaux : `src/data/mentions-devis.js`, `scripts/donnees/mentions-sources.json`,
`scripts/donnees/mentions-obligatoires.mjs`, `scripts/donnees/grille-2c-2.json`,
`scripts/donnees/mots-interdits.mjs`, `scripts/extraire-mentions-sources.mjs`,
`scripts/verifier-mentions.mjs`. Changés : `src/lib/instantane-devis.js`,
`supabase/champs-instantane.json`, `src/lib/document-devis.js`,
`src/lib/devis-html.js`, `src/lib/devis.js`, `src/lib/emetteur.js`,
`src/lib/api.js`, `src/lib/etapes-apercu.js`, `src/screens/SaisieDevisScreen.js`,
`src/components/ApercuDevis.js`, `src/data/apercu-exemples.js`,
`src/data/legal.js`, `supabase/schema.sql`, `supabase/cas-remise.json`,
`supabase/essais-section-49-remise.sql` et son oracle,
`scripts/generer-cas-remise.mjs`, `scripts/donnees/apercu-empreintes.json`,
`src/data/pdf-temoin.js` et les PDF de données, les contrôles du §8.
**Pas changés** (contrairement au v1) : `src/data/devis-demo.js` (EC3),
`supabase/essais-section-46.sql` et `emetteur_incomplet()` (BA1).

`emetteur.js` et `devis.js` ne s'importent pas l'un l'autre (`devis.js:266-269`,
LU) ; `mentions-devis.js` peut être importé par les deux, et par
`document-devis.js` (A.6 l'ajoute à la liste fermée de ses imports).

**Le poids du paquet** : seuls les textes imprimés entrent dans `src/` ; le
paquet iOS est déjà à 92 % du seuil dont le propriétaire voulait reparler
(`docs/A-FAIRE.md` 2.8, LU) — la construction le mesure (`lire-exports`) et le
dit (EC17).

### 1.4 L'ordre de construction, et les commits

1. **Les données hors de `src/`** : `mentions-sources.json` (tiré par
   `extraire-mentions-sources.mjs`), `mentions-obligatoires.mjs` (depuis le
   dossier juridique, jamais depuis la page — PLAN §3.10 (a)), la grille, les
   mots interdits.
2. **Les textes imprimés** (`mentions-devis.js`).
3. **Les règles** (`droitsDuClient`, `lieuxDuDevis`, `sousTraitantsDuDevis`,
   `signesDuDevis`, `rang10Sort`, `listesNecessaires`) ; la parité prouve que
   les rangs 13 et 14 n'ont pas bougé.
4. **La base** (49.9), le miroir, `cas-remise.json` régénéré, l'essai et son
   oracle (`npm run essais-sql -- --figer essais-section-49-remise
   parite-cas-remise`, diff relu).
5. **TEMPS 1 des versions** : l'instantané et les lectures, `VERSION_INSTANTANE`
   = 2, **la composition et le gabarit encore à 1** — B.15, resserré, doit
   montrer qu'AUCUN document n'a changé : la preuve que les champs nouveaux sont
   inertes tant que la composition ne les lit pas (CT1, §3.17).
6. **TEMPS 2** : la composition et le gabarit, `VERSION_COMPOSITION` et
   `VERSION_GABARIT` = 2, puis `--figer` des empreintes, diff relu.
7. **L'écran** (les aides, les phrases de l'aperçu, les trois avis).
8. **Les exemples, les PDF de données, le témoin**, le poids du paquet.
9. **Les contrôles**, puis le banc des sabotages (§8.2).
10. **Un commit de code** (« NE PAS FAIRE `git pull` AVANT LA MIGRATION 2c-2 »
    si Q2 est A ou B), la relecture unique, ses corrections, **la migration**
    (Opus fermé, accord du propriétaire), l'essai sur la vraie base (§4.6),
    puis le `git pull` du propriétaire et l'essai sur l'iPhone ; enfin la
    documentation (CLAUDE.md, A-FAIRE, PLAN).

**Pourquoi la base d'abord, puis `git pull`** (DÉDUIT, précédent de 2b-4) :
seule une FONCTION change ; une application nouvelle face à l'ancienne base
poserait dans la page le marqueur du bâtiment neuf sans que la liste le compte ;
une application ancienne face à la base nouvelle montre une clé inconnue « pas
encore », sans bouton (le précédent B2 de 2b-4) : rien ne se perd.

---

## 2. Les décisions

### 2.1 Celles du propriétaire (elles font foi) — datées, mot pour mot

Citations LU dans le document nommé (relevé de l'agent « documents », §3).

| date | sa réponse, mot pour mot | ce qu'elle décide pour 2c-2 | source |
|---|---|---|---|
| 17/10 | « mes devis ne sont pas aux normes, c'est juste pour la mise en forme » | la conformité vient du plan, pas de ses anciens devis | `docs/DEVIS-DU-PROPRIETAIRE.md` l.5-6 |
| 17/10 | « On pourrait proposer au client trois sortes de mise en page et il choisit, insérer son logo, etc. » | un seul contenu, trois habillages ; aucun habillage ne retire une mention | DDP §3 ; PLAN 10.6 |
| 17/10 | les gros chantiers : « Retenue de garantie » | la retenue est IMPRIMÉE : son taux, et quand la somme est rendue | PLAN 10.12 l.3396 |
| 17/10 | « On rencontre le client sur place, on fait un relevé de ce que veut le client. Plus tard on lui fait le devis, très souvent envoyé par e-mail. Très souvent le client qui accepte le retourne signé par e-mail. Des fois ça arrive de le faire en papier et le faire signer sur place, mais c'est très rare. » | le devis est souvent CONCLU le jour où l'artisan reçoit le devis signé, pas le jour où le client signe (C. civ. 1121) — c'est l'argument de Q1 | PLAN 10.12 l.3403-3440 |
| 03/11 | la nature de la somme demandée d'avance : « à chaque devis, sans défaut » | le bloc dit la nature CHOISIE, jamais une par défaut | CLAUDE.md, lot 2a |
| 05/11 | TVA à 10 % et 5,5 % : « Tout permettre » — « le devis imprimera une certification simple que le client signe, dès la remise (2c) » | la certification, avec la place de signer (§3.7) | `docs/CAHIER-LOT-2B-1.md` l.98 ; PLAN 10.18 |
| 08/11 | « Accélérer » | une seule relecture après la construction | PLAN 10.18 |
| 09/11 | SCI, syndic, association : « comme un particulier », par prudence | leurs devis portent les blocs dus à un particulier, comptés « par prudence » | PLAN 10.19 |
| 09/11 | le moment de la signature : pas de question — « le cas le plus protecteur (hors établissement : rétractation, formulaire, aucun paiement avant le 8e jour) vaut pour tous les devis » | les blocs du hors établissement sur tout devis à un client protégé | PLAN 10.19 l.3932 |
| 09/11 | la signature par le client dans Opus : « après 2c, en lot à part » | 2c-2 imprime des PLACES de signature, rien de plus | PLAN 10.19 l.3934 |
| 09/11 (soir) | figer le n° de TVA, sa source, sa date et le texte coché sur chaque devis remis | `declaration_texte` entre dans l'instantané (non imprimé, pour 2c-3) | PLAN 10.20 l.3963 |
| 12/11 | l'urgence : « oui, ces mots » ; « à la signature » : « oui » ; la décennale : « une question par devis » | `urgence` par ligne, `acompte_a_la_signature`, `engage_decennale` | PLAN 10.21 |
| 13/11 | R1 « interdire « à la signature » » (bâtiment neuf) | aucune échéance imprimée sur un devis « Oui » au neuf avant le juriste | PLAN 10.21 l.4024, 4050-4052 |
| 17/11, 21/11 | Q4 « Lieux rangés + carte » ; P2 « Toujours un montant, HT » ; P4 « Liste élargie, 14 sortes » ; P5 « La liste suffit » ; P6 « Une pastille « Aucun dépôt » » ; DROIT-R2 « Le signaler » | les faits FERMÉS du bloc des déchets | PLAN 10.23 |
| 23-24/11 | Q5 « Deux questions par devis » ; P3 « Rangés une fois » ; P11 « Sur chaque devis » ; P12 « Les 17, plus ces 2 » ; P13 « Oui, dans Opus » | les faits du bloc RGE ; une déclaration « je ne détiens pas » nomme ses travaux | PLAN 10.24 |
| 25/11 | P6 « Oui, que des essais » ; P3 « Plusieurs fichiers, un seul envoi » | `STATUT = 'essai'` ; l'attestation et les justificatifs partent comme fichiers À CÔTÉ du devis (2c-4) | PLAN 10.25 |
| 26/11 (soir) | le mot « artisan » : « Jamais pour l'instant (Recommandé) » ; le logo : « Plus tard (Recommandé) » ; le numéro : « DEV-2026-0001 (Recommandé) » | aucun texte nouveau n'écrit « artisan » ; l'aperçu montre « DEV-2026-···· » | PLAN 10.28 |
| 29/11 | « ok juste après 2c-2 on peut commencer les etapes une par une a la suite comme indiquer » | 2c-2, puis modèles et logo, puis 2c-3a, 2c-3b, 2c-4, 2c-5 | PLAN 10.28 |

**Aucune des sept questions « Avant 2c-2 » du découpage (P-2c-2-a à g) n'a de
réponse** (MESURÉ par l'agent « documents »). Le §11 en garde quatre,
corrigées (a et c → Q1 ; e → Q2 ; f → Q3 ; g → Q4), en écarte deux avec leur
raison (b : au juriste, DR1 ; d : décidée par la mesure, BA1) et en ajoute
deux que la critique a trouvées ouvertes (Q5, le coût des déchets, A-FAIRE
« Pour 2c » J29 ; Q6, ce que signe le client, EC19).

**Une correction au tableau du v1** (EC19, LU `docs/DEVIS-DU-PROPRIETAIRE.md`
l.190-194) : le bloc « bon pour accord » daté et signé n'est PAS son habitude —
c'est l'une des mentions qui MANQUAIENT à ses anciens devis. Le v1 voulait le
lui présenter comme son usage ; c'est désormais une question (Q6).

### 2.2 Les choix techniques que ce cahier tranche

« (changé) » : différent du v1 ; « (nouveau) » : absent du v1. Le constat qui
l'a fait changer est entre crochets.

| # | le choix | pourquoi |
|---|---|---|
| D1 | **Un seul contenu.** Chaque bloc est une CLÉ du document, faite d'ENVELOPPES ; le gabarit le rend dans un ordre fixe, avec des genres et des classes d'une liste fermée ; aucune condition sur le régime, la réponse ou les lignes dans le gabarit ; aucune classe qui « retire » une mention. **Et une liste `INVARIANTS_DE_PAGE`** (§3.0) que chaque modèle devra tenir (changé) [EC10] | les modèles changeront le CSS et l'arrangement : l'arrangement peut défaire une propriété de PAGE sans changer une chaîne ; seule une liste de nombres, mesurée modèle par modèle, l'empêche |
| D2 | **`decompteAVenir` et `aVenir` disparaissent** ; une seule place reste, `chantierNeuf` (selon Q2) | la phrase de l'écran doit rester vraie ; on ne sait pas encore quoi y écrire (J-D8) |
| D3 | **Les blocs longs ont leur propre place, après les informations** — plus aucun bloc dans le groupe insécable des totaux | `grouper` (`devis-html.js:245-262`, LU) range tout ce qui suit la dernière ligne avec les totaux |
| D4 | **Quels blocs un client reçoit, écrit UNE fois** : `droitsDuClient` (§3.0) ; la grille qui la JUGE vit hors de `src/` (`scripts/donnees/grille-2c-2.json`), lue par B.12 ET par `verifier-mentions` (changé) [CT7] | une règle écrite quatre fois finit par se contredire ; deux écritures, dont une qui juge, se comparent |
| D5 | **L'avis imprime le seul passage (1) a), « de la conclusion du contrat » — dit provisoire —, et le passage (6)** ; « une fourniture et pose est-elle une vente ? » est la **question n° 2 du juriste, avant 2c-3** ; si la réponse est oui, le passage (1) b), (4), (5) a à c, le 8° et les exceptions 3° et 6° de L. 221-28 entrent ENSEMBLE, avec une question par devis (« ce devis comprend-il la fourniture de matériaux ou d'équipements que vous posez ? ») (changé) [DR1] | l'instruction (1) dit « l'un des passages » (LU) ; la phrase hybride du v1 était une rédaction d'Opus présentée comme officielle, et laissait au CLIENT le soin de qualifier son contrat ; pour une vente, elle manquait de (4), (5) et du 8°, et la demande de commencer ne protégeait plus l'artisan (L. 221-25 ne vise que les services, LU). Matériaux meubles « jusqu'à ce qu'ils soient employés par l'ouvrier » (C. civ. 532, LU), contrat d'entreprise qui fournit la matière (C. civ. 1787, LU) : la question est ouverte, pas tranchée |
| D6 | **Devis MIXTE** : la phrase de l'urgence, puis « Les informations ci-dessous valent pour les travaux qui ne sont pas marqués « réparation urgente ». », puis l'avis — **et un avis à l'écran : « Faites deux devis »** ; la question au juriste (J5 de 2b-3). **Devis TOUT urgent** : la phrase de l'urgence ET le formulaire ; ni avis, ni demande de commencer, ni sept jours (changé) [DR4, DR5] | L. 221-9 al. 4 veut le formulaire sans condition, L. 242-6 punit son absence (LU) ; son en-tête dit « uniquement si vous souhaitez vous rétracter », il ne promet aucun droit ; sur un devis mixte, l'avis officiel dit « vous rétracter du présent contrat » et le doute profite au client (L. 211-1 al. 2, LU) : deux devis évitent le doute |
| D7 | **Les textes reproduits : SEULS l'apostrophe et les guillemets changent** (`'` → `’` ; `" x "` → `« x »` en GARDANT les espaces de la source ; `“…”` → `« … »`) ; **aucune espace n'est touchée** ; jamais une lettre ; la normalisation PRÉCÈDE les paires de substitution, écrites sous leur forme normalisée (changé) [CT9] | la page de 2c-1 met une espace ordinaire avant « : ; ? ! » (142 sur 142) et dans « » (37 sur 37), et les trois annexes de LEGI aussi (MESURÉ ce soir) : changer les espaces des seuls textes reproduits aurait mêlé deux typographies |
| D8 | **Le formulaire commence une page** : `break-before: page` pour UNE classe (`.page-a-part`) ; 2c-3 refusera une remise dont le PDF ne le montre pas en tête d'une page (mesurable) ; 2c-4 l'enverra AUSSI en fichier à part ; la page blanche du recto verso n'est pas faite (changé) [DR10, EC9] | L. 221-9 al. 4, L. 242-6 ; l'intégrité du contrat (Cass. 1re civ. 20/12/2023, n° 21-16.491, connue par des commentaires, NON VÉRIFIÉE) ; la parité des pages n'est connue qu'APRÈS la mise en page de WebKit : la page blanche demanderait deux passes (le temps double) ; la parade `pdf-lib` du v1 heurtait le tampon (une liste fermée de textes en Helvetica WinAnsi, et « il ne fabrique jamais de page », T5) et E.1 (« aucune ajoutée ») : RETIRÉE |
| D9 | **Les coordonnées dans l'avis et le formulaire** : le nom, l'adresse de l'ÉTABLISSEMENT, le téléphone (l'avis), l'e-mail de CONTACT — jamais `users.email`. Une donnée absente : **un marqueur court et identique, « [à compléter : voir l’en-tête] »**, sans clé (le point est compté une fois, dans l'en-tête) (changé) [EC16] | trois crochets orange pour un seul manque, pendant que l'écran compte un point, trompaient |
| D10 | **Les signatures** : deux colonnes, « Pour l’entreprise » et « Le client », chacune « Date : » et « Signature : », UNE date par signataire ; au-dessus de la signature du client, la phrase de Q6 ; dessous « Fait en ……… exemplaires originaux. » (le nombre écrit à la main) ; **les signatures dans la MÊME enveloppe que le dernier élément qui les précède**, jamais seules ; jamais « signé électroniquement » (changé) [EC1, EC11, DR20, EC19] | L. 221-9 (« daté », « signé par les parties », LU) ; C. civ. 1375 al. 2 : chaque original dit « le nombre des originaux » (LU) — dans le parcours par e-mail il n'y a pas deux originaux papier, un nombre imprimé pourrait être faux ; `break-before/after: avoid` est partiel sous WebKit (D5 de 2c-1), d'où l'enveloppe ; mesuré : sans elle, la page 4 de « Exemple : 5 postes (9 lignes) » ne porte QUE les signatures (`…/critique-ecran/sorties/E5-apres.pdf`, relu ici par `pdftotext`) |
| D11 | **La certification** : les modèles de l'administration (§ 10 pour 10 %, § 20 pour 5,5 %), mot pour mot, chacun précédé de « Pour les travaux au taux de … : » — **et, quand le photovoltaïque est coché, « Pour les travaux au taux de 5,5 %, autres que l’installation de panneaux photovoltaïques : »** ; une zone de date et une de signature ; pour tout client, au réel — **jamais sur un devis « Oui » à la question TVA du chantier** : à sa place, le marqueur `devis_taux_reduit_neuf` sur chaque ligne à 10 % ou 5,5 % (changé) [DR13, BA2, EC2] | le client ne certifie que ce qui est vrai (278-0 bis A IV : il est solidairement tenu, LU) ; « ni … production d'un immeuble neuf » serait faux après un « Oui » de l'artisan ; BOFiP § 85 permet d'autres rédactions « tant que l'intégralité des éléments de fond sont repris » (LU) |
| D12 | **La retenue de garantie** : la phrase imprimée REMPLACE la ligne « Retenue de garantie : x % » de 2c-1 ; **« du montant de chaque acompte » reste, provisoire**, et le conflit avec la somme appelée « Acompte » sur la même page rejoint la question n° 8 du juriste (changé) [DR14] | loi 71-584, art. 1er : « les paiements des acomptes sur la valeur définitive des marchés » (LU) ; seul le juriste dira ce que la retenue ampute ; une rédaction d'Opus avant lui en déciderait à sa place |
| D13 | **Les déchets** : les intitulés du décret ; les types d'installation IMPRIMÉS (« Dépôt de l’entreprise ») ; le libellé d'un déchet sans ses exemples ; le coût dit selon Q5 (recommandation : « compris dans les prix du devis ») ; enveloppes par rubrique et par lieu (changé) [DR9, EC7] | D. 541-45-1 ; arrêté du 24/01/2017, art. 4 I (« somme globale à payer », LU) : un coût annoncé « non ajouté au total » ne dit pas s'il est compris ou en plus |
| D14 | **Le label RGE** : pour chaque travail coché, « détient » (regroupé PAR SIGNE) ou « ne détient pas » ; pour chaque sous-traitant, UNE phrase qui dit pour quels travaux cochés il détient un label et pour lesquels il n'en détient pas (un label expiré : « ne détient pas ») ; les justificatifs « à annexer » ; la phrase des aides selon Q3 (changé) [DR6, DR8, EC7] | L. 224-115 II : « si ces sous-traitants détiennent ou non un label … pour les catégories de travaux concernés » (LU) — le v1 imprimait les catégories du LABEL, jamais comparées aux travaux ; L. 242-51 II : contrat nul (LU) |
| D15 | **L'attestation décennale** : « Attestation d’assurance décennale de l’entreprise : à joindre à ce devis. » quand la règle du rang 11 ne sort rien ; sinon le marqueur de SA clé ; « jointe » seulement en 2c-4, pour un fichier qui existe et part (changé) [DR8] | L. 243-2 al. 2 ; un chemin écrit ne prouve pas un fichier (A-FAIRE, « Pour 2c », LU) |
| D16 | **La mention de franchise** : UNE constante (`MENTION_FRANCHISE`), dans `mentions-devis.js` ; sa place ne change pas ; « TVA 0 % » reste impossible | 293 E II (LU) |
| D17 | **L'instantané** apprend 14 colonnes du devis, trois listes **filtrées par les règles du devis**, rangées dans un ordre écrit une fois, et `declaration_texte` (non imprimé) ; une liste nécessaire **absente (une table que la base ne connaît pas encore)** arrête l'aperçu par une raison NOMMÉE (changé) [BA2, BA7, BA11, EC14] | « jamais imprimer ce que le téléphone n'a pas lu » ; `null` ne vient QUE d'une table absente, toute autre erreur lève (`api.js:2235-2256`, LU) ; 2c-3a figera ces listes : elles ne doivent porter que ce que le devis nomme |
| D18 | **Les places des points** : `page` (38 clés), `hors_page` (4 : se règle dans Opus, ne s'imprime jamais), `pas_encore` (1 : la profession réglementée), `pas_d_apercu` (1) (changé) [DR18, BA10] | R. 111-2 6° demande l'information et la phrase du motif dit « Opus les imprimerait » (`emetteur.js:1328-1335`, LU) : « hors page » serait faux |
| D19 | **Le rang 15 `devis_chantier_neuf`** (prudence), **écrit en COUPLE avec le rang 10** : le rang 10 se tait sur un neuf PARCE QUE le rang 15 sort, par la même condition ; qui retire l'un remet l'autre ; une seule fonction, `rang10Sort`, lue par le miroir ET par la composition ; **sans bouton** (selon Q2) (changé) [BA8, BA14, BA16] | R1 du 13/11 (« interdire « à la signature » » sur le neuf) n'est tenue par le silence du rang 10 que tant que le rang 15 bloque ; un bouton « Revoir « Le chantier » » poussait à répondre « Non » à une question de FAIT |
| D20 | **Aucun motif « modalités à la signature »** : l'avis de « Mon entreprise » et de l'aperçu reste seul ; la page peut porter la formule de l'artisan ET la phrase des sept jours, parce que la seconde est la règle et que le doute profite au client (changé) [BA1, BA13, EC15] | MESURÉ ce soir : le détecteur rend `true` sur « Aucun paiement à la signature : … », « Rien n’est dû à la commande. », « Pas d’acompte à la signature du devis. », « Acompte versé dès l’acceptation … pour un professionnel uniquement. » ; bloquant au niveau de l'ENTREPRISE, il aurait arrêté tous ses devis à un particulier — le projet avait déjà retiré une version bloquante pour ce défaut (`emetteur.js:1890-1896`, LU) |
| D21 | **Pas de motif « délai ou lieu sans lettre ni chiffre »** | la divergence ICU / libc ; rien ne l'impose ici |
| D22 | **Un fichier de textes imprimés, des données hors de `src/`, un contrôle** (§5) (changé) [EC17, CT3] | une mention absente des deux listes est verte ; les sources dans `src/` alourdissaient le paquet et auraient été lues par B.14 comme du texte d'Opus |
| D23 | **Le drapeau de relecture a trois constantes** — qui (un RÔLE d'une liste fermée), quand, et l'empreinte des OCTETS de tout ce que `mentions-devis.js` exporte, de la grille et des paires — et sa règle est une fonction pure (changé) [CT10, DR22] | l'empreinte de `verifier-legal` normalise `\s+` (`verifier-legal.mjs:2305`, LU) : une insécable relue devenue espace passerait |
| D24 | **B.14** : une liste unique de mots interdits (`scripts/donnees/mots-interdits.mjs`), importée par B.14 et `verifier-mentions`, mêmes frontières, exceptions NOMMÉES ; B.14 lit `REPRODUITS` et `OPUS` PAR L'OBJET EXPORTÉ, jamais les sources ni les citations ; le marqueur du rang 10 est récrit pour ne plus contenir « à la signature » ; deux refus nouveaux (« signé électroniquement », clause de juridiction) (changé) [CT3, CT5, CT6, CT19] | mesuré par la critique, rejoué ici (`…/critique-controles/mots-critique.mjs`) : treize sources sur seize rougiraient (« artisanat », « garanti », « registre », « certifié », « remise ») |
| D25 | **Les aides qui promettent l'impression passent au présent** ; B.16 cherche dans chaque page TOUTES les aides — par une liste, par un parcours en profondeur des objets exportés, et par la sortie des fonctions qui composent une aide (changé) [CT15] | mesuré ce soir (`…/critique-controles/aides.mjs`) : la propriété du v1 (chaînes de premier niveau) ne voyait que 9 aides sur 39 dans `devis.js`, 3 sur 20 dans `emetteur.js` |
| D26 | **Un avis « À vérifier »** : une ligne à 5,5 % sur un devis qui coche le photovoltaïque — et le préfixe de la certification exclut les panneaux (D11) | J-D4 ; la certification « aujourd'hui » : le jour où l'arrêté de CIBS L. 216-14 paraîtra, le destinataire attestera aussi pour les panneaux solaires (L. 213-249, LU), pas pour le 5,5 % de rénovation (L. 213-247 n'y est pas nommé, LU) [DR17] |
| D27 | **Les versions montent, en DEUX TEMPS** (§3.17), et B.15 est RESSERRÉ : un document changé exige `VERSION_COMPOSITION` montée quelle que soit celle de l'instantané ; les données des cas anciens ne changent pas (changé) [CT1] | B.15 pardonne tout cas dont les données changent et tout changement de document quand l'instantané a monté (`verifier-apercu.mjs:4395`, `:4403`, LU) : montées ensemble, les trois versions rendaient B.15 aveugle |
| D28 | **L'ordre de livraison** : la base d'abord, puis `git pull` | §1.4 |
| D29 | **Les enveloppes** (nouveau) [EC6, EC7] : un titre ou un intertitre toujours avec le paragraphe qui le suit ; chaque paragraphe une enveloppe ; les intertitres officiels (« Droit de rétractation », « Effets de rétractation ») ont leur GENRE (`intertitre`, Inter gras, jamais Oswald) ; le bloc énergie, une enveloppe par signe et par sous-traitant ; les déchets, une par rubrique et par lieu | mesuré par la critique : un bloc énergie « insécable » aux longueurs maximales fait trois pages (dix-neuf travaux), cinq avec dix sous-traitants ; un bloc insécable plus haut qu'une page, WebKit le coupe où il veut |
| D30 | **L'ordre des blocs de fin** (nouveau) [EC8] : pièces remplacées → certification → demande de commencer → signatures ; la demande DANS l'enveloppe des signatures | la raison donnée par le v1 (« la signature du devis couvre la case ») n'était pas tenue par son propre ordre ; c'est aussi un invariant des trois modèles |
| D31 | **Les zones à écrire sont dimensionnées** (nouveau) [EC11] : `padding-top` en mm (C.3 refuse `height`), une zone de date ≥ 8 mm, une zone de signature ≥ 20 mm ; la case « □ » est un élément `case` à 12 pt ; la suite de points du modèle de certification est un élément `pointilles` (le MÊME texte, des points) élargi par `letter-spacing` à 60 mm au moins | mesuré par la critique : les 28 points du modèle tiennent 25,8 mm à 8,5 pt, la case 2,9 mm ; un nom ne tient pas, une case ne se coche pas |
| D32 | **Un devis TOUT urgent à titre privé « à la signature »** reste permis (inchangé) — et la phrase de l'urgence ne lui fait plus constater les faits (nouveau) [DR3] | R. 212-1 12° (la charge de la preuve, LU), L. 221-7, L. 242-3 (LU) ; un avis à l'écran quand le client n'est pas un consommateur ou que le lieu des travaux n'est pas son adresse (J-D2) |
| D33 | **La phrase des CGU sur les déclarations de l'artisan** (nouveau) [DR15] : reportée à 2c-3, avec la ré-acceptation | 2c-2 n'envoie rien à personne ; 2c-3 est le premier jour où un texte d'Opus part au nom d'une entreprise |
| D34 | **Les exemples sont fabriqués, la démonstration ne change pas** (nouveau) [EC3] | « Terrasse en bois » et « Rénovation salle de bains » sont les décors voulus de 2b-1 à 2b-6, tenus par des contrôles (`verifier-devis.mjs:10303-10310`, `mesure-devis.mjs:5593-5596`, LU par la critique) |
| D35 | **Les phrases de l'écran disent un fait chacune, selon l'état** (nouveau) [EC4] ; le fait « la place du neuf est sur la page » passe par la séance | la phrase du v1 était fausse dans plusieurs états (un exemple, un devis sans fichier, et « avec lui » pour 2c-4), la famille du premier défaut grave de 2c-1 |

### 2.3 À dire au propriétaire, pas à lui demander

- **Sur ses trois brouillons, rien de nouveau ne s'allume dans « Pour le
  remettre »** (MESURÉ ce soir par la forme : aucun « Oui » au bâtiment neuf,
  ni pour ses droits ni pour la TVA). **Mais leur APERÇU change beaucoup** —
  le plus complet (celui modifié le 26/11 : un client à titre privé, une ligne
  urgente, des lignes à 10 %, une retenue, un acompte, des déchets aux quatre
  rubriques) gagnera la phrase des sept jours, la retenue, « Attestation
  d’assurance décennale de l’entreprise : à joindre à ce devis. », les déchets,
  la rétractation avec la phrase de l'urgence et la phrase du devis mixte, les
  pièces remplacées, la certification du 10 %, la demande de commencer, les
  signatures, et le formulaire sur une page à lui (DÉDUIT des règles) — et
  l'écran lui dira de faire deux devis (D6).
- **Ce que cela coûte en pages** : un devis d'une ligne à un particulier fait
  environ **quatre pages**, dont le formulaire seul (MESURÉ par la critique
  sous Chromium). Le modèle « Compact » promis ne réduira que le détail des
  travaux : les textes de droit, aucun modèle ne peut les retirer.
- **Combien de fois son client signe** (DÉDUIT des règles) : le devis ; la
  certification s'il y a une ligne à 10 % ou 5,5 % ; les pièces remplacées
  (avec « Lu et approuvé » de sa main) ; et il COCHE la case de la demande de
  commencer s'il veut que les travaux démarrent avant la fin des quatorze jours.
  Jusqu'à trois signatures et une case.
- **La rétractation imprime pour l'instant le délai d'un SERVICE** (« quatorze
  jours après le jour de la conclusion du contrat »). Si ses devis fournissent
  ET posent des matériaux (des fenêtres, une chaudière), la loi pourrait en faire
  une VENTE, avec d'autres mots : c'est la première chose qu'on demandera au
  juriste, avant tout vrai devis.
- **« À joindre », pas « joint »** : tant qu'Opus n'envoie pas les fichiers avec
  le devis (2c-4), la page dit que l'attestation et les justificatifs sont à
  joindre.
- **Ses modalités de paiement** : s'il écrit un jour « acompte à la commande »,
  l'avis qu'il connaît s'affichera, sans rien bloquer — un point bloquant
  aurait aussi arrêté « Aucun paiement à la signature » (D20). Son texte
  d'aujourd'hui ne déclenche pas l'avis (MESURÉ par l'agent « base », par la
  forme).
- **Garder le devis SIGNÉ** (DR12) : pour ses lignes à 10 % et 5,5 %, c'est le
  devis signé par le client (avec la certification) qu'il doit conserver ; sans
  lui, l'administration applique le taux normal à tout le chantier (BOFiP
  BOI-TVA-LIQ-30-20-90-40, § 110 et 130, LU). Opus archivera le devis REMIS
  (2c-3b), pas le devis renvoyé signé : jusqu'au lot de la signature, c'est à
  lui de garder ce dernier.
- **Les empreintes de « Détails de la fabrication » changeront** : il relira
  les nouvelles sur l'iPhone.
- **Sa décennale finit vers le 01/01/2027** (MESURÉ par la forme, rapport
  « base ») : ce jour-là, le point du rang 11 s'allumera et la page dira le
  marqueur au lieu de « à joindre » (le comportement de 2b-3).
- **Le 01/01/2027, la TVA change de code** (le CIBS) : les références au CGI
  imprimées restent justes jusqu'au 30/06/2028 (ordonnance 2025-1247, art. 46
  II, LU), et la certification « sur le devis » reste la règle tant que
  l'arrêté de L. 216-14 n'est pas paru (non paru au 28/11, MESURÉ par l'agent
  « droit »).
- **La nuance du mot « artisan »** (Q1 du cahier 2c-1) attend toujours sa
  confirmation ; 2c-2 n'y ajoute rien.

---

## 3. Les blocs, un par un

### 3.0 La grille, la règle écrite une fois, l'ordre, la forme, les invariants

**La grille « qui »** (LU dans les textes pour « loi » ; « prudence » = un choix
d'Opus de traiter le client comme protégé, décision du 09/11 ; « Opus » = une
règle d'Opus). Opus range la réponse « à quel titre » en quatre valeurs
(`POUR_QUI`, `devis.js:189`), plus le VIDE ; la composition ne lit que la
réponse VALABLE (`pour_qui_valable`, déjà dans l'instantané).

| bloc | `consommateur` | `non_professionnel` | `professionnel_hors_activite` | `professionnel` | vide |
|---|---|---|---|---|---|
| rétractation (avis), demande de commencer | loi (hors établ.) / prudence | prudence | loi (L. 221-3, hors établ.) / prudence | — | prudence |
| formulaire | loi (hors établ.) / prudence | prudence | loi (L. 221-3) / prudence | — | prudence |
| « pas de droit de rétractation » (urgence) | loi / prudence | prudence | loi / prudence | — | prudence |
| sept jours sans paiement | Opus (la loi hors établ.) | Opus | Opus (la loi hors établ.) | — | Opus |
| pièces remplacées | loi (dépannage, réparation, entretien) / prudence | prudence | prudence | — | prudence |
| certification du taux réduit | loi | loi | loi | loi | loi |
| retenue de garantie | loi | loi | loi | loi | loi |
| déchets | loi | loi | loi | loi | loi |
| label RGE et sous-traitants | loi | prudence | — (L. 221-3 ne l'étend pas) | — | prudence |
| attestation décennale | loi | loi | loi | loi | loi |
| mention de franchise | loi | loi | loi | loi | loi |
| signatures | Opus | Opus | Opus | Opus | Opus |

« hors établ. » : le droit ne s'applique, à la lettre, qu'à un contrat conclu
hors établissement ; Opus ne sait pas comment le devis sera signé et applique le
cas le plus protecteur à tous (décision du 09/11) — d'où « loi / prudence », et
la phrase des sept jours qui ne CITE pas la loi (§3.6, DR2). Cette grille est
écrite UNE fois, en toutes lettres, dans `scripts/donnees/grille-2c-2.json`
(D4) ; la colonne `nature` de `MENTIONS_OBLIGATOIRES` est jugée contre elle
(annexe B, CT4, CT7, DR18).

Deux faits du DEVIS retirent ensuite des blocs (LU) :

- **un devis « Oui » au bâtiment neuf** (`chantier_neuf_conso is true`) : le
  chapitre des contrats hors établissement ne s'applique pas (L. 221-2 12°) —
  ni avis, ni formulaire, ni demande de commencer, ni sept jours, ni phrase de
  l'urgence. À leur place, la place du §3.14 (selon Q2) ;
- **un devis TOUT urgent** (`toutUrgent`, `devis.js:4737-4740`) : ni avis, ni
  demande de commencer, ni sept jours (L. 221-28 8°, L. 221-10 4°) — restent la
  phrase de l'urgence **et le formulaire** (L. 221-9 al. 4, DR4).

**La règle écrite UNE fois** (D4), pure, dans `devis.js`, à côté de
`signaturePermise` :

```
droitsDuClient({ valable, chantierNeuf, chantierNeufTva, regime, lignes, energie }) →
  protege      : valable !== 'professionnel'          (le vide compris)
  neuf         : chantierNeuf === true                 (le vide compte « Non »)
  toutUrgent   : toutUrgent(lignes)
  urgentes     : au moins une ligne poste marquée urgente
  avis         : protege && !neuf && !toutUrgent      → l'avis type et la demande de commencer
  formulaire   : protege && !neuf                     → aussi sur un devis tout urgent (DR4)
  phraseUrgence: protege && !neuf && urgentes
  mixte        : phraseUrgence && !toutUrgent         → la phrase du devis mixte, et l'avis « faites deux devis »
  septJours    : protege && !neuf && !toutUrgent
  pieces       : protege                               (Q4, recommandation A)
  energie      : energieConcerne(valable)              (la règle du rang 14, déjà écrite)
  certification: regime === 'reel' && chantierNeufTva !== true && une ligne poste/option à 10 % ou 5,5 %
  placeNeuf    : neuf                                  (Q2, recommandation A)
```

La composition la lit ; `verifier-apercu` B.12 et `verifier-mentions` la JUGENT
contre la grille de `scripts/donnees/grille-2c-2.json` (une seconde écriture
VOULUE, hors de `src/`, et une seule) ; l'écran pourra la lire (les avis D6 et
D32).

**L'ordre de la page** (le gabarit ; D1, D3, D30) — un INVARIANT des trois
modèles. En gras, ce que 2c-2 ajoute :

| n° | bloc | clé du document | pour un client « professionnel » |
|---|---|---|---|
| 1-7 | bande, en-tête (identité, date, validité, coût du devis), marques, client, chantier, détail des travaux, options | inchangées (sans `decompteAVenir`) | oui |
| 8 | totaux, avec la dernière ligne (insécable) | `totaux` | oui |
| 9 | conditions : modalités de paiement, **le paiement (§3.6)**, modalités d'exécution, frais, **la retenue (§3.8)** | `conditions` | oui (sans les sept jours) |
| 10 | informations : garanties, SAV, réclamations, médiateur, assurances, **l'attestation décennale (§3.11)** | `informations` | oui |
| 11 | **les déchets (§3.9)** | `dechets` | oui |
| 12 | **le label RGE et les sous-traitants (§3.10)** | `energie` | jamais |
| 13 | **la rétractation et la réparation urgente (§3.1, §3.2)** — ou **la place du bâtiment neuf (§3.14)** | `retractation` / `chantierNeuf` | jamais |
| 14 | **les pièces remplacées (§3.5)** | `piecesRemplacees` | jamais |
| 15 | **la certification du taux réduit (§3.7)** | `certification` | oui |
| 16 | **la demande de commencer avant la fin du délai (§3.3)** | `executionAnticipee` | jamais |
| 17 | **les signatures (§3.13)**, collées au dernier élément qui les précède | `signatures` | oui |
| 18 | la source de l'identité (une ligne de 7 pt, déplacée ici depuis le milieu de la page de 2c-1, EC20) | `emetteur.source` | oui |
| 19 | **le formulaire de rétractation, au début d'une page (§3.4)** | `formulaire` | jamais |

Pourquoi cet ordre (DÉDUIT) : le client lit ce qu'il achète et ce qu'il paie
(1-10), ce que deviendront les déchets et qui fera les travaux (11-12), ses
droits (13-14), puis ce qu'il signe (15-17) ; la demande de commencer est
JUSTE au-dessus des signatures, dans la même enveloppe qu'elles, pour que la
signature du devis la couvre (D2 de 2b-4 reste au juriste, J-V13) ; la source
de l'identité, une note, ne coupe plus le devis en deux ; le formulaire, qui se
détache, vient en dernier.

**La forme du document** (B.1 refuse tout booléen hors `numero.enAttente` ;
C.9 veut que le gabarit n'écrive AUCUN texte) :

```
blocDeDroit = { titre: texte, enveloppes: [ [ element, … ], … ] }
element     = { genre: 'texte' | 'intertitre' | 'zone' | 'case' | 'pointilles', texte }
              // 'zone'      : un libellé suivi d'une place pour écrire — padding-top en mm + filet bas
              // 'case'      : « □ » seul, à 12 pt (jamais pré-cochée)
              // 'pointilles': la suite de points d'un modèle, le MÊME texte, élargie par letter-spacing
              // 'intertitre': « Droit de rétractation », « Effets de rétractation » — Inter gras, jamais Oswald
signatures  = { titre, colonnes: [ { titre, elements }, { titre, elements } ], pied: texte }
document    = { …2c-1 sans decompteAVenir ni aVenir…,
                dechets, energie, retractation, chantierNeuf, piecesRemplacees,
                certification, executionAnticipee, signatures, formulaire }   // chacun null ou un bloc
```

**Les enveloppes** (D29), écrites UNE fois (`grouperDroit`, à côté de
`grouper`) : un titre ou un intertitre est toujours dans l'enveloppe du
paragraphe qui le suit ; chaque paragraphe (ou zone, ou ligne d'un lieu, d'un
signe, d'un sous-traitant) est une enveloppe ; une enveloppe est
`garde-ensemble`. La rétractation se coupe donc ENTRE ses paragraphes, jamais
au milieu, et jamais entre « Droit de rétractation » et le sien. La phrase de
l'urgence, la phrase mixte, le premier intertitre et le premier paragraphe
font une seule enveloppe (sinon « ci-dessous » ne désignerait plus rien). **Les
signatures, enfin, sont dans la MÊME enveloppe que la DERNIÈRE enveloppe qui les
précède** (la demande de commencer, ou la dernière zone de la certification, ou
le dernier paragraphe du bloc d'avant) — jamais par `break-before: avoid`,
partiel sous WebKit (D5 de 2c-1, LU) (EC1). Les marqueurs « [à compléter : …] »
sont des éléments `texte` comme les autres, peints en orange parce qu'ils
commencent par « [ » (LU, `devis-html.js:186-191`).

**`INVARIANTS_DE_PAGE`** (D1, D31, EC10) — une liste de NOMBRES, dans
`devis-html.js`, que C.9 lit pour CHAQUE modèle (un seul en 2c-2) :

| invariant | valeur |
|---|---|
| corps des blocs de droit et du formulaire | ≥ 8,5 pt (celui de `.bloc` aujourd'hui, LU `devis-html.js:157`) |
| zone de date ou de nom (`.zone`) | `padding-top` ≥ 8 mm |
| zone de signature (`.zone-signature`) | `padding-top` ≥ 20 mm |
| la case `.case` | 12 pt |
| les points d'un modèle (`.pointilles`) | ≥ 60 mm de large, mesurés sur le PDF |
| l'ordre des blocs 11 à 19 | celui du tableau ci-dessus |
| le formulaire | `.page-a-part`, et lui seul |
| les signatures | jamais seules dans une enveloppe |
| les polices | chacune couvre tous les caractères des textes imprimés (« □ », « ³ », « … », « ’ », « « » », « · ») — MESURÉ pour Inter ce soir (`…/v2-mesures.mjs`) |

Ce qu'aucun modèle ne pourra changer est dit au propriétaire au §2.3.

### 3.1 Le droit de rétractation — l'information (L. 221-5 7° et 9° ; R. 221-3 et son annexe)

**Texte** — l'avis d'information type, reproduit (annexe A.1.1), avec ces
substitutions et rien d'autre (D5, D7) :

| dans l'annexe | sur la page |
|---|---|
| `après le jour (1).` | `après le jour de la conclusion du contrat.` — le passage (1) a), sans ses guillemets, **provisoire** jusqu'à la question n° 2 du juriste (D5) |
| `vous devez nous notifier (2) votre décision` | `vous devez nous notifier ({nom}, {adresse}, {code postal} {commune}, tél. {téléphone}, {e-mail}) votre décision` — une substitution de DONNÉES (J-D1 pour les parenthèses) |
| `… ce n'est pas obligatoire (3).` | `… ce n’est pas obligatoire.` — le (3) ne vaut que pour un contrat conclu en ligne |
| `… pas de frais pour vous (4).` | `… pas de frais pour vous.` — le (4) ne vaut que pour une vente |
| `(5)` | retiré — il ne vaut que si le consommateur « a reçu des biens » (au juriste, avec la question n° 2) |
| `(6)` | le passage (6), « supprimer les mentions inutiles » appliqué : `Si vous avez demandé de commencer la prestation de services pendant le délai de rétractation, vous devrez nous payer …` — le 9° de L. 221-5, sans lequel « aucune somme n'est due » (L. 221-25 al. 3, LU) |
| « Instructions à suivre pour remplir les informations » et la suite | non imprimés |

**Une substitution qui n'est pas une DONNÉE fait du texte une rédaction d'Opus**
(DR22) : ici, seules les coordonnées (2) et le passage choisi (1) a) — un texte
OFFICIEL, que l'instruction (1) ordonne d'insérer — sont des substitutions ;
les retraits de (3), (4), (5) sont ceux que les instructions prévoient.
L'avis reste donc rangé dans `REPRODUITS`. **La phrase hybride du v1, elle,
était une rédaction d'Opus et aurait dû être rangée dans `OPUS`** : elle ne
s'imprime plus.

La phrase des « frais de livraison » est du texte FIXE : elle reste (J-D1). Le
mot « informé » (sans e) est celui du texte : il reste. Aucune DATE de fin de
rétractation n'est imprimée (PLAN 10.3).

**Pourquoi un seul départ, et pourquoi celui-là** (D5) : l'instruction (1)
demande « l'un des passages » (LU) ; un devis de travaux est, pour Opus, une
prestation (C. civ. 1787 : « il fournira seulement son travail … ou bien …
aussi la matière », LU) ; mais L. 221-1 II assimile à une vente le contrat qui
porte à la fois sur un bien et sur une prestation (LU), et les matériaux restent
meubles « jusqu'à ce qu'ils soient employés par l'ouvrier dans une
construction » (C. civ. 532, LU). Si une fourniture et pose est une vente, le
départ « de la conclusion » est trop tôt — une information fausse, et douze mois
de plus (L. 221-20, LU) ; le juriste le dit avant 2c-3, et c'est alors une
question par devis, pas une phrase double. **Tant que tout est en essai, aucun
client n'en dépend.**

**Source** — L. 221-5 (LEGIARTI000053310511, version du 19/06/2026) ;
R. 221-3 (LEGIARTI000045418591) : l'avis « peut » être utilisé, « dûment
complété » ; l'annexe à R. 221-3 (LEGIARTI000053303407, version du 19/06/2026,
SHA-256 du texte brut `3ff122b3e417272d5499e93e417f34757062c8f6bcfddb82a6e4b192d9f3b74f`,
écrit dans l'en-tête du fichier tiré de LEGI, LU) ; L. 221-18 à L. 221-21. Le
PLAN 10.3 l.2918 dit « version du 05/01/2026 » : c'est le plan qui est à
corriger (C6).

**Qui, quand** — `droitsDuClient(…).avis`. Sur un devis MIXTE, l'avis vient
après la phrase de l'urgence et la phrase du devis mixte (D6).

**Où** — le bloc 13, `retractation` : titre « INFORMATIONS CONCERNANT
L’EXERCICE DU DROIT DE RÉTRACTATION » (Oswald, couvert), les intertitres
officiels en genre `intertitre`, les paragraphes en enveloppes (D29).

**Faits** — `pour_qui_valable`, `chantier_neuf_conso` (NOUVEAU), les lignes ;
pour les coordonnées : `entreprise.*`, `emetteur.etablissement_*`,
`emetteur.telephone`, `emetteur.email` — tous déjà dans l'instantané. Une
coordonnée absente : l'avis l'omet, et « [à compléter : voir l’en-tête] » la
remplace (D9).

**Remplace** — une partie de `A_VENIR.finConsommateur`.

**Ouvert** — **J-V1** (la question n° 2 : vente ou service), J-D1, N2 (le
parcours ordinaire est-il un hors établissement ?), N5 (le sur mesure,
L. 221-28 3°).

### 3.2 La réparation urgente — « pas de droit de rétractation » (L. 221-5 10° ; L. 221-28 8°)

**Texte** — une rédaction d'Opus qui dit la RÈGLE, avec les mots de la loi, sans
faire constater les faits au client (DR3) — annexe A.1.2, 392 caractères (MESURÉ
ce soir), tous dans Inter :

> Le droit de rétractation ne peut être exercé pour les travaux d’entretien ou de
> réparation à réaliser en urgence au domicile du consommateur et expressément
> sollicités par lui, dans la limite des pièces de rechange et travaux
> strictement nécessaires pour répondre à l’urgence (code de la consommation,
> art. L. 221-28, 8°). Les lignes marquées « réparation urgente » sont proposées
> à ce titre.

**Pourquoi plus « que vous avez expressément sollicités, à votre domicile »**
(DR3, LU) : le client signait une phrase qui lui faisait CONSTATER les
conditions de l'exception ; or la preuve de l'information pèse sur le
professionnel (L. 221-7), une clause qui inverse la charge de la preuve est
présumée abusive de manière irréfragable (R. 212-1 12°, lu dans LEGI ce soir),
et un abandon de droits par le consommateur est nul (L. 242-3). « À votre
domicile » pouvait aussi être faux (un logement mis en location, les locaux
d'une petite entreprise) : l'exception tombait, et avec elle le paiement « à
la signature » d'un devis tout urgent. Les mots du consommateur et du domicile
sont désormais ceux de la LOI, pas une affirmation sur CE client.

**Et un avis à l'écran** (D32), sous « À vérifier », quand une ligne est urgente
ET que le client n'est pas un consommateur (une petite entreprise, une
association…) ou que le lieu des travaux n'est pas l'adresse du client (le
code postal ou la commune diffèrent, après normalisation) : « Une ligne est
marquée « réparation urgente » : la loi ne retire le droit de rétractation que
pour des travaux au domicile d’un particulier qu’il vous a lui-même demandés.
Vérifiez que c’est bien le cas ici. » (rédaction d'Opus ; J-D2).

**Source** — L. 221-5 10°, L. 221-28 8° (LEGIARTI000044563170) ; R. 212-1 12°
(LEGIARTI000032807196) ; L. 221-7 ; L. 242-3.

**Qui, quand** — `droitsDuClient(…).phraseUrgence` : un client protégé, pas de
bâtiment neuf, au moins une ligne urgente.

**Où** — en tête du bloc 13. Pour un devis TOUT urgent, le bloc ne contient
qu'elle, sous le titre « Droit de rétractation » — et le formulaire suit, en
fin de devis (DR4).

**Remplace** — `A_VENIR.urgence`.

**Ouvert** — **J-V2** (la phrase face à R. 212-1 12° et L. 242-3), J-D2, J9 de
2b-2, J5 de 2b-3.

### 3.3 La demande de commencer avant la fin du délai (L. 221-25 ; L. 221-28 1°)

**Texte** — une rédaction d'Opus faite des mots de la loi — annexe A.1.4 :

> Titre : « Demande de commencer les travaux avant la fin du délai de
> rétractation »
>
> [case] Je demande que l’exécution des travaux commence avant la fin du délai
> de rétractation. Je reconnais qu’après que le professionnel aura entièrement
> exécuté le contrat, je ne disposerai plus du droit de rétractation.

214 caractères (MESURÉ ce soir, sans la case). La case est un élément `case`
(« □ », U+25A1, couvert par Inter, MESURÉ ; jamais dans Oswald), JAMAIS
pré-cochée.

**Où** — le bloc 16, JUSTE au-dessus des signatures, **dans leur enveloppe**
(D30) : la signature du devis couvre la case. Si le juriste dit qu'une case
couverte par la signature générale ne vaut pas « demande expresse » (J-V13), une
zone « Signature : » s'ajoutera sous la case, comme pour la certification.

**Source** — L. 221-25 (LEGIARTI000044563179) : la demande expresse « sur papier
ou sur support durable » hors établissement ; sans elle ou sans le 9°, « aucune
somme n'est due » (al. 3) ; L. 221-28 1°.

**Qui, quand** — `droitsDuClient(…).avis`.

**Remplace** — une partie de `A_VENIR.finConsommateur`.

**Ouvert** — **J-V13** (une case dans le corps, couverte par la signature
générale, vaut-elle demande expresse ?), D2 de 2b-4, J5 de 2b-3.

### 3.4 Le formulaire de rétractation — au mot, au début d'une page (R. 221-1 et son annexe ; L. 221-9 al. 4)

**Texte** — l'annexe à R. 221-1, mot pour mot (annexe A.1.5), le crochet
REMPLACÉ, comme il l'ordonne, par le nom, l'adresse géographique et l'adresse
électronique de l'entreprise (une substitution de DONNÉES) :

| dans l'annexe | sur la page |
|---|---|
| `A l'attention de [le professionnel insère ici son nom, son adresse géographique et son adresse électronique] :` | `A l’attention de {nom}, {adresse}, {code postal} {commune}, {e-mail} :` — le « A » SANS accent, comme le texte (D7) |
| les autres lignes | telles quelles, l'apostrophe seule mise à la typographie d'Opus ; « (*) » et « Rayez la mention inutile » restent : c'est le consommateur qui raye |

Six lignes deviennent des ZONES (D31) : « Je/nous (*) vous notifie/notifions (*)
… ci-dessous : », « Commandé le (*)/reçu le (*) : », « Nom du (des)
consommateur(s) : », « Adresse du (des) consommateur(s) : », « Signature du
(des) consommateur(s) (uniquement en cas de notification du présent formulaire
sur papier) : » (zone de signature), « Date : ». Rien n'est pré-rempli.

**Le lien avec le devis** (EC18) : le pied « Devis DEV-2026-···· — Page n sur
N » est celui du tampon de l'APERÇU ; **2c-3 devra garder « Devis n° … — Page n
sur N » sur chaque page du document REMIS** (écrit pour 2c-3 au §10.4).

**Source** — R. 221-1 (LEGIARTI000045418603) ; son annexe (LEGIARTI000045418600,
en vigueur depuis le 28/05/2022 ; SHA-256 du texte brut
`b3cf051a88ba4a8243b8be8de260eba4f87f0a489a02334af4aef3f49f0189ca`, LU dans
l'en-tête du fichier tiré de LEGI) ; L. 221-9 al. 4 (« Le contrat est
accompagné du formulaire type », sans condition, LU) ; L. 242-6 (150 000 €,
LU) ; C. civ. 1176 al. 2 (« un procédé électronique qui permet d'accéder au
formulaire et de le renvoyer », LU par la critique).

**Qui, quand** — `droitsDuClient(…).formulaire` : un client protégé, pas de
bâtiment neuf — **un devis tout urgent compris** (DR4).

**Où** — le bloc 19, `formulaire`, **au début d'une page** : la classe
`.page-a-part` porte `break-before: page` (D8 ; C.4 l'admet pour CETTE classe
seulement). Si WebKit ignore le saut (NON VÉRIFIÉ, §9), le formulaire suit les
signatures : l'iPhone le dira, et 2c-3 refusera alors la remise (le PDF se
mesure : le titre « MODÈLE DE FORMULAIRE DE RÉTRACTATION » doit être le premier
texte d'une page).

**L'intégrité du contrat** (DR10, EC9) : même avec le saut, une impression
recto verso met le formulaire au dos de la dernière page du contrat quand le
nombre de pages du contrat est impair ; le détacher abîme alors le contrat.
Une page blanche avant le formulaire suppose de connaître la parité APRÈS la
mise en page de WebKit : deux passes (mise en page, compte, page blanche,
seconde mise en page), donc un temps de fabrication doublé — **pas en 2c-2**.
2c-3 mesurera le coût ; **2c-4 enverra aussi le formulaire en fichier à part**
(C. civ. 1176 al. 2). La parade `pdf-lib` du v1 est retirée (D8).

**Remplace** — une partie de `A_VENIR.finConsommateur`.

**Ouvert** — **J-V3** (l'arrêt du 20/12/2023 et ce qu'il demande ; la page à
part ; le fichier à part), J9 de 2b-3.

### 3.5 Les pièces remplacées (arrêté du 24/01/2017, art. 4 III et annexe 2)

**Texte** — l'annexe 2, mot pour mot (annexe A.1.6), sous un titre d'Opus
(« Pièces, éléments ou appareils remplacés ») :

> Souhaitez-vous conserver les pièces, éléments ou appareils remplacés ?
> OUI [case] NON [case]
> [zone de signature] Signature du consommateur précédée de la mention manuscrite « Lu et approuvé ».

Les guillemets droits avec espaces de la source (`" Lu et approuvé "`)
deviennent « Lu et approuvé » EN GARDANT leurs espaces (D7). Les cases ne sont
JAMAIS pré-cochées ; « Lu et approuvé » n'est JAMAIS écrit à la place du client
(« mention manuscrite » ; C. civ. 1174 al. 2, LU).

**Source** — arrêté du 24/01/2017 (JORFTEXT000033935513), art. 4 III
(LEGIARTI000033959893) ; annexe 2 (LEGIARTI000033959887, SHA-256
`3e1597cba0b6934e03dababc4d54a6513049aea074cba1a6b51345284a0f1c92`).

**Qui, quand** — `droitsDuClient(…).pieces` : un client protégé, sur tous ses
devis (Q4, recommandation A), y compris un devis tout urgent et un devis « Oui »
au neuf. La nature est « loi » pour un dépannage, une réparation ou un entretien
face à un consommateur, « prudence » ailleurs (l'arrêté ne vaut que pour ces
prestations et 21 familles, art. 1er et annexe 1, LU ; Opus ne le sait pas)
(DR18).

**Où** — le bloc 14.

**Remplace** — une partie de `A_VENIR.finConsommateur`.

**Ouvert** — Q-J6 de 2b-1, J1 de 2b-4 (« Lu et approuvé » manuscrit sur un PDF
renvoyé par e-mail).

### 3.6 Quand le client paie — l'acompte, les arrhes et le reste (L. 221-10, L. 242-7 ; L. 214-1, L. 214-3)

La NATURE (« Acompte » ou « Arrhes ») est déjà imprimée par 2c-1, dans les
totaux. Ce bloc dit QUAND.

**Texte** — une phrase, et au plus une seconde, dans les conditions juste après
les modalités de paiement :

| cas | phrase | nature |
|---|---|---|
| `septJours` (client protégé, ni neuf, ni tout urgent) — **sur CHAQUE devis, acompte ou non** (Q1, A) | « Aucun paiement ni aucune contrepartie, sous quelque forme que ce soit, ne sera reçu avant l’expiration d’un délai de sept jours à compter de la conclusion du contrat. » (166 caractères, MESURÉ ce soir) | une règle d'Opus faite des mots de L. 221-10, **sans le citer** (DR2) |
| un acompte demandé, « À la signature », et la signature PERMISE (`signaturePermise`) | « {L’acompte est payable \| Les arrhes sont payables \| La somme demandée d’avance est payable} à la signature du devis. » | une exception FERMÉE de B.14 (D24) |
| un acompte demandé, pas « À la signature », hors `septJours` | « {…} au plus tôt le huitième jour suivant la conclusion du contrat. » | la pastille « Dès le 8e jour » que l'artisan a laissée |

Et un MARQUEUR à clé, à la place de la phrase de l'acompte, quand
`rang10Sort` est vraie (`devis_acompte_signature`) : **« [à compléter : quand se
paie la somme demandée d’avance — pas avant sept jours pour ce client] »** (94
caractères, MESURÉ) — récrit pour ne plus contenir « à la signature » : il n'a
pas besoin d'exception dans B.14, et une exception de moins est une porte de
moins (CT5). La phrase des sept jours reste à côté, puisqu'elle est vraie.

**Pourquoi sans citer la loi** (DR2, LU) : L. 221-10 vise « le consommateur » et
le contrat « hors établissement » ; L. 221-3 ne l'étend qu'aux petites
entreprises, hors établissement. Pour une association, une copropriété, une
réponse vide, ou un devis signé par e-mail, « Conformément à l'article
L. 221-10 » affirmerait qu'une loi s'applique alors que c'est un choix d'Opus
(décision du 09/11). **« ne sera reçu »**, le mot de la loi (« ne peut recevoir
»), sans « demandé » : la page imprime dans les totaux un acompte à appeler, et
« ne sera demandé » aurait contredit la page elle-même.

**Pourquoi chaque devis** (Q1, LU) : la loi vise TOUT paiement — un petit
dépannage non urgent fini en trois jours n'a pas de « reste à payer » avant le
8e jour. Et la CONCLUSION n'est pas la signature : le contrat est conclu « dès
que l'acceptation parvient à l'offrant » (C. civ. 1121, LU) — chez le
propriétaire, le jour où il reçoit le devis signé par e-mail.

**Le jour, dit à l'artisan** (DR16) : les règles de calcul de L. 221-19 (le jour
de conclusion non compté, le report au jour ouvrable) ne sont écrites que pour
le délai de L. 221-18 (LU). L'aide de l'écran garde donc un jour pratique
PRUDENT, dit comme une règle d'Opus (§6.2), et le calcul part au juriste (J-V4).

**Source** — L. 221-10 (LEGIARTI000032226864, 1er al. et 4°) ; L. 242-7 ;
L. 242-1 ; L. 221-3 ; C. civ. 1121 ; L. 214-1, L. 214-3.

**Qui, quand** — voir le tableau. **Rien sur un devis « Oui » au neuf** (R1 du
13/11) : la place du §3.14 en tient lieu.

**Faits** — `acompte_centiemes`, `acompte_centimes`, `acompte_nature`,
**`acompte_a_la_signature` (NOUVEAU)**, `pour_qui_valable`,
`chantier_neuf_conso`, les lignes.

**Remplace** — `A_VENIR.acompte` (sa règle « la place suit les modalités »,
`document-devis.js:395-423`, LU, est gardée).

**La formule libre de l'artisan** (D20) : si ses modalités de paiement disent
« à la commande », elles s'impriment telles quelles, au-dessus de la phrase des
sept jours ; l'avis de l'écran le lui dit (`avisEcran`, inchangé). La phrase
d'Opus est la règle, et le doute profite au client (L. 211-1 al. 2, LU) : la
page ne lui fait rien payer trop tôt. C'est le choix « l'avis seul » ; un refus
de la remise, s'il le faut un jour, se décide avant 2c-3 avec le juriste (J10),
sur un détecteur qui sait lire une négation.

**Ouvert** — **J-V4** (le calcul des sept jours), N1, J10, J14 de 2b-3 ; n° 12
(L. 214-3).

### 3.7 La certification du taux réduit (CGI 279-0 bis 3 ; 278-0 bis A IV ; BOFiP du 09/09/2026)

**Texte** — sous un titre d'Opus, « Certification du client pour le taux réduit
de TVA », les modèles de l'administration, **mot pour mot** (annexe A.1.7) :

- s'il y a une ligne à 10 % : « Pour les travaux au taux de 10 % : » puis le
  modèle du **§ 10** ;
- s'il y a une ligne à 5,5 % : « Pour les travaux au taux de 5,5 % : » — **ou,
  quand le devis coche le photovoltaïque, « Pour les travaux au taux de 5,5 %,
  autres que l’installation de panneaux photovoltaïques : »** (90 caractères,
  MESURÉ ; DR13) — puis le modèle du **§ 20** ;
- puis une zone « Date : » et une zone de signature « Signature du client : ».

Les guillemets « » qui entourent chaque modèle dans le BOFiP ne s'impriment pas ;
la suite de points de « Je soussigné(e)…… » est un élément `pointilles` (le
MÊME texte : 28 et 27 points, MESURÉ par le v1), élargi à 60 mm au moins
(D31) ; les espaces insécables avant « % » sont celles du BOFiP (MESURÉ : U+00A0)
et restent. Opus ne présente jamais ces phrases comme « le texte officiel » :
ce sont des « illustrations » de l'administration (BOI-LETTRE-000280, I, LU).

**Pourquoi un modèle par taux** (D11) : le modèle du 5,5 % fait certifier « la
nature de travaux de rénovation énergétique » ; posé seul sur un devis à 10 % et
5,5 %, il le ferait certifier pour les lignes à 10 %. **Et pourquoi le préfixe du
photovoltaïque** (DR13, LU) : des panneaux photovoltaïques à 5,5 % ne sont pas de
la rénovation énergétique (278-0 bis P, sans certification aujourd'hui) ; sous
le préfixe ordinaire, le client certifierait faux, et il en est solidairement
tenu (278-0 bis A IV ; BOFiP l.133, LU), pendant que l'artisan reste seul
débiteur pour des équipements exclus (BOFiP l.135, LU).

**Jamais sur un devis « Oui » à la question TVA du chantier** (BA2) : l'artisan
a répondu que le chantier crée un bâtiment neuf ; le modèle ferait certifier
« ni … production d'un immeuble neuf ». À sa place, le marqueur
`devis_taux_reduit_neuf` SUR chaque ligne à 10 % ou 5,5 % — d'où
`chantier_neuf_tva` dans l'instantané (§3.16).

**Pourquoi la place de signer** : « Tout permettre » (05/11) — « une
certification simple que le client signe ». Les modèles n'ont ni date ni
signature (PLAN l.609-612) : la place est un choix d'Opus.

**Conserver le devis signé** (DR12, LU) : le prestataire conserve « le devis …
sur lequel ont été certifiés par le preneur les éléments » (BOFiP § 110) ; sans
lui, « le taux normal … s'applique à l'ensemble des prestations » (§ 130). Opus
archivera le devis REMIS (2c-3b), non signé : **le dire au propriétaire dès 2c-2**
(§2.3), et l'écrire pour 2c-3b et pour le lot de la signature (§10.4).

**Source** — CGI 279-0 bis (LEGIARTI000051215062), 3 ; CGI 278-0 bis A
(LEGIARTI000053545596), IV ; BOI-TVA-LIQ-30-20-90-40 (09/09/2026) § 60 à 135 ;
BOI-LETTRE-000280 § 10 et 20. **Au 01/01/2027** : maintenus jusqu'à l'arrêté de
CIBS L. 216-14 (non paru au 28/11). Ce jour-là, le destinataire attestera pour
L. 213-248 (le 10 %) et L. 213-249 (les panneaux solaires), pas pour L. 213-247
(le 5,5 % de rénovation) (LU, DR17) : D26 dit « aujourd'hui ».

**Qui, quand** — `droitsDuClient(…).certification` : tout client, au régime
réel, une ligne `poste` ou `option` à 1000 ou 550 centièmes, et pas « Oui » à la
question TVA.

**Où** — le bloc 15 ; ses zones dans une enveloppe avec le dernier modèle.

**Remplace** — `A_VENIR.tauxReduit`.

**Ouvert** — J8 de 2b-2 (+ la nuance de L. 216-14), J-D3, J-D4, J-D5.

### 3.8 La retenue de garantie — la phrase imprimée (loi n° 71-584, art. 1er à 3)

**Texte** — une rédaction d'Opus qui reprend les articles 1er et 2 sans rien
contredire — annexe A.1.8 ; 1 035 caractères pour 5 % (MESURÉ par le v1). Elle
commence par « Retenue de garantie : {taux} du montant de chaque acompte (loi
n° 71-584 du 16 juillet 1971). », dit la consignation, la caution, et le délai
d'un an avec l'opposition — jamais « un an » sans « opposition ». Elle nomme
« l'entrepreneur » et « le maître de l'ouvrage » ; jamais « artisan », jamais
le « vous » de l'aide `PHRASE_RETENUE`.

**« Chaque acompte », provisoire** (DR14, D12) : sur une page qui appelle
« Acompte » (ou « Arrhes ») la somme demandée d'avance, on peut lire « 5 % de la
somme d'avance », ou de rien pour un paiement unique. Le conflit de mots rejoint
la question n° 8 du juriste ; la rédaction qui nomme ce que la retenue ampute
(« chaque paiement fait avant la réception des travaux » ?) vient APRÈS lui.

**Source** — loi n° 71-584 (LEGIARTI000039280616), art. 1er, 2, 3 ; décret
n° 71-1058, art. 1er.

**Qui, quand** — tout client, dès que `retenue_garantie_centiemes` n'est pas
vide. **Où** — dans les conditions (bloc 9), à la place de la ligne de 2c-1.
**Remplace** — `A_VENIR.retenue`.

**Ouvert** — n° 8 (l'assiette ; un paiement unique ; « peuvent » ; et le conflit
« acompte »).

### 3.9 Les déchets (C. env. L. 541-21-2-3 ; D. 541-45-1)

**Texte** — sous le titre « Déchets du chantier », quatre rubriques aux
intitulés du décret, une enveloppe par rubrique et par lieu (annexe A.1.9) :

| rubrique (D. 541-45-1 I) | ce qui s'imprime | faits |
|---|---|---|
| 1° quantité | « Estimation de la quantité totale de déchets : {quantité} {unité}. » — « 2,5 », « m³ », « tonne » / « tonnes » | `dechets_quantite_milliemes`, `dechets_unite` |
| 2° tri et gestion | « Collecte séparée prévue pour : {libellés} » (les `FLUX_DECHETS[].libelle`, jamais leurs exemples) ou « Aucune collecte séparée n’est prévue. » ; puis « Sur le chantier : {libellés} » s'il y en a | `dechets_flux`, `dechets_sur_place` |
| 3° points de collecte | « Points de collecte prévus : » puis une ligne par lieu de l'instantané (déjà filtré : choisi, existant, dans l'ordre du devis, sans doublon), « {raison sociale}, {adresse}, {code postal} {commune} — {type imprimé} » ; ou « Aucun dépôt : rien ne quittera le chantier. » quand « Aucun dépôt » vaut (DROIT-R2) | `dechets_lieux`, `dechets_sans_depot`, `lieux[]` |
| 4° coûts | selon Q5, recommandation A : « Estimation des coûts de gestion et d’enlèvement de ces déchets : {montant}{ HT au réel} (compris dans les prix du devis). » — 110 caractères pour 250,00 € HT, MESURÉ ; `libelleDuCout` décide du « HT » | `dechets_cout_centimes`, `emetteur.regime_tva` |

**Le coût, compris ou en plus** (DR9, Q5) : « (montant indicatif, non ajouté au
total du devis) » du v1 ne disait pas si le coût était dans les prix des lignes
ou à payer EN PLUS ; en plus, la « somme globale à payer » (arrêté du
24/01/2017, art. 4 I, LU) serait fausse. Recommandation A : la page dit
« compris dans les prix du devis », et la carte « Déchets » dit à l'artisan,
sous le champ du coût : « Le devis dira que ce coût est compris dans les prix de
vos lignes : s’il ne l’est pas, ajoutez une ligne pour l’évacuation des
déchets. » (rédaction d'Opus). Avec B (Q5), un fait par devis.

**Les types imprimés** (`TYPES_INSTALLATION_IMPRIMES`, les douze clés de
`emetteur_lieu_type_check`) : les libellés de l'écran, sauf `depot_entreprise` →
« Dépôt de l’entreprise » ; `autre` → le libellé que l'artisan a PRÉCISÉ. Un
dépôt de l'entreprise est-il un « point de collecte » ? Il ne délivre pas le
bordereau de dépôt (L. 541-21-2-3 II, LU) : au juriste (J-V5, avec J56).

**Ce qui manque** : un seul marqueur pour le bloc, avec la clé que choisit
`motifDesDechets` — `devis_dechets_rubriques` ou `devis_dechets` (annexe
A.1.16). Les rubriques présentes s'impriment quand même.

**Source** — L. 541-21-2-3 (LEGIARTI000041570415) ; D. 541-45-1
(LEGIARTI000042879507).

**Qui, quand** — tout client, tant que la réponse n'est pas « Non ».

**Faits** — les sept colonnes `dechets_*` NOUVELLES ; la liste `lieux[]`
NOUVELLE ; `emetteur.regime_tva`.

**Remplace** — `A_VENIR.dechets`.

**Ouvert** — J56, J29, J57, J31 de 2b-5 ; **J-V5** (le dépôt de l'entreprise) ;
J-D6.

### 3.10 Le label RGE et les sous-traitants (C. conso L. 224-114, L. 224-115, L. 242-51)

**Texte** — sous le titre « Travaux d’économies d’énergie ou d’énergie
renouvelable », des FAITS déclarés, REGROUPÉS pour rester courts (D14, EC7 ;
annexe A.1.10) :

1. **Les travaux couverts, une phrase PAR SIGNE** (`etatsDesTravaux`, LU
   `devis.js:7987-8022`) : « {libellés des travaux cochés couverts par ce
   signe, séparés par des virgules} : l’entreprise détient le label ou signe de
   qualité « {intitulé} »{ (délivré par {organisme}{, n° {référence}})},
   valable jusqu’au {fin} ; son justificatif est à annexer à ce devis. »
2. **Les travaux non couverts ET déclarés sur ce devis** (`energie_sans_label`),
   une phrase : « {libellés} : l’entreprise ne détient pas de label ou de signe
   de qualité pour ces catégories de travaux. »
3. **Les autres** (`sans_certificat`, ou sans déclaration) : rien, et le
   marqueur du bloc.
4. **La sous-traitance** : « Non » : « L’entreprise ne recourt à aucun
   sous-traitant pour ces travaux. » ; « Oui » : « Sous-traitants qui
   contribueront à l’exécution du contrat : » puis UNE phrase PAR SOUS-TRAITANT
   CHOISI, qui compare son label aux TRAVAUX COCHÉS (DR6) : « {raison sociale},
   SIRET {siret} : détient un label ou signe de qualité pour {travaux cochés
   couverts}, valable jusqu’au {fin}, son justificatif à annexer à ce devis ; ne
   détient pas de label ou de signe de qualité pour {travaux cochés non
   couverts}. » — l'une des deux moitiés seule quand l'autre est vide ; **un
   label expiré au jour de l'instantané, ou qui ne couvre aucun travail coché,
   fait dire « ne détient pas » pour tous les travaux cochés**.
5. **La phrase des aides** (Q3), UNE fois, dès qu'un « ne détient pas » est
   imprimé (l'entreprise ou un sous-traitant).

Une enveloppe par phrase (D29). Mesuré par la critique : un signe pour quatre
travaux, à la manière du v1, répétait quatre fois la même phrase de ~250
caractères ; regroupée, elle s'imprime une fois.

**Ce qui manque** : un marqueur avec la clé que choisit `motifDeLEnergie` —
`devis_energie`, `devis_energie_mentions` ou `devis_energie_mentions_prudence`.

**Mots** : « détient » est celui de la loi ; jamais « certifié », « agréé »,
« vérifié », « garanti », « couvre » ; jamais « déclaré dans « Mon entreprise » ».
**« à annexer », jamais « joint » ni « annexé »** avant 2c-4 (DR8) — et pour le
label, le justificatif doit être annexé « avant la signature du contrat », sinon
le contrat est nul (L. 224-114 II, L. 242-51 II, LU) : c'est 2c-4 qui le joindra,
et aucun vrai devis ne part avant.

**Source** — L. 224-114 (LEGIARTI000051828342) ; L. 224-115
(LEGIARTI000051828344) ; L. 242-51.

**Qui, quand** — `energieConcerne(valable)`, des travaux cochés, ou les travaux
pas dits (alors le marqueur seul). Rien sous « Aucun de ces travaux ».

**Faits** — `energie_travaux` (déjà là) ; **`energie_sans_label`,
`energie_sous_traitance`, `energie_sous_traitants` (NOUVEAUX)** ; **les listes
`labels[]` et `sous_traitants[]`, filtrées par le devis** (§3.16) ; `i.jour`,
toujours passé à `etatsDesTravaux` et `sousTraitantComplet`.

**Remplace** — `A_VENIR.energie`.

**Ouvert** — J37, **J43, J75** (la phrase des aides), J70, J72 à J74 (« annexé »
quand le justificatif est un fichier envoyé à côté, C10), J-D7.

### 3.11 L'attestation décennale (C. assur. L. 243-2 al. 2)

**Texte** — c'est un document de l'ASSUREUR (LU). Opus imprime une ligne (D15) :

> Attestation d’assurance décennale de l’entreprise : à joindre à ce devis.

(73 caractères, MESURÉ) quand la réponse décennale n'est pas « Non » ET que la
règle du rang 11 ne sort rien. Sinon, à sa place, le marqueur de SA clé
(`devis_decennale`, `devis_attestation_date`, `devis_attestation`). **« jointe à
ce devis » ne s'imprimera qu'en 2c-4, et seulement pour un fichier lu et parti
avec le devis** (un chemin écrit ne prouve pas un fichier, A-FAIRE « Pour 2c »,
LU) (DR8). Jamais « couvre ces travaux », jamais « garantie décennale ».

**Source** — L. 243-2 al. 2 (LEGIARTI000031010272 : « attestations d'assurance,
jointes aux devis et factures ») ; A. 243-2, A. 243-3.

**Qui, quand** — tout client ; selon la question de 2b-3 (vide vaut « Oui »).

**Où** — dans les informations (bloc 10), après la dernière assurance.

**Faits** — `engage_decennale`, `assurances[]`, `i.jour` — passés à
`etatDeLAttestation` (LU `devis.js:4850-4862`).

**Remplace** — `A_VENIR.decennale`.

**Ouvert** — J1, J2, J11, J12 de 2b-3 ; C10.

### 3.12 La mention de franchise (CGI 293 B ; 293 E II)

**Texte** — « TVA non applicable, article 293 B du CGI » (LU, 293 E II, entre
« “ » et « ” » dans LEGI : on imprime les mots, pas ces guillemets). **Rien ne
change sur la page** : elle est déjà imprimée par 2c-1 dans l'identité
(`LIBELLES_IMPRIMES.franchise` par `enteteImprimeDetaille`, LU) ; les totaux en
franchise disent « Total » seul ; « TVA 0 % » ne peut pas sortir
(`tauxLisible(0)` rend `null`, et B.14 le refuse, LU).

**Ce qui change** (D16) : la constante vit UNE fois, dans `mentions-devis.js`
(`MENTION_FRANCHISE`), avec sa source ; `devis.js:276` et `emetteur.js:389`
l'importent au lieu de la réécrire ; `verifier-devis` et `verifier-emetteur`
comparent l'import (§8.1).

**Source** — CGI 293 E (LEGIARTI000048826675, depuis le 01/01/2025), II ;
maintenu au 01/01/2027 jusqu'à sa reprise (CIBS L. 216-33, NOTA, LU) ; 293 B
(LEGIARTI000052488142, plafonds) ; BOI-TVA-DECLA-40-10-20 (01/07/2026).

**Qui, quand** — tout client, dès que l'émetteur est en franchise (aucun
aujourd'hui sur la vraie base, MESURÉ par la forme).

**Ouvert** — J17 de 2b-4 (un devis est-il « un document en tenant lieu » ?
Opus imprime par prudence) ; juriste n° 10.

### 3.13 Les signatures (L. 221-9 ; C. civ. 1174, 1367, 1375)

**Texte** — sous le titre « Signatures » (annexe A.1.12), deux colonnes dont les
titres ont le MÊME régime de police (Inter gras ; « Signatures » seul est en
Oswald, EC20) :

| colonne de gauche | colonne de droite |
|---|---|
| « Pour l’entreprise » | « Le client » |
| « {le nom de l'entreprise, tel que l'en-tête l'imprime} » | « {le nom du client} » (rien s'il manque : son marqueur est déjà posé une fois) |
| — | selon Q6, recommandation B : « Bon pour accord sur le devis n° {numéro tel que l'en-tête l'imprime} d’un montant de {total TTC} TTC » (76 caractères avec un numéro en attente et 1 516,30 €, MESURÉ) |
| zone « Date : » | zone « Date : » |
| zone de signature « Signature : » | zone de signature « Signature : » |

et dessous : « Fait en ……… exemplaires originaux. » (le nombre écrit à la main ; des
points, aucun chiffre).

**Pourquoi « Fait en ……… exemplaires »** (DR20, LU) : C. civ. 1375 al. 2 —
« Chaque original doit mentionner le nombre des originaux qui en ont été
faits » ; l'al. 4 traite l'écrit électronique. Dans le parcours par e-mail, il
n'y a pas deux originaux papier : « deux » imprimé pourrait être faux. **Une
seule date par signataire** (EC11) : « à …, le … » du v1 faisait trois dates
pour un même acte.

**Pourquoi la phrase de Q6** (EC18) : le prix et le « bon pour accord » sont à
plusieurs pages l'un de l'autre (MESURÉ par la critique : 60 lignes, totaux en
page 4, signatures en page 6) ; une signature sous « le devis n° … d’un montant
de … » dit ce qu'elle accepte.

**Jamais** « signé électroniquement », « signature électronique », « signé le »
suivi d'une date (D24).

**Qui signe en premier** (DR11, LU) : L. 221-9 al. 1 demande « un exemplaire
daté du contrat … signé par les parties ». Dans le parcours par e-mail (le devis
envoyé, renvoyé signé par le client), le client garde un PDF dont la colonne
« Pour l'entreprise » est vide : il n'a jamais un exemplaire signé par les deux.
**Écrit pour 2c-3 et 2c-4** (§10.4) : l'artisan signe avant d'envoyer, ou
renvoie un exemplaire contresigné, et l'écran le dit ; au juriste (J-V6).

**Où** — le bloc 17, dans l'enveloppe du dernier élément qui le précède (D10).

**Faits** — l'identité, `client.nom`, le numéro tel que l'en-tête l'imprime,
`totaux.ttc`.

**Remplace** — la fin de `A_VENIR.finConsommateur` et `A_VENIR.finProfessionnel`.

**Ouvert** — J-V6 (qui signe en premier), J-V7 (« Fait en … exemplaires » sur un
PDF), N4 ; la forme d'une signature au doigt (le lot de la signature).

### 3.14 Le bâtiment neuf — la seule place qui reste (CCH L. 271-1, L. 271-2 ; C. conso L. 221-2 12°)

**Ce que la lecture du 29/11 a trouvé** (J-D8, LU) : CCH L. 271-1 donne à
« l'acquéreur non professionnel » d'un acte « ayant pour objet la construction
ou l'acquisition d'un immeuble à usage d'habitation » dix jours pour se
rétracter, « à compter du lendemain de la première présentation de la lettre »
recommandée, et exige que l'acte « indique … les informations relatives aux
conditions et aux modalités d'exercice du droit de rétractation » ; L. 271-2
interdit tout versement et tout « engagement de versement » avant (LU).

**Texte** — tant que le juriste n'a pas dit ce qu'un devis de travaux doit en
porter, **aucun**. À la place du bloc 13 (rétractation), du bloc 16 (demande de commencer) et de
la phrase des sept jours — les pièces remplacées (14) restent —, une place (D2) :

> [prochaine version d’Opus : ce que le code de la construction demande pour
> un bâtiment neuf ou une transformation importante]

qui porte la clé du rang 15, `devis_chantier_neuf`.

**Qui, quand** — `droitsDuClient(…).placeNeuf` : `chantier_neuf_conso is true`,
quelle que soit la réponse « à quel titre » (Q2, A) — Opus ne sait ni s'il
s'agit d'un logement, ni si le client est un « acquéreur non professionnel » au
sens du CCH.

**Faits** — `chantier_neuf_conso` (NOUVEAU) ; `chantier_neuf_conso_le` (NOUVEAU,
non imprimé, figé en 2c-3).

**Ouvert** — J-D8, J14 et J9 de 2b-2 ; si le juriste dit qu'un devis de travaux
n'est pas un « acte » au sens de L. 271-1, la place devient « rien » ET le rang
15 se retire — **et alors le rang 10 revient sur le neuf** (D19 : le couple).

### 3.15 Jamais

| quoi | tenu par |
|---|---|
| le mot « artisan », sous toutes ses formes, dans un texte d'Opus | B.14 (K1), par la liste unique de mots interdits ; MESURÉ : aucune occurrence dans l'annexe A |
| « signé électroniquement », « signature électronique » | B.14, règle NOUVELLE |
| une clause de juridiction ou de droit applicable | B.14, règle NOUVELLE ; « tribunal » seul reste permis (la retenue nomme « le président du tribunal judiciaire ou du tribunal de commerce ») |
| « TVA 0 % », un taux à zéro | B.14 (déjà) ; `tauxLisible(0)` (déjà) |
| une aide de l'écran sur la page | B.16, NOUVEAU (D25) : par la liste, par le parcours en profondeur, par la sortie des fonctions |
| une case cochée (« ■ », « ☒ », « ✓ », « ✔ »), « Lu et approuvé » écrit par Opus, un formulaire pré-rempli | B.16 et `verifier-mentions` |
| « joint(e) à ce devis », « joints à ce devis », « annexé(e) à ce devis », « jointe(s) aux devis » — les FORMES qui disent qu'un fichier est parti (avant 2c-4) ; « à joindre » et « à annexer » restent permis | B.14, règle NOUVELLE, sur l'expression entière, pas sur le mot (exception : aucune en 2c-2) |
| « Conformément à l’article L. 221-10 » | `verifier-mentions` 5 (le texte de la phrase est figé) |
| une date de fin de rétractation | B.14 (aucune date hors des chemins permis) |
| « Opus » dans un texte de la page, hors la place du §3.14 et la source d'essai | B.14 (déjà) |
| `users.email` dans un bloc | C.2, poison nouveau (l'e-mail du compte posé dans l'instantané ne sort nulle part) |
| une adresse d'entreprise qui n'est pas celle de l'établissement dans l'avis ou le formulaire | `verifier-mentions` 6 |

### 3.16 Les faits à ajouter à l'instantané

`supabase/champs-instantane.json` passe de **110 à 146 chemins** : **14 colonnes
du devis** (le v1 disait « 15 » à trois endroits et en listait 13 ; la
quatorzième est `chantier_neuf_tva`, BA2, BA10), **21 chemins des trois listes**
(sept par liste, `id` compris), **1 de `preuves_tva`** ; `version` « entier,
2 ». Chaque chemin : `type`, **`source` qui nomme LA LECTURE du téléphone ET LA
COLONNE de la base** (BA15), `imprime` d'une forme FERMÉE (`oui`, `non`,
`oui (…)`, `non (…)` — CT11), `en2c3`.

| chemin | source (lecture ; table.colonne) | imprimé | en 2c-3 |
|---|---|---|---|
| `devis.acompte_a_la_signature` | `api.unDevis(id).devis (rowToDevis)` ; `devis.acompte_a_la_signature` | oui (la phrase) | en place |
| `devis.chantier_neuf_conso` | idem ; `devis.chantier_neuf_conso` | non (choisit les blocs) | en place |
| `devis.chantier_neuf_conso_le` | idem ; `devis.chantier_neuf_conso_le` | non | en place |
| `devis.chantier_neuf_tva` (NOUVEAU au v2) | idem ; `devis.chantier_neuf_tva` | non (pose le marqueur des lignes, tait la certification) | en place |
| `devis.dechets_quantite_milliemes`, `dechets_unite`, `dechets_flux`, `dechets_sur_place`, `dechets_lieux`, `dechets_sans_depot`, `dechets_cout_centimes` | idem ; `devis.<colonne>` | oui (sauf `dechets_lieux` : non, il choisit) | en place |
| `devis.energie_sans_label`, `energie_sous_traitance`, `energie_sous_traitants` | idem ; `devis.<colonne>` | oui (sauf `energie_sous_traitants` : non, il choisit) | en place |
| `lieux[].id`, `.raison_sociale`, `.adresse`, `.code_postal`, `.ville`, `.type_installation`, `.libelle` | `api.monEmetteur().lieux (lignes brutes)` ; `emetteur_lieux_depot.<colonne>` | oui (sauf `id`) | copie des seules lignes retenues |
| `labels[].id`, `.organisme`, `.intitule`, `.reference`, `.categories`, `.valide_jusquau`, `.justificatif_chemin` | `api.monEmetteur().labels` ; `emetteur_labels.<colonne>` | oui (sauf `id`, `justificatif_chemin`) | copie des seules lignes retenues, et de leur fichier |
| `sous_traitants[].id`, `.raison_sociale`, `.siret`, `.label_detient`, `.label_categories`, `.label_valide_jusquau`, `.label_justificatif_chemin` | `api.monEmetteur().sousTraitants` ; `emetteur_sous_traitants.<colonne>` | oui (sauf `id`, `label_justificatif_chemin`) | idem |
| `preuve_tva.declaration_texte` | `api.monEmetteur().preuveTva` (la lecture gagne la colonne) ; `preuves_tva.declaration_texte` | non (la provenance ne s'imprime jamais) | copie |

**Les listes ne gardent que ce que le devis CHOISIT** (BA7, BA3) — filtrées à la
capture par trois règles pures de `devis.js`, les mêmes que la composition et
le miroir utilisent :

- `lieuxDuDevis(devis, lieux)` : les lieux de `dechets_lieux` qui existent, dans
  l'ordre du DEVIS, sans doublon — et aucun quand la réponse est « Non » ;
- `sousTraitantsDuDevis(devis, sousTraitants)` : ceux de `energie_sous_traitants`
  qui existent, dans l'ordre du devis, sans doublon — et aucun hors « Oui » (le
  cas 222 de `cas-remise.json` garde des identifiants restés sous « Non ») ;
- `signesDuDevis(devis, labels)` : les signes dont une catégorie est un travail
  coché, dans l'ordre **`created_at, id`** — celui de l'écran et de l'export
  (`api.js:2202-2207`, LU), le même que les assurances
  (`instantane-devis.js:255-261`, LU) — parce que `etatsDesTravaux` choisit le
  PREMIER signe à date de fin égale : un autre ordre nommerait un autre signe
  que l'écran (BA7, CT18). `created_at` sert au tri et n'entre pas dans
  l'instantané.

Un signe ou un sous-traitant qui ne sert à rien ne s'imprime de toute façon
pas ; le filtre ne change aucune phrase (la parité le prouve, B.12), mais il
empêche 2c-3a de figer sur un devis des entreprises et des fichiers que ce devis
ne nomme pas. **2c-3a ne copiera que les fichiers des lignes retenues.**

**L'appartenance est au LECTEUR** (BA3) : l'instantané ne garde aucun `pro_id` ;
ses listes ne contiennent que les lignes de l'entreprise PARCE QUE le lecteur les
filtre — la RLS et `.eq('pro_id', …)` au téléphone (LU `api.js:2196-2209`) ;
un `pro_id = v_pro` explicite dans la lecture de 2c-3a (le contrat écrit pour 2c,
A-FAIRE l.4495-4501 et 4808-4816, LU). Les cas de `cas-remise.json` portent EXPRÈS
des lignes d'un autre artisan (11 cas, MESURÉ ce soir : 116, 117, 118, 157, 158,
160, 175, 202, 203, 221, 222) : `docDuCasRemise` les FILTRE par
`k.devis.proId` AVANT de composer, et le cas 116 rend bien
`devis_attestation` (§4.1).

**Pas ajoutés, et pourquoi** : `pour_qui` brut (la composition ne lit que la
réponse valable) ; `source`, `quote_request_id`, `sos_request_id` (D4-c) ;
`created_at` des listes (trié à la capture).

**Les lectures** : `lireLApercu` (`SaisieDevisScreen.js:2303-2315`) passe
`lieux`, `labels`, `sousTraitants`, que `monEmetteur` lit déjà
(`api.js:2196-2256`) ; `monEmetteurSupabase` ajoute `declaration_texte` à la
lecture de `preuves_tva`, le repli 42703 gardé ; `apercu-exemples.js` passe ce
que `fabriquerEmetteurDemo` fabrique. `ENTREES` (`instantane-devis.js:186-188`)
gagne les trois listes, OBLIGATOIRES (une clé oubliée lève).

**Une liste `null`** (BA11, EC14) — **`null` ne vient QUE d'une table absente**
(une base pas encore migrée, ou le cache de PostgREST pas encore rechargé) ;
toute autre erreur de lecture LÈVE, et passe par l'erreur de lecture qui existe
(`api.js:2235-2256`, LU). Quand le devis en a besoin (`listesNecessaires` :
déchets non « Non » pour `lieux` ; travaux cochés et client concerné pour
`labels` et `sousTraitants`), la COMPOSITION rend `{ ok: false, raison:
'liste_non_lue', liste }` et la SÉANCE la traite comme une raison nommée (à côté
de `devis_absent` et `regime_contradictoire`, LU `etapes-apercu.js:345-351`) :
« [lecture de « Mon entreprise »] Opus ne connaît pas encore vos lieux de dépôt :
la base n’est pas à jour. L’aperçu ne peut pas dire où iront les déchets. »
(et ses deux sœurs), avec le bouton **« Revenir au devis »** — « Réessayer »
échouerait à l'identique. Jamais un bloc deviné (D17).

### 3.17 Les versions — en deux temps, et B.15 resserré (CT1)

`VERSION_INSTANTANE` 1 → 2, `VERSIONS_DU_RENDU` ; `VERSION_COMPOSITION` 1 → 2 ;
`VERSION_GABARIT` 1 → 2 ; `champs-instantane.json` « 2 » ; `VERSION_MENTIONS =
'2026-11-29'` (dans `mentions-devis.js`).

**Le défaut du v1** (CT1, LU `verifier-apercu.mjs:4385-4410`) : B.15 pardonne un
cas dont les DONNÉES changent (`a.donnees !== b.donnees` → « permis »), et
n'interdit un changement de document que si l'instantané ET la composition
gardent leur version. Or `devisBrut` gagne des colonnes (les données de tous les
cas changent) et l'instantané monte : sous D27 du v1, aucun des 284 cas n'aurait
plus pu être refusé, et S59 (`VERSION_COMPOSITION` laissée à 1) aurait été vert.

**Ce qui change** :

1. **B.15 resserré, en le disant** : un DOCUMENT changé exige
   `VERSION_COMPOSITION` montée, quelle que soit la version de l'instantané ;
   une PAGE changée exige la composition, le gabarit ou les polices montés.
2. **Les données des cas anciens ne changent pas** : `donnees` s'écrit sans les
   champs NOUVEAUX quand ils sont vides (les cas anciens les ont vides) ; seuls
   les cas nouveaux les portent.
3. **La construction en deux temps** (§1.4) : TEMPS 1, l'instantané et les
   lectures avec `VERSION_INSTANTANE` = 2 et la composition et le gabarit à 1 —
   B.15 doit montrer **zéro document changé** (la preuve que les champs nouveaux
   sont inertes) ; TEMPS 2, la composition et le gabarit à 2, `--figer`, diff
   relu. Au temps 2, TOUS les documents changent (chaque page gagne au moins les
   signatures) : c'est B.12 qui juge leur contenu, pas B.15.
4. **A.6 écrit `VERSION_COMPOSITION === 2` en dur** (et `VERSION_INSTANTANE ===
   2`, `VERSION_GABARIT === 2`) : la recopie seule ne prouvait rien.
5. S59 est rejoué après (1) : il doit être refusé.

---

## 4. La liste « Pour le remettre », et la migration

### 4.1 Où chaque point se voit sur la page (`PLACES_DES_MOTIFS`)

Aujourd'hui trois places (`devis.js:4511-4555`, LU) : `page` (27 clés : B.3 les
écrit, `verifier-apercu.mjs:894-898`, MESURÉ — le v1 disait 23), `pas_encore`
(15), `pas_d_apercu` (1). Après 2c-2 (D18) :

| place | sens | clés |
|---|---|---|
| `page` (38) | un marqueur à sa place dans la page | les 27 de 2c-1 ; **plus dix qui passent** : `devis_acompte_signature` (§3.6), `devis_decennale`, `devis_attestation_date`, `devis_attestation` (§3.11), `devis_dechets`, `devis_dechets_rubriques` (§3.9), `devis_energie`, `devis_energie_mentions`, `devis_energie_mentions_prudence` (§3.10), `devis_taux_reduit_neuf` (un marqueur SUR chaque ligne fautive : « [à compléter : un taux réduit sur un bâtiment neuf — voyez « Le chantier »] ») ; **plus une nouvelle**, `devis_chantier_neuf` (la place du §3.14) |
| `hors_page` (4) | se règle dans Opus, ne s'imprime jamais | `devis_pour_qui`, `devis_acompte_ramene`, `devis_reduction_ramenee`, `entreprise_ancienne` |
| `pas_encore` (1) | une mention que la page DEVRA porter et ne sait pas encore écrire | `conso_profession_reglementee` (R. 111-2 6° ; sa phrase dit « Opus les imprimerait », DR18) |
| `pas_d_apercu` (1) | pas d'aperçu du tout | `devis_taux_franchise` |

44 clés en tout (23 du devis, 21 de l'entreprise), MESURÉ par le compte des
listes. `compterLesPlaces` rend `{ page, horsPage, pasEncore }` ; une clé
inconnue compte `pas_encore` (comme aujourd'hui : une application en retard sur
la base ne doit pas taire un point qu'elle ne connaît pas).

**B.3 et B.4** les tiennent. **`docDuCasRemise`** (`verifier-apercu.mjs:919-928`)
passe désormais `k.assurances`, `k.lieux`, `k.labels`, `k.sousTraitants` —
**FILTRÉS par `k.devis.proId` avant de composer** (BA3 ; la RLS et le
`.eq('pro_id')` du téléphone, rejoués) — et COMPLÈTE leurs noms par un fabricant
fixe (`cas-remise.json` ne porte que les colonnes de la règle). **Un cas le
prouve** : le cas 116 (la seule décennale valable est celle d'un AUTRE artisan)
compose avec le marqueur `devis_attestation`, jamais avec « à joindre » ; sans le
filtre, `etatDeLAttestation` laisserait passer une ligne sans `pro_id`
(`devis.js:4850-4855`, LU), et la page dirait le contraire de la liste.

### 4.2 Le rang 15, `devis_chantier_neuf`, et son couple avec le rang 10 (Q2, A ; D19)

**Base** (`motifs_refus_remise`, 49.9) :

- `declare v_neuf_conso boolean;` et `d.chantier_neuf_conso` dans la lecture
  nommée du devis (la colonne existe, MESURÉ ce soir sur la vraie base) ;
- **le rang 10 et le rang 15 sont écrits ENSEMBLE**, avec un commentaire qui le
  dit (« le rang 10 se tait sur un neuf PARCE QUE le rang 15 sort ; qui retire
  l'un remet l'autre », BA8) : la condition du rang 10 gagne `and v_neuf_conso
  is not true` (`schema.sql:16409-16412`, LU) ;
- le rang 15 s'insère **APRÈS le `end if;` de la ligne 16503** — celui qui ferme
  le bloc « `if v_valable is null or v_valable in ('consommateur',
  'non_professionnel')` » —, **jamais après celui de la ligne 16502**, intérieur
  au rang 14 : posé là, il ne sortirait jamais pour « professionnel » ni pour la
  petite entreprise hors de son activité (MESURÉ ce soir, BA4) ;
- **sans `ligne_id := null;` dans le bloc** : l'affectation est déjà faite après
  la boucle du rang 3 (`:16367`, LU), et la lecture des motifs par
  `verifier-devis` (`/rang := (\d+); cle := '(\w+)'; nature := '(\w+)';(?:
  ligne_id := v_ligne;)? phrase := …/`, `:9459`, LU) ne verrait pas un motif écrit
  avec elle (elle en compterait 22, pas 23) (BA4) :

```
if v_neuf_conso is true then
  rang := 15; cle := 'devis_chantier_neuf'; nature := 'prudence';
  phrase := 'Ce devis ne se remettra pas : pour un bâtiment neuf, le code de la construction peut imposer dix jours de rétractation, sans versement ni promesse de versement. Opus ne sait pas encore l’écrire.';
  return next;
end if;
```

  — **194 caractères** (MESURÉ ce soir sur la phrase exacte,
  `…/2c-2/v2-longueurs.mjs`), sous la borne de 200 (cas 24) ; aucun
  chiffre (« dix » en lettres), aucune apostrophe droite, aucune insécable, aucune
  barre oblique inverse ; terminée par un point ; une prudence qui ne cite pas
  « La loi le demande ». **Elle dit ce que le point attend** (le devis ne se
  remettra pas) et pourquoi, avec « promesse de versement » (L. 271-2 punit aussi
  « un engagement de versement », LU) (DR23, BA14) ;
- pour TOUTES les réponses « à quel titre », le vide compris ; il ne lit que des
  faits du DEVIS (D4-c tient) ;
- les commentaires qui deviennent faux : l'en-tête de 49.9 (« la fonction ne lit
  plus cette réponse », `:15904-15905`, `:16399-16402`) et celui de la fonction
  (« rangs 1 à 14 », `:16544`) ;
- **`FORME_MOTIFS_REFUS_REMISE`** (`verifier-devis.mjs:9382-9389`, LU), la forme
  ENTIÈRE du corps figée dans `verifier-devis` : elle change, en le disant (BA4).

**La garde qui rougira, et c'est voulu** : l'essai 49-remise, cas 14 c, range
`chantier_neuf_conso` parmi les MOTS INTERDITS du corps (`:1379`, `:1403`, LU).
Elle se rouvre EN LE DISANT.

**Miroir** (`devis.js`) : `MOTIFS_DEVIS` ; **`rang10Sort({ devis, lignes })`**
(NOUVEAU, BA16) — « à la signature », un acompte, `signaturePermise` fausse, et
`chantierNeufConso !== true` — lue par `motifsDeRemise` ET par la composition
(le marqueur de §3.6) : une seule écriture, au lieu de trois ; `PLACES_DES_MOTIFS`
(`page`) ; `ENDROIT_DU_MOTIF` (« Le chantier ») ; `CHAMP_DU_MOTIF` ;
**`actionDuPoint` rend `null`** pour ce point (aucun bouton : ce n'est pas une
réponse à changer ; `actionDuPoint` sait déjà rendre `null`, LU `devis.js:6375-6385`).
`CONTRAT_B2` : **23 clés sur 15 rangs** ; 514 motifs au plus — toujours trois
chiffres.

**Les deux vérifications de `verifier-devis` qui disent l'inverse** (CT2, LU
`verifier-devis.mjs:12481-12539`) :

- **« a. »** exige « vingt-deux clés sur quatorze rangs » : 23 et 15 ;
- **« b. »** exige, sur 162 combinaisons, « le rang 10 se tait ⇔
  `signaturePermise` » ET « le bâtiment neuf ne la change JAMAIS ». Avec le rang
  10 tu sur un neuf (et `signaturePermise` inchangée, R1 tenue), chaque
  combinaison consommateur / neuf / non tout urgent serait une incohérence. Elle
  devient, en le décidant : « le rang 10 sort ⇔ acompte « à la signature » ∧
  ¬`signaturePermise` ∧ ¬neuf ; sur un neuf, le rang 15, jamais le rang 10 ; et
  `signaturePermise` ne lit toujours pas le neuf » — avec une contre-épreuve qui
  remet l'ancienne condition et rougit.

**Les cas qui changent** dans `cas-remise.json` (237 cas, MESURÉ) : ceux où
`chantierNeufConso` est vrai — 84, 93, 123, 124, 125 (MESURÉ par l'agent
« base »). 84 gagne le rang 15 ; 93 et 125 perdent le rang 10 et gagnent le 15 ;
123 et 124 gagnent le 15. **Leurs NOMS, qui disent « le rang 10 » et « permis »,
sont récrits** (CT2). La garde R1 du générateur
(`generer-cas-remise.mjs:1162-1173`, gardes `professionnel_neuf` et
`urgence_prive_neuf`) devient « neuf ⇒ le rang 15 et JAMAIS le rang 10 »
(BA8). **Cas nouveaux, à la FIN** : le rang 15 SEUL pour chacune des cinq
réponses ; neuf + acompte « Dès le 8e jour » ; neuf + « à la signature » +
professionnel ; neuf « Non » et vide avec « à la signature » (le rang 10 n'a pas
bougé) ; D4-c. `CLES_DU_DEVIS` gagne la clé ; le décor `COMPLET` tait le rang 15.
La commande de régénération est écrite (§8.3).

**Si Q2 est B** (seulement avec un acompte) : la condition devient `v_neuf_conso
is true and (v_acompte_pct is not null or v_acompte_eur is not null)` ; le rang
10 se tait sur le neuf par la MÊME condition ; un devis neuf sans acompte
s'imprime sans bloc ni place. **Si Q2 est C** : ni rang 15, ni place, **et le
rang 10 RESTE sur le neuf** (R1) : alors aucune migration (§4.6, BA8).

### 4.3 Le motif de l'entreprise « modalités à la signature » — ABANDONNÉ (BA1)

Le v1 recommandait un motif BLOQUANT dans `emetteur_incomplet()`. **Mesuré ce
soir** (`…/v2-det.mjs`, le détecteur du dépôt à HEAD) :

| phrase | `parleDUnPaiementALaSignature` |
|---|---|
| « Aucun paiement à la signature : le solde à la réception des travaux. » | `true` |
| « Rien n’est dû à la commande. » | `true` |
| « Pas d’acompte à la signature du devis. » | `true` |
| « Acompte versé dès l’acceptation des travaux par le maître de l’ouvrage, pour un professionnel uniquement. » | `true` |
| « Paiement au plus tôt le 8e jour après la signature. » | `false` |

Le détecteur ne lit pas la négation. Posé au niveau de l'ENTREPRISE, le motif
aurait arrêté TOUS ses devis à un particulier, rendu « Mon entreprise »
incomplète, et demandé de retirer une formule JUSTE — y compris de ses devis à
des professionnels, où elle est licite. Le projet avait déjà retiré une version
bloquante de ce détecteur pour la même raison (`emetteur.js:1890-1896`, LU).

**Ce qui reste** : l'avis de « Mon entreprise » et de l'aperçu (`avisEcran`), tel
quel ; aucune migration d'`emetteur_incomplet()` ; aucun changement du détecteur
JavaScript (donc ni table de classes engendrée, ni parité JS / SQL à tenir —
BA5, CT16 sont sans objet) ; la page porte la formule de l'artisan et la phrase
des sept jours (§3.6). **A-FAIRE (« Pour 2c », J10, LU) demandait une décision
avant 2c** : elle est prise ici, par la mesure, et dite au propriétaire (§2.3) ;
si un jour un refus est voulu, il se construit sur un détecteur qui sait lire
« aucun », « pas de », « rien », et se décide avec le juriste avant 2c-3.

### 4.4 Ce qui n'entre PAS dans la liste

- « un délai ou un lieu sans lettre ni chiffre » (D21) ;
- J-D3 et J-D4 : un AVIS au plus (D26) ;
- les trois avis nouveaux (photovoltaïque, devis mixte, urgence hors domicile)
  ne bloquent rien ;
- le refus de remise à une personne qui a bloqué l'artisan (OP028) : 2c-3.

### 4.5 L'essai `essais-section-49-remise.sql` (BA5)

- **cas 14 c** : le mot `chantier_neuf_conso` rouvert, en le disant ;
- **cas 17** (`:1579-1610`, LU) : à la génération 10 (`chantier_neuf_conso =
  true`), l'attendu `devis_taux_sans_tva,conso_tva_intra` devient
  `devis_taux_sans_tva,devis_chantier_neuf,conso_tva_intra` ;
- **cas 20, ligne 51** (`:1876`) : consommateur + neuf + à la signature — la clé
  change (rang 15 au lieu du rang 10) ;
- **cas 24** (« LES QUATORZE RANGS À LA FOIS », `:2109`) : **il garde ses
  quatorze rangs** — quinze à la fois sont IMPOSSIBLES, les rangs 10 et 15
  s'excluent —, son contrat devient `vingt_trois_cles_quinze_rangs`, et une
  VARIANTE neuve rend `1,…,9,11,…,15` ;
- **un cas NOUVEAU, le 28** : le rang 15 allumé et éteint par le chemin d'un
  client (neuf Oui / Non / vide, chaque réponse « à quel titre », un acompte posé
  puis retiré, tout urgent), le rang 10 muet sur le neuf, D4-c ;
- **le compteur devient le cas 29** (il était le 28, `:3162-3167`, LU) et vient
  EN DERNIER : un cas posé après lui ne serait pas compté ; `VALEURS_ANNONCEES`
  (472, `:345`) mis à jour ;
- aucune erreur nouvelle (aucune contrainte) ; puis `npm run essais-sql --
  --figer essais-section-49-remise parite-cas-remise`, diff relu ;
  `npm run essais-sql -- --comme-github` avant l'envoi.
- `essais-section-46.sql` ne change pas (§4.3).

### 4.6 La migration — construite, simulée, gardée

| quoi | comment |
|---|---|
| **imitation** | `git show c3e3801:supabase/schema.sql` (md5 `19f3bbab…`, identique à HEAD) ; sur la vraie base, le corps de `motifs_refus_remise` a le md5 `dfb2f516a9263503d3d52db5ff81a23f` (MESURÉ ce soir, égal à la simulation de l'agent « base ») |
| **contenu** (Q2 A ou B) | `set local lock_timeout = '5s'` ; `create or replace function public.motifs_refus_remise(uuid)`, ses droits (`revoke all … from public, anon; grant execute … to authenticated`), son `comment` ; le balayage de la section 43 en dernier. Chaque morceau PRIS dans le `schema.sql` de l'arbre par un script |
| **Q2 C** | **aucune migration** : ni rang 15, et le rang 10 ne change pas (R1). Le v1 disait « Q2 B et Q3 C : aucune migration » en oubliant que le rang 10 change avec le rang 15 (BA8) |
| **interdits** | aucun ordre qui commence par `drop`, `delete` ou `truncate` ; aucune barre oblique inverse ; aucune signature changée |
| **taille** | ≈ 23 Ko (DÉDUIT de la taille du corps) : un seul appel |
| **verrous** | aucun verrou de table (une fonction `plpgsql` se remplace sans en prendre, DÉDUIT ; cas 14 d) ; Opus fermé quand même, 0 requête active relevée juste avant |
| **garde** | un bloc `do` qui compare le md5 du texte reçu à celui du fichier simulé et n'exécute RIEN s'il diffère ; contre-épreuves |
| **simulée deux fois** | sur l'imitation avec données : l'empreinte du catalogue = une base neuve au schéma de l'arbre ; seules les lignes de la fonction changent ; aucune ligne réécrite ; les essais identiques |
| **relevé avant, après** | md5 du corps, droits (`postgres`, `authenticated`, `service_role` ; rien pour `anon` — MESURÉ ce soir avant : `{postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}`), commentaire ; comptes et `max(modifie_le)`, `max(generation)` inchangés ; **aucun « Oui » au neuf sur les trois brouillons** (MESURÉ ce soir : 0 et 0) — le rôle de lecture ne peut pas appeler la fonction (42501, voulu) : on le DÉDUIT de la forme et on le dit ainsi (BA9) |
| **ordre** | la base d'abord, puis `git pull` (D28) |

**L'essai sur la vraie base, après la migration** (BA9), par le chemin de
l'application, avec un artisan JETABLE (les preuves SIRET `essai` déjà en base) :
le rang 15 allumé (« Oui » au neuf) puis éteint (« Non ») ; pour chaque réponse
« à quel titre », la nature ; le rang 10 muet sur le neuf, et revenu sur « Non »
avec « à la signature » et un acompte ; « professionnel » et la petite entreprise
hors de son activité gardent le rang 15 ; **à chaque pas, la liste de la base
comparée à `motifsDeRemise`, et l'EMPREINTE (sha256) des deux listes écrite au
journal** — la leçon de 2b-6, où un booléen « identiques » ne se relisait pas.
Le compte jetable supprimé par le chemin de l'application. (Les essais du
détecteur sur la vraie base, prévus au v1, n'ont plus d'objet : §4.3.)

---

## 5. Les textes figés, et ce qui les tient

### 5.1 `src/data/mentions-devis.js` (nouveau, n'importe rien) — les seuls textes IMPRIMÉS

```
export const VERSION_MENTIONS = '2026-11-29';                  // la date de lecture des sources
export const REPRODUITS = { avisType, formulaire, piecesRemplacees, certification10, certification55 }  // DÉJÀ normalisés (D7)
export const OPUS = { … }                                      // les rédactions d'Opus (§3), annexe A
export const PAIRES = { avisType: [ … ], formulaire: [ … ] }    // les substitutions, sous forme NORMALISÉE, et leur genre (donnée | passage officiel)
export const MARQUEURS_DROIT = { … }                           // annexe A.1.16
export const TYPES_INSTALLATION_IMPRIMES = [ … ]               // §3.9
export const MENTION_FRANCHISE = 'TVA non applicable, article 293 B du CGI';
export function commeImprime(source) { … }                     // la normalisation D7, et elle seule
```

Tout est gelé (`Object.freeze`). Aucune séquence `\u…` ; les insécables, s'il en
faut, par `String.fromCharCode` ; après avoir écrit une barre oblique inverse,
on relit les OCTETS (`od -c`). **`SOURCES` et `MENTIONS_OBLIGATOIRES` n'y sont
pas** (EC17, CT3) : ils ne s'impriment pas, ils vivent dans `scripts/donnees/`.

**`commeImprime`** — la normalisation D7, écrite UNE fois :

| source | imprimé |
|---|---|
| `'` (U+0027) | `’` (U+2019) |
| `" x "` (guillemets droits) | `« x »` — **les espaces de la source gardées telles quelles** |
| `“…”` (U+201C, U+201D) | `« … »`, les espaces gardées |
| **toute espace** (U+0020, U+00A0…) | **inchangée** (le v1 changeait l'espace avant « : ; ? ! » en U+00A0 ; la page de 2c-1 et les trois annexes LEGI ont une espace ordinaire — MESURÉ ce soir : 142 sur 142 dans `document-devis.js`, 17 + 1, 39 + 23, 3 + 1 + 2 dans les annexes ; le BOFiP a ses U+00A0 avant « % », qui restent) |
| tout le reste — lettres (« A l’attention » sans accent), chiffres, ponctuation, « (*) », points de suspension | inchangé |

**L'ordre** (CT9) : la source est d'abord normalisée, PUIS les paires (écrites
sous leur forme normalisée) s'appliquent ; un cas le prouve (une paire qui porte
« ’ »). **Une vérification lit le TEXTE EXTRAIT de chaque page** et y tient la
règle : avant « : ; ? ! » et dans « » de ce qu'écrit Opus, l'espace ordinaire ;
dans un texte reproduit, celle de sa source.

**Une paire de substitution est une DONNÉE** (un nom, une adresse, un téléphone)
**ou un passage OFFICIEL** que l'instruction ordonne d'insérer (le (1) a), le
(6)) — et rien d'autre ; toute autre substitution ferait du texte une rédaction
d'Opus, rangée dans `OPUS` (DR22). Le genre de chaque paire est écrit, et
`verifier-mentions` le juge.

### 5.2 `scripts/donnees/` — les sources, la liste, la grille, les mots

| fichier | contenu |
|---|---|
| `mentions-sources.json` | pour chaque texte REPRODUIT et chaque article CITÉ par la liste : l'identifiant, le titre, la version, le TEXTE exact (un paragraphe par ligne) et son SHA-256 — **recette écrite** : les lignes jointes par `\n`, sans espace finale (celle de l'en-tête des fichiers `…/textes/*-XML-brut.txt`, LU) ; **la provenance vraie** (CT12) : « index LEGI (archive du 08/11/2026 + quotidiennes jusqu'au 16/11), puis les quotidiennes du 16 au 28/11 balayées : aucune ne touche les trois annexes ; 293 E revu IDENTIQUE » (`…/sorties/surveillance-16-28.txt`, LU ce soir) — et non « LEGI_20261128-212330 » comme le disait le v1 ; le BOFiP : le jeu « bofip-vigueur » mis à jour le 26/11 |
| `mentions-obligatoires.mjs` | `MENTIONS_OBLIGATOIRES` (annexe B), avec ses citations VERBATIM |
| `grille-2c-2.json` | la grille du §3.0, en toutes lettres : pour chaque bloc et chaque réponse, `loi`, `prudence`, `regle_opus` ou `aucun` |
| `mots-interdits.mjs` | la liste UNIQUE des mots interdits (« artisan », « vérifi… », « certifi… », « agréé », « garanti… », « registre » hors RCS/RNE, « signé électroniquement », « signature électronique », les clauses de juridiction, « TVA 0 % », « joint(e) à ce devis », « annexé à ce devis »), avec UNE frontière de mot (`(?<![\p{L}\p{N}_])…(?![\p{L}\p{N}_])`, celle de B.14, LU `verifier-apercu.mjs:1400-1427`) et des exceptions NOMMÉES, chacune avec sa contre-épreuve : `PREFIXE_A_VENIR` (la place du neuf), le titre de la certification, les deux modèles de certification, les trois « … payable(s) à la signature du devis. », « Retenue de garantie » |

Le script qui tire `mentions-sources.json` de LEGI (`scripts/extraire-mentions-sources.mjs`)
est commité, même s'il ne tourne pas en CI (les archives LEGI ne sont pas dans le
dépôt) : on sait comment le fichier a été fait (CT12).

### 5.3 `MENTIONS_OBLIGATOIRES` — écrite depuis le dossier, avec un compte en dur

Une entrée par obligation DISTINCTE :

| champ | ce qu'il contient |
|---|---|
| `cle` | `retractation_information` |
| `source` | `{ texte, article, identifiant }` |
| `citation` | les mots du texte, VERBATIM — une sous-chaîne exacte de `mentions-sources.json` ; ou `null` pour une entrée d'une liste FERMÉE écrite (les décisions du propriétaire, comme la nature de l'acompte, CT4) |
| `cas` | les listes du PLAN qui la portent |
| `qui` | le sous-ensemble des cinq réponses pour lesquelles elle s'imprime |
| `quand` | un prédicat d'une liste FERMÉE : `toujours`, `remise`, `reel`, `reelTaux10`, `reelTaux55`, `avis`, `formulaire`, `phraseUrgence`, `septJours`, `pieces`, `energie`, `retenue`, `dechets`, `decennale`, `franchise`, `acompte`, `placeNeuf`, `garantieEcrite`, `reglementee` |
| `ou` | la clé du document où elle s'imprime, ou `aucun` (elle ne s'imprime pas encore : `reglementee`, `remise`) |
| `temoin` | la sous-chaîne (ou le marqueur) qui PROUVE la mention à sa clé `ou` — cherchée par le point 6 (« apparaît à sa clé » ne prouvait rien quand quatre entrées partagent `conditions`, CT4) |
| `faits` | les chemins de l'instantané qu'elle lit — chacun présent dans `champs-instantane.json` |
| `bloque` | les clés de « Pour le remettre » qui la gardent — chacune présente dans `MOTIFS_DEVIS` ou `MOTIFS` |
| `nature` | UNE nature PAR RÉPONSE, `{ C, N, H, P, V }`, chacune `loi`, `prudence`, `regle_opus` ou `aucun` — jugée contre la grille |

La liste de départ est à l'annexe B (**38 entrées**). Le compte se FIXE à la
construction et ne se déplace que dans un commit qui dit pourquoi.

### 5.4 `scripts/verifier-mentions.mjs` — le 60e contrôle

Il importe `mentions-devis.js` et les données de `scripts/donnees/`, lit
`champs-instantane.json`, FAIT TOURNER la composition, et vérifie, dans l'ordre :

1. **le compte** : `MENTIONS_OBLIGATOIRES.length === MENTIONS_ATTENDUES`, en dur ;
2. chaque entrée a ses onze champs ; une `citation` sous-chaîne exacte de sa
   source, ou `null` dans la liste fermée écrite ; des `faits` présents ; des
   `bloque` présents ; un `quand` et un `ou` des listes fermées ; ses natures
   ÉGALES à la grille ;
3. **chaque source** : le SHA-256 de son texte égale celui qu'elle annonce, ET
   **celui qu'écrit EN DUR le contrôle** pour les trois textes reproduits
   (`b3cf051a88ba4a8243b8be8de260eba4f87f0a489a02334af4aef3f49f0189ca` le
   formulaire, `3e1597cba0b6934e03dababc4d54a6513049aea074cba1a6b51345284a0f1c92`
   l'annexe 2, `3ff122b3e417272d5499e93e417f34757062c8f6bcfddb82a6e4b192d9f3b74f`
   l'avis type — LU dans les en-têtes, indépendants du dépôt) : une réécriture
   du texte ET de son SHA dans le fichier rougit (CT12) ;
4. **chaque texte reproduit** = `commeImprime(source)` avec ses paires, et rien
   d'autre — et une copie EN TOUTES LETTRES du texte imprimé est dans le
   contrôle ; chaque paire a son genre (donnée ou passage officiel) ;
5. **chaque rédaction d'Opus** est comparée en toutes lettres à sa copie ; aucune
   ne contient un mot de `mots-interdits.mjs` hors des exceptions nommées (la
   MÊME liste que B.14, CT6) ; la même chose pour `TYPES_INSTALLATION_IMPRIMES`
   et `MARQUEURS_DROIT` ;
6. **la présence dans les deux sens**, sur un PLAN DE CAS (CT8) : chaque entrée
   apparaît dans le document composé (son `temoin` à sa clé `ou`) EXACTEMENT
   quand son `qui` et son `quand` le disent, d'après la grille — jamais d'après
   `droitsDuClient` (sinon la règle se jugerait elle-même). Le plan n'est pas le
   produit cartésien du v1 (51 840 compositions, 77 760 avec « sans acompte »,
   DÉDUIT ; `verifier-apercu` en compose 284 en 4,7 s et le délai par contrôle
   est 300 s, LU par la critique) : **un plan par PAIRES** des axes (les cinq
   réponses ; neuf Oui / Non / vide ; aucune / quelques / toutes lignes urgentes ;
   réel / franchise ; 10 % / 5,5 % / les deux / aucun — jamais avec la franchise,
   que la base refuse ; neuf TVA Oui / Non ; retenue ; acompte absent / dès le
   8e jour / à la signature ; nature acompte / arrhes / vide ; déchets Oui / Non /
   vide ; tri qui nomme une sorte + « Aucun dépôt » ; énergie cochée / non /
   photovoltaïque ; un signe valable / expiré / sans certificat ; sous-traitance
   Oui / Non / vide ; un sous-traitant complet / incomplet / expiré ; une
   déclaration « ne détient pas » ; une option ; attestation jointe / sans date /
   absente), quelques centaines de cas, **plus un cas NOMMÉ pour chaque sabotage
   du §8.2** ; **temps attendu, écrit dans le contrôle : moins de 30 s** ;
7. **chaque modèle** : le texte extrait de chaque page contient les mêmes chaînes,
   et `INVARIANTS_DE_PAGE` est tenu — un seul modèle en 2c-2.

Il est découvert par `npm run verifier` ; **`verifier-atelier` exige aussi
`controles.includes('verifier-mentions')`** (LU `verifier-atelier.mjs:277-287` :
aujourd'hui seuls `verifier-apercu` et `verifier-atelier` sont nommés, et
`NOMBRE_DE_CONTROLES` passe de 59 à 60, CT14). Ni base ni réseau.

### 5.5 Le drapeau de relecture — `src/data/legal.js` et `verifier-legal`

**Trois constantes**, à côté d'`EDITEUR` (D23) :

```
export const MENTIONS_RELUES_PAR = null;        // un RÔLE d'une liste fermée : 'avocat' | 'juriste'
export const MENTIONS_RELUES_LE = null;         // 'AAAA-MM-JJ'
export const MENTIONS_RELUES_EMPREINTE = null;  // le SHA-256 des OCTETS de ce qui a été relu
```

- **l'empreinte** (CT10, DR22) : le SHA-256 d'un JSON CANONIQUE (clés triées,
  aucune normalisation des blancs) de **tout ce qu'exporte `mentions-devis.js`**
  (`REPRODUITS`, `OPUS`, `PAIRES`, `MARQUEURS_DROIT`, `TYPES_INSTALLATION_IMPRIMES`,
  `MENTION_FRANCHISE`, le texte source de `commeImprime`), **de la grille** et de
  **`MENTIONS_OBLIGATOIRES`** ; écrite UNE fois, dans `verifier-legal` — jamais
  l'empreinte existante, qui normalise `\s+` (`verifier-legal.mjs:2305`, LU) ;
- **toujours vérifié, même en essai** : les trois vides ou remplis ensemble ; le
  rôle dans la liste fermée ; la date bien formée, pas dans le futur (la borne
  « pas avant `VERSION_MENTIONS` » du v1 ne gardait rien de plus : retirée) ;
  l'empreinte ÉGALE à celle calculée — **un drapeau périmé rougit** ;
- **hors essai** : les trois remplis, avec la phrase « aucun programme ne peut
  savoir si une liste de mentions légales est complète … » ;
- **la règle est une fonction pure**, `fautesDeRelecture({ statut, relecture,
  empreinte, aujourdhui })`, appelée avec les vraies valeurs ET éprouvée sur des
  entrées fabriquées — et **un sabotage où l'appel RÉEL passe `'essai'` en dur
  au lieu de `STATUT` est refusé** (CT10) ;
- il garde le passage de `STATUT`, pas la remise ; `legal.js` ne change aucun
  texte en 2c-2 (D33).

### 5.6 B.14 — les mots, ce qui s'ouvre et ce qui se ferme (`verifier-apercu.mjs:1375-1500`, LU)

| règle | changement |
|---|---|
| la liste | celle de `scripts/donnees/mots-interdits.mjs`, importée (CT6, CT19) — plus aucune copie dans B.14 ni dans `verifier-mentions` |
| ce qu'il lit | les textes de la page, et **`REPRODUITS` et `OPUS` par l'objet exporté** — jamais une expression sur le texte du fichier, jamais les sources ni les citations, qui ne sont plus dans `src/` (CT3) ; contre-épreuve : une source qui contient « garantie » et « registre » ne rougit pas, un `OPUS.x` qui les contient rougit |
| « certifié » | exception NOMMÉE : les deux modèles de certification, EXACTS, et le titre « Certification du client pour le taux réduit de TVA » |
| « à la signature » | exception NOMMÉE : les trois « … payable(s) à la signature du devis. » ; **le marqueur du rang 10 ne la contient plus** (§3.6, CT5) — un cas qui le pose passe, une contre-épreuve qui recopie « à la signature » hors des trois phrases rougit |
| « garanti(e)(s) » | « Retenue de garantie » nommé ; « garantit » ne correspond pas (MESURÉ par le v1) ; la page dit « assurance décennale », jamais « garantie décennale » |
| « Opus » | l'exception `PREFIXE_A_VENIR`, pour la seule place du bâtiment neuf |
| DATE | `dateAutorisee` gagne le CHEMIN `energie` (les fins de validité) |
| `saisiesDe` | masque aussi les champs TAPÉS nouveaux (raison sociale et libellé d'un lieu, organisme, intitulé, référence d'un signe, raison sociale d'un sous-traitant) |
| **NOUVELLES** | « signé électroniquement », « signature électronique » ; une clause de juridiction (« tribunal compétent », « seul compétent », « compétence exclusive », « attribution de juridiction », « droit applicable », « loi applicable ») ; « joint(e) à ce devis », « annexé à ce devis » (DR8) |

---

## 6. L'écran

**Rien de plus à taper** si les six questions reçoivent leur recommandation
(Q3 B, Q4 B et Q5 B ajouteraient chacune un champ ; §11).

### 6.1 L'aperçu — « Ce que montre cet aperçu », un fait par phrase (EC4, D35)

- **La page porte les blocs du §3.** Le tampon numérote « Page n sur N » sans
  rien changer.
- **`pasComplet` disparaît** au profit de phrases écrites une par FAIT, chacune
  dite seulement dans son ÉTAT (`etapes-apercu.js`, règle pure, H.2) :

| fait | phrase | quand |
|---|---|---|
| le numéro et la date | « Le numéro et la date du devis se poseront quand vous le remettrez. » | un vrai devis (jamais un exemple) |
| les fichiers | « L’attestation décennale et les justificatifs ne sont pas encore joints : ils partiront avec le devis quand vous l’enverrez. » | un vrai devis dont la page porte « à joindre » ou « à annexer » |
| la présentation | « La présentation changera avec les trois modèles et votre logo ; le contenu, non. » | toujours |
| la place du neuf | « Ce qu’Opus ne sait pas encore écrire est marqué dans la page « [prochaine version d’Opus : …] ». » | la page porte la place du §3.14 |
| un exemple | « Cet exemple est inventé : il ne se remet jamais. » | un exemple |

  Le fait « la page porte la place du neuf » (et « à joindre ») **passe par la
  séance** : `apercu` gagne `faits: { exemple, aJoindre, placeNeuf }`, calculés UNE
  fois sur le document (la séance ne passe aujourd'hui que `avisEcran` et
  `places`, LU `etapes-apercu.js:353`) — `etapes-apercu.js` change au-delà du
  texte, et H.2 l'éprouve avec et sans chaque fait.
- **Le compte des points** (`compterLesPlaces`, §4.1) : « N points se voient dans
  la page, entre crochets ; M se règlent dans Opus et ne s’impriment pas ; P n’a
  pas encore de place dans la page : la liste « Pour le remettre » les dit. » — le
  renvoi à la liste GARDÉ (EC15) ; chaque morceau dit seulement s'il compte
  quelque chose.
- **Les trois refus nouveaux** (§3.16) : une raison NOMMÉE de la séance, le
  préfixe d'étape « [lecture de « Mon entreprise »] » (comme les autres,
  `SaisieDevisScreen.js:2283-2292`, LU), le bouton « Revenir au devis » (EC14).
- **`avisEcran`** : inchangé (D20).
- **« Détails de la fabrication »** : les quatre empreintes changent ; le
  propriétaire relira les nouvelles (§9).

### 6.2 La saisie — ce que les aides promettaient, et qu'elles doivent dire maintenant (D25)

| constante | aujourd'hui (LU) | après 2c-2 |
|---|---|---|
| `ECHEANCE_ACOMPTE` (`devis.js:2505-2512`) | « … aucun paiement avant le 8e jour après la signature — pas même un chèque … » | « … vous ne pouvez recevoir aucun paiement avant l’expiration d’un délai de sept jours à compter de la conclusion du contrat — le jour où vous recevez le devis signé —, pas même un chèque à encaisser plus tard ; le devis le dit à votre client. Par prudence, Opus vous conseille d’attendre le 8e jour après ce jour-là, et le lendemain du premier jour ouvrable qui suit si ce 7e jour tombe un samedi, un dimanche ou un jour férié. » (le reste inchangé) — un jour PRATIQUE, dit comme une règle d'Opus (DR16), selon Q1 |
| `ECHEANCE_ACOMPTE_PRUDENCE` (`:2551-2553`) | « … aucun paiement avant le 8e jour après la signature. » | « … avant l’expiration d’un délai de sept jours à compter de la conclusion du contrat. » |
| `AIDE_TAUX_REDUIT` (`:6475-6478`) | « … Opus imprimera la certification prévue par la loi, avec la place de signer. » | « … Le devis imprime, au-dessus des signatures, la certification proposée par l’administration, avec la place où votre client signe. Gardez le devis qu’il vous renvoie signé : sans lui, le taux normal s’applique. » (DR12) |
| `LE_LABEL.aideDeclaration` (`:8301-8302`) | « … Ce que cela change pour ses aides, Opus ne l’écrit pas encore. » | « Cochez seulement si c’est vrai : le devis le dira à votre client, avec une phrase sur ce que l’absence de label peut changer pour ses aides. » (DR19 ; jamais « ce que la loi prévoit » : la loi ne fixe pas les aides) |
| `TEXTES_SOUS_TRAITANTS.nonAide` (`emetteur.js:2214`) | idem | « Le devis le dira à votre client, avec une phrase sur ce que l’absence de label peut changer pour ses aides. » |
| la carte « Déchets », sous le coût (NOUVEAU, Q5 A) | — | « Le devis dira que ce coût est compris dans les prix de vos lignes : s’il ne l’est pas, ajoutez une ligne pour l’évacuation des déchets. » |
| `PAS_ENCORE_VERIFIE`, `AIDE_URGENCE`, `URGENCE_SI_ALLUMEE` | — | inchangées |

Ces constantes sont comparées mot pour mot par `verifier-devis` et
`verifier-emetteur`, **et épinglées par les mesures au navigateur** (EC13, LU) :
`mesure-apercu.mjs:746` (« Ce n’est pas encore le document complet »),
`mesure-devis.mjs:1925` (« avant le 8e jour après la signature »), `:5676`
(« Opus imprimera la certification prévue par la loi »), `:9957` (l'étiquette
VoiceOver qui finit par « Opus ne l’écrit pas encore. ») — chaque comparaison
change EN LE DISANT, et les deux mesures sont rejouées EN ENTIER à la
construction (elles ne sont pas dans `npm run verifier`, et `mesure-devis`
n'avait pas été rejouée après `9fcc74e` ni `55bdbcc`).

### 6.3 « Pour le remettre »

- **Rang 15** (Q2 A) : « Par prudence — Ce devis ne se remettra pas : pour un
  bâtiment neuf, … », **sans bouton** (D19). Il ne s'éteint que si l'artisan
  répond « Non » parce que ce n'en est pas un — et la carte « Le chantier » le
  dit déjà.
- Aucun motif nouveau de l'entreprise (D20).
- La phrase des mentions dues à un particulier et les gabarits de hauteur ne
  changent pas (trois chiffres).

### 6.4 Trois avis de plus sous « À vérifier » (D26, D6, D32)

Calculés au téléphone, jamais bloquants, rédactions d'Opus :

- **`avis_taux_reduit_photovoltaique`** — le photovoltaïque coché ET une ligne à
  5,5 % : « Une ligne est au taux de 5,5 % et ce devis comporte la pose de
  panneaux photovoltaïques. Aujourd’hui, la certification que le devis fait
  signer pour le 5,5 % porte sur des travaux de rénovation énergétique : le devis
  en exclut les panneaux. Vérifiez le taux de chaque ligne. » (« aujourd'hui » :
  DR17) ;
- **`avis_devis_mixte`** — une ligne urgente et une qui ne l'est pas, client
  protégé : « Ce devis mêle une réparation urgente et d’autres travaux : la
  rétractation de votre client peut alors porter sur tout le devis. Faites plutôt
  deux devis : un pour la réparation urgente, un pour le reste. » (DR5) ;
- **`avis_urgence_hors_domicile`** — une ligne urgente, et le client n'est pas un
  consommateur ou le lieu des travaux n'est pas son adresse (§3.2) (DR3).

---

## 7. La démonstration et les exemples (EC3, D34)

**La démonstration ne change pas** : « Terrasse en bois » et « Rénovation salle
de bains » sont les décors de 2b-1 à 2b-6, tenus par des contrôles (le v1 voulait
les modifier). **Tout est inventé**, et cherché absent du répertoire Sirene et de
la Base Adresse (la règle du 26/10) : le lieu, le signe et le sous-traitant de
`fabriquerEmetteurDemo` ; `apercu-exemples.js` les passe enfin à l'aperçu.

**Cinq exemples d'Opus Dev**, FABRIQUÉS dans `apercu-exemples.js` comme
« 60 lignes » l'est déjà (des FONCTIONS, rien au chargement) :

| exemple (nom à l'écran) | client | ce qu'il montre |
|---|---|---|
| « Exemple : 1 ligne » | inchangé (la Terrasse de la démonstration) | la fin d'un devis à titre privé à une ligne : environ quatre pages, le formulaire seul |
| « Exemple : 5 postes (9 lignes) » | inchangé (la Rénovation) | — (le nom exact ; le v1 disait « 5 lignes », EC3) |
| « Exemple : 60 lignes » | à titre privé (engendré) | l'énergie : un signe pour plusieurs travaux (regroupé), un travail « ne détient pas », un sous-traitant labellisé pour une partie seulement ; « Aucun dépôt » ; un acompte « à la signature » non permis (le marqueur du rang 10) ; un devis MIXTE |
| **« Exemple : tout urgent »** (NOUVEAU) | à titre privé | deux lignes urgentes : la phrase de l'urgence, le formulaire, AUCUN avis ni demande de commencer, « à la signature » permis |
| **« Exemple : bâtiment neuf »** (NOUVEAU) | à titre privé | « Oui » au bâtiment neuf, une ligne à 10 % et « Oui » à la question TVA : la place du §3.14, les marqueurs `devis_taux_reduit_neuf`, aucune certification, aucune rétractation |

`etapes-apercu.js` gagne les deux noms ; les empreintes E1, E5, E60 sont
refigées EN LE DISANT, et deux empreintes nouvelles (Eu, En) s'y ajoutent.

**Les PDF de données** (`npm run generer-pdf-apercu`) sont refaits : E.1 « une
page pour une ligne » TOMBERA (le formulaire et les blocs) ; **« < 60 Ko » ne
tombe pas forcément** (la simulation de la critique à soixante lignes fait
52 239 octets, MESURÉ) — on n'écrit d'avance que la chute de la première borne
(EC20) ; les bornes neuves, dites « de Chromium », s'écrivent en le décidant ;
H.6 (`pdf-temoin.js`, 34 459 octets aujourd'hui, MESURÉ) suit.

---

## 8. Les contrôles et les sabotages

### 8.1 Les contrôles qui changent, en le décidant

| contrôle | section | ce qui change |
|---|---|---|
| `verifier-apercu` | A.1 (`:521-555`) | 146 chemins ; les trois listes dans la liste en dur des tables ; `imprime` d'une forme FERMÉE (`oui`, `non`, `oui (…)`, `non (…)`) (CT11) ; des cas avec lieux, signes, sous-traitants |
| | A.2 | le SIRET d'un sous-traitant et la raison sociale d'un lieu : des données PUBLIQUES d'entreprises |
| | A.5 | parité brut → instantané pour les trois listes, LEUR FILTRE (§3.16) et leur ordre ; `devisBrut` gagne les colonnes — **sans changer les `donnees` des cas anciens** (§3.17) |
| | A.6 (`:744-752`) | `VERSION_INSTANTANE === 2`, `VERSION_COMPOSITION === 2`, `VERSION_GABARIT === 2` EN DUR (CT1) ; la liste fermée des imports de `document-devis.js` gagne `../data/mentions-devis.js` ; **un cas à date de bord avec un signe et un sous-traitant** (fins entre 1999 et 2031) pour le déterminisme de `i.jour` (CT13 : `CAS_A` n'en avait pas) |
| | B.1 | les clés du document : moins `decompteAVenir`, `aVenir` ; plus les dix blocs ; le genre d'un élément est un TEXTE d'une liste fermée de cinq |
| | B.3 (`:890-905`) | `PAGE` (38), `HORS_PAGE` (4), `PAS_ENCORE` (1) en dur |
| | B.4 (`:930-984`) | `docDuCasRemise` FILTRE par `k.devis.proId` puis complète ; le cas 116 rend `devis_attestation` ; « les 237 cas » → le nouveau compte ; chaque marqueur nouveau a SA clé, une fois par motif ; `devis_taux_reduit_neuf` posé sur ses lignes |
| | B.7 | l'attestation échue : le marqueur sans clé de 2c-1 et `devis_attestation` ne se cumulent pas |
| | B.9 | le coût des déchets « … € HT » au réel ; hors du réel, ni HT ni TTC ni TVA |
| | **B.12** | réécrit : chaque bloc, ses conditions, d'après la GRILLE de `scripts/donnees/grille-2c-2.json` ; **la suite des GENRES de chaque bloc** (une zone retirée, un genre changé se voient, CT13) ; **« à joindre » XOR le marqueur de l'attestation** ; un lieu en double ; un sous-traitant labellisé pour une partie des travaux ; un label expiré ; deux signes de même fin (le premier dans l'ordre `created_at, id`, CT18) ; aucune place « [prochaine version d’Opus : …] » sauf celle du neuf |
| | B.12 bis | les marqueurs nouveaux et leur clé, en littéraux |
| | **B.14** | §5.6 — la liste de `mots-interdits.mjs`, lue par l'objet exporté |
| | **B.15** (`:4385-4410`) | RESSERRÉ (§3.17) ; puis `--figer`, diff relu |
| | **B.16** (NOUVEAU) | les aides cherchées dans le texte de chaque page de chaque cas — **par une liste écrite, par un parcours en PROFONDEUR des objets exportés de `devis.js` et `emetteur.js`, par la SORTIE des fonctions qui composent une aide** (appelées sur les cas du plan) ; une aide se reconnaît à une liste de marques (« vous », « votre », « vos », « votre client ») ; **un compte minimal en dur (≥ 59 aides trouvées)**, pour qu'un lecteur qui ne lit plus rien rougisse (CT15) ; « ■ », « ☒ », « ✓ », « ✔ » refusés ; aucune donnée dans les zones du formulaire ; les exemples d'un déchet cherchés pour les QUATORZE sortes (CT13 : une seule en porte, MESURÉ) |
| | C.2 (`:1922-2007`) | les poisons « chaque champ » gagnent lieux, signes, sous-traitants, le seuil monte ; **un poison INVERSE** : pour chaque chemin dont `imprime` commence par « non », une valeur reconnaissable posée dans l'instantané n'apparaît ni dans le document ni dans la page (`declaration_texte`, `chantier_neuf_conso_le`, les trois `id`, les deux chemins de justificatif) (CT11) ; `users.email` posé dans l'instantané ne sort nulle part |
| | C.3 / C.4 | `break-before: page` (et `page-break-before: always`) pour la SEULE classe `.page-a-part` ; contre-épreuve ; aucune `height` (inchangé) ; `letter-spacing` sur `.pointilles` (déjà permis, LU `:1520-1524`) |
| | **C.5** | les titres, intertitres et enveloppes ; **« le formulaire, et lui seul, porte `.page-a-part` »** (CT13) ; **les signatures jamais seules dans une enveloppe** (EC1) |
| | C.8 | Oswald reçoit les titres de bloc, écrits en dur ; « Pour l’entreprise » et « Le client » au MÊME régime (Inter gras) ; jamais « □ » ni un intertitre officiel en Oswald |
| | **C.9** | l'ordre des blocs 11 à 19 ; `INVARIANTS_DE_PAGE` pour chaque modèle (un seul en 2c-2) ; le gabarit n'écrit aucun texte |
| | E.1 (`:3028-3050`) | les PDF de données refaits ; « une page pour une ligne » tombe ; les bornes neuves dites « de Chromium » |
| | H.2 | les phrases de « Ce que montre cet aperçu », chacune avec et sans son fait (§6.1) |
| | H.4 / H.6 | les empreintes E1, E5, E60, Eu, En, le tampon, le témoin |
| | I.1 | `mentions-devis.js` dans la fermeture des imports |
| `verifier-mentions` | NOUVEAU | §5.4 |
| `verifier-devis` | **« a. »** (`:12481-12486`) | 23 clés sur 15 rangs (CT2) |
| | **« b. »** (`:12488-12539`) | réécrite (§4.2) avec sa contre-épreuve (CT2) |
| | `CONTRAT_B2` (`:9449-9477`), la lecture des motifs (`:9459-9465`) | 23 / 15 ; `motifsSql.length === 23` |
| | **`FORME_MOTIFS_REFUS_REMISE`** (`:9382-9389`) | la forme entière du corps, avec le rang 15 et le couple (BA4) |
| | la franchise, les aides mot pour mot, `FICHIERS_DE_L_APERCU` | l'import de `MENTION_FRANCHISE` ; §6.2 ; `mentions-devis.js` |
| | la porte étroite | inchangée |
| `verifier-emetteur` | `LIBELLES_IMPRIMES`, `TEXTES_SOUS_TRAITANTS.nonAide` | la franchise importée ; §6.2 ; **les 21 motifs et les 21 `case` ne changent pas** (D20) |
| `verifier-etats` | `DEVIS` | `mentions-devis.js` dans la liste des mots |
| `verifier-legal` | le drapeau | §5.5 |
| `verifier-imports` | | `mentions-devis.js` n'importe rien ; aucun fichier de `scripts/donnees/` n'est importé depuis `src/` |
| `verifier-atelier` (`:277-287`) | | `NOMBRE_DE_CONTROLES` 59 → 60, et **`controles.includes('verifier-mentions')`** (CT14) |
| `generer-cas-remise` | gardes, cas, noms | §4.2 |
| **`mesure-apercu`** (`:746`) | au navigateur, hors `npm run verifier` | les phrases de §6.1 ; les deux exemples nouveaux ; rejouée EN ENTIER (EC13) |
| **`mesure-devis`** (`:1925`, `:5676`, `:9957`) | idem | les aides de §6.2 ; rejouée EN ENTIER (EC13) |

### 8.2 Les sabotages — chacun refusé par la vérification NOMMÉE

Joués sur une COPIE (`git clone`, jamais `tar`). Pour chacun : le défaut, et la
vérification qui doit le refuser, NOMMÉE par son libellé — pas une voisine.
Le v1 en attribuait plusieurs à une vérification qui ne pouvait pas les voir
(CT13, BA12) : elles sont corrigées ici, et les vérifications qui manquaient
sont ajoutées au §8.1.

| # | le défaut remis à la main | doit être refusé par |
|---|---|---|
| S1 | un mot de l'avis type changé dans `mentions-devis.js` | `verifier-mentions` 4 |
| S2 | le même mot changé ET dans `mentions-sources.json`, son SHA recalculé | `verifier-mentions` 3 (le SHA EN DUR) |
| S3 | le SHA-256 d'une source faux | `verifier-mentions` 3 |
| S4 | « A l’attention » corrigé en « À l’attention » | `verifier-mentions` 4 |
| S5 | `commeImprime` qui retire les « (*) », ou qui change une espace | `verifier-mentions` 4 ; la vérification du texte extrait (§5.1) |
| S6 | la phrase hybride du v1 remise (deux départs du délai) | `verifier-mentions` 4 (une paire qui n'est ni une donnée ni un passage officiel) |
| S7 | « (5) » imprimé tel quel | `verifier-mentions` 4 ; B.14 |
| S8 | le formulaire sans `.page-a-part` | **C.5 « le formulaire, et lui seul, porte `.page-a-part` »** |
| S9 | `break-before: page` sur une autre classe | C.4 |
| S10 | une case « ■ » dans la demande de commencer | B.16 (les cases cochées) — la demande est une rédaction d'Opus : `verifier-mentions` 5 aussi |
| S11 | « Lu et approuvé » écrit dans la zone de signature | **B.12 « la suite des genres de chaque bloc »** et B.16 (aucune donnée dans une zone) |
| S12 | l'avis imprimé pour un client « professionnel » | B.12 ; `verifier-mentions` 6 |
| S13 | l'avis imprimé sur un devis tout urgent | B.12 ; `verifier-mentions` 6 |
| S13 bis | le formulaire ABSENT d'un devis tout urgent | B.12 ; `verifier-mentions` 6 (DR4) |
| S14 | l'avis imprimé sur un devis « Oui » au neuf | B.12 |
| S15 | la phrase de l'urgence absente d'un devis mixte | B.12 |
| S16 | la phrase mixte absente, ou dans une autre enveloppe que le premier paragraphe | B.12 ; C.5 |
| S17 | la phrase des sept jours seulement quand il y a un acompte | B.12 ; `verifier-mentions` 6 (un cas « sans acompte » dans le plan) |
| S18 | « au plus tôt le huitième jour suivant la signature » | `verifier-mentions` 5 |
| S18 bis | « Conformément à l’article L. 221-10 … » remis | `verifier-mentions` 5 |
| S19 | « payable à la signature » pour un consommateur aux lignes pas toutes urgentes | **B.12** (l'exception de B.14 est TEXTUELLE et ne connaît pas le client, CT13) |
| S20 | une échéance imprimée sur un devis « Oui » au neuf | B.12 |
| S21 | la certification du 5,5 % seule sur un devis à 10 % et 5,5 % | B.12 ; `verifier-mentions` 6 |
| S21 bis | le préfixe du photovoltaïque absent quand il est coché | B.12 ; `verifier-mentions` 6 |
| S21 ter | la certification imprimée sur un devis « Oui » à la question TVA | B.12 ; B.4 (le marqueur sur les lignes) |
| S22 | la certification en franchise | B.9 ; B.12 |
| S23 | la certification absente pour un client « professionnel » à 10 % | B.12 |
| S24 | la zone de signature retirée de la certification | **B.12 « la suite des genres »** (CT13) |
| S24 bis | titre et modèle de certification permutés | `verifier-mentions` 4 |
| S24 ter | une OPTION à 10 % qui ne fait pas sortir la certification | B.12 |
| S25 | « garantie décennale » écrit dans la ligne de l'attestation | B.14 ; `verifier-mentions` 5 |
| S26 | la ligne « … à joindre » ET le marqueur `devis_attestation` | **B.12 « à joindre XOR le marqueur »** (la ligne n'a pas de clé : B.4 ne la compte pas, CT13) |
| S26 bis | « Attestation … jointe à ce devis » imprimé | B.14 (« jointe à ce devis ») |
| S27 | la retenue avec « un an » sans « opposition » | `verifier-mentions` 5 |
| S28 | `PHRASE_RETENUE` (l'aide) imprimée | B.16 (la liste) |
| S28 bis | une aide imbriquée (`LES_DECHETS.lieux.partentAPart`) imprimée | B.16 (le parcours en profondeur) |
| S29 | un exemple d'un déchet dans le bloc, pour une sorte qui n'est pas celle de la démonstration | B.16 (les quatorze sortes) ; `verifier-devis` (T21) |
| S30 | « Dépôt de votre entreprise » dans `TYPES_INSTALLATION_IMPRIMES` | `verifier-mentions` 5 (étendu aux types, CT13) |
| S31 | un lieu ORPHELIN imprimé | B.12 ; A.5 (le filtre) |
| S32 | `lieuxDuDevis` qui ne retire plus les doublons | **B.12, un cas avec un lieu en double** (la base compte `count(distinct …)` et ne teste que `> 0` : la parité ne le voit pas, BA12) |
| S33 | « Aucun dépôt » imprimé alors que le tri nomme une sorte | B.12 (un cas NOMMÉ : tri + « Aucun dépôt ») |
| S34 | le coût des déchets ajouté au total | B.9 / la somme des lignes |
| S34 bis | « HT » sur le coût des déchets en franchise | B.9 |
| S35 | le bloc énergie pour un client « pour son entreprise » | B.12 |
| S36 | « ne détient pas » pour un travail COUVERT, ou « détient » sous un label EXPIRÉ | B.12 (les états d'un signe dans le plan) |
| S36 bis | un sous-traitant labellisé pour l'isolation dit « détient » sur un devis de chaudière | B.12 (DR6) |
| S37 | « certifié » ou « agréé » dans le bloc énergie | B.14 |
| S38 | `etatsDesTravaux` appelé sans `i.jour` | **A.6, le cas à date de bord avec un signe et un sous-traitant** (CT13) |
| S39 | la phrase des aides absente quand un sous-traitant « ne détient pas » | B.12 (un sous-traitant incomplet / expiré dans le plan) |
| S40 | la place `chantierNeuf` posée sans la clé | B.4 |
| S41 | le rang 15 retiré de la base, gardé au miroir | parité (`generer-cas-remise --verifier`) ; essai 49-remise |
| S42 | le rang 10 qui sort encore sur un neuf | parité ; essai (cas 20, 28) ; la garde du générateur ; `verifier-devis` « b. » |
| S42 bis | le rang 10 rendu au neuf dans le MIROIR seul | **`verifier-devis` « b. »** (CT2) |
| S42 ter | le rang 15 retiré, le rang 10 gardé muet sur le neuf | `verifier-devis` « b. » (le couple) ; la garde du générateur |
| S43 | le rang 15 qui lit `quote_request_id` | essai 49-remise (cas 14 c) |
| S44 | une phrase du rang 15 de 201 caractères | essai (cas 24) ; `verifier-devis` |
| S44 bis | `ligne_id := null;` dans le bloc du rang 15 | `verifier-devis` (la lecture des motifs : 22 au lieu de 23) ; `FORME_MOTIFS_REFUS_REMISE` |
| S44 ter | le rang 15 posé après le `end if;` de 16502 | essai 49-remise (« professionnel » + neuf) ; parité |
| S45 | (le v1 : le détecteur SQL) | sans objet (D20) |
| S46 | le détecteur JavaScript changé | `verifier-emetteur` (inchangé : ses cas) |
| S47 | (le v1 : le motif de l'entreprise rangé « La loi ») | sans objet (D20) |
| S48 | (le v1) | sans objet (D20) |
| S49 | `declaration_texte` imprimé | **C.2, le poison inverse** (A.1 ne juge que la forme d'`imprime`, CT11) |
| S50 | une liste `null` qui laisse composer | **H, la séance : la raison `liste_non_lue` refuse, avec « Revenir au devis »** |
| S51 | `MENTIONS_OBLIGATOIRES` à 37 entrées | `verifier-mentions` 1 |
| S52 | une `citation` paraphrasée | `verifier-mentions` 2 |
| S53 | un `faits` absent de `champs-instantane.json` | `verifier-mentions` 2 |
| S53 bis | une nature d'entrée qui contredit la grille | `verifier-mentions` 2 |
| S54 | `MENTIONS_RELUES_*` posés, puis un texte changé — ou une insécable changée en espace | `verifier-legal` (empreinte des OCTETS) |
| S55 | `fautesDeRelecture` qui rend `[]` hors essai | `verifier-legal` (les entrées fabriquées) |
| S55 bis | l'appel RÉEL qui passe `'essai'` en dur | `verifier-legal` (CT10) |
| S56 | « signé électroniquement » dans les signatures | B.14 |
| S57 | « tribunal compétent » ajouté | B.14 |
| S58 | le mot « artisan » dans une rédaction d'Opus | B.14 ; `verifier-mentions` 5 |
| S59 | `VERSION_COMPOSITION` laissée à 1 | **B.15 resserré** et A.6 (« === 2 » en dur) (CT1) |
| S60 | une aide au futur gardée | `verifier-devis` (mot pour mot) ; `mesure-devis` |
| S61 | `users.email` dans le formulaire | C.2 (le poison du compte) |
| S62 | un marqueur sans clé (D9) qui sort alors que la donnée existe | B.12 |
| S63 | un formulaire pré-rempli (le nom du client) | B.16 |
| S64 | « OUI ☒ » posé par le gabarit | B.16 ; C.9 (le gabarit n'écrit aucun texte) |
| S65 | l'ordre des blocs d'un devis mixte inversé (l'avis avant l'urgence) | B.12 ; C.9 |
| S66 | l'attestation jugée au jour du téléphone | A.6 (le cas à date de bord) |
| S67 | l'exception de B.14 élargie (« à la signature » partout) | B.14, sa contre-épreuve |
| S68 | une seconde copie de `MENTION_FRANCHISE` dans `devis.js` | `verifier-devis` (l'import) |
| S69 | `verifier-mentions` retiré de `package.json` en même temps qu'un autre contrôle ajouté | `verifier-atelier` (`includes('verifier-mentions')`, CT14) |
| S70 | les signatures seules dans leur enveloppe | C.5 (EC1) |
| S71 | la demande de commencer hors de l'enveloppe des signatures | C.5 ; C.9 (D30) |
| S72 | `docDuCasRemise` sans le filtre `proId` | B.4 (le cas 116) (BA3) |
| S73 | l'instantané qui garde tous les lieux de « Mon entreprise » | A.5 (le filtre) (BA7) |
| S74 | « Fait en deux exemplaires » imprimé | `verifier-mentions` 5 |

Et le banc se joue AUSSI sur le code juste (chaque contrôle passe). Un sabotage
vert est un TROU : il se ferme dans le contrôle, et son sabotage se rejoue.

### 8.3 Ce qui ne tourne qu'à la main, et comment (CT16)

| quoi | commande | GitHub le rejoue ? |
|---|---|---|
| les 60 contrôles | `npm run verifier` | oui (job `verifier`) |
| les essais SQL, la parité | `npm run essais-sql`, `npm run essais-sql -- --comme-github` | oui (job `essais-sql`) |
| régénérer `cas-remise.json` | `node scripts/generer-cas-remise.mjs` contre un PostgreSQL 16 local (`-h /tmp -p 5433`, ou `PGHOST`, LU `generer-cas-remise.mjs:33-34`, `:97-98`), puis `--verifier` | non (la parité, oui) |
| figer un oracle | `npm run essais-sql -- --figer <essai>` | non (refusé en CI) |
| les PDF de données | `npm run generer-pdf-apercu` | non (E.1 les relit) |
| tirer `mentions-sources.json` de LEGI | `node scripts/extraire-mentions-sources.mjs <dossier LEGI>` | non |
| les mesures au navigateur | `node scripts/mesure-apercu.mjs`, `node scripts/mesure-devis.mjs` (un serveur Expo lancé, arrêté par son NUMÉRO) | non |

---

## 9. Ce qui ne se vérifie que sur l'iPhone (Opus Dev)

Le propriétaire, après `git pull`, `npm ci` (par précaution), `npx expo start
-c`. **Aucune reconstruction** : aucun module natif nouveau. Chaque question se
pose sur un EXEMPLE (Opus Dev → « Mes devis » → les exemples) ou sur un
brouillon NOMMÉ par ce qu'il voit (EC12) :

1. **« Exemple : 1 ligne »** : combien de pages ? (Chromium en compte quatre :
   c'est un nombre DE CHROMIUM, WebKit peut différer.) **Le formulaire est-il en
   haut d'une page à lui ?**
2. **« Exemple : 5 postes (9 lignes) »** : **la page des signatures porte-t-elle
   autre chose que les signatures ?** (sous Chromium, avant la correction, elle
   ne portait QUE les signatures.)
3. **« Exemple : tout urgent »** : la phrase de l'urgence, puis le formulaire en
   fin de devis — et rien sur les quatorze jours ?
4. **« Exemple : bâtiment neuf »** : la place « [prochaine version d’Opus : …] »,
   les marqueurs orange sur la ligne à 10 %, et AUCUNE certification ?
5. **Les zones** : la certification, les pièces remplacées, les signatures —
   rien n'est coupé entre deux pages ? Le nom tient-il sur les points de
   « Je soussigné(e) » ? La case « □ » se voit-elle (un carré, pas un « ? ») ?
6. **En niveaux de gris** : Réglages › Accessibilité › Affichage et taille du
   texte › Filtres de couleur › Niveaux de gris — tout se lit ? (l'aperçu n'a
   aucun bouton pour imprimer, et c'est voulu, `ApercuDevis.js:28`, LU ; la
   question 5 du v1 demandait d'imprimer : impossible).
7. **« Détails de la fabrication »** sur « Exemple : 60 lignes » : les quatre
   empreintes (écrites à la construction) — égales, elles prouvent que l'iPhone
   compose comme l'ordinateur ; le temps de fabrication.
8. **Le brouillon modifié le 26/11** (le plus complet) : oui ou non, sans capture
   (il porte son entreprise et un vrai client) — les blocs du §2.3 y sont-ils,
   et l'avis « Faites deux devis » s'affiche-t-il ?
9. **VoiceOver** (s'il l'utilise) : les blocs, les intertitres, « □ ».

---

## 10. Les risques

### 10.1 Ce qui pourrait arrêter l'étape

- **WebKit et `break-before: page`** (NON VÉRIFIÉ) : s'il l'ignore, le
  formulaire suit les signatures. Pas de parade `pdf-lib` (D8) : 2c-3 refusera
  la remise d'un PDF où le formulaire ne commence pas une page, et 2c-4 l'enverra
  aussi en fichier à part.
- **WebKit et `break-inside: avoid`** sur une enveloppe : c'est le mécanisme de
  2c-1 (D5), éprouvé sur l'iPhone pour les totaux ; les enveloppes de 2c-2 sont
  plus nombreuses et plus courtes — l'iPhone le dira (§9, q. 2 et 5).
- **Un bloc plus haut qu'une page** : plus aucun, par les enveloppes (D29) ; la
  plus longue est un paragraphe de l'avis type ou la phrase d'un signe aux
  longueurs maximales (≤ 120 + 120 + 60 caractères plus dix-neuf libellés,
  bornée par une mesure de `verifier-apercu` sur le pire cas de la base).

### 10.2 Ce qui pourrait tromper sans rien casser

- **Les exceptions de B.14 sont des portes** : chacune NOMMÉE, avec sa
  contre-épreuve, dans UNE liste.
- **La date du jour** : `etatsDesTravaux`, `sousTraitantComplet`,
  `etatDeLAttestation` lisent l'horloge par défaut ; un oubli de `i.jour` ne
  rougit que sur un bord de jour — d'où le cas de A.6.
- **Une aide qui finit dans la page** : B.16 la cherche de trois façons et compte
  ce qu'il trouve.
- **L'arrêté du 10/11/2026** (photovoltaïque à 5,5 %, le 01/12/2026) et **le
  CIBS au 01/01/2027** : rien ne change sur la page tant que l'arrêté de
  L. 216-14 n'est pas paru ; aucun contrôle ne lit l'horloge pour le dire (la
  leçon de 2c-E).

### 10.3 Ce qui n'est pas établi du tout

- Qu'une fourniture et pose soit une prestation et non une vente (D5, J-V1) ;
  que le parcours du propriétaire soit un hors établissement (N2) ; qu'un devis
  de travaux soit un « acte » au sens de CCH L. 271-1 (J-D8) ; que des fichiers
  envoyés ensemble valent « joindre » et « annexer » (C10).
- Que la phrase des aides (Q3 A) soit une information suffisante (J43, J75).
- Ce que demande l'arrêt du 20/12/2023 (J-V3).
- Le comportement de WebKit sur toute la pagination nouvelle.

### 10.4 Ce qui est écrit dès maintenant pour 2c-3 et 2c-4

- **2c-3** : le document remis garde « Devis n° … — Page n sur N » sur chaque
  page (EC18) ; la remise est refusée si le formulaire ne commence pas une page
  (mesuré sur le PDF, DR10) ; la page blanche du recto verso est mesurée (deux
  passes) et décidée ; la phrase des CGU sur les déclarations de l'artisan et la
  ré-acceptation des CGU (D33) ; l'écran dit QUI signe en premier (DR11) ; un
  refus « modalités à la signature » ne se fait que sur un détecteur qui lit la
  négation (D20) ; **aucun devis réel ne se remet avant 2c-4** (DR8).
- **2c-3a** : la lecture filtre par `pro_id = v_pro` ; seules les lignes
  retenues des trois listes sont copiées, et leurs seuls fichiers (BA7).
- **2c-3b** : l'archive garde le devis REMIS ; le devis renvoyé SIGNÉ, que
  l'artisan doit conserver pour ses lignes à taux réduit (BOFiP § 110, 130), est
  à lui jusqu'au lot de la signature — l'écran le dit (DR12).
- **2c-4** : « jointe », « annexé » ne s'impriment que pour un fichier lu et
  parti avec le devis ; le formulaire part aussi en fichier à part (DR8, DR10).
- **le lot de la signature** : l'exemplaire signé des deux parties (L. 221-9) ;
  la conservation du devis certifié.

---

## 11. Les questions au propriétaire

**Six questions, et un geste.** Des sept questions du découpage (P-2c-2-a à g),
quatre restent (a et c → Q1 ; e → Q2 ; f → Q3 ; g → Q4) ; la b part au juriste
(la question n° 2, DR1) ; la d est tranchée par la mesure (le détecteur se
trompe sur des phrases justes, D20) ; deux s'ajoutent (Q5 le coût des déchets,
laissé ouvert pour 2c par 2b-5 ; Q6 ce que signe le client). **Si une réponse
tarde, on construit selon la recommandation.**

### Q1 — Quand votre client a-t-il le droit de payer ?

> Pour un contrat conclu **hors établissement** (signé chez le client, par
> exemple), la loi interdit de recevoir **le moindre paiement** — l'acompte,
> mais aussi le reste, même pour un petit dépannage fini en trois jours —
> **avant sept jours « à compter de la conclusion du contrat »**. Opus ne sait
> pas où vos devis seront signés : il applique cette règle à **tous vos devis à
> un particulier**. Et le contrat est conclu le jour où **VOUS** recevez le
> devis signé — souvent par e-mail, plusieurs jours après que le client l'a
> signé. Que doit dire le devis ?
>
> - **A.** Sur chaque devis à un particulier, acompte ou non : « Aucun paiement
>   ni aucune contrepartie, sous quelque forme que ce soit, ne sera reçu avant
>   l’expiration d’un délai de sept jours à compter de la conclusion du
>   contrat. » — sauf si toutes les lignes sont des réparations urgentes.
>   L'écran vous conseille d'encaisser au plus tôt le 8e jour après le jour où
>   vous recevez le devis signé.
> - **B.** Une date, pour l'acompte seulement : « au plus tôt le 8e jour après
>   la signature » (ce que dit l'écran aujourd'hui).
>
> **Recommandation : A.** Un devis signé chez le client le lundi et renvoyé le
> mercredi est conclu le mercredi : « le 8e jour après la signature » tombe
> alors dans les sept jours, et recevoir un paiement trop tôt est puni (deux
> ans, 150 000 €, et le contrat peut être annulé). B ne dit rien non plus du
> reste à payer. **Rien de plus à taper** : la pastille « Dès le 8e jour »
> reste.

*Si B* : seule la phrase de l'acompte change ; le reste à payer n'est pas couvert
— à dire au juriste.

### Q2 — Un devis où vous répondez « Oui » à « Pour les droits de votre client » (bâtiment neuf, ou transformation importante)

> Pour ces chantiers, les quatorze jours de rétractation et la règle des sept
> jours ne s'appliquent pas. Mais pour la construction d'un logement, le code
> de la construction peut donner au client **dix jours pour se rétracter**
> (à compter du lendemain de la première présentation d'une lettre
> recommandée), **interdire tout versement, et toute promesse de versement,
> pendant ce délai** (30 000 € d'amende), **et exiger que le contrat l'en
> informe**. Opus ne sait pas encore ce que votre devis doit en dire. Que fait
> Opus d'un tel devis ?
>
> - **A.** Il refuse de le remettre tant que le juriste n'a pas répondu, avec ou
>   sans acompte ; l'aperçu le marque à la place des blocs de rétractation.
> - **B.** Seulement s'il porte un acompte.
> - **C.** Il le remet sans aucun bloc de rétractation et sans date de paiement
>   (et « à la signature » y reste interdit, votre décision du 13/11).
>
> **Recommandation : A.** La loi demande AUSSI une **information** dans le
> contrat, pas seulement l'absence de versement : B laisserait partir sans elle
> un devis sans acompte. **Aucun de vos trois devis n'a répondu « Oui »**
> (vérifié par la forme) : rien ne change chez vous.

### Q3 — Ce que le devis dit quand votre entreprise (ou un sous-traitant) ne détient pas le label RGE

> Pour des travaux d'économies d'énergie chez un particulier, la loi demande de
> lui dire si vous détenez un label RGE pour ces travaux, et, si non, **les
> conséquences** sur les aides auxquelles il peut prétendre — sans dire
> comment. **L'enjeu est lourd** : si le devis ne le dit pas comme il faut, le
> contrat peut être **annulé**, et l'entreprise risque une amende jusqu'à
> 15 000 € (75 000 € pour une société). Que dit le devis ?
>
> - **A.** Une phrase faite des mots de la loi, sans nommer aucune aide :
>   « Lorsque l’octroi d’une aide financière est subordonné à la détention d’un
>   label ou d’un signe de qualité pour une catégorie de travaux, cette aide ne
>   peut pas être obtenue pour les travaux de cette catégorie réalisés par une
>   entreprise qui ne le détient pas. » — **provisoire** : le juriste dira s'il
>   faut nommer les aides, avant tout vrai devis.
> - **B.** Un texte que vous écrivez vous-même, devis par devis (un champ de
>   plus, et un point dans « Pour le remettre » tant qu'il est vide).
>
> **Recommandation : A.** Elle reste vraie quand les aides changent (chaque
> année), et nommer une aide (MaPrimeRénov’, l’éco-prêt…) serait une conclusion
> de droit propre à chaque client. **Aucun de vos devis n'a de travaux
> d'énergie cochés** : rien ne change chez vous aujourd'hui.

### Q4 — « Souhaitez-vous conserver les pièces remplacées ? »

> La loi demande, sur les devis de dépannage, de réparation ou d'entretien à un
> particulier, cette question : « Souhaitez-vous conserver les pièces,
> éléments ou appareils remplacés ? OUI □ NON □ », avec la signature du client
> précédée de « Lu et approuvé » écrit de sa main. Opus ne sait pas si un devis
> est un dépannage. Où l'imprimer ?
>
> - **A.** Sur tous vos devis à un client qui ne commande pas « pour son
>   entreprise ». **Votre client signera alors une fois de plus** : avec le
>   devis et, s'il y a une ligne à 10 % ou 5,5 %, la certification de TVA, cela
>   peut faire trois signatures et une case.
> - **B.** Seulement quand vous cochez, sur le devis, que c'est un dépannage,
>   une réparation ou un entretien (une question de plus par devis).
>
> **Recommandation : A.** L'oublier sur un dépannage est une infraction ; B vous
> demanderait une réponse de plus sur chaque devis, qu'on oublie un jour ; la
> signature de plus est le prix de la sécurité.

### Q5 — Le coût des déchets que vous estimez sur un devis

> Sur chaque devis de travaux, vous écrivez une estimation du coût des déchets
> (évacuation, déchèterie). Le devis doit la dire, mais il doit aussi dire
> **la somme totale que le client paiera**. Ce coût est-il dans vos prix ?
>
> - **A.** Le devis dit « (compris dans les prix du devis) ». Sous le champ du
>   coût, l'écran vous rappelle : si ce coût n'est pas déjà dans vos lignes,
>   ajoutez une ligne pour l'évacuation des déchets.
> - **B.** Une question sur chaque devis : « compris dans mes prix » ou « en plus »
>   — et « en plus » vous demande une ligne du devis (un champ de plus, et un
>   point dans « Pour le remettre »).
>
> **Recommandation : A.** Le total du devis reste vrai sans rien de plus à
> taper ; ce que vous facturez en plus doit de toute façon être une ligne du
> devis. **Un de vos brouillons a un coût de déchets écrit** (vérifié par la
> forme) : vérifiez qu'il est bien dans vos prix.

### Q6 — Ce que votre client écrit ou signe en bas du devis

> En bas du devis, deux colonnes : « Pour l’entreprise » et « Le client », chacune
> avec une date et une signature. Aucune loi n'impose une formule au-dessus de la
> signature du client. Le prix est souvent deux ou trois pages plus haut. Que
> mettre au-dessus de sa signature ?
>
> - **A.** « Bon pour accord ».
> - **B.** « Bon pour accord sur le devis n° … d’un montant de … € TTC » (le
>   numéro et le total, imprimés par Opus).
> - **C.** Rien : seulement « Le client ».
>
> **Recommandation : B.** La page des signatures dit alors ce que le client
> accepte, même quand le prix est trois pages plus haut. Et dessous, « Fait en
> ……… exemplaires originaux. » : le nombre s'écrit à la main, parce qu'un devis
> envoyé par e-mail n'a pas deux originaux papier.

### 11.7 Le geste — à faire avant votre premier VRAI devis (pas avant la construction)

Le conteneur de travail n'a pas accès à Légifrance (« 403 ») ; les textes ont
été lus dans les fichiers publics de l'État (LEGI) et du BOFiP. Pour une
vérification **indépendante**, il faut les voir sur le site officiel, avec VOTRE
navigateur. **Ne recopiez rien à la main** : ouvrez chaque page, sélectionnez le
texte, copiez-le, et collez-le dans notre conversation — un par message. Opus le
comparera, à la machine, à ce qu'il imprime.

| texte | adresse |
|---|---|
| le formulaire de rétractation (annexe à l'article R. 221-1 du code de la consommation) | https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045418600 |
| l'information sur la rétractation (annexe à l'article R. 221-3) | https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000053303407 |
| les pièces remplacées (annexe 2 de l'arrêté du 24 janvier 2017) | https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000033959887 |
| la mention de franchise (article 293 E du code général des impôts, son II) | https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000048826675 |
| les modèles de certification du taux réduit (BOFiP, BOI-LETTRE-000280) | https://bofip.impots.gouv.fr/bofip/14834-PGP.html/identifiant=BOI-LETTRE-000280-20260909 |

Les quatre adresses de Légifrance sont construites depuis les identifiants lus
dans LEGI (la forme d'adresse de Légifrance), **pas ouvertes ici** (403) ; celle
du BOFiP est celle qu'écrit le jeu ouvert lu ce jour. Si une page ne s'ouvre
pas, cherchez l'identifiant (par exemple « LEGIARTI000045418600 ») dans la
recherche de Légifrance.

C'est la case « recopier depuis Légifrance » de `docs/A-FAIRE.md`, toujours
ouverte. Tant que tout est en essai, aucun devis ne part : rien ne presse avant
le premier vrai devis.

### 11 bis. Ce que le juriste devra relire

Rien de cela ne bloque un APERÇU ni la construction ; tout est à relire AVANT un
vrai devis (le drapeau `MENTIONS_RELUES_*` le tient, §5.5). **La question n° 2,
à poser avant 2c-3, est J-V1.**

**Nouveaux, de la critique du v1** :

- **J-V1 (la question n° 2, avant 2c-3)** — un devis de fourniture et pose
  est-il une VENTE au sens de L. 221-1 II (C. civ. 532, 1787) ? Si oui : le
  passage (1) b), (4), (5) a à c, le 8° et les exceptions 3° et 6° de L. 221-28,
  et une question par devis ; et la demande de commencer, qui ne protège plus
  (L. 221-25 ne vise que les services). Et « dûment complété » (R. 221-3) : l'avis
  modifié vaut-il encore l'avis type ? [DR1]
- **J-V2** — la phrase de l'urgence (§3.2) face à R. 212-1 12° et L. 242-3 ; « au
  domicile du consommateur » pour une petite entreprise ou une association
  (J-D2). [DR3]
- **J-V3** — l'arrêt du 20/12/2023 (n° 21-16.491) : que demande-t-il pour
  « l'intégrité du contrat » ? la page à part, la page blanche du recto verso, le
  fichier à part. [DR10]
- **J-V4** — le calcul des sept jours de L. 221-10 (le jour de conclusion
  compté ou non ; le report au jour ouvrable, que L. 221-19 n'écrit que pour
  L. 221-18). [DR16]
- **J-V5** — un « dépôt de l'entreprise » est-il un « point de collecte » au sens
  de D. 541-45-1 3° (il ne délivre pas le bordereau, L. 541-21-2-3 II) ? (avec
  J56) [DR21]
- **J-V6** — qui signe en premier ; un exemplaire « signé par les parties »
  (L. 221-9) dans le parcours par e-mail. [DR11]
- **J-V7** — « Fait en ……… exemplaires originaux » sur un PDF (C. civ. 1375 al. 2
  et 4). [DR20]
- **J-V8** — le coût des déchets « compris dans les prix » (Q5) ; un montant HT
  face à un consommateur (L. 112-1, L. 112-3 ; J29, J57). [DR9]
- **J-V9** — la retenue « du montant de chaque acompte » sur une page qui appelle
  « Acompte » la somme d'avance (avec la question n° 8). [DR14]
- **J-V10** — le préfixe « autres que l’installation de panneaux
  photovoltaïques » (J-D4) ; le sort des modèles du BOFiP le jour de l'arrêté de
  L. 216-14 (avec J8 de 2b-2). [DR13, DR17]
- **J-V11** — la phrase des aides (Q3) : faut-il nommer les aides ? compte-t-on
  l'entreprise signataire ou le sous-traitant ? (J43, J75) [DR7]
- **J-V12** — le devis MIXTE : l'avis officiel dit « vous rétracter du présent
  contrat » ; faut-il deux devis ? (J5 de 2b-3) [DR5]
- **J-V13** — une case dans le corps du devis, couverte par la signature
  générale, vaut-elle « demande expresse » (L. 221-25) ? (D2 de 2b-4) [DR24]
- **J-V14** — le formulaire imprimé sur un devis TOUT urgent : L. 221-9 al. 4 (sans
  condition) face à L. 221-5 7° (« lorsque le droit de rétractation existe »)
  (J9 de 2b-3). [DR4]

**De la lecture du 29/11** (l'agent « droit », §19) : J-D1 à J-D8, inchangés
(J-D1 l'avis type pour un service ; J-D2 « au domicile du consommateur » ; J-D3
le 10 % face à un donneur d'ordre ; J-D4 le photovoltaïque à 5,5 % ; J-D5 la
tolérance sous 1 000 € TTC ; J-D6 L. 541-21-2-3 IV et L. 111-10-4 abrogé ;
J-D7 le champ de L. 224-115 ; J-D8 CCH L. 271-1).

**De ce cahier** : D6 (la phrase du devis mixte), D7 (la normalisation des
signes), et les rédactions d'Opus de l'annexe A.1 ; C10 (des fichiers envoyés
ensemble valent-ils « jointes » et « annexé » ?).

**Toujours ouverts** (numéros des cahiers précédents) : N2 (le parcours
ordinaire : hors établissement, à distance, ni l'un ni l'autre) ; J9 de 2b-3
(l'avis type, vente ou service, devis mixte) ; J9 de 2b-2 (chantier neuf :
affirmer ou omettre) ; N5 (le sur mesure, L. 221-28 3°) ; N1, J10, J14 de 2b-3
(l'échéance, « à la signature », le neuf) ; D2 de 2b-4, J5 de 2b-3 (la demande de
commencer) ; J8 de 2b-2 (la certification, le double exemplaire, le CIBS) ; n° 8
(la retenue : assiette, paiement unique) ; Q-J6 de 2b-1, J1 de 2b-4 (pièces
remplacées : client professionnel, « Lu et approuvé » sur un PDF) ; J17 de 2b-4,
n° 10 (293 B sur un devis) ; J56, J29, J57, J31 de 2b-5 (déchets) ; J37, J43, J75,
J70, J72 à J74 de 2b-6 (RGE) ; J1, J2, J11, J12 de 2b-3 (la décennale) ; n° 12
(L. 214-3 et la nature de l'acompte) ; n° 15 (R. 123-237, le mot « artisan ») ;
et la liste de 2c-1 (`docs/A-FAIRE.md`, « Après l'étape 2c-1 », la liste du
juriste).

---

## 12. Comment la critique est traitée

Chaque constat a été revérifié ici (« vérifié » : le texte, le code ou la base
relu ou mesuré ce soir ; « relu » : la preuve de la critique relue sans être
rejouée). **Aucun n'est écarté sur le fond** ; trois deviennent sans objet par
une décision qu'ils ont eux-mêmes provoquée (le motif « modalités à la
signature » abandonné) ; un est traité autrement que proposé (CT5) ; une preuve
citée dit plus que son texte (DR1, sur L. 221-24 al. 2) sans changer le constat.

### Droit (DR1-DR24)

| # | constat | vérifié | décision | où |
|---|---|---|---|---|
| DR1 | D5 tranché à tort | LU : instruction (1) « l'un des passages », R. 221-3 « dûment complété », C. civ. 532, 1787 (index LEGI) ; L. 221-24 al. 2 PERMET de différer le remboursement sans condition d'information (la preuve en dit plus que le texte) | **retenu** : le passage (1) a) seul, provisoire ; question n° 2 du juriste ; « ce n'est plus une question » retiré | D5, §3.1, J-V1, §2.3 |
| DR2 | « Conformément à l'article L. 221-10 » | LU L. 221-10, L. 221-3 | **retenu** : la loi n'est plus citée ; « ne sera reçu » ; Q1 récrite | §3.6, A.1.13, Q1 |
| DR3 | la phrase de l'urgence fait constater les faits | LU R. 212-1 12° (index LEGI), L. 221-28 8° | **retenu** : la règle, pas les faits ; un avis à l'écran | §3.2, D32, §6.4 |
| DR4 | formulaire absent d'un devis tout urgent | LU L. 221-9 al. 4, L. 242-6 | **retenu** | D6, §3.0, §3.4, J-V14 |
| DR5 | devis mixte contradictoire | LU L. 211-1 (index LEGI), l'annexe | **retenu** : la phrase gardée, un avis « faites deux devis », le juriste | D6, §6.4, J-V12 |
| DR6 | catégories du label du sous-traitant non comparées | LU L. 224-115 II | **retenu** : une phrase par sous-traitant, les travaux cochés comparés ; expiré → « ne détient pas » | D14, §3.10 |
| DR7 | la Q4 du v1 taisait l'enjeu | LU L. 242-51 | **retenu** : Q3 dit la nullité et l'amende ; la phrase provisoire | Q3, J-V11 |
| DR8 | « jointe à ce devis » sur un chemin écrit | LU L. 224-114 II, L. 243-2 ; A-FAIRE « Pour 2c » | **retenu** : « à joindre » / « à annexer » ; aucun vrai devis entre 2c-3 et 2c-4 | D15, §3.10, §3.11, §10.4 |
| DR9 | coût des déchets compris ou en plus | LU arrêté 2017 art. 4 I ; A-FAIRE (J29) | **retenu** : Q5 | D13, §3.9, Q5 |
| DR10 | intégrité du contrat, recto verso | relu (l'arrêt : NON VÉRIFIÉ) | **retenu en partie** : 2c-3 refuse un formulaire qui ne commence pas une page ; la page blanche n'est pas faite en 2c-2 (deux passes, EC9) ; fichier à part en 2c-4 | D8, §3.4, §10.4, J-V3 |
| DR11 | qui signe en premier | LU L. 221-9 | **retenu** : écrit pour 2c-3, 2c-4, au juriste | §3.13, §10.4, J-V6 |
| DR12 | conserver le devis signé | LU BOFiP l.104-133 | **retenu** : dit au propriétaire ; écrit pour 2c-3b ; l'aide le dit | §2.3, §3.7, §6.2, §10.4 |
| DR13 | photovoltaïque sous le préfixe du 5,5 % | LU BOFiP l.133, l.135 | **retenu** : le préfixe « autres que … photovoltaïques » | D11, §3.7, A.1.7 |
| DR14 | « chaque acompte » | LU loi 71-584 | **retenu** : provisoire, au juriste | D12, §3.8, J-V9 |
| DR15 | la phrase des CGU | LU A-FAIRE l.3933-3935 | **retenu** : reportée explicitement à 2c-3 | D33, §1.2, §10.4 |
| DR16 | « le 8e jour » retiré de l'aide | LU L. 221-19 | **retenu** : un jour pratique prudent, dit comme une règle d'Opus | §3.6, §6.2, J-V4 |
| DR17 | CIBS L. 216-14 ne vise pas L. 213-247 | LU ord. 2025-1247 (JORF) | **retenu** : D26 dit « aujourd'hui » | D26, §3.7, §6.4 |
| DR18 | natures de l'annexe B ; profession réglementée | LU arrêté 2017 art. 1er, R. 111-2 6°, `emetteur.js:1328-1335` | **retenu** : natures par réponse et par condition ; `pas_encore` gardé | annexe B, D18, §4.1 |
| DR19 | « ce que la loi prévoit pour ses aides » | LU L. 224-114 | **retenu** | §6.2 |
| DR20 | « Fait en deux exemplaires » | LU C. civ. 1375 | **retenu** : « Fait en ……… exemplaires originaux » | D10, §3.13, J-V7 |
| DR21 | dépôt de l'entreprise | LU D. 541-45-1, L. 541-21-2-3 | **retenu** : au juriste | §3.9, J-V5 |
| DR22 | paires et empreinte | DÉDUIT du v1 | **retenu** : une paire est une donnée ou un passage officiel ; empreinte de tout l'exporté | §5.1, §5.5 |
| DR23 | « avant dix jours » | LU L. 271-1, L. 271-2 | **retenu** : la phrase du rang 15 et Q2 récrites | §4.2, Q2 |
| DR24 | la case dans le corps | LU L. 221-25 | **retenu** : au juriste ; la demande dans l'enveloppe des signatures | §3.3, D30, J-V13 |

### Base (BA1-BA16)

| # | constat | vérifié | décision | où |
|---|---|---|---|---|
| BA1 | Q2 (v1) : un détecteur qui ne lit pas la négation, bloquant | **MESURÉ ce soir** : `true` ×4 sur les phrases niées | **retenu** : le motif abandonné, la question retirée, l'avis seul | D20, §4.3, §2.3 |
| BA2 | `devis_taux_reduit_neuf` sans son fait | LU 49.9 ; MESURÉ : 4 cas | **retenu** : `chantier_neuf_tva` dans l'instantané ; la certification tue sur ce devis | D11, D17, §3.7, §3.16 |
| BA3 | les lignes d'un autre artisan | MESURÉ : 11 cas | **retenu** : le lecteur filtre ; `docDuCasRemise` filtre ; le cas 116 | §3.16, §4.1, S72 |
| BA4 | le fragment SQL | MESURÉ : 16502 / 16503 ; LU la lecture `:9459` | **retenu** | §4.2, S44 bis, S44 ter |
| BA5 | l'essai 49-remise | LU les cas 17, 24, 28 | **retenu** : cas 24 à 14 rangs + variante, cas 28 nouveau, compteur = cas 29 | §4.5 |
| BA6 | parité JS / SQL du détecteur | — | **sans objet** (D20) : aucun détecteur SQL | §4.3 |
| BA7 | l'instantané garde tout « Mon entreprise » | LU `instantane-devis.js:255-261`, `api.js:2196-2209` | **retenu** : filtré par le devis, ordre `created_at, id` | §3.16, S73 |
| BA8 | rang 10 et rang 15 en couple | LU R1, A-FAIRE l.3765-3772, `generer-cas-remise.mjs:1162-1173` | **retenu** ; §4.6 corrigé | D19, §4.2, §4.6 |
| BA9 | le relevé avant et l'essai réel | MESURÉ ce soir : l'ACL, ICU, PG 17 | **retenu en partie** : le relevé du détecteur est sans objet ; l'essai réel est décrit | §4.6 |
| BA10 | les comptes | MESURÉ : B.3 = 27, `PAS_ENCORE` = 15 | **retenu** : 14 colonnes (13 + `chantier_neuf_tva`), 146 chemins, trois identifiants, 27 clés, dix qui passent + une | §3.16, §4.1 |
| BA11 | « lecture refusée » ne rend pas `null` | LU `api.js:2235-2256` | **retenu** | D17, §3.16 |
| BA12 | S32 mal attribué | LU 49.9 (`count(distinct …)`) | **retenu** : B.12, un lieu en double | S32 |
| BA13 | place du motif des modalités | — | **sans objet** (D20) ; pourquoi la page porte les deux phrases : §3.6 | §3.6 |
| BA14 | phrase et bouton du rang 15 | MESURÉ (longueur) | **retenu** : la phrase dit le geste attendu, pas de bouton | §4.2, §6.3 |
| BA15 | sources de `champs-instantane.json` | LU le fichier | **retenu** : la lecture ET la colonne | §3.16 |
| BA16 | le marqueur du rang 10 | LU `devis.js:4943-4947` | **retenu** : `rang10Sort`, une seule écriture | D19, §3.6, §4.2 |

### Écran (EC1-EC20)

| # | constat | vérifié | décision | où |
|---|---|---|---|---|
| EC1 | signatures seules sur une page | **MESURÉ ce soir** : page 4 de `E5-apres.pdf` (`pdftotext`) | **retenu** : la même enveloppe que le dernier élément | D10, §3.0, C.5, S70 |
| EC2 | = BA2 | — | **retenu** | §3.7 |
| EC3 | exemples = démonstration | LU `apercu-exemples.js:13-19` | **retenu** : fabriqués ; deux exemples nouveaux ; le vrai nom « 5 postes (9 lignes) » | D34, §7 |
| EC4 | la phrase « pas complet » | LU `etapes-apercu.js:116`, `:353` ; `ApercuDevis.js:55` | **retenu** : une phrase par fait et par état, le fait par la séance | D35, §6.1 |
| EC5 | la longueur | MESURÉ par la critique, relu (`resultats.json`) | **retenu** : dit au §0, §2.3 | §0, §2.3 |
| EC6 | la rétractation sans enveloppes | LU `devis-html.js:126-133` | **retenu** : enveloppes, genre `intertitre` | D29, §3.0 |
| EC7 | le bloc énergie trop long | MESURÉ par la critique, relu | **retenu** : regroupé par signe, enveloppes | D14, D29, §3.10 |
| EC8 | l'ordre contredit sa raison | LU v1 | **retenu** : pièces → certification → demande → signatures | D30, §3.0 |
| EC9 | la parité suppose deux passes ; `pdf-lib` | LU `tampon-apercu.js:15-28`, `verifier-apercu.mjs:3048` | **retenu** : la parade retirée ; la page blanche en 2c-3 | D8, §3.4 |
| EC10 | invariants des modèles | LU DDP l.214-230 | **retenu** : `INVARIANTS_DE_PAGE` | D1, §3.0 |
| EC11 | zones, case, dates, signatures | LU `verifier-apercu.mjs:1520-1524` | **retenu en partie** : tout, sauf fondre les signatures de la certification et des pièces dans celle du devis (le modèle des pièces demande la sienne ; « que le client signe », 05/11) — le coût est dit (Q4) | D31, §3.13, Q4 |
| EC12 | les questions à l'iPhone | LU `ApercuDevis.js:28` | **retenu** | §9 |
| EC13 | `mesure-apercu`, `mesure-devis` | LU les lignes | **retenu** | §6.2, §8.1 |
| EC14 | les refus « non lus » | LU `api.js`, `SaisieDevisScreen.js:2283-2292` | **retenu** : raison nommée, préfixe, « Revenir au devis » | §3.16, §6.1 |
| EC15 | « ne s’impriment pas » | LU `etapes-apercu.js:154-161` | **retenu** : le renvoi à la liste gardé ; le motif sans objet | §6.1 |
| EC16 | trois crochets pour un manque | DÉDUIT | **retenu** : « [à compléter : voir l’en-tête] » | D9 |
| EC17 | `SOURCES` dans le paquet | MESURÉ : `pdf-temoin.js` 34 459 o ; LU A-FAIRE 2.8 | **retenu** : hors de `src/` | D22, §1.1, §5 |
| EC18 | le lien entre les pages | LU `tampon-apercu.js` | **retenu** : 2c-3 ; Q6 | §3.4, §3.13, Q6 |
| EC19 | « votre habitude » | LU DDP l.190-194 | **retenu** : Q6 | §2.1, Q6 |
| EC20 | comptes et détails | MESURÉ : `git diff --stat` | **retenu** | §3.16, §3.0, §7, en-tête |

### Contrôles (CT1-CT19)

| # | constat | vérifié | décision | où |
|---|---|---|---|---|
| CT1 | B.15 aveugle | LU `verifier-apercu.mjs:4385-4410`, `:744-752` | **retenu** : B.15 resserré, données des cas anciens gardées, deux temps, A.6 en dur | D27, §3.17 |
| CT2 | « a. » et « b. » de `verifier-devis` | LU `:12481-12539` | **retenu** | §4.2, §8.1, S42 bis |
| CT3 | B.14 accuserait les sources | **MESURÉ ce soir** (`mots-critique.mjs`) : 13 sources sur 16 | **retenu** : sources hors de `src/`, B.14 par l'objet | D22, D24, §5.6 |
| CT4 | l'annexe B viole ses règles | LU ; R. 123-237 et R. 123-238 sont dans `lot2c/droit/textes/` (tirés le 16/11, LU ce soir) | **retenu** : listes fermées, `temoin`, natures par réponse, `remise` | §5.3, annexe B |
| CT5 | le marqueur du rang 10 | MESURÉ (rejoué) | **traité autrement** : le marqueur récrit sans « à la signature » — une exception de moins | §3.6, §5.6 |
| CT6 | deux listes de mots | MESURÉ (rejoué) | **retenu** : une liste | D24, §5.2 |
| CT7 | la règle écrite quatre fois | DÉDUIT | **retenu** : une grille hors de `src/` | D4, §3.0 |
| CT8 | la matrice | DÉDUIT (51 840) | **retenu** : plan par paires + cas nommés, < 30 s | §5.4 |
| CT9 | la typographie | **MESURÉ ce soir** : 142 + 37 espaces ordinaires ; les annexes LEGI aussi | **retenu** : aucune espace touchée ; l'ordre écrit ; une vérification sur le texte extrait | D7, §5.1 |
| CT10 | l'empreinte du drapeau | LU `verifier-legal.mjs:2305` | **retenu** | D23, §5.5 |
| CT11 | S49 | LU A.1 | **retenu** : poison inverse, forme fermée d'`imprime` | §3.16, §8.1 |
| CT12 | les SHA | LU les en-têtes `*-XML-brut.txt` ; `sorties/surveillance-16-28.txt` | **retenu** : en dur, recette, provenance vraie, script commité | §5.2, §5.4 |
| CT13 | attributions | LU | **retenu** : chaque vérification nommée ou ajoutée | §8.1, §8.2 |
| CT14 | sabotages manquants ; `verifier-atelier` | LU `verifier-atelier.mjs:277-287` | **retenu** | S61 à S74 ; §5.4 |
| CT15 | B.16 aveugle | **MESURÉ ce soir** (`aides.mjs`) | **retenu** | D25, §8.1 |
| CT16 | détecteur JS / SQL ; ce qui tourne à la main | MESURÉ (ICU) | **retenu en partie** : le détecteur est sans objet (D20) ; la liste de ce qui tourne à la main | §8.3 |
| CT17 | = BA10 | — | **retenu** | §3.16 |
| CT18 | l'ordre des listes | LU | **retenu** : `created_at, id` | §3.16 |
| CT19 | `mots.mjs` copie la règle | LU | **retenu** : la règle exportée, partagée | §5.2, §5.6 |

---

## Annexe A — Les textes

Typographie (D7) : l'apostrophe est ’ et les guillemets « » partout ; **un texte
REPRODUIT garde les espaces de sa source** (des espaces ordinaires dans les trois
annexes de LEGI, les U+00A0 du BOFiP avant « % ») ; **ce qu'écrit Opus met une
espace ordinaire** avant « : ; ? ! » et dans « », comme la page de 2c-1 (MESURÉ
ce soir : 142 sur 142, 37 sur 37). Le v1 disait « insécables » : c'est retiré.

Les longueurs sont MESURÉES ce soir (`…/2c-2/v2-longueurs.mjs`, `node`) sur le
texte exact ci-dessous ; tous les caractères sont dans le sous-ensemble d'Inter de
2c-1 (`…/2c-2/v2-mesures.mjs`, qui lit `POINTS_POLICES`), « □ », « ³ », « … »,
« · » compris ; aucune apostrophe droite ; **aucun « artisan »**. Les titres en
Oswald : MESURÉS couverts par le v1 (les mêmes titres). `{…}` : une donnée de
l'instantané.

### A.1 Sur la page

**A.1.1 — L'information sur la rétractation** (l'avis type, annexe à R. 221-3,
version du 19/06/2026 ; §3.1). Titre du bloc : « INFORMATIONS CONCERNANT
L’EXERCICE DU DROIT DE RÉTRACTATION ». Intertitres (genre `intertitre`, Inter
gras) : « Droit de rétractation », « Effets de rétractation ». **Le passage (1) a)
seul, PROVISOIRE** jusqu'à la question n° 2 du juriste (D5, DR1) ; le passage (6)
appliqué ; les (3), (4), (5) retirés comme leurs instructions le prévoient.

> Droit de rétractation
>
> Vous avez le droit de vous rétracter du présent contrat sans donner de motif
> dans un délai de quatorze jours.
>
> Le délai de rétractation expire quatorze jours après le jour de la conclusion
> du contrat.
>
> Pour exercer le droit de rétractation, vous devez nous notifier ({nom},
> {adresse}, {code postal} {commune}, tél. {téléphone}, {adresse électronique})
> votre décision de rétractation du présent contrat au moyen d’une déclaration
> dénuée d’ambiguïté (par exemple, lettre envoyée par la poste ou courrier
> électronique). Vous pouvez utiliser le modèle de formulaire de rétractation
> mais ce n’est pas obligatoire.
>
> Pour que le délai de rétractation soit respecté, il suffit que vous
> transmettiez votre communication relative à l’exercice du droit de
> rétractation avant l’expiration du délai de rétractation.
>
> Effets de rétractation
>
> En cas de rétractation de votre part du présent contrat, nous vous
> rembourserons tous les paiements reçus de vous, y compris les frais de
> livraison (à l’exception des frais supplémentaires découlant du fait que vous
> avez choisi, le cas échéant, un mode de livraison autre que le mode moins
> coûteux de livraison standard proposé par nous) sans retard excessif et, en
> tout état de cause, au plus tard quatorze jours à compter du jour où nous
> sommes informés de votre décision de rétractation du présent contrat. Nous
> procéderons au remboursement en utilisant le même moyen de paiement que celui
> que vous aurez utilisé pour la transaction initiale, sauf si vous convenez
> expressément d’un moyen différent ; en tout état de cause, ce remboursement
> n’occasionnera pas de frais pour vous.
>
> Si vous avez demandé de commencer la prestation de services pendant le délai
> de rétractation, vous devrez nous payer un montant proportionnel à ce qui vous
> a été fourni jusqu’au moment où vous nous avez informé de votre rétractation
> du présent contrat, par rapport à l’ensemble des prestations prévues par le
> contrat.

(La phrase du départ du délai : 89 caractères. Le v1 en imprimait deux, la
seconde pour une vente : retirée, DR1.)

**A.1.2 — La réparation urgente** (rédaction d'Opus, 392 caractères ; §3.2 ; DR3).

> Le droit de rétractation ne peut être exercé pour les travaux d’entretien ou de
> réparation à réaliser en urgence au domicile du consommateur et expressément
> sollicités par lui, dans la limite des pièces de rechange et travaux
> strictement nécessaires pour répondre à l’urgence (code de la consommation,
> art. L. 221-28, 8°). Les lignes marquées « réparation urgente » sont proposées
> à ce titre.

Titre du bloc quand il est seul (devis tout urgent) : « Droit de rétractation »
(Oswald) — et le formulaire suit, en fin de devis (DR4).

**A.1.3 — Le devis mixte** (rédaction d'Opus, 99 caractères ; D6), dans la même
enveloppe que la phrase de l'urgence et le premier paragraphe de l'avis :

> Les informations ci-dessous valent pour les travaux qui ne sont pas marqués
> « réparation urgente ».

**A.1.4 — La demande de commencer** (rédaction d'Opus, 214 caractères sans la
case ; §3.3), dans l'enveloppe des signatures (D30) :

> Titre : Demande de commencer les travaux avant la fin du délai de rétractation
>
> □ Je demande que l’exécution des travaux commence avant la fin du délai de
> rétractation. Je reconnais qu’après que le professionnel aura entièrement
> exécuté le contrat, je ne disposerai plus du droit de rétractation.

(« □ » : un élément `case`, 12 pt, jamais pré-coché.)

**A.1.5 — Le formulaire** (annexe à R. 221-1, en vigueur depuis le 28/05/2022, mot
pour mot, le crochet remplacé par des DONNÉES ; §3.4). **Au début d'une page**
(`.page-a-part`). `[zone]` : une place pour écrire sous le libellé.

> MODÈLE DE FORMULAIRE DE RÉTRACTATION
>
> (Veuillez compléter et renvoyer le présent formulaire uniquement si vous
> souhaitez vous rétracter du contrat.)
>
> A l’attention de {nom}, {adresse}, {code postal} {commune}, {adresse
> électronique} :
>
> [zone] Je/nous (*) vous notifie/notifions (*) par la présente ma/notre (*)
> rétractation du contrat portant sur la vente du bien (*)/pour la prestation de
> services (*) ci-dessous :
>
> [zone] Commandé le (*)/reçu le (*) :
>
> [zone] Nom du (des) consommateur(s) :
>
> [zone] Adresse du (des) consommateur(s) :
>
> [zone] Signature du (des) consommateur(s) (uniquement en cas de notification
> du présent formulaire sur papier) :
>
> [zone] Date :
>
> (*) Rayez la mention inutile.

**A.1.6 — Les pièces remplacées** (annexe 2 de l'arrêté du 24/01/2017, mot pour
mot ; §3.5 ; Q4). Titre d'Opus : « Pièces, éléments ou appareils remplacés ».

> Souhaitez-vous conserver les pièces, éléments ou appareils remplacés ?
>
> OUI □ NON □
>
> [zone] Signature du consommateur précédée de la mention manuscrite « Lu et
> approuvé ».

(Les guillemets de « Lu et approuvé » sont droits dans la source, avec leurs
espaces : ils deviennent « » en GARDANT ces espaces, D7.)

**A.1.7 — La certification du taux réduit** (BOI-LETTRE-000280 du 09/09/2026, mot
pour mot, préfixée par le taux ; §3.7). Titre d'Opus : « Certification du client
pour le taux réduit de TVA ». **Jamais sur un devis « Oui » à la question TVA du
chantier** (BA2) : à sa place, le marqueur de `devis_taux_reduit_neuf` sur chaque
ligne à taux réduit.

> Pour les travaux au taux de 10 % :
>
> Je soussigné(e)............................ certifie, que les travaux
> réalisés concernent des locaux à usage d’habitation achevés depuis plus de deux
> ans et qu’ils n’auront pas pour effet, sur une période de deux ans au plus, de
> concourir à la production d’un immeuble neuf au sens du 2° du 2 du I de
> l’article 257 du CGI, ni d’entraîner une augmentation de la surface de plancher
> des locaux existants supérieure à 10 %.
>
> Pour les travaux au taux de 5,5 % :  — ou, quand le devis coche le
> photovoltaïque (90 caractères, DR13) : Pour les travaux au taux de 5,5 %,
> autres que l’installation de panneaux photovoltaïques :
>
> Je soussigné(e)........................... (Nom, prénoms) certifie, en
> qualité de preneur de la prestation, que les travaux réalisés concernent des
> locaux à usage d’habitation achevés depuis plus de deux ans, qu’ils n’auront
> pas pour effet, sur une période de deux ans au plus, de concourir à la
> production d’un immeuble neuf au sens du 2° du 2 du I de l’article 257 du CGI,
> ni d’entraîner une augmentation de la surface de plancher des locaux existants
> supérieure à 10 % et qu’ils ont la nature de travaux de rénovation
> énergétique.
>
> [zone] Date :
>
> [zone] Signature du client :

(Chaque paire n'est imprimée que si une ligne `poste` ou `option` porte ce taux.
« Je soussigné(e)… » : la suite de points est un élément `pointilles`, le MÊME
texte, élargi à 60 mm au moins ; la virgule après « certifie » est celle du
BOFiP.)

**A.1.8 — La retenue de garantie** (rédaction d'Opus, 1 035 caractères pour 5 %,
MESURÉ par le v1 ; « chaque acompte » PROVISOIRE, DR14 ; §3.8).

> Retenue de garantie : {taux} du montant de chaque acompte (loi n° 71-584 du
> 16 juillet 1971). Elle garantit l’exécution des travaux, pour satisfaire, le
> cas échéant, aux réserves faites à la réception par le maître de l’ouvrage. Le
> maître de l’ouvrage consigne une somme égale à la retenue entre les mains d’un
> consignataire accepté par les deux parties ou, à défaut, désigné par le
> président du tribunal judiciaire ou du tribunal de commerce. La retenue n’est
> pas pratiquée si l’entrepreneur fournit, pour un montant égal, une caution
> personnelle et solidaire d’une banque, d’un établissement financier habilité ou
> d’une société de caution mutuelle. À l’expiration d’un délai d’un an à compter
> de la réception des travaux, faite avec ou sans réserve, la caution est libérée
> ou les sommes consignées sont versées à l’entrepreneur, même en l’absence de
> mainlevée, si le maître de l’ouvrage n’a pas notifié à la caution ou au
> consignataire, par lettre recommandée, son opposition motivée par
> l’inexécution des obligations de l’entrepreneur.

**A.1.9 — Les déchets** (rédactions d'Opus aux intitulés du décret ; §3.9 ; Q5).
Titre : « Déchets du chantier ». Une enveloppe par rubrique et par lieu.

> Estimation de la quantité totale de déchets : {quantité} {m³ | tonne(s)}.
>
> Collecte séparée prévue pour : {libellés, séparés par des virgules}. — ou —
> Aucune collecte séparée n’est prévue.
>
> Sur le chantier : {libellés de ce qui reste sur place, séparés par « ; »}.
>
> Points de collecte prévus :
> {raison sociale}, {adresse}, {code postal} {commune} — {type imprimé}
> (une ligne par lieu retenu, dans l'ordre du devis) — ou — Aucun dépôt : rien
> ne quittera le chantier.
>
> Estimation des coûts de gestion et d’enlèvement de ces déchets : {montant}{ HT}
> (compris dans les prix du devis).

(La dernière phrase : 110 caractères pour 250,00 € HT. « (compris dans les prix
du devis) » remplace « (montant indicatif, non ajouté au total du devis) » du v1
si Q5 = A ; si Q5 = B, « (en plus des prix du devis : voir la ligne « {désignation} ») »,
à écrire avec la réponse.)

Les types imprimés (`TYPES_INSTALLATION_IMPRIMES`) : Déchèterie publique ·
Déchèterie professionnelle · Point de reprise d’un distributeur de matériaux ·
Installation de tri, de transit ou de regroupement · Installation de
valorisation (recyclage) · Installation de stockage de déchets inertes ·
Installation de stockage de déchets non dangereux · Installation de stockage de
déchets dangereux · Plateforme de compostage ou de broyage de végétaux ·
Collecteur (benne posée sur le chantier) · **Dépôt de l’entreprise** · {le
libellé précisé, pour « autre »}.

**A.1.10 — Le label RGE et les sous-traitants** (rédactions d'Opus ; §3.10 ;
D14, DR6, DR8). Titre : « Travaux d’économies d’énergie ou d’énergie
renouvelable ». Une enveloppe par phrase.

> {libellés des travaux cochés que ce signe couvre, séparés par des virgules} :
> l’entreprise détient le label ou signe de qualité « {intitulé} »{ (délivré par
> {organisme}{, n° {référence}})}, valable jusqu’au {fin} ; son justificatif est à
> annexer à ce devis.  *(une phrase par signe retenu)*
>
> {libellés des travaux déclarés sur ce devis} : l’entreprise ne détient pas de
> label ou de signe de qualité pour ces catégories de travaux.
>
> L’entreprise ne recourt à aucun sous-traitant pour ces travaux.  — ou —
> Sous-traitants qui contribueront à l’exécution du contrat :
> {raison sociale}, SIRET {siret} : détient un label ou signe de qualité pour
> {travaux cochés couverts}, valable jusqu’au {fin}, son justificatif à annexer à
> ce devis ; ne détient pas de label ou de signe de qualité pour {travaux cochés
> non couverts}.  *(une phrase par sous-traitant ; l'une des deux moitiés seule
> quand l'autre est vide ; un label expiré ou qui ne couvre aucun travail coché :
> « ne détient pas … pour {tous les travaux cochés} »)*

**A.1.11 — La phrase des aides** (Q3, recommandation A ; 258 caractères ;
PROVISOIRE, J-V11), une fois, dès qu'un « ne détient pas » est imprimé :

> Lorsque l’octroi d’une aide financière est subordonné à la détention d’un
> label ou d’un signe de qualité pour une catégorie de travaux, cette aide ne
> peut pas être obtenue pour les travaux de cette catégorie réalisés par une
> entreprise qui ne le détient pas.

**A.1.12 — Les signatures** (§3.13 ; Q6, recommandation B). Titre : « Signatures »
(Oswald) ; les titres des colonnes en Inter gras. Dans l'enveloppe du dernier
élément qui précède (D10).

> **Pour l’entreprise** — {nom de l'entreprise, tel que l'en-tête l'imprime} —
> [zone] Date : — [zone de signature] Signature :
>
> **Le client** — {nom du client} — Bon pour accord sur le devis n° {numéro tel
> que l'en-tête l'imprime} d’un montant de {total TTC} TTC — [zone] Date : —
> [zone de signature] Signature :
>
> Fait en ……… exemplaires originaux.

(« Bon pour accord sur le devis n° DEV-2026-···· d’un montant de 1 516,30 € TTC » :
76 caractères ; « Fait en ……… exemplaires originaux. » : 34. Si Q6 = A : « Bon pour
accord » seul ; si Q6 = C : rien au-dessus de la date. En franchise, « TTC » est
retiré : le total s'appelle « Total », comme dans les totaux.)

**A.1.13 — Le paiement** (§3.6 ; Q1, recommandation A ; DR2).

> Aucun paiement ni aucune contrepartie, sous quelque forme que ce soit, ne sera
> reçu avant l’expiration d’un délai de sept jours à compter de la conclusion du
> contrat.  *(166 caractères ; sur chaque devis où `septJours` vaut)*
>
> L’acompte est payable à la signature du devis. · Les arrhes sont payables à la
> signature du devis. · La somme demandée d’avance est payable à la signature du
> devis.  *(« À la signature », PERMISE ; l'exception fermée de B.14)*
>
> L’acompte est payable au plus tôt le huitième jour suivant la conclusion du
> contrat. · Les arrhes sont payables … · La somme demandée d’avance est
> payable …  *(un acompte, hors `septJours`, pastille « Dès le 8e jour »)*

**A.1.14 — L'attestation décennale** (§3.11 ; 73 caractères ; DR8).

> Attestation d’assurance décennale de l’entreprise : à joindre à ce devis.

**A.1.15 — La place du bâtiment neuf** (§3.14 ; Q2, recommandation A ; la clé
`devis_chantier_neuf`, rang 15), à la place de la rétractation (13), de la demande
de commencer (16) et de la phrase des sept jours — les pièces remplacées (14)
restent :

> [prochaine version d’Opus : ce que le code de la construction demande pour un
> bâtiment neuf ou une transformation importante]

**A.1.16 — Les marqueurs nouveaux, et leur clé**

| marqueur | clé |
|---|---|
| [à compléter : quand se paie la somme demandée d’avance — pas avant sept jours pour ce client] (94 caractères ; sans « à la signature », CT5) | `devis_acompte_signature` |
| [à compléter : l’attestation de votre assurance décennale, ou « Non » dans « Le chantier »] | `devis_decennale` |
| [à compléter : la date de fin de votre attestation décennale] | `devis_attestation_date` |
| [à compléter : l’attestation de votre assurance décennale] | `devis_attestation` |
| [à compléter : ce que deviendront les déchets du chantier, ou « Non » si ce ne sont ni des travaux sur un bâtiment ni du jardinage] | `devis_dechets` |
| [à compléter : {les rubriques qui manquent} des déchets du chantier] | `devis_dechets_rubriques` |
| [à compléter : les travaux d’économies d’énergie de ce devis, ou « Aucun de ces travaux »] | `devis_energie` |
| [à compléter : {ce qui manque} — label RGE et sous-traitance] | `devis_energie_mentions`, `devis_energie_mentions_prudence` |
| [à compléter : un taux réduit sur un bâtiment neuf — voyez « Le chantier »] (sur la ligne) | `devis_taux_reduit_neuf` |
| [à compléter : voir l’en-tête] (30 caractères ; à la place d'une coordonnée qui manque dans l'avis ou le formulaire, D9, EC16) | aucune (le point est compté par l'en-tête) |

**A.1.17 — Les titres.** En Oswald : INFORMATIONS CONCERNANT L’EXERCICE DU DROIT DE
RÉTRACTATION · Droit de rétractation (seul, devis tout urgent) · Déchets du
chantier · Travaux d’économies d’énergie ou d’énergie renouvelable · Pièces,
éléments ou appareils remplacés · Certification du client pour le taux réduit
de TVA · Demande de commencer les travaux avant la fin du délai de rétractation ·
Signatures · MODÈLE DE FORMULAIRE DE RÉTRACTATION. En Inter gras : Droit de
rétractation et Effets de rétractation (intertitres de l'avis) · Pour
l’entreprise · Le client. « Bon pour accord » n'est plus un titre (Q6).

### A.2 Sur l'écran (jamais dans la page)

Les phrases de l'écran sont au §6, écrites une fois : « Ce que montre cet aperçu »,
un fait par phrase (§6.1) ; les trois raisons « liste non lue », avec « Revenir au
devis » (§3.16, §6.1) ; les aides de la saisie (§6.2) ; les trois avis sous « À
vérifier » (§6.4 : la réparation urgente hors domicile, 206 caractères ; le devis
mixte, « faites deux devis » ; le taux réduit, D26) ; l'aide du coût des déchets
(135 caractères, Q5 A) ; la phrase du rang 15 et son absence de bouton (§6.3).

### A.3 Le motif nouveau (phrase de la base ET du miroir, octet pour octet)

| clé | rang | nature | phrase | longueur |
|---|---|---|---|---|
| `devis_chantier_neuf` | 15 | prudence | Ce devis ne se remettra pas : pour un bâtiment neuf, le code de la construction peut imposer dix jours de rétractation, sans versement ni promesse de versement. Opus ne sait pas encore l’écrire. | 194 (MESURÉ ce soir, sous la borne de 200 du cas 24) |

`conso_modalites_signature` (rang 100 + position, au v1) : **abandonné** (D20,
BA1) — le détecteur rend `true` sur quatre phrases qui nient le paiement à la
signature (MESURÉ ce soir, `…/2c-2/v2-det.mjs`). Il n'y a donc qu'UN motif
nouveau, et aucune migration d'`emetteur_incomplet()`.

---

## Annexe B — `MENTIONS_OBLIGATOIRES`, la liste de départ (38 entrées, à fixer à la construction)

Écrite depuis le dossier juridique (`…/comprendre-droit.md` et les textes de
`…/2c-2/textes/` et `…/lot2c/droit/textes/`, LU), pas depuis la page. Les règles
qu'elle suit (§5.3, CT4) :

- **`qui`** : C = consommateur (`consommateur`), N = non professionnel
  (`non_professionnel`), H = petite entreprise hors de son activité
  (`professionnel_hors_activite`), P = `professionnel`, V = vide. « tous » = les
  cinq.
- **`nature`**, UNE par réponse, dans l'ordre C · N · H · P · V : **L** loi, **Pr**
  prudence, **O** règle d'Opus, **–** aucun. Convention : « L » pour C (ou H) veut
  dire que la loi le demande pour ce client DANS LE CAS qu'Opus suppose pour tous
  ses devis — hors établissement (décision du 09/11), dépannage (Q4 A) ; l'écran
  dit « Par prudence » là où Opus ne sait pas (§6). « O » pour P : la loi ne le
  demande pas à ce client, Opus l'imprime quand même. Les natures sont JUGÉES
  contre `scripts/donnees/grille-2c-2.json`, qui porte AUSSI les lignes 1 à 23
  (CT7 : une grille).
- **`quand`**, de la liste fermée du §5.3 ; **`ou`**, de la liste fermée : `enTete`,
  `emetteur`, `client`, `chantier`, `decompte`, `totaux`, `conditions`,
  `informations`, `dechets`, `energie`, `retractation`, `chantierNeuf`,
  `piecesRemplacees`, `certification`, `executionAnticipee`, `signatures`,
  `formulaire`, `aucun`.
- **`temoin`** : la sous-chaîne qui PROUVE la mention à sa clé `ou` — un texte
  « … » fixe, ou `{chemin}` (la valeur de ce chemin dans le cas composé) ; le
  marqueur de la clé quand la donnée manque.
- **`citation`** : les mots du texte, VERBATIM, une sous-chaîne exacte de
  `mentions-sources.json` — sauf pour la ligne 29 (une décision du propriétaire :
  `null`). Les citations s'écrivent à la construction, depuis les fichiers tirés de
  LEGI (R. 123-237 et R. 123-238 sont dans `…/lot2c/droit/textes/`, tirés le
  16/11, LU ce soir) ; la colonne n'est pas recopiée ici.
- **`faits`** : les chemins de `champs-instantane.json` que la mention lit (non
  recopiés ici : ils suivent du bloc nommé en `ou`, §3).

| # | `cle` | source (LU) | `qui` | `quand` | `ou` | `temoin` | `bloque` | nature C·N·H·P·V |
|---|---|---|---|---|---|---|---|---|
| 1 | `date_redaction` | arrêté 24/01/2017 art. 4 I ; L. 221-9 al. 1 | tous | `remise` | `aucun` | — (2c-3 la pose) | — | L·Pr·L·O·Pr |
| 2 | `nom_adresse_entreprise` | C. com. R. 123-237 ; L. 221-5 I 4° ; R. 111-1 1° | tous | `toujours` | `emetteur` | `{entreprise.raison_sociale}` | `entreprise`, `identite`, `adresse_etablissement`, `conso_adresse_etablissement`, `adresse_siege`, `conso_adresse_siege` | L·L·L·L·L |
| 3 | `forme_juridique` | R. 111-2 1° ; C. com. R. 123-238 | tous | `toujours` | `emetteur` | la forme imprimée (`{entreprise.forme}`) | `identite`, `nom_ei` | L·L·L·L·L |
| 4 | `immatriculation` | R. 111-2 3° ; C. com. R. 123-237, R. 123-238 | tous | `toujours` | `emetteur` | « RCS » ou « RNE » | `registre`, `capital` | L·L·L·L·L |
| 5 | `telephone_email` | L. 221-5 I 4° ; R. 111-1 1° ; R. 111-2 2° | C N H V | `toujours` | `emetteur` | « Tél. », « E-mail : » | `conso_telephone`, `conso_email` | L·Pr·L·–·Pr |
| 6 | `numero_tva` | R. 111-2 5° ; règle d'Opus (2b-2) | tous | `reel` | `emetteur` | `{numero_tva}` | `conso_tva_intra` | O·O·O·O·O |
| 7 | `regime_franchise` | CGI 293 E II | tous | `franchise` | `emetteur` | « TVA non applicable, article 293 B du CGI » | `regime_tva` | L·L·L·L·L |
| 8 | `nom_client` | arrêté art. 4 I | tous | `toujours` | `client` | `{client.nom}` | `devis_client`, `devis_pour_qui` | L·Pr·Pr·O·Pr |
| 9 | `lieu_execution` | arrêté art. 4 I | tous | `toujours` | `chantier` | « Lieu d’exécution : » | `devis_lieu` | L·Pr·Pr·O·Pr |
| 10 | `nature_travaux` | arrêté art. 4 I ; L. 221-5 I 1° | tous | `toujours` | `decompte` | `{première désignation}` | `devis_lignes` | L·Pr·L·O·Pr |
| 11 | `decompte_detaille` | arrêté art. 4 I et II | tous | `toujours` | `decompte` | `{première ligne chiffrée}` | `devis_lignes`, `devis_taux_sans_tva` | L·Pr·Pr·O·Pr |
| 12 | `frais_deplacement` | arrêté art. 4 I et II | tous | `toujours` | `conditions` | « Frais de déplacement : » ou « Déplacement offert » | `frais_deplacement` | L·Pr·Pr·O·Pr |
| 13 | `somme_globale` | arrêté art. 4 I ; L. 221-5 I 2° | tous | `toujours` | `totaux` | « Total » | — | L·Pr·L·O·Pr |
| 14 | `taux_tva_par_taux` | arrêté art. 4 I | tous | `reel` | `totaux` | « TVA » | — | L·Pr·Pr·O·Pr |
| 15 | `validite` | arrêté art. 4 I | tous | `toujours` | `enTete` | « Validité de l’offre : » | `devis_validite` | L·Pr·Pr·O·Pr |
| 16 | `payant_gratuit` | arrêté art. 4 I | tous | `toujours` | `enTete` | « Devis gratuit » ou « Devis payant : » | `devis_cout` | L·Pr·Pr·O·Pr |
| 17 | `delai_execution` | L. 221-5 I 3° ; L. 111-1 3° | tous | `toujours` | `chantier` | « Délai d’exécution : » | `devis_delai` | L·Pr·L·O·Pr |
| 18 | `garanties_legales` | L. 221-5 I 5° ; R. 111-1 3° | C N H V | `toujours` | `informations` | « Garantie légale : » | `conso_garantie_legale` | L·Pr·L·–·Pr |
| 19 | `garantie_commerciale_sav` | R. 111-1 4° | C N H V | `garantieEcrite` | `informations` | « Garantie commerciale : » ou « Service après-vente : » | — | L·Pr·Pr·–·Pr |
| 20 | `mediateur` | L. 221-5 I 6° ; L. 111-1 6° ; R. 111-1 7° | C N H V | `toujours` | `informations` | « Médiateur de la consommation : » | `conso_mediateur` | L·Pr·L·–·Pr |
| 21 | `modalites_paiement_execution_reclamations` | L. 221-5 I 4° ; R. 111-1 2° | C N H V | `toujours` | `conditions` | « Modalités de paiement : », « Modalités d’exécution : », « Réclamations : » | `conso_modalites_paiement`, `conso_modalites_execution`, `conso_reclamations` | L·Pr·L·–·Pr |
| 22 | `assurance_professionnelle` | R. 111-2 9° | tous | `toujours` | `informations` | « Couverture : » | — | L·Pr·Pr·O·Pr |
| 23 | `profession_reglementee` | R. 111-2 6° | C N H V | `reglementee` | `aucun` | — (`pas_encore`) | `conso_profession_reglementee` | L·Pr·Pr·–·Pr |
| 24 | `retractation_information` | L. 221-5 I 7° et 9° ; R. 221-3 et son annexe ; L. 221-18 | C N H V | `avis` | `retractation` | « Vous avez le droit de vous rétracter du présent contrat » | — | L·Pr·L·–·Pr |
| 25 | `formulaire_retractation` | L. 221-5 I 7° ; L. 221-9 al. 4 ; R. 221-1 et son annexe | C N H V | `formulaire` | `formulaire` | « MODÈLE DE FORMULAIRE DE RÉTRACTATION » | — | L·Pr·L·–·Pr |
| 26 | `pas_de_retractation_urgence` | L. 221-5 I 10° ; L. 221-28 8° | C N H V | `phraseUrgence` | `retractation` | « Les lignes marquées « réparation urgente » sont proposées à ce titre. » | — | L·Pr·L·–·Pr |
| 27 | `demande_execution_anticipee` | L. 221-25 ; L. 221-28 1° | C N H V | `avis` | `executionAnticipee` | « Je demande que l’exécution des travaux commence » | — | L·Pr·L·–·Pr |
| 28 | `sept_jours` | L. 221-10 ; L. 221-3 | C N H V | `septJours` | `conditions` | « ne sera reçu avant l’expiration d’un délai de sept jours » | `devis_acompte_signature` | O·O·O·–·O |
| 29 | `nature_acompte` | L. 214-1 ; décision du 03/11 (citation `null`) | tous | `acompte` | `totaux` | « Acompte » ou « Arrhes » | `devis_acompte_nature` | O·O·O·O·O |
| 30 | `exemplaire_date_signe` | L. 221-9 al. 1 ; C. civ. 1375 | tous | `toujours` | `signatures` | « Fait en ……… exemplaires originaux. » | — | O·O·O·O·O |
| 31 | `pieces_remplacees` | arrêté 24/01/2017 art. 4 III et annexe 2 | C N H V | `pieces` | `piecesRemplacees` | « Souhaitez-vous conserver les pièces » | — | L·Pr·Pr·–·Pr |
| 32 | `certification_10` | CGI 279-0 bis 3 ; BOI-LETTRE-000280 § 10 | tous | `reelTaux10` | `certification` | « Pour les travaux au taux de 10 % : » | `devis_taux_reduit_neuf` | L·L·L·L·L |
| 33 | `certification_55` | CGI 278-0 bis A IV ; BOI-LETTRE-000280 § 20 | tous | `reelTaux55` | `certification` | « Pour les travaux au taux de 5,5 % » | `devis_taux_reduit_neuf` | L·L·L·L·L |
| 34 | `retenue_garantie` | loi n° 71-584, art. 1er et 2 | tous | `retenue` | `conditions` | « Retenue de garantie : » | — | L·L·L·L·L |
| 35 | `dechets` | C. env. L. 541-21-2-3 ; D. 541-45-1 | tous | `dechets` | `dechets` | « Estimation de la quantité totale de déchets » ou le marqueur | `devis_dechets`, `devis_dechets_rubriques` | L·L·L·L·L |
| 36 | `attestation_decennale` | C. assur. L. 243-2 al. 2 | tous | `decennale` | `informations` | « Attestation d’assurance décennale de l’entreprise » ou le marqueur | `devis_decennale`, `devis_attestation_date`, `devis_attestation` | L·L·L·L·L |
| 37 | `label_et_sous_traitants` | C. conso L. 224-114 ; L. 224-115 | C N V | `energie` | `energie` | « Travaux d’économies d’énergie ou d’énergie renouvelable » ou le marqueur | `devis_energie`, `devis_energie_mentions`, `devis_energie_mentions_prudence` | L·Pr·–·–·Pr |
| 38 | `information_construction_neuve` | CCH L. 271-1 (avant-dernier al.), L. 271-2 | tous | `placeNeuf` | `chantierNeuf` | « [prochaine version d’Opus : » | `devis_chantier_neuf` | Pr·Pr·Pr·Pr·Pr |

Remarques :

- **Cinq entrées s'impriment chez TOUS quand la donnée existe** (2, 5, 18, 20, 21 :
  2c-1 imprime la ligne d'un « professionnel » s'il l'a écrite, et ne pose le
  marqueur que pour un client protégé, `mentionComptee`, LU) : pour 5, 18, 20, 21,
  le point 6 de `verifier-mentions` juge le `qui` sur ce qui est DÛ — la ligne ou
  son marqueur pour C N H V ; et, pour P, l'absence du MARQUEUR (pas de la ligne).
- **H et la loi** : L. 221-3 étend aux petites entreprises hors de leur activité
  les sections 2, 3 et 6 du chapitre des contrats hors établissement (LU ce soir) —
  donc L. 221-5 I (identité, coordonnées, prix, délai, garanties, médiateur,
  rétractation), L. 221-9, L. 221-10, L. 221-25. Il n'étend ni l'arrêté du
  24/01/2017, ni L. 224-114 (d'où « Pr » et « – » pour H aux lignes 8-9, 11-12,
  14-16, 22, 31, 37).
- **R. 111-2 4°, 7° et 8°** (l'autorité d'autorisation, les conditions générales,
  les clauses de législation et de juridiction) ne s'appliquent qu'« s'il y a
  lieu » et Opus n'en porte aucune (aucune colonne) : à dire au juriste, pas des
  entrées (DÉDUIT) ; le compte les nomme dans un commentaire.
- **La date de rédaction** (1) n'est posée qu'à la remise (2c-3) : son entrée
  existe dès 2c-2, `quand: 'remise'`, `ou: 'aucun'`, pour que 2c-3 ne puisse pas
  l'oublier ; 2c-3 changera son `ou` en `enTete`.
- Le compte (38) se fixe à la construction ; s'il bouge, c'est dans un commit qui
  dit pourquoi (§5.3).

---

## Annexe C — Ce qui a été mesuré, relu ou décidé ce soir (v2), et où

| quoi | comment | résultat |
|---|---|---|
| les longueurs des textes nouveaux et changés | `…/2c-2/v2-longueurs.mjs` (`node`), sur le texte exact de l'annexe A | rang 15 **194** ; sept jours 166 ; urgence 392 ; mixte 99 ; demande 214 ; aides 258 ; décennale 73 ; marqueur du rang 10 94 ; marqueur D9 30 ; « Bon pour accord sur le devis n° … » 76 ; « Fait en ……… » 34 ; préfixe du photovoltaïque 90 ; coût des déchets 110 ; départ du délai 89 ; avis de l'urgence 206 ; aide du coût 135 ; aucun « artisan », aucune apostrophe droite |
| les caractères | `…/2c-2/v2-mesures.mjs` : les plages de `POINTS_POLICES` (`src/data/polices-devis.js`) | tous couverts par Inter (400 et 700), « □ », « ³ », « … », « · », « ’ », « « » » compris |
| le détecteur « à la signature » | `…/2c-2/v2-det.mjs`, sur `parleDUnPaiementALaSignature` (`src/lib/emetteur.js`) | **`true` sur quatre phrases qui nient** le paiement à la signature → le motif `conso_modalites_signature` abandonné (D20, BA1) |
| les mots de B.14 sur les sources | `…/critique-controles/mots-critique.mjs`, rejoué | 13 sources sur 16 accusées → les sources hors de `src/`, B.14 par l'objet exporté (D22, D24, CT3) |
| ce que B.16 voit | `…/critique-controles/aides.mjs /home/user/opus-project`, rejoué | B.16 aveugle aux aides calculées par une fonction → parcours en profondeur et sortie des fonctions (D25, CT15) |
| les espaces de la page de 2c-1 | lecture de `src/lib/document-devis.js` et des trois annexes de LEGI | 142 sur 142 et 37 sur 37 ordinaires ; les annexes : ordinaires ; le BOFiP : U+00A0 avant « % » → D7 (CT9) |
| les signatures seules sur une page | `pdftotext` sur `…/critique-ecran/sorties/E5-apres.pdf` | page 4 : les signatures seules → la même enveloppe que le dernier élément (D10, EC1) |
| les cas de `cas-remise.json` qui portent des lignes d'un autre artisan | lecture du fichier | **11 cas** (116, 117, 118, 157, 158, 160, 175, 202, 203, 221, 222) → `docDuCasRemise` filtre (BA3) |
| le fragment SQL du rang 15 | lecture de `supabase/schema.sql` 16334-16529 et de `scripts/verifier-devis.mjs` 9382-9464, 12481-12539 | fin du rang 14 interne l.16502, externe l.16503 ; la lecture de `:9459` ; « 22 » en dur à `:9464` → §4.2 |
| les comptes de `verifier-apercu` | lecture | B.3 : `PAGE` 27, `PAS_ENCORE` 15 ; A.6 : `VERSION_INSTANTANE === 1` ; B.15 `:4385-4410` |
| les lectures des listes | `src/lib/api.js:2196-2260` ; `src/lib/instantane-devis.js:250-264` | ordre `created_at, id` ; `null` seulement pour une table absente (PGRST205, 42P01) |
| les textes de droit | `…/2c-2/textes/` et `…/lot2c/droit/textes/` (tirés de LEGI le 16/11, quotidiennes balayées jusqu'au 28/11 : `…/sorties/surveillance-16-28.txt`) | L. 221-3, L. 221-5, L. 221-9, L. 221-10, L. 221-25, L. 221-28, R. 221-1, R. 221-3 et annexes, L. 224-114, L. 224-115, L. 242-51, L. 243-2, CCH L. 271-1 et L. 271-2, C. civ. 532, 1121, 1375, 1787, CGI 279-0 bis, 278-0 bis A, 293 E, BOI-LETTRE-000280, BOI-TVA-LIQ-30-20-90-40, loi 71-584, D. 541-45-1, C. com. R. 123-237 et R. 123-238 |
| le code | lecture seule, HEAD `31f7554` | cité à sa place |
| la vraie base | connecteur de lecture, **la forme seulement** (aucun nom, texte ni prix lu) | 3 devis ; aucun « Oui » au bâtiment neuf (pour les droits, ni pour la TVA) ; aucune ligne de travaux d'énergie cochée ; un brouillon porte un coût de déchets écrit ; PostgreSQL 17 ; l'ACL et la version d'ICU relues pour le relevé avant (BA9) |
| ce qui n'a PAS été mesuré | — | la mise en page WebKit des blocs nouveaux (rien n'est construit) ; le saut `break-before: page` sous WebKit ; la parité recto verso ; Hermes ; l'iPhone ; Légifrance (403) |
