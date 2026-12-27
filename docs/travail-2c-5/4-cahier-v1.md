# Cahier de l'étape 2c-5 — ranger les devis validés, et la nouvelle version (v1)

> **Cahier v1, écrit le 27/12/2026** sur `5a7847f`, à partir des trois
> lectures du même jour, rangées à côté de lui :
>
> - `docs/travail-2c-5/1-lecture-plan.md` — le plan, le « lot 4 » d'octobre,
>   les décisions déjà prises (citée « lecture 1 ») ;
> - `docs/travail-2c-5/2-lecture-code.md` — le code et la vraie base, relevée
>   par sa FORME le 27/12 (citée « lecture 2 ») ;
> - `docs/travail-2c-5/3-lecture-droit.md` — le droit et les textes d'Opus
>   (citée « lecture 3 »).
>
> Les trois existent ; aucune ne manque. Ce cahier se lit SEUL : il ne
> renvoie aux lectures que pour le détail. Il sera critiqué (quatre
> critiques adverses, comme 2c-4), puis réécrit (v2) ; les questions du §2
> ne seront posées au propriétaire qu'après la v2. **Aucune ligne de code de
> 2c-5 n'est écrite par ce cahier**, rien n'a été écrit sur la vraie base.
>
> **Ce que ce cahier a relu lui-même** dans le dépôt (sur `5a7847f`), en plus
> de ce que disent les lectures : `fige_le_devis` (`supabase/schema.sql:19757-19800`),
> `mes_devis_en_liste` (`:20381-20403`), `devis_statut_check` et
> `devis_remis_check` (`:14351-14364`), la liste nommée de l'instantané
> (`:16830-16860`), `idx_devis_id_pro` (`:17562`), la phrase d'OP017
> (`:15022-15040`), `rowToDevis` (`src/lib/devis.js:1982`), le texte de la
> suppression (`src/lib/devis.js:9103`), `ouvrirUnDevis`
> (`src/OpusApp.js:4663-4670`), `FOND_PAR_ETAT` et `CarteDevis`
> (`src/screens/DevisScreen.js:88-98`), `VERSION` (`src/data/legal.js:32`),
> « Combien de temps » (`src/data/legal.js:2806-2815`), la règle « aucune
> durée de conservation d'un devis » (`scripts/verifier-legal.mjs:1534-1547`),
> 4b.19 (`scripts/verifier-devis.mjs:24569-24640`), l'impression d'une
> réserve (`src/lib/document-devis.js:879-880`), le plafond du poids
> (`scripts/lire-exports.mjs:163`, `:172`), `PastilleBascule`
> (`src/components/FiltresPlace.js:81`), `jourAParis` et `joursEntre`
> (`src/lib/formats.js:506`, `:185`), et l'essai de 2c-4b sur l'iPhone
> (`docs/travail-2c-4/10-essai-iphone-2c-4b.md`). Les autres références
> fichier:ligne viennent des lectures, qui les ont lues elles-mêmes.
>
> Étiquettes : **LU** (fichier:ligne, ou source datée), **MESURÉ** (commande,
> relevé ou journal nommé), **DÉDUIT** (raisonnement, non éprouvé). Méthode :
> **« Accélérer »** (décision du 08/11/2026) — une seule relecture adverse par
> sous-étape construite ; seul un défaut qui perd des données, affiche un fait
> faux ou touche à la sécurité relance un tour.

---

## 0. En une page — pour le propriétaire

**Ce que 2c-5 apporte à l'artisan.** Aujourd'hui, un devis validé reste
« Validé » pour toujours : Opus ne sait pas ce que le client a répondu, et
« Mes devis » finira en cimetière. Avec 2c-5 :

1. **Vous notez la réponse de votre client** sur un devis validé : « il
   accepte », « il refuse », ou « il demande des modifications ». Pour un
   accord, vous dites aussi QUAND il vous est arrivé et de quelle façon
   (par message, sur papier, de vive voix). Vous pouvez changer ou retirer
   cette note à tout moment : c'est votre classement.
2. **« Mes devis » se classe en cases** : Brouillons, En attente, À modifier,
   Acceptés, Refusés, et (si vous le choisissez, Q1) Sans suite. Chaque case
   dit combien elle contient. « En attente » met en tête les devis dont la
   validité finit bientôt : ce sont ceux à relancer.
3. **Opus calcule la fin de validité** de chaque devis (la date du devis
   plus le nombre de jours que vous avez écrit), la montre sur la fiche, et
   refuse de noter « accepté » un accord arrivé après cette fin (Q3).
4. **« Refaire » prépare une nouvelle version** d'un devis validé : un
   nouveau brouillon avec les mêmes lignes et les mêmes conditions, que vous
   modifiez puis validez ; elle prend un NOUVEAU numéro. L'ancien devis ne
   change pas, et sa fiche dit qu'une nouvelle version existe.

**Ce que 2c-5 n'apporte PAS**, et c'est voulu :

- **la signature de votre client dans Opus** : c'est un lot à part, après
  2c-5 (votre décision du 09/11). Quand vous notez « accepté », c'est VOTRE
  déclaration : elle classe vos devis, elle ne prouve rien à l'égard de votre
  client. Ce qui le prouve, c'est ce qu'il vous a signé ou écrit — gardez-le ;
- **aucune facture**, aucun chantier créé, aucun tableau de bord ;
- **aucun envoi automatique, aucune relance automatique** de votre client :
  Opus n'écrit jamais à votre client. Pour relancer, vous l'appelez, ou vous
  renvoyez le devis par « Envoyer à votre client », comme aujourd'hui ;
- **aucune date de fin du délai de rétractation** ni du délai avant paiement :
  elle dépend de la réponse d'un juriste (J-V1), et une date fausse pourrait
  vous faire encaisser trop tôt ;
- **la suppression automatique au bout d'un an** des devis jamais acceptés
  (votre décision du 17/10, « Un an, puis effacé ») : ce cahier recommande de
  la construire plus tard, avec l'écran qui fera ré-accepter les conditions
  d'utilisation (Q6). Il n'y a encore rien à effacer : la vraie base ne
  porte aucun devis validé (MESURÉ le 27/12, lecture 2 §1.1).

**Le découpage proposé** (§3) :

| sous-étape | ce qu'elle livre | migration | essai iPhone |
|---|---|---|---|
| **2c-5a** | noter la réponse ; la fin de validité ; « Mes devis » en cases | oui (une table, une fonction de lecture, la liste) | oui |
| **2c-5b** | « Refaire » : la nouvelle version, reliée à l'ancienne | oui (trois colonnes, une fonction) | oui |
| **2c-5c** | la page de la nouvelle version dit « Ce devis remplace le devis n° … » (si Q5 = A) | oui (l'instantané en version 4) | oui |
| **la purge à un an** | reportée (si Q6 = A) : avec l'écran de ré-acceptation des conditions | — | — |

**Avant de construire, une décision de poids** (Q7) : l'application publiée
n'a plus que 26 091 octets de marge sous l'alarme que le projet s'est fixée,
et 2c-5 en coûtera probablement de 40 000 à 65 000 (§11). On vous prévient
donc AVANT, comme le 14/12.

**Ce qui reste en essai** : tout. Chaque page porte « Document d’essai — sans
valeur ». **Aucun vrai devis pour un vrai client** avant la réponse d'un
juriste à J-V1 et l'écran de ré-acceptation des conditions d'utilisation.
Chaque essai sur votre iPhone qui valide un devis prend un vrai numéro pour
toujours (§1.3).

---

## 1. Les décisions déjà prises, et leur source

### 1.1 Celles du propriétaire (elles font foi)

Mot pour mot quand le document le donne ainsi (lecture 1 §2 ; ses numéros de
ligne valent pour `5a7847f`).

| date | décision | ce qu'elle impose à 2c-5 | source |
|---|---|---|---|
| 17/10 | « Un an, puis effacé » (un devis jamais accepté) | une purge, son mécanisme, un paragraphe de la politique de confidentialité ; le point de départ n'est pas dit | LU `docs/PLAN-DEVIS.md:3416` |
| 17/10 | « On rencontre le client sur place […] Très souvent le client qui accepte le retourne signé par e-mail. Des fois ça arrive de le faire en papier et le faire signer sur place, mais c'est très rare. » | l'accord par courriel est le cas ordinaire ; « accepté le …, par message » | LU `docs/PLAN-DEVIS.md:3420-3424` |
| 19/10 | les règles D1 à D12, « les écrire avant le chiffrage » | D5 (ce qui est posé après la validation ne vit pas dans la ligne `devis`), D6 (le particulier ne lit jamais la ligne `devis`), D9 (`accepte` est un fait tracé par le pro), D10 (« Refaire » recopie les liens d'origine), D11 (une clé `on delete set null` d'un devis validé ne passe qu'à vide) | LU `docs/PLAN-DEVIS.md:3509`, `:3546-3561` |
| 08/11 | « Accélérer » | une relecture par sous-étape | LU `docs/PLAN-DEVIS.md:3918` |
| 09/11 | le tri des devis : « « en attente », puis « à modifier », « accepté », « refusé », rangés dans des zones à part ; rien n'est perdu, l'artisan peut revenir dessus et changer » ; « à modifier » fait une NOUVELLE version, reliée à la première | **le cœur de 2c-5** : des cases, un classement réversible, la nouvelle version | LU `docs/PLAN-DEVIS.md:3949` (le mot à mot d'origine n'est pas établi, lecture 1 §2) |
| 09/11 | le moment de la signature : « les devis restent « en attente », et l'artisan les classe lui-même » | aucune question « quand a-t-il été signé ? » ; le cas le plus protecteur pour tous | LU `docs/PLAN-DEVIS.md:3948` |
| 09/11 | la signature par le client dans Opus : « après 2c, en lot à part » | hors de 2c-5 | LU `docs/PLAN-DEVIS.md:3950` |
| 25/11 | « Oui, que des essais » | `STATUT` reste `'essai'` ; aucun vrai devis | LU `docs/PLAN-DEVIS.md:4334` |
| 26/11 | « DEV-2026-0001 (Recommandé) » | une nouvelle version prend son propre numéro au compteur, sans suffixe | LU `docs/PLAN-DEVIS.md:4521` ; `supabase/schema.sql:14364` (relu) |
| 07/12 | J-V1 (« un devis de fourniture et pose est-il une vente ou un service ? ») : « Pas encore » | aucun vrai devis ; aucune date de rétractation calculée | LU `docs/PLAN-DEVIS.md:5000-5004` |
| 10/12 | Q1 « Valider et numéroter (Recommandé) » | « Validé » reste le mot de l'écran ; `remis` reste le nom interne | LU CLAUDE.md, « Valider et numéroter un devis — étape 2c-3b », table des décisions |
| 10/12 | Q2 « Oui, avec confirmation (Recommandé) » : supprimer un devis validé | un devis validé se supprime en entier, avec son document ; son numéro n'est jamais redonné. **Prise avant que « accepté » existe** : Q4 | idem |
| 10/12 | Q3 « Phrase maintenant, écran après (Recommandé) » | l'écran de ré-acceptation des conditions est une petite étape à part, avant le premier vrai devis | idem |
| 10/12 | Q4 « Ta présentation seulement (Recommandé) » | une nouvelle version se valide, elle aussi, dans la présentation enregistrée | idem |
| 14/12 | « Relever l'alarme (Recommandé) » | alarme à 8 227 733 octets ; sous 15 000 octets de marge, on prévient AVANT | LU `scripts/lire-exports.mjs:163`, `:172` (relu) |
| 15/12 | les 200 places de « Mes devis » : « Plus tard (Recommandé) » | rouvert si les cases changent la liste (T17) | LU `docs/A-FAIRE.md:8848-8857` |
| 15/12 | « Validé en noir (Recommandé) » ; « Afficher le nom figé » | les pastilles nouvelles se règlent avec elle ; la carte d'un devis validé lit le nom FIGÉ du client | LU `docs/PLAN-DEVIS.md:5254-5256` |
| 22/12 | Q2 de 2c-4, « Rien n'est gardé (Recommandé) » | **aucune date d'envoi** : 2c-5 ne s'appuie sur aucune ; aucun texte ne dit « envoyé » ni « reçu » | LU `docs/PLAN-DEVIS.md:5352`, `:5489-5490` |
| 22/12 | Q6 de 2c-4, le formulaire de rétractation en fichier à part : « Plus tard (Recommandé) » | hors de 2c-5 | LU `docs/PLAN-DEVIS.md:5358` |

**Une décision voisine, à ne pas confondre** (lecture 3 §2.1) : la case
« client d'accord » écartée le 22/12 visait l'accord du client pour RECEVOIR
le devis par courriel (L. 221-8), pas l'acceptation du devis. Elle ne couvre
pas 2c-5 ; mais sa raison vaut à l'identique : une note posée par l'artisan
ne prouve pas que le client a dit oui.

### 1.2 Ce que ce cahier tranche, sans question (avec sa raison)

| n° | décision | raison |
|---|---|---|
| T1 | **La réponse du client vit dans une table à part, `devis_suites`**, une ligne au plus par devis validé ; **`devis.statut` garde exactement deux valeurs**, `brouillon` et `remis` | `fige_le_devis` refuse toute modification d'un devis validé, statut compris, sauf la cascade D11 (relu `schema.sql:19757-19800`) ; `remis` est lu à la lettre par `devis_remis_check`, la règle d'envoi de l'espace `devis`, `ranger_le_document` et `valider_devis` (lecture 1, annexe), et une vingtaine de fois dans le téléphone (lecture 2 §1.4). Un devis « accepté » dans `statut` ne pourrait plus ranger son document, et une version d'Opus en retard ne l'ouvrirait plus (`ouvrirUnDevis` n'ouvre que `brouillon` ou `remis`, relu `src/OpusApp.js:4663-4670`). D5 dit la même chose. Le figeage n'est pas touché |
| T2 | **Trois réponses, en liste fermée : `accepte`, `refuse`, `a_modifier`** (l'orthographe sans accord du §3.9 du plan) ; « en attente » = aucune ligne. **Aucune valeur `expire` rangée, aucune `retracte`** | la décision du 09/11 ; « expiré » se CALCULE (T7) : un état rangé deviendrait faux le lendemain sans un travail planifié, qui n'existe pas (`pg_cron` non installé, MESURÉ lecture 2 §1.1). La rétractation d'un client après son accord (L. 221-21) est rare et sa conservation est au juriste (J-C12) : plus tard |
| T3 | **La réponse est réversible par l'artisan** : il la change ou la retire à tout moment ; aucune ligne d'historique | « rien n'est perdu, l'artisan peut revenir dessus et changer » (09/11). Changer une réponse « accepté » demande une confirmation à l'écran (« Vous l’aviez noté accepté le … »), pas un refus de la base |
| T4 | **Une réponse ne se note que sur un devis VALIDÉ dont le document a été RANGÉ** (le bloc figé porte un `document_chemin`) ; jamais sur un brouillon ni sur un devis « à ranger » | « sans fichier qui existe, « le client a accepté ce devis » ne désigne rien » (LU `docs/PLAN-DEVIS.md:2300-2302`) ; un brouillon n'est pas une offre (Opus ne le donne à personne). Garde tenue par la BASE (OP035) |
| T5 | **« Accepté » porte deux dates qui ne disent pas la même chose** : `accord_le` (une date, que l'artisan DÉCLARE : le jour où l'accord lui est arrivé — la date du contrat, C. civ. 1121) et `note_le` (un horodatage, posé par la BASE par `clock_timestamp()` : le moment où l'artisan l'a noté) ; plus la façon, `accord_moyen`. « Refusé » et « à modifier » ne portent que `note_le` | lecture 3 §0 point 2 et §2.2 ; la règle « un fait qui engage est daté par la base » vise `note_le`, le droit vise `accord_le`. Un refus n'a pas besoin d'une date déclarée : rien ne la lirait aujourd'hui (la règle « une colonne a un lecteur ») |
| T6 | **Les bornes de `accord_le` sont tenues par la base, dans un déclencheur**, jamais dans une contrainte `check` : pas avant le jour de Paris de la validation ; pas après le jour de Paris de l'écriture ; et (si Q3 = A) pas après le dernier jour de validité | une contrainte `check` ne peut appeler qu'une fonction `IMMUTABLE`, et `current_date` ne l'est pas (le piège du §3.9 du plan, « jamais mesuré », lecture 1 §1.3) : un déclencheur l'évite sans avoir à le mesurer. Les jours se jugent à l'heure de Paris, comme l'année du numéro (`schema.sql:14361`) |
| T7 | **La fin de validité se calcule, elle n'est jamais rangée** : dernier jour de validité = le jour de Paris de `remis_le` + `validite_jours` jours, CE jour compris ; caduc le lendemain ; aucune prorogation au jour ouvrable. **La base fait foi** (`now()` à l'heure de Paris) ; le téléphone recalcule pour l'affichage, par des chaînes « AAAA-MM-JJ » et `jourAParis` (relu `src/lib/formats.js:506`), jamais `new Date('2026-…')` | la page imprime « Validité de l’offre : N jours à compter de la date du devis » (LU `src/lib/document-devis.js:795`) ; « un devis qui expire aujourd'hui n'est pas encore expiré » (LU `docs/PLAN-DEVIS.md:2291`) ; la règle du code civil n'est écrite que pour la rétractation (L. 221-19), pas pour l'offre ; en cas de doute, la borne la plus tardive (lecture 3 §3.1). Exemple : devis du 10/12/2026, 30 jours → valable jusqu'au 09/01/2027 inclus. Au juriste : J-C2 |
| T8 | **Aucune acceptation tacite ni automatique** : un devis sans réponse dont la validité est passée n'est jamais « accepté » ni « refusé » | C. civ. 1120 : le silence ne vaut pas acceptation (LU, lecture 3 §1.1) ; déjà au plan (`docs/PLAN-DEVIS.md:2262-2263`) |
| T9 | **Aucune acceptation partielle** : rien du devis ne change quand on note sa réponse ; les options que le client choisit ne se notent pas en 2c-5 | C. civ. 1118 al. 3 (LU) ; le montant d'un devis à options accepté n'est pas connu d'Opus : J-C4, plus tard (§13) |
| T10 | **Aucun motif de refus** écrit | minimisation (RGPD 5.1.c) : un motif nommerait souvent le client ou un concurrent (lecture 3 §2.2) |
| T11 | **L'écriture passe par des droits de COLONNE, la RLS et un déclencheur `security invoker`** ; aucune fonction `security definer` nouvelle en 2c-5 | la discipline de 49.7 (lecture 2 §1.2) ; une fonction `definer` de plus agrandirait les listes fermées de `verifier-lectures` et l'exception C16 de `verifier-legal` pour rien |
| T12 | **Une écriture tardive ne gagne pas** : changer ou retirer une réponse se fait « si `note_le` vaut encore celle que j'ai lue » ; sinon 0 ligne, l'écran dit « modifiée entre-temps » et relit ; une création en double rend 23505 et l'écran relit | le procédé de la base de postes (lot P, `modifie_le` conditionné) ; deux téléphones, ou une requête restée en route, ne doivent pas remettre une ancienne réponse |
| T13 | **Rien pour `anon` ; un particulier ne lit rien** ; la ligne part avec son devis (clé étrangère composée `(devis_id, pro_id)` vers `devis (id, pro_id)`, `on delete cascade` — l'index `idx_devis_id_pro` existe, relu `schema.sql:17562`) et avec le compte | D6 ; le modèle du bloc figé (2c-3b-1). Supprimer un devis (Q2 du 10/12) emporte sa réponse sans toucher le figeage |
| T14 | **« Mes devis » reste UNE lecture**, `mes_devis_en_liste`, **même signature, mêmes valeurs d'`etat`** (`a_ranger`, `brouillon`, `valide`) ; ce qui est nouveau arrive DANS l'objet `devis` de chaque ligne, sous UNE clé, `rangement` | changer la forme de retour demanderait `drop function`, que le connecteur refuse (lecture 2 §6, piège 2) ; une version d'Opus en retard ignore une clé inconnue (`rowToDevis` ne prend que des champs nommés, relu `src/lib/devis.js:1982`) et affiche le devis comme avant. Une seule clé : aucune collision avec une colonne de `devis` (2c-5b en ajoute) |
| T15 | **La règle de la case (« zone ») s'écrit UNE fois, dans la base**, par une fonction `rangement_du_devis(p_devis uuid) returns jsonb` (`security invoker`), qu'appellent `mes_devis_en_liste` (pour chaque ligne) et la fiche (par `api.unDevisValide`, dont le NOM ne change pas) | une règle écrite deux fois diverge ; le téléphone n'a qu'un miroir pour la démonstration et l'affichage entre deux lectures, prouvé par une parité sur la sortie de la vraie fonction (§7.4) |
| T16 | **L'ordre de la base** : à ranger, brouillons, en attente (la fin de validité la plus proche d'abord), à modifier, acceptés, refusés, sans suite ; dans chaque case sauf « en attente », le plus récent d'abord ; 201 lignes au plus ; **le total de chaque case compté AVANT la coupe** (une fonction de fenêtre) | « En attente » trié par fin de validité EST la liste « à relancer » du plan, sans date d'envoi (C8, lecture 1 §3) ; ce que la coupe à 201 enlève doit être le moins utile (les plus anciens classés), et les nombres des pastilles doivent rester vrais (lecture 2 §6, piège 12) |
| T17 | **Les 200 places ne bougent pas** (décision du 15/12) ; quand la liste est coupée, le pied le dit, avec les totaux vrais de chaque case | T16 rend la coupe moins grave ; la décision se repose en §13 |
| T18 | **« À relancer » n'est pas un geste** : la case « En attente » triée par fin de validité, et une mention « Plus que N jours de validité » à 7 jours ou moins. Relancer, c'est l'artisan (un appel, ou « Envoyer à votre client » de nouveau, dont le message « Voici le devis n° … » reste juste) ; **aucune notification, aucun message d'Opus au client, aucun rappel programmé** | Opus ne garde aucune date d'envoi (22/12) ; le client est une fiche du carnet, sans compte (D1, `docs/PLAN-DEVIS.md:2432`) ; l'agent qui répondrait « Quels devis dois-je relancer ? » est une action IA, qui ne s'ajoute plus « à la main » (CLAUDE.md) |
| T19 | **Les textes de 2c-5 vivent dans un fichier pur à eux**, `src/lib/reponse-devis.js` (objet `TEXTES_DE_LA_REPONSE`), avec le miroir des cases et le calcul de la fin de validité | une clé de plus dans `TEXTES_DE_LA_VALIDATION` ferait recompter N28bis (83 clés figées, `scripts/verifier-legal.mjs:4695-4723`) ; c'est le choix de 2c-4 (T17, `TEXTES_DE_L_ENVOI`) ; un fichier qui n'importe que des fichiers purs se fait tourner par `node` |
| T20 | **La fiche d'un devis validé reçoit la réponse et les gestes par `OpusApp`** (des rappels, comme `onSupprime`) ; elle gagne UN import (un composant `ReponseDuDevis`), ce qui fait rougir 4b.19 (e) : **une recopie de 4b.19, décidée, dite dans le message du commit**. Aucun `api.<nom>` nouveau dans la fiche, aucun effet de plus | 4b.19 fige les imports, les effets, la liste des `api.<nom>` et la colle de l'envoi de la fiche (relu `scripts/verifier-devis.mjs:24569-24640`) : passer les gestes par `OpusApp` laisse (b), (c) et (d) intacts (lecture 2 §6, piège 6) |
| T21 | **« Refaire » est une fonction de la base**, `refaire_devis(p_devis uuid, p_nouveau uuid) returns uuid`, `security invoker`, atomique ; l'identifiant de la nouvelle version est choisi par le téléphone | tout ou rien : une coupure ne laisse pas une version à moitié recopiée ; 500 lignes en un ordre coûtent moins d'une demi-seconde (lecture 2 §3.5) ; un second appui rend 23505 au lieu d'une seconde version (la règle de 49.2) |
| T22 | **Ce que « Refaire » recopie** : l'en-tête par une liste NOMMÉE (objet, lieu, délai, retenue, réduction, acompte et sa nature et son échéance, validité, « à quel titre » ET son témoin `pour_qui_client`, la question TVA du chantier, la décennale, le prix du devis lui-même, les déchets, l'énergie) ; les lignes (types, désignations, quantités, prix, taux, « Offert », « réparation urgente ») ; le client ; les liens d'origine et la `source`. **Ce qu'il ne recopie jamais** : `statut`, le numéro et sa date, les totaux (recalculés par la base), les dates, `generation`, **et la réponse « Pour les droits de votre client » (`chantier_neuf_conso`), laissée VIDE** | lecture 2 §3.1 : recopier « Oui » ferait poser par `tient_le_devis` une confirmation datée du jour de la copie, que l'artisan n'a pas relue, et qui retire au client ses 14 jours ; vide, c'est le cas le plus protecteur, et l'artisan répond de nouveau s'il le faut |
| T23 | **Le lien vers l'ancienne version : `remplace_id` SANS clé étrangère**, plus `remplace_numero` et `remplace_jour`, **copiés de l'ancienne par la base** à la création ; aucun des trois ne se modifie ensuite ; **un devis ne se refait qu'une fois** (un index unique partiel sur `remplace_id`) ; **`fige_le_devis` n'est pas touché** | avec une clé `on delete set null`, supprimer l'ancienne version (Q2) quand la nouvelle est validée ferait REFUSER la suppression (OP003 : la porte D11 ne connaît que trois colonnes, relu `schema.sql:19786-19792`) ; sans clé, rien ne cascade (le précédent : `dechets_lieux`, 2b-5). Les copies du numéro et de la date gardent la nouvelle version lisible même si l'ancienne est supprimée — c'est ce que la page lira en 2c-5c |
| T24 | **La nouvelle version prend un NOUVEAU numéro à SA validation**, au compteur de son année ; aucun suffixe (« -v2 ») ; aucune colonne « numéro de version » | `devis_remis_check` impose la forme exacte du numéro (relu `schema.sql:14359-14364`) ; « Nouvelle version du devis n° … » dit tout ce qu'un client et l'artisan ont besoin de savoir ; une colonne de plus n'aurait pas de lecteur nécessaire |
| T25 | **Pas de « Refaire » sur un devis noté accepté** ; pour des travaux en plus ou différents, l'artisan fait un nouveau devis (« Nouveau devis ») | un devis accepté est un contrat, qui ne se modifie que du consentement des deux (C. civ. 1193, LU lecture 3 §1.1) ; une « nouvelle version » qui le « remplacerait » dirait le contraire. L'avenant est un lot à part (§13). Garde tenue par la base (OP036) |
| T26 | **Les liens d'origine sont recopiés (D10)** ; si la base en refuse un (OP013 la fiche ou la demande n'est plus à vous ; OP017 vingt devis déjà pour cette demande ; OP020 un blocage), **« Refaire » est refusé avec sa phrase**, et l'écran propose « Nouveau devis » | recopier sans le lien contournerait en silence la politesse du blocage (OP031 refuserait la validation d'un devis lié) ; refuser et le dire est honnête. La phrase d'OP017, « supprimez un brouillon », est fausse quand les vingt sont validés (relu `schema.sql:15022-15040`) : elle est corrigée en 2c-5b |
| T27 | **L'ancienne version ne change jamais** ; « Remplacé par DEV-… » est une LECTURE à rebours ; elle quitte la case « À modifier » pour « Sans suite » quand sa nouvelle version est VALIDÉE (pas avant : un brouillon n'est pas une offre) | D5 ; la décision du 09/11 (« à modifier » mène à une nouvelle version reliée) |
| T28 | **Aucune date de fin de rétractation ni de paiement n'est affichée** après une acceptation | le point de départ dépend de J-V1 et de N2 ; la date d'accord est une déclaration ; une date fausse pourrait faire encaisser trop tôt (L. 221-10, nullité par L. 242-1) — lecture 3 §2.6 |
| T29 | **Deux codes : OP035** (une réponse refusée par la base, avec un `detail` : `non_valide`, `non_range`, `avant`, `futur`, `caduc`) et **OP036** (« Refaire » refusé, avec un `detail` : `non_valide`, `accepte`) ; **le prochain code libre devient OP037** | un code par geste, un détail par cause : le procédé d'OP022 (lot S-c) ; la phrase vit dans `src/lib/erreurs.js`, donc elle suit la version de l'application |
| T30 | **La démonstration fait vivre les trois réponses, la validité dépassée et « Refaire »** (les jumeaux de `src/data/devis-demo.js`, chargé sous `__DEV__`), prouvés par la parité des gestes (`supabase/cas-validation.json`) | la règle du projet ; sans graine de démonstration, les cases ne se verraient nulle part sans `.env` |
| T31 | **Aucune trace d'envoi n'est réintroduite**, et aucun texte ne dit « envoyé », « reçu » ou « parvenu » d'Opus | Q2 du 22/12 ; les deux phrases des CGU du 22/12 (« Opus ne l’envoie pas lui-même, ne sait pas s’il est arrivé, et n’en garde aucune trace ») restent vraies : noter un accord n'est pas une trace d'envoi |
| T32 | **Supprimer un devis non accepté reste permis comme aujourd'hui** (Q2 du 10/12) ; la confirmation dit en plus, tant que la validité court, que l'offre n'est PAS retirée | supprimer dans Opus ne touche pas le PDF qu'a le client : jusqu'à la fin de la validité, il peut encore l'accepter (C. civ. 1116, lecture 3 §3.4). Aujourd'hui la phrase dit seulement « sa copie y reste » (relu `src/lib/devis.js:9103`) |
| T33 | **La copie de l'accord du client n'est pas rangée dans Opus en 2c-5** (si Q2 = A) : le texte dit à l'artisan de la garder là où elle est (sa messagerie) | ranger une photo ou un PDF du client demanderait une règle nouvelle de l'espace `devis` (qui n'accepte que `<entreprise>/<devis>.pdf` d'un devis `remis`), son ménage par la fonction `compte`, l'export, et du poids (lecture 1 C13) ; c'est le pendant de la signature dans Opus, un lot à part |

### 1.3 À dire au propriétaire, pas à lui demander

- **Chaque essai sur votre iPhone qui valide un devis prend un vrai numéro
  pour toujours.** Le compteur 2026 de votre compte vaut 2 depuis l'essai du
  27/12 (MESURÉ, `docs/travail-2c-4/10-essai-iphone-2c-4b.md`) : le prochain
  devis validé portera `DEV-2026-0003` avant le 1er janvier, `DEV-2027-0001`
  après. L'essai de 2c-5b (« Refaire ») valide DEUX devis (l'ancien et la
  nouvelle version) : deux numéros de plus.
- **Votre attestation décennale est à renouveler** : valable au 01/01/2027,
  plus au 26/01/2027 (relevé par la forme le 27/12, même fichier). Pour les
  essais de janvier, répondez « Non » à la question décennale, ou rangez
  d'abord la nouvelle dans « Mon entreprise » : sinon un devis d'essai ne se
  validera pas.
- **Noter « accepté » ne prouve rien à l'égard de votre client** (C. civ.
  1363 : « Nul ne peut se constituer de titre à soi-même », LU lecture 3
  §1.3). Cela sert à classer vos devis — et, plus tard, à empêcher qu'un devis
  accepté soit effacé au bout d'un an. La preuve, c'est ce que votre client a
  signé ou écrit : gardez-le.
- **Supprimer un devis d'Opus ne le retire pas chez votre client** : jusqu'à
  la fin de sa validité, il peut encore l'accepter (lecture 3 §3.4).
- **Une nouvelle version ne retire pas d'elle-même l'ancienne.** Deux offres
  peuvent courir en même temps : dites à votre client laquelle vaut (ou, si
  Q5 = A, la page de la nouvelle le dit).
- **Le mot « ranger » change de sens** : « Ranger le document » (2c-3b, le
  PDF mis à l'abri) n'a rien à voir avec ranger un devis dans une case. Les
  textes de 2c-5 disent « case » ou « classer », jamais « ranger », pour ne
  pas confondre (lecture 1 §1.1).

### 1.4 Le « lot 4 » d'octobre : ce que 2c-5 en reprend, et ce qu'il laisse

2c-5 est l'héritière du « lot 4 — Le cycle de vie : relancer, accepter,
refuser, expirer, refaire » (LU `docs/PLAN-DEVIS.md:2244-2300`), écrit en
octobre avant tout le code. Point par point (lecture 1 §1.2 et §3) :

| lot 4 | dans 2c-5 |
|---|---|
| statut étendu sur `devis` + liste blanche du verrou (L1, L2) | **non** : T1 (le verrou n'a plus de liste blanche, et c'est voulu) |
| `signe_le` et ses bornes (L3) | repris sous le nom `accord_le` (T5, T6), seulement pour « accepté » |
| `acceptation_recue_le` posée par la base (L4) | `note_le` (T5) — mais c'est la date de la NOTE, pas celle où l'accord est arrivé |
| `mention_accord` (L5) | **non** : la page imprime déjà « Bon pour accord sur le devis n° … » (2c-2) ; ce que le client écrit est sur SA copie |
| `refuse_le` (L6) | `note_le` suffit (T5) |
| `remplace_id`, `version` (L7) | `remplace_id` + deux copies (T23) ; pas de « version » (T24) |
| l'acompte en % ou en € (L8) | **fait** au lot 2a |
| `devis-delais.js` : J+14, J+7, caducité (L9) | caducité oui (T7, dans `reponse-devis.js`) ; J+14 et J+7 **non** (T28) |
| refuser d'accepter un devis caduc (L10) | Q3 |
| pastilles « À relancer / En cours / Classés » (L11) | remplacées par les cases du 09/11 (Q1) |
| aucune acceptation tacite ni partielle ; « jamais signé électroniquement » (L12-L14) | **tenus** (T8, T9, §6.3) |
| « À relancer » (L15) | T18 |
| « supprimer un devis remis est refusé » (L21) | **contredit** par Q2 du 10/12 ; pour un devis accepté : Q4 |
| la purge à un an, l'archive, le téléchargement à la suppression du compte (10.3) | Q6 |

---

## 2. Les questions au propriétaire

Sept questions, chacune une décision qui change le travail. Pour chacune :
les réponses possibles, celle que ce cahier recommande, et ce qu'elle
décide. Écrites pour quelqu'un qui débute.

**Q1 — Les cases de « Mes devis ».** Le 09/11, vous avez dit : « en
attente », « à modifier », « accepté », « refusé ». Il reste deux cas sans
case : un devis resté sans réponse dont la validité est passée, et l'ancienne
version d'un devis que vous avez refait.

- **A. Une case de plus, « Sans suite », qu'Opus remplit tout seul** :
  validité dépassée sans réponse, ou ancienne version remplacée ; chaque
  carte y dit pourquoi. Les cases : Brouillons · En attente · À modifier ·
  Acceptés · Refusés · Sans suite. *(recommandée)*
- B. Vos quatre cases seulement (plus Brouillons) ; un devis à la validité
  dépassée reste dans « En attente » avec la mention « Validité dépassée ».
- C. Les trois cases du plan d'octobre : « À relancer / En cours / Classés ».

*Pourquoi A :* « En attente » reste la liste de ce qu'il faut relancer, au
lieu de se remplir de devis morts ; un devis sans réponse n'est pas
« refusé » (le silence ne vaut ni oui ni non). *Ce qu'elle décide :* la
valeur `sans_suite` de la base, l'ordre de la liste, une pastille.

**Q2 — Ce que vous notez quand votre client accepte.**

- **A. La date à laquelle vous avez eu son accord (« Aujourd’hui », « Hier »
  ou « Une autre date », rien de choisi d'avance) et de quelle façon (par
  message, sur papier, de vive voix). La copie de son accord reste dans votre
  messagerie : Opus ne la range pas encore.** *(recommandée)*
- B. La même chose, et vous joignez dans Opus la copie de son accord (le
  devis signé scanné, ou son message en PDF ou en photo).
- C. Seulement « accepté », sans date ni façon.

*Pourquoi A :* la date est celle du contrat, et elle sert à refuser un
accord arrivé trop tard (Q3) ; B demande un espace de rangement nouveau, son
nettoyage à la suppression du compte, l'export et du poids : elle ira mieux
avec le lot de la signature. *Ce qu'elle décide :* `accord_le` et
`accord_moyen` (A), ou en plus une colonne, une règle du stockage (l'espace
`devis` n'accepte aujourd'hui que le PDF d'un devis validé) et le ménage du
compte à revérifier (B).

**Q3 — Un accord arrivé APRÈS la fin de validité du devis.** Votre devis
était valable jusqu'au 09/01, votre client répond le 15/01.

- **A. Opus refuse de le noter « accepté », dit pourquoi, et vous propose de
  faire une nouvelle version, datée du jour où vous la validerez.**
  *(recommandée)* Un accord arrivé AVANT la fin, que vous notez après, reste
  accepté : c'est la date que vous déclarez qui compte, pas celle de la note.
- B. Opus le note « accepté hors délai », et c'est à vous de dire à votre
  client que vous maintenez votre prix.

*Pourquoi A :* le code civil dit que l'offre tombe à la fin du délai fixé
(article 1117) ; le contrat ne se forme pas sur ce devis-là. Une nouvelle
version donne une page datée et une nouvelle validité. *Ce qu'elle décide :*
la garde `caduc` d'OP035 dans la base (A), ou une valeur de plus (B). Au
juriste : J-C3.

**Q4 — Supprimer un devis noté accepté.** Le 10/12, vous avez permis de
supprimer un devis validé ; « accepté » n'existait pas. Or un devis accepté
est un contrat, que la loi peut obliger à garder plusieurs années.

- **A. Permis, avec une confirmation plus forte** qui dit que c'est un
  contrat et vous propose d'en garder d'abord une copie (« Envoyer à votre
  client », puis « Enregistrer dans Fichiers »). *(recommandée)*
- B. Interdit tant que le compte existe (sauf si vous retirez d'abord la
  réponse « accepté »).
- C. Comme aujourd'hui, sans rien de plus.

*Pourquoi A :* l'obligation de garder pèse sur vous, pas sur Opus ; Opus ne
peut pas la tenir jusqu'au bout (votre compte peut partir) ; l'empêcher
ferait croire le contraire (lecture 3 §4.3). *Ce qu'elle décide :* un texte
(A), ou un déclencheur de la base qui refuse la suppression et laisse passer
celle du compte (B).

**Q5 — La page de la nouvelle version.**

- **A. Elle imprime, sous son numéro, « Ce devis remplace le devis n° DEV-…
  du … », d'office.** *(recommandée — sous-étape 2c-5c)*
- B. Rien sur la page : Opus le dit seulement dans Opus (la fiche, « Mes
  devis ») ; à vous de le dire à votre client.

*Pourquoi A :* sans cette phrase, votre client a deux offres valables en
main, et peut accepter l'ancienne, peut-être moins chère ; avec elle, il sait
laquelle signer. *Ce qu'elle coûte :* une page qui change, donc la
« photo » des devis (l'instantané) passe en version 4, et une migration de la
base AVANT le `git pull` ; c'est le moment le moins cher, puisque la vraie
base n'a aucun devis validé. *Ce qu'elle décide :* la sous-étape 2c-5c
existe ou non. Au juriste : J-C5 (les mots exacts).

**Q6 — La suppression automatique au bout d'un an des devis jamais
acceptés** (votre décision du 17/10).

- **A. Plus tard, dans l'étape de l'écran de ré-acceptation des conditions
  d'utilisation, avant le premier vrai devis.** *(recommandée)* D'ici là,
  vos devis restent tant que vous ne les supprimez pas, comme aujourd'hui.
- B. Maintenant, dans une sous-étape 2c-5d, à la fin de 2c-5.

*Pourquoi A :* il n'y a rien à effacer (aucun devis validé sur la vraie
base, et aucun vrai devis avant J-V1) ; c'est le geste le plus dangereux du
module — effacer des fichiers chaque nuit, sans vous, avec la clé de
service — ; il demande d'installer deux extensions dans la base et de poser
un secret ; et la règle doit être écrite dans les conditions d'utilisation
et ACCEPTÉE par les artisans, ce que fera justement l'écran de
ré-acceptation (un seul écran au lieu de deux). Et un danger, à régler avant
d'effacer quoi que ce soit : un devis réellement accepté par courriel, que
vous n'auriez pas noté, serait effacé — il faudra vous prévenir avant
(§3.5). *Ce qu'elle décide :* 2c-5d existe ou non.

**Q7 — Le poids de l'application publiée.** Il reste 26 091 octets sous
l'alarme que le projet s'est fixée (8 227 733), et 2c-5 en coûtera
probablement de 40 000 à 65 000. Ce n'est pas une limite d'Apple : rien ne
casse au-delà.

- **A. Relever l'alarme de 100 000 octets (8 327 733)**, comme le 14/12 ; la
  règle « sous 15 000 octets de marge, on vous prévient avant » ne change pas.
  *(recommandée)*
- B. D'abord un lot à part qui sort de la version publiée le code de la
  démonstration sans `.env` (environ 100 000 octets gagnés, mesuré le 11/12,
  à remesurer) ; il ne sert jamais dans la version publiée, qui a toujours
  son `.env` (DÉDUIT, à vérifier dans `eas.json`), mais c'est un gros
  remaniement d'`api.js`.
- C. Réduire 2c-5 (par exemple sans la case « Sans suite » ni le calendrier).

*Pourquoi A :* B est utile mais risqué au milieu du module des devis ; il
vaudra la peine avant les factures, qui pèseront plus. *Ce qu'elle décide :*
`PLAFOND_HBC_IOS` (A), un lot de plus avant 2c-5a (B), ou moins d'écran (C).

**Après les réponses, avant le commit des textes** (pas une décision de
produit, mais un texte qui vous engage, comme le 16/12 et le 22/12) : la
phrase ajoutée à la condition d'utilisation « Vos devis », mot pour mot
(§6.2), à approuver telle quelle.

---

## 3. Le périmètre et le découpage

### 3.1 Dedans, dehors

| | dans 2c-5 ? | où, ou pourquoi pas |
|---|---|---|
| noter « accepté / refusé / à modifier », réversible | oui | 2c-5a |
| la fin de validité calculée, « validité dépassée » | oui | 2c-5a |
| « Mes devis » en cases, avec leurs nombres | oui | 2c-5a |
| « à relancer » | oui, comme un ordre de liste (T18) | 2c-5a |
| « Refaire » : la nouvelle version reliée | oui | 2c-5b |
| la page de la nouvelle version dit qu'elle remplace | si Q5 = A | 2c-5c |
| la purge à un an des devis jamais acceptés | si Q6 = B | 2c-5d ; sinon l'étape de ré-acceptation (§3.5) |
| la copie de l'accord du client rangée dans Opus | si Q2 = B | 2c-5a ; sinon le lot de la signature |
| la date de fin de rétractation et du paiement | non | T28 (J-V1) |
| la signature du client dans Opus | non | lot à part (09/11) |
| la facture, le chantier, le tableau de bord | non | modules 3, §12, 4 |
| l'agent qui relance, toute notification au client | non | T18 |
| « rétracté », les options choisies, l'avenant | non | §13 |
| l'écran de ré-acceptation des conditions | non | petite étape à part (Q3 du 10/12) |
| le téléchargement des devis à la suppression du compte | non (un texte seulement, §6.1) | avec la purge (§3.5) |

### 3.2 2c-5a — la réponse du client, et « Mes devis » en cases

**But.** Qu'un artisan classe ses devis validés, voie lesquels relancer, et
que la base tienne chaque règle (T1 à T19, T29 à T33).

**La migration A** (une seule) : la section 57 de `schema.sql` (nouvelle,
avant l'export) — la table `devis_suites`, sa RLS, ses droits, son
déclencheur ; la fonction `rangement_du_devis` ; `mes_devis_en_liste`
recréée, même signature (§4.5) ; `mes_donnees()` avec une clé de plus ; le
balayage de la section 43 rejoué. Aucun ordre qui commence par `drop` ou
`delete` ; aucune ligne réécrite.

**L'écran** : `src/lib/reponse-devis.js` (pur) ; « Mes devis » en cases
(`src/screens/DevisScreen.js`) ; la fiche (`src/screens/FicheDevisValide.js`,
un import, T20) et son bloc `src/components/ReponseDuDevis.js` (la ligne de
validité, la réponse notée, « Noter la réponse de votre client », la feuille) ;
`src/lib/api.js` (`noterLaReponse`, `retirerLaReponse`, `unDevisValide`
étendu, la liste) ; `src/OpusApp.js` (les rappels) ; `src/lib/erreurs.js`
(OP035) ; la confirmation de suppression (T32, et Q4) ; la démonstration.

**Les textes légaux** (§6) et `VERSION`. **Les contrôles** (§7), le banc
(§8), la relecture unique, l'essai sur la vraie base (§9.1), l'iPhone
(§10.1).

### 3.3 2c-5b — « Refaire » : la nouvelle version

**But.** Qu'un devis validé, non accepté, se refasse en une nouvelle version
reliée, sans jamais toucher l'ancien (T21 à T27).

**La migration B** : dans la section 49, EN PLACE, trois colonnes sur `devis`
(`remplace_id uuid`, `remplace_numero text`, `remplace_jour date`, nullables,
sans défaut), leur contrainte (les trois ensemble ou aucun) et l'index unique
partiel ; `remplace_id` dans le droit `insert` de 49.7 (pas dans `update`) ;
`tient_le_devis()` complété (à l'insertion : l'ancienne version existe, est à
l'artisan, est validée, n'est pas notée acceptée ; il pose les deux copies) ;
la fonction `refaire_devis` ; la phrase d'OP017 corrigée ; `rangement_du_devis`
recréée (la case « sans suite » pour une ancienne version remplacée,
`remplacee_par`) et `mes_devis_en_liste` recopiée si son corps change.

**L'écran** : « Refaire (nouvelle version) » sur la fiche, et sa
confirmation ; la saisie de la nouvelle version (« Nouvelle version du devis
n° … du … ») ; la fiche de l'ancienne (« Nouvelle version en préparation » /
« Remplacé par DEV-… ») ; « Mes devis » (une mention sur la carte du
brouillon) ; OP036 ; la démonstration.

**Aucun texte légal ne change, sauf** « Ce que nous collectons » (le devis
qu'une nouvelle version remplace, son numéro et sa date) — donc `VERSION`
monte une fois de plus (ou les deux sous-étapes partagent une `VERSION` si
2c-5b suit de près : à décider à la construction).

### 3.4 2c-5c — la page de la nouvelle version (si Q5 = A)

**But.** Que la page d'une nouvelle version imprime « Ce devis remplace le
devis n° DEV-2026-0003 du 12/12/2026. » sous son numéro, et que rien d'autre
ne change sur aucune page.

**La migration C** : `instantane_du_devis` en version 4 (deux chemins de
plus dans l'objet `devis` : `remplace_numero`, `remplace_jour`) ;
`rendus_acceptes()` garde `{3, 5, 6}` et ajoute `{4, 6, 6}` (la composition
monte à 6 ; le gabarit reste 6 si la ligne réutilise une classe existante de
`devis-html.js`, sinon 7). **Les deux règles de livraison de 2c-3b** : la
migration part avec le triplet AVANT le `git pull`, et le nombre de devis
« à ranger » de la vraie base est compté avant (le message du commit le
dit). **Entre la migration et le `git pull`, l'ancienne application refuse
l'aperçu de TOUS les devis** (« La base d’Opus est plus récente que cette
version de l’application… », le refus `version_base` de 2c-3a) et la
validation (OP033) : on fait le `git pull` aussitôt.

**L'écran** : la phrase est une rédaction d'Opus, rangée dans `OPUS`
(`src/data/mentions-devis.js`) ; la composition la pose sous le numéro
(`src/lib/document-devis.js`), pour l'aperçu comme pour la page validée ;
un exemple d'Opus Dev, « Exemple : nouvelle version », et son empreinte dans
« Détails de la fabrication ».

### 3.5 La purge à un an — reportée (si Q6 = A), et ce qu'elle demandera

**Pourquoi la reporter** (lecture 2 §5, lecture 3 §4) :

- **rien à purger** : 0 devis validé sur la vraie base (MESURÉ le 27/12) ;
  le premier vrai devis ne peut pas exister avant J-V1 et l'écran de
  ré-acceptation, donc ne peut pas avoir un an avant longtemps ;
- **rien ne s'exécute tout seul** dans Supabase aujourd'hui : `pg_cron` et
  `pg_net` sont disponibles mais pas installés ; et la base **refuse**
  d'effacer un fichier du stockage par SQL (le déclencheur
  `storage.protect_delete`, « Use the Storage API instead », MESURÉ lecture 2
  §1.1). Il faut donc une fonction Edge appelée chaque nuit par `pg_cron` et
  `pg_net`, avec la clé de service gardée dans Supabase Vault (installé),
  posée par le propriétaire lui-même ;
- **c'est le geste le plus large du projet** : effacer, sans personne, des
  PDF et des devis ;
- **Opus est sous-traitant** (RGPD 28.3.a, LU lecture 3 §1.6) : effacer au
  bout d'un an est une règle du service, qui doit être écrite dans les
  conditions et acceptée — or aucun écran ne fait encore ré-accepter les
  conditions ; et les textes ne peuvent pas promettre « un an » tant qu'aucun
  code ne le tient (`scripts/verifier-legal.mjs:1539-1547`, relu) ;
- **le danger** : un devis accepté par courriel que l'artisan n'a pas noté
  serait effacé — une perte de données. 2c-5a construit la note « accepté »
  dont la purge aura besoin ; la purge, elle, devra prévenir avant.

**Ce qu'elle demandera, le jour venu** (pour ne pas le redécouvrir) :

1. les décisions : le point de départ de l'année (recommandé : la fin de
   validité, lecture 3 P1) ; les brouillons concernés ou non (lecture 3
   P2) ; prévenir un mois avant, par une notification qui nomme le devis
   (lecture 3 P10) ;
2. une fonction de sélection exécutable par le seul rôle de service ; une
   fonction Edge `purge` qui retire le PDF par l'API du stockage, PUIS le
   devis (l'ordre de Q2), compte ce qu'elle a fait et dit ce qu'elle n'a pas
   pu faire (« Ménage incomplet ») ; `pg_cron` et `pg_net` installés par une
   migration (une décision du propriétaire) ; le secret dans Vault ;
3. les textes : « Combien de temps », la CGU « Vos devis », « Les clients
   que vous enregistrez » (les deux branches), `CE_QUI_RESTE_D_UN_CLIENT` —
   les phrases de la lecture 3 §5.1 —, et la règle « aucune durée de
   conservation d'un devis » de `verifier-legal` réécrite EN LE DISANT (la
   seule durée permise sera celle que la purge tient, comparée à son code) ;
4. le téléchargement proposé à la suppression du compte (RGPD 28.3.g) ;
5. « au moins un an » pour les services à la personne (arrêté du 17/03/2015,
   connu par une fiche de l'INC seulement) : le départ « fin de validité » le
   tient ;
6. au juriste : J-C7, J-C8, J-C9.

### 3.6 L'ordre de livraison, et les commits

Pour chaque sous-étape, dans cet ordre (la règle posée après la perte du
16/12 : **chaque étape finie est commitée ET poussée aussitôt**, avec « NE
PAS FAIRE git pull AVANT LA MIGRATION 2c-5x » dans le titre tant que la
migration n'est pas appliquée) :

1. la base dans `schema.sql`, son essai, `npm run essais-sql` ;
2. les fonctions pures (`reponse-devis.js`) et leurs vérifications ;
3. l'API et la démonstration (les jumeaux), la parité régénérée par la vraie
   fonction ;
4. l'écran ;
5. les textes légaux et `VERSION` (après l'accord du propriétaire sur la
   phrase de la CGU) ;
6. les contrôles restants ; la vérification d'ensemble (les 60 contrôles,
   le linter, les quatre exports et `lire-exports`, `mesure-devis`) ;
7. le banc des sabotages (§8), puis la relecture unique (quatre angles, un
   contradicteur par constat) et ses corrections ;
8. la migration sur la vraie base — **construite** par un script qui prend
   chaque morceau dans `schema.sql`, **simulée** deux fois sur une imitation
   de la vraie base, **gardée** par le md5 de son texte, avec
   `set local lock_timeout = '5s'`, **avec l'accord du propriétaire, Opus
   fermé sur les deux iPhone**, relevée avant et après par la forme ;
9. l'essai sur la vraie base (§9) ; le relevé de fin ;
10. le `git pull` du propriétaire, puis l'essai sur son iPhone (§10) ;
11. la documentation de fin (CLAUDE.md, `docs/A-FAIRE.md`, `docs/PLAN-DEVIS.md`
    10.36).

**Aucun module natif, aucun paquet nouveau, aucune reconstruction** (DÉDUIT :
les cases réutilisent `PastilleBascule`, la feuille `FeuilleBas`, les dates
`Calendrier`, qui existent tous). Sur le PC : `git pull`, puis
`npx expo start -c`.

---

## 4. La base

### 4.1 La réponse du client : la table `devis_suites` (2c-5a)

Une section nouvelle, **57**, rangée avant l'export (`mes_donnees()` reste la
dernière fonction du fichier, CLAUDE.md « Le chantier ») et avant le
balayage de la section 43.

| colonne | type | qui la pose | pourquoi |
|---|---|---|---|
| `devis_id` | `uuid`, clé primaire | l'artisan (le devis qu'il classe) | une réponse au plus par devis (T1) |
| `pro_id` | `uuid not null` | l'artisan ; la clé étrangère composée la rend juste | la RLS et la cascade |
| `suite` | `text not null` | l'artisan | `accepte`, `refuse`, `a_modifier` (T2) |
| `accord_le` | `date` | l'artisan, seulement pour `accepte` | le jour où l'accord lui est arrivé (T5) ; borné par le déclencheur (T6) |
| `accord_moyen` | `text` | l'artisan, seulement pour `accepte` | `message`, `papier`, `oral` (si Q2 = A ou B) |
| `note_le` | `timestamptz not null` | **la base** (`clock_timestamp()`, à chaque écriture) | le moment de la note (T5), et la valeur que conditionne une écriture tardive (T12) |

- **La clé étrangère** : `(devis_id, pro_id)` vers `public.devis (id, pro_id)`
  `on delete cascade` (l'index `idx_devis_id_pro`, relu `schema.sql:17562`).
  On ne range pas la réponse de son devis chez un autre artisan (23503, sans
  oracle) ; la réponse part avec le devis (Q2 du 10/12) et avec le compte.
- **Les contraintes, toutes en `_check`** (sinon `src/lib/erreurs.js`, qui
  reconnaît le nom d'une contrainte à son suffixe, rendrait un message
  anonyme — la leçon du carnet de clients) :
  - `devis_suite_check` : `suite in ('accepte', 'refuse', 'a_modifier')` ;
  - `devis_suite_accord_check` : `(suite = 'accepte') = (accord_le is not null
    and accord_moyen is not null)` — un accord porte sa date et sa façon,
    rien d'autre n'en porte ;
  - `devis_suite_moyen_check` : `accord_moyen is null or accord_moyen in
    ('message', 'papier', 'oral')`.
- **Si Q2 = C**, ni `accord_le` ni `accord_moyen` : la garde `caduc` de Q3
  ne peut alors plus se tenir (elle juge la date déclarée), et Q3 tombe.
- **Si Q2 = B**, une colonne `copie_chemin` de plus, une règle d'envoi de
  l'espace `devis` pour `<entreprise>/<devis>-accord.<pdf|jpg|png>`, l'espace
  ouvert aux images, la fonction `compte` qui en tient compte (déjà : elle vide
  l'espace `devis`), une ligne de l'export, et une sous-étape entière de plus
  dans les essais (DÉDUIT de lecture 1 C13). Ce cahier ne le détaille pas.

### 4.2 Les états, et les transitions (une liste fermée, dans les deux sens)

L'état d'un devis VALIDÉ, vu par 2c-5, est fait de trois choses
indépendantes : la **réponse notée** (aucune, `accepte`, `refuse`,
`a_modifier`) ; la **validité** (en cours ou dépassée, CALCULÉE) ; et, en
2c-5b, **le remplacement** (une nouvelle version validée existe, CALCULÉ).
`devis.statut` ne bouge jamais (T1).

| de | vers | qui | permis ? | garde de la base |
|---|---|---|---|---|
| aucune | `accepte` | l'artisan | oui, si le document est rangé | OP035 `non_valide`, `non_range`, `avant`, `futur`, et (Q3 = A) `caduc` |
| aucune | `refuse` | l'artisan | oui, si le document est rangé | OP035 `non_valide`, `non_range` |
| aucune | `a_modifier` | l'artisan | oui, si le document est rangé | idem |
| `accepte` | `refuse`, `a_modifier` | l'artisan | **oui** (T3), avec une confirmation à l'écran | aucune de plus |
| `refuse`, `a_modifier` | `accepte` | l'artisan | oui | comme « aucune → `accepte` » |
| `refuse` ↔ `a_modifier` | | l'artisan | oui | aucune |
| `accepte` | `accepte` (autre date, autre façon) | l'artisan | oui | les bornes de `accord_le` |
| toute réponse | aucune (« Retirer la réponse ») | l'artisan | **oui** (T3) | aucune ; une confirmation à l'écran si c'était `accepte` |
| tout | — | le temps | la validité passe d'« en cours » à « dépassée » ; **jamais l'inverse**, et jamais une réponse posée par le temps (T8) | calculé (§4.4) |
| validité dépassée | `accepte` | l'artisan | seulement avec une `accord_le` dans la validité (l'accord était arrivé à temps) | OP035 `caduc` (Q3 = A) |
| — (2c-5b) | « remplacé » | Opus, quand la nouvelle version est validée | calculé, jamais écrit ; ne change ni la réponse ni le devis | — |
| `accepte` | « Refaire » | l'artisan | **non** (T25) | OP036 `accepte` |

**Ce qui ne revient jamais en arrière** : un devis validé ne redevient jamais
brouillon (le figeage) ; une validité dépassée ne redevient jamais en cours
(son calcul ne dépend que de dates figées) ; un numéro n'est jamais redonné ;
une nouvelle version ne « dé-remplace » son ancienne que si elle est
supprimée (Q2 du 10/12) — alors l'ancienne n'a plus de remplaçante, et
« Refaire » redevient possible sur elle.

### 4.3 Qui écrit : droits de colonne, RLS, et `tient_la_suite_du_devis()`

- **La RLS** : une politique `for all to authenticated`, `using` et `with
  check` `pro_id in (select public.mes_entreprises())` (la forme non corrélée
  du lot 1, qui ne coûte qu'un appel par requête). **`for all`, c'est quatre
  portes** (CLAUDE.md, section 31) : ici les quatre sont voulues — lire,
  créer, changer, retirer sa propre réponse. Rien pour `anon`.
- **Les droits** : `revoke all … from anon` ; `revoke all … from
  authenticated`, puis `grant select, delete`, `grant insert (devis_id,
  pro_id, suite, accord_le, accord_moyen)`, `grant update (suite, accord_le,
  accord_moyen)`. `note_le` n'est dans aucun droit : un client qui l'envoie
  rend 42501 sur la requête ENTIÈRE. Ni `truncate`, ni `references`, ni
  `trigger`. La table naît sans MAINTAIN depuis M1d (lecture 2 §6, piège 17) :
  ses droits se relisent EN VALEUR ABSOLUE après la migration.
- **Le déclencheur** `tient_la_suite_du_devis()`, `before insert or update`,
  `security invoker`, `set search_path = public` :
  1. en modification, `devis_id` et `pro_id` ne changent pas ;
  2. il relit le devis et son bloc figé (sous la RLS de l'appelant) : absent
     ou pas `remis` → OP035 `non_valide` ; `document_chemin` vide → OP035
     `non_range` (T4) ;
  3. pour `accepte` : `jour_validation = (remis_le at time zone
     'Europe/Paris')::date`, `aujourd_hui = (now() at time zone
     'Europe/Paris')::date` ; `accord_le < jour_validation` → OP035 `avant` ;
     `accord_le > aujourd_hui` → OP035 `futur` ; et (Q3 = A)
     `accord_le > jour_validation + validite_jours` → OP035 `caduc` ;
  4. `new.note_le := clock_timestamp()`, toujours (la valeur que le client
     aurait envoyée ne compte pas — elle serait d'ailleurs refusée par les
     droits).
- **Aucune fonction `security definer`** (T11). Le déclencheur relit
  `devis` et `devis_figes` sous la RLS : la réponse d'un devis d'un autre
  n'a rien à relire, donc OP035 `non_valide` — la même réponse que pour un
  devis inventé (pas d'oracle).
- **Une écriture tardive** (T12) : `update … where devis_id = $1 and note_le
  = $2` et `delete … where devis_id = $1 and note_le = $2` ; 0 ligne → l'écran
  dit « Cette réponse a été modifiée entre-temps : la voici. » et relit. Une
  création en double → 23505 → l'écran relit.

### 4.4 La fin de validité, calculée par la base (T7)

```sql
-- dans rangement_du_devis, pour un devis validé :
v_fin      := (d.remis_le at time zone 'Europe/Paris')::date + d.validite_jours;
v_depassee := (now() at time zone 'Europe/Paris')::date > v_fin;
```

- **Une addition de `date`** : aucun changement d'heure ne s'y glisse
  (contrairement à une addition d'intervalles sur un `timestamptz`). Le seul
  piège est le jour de départ : un devis validé le 31/12 à 23 h 30 UTC l'est
  le 01/01 à Paris, et son année est celle de Paris (`schema.sql:14361`, relu)
  — l'essai le joue (§4.11).
- **`validite_jours` vide sur un devis validé** ne peut pas arriver (le motif
  `devis_validite` bloque la validation, `valider_devis` refuse tant qu'un
  motif reste — lecture 3 §0 point 4) ; s'il arrivait, `v_fin` est vide, le
  devis reste « En attente » sans mention, et rien ne lève (DÉDUIT ; l'essai
  le prouve en forçant le cas par l'éditeur SQL dans un `begin … rollback`).
- **Le téléphone** recalcule la même chose pour l'affichage entre deux
  lectures et pour la démonstration (`finDeValidite`, `reponse-devis.js`),
  par `jourAParis` et `joursEntre` (relus `src/lib/formats.js:506`, `:185`) ;
  à minuit, la réponse de la base l'emporte (la leçon « deux jours, deux
  horloges » de 2b-3).

### 4.5 « Mes devis » : `rangement_du_devis` et `mes_devis_en_liste`

**`rangement_du_devis(p_devis uuid) returns jsonb`** (2c-5a), `stable`,
`security invoker`, `set search_path = public`, `set timezone = 'UTC'`
(comme `instantane_du_devis`) ; retirée à `public` et `anon`, rendue à
`authenticated`. Un devis absent ou d'un autre : OP027 (la phrase
d'`instantane_du_devis`). Elle rend :

```json
{ "zone": "en_attente", "raison": null, "jour": "2026-12-28",
  "fin_validite": "2027-01-09", "validite_depassee": false,
  "suite": null }
```

`jour` est le jour de Paris que la base a utilisé : le téléphone juge le
miroir à ce même jour (la parité, §7.4), et l'écran ne recalcule qu'entre
deux lectures.

`suite`, quand il y en a une : `{ "suite": "accepte", "accord_le":
"2027-01-05", "accord_moyen": "message", "note_le": "…" }`. En 2c-5b, une
clé de plus : `remplacee_par` (`null`, ou `{ "id", "numero", "statut" }` de la
nouvelle version). La **règle de la case**, dans cet ordre (si Q1 = A) :

| ordre | condition | `zone` | `raison` |
|---|---|---|---|
| 1 | `statut = 'brouillon'` | `brouillon` | — |
| 2 | réponse `accepte` | `accepte` | — |
| 3 | réponse `refuse` | `refuse` | — |
| 4 (2c-5b) | une nouvelle version VALIDÉE le remplace | `sans_suite` | `remplace` |
| 5 | réponse `a_modifier` | `a_modifier` | — |
| 6 | validité dépassée | `sans_suite` | `validite` |
| 7 | sinon (un devis « à ranger » compris) | `en_attente` | — |

Si Q1 = B, les lignes 4 et 6 tombent : le devis garde sa case, et `raison`
porte la mention (`validite`, `remplace`). La réponse notée par l'artisan
passe toujours avant ce que calcule Opus (lignes 2, 3 avant 4 et 6) : c'est
son classement.

**`mes_devis_en_liste(p_limite integer default 201)`**, **même signature,
mêmes valeurs d'`etat`** (T14), recréée par `create or replace` : chaque
`devis` devient `to_jsonb(d) || jsonb_build_object('rangement', r ||
jsonb_build_object('total_zone', count(*) over (partition by r->>'zone')))`,
où `r = rangement_du_devis(d.id)` ; l'ordre de T16 ; la coupe à 201
inchangée. La forme ENTIÈRE figée par `verifier-devis` (l. 6050, lecture 2
§1.5) se recopie, en le disant. **Le coût** : un appel de
`rangement_du_devis` par ligne, 201 au plus, chacun quelques lectures par clé
primaire (DÉDUIT : à mesurer dans l'essai avec 1 000 devis, sous une seconde
attendue).

**Pourquoi pas une fonction neuve** : l'ancienne application (Opus Dev avant
son `git pull`, une future « preview ») appelle `mes_devis_en_liste` ; une
fonction neuve laisserait l'ancienne mourir sans lecteur, et changer la forme
de retour demanderait un `drop`, que le connecteur refuse (lecture 2 §6).

**La fiche** lit le même `rangement` par `api.unDevisValide` (relu
`src/lib/api.js:4038`) : son NOM ne change pas (4b.19 (d) reste vert), son
corps appelle aussi `rangement_du_devis`.

### 4.6 « Refaire » : les trois colonnes et `refaire_devis` (2c-5b)

**Les colonnes**, dans la section 49, EN PLACE (49.4 nonies) : `remplace_id
uuid`, `remplace_numero text`, `remplace_jour date`, nullables, sans défaut ;
`devis_remplace_check` (les trois ensemble ou aucune, et `remplace_id <> id`) ;
`idx_devis_remplace`, unique, sur `(remplace_id)` `where remplace_id is not
null` (un devis ne se refait qu'une fois tant que sa nouvelle version existe ;
deux appuis simultanés : l'un gagne, l'autre rend 23505). **Aucune clé
étrangère** (T23). `remplace_id` entre dans le droit `insert` de 49.7, jamais
dans `update` ; les deux copies n'entrent dans aucun droit.

**`tient_le_devis()`**, complété, à l'INSERTION seulement quand `remplace_id`
n'est pas vide : il relit l'ancienne version (sous la RLS) ; absente, pas à
l'artisan, ou pas `remis` → OP036 `non_valide` ; notée `accepte` → OP036
`accepte` ; puis il pose `remplace_numero := ancienne.numero` et
`remplace_jour := (ancienne.remis_le at time zone 'Europe/Paris')::date`. En
modification d'un brouillon, les trois ne changent pas. **Attention au
transport du connecteur** : le corps de `tient_le_devis` porte des barres
obliques inverses et des séquences `\u` (CLAUDE.md, 2c-3b-3 : 52 barres, dont
26 séquences `\u`, dont le connecteur change 24) — la migration B se
construit en trois fichiers (le texte envoyé, le texte reçu, la forme gardée
par le md5 du texte REÇU), comme la migration 2 de 2c-3b-3.

**`refaire_devis(p_devis uuid, p_nouveau uuid) returns uuid`**, `plpgsql`,
`security invoker`, `set search_path = public` :

1. si `p_nouveau` est déjà un devis de l'artisan dont `remplace_id =
   p_devis` → le rendre (un renvoi après un délai ne crée rien) ;
2. l'ancienne version, sous la RLS ; absente → OP027 ;
3. `insert into devis` : `id = p_nouveau`, `pro_id`, `source`, `client_id`,
   `quote_request_id`, `sos_request_id`, `remplace_id = p_devis`, et la liste
   NOMMÉE de l'en-tête (T22), `chantier_neuf_conso` laissé VIDE ; les gardes
   de `tient_le_devis` et de `tient_le_lien_du_devis` jouent (OP013, OP017,
   OP020, OP036) et font tout échouer (T26) ;
4. `insert into devis_lignes … select` : chaque ligne de l'ancienne, un
   identifiant neuf, les mêmes colonnes ; les numéros d'horloge
   (`generation`) posés pour passer OP015 et OP016 (le détail se mesure à la
   construction) ; OP014 (500 lignes) ne peut pas mordre : l'ancienne en a au
   plus 500 ;
5. rendre `p_nouveau`.

Son texte ne contient aucun ordre qui commence par `drop` ou `delete` : le
connecteur l'accepte. Elle entre dans la liste FERMÉE des fonctions `security
invoker` du devis (`verifier-devis.mjs:5049`, lecture 2 §1.5).

**`rangement_du_devis`** est recréée (la ligne 4 de la règle, et
`remplacee_par`) ; `mes_devis_en_liste` aussi si son corps change (sa forme
figée se recopie). **L'instantané ne change pas en 2c-5b** : il construit
l'objet `devis` par une liste NOMMÉE (relu `schema.sql:16830-16860`), où les
trois colonnes n'entrent pas ; aucune page ne bouge, aucune version ne monte.

### 4.7 La page de la nouvelle version : l'instantané en version 4 (2c-5c, si Q5 = A)

- `instantane_du_devis` : `'version', 4`, et `'remplace_numero',
  d.remplace_numero, 'remplace_jour', d.remplace_jour` dans l'objet `devis`
  (deux chemins : `supabase/champs-instantane.json` passe de 148 à 150) ;
- `rendus_acceptes()` : `{3, 5, 6}` gardé (l'ancienne application), `{4, 6,
  6}` ajouté — ou `{4, 6, 7}` si la ligne demande une classe nouvelle de
  `devis-html.js` (alors `CODES_DU_GABARIT` gagne son entrée) ;
- dans l'application : `VERSION_INSTANTANE = 4`, `VERSION_COMPOSITION = 6`,
  `VERSIONS_DU_RENDU = { composition: 6, gabarit: 6 }` ; le miroir
  `faitsDuDevis`, `CLES_IMBRIQUEES` ;
- **la règle de livraison 2** : avant la migration, `select count(*) from
  public.devis_figes where document_chemin is null` sur la vraie base (0 le
  27/12, MESURÉ lecture 2 §1.1 : aucun bloc figé) ; le message du commit le
  dit ; s'il n'est pas nul, le propriétaire est prévenu AVANT ;
- **entre la migration et le `git pull`**, l'ancienne application refuse
  l'aperçu de tous les devis (`version_base`) et la validation (OP033) : le
  `git pull` suit aussitôt (§3.4).

### 4.8 Le figeage n'est pas touché — et comment on le prouve

`fige_le_devis`, `fige_le_bloc`, `fige_la_ligne_de_devis`,
`fige_la_ventilation`, `valider_devis`, `ranger_le_document` et
`empreinte_de_l_apercu` gardent leur corps (md5 relevés sur la vraie base le
27/12, égaux au dépôt : `fige_le_devis` `52814d5b…`, `valider_devis`
`017eded7…`, `ranger_le_document` `32303e54…`, lecture 2 §1.1). L'essai 55
(le cas 11 b quater et ses 7 colonnes, les cas 22 de D11) et l'essai 56
rendent ce qu'ils rendaient, sauf l'ordre de la liste (cas 6, relu et refigé
EN LE DISANT si T16 le change). `verifier-devis` l. 4541-4558 (« exactement
`brouillon` et `remis` ») reste vert : c'est lui qui refusera qu'on glisse un
jour `accepte` dans `devis.statut`.

### 4.9 L'export, la suppression du devis, la suppression du compte

- **L'export** (`mes_donnees()`) : une clé de plus, `reponses_a_mes_devis`
  (les lignes de `devis_suites` de l'appelant, triées `note_le, devis_id`) ;
  les trois colonnes de 2c-5b voyagent toutes seules avec `devis_emis`
  (`to_jsonb`, lecture 2 §1.2). `mes_donnees()` reste la dernière fonction.
  L'export compte 63 clés sur deux objets (lecture 2) : il y a la place.
- **Supprimer un devis** (Q2 du 10/12) : la réponse part en cascade ; si
  c'est l'ancienne version d'un autre devis, la nouvelle garde
  `remplace_numero` et `remplace_jour` (T23), et sa fiche dit « Remplace le
  devis n° DEV-… (supprimé d’Opus) ».
- **Supprimer le compte** : `preparer_suppression_compte()` ne change pas ;
  la cascade emporte les devis, donc les réponses. L'essai
  `essais-suppression-compte.sql` gagne une réponse posée, puis 0.
- **Si Q4 = B** : un déclencheur `before delete` sur `devis` refuse la
  suppression d'un devis noté `accepte` (un code de plus, OP037), sauf
  pendant la cascade du compte (la ligne `users` absente : le discriminant de
  la section 31) — à éprouver contre la suppression du compte ET contre
  la suppression d'un brouillon.

### 4.10 Les codes

| code | phrase (dans `src/lib/erreurs.js`, mot pour mot à montrer) |
|---|---|
| OP035 `non_valide` | « On ne note la réponse que d’un devis validé. Rien n’a été enregistré. » |
| OP035 `non_range` | « Le document de ce devis n’est pas encore rangé : rangez-le d’abord, puis notez la réponse de votre client. Rien n’a été enregistré. » |
| OP035 `avant` | « Cette date est avant celle du devis (le %) : choisissez une autre date. Rien n’a été enregistré. » |
| OP035 `futur` | « Cette date n’est pas encore arrivée : choisissez une autre date. Rien n’a été enregistré. » |
| OP035 `caduc` (Q3 = A) | « Ce devis n’était plus valable le % (il l’était jusqu’au %) : votre client ne peut plus l’accepter tel quel. Si vous êtes d’accord pour faire ces travaux à ce prix, faites une nouvelle version avec « Refaire » : elle sera datée du jour où vous la validerez. Rien n’a été enregistré. » (en 2c-5a, avant « Refaire » : « … faites un nouveau devis. ») |
| OP036 `non_valide` | « On ne refait qu’un devis validé. Rien n’a été préparé. » |
| OP036 `accepte` | « Vous avez noté ce devis accepté : c’est un contrat, il ne se refait pas. Pour des travaux en plus ou différents, faites un nouveau devis. Rien n’a été préparé. » |

OP035 et OP036 entrent dans les refus DÉFINITIFS (`estUnRefusDefinitif`) :
jamais « Réessayer », qui rendrait la même réponse. OP027 est repris tel quel.
**Le prochain code libre devient OP037** (OP037 serait pris par Q4 = B ; alors
OP038).

### 4.11 Les essais SQL

| essai ou procédure | sous-étape | ce qu'il prouve |
|---|---|---|
| `supabase/essais-section-57.sql` (nouveau) | 2c-5a | cas 0 (la donnée existe : deux artisans, des devis validés au bloc rangé, un validé non rangé, un brouillon) ; la RLS par `set local role` HORS d'un bloc `do` (B ne lit, n'écrit, ne retire rien chez A ; `anon` refusé ; un particulier ne lit rien) ; les droits (`note_le` refusé, 42501) ; les trois contraintes ; chaque détail d'OP035 ; la date posée par la base ; la cascade (devis supprimé, compte supprimé) ; l'export ; `rangement_du_devis` pour chaque ligne de la règle de la case ; `mes_devis_en_liste` : l'ordre, `total_zone` vrai quand la liste est coupée à 201, les mêmes valeurs d'`etat` ; l'écriture tardive (0 ligne) ; le catalogue (aucune fonction `security definer` nouvelle ; aucune fonction de déclencheur ouverte à `anon` ou `authenticated`) |
| les instants FIXÉS | 2c-5a | des copies DÉRIVÉES de `rangement_du_devis` et du déclencheur (`pg_get_functiondef` + `replace` de `now()`, exactement une fois, + `\gexec`, la méthode du cas 10 bis de 2c-3a) : la fin de validité le dernier jour (pas encore dépassée) et le lendemain (dépassée), autour d'un minuit de Paris en HIVER et en ÉTÉ ; un devis validé le 31/12 à 23 h 30 UTC ; la borne `futur` à minuit ; des dates PASSÉES seulement (la leçon de 2c-E) |
| procédure `reponse-tardive` (deux sessions) | 2c-5a | une modification conditionnée par `note_le` qui arrive après une plus récente ne touche aucune ligne |
| `supabase/essais-section-49-refaire.sql` (nouveau) | 2c-5b | la copie EXACTE (chaque colonne nommée, chaque ligne ; les totaux recalculés égaux à ceux de l'ancienne) ; ce qui n'est pas copié (`chantier_neuf_conso`, le statut, le numéro, les dates) ; les liens et la `source` ; OP036 ; OP013, OP017, OP020 qui font échouer TOUT (aucune ligne laissée) ; le renvoi idempotent ; l'index unique ; la suppression de l'ancienne version ne touche pas une nouvelle VALIDÉE (aucun OP003) ; `remplace_*` immuables ; la nouvelle version validée prend le rang suivant ; la phrase d'OP017 corrigée |
| procédure `refaire-deux-fois` (deux sessions) | 2c-5b | deux « Refaire » simultanés de la même version : l'un rend la nouvelle, l'autre 23505 |
| essai 49-instantane, parité de l'instantané | 2c-5c | la version 4, les deux chemins, 150 chemins dans les deux sens |
| `essais-suppression-compte.sql` | 2c-5a | une réponse posée, puis 0 |
| essais 55, 56 | toutes | rendent ce qu'ils rendaient (§4.8) |

`FIGES` (`scripts/verifier-atelier.mjs:513`) : `{ essais: 37, procedures: 9,
parites: 3 }` devient `{ 38, 10, 3 }` en 2c-5a, puis `{ 39, 11, 3 }` en
2c-5b, EN LE DÉCIDANT dans chaque commit. Chaque essai annonce son nombre
exact d'erreurs, et chaque oracle se fige par `npm run essais-sql -- --figer
<essai>`, jamais à la main.

### 4.12 La règle de livraison, et la migration de chaque sous-étape

- **Avant chaque migration** : l'accord du propriétaire, **Opus fermé sur
  son iPhone et sur celui qui utilise le second compte pro** ; un relevé par
  la FORME (0 requête active, 0 transaction ouverte, 0 session illisible ; la
  version de PostgreSQL — 17.12 le 27/12, lecture 2 §1.1 ; les objets touchés
  identiques à l'imitation). **La migration passe AVANT le `git pull`.**
- **Construite** par un script qui prend chaque morceau dans `schema.sql` ;
  aucun ordre qui commence par `drop`, `delete` ou `truncate` (les
  politiques et les contraintes posées sous condition dans des blocs `do`) ;
  `set local lock_timeout = '5s'` ; **simulée** deux fois sur une imitation
  de la vraie base (`git show <commit de la vraie base>:supabase/schema.sql`),
  avec l'empreinte du catalogue d'une base neuve ; **gardée** par le md5 de
  son texte REÇU (le transport, §4.6) ; **relevée** après (les md5 des corps,
  les droits en valeur absolue, aucune ligne réécrite par l'empreinte
  `id:xmin`).
- **Les verrous** (à mesurer sur PostgreSQL 16, « non mesurés en 17 ») : la
  migration A crée une clé étrangère vers `devis` (SHARE ROW EXCLUSIVE sur
  `devis`) et recrée `mes_donnees()` (ACCESS SHARE sur les tables qu'elle
  nomme) ; la migration B ajoute des colonnes à `devis` (ACCESS EXCLUSIVE) :
  une lecture d'un devis en cours la fait renoncer en 5 s, sans rien
  appliquer.
- **Ce que voit l'ancienne application après chaque migration** (DÉDUIT,
  lecture 2 §6 piège 1) : après A, la même liste (une clé ignorée, un ordre
  un peu différent) ; après B, rien de changé ; après C, l'aperçu et la
  validation refusés jusqu'au `git pull` (§4.7).

---

## 5. L'écran

### 5.1 `src/lib/reponse-devis.js` (nouveau, pur)

Il n'importe que des fichiers purs (`formats.js`, `devis.js`). `node` le fait
tourner. Il porte :

- `ZONES` : `['brouillon', 'en_attente', 'a_modifier', 'accepte', 'refuse',
  'sans_suite']` (sans la dernière si Q1 = B), dans l'ordre des pastilles ;
- `finDeValidite(remisLe, validiteJours)` → « AAAA-MM-JJ » ou `null` ;
  `validiteDepassee(fin, jour)` ; `joursRestants(fin, jour)` — par chaînes,
  jamais `new Date()` sur une date seule ;
- `zoneDe(devis, reponse, remplaceePar, jour)` : le MIROIR de la règle de la
  case (§4.5), pour la démonstration et entre deux lectures ; prouvé égal à la
  base par la parité (§7.4) ;
- `bornesDeLAccord(devis, jour)` → `{ min, max }` (le jour de la validation ;
  le plus petit d'aujourd'hui et — si Q3 = A — du dernier jour de validité) ;
  le calendrier et les pastilles « Aujourd’hui » et « Hier » s'y plient ;
- `pastillesDesZones(totaux)`, `zoneParDefaut(totaux)` (« En attente » si
  elle n'est pas vide, sinon la première case non vide, sinon « Brouillons ») ;
- `ligneDeValidite`, `ligneDeLaReponse`, `mentionDeLaCarte` ;
- `TEXTES_DE_LA_REPONSE` (§5.6) et `MOYENS` (`message`, `papier`, `oral`).

### 5.2 « Mes devis », en cases

- **Une rangée de pastilles** (`PastilleBascule`, relu
  `src/components/FiltresPlace.js:81`), une seule choisie à la fois, chacune
  avec son nombre (`total_zone`, compté par la base AVANT la coupe) :
  « Brouillons (3) · En attente (2) · À modifier (1) · Acceptés (4) ·
  Refusés (1) · Sans suite (2) ». Elles restent toutes affichées, même à 0
  (la rangée ne saute pas) ; la rangée défile de côté sur un petit écran (à
  juger au doigt sur l'iPhone, comme celle de la Place des pros). Le choix
  n'est gardé que le temps de l'écran.
- **Au-dessus, une ligne d'alerte** quand un document reste à ranger : « 1
  document à ranger » (la carte est en tête de « En attente », avec sa
  pastille d'aujourd'hui, « Document à ranger »). La ligne de compte actuelle
  (« 5 brouillons · 2 validés… ») disparaît : les pastilles la portent.
- **Les cartes** gardent leur forme (2c-3b-4a : le numéro, l'objet, le nom
  FIGÉ du client, le total figé) ; une ligne de plus, selon la case :

  | case | mention |
  |---|---|
  | En attente | « Valable jusqu’au 09/01/2027 » ; à 7 jours ou moins : « Plus que 3 jours de validité (jusqu’au 09/01/2027) » ; le dernier jour : « Dernier jour de validité » |
  | À modifier | « Modifications demandées (noté le 12/01/2027) » ; en 2c-5b : « Nouvelle version en préparation » |
  | Acceptés | « Noté accepté — accord du 05/01/2027 » |
  | Refusés | « Noté refusé le 12/01/2027 » |
  | Sans suite | « Validité dépassée (valable jusqu’au 09/01/2027) » ou « Remplacé par DEV-2027-0001 » |
  | Brouillons (2c-5b) | « Nouvelle version de DEV-2026-0003 » |

- **La pastille de chaque carte** : « Validé » (noir, la décision du 15/12)
  reste celle de tout devis validé ; la case dit le reste. Aucune couleur
  nouvelle : la case se lit dans la rangée, pas dans une couleur (la règle du
  calendrier : la couleur ne porte jamais l'information seule).
- **Une case vide** dit ce qu'elle est : « Aucun devis en attente. » ;
  « Aucun devis à modifier. » ; « Aucun devis noté accepté. » ; « Aucun devis
  noté refusé. » ; « Aucun devis sans suite. » ; « Aucun brouillon. ».
- **La liste coupée à 201** : le pied dit « Seuls les 200 devis les plus
  utiles sont affichés : les plus anciens des cases « Acceptés », « Refusés »
  et « Sans suite » ne le sont pas. » (le texte de 2c-3b-4a, `piedTronque`,
  se réécrit) ; les nombres des pastilles restent vrais.

### 5.3 La fiche d'un devis validé

Sous le numéro, la date, le client, l'objet et le total (inchangés), dans
`src/components/ReponseDuDevis.js` (T20) :

1. **La ligne de validité** : « Valable jusqu’au 09/01/2027 inclus » ;
   « Validité dépassée : il était valable jusqu’au 09/01/2027. » ;
2. **« Réponse de votre client »**, une rangée appuyable d'au moins
   44 points :
   - rien de noté : « Rien de noté » — appui : la feuille (§5.4) ;
   - document pas encore rangé : « Vous la noterez quand le document sera
     rangé. », sans appui ;
   - noté : « Noté accepté le 12/01/2027. Accord de votre client : le
     05/01/2027, par message, d’après vous. » ; « Noté refusé le
     12/01/2027. » ; « Modifications demandées, noté le 12/01/2027. » —
     appui : la feuille, avec « Changer » et « Retirer la réponse » ;
3. (2c-5b) **la version** : « Nouvelle version en préparation — l’ouvrir » ;
   « Remplacé par DEV-2027-0001, validé le 15/01/2027 — l’ouvrir » ; et, sur
   une nouvelle version : « Nouvelle version du devis n° DEV-2026-0003 du
   12/12/2026 » (« (supprimé d’Opus) » s'il n'existe plus).

**Les boutons**, dans cet ordre (un seul bouton plein, la règle de 2c-4) :
« Envoyer à votre client » (plein), « Rouvrir le document » (bordé), (2c-5b)
« Refaire (nouvelle version) » (bordé ; absent sur un devis noté accepté et
sur un devis « à ranger »), « Supprimer ce devis » (bordé rouge).

### 5.4 La feuille « Qu’a répondu votre client ? »

Une `FeuilleBas` (elle ne s'ouvre jamais pendant une préparation d'envoi :
le verrou de la fiche) ; aucun champ à taper, donc aucun clavier :

- trois choix (des boutons radio, rien de choisi d'avance) : « Il accepte ce
  devis » · « Il le refuse » · « Il demande des modifications » ;
- sous « Il accepte ce devis » :
  - « Quand avez-vous eu son accord ? » : « Aujourd’hui » · « Hier » · « Une
    autre date » (le `Calendrier` existant, borné par `bornesDeLAccord` :
    les jours hors bornes sont fermés) — rien de choisi d'avance ; une
    pastille hors bornes est fermée, et la feuille dit pourquoi (« Ce devis
    n’était plus valable après le 09/01/2027 : choisissez le jour où l’accord
    vous est arrivé, s’il est arrivé avant. ») ;
  - « De quelle façon ? » : « Par écrit, par message » · « Par écrit, sur
    papier » · « De vive voix » ; sous « De vive voix » : « Un accord de vive
    voix se prouve mal : demandez à votre client de vous le confirmer par
    écrit. » ;
  - l'aide, toujours : « Cette note est la vôtre : elle sert à classer vos
    devis. Elle ne prouve pas l’accord de votre client : ce qui le prouve,
    c’est ce qu’il vous a lui-même signé ou écrit. Gardez-le. » ;
- « Enregistrer » n'écrit rien tant qu'un choix manque, et une ligne dit
  lequel ; pendant l'écriture : « Enregistrement… » ;
- changer une réponse « accepté » : une confirmation, « Vous l’aviez noté
  accepté le 12/01/2027. Le noter autrement ? » ; retirer : « Retirer la
  réponse notée ? Ce devis reviendra dans « En attente ». » ;
- un refus de la base (OP035) : la phrase du §4.10, dans la feuille, et la
  feuille reste ouverte ; une coupure réseau : `messageClair`, et
  « Réessayer » ; « modifiée entre-temps » : la feuille se ferme et la fiche
  se relit.

### 5.5 « Refaire » (2c-5b)

- **La confirmation** (une `FeuilleBas`) : titre « Préparer une nouvelle
  version de ce devis ? » ; corps : « Opus prépare un nouveau brouillon avec
  les mêmes lignes et les mêmes conditions. Vous le modifiez, puis vous le
  validez : il prendra un nouveau numéro et la date de ce jour-là. Ce devis-ci
  ne change pas, et votre client peut encore l’accepter tant qu’il est
  valable : dites-lui que la nouvelle version le remplace. » (si Q5 = A, la
  fin devient « … la page de la nouvelle version dira qu’elle le remplace. »)
  ; « Préparer la nouvelle version » · « Annuler ».
- **Puis** : `OpusApp` ouvre la saisie du nouveau brouillon par la porte
  existante (`ouvrirDevis({ id, statut: 'brouillon' })`), qui montre en tête
  « Nouvelle version du devis n° DEV-2026-0003 du 12/12/2026. ». La question
  « Pour les droits de votre client » y est vide (T22) : si c'est un bâtiment
  neuf, l'artisan répond de nouveau.
- **Un brouillon de nouvelle version existe déjà** : « Refaire » l'ouvre.
- **Un refus** (OP036, OP013, OP017, OP020) : sa phrase, et « Faire un
  nouveau devis » à côté.

### 5.6 Les textes, mot pour mot (`TEXTES_DE_LA_REPONSE`, à montrer au propriétaire)

| clé | texte |
|---|---|
| `zones` | « Brouillons », « En attente », « À modifier », « Acceptés », « Refusés », « Sans suite » |
| `valableJusquau` | « Valable jusqu’au % » (fiche : « Valable jusqu’au % inclus ») |
| `plusQue` | « Plus que % jours de validité (jusqu’au %) » ; « Plus qu’un jour de validité (jusqu’au %) » |
| `dernierJour` | « Dernier jour de validité » |
| `depassee` | « Validité dépassée (valable jusqu’au %) » ; fiche : « Validité dépassée : il était valable jusqu’au %. » |
| `reponseTitre` | « Réponse de votre client » |
| `rienDeNote` | « Rien de noté » |
| `pasRange` | « Vous la noterez quand le document sera rangé. » |
| `noteAccepte` | « Noté accepté le %. Accord de votre client : le %, %, d’après vous. » (« par message », « sur papier », « de vive voix ») |
| `noteRefuse` | « Noté refusé le %. » |
| `noteAModifier` | « Modifications demandées, noté le %. » |
| `feuilleTitre` | « Qu’a répondu votre client ? » |
| `choix` | « Il accepte ce devis », « Il le refuse », « Il demande des modifications » |
| `quand` | « Quand avez-vous eu son accord ? » ; « Aujourd’hui », « Hier », « Une autre date » |
| `facon` | « De quelle façon ? » ; « Par écrit, par message », « Par écrit, sur papier », « De vive voix » |
| `oral` | « Un accord de vive voix se prouve mal : demandez à votre client de vous le confirmer par écrit. » |
| `aide` | « Cette note est la vôtre : elle sert à classer vos devis. Elle ne prouve pas l’accord de votre client : ce qui le prouve, c’est ce qu’il vous a lui-même signé ou écrit. Gardez-le. » |
| `horsDelai` | « Ce devis n’était plus valable après le % : choisissez le jour où l’accord vous est arrivé, s’il est arrivé avant. » |
| `manque` | « Choisissez sa réponse. » ; « Choisissez quand vous avez eu son accord. » ; « Choisissez de quelle façon. » |
| `changerAccepte` | « Vous l’aviez noté accepté le %. Le noter autrement ? » |
| `retirer` | « Retirer la réponse notée ? Ce devis reviendra dans « En attente ». » |
| `entreTemps` | « Cette réponse a été modifiée entre-temps : la voici. » |
| `videZone` | les six phrases du §5.2 |
| `alerteARanger` | « % document à ranger » / « % documents à ranger » |
| `suppressionValide` (s'ajoute à la confirmation, T32) | « Le supprimer d’Opus ne retire pas votre offre : jusqu’au %, votre client peut encore l’accepter. » |
| `suppressionAccepte` (Q4 = A) | « Vous l’avez noté accepté : c’est un contrat, que la loi peut vous obliger à conserver plusieurs années. Gardez-en d’abord une copie : « Envoyer à votre client », puis « Enregistrer dans Fichiers ». » |
| (2c-5b) `refaire`, `refaireTitre`, `refaireCorps`, `refaireOui`, `versionEnPreparation`, `remplacePar`, `nouvelleVersionDe`, `supprimeDOpus` | les phrases du §5.3 et du §5.5 |

Ces textes évitent les mots du §6.3. « parti » est une racine de la règle de
2c-4 (`TEXTES_2C4`) : aucun de ces textes n'entre dans sa liste ; la phrase
existante de la suppression (« S’il est déjà parti chez votre client ») y
reste permise (lecture 3 §5.1).

### 5.7 `OpusApp`, et la recopie de 4b.19

- trois rappels, passés à la fiche comme `onSupprime` : `noterLaReponse`,
  `retirerLaReponse` et (2c-5b) `refaireLeDevis` ; chacun prend le verrou du
  devis (`VERROU_DES_DEVIS`), écrit, puis relit la fiche et « Mes devis » ;
- `ouvrirUnDevis` ne change pas (relu `src/OpusApp.js:4663-4670`) : un devis
  validé, quelle que soit sa case, ouvre sa fiche ;
- **4b.19** : un import de plus dans la fiche (`ReponseDuDevis`), recopié
  dans le contrôle, dit dans le message du commit ; aucune autre forme figée
  ne bouge (aucun effet, aucun `api.<nom>`, rien de la colle de l'envoi ni de
  `VoletEnvoi.js`).

### 5.8 La démonstration

Des graines aux dates CALCULÉES depuis aujourd'hui (comme les demandes de
démonstration du 04/10 ; jamais une date figée, qui serait « en attente » le
premier jour puis plus jamais) : un devis validé en attente dont la validité
finit dans 2 jours ; un noté accepté (accord d'il y a 3 jours, par message) ;
un à modifier ; un refusé ; un à la validité dépassée. « Noter », « Changer »,
« Retirer » et « Refaire » vivent en mémoire, par les jumeaux de
`src/data/devis-demo.js` (chargé sous `__DEV__`), prouvés par la parité des
gestes régénérée par la VRAIE base (§7.4). Aucun nom réel, aucun numéro
attribué (la règle de `verifier-demo`).

### 5.9 Le navigateur et Android

Noter une réponse et « Refaire » sont des écritures de la base, sans module
natif : ils marchent au navigateur et sur Android (DÉDUIT). Une nouvelle
version validée au navigateur s'arrête, comme aujourd'hui, à « Son document
se fabrique sur iPhone » ; sur Android, l'aperçu ne s'ouvre pas (inchangé).

---

## 6. Les textes légaux

### 6.1 Ce qui change dans `src/data/legal.js`

Les emplacements sont ceux que la lecture 3 a lus (§5.1) ; « Combien de
temps » et `VERSION` sont relus par ce cahier. Rien n'est mesuré : ces
phrases n'ont passé aucun contrôle (DÉDUIT).

| où | aujourd'hui | avec 2c-5 | phrase proposée |
|---|---|---|---|
| « Ce que nous collectons » (`legal.js:2236-2237`, après « pour un devis validé, son numéro et sa date de validation ») | — | **incomplet** dès 2c-5a | « … et, si vous la notez, la réponse de votre client à un devis validé (accepté, refusé, ou des modifications demandées), le jour où vous avez eu son accord et de quelle façon (par message, sur papier, de vive voix), et la date à laquelle Opus a enregistré votre note » ; en 2c-5b : « … et, pour une nouvelle version, le numéro et la date du devis qu’elle remplace » |
| « Pourquoi, et sur quelle base » (`legal.js:2477-2482`) | « Valider et numéroter vos devis … : exécution du contrat » | incomplet | « Noter la réponse de votre client à un devis validé, et garder cette note : exécution du contrat. » |
| « Ce que nous ne collectons pas » (`legal.js:2389`) | — | vrai, à dire | « Opus ne recueille pas la signature de votre client : quand vous notez qu’il a accepté un devis, c’est votre déclaration. » |
| « Combien de temps » (`legal.js:2806-2815`, relu) | « Si vous êtes artisan, vos devis, en préparation ou validés, sont conservés tant que vous ne les supprimez pas, et partent avec votre compte ; un devis validé garde avec lui sa copie figée et son document. » | **toujours vrai** (aucune purge en 2c-5, si Q6 = A) ; la phrase est exigée par `verifier-legal.mjs:1534-1537` | ajouter après : « Une réponse que vous notez suit son devis. » — aucune durée (la règle `:1539-1547`) |
| CGU « Vos devis » (`legal.js:1733-1745`), comparée mot pour mot (`verifier-legal.mjs:4578`, `:4587`) | rien sur la réponse du client | **incomplet** | §6.2, à approuver |
| l'écran de suppression du compte (`CE_QUI_EST_GARDE`, `legal.js:1202-1209`, ou à côté) | rien sur les devis de l'artisan | incomplet (lecture 3 §4.4) | « Vos devis partent avec votre compte, ceux que vous avez notés acceptés aussi : gardez d’abord une copie de ceux que vous devez conserver. » |
| `VERSION` (`legal.js:32`, relu : `'2026-12-22'`) | | monte | §6.4 |

**Ce qui ne change pas** (lecture 3 §5.1) : « Vous pouvez le supprimer ; son
numéro n’est redonné à aucun autre devis de ce compte » ; « Votre logo » ;
les deux phrases de 2c-4 (« Opus ne l’envoie pas lui-même, ne sait pas s’il
est arrivé, et n’en garde aucune trace ») ; « Les clients que vous
enregistrez » et `CE_QUI_RESTE_D_UN_CLIENT` (ils ne changent qu'avec la
purge). **Aucune durée** près du mot « devis » : « la loi peut vous obliger à
conserver plusieurs années » est écrit SANS chiffre, parce que la règle de
`verifier-legal` refuse tout « N ans » près de « devis » tant qu'aucun code ne
le tient (relu `:1539-1547`) — et parce que la durée exacte dépend de chaque
artisan (L. 213-1, peut-être L. 123-22 : lecture 3 §1.5).

### 6.2 La phrase de la CGU « Vos devis », à approuver mot pour mot

À la fin de la condition « Vos devis » :

> « Vous pouvez noter la réponse de votre client à un devis validé :
> accepté, refusé, ou des modifications demandées, et le jour où vous avez eu
> son accord. Cette note est la vôtre : Opus ne la contrôle pas, et elle ne
> prouve rien à l’égard de votre client ; ce qui le prouve, c’est ce qu’il
> vous a lui-même signé ou écrit, que vous devez garder. Opus garde un devis,
> accepté ou non, tant que vous ne le supprimez pas et que votre compte
> existe, pas au-delà. »

En 2c-5b, une phrase de plus : « « Refaire » prépare une nouvelle version
d’un devis validé : elle prend un nouveau numéro quand vous la validez, et
l’ancien devis ne change pas. » Les deux évitent les racines de la règle de 4b,
qui juge la CGU entière (« remis », « engage », « vérifi », « certifi »,
« agréé », « garanti », « artisan »…, `verifier-legal.mjs:4775-4789`, lecture 3
§5) — à éprouver par `npm run verifier-legal` à la construction.

### 6.3 Ce qu'Opus n'écrit jamais — la règle de vocabulaire de 2c-5

Une liste FERMÉE des textes de 2c-5 (`TEXTES_2C5` : les clés de
`TEXTES_DE_LA_REPONSE`, les phrases d'OP035 et d'OP036, les phrases du §6.1
et du §6.2), sur le modèle des règles de 4b et de 2c-4
(`verifier-legal.mjs:4775-4790`, `:5022-5042`). Interdits, avec leur raison
(lecture 3 §2.5) :

| mot ou tournure | pourquoi |
|---|---|
| « signé électroniquement », « signature électronique », « e-signature », « signé dans Opus » | Opus ne recueille aucune signature (C. civ. 1367) ; déjà la règle du plan (`docs/PLAN-DEVIS.md:2270-2273`) |
| « horodaté », « horodatage » | un mot du droit de la confiance numérique ; la base date une NOTE |
| « preuve », « prouve » dans une affirmation d'Opus | C. civ. 1363 ; permis seulement dans les phrases écrites en toutes lettres (« elle ne prouve rien à l’égard de votre client », « Elle ne prouve pas l’accord de votre client », « ce qui le prouve, c’est ce qu’il vous a lui-même signé ou écrit », « se prouve mal ») |
| « valeur juridique », « valeur légale », « valeur probante », « opposable », « fait foi » | ce n'est pas à Opus de le dire ; R. 212-1 12° et R. 212-2 9° |
| « certifié », « authentifié », « authentique » | C. civ. 1369 ; « certifi » déjà interdit en 4b |
| « coffre-fort », « archivé », « archivage » | Opus ne promet aucune durée au-delà du compte |
| « votre client a accepté », « accepté par le client », « contrat signé », « contrat conclu », dits par Opus comme un fait | Opus ne le sait pas (lecture 3 §2.1) ; il dit « Noté accepté », « d’après vous » |
| « envoyé », « reçu », « parvenu » d'Opus | T31 ; la question à l'artisan « le jour où l’accord vous est arrivé » est une phrase permise, écrite en toutes lettres |
| « annulé » pour une offre | on n'annule pas une offre qui n'est pas un contrat (lecture 3 §6.2) |
| « expiré » pour un refus, « refusé » pour un silence | C. civ. 1120 (T8) |
| « ranger » / « rangé » appliqué à une case | il garde le sens de 2c-3b (le document) ; les phrases qui le portent sont écrites en toutes lettres (« quand le document sera rangé ») |
| une durée (« N ans », « dix ans ») près de « devis » | la règle `verifier-legal.mjs:1539-1547`, inchangée |

### 6.4 La `VERSION`

Elle monte à la date du commit des textes de 2c-5a, jamais plus loin que le
lendemain, jamais la même qu'un texte précédent (la règle, LU
`src/data/legal.js:87-91`) ; un bloc d'historique « LA RÉPONSE DU CLIENT
(étape 2c-5a) » dit ce qui change DE FOND (une donnée collectée de plus) et
« LA MÊME LIMITE » (aucun écran ne fait encore ré-accepter les conditions ;
le préavis de quinze jours du règlement 2019/1150 vaudrait hors essai). 2c-5b
la remonte, sauf si ses textes partent dans le même commit que ceux de 2c-5a
(à décider à la construction).

### 6.5 Au juriste (à joindre à « Au juriste », `docs/A-FAIRE.md`)

Rien ne bloque un devis d'essai ; tout est à relire avant un vrai devis,
comme J-V1 (lecture 3 §5.2) :

- **J-C1** — que vaut, contre un client particulier, la note « accepté » de
  l'artisan (C. civ. 1363) ? un courriel du client « je valide » (1366 ou
  1362) ?
- **J-C2** — « N jours à compter de la date du devis » : le jour du devis
  compte-t-il ? une fin un dimanche est-elle prorogée ? (T7 : date + N, sans
  prorogation)
- **J-C3** — un accord arrivé après la fin de validité : une offre nouvelle
  du client ? (Q3)
- **J-C4** — une acceptation qui choisit des options proposées est-elle
  « dans les termes de l'offre » (1118) ? le « Bon pour accord … d’un montant
  de … » imprimé porte le total sans les options (LU
  `src/data/mentions-devis.js:262-268`, lecture 3 §0)
- **J-C5** — une nouvelle version qui « remplace » l'ancienne avant sa fin
  est-elle une rétractation fautive (1116 al. 3) ? quels mots sur la page
  (Q5) ?
- **J-C6** — changer un devis accepté : un avenant (1193), quelle forme ?
- **J-C10** — Opus doit-il empêcher la suppression d'un devis noté accepté,
  ou seulement avertir ? (Q4)
- **J-C11** — un refus met-il fin à l'offre ? un client qui a refusé peut-il
  encore accepter avant la fin de validité ? (T3 : Opus le permet)
- **J-C12** — un contrat accepté puis rétracté : combien de temps le garder ?
- pour la purge, plus tard : **J-C7** (Opus sous-traitant peut-il imposer
  l'effacement à un an ? le départ ?), **J-C8** (L. 213-1 et un devis signé
  renvoyé par courriel), **J-C9** (L. 123-22 et un devis accepté) ;
- et, toujours : **J-V1** (vente ou service ?), dont dépend toute date de
  rétractation (T28).

---

## 7. Les contrôles

### 7.1 `scripts/verifier-devis.mjs` — deux sections, « 2c-5a » et « 2c-5b »

- **`reponse-devis.js` FAIT TOURNER** : `finDeValidite` dans trois fuseaux
  (Paris, les Antilles, Kiritimati) et sous deux horloges fausses ; le
  dernier jour (pas dépassé) et le lendemain (dépassé) ; un devis validé le
  31/12 à 23 h 30 UTC ; le 29/02/2028 ; un franchissement de changement
  d'heure (25/10, 28/03) ; `zoneDe` pour chaque ligne de la règle de la case
  (§4.5), et une réponse notée qui passe toujours avant ce que calcule Opus ;
  `bornesDeLAccord` (« Aujourd’hui » fermé quand la validité est dépassée) ;
  `zoneParDefaut` ; l'état initial de la feuille (rien de choisi) ;
- **les textes** : `TEXTES_DE_LA_REPONSE` mot pour mot (une copie en toutes
  lettres dans le contrôle) ; aucune clé que rien ne rend (la règle de 2c-4) ;
- **la base, lue dans `schema.sql`** : la forme ENTIÈRE de
  `mes_devis_en_liste` recopiée EN LE DISANT (l. 6050, lecture 2 §1.5) ; celles
  de `rangement_du_devis`, de `tient_la_suite_du_devis` et (2c-5b) de
  `refaire_devis` figées ; la liste FERMÉE des fonctions `security invoker`
  du devis (l. 5049) qui gagne `rangement_du_devis`,
  `tient_la_suite_du_devis` et `refaire_devis` ; **`devis_statut_check`
  porte toujours EXACTEMENT `brouillon` et `remis`** (l. 4541-4558,
  inchangée : c'est elle qui refusera `accepte` dans `statut`) ;
  `ETATS_DE_LA_LISTE` inchangé (l. 18232) ; `STATUTS` inchangé (l. 4162) ;
- **les droits de `devis_suites`** comparés à ce qu'envoie `api.js`
  (`noterLaReponse` n'envoie ni `note_le` ni rien hors du droit — la
  discipline de 49.7) ; l'écriture tardive : la forme de `noterLaReponse`
  et de `retirerLaReponse` exige le filtre sur `note_le` ;
- **aucune écriture de `statut: 'accepte'` ni `statut: 'refuse'`** dans
  `src/` (une lecture de l'arbre) ;
- **4b.19** recopié (un import), en le disant ;
- **(2c-5b)** toute colonne de `devis` est rangée, dans le contrôle, « copiée
  par Refaire » ou « jamais copiée » (calculé depuis `schema.sql`) : une
  colonne ajoutée demain sans être classée fait rougir (la leçon « une
  colonne qui entre doit se décider ») ; `refaire_devis` copie exactement la
  liste « copiée » ; l'identifiant de la nouvelle version vient de
  `nouvelIdentifiant` ; aucun bouton « Refaire » sur un devis noté accepté
  (lecture de l'arbre de `ReponseDuDevis`) ; la phrase d'OP017 corrigée.

### 7.2 `scripts/verifier-legal.mjs`

- la règle de vocabulaire de 2c-5 (§6.3), éprouvée en donnant au contrôle
  chaque mot interdit ;
- la CGU « Vos devis » mot pour mot, avec la phrase nouvelle ;
- « LA COLLECTE NOMME LES DEVIS, colonne par colonne » (`:1549-1550`,
  `:3225-3234`) étendue aux colonnes de `devis_suites` et (2c-5b) aux trois
  colonnes de `devis`, EN LE DÉCIDANT ;
- `DEVIS_NOMME` (`:835`) ne voit pas `devis_suites` (le trait de soulignement
  est une lettre de mot, la leçon L8) : la table y est rangée EN LE DÉCIDANT,
  comme une table « sans prix » ;
- la règle « aucune durée de conservation d'un devis » (`:1539-1547`) reste
  telle quelle, et passe sur les textes nouveaux ; « Combien de temps »
  (`:1534-1537`) aussi.

### 7.3 Les autres contrôles

- **`verifier-lectures`** : la liste fermée des fonctions `security definer`
  (`:1056-1080`) NE CHANGE PAS (T11) ;
- **l'export** : la table nouvelle est DANS l'export, pas dans la liste de ce
  qu'il ne rend pas (`EXCLUSIONS_DE_L_EXPORT`, un texte de `legal.js` figé par
  son empreinte dans `verifier-legal.mjs:2619`, relu) ; quel contrôle refuse
  aujourd'hui une table de `public` oubliée par `mes_donnees()` n'est pas
  établi par ce cahier — à relever à la construction, et à écrire s'il
  n'existe pas (la règle « toute section qui ajoute une table ajoute sa ligne
  à l'export ») ;
- **`verifier-etats`** : les phrases d'OP035 et d'OP036 en toutes lettres ;
  refus définitifs ; aucun `e.message` affiché ;
- **`verifier-atelier`** : `FIGES` (§4.11) ; le cliquet du linter (32) ;
  aucune alerte `no-undef` ;
- **`verifier-imports`** : `reponse-devis.js` n'importe que des fichiers
  purs ; `ReponseDuDevis.js` ne charge aucun module natif ;
- **`verifier-demo`** : les graines de 2c-5 sans nom réel ni numéro attribué ;
- **`verifier-cibles`** : les pastilles et la rangée « Réponse de votre
  client » d'au moins 44 points, par `viser()` si besoin.

### 7.4 Les parités, et `npm run essais-sql`

- **`parite-cas-validation`** : `scripts/generer-cas-validation.mjs` rejoue
  les gestes nouveaux par les VRAIES fonctions (noter chacune des trois
  réponses, changer, retirer, chaque détail d'OP035, une écriture tardive,
  `rangement_du_devis` pour chaque case avec le `jour` que la base a rendu ;
  en 2c-5b : « Refaire », OP036, la case « sans suite » d'une ancienne version
  remplacée), puis par les jumeaux de `src/data/devis-demo.js` ;
  `supabase/cas-validation.json` grandit (64 gestes aujourd'hui) ;
- **`parite-cas-instantane`** (2c-5c) : régénérée par la vraie fonction en
  version 4 ;
- **`npm run essais-sql`** : 49 entrées aujourd'hui ; 51 après 2c-5a (un
  essai, une procédure), 53 après 2c-5b ; `--comme-github` après chaque
  commit qui touche `supabase/`.

### 7.5 `scripts/lire-exports.mjs` (le job `verifier` de GitHub)

- le plafond, selon Q7 (`PLAFOND_HBC_IOS`, relu `:163`) ; la règle des 15 000
  (`:172`) inchangée ;
- une marque des textes de 2c-5 (« Qu’a répondu votre client ? », en UTF-16)
  DANS le `.hbc` iOS publié ; les graines de la démonstration ABSENTES du
  paquet publié.

### 7.6 Au navigateur (hors de `npm run verifier`)

- **`mesure-devis`**, en démonstration, en vrais événements tactiles, à
  393 × 852 et à 320 × 568 : la rangée des pastilles (44 points, les
  nombres, la case par défaut, le défilement de côté) ; chaque mention de
  carte ; la fiche (la ligne de validité, la rangée « Réponse de votre
  client ») ; la feuille (rien de choisi, les jours fermés du calendrier
  COMPTÉS, « Aujourd’hui » fermé sur un devis à la validité dépassée) ;
  noter, changer (la confirmation), retirer ; un refus OP035 (une réponse
  fabriquée par une route) ; (2c-5b) « Refaire » qui ouvre la saisie avec sa
  ligne ;
- **la leçon déjà payée trois fois** : un exemple ajouté à « Mes devis »
  (« Exemple : nouvelle version », 2c-5c) change, DANS LE MÊME COMMIT,
  l'oracle des exemples de `mesure-devis` ;
- **`mesure-apercu`** (2c-5c) : la page d'une nouvelle version, la phrase
  sous le numéro, dans les trois présentations ;
- **`verifier-apercu`** (2c-5c, dans `npm run verifier`) : A.6 (les
  versions), B.15 refigée sous la version montée avec la preuve, par un
  script, qu'aucun document des cas existants ne change ; les deux références
  des pages et celle des pages validées : les cas existants identiques, le
  cas « nouvelle version » ajouté par `--figer-reference` (la constante à
  `null` dans le diff) ; H.6 : les onze empreintes inchangées, une douzième
  pour l'exemple ; `verifier-mentions` : la phrase dans `OPUS`.

---

## 8. Le banc de sabotages prévu

Chaque sabotage se pose dans un `git clone` (sous `/dev/shm`, jamais dans le
dépôt ; on arrête ce qu'on a lancé par son numéro, jamais `pkill -f`), puis
se rejoue ; il doit être refusé par la vérification visée. Un sabotage qui a
deux écritures se joue sous les DEUX. Puis les NEUTRALISATIONS (le défaut ET
la vérification qui le garde, retirés ensemble) disent ce qui n'a qu'une
garde.

| n° | défaut posé | sous-étape | qui doit le refuser |
|---|---|---|---|
| S1 | `accepte` ajouté à `devis_statut_check` | 5a | `verifier-devis` l. 4541-4558 ; essai 55 |
| S2 | une colonne `suite` sur `devis`, écrite sur un devis validé | 5a | essai 57 (OP003 attendu) ; `verifier-devis` (aucune colonne de réponse sur `devis`) |
| S3 | `note_le` dans le droit `insert` de `devis_suites` | 5a | essai 57 (42501 attendu) ; `verifier-devis` (les droits) |
| S4 | le déclencheur garde le `note_le` envoyé | 5a | essai 57 (la date posée par la base) |
| S5 | la borne `futur` retirée | 5a | essai 57 (instants fixés) ; parité |
| S6 | la borne `avant` jugée au jour d'UTC (`remis_le::date`) | 5a | essai 57 (le devis du 31/12 à 23 h 30 UTC) |
| S7 | la borne `caduc` écrite `>=` (le dernier jour refusé) | 5a | essai 57 ; `verifier-devis` (`bornesDeLAccord`) |
| S8 | la fin de validité = jour + N − 1, dans la base ; et (forme 2) dans le miroir seul | 5a | essai 57 ; parité ; `verifier-devis` (`finDeValidite`) |
| S9 | `finDeValidite` par `new Date('AAAA-MM-JJ')` | 5a | `verifier-devis` (les Antilles rendent la veille) |
| S10 | OP035 `non_range` retiré (accepter un devis « à ranger ») | 5a | essai 57 |
| S11 | la réponse d'un brouillon acceptée | 5a | essai 57 |
| S12 | la politique écrite `to public` | 5a | essai 57 (`anon` refusé ; le catalogue) |
| S13 | `revoke all … from anon` retiré | 5a | essai 57 (le catalogue) ; `verifier-devis` |
| S14 | la clé étrangère réduite à `devis_id` seul | 5a | essai 57 (B pose une réponse sur le devis de A avec son `pro_id` : refusé) |
| S15 | la clé `on delete restrict` | 5a | essai 57 (la suppression du devis) ; `essais-suppression-compte` |
| S16 | la règle de la case réordonnée (la validité avant la réponse) | 5a | essai 57 ; parité ; `verifier-devis` (`zoneDe`) |
| S17 | « Mes devis » recalcule la case au téléphone au lieu de lire `rangement.zone` | 5a | `verifier-devis` (lecture de l'arbre de `DevisScreen`) ; `mesure-devis` |
| S18 | `total_zone` compté APRÈS la coupe | 5a | essai 57 (1 000 devis) |
| S19 | une valeur nouvelle d'`etat` (`accepte`) rendue par la liste | 5a | `verifier-devis` (forme figée, `ETATS_DE_LA_LISTE`) ; essai 56 |
| S20 | la coupe à 201 enlève les « en attente » avant les « sans suite » | 5a | essai 57 (l'ordre) |
| S21 | l'export sans la clé `reponses_a_mes_devis` | 5a | essai 57 (la clé) ; le contrôle de l'export (§7.3, à relever ou à écrire) |
| S22 | une fonction `security definer` pour noter | 5a | `verifier-lectures` (la liste fermée) ; essai 49 (cas 27 b) |
| S23 | `retirerLaReponse` sans le filtre `note_le` | 5a | `verifier-devis` (la forme) |
| S24 | la feuille pré-choisit « Aujourd’hui » | 5a | `verifier-devis` (l'état initial) ; `mesure-devis` |
| S25 | « signé électroniquement » ou « horodaté » dans un texte de 2c-5 | 5a | `verifier-legal` (la règle de 2c-5) |
| S26 | « dix ans » près de « devis » dans `legal.js` | 5a | `verifier-legal` (`:1539-1547`) |
| S27 | un mot changé dans la CGU | 5a | `verifier-legal` (mot pour mot) |
| S28 | un `api.<nom>` ou un effet de plus dans la fiche, sans recopie | 5a | 4b.19 |
| S29 | OP035 qui propose « Réessayer » | 5a | `verifier-etats` (refus définitifs) |
| S30 | un jumeau `zoneDe` qui diverge de la base | 5a | parité `cas-validation` |
| S31 | `refaire_devis` copie `chantier_neuf_conso` | 5b | essai 49-refaire ; `verifier-devis` (colonnes classées) |
| S32 | `refaire_devis` oublie une colonne d'en-tête (ex. `dechets_lieux`) ; et (forme 2) une colonne ajoutée à `devis` sans être classée | 5b | essai 49-refaire (chaque colonne nommée) ; `verifier-devis` |
| S33 | « Refaire » permis sur un devis noté accepté | 5b | essai 49-refaire (OP036 `accepte`) ; `verifier-devis` (aucun bouton) |
| S34 | `refaire_devis` rattrape OP020 et refait sans le lien | 5b | essai 49-refaire (tout échoue, aucune ligne laissée) |
| S35 | `remplace_id` avec une clé `on delete set null` | 5b | essai 49-refaire (supprimer l'ancienne quand la nouvelle est validée : OP003) |
| S36 | `remplace_numero` dans le droit `insert` | 5b | essai 49-refaire (42501) ; `verifier-devis` (les droits) |
| S37 | l'index de `remplace_id` non unique | 5b | procédure `refaire-deux-fois` |
| S38 | `refaire_devis` non idempotent (le renvoi crée une troisième version) | 5b | essai 49-refaire (le renvoi) |
| S39 | (2c-5c) la phrase imprimée sur toutes les pages | 5c | B.15 et les références (les cas existants changent) ; `verifier-mentions` |
| S40 | (2c-5c) `VERSION_INSTANTANE` monté sans le triplet dans `rendus_acceptes()` | 5c | `verifier-apercu` (K.5, A.6) ; essai 55 (OP028, OP033) |

Une vingtaine de neutralisations : S3, S5, S8, S10, S16, S17, S23, S24, S31,
S34 (chacune avec sa vérification visée retirée). Le banc se joue après la
construction de chaque sous-étape, avant sa relecture.

---

## 9. L'essai sur la vraie base

Pour chaque sous-étape, après sa migration : avec l'accord du propriétaire,
Opus fermé, par le chemin de l'application (`curl`, la clé publiable et le
jeton de chaque compte ; le navigateur par `page.route`), trois comptes
jetables `…@exemple-opus.test` à Brest — un artisan A (régime réel), un
artisan B, un particulier P —, les deux preuves SIRET d'essai déjà en base
(SIRET fictifs) réécrites pour eux, avec l'accord du propriétaire ;
`enregistrer_vues` neutralisé ; aucun jeton journalisé ; chaque comparaison
garde ses DEUX côtés (des empreintes), jamais un booléen seul. Les devis de
A se valident au navigateur (la chaîne s'arrête à « Son document se fabrique
sur iPhone ») puis leur document part par `curl`, comme l'iPhone, et
`ranger_le_document` (la méthode de l'essai de 2c-3b-4b).

### 9.1 2c-5a

1. un visiteur sur `devis_suites` et sur `rangement_du_devis` : **401 ·
   42501** ;
2. A valide et range trois devis, en valide un quatrième sans le ranger,
   garde un brouillon ; `mes_devis_en_liste` : les cases, l'ordre, les
   `total_zone`, les valeurs d'`etat` d'avant ;
3. **au navigateur**, A note « accepté » (aujourd'hui, par message) : une
   écriture dans `devis_suites`, puis la relecture ; la case « Acceptés » ;
   la fiche dit la date et la façon ; `note_le` posée par la base ;
4. par `curl` : `note_le` envoyé → **403 · 42501**, la requête entière ;
   `accord_le` avant la validation → **OP035 `avant`** ; demain → **OP035
   `futur`** ; sur le devis « à ranger » → **OP035 `non_range`** ; sur le
   brouillon → **OP035 `non_valide`** ; `accepte` sans façon →
   **`devis_suite_accord_check`** ;
5. changer, retirer ; une modification avec un `note_le` périmé → **0 ligne** ;
6. B lit, change, retire la réponse de A → `[]`, 0 ligne ; il en pose une sur
   le devis de A → refusé ; `rangement_du_devis` d'un devis de A → **OP027** ;
   P (particulier) : rien ;
7. un devis de A supprimé (Q2) : sa réponse part ; l'export de A porte
   `reponses_a_mes_devis`, celui de B rien de A ;
8. le ménage par le chemin de l'application ; le relevé de fin, par la forme.

**Ce que la vraie base ne permet PAS de jouer le jour même** : la validité
dépassée (une validité vaut au moins 1 jour, et rien ne peut vieillir un
devis validé : le figeage refuse de toucher `remis_le`, même à l'éditeur
SQL) ; donc ni la case « Sans suite » par la validité, ni OP035 `caduc`.
Ils ne sont éprouvés que par les instants FIXÉS de l'essai SQL (§4.11) et en
démonstration. Dit comme tel.

### 9.2 2c-5b

1. A refait un devis en attente : `refaire_devis` rend l'identifiant ; la
   nouvelle version relue par l'API égale l'ancienne, colonne nommée par
   colonne nommée et ligne par ligne (empreintes des deux côtés), sauf ce
   qui ne se copie pas (T22) ;
2. un second « Refaire » : le même identifiant, ou 23505 ; jamais deux
   versions ;
3. sur un devis noté accepté : **OP036 `accepte`** ;
4. la nouvelle version validée (au navigateur, puis le document par
   `curl`) : le numéro suivant du compteur de A ; l'ancienne passe dans « Sans
   suite » (raison `remplace`) ; sa fiche dit « Remplacé par DEV-… » ;
5. l'ancienne supprimée (Q2) : la nouvelle, validée, reste intacte (aucun
   OP003) et garde `remplace_numero` ;
6. P dépose une demande, A l'accepte, fait un devis lié, le valide et le
   range ; P bloque A ; « Refaire » → **OP020**, et rien n'est préparé ;
7. le ménage ; le relevé de fin.

### 9.3 2c-5c

1. l'aperçu d'une nouvelle version : la phrase sous le numéro, dans les trois
   présentations ; l'aperçu d'un devis ordinaire : la même page qu'avant ;
2. `rendus_acceptes()` porte les deux triplets ; la nouvelle version se
   valide (le triplet nouveau) ;
3. le relevé de fin.

---

## 10. Les questions de l'iPhone

À poser au propriétaire après le `git pull` de chaque sous-étape, dans Opus
Dev, sur la vraie base, **sur un brouillon d'essai créé exprès**, envoyé à
lui-même s'il l'envoie. **Avant** : chaque devis d'essai validé prend un vrai
numéro pour toujours (`DEV-2026-0003` avant le 1er janvier, `DEV-2027-0001`
après) ; son attestation décennale finit début janvier : répondre « Non » à
la question décennale, ou ranger d'abord la nouvelle (§1.3).

### 10.1 Après 2c-5a

1. « Mes devis » : vois-tu la rangée « Brouillons · En attente · À
   modifier · Acceptés · Refusés · Sans suite », avec des nombres ? Défile-t-elle
   de côté au doigt ?
2. Le devis d'essai validé est-il dans « En attente », avec « Valable
   jusqu’au … » ?
3. Sur sa fiche : la ligne « Valable jusqu’au … inclus », puis « Réponse de
   votre client — Rien de noté » ? Touche-la : la feuille « Qu’a répondu
   votre client ? » s'ouvre-t-elle, sans rien de choisi ?
4. « Il accepte ce devis », puis « Une autre date » : le calendrier
   refuse-t-il les jours avant la date du devis et après aujourd'hui ?
5. Choisis « Aujourd’hui » et « Par écrit, par message », puis
   « Enregistrer » : le devis passe-t-il dans « Acceptés » ? La fiche dit-elle
   « Noté accepté le … Accord de votre client : le …, par message, d’après
   vous. » ?
6. Change la réponse en « Il le refuse » : vois-tu « Vous l’aviez noté
   accepté le … Le noter autrement ? » ? Le devis passe-t-il dans « Refusés » ?
7. « Retirer la réponse » : revient-il dans « En attente » ?
8. En mode avion, « Enregistrer » : le message est-il en français, et rien
   n'a-t-il changé ?
9. Supprime le devis d'essai : la confirmation dit-elle « Le supprimer d’Opus
   ne retire pas votre offre : jusqu’au …, votre client peut encore
   l’accepter. » ?
10. *(facultatif, deux jours plus tard)* un devis d'essai validé avec une
    validité de 1 jour : passe-t-il dans « Sans suite », avec « Validité
    dépassée » ?

### 10.2 Après 2c-5b

1. Sur la fiche d'un devis d'essai en attente : vois-tu « Refaire (nouvelle
   version) » ? Touche-le : la confirmation, puis la saisie s'ouvre-t-elle,
   avec « Nouvelle version du devis n° … » en tête et les mêmes lignes ?
2. Retouche « Refaire » sur l'ancien : rouvre-t-il le même brouillon ?
3. Change une ligne, valide la nouvelle version : un nouveau numéro ? La
   fiche de l'ancien dit-elle « Remplacé par … », et l'ancien est-il dans
   « Sans suite » ?
4. Sur un devis noté accepté : le bouton « Refaire » est-il absent ?
5. Supprime l'ancien : la nouvelle version s'ouvre-t-elle toujours, avec
   « Nouvelle version du devis n° … (supprimé d’Opus) » ?
6. Supprime la nouvelle version (deux numéros consommés, à dire).

### 10.3 Après 2c-5c

1. L'aperçu de la nouvelle version porte-t-il « Ce devis remplace le devis
   n° … du … » sous son numéro, dans les trois présentations ?
2. L'aperçu d'un autre brouillon : la même page qu'avant ?
3. « Exemple : nouvelle version » → « Détails de la fabrication » : les onze
   codes d'avant inchangés, et le douzième égal à celui calculé ici ?

---

## 11. Le poids

- **Aujourd'hui** : le `.hbc` iOS publié pèse **8 201 642 octets** (GitHub,
  `ac1e2f5` ; `src/` n'a pas changé depuis, MESURÉ lecture 2 §7.1), soit
  **26 091 sous l'alarme** de 8 227 733, et **11 091 avant la règle « sous
  15 000 octets, on prévient AVANT »**.
- **Ce que 2c-5 coûtera** (DÉDUIT, par comparaison : 2c-3b-4a, « Mes devis »
  en trois états et la fiche, a coûté +47 059 ; lecture 2 §7.2) :

  | sous-étape | estimation | ce qui pèse |
  |---|---|---|
  | 2c-5a | 25 000 à 40 000 | la rangée de pastilles, la feuille, le bloc de la fiche, une quarantaine de textes (deux octets par caractère accentué en UTF-16), l'API |
  | 2c-5b | 10 000 à 20 000 | le bouton, sa confirmation, la ligne de la saisie, l'API |
  | 2c-5c | 2 000 à 5 000 | une phrase et sa place dans la composition |
  | **total** | **40 000 à 65 000** | la taille du `.hbc` n'est pas additive (des sauts de ±11 000 octets pour un seul littéral, mesurés en M1 bis) |

- **Ce qui ne pèse rien** sur le téléphone : tout le SQL, les essais, les
  contrôles, les graines et les jumeaux de la démonstration (chargés sous
  `__DEV__`), les exemples d'Opus Dev.
- **Donc** : 2c-5a franchira la règle des 15 000, et 2c-5 l'alarme : **la
  décision se prend AVANT la construction** (Q7). Si Q7 = A, l'alarme passe à
  8 327 733 (environ 126 000 de marge, puis 60 000 à 85 000 après 2c-5) ; si
  la marge retombe sous 15 000 un jour, on prévient de nouveau AVANT.
- **La mesure** : au début de 2c-5a (cette lecture n'a lancé aucun export),
  puis à chaque sous-étape — les quatre exports et `lire-exports`, `--clear`,
  le vrai `node_modules` (jamais un lien), un `TMPDIR` sous `/dev/shm`, le
  même d'une mesure à l'autre (Hermes écrit ce chemin dans le `.hbc`, la leçon
  de 2c-3b-4b).

---

## 12. Les risques, et ce qui ne se vérifie pas ici

### 12.1 Ce qui pourrait arrêter une sous-étape

- **le poids** (Q7) ;
- **une migration qui touche `tient_le_devis`** (2c-5b) et le transport du
  connecteur : une garde md5 calculée sur le texte ENVOYÉ refuserait (la
  leçon de 2c-3b-3) ; elle se calcule sur le texte REÇU ;
- **une lecture d'un devis en cours** pendant la migration B (ACCESS
  EXCLUSIVE sur `devis`) : 55P03 en 5 s, rien d'appliqué, Opus fermé ;
- **la migration C** casse l'aperçu de l'ancienne application jusqu'au
  `git pull` (§4.7).

### 12.2 Ce qui pourrait tromper sans rien casser

- **un artisan qui note « accepté » croit avoir une preuve** : les textes
  disent le contraire à chaque fois (§5.4, §6.2) ; c'est le risque principal
  de l'étape, et il est de langage ;
- **deux offres en même temps** : une nouvelle version ne retire pas
  l'ancienne (si Q5 = B, seul le message de l'artisan le dit) ;
- **une suppression qui ne retire pas l'offre** : la confirmation le dit
  (T32) ;
- **deux horloges à minuit** : la case calculée par la base et la mention
  recalculée par le téléphone peuvent différer quelques minutes : la base
  l'emporte à la lecture suivante ;
- **une recopie de 4b.19 fige aussi son défaut** (la leçon de 2b-6) : la
  forme recopiée se relit avant d'être figée ;
- **le mot « ranger »** pris pour un classement (§1.3) ;
- **la coupe à 201** : un artisan à plus de 200 devis ne voit plus ses plus
  anciens classés (le pied le dit, T17).

### 12.3 Ce qui ne se vérifie PAS ici (dit comme tel)

- **la validité dépassée et OP035 `caduc` sur la vraie base** : rien ne peut
  vieillir un devis validé (§9.1) — l'essai SQL aux instants fixés et la
  démonstration seulement ;
- **sur l'iPhone** : la rangée des pastilles au doigt (son défilement de
  côté), le calendrier borné au pouce, VoiceOver (« bouton radio, coché » ou
  « checked »), la feuille sous le texte agrandi ;
- **Hermes** : `reponse-devis.js` ne tourne que sous `node` ; sur l'iPhone, la
  case vient de la BASE, et le téléphone ne recalcule que la mention entre
  deux lectures ;
- **PostgreSQL 17** : la vraie base est en 17.12 (MESURÉ lecture 2), les
  essais tournent en 16 ; les verrous et le coût de `mes_devis_en_liste` à
  1 000 devis sont mesurés en 16 seulement ;
- **le droit** : aucune phrase nouvelle n'a été lue par un juriste ni par le
  propriétaire une à une ; les sources de la lecture 3 viennent de LEGI par
  Tricoteuses, jamais comparées à Légifrance (403 au conteneur).

---

## 13. Ce qui reste ouvert après 2c-5

- **la purge à un an** (si Q6 = A), avec ce qu'elle demandera (§3.5) : le
  point de départ, les brouillons, la notification avant l'effacement, le
  téléchargement proposé à la suppression du compte, `pg_cron`, `pg_net`, la
  fonction Edge, le secret, les textes et leur règle réécrite ; **avant que
  le premier vrai devis puisse avoir un an** ;
- **la copie de l'accord du client** rangée dans Opus (si Q2 = A) : avec le
  lot de la signature ;
- **la signature du client dans Opus** : le lot à part (09/11) ;
- **« rétracté »** (J-C12), **les options choisies** (J-C4), **l'avenant ou
  « Nouveau devis pour ce chantier »** sur un devis accepté (J-C6) ;
- **la date de fin de validité imprimée sur la page** (« valable jusqu’au
  … ») : elle lèverait l'ambiguïté de J-C2 pour le client aussi ; c'est un
  changement de la page validée (les deux règles de livraison) ;
- **les dates de rétractation et de paiement** (J-V1, N2, J-C14) ;
- **les 200 places de « Mes devis »** (15/12) : avec les cases, une lecture
  par case (une fonction neuve) se défendrait ;
- **la question des factures** (« la facture aux particuliers d'abord, ou
  tout ensemble »), « reposée à la fin du lot 4 » (LU `docs/A-FAIRE.md:1848-1849`,
  échéance du 01/09/2027) : **à poser à la fin de 2c-5** ;
- **l'écran de ré-acceptation des conditions** : la `VERSION` aura encore
  monté ;
- **sortir le code de la démonstration du paquet publié** (Q7 B), avant les
  factures ;
- **CONTRE-SEC-1 côté base, SEC-3, CTL-8** (des migrations reportées de 2c-3b,
  lecture 1 §5) : elles pourraient voyager avec une migration de 2c-5, mais ce
  cahier ne les y met pas — c'est une décision à part ;
- **le tableau de bord** : les cases sont lisibles par la base
  (`rangement_du_devis`) ; ses compteurs naîtront avec lui ;
- **« Ses devis »** sur la fiche d'un client, et la ligne d'un devis dans
  « Pour moi » : elles ne disent pas encore la réponse notée.

---

## Annexe — les fichiers que 2c-5 touche

| fichier | 2c-5a | 2c-5b | 2c-5c |
|---|---|---|---|
| `supabase/schema.sql` | section 57 (nouvelle) ; `mes_donnees()` | section 49 en place (colonnes, `tient_le_devis`, `refaire_devis`, OP017) ; section 57 (`rangement_du_devis`) | `instantane_du_devis`, `rendus_acceptes()` |
| `supabase/essais-*.sql`, procédures, oracles | essai 57, `reponse-tardive`, suppression-compte, essai 56 (l'ordre) | essai 49-refaire, `refaire-deux-fois` | essai 49-instantane |
| `supabase/cas-validation.json`, `cas-instantane.json`, `champs-instantane.json` | cas-validation | cas-validation | cas-instantane, champs (150) |
| `src/lib/reponse-devis.js` (nouveau) | oui | oui | — |
| `src/lib/api.js` | `noterLaReponse`, `retirerLaReponse`, `unDevisValide`, la liste, les jumeaux | `refaireDevis` | — |
| `src/lib/erreurs.js` | OP035 | OP036 | — |
| `src/lib/devis.js` | la confirmation de suppression (T32, Q4) | — | — |
| `src/screens/DevisScreen.js` | les cases | la mention d'une nouvelle version | l'exemple |
| `src/screens/FicheDevisValide.js` | un import (4b.19) | — | — |
| `src/components/ReponseDuDevis.js` (nouveau) | oui | la version, « Refaire » | — |
| `src/screens/SaisieDevisScreen.js` | — | la ligne « Nouvelle version du devis n° … » | — |
| `src/OpusApp.js` | les rappels | `refaireLeDevis` | — |
| `src/data/devis-demo.js` | les graines, les jumeaux | « Refaire » | — |
| `src/data/legal.js` | §6.1, §6.2, `VERSION` | « Ce que nous collectons », la CGU, `VERSION` | — |
| `src/lib/instantane-devis.js`, `document-devis.js`, `mentions-devis.js`, `composition-apercu.js` | — | — | la version 4, la phrase |
| `scripts/verifier-devis.mjs`, `verifier-legal.mjs`, `verifier-etats.mjs`, `verifier-atelier.mjs`, `verifier-lectures.mjs`, `verifier-imports.mjs`, `lire-exports.mjs`, `mesure-devis.mjs` | oui | oui | `verifier-apercu`, `verifier-mentions`, `mesure-apercu` |
| `scripts/generer-cas-validation.mjs`, `jouer-essais-sql.mjs` | oui | oui | `generer-cas-instantane.mjs` |
| `CLAUDE.md`, `docs/A-FAIRE.md`, `docs/PLAN-DEVIS.md` (10.36) | à la fin de chaque sous-étape | | |

Aucun module natif, aucun paquet nouveau, aucune reconstruction d'Opus Dev ;
la fonction Edge `compte` ne change pas (si Q2 = A et Q6 = A).
