# 2c-5b — passation 4 (étape 4 : LA PARITÉ de « Faire une nouvelle version »)

Constructeur 4 sur 7, dans la nuit du 29 au 30/12/2026. Commits : `ac60296`
(la parité, 191 gestes), `db011f3` (le banc et ses fermetures, 208 gestes), et
celui qui porte cette passation. `schema.sql` n'a pas bougé : la base reste
celle de l'étape 1. **Aucun écran ne se sert encore de rien de tout cela** :
c'est l'étape 5.

En cas de désaccord avec le plan, le code et les contrôles disent vrai.

## 1. Ce qui est fait

- **`scripts/generer-cas-validation.mjs`** : la suite passe de 115 à **208
  gestes**, joués par la VRAIE base (une grappe PostgreSQL 16 privée). Les 115
  premiers n'ont pas changé d'un caractère. Gestes neufs : `refaire`,
  `contenu` (les 47 colonnes de l'en-tête d'une version, et ses lignes),
  `supprimer_client`, `remplir_demande`, `perdre_demande` ; `poser_passe` sait
  poser des valeurs, des lignes, une demande, une urgence et l'ancien ;
  `ecrire` sait écrire « lue + 1 » (ce que le téléphone écrit après avoir ouvert
  un devis en base).
- **La liste et le rangement du fichier** portent les deux liens de version ;
  le rangement d'une version porte `ancien`. Identifiants symboliques, numéros
  `DEV-AAAA-nnnn`, jours relatifs : aucune date ni année en clair.
- **`supabase/cas-validation.json`** : régénéré, relu ligne à ligne.
- **`supabase/essais-attendus/parite-cas-validation.txt`** : refigé par
  `--figer` ; une seule ligne change, `cas: 115` → `cas: 208`.
- **`scripts/verifier-devis.mjs`** : le rejeu sur les jumeaux apprend les gestes
  neufs ; « a. » exige 208 gestes ; « b. » les rangs 1 à 8 ; « b bis » ne juge
  plus les versions ; **« b ter »** (neuve) dit la couverture de 2c-5b. F.9 (l'état
  du document) rejoue aussi les versions.
- **`src/data/devis-demo.js`** (Opus Dev seulement) : `figerUnDevisPasse` accepte
  des valeurs, des lignes et le devis remplacé. Sans eux, rien ne change.

**Le jumeau de l'étape 3 rend ce que rend la base sur les 208 gestes, du
premier coup : aucun défaut trouvé.** L'ordre des refus (lien, plafond, blocage),
le 23505, le client supprimé — les trois points que la passation 3 demandait de
jouer d'abord — sont justes.

## 2. La couverture, dite

Joué : les SIX détails d'OP036 et leur ordre ; OP027 (un autre, un devis
inventé) ; 23505 ; le second appel, en brouillon puis validée ; les 12 couples
(case de l'ancien × état de sa version) ; un ancien refusé qui se refait, et la
version d'un ancien refusé qui se valide ; l'ancien noté accepté entre-temps
(la validation refusée sans prendre de rang, le brouillon qui s'écrit encore) ;
l'ancien supprimé ; une version supprimée puis refaite ; une chaîne ; la copie
de chaque colonne, dans les deux formes d'une réduction et d'un acompte ; les
liens (demande, urgence, origine) ; la fiche client supprimée ; la première
écriture du téléphone, et OP015 pour celle d'un brouillon neuf.

**Ce que la parité ne voit pas** (mesuré par le banc) : les deux verrous, la
version née entre-temps (deux appuis simultanés), l'horloge du serveur, le lien
modifié par l'éditeur SQL, les gardes que la RLS rend équivalentes. L'essai 58
et ses deux procédures les voient, sauf une : le filtre par entreprise à la
CRÉATION (58.1), équivalent sous la RLS, que seule la forme figée de
`verifier-devis` tient. Deux colonnes ne sont remplies dans aucune copie : le
numéro et la date du « Oui » au bâtiment neuf (l'essai 58 les tient).

## 3. Le banc

Dans des clones de `/dev/shm`, effacés ensuite :

| où | défauts | résultat |
|---|---|---|
| la base (58.1, 58.2, 57.5, 57.6), jugée par la parité | 76 | 63 rouges au premier passage ; 13 verts : 5 fermés par des gestes neufs, 8 hors de sa portée (plus haut) |
| ces 8, jugés par l'essai 58 et ses procédures | 8 | 7 rouges ; le filtre par entreprise à la création reste vert |
| le jumeau de la démonstration, jugé par « a. » | 44 | 43 rouges ; le 44e (le plafond seul, sans blocage) fermé par trois gestes |
| la suite du générateur (un geste retiré) | 10 | 10 rouges, par la garde qui le nomme |
| le fichier que lit « b ter » | 16 | 16 rouges, « b ter » à chaque fois ; un défaut (une colonne que la copie ne relit plus) n'est vu que par elle |

Sept défauts du jumeau ne sont vus QUE par la parité (un refusé qui ne se refait
pas, « Non » compté comme « Oui » dans `ancien`, l’origine, l’urgence, le plafond seul…) :
5b.b bis ne les a pas.

**Les dates** : la parité rejouée sous six horloges — le serveur ET le script —,
du 31/12/2026 à 23 h 30 (heure de Paris) au 14/07/2029, minuit de Paris du
Nouvel An compris : le fichier est identique.

## 4. Les écarts au plan, et pourquoi

1. **`lien_autre` et `demande_pleine` sont joués** (le plan les laissait à
   l'essai 58) : deux gestes de décor suffisaient, et l'ORDRE des trois refus ne
   se juge qu'avec eux. D'où 208 gestes au lieu d'environ 157.
2. **La liste porte les deux liens** seulement quand ils existent, pour que les
   anciennes listes du fichier ne bougent pas.
3. **Le message de `ac60296` nomme mal les six détails d'OP036.** Les vrais :
   `non_valide`, `accepte`, `lien_autre`, `demande_pleine`, `blocage`,
   `ancien_accepte`. Le code était juste ; le message suivant le corrige.

Aucun texte affiché n'a changé, et aucun ne m'a paru faux.

## 5. Ce que les étapes suivantes doivent savoir

- **Étape 5 (l'écran)** : rien de neuf à brancher ici. Le geste 193 prouve
  qu'un brouillon dont l'ancien vient d'être accepté s'écrit encore : seule la
  validation est fermée.
- **Changer la base ou le jumeau** : relancer
  `node scripts/generer-cas-validation.mjs` (avec `PGHOST`, `PGPORT`, `PGUSER`
  d'une grappe privée), relire le diff, puis
  `npm run essais-sql -- --figer parite-cas-validation`, dans le même commit.
- **Ajouter un geste** se fait à la fin d'un groupe, pas au milieu : les numéros
  des gestes suivants bougent, et F.9 vise les gestes 52 et 55 par leur numéro.

## 6. Vérifié, et comment

| | relevé |
|---|---|
| `npm run verifier` | 60 sur 60, code 0, avant chaque commit |
| le linter | 32, le cliquet ; aucune alerte `no-undef` |
| `npm run essais-sql -- --comme-github` | 54 sur 54, code 0, sur chaque commit de code |
| le paquet iOS (`.hbc`) | 8 286 358 octets sur `ac60296`, 41 375 sous l'alarme de 8 327 733 ; `src/` n'a pas changé depuis |

## 7. Ce qui n'a PAS été vérifié

- **rien sur la vraie base** : la migration B n'est pas appliquée ; la parité
  est jouée sur PostgreSQL 16, pas 17 ;
- **rien au navigateur ni sur l'iPhone** : aucun écran n'a changé ;
  `mesure-devis` n'a pas été rejouée ;
- les neutralisations (un défaut posé en même temps que sa vérification
  retirée) n'ont pas été jouées ;
- les lignes d'une version sont comparées sans leurs identifiants, que la base
  tire au hasard.
