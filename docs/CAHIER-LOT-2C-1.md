> **Cahier de l'étape 2c-1 du module devis — l'aperçu au format final.**
>
> **Archivé le 29/11/2026, à la fin de l'étape 2c-1.** Ce cahier (v2, écrit
> dans la nuit du 26 au 27/11 : le v1 du 26/11 revu après ses quatre
> critiques adverses, 84 constats) a guidé l'étape ; il est versé ici TEL
> QU'IL A SERVI, sans une retouche, sous le trait qui suit cet en-tête.
> **En cas de désaccord, la section « L'aperçu du devis en pages A4 — étape
> 2c-1 » de CLAUDE.md, la section « `StyleSheet.absoluteFillObject`
> n'existe pas sur l'iPhone » qui la suit, et le code disent vrai.** Ce qui
> a changé depuis sa rédaction :
>
> - **La carte de l'aperçu se pose avec `StyleSheet.absoluteFill`, pas
>   `absoluteFillObject`** (§6.2 : « `StyleSheet.absoluteFillObject`,
>   `zIndex: 20` »). `absoluteFillObject` n'existe pas dans React Native
>   0.86 : la carte tombait dans le flux, sous le pied « Total TTC », sur le
>   vrai brouillon du propriétaire (27/11). Corrigé par `9fcc74e` ; seize
>   autres usages avaient le même défaut (quinze vues, et un style que plus
>   rien n'utilisait, retiré), corrigés par `55bdbcc`.
>   Le §6.2 avait recopié le cadre des cartes voisines, qui portait déjà le
>   défaut.
> - **Le délai doux vaut 60 s, pas 30 s** (§5.2 et T7) : à 5 s, l'écran
>   promet « Sur un long devis, cela peut prendre jusqu’à une minute. », et
>   un rendu arrivé après 30 s était effacé. Le délai dur reste 90 s ; les
>   « 30 s » du §5.3 et du §6.3 sont l'attente d'un aperçu précédent
>   (`DELAI_PRECEDENT`), inchangée.
> - **Neuf places « [prochaine version d’Opus : …] », pas six** (D24, §4.2,
>   annexe A.1) — le premier défaut grave de la relecture : les déchets, le
>   label RGE et l'attestation décennale n'avaient aucune place. Les textes
>   ont aussi changé : « quand la somme demandée d’avance se paie » (et non
>   « quand l’acompte se paie », qui disait faux pour des arrhes) ; « la
>   mention de TVA à taux réduit que votre client signera sur le devis » (et
>   non « l’attestation ») ; « ce que deviendront les déchets du chantier » ;
>   « les travaux d’économies d’énergie et le label RGE » ; « l’attestation
>   de votre assurance décennale, jointe au devis » ; et la fin pour un
>   particulier nomme aussi « la demande de commencer avant la fin du délai,
>   les pièces remplacées (dépannage, réparation, entretien) ». La place de
>   la somme d'avance reste même sans modalités écrites. Les textes du code
>   (`A_VENIR`, `src/lib/document-devis.js`) font foi.
> - **L'instantané garde trois faits de plus** (§3.2 les gardait « pour
>   2c-2 ») : `devis.dechets_concerne`, `devis.energie_travaux`,
>   `devis.engage_decennale`, qui ne s'impriment pas ; ils décident des
>   places nouvelles. `supabase/champs-instantane.json` compte 110 champs.
>   Un tableau de valeurs simples y est une FEUILLE.
> - **Les empreintes de la version 1 ont été REFAITES, pas montées en
>   version** : elles n'avaient jamais été commitées ni envoyées (263 cas
>   changés, 13 refus inchangés, 8 cas nouveaux, les trois tampons et le
>   témoin identiques).
> - **Les refus de l'aperçu** (§6.3, annexe A.2) : un champ d'en-tête refusé
>   se nomme avec sa carte (« … ce que vous avez écrit dans « Validité de
>   l’offre » n’est pas enregistré. Corrigez-le dans « Conditions ». »), et
>   non plus « l’en-tête du devis n’est pas encore en base » — le second
>   défaut grave ; la première ligne incomplète est nommée (60 caractères au
>   plus) ; `pdf-lib` absent du paquet a sa phrase (« [module] Le module des
>   PDF manque à ce paquet d’Opus : sur l’ordinateur, arrêtez le serveur
>   (Ctrl+C), lancez « npm ci », puis « npx expo start -c ». »), et le refus
>   « [module] » propose « Revenir au devis », pas « Réessayer » ; le refus
>   s'affiche sur un fond blanc (son contraste était de 4,37 : 1).
> - **La rangée d'un brouillon qui a un objet ou une ligne qui partent** dit
>   « L’aperçu sera possible dès que ce devis sera enregistré. » (le §6.1 ne
>   prévoyait que « … aura une ligne ou un objet. »).
> - **Les trois exemples sont cachés sur Android**, et « Détails de la
>   fabrication » est une rangée de 44 points, comme « Ce que montre cet
>   aperçu » (un grand bouton de 61 points dans la première construction).
> - **Des fichiers que le cahier ne nomme pas** : `src/lib/composition-apercu.js`
>   (la composition et les empreintes, partagée par la saisie et les
>   exemples), `scripts/generer-pdf-apercu.mjs` (les trois PDF de données),
>   `scripts/donnees/entete-figee.json` (les sorties figées d'`enteteImprime`,
>   rejouées par `verifier-emetteur`), et `src/data/pdf-temoin.js` (le
>   témoin, engendré par `verifier-apercu --figer`).
> - **Des écarts dits par la construction, où le code fait foi** : `TAMPON`
>   a cinq clés de plus (`encre`, `filet`, `interligneTete`, `airVertical`,
>   `airHorizontal`) ; `creerSeance` reçoit aussi `attendre` ; les rangées
>   des totaux portent `ton: 'fort' | 'normal'`, pas un booléen ; le titre de
>   la page est « DEVIS » ; deux exceptions au vocabulaire, chacune avec sa
>   raison : « registre », que le nom INSEE de la forme 6901 contient, et
>   « N° de TVA intracommunautaire », que l'en-tête existant imprime en
>   franchise ; une SARL déclarée au RNE (ou « aucun registre ») a une ligne
>   « seulement sur le devis » qui montre ce qui manque.
> - **La ligne S59 du §8.5 se trompe** : le cliquet du linter ne voit pas un
>   `useEffect` qui démarre la fabrication au montage. C'est H.2 de
>   `verifier-apercu` qui le refuse, dans toutes les vues de l'aperçu.
> - **`lire-exports` cherche `PDFHexString` et `PDFRawStream`**, pas
>   `PDFDocument` (qu'Opus écrit lui-même), avec une contre-épreuve sur
>   `src/` ; et `verifier-atelier` fige chaque commande `verifier-…` de
>   `package.json`, sans `pre` ni `post`, et en exige au moins 59.
> - **Les questions du §11** : Q1 (le mot « artisan ») a été construite
>   selon la recommandation A, par défaut : le propriétaire avait répondu le
>   26/11 « Jamais pour l'instant », sans trancher la nuance. Q2 n'a pas eu
>   à être posée : sur l'iPhone, « APERÇU » est en haut de la page 2 de
>   « Exemple : 60 lignes » et « Page 2 sur … » en bas (réponse 2), donc
>   `pdf-lib`, qui seul les pose, a tourné (déduit).
> - **Les réponses du §9.3**, le 27/11 : « 1 oui 2 oui 3 non 4 non  rien ne
>   ce passe », et « l'apercu en diagonal est tres bien ». Les questions 6 à
>   10 et le haut de page en 9,5 points (question 5) sont restés sans
>   réponse (`docs/A-FAIRE.md`, « Après l'étape 2c-1 »).
> - **Les fichiers qu'il cite** (`lot2c/…`, `…/comprendre-*.md`,
>   `…/critique-*.md`, `…/v2-essai/`, le dossier de travail qu'il nomme en
>   tête) et les noms des constats de ses critiques (T…, C-…, E-…, K…)
>   étaient des documents de travail de la session : ils ne sont pas dans le
>   dépôt. Ses numéros de ligne datent de `2fde28a`.
> - **Vérifié avant la copie** : il ne contient aucune donnée personnelle du
>   propriétaire (ni nom, ni SIREN, ni numéro de TVA, ni adresse e-mail ; le
>   SIRET « 123 456 789 00012 » de son §3 est un exemple inventé), et aucun
>   caractère invisible. Il contient quatorze barres obliques inverses, dans
>   des exemples de code (`\d`, `\p`, `\b`…), et aucune séquence `\u` ; il a
>   été copié octet pour octet, sans passer par un outil d'édition.

---

# Cahier de l'étape 2c-1 — l'aperçu au format final (v2)

Écrit le 26/11/2026 dans la nuit (vers 23 h 30 à Paris), à partir du cahier v1
(`…/cahier-2c-1-v1.md`) et de ses quatre critiques adverses (technique, droit,
écran, contrôles : 84 constats). Chaque constat a été **revérifié** avant
d'être traité : relu dans le code du dépôt et de `node_modules`, ou mesuré de
nouveau (§12 dit, constat par constat, ce qui a été vérifié et ce qui a été
décidé). Tout est dans
`/tmp/claude-0/-home-user-opus-project/a2127d61-1962-51f3-a8e4-0f0b428a2023/scratchpad/lot2c/`
(noté `lot2c/` ; `…/` = `lot2c/2c-1/`).

| document | ce qu'il établit |
|---|---|
| `…/comprendre-code.md`, `…/comprendre-natif.md`, `…/comprendre-documents.md`, `…/comprendre-contenu.md` | les quatre relevés du 26/11 (inchangés) |
| `…/critique-technique.md` (T1 à T18), `…/critique-droit.md` (C-G1, C-M1 à C-M13, C-m1 à C-m8), `…/critique-ecran.md` (E-G1, E-M1 à E-M10, E-m1 à E-m9), `…/critique-controles.md` (K1 à K16, K-m1 à K-m9) | les critiques du v1 ; leurs essais dans `…/essais/` |
| `…/v2-essai/` (un `git clone` du dépôt, `node_modules` du dépôt en lien) | **la mesure de ce soir** : un `require` de `@cantoo/pdf-lib` écrit DANS un bloc `try`, paquet ABSENT → l'export iOS passe (§4.7, D29) ; journaux `…/v2-export-ios-try.log` et `…/v2-export-ios-try-dev.log` |

**Statut : v2, après la critique. Rien n'est construit.** Le dépôt n'a pas été
touché (`/home/user/opus-project`, `2fde28a`, rien d'écrit) ; aucune lecture ni
écriture dans la vraie base pour ce cahier. La relecture adverse unique
(« Accélérer », 08/11) se fera sur la CONSTRUCTION. Chaque affirmation porte sa
nature : **mesuré** (une commande, son résultat), **lu** (code ou
documentation, fichier:ligne), **déduit**, **non établi** (à voir sur
l'iPhone).

---

## 0. En bref

**2c-1 fabrique, sur l'iPhone, un vrai PDF A4 du brouillon, marqué
« APERÇU — ce document n’est pas remis » en tête de chaque page et en
diagonale, sans numéro, que l'artisan regarde dans Opus et qui est effacé
quand il ferme.** Aucune migration, aucune écriture en base, aucun module natif
nouveau (tout est dans « Opus Dev » depuis le 26/11). Opus ne l'envoie nulle
part.

La chaîne. Tout ce qui DÉCIDE est dans un fichier que `node` fait tourner ; les
trois enveloppes (impression, fichiers, affichage) ne font que brancher le
téléphone :

```
le GESTE « Aperçu du devis (page A4) » (une rangée du bas du devis)
  └─ etapes-apercu.js        (pur)  LA SÉANCE : la suite des étapes, l'arrêt au démontage, l'attente d'un rendu précédent
       ├─ attendreLaFile()          la saisie attend sa file (≤ 8 s) SANS fermer de carte ; une ligne pas en base → pas d'aperçu
       ├─ 4 lectures, au moment     unDevis · monEmetteur · monEntreprise · ficheDuCarnet (+ la liste « Pour le remettre »)
       ├─ instantane-devis.js (pur) L'INSTANTANÉ : des FAITS, liste fermée tenue par supabase/champs-instantane.json (§3)
       ├─ document-devis.js   (pur) LA COMPOSITION : des PHRASES, par les fonctions qui existent déjà (§4.2)
       ├─ devis-html.js  (n'importe RIEN) LE GABARIT : HTML A4, éléments et CSS en listes POSITIVES (§4.4)
       └─ fabrication-apercu.js (pur, outils INJECTÉS) : impression → relecture → TAMPON (tampon-apercu.js, pur) → écriture
            └─ devis-pdf.js (enveloppe mince) branche expo-print, expo-file-system et @cantoo/pdf-lib
  └─ CarteApercu.js (le cadre : modale, « ‹ Devis ») + ApercuDevis.js (le corps)
       └─ AfficheurPdf.js (enveloppe mince de react-native-webview ; ses réglages dans reglages-afficheur.js, pur)
```

**Ce que la critique a changé, les dix points qui comptent** (détail au §12) :

1. **La carte n'appelle plus `enregistrerTout()`**, qui FERME la carte ouverte
   (`SaisieDevisScreen.js:2162`, relu) : l'aperçu se serait refermé au premier
   appui. Elle reçoit `attendreLaFile()`, qui attend la file sans rien fermer
   (E-G1).
2. **`require('@cantoo/pdf-lib')` est écrit DANS un bloc `try`.** Écrit dans
   une simple fonction, un paquet absent du PC (un `npm ci` oublié) fait
   refuser TOUT le paquet par Metro : Opus Dev ne s'ouvre plus, écran rouge en
   anglais (mesuré par la critique, T1). Dans un `try`, Metro le traite en
   dépendance FACULTATIVE (`allowOptionalDependencies: true`,
   `@expo/metro-config/build/ExpoMetroConfig.js:330`, lu) : l'export passe avec
   le paquet absent (**mesuré ce soir, code 0**), et c'est l'aperçu seul qui
   dit « [module] » (D29).
3. **La page dit la vérité sur ce qui manque.** Seuls certains points de la
   liste ont une place sur la page de 2c-1 ; une table écrite une fois
   (`PLACES_DES_MOTIFS`, §4.2 bis) dit pour chaque clé « dans la page » ou
   « pas encore dans la page », et l'écran compte les deux (C-G1).
4. **Ce qui viendra en 2c-2 a sa place marquée** :
   « [prochaine version d’Opus : …] » là où s'imprimeront la phrase de la
   retenue, l'échéance de l'acompte, l'attestation du taux réduit, la
   rétractation et les signatures. Plus de bloc à moitié (C-M8).
5. **Chaque montant d'une page au réel dit HT ou TTC** ; une option dit aussi
   son TTC ; la TVA par taux n'est imprimée qu'UNE fois ; l'acompte et le reste
   à payer disent « sans les options » (C-M1, C-M2, C-M6, C-M7).
6. **Une assurance dont la date est passée reste sur la page**, suivie de
   « [à compléter : la nouvelle attestation …] » : c'est l'attestation qui a
   expiré, pas forcément le contrat (C-M4).
7. **Les marques se voient** : tête du tampon à 9,5 pt, diagonale grise à 30 %
   (contraste 1,52 : 1 au lieu de 1,17), et un critère d'essai écrit (T4,
   C-m6). Le texte du papier a ses tailles écrites, et le facteur d'échelle
   d'iOS (1 px CSS = 0,8 pt, pas 0,75) est pris en compte (T3, E-M3).
8. **Plus de second rendu « pour les polices »** : il ne prouvait rien ; on lit
   TOUTES les polices du document (pas celles de la page, qui peut être un
   XObject sous iOS) et on le dit (T2).
9. **Les jours se résolvent à l'heure de Paris**, sans `Intl`, et la
   composition ne lit aucune horloge cachée : une même entrée donne la même
   page dans tout fuseau (K7).
10. **Les contrôles font TOURNER ce qui décide** (séance, fabrication, adresse
    autorisée, réglages de l'afficheur), comparent à des oracles écrits en
    toutes lettres ou à la vraie fonction SQL (`cas-remise.json`), figent des
    empreintes, et le mot « artisan » est cherché par une frontière AVANT le mot
    (K1, K6, K8, K11).

**Une question au propriétaire avant la construction** (§11) : la nuance du
mot « artisan » (C-M3). **Une seconde, seulement si l'essai échoue** : si
`pdf-lib` ne tourne pas sous Hermes.

**Ce qui ne se voit que sur l'iPhone** (§9) : `pdf-lib` qui s'exécute sous
Hermes, le découpage réel en pages, les polices au rendu, la marque sur chaque
page, ce que l'afficheur de PDF d'iOS laisse faire au doigt. **Un PDF de
Chromium prouve la chaîne, pas le document.**

---

## 1. Ce que fait 2c-1, et ce qu'elle ne fait pas

### 1.1 Ce qu'elle fait

| # | quoi | où |
|---|---|---|
| 1 | **l'instantané** : un objet de FAITS aux noms des colonnes de la base, rempli au moment du geste ; sa liste fermée est un FICHIER que 2c-3a relira | `src/lib/instantane-devis.js` (nouveau) ; `supabase/champs-instantane.json` (nouveau) |
| 2 | **la composition** : l'instantané → un document de PHRASES | `src/lib/document-devis.js` (nouveau) |
| 3 | **le gabarit** : le document → une page HTML A4, échappée | `src/lib/devis-html.js` (nouveau, **n'importe rien**) |
| 4 | **le format A4 et les places du tampon**, écrits UNE fois | `src/lib/format-a4.js` (nouveau, n'importe rien) |
| 5 | **le tampon** : marque de tête, diagonale, pied « Devis DEV-2026-···· — Page n sur N » sur chaque page | `src/lib/tampon-apercu.js` (nouveau, n'importe rien : reçoit `pdf-lib` en paramètre) |
| 6 | **la fabrication** : impression, relecture, tampon, écriture, effacement du brut, purge, verrou, délais — avec ses OUTILS en paramètre | `src/lib/fabrication-apercu.js` (nouveau, n'importe que `./tampon-apercu.js`) |
| 7 | **la séance** : la suite des étapes vue par l'écran, l'arrêt au démontage, l'attente d'un rendu précédent | `src/lib/etapes-apercu.js` (nouveau, n'importe rien) |
| 8 | **l'enveloppe d'`expo-print`, d'`expo-file-system` et de `pdf-lib`** : fabrique les outils réels | `src/lib/devis-pdf.js` (nouveau) ; `src/lib/devis-pdf.web.js` (nouveau, n'appelle rien) |
| 9 | **l'afficheur** : le PDF dans une `WebView`, portes fermées ; ses réglages et la règle de l'adresse permise dans un fichier pur | `src/components/AfficheurPdf.js` et `AfficheurPdf.web.js` (nouveaux) ; `src/lib/reglages-afficheur.js` (nouveau, n'importe rien) |
| 10 | **la carte « Aperçu du devis »** : le CADRE (comme les autres cartes) et le CORPS (partagé avec les exemples) | `src/components/CarteApercu.js` et `src/components/ApercuDevis.js` (nouveaux) ; `SaisieDevisScreen.js` (`CARTE_APERCU`, `attendreLaFile`, la rangée) |
| 11 | **les exemples de 1, 5 et 60 lignes**, inventés, dans Opus Dev seulement | `src/data/apercu-exemples.js` (nouveau, des FONCTIONS) ; `DevisScreen.js` ; un écran `apercuExemple` dans `OpusApp.js` |
| 12 | **les polices** en sous-ensemble WOFF2, ENGENDRÉES avec leurs empreintes | `src/data/polices-devis.js` (engendré) ; `scripts/generer-polices-devis.mjs` |
| 13 | **l'en-tête avec ses clés** : `enteteImprimeDetaille()` porte la logique, `enteteImprime()` la lit et rend EXACTEMENT ce qu'il rendait | `src/lib/emetteur.js` |
| 14 | **les rangées des totaux pour le papier** (`rangeesImprimees`), la somme des lignes relues (`sommeDesLignesLues`), le pluriel (`nombreDe`), le jour à Paris (`jourAParis`) | `src/lib/devis.js`, `src/lib/formats.js` |
| 15 | **deux conversions déménagées sans changer**, pour que `node` les fasse tourner : `rowToLigne` → `ligneDepuisBase` (`devis.js`), `rowToClient` → `clientDepuisBase` (`clients.js`) ; `api.js` les importe | `src/lib/api.js`, `devis.js`, `clients.js` |
| 16 | **les totaux relus en une fonction partagée**, `totauxDuDevisLu(r)` (la saisie l'appelle au lieu de son objet écrit à la main, `SaisieDevisScreen.js:1318-1329`) | `src/lib/devis.js` |
| 17 | **un contrôle qui fait tourner la chaîne**, une mesure au navigateur, et la lecture des exports dans GitHub | `scripts/verifier-apercu.mjs` (le 59e) ; `scripts/mesure-apercu.mjs` (hors `npm run verifier`) ; `scripts/lire-exports.mjs` (job `verifier` de GitHub) |
| 18 | **les enveloppes ouvertes**, en le décidant | `scripts/verifier-imports.mjs:257-265` (§8.2) |

### 1.2 Ce qu'elle ne fait pas

- **Aucun numéro, aucune date de devis, rien de « remis ».** La place du
  numéro se voit (« DEV-2026-···· ») ; la date dit « Date : le jour où ce devis
  sera remis » (2c-3).
- **Aucun bouton d'Opus qui envoie, partage ou imprime.** `react-native-share`
  reste sans enveloppe ; `src/lib/partage.js` n'est jamais appelé ; le web
  n'appelle jamais `window.print()`. (La boîte d'impression du NAVIGATEUR, au
  web, reste celle du navigateur : on ne dit pas « ni impression », on dit
  « aucun bouton d'Opus », T13.)
- **Aucune migration, aucune écriture en base, aucun texte légal changé**
  (`legal.js` et sa `VERSION` ne bougent pas ; `verifier-legal` le confirmera).
- **Aucun bloc de droit de 2c-2.** Leur PLACE est marquée dans la page
  (« [prochaine version d’Opus : …] », D24) ; leurs textes viendront en 2c-2.
- **Pas de logo, pas de trois mises en page** (lot 5, décision du 26/11 au soir).
- **Pas d'Android** : la carte dit « L’aperçu en pages A4 se fait sur iPhone. »
  sans rien appeler.
- **`enteteImprime()` ne change pas de sortie** (K15) : ni « TTC » ajouté aux
  frais, ni rien d'autre. Ce que la page dit de plus que « Mon entreprise » est
  écrit par la COMPOSITION (D9, D25).

### 1.3 Les fichiers

| fichier | nouveau / changé | importe |
|---|---|---|
| `src/lib/instantane-devis.js` | nouveau | `./devis.js`, `./formats.js` |
| `supabase/champs-instantane.json` | nouveau (la liste fermée, §3) | — |
| `src/lib/document-devis.js` | nouveau | `./devis.js`, `./emetteur.js`, `./centimes.js`, `./formats.js` |
| `src/lib/devis-html.js` | nouveau | **rien** |
| `src/lib/format-a4.js` | nouveau | **rien** |
| `src/lib/tampon-apercu.js` | nouveau | **rien** (`./format-a4.js` lui est PASSÉ ; voir §5.1) |
| `src/lib/fabrication-apercu.js` | nouveau | `./tampon-apercu.js`, `./format-a4.js` |
| `src/lib/etapes-apercu.js` | nouveau | **rien** |
| `src/lib/reglages-afficheur.js` | nouveau | **rien** |
| `src/lib/devis-pdf.js` | nouveau (enveloppe) | `react-native` (`Platform`), `expo` (`requireOptionalNativeModule`), `expo-file-system`, `./fabrication-apercu.js`, `./format-a4.js` ; DANS ses fonctions : `require('expo-print')`, `require('@cantoo/pdf-lib')` (dans un `try`, D29), `require('../data/polices-devis')` |
| `src/lib/devis-pdf.web.js` | nouveau | rien |
| `src/data/polices-devis.js` | nouveau, ENGENDRÉ | rien ; **jamais importé en haut d'un fichier** (§4.9) |
| `src/data/apercu-exemples.js` | nouveau ; des FONCTIONS, rien fabriqué au chargement | `./devis-demo.js`, `./emetteur-demo.js`, `./siret-demo.js`, `../lib/devis.js` ; **jamais importé en haut** : chargé au geste, `__DEV__` |
| `src/components/AfficheurPdf.js` | nouveau (enveloppe) | `react-native`, `expo`, `../lib/reglages-afficheur.js` ; DANS une fonction : `require('react-native-webview')` |
| `src/components/AfficheurPdf.web.js` | nouveau | `react`, `react-native` |
| `src/components/CarteApercu.js` | nouveau (le cadre) | `./ApercuDevis`, `../theme.js` |
| `src/components/ApercuDevis.js` | nouveau (le corps) | `../lib/etapes-apercu.js`, `../lib/formats.js` (`nombreDe`), `./AfficheurPdf` (sans extension, §8.2), `../lib/retour.js`, `../theme.js`, `./ui.js` |
| `src/screens/SaisieDevisScreen.js` | changé : `CARTE_APERCU`, `ouvrirApercu`, `attendreLaFile`, la rangée dans `BasDuDevis` (deux props), `totauxDuDevisLu` | — |
| `src/screens/DevisScreen.js` | changé : les exemples dans l'en-tête, Opus Dev seulement | — |
| `src/OpusApp.js` | changé : l'écran `apercuExemple`, son titre, son retour | — |
| `src/lib/emetteur.js` | changé : `enteteImprimeDetaille` (la logique), `enteteImprime` qui la lit (même sortie, prouvé), tri par points de code (§3.6) | — |
| `src/lib/devis.js` | changé : `totauxDuDevisLu`, `rangeesImprimees`, `sommeDesLignesLues`, `ligneDepuisBase`, `CARTE_APERCU`, `UNITES_IMPRIMEES`, `PLACES_DES_MOTIFS` | inchangés |
| `src/lib/clients.js` | changé : `clientDepuisBase` (déménagé d'`api.js`) | inchangés |
| `src/lib/formats.js` | changé : `jourAParis`, `nombreDe` | rien (inchangé) |
| `src/lib/api.js` | changé : importe `ligneDepuisBase` et `clientDepuisBase` au lieu de les définir | — |
| `src/components/ApercuEntete.js` | changé : sa phrase (A.2, C-M12) | — |
| `package.json`, `package-lock.json` | `@cantoo/pdf-lib` **2.11.1 exactement** (`--save-exact`) | — |
| `scripts/verifier-apercu.mjs` | nouveau | — |
| `scripts/donnees/apercu-chromium-1.pdf`, `apercu-chromium-60.pdf`, `apercu-xobjet.pdf` | nouveaux, ≈ 20 Ko chacun, données inventées, polices OFL (K16) | — |
| `scripts/donnees/apercu-empreintes.json` | nouveau, ENGENDRÉ par `verifier-apercu --figer` (K8) | — |
| `scripts/mesure-apercu.mjs`, `scripts/generer-polices-devis.mjs` | nouveaux (hors `npm run verifier`) | — |
| `scripts/lire-exports.mjs` | nouveau (lancé par le job `verifier` de GitHub, après les exports) | — |
| `.github/workflows/verifier.yml` | changé : l'étape `lire-exports`, et l'export web | — |
| `scripts/verifier-imports.mjs`, `verifier-devis.mjs`, `verifier-emetteur.mjs`, `verifier-clients.mjs`, `verifier-demo.mjs`, `verifier-echelles.mjs`, `verifier-etats.mjs`, `verifier-atelier.mjs`, `verifier-dependances.mjs` (à relire), `mesure-devis.mjs` | changés, en le décidant (§8.2) | — |

### 1.4 L'ordre de construction, et le commit

0. **Figer `enteteImprime()` AVANT d'y toucher** (K15) : ses sorties sur
   TOUS les cas de `verifier-emetteur` (`verifier-emetteur.mjs:770`, le tableau
   `cas` d'un bloc), écrites dans un fichier de travail. Après la refonte
   (`enteteImprime` lit `enteteImprimeDetaille`), les sorties doivent être
   IDENTIQUES, au caractère près. C'est la seule façon d'avoir une « ancienne »
   fonction à comparer.
1. **La mesure qui peut tout arrêter**, dans un `git clone` (jamais dans le
   dépôt) :
   - `npm install @cantoo/pdf-lib@2.11.1 --save-exact`, puis
     **`npx expo install --check`** en lisant la sortie (jamais `--fix`,
     CLAUDE.md, K-m6) ;
   - `devis-pdf.js` minimal avec la forme du §4.7 (le `require` dans un `try`) ;
   - `npx expo export --platform ios` puis `android`, **paquet présent** : un
     « Exported », zéro « Import stack », `dist/` ; le poids du `.hbc` avant et
     après (la critique a mesuré iOS 6 627 733 → 7 763 871, +1 136 138 octets ;
     un second dossier « après » de la critique porte un paquet de 6 561 864
     octets sous le MÊME nom, non expliqué : on remesure). **Au-delà de +1,5 Mo,
     on s'arrête et on revient au propriétaire** ;
   - le même export iOS, **paquet ABSENT** : code 0 attendu (mesuré ce soir sur
     un essai, §4.7) ;
   - `asyncRequire` dans le paquet de développement iOS : 0 (mesuré ce soir sur
     les exports de la critique et le mien : 0, 0 et 0) ;
   - `npm run verifier-dependances` et `npm audit` : 0 alerte sur la chaîne
     (mesuré par la critique : 9 alertes au total, aucune sur `pdf-lib`,
     `culori`, `fflate`, `html-entities`, `node-html-better-parser`, `tslib`).
2. Le calcul pur (`format-a4`, instantané, composition, gabarit, tampon,
   fabrication, séance, réglages de l'afficheur) et `verifier-apercu`, éprouvé
   en cassant ce qu'il surveille (§8.5).
3. Les polices engendrées et leurs empreintes ; `verifier-apercu --figer`.
4. Les enveloppes, l'afficheur, le cadre et le corps, les exemples.
5. Les mesures au navigateur (`mesure-apercu`, `mesure-devis`), les trois
   exports lus par `lire-exports`, le linter (**32 au plus : aucune alerte de
   plus**, §8.2), `npm run verifier`, `npm run essais-sql` (rien ne doit bouger :
   aucune ligne de `schema.sql` ne change).
6. La relecture unique ; ce qui perd des données, affiche faux ou touche la
   sécurité relance un tour ; le reste va dans `docs/A-FAIRE.md`.
7. **Un commit de code**, poussé. La reconstruction est faite (2c-0) : l'ordre
   « un module natif avant le code qui l'importe » est tenu. Le message dit ce
   qui n'est pas vérifié, et que **`npm ci` est nécessaire** (un paquet
   nouveau). Pas d'avertissement « ne pas faire `git pull` » : pas de
   migration.
8. Le propriétaire, sous PowerShell, dans son dossier du projet (E-M10) :
   1. **Ctrl+C** dans la fenêtre où tourne le serveur (sous Windows, réinstaller
      `node_modules` pendant que Metro le surveille peut échouer — déduit) ;
   2. `git pull` ;
   3. **`npm ci`** — pas `npm install`, qui peut réécrire `package-lock.json`
      et rendre le `git pull` suivant impossible (déduit ; c'est `npm ci` qu'il
      a lancé à l'étape 2c-0, CLAUDE.md) ;
   4. `npx expo start -c`, puis ouvrir **Opus Dev**.
   Si `npm ci` affiche « vulnerabilities » : **ne rien lancer d'autre**, surtout
   pas `npm audit fix --force`. Noter le NOMBRE lu : il était de **9** le 26/11
   (« 8 moderate, 1 high ») ; s'il change, c'est la chaîne de `pdf-lib`, et on
   le relève avec `npm run verifier-dependances`.
   **S'il oublie `npm ci`**, Opus Dev s'ouvre quand même (D29) ; « Aperçu du
   devis » dit alors « [module] … » et, dans les Détails, « Cannot find module
   '@cantoo/pdf-lib' » : il suffit de faire l'étape 3.
9. Le commit de documentation après son essai (CLAUDE.md, PLAN-DEVIS,
   A-FAIRE), qui écrit aussi les trois décisions du 26/11 au soir (§2.1), la
   réponse à Q1 (§11) et la liste du juriste (§11 bis).

---

## 2. Les décisions

### 2.1 Celles du propriétaire (elles font foi)

| date | décision (ses mots quand on les a) | ce qu'elle impose à 2c-1 | écrite dans |
|---|---|---|---|
| 17/10 | « mes devis ne sont pas aux normes, c'est juste pour la mise en forme » | ses anciens devis sont un modèle de FORME (`docs/DEVIS-DU-PROPRIETAIRE.md`) | DDP l.6-7 |
| 18/10 | « Déplacement offert » | le libellé imprimé de frais à 0 | PLAN 10.13 |
| 29/10 | le texte d'une demande n'apparaît jamais sur le devis | l'instantané ne le porte pas (§3.9) | CLAUDE.md, lot S-b |
| 03/11 | « le pdf est generer au moment de mettre le numero mais il faut un apercu avant de valider le pdf pour pouvoir voir si tout est corect la mise en page etc mais pas forcement en pdf il faut que se soit le format final mais encore modifiable on peut lui ajouter une mention dessus pour ne pas limprimer ou autre » | un aperçu AVANT le numéro, au FORMAT FINAL, d'un brouillon qui reste modifiable, avec une mention | CAHIER-LOT-2A l.616 |
| 03/11 | « Réduction », en % ou en € ; acompte ou arrhes à chaque devis ; validité en jours | les mots des totaux | CAHIER-LOT-2A l.617-619 |
| 08/11 | « Accélérer » : une seule relecture adverse par étape | la méthode | CLAUDE.md |
| 09/11 | aucune question sur le moment de la signature : le cas le plus protecteur vaut pour tous les devis | **un seul gabarit** | PLAN 10.19 |
| 16/11 | Q3 « Pas pour l'instant » (services à la personne) | rien de SAP sur la page | PLAN 10.22 |
| 25/11 | **P2 « Vraie page A4 dans Opus »** : « un fichier provisoire, marqué « APERÇU — ce document n'est pas remis » sur chaque page, sans numéro, sans aucun bouton pour l'envoyer ou l'imprimer, effacé quand vous fermez » | toute la forme de l'aperçu | PLAN 10.25 l.4291 |
| 25/11 | P3 « Plusieurs fichiers, un seul envoi » | 2c-4 ; rien en 2c-1 | PLAN 10.25 |
| 25/11 | **P6 « Oui, que des essais »** | `STATUT` reste `'essai'` ; « Document d’essai — sans valeur » sur chaque devis | PLAN 10.25 l.4290 |
| 26/11 | 2c-0 FAITE : Opus Dev installé, avec les huit modules | aucun module natif à ajouter ; essais dans Opus Dev | CLAUDE.md (commit `2fde28a`) |
| 26/11 au soir | **le mot « artisan » JAMAIS sur un devis imprimé, pour l'instant** | voir §2.1 bis et Q1 | **pas encore écrite** |
| 26/11 au soir | **le logo plus tard, avec les trois mises en page (lot 5)** | **aucune migration** | **pas encore écrite** |
| 26/11 | **le numéro « DEV-2026-0001 »** : DEV, l'année en entier, un rang qui repart à 1 chaque 1er janvier | l'aperçu montre sa PLACE, à la même largeur (§4.6) | **pas encore écrite comme décision** |

> Les trois décisions du 26/11 au soir sont relayées par l'orchestrateur ; le
> relevé « documents » ne les a trouvées écrites nulle part. Elles s'écrivent au
> commit de documentation, avec ses mots recopiés de la conversation où il les a
> données. Si l'une n'était pas exactement la sienne, elle redevient une
> question AVANT la construction.

### 2.1 bis Le mot « artisan » : ce que la décision relayée laisse ouvert (C-M3)

La décision dit « JAMAIS sur un devis imprimé ». Mais trois choses qu'Opus ne
choisit pas peuvent le contenir :

| cas | exemple | qui l'écrit |
|---|---|---|
| la forme juridique, telle que l'INSEE la nomme | « SARL coopérative artisanale » (codes 5453, 5553, 5653, `formes-juridiques.js:81, 106, 131`, lu) | Opus la COMPOSE (`formeCourte`, `formes-juridiques.js:320-323`), depuis le code de l'entreprise |
| le nom de l'entreprise | une dénomination, un nom commercial qui contient le mot | l'entreprise (le répertoire Sirene) |
| une ligne tapée | « main d’œuvre artisanale » | l'artisan |

Le v1 avait réécrit la décision en « jamais dans un texte composé par Opus »
tout en laissant passer la forme juridique, qu'Opus compose : ce n'était plus la
décision relayée, et ce n'était écrit nulle part. **C'est la question Q1
(§11).** Recommandation : **Opus n'écrit jamais ce mot de lui-même ; ce qui vient
de l'entreprise (sa forme juridique telle que l'INSEE la nomme, son nom) et ce
que l'artisan tape s'impriment tels quels.** Le contrôle tient les deux bouts
(§4.8) : aucune phrase d'Opus ne contient le mot ; une forme juridique ou un
texte tapé qui le contient DOIT ressortir intact.

### 2.2 Les choix techniques que ce cahier tranche

Les lignes marquées **(v2)** ont changé depuis le v1 ; la critique qui l'a
demandé est entre parenthèses.

| # | choix | décision | sur quoi elle repose |
|---|---|---|---|
| D1 | séparer faits, phrases et HTML | **trois fichiers** : l'instantané, la composition, le gabarit (qui n'importe RIEN et ne lit que des chaînes) | la leçon de `cloudinary-adresses.js` |
| D2 | « Page n sur N » et la marque sur chaque page | **`@cantoo/pdf-lib` 2.11.1**, après coup, sur le PDF d'`expo-print` (§4.7) | WebKit n'imprime `position: fixed` qu'une fois (6790) et n'a pas de boîtes de marge (85062, 276039) |
| D3 **(v2)** | les polices | **Inter 400 et 700, Oswald 600, embarquées** en WOFF2 ; la police `data:` est la PREMIÈRE et SEULE source de son `@font-face`, sous 1 Mo ; on lit TOUTES les polices du PDF et on le DIT ; **pas de second rendu** (T2) | §4.9 |
| D4 **(v2)** | une ligne du décompte | **un bloc** qui se lit seul : la désignation, puis « 12,5 m² × 45,00 € HT · TVA 10 % », et son total, **qui dit son unité au réel** : « 562,50 € HT » (C-M1) | WebKit 17205, 82617 |
| D5 | « les totaux jamais seuls », « un titre jamais seul en bas de page » | des enveloppes `garde-ensemble` (`break-inside: avoid`, dans les deux syntaxes) | `break-before/after: avoid` partiel sous WebKit (5097) |
| D6 | les marges | par l'option `margins` d'`expo-print` seulement : 20 mm en haut et en bas, 15 mm à gauche et à droite (`format-a4.js`) ; **aucune marge dans `@page`** ; `html, body { margin: 0; padding: 0 }` (T14) | une marge `@page` ne se lit que derrière un réglage (relu par la critique dans `html.css` et `PrintContext.cpp`, branches 7619 et 7624) |
| D7 **(v2)** | les mentions dues à un particulier, pour un client « professionnel » | la règle de la liste : `enteteImprimeDetaille()` rend CHAQUE ligne `{ texte, genre, cle }` — `cle` seulement pour une ligne qui MANQUE —, et seule une ligne qui manque passe par `mentionComptee(cle, valable)` ; une ligne présente se range par son `genre`, jamais par son texte (C-m3) | `devis.js:4357-4359` |
| D8 **(v2)** | une assurance dont la fin de validité est passée | **gardée sur la page**, suivie de « [à compléter : la nouvelle attestation de votre <nature>, la précédente était valable jusqu’au jj/mm/aaaa] » (C-M4) ; jugée au jour de PARIS (`jourAParis`, D28) ; ce que fera le devis REMIS d'une attestation échue se décide en 2c-3 | la date de `FicheAssurance.js:260` est celle de l'ATTESTATION ; R. 111-2 9° |
| D9 **(v2)** | les frais de déplacement | `enteteImprime` ne change pas (K15) ; la COMPOSITION remplace la ligne de genre `frais` par la phrase de D25 | lot T : les tarifs se déclarent TTC |
| D10 | « Offert » | comme l'écran : « 1 forfait × 150,00 € HT », et « Offert » à la place du total | lot 1 |
| D11 **(v2)** | les unités, les nombres | `UNITES_IMPRIMEES` (m², m linéaire, m³, u, h, jour, forfait ; jamais « ml ») ; **tous les pluriels** par `nombreDe(n, sing, plur)` : « 1 jour », « 30 jours », « 1 page », « 1 point » (C-m5, E-m4) | arrêté du 24/01/2017 art. 4-I |
| D12 **(v2)** | la TVA par taux | **UNE seule présentation** : le tableau « Taux · Base HT (ou « Base HT après réduction ») · TVA », et les rangées des totaux SANS les rangées `tva:*`, retirées par leur CLÉ (C-M2) | `rangeesDesTotaux` pousse déjà une rangée par taux (`devis.js:3145-3152`, relu) |
| D13 **(v2)** | quand il n'y a pas d'aperçu | **trois cas seulement** : une ligne pas en base ; **franchise avec des lignes taxées** ; **non déclaré avec des lignes chiffrées** (la phrase de `coherenceRegime`). **Au réel, une ligne à 0 n'empêche pas l'aperçu** : elle imprime « sans TVA » et un marqueur (C-m1) | `devis_taux_sans_tva` est une PRUDENCE (`devis.js:4414-4418`, relu) |
| D14 **(v2)** | la marque « APERÇU » | tête de CHAQUE page, Helvetica-Bold **9,5 pt**, encadrée d'un filet ; diagonale « APERÇU » 72 pt, **`#6A665C` à 30 %** (contraste 1,52 : 1, calculé) ; pied « Devis DEV-2026-···· — Page n sur N », 8,5 pt ; et dans le flux, en page 1. **Le critère de l'essai** : une capture de n'importe quelle page, recadrée sur le texte, montre « APERÇU » lisible (T4, C-m6) | P2 |
| D15 **(v2)** | « Opus » sur la page | jamais dans une phrase d'Opus, sauf une LISTE FERMÉE : la ligne de source d'une preuve de TVA d'essai (`emetteur.js:1646`) et les marqueurs « [prochaine version d’Opus : …] » (D24), qui n'existent qu'en aperçu | §4.8 |
| D16 **(v2)** | où lire les données | au moment du geste, par les lectures existantes (`unDevis`, `monEmetteur`, `monEntreprise`, `ficheDuCarnet`, et la liste « Pour le remettre », dont l'échec ne bloque rien), chacune avec SON délai et SON nom d'étape ; l'instantané ne garde que sa liste fermée (§3) | relevé code §5 |
| D17 | quand l'aperçu est offert | sur tout brouillon déjà en base, complet ou non | 03/11 |
| D18 **(v2)** | l'aperçu dans la saisie | **une carte** au CADRE des autres (plein écran, `accessibilityViewIsModal`, barre « ‹ Devis » de 44 × 44, titre « Aperçu du devis »), qui monte un CORPS partagé avec les exemples (E-M1) ; le fichier est effacé quand la SÉANCE s'arrête (démontage du corps) | §6.2 |
| D19 | les exemples | inventés, hors de la base de démonstration, dans Opus Dev seulement (`__DEV__ && STATUT === 'essai'`), marqués « Exemple — données inventées » **dans le tampon de chaque page** (C-M10) | critique M9 |
| D20 **(v2)** | l'instrument de l'essai | « Détails de la fabrication », `__DEV__` seulement, **derrière un bouton qui les montre À LA PLACE du document** (E-M2) ; ils ne contiennent ni nom ni adresse (C-M13) ; retirés dans le commit qui clôt l'essai, sauf décision écrite | CLAUDE.md |
| D21 **(v2)** | un fichier par aperçu | `Caches/apercu-devis/` **créé** avant d'écrire (`Directory.create({ intermediates: true, idempotent: true })`, T6) ; le brut d'`expo-print` effacé dès lu ; le tamponné effacé à l'arrêt de la séance ; les deux dossiers purgés au geste suivant ; un brut ARRIVÉ EN RETARD (après le délai) est effacé à son arrivée (T7) | `FileSystemFile.swift:97-117` (relu : `data.write` sans dossier parent) |
| D22 **(v2)** | un PDF valide | `typeof r?.uri === 'string' && r.numberOfPages > 0`, PUIS `pdf-lib` le relit et **refuse 0 page** ; l'enregistrement se fait TOUJOURS avec `addDefaultPage: false` (T5) | `PDFDocument.js:1623` (relu : `addDefaultPage = true` par défaut) |
| D23 **(v2)** | le web | rien n'appelle `expo-print` ni la `WebView` ; le HTML dans un `iframe` `sandbox=""`, posé dans une boîte de 210 mm de large avec 15 mm de marge, **une bande « APERÇU — ce document n’est pas remis » posée PAR-DESSUS le cadre**, et une phrase fixe : « Au navigateur : ni pages, ni marque sur chaque page, ni numéros de page. » ; aucune étape « marque » ni résumé « N pages » au web (E-M5) | §5.5 |
| D24 **(v2, nouveau)** | ce qui viendra en 2c-2 | **sa place est marquée dans la page**, préfixe `PREFIXE_A_VENIR = '[prochaine version d’Opus : '`, distinct de « [à compléter : » (ce n'est pas à l'artisan de le remplir) : la phrase de la retenue ; quand l'acompte se paie ; l'attestation de TVA à taux réduit ; ce que la réparation urgente change (sauf client professionnel) ; et, en fin de document, la rétractation, son formulaire et les signatures (selon la réponse « à quel titre », C-m8) (C-M8) | §4.3 |
| D25 **(v2, nouveau)** | la phrase des frais | « Tarif de déplacement : 35,00 € TTC — au-delà de 20 km. Facturé seulement s’il figure dans le détail des travaux. » (réel ; sans « TTC » ailleurs) ; « Déplacement offert » inchangé ; au juriste (§11 bis) (C-M5) | arrêté du 03/12/1987 art. 1 ; arrêté du 24/01/2017 art. 4-I |
| D26 **(v2, nouveau)** | le prix d'une option | au réel : « 450,00 € HT, soit 495,00 € TTC », le TTC calculé par `tvaDe()` (`devis.js:578`, le miroir de `devis_tva_de`), jamais par une addition dans le gabarit (C-M6) | arrêté 1987 art. 1 |
| D27 **(v2, nouveau)** | l'acompte, le reste, les options | `rangeesImprimees()` (dans `devis.js`, l'écran garde les siennes) : « Acompte 30 % du total, sans les options », « Reste à payer, sans les options » (puis « , avant la retenue de garantie » s'il y en a une), PUIS « Total TTC si toutes les options sont commandées », et « La réduction ne porte pas sur les options. » quand il y a les deux (C-M7) | `devis.js:3153-3163` (relu) |
| D28 **(v2, nouveau)** | les jours | `jourAParis(instant)` (`formats.js`, sans `Intl` : la règle de l'heure d'été de l'Union, écrite) ; l'instantané range des JOURS « AAAA-MM-JJ » résolus à Paris (`verifie_le`, `maj_insee`, `jour`) ; `jour` est OBLIGATOIRE sur tout le chemin (aucun défaut `new Date()`) ; les tris par points de code, puis `id` (K7) | §3.9 |
| D29 **(v2, nouveau)** | `pdf-lib` absent du PC | le `require` est la première instruction d'un bloc `try` ; Metro en fait une dépendance facultative ; absente, elle lève « Cannot find module » au geste, que l'aperçu dit (T1) | §4.7 |
| D30 **(v2, nouveau)** | l'échelle d'iOS | **1 px CSS = 0,8 pt** à l'impression sous iOS publié (`minimumShrinkFactor() = 1.25`, relu dans six branches `safari-7619` à `7624` ; `PrintContext::begin` multiplie la largeur par 1,25, relu `PCcpp-safari-7624-branch.cpp:228-232`), contre 0,75 pt dans Chromium : **un 9 pt du CSS sort en 9,6 pt**. Les tailles du §4.4 sont écrites en sachant cela ; le PDF indicatif de Chromium se fait avec `scale: 1.0667` (T3) | §4.4 |

### 2.3 À dire au propriétaire, pas à lui demander

- **Après le `git pull` : Ctrl+C d'abord, puis `npm ci`, puis
  `npx expo start -c`** (§1.4, étape 8). Jamais `npm audit fix --force`.
- **L'aperçu de 2c-1 n'est pas encore le document complet** : ce qui viendra
  avec 2c-2 est marqué dans la page « [prochaine version d’Opus : …] », à sa
  place. La pagination changera.
- **Un PDF fait au navigateur prouve la chaîne, pas le document** : seul
  l'iPhone montre la vraie mise en page — et le texte y sort un peu PLUS GRAND
  que dans un PDF de navigateur (×1,0667, D30).
- **Sur l'iPhone, une page A4 s'affiche à environ deux tiers de sa taille** :
  le texte (9,6 pt sur le papier) se lit à environ 6 pt à l'écran. **Écartez
  deux doigts pour lire** : c'est normal pour une page A4 sur un téléphone, ce
  n'est pas la police qu'il faut grossir (E-M3, T18).
- **Le haut et le bas de chaque page sont dans une autre police** (Helvetica,
  celle du tampon), exprès : ils sont posés APRÈS la mise en page.
- **En faisant défiler, l'iPhone peut afficher son propre compteur de pages** :
  c'est l'afficheur de l'iPhone, pas Opus (T8).
- **Les temps de fabrication d'Opus Dev ne sont pas ceux de l'application
  publiée** (mode développement), et **le premier aperçu est plus lent** :
  `pdf-lib` se charge à ce moment-là (mesuré sous `node` : 126 ms et 6,8 Mo de
  mémoire, T18).
- **Les frais de déplacement s'imprimeront « Tarif de déplacement : 35,00 € TTC —
  au-delà de 20 km. Facturé seulement s’il figure dans le détail des travaux. »**
  (D25) : le total du devis ne les contient pas, la phrase le dit. Dites-le si
  vous préférez autre chose.
- **Une assurance dont la date de validité est passée reste sur la page, avec
  « [à compléter : la nouvelle attestation …] »** (D8). Sa décennale finit vers
  le 01/01/2027 (relevé du 25/11) : un aperçu fait en janvier le montrera.
- **Les exemples de 1, 5 et 60 lignes sont inventés** et n'existent que dans
  Opus Dev. Pour ses vrais brouillons : **répondre par oui ou non, ne pas
  envoyer de capture** (ils portent l'identité de sa société et celle d'un vrai
  client, qui n'a rien accepté — C-M13).

---

## 3. La liste des champs de l'instantané

**Pourquoi maintenant.** La liste se fixe AVANT le gabarit ; 2c-2 la complète ;
2c-3 la fige. Sa FORME SQL n'est pas fixée ici (elle se décide avec la
migration de 2c-3a).

**Où elle vit (K10).** Pas dans ce cahier : dans **`supabase/champs-instantane.json`**,
un tableau de `{ chemin, type, source, imprime, en2c3 }` (`en2c3` ∈ `en_place`,
`copie`, `pose`, `aucun`). Les tableaux ci-dessous en sont le CONTENU INITIAL ;
après la construction, c'est le fichier qui fait foi. `verifier-apercu` le lit
maintenant ; l'essai SQL de 2c-3a le relira.

**Les règles de la liste** :

1. **Les noms sont ceux des colonnes de la base**, en `snake_case`, rangés par
   table d'origine — la forme qu'`enteteImprime` attend déjà
   (`emetteur.js:1667`).
2. **Une liste FERMÉE** : les clés produites = le fichier, dans les deux sens.
3. **Rien de ce qui ne doit jamais s'imprimer n'y entre** (§3.9).
4. **Ce que 2c-3 fige n'est pas toujours une COPIE** : la ligne `devis` et ses
   lignes seront figées EN PLACE ; ce qui vit ailleurs (l'émetteur, son
   identité, ses assurances, ses tarifs, sa preuve de TVA, le client, la
   réponse valable « à quel titre ») sera COPIÉ.
5. **La parité avec la base se PROUVE (K10).** L'instantané se remplit depuis
   les formes que l'application lit déjà (`rowToDevis`, `ligneDepuisBase`,
   `clientDepuisBase`, et les lignes brutes d'`emetteur`, d'`entreprise_registre`,
   des assurances, des tarifs, de la preuve). Ces conversions transforment
   (`type ?? 'poste'`, `offert === true`, `nombreOuNul`). Pour que la fonction
   SQL de 2c-3a, qui lira les colonnes BRUTES, puisse rendre la même chose,
   `verifier-apercu` prouve sur chaque cas : **des lignes brutes valides →
   les conversions réelles → l'instantané = les mêmes lignes brutes projetées
   sur les colonnes du fichier**. D'où le déménagement de `rowToLigne` et
   `rowToClient` dans des fichiers purs (`api.js` importe `supabase` : `node`
   ne peut pas l'ouvrir). Sur une ligne VALIDE de la base, ces transformations
   sont des identités (`type` est non nul, `offert` a un défaut) : la preuve le
   montre au lieu de le supposer.
6. **Le mode est une liste fermée qui FERME par défaut (K-m7)** :
   `instantaneDuDevis` refuse un mode hors de `apercu` et `exemple` ; la marque
   « APERÇU » n'est jamais retirée en 2c-1 (aucun mode ne la retire : `remis`
   n'existe pas encore).

Légende de la dernière colonne : **en place** = figé avec la ligne `devis` ou
`devis_lignes` ; **copie** ; **posé** = par la base à la remise ; **—** =
paramètre d'aperçu.

### 3.1 `version`

| champ | type | source | imprimé | 2c-3 |
|---|---|---|---|---|
| `version` | entier, `1` | constante d'`instantane-devis.js` | non | copie |

### 3.2 `devis` — depuis `api.unDevis(id).devis` (`rowToDevis`, `devis.js:1917-2001`)

| champ | type | imprimé en 2c-1 | 2c-3 |
|---|---|---|---|
| `id` | uuid | non | en place |
| `objet` | texte ou vide | « Objet : … » ; rien si vide (un AVIS de la liste, pas un motif) | en place |
| `lieu_adresse`, `lieu_code_postal`, `lieu_ville` | textes ou vides | « Lieu d’exécution : … » ; vide → « [à compléter : le lieu des travaux] » (`devis_lieu`) | en place |
| `delai_execution` | texte ou vide | « Délai d’exécution : … » ; vide → marqueur (`devis_delai`) | en place |
| `validite_jours` | entier 1 à 365, ou vide | « Validité de l’offre : 30 jours à compter de la date du devis » (« 1 jour » par `nombreDe`) ; vide → marqueur (`devis_validite`) | en place ; 2c-3 y ajoute la date de fin |
| `cout_devis_centimes` | entier (TTC) ou vide | « Devis gratuit » ; « Devis payant : 30,00 € TTC » (réel) ou « … 30,00 € » ; vide → marqueur (`devis_cout`) | en place |
| `retenue_garantie_centiemes` | entier ou vide | « Retenue de garantie : 5 % » suivi de « [prochaine version d’Opus : ce que la loi dit de la retenue de garantie] » (D24) | en place |
| `remise_centiemes`, `remise_centimes` | la DEMANDE | seulement le « 5 % » du libellé | en place |
| `remise_ht_centimes` | EFFECTIF | « Réduction 5 % » et son montant | en place |
| `acompte_centiemes`, `acompte_centimes` | la DEMANDE | le « 30 % » du libellé | en place |
| `acompte_nature` | `acompte`, `arrhes` ou vide | « Acompte », « Arrhes » ; **vide → « [à compléter : acompte ou arrhes] » à la place du libellé** (`devis_acompte_nature`, C-m2) ; l'écran garde « Acompte ou arrhes » | en place |
| `acompte_ttc_centimes` | EFFECTIF | le montant ; « Reste à payer, sans les options » (D27) | en place |
| `total_ht_centimes`, `total_tva_centimes`, `total_ttc_centimes`, `total_ttc_options_centimes` | BASE | les totaux | en place |
| `ventilation` | `[{ taux_tva_centiemes, base_centimes, remise_centimes, tva_centimes, nb_lignes }]`, `nb_lignes > 0`, du plus fort au plus faible | le tableau de TVA (réel) | en place |
| `pour_qui_valable` | `consommateur`, `non_professionnel`, `professionnel_hors_activite`, `professionnel` ou vide | **non** (J9) : elle choisit les mentions (D7) et les marqueurs de 2c-2 (D24) | **copie** |
| `client_id` | uuid ou vide | non | en place |

**Gardés pour 2c-2** (pas dans l'instantané v1) : `chantier_neuf_conso`,
`chantier_neuf_conso_le`, `chantier_neuf_tva`, `engage_decennale`,
`acompte_a_la_signature`, les huit `dechets_*`, les quatre `energie_*`.

### 3.3 `lignes` — depuis `api.unDevis(id).lignes` (`ligneDepuisBase`), rangées par `ordre` puis `id`

| champ | type | imprimé en 2c-1 | 2c-3 |
|---|---|---|---|
| `id`, `ordre` | uuid, entier | non | en place |
| `type` | `zone`, `piece`, `poste`, `option`, `reserve` | la forme du bloc | en place |
| `designation` | texte | EN ENTIER, échappé ; vide → « [à compléter : la désignation] » | en place |
| `quantite_milliemes` | entier ou vide | « 12,5 » | en place |
| `unite` | une des sept clés ou vide | `UNITES_IMPRIMEES` | en place |
| `prix_unitaire_centimes` | entier ou vide | « × 45,00 € HT » (réel) / « × 45,00 € » | en place |
| `taux_tva_centiemes` | 0, 550, 1000, 2000 ou vide | « TVA 10 % » au réel ; **0 au réel → « sans TVA » suivi de « [à compléter : le taux de TVA de cette ligne] »** (`devis_taux_sans_tva`, D13) ; rien hors du réel | en place |
| `total_centimes` | BASE | « 562,50 € HT » au réel (D4), « 562,50 € » sinon ; « Offert » à sa place | en place |
| `offert`, `fourniture_non_comprise`, `urgence` | booléens | « Offert » ; « · fourniture non comprise » ; « · réparation urgente » | en place |

**Pas dans l'instantané** : `main_oeuvre`, `surface_sol_milliemes`,
`surface_murs_milliemes`, `generation`, `modifie_le`, `devis_id`.

**Les sous-totaux** d'une zone et d'une pièce : la somme des `total_centimes`
RELUS de ses postes (sans les options), par une fonction pure
`sommeDesLignesLues(lignes)` (C-m7) — pas `sousTotaux()`, qui additionne
`totalLigne()`, le miroir (`devis.js:1289-1304`, relu). Le cas « la base
diffère d'un centime » du contrôle vérifie que la somme imprimée est celle des
totaux imprimés.

### 3.4 `entreprise` — depuis `api.monEntreprise()`

| champ | imprimé en 2c-1 | 2c-3 |
|---|---|---|
| `siren`, `siret` | « SIRET 123 456 789 00012 », le SIREN dans la ligne RCS / RNE | copie |
| `denomination`, `nom_commercial` | le nom ; « Nom commercial : … » | copie |
| `est_ei`, `forme_juridique` | la forme, le capital | copie |
| `tva` | le n° de TVA de l'annuaire | copie |
| `est_siege`, `adresse`, `code_postal`, `commune` | l'adresse de l'établissement | copie |
| `maj_insee`, `verifie_le` | **des JOURS « AAAA-MM-JJ », résolus à Paris** par l'instantané (D28) ; la ligne de source | copie |
| `source` | `registre`, `essai` ; **`exemple` pour les exemples** (C-M10) | copie |

**Pas dans l'instantané** : `id`, `sigle`, `date_creation`, `ape`, `naf25`,
`code_insee`, `statut_diffusion`, le nom civil brut.

### 3.5 `emetteur` — depuis `api.monEmetteur().emetteur` (les colonnes de `COLONNES_ECRITES.emetteur`, `emetteur.js:85-96`)

| champ | imprimé (par `enteteImprimeDetaille`) | 2c-3 |
|---|---|---|
| `denomination_ei`, `registre`, `greffe_ville`, `capital_centimes`, `capital_variable`, `en_liquidation`, `locataire_gerant` | le nom d'un EI, la ligne RCS / RNE, le capital | copie |
| `etablissement_*`, `siege_*` | les adresses quand le répertoire ne les donne pas | copie |
| `telephone`, `email` | « Tél. … », « E-mail : … » | copie |
| `regime_tva` | la mention 293 B, ou le marqueur ; tout le vocabulaire de la page (§4.5) | copie |
| `mediateur_nom`, `mediateur_adresse`, `mediateur_site` | « Médiateur de la consommation : … » | copie |
| `garantie_legale_texte`, `garantie_commerciale_texte`, `sav_texte`, `modalites_paiement_texte`, `modalites_execution_texte`, `reclamations_texte` | les mentions, TELLES QUE l'entreprise les a écrites | copie |

### 3.6 `assurances` — depuis `api.monEmetteur().assurances`

| champ | imprimé en 2c-1 | 2c-3 |
|---|---|---|
| `nature`, `libelle`, `assureur_nom`, `assureur_coordonnees`, `couverture`, `numero_contrat` | « Assurance décennale — <assureur>, <coordonnées>. Couverture : … . Contrat n° … » | copie |
| `valide_jusquau` | non imprimée ; passée (au jour de PARIS de `jour`) → le marqueur de D8 sous la ligne | copie |
| `created_at` | non : l'ordre d'impression, **trié par points de code puis `id`** (pas `localeCompare`, `emetteur.js:1761` : mesuré par la critique, les deux tris divergent sur `'…00+00:00'` / `'…00.5+00:00'`) | copie |
| `attestation_chemin` | non lu en 2c-1 | 2c-3 copie le FICHIER |

### 3.7 `tarifs` et `preuve_tva` — depuis `api.monEmetteur()`

| champ | imprimé en 2c-1 | 2c-3 |
|---|---|---|
| `tarifs.frais_deplacement_centimes` | 0 → « Déplacement offert » ; un montant → la phrase de D25 | copie |
| `tarifs.frais_deplacement_texte` | « — au-delà de 20 km » | copie |
| `preuve_tva.numero`, `.siren`, `.source` | le numéro seulement, par `numeroTvaImprime` (l'annuaire gagne) | copie |
| `preuve_tva.reconnu_le`, `.declare_le` | non | copie |
| `preuve_tva.declaration_texte` | non ; **pas lu par l'application** (`monEmetteur` ne le sélectionne pas, `api.js:2221`) | 2c-3 le lit côté base |

**Pas dans l'instantané** : `taux_horaire_centimes`, `majoration_pct`,
`decompte_temps_texte`, `prix_devis_centimes`, `affiche`.

### 3.8 `client` — depuis `api.ficheDuCarnet(client_id)` (`clientDepuisBase`)

| champ | imprimé en 2c-1 | 2c-3 |
|---|---|---|
| `nom` | le nom ; pas de client → « [à compléter : le client de ce devis] » (`devis_client`) | copie |
| `type` | **non** (J9) ; il dit seulement si le SIRET s'imprime | copie |
| `siret` | « SIRET … » pour une entreprise | copie |
| `adresse`, `code_postal`, `ville` | l'adresse, quand la fiche en a une | copie |

**Jamais dans l'instantané** : `telephone`, `email`, **`notes`**, `archive`,
`pro_id`, les dates. Une fiche passée avec ces champs ressort SANS eux.

### 3.9 Le contexte du rendu

| champ | type | source | 2c-3 |
|---|---|---|---|
| `jour` | « AAAA-MM-JJ » | **`jourAParis(maintenant)`**, `maintenant` donné par l'appelant ; jamais un défaut | — remplacé par `remis_le` (posé au jour de Paris) |
| `annee` | entier | l'année de `jour` | — |
| `statut` | `essai`, … | `STATUT` (`legal.js:670`), passé par l'appelant | copie |
| `mode` | `apercu` ou `exemple` (liste fermée, K-m7) | l'appelant | — |
| `versions` | `{ composition, gabarit }` entiers | constantes | copie |

**Ce qui ne sera JAMAIS dans l'instantané, ni imprimé** : la `source` du devis,
`quote_request_id`, `sos_request_id`, le texte d'une demande ou d'une urgence,
`created_at` et `modifie_le` du devis, `generation`, le badge, un prix de
référence, les avis de « Pour le remettre », les aides en « vous ».

### 3.10 Ce que la fonction rend

`instantaneDuDevis(entrees)` — `entrees` = `{ devisLu, entreprise, emetteur,
assurances, tarifs, preuveTva, client, maintenant, statut, mode }`, TOUTES
obligatoires (une absence se passe en `null` explicite) — rend :

- `{ ok: true, instantane }` ;
- `{ ok: false, raison: 'regime_contradictoire', phrase }` dans les DEUX cas de
  D13 seulement (franchise avec lignes taxées ; non déclaré avec lignes
  chiffrées), avec la phrase EXACTE de `coherenceRegime` ;
- `{ ok: false, raison: 'devis_absent' }` quand `devisLu` est vide ;
- elle LÈVE sur un `mode` hors liste ou un `maintenant` absent (une faute de
  programmation, pas un état de l'écran).

Elle ne lit RIEN d'autre que ses entrées ; `node` la fait tourner dans trois
fuseaux et sous deux horloges fausses, et exige la MÊME sortie (§8.1, A.6).

---

## 4. La page

### 4.1 Le gabarit (`src/lib/devis-html.js`, qui n'importe rien)

`devisHtml(document, polices)` rend une chaîne HTML complète. Il reçoit le
document composé (§4.2) et les polices (passées par l'appelant). Il ne calcule
rien ; il **échappe** chaque chaîne (`&`, `<`, `>`, `"`, `'`) et range les
blocs. `VERSION_GABARIT = 1`. **Aucun `import`, aucun `require`.**

**Les numéros de version sont tenus par des EMPREINTES (K8).** La page est
composée aussi par `enteteImprimeDetaille`, `rangeesImprimees`,
`centimesLisibles`, hors des deux fichiers versionnés : une version qui ne
bouge pas ne prouve rien. `verifier-apercu --figer` écrit dans
`scripts/donnees/apercu-empreintes.json` l'empreinte SHA-256 du document
composé et du HTML de chaque cas (E1, E5, E60 et les variantes, `maintenant`
fixé), avec `VERSION_COMPOSITION`, `VERSION_GABARIT` et les empreintes des
polices ; `verifier-apercu` refuse une empreinte qui change **sous la même
version** (le procédé d'`essais-sql` et de `generer-cas-remise`).

### 4.2 Le document composé (`src/lib/document-devis.js`)

`documentDuDevis(instantane)` rend un objet de CHAÎNES (et `version`, un
entier ; `numero.enAttente`, un booléen ; des `null`) :

```js
{
  version: 1,
  marques: { apercu: 'APERÇU — ce document n’est pas remis',
             essai: 'Document d’essai — sans valeur' | null,
             exemple: 'Exemple — données inventées' | null },
  numero: { prefixe: 'DEV-2026-', enAttente: true },          // 2c-3 : { …, rang: '0001' }
  titre: 'Devis',
  enTete: { date: 'Date : le jour où ce devis sera remis',
            validite: 'Validité de l’offre : 30 jours à compter de la date du devis' | marqueur,
            cout: 'Devis gratuit' | 'Devis payant : 30,00 € TTC' | marqueur },
  emetteur: { identite: [chaînes], source: chaîne | null },
  client: [chaînes],                                            // ou [marqueur]
  chantier: [ 'Objet : …', 'Lieu d’exécution : …', 'Délai d’exécution : …' ],
  decompte: [ { genre: 'zone'|'piece', titre, sousTotal: 'Sous-total : 1 234,00 € HT' | null },
              { genre: 'ligne', designation, detail: '12,5 m² × 45,00 € HT · TVA 10 %', total: '562,50 € HT' | 'Offert',
                marqueurs: [chaînes] },
              { genre: 'reserve', texte: 'Réserve : …' } ],
  decompteVide: marqueur | null,
  options: { titre: 'Options, non comprises dans le total',
             lignes: [ { …, total: '450,00 € HT, soit 495,00 € TTC' } ] } | null,
  totaux: { tableau: { colonnes: ['Taux', 'Base HT après réduction', 'TVA'], lignes: [['20 %', '1 000,00 €', '200,00 €']] } | null,
            rangees: [ { libelle, montant, fort } ],             // rangeesImprimees, sans les rangées « tva:* »
            notes: [ 'La réduction ne porte pas sur les options.' ] },
  conditions: [chaînes],          // paiement, exécution, déplacement (D25), retenue, et leurs marqueurs « à venir »
  informations: [chaînes],        // assurances (et leur marqueur, D8), médiateur, garanties, SAV, réclamations
  aVenir: chaîne,                 // le dernier bloc : « [prochaine version d’Opus : la rétractation et son formulaire, les signatures] »
  avisEcran: [chaînes],           // ce que l'ÉCRAN dit, jamais la page
  marqueursVus: [cles],           // les clés des marqueurs « [à compléter : …] » posés dans la page
  numeroAffiche: 'DEV-2026-····', // pour le pied posé par le tampon
}
```

**Elle n'écrit aucune phrase qu'une fonction existante écrit déjà** :
`enteteImprimeDetaille` (identité, mentions, source), `rangeesImprimees` et
`libellesDesTotaux`, `libelleAcompte`, `tauxLisible`, `milliemesLisibles`,
`centimesLisibles` (le seul formateur de montants de la chaîne),
`sommeDesLignesLues`, `trierLignes`, `tvaDe`, `DETAIL_URGENCE`, `nombreDe`. Ce
qu'elle écrit de neuf est une **liste fermée de libellés** (Annexe A.1), que le
contrôle relit en toutes lettres (§4.8).

**Les marqueurs « [à compléter : …] »** : le préfixe `PREFIXE_MANQUE`
(`emetteur.js:1560`) ; chacun porte la CLÉ du motif qu'il montre ; les clés
posées sont dans `marqueursVus`. **Les marqueurs « [prochaine version d’Opus :
…] »** (D24) : le préfixe `PREFIXE_A_VENIR`, sans clé de motif — ils ne disent
pas un manque de l'artisan, ils disent une place.

**En mode `exemple`** : la ligne de source devient « Identité inventée pour
l’exemple » (aucune mention du répertoire Sirene ni de la DGFiP, C-M10 : sans
cela, `ligneSource` écrit « Identité : répertoire Sirene (INSEE), fiche mise à
jour le 02/09/2026 … ; n° de TVA : liste de la DGFiP… », `emetteur.js:1640-1656`
et `siret-demo.js:57-77`, relus).

### 4.2 bis Ce que la page montre de la liste « Pour le remettre » (C-G1)

Le v1 disait « ils sont à leur place dans la page, entre crochets » de TOUS les
points qui restent. C'était faux pour la plupart : seule une partie des motifs a
une place sur la page de 2c-1. **`PLACES_DES_MOTIFS`**, écrite UNE fois
(`devis.js`), dit pour chaque clé de `MOTIFS_DEVIS` et de `MOTIFS` (`emetteur.js`)
où elle se voit :

| place | clés (relevées le 26/11 sur les deux listes) |
|---|---|
| **dans la page** (un marqueur « [à compléter : …] » à sa place) | `devis_client`, `devis_lignes`, `devis_taux_sans_tva` (D13), `devis_lieu`, `devis_delai`, `devis_validite`, `devis_acompte_nature` (C-m2), `devis_cout` ; `entreprise`, `identite`, `adresse_etablissement`, `conso_adresse_etablissement`, `nom_ei`, `adresse_siege`, `conso_adresse_siege`, `registre`, `capital`, `conso_telephone`, `conso_email`, `regime_tva`, `conso_tva_intra`, `conso_mediateur`, `conso_garantie_legale`, `conso_modalites_paiement`, `conso_modalites_execution`, `conso_reclamations`, `frais_deplacement` |
| **pas encore dans la page** (la liste « Pour le remettre » les dit) | `devis_pour_qui` (J9 : jamais imprimé), `devis_taux_reduit_neuf`, `devis_acompte_ramene`, `devis_reduction_ramenee` (le montant imprimé est l'effectif), `devis_acompte_signature`, `devis_decennale`, `devis_attestation_date`, `devis_attestation`, `devis_dechets`, `devis_dechets_rubriques`, `devis_energie`, `devis_energie_mentions`, `devis_energie_mentions_prudence` ; `entreprise_ancienne` (la règle d'Opus de relire le SIRET), `conso_profession_reglementee` |
| **pas d'aperçu** (D13) | `devis_taux_franchise` |

Ce qu'elle permet :

- **l'écran compte à part** (A.2) : « 3 points se voient dans la page, entre
  crochets ; 4 autres n’y ont pas encore de place : la liste « Pour le
  remettre » les dit. » — depuis la liste lue (si elle se lit ; sinon on se
  tait) ;
- **la propriété, dans les deux sens** : un marqueur posé (`marqueursVus`) ⇒ son
  motif est allumé ; un motif allumé de place « dans la page » ⇒ son marqueur
  est posé. Jouée par `verifier-apercu` sur les **237 entrées de
  `supabase/cas-remise.json`**, contre leur `attendu` — la liste rendue par la
  VRAIE fonction SQL, pas par le miroir (K11). Pour les clés de l'entreprise,
  sur les cas de `verifier-emetteur` (C-m4, §8.1) ;
- **la table se compare aux deux listes de motifs, dans les deux sens** : une
  clé nouvelle de 2c-2 sans place rougit.

### 4.3 L'ordre des blocs

| # | bloc | ce qu'il contient |
|---|---|---|
| 0 | **le tampon de chaque page** (posé par `pdf-lib`, §4.7) | en tête : « APERÇU — ce document n’est pas remis · Document d’essai — sans valeur » (et, en mode exemple, « Exemple — données inventées », sur une seconde ligne si la largeur le demande) ; en diagonale : « APERÇU » ; en pied : « Devis DEV-2026-···· — Page n sur N » |
| 1 | la bande de chantier | un `<svg>` en ligne, `display: block`, 1,6 mm de haut (T14) |
| 2 | l'en-tête | à gauche, l'identité de l'émetteur ; à droite, « DEVIS » (Oswald), « N° DEV-2026-···· », « Date : le jour où ce devis sera remis », la validité, le coût du devis |
| 3 | les marques dans le flux | « APERÇU — ce document n’est pas remis », « Document d’essai — sans valeur » (et « Exemple — données inventées »), encadrées d'un filet |
| 4 | le client | « Client », le nom, l'adresse, « code postal ville », le SIRET d'une entreprise |
| 5 | le chantier | objet, lieu d'exécution, délai d'exécution |
| 6 | « Détail des travaux » | zones et pièces (leur nom tapé en **Inter 700**, jamais en Oswald, §4.9), leur sous-total ; les lignes ; les réserves ; puis, s'il y a une ligne urgente et que le client n'est pas « professionnel », « [prochaine version d’Opus : ce que la réparation urgente change pour votre client] » ; s'il y a une ligne à 10 % ou 5,5 %, « [prochaine version d’Opus : l’attestation de TVA à taux réduit que votre client signera] » |
| 7 | « Options, non comprises dans le total » | chaque option, son détail, « 450,00 € HT, soit 495,00 € TTC » au réel (D26) |
| 8 | les totaux | dans cet ordre (D27) : « Total HT avant réduction », « Réduction 5 % », « Total HT » ; le tableau de TVA (D12) et « TVA » ; **« Total TTC »** (gras et plus grand) ; l'acompte et le reste « sans les options » ; « Total TTC si toutes les options sont commandées » ; « La réduction ne porte pas sur les options. » |
| 9 | les conditions | modalités de paiement ; si acompte, « [prochaine version d’Opus : quand l’acompte se paie] » ; modalités d'exécution ; déplacement (D25) ; retenue de garantie et son marqueur « à venir » |
| 10 | les informations | assurances (et le marqueur de D8), médiateur, garanties, service après-vente, réclamations |
| 11 | la source de l'identité | en petit, gris |
| 12 | **la place de 2c-2** | « [prochaine version d’Opus : la rétractation et son formulaire, les signatures] » (consommateur, association, petite entreprise, réponse vide) ou « [prochaine version d’Opus : les signatures] » (client professionnel) ; le formulaire viendra sur la DERNIÈRE page |

« Gratuit / payant » est en tête, avec la validité ; c'est une question
facultative de l'essai (§9.3).

### 4.4 Le HTML et le CSS : deux listes POSITIVES (K14)

**Tout le style est dans UN `<style>`**, aucun attribut `style=`. Le contrôle
**lit le CSS par JETONS** (pas règle par règle avec une expression : un
échappement `p\osition`, un commentaire dans une déclaration, un `var()`, un
`!important`, des majuscules contournent une lecture naïve), et le HTML par
éléments et attributs, la casse ignorée.

**Éléments permis** : `html`, `head`, `meta`, `title`, `style`, `body`, `div`,
`span`, `p`, `table`, `thead`, `tbody`, `tr`, `th`, `td`, `svg`, `rect`,
`polygon`. Tout autre élément est refusé — en particulier `script`, `a`,
`img`, `link`, `iframe`, `object`, `embed`, `base`, `form`, `input`,
`foreignObject`, `image`, `style` DANS `svg`.

**Attributs permis** : `class`, `lang` (sur `html`), `charset` (sur `meta`),
`aria-hidden`, et pour le SVG `xmlns` (la valeur EXACTE
`http://www.w3.org/2000/svg`, par son nom : la seule adresse permise), `viewBox`,
`width`, `height`, `preserveAspectRatio`, `x`, `y`, `points`, `fill`. Aucun
attribut `on…`, aucun `href`, aucun `src`, aucun `http-equiv`.

**Propriétés CSS permises** : `font-family`, `font-size`, `font-weight`,
`font-style`, `font-variant-numeric`, `font-feature-settings`, `line-height`,
`color`, `text-align`, `text-transform`, `letter-spacing`, `white-space`,
`overflow-wrap`, `word-break`, **`hyphens: manual` seulement** (T15 :
`hyphens: auto` couperait une désignation par un tiret qu'elle n'a pas — le
texte imprimé ne serait plus celui tapé), `-webkit-text-size-adjust`,
`margin*`, `padding*`, `border*` (sauf `border-radius`), `width`, `min-width`,
`max-width`, `vertical-align`, `display` (`block`, `inline`, `inline-block`,
`table`, `table-row`, `table-cell`, `none`), `table-layout`,
`border-collapse`, `border-spacing`, `box-sizing`, `visibility`, `position`
(`relative`, `absolute`), `left`, `right`, `top`, `bottom`, `break-inside`,
`page-break-inside`, `break-before`, `page-break-before`, `break-after`,
`page-break-after`, `orphans`, `widows` ; dans `@page`, `size` seulement ; dans
`@font-face`, `font-family`, `font-weight`, `font-style`, `font-display`,
`src`.

**Formes refusées** : `\` (un échappement), `/*` (un commentaire), `var(`,
`@media`, `@supports`, `@import`, `!important`, une propriété en majuscules,
`url(` autre que **une seule** `url(data:font/woff2;base64,…)` par
`@font-face`, en PREMIÈRE et SEULE source (T2).

**Exigé** : `@page { size: 210mm 297mm }` (et rien d'autre dans `@page`) ;
`html, body { margin: 0; padding: 0 }` (T14 : sans lui, mesuré par la critique,
tout le contenu se décale de 8 px) ; `display: block` sur le `<svg>` de la
bande (T14 : en ligne, il s'assoit sur la ligne de base et ajoute une hauteur
de ligne) ; chaque `break-*` avec son `page-break-*` jumeau.

**Refusé, avec sa raison** :

| refusé | pourquoi |
|---|---|
| `position: fixed`, `background-attachment` | imprimé une seule fois sous WebKit (6790) |
| tout `background*` | `shouldPrintBackgrounds` est faux par défaut et `expo-print` ne le règle pas : les filets font le travail |
| `border-radius`, `box-shadow`, `opacity`, `transform`, `filter` | angle vif = la structure ; une ombre sur du papier coûte de l'encre |
| `display: flex`, `grid` | la fragmentation des boîtes flexibles est la moins sûre (déduit) |
| `counter(`, `@top-*`, `@bottom-*` | pas de boîtes de marge sous WebKit |
| `margin` dans `@page` | D6 |

**Les unités** : `pt`, `mm`, `%`, `em`, un nombre sans unité pour
`line-height`, `0`. Jamais `px`, `vh`, `vw`, `dvh`. **La raison du v1 était
fausse (T3)** : il disait qu'un `px` ne vaut pas la même chose sur iPhone et
dans Chromium. C'est vrai de TOUTES les unités : le CSS convertit `pt` et `mm`
en `px` avant la mise en page, et c'est le `px` qu'iOS imprime à 0,8 pt (D30).
La règle reste pour une raison plus modeste : le gabarit s'écrit dans les
unités du papier, qui se relisent. `vh` et `vw` restent interdits pour leur
vraie raison : la WKWebView d'`expo-print` fait la taille d'une page.

**Les tailles du papier** (E-M3) — CSS, puis ce qu'iOS imprime (×1,0667, D30),
puis ce qu'on lit sur un iPhone de 393 points de large sans zoomer (×0,66,
déduit : la page ajustée à la largeur) :

| quoi | police | CSS | sur le papier (iPhone) | à l'écran, sans zoom |
|---|---|---|---|---|
| « DEVIS » | Oswald 600 | 22 pt | 23,5 pt | ≈ 15,5 pt |
| titres de section (« Client », « Détail des travaux »…) | Oswald 600 | 11 pt | 11,7 pt | ≈ 7,7 pt |
| zone, pièce (noms tapés) | Inter 700 | 10 pt | 10,7 pt | ≈ 7 pt |
| texte courant, désignations, montants | Inter 400, chiffres tabulaires | 9 pt | 9,6 pt | ≈ 6,3 pt |
| détail d'une ligne, mentions | Inter 400 | 8,5 pt | 9,1 pt | ≈ 6 pt |
| « Total TTC » | Inter 700 | 11 pt | 11,7 pt | ≈ 7,7 pt |
| marques dans le flux | Inter 700 | 9 pt | 9,6 pt | ≈ 6,3 pt |
| source de l'identité | Inter 400, gris | 7 pt | 7,5 pt | ≈ 4,9 pt |
| tête du tampon (`pdf-lib`, en VRAIS points) | Helvetica-Bold | — | **9,5 pt** | ≈ 6,3 pt |
| pied du tampon | Helvetica | — | 8,5 pt | ≈ 5,6 pt |
| diagonale | Helvetica-Bold | — | 72 pt | ≈ 47 pt |

Le texte courant à 9,6 pt est celui d'un devis papier ordinaire ; c'est
l'écran du téléphone qui est petit (§2.3).

**La palette du papier** (`PALETTE_PAPIER`, recopiée dans le gabarit, comparée
à `src/theme.js` par le contrôle) : encre `#1A1B19`, gris `#6A665C`, filet
`#CFC9BB`, orange à lire `#B14212`, orange de la bande `#E85C1F` (dans le SVG
seulement). Une couleur ne porte jamais seule une information : « Réserve : »,
« Offert », « [à compléter : …] », « [prochaine version d’Opus : …] » sont des
MOTS.

**Les autres règles** : `<html lang="fr">`, `<meta charset="utf-8">`,
`<title>Aperçu du devis</title>` ; `overflow-wrap: anywhere` sur les
désignations (un mot de 60 lettres ne doit pas élargir la page, que WebKit
réduirait alors en entier, `PrintContext::computeAutomaticScaleFactor`) ;
`-webkit-text-size-adjust: 100%`.

### 4.5 Ce que le régime change sur la page

| régime (lu dans `emetteur.regime_tva`, au geste) | la page |
|---|---|
| **réel** | détail « × 45,00 € HT · TVA 10 % » ; total de ligne « 562,50 € HT » ; sous-totaux « … € HT » ; options « … € HT, soit … € TTC » ; « Total HT », le tableau par taux, « TVA », « Total TTC » ; coût du devis et déplacement « … € TTC » ; **une ligne à 0 : « sans TVA » et « [à compléter : le taux de TVA de cette ligne] »** (D13) |
| **franchise** | aucun « HT », « TTC », « TVA », « 0 % » ; « Total » ; la mention « TVA non applicable, article 293 B du CGI » (par `enteteImprimeDetaille`) |
| **non déclaré**, sans ligne chiffrée | « Total » sans taxe ; « [à compléter : votre régime de TVA] » ; titres et réserves seulement |
| **franchise avec des lignes taxées**, **non déclaré avec des lignes chiffrées** | **pas d'aperçu** : la phrase de `coherenceRegime` (D13) |
| **lecture ratée** | **pas d'aperçu** : « [lecture de « Mon entreprise »] … » et « Réessayer » — jamais « non déclaré » sur une lecture ratée |

### 4.6 Le numéro en attente, « DEV-2026-···· », à la même largeur

```html
<span class="numero">DEV-2026-<span class="rang"><span class="gabarit">0000</span><span class="points">····</span></span></span>
```

`.rang` est `position: relative; display: inline-block` ; `.gabarit` est
`visibility: hidden` (la largeur de quatre chiffres tabulaires, pas peinte) ;
`.points` (quatre U+00B7) est `position: absolute; left: 0; right: 0;
text-align: center`.

**Ce qui se vérifie, et où (K5, T9)** — la règle du v1, « jamais
`DEV-\d{4}-\d{4}` dans la sortie », contredisait ce gabarit (le texte du HTML,
balises retirées, vaut « DEV-2026-0000···· ») et, posée sur le HTML brut,
laissait passer `DEV-2026-<span>0001</span>` :

1. sur le **document** : `numero.enAttente` est vrai, aucun `rang` ;
2. sur la **structure HTML** : `.gabarit` contient exactement « 0000 »,
   `.points` exactement « ···· », et rien d'autre n'est dans `.rang` ;
3. sur le **PDF**, par POSITION (`pdftotext -bbox`), en page 1 nommément :
   « DEV-2026- » puis « ···· » sur la même ligne, à moins d'un caractère
   (mesuré par la critique : deux mots, 6,5 pt d'écart ; en `-raw` les points
   sortent en fin de page) ; « 0000 » absent du texte ; et le pied, séparément.

### 4.7 « Page n sur N » et la marque sur CHAQUE page — avec `@cantoo/pdf-lib`

**Pourquoi pas en HTML** : `position: fixed` n'est imprimé qu'UNE fois (6790) ;
aucune boîte de marge (85062, 276039) ; `expo-print` ne pose ni en-tête ni
pied. Une pré-pagination par un script dans la page mesurerait la mise en page
d'ÉCRAN.

**Ce que `pdf-lib` apporte, et ce qu'il coûte** (mis à jour, T-§3) :

| | relevé | nature |
|---|---|---|
| version | `@cantoo/pdf-lib` **2.11.1**, MIT, publiée le 15/09/2026 | mesuré (`npm view`, 26/11) |
| dépendances | `culori >=4`, `fflate ^0.8.2`, `node-html-better-parser >=1.5.9`, `tslib >=2`, `html-entities` ; verrou : culori 4.0.2, fflate 0.8.3, html-entities 2.6.0, node-html-better-parser 1.5.9, tslib 2.8.1 (déjà là, dédoublonné) | mesuré par la critique |
| ce que Metro empaquette | `@cantoo/pdf-lib/cjs` (178 fichiers), `tslib/tslib.js`, `culori/bundled/culori.cjs`, `fflate/lib/browser.cjs`, `node-html-better-parser/dist`, 4 fichiers `html-entities` ; **+201 modules** | mesuré par la critique (carte de sources) |
| le paquet | `.hbc` iOS 6 627 733 → 7 763 871 (**+1 136 138**) ; Android 6 635 738 → 7 770 809 (+1 135 071) ; paquet de développement +734 225 | mesuré par la critique ; remesuré à l'étape 1 (un dossier « après » de 6 561 864 octets reste inexpliqué) |
| `npm audit` | 0 alerte sur la chaîne ; `verifier-dependances` et `verifier-imports` code 0 | mesuré par la critique |
| Hermes | `hermesc` compile CE QUE Metro empaquette : l'export produit le bytecode, code 0 | mesuré par la critique |
| exécution sous Hermes | **non établie** (aucune machine virtuelle Hermes dans le conteneur) : la seule inconnue de `pdf-lib`, tranchée sur l'iPhone | — |
| `TextDecoder` | **appelé aussi par `save()`** (T10, relu) : `readCatalogPDFAConformance` (`PDFDocument.js:1617`) fait `new TextDecoder('utf-8')` si le catalogue a un flux `/Metadata`, dans un `try` qui rend `undefined` (`pdfa/catalogMetadata.js:12-22`) : inoffensif si `TextDecoder` manque ; `fflate` le teste par `typeof` au chargement (`browser.cjs:1687`) | lu |
| `save()` rend la main | par `setTimeout` toutes les 50 objets (`objectsPerTick`) : sans gravité pour 4 pages | lu |
| sous `node` 22 | `require` 126 ms et +6,8 Mo de tas ; tampon de 4 pages : lecture 7 ms, marques 22 ms, enregistrement 11 ms | mesuré par la critique |
| déterminisme | deux tampons du même PDF → octets IDENTIQUES | mesuré par la critique (`…/determinisme-tampon.mjs`) |
| un repère retourné (UIKit) | `pdf-lib` enveloppe l'ancien contenu dans `q … Q` (`PDFPageLeaf.js:141-151`) : la tête et le pied tombent juste | mesuré par la critique (`…/essais/tampon-repere-uikit.mjs`) |

**Décision : `pdf-lib` entre, à quatre conditions.**

1. **Il se charge au geste, et son ABSENCE ne casse rien (D29).** La forme
   exacte, dans `devis-pdf.js` :

   ```js
   function modulePdf() {
     if (cachePdf) return cachePdf;
     try {
       cachePdf = require('@cantoo/pdf-lib');
     } catch (e) {
       return { absent: true, erreur: e };
     }
     return cachePdf;
   }
   ```

   **Pourquoi cette forme, mesurée.** Metro collecte TOUS les `require('…')`
   écrits en toutes lettres, où qu'ils soient (`collectDependencies.js:85-148`,
   lu par la critique) : un `require` dans une simple fonction, paquet absent,
   fait refuser le paquet ENTIER (mesuré par la critique : code 1, « Unable to
   resolve module @cantoo/pdf-lib », écran rouge au démarrage d'Opus Dev, T1).
   Mais Expo règle `allowOptionalDependencies: true`
   (`ExpoMetroConfig.js:330`, relu), et Metro tient pour FACULTATIF un
   `require` dont l'instruction est DIRECTEMENT dans le bloc d'un `try`
   (`isOptionalDependency`, `collectDependencies.js:397-427`, relu : il remonte
   au plus trois instructions et exige `TryStatement` et la clé `block`). **Mesuré
   ce soir** (`…/v2-essai/`, `src/lib/essai-pdflib.js`, paquet absent) : l'export
   iOS rend **code 0**, un « Exported », zéro « Import stack » ; dans le paquet
   de développement, la dépendance est rangée `[null]`, et le chargeur de Metro
   lève alors « Cannot find module '@cantoo/pdf-lib' » à l'appel — que le
   `catch` reçoit. Opus Dev s'ouvre ; l'aperçu dit « [module] ».
   **Une forme fragile** : un `if` entre le `try` et le `require`, ou le
   `require` dans une fonction appelée depuis le `try`, et la dépendance
   redevient OBLIGATOIRE. Le contrôle F.2 exige la forme exacte (le `require`
   dans une instruction enfant directe du `block` d'un `TryStatement`), et
   `verifier-apercu` charge `pdf-lib` depuis `node_modules` : dans GitHub, un
   paquet manquant fait rougir le contrôle, pas l'export.
   Ce que cette condition protège aussi : une EXCEPTION à l'exécution du code
   d'initialisation de `pdf-lib` sous Hermes n'empêche jamais Opus de s'ouvrir.
2. **Il ne touche qu'une liste FERMÉE de textes** (`TEXTES_DU_TAMPON`, dans
   `tampon-apercu.js`) : les trois marques, « APERÇU », « Devis », le numéro en
   attente, « Page », « sur », des chiffres. Jamais une donnée. Sa police
   Helvetica n'écrit que WinAnsi, et un caractère hors WinAnsi devient « ? »
   SANS ERREUR (mesuré : U+202F, U+2009, U+2011, `→`, `≤`) : le contrôle compare
   `encodeText()` de chaque texte de la liste à son entrée (mesuré par la
   critique : aucun « ? » fabriqué pour les marques, « Devis DEV-2026-···· —
   Page 12 sur 12 », « Exemple — données inventées »). **Et chaque ligne tient
   dans la largeur du contenu** (`widthOfTextAtSize` ≤ 510 pt) : en mode
   exemple, la tête passe sur deux lignes.
3. **L'enregistrement ne fabrique jamais de page (T5).** Après lecture,
   `getPageCount() === 0` → refus « [mise en page] Le téléphone a rendu un
   document vide. » ; et TOUJOURS `save({ useObjectStreams: true,
   addDefaultPage: false })` — avec le défaut, un PDF de 0 page ressort avec
   UNE page blanche, que la boucle du tampon n'a pas marquée : un « aperçu »
   sans « APERÇU » (mesuré par la critique ; relu `PDFDocument.js:1623`). Le cas
   réel n'est pas `data` vide (`ExpoPrintToFile.swift:21-38` : jamais nul sur
   le chemin WebKit) mais un PDF valide de 0 page.
4. **Jamais `forIncrementalUpdate`** ; `updateMetadata: false`.

**Ce que fait `tamponner(PDFLib, octets, { textes, numeroAffiche, a4 })`**
(pur : le module `pdf-lib` et les positions de `format-a4.js` sont des
PARAMÈTRES) :

- relit le PDF, compte ses pages, refuse 0 page ;
- **lit TOUTES les polices du DOCUMENT, avant de tamponner (T2)** : chaque
  dictionnaire `/Type /Font` des objets indirects, et pas les ressources des
  pages — sous iOS, chaque page du PDF d'`expo-print` est le PDF de WebKit
  redessiné (`CGContextDrawPDFPage`, `_WKWebViewPrintFormatter.mm:217-245`, lu
  par la critique) : ses polices vivent alors dans un XObject de forme, que les
  ressources de la page ne nomment pas (mesuré par la critique sur une
  imitation : ressources de la page, aucune police ; tout le document, Oswald
  et Inter). Il rend `{ inter, oswald, autres, aucune, images }` : les noms
  lus, et le nombre de XObjets `/Image` (une page rendue en IMAGE, le chemin
  `_shouldDrawUsingBitmap`, `:76-88`, n'aurait aucune police) ;
- lit les métadonnées d'origine (`getCreator`, `getProducer`, `getTitle`) pour
  les Détails (K-m9) ;
- pour chaque page, de taille relue : la **tête** (9,5 pt, dans un filet de
  0,75 pt), la **diagonale** (72 pt, `#6A665C`, opacité 0,30, 35°), le **pied**
  (8,5 pt, `#6A665C`) — positions de `format-a4.js` (tête à 7 mm du haut, pied
  à 8 mm du bas, jamais dans la zone du contenu : marges de 20 mm) ;
- enregistre et rend `{ octets, pages, polices, metadonnees }`.

**Si `pdf-lib` ne tourne pas sous Hermes** sur l'iPhone : l'aperçu n'est PAS
montré (un PDF sans marque sur chaque page ne tient pas P2), la carte dit
« [marque sur chaque page] L’aperçu n’a pas pu être marqué sur chaque page : il
n’est pas montré. », l'erreur dans les Détails, et la question Q2 se pose
(§11). Aucun repli silencieux.

### 4.8 Les mots — chaque règle, son champ, ses exceptions FERMÉES (C-M9, K1, K4)

**Où chaque règle s'applique (K4).** Les MOTS se cherchent dans le TEXTE : les
chaînes du document composé, et les nœuds texte du HTML, `<style>` retiré.
Les UNITÉS se cherchent dans le CSS lu par jetons, `url(data:…)` retirés.
**Jamais dans le HTML brut** : le base64 des polices contient « ml », « HT »,
« 2px », « 1vh »… (mesuré ce soir sur les cinq WOFF2 du 25/11 : « ml » 1 à 7
fois chacune, « HT » entre deux non-lettres dans deux d'entre elles, « vh » ou
« vw » derrière un chiffre dans quatre), et ce résultat changerait à chaque
régénération des polices. **Contre-épreuve** : une page juste, avec les vraies
polices, doit PASSER chaque règle.

**Chaque règle a sa liste d'exceptions FERMÉE, avec sa raison** — sans quoi le
contrôle rougirait sur la sortie juste, et on l'affaiblirait « pour faire
passer » (C-M9) :

| règle (frontières de mot posées à la main, drapeau `u`, jamais `\b`) | exceptions, et pourquoi |
|---|---|
| **« artisan »** : `/(?<![\p{L}])artisan/iu` — frontière AVANT le mot, tout suffixe, toute casse (K1 : la forme du v1, `artisan(?![\p{L}])`, ne voyait ni « artisans », ni « artisanal », ni « Artisan », ni « coopérative artisanale », et voyait « partisan » — mesuré ce soir) | selon Q1 (recommandation A) : les trois formes juridiques de `FORMES_JURIDIQUES` qui le contiennent (5453, 5553, 5653 : la forme telle que l'INSEE la nomme), et tout texte qui vient d'un CHAMP d'entrée (nom, désignation, mentions tapées) — prouvé en composant avec des entrées qui le contiennent : elles doivent ressortir INTACTES. Sur des entrées NEUTRES, la composition ne doit le produire qu'à travers ces trois formes. **La composition tourne sur CHAQUE code de `FORMES_JURIDIQUES`** (une énumération, pas un échantillon) |
| « vérifié(e)(s) », « certifié », « agréé », « conforme », « aux normes » | aucune en 2c-1 (le marqueur du taux réduit dit « attestation », pas « certification ») |
| « garanti(e)(s) » | « Garantie légale : », « Garantie commerciale : » (R. 111-1, termes imposés), « Retenue de garantie : », « avant la retenue de garantie », « ce que la loi dit de la retenue de garantie », « vos garanties légales » (le marqueur d'`enteteImprime`) |
| « registre » (mot entier) | aucune (l'en-tête écrit « RCS » et « RNE ») |
| « remise » (mot entier) | aucune : la date dit « le jour où ce devis sera remis » (« remis », pas « remise » : le mot qu'un client lit comme un rabais ne paraît pas sur la page) |
| « Opus » (mot entier) | la ligne de source d'une preuve de TVA d'essai ; les marqueurs « [prochaine version d’Opus : …] » (D15) |
| « VIES » | la ligne de source d'une preuve de TVA d'essai (« non soumise à VIES ») |
| « à la signature » | un texte TAPÉ (les modalités de paiement : l'avis de l'écran le dit, §6.2) |
| « ml », « 0 % », « TVA 0 » | aucune |
| `undefined`, `null`, `NaN`, `[object Object]` | aucune |
| **une date** | seulement celles d'une liste fermée de champs : la ligne de source (`maj_insee`, `verifie_le`), le marqueur d'une assurance échue (`valide_jusquau`) ; aucune autre (S19 : `created_at` n'est pas dans l'instantané, A le refuse) |
| **les unités HT / TTC** (C-M1) | au réel : tout montant dit « HT » ou « TTC », sauf les rangées des totaux et le tableau de TVA, nommés par leur libellé (« Total HT », « TVA », « Total TTC », « Base HT ») ; en franchise et non déclaré : aucun « HT », « TTC », « TVA », sauf la mention « TVA non applicable, article 293 B du CGI » |
| **un taux une seule fois** (C-M2) | chaque taux de la ventilation apparaît dans le tableau, et nulle part ailleurs dans les totaux |

Le contrôle lit aussi les chaînes LITTÉRALES des fichiers de la chaîne,
commentaires retirés, avec les mêmes règles et les mêmes exceptions.

### 4.9 Les polices

`src/data/polices-devis.js` est ENGENDRÉ par `scripts/generer-polices-devis.mjs`
(qui appelle `pyftsubset`, que la CI n'a pas) : trois chaînes base64 de WOFF2,
avec leur empreinte SHA-256 et la liste des points de code qu'elles portent.
**La CI vérifie l'empreinte et la couverture, pas la régénération.**

| police | usage | sous-ensemble (WOFF2 / base64) |
|---|---|---|
| Inter 400 | le texte | avec le latin étendu : **16 232 / 21 644** octets ; 434 glyphes (mesuré) |
| Inter 700 | le gras, zones et pièces, « Total TTC » | ≈ 16,7 / 22,3 Ko (déduit, même écart ; mesuré en l'engendrant) |
| Oswald 600 | **seulement des libellés FIXES** : « DEVIS », « Client », « Détail des travaux », « Options, non comprises dans le total »… | 11 312 / 15 084 (216 points, sans U+202F ni latin étendu, mesuré par la critique) |

**Oswald ne reçoit JAMAIS un texte tapé (T16, K-m8).** Le v1 y mettait les
noms de zones et de pièces : « Łazienka » serait tombée, pour ce caractère, sur
une police du système, et la propriété des polices serait restée verte. Les noms
tapés sont en Inter 700, qui a le latin étendu. Le contrôle vérifie que CHAQUE
caractère de chaque chaîne posée en Oswald dans le document composé est dans sa
`cmap`.

**La couverture se lit par un vrai lecteur de WOFF2 (T11)** :
`zlib.brotliDecompressSync` appelé directement échoue (un WOFF2 a un en-tête et
un répertoire de tables, en UIntBase128, avant le flux Brotli) ; le lecteur de
la critique (`…/essais/cmap-woff2.mjs`, ≈ 40 lignes) rend les mêmes résultats
que `fontTools` ; il entre dans `verifier-apercu`.

**Les polices et l'ouverture d'Opus (T17)** : `polices-devis.js` (≈ 60 Ko de
chaînes) n'est JAMAIS importé en haut d'un fichier — Metro a `inlineRequires:
false` (`ExpoMetroConfig.js:346`, relu) : un `import` du haut s'exécute au
chargement du fichier, donc au démarrage. Il est `require`d dans la fabrication.

**La police au moment du rendu.** `expo-print` rend sur `didFinish` sans
attendre les polices (`ExpoWKPDFRenderer.swift:31-38`, relu). Le risque est plus
faible que le v1 ne le disait : WebKit lance tôt le chargement d'une police
`data:` de moins de 1 Mo placée en PREMIÈRE source (lu par la critique,
`CSSFontFaceSource.cpp:132-136`, `CSSFontFace.cpp:621-626`,
`CSSFontSelector.cpp:291-304`) — d'où l'exigence du §4.4. `font-display: swap`
(une police de secours visible plutôt qu'un texte invisible).

**Pas de second rendu (T2).** Le v1 refaisait un rendu « la police étant alors
en mémoire » : sans fondement, chaque appel crée une `WKWebViewConfiguration`
NEUVE (`ExpoWKPDFRenderer.swift:53-63`, relu). On LIT, on DIT :

| ce que le tampon a lu | au-dessus du document | dans les Détails |
|---|---|---|
| Inter et Oswald | rien | « Polices d’Opus : oui » |
| d'autres polices, sans Inter ni Oswald | « Les polices d’Opus n’ont pas servi : ce rendu utilise celles du téléphone, et la mise en page peut différer. » | les noms lus |
| aucune police | rien (une page vide, ou des pages en image) | « Aucune police lue ; N images » |

---

## 5. La fabrication et l'affichage — ce qui décide est pur, les enveloppes sont minces (K6)

Le v1 mettait dans les enveloppes (`devis-pdf.js`, `AfficheurPdf.js`) et dans
la carte tout ce qui décide : le verrou, l'effacement du brut, la purge, le
refus de 0 page, le délai, le bilan, l'effacement au démontage, l'adresse
permise. Le contrôle ne pouvait que les LIRE, et une lecture laisse passer un
nettoyage qui capture l'état du montage, un bilan ignoré, une porte grande
ouverte (`onShouldStartLoadWithRequest={() => true}`) ou un réglage écrasé par
un attribut écrit après l'étalement. **Tout ce qui décide vit donc dans quatre
fichiers que `node` fait tourner avec des faux**, et les enveloppes ne font
que fournir les vrais outils.

### 5.1 `src/lib/format-a4.js` (n'importe rien, K-m1)

```js
export const A4_PT = Object.freeze({ largeur: 595.28, hauteur: 841.89 });
export const MARGES_PT = Object.freeze({ top: 56.69, right: 42.52, bottom: 56.69, left: 42.52 }); // 20 et 15 mm
export const MARGES_MM = Object.freeze({ top: '20mm', right: '15mm', bottom: '20mm', left: '15mm' });
export const TAMPON = Object.freeze({ teteDepuisLeHautMm: 7, piedDepuisLeBasMm: 8, tailleTete: 9.5, taillePied: 8.5,
  tailleDiagonale: 72, angleDiagonale: 35, opaciteDiagonale: 0.3, gris: '#6A665C' });
export const LARGEUR_CONTENU_PT = A4_PT.largeur - MARGES_PT.left - MARGES_PT.right; // 510,24
```

Importé par `devis-pdf.js` (pour `printToFileAsync`), passé au tampon, lu par
`mesure-apercu` (pour `page.pdf`) : une valeur, une écriture. Le contrôle E
vérifie que le tampon écrit DANS la marge.

### 5.2 `src/lib/fabrication-apercu.js` (pur, outils injectés)

```js
export function creerFabrique(outils)
//   outils = { imprimer, lireOctets, creerDossier, ecrire, effacer, lister, existe,
//              pdfLib, maintenant, attendre, nouvelId, dossierApercu, dossierImpression }
//   → { fabriquer({ html, textes, numeroAffiche }), enCours(), effacer(uri), purger() }
```

`fabriquer()` rend `{ ok: true, uri, pages, pagesTelephone, polices,
metadonnees, octets, durees }` ou `{ ok: false, etape, phrase, detail }`. Ses
étapes, chacune NOMMÉE dans la phrase (la leçon d'`envoiTelephone`) :

| étape | ce qui se passe | délai | échec |
|---|---|---|---|
| `module` | `pdfLib` absent (`{ absent: true }`, D29) ou `imprimer` absent | — | « [module] Cette version d’Opus ne sait pas encore fabriquer un aperçu : mettez Opus à jour. » ; en `__DEV__`, les Détails portent l'erreur d'origine (« Cannot find module '@cantoo/pdf-lib' » : `npm ci` oublié sur le PC) |
| `purge` | `purger()` : `apercu-devis/*` et `Print/*.pdf` | — | rien (ne lève jamais) |
| `mise en page` | `imprimer({ html, width, height, margins })` — jamais `useMarkupFormatter`, jamais `format`, `base64` à faux | **30 s « doux »** : la séance dit « met trop longtemps » ; **90 s « dur »** : le rendu est tenu pour perdu, le verrou se relâche (T7, E-M8) | « [mise en page] Le téléphone met trop longtemps à fabriquer les pages. » (au délai) ; « [mise en page] Le téléphone n’a pas pu fabriquer les pages. » (une erreur) |
| `validité` | `typeof r?.uri === 'string' && r.numberOfPages > 0` | — | « [mise en page] Le téléphone a rendu un document vide. » |
| `lecture` | `lireOctets(r.uri)` ; puis le brut est EFFACÉ | — | « [lecture] Le document fabriqué n’a pas pu être relu. » |
| `marque` | `tamponner(pdfLib, octets, …)` ; 0 page lue → refus (T5) | — | « [marque sur chaque page] L’aperçu n’a pas pu être marqué sur chaque page : il n’est pas montré. » |
| `écriture` | **`creerDossier(dossierApercu)`** (T6), puis `ecrire(<dossier>/<nouvelId()>.pdf, octets)` | — | « [écriture] L’aperçu n’a pas pu être rangé sur le téléphone. » |

**Le délai d'une étape LOCALE ne passe jamais par `messageClair` (T7).**
`avecDelai` (`erreurs.js:1223-1235`, relu) lève une erreur nommée `AbortError`
au texte « La base ne répond pas », qu'`estUnProblemeDeReseau` (`:698-712`) prend
pour une coupure : un délai de MISE EN PAGE se serait dit « connexion ». La
fabrique a son propre minuteur (`attendre` injecté) et ses propres phrases ;
seules les LECTURES de la séance (§5.3) passent par `avecDelai`, avec leur nom
(`quoi = 'La lecture de ce devis'`…).

**Le verrou, et le rendu qui ne revient jamais (T7).** `expo-print` n'a aucune
issue si le processus WebKit meurt : seuls `didFinish` et `didFail` sont
écoutés (`ExpoWKPDFRenderer.swift:31-52`, relu ; ni
`webViewWebContentProcessDidTerminate`, ni `didFailProvisionalNavigation`) — la
promesse peut ne JAMAIS se régler. D'où :

- un seul rendu à la fois (`printToFileAsync` n'a pas le verrou d'`isPrinting`,
  `Print.ts:22, 56-65`) ;
- au délai DOUX (30 s), la fabrication rend son échec, mais le verrou reste
  tenu : le rendu tourne peut-être encore ;
- au délai DUR (90 s), le verrou se relâche : le rendu est perdu ;
- un résultat ARRIVÉ APRÈS un délai voit son fichier brut EFFACÉ à son
  arrivée ;
- `enCours()` rend une promesse qui se règle quand le rendu en cours finit ou
  est tenu pour perdu : la séance suivante l'ATTEND au lieu d'échouer (§5.3).

### 5.3 `src/lib/etapes-apercu.js` (pur) — la séance

```js
export function creerSeance({ attendreLaFile, lire, composer, fabrique, maintenant, annoncer, vibrer })
//   → { demarrer(), arreter(), abonner(rappel), lire() }   // la forme de useSyncExternalStore
```

`attendreLaFile` et `lire` sont fournis par l'appelant : la saisie y met
l'attente de sa file et les lectures ; l'écran des exemples y met « rien à
attendre » et `apercu-exemples.js` (E-M1). L'état que lit l'écran :

| état | ce que l'écran montre |
|---|---|
| `attente_precedent` | « Un aperçu précédent se termine encore… » ; puis la suite toute seule ; au bout de 30 s : « Un aperçu précédent se termine encore : réessayez dans quelques secondes. » et « Réessayer » (E-M4) |
| `enregistrement` | « Enregistrement de vos dernières modifications… » |
| `lecture` | « Lecture du devis… » |
| `mise_en_page` | « Mise en page… » ; passé 5 s : « Sur un long devis, cela peut prendre jusqu’à une minute. » (E-M8) |
| `marque` | « Marque « APERÇU » sur chaque page… » (iPhone seulement, jamais au web : E-M5) |
| `pret` | le document (§6.2) |
| `web` | au navigateur, après la composition : le HTML dans le cadre web (§5.5), sans étape « mise en page » ni « marque », sans résumé « N pages » (E-M5) |
| `refus` | une phrase et UN bouton, selon le cas (§6.3) |

**L'arrêt (E-M4).** `arreter()` (appelé au démontage du corps) pose un drapeau
lu AVANT CHAQUE ÉTAPE : la chaîne s'arrête là où elle en est ; un fichier
arrivé après l'arrêt est effacé à son arrivée ; un fichier déjà rangé est
effacé. Un seul mécanisme pour tous les chemins de sortie (la flèche, la barre
du bas, un changement d'écran, la saisie démontée). Une application tuée
laisse le fichier : la purge du geste suivant le ramasse.

**Les durées** (`maintenant` injecté) vivent ICI, jamais dans un rendu React :
un `Date.now()` dans le corps d'un composant fait monter le cliquet du linter
(`react-hooks/purity`, K2).

**Les annonces et le doigt (E-m5, E-m6)** : `annoncer` (VoiceOver) au début, à
la fin (« Aperçu prêt, 3 pages », par `nombreDe`) et à l'échec seulement — pas à
chaque étape, des annonces rapprochées se coupent l'une l'autre
(`announceForAccessibility`, `retour.js:131-135`) ; `vibrer('reussite')` quand
l'aperçu est prêt, `vibrer('echec')` à l'échec, rien aux étapes : une attente
de 10 à 60 s est le moment où l'on regarde ailleurs.

### 5.4 `src/lib/devis-pdf.js` — l'enveloppe, mince

- `import { requireOptionalNativeModule } from 'expo'` (`expo` le réexporte,
  `Expo.d.ts:5` ; `expo-modules-core` n'est pas déclaré dans `package.json`).
- `outilsDuTelephone()` : `Platform.OS !== 'ios'` → `null` ;
  `requireOptionalNativeModule('ExpoPrint')` absent → `null` ; sinon
  `require('expo-print')` DANS la fonction (`ExponentPrint.ts:3` lève sans le
  natif) ; `modulePdf()` (§4.7) ; `require('../data/polices-devis')`. Puis :
  `imprimer` = `printToFileAsync` ; `lireOctets` = `new File(uri).bytes()` ;
  `creerDossier` = `new Directory(Paths.cache, 'apercu-devis').create({
  intermediates: true, idempotent: true })` (`FileSystemDirectory.swift:20-27,
  110`, relu) ; `ecrire`, `effacer` (`try { if (f.exists) f.delete() } catch {}`
  : `delete()` est synchrone et lève si absent), `lister` (`list()` lève sur un
  dossier absent : dans un `try`).
- Il exporte `fabriqueDuTelephone()` : UNE fabrique pour toute l'application
  (`creerFabrique(outilsDuTelephone())`, créée au premier appel puis gardée),
  pour que le verrou soit commun à toutes les séances — une fabrique par carte
  laisserait deux rendus tourner ensemble. Et `effacerApercu`, `purgerApercus`,
  qui ne lèvent jamais.
- `expo-print` et `expo-file-system` visent le même `Library/Caches` (lu) :
  effacer `Caches/Print/<UUID>.pdf` est permis (non éprouvé sur le téléphone :
  « le fichier existe-t-il encore ? » est dans les Détails). Purger `Print/*.pdf`
  est sûr en 2c-1 (seul l'aperçu y écrit) ; **à revoir en 2c-3**.
- `Library/Caches` n'apparaît pas dans l'app Fichiers (`app.json` ne pose ni
  `UIFileSharingEnabled` ni `LSSupportsOpeningDocumentsInPlace`, lu).

`src/lib/devis-pdf.web.js` exporte les mêmes noms ; sa fabrique rend
`{ ok: false, etape: 'web' }` sans rien appeler (au web, `printToFileAsync`
EST `window.print()`). **Les importeurs écrivent `'../lib/devis-pdf'` SANS
extension** : avec `.js`, Metro résout d'abord le fichier EXACT
(`resolveSourceFile`, `metro-resolver/src/resolve.js:511-525`, relu) et la
variante `.web.js` ne serait jamais prise (K12 ; 36 imports de `src/lib`
s'écrivent aujourd'hui avec `.js`, mesuré).

### 5.5 `src/lib/reglages-afficheur.js` (pur) et `src/components/AfficheurPdf.js`

`reglages-afficheur.js` exporte :

- `PROPS_AFFICHEUR` (gelé) :

| prop | valeur | pourquoi |
|---|---|---|
| `originWhitelist` | `['*']` | le défaut REFUSE `file://` et l'envoie à `Linking.openURL` |
| `allowsLinkPreview` | `false` | l'aperçu d'un lien offre « Partager… » |
| `textInteractionEnabled` | `false` | pas de sélection |
| `menuItems` | `[]` | « un tableau vide supprime le menu » (`WebViewTypes.ts:747-751`) |
| `dataDetectorTypes` | `'none'` | posé pour le contenu WEB ; **sans objet pour un PDF sur iOS** (la détection des données du PDF unifié n'existe que sur Mac, `ENABLE_UNIFIED_PDF_DATA_DETECTION` derrière `PLATFORM(MAC)`, relu, T8) |
| `incognito` | `true` | rien de WebKit écrit sur le disque (déduit) |
| `javaScriptEnabled` | `false` | non établi ; c'est la première prop à rendre si la page reste blanche |
| `allowingReadAccessToURL`, `allowFileAccess*`, `allowUniversalAccessFromFileURLs` | **absentes** | le droit reste au fichier seul |

- `adresseAutorisee(vue, attendue)` : vrai seulement pour le fichier de
  l'aperçu, comparé sans `file://` et sans le préfixe `/private` (WebKit peut
  écrire `/private/var/…` pour `/var/…`) ; faux pour tout le reste, une adresse
  vide comprise.
- `DELAI_AFFICHAGE = 10000`.

`AfficheurPdf.js` : `moduleAfficheur()` (`Platform.OS`,
`requireOptionalNativeModule('RNCWebViewModule')`, `require` DANS la
fonction) ; la `WebView` reçoit `source={{ uri }}`, `onShouldStartLoadWithRequest`
qui appelle `adresseAutorisee` et inscrit chaque adresse REFUSÉE pour les
Détails, `onError`, `onHttpError`, `onLoadEnd`, et **`{...PROPS_AFFICHEUR}`
étalé EN DERNIER** (un attribut écrit après l'étalement remplacerait la valeur).

**Une page qui reste blanche se détecte (E-M7).** Un refus de navigation (le
fichier lui-même refusé, la forme `/private/var`) ou `incognito` /
`javaScriptEnabled` qui empêchent l'affichage ne lèvent aucun `onError`, et
`onLoadEnd` peut ne jamais venir. D'où : un indicateur d'attente jusqu'à
`onLoadEnd` ; **10 s sans `onLoadEnd`** → « [affichage] Le document n’a pas
pu s’afficher. » et « Réessayer » ; chaque adresse refusée dans les Détails.

**L'afficheur de PDF d'iOS 26 (T8).** Sur iOS 26 et plus, WebKit affiche un PDF
par le « PDF unifié » (un greffon, `ENABLE_UNIFIED_PDF_BY_DEFAULT` quand
`__IPHONE_OS_VERSION_MIN_REQUIRED >= 260000`,
`PlatformEnableCocoa-safari-7624-branch.h:751-779`, relu), avec son propre
indicateur de numéro de page (`ENABLE_PDF_PAGE_NUMBER_INDICATOR` sur iOS). Les
props ci-dessus ont été lues pour du contenu WEB : **leur effet sur ce greffon
n'est pas établi**. La version d'iOS de l'iPhone du propriétaire n'est écrite
nulle part (cherché dans CLAUDE.md et `docs/` : rien) ; les Détails portent
`Platform.Version`, et la question 4 de l'essai tranche.

**Aucun bouton d'Opus qui envoie, partage ou imprime** : ni dans
`AfficheurPdf.js`, ni dans `CarteApercu.js`, ni dans `ApercuDevis.js` ; aucun
import de `react-native-share`, de `../lib/partage`, de `Share`, d'`expo-print`.

**`AfficheurPdf.web.js`** : une boîte de 210 mm de large, 15 mm de marge
intérieure, `flex: 1` ; dedans, `iframe` `srcDoc={html}` `sandbox=""` ; par-dessus,
une bande « APERÇU — ce document n’est pas remis » (E-M5) ; au-dessus, la phrase
fixe « Au navigateur : ni pages, ni marque sur chaque page, ni numéros de
page. » La critique a mesuré (`…/essais/cadre-web.mjs`) qu'un `<script>` placé
dans un tel cadre ne s'exécute pas, et que la page ne peut pas poser d'écouteur
sur le `print` du cadre (`SecurityError`, origine opaque, T13, E-m9) : le
contrôle vérifie que `sandbox` vaut la chaîne VIDE et que `srcDoc` ne contient
aucun `<script` (par le §4.4).

---

## 6. L'écran

### 6.1 La rangée « Aperçu du devis (page A4) »

**Une RANGÉE comme ses voisines** (« Conditions », « Le chantier »,
« Déchets », « Énergie »), avec son chevron, au moins 44 points de haut par sa
BOÎTE (pas par `hitSlop`, que le navigateur ignore, E-m3) — une gélule pleine
trancherait au milieu des rangées. Elle se pose dans `BasDuDevis`, après
`{rangeeRemise}` et avant « Supprimer ce brouillon »
(`SaisieDevisScreen.js:731-733`). `BasDuDevis` reçoit **deux props de plus**,
`devisEnBase` et `onOuvrirApercu` (`:465-478`, E-m2), figées par le contrôle
comme ses autres props.

- Libellé « Aperçu du devis (page A4) » ; VoiceOver : « Voir l’aperçu du
  devis, en pages A4, sans numéro. Opus ne l’envoie nulle part. »
- Brouillon pas encore en base : à sa place, sur la MÊME hauteur réservée (44),
  « L’aperçu sera possible dès que ce devis aura une ligne ou un objet. » (E-m2 :
  « enregistré » ne disait pas quoi faire à un débutant).
- Sur Android : « L’aperçu en pages A4 se fait sur iPhone. », sans rien appeler.

### 6.2 La carte : un CADRE et un CORPS (E-M1, E-M2)

**Le cadre, `CarteApercu.js`, est celui des six cartes du devis**
(`PourRemettre.js:382-398`, relu) : une vue plein écran
(`StyleSheet.absoluteFillObject`, `zIndex: 20`), **`accessibilityViewIsModal`**
(sans elle, VoiceOver lit le devis sous l'aperçu), une barre fixe avec « ‹ Devis »
(44 × 44, « Revenir au devis ») et le titre « Aperçu du devis ». Il ne monte
PAS de `ScrollView`.

**Le corps, `ApercuDevis.js`**, reçoit une SÉANCE (§5.3) et rien d'autre ; il la
lit par `useSyncExternalStore(seance.abonner, seance.lire)` et l'arrête dans le
nettoyage d'un effet (`useEffect(() => () => seance.arreter(), [seance])`). Il est
monté par le cadre dans la saisie, et seul dans l'écran `apercuExemple`
d'OpusApp (dont la barre fait office de cadre).

**La fabrication part du GESTE (K2)**, jamais d'un effet au montage : c'est
`ouvrirApercu` (la saisie) ou l'appui sur un exemple (« Mes devis ») qui crée la
séance et la démarre. Écrite en entier (E-m1 : les fonctions d'ouverture sont
figées ENTIÈRES par `verifier-devis`) :

```js
const ouvrirApercu = () => {
  if (carteRef.current && carteRef.current !== CARTE_APERCU) enregistrerCarte();
  if (refEntete.current) refEntete.current.enregistrer();
  Keyboard.dismiss();
  poserRetour(null);
  poserSeance(creerSeance({ attendreLaFile, lire: lireLApercu, composer, fabrique: fabriqueDuTelephone(),
    maintenant: () => new Date(), annoncer: retour.annoncer, vibrer }));
  poserCarte(CARTE_APERCU);
  setCleCarte((k) => k + 1);   // une carte rouverte est un aperçu NEUF
  if (rappels.current.onCarte) rappels.current.onCarte('Aperçu du devis');
};
```

`enregistrerCarte` ne fait rien pour `CARTE_APERCU` (elle n'a aucun champ) : la
ligne figée MOT POUR MOT par deux contrôles (`verifier-devis.mjs:11565` et
`16263`) s'allonge de `|| id === CARTE_APERCU`, en le décidant.

**`attendreLaFile`, et surtout pas `enregistrerTout` (E-G1).**
`enregistrerTout()` commence par `poserRetour(null); if (carteRef.current)
fermerCarte();` (`SaisieDevisScreen.js:2158-2168`, relu) : c'est la garde de
SORTIE d'OpusApp, qui part. Appelée par l'aperçu, elle FERMAIT la carte
« Aperçu » dès le premier appui. La saisie expose donc une seconde fonction :

```js
const attendreLaFile = async () => {
  if (refEntete.current) refEntete.current.enregistrer();
  const f = fileRef.current;
  if (f) await f.attendre(DELAI_ECRITURE);
  return bilan();
};
```

— sans `fermerCarte`, sans `poserRetour`. `enregistrerTout` reste à la garde
d'OpusApp. Le contrôle H refuse `enregistrerTout` dans `ApercuDevis.js`,
`CarteApercu.js` et `etapes-apercu.js` ; la mesure au navigateur vérifie que la
carte est TOUJOURS ouverte après l'étape d'enregistrement.

**Les lectures de la saisie** (`lireLApercu`) : `api.unDevis(id)`,
`api.monEmetteur()`, `api.monEntreprise()`, `api.ficheDuCarnet(clientId)` (si
le devis a un client), en parallèle (`Promise.allSettled`), chacune avec SON
délai et SON nom : « [lecture du devis] », « [lecture de « Mon entreprise »] »
(l'émetteur et l'entreprise), **« [lecture du client] »** (E-m9) ; et la liste
« Pour le remettre » (`api.motifsRefusRemise(id)`), dont l'échec ne bloque rien
(on tait alors le compte des points).

**Ce que montre la carte, une fois prête (E-M2)** — de haut en bas :

1. **UNE ligne de résumé**, un `header` : « 3 pages · « APERÇU » sur chaque
   page » (`nombreDe`) ;
2. **une rangée « Ce que montre cet aperçu »** (44 points), qui déplie, À LA
   PLACE du document, les phrases de l'Annexe A.2 : ce qu'il manque (« 3 points
   se voient dans la page, entre crochets ; 4 autres n’y ont pas encore de
   place : la liste « Pour le remettre » les dit. »), « Ce n’est pas encore le
   document complet : ce qui viendra est marqué dans la page « [prochaine
   version d’Opus : …] ». », les `avisEcran` (l'avis `a_la_signature` de
   `avisEmetteur`, `emetteur.js:2217-2229`, quand les modalités tapées parlent
   d'un paiement à la signature — C-M8), la phrase des polices (§4.9), et
   « Opus ne l’envoie nulle part ; il est effacé quand vous fermez cet aperçu
   (après une fermeture forcée d’Opus, le prochain aperçu l’efface). » (C-M11) ;
3. **le document** (`AfficheurPdf`), en `flex: 1`, **jamais dans un
   `ScrollView`** (une `WebView` qui défile elle-même dans un `ScrollView`
   vertical empêche de faire défiler l'une ou l'autre) ; une ligne de TEXTE
   avant lui dit « Aperçu du devis, 3 pages » — **aucune étiquette
   `accessibilityLabel` sur la `WebView`** (E-m5 : elle pourrait en faire un
   seul élément et cacher le PDF à VoiceOver) ;
4. en `__DEV__` seulement, un bouton « Détails de la fabrication », qui les
   montre À LA PLACE du document (D20).

**La cible (E-M2)** : le document garde au moins 60 % de la hauteur utile
(entre la barre de la carte et la barre du bas d'OpusApp), à 393 × 852 et à
320 × 568 ; mesurée sur le cadre web. (Calcul de la critique, à 393 × 852 :
hauteur utile ≈ 587 points ; résumé et rangée ≈ 64 ; le document ≈ 520, 89 %.)

**Les Détails de la fabrication** (`detailsDeFabrication(r)`, une fonction pure
qui ne reçoit JAMAIS le document — aucun nom, aucune adresse, C-M13) : la
version d'iOS (`Platform.Version`), le temps de chaque étape, les pages
(`expo-print` et `pdf-lib`), les polices lues (§4.9), le nombre d'images, le
poids, les métadonnées d'origine (Creator, Producer, Title), l'adresse vue par
l'afficheur et les adresses refusées, le brut encore là ou non, et **les
empreintes (K9)** : une empreinte FNV-1a de 32 bits (huit caractères, calculée
en JavaScript pur, sur les unités UTF-16, la MÊME fonction sous `node`) du HTML
de E1, E5 et E60 composés à `maintenant` fixé, et du tampon posé sur un petit PDF
TÉMOIN embarqué (`src/data/pdf-temoin.js`, engendré, chargé au geste en
`__DEV__` seulement). `verifier-apercu` imprime les valeurs attendues ; le
propriétaire lit huit caractères : s'ils sont égaux, Hermes compose et tamponne
comme `node`.

### 6.3 Les refus, et le bouton qui va avec (E-M6, E-M4)

| cas | phrase | bouton |
|---|---|---|
| des lignes pas en base | « [enregistrement] Il n’y a pas d’aperçu : 2 lignes ne sont pas encore en base. » puis la phrase de la garde, par cas (`bilanDeLaGarde` et `bilan()` : une ligne incomplète NOMMÉE, une ligne en cours d'envoi, une ligne refusée, un champ d'en-tête refusé) | **« Revenir au devis »** — jamais « Réessayer », qui relancerait le même échec (le v1 disait « l’aperçu ne montre que ce qui est enregistré » : faux, il n'y a PAS d'aperçu) |
| régime contradictoire | « [régime de TVA] » et la phrase de `coherenceRegime` | « Revenir au devis » |
| une lecture ratée | « [lecture du devis] … », « [lecture de « Mon entreprise »] … », « [lecture du client] … », suivi de `messageClair` | « Réessayer » |
| le devis n'existe plus | « [lecture du devis] Ce devis n’existe plus, ou n’est plus à vous. » | « Revenir au devis » |
| un rendu précédent tourne encore | « Un aperçu précédent se termine encore : réessayez dans quelques secondes. » (après 30 s d'attente) | « Réessayer » |
| `module`, `mise en page`, `lecture`, `marque`, `écriture`, `affichage` | la phrase du §5.2 ou du §5.5 | « Réessayer » |

**Le geste est verrouillé par une RÉFÉRENCE**, relâchée dans un `finally` : deux
appuis rapprochés sur la rangée ne créent qu'une séance (la leçon de « Remettre
en avant »). Fermer pendant la fabrication puis rouvrir mène à
`attente_precedent`, qui a ses phrases.

### 6.4 Les exemples (Opus Dev seulement, E-m7)

Dans « Mes devis » (`DevisScreen.js`), **dans l'en-tête de la liste, sous « Ma
base de postes »** (`:161`, `:205`), si `__DEV__ && STATUT === 'essai'` : une
ligne « Pour les essais de l’aperçu (Opus Dev seulement) » et **trois boutons
EN COLONNE**, nommés pareil à l'écran et dans le protocole : « Exemple : 1
ligne », « Exemple : 5 postes (9 lignes) », « Exemple : 60 lignes ». (Trois
boutons côte à côte ne tiennent pas à 320 ; et l'en-tête n'existe pas tant que
la liste n'est pas lue — `DevisScreen.js:109-116`, relu : les exemples
attendent donc la première lecture, comme « Ma base de postes ».)

L'appui crée la séance (`lire` = la fabrication de l'exemple par
`apercu-exemples.js`, chargé à ce moment-là ; `attendreLaFile` = rien) et ouvre
l'écran `apercuExemple` d'OpusApp (titre « Exemple d’aperçu », la flèche revient
à « Mes devis »), qui monte le corps seul. Rien ne touche la saisie, rien ne lit
ni n'écrit la base. Une version publiée ne les montre jamais (`__DEV__` y est
faux) ; le contrôle exige les deux conditions.

---

## 7. Les exemples, et la démonstration

**Pourquoi pas la base de démonstration** : elle n'a ni devis de 60 lignes, ni
ligne au mètre linéaire ; y en ajouter fait rougir `verifier-devis.mjs:12437-12441`
(« cinq devis »), `mesure-devis.mjs:1250-1254` et la mémoire des prix. Et sur
son iPhone il tourne sur la vraie base.

**`src/data/apercu-exemples.js` exporte des FONCTIONS** (`exempleUneLigne(maintenant)`,
`exempleCinqPostes(maintenant)`, `exempleSoixanteLignes(maintenant)`), rien n'est
fabriqué au chargement du fichier (T17), et il n'est chargé qu'au geste.

| exemple (nom à l'écran) | d'où | ce qu'il fait voir |
|---|---|---|
| **« Exemple : 1 ligne »** | le devis `terrasse` de la démonstration | un poste ; devis payant 30,00 € ; sans validité ni nature d'acompte → les marqueurs « [à compléter : la durée de validité] » et « [à compléter : acompte ou arrhes] » |
| **« Exemple : 5 postes (9 lignes) »** | le devis `renovation` (une zone, une pièce, 5 postes à 10 % et 20 %, une réserve, une option) | les deux niveaux de titre et leurs sous-totaux, « Offert », « fourniture non comprise », la réserve, l'option et son TTC, la retenue et son marqueur « à venir » |
| **« Exemple : 60 lignes »** | engendré, de façon déterministe | 4 zones, 8 pièces, 44 postes, 2 réserves, 2 options (= 60) ; les sept unités (dont 8 au mètre linéaire, 3 m³, 3 jours) ; les trois taux ; une désignation de ≈ 300 caractères ; un « Offert », trois « fourniture non comprise », une « réparation urgente » ; une réduction de 5 %, des arrhes de 30 %, une retenue de 5 %, 30 jours, devis gratuit ; un client « Łukasz Ağaoğlu » (le latin étendu d'Inter) ; une pièce nommée « Łazienka » (Inter 700, jamais Oswald) |

- **L'émetteur, l'identité et le client sont ceux de la démonstration**, avec
  leurs cinq manques voulus (capital, médiateur, modalités d'exécution,
  réclamations, frais de déplacement), qui se voient en « [à compléter : …] » ;
  l'identité porte `source: 'exemple'` : la ligne de source devient « Identité
  inventée pour l’exemple » (C-M10).
- **« Exemple — données inventées » est dans le TAMPON de chaque page** (D19,
  C-M10), pas seulement dans le flux de la page 1 : la dernière page des
  « 60 lignes », où tombe la ligne de source, le dit aussi.
- **Les totaux** d'un exemple viennent du calcul du téléphone (`totauxDevis`, le
  miroir dont la parité avec la base est prouvée par `cas-devis.json`), remis à
  la forme de la base. **Ce n'est pas la seule place de la chaîne où les totaux
  ne viennent pas de la base** (le v1 le disait, E-m8) : en démonstration
  aussi, `unDevisDemo` rend les totaux du miroir (`api.js:3706`,
  `devis-demo.js` → `totauxDevis`). La démonstration se reconnaît à sa bande
  (`BandeDemo`) ; un exemple, à sa marque sur chaque page.
- **Les mots des 60 lignes** : des désignations génériques, inventées, relues
  par `verifier-demo` (qui s'étend à ce fichier, en le décidant).
- **Au navigateur et sans `.env`**, la démonstration habituelle sert AUSSI :
  « Aperçu du devis » sur ses cinq devis prend le chemin normal, et l'aperçu
  s'affiche dans le cadre web.

---

## 8. Les contrôles et les mesures

### 8.1 `scripts/verifier-apercu.mjs` — il FAIT TOURNER la chaîne

Le 59e contrôle de `npm run verifier` (58 aujourd'hui, mesuré). Ni base, ni
navigateur, ni réseau : il tourne dans GitHub. **Chaque vérification porte un
numéro (A.1, C.7…) écrit dans sa sortie** : le banc de sabotages relève le NOM
de celle qui rougit (K13). Il charge `@cantoo/pdf-lib` par `createRequire`
(K-m3 : un `import` prendrait la construction `es/`, alors que Metro empaquette
`cjs/` ; mesuré par la critique : `createRequire(…)('@cantoo/pdf-lib')` charge
`cjs/index.js`).

**Ses oracles ne sont pas le code (K11)** : les marques, la tête et le pied du
tampon, les phrases du §6.3 et les valeurs attendues des cas A sont écrits EN
TOUTES LETTRES dans le contrôle, et comparés dans les deux sens ;
« marqueur ⇔ motif » se juge contre la VRAIE fonction SQL (`cas-remise.json`).

**A. L'instantané** (une trentaine de cas : réel, franchise, non déclaré, les
deux contradictions de D13, une ligne à 0 au réel ; les quatre réponses « à quel
titre », le vide, la réponse donnée pour un AUTRE client ; client absent,
particulier, entreprise ; fiche « pleine » avec téléphone, e-mail et notes ;
assurance échue, sans date, valable ; preuve de TVA de l'annuaire, déclarée,
d'essai, pour un autre SIREN ; frais à 0, à 35 €, en texte seul, absents ;
devis vide) :

- A.1 les clés produites = `supabase/champs-instantane.json`, dans les deux
  sens ;
- A.2 `telephone`, `email`, `notes` du client JAMAIS présents, même passés ;
- A.3 `pour_qui_valable` : valeurs attendues en littéraux (pas
  `pourQuiValable()`) ;
- A.4 les refus : les deux cas de D13 avec la phrase écrite en toutes lettres ;
  une ligne à 0 au réel N'EST PAS un refus ; `devis_absent` ; un `mode` hors
  liste et un `maintenant` absent LÈVENT ;
- A.5 **la parité avec la base (K10)** : des lignes brutes valides → les
  conversions réelles (`rowToDevis`, `ligneDepuisBase`, `clientDepuisBase`) →
  l'instantané = les lignes brutes projetées sur le fichier ;
- A.6 **le déterminisme (K7)** : chaque cas composé sous `TZ=Europe/Paris`,
  `America/Martinique`, `Pacific/Kiritimati`, et sous deux horloges fausses
  (le `Date` global remplacé) → instantané, document et HTML IDENTIQUES ;
  `jourAParis` sur les deux bords de minuit et les deux changements d'heure.

**B. La composition** :

- B.1 la sortie : des chaînes, `version` (entier), `numero.enAttente`
  (booléen), des `null` ; aucun autre nombre, aucun objet venu de la base
  (K-m2) ;
- B.2 **les totaux viennent de la base** : un cas où les totaux de la base
  diffèrent volontairement du miroir d'un centime imprime ceux de la base, et
  les sous-totaux imprimés sont la somme des totaux de ligne imprimés (C-m7) ;
- B.3 **la table `PLACES_DES_MOTIFS`** couvre `MOTIFS_DEVIS` et `MOTIFS`, dans
  les deux sens, chaque clé une fois ;
- B.4 **marqueur ⇔ motif sur les 237 cas de `cas-remise.json`**, contre leur
  `attendu` (K11) : un marqueur posé ⇒ motif rendu par la base ; un motif rendu
  de place « dans la page » ⇒ marqueur posé (clés du devis ; l'entreprise et le
  client y sont FIXÉS, complets) ;
- B.5 **les clés de l'entreprise** : sur les cas de `verifier-emetteur`,
  l'ensemble des clés d'`enteteImprimeDetaille` = celui du miroir
  d'`emetteur_incomplet` sur les mêmes entrées, hors `entreprise_ancienne` et
  `conso_profession_reglementee`, nommées (C-m4 : une mauvaise clé —
  `adresse_siege` pour `conso_adresse_siege` — cacherait sinon, pour un client
  professionnel, une ligne que la liste compte) ;
- B.6 les mentions dues à un particulier suivent `mentionComptee`, par CLÉ :
  pour la réponse valable `professionnel`, aucun « [pour un particulier : …] »
  sauf les deux adresses ; pour les autres réponses et le vide, tous ;
- B.7 une assurance échue reste imprimée, suivie de son marqueur (D8) ;
- B.8 la phrase des frais (D25) au réel, sans « TTC » ailleurs ; « Déplacement
  offert » ;
- B.9 les mots du §4.5 selon le régime ; **au réel, tout montant dit HT ou TTC**
  sauf les rangées nommées ; **un taux une seule fois** (C-M1, C-M2) ;
- B.10 `UNITES_IMPRIMEES`, `nombreDe` (« 1 jour », « 2 jours », « 1 page »,
  « 1 point »), jamais « ml » ; « Offert » ; « sans TVA » et son marqueur ;
  « Base HT après réduction » ;
- B.11 l'ordre des totaux (D27) : « options comprises » APRÈS l'acompte et le
  reste ; « sans les options » ; la note de la réduction ;
- B.12 les marqueurs « [prochaine version d’Opus : …] » (D24) selon le devis et
  la réponse « à quel titre » ;
- B.13 le mode `exemple` : la ligne de source « Identité inventée pour
  l’exemple », jamais « répertoire Sirene » ni « DGFiP » ;
- B.14 les mots du §4.8, sur le TEXTE de tous les cas, avec leurs exceptions
  fermées ; la composition sur CHAQUE code de `FORMES_JURIDIQUES` ; des entrées
  qui contiennent « artisan » ressortent intactes (selon Q1) ; **une
  contre-épreuve** par règle (une sortie juste passe) ;
- B.15 **les empreintes (K8)** : document et HTML de chaque cas = ceux de
  `apercu-empreintes.json` sous la même version.

**C. Le gabarit HTML** :

- C.1 aucun `import`, aucun `require` (arbre syntaxique) ;
- C.2 l'échappement : une désignation `<script>alert(1)</script>` et
  `"onload=` ressortent échappées ;
- C.3 **les éléments et les attributs** : la liste positive du §4.4, casse
  ignorée ; `xmlns` permis par sa valeur exacte ;
- C.4 **le CSS lu par jetons** : la liste positive des propriétés ; les formes
  refusées (`\`, `/*`, `var(`, `@media`, `@supports`, `!important`,
  majuscules) ; `@page { size: 210mm 297mm }` seul ; `html, body { margin: 0;
  padding: 0 }` ; `hyphens: manual` seulement ; `display: block` sur le SVG ;
  aucune unité `px`, `vh`, `vw` (sur le CSS, `url(data:…)` retirés) ; chaque
  `break-*` avec son jumeau ; aucun attribut `style=` ;
- C.5 **la structure** : chaque poste et chaque option dans un `div.ligne` ; le
  bloc des totaux dans un `garde-ensemble` avec la dernière ligne ou option qui
  le précède ; chaque titre dans un `garde-ensemble` avec la première ligne qui
  le suit ;
- C.6 les trois marques dans le flux ; « Document d’essai — sans valeur » dès
  que `statut` vaut `essai` ;
- C.7 **le numéro** par sa STRUCTURE (§4.6) ;
- C.8 les `@font-face` : une seule source, `data:font/woff2;base64,`, en
  premier, = les chaînes de `polices-devis.js`, chacune sous 1 Mo ; la palette
  = `theme.js` ; chaque caractère d'une chaîne en Oswald dans sa `cmap`
  (K-m8).

**D. Les polices** : l'empreinte SHA-256 de chaque WOFF2 = celle rangée ; la
`cmap` lue par un vrai lecteur de WOFF2 (§4.9) porte la liste fermée ; les noms
0, 13 et 14 (la licence) sont là.

**E. Le tampon**, avec le vrai `pdf-lib`, sur des PDF COMMITÉS (K16) :
`scripts/donnees/apercu-chromium-1.pdf` et `apercu-chromium-60.pdf` (deux PDF
de Chromium, ≈ 20 Ko chacun, données inventées, Inter et Oswald embarquées), et
`apercu-xobjet.pdf` (le premier, chaque page enveloppée dans un XObject de forme,
comme iOS) :

- E.1 le nombre et la taille des pages gardés ; aucune page ajoutée ; un PDF de
  0 page est refusé (T5) ;
- E.2 **le flux de contenu DÉCODÉ** de CHAQUE page contient la tête, la
  diagonale et « Page n sur N » (T12 : `pdf-lib` compresse ses flux, mesuré :
  ni « APER » ni son hexadécimal en clair ; on décode, on ne coupe jamais la
  compression pour faire passer) ;
- E.3 le tampon écrit DANS la marge (positions de `format-a4.js`) ; chaque
  ligne ≤ 510 pt ;
- E.4 `encodeText()` de chaque texte de `TEXTES_DU_TAMPON` sans « ? »
  fabriqué ; une entrée hors liste (un nom) refusée ;
- E.5 **la propriété des polices dans ses trois issues** : Inter et Oswald lues
  sur les deux PDF de Chromium, ET sur la variante XObject (la propriété du v1,
  « les polices des pages », la rendait fausse) ; « aucune police » sur un PDF
  sans police ; les 14 polices standard ne comptent pas ;
- E.6 les métadonnées lues (K-m9) ;
- E.7 le déterminisme : deux tampons, mêmes octets ; l'empreinte FNV-1a du
  tampon du PDF témoin = celle qu'imprime le contrôle pour les Détails (K9).

**F. La fabrication, JOUÉE avec des faux (K6)** — `creerFabrique` avec des
outils qui enregistrent leurs appels :

- F.1 la suite nominale : impression aux mesures de `format-a4.js`, relecture,
  brut effacé, dossier CRÉÉ avant l'écriture (T6), fichier rangé ;
- F.2 **la forme du `require` de `pdf-lib` dans `devis-pdf.js`** (lue, arbre
  syntaxique) : dans une instruction enfant directe du `block` d'un
  `TryStatement`, dans un corps de fonction (D29) ; `require('expo-print')`
  après `requireOptionalNativeModule('ExpoPrint')` ; ni `useMarkupFormatter`,
  ni `format` ;
- F.3 `imprimer` qui rend `undefined`, `{ uri: 3 }`, 0 page ; `pdfLib` absent ;
  `pdfLib` qui lève ; `lireOctets`, `ecrire`, `effacer`, `lister` qui lèvent ;
  le dossier absent ; chacun → l'étape et la phrase attendues, écrites en toutes
  lettres ;
- F.4 **le délai doux, puis la réponse tardive** : l'échec « met trop
  longtemps », le verrou encore tenu, le brut tardif EFFACÉ à son arrivée ;
- F.5 **le délai dur** : le verrou relâché, un nouveau rendu possible ;
- F.6 deux appels rapprochés : un seul rendu ; `enCours()` attendue par le
  second ;
- F.7 la purge sur un dossier absent ne lève pas.

**G. L'afficheur** :

- G.1 `PROPS_AFFICHEUR` comparé PAR VALEUR à la liste écrite dans le contrôle ;
  les props interdites absentes ;
- G.2 `adresseAutorisee` jouée : le fichier (avec et sans `/private`, avec et
  sans `file://`) → vrai ; un autre fichier, `https://…`, `about:blank`, vide →
  faux ;
- G.3 (lu) `AfficheurPdf.js` étale `PROPS_AFFICHEUR` EN DERNIER, et passe
  `onShouldStartLoadWithRequest` par `adresseAutorisee` ;
- G.4 (lu) `AfficheurPdf.web.js` : `sandbox` à la chaîne VIDE ; aucun `<script`
  dans `srcDoc` ; la bande par-dessus.

**H. La séance et l'écran** :

- H.1 **`creerSeance` jouée** : la suite des états ; `arreter()` à chaque étape
  (aucune étape suivante démarrée, le fichier arrivé après effacé) ; le bilan
  pas `ok` → refus « [enregistrement] » avec « Revenir au devis » ; une lecture
  ratée → « Réessayer » ; `attente_precedent` puis la suite ; l'annonce au
  début, à la fin, à l'échec seulement ; la vibration à la fin et à l'échec ;
- H.2 (lu) `ApercuDevis.js`, `CarteApercu.js` et `etapes-apercu.js` ne nomment
  ni `enregistrerTout`, ni `react-native-share`, ni `../lib/partage`, ni
  `Share`, ni `expo-print` ; `CarteApercu.js` porte `accessibilityViewIsModal` ;
  aucun `accessibilityLabel` sur la `WebView` ;
- H.3 (lu) la saisie : `ouvrirApercu` figée entière ; `attendreLaFile` sans
  `fermerCarte` ni `poserRetour` ; `BasDuDevis` reçoit `devisEnBase` et
  `onOuvrirApercu` ;
- H.4 (lu) les exemples exigent `__DEV__` ET `STATUT === 'essai'` ;
  `apercu-exemples.js` et `polices-devis.js` jamais importés en haut ;
- H.5 `detailsDeFabrication` jouée sur un cas dont le client s'appelle « NOM-
  TÉMOIN » au « 99 rue TÉMOIN » : sa sortie ne contient ni l'un ni l'autre
  (C-M13).

### 8.2 Les contrôles qui changent, en le décidant

| contrôle | ce qui change |
|---|---|
| `verifier-atelier` | **les cliquets n'ont pas de marge** (K2, mesuré par la critique) : le linter est à **32 = `PLAFOND_LINT`** (`verifier-atelier.mjs:56`) ; `verifier-echelles` : `fontSize` **18/18**, `borderRadius` **21/21**, les espacements et `lineHeight` avec 11 et 3 de marge. Les fichiers nouveaux n'ajoutent RIEN : la fabrication part du geste (jamais d'un effet au montage) ; les durées et « vivant » sont dans la séance pure ; `T`, `S`, `R.gelule` pour tout style ; **chaque fichier passé au linter par l'entrée standard avant d'être écrit** (un modèle naïf de la carte en ajoutait 4, mesuré par la critique). Et **le job `verifier` de GitHub est figé ENTIER** (K12), comme celui d'`essais-sql` |
| `verifier-echelles` | **`src/lib/devis-html.js` sorti PAR SON NOM**, avec sa raison, dans le même commit (K3) : ses unités sont celles du papier (mm, pt) ; sur un CSS plausible, 6 valeurs sur 8 seraient comptées « hors grille » (mesuré par la critique) ; `verifier-apercu` tient ses règles. Pas un détour d'écriture pour échapper au motif |
| `verifier-imports` | `ENVELOPPES['expo-print'] = ['src/lib/devis-pdf.js']`, `['react-native-webview'] = ['src/components/AfficheurPdf.js']`, `'@cantoo/pdf-lib': ['src/lib/devis-pdf.js']` ; **le titre et le message d'échec adaptés** (K-m5 : « modules natifs qui font planter au démarrage » est faux pour `pdf-lib`) ; **et la vraie propriété** : la fermeture des imports STATIQUES depuis `App.js`, par le même arbre syntaxique, ne contient ni `expo-print`, ni `react-native-webview`, ni `@cantoo/pdf-lib`, ni `polices-devis.js`, ni `apercu-exemples.js` ; `react-native-share` reste sans enveloppe ; aucun import de `devis-pdf` ou d'`AfficheurPdf` écrit AVEC une extension (K12) |
| `verifier-devis` | `ApercuDevis.js` et `CarteApercu.js` dans `FICHIERS_DU_MODULE` (comparée à `git ls-files`) ; la ligne figée d'`enregistrerCarte` (deux endroits) ; `ouvrirApercu` figée ; `attendreLaFile` ; les deux props de `BasDuDevis` ; `totauxDuDevisLu` ; `rangeesImprimees` ; `ligneDepuisBase` (déménagée sans changer) ; la **section 32** (ni `Math.round`, ni `toFixed`, ni `parseFloat` dans les fichiers nouveaux du module) ; `ECRANS_DEVIS` si elle doit accueillir l'écran des exemples |
| `verifier-emetteur` | `enteteImprimeDetaille` ; `enteteImprime` = ses textes, sur TOUS les cas ET sur les sorties figées à l'étape 0 (K15) ; la parité des CLÉS (B.5) ; la phrase figée des frais (`verifier-emetteur.mjs:802`) **ne change pas** |
| `verifier-clients` | `clientDepuisBase` (déménagée sans changer) |
| `verifier-etats` | ses listes de mots (« registre », « vérifié ») accueillent les fichiers nouveaux, **en MOT ENTIER** : « [enregistrement] » contient les lettres de « registre » (`verifier-etats.mjs:541-549`, et le précédent de `declaration-tva.js`, K-m4) |
| `verifier-demo` | lit `apercu-exemples.js` (noms inventés, aucun numéro hors des racines de fiction) |
| `verifier-dependances` | `@cantoo/pdf-lib` et sa chaîne partent sur le téléphone : une alerte sur l'un d'eux le fait rougir, voulu (0 au 26/11, mesuré par la critique) |
| `mesure-devis` | la rangée nouvelle dans `BasDuDevis` ; « cinq cartes » de « Mes devis » ne compte pas la section des exemples |

**La liste des fichiers du module se DÉRIVE** (K-m4, le précédent de S44 en
2b-6) : `verifier-apercu` calcule la fermeture des imports de la chaîne depuis
`ApercuDevis.js` et `devis-pdf.js`, et la compare à `git ls-files` et aux listes
écrites à la main ci-dessus : un fichier nouveau qui n'y est pas rougit.

### 8.3 Au navigateur : `scripts/mesure-apercu.mjs` (hors `npm run verifier`)

Il lui faut Chromium (`/opt/pw-browsers/chromium-1243`) et `pdftotext` /
`pdffonts` (présents dans le conteneur, pas dans la CI).

1. La chaîne pure, sur les trois exemples et une douzaine de variantes → le
   HTML.
2. `page.setContent(html)` puis `page.pdf({ width: '210mm', height: '297mm',
   margin: MARGES_MM, scale: 1.0667 })` — **l'échelle d'iOS (D30, T3)** :
   mesuré par la critique sur 60 lignes, sans elle Chromium met 18 lignes en
   page 1 et 0 en page 4 ; avec `scale: 0.8/0.75`, 16 et 4.
3. Le tampon, dans `node`, avec le vrai `pdf-lib`.
4. Ce qui se REFUSE ici (et pas dans GitHub, faute de `pdftotext`) : chaque
   désignation se retrouve ENTIÈRE dans le texte extrait ; le numéro par
   POSITION en page 1 (§4.6) ; `pdffonts` liste `Inter` et `Oswald` embarquées ;
   « Łukasz » et « Łazienka » en Inter.
5. Ce qui se relève **à titre indicatif seulement** : le nombre de pages, la
   page des totaux, une ligne coupée ou non. Jamais un refus.
6. L'application en démonstration, au navigateur : un brouillon → « Aperçu du
   devis » → la carte reste OUVERTE après l'enregistrement (E-G1) → le cadre
   web, sa bande, la phrase « Au navigateur : ni pages… » ; **le texte de la
   carte web ne contient jamais « sur chaque page »** (E-M5) ; aucun bouton
   « Partager » ou « Imprimer » ; un script placé dans une désignation ne
   tourne pas (T13 : on éprouve CELA, pas un écouteur sur `print`) ; la carte
   fermée par « ‹ Devis » ; **fermer pendant la fabrication, puis rouvrir**
   (E-M4) ; les exemples en colonne ; une ligne qui échoue (route coupée) :
   « [enregistrement] … » et « Revenir au devis », pas d'aperçu ; la part du
   document à 393 × 852 et 320 × 568 (≥ 60 %, E-M2).

### 8.4 Dans GitHub : `scripts/lire-exports.mjs` (K12)

Après les exports du job `verifier`, il lit leur SORTIE (pas leur code : un
export a déjà rendu 0 avec une pile d'import, CLAUDE.md) : exactement un
« Exported », zéro « Import stack », `dist/` produit ; les textes du tampon
cherchés **en UTF-16** dans le `.hbc` iOS (Hermes y range les chaînes non
ASCII) ; un **export web** qui ne contient ni `expo-print`, ni
`react-native-webview`, ni `@cantoo/pdf-lib` (le refus structurel des
`.web.js`) ; et le compte d'`asyncRequire` dans le paquet de développement iOS :
**0** (CLAUDE.md, « `await import(...)` interdit » ; aucun `import()` à
l'exécution dans le `cjs` de `pdf-lib` et de ses dépendances, mesuré par la
critique). `verifier-atelier` fige ce job entier.

### 8.5 Les sabotages (K13)

Chaque sabotage est relevé par le NUMÉRO de la vérification qui rougit (§8.1),
et une règle de §2.2 à §6 en a au moins un. Une CONTRE-ÉPREUVE (ce qui doit
passer) par règle de mots et de CSS.

| # | défaut remis à la main | refusé par |
|---|---|---|
| S1 | « APERÇU — ce document n’est pas remis » RÉÉCRIT (« … est remis ») dans `TEXTES_DU_TAMPON` | E.2 (texte écrit dans le contrôle) |
| S1b | la même marque retirée | E.2 |
| S2 | la boucle du tampon ne marque que la page 1 | E.2 |
| S3 | une marque écrite avec U+202F | E.4 |
| S4 | le nom du client passé au tampon | E.4 |
| S5 | `save()` sans `addDefaultPage: false` ; 0 page non refusée | E.1, F.3 |
| S6 | les polices lues sur les ressources de la PAGE | E.5 (variante XObject) |
| S7 | `position: fixed` ; `p\osition: fixed` ; `--p: fixed; position: var(--p)` | C.4 |
| S8 | `margin` dans `@page` ; `@page` retiré ; `@media print { … }` | C.4 |
| S9 | une taille en `px` ; une hauteur en `vh` ; `!important` | C.4 |
| S10 | `background-color` ; `hyphens: auto` ; `html, body` sans marge 0 ; le SVG sans `display: block` | C.4 |
| S11 | `break-inside` sans `page-break-inside` | C.4 |
| S12 | une couleur hors palette ; la palette qui diverge de `theme.js` | C.8 |
| S13 | un poste hors de `div.ligne` ; les totaux hors de leur `garde-ensemble` | C.5 |
| S14 | l'échappement retiré ; un `<a href>` autour de l'e-mail ; un `<img>` ; un `<link>` ; un `<foreignObject>` | C.2, C.3 |
| S15 | `import` d'un fichier dans `devis-html.js` | C.1 |
| S16 | une seconde source dans un `@font-face` ; la `data:` en seconde place | C.8 |
| S17 | les `notes` du client dans l'instantané ; le téléphone imprimé | A.2 |
| S18 | `created_at` imprimé comme date | A.1 |
| S19 | une clé de plus dans l'instantané, absente du JSON ; une clé du JSON jamais remplie | A.1 |
| S20 | `jour` par défaut `new Date()` ; `dateFrancaise` à l'heure du téléphone | A.6 |
| S21 | les totaux du miroir à la place de ceux de la base ; les sous-totaux par `totalLigne` | B.2 |
| S22 | une clé ôtée de `PLACES_DES_MOTIFS` ; une clé inventée | B.3 |
| S23 | le marqueur de `devis_validite` retiré ; un marqueur posé sans motif | B.4 |
| S24 | `conso_adresse_siege` rendu sous la clé `adresse_siege` | B.5 |
| S25 | les mentions filtrées par le TEXTE ; pas filtrées pour un `professionnel` | B.6 |
| S26 | une assurance échue retirée de la page | B.7 |
| S27 | la phrase des frais sans « Facturé seulement… » ; « TTC » en franchise | B.8 |
| S28 | « 562,50 € » sans « HT » au réel ; une option sans son TTC | B.9 |
| S29 | les rangées `tva:*` gardées avec le tableau | B.9 |
| S30 | « 1 jours » ; « 1 pages » ; « ml » ; « 0 % » | B.10 |
| S31 | « options comprises » avant l'acompte ; « sans les options » retiré | B.11 |
| S32 | le marqueur de la retenue retiré ; « rétractation » annoncée pour un client professionnel | B.12 |
| S33 | « répertoire Sirene » en mode exemple | B.13 |
| S34 | « artisan » dans un libellé composé ; « Artisan » en tête ; « artisans » ; le code 5453 retiré de l'énumération | B.14 |
| S35 | « remise » sur la page ; « Opus » hors des exceptions ; « garantie » hors des exceptions | B.14 |
| S36 | un régime contradictoire qui donne quand même un document ; une ligne à 0 au réel qui REFUSE | A.4 |
| S37 | une empreinte changée sous la même version | B.15 |
| S38 | « DEV-2026-0001 » dans la page ; `DEV-2026-<span>0001</span>` | C.7 |
| S39 | un caractère retiré de la couverture d'Inter ; l'empreinte d'une police changée ; une zone en Oswald avec « Ł » | D, C.8 |
| S40 | `require('@cantoo/pdf-lib')` hors du `try` ; derrière un `if` dans le `try` ; au niveau du module | F.2 |
| S41 | `import … from 'expo-print'` en haut de `devis-pdf.js` | F.2 (et `verifier-imports`) |
| S42 | le dossier pas créé avant l'écriture | F.1 |
| S43 | le brut tardif pas effacé ; le verrou relâché au délai doux | F.4 |
| S44 | le verrou jamais relâché | F.5 |
| S45 | `originWhitelist` au défaut ; `allowsLinkPreview` vrai ; `menuItems` retiré | G.1 |
| S46 | `onShouldStartLoadWithRequest={() => true}` ; `adresseAutorisee` qui accepte une chaîne vide | G.2, G.3 |
| S47 | un attribut écrit APRÈS `{...PROPS_AFFICHEUR}` | G.3 |
| S48 | `sandbox` retiré du cadre web, ou `allow-scripts` | G.4 |
| S49 | `arreter()` qui n'efface pas le fichier ; qui laisse démarrer l'étape suivante | H.1 |
| S50 | « Réessayer » sur un refus d'enregistrement | H.1 |
| S51 | `ApercuDevis` qui appelle `enregistrerTout` | H.2 |
| S52 | `accessibilityViewIsModal` retiré ; une étiquette sur la `WebView` | H.2 |
| S53 | un bouton « Partager » (import de `../lib/partage`) dans la carte | H.2 |
| S54 | `attendreLaFile` qui ferme la carte | H.3 |
| S55 | les exemples sans `__DEV__` ; `apercu-exemples.js` importé en haut | H.4 (et `verifier-imports`) |
| S56 | les Détails qui reçoivent le document | H.5 |
| S57 | `enteteImprime` qui change d'une virgule | `verifier-emetteur` (étape 0) |
| S58 | `ApercuDevis.js` retiré de `FICHIERS_DU_MODULE` | `verifier-devis`, et la liste dérivée |
| S59 | un `useEffect` qui démarre la fabrication au montage | `verifier-atelier` (le cliquet) et H.2 |
| S60 | `import … from '../lib/devis-pdf.js'` (avec l'extension) | `verifier-imports` |
| S61 | le job `verifier` de GitHub sans `lire-exports` | `verifier-atelier` |
| S62 | un `mode` absent qui retire la marque | A.4 |

Et la contre-épreuve : chaque sabotage refusé par la vérification QUI LE VISE.

---

## 9. Ce qui ne se vérifie que sur l'iPhone, et l'essai

### 9.1 Seulement sur l'iPhone (Opus Dev)

- **`pdf-lib` qui S'EXÉCUTE sous Hermes** (charger, tamponner, enregistrer), son
  temps et sa mémoire sur 60 lignes ; et l'empreinte du tampon et du HTML égale à
  celle de `node` (K9) ;
- le découpage réel de WebKit : une ligne coupée ? des totaux seuls ? un titre
  seul en bas de page ? ;
- la forme des pages du PDF d'iOS (des pages de texte, un XObject, ou des
  images) et les polices au rendu (§4.9) ;
- **le facteur d'échelle** : établi pour iOS publié (1,25, relu dans les
  branches 7619 à 7624) ; la branche principale de WebKit en a un autre
  (`pixelsPerPt`) : un iOS futur pourrait changer la taille du texte ;
- les marges, la bande de chantier (un SVG, sans fond) ;
- **la version d'iOS** (dans les Détails) et ce qu'elle décide : l'afficheur de
  PDF unifié (iOS 26 et plus), son indicateur de page, et **les portes de
  sortie** au doigt — appui long sur le texte, sur une page, menu
  « Partager… » ;
- la forme de l'adresse vue par l'afficheur (`/private/var` ou `/var`) ;
- l'effacement effectif ; VoiceOver ; le temps de chaque étape.

### 9.2 Ce qu'il fait

1. Sous PowerShell : **Ctrl+C**, `git pull`, **`npm ci`**,
   `npx expo start -c` ; ouvrir **Opus Dev**, se connecter.
2. « Mes devis » → en haut, sous « Ma base de postes » → « Exemple : 60
   lignes » ; puis « Exemple : 5 postes (9 lignes) » ; puis « Exemple : 1
   ligne ». **Pour les exemples, une capture d'écran de chaque page est la
   meilleure réponse** (ils sont inventés).
3. Sur « Exemple : 60 lignes » : « Détails de la fabrication » → une
   photo de cet écran (il ne contient ni nom ni adresse).
4. Un de ses vrais brouillons → en bas → « Aperçu du devis (page A4) ».
   **Pour ses vrais brouillons : répondre par oui ou non, ne pas envoyer de
   capture** (C-M13).
5. Fermer par « ‹ Devis », rouvrir : ça marche encore ?

### 9.3 Les questions, telles quelles (E-M9)

**Avant l'essai, lui dire** (§2.3) : écartez deux doigts pour lire ; le haut et
le bas de chaque page sont dans une autre police, exprès ; un compteur de pages
qui apparaît en faisant défiler est celui de l'iPhone ; les temps d'Opus Dev ne
sont pas ceux de l'application publiée, et le premier aperçu est plus lent.

**Quatre questions, par oui ou non** :

1. Les trois exemples s'ouvrent-ils ? (Si non : une photo de ce que dit
   l'écran.)
2. Page 2 de « Exemple : 60 lignes », agrandie à deux doigts : « APERÇU — ce
   document n’est pas remis » est-il en haut, et « Page 2 sur … » en bas ?
3. Dans « Exemple : 60 lignes » : une ligne est-elle coupée entre deux pages,
   ou les totaux sont-ils seuls en haut d'une page ?
4. Un appui long sur le texte d'une page : un menu apparaît-il (« Copier »,
   « Partager », « Imprimer »…) ?

**Si vous avez le temps** :

5. Le grand « APERÇU » en diagonale : trop pâle, bien, ou gênant ? (Il est gris
   à 30 % ; on peut dire « plus » ou « moins ».) Et le haut de page, en
   9,5 points ?
6. Votre vrai brouillon : tout est-il juste (vos informations, votre client,
   vos lignes, vos totaux) ? — oui ou non.
7. « Devis gratuit » ou « payant » en haut, avec la validité : là où vous le
   voulez ?
8. La bande orange et noire, les marges : elles vous conviennent ?
9. Ce que vous voulez garder de vos anciens devis : qu'est-ce qui manque ?
10. (Si vous l'utilisez) VoiceOver lit-il la page ?

---

## 10. Les risques, et ce qui n'est pas établi

### 10.1 Ce qui pourrait arrêter l'étape

| risque | ce qu'on en sait | la parade |
|---|---|---|
| **`pdf-lib` ne tourne pas sous Hermes** | la compilation de ce que Metro empaquette : code 0 (mesuré par la critique) ; l'exécution : non établie | il se charge au geste, dans un `try` : jamais de plantage au démarrage ; l'aperçu n'est pas montré, la cause est dans les Détails ; Q2 |
| **`npm ci` oublié sur le PC** | v1 : écran rouge au démarrage (mesuré par la critique) | la forme `try` (D29, mesurée ce soir : l'export passe sans le paquet) ; l'aperçu dit « [module] » |
| **le paquet grossit trop** | +1 136 138 octets (iOS, mesuré par la critique) | remesuré à l'étape 1 ; au-delà de +1,5 Mo, on revient au propriétaire |
| **les pages d'iOS sont des images** (chemin `_shouldDrawUsingBitmap`) | non établi | la propriété le DIT (« aucune police ; N images ») ; le texte n'est alors plus sélectionnable — à voir |
| **l'afficheur de PDF a ses propres menus** | non établi ; iOS 26 : greffon « PDF unifié » | les props du §5.5 ; si un menu sort quand même : le dire au propriétaire (question 4), avant 2c-3 |
| **le fichier lui-même refusé** (`/private/var`) | non établi | la comparaison sans le préfixe ; les adresses refusées dans les Détails ; 10 s → « [affichage] » |
| **un rendu qui ne revient jamais** (WebKit mort) | lu : `expo-print` n'écoute pas la mort du processus | le délai dur de 90 s relâche le verrou ; le brut tardif est effacé |

### 10.2 Ce qui pourrait tromper sans rien casser

- **G2 (critique du découpage) : on valide un document composé d'une source,
  et c'est un autre qui part.** En 2c-1 l'aperçu est lu de la base au moment du
  geste, par les MÊMES fonctions que le document remis. Pour 2c-3, la réponse
  mesurable : la même empreinte FNV-1a du CONTENU (sans marques ni numéro)
  entre le dernier aperçu et le document remis (K9).
- **Un iOS ancien ou futur** : une autre pagination, un autre facteur
  d'échelle.
- **L'heure** : tout se juge au jour de PARIS dans la chaîne (D28) ; l'année du
  numéro en attente est celle de ce jour.
- **Les exemples** ont leurs totaux du miroir : ils prouvent la mise en page,
  pas un calcul.
- **La purge de `Caches/Print`** : juste en 2c-1, à revoir en 2c-3.
- **Les lignes figées des contrôles** changent (`enregistrerCarte`, les props de
  `BasDuDevis`, `ouvrirApercu`) : chacune en le disant.
- **La refonte d'`enteteImprime`** (elle lit `enteteImprimeDetaille`) : sa
  sortie est comparée à celle figée AVANT, sur tous les cas.
- **Le déménagement de `rowToLigne` et `rowToClient`** : des fonctions
  identiques, mais des contrôles qui les cherchent peut-être dans `api.js` —
  relevé à la construction.
- **« Déplacement offert » et une ligne « Déplacement » facturée** : la
  contradiction n'est pas détectée (il faudrait reconnaître une ligne par son
  TEXTE, ce que le projet s'interdit) ; au juriste et à 2c-2.

### 10.3 Ce qui n'est pas établi du tout

- Rien n'a tourné de CE gabarit : les mesures sont celles du 25/11 et celles des
  critiques (un gabarit d'essai, `…/essais/gabarit-essai.mjs`).
- La couverture d'Inter 700 étendue (déduite de celle d'Inter 400).
- Le nom des polices dans un PDF de CoreGraphics ; les métadonnées qu'il écrit
  (le nom de l'application ? — à lire dans les Détails, et à décider avant
  2c-4, K-m9).
- La version d'iOS du propriétaire.
- Le comportement d'une dépendance FACULTATIVE de Metro dans le paquet servi
  par `npx expo start` (mesuré : l'EXPORT ; déduit : le serveur suit la même
  collecte).
- Android : rien.

---

## 11. Les questions restantes au propriétaire

**Avant la construction : une.** (Si sa réponse tarde, on construit selon la
recommandation ; seul le contrôle B.14 change.)

**Q1 — Le mot « artisan » sur vos devis.**

> Vous avez décidé que le mot « artisan » ne doit jamais apparaître sur un devis
> imprimé, pour l'instant. Trois choses qu'Opus ne choisit pas peuvent pourtant
> le contenir : la forme juridique d'une entreprise telle que l'INSEE la nomme
> (par exemple « SARL coopérative artisanale »), le nom d'une entreprise, et ce
> que vous tapez dans vos lignes. Que fait-on ?
>
> - **A.** Opus n'écrit jamais ce mot de lui-même ; ce qui vient de votre
>   entreprise (sa forme juridique, son nom) et ce que vous tapez s'imprime tel
>   quel.
> - **B.** Comme A, mais le mot ne doit jamais sortir de ce que vous TAPEZ :
>   Opus refusera de remettre un devis dont une ligne le contient, jusqu'à ce
>   que vous l'en retiriez. (Une forme juridique ou un nom d'entreprise ne se
>   changent pas dans Opus : ils s'impriment tels quels dans les deux cas.)
>
> **Recommandation : A.** Retirer ce mot d'une forme juridique ou d'un nom
> rendrait la mention fausse, et une mention légale fausse vous engage ; le code
> de l'artisanat vise l'usage de ce mot comme titre ou comme publicité, pas
> votre forme juridique. Et ce que vous tapez reste à vous : Opus ne change pas
> votre devis sans vous.

**Seulement si l'essai sur l'iPhone le demande :**

**Q2 — Si la marque ne peut pas être posée sur chaque page sur votre iPhone (si
l'outil qui la pose ne fonctionne pas), que fait-on de l'aperçu ?**

> - **A.** On ne le montre pas tant qu'on n'a pas trouvé pourquoi ; on cherche
>   (le plus souvent, c'est une fonction qui manque au téléphone, et qui se
>   remplace en quelques lignes).
> - **B.** On le montre avec « APERÇU » sur la PREMIÈRE page seulement, en le
>   disant au-dessus du document.
> - **C.** On remplace l'outil par une mise en page découpée à l'avance par
>   Opus (plus long à construire, et moins sûr : Opus devinerait où tombent les
>   coupures).
>
> **Recommandation : A.** Votre décision du 25/11 veut la marque sur chaque
> page : un aperçu dont la page 3 pourrait passer pour le devis, en capture
> d'écran, ne la tient pas. B reste possible si la cause ne se trouve pas vite.

**Tranché sans lui demander, et dit (§2.3)** : la phrase des frais de
déplacement (D25), l'assurance échue gardée avec son marqueur (D8), les places
marquées de 2c-2 (D24), la date « le jour où ce devis sera remis », la rangée
plutôt qu'un bouton, les tailles du papier, la marque à 30 % — tout se voit sur
l'aperçu et se change sans coût.

### 11 bis. Ce que 2c-1 imprime, et qu'un juriste doit encore relire (C-M6)

Rien de cela ne bloque un APERÇU (il n'est jamais remis) ; tout doit être relu
AVANT 2c-3 :

1. l'unité des montants imprimés (HT sur chaque ligne au réel), et le taux
   horaire TTC des tarifs face à un prix HT (lots 0a, T, 1) ;
2. ce qu'un franchisé écrit à la place de « HT et TTC » ; 293 E II sur un devis
   (J17) ;
3. la valeur d'un « Offert » (le prix gardé, « Offert » à la place du total) ;
4. l'arrêté du 24/01/2017, art. 4-I, face à un client professionnel (Q-J6, J1 de
   2b-4) ;
5. R. 123-237 (l'adresse du siège) face au seul RNE ;
6. le TTC par option (Q-C10) — imprimé désormais (D26), calculé option par
   option ;
7. le mot « artisan » (J49 de 2b-4) — et la réponse à Q1 ;
8. **les frais de déplacement imprimés HORS du total** : la phrase de D25 face à
   l'arrêté du 03/12/1987, art. 1 (« la somme totale TTC qui devra être
   effectivement payée ») et à l'arrêté du 24/01/2017, art. 4-I ; et
   « Déplacement offert » avec une ligne de déplacement facturée ;
9. **l'acompte et le reste « sans les options »**, et la réduction qui ne porte
   pas sur les options (D27).

---

## 12. Comment la critique est traitée

84 constats ; **chacun revérifié avant d'être traité**. Colonne « vérifié » :
ce que CE cahier a relu ou mesuré (« critique » = mesure de la critique,
relue dans ses journaux ou ses fichiers et jugée sûre). Aucun constat n'est
rejeté sur le fond ; quatre sont traités AUTREMENT que la correction proposée
(T1, K10, K15, C-M5), et le §12.5 dit pourquoi.

### 12.1 Technique (T1 à T18)

| constat | vérifié | décision (où) |
|---|---|---|
| T1 grave — sans `npm install`, écran rouge au démarrage | journal de la critique (code 1, « Unable to resolve module », pile d'import) ; `collectDependencies.js` ; **et mesuré ce soir** : la forme `try` passe | juste pour la forme du v1 ; **traité autrement** : la forme `try` (D29, §4.7) + `npm ci` (§1.4) + la phrase « [module] » ; condition 1 récrite |
| T2 — polices dans un XObject ; second rendu sans fondement | `ExpoWKPDFRenderer.swift:53-63` (configuration neuve, relu) ; mesure de la critique sur une imitation | polices lues sur TOUT le document, trois issues, pas de second rendu, `data:` première et seule source sous 1 Mo (D3, §4.7, §4.9, E.5) |
| T3 — iOS imprime 1 px CSS à 0,8 pt | `minimumShrinkFactor() 1.25` dans six branches ; `PrintContext::begin` (`PCcpp-…-7624:228-232`) relus | raison de « jamais px » corrigée ; `scale: 1.0667` ; tailles écrites ; dit au propriétaire (D30, §4.4, §8.3, §2.3) |
| T4 — marques à peine visibles | contraste recalculé (12 % : 1,17 ; 30 % : 1,52) ; capture `…/essais/sorties/p1-1.png` regardée | tête 9,5 pt, diagonale `#6A665C` à 30 %, critère d'essai, question 5 (D14) |
| T5 — 0 page → page blanche non marquée | `PDFDocument.js:1623` relu (`addDefaultPage = true`) | refus de 0 page, `addDefaultPage: false` toujours (D22, §4.7, E.1, S5) |
| T6 — dossier jamais créé | `FileSystemFile.swift:97-117` relu | `Directory.create({ intermediates, idempotent })` avant l'écriture (D21, §5.4, F.1, S42) |
| T7 — WebKit mort, verrou, délai pris pour du réseau | `ExpoWKPDFRenderer.swift:31-52`, `erreurs.js:1223-1235` et `:698-712` relus | délais doux et dur, verrou, brut tardif effacé, phrases propres sans `messageClair`, attente d'un rendu précédent (§5.2, §5.3) |
| T8 — PDF unifié d'iOS 26, version d'iOS inconnue | `PlatformEnableCocoa-…:751-779` relu ; CLAUDE.md et `docs/` cherchés : aucune version d'iOS | `Platform.Version` dans les Détails, l'indicateur de page dit au propriétaire, `dataDetectorTypes` sans objet, question 4 (§5.5, §9) |
| T9 — numéro en deux mots dans le PDF | journal de la critique (`pdftotext -bbox`) | vérification par position, en page 1, et le pied à part (§4.6) |
| T10 — `TextDecoder` aussi dans `save()` | `PDFDocument.js:1617`, `catalogMetadata.js:12-22`, `browser.cjs:1687` relus | phrase corrigée ; `objectsPerTick` noté (§4.7) |
| T11 — `brotliDecompressSync` direct échoue sur un WOFF2 | lecteur de la critique (`…/essais/cmap-woff2.mjs`) | ce lecteur dans `verifier-apercu` (§4.9, D) |
| T12 — flux du tampon compressés | mesure de la critique | flux DÉCODÉS dans E.2 ; jamais couper la compression |
| T13 — écouteur `print` impossible ; « ni impression » dit trop | mesure de la critique (`…/essais/cadre-web.mjs`) | éprouver « un script ne tourne pas » ; « aucun bouton d'Opus » (§1.2, §5.5, §8.3) |
| T14 — marge par défaut de `body`, SVG en ligne | mesure de la critique (8 px ; 16 px) | `html, body { margin: 0; padding: 0 }`, `display: block` sur le SVG (§4.4, C.4) |
| T15 — `hyphens: auto` | déduit par la critique ; accepté | `hyphens: manual` seulement (§4.4, S10) |
| T16 — Oswald reçoit des noms tapés | `cmap` d'Oswald (216 points, sans Ł ni ğ) mesurée par la critique | Oswald pour les libellés FIXES seulement ; zones et pièces en Inter 700 (§4.9) |
| T17 — `polices-devis.js` et `apercu-exemples.js` évalués au démarrage | `ExpoMetroConfig.js:346` relu (`inlineRequires: false`) | jamais importés en haut ; exemples en FONCTIONS ; la fermeture depuis `App.js` contrôlée (§1.3, §4.9, §7, §8.2) |
| T18 — « lisible sans zoomer ? » aura « non » ; temps du mode développement | calcul refait (9,6 pt → ≈ 6,3 pt à l'écran) | dit avant l'essai ; questions récrites (§2.3, §9.3) |
| T-§3 — Metro et le poids sont mesurés | journaux d'export de la critique relus (et un dossier « après » à 6 561 864 octets inexpliqué) | chiffres repris, l'exécution sous Hermes seule inconnue (§4.7, §10.1, Annexe B) |

### 12.2 Droit (C-G1, C-M1 à C-M13, C-m1 à C-m8)

| constat | vérifié | décision (où) |
|---|---|---|
| C-G1 grave — « à leur place dans la page » faux pour la plupart des points | les 22 clés de `MOTIFS_DEVIS` et les 21 de `MOTIFS` listées par `node` ; les marqueurs d'`enteteImprime` relus (`emetteur.js:1700-1792`) | `PLACES_DES_MOTIFS`, l'écran compte à part, propriété dans les deux sens sur `cas-remise.json` (§4.2 bis, B.3, B.4) |
| C-M1 — total de ligne sans unité | le document du v1 relu | « 562,50 € HT » au réel ; règle « tout montant dit HT ou TTC » (D4, §4.8, B.9) |
| C-M2 — TVA par taux imprimée deux fois | `devis.js:3145-3152` relu | une présentation : le tableau, rangées `tva:*` retirées par CLÉ (D12, B.9) |
| C-M3 — « artisan » réinterprété ; « coopérative artisanale » composé par Opus | `formes-juridiques.js:81, 106, 131, 320-323` relus ; `formeCourte('5453')` | **Q1** au propriétaire (§2.1 bis, §11) ; contrôle selon la réponse (B.14) |
| C-M4 — assurance échue retirée en silence | `avisEmetteur` et la date d'attestation relus (`emetteur.js:2198-2204`) | gardée + marqueur ; 2c-3 décide pour un devis remis (D8, B.7) |
| C-M5 — frais imprimés hors du total | arrêtés de 1987 et 2017 (cités par la critique) | **traité autrement** : la phrase qui dit ce que sont ces frais (D25) plutôt que les taire ; au juriste (§11 bis, point 8) |
| C-M6 — options sans TTC ; aucune question au juriste | `comprendre-contenu.md` §11 relu | TTC par option par `tvaDe` (D26) ; §11 bis |
| C-M7 — acompte et reste sous « options comprises » | `devis.js:3153-3163` relu | `rangeesImprimees` : ordre et libellés « sans les options » (D27, B.11) |
| C-M8 — blocs de 2c-2 à moitié ; avis `a_la_signature` absent | `emetteur.js:2217-2229` relu | places marquées « [prochaine version d’Opus : …] » (D24) ; l'avis dans `avisEcran` (§6.2) |
| C-M9 — les règles de mots refusent des textes imposés | le v1 relu (« Date : à la remise », « Retenue de garantie », « Total TTC », « non soumise à VIES ») | chaque règle avec sa liste FERMÉE d'exceptions ; la date sans « remise » (§4.8) |
| C-M10 — l'exemple attribue ses données à Sirene et à la DGFiP | `siret-demo.js:57-77`, `ligneSource` relus | `source: 'exemple'`, « Identité inventée pour l’exemple », marque exemple dans le tampon (§4.2, §7, B.13) |
| C-M11 — « ne sort pas du téléphone » promet trop | le v1 relu (D21, §5.6, question 10) | « Opus ne l’envoie nulle part ; il est effacé quand vous fermez… (après une fermeture forcée…) » (A.2) |
| C-M12 — « Le texte est celui qui s’imprimera » | `ApercuEntete.js:30-39` relu | nouvelle phrase (A.2) |
| C-M13 — captures du vrai brouillon | CLAUDE.md (identité hors du dépôt ; FORME du carnet) | « oui ou non, pas de capture » pour les vrais brouillons ; Détails sans nom ni adresse, contrôlé (§9.2, H.5) |
| C-m1 — une ligne à 0 au réel n'est qu'une prudence | `devis.js:4407-4429` et `:2190-2214` relus | plus un refus : « sans TVA » + marqueur (D13, A.4) |
| C-m2 — nature d'acompte manquante invisible | `libelleAcompte` (`devis.js:3324-3328`) relu | « [à compléter : acompte ou arrhes] » dans la page (§3.2) |
| C-m3 — ranger les mentions demande une clé par ligne présente | `enteteImprime` relu | `{ texte, genre, cle }`, rangement par `genre` (D7) |
| C-m4 — la parité ne prouve pas les clés | `soumisAuRcs` écrit deux fois (relu par la critique) | parité des CLÉS avec le miroir d'`emetteur_incomplet` (B.5, S24) |
| C-m5 — « 1 jours » | `schema.sql:14274` relu (`between 1 and 365`) | `nombreDe` (D11, B.10) |
| C-m6 — la marque est la plus petite chose de la page | capture regardée | critère d'essai, marque de tête plus grande (D14) |
| C-m7 — sous-totaux du miroir | `sousTotaux` (`devis.js:1289-1304`) relu | `sommeDesLignesLues` des totaux relus (§3.3, B.2) |
| C-m8 — la rétractation annoncée à un professionnel | `mentionComptee` relu | le marqueur de fin composé depuis la réponse valable (D24, §4.3 bloc 12) |

### 12.3 Écran (E-G1, E-M1 à E-M10, E-m1 à E-m9)

| constat | vérifié | décision (où) |
|---|---|---|
| E-G1 grave — `enregistrerTout()` ferme la carte | `SaisieDevisScreen.js:2158-2168` et `fermerCarte` (`:1662-1673`) relus | `attendreLaFile()` sans `fermerCarte` ; H refuse `enregistrerTout` ; la mesure vérifie la carte ouverte (§6.2, H.2, H.3, S51, S54) |
| E-M1 — cadre non dit ; corps partagé avec les exemples | `PourRemettre.js:380-398` relu (modale, « ‹ Devis », `zIndex: 20`) | `CarteApercu` (cadre) + `ApercuDevis` (corps qui reçoit une séance) (D18, §6.2) |
| E-M2 — disposition impossible ; `WebView` dans un `ScrollView` | `PourRemettre.js:398` relu | une ligne de résumé, « Ce que montre cet aperçu », document en `flex: 1`, Détails derrière un bouton, cible de 60 % (§6.2) |
| E-M3 — page à ≈ 0,66 ; aucune taille écrite | calcul refait | tailles du papier écrites ; « écartez deux doigts » ; questions récrites (§4.4, §2.3, §9.3) |
| E-M4 — « occupé » sans phrase ; chaîne pas arrêtée ; `devis_absent` sans phrase | le v1 relu | `arreter()` avant chaque étape ; `attente_precedent` ; phrases et boutons (§5.3, §6.3, H.1) |
| E-M5 — au web, « sur chaque page » faux ; cadre sans marge | le v1 relu (D23, §5.5) | aucune étape « marque » ni résumé « pages » au web ; bande par-dessus ; boîte de 210 mm ; la mesure refuse « sur chaque page » (D23, §5.5, §8.3) |
| E-M6 — le refus « lignes » laisse croire à un aperçu ; « Réessayer » inutile | `bilanDeLaGarde` (`devis.js:2971`) relu | « Il n’y a pas d’aperçu : … » et « Revenir au devis » (§6.3, S50) |
| E-M7 — page blanche jamais détectée | déduit (un refus de navigation n'est pas une erreur) ; accepté | 10 s sans `onLoadEnd` → « [affichage] » ; adresses refusées dans les Détails (§5.5) |
| E-M8 — jusqu'à une minute sans indicateur ; « n'a pas pu » d'un rendu lent | `printToFileAsync` sans annulation (relu par le relevé natif) | indicateur, phrase à 5 s, « met trop longtemps », verrou jusqu'au délai dur, plus de second rendu (§5.2, §5.3) |
| E-M9 — quatorze questions, trop techniques | le v1 relu ; CLAUDE.md (il répond en bloc) | quatre questions oui/non, le reste facultatif, ce qu'il faut lui dire avant (§9.3) |
| E-M10 — `npm install` et le serveur pas arrêté | CLAUDE.md:13828 (il a lancé `npm ci`, « 9 vulnerabilities ») | Ctrl+C, `git pull`, `npm ci`, `npx expo start -c` ; le nombre 9 noté (§1.4) |
| E-m1 — l'ouverture oublie `poserRetour` et la clé | `SaisieDevisScreen.js:1752-1760` relu | `ouvrirApercu` écrite en entier (§6.2) |
| E-m2 — props de `BasDuDevis` ; phrase qui saute | `SaisieDevisScreen.js:465-478` relu | deux props, hauteur réservée, phrase récrite (§6.1) |
| E-m3 — quel composant pour le bouton | `BtnMini` et ses `hitSlop` (CLAUDE.md, `ui.js:537`) | une RANGÉE comme les autres (§6.1) |
| E-m4 — pluriels | — | `nombreDe` (D11) |
| E-m5 — étiquette sur la `WebView` ; annonces qui se coupent | `retour.js:131-135` (relu par la critique) | une ligne de texte avant le document ; trois annonces (§5.3, §6.2) |
| E-m6 — pas de retour au doigt | `retour.js:84, 95` (relu par la critique) | réussite et échec (§5.3) |
| E-m7 — noms des exemples ; rangée à 320 ; « Mes devis » en attente | `DevisScreen.js:102-116, 161, 205` relus | trois boutons en colonne, nommés pareil, dans l'en-tête (§6.4) |
| E-m8 — en démonstration aussi, les totaux viennent du miroir | `api.js:3706` relu (`unDevisDemo`) | phrase corrigée (§7) |
| E-m9 — écouteur `print` impossible ; « [lecture du client] » manque | `api.js` relu | vérifier `sandbox` vide et l'absence de `<script` ; l'étiquette ajoutée (§5.5, §6.2) |

### 12.4 Contrôles (K1 à K16, K-m1 à K-m9)

| constat | vérifié | décision (où) |
|---|---|---|
| K1 grave — `artisan(?![\p{L}])` ne voit ni pluriel, ni dérivés, ni majuscule | **mesuré ce soir** : faux pour 6 formes, vrai pour « partisan » ; `/(?<![\p{L}])artisan/iu` juste sur les 8 | l'expression corrigée, l'énumération de `FORMES_JURIDIQUES`, des entrées qui le contiennent (§4.8, B.14, S34) |
| K2 — le cliquet du linter n'a pas de marge | `PLAFOND_LINT = 32` (`verifier-atelier.mjs:56`) relu ; le relevé de la critique compté (32 : 3 + 1 + 15 + 8 + 5) | les cinq cliquets et leurs marges écrits ; fabrication au geste ; séance pure ; le linter avant d'écrire (§8.2) |
| K3 — `verifier-echelles` compterait le CSS du gabarit | `verifier-echelles.mjs:41-43, 91-95` relus | `devis-html.js` sorti par son NOM (§8.2) |
| K4 — les mots se trouvent dans le base64 des polices | **mesuré ce soir** sur les cinq WOFF2 du 25/11 | les mots sur le TEXTE, les unités sur le CSS par jetons, jamais le HTML brut ; contre-épreuve (§4.8) |
| K5 — « jamais `DEV-\d{4}-\d{4}` » contredit le gabarit | le gabarit du v1 relu | vérification par le document, la structure, la position (§4.6, C.7) |
| K6 — ce qui décide n'est que LU | — | `fabrication-apercu`, `etapes-apercu`, `reglages-afficheur` purs et JOUÉS (§5, F, G, H) |
| K7 — fuseau, horloge cachée, tri | **mesuré ce soir** (`…/ligne-source-fuseaux.mjs` : 26/11 à Paris, 25/11 en Martinique) ; `etatDeLAssurance` et `localeCompare` relus (`emetteur.js:1863, 1761`) | `jourAParis`, `jour` obligatoire, tri par points de code, A.6 (D28) |
| K8 — les versions ne sont tenues par rien | — | empreintes figées par `--figer` (§4.1, B.15) |
| K9 — rien ne prouve Hermes = `node` | déterminisme du tampon mesuré par la critique | empreintes FNV-1a dans les Détails (§6.2, E.7) ; pour 2c-3, l'empreinte du contenu (§10.2) |
| K10 — la liste vit dans un Markdown ; conversions qui transforment | `rowToLigne`, `rowToClient` (`api.js:1917, 3233`), `cas-remise.json` (camelCase) relus | **traité en partie autrement** : le fichier JSON oui ; l'entrée brute non — la parité brute → conversions réelles → instantané est PROUVÉE, et les conversions déménagent dans des fichiers purs (§3 règle 5, A.5) |
| K11 — des oracles qui sont le code | `cas-remise.json` : 237 cas, `attendu` = la vraie fonction SQL | oracles en toutes lettres ; B.4 contre `attendu` (§8.1) |
| K12 — exports lus à la main ; web jamais construit ; `.js` désarme `.web.js` | `resolve.js:511-525` relu ; 36 imports en `.js` comptés ; `asyncRequire` compté (0) | `lire-exports` dans GitHub, export web, job figé ; imports sans extension (§5.4, §8.2, §8.4) |
| K13 — sabotages trop peu nombreux, mal attribués | le §8.4 du v1 relu | vérifications numérotées ; 62 lignes, une par règle (§8.5) |
| K14 — les listes CSS et HTML ne disent pas leurs formes | — | listes POSITIVES d'éléments et d'attributs, CSS par jetons, formes refusées (§4.4, C.3, C.4) |
| K15 — D7 et D9 se contredisent ; pas d'« ancienne » fonction | `verifier-emetteur.mjs:770, 802` relus | **traité autrement** : `enteteImprime` ne change PAS de sortie (D9 passe dans la composition) ; ses sorties figées à l'étape 0 (§1.4, §8.2) |
| K16 — les refus du PDF à la main seulement | — | trois PDF commités, E dans GitHub ; seul « chaque désignation entière » reste à `mesure-apercu` (§8.1 E, §8.3) |
| K-m1 — `A4_PT` dans un fichier que `node` n'ouvre pas | — | `format-a4.js` (§5.1) |
| K-m2 — « que des chaînes » contre le document | — | B.1 récrite |
| K-m3 — `import` charge `es/` | `exports` de `@cantoo/pdf-lib` relu (`require` → `cjs`, `import` → `es`) | `createRequire` (§8.1) |
| K-m4 — listes écrites à la main | `verifier-devis.mjs:5974-5982`, `verifier-etats.mjs:541-549` (relus par la critique) | listes nommées, mot entier, liste du module DÉRIVÉE (§8.2) |
| K-m5 — message de `verifier-imports` faux pour `pdf-lib` | `verifier-imports.mjs:255, 336-345` (relus par la critique) | message adapté, fermeture depuis `App.js` (§8.2) |
| K-m6 — `npx expo install --check` oublié | CLAUDE.md | à l'étape 1, jamais `--fix` (§1.4) |
| K-m7 — le mode doit fermer par défaut | — | liste fermée qui lève ; aucun mode ne retire la marque en 2c-1 (§3 règle 6, A.4, S62) |
| K-m8 — la couverture d'Oswald | — | chaque caractère des chaînes en Oswald dans sa `cmap` (C.8) |
| K-m9 — métadonnées du PDF lues par personne | — | lues par le tampon, montrées dans les Détails, décidées avant 2c-4 (§4.7, E.6) |

### 12.5 Les quatre traitements différents, et pourquoi

- **T1** : la correction proposée (« écrire : sans `npm install`, écran rouge »)
  aurait gardé le défaut et seulement prévenu. Une mesure de ce soir montre
  qu'une forme du `require` le SUPPRIME : un oubli de `npm ci` ne casse plus
  qu'un geste, qui le dit. On garde la consigne `npm ci` ET la forme.
- **K10** : prendre des lignes BRUTES en entrée aurait demandé une seconde
  famille de lectures (et, en démonstration, des conversions à l'envers jamais
  utilisées en vrai). La critique voulait la PARITÉ avec 2c-3a : elle se prouve
  en faisant passer des lignes brutes par les vraies conversions. Le fichier
  JSON de la liste, lui, est repris tel quel.
- **K15** : plutôt que de changer `enteteImprime` (« TTC » sur les frais) puis
  de comparer à une ancienne version disparue, on ne le change pas ; la page dit
  plus que « Mon entreprise » par la composition, et la comparaison se fait aux
  sorties figées avant la refonte.
- **C-M5** : « ne pas imprimer les frais » aurait retiré une information que
  l'arrêté de 2017 demande ; la phrase de D25 dit ce qu'ils sont. Le juriste
  tranche (§11 bis).

---

## Annexe A — Les textes (apostrophe ’ ; guillemets « » ; à mesurer en caractères à la construction)

### A.1 Sur la page (composés par la chaîne)

| clé | texte |
|---|---|
| marque aperçu | « APERÇU — ce document n’est pas remis » |
| marque essai | « Document d’essai — sans valeur » |
| marque exemple | « Exemple — données inventées » |
| tête du tampon | « APERÇU — ce document n’est pas remis · Document d’essai — sans valeur » (et, en mode exemple, « Exemple — données inventées » sur sa ligne) |
| diagonale | « APERÇU » |
| pied | « Devis DEV-2026-···· — Page 2 sur 4 » |
| titre | « DEVIS » |
| numéro | « N° DEV-2026-···· » |
| date | « Date : le jour où ce devis sera remis » |
| validité | « Validité de l’offre : 30 jours à compter de la date du devis » ; « … 1 jour … » |
| coût | « Devis gratuit » ; « Devis payant : 30,00 € TTC » (réel) ; « Devis payant : 30,00 € » |
| client | « Client » |
| chantier | « Objet : » ; « Lieu d’exécution : » ; « Délai d’exécution : » |
| décompte | « Détail des travaux » ; « Sous-total : … € HT » ; « Réserve : … » |
| une ligne (réel) | « 12,5 m² × 45,00 € HT · TVA 10 % » et « 562,50 € HT » ; « Offert » ; « · fourniture non comprise » ; « · réparation urgente » ; « sans TVA » |
| options | « Options, non comprises dans le total » ; « 450,00 € HT, soit 495,00 € TTC » (réel) |
| tableau de TVA | « Taux », « Base HT » ou « Base HT après réduction », « TVA » ; « Sans TVA » pour un taux 0 |
| totaux | « Total HT avant réduction », « Réduction 5 % », « Total HT », « TVA », « Total TTC » ; « Acompte 30 % du total, sans les options » ; « Arrhes 30 % du total, sans les options » ; « Reste à payer, sans les options » (« …, avant la retenue de garantie ») ; « Total TTC si toutes les options sont commandées » ; « La réduction ne porte pas sur les options. » ; en franchise, « Total » au lieu de « Total TTC », sans HT ni TVA |
| retenue | « Retenue de garantie : 5 % » |
| frais (réel) | « Tarif de déplacement : 35,00 € TTC — au-delà de 20 km. Facturé seulement s’il figure dans le détail des travaux. » ; ailleurs, sans « TTC » ; « Déplacement offert » |
| source (exemple) | « Identité inventée pour l’exemple » |
| marqueurs « [à compléter : …] » nouveaux | « le client de ce devis », « le lieu des travaux », « le délai d’exécution », « la durée de validité », « gratuit ou payant », « au moins un poste chiffré », « la désignation », « acompte ou arrhes », « le taux de TVA de cette ligne », « la nouvelle attestation de votre <nature>, la précédente était valable jusqu’au jj/mm/aaaa » |
| marqueurs « [prochaine version d’Opus : …] » | « ce que la loi dit de la retenue de garantie » ; « quand l’acompte se paie » ; « l’attestation de TVA à taux réduit que votre client signera » ; « ce que la réparation urgente change pour votre client » ; « la rétractation et son formulaire, les signatures » ; « les signatures » |

### A.2 Sur l'écran (jamais dans la page)

| où | texte |
|---|---|
| rangée | « Aperçu du devis (page A4) » ; VoiceOver : « Voir l’aperçu du devis, en pages A4, sans numéro. Opus ne l’envoie nulle part. » |
| brouillon pas en base | « L’aperçu sera possible dès que ce devis aura une ligne ou un objet. » |
| titre de la carte | « Aperçu du devis » ; retour « ‹ Devis » (« Revenir au devis ») |
| étapes | « Un aperçu précédent se termine encore… » ; « Enregistrement de vos dernières modifications… » ; « Lecture du devis… » ; « Mise en page… » ; à 5 s « Sur un long devis, cela peut prendre jusqu’à une minute. » ; « Marque « APERÇU » sur chaque page… » (iPhone seulement) |
| résumé | « 3 pages · « APERÇU » sur chaque page » ; « 1 page · … » |
| rangée dépliante | « Ce que montre cet aperçu » |
| ce qui manque | « 3 points se voient dans la page, entre crochets ; 4 autres n’y ont pas encore de place : la liste « Pour le remettre » les dit. » (`nombreDe` ; rien si la liste n'a pas pu être lue ; « Rien ne manque de ce qu’Opus vérifie aujourd’hui. » si elle est vide) |
| pas complet | « Ce n’est pas encore le document complet : ce qui viendra est marqué dans la page « [prochaine version d’Opus : …] ». » |
| le fichier | « Opus ne l’envoie nulle part ; il est effacé quand vous fermez cet aperçu (après une fermeture forcée d’Opus, le prochain aperçu l’efface). » |
| polices | « Les polices d’Opus n’ont pas servi : ce rendu utilise celles du téléphone, et la mise en page peut différer. » |
| avant le document | « Aperçu du devis, 3 pages » (une ligne de texte, pour VoiceOver) |
| web | « Au navigateur : ni pages, ni marque sur chaque page, ni numéros de page. » ; la bande « APERÇU — ce document n’est pas remis » par-dessus le cadre |
| Android | « L’aperçu en pages A4 se fait sur iPhone. » |
| refus | les phrases du §6.3 et du §5.2 ; « [affichage] Le document n’a pas pu s’afficher. » ; boutons « Réessayer » ou « Revenir au devis » |
| Détails (`__DEV__`) | « Détails de la fabrication » ; « Polices d’Opus : oui » / « non » ; « Aucune police lue ; N images » |
| exemples | « Pour les essais de l’aperçu (Opus Dev seulement) » ; « Exemple : 1 ligne », « Exemple : 5 postes (9 lignes) », « Exemple : 60 lignes » ; titre « Exemple d’aperçu » |
| `ApercuEntete` | « Voici l’en-tête de vos devis ; ce qui s’imprime pour un devis précis (selon le client et vos assurances à jour) se voit dans « Aperçu du devis ». » (au lieu de « Le texte est celui qui s’imprimera ; la mise en page viendra avec les modèles. », C-M12) |

---

## Annexe B — Ce qui a été mesuré ou relu, et où

### B.1 Ce soir, pour ce v2

| mesure / lecture | commande / fichier | résultat |
|---|---|---|
| **`require` dans un `try`, paquet absent** | `git clone` du dépôt dans `…/v2-essai/`, `node_modules` en lien, `src/lib/essai-pdflib.js` (`try { return require('@cantoo/pdf-lib'); } catch …`) importé par `App.js` ; `npx expo export --platform ios` | **code 0**, 1 « Exported », 0 « Import stack », 0 « Unable to resolve » ; `.hbc` 6,6 Mo (`…/v2-export-ios-try.log`) |
| le même, paquet de développement sans bytecode | `npx expo export --platform ios --dev --no-bytecode` | la fonction compilée `try{return r(d[0],"@cantoo/pdf-lib")}catch…`, sa carte de dépendances `[null]` ; le chargeur de Metro lève « Cannot find module '…' » sur un identifiant nul (`…/v2-export-ios-try-dev.log`) |
| pourquoi | `@expo/metro-config/build/ExpoMetroConfig.js:330` ; `metro/src/ModuleGraph/worker/collectDependencies.js:397-427` | `allowOptionalDependencies: true` ; `isOptionalDependency` (bloc d'un `TryStatement`, trois instructions au plus) |
| `asyncRequire` | les paquets de développement de la critique (avant, après) et le mien | 0, 0, 0 |
| `enregistrerTout` ferme la carte | `SaisieDevisScreen.js:2158-2168`, `1662-1673` | `if (carteRef.current) fermerCarte();` |
| l'ouverture d'une carte | `SaisieDevisScreen.js:1752-1760` | `poserRetour(null)`, `setCleCarte` |
| les clés de la liste | `node` sur `MOTIFS_DEVIS` et `MOTIFS` | 22 et 21 clés |
| `addDefaultPage` | `@cantoo/pdf-lib/cjs/api/PDFDocument.js:1610-1630` | `addDefaultPage = true` par défaut ; `readCatalogPDFAConformance` dans `save()` |
| l'écriture d'un fichier | `expo-file-system/ios/FileSystemFile.swift:97-117`, `FileSystemDirectory.swift:20-27, 110` | `data.write(to:)` sans dossier ; `create` avec `intermediates`, `idempotent` |
| le rendu d'`expo-print` | `expo-print/ios/ExpoWKPDFRenderer.swift:28-65` | `didFinish`, `didFail`, une méthode mal nommée ; configuration neuve à chaque rendu |
| le délai et le réseau | `src/lib/erreurs.js:1223-1235`, `:695-715` | `AbortError`, « La base ne répond pas », pris pour une coupure |
| l'échelle d'iOS | `…/essais/PC-safari-7619…7624-branch.h`, `PrintContext-WebKit-7619.1.26.11.1.h`, `PCcpp-safari-7624-branch.cpp:219-233` | `minimumShrinkFactor() 1.25` ×7 ; `begin` multiplie par 1,25 |
| le PDF unifié | `…/essais/PlatformEnableCocoa-safari-7624-branch.h:751-779` | par défaut sur iOS 26 ; indicateur de page sur iOS ; détection des données sur Mac seulement |
| la version d'iOS du propriétaire | `grep` dans `CLAUDE.md` et `docs/` | aucune (seulement « iPhone 16 ») |
| « artisan » | `node`, deux expressions sur 8 mots | celle du v1 : faux ×6, vrai pour « partisan » ; `/(?<![\p{L}])artisan/iu` : juste ×8 |
| les formes juridiques | `src/data/formes-juridiques.js:81, 106, 131, 320-323` | trois « coopérative artisanale », composées par `formeCourte` |
| le base64 des polices | `base64` des cinq WOFF2 de `lot2c/essai-pdf/polices/` | « ml » 1 à 7 fois chacune ; « HT » isolé dans 2 ; « px » derrière un chiffre dans 1 ; « vh/vw » derrière un chiffre dans 4 ; « http » 0 |
| la ligne de source selon le fuseau | `TZ=… node …/ligne-source-fuseaux.mjs` | 26/11 (Paris, Kiritimati), 25/11 (Martinique, UTC) |
| contrastes | calcul WCAG | `#6A665C` : 12 % → 1,17 ; 25 % → 1,41 ; 30 % → 1,52 ; 35 % → 1,65 |
| tailles à l'écran | calcul | 393/595,28 = 0,660 ; 9 pt CSS → 9,6 pt → ≈ 6,3 pt |
| l'en-tête de « Mes devis » | `src/screens/DevisScreen.js:102-116, 161, 205` | retour anticipé pendant la lecture ; « Ma base de postes » dans l'en-tête |
| la résolution d'un import avec extension | `metro-resolver/src/resolve.js:511-525` ; `grep` dans `src/lib` | le fichier exact d'abord ; 36 imports `from './….js'` |
| `rowToLigne`, `rowToClient`, `unDevisSupabase` | `src/lib/api.js:1917-1934, 3233-3262, 3688-3705` | les conversions, la lecture d'un devis en une requête |
| `monEmetteurSupabase` | `src/lib/api.js:2194-2234` | lignes brutes ; la preuve sans `declaration_texte` |
| `cas-remise.json` | `node` | `{ _lisez_moi, cas }`, devis en camelCase, `attendu` |
| la contrainte de validité | `supabase/schema.sql:14274` | `between 1 and 365` |

### B.2 Mesures des critiques, reprises (fichiers dans `…/essais/`)

| mesure | résultat |
|---|---|
| export sans le paquet, `require` dans une fonction | code 1, « Unable to resolve module @cantoo/pdf-lib », pile d'import (`export-ios-sans-installation.log`) |
| exports avec le paquet | iOS et Android code 0 ; `.hbc` iOS 6 627 733 → 7 763 871, Android 6 635 738 → 7 770 809 ; un dossier `dist-ios-apres` de 6 561 864 octets sous le même nom, inexpliqué |
| ce que Metro prend | `pdf-lib/cjs` (178 fichiers), `tslib`, `culori/bundled`, `fflate/lib/browser.cjs`, `node-html-better-parser/dist`, 4 `html-entities` ; +201 modules |
| `npm audit`, `verifier-dependances`, `verifier-imports` | 9 alertes au total, 0 sur la chaîne ; codes 0 |
| polices dans un XObject | `polices-xobjet.mjs` : ressources de la page sans police, document avec Oswald et Inter |
| échelle dans Chromium | `gabarit-essai.mjs` : 18 lignes en page 1, 0 en page 4 ; avec `scale` : 16 et 4 |
| marges `body` et SVG | 8 px de décalage ; 16 px sous une bande en ligne |
| le numéro dans le PDF | « DEV-2026- » et « ···· » deux mots, 6,5 pt d'écart |
| tampon sur un repère UIKit | contenu enveloppé dans `q … Q`, tête et pied justes |
| déterminisme | deux tampons, octets identiques |
| `pdf-lib` sous `node` | `require` 126 ms, +6,8 Mo ; tampon de 4 pages en 40 ms |
| linter | 32 alertes (3 + 1 + 15 + 8 + 5) ; un modèle naïf de la carte : +4 |
| cadre web | `contentWindow.print` → `SecurityError` ; un `<script>` dans le cadre ne tourne pas |

### B.3 Mesures du v1 (le 26/11 au soir) et du 25/11

| mesure | résultat |
|---|---|
| couverture des sous-ensembles (`…/scripts/couverture.py`) | Inter 400 et 700 : tout le français ; manquent `□`, `Ł`, `ğ` ; Oswald 600 : manque U+202F |
| coût du latin étendu (`…/polices-essai/`) | 13 348 → 16 232 octets WOFF2 ; 290 → 434 glyphes |
| les contrôles | 58 scripts `verifier-*` |
| les paquets déclarés | `expo` ~57.0.34, `expo-print` ~57.0.2, `react-native-webview` 13.16.1, `expo-file-system` ~57.0.7 |
| Chromium 1243, `pdf-lib` sous `node`, `hermesc` | `lot2c/comprendre/pdf.md`, `…/comprendre-natif.md` §6 |
