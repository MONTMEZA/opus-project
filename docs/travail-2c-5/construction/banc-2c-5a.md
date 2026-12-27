# Banc des sabotages de 2c-5a — la réponse notée et « Mes devis » en cases

Le 27/12/2026 (heure de Paris), sur la construction de 2c-5a telle qu'elle
est poussée (`git log 9f5122d..HEAD`, HEAD = `af2efa4`). Rapport du banc,
**non commité** par le banc : l'orchestrateur le commitera.

**En bref.** 94 sabotages remis à la main, un par un, dans des clones
(`git clone` sous `/dev/shm`, `node_modules` en lien), plus 17
neutralisations (un défaut ET la vérification qui le garde retirés
ensemble). **74 sont refusés** par au moins une vérification de `npm run verifier`
ou de `npm run essais-sql` ; **20 ne le sont pas** : 19 restent VERTS au
passage COMPLET (les 60 contrôles, et les 51 entrées d'essais pour les deux
de la base), et un (D29) n'y est refusé que par le cliquet du linter, une
garde qui se consomme. Chacun des 20 a sa fermeture, ÉPROUVÉE dans un clone
(le sabotage refusé par ELLE, le code propre vert). Parmi eux : deux de la
base (D8, D9 : les deux contraintes de la réponse ; D9 refuse la façon
« Autre » que le mode propose), et 18 de l'écran ou de sa colle
(`reponse-devis.js`, `OpusApp.js`, `DevisScreen.js`, `ReponseDuDevis.js`,
`api.js`) ; **11 graves** en tout au sens du banc (affichage faux, perte
de données) : D9 et dix de l'écran. `mesure-devis` (hors `npm run verifier`, hors GitHub) en voit 5 ;
**15 ne sont vus par rien** de ce qui existe. Les neutralisations : sur
17, **13 restent vertes** (la vérification retirée est la SEULE garde de
son défaut) et 4 ne sont refusées que par le cliquet du linter. Enfin, 8
sabotages de la base ne sont vus que par l'essai 57 (localement,
`npm run verifier` reste vert) ; une fermeture (F-57, la forme figée des
six fonctions de la section 57) en ferme cinq dans `npm run verifier`,
éprouvée.

Rien n'a été écrit sur la vraie base, ni lu d'elle. Aucune donnée du
propriétaire n'est dans ce fichier. Les clones sont effacés.

## La méthode

- **Les clones** : `/dev/shm/banc5a-1` à `-5`, chacun à `af2efa4`, remis
  par `git checkout -- . && git clean -fdq -e node_modules` entre deux
  sabotages. Aucun fichier du dépôt n'a été touché (sauf ce rapport).
- **L'outil** (`banc.py`, dans le dossier de travail du banc) applique un
  sabotage (des remplacements exacts, comptés : un remplacement qui ne
  s'applique pas le nombre de fois attendu arrête tout), lance les
  contrôles, lit leurs codes de sortie et relève chaque « ✘ ».
- **Deux passes.** Une passe RAPIDE sur les 94 : pour un sabotage de
  l'écran, `verifier-devis`, `-legal`, `-etats`, `-imports`, `-cibles`,
  `-demo`, `-lectures`, `-juge-sql` ; pour un sabotage de la base, neuf
  entrées de `jouer-essais-sql.mjs` (les essais 57, 56, 51d, 49, 43, 55,
  suppression-compte, la procédure `reponse-tardive`, la parité
  `parite-cas-validation`) plus `verifier-devis`, `-legal`, `-lectures`,
  `-portes`, `-juge-sql` ; un sabotage aux deux écritures, sous les deux.
  Puis une passe COMPLÈTE (`node scripts/verifier.mjs`, les 60 contrôles ;
  et `jouer-essais-sql.mjs` entier, 51 entrées, pour la base) sur chaque
  sabotage resté vert, sur chaque sabotage refusé par l'essai 57 SEUL, et
  sur les 17 neutralisations.
- **`mesure-devis`** (au navigateur, en démonstration, section
  `SEULEMENT='^2c-5a'`, serveur `npx expo start --web -c` sur un port à
  part, 28 mesures vertes sur le code propre) sur les 18 VERTS de l'écran :
  il dit lesquels un humain aurait vus en lançant la mesure.
- **Une neutralisation** remplace, dans le contrôle, la ligne
  `if (ok) { … return; }` par une ligne qui laisse passer les vérifications
  dont le nom commence par un préfixe donné (la vérification visée,
  seulement) ; puis passage complet.
- **Une fermeture** est une vérification écrite dans un clone (à la fin de
  `verifier-devis`, ou dans l'essai 57 avec son oracle refigé par
  `--figer essais-section-57` dans le clone), puis éprouvée : verte sur le
  code propre, ROUGE avec son sabotage, et rouge par ELLE.
- **Un faux rouge connu** : la vérification de temps « « Relire » touché
  pendant qu’une ligne s’écrit… » de `verifier-devis` a rougi deux fois
  sous la charge (trois passages complets en parallèle : D16, D11). Elle
  mesure de vraies millisecondes ; rejouée seule, verte. Ces rouges-là ne
  comptent pas : D16 a été rejoué seul (VERT), et D11 est refusé par
  l'essai 57 de toute façon.

## Les résultats en bref

| | nombre |
|---|---|
| sabotages joués (S… du cahier §8 marqués 5a, D… tirés du diff) | 94 |
| refusés par au moins une vérification de `npm run verifier` ou de `npm run essais-sql` | 74 |
| **VERTS au passage complet** (60 contrôles ; et 51 entrées d'essais pour D8, D9) | **19** |
| refusé au passage complet par le SEUL cliquet du linter (une alerte de plus, garde qui se consomme) | 1 (D29) |
| parmi les 18 de l'écran, vus par `mesure-devis` (hors `npm run verifier`, hors GitHub) | 5 (D29, D30, D31, D34, D43) |
| neutralisations jouées (passage complet) | 17 |
| neutralisations VERTES (la vérification retirée est la seule garde) | 13 |
| neutralisations refusées par le seul cliquet du linter | 4 |
| sabotages de la base vus par l'essai 57 SEUL, au passage complet | 8 (S6, S12, S13, S14, S42, S43, S45, D4) |
| fermetures écrites et éprouvées dans un clone | 21 (`verifier-devis`) + 1 (essai 57) |

Les S… du cahier qui ne sont pas joués (S7, S31 à S40, S44, S46 à S48)
sont marqués 5b ou 5c dans le cahier §8 : hors du périmètre de 2c-5a.

## Les 20 sabotages que rien de `npm run verifier` ne refuse

Chacun : le défaut, sa gravité, ce que dit `mesure-devis`, et la fermeture
éprouvée (son nom dans le patch ci-dessous : verte sur le code propre,
rouge avec son sabotage, et rouge PAR ELLE).

| id | le défaut remis | gravité | `mesure-devis` | fermeture éprouvée |
|---|---|---|---|---|
| D9 | `devis_suite_moyen_check` sans `'autre'` : la base refuse la façon « Autre » que le mode propose | **grave** (la famille du `montage` : la démonstration ne le voit pas) | — | F-D9 (`verifier-devis` : les façons de la contrainte = `FACONS`) ; et 9 g (essai 57 : la contrainte en entier) |
| D8 | `devis_suite_accord_check` sous sa forme fautive (BASE-6) : un refus peut porter une date et une façon | mineur (le déclencheur vide déjà ; seconde garde contre l'éditeur SQL) | — | F-D8 (`verifier-devis` : la contrainte en entier) ; et 9 g |
| D45 | `ecrireLaReponse` note TOUJOURS (`insert`) : une réponse existante ne se change plus (23505, dit « modifiée entre-temps ») | **grave** | ne voit pas | F-D45 |
| D35 | les cartes non classées ne sont plus montrées | **grave** (des devis disparaissent de « Mes devis ») | ne voit pas | F-D35/F-D40 |
| D40 | la bande des documents à ranger n'est plus montrée | **grave** (T38) | ne voit pas | F-D35/F-D40 |
| D36b | `phraseDeLaCase` dit « Aucun… » quand aucune carte n'est AFFICHÉE (la case en compte 29, coupés) | **grave** (affichage faux) | ne voit pas | F-D36b |
| D21 | la carte d'un devis noté ACCEPTÉ dit « Validité finie le … » | **grave** (affichage faux, ECRAN-18) | ne voit pas | F-D21 |
| D31 | la confirmation de suppression d'un devis ACCEPTÉ dit « il peut encore l'accepter » | **grave** (affichage faux sur un geste destructeur) | **ROUGE** | F-D31 |
| D16 | `accordTardif` de l'écran dès le dernier jour (`>=`) : le dernier jour valable, le rappel dit l'accord tardif | **grave** (affichage faux ; la base, elle, dit `false`) | ne voit pas | F-D16 |
| D17 | « Aujourd'hui » = le jour du TÉLÉPHONE, pas `rangement.jour` | **grave** (une date d'accord fausse rangée en base, près de minuit ou hors de Paris) | ne voit pas | F-D17 |
| D33 | `unDevisValide` lit aussi le rangement et lève s'il échoue : l'envoi et la validation (2c-4b) le reçoivent | **grave** (l'envoi d'un devis tombe dès que `rangement_du_devis` échoue — par exemple avant la migration) | ne voit pas | F-D33 |
| D43 | « Retirer la réponse notée » sans confirmation | **grave** (une note effacée d'un appui) | **ROUGE** | F-D43 |
| S24a | `etatInitialDeLaReponse` pré-choisit « Aujourd'hui » | moyen (une date que l'artisan n'a pas choisie, visible mais pré-cochée) | ne voit pas (MESURÉ : il ne regarde les boutons radio qu'à l'ouverture, avant « Accepté ») | F-S24a |
| D41 | un accord tardif écrit SANS le rappel (Q3 = A : noté, AVEC un rappel) | moyen | ne voit pas | F-D41/F-D42 |
| D42 | changer un « Accepté » sans confirmation | moyen | ne voit pas | F-D41/F-D42 |
| D44 | l'avertissement « De vive voix » n'est plus montré | moyen | ne voit pas | F-D44 |
| D30 | la case remise à `zoneParDefaut` à chaque relecture | moyen | **ROUGE** | F-D30 |
| D34 | après une écriture, l'ancienne case n'est plus marquée « à relire » : le retour tombe dans une case fausse | moyen | **ROUGE** | F-D34 |
| D39b | une case de la grille à largeur FIXE (déborde à 320 points) | moyen | ne voit pas | F-D39b |
| D29 | `poserLaCaseDuRetour()` retiré de `revenirDuDevis` (la case perdue au retour) | moyen | **ROUGE** | F-D29 — au passage complet, refusé par le SEUL cliquet du linter (33 alertes au lieu de 32 : la fonction devient inutilisée) |

> **Quinze ne sont vus par RIEN** de ce qui existe — ni
> `npm run verifier`, ni `npm run essais-sql`, ni `mesure-devis` : D8, D9,
> S24a, D16, D17, D21, D33, D35, D36b, D39b, D40, D41, D42, D44, D45. Les
> cinq autres (D29, D30, D31, D34, D43) ne sont vus que par `mesure-devis`,
> qui ne tourne ni dans `npm run verifier` ni sur GitHub.

Ce que ces 20 lignes ont en commun : **elles vivent dans la COLLE** —
`ecrireLaReponse` et `revenirDuDevis` d'`OpusApp.js`, `enregistrer` et
`demanderLeRetrait` de `ReponseDuDevis.js`, le rendu de `DevisScreen.js`,
`unDevisValideSupabase` d'`api.js` — ou dans des fonctions pures dont les
vérifications 2c-5a.b à .m ne jouent pas le cas du bord (le dernier jour,
« 29 comptés, 0 affiché », la carte d'un accepté, l'état initial). Le même
constat que le banc de 2c-4b (« ce qui ne tourne ni sous `node` ni au
navigateur se fige ENTIER ») : la fiche est figée par 4b.17/4b.19, mais ni
`ReponseDuDevis.js`, ni les gestes de « Mes devis » dans `OpusApp.js`, ni
le rendu de la grille ne le sont.

## Les 8 sabotages de la base que seul l'essai 57 voit

Au passage complet (`npm run verifier` VERT, `npm run essais-sql` : un seul
essai rouge, le 57) : **S6** (la borne `avant` au jour d'UTC), **S12** (la
politique `to public`), **S13** (`revoke … from anon` retiré), **S14** (la
clé étrangère réduite à `devis_id`), **S42** (la garde de
`rangement_du_devis`), **S43** (le test « à ranger » changé d'un côté),
**S45** (« accepté » avant la bande), **D4** (`devis_id` non repris en
modification : la réponse peut changer de devis). Une seule garde, et elle
ne tourne que sur GitHub (le job `essais-sql`) ou à la main : localement,
`npm run verifier` est vert.

Pour S43 et S45, le cahier annonçait une seconde garde, `verifier-devis`
(« les deux expressions identiques », « l'ordre de `zone_de` ») : **elle
n'existe pas**. Fermeture éprouvée, **F-57** : la forme figée des six
fonctions de la section 57 (`fin_de_validite`, `borne_de_l_accord`,
`zone_de`, `rangement_de`, `tient_la_suite_du_devis`,
`rangement_du_devis`), une seule définition chacune, signature, attributs
et corps, comme `FORME_MES_DEVIS_EN_LISTE`. Verte sur le code propre ;
rouge, PAR ELLE, avec S5, S6, S16a, S42, S43, S45 et D4. S12, S13 et S14
ne se voient que dans le catalogue (le cahier le disait) : l'essai 57 reste
leur garde.

## Les gardes qui se consomment : le cliquet du linter

Cinq défauts ne sont refusés, au passage complet, que parce qu'ils laissent
une variable ou un import inutilisé, et que le cliquet du linter compte une
alerte de plus : **D29** (sabotage seul), et les neutralisations **N-D19**,
**N-D22**, **N-D32**, **N-D28**. Le même défaut écrit sans laisser de nom
inutilisé — ou un jour où une autre alerte est corrigée sans redescendre le
plafond — passe tout. La leçon est déjà écrite (E7 de 2c-2, T3c2 de
2c-3a) : ce n'est pas une garde.

## Les neutralisations

| neutralisation | la vérification retirée | passage complet | ce qu'elle était seule à garder |
|---|---|---|---|
| N-S23 | 2c-5a.e | **VERT** | `retirerLaReponse` sans le filtre `note_le` : un retrait tardif efface une note plus récente (perte de données) |
| N-D47 | 2c-5a.e | **VERT** | `noterLaReponse` envoie `note_le` : la base refuse tout l'insert (42501), on ne peut plus noter |
| N-S17a | 2c-5a.i | **VERT** | « Mes devis » recalcule la case au téléphone (divergence possible avec la base) |
| N-S24b | 2c-5a.k | **VERT** | le composant pré-choisit « Aujourd'hui » |
| N-S9 | 2c-5a.b | **VERT** | `finDeValidite` par `new Date('AAAA-MM-JJ')` : la veille aux Antilles |
| N-S30 | 2c-5a.b | **VERT** | le jumeau `zoneDe` juge « à ranger » après accepté/refusé |
| N-D20 | B.2 ter | **VERT** | `compteDesDevis` compte les cartes reçues, pas `totaux` |
| N-D36a | « la coupe se dit PAR CASE » | **VERT** | « Mes devis » juge la case vide sur les cartes (« Aucun… » sous une case coupée) |
| N-D39 | 2c-5a.j | **VERT** | la grille en trois rangées de deux (déborde de ses 96 points) |
| N-S50 | la forme figée de `mes_devis_en_liste` | **VERT** | `zone_de` appelée deux fois par ligne (coût) |
| N-S28a | 4b.19 | **VERT** | un `api.<nom>` de plus dans la fiche |
| N-S26 | la règle de vocabulaire 2c-5 | **VERT** | « dix ans » près de « devis » |
| N-S25b | la règle de vocabulaire 2c-5 | **VERT** | « signée électroniquement » (2c-5a.a bis ne voit pas le féminin) |
| N-D19 | 2c-5a.i | refusé par le seul cliquet du linter | `totauxAffiches` ignore ce que l'écran a changé |
| N-D22 | 2c-5a.b | refusé par le seul cliquet du linter | la fiche d'un accepté dit sa fin de validité |
| N-D32 | 2c-5a.l | refusé par le seul cliquet du linter | la phrase de plus de la suppression retirée de la fiche |
| N-D28 | l'écran de suppression du compte (`verifier-legal`) | refusé par le seul cliquet du linter (34 alertes) | l'écran de suppression ne dit plus que les devis partent |

**N-S30 montre un trou de la parité** : le cahier attribuait S30 à « la
parité » ; or les 112 gestes de `supabase/cas-validation.json` ne
contiennent AUCUN devis « à ranger » qui porte une réponse (relevé : 28
lignes en zone `a_ranger`, aucune avec `suite`). Le jumeau peut donc juger
« à ranger » après accepté sans que `verifier-devis` a (les 112 gestes) le
voie ; seul 2c-5a.b le voit. La fermeture proposée — un geste de plus dans
le générateur de la parité : un devis noté accepté dont le document
redevient « à ranger » — demande de régénérer le fichier par la vraie
base : **pas éprouvée** par le banc.

## Ce que le cahier annonçait, et qui ne tient pas

| sabotage | le cahier §8 | mesuré |
|---|---|---|
| S3 | essai 57 ; `verifier-devis` (les droits) | essai 57 et la parité seulement |
| S13 | essai 57 ; `verifier-devis` (les droits) | essai 57 SEUL |
| S24 | `verifier-devis` (l'état initial) ; `mesure-devis` | ni l'un ni l'autre (S24a VERT partout) ; 2c-5a.k ne voit que la forme du composant (S24b) |
| S30 | la parité | 2c-5a.b seul (voir N-S30) |
| S43 | essai 57 ; `verifier-devis` (les deux expressions) | essai 57 SEUL |
| S45 | essai 57 ; `verifier-devis` (l'ordre de `zone_de`) | essai 57 SEUL |
| S16 (a) | essai 57 ; `verifier-devis` (la forme) | essai 57 et la parité ; `verifier-devis` ne fige pas `zone_de` |
| S2 | essai 57 (OP003) ; 12 bis | refusé autrement : `verifier-legal`, `verifier-devis` (les `alter table`, les droits), essai 49 |
| S50 | la mesure du coût ; la forme figée | la forme figée seule (N-S50 VERT) |

## Les fermetures éprouvées, telles qu'écrites dans les clones

Elles ne sont PAS dans le dépôt. Chacune a été posée à la fin de
`scripts/verifier-devis.mjs` (juste avant `console.log('');\nif (echecs) {`)
dans un clone à `af2efa4`, puis éprouvée : `verifier-devis` vert (code 0)
sur le code propre ; avec chaque sabotage, rouge (code 1), par la
fermeture visée et par elle seule. Les noms F-… renvoient au tableau des
20. Le bloc F-57 est écrit en EMPREINTES pour l'épreuve ; la vraie
correction recopie chaque forme en toutes lettres, comme
`FORME_MES_DEVIS_EN_LISTE`, et le dit.

### Les 18 de l'écran (F-S24a à F-D45)

```js
/* ================================================================== */
/*  BANC 2c-5a — LES FERMETURES ÉPROUVÉES (dans le clone du banc, pas  */
/*  dans le dépôt) : une vérification par sabotage resté vert.         */
/* ================================================================== */
console.log('\nBANC 2c-5a — fermetures');
{
  const R = REPONSE;
  const T5 = R.TEXTES_DE_LA_REPONSE;
  const rAttente = { zone: 'en_attente', jour: '2026-03-01', jour_du_devis: '2026-02-01', fin_validite: '2026-03-03',
    zone_sans_reponse: 'en_attente', suite: null };
  const rAccepte = { zone: 'accepte', jour: '2026-03-20', jour_du_devis: '2026-02-01', fin_validite: '2026-03-03', zone_sans_reponse: 'sans_suite',
    suite: { suite: 'accepte', accord_le: '2026-03-02', accord_moyen: 'message', note_le: '2026-03-04T10:00:00.123456+00:00', accord_tardif: false } };
  verifier('F-S24a l’état initial du mode ne pré-choisit RIEN (la valeur RENDUE par etatInitialDeLaReponse)',
    json(R.etatInitialDeLaReponse()) === json({ suite: null, quand: null, autreDate: null, accordMoyen: null }), json(R.etatInitialDeLaReponse()));
  verifier('F-D16 accordTardif (écran) : le dernier jour de validité n’est PAS tardif, le lendemain l’est (la comparaison de la base, 57.1)',
    R.accordTardif(rAttente, '2026-03-03') === false && R.accordTardif(rAttente, '2026-03-04') === true
    && R.phraseTardif(rAttente, '2026-03-03') === null);
  verifier('F-D17 « Aujourd’hui » est le jour que la BASE a rendu (rangement.jour), jamais celui du téléphone',
    R.jourDeLAccord(rAttente, { quand: 'aujourdhui' }) === '2026-03-01', String(R.jourDeLAccord(rAttente, { quand: 'aujourdhui' })));
  verifier('F-D21 la carte d’un devis noté ACCEPTÉ dit « Accord du … », jamais « Validité finie » (ECRAN-18)',
    R.mentionDeLaCarte(rAccepte) === 'Accord du 02/03/2026', String(R.mentionDeLaCarte(rAccepte)));
  const psA = R.phraseDeLaSuppression({ ...rAccepte, jour: '2026-03-02' });
  verifier('F-D31 la suppression d’un devis noté accepté, validité qui court : `suppressionAccepte`, jamais « il peut encore l’accepter »',
    psA === T5.suppressionAccepte && !/encore\s+l’accepter/.test(String(psA)), String(psA));
  const apres = R.reponseDansLeRangement(rAttente, { suite: 'refuse', accord_le: null, accord_moyen: null, note_le: '2026-03-01T09:00:00.5+00:00' });
  verifier('F-D34 après une écriture, la case n’est plus sûre : `caseDuRetour` rend null tant qu’elle n’est pas relue',
    !!apres && apres.zone_a_relire === true && R.caseDuRetour(apres) === null, json(apres && apres.zone_a_relire));
  verifier('F-D36b une case qui compte 29 devis et n’en montre aucun ne dit JAMAIS « Aucun… » (T17)',
    R.phraseDeLaCase('accepte', { total: 29, affichees: 0 }) !== T5.vides.accepte
    && R.phraseDeLaCase('accepte', { total: 29, affichees: 0 }) === '29 devis de cette case ne sont pas affichés : les plus anciens.',
    String(R.phraseDeLaCase('accepte', { total: 29, affichees: 0 })));
  const APPb = sansCommentairesJs(lire('src/OpusApp.js'));
  const DSb = sansCommentairesJs(lire('src/screens/DevisScreen.js'));
  const RDb = sansCommentairesJs(lire('src/components/ReponseDuDevis.js'));
  const APIb = sansCommentairesJs(lire('src/lib/api.js'));
  verifier('F-D29 `revenirDuDevis` commence par `poserLaCaseDuRetour()` (T35 : la case du devis au retour)',
    /const revenirDuDevis = \(\) => \{\s*poserLaCaseDuRetour\(\);/.test(APPb));
  verifier('F-D30 la case de la PREMIÈRE ouverture seulement : `setZoneMesDevis((z) => z || zoneParDefaut(totaux))`, jamais remise à chaque relecture',
    /setZoneMesDevis\(\(z\) => z \|\| zoneParDefaut\(totaux\)\)/.test(APPb) && !/setZoneMesDevis\(zoneParDefaut\(/.test(APPb));
  const iUV = APIb.indexOf('async function unDevisValideSupabase(id) {');
  const corpsUV = iUV < 0 ? '' : APIb.slice(iUV, APIb.indexOf('\n}\n', iUV));
  verifier('F-D33 `unDevisValideSupabase` (l’envoi, la validation) ne lit PAS le rangement : deux lectures, devis et bloc, et rien d’autre (cahier §4.5)',
    corpsUV.length > 0 && !/rangement/.test(corpsUV) && (corpsUV.match(/supabase\./g) || []).length === 2, corpsUV.slice(0, 120));
  verifier('F-D35 / F-D40 la bande et les cartes non classées sont montrées (T38 ; une carte qu’on ne sait pas classer est dite, jamais cachée)',
    /\{!aucun && bande\.length > 0 && \(/.test(DSb) && /bande\.map\(\(d\) => <View key=\{String\(d\.id\)\}>\{carte\(d\)\}<\/View>\)/.test(DSb)
    && /\{!aucun && nonClasses\.length > 0 && \(/.test(DSb) && /nonClasses\.map\(\(d\) => <View key=\{String\(d\.id\)\}>\{carte\(d\)\}<\/View>\)/.test(DSb));
  verifier('F-D39b une case de la grille partage la rangée (`flex: 1, minWidth: 0`) : jamais une largeur fixe qui déborde à 320 points',
    /case_: \{\s*flex: 1, minWidth: 0,/.test(DSb) && !/case_: \{[^}]*\bwidth:/.test(DSb));
  const iEnr = RDb.indexOf('const enregistrer = () => {');
  const corpsEnr = iEnr < 0 ? '' : RDb.slice(iEnr, RDb.indexOf('\n  };\n', iEnr));
  const iTard = corpsEnr.indexOf("if (saisie.suite === 'accepte' && accordTardif(rangement, saisie.accordLe)) {");
  verifier('F-D41 / F-D42 « Enregistrer » : la confirmation du changement d’un « Accepté » PUIS celle d’un accord TARDIF (Q3 = A : noté, avec un rappel), avant `ecrire(saisie)`',
    /if \(deja && deja\.suite === 'accepte'\) \{\s*const phrase = confirmationDuChangement\(rangement\);\s*if \(phrase\) \{\s*setAttente\(\{ genre: 'changer'/.test(corpsEnr)
    && iTard > 0 && /setAttente\(\{ genre: 'tardif', phrase, bouton: TR\.confirmerTardif, saisie \}\);\s*retour\.annoncer\(phrase\);\s*return;/.test(corpsEnr.slice(iTard))
    && corpsEnr.lastIndexOf('ecrire(saisie);') > iTard, corpsEnr.slice(0, 80));
  const iRet = RDb.indexOf('const demanderLeRetrait = () => {');
  const corpsRet = iRet < 0 ? '' : RDb.slice(iRet, RDb.indexOf('\n  };\n', iRet));
  verifier('F-D43 « Retirer la réponse notée » demande d’abord sa confirmation (la case réelle), et n’écrit RIEN lui-même',
    /setAttente\(\{ genre: 'retirer', phrase, bouton: TR\.confirmerRetrait \}\);/.test(corpsRet) && !/ecrire\(/.test(corpsRet), corpsRet.slice(0, 80));
  verifier('F-D44 « De vive voix » choisi : la phrase de la loi s’affiche (`TR.oral`)',
    /\{choix\.accordMoyen === 'oral' && <Text style=\{s\.phrase\}>\{TR\.oral\}<\/Text>\}/.test(RDb));
  verifier('F-D45 `ecrireLaReponse` : retirer si demandé, CHANGER quand une note existe (la note relue), noter sinon',
    /if \(saisie && saisie\.retirer\) issue = await api\.retirerLaReponse\(\{ devisId: leDevis, noteLe \}\);\s*else if \(noteLe\) \{\s*issue = await api\.changerLaReponse\(/.test(APPb));
}

```

### D8 et D9, côté `npm run verifier` (F-D8, F-D9, et F-S5bis)

```js

/* BANC 2c-5a — F-D8 / F-D9 côté `npm run verifier` : les deux contraintes
   de la réponse, lues dans schema.sql, en ENTIER (BASE-6), et les façons
   de la base égales à FACONS (le mode ne propose que ce que la base prend). */
console.log('\nBANC 2c-5a — fermetures des contraintes');
{
  const reg = (nom) => {
    const m = new RegExp(`add constraint ${nom}\\s+check\\s*([\\s\\S]*?);`).exec(SQL);
    return m ? m[1].replace(/\s+/g, ' ').trim() : '';
  };
  verifier('F-D8 `devis_suite_accord_check` a EXACTEMENT sa forme (BASE-6 : un refus ne porte ni date ni façon)',
    reg('devis_suite_accord_check') === "((suite = 'accepte' and accord_le is not null and accord_moyen is not null) or (suite <> 'accepte' and accord_le is null and accord_moyen is null))",
    reg('devis_suite_accord_check'));
  const m = /accord_moyen in \(([^)]*)\)/.exec(reg('devis_suite_moyen_check'));
  const faconsBase = m ? m[1].split(',').map((x) => x.trim().replace(/^'|'$/g, '')) : null;
  verifier('F-D9 les façons de `devis_suite_moyen_check` sont EXACTEMENT `FACONS` (le mode n’en propose aucune que la base refuserait)',
    json(faconsBase) === json([...REPONSE.FACONS]), json(faconsBase));
  const s5 = /add constraint devis_suite_check\s+check \(suite in \(([^)]*)\)\)/.exec(SQL);
  const suitesBase = s5 ? s5[1].split(',').map((x) => x.trim().replace(/^'|'$/g, '')) : null;
  verifier('F-S5bis les réponses de `devis_suite_check` sont EXACTEMENT celles que le mode propose',
    json(suitesBase) === json(['accepte', 'refuse', 'a_modifier']), json(suitesBase));
}

```

### F-57 — la forme figée des six fonctions de la section 57

```js

/* BANC 2c-5a — F-57 : la forme figée des six fonctions de la section 57
   (une seule définition chacune ; signature, attributs et corps, espaces
   réduits). Le banc l'écrit en EMPREINTE pour l'épreuve ; la vraie
   fermeture recopie chaque forme EN TOUTES LETTRES, comme
   FORME_MES_DEVIS_EN_LISTE. */
console.log('\nBANC 2c-5a — F-57');
{
  const FORMES_57 = {"fin_de_validite":"bc071c1ec8a4cd82","borne_de_l_accord":"a71e8ea1942b04a1","zone_de":"2c53d9010489bab9","rangement_de":"4d59a5d4c3e94b3a","tient_la_suite_du_devis":"8f4a070453f8ffe9","rangement_du_devis":"91407a86d7b6ad4e"};
  const vu = {};
  for (const nom of Object.keys(FORMES_57)) {
    const defs = FONCTIONS.filter((f) => f.nom === nom);
    vu[nom] = defs.length === 1
      ? createHash('sha256').update(`${sansEspaces(defs[0].attributs)} $$ ${sansEspaces(defs[0].corps)} $$`).digest('hex').slice(0, 16)
      : `(${defs.length} définition(s))`;
  }
  if (process.env.BANC_RELEVER) console.log(JSON.stringify(vu));
  for (const nom of Object.keys(FORMES_57)) {
    verifier(`F-57 \`${nom}\` a EXACTEMENT sa forme décidée (une seule définition, corps compris)`, vu[nom] === FORMES_57[nom], vu[nom]);
  }
}

```

Relevé dans le clone : rouge, par F-57 et par elle seule, avec S5
(`borne_de_l_accord`), S6 et D4 (`tient_la_suite_du_devis`), S16a et S45
(`zone_de`), S42 et S43 (`rangement_du_devis`).

### 9 g — l'essai 57, les deux contraintes en entier

Ajoutée à `supabase/essais-section-57.sql` avant le `\echo ''` final, son
oracle refigé dans le clone par `npm run essais-sql -- --figer
essais-section-57` (« erreurs 8 → 8, valeurs jugées 145 → 145, 16
ligne(s) changée(s) ») : verte sur le code propre ; avec D8 puis D9,
l'essai 57 rouge (« la sortie a changé », lignes 611 et 612).

```sql
| --- 9 g. (banc 2c-5a) les deux contraintes de la réponse, EN ENTIER : BASE-6 (un refus ne porte ni date ni façon) et les quatre façons, « autre » comprise
| conname | definition
| ----
| devis_suite_accord_check | CHECK ((((suite = 'accepte'::text) AND (accord_le IS NOT NULL) AND (accord_moyen IS NOT NULL)) OR ((suite <> 'accepte'::text) AND (accord_le IS NULL) AND (accord_moyen IS NULL))))
| devis_suite_moyen_check | CHECK (((accord_moyen IS NULL) OR (accord_moyen = ANY (ARRAY['message'::text, 'papier'::text, 'oral'::text, 'autre'::text]))))
| (2 rows)
|
\echo '--- 9 g. (banc 2c-5a) les deux contraintes de la réponse, EN ENTIER : BASE-6 (un refus ne porte ni date ni façon) et les quatre façons, « autre » comprise'
select conname, pg_get_constraintdef(oid) as definition
  from pg_constraint
 where conrelid = 'public.devis_suites'::regclass and conname in ('devis_suite_accord_check', 'devis_suite_moyen_check')
 order by conname;
```

## Le tableau des 94 sabotages

« Refusé par » : le contrôle et la vérification qui ont écrit « ✘ » à la
passe rapide (pour un essai, son nom). Les rouges de la vérification de
temps « Relire » ne sont pas comptés (voir la méthode). Un sabotage
« refusé » par la passe rapide peut l'être par d'autres contrôles au
passage complet ; les VERTS, eux, sont tous confirmés au passage complet.

| id | le défaut remis | refusé par |
|---|---|---|
| S1b | `accepte` ajouté à devis_statut_check, HORS de la section 49 (redéfinie en 57) | `verifier-devis` (contraintes posées une fois (section 49)) |
| S1a | `accepte` ajouté à devis_statut_check, dans la section 49 | `verifier-devis` (STATUTS = devis_statut_check) |
| S2 | une colonne `suite` sur devis (écrivable par le client) | `verifier-legal` (« Ce que nous collectons » nomme chaque colonne de); `verifier-devis` (…et rien ne s’y ajoute plus bas : sur ces tables, , sur les trois tables, chaque `alter table` du fich, `revoke all … from anon, authenticated` sur les tr, chaque `grant` et chaque `revoke` qui nomme une ta); `essais-sql` (essais-section-49) |
| S4 | le déclencheur garde le `note_le` envoyé | `essais-sql` (essais-section-57, reponse-tardive, parite-cas-validation) |
| S3 | `note_le` dans le droit `insert` | `essais-sql` (essais-section-57, parite-cas-validation) |
| S5 | la borne `futur` retirée de borne_de_l_accord | `essais-sql` (essais-section-57, parite-cas-validation) |
| S6 | la borne `avant` jugée au jour d’UTC (remis_le::date) dans le déclencheur | `essais-sql` (essais-section-57) |
| S8a | fin de validité = jour + N − 1, dans la base ET le miroir | `verifier-devis` (a (les 112 gestes), 2c-5a.b, 2c-5a.h); `essais-sql` (essais-section-57, parite-cas-validation) |
| S8b | fin de validité = jour + N − 1, dans le miroir SEUL | `verifier-devis` (a (les 112 gestes), 2c-5a.b, 2c-5a.h) |
| S9 | finDeValidite du miroir par new Date('AAAA-MM-JJ') et les heures du téléphone | `verifier-devis` (2c-5a.b) |
| S10 | OP035 `non_range` retiré du déclencheur (la phrase reste dans erreurs.js) | `verifier-devis` (2c-5a.c); `essais-sql` (essais-section-57, parite-cas-validation) |
| S11 | la réponse d’un BROUILLON acceptée (le statut n’est plus lu) | `essais-sql` (essais-section-57, parite-cas-validation) |
| S12 | la politique écrite `to public` | `essais-sql` (essais-section-57) |
| S14 | la clé étrangère réduite à `devis_id` seul | `essais-sql` (essais-section-57) |
| S13 | `revoke all … from anon` retiré | `essais-sql` (essais-section-57) |
| S15 | la clé `on delete restrict` | `essais-sql` (essais-section-57, essais-suppression-compte, parite-cas-validation) |
| S17a | « Mes devis » recalcule la case au téléphone (caseDeLaCarte, sans import) | `verifier-devis` (2c-5a.i) |
| S16a | zone_de : la validité jugée AVANT la réponse (base seule) | `essais-sql` (essais-section-57, parite-cas-validation) |
| S16b | zoneDe : la validité jugée AVANT la réponse (miroir seul) | `verifier-devis` (a (les 112 gestes), e (les graines), D.4, 2c-5a.b) |
| S17b | « Mes devis » importe zoneDe du jumeau et l’appelle | `verifier-devis` (2c-5a.g, 2c-5a.j) |
| S19 | une valeur nouvelle d’`etat` (`accepte`) rendue par la liste | `verifier-devis` (forme figée de mes_devis_en_liste); `essais-sql` (parite-cas-validation) |
| S18 | les totaux comptés APRÈS la coupe (28 par case au plus) | `verifier-devis` (forme figée de mes_devis_en_liste); `essais-sql` (essais-section-56, essais-section-57) |
| S20 | la coupe redevenue GLOBALE (201), plus de coupe par case | `verifier-devis` (forme figée de mes_devis_en_liste); `essais-sql` (essais-section-56, essais-section-57) |
| S22 | une fonction `security definer` pour noter | `verifier-lectures` (liste fermée des definer); `verifier-legal` (…aucune fonction hors d’une liste fermée ne lit ce, …et celles qui les lisent en `security definer` (r, C16); `verifier-devis` (les fonctions qui nomment les tables du devis sont, …et parmi elles, `ranger_le_document` (2c-3b-3), `); `essais-sql` (essais-section-49) |
| S23 | retirerLaReponse SANS le filtre `note_le` (écriture non conditionnée) | `verifier-devis` (2c-5a.e) |
| S21 | l’export sans `reponses_a_mes_devis` | `verifier-lectures` (forme de mes_donnees, clé de l’export); `essais-sql` (essais-section-51d, essais-section-57) |
| S24b | le mode pré-choisit « Aujourd’hui » (dans le composant seul) | `verifier-devis` (2c-5a.k) |
| S25 | « horodatée » dans un texte de 2c-5 (le texte ET sa copie) | `verifier-legal` (règle de vocabulaire 2c-5); `verifier-devis` (2c-5a.a bis) |
| S24a | le mode pré-choisit « Aujourd’hui » (etatInitialDeLaReponse) | **VERT** |
| S26 | « dix ans » près de « devis » (le texte ET sa copie) | `verifier-legal` (règle de vocabulaire 2c-5) |
| S27 | un mot changé dans la phrase approuvée de la CGU | `verifier-legal` (CGU mot pour mot, chaque phrase de §6.1 et §6.2 (6), en toutes lettr, la phrase du 22/12 FINIT toujours « Vos devis », e) |
| S25b | « signé électroniquement » dans un texte de 2c-5 (le texte ET sa copie) | `verifier-legal` (règle de vocabulaire 2c-5) |
| S28b | un effet de plus dans la fiche, sans recopie | `verifier-devis` (4b.19) |
| S29 | OP035 propose « Réessayer » (retiré des refus définitifs) | `verifier-etats` (OP035 définitif); `verifier-devis` (refus définitifs, 2c-5a.c, 2c-5a.d) |
| S28a | un `api.<nom>` de plus dans la fiche, sans recopie | `verifier-devis` (4b.19) |
| S41 | `note_le` posée à l’INSERTION seulement | `essais-sql` (essais-section-57, reponse-tardive, parite-cas-validation) |
| S42 | la garde `est_mon_entreprise` de rangement_du_devis retirée | `essais-sql` (essais-section-57) |
| S30 | le jumeau zoneDe diverge : « à ranger » jugé après accepté/refusé (miroir seul) | `verifier-devis` (2c-5a.b) |
| S49 | une date seule (AAAA-MM-JJ) rangée dans cas-validation.json | `verifier-devis` (a (les 112 gestes)); `essais-sql` (parite-cas-validation) |
| S45 | zone_de : « accepté » passe AVANT la bande « à ranger » | `essais-sql` (essais-section-57) |
| S43 | le test « à ranger » changé d’UN côté (la fiche ne compare plus la taille) | `essais-sql` (essais-section-57) |
| S51 | `note_le` passée par new Date() dans rowToReponse | `verifier-devis` (2c-5a.d, 2c-5a.e, 2c-5a.e bis) |
| S52 | le déclencheur ne vide plus la date et la façon hors « accepté » | `essais-sql` (essais-section-57, parite-cas-validation) |
| S50 | zone_de appelée une seconde fois par ligne dans la liste | `verifier-devis` (forme figée de mes_devis_en_liste) |
| D2 | « En attente » rangée à l’envers (la fin la plus LOINTAINE d’abord) | `verifier-devis` (forme figée de mes_devis_en_liste); `essais-sql` (essais-section-57, parite-cas-validation) |
| D3 | « Sans suite » rangée à l’endroit (la fin la plus ANCIENNE d’abord) | `verifier-devis` (forme figée de mes_devis_en_liste); `essais-sql` (essais-section-57, parite-cas-validation) |
| D1 | un accord TARDIF refusé par la base (contraire à Q3 = A) | `verifier-portes` (…et le droit de CHACUNE des gardienne relevées ici); `verifier-devis` (2c-5a.c); `essais-sql` (essais-section-57, parite-cas-validation) |
| D5 | `p_limite` ignoré par la liste | `verifier-devis` (forme figée de mes_devis_en_liste); `essais-sql` (essais-section-56, essais-section-57, parite-cas-validation) |
| D6 | la case « sans suite » oubliée dans `totaux` | `verifier-devis` (forme figée de mes_devis_en_liste); `essais-sql` (essais-section-57, parite-cas-validation) |
| D4 | une modification peut déplacer la réponse vers un autre devis (devis_id non repris) | `essais-sql` (essais-section-57) |
| D8 | devis_suite_accord_check sous sa forme fautive (BASE-6) | **VERT** |
| D9 | la façon « autre » refusée par devis_suite_moyen_check | **VERT** |
| D7 | le droit `delete` retiré (on ne peut plus retirer sa réponse) | `essais-sql` (essais-section-57, reponse-tardive, parite-cas-validation) |
| D11 | rangement_de : le jour du devis au jour d’UTC | `essais-sql` (essais-section-57) |
| D12 | rangement_de : zone_sans_reponse calculée AVEC la réponse | `essais-sql` (essais-section-57, parite-cas-validation) |
| D16 | accordTardif (téléphone) dès le dernier jour (>=) | **VERT** |
| D10 | la liste juge au jour d’UTC (current_date) au lieu du jour de Paris | `verifier-devis` (forme figée de mes_devis_en_liste); `essais-sql` (essais-section-57) |
| D15 | le déclencheur posé `after` au lieu de `before` | `essais-sql` (essais-section-57, reponse-tardive, parite-cas-validation) |
| D19 | totauxAffiches ignore ce que l’écran a changé (brouillon posé, devis supprimé) | `verifier-devis` (2c-5a.i) |
| D18 | rangementLu accepte une case inconnue | `verifier-devis` (2c-5a.d, 2c-5a.e, 2c-5a.i) |
| D22 | la fiche d’un devis accepté dit sa fin de validité (ECRAN-18) | `verifier-devis` (2c-5a.b) |
| D13 | rangement_de : accord tardif dès le dernier jour (>=) | `essais-sql` (essais-section-57, parite-cas-validation) |
| D21 | la carte d’un devis ACCEPTÉ dit « Validité finie le … » | **VERT** |
| D25 | « preuve » (au sens d’Opus qui prouve) dans un texte de 2c-5 (texte ET copie) | `verifier-legal` (règle de vocabulaire 2c-5); `verifier-devis` (2c-5a.a bis) |
| D17 | « Aujourd’hui » = le jour du TÉLÉPHONE, pas celui de la base | **VERT** |
| D24 | la VERSION des textes légaux inchangée (2026-12-22) | `verifier-legal` (S64, N24) |
| D28 | l’écran de suppression du compte ne dit plus que les devis partent | `verifier-legal` (écran de suppression du compte) |
| D20 | compteDesDevis ignore `totaux` (compte les cartes reçues) | `verifier-devis` (B.2 ter) |
| D31 | la confirmation de suppression d’un devis ACCEPTÉ dit « il peut encore l’accepter » | **VERT** |
| D23 | la phrase de 2c-5a placée APRÈS celle du 22/12 dans la CGU | `verifier-legal` (CGU mot pour mot, chaque phrase de §8.2 (13), en toutes lettres, une, la phrase approuvée de « Vos devis » FINIT la CGU,, chaque phrase de §6.1 et §6.2 (6), en toutes lettr, la phrase du 22/12 FINIT toujours « Vos devis », e) |
| D27 | l’export des réponses sans son ordre | `verifier-lectures` (forme de mes_donnees, clé de l’export) |
| D34 | après une écriture, la case ancienne n’est plus marquée « à relire » | **VERT** |
| D26 | « rangé » pour classer dans une case (texte ET copie) | `verifier-legal` (règle de vocabulaire 2c-5); `verifier-devis` (2c-5a.a bis) |
| D30 | la case remise à zoneParDefaut à chaque relecture | **VERT** |
| D36b | phraseDeLaCase dit « Aucun… » dès qu’aucune carte n’est affichée | **VERT** |
| D29 | la case perdue au retour (poserLaCaseDuRetour retiré) | **VERT** |
| D33 | unDevisValide lit aussi le rangement et lève s’il échoue (l’envoi et la validation le reçoivent) | **VERT** |
| D39b | une case de la grille à largeur FIXE (déborde à 320 points) | **VERT** |
| D32 | la phrase de plus de la suppression retirée de la fiche | `verifier-devis` (2c-5a.l) |
| D36a | « Mes devis » juge la case vide sur les CARTES (total = cartes) | `verifier-devis` (« la coupe se dit PAR CASE ») |
| D42 | changer un « Accepté » sans confirmation | **VERT** |
| D35 | les cartes non classées ne sont plus montrées | **VERT** |
| D39 | la grille en trois rangées de deux (elle déborde de ses 96 points) | `verifier-devis` (2c-5a.j) |
| D45 | OpusApp note TOUJOURS (insert), même quand une réponse existe : on ne peut plus la changer | **VERT** |
| D38 | une case de la grille à 36 points de haut | `verifier-cibles` (case de 44 points); `verifier-devis` (2c-5a.j) |
| D41 | un accord tardif écrit SANS le rappel (la confirmation sautée) | **VERT** |
| D48 | « Ce que nous collectons » sans la réponse du client | `verifier-legal` (« CONFIDENTIALITE:Ce que nous collectons » : mot p, « Ce que nous collectons (devis) » porte, mot pour, chaque phrase de §E.2 (12), en toutes lettres, à s, chaque phrase de §6.1 et §6.2 (6), en toutes lettr, « Ce que nous collectons » nomme chaque colonne de, …et la réponse notée est AVANT « Aucun écran d’Opu) |
| D40 | la bande des documents à ranger n’est plus montrée | **VERT** |
| D44 | l’avertissement « De vive voix » n’est plus montré | **VERT** |
| D43 | retirer la réponse sans confirmation | **VERT** |
| D47 | une date posée par le TÉLÉPHONE (`note_le` envoyée par noterLaReponse) | `verifier-devis` (2c-5a.e) |
| D46 | une écriture conditionnée qui ne touche rien dite RÉUSSIE | `verifier-devis` (2c-5a.d, 2c-5a.e) |
| D53 | mes_devis_en_liste passée en `security definer` | `verifier-lectures` (liste fermée des definer); `verifier-legal` (…et celles qui les lisent en `security definer` (r, C16); `verifier-devis` (…et parmi elles, `ranger_le_document` (2c-3b-3), `, forme figée de mes_devis_en_liste); `essais-sql` (essais-section-49, essais-section-56, essais-section-57) |
| D52 | rangement_du_devis passée en `security definer` (la garde gardée) | `verifier-lectures` (liste fermée des definer); `verifier-legal` (…et celles qui les lisent en `security definer` (r, C16); `verifier-devis` (…et parmi elles, `ranger_le_document` (2c-3b-3), `); `essais-sql` (essais-section-49, essais-section-57) |

## Ce qui n'a PAS été vérifié

- **`lire-exports`** et les quatre exports : pas joués (aucun sabotage ne
  touche le poids ni les marques) ; `verifier-atelier` les éprouve sur un
  faux paquet, et il était vert à chaque passage complet.
- **`mesure-devis`** n'a tourné que sur les 18 VERTS de l'écran (section
  `^2c-5a`, en démonstration), pas sur les 74 refusés ni en passage
  complet.
- **Rien sur l'iPhone, rien sur la vraie base** (aucune écriture ; aucune
  lecture n'a été nécessaire).
- **Les fermetures n'ont pas été rejouées ensemble** dans un seul clone
  contre `npm run verifier` entier (chaque lot l'a été contre
  `verifier-devis`, l'essai 57 contre `npm run essais-sql`).
- **La fermeture de N-S30** (un geste « à ranger avec une réponse » dans la
  parité) n'est pas éprouvée : elle demande de régénérer
  `cas-validation.json` par la vraie fonction.
- **Les neutralisations de l'essai 57** (S6, S12, S13, S14, S42, S43, S45,
  D4 : l'essai retiré en même temps) : non jouées — par construction,
  `npm run verifier` est déjà vert sur elles (voir plus haut).
- **Les sabotages des vérifications nouvelles du banc** (une fermeture
  neutralisée en même temps que son défaut) : non joués.
- Le faux rouge de « Relire » sous la charge : vu deux fois, rejoué seul
  vert ; la cause (une mesure de vraies millisecondes) n'est pas établie
  plus avant.
