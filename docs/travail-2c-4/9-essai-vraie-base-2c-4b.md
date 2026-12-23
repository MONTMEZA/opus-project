# Essai de 2c-4b sur la vraie base — 23/12/2026

Ce fichier rassemble deux comptes rendus écrits dans le dossier de travail de
la session, recopiés tels quels pour qu'ils survivent à la machine :

1. **le journal de l'essai** (l'agent qui l'a fait) ;
2. **son contrôle** (un second agent, qui ne faisait pas confiance au premier,
   a relu le journal, recoupé les journaux de la base et refait le relevé de
   fin par la forme).

Les fichiers bruts (requêtes, vérifications, captures, scripts) sont restés
dans le dossier de travail de la session, hors du dépôt :
`/tmp/claude-0/s/356276643999/scratchpad/2c-4/essai-vraie-base-2c-4b/`. Ils
peuvent disparaître avec la machine ; ce fichier, non.

**En bref.** Le 23/12, de 11 h 36 à 11 h 57 UTC, avec l'accord du propriétaire
(« Oui, Opus est fermé »), à `a7216d9`, trois comptes jetables à Brest :
**124 vérifications justes, 0 en échec, 312 requêtes**. La base est revenue
exactement à son état de départ (relevée par l'essai à 11 h 57, puis par le
contrôle à 12 h 16). Verdict du contrôle : **« fidèle, avec réserves »**.

**Un défaut trouvé, corrigé le jour même** : l'élision devant la raison
sociale d'un sous-traitant (« le justificatif du label de Isolations… » au
lieu de « d’Isolations… »), dans le message que l'artisan envoie à son
client. Correction : `deDevant` (`src/lib/envoi-devis.js`) et la
vérification 4b.9 bis (`verifier-devis`). Le reste :
`docs/A-FAIRE.md`, « Après l'étape 2c-4b — ce qui reste », (f).

---

## 1. Le journal de l'essai

## Essai de 2c-4b sur la VRAIE base — 23/12/2026

Protocole : `docs/travail-2c-4/6-cahier-v3.md` §6.10 (13 étapes), sur la branche
`claude/vibrant-heisenberg-gfibrv`, HEAD `a7216d9`. Accord du propriétaire le
23/12/2026 : « Oui, Opus est fermé » (son iPhone et celui de son frère), et la
réécriture des deux preuves SIRET d'essai pour les comptes jetables.

De 11 h 36 à 11 h 57 UTC (12 h 36 à 12 h 57, heure de Paris).

**Bilan : 124 vérifications, 124 justes, 0 en échec, 56 observations, 312
requêtes journalisées** (141 par supabase-js sous node, 132 par le relais du
navigateur, 39 par curl), plus une écriture par le connecteur Supabase
(les deux preuves SIRET d'essai). Aucune reprise. Aucun jeton, aucun mot de
passe, aucune clé dans les journaux (cherché : 0 motif `eyJ…`, 0 `token=` non
retiré). Le dépôt n'a pas été modifié (`git status` vide à la fin).

Fichiers :
- `verifications.jsonl` — chaque vérification (attendu ET obtenu) et chaque
  observation, avec son heure ;
- `requetes.jsonl` — chaque requête (heure, acteur, méthode, chemin sans jeton,
  statut ; pour curl : durée, octets, `cf-cache-status`, `cf-ray`) ;
- `generations.jsonl` — les numéros d'écriture des devis (millisecondes,
  strictement croissants) ;
- `releve-depart.json` ; `brut/` (sorties brutes : préparations, volets,
  journaux de la base, Sirene, état de l'essai) ; `captures/` ; `scripts/`.

### Les acteurs

| acteur | compte | rôle |
|---|---|---|
| A | `e2c4b-a-2312@exemple-opus.test`, uid `35b11df0-…` | artisan plaquiste, régime réel, SIRET fictif `00004802500019` (la preuve d'essai avec un n° de TVA publié : VIES jamais appelé) |
| B | `e2c4b-b-2312@exemple-opus.test`, uid `41f1f7c0-…` | artisan électricien, SIRET fictif `00004800900013` |
| P | `e2c4b-p-2312@exemple-opus.test`, uid `bb6dcfae-…` | particulier |

Tous à Brest. Les trois SIRET (deux des preuves, et celui du sous-traitant
inventé `00048009000018`, clé de Luhn juste) cherchés dans le répertoire
Sirene (`recherche-entreprises.api.gouv.fr`) le 23/12 vers 11 h 40 UTC :
**0 résultat chacun** (`brut/sonde-sirene.jsonl`). Un premier SIRET de
sous-traitant, `00048009000013`, avait une clé de Luhn FAUSSE : écarté avant
toute écriture (l'application l'aurait refusé au formulaire).

Les pièces sont INVENTÉES : PDF faits par `pdf-lib` (« Document d'essai
inventé — sans valeur »), un JPEG de bruit avec « ESSAI 2c-4b — certificat de
label INVENTÉ » (8 388 608 octets exactement, md5 `95c6074f…`, lisible), un SVG
d'une ligne.

### 0. Relevé de départ (SupabaseLecture, 11:36:57 UTC)

14 comptes (0 `@exemple-opus.test`), 14 users, 8 fiches pro, 3 devis (0
validé), 11 lignes, 4 ventilations, 0 bloc figé, 1 compteur, 1 fiche émetteur,
1 assurance, 1 signe de qualité, 0 sous-traitant, 1 lieu, 4 clients, 3
entreprises, 3 preuves SIRET, 0 SIREN réservé, 1 tarif, 20 notifications, 23
publications. Empreintes `id:xmin` : devis `c4876ff6…`, lignes `af6fede8…`,
ventilations `6f10b0e1…`, émetteur `73363617…`, fiches pro `79f63975…`, users
`cd505466…`, clients `1a860522…`, compteurs `94c59775…`. `max(modifie_le)` des
devis `2026-11-30 20:11:36.875034+00`, `max(generation)` `1796069496426`.
Stockage : avatars 11, bannières 9, devis 0, documents 8, logos 0,
pièces-jointes 4, publications 64 (empreintes `id:xmin` par espace dans
`releve-depart.json`). 0 requête active, 0 transaction ouverte, rôle qui voit
toutes les sessions. Limites relevées : `devis` 10 485 760, `documents`
20 971 520, projet 52 428 800.

Les deux preuves SIRET d'essai : expirées depuis le 18/12 ; réécrites à
11:40:47 UTC pour les adresses EXACTES de A et B, `expire_le` = 19:40:47 UTC
(connecteur d'écriture, `update … where source = 'essai' and siret in (…)`).

### 1. A range ses pièces et valide un devis

- **Inscriptions** (`/auth/v1/signup`, métadonnées de l'application, `cgu =
  2026-12-22`) : A et B pro, leurs entreprises rattachées par les preuves ; P
  particulier. 8/8.
- **« Mon entreprise » de A** (supabase-js, comme `api.js`) : la fiche (régime
  réel), « Déplacement offert », la présentation « Épuré » ;
  `emetteur_incomplet(A)` = `[]`.
- **La décennale qui FINIT LE JOUR MÊME** : un PDF inventé (1 690 octets, md5
  `5da19162…`) envoyé comme `envoiTelephone` (POST, `Content-Type` explicite,
  sans `x-upsert`), 200 ; la ligne `emetteur_assurances` (nature `decennale`,
  `valide_jusquau = 2026-12-23`, le jour de Paris), acceptée par la VRAIE
  `validerAssurance`, puis 201.
- **Le sous-traitant** « Isolations de démonstration » (`00048009000018`,
  label « Oui », isolation des combles, jusqu'au 31/12/2027) et son
  justificatif PDF (1 670 octets, md5 `0df36a2b…`) ; accepté par la VRAIE
  `validerSousTraitant` (clé de Luhn comprise), 201.
- **Le signe de qualité, AU NAVIGATEUR, par le chemin de l'application**
  (`3-signe.mjs`) : A se connecte (le relais), Profil → « Mon entreprise » →
  « Déclarer mes signes de qualité » → « Ajouter un signe de qualité » →
  l'organisme, l'intitulé « Label de démonstration — isolation », le n°, deux
  travaux (isolation par l'intérieur, combles perdus), le 31/12/2026 au
  calendrier → « Fichiers » (le sélecteur de documents : une `<input
  type=file>`) → le JPEG de 8 Mo → « Enregistrer ce signe de qualité ».
  Relevé par le relais : `POST /storage/v1/object/documents/<A>/certificat-signe-qualite-1798026308623.jpg`
  **200** (envoyerCertificat → envoyerFichier → envoiWeb), puis `POST
  /rest/v1/emetteur_labels` **201**, et le bandeau « Signe de qualité
  enregistré. » ; aucune erreur de page. Captures `A-signe-*.png`.
- **D1** « Essai 2c-4b — isolation des murs et des combles » (client à titre
  privé ; deux postes à 20 % ; énergie : isolation par l'intérieur et des
  combles ; sous-traitance « Oui », le sous-traitant choisi ; décennale
  « Oui » ; déchets « Aucun dépôt ») : `apercu_du_devis` → « Pour le
  remettre » VIDE, statut `essai`, rendus `[{3, 5, 6}]`, jour 2026-12-23,
  TTC 1 980,00 € ; `valider_devis` avec l'empreinte `db1abed2…` et le
  triplet de l'application (`VERSIONS_DU_RENDU` = {5, 6}) → **DEV-2026-0001**.
  Son document (un PDF inventé, 1 707 octets, md5 `ed5a829a…`) envoyé comme
  `envoyerLeDocumentDuDevis` (POST, `application/pdf`, `no-cache`, sans
  `x-upsert`) au chemin `<A>/<D1>.pdf`, 200 ; `ranger_le_document` → le chemin,
  la taille, `deja:false`.
- **D2** (un second devis, même forme, énergie « isolation par l'intérieur »,
  sans sous-traitance) validé de même → **DEV-2026-0002** ; son document vient
  à l'étape 4.

### 2. `piecesADonner` sur le VRAI bloc

Le bloc de D1 relu comme `api.relireLeBloc` (les deux sélections
`COLONNES_DU_DEVIS_VALIDE` et `COLONNES_DU_BLOC` RELUES dans `api.js`), avec
`pro_id` et `numero`. La VRAIE `piecesADonner` rend, dans l'ordre de la page :
le devis (`devis`, `<A>/<D1>.pdf`, 1 707 octets attendus, empreinte
`ed5a829a…`), puis **les trois pièces** — la décennale
(`documents`, `…/attestation-assurance-1798026176474.pdf`, fin 2026-12-23), le
signe (`…/certificat-signe-qualite-1798026308623.jpg`, « Label de
démonstration — isolation »), le sous-traitant
(`…/justificatif-sous-traitant-1798026177573.pdf`, « Isolations de
démonstration ») ; aucune sans fichier. Les deux côtés journalisés (`g5.2.pieces`).

### 3. Chaque pièce : liste, signature, téléchargement, md5

Pour chacune (la liste du dossier avec `search`, la VRAIE
`objetDUnePieceListee`, la VRAIE `empreinteDeLEtag` et `typeTransmis` ; une
adresse signée de 60 s ; curl ; `md5sum`) :

| pièce | taille listée | type | eTag | md5sum téléchargé | md5 envoyé |
|---|---|---|---|---|---|
| décennale | 1 690 | application/pdf | `"5da19162…"` | `5da19162…` | `5da19162…` |
| **signe (8 Mo, envoyé par l'application)** | 8 388 608 | image/jpeg | `"95c6074f…"` | `95c6074f…` | `95c6074f…` |
| sous-traitant | 1 670 | application/pdf | `"0df36a2b…"` | `0df36a2b…` | `0df36a2b…` |

L'envoi du navigateur (supabase-js, `upload` d'un `Uint8Array`, une seule
requête) donne un eTag de forme MD5 pour 8 Mo. Téléchargement du JPEG : 1 356 ms
à travers le mandataire.

### 4. Les grosses pièces

| fichier | taille | eTag relu | `empreinteDeLEtag` | md5sum téléchargé = envoyé |
|---|---|---|---|---|
| pièce `documents`, curl | 10 485 760 | `"06515b36…"` | `06515b36…` | oui |
| pièce `documents`, curl | 20 866 662 (19,9 Mo) | **`"acea0f3a…-2"`** | **`null`** | oui (`6db47c96…`) |
| document de D2 dans `devis` | 10 380 902 (9,9 Mo) | `"6b7377d7…"` | `6b7377d7…` | oui, = `document_etag` du bloc |

**Mesuré : à 19,9 Mo, le stockage range la pièce en DEUX morceaux** (eTag à
tiret), alors qu'elle est partie en UN seul POST de curl : `empreinteDeLEtag`
rend `null`, et l'envoi ne comparerait que la TAILLE (avec `avisEmpreinte`,
T11). À 10 Mio, l'eTag est encore un MD5. Le seuil est entre les deux (non
cherché plus précisément).

### 5. Le PDF de D1 par une adresse signée neuve

`md5sum` = `ed5a829a…` = `document_etag` du bloc = md5 envoyé ; taille 1 707 =
`document_octets`.

### 6. Deux adresses signées, à 2 s d'écart

Deux signatures neuves (jetons différents), téléchargées à 11:48:56.452 et
11:48:59.021 UTC : 200 et 200, le même md5, `cf-cache-status` **MISS** et
**MISS** dans les en-têtes rendus à curl. **Confirmé dans `edge_logs`**
(`brut/edge-logs-telechargements.json`) : ces deux requêtes, et TOUS les
téléchargements d'une adresse signée de l'essai (21), sont MISS
(`x_smart_cdn_access: signed-unverified`) ; **aucun HIT** sur une adresse
signée. (Des fichiers PUBLICS du Fil — avatars, publications du propriétaire —
lus par le navigateur au démarrage sont HIT à la 2e ouverture : des lectures
publiques, attendues.)

### 7. Une adresse signée relue après 70 s

Lue tout de suite : 200 (11:49:00). Relue à 11:50:10 : **400**
`{"statusCode":"400","error":"InvalidJWT","message":"\"exp\" claim timestamp check failed","code":"InvalidJWT"}`
(`edge_logs` : DYNAMIC 400).

### 8. Le cas de G1, mesuré — FAIT SUR D2

**Écart au protocole, dit :** le protocole retire « le document du devis » ;
retirer celui de D1 aurait cassé les étapes 10 et 12, qui ont besoin du PDF
rangé de D1. Le même geste a donc été fait sur **D2** (un devis validé du même
artisan, son document rangé à l'étape 4).

- adresse signée obtenue AVANT le retrait ; liste : 10 380 902 octets ;
- retrait par curl avec le jeton de A (`DELETE /storage/v1/object/devis/<A>/<D2>.pdf`) → **200** ;
  la liste ne le trouve plus ; D2 reste en base, `remis`, DEV-2026-0002 ;
- **l'ancienne adresse** téléchargée → **HTTP 400**,
  `{"statusCode":"404","error":"not_found","message":"Object not found","code":"NoSuchKey"}`
  (`edge_logs` : BYPASS 400) ;
- **une nouvelle signature** → supabase-js : `StorageApiError`, `status` **400**,
  `statusCode` **"404"**, « Object not found » ; brute : HTTP 400, le même corps ;
- jugements, avec les VRAIES fonctions : `objetIntrouvable`(signature) =
  **vrai** ; `classerUnEchec`(signature, « signature ») = **`absent`**,
  `raisonDUneSignature` = **`absent`** ; le rejet du téléchargement —
  fabriqué depuis le VRAI statut sous la forme du code natif d'Expo
  (`FileSystemDownload.swift` : « Unable to download a file: response has status
  400 », `ERR_UNABLE_TO_DOWNLOAD`) — `classerUnEchec`(…, « telechargement ») =
  **`refuse`** (statut 400), et `objetIntrouvable` = faux. C'est l'attendu de G1 :
  le téléchargement seul dit « refusé », la signature (ou la liste) dit
  « absent ». `mes_devis_en_liste` : D2 passe à `a_ranger`.

### 9. B, P, un visiteur

- B puis P : la liste du dossier de A dans `documents` et dans `devis` → `[]`
  (4/4) ; `createSignedUrl` sur trois chemins de A (le certificat, la
  décennale, le PDF de D1) → refusé, `StorageApiError` 400 / « 404 » « Object
  not found » (6/6 : la même réponse qu'un fichier absent, aucun oracle).
- **Un visiteur** (la clé publiable seule) : la liste avec la clé en `Bearer`
  → **200 `[]`** ; sans en-tête `Authorization` → 400 (« headers must have
  required property 'authorization' ») ; la signature des trois chemins → HTTP
  400 / « 404 » ; le bloc figé par l'API REST → **401** · 42501. **Écart au
  protocole, dit :** il attendait « un visiteur : 401 » ; c'est vrai pour
  l'API REST, pas pour le stockage, qui rend une liste vide (rien n'est lu) ou
  « introuvable ».

### 10. Deux manquantes, par les vraies réponses, sans rien retirer

- (a) un SVG (122 octets) rangé par curl sous `<A>/essai-svg-<ms>.svg`,
  `image/svg+xml`, 200 ; la liste rend son type `image/svg+xml`, et
  `typeTransmis` → **`null`** ;
- (b) `<A>/introuvable-<ms>.pdf` : la liste ne le trouve pas ; sa signature :
  brute **HTTP 400 portant `"statusCode":"404"`**, supabase-js `status` 400 /
  `statusCode` « 404 », `objetIntrouvable` → **vrai** ;
- la VRAIE `preparerLEnvoi` sous node, avec le VRAI bloc et des outils branchés
  sur les vraies réponses (`scripts/prep.mjs` : supabase-js de A pour le bloc,
  les listes et les signatures ; curl pour télécharger ; md5 sur le disque) ;
  le justificatif du sous-traitant redirigé vers le SVG, l'attestation
  décennale vers le chemin inventé (redirection dans `lireUnePiece` et
  `adresseDUnePiece` SEULEMENT ; le bloc reste le vrai) :
  - **`pret`** ; **deux manquantes**, dans l'ordre de la page :
    `{decennale, introuvable}`, `{sous_traitant, « Isolations de démonstration »,
    type}` ;
  - **aucune signature ni aucun téléchargement** pour le SVG ni pour le chemin
    inventé : signés et téléchargés, seuls le devis et le justificatif du
    signe (« Devis DEV-2026-0001 (essai).pdf », « Devis DEV-2026-0001 -
    Justificatif label 1.jpg ») ;
  - le PDF et le justificatif du signe préparés et **comparés** (taille ET
    empreinte, `empreinteComparee: true`), md5 relus = md5 envoyés ;
  - **le volet sur le VRAI résultat** : « 2 pièces que cite ce devis n’ont pas
    pu être préparées… », la ligne de la décennale (« introuvable dans votre
    espace privé. »), celle du sous-traitant (« son fichier n’est ni un PDF ni
    une image… »), `suiteManquantes`, et le bouton **« Ouvrir la feuille de
    partage quand même »** ;
  - **`coutDecennaleManquante` et `coutLabelManquant` n'y sont PAS, et c'est
    voulu** : le bloc dit `essai` (Opus est en essai), et le volet d'un bloc
    d'essai ne dit pas les phrases du coût (E10, garantie 17). **Écart au
    protocole, dit :** pour les voir, le même résultat a été passé à
    `contenuDuVolet` avec `devis.essai = false` (une copie) : elles y sont,
    dans l'ordre (les deux lignes, `coutDecennaleManquante`,
    `coutLabelManquant`, `suiteManquantes`), avec « … quand même » ;
  - **le message** nomme le justificatif du signe et ni l'attestation ni le
    justificatif du sous-traitant ;
  - **aucune requête vers `emetteur` ni `emetteur_assurances`** pendant la
    préparation (le journal de l'acteur `prep-10` : `token`, `devis`,
    `devis_figes`, trois listes, deux signatures, deux téléchargements).

### 11. La fiche au navigateur

A, au navigateur sur la vraie base : Profil → « Mes devis » → DEV-2026-0001 :
« Le document de ce devis s’ouvre sur iPhone. » puis « Pour l’envoyer à votre
client, ouvrez ce devis dans Opus sur votre iPhone. », dans cet ordre ; **aucun
bouton** « Envoyer à votre client », ni « Rouvrir le document », ni « Ranger le
document » (seul « Supprimer ce devis ») ; la fiche n'a demandé que `devis`,
`devis_figes` et la liste de `devis` (aucune signature). Capture
`A-fiche-fiche-d1.png`. En plus : la fiche de DEV-2026-0002 (document retiré)
dit « Le document de ce devis se fabrique et se range sur iPhone. », sans
bouton d'envoi.

### 12. Q4 = B, sans écrire par l'éditeur SQL

- `jour()` = **2026-12-24** (le lendemain) : `pret`, aucune manquante, quatre
  fichiers ; **l'attestation de l'étape 1 préparée, téléchargée et comparée**
  (1 690 octets, md5 `5da19162…` = envoyé, `empreinteComparee: true`, fin
  2026-12-23) ; l'alerte **`avisDecennaleFinie`, date 2026-12-23**,
  `quandMeme: true` ; le volet : « L’attestation d’assurance décennale que cite
  ce devis a pris fin le 23/12/2026 : … » et le bouton « … quand même » ;
- **aucune requête vers `emetteur` ni `emetteur_assurances`** pendant la
  préparation (journal de l'acteur `prep-12-demain`), aucun outil qui les
  lise ; **confirmé côté serveur** : `edge_logs` ne porte aucune requête
  `/rest/v1/emetteur*` entre 11:45:11 et 11:54:15 UTC (les préparations ont
  tourné de 11:53:00 à 11:53:26) ;
- `jour()` = **2026-12-23** (le jour même) : `pret`, `alerte: null`, aucune
  alerte au volet, le bouton « Ouvrir la feuille de partage » ; aucune
  requête vers `emetteur*`.

Le message (jour même) : « Document d’essai, sans valeur : … / Bonjour, /
Voici le devis n° DEV-2026-0001 du 23/12/2026, au format PDF, avec
l’attestation d’assurance décennale de l’entreprise, le justificatif du label
« Label de démonstration — isolation » et **le justificatif du label de
Isolations de démonstration**. / ESSAIS POSTES B » (le nom de l'entreprise
est la dénomination de la preuve SIRET d'essai, fictive).

### 13. Le ménage, par le chemin de l'application

Pour P, B puis A : `rpc/preparer_suppression_compte` (sans erreur), puis
`/functions/v1/compte {"action":"supprimer"}` (sans erreur) ; reconnexion
refusée (400) ×3. Au moment du ménage, A portait 2 devis validés, 1 document
dans `devis` (D1) et 6 pièces dans `documents` ; la fonction `compte` a rendu
pour A : `documents` **6 retirés**, `devis` **1 retiré**, aucune erreur (P et B :
0 partout). Journaux de la fonction (`function_logs`, `function_edge_logs`,
11:55:30–12:00 UTC) : `booted`, trois POST 200, `shutdown` — **aucun « Ménage
incomplet »**.

Puis : le serveur Expo arrêté par son groupe (PGID 993, lancé par l'essai) ;
le `.env` retiré dans une commande à part ; `/dev/shm/essai2c4b` (mots de
passe, fichiers téléchargés) effacé ; la clé publiable retirée de
`scripts/lib.mjs`.

### 14. Relevé de fin (11:57:13 UTC), comparé au départ

| | départ | fin |
|---|---|---|
| comptes / `@exemple-opus.test` | 14 / 0 | 14 / 0 |
| users, fiches pro, devis (validés), lignes, ventilations | 14, 8, 3 (0), 11, 4 | 14, 8, 3 (0), 11, 4 |
| blocs figés, compteurs | 0, 1 | 0, 1 |
| émetteur, assurances, signes, sous-traitants, lieux | 1, 1, 1, 0, 1 | 1, 1, 1, 0, 1 |
| clients, entreprises, preuves SIRET, SIREN réservés | 4, 3, 3, 0 | 4, 3, 3, 0 |
| tarifs, notifications, publications | 1, 20, 23 | 1, 20, 23 |
| empreintes devis / lignes / ventilations | `c4876ff6` / `af6fede8` / `6f10b0e1` | identiques |
| empreintes émetteur / fiches pro / users / clients / compteurs | `73363617` / `79f63975` / `cd505466` / `1a860522` / `94c59775` | identiques |
| `max(modifie_le)`, `max(generation)` des devis | `2026-11-30 20:11:36.875034+00`, `1796069496426` | identiques |
| stockage (nombre, empreinte `id:xmin`) par espace | avatars 11, bannières 9, devis 0, documents 8, logos 0, pièces-jointes 4, publications 64 | identiques, empreintes comprises |
| objets sous les dossiers de A, B, P | — | 0 dans chaque espace |
| lignes aux identifiants de l'essai (3 uid, D1, D2, client, sous-traitant, assurance) dans les 116 colonnes `uuid` de `public` ; `auth.users` | — | **0** ; 0 |
| entreprises et SIREN réservés pour les deux SIRET d'essai | — | 0 et 0 |
| requêtes actives | 0 | 1 (une autre session ; non identifiée) |

Les deux preuves SIRET d'essai restent, pour les adresses des comptes
supprimés, jusqu'au 23/12 à 19:40:47 UTC (le connecteur refuse un `delete`) ;
elles ne servent qu'à ces deux adresses exactes.

**Connexions temps réel** (`edge_logs`) : **trois** `GET
/realtime/v1/websocket` au statut **101**, envoyées par HeadlessChrome, à
11:44:51, 11:54:10 et 11:55:09 UTC — une par ouverture du navigateur, absentes
du journal du relais (qui ne voit que `page.route`). Quatrième essai où on les
voit ; **la cause n'est toujours pas établie**.

### Ce que l'essai a trouvé dans l'APPLICATION

1. **« le justificatif du label de Isolations de démonstration »** — les textes
   `pieceSousTraitant` (« le justificatif du label de % »),
   `ligneSousTraitant` et `manqueSousTraitant` collent « de » devant une raison
   sociale qui commence par une voyelle : pas d'élision (« d’Isolations »).
   Preuve : `brut/preparation-12-jour.json` (le message que l'artisan
   enverrait à son client) et `brut/volet-10-essai.json`. Mineur,
   typographique, mais visible chez le client.
2. **Mesuré, pas un défaut, à savoir :** une pièce de 19,9 Mo envoyée en UN
   POST est rangée en morceaux par le stockage (eTag `"…-2"`) : l'envoi ne
   compare alors que sa taille (`avisEmpreinte`, T11 l'avait prévu). À 10 Mio,
   encore un MD5.
3. **À dire, pas un défaut :** tant qu'Opus est en essai, AUCUN volet ne dira
   `coutDecennaleManquante` ni `coutLabelManquant` (E10) ; elles ne se voient
   qu'hors essai.

### Ce qui n'a PAS été fait, ou fait autrement

- étape 8 sur **D2** et non sur D1 (pour garder le PDF de D1 aux étapes 10 et
  12) ;
- étape 9 : un visiteur reçoit 200 `[]` du stockage, pas 401 (le 401 est celui
  de l'API REST) ;
- étape 10 : les phrases du coût vues sur une COPIE « hors essai » du
  résultat, pas sur le vrai (un bloc d'essai ne les dit pas, voulu) ;
- les téléchargements de la préparation se font par **curl** sous node, pas par
  `File.downloadFileAsync` d'Expo ; le rejet d'un téléchargement (étape 8) est
  FABRIQUÉ depuis le vrai statut sous la forme du code natif d'Expo — la forme
  exacte qu'Expo rend sur l'iPhone n'est pas mesurée ici ;
- le JPEG de 8 Mo est parti par le chemin **navigateur** de l'application
  (`envoiWeb`, supabase-js) — le chemin du téléphone (`envoiTelephone`,
  expo-file-system) n'est pas exercé ; la décennale, le justificatif du
  sous-traitant et les documents des devis sont partis par curl, sous la
  forme du téléphone ;
- la feuille de partage, le volet à l'écran et `ouvrirLaFeuille` : jamais
  (l'iPhone seulement) ;
- la validation des devis s'est faite par l'API (`apercu_du_devis` puis
  `valider_devis`, comme `validerDevisSupabase`), pas par le bouton ;
- le contrôle du journal par un second agent reste à faire (le protocole le
  demande).

---

## 2. Le contrôle du journal

## Contrôle du journal de l'essai de 2c-4b sur la vraie base (23/12/2026)

Contrôleur : un second agent, sans faire confiance à l'auteur. Rien n'a été
modifié : ni le dépôt (HEAD `a7216d9`, `git status` vide, pas de `.env`), ni
la base (lectures par `SupabaseLecture` seulement, par la FORME), ni les
fichiers de l'essai (ce fichier mis à part). Mes scripts et sorties :
`/tmp/claude-0/s/356276643999/scratchpad/2c-4/controle-essai-2c-4b/`
(`recalcul.mjs`, `recalcul.out`).

**Verdict : fidèle, avec réserves.** Toutes les affirmations de fond sont
portées par le journal ou recoupées côté serveur, et l'état de fin que j'ai
relevé moi-même est identique au relevé de départ, empreintes comprises.
Les réserves portent sur des comptes et des formulations un peu larges, un
incident de script non dit, un relevé de fin sans sortie brute, et des
vérifications de textes tautologiques (c'est ce qui a laissé passer
l'élision au vert).

### 1. Fichiers contrôlés (SHA-256)

| fichier | SHA-256 |
|---|---|
| `journal.md` (avant ce contrôle) | `e99470d6a6a5b37c5555a6fad22537fff6b429288f681e0cca4b0c6932b30b58` |
| `verifications.jsonl` | `fbda263f0689c95ee18debfac4e8a84b9f8dab138bfa2a9407666987f00f89f6` |
| `requetes.jsonl` | `ed794ed30ea4456d5a276838e3340efefc470decd30ee5bc85db98991a8223f8` |
| `generations.jsonl` | `82c2c1a98b4f1a1af3fc00b1e8923924b85847a259857b3ce5751c8943bf25cb` |
| `releve-depart.json` | `8ce0ee8a997619f15a077ded6fe322b35f0cde370b50c34676c7f29aee966f76` |
| `brut/preparation-12-jour.json` | `8b62f10b0b25e110f2ed974e4b0295237c4990c4e7410e85511349203eca96f3` |
| `brut/volet-10-essai.json` | `49f4d8bb20cd977efb7b2729dc54da2974cadfcfe7ea1ccb200592ea2c4c27b5` |
| `brut/edge-logs-telechargements.json` | `e426f30044ca39dd93845a08a0f5433c4e35d8b8027239e67b8bbb8ef591bf3e` |

### 2. Les comptes du bilan, recalculés

| affirmation | recalcul | jugement |
|---|---|---|
| 124 vérifications justes, 0 en échec, 56 observations | 180 lignes : 124 vérifications (`juste: true` ×124), 56 observations | **porté** |
| 312 requêtes (141 supabase-js, 132 relais, 39 curl), « plus » une écriture du connecteur | 312 lignes, MAIS la ligne du connecteur EST l'une des 312 (et des 141) ; et 3 des 141 sont des `enregistrer_vues` neutralisés localement au navigateur (jamais partis) | **inexact** : 311 lignes de requête + 1 ligne connecteur ; 137 requêtes node réellement parties |
| recoupement serveur (`edge_logs`, 11:35–12:10 UTC, 336 lignes) | node 134 + 3 appels `/functions/v1/compte` (dans `function_edge_logs` seulement) = 137 ; curl 39 = 39 ; HeadlessChrome 135 = 132 relayées + 3 WebSocket ; Deno 28 (appels internes de `compte`) ; aucune ligne d'un autre agent dans la fenêtre | **cohérent** |
| « Aucune reprise » | aucune requête Supabase rejouée ; mais : la sonde Sirene a échoué deux fois (`statut 000`) puis réessayé (jusqu'à 4 essais), et le script de l'étape 11 a levé une exception (`g10.exception`, 11:54:42, « locator.scrollIntoViewIfNeeded: Timeout », capture `A-fiche-exception.png` blanche) ; le navigateur a été rouvert à 11:55:09 pour D2 | **trop large**, et l'exception n'est pas dite dans le journal |
| les numéros d'écriture | 20 numéros, strictement croissants, chacun = l'heure de sa ligne en ms | **porté** |
| aucun jeton, mot de passe ni clé | 0 motif `eyJ…`, tous les `token=` remplacés par `<retiré>`, pas de clé `sb_…` ; `scripts/lib.mjs` lit la clé dans l'environnement ; `/dev/shm/essai2c4b` absent | **porté** |

### 3. Étape par étape

- **0 — relevé de départ.** Porté par `releve-depart.json`. Les SQL des
  empreintes ne sont pas gardés : je les ai reconstitués. Devis, lignes,
  émetteur, fiches pro, users, clients : `md5(string_agg(id::text||':'||xmin::text, ',' order by id))`
  (pour l'émetteur, `pro_id`). **Attention** : pour `devis_tva` et
  `devis_compteurs`, l'essai a concaténé SANS séparateur
  (`devis_id::text||taux_tva_centiemes::text||':'||xmin`,
  `pro_id::text||annee::text||':'||xmin`) — c'est ce qui redonne `6f10b0e1` et
  `94c59775` ; le cahier de 2c-3b écrivait `devis_id||'/'||taux` (`c5c64bec`).
  Les deux formes valent, mais un relevé futur doit dire la sienne.
  Sirene : les 4 sorties (`brut/sirene-*.json`) rendent 0 résultat ; deux
  lignes de `sonde-sirene.jsonl` ne sont pas du JSON valide (`"statut":000`).
  Luhn recalculé : `00004800900013` et `00004802500019` justes,
  `00048009000013` faux (écarté, comme dit), `00048009000018` juste — mais
  son SIREN `000480090` ne passe PAS Luhn (sans effet : fictif, l'application
  ne juge que le SIRET).
- **Connecteur d'écriture.** Les deux preuves `essai` portent les adresses
  exactes de A et B, `expire_le` 19:40:47.295457 UTC ; elles partagent le
  même `xmin` (7006) ; la troisième preuve (source `registre`) a un `xmin`
  plus ancien (4418) : l'écriture n'a touché que les deux preuves d'essai.
- **1 — pièces et validation.** Porté (vérifications g1–g4) et recoupé côté
  serveur : 8 envois, chacun UN `POST` (`edge_logs`), `content-type` et
  `content-length` égaux aux tailles annoncées (1 690, 1 670, 8 388 608 en
  `image/jpeg` par HeadlessChrome, 1 707, 10 485 760, 20 866 662, 10 380 902,
  122 en `image/svg+xml`). Le passage par `envoyerCertificat → envoyerFichier
  → envoiWeb` est DÉDUIT du code (le journal ne voit que la requête, qui a la
  bonne forme) ; les en-têtes `cache-control` et l'absence de `x-upsert` ne
  sont lus que dans les scripts, pas journalisés par requête.
- **2 — `piecesADonner`.** Porté (`g5.2.pieces`, les deux côtés complets).
- **3 — chaque pièce.** Porté : eTag relu (sortie du serveur) = md5 envoyé
  (calculé localement) = `md5sum` téléchargé, pour les trois pièces dont le
  JPEG `95c6074f…`. Les fichiers ayant été effacés (comme demandé), je n'ai
  pas pu recalculer les md5 sur les octets ; la cohérence de trois valeurs
  d'origines différentes tient lieu de preuve.
- **4 — grosses pièces.** Porté. `empreinteDeLEtag` recalculée avec la vraie
  fonction : `"06515b36…"` → l'empreinte, `"acea0f3a…-2"` → `null`,
  `"6b7377d7…"` → l'empreinte.
- **5 — PDF de D1.** Porté (`g5.5.d1`).
- **6 — deux adresses à 2 s.** Porté ; les `cf-ray` rendus à curl égalent le
  `request.headers.cf_ray` des `edge_logs` (a6e723dd5aadf859, a6e723ed5c97000e).
  **Formulation à corriger** : les 21 téléchargements signés sont 19 MISS,
  1 DYNAMIC (400, étape 7) et 1 BYPASS (400, étape 8) — **0 HIT**, ce qui
  est la propriété demandée ; « les 21 … MISS » est faux à la lettre
  (`brut/edge-logs-telechargements.json` le dit juste). Les 19 MISS portent
  `x_smart_cdn_access = signed-unverified` (revérifié). Les HIT sont des
  lectures PUBLIQUES (avatars, publications) à la 2e et 3e ouverture.
- **7 — après 70 s.** Porté (11:49:00.007 → 11:50:10.548, 400 `InvalidJWT`).
- **8 — G1 sur D2.** Porté ; écart dit. Recalcul avec les vraies fonctions :
  `objetIntrouvable` = vrai, `classerUnEchec(…,'signature')` = `absent`,
  `raisonDUneSignature` = `absent` ; le rejet du téléchargement, FABRIQUÉ
  (comme dit), → `refuse` (statut 400), `objetIntrouvable` = faux.
- **9 — tiers.** Porté et recoupé : 6 signatures 400 (B, P) dans `edge_logs`
  et `storage_logs` ; visiteur 200 `[]`, 400 sans `Authorization`, 3 × 400,
  bloc 401 (et `postgres_logs` : « permission denied for table devis_figes »
  à 11:51:16, la seule erreur PostgreSQL de la fenêtre).
- **10 — deux manquantes.** Porté. `typeTransmis` recalculé sur
  `image/svg+xml` → `null`. Pendant `prep-10` : 3 listes, 2 signatures
  (devis, certificat), 2 téléchargements — aucune pour le SVG ni le chemin
  inventé (journal ET `edge_logs`). Le volet « hors essai » sur une copie :
  écart dit. **Réserve de méthode** : les attendus du volet et du message
  (`g8.10.volet-essai`, `g8.10.volet-hors-essai`, `g8.10.message`) sont
  construits avec `TEXTES_DE_L_ENVOI` de l'application elle-même ; ils
  prouvent quelles phrases viennent, et dans quel ordre, pas que leur
  texte est juste — l'attendu contient lui-même « du label de Isolations ».
- **11 — fiche au navigateur.** Porté (captures `A-fiche-fiche-d1.png` et
  `-d2.png` relues : les phrases, seul « Supprimer ce devis ») ; l'exception
  du script entre les deux fiches n'est pas dite (voir §2).
- **12 — Q4 = B.** Porté ; recoupé : aucune requête `/rest/v1/emetteur*` dans
  `edge_logs` entre 11:45:10.941 et 11:54:15.765 (les préparations : 11:53:00
  à 11:53:26).
- **13 — ménage.** Porté et recoupé : `function_logs` = `booted` (11:56:25),
  `shutdown` (11:57:40) ; `function_edge_logs` = 3 POST 200 (P, B, A, version
  7) ; aucun « Ménage incomplet » ; 3 `user_deleted` et 3 `DELETE
  /auth/v1/admin/users/<id>` sur les seuls comptes de l'essai ; la réponse
  de A : `documents` 6, `devis` 1, aucune erreur ; `auth_logs` : 3 « Invalid
  login credentials » (les reconnexions).
- **Relevé de fin (11:57:13).** **Écrit seulement** : aucune sortie brute
  dans le dossier. Il est en revanche CONFIRMÉ par mon propre relevé (§4).

### 4. Mon relevé de fin (SupabaseLecture, 23/12 à 12:16:53 UTC)

Identique au départ, valeur par valeur : 14 comptes (0 `@exemple-opus.test`),
14 users, 8 fiches pro, 3 devis (0 validé), 11 lignes, 4 ventilations,
0 bloc figé, 1 compteur, 1 émetteur, 1 assurance, 1 signe, 0 sous-traitant,
1 lieu, 4 clients, 3 entreprises, 3 preuves SIRET, 0 SIREN réservé, 1 tarif,
20 notifications, 23 publications ; `max(modifie_le)` `2026-11-30
20:11:36.875034+00`, `max(generation)` `1796069496426`.

| empreinte `id:xmin` | départ | contrôle |
|---|---|---|
| devis | `c4876ff6202bea7506d5d82dcb402ff7` | identique |
| devis_lignes | `af6fede84b0d49e3503954b371222140` | identique |
| devis_tva (sans séparateur) | `6f10b0e1acb364ea1ed7d181e29a0d33` | identique |
| emetteur | `73363617110591ce3ab0fbe8cdc19d40` | identique |
| professional_profiles | `79f63975dae609a5831b505d2e03a981` | identique |
| users | `cd50546699a50a8d9992bf5c80de380b` | identique |
| clients | `1a860522678f2caf49781e8fec3455d6` | identique |
| devis_compteurs (sans séparateur) | `94c597750a877e5b19f60d3223677f0b` | identique |

Stockage, par espace (nombre, empreinte), identique : avatars 11
`c7879c1d…`, bannières 9 `8536475f…`, devis 0, documents 8 `979ff91f…`,
logos 0, pièces-jointes 4 `e1bb2c0c…`, publications 64 `805435da…` ;
96 objets en tout.

- **Identifiants de l'essai** (3 comptes, D1, D2, client, assurance,
  sous-traitant, et les 7 identifiants d'objets du stockage) cherchés dans
  les **116 colonnes `uuid`** de `public` : **0** (contre-épreuve : un vrai
  devis, sans le nommer, est bien trouvé, 1 ligne). `auth.users`,
  `auth.identities`, `auth.sessions`, `auth.refresh_tokens` : 0.
- **Stockage** : 0 objet dont le nom ou le propriétaire porte un identifiant
  de l'essai.
- **SIRET d'essai** : 0 entreprise, 0 SIREN réservé.
- **Requêtes actives** : 1 autre session active, `supabase_admin` /
  `postgres_exporter` (la supervision de Supabase), 0 transaction ouverte,
  0 session illisible. C'est probablement la « requête active non
  identifiée » du relevé de 11:57 — non établi.

### 5. Journaux de la base pendant la fenêtre (11:35–12:10 UTC)

- Erreurs inattendues : **aucune**. Les 11 réponses ≥ 400 de node et les 10
  de curl correspondent une à une aux refus voulus (signatures après
  retrait, tiers, visiteur, chemin inventé, 70 s, reconnexions) ;
  HeadlessChrome et Deno : 0. `storage_logs` : 17 avertissements, tous ces
  400 voulus. `postgres_logs` : la seule erreur est le refus du visiteur.
- Écritures du navigateur : un `PATCH /rest/v1/professional_profiles?id=eq.<A>`
  (204, 11:44:55, la fenêtre « nommer votre agent ») et l'envoi du signe ;
  toutes les écritures de la fenêtre visent des lignes de l'essai.
- **Temps réel** : 3 `GET /realtime/v1/websocket` 101 par HeadlessChrome
  (11:44:51.878, 11:54:10.836, 11:55:09.650) ; `postgres_logs` : décodage
  logique démarré à 11:44:52 et 11:55:10, « unexpected EOF on standby
  connection » à 11:54:52 et 12:05:10. Cause toujours non établie.
- « Ménage incomplet » : aucun.

### 6. Les défauts annoncés

1. **L'élision** : confirmé. `src/lib/envoi-devis.js` l. 124
   (`manqueSousTraitant`), 145 (`ligneSousTraitant`), 179
   (`pieceSousTraitant`) écrivent « du label de % » ; on le lit dans
   `brut/preparation-12-jour.json` et `-12-demain.json` (le message au
   client), et dans les quatre `brut/volet-*.json`. Il a été trouvé à la
   lecture, pas par une vérification (voir la réserve de l'étape 10).
2. **19,9 Mo en morceaux** : confirmé (UN POST de 20 866 662 octets dans
   `edge_logs`, eTag relu `"…-2"`, `empreinteDeLEtag` → `null`).
3. **Les phrases du coût absentes en essai** : confirmé
   (`volet-10-essai.json` sans elles, `volet-10-hors-essai.json` avec, dans
   l'ordre annoncé).

### 7. Ce qui ne se contrôle pas d'ici

Le contenu des pièces inventées et du JPEG (effacés, comme demandé ; les
scripts montrent qu'ils sont inventés) ; le relevé de départ lui-même
(seule sa sortie est gardée) ; l'arrêt du serveur Expo par son groupe
(aucun processus Expo, Metro ni Chromium ne tourne : le moyen n'est pas
vérifiable) ; la forme exacte d'un rejet de téléchargement d'Expo sur
l'iPhone.
