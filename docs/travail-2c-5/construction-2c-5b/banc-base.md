# 2c-5b — LE BANC DE SABOTAGES, moitié BASE, ESSAIS, PUR et PARITÉ

Dans la nuit du 29 au 30/12/2026, à `19076da` (la plage `17792f7..19076da`), dans des
`git clone` sous `/dev/shm`, effacés ensuite. Rien n'est modifié dans le dépôt, sauf ce
fichier. Aucune lecture ni écriture sur la vraie base : le SQL a tourné sur les grappes
privées de `npm run essais-sql` et sur une grappe PostgreSQL 16 privée (socket, aucun port).

## Le verdict

**Aucun grave, aucun moyen, sept mineurs.** Ce ne sont que des trous de contrôle : le code livré
est juste sur tout ce que ce banc a posé.

| | défauts posés | refusés | verts |
|---|---|---|---|
| la base (`schema.sql`) : les 35 de la préparation 3 §6.1, et 33 que le diff suggère | 68 | **68** | 0 |
| les règles pures, `api.js`, `erreurs.js`, le jumeau, le générateur, l'outil des essais | 57 | 50 | 7 |
| un troisième lot, tiré des deux premiers | 22 | **22** | 0 |
| la suite de gestes de la parité (la couverture) | 5 | 3 | **2** |
| **en tout** | **152** | **143** | **9** |

- Les seize défauts de la base que la parité laissait verts au 29/12 sont tous refusés.
- Des **neuf verts**, **deux sont de vrais trous** (G06, G10 : la parité peut perdre un cas sans
  rien dire) ; les sept autres n'ont pas d'effet (plus bas, « Les verts sans effet »).
- **Cinq défauts refusés ne le sont que par une FORME figée** (N11, N12, N15, N16, N17) : la
  forme changée par décision, plus rien ne les verrait. Un seul groupe compte (N15 à N17).
- **Cinq fermetures sont écrites et éprouvées** (F1 à F5) : le dépôt sain reste vert
  avec elles toutes ensemble, chacune rougit sur son défaut. Le correctif est en annexe.

## Comment

Chaque défaut est posé SEUL dans un clone remis à zéro ; le texte remplacé doit y être exactement
une fois, sinon rien n'est joué. Un défaut de la base est joué contre les essais 58, 57, 49 et
49-conditions, les deux procédures à deux sessions, les trois parités, et onze contrôles
(`verifier-devis`, `-legal`, `-lectures`, `-etats`, `-demo`, `-portes`, `-emetteur`, `-moderation`,
`-juge-sql`, `-postes`, `-imports`) ; un défaut de l'application, contre les contrôles qui lisent
son fichier. **Chaque vert est ensuite rejoué contre tout `npm run verifier`** (les 60), et G03
contre les 54 essais en plus. On note QUELLE vérification refuse, pas le code de sortie.

Le banc sain, avant de commencer : `verifier-devis` 943 vérifications, les autres à 0, les essais
justes. Quatre sabotages dont le texte se trouvait deux fois ont été reposés ; M13, équivalent dans
sa première forme, et J22, mal posé, ont été refaits (J22b).

## Les constats

| id | gravité | en une phrase |
|---|---|---|
| B-1 | mineur | le jour d'une version VALIDÉE (« DEV-…, validée le … ») n'est éprouvé à minuit de Paris par aucun essai |
| B-2 | mineur | la parité peut perdre « B refait le devis de A » sans que `verifier-devis` le voie |
| B-3 | mineur | la parité peut perdre l'ancien aux cinq lignes de même `ordre` sans que RIEN ne le voie |
| B-4 | mineur, antérieur (2c-E) | quand la parité refuse, l'écran dit « Node.js v22.23.5 » au lieu de la raison |
| B-5 | mineur | le filtre par entreprise du déclencheur, à la création, n'est éprouvé par aucun comportement |
| B-6 | mineur | `5b.f`, `5b.g` et `5b.f bis` sont la SEULE garde de vingt-neuf défauts dans `npm run verifier` |
| B-7 | mineur, antérieur | trois vérifications de vraies millisecondes rougissent sous la charge (18 passages sur 153) |

### B-1 — Le jour d'une version validée, à minuit

**MESURÉ.** `rangement_du_devis` et `mes_devis_en_liste` rendent
`version_plus_recente.jour`, que la fiche écrit (« DEV-…, validée le … », `numeroDeLaVersion`) ; la
liste le rend aussi, mais aucun écran ne l'y lit. Le fuseau retiré dans la fiche
(N15), dans la liste (N16) ou dans les deux (N17) : l'essai 58, la parité et les 54 essais restent
verts ; seules `2c-5a.t` et la forme de la liste refusent. Ces deux formes neutralisées avec N17
posé (N1) : **les 60 contrôles et les 54 essais sont verts**.
**Contredit.** Le jour de l'ANCIEN, lui, est éprouvé aux deux minuits (cas 2 a et 2 b de l'essai 58,
B7 refusé) : le trou n'est que pour la version. Et le code est juste aujourd'hui.
**La fermeture (F1)** : un cas « 9 c bis », deux versions validées le 31/12/2024 à 23 h 30 UTC et le
13/07/2025 à 22 h 30 UTC. Sain : juste ; N15 rend faux `sur_la_fiche`, N16 `dans_la_liste`, N17 les
deux.

### B-2 — « OP027 (un autre, un devis inventé) » compte deux refus, sans regarder lesquels

**MESURÉ (G06).** Le geste où B refait le devis de A remplacé par un second devis inventé, les
gardes du générateur tues et le fichier régénéré par la vraie fonction : les 60 contrôles et la
parité sont verts. `b ter`
(`scripts/verifier-devis.mjs` l.18757) ne vérifie que `length === 2`.
**Contredit.** Il faut avoir D'ABORD fait taire la garde du générateur (l.1294), qui, elle, cherche
B ; et l'essai 58 (B6) tient la règle elle-même. C'est la seconde barrière qui dit plus qu'elle ne
fait.
**La fermeture (F2)** : comparer la paire (acteur, devis). Sain : vert ; G06 : refusé.

### B-3 — Le départage à `ordre` égal

**MESURÉ (G10).** L'ancien rempli de la suite porte cinq lignes au même `ordre`, exprès : c'est lui
qui fait jouer le tri `ordre, id` au jumeau. Ses lignes remises à 1000, 2000, 3000…, **le générateur
accepte** (sans rien neutraliser), écrit ses 208 gestes, et les 60 contrôles comme la parité sont
verts. Aucune garde ne tient ce fait, ni d'un côté ni de l'autre.
**Contredit.** Pour la base, l'essai 58 (cas 1 j et 1 k) tient le départage : B3 y est refusé. Ce qu'on
perdrait, c'est la preuve que le JUMEAU range comme la base.
**La fermeture (F3)** : la même condition dans le générateur et dans « b ter ». Sain : vert ; G10 :
le générateur refuse et le nomme ; sans lui, `b ter` refuse.

### B-4 — La raison d'une parité refusée ne se lit pas

**MESURÉ.** Quand un défaut de la base fait perdre une branche, le générateur lève
« branches non atteintes : … », et l'outil des essais imprime les deux dernières lignes de la pile :
« le générateur n'a pas pu se lancer (code 1) : «  / Node.js v22.23.5 » »
(`scripts/jouer-essais-sql.mjs` l.1656). La raison n'est que dans le fichier des sorties. C'est ce
que lira celui qui ouvrira le journal de GitHub. Trente-neuf défauts de ce banc sont passés par là.
**La fermeture (F4)** : prendre la ligne « Error: … » ; la forme figée de `verifier-juge-sql`
(l.449) change avec elle.

### B-5 — Le filtre par entreprise, à la création

**MESURÉ (N11, N12n).** `a.pro_id = new.pro_id` retiré de la lecture de l'ancien dans
`tient_la_version_du_devis` : seule la forme `5b.c` refuse ; elle neutralisée, tout est vert.
**Contredit.** Pour un artisan, la RLS cache déjà le devis d'un autre : le filtre ne compte que pour
l'éditeur SQL ou le rôle de service, qui relieraient sinon le brouillon de B au devis de A (et le
numéro de A s'afficherait chez B).
**La fermeture (F5)** : un cas « 4 g bis », l'insertion par le propriétaire des tables. Sain : OP036
`non_valide` ; N11 : faux. N12 (le même filtre dans la seconde garde) reste vert, et c'est un
défaut ÉQUIVALENT : la clé composée `(devis_id, pro_id)` de `devis_suites` interdit une réponse
d'une autre entreprise.

### B-6 — Trois vérifications sans seconde garde

**MESURÉ.** `5b.f` neutralisée et cinq de ses défauts posés ensemble (NF) : les 60 contrôles sont
VERTS. `5b.g` neutralisée avec onze défauts (NG), `5b.f bis` avec trois (NB) : seul le plafond du
linter rougit, parce que mes défauts laissent une variable inutile — donc rien ne les verrait
vraiment. La liste des défauts qu'une seule vérification tient est dans les tableaux.
**Contredit.** C'est connu et voulu (la préparation 3 le dit) ; `mesure-devis`, hors de
`npm run verifier`, en voit une partie, et le banc de l'écran l'a mesuré de son côté. Aucun de ces
défauts ne perd de données : ils touchent des phrases et des boutons, sauf J12 (une promesse
rejetée) et J13 (la vraie base branchée sur la démonstration), que `5b.f bis` tient seule.
**La correction** : rien à construire ; les nommer dans `docs/A-FAIRE.md` avec les autres
« gardes uniques », pour qu'on ne les retire pas par mégarde.

### B-7 — Un rouge qui ne vient pas du défaut

**MESURÉ.** Sur 153 passages de `verifier-devis` pendant ce banc (quatre processeurs, une charge de
4 à 12), 18 ont rougi en plus sur une vérification qui attend de vraies millisecondes :
« « Relire » touché pendant qu'une ligne s'écrit » (15 ; l.2957, un délai de file de 40 ms),
« j bis. » (2), « une relecture des totaux JETÉE » (1). Lus au code de sortie, J22 et J25 auraient
été comptés refusés.
**Contredit.** Douze passages du dépôt sain lancés ensemble n'en font rougir aucun, et GitHub ne l'a
pas montré : il faut que d'autres travaux (PostgreSQL, des clones) se partagent la machine. Le
risque pour GitHub est donc faible, pas nul.
**La correction** : multiplier par cinq les délais de ces trois cas, ou les rejouer une fois avant
de rougir (un vrai défaut rougit à chaque fois). Pas éprouvé ici.

## Les tableaux

« écritures » : *les tables du devis ne s'écrivent que…* ; « definer », « droits (49.7) »,
« règles du lot 2a »… : les vérifications plus anciennes du même fichier. « proc. » : une procédure
à deux sessions. Les rouges de B-7 sont retirés.

### 1. La base : 68 défauts, 68 refusés

S… et B… : la préparation 3 §6.1. N… : ceux que le diff suggère.

| id | le défaut | ce qui refuse |
|---|---|---|
| S31a | copie « Oui » au bâtiment neuf | essai 58, parité; devis écritures · 5b.c · 5b.e |
| S31b | copie la marque « réparation urgente » | essai 58, parité; devis écritures · 5b.c · 5b.e |
| S31c | copie « À la signature » | essai 58, parité; devis écritures · 5b.c · 5b.e |
| B1 | efface aussi « Dès le 8e jour » choisi | essai 58, parité; devis écritures · 5b.c · 5b.e |
| B2 | efface aussi « Non » au bâtiment neuf | essai 58, parité; devis écritures · 5b.c · 5b.e |
| S32a | oublie dechets_lieux | essai 58, parité; devis écritures · 5b.c · 5b.e |
| S32b | oublie la réduction en euros | essai 58, parité; devis écritures · 5b.c · 5b.e |
| S32c | oublie la durée de validité | essai 58, parité; devis écritures · 5b.c · 5b.e |
| S32d | oublie le témoin de « à quel titre » | essai 58, parité; devis écritures · 5b.c · 5b.e |
| S32e | oublie le lien vers la demande | essai 58, proc. deux-fois, parité; devis écritures · 5b.c · 5b.e |
| S32f | oublie « Offert » | essai 58, parité; devis écritures · 5b.c · 5b.e |
| S32g | oublie « fourniture non comprise » | essai 58, parité; devis écritures · 5b.c · 5b.e |
| S32h | échange deux colonnes de même type (adresse et ville) | essai 58, parité; devis écritures · 5b.c · 5b.e |
| S33 | refait un devis noté accepté | essai 58, parité; devis 5b.c |
| S34 | laisse passer OP020 tel quel | essai 58, parité; devis 5b.c |
| S36 | prend le numéro de l’appelant | essai 58; devis 79 colonnes · 5b.c |
| S37 | l’index de remplace_id non unique | essai 58, proc. deux-fois; devis 5b.d |
| S38a | ne cherche plus la version existante d’abord | essai 58, parité; devis 5b.c |
| S38b | …et l’index non unique | essai 58, proc. deux-fois, parité; devis 5b.c · 5b.d |
| S44 | l’horloge de la copie en avance d’une heure | essai 58; devis 5b.c |
| S46 | la seconde garde retirée | essai 58, parité; devis 5b.c |
| S47 | la seconde garde aux seuls appels imbriqués | essai 58, parité; devis 5b.c |
| S48 | l’ordre des lignes non renuméroté | essai 58, parité; devis écritures · 5b.c · 5b.e |
| B3 | l’ordre sans le départage par id | essai 58, parité; devis écritures · 5b.c |
| B4 | « ancien » absent d’une version qui existe | essai 58, parité; devis 2c-5a.t |
| B5 | refait un brouillon | essai 58, parité; devis 5b.c |
| B6 | une autre phrase pour le devis d’un autre | essai 58, proc. contre-suppression, parité; devis OP027 compté · 5b.c |
| B7 | le jour de l’ancien pris en UTC | essai 58; devis 5b.c |
| B8 | le lien se change en modification | essai 58; devis 5b.c |
| B9 | la fiche de l’entreprise pas verrouillée | proc. contre-suppression; devis 5b.c; lectures liste des invoker |
| B10 | l’ancien pas verrouillé | essai 58, proc. contre-suppression; devis 5b.c |
| B11 | security definer | essai 49, essai 58; devis definer · 5b.c; legal definer · C16; lectures liste des definer · liste des invoker |
| B12 | anon peut appeler (le revoke retiré) | essai 58; devis 5b.d |
| B13 | la réduction oubliée, donc un total faux | essai 58, parité; devis écritures · 5b.c · 5b.e |
| B14 | statut absent de la réponse | essai 58, parité; devis 5b.c |
| N01 | les deux verrous dans l’ordre inverse (l’ancien, puis la fiche) | proc. contre-suppression; devis 5b.c |
| N02 | la version née entre-temps n’est plus relue avant un refus (C3) | essai 58, proc. deux-fois; devis 5b.c |
| N03 | OP017 n’est plus rattrapé : une seconde version refusée à tort | essai 58, proc. deux-fois, parité; devis 5b.c |
| N04 | la violation d’unicité n’est plus rattrapée (double appui : 23505 brut) | proc. deux-fois; devis 5b.c |
| N05 | une version née entre-temps rendue « existante : false » | proc. deux-fois; devis 5b.c |
| N06 | un identifiant déjà pris par un AUTRE devis : la fonction rend vide au lieu d’une erreur | essai 58, parité; devis 5b.c |
| N07 | la contrainte n’interdit plus un devis sa propre version | essai 58; devis règles du lot 2a · 5b.d |
| N08 | l’index n’est plus partiel | essai 58; devis 5b.d |
| N09 | le lien se modifie depuis le téléphone (droit update) | essai 49-conditions, essai 58; devis droits (49.7) · chaque `grant` et chaque `revoke` qui nomme… · 5b.d |
| N10 | le téléphone peut proposer le numéro de l’ancien (droit insert) | essai 49-conditions, essai 58; devis droits (49.7) · chaque `grant` et chaque `revoke` qui nomme… · 5b.d |
| N11 | le déclencheur, à la création : l’ancien d’une AUTRE entreprise accepté | devis 5b.c |
| N12 | la seconde garde sans le filtre de l’entreprise | devis 5b.c |
| N13 | la seconde garde refuse toute réponse notée, pas seulement « accepté » | essai 58, parité; devis 5b.c |
| N14 | le déclencheur s’appelle avant le figeage (un devis validé : le lien ignoré en silence) | essai 49, essai 49-conditions, essai 58; devis dans TOUT le fichier, les déclencheurs posés… · 5b.d |
| N15 | le jour de la version plus récente en UTC, dans la fiche | devis 2c-5a.t |
| N16 | …et dans la liste | devis forme de la liste |
| N17 | les deux ensemble (fiche et liste d’accord, et fausses) | devis forme de la liste · 2c-5a.t |
| N18 | la fiche dit que l’ancien existe toujours | essai 58, parité; devis 2c-5a.t |
| N19 | la liste dit que l’ancien existe toujours | essai 58, parité; devis forme de la liste |
| N20 | « ancien » compte TOUTES les lignes, pas les urgentes | essai 58, parité; devis 2c-5a.t |
| N21 | « ancien.accepte » vaut vide quand rien n’est noté | essai 58, parité; devis 2c-5a.t |
| N22 | la case de l’ancien change dès que sa version est un BROUILLON (liste) | essai 58, parité; devis forme de la liste |
| N23 | la liste ne passe plus la version à la case (« à modifier » finie reste) | essai 58, parité; devis forme de la liste |
| N24 | la fiche : la version d’une AUTRE entreprise | essai 58; devis 2c-5a.t |
| N25 | la liste : l’ancien d’une AUTRE entreprise | essai 58; devis forme de la liste |
| N26 | l’origine du devis oubliée (« manuelle ») | essai 58, parité; devis écritures · 5b.c · 5b.e |
| N27 | l’horloge des lignes ne monte plus | essai 58, parité; devis écritures · 5b.c · 5b.e |
| N28 | l’ancien ÉCRIT pendant la copie (son horloge monte) | devis écritures · 5b.c |
| N29 | refaire_devis refuse un devis à la validité finie | essai 58, parité; devis OP027 compté · 5b.c |
| N30 | une clé étrangère `on delete set null` sur le lien | essai 49, essai 58, parité; devis rien plus bas · alter table comptés; legal « même si vous le supprimez » : les trois co… |
| N31 | les détails lien_autre et demande_pleine échangés | essai 58, parité; devis 5b.c · 5b.j; etats …et chacune est levée par la base, entière e… |
| N32 | la seconde garde n’écrit pas dans quel devis (le numéro de la NOUVELLE) | essai 58, parité; devis 5b.c · 5b.j |
| N33 | une ligne de titre perdue à la copie (seules les lignes chiffrées) | essai 58, parité; devis écritures · 5b.c |

### 2. L'application, le jumeau, le générateur, l'outil : 57 défauts, 50 refusés

| id | le défaut | ce qui refuse |
|---|---|---|
| S32bis | une colonne ajoutée à `devis` sans être classée (posée dans le schéma seul) | essai 49, essai 58, parité de l’instantané; devis 55 colonnes · rien plus bas · alter table comptés · 79 colonnes · …et un LECTEUR (son nom dans `devis.js`, la… · unDevisSupabase · 5b.e; legal « Ce que nous collectons » nomme chaque colo… |
| E01 | « Faire » sur un devis noté accepté | devis 5b.g |
| E02 | « Faire » au lieu d’« Ouvrir » quand une version existe | devis 5b.g |
| E03 | un bouton sur un rangement illisible | devis 5b.g |
| E04 | « Ouvrir » caché sur un ancien ACCEPTÉ qui a une version | devis 5b.g |
| E05 | « il peut encore l’accepter » sur une validité finie | devis 5b.g · 5b.g ter |
| E05b | le dernier jour compté comme fini | devis 5b.g · 5b.g ter |
| E06 | …ou sur un devis noté refusé | devis 5b.g |
| E07 | …jugée avec l’horloge du téléphone | devis 5b.g · 5b.g ter |
| E08 | « 1 lignes » | devis 5b.g |
| E08b | la phrase à zéro urgence | devis 5b.g |
| E09 | « non repris » reste après un « Non » | devis 5b.g |
| E10 | « (supprimé d’Opus) » sur une lecture ratée | devis 5b.g · 5b.g ter |
| E18 | une coupure dite « rien n’a été préparé » | devis 5b.f |
| E18b | le 23505 dit « existe déjà » | devis 5b.f |
| E19 | OP036 redevient réessayable | devis refus définitifs · 5b.j · 5b.f · 5b.f bis · 5b.l; etats OP036 définitif · OP036, l’issue |
| E24 | la mention absente de l’étiquette parlée d’un brouillon | devis ÉCRAN-14 · 5b.g |
| E25 | le jumeau consomme un numéro sur ancien_accepte | devis a. (la suite) · 5b.b bis |
| J01 | une version SANS identifiant compte (« Ouvrir » qui n’ouvre rien) | devis 5b.g |
| J02 | l’issue : le statut d’une version validée perdu (la saisie s’ouvre) | devis 5b.f |
| J03 | « Une version plus récente » sur la carte d’un devis ACCEPTÉ ou refusé | devis 5b.g |
| J04 | « Nouvelle version en cours » jamais dite sur la carte | devis 5b.b · 5b.g |
| J05 | la fiche dit « supprimé » quand `existe` manque | devis 5b.g |
| J06 | « bloquée » jamais dite en haut du brouillon | devis 5b.g |
| J07 | « Nouveau devis » proposé après un blocage | devis 5b.f |
| J08 | la suppression d’une version sans « le devis n° … ne change pas » | devis 5b.g |
| J09 | un texte changé dans le code (« validé » → « envoyé ») | devis 2c-5a.a et 5b.a · 5b.i ter |
| J10 | api : l’identifiant proposé n’est pas envoyé | devis 5b.f bis |
| J11 | api : l’appel jamais abandonné au délai | devis 5b.f bis |
| J12 | api : une exception remonte (promesse rejetée, « il manque devisId ») | devis 5b.f bis |
| J13 | api : la vraie base branchée sur la démonstration | devis 5b.f bis |
| J14 | api, démo : une erreur remonte | devis 5b.b bis |
| J15 | erreurs : une phrase d’OP036 changée dans le code seul | devis a. (la suite) · 5b.j; etats OP036, les phrases |
| J16 | rowToDevis : le numéro et le jour de l’ancien échangés | devis rowToDevis |
| J17 | rowToDevis : le lien pas lu (la version se croit un brouillon ordinaire) | devis rowToDevis · unDevisSupabase |
| J18 | la phrase de la contrainte `devis_remplace_check` retirée | devis phrases des contraintes |
| J19 | postes : `debut` ignoré | postes « Supprimer ce brouillon » |
| J20 | jumeau : l’ancien changé par la copie (la même liste partagée) | **vert** |
| J21 | jumeau : l’urgence recopiée | devis a. (la suite) · 5b.b bis |
| J22 | jumeau : un refus laisse l’en-tête | **vert** |
| J23 | jumeau : la seconde garde absente | devis a. (la suite) · 5b.b bis |
| J24 | jumeau : la version existante après « noté accepté » | devis a. (la suite) · 5b.b bis |
| J25 | jumeau : « ancien » rendu aussi quand il n’est pas à la même entreprise | **vert** |
| J26 | jumeau : l’ordre des refus (blocage avant le plafond) | devis a. (la suite) · 5b.b bis |
| J27 | graines : le lien d’une version vers un devis noté ACCEPTÉ | devis e. les graines (2c-5a, §5.8) : la base de dé… · e bis. les 40 graines (2c-5a, §5.8 ; 2c-5b)… |
| J28 | graines : la garde des liens impossibles retirée ET le lien vers l’accepté | devis 5b.b · e bis. les 40 graines (2c-5a, §5.8 ; 2c-5b)… |
| J29 | versionEnPremier jugée sur la case | devis 5b.g |
| J30 | l’avertissement « Accepté » dit même quand la version est VALIDÉE | devis 5b.g |
| J31 | issue : une coupure lue comme un refus (l’ordre des lectures) | devis 5b.f · 5b.f bis; etats OP036, la coupure |
| J32 | issue : la base sans la fonction dite en anglais | devis 5b.f |
| J33 | le rangement lu : la version d’un statut inconnu dite « en cours » | **vert** |
| G01 | générateur : la garde « ancien_accepte n’a pris aucun rang » neutralisée | **vert** |
| G02 | générateur : les douze couples ne sont plus exigés | **vert** |
| G03 | générateur : aucune garde ne refuse plus (le `throw` retiré) | **vert** |
| G04 | jouer-essais-sql : la procédure `refaire-contre-suppression` sort de la liste | juge-sql la liste des procédures |
| G05 | l’essai 58 : un cas entier retiré (la seconde garde), l’oracle PAS refigé | essai 58 |
| J22b | jumeau : un refus (lien, plafond, blocage) laisse l’en-tête | devis a. (la suite) · 5b.b bis |

### 3. Le troisième lot : 22 défauts, 22 refusés

| id | le défaut | ce qui refuse |
|---|---|---|
| K01 | jumeau : le numéro de l’ancien relu chez lui, pas copié (perdu à sa suppression) | devis a. (la suite) · 5b.b bis |
| K03 | jumeau : la date du « Oui » au bâtiment neuf recopiée | devis 5b.b bis |
| K04 | jumeau : le jour de l’ancien en UTC | devis 5b.g ter |
| K06 | jumeau : les lignes dans l’ordre d’écriture, pas de la page | devis a. (la suite) · 5b.b bis |
| K08 | jumeau : une fiche client supprimée garde son lien | devis a. (la suite) · 5b.b bis |
| K10 | des phrases « non repris » sur une version VALIDÉE | devis 5b.g |
| K11 | api : deux secondes au lieu de vingt | devis 5b.f bis |
| K12 | api : l’ancien et le nouveau échangés | devis 5b.f bis |
| K15 | ce qu’ouvre le bouton : le statut perdu | devis 5b.g |
| K17 | le lien ENVOYÉ par l’application (chaque écriture d’un devis refusée : 42501) | devis `devisVersBase` et `ligneVersBase`, FAITES T… · rowToDevis · b ter. (2c-5b) la suite joue « Faire une nou… |
| K18 | un `%` de moins dans « ancien_accepte » (la démonstration montre « % ») | devis a. (la suite) · 5b.b bis |
| K19 | la carte d’un brouillon dit l’IDENTIFIANT de l’ancien | devis 5b.b · 5b.g |
| K20 | l’issue d’un refus : le détail d’un code voisin (OP027 dit « nouveau devis ») | devis 5b.f |
| K21 | l’issue d’un refus : la phrase d’Opus au lieu de celle de la base | devis 5b.f · 5b.f bis · 5b.b bis; etats OP036, l’issue |
| M01 | `remplace_jour` devient un horodatage | essai 49, essai 58, parité; devis 55 colonnes · rien plus bas · alter table comptés; legal « même si vous le supprimez » : les trois co… |
| M02 | le déclencheur ne regarde plus que l’écriture du lien (la seconde garde saute) | essai 58, parité; devis 5b.d |
| M06 | `refaire_devis` sans `search_path` | essai 58; devis 5b.c |
| M11 | une seconde signature, surchargée, plus bas dans le fichier | essai 58; devis 5b.c; moderation aucune fonction n’est créée deux fois dans `… · (tolérant) aucune fonction n’est créée deux… |
| M13 | une version validée retire l’offre de l’ancien qui court encore (DROIT-3) | essai 57, essai 58, parité; devis 2c-5a.t |
| M14 | le lien reste modifiable tant que la version est un brouillon | essai 58; devis 5b.c |
| M15 | la phrase d’un blocage le NOMME (SEC-4) | essai 58, parité; devis 5b.c · 5b.j; etats …et chacune est levée par la base, entière e… |
| M16 | …partout à la fois : la base, erreurs.js et l’essai (une décision) | essai 58, parité; devis a. (la suite) · 5b.c; etats OP036, les phrases · …et chacune est levée par la base, entière e… |

### 4. La couverture de la parité

Un geste de la suite changé, `supabase/cas-validation.json` régénéré par la vraie fonction, sur la grappe privée ; pour G06 à
G09, le générateur empêché de lever, sinon il refuse lui-même.

| id | le geste perdu | ce qui refuse |
|---|---|---|
| G06 | B ne refait plus le devis de A | **vert** (B-2) |
| G07 | l'ancien rempli ne porte plus de « Oui » : l'effacement n'est plus joué | devis b ter |
| G08 | le second appel sur une version VALIDÉE | devis b ter |
| G09 | la validation refusée parce que l'ancien est accepté | devis b ter |
| G10 | plus aucun ancien aux lignes de même `ordre` | **vert**, générateur compris (B-3) |

## Les verts sans effet

- **J20** (la liste partagée entre l'ancien et sa copie) : aucun geste de la démonstration ne change
  une liste sur place, elles sont toujours remplacées.
- **J25** (le jumeau sans le filtre par entreprise) : un lien entre deux entreprises ne peut pas se
  créer dans la démonstration.
- **J33** (un statut inconnu dit « en cours ») : la base n'a que deux statuts.
- **J22** : mal posé, sans effet ; sa forme juste (J22b) est refusée par deux vérifications.
- **G01, G02, G03** (une garde du générateur retirée) : rien n'est perdu tant que la suite est
  entière ; ce que la garde protégeait est repris par « b ter », à B-2 et B-3 près.

J20, J25 et J33 ensemble, puis G01 et G02 ensemble : les 60 contrôles sont verts. G03 seul : les 60
et les 54 essais aussi.

## Les neutralisations

| | le défaut ET sa vérification retirée | le résultat |
|---|---|---|
| FORME | `5b.c`, `5b.d`, `5b.e` et « écritures » retirées ; B12 (`anon` peut appeler `refaire_devis`) | refusé par l'essai 58 |
| N1 | les formes de la fiche et de la liste retirées ; N17 | **vert** : 60 contrôles et 54 essais (B-1) |
| N12n | `5b.c` retirée ; N11 et N12 | **vert** (B-5) |
| NF | `5b.f` retirée ; E18, E18b, J02, J07, J32 | **vert** (B-6) |
| NG | `5b.g` retirée ; E01, E06, E08, E09, J03, J05, J06, J08, J29, J30, K10 | le plafond du linter seulement (B-6) |
| NB | `5b.f bis` retirée ; J10, J11, J13 | le plafond du linter seulement (B-6) |

Pour les défauts GRAVES de la base, retirer une famille en laisse toujours une autre, parce que les
essais SQL et `verifier-devis` ne partagent rien (lu dans le tableau 1) : ce qui se copie à tort
(S31a, S31b, S31c), la version d'un devis accepté (S33, S46), un total faux (B13) et deux versions
du même devis (S38b) en ont au moins trois ; les verrous (B9, N01) et le double appui (N04, N05) en
ont deux, la forme et la procédure à deux sessions — **ces deux procédures sont donc à garder**.

## Ce qui n'est PAS vérifié

- `mesure-devis` n'a pas été rejoué sur ces défauts : le banc de l'écran s'en charge ;
- PostgreSQL 17, celui de la vraie base ;
- une attente de l'essai changée AVEC son oracle refigé : c'est une décision, visible dans le diff ;
- les neutralisations sont posées par groupe, pas défaut par défaut ;
- la correction de B-7 n'est pas éprouvée.

## Annexe — le correctif des cinq fermetures

Éprouvé d'un bloc sur `19076da` : `verifier-devis`, `verifier-juge-sql`, `verifier-atelier`,
l'essai 58 (177 → 180 valeurs, 4 refus), la parité (208 gestes, fichier inchangé) et les deux
procédures sont verts ; N11, N15, N16, N17, G06 et G10 rougissent. L'oracle de l'essai 58 se refait
par `npm run essais-sql -- --figer essais-section-58`.

```diff
diff --git a/scripts/generer-cas-validation.mjs b/scripts/generer-cas-validation.mjs
index a7f7f67..2853896 100644
--- a/scripts/generer-cas-validation.mjs
+++ b/scripts/generer-cas-validation.mjs
@@ -1347,6 +1347,8 @@ const casBis = casDe(sorties[1]);
     && x.entete.chantierNeufConso === null && x.entete.acompteALaSignature === null)
     && contenus.some((x) => x.devis === 'V7' && x.entete.chantierNeufConso === false && x.entete.acompteALaSignature === false));
   garde('aucune ligne d’une version n’est urgente', contenus.every((x) => x.lignes.every((l) => l.urgence === false)));
+  garde('un ancien dont cinq lignes portent le MÊME `ordre` (le départage par identifiant, 49.3)', cas.some((c) => c.geste === 'poser_passe'
+    && c.args.lignes && c.args.lignes.length === 5 && new Set(c.args.lignes.map((l) => l.ordre)).size === 1));
   garde('les lignes dans l’ordre de la page, renumérotées', contenus.some((x) => x.devis === 'V6'
     && JSON.stringify(x.lignes.map((l) => [l.ordre, l.type])) === JSON.stringify([[1000, 'piece'], [2000, 'poste'], [3000, 'poste'], [4000, 'option'], [5000, 'reserve']])));
   garde('une réduction et un acompte, dans les deux formes, et leurs effectifs', contenus.some((x) => x.entete.remiseCentiemes && x.entete.remiseHtCentimes > 0
diff --git a/scripts/jouer-essais-sql.mjs b/scripts/jouer-essais-sql.mjs
index a3d772b..cfff3ae 100644
--- a/scripts/jouer-essais-sql.mjs
+++ b/scripts/jouer-essais-sql.mjs
@@ -1653,7 +1653,13 @@ function jouerParite(g, p, sorties) {
   const m = texte.match(/✔ .*\((\d+) cas\)/);
   const pb = [];
   if (r.status === 1 && /ne correspond plus/.test(texte)) pb.push(`${p.fichier} ne correspond plus à ce que la base rend : relancer le générateur, relire le diff.`);
-  else if (r.status !== 0 || !m) pb.push(`le générateur n’a pas pu se lancer (code ${r.status}) : « ${texte.trim().split('\n').slice(-2).join(' / ').slice(0, 300)} »`);
+  else if (r.status !== 0 || !m) {
+    /* La RAISON d'une exception est la ligne « Error: … » de Node, pas la
+       dernière de sa pile (« Node.js v22 »). */
+    const lignes = texte.trim().split('\n');
+    const raison = lignes.find((l) => /^\w*Error: /.test(l)) || lignes.slice(-2).join(' / ');
+    pb.push(`le générateur n’a rien rendu (code ${r.status}) : « ${raison.slice(0, 300)} »`);
+  }
   return { cas: m ? Number(m[1]) : null, problemes: pb, duree: Date.now() - t0 };
 }
 
diff --git a/scripts/verifier-devis.mjs b/scripts/verifier-devis.mjs
index f3e643c..60ea5b0 100644
--- a/scripts/verifier-devis.mjs
+++ b/scripts/verifier-devis.mjs
@@ -18754,7 +18754,8 @@ console.log('\n2c-3b-4a — les jumeaux de la validation, rejoués sur ce que la
     exige('la même demande bloquée, puis pleine, puis plus à vous', json(refaits.filter((c) => c.devis === 'P8').map((c) => c.attendu.detail))
       === json(['blocage', 'demande_pleine', 'lien_autre']));
     exige('la demande pleine sans blocage', refaits.some((c) => c.devis === 'P13' && c.attendu.detail === 'demande_pleine'));
-    exige('OP027 (un autre, un devis inventé) et 23505', refaits.filter((c) => c.attendu.code === 'OP027').length === 2
+    exige('OP027 (un autre, un devis inventé) et 23505', json(refaits.filter((c) => c.attendu.code === 'OP027').map((c) => [c.acteur, c.devis]))
+      === json([['A', 'INVENTE'], ['B', 'D6']])
       && refaits.some((c) => c.attendu.code === '23505'));
     exige('la version existante rendue sous un AUTRE identifiant, en brouillon et validée', ['brouillon', 'remis'].every((e) => refaits.some((c) =>
       c.attendu.existante === true && c.attendu.statut === e && c.args.nouveau === 'V9')));
@@ -18779,6 +18780,8 @@ console.log('\n2c-3b-4a — les jumeaux de la validation, rejoués sur ce que la
     const jamais = cles.filter((k) => contenus.every((x) => x.entete[k] === null));
     exige(`chaque champ porte une valeur dans une copie au moins (vides partout : ${jamais.join(', ')})`,
       json(jamais) === json(['chantierNeufConsoLe', 'numero']));
+    exige('un ancien dont cinq lignes portent le MÊME `ordre` (le départage par identifiant)', CASV.some((c) => c.geste === 'poser_passe'
+      && c.args.lignes && c.args.lignes.length === 5 && new Set(c.args.lignes.map((l) => l.ordre)).size === 1));
     exige('la demande, l’urgence et l’origine copiées', contenus.some((x) => x.entete.source === 'demande' && x.entete.quoteRequestId === 'QB'
       && x.entete.sosRequestId === 'SB'));
     exige('un ancien refusé se refait ; la version d’un ancien refusé se valide', refaits.some((c) => c.devis === 'P5' && c.attendu.version === 'V11')
diff --git a/scripts/verifier-juge-sql.mjs b/scripts/verifier-juge-sql.mjs
index 112f635..13ef301 100644
--- a/scripts/verifier-juge-sql.mjs
+++ b/scripts/verifier-juge-sql.mjs
@@ -446,7 +446,11 @@ const JOUER_PARITE = [
   "const m = texte.match(/✔ .*\\((\\d+) cas\\)/);",
   "const pb = [];",
   "if (r.status === 1 && /ne correspond plus/.test(texte)) pb.push(`${p.fichier} ne correspond plus à ce que la base rend : relancer le générateur, relire le diff.`);",
-  "else if (r.status !== 0 || !m) pb.push(`le générateur n’a pas pu se lancer (code ${r.status}) : « ${texte.trim().split('\\n').slice(-2).join(' / ').slice(0, 300)} »`);",
+  "else if (r.status !== 0 || !m) {",
+  "const lignes = texte.trim().split('\\n');",
+  "const raison = lignes.find((l) => /^\\w*Error: /.test(l)) || lignes.slice(-2).join(' / ');",
+  "pb.push(`le générateur n’a rien rendu (code ${r.status}) : « ${raison.slice(0, 300)} »`);",
+  "}",
   "return { cas: m ? Number(m[1]) : null, problemes: pb, duree: Date.now() - t0 };",
   "}",
 ];
diff --git a/supabase/essais-section-58.sql b/supabase/essais-section-58.sql
index 0c97297..a7644b8 100644
--- a/supabase/essais-section-58.sql
+++ b/supabase/essais-section-58.sql
@@ -770,6 +770,11 @@ select (remplace_id, remplace_numero) = (:S1::uuid, :'num_s1')
          and remplace_jour = (select (a.remis_le at time zone 'Europe/Paris')::date from public.devis a where a.id = :S1) as lien_inchange_attendu_t
   from public.devis where id = :N1;
 rollback;
+\echo '--- 4 g bis. sans la RLS (l’éditeur SQL), un devis de B relié au devis validé de A : le filtre par entreprise écrit dans le déclencheur le refuse, OP036 non_valide (attendu : t)'
+begin;
+select (t.code, t.detail, t.message) = ('OP036', 'non_valide', :'PH_NON_VALIDE') as refuse_sans_la_rls_attendu_t
+  from public.essai_58_tente(format('insert into public.devis (id, pro_id, remplace_id, generation) values (%L, %L, %L, 1)', :N1, :B, :S1)) t;
+rollback;
 \echo '--- 4 h. le lien d’un devis VALIDÉ : le figeage passe le premier (attendu : op003)'
 begin;
 select t.code as fige_attendu_op003
@@ -1036,6 +1041,24 @@ select public.rangement_du_devis('d5800000-0000-4000-8000-000000000301') -> 'ver
        (select r -> 'version_plus_recente' = 'null'::jsonb and r -> 'fait_suite_a' = 'null'::jsonb
           from (select public.rangement_du_devis(:S2) as r) x) as sans_lien_attendu_t;
 rollback;
+\echo '--- 9 c bis. le jour d’une version VALIDÉE est celui de PARIS, sur la fiche ET dans la liste : validée le 31/12/2024 à 23 h 30 UTC, elle l’est le 01/01/2025 ; le 13/07/2025 à 22 h 30 UTC, le 14/07 (attendu : t | t)'
+begin;
+select public.essai_58_ancien('d5800000-0000-4000-8000-000000000311', '2024-12-20 10:00:00+00', 811),
+       public.essai_58_ancien('d5800000-0000-4000-8000-000000000312', '2025-07-01 10:00:00+00', 812) \g /dev/null
+set local role authenticated;
+set local request.jwt.claim.sub = :A;
+select public.refaire_devis('d5800000-0000-4000-8000-000000000311', :N1) is not null as f1,
+       public.refaire_devis('d5800000-0000-4000-8000-000000000312', :N2) is not null as f2 \gset
+reset role;
+select public.essai_58_remettre(:N1, '2024-12-31 23:30:00+00', 813), public.essai_58_remettre(:N2, '2025-07-13 22:30:00+00', 814) \g /dev/null
+set local role authenticated;
+set local request.jwt.claim.sub = :A;
+select public.rangement_du_devis('d5800000-0000-4000-8000-000000000311') -> 'version_plus_recente' ->> 'jour' = '2025-01-01'
+         and public.rangement_du_devis('d5800000-0000-4000-8000-000000000312') -> 'version_plus_recente' ->> 'jour' = '2025-07-14' as sur_la_fiche_attendu_t,
+       (select count(*) from public.mes_devis_en_liste() l
+         where (l.devis ->> 'id', l.devis -> 'rangement' -> 'version_plus_recente' ->> 'jour')
+               in (('d5800000-0000-4000-8000-000000000311', '2025-01-01'), ('d5800000-0000-4000-8000-000000000312', '2025-07-14'))) = 2 as dans_la_liste_attendu_t;
+rollback;
 \echo '--- 9 d. la clé `ancien` : ce que E1 avait et que sa version ne reprend pas, E2 n’a rien ; la même après un SECOND appel ; elle suit la réponse notée sur l’ancien (attendu : t | t | t | t)'
 begin;
 set local role authenticated;
```
