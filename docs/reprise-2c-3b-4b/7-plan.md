# Plan reconstruit de 2c-3b-4b — « Valider et numéroter » (v1)

Écrit le 16/12/2026 au soir (heure de Paris), après la perte de la
construction (voir `LISEZ-MOI.md`). Ce plan remplace le plan v2 perdu. Il est
écrit pour qu'un agent reconstruise chaque étape **sans rien deviner** : chaque
fonction a sa signature, ses entrées, ses sorties, ses issues et la
vérification qui la tient ; chaque texte affiché a sa clé, son texte mot pour
mot, sa place et son statut.

Sources : les six fichiers de ce dossier ; `CLAUDE.md` (« Valider et numéroter
un devis — étape 2c-3b ») ; `docs/A-FAIRE.md` (« Après l'étape 2c-3b-0 » à
« -4a ») ; `docs/PLAN-DEVIS.md` 10.34 ; le code à `a545e3f` (4a compris) ;
la vraie base, lue par sa FORME (§2).

**Ce plan corrige dès le départ** CODE-1 (le seul constat moyen de la seule
relecture rendue, `5-relecture-du-code.md`) et les quatre constats mineurs de
la même relecture (§A.4, §A.5, §B.1, §C.4, §D.2).

## 0. Légende et règles qui valent pour toute la reconstruction

### 0.1 Le statut d'un texte

| marque | veut dire |
|---|---|
| **APPROUVÉ** | le propriétaire a dit oui à CE texte. Seul cas : aucun aujourd'hui — la CGU « Vos devis » approuvée le 15/12 est PERDUE, sa reproposition (§E.1) est à lui faire approuver de nouveau |
| **CAHIER (reproposé)** | la clé et l'idée viennent du cahier v2 perdu ; le texte mot pour mot est perdu et REPROPOSÉ ici ; il s'affichera pour la première fois — à montrer |
| **PLAN** | texte du plan v2 perdu, gardé mot pour mot dans `2-notes-de-fin.md` §4.1-4.2 — à montrer |
| **NOUVEAU** | écrit par CE plan (CODE-1, mineurs, CGU) — à montrer |
| **EXISTANT** | déjà dans le code à `a545e3f`, inchangé |

Aucun texte n'est « approuvé » parce qu'il était dans la construction perdue :
la reconstruction les reprend, et ils se montrent tous au propriétaire (§12).

### 0.2 Ce qui ne se rediscute pas (décisions du propriétaire)

- le bouton s'appelle « Valider et numéroter » ; « Mes devis » dit « Validé » ;
  le nom interne reste `remis` (Q1, 10/12) ;
- un devis validé se SUPPRIME en entier, après confirmation, et son numéro
  n'est jamais redonné (Q2, 10/12) — déjà fait par 4a ;
- la CGU « Vos devis » entre maintenant ; l'écran de ré-acceptation viendra
  dans une petite étape à part avant le premier vrai devis (Q3, 10/12) ;
- le bouton n'apparaît que dans la présentation ENREGISTRÉE (Q4, 10/12) ;
- les 200 places de « Mes devis » : plus tard (CODE-2) ;
- la pastille « Validé » en NOIR (décision 3, 15/12) ;
- le nom du client FIGÉ sur la carte d'un devis validé, par une seconde
  lecture de `devis_figes`, sans migration (décision 4, 15/12) ;
- CONTRE-SEC-1 : l'application refuse de valider une page qui porte un
  crochet à compléter (décision 5, A1) ;
- pC : les icônes par sous-chemin (Feather et MaterialCommunityIcons de
  `@expo/vector-icons`) et une garde contre l'index (décision 6) ;
- piste B : une rangée de 45 points sous le document (1 point de filet +
  44 points de bouton), une phrase sur deux lignes au plus, « Détails de la
  fabrication » (Opus Dev) en DERNIÈRE ligne du dépliant « Ce que montre cet
  aperçu », pour garder 60 % de la hauteur à 320 × 568 (décision 7) ;
- l'alarme du poids reste 8 227 733 octets pour le `.hbc` iOS ; sous 15 000
  octets de marge, on prévient le propriétaire AVANT de continuer ;
- **AUCUNE migration** : `supabase/schema.sql` ne change pas d'un octet ;
- **aucun vrai devis ne se valide pour un vrai client avant la réponse d'un
  juriste à J-V1**.

### 0.3 Règles de travail (chaque étape)

- Le travail lourd (copies, exports, essais, navigateur) se fait sous
  `/dev/shm`, `TMPDIR=/dev/shm/<étape>/tmp` (Hermes grave TMPDIR dans le
  `.hbc` : une mesure de poids se fait dans le dépôt, avec le vrai
  `node_modules`, `--clear`, et le même TMPDIR d'une mesure à l'autre).
- Un caractère invisible (U+00A0, U+202F, U+200B) ne s'écrit jamais brut :
  `\u00a0` dans une chaîne JavaScript, `chr(n)` dans le SQL, et un script
  Python (`chr(92)`) quand l'outil d'édition risque de transformer la barre
  oblique ; on relit les octets (`od -c`) après chaque écriture de ce genre.
  Les textes affichés de 4b n'en contiennent aucun : guillemets « » avec des
  espaces ordinaires, apostrophe typographique ’, comme les textes voisins
  (mesuré : `OP030_un` de `erreurs.js`).
- On n'arrête que les processus qu'on a lancés, par leur numéro (`kill --
  -<pgid>`), jamais `pkill -f`.
- Chaque étape finie est **commitée ET poussée** (la leçon du 16/12), par
  chemins nommés un par un, avec « NE PAS FAIRE git pull » dans le titre
  jusqu'à la fin de 4b (§11).
- Chaque étape mesure le poids (les quatre exports comme le job GitHub,
  `lire-exports`) : sous 15 000 octets de marge, ARRÊT et question au
  propriétaire.

## 1. Ce qui existe (4a, `a545e3f`) et ce qui manque

### 1.1 Ce qui existe et sert tel quel

| où | quoi |
|---|---|
| base (vraie base = `schema.sql`, §2) | `valider_devis`, `ranger_le_document`, `mes_devis_en_liste`, `apercu_du_devis`, `rendus_acceptes`, `statut_d_opus`, `empreinte_de_l_apercu`, `devis_figes`, l'espace privé `devis` et ses trois règles |
| `src/lib/devis.js` l.8980-9503 | 4a : `cheminDuDocument`, `ETATS_DE_LA_LISTE`, `trierCommeLaBase`, `LIENS_DE_LA_LISTE`, `TEXTES_DE_LA_VALIDATION` (41 clés de 4a), `remplirTexte`, `estValide`, `etatDansMesDevis`, `compteDesDevis`, `titreDeLaListe`, `pastilleDeLaListe`, `jourDeValidation`, `libelleCarteDevisValide`, `ligneDeSesDevis`, `libelleDeSesDevis`, `phraseDesDevisDuClient`, `ligneDesDevisDeLaDemande`, `avecLesLiens`, `etatDuDevisValide`, `ficheDuDevisValide`, `issueDeLaSuppression`, `issueInconnueDeLaSuppression`, `relireLaSuppression`, `estUnFichierDuDevis`, `rangerDansMesDevis` |
| `src/lib/erreurs.js` | `REFUS_VALIDATION` (OP003_*, OP027 à OP034), `estUnRefusDefinitif`, `messageClair` |
| `src/lib/etapes-apercu.js` | `creerSeance` (`gardee = { donnees, instant, controle }`), `faitsDeLaPage` (5 clés), `phraseDeLEnregistrement(bilan)`, `TEXTES_DE_L_ECRAN` (`numeroEtDate`), `PHRASES_DE_LA_SEANCE` (`prefixeEnregistrement`) |
| `src/lib/composition-apercu.js` | `composerLeDevisValide({ bloc, devis, logo }, polices, options)` (refus `versions`, `logo` → genre `reseau`/`introuvable`/`illisible`, `presentation_inconnue`, `forme_base`), `faitsDeLApercu` |
| `src/lib/fabrication-apercu.js` | `fabriquerLeDevisValide({ html, textes, numeroAffiche, voisin, provisoire })` (le PDF `<devisId>-<n>.pdf` et son voisin `.json`), `PHRASES_DU_DEVIS_VALIDE` (`marque`, `ecriture`) |
| `src/lib/devis-pdf.js` / `.web.js` | `composerPourLeDevisValide`, `fabriqueDuTelephone`, `effacerLesDevisValides`, `effacerLesFichiersDuDevis` |
| `src/lib/storage.js` | `envoyerFichier`, `envoiTelephone`, `ESPACES_PRIVES` (avec `devis`), `adresseTemporaire`, `lireLeLogo` |
| `src/lib/api.js` | `mesDevisSupabase` (`mes_devis_en_liste` + liens par paquets de 50), `unDevisSupabase`, `COLONNES_DU_BLOC`, `unDevisValideSupabase`, `supprimerDevisValide`, `documentDuDevisEncoreLa`, `supprimerLeDevisValideSeul`, `apercuDuDevisDeLaBase{Supabase,Demo}`, `devisDeLaDemande` (avec `statut`), `baseDevisDeDemo()` |
| `src/data/devis-demo.js` | les jumeaux : `blocs`, `compteurs`, `objets`, `valider` (attend `validation` injectée : `apercuDe`, `rendusAcceptes`, `blocageDe`, `fichierAbsentDe`), `ranger`, `enListe`, `unValide`, `supprimerValide`, `aLeDocument`, `poserEchecSuppression`, `poserObjet`, `retirerObjet`, `graines` |
| écrans | `FicheDevisValide.js` (272 lignes : lecture, suppression), `DevisScreen.js` (trois états), `SaisieDevisScreen.js` (`onDevisValide`, passation OP003, `lireLApercu` qui rend déjà `donnees.validation = { empreinte, rendus }`, `statut`, `motifs`, `logo`), `OpusApp.js` (`deconnexion`, `devisDevenuValide`, `ouvrirFicheDuDevis`), `ApercuDevis.js`, `CarteApercu.js`, `AfficheurPdf.web.js` |
| parité | `scripts/generer-cas-validation.mjs` (48 gestes), `supabase/cas-validation.json` (48), `supabase/essais-attendus/parite-cas-validation.txt` |

### 1.2 Ce qui manque (tout est à reconstruire)

`src/lib/validation-devis.js` (neuf) ; les 34 + 4 clés de texte de 4b ; la
séance qui garde la validation ; la composition qui rend `logoEntier` ; les
appels réseau de 4b ; la génération des fichiers ; les écrans (bouton,
confirmation, chaîne, Rouvrir, Ranger, pastille noire, client figé, piste B,
PAGE-7) ; pC ; les textes légaux et `VERSION` ; les contrôles F, G.8, N13, le
bloc 4b de `verifier-legal`, la section 4b de `mesure-devis`, II.11 de
`mesure-apercu` ; le banc.

## 2. Vérifié sur la vraie base, par la FORME (16/12/2026, connecteur SupabaseLecture)

Aucun contenu de ligne lu, aucune écriture.

| objet | relevé | conforme au dépôt |
|---|---|---|
| `valider_devis(p_devis uuid, p_empreinte text, p_composition integer, p_gabarit integer) returns jsonb` | `security definer`, exécutable par `authenticated`, PAS par `anon` ; md5 du corps `017eded7416c06e058c2021acee33abb` | oui |
| `ranger_le_document(p_devis uuid) returns jsonb` | definer, `authenticated` oui, `anon` non ; md5 `32303e548b13bc79c0ee533ecafe4cfa` | oui |
| `mes_devis_en_liste(p_limite) returns table(devis jsonb, etat text)` | invoker, `authenticated` oui ; md5 `47dcd2234bdb9e3bb7750d940dba96e6` | oui |
| `apercu_du_devis` | md5 `ce435d7a15834414c7d1271762fc0ec4` | oui |
| `rendus_acceptes()` | corps `select '[{"instantane": 3, "composition": 5, "gabarit": 6}]'::jsonb` (md5 `430688bc…`) | oui |
| `statut_d_opus()` | corps `select 'essai'::text` | oui |
| `empreinte_de_l_apercu`, `instantane_du_devis`, `motifs_refus_remise`, `tient_le_devis`, `fige_la_ventilation` | md5 `d78f3989…`, `fdd98dd8…`, `dfb2f516…`, `d980c2a5…`, `8e4f4e0a…` | oui |
| `devis_figes` | 11 colonnes, toutes lisibles par `authenticated`, aucune par `anon`, aucune modifiable ; `insert` refusé à `authenticated` ; règle « mes devis figes » `select` `to authenticated` `using (pro_id in (select mes_entreprises()))` | oui |
| espace `devis` | privé, 10 485 760 octets, `application/pdf` seulement ; règles « envoi de mes devis » (INSERT : dossier, nom exact, devis `remis`), « lecture de mes devis » (SELECT), « suppression de mes devis » (DELETE), toutes `to authenticated` ; aucune règle de remplacement | oui |
| comptes | 0 bloc figé, 0 devis « à ranger », 0 devis `remis`, 3 devis, 0 compteur | — |
| `preparer_suppression_compte` | md5 `b5267c6b8a529d707908d5f4da9a8661` ; le dépôt dit `771f8a4335f8ace3f8f189ea65127f2b` | **NON : la pièce de l'éditeur SQL (CON-1) n'est toujours pas collée** |

**Conséquence** : tout ce que 4b appelle existe avec les bons droits ; rien
n'est à migrer. Mais **avant que le bouton serve sur la vraie base**, le
propriétaire doit coller la pièce de l'éditeur SQL (`docs/A-FAIRE.md`,
« Après l'étape 2c-3b-1 ») : sans elle, la validation et la suppression du
compte peuvent s'interbloquer (40P01). Chaque message de commit de 4b le dit.

**Deux règles de livraison** (CLAUDE.md, 2c-3b) : 4b ne change pas la page
(`VERSION_GABARIT` 6, `VERSION_COMPOSITION` 5, `VERSION_INSTANTANE` 3, le
triplet de `rendus_acceptes()`) — donc aucune migration d'une ligne ; et le
compte des devis « à ranger » vaut 0 (relevé ci-dessus). **Si une étape
touche `devis-html.js`, `document-devis.js` ou un fichier qui compose la
page, ARRÊT** : 4b ne doit pas changer la page.

## Étape 0 — pC, les icônes par sous-chemin

**Pourquoi d'abord** : mesuré pendant la construction perdue, l'arbre de 4b
SANS pC faisait 8 236 017 octets de `.hbc` iOS, **8 284 au-dessus de
l'alarme**. pC retire 187 370 octets de `.hbc` (269 196 de JavaScript) :
`import { Feather, MaterialCommunityIcons } from '@expo/vector-icons'` charge
l'index, qui charge les 18 familles d'icônes. Le `.hbc` à `452c55d` :
8 166 526 octets.

1. `src/components/icons.js`, la ligne d'import devient deux :
   ```js
   import Feather from '@expo/vector-icons/Feather';
   import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
   ```
   (`node_modules/@expo/vector-icons/Feather.js` : `import Feather from
   './build/Feather'; export default Feather;` — lu.)
2. `scripts/verifier-devis.mjs` (≈ l.11994) : la règle
   `(ICO.match(/^import \{ Feather, MaterialCommunityIcons \} from '@expo\/vector-icons';$/gm) || []).length === 1`
   devient
   ```js
   (ICO.match(/^import Feather from '@expo\/vector-icons\/Feather';$/gm) || []).length === 1
   && (ICO.match(/^import MaterialCommunityIcons from '@expo\/vector-icons\/MaterialCommunityIcons';$/gm) || []).length === 1
   && !/from '@expo\/vector-icons';/.test(ICO)
   ```
3. `scripts/verifier-imports.mjs` : une garde nouvelle dans le visiteur de
   l'arbre (la fonction `charge(spec, n, forme)` voit `import`, `export …
   from`, `require`, `import()`) : un spec égal à `@expo/vector-icons` ou qui
   commence par `@expo/vector-icons/` est refusé **partout** sauf dans
   `src/components/icons.js`, et là seulement sous les deux formes
   `@expo/vector-icons/Feather` et `@expo/vector-icons/MaterialCommunityIcons`
   (un `import * as`, un `require`, un `import()`, un autre sous-chemin, ou
   l'index sont refusés, ligne et forme nommées). Un commentaire ou une chaîne
   qui nomme l'index ne rougit pas (l'arbre ne les voit pas comme imports).
4. Vérifié par : S1 (l'ancien import remis) et S2 (`require('@expo/vector-icons')`
   ajouté dans `icons.js`) rougissent `verifier-imports` ET `verifier-devis` ;
   la contre-épreuve (un commentaire qui nomme l'index) reste verte.
5. Poids : les quatre exports, `lire-exports` ; attendu une marge d'environ
   240 000 octets à ce commit (8 166 526 − 187 370 ≈ 7 979 000 ; la taille du
   `.hbc` n'est pas additive : MESURER, ne pas recopier).

## Étape A — `src/lib/validation-devis.js`, et les textes de `devis.js`

Fichier NEUF, qui n'importe que `devis.js`, `erreurs.js`, `etapes-apercu.js`
(seulement `phraseDeLEnregistrement`) et `instantane-devis.js`
(`VERSION_INSTANTANE`, `VERSIONS_DU_RENDU`, `STATUTS_EDITEUR`) : `node` le
fait tourner sans React Native. Aucune horloge cachée : tout instant est un
PARAMÈTRE.

### A.1 `peutValider(etat, plateforme) → { visible, phrase, cle, suite }`

- `etat` : l'état de la séance (§B.1) ; `plateforme` : `'ios' | 'android' |
  'web'` (passée par l'écran, jamais lue dedans).
- Rend `{ visible: true, phrase: null, cle: null, suite: 'valider' }` quand le
  bouton s'affiche ; sinon `{ visible: false, phrase, cle, suite }` où
  `suite ∈ { null, 'refaire', 'revenir' }` décide ce qui remplace le bouton
  (§D.1). Une seule porte : appelée UNE fois dans `src/`, par
  `ApercuDevis.js` (M1).

**Garde 0, muette** (`visible: false`, `phrase: null`, `suite: null`) : l'étape
n'est ni `pret` ni `web` ; la séance est un exemple (`etat.exemple`) ; le
devis est déjà validé (`etat.devis?.statut === 'remis'`) ; `etat.validation`
est absente (la démonstration sans jumeaux, un exemple).

**Les neuf règles, DANS CET ORDRE — la première qui échoue parle seule :**

| n° | règle | en échec | `cle` | `suite` |
|---|---|---|---|---|
| 1 | l'appareil : `plateforme !== 'android'` (iOS et le navigateur passent ; au navigateur la chaîne s'arrêtera à la fabrication, §A.3) | Android | `pasSurCetAppareil` | `null` |
| 2 | la base est prête : `validation.empreinte` est une chaîne de 32 caractères hexadécimaux minuscules ET `validation.rendus` est un tableau | autre forme, `null` | `basePasPrete` | `null` |
| 3 | la version : le triplet de l'application `{ instantane: VERSION_INSTANTANE, composition: VERSIONS_DU_RENDU.composition, gabarit: VERSIONS_DU_RENDU.gabarit }` est DANS `validation.rendus` (comparé champ par champ, jamais comme chaîne : la base range les clés autrement) | absent : si un triplet de `rendus` a une version PLUS GRANDE sur un des trois champs → `mettreAJour` ; sinon `basePasPrete` | `mettreAJour` / `basePasPrete` | `null` |
| 4 | le statut : `validation.statut ∈ STATUTS_EDITEUR` ET `validation.statut === etat.statut` (celui qui a composé la page) | sinon | `mettreAJour` | `null` |
| 5 | la liste « Pour le remettre » est lue : `etat.motifs` est un tableau | `null`/absente | `motifsNonLus` | `'refaire'` |
| 6 | la liste est vide : `etat.motifs.length === 0` | des points restent | `completer` | `null` |
| 7 | la présentation : `etat.presentation` (montrée) est connue (`PRESENTATIONS`) ET égale à la présentation ENREGISTRÉE (`etat.presentationEnregistree ?? 'epure'`) | inconnue → `presentationInconnue` ; autre → `revenirALaPresentation` (avec le NOM réel de l'enregistrée) | idem | `null` |
| 8 | le logo : `etat.faits.logoEntier ∈ { 'aucun', 'entier' }` | `'non_lu'` (et toute autre valeur, `undefined` compris) → `logoNonLu`, `suite: 'refaire'` ; `'tronque'` → `logoIncomplet`, `'refaire'` ; `'illisible'` → `logoIllisible`, `null` | voir | voir |
| 9 | aucun crochet à compléter sur la page (A1) : `compterLesCrochets(etat.html) === 0` | ≥ 1 | `marqueursSurLaPage` | `null` |

`compterLesCrochets(html)` (exportée) compte, dans le texte de la page, les
occurrences de `PREFIXE_MANQUE` (`'[à compléter : '`) et de
`PREFIXE_MANQUE_PARTICULIER` (`'[pour un particulier : '`) importés de
`document-devis.js` — **y compris « [à compléter : voir l’en-tête] »**, qui
n'est pas posé par `marquer()` et que la règle de la construction perdue ne
comptait pas (mineur de CODE-1 : A1 ne tenait que par le couplage D9). Elle
lit le HTML composé (gardé dans l'état, §B.1), jamais `marqueursDeLaPage`.

**Renumérotation par rapport à `3-banc.md`** : la construction perdue mettait
présentation, logo, crochets aux rangs 6, 7, 8 ; ce plan met « liste vide »
au rang 6 (pour que l'artisan soit d'abord renvoyé à « Pour le remettre »,
plus précis que le crochet qui en est le symptôme), donc présentation 7,
logo 8, crochets 9 (le filet de sécurité). Les sabotages S54, N8, N8bis, N16
se rejouent avec ces numéros (§Banc).

**Vérifié par** : F.1 (§F.1).

### A.2 `confirmationDeLaValidation(etat) → { titre, corps, essai, confirmer, annuler }`

- Datée par l'INSTANTANÉ (`etat.instantane.jour`, `etat.instantane.annee`,
  `etat.instantane.devis.validite_jours`), jamais par le téléphone : jamais
  `new Date()`, `Date.now()`, ni `jourAParis()` dans le fichier (F.2 le
  refuse).
- `corps` : `remplirTexte(T.confirmationCorps, [annee, jourFrancais(jour),
  validiteJours])`. `essai` : `T.confirmationEssai` quand
  `validation.statut === 'essai'`, sinon `null`.
- Rend `null` si l'un des trois faits manque (le bouton n'est alors pas
  touchable : c'est une forme de base que les règles 2 à 4 auraient dû
  arrêter ; F.2 le joue).
- **Vérifié par** : F.2 (la confirmation ENTIÈRE, sur trois jours dont le
  31/12 et le 01/01, en trois fuseaux et sous deux horloges fausses).

### A.3 `validerEtRanger(outils) → issue`

La chaîne, appelée par la saisie (§D.3) après « Valider et numéroter » dans
la confirmation. `outils` (tous injectés, pour que `node` la fasse tourner
avec de faux outils) :

```
{
  devisId, proId, etat,                 // l'état de la séance au moment de l'appui
  verrou: { prendre(devisId) → bool, rendre(devisId) },   // §A.5
  enregistrer() → bilan,                // attend la file (`attendreLaFile`)
  valider({ devisId, empreinte, composition, gabarit }) → r,   // §C.1
  relireLeStatut(devisId) → { ok, statut, numero } ,           // §C.1
  generation() → n,                     // §C.3
  fabriquer({ bloc, devis }) → f,       // §C.3, le PDF du devis validé
  envoyer({ uri, proId, devisId, octets }) → e,                // §C.2
  ranger(devisId) → g,                  // §C.1
  effacerLaPaire(uri),                  // §C.3
  plateforme,
  etapes(nom),                          // annonce l'étape à l'écran
  interrompu() → bool,                  // la séance a été arrêtée
}
```

**Les étapes, dans l'ordre** : `enregistrement` → `validation` →
`fabrication` → `rangement`.

**Les issues** (`genre`) :

| genre | quand | ce que la carte fait (§D.1) |
|---|---|---|
| `occupe` | `verrou.prendre` rend faux (un autre geste sur CE devis) | phrase `gesteEnCours`, aucun appel |
| `bloque` | le bilan d'enregistrement n'est pas sain | phrase `pasValide` + `phraseDeLEnregistrement(bilan)` sans son préfixe ; bouton gardé |
| `interrompu` | `interrompu()` vrai AVANT l'appel à `valider` | rien (la carte est partie) |
| `refus` | `valider` rend un refus définitif AVANT le numéro : OP027, OP028, OP029, OP030, OP031, OP032, OP033 | `suite: 'refaire'` pour OP029 et OP030 ; `suite: 'revenir'` pour les autres ; la phrase de `REFUS_VALIDATION` (le code nommé) ; **JAMAIS le bouton « Valider et numéroter »** (CODE-1) |
| `coupure` | `valider` ne répond pas (réseau, délai) | rejouer UNE fois avec la MÊME empreinte (idempotent : la même empreinte rend `deja: true` et le même numéro) ; si la seconde fois ne répond pas → `relireLeStatut` ; `remis` → suite comme `numerote` ; `brouillon` → genre `coupure`, phrase `coupureValidation`, bouton GARDÉ (refaire le geste est sûr : idempotent) ; statut illisible → `coupure` aussi |
| `passation` | `valider` rend OP003 `deja` avec une AUTRE empreinte (validé ailleurs) | `onDevisValide` → la fiche, phrase de `REFUS_VALIDATION.OP003_deja` avec le numéro |
| `numerote` | un numéro est obtenu (`deja` ou non), puis la suite échoue | **jamais de retour au brouillon, jamais « Réessayer » la validation** ; passation vers la fiche avec la phrase de l'échec : `fabricationSurIphone` (au navigateur, ou `fabrique.ok === false`), `documentTropLourd` (`octets > 10 485 760`), `envoiCoupe` (envoi coupé ou délai), `documentNonRange` (`ranger` refusé ou coupé, OP034 compris, ou `generation()` a changé), `interrompuApresNumero` = `documentNonRange` (la séance arrêtée après le numéro : la phrase n'est JAMAIS tue — mineur de CODE-1) |
| `ok` | validé, fabriqué, envoyé, rangé | `effacerLaPaire(uri)` (mineur de CODE-1 : plus aucun `.json` voisin ne reste), bandeau VERT `remplirTexte(T.devisValide, [numero])`, passation vers la fiche |

**Garanties** (chacune tenue par F.4) :

1. après le numéro, aucune issue ne rend `suite: 'valider'` ni ne repose le
   bouton ; le devis est validé, l'écran le dit ;
2. OP003 n'est jamais traité comme une erreur à réessayer : c'est une
   passation ;
3. `valider` est appelé au plus DEUX fois par appui, toujours avec la même
   empreinte ; jamais après un refus définitif ;
4. `fabriquer` reçoit le BLOC FIGÉ relu par `relireLeStatut` ou rendu par
   la validation — jamais l'état de l'aperçu ;
5. `generation()` lu avant `fabriquer` et après `envoyer` ; s'il a changé
   (une déconnexion est passée), rien n'est envoyé ni rangé, et la paire est
   effacée ;
6. le verrou est rendu dans un `finally`, quelle que soit l'issue ;
7. aucun texte de l'issue n'est composé par la chaîne : tous viennent de
   `TEXTES_DE_LA_VALIDATION` ou de `REFUS_VALIDATION`.

**Vérifié par** : F.4 (la chaîne sur 41 scénarios de faux outils, dont les
37 de la construction perdue et 4 nouveaux : OP029 → `refaire`, OP030 →
`refaire`, OP032 → `revenir`, la séance arrêtée après le numéro) ; F.6 bis
(l'ordre des `if` de `validerLeDevis` dans la saisie).

### A.4 `rangerDepuisLaFiche(outils) → issue`

Pour « Ranger le document » de la fiche (§D.5). Outils : `devisId`, `proId`,
`bloc` (le bloc figé relu par la fiche), `verrou`, `documentDejaFabrique`,
`fabriquer`, `envoyer`, `ranger`, `effacerLaPaire`, `relireLeDocument`,
`generation`, `plateforme`.

1. `verrou.prendre` (§A.5) ; sinon `occupe`.
2. `documentDejaFabrique(devisId, bloc)` : si une paire existe (même
   `devis_id`, même empreinte, mêmes versions), on la REPREND telle quelle —
   jamais recomposée (TEL-7 et la règle « un devis validé ne se recompose
   que dans SES versions »).
3. sinon, au téléphone seulement : `fabriquer({ bloc, devis })` (refus de
   version → `PHRASES_DES_VERSIONS*`, refus du logo → `PHRASES_DU_LOGO_VALIDE`,
   module absent → `moduleAbsent`) ; au navigateur → `fabricationSurIphone`.
4. `envoyer` (un 409 « déjà là » n'est pas un échec : on passe à
   `ranger`) ; puis `ranger` ; `deja: true` vaut succès.
5. succès → `effacerLaPaire`, issue `range` (bandeau vert `documentRange`,
   NOUVEAU) ; échec → issue `echec` avec la phrase (`envoiCoupe`,
   `documentNonRange`, `documentTropLourd`), jamais un bandeau vert (une idée
   de trou de la relecture : « un bandeau vert pour un échec dans la fiche »).

**Vérifié par** : F.5.

### A.5 Le verrou par devis (mineur de CODE-1)

`creerVerrouDesDevis() → { prendre(id), rendre(id), tient(id) }` : un `Set`
au niveau du module, exporté UNE fois (`VERROU_DES_DEVIS`). Pris par la
chaîne (§A.3), par « Ranger le document » et par la suppression d'un devis
validé dans la fiche (§D.5). Deux fiches du même devis (ouvertes depuis
« Mes devis » et depuis la fiche du client) ne peuvent plus ranger et
supprimer en même temps : la seconde reçoit `gesteEnCours`. **Vérifié par**
F.5 (deux gestes simultanés sur le même `devisId` : un seul appelle la base).

### A.6 Dans `devis.js` (après la section 4a)

**Fonctions** (toutes pures, exportées, faites tourner par F) :

| signature | rend | sert à |
|---|---|---|
| `estDejaRange(bloc, objet)` | vrai si `bloc.document_chemin` est le nom attendu (`cheminDuDocument(proId, devisId)`) ET `objet` présent avec le même eTag ET la même taille que `bloc.document_etag` / `bloc.document_octets` — exactement la règle `a_ranger` de `mes_devis_en_liste` | la fiche, la chaîne |
| `etatDuDocumentLu({ bloc, objet, lecture })` | `'range' \| 'a_ranger' \| 'absent' \| 'inconnu'` (`lecture: 'echec'` → `'inconnu'`, jamais « rangé ») | la fiche (CODE-3) |
| `resumeDuBloc(bloc)` | `{ numero, jour, totalTtc, clientNom, presentation }` lus dans `bloc.instantane` (le nom du client FIGÉ : `instantane.client.nom`) | la carte de « Mes devis » (décision 4), la fiche |
| `fichiersARetenir(nomsDuDossier, devisId)` | les noms `<devisId>-<n>.pdf` qui ont leur voisin `.json`, la paire de plus grand `n` d'abord ; un PDF sans voisin est à effacer | `documentDejaFabrique` (TEL-7) |
| `issueDeLaSuppression(r, numero)` | (EXISTANT, retouché) : un refus OP015 APRÈS que le document est parti dit `suppressionEchecDevisSansDocument` (mineur de 4a : il disait « Le document a été retiré… » même sans document) | la fiche |
| `relireLaSuppression` | (EXISTANT) inchangée | — |
| `issueInconnue(e, etape)` | une erreur non reconnue d'une étape de la chaîne → `{ genre, phrase: messageClair(e) }` sans jamais l'anglais brut | la chaîne |

**Textes de 4b dans `TEXTES_DE_LA_VALIDATION`** (38 clés ajoutées aux 41 de
4a ; le contrôle `CLES_4A` de `verifier-legal` garde les 41 de 4a et classe
chaque clé de l'objet en « de 4a » ou « de 4b », §F.3). Le `%` est rempli par
`remplirTexte`, dans l'ordre.

| clé | texte | où | statut |
|---|---|---|---|
| `valider` | `Valider et numéroter` | le bouton de l'aperçu | CAHIER (le nom décidé Q1) |
| `confirmationTitre` | `Valider et numéroter ce devis ?` | la feuille de confirmation | CAHIER (reproposé) |
| `confirmationCorps` | `Il prendra le prochain numéro de vos devis de %, avec la date du % : c’est cette date qui sera imprimée dessus, et sa validité de % jours court à partir d’elle. Ensuite, il ne se modifiera plus : vous pourrez seulement le supprimer, et son numéro ne sera jamais redonné à un autre de vos devis.` | la feuille | CAHIER (reproposé) |
| `confirmationEssai` | `Opus est en essai : chaque page de ce devis portera « Document d’essai — sans valeur », et le gardera.` | la feuille, quand le statut vaut `essai` | CAHIER (reproposé) |
| `confirmer` | `Valider et numéroter` | le bouton de la feuille | CAHIER |
| `annuler` | `Annuler` | la feuille | CAHIER |
| `etapeEnregistrement` | `Enregistrement avant de valider…` | à la place du bouton, pendant la chaîne | CAHIER |
| `etapeValidation` | `Validation…` | idem | CAHIER |
| `etapeFabrication` | `Fabrication du document…` | idem | CAHIER |
| `etapeRangement` | `Rangement du document…` | idem | CAHIER |
| `devisValide` | `Devis validé : %` | bandeau vert | CAHIER |
| `coupureValidation` | `La connexion s’est coupée pendant la validation : Opus ne sait pas encore si ce devis a été validé. Touchez de nouveau « Valider et numéroter » : s’il l’a été, il gardera son numéro.` | sous le bouton gardé | CAHIER (reproposé) |
| `documentNonRange` | `Devis validé : %. Son document n’a pas pu être rangé dans votre espace privé : ouvrez ce devis dans « Mes devis », puis touchez « Ranger le document ».` | bandeau rouge, puis la fiche | CAHIER (reproposé) |
| `envoiCoupe` | `Devis validé : %. L’envoi de son document s’est coupé : ouvrez ce devis dans « Mes devis », puis touchez « Ranger le document ».` | idem | CAHIER (reproposé) |
| `fabricationSurIphone` | `Devis validé : %. Son document se fabrique sur iPhone : ouvrez ce devis dans Opus sur votre iPhone, puis touchez « Ranger le document ».` | idem (navigateur) | CAHIER (reproposé) |
| `ouvrirSurIphone` | `Le document de ce devis s’ouvre sur iPhone.` | la fiche, au navigateur | CAHIER (reproposé) |
| `rouvrir` | `Rouvrir le document` | la fiche | CAHIER |
| `ranger` | `Ranger le document` | la fiche | CAHIER |
| `telechargementImpossible` | `Le document n’a pas pu être téléchargé : vérifiez votre réseau, puis réessayez.` | la fiche | CAHIER (reproposé) |
| `documentAbsent` | `Le document de ce devis n’est pas dans votre espace privé : touchez « Ranger le document ».` | la fiche | CAHIER (reproposé) |
| `pasSurCetAppareil` | `La validation d’un devis se fait sur iPhone.` | à la place du bouton (Android) | CAHIER (reproposé) |
| `mettreAJour` | `Cette version d’Opus ne sait pas valider ce devis comme la base l’attend : mettez Opus à jour.` | idem | CAHIER (reproposé) |
| `basePasPrete` | `La base d’Opus n’est pas encore prête à valider les devis : ce n’est pas que ce devis ait un problème.` | idem | CAHIER (le début est du cahier) |
| `completer` | `Pour valider ce devis, complétez d’abord ce qui manque dans « Pour le remettre ».` | idem | CAHIER (reproposé) |
| `presentationInconnue` | `La présentation de vos devis n’est pas connue de cette version d’Opus : mettez Opus à jour pour valider ce devis.` | idem | CAHIER (reproposé) |
| `revenirALaPresentation` | `Pour valider, revenez à « % », la présentation de vos devis.` | idem (le nom réel) | CAHIER (décision Q4) |
| `logoNonLu` | `Votre logo n’a pas pu être lu avec cet aperçu : refaites l’aperçu pour valider ce devis.` | idem + bouton « Refaire l’aperçu » | CAHIER (reproposé) |
| `logoIncomplet` | `Votre logo n’est arrivé qu’en partie : refaites l’aperçu pour valider ce devis.` | idem | CAHIER (reproposé ; ne contient pas « n’a pas pu être lu », N8bis) |
| `logoIllisible` | `Votre logo n’est pas une image qu’Opus sait imprimer : choisissez-le de nouveau dans « Mon entreprise », « Présentation de vos devis ».` | idem | NOUVEAU |
| `motifsNonLus` | `La liste « Pour le remettre » n’a pas pu être lue avec cet aperçu : fermez-le et rouvrez-le pour valider ce devis.` | idem | PLAN |
| `marqueursSurLaPage` | `Cette page porte encore une mention à compléter, entre crochets : corrigez-la avant de valider ce devis.` | idem | PLAN |
| `validationEnCours` | `Validation en cours : attendez la fin avant de quitter ce devis.` | bandeau, toute sortie pendant la chaîne | PLAN |
| `pasValide` | `Ce devis n’est pas validé : ` | début du refus `bloque` | PLAN (A) |
| `suppressionEchecDevisSansDocument` | `Ce devis n’a pas pu être supprimé : il reste validé. Réessayez la suppression.` | la fiche | PLAN |
| `documentTropLourd` | `Le document de ce devis dépasse 10 Mo : il ne peut pas être rangé dans votre espace privé. Votre devis, lui, est validé.` | bandeau rouge, la fiche | PLAN |
| `refaireLApercu` | `Refaire l’aperçu` | bouton à la place de « Valider et numéroter » (`suite: 'refaire'`) | NOUVEAU (CODE-1) |
| `nonValide` | `Ce devis n’a pas été validé : le détail est dans « Ce que montre cet aperçu ».` | à la place du bouton (`suite: 'revenir'`) | NOUVEAU (CODE-1) |
| `gesteEnCours` | `Un autre geste est en cours sur ce devis : attendez qu’il finisse.` | la fiche, la carte | NOUVEAU (§A.5) |
| `documentRange` | `Document rangé dans votre espace privé.` | bandeau vert de la fiche | NOUVEAU (§A.4) |

Aucun de ces textes n'écrit « remis », « envoyé », « engage », « vérifié »,
« certifié », « agréé », « garanti » ni « artisan » (§F.3, la règle de
vocabulaire sur liste fermée).

**Et `TEXTES_DE_L_ECRAN` (etapes-apercu.js)** reçoit `bandeWebValide` (§D.4)
et `numeroEtDate` change (§E.3).

## Étape B — la séance, la composition, la fabrication

### B.1 `etapes-apercu.js`

- `etat.validation` : la séance GARDE ce que `lire` a rendu
  (`donnees.validation = { empreinte, rendus }`, déjà rendu par
  `lireLApercu`), plus `statut` ; l'état `pret`/`web` porte, en plus de ce
  qu'il porte : `validation: { empreinte, rendus, statut }`, `motifs`
  (tableau ou `null`), `presentation` (montrée), `presentationEnregistree`
  (lue dans `instantane.emetteur.presentation_devis`), `html` (le HTML
  composé, pour la règle 9), `instantane` (pour la confirmation), `devis`
  (`{ id, statut }`). **La forme ENTIÈRE de `validation` est figée par H.6**
  (une clé en plus ou en moins rougit).
- `faitsDeLaPage` gagne une sixième clé, `logoEntier` ∈ `'aucun' | 'entier'
  | 'non_lu' | 'tronque' | 'illisible'`, recopiée de `faits.logoEntier`
  (§B.2).
- `pourValider()` : méthode de la séance qui rend l'état de l'instant
  (`Object.freeze`), lue par la carte au moment de l'appui (jamais l'état d'un
  rendu ancien).
- `redemarrer()` : NOUVEAU (CODE-1) — rend une séance neuve qui RELIT
  (contrairement à `dansLaPresentation`, qui reprend la lecture) ; sert au
  bouton « Refaire l’aperçu ». La séance d'avant est arrêtée, son fichier
  effacé.
- `phraseDeLEnregistrement(bilan)` (EXISTANT) sert au refus `bloque`.
- **Vérifié par** : H.6 (la forme de `validation`), G.8 (§F.2), F.1.

### B.2 `composition-apercu.js`

`faits.logoEntier` : `'aucun'` sans `logo_chemin` ; `'entier'` quand le
logo est lu et `imageEntiere(octets)` (PNG fini par `IEND`, JPEG par
`FF D9`) ; `'tronque'` quand lu mais pas entier ; `'illisible'` quand le
genre du refus est `illisible` ; `'non_lu'` quand le genre est `reseau` ou
`introuvable` (PAGE-10 : un fichier absent du stockage rend aujourd'hui la
cause `adresse` ; il est `non_lu` — l'aperçu le dit et propose de le refaire ;
la base le refuserait de toute façon, OP032). **Vérifié par** : la table du
logo de F.1 (7 lignes : aucun, entier, non_lu, tronque, illisible,
`undefined`, une valeur inconnue).

### B.3 `fabrication-apercu.js` (PAGE-4)

La phrase `[module]` n'est plus écrite en dur dans `laChaine` ni dans la
garde de `fabriquerLeDevisValide` : la fabrique de l'aperçu prend
`PHRASES_DE_LA_FABRICATION.module` (EXISTANT, inchangé), celle du devis
validé prend `PHRASES_DU_DEVIS_VALIDE.module` et `.moduleAbsent` :

| clé | texte | statut |
|---|---|---|
| `PHRASES_DU_DEVIS_VALIDE.module` | `[module] Cette version d’Opus ne sait pas encore fabriquer ce document : mettez Opus à jour. Votre devis, lui, reste validé.` | PLAN (B) |
| `PHRASES_DU_DEVIS_VALIDE.moduleAbsent` | `[module] Le module des PDF manque à ce paquet d’Opus : sur l’ordinateur, arrêtez le serveur (Ctrl+C), lancez « npm ci », puis « npx expo start -c ». Votre devis, lui, reste validé.` | PLAN (B) |

**Vérifié par** : F.8 et E.2 ter de `verifier-apercu` (un devis validé ne dit
jamais « aperçu »).

## Étape C — le réseau, les fichiers, la démonstration, la parité

### C.1 `api.js`

| fonction | appel | rend | délai (libellé) |
|---|---|---|---|
| `validerDevis(devisId, { empreinte, composition, gabarit })` | `rpc('valider_devis', { p_devis, p_empreinte, p_composition, p_gabarit })` | `{ ok: true, numero, remisLe, annee, rang, deja }` ; `{ ok: false, code, phrase, definitif: true }` (OP003_deja avec une autre empreinte : `code: 'OP003'`, `passation: true`) ; `{ ok: false, coupure: true }` (réseau, délai) | 20 s (« La validation du devis ») |
| `relireLeStatut(devisId)` | `devis?id=eq.…&select=statut,numero` puis, si `remis`, `devis_figes` (les 11 colonnes) | `{ ok, statut, numero, bloc }` | 10 s (« La relecture du document ») |
| `rangerLeDocument(devisId)` | `rpc('ranger_le_document', { p_devis })` | `{ ok: true, chemin, octets, deja }` ; refus OP027/OP034 | 15 s (« Le rangement du document ») |
| `relireLeDocument(proId, devisId)` | `storage.from('devis').list(proId, { search: devisId + '.pdf', limit: 2 })` — l'objet de SON dossier, par son nom exact (CODE-3) | `{ ok: true, objet: { octets, etag } \| null }` ; `{ ok: false }` | 10 s (« La relecture du document ») |
| `retirerLeDocument` | (EXISTANT dans `supprimerDevisValide`) | — | 10 s (« Le retrait du document ») |
| `adresseDuDocument(proId, devisId)` | `adresseTemporaire(cheminDuDocument(…), 60, 'devis')` — toujours une adresse SIGNÉE NEUVE (le cache du réseau de diffusion, 2c-3b-3) | `{ ok, url }` | 10 s (« Le téléchargement du document ») |

- **La projection de `devis_figes` pour la carte** (décision 4) : une seconde
  lecture, par paquets de 50, des seuls devis `valide`/`a_ranger` de la page :
  `devis_figes?select=devis_id,client_nom:instantane->client->>nom,jour:instantane->>jour&devis_id=in.(…)`.
  DÉDUIT (la flèche JSON de PostgREST, non mesurée) : à éprouver à l'essai
  réel (§Fin). `verifier-lectures` enlève déjà les chemins `->>` (l.507, 633).
- L'aperçu de démonstration (`apercuDuDevisDeLaBaseDemo`) rend
  `empreinte` = 32 caractères hexadécimaux DÉTERMINISTES de l'instantané et du
  statut (`empreinteDeDemonstration(json)` : quatre FNV-1a 32 bits à graines
  différentes, mises bout à bout — dans `devis-demo.js`, sous `__DEV__` pour
  le paquet publié), `rendus` = `[{ instantane: 3, composition: 5, gabarit: 6 }]`
  (`RENDUS_DE_DEMONSTRATION`), `statut: 'essai'`.
- `baseDevisDeDemo()` injecte `validation: { apercuDe, rendusAcceptes,
  blocageDe, fichierAbsentDe }` dans `creerBaseDevisDemo` : `apercuDe` est la
  MÊME fonction que l'aperçu de démonstration (sinon l'empreinte des deux ne
  serait pas la même et la démonstration rendrait OP029 partout) ;
  `blocageDe` lit `demoBlocages` ; `fichierAbsentDe` rend vrai pour le logo
  quand il n'est pas dans les objets.
- `documentRetire(devisId)` dans la démonstration (le jumeau de
  `retirerObjet`).
- Les crochets des jumeaux : le jumeau de `valider` ne compte PAS les
  crochets (c'est une règle de l'application, A1, pas de la base) — F.12 le
  vérifie sur les cinq devis de démonstration (aucun crochet sur ceux qui
  doivent pouvoir se valider).

### C.2 `storage.js` — `envoyerLeDocumentDuDevis({ uri, proId, devisId, octets, session })`

- refuse `octets > 10 485 760` AVANT l'envoi (`documentTropLourd`) ;
- `POST {url}/storage/v1/object/devis/{proId}/{devisId}.pdf` (jamais par
  `envoyerFichier`, dont le nom `${userId}/${nom}-${Date.now()}` est refusé par
  la règle de l'espace `devis`) ;
- en-têtes, construits EN LIGNE dans l'appel (jamais un objet à part ni un
  `...spread`, que F refuse) : `Authorization: Bearer <jeton>`, `apikey`,
  `'Content-Type': 'application/pdf'` EXACTEMENT (STO-3 : la base refuse
  `application/pdf; charset=binary`), `'cache-control': 'no-cache'`, et
  **AUCUN `x-upsert`** (un remplacement est impossible par la règle, et une
  adresse signée avec `x-upsert` remplacerait : STO-2) ;
- au téléphone : `File.upload(url, { httpMethod: 'POST', uploadType:
  BINARY_CONTENT, headers, sessionType: 'foreground', signal })` (`expo-file-system`
  57.0.7 : `sessionType` 'background' par défaut, qui ne rend pas la main hors
  ligne ; `signal` d'un `AbortController` arrêté à 60 s — « L’envoi du
  document ») ;
- 200 → `{ ok: true }` ; 409 → `{ ok: true, dejaLa: true }` ; 400/403/413/415
  → `{ ok: false, phrase: messageClair(…) }` ; un refus sans corps lisible →
  `Erreur ${status}` (PLAN C) ; une coupure → `{ ok: false, coupure: true }` ;
- une session expirée → `Session expirée. Reconnectez-vous et réessayez.`
  (EXISTANT, réutilisé).

**Vérifié par** : `verifier-stockage` (§F.4 bis : POST, l'URL, les quatre
en-têtes et l'absence de `x-upsert`, `sessionType: 'foreground'`, 60 s, la
taille avant l'envoi ; chacun refusé par un sabotage).

### C.3 `devis-pdf.js` et `.web.js`

| fonction | téléphone | navigateur |
|---|---|---|
| `generationDesFichiers()` | un compteur du module, monté par `effacerLesDevisValides()` et `effacerLesDocumentsOuverts()` (TEL-7) | idem (0) |
| `documentDejaFabrique(devisId, bloc)` | lit `Paths.cache/devis-valides/`, garde par `fichiersARetenir` la paire de plus grand `n` dont le voisin a le même `devis_id`, la même empreinte et les mêmes versions que le bloc → `{ uri, octets }` ; efface tout PDF sans voisin ou d'un autre bloc ; sinon `null` | `null` |
| `effacerLaPaire(uri)` | efface le PDF puis son `.json` | rien |
| `ouvrirLeDocumentRange({ url, devisId, octetsAttendus })` | `File.downloadFileAsync(url, Paths.cache/devis-ouverts/<devisId>-<n>.pdf)`, compare la taille à `octetsAttendus` → `{ ok: true, uri }` ; `{ ok: false, raison: 'taille' \| 'telechargement' }` | `{ ok: false, raison: 'web' }` (→ `ouvrirSurIphone`) |
| `effacerLesDocumentsOuverts()` | vide `devis-ouverts/` | rien |

« La paire, ou rien » : `fabriquerLeDevisValide` écrit le PDF AVANT le
`.json` (un PDF sans voisin est une fabrication interrompue : effacé, jamais
renvoyé). **Vérifié par** : F.7 (`fichiersARetenir` sur 12 dossiers), H.2
(les deux enveloppes), `lire-exports` (aucune de ces fonctions n'importe de
module hors de son enveloppe).

### C.4 La parité — `generer-cas-validation.mjs`

`SUITE` passe de 48 à **56 gestes** ; chaque geste nouveau est joué par la
VRAIE base (une grappe PostgreSQL 16 privée, `PGHOST` sous `/dev/shm` — la
socket par défaut `-h /tmp -p 5433` n'existe plus) et par le jumeau :

| n° | geste | ce qu'il prouve |
|---|---|---|
| 49 | `valider` un devis, `poser_objet` du même eTag et de la même taille, `ranger` | `etatDuDocumentLu` → `range` ; `mes_devis_en_liste` → `valide` |
| 50 | `poser_objet` d'un autre eTag | `a_ranger` des deux côtés |
| 51 | `poser_objet` d'une autre taille | `a_ranger` |
| 52 | `retirer_objet` après rangement | `a_ranger` (STO-1) |
| 53 | `ranger` sans objet | OP034 `document` |
| 54 | `ranger` un brouillon | OP034 `non_valide` |
| 55 | `valider` deux fois avec la même empreinte | le même numéro, `deja: true` |
| 56 | `valider` avec une empreinte périmée, puis avec l'empreinte relue | OP029, puis un numéro (le chemin `refaire` de CODE-1) |

`supabase/cas-validation.json` est RÉGÉNÉRÉ par le script (jamais à la
main) ; `supabase/essais-attendus/parite-cas-validation.txt` dit `cas: 56`,
figé par `npm run essais-sql -- --figer parite-cas-validation`, et son diff
relu. `verifier-juge-sql` garde le bloc `if (VERIFIER)` entier et refuse un
générateur qui relit son propre fichier.

## Étape D — les écrans

### D.1 `ApercuDevis.js` — le bouton, la confirmation, la chaîne (piste B)

- **La zone de validation** (piste B) : sous le document, UNE rangée de
  45 points : un filet de 1 point (`C.line`) + un enfant de 44 points, sans
  marge au-dessus (`s.boutonValider` `marginTop: 0`), sans remplissage en
  bas. L'enfant est, selon `peutValider` (appelée UNE fois par rendu, M1) et
  l'état de la chaîne :

  | état | l'enfant | hauteur |
  |---|---|---|
  | `visible` | le bouton `valider` (44 pt, `C.accent`, encre `C.surAccent`) | 45 |
  | règle en échec, `suite: null` | la phrase de la règle, deux lignes au plus (`numberOfLines={2}`), centrée | ≤ 45 + 1 ligne |
  | règle en échec, `suite: 'refaire'` | le bouton `refaireLApercu` ; la phrase de la règle va dans le dépliant (première ligne) et est ANNONCÉE à VoiceOver | 45 |
  | chaîne en cours | l'étape (`etapeEnregistrement`…), sans bouton | 45 |
  | issue `refus` `refaire` (OP029, OP030) | le bouton `refaireLApercu` ; la phrase de `REFUS_VALIDATION` en bandeau rouge ET en première ligne du dépliant | 45 |
  | issue `refus` `revenir` | la phrase `nonValide` (deux lignes) ; la phrase de la base en bandeau rouge ET dans le dépliant | ≤ 45 + 1 ligne |
  | issue `coupure` | le bouton `valider` (gardé) ; `coupureValidation` en bandeau | 45 |
  | issue `bloque` | le bouton `valider` ; `pasValide` + la phrase de l'enregistrement en bandeau | 45 |

  **Le document garde au moins 60 % de la hauteur à 320 × 568 dans CHAQUE
  état** (mesuré par II.11, §F.6 — CODE-1 l'avait fait tomber à 43 %).
- **« Détails de la fabrication »** (Opus Dev, `__DEV__`) devient la
  DERNIÈRE ligne du dépliant « Ce que montre cet aperçu », plus une rangée
  sous le document ; « Revenir au document » ferme le dépliant.
- **La feuille de confirmation** (`FeuilleBas`) : `titre`, `corps`, `essai`
  si présent, deux boutons `confirmer` puis `annuler`. Ouverte par le
  bouton ; un double appui n'ouvre qu'une feuille (`ouverteRef`).
  `confirmationDeLaValidation(seance.pourValider())` est relue à
  l'OUVERTURE ; `null` → pas de feuille.
- `confirmer` appelle `onValider()` (la saisie, §D.3) ; la feuille se ferme
  AVANT que la chaîne parte.
- **Gardes du bouton** (G.8 d, réécrit pour CODE-1) : `!enChaine &&
  decision.visible && decision.suite === 'valider'` pour le bouton
  « Valider et numéroter » ; `!enChaine && (decision.suite === 'refaire' ||
  issue?.suite === 'refaire')` pour « Refaire l’aperçu ». Aucun autre chemin
  ne montre l'un ou l'autre.

### D.2 `CarteApercu.js`

Passe `plateforme` (`Platform.OS`), `presentationEnregistree`, l'issue de
la chaîne et `onRefaire` (→ `seance.redemarrer()`) ; aucune autre logique.

### D.3 `SaisieDevisScreen.js` — la chaîne et le verrou

- `validationRef = useRef(false)` : posé à `true` en tête de
  `validerLeDevis`, rendu dans un `finally`. **Lu en TÊTE** de `sortir`, de
  `fermerCarte` et de `changerPresentationApercu` (N17) : pendant la chaîne,
  toute sortie montre `validationEnCours` (bandeau) et ne fait rien d'autre ;
  le geste de retour d'iOS est neutralisé par le même verrou.
- `validerLeDevis()` (l'ordre des `if` est figé par F.6 bis) :
  1. le verrou (`validationRef.current` ou une carte ouverte → rien) ;
  2. rien à valider (`!seance` ou `peutValider` invisible → rien) ;
  3. `r = await validerEtRanger(outils)` ;
  4. `if (r.interrompu === true) return;` ;
  5. `if (r.ok === true || r.numerote === true)` → `onDevisValide(r)`
     (passation vers la fiche, avec le bandeau de l'issue) ;
  6. `if (r.passation === true)` → `onDevisValide(r)` (OP003 d'ailleurs) ;
  7. sinon → l'issue va à la carte (refus, coupure, bloqué).
- `outils.enregistrer` = `attendreLaFile` (jamais `enregistrerTout`, qui
  fermerait la carte) ; `outils.etat` = `seance.pourValider()`.

### D.4 `AfficheurPdf.web.js` (PAGE-7)

La bande « APERÇU — ce document n’est pas remis » n'est posée que pour un
aperçu ; pour la page d'un devis validé (l'exemple validé, ou un devis
validé ouvert au navigateur), la bande dit `bandeWebValide` (PLAN) :
`Page du devis, sans ses pages A4 ni leurs marques : le document se fabrique sur iPhone.`

### D.5 `FicheDevisValide.js` — Rouvrir, Ranger, CODE-3

- **CODE-3** : la fiche relit l'objet de SON dossier (`relireLeDocument`),
  comme `mes_devis_en_liste`, et en tire `etatDuDocumentLu` ; jamais
  « rangé » sur la seule foi de `bloc.document_chemin`.
- `range` → bouton `rouvrir` : `adresseDuDocument` (signée NEUVE) →
  `ouvrirLeDocumentRange` → l'afficheur (`AfficheurPdf`) ; échec →
  `telechargementImpossible` ; taille différente → `documentAbsent` ;
  navigateur → `ouvrirSurIphone`. Le fichier ouvert est effacé à la
  fermeture (`effacerLesDocumentsOuverts`).
- `a_ranger` / `absent` → bouton `ranger` → `rangerDepuisLaFiche` (§A.4) ;
  succès → bandeau vert `documentRange` et relecture de la fiche ET de
  « Mes devis » (`onBandeau` + `onDocumentRange` : l'écart accepté de la
  construction perdue est fermé) ; échec → la phrase sous le bouton, en
  rouge.
- `inconnu` → aucune des deux, la phrase de lecture de 4a et « Réessayer ».
- la suppression prend le verrou du devis (§A.5).

### D.6 `DevisScreen.js` — décisions 3 et 4

- `FOND_PAR_ETAT.valide = C.ink` (la pastille « Validé » en noir) ;
  `brouillon` et `a_ranger` inchangés.
- la carte d'un devis `valide`/`a_ranger` affiche `client_nom` FIGÉ lu par
  la projection (§C.1) ; illisible → aucun nom (jamais le nom de la fiche
  d'aujourd'hui).

### D.7 `OpusApp.js`

- `devisNumerote(r)` : la seule porte de la passation (bandeau de l'issue :
  vert pour `ok`, ROUGE `rgb(180,67,43)` (`C.bad`) pour un échec après le
  numéro ; relit « Mes devis » ; ouvre la fiche). Sa forme entière est figée
  par N13.
- la déconnexion, dans cet ordre : `quitterSaisieDevis()` →
  `effacerLesDevisValides()` → `effacerLesDocumentsOuverts()` → le reste
  (F.9 refuse un autre ordre, et un alias).
- « Reprendre le brouillon » ne propose plus un devis `remis`
  (`devisDeLaDemande` porte `statut` depuis 4a).

## Étape E — les textes légaux et `VERSION`

`VERSION` = la date de PARIS du commit de l'étape E (`TZ=Europe/Paris date
+%F`), suivie d'un bloc d'historique « <date> — VALIDER ET NUMÉROTER UN
DEVIS (étape 2c-3b-4b) » qui dit ce qui change de fond, puis
`/* VERSION PRÉCÉDENTE : '2026-12-05'. */`. Si le commit part un autre jour
que la construction, `VERSION` ET la date du bloc changent ensemble (S64 et
N24 ne le voient pas).

**Tous les textes de cette étape sont REPROPOSÉS** (le cahier §6.7 est perdu)
et se montrent au propriétaire, la CGU d'abord.

### E.1 La CGU « Vos devis » (à faire approuver de nouveau)

Une section des CONDITIONS, après « Votre logo » :

> **Vos devis** — Ce que vous déclarez dans Opus — dans « Mon entreprise »,
> dans votre carnet de clients et dans vos devis — s’imprime sur vos devis
> tel que vous l’avez écrit, sous votre responsabilité. C’est vous qui
> validez chaque devis, avec « Valider et numéroter » : il prend alors un
> numéro et la date du jour, et il ne se modifie plus. Vous pouvez le
> supprimer ; son numéro n’est jamais redonné à un autre de vos devis. Un
> devis validé pendant l’essai d’Opus porte « Document d’essai — sans
> valeur » sur chaque page, et le garde.

Vrai : la validation fige (OP003), le compteur ne recule jamais, le statut
est figé dans le bloc. Aucun mot interdit. Proche de la décision Q3 (« ce que
vous déclarez dans Opus s’imprime sur vos devis sous votre responsabilité »).

### E.2 Les phrases changées de `legal.js`

Chaque ligne : l'ancre EXACTE du texte d'aujourd'hui, puis le texte nouveau.

| où | aujourd'hui (ancre) | demain |
|---|---|---|
| « Ce que nous collectons » | `…et, s’il y a lieu, la demande ou l’urgence d’où ils viennent. Et votre base de postes` | `…et, s’il y a lieu, la demande ou l’urgence d’où ils viennent. Quand vous validez un devis : son numéro, sa date de validation, une copie figée de tout ce que sa page imprime ce jour-là (votre entreprise, votre client, ses lignes, ses totaux, sa présentation et l’adresse de votre logo), une empreinte de cette copie, et le document PDF qu’Opus en fabrique, avec sa taille ; et, pour chaque année, le dernier numéro donné à vos devis. Et votre base de postes` |
| idem | `Votre logo, lui, est rangé dans un espace privé à part, que les outils de l’administration d’Opus ne lisent pas.` | `Votre logo et les documents de vos devis validés, eux, sont rangés dans des espaces privés à part, que les outils de l’administration d’Opus ne lisent pas.` |
| « Ce que les autres voient de vous » | `vos justificatifs, les pièces jointes des messages et le logo de vos devis, eux, sont rangés dans des espaces privés.` | `vos justificatifs, les pièces jointes des messages, le logo de vos devis et les documents de vos devis validés, eux, sont rangés dans des espaces privés.` |
| « Pourquoi, et sur quelle base » | après `Garder la présentation de vos devis et votre logo, et imprimer ce logo sur vos devis : exécution du contrat.` | ajouter : ` Valider et numéroter vos devis, garder leur copie figée, leur document et le compteur de leurs numéros : exécution du contrat — c’est ce qui fait d’un devis un document daté qui ne change plus — et intérêt légitime à ce qu’un numéro ne soit jamais donné deux fois.` |
| « Une décision automatique » | `et, quand Opus permettra de remettre des devis, il ne vous laissera pas en remettre un à un particulier, ni à un client qu’Opus traite comme tel — une association, une copropriété, une société civile, ou une entreprise de 5 salariés au plus pour des travaux hors de son activité principale —, tant qu’elle manque.` | `et Opus ne vous laisse pas en valider un pour un particulier, ni pour un client qu’Opus traite comme tel — une association, une copropriété, une société civile, ou une entreprise de 5 salariés au plus pour des travaux hors de son activité principale —, tant qu’elle manque.` — seul le temps change : **vérifié dans le code**, `conso_tva_intra` ne compte PAS pour un client « pour son entreprise, dans son activité principale » (`continue when v_valable = 'professionnel' and left(cle, 6) = 'conso_'` sauf les deux adresses, `schema.sql` 49.9 ; le miroir `MENTIONS_GARDEES_POUR_UN_PRO`). La phrase de 2b-4 dans CLAUDE.md (« sauf les deux adresses et le n° de TVA ») dit plus que le code : à corriger dans la documentation de fin |
| « Bloquer quelqu’un » | `un devis déjà commencé reste modifiable, un avis déjà écrit reste` | `un devis déjà commencé reste modifiable — mais ne peut plus être validé s’il vient d’une demande ou d’une urgence de cette personne —, un devis déjà validé reste tel quel, un avis déjà écrit reste` (OP031) |
| « Les clients que vous enregistrez » (branche affichée) | après `…et ils partent entièrement avec votre compte.\n\n` | un paragraphe : `Un devis que vous validez garde, dans sa copie figée et dans son document, le nom et l’adresse de votre client et l’adresse des travaux tels qu’ils étaient le jour de sa validation : modifier ou supprimer la fiche du client ne les change pas ; seule la suppression du devis les efface.\n\n` |
| idem (branche du contrat) | après la phrase de la sous-traitance | `Un devis que l’artisan valide garde, dans sa copie figée et dans son document, le nom et l’adresse du client et l’adresse des travaux tels qu’ils étaient le jour de sa validation ; seule la suppression du devis les efface.` (« l’artisan » est le texte du CONTRAT, à la troisième personne comme le reste de cette branche) |
| `CE_QUI_RESTE_D_UN_CLIENT` | fin : `…elle y reste aussi : corrigez-la dans ce devis.` | ajouter : ` Un devis validé, lui, garde le nom et l’adresse du client tels qu’ils étaient le jour de sa validation, dans son document aussi : seule sa suppression les efface.` |
| sous-traitants | constante NOUVELLE `SOUS_TRAITANTS_DANS_UN_DEVIS_VALIDE`, servie après `SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE` ET après `…_CONTRAT`, identique dans les deux | `Un devis validé qui nomme une entreprise à qui vous sous-traitez des travaux garde son nom et son numéro SIRET tels qu’ils étaient le jour de sa validation, même si vous la retirez de « Mon entreprise » : seule la suppression du devis les efface.` |
| `EXCLUSIONS_DE_L_EXPORT` | `…mais reste dans votre espace privé jusqu’à la suppression de votre compte ;` | `…mais reste dans votre espace privé jusqu’à la suppression de votre compte ; le document d’un devis validé qui n’a pas encore été rangé, rendu seulement quand il l’est ;` |
| `CE_QUI_EST_GARDE` | fin : `…dans son carnet ou dans ses devis.` | `…dans son carnet ou dans ses devis, validés compris.` (le mot « artisan » qui précède est ANCIEN : la règle de vocabulaire ne juge que les textes écrits par 4b) |
| « Combien de temps » | `…vos devis en préparation sont conservés tant que vous ne les supprimez pas, et partent avec votre compte. Votre base de postes aussi` | `…vos devis en préparation sont conservés tant que vous ne les supprimez pas, et partent avec votre compte. Un devis validé, sa copie figée et son document aussi ; le compteur de vos numéros de devis reste tant que votre compte existe, pour qu’un numéro ne soit jamais redonné, et part avec lui. Votre base de postes aussi` |
| « Cookies et traceurs » | après `…et le prochain aperçu efface ceux qu’une fermeture forcée aurait laissés.` | ajouter : ` Le document d’un devis que vous validez est fabriqué dans ce même dossier : Opus l’efface dès qu’il est rangé dans votre espace privé ; s’il n’a pas pu l’être, il y reste au plus jusqu’à ce qu’il le soit, ou jusqu’à votre déconnexion. Un document que vous rouvrez y est téléchargé, puis effacé quand vous le fermez, et à votre déconnexion.` (« au plus » : É-22 ; iOS peut vider le dossier avant) |

Vérité, avant d'écrire chaque phrase, relue contre le code : la suppression
d'un devis validé emporte son bloc et son document (4a, `supprimerDevisValide`
+ `on delete cascade`) ; le compteur part avec le compte (55.1) ; l'export
rend `mes_devis_valides` (chemin du document compris) et
`numerotation_de_mes_devis` ; l'administration n'a aucune règle sur l'espace
`devis` (§2). Si une phrase ne tient pas, elle ne s'écrit pas : on la corrige
et on le dit.

### E.3 Les autres textes de l'étape E

| clé | aujourd'hui | demain | statut |
|---|---|---|---|
| `AIDE_VALIDITE` (`devis.js` l.2752) | `À compter de la date du devis, celle qui sera imprimée dessus : le jour où vous le remettrez au client, pas celui où vous l’avez commencé.` | `À compter de la date du devis, celle qui sera imprimée dessus : le jour où vous le validerez, ni celui où vous l’avez commencé, ni celui où vous l’enverrez.` | CAHIER (reproposé) |
| `TEXTES_DE_L_ECRAN.numeroEtDate` (`etapes-apercu.js` l.236) | `Le numéro et la date du devis se poseront quand vous le remettrez.` | `Le numéro et la date du devis se poseront quand vous le validerez avec « Valider et numéroter » : la date sera celle du jour de la validation, pas celui où vous l’enverrez.` | CAHIER (reproposé) |
| `CE_QUE_GARDE_UN_DEVIS_VALIDE` (`emetteur.js`, NOUVELLE, en tête de `MonEntreprise.js`, en lecture ET en édition) | — | `Un devis déjà validé garde ce qui était écrit ici le jour de sa validation.` | PLAN |
| `TEXTES_DE_LA_PRESENTATION.coutDuRetrait` | `Vos devis s’imprimeront sans logo. Le fichier reste…` | `Vos prochains devis s’imprimeront sans logo ; un devis déjà validé garde le sien. Le fichier reste dans votre espace privé jusqu’à la suppression de votre compte. Touchez de nouveau pour confirmer.` | CAHIER (reproposé) |
| `…coutDuRetraitDemo` | `Vos devis s’imprimeront sans logo. Touchez…` | `Vos prochains devis s’imprimeront sans logo ; un devis déjà validé garde le sien. Touchez de nouveau pour confirmer.` | idem |
| `…logoEnregistre` | `Logo enregistré : il s’imprimera en tête de vos devis.` | `Logo enregistré : il s’imprimera en tête de vos prochains devis.` | idem |
| `…lesDeuxEnregistres` | `…l’aperçu de vos devis s’ouvrira en « {nom} », avec votre logo.` | `Logo et présentation enregistrés : l’aperçu de vos prochains devis s’ouvrira en « {nom} », avec votre logo.` | idem |
| `…logoRetire` | `Logo retiré de vos devis. Le fichier…` | `Logo retiré de vos prochains devis. Le fichier reste dans votre espace privé jusqu’à la suppression de votre compte.` | idem |
| `TEXTES_DES_SOUS_TRAITANTS.tiers` (`emetteur.js` l.2264), sa fin | `…il part avec votre compte.` | `…il part avec votre compte. Un devis validé qui le nomme garde son nom et son numéro SIRET.` | CAHIER (reproposé) |

Les copies figées (M2 dans `verifier-emetteur` « 6a bis », `verifier-legal`)
changent EN MÊME TEMPS, en le disant.

## Étape F — les contrôles

Tout contrôle changé dit pourquoi dans son commentaire. Les sections sont
celles de la construction perdue (relevées dans `3-banc.md` et
`4-resultats-des-etapes.md`), reconstruites.

### F.1 `verifier-devis`, section F

| id | ce qu'elle fait tourner |
|---|---|
| F.0 | `validation-devis.js` n'importe que ses quatre fichiers ; aucune horloge (`new Date`, `Date.now`, `jourAParis(` sans argument) |
| F.1 | `peutValider` sur ≥ 41 cas : chaque règle en échec SEULE (9), ses formes limites (empreinte de 31 et 33 caractères, majuscules, `rendus` objet, triplet à clés dans un autre ordre, triplet avec un champ de plus grand, statut inconnu, statut différent de celui de la page, présentation `null` → `epure`), la table du logo (7 lignes), les crochets (y compris « [à compléter : voir l’en-tête] »), la garde 0 (5 cas) ; puis L'ORDRE : les 36 paires de règles en échec ensemble, c'est la PREMIÈRE qui parle ; et la `suite` de chaque cas |
| F.2 | `confirmationDeLaValidation` : le corps ENTIER sur trois jours (15/06, 31/12, 01/01), trois fuseaux, deux horloges fausses ; `essai` présent seulement en statut `essai` ; `null` si un fait manque |
| F.3 | UNE PORTE : `peutValider` et `confirmationDeLaValidation` appelées une fois chacune dans `src/`, par `ApercuDevis.js` (relevé dans l'arbre de tout `src/`) |
| F.4 | `validerEtRanger` sur 41 scénarios de faux outils : les sept garanties de §A.3 ; chaque code OP027-OP033 rend sa `suite` ; `valider` appelé ≤ 2 fois et jamais après un refus ; aucune issue après le numéro ne rend le bouton ; la paire effacée à `ok` ; `generation` changée → rien envoyé |
| F.4 bis | `verifier-stockage` : l'envoi (§C.2) |
| F.5 | `rangerDepuisLaFiche` : reprend la paire existante (jamais `fabriquer` alors) ; 409 → `ranger` ; `deja` → succès ; un échec ne rend jamais `range` ; le verrou (deux gestes, un appel) |
| F.6 | les gardes de sortie : `validationRef` lu en TÊTE de `sortir`, `fermerCarte`, `changerPresentationApercu` (N17) — un `if (validationRef.current) {}` vide est refusé |
| F.6 bis | l'ordre des `if` de `validerLeDevis` (§D.3), écrit en toutes lettres |
| F.7 | `estDejaRange`, `etatDuDocumentLu` (contre la démo ET contre l'oracle SQL : les 8 gestes nouveaux de `cas-validation.json`), `fichiersARetenir` (12 dossiers) |
| F.8 | la déconnexion : l'ordre `quitterSaisieDevis` → `effacerLesDevisValides` → `effacerLesDocumentsOuverts`, refusé sous un alias |
| F.9 | `resumeDuBloc` lit le nom FIGÉ, jamais la fiche |
| F.10 | les 38 clés de 4b : chacune utilisée par `src/` (aucune morte : `aideValider` n'existe plus) |
| F.11 | `issueDeLaSuppression` : OP015 sans document → `suppressionEchecDevisSansDocument` |
| F.12 | les crochets de la démonstration : aucun sur les devis qui doivent se valider ; « Sol du séjour » en garde un (la règle 9 s'y voit sans `.env`) |

### F.2 `verifier-apercu`

- **G.8 a–i** : (a) les déclarations de l'écran ; (b) `peutValider(etat,
  plateforme)` appelé UNE fois, dans `ApercuDevis.js` ; (c) la feuille de
  confirmation (ses quatre textes, `confirmer` avant `annuler`) ;
  **(d) `GARDES_DU_BOUTON` réécrit pour CODE-1** : exactement les deux gardes
  de §D.1 ; (e) « Revenir » / « Réessayer » : jamais « Réessayer » sur un refus
  définitif ; (f) « Présentation » : le bouton n'existe que dans la
  présentation enregistrée ; (g) `blocDeLaChaine` ; (h) les trois montages
  (l'aperçu, l'exemple, la saisie) ; (i) `refaireLApercu` n'appelle que
  `seance.redemarrer()`.
- **H.2** : « Détails de la fabrication » en dernière ligne du dépliant
  (lu dans l'arbre), la zone et le bouton (styles de la piste B).
- **H.6** : la forme ENTIÈRE de `validation`.

### F.3 `verifier-legal` (le bloc 4b), `verifier-emetteur`, `verifier-etats`

- `verifier-legal` : S64 (`VERSION` égale à la date du commit et suivie de
  « VERSION PRÉCÉDENTE : '2026-12-05' »), N24, la CGU « Vos devis » MOT POUR
  MOT (copie en toutes lettres), les deux branches des clients, chaque phrase
  de §E.2 en toutes lettres, **la règle de vocabulaire sur une liste FERMÉE**
  des textes écrits par 4b (les 38 clés, `PHRASES_DU_DEVIS_VALIDE.module*`,
  `bandeWebValide`, les phrases de §E.2 et §E.3, la CGU) : aucun « remis »,
  « envoyé », « engage », « vérifi », « certifi », « agréé », « garanti »,
  « artisan » (sauf le CONTRAT et les mots anciens nommés) ; N28 ; É-21 ;
  `CLES_4A` (les 41 clés de 4a) et le classement de CHAQUE clé de
  `TEXTES_DE_LA_VALIDATION` en « de 4a » ou « de 4b » (N28bis).
- `verifier-emetteur` « 6a bis » : les copies des textes de la présentation
  et de `tiers`.
- `verifier-etats` N13 : `devisNumerote` figé entier, le rouge `C.bad` pour
  un échec après le numéro ; N13 bis : jamais de vert pour un échec.

### F.4 Les mesures (hors `npm run verifier`)

- `mesure-devis`, section 4b (en démonstration, vrais événements tactiles) :
  le bouton (44 × 361 à 393, 44 × 288 à 320) ; la confirmation exacte ; la
  chaîne sur ses sorties ; un refus OP029 → « Refaire l’aperçu » (CODE-1),
  qui RELIT et rend le bouton ; OP031 → `nonValide`, sans bouton ; la fiche
  « Document à ranger » ; le bandeau rouge `rgb(180, 67, 43)`. Un point
  d'arrêt de mesure dans `devis-demo.js` (sous `__DEV__`) pose un refus à la
  demande.
- `mesure-apercu` **II.11** : la part du document à 393 × 852 et 320 × 568
  dans les cinq états de la zone (§D.1) : ≥ 60 % partout, le bouton ENTIER
  à l'écran.

### F.5 Ce qui reste hors de `npm run verifier`, et se lance à la main

`npm run essais-sql` (49 entrées : la parité passe à 56 cas) ;
`mesure-devis` ; `mesure-apercu` ; les quatre exports et `lire-exports`.

## Banc

Dans un `git clone` sous `/dev/shm`, après F. Chaque sabotage doit faire
rendre le code 1 à `npm run verifier` PAR LA VÉRIFICATION VISÉE.

1. **Les 51 de `3-banc.md`** (S54-S64, N1-N28 avec N8bis, N27a/b/c, N28bis,
   X1-X4 avec X1b), rejoués avec la renumérotation des règles (6 → 7, 7 → 8,
   8 → 9 ; « liste vide » est la 6) ; S57b et N28bis rejoués en premier (les
   deux trous déjà fermés).
2. **Nouveaux** :

| id | sabotage | doit être refusé par |
|---|---|---|
| B1 | après OP029, la carte remet « Valider et numéroter » (l'ancien CODE-1) | G.8 d, F.4, mesure-devis 4b |
| B2 | `refaireLApercu` appelle `dansLaPresentation` (reprend la lecture, donc l'empreinte périmée) | G.8 i, F.4 |
| B3 | OP031 rangé en `refaire` | F.4 (la table des `suite`) |
| B4 | la règle 9 ne compte plus « voir l’en-tête » | F.1 |
| B5 | « liste vide » remise APRÈS les crochets | F.1 (l'ordre) |
| B6 | la règle 4 accepte un statut inconnu | F.1, H.6 |
| B7 | le verrou par devis retiré de la suppression de la fiche | F.5 |
| B8 | la paire non effacée après `ok` | F.4 |
| B9 | une issue interrompue après le numéro rend `interrompu` muet | F.4 |
| B10 | `generation` non relue après l'envoi | F.4 |
| B11 | `x-upsert: true` ajouté, ou un `Content-Type` dans un objet construit à part | F.4 bis |
| B12 | `sessionType` retiré | F.4 bis |
| B13 | « Ranger le document » recompose au lieu de reprendre la paire | F.5 |
| B14 | un bandeau VERT pour un échec dans la fiche | F.5, N13 bis |
| B15 | la projection lit le nom de la fiche d'aujourd'hui | F.9 |
| B16 | `VERSION` à une date passée, puis future | S64 |
| B17 | une phrase de §E.2 changée en même temps que sa copie figée | **attendu VERT** (C2 de 2c-2 : seule la relecture du juriste la tient) — à noter, pas à fermer |
| B18 | la CGU « Vos devis » avec « garanti » | la règle de vocabulaire |
| B19 | `require('@expo/vector-icons')` dans un fichier de `src/` | `verifier-imports` |
| B20 | le générateur de parité relit `cas-validation.json` | `verifier-juge-sql` |
| B21 | `logoIncomplet` dit « n’a pas pu être lu » | F.1 (N8bis) |
| B22 | `confirmationDeLaValidation` datée par `new Date()` | F.0, F.2 |

3. **Les neutralisations** (une vérification retirée EN MÊME TEMPS que le
   défaut qu'elle garde) : rejouer les 8 de la construction perdue (S10 seul
   vu par les essais SQL ; S63 ter seul vu par D.2) et les noter ; elles ne
   se ferment pas.
4. Un trou trouvé est fermé dans le dépôt, son sabotage rejoué refusé, puis
   les 60 contrôles et le linter (32, 0 `no-undef`).

## Fin — la vérification d'ensemble, puis la relecture

1. `npm run verifier` (60, CODE 0), le linter (32, 0 `no-undef`),
   `npm run essais-sql` (49 entrées), puis après le commit
   `npm run essais-sql -- --comme-github` ; les quatre exports et
   `lire-exports` (marge ≥ 15 000, attendue vers 172 000) ; `mesure-devis`
   (4a et 4b) ; `mesure-apercu` ; `git diff --stat` contre la liste des
   fichiers de `2-notes-de-fin.md` §2, plus `validation-devis.js` ;
   `schema.sql` inchangé ; aucun caractère invisible brut ajouté ; aucune
   donnée personnelle ni identifiant de modèle.
2. La relecture en quatre angles de `6-consignes-de-la-relecture.md`
   (sécurité, code et écran, droit et textes, contrôles), un contradicteur
   par constat grave ou moyen ; une seule relecture (« Accélérer »).
3. **L'essai sur la vraie base** — seulement avec l'accord du propriétaire,
   et APRÈS qu'il a collé la pièce de l'éditeur SQL : deux artisans et un
   particulier jetables à Brest, les deux preuves SIRET d'essai réécrites ;
   au navigateur la chaîne s'arrête à `fabricationSurIphone` (le devis est
   validé, son document non rangé) ; par `curl`, l'envoi d'un vrai PDF dans
   `devis` puis `ranger_le_document` ; la projection JSON (`->>`) ; `list`
   avec `search` ; puis le ménage par le chemin de l'application.
4. L'essai sur l'iPhone (Opus Dev), sur un brouillon d'essai créé exprès :
   la chaîne entière jusqu'au bandeau vert, « Rouvrir le document », la
   fiche, VoiceOver, un refus OP029 au passage de minuit si possible.

## 11. Le découpage des commits

Un commit par étape, chacun POUSSÉ aussitôt. Chacun laisse les 60 contrôles
verts (une étape qui casse un contrôle existant le met à jour EN LE DISANT,
dans le même commit) et le linter à 32. Chaque titre commence par
« 2c-3b-4b (en cours) : … — NE PAS FAIRE git pull » jusqu'au dernier ; chaque
message rappelle : aucune migration ; la pièce de l'éditeur SQL à coller
avant que le bouton serve sur la vraie base ; aucun vrai devis avant J-V1 ;
le nombre de devis « à ranger » relevé (0 le 16/12).

| commit | contenu | contrôles touchés |
|---|---|---|
| 0 | pC | `verifier-devis` (la règle pC), `verifier-imports` |
| A | `validation-devis.js`, textes et fonctions de `devis.js` | `verifier-devis` (copies des textes, `CLES_4A`), `verifier-legal` (le classement des clés) |
| B | séance, composition, fabrication | `verifier-apercu` (H.6, E.2 ter) |
| C | api, storage, devis-pdf, démonstration, parité 56 | `verifier-stockage`, `verifier-lectures`, `verifier-juge-sql` si besoin, `essais-attendus` |
| D | les écrans | `verifier-apercu` (H.2), `verifier-etats`, `verifier-devis` (sortir) |
| E | les textes légaux, `VERSION` (la date de Paris DU commit) | `verifier-legal`, `verifier-emetteur`, `verifier-tva`, `verifier-apercu`, `verifier-devis` |
| F | les contrôles et les mesures | — |
| banc | les trous fermés | — |
| fin | les corrections de la relecture, puis la documentation (`CLAUDE.md`, `docs/A-FAIRE.md`, `docs/PLAN-DEVIS.md`, le cahier archivé dans `docs/CAHIER-LOT-2C-3B.md`, ce dossier fondu et retiré) | — |

Le DERNIER commit de code (après la relecture) retire « NE PAS FAIRE git
pull » : 4b n'a ni migration ni module natif, donc le propriétaire fait
`git pull` puis `npx expo start -c`.

## 12. Les textes à montrer au propriétaire

Dans cet ordre, chacun avec ce qu'il dit et où il s'affiche :

1. **la CGU « Vos devis »** (§E.1) — l'APPROUVÉE du 15/12 est perdue ;
2. les phrases légales de §E.2 et §E.3 (collecte, ce que voient les autres,
   base légale, décision automatique (le temps seulement), blocage,
   clients, sous-traitants, export, ce qui est gardé, durée, cookies,
   `AIDE_VALIDITE`, `numeroEtDate`, `CE_QUE_GARDE_UN_DEVIS_VALIDE`, les
   textes de la présentation, `tiers`) ;
3. la confirmation (`confirmationTitre`, `confirmationCorps`,
   `confirmationEssai`, `confirmer`, `annuler`) et les quatre étapes ;
4. les phrases à la place du bouton (`pasSurCetAppareil`, `basePasPrete`,
   `mettreAJour`, `motifsNonLus`, `completer`, `presentationInconnue`,
   `revenirALaPresentation`, `logoNonLu`, `logoIncomplet`, `logoIllisible`,
   `marqueursSurLaPage`) ;
5. les issues de la chaîne (`devisValide`, `coupureValidation`,
   `documentNonRange`, `envoiCoupe`, `fabricationSurIphone`,
   `documentTropLourd`, `validationEnCours`, `pasValide`, et NOUVEAUX
   `refaireLApercu`, `nonValide`) ;
6. la fiche (`rouvrir`, `ranger`, `ouvrirSurIphone`,
   `telechargementImpossible`, `documentAbsent`,
   `suppressionEchecDevisSansDocument`, NOUVEAUX `gesteEnCours`,
   `documentRange`) ;
7. `bandeWebValide`, `PHRASES_DU_DEVIS_VALIDE.module` et `.moduleAbsent`,
   les libellés des délais (« La validation du devis », « Le rangement du
   document », « La relecture du document », « Le retrait du document »,
   « Le téléchargement du document », « L’envoi du document »), `Erreur
   ${status}` ;
8. ce qui change sans texte : la pastille « Validé » en noir, le nom figé
   du client sur la carte, le bouton collé au filet (piste B), « Détails de
   la fabrication » au bout du dépliant, le bandeau après « Ranger le
   document ».

## 13. Ce que ce plan ne sait pas, et le dit

- le texte EXACT approuvé le 15/12 pour la CGU, et les textes exacts du
  cahier §6.7 : perdus, reproposés ;
- la flèche JSON de PostgREST, `storage.list` avec `search`,
  `sessionType: 'foreground'` hors ligne, `AbortController` sur l'envoi
  natif : DÉDUITS, à éprouver (§Fin, 3 et 4) ;
- la largeur exacte des phrases de deux lignes à 320 points sous WebKit :
  mesurée sous Chromium seulement ;
- l'attente au pire pendant la chaîne (≈ 273 s, aucune sortie permise) :
  à présenter au propriétaire comme un choix, pas une garantie.

## 14. Les questions à poser au propriétaire (avant l'étape E, et avant la règle 1)

1. **La CGU « Vos devis » (§E.1)** : le texte approuvé le 15/12 est perdu ;
   celui-ci le remplace-t-il ? (Il faut une réponse avant le commit de
   l'étape E : sans elle, l'étape E s'écrit, mais ne part pas.)
2. **La validation au navigateur** : `CLAUDE.md` (2c-3b, « tranché sans
   question ») dit « la validation se fera sur l'iPhone seulement », mais la
   construction perdue la laissait faire au navigateur (le devis est validé,
   son document se fabrique ensuite sur l'iPhone par « Ranger le
   document » ; c'est aussi ce qui permet de mesurer la chaîne au
   navigateur). Ce plan garde la construction perdue (règle 1 : seul Android
   est refusé). Si le propriétaire veut l'iPhone seulement, la règle 1
   refuse aussi `'web'` (`pasSurCetAppareil`), et la section 4b de
   `mesure-devis` ne peut plus jouer que jusqu'à la confirmation.
3. **CODE-1** : après un refus « Ce devis a changé depuis votre aperçu »
   (OP029) ou « Il manque encore … » (OP030), le bouton devient
   « Refaire l’aperçu » ; après un refus qu'on ne lève pas depuis l'aperçu
   (OP027, OP028, OP031, OP032, OP033), plus de bouton, et la phrase
   « Ce devis n’a pas été validé : le détail est dans « Ce que montre cet
   aperçu ». ». Ces deux textes lui conviennent-ils ?
