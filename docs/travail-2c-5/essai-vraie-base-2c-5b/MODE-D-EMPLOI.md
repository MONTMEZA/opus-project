# L'essai de 2c-5b (« Faire une nouvelle version ») sur la vraie base — mode d'emploi

Préparé et répété le 30/12/2026, répété de nouveau en 2027 ; corrigé et entièrement
rejoué le 02/01/2027 : le lanceur voit désormais une machine qui s'endort, et un
ménage coupé au mauvais moment se répare. **Rien n'a touché la vraie base** : la
répétition tourne sur un atelier local (§ 9). Les outils sont dans
`outils.tar.gz` ; la copie de TRAVAIL, où l'on lance tout, est
`/tmp/claude-0/s/356276643999/scratchpad/essai-2c-5b/` (`W` ci-dessous).

> **Trois comptes jetables, treize pas, 224 vérifications, environ 6 minutes de
> machine sur l'atelier** ; compter le double à travers le mandataire. Ne jamais
> lancer les scripts depuis le dépôt : ils le refusent, un secret y naîtrait.

## 1. Avant de commencer — ce que l'orchestrateur fait lui-même

| | quoi | par où |
|---|---|---|
| a | **l'accord du propriétaire**, Opus FERMÉ sur les DEUX iPhone (le sien, celui de son frère) jusqu'à la fin du § 6 : une seule ouverture change le relevé de fin | la conversation |
| b | la **migration B** (section 58, 24 ordres) appliquée et relevée | `../migration-2c-5b/LISEZ-MOI.md`, gestes 1 à 6 (cet essai est le 7) |
| c | **l'heure** : au moins **90 minutes avant minuit à Paris** (`0-avant` le refuse sinon). L'essai tient dans un seul jour, celui de Paris : les validités, les accords notés et les numéros s'y comptent. Cette machine s'ENDORT parfois des heures sans redémarrer : le lanceur le voit, le dit et le note (§ 8) ; AVANT lui, c'est à vous de lire `date` | — |
| d | la **clé publiable** | `SupabaseLecture.get_publishable_keys`, posée au § 2, jamais dans le journal ni dans le dépôt |
| e | le SQL des **deux preuves SIRET d'essai**, qui ne touche que ces deux lignes | `Supabase.execute_sql` (§ 3) — le seul geste d'écriture hors de l'application |
| f | les relevés de départ et de fin | `SupabaseLecture.execute_sql` (§ 3 et § 6) |
| g | **les journaux du serveur, LE JOUR MÊME** : Supabase ne les garde qu'un jour (le contrôle de 2c-5a est arrivé trop tard) | `SupabaseLecture.query_logs` (§ 7) |
| h | le contrôle du journal par un **second agent**, le jour même | § 7 |

La machine doit porter `node_modules` dans le dépôt (sur une machine neuve :
`npm ci`) et le Chromium de Playwright (`/opt/pw-browsers`). PostgREST et
PostgreSQL ne servent qu'à l'atelier (§ 9).

## 2. Poser les réglages, UNE fois

Ils vivent dans `W/prive/env.sh` (mode 600, hors du dépôt) : ils survivent à un
redémarrage, et `tout.sh fin` les efface. Sans eux, rien ne part.

```bash
W=/tmp/claude-0/s/356276643999/scratchpad/essai-2c-5b
# (si ce dossier a disparu : le recréer et y extraire outils.tar.gz)
( umask 077; mkdir -p $W/prive; cat > $W/prive/env.sh <<'FIN'
export ESSAI_CIBLE=vrai ESSAI_ACCORD=oui ESSAI_MIGRATION=appliquee
export CLE_PUBLIABLE='…'
FIN
)
```

`ESSAI_ACCORD=oui` et `ESSAI_MIGRATION=appliquee` disent deux choses que lui seul
sait : les écrire sans les avoir vérifiées, c'est mentir au garde-fou.

## 3. Le départ

```bash
cd $W && ./scripts/tout.sh avant        # Expo sur un clone du HEAD, puis 7 vérifications ; ne crée rien
```

Donner 600 000 ms à l'outil Bash (le premier paquet d'Expo prend une minute ou deux).

1. **`releves/2-releve.sql`** par `SupabaseLecture.execute_sql`. Coller la cellule
   rendue, telle quelle, dans `W/journal/releve-depart.json` (le JSON seul, ou la
   réponse `[{"releve": …}]` ; les deux se lisent). Elle ne porte que des nombres et
   des empreintes.
2. **`releves/1-preuves-siret.sql`** par `Supabase.execute_sql`. Elle doit rendre
   **exactement deux lignes**, `expire_dans` proche de `08:00:00`, et UNE des deux
   avec `tva_publiee: true` (celle de A : elle évite d'appeler VIES). Zéro ou une
   ligne : s'arrêter, ne rien forcer. Le connecteur demandera sa confirmation.

## 4. L'essai

```bash
cd $W && nohup ./scripts/tout.sh essai > essai.log 2>&1 &      # en arrière-plan : plus de dix minutes possibles
tail -f essai.log                                              # ou : ./scripts/tout.sh etat
```

Il joue dans l'ordre, s'arrête au PREMIER échec, et note ce qui est fait.

| script | le pas | ce qu'il juge | nombre |
|---|---|---|---|
| `0-depart` | — | le relevé de départ : migration B là, aucun compte de cet essai | 3 |
| `5-visiteur` | 1 | `refaire_devis` et le lien, sans compte : 401 · 42501, et la phrase du refus | 4 |
| `1-comptes` | — | A (artisan), B (artisan), P (particulier), à Brest | 8 |
| `2-entreprise` | — | « Mon entreprise » de A, au régime réel ; une fiche client, un lieu de dépôt | 6 |
| `3-devis` | — | R1 à R5 : à eux trois, R1, R2 et R4 remplissent chaque colonne recopiée | 24 |
| `4-valider-ranger` | — | R1 à R4 validés (par l'API) et rangés (des PDF inventés) | 8 |
| `6-nav-r1` | 2, 3, 8 | au navigateur : la confirmation, LA COPIE colonne par colonne et ligne par ligne, les premières écritures d'un téléphone qui RETARDE de trois minutes sur le serveur (aucun OP015), la version VALIDÉE dans la séance où elle est née, la fiche de chacun | 32 |
| `7-nav-r2` | 4 | la réponse PERDUE, le même identifiant redemandé ; la page rechargée ; la mémoire des prix : l'appui recopie le prix ÉCRIT le dernier, pas le prix recopié | 20 |
| `8-api` | 5, 6, 9 | la reprise avec un autre identifiant ; `accepte`, `non_valide`, OP027 (la même phrase pour B, pour P et pour un devis inventé) ; le lien fermé à l'écriture ; la RLS à l'insertion | 42 |
| `9-nav-accepte` | 7 | l'ancien noté accepté : OP036 `ancien_accepte` à l'écran, AUCUN numéro pris ; la note retirée, la même version se valide au rang suivant | 15 |
| `10-nav-deux-offres` | 8 bis | l'ancien noté accepté APRÈS la validation de sa version : dit à trois endroits | 11 |
| `11-blocage` | 10 | P bloque A : OP036 `blocage`, rien d'écrit | 6 |
| `12-nav-suppression` | 11 | l'ancien supprimé : sa version ne bouge pas d'un octet, « (supprimé d'Opus) » ; les DEUX réponses perdues | 22 |
| `13-export` | 12 | 54 clés, les trois colonnes du lien, rien de A chez B ni chez P | 8 |

Les faits « non repris » (bâtiment neuf, « À la signature », urgences) se jugent à
l'ÉCRAN et dans `rangement_du_devis` : `refaire_devis` ne les rend plus.

A prend **six numéros DEV à lui**, sur SON compteur : de `DEV-2027-0001` à
`DEV-2027-0006` en 2027 (les scripts lisent l'année au calendrier de Paris, aucun ne
l'écrit). Ceux du propriétaire ne bougent pas : son compteur est dans les empreintes
du relevé (`devis_compteurs`).

## 5. Le ménage — TOUJOURS, où que l'essai se soit arrêté

```bash
cd $W && ./scripts/tout.sh menage       # 8 vérifications, et le journal contrôlé deux fois (12 et 12)
```

Il contrôle d'abord le journal (les mots de passe y sont cherchés en clair,
pendant qu'ils existent), relit EN BASE tous les identifiants à chercher ensuite —
les versions, que l'application nomme elle-même, comprises —, écrit
`releves/3-fin-identifiants.sql`, puis supprime P, B et A par le chemin de
l'application (`preparer_suppression_compte`, puis la fonction `compte`), et
vérifie que chacun ne se connecte plus : un compte n'est noté « fait » qu'une fois
cette connexion refusée. Un journal en défaut n'arrête jamais le ménage. Relancé, il
reprend compte par compte.

## 6. La fin

1. `releves/2-releve.sql` de nouveau, par `SupabaseLecture` → `W/journal/releve-fin.json`.
2. `releves/3-fin-identifiants.sql`, par `SupabaseLecture` → `W/journal/releve-fin-identifiants.json`.
3. ```bash
   cd $W && ./scripts/tout.sh fin       # 44 vérifications (une par espace du stockage), puis 13
   ```

Il compare la fin au départ valeur par valeur (chaque table comptée, douze
empreintes de lignes, chaque espace du stockage), juge les dix lignes du relevé des
identifiants, contrôle le journal une dernière fois (dont : les 224 vérifications de
la répétition ont TOUTES été jouées, `scripts/attendus.json`), arrête Expo par son
numéro, archive, et **n'efface les secrets que si le ménage est prouvé** ; sinon il
dit ce qui manque et les garde. `journal.fin.sommeils` liste les sommeils de la
machine, s'il y en a eu : au compte rendu. Une ligne `fin.table.siret_limites` ou
`fin.preuves_essai` différente est normale : elle est observée, pas jugée.

Copier `W/livrable/journal.tar.gz` dans ce dossier et le commiter : le journal, les
captures, la preuve du paquet servi (`preuve-paquet.json`), les relevés, le SQL des
identifiants. Jamais `prive/`.

Les deux preuves SIRET d'essai restent, pour des adresses supprimées, et expirent
d'elles-mêmes : le connecteur refuse un `delete`.

## 7. Les journaux du serveur et le second regard, LE JOUR MÊME

La fenêtre est rendue par `journal.fin.fenetre`. Par `SupabaseLecture.query_logs` :

```sql
-- qui a appelé, combien, combien de refus : « curl » = les scripts et le relais du navigateur
select log_attributes['request.headers.user_agent'] as ua, count(*) as n, countIf(toInt32OrZero(log_attributes['response.status_code'])>=400) as refus from logs where source='edge_logs' group by ua order by n desc
-- le temps réel : AUCUNE ligne 101 attendue (le relais intercepte le WebSocket)
select timestamp, log_attributes['response.status_code'] as s, substring(log_attributes['request.headers.user_agent'],1,60) as ua from logs where source='edge_logs' and log_attributes['request.path'] like '/realtime/%' order by timestamp
-- aucune vue comptée
select count(*) from logs where source='edge_logs' and log_attributes['request.path'] like '%enregistrer_vues%'
-- les erreurs de PostgreSQL. Attendu, comme à la répétition : 42501 ×10, OP027 ×6, OP036 ×5, 23505 ×1 — ni OP015, ni OP016, ni 40P01
select log_attributes['parsed.sql_state_code'] as code, count(*) as n from logs where source='postgres_logs' and log_attributes['parsed.sql_state_code'] not in ('','00000') group by code
-- la fonction `compte` : aucun « Ménage incomplet »
select timestamp, substring(event_message,1,200) from logs where source='function_logs' and event_message like '%nage incomplet%'
```

Au second agent, donner `journal.tar.gz`, pas les conclusions. Ce qu'il peut
refaire sans la base : chaque vérification garde ses deux côtés et leurs empreintes ;
chaque ÉCRITURE garde le corps ENVOYÉ (d'un fichier, sa taille et son SHA-256) ;
chaque requête, son heure, celle du serveur et son `cf-ray`. Les 22 règles jugées
par une phrase sont listées (`journal.fin.regles`) : à relire une à une. Lui
demander aussi SON relevé de fin.

## 8. Lire un arrêt, reprendre, abandonner

**`./scripts/tout.sh etat`** dit où l'on en est. Trois codes :

- **1** : une vérification est FAUSSE, le script est allé au bout. La lire d'abord ;
  la rejouer pour qu'elle passe effacerait la question. Expliquée, on reprend par
  `./scripts/tout.sh essai` (il rejoue ce pas, puis la suite). Le journal garde les
  deux verdicts, et le contrôle final les nomme.
- **3, « ■ ARRÊT »** : le script s'est arrêté avant la fin (pas de réponse, une donnée
  absente). « C'est une ÉCRITURE : elle a PU passer » n'est pas grave : chaque pas
  relit la base avant d'écrire.
- **2** : un réglage manque, rien n'est parti.

| ce qu'on lit | ce que c'est |
|---|---|
| `p1.refaire_devis` en **404** (PGRST202) | PostgREST n'a pas rechargé son cache après la migration : attendre une minute, reprendre |
| « inscription de A refusée » | les preuves SIRET n'ont pas été réécrites (§ 3), ou ont expiré (huit heures) : rejouer leur SQL. L'inscription refusée a laissé un **500** au journal (c'est ainsi que le serveur des comptes dit un refus de la base) : `journal.fin.5xx` rougira à la fin, et `fin` rendra 1. C'est attendu : le dire au compte rendu, rien à rejouer |
| « la page de … ne répond pas », « Expo … » | `./scripts/expo.sh arreter`, puis reprendre |
| « le clone n'a pas le code du HEAD du dépôt » | un commit a changé `src/` pendant l'essai : `./scripts/expo.sh arreter`, puis reprendre — et le DIRE au compte rendu |
| « le serveur des comptes demande d'attendre (429) » | l'essai fait une trentaine de connexions, et Supabase les compte par adresse : le script attend une minute et redemande, tout seul. AU NAVIGATEUR (« connexion impossible ») : attendre cinq minutes, reprendre |
| « il reste … minutes avant minuit à Paris », « trop près de minuit » | aucun pas ne part à moins de quinze minutes de minuit (le lanceur le tient). Attendre 0 h 05, puis la même commande ; `0-depart` n'est pas rejoué. Le ménage, lui, ne se refuse jamais |
| `p0.depart.recent` fausse | le relevé de départ a plus de trois heures : refaire les DEUX gestes du § 3 (le relevé, puis les preuves SIRET), et la même commande |
| **« ■■■ L'HEURE A SAUTÉ de … »** | la machine s'est ENDORMIE (le 01/01/2027, de 14 h 48 à 22 h 35 UTC, sans redémarrer). Le pas continue, ou s'arrête sur un jeton périmé (401, « JWT expired ») ou une réponse perdue : **la même commande reprend**. Si A et B n'étaient pas encore nés et que huit heures ont passé, « inscription de A refusée » : rejouer le SQL des preuves (§ 3). Après des HEURES : le dire au propriétaire (Opus reste fermé jusqu'au § 6), et lire les journaux du serveur sans attendre (§ 7 : ils ne vivent qu'un jour). Chaque sommeil est noté dans `journal/sommeils.jsonl`, que le contrôle final liste : à mettre au compte rendu |
| un appui au navigateur qui ne prend pas | l'écran est dans `/dev/shm/essai2c5b/exception-*.png` : à regarder, jamais à garder (ce peut être le Fil, donc de vraies publications). Reprendre |

**Après un redémarrage de la machine** : `/dev/shm` est vide, `W` est resté. Rien à
réparer : `cd $W && ./scripts/tout.sh etat`, puis la MÊME commande (`essai`, `menage`
ou `fin`). Il refait le clone et Expo, saute ce qui est fait, et reprend le pas au
milieu duquel il a été coupé (un devis à moitié écrit est supprimé et refait, une
version déjà validée est reprise à sa fiche, un compte à l'inscription perdue est
retrouvé). Éprouvé en coupant quatorze fois (§ 9).

**Rejouer un seul pas** : `./scripts/tout.sh essai 8-api`. Les pas `6`, `9` et `12`
ne se rejouent pas une fois validés ou supprimés : ils sautent ce qui est fait.

**Tout abandonner** : `./scripts/tout.sh menage`, puis le § 6. Jamais un compte laissé.
`fin` rendra le code 1 (des vérifications manquent), et effacera quand même les
secrets si le ménage est prouvé.

**Rejouer tout l'essai après un ménage** : déplacer `W/journal`, vider
`W/prive/vrai`, choisir un suffixe (`export ESSAI_SUFFIXE=2` dans `prive/env.sh`), et
mettre les MÊMES adresses dans `releves/1-preuves-siret.sql` (`0-avant` compare les
deux).

**`W` lui-même a disparu avec les secrets** — NON ÉPROUVÉ sur la vraie base : les
comptes vivent encore. Leurs adresses sont connues (`e2c5b-…@exemple-opus.test`).
Avec l'accord du propriétaire, donner à ces trois comptes, et à eux seuls, un mot de
passe neuf par `Supabase.execute_sql`
(`update auth.users set encrypted_password = extensions.crypt('…', extensions.gen_salt('bf')) where email like 'e2c5b-%@exemple-opus.test'`,
trois lignes attendues), l'écrire dans `W/prive/vrai/secrets.json`
(`{"A":{"email":"…","mdp":"…"},…}`, mode 600), puis `tout.sh menage`. À défaut :
Supabase → Authentication → Users, un geste du propriétaire — mais les documents de
l'espace `devis` ne partent pas par là.

## 9. Ce qui a été éprouvé, sans la vraie base

L'atelier : un PostgreSQL 16 privé au `schema.sql` de HEAD (aucun port, socket
privée), un VRAI PostgREST 12.2.12, l'application servie par Expo depuis un clone, et
un faux serveur pour les comptes, le stockage et la fonction `compte`.

| | résultat |
|---|---|
| l'essai entier d'un trait, l'orchestrateur joué par `local/repeter.sh` | **224 vérifications justes sur 224**, puis 44 (les relevés) et 13 (le journal) ; 5 min 34 s ; 878 requêtes, dont 148 écritures (le 30/12/2026, avant les corrections : de même) |
| **le même à 0 h 06 à Paris** (le 02/01/2027, encore le 01/01 en UTC), avant les corrections | 224 sur 224, puis 44 et 13. Six numéros, de `DEV-2027-0001` à `DEV-2027-0006` ; les jours sont ceux de Paris (validé le 02/01/2027, valable jusqu'au 16/02/2027). Lancée à 23 h 36 puis à 0 h 05, elle avait été REFUSÉE, comme prévu |
| **minuit, pour CHAQUE pas** (l'horloge du lanceur posée à 23 h 50, 23 h 46, 23 h 45, 23 h 40, 0 h 02 et midi, à Paris) | refusé à 23 h 46 et 23 h 50 (code 3, rien n'est parti), permis aux quatre autres ; le ménage, à 23 h 55, n'est pas refusé. Éprouvé devant le premier pas ; la même ligne garde les treize autres |
| **une machine qui s'ENDORT** (`repeter.sh sommeil`) : les preuves SIRET expirées au départ, puis tout ce qui est local gelé six fois, de 75 à 200 s, avec des jetons de deux minutes et demie | 23 min. Preuves expirées : aucun compte ne naît, code 3. Six sommeils vus, dits et notés ; trois arrêts sur « JWT expired » et un ménage coupé, chaque fois repris par la MÊME commande ; les 224 vérifications jouées, les relevés 44 sur 44, le journal 12 sur 13 — le seul défaut nommé est le 500 des preuves expirées (§ 8). La première fois, elle a trouvé un défaut des outils : endormi entre la suppression d'un compte et la preuve qu'il ne se connecte plus, le ménage notait ce compte « fait », et le relancer ne réparait rien |
| **les deux relevés, et les cinq requêtes du § 7, sur la VRAIE base**, en lecture seule (01/01/2027) | tous passent par `SupabaseLecture` ; la cellule collée telle quelle se lit (`0-depart` : 3 sur 3, une fois `migration_2c5b` vraie — elle est fausse tant que la migration B n'est pas posée). Aucun compte `e2c5b-…`, les deux SIREN fictifs libres, et les **deux preuves SIRET d'essai sont là**, expirées, l'une avec un n° de TVA publié |
| **quatorze coupures** (`repeter.sh coupures`) : le lanceur, le navigateur et Expo tués, `/dev/shm` vidé, au milieu de neuf pas et du ménage | tout reprend ; les 224 vérifications ont TOUTES été jouées ; 10 min 54 s (le 30/12/2026 et le 01/01/2027 : de même) |
| deux abandons : les preuves SIRET oubliées ; l'essai arrêté au milieu des devis | le ménage prouvé, les secrets effacés, le code 1 |
| **la base cassée de 25 façons** (`contre-epreuves.sh base`) | chacune vue, sous l'identifiant attendu |
| **l'application cassée de 5 façons** (`… application`) | chacune vue, sous l'identifiant attendu (une première passe en avait vu quatre : l'atelier avait rendu un 503 juste après une remise en état, `local/photo.sh` attend maintenant de vraies lectures) |
| le journal abîmé de 8 façons (`… journal`) | chacune vue |
| un réglage absent ou faux (sept façons), les scripts lancés depuis le dépôt — rejoué SANS réseau | code 2, rien ne part |

Sauf mention contraire, chaque ligne est du 02/01/2027, avec les outils de cette
archive : tout a été rejoué après la correction du lanceur et du ménage.

Trois vérifications étaient AVEUGLES, et ce sont les contre-épreuves qui l'ont dit :
la RLS à l'insertion (une ligne relue est refusée par la règle de LECTURE, avec la même
phrase : l'essai n'en relit plus) ; `refaire_devis` ouverte à un visiteur (le même code
venait de la table qu'elle lit : la phrase est jugée) ; l'horloge du brouillon (à
l'heure, rien ne se voit : le téléphone du pas 3 retarde de trois minutes).

**Ce que l'atelier n'a pas** : le vrai GoTrue, le vrai storage-api, la vraie fonction
`compte`, PostgreSQL 17, et la lenteur du mandataire (120 ms par appel ici). Les
formes de leurs refus sont celles mesurées sur la vraie base du 07/12 au 28/12.

Pour le refaire : PostgREST 12.2.12
(`https://github.com/PostgREST/postgrest/releases/download/v12.2.12/postgrest-v12.2.12-linux-static-x86-64.tar.xz`,
SHA-256 du programme
`16dbc82fd830db6a28a03231ec99fcd28139fd4558bebe402586d9534376cec1` ; une copie a
survécu dans `/tmp/claude-0/s/356276643999/scratchpad/dl/ex/postgrest`) dans
`/dev/shm/e2c5b/dl/postgrest`, exécutable, puis
`./local/repeter.sh`, `… coupures`, `… sommeil`, `… abandon1`, `… abandon2`, puis
`./local/contre-epreuves.sh preparer`, `journal`, `base`, `application`.

## 10. Ce que cet essai ne peut PAS prouver — à écrire au compte rendu

- **une validité finie** (« À modifier » qui passe en « Sans suite », une version d'un
  devis dont l'offre est finie) : une validité vaut un jour au moins ;
- **deux appels vraiment simultanés**, et **la suppression du compte pendant la
  copie** : tenus par les procédures SQL à deux sessions, pas ici ;
- **un devis lié à une URGENCE** (`sos_request_id`) : la seule colonne recopiée
  qu'aucun devis ne remplit (`c3.remplies` le dit) ;
- **`lien_autre` et `demande_pleine`** : tenus par l'essai SQL de la section 58 ;
- **le passage de minuit et celui de l'année** ;
- **l'iPhone** : le pouce, VoiceOver, et le vrai PDF (ceux de l'essai sont inventés,
  envoyés par curl) ;
- **les montants à la validation de R1 à R4** : validés par l'API, pas par l'écran —
  l'écran valide les deux VERSIONS.
