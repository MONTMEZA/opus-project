# 2c-5 — Lecture 1 : le plan, les décisions déjà prises, ce qui attend 2c-5

> **Ce fichier est une LECTURE, pas un cahier.** Rien n'est construit ni
> décidé ici. Il dit ce que les documents du projet prévoient pour 2c-5
> (« ranger les devis remis, et la version 2 »), ce que le propriétaire a
> déjà tranché, ce qui ne tient plus depuis que le « lot 4 » a été écrit en
> octobre, et ce qui reste à lui demander — ou à un juriste.
>
> Écrit le 27/12/2026, sur le dépôt à `5a7847f`. Les numéros de ligne valent
> pour ce commit.
>
> **Comment lire les natures** : **LU** = je l'ai lu dans le fichier cité ;
> **MESURÉ** = je l'ai fait tourner ou compté (un `grep`, par exemple) ;
> **DÉDUIT** = c'est une conséquence que je tire de ce que j'ai lu, que
> personne n'a encore éprouvée. Aucune écriture sur la base, aucune commande
> qui écrit, aucune lecture de la vraie base pour ce fichier.
>
> **Ce que j'ai lu** : `docs/PLAN-DEVIS.md` (le tableau des lots l.49-62, le
> cycle de vie l.491-507, le figeage §3.3 l.828-1056, §3.9 l.1508-1552, le
> lot 2 l.2073-2183, le lot 4 l.2244-2300, §6 l.2421-2447, la liste de
> régression l.2448-2530, la question 5 l.2598-2611, 10.3 à 10.8, 10.12,
> 10.14, 10.15, 10.16 « Ce qui reste ouvert », 10.19, puis 10.25 à 10.35) ;
> `docs/A-FAIRE.md` (par recherche : « lot 4 », « cycle de vie », « 2c-5 »,
> « purge », « jamais accepté », « relancer », « ré-accepter », et les
> sections « Les décisions du 09/11 », « Après l'étape 2c-3b-4b », « Après
> l'étape 2c-4b ») ; `CLAUDE.md`, sections « Valider et numéroter un devis —
> étape 2c-3b » (l.17327) et « Donner le devis au client — étape 2c-4 »
> (l.18856) ; `docs/CAHIER-DES-CHARGES.md` (§3.3, §8, §9, §10, §20, §25) et
> `docs/LECTURE-CAHIER-DES-CHARGES.md` (§3.3, §3.4). Et, pour vérifier ce que
> le plan supposait, quelques passages du code : `supabase/schema.sql`
> (`fige_le_devis`, les contraintes du statut, la règle d'envoi de l'espace
> `devis`, `ranger_le_document`, `mes_devis_en_liste`), `src/lib/devis.js`,
> `src/lib/document-devis.js`, `src/data/legal.js`.

---

## En bref — les cinq points qui comptent

1. **Le lot 4 d'octobre suppose un statut qu'on peut changer sur la ligne
   `devis`. Le code construit depuis ne le permet plus, et c'est voulu.** Le
   plan voulait refaire la contrainte de statut en
   `('brouillon','remis','accepte','refuse','expire')` et « élargir la liste
   blanche du verrou » (`PLAN-DEVIS.md:2246-2250`). Or le figeage construit
   en 2c-3b n'a **aucune liste blanche** : `fige_le_devis()` refuse toute
   modification d'un devis validé, sauf le passage à vide d'un lien par une
   cascade (`schema.sql:19757-19799`, LU). Et trois autres pièces exigent
   `statut = 'remis'` à la lettre : la contrainte `devis_remis_check`
   (`schema.sql:14358-14363`), la règle d'envoi du PDF dans l'espace `devis`
   (`schema.sql:20236-20242`) et `ranger_le_document()`
   (`schema.sql:20315`). Un devis passé « accepté » ne pourrait plus ranger
   son document (DÉDUIT). La règle D5 de l'addendum dit déjà où vit ce qui
   est posé après la remise : **pas dans la ligne `devis`**
   (`PLAN-DEVIS.md:3554`). Le classement de 2c-5 devra donc probablement
   vivre ailleurs (une table à part), ou bien 2c-5 récrit le figeage — une
   décision de conception, à prendre en le sachant.
2. **La décision qui contraint le plus, c'est celle du 09/11** : « en
   attente », puis « à modifier », « accepté », « refusé », dans des zones à
   part, réversibles ; « à modifier » fait une NOUVELLE version, reliée à la
   première (`PLAN-DEVIS.md:3949`). Elle remplace les pastilles « À relancer
   / En cours / Classés » du lot 4 (`PLAN-DEVIS.md:2258-2260`).
3. **« Un an, puis effacé » (17/10) ne peut pas s'appliquer tel quel.** Opus
   ne sait pas quand un devis est parti (aucune trace de l'envoi : décision
   Q2 du 22/12), et ne saura qu'un devis est « jamais accepté » que si
   l'artisan le classe. Effacer au bout d'un an les devis validés NON
   classés effacerait aussi des devis réellement acceptés par courriel que
   l'artisan n'a pas pensé à classer — or un devis accepté par voie
   électronique se conserve dix ans dans certains cas (`PLAN-DEVIS.md:2981`,
   L. 213-1). C'est une perte de données possible : **une question au
   propriétaire et au juriste avant toute purge** (DÉDUIT).
4. **Une partie du lot 4 est déjà faite, une autre a été contredite.** Faits
   ailleurs : l'acompte en pourcentage ou en euros et sa nature (lot 2a), la
   validité (en JOURS, pas en date), « Bon pour accord » imprimé au-dessus
   de la signature (2c-2). Contredits : « supprimer un devis remis est
   refusé » (Q2 du 10/12 : un devis validé se supprime, avec
   confirmation) ; `lieu_conclusion` (décision du 09/11 : aucune question,
   le cas le plus protecteur pour tous) ; « remis » au sens d'« envoyé »
   (« Validé » veut dire « PDF produit et rangé, jamais envoyé »,
   `PLAN-DEVIS.md:5489-5490`).
5. **Ce qui sort probablement de 2c-5** : la signature du client dans Opus
   (lot à part, décidé le 09/11), la facture, la transformation en chantier,
   le tableau de bord, l'agent qui relance, toute notification au client,
   le formulaire de rétractation en fichier à part (« Plus tard », 22/12).
   Et **la ré-acceptation des conditions** est une « petite étape à part »
   (Q3 du 10/12) — mais si 2c-5 change les textes (une purge à un an change
   la politique de confidentialité), la `VERSION` monte encore.

---

## 1. Ce que le plan prévoit pour 2c-5, point par point

### 1.1 Le nom et la place de l'étape

- **Le nom.** « 2c-5 ranger les devis remis, et la version 2 », dans le
  découpage de 2c décidé le 25/11 (`PLAN-DEVIS.md:4305-4306`, LU). Le mot
  « ranger » désigne ici le TRI des devis remis (la décision du 09/11,
  §1.8), pas « Ranger le document » de 2c-3b (le geste qui envoie le PDF
  dans l'espace `devis`). Les deux mots se ressemblent : **à ne pas
  confondre dans les textes de l'écran** (DÉDUIT).
- **L'ordre.** 2c-0 → 2c-E → 2c-1 → 2c-2 → modèles et logo → 2c-3a → 2c-3b
  → 2c-4 → 2c-5 (`PLAN-DEVIS.md:4320`, décision du 29/11, `l.4523`). Puis,
  « dans un lot à part, la signature du client » (`PLAN-DEVIS.md:5509-5510`).
- **Ce qui précède 2c-5, tel que le plan le demande** : « en remesurant
  d'abord le poids du paquet iOS (environ 26 000 octets sous l'alarme de
  8 227 733) » (`PLAN-DEVIS.md:5508-5510` ; `A-FAIRE.md:10451-10452`).
- **Ce qui l'a précédé sous un autre nom** : le « lot 4 — Le cycle de vie :
  relancer, accepter, refuser, expirer, refaire » du plan d'octobre
  (`PLAN-DEVIS.md:57`, `l.2244-2300`). 2c-5 en est l'héritier, sans que le
  plan ait jamais écrit « 2c-5 = lot 4 » en toutes lettres (LU : le lot 4
  n'est cité qu'à `l.3233` dans 10.7, puis plus après 10.12). Le cahier de
  2c-5 devra le dire.

### 1.2 Le « lot 4 » d'octobre, point par point

Le texte est à `PLAN-DEVIS.md:2244-2300`. Je le découpe ici en points, avec
la ligne de chacun. La colonne de droite renvoie au §3, où je dis s'il tient
encore.

| | ce que le lot 4 prévoit | ligne | tient encore ? |
|---|---|---|---|
| L1 | la contrainte de statut refaite en `('brouillon','remis','accepte','refuse','expire')`, sans accents sur les participes | 2246-2247 | non tel quel : C1 |
| L2 | **la liste blanche du verrou élargie dans le même geste** (deux moitiés de la même règle) | 2247-2250 | non : le verrou n'a plus de liste blanche, C1 |
| L3 | `signe_le` et ses deux bornes (§3.9) | 2250 | à repenser : C5 |
| L4 | `acceptation_recue_le`, « deux dates distinctes : c'est la SECONDE qui forme le contrat, art. 1121, et c'est la base qui la pose » | 2251-2252 | nuance : C7 |
| L5 | `mention_accord` (« ce que le client a ÉCRIT — les termes sont imposés ») | 2252-2254 | corrigé le 17/10 : C6 |
| L6 | `refuse_le` | 2254 | à repenser avec le classement réversible : C1, C10 |
| L7 | `remplace_id`, `version` | 2254 | l'idée tient (09/11) ; le détail change : C11 |
| L8 | `acompte_pourcent` ou `acompte_centimes`, jamais les deux, et `acompte_nature` en liste fermée de deux valeurs | 2254-2256 | **fait au lot 2a** : C4 |
| L9 | `src/lib/devis-delais.js`, sans aucun import : J+14, J+7, caducité | 2256-2257 | à repenser : C3, C5 |
| L10 | **le déclencheur qui refuse d'accepter un devis caduc** | 2257-2258 | à reposer : C12 |
| L11 | la ligne de pastilles « À relancer / En cours / Classés », brique `PastilleBascule` (elle existe : `src/components/FiltresPlace.js:81`, MESURÉ), nombres dans les libellés | 2258-2260 | remplacé par la décision du 09/11 : C10 |
| L12 | **aucune acceptation TACITE** (art. 1120) — aucun « sans réponse sous 8 jours » | 2262-2263 | tient |
| L13 | **aucune acceptation PARTIELLE** (art. 1118) — aucun champ modifiable au moment de marquer accepté | 2263-2266 | tient |
| L14 | l'avertissement honnête : l'art. 1366 demande d'identifier la personne ET de garantir l'intégrité ; Opus tient la seconde, pas la première ; « on n'écrit NULLE PART « signé électroniquement » » | 2268-2276 | tient |
| L15 | QUI LIT : la pastille « À relancer », réponse à « Quels devis dois-je relancer ? » ; « le seul écran du module qui lui dit quoi FAIRE demain matin » | 2278-2281 | l'intention tient ; la base du calcul change : C8 |
| L16 | les deux délais affichés dès qu'une signature est enregistrée | 2281 | C5 |
| L17 | `remplace_id` lu par la pastille « Remplacé par le n° … » | 2281-2282 | tient, avec C11 |
| L18 | `validite_jusqu_au`, « écrite et imprimée au lot 2 », trouve son second lecteur : le statut `expire` | 2282-2286 | la colonne n'existe pas : C3 |
| L19 | VÉRIFIER : calculs de délai et de caducité faits tourner par `node`, en comparant des CHAÎNES « AAAA-MM-JJ », jamais `new Date()` ; un cas qui franchit le changement d'heure ; « un devis qui expire aujourd'hui n'est pas encore expiré » | 2287-2291 | tient |
| L20 | VÉRIFIER : le piège `IMMUTABLE` du §3.9 mesuré avant d'écrire la contrainte | 2291-2293 | **jamais mesuré** (§4.3) |
| L21 | VÉRIFIER : trois refus avec un jeton, en comptant les lignes : accepter un devis caduc, modifier un devis accepté, **supprimer un devis remis** ; et supprimer un brouillon doit RÉUSSIR | 2293-2295 | le 3e est contredit : C2 |
| L22 | VÉRIFIER au navigateur : les trois pastilles, leurs nombres, leurs boîtes réelles, et « Refaire » qui crée un nouveau devis en laissant l'ancien lisible | 2295-2297 | à refaire selon C10 |
| L23 | POURQUOI LÀ : sans ce lot, « un devis remis reste « remis » pour toujours et la liste devient un cimetière » ; et « sans fichier qui existe, « le client a accepté ce devis » ne désigne rien » | 2299-2303 | tient : le fichier existe depuis 2c-3b |

### 1.3 Les trois petites décisions du §3.9 (`PLAN-DEVIS.md:1508-1552`)

1. **La pastille de statut passe par `surFond()`** : sa couleur vient des
   données, donc l'encre posée dessus se calcule (`l.1510-1516`). Toujours
   vrai (la règle du 02/10, `npm run verifier-cibles`). À tenir avec la
   décision du 15/12 « Validé en noir » (§2).
2. **Une seule orthographe : `accepte` / `refuse`**, jamais `acceptee` /
   `refusee` ; `verifier-devis` doit refuser les formes accordées dans tout
   le module (`l.1518-1531`). La base garde ailleurs les deux orthographes
   (les urgences portent `acceptee`, `schema.sql:4869-4873`, LU) : le devis
   est une table neuve, il prend `accepte`. Toujours valable.
3. **`signe_le` tapé par l'artisan, et ses deux bornes** :
   `remis_le::date <= signe_le` (une contrainte nommée) et
   `signe_le <= current_date`, avec **le piège** : une contrainte `check` ne
   peut appeler qu'une fonction `IMMUTABLE`, et `current_date` ne l'est pas
   — « Je ne l'ai PAS mesuré ici… À mesurer au lot 4, sur un PostgreSQL 16,
   **avant** d'écrire la contrainte » (`l.1540-1546`). Et ce que les bornes
   ne prouvent pas : que la signature a eu lieu ce jour-là (`l.1548-1552`).
   Le piège est rappelé dans la liste de régression (`l.2462`) et dans les
   douze corrections (`l.2723`). **Jamais mesuré à ce jour** (je n'ai trouvé
   aucune mesure dans `A-FAIRE.md` ni dans `CLAUDE.md`, LU par recherche).
   Note : `remis_le` est un `timestamptz` et l'année du numéro se prend « au
   jour de Paris » (`schema.sql:14361`) ; une borne `remis_le::date` serait
   le jour d'UTC, pas celui de Paris (DÉDUIT).

### 1.4 Le cycle de vie selon le code civil (§2.1, `PLAN-DEVIS.md:491-507`)

| état | ce que le droit dit (LU dans le plan, qui cite le code civil) |
|---|---|
| brouillon | l'offre se rétracte librement tant qu'elle n'est pas parvenue (art. 1115) |
| remis | elle ne peut plus être rétractée avant l'expiration du délai (art. 1116), puis elle est caduque (art. 1117) |
| accepté | le contrat est conclu dès que l'acceptation parvient à l'offrant (art. 1121) ; il ne se modifie que du consentement mutuel (art. 1193) |

Trois refus « de la base » en découlent : le silence ne vaut pas
acceptation (art. 1120) ; aucune acceptation partielle (art. 1118 al. 3) ;
**un devis caduc ne peut plus être accepté** (`l.505-507`). Et un contresens
à ne jamais écrire : la remise n'« engage » pas au sens contractuel
(`l.499-502`).

Attention, et c'est DÉDUIT : depuis Q2 du 22/12, Opus ne sait pas quand un
devis est « parvenu » au client. Le mot « remis » de ce tableau (un fait
juridique : l'offre est parvenue) n'est donc PAS l'état `remis` de la base
(un fait technique : le PDF est produit et rangé). Le cahier de 2c-5 ne doit
jamais faire découler un effet juridique de l'état `remis` de la base.

### 1.5 La conservation, et la purge

- **La question 5** (`PLAN-DEVIS.md:2598-2611`) : « Combien de temps garde-t-on
  un devis que le client n'a jamais accepté ? » — un devis non accepté n'est
  pas un contrat, aucun texte ne fixe sa durée (sauf exception, plus bas),
  donc c'est le RGPD qui commande : « une durée choisie, écrite dans la
  politique de confidentialité, et tenue ». À défaut : « On garde tant que le
  compte existe, le devis part avec le compte » (`l.2607-2611`). **C'est
  l'état actuel** : les textes disent « vos devis, en préparation ou
  validés, sont conservés tant que vous ne les supprimez pas, et partent
  avec votre compte » (`src/data/legal.js:2810-2812`, LU), et le commentaire
  de `legal.js` le justifie : « aucune durée de conservation d'un devis (la
  purge à un an est une décision du 17/10, son MÉCANISME est au lot 4 —
  promettre une durée qu'aucun code ne tient serait faux) »
  (`legal.js:736-738`).
- **La réponse du 17/10** : « Un an, puis effacé » — « Lot 4 : purge à un an,
  et son mécanisme reste à construire (10.3) ; le paragraphe de la politique
  de confidentialité le dira » (`PLAN-DEVIS.md:3416`).
- **Le tableau de conservation de 10.3** (`PLAN-DEVIS.md:2977-2997`), LU :

  | devis | durée | fondement (cité par le plan) |
  |---|---|---|
  | accepté par voie électronique, d'au moins 120 €, avec un consommateur | 10 ans, avec accès pour le client | C. conso. L. 213-1, D. 213-2 |
  | portant la certification de TVA réduite | 6 ans (LPF L. 102 B) ; 10 ans si L. 123-22 s'applique à l'artisan (incertain) | CGI 279-0 bis 3, 278-0 bis A IV |
  | ouvrage (construction) | une preuve utile 10 ans après la réception — un intérêt, pas une obligation | C. civ. 1792-4-3 |
  | dépannage sans ouvrage | 5 ans, butoir 20 ans | C. civ. 2224, 2232 |
  | jamais accepté | 1 an (exemple CNIL) ; au moins 1 an pour les seuls services à la personne ; 3 ans seulement pour relancer, c'est-à-dire pour la prospection | CNIL 07/02/2022 ; arrêté du 17/03/2015 (lu « par un extrait seulement », `l.2890`) |

- **« Deux temps »** (`PLAN-DEVIS.md:2989-2993`) : pendant la vie du compte,
  un devis que la loi oblige à garder « ne se supprime pas : il part en
  archive » ; à la suppression du compte, Opus, sous-traitant, « propose de
  télécharger les PDF et la trace d'acceptation […], puis efface tout »
  (RGPD 28.3.g), et « la politique de confidentialité ne promettra jamais
  qu'Opus garde des devis dix ans ».
- **Le mécanisme** : « Aucun mécanisme de purge n'existe : `pg_cron` et
  `pg_net` sont disponibles mais non installés sur la vraie base […] un PDF
  du stockage ne s'efface pas par une ligne SQL — il faut l'API du stockage,
  comme le fait la fonction Edge `compte`. Le mécanisme est une décision du
  lot 4 » (`PLAN-DEVIS.md:2995`). Ce constat date du 17/10 : **non
  remesuré** depuis (je n'ai pas lu la vraie base).
- **Le résumé par lot** : lot 4 = « L. 221-19 et jours fériés ; archive des
  devis à conserver pendant la vie du compte ; suppression de compte ⇒
  téléchargement proposé, puis tout effacé ; purge des devis jamais acceptés
  et son mécanisme ; la question des factures reposée »
  (`PLAN-DEVIS.md:3031`) ; et 10.7 : « Lot 4 : le mécanisme de purge est une
  décision, pas un acquis » (`l.3233`).
- **Une condition de la purge, notée au lot P** : « la purge des devis jamais
  acceptés ne touche pas la base de postes : une phrase qui nomme un client
  survit à son devis » (`A-FAIRE.md:2505-2509`).

### 1.6 L'acceptation par courriel, la copie signée, l'archive (10.12)

Le propriétaire, le 17/10, mot pour mot (`PLAN-DEVIS.md:3420-3424`) :

> « On rencontre le client sur place, on fait un relevé de ce que veut le
> client. Plus tard on lui fait le devis, très souvent envoyé par e-mail.
> Très souvent le client qui accepte le retourne signé par e-mail. Des fois
> ça arrive de le faire en papier et le faire signer sur place, mais c'est
> très rare. »

Ce que le plan en tirait pour le lot 4 (`PLAN-DEVIS.md:3447-3463`, LU) :

- « Le lot 4 doit savoir écrire « accepté le …, par courriel » (ou « sur
  papier »), et **ranger la copie signée** que le client renvoie — c'est un
  document du client, donc un espace privé, comme `documents`. C'est cette
  copie, pas un tracé au doigt, qui sera la preuve habituelle »
  (`l.3447-3451`) ;
- « Ces devis acceptés par voie électronique se conservent dix ans quand ils
  dépassent 120 € et s'adressent à un particulier […] : c'est désormais le
  cas ordinaire, pas l'exception. L'archive du lot 4 et le téléchargement
  proposé à la suppression du compte ne sont plus des détails »
  (`l.3459-3463`).

### 1.7 Les règles venues de l'addendum (D1 à D12) qui visent le lot 4

Décidées le 19/10 : « les écrire avant le chiffrage » (`PLAN-DEVIS.md:3509`).
Le tableau est à `l.3546-3561`. Celles qui portent sur 2c-5 :

- **D5** (« écrite maintenant, tenue au 2 ») : « un rattachement posé
  **après** la remise ne vit **pas** dans la ligne `devis` (il vit sur
  l'autre objet ou dans une table de liaison) ; aucune règle d'accès ne
  découle d'un lien posé sur un devis » — parce que « le figeage remet toute
  case nouvelle à l'ancienne valeur, sans erreur » (`l.3554`). Aujourd'hui le
  figeage ne remet plus rien en silence : il REFUSE (OP003). La règle tient
  d'autant plus.
- **D6** : le particulier ne lit jamais la ligne `devis` ; plus tard « une
  fonction qui lui rend le seul statut » (`l.3555`).
- **D8** : « le PDF et la copie signée vont dans l'espace `devis`, jamais dans
  `documents` ; tout nouvel espace entre dans la liste du ménage de compte »
  (`l.3557`). Elle CORRIGE 10.12 (« comme `documents` ») : la copie signée va
  dans `devis`, parce que « l'administration lit tout `documents`, pour les
  Kbis ».
- **D9** : « aucune valeur d'un futur dossier n'entre dans le statut du
  devis ; un écran de particulier ne traduit jamais `remis` par « reçu »
  tant qu'Opus ne livre pas lui-même le document » ; « « retenu » est une
  décision du particulier ; `accepte` est un fait juridique tracé par le
  pro » (`l.3558`).
- **D10** : « « Refaire » recopie les liens d'origine sur la version 2 —
  sinon la version 2 perd sa demande ou son urgence d'origine » (`l.3559`).
- **D11** : sur un devis remis, une clé `on delete set null` peut passer à
  vide, et à rien d'autre (`l.3560`) — c'est ce que fait la branche
  « cascade » de `fige_le_devis` pour trois clés seulement :
  `client_id`, `quote_request_id`, `sos_request_id`
  (`schema.sql:19786-19793`, LU).
- **D12** : « ce dont dépend un devis remis ou une acceptation (copie signée,
  plan) est copié dans l'espace du pro au moment où ça compte » (`l.3561`).

### 1.8 Le tri des devis remis — la décision du 09/11

`PLAN-DEVIS.md:3949` (et `A-FAIRE.md:3184-3186`), LU :

| décision | réponse du propriétaire (le gras du plan) | ce qu'elle change |
|---|---|---|
| le tri des devis remis (09/11) | « « en attente », puis « à modifier », « accepté », « refusé », rangés dans des zones à part ; rien n'est perdu, l'artisan peut revenir dessus et changer » | « en **2c**, avec la remise. Un devis remis est figé : « à modifier » fait une NOUVELLE version, reliée à la première, jamais une retouche du devis que le client a reçu » |
| le moment de la signature (09/11) | « les devis restent « en attente », et l'artisan les classe lui-même » | aucune question « quand a-t-il été signé ? » ; le cas le plus protecteur vaut pour tous ; « la question revient à la remise (2c) si elle est encore utile » (`l.3948`) |

Le plan l'avait placé « en 2c, avec la remise ». Il n'a pas été fait en
2c-3b ni en 2c-4 (MESURÉ : la contrainte de statut ne connaît que
`brouillon` et `remis`, `schema.sql:14351-14353` ; `mes_devis_en_liste` ne
rend que `a_ranger`, `brouillon`, `valide`, `schema.sql:20381-20400`). C'est
le cœur de 2c-5.

### 1.9 Ce que le cahier des charges attend (`docs/CAHIER-DES-CHARGES.md`)

- §9 Devis : « Statuts : brouillon, envoyé, accepté, refusé, expiré » ;
  « Validation avant envoi selon permissions » ; « Transformation d'un devis
  accepté en chantier » (`l.200-208`).
- §3.3 : l'exemple « Quels devis dois-je relancer ? » (`l.79`), adressé à
  l'Agent.
- §8.1 Dashboard : « Devis en attente » (`l.177`) ; §8.2 : « Nombre de
  devis », « Taux de transformation » (`l.188-189`), « alimentés
  automatiquement par la base de données. L'artisan ne doit pas saisir
  manuellement les statistiques » (`l.197-198`).
- §20 : « Devis accepté → chantier créé → planning → … → facture » (`l.357`).
- §25 Étape 3 : « le devis est accepté. Opus crée le chantier, les tâches… »
  (`l.415-416`).
- La lecture du cahier rappelle que le Dashboard « montre visuellement » des
  données qui vivent ailleurs, et ne peut rien montrer avant que les modules
  existent (`LECTURE-CAHIER-DES-CHARGES.md:212-237`). Conséquence (DÉDUIT) :
  ce que 2c-5 range (accepté, refusé, en attente) est la future source de
  « Devis en attente » et du « taux de transformation » ; il faut qu'un
  état soit LISIBLE par la base, pas seulement par l'écran.
- La place du module devis dans l'ordre : « Le cœur du métier […].
  Numérotation, TVA, mentions obligatoires, **acceptation** » ; et les
  factures « NAISSENT d'un devis accepté » (`A-FAIRE.md:1738` et `l.1740`).

### 1.10 Ce que le lot 2 avait renvoyé au lot 4

- « Les DATES de rétractation et d'exigibilité de l'acompte. Elles
  dépendent d'une **signature**, qui est un fait postérieur à la remise et
  qu'Opus n'enregistre pas avant le lot 4. Le lot 2 imprime donc **la règle
  en toutes lettres** ; le lot 4 pose les dates » (`PLAN-DEVIS.md:2133-2136`).
  2c-2 imprime bien la règle (« Aucun paiement […] avant l'expiration d'un
  délai de sept jours à compter de la conclusion du contrat »,
  `CLAUDE.md`, section 2c-2). Les dates, elles, n'existent nulle part.
- Le calcul des 14 jours : « le jour de la signature ne compte pas ; une
  échéance qui tombe un samedi, un dimanche ou un jour férié passe au
  premier jour ouvrable » (L. 221-19) — « table des jours fériés dans
  `devis-delais.js` ; un essai avec J+14 tombant un dimanche », lot 4
  (`PLAN-DEVIS.md:2927`).
- « Pour corriger un devis déjà remis, on en émet un NOUVEAU : `remplace_id`
  + `version`, l'ancien restant lisible avec sa pastille « Remplacé par le
  n° … ». […] Honnêtement : c'est une bonne conception, pas une obligation
  légale » (`PLAN-DEVIS.md:1042-1051`).
- La question des factures : « la facture aux particuliers d'abord, ou tout
  ensemble […] se repose à la fin du lot 4, quand l'ordre des modules se
  décidera » (`PLAN-DEVIS.md:3292` ; `A-FAIRE.md:1848-1849`, échéance du
  01/09/2027).

### 1.11 La liste de régression (§7) — ce qui vise le lot 4

- « `check (… in (…))` : toute valeur nouvelle demande de refaire la
  contrainte […] les statuts se refont au lot 2 puis au lot 4 »
  (`PLAN-DEVIS.md:2460`).
- « Une contrainte `check` ne peut pas appeler une fonction non `IMMUTABLE` —
  non mesuré, à ÉPROUVER au lot 4 » (`l.2462`).
- « `React.memo` ne sert à rien si on lui passe des fonctions — lot 4 : la
  carte reçoit le RÉSULTAT (`estBrouillon`, `montantLisible`) » (`l.2509`).

---

## 2. Les décisions déjà prises qui contraignent 2c-5

Mot pour mot quand le document le donne ainsi. **Une réserve** : pour les
décisions du 09/11, le plan met en gras une phrase qui ressemble à une
reformulation (aucun guillemet d'origine, aucune faute de frappe comme dans
les citations directes du propriétaire) ; `CLAUDE.md:11556` les résume
autrement (« aucune question »). Je les cite telles que le plan les écrit ;
**le mot à mot d'origine n'est pas établi**.

| date | sur quoi | la réponse | source | ce qu'elle impose à 2c-5 |
|---|---|---|---|---|
| 17/10 | la conservation d'un devis jamais accepté | « Un an, puis effacé » | `PLAN-DEVIS.md:3416` | une purge, son mécanisme, et un paragraphe de la politique de confidentialité ; voir le problème au §3, C14 |
| 17/10 | comment ça se passe chez un artisan | « On rencontre le client sur place […] très souvent le client qui accepte le retourne signé par e-mail […] en papier […] c'est très rare. » | `PLAN-DEVIS.md:3420-3424` | l'acceptation par courriel est le cas ordinaire ; « accepté le …, par courriel » ; la copie signée (10.12, point 2) |
| 19/10 | les douze règles D1 à D12 | « les écrire avant le chiffrage » | `PLAN-DEVIS.md:3509` | D5, D8, D9, D10, D11, D12 (§1.7) |
| 08/11 | la méthode | « Accélérer » : « une seule relecture par étape » | `PLAN-DEVIS.md:3918` | une relecture adverse ; seuls perte de données, affichage faux, sécurité relancent un tour |
| 09/11 | le moment de la signature | « les devis restent « en attente », et l'artisan les classe lui-même » | `PLAN-DEVIS.md:3948` | aucune question sur le moment ; l'artisan classe |
| 09/11 | le tri des devis remis | « « en attente », puis « à modifier », « accepté », « refusé », rangés dans des zones à part ; rien n'est perdu, l'artisan peut revenir dessus et changer » | `PLAN-DEVIS.md:3949` | **le cœur de 2c-5** : quatre zones, un classement réversible, « à modifier » = une nouvelle version reliée |
| 09/11 | la signature par le client dans Opus, et l'artisan prévenu quand le client ouvre le devis | « après 2c, en lot à part » | `PLAN-DEVIS.md:3950` | hors de 2c-5 |
| 25/11 | 2c en essai ? | « Oui, que des essais » | `PLAN-DEVIS.md:4334` | `STATUT` reste `'essai'` ; « Document d’essai — sans valeur » ; aucun envoi à un vrai client |
| 25/11 | « mot de passe oublié », Google, Apple | « Après le PDF des devis » | `PLAN-DEVIS.md:4339` | un lot à part, après 2c |
| 25/11 | QR et page publique du pro | « On passe après l'agenda et le tableau de bord, on finit déjà tout ça proprement et que tout fonctionne parfaitement » | `PLAN-DEVIS.md:4341` | hors de 2c-5 |
| 26/11 | le numéro | « DEV-2026-0001 (Recommandé) » | `PLAN-DEVIS.md:4521` | une version 2 prend son propre numéro au compteur (la forme est figée par `devis_remis_check`, `schema.sql:14363`) : voir C11 |
| 07/12 | J-V1 (« un devis de fourniture et pose est-il une vente ou un service ? ») | « Pas encore » | `PLAN-DEVIS.md:5000-5004` ; `A-FAIRE.md:7191-7192` | aucun vrai devis avant la réponse d'un juriste ; les dates de rétractation en dépendent |
| 10/12 | Q1, le nom du bouton et l'état ensuite | « Valider et numéroter (Recommandé) » | `CLAUDE.md:17484` | « Mes devis » dit « Validé » ; le nom interne reste `remis` |
| 10/12 | Q2, supprimer un devis validé | « Oui, avec confirmation (Recommandé) » | `CLAUDE.md:17485` | un devis validé se supprime EN ENTIER, avec son document ; le numéro n'est jamais redonné. Contredit le lot 4 (C2) |
| 10/12 | Q3, les conditions d'utilisation | « Phrase maintenant, écran après (Recommandé) » | `CLAUDE.md:17486` | l'écran de ré-acceptation est « une petite étape à part, juste avant le premier vrai devis » |
| 10/12 | Q4, la présentation validée | « Ta présentation seulement (Recommandé) » | `CLAUDE.md:17487` | une version 2 se valide, elle aussi, dans la présentation enregistrée |
| 14/12 | le poids | « Relever l'alarme (Recommandé) » | `PLAN-DEVIS.md:5242` | alarme à 8 227 733 octets ; sous 15 000 octets de marge, on prévient AVANT |
| 15/12 | les 200 places de « Mes devis » | « Plus tard (Recommandé) » | `PLAN-DEVIS.md:5253` ; `A-FAIRE.md:8848-8857` | décision prise, rouverte si les zones de 2c-5 changent la liste |
| 15/12 | la pastille | « Validé en noir (Recommandé) » | `PLAN-DEVIS.md:5254-5255` | les pastilles nouvelles se règlent avec elle (§1.3, `surFond()`) |
| 15/12 | le nom du client sur la carte d'un devis validé | « Afficher le nom figé » | `PLAN-DEVIS.md:5255-5256` | la carte d'un devis rangé dans une zone lit le nom FIGÉ, pas celui du carnet |
| 15/12 | une page qui porte un crochet à compléter | « L'application refuse (Recommandé) » | `PLAN-DEVIS.md:5257` | une version 2 passe par la même validation |
| 22/12 | Q2 de 2c-4, garder une trace des envois ou de l'accord du client | « Rien n'est gardé (Recommandé) » | `PLAN-DEVIS.md:5352` ; `CLAUDE.md:19042` | **aucune date d'envoi** : 2c-5 « ne pourra s'appuyer sur aucune date d'envoi » (`PLAN-DEVIS.md:5489-5490`) |
| 22/12 | Q6, le formulaire de rétractation en fichier à part | « Plus tard (Recommandé) » | `PLAN-DEVIS.md:5358` | hors de 2c-5 sauf décision |
| 22/12 | les deux phrases des CGU (« … Opus ne l’envoie pas lui-même, ne sait pas s’il est arrivé, et n’en garde aucune trace. ») | « Oui, cette phrase (Recommandé) » (deux fois) | `PLAN-DEVIS.md:5359-5363` | un texte de 2c-5 ne doit jamais dire « envoyé », « reçu », « parvenu » |

Et deux règles de livraison écrites en 2c-3b, qui valent pour toute
retouche de la page (`CLAUDE.md:17420-17478`) : (1) une page qui change part
AVEC une migration qui ajoute le triplet à `rendus_acceptes()`, appliquée
avant le `git pull` (et, pour `VERSION_INSTANTANE`, une vraie migration
d'`instantane_du_devis`) ; (2) avant de monter une version de la page,
compter les devis « à ranger » de la vraie base et prévenir le propriétaire
si ce nombre n'est pas nul. **Elles mordent sur 2c-5 si la page d'une
version 2 dit « remplace le devis n° … »** (C11).

---

## 3. Ce qui a changé de sens depuis le lot 4

Le lot 4 a été écrit en octobre, avant le lot 1. Les étapes 2a à 2c-4 ont
construit autrement. Chaque point : ce que le lot 4 disait, ce qui est vrai
aujourd'hui, la source, la nature.

**C1 — Le statut sur la ligne `devis`, et la liste blanche du verrou.**
- Le lot 4 : refaire `('brouillon','remis','accepte','refuse','expire')` et
  élargir la liste blanche du figeage dans le même geste
  (`PLAN-DEVIS.md:2246-2250`) ; le §3.3 écrivait la forme
  `new := jsonb_populate_record(new, to_jsonb(old) - 'statut' - 'signe_le' - …)`
  (`PLAN-DEVIS.md:886-889`).
- Aujourd'hui : `fige_le_devis()` n'a pas de liste blanche. Sur un devis
  validé, il refuse TOUTE modification (« Ce devis est validé : il ne se
  modifie plus. Rien n’a été enregistré. », OP003), sauf une cascade qui ne
  fait que vider `client_id`, `quote_request_id` ou `sos_request_id`
  (`schema.sql:19757-19799`, LU). Et `statut = 'remis'` est lu à la lettre
  par : `devis_statut_check` (`schema.sql:14351-14353`), `devis_remis_check`
  (`l.14358-14363`, qui lie `remis` au numéro, à la date et au rang), la
  règle d'envoi de l'espace `devis` (`l.20240`), `ranger_le_document`
  (`l.20315`), `valider_devis` (`l.20102`). Côté application : 23 lignes qui
  écrivent `'remis'`, dans 7 fichiers (MESURÉ : `grep -rn "'remis'" src`) —
  `src/OpusApp.js`, `src/data/devis-demo.js`, `src/lib/validation-devis.js`,
  `src/lib/devis.js`, `src/lib/api.js`, `src/screens/FicheDevisValide.js`,
  `src/screens/SaisieDevisScreen.js`.
- Conséquence (DÉDUIT) : ajouter `accepte` à `devis.statut` obligerait à
  récrire le figeage, `devis_remis_check`, la règle du stockage,
  `ranger_le_document` et tous ces endroits — sinon un devis « accepté »
  dont le document n'est pas encore rangé ne pourrait plus le ranger, et le
  PDF ne pourrait plus être envoyé. D5 (§1.7) et D9 disent la même chose
  autrement : ce qui est posé après la remise ne vit pas dans la ligne
  `devis`, et le statut du devis ne porte pas les valeurs d'un futur
  dossier. **La voie qui respecte ce qui est construit** : le classement
  dans une table à part (par exemple une ligne par devis validé, avec son
  état et sa date, réversible), sans toucher `devis.statut` — une piste,
  pas une décision.

**C2 — « Supprimer un devis remis » doit être refusé.**
- Le lot 4 : un des trois refus à éprouver (`PLAN-DEVIS.md:2293-2295`) ; le
  §3.3 : « Ce devis est parti chez votre client : il ne peut plus être
  supprimé » (`l.880-881`).
- Aujourd'hui : décision Q2 du 10/12, « Oui, avec confirmation
  (Recommandé) » — un devis validé se supprime en entier, avec son
  document ; la règle de suppression de l'espace `devis` est une exception à
  D5 pour ce seul espace (`CLAUDE.md:17485`). Construit en 2c-3b-4a.
- Ce qui reste ouvert (DÉDUIT) : la décision visait un devis « validé ».
  Elle n'a pas été posée pour un devis « accepté » (l'état n'existe pas) ;
  or 10.3 proposait qu'un devis que la loi oblige à garder « ne se supprime
  pas : il part en archive » (`PLAN-DEVIS.md:2991`). Question au §4.

**C3 — `validite_jusqu_au`, la date de fin de validité.**
- Le lot 4 : « `validite_jusqu_au`, écrite et imprimée au lot 2, trouve ici
  son second lecteur : le statut `expire` » (`PLAN-DEVIS.md:2282-2283`).
- Aujourd'hui : la colonne n'existe pas. La validité est une durée,
  `validite_jours` (1 à 365, `schema.sql:13761`, `l.14398-14399`), « comptée
  à partir de la date du devis » (`l.13784`) ; la page imprime « Validité de
  l’offre : N jours à compter de la date du devis »
  (`src/lib/document-devis.js:795`) ; « la date imprimée est le jour de la
  validation, à l'heure de Paris, sans date de fin » (`CLAUDE.md:17491-17494`) ;
  l'aide le dit : « le jour où vous le validerez, pas celui où vous l’avez
  commencé ni celui où vous l’enverrez » (`src/lib/devis.js:2756-2757`).
- Conséquence (DÉDUIT) : la fin de validité se CALCULE (le jour de Paris de
  `remis_le` + `validite_jours`), sans colonne nouvelle ; un statut
  `expire` rangé en base deviendrait faux le lendemain sans un travail
  planifié, alors qu'un état calculé à la lecture ne l'est jamais. Et la
  fin de validité est comptée depuis la VALIDATION, pas depuis l'envoi :
  si l'artisan envoie trois semaines plus tard, l'offre a déjà couru trois
  semaines (une conséquence de l'aide, déjà écrite).

**C4 — L'acompte en pourcentage ou en euros, et sa nature.**
- Le lot 4 : `acompte_pourcent` ou `acompte_centimes`, jamais les deux,
  `acompte_nature` en liste fermée (`PLAN-DEVIS.md:2254-2256`).
- Aujourd'hui : fait au lot 2a (`acompte_centiemes`, `acompte_centimes`,
  `acompte_nature`, `schema.sql:15827`, `l.16390` ; CLAUDE.md, « Réduction,
  acompte, validité — lot 2a »). 10.3 l'avait déjà déplacé : « tout
  l'acompte passe au lot 2 » (`PLAN-DEVIS.md:2882`). **Rien à faire en
  2c-5.**

**C5 — `signe_le`, les deux délais (J+14, J+7), `lieu_conclusion`.**
- Le lot 4 : `signe_le` tapé par l'artisan, ses bornes, et `devis-delais.js`
  qui calcule J+14 et J+7 ; « les deux délais affichés dès qu'une signature
  est enregistrée » (`PLAN-DEVIS.md:2250`, `l.2256-2257`, `l.2281`) ; le
  lot 2 devait poser `lieu_conclusion` à deux valeurs (`l.2928`).
- Aujourd'hui : `lieu_conclusion` n'existe pas. Décision du 09/11 : aucune
  question sur le moment de la signature, « le cas le plus protecteur […]
  vaut pour tous les devis » (`PLAN-DEVIS.md:3948`). La page imprime les
  règles (sept jours, rétractation, formulaire) sans aucune date (2c-2).
  Et J-V1 (vente ou service ?) change le POINT DE DÉPART du délai de
  rétractation : la signature pour un service, la réception du bien pour une
  vente (`PLAN-DEVIS.md:3010` ; `A-FAIRE.md:7277-7282`).
- Conséquence (DÉDUIT) : calculer et afficher une date de fin de
  rétractation exige (a) une date de conclusion que l'artisan déclare, et
  (b) la réponse à J-V1 — sinon Opus afficherait une date peut-être fausse.
  Le plan le disait déjà pour la page : « ne pas imprimer UNE date de fin de
  rétractation sur un devis de fourniture et pose ; à défaut, retenir la
  plus tardive » (`l.3010`). À décider : 2c-5 enregistre-t-il une date
  d'acceptation, et en tire-t-il quelque chose ?

**C6 — `mention_accord`.**
- Le lot 4 : « ce que le client a ÉCRIT — les termes sont imposés »
  (`PLAN-DEVIS.md:2252-2254`).
- Aujourd'hui : corrigé dès le 17/10 — « aucun texte n'impose « bon pour
  accord » […] La seule mention manuscrite imposée est « Lu et approuvé » de
  l'annexe 2 ; tapée sur le téléphone de l'artisan, elle ne remplit pas
  l'art. 1174 al. 2 » ; « colonne gardée comme trace, pas comme
  obligation ; papier pour l'annexe » (`PLAN-DEVIS.md:2880`). Et depuis 2c-2
  (Q6 du 29/11), la PAGE imprime « Bon pour accord sur le devis n° …
  d’un montant de … » au-dessus de la signature du client (CLAUDE.md,
  section 2c-2). Conséquence (DÉDUIT) : une colonne qui recopierait ce que
  le client a écrit n'a plus de lecteur évident ; c'est la copie signée qui
  porte la mention.

**C7 — `acceptation_recue_le`, « posée par la base ».**
- Le lot 4 : deux dates distinctes, et « c'est la base qui la pose »
  (`PLAN-DEVIS.md:2251-2252`).
- Nuance (DÉDUIT) : la base peut dater le moment où l'artisan ENREGISTRE
  l'acceptation dans Opus — jamais le moment où elle lui est PARVENUE (un
  courriel lu le lundi, classé le jeudi). Si 2c-5 garde une date
  d'acceptation, il faut dire laquelle : celle que déclare l'artisan
  (comme `signe_le`, avec des bornes), celle que pose la base (le moment du
  classement), ou les deux. La règle du projet « un fait qui engage est daté
  par la base » vise la seconde ; le droit (art. 1121) vise la première.

**C8 — « Remis » au sens d'« envoyé », et « À relancer ».**
- Le lot 4 et le cahier des charges : une pastille « À relancer » ; un
  statut « envoyé » (`CAHIER-DES-CHARGES.md:206`).
- Aujourd'hui : « « Validé » veut dire « PDF produit et rangé », jamais
  « envoyé » (Q2) : 2c-5 ne pourra s'appuyer sur aucune date d'envoi »
  (`PLAN-DEVIS.md:5489-5490`). Dès le 17/10, 10.4 le disait : « `remis`
  signifie « PDF produit et archivé », jamais « envoyé au client » »
  (`PLAN-DEVIS.md:3050`). Et l'envoi peut se refaire autant de fois que
  l'artisan veut, sans trace (2c-4).
- Conséquence (DÉDUIT) : « à relancer » ne peut se calculer qu'à partir de
  la date de VALIDATION (`remis_le`) et de la fin de validité (C3), ou d'une
  date que l'artisan déclare. Le mot « envoyé » ne peut pas être un état
  d'Opus ; « en attente » (le mot du 09/11) est le mot honnête.

**C9 — L'accord du client pour le support durable.**
- Le plan (10.3, lot 2) : « accord du client horodaté […] Garder l'accusé
  de réception » (`PLAN-DEVIS.md:2926`).
- Aujourd'hui : Q2 du 22/12 a écarté l'option « Une case « client
  d'accord » […] la case ne prouve pas que votre client a dit oui »
  (`docs/travail-2c-4/7-questions.md:42-45`). Rien n'est gardé. 2c-5 ne
  doit pas réintroduire une trace de l'envoi ou de cet accord sans une
  nouvelle décision.

**C10 — Les pastilles « À relancer / En cours / Classés ».**
- Le lot 4 : trois pastilles (`PLAN-DEVIS.md:2258-2260`).
- Aujourd'hui : décision du 09/11, quatre zones « en attente », « à
  modifier », « accepté », « refusé », réversibles (`PLAN-DEVIS.md:3949`).
  Et « Mes devis » a déjà trois états lus de la base — « Document à
  ranger », brouillon, « Validé » —, triés par la base, 201 au plus
  (`schema.sql:20381-20400`). Les zones du 09/11 se posent DANS « Validé »
  (DÉDUIT) : un devis « à ranger » n'a pas encore de document, il n'est pas
  à classer.
- Ce que la décision ne dit pas : l'« expiré » du cahier des charges et du
  lot 4 (absent des quatre zones) ; le « remplacé » de la version 2 ; et
  qui range un devis dans « à modifier » (l'artisan, ou le geste « faire une
  version 2 »). Questions au §4.

**C11 — `remplace_id` et `version` : l'idée tient, le détail change.**
- Le lot 4 et le §3.3 : un nouveau devis, `remplace_id` + `version`, l'ancien
  lisible avec « Remplacé par le n° … » (`PLAN-DEVIS.md:1042-1045`,
  `l.2254`, `l.2281`). Confirmé par le 09/11 : « une NOUVELLE version,
  reliée à la première ».
- Ce qui change (DÉDUIT, à partir du code LU) :
  - **le lien vit sur la version 2**, posé quand elle est encore un
    brouillon : c'est compatible avec D5 (il ne touche pas la ligne figée de
    la version 1) ; « Remplacé par le n° … » sur la version 1 est une
    LECTURE à rebours, pas une écriture ;
  - **mais la suppression de la version 1 (Q2) passerait par une cascade
    `on delete set null` sur une version 2 peut-être déjà VALIDÉE** : la
    branche « cascade » de `fige_le_devis` ne connaît que trois clés
    (`schema.sql:19786-19793`). Sans y ajouter la nouvelle, la suppression
    de la version 1 serait refusée (OP003) dès qu'une version 2 validée
    pointe vers elle. D11 (§1.7) est la règle ; il faut l'étendre ;
  - **la version 2 prend un NOUVEAU numéro au compteur** : la forme du
    numéro est figée par `devis_remis_check`
    (`'DEV-' || annee || '-' || lpad(rang, …)`, `schema.sql:14363`) ; un
    suffixe « -2 » demanderait une migration. Pas de « version » dans le
    numéro, donc ;
  - **D10, recopier les liens d'origine**, croise trois refus déjà en
    base : OP017 (20 devis au plus par demande et par urgence,
    `schema.sql:14896`, `l.15028`) ; **OP020** (« Vous ne pouvez plus
    rattacher un nouveau devis à cette demande », quand un blocage sépare
    l'artisan et le client, `schema.sql:15452-15460`) ; et une fiche du
    carnet supprimée laisse `client_id` vide sur la version 1 (D11). La
    version 2 doit savoir naître sans l'un de ses liens, et le dire ;
  - **si la page de la version 2 dit « remplace le devis n° … »**, c'est un
    fait de plus dans l'instantané (`supabase/champs-instantane.json`,
    148 chemins) et une ligne de plus dans la composition : les deux règles
    de livraison s'appliquent (§2, fin), dont une vraie migration
    d'`instantane_du_devis`. Si la page n'en dit rien, rien ne bouge sur la
    page. À décider.

**C12 — « Le déclencheur qui refuse d'accepter un devis caduc ».**
- Le lot 4 : un refus de la base (`PLAN-DEVIS.md:2257-2258`, `l.505-507`).
- Aujourd'hui (DÉDUIT) : la décision du 09/11 dit que le classement est
  réversible et appartient à l'artisan (« l'artisan peut revenir dessus et
  changer »). Or une acceptation arrivée après la fin de validité n'est pas
  rien : en droit, l'offre caduque ne peut plus être acceptée, mais
  l'artisan peut accepter à son tour ce qui devient une nouvelle
  proposition du client — ce que je ne tranche pas (au juriste, §4.2). Un
  refus de la base empêcherait l'artisan de noter un fait réel. Il faut
  choisir : refuser, prévenir, ou proposer de faire une version 2.

**C13 — La copie signée, « comme `documents` ».**
- 10.12 : la ranger dans un espace privé « comme `documents` »
  (`PLAN-DEVIS.md:3449-3450`) ; D8 corrige : dans l'espace `devis`
  (`l.3557`).
- Aujourd'hui (LU) : la règle d'envoi de l'espace `devis` n'accepte QUE le
  nom exact `<entreprise>/<devis>.pdf`, d'un devis au statut `remis`
  (`schema.sql:20236-20242`), et l'espace n'accepte que des PDF
  (CLAUDE.md, 2c-3b-3). Une copie signée — souvent une photo ou un scan,
  parfois un PDF — ne peut pas y entrer sans une règle et un nom nouveaux,
  ni sans prévoir son ménage (la fonction `compte` vide déjà `devis`), ni
  sans une ligne dans l'export. Et elle viendrait du téléphone de
  l'artisan (pièce jointe d'un courriel), pas d'Opus. Une décision et une
  migration (DÉDUIT).

**C14 — La purge « Un an, puis effacé ».**
- Le plan : purge à un an des devis « jamais acceptés »
  (`PLAN-DEVIS.md:3416`).
- Ce qui la rend impossible telle quelle (DÉDUIT) :
  - « jamais accepté » ne se sait que si l'artisan classe. Un devis validé
    resté « en attente » (non classé) peut avoir été accepté par courriel ;
  - aucune date d'envoi (C8) : « un an » se compte depuis quoi ? La
    validation ? la fin de validité ? le refus ? le dernier geste ?
  - les brouillons jamais validés sont-ils des « devis jamais acceptés » ?
    Le texte du 17/10 ne le dit pas ;
  - un devis réellement accepté et effacé à tort : l'obligation de
    conserver pèse sur l'artisan (`PLAN-DEVIS.md:2993`), et Opus lui aurait
    retiré sa pièce — une PERTE DE DONNÉES au sens d'« Accélérer » ;
  - le mécanisme n'existe pas (C19), et un effacement planifié qui touche
    le stockage est le geste le plus dangereux du module.
  La purge appelle donc des questions au propriétaire et au juriste
  (§4.1, §4.2) avant toute ligne.

**C15 — L'archive des devis à conserver, pendant la vie du compte.**
- 10.3 : un devis que la loi oblige à garder « ne se supprime pas : il part
  en archive, séparée des données courantes comme le demande la CNIL »
  (`PLAN-DEVIS.md:2991`).
- Aujourd'hui : rien de tel n'existe ; Q2 du 10/12 permet de supprimer un
  devis validé. L'archive n'a plus de sens pour un devis « validé » ; elle
  peut en garder un pour un devis « accepté », si 2c-5 crée cet état. Et
  « à la suppression du compte, Opus propose de télécharger les PDF et la
  trace d'acceptation […], puis efface tout » (`l.2993`) : rien de tel
  n'existe non plus aujourd'hui (DÉDUIT de l'absence de ce geste dans les
  sections 2c-3b et 2c-4 de CLAUDE.md, LU). À décider : dans 2c-5, ou
  dans un lot à part.

**C16 — « Notification » et « relance » par Opus.**
- Le §6 du plan : « Toute NOTIFICATION de devis — 1 client sur 1 n'a pas de
  compte Opus, il n'y a personne à prévenir » (`PLAN-DEVIS.md:2432`).
  Toujours vrai (D1 : le client est une fiche du carnet).
- Conséquence (DÉDUIT) : « relancer » ne peut pas être un envoi par Opus.
  Ce peut être (a) une LISTE de ce qui est à relancer, pour l'artisan ;
  (b) le même volet « Envoyer à votre client » de 2c-4, rouvert — mais son
  message est fixe (« Voici le devis n° … ») et `VoletEnvoi.js` est figé
  ENTIER par 4b.19 (`CLAUDE.md`, section 2c-4 : « toute retouche de la
  colle de la fiche ou du volet se décide ») ; (c) un rappel sur le
  téléphone de l'artisan — une notification LOCALE, une idée, pas dans le
  plan. Le cahier des charges adresse « Quels devis dois-je relancer ? » à
  l'AGENT (`CAHIER-DES-CHARGES.md:79`), et le projet interdit d'ajouter
  une action IA à la main (CLAUDE.md, « Ne plus ajouter d'action IA « à la
  main » ») : hors de 2c-5 (§5).

**C17 — Les 200 places de « Mes devis ».**
- Décidé le 15/12 : « Plus tard (Recommandé) » (`A-FAIRE.md:8848-8857`).
  `mes_devis_en_liste` rend 201 lignes au plus, à ranger d'abord, puis les
  brouillons, puis les validés (`schema.sql:20398-20400`). Des zones
  nouvelles changent cette fonction (sa forme de retour,
  `(devis jsonb, etat text)`, peut garder sa signature en ajoutant des
  valeurs d'`etat` — DÉDUIT) ; la question des places se repose avec elles.

**C18 — Les essais et la démonstration.**
- Le lot 4 ne parlait ni de la démonstration ni des parités. Aujourd'hui,
  chaque geste vit en démonstration par des jumeaux (`src/data/devis-demo.js`),
  prouvés par une parité qui fait jouer les gestes par les VRAIES fonctions
  (`supabase/cas-validation.json`, 64 gestes ; `npm run essais-sql`,
  49 entrées). Un geste de classement ou une version 2 devra y entrer
  (DÉDUIT des règles écrites en 2c-3b-4a, CLAUDE.md).

**C19 — Le mécanisme de purge.**
- 10.3 (17/10) : `pg_cron` et `pg_net` « disponibles mais non installés »
  (`PLAN-DEVIS.md:2995`). **Non remesuré**. Installer une extension sur la
  vraie base est une migration ; un travail planifié qui efface des fichiers
  doit passer par l'API du stockage (une fonction Edge) avec la clé de
  service — le geste le plus large du projet. Rien n'est décidé.

**C20 — Ce qui reste juste, et qu'il ne faut pas perdre.**
Tiennent tels quels (LU, `PLAN-DEVIS.md`) : aucune acceptation tacite
(`l.2262-2263`) ; aucune acceptation partielle (`l.2263-2266`) ; on n'écrit
nulle part « signé électroniquement » (`l.2274-2276`) ; les dates en chaînes
« AAAA-MM-JJ », jamais `new Date()` ; un devis qui expire aujourd'hui n'est
pas encore expiré (`l.2287-2291`) ; un essai de suppression COMPTE les
lignes (`l.898-900`) ; une seule orthographe `accepte` / `refuse`
(`l.1518-1531`) ; `surFond()` pour la pastille (`l.1510-1516`) ;
« Refaire » laisse l'ancien lisible (`l.2296-2297`) ; aucun contrôle de
continuité des numéros (`l.2439`).

---

## 4. Les questions que le plan laisse ouvertes

### 4.1 Au propriétaire

Chacune dit ce qu'elle change. Aucune n'est posée ici ; le cahier les
choisira et les formulera.

1. **Les zones du 09/11 sont-elles complètes ?** « En attente », « à
   modifier », « accepté », « refusé » — faut-il aussi « expiré » (dans le
   cahier des charges, pas dans sa réponse) et « remplacé » (la version 1
   d'une version 2) ? Et un devis expiré est-il une zone, ou une mention
   sur un devis « en attente » ? Change : le nombre de zones, et si un état
   est calculé (expiré) ou choisi.
2. **Qu'est-ce qu'on note en classant « accepté » ?** Rien d'autre que
   l'état ; ou la date d'acceptation (laquelle : C7) ; ou le moyen
   (« par courriel », « sur papier », 10.12) ; ou la copie signée (C13).
   Change : des colonnes, une règle du stockage, l'export, et la phrase des
   textes légaux.
3. **La copie signée renvoyée par le client : la ranger dans Opus ?** Si
   oui, en PDF seulement, ou une photo aussi ? Change : une migration du
   stockage (C13) et le ménage du compte.
4. **« Un an, puis effacé » : depuis quand, et quels devis ?** Seulement les
   devis classés « refusé » (et « expiré ») ? Aussi les « en attente » jamais
   classés (au risque d'effacer un devis accepté par courriel : C14) ? Les
   brouillons ? Opus prévient-il avant d'effacer ? Change : la purge, sa
   règle, un paragraphe de la politique de confidentialité, donc la
   `VERSION`.
5. **Un devis « accepté » peut-il encore être supprimé ?** La décision Q2 du
   10/12 vaut pour un devis validé ; pour un devis accepté, 10.3 proposait
   l'archive (C15). Change : une règle de la base, et la confirmation de
   suppression.
6. **La version 2.** Que recopie-t-elle (les lignes, les conditions, le
   client, les liens d'origine — D10) ? Sa page dit-elle « remplace le devis
   n° … » (C11 : deux règles de livraison et une migration de
   l'instantané) ? La version 1 passe-t-elle d'elle-même dans une zone
   (« remplacé », « à modifier ») ? Et « à modifier » sans version 2
   encore faite : un état seul, ou un geste qui crée tout de suite le
   brouillon ?
7. **« Relancer » : qu'est-ce que l'artisan attend ?** Une liste « à
   relancer » calculée — depuis combien de jours après la validation ?
   avant la fin de validité ? —, ou seulement les zones ? Un rappel sur son
   téléphone ? Un renvoi par le volet de 2c-4 avec un autre message (le
   volet est figé par 4b.19) ? Change : un calcul, peut-être un écran.
8. **Un devis expiré, puis accepté par le client** : Opus refuse-t-il de le
   classer « accepté », prévient-il, ou propose-t-il une version 2 (C12) ?
9. **La facture aux particuliers d'abord, ou tout ensemble ?** Reportée « à
   la fin du lot 4 » (`A-FAIRE.md:1848-1849`) : elle se repose à la fin de
   2c-5.
10. **La ré-acceptation des conditions : dans 2c-5, ou juste après ?** Q3 du
    10/12 en fait une petite étape à part avant le premier vrai devis ; si
    2c-5 change les textes (purge, états, copie signée), la `VERSION` monte
    encore — les faire ensemble évite deux acceptations.
11. **Les 200 places** (décidé « Plus tard » le 15/12) : les zones les
    rouvrent-elles ?

### 4.2 Au juriste

Celles que le plan et `A-FAIRE.md` ont déjà écrites, et qui touchent
l'acceptation :

- **J-V1** — « un devis de fourniture et pose est-il une vente ou un
  service ? » (`A-FAIRE.md:5926-5928`, `l.7277-7290`). Réponse du
  propriétaire le 07/12 : « Pas encore ». Elle décide du point de départ
  de la rétractation, donc de toute date que 2c-5 voudrait afficher (C5).
  **Aucun vrai devis avant elle.**
- **J-V3** l'intégrité du contrat (l'arrêt du 20/12/2023 : la page à part,
  le fichier à part) ; **J-V4** le calcul des sept jours ; **J-V6, J-V7**
  « qui signe en premier ; « signé par les parties » par e-mail ; « Fait en
  ……… exemplaires originaux. » sur un PDF » ; **J-V13** la case vaut-elle
  « demande expresse » ? ; **J-V14** le formulaire sur un devis tout urgent
  (`A-FAIRE.md:5936-5953`).
- **J-E3, J-E11, J-E4** (2c-4 : l'attestation finie entre la validation et
  l'envoi ; un devis qui part sans une pièce qu'il dit « à joindre » ;
  « à joindre » qui ne pourra jamais devenir « jointe »,
  `A-FAIRE.md:10351-10365`) ; et le formulaire de rétractation en fichier à
  part (`l.10366-10372`).
- Du plan, « Incertain » (`PLAN-DEVIS.md:3008-3020`) : commencer les
  travaux pendant les sept jours ; « transformation importante » ; le
  moment de la signature (le considérant 21 : visite pour mesurer, puis
  acceptation plusieurs jours plus tard, `l.2928`, `l.3427-3437`).

Celles que cette lecture ajoute (DÉDUIT, non encore écrites dans
`A-FAIRE.md`) :

- **Une acceptation enregistrée par l'artisan** (un appui « accepté ») :
  que vaut-elle en preuve (C. civ. 1366 : identification ET intégrité ;
  Opus ne tient que la seconde, `PLAN-DEVIS.md:2268-2272`) ? Quelle date
  compte : celle que l'artisan déclare, ou celle de l'enregistrement
  (C7) ?
- **Une acceptation reçue après la fin de validité** (art. 1117, caducité) :
  l'artisan peut-il la noter comme une acceptation, ou est-ce une nouvelle
  offre du client à accepter à son tour (C12) ?
- **La purge à un an** : (a) peut-on effacer un devis validé jamais classé,
  sans savoir s'il a été accepté ? (b) au moins un an pour les services à la
  personne (arrêté du 17/03/2015, art. 6, connu « par un extrait seulement »,
  `PLAN-DEVIS.md:2890`) ; (c) l'effacement d'un devis qu'Opus, sous-traitant,
  ne peut pas savoir conservable : qui en porte la responsabilité (RGPD
  28.3.g) ?
- **La conservation de dix ans** (L. 213-1, D. 213-2) : l'« accès pour le
  client à tout moment » est-il dû par l'artisan, ou par Opus tant que le
  compte existe ? Et L. 123-22 pour un micro-entrepreneur
  (`PLAN-DEVIS.md:3020`).
- **Une version 2** : faut-il que la page dise qu'elle remplace la
  version 1 (le client pourrait sinon croire à deux offres valables en même
  temps) ? Le plan disait « une bonne conception, pas une obligation
  légale » (`PLAN-DEVIS.md:1047-1051`) ; la question d'une phrase sur la
  page reste ouverte.

### 4.3 Ce qui reste à mesurer avant d'écrire (technique)

- **Le piège `IMMUTABLE`** de `current_date` dans une contrainte `check`
  (`PLAN-DEVIS.md:1540-1546`, `l.2462`) : jamais mesuré. À mesurer sur
  PostgreSQL 16 avant toute borne de date ; la vraie base est en 17.
- **`pg_cron` et `pg_net`** sur la vraie base : constaté « non installés »
  le 17/10, à relever par la FORME (`list_extensions`), sans rien installer.
- **Le poids** : 26 091 octets de marge sous l'alarme (`PLAN-DEVIS.md:5474-5476`,
  GitHub sur `ac1e2f5`) ; le plan demande de le remesurer AVANT 2c-5
  (`l.5508-5510`). Sous 15 000 octets, on prévient le propriétaire avant.
- **Les pièces qui exigent `statut = 'remis'`** (l'annexe) : vérifier, en
  lisant puis par un essai, que tout état nouveau laisse `ranger_le_document`
  et la règle d'envoi de l'espace `devis` passer (C1).
- **La fonction `compte`** : si un espace ou un chemin nouveau naît (copie
  signée), il entre dans son ménage (D8) — et elle se redéploie AVANT le
  `git pull` (la règle de M2, CLAUDE.md).

---

## 5. Ce qui pourrait être hors de 2c-5

À confirmer par le cahier. Chaque point dit pourquoi.

| | pourquoi hors de 2c-5 | source |
|---|---|---|
| **La signature du client dans Opus** (et l'artisan prévenu quand le client ouvre le devis) | « après 2c, en lot à part » (09/11) ; elle relève du régime à distance (L. 221-13, L. 221-14, D. 221-5, L. 111-7, C. civ. 1127-1 et 1127-2) et d'un client souvent sans compte ; la signature au doigt est « passée au second plan » et la reconstruction s'est faite sans `react-native-svg` | `PLAN-DEVIS.md:3950`, `l.3453-3458`, `l.3064` |
| **La facture** (module 3), ses colonnes, la date d'une facture d'acompte « au plus tôt le 8e jour » | « Elles NAISSENT d'un devis accepté » ; le module facture a sa propre liste de données (`PLAN-DEVIS.md:2958-2967`) ; « ce qu'Opus pourra refuser, c'est de DATER une facture d'acompte avant J+7 — et c'est le module 3 » | `A-FAIRE.md:1740` ; `PLAN-DEVIS.md:2138-2142` |
| **La transformation d'un devis accepté en chantier** | le chantier de gestion (§12) n'existe pas ; la table `chantiers` actuelle est l'« histoire » d'un chantier dans le fil, « faite pour être absorbée » | `CAHIER-DES-CHARGES.md:208` ; CLAUDE.md, « Le chantier — coudre les publications ensemble » |
| **Le tableau de bord** (« devis en attente », « taux de transformation ») | module 4, après les factures ; 2c-5 doit seulement rendre ses états lisibles par la base | `A-FAIRE.md:1741` ; `LECTURE-CAHIER-DES-CHARGES.md:212-219` |
| **L'agent qui répond « Quels devis dois-je relancer ? »** | aucune action IA « à la main » ; chaque permission naît avec l'action qu'elle gouverne | `CAHIER-DES-CHARGES.md:79` ; CLAUDE.md, « Ne plus ajouter d'action IA » ; `PLAN-DEVIS.md:2431` |
| **Toute notification au client** | le client est une fiche du carnet, sans compte | `PLAN-DEVIS.md:2432` ; D1 |
| **Le formulaire de rétractation en fichier à part** | « Plus tard (Recommandé) », 22/12 | `PLAN-DEVIS.md:5358` ; `A-FAIRE.md:10366-10372` |
| **L'écran de ré-acceptation des conditions** | Q3 du 10/12 : « une petite étape à part, juste avant le premier vrai devis » — à joindre à 2c-5 seulement si le propriétaire le décide (§4.1, question 10) | `CLAUDE.md:17486` ; `A-FAIRE.md:9142-9147` |
| **« Mot de passe oublié », Google, Apple** | « Après le PDF des devis », lot à part | `PLAN-DEVIS.md:4339` |
| **Les QR et la page publique du pro** | après le tableau de bord et l'agenda | `PLAN-DEVIS.md:4341` |
| **La remise du compte de test** | elle demande des portes qui n'existent pas (changer l'adresse et le mot de passe, une nouvelle acceptation des CGU) | `PLAN-DEVIS.md:3091-3094` ; `l.3389` |
| **La bibliothèque de clauses** (et l'avenant) | « le lot des clauses (idée 2, après le lot 2) », pas le cycle de vie | `PLAN-DEVIS.md:3246-3250` |
| **Les services à la personne** | « Pas pour l'instant » (Q3 du 16/11) — mais leur « au moins un an » contraint toute purge | `A-FAIRE.md:4261-4263` ; `PLAN-DEVIS.md:2890` |
| **CONTRE-SEC-1 côté base, SEC-3, CTL-8** | des migrations reportées de 2c-3b ; elles peuvent voyager avec la migration de 2c-5, mais ne sont pas le cycle de vie | `A-FAIRE.md` (« Après l'étape 2c-3b-4b », (c)) |

**Ce qui est À TRANCHER, dedans ou dehors** (le plan les mettait dans le
lot 4, rien ne les a déplacés) :

- **la purge et son mécanisme** (C14, C19) — le plan les met au lot 4 ;
  vu le risque, une étape à part, après les zones, se défend (DÉDUIT) ;
- **le téléchargement proposé à la suppression du compte**, puis tout
  effacé (C15) ;
- **les dates de rétractation et de paiement** (C5) — elles dépendent de
  J-V1 ;
- **la copie signée** (C13).

---

## Annexe — Où le statut `remis` est lu aujourd'hui

Pour mesurer ce que coûterait un statut de plus sur la ligne `devis` (C1).
MESURÉ par recherche le 27/12, sur `5a7847f`.

Dans `supabase/schema.sql` (6 occurrences de `'remis'`, LU une à une) :

| où | ligne | ce qu'il fait |
|---|---|---|
| `devis_statut_check` | 14351-14353 | `statut in ('brouillon', 'remis')` |
| `devis_remis_check` | 14358-14363 | `remis` ⇔ date, rang, année de Paris, numéro de la forme exacte |
| `fige_le_devis()` | 19777 | le seul passage `brouillon` → `remis` permis : avec le bloc figé ET un compteur qui couvre le rang |
| `valider_devis()` | 20102 | `set statut = 'remis', annee = …, rang = …, numero = …` |
| règle d'envoi « envoi de mes devis » (espace `devis`) | 20240 | un fichier ne s'envoie que pour un devis `remis` |
| `ranger_le_document()` | 20315 | OP034 si le devis n'est pas `remis` |

Et, sans le mot `'remis'` mais au même effet : `fige_le_devis()` refuse
toute modification d'un devis qui n'est plus `brouillon`
(`schema.sql:19773-19799`) ; `fige_la_ligne_de_devis()` refuse toute
écriture d'une ligne dont le devis n'est plus `brouillon` (`l.19801-19816`) ;
`mes_devis_en_liste()` classe par `d.statut = 'brouillon'` puis par la
présence du document (`l.20390-20397`).

Dans `src/` : 23 lignes, dans `src/OpusApp.js`, `src/data/devis-demo.js`,
`src/lib/validation-devis.js`, `src/lib/devis.js`, `src/lib/api.js`,
`src/screens/FicheDevisValide.js` et `src/screens/SaisieDevisScreen.js`
(MESURÉ par `grep -rn "'remis'" src --include=*.js`, sans les lire une à
une : le nombre seul est mesuré).
