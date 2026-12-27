# 2c-5a — notes du constructeur 4 (textes légaux, graines, contrôles, vérification d'ensemble)

Écrites au fil du travail, le 27/12/2026 (heure de Paris), pour que la
machine puisse être perdue sans rien perdre. La passation finale :
`passation-4.md`.

## Étape 1 — les textes légaux (cahier v2 §6, §7.2)

### `src/data/legal.js`

- `VERSION = '2026-12-27'` (le jour du commit, à Paris), son bloc
  d'historique « LA RÉPONSE DU CLIENT (étape 2c-5a », puis « VERSION
  PRÉCÉDENTE : '2026-12-22' ».
- CGU « Vos devis » : la phrase APPROUVÉE le 27/12, mot pour mot (relue à la
  machine contre la citation de `8-reponses.md`), juste après « page, et le
  garde. » et juste AVANT la phrase du 22/12, qui reste la dernière.
- « Ce que nous collectons » : à la fin de la phrase des devis, avant son
  point, le fragment du cahier §6.1 (« et, si vous la notez, la réponse de
  votre client à un devis validé (accepté, refusé, ou des modifications
  demandées), le jour où vous avez eu son accord et de quelle façon, et la
  date à laquelle Opus a enregistré votre note »).
- « Pourquoi, et sur quelle base » : après la phrase de 2c-4, « Noter la
  réponse de votre client à un devis validé, et garder cette note :
  exécution du contrat. »
- « Ce que nous ne collectons pas » : à la fin, « Opus ne recueille pas la
  signature de votre client : quand vous notez qu’il a accepté un devis,
  c’est votre déclaration. »
- « Combien de temps » : après la phrase du compteur, « Une réponse que vous
  notez suit son devis. » (aucune durée).
- « Les clients que vous enregistrez », branche du CONTRAT (DROIT-17) : « …,
  les devis qu’il prépare, la réponse de ses clients qu’il y note et, … ».
  La branche affichée ne change pas.
- L'écran de suppression du compte (`ConfidentialiteScreen.js`) : sous
  `CE_QUI_EST_GARDE`, `TEXTES_DE_LA_REPONSE.suppressionCompte`, pour un
  artisan seulement (prop `artisan`, passée par `OpusApp` :
  `artisan={canPublish}`).

Chaque phrase a été relue contre le code (le commentaire de chaque section
le dit). Aucune n'a été inventée : ce sont celles du cahier §6.1 et §6.2.

### `scripts/verifier-legal.mjs` — changé EN LE DISANT

- l'inventaire de la base de postes : le début de la branche du contrat ;
- les empreintes de « Combien de temps », « Ce que nous collectons » (TEXTES
  de M2) et de « Ce que nous ne collectons pas », « Pourquoi, et sur quelle
  base » (`EMPREINTES_2C4`) ;
- `PHRASE_DEVIS` (section 2b-6) et sa fin ; `PHRASES_E2` « collecte (2) »
  (section 2c-3b-4b) ;
- `CGU_VOS_DEVIS` (section 2c-3b-4b) ;
- N24 (2c-4) : le bloc de 2c-4 suit désormais « VERSION PRÉCÉDENTE :
  '2026-12-22' » (sa date écrite en dur) ;
- `PHRASES_2C4` : le fragment qui précède la phrase de 2c-4 devient « Opus ne
  garde aucun devis au-delà de votre compte. ».

Une section nouvelle, « Étape 2c-5a » : S64 et N24 (2c-5a) ; la phrase de la
CGU égale à la citation de `8-reponses.md` ; `PHRASES_2C5` (six phrases, une
fois, juste après leur fragment ET juste avant ce qui les suit) ; la phrase
du 22/12 finit toujours la CGU, celle de 2c-5a est l'avant-dernière ; les
colonnes de `devis_suites`, lues dans le schéma, nommées dans la phrase des
devis ; la réponse avant « Aucun écran d’Opus ne les montre » ; l'écran de
suppression ; et la règle de vocabulaire de 2c-5 : `CLES_DE_LA_REPONSE` (53
clés, en toutes lettres), `TEXTES_2C5` (82 + 4 + 6 = 92 textes),
`RACINES_2C5`, `PERMISES_2C5` (12 phrases, toutes MESURÉES comme servant),
44 contre-épreuves refusées, 6 acceptées.

**Écart au cahier, dit** : la règle attrape aussi « il/client (l’)a accepté »
et « le contrat existe » (dits comme un fait), et une durée « plusieurs » /
« quelques » dans tout texte de 2c-5. C'est ce qui fait servir trois phrases
permises que le cahier croyait n'être attrapées par aucune règle (« S’il l’a
vraiment accepté, le contrat existe », « conserver plusieurs années ») ;
« Annuler » sert, puisque le bouton entre dans `TEXTES_2C5`. « Le jour où
vous avez eu son accord » n'est attrapé par rien : il n'est pas dans
`PERMISES_2C5`. « Refusé » dit d'un silence (C. civ. 1120) n'est tenu par
aucune expression : à la relecture humaine.

### Le banc (clone `/dev/shm/c4`, effacé ensuite)

19 sabotages, les 19 refusés par la vérification visée (deux d'abord mal
posés — le texte remplacé était dans un COMMENTAIRE de `legal.js` — puis
reposés sur la ligne du texte, et refusés) :

| | sabotage | refusé par |
|---|---|---|
| L1 | un mot de la phrase 2c-5a changé dans `legal.js` | `CGU_VOS_DEVIS`, `PHRASES_2C5`, l'avant-dernière |
| L2 | la phrase 2c-5a mise après celle du 22/12 | `CGU_VOS_DEVIS`, `PHRASES_2C4`, la phrase du 22/12 finit |
| L3 | la citation de `8-reponses.md` changée | la phrase égale à la citation |
| L4 | « et de quelle façon » retiré | empreinte, `PHRASE_DEVIS`, `PHRASES_E2`, les colonnes de `devis_suites` |
| L5 | une colonne de plus dans `devis_suites` | les colonnes de `devis_suites` |
| L6 | la phrase de « Pourquoi » retirée | `PHRASES_2C5`, empreinte |
| L7 | la phrase de « Combien de temps » déplacée | `PHRASES_2C5`, empreinte |
| L8 | la branche du contrat remise comme avant | `PHRASES_2C5`, l'inventaire |
| L9 | `suppressionCompte` pour tout le monde | l'écran de suppression |
| L10 | `OpusApp` ne passe pas `artisan` | l'écran de suppression |
| L11 | « horodatée » dans un texte ET sa copie de `verifier-devis` | la règle de 2c-5 (et `verifier-devis` 2c-5a.a bis) |
| L12 | une clé nouvelle dans `TEXTES_DE_LA_REPONSE` | `CLES_DE_LA_REPONSE` |
| L13 | `bandeSurIphone` : « rangez ces devis » | la règle de 2c-5 |
| L14 | une phrase permise fantôme | la règle (« chaque phrase permise sert ») |
| L15 | `VERSION` ramenée au 22/12 | S64 (2c-5a), N24 (2c-5a) |
| L16 | le bloc d'historique sans « LA DURÉE » | N24 (2c-5a) |
| L17 | « votre client a accepté » (texte et copie) | la règle de 2c-5 |
| L18 | la racine « a accepté » désactivée | la règle (une phrase permise ne sert plus), les contre-épreuves |
| L19 | la phrase 2c-5a déplacée avant « Vous pouvez le supprimer » | `CGU_VOS_DEVIS`, `PHRASES_2C5`, l'avant-dernière |

Pas joué : les neutralisations (une vérification retirée avec le défaut
qu'elle garde).
