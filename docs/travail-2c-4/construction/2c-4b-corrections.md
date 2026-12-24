# Corrections de 2c-4b après le banc et la relecture (23/12/2026)

Commit `a7216d9` (poussé), sur `5da8223`. Deux fichiers : `scripts/verifier-devis.mjs`
(+276 lignes : la vérification 4b.19) et `docs/A-FAIRE.md` (la section « Après
l'étape 2c-4b — ce qui reste »). **Aucun fichier de `src/` n'a changé** : ni
page, ni version, ni empreinte, ni texte, ni poids.

## 1. Ce qui était à corriger

Les 4 graves (B77, B72, B42, C01), les 11 moyens du banc (B35, B37, B39, B73,
B73b, B81, B85, B128, B128b, B129, C52) et le moyen de la relecture CODE (C1).
La relecture DROIT/ÉCRAN n'avait ni grave ni moyen. **Tous des trous de
contrôle** : le code d'aujourd'hui est juste, mais la fiche et le volet ne
tournent ni sous `node` ni au navigateur, et rien ne refusait qu'on les casse.

**Vérifiés d'abord** (aucun n'est faux) : 26 sabotages (les 15, R1 à R8, R12 de
la relecture, B09 et B40) posés chacun SEUL dans un `git clone` de HEAD sous
`/dev/shm` : `verifier-devis` à 0 sur les 26 (`corr/banc19-avant.json`). Le banc
avait déjà montré `npm run verifier` à 0 sur les 15.

## 2. La correction : 4b.19

Choix : la méthode des fermetures K du banc (déjà celle de 4b.16 et F.8
quater), mais avec les attendus écrits EN TOUTES LETTRES dans le contrôle (pas
dans un JSON régénérable), et élargie :
- (a) formes entières (TypeScript, sans commentaires) d'`executerUnOrdre`,
  `lancerLaPreparation`, `ouvrirDepuisLeBouton`, `evenement` — une déclaration
  chacune (K1, K3, K4, K9) ;
- (b) les 4 `useEffect` de la fiche, en nombre et en forme (K2) ;
- (c) chaque place qui nomme `ouvrirLaFeuille`, `ouvrirDepuisLeBouton`,
  `toucherUnBouton`, `executerUnOrdre`, `lancerLaPreparation`, `preparerLEnvoi`,
  `voletApres`, `evenement`, `evenementRef`, `envoiRef`, `preparationRef`, avec
  l'instruction de la fiche qui la porte (K7, élargi) ;
- (d) la liste fermée des `api.<nom>` (11 noms, sans `monEmetteur`) (K8) ;
- (e) NOUVEAU : les imports de la fiche nom par nom, et aucun nom importé
  redéclaré (sinon `const effacerLeDossier = () => 0` gardait la forme de (a)) ;
- (f) `VoletEnvoi.js` ENTIER, styles compris (K10 + K11 + styles : une alerte
  en `display: 'none'` se voit).

Pas pris (mineurs, laissés à A-FAIRE) : K5 (`rouvrir`), K6 (`etatDuGeste`,
B45b), K12 (`BtnMain`/`BtnOutline`, B105), KC1 à KC3 (C17, C47, C62).

Le générateur et l'extraction (identique au code inséré) :
`corr/extraire19.mjs`, `corr/generer19.mjs`, `corr/attendus19.json`, `corr/bloc19.js`.

**Le « plus robuste » proposé pour B77** (sortir la construction des outils
dans une fonction pure qu'on fait tourner avec une horloge) n'est PAS fait :
noté dans A-FAIRE (a). 4b.19 dit que rien n'a bougé, pas que c'est juste.

## 3. L'épreuve (`corr/banc19.py`, `corr/banc19-apres.json`)

Chaque défaut posé SEUL dans un clone neuf sous `/dev/shm` (node_modules en
lien), avec le `verifier-devis.mjs` corrigé, puis `node scripts/verifier-devis.mjs` :
- les 15 constats, R1 à R8, R12, B09, B40 : **26/26 refusés par 4b.19** (code 1) ;
- 8 formes nouvelles (`corr/extras19.json`) : X1 un nom importé redéclaré,
  X2 une alerte en `display: 'none'`, X3 « Mon entreprise » lue par « Rouvrir »,
  X4 un minuteur qui appelle `toucherUnBouton`, X5 `preparationRef` remise à
  vide ailleurs, X6 un import de plus, X7 un style du volet changé, X8
  `executerUnOrdre` appelé hors de la machine : **8/8 refusés par 4b.19** ;
- 6 contre-épreuves déjà refusées (B36b, B38, B41, C53, C54, C55) : refusées
  aussi par 4b.19 ;
- un commentaire ajouté et des retours à la ligne changés dans la fiche et le
  volet : 4b.19 **reste verte** (`corr/neutre.log`).
Les clones sont effacés.

## 4. Vérification d'ensemble

- `npm run verifier` : 60 sur 60, code 0, 147,3 s (`corr/verifier-1.log`) ;
- cliquet du linter : 32 (plafond 32), aucun `no-undef` ;
- `verifier-devis` seul : code 0, 26 s ;
- exports, `lire-exports`, poids : PAS refaits — `src/` inchangé ;
- `mesure-devis` : pas rejoué (aucune section touchée ; 4b.18 vert) ;
- GitHub, sur `a7216d9` : `verifier` et `essais-sql` verts.

## 5. Ce que le propriétaire verra

**Rien de changé** : aucun fichier de `src/` n'a bougé. `questions-iphone.md`
n'a pas besoin d'être mis à jour.

## 6. Pour la suite

- Toucher la fiche (ses 4 fonctions, ses effets, ses imports) ou `VoletEnvoi.js`
  fait rougir 4b.19 : recopier la forme entière (lancer `corr/extraire19.mjs`
  sur le dépôt, ou l'extraction du bloc) et le dire dans le commit. Les
  corrections d'ECRAN-5 (titre `header`, nom de la roue) et de C4 (`feuilleRef`)
  le demanderont.
- Restent : la documentation de fin (CLAUDE.md, A-FAIRE déjà fait pour les
  mineurs, PLAN-DEVIS, archivage du cahier), l'essai sur la vraie base (§6.10,
  avec l'accord du propriétaire), les questions de l'iPhone.
