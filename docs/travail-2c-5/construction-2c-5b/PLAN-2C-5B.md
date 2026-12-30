# 2c-5b — LE PLAN QUE SUIVENT LES CONSTRUCTEURS (« Faire une nouvelle version »)

Écrit le 29/12/2026, à `0522976`. **Rien n'est construit.** Ce plan CORRIGE le cahier v2
(`../6-cahier-v2.md`) et tranche entre les trois préparations de ce dossier, citées **P1** (la
base), **P2** (l'écran), **P3** (les contrôles). En cas de désaccord : ce plan, puis P1/P2/P3, puis
le cahier. **MESURÉ** : joué, sur une grappe PostgreSQL 16 privée et un clone, arrêtés depuis.
**LU** : `fichier:ligne` d'aujourd'hui. **DÉDUIT** : ni l'un ni l'autre.

Les règles qui ne bougent pas : l'ancien devis ne change JAMAIS ; le nouveau numéro vient de SA
validation ; aucune page ne change (jamais `--figer` de l'aperçu) ; aucune fonction
`security definer` ; une liste fermée se change EN LE DISANT dans le commit ; chaque étape est verte
et poussée SEULE (un rouge sur GitHub envoie un e-mail au propriétaire) ; le titre de chaque commit,
jusqu'à la migration B, porte « NE PAS FAIRE git pull AVANT LA MIGRATION B ».

## 1. Ce qui change par rapport au cahier

| n° | le cahier | ce qui est vrai | la preuve |
|---|---|---|---|
| C1 | `refaire_devis` lit l'ancien sans verrou (§4.6) | l'ancien supprimé pendant la copie laisse une version à **0 ligne** : le tenir `for key share` | MESURÉ deux fois (P1 §4.3 ; ici, contre-épreuve sans le verrou) |
| C2 | rien sur le départ du compte | verrouiller l'ancien crée un interblocage avec `preparer_suppression_compte()` (**40P01**) : prendre d'abord la fiche `for key share`, comme `valider_devis` | MESURÉ deux fois. Précision : sans AUCUN des deux verrous, pas d'interblocage ; c'est le verrou de C1 qui rend celui-ci nécessaire |
| C3 | OP017 devient OP036 `demande_pleine` | au 20e devis d'une demande, un double appui serait refusé à tort : relire la version existante AVANT tout refus rattrapé | MESURÉ (P1 §4.3 ; ici, avec le SQL final) |
| C4 | `chantier_neuf_conso` et `acompte_a_la_signature` remis à vide (T22) | un `false` choisi (« Dès le 8e jour ») change la page d'un client « pour son entreprise » : `nullif(x, true)`, seul « Oui » s'efface | LU `src/lib/document-devis.js:954-963` ; MESURÉ |
| C5 | `refaire_devis` rend `{ id, existante, neuf_non_recopie, urgences_retirees, signature_retiree }` | elle rend **`{ id, statut, existante }`**. Les faits « non repris » se lisent dans `rangement_du_devis(version)`, clé neuve **`ancien`**, à CHAQUE ouverture du brouillon | §1.1 ci-dessous |
| C6 | tout en section 49 | les corps nomment `devis_suites` (57.2) : colonnes, contrainte, index, droit EN PLACE en 49 ; déclencheur et fonction en **section 58**, entre la 57 et l'export (42) | LU ; schéma rejoué deux fois, 0 erreur (MESURÉ) |
| C7 | essais 49, 49-conditions, 51d inchangés ; parité de l'instantané intacte jusqu'à 2c-5c | **4 entrées rouges sur 51** : 49, 49-conditions, 51d (L1 bis), `parite-cas-instantane` ; 55, 56, 57, suppression-compte verts | MESURÉ ici (`jouer-essais-sql.mjs`, code 1) et par P1 |
| C8 | la parité de la remise ne bouge pas | elle rougit dès que `rowToDevis` lit les trois colonnes, ce que `verifier-devis` exige | MESURÉ (P3 §3.2) |
| C9 | `FIGES` `{39, 11, 3}` | **`{39, 12, 3}`**, 54 entrées : une SECONDE procédure, sans laquelle C1 et C2 passeraient au vert | DÉDUIT de C1, C2 ; P3 §6.1 (B9, B10 verts dans la parité) |
| C10 | OP036 `blocage` nomme « un blocage » | OP020 et OP031 évitent EXPRÈS de le nommer : la phrase d'OP031, adaptée | LU `schema.sql:2590`, `20044` |
| C11 | `versionCorps`, une forme | faux sur une validité finie et sur un devis noté refusé : trois formes, la règle de `phraseDeLaSuppression` | LU `src/lib/reponse-devis.js:612` |
| C12 | « La page … dira qu’elle fait suite » (Q5 = A) et la clé `faitSuite` | la page ne le dira qu'en 2c-5c : **ni l'un ni l'autre en 2c-5b** | LU §3.4 du cahier |
| C13 | « 2 lignes … ne sont pas reprises » | les lignes SONT copiées, seule leur marque ne l'est pas | MESURÉ (la copie) |
| C14 | la ligne « version » de la carte, appuyable, 44 points, « — l’ouvrir » | elle pousse « Envoyer à votre client » sous la barre à 320 × 568 (475-519, la barre à 499) : une ligne COURTE, sans appui ; le bouton du bas est la seule porte | MESURÉ (P2 §2.2) ; ECRAN-7, T34 |
| C15 | le composant dans `ReponseDuDevis.js` | 2c-5a.k y refuse `FeuilleBas` et `<Modal` : un fichier neuf, `src/components/VersionDuDevis.js` | LU `scripts/verifier-devis.mjs:25768` |
| C16 | la fiche d'une version validée s'ouvre depuis celle de l'ancienne | `<FicheDevisValide>` n'a pas de `key` : l'échec, « à ranger » forcé et le mode de la réponse de l'ancienne resteraient | LU `src/OpusApp.js:6015` |
| C17 | OP036 est un refus définitif (§4.10) | aujourd'hui NON, et deux vérifications l'exigent ainsi, exprès : les retourner. Une fois définitif, la chaîne rend bien la phrase de la base et « Revenir au devis » | MESURÉ (`estUnRefusDefinitif` : `false`) ; LU `erreurs.js:677`, `verifier-devis.mjs:10651`, `25461`, `validation-devis.js:406-443` |
| C18 | rien sur la suppression d'une version | « Rien n’avait été envoyé au client. » trompe qui a envoyé l'ANCIEN ; et l'appel est figé dans un contrôle qu'aucune préparation n'a vu | LU `src/lib/postes.js:1209`, `scripts/verifier-postes.mjs:3166-3180` |
| C19 | rien sur le 1er janvier | `mesure-devis` écrit `DEV-2026-0001` à `0005` en dur : ses sections 4a, 4b, 2c-4b et 2c-5a rougiront dès le 02/01/2027, sans qu'une ligne ait changé | MESURÉ (P3 §3.5) |
| C20 | §6 : rien sur les colonnes nommées par le texte | `verifier-legal` exige, dès que `schema.sql` porte `remplace_numero`, que la collecte la nomme ; or le texte vient à l'étape 6 : une liste d'attente, comme `NOMMEES_QUAND_ON_VALIDERA` (2c-3b-1) | MESURÉ (2 rouges sur le clone) |

### 1.1 Le désaccord entre P1 et P2, tranché par la mesure

P1 rend les faits « non repris » dans la réponse de `refaire_devis` ; P2 les veut dans
`fait_suite_a`, dans la fiche ET dans la liste. À 5 000 devis dont 1 000 versions et 36 000 lignes
(MESURÉ) :

| où vivent les faits | `mes_devis_en_liste` |
|---|---|
| nulle part dans la liste | 81 à 96 ms |
| dans la liste (P2) | **216 à 247 ms** |
| dans `rangement_du_devis` seulement | 86 à 96 ms ; la fiche, 11 à 14 ms |

**Décidé** : la clé `ancien` vit dans `rangement_du_devis` SEULE, et seulement quand le devis est
une nouvelle version dont l'ancien existe encore. P2 a raison sur le fond (rendus par un seul appel,
les faits se perdent à la première coupure, à la réouverture et sur un second appareil) ; la liste
n'en a pas besoin. L'essai 57 reste vert : il n'a aucune version (MESURÉ) ; l'essai neuf compare
`rangement_du_devis(x) - 'ancien'` à la liste (59 sur 59, MESURÉ).

## 2. Les sept étapes

Avant CHAQUE commit : `npm run verifier` (code 0), le linter à 32 ; pour les étapes 1, 2 et 4,
`npm run essais-sql -- --comme-github` ; après un commit qui touche `src/`, le poids (`--clear`,
`TMPDIR` sous `/dev/shm`, le même à chaque fois). Chaque vérification neuve est ÉPROUVÉE dans un
clone sous `/dev/shm` : le défaut remis, elle rougit ; jamais jugée au code de sortie seul ni au
linter.

### Étape 1 — la base

**`supabase/schema.sql`** : P1 §2.1 tel quel ; P1 §2.2 et §2.3, avec QUATRE retouches :

1. la fin de `refaire_devis` (le commentaire « 7. » compris) devient :

```sql
  -- 7. Ce que l'ancien avait et que la nouvelle n'a pas se lit dans
  --    `rangement_du_devis` (clé `ancien`), à chaque ouverture : pas ici.
  select jsonb_build_object('id', n.id, 'statut', n.statut, 'existante', v_existante)
    into v_rendu from public.devis n where n.id = v_version;
  return v_rendu;
```

2. les phrases `demande_pleine` et `blocage` : celles du §3.2 ;
3. dans `rangement_du_devis` SEULE : `left join public.devis_suites sa on sa.devis_id = a.id`, et,
   collé après la parenthèse qui ferme `rangement_de(…)` :

```sql
         || case when a.id is null then '{}'::jsonb else
              jsonb_build_object('ancien', jsonb_build_object(
                'accepte',   sa.suite is not distinct from 'accepte',
                'neuf',      a.chantier_neuf_conso is true,
                'signature', a.acompte_a_la_signature is true,
                'urgences',  (select count(*) from public.devis_lignes l where l.devis_id = a.id and l.urgence))) end
```

4. un `comment on function` pour chacune des deux fonctions neuves.

`fait_suite_a` reste `{ id, numero, jour, existe }`, sans `accepte` (P1 §2.4 n'est pas pris : c'est
`ancien` qui le porte). Tout ce SQL a tourné : copie exacte, second appel (autre identifiant, même
version), `true` vidé et `false` gardé, OP036 `ancien_accepte` avec sa phrase, ancien supprimé,
liste = fiche ; et, à deux sessions, le double appui à 19 devis, l'ancien puis le compte supprimés
pendant la copie (MESURÉ).

**Le JavaScript minimal, dans le MÊME commit** (sans lui, `verifier-devis` est rouge) : `rowToDevis`
(`src/lib/devis.js:1984`) gagne `remplaceId`, `remplaceNumero`, `remplaceJour`, HORS de
`CHAMPS_DEVIS` ; `CONTRAINTES_DEVIS` (l. 239) gagne `devis_remplace_check` à sa place alphabétique ;
`MESSAGES_CONTRAINTE` : « Un devis n’est pas sa propre nouvelle version. ».

**Les fichiers engendrés** : `cas-instantane.json` (trois clés vides de plus, aucun autre écart) ;
`cas-remise.json` (idem) ; dans `verifier-apercu`, les trois noms entrent dans
`AJOUTS_VIDES_DES_LECTURES_INSTANTANE` (l. 477 ; son compte 4 devient 7, l. 12960) et
`AJOUTS_VIDES_DES_CAS_REMISE` (l. 467). Aucun `--figer` de page.

**Les essais à refiger** (l'attendu ÉCRIT d'abord, puis `--figer <essai>`) : 49 (55 colonnes ;
`check_attendu_46` devient 47 ; 27 a : 15 fonctions ; 27 f : neuf déclencheurs), 49-conditions
(`remplace_id` : `insert` seul), 51d L1 bis (dix fonctions `invoker` : `refaire_devis` ne lit que
`professional_profiles.id`, une colonne ouverte), la parité de l'instantané.

**Les listes fermées** (MESURÉ sur le clone, base seule : `verifier-devis` 17 rouges,
`verifier-legal` 2, `verifier-lectures` 1 ; le détail ligne à ligne : P3 §1). `verifier.mjs` n'en
montre que six : lancer `verifier-devis` seul. En plus, `verifier-legal` : `remplace_id` dans
`TECHNIQUES_DEVIS` ; `remplace_numero` et `remplace_jour` dans une liste d'attente
`NOMMEES_AVEC_LA_VERSION`, qui exige que la phrase n'y soit PAS encore, et que l'étape 6 VIDE.

**À écrire, dans ce commit** (P3 §5) :

| nom | ce qu'elle tient |
|---|---|
| 5b.c | `refaire_devis`, `tient_la_version_du_devis` ENTIÈRES dans `FORMES_57` (l. 26147) ; `rangement_du_devis` et la liste recopiées |
| 5b.d | en entier, lus dans `schema.sql` : la contrainte, l'index (UNIQUE et PARTIEL), le droit `insert` sans `update`, le `revoke … from public, anon` de `refaire_devis` — aucun contrôle ne voit aujourd'hui ce `revoke` retiré (MESURÉ, P3 B12) |
| 5b.e | chaque colonne de `devis` (55) et de `devis_lignes` (18), lue dans `schema.sql`, est classée : copiée, remise, jamais, posée par la base ; la liste nommée de l'`insert` égale la classe « copiée » + « remise » (P1 §3) |

### Étape 2 — les essais SQL

- **`supabase/essais-section-58.sql`** (le cahier disait `49-refaire`) : DEUX anciens dont CHAQUE
  colonne porte une valeur différente de son défaut et de ses voisines (réduction et acompte en %,
  puis en euros ; `true`, puis `false`), comparés colonne par colonne depuis le CATALOGUE ; des
  `ordre` égaux aux `id` rangés à l'envers ; `remis_le` à 23 h 30 UTC, l'hiver ET l'été ; les six
  détails d'OP036, chacun sans aucune ligne laissée ; OP027 pour B et pour un devis inventé (la même
  phrase) ; `remplace_numero` écrit par l'API (42501) et le lien changé en modification ; la seconde
  garde par `valider_devis` ; l'ancien supprimé ; la chaîne de trois ; les cases (P1 §4.5) ; le
  catalogue (`anon`, `invoker`, déclencheur fermé) ; liste = fiche − `ancien` ; une enveloppe
  `security definer` créée et annulée ; des contre-épreuves DÉRIVÉES par `pg_get_functiondef`. Le
  compte des refus annoncé dans l'en-tête.
- Aucun numéro ni aucune date de l'année en cours en clair (`DEV-AAAA-`, le modèle des oracles 55 à
  57) ; des dates PASSÉES, ou 2099.
- **Deux procédures** : `refaire-deux-fois` (sur une demande à 19 devis) et
  `refaire-contre-suppression` (l'ancien, puis le compte). Le témoin qui élargit la fenêtre se pose
  AVANT l'insertion : après, l'interblocage ne se reproduit pas (MESURÉ).
- Listes fermées : celle de `jouer-essais-sql.mjs` ; `FIGES` (`verifier-atelier.mjs:520`)
  `{39, 12, 3}` ; `verifier-juge-sql` : `jouerProcedure` et `NOMS_DES_PROCEDURES`, figés entiers.

### Étape 3 — fonctions pures, API, erreurs, démonstration

**D'ABORD, C19** : les numéros de `mesure-devis` (l. 11424-12555) lus dans les graines
(`fabriquerDevisValidesDemo`, déjà importé), comme `ANNEE_PASSEE_4A`.

**`src/lib/reponse-devis.js`** (pur ; les textes du §3) :

| fonction | la règle, dans cet ordre |
|---|---|
| `boutonDeLaVersion(rangement)` | pas lu, ou brouillon : `null` · une version existe, **même si l'ancien est noté accepté** : `ouvrir` · noté accepté : `pasDeVersion` · tout le reste, « à ranger » compris : `faire` |
| `corpsDeLaVersion(rangement)` | les trois formes du §3.1 ; « court encore » se juge avec `rangement.jour`, jamais l'horloge |
| `ligneDeLaVersion(rangement)` | la ligne courte de la fiche, ou `null` |
| `phrasesDeLaVersion({ devis, lignes, rangement })` | `versionDe` (ou `versionDeSupprime` si et seulement si la base a rendu `existe: false`), puis celles d'`ancien` ; chacune se TAIT quand la réponse n'est plus VIDE (un « Non » est une réponse), et `urgencesRetirees` dès qu'une ligne est urgente |
| `issueDeLaVersion({ data, error })` | un `id` lisible : `{ ok, id, statut, existante }` · OP036, OP027 : `definitif`, la phrase de la base, `nouveauDevis` vrai pour `lien_autre`, `demande_pleine`, `accepte` · PGRST202 et 42883 : `versionBasePasPrete` (`messageClair` rendrait l'anglais : MESURÉ) · une coupure, un délai, un `id` illisible : `coupure`, jamais « rien n’a été préparé » |
| `mentionDeLaCarte` | le tableau de P2 §8.1 |

- **`src/lib/erreurs.js`** : `REFUS_NOUVELLE_VERSION`, un objet À PART (`REFUS_REPONSE` est comparé
  clé par clé) ; `36` dans `estUnRefusDefinitif`.
- **`src/lib/api.js`** : `faireUneNouvelleVersion(devisId, nouveauId)`, au modèle de
  `validerDevisSupabase` (`rpc('refaire_devis', …)`, 20 s, annulable, jamais d'exception ; 500
  lignes : 1,1 à 1,35 s, P1 §4.7).
- **`src/lib/devis.js`** : `mention` dans `libelleCarteDevis` (l. 4184), comme dans
  `libelleCarteDevisValide` (sinon VoiceOver ne la dit pas).
- **`src/data/devis-demo.js`** : `refaire` (l'existante d'abord ; OP027 ; `non_valide` ; `accepte` ;
  les liens ; rien de gardé après un refus) ; `valider` refuse `ancien_accepte` AVANT
  `prendreUnRang` ; `rangementDuDevisDe` passe les deux liens et `ancien`. **Les graines** : une
  version en brouillon de la graine « à modifier » (0032 de l'an dernier), et une paire validée de
  l'an dernier (0034, 0035 ; la prochaine validation garde son rang).
- **Les vérifications** : 5b.a (chaque texte écrit en toutes lettres), 5b.f (chaque issue), 5b.g
  (chaque règle : le dernier jour et le lendemain dans trois fuseaux ; refusé ; 0, 1 et 2 urgences ;
  `true`, `false` et vide ; pas lu ; supprimé), 5b.j (la constante d'`erreurs.js` et les SIX levées
  de la section 58 égales, octet pour octet, trois par fonction). À retourner :
  `verifier-devis.mjs:10651` (OP036 passe dans `definitifs2c3b`) et `25461` ; OP037 reste le premier
  code non décidé. `verifier-legal` : `CLES_DE_LA_REPONSE` (57) et « 86 + 4 + 6 » (l. 5461-5488),
  les phrases d'OP036 dans `TEXTES_2C5`. Les nombres des graines : `verifier-devis` 18449-18545,
  `mesure-devis`, `verifier-demo`, `MARQUES_DE_DEVELOPPEMENT` de `lire-exports`.

### Étape 4 — la parité

- `generer-cas-validation.mjs` : 115 gestes, plus les quarante de l'annexe de P3, plus DEUX qu'elle
  nomme manquants (un ancien refusé, et un ancien accepté, qui ont une version). **Écart avec P3** :
  la réponse de `refaire_devis` ne porte plus les faits « non repris » ; chaque geste qui les
  jugeait lit `ancien` dans le rangement de la version, à la création ET après le second appel.
- `rangementRelatif` (l. 694) ET son jumeau `rangementRelatifV` (`verifier-devis.mjs:18230`)
  réduisent `version_plus_recente` et `fait_suite_a` : identifiant symbolique, `DEV-AAAA-nnnn`, jour
  relatif. Les rangs vont à sept (l. 843 ; 18390).
- `ancien_accepte` se joue sur un devis validé DANS la suite : sinon le générateur s'arrête en
  janvier.
- **La couverture dite** : chaque détail d'OP036 joué, sauf `lien_autre` et `demande_pleine`, tenus
  par l'essai 58, et le générateur l'écrit ; chaque couple (case de l'ancien × état de la version) ;
  le refus `ancien_accepte` ne consomme aucun rang.
- Ne pas toucher aux trois morceaux que `verifier-juge-sql` fige (l. 522-534). Puis
  `--figer parite-cas-validation`, et relire le diff.

### Étape 5 — l'écran

- **`src/components/VersionDuDevis.js`** (neuf, ajouté aux fichiers du module,
  `verifier-devis.mjs:1324`) : `LigneDeLaVersion` et `BoutonDeLaVersion`, qui tient SON état : la
  `FeuilleBas` de confirmation, gardée OUVERTE pendant l'appel (croix et voile inertes), l'échec,
  « Réessayer » ou « Nouveau devis ».
- **`FicheDevisValide.js`** : un import, le JSX, `onFaireUneVersion`, `onOuvrirLaVersion`,
  `onNouveauDevis`, `disabled={occupee}`. **Aucun effet, aucun `api.<nom>` de plus.** L'ordre :
  « Envoyer », « Rouvrir », « Noter », la version, « Supprimer » ; sur un devis « à modifier », la
  version juste après « Envoyer ». Aucun bouton ne pousse « Envoyer » (MESURÉ, P2 §2.2).
- **`OpusApp.js`** : `faireUneNouvelleVersion`, au modèle d'`ecrireLaReponse` (l. 4831-4906) :
  `VERROU_DES_DEVIS`, rendu dans un `finally` ; l'identifiant gardé dans une référence (l'ancien
  vers l'identifiant) jusqu'à la réussite, un refus définitif, ou la suppression de ce brouillon ;
  après une coupure, un second appel avec LE MÊME, puis `versionCoupure` et la relecture du
  rangement ; fiche quittée : rien ne s'ouvre, `versionPrete` en bandeau ; « Mes devis » relu.
  L'ouverture par la porte unique, `ouvrirUnDevis({ id, statut }, origineDevis)` : une version peut
  être déjà validée. `key` sur la fiche (C16).
- **`SaisieDevisScreen.js`** : `remplaceId` présent, elle relit `api.rangementDuDevis(id)` ; un bloc
  dans `EnteteDevis`, sous le bandeau et au-dessus de `ligneRemise`, absent d'un brouillon
  ordinaire. Lecture ratée : `versionDe` seul, jamais « supprimé ». Le brouillon passe TOUJOURS par
  `api.unDevis` : un téléphone qui n'a pas relu l'horloge reçoit OP015 (MESURÉ, P1).
- **`postes.js`** : `phraseSuppressionDuBrouillon({ …, debut })`, un argument facultatif qui
  remplace la première phrase ; la phrase des postes reste derrière. `verifier-postes.mjs:3178` se
  change en le disant ; l'écriture sans `debut` rend la phrase d'aujourd'hui.
- **`DevisScreen.js`** (vers l. 335) : la mention aussi sur un brouillon. **`ReponseDuDevis.js`** :
  UNE ligne de texte sous « Accepté » (`accepteAvecVersion`, près de `oral`, l. 379), rien d'autre.
- **Les vérifications** : 5b.h (le VRAI corps du geste, pris dans l'arbre et exécuté : fiche
  quittée, double coupure, même identifiant, verrou rendu à chaque issue, aucun `new Date(`), 5b.i
  (`VersionDuDevis.js` figé ENTIER ; la `key`), 5b.l (la chaîne de validation, faite tourner avec
  OP036). Formes recopiées en le disant : B.4 ter, D.7, 4b.19 (les imports de la fiche). Si 2c-5a.k
  à .o, .u ou .v rougissent, c'est la réponse notée qu'on a touchée : revenir en arrière.
- **`mesure-devis`**, section « 2c-5b », à 320 × 568 et 393 × 852, attendus écrits : les trois
  formes de la confirmation ; les phrases, et celle qui se tait ; la version VALIDÉE dans la séance
  où elle naît (la famille « il manque devisId ») ; la réponse perdue puis reprise ; d'une fiche à
  l'autre, aucun reste.

### Étape 6 — les textes légaux

- **La CGU « Vos devis »** (`src/data/legal.js`, entre « … au-delà de votre compte. », l. 1815, et
  « Avec « Envoyer à votre client »… », qui reste la dernière), approuvée le 29/12, mot pour mot :

  > « Faire une nouvelle version » prépare un nouveau brouillon à partir d’un
  > devis validé : il prend un nouveau numéro quand vous le validez, et l’ancien
  > devis ne change pas ; tant qu’il est valable, votre client, s’il l’a déjà,
  > peut encore l’accepter.

- **« Ce que nous collectons »** (l. 2329), avant le point final, la phrase reste UNE : « …et, pour
  une nouvelle version, le numéro et la date du devis auquel elle fait suite. »
- **`VERSION`** (l. 32, `'2026-12-27'`) : la date du commit, jamais plus tard ; un bloc d'historique
  neuf (P3 §2.3 : ses mots exigés, « LA MÊME LIMITE » comprise), celui de 2c-5a intact.
- **`verifier-legal`** : les douze vérifications de P3 §2.4 ; la liste d'attente de l'étape 1
  VIDÉE ; une section « Étape 2c-5b » (la phrase égale à la citation de `../8-reponses.md`, dont les
  titres ne se renomment plus ; le nom du bouton cité par la CGU égal à la clé `faireVersion`).
  `PERMISES_2C5` ne gagne RIEN (MESURÉ).

### Étape 7 — les contrôles restants, la vérification d'ensemble

- `verifier-etats` : le bloc d'OP036. `lire-exports` : « Préparer la nouvelle version » dans
  `ORACLES_UTF16` (AVEC un accent : « Faire une nouvelle version » n'en a pas, Hermes la range
  autrement, et elle ne serait jamais trouvée).
- Tout rejouer : `npm run verifier`, `essais-sql --comme-github`, les quatre exports et
  `lire-exports`, `mesure-devis` COMPLET, puis les contrôles et les essais sous `faketime` au 02/01
  et au 20/01/2027.
- Le banc de P3 §6 (64 sabotages ; S44 est une mutation équivalente, à remplacer comme elle le dit ;
  B4 et B14 se jugent désormais sur `ancien` et sur `statut`), en clones ; UNE relecture, un
  contradicteur par constat ; seul un défaut qui perd des données, affiche du faux ou touche à la
  sécurité relance un tour.

## 3. Les textes, à montrer au propriétaire avec le compte rendu

Les 41 textes de ce paragraphe et des étapes 1 et 6 (sauf la CGU, jugée par P3) passent la VRAIE
règle de vocabulaire de `verifier-legal` : aucun refus, le témoin refusé (MESURÉ ; le script : P3
§6.5). `%` est rempli par la base ou par `remplir`.

### 3.1 À l'écran (`TEXTES_DE_LA_REPONSE`)

| clé | quand | texte |
|---|---|---|
| `faireVersion` · `ouvrirVersion` | le bouton | « Faire une nouvelle version » · « Ouvrir la nouvelle version » |
| `pasDeVersion` | noté accepté, sans version | « Noté accepté : pour des travaux en plus, faites un nouveau devis. » |
| `versionTitre` | la confirmation | « Faire une nouvelle version de ce devis ? » |
| `versionCorps` | toujours | « Opus prépare un brouillon avec les mêmes lignes et les mêmes conditions ; si une réponse n’est pas reprise, il vous le dit en haut du brouillon. Vous le modifiez, puis vous le validez : il aura un nouveau numéro, et la date de ce jour-là. » |
| `versionCorpsCourt` | + la validité court, pas refusé | « Ce devis-ci ne change pas : si votre client l’a déjà, il peut encore l’accepter jusqu’au %, et vous restez tenu par lui. » |
| `versionCorpsFini` | + la validité finie | « Ce devis-ci ne change pas ; il était valable jusqu’au %. » (« finie depuis le » serait faux : ce jour-là comptait encore) |
| `versionCorpsSimple` | + refusé, ou fin illisible | « Ce devis-ci ne change pas. » |
| `versionOui` · `versionAttente` | la feuille | « Préparer la nouvelle version » · « Préparation de la nouvelle version… » |
| `versionCoupure` | deux coupures | « Opus ne sait pas si la nouvelle version a été préparée : vérifiez votre réseau, puis réessayez. Elle ne sera pas préparée deux fois. » |
| `versionPrete` | fiche quittée | « La nouvelle version est prête : elle est dans vos brouillons. » |
| `versionBasePasPrete` | la base sans la migration | « La base d’Opus n’est pas encore prête pour les nouvelles versions : rien n’a été préparé. » |
| `versionIdentifiant` | aucun identifiant | « Cet appareil ne sait pas préparer une nouvelle version : mettez Opus à jour. Rien n’a été préparé. » |
| `plusRecente` · `enCours` | la ligne de la fiche, sans appui | « Une version plus récente existe. » · « Nouvelle version en cours. » |
| `numeroDeLaVersion` | au-dessus du bouton, version validée | « %, validée le %. » |
| `faitSuiteAu` · `faitSuiteSupprime` | la fiche d'une version validée | « Fait suite au n° % du %. » · « Fait suite au n° % (supprimé). » |
| `versionDe` · `versionDeSupprime` | en haut du brouillon | « Nouvelle version du devis n° % du %. » · « Nouvelle version du devis n° % du % (supprimé d’Opus). » |
| `versionBloquee` | l'ancien est noté accepté | « Le devis n° % est noté accepté : tant qu’il l’est, cette nouvelle version ne se valide pas. » |
| `neufNonRecopie` | réponse encore vide | « Votre réponse à « Pour les droits de votre client » n’a pas été recopiée : répondez de nouveau dans « Le chantier ». » |
| `signatureRetiree` | réponse encore vide | « Le paiement « À la signature » n’a pas été repris : choisissez-le de nouveau dans « Conditions », s’il est permis. » |
| `urgencesRetirees` · `urgenceRetiree` | aucune ligne urgente | « La marque « réparation urgente » de % lignes n’a pas été reprise : marquez-les de nouveau si l’urgence demeure. » · « … d’une ligne n’a pas été reprise : marquez-la de nouveau si l’urgence demeure. » |
| `accepteAvecVersion` | on note « Accepté », une version en brouillon existe | « Une nouvelle version est en préparation : tant que ce devis est noté accepté, elle ne se valide pas. » |
| `suppressionVersion` | supprimer ce brouillon | « Définitif : ce brouillon et toutes ses lignes partent. Le devis n° % ne change pas. » (la seconde phrase tombe si l'ancien n'existe plus) |
| `mentions` | les cartes, 170 points au plus | « Fait suite à % » · « Une version plus récente existe » · « Nouvelle version en cours » (« … en préparation » fait 169,4 sur 170 : écartée) |

Largeurs de la ligne de la fiche à 320 points, pour 262 : 167, 139, 248 et 231 ; « … (supprimé
d’Opus) » ferait 271, d'où la forme courte (CALCULÉ sur Inter 400 à 11 points, étalonné à 1 % près
sur les mesures de P2). L'iPhone seul fait foi.

### 3.2 Les six refus (OP036)

| détail | phrase |
|---|---|
| `non_valide` | « On ne fait une nouvelle version que d’un devis validé. Rien n’a été préparé. » |
| `accepte` | « Vous avez noté ce devis accepté : si votre client l’a accepté, c’est un contrat, qui ne se change qu’avec son accord. Pour des travaux en plus, faites un nouveau devis : il ne remplace pas celui-ci. Rien n’a été préparé. » |
| `ancien_accepte` | « Le devis n° %, auquel celui-ci fait suite, est noté accepté : cette nouvelle version ne se valide pas. Supprimez ce brouillon, ou retirez d’abord la réponse notée sur le devis n° %. Rien n’a été validé. » |
| `lien_autre` | « Une fiche ou une demande liée à ce devis n’est plus à vous : faites plutôt un nouveau devis. Rien n’a été préparé. » |
| `demande_pleine` | « La demande ou l’urgence liée à ce devis a déjà vingt devis : la nouvelle version ne peut pas y être liée. Faites plutôt un nouveau devis. Rien n’a été préparé. » |
| `blocage` | « Ce devis est rattaché à une demande ou à une urgence à laquelle vous ne pouvez plus répondre : la nouvelle version ne peut pas y être rattachée. Rien n’a été préparé. » |

### 3.3 Relus contre chaque état

| l'état | ce qu'on lit, et pourquoi c'est vrai |
|---|---|
| à ranger | « Faire… » : la base le permet ; « si votre client l’a déjà » reste une condition |
| en attente, à modifier | le corps « court » ; après la fin, le corps « fini » |
| refusé, sans suite | le corps « simple », le corps « fini » : aucune offre promise |
| accepté | `pasDeVersion` ; avec une version : « Ouvrir… », que demande OP036 |
| l'ancien supprimé | « supprimé » seulement si la base l'a dit |
| rangement pas lu | rien : ni bouton, ni « supprimé » |
| la version validée | aucune phrase « non repris » : la fiche n'en montre pas |

## 4. Décidé, et ce qui reviendrait au propriétaire

**Décidé** : le bouton sur tout devis validé non accepté ; une seule version à la fois ; une chaîne
de versions permise ; les liens d'origine recopiés ; `true` seul effacé ; aucune ligne appuyable de
plus ; « Une version plus récente existe » passe avant la validité sur la carte. Le reste des
décisions : cahier §1.2, T21 à T34, corrigées par le §1.

**Une seule question, qui ne bloque rien** (à poser avec les textes, avant l'étape 6) : dans
« Combien de temps », ajouter « Une nouvelle version garde le numéro et la date du devis auquel elle
fait suite, même si vous le supprimez. » ? **Recommandé : oui** : c'est une donnée de l'ancien devis
qui lui survit, et aucun texte légal ne le dit. Sans réponse, on ne l'écrit pas ; l'écran le dit
déjà.

**À lui montrer** : les textes du §3, d'un bloc, surtout le corps de la confirmation, la phrase du
blocage et « Nouvelle version en cours ».

**À lui dire** : l'essai unique prendra DEUX numéros, pour toujours (à partir de `DEV-2026-0003`, ou
de `DEV-2027-0001` après le 31/12 : LU, relevé de P1 et règle du compteur) ; son attestation
décennale est à renouveler sans attendre ; entre 2c-5b et 2c-5c, la page d'une nouvelle version ne
dit pas « fait suite à ».

## 5. La migration B, et l'ordre de livraison

> **CORRIGÉ le 30/12/2026 (relecture BASE-1) : 24 ordres, pas 22.** Les
> commentaires de `rangement_du_devis` et de `mes_devis_en_liste` changent aussi
> dans `schema.sql` : leurs deux `comment on function` partent avec la
> migration. La liste dans l'ordre, la taille (environ 20 Ko) et les valeurs à
> relire après : `relecture-base.md`, §5. Le reste de ce paragraphe tient.

**Le contenu** : P1 §7.1, dans son ordre — 20 ordres, plus les deux `comment on function` : **22**,
environ 19 Ko, un seul envoi. `lock_timeout` 5 s ; trois colonnes et leurs commentaires ; la
contrainte SOUS CONDITION ; la garde de l'index homonyme, puis l'index ;
`grant insert (remplace_id)` seul ; `rangement_du_devis`, `mes_devis_en_liste` ; le déclencheur ;
`refaire_devis`, son `revoke`, son `grant` ; le balayage de la section 43. **Aucun rattrapage,
aucune donnée réécrite, `mes_donnees()` absente.** Aucune barre oblique inverse, aucune ligne qui
commence par `drop`, `delete` ou `truncate` (MESURÉ sur le texte de P1 ; à remesurer).
`construire.py` de la migration A sert presque tel quel ; les md5 de P1 §7.5 ne valent plus
(`refaire_devis` et `rangement_du_devis` ont changé).

**Les verrous** (P1 §7.3, PostgreSQL 16) : une simple LECTURE de `devis` la fait renoncer en 5 s
(55P03), rien d'appliqué ; renvoyer le même texte.

**L'ordre, sans exception** :

1. les sept étapes poussées, GitHub vert, la relecture corrigée ;
2. l'accord du propriétaire, Opus FERMÉ sur les deux iPhone, un relevé par la forme (au 29/12 : 3
   devis, 0 validé, 52 colonnes, 30 contraintes) ;
3. la migration B, gardée par le md5 du texte REÇU, simulée deux fois avant ; le relevé après (P1
   §7.5 : les droits en valeur absolue, les empreintes `id:xmin` des trois devis inchangées) ;
4. l'essai sur la vraie base avec des comptes jetables : les treize pas de P3 §7.3, avec un
   changement : aux pas 2, 4 et 5, les faits « non repris » se jugent à l'écran et dans
   `rangement_du_devis`, plus dans la réponse de `refaire_devis` ;
5. SEULEMENT ALORS, dire au propriétaire de faire `git pull` puis `npx expo start -c` (aucun module
   natif, aucun `npm ci`) ;
6. l'essai unique sur l'iPhone, 2c-5a et 2c-5b ensemble (les questions : P3 §8).

Dans l'autre ordre, rien ne se perd, mais le bouton répondrait `versionBasePasPrete`. Entre 3 et 5,
l'application d'aujourd'hui ne voit rien (DÉDUIT : les deux clés du rangement existent déjà, vides).

## 6. Les risques

| le risque | ce qui le tient, ou ce qu'on accepte |
|---|---|
| une étape 1 incomplète rend GitHub rouge | tout ce qu'elle emporte est au §2 ; `essais-sql --comme-github` avant l'envoi |
| seize défauts de la base que la parité ne voit pas (P3 §6.1) | l'essai 58, 5b.c, 5b.d, les deux procédures : aucun ne se remplace par un autre |
| la « colle » (18 des 20 trous de 2c-5a) | 5b.h, 5b.i et `mesure-devis`, dans le MÊME commit que l'écran |
| le passage à 2027 pendant la construction | C19 en premier de l'étape 3 ; `faketime` à l'étape 7 |
| supprimer la version du MILIEU d'une chaîne rend la première refaisable : deux versions du même travail peuvent coexister | accepté, à dire ; rien n'est faux, chacune garde son numéro |
| une phrase `urgencesRetirees` qui reste tant qu'aucune ligne n'est urgente, même si l'artisan l'a décidé ainsi | accepté : elle dit « si l’urgence demeure » |
| `rangement_du_devis` ne se relit qu'à l'ouverture de la saisie : une réponse notée ailleurs pendant ce temps n'y paraît pas | accepté : la base refuse (OP036), l'écran ne fait que prévenir |
| le poids : `.hbc` à 8 270 116 octets, 57 617 sous l'alarme (LU) ; 2c-5b coûterait 30 000 à la dérive de 2c-5a (DÉDUIT) | mesuré à chaque étape ; sous 15 000 de marge, prévenir le propriétaire AVANT de continuer |
| PostgreSQL 17 | tout est mesuré sur la 16 ; la vraie base se juge au relevé et à l'essai |
| la vraie base et l'iPhone | rien n'y a été essayé ; CoreText, le toucher, VoiceOver et Hermes ne se jugent que là |
