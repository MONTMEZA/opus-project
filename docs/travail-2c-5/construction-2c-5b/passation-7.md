# 2c-5b — passation 7 (étape 7 : LES CONTRÔLES RESTANTS, LA VÉRIFICATION D'ENSEMBLE, LES QUESTIONS DE L'IPHONE)

Constructeur 7 sur 7, dans la nuit du 29 au 30/12/2026. Commits : `ae92259`
(deux contrôles et les questions), `4b9e57a` (un compte faux dans une mesure), et
celui qui porte cette passation. `src/` et `supabase/` n'ont pas bougé : ce que
l'étape 7 vérifie, c'est ce que les étapes 1 à 6 ont poussé.

En cas de désaccord avec le plan, le code et les contrôles disent vrai.

**NE PAS FAIRE `git pull` AVANT LA MIGRATION B.**

## 1. Ce qui est fait

- **`verifier-etats`** : le bloc d'OP036, cinq vérifications. Les six phrases en
  toutes lettres, et rien d'autre dans `REFUS_NOUVELLE_VERSION` ; chacune levée
  par la base, ENTIÈRE et sous son détail, six levées pas une de plus ; chacune
  définitive, jamais prise pour une coupure, rendue telle quelle ; l'issue que lit
  l'écran (`issueDeLaVersion`), faite tourner ; et la contre-épreuve : une coupure
  n'est pas définitive, et ne dit jamais « Rien n'a été préparé ».
- **`lire-exports`** (le job de GitHub) : « Préparer la nouvelle version » entre
  dans `ORACLES_UTF16`, EN LE DISANT.
- **`mesure-apercu`** : « cinq » cartes de brouillon deviennent « six ». La
  démonstration en a une de plus depuis l'étape 3 (la nouvelle version en
  brouillon), et cette mesure n'est ni dans `npm run verifier` ni sur GitHub :
  personne ne l'avait rejouée.
- **`questions-iphone.md`** : quatorze questions, une seule fois, pour 2c-5a et
  2c-5b. Elles remplacent les seize de 2c-5a et le brouillon de la préparation 3.

## 2. La vérification d'ensemble

| | relevé |
|---|---|
| `npm run verifier` | 60 sur 60, code 0 (200 s) |
| le linter | 32, le cliquet ; aucune alerte `no-undef` |
| `npm run essais-sql -- --comme-github` | 54 sur 54, code 0 (39 essais, 12 procédures à deux sessions, 3 parités : 237, 36 et 208 cas) |
| les quatre exports, `--clear`, puis `lire-exports` | code 0 partout ; les 21 marques de développement absentes des paquets publiés, présentes dans celui de développement |
| **le `.hbc` iOS publié** | **8 297 299 octets, 30 434 sous l'alarme** de 8 327 733 |
| `mesure-apercu`, au navigateur | 565 justes, 0 en échec |
| **`mesure-devis`, passage COMPLET** | **1 452 justes, 0 en échec**, 59 min, les 140 sections jouées (comparées à leurs titres) |
| les 60 contrôles, le 02/01 et le 20/01/2027 (`faketime`) | code 0 ×2 |
| les 54 essais SQL, le 02/01 et le 20/01/2027 | code 0 ×2 |
| `mesure-devis`, les sections des devis validés et des nouvelles versions, le 02/01 et le 20/01/2027, le navigateur compris | 248 justes, 0 en échec, à chacune des deux dates |
| aucune page d'un devis ne change | `verifier-apercu` vert, références et onze empreintes intactes ; jamais de `--figer` |
| GitHub | les deux jobs verts sur `ae92259` et `4b9e57a` |

Depuis le début de 2c-5b, le paquet publié a pris 27 183 octets (8 270 116 après
2c-5a). La règle des 15 000 ne mord pas ; il en reste 15 434 avant elle. 2c-5c doit
commencer par repeser.

`mesure-devis` a été joué en UN passage : ses sections se suivent (l'une prépare
ce que la suivante mesure), et les couper en parties en aurait fait rougir à tort.
Le serveur lisait un clone, pas le dépôt : un fichier enregistré pendant l'heure
que dure la mesure l'aurait faussée.

**Le banc** (un clone de `/dev/shm`, effacé) : douze défauts remis à la main pour
le bloc d'OP036, les douze refusés par la vérification visée — OP036 redevenu
« réessayable », une phrase changée dans le code seul puis dans le code ET la base,
une clé de plus, un détail permuté, une phrase abrégée ou laissée en commentaire,
une septième levée, l'issue rendue « pas définitive », la phrase de la coupure à
la place de celle de la base, une coupure dite définitive ou « Rien n'a été
préparé ». Et le texte abîmé dans une copie du paquet : `lire-exports`, code 1, en
le nommant.

## 3. Les écarts au plan, et pourquoi

1. **« Faire une nouvelle version » SE TROUVE en UTF-16 dans le paquet**,
   contrairement à ce que disent le plan et la préparation 3 : ce sont les
   CONDITIONS D'UTILISATION, qui citent le bouton (lu dans les octets du paquet).
   Le chercher n'aurait donc pas rougi à tort : il aurait passé sans le bouton. La
   conclusion reste la même — chercher « Préparer la nouvelle version » —, et la
   raison est écrite dans `lire-exports`. **Le message de `ae92259` se trompe de
   texte** (« le titre de la confirmation ») : corrigé ici et dans le fichier.
2. **Les questions de l'iPhone demandent la nouvelle version d'un devis « À
   modifier »**, le cas ordinaire, et d'abord SANS réseau : la préparation 3 la
   demandait « En attente », avec le réseau. Une coupure n'a pas la même forme sur
   l'iPhone qu'au navigateur (le défaut du 09/12), et rien d'autre ne le dira.
3. **`mesure-apercu` n'était pas dans la liste du plan** ; c'est lui qui a rougi.

Aucun texte affiché n'a changé, et aucun ne m'a paru faux. **Vu sur une capture**,
sans y toucher : sur la fiche d'un devis validé, à 393 points, un guillemet
ouvrant reste seul en fin de ligne (« … portent « / Document d'essai … »). C'est
un texte de 2c-3b-4a.

## 4. Ce que la suite doit savoir

- **Restent, avant la livraison** (plan, §5) : le banc de la préparation 3 (§6) et
  UNE relecture ; la migration B, simulée puis appliquée avec l'accord du
  propriétaire, Opus fermé ; l'essai sur la vraie base (P3 §7.3) ; PUIS le
  `git pull` ; puis les quatorze questions.
- **Relire `questions-iphone.md` le jour où on les pose** : l'année change le
  1er janvier, et avec elle le numéro ; le compteur de son compte se relit par sa
  forme.
- **Une graine ou un exemple ajouté à « Mes devis »** se cherche dans
  `mesure-devis` ET dans `mesure-apercu` (deux nombres écrits à la main) : aucun
  contrôle ne les tient.
- La documentation de fin (CLAUDE.md, `docs/A-FAIRE.md`, `docs/PLAN-DEVIS.md`)
  n'est pas touchée ; y reprendre l'avis npm de l'étape 5 (`ua-parser-js`) et les
  deux phrases légales à faire lire à un juriste (étape 6).

## 5. Ce qui n'a PAS été vérifié

- **rien sur la vraie base ni sur l'iPhone** ; PostgreSQL 17 ; VoiceOver ; Android,
  exporté seulement ;
- le banc complet de la préparation 3 (64 sabotages) : seulement ceux de mes deux
  contrôles ;
- les AUTRES sections de `mesure-devis` sous 2027 (celles du chiffrage, d'avant
  les devis validés) ;
- `mesure-apercu` sous 2027.
