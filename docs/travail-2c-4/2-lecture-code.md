# 2c-4 — lecture du CODE EXISTANT, des PIÈCES À DONNER et des CONTRÔLES

Lecture faite le 22/12/2026 sur `52e4ee9` (branche `claude/vibrant-heisenberg-gfibrv`), sans
rien écrire dans le dépôt. Étiquettes : **LU** (fichier:ligne), **MESURÉ** (commande ou requête),
**DÉDUIT**. Les fichiers de travail de cette lecture :
`/tmp/claude-0/s/356276643999/scratchpad/2c-4/lecture-code/` (deux prototypes : `proto-pieces.mjs`,
`proto-variantes.mjs`, et `proto-pieces-lib.mjs`).

Vraie base : lue par `SupabaseLecture`, par la FORME seulement (comptes, types, tailles, booléens ;
aucun nom, aucune adresse, aucun contenu de devis ni de client).

---

## 0. Ce qu'il faut retenir en dix lignes

1. **Le bouton ne peut vivre qu'à UN endroit : la fiche d'un devis validé** (`FicheDevisValide.js`),
   dans son état « document rangé », sur l'iPhone. Toutes les portes y mènent déjà
   (`ouvrirUnDevis`, `devisNumerote`), et `verifier-apercu` H.2 INTERDIT déjà `react-native-share`,
   `Share` et `../lib/partage` dans l'aperçu, la carte, la séance et les afficheurs (LU
   `scripts/verifier-apercu.mjs:9790-9802`).
2. **`src/lib/partage.js` EXISTE DÉJÀ** (partage d'une publication par le `Share` de React Native,
   importé EN HAUT d'`OpusApp.js:80`, donc chargé au démarrage) : l'enveloppe de
   `react-native-share` ne doit pas y aller, sinon le module natif entre dans la fermeture du
   démarrage. Un fichier à part (`src/lib/partage-devis.js`, nom à choisir) — LU `src/lib/partage.js:11`.
3. **`react-native-share` lit son module natif DÈS L'IMPORT** : `TurboModuleRegistry.getEnforcing('RNShare')`
   puis `getConstants()` au chargement du module (LU
   `node_modules/react-native-share/src/codegenSpec/NativeRNShare.ts` dernière ligne, `src/index.tsx:28-45`).
   L'enveloppe doit donc sonder `TurboModuleRegistry.get('RNShare')` AVANT un `require` écrit dans une fonction.
4. **Les pièces sont DANS le bloc figé, par leur CHEMIN** (`instantane.assurances[].attestation_chemin`,
   `instantane.labels[].justificatif_chemin`, `instantane.sous_traitants[].label_justificatif_chemin`),
   **jamais par une copie ni par une empreinte** (LU `supabase/schema.sql:16917-16965`, `19629-19642`).
   `champs-instantane.json` annonçait « 2c-3 copie le FICHIER ; 2c-4 le joint » : **2c-3b ne l'a pas fait**
   (LU `supabase/champs-instantane.json`, champs `…_chemin`, et `valider_devis` qui ne fait que
   vérifier l'existence, `schema.sql:20061-20087`).
5. **Une fonction pure `piecesADonner(bloc)` est faisable sans rien changer à la page** : un prototype
   écrit à part rend, sur les 36 situations de `cas-instantane.json` (la sortie de la VRAIE fonction
   de la base) et sur 9 variantes adverses, **exactement** ce que la page composée dit (« à joindre »,
   « à annexer ») — **0 écart** (MESURÉ, §2.6).
6. **Le PDF du devis peut se prouver** : l'eTag du bloc est le MD5 du fichier (MESURÉ le 14/12), et
   `expo-file-system` sait calculer le MD5 d'un fichier local (`File.md5`, LU
   `node_modules/expo-file-system/src/internal/NativeFileSystem.types.ts:300-302`,
   `ios/FileSystemModule.swift:198`). **Les pièces, non** : le bloc ne garde aucune empreinte d'elles.
7. **La feuille de partage ne dit pas « envoyé »** : `react-native-share` rend `success` = le
   `completed` d'iOS, et le NOM de l'activité choisie (Mail, Copier, Enregistrer dans Fichiers…) ; un
   « Annuler » LÈVE par défaut (`failOnCancel` vaut vrai) (LU `ios/RNShare.mm:369-385`,
   `src/helpers/options.ts`).
8. **Deux textes deviennent FAUX dès qu'un don existe** : `ficheFige` (« … Rien n’a été envoyé à votre
   client. ») et `listeVide` (« … l’envoi viendra dans une prochaine version d’Opus. ») (LU
   `src/lib/devis.js:9089`, `9065`), avec leurs copies figées dans `verifier-devis` et `mesure-devis`.
9. **Le nom du bouton « Envoyer à votre client » était annoncé** (Q1 du 10/12, « plus tard ») et
   `mesure-devis` le guette déjà pour le REFUSER (LU `scripts/mesure-devis.mjs:11407-11408`) ; mais la
   règle de vocabulaire de 4b interdit « envoi » et « envoyé » (LU `scripts/verifier-legal.mjs:4726-4741`).
10. **Rien n'oblige une migration** ; une trace des dons en base en demanderait une, avec tout son
    cortège (export RGPD, textes, essais SQL, classements des contrôles) — §5.

---

## 1. Le code existant : où se poserait le bouton, quels états la fiche connaît

### 1.1 La fiche d'un devis validé — `src/screens/FicheDevisValide.js`

**Ce qu'elle lit** (LU `:127-157`) : à chaque ouverture et à chaque « Réessayer », `api.unDevisValide(id)`
(le devis — `id, pro_id, statut, numero, annee, rang, remis_le, generation, objet` — et le bloc figé
ENTIER, `instantane` compris : LU `src/lib/api.js:4019-4033`), puis `api.relireLeDocument(proId, id)`
(la LISTE du dossier de l'entreprise dans l'espace `devis`, jamais un téléchargement : LU
`src/lib/api.js:4257-4280`). L'état du document se calcule par `etatDuDocumentLu` : **`'range'`** si le
chemin du bloc est exactement `<entreprise>/<devis>.pdf` ET que l'objet lu a le MÊME eTag ET la MÊME
taille ; **`'a_ranger'`** sinon ; **`'inconnu'`** si la lecture a échoué (LU `src/lib/devis.js:9646-9658`).

> Conséquence utile pour 2c-4 : **la fiche a DÉJÀ le bloc figé en mémoire** (`lu.bloc`, avec
> `instantane`, `document_etag`, `document_octets`) au moment où le bouton s'afficherait. `piecesADonner`
> peut donc s'appeler sur `lu.bloc` sans aucune lecture de plus (DÉDUIT de `:131-147`).

**Les états qu'elle affiche** (LU `:96-177`, `:325-445`) :

| état | ce que la fiche montre aujourd'hui |
|---|---|
| `ouvert` (un document rouvert) | la barre « ‹ Devis » et l'afficheur, À LA PLACE de la fiche (`:325-341`) |
| `chargement` | « Lecture du devis… » (`:343-352`) |
| `absent` | la phrase d'OP027 et « Revenir » (`:354-363`) |
| `echec` ou bloc illisible | « Lecture impossible », la cause, « Réessayer » (`:365-375`) |
| `pret` | la carte (titre, pastille, date + validité, client, objet, total), puis `ficheFige`, `ficheEssai` (si le bloc dit `essai`), `ficheARanger` (si à ranger), puis LE GESTE DU DOCUMENT, puis l'échec du document, l'échec de la suppression, « Supprimer ce devis » (`:377-445`) |

**Le geste du document** (LU `:165-177`) — c'est là que le bouton de 2c-4 se poserait :

| `etatDuGeste` | iPhone | navigateur et Android |
|---|---|---|
| `range` | `BtnMain` « Rouvrir le document » | la phrase « Le document de ce devis s’ouvre sur iPhone. » |
| `a_ranger` | `BtnMain` « Ranger le document » | « Le document de ce devis se fabrique et se range sur iPhone. » |
| `inconnu` | « Lecture impossible » (rouge) et « Réessayer » | idem |

`surIphone` vaut `Platform.OS === 'ios'` (LU `:167`) : **Android n'a aucun geste du document**, comme
le navigateur.

**Les textes que la fiche dit déjà, et qui comptent pour 2c-4** (LU `src/lib/devis.js:9086-9090`) :
- `ficheFige` : « Ce devis est validé : il ne se modifie plus. **Rien n’a été envoyé à votre client.** »
  — vrai aujourd'hui par construction ; **faux ou invérifiable dès qu'un bouton de don existe** ;
- `ficheEssai` : « Il a été validé pendant l’essai d’Opus : ses pages portent « Document d’essai —
  sans valeur », et le garderont. » ;
- `ficheARanger` : « Son document n’est pas encore rangé dans votre espace privé. »

**Où poser le bouton** (DÉDUIT) : dans la branche `range` + iPhone, à côté de « Rouvrir le document ».
Deux boutons de document à la suite : un seul peut être `BtnMain` sans brouiller la hiérarchie
(« Supprimer ce devis » est déjà un bouton bordé rouge, `:418-427`). Les échecs du document s'affichent
SOUS les boutons (`echecDocument`, `:413`), ceux de la suppression AU-DESSUS du bouton de suppression
(ÉCRAN-2 de 4a, `:414-417`) : le don a besoin de SA place d'échec. **Ni dans `a_ranger`** (le document
n'est pas prouvé rangé : on ne donne pas une paire locale non rangée — sinon « validé = PDF produit ET
rangé » cesse de tenir), **ni dans `inconnu`**.

**Le verrou** : un seul geste à la fois par `verrou` (une référence) dans la fiche, et
`VERROU_DES_DEVIS` (par devis, pour toute l'application) pris par la suppression et « Ranger le
document » (LU `:190-213`, `src/lib/validation-devis.js:280-295`, `rangerDepuisLaFiche` `:765-778`).
« Rouvrir » ne prend que le verrou LOCAL de la fiche, pas `VERROU_DES_DEVIS` (LU `:245-268`). Pour le
don : le verrou du devis pendant la PRÉPARATION (téléchargements, empreintes, copies nommées) empêche
une suppression de croiser une préparation ; le garder pendant que la feuille iOS est ouverte bloquerait
« Supprimer » aussi longtemps que l'artisan laisse la feuille ouverte (DÉDUIT) — à trancher.

**« Rouvrir le document »** (LU `:245-268`, `src/lib/devis-pdf.js:374-397`) : une adresse signée NEUVE de
60 s (`api.adresseDuDocument`, LU `src/lib/api.js:4289-4299`), le PDF téléchargé dans
`Paths.cache/devis-ouverts/<devis>-<n>.pdf`, comparé à la TAILLE du bloc seulement (jamais au MD5),
effacé à la fermeture et à la déconnexion. Le nom local du fichier est un UUID suivi d'un rang : **ce
nom deviendrait le nom de la pièce jointe** si ce fichier était donné tel quel (iOS ajoute l'URL du
fichier telle quelle, LU `node_modules/react-native-share/ios/RNShare.mm:250-252`).

### 1.2 `src/lib/validation-devis.js`

- `rangerDepuisLaFiche(outils)` (LU `:765-842`) : au navigateur, rien n'est appelé ; sinon le verrou du
  devis, la purge, la paire déjà fabriquée reprise telle quelle, sinon le logo et la fabrique, puis
  l'envoi (« déjà là » passe), la génération des fichiers RELUE après l'envoi, le rangement. Rend
  `{ genre: 'occupe' | 'web' | 'range' | 'echec', … }`. **C'est le modèle d'une fonction de don** :
  outils injectés, rien de React, faite tourner par `verifier-devis` avec de faux outils.
- `VERROU_DES_DEVIS` (LU `:280-295`) : `prendre`, `rendre`, `tient`, par identifiant.
- `issueInconnue` / `issueDUneErreurDeLaChaine` (LU `:324-345`) : une erreur qui sort d'un outil se dit
  sans dire l'issue — le don en aura besoin (une feuille qui lève autre chose qu'« Annuler »).

### 1.3 `src/lib/api.js`

- `adresseDuDocument(proId, devisId)` (LU `:4289-4299`) : une adresse signée de 60 s dans `devis`,
  10 s au plus ; **en démonstration, `{ ok: false }`** (il n'y a pas d'espace).
- `relireLeDocument(proId, devisId)` (LU `:4257-4280`) : `storage.from('devis').list(proId, { search })`,
  qui est un **POST** (LU `node_modules/@supabase/storage-js/dist/index.cjs:1552`) — donc pas servi par
  le cache du réseau de diffusion (DÉDUIT : le cache mesuré le 14/12 visait des GET authentifiés).
- La projection de « Mes devis » (LU `:3907-3933`) : `devis_figes?select=devis_id, client_nom:instantane->client->>nom,
  regime:instantane->emetteur->>regime_tva`, par paquets de 50, jamais l'instantané entier. Un état
  « donné » sur la carte demanderait une colonne ou une table de plus (§5).
- `urlDocumentSupabase(chemin)` (LU `:6320-6330`) : l'adresse signée d'un document de `documents`,
  `DUREE_LIEN_DOCUMENT` ; et `adresseTemporaire(chemin, secondes, espace)` (LU `src/lib/storage.js:238-245`).
  Une pièce de `documents` se lit donc déjà par une adresse signée neuve.

### 1.4 `src/screens/DevisScreen.js` et « Mes devis »

Une carte par devis, trois pastilles (« Brouillon », « Validé » en noir, « Document à ranger »), un appui
ouvre la porte unique (LU `:76-80`, `:84-120`). **Aucun geste sur la carte** : le don ne s'y pose pas
(DÉDUIT : une seule porte, la fiche ; et la carte ne connaît pas le bloc).

### 1.5 `src/OpusApp.js`

- `deconnexion` (LU `:3246-3279`) : la garde de la saisie, `signOut`, le secteur, les caches d'images,
  `effacerLesDevisValides()`, `effacerLesDocumentsOuverts()`, puis `onSortie`. **Le dossier des copies à
  donner devra s'y ajouter** (un PDF qui porte le nom et l'adresse d'un client, et des pièces de
  l'entreprise). `verifier-devis` F.7 fige cet ordre (LU `scripts/verifier-devis.mjs` « F.7 la
  déconnexion (N18) »).
- `ouvrirUnDevis` (LU `:4585-4592`), `poserFicheDuDevis` (LU `:4598-4610`), `devisNumerote` (LU
  `:4644-4655`, le bandeau vert puis la fiche), `documentRange` (LU `:4660-4663`) : après « Valider et
  numéroter », la fiche s'ouvre d'elle-même — le geste suivant naturel est le don (DÉDUIT).
- La fiche est montée par `{screen === 'devisValide' && …}` avec cinq props figées par
  `verifier-devis` B.4 ter (LU `scripts/verifier-devis.mjs:18517-18521`) : **une prop de plus (un rappel
  « don fait ») fera rougir B.4 ter**, à changer en le disant.

### 1.6 La démonstration — `src/data/devis-demo.js`

- Deux devis validés de démonstration (`DEV-2026-0001` validé, `DEV-2026-0002` à ranger) ; **tous deux
  `engageDecennale: false` et `energie` « Aucun de ces travaux »** (LU `:729-732`) : **aucune pièce à
  donner en démonstration**. Une mesure au navigateur du don (même réduite à « sur iPhone ») ne verra
  jamais une liste de pièces sans une troisième graine validée, avec une décennale valable et un signe.
- Le jumeau du stockage n'a que l'espace `devis` (`objets`, LU `:975`, `:1806-1810`) : **pas de
  `documents`** ; `adresseDuDocument` rend `{ ok: false }` en démonstration (LU `api.js:4290`). Le don ne
  peut donc PAS se jouer en démonstration (ni au navigateur, ni sur un iPhone sans `.env`).

### 1.7 Les états du don, vus depuis la fiche (DÉDUIT)

| situation | ce qui est possible |
|---|---|
| iPhone, document `range`, pièces toutes lisibles | préparer (télécharger, prouver, nommer), puis la feuille |
| iPhone, `range`, une pièce illisible ou absente | à trancher : refuser, ou donner sans elle en le disant (§6, Q6) |
| iPhone, `a_ranger` | pas de don (« Ranger le document » d'abord) |
| iPhone, `inconnu` | pas de don (« Réessayer ») |
| iPhone, PDF téléchargé dont le MD5 ≠ l'eTag du bloc | pas de don (le cache du réseau de diffusion, ou un fichier remplacé hors de l'application) |
| navigateur | une phrase « sur iPhone » (aucune feuille multi-fichiers fiable au navigateur) |
| Android | une phrase « sur iPhone » (Opus Android n'est pas construit ; le module n'y a jamais été compilé) |
| démonstration | rien à donner (pas d'espace `documents`, pas d'adresse signée) |

---

## 2. Les pièces que la page d'un devis validé dit « à joindre » / « à annexer »

### 2.1 Les trois phrases, et la condition de chacune (LU)

| pièce | phrase imprimée | condition dans la composition |
|---|---|---|
| **l'attestation décennale** | « Attestation d’assurance décennale de l’entreprise : à joindre à ce devis. » (`LIGNE_DECENNALE`, `src/lib/document-devis.js:241`, modèle `src/data/mentions-devis.js:259`) | `d.engage_decennale !== false` ET `etatDeLAttestation(i.assurances, i.jour) === 'valable'` (`document-devis.js:828-831`) : parmi les assurances `nature === 'decennale'` dont le chemin est ÉCRIT, une dont la date de fin ≥ le jour de l'instantané (`src/lib/devis.js:5095-5106`). Posée dans les « informations », après les assurances (`:880`). Pour TOUT client (L. 243-2) |
| **le certificat d'un signe de qualité** (le label RGE de l'entreprise) | « {travaux} : l’entreprise détient le label ou signe de qualité « {intitule} »{delivre}, valable jusqu’au {fin} ; son justificatif est à annexer à ce devis. » (`mentions-devis.js:211-212`) | `droits.energie` (= `energieConcerne(valable) && !estAucun(energie_travaux)`, `devis.js:5059`, `:8314-8316`), puis, pour chaque travail coché « couvert » (un signe VALABLE au jour de l'instantané ET dont le certificat est écrit, `devis.js:8356-8380`), LE signe retenu : le premier de la liste qui, seul, le couvre jusqu'à la même date ; une phrase par signe retenu (`document-devis.js:948-972`) |
| **le justificatif d'un sous-traitant** | « {raisonSociale}, SIRET {siret} : détient un label ou signe de qualité pour {travaux}, valable jusqu’au {fin}, son justificatif à annexer à ce devis[ ; ne détient pas …]. » (`mentions-devis.js:218-221`) | `droits.energie`, travaux cochés, `energie_sous_traitance === true`, un sous-traitant CHOISI (dans l'instantané), `label_detient === true`, et son label valable au jour de l'instantané pour au moins un travail coché — **certificat joint OU NON** (`couvert` ou `sans_certificat`, `document-devis.js:997-1012`) |

**Aucune autre pièce n'est dite « à joindre »** : la RC professionnelle, la garantie, le Kbis, le logo ne
le sont pas (DÉDUIT : `mentions-devis.js` n'emploie « à joindre » / « à annexer » que dans ces trois
modèles, LU `:48-49`, `:209-221`, `:253-259`).

**Le photovoltaïque et le désembouage** (« par prudence » au rang 14) : la composition les traite comme
les autres travaux cochés (DÉDUIT de `travauxCoches`) ; leurs certificats sont des pièces comme les autres.

### 2.2 Ce que le BLOC FIGÉ garde de chaque pièce (LU)

`valider_devis` range dans `devis_figes.instantane` la sortie ENTIÈRE d'`apercu_du_devis` → `instantane_du_devis`
(`schema.sql:19629-19642`, `:20094-20096`). Dedans :

| pièce | ce que l'instantané garde | lu dans |
|---|---|---|
| décennale | TOUTES les assurances de l'entreprise : `nature, libelle, assureur_nom, …, valide_jusquau, created_at, attestation_chemin`, rangées `created_at nulls first, id` | `schema.sql:16917-16925` |
| signe | les signes qui portent UN travail coché (`g.categories && v_coches`) : `id, organisme, intitule, reference, categories, valide_jusquau, justificatif_chemin`, rangés `created_at nulls first, id` | `:16947-16954` |
| sous-traitant | ceux que le devis NOMME, dans son ordre, distincts, de l'entreprise (`energie_sous_traitance is true` seulement) : `id, raison_sociale, siret, label_detient, label_categories, label_valide_jusquau, label_justificatif_chemin` | `:16955-16965` |

**Ce que le bloc NE garde PAS** : ni le fichier (aucune copie), ni sa taille, ni son type, ni son eTag
(LU : `devis_figes` n'a que `document_*` pour le PDF du devis, `:19637-19640`). **À la validation**,
`valider_devis` vérifie seulement que chaque chemin cité EXISTE dans `storage.objects` avec une taille
≥ 1 (OP032, `:20061-20087`) — elle vérifie AUSSI les attestations d'assurances que la page ne cite pas
(SEC-3, ouvert).

### 2.3 Si la pièce a été remplacée ou retirée depuis la validation

**Les règles de l'espace `documents`** (LU `schema.sql:1553-1615`) :
- lecture et envoi : son dossier seulement ;
- **remplacement : fermé à tous** (`for update … using (false)`) — « personne ne remplace un fichier »
  (décision D5, lot S-a) ;
- **suppression : seulement les espaces publics** (`avatars`, `bannieres`, `publications`) — un artisan
  ne retire JAMAIS un fichier de `documents` ;
- la contrainte de chaque ligne impose un chemin de son dossier, un seul niveau
  (`emetteur_assurance_chemin_check`, `emetteur_label_chemin_check`, `emetteur_sous_traitant_chemin_check`,
  `schema.sql:11310-11312`, `:11654-11656`, `:11832-11834`).

**Donc** (DÉDUIT) :
- **retirer une assurance, un signe ou un sous-traitant de « Mon entreprise » ne retire PAS le fichier** :
  la ligne part, le fichier reste (« reste dans votre espace privé jusqu’à la suppression de votre
  compte », la phrase des textes légaux). Le chemin du bloc reste lisible par une adresse signée neuve ;
- **remplacer une attestation** dans « Mon entreprise » range un NOUVEAU fichier sous un NOUVEAU chemin
  (`envoyerFichier` horodate et n'écrase jamais, `src/lib/storage.js:106`) : le bloc pointe toujours
  l'ANCIEN fichier, celui du jour de la validation — c'est le bon pour un devis figé ;
- **ce qui peut quand même changer les octets d'un chemin** : la clé de service (la fonction `compte`, au
  départ du compte, avec le devis) ; et un client MODIFIÉ par une adresse d'envoi SIGNÉE créée avec
  `x-upsert` (STO-2, MESURÉ le 14/12 sur `devis` ; sur `documents`, DÉDUIT — même storage-api, la règle
  d'envoi de `documents` permet de créer l'adresse pour un nom libre) ;
- **ce qui peut faire disparaître la pièce** : la suppression du compte (le devis part aussi) ; une
  intervention à la main dans Supabase. Un objet absent est donc anormal, mais doit se DIRE, jamais se
  taire (règle « un travail qui n'a pas pu se faire ne ressemble jamais à un travail fait »).

**Sans empreinte dans le bloc, Opus ne peut pas PROUVER que la pièce donnée est celle du jour de la
validation** ; il peut prouver qu'elle est l'objet ACTUEL du stockage (MD5 du fichier téléchargé =
eTag relu par la liste, un POST — DÉDUIT du §1.3), et dire, par la règle D5, qu'il n'a pas pu être
remplacé par l'application. Fermer ce trou demande une migration (§5, option B ou C).

### 2.4 Les types possibles (LU, MESURÉ)

- **L'envoi d'une pièce** passe par `envoyerFichier({ bucket: 'documents', nomOrigine: doc.nom, typeMime: doc.type })`
  (LU `src/lib/api.js:2907-2959`) ; l'extension vient du NOM, le type du catalogue `TYPES`, à défaut du
  sélecteur (LU `src/lib/types-fichiers.js:94-111`).
- **Les trois fiches** (`FicheAssurance`, `FicheLabel`, `FicheSousTraitant`) passent par
  `choisirPieceJointe` et `SOURCES_PIECE` — Photothèque, Appareil photo, Fichiers (LU
  `src/components/FicheAssurance.js:42`, `:156-163`, `:303-306` ; `src/lib/media.js:322-361`) :
  - Photothèque / Appareil photo : `mediaTypes: ['images'], quality: 0.8`, **aucune réduction de
    dimension** (LU `media.js:348-361`) ;
  - Fichiers : `type: ['application/pdf', 'image/*']` (LU `media.js:272-281`) — **`image/*` laisse passer
    HEIC, PNG, WebP, GIF, TIFF…** (le catalogue connaît heic, webp, gif ; une extension inconnue garde
    son nom et le type du sélecteur, `types-fichiers.js:99-104`).
- **L'espace `documents` n'a AUCUNE liste de types et une limite de 20 971 520 octets** ; `devis` :
  PDF seul, 10 485 760 (MESURÉ, `storage.buckets`, le 22/12).
- **Sur la vraie base** (MESURÉ le 22/12, forme seulement) : 8 objets dans `documents`, 6 PDF (76 514 à
  660 624 octets) et 2 JPEG (1 035 349 à **8 132 170** octets), tous à eTag de forme MD5. L'assurance
  rangée pointe un PDF de 76 514 octets, valable ; **le seul signe de qualité rangé pointe un JPEG de
  8 132 170 octets**, valable, 8 catégories ; aucun sous-traitant ; aucun bloc figé.

> Conséquences (DÉDUIT) : un don peut peser plusieurs dizaines de Mo (trois pièces de 20 Mo au plus,
> plus le PDF de 10 Mo au plus) ; une pièce HEIC ne s'ouvre pas chez un client sous Windows ; une photo
> de 8 Mo se télécharge lentement sur un réseau de chantier. Aucune conversion n'existe aujourd'hui.

### 2.5 Le contrat proposé : `piecesADonner(bloc)`

**Une fonction PURE**, dans un fichier que `node` fait tourner (par exemple `src/lib/devis.js` ou un
fichier neuf sans React), qui ne lit QUE le bloc figé :

```
piecesADonner(bloc) →
  { ok: true,
    pieces: [                      // dans l'ORDRE de la page
      { genre: 'devis',           chemin: '<pro>/<devis>.pdf', espace: 'devis',
        nom: 'DEV-2026-0001.pdf', pourquoi: null,
        octets: bloc.document_octets, empreinte: bloc.document_etag },     // prouvable (MD5)
      { genre: 'decennale',       chemin, espace: 'documents',
        nom: 'DEV-2026-0001 - Attestation decennale.<ext>',
        pourquoi: LIGNE_DECENNALE, fin: 'AAAA-MM-JJ' },
      { genre: 'signe',           chemin, espace: 'documents', nom: '… - <intitulé nettoyé>.<ext>',
        pourquoi: '<la phrase du signe, telle que la page l’imprime>' },
      { genre: 'sous_traitant',   chemin, espace: 'documents', nom: '… - <raison sociale nettoyée>.<ext>',
        pourquoi: '<la phrase du sous-traitant>' },
    ],
    manquent: [ { genre, pourquoi } ]   // la page cite une pièce que le bloc ne désigne pas
  }
| { ok: false, raison: 'bloc' | 'pas_range' | … }
```

Règles :
1. **La même condition que la composition, écrite UNE fois.** La règle du « signe retenu » vit
   aujourd'hui EN LIGNE dans `composerLeDocument` (`document-devis.js:948-962`). Deux voies :
   - (a) **extraire** cette boucle en une fonction exportée (`signesRetenus(instantane)`), appelée par la
     composition ET par `piecesADonner` — la sortie du document ne change pas d'un caractère, donc
     `VERSION_COMPOSITION` ne monte pas et la règle 1 de livraison (migration de `rendus_acceptes()`) ne
     s'applique pas ; B.15 et les deux références des pages le PROUVENT (DÉDUIT des règles de
     `verifier-apercu`) ;
   - (b) un **miroir** dans `piecesADonner`, tenu par une parité (le prototype §2.6) ;
   - **jamais** une clé de plus dans le document composé (`pieces`, par exemple) : le document changerait,
     `VERSION_COMPOSITION` monterait, et tout devis déjà validé en composition 5 ne pourrait plus être
     recomposé que dans ses versions (la règle de 2c-3b) — un coût sans bénéfice.
2. **La décennale** : la page imprime UNE ligne, mais **plusieurs attestations peuvent être valables**
   (deux contrats, ou un renouvellement saisi avant l'échéance de l'ancien). Le prototype donne TOUTES
   les valables (§2.6, variante « deux décennales valables » : la page dit 1 ligne, le prototype rend
   2 fichiers). **À trancher** : toutes les valables, ou la seule à fin la plus tardive (la règle de
   `finDeLAttestation`, `devis.js:5853-5872`).
3. **Le sous-traitant « sans certificat »** : la page dit « son justificatif à annexer » même quand le
   chemin est vide (`couvert` OU `sans_certificat`) ; un tel devis ne se valide pas par l'application
   (le rang 14 exige le justificatif, `sousTraitantComplet`, `devis.js:8402-8417` ; OP030) mais un client
   modifié peut l'avoir validé. `piecesADonner` le rend dans **`manquent`**, jamais en silence (MESURÉ
   par la variante « sous-traitant valable SANS justificatif » : 1 phrase, 0 fichier, 1 manquant).
4. **Le jour** est celui de l'INSTANTANÉ (`i.jour`), jamais celui du téléphone : une pièce valable le
   jour de la validation et échue depuis reste la pièce que la page cite (la page est figée). Un avis
   « ce label a expiré depuis la validation » serait un CHOIX (§6).
5. **Le nom lisible** : jamais le chemin (`<uuid>/attestation-assurance-1790….pdf`, qui porte
   l'identifiant du compte) ; l'extension se lit dans le CHEMIN rangé (`types-fichiers.js`), le nom se
   nettoie comme `morceauDeChemin` (pas de `/`). Le préfixe du numéro groupe les fichiers chez le client.
6. **L'ordre** : le devis, puis la décennale, puis les signes, puis les sous-traitants — l'ordre de la
   page (les informations avant le bloc 12).

**Le contrôle de parité qui va avec** (DÉDUIT) : pour chaque cas du corpus (les 36 de
`cas-instantane.json`, les cas de B.15, les exemples, et des variantes adverses écrites dans le contrôle),
composer le document par la VRAIE composition et comparer à `faitsDeLApercu` — qui compte DÉJÀ ce que la
page dit : `decennale` (la ligne, par égalité) et `justificatifs` (`piecesDeLEnergie`)
(LU `src/lib/composition-apercu.js:76-80`, `:107-121`) — puis, pièce par pièce, que la phrase de la page
qui la cite contient l'intitulé ou la raison sociale. Une parité sur des NOMBRES seuls ne voit pas deux
pièces échangées.

### 2.6 La parité, mesurée sur un prototype (MESURÉ)

`node /tmp/claude-0/s/356276643999/scratchpad/2c-4/lecture-code/proto-pieces.mjs` (lancé depuis le
dépôt) : le prototype `piecesADonner` (écrit à part, en miroir), comparé à ce que la VRAIE composition
(`documentDuDevis`) imprime, sur les 36 situations de `supabase/cas-instantane.json` (la sortie de la
vraie fonction `instantane_du_devis`) : **36 cas composés, 0 écart**.

`node …/proto-variantes.mjs` (9 variantes adverses du cas 1, que le corpus de la base ne contient pas) :
**0 écart** sur la condition ; une seule différence de NOMBRE, voulue et à trancher : « deux décennales
valables » → la page dit 1 ligne, le prototype rend 2 fichiers.

| variante | page (décennale · signes · sous-traitants) | prototype |
|---|---|---|
| deux décennales valables | 1 · 1 · 1 | 1 (2 fichiers) · 1 · 1 |
| décennale échue | 0 · 1 · 1 | 0 · 1 · 1 |
| `engage_decennale` faux | 0 · 1 · 1 | 0 · 1 · 1 |
| sous-traitant valable SANS justificatif | 1 · 1 · 1 | 1 · 1 · 1 (dont 1 MANQUANT) |
| labels des sous-traitants échus | 1 · 1 · 0 | 1 · 1 · 0 |
| signes sans certificat | 1 · 0 · 1 | 1 · 0 · 1 |
| « pour son entreprise » | 1 · 0 · 0 | 1 · 0 · 0 |
| sous-traitance « Non » | 1 · 1 · 0 | 1 · 1 · 0 |

Limites (dites) : le comptage se fait sur le TEXTE du document (`JSON.stringify` puis les fins de
phrases) ; le prototype n'est pas éprouvé par sabotage ; le corpus de la base n'a qu'une décennale
valable par cas et un seul travail coché couvert.

---

## 3. Les contrôles qui changeront

### 3.1 `scripts/verifier-imports.mjs`

- **L'enveloppe** : `'react-native-share': []` (LU `:297-306`) — s'ouvre pour UN fichier, dans le commit
  qui suit la décision (le module est déjà dans Opus Dev depuis le 26/11 : aucune reconstruction, DÉDUIT
  de CLAUDE.md « 2c-0 »).
- **La fermeture du démarrage** (LU `:517-534`) n'interdit aujourd'hui que `expo-print`,
  `react-native-webview`, `@cantoo/pdf-lib` et quatre fichiers de données : **`react-native-share` doit
  y entrer**. Le piège : `src/lib/partage.js` (le partage des publications) est importé EN HAUT
  d'`OpusApp.js:80` ; y mettre le `require` du module natif, même dans une fonction, est permis par la
  règle « au niveau du module » (un `require` dans une fonction n'entre pas dans la fermeture,
  `:481-484`), mais mélange deux partages et rend la garde H.2 de `verifier-apercu`
  (`../lib/partage` interdit dans l'aperçu) ambiguë. Un fichier à part est plus net (DÉDUIT).
- **La forme du chargement** : comme `devis-pdf.js` pour `expo-print`, un seul `require`, dans une
  fonction, APRÈS la sonde du module natif ; `verifier-apercu` F.2 le tient pour `expo-print`
  (LU `scripts/verifier-apercu.mjs:8527-8531`) — à reproduire pour `react-native-share` avec
  `TurboModuleRegistry.get('RNShare')` (ce n'est pas un module Expo : `requireOptionalNativeModule` ne
  le voit pas — DÉDUIT de `NativeRNShare.ts`).
- Un jumeau `.web.js` (Metro choisit la variante, K12) et l'import SANS extension, comme `devis-pdf`.

### 3.2 `scripts/verifier-devis.mjs` (section F de 2c-3b-4b, et 4a)

- **F.6 ter** fige les quinze propriétés de l'objet passé à `rangerDepuisLaFiche` (LU
  `:20563-20614`) : ne change pas, mais le don aura son jumeau (un objet écrit sur place, outils nommés).
- **F.5 bis** : la suppression prend `VERROU_DES_DEVIS` (LU `:20616-20625`) — le don devra être éprouvé
  contre elle (deux gestes sur le même devis).
- **F.7 (N18)** : l'ordre de la déconnexion (LU « F.7 la déconnexion ») — le dossier des copies à donner
  s'y ajoute, par son nom.
- **F.8** : « Rouvrir » télécharge et montre le CHEMIN LOCAL ; le bloc `try` de `rouvrir` est figé
  instruction par instruction (LU `:20684-20720`) — toute retouche de `rouvrir` (par exemple un MD5) se
  décide là.
- **B.4 ter** : les cinq props de `<FicheDevisValide>` (LU `:18517-18521`).
- **La copie en toutes lettres de `TEXTES_DE_LA_VALIDATION`** (LU `:18241`, `:18263`, `:18344`) :
  `listeVide` et `ficheFige` y sont, et changeront.
- Une section neuve : `piecesADonner` faite tourner (§2.5), la fonction de don faite tourner avec de faux
  outils (le scénario « la feuille annulée », « la feuille lève », « un PDF au mauvais MD5 », « une pièce
  absente », « la déconnexion pendant la préparation »), et ses copies de textes.

### 3.3 `scripts/verifier-legal.mjs` — les listes fermées du vocabulaire

**Lu exactement** (`:4645-4767`) :
- **N28bis** : les clés de `TEXTES_DE_LA_VALIDATION` sont classées « de 4a » (41, dont `listeVide` et
  `ficheFige`) ou « de 4b » (42) ; **83 clés au total, figé** (`toutes.length === 83`). Toute clé neuve
  de 2c-4 fait rougir N28bis : elle se classe (une troisième liste « de 2c-4 »).
- **N28** : la liste FERMÉE `TEXTES_4B` compte EXACTEMENT 42 + 3 + 1 + 12 + 10 = 68 textes.
- **Les mots interdits de 4b** (`MOTS_INTERDITS_4B`, `:4726-4741`), sur les textes de 4b seulement, avec
  une frontière de mot écrite à la main (`(?<![\p{L}_])`) :

  | mot | expression | ce qu'elle refuse |
  |---|---|---|
  | `remis` | `remis(?:e\|es)?` | « remis », « remise(s) » (« compromis » passe) |
  | `envoyé` | `envoyé(?:e\|s\|es)?` | « envoyé(e)(s) » — **« envoyer » et « enverrez » passent** |
  | `engage` | `engag\p{L}*` | « engage », « engagement »… |
  | `vérifi` | `vérifi\p{L}*` | sauf la consigne exacte « vérifiez votre réseau » |
  | `certifi`, `agréé`, `garanti` | racines | « certifié », « garantie »… |
  | `artisan` | `artisan\p{L}*` | sauf la branche du contrat |
  | `envoi` | `envois?` | **le NOM « envoi »** (DROIT-1 : « l’envoi au client n’existe pas encore ») |

  **« Envoyer à votre client » passe la règle** (« envoyer » n'est ni « envoyé » ni « envoi »), mais
  **toute phrase de 2c-4 qui dirait « Devis envoyé » ou « l’envoi » serait refusée si elle entrait dans
  cette liste** ; 2c-4 aura SA liste fermée, avec SES mots (DÉDUIT) : au moins « envoyé », « reçu »,
  « remis » (Opus ne sait pas si le client l'a reçu), « certifi », « garanti ».
- **N24** : le bloc d'historique qui suit `VERSION` doit commencer par « /* 17/12/2026 — VALIDER ET
  NUMÉROTER UN DEVIS » (`:4528-4538`) : une `VERSION` neuve (un texte légal changé) le fait rougir —
  à refaire avec le bloc de 2c-4.
- **§E.2** (`:4558-4600`) : les phrases figées de la copie figée, « Combien de temps », « Cookies et
  traceurs » (« Un document que vous rouvrez y est téléchargé, puis effacé quand vous le fermez, et à
  votre déconnexion. ») — **les copies à donner devront y être dites**, donc la phrase figée changera.
- **« Les clients que vous enregistrez »** (LU `src/data/legal.js:2507-2514`) : « aucun écran d’Opus ne
  les montre à quelqu’un d’autre — ni à un autre artisan, ni à votre client » — reste vrai (le don passe
  par les applications de l'artisan, pas par un écran d'Opus) ; mais la phrase « ne les transmet à
  personne » (`:2531`) doit être relue contre le geste (c'est l'artisan qui transmet).
- La CGU « Vos devis » (`:4544-4553`, MOT POUR MOT) ne parle pas de donner : une phrase de plus est une
  décision du propriétaire (et une `VERSION`).

### 3.4 `scripts/verifier-stockage.mjs`

- `METHODES_PERMISES` = `from, upload, getPublicUrl, createSignedUrl, createSignedUrls` (LU `:105`) :
  la lecture des pièces par `createSignedUrl(s)` passe ; une `list` sur `documents` (pour relire l'eTag
  d'une pièce) est-elle permise par ce contrôle ? `relireLeDocument` fait déjà une `list` sur `devis` —
  à vérifier en le construisant.
- La règle des fonctions du logo (`:519-563`) vise les fonctions dont le NOM contient « logo » ; une
  fonction de don qui lirait le logo n'en a pas besoin (le PDF est déjà composé).
- C : chaque espace créé est vidé par la fonction `compte` — rien de neuf si aucun espace n'est créé.

### 3.5 `scripts/verifier-apercu.mjs`

- **H.2** (LU `:9790-9802`) : ni `react-native-share`, ni `partage`, ni `Share` dans
  `ApercuDevis.js`, `CarteApercu.js`, `etapes-apercu.js`, `AfficheurPdf.js`, `AfficheurPdf.web.js` —
  **le don ne se pose ni dans l'aperçu ni dans l'afficheur** ; à garder tel quel (la fiche n'est pas
  dans cette liste).
- F.2 (`:8533-8538`) : `devis-pdf.js` n'importe pas `react-native-share` en haut.
- **La page ne doit PAS changer** : « à joindre » / « à annexer » restent (la page est figée ; Opus ne
  sait pas si la pièce est partie). B.15, les références des pages, `CODES_DU_GABARIT`,
  `CODES_DU_TAMPON_VALIDE` et H.6 (onze empreintes) restent verts si 2c-4 ne touche ni la composition,
  ni le gabarit, ni les tampons (DÉDUIT).

### 3.6 `scripts/lire-exports.mjs` (le job `verifier` de GitHub)

- Le plafond : `PLAFOND_HBC_IOS = 8227733` (LU `:163`) ; sur `3ed50ac`, 8 074 219 octets mesurés par
  GitHub (CLAUDE.md), 153 514 de marge. Le code JavaScript de `react-native-share` entrera dans le
  paquet publié (un `require` dans une fonction est quand même relevé par Metro : la leçon de M0) — son
  coût n'est pas mesuré ici (la lecture « technique » s'en charge).
- Une MARQUE de présence, comme pour `pdf-lib` (`PDFHexString`), prouverait que l'enveloppe atteint le
  paquet iOS ; et une contre-épreuve qu'aucun fichier de `src/` n'écrit cette marque (DÉDUIT du modèle
  existant).

### 3.7 `scripts/mesure-devis.mjs` (au navigateur, hors `npm run verifier`)

- **`BOUTONS_HORS_DE_LA_FICHE`** = `/^(Rouvrir le document|Ranger le document|Valider et numéroter|Envoyer à votre client)$/`
  et **`ENVOI_PAS_ENCORE = 'Envoyer à votre client'`** (LU `:11407-11408`) : la section 4a
  « …aucun BOUTON … aucun envoi » (`:11521-11522`) REFUSE ce bouton et ce texte sur la fiche au
  navigateur. **Au navigateur, il ne doit toujours pas y avoir de bouton** (le don se fait sur iPhone) ;
  mais le TEXTE de la phrase « sur iPhone » du don le contiendra peut-être : à changer en le disant.
- `FIGE_4A` (`:11389`) : la copie de `ficheFige`.

### 3.8 Ce qui se vérifie au navigateur, et ce qui ne s'y vérifie pas

**Se vérifie au navigateur** (en démonstration, et sur la vraie base par `page.route`) :
- la fiche : la place du bouton (absent au navigateur), la phrase « sur iPhone », les textes changés
  (`ficheFige`, `listeVide`), la hauteur et les cibles de 44 points ;
- sur la vraie base : la liste de `documents` (un POST), les adresses signées NEUVES des pièces (leurs
  réponses 200), et la forme de ce qu'elles rendent ;
- **la fonction de don sous `node`**, avec de faux outils (comme F.4 de 4b) : TOUTE la logique (ordre,
  verrou, MD5, pièce absente, annulation, erreur, déconnexion), et `piecesADonner` sur le corpus.

**Ne se vérifie PAS au navigateur** :
- **`react-native-share` lui-même** : ni son chargement (TurboModule, nouvelle architecture de RN 0.86,
  jamais exécuté : il a compilé le 26/11), ni la feuille iOS, ni plusieurs fichiers à la fois, ni ce que
  Mail, Messages, WhatsApp ou AirDrop font de plusieurs pièces mélangées (PDF + JPEG), ni le nom des
  pièces jointes chez le destinataire, ni ce que rend `success` pour chaque activité ;
- le téléchargement par `File.downloadFileAsync` et le MD5 (`File.md5`) : `devis-pdf.web.js` n'a que des
  jumeaux qui ne font rien (LU `src/lib/devis-pdf.web.js:105-120`) ;
- la permission « Enregistrer dans Photos » (une image dans la feuille propose « Enregistrer l’image ») ;
- VoiceOver sur la feuille ; le temps d'une préparation sur un réseau de chantier.

---

## 4. Les points ouverts de `docs/A-FAIRE.md` étiquetés pour 2c-4

| point | lu | ce que 2c-4 doit en faire (proposition) |
|---|---|---|
| **SEC-4 du blocage** — OP031 se contourne en détachant la demande du BROUILLON ; « la question se posera vraiment à l'envoi » | `docs/A-FAIRE.md:8041-8046` ; `schema.sql:20041-20059` | Après la validation, le lien d'un devis ne bouge plus (OP003 ; seule la cascade d'une demande supprimée le vide). Le don passe par les applications de l'artisan, hors d'Opus : **Opus ne peut pas empêcher un e-mail**. Trois voies : (a) rien (un blocage dans Opus ne coupe pas le téléphone de l'artisan) ; (b) une politesse : relire `quote_request_id` / `sos_request_id` du devis et `est_masque()` avant d'ouvrir la feuille, et le dire ; (c) un avis non bloquant. **À trancher.** |
| **SEC-4 du rangement** — « garder l'eTag du fichier ENVOYÉ avec l'envoi, et ne pas élargir la suppression d'ici là » | `docs/A-FAIRE.md:8639-8642` | Sans trace en base, rien à garder : le MD5 du PDF donné = `bloc.document_etag` au moment du don (vérifié, pas gardé). Avec une trace (§5, B), l'eTag envoyé s'y range. **La suppression d'un devis DÉJÀ donné** : à trancher (aujourd'hui permise, Q2). |
| **« Enregistrer dans Photos »** — « rien ne s'en sert encore : 2c-4 décidera » | `docs/A-FAIRE.md:5322-5325` ; texte français déjà dans `app.json:28` | Une pièce JPEG dans la feuille fera proposer « Enregistrer l’image » par iOS (DÉDUIT) et poser la question d'autorisation. Deux voies : la laisser (le texte français existe), ou l'exclure (`excludedActivityTypes`, LU `ios/RNShare.mm:363-366`). **À trancher**, avec les autres activités qui ne donnent rien au client (Copier, Assigner à un contact, Imprimer…). |
| **CONTRE-SEC-1 côté base** — un appel direct à `valider_devis` valide une page qui porte un crochet | `docs/A-FAIRE.md:8005-8021` ; `9007-9009` | Le don est le moment où un tel devis PARTIRAIT. Garde applicative possible sans migration : recomposer le document depuis le bloc (`documentDuDevisValide`) et refuser le don si la page porte un « [à compléter : » (`compterLesCrochets` compte sur le HTML, LU `composition-apercu.js:182-186` ; le document seul a `marqueursDeLaPage`, qui ne compte pas « voir l’en-tête »). Coût : les polices et le gabarit pour un simple refus. Ou rien (seul un client modifié y arrive). **À trancher.** |
| **Le cache du réseau de diffusion** — « ouvrir un document, et le transmettre au client, par une adresse de LECTURE signée neuve … ne jamais prendre un fichier relu pour le fichier rangé sans comparer son empreinte à l'eTag du bloc » | `docs/A-FAIRE.md:8706-8718` | Pour le PDF : adresse signée NEUVE, téléchargement, `File.md5` comparé à `bloc.document_etag` (sans ses guillemets) ; un écart refuse le don. Pour une pièce : adresse signée neuve, et MD5 comparé à l'eTag relu par la LISTE (un POST) — la preuve est « objet actuel », pas « objet du jour de la validation ». **« Rouvrir » ne compare que la taille** (`devis-pdf.js:388-391`) : l'aligner est un choix. |
| **`react-native-share` pas validé par Expo pour le SDK 57** — « s'il ne marchait pas, un petit module Expo local — une construction de plus » | `docs/A-FAIRE.md:5339-5342` | Le premier geste de 2c-4 sur l'iPhone est de l'APPELER ; prévoir dans le cahier ce qui se passe s'il échoue (la phrase, et le plan B). |
| **La boîte e-mail Opus** (idée du propriétaire) | `docs/A-FAIRE.md:6745-6752` | Hors de 2c-4 : « 2c-4 se construit d'abord avec la feuille de partage ». |
| **Les textes à montrer** | `docs/A-FAIRE.md:8888-8902` | 2c-4 en ajoutera : la liste à montrer au propriétaire s'allonge (le bouton, la préparation, les refus, la phrase « sur iPhone », `ficheFige`, `listeVide`, les noms des pièces jointes). |
| **CODE-1 de 4a / 200 places** — « Plus tard » | `docs/A-FAIRE.md:9014-9015` | Sans effet sur le don. |
| **SECURITE-3** — un objet absent pris pour une panne de réseau par « Rouvrir » | `docs/A-FAIRE.md` (b) | Le don lira le même objet : distinguer « absent » de « réseau » (une 404 de l'adresse signée), dans les deux gestes. |

---

## 5. Faut-il une MIGRATION ?

**Rien dans le don ne l'EXIGE** : le bloc a le chemin du PDF et son eTag, et les chemins des pièces ;
les règles du stockage permettent déjà de les lire par adresse signée (DÉDUIT des §1 et §2).

### Option A — rien en base

- Le don est un geste du téléphone : préparer, prouver le PDF, ouvrir la feuille, effacer les copies.
- **Ce que l'écran peut dire** : seulement ce qui vient de se passer dans cette séance (« Feuille
  fermée », « Mail choisi »…), jamais « ce devis a été donné » à la prochaine ouverture ni sur un autre
  téléphone. Le stockage local (`AsyncStorage`) est réservé aux commodités par appareil (CLAUDE.md) :
  il ne peut pas porter un « déjà donné » fiable.
- **Coût** : aucun de migration ; mais `ficheFige` doit être réécrit pour rester vrai sans savoir
  (« Opus ne sait pas si … »), et SEC-4 du rangement reste ouvert.

### Option B — une table de trace (`devis_dons` par exemple)

Une ligne par don dont la feuille a rendu `success` : `devis_id, pro_id, donne_le` (posé par la base),
`activite` (le nom de l'activité iOS : Mail, Messages…), `document_etag` (le MD5 du PDF donné),
`pieces` (chemin, MD5, octets de chaque pièce donnée), avec la clé composée `(devis_id, pro_id)` vers
`devis` en `on delete cascade`.

- **Bénéfices** : la fiche et « Mes devis » peuvent dire « Donné le 23/12 par Mail » sur tous les
  téléphones ; SEC-4 du rangement fermé (l'eTag envoyé est gardé) ; une base pour 2c-5 (ranger les devis
  remis) et pour la signature ; une preuve de CE QUI a été donné (les empreintes des pièces).
- **Ce qu'elle ne prouve pas** : que le client l'a reçu — `success` dit seulement qu'une activité s'est
  terminée (Copier, Enregistrer dans Fichiers comptent aussi), et un e-mail peut rester en brouillon
  (DÉDUIT de `RNShare.mm:369-385`). Le mot doit rester « donné » ou « préparé », jamais « reçu ».
- **Coût, d'après les règles du projet** :
  - la migration : construite depuis `schema.sql`, simulée sur une imitation, gardée par son md5, aucun
    ordre `drop`/`delete`, Opus fermé sur les deux iPhone, relevés avant et après, appliquée AVANT le
    `git pull` ;
  - RLS `est_mon_entreprise` / `mes_entreprises()`, `revoke all … from anon`, ni `truncate` ni
    `references` pour `authenticated`, l'écriture par une fonction (`security definer` qui révoque
    PUBLIC, la règle des permissions Supabase) ou par une politique d'insertion seule (aucune
    modification, aucune suppression par le client : une trace qu'on récrit ne prouve rien) ;
  - **l'export RGPD** : une clé de plus dans `mes_donnees()` (la DERNIÈRE fonction du fichier), et
    « Ce que nous collectons » / « Combien de temps » / la base légale dans `legal.js`, donc une
    `VERSION` (N24) ; `verifier-legal` classe chaque colonne lue dans le schéma (le modèle de
    `CLASSEMENT_4B`, `:4604-4640`) et relève toutes les tables de `public` (« Ce que les autres voient
    de vous ») ;
  - **la suppression de compte** : la cascade depuis `devis` suffit (DÉDUIT de la clé composée) ;
    l'essai `suppression-compte` s'élargit ;
  - **les essais SQL** : un essai neuf dans la liste fermée de `jouer-essais-sql.mjs`, son oracle par
    `--figer`, `FIGES` de `verifier-atelier` qui passe de 37 à 38 essais ;
  - **la suppression d'un devis donné** : la trace part avec lui (cascade) — à décider si un devis donné
    peut encore se supprimer (Q2 du 10/12 ne le distinguait pas).

### Option C — deux colonnes sur `devis_figes` (le dernier don)

`document_donne_le`, `document_donne_etag` : écrites par une fonction `security definer`, la seule
exception au figeage (comme `ranger_le_document` pour les colonnes du document). Plus légère que B, mais
elle mêle au « figé » une colonne qui change, ne garde que le DERNIER don, et ne garde pas les pièces.
`fige_le_bloc` et ses contrôles (la forme entière dans `verifier-legal`) changent.

### Option D — figer les empreintes des pièces à la validation (indépendante de A/B/C)

`valider_devis` relèverait, pour chaque chemin cité, l'eTag et la taille de l'objet, dans le bloc
(une colonne `pieces jsonb` de `devis_figes`). Le don prouverait alors que chaque pièce est celle du JOUR
DE LA VALIDATION. **Coût élevé** : `valider_devis` change (sa forme entière est figée dans
`verifier-legal`, `CORPS_VALIDER`, `:1137`), `devis_fige_check` et `fige_le_bloc` aussi, l'essai 55 et
les procédures à deux sessions, et les devis DÉJÀ validés n'auraient pas ces empreintes (aucun sur la
vraie base aujourd'hui : 0 bloc figé, MESURÉ le 22/12). C'est aussi la promesse non tenue de
`champs-instantane.json` (« 2c-3 copie le FICHIER »), sous une forme plus légère qu'une copie.

**Ne pas trancher ici** : A est le minimum honnête ; B donne la mémoire du geste ; D est la seule preuve
des pièces. Elles se combinent (A+D, B+D).

---

## 6. Ce que le cahier doit trancher

1. **Le nom du bouton** : « Envoyer à votre client » (annoncé avec Q1 le 10/12, et guetté par
   `mesure-devis`) — alors qu'Opus ne sait pas si l'envoi a lieu —, ou un autre (« Donner à votre
   client », « Partager le devis ») ; et la phrase « sur iPhone » qui le remplace au navigateur et sur
   Android.
2. **Le don pendant l'essai** : permis (le PDF porte « Document d’essai — sans valeur »), avec une phrase
   qui rappelle de ne pas le donner à un vrai client ; ou réservé à Opus Dev ; ou fermé tant que
   `STATUT` vaut `'essai'` (mais alors 2c-4 ne s'essaie pas sur l'iPhone du propriétaire).
3. **La trace** : option A, B, C (et D) du §5 — c'est la seule décision qui impose une migration.
4. **Ce que la fiche dit après une feuille fermée** : rien ; « Feuille fermée » ; « Mail choisi » (le nom
   de l'activité) — jamais « envoyé ». Et le nouveau texte de **`ficheFige`** et de **`listeVide`**.
5. **Les pièces de la décennale** : toutes les attestations valables, ou la seule à la fin la plus
   tardive.
6. **Une pièce absente ou illisible** (anormal mais possible) : refuser le don en la nommant, ou donner
   sans elle en le disant ; et une pièce que la page cite sans chemin (`manquent`).
7. **Prouver le PDF** : MD5 du fichier téléchargé = eTag du bloc (refus sinon), oui/non ; et aligner
   « Rouvrir le document » sur la même preuve (aujourd'hui la taille seule).
8. **Prouver les pièces** : MD5 = eTag relu par la liste (objet actuel) suffit-il, ou faut-il l'option D
   (objet du jour de la validation) ?
9. **Les types** : donner une pièce HEIC / WebP / TIFF telle quelle, la refuser, ou avertir ; et une
   limite de poids totale (plusieurs dizaines de Mo possibles ; un JPEG de 8 Mo existe déjà sur la vraie
   base).
10. **Les noms des fichiers chez le client** : « DEV-2026-0001.pdf », « DEV-2026-0001 - Attestation
    decennale.pdf »… ; accents ou non ; jamais un chemin ni un UUID.
11. **Le texte joint** : un objet de courriel (`subject`) et/ou un message prérempli (`message`), ou rien
    (un message ajoute aussi un élément texte à AirDrop et à « Enregistrer dans Fichiers » — DÉDUIT, à
    essayer).
12. **Les activités iOS exclues** : « Enregistrer l’image » (Photos), « Copier », « Assigner à un
    contact », « Imprimer »… — et si « Copier » ou « Enregistrer dans Fichiers » comptent comme un don.
13. **SEC-4 du blocage** : rien, une politesse, ou un avis (§4).
14. **CONTRE-SEC-1 côté application** : refuser de donner une page qui porte un crochet (recomposer pour
    compter), ou non.
15. **Le verrou du devis** : pendant la préparation seulement, ou aussi tant que la feuille est ouverte.
16. **Un devis déjà donné peut-il encore se supprimer** (Q2 du 10/12 ne le distinguait pas ; SEC-4 du
    rangement disait « ne pas élargir la suppression ») — n'a de sens qu'avec une trace (B/C).
17. **La fonction pure `piecesADonner`** : extraire la règle du « signe retenu » de la composition (une
    seule écriture, sortie inchangée, prouvée par B.15) ou un miroir tenu par une parité.
18. **L'enveloppe** : un fichier neuf (`src/lib/partage-devis.js` et son jumeau `.web.js`), distinct de
    `src/lib/partage.js` chargé au démarrage ; `react-native-share` ajouté aux interdits de la fermeture
    du démarrage ; une marque dans `lire-exports`.
19. **Le plan B si `react-native-share` ne marche pas** sur l'iPhone (module Expo local, une
    reconstruction) — et l'ordre : l'appeler sur l'iPhone AVANT de construire tout le reste ?
20. **Les textes légaux** : la phrase des copies à donner dans « Cookies et traceurs » (effacées quand ?
    — à la fin de la feuille, au prochain don, à la déconnexion), « ne les transmet à personne », une
    phrase de la CGU sur le don ; donc une `VERSION` et un bloc d'historique (N24).
21. **La démonstration** : une graine validée de plus, avec une décennale et un signe, pour qu'une
    mesure au navigateur voie au moins la phrase et le décompte des pièces.
22. **Android** : la même phrase « sur iPhone », ou rien ; le module n'a jamais été construit pour Android.
