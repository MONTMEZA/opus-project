# Relecture unique de 2c-5b — angle BASE et SÉCURITÉ

Le 30/12/2026, sur `19076da` (`git diff 17792f7..19076da`). Rien n'a été changé dans le dépôt, sauf
ce fichier. **MESURÉ** : joué sur une grappe PostgreSQL 16.15 privée (une socket, aucun port),
arrêtée et effacée depuis. **LU** : `fichier:ligne`. **DÉDUIT** : ni l'un ni l'autre. La vraie base
n'a été que LUE, par sa forme (réglages, md5, droits, règles).

## 1. Le verdict

**Aucun défaut grave.** Aucune fuite d'un artisan à l'autre, aucune perte de données, aucun
interblocage, aucune ligne réécrite par la migration. Trois constats, dont un à régler AVANT la
migration B (BASE-1, deux ordres à ajouter) et un à trancher (BASE-2).

| n° | gravité | en une phrase |
|---|---|---|
| **BASE-1** | mineur, **avant la migration B** | elle doit porter **24 ordres, pas 22** : les commentaires de `rangement_du_devis` et de `mes_devis_en_liste` ont changé eux aussi |
| **BASE-2** | moyen | une ligne RECOPIÉE devient « la plus récente » : le chiffrage propose d'abord l'ancien prix, devant un prix plus récent |
| **BASE-3** | mineur, sans effet à l'écran | trois gestes au même instant : la base répond « Rien n'a été préparé » alors qu'une version vient de naître |

### BASE-1 — la migration B, et deux commentaires (mineur)

Le plan (§5) dit « 20 ordres, plus les deux `comment on function` : 22 », et la préparation 1 (§7.1,
points 12-13) que les commentaires des deux fonctions remplacées « sont gardés ». Or `schema.sql`
les CHANGE tous les deux (section 57.5 et 57.6 : « les deux liens de version »).

**MESURÉ** : une migration construite depuis `schema.sql` avec les 22 ordres du plan, appliquée à une
base à l'état de 2c-5a, puis comparée à une base neuve sur 1 559 lignes de catalogue : deux écarts,
et eux seuls —

| fonction | commentaire attendu (md5) | après 22 ordres |
|---|---|---|
| `mes_devis_en_liste(integer)` | `e9750589a615a8c102135a32ddc125d5` | `2dff93d4bb3f150ea00b8f05a55bea43` |
| `rangement_du_devis(uuid)` | `da61a36ac6d6edbbdc17fe6be9f0098a` | `644d63435151b70b5a59cd2602007f9b` |

Avec ces deux `comment on function` de plus : catalogue identique. **La contradiction** : rien ne
casse sans eux, seul un commentaire vieillit. Mais le relevé d'après comparerait deux md5 faux, le
soir de la migration, Opus fermé : c'est maintenant que ça se règle.

### BASE-2 — la mémoire des prix rajeunit un vieux prix (moyen)

`refaire_devis` recopie les lignes ; `tient_la_ligne_de_devis` leur pose `modifie_le` à l'instant de
la copie (LU `schema.sql`, 49.6, point 2). Or la mémoire des prix lit les 500 lignes les plus
récemment MODIFIÉES (LU `src/lib/api.js`, `memoireDesLignesSupabase`, `.order('modifie_le')`,
`MEMOIRE_MAX = 500`) et un appui recopie le plus récent des prix (LU `src/lib/devis.js`,
`memoireDesLignes`).

**MESURÉ**, avec les vraies lignes de la base passées par la vraie fonction : la même phrase chiffrée
1 000 € dans un devis validé, puis 1 200 € dans un devis plus récent —

| | le prix qu'un appui recopie | les prix montrés |
|---|---|---|
| avant la nouvelle version | **1 200 €** | 1 200, 1 000 |
| après | **1 000 €** | 1 000, 1 200 |

Et une version de 50 lignes occupe 50 des 500 places : dix versions font sortir de la mémoire tout ce
qui est plus ancien (DÉDUIT).

**La contradiction** : rien de faux ne s'affiche — le prix se lit avant l'appui, les deux y sont, et
un poste de « Ma base de postes » passe devant à degré égal. C'est pourquoi ce n'est pas grave. Mais
la règle du lot 1 était « le dernier prix ÉCRIT », et l'artisan n'a pas écrit celui-là : un vieux
prix part chez un autre client d'un seul appui. Ni le cahier, ni le plan, ni les préparations n'en
parlent.

**Pour corriger, sans migration** : dans la lecture de la mémoire, demander aussi `created_at` et
`remplace_jour` du devis ; une ligne d'une nouvelle version jamais retouchée (son `modifie_le` tombe
dans les secondes de la création du devis) se date de `remplace_jour`. Pas dans
`tient_la_ligne_de_devis`, qui ne doit pas changer. Sinon, `docs/A-FAIRE.md`.

### BASE-3 — « la version qui existe passe avant TOUT refus » : pas tout à fait (mineur)

Le commentaire de 58.2 dit la version « relue quand une garde refuse ». C'est vrai d'OP013, OP017,
OP020 et de 23505, pas d'OP036 levé par le déclencheur. **MESURÉ** à trois sessions : un premier appui
en cours, l'ancien noté accepté sur un autre appareil, un second appui : « … Rien n'a été préparé. »,
et la version du premier existe. L'appel suivant la rend.

**La contradiction** : trois gestes d'un même artisan en une fraction de seconde ; et l'écran relit le
rangement après tout échec (LU `src/OpusApp.js`, `lireLeRangementDeLaFiche`), puis tait l'échec dès
qu'une version existe (LU `src/components/VersionDuDevis.js`, `dit`). Rien à corriger ; à savoir.

## 2. Les attaques

| le geste (MESURÉ) | la réponse |
|---|---|
| B refait, ou lit, le devis de A · un devis inventé | OP027, la même phrase |
| B crée un devis relié à celui de A, ou à un devis inventé | OP036 `non_valide`, la même réponse : aucun oracle |
| B crée un devis AU NOM de A, relié | OP036 `non_valide` ; sans lien, 42501 (RLS) |
| un particulier, une session sans identité | OP027 |
| un visiteur : la fonction, l'insertion, la lecture | 42501 ×3 |
| A écrit `remplace_numero`, `remplace_jour`, `statut` ; modifie le lien | 42501 ×5 |
| A détourne une insertion « ou modification » pour poser le lien sur un brouillon | 42501 |
| `p_nouveau` = l'ancien · un devis pris (à lui, ou à B) | 23514 · 23505, aucune ligne laissée |
| un brouillon refait | OP036 `non_valide` |

**Les gardes d'OP036 se contournent-elles ?** Seulement par des gestes que l'artisan a le droit de
faire : retirer la réponse notée, ou supprimer l'ancien. `statut` n'est dans aucun droit d'écriture :
la validation ne passe que par `valider_devis`, donc par la seconde garde. Un devis relié à la main
par l'API, sans `refaire_devis`, naît vide et passe par les mêmes gardes.

**Les verrous, avec les droits de l'artisan** : `for key share` sur la fiche et sur l'ancien demande
un droit de modification et une règle qui laisse voir la ligne. `valider_devis`, elle, est
`security definer` : c'est la première fois qu'un client prend ces verrous lui-même. **Vérifié sur la
vraie base** : droits et règles identiques, md5 compris. Et B ne peut pas verrouiller la ligne de A
(la RLS l'écarte avant le verrou).

## 3. Les courses à deux sessions

| la course (MESURÉ) | le résultat |
|---|---|
| double appui, sur une demande à 19 devis, puis sur un devis libre | la seconde attend, puis rend la MÊME version |
| la première annulée | la seconde crée la sienne |
| l'ancien supprimé pendant la copie · avant | la suppression attend, la version garde ses 10 lignes · OP027 |
| le compte de A supprimé par l'application · **par le tableau de bord** (`auth.users`) — les deux ordres | l'un attend l'autre ; 0 devis restant ; aucun 40P01 |
| le PARTICULIER de la demande s'en va · la fiche client supprimée ailleurs | la copie attend, puis 23503 ; rien n'est laissé, la phrase de l'application est juste, l'essai suivant réussit |
| la version supprimée pendant un second appui | rendue « existante », puis absente à l'ouverture |
| la version se valide pendant que l'ancien est noté accepté, les deux ordres | les deux passent : c'est l'état permis « accord noté après » |
| **8 sessions au hasard, 20 000 gestes** (refaire, supprimer, noter, retirer, valider, écrire une ligne, lire) | **0 interblocage** ; jamais deux versions d'un même devis ; 0 version sans ligne ; 0 total faux ; le compteur égale le nombre de validés. Deux 23505 bruts, que l'application traite en « Opus ne sait pas… réessayez » |

## 4. La copie, les cases, le coût

- **La copie** (deux anciens remplis partout) : ne changent que `id`, `statut`, `numero`, `annee`,
  `rang`, `remis_le`, `generation`, les dates, les trois colonnes du lien, et « Oui » au bâtiment neuf
  et à « À la signature » ; un « Non » et un « Dès le 8e jour » restent. Sur les lignes : `id`,
  `devis_id`, `ordre`, `generation`, `modifie_le`, `urgence`. La ventilation est identique.
- **La liste égale la fiche** (moins la clé `ancien`) : 168 sur 168, dont 45 versions et 24 anciens
  qui en ont une.
- **Le coût**, sous la RLS, aux réglages RELEVÉS sur la vraie base (`jit = off`, `work_mem` 2 184 ko,
  `random_page_cost` 1,1), avec autant de devis chez un autre artisan :

| devis de l'artisan | la liste, avant → après | la fiche, avant → après | refaire un devis (7 lignes) |
|---|---|---|---|
| 1 000 | 45-55 → 47-51 ms | 9 → 11 ms | 29 ms |
| 5 000 | 115-126 → 132-151 ms | 33 → 34 ms | 40 ms |
| 20 000 | 390-578 → 453-644 ms | 124 → 134 ms | 68 ms |

  500 lignes de 2 000 caractères : 1,0 à 1,8 s, pour un délai de 8 s sur la vraie base ; 5 000 devis
  jamais analysés : 127 à 229 ms. **Un piège de mesure** : avec la compilation JIT allumée (le défaut
  de PostgreSQL), la liste prend 1,2 à 1,9 s dès 1 000 devis, AVANT comme après 2c-5b. La vraie base
  l'a éteinte (relevé) ; `jouer-essais-sql.mjs` aussi. À poser dans toute grappe privée.

## 5. Le schéma et la migration B

- **`schema.sql` rejoué** deux fois sur une base neuve, et deux fois sur une base à l'état de 2c-5a AVEC
  données (7 devis dont 6 validés) : 0 erreur, le même catalogue, aucune ligne réécrite (`id:xmin`,
  `ctid`, `relfilenode`), et la liste, la fiche, l'instantané, l'aperçu et « Pour le remettre »
  rendent la même chose qu'avant.
- **La vraie base est bien à l'état de départ** (relevé) : 52 colonnes, 4 déclencheurs, 3 devis dont 0
  validé, et les corps, commentaires, droits de colonne et règles de 2c-5a au md5 près.
- **La migration B porte, dans cet ordre** : `lock_timeout` 5 s ; 3 colonnes ; 3 commentaires ; la
  contrainte sous condition ; la garde de l'index homonyme ; l'index ; `grant insert (remplace_id)`
  seul ; `rangement_du_devis` **et son commentaire** ; `mes_devis_en_liste` **et son commentaire** ;
  `tient_la_version_du_devis`, son déclencheur, son commentaire ; `refaire_devis`, son `revoke`, son
  `grant`, son commentaire ; le balayage de la section 43 et le `revoke` de `recalcule_chantier`.
  **24 ordres, environ 20 Ko**, aucune barre oblique inverse, les mots `drop`, `delete` et `truncate`
  nulle part. Rejouée : sans effet.
- **À relire après, en valeur absolue** :

| quoi | avant | après |
|---|---|---|
| colonnes · contraintes `check` · déclencheurs · index de `devis` | 52 · 30 · 4 · 8 | **55 · 31 · 5 · 9** |
| fonctions de `public` · dont `security definer`, **sur la vraie base** (relevé) | 142 · 66 | **144 · 66** (DÉDUIT ; une grappe locale en compte 35 de plus : les 36 de `pgcrypto`, moins `admin_basculer_metier`) |
| droits de colonne de `devis` (md5) | `542efa8f…` | `3cdfc5b3b17ca9d205280fee2d45adcd` |
| corps de `refaire_devis` · commentaire | — | `aaeffea95641fc42263314f80a11a7b8` · `60666006ff7e9fa016a7e86a569f6a16` |
| corps de `tient_la_version_du_devis` · commentaire | — | `405b931e9c505b7d5ce3efca1ee2bacf` · `ab8ca2044588a9c977329cf65923cc0b` |
| corps de `rangement_du_devis` | `45db0853…` | `336840ade700ecc9b23aea388bda3f3e` |
| corps de `mes_devis_en_liste` | `d72ad256…` | `dc8a781a677fbbb9f6fd023630a628e2` |

- **Ses verrous** : une simple LECTURE de `devis` la fait renoncer en 5,01 s (55P03), rien d'appliqué ;
  une écriture de fiche pro, une lecture de `devis_suites` ou d'`emetteur` ne la gênent pas.

## 6. L'application d'aujourd'hui (`42323ad`) sur la base migrée

**Elle ne voit rien, et rien ne casse** :

- les 51 essais SQL de `17792f7` joués contre le schéma de 2c-5b : **47 rendent ce qu'ils rendaient**,
  dont 55, 56, 57 et la parité de la validation (115 gestes) ; les 4 rouges sont ceux que le plan
  annonce (49, 49-conditions, 51d, la parité de l'instantané), et chacun par une LISTE seulement ;
- SES fonctions sur les lignes de la base migrée : `rowToDevis` rend le même objet avec et sans les
  trois colonnes (174 devis), et chaque case se lit ;
- si une version existait quand même (elle ne sait pas en faire), elle la montrerait comme un brouillon
  ordinaire. Son seul défaut : OP036 y serait « réessayable », avec la bonne phrase.

## 7. Pas vérifié

- **PostgreSQL 17** : tout est joué sur la 16 ; de la 17, je n'ai lu que les réglages et la forme ;
- **PostgREST** : rôles et jetons simulés par `set local role`, aucun appel par l'API ;
- la vraie migration gardée par son md5 (la mienne est un prototype), et le connecteur ;
- au-delà de 20 000 devis ; plus de trois sessions sur un scénario écrit (au hasard : huit) ;
- à cheval sur le 1er janvier, minuit de Paris (la passation 2 dit que l'essai 58 y rougit deux
  secondes par an) ;
- l'écran et les textes : les deux autres relectures.
