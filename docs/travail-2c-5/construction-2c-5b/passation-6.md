# 2c-5b — passation 6 (étape 6 : LES TEXTES LÉGAUX de « Faire une nouvelle version »)

Constructeur 6 sur 7, dans la nuit du 29 au 30/12/2026. Un seul commit, qui
porte cette passation. `supabase/`, les écrans et `src/lib/` n'ont pas bougé.

En cas de désaccord avec le plan, le code et les contrôles disent vrai.

**NE PAS FAIRE `git pull` AVANT LA MIGRATION B** : les conditions parlent d'un
bouton que la base ne sait pas encore servir.

## 1. Ce qui est fait

`../8-reponses.md` relu au moment de commencer : **les DEUX phrases y sont
approuvées** (« Oui, cette phrase (Recommandé) »), celle de « Vos devis » et,
depuis le 29/12 au soir, celle de « Combien de temps ». Les deux sont écrites.

Dans `src/data/legal.js` :

| où | ce qui change |
|---|---|
| les conditions, « Vos devis » | la phrase approuvée, mot pour mot, après « … au-delà de votre compte. » et avant « Avec « Envoyer à votre client »… », qui reste la dernière |
| « Ce que nous collectons » | à la fin de la phrase des devis, qui reste UNE phrase : « …votre note, et, pour une nouvelle version, le numéro et la date du devis auquel elle fait suite. » |
| « Combien de temps » | « Une nouvelle version garde le numéro et la date du devis auquel elle fait suite, même si vous le supprimez. », juste après « Une réponse que vous notez suit son devis. » |
| `VERSION` | `'2026-12-30'`, la date du commit (heure de Paris), et un bloc d'historique neuf ; celui de 2c-5a n'a pas bougé d'un caractère |

**Rien d'autre** : comparées une à une à celles d'avant, trois sections changent
et pas une de plus ; leurs ajouts retirés, les deux de la politique rendent leur
ancienne empreinte.

## 2. Les contrôles (`verifier-legal`)

Changés EN LE DISANT, chacun avec sa raison dans le fichier :

1. les empreintes de « Combien de temps » et de « Ce que nous collectons » ;
2. **la liste d'attente `NOMMEES_AVEC_LA_VERSION` est vidée et a disparu** :
   `remplace_numero` et `remplace_jour` sont dans `NOMMEES_DEVIS`, chacune avec
   ses mots ; une propriété le tient (nommées, jamais techniques) ;
3. la phrase des devis entière, et sa fin ;
4. les conditions « Vos devis » mot pour mot, et ce qui précède la phrase de
   2c-4 (§8.2) ;
5. la collecte de §E.2 ;
6. le bloc d'historique de 2c-5a (N24) : il suit désormais « VERSION
   PRÉCÉDENTE : '2026-12-27' », sa date écrite en dur ;
7. ce qui SUIT trois des phrases de 2c-5a, et « l'avant-dernière » devenue
   l'antépénultième.

Neuve, une section **« Étape 2c-5b »**, neuf vérifications :

- S64 et N24 de 2c-5b (la version, son bloc, « LA MÊME LIMITE » comprise) ;
- les deux phrases égales, au caractère près, à leur citation de
  `../8-reponses.md`, chacune sous la réponse du propriétaire. **Deux titres de
  ce fichier ne se renomment plus** : « Les deux réponses du 29/12/2026
  (2c-5b) » et « La phrase de « Combien de temps » (2c-5b), le 29/12/2026 au
  soir » ;
- chaque phrase une fois, à sa place ;
- **les trois boutons que citent les conditions portent ce nom à l'écran** (deux
  n'étaient comparés nulle part) ;
- « même si vous le supprimez » suivi jusque dans le schéma : les trois colonnes
  sont nues, sans clé étrangère ;
- **aucun texte légal ne promet la page** : « fait suite » ne se lit que dans
  « Ce que nous collectons » et « Combien de temps ». **2c-5c devra changer ce
  compte, en le disant** ;
- la règle de vocabulaire de 2c-5, la même (prêtée, pas recopiée), sur les trois
  phrases. `PERMISES_2C5` n'a rien gagné.

**Le banc** (un clone de `/dev/shm`, effacé) : 34 défauts remis à la main, les 34
refusés par la vérification visée — la phrase absente, changée d'un mot, en
double, à trois mauvaises places ; la version laissée, ou dans deux ans ; le bloc
redaté ou amputé ; une promesse sur la page, ici et dans une autre section ; une
clé étrangère, de deux façons ; une colonne de plus ; chaque bouton renommé ; la
citation, la réponse ou le titre retouchés ; la liste d'attente revenue ; un mot
interdit copié PARTOUT (le code, le contrôle, la citation), que seule la règle de
vocabulaire voit.

## 3. Les écarts au plan, et pourquoi

1. **Les trois phrases légales ne sont pas dans `TEXTES_2C5`** : elles sont jugées
   par la même règle, dans la section de 2c-5b. Le compte figé de 2c-5a n'a pas
   bougé.
2. **Trois boutons comparés au lieu d'un** : la préparation 3 disait que « Envoyer
   à votre client » n'était comparé nulle part ; « Valider et numéroter » non plus.

Aucun texte ne m'a paru faux. Deux choses à dire au propriétaire, sans rien
changer : les conditions ne disent pas qu'un devis noté accepté n'a pas de
nouvelle version (l'écran le dit) ; et la phrase « peut encore l’accepter » vaut
pour un devis encore valable, pas pour celui que le client a déjà refusé — elle
n'en parle pas.

## 4. Ce que l'étape 7 et la suite doivent savoir

- **Si `legal.js` change encore un AUTRE jour**, `VERSION` prend ce jour-là, et le
  bloc d'historique aussi (N24 compare les deux). Le même jour, rien à faire.
- `docs/A-FAIRE.md` n'est pas touché : à y ajouter avec la documentation de fin,
  au juriste, ces deux phrases des conditions et de la politique.
- Aucun écran ne fait encore ré-accepter les conditions (décision du 10/12) : le
  bloc le redit.

## 5. Vérifié, et comment

| | relevé |
|---|---|
| `npm run verifier` | 60 sur 60, code 0 |
| le linter | 32, le cliquet ; aucune alerte `no-undef` |
| au navigateur, en démonstration (393 × 852) | les deux textes ouverts depuis « Confidentialité et sécurité » : « Version du 2026-12-30 » et les trois phrases, à leur place ; 0 erreur |
| le paquet iOS (`.hbc`, `--clear`) | 8 297 300 octets, **30 433 sous l'alarme** de 8 327 733 ; les trois phrases y sont |
| `npm run essais-sql` | pas rejoué : `supabase/` et les générateurs n'ont pas changé ; GitHub le joue |

## 6. Ce qui n'a PAS été vérifié

- **le droit** : aucun juriste n'a lu ces phrases ;
- rien sur l'iPhone ;
- une promesse sur la page dite AUTREMENT que par « fait suite » (« la page nomme
  l'ancien devis ») : le contrôle ne cherche que ces mots ; les empreintes des
  sections la verraient là où il y en a une ;
- un texte changé en même temps dans `legal.js`, le contrôle ET `8-reponses.md` :
  seule une relecture le verrait.
