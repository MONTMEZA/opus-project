# L'essai de 2c-5a sur la vraie base — mode d'emploi

Cahier 2c-5 v2, §9.1. Préparé et répété le 28/12/2026 sur HEAD `42323ad`.
**Rien n'a touché la vraie base** : la répétition tourne sur un atelier local
(« Ce qui a été éprouvé », plus bas).

Les scripts refusent de partir vers la vraie base sans QUATRE variables que seul
l'orchestrateur peut poser. Ils n'écrivent rien dans le dépôt, et n'y posent
aucun `.env` : l'application tourne dans un clone, sous `/dev/shm`.

## 1. Ce que l'orchestrateur fait lui-même

| | quoi | par où |
|---|---|---|
| a | **l'accord du propriétaire**, Opus FERMÉ sur les DEUX iPhone (le sien et celui de son frère) jusqu'à la fin de l'étape 6 : une ouverture d'Opus changerait le relevé de fin | la conversation |
| b | la **migration 2c-5a** appliquée et relevée (55 lignes justes) | `docs/travail-2c-5/migration-2c-5a/LISEZ-MOI.md` |
| c | **l'heure** : au moins 90 minutes avant minuit à Paris (`0-avant.mjs` le refuse sinon) — « Aujourd'hui », la veille et les fins de validité se jugent sur UN jour | — |
| d | la **clé publiable** | `SupabaseLecture.get_publishable_keys` → `CLE_PUBLIABLE` ci-dessous, jamais dans le journal ni dans le dépôt |
| e | `releves/1-preuves-siret.sql`, qui réécrit les DEUX preuves SIRET d'essai, et elles seules | `Supabase.execute_sql` (le connecteur d'ÉCRITURE). Elle doit rendre **exactement deux lignes**, `expire_dans` proche de 08:00:00 ; sinon, s'arrêter |
| f | les relevés de départ et de fin, les identifiants, les journaux | `SupabaseLecture`, aux étapes 2 et 6 |
| g | le **contrôle par un second agent** | étape 7 |

## 2. Avant

Les variables ne passent pas d'un appel de l'outil Bash à l'autre : elles vivent
dans un fichier de `/dev/shm`, effacé à la fin.

```bash
( umask 077; cat > /dev/shm/essai2c5a-env.sh <<'FIN'
export ESSAI_CIBLE=vrai ESSAI_ACCORD=oui ESSAI_MIGRATION=appliquee NODE_NO_WARNINGS=1
export CLE_PUBLIABLE='…'
cd /tmp/claude-0/s/356276643999/scratchpad/essai-2c-5a/scripts
FIN
)
. /dev/shm/essai2c5a-env.sh                  # EN TÊTE DE CHAQUE appel Bash, celui-ci compris
node 0-avant.mjs                             # 7 justes ; ne crée rien
node 6-visiteur.mjs                          # PAS 1 : 401 · 42501 ×7 (aucun compte nécessaire)
```

`6-visiteur` se joue en premier : un 404 (PGRST202, PGRST205) voudrait dire que
PostgREST n'a pas rechargé son cache. Attendre une minute, rejouer.

Puis **`releves/2-releve.sql`** (`SupabaseLecture.execute_sql`). Coller la
cellule rendue, telle quelle, dans `journal/releve-depart.json`. Elle doit dire
`voit_les_sessions: true`, `migration_2c5a: true`, `comptes_de_cet_essai: 0`,
`siren_essai_entreprises: 0`, `siren_essai_reserves: 0`. Puis **1.e**.

## 3. Les comptes et les devis

`expo.sh demarrer`, `4-valider` et `8-nav-reponse` peuvent dépasser deux minutes :
donner 600 000 ms à l'outil Bash.

```bash
node 1-comptes.mjs        # A (artisan), B (artisan), P (particulier), à Brest       8 justes
node 2-entreprise.mjs     # A : « Mon entreprise » au régime réel, une cliente       5
node 3-devis.mjs          # D1 30 j · D2 15 j · D3 60 j · D4 30 j · D5 brouillon     22
./expo.sh demarrer        # le clone du HEAD et SON .env ; « l'hôte y est : 1 »
node 4-valider.mjs        # D1 à D4, au navigateur, par « Valider et numéroter »     15
node 5-ranger.mjs         # un PDF inventé pour D1, D2, D3 ; D4 reste à ranger        7
```

`4-valider` prend quatre numéros DEV du compte jetable A, jamais ceux du
propriétaire.

## 4. Les pas 2 à 10

```bash
node 7-liste.mjs              # PAS 2 et 3 : cases, ordre, totaux, `etat`, bande, fin de validité    16 justes
node 8-nav-reponse.mjs        # PAS 4, 5, 7, 8 : noter, changer, retirer, la course, le tardif simulé 34
node 9-refus.mjs              # PAS 6 et 7 par curl : OP035, 42501, note_le périmée, l'ajout tardif   29
node 10-tiers.mjs             # PAS 9 : B et P ; la réponse de D3 reste                                22
node 11-suppression-export.mjs # PAS 10 : D3 supprimé, sa réponse avec ; l'export (54 clés)            11
```

L'ordre compte : `7-liste` veut une table vide, `10` pose la réponse que `11`
emporte.

## 5. Le ménage (PAS 11) — quoi qu'il soit arrivé avant

```bash
node 12-menage.mjs        # P, B, A : preparer_suppression_compte, puis /functions/v1/compte   7 justes
```

Il écrit d'abord `releves/3-fin-identifiants.sql`.

## 6. Après

1. `releves/2-releve.sql` de nouveau → `journal/releve-fin.json`, puis
   `node comparer-releves.mjs` (35 justes).
2. `releves/3-fin-identifiants.sql` (`SupabaseLecture`) : toutes les lignes `juste`.
3. `node controle-journal.mjs` : aucun secret, les comptes, la fenêtre de l'essai.
4. Les journaux, par `SupabaseLecture.query_logs`, avec la fenêtre rendue en 3 :

```sql
-- qui a appelé, combien, combien de refus : « curl » = les scripts, « HeadlessChrome » = le navigateur
select if(position(log_attributes['request.headers.user_agent'],'HeadlessChrome')>0,'navigateur',log_attributes['request.headers.user_agent']) as ua,
       count(*) as n, countIf(toInt32OrZero(log_attributes['response.status_code'])>=400) as refus from logs where source='edge_logs' group by ua order by n desc
-- le temps réel : AUCUNE ligne 101 attendue du navigateur (le relais l'intercepte)
select timestamp, log_attributes['response.status_code'] as s, substring(log_attributes['request.headers.user_agent'],1,60) as ua from logs
 where source='edge_logs' and log_attributes['request.path'] like '/realtime/%' order by timestamp
-- aucune vue comptée
select count(*) from logs where source='edge_logs' and log_attributes['request.path'] like '%enregistrer_vues%' and position(log_attributes['request.headers.user_agent'],'HeadlessChrome')>0
-- les erreurs de PostgreSQL : seulement 42501, OP035, OP027, 23514, 23505
select log_attributes['parsed.sql_state_code'] as code, count(*) as n from logs where source='postgres_logs' and log_attributes['parsed.sql_state_code'] not in ('','00000') group by code
-- la fonction `compte` : aucun « Ménage incomplet »
select timestamp, substring(event_message,1,200) from logs where source='function_logs' and event_message like '%nage incomplet%'
```

5. `./expo.sh arreter` : par SON numéro de groupe ; le clone et le `.env` partent.
6. `rm -rf /dev/shm/essai2c5a /dev/shm/essai2c5a-env.sh` : les mots de passe des
   comptes jetables et la clé. Seulement quand les étapes 1 à 4 sont justes.

Les deux preuves SIRET d'essai restent, pour des adresses supprimées, et
expirent seules : le connecteur refuse un `delete`.

## 7. Le contrôle, par un second agent

Lui donner `journal/`, pas les conclusions. Ce qu'il peut recalculer sans la
base : chaque vérification garde son attendu, son obtenu et leurs empreintes
SHA-256 ; chaque requête, son heure, celle du serveur et son `cf-ray`. Les
requêtes de `devis_suites`, `rangement_du_devis` et `valider_devis` passées par
le navigateur gardent leur corps envoyé et reçu. Lui demander aussi SON relevé
de fin.

## Si un script s'arrête

- **Code 1** : une vérification est fausse, le script est allé au bout. La lire,
  ne pas la rejouer pour la faire passer. Deux causes qui ne sont pas l'application :
  le mandataire (« pas de réponse »), et `p7n.retenue` ci-dessous.
- **Code 3, « ■ ARRÊT »** : il s'est arrêté avant le reste. Une ÉCRITURE sans
  réponse a PU passer : elle n'est jamais renvoyée. Chaque script se rejoue, il
  saute ce qui est fait : `1` les comptes inscrits, `3` les devis posés, `4` les
  devis validés (il relit la base), `5` les documents rangés, `12` les comptes
  supprimés.
- **« une réponse est déjà notée »** : `node 9-refus.mjs vider d1 d2 d3`, puis rejouer.
- **`4-valider` n'aboutit pas à l'écran** (un délai, un appui, pas un refus) : le
  rejouer ; sinon `node 4-valider-par-l-api.mjs d3 d4`, et DIRE au compte rendu
  quels devis n'ont pas été validés par l'écran. L'écran à l'arrêt est dans
  `/dev/shm/essai2c5a/exception-*.png` : à regarder, jamais à garder (ce peut
  être le Fil, donc de vraies publications).
- **`8-nav-reponse`** se rejoue par partie : `noter`, `course`, `tardif`.
  **`p7n.retenue` fausse** : l'autre écriture a mis plus de 8 s à travers le
  mandataire, l'application a donc dit une coupure et non « entre-temps ». C'est
  l'essai qui a raté sa fenêtre : `vider d2`, puis `node 8-nav-reponse.mjs course`.
- **Tout abandonner** : l'étape 5, puis l'étape 6. Jamais un compte laissé.
- **La machine est perdue** : les mots de passe aussi. Les identifiants des
  comptes sont dans `journal/brut/etat.json` s'il a été gardé ; il reste Supabase
  → Authentication → Users (adresses `e2c5a-…@exemple-opus.test`), un geste du
  propriétaire — et les fichiers de l'espace `devis` ne partent pas par là.
- **Rejouer l'essai entier après un ménage** : `rm -rf /dev/shm/essai2c5a`,
  déplacer `journal/`, puis `ESSAI_SUFFIXE=2812b` (toutes les commandes) ET les
  mêmes adresses dans `releves/1-preuves-siret.sql` : `0-avant` compare les deux.

## Ce que cet essai ne peut PAS prouver

- **La validité finie, « Sans suite » et l'accord tardif réel** : une validité
  vaut un jour au moins, et un devis validé ne se vieillit pas. Le pas 8 est
  SIMULÉ : une réponse de `rangement_du_devis` fabriquée au navigateur, dite
  telle au journal ; rien n'est écrit. À écrire ainsi au compte rendu.
- **Minuit** : un seul jour, une seule heure. Ni « Hier », ni `jourChange`.
- **L'iPhone** : la page, le pouce, VoiceOver, et le vrai document (les PDF
  rangés ici sont inventés, envoyés par curl).
- **Le temps réel** : intercepté, jamais transmis — c'est nouveau. Quatre
  essais ont vu des connexions 101 inexpliquées ; si les journaux en montrent encore,
  elles ne viennent pas d'un WebSocket de la page.
- **La file d'écriture** : les brouillons de `3-devis` sont écrits par l'API.

## Ce qui a été éprouvé, sans la vraie base

`local/repeter.sh` joue tout, d'un trait, contre un atelier local : PostgreSQL 16
au `schema.sql` de HEAD, un VRAI PostgREST 12.2.12, l'application du clone, et un
faux serveur pour l'inscription, le stockage et la fonction `compte` (leurs
formes de refus sont celles mesurées sur la vraie base du 07/12 au 23/12).

| | résultat |
|---|---|
| l'essai entier, D1 à D4 validés au navigateur | **228 vérifications justes sur 228**, 3 min 34 s ; le journal est `repetition-locale/` |
| le chemin de secours (`4-valider-par-l-api`) | juste, jusqu'à l'étape 3 |
| `local/contre-epreuves.sh` : la base cassée de 13 façons, l'application de 2 | chacune vue, sous l'identifiant attendu |
| une ligne d'autrui réécrite ; un jeton, un mot de passe dans le journal | vus |
| une validation à la réponse perdue ; une réponse restée ; un ménage en deux fois | repris |
| les cinq façons d'oublier une variable | rien ne part (code 2, ou 1 pour `expo.sh` sans clé) |

**Ce que l'atelier n'a pas** : le vrai GoTrue, le vrai storage-api, la vraie
fonction `compte`, PostgreSQL 17, et la lenteur du mandataire (120 ms par appel
ici). Le chemin HTTPS par le mandataire a été éprouvé sur un hôte public.

L'atelier est arrêté et effacé. Pour le refaire : `local/grappe.sh` attend
PostgREST 12.2.12 (`postgrest-v12.2.12-linux-static-x64.tar.xz`, publié sur
GitHub) dans `/dev/shm/e2c5a/dl/postgrest`.
