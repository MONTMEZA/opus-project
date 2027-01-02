# 2c-5c — critique du plan : la base, la migration, la compatibilité (02/01/2027)

Plan jugé : `PLAN-2C-5C.md` au commit `776e0e8`. Un PostgreSQL 16 privé, deux copies du
dépôt sous `/dev/shm` (celle d'aujourd'hui, et un prototype écrit d'après le §2.1, le §3 et
T12), effacés ensuite. La vraie base : lue par la forme seulement, à 15 h 14 et 15 h 15.
**MESURÉ**, **LU**, **DÉDUIT** : comme dans le plan.

## 0. En bref

**La règle est juste, et `valider_devis` reste sûre. Aucun constat grave.** Quatre moyens, à
régler dans le plan avant de construire, puis quatre mineurs :

1. **BASE-1** — le triplet `{4, 5, 6}` n'a rien à faire sur la vraie base : il laisse valider
   un devis qu'aucune application livrée ne saura refaire ;
2. **BASE-2** — « aucun devis validé » n'est plus vrai depuis 15 h 05 : il y en a UN, en photo
   3, et après E1 plus aucun contrôle ne lira une photo 3 ;
3. **BASE-3** — aucun retour arrière n'est prévu, alors que la migration ferme tous les
   aperçus ;
4. **BASE-4** — la page peut dire « fait suite au devis n° … » à un client qui n'a jamais eu
   ce devis.

## 1. Ce que j'ai essayé de casser, et qui tient

**La règle, sur 1 680 situations** (MESURÉ) — toutes les listes de 0 à 3 assurances prises
parmi 13 sortes (décennale jointe finie hier, en 2001, aujourd'hui, en 2999, sans date ;
non jointe ; RC ; autre), fois « Oui », « Non », rien ; par la vraie `apercu_du_devis` sous le
jeton de l'artisan :

| | écarts |
|---|---|
| la base contre le miroir | **0** |
| « la base ne demande rien » ⇔ « la page n'a pas de crochet » | **0** |
| la page cite une attestation ⇔ elle doit la citer | **0** |
| ce qui change dans la base | 242 : 121 `devis_attestation` et 121 `devis_decennale` s'éteignent, rien d'autre |
| *contre-épreuve* : l'ANCIEN miroir contre la base neuve | 242, comme attendu |

La matrice se joue en moins d'une minute : le plan peut la prendre à la place de ses 42 cases
(vérifications neuves 1 et 2). Aujourd'hui, **704 de ces situations passent dans la base et
sont bloquées par la page seule** : c'est le défaut du 02/01, compté.

**`valider_devis`** (MESURÉ) : finie et fichier présent, sans réponse → validé ; rien de joint →
OP030 ; fichier absent → OP032, à « Oui » comme à « Non » ; rien ne change dans son corps.

**L'ordre de livraison** (MESURÉ, 1 680 fois chacun) : l'application d'avant sur la base neuve
→ `version_base`, toujours ; l'application neuve sur la base d'avant → `base_en_retard`,
toujours. Aucune page fausse ne peut se valider entre les deux. Un aperçu resté OUVERT
pendant la migration, puis « Valider » : refusé (OP029, voir BASE-1).

**Un devis validé avant** (MESURÉ) : sa photo 3 s'envoie avec l'application neuve (le devis
et sa décennale). Sur les 248 situations qui pouvaient se valider avant, **les pièces citées
sont les mêmes avec l'ancien et le nouveau code** : changer la règle ne change aucun envoi
d'un ancien devis. Il ne se refabrique plus (`versions`), comme le plan le dit ; et si son PDF
est encore sur le téléphone, « Ranger le document » le renvoie tel quel (LU,
`estLeVoisinDuBloc`).

**La parité voit la règle** (calculé sur les 237 cas et les 7 neufs) : S1, S2, S5, S7 et S12
sont vus dès les cas d'aujourd'hui ; « rien de répondu bloque encore » ne l'est QUE par le
cas neuf 238. **S3 et S4 (les bornes du jour) ne sont vus par AUCUN cas** : les dates y sont
fixes, et c'est voulu. Ils ne tiennent qu'à l'essai 21 b (BASE-7).

**La migration** (MESURÉ sur les corps du prototype) : `motifs_refus_remise` 22 787
caractères, `instantane_du_devis` 11 085 ; 0 barre oblique inverse, aucune ligne qui commence
par un mot refusé. La vraie base porte toujours les corps que le plan annonce.

## 2. Les constats

### BASE-1 — moyen — `{4, 5, 6}` ne doit pas partir sur la vraie base

**Le problème.** T7 garde `{4, 5, 6}` à côté de `{4, 6, 6}` pour éviter de retoucher les
essais. Or l'en-tête de 55.2 dit pourquoi `{3, 5, 5}` avait été refusé : « laisserait
valider — par un appel direct — un devis dont aucune version d'Opus ne saurait refaire la
page ». C'est exactement ce que fait `{4, 5, 6}`.

**MESURÉ.** Sur la base du plan, attestation finie, « Oui » : `valider_devis(…, 5, 6)` rend
un numéro, et fige (photo 4, composition 5). `composerLeDevisValide` de l'application neuve
le refuse pour toujours : « Cette version d'Opus ne sait pas refaire ce document… ». Et la
composition 5 ne sait ni dire la date finie, ni « fait suite ».

Deux effets de plus :

- **le mauvais message** : un aperçu ouvert avant la migration, validé après, reçoit OP029
  (« Ce devis a changé depuis votre aperçu » : faux). Sans ce triplet, il reçoit OP028
  (« mettez Opus à jour » : vrai). MESURÉ tous les deux ;
- **rien n'obligera à le retirer** : « K.5 durci » l'accepte, puisqu'il porte bien la photo 4.

**Le coût qu'on évite est petit** (MESURÉ) : `{4, 6, 6}` seul, et « 5, 6 » remplacé par
« 6, 6 » dans les essais 55 à 58, `jouer-essais-sql` et `generer-cas-validation` : 81 lignes.
Les essais 56 et 57 restent verts ; 55 et 58 ne rougissent que là où le plan l'attend (la
version, le titre, la liste fermée), plus une liste de nombres que mon remplacement aveugle
avait touchée.

**À faire.** En E0, sous l'ancienne règle, les essais et les générateurs LISENT la paire
dans `rendus_acceptes()` au lieu de l'écrire (sauf les cas qui éprouvent un refus) : aucune
sortie ne change, et la prochaine montée ne coûtera rien. E1 : `[{4, 5, 6}]`. E2 :
`[{4, 6, 6}]`, en REMPLACEMENT. K.5 exige que la liste soit exactement le triplet de
l'application ; un triplet de plus y est nommé avec sa raison.

### BASE-2 — moyen — il y a UN devis validé, en photo 3, et plus rien ne l'éprouvera

**MESURÉ sur la vraie base, à 15 h 15** : 1 devis validé, `DEV-2027-0001`, photo 3,
composition 5, gabarit 6, document rangé, « Non » à la décennale ; 0 à ranger ; compteur 2027
à 1. Le plan (§4) s'appuie sur le relevé de 14 h 33, qui n'en voyait aucun, et la lecture 1 en
tire « 0 devis validé » pour retirer `{3, 5, 6}`. La conclusion tient (un devis validé ne relit
pas la liste), pas la raison. Et l'essai en cours peut en ajouter, dont une nouvelle version.

**Le trou.** E1 régénère `cas-instantane.json` en photo 4, et c'est de là que la section
« envoi » de `verifier-devis` tire ses blocs (LU, l. 23606 et 23797). Après E1, **aucun
contrôle ne lira plus une photo 3**, alors que la vraie base en porte une. Une garde de
version ajoutée un jour dans `piecesADonner` empêcherait l'envoi de ce devis, au vert.

**À faire.** Garder un bloc en photo 3 FIGÉ (le cas 1 d'aujourd'hui, recopié dans
`scripts/donnees/`, jamais régénéré) et exiger : il s'envoie, avec les mêmes pièces ; sa carte
et sa fiche se lisent ; il ne se refabrique pas, avec `PHRASE_DES_VERSIONS`. Et récrire la
phrase du §4 : le compte se refait au geste 3, il n'est plus « 0 validé ».

### BASE-3 — moyen — aucun retour arrière, alors que la migration ferme tous les aperçus

**Le problème.** §4 : « les deux se font à la suite ». §8 : entre la migration (geste 4) et le
`git pull` (geste 7), il y a l'essai, le ménage et les journaux. Si l'essai trouve un défaut,
ou si la machine redémarre, le propriétaire reste **sans aucun aperçu, donc sans rien
valider**, le temps de corriger. Le plan ne dit pas quoi faire.

**MESURÉ.** Le retour est facile : les trois fonctions d'avant, remises telles quelles
(34 545 octets, aucune donnée, aucune table). Joué après une validation en photo 4 : les trois
md5 redeviennent `dfb2f516…`, `fdd98dd8…`, `430688bc…`, les droits sont les mêmes, et un devis
se valide de nouveau en (5, 6), avec le numéro suivant.

**À faire.** Construire la « migration de retour » EN MÊME TEMPS que l'autre, par le même
script, gardée par son md5, simulée, avec son relevé. Une règle écrite avant : un défaut qui
ne se corrige pas dans l'heure → retour. Elle ne vaut qu'AVANT le `git pull`, tant que seuls
les comptes jetables ont une photo 4 (après, l'application d'avant enverrait une attestation
finie sans la citer : DÉDUIT).

### BASE-4 — moyen — « fait suite au devis n° … » peut s'imprimer pour un AUTRE client

**MESURÉ.** Un devis validé pour le client 1 ; « Faire une nouvelle version » ; dans le
brouillon, on choisit le client 2. La base rend 0 point, la photo porte
`remplace_numero = DEV-2027-0001` et le nom du client 2, et le devis se valide. Sa page lui
dira « Ce devis fait suite au devis n° DEV-2027-0001 du … » : un devis qu'il n'a jamais reçu,
fait pour quelqu'un d'autre. Ni le cahier, ni le plan, ni les lectures n'en parlent ; tant que
la page ne disait rien, c'était sans effet.

**La contradiction.** Ce n'est pas l'usage du bouton ; et deux fiches peuvent être le même
foyer, où la phrase est juste. La base ne peut donc pas trancher, et ne doit pas refuser.

**À faire.** Au moins le dire : un avis, comme les autres, quand l'ancien existe et que son
client n'est pas celui du brouillon (« La page dira qu'il fait suite au devis n° …, fait pour
un autre client. Pour un autre client, faites plutôt un nouveau devis. »). À lui montrer avec
la question 4 du §10.

### BASE-5 — mineur — une date qu'Opus ne sait pas lire devient « finie »

Le plan écrit `return jointes.length ? 'echue' : 'absente'` : tout ce qui n'est ni valable ni
vide est « fini ». **MESURÉ**, pour une décennale jointe seule, sans réponse :

| la date en base | la base | le téléphone | la page |
|---|---|---|---|
| `infinity` | passe (valable) | `echue` | « à joindre », **sans aucune date**, et l'alerte n'a pas de date à dire |
| `-infinity`, ou l'an 10000 | passe | `echue` | **plus aucun aperçu** (« la place « fin » n'a pas de valeur ») |

Aujourd'hui, ces dates sont « absentes » et la page bloque. Seul un client modifié les écrit
(le calendrier ne le peut pas), d'où « mineur ». **À faire** : le miroir exact de
`v_att_echue` — `'echue'` seulement si une date LISIBLE est avant le jour, sinon `'absente'`.

### BASE-6 — mineur — une étape de l'essai réel ne peut pas se jouer

§8 : « le fichier de l'attestation finie retiré du stockage (par l'éditeur) ». **MESURÉ** : la
vraie base porte `protect_objects_delete`, qui refuse toute suppression directe (42501), et
aucune règle ne laisse un artisan retirer un fichier de `documents`. **À faire** : A écrit,
par l'application, un chemin INVENTÉ dans son propre dossier. MESURÉ en local : OP032, la bonne
phrase, à « Oui » comme à « Non ».

### BASE-7 — mineur — les bornes du jour n'ont qu'une garde, et S8 n'est pas un défaut

- S3 (`>` au lieu de `>=`) et S4 (`current_date`) ne sont vus par aucun des 244 cas de la
  parité : tout repose sur l'essai 21 b récrit. Sa première moitié doit donc porter une
  attestation qui finit **aujourd'hui** (pas « en cours ») à côté d'une sans date : c'est elle
  qui refuse `>`. Le plan écrit « en cours + sans date ».
- S8 (`not v_att_echue`) est une mutation équivalente : `v_att_echue` est toujours vrai ou
  faux (`coalesce`, et sa valeur de départ). Seule la forme figée la refuse ; marquée « B »,
  elle resterait verte à `essais-sql`, et passerait pour un trou.

### BASE-8 — mineur — ce qui dira encore l'ancienne règle

LU, et pas nommé par le plan : « version 3 » en tête de 49.10 (l. 16811) et de 55.4
(l. 19661, « 14 clés, version 3 ») ; `ChantierDevis.js` l. 19 (« sans attestation valable…
empêchera de remettre le devis ») ; et **la première règle de livraison de CLAUDE.md**, qui dit de garder l'ancien
triplet : la suivre à la lettre ferait refuser toute validation (OP033). À corriger avec la
documentation de l'étape : « quand la PHOTO monte, l'ancien triplet SORT ».

## 3. Ce que je n'ai pas vérifié

PostgreSQL 17 pour les verrous ; la migration elle-même (ni construite, ni simulée sur une
imitation) ; l'écran ; la parité avec les sept cas neufs joués par le vrai générateur (je les
ai calculés à part) ; les essais 49-remise et 49-instantane récrits.
