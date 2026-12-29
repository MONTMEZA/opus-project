# 2c-5b — passation 3 (étape 3 : C19, puis LES FONCTIONS PURES, L'API, LES ERREURS, LA DÉMONSTRATION)

Constructeur 3 sur 7, le 29/12/2026. Commits : `e28484f` (C19, à part),
`0db1325` (l'étape), et celui qui porte cette passation (les corrections du
banc). Rien n'a changé dans `supabase/` : la base reste celle de l'étape 1.
**Aucun écran ne se sert encore de rien de tout cela** : c'est l'étape 5.

En cas de désaccord avec le plan, le code et les contrôles disent vrai.

## 1. Ce qui est fait

- **C19** (`e28484f`) : les numéros des sections 2c-3b-4a, 2c-3b-4b, 2c-4b et
  2c-5a de `mesure-devis` se lisent dans les graines ; les phrases de l'écran
  restent écrites en toutes lettres.
- **`src/lib/reponse-devis.js`** (toujours pur : `formats.js` et `erreurs.js`
  seulement) : vingt-neuf textes et trois mentions de carte, au caractère près du
  §3.1 du plan, et ces fonctions :

  | fonction | ce qu'elle rend |
  |---|---|
  | `boutonDeLaVersion(rangement)` | `null`, `'ouvrir'`, `'pasDeVersion'` ou `'faire'` |
  | `corpsDeLaVersion(rangement)` | le corps ENTIER de la confirmation, ou `null` si ce n'est pas `'faire'` |
  | `ligneDeLaVersion(rangement)` · `numeroDeLaVersion(rangement)` | la ligne de la fiche (UNE) · « DEV-…, validée le … » |
  | `phrasesDeLaVersion({ devis, lignes, rangement })` | `[{ cle, phrase }]`, dans l'ordre d'affichage |
  | `avertissementAccepteAvecVersion(rangement)` | la phrase sous « Accepté », ou `null` |
  | `debutDeLaSuppressionDUneVersion({ devis, rangement })` | le début de « Supprimer ce brouillon », ou `null` |
  | `issueDeLaVersion({ data, error })` | voir §2 |
  | `mentionDeLaCarte(rangement)` | étendue : brouillons et versions plus récentes |

- **`src/lib/erreurs.js`** : `REFUS_NOUVELLE_VERSION` (six clés), OP036 DÉFINITIF.
- **`src/lib/api.js`** : `faireUneNouvelleVersion(devisId, nouveauId)`.
- **`src/lib/devis.js`** : `libelleCarteDevis({ mention })`.
- **`src/data/devis-demo.js`** : `refaire(proId, devisId, nouveauId)`, la seconde
  garde de `valider`, les deux liens dans le rangement et `ancien` dans la fiche
  seule ; les graines `versionEnCours` (un brouillon qui fait suite à
  `aModifier`), `versionAncienne` et `versionValidee` (une paire validée il y a
  plus de 366 jours et moins de 367). La gouttière (`finProche`) porte une ligne
  urgente, payable à la signature : en faire une nouvelle version montre
  `urgenceRetiree` ET `signatureRetiree`.
- **Les vérifications neuves de `verifier-devis`** : 5b.a (les textes, avec
  2c-5a.a), 5b.b (les liens et les mentions des graines), 5b.b bis (le jumeau,
  fait tourner), 5b.f et 5b.f bis (l'issue ; le vrai corps de l'appel, exécuté),
  5b.g, 5b.g bis et 5b.g ter (les règles, aucune promesse sur la page, trois
  fuseaux — le processus `--version-2c5b`), 5b.j (les six levées de la section 58).

## 2. Ce que les étapes suivantes doivent savoir

**Étape 4 (la parité)** : le jumeau est écrit AVANT que la vraie base ne l'ait
jugé. 5b.b bis compare le jumeau à des attendus écrits à la main, d'après la
section 58 : c'est la parité qui dira si l'attendu est juste. À jouer d'abord :
l'ordre des refus (lien, plafond, blocage), l'identifiant déjà pris (23505), un
client supprimé. Aucun rangement déjà figé dans `cas-validation.json` ne bouge
(la suite d'aujourd'hui passe sans rien régénérer).

**Étape 5 (l'écran)** — les issues d'`issueDeLaVersion` :

| forme | ce que l'écran doit faire |
|---|---|
| `{ ok: true, id, statut, existante }` | lire `statut` AVANT d'ouvrir : `remis` → sa fiche, jamais la saisie |
| `definitif` | la phrase de la base, jamais « Réessayer » ; « Nouveau devis » à côté quand `nouveauDevis` est vrai (`accepte`, `lien_autre`, `demande_pleine`) |
| `basePasPrete` (avec `definitif`) | sa phrase, rien à réessayer |
| `coupure` | « Réessayer » avec le MÊME identifiant |
| `identifiantPris` | la même phrase, mais le prochain essai prend un identifiant NEUF : avec le même, il échouerait toujours |
| `definitif: false` sans `coupure` | la phrase, « Réessayer » |

- `versionPrete`, `versionAttente` et `versionIdentifiant` n'ont encore aucun
  lecteur : ils sont à l'étape 5.
- La carte d'un BROUILLON ne montre pas encore sa mention :
  `DevisScreen.js:338` ne la passe qu'aux devis validés, et `libelleCarteDevis`
  (l. 139) ne reçoit pas `mention`. Les cartes VALIDÉES, elles, disent déjà
  « Nouvelle version en cours » et « Une version plus récente existe » : c'était
  la même fonction.
- `phrasesDeLaVersion` lit `devis.remplaceId`, `remplaceNumero`, `remplaceJour`
  (déjà rendus par `rowToDevis`) et l'état des réponses À L'ÉCRAN : la recalculer
  à chaque rendu suffit à faire taire une phrase.
- **Le poids** : voir §4. L'écran a de quoi tenir, mais la marge fond.

**Étape 7** : `verifier-etats` (OP036) n'est pas touché.

## 3. Les écarts au plan, et pourquoi

| écart | pourquoi |
|---|---|
| la fiche ne montre qu'UNE ligne : ce qui vient APRÈS le devis passe avant « Fait suite au n° … » | le plan dit « la ligne courte de la fiche » sans dire laquelle, au milieu d'une chaîne ; deux lignes poussent « Envoyer à votre client » (préparation 2). À confirmer à l'étape 5 |
| un texte de PLUS, `suppressionVersionSeule` | le plan écrit les deux phrases et dit que la seconde tombe quand l'ancien est supprimé : c'est la première, seule. Mot pour mot |
| deux formes abrégées du plan (« … ») écrites en entier : `urgenceRetiree`, et la précédente | rien d'inventé : les mots du plan |
| une issue de PLUS, `identifiantPris` (23505) | passation 1, §2.3 : `messageClair` dirait « existe déjà ». La phrase est celle de la coupure |
| deux fonctions que le tableau du plan ne nomme pas : `avertissementAccepteAvecVersion`, `debutDeLaSuppressionDUneVersion` | la règle « quand se dit ce texte » se fait tourner par `node`, au lieu de vivre dans l'écran |
| la gouttière de la démonstration est devenue urgente et payable à la signature | sans elle, aucune graine ne montrerait les deux phrases « … n’a pas été repris… ». Son total ne change pas |
| 5b.b bis n'était pas demandée à cette étape | le jumeau aurait attendu l'étape 4 sans rien pour le tenir |

**Aucun texte du §3 ne m'a paru faux.** Deux remarques, à montrer au propriétaire
avec les autres : une panne réessayable qui n'est pas une coupure (le serveur trop
lent, un droit refusé) se dit par `messageClair` avec « La nouvelle version » pour
sujet — une forme qui n'est pas dans le plan ; et `versionDeSupprime` finit par
« (supprimé d’Opus) » quand la ligne de la fiche dit « (supprimé) » : c'est le plan.

## 4. Vérifié

- `npm run verifier` : 60, code 0 (`verifier-devis` : 936 vérifications) ; le
  linter à 32, aucune alerte `no-undef` ; sur GitHub, les deux jobs verts sur
  `e28484f` et `0db1325` — ce dernier au second passage : `verifier-adresse`
  (la vraie Base Adresse) n'avait « pas pu se lancer » au premier.
- **Le poids** : 8 286 363 octets, **41 370 sous l'alarme** de 8 327 733 (il en
  restait 57 490 ; l'étape en coûte 16 120). La taille n'est pas additive
  (TECHNIQUE-1) ; sous 15 000, on prévient le propriétaire AVANT de continuer.
- **`mesure-devis`, passage COMPLET** au navigateur, en démonstration, contre un
  clone de `0db1325` : 1 368 justes, 0 en échec (53 min).
- **L'année 2027** : C19 seul, ses quatre sections aujourd'hui, le 02/01, le 06/01
  et le 20/01/2027 (`faketime`, le navigateur compris) : 105 justes à chaque
  fois ; l'étape entière, les sections touchées, le 06/01/2027 : 119 justes, 0 en échec ;
  `verifier-devis` et `verifier-demo` le 01/01/2027 à 0 h 10, les 06 et 20/01, et
  le 29/02/2028 : code 0.
- **Le banc : 93 défauts remis un à un** dans des clones effacés
  (`reponse-devis.js`, `erreurs.js`, `api.js`, `devis.js`, le jumeau, les graines,
  `schema.sql`, les textes, le vocabulaire), jugés par la vérification qui rougit :
  91 refusés par la vérification visée. Les deux verts sont des mutations SANS
  effet (`choisirChamps` sans copie des listes : rien ne les modifie sur place et
  les lectures les copient ; « vrai » au lieu de `true` sur un booléen que la base
  rend toujours booléen). Ce que le banc a fait changer :

  | trouvé | fermé |
  |---|---|
  | « Faire » rendu sur un rangement pas lu : le contrôle PLANTAIT au lieu d'écrire « ✘ » | 5b.g appelle chaque règle sous garde |
  | la date de la ligne « Fait suite au n° … du … » lue par `new Date()` : juste à Paris, la veille aux Antilles | 5b.g ter relit la ligne et le numéro dans les trois fuseaux |
  | l'ancien supprimé, dont `ancien` serait quand même rendu | un cas de plus dans 5b.g |
  | une ligne de 5b.b bis (« des listes à elle ») qui ne pouvait pas rougir | retirée |

- À l'œil (320 × 852, en démonstration) : les trois mentions neuves tiennent dans
  les 170 points de la carte, sans coupure ; 0 erreur de console.

## 5. Pas vérifié

- **le jumeau contre la VRAIE fonction** : c'est l'étape 4 ;
- rien sur la vraie base ni sur l'iPhone ; aucun texte lu par le propriétaire ;
- `faireUneNouvelleVersion` n'a jamais traversé PostgREST : la forme d'un refus
  (`details`) y est supposée la même que pour OP035, mesurée à l'essai de 2c-5a ;
- les quatre exports et `lire-exports` ne sont pas rejoués ici : le job de GitHub
  l'a fait sur `0db1325` (la marque de développement neuve comprise) ; seul le
  paquet iOS a été construit et pesé dans le conteneur ;
- (piège de mesure : `SEULEMENT=` avec « « Mes devis » » attrape aussi la section
  « Un particulier n’a pas « Mes devis » », qui laisse l'application sur un compte
  particulier : tout ce qui suit rougit. Écrire `^« Mon profil`) ;
- les AUTRES sections de `mesure-devis` sous 2027, et les neutralisations (une
  vérification retirée en même temps que le défaut qu'elle garde) : étape 7.
